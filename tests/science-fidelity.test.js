const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");

const ids = [
  "broken-earth-timeline", "dune-genealogy", "foundation", "foundation-trantor", "foundation-timeline",
  "hyperion-timeline", "three-body-sol", "three-body-galaxy", "three-body-timeline",
  "expanse", "expanse-rings", "expanse-timeline", "firefall", "firefall-timeline",
  "rifters", "rifters-timeline", "red-rising", "red-rising-genealogy", "red-rising-timeline",
];
const worlds = new Map(compile({ ids }).worlds.map((w) => [w.id, w]));
const geo = (id) => worlds.get(id).geography;
const timeline = (id) => geo(id + "-timeline");
const event = (g, id) => g.events.find((e) => e.id === id);
const book = (id, title) => worlds.get(id).books.find((b) => b.title === title);
const route = (b, name) => b.routes.find((r) => r.name === name);
function cites(container, item, pattern) {
  const urls = (item.refs || []).map((i) => container.sources[i]);
  assert.ok(urls.some((u) => pattern.test(u)), item.name + " needs a matching source");
}

test("Broken Earth volume arcs follow the chapter sequence while Essun’s life follows story time", () => {
  const w = worlds.get("broken-earth-timeline");
  const byName = new Map(w.geography.events.map((e) => [e.name, e]));
  for (const b of w.books) {
    const arc = route(b, b.title + " · Arc");
    const selected = w.geography.events.filter((e) => e.books.includes(b.title)).sort((a, b) => a.at[0] - b.at[0]);
    assert.deepEqual(arc.stops, selected.map((e) => e.name));
    assert.ok(selected.every((e) => e.refs?.length));
  }
  const chapters = w.books.map((b) => b.routes[0].stops.map((s) => byName.get(s).id));
  assert.deepEqual(chapters[0].slice(0, 4), ["be-rifting-day", "be-tirimo-tragedy", "be-palela-taken", "be-allia-mission"]);
  assert.deepEqual(chapters[0].slice(-2), ["be-meov-raid", "be-reunion"]);
  assert.deepEqual(chapters[1].slice(-2), ["be-obelisk-gate", "be-jija-silver"]);
  assert.deepEqual(chapters[2].slice(1, 4), ["be-vehimal-core", "be-briar-patch", "be-rennanis-trek"]);
  const life = route(w.books[0], "Essun").stops.map((s) => byName.get(s).t);
  assert.deepEqual(life, [...life].sort((a, b) => a - b));
});

test("Dune records Tanidia as Jessica’s mother and keeps the prequel alias disputed", () => {
  const g = geo("dune-genealogy");
  const mother = g.nodes.find((n) => n.name === "Tanidia Nerus");
  assert.equal(mother.status, "canonical");
  cites(g, mother, /dunenewsnet/);
  const parents = g.unions.find((u) => u.children?.includes("lady_jessica"));
  assert.deepEqual([...parents.partners].sort(), ["baron_harkonnen", mother.id]);
  assert.equal(parents.certainty, "canonical");
  assert.ok(g.edges.some((e) => e.from === mother.id && e.to === "mohiam" && e.kind === "identity" && e.certainty === "disputed"));
  assert.ok(!g.edges.some((e) => e.from === "mohiam" && e.to === "lady_jessica"));
  assert.ok(!g.unions.some((u) => u.partners.includes("mohiam")));
});

test("Foundation separates Gaal’s arrival and trial from Seldon’s death two years later", () => {
  const g = timeline("foundation");
  const trial = event(g, "seldon-trial"), death = event(g, "seldon-death");
  assert.ok(trial.at[0] < death.at[0]);
  assert.match(trial.date, /12,067/);
  assert.match(death.date, /12,069.*1 F\.E\./);
  cites(g, death, /9780553803716/);
  for (const id of ["foundation", "foundation-trantor"]) {
    const b = book(id, "Foundation");
    for (const name of ["Gaal Dornick", "Hari Seldon"]) assert.match(route(b, name).time, /12,067/);
  }
});

test("Endymion distinguishes years since the Fall from years spent away", () => {
  const g = timeline("hyperion");
  const entry = event(g, "aenea-enters-sphinx"), exit = event(g, "aenea-emerges-sphinx");
  const af = (e) => Number(e.date.match(/(\d+) AF/)[1]);
  assert.equal(af(exit), 274);
  assert.equal(af(exit) - af(entry), 262);
  const jump = g.links.find((l) => l.from === entry.id && l.to === exit.id);
  assert.equal(jump.certainty, "inferred");
  assert.match(jump.label, /262/);
  cites(g, exit, /penguinrandomhouse/);
  for (const b of worlds.get("hyperion-timeline").books) {
    assert.doesNotMatch(JSON.stringify(b.routes), /274-yr leap|274 years (via|forward)/i);
  }
});

test("Death’s End runs the Galaxy Era alongside Earth and preserves the three distinct chapter dates", () => {
  const g = timeline("three-body");
  const points = ["galactic-humans-founded", "foil-detected", "singer-dual-vector-foil", "halo-lightspeed-escape"]
    .map((id) => event(g, id));
  for (const [i, year] of [2273, 2398, 2399, 2400].entries()) {
    assert.ok(points[i].date.includes(String(year)));
    if (i > 0) assert.ok(points[i - 1].at[0] < points[i].at[0]);
  }
  assert.ok(points[0].at[0] < event(g, "halo-city-standoff").at[0]);
  assert.ok(!g.links.some((l) => l.from === points[2].id && l.certainty === "canonical"));
  assert.ok(g.links.some((l) => l.from === points[1].id && l.to === points[3].id));
  assert.match(route(book("three-body-galaxy", "Death’s End"), "Singer").time, /Year 67/);
  assert.match(route(book("three-body-sol", "Death’s End"), "Luo Ji").time, /Year 68/);
  cites(g, points[2], /deaths-end/);
});

test("Cibola Burn keeps Naomi’s journey in orbit across both maps and the timeline", () => {
  for (const id of ["expanse", "expanse-rings"]) {
    const b = book(id, "Cibola Burn"), r = route(b, "Naomi Nagata");
    assert.ok(!r.stops.includes("First Landing"));
    assert.doesNotMatch(r.note, /gravity drugs/);
    cites(b, r, /book-comparison/);
  }
  const g = timeline("expanse");
  const naomi = g.ribbons.find((r) => r.label === "Naomi Nagata");
  const scenes = g.sessions.filter((s) => s.books.includes("Cibola Burn") && s.members.includes(naomi.id));
  assert.deepEqual(scenes.map((s) => s.eventId), ["ilus-orbit"]);
});

test("Firefall represents a global survey instead of an equatorial orbit", () => {
  assert.ok(!geo("firefall").orbits.some((o) => /Firefall/.test(o.name)));
  const b = book("firefall", "Blindsight"), swarm = route(b, "Fireflies Swarm");
  assert.ok(swarm.stops.includes("Firefall Global Survey"));
  assert.match(swarm.note, /65,536.*latitude and longitude/);
  cites(b, swarm, /Blindsight\.pdf#page=26/);
  cites(timeline("firefall"), event(timeline("firefall"), "firefall-event"), /Blindsight\.pdf#page=26/);
});

test("β-Max opens at Atlantis five years after Maelstrom and Seppuku returns to land", () => {
  const g = timeline("rifters");
  assert.equal(g.scale.segments.find((s) => s.id === "rif-maelstrom").breakAfter, true);
  const opening = event(g, "atlantis-truce");
  assert.match(opening.date, /Five years after Maelstrom/);
  cites(g, opening, /behemothbmax/);
  assert.ok(opening.at[0] < event(g, "return-ashore").at[0]);
  for (const name of ["Lenie Clarke", "Ken Lubin"]) {
    const stops = route(book("rifters", "βehemoth"), name).stops;
    assert.match(stops[0], /Atlantis/);
    assert.match(stops.at(-1), /North America/);
  }
});

test("Light Bringer credits Volga with Fá’s execution across the scene, map and genealogy", () => {
  const g = timeline("red-rising"), scene = event(g, "europa-volsung-fa-dies");
  assert.match(scene.name, /^Volga/);
  assert.equal(scene.name, g.sessions.find((s) => s.eventId === scene.id).name);
  cites(g, scene, /light-bringer-recap/);
  assert.match(route(book("red-rising", "Light Bringer"), "Volsung Fa").note, /execution to Volga/);
  assert.match(geo("red-rising-genealogy").nodes.find((n) => n.id === "volsung_fa").note, /Volga executes/);
});
