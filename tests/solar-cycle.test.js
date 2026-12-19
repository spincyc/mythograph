const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const { blocking } = require("../tools/tasks");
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
  assert.deepEqual(stops(returnVisit, "Severian as Apu-Punchau"), ["Stone Town"]);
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

test("all Solar Cycle sheets clear the required and severe visual checks", () => {
  assert.deepEqual(worlds.flatMap(review).filter(blocking), []);
});

test("Urth, Whorl, and Blue & Green uphold canon repairs and reading contracts #171–#182", () => {
  const urthText = JSON.stringify([urth.geography, urth.books]);
  assert.doesNotMatch(urthText, /treetop inn|poisonous (?:avern )?blossoms/i, "Inn of Lost Loves and avern errors stay gone");
  const shadow = urth.books.find(b => b.title === "The Shadow of the Torturer");
  const sevShadow = shadow.routes.find(r => r.name === "Severian");
  assert.ok(sevShadow.stops.indexOf("Botanic Gardens") < sevShadow.stops.indexOf("Inn of Lost Loves"));

  const whorl = byWorld.get("solar-whorl");
  const whorlText = JSON.stringify([whorl.geography, whorl.books]);
  assert.doesNotMatch(whorlText, /"Stop \d+"/, "no placeholder Stop N locators remain");
  const lake = whorl.books.find(b => b.title === "Lake of the Long Sun");
  const calde = whorl.books.find(b => b.title === "Caldé of the Long Sun");
  const silkLake = lake.routes.find(r => r.name === "Patera Silk");
  assert.ok(
    silkLake.stops.indexOf("Viron Gate") < silkLake.stops.indexOf("Limna") &&
    silkLake.stops.indexOf("Limna") < silkLake.stops.indexOf("Sphigx’s Shrine") &&
    silkLake.stops.indexOf("Sphigx’s Shrine") < silkLake.stops.indexOf("Viron Tunnels"),
    "#177: Silk exits Viron Gate to Limna and Sphigx's Shrine before Viron Tunnels",
  );
  const bloodLake = lake.routes.find(r => r.name === "Blood");
  assert.match(bloodLake.note, /Still alive.*Caldé/i, "Blood remains alive in Lake");
  const bloodCalde = calde.routes.find(r => r.name === "Blood");
  assert.match(bloodCalde.note, /kills|killed|slain|death/i, "Blood dies in Caldé");
  assert.equal(review(whorl).length, 0, "solar-whorl clears all review checks (0/0)");

  const bg = byWorld.get("solar-blue-green");
  assert.ok(bg.places.settlements["Mucor's Rock"], "ASCII apostrophe pin preserved for Mucor's Rock");
  const greenBook = bg.books.find(b => b.title === "In Green’s Jungles");
  const sleepRoute = greenBook.routes.find(r => /Sleep/i.test(r.name));
  assert.ok(sleepRoute && /no lander|without.*lander/i.test(sleepRoute.note), "#181 sleep journeys do not invent a lander");
});

test("solar-cycle-genealogy separates six Wolfean transmission mechanisms with zero crossings", () => {
  const gen = byWorld.get("solar-cycle-genealogy");
  const g = gen.geography;
  assert.equal(g.bands.length, 3);
  const nodeIds = new Set(g.nodes.map(n => n.id));
  for (const id of ["piaton", "first_severian", "maytera_rose", "maytera_mint", "maytera_marble", "auk", "quetzal", "fava"]) {
    assert.ok(nodeIds.has(id), `genealogy includes ${id}`);
  }
  assert.ok(g.edges.some(e => e.from === "pas" && e.to === "patera_silk" && e.kind === "clone"));
  const theclaEdge = g.edges.find(e => e.from === "thecla" && e.to === "severian" && e.kind === "memory-transfer");
  assert.ok(theclaEdge && /Vodalus/i.test(theclaEdge.label));
  assert.ok(g.edges.some(e => e.from === "echidna" && e.to === "maytera_mint" && e.kind === "possession"));
  assert.ok(g.edges.some(e => e.from === "sinew" && e.to === "jahlee" && e.kind === "blood-imprint"));
  assert.ok(g.edges.some(e => e.from === "jahlee" && e.to === "krait" && e.kind === "parent"));
  assert.ok(!g.edges.some(e => e.from === "sinew" && e.to === "krait"), "blood-imprinting never skips Jahlee");
  assert.equal(review(gen).length, 0, "solar-cycle-genealogy has 0 crossings and 0 review findings");
  const geom = genealogy.prepare(g);
  assert.equal(geom.nodes.length, 47);
});

test("solar-cycle-timeline places the Whorl prior to Ushas and models retrograde links", () => {
  const tl = byWorld.get("solar-cycle-timeline").geography;
  const { eventById } = timeline.prepare(tl);
  assert.equal(tl.scale.segments.length, 4);
  assert.equal(tl.scale.segments.filter(s => s.breakAfter).length, 3);
  assert.equal(tl.spans.length, 4);
  assert.ok(eventById.get("sc-silk-enlighten").t < eventById.get("sc-valeria-flood").t, "Whorl precedes Ushas flood");
  assert.ok(eventById.get("sc-whorl-exodus").t < eventById.get("sc-valeria-flood").t, "Whorl Exodus precedes Ushas flood");
  const retrograde = tl.links.filter(l => l.kind === "retrograde");
  assert.ok(retrograde.length >= 3, "retrograde links mark Hierodules and Green Man");
  assert.match(eventById.get("sc-horn-pit").note, /Seawrack.*disputed/i, "#180 isolates disputed Island Pit death");
  assert.equal(review(byWorld.get("solar-cycle-timeline")).length, 0, "solar-cycle-timeline clears all review checks across presets (0/0)");
});

test("solar-cycle-epistemic renders nested consciousness containment and 3-tier confidence table with active presets", () => {
  const ep = byWorld.get("solar-cycle-epistemic");
  const g = ep.geography;
  assert.equal(g.archetype, "epistemic");
  assert.equal(review(ep).length, 0, "solar-cycle-epistemic clears all review checks (0/0)");
  const tier3 = g.spec.tiers.find(t => t.id === "III");
  const motherClaim = tier3.items.find(i => i.id === "claim-7");
  assert.ok(motherClaim && /DISPUTED/.test(motherClaim.title) && /Scylla/i.test(motherClaim.title), "Blue's Mother = Scylla stays explicitly disputed in Tier III");
  const pitClaim = tier3.items.find(i => i.id === "claim-9");
  assert.ok(pitClaim && /DISPUTED/.test(pitClaim.title) && /Pit/i.test(pitClaim.title), "Horn's Island Pit death stays explicitly disputed in Tier III");
  assert.doesNotMatch(JSON.stringify(g), /Maytera Rose\/Mint|Maytera Rose\/Mint\/Marble/i);
  const alzaboClaim = g.spec.tiers.find(t => t.id === "I").items.find(i => i.id === "claim-1");
  assert.ok(alzaboClaim && /Vodalus’s camp.*never House Absolute/i.test(alzaboClaim.evidence), "Thecla alzabo meal fixed to Vodalus's camp");
  assert.ok(g.dynamic.presets.some(p => p.id === "narrator-mask-veil"), "narrator-mask-veil deep-link preset preserved");
  for (const preset of g.dynamic.presets) {
    const geom = diagram.prepare(g, preset);
    const scene = diagram.buildScene(ep.styles.parchment, g, geom, ep, { dynamicView: preset });
    assert.equal(scene.meta.dynamicActive, true, `preset ${preset.id} activates dynamic scene`);
  }
  // Verify zero bare Macmillan catalog URLs remain on any Solar Cycle sheet
  for (const id of ids) {
    const raw = fs.readFileSync(path.join(ROOT, "data", id, "geography.json"), "utf8");
    assert.doesNotMatch(raw, /https:\/\/us\.macmillan\.com\//, `${id} has no bare Macmillan product URLs`);
  }
});
