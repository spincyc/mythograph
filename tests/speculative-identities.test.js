const test = require("node:test");
const assert = require("node:assert/strict");
const middle = require("../data/middle-earth-genealogy/geography.json");
const realms = require("../data/elderlings-genealogy/geography.json");

const forms = (g, id) => g.nodes.find(n => n.id === id).forms.map(f => f.name);
const edge = (g, from, to) => g.edges.find(e => e.from === from && e.to === to);
const family = (g, child) => g.unions.find(u => u.children?.includes(child)).partners;

for (const [id, tree] of [["middle-earth", middle], ["elderlings", realms]]) {
  test(id + " cites individual biographies and references every tour stop", () => {
    const book = require("../data/" + id + "-genealogy/lineages.json");
    for (const node of tree.nodes) {
      assert.ok(node.locator.includes(" · "), node.name);
      assert.ok(node.refs?.length && node.refs.every(i => /^https:\/\//.test(tree.sources[i])), node.name);
      for (const form of node.forms || []) assert.ok(form.context && form.kind && form.name);
    }
    for (const tour of book.routes) {
      const urls = tour.refs.map(i => book.sources[i]);
      for (const stop of tour.stops) {
        const node = tree.nodes.find(n => n.name === stop);
        assert.ok(node?.refs.some(i => urls.includes(tree.sources[i])), stop);
      }
    }
  });
}
test("Tolkien keeps competing pedigrees separate from direct descent", () => {
  for (const father of ["orodreth", "fingon"]) assert.equal(edge(middle, father, "gil-galad").certainty, "disputed");
  assert.deepEqual(family(middle, "arwen").slice().sort(), ["celebrian", "elrond"]);
  assert.deepEqual(family(middle, "celebrian").slice().sort(), ["celeborn", "galadriel"]);
  for (const [a, b] of [["old-took", "pippin"], ["elros", "elendil"], ["isildur", "aragorn"]]) {
    assert.equal(edge(middle, a, b).kind, "ancestor");
  }
  assert.equal(edge(middle, "thorin", "dain").kind, "kin");
  assert.equal(edge(middle, "hurin", "tuor").kind, "kin");
  assert.equal(edge(middle, "thingol", "turin").kind, "foster");
  assert.equal(edge(middle, "elrond", "aragorn").kind, "foster");
  assert.deepEqual(forms(middle, "aragorn"), ["Estel", "Aragorn", "Thorongil", "Strider", "Elessar"]);
  assert.ok(forms(middle, "eowyn").includes("Dernhelm"));
});
test("Hobb distinguishes royal succession, use of Fitz’s body and fosterage", () => {
  assert.deepEqual(family(realms, "dutiful"), ["verity", "kettricken"]);
  assert.equal(edge(realms, "verity", "fitz").kind, "possession");
  assert.equal(edge(realms, "fitz", "dutiful").kind, "secret-parent");
  assert.ok(!realms.unions.some(u => ["fitz", "kettricken"].every(id => u.partners.includes(id))));
  for (const p of ["fitz", "molly"]) assert.equal(edge(realms, p, "nettle").kind, "parent");
  assert.equal(edge(realms, "burrich", "nettle").kind, "foster");
  assert.equal(edge(realms, "fool", "bee").certainty, "inferred");
});
test("Hobb’s aliases, stone creatures, dragons and namesakes stay distinct", () => {
  for (const name of ["Amber", "Lord Golden", "Beloved"]) assert.ok(forms(realms, "fool").includes(name));
  for (const p of ["fool", "fitz", "nighteyes"]) assert.equal(edge(realms, p, "wolf-west").kind, "composite");
  for (const p of ["verity", "kettle"]) assert.equal(edge(realms, p, "verity-dragon").kind, "composite");
  assert.ok(forms(realms, "sintara").includes("Sisarqua"));
  assert.ok(forms(realms, "sintara").includes("Skymaw"));
  assert.ok(edge(realms, "sintara", "thymara"));
  assert.equal(edge(realms, "tintaglia", "thymara"), undefined);
  assert.deepEqual(family(realms, "kennitsson"), ["kennit", "etta"]);
  assert.equal(realms.nodes.find(n => n.id === "paragon").kind, "artifact");
  assert.equal(realms.nodes.find(n => n.id === "kennitsson").kind, "person");
});
