const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");
const { sheets } = require("../tools/export");
const map = require("../atlas/cartography");
const journeys = require("../atlas/journeys");
const labels = require("../atlas/render/labels");
const ornament = require("../atlas/render/ornament");
const sky = require("../atlas/render/sky");

const ids = ["dune-arrakis", "dark-winden", "hyperion", "expanse", "rifters-abyss", "babel"];
const worlds = Object.fromEntries(
  compile({ ids, allLevels: true }).worlds.map((w) => [w.id, { ...w, assets: { font: "", grain: "" } }]),
);

test("cartouches fit inside the frame and stay on their side of each divider", () => {
  for (const id of ["dark-winden", "dune-arrakis"]) {
    const w = worlds[id];
    const [x, y] = w.geography.cartouche;
    const [divider] = w.geography.panels.x;
    for (const style of Object.values(w.styles)) {
      const { halfW, topY, boxH } = ornament.cartoucheMetrics(style, w);
      assert.ok(x - halfW > divider && x + halfW < 1393, id);
      assert.ok(y + topY > 7 && y + topY + boxH < 953, id);
    }
  }
});

test("polar Arrakis has no fixed compass or distance bar and each book stays in its era", () => {
  const w = worlds["dune-arrakis"];
  const g = w.geography;
  assert.equal(g.compass, undefined);
  assert.doesNotMatch(ornament.scaleBar(w.styles.parchment, g), /<rect/);
  const p = map.plate(w, "parchment");
  assert.match(p.ground, /POSITIONS ESTIMATED/);
  assert.match(p.labels, /SCALES DIFFER FROM PANEL TO PANEL/);
  assert.match(p.labels, /North toward the Polar Sink/);
  const [divider] = g.panels.x;
  const inEra = (book, x, y, width = 0, height = 0) =>
    book <= 3 ? x + width <= divider : x > divider && (book === 4 ? y + height < 586 : y > 586);
  for (const [i, book] of w.books.entries()) {
    for (const route of book.routes) {
      for (const name of route.stops) {
        const [x, y] = journeys.position(w, name);
        assert.ok(inEra(i + 1, x, y), name);
      }
    }
  }
  for (const { file, box } of sheets(w)) {
    const m = /^0(\d)-/.exec(file);
    if (m) assert.ok(inEra(Number(m[1]), ...box), file);
  }
});

test("estimated positions are explicit in the plate and do not imply a measured scale", () => {
  for (const id of ["dark-winden", "hyperion", "expanse", "rifters-abyss", "babel"]) {
    const w = worlds[id];
    for (const style of Object.keys(w.styles)) {
      const { ground } = map.plate(w, style);
      assert.match(ground, /POSITIONS ESTIMATED/, id + " " + style);
      if (w.geography.chart === "land") assert.doesNotMatch(ground, /500 km|2 KM · WINDEN/);
    }
  }
  const { w, h, note } = sky.plaqueMetrics(worlds.expanse);
  assert.ok(w >= 238 && h > 67 && note.includes("ESTIMATED"));
  const { ground } = map.plate(worlds.babel, "parchment");
  assert.match(ground, /Interpretive reconstruction of Ringdom architecture/);
  assert.doesNotMatch(ground, /unrecorded Ringdoms/);
});

test("Beebe floats above the Pacific floor and β-Max stays inside the Atlantic inset", () => {
  const w = worlds["rifters-abyss"];
  const { axis, strata, structures, levels } = w.geography;
  const tick = (name) => axis.ticks.find((t) => t.label.includes(name)).y;
  for (const [i, label] of ["SEA SURFACE", "200 M", "1,000 M", "2,200 M"].entries()) {
    assert.equal(tick(label), strata[i].bottom);
  }
  const floor = tick("RIFT FLOOR");
  assert.equal(floor, journeys.position(w, "Juan de Fuca Rift Floor")[1]);
  assert.equal(floor, strata.find((s) => s.kind === "ground").top);
  assert.ok(structures.some((s) => s.kind === "foundation" && s.points[0][1] === floor));
  assert.ok(levels.levels.find((level) => level.name === "Airlock").yBottom < floor);
  const [x, y, width, height] = w.places.regions["Atlantis · Mid-Atlantic Ridge"];
  for (const [i, book] of w.books.entries()) {
    for (const route of book.routes) {
      for (const name of route.stops) {
        const [px, py] = journeys.position(w, name);
        assert.equal(px >= x && px <= x + width && py >= y && py <= y + height, i === 2, name);
        assert.ok(journeys.estimated(w, name), name);
      }
    }
  }
});

test("badge placement receives visible local names, estimate markers and rotated road boxes", () => {
  const c = worlds["dune-arrakis"].styles.parchment;
  const places = { details: { Fort: [220, 320, 1.8, "fort", -10, 6] }, estimates: { Oasis: [720, 610] } };
  const opts = { showDetails: true, zoomRatio: 4, roads: [{ name: "Ridge", midPt: [630, 380], angle: 90 }] };
  const layout = labels.layout(c, places, map.world, 1, opts);
  assert.equal(layout.boxes.markers.length, 2);
  assert.equal(layout.boxes.labels.length, 3);
  assert.equal(layout.details[0].label.ox, -10);
  for (const d of layout.details) assert.ok(layout.boxes.labels.includes(d.label.lb));
  const [left, top, right, bottom] = layout.boxes.labels.at(-1);
  assert.ok((left + right) / 2 > 630 && top < 380 && bottom > 380);
  const hidden = labels.layout(c, places, map.world, 1, { ...opts, showDetails: false });
  assert.equal(hidden.boxes.labels.length + hidden.boxes.markers.length, 0);
});

test("an estimate waits for its own minZoom and stays an estimate", () => {
  const c = worlds["dune-arrakis"].styles.parchment;
  const places = { estimates: { Oasis: [720, 610], Camp: [300, 300, 6] } };
  const seen = (zoomRatio) => labels.layout(c, places, map.world, 1, { showDetails: true, zoomRatio }).details.map((d) => [d.name, d.kind]);
  assert.deepEqual(seen(2), []);
  assert.deepEqual(seen(4), [["Oasis", "estimate"]]);
  assert.deepEqual(seen(6), [["Oasis", "estimate"], ["Camp", "estimate"]]);
  const { places: read } = compile({ ids: ["pirate-freedom"] }).worlds[0], camp = "Buccaneer coast of Hispaniola";
  assert.equal(read.estimates[camp][2], 6);
  assert.ok(!read.settlements[camp]);
});
