const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const { blocking } = require("../tools/tasks");
const depth = require("../tools/depth");
const { plate } = require("../atlas/cartography");
const timeline = require("../atlas/render/timeline-layout");
const genealogy = require("../atlas/render/genealogy");
const diagram = require("../atlas/render/diagram");

const ROOT = path.join(__dirname, "..");
const ids = [
  "urth",
  "solar-blue-green",
  "solar-whorl",
  "solar-nessus",
  "solar-viron",
  "solar-cycle-timeline",
  "solar-cycle-genealogy",
  "solar-house-absolute",
  "solar-tzadkiel-ship",
  "solar-cycle-epistemic",
  "solar-new-sun-loops",
  "solar-whorl-pantheon",
];
const { worlds } = compile({ ids });
const byWorld = new Map(worlds.map(w => [w.id, w]));
const urth = byWorld.get("urth");

test("Severian reaches Stone Town as a ruin before he lives there as Apu-Punchau", () => {
  assert.match(require("../data/questions.json")["solar-cycle"], /Severian.*own history/);
  const g = byWorld.get("solar-cycle-timeline").geography;
  const { eventById } = timeline.prepare(g);
  const ritual = eventById.get("sc-stone-town-ruin");
  const returnVisit = eventById.get("sc-apu-punchau-reign");
  assert.ok(ritual.readingOrder < returnVisit.readingOrder && ritual.t > returnVisit.t);
  assert.ok(g.links.some(l => l.from === ritual.id && l.to === returnVisit.id && l.kind === "time-loop"));
  const stops = (event, name) => urth.books.find(b => b.title === event.books[0]).routes.find(r => r.name === name).stops;
  assert.equal(stops(ritual, "Severian").at(-1), "Stone Town");
  const codaStops = stops(returnVisit, "Severian");
  const stoneIdx = codaStops.indexOf("Stone Town");
  assert.ok(stoneIdx > 0 && codaStops[stoneIdx + 1] === "Brook Madregot", "Coda Severian walks Stone Town and returns via Brook Madregot");
});

test("the Citadel stays visible as smaller landmarks appear on zooming into Nessus", () => {
  const labels = layout => new Set(layout.settlements.filter(s => s.label).map(s => s.name));
  for (const style of Object.keys(urth.styles)) {
    const map = plate({ ...urth, assets: { grain: "", font: "" } }, style);
    const overview = labels(map.labelsLayout());
    const city = labels(map.labelsLayout(urth.places.regions["Nessus & Gyoll"], 0.4, { zoomRatio: 2.5 }));
    assert.ok(overview.has("Citadel of Nessus") && city.has("Citadel of Nessus"), style);
    for (const name of ["House Azure", "Citadel Library & Pinakotheken", "Matachin Tower"]) {
      assert.ok(!overview.has(name) && city.has(name), style + " " + name);
    }
  }
});

test("all twelve Solar Cycle sheets are standard 3, clear blocking review, depth integrity, craft, and weak links", () => {
  assert.deepEqual(worlds.flatMap(review).filter(blocking), []);
  const dataDir = path.join(ROOT, "data");
  for (const w of worlds) {
    assert.equal(w.title, "The Solar Cycle", `${w.id} preserves exact collection title`);
    assert.equal(w.geography.standard, 3, `${w.id} is standard 3`);
    assert.deepEqual(review(w).filter(blocking), [], `${w.id} clears all blocking review checks (0 MUST FIX)`);
    const row = depth.measure(w);
    row.metrics.dirBytes = depth.directoryBytes(path.join(dataDir, w.id));
    const req = depth.floors(row.archetype, row.metrics);
    const ev = depth.evaluate(row.metrics, req);
    const integ = depth.integrity(w, row.metrics, req);
    const craft = depth.craftChecks(w);
    const unloc = depth.unlocated(w);
    const { status, deficits } = depth.classify(row, "new", null, {
      failed: [...ev.failed, ...integ, ...craft, ...unloc],
      depthScore: ev.depthScore,
    });
    assert.equal(status, "pass", `${w.id} passes depth audit (${deficits.join("; ")})`);
    assert.deepEqual([...integ, ...craft, ...unloc], [], `${w.id} passes integrity, craft, and locator checks`);
    assert.deepEqual(row.weak, [], `${w.id} has zero weak citations`);
  }
});

test("geographic and urban base maps stay reference-only at rest with dynamic character paths", () => {
  for (const id of ["urth", "solar-blue-green", "solar-nessus", "solar-viron"]) {
    const w = byWorld.get(id);
    assert.equal(w.geography.chart, "land", `${id} renders as land/survey reference base map`);
    assert.equal((w.geography.vignettes || []).length, 0, `${id} keeps story vignettes off the reference base map`);
    assert.ok(w.books.flatMap(b => b.routes).length >= 10, `${id} carries dynamic character paths`);
  }
  assert.equal(byWorld.get("solar-nessus").geography.survey, true);
  assert.equal(byWorld.get("solar-viron").geography.survey, true);
});

test("Urth, Whorl, and Blue & Green uphold primary-text canon repairs and reading contracts #171–#182", () => {
  const urthText = JSON.stringify([urth.geography, urth.books]);
  assert.doesNotMatch(urthText, /treetop inn|poisonous (?:avern )?blossoms/i, "Inn of Lost Loves and avern errors stay gone");
  assert.equal(urth.geography.climate, "south", "Urth sets southern-hemisphere polarity");
  assert.ok(urth.places.settlements["Brook Madregot"], "Urth includes Brook Madregot");
  const shadow = urth.books.find(b => b.title === "The Shadow of the Torturer");
  const sevShadow = shadow.routes.find(r => r.name === "Severian");
  assert.ok(sevShadow.stops.indexOf("Botanic Gardens") < sevShadow.stops.indexOf("Inn of Lost Loves"));

  const whorl = byWorld.get("solar-whorl");
  const whorlText = JSON.stringify([whorl.geography, whorl.places, whorl.books]);
  assert.equal(whorl.geography.chart, "elevation", "solar-whorl renders as illuminated O’Neill cutaway elevation");
  assert.doesNotMatch(whorlText, /"Stop \d+"/, "no placeholder Stop N locators remain");
  assert.doesNotMatch(whorlText, /Sphigx’s Shrine|Sphigx's Shrine/, "Sphigx’s Shrine error stays gone");
  assert.ok(whorl.places.settlements["Shrine of Scylla"], "Shrine of Scylla is placed on Lake Limna");
  assert.ok(
    whorl.places.settlements["Mountains That Look at Mountains"][0] > whorl.places.settlements["Limna"][0] &&
    whorl.places.settlements["Mountains That Look at Mountains"][0] < whorl.places.settlements["Mainframe & The Pylon"][0],
    "Mountains That Look at Mountains ring Mainframe at East Pole (Return ch. 4)",
  );
  const lake = whorl.books.find(b => b.title === "Lake of the Long Sun");
  const calde = whorl.books.find(b => b.title === "Caldé of the Long Sun");
  const silkLake = lake.routes.find(r => r.name === "Patera Silk");
  assert.ok(
    silkLake.stops.indexOf("Limna") < silkLake.stops.indexOf("Shrine of Scylla") &&
    silkLake.stops.indexOf("Shrine of Scylla") < silkLake.stops.indexOf("Mainframe Tunnels"),
    "#177: Silk travels via Limna to Shrine of Scylla before descending into Mainframe Tunnels",
  );
  assert.doesNotMatch(JSON.stringify(lake), /Blood.*killed|kills Blood/i, "Blood is not killed in Lake");
  assert.match(JSON.stringify(calde), /Blood/i, "Blood’s arc concludes in Caldé");

  const bg = byWorld.get("solar-blue-green");
  assert.ok(bg.places.settlements["Mucor’s Rock"], "typographic curly apostrophe used for Mucor’s Rock");
  assert.equal(bg.places.settlements["Mucor's Rock"], undefined, "no straight apostrophe Mucor's Rock remains");
  for (const place of ["Qarya (Sinew’s Village)", "The Land of Fires", "Lizard Island", "New Viron", "Blanko", "Dorp", "Gaon", "City of the Inhumi"]) {
    assert.ok(bg.places.settlements[place], `solar-blue-green includes ${place}`);
  }
  const greenBook = bg.books.find(b => b.title === "In Green’s Jungles");
  assert.match(JSON.stringify(greenBook), /dream-travel/i, "#181 tracks Green/Urth dream-travel");
  const returnBg = bg.books.find(b => b.title === "Return to the Whorl");
  assert.match(JSON.stringify(returnBg), /Hoof.*Hide.*Daisy|Hoof.*Daisy.*Hide|Vadsig/i, "Return credits Hoof, Hide, Daisy, and Vadsig");
});

test("solar-cycle-genealogy holds 100% canonical lineage, fixes male Caldé Tussah, and has zero crossings", () => {
  const gen = byWorld.get("solar-cycle-genealogy");
  const g = gen.geography;
  assert.equal(g.bands.length, 4);
  const nodeIds = new Set(g.nodes.map(n => n.id));
  for (const id of [
    "piaton", "maytera-rose", "maytera-mint", "maytera-marble",
    "auk", "cilinia", "calde-tussah", "corporal-hammerstone",
  ]) {
    assert.ok(nodeIds.has(id), `genealogy includes ${id}`);
  }
  const tussah = g.nodes.find(n => n.id === "calde-tussah");
  assert.equal(tussah.name, "Caldé Tussah");
  assert.doesNotMatch(JSON.stringify(tussah), /Viron Donor & Mother|Viron woman|gave birth to Chenille/i, "Caldé Tussah is male, Chenille’s biological father");
  assert.match(tussah.note, /Chenille/i, "Caldé Tussah note records Chenille’s biological paternity");
  assert.ok(g.edges.some(e => e.from === "pas" && e.to === "patera-silk" && e.kind === "eugenics"));
  const theclaEdge = g.edges.find(e => e.from === "thecla" && e.to === "severian" && e.kind === "memory-transfer");
  assert.ok(theclaEdge && /alzabo/i.test(theclaEdge.label + " " + theclaEdge.note));
  // Divine possessions belong on Tier 2 solar-whorl-pantheon, keeping genealogy 100% canonical lineage.
  assert.ok(!g.edges.some(e => e.kind === "possession"), "genealogy contains zero non-lineage possession edges");
  assert.ok(g.edges.some(e => e.from === "sinew" && e.to === "jahlee" && e.kind === "blood-imprint"));
  assert.ok(g.edges.some(e => e.from === "jahlee" && e.to === "krait" && e.kind === "parent"));
  assert.ok(!g.edges.some(e => e.from === "sinew" && e.to === "krait"), "blood-imprinting never skips Jahlee");
  assert.ok(g.dynamic.presets.some(p => p.id === "blue-green-silkhorn-panel"), "preserves deep-link preset");
  assert.ok(gen.books[0].routes.every(r => Array.isArray(r.visits) && r.visits.length === r.stops.length), "lineages.json routes have full visits");
  const geom = genealogy.prepare(g);
  assert.equal(geom.nodes.length, 57);
});

test("solar-cycle-timeline keeps Whorl prior to Ushas, locates all spans, and isolates Horn’s disputed death", () => {
  const tl = byWorld.get("solar-cycle-timeline").geography;
  const { eventById } = timeline.prepare(tl);
  assert.equal(tl.scale.segments.length, 5);
  assert.equal(tl.scale.segments.filter(s => s.breakAfter).length, 3);
  assert.equal(tl.spans.length, 13);
  assert.ok(tl.spans.every(s => s.locator && Array.isArray(s.refs) && s.refs.length > 0), "every span carries locator and refs");
  assert.equal(tl.events.length, 58);
  for (const deepId of ["sc-tzadkiel-ship", "sc-necropolis", "sc-autarch-memoir"]) {
    assert.ok(eventById.has(deepId), `preserves comparisons.json deep-link event ${deepId}`);
  }
  assert.ok(eventById.get("sc-whorl-launch").t < eventById.get("sc-ushas-flood").t, "Typhon’s Whorl launch strictly precedes Ushas flood");
  assert.ok(eventById.get("sc-stone-town-ruin").t > eventById.get("sc-apu-punchau-reign").t, "Apu-Punchau reign strictly precedes Stone Town ruin in story time");
  const retrograde = tl.links.filter(l => l.kind === "retrograde");
  assert.ok(retrograde.length >= 3, "retrograde links mark backward temporal leaps");
  assert.match(eventById.get("sc-seawrack-pit").note, /disputed/i, "#180 isolates disputed Island Pit death");
});

test("elevations and Tier 2 speculative sheets carry their domain contracts", () => {
  const ha = byWorld.get("solar-house-absolute");
  assert.equal(ha.geography.chart, "elevation");
  assert.ok(Object.keys(ha.places.settlements).length >= 12);

  const ship = byWorld.get("solar-tzadkiel-ship");
  assert.equal(ship.geography.chart, "elevation");
  assert.ok(Object.keys(ship.places.settlements).length >= 15);

  const loops = byWorld.get("solar-new-sun-loops");
  assert.equal(loops.geography.chart, "timeline");
  assert.equal(loops.geography.events.length, 27);
  assert.equal(loops.geography.links.length, 9);
  assert.ok(loops.geography.dynamic.presets.some(p => p.id === "first-severian-hypothesis"));

  const pan = byWorld.get("solar-whorl-pantheon");
  const panText = JSON.stringify([pan.places, pan.books]);
  assert.equal(pan.geography.chart, "elevation");
  assert.match(panText, /Kypris.*Maytera Mint/i, "Tier 2 pantheon maps Kypris’s militant fragment in Maytera Mint");
  assert.match(panText, /Echidna.*Marble|Echidna/i, "Tier 2 pantheon maps Echidna’s Sacred Window & chem possession");
  assert.match(panText, /Scylla.*Chenille.*Oreb/i, "Tier 2 pantheon tracks Scylla through Chenille into Oreb");
});

test("solar-cycle-epistemic fixes scribe chains, preserves presets, and all twelve sheets uphold Track B citations and chapter bounds", () => {
  const ep = byWorld.get("solar-cycle-epistemic");
  const g = ep.geography;
  assert.equal(g.archetype, "board");
  const cardById = new Map(g.spec.filter(m => m.mark === "card" && m.id).map(m => [m.id, m]));
  assert.equal(cardById.size, 27);
  const alzaboCard = cardById.get("cm-alzabo-thecla");
  assert.ok(alzaboCard && /Vodalus/i.test(alzaboCard.title + " " + alzaboCard.note));
  const editorsCard = cardById.get("ms-lizard-coeditors");
  assert.ok(editorsCard && /Hoof.*Hide.*Daisy.*Vadsig/i.test(editorsCard.title + " " + editorsCard.note), "Lizard edition credits Hoof, Hide, Daisy & Vadsig");
  assert.ok(ep.books.length === 1 && ep.books[0].routes.length === 4, "board provides 4 curated step-through tours");
  assert.doesNotMatch(JSON.stringify(g), /Maytera Rose\/Mint|Maytera Rose\/Mint\/Marble/i);
  assert.ok(g.dynamic.presets.some(p => p.id === "narrator-mask-veil"), "narrator-mask-veil deep-link preset preserved");
  for (const preset of g.dynamic.presets) {
    const geom = diagram.prepare(g, preset);
    const scene = diagram.buildScene(ep.styles.parchment, g, geom, ep, { dynamicView: preset });
    assert.equal(scene.meta.dynamicActive, true, `preset ${preset.id} activates dynamic scene`);
  }

  // Verify 100% Track B print citations (zero web/Google Books/blog URLs) and real chapter bounds across all 12 sheets
  const badChapters = /Caldé\s*(?:·\s*)?(?:chs?\.?\s*)?(?:1[1-9]|1–1[1-9]|4–1[1-9])|Exodus\s*(?:·\s*)?(?:chs?\.?\s*)?(?:1[7-9]|1–1[7-9])|Ex\.\s*1[5-8]–1[7-8]|Blue\s*(?:·\s*)?(?:chs?\.?\s*)?(?:1[7-9]|2[0-9]|1–2[0-9])|Return\s*(?:·\s*)?(?:chs?\.?\s*)?(?:2[1-9]|1–2[1-9])/i;
  for (const id of ids) {
    const dir = path.join(ROOT, "data", id);
    const files = fs.readdirSync(dir, { recursive: true }).filter(f => String(f).endsWith(".json"));
    for (const rel of files) {
      const raw = fs.readFileSync(path.join(dir, String(rel)), "utf8");
      assert.doesNotMatch(raw, /https?:\/\//i, `${id}/${rel} uses 100% Track B citations (zero web URLs)`);
      assert.doesNotMatch(raw, badChapters, `${id}/${rel} has no nonexistent chapter bounds`);
    }
  }
});
