const { test } = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { geometry } = require("../engine/geography");
const { facts, sheet, person, tie, stops, printed } = require("./painted")("wuthering-heights", { title: "Wuthering Heights", count: 6 });

const union = (id) => facts.byId.unions?.get(id) || facts.entities.unions.find((u) => u.id === id);
const children = (id) => union(id).child_ids || [];

test("the Earnshaws and the Lintons are two bloodlines, and nobody knows Heathcliff's", () => {
  assert.deepEqual(children("union-old-earnshaws"), ["first-heathcliff", "hindley-earnshaw", "catherine-earnshaw"]);
  assert.deepEqual(children("union-old-lintons"), ["edgar-linton", "isabella-linton"]);
  assert.deepEqual(children("union-hindley-frances"), ["hareton-earnshaw"]);
  assert.deepEqual(children("union-edgar-catherine"), ["cathy-linton"]);
  assert.deepEqual(children("union-heathcliff-isabella"), ["linton-heathcliff"]);
  assert.ok(!facts.entities.unions.some((u) => u.child_ids?.includes("heathcliff")));
  assert.equal(tie("rel-earnshaw-adopt-heathcliff").certainty, "canonical");
  assert.equal(tie("rel-earnshaw-halfbrother").certainty, "disputed");
  assert.equal(facts.byId.epistemic_threads.get("ep-heathcliff-origin").certainty, "disputed");
  assert.ok(printed("wuthering-heights").includes("Nobody knows where he comes from"));
});

test("the two Catherines and the hand at the window stay three", () => {
  assert.match(person("catherine-earnshaw").dates, /1784$/);
  assert.match(person("cathy-linton").dates, /20 Mar 1784/, "she is born on the day on which her mother dies");
  assert.equal(person("catherine-apparition").certainty, "disputed");
  assert.equal(facts.byId.epistemic_threads.get("ep-ghost-ambiguity").certainty, "disputed");
  // The book ends before the wedding, so the ring is open and the day is still to come.
  assert.equal(union("union-hareton-cathy").certainty, "inferred");
  assert.ok(printed("wuthering-heights").includes("to be married"));
});

test("the moor falls from the Heights to the Grange", () => {
  const { settlements } = sheet("wuthering-heights-moors").places, height = (name) => settlements[name][1];
  assert.ok(height("Wuthering Heights") < height("Thrushcross Grange"));
  assert.ok(printed("wuthering-heights-moors").some((t) => /four miles/i.test(t)));
});

test("the reference parish map stays strictly reference-only at rest with canonical bearings and solo character journeys", () => {
  const w = sheet("wuthering-heights-map");
  assert.equal(w.geography.chart, "land");
  assert.equal(w.geography.standard, 3);
  assert.equal(w.kind, "Map");
  assert.equal(w.companion, "wuthering-heights");
  // Strict reference-only base layer at rest: zero route-owned geometry, zero stop-owned captions, zero warning captions.
  assert.ok(!w.geography.owners?.length, "base map carries no route-owned geometry");
  assert.ok(!w.places.titleOwners, "base map carries no stop-owned captions");
  for (const [text, row] of Object.entries(w.places.titles || {})) {
    assert.notEqual(row[4], "warning", `no story warning caption on base map: ${text}`);
  }
  // Canonical Brontë compass geometry (Ch. 11 ¶3 guide-post: W. H. north, G. east, T. G. south-west; Crags north of Heights).
  const at = (name) => w.places.settlements[name] || w.places.estimates[name];
  const crags = at("Penistone Crags"), heights = at("Wuthering Heights"), post = at("The Guide-Post");
  const gimmerton = at("Gimmerton"), park = at("The Park"), grange = at("Thrushcross Grange");
  assert.ok(crags[1] < heights[1], "Penistone Crags lies north of Wuthering Heights");
  assert.ok(heights[1] < post[1], "Wuthering Heights lies north of the Guide-Post");
  assert.ok(gimmerton[0] > post[0], "Gimmerton lies east of the Guide-Post");
  assert.ok(park[0] < post[0] && park[1] > post[1], "Thrushcross Park lies south-west of the Guide-Post");
  assert.ok(grange[0] < park[0] && grange[1] > park[1], "Thrushcross Grange lies south-west inside the Park");
  // Estimated placements are clearly marked in places.estimates.
  for (const est of ["Blackhorse Marsh", "Liverpool", "London and the South", "The Roadside Public-House"]) {
    assert.ok(w.places.estimates[est], `${est} is marked as estimated`);
  }
  // Gimmerton Beck stays cleanly outside Thrushcross Park's stone wall (Ch. 10 ¶22).
  const base = require("../atlas/render/base");
  const parkWall = w.land.roads.find((r) => r.kind === "wall").points;
  for (const pt of w.land.rivers[0]) {
    assert.ok(!base.contains(parkWall, pt[0], pt[1]), `Gimmerton Beck cuts inside park wall at ${pt}`);
  }
  // The High-Road prints once (from places.titles, not duplicated on land.roads).
  assert.ok(!w.land.roads.some((r) => r.name === "The High-Road"), "no duplicate High-Road road name");
  // Dynamic solo character journeys & household groups are present and unbroken.
  const routes = w.books.flatMap((b) => b.routes);
  const byName = new Map(routes.map((r) => [r.name, r]));
  for (const traveler of [
    "Heathcliff", "Catherine Earnshaw", "Mr. Lockwood", "Nelly Dean",
    "Cathy Linton", "Isabella Linton", "Hareton Earnshaw", "Linton Heathcliff",
  ]) {
    const r = byName.get(traveler);
    assert.ok(r, `solo route for ${traveler}`);
    assert.ok(!r.members, `${traveler} is a solo route`);
    assert.ok(r.stops.length >= 5, `${traveler} has an unbroken multi-stop journey`);
  }
  // Ch. 22 park-wall ambush stops for Heathcliff, Cathy Linton, and Nelly Dean all sit at The Park.
  assert.equal(byName.get("Heathcliff").visits.find((v) => v.id === "heathcliff/park-wall-ambush").place, "The Park");
  assert.equal(byName.get("Cathy Linton").visits.find((v) => v.id === "cathy/park-wall-rose-hips").place, "The Park");
  assert.equal(byName.get("Nelly Dean").visits.find((v) => v.id === "nelly/park-wall-rain-retreat").place, "The Park");
  // Mr. Lockwood breaks off-sheet from London to the Roadside Public-House, then calls at Thrushcross Grange before Wuthering Heights (Ch. 32).
  const lockwood = byName.get("Mr. Lockwood");
  const innIdx = lockwood.stops.indexOf("The Roadside Public-House");
  assert.ok(innIdx > 0, "Lockwood visits The Roadside Public-House");
  assert.equal(lockwood.stops[innIdx - 1], "London and the South");
  assert.equal(lockwood.stops[innIdx + 1], "Thrushcross Grange");
  assert.equal(lockwood.stops[innIdx + 2], "Wuthering Heights");
  assert.ok(
    w.passages.some((p) => p.from === "London and the South" && p.to === "The Roadside Public-House" && p.break),
    "Lockwood's London -> Roadside Public-House leg carries an off-sheet break",
  );
  // Ch. 32 ¶5–7: Lockwood reaches the Grange before sunset via the valley road past Gimmerton Kirk and The Three Headstones.
  assert.match(lockwood.visits[innIdx + 1].note, /before sunset/i);
  const innToGrange = w.passages.find((p) => p.from === "The Roadside Public-House" && p.to === "Thrushcross Grange");
  assert.ok(innToGrange?.via?.length, "Lockwood's inn -> Grange passage exists");
  const kirk = at("Gimmerton Kirk"), graves = at("The Three Headstones");
  assert.ok(innToGrange.via.some((p) => Math.hypot(p[0] - kirk[0], p[1] - kirk[1]) <= 10), "inn -> Grange passes Gimmerton Kirk");
  assert.ok(innToGrange.via.some((p) => Math.hypot(p[0] - graves[0], p[1] - graves[1]) <= 10), "inn -> Grange passes The Three Headstones");
  assert.ok(byName.get("Wuthering Heights Household")?.members?.includes("Heathcliff"));
  assert.ok(byName.get("Thrushcross Grange Household")?.members?.includes("Cathy Linton"));
});

test("the window sheet uses the reference-only standard-3 museum cutaway plate with toggleable overlays", () => {
  const w = sheet("wuthering-heights-window");
  assert.equal(w.geography.horizon, 960);
  assert.equal(Object.keys(w.places.titleOwners || {}).length, 0, "no resting stop-caption titleOwners");
  assert.equal((w.geography.owners || []).length, 0, "no resting story-owned geometry");
  assert.equal((w.geography.overlays || []).length, 2, "two toggleable canonical overlays");
  assert.ok(w.geography.overlays.every((o) => o.defaultOn === false), "overlays default off on resting plate");
});

test("the years run from the harvest of 1771 to September 1802, and Lockwood hears them in another order", () => {
  const tl = sheet("wuthering-heights-timeline");
  const g = tl.geography;
  assert.equal(g.chart, "timeline");
  assert.equal(g.standard, 3);
  assert.equal(tl.tier, "timeline");
  assert.ok(!g.horizon && !(g.structures || []).length, "no painted-poster horizon or structures");
  assert.equal(g.events.length, 98);
  assert.equal(g.events.filter((e) => e.place_ids?.length).length, 98);
  assert.equal(Object.keys(g.placeParents || {}).length, 50);
  assert.deepEqual(g.dynamic.projections, ["story", "reading-2d", "characters"]);
  const names = tl.books[0].routes.map((r) => r.name);
  assert.ok(names.includes("In the order in which Lockwood hears it"));
  assert.equal(stops("wuthering-heights-timeline", "Three moons").length, 4);
  const words = [...g.eras.map((e) => `${e.label} ${e.dates}`), ...g.events.map((e) => e.date || "")].join(" | ");
  for (const year of ["1771", "1784", "1801", "1802"]) assert.match(words, new RegExp(year));
});

test("drawings on a family tree use the board's path words and name their evidence", () => {
  const spec = path.resolve(__dirname, "../data/wuthering-heights/map.json");
  const read = (mark, refs = [0]) => geometry({ geography: {
    chart: "genealogy", sources: sheet("wuthering-heights").geography.sources,
    vignettes: [{ name: "House", note: "The name above the door.", locator: "Ch. I", refs, marks: [mark] }],
  } }, spec);
  const shape = { path: "M20 30L40 60", stroke: "pen" };
  assert.throws(() => read(shape, []), /at least 1/);
  assert.throws(() => read({ ...shape, stroke: "url(#unknown)" }), /hex color/);
  assert.throws(() => read({ ...shape, path: "M20 30L-50 0" }), /expected a number/);
  assert.throws(() => read({ text: "Heights", at: [90, 30], size: 8 }), /expected a number/);
});
