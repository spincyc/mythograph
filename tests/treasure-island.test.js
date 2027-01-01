const assert = require("node:assert/strict");
const { test } = require("node:test");
const { prepare } = require("../atlas/render/timeline-layout");
const { lintCanon } = require("../tools/lint-canon");
const { plateLimit, renderThumbSVG } = require("../tools/build");
const { review } = require("../tools/review");
const { blocking } = require("../tools/tasks");

const SHEET_IDS = [
  "treasure-island-timeline",
  "treasure-island",
  "treasure-island-hispaniola",
  "treasure-island-stockade",
  "treasure-island-company",
];
const work = require("../data/works/travel.json").find((w) => w.id === "treasure-island");
const views = require("./companion")("treasure-island", ...SHEET_IDS);
const [timeline, island, hispaniola, stockade, company] = views;

test("All five standard 4 Treasure Island sheets clear visual review and fit", () => {
  for (const w of views) {
    assert.equal(w.geography.standard, 4, `${w.id} must be standard 4`);
    assert.deepEqual(review(w).filter(blocking), [], `${w.id} has blocking review findings`);
    assert.ok(Buffer.byteLength(renderThumbSVG(w)) < plateLimit(w), w.id);
  }
  assert.deepEqual(lintCanon({ worlds: views, chapters: {}, comparisons: { atlases: [] }, tours: { tours: [] } }), []);
  assert.deepEqual(
    SHEET_IDS.map((id) => require(`../sources/treasure-island/sheets/${id}.json`).tier),
    ["timeline", "atlas", "atlas", "atlas", "relations"],
  );
});

test("each planned depth, layer and set changes the ink impression", () => {
  const { plate, world } = require("../atlas/cartography");
  for (const w of views) {
    const plan = require(`../sources/treasure-island/sheets/${w.id}.json`).plate;
    const g = w.geography;
    assert.deepEqual(g.sets, plan.sets, w.id);
    assert.ok(g.overlays.every(l => l.defaultOn === false));
    assert.deepEqual(g.overlays.map(o => o.id).sort(), plan.layers.map(o => o.id).sort());
    const ink = (zoomRatio, activeOverlays) => {
      const p = plate({ ...w, assets: { grain: "", font: "" } }, "ink", { zoomRatio, activeOverlays });
      return p.ground + p.labelsAt(world, 1, { zoomRatio });
    };
    assert.deepEqual(plan.depth.map(d => d.from), w === timeline ? [1, 1.6, 2.8, 4.8] : [1, 2.4, 6]);
    const impressions = plan.depth.map(d => ink(d.from));
    assert.equal(new Set(impressions).size, plan.depth.length, w.id + " has an empty depth");
    const base = impressions[0];
    assert.ok(base === ink(1, []), w.id + " should open without a layer");
    for (const { id, layer_ids } of g.sets) {
      const together = ink(1, layer_ids);
      assert.ok(together !== base, id + " is blank");
      for (const layer of layer_ids) {
        assert.ok(ink(1, [layer]) !== base, layer + " is blank");
        assert.ok(ink(1, layer_ids.filter(l => l !== layer)) !== together, layer + " is lost in " + id);
      }
    }
  }
});

test("Flint’s Island stays reference-only at rest with Flint’s crosses and routes layered dynamically", () => {
  assert.match(work.question, /Silver’s command.*empty pit/);
  const overlays = island.geography.overlays || [];
  assert.equal(overlays.length, 3);
  assert.ok(overlays.every((o) => o.defaultOn === false));
  const bearings = overlays.find((o) => o.id === "flints-bearings");
  assert.ok(bearings, "missing flints-bearings overlay");
  assert.equal((bearings.markers || []).filter((m) => m.kind === "cross").length, 3);
  const book = island.books.find((b) => b.title === work.book);
  assert.ok(book, "missing Treasure Island book");
  const routeNames = new Set(book.routes.map((r) => r.name));
  for (const expected of [
    "Jim Hawkins",
    "Long John Silver",
    "Dr. Livesey",
    "Abraham Gray",
    "Flint’s three red crosses & bearings",
  ]) {
    assert.ok(routeNames.has(expected), `missing route ${expected}`);
  }
});

test("Chronicle covers all 137 events with place links and separates story time from reading order", () => {
  const { events, links } = timeline.geography;
  assert.equal(events.length, 137);
  assert.deepEqual(events.filter(e => !e.place_ids?.length).map(e => e.id), ["ti-narrator-opens-the-written-treasure"]);
  assert.ok(links.length >= 20);
  assert.equal(timeline.geography.axis.measures, "Island hours · Order only elsewhere");
  assert.deepEqual(timeline.geography.eras.map(e => e.clock), ["order", "order", "hours", "hours", "hours", "order", "order"]);
  assert.equal(timeline.geography.axis.ticks.length, 13);
  assert.ok(timeline.geography.axis.ticks.every(t => t.refs.length));
  const story = prepare(timeline.geography, { projection: "story" });
  const reading = prepare(timeline.geography, { projection: "reading" });
  assert.equal(story.eventById.size, 137);
  assert.equal(reading.eventById.size, 137);
});

test("a scene aboard ship locates both the action on deck and the leg of the voyage", () => {
  const { events } = timeline.geography;
  for (const [event, water, detail] of [
    ["peeking-into-cabin", "fairway", "coracle-at-stern-window"],
    ["schooner-charges", "coracle-on-swell", "hispaniola-bowsprit"],
    ["shrouds-standoff", "north-inlet", "hispaniola-mizzen-cross-trees"],
    ["securing-sails", "north-inlet", "hispaniola-cut-hawser"],
  ]) {
    const { place_ids } = events.find(e => e.id.startsWith("ti-" + event));
    assert.ok(place_ids.includes(water) && place_ids.includes(detail), event);
  }
});

test("the sighting and the leap stop lighting the point where Jim woke", () => {
  const links = name => timeline.geography.events.find(e => e.id.startsWith("ti-" + name)).place_ids;
  const south = "west-coast-sea", sighting = "reach-beyond-the-cape";
  assert.ok(links("waking-off-haulbowline").includes(south));
  assert.ok(links("sighting-and-chasing").includes(sighting));
  const point = id => {
    const name = Object.keys(island.places.ids).find(n => island.places.ids[n] === id);
    return island.places.settlements[name] || island.places.estimates[name];
  };
  const [capeX, capeY] = point("cape-of-the-woods");
  const [x, y] = point(sighting);
  assert.ok(x < capeX && y < capeY, "already seaward and past the western cape");
  assert.ok(point("coracle-on-swell")[1] > y, "the boats drift south during the chase");
  for (const id of ["sighting-and-chasing", "schooner-charges", "hawkins-boards-deck", "foraging-in", "hawkins-claims-ship"]) {
    assert.ok(!links(id).includes(south), id);
  }
});

test("Hispaniola cutaway, Stockade section, and Company relations plate preserve key structures", () => {
  assert.equal((hispaniola.geography.overlays || []).length, 2);
  assert.equal((stockade.geography.overlays || []).length, 2);
  assert.equal((company.geography.nodes || []).length, 39);
  const { edges, unions, nodes } = company.geography;
  assert.equal(nodes.find(n => n.id === "mutineers").kind, "group");
  assert.equal(edges.length, 64);
  assert.equal(unions.length, 2);
  assert.equal(new Set(edges.map(e => e.id)).size, edges.length);
  for (const id of [
    "rel-long-john-silver-squire-trelawney-service",
    "rel-mutineers-richard-joyce-killing",
    "rel-mutineers-tom-redruth-killing",
  ]) {
    const tie = edges.find(e => e.id === id);
    assert.ok(tie && tie.refs.length && tie.locator, id);
  }
});

test("the gig returns to the narrows while Jim's earlier landing stays inside the inlet", () => {
  const routes = island.books[0].routes;
  const passage = ["Beach With the Gigs", "North Inlet Narrows", "Rum Cove"];
  for (const name of ["Jim Hawkins", "Long John Silver", "Dr. Livesey", "Flint’s three red crosses & bearings"]) {
    const { stops } = routes.find(r => r.name === name);
    const gig = stops.indexOf(passage[0]);
    assert.deepEqual(stops.slice(gig, gig + 3), passage, name);
    if (name === "Jim Hawkins") assert.ok(stops.slice(0, gig).includes("North Inlet"));
  }
});

test("the coracle passes astern at night and returns next day before Jim boards", () => {
  const turns = ["Ben Gunn’s Coracle", "Coracle at the stern window", "Coracle on the swell", "The Bowsprit"];
  for (const name of ["Jim Hawkins", "Hawser, helm & mizzen cross-trees"]) {
    const { stops, visits } = hispaniola.books[0].routes.find(r => r.name === name);
    const start = stops.indexOf(turns[0]);
    assert.deepEqual(stops.slice(start, start + 4), turns, name);
    assert.equal(visits[start + 1].locator, "XXIII");
    assert.equal(visits[start + 2].locator, "XXIV");
  }
  const drift = require("../data/treasure-island-hispaniola/passages.json")
    .find(p => p.from === turns[1] && p.to === turns[2]);
  assert.match(drift.break, /overnight/i);
});

test("the plan and the body sections share four station distances on paper", () => {
  const rows = hispaniola.geography.engraving.filter(e => e.text && !(e.minZoom > 1));
  for (const station of ["10.5 ft", "26.2 ft", "52.5 ft", "68.2 ft"]) {
    const marks = rows.filter(e => e.text === station && e.y > 500);
    assert.ok(marks.some(m => m.x < 1000) && marks.some(m => m.x > 1000), station);
  }
});

test("Jim doubles back before going to the bow and boards a different gig from Silver", () => {
  const legs = require("../data/treasure-island-hispaniola/passages.json")
    .filter(p => p.from === "The Apple Barrel" && p.to === "Weather bow");
  const aft = leg => Math.min(...leg.via.map(p => p[0]));
  const [barrel] = hispaniola.places.settlements["The Apple Barrel"];
  assert.ok(aft(legs.find(l => l.names?.includes("Jim Hawkins"))) < barrel);
  assert.ok(aft(legs.find(l => !l.names)) > barrel);
  const boat = (name, i) => hispaniola.places.estimates[
    hispaniola.books[0].routes.find(r => r.name === name).stops[i]];
  const jim = boat("Jim Hawkins", 6), silver = boat("Long John Silver", 5);
  const line = hispaniola.geography.engraving.find(r => r.role === "level" && r.dash);
  const [, water] = line.d.match(/[\d.]+/g).map(Number);
  assert.equal(jim[1], water);
  assert.equal(silver[1], water);
  assert.notEqual(jim[0], silver[0]);
});

test("Silver calls from the second gig before he meets Tom in the dell", () => {
  const { itineraries } = require("../sources/treasure-island/itineraries.json");
  const { visits } = itineraries.find(r => r.id === "treasure-island/long-john-silver");
  const firstLanding = visits.filter(v => ["XIII", "XIV"].includes(v.locator));
  assert.deepEqual(firstLanding.slice(-2).map(v => v.place_id), ["hispaniolas-gigs", "little-green-dell"]);
  assert.ok(!firstLanding.some(v => ["shore-side-thicket", "live-oak-thicket"].includes(v.place_id)));

  const silver = island.books[0].routes.find(r => r.name === "Long John Silver");
  assert.deepEqual(silver.stops.slice(0, 3), ["Captain Kidd’s Anchorage", "The Shore-Side Thicket", "The Little Green Dell"]);
  assert.match(silver.visits[1].note, /hundred yards behind/);
});

test("each dated stockade route spans its visits on the island clock", () => {
  const { events } = require("../sources/treasure-island/chronology.json");
  const { itineraries } = require("../sources/treasure-island/itineraries.json");
  const scene = new Map(itineraries.flatMap(r => r.visits.map(v => [v.id, v.scene_id])));
  const day = new Map(events.map(e => [e.scene_id, e.calendar_date?.match(/Day (\d+)/)?.[1]]));
  const dated = stockade.books[0].routes.filter(r => r.time);
  assert.ok(dated.some(r => r.name === "Jim Hawkins"));
  for (const route of dated) {
    const days = route.visits.map(v => day.get(scene.get(v.id))).filter(Boolean);
    assert.equal(route.time, `Island Days ${Math.min(...days)} to ${Math.max(...days)}`, route.name);
  }
});

test("Hunter's first cargo belongs to the second trip ashore", () => {
  const { itineraries } = require("../sources/treasure-island/itineraries.json");
  const hunter = itineraries.find(r => r.id === "treasure-island/john-hunter");
  const scouting = hunter.visits.filter(v => v.locator === "XVI");
  assert.deepEqual(scouting.map(v => v.place_id), ["hispaniola", "proper-landing-place", "hispaniola", "stockade"]);
  const cargo = stockade.books[0].routes.find(r => r.name === "John Hunter").visits[0];
  assert.equal(cargo.id, scouting[3].id);
});

test("the Hispaniola anchors about a third of a mile from each shore", () => {
  const { at } = require("../tools/generators/treasure-island/ground.json").grounds["treasure-island"];
  const { mileFeet } = require("../tools/generators/treasure-island/base/island.json");
  const [x, y] = at["capt-kidds-anchorage"];
  for (const shore of ["main-island-shore", "skeleton-island"]) {
    const [u, v] = at[shore];
    assert.ok(Math.abs(Math.hypot(x - u, y - v) / mileFeet - 1 / 3) < 0.01, shore);
  }
});

test("the walk from the halt to the third pine runs nearly northwest and a little downhill", () => {
  const { relief } = require("../tools/kit/relief");
  const base = require("../tools/generators/treasure-island/base/island.json");
  const { height } = relief(base, { draw: false });
  const { at } = require("../tools/generators/treasure-island/ground.json").grounds["treasure-island"];
  const [east, north] = at["spy-glass-plateau"], [x, y] = at["third-tall-tree"];
  const drop = height(east, -north) - height(x, -y);
  assert.ok(drop > 0 && drop < 0.05 * Math.hypot(east - x, y - north));
  const { ids, settlements } = require("../data/treasure-island/places.json");
  const leg = require("../data/treasure-island/passages.json")
    .find(s => ids[s.from] === "spy-glass-plateau" && ids[s.to] === "third-tall-tree");
  const points = [settlements[leg.from].at, ...leg.via, settlements[leg.to].at];
  for (let i = 1; i < points.length; i++) {
    const [west, up] = points[i - 1].map((v, j) => v - points[i][j]);
    assert.ok(Math.abs(Math.atan2(west, up) * 180 / Math.PI - 45) < 11.25);
  }
});

test("the vessel is mobile and only its launching place stays at White Rock", () => {
  const boat = "ben-gunns-handmade-boat";
  const ids = new Set(Object.values(island.places.ids));
  assert.ok(!ids.has(boat));
  assert.ok(Object.values(hispaniola.places.ids).includes(boat));
  for (const [prefix, where] of [
    ["finding-ben-gunns", "hollow-beneath-the-white-rock"],
    ["drifting-in-the-coracle", "capt-kidds-anchorage"],
    ["overhearing-cabin", "capt-kidds-anchorage"],
    ["peeking-into-cabin", "fairway"],
  ]) {
    const e = timeline.geography.events.find(v => v.id.startsWith("ti-" + prefix));
    assert.deepEqual(e.place_ids.filter(id => ids.has(id)), [where]);
  }
});

test("a report, an inspection, a cannon shot and a later sighting have their own stations", () => {
  const find = prefix => timeline.geography.events.find(e => e.id.startsWith("ti-" + prefix));
  const report = find("learning-jim"), scout = find("livesey-scouts");
  assert.deepEqual(report.place_ids, ["hispaniola-cabin", "capt-kidds-anchorage"]);
  assert.ok(report.t < scout.t && scout.place_ids.includes("stockade"));
  const shot = find("cannon-and-musketry"), raised = find("tom-redruth-dies"), sight = find("jim-sees-the-colours");
  assert.equal(shot.t, find("cannon-shot-swamps").t);
  assert.ok(!shot.place_ids.includes("flag-sighting"));
  assert.deepEqual(sight.place_ids, ["flag-sighting"]);
  assert.ok(shot.t < raised.t && raised.t < sight.t && sight.t < find("ben-gunn-sets-parley").t);
  assert.ok(sight.readingOrder < raised.readingOrder);
  assert.deepEqual(find("rowing-to-north").place_ids, ["north-inlet", "rum-cove"]);
});
