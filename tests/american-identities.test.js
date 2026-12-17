const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");

const ids = ["vineland", "little-big", "asoiaf"].map((id) => id + "-genealogy");
const worlds = compile({ ids }).worlds;
const tree = (id) => worlds.find((world) => world.id === id + "-genealogy").geography;
const person = (tree, id) => tree.nodes.find((node) => node.id === id);
const link = (tree, from, to) => tree.edges.find((edge) => edge.from === from && edge.to === to);

test("Each family entry has a passage or scene and its own source references", () => {
  for (const { geography: g } of worlds) {
    for (const node of g.nodes) {
      assert.ok(node.locator && node.note && node.refs?.length, node.id);
      for (const ref of node.refs) assert.match(g.sources[ref], /^https:\/\//);
    }
  }
});

test("Vineland distinguishes fatherhood, foster care and the inference across novels", () => {
  const g = tree("vineland");
  const family = g.unions.find((u) => u.partners.includes("reef-traverse"));
  assert.ok(family.children.includes("jesse-traverse"));
  assert.equal(link(g, "frank-traverse", "jesse-traverse").kind, "foster");
  const cross = link(g, "jesse-traverse", "jess-traverse");
  assert.equal(cross.kind, "identity");
  assert.equal(cross.certainty, "inferred");
  assert.equal(link(g, "brock-vond", "prairie-wheeler").certainty, "disputed");
  assert.ok(g.unions.every((u) => !u.children?.includes("traverse-becker-clan")));
});

test("DL impersonates Frenesi and mistakes Takeshi for Vond in Tokyo", () => {
  const g = tree("vineland");
  const dl = person(g, "dl-chastain");
  assert.ok(dl.aliases.includes("Darryl Louise Chastain"));
  assert.ok(dl.forms.some((f) => f.kind === "disguise" && /Frenesi/.test(f.name)));
  assert.ok(!dl.aliases.includes("Frenesi Gates"));
  assert.equal(link(g, "takeshi", "brock-vond").kind, "substitution");
  const parents = g.unions.find((u) => u.children?.includes(dl.id)).partners;
  assert.ok(parents.some((id) => person(g, id).name === "Norleen Chastain"));
});

test("George descends from Timmie Willie through Stanley and Lilac has a substitute", () => {
  const g = tree("little-big");
  assert.ok(g.unions.find((u) => u.partners.includes("alex-mouse")).children.includes("stanley-mouse"));
  const parents = g.edges.filter((e) => e.kind === "parent" && e.to === "george-mouse");
  assert.deepEqual(parents.map((e) => e.from).sort(), ["phyllis-townes", "stanley-mouse"]);
  assert.equal(link(g, "changeling", "lilac").kind, "substitution");
  assert.equal(link(g, "smoky", "lilac").certainty, "false-belief");
  assert.equal(link(g, "george-mouse", "lilac").certainty, "canonical");
});

test("August becomes Grandfather Trout while the two Auberons remain distinct", () => {
  const g = tree("little-big");
  const august = person(g, "august-drinkwater");
  assert.deepEqual(august.routeNames, ["August Drinkwater", "Grandfather Trout"]);
  assert.ok(august.forms.some((f) => f.kind === "transformation" && f.name === "Grandfather Trout"));
  assert.equal(link(g, "oliver-hawksquill", "ariel-hawksquill").kind, "ancestor");
  assert.equal(link(g, "john-drinkwater", "uncle-auberon").kind, "adoptive");
  assert.ok(g.unions.some((u) => u.partners.includes("smoky") && u.children.includes("auberon-ii")));
});

test("The same Catelyn returns as Stoneheart, while Arya has her own disguises", () => {
  const g = tree("asoiaf");
  const cat = person(g, "catelyn");
  assert.deepEqual(cat.routeNames, ["Catelyn Stark", "Lady Stoneheart"]);
  assert.ok(cat.forms.some((f) => f.kind === "transformation" && f.name === "Lady Stoneheart"));
  const arya = person(g, "arya");
  assert.ok(!arya.aliases.includes("Jeyne Poole"));
  assert.ok(arya.forms.some((f) => f.name === "Cat of the Canals" && f.kind === "disguise"));
  const winterfell = g.unions.find((u) => u.partners.includes("eddard") && u.partners.includes("catelyn"));
  assert.equal(winterfell.certainty, "canonical");
  assert.deepEqual(winterfell.children, ["robb", "sansa", "arya", "bran", "rickon"]);
});

test("Aegon’s exchange remains disputed and the royal children have distinct public parentage", () => {
  const g = tree("asoiaf");
  const royal = g.unions.find((u) => u.partners.includes("elia"));
  assert.deepEqual(royal.children, ["rhaenys", "aegon-infant"]);
  const exchange = link(g, "aegon-infant", "young-griff");
  assert.equal(exchange.kind, "identity");
  assert.equal(exchange.certainty, "disputed");
  assert.equal(link(g, "daemon-i", "young-griff").kind, "ancestor");
  const twins = g.unions.find((u) => u.partners.includes("jaime") && u.partners.includes("cersei"));
  assert.equal(twins.certainty, "canonical");
  assert.deepEqual(twins.children, ["joffrey", "myrcella", "tommen"]);
  for (const child of twins.children) assert.equal(link(g, "robert", child).certainty, "false-belief");
  const wedding = g.unions.find((u) => u.partners.includes("robert") && u.partners.includes("cersei"));
  assert.ok(!wedding.children?.length);
});
