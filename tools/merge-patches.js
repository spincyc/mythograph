// Serialize a wave's shared edits. Validate ownership and all inputs before
// writing. Preserve compact array rows and line anchors in the reading guides.
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { isDeepStrictEqual: same } = require("node:util");
const { validatePlate } = require("../engine/plates");
const { document } = require("../engine/validation");
const { weakLinks } = require("./citation-domains");
const { checkNewMap } = require("./depth");

const slug = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
const json = v => JSON.stringify(v, null, 2) + "\n";

function checkSource(source) {
  const [weak] = weakLinks(source);
  if (weak) throw Error("Blocked citation " + weak);
}

function checkCitation(url) {
  if (!URL.canParse(url) || !/^https?:\/\//i.test(url)) throw Error("Invalid citation " + url);
  checkSource(url);
}

// Plate tables use one physical line per event, stop or relation.
function plateText(data) {
  const rows = new Map();
  const source = JSON.stringify(data, (_, value) => {
    if (!Array.isArray(value) || value.some(v => typeof v === "object" && v !== null)) return value;
    const key = "@row-" + rows.size;
    rows.set(key, "[" + value.map(v => JSON.stringify(v)).join(", ") + "]");
    return key;
  }, 2);
  return source.replace(/"(@row-\d+)"/g, (_, key) => rows.get(key)) + "\n";
}
function merge(root, patches) {
  const files = new Map();
  function load(file) {
    if (!files.has(file)) {
      const source = fs.readFileSync(path.join(root, file), "utf8");
      files.set(file, { source, data: JSON.parse(source) });
    }
    return files.get(file).data;
  }
  const changes = new Map();
  const owners = new Set();
  const ordered = patches.toSorted((a, b) => a.group < b.group ? -1 : a.group > b.group ? 1 : 0);
  for (const p of ordered) {
    const { group, maps = [], works = {}, plates = {}, citations = [], taxonomy } = p;
    for (const key of Object.keys(p)) if (!["group", "maps", "works", "plates", "citations", "taxonomy"].includes(key))
      throw Error("Unknown patch key " + key);
    if (!slug.test(group) || owners.has(group)) throw Error("Invalid or duplicate patch " + group);
    owners.add(group);
    const subjects = load("data/works/index.json").subjects;
    const file = subjects.map(s => "data/works/" + s.file).find(f => load(f).some(w => w.group === group));
    if (!file) throw Error("Unknown group " + group);
    const rows = load(file);
    for (const id of [...Object.keys(works), ...Object.keys(plates)]) {
      if (!rows.some(w => w.group === group && w.id === id)) throw Error(group + " does not own " + id);
    }
    for (const id of Object.keys(works).sort()) {
      const row = rows.find(w => w.id === id);
      const patch = works[id];
      if (Object.keys(patch).some(k => !["sheet", "book", "basis", "question", "opening", "edition", "field", "marks", "heading", "limit", "form"].includes(k)))
        throw Error("Invalid work patch " + id);
      if (patch.basis === "direct" && row.basis) {
        const evidence = plates[id];
        const events = evidence?.events?.filter(e => evidence.sources?.[e[3] - 1]?.[1]) || [];
        if (events.length < 5 || !Array.isArray(patch.marks) || patch.marks.length < 2 ||
          !patch.field || !patch.opening || !patch.question || !patch.edition)
          throw Error("Missing research for " + id);
        validatePlate(evidence, id);
      }
      if (patch.field) {
        checkSource(patch.field[1]);
        if (patch.field[2]) checkCitation(patch.field[2]);
      }
      Object.assign(row, patch);
      if (row.basis === "direct") delete row.basis;
      if (row.sheet && (row.basis || !slug.test(row.sheet) || load("data/" + row.sheet + "/map.json").companion !== group))
        throw Error("Invalid companion for " + id);
    }
    for (const id of Object.keys(plates).sort()) {
      const table = load(file.replace("/works/", "/plates/"));
      for (const [label, url] of plates[id].sources || []) {
        checkSource(label);
        if (url) checkCitation(url);
      }
      table[id] = plates[id];
    }
    for (const id of [...maps].sort()) {
      if (!slug.test(id)) throw Error("Invalid sheet " + id);
      const ref = id + "/map.json";
      const map = load("data/" + ref);
      if (map.id !== id || (map.companion || taxonomy?.id) !== group) throw Error(group + " does not own " + id);
      // Sheet files arrive with the patch, even when they cite a URL that
      // already exists in the shared register.
      for (const part of [map.geography, ...(map.books || [])]) {
        const [item] = document(path.join(root, "data", ref), part, id);
        for (const source of item?.sources || []) checkSource(source);
      }
      const colSpec = load("data/collection.json");
      if (Array.isArray(colSpec.maps)) {
        if (!colSpec.maps.includes(ref)) {
          checkNewMap(path.join(root, "data", ref));
          colSpec.maps.push(ref);
        }
      } else {
        const stageRel = "data/" + id + "/STAGE";
        const stageAbs = path.join(root, stageRel);
        const current = fs.existsSync(stageAbs) ? fs.readFileSync(stageAbs, "utf8").trim() : null;
        if (current !== "live") {
          checkNewMap(path.join(root, "data", ref));
          changes.set(stageRel, { old: current ? current + "\n" : "", next: "live\n" });
        }
      }
    }
    if (taxonomy) {
      if (taxonomy.id !== group) throw Error("Wrong taxonomy owner " + group);
      const catalogue = load("data/taxonomy.json");
      const companion = Array.isArray(taxonomy.sheets);
      const list = companion ? (catalogue.companions ??= []) : catalogue.collections;
      const index = list.findIndex(c => c.id === group);
      if (companion) {
        const sheetIds = new Set([...(list[index]?.sheets || []), ...taxonomy.sheets]);
        const subject = subjects.find(s => "data/works/" + s.file === file).id;
        if (!sheetIds.size || !taxonomy.title || taxonomy.subject !== subject || maps.some(id => !sheetIds.has(id)))
          throw Error("Incomplete companion taxonomy for " + group);
        for (const id of sheetIds) {
          const colSpec = load("data/collection.json");
          const exists = Array.isArray(colSpec.maps)
            ? colSpec.maps.includes(id + "/map.json")
            : fs.existsSync(path.join(root, "data", id, "map.json"));
          if (!slug.test(id) || !exists)
            throw Error("Unknown companion sheet " + id);
          const sheet = load("data/" + id + "/map.json");
          if (sheet.companion !== group || sheet.category !== taxonomy.category)
            throw Error("Wrong companion taxonomy for " + id);
        }
        const entry = { ...taxonomy, sheets: [...sheetIds].sort() };
        if (index < 0) list.push(entry);
        else list[index] = entry;
      } else if (index < 0) list.push(taxonomy);
      else list[index] = taxonomy;
    }
    for (const c of citations.toSorted((a, b) => a.url.localeCompare(b.url, "en"))) {
      checkCitation(c.url);
      checkSource(c.label);
      const list = load("data/citations.json");
      const old = list.find(r => r.url === c.url);
      if (old && !same(old, c)) throw Error("Conflicting citation " + c.url);
      if (!old) list.push(c);
    }
  }
  for (const [file, { data, source }] of files) {
    const old = JSON.parse(source);
    if (same(data, old)) continue;
    let next = file.startsWith("data/plates/") ? plateText(data) : json(data);
    if (file === "data/taxonomy.json") {
      next = next.replace(/(?<=^      )"(spatialScale|temporalGeometry|visualForms)": (\[[^\]]+\])/gm,
        (_, key, values) => '"' + key + '": [' + JSON.parse(values).map(v => JSON.stringify(v)).join(", ") + ']');
    }
    if (file.startsWith("data/works/")) {
      next = source;
      for (const [i, row] of data.entries()) {
        if (same(row, old[i])) continue;
        // A new companion normally adds only fields on the identity line.
        const added = Object.keys(row).filter(key => !Object.hasOwn(old[i], key));
        if (Object.keys(old[i]).every(k => same(old[i][k], row[k]))) {
          const key = '"id": "' + row.id + '"';
          next = next.replace(key, () => key + added.map(k => ', ' + JSON.stringify(k) + ': ' + JSON.stringify(row[k])).join(""));
        } else {
          // Locate the exact top-level object, allowing nested arrays and
          // quoted braces without reformatting neighbouring works.
          const at = next.indexOf('"id": "' + row.id + '"');
          const start = next.lastIndexOf("{", at);
          let end = start;
          while ((end = next.indexOf("}", end + 1)) >= 0) {
            try { if (same(JSON.parse(next.slice(start, end + 1)), old[i])) break; } catch {}
          }
          if (end < 0) throw Error("Cannot locate " + row.id);
          // A revised edition or reading limit should not move the guide's
          // line anchors or reflow unrelated marks in the same record.
          let text = next.slice(start, end + 1);
          // Source fields and individual marks are compact arrays in the
          // register. Replace a changed row in place when its shape permits.
          const compact = fields => "[" + fields.map(v => JSON.stringify(v)).join(", ") + "]";
          const marks = rows => "[\n      " + rows.map(compact).join(",\n      ") + "\n    ]";
          for (const [key, value] of Object.entries(row)) {
            const before = old[i][key];
            if (same(value, before)) continue;
            if (Array.isArray(value) && Array.isArray(before)) {
              // Insert, remove or reorder marks as one block. Replacing each
              // mark in turn can rewrite a freshly inserted copy of the next.
              const format = key === "marks" ? marks : compact;
              text = text.replace(format(before), () => format(value));
              continue;
            }
            if (typeof value !== "string" || typeof before !== "string") continue;
            const prefix = JSON.stringify(key) + ": ";
            text = text.replace(prefix + JSON.stringify(before), () => prefix + JSON.stringify(value));
          }
          if (!same(JSON.parse(text), row)) text = JSON.stringify(row, null, 2).replaceAll("\n", "\n  ");
          next = next.slice(0, start) + text + next.slice(end + 1);
        }
      }
    }
    if (!same(JSON.parse(next), data)) throw Error("Cannot preserve format in " + file);
    changes.set(file, { source, next });
  }
  return changes;
}

function main(root, patchDir = "patches") {
  const dir = path.resolve(root, patchDir);
  const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith(".json")).sort() : [];
  const changes = merge(root, files.map(file => {
    const patch = JSON.parse(fs.readFileSync(path.join(dir, file), "utf8"));
    if (file !== patch.group + ".json") throw Error("Wrong patch filename " + file);
    return patch;
  }));
  const written = [];
  try {
    for (const [file, { next }] of changes) {
      fs.writeFileSync(path.join(root, file), next);
      written.push(file);
    }
    execFileSync(process.execPath, ["tools/guide.js"], { cwd: root, stdio: "inherit" });
  } catch (e) {
    for (const file of written) fs.writeFileSync(path.join(root, file), changes.get(file).source);
    throw e;
  }
  for (const file of files) fs.unlinkSync(path.join(dir, file));
  console.log(files.length, "patches,", changes.size, "changed register files");
}
if (require.main === module) main(path.resolve(__dirname, ".."), process.argv[2] || "patches");
module.exports = { merge, main };
