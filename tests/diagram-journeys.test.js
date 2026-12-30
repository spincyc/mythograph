const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { library } = require("../tools/data");
const map = require("../atlas/cartography");
const trips = require("../atlas/journeys");

const { discoverMaps } = require("../engine/spec");
const genealogies = discoverMaps().map((ref) => ref.split("/")[0]).filter((id) => id.endsWith("-genealogy"));
const model = library({
  ids: [...genealogies, "broken-earth-timeline", "dark-timeline", "three-body-timeline", "ulysses-timeline"],
  reliefTier: "none",
});
const chart = (id) => ({ ...model.worlds.find((w) => w.id === id), assets: model.shared });

function intersects(b, [left, top, right, bottom]) {
  return b.u + b.halfW > left && b.u - b.halfW < right && b.v + b.halfH > top && b.v - b.halfH < bottom;
}

test("every genealogy tour places each distinct stop beside a card, clear of all cards", () => {
  for (const id of genealogies) {
    const data = chart(id);
    if (data.geography.chart !== "genealogy") continue; // a painting of a family has no cards
    const cards = map.prepareWorld(data).nodes.map(({ _rect: r }) => [r.x, r.y, r.x + r.w, r.y + r.h]);
    for (const route of data.books.flatMap((b) => b.routes)) {
      const box = trips.bounds(data, [route]);
      const [x, y, w, h] = box;
      const printUnit = Math.max(w, h) / 1100;
      for (const [c, unit] of [[data.styles.parchment, printUnit], [data.styles.relief, 0.3], [data.styles.ink, 1.12]]) {
        const layout = trips.compute(data, [route], c, unit, { box });
        assert.deepEqual(layout.legs, []);
        assert.equal(layout.badges.length, new Set(route.stops).size);
        for (const b of layout.badges) {
          const context = [id, route.name, b.name].join(" / ");
          assert.ok(b.card, context);
          assert.ok(!cards.some((r) => intersects(b, r)), context);
          assert.ok(b.u - b.halfW >= x && b.v - b.halfH >= y, context);
          assert.ok(b.u + b.halfW <= x + w && b.v + b.halfH <= y + h, context);
        }
      }
    }
  }
});

test("an itinerary cannot introduce family ties or reveal disabled overlays in SVG or Canvas", () => {
  const data = chart("solar-cycle-genealogy");
  const c = data.styles.parchment;
  const routes = [{ name: "Tour", stops: ["Baldanders", "Valeria"] }];
  assert.deepEqual(trips.legs(data, routes[0]), []);
  assert.deepEqual(trips.compute(data, routes, c, 1).highlights, []);

  const e = map.prepareWorld(data).edges.find((edge) => edge._overlay && edge.certainty === "canonical");
  const selected = [{ name: "Tour", stops: [e.fromNode.name, e.toNode.name] }];
  const layout = trips.compute(data, selected, c, 1, { active: 1 });
  assert.ok(layout.highlights.some((h) => h.d === e.d));
  assert.equal(layout.badges.find((b) => b.chosen).name, e.toNode.name);

  const canvas = { getPath2D: (d) => d };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, "../atlas/canvas/journeys.js"), "utf8"), {
    _AtlasCanvasInternals: canvas,
  });
  for (const displayOpts of [{}, { genealogyOverlays: false }, { networks: false }, { badges: false }]) {
    const calls = [];
    const ctx = new Proxy({}, { get: (_, method) => (...args) => calls.push([method, ...args]) });
    canvas.drawJourneysLayer(ctx, c, layout, 1, { displayOpts });
    const svg = trips.overlay(data, selected, c, 1, 1, 0, trips.keys(selected), { displayOpts });
    const showEdge = displayOpts.networks !== false && displayOpts.genealogyOverlays !== false;
    assert.equal(svg.linework.includes(e.d), showEdge);
    assert.equal(calls.some(([method, d]) => method === "stroke" && d === e.d), showEdge);
    assert.equal(calls.some(([method]) => method === "lineTo"), false);
    assert.equal(calls.some(([method]) => method === "fillText"), displayOpts.badges !== false);
    assert.equal(calls.filter(([method]) => method === "roundRect").length, 2);
  }
});

test("a repeated figure gets one badge and both tour positions in the sheet key", () => {
  const data = chart("dark-genealogy");
  const p = map.plate(data, "parchment");
  const route = data.books[0].routes[0];
  const repeated = route.stops[0];
  const last = route.stops.lastIndexOf(repeated);
  assert.ok(last > 1);
  const { badges } = trips.compute(data, [route], p.c, 1);
  assert.equal(badges.find((b) => b.name === repeated).label, "1·" + (last + 1));
  const svg = trips.sheet(data, p, trips.bounds(data, [route]), "Family", [route]);
  assert.ok(svg.includes("1  " + repeated) && svg.includes(last + 1 + "  " + repeated));
  assert.match(svg, /list gives tour order/);
  assert.doesNotMatch(svg, /Lines link reported stops/);
});

test("timeline tours retain both scales, highlight the current event and keep labels legible", () => {
  const data = chart("broken-earth-timeline");
  const p = map.plate(data, "parchment");
  const [route] = data.books[0].routes;
  const box = trips.bounds(data, [route]);
  assert.deepEqual(box, map.world);
  const layout = trips.compute(data, [route], p.c, 1.12, { active: 2 });
  assert.deepEqual(layout.legs, []);
  assert.equal(layout.badges.find((b) => b.chosen).name, route.stops[2]);
  for (const b of layout.badges) {
    assert.ok(!p.geom.events.some((e) => e._labelBox && intersects(b, e._labelBox)), b.name);
  }
  const svg = trips.sheet(data, p, box, "Timeline", [route]);
  assert.ok(svg.includes(p.geom.axis.label.toUpperCase()));
  assert.ok(svg.includes(p.geom.warpMeta.yLabel.toUpperCase()));
  assert.match(svg, /list gives tour order/);
  assert.doesNotMatch(svg, /Lines link reported stops/);
});

test("named timeline crops restore chronology, track and clock rails without altering viewport exports", () => {
  for (const id of ["broken-earth-timeline", "dark-timeline", "three-body-timeline", "ulysses-timeline"]) {
    const data = chart(id);
    const p = map.plate(data, "parchment");
    const box = Object.values(data.places.regions).at(-1);
    const svg = trips.sheet(data, p, box, "Detail");
    assert.match(svg, /clipPath id="axisInset"/);
    assert.match(svg, /use href="#timelineSlice"/);
    const view = trips.sheet(data, p, box, "Detail", [], 1000, [], { preserveCrop: true });
    assert.doesNotMatch(view, /axisInset/);
    assert.ok(view.includes('viewBox="' + box.slice(0, 3).join(" ") + " "));
  }
});
