const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { validateSubject } = require("../engine/plates");
const { sources } = require("../engine/geography");
const { work } = require("../engine/works");
const { library, compile } = require("../tools/data");
const { packWorks } = require("../tools/works");
const { editorialReport, inventory } = require("../tools/inventory");

const root = path.join(__dirname, "..");
const { offered, worlds, citations } = library({ vectorOnly: true });
const { sections } = packWorks(compile().works, { worlds });

// Pages opened in December 2026 and judged to carry whole texts in copyright
// without any sign of permission. Cite the edition and leave them unlinked.
const copies = /\b(?:scriptslug\.com|wrouesnel\.com|galacticjourney\.org\/stories|hushbugger\.github\.io|agnescameron\.info|moodle2\.units\.it|readli\.net|arena-attachments|tehne\.com|thesuccessfulscreenwriter\.com|lib\.ru|springfieldspringfield\.co\.uk)\b/i;

test("a source may omit its link, but any link must be a web address", () => {
  const plate = { focus: "One room", limit: "Unlocated", sources: [["Printed book, p. 4"]],
    events: [["I", "Meeting", "An encounter", 1]] };
  const check = row => validateSubject({ room: { ...plate, sources: [row] } }, [{ id: "room" }], "one");
  check(["Printed book, p. 4"]);
  for (const url of ["javascript:alert(1)", "example.org/page", "", null, undefined])
    assert.throws(() => check(["Printed book", url]), /sources\[0\]/);
  assert.throws(() => check([]), /sources\[0\]/);

  const { sheet, book, ...reading } = require("../data/works/pilgrims.json")[0];
  const field = (...row) => work({ ...reading, field: row }, "example", new Map());
  field("Topic", "Printed book, p. 4");
  assert.throws(() => field("Topic", "Printed book", "example.org/page"), /invalid field source/);
  assert.throws(() => field("Topic"), /field/);

  const printed = "Jack Vance, The Eyes of the Overworld (Ace, 1966), chapter 4";
  assert.deepEqual(sources([printed, "https://example.org/"], "sheet"), [printed, "https://example.org/"]);
  for (const bad of ["example.org/page", "https://exa mple.org/", "javascript:alert(1) //", "ftp://example.org/a b", " ", 4])
    assert.throws(() => sources([bad], "sheet"), /expected a web URL/);
  assert.throws(() => sources([printed], "bibliography", true), /expected a web URL/);

  const report = inventory();
  const group = structuredClone(report.works[0]);
  const source = group.sources[group.checks[0].refs[0] - 1];
  source.label = "Printed book, p. 4";
  delete source.url;
  assert.match(editorialReport({ ...report, works: [group] }), /<li>Printed book, p\. 4 · /);
});

// Only the fields the figure reader touches while opening one work.
async function open(id, figures) {
  const elements = {};
  const element = () => new Proxy({ open: false, hidden: false, value: "", innerHTML: "", textContent: "",
    dataset: {}, classList: { add() {}, toggle() {} }, clientWidth: 800, length: 1, children: [],
    querySelectorAll: () => [], querySelector: element, closest: element }, {
    get: (el, key) => key in el ? el[key] : typeof key === "string" ? () => {} : undefined,
  });
  const $ = key => elements[key] ??= element();
  $("works-data").textContent = JSON.stringify({ ...offered, figures });
  const history = { state: null, pushState() {}, replaceState() {} };
  const location = { hash: "#work/" + id, href: "https://example.org/", pathname: "/", search: "" };
  const context = vm.createContext({ Cartography: { esc: require("../atlas/render/base").esc }, AtlasLabels: {},
    AtlasCanvas: {}, Journeys: {}, URL, URLSearchParams, history, location,
    document: { getElementById: $, querySelector: element, querySelectorAll: () => [], title: "" },
    window: { addEventListener() {} } });
  const run = name => vm.runInContext(fs.readFileSync(path.join(root, "atlas/reader", name + ".js"), "utf8"), context);
  run("state");
  const reader = context._MR;
  Object.assign(reader, { showToast: assert.fail, atlasData: { title: "" }, libraryEntries: () => offered.entries });
  for (const name of ["source-figure", "volume-figure", "volume", "works"]) run(name);
  await reader.bindWorks();
  await reader.openEntry(offered.entries.find(e => e.works?.some(w => w[0] === id)), location.hash, { fromHash: true });
  return { reader, html: ["workArticle", "volumePlates", "volumeDetail"].map(key => elements[key].innerHTML) };
}

test("the reader prints an unlinked source as plain text and still links the others", async () => {
  const figures = structuredClone(offered.figures);
  const printed = "The Wire, S03E11 (HBO, 2004), as broadcast";
  for (const { aid } of figures["the-wire"].figures) aid.sources[2] = [printed];
  const { reader, html } = await open("the-wire-season-3", figures);
  assert.match(html[1], /<li>The Wire, S03E11 \(HBO, 2004\), as broadcast<\/li>/);
  assert.ok(html[2].includes(printed), "the selected entry cites the printed source");
  for (const part of html) {
    assert.doesNotMatch(part, /href="(?!https?:|#)|undefined/);
    assert.doesNotMatch(part, /<a [^>]*>[^<]*as broadcast/);
  }
  assert.match(html[2], /<a href="https:[^"]*"[^>]*>[^<]* ↗<\/a>/);

  const sheet = worlds.find(w => w.id === "dark-timeline").geography.sources;
  const n = sheet.findIndex(s => !/^https?:/.test(s));
  assert.equal(reader.link(sheet[n], n), `<p class="unlinked">${n + 1}. ${sheet[n]}</p>`);
  assert.match(reader.link(sheet[0], 0), /^<a target="_blank"/);
  assert.equal(reader.link("javascript:alert(1)", 0), "");
});

test("an unlinked citation shared by a plate and its sheets keeps one number", () => {
  for (const id of ["the-eyes-of-the-overworld", "season-1-nov-2019-1986-1953"]) {
    const { aid } = Object.values(sections).map(s => s.records[id]).find(Boolean);
    const printed = aid.sources.filter(row => row.length === 1).map(([label]) => label);
    assert.ok(printed.length, id);
    assert.equal(new Set(printed).size, printed.length, id);
    assert.ok(aid.sources.every(row => row.length === 1 || /^https?:\/\//.test(row[1])), id);
  }
});

test("nothing published links to a page judged to be a copy", () => {
  const published = { offered, sections, worlds, citations };
  for (const [name, value] of Object.entries(published)) assert.doesNotMatch(JSON.stringify(value), copies, name);
  for (const dir of ["data", "docs"]) {
    for (const file of fs.readdirSync(path.join(root, dir), { recursive: true })) {
      if (/\.(?:json|md|html)$/.test(file))
        assert.doesNotMatch(fs.readFileSync(path.join(root, dir, file), "utf8"), copies, dir + "/" + file);
    }
  }
});
