const assert = require("node:assert/strict");
const test = require("node:test");
const { loadEngine } = require("../engine/config");
const { printLayout, printDepth } = require("../engine/print-layout");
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
