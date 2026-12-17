const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { compile } = require("../tools/data");
const { legs, position } = require("../atlas/journeys");

const { worlds: [sheet] } = compile({ spec: path.join(__dirname, "../data/xibalba/map.json") });
const { estimates } = sheet.places;
const routes = sheet.books[0].routes;
const route = name => routes.find(r => r.name === name);
const elders = route("One Hunahpu and Seven Hunahpu");
const twins = route("Hunahpu and Xbalanque");
const houses = ["House of Darkness", "Blade House", "House of Cold", "Jaguar House", "House of Fire", "Bat House"];

test("the court at Carchah stands over Xibalba, and only the twins enter all six houses", () => {
  const upper = estimates["Court at Carchah"], lower = estimates["Xibalba’s court"];
  assert.equal(upper[0], lower[0]);
  assert.ok(upper[1] < lower[1]);
  assert.deepEqual(elders.stops.filter(n => houses.includes(n)), ["House of Darkness"]);
  assert.deepEqual(twins.stops.filter(n => houses.includes(n)), houses);
  assert.deepEqual(twins.stops.slice(-8), ["Bat House", "Xibalba’s court", "Pit oven", "The river",
    "The dance", "The end of the lords", "Crushing Ballcourt", "The sky"]);
  assert.equal(elders.stops.at(-1), "Crushing Ballcourt");
});

test("Christenson gives the elders three rivers and changes the fourth road on the second descent", () => {
  assert.deepEqual(elders.stops.filter(n => n.endsWith(" River")), ["Scorpion River", "Blood River", "Pus River"]);
  const at = (r, place) => r.visits.find(v => v.place === place).note;
  assert.match(at(elders, "The crossroads"), /red, black, white and yellow/i);
  assert.match(at(twins, "The crossroads"), /Black Road.*White and Red.*Blue\/Green Road/);
  assert.match(at(twins, "The rivers, floating"), /Pus River and Blood River/);
  assert.match(at(twins, "Xibalba’s court"), /blade/);
  assert.match(twins.visits.find(v => v.id === "twins/squash").note, /chilacayote/);
});

test("the mosquito reaches two effigies and twelve lords in the order of the greeting", () => {
  const seats = route("The mosquito").stops.slice(1);
  assert.deepEqual(seats, ["First wooden figure", "Second wooden figure", "One Death", "Seven Death",
    "Flying Scab", "Gathered Blood", "Pus Demon", "Jaundice Demon", "Bone Staff", "Skull Staff",
    "Wing", "Packstrap", "Bloody Teeth", "Bloody Claws"]);
  for (let i = 1; i < seats.length; i++) assert.ok(position(sheet, seats[i - 1])[0] < position(sheet, seats[i])[0]);
});

test("Lady Blood reaches Xmucane and both ears sprout again after the oven", () => {
  assert.deepEqual(route("Lady Blood").stops, [
    "The bench", "Calabash tree", "The owls", "Lady Blood’s way up", "The grandmother’s house",
  ]);
  const ears = route("The two ears of maize");
  assert.deepEqual(ears.stops, ["Two ears planted", "The maize dries", "Green again"]);
  assert.match(ears.visits[1].note, /oven/);
  assert.match(ears.visits[2].note, /sprout a second time/);
  for (const r of routes) assert.equal(legs(sheet, r).length, r.stops.length - 1);
});
