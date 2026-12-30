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
  const paintedLine = structuredClone(byId.get("dracula-timeline"));
  paintedLine.geography.events[0].label = { lines: ["Opening"] };
  assert.equal(MR.hasFixedTimelineAxes(paintedLine), true, "painted-line timeline keeps fixed axes");
  assert.equal(MR.hasFixedTimelineAxes(byId.get("dracula-timeline")), false, "unified museum dracula-timeline supports multi-axis fitting");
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

test("strict.js canonOnlyRule flags Riddle/Riddles kinds, speculative diagram specs, and attached speculative sheet scopes", () => {
  const { worlds } = compile({ ids: ["solar-cycle-timeline", "pirate-freedom"], reliefTier: "none" });
  const tl = worlds.find(w => w.id === "solar-cycle-timeline");

  // 1. world.kind of "Riddle" or "Riddles" on a standard: 3 sheet
  for (const kind of ["Riddle", "Riddles"]) {
    const copy = structuredClone(tl);
    copy.kind = kind;
    const hit = review(copy).find(f => f.level === "must" && f.kind === "Speculative content on canon-only sheet");
    assert.ok(hit && hit.what.includes(kind), `world.kind="${kind}" must trigger canonOnlyRule`);
  }

  // 2. Diagram with speculative board mark or epistemic archetype
  const { worlds: diagWorlds } = compile({ ids: ["a-brightness-long-ago-stairs"], reliefTier: "none" });
  const diag = structuredClone(diagWorlds[0]);
  diag.geography.standard = 3;
  assert.ok(Array.isArray(diag.geography.spec) && diag.geography.spec.length > 0);
  diag.geography.spec[0].hypothesis = "hyp-alpha";
  const diagHit = review(diag).find(f => f.level === "must" && f.kind === "Speculative content on canon-only sheet");
  assert.ok(diagHit && diagHit.what.includes("hyp-alpha"), "diagram board mark with hypothesis must trigger canonOnlyRule");

  const { strict } = require("../tools/review/strict");
  const epiFindings = [];
  const epiWorld = {
    ...structuredClone(diag),
    geography: {
      chart: "diagram",
      standard: 3,
      archetype: "epistemic",
      spec: { hypotheses: [{ id: "h1", label: "Theory" }] },
    },
  };
  strict({
    world: epiWorld,
    plate: { geom: {} },
    drawn: [],
    lines: [],
    cards: [],
    said: [],
    add: (level, kind, what) => epiFindings.push({ level, kind, what }),
    list: arr => arr.join(", "),
    quote: s => `"${s}"`,
    where: () => "0,0",
    spot: () => "0,0",
  });
  const epiHit = epiFindings.find(f => f.level === "must" && f.kind === "Speculative content on canon-only sheet");
  assert.ok(epiHit && epiHit.what.includes("epistemic") && epiHit.what.includes("speculative diagram hypotheses"),
    "epistemic diagram archetype and spec.hypotheses must trigger canonOnlyRule");

  // 3. Attached sheet.scope.{epistemic_thread_ids,hypothesis_ids} and sheet.presets[].hypothesis_id
  const scoped = structuredClone(tl);
  scoped.sheet = {
    scope: { epistemic_thread_ids: ["thread-1"], hypothesis_ids: ["hyp-1"] },
    presets: [{ id: "p1", label: "Theory", hypothesis_id: "hyp-1" }],
  };
  const scopeHit = review(scoped).find(f => f.level === "must" && f.kind === "Speculative content on canon-only sheet");
  assert.ok(scopeHit && scopeHit.what.includes("epistemic_thread_ids") && scopeHit.what.includes("hypothesis_ids"),
    "attached sheet.scope speculative IDs must trigger canonOnlyRule");
});

test("strict.js storyRule closes B4 gaps: baked character figures and parallel trail strokes without false positives on live maps", () => {
  const F = require("../tools/kit/figures");
  const { worlds } = compile({
    ids: [
      "dracula-map", "pirate-freedom", "coldfire", "urth", "solar-blue-green",
      "solar-nessus", "solar-viron", "wizard-knight-mythgarthr",
      "sorcerers-house-medicine-man", "war-worlds", "wuthering-heights-map",
    ],
    reliefTier: "none",
  });
  const byId = new Map(worlds.map(w => [w.id, w]));

  // All 11 live standard: 3 land maps remain 100% clean (0 false positives)
  for (const w of worlds) {
    assert.deepEqual(
      review(w).filter(f => f.kind === "Baked story on base map"),
      [],
      `live standard: 3 map ${w.id} must have zero Baked story false positives`,
    );
  }

  // Gap 1a: Plain ink silhouette from figures.js (scale 1)
  const pfSil = structuredClone(byId.get("pirate-freedom"));
  const silPart = F.person(520, 440, { scale: 1, pose: "walk" });
  pfSil.geography.lines = [...(pfSil.geography.lines || []), ...(silPart.lines || [])];
  pfSil.geography.structures = [...(pfSil.geography.structures || []), ...(silPart.structures || [])];
  assert.ok(
    review(pfSil).some(f => f.level === "must" && f.kind === "Baked story on base map" && f.what.includes("unowned character figure")),
    "unowned plain silhouette character figure must be caught",
  );

  // Gap 1b: Dressed character figure cluster from figures.js (scale 2)
  const pfDressed = structuredClone(byId.get("pirate-freedom"));
  const dressedPart = F.person(520, 440, { scale: 2, pose: "stand", dress: "coat", hat: "brim" });
  pfDressed.geography.structures = [...(pfDressed.geography.structures || []), ...(dressedPart.structures || [])];
  assert.ok(
    review(pfDressed).some(f => f.level === "must" && f.kind === "Baked story on base map" && f.what.includes("unowned character figure")),
    "unowned dressed character figure cluster must be caught",
  );

  // Gap 1c: Crowd silhouette & explicit figure structure kind
  const pfCrowd = structuredClone(byId.get("pirate-freedom"));
  const crowdPart = F.crowd(520, 440, { scale: 1.2, count: 6 });
  pfCrowd.geography.structures = [...(pfCrowd.geography.structures || []), ...(crowdPart.structures || [])];
  assert.ok(
    review(pfCrowd).some(f => f.level === "must" && f.kind === "Baked story on base map" && f.what.includes("unowned character figure")),
    "unowned crowd silhouette must be caught",
  );

  const pfExplicit = structuredClone(byId.get("pirate-freedom"));
  pfExplicit.geography.structures = [
    ...(pfExplicit.geography.structures || []),
    { kind: "figure", points: [[520, 420], [528, 420], [528, 440], [520, 440]], tint: "#5a3d2b" },
  ];
  assert.ok(
    review(pfExplicit).some(f => f.level === "must" && f.kind === "Baked story on base map" && f.what.includes("unowned character figure")),
    "explicit figure structure kind must be caught",
  );

  // Gap 2: Dedicated non-road trail stroke parallel within 8u of a permanent road along a route
  const pfBase = byId.get("pirate-freedom");
  const route = pfBase.books[0].routes.find(r => new Set(r.stops).size >= 2);
  const legs = trips.legs(pfBase, route);
  assert.ok(legs.length > 0);
  // First verify adding ONLY a permanent road under the route does NOT false-trigger
  const pfRoadOnly = structuredClone(pfBase);
  pfRoadOnly.land.roads = [...(pfRoadOnly.land.roads || []), ...legs.map((pts, i) => ({ name: `King's Highway ${i}`, points: pts }))];
  assert.deepEqual(
    review(pfRoadOnly).filter(f => f.kind === "Baked story on base map"),
    [],
    "permanent road alone under a route must not be flagged as a baked story path",
  );
  // Now add a parallel unowned thread stroke 2u beside that road — must be caught even though every point is within 8u of the road!
  const pfParallelTrail = structuredClone(pfRoadOnly);
  pfParallelTrail.geography.lines = [
    ...(pfParallelTrail.geography.lines || []),
    ...legs.map(pts => ({ kind: "thread", points: pts.map(([x, y]) => [x + 2, y + 2]) })),
  ];
  assert.ok(
    review(pfParallelTrail).some(f => f.level === "must" && f.kind === "Baked story on base map" && f.what.includes("baked path")),
    "baked non-road trail parallel to a permanent road must be caught",
  );
});
