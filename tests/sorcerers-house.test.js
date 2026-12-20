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
const REFERENCE = JSON.parse(fs.readFileSync(path.resolve(__dirname, "../research/depth-reference.json"), "utf8"));
const LIMITS = depth.thresholds(REFERENCE.sheets);

// Compile each sheet directly from its own map.json so parallel waves in unrelated
// directories never block this group's regression test, while still exercising full compilation.
const worlds = ids.map((id) => compile({ spec: path.join(DATA_DIR, id, "map.json"), reliefTier: "none" }).worlds[0]);
const byId = new Map(worlds.map((w) => [w.id, w]));

test("all five sheets are live and preserve exact collection and book titles", () => {
  assert.deepEqual(worlds.map((w) => w.id).sort(), [...ids].sort());
  for (const id of ids) {
    const w = byId.get(id);
    assert.equal(w.title, "The Sorcerer’s House", `${id} preserves curly-apostrophe collection title`);
    assert.equal(w.books[0].title, "The Sorcerer’s House", `${id} preserves curly-apostrophe book title`);
    assert.equal(fs.readFileSync(path.join(DATA_DIR, id, "STAGE"), "utf8").trim(), "live", `${id} STAGE is live`);
  }
});

test("Letter 44 bears George’s name, preserves presets, and exposes custody, gaps, and 3 readings", () => {
  const w = byId.get("sorcerers-house-letters");
  const allPreset = w.geography.dynamic.presets.find((p) => p.id === "all-letters");
  const dynamicView = w.geography.dynamic.presets.find((p) => p.id === "trace-letter-44");
  assert.ok(allPreset, "preserves the all-letters preset");
  assert.ok(dynamicView, "preserves the trace-letter-44 preset");

  const scene = diagram.buildScene(w.styles.parchment, w.geography, null, w, { dynamicView });
  const letter = scene.hits.find((h) => h.id === "l44");
  assert.ok(scene.meta.readout.title.endsWith(letter.title));
  assert.match(letter.title, /Signed George/);
  assert.match(letter.note, /authorship is disputed/);

  // The signature stays as printed: the dispute never overwrites the book.
  const asPrinted = scene.hits.find((h) => h.id === "as-printed");
  assert.match(asPrinted.subtitle, /prints it as George/);

  // The open question reaches the letter from the night of the siege.
  const question = scene.hits.find((h) => h.id === "who-signs");
  assert.ok(question.relatedIds.includes(letter.id));
  assert.match(question.note, /wrote Letter 44 in George/);

  // Three hypotheses, with bax-wrote-44 first and off by default.
  const [hypothesis] = w.geography.hypotheses;
  assert.equal(hypothesis.id, "bax-wrote-44");
  assert.equal(hypothesis.default, false);
  assert.deepEqual(w.geography.hypotheses.map((h) => h.id), ["bax-wrote-44", "george-reformed", "faerie-swap"]);

  const controls = diagram.describeControls(w.geography);
  for (const modeId of ["bax-wrote-44", "george-reformed", "faerie-swap"]) {
    assert.ok(controls.modes.some((m) => m.id === modeId), `mode bar exposes ${modeId}`);
  }

  const hypScene = diagram.buildScene(w.styles.parchment, w.geography, null, w, { dynamicView: { mode: "bax-wrote-44" } });
  assert.ok(!hypScene.hits.some((h) => h.id === "as-printed"), "as-printed hides under bax-wrote-44");
  assert.ok(hypScene.hits.some((h) => h.id === "bax-pen"), "bax-pen appears under bax-wrote-44");
  assert.ok(hypScene.hits.some((h) => h.id === "bax-hand"), "bax-hand appears under bax-wrote-44");
  assert.ok(hypScene.hits.some((h) => h.id === "bax-count-hyp"), "44/44 count appears under bax-wrote-44");
  assert.match(hypScene.hits.find((h) => h.id === "l44").title, /Signed George/, "printed signature never changes");

  // Custodial suppliers, rim gaps, separate forensic tells, and bottom channel handoff sparkbar.
  const specIds = new Set(w.geography.spec.map((m) => m.id).filter(Boolean));
  for (const id of [
    "cust-millie", "cust-kojac", "cust-orizia",
    "gap-doris-embed", "gap-shell-pistols", "gap-orizia-omitted",
    "hyp-bax", "hyp-george", "hyp-swap", "forensic-tells", "handoff-sparkbar",
  ]) {
    assert.ok(specIds.has(id), `board includes ${id}`);
  }
});

test("genealogy purges all canon hallucinations, deletes prop-cards, and forms one connected graph", () => {
  const w = byId.get("sorcerers-house-genealogy");
  const g = w.geography;
  const nodeMap = new Map(g.nodes.map((n) => [n.id, n]));

  assert.equal(depth.genealogyComponents(g), 1, "one connected component");
  assert.equal(depth.genealogyOrphans(g).length, 0, "zero zoom-1 orphans");
  assert.ok(g.nodes.length >= 28 && g.nodes.length <= 32, "28–32 real persons");
  assert.ok(!g.nodes.some((n) => /trunk/i.test(n.name)), "no Luggage Trunk prop-card");

  // Canon fix 1: Goldwurm (not Emlyn) was Ambrosius's apprentice who murdered him (L9).
  assert.ok(g.edges.some((e) => e.from === "ambrosius" && e.to === "goldwurm"), "ambrosius -> goldwurm edge exists");
  assert.ok(!g.edges.some((e) => (e.from === "ambrosius" && e.to === "emlyn") || (e.from === "emlyn" && e.to === "ambrosius")), "no ambrosius-emlyn edge");

  // Canon fix 2: Toby is terrier/footman, never an iron lawn hound.
  const toby = nodeMap.get("toby");
  assert.ok(toby.forms.some((f) => /terrier/i.test(f.name)));
  assert.ok(toby.forms.some((f) => /footman/i.test(f.name)));
  assert.ok(!/iron|lawn|statue/i.test(JSON.stringify(toby)), "no hallucinated iron lawn hound on Toby");

  // Canon fix 3: Quorn is a malevolent dwarf chained by Ieuan and banished by Bax (not Doris).
  const quorn = nodeMap.get("quorn");
  assert.match(quorn.epithet + " " + quorn.note, /dwarf/i);
  assert.ok(!/ogre/i.test(JSON.stringify(quorn)), "Quorn is not an ogre");
  assert.ok(!g.edges.some((e) => e.from === "doris" && e.to === "quorn"), "Doris does not banish Quorn");

  // Canon fix 4: Jim Hardaway is Country Hill realtor & executor (never a banker).
  const hardaway = nodeMap.get("hardaway");
  assert.match(hardaway.epithet + " " + hardaway.note, /realtor|real-estate/i);
  assert.ok(!/banker/i.test(hardaway.epithet), "Hardaway is not a banker");

  // Preserved multi-form richness.
  assert.equal(nodeMap.get("zwart").forms.length, 4, "Zwart keeps all 4 forms including Mr. Black");
  assert.ok(nodeMap.get("bax").forms.some((f) => /Henry Parkhill/.test(f.name)), "Bax includes Henry Parkhill alias");
  assert.ok(nodeMap.get("lupine").forms.length >= 3, "Lupine includes Hound of Horror & False Doris");

  // Dynamic eras, panels, cones & presets matching dynamic-visual-forms.test.js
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

test("elevation cutaway anchors cartouche in open sky, ground-floor portals, 3-chamber cellar, and route visits", () => {
  const w = byId.get("sorcerers-house");
  assert.ok(w.geography.cartouche[0] < 260 && w.geography.cartouche[1] < 120, "cartouche sits in open left sky");
  const places = Object.keys(w.places.settlements);
  for (const name of [
    "The Riverman Inn", "Three-Car Garage", "Master Bedroom", "Folding Wing",
    "Laundry & Furnace", "Cavernous Cellar", "Candlelit Chamber", "Faerie Forest", "Goldwurm’s Spire",
  ]) {
    assert.ok(places.includes(name), `elevation includes ${name}`);
  }
  const routes = w.books[0].routes;
  assert.ok(routes.length >= 6, "at least 6 routes");
  const totalVisits = routes.reduce((n, r) => n + (r.visits?.length || 0), 0);
  assert.ok(totalVisits >= 30, `rich route visits (${totalVisits} >= 30)`);
  for (const r of routes) assert.ok(r.visits?.length === r.stops.length, `${r.name} has visit per stop`);
});

test("warp timeline exposes both L21 and L42 inversions, honest y-ticks, and multi-scale detail", () => {
  const w = byId.get("sorcerers-house-timeline");
  const g = w.geography;
  assert.equal(g.archetype, "warp");
  assert.equal(g.warp.mode, "narrative");

  const evById = new Map(g.events.map((e) => [e.id, e]));
  const l21 = evById.get("sh-l21-inversion");
  const l22 = evById.get("sh-george-suspects");
  const l41 = evById.get("sh-midnight-siege");
  const l42 = evById.get("sh-doris-return");
  assert.ok(l21 && l22 && l21.order < l22.order && l21.t > l22.t, "Letter 21 inversion exposed");
  assert.ok(l41 && l42 && l42.order > l41.order && l42.t < l41.t, "Letter 42 overlap exposed");

  // Honest ordinal / anchored y-axis ticks: no invented calendar months like bare May or June.
  for (const tk of g.warp.storyTicks) {
    assert.ok(!/\b(?:May|June|Apr)\b/i.test(tk.label), `no invented month label on y-axis: ${tk.label}`);
  }
  // Multi-scale Tier-2 quiet pips + canon fixes on L9 & L37.
  assert.ok(g.events.filter((e) => (e.minZoom ?? 1) > 1).length >= 20, "multi-scale Tier-2 zoom pips");
  assert.match(evById.get("sh-triannulus").note, /Goldwurm murdered his master Ambrosius/i);
  assert.ok(!/from Faerie/i.test(evById.get("sh-george-challenge").note), "L37 is not written from Faerie");

  const visits = w.books[0].routes.reduce((n, r) => n + (r.visits?.length || 0), 0);
  assert.ok(visits >= 28, `timeline route visits (${visits} >= 28)`);

  // Every actor referenced on events is declared in dynamic.actors with a real trackId
  const trackIds = new Set(g.tracks.map((t) => t.id));
  const actorIds = new Set(g.dynamic.actors.map((a) => a.id));
  for (const actor of g.dynamic.actors) {
    assert.ok(trackIds.has(actor.trackId), `actor ${actor.id} trackId ${actor.trackId} exists in tracks`);
  }
  for (const ev of g.events) {
    for (const a of ev.actors || []) {
      assert.ok(actorIds.has(a), `event ${ev.id} actor ${a} declared in dynamic.actors`);
    }
  }
});

test("new Medicine Man & River Valley map covers all major valley locales and clears land floors", () => {
  const w = byId.get("sorcerers-house-medicine-man");
  assert.equal(w.geography.chart, "land");
  assert.equal(w.geography.allEstimated, true);
  const places = Object.keys(w.places.settlements);
  for (const needle of [
    "Black House", "Riverman Inn", "Thelma Naber", "Broad St.", "271 Wilson",
    "811 Walnut", "Country Hill", "Murrey & Associates", "Star Paxton",
    "Skotos Strip", "Lakeshore Inn", "Ruinous Church", "Port Saint Jude",
  ]) {
    assert.ok(places.some((p) => p.includes(needle)), `Medicine Man map includes ${needle}`);
  }
  assert.ok(w.books[0].routes.length >= 8, "at least 8 multi-stop routes");
  assert.ok(w.passages.length >= 18, "at least 18 curved passages");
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
