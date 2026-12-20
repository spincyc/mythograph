const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const { blocking } = require("../tools/tasks");
const depth = require("../tools/depth");
const genealogy = require("../atlas/render/genealogy");
const timeline = require("../atlas/render/timeline");
const timelineLayout = require("../atlas/render/timeline-layout");
const diagram = require("../atlas/render/diagram");
const Cartography = require("../atlas/cartography");

const ROOT = path.resolve(__dirname, "..");
const readJSON = (rel) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), "utf8"));

const ids = [
  "pirate-freedom",
  "pirate-freedom-genealogy",
  "pirate-freedom-timeline",
  "pirate-freedom-board",
];
const { worlds } = compile({ ids, reliefTier: "none" });
const worldOf = (id) => worlds.find((w) => w.id === id);

test("all four Pirate Freedom sheets compile at STAGE=live with exact collection title and Tor 2007 spellings", () => {
  assert.equal(worlds.length, 4);
  for (const id of ids) {
    const w = worldOf(id);
    assert.ok(w, `expected compiled sheet ${id}`);
    assert.equal(w.title, "Pirate Freedom");
    assert.equal(fs.readFileSync(path.join(ROOT, "data", id, "STAGE"), "utf8"), "live\n");

    const dir = path.join(ROOT, "data", id);
    for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".json"))) {
      const raw = fs.readFileSync(path.join(dir, f), "utf8");
      assert.doesNotMatch(raw, /Magdalena/, `${id}/${f}: use Tor 2007 spelling Magdelena`);
      assert.doesNotMatch(raw, /Portobelo/, `${id}/${f}: use Tor 2007 spelling Portobello`);
      assert.doesNotMatch(raw, /Río Hato/, `${id}/${f}: use Tor 2007 spelling Rio Hato`);
      assert.doesNotMatch(raw, /Guzmán/, `${id}/${f}: use Tor 2007 spelling Guzman`);
      assert.doesNotMatch(raw, /WolfeWiki\.PirateFreedom|us\.macmillan\.com|en\.wikipedia\.org|books\.google\.com/);
    }
  }
});

test("2-panel land map covers Caribbean, Spain, Magellan, Saddle Islands, Callao, and Atlantic-coast New Jersey with lush relief and canon fixes", () => {
  const pf = worldOf("pirate-freedom");
  assert.equal(pf.geography.chart, "land");
  assert.deepEqual(pf.geography.panels.x, [868]);
  assert.equal((pf.geography.structures || []).length, 0);

  // Coast polygon quality: >= 5 vertices everywhere, zero 8-vertex octagons, zero Galápagos bleed in Panel 1 SW
  assert.ok(pf.land.coast.every((ring) => ring.length >= 5), "every coast polygon has >= 5 vertices");
  assert.equal(pf.land.coast.filter((ring) => ring.length === 8).length, 0, "no 8-vertex mechanical octagons");
  const swBleed = pf.land.coast.filter((ring) => {
    const xs = ring.map((p) => p[0]);
    const ys = ring.map((p) => p[1]);
    return Math.max(...xs) < 280 && Math.min(...ys) > 680;
  });
  assert.equal(swBleed.length, 0, "Galápagos must never bleed into bottom-left of Panel 1");

  // Lush 10m terrain relief & 50+ zoom-in details
  assert.ok(pf.land.rivers.length >= 17, "retains lush river network");
  assert.ok(pf.land.ridges.length >= 18, "retains mountain ridges across both panels");
  assert.ok(pf.land.forests.length >= 11, "retains forest polygons");
  assert.ok(pf.land.lakes.length >= 3, "retains lakes");
  assert.ok(Object.keys(pf.places.details).length >= 55, "retains 55+ zoom-in details");
  assert.ok(pf.places.details["Panama City"], "Panama City kept as historical ruin detail");

  // Key 2-panel places & Atlantic-coast New Jersey
  for (const name of [
    "Havana", "Our Lady of Bethlehem", "Veracruz", "Mexico City", "Port Royal",
    "Tortuga", "Santo Domingo", "Virgin Gorda", "Pearl Islands", "Managua",
    "Puntarenas", "Portobello", "Santa Maria", "Rio Hato", "Curaçao", "Maracaibo",
    "New Jersey", "Coruña", "Strait of Magellan", "Saddle Islands", "Off Callao",
  ]) {
    assert.ok(pf.places.settlements[name], `expected settlement ${name}`);
  }
  const nj = pf.places.settlements["New Jersey"];
  assert.ok(nj[0] > 960 && nj[0] < 1040 && nj[1] > 100 && nj[1] < 240, "New Jersey stands on the Atlantic coast in Panel 2");

  // 16 routes, 106+ rich visits, and all 4 Live canon bugs fixed
  const routes = pf.books[0].routes;
  assert.equal(routes.length, 16);
  assert.ok(routes.every((r) => Array.isArray(r.visits) && r.visits.length > 0));
  const totalVisits = routes.reduce((s, r) => s + r.visits.length, 0);
  assert.ok(totalVisits >= 110, `expected >= 110 visits, got ${totalVisits}`);

  const chris = routes[0];
  assert.equal(chris.name, "Chris");
  for (const stop of ["Coruña", "Portobello", "Santa Maria", "Maracaibo", "Strait of Magellan", "Saddle Islands", "Off Callao", "Rio Hato", "Puntarenas", "Managua", "Mexico City"]) {
    assert.ok(chris.stops.includes(stop), `Chris route includes ${stop}`);
  }
  assert.ok(!chris.visits.some((v) => /Pearl Islands and Zumaya fight/i.test(v.label || "")), "fixed mislabeled Pacific visit");
  assert.match(chris.visits.find((v) => v.id === "chris/miami-flight").locator, /312/);

  const ignacio = routes[1];
  assert.equal(ignacio.name, "Brother Ignacio");
  assert.deepEqual(ignacio.stops, ["Our Lady of Bethlehem", "Havana", "Veracruz"]);
  assert.match(ignacio.visits[1].note, /chicken/i);

  const willy = routes.find((r) => r.name === "Willy (Mzwilili)");
  assert.ok(willy.stops.includes("Santa Maria"), "Willy route extends to Ch. 26 Santa Maria");
  assert.match(willy.visits.at(-1).note, /drown/i);
  assert.match(willy.visits.at(-1).locator, /251/);
});

test("genealogy is 100% people-only (38 humans), 0 crossings, 0 orphans, 100% zoom-1 edges, <420px max wire, with chris-self capsule and dynamic lenses", () => {
  const geo = worldOf("pirate-freedom-genealogy").geography;
  assert.equal(geo.nodes.length, 38);
  assert.ok(geo.nodes.every((n) => n.kind === "person"), "every node must be a real human person");
  for (const banned of [
    "Monastery", "Pearl Islands maps", "Rio Hato gold", "Guzman’s galley",
    "Magdelena", "Manuscript", "Child report", "Intended reader", "Projected Ignacio", "Second Lesage?",
  ]) {
    assert.ok(!geo.nodes.some((n) => n.name === banned), `purged inanimate/abstract card ${banned}`);
  }

  // Chris-self capsule, Estrellita/Sabina non-merge, unborn child status, and "rital" clue
  const byId = new Map(geo.nodes.map((n) => [n.id, n]));
  assert.equal(byId.get("chris").capsule, "chris-self");
  assert.equal(byId.get("ignacio").capsule, "chris-self");
  assert.equal(geo.nodes.filter((n) => n.capsule === "chris-self").length, 2);
  assert.notEqual(byId.get("estrellita").id, byId.get("sabina").id);
  assert.equal(byId.get("chris_child").status, "inferred");
  assert.match(byId.get("chris_child").note, /unborn|six weeks/i);
  assert.match(byId.get("azuka").note, /rital/i);
  assert.match(byId.get("lesage").note, /rital/i);
  assert.ok(geo.edges.some((e) => e.from === "sabina" && e.to === "estrellita" && e.certainty === "false-belief"));

  // 4 unions, 9 eras, 8 presets, 4 lenses, 20+ sources
  assert.equal(geo.unions.length, 4);
  assert.equal(geo.dynamic.eras.length, 9);
  assert.equal(geo.dynamic.presets.length, 8);
  assert.deepEqual(geo.dynamic.lenses, ["all", "blood", "political", "ontological"]);
  assert.ok(geo.sources.length >= 20, `expected >= 20 Track B sources, got ${geo.sources.length}`);

  // Layout geometry guarantees: 100% z1 edges, 0 orphans, < 420px max wire
  assert.equal(geo.edges.filter((e) => (e.minZoom ?? 1) > 1).length, 0, "100% edges visible at zoom 1");
  assert.equal(depth.genealogyOrphans(geo).length, 0, "0 orphans");
  const g = genealogy.prepare(geo);
  let maxWire = 0;
  for (const e of g.edges) {
    let len = 0;
    for (let i = 1; i < e.pts.length; i++) len += Math.hypot(e.pts[i][0] - e.pts[i - 1][0], e.pts[i][1] - e.pts[i - 1][1]);
    if (len > maxWire) maxWire = len;
  }
  assert.ok(maxWire < 420, `expected max wire < 420 px, got ${Math.round(maxWire)} px`);
});

test("dual-era cycle timeline preserves pf-gate-slip, open return loop, top/bottom highways, Ignacio 1670s path, and Tier-2 pips", () => {
  const tl = worldOf("pirate-freedom-timeline");
  const { geography } = tl;
  assert.equal(geography.archetype, "cycle");
  assert.equal(Boolean(geography.cycle.closedLoop), false);
  assert.equal(geography.cycle.loops[0].closed, false);
  assert.equal(geography.scale.segments.length, 2);
  assert.equal(geography.eras.length, 3);
  assert.equal(geography.spans.length, 8);

  const geom = timeline.prepare(geography);
  assert.ok(Boolean(geom.channels.top) && Boolean(geom.channels.bottom), "both top and bottom jump highways active");

  // Strict X(t) monotonicity across the 340-year break (platform.test.js invariant)
  const gPrep = timelineLayout.prepare(geography);
  let inversions = 0;
  for (let i = 0; i < gPrep.events.length; i++) {
    const a = gPrep.events[i];
    if (a.t === undefined || a.prologue) continue;
    for (let j = i + 1; j < gPrep.events.length; j++) {
      const b = gPrep.events[j];
      if (b.t === undefined || b.prologue) continue;
      if (a.t < b.t - 0.1 && a.at[0] > b.at[0] + 0.5) inversions++;
      if (b.t < a.t - 0.1 && b.at[0] > a.at[0] + 0.5) inversions++;
    }
  }
  assert.equal(inversions, 0, "X(t) must be strictly monotonic across both timeline segments");

  const byId = new Map(geography.events.map((e) => [e.id, e]));
  assert.ok(byId.get("pf-gate-slip"), "preserves pf-gate-slip referenced by data/comparisons.json");
  assert.ok(byId.get("pf-summers-recall"), "includes Ch. 1 summers memory check");
  assert.ok(byId.get("pf-ignacio-chicken"), "includes Brother Ignacio 1670s Havana chicken stop");
  assert.ok(byId.get("pf-ignacio-work"), "includes Brother Ignacio 1670s Veracruz passage");
  assert.ok(byId.get("pf-magellan-callao"), "renamed pf-cape-horn to pf-magellan-callao");
  assert.equal(byId.get("pf-cape-horn"), undefined, "stale pf-cape-horn ID removed");
  assert.equal(byId.get("pf-burt-hoard").name, "Burt killed · maps passed");
  assert.equal(byId.get("pf-valentin-dead").track, "colonial-sea", "Valentin cave sits on Colonial sea track");
  assert.ok(
    byId.get("pf-tortuga-ogeron").t < byId.get("pf-valentin-dead").t &&
      byId.get("pf-valentin-dead").t < byId.get("pf-portobello").t,
    "Ch. 21 Valentin cave sits after d'Ogeron and before Portobello",
  );
  assert.match(byId.get("pf-priest-miami").note, /Miami/);
  assert.match(byId.get("pf-ignacio-plan").note, /unnarrated/);

  const tier2 = geography.events.filter((e) => (e.minZoom ?? 1) > 1);
  assert.ok(geography.events.length >= 46, `expected >= 46 events, got ${geography.events.length}`);
  assert.ok(tier2.length >= 18, `expected >= 18 Tier-2 pips, got ${tier2.length}`);

  const routes = tl.books[0].routes;
  assert.equal(routes.length, 7);
  const totalVisits = routes.reduce((s, r) => s + (r.visits?.length || 0), 0);
  assert.ok(totalVisits >= 90, `expected >= 90 distinct timeline visits, got ${totalVisits}`);
});

test("new pirate-freedom-board renders Ships, Masks & Seams on the exact 115,170-word axis with >=60 marks and >=24 KiB depth", () => {
  const bd = worldOf("pirate-freedom-board");
  const { geography } = bd;
  assert.equal(geography.chart, "diagram");
  assert.equal(geography.archetype, "board");
  assert.ok(geography.spec.length >= 60, `expected >= 60 board marks, got ${geography.spec.length}`);
  assert.ok(geography.sources.length >= 12, `expected >= 12 Track B citations, got ${geography.sources.length}`);

  const axis = geography.spec.find((m) => m.mark === "axis");
  assert.ok(axis, "expected proportional chapter axis");
  assert.deepEqual(axis.range, [0, 115170]);

  const idsOnBoard = new Set(geography.spec.map((m) => m.id).filter(Boolean));
  for (const id of [
    "seam-summers", "seam-rital", "seam-michet", "seam-pantry", "seam-keel",
    "seam-cos", "seam-ignacio", "seam-open",
    "clue-watch", "clue-height", "clue-face", "clue-chicken", "clue-father", "clue-goombah",
  ]) {
    assert.ok(idsOnBoard.has(id), `expected board mark ${id}`);
  }
  const bytes = depth.directoryBytes(path.join(ROOT, "data", "pirate-freedom-board"));
  assert.ok(bytes >= 24 * 1024, `expected >= 24 KiB board dirBytes, got ${bytes}`);

  // Dynamic lenses & presets matching dynamic-visual-forms.test.js invariants
  assert.ok(geography.dynamic && Array.isArray(geography.dynamic.lenses) && geography.dynamic.lenses.length >= 4);
  assert.ok(Array.isArray(geography.dynamic.presets) && geography.dynamic.presets.length >= 4);
  assert.equal(diagram.dynamicViewKey(geography, null), "");
  assert.equal(diagram.dynamicViewKey(geography, { playhead: { norm: 0.5 } }), "");
  const controls = diagram.describeControls(geography);
  assert.ok(controls.presets.length >= 4 && !JSON.stringify(controls).includes('"undefined"'));
  for (const preset of geography.dynamic.presets) {
    const geom = diagram.prepare(geography, preset);
    const scene = diagram.buildScene(bd.styles.parchment, geography, geom, bd, { dynamicView: preset });
    assert.equal(scene.meta.dynamicActive, true, `preset ${preset.id} must activate dynamic scene`);
    const plate = Cartography.plate({ ...bd, assets: { font: "", grain: "" } }, "parchment", { dynamicView: preset });
    assert.ok(plate.ground && !plate.ground.includes("NaN") && !plate.ground.includes("undefined"), `preset ${preset.id} SVG clean`);
  }
});

test("all four Pirate Freedom sheets pass review (0 MUST / 0 LOOK) and depth.js floors (atOrAboveP25, 0 weak)", () => {
  const ref = readJSON("research/depth-reference.json");
  const limits = depth.thresholds(ref.sheets);
  for (const w of worlds) {
    assert.deepEqual(review(w), [], `expected 0 review findings for ${w.id}`);
    const row = depth.measure(w, depth.directoryBytes(path.join(ROOT, "data", w.id)));
    const req = depth.floors(row.archetype, row.metrics);
    const res = depth.evaluate(row.metrics, req);
    res.failed.push(...depth.integrity(w, row.metrics, req));
    res.failed.push(...depth.craftChecks(w));
    const cls = depth.classify(row, "new", limits[row.chart], res);
    assert.equal(cls.status, "pass", `${w.id} depth status: ${cls.deficits.join(", ")}`);
    assert.equal(cls.band, "atOrAboveP25", `${w.id} depth band`);
    assert.deepEqual(row.weak, [], `${w.id} weak citations`);
    assert.deepEqual(cls.deficits, [], `${w.id} deficits`);
  }
  assert.deepEqual(worlds.flatMap(review).filter(blocking), []);
});
