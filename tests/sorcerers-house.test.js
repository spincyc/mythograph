const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const diagram = require("../atlas/render/diagram");
const genealogy = require("../atlas/render/genealogy");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const depth = require("../tools/depth");

const ids = [
  "sorcerers-house",
  "sorcerers-house-genealogy",
  "sorcerers-house-letters",
  "sorcerers-house-medicine-man",
  "sorcerers-house-timeline",
];
const DATA_DIR = path.resolve(__dirname, "../data");
const GEN_DIR = path.resolve(__dirname, "../tools/generators");
const REFERENCE = JSON.parse(fs.readFileSync(path.resolve(__dirname, "../research/depth-reference.json"), "utf8"));
const LIMITS = depth.thresholds(REFERENCE.sheets);

// Compile each sheet directly from its own map.json so parallel waves in unrelated
// directories never block this group's regression test, while still exercising full compilation.
const worlds = ids.map((id) => compile({ spec: path.join(DATA_DIR, id, "map.json"), reliefTier: "none" }).worlds[0]);
const byId = new Map(worlds.map((w) => [w.id, w]));

test("all five sheets are live, preserve titles, and build cold-room with zero legacy data reads", () => {
  assert.deepEqual(worlds.map((w) => w.id).sort(), [...ids].sort());
  for (const id of ids) {
    const w = byId.get(id);
    assert.equal(w.title, "The Sorcerer’s House", `${id} preserves curly-apostrophe collection title`);
    assert.equal(w.books[0].title, "The Sorcerer’s House", `${id} preserves curly-apostrophe book title`);
    assert.equal(fs.readFileSync(path.join(DATA_DIR, id, "STAGE"), "utf8").trim(), "live", `${id} STAGE is live`);
  }

  // Zero-anchoring cold-room guarantee: generator modules must never read legacy data/ or manifests.
  const genFiles = [
    path.join(GEN_DIR, "sorcerers-house.js"),
    ...fs.readdirSync(path.join(GEN_DIR, "sorcerers-house")).map((f) => path.join(GEN_DIR, "sorcerers-house", f)),
  ];
  for (const file of genFiles) {
    const src = fs.readFileSync(file, "utf8");
    assert.doesNotMatch(src, /readJSON\s*\(|research\/manifests|sorcerers-house-testimony/, `${path.basename(file)} makes zero legacy reads`);
  }
});

test("letters board indexes all 46 units, preserves Wave 21 presets, and keeps Letter 44 disputed", () => {
  const w = byId.get("sorcerers-house-letters");
  const allPreset = w.geography.dynamic.presets.find((p) => p.id === "all-letters");
  const dynamicView = w.geography.dynamic.presets.find((p) => p.id === "trace-letter-44");
  assert.ok(allPreset, "preserves the all-letters preset");
  assert.ok(dynamicView, "preserves the trace-letter-44 preset");
  assert.deepEqual({ lens: allPreset.lens, focusId: allPreset.focusId }, { lens: "all", focusId: "l01" });
  assert.deepEqual({ lens: dynamicView.lens, focusId: dynamicView.focusId }, { lens: "dispute", focusId: "l44" });

  const scene = diagram.buildScene(w.styles.parchment, w.geography, null, w, { dynamicView });
  const letter = scene.hits.find((h) => h.id === "l44");
  assert.ok(letter, "l44 hit exists");
  assert.match(letter.title, /Signed George/);
  assert.match(letter.note, /authorship is disputed/);

  // Three hypotheses: default surface reading plus optional Bax-as-George and Compiler-blindspots toggles.
  assert.deepEqual(
    w.geography.hypotheses.map((h) => h.id),
    ["surface-george", "bax-as-george", "compiler-blindspots"],
  );
  assert.equal(w.geography.hypotheses[0].default, true);
  assert.equal(w.geography.hypotheses[1].default, false);
  assert.equal(w.geography.hypotheses[2].default, false);

  const controls = diagram.describeControls(w.geography);
  for (const modeId of ["surface-george", "bax-as-george", "compiler-blindspots"]) {
    assert.ok(controls.modes.some((m) => m.id === modeId), `mode bar exposes ${modeId}`);
  }

  // Toggling the twin-swap hypothesis never alters Letter 44's printed signature.
  const hypScene = diagram.buildScene(w.styles.parchment, w.geography, null, w, { dynamicView: { mode: "bax-as-george" } });
  assert.match(hypScene.hits.find((h) => h.id === "l44").title, /Signed George/, "printed signature never changes");

  // All 44 letters, both back-matter apparatus cards, donors, missing-donor gap, 5 splits, and 6 swap clues exist.
  const specIds = new Set(w.geography.spec.map((m) => m.id).filter(Boolean));
  assert.equal(specIds.size, 61, "61 canonical clickable dossier items");
  for (let n = 1; n <= 44; n++) {
    assert.ok(specIds.has("l" + String(n).padStart(2, "0")), `board includes Letter ${n}`);
  }
  for (const id of [
    "donor-millie", "donor-orizia", "donor-tina", "gap-incoming",
    "u45-compiler", "u46-names",
    "split-vampire", "split-laptop", "split-arrest", "split-friendless", "split-lakeshore",
    "swap-winkle", "swap-voice", "swap-sword", "swap-martha", "swap-resign", "swap-locker",
  ]) {
    assert.ok(specIds.has(id), `board includes ${id}`);
  }
  assert.equal(w.geography.sources.length, 46, "all 46 primary-text units cited");

  // P1 craft & tour locks: correspondenceComb + iconic sculpted shapes + 4 curated step-through routes.
  const lettersSrc = fs.readFileSync(path.join(GEN_DIR, "sorcerers-house", "letters.js"), "utf8");
  assert.match(lettersSrc, /correspondenceComb/, "letters board uses tools/kit/board.js correspondenceComb");
  const shapeCount = w.geography.spec.filter((m) => m.mark === "shape").length;
  assert.ok(shapeCount >= 20, `letters board uses iconic sculpted shape motifs (${shapeCount} >= 20)`);
  const boardRoutes = w.books[0].routes;
  assert.equal(boardRoutes.length, 4, "letters board ships 4 curated step-through tours");
  const boardVisits = boardRoutes.reduce((n, r) => n + (r.visits?.length || 0), 0);
  assert.ok(boardVisits >= 30, `letters board ships rich authored tour visits (${boardVisits} >= 30)`);
  for (const r of boardRoutes) assert.equal(r.visits?.length, r.stops.length, `${r.name} has visit per stop`);
});

test("genealogy purges all canon hallucinations, keeps 42 named figures, and forms one connected graph", () => {
  const w = byId.get("sorcerers-house-genealogy");
  const g = w.geography;
  const nodeMap = new Map(g.nodes.map((n) => [n.id, n]));

  assert.equal(depth.genealogyComponents(g), 1, "one connected component");
  assert.equal(depth.genealogyOrphans(g).length, 0, "zero zoom-1 orphans");
  assert.equal(g.edges.filter((e) => (e.minZoom ?? 1) > 1).length, 0, "all 46 genealogy edges visible at zoom 1");
  assert.equal(g.bands.length, 5, "5 full-width horizontal generational bands (no 2×2 box grid)");
  assert.equal(g.vignettes?.length, 2, "2 engraved masthead vignettes");
  assert.ok(g.nodes.filter((n) => n.solid).length >= 5, "5 primary solid anchor cards");
  assert.equal(g.nodes.length, 42, "42 named cast figures");
  assert.ok(!g.nodes.some((n) => /trunk/i.test(n.name)), "no Luggage Trunk prop-card");

  // Canon lock 1: Goldwurm (not Zwart) murdered Ambrosius (L9, L38).
  assert.ok(
    g.edges.some((e) => (e.from === "ambrosius" && e.to === "goldwurm") || (e.from === "goldwurm" && e.to === "ambrosius")),
    "ambrosius <-> goldwurm rivalry edge exists",
  );
  assert.match(nodeMap.get("goldwurm").note, /strangled Ambrosius/i);

  // Canon lock 2: Toby is terrier / sharp-eyed footman, never an iron lawn hound.
  const toby = nodeMap.get("toby");
  assert.ok(toby.forms.some((f) => /terrier/i.test(f.name)));
  assert.ok(toby.forms.some((f) => /footman/i.test(f.name)));
  assert.ok(!/iron|lawn|statue/i.test(JSON.stringify(toby)), "no hallucinated iron lawn hound on Toby");

  // Canon lock 3: Quorn is a malevolent dwarf chained by Ieuan and banished by Bax (not Doris).
  const quorn = nodeMap.get("quorn");
  assert.match(quorn.epithet + " " + quorn.note, /dwarf/i);
  assert.ok(!/ogre/i.test(JSON.stringify(quorn)), "Quorn is not an ogre");
  assert.ok(!g.edges.some((e) => e.from === "doris_griffin" && e.to === "quorn"), "Doris does not banish Quorn");

  // Canon lock 4: Jim Hardaway is Country Hill realtor & executor (never a banker).
  const hardaway = nodeMap.get("jim_hardaway");
  assert.match(hardaway.epithet + " " + hardaway.note, /realtor|real-estate|Country Hill/i);
  assert.ok(!/banker/i.test(hardaway.epithet), "Hardaway is not a banker");

  // Canon lock 5: Zwart holds all 4 names/masks while trough-grown Nicholas stays separate; Winkle/Winker unify.
  assert.equal(nodeMap.get("zwart_black").forms.length, 4, "Zwart keeps all 4 names including Mr. Black");
  assert.ok(nodeMap.has("nicholas_butler"), "homunculus Nicholas is separate from Old Nick");
  assert.equal(nodeMap.get("winkle_winker").forms.length, 2, "Winkle & Winker Inari unify on one card");
  assert.ok(nodeMap.get("bax_dunn").forms.some((f) => /Henry Parkhill/.test(f.name)), "Bax includes Henry Parkhill alias");
  assert.equal(nodeMap.get("lupine").forms.length, 3, "Lupine includes Hound of Horror & False Doris");

  // Dynamic eras, panels, and presets render clean SVG.
  assert.ok(g.dynamic && Array.isArray(g.dynamic.eras) && g.dynamic.eras.length >= 3);
  assert.ok(Array.isArray(g.dynamic.presets) && g.dynamic.presets.length >= 4);
  assert.equal(genealogy.dynamicViewKey(g, null), "");
  const controls = genealogy.describeControls(g);
  assert.ok(controls.panels.length >= 2 && controls.eras.length >= 3 && controls.presets.length >= 4);
  for (const preset of g.dynamic.presets) {
    const geom = genealogy.prepare(g, preset);
    assert.ok(geom.nodes.length > 0, `preset ${preset.id} renders >0 nodes`);
    if (preset.mode === "cone") assert.ok(geom.axisRuler, `cone ${preset.id} exposes axisRuler`);
    if (preset.mode === "era") assert.ok(geom.eraRail, `era ${preset.id} exposes eraRail`);
    const svg = genealogy.render(w.styles.parchment, g, geom, { dynamicView: preset });
    assert.ok(svg && !svg.includes("NaN") && !svg.includes("undefined"), `preset ${preset.id} SVG clean`);
  }
});

test("elevation cutaway anchors cartouche in open sky, horizon 958 chiaroscuro, ground-floor portals, 3-chamber cellar, and 12 solo routes", () => {
  const w = byId.get("sorcerers-house");
  assert.equal(w.geography.horizon, 958, "full-bleed painted elevation uses horizon: 958");
  assert.ok(w.geography.structures.length >= 1000, `rich illuminated-folio structures (${w.geography.structures.length} >= 1000)`);
  assert.ok(w.geography.cartouche[0] < 260 && w.geography.cartouche[1] < 120, "cartouche sits in open left sky");
  const allPlaces = [...Object.keys(w.places.settlements), ...Object.keys(w.places.estimates || {})];
  for (const needle of [
    "Roadside Mailbox & Driveway", "Three-Bay Garage", "Living Room", "Master Bedroom",
    "Butler’s Pantry", "Hidden Helical Stair", "Laundry Room", "Vast Subterranean Cavern",
    "Locked Candlelit Room", "Primeval Faerie Forest", "Goldwurm’s Spire", "Manjushri",
  ]) {
    assert.ok(allPlaces.some((p) => p.includes(needle)), `elevation includes ${needle}`);
  }
  const routes = w.books[0].routes;
  assert.equal(routes[0].name, "Baxter Dunn", "leads with unbroken protagonist Baxter Dunn");
  assert.equal(routes[1].name, "Winkle / Winker Inari", "routes[1] keeps Winkle / Winker Inari for co-location oracle");
  assert.ok(routes.length >= 12, `at least 12 unbundled single-character routes (${routes.length} >= 12)`);
  assert.ok(!routes.some((r) => /&/.test(r.name)), "zero grab-bag multi-character bundle routes");
  const totalVisits = routes.reduce((n, r) => n + (r.visits?.length || 0), 0);
  assert.ok(totalVisits >= 80, `rich route visits (${totalVisits} >= 80)`);
  for (const r of routes) assert.ok(r.visits?.length === r.stops.length, `${r.name} has visit per stop`);
});

test("chronicle timeline exposes L24 flashback, L34/L33 reversal, L41/L42 simultaneity, and 46-unit coverage", () => {
  const w = byId.get("sorcerers-house-timeline");
  const g = w.geography;
  assert.equal(g.archetype, "chronicle");
  assert.equal(g.events.length, 40, "40 canonical events across 4 segments");
  assert.equal(g.sources.length, 46, "all 46 primary-text units cited");

  const evById = new Map(g.events.map((e) => [e.id, e]));
  const l24 = evById.get("sh-iron-mike-greek");
  const l23 = evById.get("sh-warped-lakeshore");
  const l33 = evById.get("sh-millie-photo");
  const l34 = evById.get("sh-geas-motherhood");
  const l41 = evById.get("sh-riverman-battle");
  const l42 = evById.get("sh-nicholas-capture");
  assert.ok(l24 && l23 && l24.t < l23.t && l24.readingOrder > l23.readingOrder, "L24 flashback precedes L23 in story time");
  assert.ok(l34 && l33 && l34.t < l33.t && l34.readingOrder > l33.readingOrder, "L34 morning precedes L33 mail lag in story time");
  assert.ok(l41 && l42 && Math.abs(l41.t - l42.t) <= 2 && l42.readingOrder > l41.readingOrder, "L41 and L42 converge simultaneously");

  // Honest axis ticks: no invented calendar months like bare May or June.
  for (const tk of g.axis.ticks) {
    assert.ok(!/\b(?:May|June|Apr)\b/i.test(tk.label), `no invented month label on axis: ${tk.label}`);
  }
  assert.match(evById.get("sh-ambrosius-murder").note, /Goldwurm/i);
  assert.ok(!/from Faerie/i.test(evById.get("sh-george-challenge").note), "L37 is not written from Faerie");

  const tlRoutes = w.books[0].routes;
  assert.equal(tlRoutes[0].name, "The Sorcerer’s House — Complete Chronology", "leads with 40-event complete chronology tour");
  assert.equal(tlRoutes[0].stops.length, 40, "complete chronology covers all 40 events in reading order");
  assert.ok(tlRoutes.length >= 11, `complete chronology + unbundled solo lifelines (${tlRoutes.length} >= 11)`);
  assert.ok(!tlRoutes.some((r) => /&/.test(r.name)), "zero composite multi-character lifeline bundles");
  const eventNotes = new Set(g.events.map((e) => e.note));
  const allVisits = tlRoutes.flatMap((r) => r.visits || []);
  assert.ok(allVisits.length >= 130, `timeline route visits (${allVisits.length} >= 130)`);
  assert.equal(allVisits.filter((v) => eventNotes.has(v.note)).length, 0, "0 duplicate visit notes vs event notes");

  // Every actor referenced on events is declared in dynamic.actors with a valid color/id.
  const actorIds = new Set(g.dynamic.actors.map((a) => a.id));
  for (const ev of g.events) {
    for (const a of ev.actors || []) {
      assert.ok(actorIds.has(a), `event ${ev.id} actor ${a} declared in dynamic.actors`);
    }
  }
});

test("Medicine Man & River Valley map covers all major valley locales as an inland basin", () => {
  const w = byId.get("sorcerers-house-medicine-man");
  assert.equal(w.geography.chart, "land");
  assert.equal(w.geography.allEstimated, true);
  assert.deepEqual(w.land.coast, [], "inland Midwestern river valley uses coast: []");
  const places = [...Object.keys(w.places.settlements), ...Object.keys(w.places.estimates || {})];
  for (const needle of [
    "Black House", "Riverman Inn", "Naber", "Broad Street", "271 Wilson",
    "Eight Eleven Walnut", "Country Hill", "Martha Murrey", "Star Paxton",
    "Skotos Strip", "Lakeshore Inn", "Ruinous Church", "Port Saint Jude",
  ]) {
    assert.ok(places.some((p) => p.includes(needle)), `Medicine Man map includes ${needle}`);
  }
  assert.ok(w.books[0].routes.length >= 8, "at least 8 multi-stop routes");
  assert.ok(w.passages.length >= 40, "rich curved passage network");
});

test("all five sheets clear review.js (0 MUST FIX, 0 LOOK AT) and depth.js (100% PASS, 0 weak)", () => {
  for (const w of worlds) {
    const findings = review(w);
    assert.deepEqual(findings, [], `${w.id} has 0 review findings (got ${findings.length})`);

    const row = depth.measure(w, depth.directoryBytes(path.join(DATA_DIR, w.id)));
    const required = depth.floors(row.archetype, row.metrics);
    const res = depth.evaluate(row.metrics, required);
    res.failed.push(...depth.integrity(w, row.metrics, required));
    res.failed.push(...depth.craftChecks(w));
    res.failed.push(...depth.scopeCoverage(w, row.metrics, "sorcerers-house"));
    const origin = w.id === "sorcerers-house-medicine-man" ? "new" : "orig";
    const cls = depth.classify(row, origin, LIMITS[row.chart], res);
    assert.equal(cls.status, "pass", `${w.id} passes depth.js (${cls.deficits.join("; ")})`);
    assert.deepEqual(row.weak, [], `${w.id} has 0 weak citation domains`);
  }
});
