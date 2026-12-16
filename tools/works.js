// Bind published records to the same numbered witnesses the editorial register
// checks. Only the build reads dossiers. Readers request one subject at a time.
const fs = require("node:fs");
const path = require("node:path");
const { createHash } = require("node:crypto");
const { research } = require("./inventory");
const { expect, unique } = require("../engine/validation");
const { slug } = require("../engine/styles");

const root = path.resolve(__dirname, "..");
const repo = "https://github.com/spincyc/mythograph/blob/main/";
const { volumePlates, locations, figures } = require("./volume-plates");
const { tables } = require("../atlas/reader/volume-figure");
const plates = {
  382: ["mandeville", "Jerusalem in sight"],
  559: ["hamlet", "The play within the play"],
  602: ["the-door", "The closed door"],
  241: ["natural-histories", "Ishmael’s kinds", "species"],
  620: ["natural-histories", "Portia’s generations", "evolution"],
  454: ["natural-histories", "The high road", "biomes"],
  379: ["natural-histories", "Accounts of the phoenix", "evidence"],
  312: ["natural-histories", "The viper on Melita", "evidence"],
  660: ["natural-histories", "Life in a changed climate", "evidence"],
};

function renderWorkStudy(name) {
  const read = file => fs.readFileSync(path.join(root, file), "utf8").replaceAll("\r\n", "\n");
  return read("docs/" + name + ".html")
    .replace(/@font-face\s*\{[^}]+\}/g, "")
    .replace(/<script src="\.\.\/tools\/passage.js"><\/script>/, () => "<script>" + read("tools/passage.js") + "</script>")
    .replace(/href="([^"#]+[^"]*)"/g, (_, href) => {
      const url = new URL(href, repo + "docs/" + name + ".html");
      if (!/^https?:$/.test(url.protocol)) throw new Error("Unexpected study URL " + href);
      return 'target="_blank" rel="noopener noreferrer" href="' + url.href + '"';
    });
}

// Marks keep the same link when another cue is inserted before them.
function markKey([cue, subject]) {
  const digest = createHash("sha256").update(JSON.stringify([cue, subject])).digest("hex");
  return (slug(cue).slice(0, 28) || "mark") + "-" + digest.slice(0, 10);
}

function sources(items, at) {
  for (const src of items) {
    expect(src?.label && (!Object.hasOwn(src, "url") || /^https?:\/\//.test(src.url) && URL.canParse(src.url)),
      at, "invalid source");
  }
  return items;
}

function packWorks(corpus, { single = false, worlds } = {}) {
  if (single) expect(corpus.entries.length === 1, "works", "expected one work");
  for (const field of ["id", "guide"]) unique(corpus.entries.map(w => w[field]), "works." + field);
  const volume = volumePlates(worlds);
  let land;
  const sheets = worlds && new Map(worlds.map(w => [w.id, w.title]));
  const roots = new Map(require("../data/taxonomy.json").collections.map(c => [c.id, c]));
  const canon = new Map(require("../data/bible/canon.json").map(b => [b.code, b]));
  const { groups } = research(roots);
  const entries = [], subjects = {}, sections = {}, studies = {};
  for (const work of corpus.entries) {
    const { id, title, group, subject, guide, author, edition, atlas, bible, form, field, heading } = work;
    const section = sections[subject] ??= { records: {}, groups: {} };
    subjects[subject] = corpus.subjects[subject];
    const anchor = subject + ".md#reading-" + String(guide).padStart(3, "0");
    const g = groups.get(group);
    const binding = g?.guides.find(row => row.anchor === anchor);
    expect(binding?.title === title && JSON.stringify(binding.checks) === JSON.stringify(work.checks), id,
      "title, group or check assignment differs from " + anchor);
    if (bible) expect(canon.has(bible) && work.checks.every(n => g.checks[n - 1].verses?.every(v =>
      v.startsWith(bible + " "))), id, "wrong scripture assignment");
    if (atlas) expect(roots.has(group) && (!sheets || sheets.get(atlas) === roots.get(group).title),
      id, "wrong atlas assignment");

    const plate = plates[guide];
    if (plate) studies[plate[0]] ??= renderWorkStudy(plate[0]);
    const aid = volume(work);
    if (aid.places?.some(row => row.length === 6)) land ??= require("../assets/work-land.json");
    const aids = work.basis ? [] : Object.keys(tables(aid));
    if (atlas && !aids.includes("atlas")) aids.push("atlas");
    const kind = work.basis ? "listed" : form || (atlas ? "atlas" : "bible");
    entries.push({ id, title, author, edition, subject, group, form: kind, aids, theme: field[0],
      ...(atlas ? { atlas } : {}), ...(bible ? { bible } : {}), ...(heading ? { heading } : {}) });
    const keys = work.marks?.map(markKey);
    if (keys) expect(new Set(keys).size === keys.length, id, "duplicate mark address");
    section.records[id] = {
      ...work, keys, plate, aid, guideUrl: repo + "docs/readings/" + anchor,
    };
    if (!section.groups[group]) {
      const checks = g.checks.map(({ at, finding, refs, review, verses }) => {
        if (review) sources(review.sources, group);
        return { at, finding, refs, verses, ...(review ? { review: {
          decision: review.decision, evidence: review.evidence, resolution: review.resolution, sources: review.sources,
        } } : {}) };
      });
      section.groups[group] = { title: g.title, checks, sources: sources(g.sources, group),
        readings: g.readings, dossier: repo + g.target };
    }
  }
  if (!single) {
    const guides = [...groups.values()].flatMap(g => g.guides);
    expect(entries.length === guides.length && new Set(entries.map(w => w.group)).size === groups.size,
      "works", "incomplete corpus");
    const ids = new Set(entries.map(w => w.id));
    for (const key of Object.keys(locations)) expect(ids.has(key), key, "unknown work in locations");
    for (const key of figures.keys()) expect(ids.has(key), key, "unknown work in figures");
  }
  const groupsById = Object.fromEntries(Object.values(sections).flatMap(s =>
    Object.entries(s.groups).map(([id, group]) => [id, group.title])));
  const index = { version: 1, subjects, groups: groupsById, entries };
  return { index, sections, studies, land };
}

module.exports = { packWorks, markKey };
