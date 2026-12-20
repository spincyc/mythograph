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
const ids = ["urth", "solar-whorl", "solar-blue-green", "solar-cycle-genealogy", "solar-cycle-timeline", "solar-cycle-epistemic"];
const { worlds } = compile({ ids });
const byWorld = new Map(worlds.map(w => [w.id, w]));
const urth = byWorld.get("urth");

test("Severian reaches Stone Town as a ruin before he lives there as Apu-Punchau", () => {
  assert.match(require("../data/questions.json")["solar-cycle"], /Severian.*own history/);
  const g = byWorld.get("solar-cycle-timeline").geography;
  const { eventById } = timeline.prepare(g);
  const ritual = eventById.get("sc-stone-town");
  const returnVisit = eventById.get("sc-apu-punchau");
  assert.ok(ritual.readingOrder < returnVisit.readingOrder && ritual.t > returnVisit.t);
  assert.ok(g.links.some(l => l.from === returnVisit.id && l.to === ritual.id && l.kind === "time-loop"));
  const stops = (event, name) => urth.books.find(b => b.title === event.books[0]).routes.find(r => r.name === name).stops;
  assert.equal(stops(ritual, "Severian").at(-1), "Stone Town");
  assert.deepEqual(stops(returnVisit, "Severian as Apu-Punchau"), ["Gyoll mouth", "Stone Town", "Gyoll mouth"]);
});

test("the Citadel stays visible as smaller landmarks appear on zooming into Nessus", () => {
  const labels = layout => new Set(layout.settlements.filter(s => s.label).map(s => s.name));
  for (const style of Object.keys(urth.styles)) {
    const map = plate({ ...urth, assets: { grain: "", font: "" } }, style);
    const overview = labels(map.labelsLayout());
    const city = labels(map.labelsLayout(urth.places.regions.Nessus, 0.4, { zoomRatio: 2.5 }));
    assert.ok(overview.has("Citadel") && city.has("Citadel"), style);
    for (const name of ["House Azure", "Ultan’s library", "Hall of Justice"]) {
      assert.ok(!overview.has(name) && city.has(name), style + " " + name);
    }
  }
});

test("all six Solar Cycle sheets clear review (0/0) and depth floors with zero weak links", () => {
  assert.deepEqual(worlds.flatMap(review).filter(blocking), []);
  const dataDir = path.join(ROOT, "data");
  for (const w of worlds) {
    assert.equal(w.title, "The Solar Cycle", `${w.id} preserves exact collection title`);
    assert.deepEqual(review(w), [], `${w.id} clears all review checks (0 MUST FIX, 0 LOOK AT)`);
    const row = depth.measure(w);
    row.metrics.dirBytes = depth.directoryBytes(path.join(dataDir, w.id));
    const req = depth.floors(row.archetype, row.metrics);
    const ev = depth.evaluate(row.metrics, req);
    const integ = depth.integrity(w, row.metrics, req);
    const craft = depth.craftChecks(w);
    assert.deepEqual([...ev.failed, ...integ, ...craft], [], `${w.id} passes depth floors and craft checks`);
    assert.deepEqual(row.weak, [], `${w.id} has zero weak citations`);
  }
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
  assert.doesNotMatch(whorlText, /"Stop \d+"/, "no placeholder Stop N locators remain");
  assert.doesNotMatch(whorlText, /Sphigx’s Shrine|Sphigx's Shrine/, "Sphigx’s Shrine error stays gone");
  assert.ok(whorl.places.settlements["Scylla’s Shrine"], "Scylla’s Shrine is visible at zoom 1");
  assert.ok(
    whorl.places.settlements["Mountains That Look at Mountains"][0] > whorl.places.settlements["Viron Gate"][0] &&
    whorl.places.settlements["Mountains That Look at Mountains"][0] < whorl.places.settlements["Mainframe"][0],
    "Mountains That Look at Mountains ring Mainframe at East Pole (Return ch. 4)",
  );
  const lake = whorl.books.find(b => b.title === "Lake of the Long Sun");
  const calde = whorl.books.find(b => b.title === "Caldé of the Long Sun");
  const silkLake = lake.routes.find(r => r.name === "Patera Silk");
  assert.ok(
    silkLake.stops.indexOf("Viron Gate") < silkLake.stops.indexOf("Limna") &&
    silkLake.stops.indexOf("Limna") < silkLake.stops.indexOf("Scylla’s Shrine") &&
    silkLake.stops.indexOf("Scylla’s Shrine") < silkLake.stops.indexOf("Viron Tunnels"),
    "#177: Silk exits Viron Gate to Limna and Scylla’s Shrine before Viron Tunnels",
  );
  const bloodLake = lake.routes.find(r => r.name === "Blood");
  assert.match(bloodLake.note, /Still alive.*Caldé/i, "Blood remains alive in Lake");
  const bloodCalde = calde.routes.find(r => r.name === "Blood");
  assert.match(bloodCalde.note, /kills.*ch\. 10/i, "Blood dies in Caldé ch. 10");

  const bg = byWorld.get("solar-blue-green");
  assert.ok(bg.places.settlements["Mucor’s Rock"], "typographic curly apostrophe used for Mucor’s Rock");
  assert.equal(bg.places.settlements["Mucor's Rock"], undefined, "no straight apostrophe Mucor's Rock remains");
  for (const place of ["Qarya (Sinew’s Village)", "Land of Fires", "Beled", "Great Sewer", "Breeding Swamps", "Auk’s Colony"]) {
    assert.ok(bg.places.settlements[place], `solar-blue-green includes ${place}`);
  }
  const greenBook = bg.books.find(b => b.title === "In Green’s Jungles");
  const sleepRoute = greenBook.routes.find(r => /Sleep/i.test(r.name));
  assert.ok(sleepRoute && /no lander|without.*lander/i.test(sleepRoute.note), "#181 sleep journeys do not invent a lander");
  const returnBg = bg.books.find(b => b.title === "Return to the Whorl");
  assert.match(JSON.stringify(returnBg), /Hoof, Daisy, Hide, and Vadsig/, "Return Afterword credits Hoof, Daisy, Hide, and Vadsig");
});

test("solar-cycle-genealogy separates Wolfean transmission mechanisms, fixes male Caldé Tussah, and has zero crossings", () => {
  const gen = byWorld.get("solar-cycle-genealogy");
  const g = gen.geography;
  assert.equal(g.bands.length, 3);
  const nodeIds = new Set(g.nodes.map(n => n.id));
  for (const id of [
    "piaton", "first_severian", "maytera_rose", "maytera_mint", "maytera_marble",
    "auk", "quetzal", "fava", "smoothbone", "pig", "sphigx", "bala", "shauk_karn",
  ]) {
    assert.ok(nodeIds.has(id), `genealogy includes ${id}`);
  }
  const tussah = g.nodes.find(n => n.id === "tussah");
  assert.equal(tussah.name, "Caldé Tussah");
  assert.doesNotMatch(JSON.stringify(tussah), /Viron Donor & Mother|Viron woman|gave birth to Chenille/i, "Caldé Tussah is male, Chenille’s biological father");
  assert.match(tussah.note, /biological father of Chenille/i, "Caldé Tussah note confirms he is Chenille’s biological father");
  assert.ok(g.edges.some(e => e.from === "pas" && e.to === "patera_silk" && e.kind === "clone"));
  const theclaEdge = g.edges.find(e => e.from === "thecla" && e.to === "severian" && e.kind === "memory-transfer");
  assert.ok(theclaEdge && /Vodalus/i.test(theclaEdge.label));
  assert.ok(g.edges.some(e => e.from === "echidna" && e.to === "maytera_mint" && e.kind === "possession"));
  assert.ok(g.edges.some(e => e.from === "silkhorn" && e.to === "pig" && e.kind === "possession"));
  assert.ok(g.edges.some(e => e.from === "sinew" && e.to === "jahlee" && e.kind === "blood-imprint"));
  assert.ok(g.edges.some(e => e.from === "jahlee" && e.to === "krait" && e.kind === "parent"));
  assert.ok(!g.edges.some(e => e.from === "sinew" && e.to === "krait"), "blood-imprinting never skips Jahlee");
  assert.ok(g.dynamic.presets.some(p => p.id === "blue-green-silkhorn-panel"), "preserves deep-link preset");
  assert.ok(gen.books[0].routes.every(r => Array.isArray(r.visits) && r.visits.length === r.stops.length), "lineages.json routes have full visits");
  const geom = genealogy.prepare(g);
  assert.equal(geom.nodes.length, 52);
});

test("solar-cycle-timeline rebalances segments to zero label-wire collisions and keeps Whorl prior to Ushas", () => {
  const tl = byWorld.get("solar-cycle-timeline").geography;
  const { eventById } = timeline.prepare(tl);
  assert.equal(tl.scale.segments.length, 5);
  assert.equal(tl.scale.segments.filter(s => s.breakAfter).length, 3);
  assert.ok(tl.spans.length >= 8);
  assert.equal(tl.events.length, 58);
  for (const deepId of ["sc-tzadkiel-ship", "sc-necropolis", "sc-autarch-memoir"]) {
    assert.ok(eventById.has(deepId), `preserves comparisons.json deep-link event ${deepId}`);
  }
  assert.ok(eventById.get("sc-silk-enlighten").t < eventById.get("sc-valeria-flood").t, "Whorl precedes Ushas flood");
  assert.ok(eventById.get("sc-whorl-exodus").t < eventById.get("sc-valeria-flood").t, "Whorl Exodus precedes Ushas flood");
  const retrograde = tl.links.filter(l => l.kind === "retrograde");
  assert.ok(retrograde.length >= 3, "retrograde links mark Hierodules and Green Man");
  assert.match(eventById.get("sc-horn-pit").note, /Seawrack.*disputed/i, "#180 isolates disputed Island Pit death");
});

test("solar-cycle-epistemic fixes scribe chains, preserves presets, and all six sheets uphold Track B citations and chapter bounds", () => {
  const ep = byWorld.get("solar-cycle-epistemic");
  const g = ep.geography;
  assert.equal(g.archetype, "epistemic");
  const tier1 = g.spec.tiers.find(t => t.id === "I");
  const alzaboClaim = tier1.items.find(i => i.id === "claim-1");
  assert.ok(alzaboClaim && /Vodalus’s camp.*never House Absolute/i.test(alzaboClaim.evidence));
  const scrollClaim = tier1.items.find(i => i.id === "claim-2");
  assert.ok(scrollClaim && /Hoof.*Daisy.*Hide.*Vadsig/i.test(scrollClaim.evidence), "Claim #2 attributes Lizard edition to Hoof, Daisy, Hide & Vadsig");
  const ridingClaim = tier1.items.find(i => i.id === "claim-3");
  assert.ok(ridingClaim && /Caldé ch\. 10/i.test(ridingClaim.evidence), "Claim #3 cites Caldé ch. 10");
  const tier3 = g.spec.tiers.find(t => t.id === "III");
  const motherClaim = tier3.items.find(i => i.id === "claim-7");
  assert.ok(motherClaim && /DISPUTED/.test(motherClaim.title) && /Scylla/i.test(motherClaim.title));
  const pitClaim = tier3.items.find(i => i.id === "claim-9");
  assert.ok(pitClaim && /DISPUTED/.test(pitClaim.title) && /Pit/i.test(pitClaim.title));
  assert.doesNotMatch(JSON.stringify(g), /Maytera Rose\/Mint|Maytera Rose\/Mint\/Marble/i);
  assert.ok(g.dynamic.presets.some(p => p.id === "narrator-mask-veil"), "narrator-mask-veil deep-link preset preserved");
  for (const preset of g.dynamic.presets) {
    const geom = diagram.prepare(g, preset);
    const scene = diagram.buildScene(ep.styles.parchment, g, geom, ep, { dynamicView: preset });
    assert.equal(scene.meta.dynamicActive, true, `preset ${preset.id} activates dynamic scene`);
  }

  // Verify 100% Track B print citations (zero web/Google Books/blog URLs) and real chapter bounds across all 6 sheets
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
