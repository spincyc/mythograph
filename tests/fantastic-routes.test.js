const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../engine/spec");
const trips = require("../atlas/journeys");
const plates = require("../data/plates/fantastic.json");

const ids = ["earthsea", "gormenghast", "gormenghast-outer", "babel", "bas-lag", "bas-lag-new-crobuzon", "dying-earth"];
const atlas = Object.fromEntries(compile({ ids }).worlds.map(world => [world.id, world]));
function route(id, volume, name) {
  const result = atlas[id].books[volume - 1].routes.find(r => r.name === name);
  assert.ok(result, id + " " + name);
  return result;
}

test("East Port and the Ar belong to the Vale diagram, with one secure raider stop on the island map", () => {
  const raid = route("earthsea", 1, "Kargish Raiders of Ten Alders");
  assert.deepEqual(raid.stops, ["Ten Alders"]);
  assert.deepEqual(trips.legs(atlas.earthsea, raid), []);
  assert.match(raid.note, /East Port.*River Ar/);
  assert.deepEqual(plates["a-wizard-of-earthsea"].routes.filter(([name]) => name === "One Kargish band")
    .map(([, from, to]) => [from, to]), [["East Port", "Vale"], ["Vale", "Ten Alders"]]);
  assert.ok(route("earthsea", 1, "Ged").stops.includes("Gont Port"));
});

test("Emer stays on the High Marsh and the dragons have no collective return flight", () => {
  assert.deepEqual(route("earthsea", 5, "Emer (Gift)").stops, ["High Marsh"]);
  const dragons = route("earthsea", 6, "Dragons of the West (Raiders of Havnor)");
  assert.deepEqual(dragons.stops, ["Havnor Island"]);
  const { estimates, titles } = require("../data/earthsea/places.json");
  assert.deepEqual(estimates["Havnor Island"], titles.Havnor.slice(0, 2));
  assert.match(dragons.note, /one dragon/i);
});

test("Tenar’s departure at five precedes her consecration at six", () => {
  const { nodes } = require("../data/earthsea-genealogy/geography.json");
  const father = nodes.find(n => n.name === "Tenar’s Father");
  assert.match(father.note, /family at five.*six.*consecrated/);
});

test("Gormenghast’s height and water are scenery beyond the witnessed endpoints", () => {
  assert.equal(route("gormenghast", 1, "Earl Sepulchrave").stops.at(-1), "Tower of Flints");
  assert.deepEqual(route("gormenghast-outer", 2, "Fuchsia Groan").stops, ["Gormenghast Castle"]);
  const fuchsia = route("gormenghast", 2, "Fuchsia Groan");
  assert.notEqual(fuchsia.stops.at(-1), "Fuchsia's Secret Attic");
  assert.match(fuchsia.note, /bedroom/);
});

test("Babel distinguishes Voleta’s detour, the theatre rescue, and Edith’s vote", () => {
  assert.ok(route("babel", 2, "Voleta Boreas").stops.includes("The Golden Zoo"));
  assert.ok(!route("babel", 2, "Iren").stops.includes("The Golden Zoo"));
  for (const name of ["Voleta Boreas", "Iren"]) {
    assert.deepEqual(route("babel", 3, name).stops.slice(-2), ["Pelphia Theater District", "Pelphia Sky-Docks"]);
  }
  assert.ok(route("babel", 3, "Edith Winters").stops.includes("Duke Pell's Estate"));
  for (const name of ["Edith Winters", "Iren", "Voleta Boreas"]) {
    const stops = route("babel", 4, name).stops;
    const vote = stops.indexOf("Nebos");
    assert.ok(vote >= 0 && stops[vote + 1] === "The Warren" && stops.indexOf("The Sphinx's Lair") > vote);
  }
});

const city = "bas-lag-new-crobuzon";

test("the last moth escapes the station trap and reaches Lin in Motley’s warehouse", () => {
  const warehouse = "Motley's Warehouse";
  assert.ok(!route(city, 1, "Lin").stops.includes("Perdido Street Station"));
  assert.ok(route(city, 1, "Lin").stops.includes(warehouse));
  for (const name of ["Isaac Dan der Grimnebulin", "Yagharek", "Slake Moths", "The Weaver"]) {
    const stops = route(city, 1, name).stops;
    assert.equal(stops[stops.lastIndexOf("Perdido Street Station") + 1], warehouse);
  }
  for (const name of ["Mr. Motley", "Motley's Syndicate"]) {
    assert.equal(route(city, 1, name).stops.at(-1), warehouse);
  }
});

test("Armada changes course without looping back to Garwater’s old position", () => {
  const turn = "Armada (Mutiny Anchorage)";
  for (const r of atlas["bas-lag"].books[1].routes) {
    if (r.stops.includes(turn)) assert.equal(r.stops.at(-1), turn, r.name);
  }
});

test("the train remains outside the city in both views and its members cannot carry it to the station", () => {
  const train = "Iron Council Perpetual Train";
  for (const name of [train, "Ann-Hari", "Uzman", "Judah Low"]) {
    const local = route(city, 3, name);
    assert.equal(local.stops.at(-1), route("bas-lag", 3, name).stops.at(-1));
    assert.ok(!local.stops.includes("Crow"));
    assert.ok(!local.stops.includes("Perdido Street Station"));
    assert.doesNotMatch(local.note, /forever|eternal/);
  }
  assert.deepEqual(trips.legs(atlas[city], route(city, 3, train)), []);
  const { roads } = require("../data/bas-lag-new-crobuzon/land.json");
  const rail = roads.find(road => road.name.startsWith("Transcontinental Railroad"));
  const { estimates } = require("../data/bas-lag-new-crobuzon/places.json");
  assert.deepEqual(estimates["New Crobuzon approaches"], rail.points.at(-2));
  for (const name of ["Judah Low", "Cutter"]) {
    const r = route(city, 3, name);
    assert.match(trips.breakBefore(atlas[city], r, r.stops.length - 1), /outside New Crobuzon/);
  }
  assert.match(route(city, 3, "Qurabin").note, /against Spiral Jacobs/);
});

test("Cugel visits Smolod on the first exile and avoids it on the second", () => {
  assert.ok(route("dying-earth", 2, "Cugel the Clever").stops.includes("Smolod"));
  assert.deepEqual(route("dying-earth", 3, "Cugel the Clever").stops.slice(0, 2), ["Shanglestone Strand", "Flutic"]);
});
