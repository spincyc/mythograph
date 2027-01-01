"use strict";
const assert = require("node:assert/strict");
const { test } = require("node:test");
const { extent, inside, mid, strokes } = require("../tools/review/geometry");
const { engraving: fort } = require("../data/treasure-island-stockade/geography.json");
const { engraving: ship } = require("../data/treasure-island-hispaniola/geography.json");
const { fence } = require("../tools/generators/treasure-island/base/stockade.json");
const { spaces, structure, rig, fittings } = require("../tools/generators/treasure-island/base/hispaniola.json");
const { point, deck, sole } = require("../tools/generators/treasure-island/ship").ship();

test("the whole open paling is visible at rest, with one picket at each corner", () => {
  const pickets = fort.filter(r => r.role === "cut" && r.material === "timber" && r.fill && r.sw);
  for (const zoom of [1, 2.4, 6]) {
    const centres = pickets.filter(r => !(r.minZoom > zoom || r.maxZoom <= zoom))
      .flatMap(r => strokes(r.d)).map(p => mid(extent(p)));
    assert.equal(centres.length, 2 * (fence.length + fence.span) / fence.pitch, "pickets at " + zoom);
    assert.equal(new Set(centres.map(p => p.join())).size, centres.length);
    const bounds = extent(centres);
    for (const axis of [0, 1]) {
      const length = axis ? fence.length : fence.span;
      for (const edge of [bounds[axis], bounds[axis + 2]]) {
        assert.equal(centres.filter(p => Math.abs(p[axis] - edge) < 0.1).length, length / fence.pitch + 1);
      }
    }
  }
});

const lines = role => ship.filter(r => r.role === role && r.d).flatMap(r => strokes(r.d));
const foot = point(1, 0)[0] - point(0, 0)[0];
const station = x => (x - point(0, 0)[0]) / foot;

test("both cabin table legs rest on the sole clear of the powder hatch", () => {
  const [a, b, , h] = spaces.table;
  const cabin = [...point(a, sole(b) + h), ...point(b, sole(b))];
  const legs = lines("beyond").map(extent).filter(box => inside(box, cabin) && box[3] - box[1] > foot);
  const hatch = lines("assumed").map(extent).find(([x]) => x > cabin[0] && x < cabin[2]);
  assert.equal(legs.length, 2);
  for (const leg of legs) {
    assert.ok(leg[2] < hatch[0], "a table leg blocks the hatch");
    const x = station(mid(leg)[0]);
    assert.ok(Math.abs(leg[3] - point(x, sole(x))[1]) < 0.1);
  }
});

test("both runs of the after tackle reach the deck beside the tiller", () => {
  const [a, b] = structure.beamStations;
  const stern = [...point(a, rig.boom[0][1]), ...point(b, deck(b))];
  const runs = lines("beyond").filter(p => inside(extent(p), stern) && p[0][1] < point(a, deck(a) + 5)[1]
    && p.at(-1)[1] > point(b, deck(b) + 2)[1]);
  assert.equal(runs.length, 2);
  for (const run of runs) {
    const [x, y] = run.at(-1), u = station(x);
    assert.ok(Math.abs(y - point(u, deck(u))[1]) < 0.1, "a loose end hangs above the deck");
  }
});

test("the apple barrel height fits between the widest stave and the next upright", () => {
  const [x, , diameter, height] = fittings.apple;
  const label = ship.find(r => r.role === "dimension" && r.text === height.toFixed(1) + " ft");
  assert.equal(label.rotate, -90);
  const edge = point(x + diameter / 2, 0)[0];
  const upright = lines("beyond").map(extent).find(([left, top, , bottom]) =>
    left > edge && top < label.y && bottom > label.y);
  assert.ok(label.x - label.size > edge + 0.5, "the rotated figure touches the barrel");
  const rule = strokes(ship[ship.indexOf(label) - 1].d);
  assert.ok(rule[0][0][0] - label.x > 0.4 * label.size, "the tail of the 3 touches the rule");
  assert.ok(extent(rule.flat())[2] < upright[0], "the rule crosses the upright");
});
