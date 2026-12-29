"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const map = require("../atlas/cartography");
const trips = require("../atlas/journeys");

const root = path.join(__dirname, "..");

test("hasFixedTimelineAxes disables Fit-axes UI on painted timelines while engraved museum timelines allow axis fitting", () => {
  const context = vm.createContext({
    Cartography: { esc: require("../atlas/render/base").esc },
    AtlasLabels: {},
    AtlasCanvas: {},
    Journeys: {},
    URL,
    URLSearchParams,
    document: { getElementById: () => null },
  });
  vm.runInContext(fs.readFileSync(path.join(root, "atlas/reader/state.js"), "utf8"), context);
  const MR = context._MR;
  const { worlds } = compile({ ids: ["solar-cycle-timeline", "coldfire-timeline", "dracula-timeline", "dune-timeline"], reliefTier: "none" });
  const byId = new Map(worlds.map(w => [w.id, w]));
  const paintedStructures = structuredClone(byId.get("solar-cycle-timeline"));
  paintedStructures.geography.structures = [{ kind: "poly", points: [[0, 0], [10, 0], [10, 10]], fill: "#222" }];
  assert.equal(MR.hasFixedTimelineAxes(paintedStructures), true, "painted structures timeline keeps fixed axes");
  assert.equal(MR.hasFixedTimelineAxes(byId.get("dracula-timeline")), true, "painted-line timeline keeps fixed axes");
  assert.equal(MR.hasFixedTimelineAxes(byId.get("solar-cycle-timeline")), false, "unified museum solar-cycle-timeline supports multi-axis fitting");
  assert.equal(MR.hasFixedTimelineAxes(byId.get("coldfire-timeline")), false, "unified museum coldfire-timeline supports multi-axis fitting");
  assert.equal(MR.hasFixedTimelineAxes(byId.get("dune-timeline")), false, "unpainted timeline supports Fit axes");
});

test("journeys.sheet forwards chosen single-stop owners to labels so partial-stop SVG exports filter titleOwners", () => {
  const { worlds } = compile({ ids: ["dracula-castle"], reliefTier: "none" });
  const data = { ...worlds[0], assets: { grain: "", font: "" } };
  const route = data.books[0].routes[0];
  assert.ok(route?.visits?.length >= 2);
  const ownedName = Object.keys(data.places.titleOwners || {}).find(k =>
    data.places.titleOwners[k].some(o => o.includes("/")),
  );
  // Synthesize a single-stop owned caption if the sheet uses journey-level owners only.
  const copy = structuredClone(data);
  const stop0 = route.visits[0].id;
  const stop1 = route.visits[1].id;
  copy.places.titles["Stop Zero Secret"] = [700, 480, 0, 14, "warning"];
  copy.places.titles["Stop One Secret"] = [700, 520, 0, 14, "warning"];
  copy.places.titleOwners = {
    ...(copy.places.titleOwners || {}),
    "Stop Zero Secret": [stop0],
    "Stop One Secret": [stop1],
  };
  const chosen0 = trips.lit([route], 0, 0);
  const p = map.plate(copy, "relief", { chosen: chosen0 });
  const svg0 = trips.sheet(copy, p, [0, 0, 1400, 960], "Test", [route], 1400, trips.keys([route]), { chosen: chosen0 });
  assert.ok(svg0.includes("Stop Zero Secret"), "active stop owned caption renders in export");
  assert.ok(!svg0.includes("Stop One Secret"), "other stop owned caption is excluded from partial-stop export");
  if (ownedName) assert.ok(typeof ownedName === "string");
});

test("strict.js enforces sheet.canon_only and catches plain-kind story captions on base maps", () => {
  const { worlds } = compile({ ids: ["pirate-freedom", "solar-cycle-timeline"], reliefTier: "none" });
  const pf = structuredClone(worlds.find(w => w.id === "pirate-freedom"));
  // Clean base map passes with zero Baked story findings
  assert.deepEqual(review(pf).filter(f => f.kind === "Baked story on base map"), []);
  // Adding a plain-kind story caption naming a route traveler triggers Baked story on base map
  const traveler = pf.books[0].routes[0].name;
  pf.places.titles[`${traveler} escapes across the harbor`] = [500, 450, 0, 14, "plain"];
  assert.ok(
    review(pf).some(f => f.level === "must" && f.kind === "Baked story on base map"),
    "plain-kind narrative caption mentioning a traveler must be flagged",
  );

  // Adding a speculative event or hypothesis to a canon_only sheet triggers Speculative content on canon-only sheet
  const sc = structuredClone(worlds.find(w => w.id === "solar-cycle-timeline"));
  assert.deepEqual(review(sc).filter(f => f.kind === "Speculative content on canon-only sheet"), []);
  sc.geography.events[0].certainty = "speculative";
  assert.ok(
    review(sc).some(f => f.level === "must" && f.kind === "Speculative content on canon-only sheet"),
    "speculative event on canon_only sheet must be flagged as must",
  );
});
