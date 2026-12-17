const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");

const { worlds: [sheet] } = compile({ spec: require.resolve("../data/pride-and-prejudice/map.json") });
const { geography, places, books: [book], passages } = sheet;
const point = name => places.estimates[name] ?? places.settlements[name];
const distance = ([x, y], [u, v]) => Math.hypot(u - x, v - y);
const stops = name => book.routes.find(r => r.name === name).stops;
const leg = (from, to) => passages.find(p => p.from === from && p.to === to);
const herts = "Longbourn and Meryton";

test("Elizabeth walks one mile with her sisters and continues alone to Netherfield", () => {
  const walk = stops("Elizabeth, on foot to Netherfield");
  assert.deepEqual(walk, ["Longbourn house", "Meryton", "Field path", "Netherfield Park"]);
  for (const [from, to, miles] of [[walk[0], walk[1], 1], [walk[0], walk[3], 3], ["Lucas Lodge", walk[1], 1]]) {
    assert.ok(Math.abs(distance(point(from), point(to)) / 150 - miles) < .05, to);
  }
});

test("the road distances and the detour fit Austen’s miles in chapters 27, 32 and 42", () => {
  const units = geography.scale.width / 50;
  function miles(from, to) {
    const via = [point(from), ...leg(from, to).via, point(to)];
    return via.slice(1).reduce((sum, p, i) => sum + distance(via[i], p), 0) / units;
  }
  const london = miles(herts, "London");
  assert.ok(Math.abs(london - 24) < .1);
  const kent = london + miles("London", "Hunsford and Rosings");
  assert.ok(kent > 48 && kent < 50);
  const [b, p, l] = ["Bakewell", "Pemberley", "Lambton"].map(point);
  assert.ok(distance(p, l) <= 5 * units);
  // Perpendicular distance from Pemberley to the direct Bakewell–Lambton road.
  const off = Math.abs((p[0] - b[0]) * (l[1] - b[1]) - (p[1] - b[1]) * (l[0] - b[0])) / distance(b, l);
  assert.ok(off >= units && off <= 2 * units);
});

test("the Gardiners visit the house before reaching Lambton and turn back at the glen", () => {
  const tour = stops("Elizabeth and the Gardiners");
  const firstView = ["The lodge", "The wood", "The eminence", "The bridge", "Pemberley House"];
  assert.deepEqual(tour.slice(tour.indexOf("Bakewell"), tour.indexOf("The glen") + 1),
    ["Bakewell", "Pemberley", ...firstView, "Lawn to the river", "The glen"]);
  assert.deepEqual(tour.slice(tour.indexOf("The glen") + 1, tour.indexOf("The glen") + 3),
    ["Mr Gardiner’s trout", "The water-plant"]);
  assert.deepEqual(tour.slice(-3), ["Pemberley", "Lambton", herts]);
  assert.ok(leg("Pemberley", "The lodge").break);
  assert.ok(leg("Lambton", herts).break);
  assert.ok(places.details.Chatsworth && !tour.includes("Chatsworth"));
  for (const name of [...firstView, "North lawn"]) assert.ok(places.estimates[name][0] > geography.panels.x[1]);
  const northward = [...firstView, "North lawn", "Woody hills"];
  assert.deepEqual(northward.toSorted((a, b) => point(b)[1] - point(a)[1]), northward);
});

test("Forster checks the inns north of London while Wickham and Lydia stay in town", () => {
  const search = stops("The search");
  assert.deepEqual(search.slice(1), ["Clapham", "Barnet", "Hatfield", herts, "Gretna Green"]);
  assert.match(leg(herts, "Gretna Green").break, /never went/);
  assert.ok(leg("Clapham", "—— Street").break);
  for (const name of ["Wickham, in scarlet", "Lydia"]) {
    const route = stops(name);
    assert.deepEqual(route.slice(route.indexOf("Brighton"), route.indexOf("—— Street") + 1),
      ["Brighton", "Epsom", "Clapham", "—— Street"]);
    assert.deepEqual(route.slice(-3), ["St Clement’s", herts, "Newcastle"]);
    for (const place of ["Barnet", "Hatfield", "Gretna Green", "Edward Street"]) assert.ok(!route.includes(place));
  }
  for (const name of ["—— Street", "St Clement’s", herts, "Lambton", "Pemberley"]) assert.ok(places.estimates[name]);
});
