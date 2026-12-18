// What the library offers in the published site: atlas collections (maps,
// family trees, timelines, diagrams) and the Douay-Rheims Bible, plus the
// on-demand work register with verified editorial metadata.
// Raw corpus helpers (`destination`, `studyAddress`, `category`) remain
// exported for research inventory & guide generation while figures, visual
// studies, and comparisons are omitted from the published site.
const path = require("node:path");
const { expect } = require("../engine/validation");
const { figures } = require("./volume-plates");
const { GENRES, metaForCollection, metaForWork } = require("./catalog-meta");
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
    const questions = {};
    const meta = {};
    const byTitle = new Map();
    for (const w of worlds) {
      if (!byTitle.has(w.title)) byTitle.set(w.title, []);
      byTitle.get(w.title).push(w);
    }
    for (const [title, group] of byTitle) {
      meta[title] = metaForCollection(title, group[0]);
      if (group[0].companion && groupQuestions[group[0].companion]) {
        questions[title] = groupQuestions[group[0].companion];
      }
    }
    if (bible) {
      meta["Douay-Rheims Bible"] = metaForCollection("Douay-Rheims Bible", {
        author: "73 books · 1899 American edition",
        category: "Scripture",
      });
    }
    data.links.register = works.map(w => {
      const sheet = w.atlas || w.sheet;
      const title = sheets.get(sheet)?.title;
      const question = groupQuestions[w.group] || w.question;
      if (title && question) questions[title] ??= question;
      const wMeta = metaForWork(w, title);
      return {
        id: w.id,
        title: w.title,
        author: credit(w),
        category: shelf(w),
        ...(sheet && sheets.has(sheet) ? { sheet } : {}),
        ...(w.question ? { question: w.question } : {}),
        ...wMeta,
      };
    });
    for (const [title, group] of byTitle) {
      questions[title] ??= group[0].subtitle || title;
    }
    data.catalogue = {
      works: works.length,
      questions,
      genres: GENRES,
      meta,
      tours: tours ? require("../data/tours.json").tours.length : 0,
      themes: taxonomy ? require("../data/taxonomy.json").collections.length : 0,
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

module.exports = { curate, destination, studyAddress, category };
