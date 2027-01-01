const assert = require("node:assert/strict");
const { test } = require("node:test");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { compile } = require("../tools/data");
const { geometry } = require("../engine/geography");
const { loadReader } = require("./reader-route");

const reader = loadReader();
vm.runInNewContext(fs.readFileSync(path.join(__dirname, "../atlas/reader/crosslink.js"), "utf8"), { window: { _MR: reader } });
reader.chartKeyFor = w => w.geography.chart;
reader.shelfItems = ["treasure-island-timeline", "treasure-island", "treasure-island-hispaniola", "treasure-island-company"]
  .map(id => compile({ spec: path.join(__dirname, "../data", id, "map.json") }).worlds[0]);
const [timeline, island, ship] = reader.shelfItems;
reader.data = timeline;
const scene = prefix => timeline.geography.events.find(e => e.id.startsWith("ti-" + prefix));
const mark = (event, sheet) => reader.resolveEventOnSheet(event, sheet).places[0]?.name;
const boat = "Ben Gunn’s Coracle";
const atHawser = reader.resolvePlaceOnTimeline(boat, ship, timeline).eventIds;

test("Jim’s coracle keeps its identity while its links follow the water in both directions", () => {
  for (const [prefix, water, shipMarks = []] of [
    // In XXIII the current has swept both craft through the narrows by the
    // time Jim hears the watchmen. The stern-window scene is still in the fairway.
    ["watchmen-wake", "Skeleton Island Straits", ["The Hispaniola"]],
    ["waking-off-haulbowline", "The West Coast Sea"],
    ["mastering-the-coracle", "The West Coast Sea"],
    ["sighting-and-chasing", "The Reach Beyond the Cape", ["The Hispaniola"]],
  ]) {
    const event = scene(prefix);
    assert.ok(event.place_ids.includes("ben-gunns-handmade-boat"));
    assert.equal(mark(event, island), water);
    assert.equal(reader.bestCompanionMapForEvent(event, ship), island);
    assert.ok(reader.resolvePlaceOnTimeline(water, island, timeline).eventIds.has(event.id));
    assert.ok(!atHawser.has(event.id));
    const shipHits = reader.resolveEventOnSheet(event, ship).places;
    assert.deepEqual(Array.from(shipHits, p => p.name), shipMarks);
    const rows = reader.crossSheetActionsForCallout({ kind: "tevent", event });
    assert.ok(rows[0].includes(boat + " · " + water));
    assert.ok(rows[0].includes(`data-xref-world="${island.id}"`));
    assert.equal(reader.placeNamed(island, /data-xref-place="([^"]+)"/.exec(rows[0])[1]), water);
    assert.ok(rows.some(row => row.includes("Jim Hawkins")));
  }
});

test("the first cuts, stern window, swell and boarding retain their marks", () => {
  for (const prefix of ["drifting-in-the-coracle", "overhearing-cabin"]) {
    assert.ok(atHawser.has(scene(prefix).id));
    assert.equal(mark(scene(prefix), ship), boat);
    assert.equal(mark(scene(prefix), island), "Captain Kidd’s Anchorage");
  }
  assert.equal(mark(scene("peeking-into-cabin"), ship), "Coracle at the stern window");
  assert.equal(mark(scene("peeking-into-cabin"), island), "The Anchorage Fairway");
  for (const sheet of [island, ship]) assert.equal(mark(scene("schooner-charges"), sheet), "Coracle on the swell");
  assert.equal(mark(scene("hawkins-boards-deck"), ship), "The Bowsprit");
  assert.equal(mark(scene("hawkins-boards-deck"), island), "The Reach Beyond the Cape");
});

test("a mobile place and its position must be distinct places in the same standard 4 scene", () => {
  const event = { id: "drift", t: 1, name: "Drift", place_ids: ["boat", "sea"] };
  const check = (standard, id, at) => geometry({ standard, geography: { chart: "timeline",
    events: [{ ...event, mobilePlace: { id, label: "Boat", at } }] } }, "timeline");
  assert.throws(() => check(3, "boat", "sea"), /mobilePlace: unknown field/);
  assert.throws(() => check(4, "boat", "boat"), /mobilePlace\.at/);
  assert.throws(() => check(4, "ship", "sea"), /mobilePlace\.id/);
  assert.throws(() => check(4, "boat", "bay"), /mobilePlace\.at/);
});
