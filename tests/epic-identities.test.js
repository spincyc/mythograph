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

const srcEntities = require("../sources/malazan/entities.json");

test("the two founders ascend without duplicating either person", () => {
  for (const [id, expectedForms, labels] of [
    ["dancer", ["Dorin Rav", "Cotillion", "The Rope"], ["Dancer", "Cotillion"]],
    ["kellanved", ["Wu", "Shadowthrone", "Ammanas"], ["Kellanved", "Shadowthrone"]],
  ]) {
    const person = byId(id);
    const formNames = person.forms.map((f) => f.name);
    for (const f of expectedForms) assert.ok(formNames.includes(f), `${id} form ${f}`);
    for (const label of labels) {
      assert.ok(person.routeNames.includes(label), `${id} routeName ${label}`);
      assert.equal(nodes.filter((n) => n.name === label || n.aliases?.includes(label) || n.routeNames?.includes(label)).length, 1);
    }
  }
});

test("a host remains distinct from the possessor and a fragment from its source", () => {
  assert.equal(edge("dancer", "sorry").kind, "possession");
  assert.ok(byId("sorry"), "host remains distinct node from possessor");
  assert.equal(edge("tattersail", "silverfox").kind, "rebirth");
  assert.equal(edge("mhybe", "silverfox").kind, "parent");
  assert.equal(edge("silverfox", "bellurdan").kind, "identity");
  assert.equal(edge("silverfox", "nightchill").kind, "identity");
  // Archival entities retain K’rul/Keruli and Bellurdan/Dying God separately without collapsing hosts
  assert.ok(srcEntities.entities.some((e) => e.id === "bellurdan"));
  assert.ok(srcEntities.entities.some((e) => /krul|k-rul/i.test(e.id) || /Keruli/i.test(JSON.stringify(e))));
});

test("repeated names, contested parentage and adoptive relationships survive compilation", () => {
  assert.ok(edge("anomander-rake", "nimander"));
  assert.equal(unions.find((u) => u.children?.includes("phaed")), undefined);
  for (const child of ["lady-envy", "spite", "malice"]) {
    assert.equal(edge("draconus", child).kind, "parent");
  }
  assert.equal(edge("felisin-paran", "felisin-younger").kind, "adoptive");
  assert.equal(edge("sandalath-drukorlat", "korlat").kind, "parent");
  assert.ok(byId("rant"), "Rant stands on the canonical tree");
});
