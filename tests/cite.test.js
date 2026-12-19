const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const cite = require("../atlas/reader/cite");
const { bibleIndex } = require("../tools/bible");
const { minifyJS, loadScripts } = require("../tools/build");
const { baseline: revision, exports: examples, fixtures } = require("../research/ux-v2/tours-and-bookmarks.json");
const bible = bibleIndex();
const base = "https://spincyc.github.io/mythograph/";
const sheet = { id: "r02", title: "Odyssey", locator: "Butler VI", route: "#odyssey", revision };

test("Wave 21 BibTeX and CSL-JSON match both published examples exactly in Node and the reader", () => {
  const source = fs.readFileSync(require.resolve("../atlas/reader/cite"), "utf8");
  assert.ok(loadScripts().includes(source));
  const context = { _MR: {}, location: { href: "file:///private/reader.html" } };
  vm.runInNewContext(minifyJS(source), context);
  assert.equal(examples.length, 2);
  for (const { fixture, ...expected } of examples) {
    const stop = fixtures.find(f => f.id === fixture);
    const record = Object.freeze({ ...stop, title: expected.csl[0].title, revision });
    assert.deepEqual(cite(record, bible), expected);
    assert.deepEqual(structuredClone(context._MR.cite(record, bible)), expected);
    assert.deepEqual(cite({ ...record, route: expected.permalink }, bible), expected);
  }
});

test("all pilot routes, live sheet IDs, tour stops and Bible books yield public permalinks", () => {
  for (const fixture of fixtures) {
    const got = cite({ ...fixture, title: "Mythograph", revision }, bible);
    assert.equal(got.permalink, base + fixture.route);
  }
  const { discoverMaps } = require("../engine/spec");
  for (const file of discoverMaps()) {
    const id = file.split("/")[0];
    assert.equal(cite({ ...sheet, id, route: "#" + id }).permalink, base + "#" + id);
  }
  for (const tour of require("../data/tours.json").tours) {
    for (const stop of tour.stops) {
      const got = cite({ ...stop, title: tour.title, revision }, bible);
      assert.equal(got.permalink, base + stop.deepLinkHash.replace(/^#bible\//, "bible.html#"));
      assert.ok(got.csl[0].note.includes(stop.source.locator));
    }
  }
  for (const [code, name, , , lengths] of bible) {
    const end = code + "/" + lengths.length + ":" + lengths.at(-1);
    const got = cite({ ...sheet, title: name, route: "#bible/" + end }, bible);
    assert.equal(got.permalink, base + "bible.html#" + end);
  }
});

test("comparative citations accept only a single public lens slug", () => {
  for (const { id, title, domain } of require("../data/comparisons.json").atlases) {
    const route = "#compare/" + id;
    const got = cite({ id: "compare-" + id, title, locator: domain, route, revision });
    assert.equal(got.permalink, base + route);
    assert.ok(got.bibtex.includes(got.permalink));
  }
  for (const route of ["#compare/", "#compare/../private", "#compare/a/b", "#compare/a?notes=private"]) {
    assert.throws(() => cite({ ...sheet, route }));
  }
});

test("canonical parameter order, single encoding and stable revision keys", () => {
  for (const [id, query, ordered] of [
    ["odyssey-itinerary", "item=scheria-sighting&step=0", "step=0&item=scheria-sighting"],
    ["iliad-genealogy", "focus=Critical%20Gloss&mode=cone", "mode=cone&focus=Critical%20Gloss"],
    ["middle-earth-timeline", "books=Beren%20and%20Lúthien%7CThe%20Hobbit&proj=story",
      "proj=story&books=Beren%20and%20L%C3%BAthien%7CThe%20Hobbit"],
  ]) {
    const record = { ...sheet, id, route: "#" + id + "?" + query };
    const got = cite(record);
    assert.equal(got.permalink, base + "#" + id + "?" + ordered);
    assert.equal(got.id, "mythograph-" + id + "-ab46525");
    assert.equal(got.id, cite({ ...record, title: "A revised title" }).id);
    assert.notEqual(got.id, cite({ ...record, revision: "f".repeat(40) }).id);
    assert.deepEqual(got, cite({ ...record, route: got.permalink }));
  }
});

test("TeX metacharacters are escaped once in data and kept separate from url and CSL text", () => {
  const title = "Á & % $ # _ {x} ~ ^ \\input{secret}";
  const got = cite({ ...sheet, title, locator: "V & VI_2", route: "#odyssey-itinerary?step=0&lens=sea-clock" });
  assert.ok(got.bibtex.includes("title = {{Á \\& \\% \\$ \\# \\_ \\{x\\} \\textasciitilde{} \\textasciicircum{} \\textbackslash{}input\\{secret\\}}}"));
  assert.ok(got.bibtex.includes("note = {Witness V \\& VI\\_2."));
  assert.ok(got.bibtex.includes("\\url{" + got.permalink + "}"));
  assert.equal(got.csl[0].title, title);
  assert.equal(got.csl[0].note, "Witness V & VI_2. Atlas revision " + revision + ".");
});

test("local state is never read or exported", () => {
  const dirty = { ...sheet, get camera() { throw new Error("read camera"); }, privateNotes: "secret",
    path: "/tmp/local", href: "file:///private", note: "private", progress: 42, readingThreshold: { odyssey: 12 } };
  assert.deepEqual(cite(dirty), cite(sheet));
  for (const key of ["progress", "camera", "x", "zoom", "notes", "read", "path", "__proto__"]) {
    assert.throws(() => cite({ ...sheet, route: "#odyssey?" + key + "=private" }));
  }
});

test("reject unsafe metadata, malformed selectors, foreign URLs and unknown verses", () => {
  for (const route of [
    "", "#", "#odyssey?", "file:///tmp/reader.html#odyssey", "javascript:alert(1)", "//other.test/#odyssey",
    "https://example.org/#odyssey", "http://spincyc.github.io/mythograph/#odyssey", "#../odyssey",
    "#odyssey?event=", "#odyssey?node=a&event=b", "#odyssey?lens=x&lens=y", "#odyssey?step=NaN",
    "#odyssey?depth=9", "#odyssey?item=%", "#odyssey?item=%7Dx", "#odyssey?node=file%3A%2Ftmp",
    "#odyssey?node=x%26progress%3D9", "#odyssey?node=x%250a", "#odyssey?node=x%0A",
    "#odyssey?item=javascript%3Aab", "#odyssey?lens=x\n", "#bible/XXX/1:1", "#bible/ACT/27:45", "bible.html#ACT/29:1",
    "#bible/ACT/1:0", "bible.html#ACT/27:39/Map/exodus/0",
  ]) assert.throws(() => cite({ ...sheet, route }, bible), undefined, route);
  for (const changes of [
    { id: "Å" }, { id: "x},bad" }, { id: "../x" }, { revision: "ab46525" }, { revision: "g".repeat(40) },
    { locator: " " }, { title: null }, { title: "bad\u0000" }, { title: "C:\\Users\\me" },
    { locator: "data/private.json" }, { locator: "file:///secret" }, { title: "/home/private" }, { locator: "x\u0085y" }, { title: "abc\u2028def" },
  ]) assert.throws(() => cite({ ...sheet, ...changes }));
});
