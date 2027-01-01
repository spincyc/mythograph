const assert = require("node:assert/strict");
const { test } = require("node:test");
const { strokes } = require("../tools/review/geometry");
const { build, visible, palette } = require("../atlas/render/engraving");
const { compile } = require("../tools/data");

const [world] = compile({ ids: ["treasure-island"], reliefTier: "none" }).worlds;
const { engraving, measuredRelief } = world.geography;
const foot = engraving.find(r => r.text === "Foot of the hill");

test("at rest the slope continues through the future site of Foot of the hill", () => {
  assert.ok(!visible(foot, 1));
  const marks = engraving.filter(r => r.role === "relief" && visible(r, 1)).flatMap(r => strokes(r.d));
  const under = marks.filter(line => line.some(([x, y]) =>
    Math.abs(x - foot.x) < 3.3 * foot.size && y > foot.y - 0.75 * foot.size && y < foot.y));
  assert.ok(under.length > 1, "the hillside still has a rectangular clearing");
});

test("both painters clear the actual letters of each inscription only while it is on the slope", () => {
  for (const edition of ["parchment", "ink"]) for (const zoomRatio of [1, 2.4, 6]) {
    const c = world.styles[edition];
    const { cmds } = build(c, engraving, { zoomRatio }, measuredRelief);
    for (const text of ["Ben Gunn’s Cave", foot.text]) {
      const labels = cmds.filter(cmd => cmd.op === "text" && cmd.text === text);
      assert.equal(labels.length, text === foot.text && zoomRatio === 1 ? 0 : 1);
      for (const label of labels) {
        assert.equal(label.halo, palette(c).land);
        assert.ok(label.haloW > 0 && label.haloW < label.size / 2);
      }
    }
    const hidden = build(c, engraving, { zoomRatio, display: { labels: false } }, measuredRelief);
    assert.ok(hidden.cmds.every(cmd => !cmd.halo));
  }
});

test("inland water names and the cave clear streams as well as hachures", () => {
  for (const c of Object.values(world.styles)) for (const [text, zoomRatio, n] of [
    ["Second river", 2.4, 1], ["Spring", 6, 2], ["Ben Gunn’s Cave", 1, 1],
  ]) {
    const labels = build(c, engraving, { zoomRatio }, measuredRelief).cmds
      .filter(cmd => cmd.op === "text" && cmd.text === text);
    assert.equal(labels.length, n);
    assert.ok(labels.every(cmd => cmd.halo === palette(c).land && cmd.haloW > 0), text);
  }
});

test("the main island fills four fifths of the chart inside the neatline", () => {
  const ys = world.land.coast[0].map(p => p[1]);
  const frame = engraving.find(r => r.role === "frame" && r.d.endsWith("Z"));
  const border = strokes(frame.d)[0].map(p => p[1]);
  const height = Math.max(...border) - Math.min(...border);
  assert.ok((Math.max(...ys) - Math.min(...ys)) / height >= 0.8);
  assert.ok(Math.min(...ys) >= Math.min(...border) + 16);
  assert.ok(Math.max(...ys) <= Math.max(...border) - 16);
  assert.equal(world.geography.scale.width, 3 * measuredRelief.scale * 5280);
});

test("the shore woods name sits over woods at sixfold enlargement", () => {
  const woods = engraving.filter(r => r.role === "cover" && r.fill && visible(r, 6)).flatMap(r => strokes(r.d));
  const name = engraving.find(r => r.place === "shore-woods" && visible(r, 6));
  const inside = (x, y) => woods.some(ring => ring.reduce((inRing, [u, v], i) => {
    const [a, b] = ring.at(i - 1);
    return (v > y) !== (b > y) && x < (a - u) * (y - v) / (b - v) + u ? !inRing : inRing;
  }, false));
  assert.ok(inside(name.x, name.y - name.size * 0.35));
});

test("the sea level line is a lighter pen than the mapped shore at print depth", () => {
  const datum = engraving.find(r => r.role === "level" && r.stroke && visible(r, 2.4));
  // Compare every closed shoreline. The chains of open, short cliff
  // strokes have a longer path string than the outline of the island.
  const shores = engraving.filter(r => r.role === "shore" && r.stroke === "ink" &&
    visible(r, 2.4) && r.d.endsWith("Z"));
  assert.equal(shores.length, world.land.coast.length);
  for (const coast of shores) assert.ok(coast.sw >= 1.8 * datum.sw);
});

test("each feeder reaches a joint on the printed channel at both close depths", () => {
  const streams = engraving.filter(r => r.role === "water" && r.stroke === "blue");
  const feeders = streams.filter(r => r.sw === 0.34 && r.opacity === 0.85).flatMap(r => strokes(r.d));
  assert.ok(feeders.length > 0);
  for (const zoom of [2.4, 6]) {
    const channels = streams.filter(r => visible(r, zoom) && (r.maxZoom === 6 || r.minZoom === 6))
      .flatMap(r => strokes(r.d)).flat();
    for (const line of feeders) {
      const [x, y] = line.at(-1);
      assert.ok(channels.some(([u, v]) => Math.hypot(x - u, y - v) < 0.15), "loose end at " + x + ", " + y);
    }
  }
});

test("the larger survey prints every sounding in the field and clips isobaths to the field", () => {
  const base = require("../tools/generators/treasure-island/base/island.json");
  const { origin, scale } = measuredRelief;
  const inFrame = ([x, y]) => x >= 42 && x <= 1358 && y >= 42 && y <= 918;
  const casts = base.soundings.filter(p => inFrame(origin.map((v, i) => v + scale * p[i])));
  const figures = engraving.filter(r => r.role === "sounding" && visible(r, 6));
  assert.equal(figures.length, casts.length);
  assert.ok(figures.every(r => inFrame([r.x, r.y])));
  const contours = engraving.filter(r => r.role === "water" && r.dash).flatMap(r => strokes(r.d));
  assert.ok(contours.length && contours.flat().every(inFrame));
});

test("the section clears the border graduations and the printed casts", () => {
  const datum = engraving.find(r => r.role === "level" && r.stroke);
  const [[left, y], [right]] = strokes(datum.d)[0];
  assert.ok(left > 42 && right - left > 5 * world.geography.scale.width / 3);
  for (const cast of engraving.filter(r => r.role === "sounding"))
    assert.ok(cast.x < left - 8 || cast.x > right + 8 || Math.abs(cast.y - y) > 8);
});

test("all soundings clear the compass and its numbered rim at every depth", () => {
  const marks = engraving.filter(r => r.role === "scale" && r.text);
  const west = marks.find(r => r.text === "W"), east = marks.find(r => r.text === "E");
  const north = marks.find(r => r.text === "N"), south = marks.find(r => r.text === "S");
  const x = (west.x + east.x) / 2, y = (north.y + south.y) / 2 - north.size * 0.3;
  const radius = (east.x - west.x) / 2 + east.size / 2;
  for (const cast of engraving.filter(r => r.role === "sounding")) {
    const distance = Math.hypot(cast.x - x, cast.y - cast.size * 0.34 - y);
    assert.ok(distance > radius + cast.size / 2, "cast " + cast.text + " inside the compass at " + cast.x + ", " + cast.y);
  }
});

test("the italic water names clear the figures of depth in the approaches", () => {
  const { typeWidth } = require("../tools/type");
  for (const zoom of [1, 2.4, 6]) {
    const labels = engraving.filter(r => r.text && visible(r, zoom));
    const casts = labels.filter(r => r.role === "sounding");
    for (const name of labels.filter(r => r.role === "place" && r.fill === "blue" && !r.onLand)) {
      const half = typeWidth(name.text, name.size, true, name.ls) / 2;
      const angle = (name.rotate || 0) * Math.PI / 180;
      for (const cast of casts) {
        const dx = cast.x - name.x, dy = cast.y - cast.size * 0.34 - name.y;
        const across = dx * Math.cos(angle) + dy * Math.sin(angle);
        const down = dy * Math.cos(angle) - dx * Math.sin(angle);
        const gap = Math.hypot(Math.max(0, Math.abs(across) - half),
          Math.max(0, down - name.size * 0.15, -down - name.size * 0.7));
        assert.ok(gap > cast.size * 0.5, name.text + " touches " + cast.text + " at " + zoom);
      }
    }
  }
});

test("the survey sights and their key use a blue pen distinct from Flint’s red directions", () => {
  const cuts = engraving.filter(r => r.role === "plan" && r.stroke);
  const key = engraving.find(r => r.role === "key" && r.dash);
  assert.ok(cuts.length && cuts.every(r => r.stroke === "blue" && r.stroke === key.stroke));
  assert.ok(engraving.filter(r => r.role === "plan" && r.text).every(r => r.fill === "blue"));
  const marks = world.geography.overlays.find(r => r.id === "flints-bearings");
  assert.equal(marks.color, "#9c2824");
  for (const cut of cuts) for (const line of marks.lines) assert.notDeepEqual(cut.dash, line.dash);
});

test("the hunt has its own pen and each red cross spans the path underneath", () => {
  const hunt = world.books[0].routes.find(r => r.layer_ids?.includes("flints-bearings"));
  const marks = world.geography.overlays.find(r => r.id === "flints-bearings");
  for (const c of [world.styles.parchment, world.styles.relief]) {
    const pen = require("../atlas/journeys").color(0, c, hunt);
    assert.ok(parseInt(pen.slice(3, 5), 16) > parseInt(pen.slice(1, 3), 16), pen);
  }
  // The cross spans 1.56 radii. Allow an arm on each side of a
  // six-unit route casing, even at the southern turn below the pine.
  for (const cross of marks.markers) assert.ok(1.56 * cross.r >= 16);
});

test("neither the Plateau nor the Third pine label covers the southern cross", () => {
  const { typeWidth } = require("../tools/type");
  const marks = world.geography.overlays.find(r => r.id === "flints-bearings");
  const { at: [x, y], r } = marks.markers.toSorted((a, b) => b.at[1] - a.at[1])[0];
  const names = engraving.filter(row => row.place === "spy-glass-plateau" || row.place === "third-tall-tree");
  assert.equal(names.length, 5);
  for (const name of names) {
    const half = typeWidth(name.text, name.size, name.italic, name.ls) / 2;
    const reach = r / Math.pow(name.minZoom || 1, 0.56);
    assert.ok(Math.abs(y - name.y + name.size * 0.35) > reach + name.size * 0.6 ||
      Math.abs(x - name.x) > reach + half, name.text + " at " + (name.minZoom || 1));
  }
});
