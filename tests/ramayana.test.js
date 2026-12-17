const assert = require("node:assert/strict");
const { test } = require("node:test");
const { lintCanon } = require("../tools/lint-canon");
const [land, time, kin, flight] = require("./companion")(
  "ramayana", "ramayana", "ramayana-timeline", "ramayana-kin", "ramayana-flight"
);
const [expanded, shorter] = land.books[0].routes;
const item = id => flight.geography.spec.find(m => m.id === id);
const event = id => time.geography.events.find(e => e.id === id);

test("The flight shows the high ground and rivers without adding a stop at Maināka", () => {
  const { settlements, titles } = land.places;
  const { coast, ridges, rivers } = land.land;
  const near = (lines, [x, y], radius) =>
    lines.some(line => line.some(([u, v]) => Math.hypot(x - u, y - v) < radius));
  assert.equal(land.geography.allEstimated, true);
  assert.match(land.books[0].limits, /schematic/);
  for (const sight of ["Laṅkā", "Ṛśyamūka", "Citrakūṭa"]) {
    assert.ok(near(ridges, settlements[sight], 125), sight);
  }
  for (const name of ["Gaṅgā", "Godāvarī"]) {
    assert.ok(near(rivers, titles[name], 55), name);
    assert.ok(expanded.visits.some(v => v.note.includes(name)), name);
  }
  assert.equal(coast.length, 2);
  assert.match(expanded.visits.find(v => v.id === "yuddha/bridge").note, /Maināka/);
  assert.ok(!expanded.stops.includes("Maināka"));
});

test("Only the longer flight halts between Kiṣkindhā and Ṛśyamūka", () => {
  assert.deepEqual(shorter.stops, ["Kiṣkindhā", "Ṛśyamūka", "Pampā"]);
  assert.deepEqual(expanded.stops.slice(2, 6), ["Kiṣkindhā", "The halt", "Ṛśyamūka", "Pampā"]);
  for (const route of [expanded, shorter]) {
    const city = route.visits.find(v => v.place === "Kiṣkindhā");
    assert.match(city.locator, /IV.XXVI/);
    assert.match(city.note, /outside|refused to enter/);
  }
  const halt = expanded.visits.find(v => v.id === "yuddha/halt");
  assert.match(halt.locator, /Yuddha 123.26–37/);
  assert.deepEqual(halt.links.map(l => l.hash), ["#ramayana-timeline?event=boarding", "#ramayana-flight?item=board"]);
  assert.match(item("board").note, /clockwise/);
  assert.equal(item("board").locator, "Yuddha 123.36");
  assert.equal(item("board").shape, "square");
  assert.equal(item("short").shape, "ring");
});

test("The longer passage adds a chain of invitations, separate from Griffith’s account", () => {
  const links = flight.geography.spec.filter(m => m.mark === "link");
  function sequence(first) {
    const path = [first];
    for (const hop of links.filter(m => m.refs[0] === item(first).refs[0])) {
      assert.equal(hop.from, path.at(-1));
      path.push(hop.to);
    }
    return path;
  }
  assert.deepEqual(sequence("short"), ["short", "mountain", "water"]);
  assert.deepEqual(sequence("city"), ["city", "request", "halt", "relay", "call", "board", "rise", "pampa"]);
  assert.match(item("note").locator, /note 1023/);
  assert.match(item("chariot").note, /horse-drawn/);
  assert.match(flight.geography.sources[item("board").refs[0]], /yuddhaitrans123/);
  assert.match(flight.geography.sources[item("short").refs[0]], /Ram06/);
});

test("Sītā interrupts the look back and Rāma resumes it after the women board", () => {
  assert.equal(event("city").t, event("valin").t);
  assert.equal(event("pact").t, event("alliance").t);
  assert.ok(event("request").t > event("takeoff").t);
  assert.ok(event("boarding").t > event("request").t);
  assert.ok(event("pact").order > event("boarding").order);
  assert.ok(event("pact").t < event("boarding").t);
  assert.match(event("receive").note, /ring/);
  assert.match(event("jewel").note, /jewel/);
  assert.equal(event("plea").t, event("brother").t);
  assert.ok(event("restore").t > event("sight").t);
});

test("Four sons and four marriages leave room for an honorary brother", () => {
  const { edges, unions, nodes } = kin.geography;
  const ties = from => edges.filter(e => e.from === from);
  assert.deepEqual(ties("king").filter(e => e.kind === "parent").map(e => e.to),
    ["rama", "bharata", "lakshmana", "shatrughna"]);
  assert.equal(ties("bharata").find(e => e.to === "sugriva").kind, "bond");
  assert.equal(ties("janaka")[0].kind, "adoptive");
  assert.equal(unions.length, 4);
  assert.deepEqual(unions.find(u => u.partners.includes("sita")).children, ["kusha", "lava"]);
  assert.deepEqual(nodes.filter(n => n.generation === 2).map(n => n.id), ["kusha", "lava"]);
});

test("The links resolve across the four views and each passage carries its source", () => {
  const worlds = [land, time, kin, flight];
  assert.deepEqual(lintCanon({ worlds, chapters: {}, comparisons: { atlases: [] }, tours: { tours: [] } }), []);
  for (const w of worlds) {
    const g = w.geography;
    const items = g.events || g.nodes || g.spec?.filter(m => m.id) || w.books[0].routes.flatMap(r => r.visits);
    for (const e of items) {
      assert.ok(e.note && e.locator && e.refs.length && e.refs.every(i => g.sources[i]));
      if (g.chart === "timeline" || g.chart === "diagram") assert.deepEqual(e.books, [w.title]);
    }
  }
});
