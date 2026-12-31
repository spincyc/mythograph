const assert = require("node:assert/strict");
const { test } = require("node:test");
const { engraving } = require("../engine/engraving");
const press = require("../atlas/render/engraving");
const c = { ink: true, pen: "#141414", paper: "#fff" };
const path = { d: "M4 10L24 20", sw: 0.18, stroke: "ink", role: "index" };
const label = { text: "50", x: 21, y: 22, size: 6, role: "contour" };

test("the reader and the press use one drawing and the same depth intervals", () => {
  const geo = { engraving: engraving([path, { ...label, minZoom: 2.4, maxZoom: 6 }], "test") };
  for (const [zoomRatio, count] of [[1, 0], [2.4, 1], [6, 0]]) {
    const opts = { zoomRatio };
    let canvas;
    press.canvas({ drawDiagramScene: (_, c, drawing) => { canvas = drawing.cmds; } }, {}, c, geo, [], opts);
    const svg = press.svg(c, geo, opts);
    assert.equal(canvas.filter((v) => v.op === "text").length, count);
    assert.equal(svg.match(/<text /g)?.length || 0, count);
    assert.match(svg, /stroke-width="0.18"/);
    assert.equal(canvas.find((v) => v.op === "path").sw, 0.18);
  }
});

test("the reader centres an engraved caption on the same spaces as SVG", () => {
  const text = "  A–A′   THE SLOPE\u00a0TO THE SHORE  ";
  const geo = { engraving: [{ ...label, text, ls: 3.8 }] };
  let caption;
  press.canvas({ drawDiagramScene: (_, c, plate) => { caption = plate.cmds.find(v => v.op === "text"); } }, {}, c, geo, [], {});
  assert.equal(caption.text, "A–A′ THE SLOPE\u00a0TO THE SHORE");
  assert.equal(caption.ls, 3.8);
  assert.equal(geo.engraving[0].text, text);
});

test("a drawing cannot introduce JavaScript, a local palette or an empty interval", () => {
  for (const row of [{ d: 'M2 0" onload="alert()' }, { stroke: "#faf" }, { sw: 0 }, { minZoom: 3, maxZoom: 2 }])
    assert.throws(() => engraving([{ ...path, ...row }], "test"));
});

test("both names of one stop can open it, without a duplicate label over the plan", () => {
  const { engravedPlaces } = require("../tools/kit/engraving");
  const labels = require("../atlas/render/labels");
  const group = { byId: { places: new Map([["door", { name: "South door" }]]) } };
  const sheet = { scope: { place_ids: ["door"] } };
  const rows = [20, 60].map((y) => ({ ...label, y, place: "door", text: "Door" }));
  const second = { ...rows[1], projection: "plan", target: [20, 59] };
  assert.throws(() => engraving([{ ...second, target: [0, -1] }], "test"));
  assert.throws(() => engraving([{ ...second, projection: undefined }], "test"));
  rows[1] = engraving([second], "test")[0];
  const places = engravedPlaces(group, sheet, { rows, positions: { door: [21, 23] } });
  const compiled = { ...places, settlements: { "South door": [21, 23] }, engraved: rows };
  const layout = labels.layout(c, compiled);
  assert.equal(layout.settlements.length, 2);
  assert.equal(layout.settlements[1].y, 59);
  assert.deepEqual(compiled.settlements["South door"], [21, 23]);
  assert.equal(layout.settlements[1].name, "South door");
  assert.ok(layout.settlements[1].label.lb[1] > 50);
  assert.equal(labels(c, compiled), "");
});

test("a measured base needs no additional terrain raster, even for the relief edition", () => {
  const { getReliefAsset } = require("../engine/relief");
  const land = { coast: [[[0, 0], [0, 20], [10, 10]]] };
  const geography = { standard: 4, engraving: [path] };
  const styles = { relief: { usesRelief: true } };
  assert.equal(getReliefAsset({ land, geography, styles }, { python: "missing" }), null);
});

test("visiting the paling and going on to the house preserves both measured stops", () => {
  const { compile } = require("../tools/data");
  const { compute } = require("../atlas/journeys");
  const [w] = compile({ ids: ["treasure-island-stockade"] }).worlds;
  const house = "The Block House", stockade = w.places.within[house];
  assert.ok(stockade);
  const route = { name: "Crossing", stops: [stockade, house] };
  const way = compute(w, [route], w.styles.ink, 1);
  assert.equal(way.presenceRings.length, 0);
  assert.deepEqual(way.legs.map(l => [l.from, l.to]), [[stockade, house]]);
});
