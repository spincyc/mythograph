const test = require("node:test");
const assert = require("node:assert/strict");

const read = (id, file = "geography.json") => require("../data/" + id + "/" + file);
const family = (id) => read(id + "-genealogy");
const person = (g, id) => g.nodes.find((n) => n.id === id);
const forms = (g, id) => person(g, id).forms.map((f) => f.name);
const edge = (g, a, b) => g.edges.find((e) => e.from === a && e.to === b);
const volumes = (id) => read(id, "map.json").books.map((file) => read(id, file));
const route = (v, name) => v.routes.find((r) => r.name === name);

test("Family records cite their own sources and locate the scene or cast entry", () => {
  for (const id of ["first-law", "second-apocalypse", "green-bone"]) {
    const g = family(id);
    for (const n of g.nodes) {
      assert.ok(n.refs.length && n.refs.every((i) => g.sources[i]?.startsWith("https://")), n.name);
      assert.ok(n.locator && n.note, n.name);
      for (const f of n.forms || []) assert.ok(f.name && f.kind && f.context);
    }
  }
});

test("The First Law distinguishes a disguise, alternate names, namesakes and uncertain parentage", () => {
  const g = family("first-law");
  assert.ok(forms(g, "tolomei").includes(person(g, "quai").name));
  assert.equal(edge(g, "tolomei", "quai").kind, "substitution");
  assert.ok(forms(g, "bayaz").includes("Bialoveld"));
  assert.ok(forms(g, "glokta").includes("The Weaver"));
  assert.ok(forms(g, "logen").includes("Lamb"));
  assert.equal(edge(g, "shivers", "jappo").certainty, "inferred");
  const twins = g.unions.find((u) => u.partners.includes("leo")).children.map((id) => person(g, id).name);
  assert.deepEqual(twins, ["Harod dan Brock", "Ardee dan Brock"]);
});

test("The two Moënghuses and two No-God activations have different connections", () => {
  const g = family("second-apocalypse");
  assert.ok(forms(g, "moenghus-elder").includes("Mallahet"));
  assert.ok(!forms(g, "moenghus-younger").includes("Mallahet"));
  assert.equal(edge(g, "kellhus", "moenghus-younger").kind, "adoptive");
  assert.equal(edge(g, "serwe", "moenghus-younger").kind, "parent");
  assert.equal(edge(g, "nau-cayuti", "no-god-first").kind, "composite");
  assert.equal(edge(g, "kelmomas", "no-god-second").kind, "composite");
  assert.match(person(g, "maithanet").note, /kills Inrilatas/);
  assert.match(person(g, "mimara-child").note, /survives/);
  assert.match(person(g, "twin-child").note, /stillborn/);
});

test("The Green Bone cast distinguishes biological and adoptive parents and the Maik brothers’ offices", () => {
  const g = family("green-bone");
  assert.equal(edge(g, "kaul-hilo", "kaul-niko").kind, "adoptive");
  assert.equal(edge(g, "ayt-eodo", "ayt-ato").kind, "parent");
  assert.ok(forms(g, "ayt-ato").includes("Koben Ato"));
  assert.match(person(g, "maik-tar").note, /younger brother/);
  assert.match(person(g, "maik-kehn").note, /older brother/);
  const papi = g.nodes.find((n) => n.name === "Woon Papidonwa");
  assert.deepEqual(forms(g, papi.id), ["Pillarman to Kaul Lan", "Weather Man’s Shadow", "Sealgiver"]);
  assert.equal(g.nodes.find((n) => n.name === "Woon Tia").epithet, "Shae’s daughter");
});

test("Janloon and Kekon tours respect the volumes, office changes and distinct locations", () => {
  const city = volumes("green-bone-janloon");
  const world = volumes("green-bone");
  for (const books of [world, city]) {
    assert.doesNotMatch(JSON.stringify(books), /Woon Papen|Kaitra|Steppenland|Post-War/i);
    assert.doesNotMatch(JSON.stringify(books[2]), /Maik Kehn/);
    assert.match(route(books[1], "Maik Kehn").note, /bomb/);
    for (const b of books) for (const r of b.routes) {
      assert.ok(r.refs.length && r.refs.every((i) => b.sources[i]?.startsWith("https://")), r.name);
    }
  }
  assert.deepEqual(route(world[1], "Kaul Niko").stops, ["Lybon", "Janloon"]);
  assert.ok(route(world[2], "Emery Anden").stops.includes("Uwiwa Islands"));
  assert.deepEqual(route(world[0], "Kaul Wen").stops, ["Janloon", "Euman Island"]);
  assert.match(route(city[0], "Lott Jinrhu").note, /student|studies/);
  assert.ok(route(city[1], "Ayt Mada").stops.includes("Juro Wood"));
  assert.equal(route(city[1], "Bero").stops[0], "Heaven Awaiting Cemetery");
});
