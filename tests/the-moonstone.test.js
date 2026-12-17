const test = require("node:test");
const assert = require("node:assert/strict");
const { settlements } = require("../data/the-moonstone/places.json");
const passages = require("../data/the-moonstone/passages.json");
const { routes } = require("../data/the-moonstone/book-01.json");
const route = name => routes.find(r => r.name === name);
const [x, y] = [0, 1].map(i => name => settlements[name].at[i]);

test("The Moonstone puts the cousins upstairs and Rachel across the boudoir from Godfrey", () => {
  const franklin = "Franklin’s room", godfrey = "Godfrey’s room", door = "Painted door";
  const cabinet = "Indian cabinet", bedroom = "Rachel’s bedroom";
  assert.ok(x(franklin) < x(godfrey));
  assert.ok(Math.max(y(franklin), y(godfrey)) < y("Stairs"));
  assert.ok(y("Stairs") < Math.min(y(door), y(cabinet), y(bedroom)));
  assert.ok(x(bedroom) < x(cabinet) && x(cabinet) < x(door));
  assert.deepEqual(route("Godfrey, behind him").stops, [godfrey, franklin, "Stairs", door, "Stairs", godfrey]);
  assert.deepEqual(route("Franklin, asleep").stops, [franklin, "Stairs", door, cabinet, "Stairs", franklin]);
  assert.deepEqual(route("Rachel, watching").stops, [bedroom, cabinet, bedroom]);
});

test("Jennings’s experiment stops at the doorway, before Franklin can hand off the crystal", () => {
  const experiment = route("Franklin and the glass, a year later");
  assert.match(experiment.time, /25 June 1849/);
  assert.deepEqual(experiment.stops, ["Franklin’s room", "Painted door", "Indian cabinet", "The crystal"]);
  assert.match(experiment.visits.at(-1).note, /floor.*sofa/);
  const hidingPlace = route("Rosanna, next day and after").visits.at(-1);
  assert.equal(hidingPlace.place, "Shivering Sand");
  assert.match(hidingPlace.label, /South Spit/);
  assert.match(hidingPlace.note, /Franklin .*his own name/);
});

test("The diamond returns to Somnauth with a gap after the open box in London", () => {
  const { stops } = route("The stone");
  assert.equal(stops[0], "Somnauth");
  assert.equal(stops.at(-1), stops[0]);
  assert.deepEqual(stops.slice(stops.indexOf("Indian cabinet"), -1), [
    "Indian cabinet", "Franklin’s room", "Godfrey’s room", "Lambeth", "Lombard Street",
    "Wheel of Fortune", "Bewley Castle", "Hill by the sea",
  ]);
  for (const from of ["Wheel of Fortune", "Bewley Castle"]) {
    const to = stops[stops.indexOf(from) + 1];
    assert.ok(passages.find(p => p.from === from && p.to === to)?.break, from);
  }
});
