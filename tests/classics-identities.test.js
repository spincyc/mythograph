const test = require("node:test");
const assert = require("node:assert/strict");
const odyssey = require("../data/odyssey-genealogy/geography.json");
const zafon = require("../data/zafon-genealogy/geography.json");

const person = (chart, id) => chart.nodes.find((node) => node.id === id);
const names = (chart, id) => person(chart, id).forms.map((f) => f.name);

for (const [work, chart] of [["Odyssey", odyssey], ["Cemetery of Forgotten Books", zafon]]) {
  test(`${work} locates every character and attributes each form`, () => {
    for (const node of chart.nodes) {
      assert.ok(node.locator, node.name);
      assert.ok(node.refs.length, node.name);
      for (const entry of [node, ...(node.forms || [])]) {
        for (const ref of entry.refs || node.refs) assert.match(chart.sources[ref], /^https:\/\//);
      }
    }
  });
}

test("Athena’s disguises preserve the separate identity of Telemachus", () => {
  const athena = person(odyssey, "athena");
  assert.ok(athena.forms.some((f) => f.name === "Telemachus" && f.kind === "disguise"));
  assert.ok(person(odyssey, "telemachus"));
  assert.ok(odyssey.edges.some((e) => e.from === "penelope" && e.to === "telemachus"));
  assert.ok(!athena.aliases.includes("Mentor"));
  assert.ok(names(odyssey, "athena").includes("Mentor"));
});

test("Odysseus’s invented names and later genealogies remain qualified", () => {
  const identities = names(odyssey, "odysseus");
  for (const alias of ["Nobody", "Aethon", "Eperitus"]) assert.ok(identities.includes(alias));
  assert.ok(person(odyssey, "odysseus").aliases.includes("Ulysses"));
  assert.equal(odyssey.unions.find((u) => u.partners.includes("ctimene")).certainty, "inferred");
  assert.equal(odyssey.edges.find((e) => e.to === "arcesius").certainty, "disputed");
  assert.equal(odyssey.edges.find((e) => e.from === "circe" && e.to === "telegonus").certainty, "disputed");
  assert.ok(!person(odyssey, "electra").aliases.includes("Laodice"));
});

test("both Mataix sisters keep their birth family and distinct imposed identities", () => {
  const siblings = zafon.unions.find((u) => u.partners.includes("victor-mataix"));
  assert.deepEqual(siblings.children, ["ariadna-mataix", "mercedes-valls-sonia"]);
  assert.deepEqual(names(zafon, siblings.children[0]), ["Ariadna Mataix", "Victoria Ubach"]);
  assert.deepEqual(names(zafon, siblings.children[1]), ["Sonia Mataix", "Mercedes Valls"]);
  for (const [from, to] of [["miguel-ubach", siblings.children[0]], ["mauricio-valls", siblings.children[1]]]) {
    assert.ok(zafon.edges.some((e) => e.from === from && e.to === to && e.kind === "adoptive"));
  }
});

test("the two Juliáns remain distinct and Daniel has both household and biological ties", () => {
  assert.deepEqual(names(zafon, "julian-carax"), ["Laín Coubert", "Boris Laurent"]);
  assert.ok(zafon.unions.some((u) => u.partners.includes("daniel-sempere") && u.children.includes("julian-sempere")));
  assert.ok(zafon.edges.some((e) => e.from === "juan-sempere" && e.to === "daniel-sempere" && e.kind === "adoptive"));
  assert.ok(zafon.unions.some((u) => u.partners.includes("david-martin") && u.children.includes("daniel-sempere")));
  assert.deepEqual(names(zafon, "david-martin"), ["Ignatius B. Samson"]);
});
