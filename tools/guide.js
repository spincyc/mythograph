// Refresh the public guides from the same inputs as the default reader.
// Keep the reading notes and map captions in their Markdown.
const fs = require("node:fs");
const path = require("node:path");
const { compile } = require("./data");
const { shelfCounts } = require("./inventory");
const { plan } = require("./export");
const { collection } = require("./bible");
const { tours } = require("../data/tours.json");
const { atlases } = require("../data/comparisons.json");
const { subjects } = require("../data/works/index.json");
const root = path.join(__dirname, "..");

const number = n => n.toLocaleString("en-US");
const sum = (rows, value) => rows.reduce((n, row) => n + value(row), 0);
const regions = w => Object.keys(w.places.regions).length;
const axis = g => [g.archetype, g.warp?.mode].filter(Boolean).join(" · ");
const row = cells => "| " + cells.join(" | ") + " |";
const plural = (n, unit) => number(n) + " " + unit + (n === 1 ? "" : "s");

// A block may contain editorial cells. Key them by sheet ID, never by
// position or by a display title that might have changed since publication.
function cells(text, column, suffix) {
  const saved = new Map();
  for (const line of text.split("\n")) {
    if (!line.startsWith("| ")) continue;
    const cols = line.slice(2, -2).split(" | ");
    const id = cols[column]?.match(/data\/([a-z0-9-]+)\/(?:map|geography)\.json/)?.[1];
    if (id && cols[column].includes(suffix)) saved.set(id, cols);
  }
  return saved;
}

function blocks(source, sections) {
  for (const [name, body] of Object.entries(sections)) {
    const marker = "<!-- guide " + name + " -->";
    const end = "<!-- /guide -->";
    const start = source.indexOf(marker);
    const stop = source.indexOf(end, start);
    if (start < 0 || stop < 0 || source.lastIndexOf(marker) !== start ||
        source.slice(start + marker.length, stop).includes("<!-- guide ")) {
      throw Error("Check guide markers for " + name);
    }
    source = source.slice(0, start) + marker + "\n\n" + body + "\n\n" + source.slice(stop);
  }
  return source;
}

function bibleCounts({ books, travels, entities, comparisons }) {
  const visits = travels.flatMap(t => t.stops);
  const stations = books.flatMap(b => b.stations);
  const bookAt = books.flatMap(b => b.chapters.flat().map(() => b.code));
  const across = travels.filter(t => new Set(t.stops.map(([at]) => bookAt[at])).size > 1);
  // Match drawable() in atlas/bible/travel.js, including distinct
  // place IDs that share a point and a gap before an otherwise valid leg.
  const drawable = t => t.stops.some(([, , site, , gap], i) => {
    const prev = t.stops[i - 1]?.[2];
    return !gap && site != null && prev != null && String(entities[site].at) !== String(entities[prev].at);
  });
  return {
    books: books.length, chapters: sum(books, b => b.chapters.length), verses: bookAt.length,
    sections: sum(books, b => b.sections.length), relations: sum(books, b => b.relations.length),
    comparisons: comparisons.length, refs: sum(comparisons, c => c[2].length),
    itineraries: travels.length, across: across.length, visits: visits.length,
    placed: visits.filter(s => s[2] != null).length, staged: travels.filter(t => t.sections.length).length,
    stages: sum(travels, t => t.sections.length), unconnected: travels.filter(t => !drawable(t)).length,
    passages: stations.length, stops: stations.flat().length, located: stations.flat().filter(s => s != null).length,
  };
}

function mapTable(source, model, spatial) {
  const labels = cells(source, 0, "/map.json");
  const plans = plan({ ...model, worlds: spatial });
  const totals = [0, 0, 0, 0, 0, 0];
  const lines = [
    "| Map set | Chart | Selections | Regions | Entries | Groups included | Single locations | SVG sheets |",
    "| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |",
  ];
  spatial.forEach((w, i) => {
    const routes = w.books.flatMap(b => b.routes);
    const nums = [w.books.length, regions(w), routes.length, routes.filter(r => r.members).length,
      routes.filter(r => r.stops.length === 1).length, plans[i].sheets];
    nums.forEach((n, k) => { totals[k] += n; });
    const old = labels.get(w.id);
    const caption = old?.[0].match(/^\[(.+)\]\(/)?.[1] ?? [w.title, w.name].join(" · ");
    const chart = w.geography.survey ? "Urban Survey" : { stars: "Star Chart", elevation: "Elevation", land: "Land" }[w.geography.chart];
    lines.push(row([`[${caption}](data/${w.id}/map.json)`, old?.[1] ?? chart, ...nums.map(number)]));
  });
  lines.push(row(["**Total**", "", ...totals.map(n => `**${number(n)}**`)]));
  return lines.join("\n");
}

const forms = {
  matrix: "Compare episodes, categories and simultaneous scenes across a grid.",
  flow: "Follow a campaign or movement. Check the units and evidence for changes in strength.",
  cosmology: "Read the order of realms and the roles assigned within them.",
  epistemic: "Compare what different narrators know, remember or infer.",
  "faction-board": "Trace claims of allegiance, influence and debt.",
  "phase-space": "Compare possible states and the observations behind them.",
  mandala: "Follow a clock, cycle or repeated phrase around a dial.",
  "cast-hierarchy": "Compare rank, authority and challenges to the stated order.",
  itinerary: "Compare the order of stops with time spent at each place.",
  ledger: "Distinguish offers and valuations from transfers.",
  testimony: "Follow a report through witnesses, copies and retellings.",
  forks: "Choose a branch to examine one possible sequence.",
  score: "Compare audible cues with simultaneous actions and memories.",
  concordance: "Inspect measured word positions or follow a scene index when counts are unavailable.",
};

function formsTable(diagrams) {
  const groups = Object.groupBy(diagrams, w => w.geography.archetype);
  const lines = ["| Form | How to read it | Sheets | Collections |", "| --- | --- | ---: | --- |"];
  for (const key of new Set([...Object.keys(forms), ...Object.keys(groups)])) {
    if (!groups[key]) continue;
    if (!forms[key]) throw Error("Add reading guidance for " + key);
    const links = groups[key].map(w => `[${w.title}](../data/${w.id}/map.json)`);
    lines.push(row(["`" + key + "`", forms[key], links.length, links.join(", ")]));
  }
  return lines.join("\n");
}

function companionTables(source, timelines, trees, diagrams) {
  const saved = cells(source, 1, "-timeline/geography.json");
  const events = [
    "| Collection | Axis | Selections | Events | Links |",
    "| --- | --- | --- | ---: | ---: |",
  ];
  const index = [
    "| Collection | Timeline and event count | Genealogy with cards, unions and edges | Analytical diagrams | Other directions |",
    "| --- | --- | --- | --- | --- |",
  ];
  for (const { id, title, geography: g, books } of timelines) {
    const units = Object.groupBy(books, b => b.unit || "book");
    const selections = Object.entries(units).map(([unit, rows]) => plural(rows.length, unit)).join(", ");
    events.push(row([`[${title}](#${id.replace(/-timeline$/, "")})`, axis(g), selections, g.events.length, g.links.length]));
    const tree = trees.find(w => w.title === title);
    const family = tree?.geography;
    const links = diagrams.filter(w => w.title === title).map(w => {
      const name = w.name.startsWith(title + " · ") ? w.name.slice(title.length + 3) : w.name;
      return `[${w.geography.archetype} · ${name}](../data/${w.id}/map.json)`;
    });
    index.push(row([title, `[${axis(g)} · ${g.events.length}](../data/${id}/geography.json)`,
      family ? `[${family.nodes.length} / ${family.unions.length} / ${family.edges.length}](../data/${tree.id}/geography.json)` : "—",
      links.join(" · ") || "—", saved.get(id)?.at(-1) ?? "—"]));
  }
  return { index: index.join("\n"), events: events.join("\n") };
}

function directory(works, worlds) {
  const { volumePlates, figures } = require("./volume-plates");
  const volume = volumePlates(worlds);
  const figureFiles = new Map([...figures].map(([id, records]) => [id, records.map(r => r.file)]));
  const { names, tables } = require("../atlas/reader/volume-figure");
  const totals = Object.fromEntries(Object.keys(names).map(k => [k, { works: 0, entries: 0 }]));
  let located = 0, pins = 0;
  const { entries } = works;
  const groups = new Set(entries.map(w => w.group)).size;
  const bySubject = Object.groupBy(entries, w => w.subject);
  const ordered = Object.entries(works.subjects).sort(([, a], [, b]) => a.localeCompare(b, "en"));
  const listed = entries.filter(w => w.basis);
  const readings = entries.filter(w => w.form && !w.basis);
  const marks = sum(readings, w => w.marks.length);
  const summary = `**${number(entries.length - listed.length)} works** and a reading list of ${listed.length} more, in ${ordered.length} subjects and ${groups} research groups. ` +
    `${entries.filter(w => w.atlas).length} works link to atlas sheets, ${entries.filter(w => w.sheet).length} open a companion map, ${entries.filter(w => w.bible).length} open Bible books and ` +
    `${readings.length} have their own readings with ${number(marks)} selectable marks across ${new Set(readings.map(w => w.form)).size} forms.`;
  const plain = text => text.replace(/([\\|[\]*_`])/g, "\\$1");
  const lines = [
    "<!-- Generated by node tools/guide.js from data/works. -->", "", "# Works", "",
    "This directory lists " + summary, "",
    "Titles open the hosted reader once this build is published. For a [local build](../README.md#build-your-own-atlas), append the same `#work/<id>` fragment or pass the ID to `node tools/build.js --work <id>`.", "",
    "**Record** opens the editable JSON. **Evidence** opens the reading note with its sources and reviews. **Group only** means the note has no individual numbered check. **Bibliography only** identifies catalogue readings based entirely on documented records. Atlas sheets and Bible books have separate indexes.", "",
    "**Reading list** entries rest on blurbs, reviews or catalogue records. They keep their notes and sources and have no visual aids. [Reading the visual aids](volume-plates.md) explains the scales, sources and coverage, and how much evidence each view needs before it appears. Counts refer to entries in each view. The same scene can appear in more than one view.", "",
    "| Visual aid | Works | Entries |", "| --- | ---: | ---: |",
    "## Subjects", "",
    ordered.map(([id, label]) => `[${plain(label)} (${bySubject[id].length})](#subject-${id})`).join(" · "),
  ];
  for (const [id, label] of ordered) {
    // Point to the work itself even when nearby entries span many lines.
    const file = "data/works/" + subjects.find(s => s.id === id).file;
    const source = fs.readFileSync(path.join(root, file), "utf8").split("\n");
    const records = new Map();
    source.forEach((line, index) => {
      for (const [, key] of line.matchAll(/"id"\s*:\s*"([a-z0-9-]+)"/g)) records.set(key, index + 1);
    });
    lines.push("", `<a id="subject-${id}"></a>`, `## ${plain(label)}`, "", "[↑ Subjects](#subjects)", "",
      "| Work | Author or credit | Form | Marks | Visual aids | Sources |", "| --- | --- | --- | ---: | --- | --- |");
    for (const w of bySubject[id]) {
      if (!records.has(w.id)) throw Error("Missing record in " + file + " for " + w.id);
      const title = `[${plain(w.title)}](https://spincyc.github.io/mythograph/#work/${w.id})`;
      const note = w.checks.length ? "Evidence" : "Group only";
      const evidence = `[${note}](readings/${id}.md#reading-${String(w.guide).padStart(3, "0")})`;
      const record = `[Record](../${file}#L${records.get(w.id)})`;
      const form = w.basis ? "Reading list · " + (w.basis === "register" ? "records" : "notices") : w.form === "catalogue" && w.marks.every(m => m[3] === "documented")
        ? "catalogue · Bibliography only" : w.form || (w.atlas ? "Atlas" : "Bible");
      const data = w.basis ? {} : tables(volume(w));
      for (const [k, rows] of Object.entries(data)) {
        totals[k].works++;
        totals[k].entries += rows.length;
      }
      const sites = data.atlas?.filter(p => p.lon !== undefined).length || 0;
      if (sites) located++;
      pins += sites;
      const views = Object.keys(names).filter(k => data[k]).map(k => names[k] + " " + data[k].length);
      const plates = w.bible ? "../data/bible/threads.json" : "../data/plates/" + id + ".json";
      const figure = (figureFiles.get(w.id) || []).map((file, i) => " · [Figure data" + (i ? " " + (i + 1) : "") + "](../data/figures/" + file + ")").join("");
      const sources = record + " · " + evidence + " · [Visual data](" + plates + ")" + figure;
      lines.push(row([title, plain(w.author), form, (!w.basis && w.marks?.length) || "—", views.join(" · ") || "—", sources]));
    }
  }
  lines.splice(lines.indexOf("## Subjects"), 0, ...Object.keys(names).map(k =>
    row([names[k], number(totals[k].works), number(totals[k].entries)])), "",
    number(located) + " works have " + number(pins) + " geographic reference points between them. Other settings are named with their scenes, in the notes below the figures or on the collection maps. The Atlas filter also includes works with a collection map alone.", "");
  return { summary, text: lines.join("\n") + "\n" };
}

function generate(docs, model = compile(), bible = collection()) {
  const { worlds } = model;
  const works = directory(model.works, worlds);
  const shelves = Object.values(shelfCounts(worlds));
  const selections = sum(shelves, s => sum(Object.values(s), n => n));
  const local = sum(worlds, w => w.books.length);
  const { timeline: timelines, genealogy: trees, diagram: diagrams } = Object.groupBy(worlds, w => w.geography.chart);
  const spatial = worlds.filter(w => ["land", "stars", "elevation"].includes(w.geography.chart));
  const cards = trees.flatMap(w => w.geography.nodes);
  const names = sum(cards, n => n.forms?.length ?? 0);
  const table = Object.fromEntries(timelines.map(w => [w.id, w]));
  // Match the order in which the notes are read. A new sheet needs its
  // own evidence note before it can appear in a public guide.
  const order = [...docs.chronology.matchAll(/<a id="([\w-]+)"><\/a>\n## \[.+?\]\(\.\.\/data\/([\w-]+)\/geography.json\)/g)];
  if (order.length !== timelines.length || new Set(order.map(m => m[2])).size !== timelines.length ||
      order.some(([, anchor, id]) => !table[id] || id !== anchor + "-timeline")) {
    throw Error("Check chronology notes and anchors for every timeline");
  }
  const { index, events } = companionTables(docs.representations, order.map(m => table[m[2]]), trees, diagrams);
  const eventCount = number(sum(timelines, w => w.geography.events.length));
  const links = timelines.flatMap(w => w.geography.links);
  const jumps = links.filter(l => ["time-jump", "time-loop", "retrograde", "bootstrap", "world-hop"].includes(l.kind));
  const types = new Set(diagrams.map(w => w.geography.archetype)).size;
  const b = bibleCounts(bible);
  const readme = blocks(docs.readme, {
    works: `The [works directory](docs/works.md) lists ${works.summary}`,
    travelers: `Choose **Travelers** to follow Abraham, Paul or David, or follow Israel from Exodus to Josue. The map includes ${b.itineraries} itineraries and ${b.passages} shorter passage journeys. [Link verses](docs/bible.md#linking-your-own-verses) lets you assemble a path from individual verses and ranges of stops across books.`,
    collection: `The **${shelves.length} literary and screen collections** contain **${worlds.length} sheets** with ${number(sum(worlds, regions))} named regions and zones. Explore the ${spatial.length} geographical sheets below, the [${timelines.length} timelines](docs/chronology.md), or the [${trees.length} genealogies and ${diagrams.length} analytical diagrams](docs/representations.md).

The atlas sheets contain **${selections} distinct selections** across books, parts, seasons and overviews. Counting each appearance on a sheet gives ${local} local records, including ${sum(spatial, w => w.books.length)} geographical selections, ${sum(timelines, w => w.books.length)} timeline selections and ${sum(trees, w => w.books.length)} genealogy guides. The [${tours.length} guided tours](data/tours.json) contain ${sum(tours, t => t.stops.length)} stops. The [${atlases.length} comparisons](data/comparisons.json) bring together ${sum(atlases, a => a.entries.length)} entries.

${mapTable(docs.readme, model, spatial)}`,
    companions: `- **Analytical diagrams** use ${types} [visual forms](docs/representations.md#analytical-diagrams) in Folio, Obsidian and Ink. Compare the sound of clocks in *Mrs Dalloway*, the order of witnesses in *Dracula* or the terms of an offer in *The Iliad*.
- **Genealogies** contain ${cards.length} cards and ${names} named forms. Use **People & entities** to trace kinship, adoption, hosts, composites and alternate worlds. A shared name alone cannot establish an identity.
- **Timelines** contain ${eventCount} events and ${links.length} links. Open **Event index** to find a scene. On narrative plots, switch between **Reading order** and **Story order**. Select **Links** to trace journeys through time, causation and alternate outcomes.`,
  });
  const chronology = blocks(docs.chronology, {
    chronology: `For each work, open the linked sheet for its event list and numbered sources. The references below support each sheet’s choice of scale or sequence. Each of the ${eventCount} event records has a more specific locator and source list. A locator may be an episode, chapter, letter, passage or identifiable scene. No uniform calendar is assumed. Event positions can be estimates, parallel developments or editorial choices within a partial order.

The reader’s **Links** view lets you inspect ${links.length} connections, including ${jumps.length} jumps, loops, backward movements, bootstrap links or crossings between worlds. A link citation may identify the two passages being compared. Inferred links are editorial readings of those passages.

${events}`,
  });
  const representations = blocks(docs.representations, {
    summary: `The [chronology guide](chronology.md) explains the choices behind all ${timelines.length} timelines. Their ${eventCount} events and ${links.length} links each have a locator and at least one source. The ${trees.length} genealogies have ${cards.length} cards and ${names} named forms with context. Each card identifies a scene or passage and cites its evidence. The ${diagrams.length} analytical diagrams use ${types} forms with ${sum(diagrams, regions)} zoomable zones and ${sum(diagrams, w => w.geography.stops?.length ?? 0)} indexed stops.`,
    forms: formsTable(diagrams),
    index,
  });
  const scripture = blocks(docs.bible, {
    corpus: `The reader uses the ${b.books} books of the Catholic canon in the [Douay-Rheims 1899 American Edition](https://ebible.org/engDRA/). Its ${number(b.chapters)} chapters have ${number(b.verses)} numbered verses. The reader preserves the transcription, including apparent errors such as “captiveof” at Tobias 7:4. Compare the linked chapter when a reading matters. The source supplies verse text, without a critical apparatus or the full notes of a particular printed volume.

The guides contain ${number(b.sections)} passage sections and ${number(b.relations)} annotated relationships. The ${b.comparisons} selected comparisons link ${b.refs} references across all ${b.books} books.`,
    itineraries: `Of the ${b.itineraries} itineraries for travelers, groups and objects, ${b.across} cross books. Their ${number(b.visits)} visits have ${number(b.placed)} proposed locations. Across ${b.staged} itineraries there are ${b.stages} named stages. For ${b.unconnected} itineraries the evidence leaves no pair of consecutive, distinct sites to connect. The ${b.passages} shorter passage journeys cover some of the same events, with ${number(b.located)} of their ${number(b.stops)} stops located. Place indexes also include references in speeches and letters that give no evidence of a visit.`,
  });
  return { readme, works: works.text, chronology, representations, bible: scripture };
}

const files = { readme: "README.md", works: "docs/works.md", chronology: "docs/chronology.md", representations: "docs/representations.md", bible: "docs/bible.md" };
function readGuides() {
  return Object.fromEntries(Object.entries(files).map(([key, file]) => {
    const target = path.join(root, file);
    return [key, key === "works" && !fs.existsSync(target) ? "" : fs.readFileSync(target, "utf8")];
  }));
}

if (require.main === module) {
  const args = process.argv.slice(2);
  if (args.length && (args.length !== 1 || args[0] !== "--check")) throw Error("Usage: node tools/guide.js [--check]");
  const model = compile();
  const bible = collection();
  const docs = readGuides();
  const next = generate(docs, model, bible);
  for (const [key, file] of Object.entries(files)) {
    if (next[key] === docs[key]) continue;
    if (args.length) {
      console.error("Stale " + file + ". Run node tools/guide.js");
      process.exitCode = 1;
    } else {
      fs.writeFileSync(path.join(root, file), next[key]);
      console.log("Updated " + file);
    }
  }
}

module.exports = { generate, readGuides, bibleCounts };
