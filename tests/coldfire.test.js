"use strict";
// The painted sheets of the Coldfire books against the sources that they are drawn from.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const { loadSourceGroup } = require("../tools/kit/source");
const { checkCitationEntry, isPrintCitation } = require("../tools/cite-check");
const Cartography = require("../atlas/cartography");
const TimelineLayout = require("../atlas/render/timeline-layout");

const DATA = path.resolve(__dirname, "../data"), group = loadSourceGroup("coldfire");
const IDS = Object.keys(group.sheets).filter((id) => fs.existsSync(path.join(DATA, id, "map.json")));
const world = Object.fromEntries(IDS.map((id) => [id, compile({ spec: path.join(DATA, id, "map.json"), reliefTier: "none" }).worlds[0]]));
const volumes = group.manifest.volumes.map((v) => v.title), event = (id) => group.byId.events.get(id);

test("every sheet is live, drawn to the present standard, declares its canonical tier, and names its books as they are printed", () => {
  assert.ok(IDS.length >= 8);
  const expectedTiers = {
    "coldfire-timeline": "timeline",
    coldfire: "atlas",
    "coldfire-forest": "atlas",
    "coldfire-east": "atlas",
    "coldfire-camp": "atlas",
    "coldfire-longmonth": "atlas",
    "coldfire-bond": "relations",
    "coldfire-genealogy": "relations",
    "coldfire-phase": "structure",
  };
  const told = new Set();
  for (const id of IDS) {
    const w = world[id];
    assert.equal(w.title, "The Coldfire Trilogy", id);
    assert.equal(w.tier, expectedTiers[id], `${id} declares canonical tier ${expectedTiers[id]}`);
    assert.equal(fs.readFileSync(path.join(DATA, id, "STAGE"), "utf8").trim(), "live", id);
    assert.equal(w.geography.standard, 3, id);
    for (const b of w.books) {
      assert.ok(volumes.includes(b.title), `${id}: ${b.title}`);
      told.add(b.title);
    }
  }
  assert.deepEqual(volumes.filter((v) => !told.has(v)), [], "every volume is told on some sheet");
});

// What the author has said and what readers have drawn, by name and address. Everything else is a chapter of the books.
const RESEARCH = new Set(Object.entries(require("../sources/coldfire/citations.json").sources).filter(([id]) => id.startsWith("cf-res-")).map(([, s]) => s));

test("every tour has its stops told, and every source is a printed chapter or a named piece of research", () => {
  for (const id of IDS) {
    const w = world[id], sources = [...(w.geography.sources || []), ...w.books.flatMap((b) => b.sources || [])];
    assert.ok(sources.length >= 10, id);
    for (const s of sources) {
      if (RESEARCH.has(s)) { assert.match(s, /^[^h].+, https?:/, `${id}: ${s}`); continue; }
      assert.ok(isPrintCitation(s) && !/https?:/.test(s), `${id}: ${s}`);
      assert.deepEqual(checkCitationEntry(s, { sheet: id, group: "coldfire" }), [], `${id}: ${s}`);
    }
    for (const b of w.books) for (const r of b.routes) {
      assert.ok(r.stops.length >= 2, `${id}: ${r.name}`);
      if (r.members?.length) assert.ok(r.members.length >= 2, `${id}: ${r.name}`);
      else assert.equal(r.visits?.length, r.stops.length, `${id}: ${r.name}`);
    }
  }
});

test("no sheet has a fault that must be mended", () => {
  for (const id of IDS) assert.deepEqual(review(world[id]).filter((f) => f.level === "must"), [], id);
});

test("Dominion comes long before the keep is built, so nobody stops there", () => {
  for (const id of IDS) for (const b of world[id].books.filter((x) => x.title === "Dominion")) for (const r of b.routes) {
    assert.ok(!r.stops.some((s) => /black keep|hunter’s keep/i.test(s)), `${id}: ${r.name}`);
  }
});

test("the years of the sacrifices stand in the order that the books give", () => {
  const order = ["cf-casca-sacrifice", "cf-merentha-sacrifice", "cf-dominion-faith", "cf-merentha-massacre", "cf-bsr-jaggonath", "cf-mount-shaitan"].map((id) => event(id).t);
  assert.deepEqual(order, order.toSorted((a, b) => a - b));
  assert.deepEqual(event("cf-casca-sacrifice").work_ids?.length ?? 2, 2, "two volumes tell the burning of the ship");
  // These years come from notes outside the books.
  for (const e of world["coldfire-timeline"].geography.events) assert.doesNotMatch(e.date || "", /\b(?:305|418|673|719)\b/, e.id);
});

test("Andrys outlives the murder of his family, and the tour of his house says so", () => {
  const { books } = world["coldfire-genealogy"], told = books.find((b) => b.title === "Crown of Shadows").routes.flatMap((r) => r.visits.map((v) => v.id));
  assert.ok(told.length > 0);
  assert.match(event("cf-merentha-massacre").name, /spares one/);
  assert.match(group.byId.entities.get("katassah").note, /\bhe\b/i);
});

test("every sheet is drawn cleanly in all three styles", () => {
  for (const id of IDS) for (const style of ["parchment", "relief", "ink"]) {
    const { ground } = Cartography.plate({ ...world[id], assets: { font: "", grain: "" } }, style);
    assert.ok(ground.length > 10000 && !/NaN|undefined/.test(ground), `${id} in ${style}`);
  }
});

test("coldfire-timeline is a 2D multi-axis zoom-resolution chronicle covering all five volumes", () => {
  const tl = world["coldfire-timeline"], geo = tl.geography;
  assert.equal(tl.tier, "timeline");
  assert.equal((geo.structures || []).length, 0, "standard-3 museum timeline has no painted-poster structures");
  assert.equal(geo.events.length, group.chronology.events.length, "all 582 canonical events are represented");

  const t0 = geo.events.filter((e) => (e.minZoom ?? 1) <= 1);
  const t1 = geo.events.filter((e) => e.lod === 1 && e.minZoom === 1.6);
  const t2 = geo.events.filter((e) => e.lod === 2 && e.minZoom === 2.8);
  assert.ok(t0.length >= 36 && t0.length <= 44, `resting milestones (${t0.length}) stay cleanly curated`);
  assert.ok(t1.length >= 120 && t1.length <= 165, `Tier-1 chapter beats (${t1.length}) stay balanced`);
  assert.equal(t0.length + t1.length + t2.length, geo.events.length);

  // All 11 legacy tour/link anchor IDs remain resting Tier-0 milestones.
  const t0Ids = new Set(t0.map((e) => e.id));
  for (const id of [
    "cf-casca-sacrifice", "cf-leo-sacrifice", "cf-merentha-sacrifice", "cf-dominion-amoril",
    "cf-bsr-senzei-sacrifice", "cf-senzei", "cf-wtnf-prince-bound", "wtnf-one-thing-of-lasting-value",
    "cf-mount-shaitan", "cf-cos-lethe-seal", "cf-cos-black-ridge-dawn",
  ]) assert.ok(t0Ids.has(id), `legacy anchor ${id} stays at rest`);

  // Geographic place_ids and theater linkage for side-by-side reader sync.
  const linked = geo.events.filter((e) => Array.isArray(e.place_ids) && e.place_ids.length > 0);
  assert.ok(linked.length / geo.events.length >= 0.95, `place_ids coverage ${(linked.length / geo.events.length * 100).toFixed(1)}%`);
  assert.ok(geo.events.every((e) => Boolean(e.theater)), "every event carries a geographic theater");
  assert.ok(geo.events.every((e) => Number.isFinite(e.readingOrder)), "every event carries readingOrder");

  // Publication-order bookOrder exposes the two prequels' chronological inversion in reading-2d.
  assert.deepEqual(geo.dynamic.bookOrder, [
    "Black Sun Rising",
    "When True Night Falls",
    "Crown of Shadows",
    "Nightborn: Coldfire Rising",
    "Dominion",
  ]);
  for (const proj of ["calendar-worlds", "reading-2d", "theaters", "volumes", "characters"]) {
    assert.ok(geo.dynamic.projections.includes(proj), `projection ${proj} enabled`);
    const geom = TimelineLayout.prepare({ ...geo, standard: 3 }, { projection: proj });
    assert.ok(geom.tracks.length >= 4 && geom.events.length >= 400, `${proj} prepares cleanly`);
  }
});

test("coldfire uses Mythograph's unified museum base map with toggleable Erna overlays", () => {
  const cf = world.coldfire, geo = cf.geography;
  assert.equal(cf.name, "The West of Erna");
  assert.equal(cf.tier, "atlas");
  assert.equal(geo.chart, "land");
  assert.ok(!geo.night, "coldfire uses the shared Parchment / Relief / Ink base rather than night mode");
  assert.ok(Array.isArray(cf.land?.coast) && cf.land.coast.length >= 3, "native land.json coastlines (north, south, Morgot)");
  assert.ok(Array.isArray(cf.land?.rivers) && cf.land.rivers.length >= 3, "native land.json rivers");
  assert.ok(Array.isArray(cf.land?.ridges) && cf.land.ridges.length >= 8, "native land.json mountain ranges");
  assert.ok(Array.isArray(cf.land?.forests) && cf.land.forests.length >= 4, "native land.json organic forests");
  assert.ok(Array.isArray(cf.land?.roads) && cf.land.roads.length >= 5, "native land.json roads & crossings");

  const overlayById = new Map((geo.overlays || []).map((o) => [o.id, o]));
  assert.deepEqual([...overlayById.keys()], ["earth-fae", "canopy", "tectonic-rifts"]);
  assert.ok((geo.overlays || []).every((o) => o.defaultOn === false), "all three Coldfire overlays default off for clean 1x museum prints");
  assert.ok(overlayById.get("earth-fae").lines.length >= 8);
  assert.ok(overlayById.get("canopy").polygons.length >= 1);
  assert.ok(overlayById.get("canopy").lines.some((l) => l.label === "The Canopy"), "The Canopy label lives inside the canopy overlay");
  assert.ok(overlayById.get("tectonic-rifts").lines.length >= 3);

  // "The Canopy" stays off the base plate when overlays are toggled off, while keeping its stop anchor for routing.
  assert.equal(cf.places.titles["The Canopy"], undefined, "The Canopy is not baked into base places.titles");
  assert.ok(cf.places.estimates["The Canopy"], "The Canopy keeps its route-stop coordinate in places.estimates");
  assert.equal(cf.places.ids["The Canopy"], "canopy", "The Canopy keeps its canonical place_id");
  for (const style of ["parchment", "relief", "ink"]) {
    const resting = Cartography.plate({ ...cf, assets: { font: "", grain: "" } }, style);
    assert.doesNotMatch(resting.ground, /data-overlay=/, `${style} resting plate omits defaultOn:false overlays`);
    assert.doesNotMatch(resting.ground + resting.labels, /THE CANOPY|The Canopy/, `${style} resting plate has no floating Canopy label in open sea`);
    const active = Cartography.plate(
      { ...cf, assets: { font: "", grain: "" } },
      style,
      { activeOverlays: { "earth-fae": true, canopy: true, "tectonic-rifts": true } },
    );
    assert.match(active.ground, /data-overlay="earth-fae"/, `${style} renders earth-fae overlay when enabled`);
    assert.match(active.ground, /data-overlay="canopy"[\s\S]*The Canopy/, `${style} renders canopy overlay and label when enabled`);
    assert.match(active.ground, /data-overlay="tectonic-rifts"/, `${style} renders tectonic-rifts overlay when enabled`);
    assert.doesNotMatch(active.ground + active.labels, /\bNaN\b/, `${style} overlays render without NaN`);
  }

  const placedCount = Object.keys(cf.places.settlements).length
    + Object.keys(cf.places.estimates).length
    + Object.keys(cf.places.details).length;
  assert.equal(placedCount, group.sheets.coldfire.scope.place_ids.length, "all 48 scoped Western Continent places are plotted");
  assert.equal(Object.keys(cf.places.ids || {}).length, placedCount, "every plotted place carries its canonical place_id");
  assert.equal(cf.places.within["The Hunter’s mountain"], "The Forbidden Forest");

  // Verified Western Continent within_id parentage in sources/coldfire/geography.json
  // exports cleanly in coldfire-timeline geography.placeParents for side-by-side map highlighting.
  assert.equal(group.byId.places.get("det-temple-of-pleasure").within_id, "jaggonath");
  assert.equal(group.byId.places.get("riven-forrests-hunt-shoppe").within_id, "jaggonath");
  assert.equal(group.byId.places.get("dark-ones-warren").within_id, "citadel-of-lema");
  assert.equal(group.byId.places.get("lema-escape-tunnel").within_id, "citadel-of-lema");
  assert.equal(group.byId.places.get("stream-camp").within_id, "eastern-range");
  const mappedIds = new Set(Object.values(cf.places.ids || {}));
  const parents = world["coldfire-timeline"].geography.placeParents || {};
  const resolvesToWest = (pid) => {
    let cur = pid;
    for (let d = 0; cur && d < 8; d++) {
      if (mappedIds.has(cur)) return true;
      cur = parents[cur];
    }
    return false;
  };
  const tlEventsOnWest = world["coldfire-timeline"].geography.events.filter((e) => (e.place_ids || []).some(resolvesToWest));
  assert.ok(tlEventsOnWest.length >= 250, `at least 250 timeline events cross-link onto The West of Erna via place_ids + placeParents (got ${tlEventsOnWest.length})`);
});
