const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const { geometry } = require("../engine/geography");
const { library } = require("../tools/data");
const map = require("../atlas/cartography");
const trips = require("../atlas/journeys");
const { stopSummary } = require("../atlas/reader/a11y");

const model = library({ ids: ["gravitys-rainbow"], reliefTier: "none" });
const data = { ...model.worlds[0], assets: model.shared };
const part = data.books.at(-1);
const gottfried = part.routes.find(r => r.name === "Gottfried");
const group = part.routes.find(r => r.members?.includes(gottfried.name));
const from = "Lüneburg Heath", to = "Los Angeles (Orpheus Theatre)";
const plate = map.plate(data, "parchment");
const c = plate.c;
const load = (file, sandbox) => vm.runInNewContext(fs.readFileSync(require.resolve(file), "utf8"), sandbox);

test("Part IV preserves two scenes, with no flight, inferred connector or relative movement", () => {
  const passage = data.passages.find(p => p.from === from && p.to === to);
  assert.match(passage.break, /Part IV.*cuts.*Orpheus audience.*No arrival/);
  assert.equal(passage.mode, undefined);
  assert.equal(passage.via, undefined);
  for (const route of [gottfried, group]) {
    assert.deepEqual(route.stops, [from, to]);
    assert.doesNotMatch(route.time, /1970s/);
    assert.equal(trips.breakBefore(data, route, 1), passage.break);
    assert.deepEqual(trips.legs(data, route), []);
    const spoken = stopSummary(data, to, route, 1);
    assert.ok(spoken.includes(passage.break));
    assert.doesNotMatch(spoken, /Drawn/);
    const [x, y, w, h] = trips.bounds(data, [route]);
    for (const name of route.stops) {
      const [u, v] = trips.position(data, name);
      assert.ok(x <= u && u <= x + w && y <= v && v <= y + h);
    }
  }
});

test("expanded members and synchronized playback keep the break and snap the follow camera", () => {
  const nodes = {};
  const $ = id => nodes[id] ??= { children: [], setAttribute() {}, querySelectorAll: () => [], querySelector: () => null };
  const mr = {
    data, trips, $, style: "parchment", cycles: data.books, selectedBooks: [part], shelfItems: [],
    routes: [], activeRoute: 0, MAX_ROUTES: 8, followCam: true,
    esc: String, link: String, fold: s => s || "",
    syncRegionsButton() {}, renderRegionsMenu() {}, renderDisplayMenu() {},
  };
  load("../atlas/reader/compositor", { _MR: mr });
  load("../atlas/reader/journeys-ui", { _MR: mr });
  mr.clampBoxToWorldAndPanel = box => box;
  let camera;
  mr.fit = (box, animate) => { camera = { box, animate }; };
  mr.mergedCatalog = mr.buildMergedCatalog([part]);
  mr.expandGroup(group.name);
  assert.ok(mr.routes[0].isTrunk && mr.routes.some(r => r.name === gottfried.name && r.isBranch));
  assert.match($("record").innerHTML, /2 stops · 0 legs · 1 break/);
  mr.showStop(0);
  const first = mr.visibleRoutes();
  assert.deepEqual(trips.keys(first), [from]);
  const prefix = trips.sheet(data, plate, trips.bounds(data, first), part.title, first);
  assert.doesNotMatch(prefix, /‖|No arrival/);
  mr.showStop(1);
  assert.equal(camera.animate, false);
  assert.ok(camera.box[2] < 300);
  assert.match($("place").textContent, /‖ Break.*Orpheus/);
  const shown = mr.visibleRoutes();
  const layout = trips.compute(data, shown, c, 1, { active: 1 });
  assert.deepEqual(layout.legs, []);
  assert.equal(layout.badges.find(b => b.chosen).name, to);
  assert.equal(layout.badges.find(b => b.breakBefore).visits.length, 2);
  mr.showStop(0);
  assert.equal(camera.animate, false);
  assert.deepEqual(trips.keys(mr.visibleRoutes()), [from]);
});

test("SVG, canvas and cropped sheets mark the cut without even a leader across the frame", () => {
  const canvas = { tracePoly() { assert.fail("unexpected travel path"); } };
  load("../atlas/canvas/journeys", { _AtlasCanvasInternals: canvas });
  const routes = [gottfried];
  for (const box of [map.world, [740, 100, 240, 185], [0, 500, 150, 150]]) {
    const layout = trips.compute(data, routes, c, 1, { box, buildSvgPaths: false });
    for (const b of layout.badges) assert.ok(Math.hypot(b.u - b.x, b.v - b.y) < 60);
    for (const badges of [true, false]) {
      const displayOpts = { badges };
      const svg = trips.overlay(data, routes, c, 1, 1, 0, trips.keys(routes), { box, displayOpts });
      assert.equal(svg.linework, "");
      assert.match(svg.badges, />‖<\/text>/);
      const calls = [];
      const ctx = new Proxy({}, { get: (_, method) => (...args) => calls.push([method, ...args]) });
      canvas.drawJourneysLayer(ctx, c, layout, 1, { displayOpts });
      assert.ok(calls.some(([method, label]) => method === "fillText" && label === "‖"));
      if (!badges) assert.ok(!calls.some(([method]) => method === "lineTo"));
      const sheet = trips.sheet(data, plate, box, part.title, routes, 1000, trips.keys(routes), { displayOpts });
      assert.match(sheet, /A  Lüneburg Heath.*‖ B  Los Angeles/);
      assert.match(sheet, /Break before B · Part IV cuts.*No arrival is shown/);
      assert.doesNotMatch(sheet, /Arrows follow/);
    }
  }
});

const places = { settlements: { A: [100, 100], B: [400, 100], C: [410, 102], D: [600, 100] }, within: { C: "B" } };
const gap = { from: "A", to: "B", break: "Change of scene." };
const read = passages => ({ ...data, ...geometry({ places, passages }, "fixture") });

test("a break needs its own explanation and cannot supply geometry or a transport mode", () => {
  for (const invalid of [{ break: " " }, { break: true }, { mode: "air" }, { via: [[200, 100]] }]) {
    assert.throws(() => read([{ ...gap, ...invalid }]), /passages\[0\].*(nonempty text|a break cannot)/);
  }
  assert.throws(() => read([gap, { from: "B", to: "A", via: [[200, 100]] }]), /ambiguous passage/);
  assert.throws(() => read([{ from: "A", to: "B" }]), /via/);
});

test("breaks respect direction and local names, never snap, and ordinary travel can resume", () => {
  const via = [[240, 80]];
  const world = read([
    { ...gap, directed: true, names: ["First"] },
    { from: "A", to: "B", via, mode: "sea" },
  ]);
  const route = { name: "Second", stops: ["A", "B", "A", "B", "D"], _stopNames: ["First", "First", "First", "Second", "Second"] };
  const seg = (a, b) => trips.segmentInfo(world, a, b, "First");
  assert.deepEqual(seg("A", "B").points, []);
  assert.equal(seg("A", "B").mode, null);
  assert.equal(seg("B", "A").mode, "sea");
  assert.equal(seg("A", "C").mode, "sea");
  assert.equal(trips.legs(world, route).length, 3);
  const layout = trips.compute(world, [route], c, 1);
  assert.deepEqual(layout.legs.map(l => l.legIdx), [1, 2, 3]);
  assert.deepEqual(layout.legs.map(l => l.mode), ["sea", "sea", "land"]);
  assert.equal(trips.breakBefore(world, route, 3), null);
});

test("absorbing a parent area on either side of a cut cannot bridge it", () => {
  const world = read([gap]);
  for (const stops of [["A", "B", "C", "D"], ["D", "C", "B", "A"]]) {
    const route = { name: "First", stops };
    const layout = trips.compute(world, [route], c, 1);
    assert.equal(layout.presenceRings.length, 1);
    assert.equal(layout.legs.length, 1);
    assert.deepEqual(new Set([layout.legs[0].from, layout.legs[0].to]), new Set(["C", "D"]));
  }
});

test("inferred visits at a real place render with hollow dashed badges and break pins", () => {
  const world = read([gap]);
  const route = {
    name: "First",
    stops: ["A", "B"],
    visits: [
      { id: "first/start", place: "A", label: "Start", locator: "Ch. 1", note: "Confirmed.", refs: [0] },
      { id: "first/plan", place: "B", label: "Planned meeting", locator: "Ch. 2", note: "Inferred.", refs: [0], certainty: "inferred" },
    ],
  };
  const layout = trips.compute(world, [route], c, 1, { active: 1 });
  const a = layout.badges.find(b => b.name === "A");
  const b = layout.badges.find(b => b.name === "B");
  assert.equal(a.approx, false);
  assert.equal(b.approx, true);
  assert.equal(b.breakBefore, true);
  const svg = trips.overlay(world, [route], c, 1, 1, 0, trips.keys([route]), { box: map.world });
  assert.match(svg.badges, /stroke-dasharray="[^"]+"[^>]*\/>.*>‖<\/text>/);
  const canvas = { tracePoly() {} };
  load("../atlas/canvas/journeys", { _AtlasCanvasInternals: canvas });
  const dashes = [];
  const ctx = new Proxy({}, { get: (_, method) => (...args) => { if (method === "setLineDash" && args[0].length) dashes.push(args[0]); } });
  canvas.drawJourneysLayer(ctx, c, layout, 1, { displayOpts: { badges: true } });
  assert.ok(dashes.length >= 2, "both the break pin and stop badge are dashed");
});
