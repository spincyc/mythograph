const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { compile } = require("../tools/data");

const [poe] = compile({ spec: path.join(__dirname, "../data/poe/map.json") }).worlds;
const at = name => poe.places.settlements[name] || poe.places.estimates[name];
const route = name => poe.books.flatMap(b => b.routes).find(r => r.name === name);

test("the ape reaches the shutter from the right and returns by the rod", () => {
  const { stops } = route("The Ourang-Outang");
  assert.deepEqual(stops, ["The lightning rod", "The shutter", "The back chamber", "The lightning rod"]);
  const [rod, shutter, room] = stops.map(at);
  assert.ok(room[0] < shutter[0] && shutter[0] < rod[0]);
  assert.ok(rod[1] > shutter[1]);
  assert.deepEqual(route("The letter").stops, ["The card-rack", "Dupin’s library"]);
});

test("Madeline’s vault lies deep below the guest’s chamber and the moon shines through the fissure", () => {
  const ascent = route("Madeline").stops;
  assert.deepEqual(ascent, ["The vault", "The staircase", "The narrator’s room"]);
  const [vault, stairs, room] = ascent.map(at);
  assert.ok(vault[1] > stairs[1] && stairs[1] > room[1]);
  assert.ok(Math.abs(vault[0] - room[0]) < Math.abs(vault[0] - stairs[0]));
  assert.deepEqual(poe.books[2].routes[0].stops, [...ascent, "The fissure", "The causeway"]);
});

test("the procession turns from blue in the east to the ebony clock in the west", () => {
  const { stops } = route("The masked figure");
  assert.deepEqual(stops, ["Blue", "Purple", "Green", "Orange", "White", "Violet", "Black"].map(c => c + " room"));
  const rooms = stops.map(at);
  for (let i = 1; i < rooms.length; i++) {
    assert.ok(rooms[i - 1][0] < rooms[i][0]);
    assert.notEqual(rooms[i - 1][1], rooms[i][1]);
  }
  assert.ok(poe.places.details["The ebony clock"][0] > rooms.at(-1)[0]);
});

test("Pym sails north to Tristan before turning south, with a change of scale at 60°S", () => {
  assert.deepEqual(route("Pym").stops,
    ["Nantucket", "The box", "Kerguelen’s Land", "Tristan d’Acunha", "Tsalal", "The cataract"]);
  const latitudes = [
    ["Nantucket", 41 + 17 / 60],
    ["Kerguelen’s Land", -(48 + 40 / 60)],
    ["Tristan d’Acunha", -(37 + 8 / 60)],
    ["Tsalal", -(83 + 20 / 60)],
  ];
  for (const [name, latitude] of latitudes) {
    const expected = latitude >= -60 ? 60 + (42 - latitude) * 5 : 570 + (-60 - latitude) * 14;
    assert.ok(Math.abs(at(name)[1] - expected) < 0.1, name);
  }
  assert.ok(at("The cataract")[1] > at("Tsalal")[1]);
  assert.ok(poe.places.titles["73°15′S"]);
  assert.match(poe.geography.note, /5 January.*south/);
});
