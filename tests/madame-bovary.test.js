const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const journeys = require("../atlas/journeys");
const { compile } = require("../tools/data");

const { worlds: [sheet] } = compile({ spec: path.join(__dirname, "../data/madame-bovary/map.json") });
const { settlements, estimates, titles, details } = sheet.places;
const at = name => settlements[name] || estimates[name] || details[name] || titles[name];
const route = name => sheet.books[0].routes.find(r => r.name === name);
const visitOrder = name => route(name).visits.map(v => v.place);

function westToEast(...names) {
  for (let i = 1; i < names.length; i++)
    assert.ok(at(names[i - 1])[0] < at(names[i])[0], names[i - 1] + " before " + names[i]);
}

test("Yonville begins at the bridge and the chemist faces the Lion d’Or across the square", () => {
  assert.deepEqual(visitOrder("Arrival"), ["Leux hill", "The bridge", "The Lion d’Or"]);
  westToEast("Leux hill", "The bridge", "Aspens", "Farms", "The notary’s", "Market", "The chemist’s", "The Rollets’ cottage");
  assert.ok(at("Church")[1] > at("The notary’s")[1]);
  assert.ok(at("The chemist’s")[1] < at("Market")[1] && at("Market")[1] < at("The Lion d’Or")[1]);
  assert.ok(Math.abs(at("The chemist’s")[0] - at("The Lion d’Or")[0]) < 30);
  assert.ok(journeys.estimated(sheet, "The doctor’s house"));
  westToEast("La Huchette", "Binet’s tub", "The meadow", "Cow plank", "The doctor’s house");
  assert.deepEqual(visitOrder("To the nurse"), ["The doctor’s house", "New cemetery path", "The Rollets’ cottage"]);
  assert.deepEqual(visitOrder("Dawn walks"), ["The doctor’s house", "The meadow", "La Huchette", "Binet’s tub"]);
  assert.deepEqual(visitOrder("The last day"),
    ["The notary’s", "Binet’s house", "The Rollets’ cottage", "La Huchette", "The chemist’s"]);
});

test("The Hirondelle passes the blind man before reaching the barrier and the Croix-Rouge", () => {
  assert.match(sheet.geography.note, /twenty-four miles/);
  westToEast("Yonville", "La Boissière", "Quincampoix", "Bois-Guillaume", "The blind man on the hill", "Barrier", "Place Beauvoisine");
  assert.deepEqual(visitOrder("Thursdays"), ["Yonville", "Bois-Guillaume", "Croix-Rouge", "Hôtel de Boulogne"]);
  assert.ok(journeys.breakBefore(sheet, route("Thursdays"), 2));
  assert.ok(journeys.estimated(sheet, "Hôtel de Boulogne"));
});

test("The closed cab makes three halts and the sightings after Déville have no fixed order", () => {
  const cab = route("The cab");
  assert.deepEqual(visitOrder(cab.name),
    ["The cathedral", "1 · Pont Neuf", "2 · Station", "3 · Jardin des Plantes", "Déville", "Beauvoisine"]);
  assert.deepEqual(cab.stops, visitOrder(cab.name));
  const legs = cab.stops.slice(1).map((stop, i) => journeys.segmentInfo(sheet, cab.stops[i], stop, cab.name).points);
  assert.deepEqual(legs.map(points => !!points.length), [true, true, true, true, false]);
  assert.match(journeys.breakBefore(sheet, cab, 5), /order/);
  assert.ok(journeys.estimated(sheet, "Beauvoisine"));
  // Keep the named bends in III.1, including the Cours and Rue d’Elbeuf, without adding halts.
  function passes(points, controls) {
    let next = 0;
    for (const [x, y] of controls) {
      const i = points.findIndex(([u, v], j) => j >= next && Math.hypot(x - u, y - v) <= 10);
      assert.ok(i >= 0, "missing turn near " + [x, y]);
      next = i + 1;
    }
  }
  passes(legs[0], [at("Rue Grand-Pont"), at("Place des Arts"), at("Quai Napoléon")]);
  passes(legs[2], [[1230, 520], at("Quatremares"), at("Sotteville"), [1139, 520]]);
  passes(legs[3], ["Saint-Sever", "1 · Pont Neuf", "Champ de Mars", "Hospital gardens",
    "Boulevard Bouvreuil", "Boulevard Cauchoise", "Mont-Riboudet"].map(at));
});

test("Rouen’s cab stops, sightings and inns stay within ten sheet units of the city plan", () => {
  const controls = {
    "The cathedral": [1205, 380], "Rue Grand-Pont": [1190, 385], "Place des Arts": [1167, 388],
    "Théâtre des Arts": [1167, 388], "1 · Pont Neuf": [1195, 424], "Corneille’s statue": [1195, 424],
    "Carrefour Lafayette": [1182, 457], "2 · Station": [1182, 457], Quatremares: [1340, 796],
    "3 · Jardin des Plantes": [1075, 586], "Saint-Sever": [1139, 490], "Champ de Mars": [1275, 417],
    "Hospital gardens": [1289, 345], "Boulevard Bouvreuil": [1192, 279], "Boulevard Cauchoise": [1123, 362],
    "Mont-Riboudet": [1028, 310], Déville: [879, 57], "Saint-Pol (Saint-Paul)": [1287, 449],
    "Mont Gargan": [1313, 454], Rougemare: [1228, 327], "Rue Dinanderie": [1178, 334],
    "Saint-Romain": [1209, 290], "Saint-Vivien": [1269, 363], "Saint-Maclou": [1230, 386],
    "Vieille Tour": [1218, 400], "Monumental Cemetery": [1371, 265], Beauvoisine: [1242, 300],
    "Croix-Rouge": [1242, 291], "Hôtel de Boulogne": [1173, 403],
  };
  for (const [name, [x, y]] of Object.entries(controls)) {
    const [u, v] = at(name);
    assert.ok(Math.hypot(x - u, y - v) <= 10, name);
  }
});
