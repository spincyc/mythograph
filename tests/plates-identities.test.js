const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");

const ids = ["wheel-of-time-genealogy", "red-rising-genealogy"];
const worlds = new Map(compile({ ids }).worlds.map((w) => [w.id, w]));
const [wheel, rising] = ids.map((id) => worlds.get(id).geography);
const person = (g, id) => g.nodes.find((n) => n.id === id);
const forms = (g, id) => (person(g, id).forms || []).map((form) => form.name);
const edge = (g, from, to) => g.edges.find((e) => e.from === from && e.to === to);
function parents(g, child) {
  return g.unions.find((u) => u.children?.includes(child)).partners.slice().sort();
}

test("each family record has a locator, direct evidence and navigable lineage stops", () => {
  for (const w of worlds.values()) {
    const g = w.geography;
    const names = new Set(g.nodes.map((n) => n.name));
    for (const n of g.nodes) {
      assert.match(n.locator, / · /, n.name);
      assert.ok(n.refs?.some((i) => new URL(g.sources[i]).pathname !== "/"), n.name);
    }
    for (const route of w.books[0].routes) {
      for (const name of route.stops) assert.ok(names.has(name), name);
      assert.ok(route.refs.length > 1, route.name);
    }
  }
});

test("the Dragon's rebirth, the exchange of bodies and the two souls of Slayer stay distinct", () => {
  assert.deepEqual(forms(wheel, "moridin"), ["Elan Morin Tedronai", "Ishamael", "Ba'alzamon", "Moridin"]);
  assert.equal(edge(wheel, "lews-therin", "rand").kind, "reincarnation");
  assert.equal(edge(wheel, "rand", "moridin").kind, "possession");
  assert.equal(person(wheel, "slayer").kind, "composite");
  for (const id of ["luc", "isam"]) assert.equal(edge(wheel, id, "slayer").kind, "composite");
  assert.equal(edge(wheel, "akarrin-line", "isam").kind, "kin");
  assert.equal(edge(wheel, "hawkwing", "tuon").kind, "ancestor");
  assert.equal(forms(wheel, "tuon").at(-1), "Fortuona Athaem Devi Paendrag");
});

test("Galad links two sets of half-siblings, and Rand has birth and adoptive parents", () => {
  assert.deepEqual(parents(wheel, "galad"), ["taringail", "tigraine"]);
  assert.deepEqual(parents(wheel, "rand"), ["janduin", "tigraine"]);
  assert.deepEqual(parents(wheel, "elayne"), ["morgase", "taringail"]);
  assert.deepEqual(parents(wheel, "gawyn"), parents(wheel, "elayne"));
  for (const id of ["tam", "kari"]) assert.equal(edge(wheel, id, "rand").kind, "adoptive");
  assert.ok(forms(wheel, "tigraine").includes("Shaiel"));
  assert.ok(forms(wheel, "min").includes("Jaisi Trakand"));
  assert.ok(forms(wheel, "rand").includes("Tomas Trakand"));
  assert.equal(edge(wheel, "min", "rand").kind, "liaison");
});

test("the two holders of Ares and the clone of Adrius are different people", () => {
  for (const id of ["fitchner_barca", "sevro_barca"]) assert.ok(forms(rising, id).includes("Ares"));
  assert.deepEqual(parents(rising, "sevro_barca"), ["bryn_barca", "fitchner_barca"]);
  assert.equal(edge(rising, "adrius_augustus", "abomination").kind, "clone");
  assert.equal(edge(rising, "lilath_faran", "abomination").kind, "creation");
  assert.equal(person(rising, "abomination").kind, "clone");
  assert.ok(forms(rising, "adrius_augustus").includes("Lucian"));
  assert.ok(forms(rising, "darrow").includes("Darrow au Andromedus"));
});

test("Barca has three daughters and a son despite the youngest daughter's two recorded names", () => {
  const family = rising.unions.find((u) => u.partners.includes("sevro_barca"));
  assert.deepEqual(family.children, ["electra_barca", "calypso_barca", "diana_barca", "ulysses_barca"]);
  assert.deepEqual(forms(rising, "diana_barca"), ["Diana au Barca", "Selene au Barca"]);
  assert.match(person(rising, "antonia_julii").note, /Aja carries out/);
});

test("namesakes, cover identities and disputed paternity survive the Solar War", () => {
  assert.deepEqual(parents(rising, "pax_augustus"), ["darrow", "virginia_augustus"]);
  assert.deepEqual(parents(rising, "pax_telemanus"), ["kavax_telemanus", "niobe_telemanus"]);
  assert.ok(forms(rising, "cassius_bellona").includes("Regulus au Janus"));
  assert.ok(forms(rising, "lysander_lune").includes("Castor au Janus"));
  assert.equal(edge(rising, "lorn_arcos", "alexandar_arcos").kind, "ancestor");
  assert.ok(forms(rising, "atlas_raa").includes("Helios au Lux"));
  assert.equal(edge(rising, "volsung_fa", "ragnar_volarus").certainty, "canonical");
  assert.equal(edge(rising, "volsung_fa", "sefi_quiet").certainty, "disputed");
  assert.equal(edge(rising, "ephraim_horn", "volga_fjorgan").kind, "foster");
  assert.equal(edge(rising, "ragnar_volarus", "volga_fjorgan").kind, "eugenics");
});
