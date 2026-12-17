const assert = require("node:assert/strict");
const test = require("node:test");
const { join } = require("node:path");
const { compile } = require("../tools/data");
const { breakBefore, legs } = require("../atlas/journeys");

const [sheet] = compile({ spec: join(__dirname, "../data/nibelungenlied/map.json") }).worlds;
const { estimates, settlements, titles } = sheet.places;
const [book] = sheet.books;
const route = name => book.routes.find(r => r.name === name);

test("the two eastward journeys meet at Passau and Bechelaren, but only the chaplain returns", () => {
  const ride = route("The Burgundians");
  assert.deepEqual(ride.stops, [
    "Worms", "Swanfield", "Moering", "Gelfrat’s attack", "Passau", "Rudeger’s border",
    "Bechelaren", "Etzelburg", "The hall",
  ]);
  assert.equal(legs(sheet, ride).length, 7);
  assert.ok(breakBefore(sheet, ride, 8), "the hall is a cutaway");
  const bride = route("Kriemhild");
  assert.deepEqual(bride.stops, [
    "Worms", "Vergen", "Passau", "Bechelaren", "Medelick", "Mautern",
    "Tulna", "Vienna", "Heimburg", "Misenburg", "Etzelburg",
  ]);
  assert.match(breakBefore(sheet, bride, 6), /Traisem/);
  const priest = route("The chaplain");
  assert.deepEqual(priest.stops, ["Worms", "Moering", "Worms"]);
  const [out, home] = legs(sheet, priest);
  assert.notDeepEqual(home, [...out].reverse(), "show the priest’s own way home");
});

test("the spring is west of Worms and Etzelburg remains a guess downstream of Misenburg", () => {
  const spring = "The spring under the linden";
  assert.ok(estimates[spring][0] < settlements.Worms[0]);
  assert.ok(estimates.Etzelburg[0] > settlements.Misenburg[0]);
  assert.ok(settlements.Xanten[1] < settlements.Worms[1]);
  assert.ok(settlements.Worms[0] < estimates.Moering[0] && estimates.Moering[0] < settlements.Vergen[0]);
  assert.deepEqual(route("The sword Balmung").stops, [spring, "Moering", "The hall"]);
  assert.deepEqual(route("The hoard").stops, ["The Nibelungs’ land", "Worms", "Loche"]);
  assert.deepEqual(route("Siegfried").stops.slice(-3), ["Worms", spring, "Worms"]);
});

test("the company dwindles from the knights at Worms to six hundred, two and none", () => {
  assert.match(sheet.geography.note, /1,060 knights and 9,000 squires/);
  const numbers = ["1,060", "600", "2", "0"];
  const x = n => titles[n][0];
  assert.deepEqual([...numbers].sort((a, b) => x(a) - x(b)), numbers);
  assert.ok(x("600") < x("He gives his shield away") && x("He gives his shield away") < x("2"));
  assert.match(route("The Burgundians").visits.find(v => v.place === "Bechelaren").note,
    /Gernot and Rudeger kill each other/);
  for (const journey of book.routes) {
    assert.deepEqual(journey.visits.map(v => v.place), journey.stops);
    assert.ok(journey.visits.every(v => v.refs.length && v.locator.startsWith("Adv.")));
  }
});
