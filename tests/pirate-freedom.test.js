const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const { loadSourceGroup, sheetIdOf } = require("../tools/kit/source");
const depth = require("../tools/depth");

const ROOT = path.resolve(__dirname, "..");
const readJSON = (rel) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), "utf8"));

const facts = loadSourceGroup("pirate-freedom");
const ids = facts.manifest.sheets.map(sheetIdOf);
const { worlds } = compile({ ids });
const worldOf = (id) => worlds.find((w) => w.id === id);
const routesOf = (id) => worldOf(id).books[0].routes;
const routeOf = (id, name) => routesOf(id).find((r) => r.name === name);
const visitOf = (id, visit) => routesOf(id).flatMap((r) => r.visits).find((v) => v.id === visit);
const thread = (id) => facts.byId.epistemic_threads.get(id);
const tie = (from, to) => facts.entities.relationships.find((r) => r.from_id === from && r.to_id === to);

test("the priest plans to return as Ignacio, but his account ends on the flight to Miami", () => {
  const { geography } = worldOf("pirate-freedom-timeline");
  assert.equal(geography.archetype, "chronicle");
  for (const loop of geography.cycle.loops) assert.equal(loop.closed, false, `${loop.id} stays open`);

  const byId = new Map(geography.events.map((e) => [e.id, e]));
  const inOrder = [...geography.events].sort((a, b) => a.t - b.t);
  assert.deepEqual(inOrder.slice(-2).map((e) => e.id), ["pf-priest-miami", "pf-ignacio-plan"], "nothing is told after the plan");
  assert.match(byId.get("pf-priest-miami").note, /Miami/);
  assert.match(byId.get("pf-ignacio-plan").note, /^Chris plans/);
  for (const id of ["pf-priest-miami", "pf-ignacio-plan"]) assert.match(byId.get(id).locator, /p\. 312/);

  // The way back into the past is his plan: whatever leads out of it is an inference.
  const outOfPlan = geography.links.filter((l) => l.from === "pf-ignacio-plan");
  assert.ok(outOfPlan.length >= 2);
  for (const l of outOfPlan) assert.equal(l.certainty, "inferred", l.label);
  assert.equal(tie("chris", "ignacio").certainty, "inferred");
  const form = (id, name) => facts.byId.entities.get(id).forms.find((f) => f.name === name);
  assert.equal(form("ignacio", "An older Chris").certainty, "inferred");
  assert.equal(form("chris", "The lay brother to come").certainty, "inferred");
  assert.equal(readJSON("data/collection.json").aliases["pirate-freedom-forks"], "pirate-freedom-timeline");
});

test("the timeline shows the events its sources choose, in the order in which Chris lives them", () => {
  const w = worldOf("pirate-freedom-timeline");
  const { geography } = w;
  assert.deepEqual(new Set(geography.events.map((e) => e.id)), new Set(facts.sheets[w.id].scope.event_ids));
  for (const e of geography.events) {
    const fact = facts.byId.events.get(e.id);
    assert.equal(e.locator, fact.locator, e.id);
    const scene = facts.byId.scenes.get(fact.scene_id);
    if (scene.unit.startsWith("ch")) assert.equal(e.chapter, "Ch. " + Number(scene.unit.slice(2)), e.id);
  }
  const lived = [...geography.events].sort((a, b) => a.t - b.t).map((e) => facts.byId.events.get(e.id).story_order);
  assert.deepEqual(lived, [...lived].sort((a, b) => a - b));
  // The priest writes in our time, and his evening with the visitor is the first page of the book.
  const told = [...geography.events].sort((a, b) => a.readingOrder - b.readingOrder);
  assert.equal(told[0].id, "pf-preface");
  assert.ok(told[0].t > geography.events.find((e) => e.id === "pf-gulf-return").t);

  const names = new Set(geography.events.map((e) => e.name));
  for (const r of w.books[0].routes) for (const stop of r.stops) assert.ok(names.has(stop), `${r.name}: ${stop}`);
});

test("the five eras count scenes, and the seizure at sea precedes the ambush", () => {
  const { events, links, eras } = worldOf("pirate-freedom-timeline").geography;
  assert.equal(eras.length, 5);
  assert.deepEqual(events.map(e => e.t).sort((a, b) => a - b), Array.from({ length: 132 }, (_, i) => i + 1));
  const escape = events.find(e => e.id === "pf-novia-overboard");
  const ambush = events.find(e => e.id === "pf-rio-hato");
  assert.ok(escape.t < ambush.t && escape.readingOrder > ambush.readingOrder);
  const lesage = facts.byId.itineraries.get("pirate-freedom/lesage");
  assert.deepEqual(lesage.visits.slice(-2).map(v => v.id), ["lesage/ships", "lesage/rio-hato"]);
  const echo = links.find(l => l.from === "pf-broken-parley" && l.to === "pf-portobello");
  assert.match(echo.locator, /Ch. 9, .*Ch. 26,/);
});

test("the chart, chronicle, ship and company reveal new detail at each scale and with each layer", () => {
  const checkPlateDepth = require("./plate-depth");
  for (const w of worlds) checkPlateDepth(w, facts.sheets[w.id]);
});

test("the map follows Chris from the gate to the altar and to the plane, by real ports", () => {
  const pf = worldOf("pirate-freedom");
  assert.equal(pf.geography.chart, "land");
  // An island larger than a dot, with one distance from its middle all round, is a stamp and no coast.
  const stamped = (ring) => {
    const mid = [0, 1].map((k) => ring.reduce((sum, p) => sum + p[k], 0) / ring.length);
    const reach = ring.map(([x, y]) => Math.hypot(x - mid[0], y - mid[1]));
    return Math.max(...reach) > 6 && Math.max(...reach) < Math.min(...reach) * 1.2;
  };
  assert.deepEqual(pf.land.coast.filter(stamped), [], "every island has a coast of its own");

  // Real places keep their bearings.
  const at = (name) => pf.places.settlements[name];
  assert.ok(at("Havana")[1] < at("Port Royal")[1], "Havana lies north of Jamaica");
  // The glossary fixes the coast. More than one Long Bay lies on it.
  const bay = facts.byId.places.get("long-bay");
  assert.ok(bay.estimated && bay.real_geo.lat < 18);
  const [west, south] = pf.places.estimates["Long Bay"];
  assert.ok(west < at("Port Royal")[0] && south > at("Port Royal")[1], "the possible anchorage off Gut River");
  assert.ok(at("Veracruz")[0] < at("Havana")[0] && at("Havana")[0] < at("Tortuga")[0]);
  assert.ok(at("Maracaibo")[0] > at("Portobello")[0] && at("Curaçao")[0] > at("Maracaibo")[0]);
  // His Pearl Islands are the ones off Nicaragua, as the glossary says, not those in the Gulf of Panama.
  assert.ok(facts.byId.places.get("pearl-islands").real_geo.lat > 11);
  assert.ok(at("Pearl Islands")[0] < at("Portobello")[0] && at("Pearl Islands")[1] < at("Portobello")[1]);
  // The cave and the monastery have no exact place in the book.
  for (const name of ["Valentin’s cave", "Our Lady of Bethlehem"]) assert.ok(pf.places.estimates[name], `${name} is an estimate`);
  assert.equal(pf.places.settlements["Valentin’s cave"], undefined);

  // After a night on the mountain, the meeting with Valentin is inland.
  const [beachX, beachY] = pf.places.estimates["Where Chris is marooned"];
  const forest = visitOf(pf.id, "chris/valentin-forest").place;
  assert.equal(forest, facts.byId.places.get("valentin-forest").name);
  const [forestX, forestY] = pf.places.estimates[forest];
  assert.ok(forestX > beachX && forestY > beachY, "Chris walks southeast");

  const routes = pf.books[0].routes;
  const chris = routes[0];
  assert.equal(chris.name, "Chris", "the map leads with Chris");
  assert.equal(chris.major, true);
  assert.equal(chris.stops[0], "Havana");
  assert.ok(chris.stops.includes("Curaçao"), "the agreed rendezvous");
  assert.equal(chris.stops.at(-1), "Plane to Miami");
  assert.match(chris.visits.at(-1).locator, /p\. 312/);
  for (const stop of ["Veracruz", "Coruña", "Port Royal", "Tortuga", "San Domingo", "Cow Island", "Gulf of Saint Blaise", "Portobello",
    "Santa Maria", "Maracaibo", "Strait of Magellan", "Río Hato", "Puntarenas", "Managua", "Mexico City"]) {
    assert.ok(chris.stops.includes(stop), `Chris comes to ${stop}`);
  }
  // Every journey but the tour of true history has one traveller, and every stop is where the sources put
  // the visit. Only a ship can take its position from somewhere else in the scene.
  function around(id) {
    const out = [];
    for (let p = facts.byId.places.get(id); p; p = facts.byId.places.get(p.within_id)) out.push(p);
    return out;
  }
  const history = routes.filter((r) => !r.entity_id && !r.members?.length);
  assert.deepEqual(history.map((r) => r.name), ["What really happened here"]);
  assert.deepEqual(routes.filter((r) => r.members?.length).map((r) => r.name), ["Chris & His Shipmates"]);
  for (const v of history[0].visits) assert.ok(v.note && v.locator, v.label);
  for (const r of routes.filter((x) => x.entity_id)) {
    const journey = facts.itineraries.itineraries.find((i) => i.traveler_ids.length === 1 && i.traveler_ids[0] === r.entity_id);
    assert.ok(journey, `${r.name} is the journey of one person`);
    const told = new Map(journey.visits.map((v) => [v.id, v]));
    r.visits.forEach((v, i) => {
      const fact = told.get(v.id);
      assert.ok(fact, `${r.name}: ${v.id} is told`);
      if (fact.id === "chris/miami-flight") {
        assert.equal(fact.place_id, "miami-plane");
        assert.equal(r.stops[i], "Plane to Miami");
        assert.match(v.label, /plane to Miami/);
        assert.ok(pf.places.estimates["Plane to Miami"], "the airborne stop is estimated");
        assert.ok(pf.passages.some(p => p.to === "Plane to Miami" && p.break), "the flight has no invented course");
        return;
      }
      const here = around(fact.place_id);
      if (here.some(p => p.kind === "ship")) {
        here.push(...facts.byId.scenes.get(fact.scene_id).place_ids.flatMap(around));
      }
      assert.ok(here.some(p => p.name === r.stops[i]), `${r.name}: ${v.id} happens at ${r.stops[i]}`);
    });
  }
});

test("Chris walks in from the shore, then sails out with Hoodahs", () => {
  const { distToSegSqVal } = require("../atlas/render/base");
  const pf = worldOf("pirate-freedom");
  const chris = routeOf(pf.id, "Chris");
  const landing = chris.visits.findIndex(v => v.id === "chris/gulf-by-night");
  const shore = "The muddy shore", gulf = "Gulf of Venezuela";
  assert.deepEqual(chris.stops.slice(landing, landing + 4), [shore, "Maracaibo", gulf, "Gibraltar"]);
  for (const name of [shore, "Gibraltar"]) {
    const [x, y] = pf.places.estimates[name];
    assert.ok(pf.land.coast.some(ring => ring.some((p, i) => {
      const q = ring[(i + 1) % ring.length];
      return distToSegSqVal(x, y, p[0], p[1], q[0], q[1]) < 0.1 ** 2;
    })), name + " lies at the water’s edge");
  }
  const [x, y] = pf.places.estimates[shore], [a, b] = pf.places.settlements.Maracaibo;
  assert.ok(Math.hypot(x - a, y - b) < 10, "Chris can see the city lights");
  const leg = (from, to) => pf.passages.find(p => p.from === from && p.to === to);
  assert.ok(leg(chris.stops[landing - 1], shore).break);
  assert.equal(leg(shore, "Maracaibo").mode, "land");
  assert.equal(leg("Maracaibo", gulf).mode, "sea");
  assert.equal(leg("Gibraltar", gulf).mode, "sea");
  assert.equal(leg(chris.stops[landing + 4], "Gibraltar").mode, "sea");
});

test("Port Royal to Morant Point stays strictly offshore along southeastern Jamaica", () => {
  const pf = worldOf("pirate-freedom");
  const leg = pf.passages.find(p => p.from === "Port Royal" && p.to === "Morant Point");
  assert.ok(leg && leg.mode === "sea" && !leg.break);
  const pts = [pf.places.settlements["Port Royal"], ...(leg.via || []), pf.places.settlements["Morant Point"]];
  for (const [x] of pts) assert.ok(x < 890, `waypoint x=${x} stays west of 890`);
  let total = 0;
  for (let i = 1; i < pts.length; i++) total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  assert.ok(total < 40, `Port Royal to Morant Point length ${total.toFixed(1)} < 40`);
});

test("Burt and Novia return to Portobello from Santa Maria, and Chris lands at Spanish Town by sea", () => {
  const pf = worldOf("pirate-freedom");
  for (const who of ["Capt. Burt", "Novia"]) {
    const stops = routeOf(pf.id, who).stops;
    const sm = stops.indexOf("Santa Maria");
    assert.ok(sm >= 0, `${who} visits Santa Maria`);
    assert.equal(stops[sm + 1], "Portobello", `${who} returns to Portobello after Santa Maria`);
    assert.equal(stops[sm + 2], "Gulf of Saint Blaise", `${who} sails from Portobello to Gulf of Saint Blaise`);
  }
  assert.equal(
    pf.passages.find(p => p.from === "Santa Maria" && p.to === "Gulf of Saint Blaise"),
    undefined,
    "no direct Santa Maria -> Gulf of Saint Blaise passage exists",
  );
  const chris = routeOf(pf.id, "Chris").stops;
  const fvi = chris.indexOf("Fat Virgin Island");
  assert.ok(fvi >= 0, "Chris visits Fat Virgin Island");
  assert.equal(chris[fvi + 1], "Spanish Town (Virgin Gorda)", "Chris lands at Spanish Town before the farm");
  assert.equal(chris[fvi + 2], "Vanderhorst’s farm", "Chris then goes to Vanderhorst’s farm");
  const vgSea = pf.passages.find(p => p.from === "Fat Virgin Island" && p.to === "Spanish Town (Virgin Gorda)");
  assert.ok(vgSea && vgSea.mode === "sea" && !vgSea.break, "Fat Virgin Island -> Spanish Town is a sea passage");
  const pbSea = pf.passages.find(p => p.from === "Portobello" && p.to === "Gulf of Saint Blaise");
  assert.ok(pbSea && pbSea.mode === "sea" && pbSea.directed && !pbSea.break, "Portobello -> Gulf of Saint Blaise is a directed sea passage");
  const pip = (pt, poly) => {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i], [xj, yj] = poly[j];
      if (((yi > pt[1]) !== (yj > pt[1])) && (pt[0] < (xj - xi) * (pt[1] - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  };
  const seaPts = [pf.places.settlements.Portobello, ...(pbSea.via || []), pf.places.settlements["Gulf of Saint Blaise"]];
  for (let i = 1; i < seaPts.length; i++) {
    const a = seaPts[i - 1], b = seaPts[i], len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(2, Math.ceil(len / 0.5));
    for (let k = 1; k < n; k++) {
      const t = k / n;
      if (i === 1 && t * len < 1.5) continue;
      if (i === seaPts.length - 1 && (1 - t) * len < 1.5) continue;
      const pt = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      assert.equal(pf.land.coast.some(ring => pip(pt, ring)), false, `Portobello -> Gulf of Saint Blaise stays offshore at ${pt.map(v => v.toFixed(1))}`);
    }
  }
});

test("the chart distinguishes a rendezvous and a destination from confirmed arrivals", () => {
  const pf = worldOf("pirate-freedom");
  const lettering = pf.geography.engraving.map(row => row.text).join(" ");
  assert.doesNotMatch(lettering, /Proposed rendezvous|Still in flight/, "journey qualifiers stay off the resting base");
  const byId = Object.fromEntries(pf.geography.overlays.map(o => [o.id, o]));
  for (const [id, want] of [["fleet-rendezvous", /Proposed rendezvous/], ["chriss-passages", /Still in flight/]]) {
    assert.equal(byId[id].defaultOn, false, `${id} is off at rest`);
    assert.match(byId[id].lines.map(l => l.label).join(" "), want);
  }
  assert.deepEqual(routeOf(pf.id, "Chris").layer_ids, ["chriss-passages", "fleet-rendezvous"]);
  assert.deepEqual(routeOf(pf.id, "Capt. Burt").layer_ids, ["fleet-rendezvous"]);
  const calls = pf.passages.filter(p => [p.from, p.to].includes("Curaçao"));
  assert.ok(calls.length && calls.every(p => p.break && !p.via), "no invented tracks to or from Curaçao");
  assert.equal(facts.byId.places.get("curacao").visited_in_text, false);
  assert.equal(routeOf(pf.id, "Chris").visits.find(v => v.id === "chris/curacao").certainty, "inferred");
  assert.equal(routeOf(pf.id, "Capt. Burt").visits.find(v => v.id === "burt/curacao").certainty, "inferred");
});

test("Valentin is found dead between Tortuga and Portobello, and Ignacio was never there", () => {
  const { stops, visits } = routeOf("pirate-freedom", "Chris");
  const found = visits.findIndex((v) => v.id === "chris/valentin-cave-2");
  assert.equal(stops[found], "Valentin’s cave");
  assert.ok(stops.slice(0, found).includes("Tortuga"));
  assert.ok(stops.indexOf("Portobello") > found);
  assert.match(visits[found].note, /empty musket/);

  assert.deepEqual(routeOf("pirate-freedom", "Brother Ignacio").stops, ["Our Lady of Bethlehem", "Havana", "Veracruz"]);

  // Who fired is never told, and the archival thread stays disputed in structures.json.
  assert.equal(thread("th-valentin-cave-forensics").certainty, "disputed");
  assert.match(thread("th-valentin-cave-forensics").textual_evidence, /musket/i);
});

test("speculative riddle threads remain archival in structures.json while pirate-freedom-board is retired", () => {
  assert.equal(fs.readFileSync(path.join(ROOT, "data/pirate-freedom-board/STAGE"), "utf8").trim(), "off");
  assert.equal(facts.sheets["pirate-freedom-board"], undefined, "retired board has no active sheet view");
  for (const id of ["th-valentin-cave-forensics", "th-who-told-the-spaniards"]) {
    assert.equal(thread(id).certainty, "disputed", `${id} stays disputed in structures.json`);
  }
  assert.equal(thread("th-why-ignacio-wept").certainty, "inferred");
  for (const id of ["th-our-child", "rd-how-does-he-cross-the-ages", "th-two-lesages"]) {
    assert.ok(thread(id), `${id} remains archived in structures.json`);
  }
  assert.notEqual(tie("lesage-the-hunter", "lesage").certainty, "canonical");
  for (const id of ids) {
    const scope = facts.sheets[id].scope || {};
    assert.equal(scope.epistemic_thread_ids, undefined, `${id} scopes no epistemic_thread_ids`);
    assert.equal(scope.hypothesis_ids, undefined, `${id} scopes no hypothesis_ids`);
  }
});

test("the ship’s company gives a death only to those whom the book lets die", () => {
  const { scope, tours } = facts.sheets["pirate-freedom-genealogy"];
  const people = (name) => {
    const { stops } = tours.find((t) => t.name === name);
    assert.deepEqual(routeOf("pirate-freedom-genealogy", name).visits.map((v) => v.id), stops.map((s) => s.id), name);
    return stops.map((s) => s.entity_id);
  };
  const joined = ["From the New Ark", "Aboard the Magdelena and the Rosa", "From the white ship to the Pacific"].flatMap(people);
  assert.equal(new Set(joined).size, joined.length, "nobody joins twice");
  const dead = people("How seven of them die"), silent = people("Where the book falls silent"), safe = people("Who reaches Veracruz");
  assert.deepEqual([...new Set([...joined, ...safe])].sort(), [...scope.entity_ids].sort());
  assert.deepEqual([...dead, ...silent, ...safe].sort(), [...scope.entity_ids].sort(), "one end for each of them");
  // Of those who went down off Callao, Chris names only Azuka.
  assert.ok(dead.includes("azuka"));
  for (const id of ["bigneed", "bouton", "boucher", "oleary", "hoodahs"]) assert.ok(silent.includes(id), `the end of ${id} stays open`);
  for (const id of ["novia", "mahu", "ignacio"]) assert.ok(safe.includes(id), id);
});

test("Novia is Sabina Guzmán, and Chris only takes her for the maid Estrellita", () => {
  const novia = facts.byId.entities.get("novia");
  assert.equal(novia.forms.find((f) => f.name === "Estrellita").certainty, "false-belief");
  assert.ok(facts.byId.entities.has("estrellita"), "the maid is a person of her own");
  const unions = facts.entities.unions.filter((u) => u.partner_ids.includes("novia"));
  assert.deepEqual(unions.map((u) => u.partner_ids), [["jaime", "novia"], ["chris", "novia"]]);
  // She has no child with Jaime. The one she expects from Chris is not born before he is lost, and has no name.
  assert.equal(unions[0].child_ids, undefined);
  assert.deepEqual(unions[1].child_ids, ["novias-child"]);
  assert.match(facts.byId.entities.get("novias-child").role_summary, /expects/);
});

test("the back cabin has the larger floor even after allowing for the taper of the stern", () => {
  const { through, h, r } = require("../tools/generators/pirate-freedom/white-ship-hull");
  const halfBeam = through(h.offsets, 1);
  // Integrate the space inside the planking. The narrow passage beside
  // the Guzmans’ cabin belongs to neither room (chapter 17).
  function area(from, to, width) {
    const dx = (to - from) / 100;
    let sum = 0;
    for (let i = 0; i < 100; i++) {
      const inside = halfBeam(from + (i + 0.5) * dx) - h.plank - h.frame - h.lining;
      sum += width(inside) * dx;
    }
    return sum;
  }
  const back = area(h.offsets[0][0], r.wall[0], w => w * 2);
  const front = area(r.wall[1], r.cabinEnd - r.bulkhead, w => w - r.hall);
  assert.ok(back > front, `back cabin ${back} m², Guzmans’ cabin ${front} m²`);
});

test("when the room is unknown, the reader points to the ship’s name", () => {
  const ship = worldOf("pirate-freedom-castillo-blanco");
  const stop = visitOf(ship.id, "jaime/second");
  assert.equal(stop.place, facts.byId.places.get("castillo-blanco").name);
  const name = ship.geography.engraving.find(row => row.text === stop.place);
  const [x, y] = ship.places.settlements[stop.place];
  assert.ok(x >= name.x && x < name.x + name.size * name.text.length);
  assert.ok(Math.abs(y - name.y) < name.size);
});

test("nobody ever sees the second hiding place on the white ship", () => {
  const ship = worldOf("pirate-freedom-castillo-blanco");
  const first = facts.byId.places.get("castillo-secret-room"), second = facts.byId.places.get("castillo-keel-space");
  assert.equal(first.visited_in_text, true);
  assert.equal(second.visited_in_text, false);
  assert.match(second.note, /never finds it/);
  assert.match(ship.books[0].limits, /Chris suspects another hiding place\. Bouton suggests the keel\. Chris agrees but never finds it/);
  const kills = routeOf(ship.id, "Something kills aboard");
  assert.equal(kills.stops.at(-1), second.name, "the answer comes when the ship is gone");
  assert.ok(!kills.stops.includes(first.name));
  const stranger = visitOf(ship.id, "jaime/stranger");
  assert.match(ship.passages.find(p => p.from === kills.stops[0] && p.to === stranger.place).break, /Boucher/);
});

test("the Pirate Freedom generators take their facts from the sources only", () => {
  const dir = path.join(ROOT, "tools/generators/pirate-freedom");
  const files = [dir + ".js", ...fs.readdirSync(dir).filter((f) => f.endsWith(".js")).map((f) => path.join(dir, f))];
  for (const file of files) {
    const src = fs.readFileSync(file, "utf8").replace(/\/\/.*$/gm, "");
    assert.doesNotMatch(src, /companions-v3|research\/|data\/pirate-freedom[\w-]*\/\w/i, `no older sheet is read in ${path.basename(file)}`);
  }
});

test("all Pirate Freedom sheets are live and hold to standard 4", () => {
  assert.equal(worlds.length, ids.length);
  for (const w of worlds) {
    assert.equal(w.title, "Pirate Freedom");
    assert.equal(w.geography.standard, 4, w.id);
    assert.equal(fs.readFileSync(path.join(ROOT, "data", w.id, "STAGE"), "utf8").trim(), "live", w.id);
    assert.deepEqual(review(w).filter((f) => f.level === "must"), [], `${w.id} has nothing that must be fixed`);
    for (const r of w.books[0].routes) assert.ok(r.note, `${w.id}: “${r.name}” says what it is about`);
    assert.equal(depth.duplicateVisits(w).dupCount, 0, `${w.id} repeats no visit note`);
    assert.equal(depth.boilerplateVisits(w).flaggedCount, 0, `${w.id} has no template notes`);
    const text = fs.readdirSync(path.join(ROOT, "data", w.id)).filter((f) => f.endsWith(".json"))
      .map((f) => fs.readFileSync(path.join(ROOT, "data", w.id, f), "utf8")).join("\n");
    assert.doesNotMatch(text, /Magdalena/, `${w.id} keeps Wolfe’s spelling Magdelena`);
    assert.doesNotMatch(text, /WolfeWiki\.PirateFreedom|us\.macmillan\.com|en\.wikipedia\.org|books\.google\.com/, w.id);
  }
});
