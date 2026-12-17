// What the library offers. A work is listed when something was drawn for it:
// an atlas sheet, a figure, a study, or its own book in the Bible reader.
// A separate, on-demand register keeps individual titles and research addresses.
const fs = require("node:fs");
const path = require("node:path");
const { expect } = require("../engine/validation");
const { figures } = require("./volume-plates");
const { catalog } = require("./studies");
const reader = require("../atlas/reader/volume-figure");
const groupQuestions = require("../data/questions.json");

const root = path.resolve(__dirname, "..");
const repo = "https://github.com/spincyc/mythograph/blob/main/";

// Studies of particular works, by register number, in docs/<study>.html. The
// second cell is the section of a longer study that concerns the work.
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

// Figures and studies join the shelves that the atlas sheets already use.
const shelves = {
  Fantasy: ["epic", "kingdoms", "fantastic", "annals", "malazan", "kay", "kayextras", "series", "pilgrims"],
  "Science fiction": ["memory", "worlds", "shorter", "speculative", "stephenson", "tchaikovsky", "worldbooks"],
  "Classical & mythic": ["classics", "asia", "legends", "sacred"],
  "Literary & historical": ["modern", "border", "pynchon", "britain", "europe", "history", "poetry", "stories", "travel"],
  "Stage & screen": ["stage", "media"],
  Scripture: ["scripture"],
};
const category = Object.fromEntries(Object.entries(shelves).flatMap(([name, ids]) => ids.map(id => [id, name])));

// A figure that is also a family tree or a timeline is listed with those too.
const alike = { house: "tree", lives: "timeline", war: "timeline" };

const read = file => fs.readFileSync(path.join(root, file), "utf8").replaceAll("\r\n", "\n");
const fold = s => s.toLowerCase().replaceAll("’", "'");

// Supply the study with absolute links. The reader adds the local fonts.
function renderWorkStudy(name) {
  return read("docs/" + name + ".html")
    .replace(/@font-face\s*\{[^}]+\}/g, "")
    .replace(/<script src="\.\.\/tools\/passage.js"><\/script>/, () => "<script>" + read("tools/passage.js") + "</script>")
    .replace(/href="([^"#]+[^"]*)"/g, (_, href) => {
      const url = new URL(href, repo + "docs/" + name + ".html");
      if (!/^https?:$/.test(url.protocol)) throw new Error("Unexpected study URL " + href);
      return 'target="_blank" rel="noopener noreferrer" href="' + url.href + '"';
    });
}

// "The Wire" from "The Wire · Season 1" and its fellows.
function shared(titles) {
  const parts = titles.map(t => t.split(" · "));
  let n = 0;
  while (n < parts[0].length && parts.every(p => p[n] === parts[0][n])) n++;
  return parts[0].slice(0, n).join(" · ");
}

// What an address for this work opens. A figure keeps the work's own address,
// so it comes first.
function destination(work) {
  if (figures.has(work.id)) return "figure";
  if (work.atlas || work.sheet) return "sheet";
  if (work.bible) return "bible";
  return plates[work.guide] ? "study" : null;
}

// Number a figure's sources from its own record, without the notes that the
// register keeps for the same work.
function figurePayload(records, works) {
  return {
    figures: records.map(({ view, works: parts, note, sources, file, ...data }) =>
      ({ view, parts, aid: { limit: note, sources, [view]: { ...data, source: 1 } } })),
    works: Object.fromEntries(works.map(({ id, title, author, edition }) => [id, { title, author, edition }])),
  };
}

function curate({ entries: works, subjects }, worlds, { bible = false, studies = false, tours = false, taxonomy = false } = {}) {
  for (const id of Object.keys(subjects)) expect(category[id], "library", "no shelf for subject " + id);
  const entries = [], links = {}, data = { figures: {}, studies: {}, links: { notes: repo + "docs/readings/", works: links } };
  const sheets = new Map(worlds.map(s => [s.id, s]));
  const shelf = w => sheets.get(w.atlas || w.sheet)?.category || category[w.subject];
  // Some credits go on to explain themselves.
  const credit = w => w.author.split(" · ")[0];

  // One entry holds every part of a series, and every figure of a work.
  const order = Object.keys(reader.names);
  const drawn = works.filter(w => figures.has(w.id)).map(w => ({ w,
    records: [figures.get(w.id)].flat().sort((a, b) => order.indexOf(a.view) - order.indexOf(b.view)) }));
  for (const group of Object.values(Object.groupBy(drawn, d => d.records.map(r => r.file).join()))) {
    const { records } = group[0], members = group.map(d => d.w);
    const id = records.length > 1 ? members[0].id : records[0].file.replace(/\.json$/, "");
    const name = shared(members.map(w => w.title)) || members[0].title;
    data.figures[id] = figurePayload(records, members);
    entries.push({ kind: "figure", id, title: name, author: credit(members[0]), category: shelf(members[0]), question: members[0].question,
      label: records.map(r => reader.names[r.view]).join(" · "),
      views: records.map(({ view }) => ({ view, label: reader.names[view], ...(alike[view] ? { kind: alike[view] } : {}) })), works: members.map(w => [w.id, w.title.slice(name.length).replace(/^ · /, "") || w.title]) });
  }

  if (studies) for (const [id, label, title, question] of catalog) {
    const sheet = worlds.find(w => fold(w.title) === fold(title));
    entries.push({ kind: "study", id, title: sheet?.title || title, author: sheet?.author || "Douay-Rheims Bible", category: sheet?.category || "Scripture",
      label, question });
  }
  const studied = works.filter(w => plates[w.guide]);
  for (const [id, members] of Object.entries(Object.groupBy(studied, w => plates[w.guide][0]))) {
    const html = data.studies[id] = renderWorkStudy(id);
    const label = html.match(/<h1>([^<]+)<\/h1>/)[1];
    const one = members.length === 1 && members[0];
    entries.push({ kind: "study", id, title: one ? one.title : label, label: one ? label : members.length + " books",
      author: one ? credit(one) : members.map(w => w.title).join(" · "), category: shelf(members[0]),
      question: one ? one.question : "How do these writers distinguish what they saw from what they heard?",
      works: members.map(w => [w.id, w.title, ...plates[w.guide].slice(1)]) });
  }
  if (bible) entries.push({ kind: "bible", id: "bible", title: "Douay-Rheims Bible", author: "73 books · 1899 American edition",
    category: "Scripture", label: "Maps, timelines, genealogies",
    question: "Where do the journeys of Abraham and his descendants cross?" });

  // Only collection questions and counts travel with the opening page. Keep
  // the individual titles beside the existing #work addresses, including
  // those that lead to figures or studies instead of a sheet.
  if (works.length > 1) {
    const questions = {};
    data.links.register = works.map(w => {
      const sheet = w.atlas || w.sheet, title = sheets.get(sheet)?.title;
      if (title && w.question) questions[title] ??= w.question;
      return { id: w.id, title: w.title, author: credit(w), category: shelf(w),
        ...(sheet ? { sheet } : {}), ...(w.question ? { question: w.question } : {}) };
    });
    for (const w of works) {
      const title = sheets.get(w.atlas || w.sheet)?.title;
      if (title && groupQuestions[w.group]) questions[title] ??= groupQuestions[w.group];
    }
    data.catalogue = {
      works: works.length, questions,
      tours: tours ? require("../data/tours.json").tours.length : 0,
      themes: taxonomy ? require("../data/taxonomy.json").collections.length : 0,
      comparisons: (studies || bible) ? require("../data/comparisons.json").atlases.length : 0,
    };
  }

  // Addresses from before this library. A withdrawn work keeps its title and
  // the place of its research notes.
  for (const w of works) {
    const kind = destination(w);
    if (kind === "sheet") links[w.id] = { sheet: w.atlas || w.sheet, ...(w.book ? { book: w.book } : {}), ...(w.visit ? { visit: w.visit } : {}) };
    else if (kind === "bible") links[w.id] = { bible: w.bible };
    else if (!kind) links[w.id] = { title: w.title, notes: w.subject + ".md#reading-" + String(w.guide).padStart(3, "0") };
  }
  return { entries, ...data };
}

function studyAddress(work) {
  const record = plates[work.guide];
  if (!record) return null;
  const [id, section] = record;
  return "study/" + id + (section ? "?at=" + work.id : "");
}

module.exports = { curate, destination, studyAddress, category };
