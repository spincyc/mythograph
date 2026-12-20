const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");
const { weakLinks } = require("../tools/citation-domains");

const isSupportedSource = (s) =>
  typeof s === "string" &&
  weakLinks(s).length === 0 &&
  (/^https:\/\//.test(s) || (/\S.*[,·]\s*\S/u.test(s) && !/^\s*[a-z][a-z\d+.-]*:/i.test(s)));

const world = compile({ ids: ["malazan-genealogy"] }).worlds[0];
const { nodes, edges, unions, sources } = world.geography;
const byId = (id) => nodes.find((n) => n.id === id);
const edge = (from, to) => edges.find((e) => e.from === from && e.to === to);

test("Malazan cards each have an identifiable passage and a source", () => {
  for (const n of nodes) {
    assert.ok(n.locator.includes(" · ") || n.locator.includes(", "), n.name);
    assert.ok(n.refs.length, n.name);
    for (const ref of n.refs) assert.ok(isSupportedSource(sources[ref]), n.name);
  }
  const cards = new Set(nodes.map((n) => n.name));
  for (const r of world.books[0].routes) {
    for (const stop of r.stops) assert.ok(cards.has(stop), stop);
  }
});

test("the two founders ascend without duplicating either person", () => {
  for (const [id, forms, labels] of [
    ["dancer", ["Dorin Rav", "Dancer", "Cotillion", "The Rope"], ["Dancer", "Cotillion"]],
    ["kellanved", ["Wu", "Kellanved", "Shadowthrone", "Ammanas"], ["Kellanved", "Shadowthrone"]],
  ]) {
    const person = byId(id);
    assert.deepEqual(person.forms.map((f) => f.name), forms);
    assert.equal(person.forms[2].kind, "transformation");
    for (const label of labels) {
      assert.ok(person.name.includes(label) && person.routeNames.includes(label));
      assert.equal(nodes.filter((n) => n.name === label || n.aliases?.includes(label)).length, 1);
    }
  }
});

test("a host remains distinct from the possessor and a fragment from its source", () => {
  assert.equal(edge("dancer", "apsalar").kind, "possession");
  assert.equal(edge("mother-dark", "aranatha").kind, "possession");
  assert.deepEqual(byId("apsalar").forms.map((f) => f.name), ["Sorry", "Apsalar"]);
  assert.deepEqual(byId("mael").forms.map((f) => f.name), ["Mael", "Bugg"]);
  assert.ok(byId("krul").routeNames.includes("Keruli"));
  assert.equal(edge("bellurdan", "dying-god").kind, "composite");
  assert.equal(edge("pran-chole", "silverfox").kind, "creation");
  const souls = edges.filter((e) => e.to === "silverfox" && e.kind === "composite");
  assert.deepEqual(souls.map((e) => e.from).sort(), ["bellurdan", "nightchill", "tattersail"]);
});

test("repeated names, contested parentage and adoptive relationships survive compilation", () => {
  assert.ok(edge("nimander-purake", "anomander-rake"));
  assert.ok(edge("anomander-rake", "nimander-golit"));
  assert.equal(edge("anomander-rake", "phaed").certainty, "disputed");
  assert.equal(unions.find((u) => u.children?.includes("phaed")), undefined);
  for (const child of ["envy", "spite", "malice"]) {
    assert.equal(edge("olar-ethil", child).certainty, "disputed");
    assert.equal(edge("draconus", child).kind, "parent");
  }
  assert.equal(edge("felisin-paran", "felisin-younger").kind, "adoptive");
  assert.equal(edge("sarlis", "rant").kind, "parent");
  assert.equal(edge("sandalath-drukorlat", "korlat").kind, "parent");
});
