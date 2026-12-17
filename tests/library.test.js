const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { compile, library } = require("../tools/data");
const { buildSite } = require("../tools/build");
const { curate, destination } = require("../tools/library");
const { packWorks } = require("../tools/works");
const { figures } = require("../tools/volume-plates");
const { catalog } = require("../tools/studies");
const taxonomy = require("../data/taxonomy.json");
const comparisons = require("../data/comparisons.json");
const { tours } = require("../data/tours.json");

const root = path.join(__dirname, "..");
const corpus = compile();
const { works, worlds } = corpus;
const { entries: register, subjects } = works;
const site = library({ vectorOnly: true }, corpus);
const { offered } = site;
const sheets = new Map(worlds.map(w => [w.id, w]));
const withdrawn = register.filter(w => !destination(w));

test("every entry has something drawn for it, and nothing else is listed", () => {
  for (const e of offered.entries) {
    assert.ok(["figure", "study", "bible"].includes(e.kind), e.id);
    if (e.kind === "figure") assert.ok(offered.figures[e.id].figures.length && e.works.every(([id]) => figures.has(id)), e.id);
    if (e.kind === "study") assert.ok(catalog.some(([id]) => id === e.id) || offered.studies[e.id].includes("<h1>"), e.id);
    for (const key of ["title", "author", "category", "label"]) assert.ok(e[key], e.id + " " + key);
  }
  const listed = offered.entries.flatMap(e => (e.works || []).map(([id]) => id));
  assert.equal(new Set(listed).size, listed.length, "no work is listed twice");
  const drawn = new Set(register.filter(destination).map(w => w.id));
  for (const id of listed) assert.ok(drawn.has(id), id);
  for (const w of register.filter(w => ["figure", "study"].includes(destination(w)))) assert.ok(listed.includes(w.id), w.id);
  assert.equal(new Set(offered.entries.map(e => e.id)).size, offered.entries.length);
  for (const [id] of figures) assert.ok(listed.includes(id), id);
  for (const w of register.filter(w => destination(w) === "sheet")) assert.ok(sheets.has(w.atlas || w.sheet), w.id);
  assert.equal(withdrawn.length, 265);
  for (const w of withdrawn) assert.ok(!w.atlas && !w.sheet && !w.bible && !figures.has(w.id), w.id);
});

test("a study of several books is one entry, and it opens at the section about each book", () => {
  const entry = offered.entries.find(e => e.id === "natural-histories");
  assert.ok(entry.works.length > 1);
  const html = offered.studies[entry.id];
  for (const [id, , at] of entry.works) assert.ok(html.includes(`id="${at}"`), id + " " + at);
});

test("every earlier work address has one place to go", () => {
  const { works: links, notes } = offered.links;
  const listed = new Set(offered.entries.flatMap(e => (e.works || []).map(([id]) => id)));
  assert.match(notes, /^https:\/\/github\.com\/.+\/docs\/readings\/$/);
  for (const w of register) {
    // A book with both a sheet and a section of a study opens its sheet.
    const link = links[w.id], kind = destination(w);
    assert.equal(link === undefined, ["figure", "study"].includes(kind), w.id);
    if (!link) { assert.ok(listed.has(w.id), w.id); continue; }
    if (link.sheet) {
      const sheet = sheets.get(link.sheet);
      assert.ok(!link.book || sheet.books.some(b => b.title === link.book), w.id);
      assert.equal(link.book, w.book, w.id);
    } else if (link.bible) {
      assert.equal(link.bible, w.bible);
    } else {
      assert.deepEqual(Object.keys(link), ["title", "notes"], w.id);
      const [file, anchor] = link.notes.split("#");
      assert.ok(fs.readFileSync(path.join(root, "docs/readings", file), "utf8").includes(`<a id="${anchor}"></a>`), w.id);
      assert.equal(link.title, w.title);
    }
  }
});

test("a new sheet, figure or kind of figure joins the library from its data", t => {
  const { sheet, book, ...genji } = register.find(w => w.id === "tale-of-genji");
  const before = { subjects, entries: [genji] };
  assert.equal(curate(before, worlds).links.works[genji.id].title, genji.title);

  const record = { view: "tides", file: "genji-tides.json", works: [[genji.id, "Genji"]], note: "A note", sources: [["A", "https://example.org/"]] };
  figures.set(genji.id, [record]);
  t.after(() => figures.delete(genji.id));
  const drawn = curate(before, worlds);
  assert.deepEqual(drawn.entries.map(e => [e.kind, e.id, e.title, e.works]), [["figure", "genji-tides", genji.title, [[genji.id, genji.title]]]]);
  assert.equal(drawn.figures["genji-tides"].figures[0].view, "tides");
  assert.equal(drawn.links.works[genji.id], undefined);

  // Two figures of one work share an entry.
  figures.set(genji.id, [record, { ...record, view: "houses", file: "genji-houses.json" }]);
  const pair = curate(before, worlds);
  assert.equal(pair.entries.length, 1);
  assert.equal(pair.figures[genji.id].figures.length, 2);
  figures.delete(genji.id);

  const mapped = curate({ subjects, entries: [{ ...genji, sheet: "narnia" }] }, worlds);
  assert.deepEqual([mapped.entries, mapped.links.works[genji.id]], [[], { sheet: "narnia" }]);
});

test("a figure that is a tree or a timeline is listed with those, under its own plate", () => {
  const views = Object.fromEntries(offered.entries.filter(e => e.kind === "figure").map(e => [e.title, e.views.map(v => [v.view, v.kind])]));
  assert.deepEqual(views["The Mahābhārata"], [["war", "timeline"], ["house", "tree"]]);
  assert.deepEqual(views["War and Peace"], [["lives", "timeline"]]);
  assert.deepEqual(views["The Wire"], [["power", undefined]]);
});

test("themes, tours and comparisons lead only to sheets and the Bible", () => {
  const { atlases } = comparisons;
  for (const a of atlases) for (const e of a.entries) assert.ok(sheets.has(e.worldId) || e.worldId === "engDRA", a.id + " " + e.worldId);
  for (const tour of tours) for (const stop of tour.stops)
    assert.ok(sheets.has(stop.worldId) || /^#bible\//.test(stop.deepLinkHash), tour.id + " " + stop.id);
  const titles = new Set(worlds.map(w => w.title));
  for (const c of taxonomy.collections) assert.ok(titles.has(c.title) || /Bible/.test(c.title), c.title);
});

test("the built site carries no views, marks or page for a withdrawn work", { timeout: 120000 }, t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "mythograph-library-"));
  t.after(() => fs.rmSync(dir, { recursive: true }));
  buildSite(site, dir, { vectorOnly: true });
  const files = fs.readdirSync(dir, { recursive: true }).filter(f => /\.(?:json|js|html|css)$/.test(f));
  const manifest = JSON.parse(fs.readFileSync(path.join(dir, "data/manifest.json"), "utf8"));
  assert.deepEqual(manifest.library.map(e => e.id), offered.entries.map(e => e.id));
  const others = manifest.library.flatMap(e => e.views?.slice(1) || []);
  assert.ok(others.length && others.every(v => v.img));
  for (const { img } of [...manifest.library, ...others, ...manifest.worlds.map(w => ({ img: `thumbs/${w.id}.svg` }))])
    assert.ok(fs.statSync(path.join(dir, img)).size > 800, img);

  const { sections } = packWorks(works, { worlds });
  const shipped = files.map(f => [f, fs.readFileSync(path.join(dir, f), "utf8")]);
  const strings = new Set();
  const walk = value => {
    if (typeof value === "string") strings.add(value);
    else if (value && typeof value === "object") for (const [key, v] of Object.entries(value)) { strings.add(key); walk(v); }
  };
  for (const [f, text] of shipped) if (f.endsWith(".json")) walk(JSON.parse(text));
  const code = shipped.filter(([f]) => !f.endsWith(".json")).map(([, text]) => text).join("\n");
  // The generic views are written from these fields. A short name or date can
  // recur by chance in another source, so compare the sentences.
  for (const w of register.filter(w => !w.atlas && !w.sheet && !w.bible)) {
    const { aid, marks = [] } = sections[w.subject].records[w.id];
    const lines = [aid.focus, ...aid.events.map(e => e[2]), ...(aid.links || []).map(l => l[3]), ...marks.map(m => m[2])];
    for (const line of lines.filter(s => s?.length > 40)) assert.ok(!strings.has(line), w.id + " ships " + line);
    assert.ok(!code.includes(aid.focus), w.id);
  }
  const { works: links } = JSON.parse(fs.readFileSync(path.join(dir, "data/links.json"), "utf8"));
  assert.equal(Object.values(links).filter(l => l.notes).length, withdrawn.length);
});

test("--work builds one work with what was drawn for it, and refuses a work without a visual", () => {
  const select = work => library({ work, vectorOnly: true }, corpus);
  const atlas = select("piranesi");
  assert.deepEqual(atlas.worlds.map(w => w.id), worlds.filter(w => w.title === sheets.get("piranesi").title).map(w => w.id));
  assert.deepEqual(atlas.offered.entries, []);
  assert.deepEqual(atlas.offered.links.works, { piranesi: { sheet: "piranesi", book: "Piranesi", visit: "pages/departure" } });
  const bible = select("bible-tob");
  assert.deepEqual([bible.worlds, bible.bible, bible.comparisons], [[], true, false]);
  assert.deepEqual(bible.offered.links.works, { "bible-tob": { bible: "TOB" } });
  const play = select("hamlet");
  assert.deepEqual(play.worlds.map(w => w.id), ["elsinore"]);
  assert.ok(!play.bible && !play.tours);
  assert.deepEqual(Object.keys(play.offered.studies), ["hamlet"]);
  // In single-work builds these works keep their existing figures alongside the new maps.
  for (const [id, figure, sheet] of [
    ["war-and-peace", "war-and-peace", "war-and-peace-roads"],
    ["burnt-njal", "burnt-njal", "njal-burning"],
    ["the-wire-season-3", "the-wire", "wire-baltimore"],
  ]) {
    const work = select(id);
    assert.deepEqual(work.worlds.map(w => w.id), [sheet], id);
    assert.deepEqual(work.offered.entries.map(e => e.id), [figure], id);
    assert.ok(work.offered.figures[figure].works[id], id);
  }
  assert.throws(() => select("kay-editorial-radio-and-screen-credits"), /Nothing is drawn for kay-editorial-radio-and-screen-credits/);
  assert.throws(() => select("missing-work"), /Unknown work/);
  assert.equal(library({ ids: ["piranesi"], vectorOnly: true }).offered, undefined);
  assert.throws(() => library({ work: "piranesi", ids: ["piranesi"] }), /--work requires/);
  for (const work of ["", " ", false, null]) assert.throws(() => library({ work }), /--work requires/);
});
