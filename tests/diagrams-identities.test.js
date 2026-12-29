const test = require("node:test");
const assert = require("node:assert/strict");
const dark = require("../data/dark-genealogy/geography.json");
const solar = require("../data/solar-cycle-genealogy/geography.json");
const { isPrintCitation } = require("../tools/cite-check");

const person = (g, id) => g.nodes.find((e) => e.id === id);
const edge = (g, a, b) => g.edges.find((e) => e.from === a && e.to === b);
const forms = (g, id) => person(g, id).forms.map((f) => f.name);

test("Every Dark and Solar Cycle identity has evidence in the right catalogue", () => {
  for (const g of [dark, solar]) {
    for (const node of g.nodes) {
      assert.ok(node.locator && node.note && node.refs.length, node.id);
      for (const ref of node.refs) {
        const src = g.sources[ref];
        assert.ok(
          typeof src === "string" && (/^https?:\/\//.test(src) || isPrintCitation(src)),
          `${node.id}: source[${ref}] must be an HTTP(S) URL or structured print citation`,
        );
      }
      for (const form of node.forms || []) assert.ok(form.context, form.name);
    }
  }
});

test("Dark separates an assumed identity, two ages of one traveler and a mirror counterpart", () => {
  assert.deepEqual(forms(dark, "aleksander"), ["Boris Niewald", "Aleksander Köhler", "Aleksander Tiedemann"]);
  assert.equal(person(dark, "aleksander").forms[1].kind, "disguise");
  assert.deepEqual(forms(dark, "jonas"), ["Jonas Kahnwald", "The Stranger", "Adam"]);
  assert.equal(edge(dark, "mikkel", "michael").kind, "identity");
  assert.equal(edge(dark, "martha", "alt-martha").kind, "world-split");
  assert.equal(edge(dark, "alt-martha", "eva").kind, "identity");
  assert.equal(edge(dark, "jonas", "unknown").kind, "parent");
  assert.equal(edge(dark, "alt-martha", "unknown").kind, "parent");
});

test("Dark distinguishes the two clockmakers and corrects the Doppler and Tiedemann lines", () => {
  assert.equal(person(dark, "ulla").name, "Ulla Schmidt");
  assert.equal(edge(dark, "regina", "bartosz").kind, "parent");
  assert.equal(edge(dark, "tronte", "regina").certainty, "false-belief");
  assert.equal(edge(dark, "hg-clockmaker", "charlotte").kind, "adoptive");
  assert.equal(edge(dark, "hg-tannhaus", "marek").kind, "parent");
  assert.equal(edge(dark, "hg-tannhaus", "charlotte"), undefined);
});

test("In Viron a borrowed name, a memory transfer and an adoption have different consequences", () => {
  assert.equal(edge(solar, "maytera-marble", "maytera-rose").kind, "substitution");
  assert.equal(edge(solar, "maytera-rose", "maytera-marble").kind, "memory-transfer");
  assert.deepEqual(forms(solar, "maytera-marble"), ["Magnesia", "Maytera Marble", "Rose-Marble", "Molybdenum"]);
  assert.equal(edge(solar, "blood", "mucor").kind, "adoptive");
  assert.equal(edge(solar, "calde-tussah", "patera-silk").kind, "adoptive");
  assert.equal(edge(solar, "calde-tussah", "chenille").kind, "biological");
});

test("Short Sun retains the narrator’s local names and the family Jahlee describes on Lizard", () => {
  assert.ok(forms(solar, "silkhorn").includes("Incanto"));
  assert.ok(forms(solar, "silkhorn").includes("Rajan of Gaon"));
  assert.equal(person(solar, "silkhorn").status, "disputed");
  assert.equal(edge(solar, "jahlee", "krait").kind, "parent");
  assert.equal(edge(solar, "horn", "krait").kind, "adoptive");
  assert.equal(edge(solar, "silkhorn", "jahlee").kind, "adoptive");
  // Divine possession (Scylla -> Oreb) lives in sources/solar-cycle/entities.json and Tier 2 solar-whorl-pantheon,
  // keeping Tier 1 solar-cycle-genealogy strictly canonical bloodlines/adoption/scans.
  const scEntities = require("../sources/solar-cycle/entities.json");
  assert.ok(scEntities.relationships.some((r) => r.from_id === "scylla" && r.to_id === "oreb" && r.kind === "possession"));
  const pantheon = require("../data/solar-whorl-pantheon/places.json");
  assert.ok(Object.keys(pantheon.titles || {}).some((t) => /Oreb/i.test(t)));
});
