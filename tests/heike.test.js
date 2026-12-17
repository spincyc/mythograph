const test = require("node:test");
const assert = require("node:assert/strict");
const { routes, sources } = require("../data/heike/book-01.json");
const { estimates, settlements } = require("../data/heike/places.json");
const passages = require("../data/heike/passages.json");

const route = name => routes.find(r => r.name === name);
const visit = id => routes.flatMap(r => r.visits).find(v => v.id === id);
const cites = (id, section) => visit(id).refs.some(i => sources[i] === "https://www.koten.net/heike/gen/" + section + "/");

test("the court returns in 1180 and flees by a different route in 1183", () => {
  assert.deepEqual(route("The capital moves").stops, ["Kyoto", "Fukuhara", "Kyoto"]);
  assert.deepEqual(route("The Heike leave the capital").stops, [
    "Rokuhara", "Fukuhara", "Dazaifu", "Usa", "Dazaifu", "Hakozaki", "Yanagi-ga-ura", "Yashima",
  ]);
  assert.ok(cites("flight/prayer", 117));
  assert.equal(passages.find(p => p.from === "Fukuhara" && p.to === "Dazaifu").mode, "sea");
  assert.deepEqual(route("The Heike at Mizushima").stops, ["Yashima", "Mizushima", "Yashima"]);
});

test("the two fleets meet at Dan-no-ura with the current running against the Genji", () => {
  assert.deepEqual(route("The last voyage").stops, ["Yashima", "Hikoshima", "Dan-no-ura"]);
  assert.deepEqual(route("The Genji at Dan-no-ura").stops, ["Oitsu", "Dan-no-ura"]);
  assert.ok(settlements.Hikoshima.at[0] < settlements["Dan-no-ura"].at[0]);
  assert.ok(settlements["Dan-no-ura"].at[0] < estimates.Oitsu[0]);
  assert.match(visit("genji/water").note, /current pushes the Genji back and carries the Heike forward/);
  assert.ok(cites("genji/water", 167));
  assert.match(visit("voyage/antoku").note, /eight.*east.*Ise.*west.*pray/);
  assert.ok(cites("warriors/banners", 171));
});

test("the two treasures and Kenreimon’in have different destinations after Akashi", () => {
  assert.deepEqual(route("The return").stops, ["Dan-no-ura", "Akashi", "Toba", "Kyoto"]);
  assert.deepEqual(route("Kenreimon’in").stops, ["Dan-no-ura", "Akashi", "Yoshida", "Ōhara"]);
  assert.match(visit("treasures/found").note, /mirror.*jewel.*sword disappears/);
  assert.match(visit("mother/dream").note, /Dragon King’s palace/);
  assert.match(visit("mother/hut").note, /1191/);
  assert.ok(cites("mother/hut", 190));
});
