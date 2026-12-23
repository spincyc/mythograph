#!/usr/bin/env node
// Checks sources/<group>/ against itself, against the volumes it describes, and
// against the sheets made from it. docs/sources.md says what each check means.
//
//   node tools/check-sources.js                    # every group in sources/registry.json
//   node tools/check-sources.js --group <id>       # one group
//   node tools/check-sources.js --strict           # warnings count as errors
//   node tools/check-sources.js --no-generate      # skip running the generators
//   node tools/check-sources.js --json             # the whole report
//   node tools/check-sources.js --write-docs       # refresh the record list in docs/sources.md
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { parseArgs } = require("node:util");
const {
  SOURCES_DIR, DOMAIN_FILES, RECORDS,
  findVisualViolations, loadRegistry, loadSourceGroup, sheetIdOf, unitCoverage,
} = require("./kit/source");
const { loadSchemas, outline } = require("./kit/schema");
const { sources: validateSources } = require("../engine/geography");

const REPO_ROOT = path.resolve(__dirname, "..");
const MIN_COVERAGE = 0.95;

const LEAKS = [
  [/(?:^|[\s"'`(])(?:\/(?:home|Users)\/[A-Za-z0-9._-]+\/|[A-Za-z]:\\(?:Users|Documents)\\)/, "a local path"],
  [/\b[\w.-]+\.(?:epub|mobi|azw3?|fb2)\b/i, "an ebook file name"],
  [/^(?!.*https?:\/\/).*\b[\w.-]+\.pdf\b/i, "a local PDF name"],
  [/\b[0-9a-f]{64}\b/i, "a hash of private text"],
];

// ---- references ----------------------------------------------------------------

/**
 * Every field that points at another record, and what it points at. A field that ends in
 * _id or _ids and is not here stops the check, so no reference goes unread.
 * A key with a path wins over the bare key.
 */
const POINTS_TO = {
  refs: "citations", sources: "citations", cite_id: "citations",
  work_id: "volumes", work_ids: "volumes", reveal_work_id: "volumes", book_order: "volumes", arc_id: "arcs",
  sheet_id: "sheets", companion: "sheets groups",
  theater_id: "theaters", theater_ids: "theaters", also_theater_ids: "theaters", layer_id: "layers",
  place_id: "places", place_ids: "places", within_id: "places",
  settlement_place_ids: "places", estimate_place_ids: "places", detail_place_ids: "places", title_place_ids: "places",
  connection_ids: "connections", region_ids: "regions", road_ids: "named_roads",
  house_id: "houses", house_ids: "houses", union_ids: "unions", relationship_ids: "relationships",
  entity_id: "entities", entity_ids: "entities", traveler_ids: "entities", lead_id: "entities",
  partner_ids: "entities", child_ids: "entities", witness: "entities", root_event_ids: "events",
  itinerary_id: "itineraries", scene_id: "scenes",
  era_id: "eras", era_ids: "eras reading_eras", era: "eras reading_eras", track_id: "tracks", track_ids: "tracks", span_ids: "spans",
  event_id: "events", event_ids: "events", interrupts_event_id: "events", event_link_ids: "event_links", link_ids: "event_links item_links",
  calendar_seam_ids: "calendar_seams", frame_interruption_ids: "frame_interruptions", loop_id: "loops",
  item_id: "items", item_ids: "items", focus_item_id: "items", focus_id: "items entities",
  system_id: "systems_and_motifs", system_ids: "systems_and_motifs", lens_id: "lenses", lens_ids: "lenses",
  hypothesis_id: "hypotheses", hypothesis_ids: "hypotheses", only_hypothesis_id: "hypotheses",
  hide_hypothesis_id: "hypotheses", highlight_hypothesis_id: "hypotheses", default_mode: "hypotheses lenses",
  custody_chain_ids: "custody_chains", thread_ids: "epistemic_threads", epistemic_thread_ids: "epistemic_threads",
  "sheet.presets.band_id": "groupings houses",
  "manifest.volumes.work_id": null, "manifest.sheets.sheet_id": "sheets",
  "entities.relationships.from_id": "entities", "entities.relationships.to_id": "entities",
  "entities.entities.era_id": "reading_eras", "entities.entities.forms.era_id": "reading_eras", "entities.houses.era_id": "reading_eras",
  "entities.shared_names.ids": "entities", "geography.shared_names.ids": "places",
  "geography.connections.from_id": "places", "geography.connections.to_id": "places",
  "chronology.links.from_id": "events", "chronology.links.to_id": "events",
  "structures.links.from_id": "items systems_and_motifs", "structures.links.to_id": "items systems_and_motifs",
  "structures.custody_chains.transitions.from.id": "entities", "structures.custody_chains.transitions.to.id": "entities",
};

function checkReferences(g, docs, report) {
  const one = (list, key = "id") => new Map((list || []).map((r) => [r[key], r]));
  const targets = {
    ...g.byId,
    citations: new Map(Object.entries(g.citations.sources)),
    arcs: one(g.manifest.arcs),
    layers: one(g.geography.theaters.flatMap((t) => t.elevation_layers)),
    sheets: new Map(Object.entries(g.sheets)),
    loops: one(g.chronology.loops?.loops),
    groups: new Map([[g.group, g]]),
  };
  const visit = (node, at, file, label) => {
    if (Array.isArray(node)) return node.forEach((one, i) => visit(one, at, file, one?.id || one?.work_id ? `${label.split(" ")[0]} ${one.id || one.work_id}` : `${label}[${i}]`));
    if (!node || typeof node !== "object") return;
    for (const [key, value] of Object.entries(node)) {
      // ext belongs to its group, and wording is checked below.
      if (key === "ext" || key === "wording") continue;
      const here = `${at}.${key}`;
      const rule = here in POINTS_TO ? POINTS_TO[here] : POINTS_TO[key];
      if (rule === undefined && /_ids?$/.test(key)) throw new Error(`check-sources: nothing says what ${here} points to`);
      if (rule && typeof value !== "object" || rule && Array.isArray(value) && value.every((v) => typeof v === "string")) {
        for (const id of [value].flat()) {
          report.counts.references++;
          if (!rule.split(" ").some((kind) => (kind === "groupings" ? file.groupings || [] : [...(targets[kind]?.has(id) ? [{ id }] : [])]).some((r) => r.id === id))) {
            report.fail(`${label}: ${key} points to ${JSON.stringify(id)}, which is not in ${rule.replace(/ /g, " or ")}`);
          }
        }
      }
      visit(value, here, file, label);
    }
  };
  for (const [name, doc] of docs) visit(doc, name.startsWith("sheets/") ? "sheet" : name, doc, `${name} `);

  const known = new Set(Object.values(targets).flatMap((map) => [...map.keys()]));
  for (const sheet of Object.values(g.sheets)) {
    for (const id of Object.keys(sheet.node_kinds || {})) if (!g.byId.entities.has(id)) report.fail(`sheets/${sheet.sheet_id}: node_kinds names ${id}, which is no entity`);
    for (const [table, texts] of Object.entries(sheet.wording || {})) {
      if (table === "captions") continue;
      for (const id of Object.keys(texts)) if (!known.has(id)) report.fail(`sheets/${sheet.sheet_id}: wording.${table} words ${id}, which is no record`);
    }
  }
}

/** Ids are unique, records do not point at themselves, and no place lies inside itself. */
function checkIdentity(g, report) {
  const unique = (list, label, key = (r) => r.id) => {
    const seen = new Set();
    for (const record of list || []) {
      if (seen.has(key(record))) report.fail(`${label}: the id ${record.id} is used twice`);
      seen.add(key(record));
    }
  };
  for (const [file, kinds] of Object.entries(RECORDS)) for (const kind of kinds) unique(g[file][kind], `${file}.${kind}`);
  unique(g.manifest.volumes.map((v) => ({ id: v.work_id })), "manifest.volumes");
  unique(g.manifest.volumes.flatMap((v) => v.units.map((u) => ({ id: u.cite_id }))), "manifest units");
  for (const v of g.manifest.volumes) unique(v.units.map((u) => ({ id: u.unit })), `manifest ${v.work_id}`);
  // One journey may show the same visit on two maps, each with its own theatre.
  const theater = (v) => v.theater_id || g.byId.places.get(v.place_id)?.theater_id;
  for (const it of g.itineraries.itineraries) unique(it.visits, `itineraries ${it.id}`, (v) => `${v.id} ${theater(v)}`);
  for (const sheet of Object.values(g.sheets)) for (const kind of ["presets", "actors", "headings", "annotations"]) unique(sheet[kind], `sheets/${sheet.sheet_id}.${kind}`);

  for (const [label, list] of [["connections", g.geography.connections], ["relationships", g.entities.relationships], ["links", g.chronology.links], ["links", g.structures.links]]) {
    for (const r of list || []) if (r.from_id === r.to_id) report.fail(`${label} ${r.id}: starts and ends at ${r.from_id}`);
  }
  for (const start of g.geography.places) {
    const seen = new Set();
    for (let p = start; p; p = g.byId.places.get(p.within_id)) {
      if (seen.has(p.id)) { report.fail(`geography ${start.id}: within_id leads back to ${p.id}`); break; }
      seen.add(p.id);
    }
  }
}

// ---- volumes, units and order ---------------------------------------------------

const straight = (s) => s.replace(/[‘’]/g, "'");
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * makeLocatorReader(g) → read(text, workIds): { units, volume, problems }.
 * A locator names units of a volume by their labels ("Ch. 4", "Letter 12", "Epilogue") and pages.
 * A volume named in the locator wins; otherwise the record's own volumes are tried.
 */
function makeLocatorReader(g) {
  const volumes = g.manifest.volumes.map((v) => {
    const numbered = new Map();
    const named = new Map();
    v.units.forEach((unit, i) => {
      // A chapter often ends on a blank page that no unit claims.
      const next = v.units[i + 1]?.pages?.[0];
      const u = unit.pages && next ? { ...unit, pages: [unit.pages[0], Math.max(unit.pages[1], next - 1)] } : unit;
      for (const label of [u.label, ...(u.also || [])].map(straight)) (/\d$/.test(label) ? numbered : named).set(label, u);
    });
    return { id: v.work_id, names: [v.title, ...(v.short_names || [])].map(straight), units: v.units, numbered, named };
  });
  const names = volumes.flatMap((v) => v.names.map((name) => [name, v])).sort((a, b) => b[0].length - a[0].length);
  const labels = [...new Set(volumes.flatMap((v) => [...v.named.keys()]))].sort((a, b) => b.length - a.length);
  // One pass over the words that carry meaning; anything else is prose.
  const word = new RegExp([
    `(?<volume>${names.map(([name]) => `(?<![\\w'])${escape(name)}(?![\\w'])`).join("|")})`,
    `(?<label>${[...labels.map((l) => `${escape(l)}(?!\\w)`), "App\\."].join("|")})`,
    "(?<part>Book [IVX]+)", "(?<chapter>\\b[Cc]h(?:apters?\\b|s?\\.))", "(?<letter>\\bLetters?\\b)", "(?<page>\\bpp?\\.)", "(?<paragraph>¶)",
    "(?<from>\\d+)(?:\\s*[-–]\\s*(?<to>\\d+))?", "(?<stop>[;↔→(·])",
  ].join("|"), "gu");

  return (text, workIds) => {
    const problems = [];
    const units = new Set();
    const own = volumes.filter((v) => workIds.includes(v.id));
    let volume = false, from = own.length ? own : volumes, part = "", kind = "", here = [];
    const where = () => from.map((v) => v.id).join(" or ");
    const add = (label, found) => {
      if (!found.length) problems.push(`${label} is not in ${where()}`);
      for (const unit of found) { units.add(unit.cite_id); here.push(unit); }
    };
    const page = (n) => {
      const paged = (here.length ? here : from.flatMap((v) => v.units)).filter((u) => u.pages);
      if (!paged.length) problems.push(`page ${n} cannot be checked: the manifest gives no printed pages for ${here.length ? here.map((u) => u.label).join(", ") : where()}`);
      else if (!paged.some((u) => n >= u.pages[0] && n <= u.pages[1])) {
        problems.push(`page ${n} is not in ${here.length ? here.map((u) => u.label).join(", ") : where()}`);
      }
    };
    for (const { groups: t } of straight(text).matchAll(word)) {
      if (t.stop) { kind = ""; if (!"(·".includes(t.stop)) here = []; }
      else if (t.volume) { volume = true; from = names.filter(([name]) => name === t.volume).map(([, v]) => v); here = []; kind = part = ""; }
      else if (t.label) {
        const label = t.label === "App." ? "Appendix" : t.label;
        add(label, from.map((v) => v.named.get(label)).filter(Boolean));
        kind = "";
      } else if (t.part) part = `${t.part}, `;
      else if (t.chapter || t.letter) { if (kind === "page") here = []; kind = t.letter ? "Letter" : "Ch."; }
      else if (t.page) kind = "page";
      else if (t.paragraph) kind = "";
      else if (t.from && kind) {
        const a = Number(t.from), b = Number(t.to || a);
        if (b < a) problems.push(`${t.from}–${t.to} runs backwards`);
        else if (kind === "page") [a, b].forEach(page);
        else for (let n = a; n <= Math.min(b, a + 200); n++) {
          const label = kind === "Letter" ? `Letter ${n}` : `${part}Ch. ${n}`;
          add(label, from.map((v) => v.numbered.get(label)).filter(Boolean));
        }
      }
    }
    return { units, volume, problems };
  };
}

function checkLocators(g, report) {
  const read = makeLocatorReader(g);
  let loose = 0;
  const visit = (r, label) => {
    if (Array.isArray(r)) return r.forEach((one) => visit(one, one?.id ? `${label.split(" ")[0]} ${one.id}` : label));
    if (!r || typeof r !== "object") return;
    const cited = (r.refs || []).filter((id) => g.unitOf.has(id));
    const works = r.work_id ? [r.work_id] : [...new Set(cited.map((id) => g.unitOf.get(id).work_id))];
    for (const [key, value] of Object.entries(r)) {
      if (typeof value !== "string" || !/(^|_)locator$/.test(key)) { visit(value, label); continue; }
      report.counts.locators++;
      const { units, volume, problems } = read(value, works);
      for (const problem of problems) report.fail(`${label}: ${key} ${JSON.stringify(value)}: ${problem}`);
      if (problems.length || key !== "locator" || !cited.length) continue;
      if (!units.size && !volume && cited.length === r.refs.length) report.fail(`${label}: locator ${JSON.stringify(value)} names no unit`);
      else if (units.size && !cited.some((id) => units.has(id))) report.fail(`${label}: locator ${JSON.stringify(value)} and refs ${cited.join(", ")} name different units`);
      else if (units.size && cited.some((id) => !units.has(id))) loose++;
    }
  };
  for (const file of [...Object.keys(RECORDS), "sheets"]) visit(g[file], file);
  if (loose) report.note(`${loose} records cite a unit their locator does not name`);
}

function checkOrder(g, report) {
  const volumes = g.manifest.volumes;
  for (const key of ["order", "story_order"]) {
    if (volumes.map((v) => v[key]).sort((a, b) => a - b).some((n, i) => n !== i + 1)) report.fail(`manifest: ${key} of the volumes must count 1 to ${volumes.length}`);
  }
  for (const v of volumes) {
    v.units.reduce((last, u) => {
      if (u.pages && (u.pages[1] < u.pages[0] || u.pages[0] < last)) report.fail(`manifest ${v.work_id}: the pages of ${u.label} are out of order`);
      return u.pages ? u.pages[1] : last;
    }, 0);
  }
  for (const key of ["order", "story_order"]) {
    const at = new Map();
    for (const s of g.scenes.scenes) at.set(s[key], [...(at.get(s[key]) || []), s.id]);
    for (const [n, ids] of at) {
      if (ids.length > 2) report.fail(`scenes: ${ids.length} scenes share ${key} ${n}`);
      else if (ids.length > 1) report.warn(`scenes: ${ids.join(" and ")} share ${key} ${n}`);
    }
  }
  for (const e of g.chronology.events) {
    const s = g.byId.scenes.get(e.scene_id);
    if (s && (s.order !== e.reading_order || s.story_order !== e.story_order)) report.fail(`chronology ${e.id}: its order differs from its scene`);
  }
}

/** Records rest on the volume they belong to, and every unit rests under some record. */
function checkEvidence(g, report) {
  const cites = (r, workId, unit) => (r.refs || []).some((id) => {
    const u = g.unitOf.get(id);
    return u?.work_id === workId && (!unit || u.unit === unit);
  });
  for (const s of g.scenes.scenes) {
    if (!cites(s, s.work_id, s.unit)) report.fail(`scenes ${s.id}: refs do not cite its unit ${s.unit} of ${s.work_id}`);
    if (!s.place_ids?.length && !s.no_place && !s.other_places) report.fail(`scenes ${s.id}: names no place and does not say why (no_place)`);
  }
  for (const f of g.chronology.frame_interruptions) if (!cites(f, f.work_id, f.unit)) report.fail(`chronology ${f.id}: refs do not cite its unit ${f.unit} of ${f.work_id}`);
  for (const e of g.chronology.events) for (const id of e.work_ids) if (!cites(e, id)) report.fail(`chronology ${e.id}: belongs to ${id} but cites nothing in it`);
  for (const e of g.entities.entities) for (const s of e.volume_states || []) if (!cites(s, s.work_id)) report.fail(`entities ${e.id}: its state in ${s.work_id} cites nothing in it`);

  const legs = new Map();
  const leg = (a, b) => [a, b].sort().join(" ");
  for (const it of g.itineraries.itineraries) {
    it.visits.forEach((v, i) => {
      if (!cites(v, v.work_id || it.work_id)) report.fail(`itineraries ${it.id}: visit ${v.id} cites nothing in ${v.work_id || it.work_id}`);
      if (v.seq !== i + 1) report.fail(`itineraries ${it.id}: visit ${v.id} has seq ${v.seq} at place ${i + 1}`);
    });
  }
  // A leg is walked when two visits follow each other on one sheet.
  const { sheetBooks } = require("./kit/source");
  for (const id of Object.keys(g.sheets)) {
    if (!g.sheets[id].scope.theater_ids) continue;
    for (const route of sheetBooks(g, id).flatMap((book) => book.routes)) {
      route.visits.slice(1).forEach((v, i) => {
        const key = leg(route.visits[i].place_id, v.place_id);
        legs.set(key, [...(legs.get(key) || []), ...route.visits[i].refs, ...v.refs]);
      });
    }
  }
  const templates = new Map();
  for (const c of g.geography.connections) {
    const walked = legs.get(leg(c.from_id, c.to_id));
    if (!c.note) {
      if (!walked) report.fail(`geography ${c.id}: no journey takes this way, so it needs a note, a locator and refs`);
      continue;
    }
    if (!c.locator || !c.refs) report.fail(`geography ${c.id}: a note needs a locator and refs`);
    else if (walked && !c.refs.some((id) => walked.includes(id))) report.fail(`geography ${c.id}: its refs share no unit with the visits at either end`);
    const names = [c.from_id, c.to_id].map((id) => g.byId.places.get(id)?.name).filter(Boolean);
    if (names.length && names.every((name) => c.note.includes(name))) {
      const pattern = names.reduce((s, name) => s.replace(name, "_"), c.note);
      templates.set(pattern, [...(templates.get(pattern) || []), c.id]);
    }
  }
  for (const [pattern, ids] of templates) if (ids.length > 2) report.fail(`geography: ${ids.length} connections say only ${JSON.stringify(pattern)} (${ids[0]}, …); leave the note out`);

  for (const v of unitCoverage(g)) {
    const kinds = new Map(g.byId.volumes.get(v.work_id).units.map((u) => [u.unit, u.kind]));
    const story = v.units.filter((u) => kinds.get(u.unit) !== "paratext");
    const open = story.filter((u) => !u.cited_in.length);
    report.counts.units += story.length;
    report.counts.units_cited += story.length - open.length;
    if (!story.length || open.length / story.length > 1 - MIN_COVERAGE) {
      report.fail(`manifest ${v.work_id}: records cite ${story.length - open.length} of ${story.length} units (not ${open.slice(0, 6).map((u) => u.label).join(", ")})`);
    }
  }
}

/** Years an event gives and years its people lived. A clash may be a ghost or a memory, so it only warns. */
function checkLives(g, report) {
  const years = (text) => [...String(text || "").matchAll(/(?<!\d)(1[0-9]{3}|20[0-9]{2})(?!\d)/g)].map((m) => Number(m[1]));
  for (const e of g.chronology.events) {
    const at = years(e.calendar_date);
    if (at.length !== 1) continue;
    for (const p of e.people || []) {
      if (!p.entity_id || (p.role || "present") !== "present") continue;
      const who = g.byId.entities.get(p.entity_id);
      const life = /^\s*(?:c\.\s*)?(?:[A-Z][a-z]+\.?\s+)?\d{4}\s*[-–]/.test(who?.dates || "") ? years(who.dates) : [];
      if (life.length === 2 && (at[0] < life[0] || at[0] > life[1])) report.warn(`chronology ${e.id} (${at[0]}): ${who.name} lived ${who.dates}; is the role right?`);
    }
  }
}

// ---- the sheets ------------------------------------------------------------------

const PRINTED = new Set([
  "name", "title", "label", "note", "locator", "text", "epithet", "context", "dates", "date", "sublabel", "shortLabel", "axisLabel",
  "place", "limits", "time", "series", "description", "summary", "subtitle", "basis", "uncertainty", "travel", "calendar", "detail",
  "kicker", "caption", "heading", "break",
]);
const flat = (s) => String(s).replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[‐-―−]/g, "-").replace(/\s+/g, " ").trim().toLowerCase();

/**
 * Text a sheet prints must stand in the group's sources: whole, as part of a longer text,
 * or joined from such pieces. Curled quotes, dashes and capitals do not count.
 */
function makeTextFinder(g, docs) {
  const texts = new Set();
  const add = (v) => {
    if (typeof v === "string") texts.add(flat(v));
    else if (v && typeof v === "object") Object.values(v).forEach(add);
  };
  for (const [, doc] of docs) add(doc);
  for (const v of g.manifest.volumes) for (const u of v.units) for (const unit of [u.label, u.title, u.title.split(":")[0]]) texts.add(flat(`${v.title}, ${unit}`));
  const all = [...texts].join("\n");
  return (text) => {
    const wanted = flat(text);
    if (!/\p{L}/u.test(wanted) || texts.has(wanted) || all.includes(wanted)) return true;
    const parts = flat(text.replace(/\n/g, "; ")).split(/; | · |(?<=[.!?:]) /).filter(Boolean);
    return parts.length > 1 && parts.every((part) => all.includes(part));
  };
}

const jsonFiles = (dir) => (fs.existsSync(dir) ? fs.readdirSync(dir, { recursive: true, withFileTypes: true }) : [])
  .filter((entry) => entry.isFile() && entry.name.endsWith(".json"))
  .map((entry) => path.join(entry.parentPath, entry.name)).sort();

function checkSheets(g, stands, opts, report) {
  const placeNames = new Set(g.geography.places.flatMap((p) => [p.name, ...(p.aliases || [])]).map(flat));
  for (const id of Object.keys(g.sheets)) {
    const dir = path.join(opts.dataDir, id);
    if (!fs.existsSync(path.join(dir, "map.json"))) { report.fail(`data/${id}: the sheet is missing`); continue; }
    const map = JSON.parse(fs.readFileSync(path.join(dir, "map.json"), "utf8"));
    if (map.id !== id) report.fail(`data/${id}/map.json: calls itself ${map.id}`);
    report.counts.sheets++;
    const things = new Set([...placeNames, ...Object.values(g.sheets[id].wording?.captions || {}).map(flat)]);
    for (const file of jsonFiles(dir)) {
      const label = `data/${id}/${path.relative(dir, file)}`;
      const visit = (v, key, at) => {
        if (typeof v === "string") {
          if (!PRINTED.has(key)) return;
          report.counts.texts++;
          if (!stands(v)) report.fail(`${label}: ${at} prints ${JSON.stringify(v.slice(0, 90))}, which is not in sources`);
        } else if (Array.isArray(v)) v.forEach((one, i) => visit(one, key, `${at}[${i}]`));
        else if (v && typeof v === "object") {
          for (const [k, one] of Object.entries(v)) {
            // The length of the scale bar comes from the projection.
            if (k !== "scale") visit(one, k, `${at}.${k}`);
            // A detail may be a thing rather than a place, if the sheet words it.
            const allowed = { settlements: placeNames, estimates: placeNames, details: things }[k];
            if (allowed) {
              for (const name of Object.keys(one)) if (!allowed.has(flat(name))) report.fail(`${label}: draws ${JSON.stringify(name)}, which is no place in sources`);
            }
          }
        }
      };
      visit(JSON.parse(fs.readFileSync(file, "utf8")), "", "$");
    }
  }
}

/** Links between sheets lead to a sheet, and to a record where this group owns it. */
function checkLinks(g, docs, opts, report) {
  const kinds = { event: "events", item: "items" };
  const visit = (node, label) => {
    if (Array.isArray(node)) return node.forEach((one) => visit(one, one?.id ? `${label.split(" ")[0]} ${one.id}` : label));
    if (!node || typeof node !== "object") return;
    if (typeof node.hash === "string") {
      report.counts.links++;
      const [, sheet, query = ""] = /^#([a-z0-9-]+)[^?]*(?:\?(.*))?$/.exec(node.hash) || [];
      if (!g.sheets[sheet] && !fs.existsSync(path.join(opts.dataDir, sheet || " ", "map.json"))) report.fail(`${label}: link ${node.hash} leads to no sheet`);
      else if (g.sheets[sheet]) {
        for (const [key, id] of new URLSearchParams(query)) {
          if (kinds[key] && !g.byId[kinds[key]].has(id) && !(key === "item" && g.byId.systems_and_motifs.has(id))) report.fail(`${label}: link ${node.hash} leads to no ${key}`);
        }
      }
    }
    for (const value of Object.values(node)) visit(value, label);
  };
  for (const [name, doc] of docs) visit(doc, name);
}

const withoutComments = (code) => code.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:\\"'`])\/\/.*$/gm, "$1");

/** Renderers place and draw. Names and notes typed into one have no source. */
function checkRenderers(g, stands, opts, report) {
  const dir = path.join(opts.generatorsDir, g.group);
  const files = [path.join(opts.generatorsDir, `${g.group}.js`), ...(fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(".js")).map((f) => path.join(dir, f)) : [])].filter((f) => fs.existsSync(f));
  if (!files.length) return report.fail(`generators/${g.group}: there is no generator`);
  const code = new Map(files.map((file) => [file, withoutComments(fs.readFileSync(file, "utf8"))]));
  const reaches = (file, seen = new Set()) => {
    if (seen.has(file) || !code.has(file)) return false;
    seen.add(file);
    return [...code.get(file).matchAll(/require\(\s*["']([^"']+)["']\s*\)/g)].some(([, to]) =>
      /(^|\/)kit\/source(\.js)?$/.test(to) || (to.startsWith(".") && [to, `${to}.js`].some((name) => reaches(path.resolve(path.dirname(file), name), seen))));
  };
  for (const [file, text] of code) {
    const label = `generators/${path.relative(opts.generatorsDir, file)}`;
    report.counts.renderers++;
    if (!reaches(file)) report.fail(`${label}: never loads sources`);
    const typed = (raw) => { try { return JSON.parse(`"${raw}"`); } catch { return ""; } };
    const missing = new Set();
    for (const [, key, raw] of text.matchAll(/\b(\w+)\s*:\s*"((?:[^"\\\n]|\\.)*)"/g)) if (PRINTED.has(key) && key !== "context" && !stands(typed(raw))) missing.add(typed(raw));
    for (const m of text.matchAll(/"((?:[^"\\\n]|\\.)*)"/g)) {
      // Pairs such as "Saltus -> House Absolute" are keys of layout tables.
      const said = typed(m[1]);
      if ((said.match(/\p{L}{2,}/gu) || []).length < 5 || !/ /.test(said) || /Error\($|must\w*\(|assert\w*\(|console\.\w+\($/.test(text.slice(Math.max(0, m.index - 90), m.index))) continue;
      if (!said.split(/\|\|?| -> /).every(stands)) missing.add(said);
    }
    for (const said of missing) report.fail(`${label}: types ${JSON.stringify(said.slice(0, 90))}, which is not in sources`);
  }
}

/** Run the generator again: data/ must be exactly what sources and renderers make today. */
function checkGenerated(g, opts, report) {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), "sources-"));
  try {
    execFileSync(process.execPath, [path.join(opts.generatorsDir, `${g.group}.js`), "--out", out], { env: { ...process.env, MYTHOGRAPH_SOURCES: opts.sourcesDir }, stdio: ["ignore", "ignore", "pipe"] });
    for (const id of Object.keys(g.sheets)) {
      const list = (dir) => jsonFiles(dir).map((file) => path.relative(dir, file));
      const made = path.join(out, id), kept = path.join(opts.dataDir, id);
      for (const file of new Set([...list(made), ...list(kept)])) {
        report.counts.files_regenerated++;
        const [a, b] = [made, kept].map((dir) => { try { return fs.readFileSync(path.join(dir, file)); } catch { return null; } });
        if (!a) report.fail(`data/${id}/${file}: the generator does not write it`);
        else if (!b) report.fail(`data/${id}/${file}: missing; run node tools/generators/${g.group}.js`);
        else if (!a.equals(b)) report.fail(`data/${id}/${file}: differs from what the generator writes today`);
      }
    }
  } catch (err) {
    report.fail(`generators/${g.group}: ${String(err.stderr || err.message).split("\n").find((line) => /Error|error/.test(line)) || err.message}`);
  } finally {
    fs.rmSync(out, { recursive: true, force: true });
  }
}

// ---- one group --------------------------------------------------------------------

function isValidCitation(value) {
  if (typeof value !== "string" || !value.trim()) return false;
  try {
    validateSources([value], "sources");
  } catch {
    return false;
  }
  return /^https?:\/\//.test(value) || (value.trim().length >= 12 && /\S.*[,·]\s*\S/u.test(value));
}

function checkText(name, doc, report) {
  for (const problem of findVisualViolations(doc, name)) report.fail(problem);
  const visit = (node, at) => {
    if (typeof node === "string") {
      for (const [pattern, what] of LEAKS) if (pattern.test(node)) report.fail(`${name}: ${at} holds ${what}`);
    } else if (node && typeof node === "object") for (const [key, value] of Object.entries(node)) visit(value, `${at}.${key}`);
  };
  visit(doc, "$");
}

function validateSeparatedGroup(group, entry, opts) {
  const errors = [], warnings = [], notes = [];
  const counts = { files: 0, records: 0, references: 0, locators: 0, links: 0, units: 0, units_cited: 0, sheets: 0, texts: 0, renderers: 0, files_regenerated: 0 };
  const report = { fail: (m) => errors.push(`${group}: ${m}`), warn: (m) => warnings.push(`${group}: ${m}`), note: (m) => notes.push(m), counts };
  const result = { group, status: "separated", errors, warnings, notes, counts };

  const dir = path.join(opts.sourcesDir, group);
  if (!fs.existsSync(dir)) { report.fail(`sources/${group} does not exist`); return result; }
  for (const file of DOMAIN_FILES) if (!fs.existsSync(path.join(dir, file))) report.fail(`${file} is missing`);

  const validate = loadSchemas(opts.schemaDir);
  const docs = [];
  for (const file of jsonFiles(dir)) {
    const name = path.relative(dir, file).replace(/\.json$/, "");
    let doc;
    try { doc = JSON.parse(fs.readFileSync(file, "utf8")); } catch (err) { report.fail(`${name}.json: ${err.message}`); continue; }
    counts.files++;
    checkText(name, doc, report);
    // fitness.json answers to tools/check-fitness.js.
    if (name === "fitness") continue;
    docs.push([name, doc]);
    const schema = name.startsWith("sheets/") ? "sheet" : name;
    if (!fs.existsSync(path.join(opts.schemaDir, `${schema}.schema.json`))) report.fail(`${name}.json: no schema describes this file`);
    else for (const problem of validate(schema, doc)) report.fail(`${name}: ${problem}`);
  }
  // The later checks read records by their fields, so they need a sound shape.
  if (errors.length) return result;

  let g;
  try { g = loadSourceGroup(group, opts); } catch (err) { report.fail(err.message); return result; }
  counts.records = Object.entries(RECORDS).flatMap(([file, kinds]) => kinds.map((kind) => g[file][kind]?.length || 0)).reduce((a, b) => a + b, 0);

  if (g.manifest.group !== group) report.fail(`manifest: group is ${g.manifest.group}`);
  const listed = g.manifest.sheets.map(sheetIdOf);
  for (const id of entry.sheets || []) if (!listed.includes(id)) report.fail(`manifest: lacks the sheet ${id} of registry.json`);
  for (const id of listed) if (!(entry.sheets || []).includes(id)) report.fail(`registry.json: lacks the sheet ${id}`);
  const kept = docs.map(([name]) => name).filter((name) => name.startsWith("sheets/"));
  for (const name of kept) if (!listed.includes(name.slice(7))) report.fail(`${name}.json: the manifest does not list it`);
  for (const [id, text] of Object.entries(g.citations.sources)) if (!isValidCitation(text)) report.fail(`citations: ${id} is not a full citation`);

  checkReferences(g, docs, report);
  checkIdentity(g, report);
  checkLocators(g, report);
  checkOrder(g, report);
  checkEvidence(g, report);
  checkLives(g, report);
  checkLinks(g, docs, opts, report);
  const stands = makeTextFinder(g, docs);
  checkSheets(g, stands, opts, report);
  checkRenderers(g, stands, opts, report);
  if (opts.generate) checkGenerated(g, opts, report);

  // A check that looked at nothing has not passed.
  for (const [what, n] of Object.entries(counts)) {
    if (!n && what !== "links" && (what !== "files_regenerated" || opts.generate)) report.fail(`nothing was checked: ${what.replace(/_/g, " ")} is 0`);
  }
  return result;
}

function checkSources(options = {}) {
  const opts = {
    sourcesDir: path.resolve(options.sourcesDir || SOURCES_DIR),
    dataDir: path.resolve(options.dataDir || path.join(REPO_ROOT, "data")),
    generatorsDir: path.resolve(options.generatorsDir || path.join(REPO_ROOT, "tools/generators")),
    schemaDir: path.resolve(options.schemaDir || path.join(SOURCES_DIR, "schema")),
    generate: options.generate !== false,
  };
  const registry = loadRegistry(opts);
  const errors = [], results = [];
  if (options.group && !registry.groups[options.group]) errors.push(`registry.json has no group ${options.group}`);
  for (const [group, entry] of Object.entries(registry.groups)) {
    if (options.group && options.group !== group) continue;
    if (entry.status === "pending" && !options.group) continue;
    if (!["pending", "separated"].includes(entry.status)) errors.push(`registry.json: ${group} has the status ${entry.status}`);
    results.push(validateSeparatedGroup(group, entry, opts));
  }
  if (!options.group) {
    for (const name of fs.readdirSync(opts.sourcesDir, { withFileTypes: true })) {
      if (name.isDirectory() && name.name !== "schema" && !registry.groups[name.name]) errors.push(`sources/${name.name} is not in registry.json`);
    }
  }
  if (!results.length) errors.push("no group was checked");
  errors.push(...results.flatMap((r) => r.errors));
  const warnings = results.flatMap((r) => r.warnings);
  return { ok: !errors.length && !(options.strict && warnings.length), results, errors, warnings };
}

/** docs/sources.md with its record list made again from the schemas. */
function documentRecords(text, schemaDir = path.join(SOURCES_DIR, "schema")) {
  const names = [...DOMAIN_FILES.map((file) => file.slice(0, -5)), "research", "sheet"];
  return text.replace(/(<!-- records -->\n)[\s\S]*(<!-- \/records -->)/, (_, open, close) => `${open}\`\`\`text\n${outline(schemaDir, names)}\n\`\`\`\n${close}`);
}

function main() {
  const { values } = parseArgs({
    allowNegative: true,
    options: {
      group: { type: "string" },
      "sources-dir": { type: "string" },
      "data-dir": { type: "string" },
      "generators-dir": { type: "string" },
      generate: { type: "boolean", default: true },
      strict: { type: "boolean", default: false },
      json: { type: "boolean", default: false },
      "write-docs": { type: "boolean", default: false },
    },
  });
  if (values["write-docs"]) {
    const file = path.join(REPO_ROOT, "docs/sources.md");
    fs.writeFileSync(file, documentRecords(fs.readFileSync(file, "utf8")));
    return;
  }
  const report = checkSources({
    group: values.group,
    sourcesDir: values["sources-dir"],
    dataDir: values["data-dir"],
    generatorsDir: values["generators-dir"],
    generate: values.generate,
    strict: values.strict,
  });
  if (values.json) console.log(JSON.stringify(report, null, 2));
  else {
    for (const r of report.results) {
      const c = r.counts;
      console.log(`${r.errors.length ? "FAIL" : "ok  "} ${r.group}: ${c.records} records, ${c.references} references, ${c.locators} locators, ${c.units_cited}/${c.units} units cited, ${c.links} links, ${c.texts} texts on ${c.sheets} sheets, ${c.renderers} renderers, ${c.files_regenerated} files regenerated`);
      for (const line of r.notes) console.log(`     ${line}`);
    }
    for (const line of report.warnings) console.log(`warn ${line}`);
    for (const line of report.errors) console.error(`FAIL ${line}`);
    console.log(`check-sources: ${report.results.length} groups, ${report.errors.length} errors, ${report.warnings.length} warnings`);
  }
  process.exitCode = report.ok ? 0 : 1;
}

if (require.main === module) main();

module.exports = { checkSources, validateSeparatedGroup, isValidCitation, makeLocatorReader, documentRecords };
