const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { compile, library } = require("../tools/data");
const { buildSite } = require("../tools/build");
const { curate, destination } = require("../tools/library");
const { siteBooks } = require("../tools/site-books");
const { packWorks } = require("../tools/works");
const { figures } = require("../tools/volume-plates");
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

test("the published library omits retired figures and visual studies while keeping raw figure files on disk", () => {
  assert.deepEqual(offered.entries.map(e => [e.kind, e.id]), [["bible", "bible"]]);
  assert.deepEqual(offered.figures, {});
  assert.deepEqual(offered.studies, {});
  for (const e of offered.entries) {
    for (const key of ["title", "author", "category", "label"]) assert.ok(e[key], e.id + " " + key);
  }
  // Raw historical files under data/figures/ remain intact on disk.
  assert.ok(figures.size > 0);
  for (const w of register.filter(w => destination(w) === "sheet")) assert.ok(sheets.has(w.atlas || w.sheet), w.id);
  assert.equal(withdrawn.length, 16);
  for (const w of withdrawn) assert.ok(!w.atlas && !w.sheet && !w.bible && !figures.has(w.id), w.id);
});

test("every earlier work address has one place to go in the published site", () => {
  const { works: links, notes } = offered.links;
  assert.match(notes, /^https:\/\/github\.com\/.+\/docs\/readings\/$/);
  for (const w of register) {
    const link = links[w.id];
    assert.ok(link, w.id);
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

test("the public site holds the books of data/site.json and nothing else", () => {
  const { sheets: shown, groups, limits } = siteBooks();
  const { worlds, offered, bible, tours, taxonomy } = library({ published: true, vectorOnly: true });
  assert.deepEqual(worlds.map(w => w.id).sort(), [...shown].sort());
  assert.deepEqual(new Set(offered.links.register.map(w => w.sheet)).isSubsetOf(new Set(shown)), true);
  assert.deepEqual([offered.entries, bible, tours, taxonomy], [[], undefined, undefined, undefined]);
  assert.ok(offered.links.register.length >= groups.length);
  // No card has a tag unless its book is listed with a reason.
  assert.ok(Object.entries(offered.catalogue.meta).every(([title, m]) => m.limited === limits[title] && m.cert === undefined));

  const registry = { groups: { one: { title: "One", sheets: ["a", "b"] }, two: { title: "Two", sheets: ["c"] } } };
  const site = books => siteBooks({ version: 1, books }, registry);
  assert.deepEqual(site([{ group: "one" }, { group: "two", limited: "Only the first half could be had." }]),
    { groups: ["one", "two"], sheets: ["a", "b", "c"], limits: { Two: "Only the first half could be had." }, also: [] });
  assert.throws(() => site([]), /at least 1/);
  assert.throws(() => site([{ group: "three" }]), /not in sources\/registry/);
  assert.throws(() => site([{ group: "one" }, { group: "one" }]), /duplicate/);
  assert.throws(() => site([{ group: "one", limited: "" }]), /nonempty/);
  assert.throws(() => siteBooks({ version: 1, books: [{ group: "one" }], also: ["figures"] }, registry), /unknown part/);
  const meta = curate({ subjects, entries: register }, corpus.worlds, { limits: { Piranesi: "Read in excerpts." } }).catalogue.meta;
  assert.deepEqual(Object.entries(meta).filter(([, m]) => m.limited).map(([title, m]) => [title, m.limited]), [["Piranesi", "Read in excerpts."]]);
});

test("a new sheet joins the library from its data without reintroducing retired figures", () => {
  const { sheet, book, ...genji } = register.find(w => w.id === "tale-of-genji");
  const before = { subjects, entries: [genji] };
  assert.equal(curate(before, worlds).links.works[genji.id].title, genji.title);

  const mapped = curate({ subjects, entries: [{ ...genji, sheet: "narnia" }] }, worlds);
  assert.deepEqual([mapped.entries, mapped.links.works[genji.id]], [[], { sheet: "narnia" }]);
});

test("themes, tours and comparisons lead only to sheets and the Bible", () => {
  const { atlases } = comparisons;
  for (const a of atlases) for (const e of a.entries) assert.ok(sheets.has(e.worldId) || e.worldId === "engDRA", a.id + " " + e.worldId);
  for (const tour of tours) for (const stop of tour.stops)
    assert.ok(sheets.has(stop.worldId) || /^#bible\//.test(stop.deepLinkHash), tour.id + " " + stop.id);
  const titles = new Set(worlds.map(w => w.title));
  for (const c of taxonomy.collections) assert.ok(titles.has(c.title) || /Bible/.test(c.title), c.title);
});

test("the built site carries no views, marks or page for a withdrawn work and omits figures/studies/comparisons", { timeout: 120000 }, t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "mythograph-library-"));
  t.after(() => fs.rmSync(dir, { recursive: true }));
  buildSite(site, dir, { vectorOnly: true });
  assert.ok(!fs.existsSync(path.join(dir, "studies.html")));
  assert.ok(!fs.existsSync(path.join(dir, "data/comparisons.json")));
  assert.ok(!fs.existsSync(path.join(dir, "data/figures")));
  assert.ok(!fs.existsSync(path.join(dir, "data/studies")));

  const files = fs.readdirSync(dir, { recursive: true }).filter(f => /\.(?:json|js|html|css)$/.test(f));
  const manifest = JSON.parse(fs.readFileSync(path.join(dir, "data/manifest.json"), "utf8"));
  assert.deepEqual(manifest.library.map(e => e.id), offered.entries.map(e => e.id));
  for (const { img } of [...manifest.library, ...manifest.worlds.map(w => ({ img: `thumbs/${w.id}.svg` }))])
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
  for (const w of register.filter(w => !w.atlas && !w.sheet && !w.bible)) {
    const { aid, marks = [] } = sections[w.subject].records[w.id];
    const lines = [aid.focus, ...aid.events.map(e => e[2]), ...(aid.links || []).map(l => l[3]), ...marks.map(m => m[2])];
    for (const line of lines.filter(s => s?.length > 40)) assert.ok(!strings.has(line), w.id + " ships " + line);
    assert.ok(!code.includes(aid.focus), w.id);
  }
  const { works: links } = JSON.parse(fs.readFileSync(path.join(dir, "data/links.json"), "utf8"));
  assert.ok(Object.values(links).filter(l => l.notes).length >= withdrawn.length);
});

test("--work builds one work with what was drawn for it, and refuses a work without a visual", () => {
  const select = work => library({ work, vectorOnly: true }, corpus);
  const atlas = select("piranesi");
  assert.deepEqual(atlas.worlds.map(w => w.id), worlds.filter(w => w.title === sheets.get("piranesi").title).map(w => w.id));
  assert.deepEqual(atlas.offered.entries, []);
  assert.deepEqual(atlas.offered.links.works, { piranesi: { sheet: "piranesi", book: "Piranesi", visit: "pages/departure" } });
  const bible = select("bible-tob");
  assert.deepEqual([bible.worlds, bible.bible], [[], true]);
  assert.deepEqual(bible.offered.links.works, { "bible-tob": { bible: "TOB" } });
  const play = select("hamlet");
  assert.deepEqual(play.worlds.map(w => w.id), ["elsinore"]);
  assert.ok(!play.bible && !play.tours);
  for (const [id, sheet] of [
    ["war-and-peace", "war-and-peace-roads"],
    ["burnt-njal", "njal-burning"],
    ["the-wire-season-3", "wire-baltimore"],
  ]) {
    const work = select(id);
    assert.deepEqual(work.worlds.map(w => w.id), [sheet], id);
    assert.deepEqual(work.offered.entries, [], id);
  }
  assert.throws(() => select("kay-editorial-radio-and-screen-credits"), /Nothing is drawn for kay-editorial-radio-and-screen-credits/);
  assert.throws(() => select("missing-work"), /Unknown work/);
  assert.equal(library({ ids: ["piranesi"], vectorOnly: true }).offered, undefined);
  assert.throws(() => library({ work: "piranesi", ids: ["piranesi"] }), /--work requires/);
  for (const work of ["", " ", false, null]) assert.throws(() => library({ work }), /--work requires/);
});
