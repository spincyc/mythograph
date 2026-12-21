const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { plate } = require("../atlas/cartography");
const AtlasGenealogy = require("../atlas/render/genealogy");
const AtlasDiagram = require("../atlas/render/diagram");
const AtlasTimelineLayout = require("../atlas/render/timeline-layout");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const { blocking } = require("../tools/tasks");
const depth = require("../tools/depth");
const { checkCorpus } = require("../tools/cite-check");

const ROOT = path.resolve(__dirname, "..");
const DATA_DIR = path.join(ROOT, "data");
const GEN_DIR = path.join(ROOT, "tools/generators");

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

function dirBytes(id) {
  let total = 0;
  const walk = (d) => {
    for (const f of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, f.name);
      if (f.isDirectory()) walk(p);
      else total += fs.statSync(p).size;
    }
  };
  walk(path.join(DATA_DIR, id));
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
  walk(path.join(DATA_DIR, id));
  return chunks.join("\n");
}

test("all five Wizard Knight sheets are live, preserve titles, build cold-room with zero legacy reads, and purge web URLs and Minnesota", () => {
  assert.deepEqual(worlds.map((w) => w.id).sort(), ids);
  for (const w of worlds) {
    assert.equal(w.title, "The Wizard Knight", `${w.id} must preserve exact collection title`);
    assert.deepEqual(
      w.books.map((b) => b.title),
      ["The Knight", "The Wizard"],
      `${w.id} must preserve exact book titles`,
    );
    assert.equal(fs.readFileSync(path.join(DATA_DIR, w.id, "STAGE"), "utf8").trim(), "live", `${w.id} STAGE is live`);
    const raw = readSheetFilesText(w.id);
    assert.doesNotMatch(raw, /https?:\/\//i, `${w.id} must use Track B print citations with zero web URLs`);
    assert.doesNotMatch(raw, /libris\.ro/i, `${w.id} must purge Romanian PDF URL`);
    assert.doesNotMatch(raw, /minnesota/i, `${w.id} must purge non-canonical Minnesota`);
    assert.doesNotMatch(raw, /not Niflheim/i, `${w.id} must not deny Niflheim descent`);
    assert.doesNotMatch(raw, /Mountain of Fire \(Island\)/i, `${w.id} must unify Mountain of Fire`);
  }

  // Zero-anchoring cold-room guarantee: generator modules must never read legacy data/ or manifests.
  const genFiles = [
    path.join(GEN_DIR, "wizard-knight.js"),
    ...fs.readdirSync(path.join(GEN_DIR, "wizard-knight")).map((f) => path.join(GEN_DIR, "wizard-knight", f)),
  ];
  for (const file of genFiles) {
    const src = fs.readFileSync(file, "utf8");
    assert.doesNotMatch(
      src,
      /readJSON\s*\(|research\/manifests|wizard-knight-worlds-base/,
      `${path.basename(file)} makes zero legacy reads`,
    );
  }

  const cite = checkCorpus({ group: "wizard-knight" });
  assert.equal(cite.errors, 0);
  assert.equal(cite.warnings, 0);
});

test("wizard-knight-worlds models seven stacked worlds, illuminated full-bleed elevation, continuous protagonist routes, and uncalibrated clocks", () => {
  assert.match(require("../data/questions.json")["wizard-knight"], /above Mythgarthr.*beneath/);
  const { geography, places, books } = worldOf("wizard-knight-worlds");
  assert.equal(geography.chart, "elevation");
  assert.equal(geography.horizon, 958, "pushes mechanical groundline off-canvas for full-bleed illuminated folio");
  assert.equal((geography.strata || []).length, 0, "zero flat horizontal strata bars");
  const ticks = geography.axis.ticks.slice().sort((a, b) => a.y - b.y).map((t) => t.label);
  assert.equal(ticks.length, 7);
  assert.match(ticks[0], /Elysion/i);
  assert.match(ticks[1], /Kleos/i);
  assert.match(ticks[2], /Skai/i);
  assert.match(ticks[3], /Mythgarthr/i);
  assert.match(ticks[4], /Aelfrice/i);
  assert.match(ticks[5], /Muspel/i);
  assert.match(ticks[6], /Niflheim/i);
  assert.doesNotMatch(ticks.join(" "), /~20 yrs|3 yrs|\+1 yr/, "axis must not stamp fixed conversion rates");
  for (const name of [
    "Kleos Threshold",
    "Valfather’s Castle",
    "Spring Mimir",
    "Parka’s Cave",
    "Bluestone Ruin",
    "Tower of Glas",
    "Kulili’s Abyss",
    "Thortower Level 12",
    "Mountain of Fire Rim",
    "Muspel Fire Floor",
    "Niflheim Ice Throne",
  ]) {
    assert.ok(places.settlements[name], `expected vertical threshold ${name}`);
  }
  assert.ok(geography.lines.some((l) => l.kind === "thread"), "uses kind:thread for Parka’s loom cord");
  assert.ok(geography.lines.some((l) => l.kind === "stair"), "uses kind:stair for Thortower deep stairs");
  // Continuous single-character protagonist journeys lead both volumes
  assert.equal(books[0].routes[0].name, "Sir Able of the High Heart");
  assert.ok(books[0].routes[0].stops.length >= 20, "Book 1 Able follows one continuous arc");
  assert.equal(books[0].routes[0].stops[0], "America (Cabin)");
  assert.equal(books[0].routes[0].stops.at(-1), "Valfather’s Castle");
  assert.equal(books[1].routes[0].name, "Sir Able of the High Heart");
  assert.ok(books[1].routes[0].stops.length >= 24, "Book 2 Able follows one continuous arc");
  assert.equal(books[1].routes[0].stops[0], "Valfather’s Castle");
  assert.ok(books[1].routes[0].stops.includes("Niflheim Ice Throne"));
  assert.equal(books[1].routes[0].stops.at(-1), "Kleos Threshold");
  const totalRoutes = books.reduce((n, b) => n + b.routes.length, 0);
  const totalVisits = books.flatMap((b) => b.routes).reduce((n, r) => n + (r.visits?.length || 0), 0);
  assert.ok(totalRoutes >= 16 && totalVisits >= 115, `expected >=16 routes & >=115 visits (got ${totalRoutes}/${totalVisits})`);
});

test("wizard-knight-mythgarthr fixes all four geographic bearings while preserving relief, route depth, and Niflheim break", () => {
  const { geography, land, places, passages, books } = worldOf("wizard-knight-mythgarthr");
  assert.equal(geography.chart, "land");
  assert.equal(geography.allEstimated, true);
  assert.equal(places.settlements["Mountain of Fire (Island)"], undefined);
  assert.ok(places.settlements["Mountain of Fire"]);
  // Bearing 1: Irringsmouth north of Forcetti & Sheerwall
  assert.ok(places.settlements["Irringsmouth"][1] < places.settlements["Forcetti"][1], "Irringsmouth north of Forcetti");
  assert.ok(places.settlements["Irringsmouth"][1] < places.settlements["Sheerwall"][1], "Irringsmouth north of Sheerwall");
  // Bearing 2: Kingsdoom & Thortower collocated
  const kd = places.settlements["Kingsdoom"];
  const tt = places.settlements["Thortower"];
  assert.ok(Math.hypot(kd[0] - tt[0], kd[1] - tt[1]) < 30, "Kingsdoom surrounds Thortower");
  assert.equal(places.within["Thortower"], "Kingsdoom");
  // Bearing 3: Greenflood River runs east-to-west across southern Celidon
  const greenfloodRiver = land.rivers[4];
  assert.ok(greenfloodRiver[0][0] > greenfloodRiver.at(-1)[0] + 250, "Greenflood flows east to west");
  assert.ok(Math.abs(greenfloodRiver[0][1] - greenfloodRiver.at(-1)[1]) < 80, "Greenflood stays roughly east-west");
  // Bearing 4: Grotto of the Griffin sits north of Griffinsford
  assert.ok(places.settlements["Grotto of the Griffin"][1] < places.details["Griffinsford"][1]);
  // Canonical settlements, details & estimated eastern/northern frontiers
  for (const name of [
    "Bluestone Island", "Irringsmouth", "Glennidam", "Forcetti", "Sheerwall",
    "High Pass", "Bymir’s Farm", "Utgard", "Goldenlawn", "Redhall", "Sandhill", "Greenflood",
  ]) {
    assert.ok(places.settlements[name], `expected canonical settlement ${name}`);
  }
  assert.equal(places.settlements["Seat of the Caans"], undefined, "Osterland seat must not be stamped as authoritative settlement");
  assert.ok(places.estimates["Osterland & Khazneh"]);
  assert.ok(places.estimates["Jotunhome (Vollerland)"]);
  assert.equal(books[0].routes[0].name, "Sir Able of the High Heart");
  assert.ok(books[0].routes[0].stops.length >= 20, "Book 1 Able follows one continuous arc on Mythgarthr");
  assert.equal(books[1].routes[0].name, "Sir Able of the High Heart");
  assert.ok(books[1].routes[0].stops.length >= 20, "Book 2 Able follows one continuous arc on Mythgarthr");
  const totalRoutes = books.reduce((n, b) => n + b.routes.length, 0);
  const totalVisits = books.flatMap((b) => b.routes).reduce((n, r) => n + (r.visits?.length || 0), 0);
  assert.ok(totalRoutes >= 17 && totalVisits >= 154, `expected >=17 routes & >=154 visits (got ${totalRoutes}/${totalVisits})`);
  const descentBreak = passages.find((p) => p.from === "Thortower" && p.to === "Kingsdoom" && p.break);
  assert.ok(descentBreak && /Niflheim/.test(descentBreak.break) && /lower worlds/.test(descentBreak.break));
});

test("wizard-knight-genealogy is planar with 56 pure people, 100% epithets, 0 orphans, 0 hidden edges, and 0 crossings", () => {
  const { geography: geo, books } = worldOf("wizard-knight-genealogy");
  assert.equal(geo.nodes.length, 56, `expected 56 real named people (got ${geo.nodes.length})`);
  assert.equal(geo.nodes.filter((n) => !n.epithet).length, 0, "100% of nodes must carry epithets");
  assert.equal(geo.edges.filter((e) => (e.minZoom ?? 1) > 1).length, 0, "0 hidden minZoom > 1 edges");
  assert.equal(geo.nodes.filter((n) => n.kind === "artifact" || n.kind === "lineage").length, 0, "0 props or bundled couple cards");

  const byId = new Map(geo.nodes.map((n) => [n.id, n]));
  // Contested / split pairs kept as distinct individual cards
  for (const id of [
    "gerda", "heimir", "hela", "old_man_toug", "toug",
    "ulfa", "pouk", "lost_able", "able_art", "bold_berthold", "ben", "mag", "lynnet",
  ]) {
    assert.ok(byId.has(id), `expected distinct individual node ${id}`);
  }
  // Morcaine placed on same generation beside Arnthor & Setr under Uthor + Muspel dragon
  const uthorUnion = geo.unions.find((u) => u.partners.includes("uthor") && u.partners.includes("muspel_dragon"));
  assert.ok(uthorUnion && ["arnthor", "morcaine", "setr_garsecg"].every((c) => uthorUnion.children.includes(c)));
  assert.equal(byId.get("morcaine").generation, byId.get("arnthor").generation);
  assert.equal(byId.get("morcaine").generation, byId.get("setr_garsecg").generation);
  for (const id of ["escan", "payn", "gaynor", "vil", "hymir", "marder", "garvaon", "kulili", "disiri", "uri", "baki", "smiler", "grengarm"]) {
    assert.ok(byId.has(id), `expected key character ${id}`);
  }
  assert.ok(geo.sources.length >= 65, "carries rich Track B Tor Essentials citations");
  assert.equal(geo.vignettes?.length, 2, "carries 2 top-margin engraved vignettes");
  assert.ok(geo.nodes.filter((n) => n.solid).length >= 6, "promotes 6+ multi-world solid anchors");
  assert.ok(books.flatMap((b) => b.routes).every((r) => (r.visits?.length || 0) === r.stops.length));

  // Verify 0 zoom-1 orphans and 0 crossings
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

  // Dynamic eras, panels, cones & presets render clean SVG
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

test("wizard-knight-timeline covers all 113 primary units, preserves wk-letter, separates Old Man Toug from Sir Toug, and encodes Mimir & campfire loops", () => {
  const { geography, books } = worldOf("wizard-knight-timeline");
  const ev = (id) => geography.events.find((e) => e.id === id);
  assert.equal(geography.archetype, "chronicle");
  assert.equal(geography.events.length, 61, "61 canonical milestones across 5 piecewise segments");
  assert.equal(geography.sources.length, 113, "all 113 primary-text units cited");
  assert.ok(ev("wk-letter"), "must preserve wk-letter referenced by data/comparisons.json");
  assert.equal(geography.dynamic.presets.length, 5);
  assert.deepEqual(geography.dynamic.projections, ["calendar-worlds", "reading"]);

  // Canonical milestones & loops
  assert.match(ev("wk-w-down-niflheim").name, /Niflheim/);
  assert.match(ev("wk-w-down-niflheim").note, /Most Low God/);
  assert.match(ev("wk-w-dragon-soldiers").note, /He-who-smiles/);
  assert.match(ev("wk-k-muspel").note, /Pouk/);
  assert.match(ev("wk-k-kulili-abyss").note, /Kulili/);
  assert.match(ev("wk-w-lost-love").note, /Goldenlawn.*Glas/i);
  assert.ok(geography.links.some((l) => l.kind === "retrograde" && l.from === "wk-w-20yr-skai" && l.to === "wk-k-bluestone"));
  assert.ok(geography.links.some((l) => l.kind === "time-loop" && l.from === "wk-w-river-battle" && l.to === "wk-k-crossing"));

  // Actor registry consistency & Toug separation
  const actorIds = new Set(geography.dynamic.actors.map((a) => a.id));
  assert.ok(actorIds.has("old-toug") && actorIds.has("toug"));
  for (const e of geography.events) {
    for (const a of e.actors || []) assert.ok(actorIds.has(a), `${e.id} unknown actor ${a}`);
  }
  assert.ok(ev("wk-k-gylf-trade").actors.includes("old-toug") && !ev("wk-k-gylf-trade").actors.includes("toug"));
  assert.ok(ev("wk-k-eterne-grotto").actors.includes("toug") && !ev("wk-k-eterne-grotto").actors.includes("old-toug"));
  assert.ok(ev("wk-k-grengarm-skai").actors.includes("toug") && !ev("wk-k-grengarm-skai").actors.includes("old-toug"));

  // Zero duplicate timeline visit notes
  const eventNotes = new Set(geography.events.map((e) => e.note));
  const visits = books.flatMap((b) => b.routes.flatMap((r) => r.visits || []));
  assert.equal(visits.length, 161);
  assert.equal(visits.filter((v) => eventNotes.has(v.note)).length, 0, "0 duplicate visit notes");

  // All presets prepare cleanly
  for (const preset of geography.dynamic.presets) {
    const geom = AtlasTimelineLayout.prepare(geography, preset);
    assert.ok(!geom.emptyState && geom.events.length > 0, `preset ${preset.id} prepares cleanly`);
  }
});

test("wizard-knight-oaths ships iconic Blades, Oaths & Setr’s Helm v2 board with 132 marks, drawn silhouettes, 3 readings, 4 lenses, 4 presets, and 4 routes", () => {
  const { geography, books } = worldOf("wizard-knight-oaths");
  assert.equal(geography.chart, "diagram");
  assert.equal(geography.archetype, "board");
  assert.equal(geography.spec.length, 132, `expected 132 marks (got ${geography.spec.length})`);
  assert.ok(geography.spec.filter((m) => m.mark === "shape").length >= 8, "uses iconic drawn shape silhouettes");
  assert.ok(dirBytes("wizard-knight-oaths") >= 24 * 1024, `expected >= 24 KiB dirBytes (got ${dirBytes("wizard-knight-oaths")})`);
  assert.ok(geography.sources.length >= 60, `expected >= 60 Track B sources (got ${geography.sources.length})`);
  assert.deepEqual(
    geography.hypotheses.map((h) => [h.id, h.default]),
    [
      ["surface-knight", true],
      ["dead-drakoritter", false],
      ["changeling-ben", false],
    ],
  );
  const specIds = new Set(geography.spec.map((m) => m.id).filter(Boolean));
  for (const id of [
    "relic-eterne", "relic-sixth-fate", "relic-swordbreaker", "relic-helm",
    "oath-disiri", "oath-valfather", "oath-marder", "oath-thiazi",
    "blood-baki-able", "blood-toug-baki", "blood-baki-svon", "blood-art-disiri",
    "helm-disiri", "helm-valfather", "helm-berthold-ben",
    "hyp-changeling", "hyp-dead-drakoritter", "hyp-garsecg-setr", "claim-escan-double",
  ]) {
    assert.ok(specIds.has(id), `board includes ${id}`);
  }
  assert.equal(books.flatMap((b) => b.routes).length, 4);
  assert.ok(books.flatMap((b) => b.routes).every((r) => (r.visits?.length || 0) === r.stops.length));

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
