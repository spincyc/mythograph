const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { plate } = require("../atlas/cartography");
const AtlasGenealogy = require("../atlas/render/genealogy");
const AtlasDiagram = require("../atlas/render/diagram");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const { blocking } = require("../tools/tasks");
const depth = require("../tools/depth");
const { checkCorpus } = require("../tools/cite-check");

const ROOT = path.resolve(__dirname, "..");

const ids = [
  "wizard-knight-genealogy",
  "wizard-knight-mythgarthr",
  "wizard-knight-oaths",
  "wizard-knight-timeline",
  "wizard-knight-worlds",
];
const { worlds } = compile({ ids, reliefTier: "none" });

function worldOf(id) {
  return worlds.find((w) => w.id === id);
}

function geometry(id) {
  const world = worldOf(id);
  return plate({ ...world, assets: { font: "", grain: "" } }, "parchment").geom;
}

function dirBytes(id) {
  let total = 0;
  const walk = (d) => {
    for (const f of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, f.name);
      if (f.isDirectory()) walk(p);
      else total += fs.statSync(p).size;
    }
  };
  walk(path.join(ROOT, "data", id));
  return total;
}

function readSheetFilesText(id) {
  const chunks = [];
  const walk = (d) => {
    for (const f of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, f.name);
      if (f.isDirectory()) walk(p);
      else if (f.name.endsWith(".json")) chunks.push(fs.readFileSync(p, "utf8"));
    }
  };
  walk(path.join(ROOT, "data", id));
  return chunks.join("\n");
}

test("all five Wizard Knight sheets preserve collection/book titles and purge web URLs, libris.ro, and Minnesota", () => {
  assert.deepEqual(worlds.map((w) => w.id).sort(), ids);
  for (const w of worlds) {
    assert.equal(w.title, "The Wizard Knight", `${w.id} must preserve exact collection title`);
    assert.deepEqual(
      w.books.map((b) => b.title),
      ["The Knight", "The Wizard"],
      `${w.id} must preserve exact book titles`,
    );
    const raw = readSheetFilesText(w.id);
    assert.doesNotMatch(raw, /https?:\/\//i, `${w.id} must use Track B print citations with zero web URLs`);
    assert.doesNotMatch(raw, /libris\.ro/i, `${w.id} must purge Romanian PDF URL`);
    assert.doesNotMatch(raw, /minnesota/i, `${w.id} must purge non-canonical Minnesota`);
    assert.doesNotMatch(raw, /not Niflheim/i, `${w.id} must not deny Niflheim descent`);
    assert.doesNotMatch(raw, /Mountain of Fire \(Island\)/i, `${w.id} must unify Mountain of Fire`);
  }
  const cite = checkCorpus({ group: "wizard-knight" });
  assert.equal(cite.errors, 0);
  assert.equal(cite.warnings, 0);
});

test("wizard-knight-worlds models seven honest worlds, Dream, America (Cabin & Downs), and continuous portals", () => {
  assert.match(require("../data/questions.json")["wizard-knight"], /above Mythgarthr.*beneath/);
  const { geography, places } = worldOf("wizard-knight-worlds");
  assert.equal(geography.chart, "elevation");
  const ticks = geography.axis.ticks.slice().sort((a, b) => a.y - b.y).map((t) => t.label);
  assert.equal(ticks.length, 7);
  assert.match(ticks[0], /Elysion/);
  assert.match(ticks[1], /Kleos/);
  assert.match(ticks[2], /Skai/);
  assert.match(ticks[3], /Mythgarthr/);
  assert.match(ticks[4], /Aelfrice/);
  assert.match(ticks[5], /Muspel/);
  assert.match(ticks[6], /Niflheim/);
  assert.doesNotMatch(ticks.join(" "), /~20 yrs|3 yrs|\+1 yr/, "axis must not contradict uncalibrated rates");
  assert.ok(places.settlements["America (Cabin & Downs)"]);
  assert.ok(places.settlements["Dream"]);
  assert.ok(places.settlements["Parka’s Presence"]);
  assert.ok(places.settlements["Parka’s Cave"]);
  assert.ok(places.settlements["Thortower Deep Stairs"]);
  assert.ok(places.settlements["Mountain of Fire (Burning Mountain)"]);
  assert.ok(places.settlements["Tower of Glas"][0] < places.settlements["Bluestone Island"][0], "Isle/Tower of Glas lies west of Bluestone");
  assert.ok(geography.lines.some((l) => l.kind === "thread"), "uses Wave 0B kind:thread for Parka’s loom cord");
  assert.ok(geography.lines.some((l) => l.kind === "stair"), "uses Wave 0B kind:stair for Thortower deep stairs");
});

test("wizard-knight-mythgarthr fixes all four geographic bearings while preserving organic relief and route depth", () => {
  const { geography, land, places, passages, books } = worldOf("wizard-knight-mythgarthr");
  assert.equal(geography.chart, "land");
  assert.equal(geography.allEstimated, true);
  assert.equal(places.settlements["Mountain of Fire (Island)"], undefined);
  assert.ok(places.settlements["Mountain of Fire (Burning Mountain)"]);
  // Bearing 1: Irringsmouth north of Forcetti & Sheerwall Castle
  assert.ok(places.settlements["Irringsmouth"][1] < places.settlements["Forcetti"][1], "Irringsmouth north of Forcetti");
  assert.ok(places.settlements["Irringsmouth"][1] < places.settlements["Sheerwall Castle"][1], "Irringsmouth north of Sheerwall");
  // Bearing 2: Kingsdoom & Thortower collocated
  const kd = places.settlements["Kingsdoom"];
  const tt = places.settlements["Thortower"];
  assert.ok(Math.hypot(kd[0] - tt[0], kd[1] - tt[1]) < 30, "Kingsdoom surrounds Thortower");
  assert.equal(places.within["Thortower"], "Kingsdoom");
  // Bearing 3: Greenflood River runs east-to-west across southern Celidon
  const greenfloodRiver = land.rivers[3];
  assert.ok(greenfloodRiver[0][0] > greenfloodRiver.at(-1)[0] + 250, "Greenflood flows east to west");
  assert.ok(Math.abs(greenfloodRiver[0][1] - greenfloodRiver.at(-1)[1]) < 80, "Greenflood stays roughly east-west");
  // Bearing 4: Grotto of the Griffin sits north of Griffinsford in the northern mountains
  assert.ok(places.settlements["Grotto of the Griffin"][1] < places.settlements["Griffinsford"][1]);
  // Canonical settlements & estimated Osterland seat
  for (const name of [
    "Yens", "Goldenlawn", "Sevengates", "Sandhill Castle", "Needam",
    "Lothurling Isles", "Hymir’s Farm", "Bymir’s Farm", "The Northern Pass", "Jotunhome (Vollerland)",
  ]) {
    assert.ok(places.settlements[name], `expected canonical settlement ${name}`);
  }
  assert.equal(places.settlements["Seat of the Caans"], undefined, "Osterland seat must not be stamped as authoritative settlement");
  assert.ok(places.estimates["Osterland (Unnamed Seat of the Caans)"]);
  assert.ok(land.forests.length >= 11, "preserves lush organic forest coverage");
  const totalRoutes = books.reduce((n, b) => n + b.routes.length, 0);
  const totalVisits = books.flatMap((b) => b.routes).reduce((n, r) => n + (r.visits?.length || 0), 0);
  assert.ok(totalRoutes >= 38 && totalVisits >= 139, `expected >=38 routes & >=139 visits (got ${totalRoutes}/${totalVisits})`);
  const descentBreak = passages.find((p) => p.from === "Thortower" && p.to === "Kingsdoom" && p.break);
  assert.ok(descentBreak && /Niflheim/.test(descentBreak.break));
});

test("wizard-knight-genealogy is planar with ~50 pure people, 100% epithets, 0 orphans, 0 hidden edges, and 0 crossings", () => {
  const { geography: geo, books } = worldOf("wizard-knight-genealogy");
  assert.ok(geo.nodes.length >= 44 && geo.nodes.length <= 54, `expected ~46-50 real people (got ${geo.nodes.length})`);
  assert.equal(geo.nodes.filter((n) => !n.epithet).length, 0, "100% of nodes must carry epithets");
  assert.equal(geo.edges.filter((e) => (e.minZoom ?? 1) > 1).length, 0, "0 hidden minZoom > 1 edges");
  assert.equal(geo.nodes.filter((n) => n.kind === "artifact" || n.kind === "lineage").length, 0, "0 props or bundled couple cards");

  const byId = new Map(geo.nodes.map((n) => [n.id, n]));
  // Split pairs verified as individual cards
  for (const id of ["leifr", "lis", "gerda", "heimir", "hela", "old-toug", "toug", "ulfa", "pouk"]) {
    assert.ok(byId.has(id), `expected split individual node ${id}`);
  }
  // Morcaine placed on Gen-2 beside Arnthor & Setr under Uthor + Margygr
  const uthorUnion = geo.unions.find((u) => u.partners.includes("uthor") && u.partners.includes("margygr"));
  assert.ok(uthorUnion && ["arnthor", "morcaine", "setr"].every((c) => uthorUnion.children.includes(c)));
  assert.equal(byId.get("morcaine").generation, byId.get("arnthor").generation);
  assert.equal(byId.get("morcaine").generation, byId.get("setr").generation);
  // Expanded households
  for (const id of ["escan", "wiliga", "payn", "gaynor", "vil", "hymir", "marder", "garvaon", "weland", "uri", "baki"]) {
    assert.ok(byId.has(id), `expected expanded character ${id}`);
  }
  assert.ok(geo.vignettes?.length >= 2, "preserves top-margin vignettes");
  assert.ok(geo.sources.length >= 10, "carries >= 10 Track B Tor citations");
  assert.ok(books.flatMap((b) => b.routes).every((r) => (r.visits?.length || 0) === r.stops.length));

  // Verify 0 zoom-1 orphans and 0 crossings across all rendered lines
  const connected = new Set();
  for (const e of geo.edges) {
    connected.add(e.from);
    connected.add(e.to);
  }
  for (const u of geo.unions) {
    for (const id of [...u.partners, ...(u.children || [])]) connected.add(id);
  }
  assert.deepEqual(geo.nodes.filter((n) => !connected.has(n.id)).map((n) => n.id), [], "0 zoom-1 orphans");
  const findings = review(worldOf("wizard-knight-genealogy"));
  assert.equal(findings.filter((f) => /Crossing|orphan|Hidden/.test(f.kind)).length, 0);

  // Dynamic eras, panels, cones & presets matching dynamic-visual-forms.test.js
  assert.ok(geo.dynamic && Array.isArray(geo.dynamic.eras) && geo.dynamic.eras.length >= 3);
  assert.ok(Array.isArray(geo.dynamic.presets) && geo.dynamic.presets.length >= 4);
  assert.equal(AtlasGenealogy.dynamicViewKey(geo, null), "");
  const controls = AtlasGenealogy.describeControls(geo);
  assert.ok(controls.panels.length >= 2 && controls.eras.length >= 3 && controls.presets.length >= 4);
  const wGen = worldOf("wizard-knight-genealogy");
  for (const preset of geo.dynamic.presets) {
    const geom = AtlasGenealogy.prepare(geo, preset);
    assert.ok(geom.nodes.length > 0, `preset ${preset.id} renders >0 nodes`);
    if (preset.mode === "cone") assert.ok(geom.axisRuler, `cone ${preset.id} exposes axisRuler`);
    if (preset.mode === "era") assert.ok(geom.eraRail, `era ${preset.id} exposes eraRail`);
    const svg = AtlasGenealogy.render(wGen.styles.parchment, geo, geom, { dynamicView: preset });
    assert.ok(svg && !svg.includes("NaN") && !svg.includes("undefined"), `preset ${preset.id} SVG clean`);
  }
});

test("wizard-knight-timeline fixes all five canonical hallucinations, preserves wk-letter, and calibrates 5 funnels + Mimir loop", () => {
  const { geography } = worldOf("wizard-knight-timeline");
  const ev = (id) => geography.events.find((e) => e.id === id);
  assert.ok(ev("wk-letter"), "must preserve wk-letter referenced by data/comparisons.json");
  assert.ok(geography.events.length >= 74);
  assert.equal(geography.dynamic.presets.length, 5);
  assert.equal(geography.warp.correspondences.length, 5);
  // Skai funnel pinches inward downward (wide top spanA -> narrow bottom spanB)
  const skaiBand = geography.warp.correspondences.find((c) => c.id === "dil-2");
  assert.ok(skaiBand.spanA[1] - skaiBand.spanA[0] > (skaiBand.spanB[1] - skaiBand.spanB[0]) * 2);
  // Canonical fixes
  assert.match(ev("wk-niflheim").name, /Niflheim/);
  assert.match(ev("wk-niflheim").note, /Most Low God/);
  assert.ok(ev("wk-dragon-soldiers") && /Smiler.*Grengarm/i.test(ev("wk-dragon-soldiers").note));
  assert.match(ev("wk-muspel-fire").note, /Pouk/);
  assert.match(ev("wk-setr-ring").note, /Kulili/);
  assert.match(ev("wk-dream-visit").note, /Goldenlawn.*Isle of Glas/i);
  assert.ok(ev("wk-mimir-loop"), "includes Mimir’s Spring paradox loop");
  assert.ok(geography.links.some((l) => l.kind === "time-loop" && l.to === "wk-mimir-loop"));
  const service = geometry("wizard-knight-timeline").eventById.get("wk-skai-battles");
  assert.match(service.properLabel, /Skai.*about 20 years/);
  assert.match(service.worldLabel, /Mythgarthr.*few days/);
});

test("wizard-knight-oaths promotes the Eterne & Oaths board with >50 marks, >=24 KiB, fixed restraint arrows, and Track B sources", () => {
  const { geography, books } = worldOf("wizard-knight-oaths");
  assert.equal(geography.chart, "diagram");
  assert.equal(geography.archetype, "board");
  assert.ok(geography.spec.length > 50, `expected > 50 marks (got ${geography.spec.length})`);
  assert.ok(dirBytes("wizard-knight-oaths") >= 24 * 1024, `expected >= 24 KiB dirBytes (got ${dirBytes("wizard-knight-oaths")})`);
  assert.ok(geography.sources.length >= 8, `expected >= 8 Track B sources (got ${geography.sources.length})`);
  const hasLink = (from, to) => geography.spec.some((m) => m.mark === "link" && m.from === from && m.to === to);
  assert.ok(hasLink("oath-thortower", "oath-valfather"), "Thortower welded chains test Valfather’s oath");
  assert.ok(hasLink("test-lothur", "oath-valfather"), "Lothur’s three wishes test Valfather’s oath");
  assert.ok(hasLink("oath-valfather", "test-redhall") && hasLink("test-redhall", "campfire-break"), "Redhall storm cracks restraint toward campfire breach");
  assert.ok(hasLink("oath-idnn", "able-hub") && !hasLink("oath-idnn", "oath-valfather"), "Idnn’s royal boons no longer mis-wired as Redhall cold");
  assert.ok(hasLink("oath-parka", "able-hub") && !hasLink("oath-parka", "campfire-break"), "Parka/Thiazi boons no longer mis-wired to campfire breach");
  assert.ok(books.flatMap((b) => b.routes).length >= 4);
  assert.ok(books.flatMap((b) => b.routes).every((r) => (r.visits?.length || 0) === r.stops.length));

  // Dynamic lenses & presets matching dynamic-visual-forms.test.js
  assert.ok(geography.dynamic && Array.isArray(geography.dynamic.lenses) && geography.dynamic.lenses.length >= 4);
  assert.ok(Array.isArray(geography.dynamic.presets) && geography.dynamic.presets.length >= 4);
  assert.equal(AtlasDiagram.dynamicViewKey(geography, null), "");
  assert.equal(AtlasDiagram.dynamicViewKey(geography, { playhead: { norm: 0.5 } }), "");
  const controls = AtlasDiagram.describeControls(geography);
  assert.ok(controls.presets.length >= 4 && !JSON.stringify(controls).includes('"undefined"'));
  const wOaths = worldOf("wizard-knight-oaths");
  for (const preset of geography.dynamic.presets) {
    const geom = AtlasDiagram.prepare(geography, preset);
    const scene = AtlasDiagram.buildScene(wOaths.styles.parchment, geography, geom, wOaths, { dynamicView: preset });
    assert.equal(scene.meta.dynamicActive, true, `preset ${preset.id} activates dynamic scene`);
    const p = plate({ ...wOaths, assets: { font: "", grain: "" } }, "parchment", { dynamicView: preset });
    assert.ok(p.ground && !p.ground.includes("NaN") && !p.ground.includes("undefined"), `preset ${preset.id} SVG clean`);
  }
});

test("all five Wizard Knight sheets pass review.js (0/0) and depth.js floors (1.000, 0 weak)", () => {
  for (const w of worlds) {
    const findings = review(w);
    assert.deepEqual(findings.filter(blocking), [], `${w.id} MUST FIX findings`);
    assert.deepEqual(findings, [], `${w.id} LOOK AT findings`);
    const m = depth.measure(w, dirBytes(w.id));
    const req = depth.floors(m.archetype, m.metrics);
    const ev = depth.evaluate(m.metrics, req);
    const integ = depth.integrity(w, m.metrics, req);
    assert.deepEqual(ev.failed, [], `${w.id} depth floor failures`);
    assert.deepEqual(integ, [], `${w.id} depth integrity failures`);
    assert.deepEqual(m.weak, [], `${w.id} weak citation links`);
    assert.equal(ev.depthScore, 1);
  }
});
