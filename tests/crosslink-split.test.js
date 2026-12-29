"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

function loadCrosslink() {
  const src = fs.readFileSync(path.join(__dirname, "../atlas/reader/crosslink.js"), "utf8");
  const fold = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const MR = { fold, shelfItems: [] };
  const sandbox = { window: { _MR: MR }, _MR: MR, Map, Set, Array, Object, Math, Number, String, Boolean };
  vm.runInNewContext(src, sandbox, { filename: "atlas/reader/crosslink.js" });
  return MR;
}

test("crosslink resolves timeline events to map coordinates across direct IDs, within_id ancestry, and multiple maps", () => {
  const MR = loadCrosslink();
  const timeline = {
    id: "epic-timeline",
    title: "Epic",
    tier: "timeline",
    geography: {
      chart: "timeline",
      events: [
        { id: "ev-city", name: "Trial in the Tower", place_ids: ["matachin-tower"], actors: ["severian"], roles: { severian: "protagonist" } },
        { id: "ev-whorl", name: "Vision on Sun Street", place_ids: ["sun-street-manteion"], actors: ["silk"], roles: { silk: "protagonist" } },
      ],
    },
  };
  const worldMap = {
    id: "world-map",
    title: "Epic",
    tier: "atlas",
    geography: { chart: "land" },
    places: {
      settlements: { Nessus: { at: [774, 624], major: true } },
      ids: { Nessus: "nessus" },
      within: { "matachin-tower": "citadel-of-nessus", "citadel-of-nessus": "nessus" },
    },
  };
  const cityMap = {
    id: "city-map",
    title: "Epic",
    tier: "atlas",
    geography: { chart: "land", survey: true },
    places: {
      settlements: { "Matachin Tower": { at: [840, 600] } },
      ids: { "Matachin Tower": "matachin-tower" },
      within: { "matachin-tower": "nessus" },
    },
  };
  const whorlCutaway = {
    id: "whorl-map",
    title: "Epic",
    tier: "atlas",
    geography: { chart: "elevation" },
    places: {
      settlements: { Viron: { at: [420, 540] } },
      ids: { Viron: "viron" },
      within: { "sun-street-manteion": "viron" },
    },
  };
  const shelf = [timeline, worldMap, cityMap, whorlCutaway];
  MR.shelfItems = shelf;
  MR.buildShelfCrossIndex(shelf);

  // Default split partner from timeline -> primary continental land map
  assert.equal(MR.defaultSplitPartner(timeline, shelf).id, "world-map");
  // Default split partner from map -> Tier 1 timeline
  assert.equal(MR.defaultSplitPartner(worldMap, shelf).id, "epic-timeline");

  // Ancestor resolution via within_id chain: matachin-tower -> citadel-of-nessus -> nessus on world-map!
  const onWorld = MR.resolveEventOnSheet(timeline.geography.events[0], worldMap, [
    { name: "Severian", entity_id: "severian", stops: ["Nessus"], _origIdx: 0 },
  ]);
  assert.equal(onWorld.places.length, 1);
  assert.equal(onWorld.places[0].name, "Nessus");
  assert.deepEqual([onWorld.places[0].x, onWorld.places[0].y], [774, 624]);
  assert.ok(onWorld.routeIndices.has(0), "participating character route should highlight");
  assert.equal(onWorld.otherSheets[0].sheet.id, "city-map");

  // Cross-world event on world-map -> reports whorl-map in otherSheets & bestCompanionMapForEvent switches cleanly!
  const whorlEv = timeline.geography.events[1];
  const missOnWorld = MR.resolveEventOnSheet(whorlEv, worldMap, []);
  assert.equal(missOnWorld.places.length, 0);
  assert.equal(missOnWorld.otherSheets.length, 1);
  assert.equal(missOnWorld.otherSheets[0].sheet.id, "whorl-map");
  assert.equal(MR.bestCompanionMapForEvent(whorlEv, worldMap).id, "whorl-map");

  // Reverse resolution: hovering Nessus on world-map highlights ev-city (which happened inside matachin-tower!)
  const rev = MR.resolvePlaceOnTimeline("Nessus", worldMap, timeline);
  assert.ok(rev.eventIds.has("ev-city"));
  assert.ok(!rev.eventIds.has("ev-whorl"));
});

test("splitHitAt passes opts.geom so Pane B timeline events hit-test and cross-highlight Pane A", () => {
  const splitSrc = fs.readFileSync(path.join(__dirname, "../atlas/reader/split.js"), "utf8");
  assert.match(splitSrc, /function splitHitAt[\s\S]{0,450}\bgeom\b[\s\S]{0,120}\bsettlements:\s*true/);
  assert.doesNotMatch(splitSrc, /diagramGeom\s*:/, "splitHitAt must pass geom, not diagramGeom");
});
