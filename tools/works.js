// Bind published records to the same numbered witnesses the editorial register
// checks. This is the research index. tools/library.js decides what is offered.
const { research } = require("./inventory");
const { expect, unique } = require("../engine/validation");

const repo = "https://github.com/spincyc/mythograph/blob/main/";
const { volumePlates, locations, figures } = require("./volume-plates");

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
  const sheets = worlds && new Map(worlds.map(w => [w.id, w.title]));
  const roots = new Map(require("../data/taxonomy.json").collections.map(c => [c.id, c]));
  const canon = new Map(require("../data/bible/canon.json").map(b => [b.code, b]));
  const { groups } = research(roots);
  const entries = [], subjects = {}, sections = {};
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

    const aid = volume(work);
    const kind = work.basis ? "listed" : form || (atlas ? "atlas" : "bible");
    entries.push({ id, title, author, edition, subject, group, form: kind, theme: field[0],
      ...(atlas ? { atlas } : {}), ...(bible ? { bible } : {}), ...(heading ? { heading } : {}) });
    section.records[id] = { ...work, aid, guideUrl: repo + "docs/readings/" + anchor };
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
  return { index, sections };
}

module.exports = { packWorks };
