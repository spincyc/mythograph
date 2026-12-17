const assert = require("node:assert/strict");
const { test } = require("node:test");
const { lintCanon } = require("../tools/lint-canon");
const [road, time, kin, crossing] = require("./companion")(
  "pilgrims-progress", "pilgrims-progress", "pilgrims-progress-timeline",
  "pilgrims-progress-kin", "pilgrims-progress-crossings",
);
const item = id => crossing.geography.spec.find(m => m.id === id);
const event = id => time.geography.events.find(e => e.id === id);

test("Christian returns to the arbour, then leaves a warning at the stile", () => {
  const [alone, together] = road.books[0].routes;
  assert.deepEqual(alone.stops.slice(0, 13), [
    "City of Destruction", "Slough", "Turning", "Overhanging hill", "Turning", "Wicket gate",
    "Interpreter’s house", "Cross", "Spring", "Arbour", "Hill Difficulty", "Arbour", "Hill Difficulty",
  ]);
  assert.deepEqual(together.stops.slice(0, 6), [
    "Vanity Fair", "Below Hill Lucre", "Riverside", "By-path Stile", "Doubting Castle", "By-path Stile",
  ]);
  const pause = road.passages.find(p => p.break);
  assert.equal(pause.from, "Delectable Mountains");
  assert.deepEqual(pause.names, [together.name]);
  assert.match(pause.break, /wakes/);
  assert.equal(event("prayer").date, "Saturday night");
  assert.equal(event("key").date, "Before dawn");
});

test("The two remembered roads keep the different gaps in their accounts", () => {
  const faithful = road.books[0].routes.find(r => r.name === "Faithful");
  assert.deepEqual(faithful.stops.slice(0, 2), ["City of Destruction", "Wicket gate"]);
  assert.deepEqual(faithful.stops.slice(-2), ["Vanity Fair", "Celestial Gate"]);
  const fearing = road.books[1].routes.find(r => r.name === "Fearing");
  assert.deepEqual(fearing.stops.slice(-3), ["Vanity Fair", "Enchanted Ground", "Last river"]);
  for (const route of [faithful, fearing]) {
    const gap = road.passages.find(p => p.break && p.names.includes(route.name));
    assert.equal(gap.from, "Vanity Fair");
    assert.equal(gap.to, route.stops[route.stops.indexOf(gap.from) + 1]);
    assert.ok(route.visits.every(v => v.locator && v.refs.length));
  }
});

test("Hopeful stands first and only the pair with certificates enter", () => {
  const [, together, alone] = road.books[0].routes;
  assert.deepEqual(together.stops.slice(-2), alone.stops);
  assert.ok(event("ground").t < event("promise").t);
  assert.ok(event("papers").t < event("boat").t);
  assert.deepEqual(crossing.geography.spec.filter(m => m.to === "admit").map(m => m.from), ["hope", "pilgrim"]);
  assert.equal(alone.visits[1].links[0].hash, "#pilgrims-progress-crossings?item=empty");
  assert.equal(item("empty").title, "No certificate");
  assert.match(item("support").note, /above the water/);
});

test("Six go to the castle and bring back a father and daughter", () => {
  const [company, six, mother, rescued] = road.books[1].routes;
  assert.ok(!company.stops.includes("Doubting Castle"));
  assert.equal(company.stops.at(-1), "Beulah");
  assert.deepEqual(six.stops, ["By-path Stile", "Doubting Castle", "By-path Stile"]);
  assert.equal(six.visits.at(-1).id, "six/return");
  assert.equal(six.visits.at(-1).links[0].hash, "#pilgrims-progress-crossings?item=eight");
  assert.equal(item("eight").text, "Six and two prisoners");
  assert.match(item("eight").note, /Despondency and Much-afraid/);
  assert.match(six.visits.at(-1).note, /Despondency and his daughter Much-afraid/);
  assert.ok(kin.geography.edges.some(e => e.from === "despondency" && e.to === "afraid" && e.kind === "parent"));
  assert.equal(mother.stops.at(-1), "Celestial Gate");
  assert.equal(rescued.stops.at(-1), "Last river");
  assert.equal(event("demolition").date, "Seven days");
  assert.equal(event("song").note, item("sing").note);
  assert.match(event("sons").note, /leaves before seeing/);
});

test("The two readings of the second son make four sons in either case", () => {
  const { nodes, unions, edges } = kin.geography;
  const sons = unions.find(u => u.partners.includes("christiana")).children;
  assert.deepEqual([...sons].sort(), ["james", "joseph", "matthew", "samuel"]);
  const samuel = nodes.find(n => n.id === "samuel");
  assert.deepEqual(samuel.aliases, ["Simon"]);
  assert.deepEqual(samuel.refs, [0, 1]);
  assert.ok(!nodes.some(n => n.name === "Simon"));
  assert.ok(unions.some(u => u.partners.join() === "samuel,grace"));
  assert.deepEqual(edges.filter(e => e.kind === "parent").map(e => e.to), [
    "phoebe", "grace", "martha", "afraid", "father", "christian", "heir",
  ]);
  assert.match(event("nursery").locator, /13339/);
  assert.match(event("nursery").note, /never describes the handover/);
});

test("The two sets of children have different roles in Stand-fast’s last request", () => {
  const { nodes, unions } = kin.geography;
  const other = unions.find(u => u.partners.includes("stand"));
  assert.deepEqual(other.children, ["five"]);
  assert.equal(nodes.find(n => n.id === "five").name, "Five children");
  const branches = nodes.filter(n => n.id.startsWith("line-"));
  assert.equal(branches.length, 4);
  assert.ok(branches.every(n => n.kind === "lineage" && n.status === "inferred"));
  assert.match(event("message").note, /five children/);
  assert.ok(event("message").t < event("sons").t);
  const stand = road.books[1].routes.find(r => r.name === "Stand-fast");
  assert.deepEqual(stand.stops, ["Enchanted Ground", "Beulah", "Last river"]);
});

test("Every link from Bunyan’s road reaches a cited passage in its own part", () => {
  const worlds = [road, time, kin, crossing];
  assert.deepEqual(lintCanon({ worlds, chapters: {}, comparisons: { atlases: [] }, tours: { tours: [] } }), []);
  for (const b of road.books) for (const route of b.routes) for (const v of route.visits) {
    for (const { hash } of v.links) {
      const [sheet, key, id] = hash.slice(1).split(/[?=]/);
      const target = key === "event" ? event(id) : item(id);
      assert.equal(sheet, key === "event" ? time.id : crossing.id);
      assert.deepEqual(target.books, [b.title]);
      assert.ok(target.locator && target.refs.length);
    }
  }
});
