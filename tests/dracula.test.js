const { test } = require("node:test");
const assert = require("node:assert/strict");
const { facts, sheet, event, person, stops, printed } = require("./painted")("dracula", { title: "Dracula", count: 6, companion: null });

const item = (id) => facts.structures.items.find((i) => i.id === id);
const note = (id) => event(id).note;
const inOrder = (...ids) => ids.slice(1).forEach((id, i) => assert.ok(event(ids[i]).t < event(id).t, `${ids[i]} comes before ${id}`));

test("fifty boxes come over the sea, forty-nine are cleansed, and one goes home", () => {
  assert.match(note("ev-demeter-sails"), /Nine men .*Varna.* fifty boxes/);
  assert.match(note("ev-carfax-29"), /Twenty-nine of fifty/);
  const [carfax, piccadilly, mileEnd, bermondsey] = ["Carfax", "Piccadilly", "Mile End", "Bermondsey"].map((place) => Number(new RegExp(`${place} \\((\\d+)\\)`).exec(note("ev-sweep-49"))[1]));
  assert.deepEqual([carfax, piccadilly, mileEnd, bermondsey], [29, 8, 6, 6]);
  assert.equal(carfax + piccadilly + mileEnd + bermondsey + 1, 50);
  // Bloxam drove nine to Piccadilly, and one of them is gone when the men come.
  assert.match(item("box-piccadilly-9").title, /Bloxam.*5 \+ 4/);
  assert.match(item("box-mile-end-6").note, /Smollet/);
  assert.match(item("box-bermondsey-6").note, /Smollet/);
  assert.match(note("ev-galatz-bypass"), /Galatz/);
});

test("Jonathan asks the carriers and does not go with the boxes to the east and the south", () => {
  const walked = sheet("dracula").books.flatMap((b) => b.routes).filter((r) => /Jonathan/.test(r.name)).flatMap((r) => r.stops);
  assert.ok(!walked.includes("Mile End") && !walked.includes("Bermondsey"));
});

test("the year runs from the castle to the sea, to London, and back to the castle", () => {
  inOrder("ev-munich-depart", "ev-borgo-caleche", "ev-three-sisters", "ev-shovel-escape", "ev-demeter-sails", "ev-demeter-wreck", "ev-lucy-cliff",
    "ev-harker-wedding", "ev-lucy-dies", "ev-lucy-staked", "ev-carfax-29", "ev-fire-and-blood", "ev-sweep-49", "ev-czarina-escape", "ev-orient-varna", "ev-galatz-bypass", "ev-borgo-sunset", "ev-closing-note");
  assert.match(note("ev-borgo-sunset"), /Quincey dies/);
  assert.match(event("ev-demeter-sails").locator, /7/);
  for (const id of ["dracula-castle", "dracula-whitby", "dracula-dossier"]) assert.ok(printed(id).length >= 6, id);
});

test("every voice of the book is kept apart until Mina types them all", () => {
  assert.match(item("doc-seward-cylinders").note, /wax/i);
  assert.match(item("doc-mina-manifold").note, /three copies/);
  assert.match(item("doc-demeter-log").note, /captain/);
  assert.deepEqual(stops("dracula-dossier", "How the papers come through the fire").map((v) => v.place).slice(-3), ["The study fire", "The safe", "The typed papers"]);
});

test("one person has one record, whatever name the journals use", () => {
  assert.ok(person("mina-harker").aliases.some((a) => /Murray/.test(a)));
  assert.ok(person("arthur-holmwood").aliases.some((a) => /Lord Godalming/.test(a)));
});

test("dracula-map is a strict reference-only land map with unbroken solo character paths", () => {
  const m = sheet("dracula-map");
  assert.equal(m.geography.chart || "land", "land");
  assert.equal(m.geography.standard, 3);
  assert.equal(m.kind, "Map");
  assert.equal((m.geography.owners || []).length, 0);
  assert.equal(Object.keys(m.places.titleOwners || {}).length, 0);
  for (const [label, spec] of Object.entries(m.places.titles || {})) {
    assert.notEqual(spec[4], "warning", `reference base map must not carry warning caption "${label}"`);
  }
  const routes = m.books.flatMap((b) => b.routes);
  assert.equal(routes[0].name, "Jonathan Harker");
  assert.ok(!routes[0].stops.includes("Mile End") && !routes[0].stops.includes("Bermondsey"));
  const names = new Set(routes.map((r) => r.name));
  for (const who of [
    "Jonathan Harker", "Count Dracula", "Mina Harker", "Abraham Van Helsing",
    "Dr. John Seward", "Arthur Holmwood", "Quincey Morris", "Lucy Westenra", "The Council of Six",
  ]) assert.ok(names.has(who), `dracula-map missing route "${who}"`);
  const council = routes.find((r) => r.name === "The Council of Six");
  assert.equal(council.members.length, 6);
  assert.ok(council.stops.includes("Bucharest"), "Council of Six visits Bucharest");
  const lucy = routes.find((r) => r.name === "Lucy Westenra");
  assert.deepEqual(lucy.stops, ["London", "Whitby", "Robin Hood’s Bay", "Whitby", "Hillingham", "Kingstead (Hampstead)"]);
  const quincey = routes.find((r) => r.name === "Quincey Morris");
  assert.ok(quincey.stops.includes("Paris") && quincey.stops.includes("Varna"), "Quincey Morris travels via Paris and Varna");
  const arthur = routes.find((r) => r.name === "Arthur Holmwood");
  assert.ok(arthur.stops.indexOf("London (Piccadilly)", arthur.stops.indexOf("Bermondsey")) > arthur.stops.indexOf("Bermondsey"), "Arthur returns to Piccadilly after Bermondsey");
  const sewardLast = routes.find((r) => r.name === "Dr. John Seward").visits.at(-1);
  assert.match(sewardLast.note, /6 November/);
  assert.doesNotMatch(sewardLast.note, /5 November/);
  for (const est of ["Strasba", "The hollow under the castle", "The ring in the snow", "The by-road to the castle"]) {
    assert.ok(Object.hasOwn(m.places.estimates, est), `dracula-map missing estimate "${est}"`);
  }
  const castleVarna = m.passages.find((p) => p.from === "Castle Dracula" && p.to === "Varna");
  assert.ok(castleVarna?.break, "Castle Dracula → Varna uses a narrative break");
  const northSea = m.passages.filter((p) => (p.from === "Amsterdam" || p.to === "Amsterdam") && !p.break);
  assert.ok(northSea.length >= 3 && northSea.every((p) => p.mode === "sea"), "Van Helsing North Sea crossings use mode sea");
});

test("the sunset elevation is no longer labelled Map, and Whitby uses the reference-only cutaway standard with toggleable overlays", () => {
  assert.notEqual(sheet("dracula").kind, "Map");
  const w = sheet("dracula-whitby");
  assert.equal(w.geography.horizon, 960);
  assert.equal((w.geography.structures || []).filter((s) => s.of).length, 0);
  assert.equal(Object.values(w.places.titles || {}).filter((t) => t && t.of).length, 0);
  assert.equal((w.geography.overlays || []).length, 2);
  assert.ok(w.geography.overlays.every((o) => o.defaultOn === false));
});

test("dracula-timeline is a Standard-3 museum-print 2D multi-axis zoom-LOD timeline linked to dracula-map", () => {
  const tl = sheet("dracula-timeline");
  const g = tl.geography;
  assert.equal(g.chart, "timeline");
  assert.equal(g.standard, 3);
  assert.equal(tl.tier, "timeline");
  assert.ok(!g.horizon && !(g.structures || []).length, "no painted-poster horizon or structures");
  assert.equal(g.events.length, 204);
  assert.ok(g.events.filter((e) => e.lod === 0).length >= 28 && g.events.filter((e) => e.lod === 0).length <= 36);
  assert.ok(g.events.filter((e) => e.lod === 1).length >= 60);
  assert.ok(g.events.filter((e) => e.lod === 2).length >= 80);
  assert.ok(g.events.filter((e) => e.place_ids?.length).length >= 199);
  assert.equal(Object.keys(g.placeParents || {}).length, 152);
  assert.deepEqual(g.dynamic.projections, ["story", "reading-2d", "theaters", "characters"]);
});
