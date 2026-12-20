// What the library offers in the published site: atlas collections (maps,
// family trees, timelines, diagrams) and the Douay-Rheims Bible, plus the
// on-demand work register with verified editorial metadata.
// Raw corpus helpers (`destination`, `studyAddress`, `category`) remain
// exported for research inventory & guide generation while figures, visual
// studies, and comparisons are omitted from the published site.
const path = require("node:path");
const { expect } = require("../engine/validation");
const { figures } = require("./volume-plates");
const { GENRES, CERTIFICATIONS, metaForCollection, metaForWork, validateCertification } = require("./catalog-meta");
const groupQuestions = require("../data/questions.json");

const repo = "https://github.com/spincyc/mythograph/blob/main/";

// Historical study plate registry for docs/works.md guide compatibility.
const plates = {
  382: ["mandeville"],
  559: ["hamlet"],
  602: ["the-door"],
  241: ["natural-histories", "species"],
  620: ["natural-histories", "evolution"],
  454: ["natural-histories", "biomes"],
  379: ["natural-histories", "evidence"],
  312: ["natural-histories", "evidence"],
  660: ["natural-histories", "evidence"],
};

const shelves = {
  Fantasy: ["epic", "kingdoms", "fantastic", "annals", "malazan", "kay", "kayextras", "series", "pilgrims"],
  "Science fiction": ["memory", "worlds", "shorter", "speculative", "stephenson", "tchaikovsky", "worldbooks"],
  "Classical & mythic": ["classics", "asia", "legends", "sacred"],
  "Literary & historical": ["modern", "border", "pynchon", "britain", "europe", "history", "poetry", "stories", "travel"],
  "Stage & screen": ["stage", "media"],
  Scripture: ["scripture"],
};
const category = Object.fromEntries(Object.entries(shelves).flatMap(([name, ids]) => ids.map(id => [id, name])));

function destination(work) {
  if (figures.has(work.id)) return "figure";
  if (work.atlas || work.sheet) return "sheet";
  if (work.bible) return "bible";
  return plates[work.guide] ? "study" : null;
}

function studyAddress(work) {
  const record = plates[work.guide];
  if (!record) return null;
  const [id, section] = record;
  return "study/" + id + (section ? "?at=" + work.id : "");
}

function curate({ entries: works, subjects }, worlds, { bible = false, tours = false, taxonomy = false } = {}) {
  for (const id of Object.keys(subjects)) expect(category[id], "library", "no shelf for subject " + id);
  const entries = [];
  const links = {};
  const data = { figures: {}, studies: {}, links: { notes: repo + "docs/readings/", works: links } };
  const sheets = new Map(worlds.map(s => [s.id, s]));
  const shelf = w => sheets.get(w.atlas || w.sheet)?.category || category[w.subject];
  const credit = w => w.author.split(" · ")[0];

  if (bible) {
    entries.push({
      kind: "bible",
      id: "bible",
      title: "Douay-Rheims Bible",
      author: "73 books · 1899 American edition",
      category: "Scripture",
      label: "Maps, timelines, genealogies",
      question: groupQuestions.bible,
      img: "thumbs/bible-map.svg",
    });
  }

  if (works.length > 1) {
    validateCertification(bible ? worlds : null);
    const questions = {};
    const meta = {};
    const byTitle = new Map();
    for (const w of worlds) {
      if (!byTitle.has(w.title)) byTitle.set(w.title, []);
      byTitle.get(w.title).push(w);
    }
    for (const [title, group] of byTitle) {
      meta[title] = metaForCollection(title, group[0], group);
      if (group[0].companion && groupQuestions[group[0].companion]) {
        questions[title] = groupQuestions[group[0].companion];
      }
    }
    if (bible) {
      meta["Douay-Rheims Bible"] = metaForCollection("Douay-Rheims Bible", {
        author: "73 books · 1899 American edition",
        category: "Scripture",
      }, []);
    }
    data.links.register = works.map(w => {
      const sheet = w.atlas || w.sheet;
      const hasSheet = Boolean(sheet && sheets.has(sheet));
      const title = hasSheet ? sheets.get(sheet)?.title : undefined;
      const question = groupQuestions[w.group] || w.question;
      if (title && question) questions[title] ??= question;
      const colMeta = title ? meta[title] : w.bible ? meta["Douay-Rheims Bible"] : null;
      const wMeta = metaForWork(w, title, colMeta);
      return {
        id: w.id,
        title: w.title,
        author: credit(w),
        category: shelf(w),
        ...(hasSheet ? { sheet } : {}),
        ...(w.question ? { question: w.question } : {}),
        ...wMeta,
      };
    });
    for (const [title, group] of byTitle) {
      questions[title] ??= group[0].subtitle || title;
    }
    const fullTextCount = Object.values(meta).filter(m => m.cert === "full-text").length;
    const fullTextWorkCount = data.links.register.filter(w => w.cert === "full-text").length;
    data.catalogue = {
      works: works.length,
      questions,
      genres: GENRES,
      certifications: CERTIFICATIONS,
      fullTextCount,
      fullTextWorkCount,
      meta,
      tours: tours ? deriveTours(worlds).tours.length : 0,
      themes: taxonomy ? deriveTaxonomy(worlds).collections.length : 0,
    };
  }

  // Published site links: atlas sheets, Bible books, or research notes (no retired figures/studies).
  for (const w of works) {
    const sheet = w.atlas || w.sheet;
    if (sheet && sheets.has(sheet)) {
      links[w.id] = { sheet, ...(w.book ? { book: w.book } : {}), ...(w.visit ? { visit: w.visit } : {}) };
    } else if (w.bible) {
      links[w.id] = { bible: w.bible };
    } else {
      links[w.id] = { title: w.title, notes: w.subject + ".md#reading-" + String(w.guide).padStart(3, "0") };
    }
  }
  return { entries, ...data };
}

function deriveTaxonomy(worlds, raw = require("../data/taxonomy.json")) {
  const shelves = new Map();
  const companionGroups = new Map();
  for (const w of worlds) {
    const geo = typeof w.geography === "object" && w.geography ? w.geography : null;
    const chart = geo?.chart || "land";
    const archetype = geo?.archetype;
    if (w.companion) {
      let comp = companionGroups.get(w.companion);
      if (!comp) {
        comp = { id: w.companion, title: w.title, category: w.category, sheets: [] };
        companionGroups.set(w.companion, comp);
      }
      comp.sheets.push(w.id);
      continue;
    }
    let shelf = shelves.get(w.title);
    if (!shelf) {
      shelf = { worldId: w.id, forms: new Set() };
      shelves.set(w.title, shelf);
    }
    shelf.forms.add(chart);
    if (archetype) shelf.forms.add(archetype);
  }
  const collections = [];
  for (const entry of raw.collections || []) {
    const shelf = shelves.get(entry.title);
    if (!shelf) continue;
    collections.push({
      ...entry,
      worldId: shelf.worldId,
      visualForms: [...shelf.forms].sort(),
    });
  }
  const liveIds = new Set(collections.map((c) => c.id));
  const heritageLinks = (raw.heritageLinks || []).filter((h) => liveIds.has(h.from) && liveIds.has(h.to));
  const rawCompanions = new Map((raw.companions || []).map((c) => [c.id, c]));
  const companions = [...companionGroups.values()]
    .map((group) => {
      const existing = rawCompanions.get(group.id);
      return {
        id: group.id,
        title: existing?.title || group.title,
        ...(existing?.subject ? { subject: existing.subject } : {}),
        category: existing?.category || group.category,
        sheets: [...group.sheets].sort(),
      };
    })
    .sort((a, b) => a.id.localeCompare(b.id));
  const vocabFor = (field, preferred = []) => {
    const used = new Set(collections.flatMap((c) => c[field]));
    const ordered = preferred.filter((v) => used.has(v));
    for (const v of [...used].sort()) if (!ordered.includes(v)) ordered.push(v);
    return ordered;
  };
  const vocabulary = {
    era: vocabFor("era", raw.vocabulary?.era),
    spatialScale: vocabFor("spatialScale", raw.vocabulary?.spatialScale),
    temporalGeometry: vocabFor("temporalGeometry", raw.vocabulary?.temporalGeometry),
    visualForms: [...new Set(collections.flatMap((c) => c.visualForms))].sort(),
  };
  return { version: raw.version || 1, vocabulary, collections, heritageLinks, companions };
}

function deriveTours(worlds, raw = require("../data/tours.json")) {
  const present = new Set(worlds.map((w) => w.id));
  const tours = (raw.tours || [])
    .map((tour) => ({
      ...tour,
      stops: tour.stops.filter((s) => s.kind === "bible" || present.has(s.worldId)),
    }))
    .filter((tour) => tour.stops.length > 0);
  return { version: raw.version || 1, tours };
}

module.exports = { curate, destination, studyAddress, category, deriveTaxonomy, deriveTours };
