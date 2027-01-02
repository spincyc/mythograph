const assert = require("node:assert/strict");
const path = require("node:path");
const test = require("node:test");
const { fontsCSS } = require("../engine/assets");
const { loadEngine } = require("../engine/config");
const { printLayout, printDepth } = require("../engine/print-layout");
const { compile } = require("../engine/spec");
const { groupOfSheet, loadSheetSource } = require("../tools/kit/source");
const { compose } = require("../tools/print");

const depth = [1, 2.4, 6].map(from => ({ from }));
const source = {
  group: { manifest: { volumes: [{ edition: "A voyage (1890)", units: ["I", "II", "III", "IV"].map(label =>
    ({ label, cite_id: label })) }] } },
  sheet: {
    name: "Upper deck", title: "A voyage", author: "A. Writer", note: "Plan & section",
    sources: ["I", "III", "IV"],
    plate: { base: { shows: ["Deck"], scale: "Feet and metres" }, references: [], depth, print: { format: "A1" } },
  },
};
const data = {
  id: "deck", styles: loadEngine().styles.elevation, places: { engraved: [] },
  geography: {
    chart: "elevation", standard: 4, scale: { label: "20 feet", width: 140 },
    engraving: [
      { d: "M100 250H1300", sw: 1.8, role: "cut", stroke: "ink" },
      { text: "Beams", x: 700, y: 220, size: 6, minZoom: 2.4 },
      { text: "Bolts", x: 700, y: 230, size: 3, minZoom: 6 },
    ],
    sets: [{ id: "boarding", label: "Boarding", layer_ids: ["entry"] }],
    overlays: [{ id: "entry", label: "Across the rail", note: "The party boards.",
      kind: "route", lines: [{ points: [[112, 222], [345, 456]] }] }],
  },
};

test("the paper admits complete depths and the map stays at its full extent", () => {
  const formats = ["A3", "A2", "A1", "24x36"];
  const clock = [1, 1.6, 2.8].map(from => ({ from }));
  assert.deepEqual(formats.map(f => printDepth(printLayout(f), clock)), [1, 1.6, 1.6, 1.6]);
  assert.deepEqual(formats.map(f => printDepth(printLayout(f), depth)), [1, 1, 2.4, 2.4]);
  const small = compose(data, source, { format: "a3" });
  assert.deepEqual(small.pixels, [4961, 3508]);
  assert.doesNotMatch(small.html, /Beams|Bolts|Across the rail|112,222/);
  assert.match(small.html, /viewBox="0 0 1400 960"/);
});

test("the colophon prints each authority once and keeps chapters in their edition range", () => {
  const shared = structuredClone(source);
  shared.sheet.sources.push("pilot");
  shared.citations = { I: "Opening chapter", III: "Third chapter", pilot: "Pilot survey" };
  shared.group.research = { findings: [{ refs: ["I"] }, { refs: ["III", "pilot"] }, { refs: ["pilot"] }] };
  const { html } = compose(data, shared, {});
  assert.match(html, /A voyage \(1890\), I, III–IV/);
  assert.doesNotMatch(html, /Opening chapter|Third chapter/);
  assert.equal(html.match(/Pilot survey/g)?.length, 1);
});

test("an explicit set prints its strokes, key and sources with the planned depth", () => {
  const page = compose(data, source, { set: "boarding" });
  assert.equal(page.name, "deck-ink-A1-boarding");
  assert.deepEqual(page.pixels, [9933, 7016]);
  for (const phrase of ["Beams", "112,222", "Across the rail", "Plan &amp; section",
    "A voyage (1890), I, III–IV", "Feet and metres", "In section", "67.7 mm on paper"]) {
    assert.ok(page.html.includes(phrase), phrase);
  }
  assert.doesNotMatch(page.html, /Bolts/);
  assert.throws(() => compose(data, source, { set: "other" }), /Unknown set/);
});

test("the planned set can be removed for a base proof", () => {
  const plate = { ...source.sheet.plate, print: { format: "A1", set_id: "boarding" } };
  const plan = { ...source, sheet: { ...source.sheet, plate } };
  assert.match(compose(data, plan).html, /data-overlay="entry"/);
  assert.doesNotMatch(compose(data, plan, { base: true }).html, /data-overlay=/);
  assert.throws(() => compose(data, plan, { base: true, set: "boarding" }), /either/);
});

test("an engraved title appears only once, at the depths where it is lettered", () => {
  const geo = data.geography;
  const engraving = [...geo.engraving, { text: "UPPER DECK", size: 16, x: 700, y: 180, minZoom: 2.4 }];
  const titled = { ...data, geography: { ...geo, engraving } };
  const page = compose(titled, source);
  assert.match(page.html, /<header class="running">A. Writer.*A voyage<\/header>/);
  assert.match(page.html, />UPPER DECK<\/text>/);
  assert.doesNotMatch(page.html, /<h1>/);
  assert.match(compose(titled, source, { format: "A3" }).html, /<h1>Upper deck<\/h1>/);
});

function islandSheet(name) {
  return printedSheet(name ? "treasure-island-" + name : "treasure-island");
}

function printedSheet(id) {
  const [world] = compile({ spec: path.join(__dirname, "..", "data", id, "map.json") }).worlds;
  return [world, loadSheetSource(groupOfSheet(id, world), id)];
}

test("only the print adds an upright text face, also available for measures in the drawing", () => {
  const { html } = compose(...islandSheet("stockade"));
  assert.equal((fontsCSS().match(/@font-face/g) || []).length, 2);
  assert.equal(html.match(/data:font\/woff2;base64,/g).length, 3);
  assert.match(html.match(/body\s*{[^}]*}/)[0], /font-family:CartographerText/);
  assert.match(html.match(/main text[^{]*{[^}]*}/)[0], /font-family:Cartographer,CartographerText/);
  assert.ok(html.includes("′") && html.includes("″"));
});

function penWidths({ html }) {
  return Object.fromEntries([...html.matchAll(
    /<div class="pen"><svg[^>]*><path [^>]*stroke-width="([^"]+)"[^>]*><\/svg>([^<]+)/g
  )].map(([, width, label]) => [label, Number(width)]));
}

test("the ship's key distinguishes the cut from the lighter work beyond it", () => {
  const samples = penWidths(compose(...islandSheet("hispaniola")));
  assert.ok(samples["In section"] >= 1.8 * samples["Beyond the cut"]);
  assert.ok(samples["In section"] < 1.85);
});

test("the shore sample follows the coastline at the printed depth, even with many tiny rocks", () => {
  const [world, plan] = islandSheet();
  assert.equal(penWidths(compose(world, plan, { format: "A3" })).Shore, 0.79);
  const { Shore, Level } = penWidths(compose(world, plan, { format: "A1" }));
  assert.equal(Shore, 0.54);
  assert.ok(Shore >= 1.8 * Level);
});

for (const id of ["treasure-island-timeline", "treasure-island-company", "pirate-freedom", "pirate-freedom-castillo-blanco"]) {
  test(`${id} carries its own key, and only a selected set needs explaining in the margin`, () => {
    const [world, plan] = printedSheet(id);
    const [set] = world.geography.sets;
    for (const selected of [undefined, set.id]) {
      const { html } = compose(world, plan, { set: selected });
      const margin = html.match(/<aside>.*?<\/aside>/s)[0];
      assert.doesNotMatch(margin, /<h2>Key<\/h2>/);
      for (const item of plan.sheet.plate.base.shows) assert.ok(!margin.includes(`<p>${item}</p>`));
      assert.equal(margin.includes(`<h2>${set.label}</h2>`), !!selected);
    }
  });
}

test("the imprint still shows the local year on New Year's Eve after midnight UTC", t => {
  const zone = process.env.TZ;
  t.after(() => { if (zone === undefined) delete process.env.TZ; else process.env.TZ = zone; });
  process.env.TZ = "America/Chicago";
  t.mock.timers.enable({ apis: ["Date"], now: Date.parse("2027-01-01T01:00:00Z") });
  const { html } = compose(data, source);
  assert.match(html.match(/<address>.*?<\/address>/)[0], /Mythograph\s+·\s+2026/);
});
