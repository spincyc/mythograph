const test = require("node:test");
const assert = require("node:assert/strict");
const { join } = require("node:path");
const { compile } = require("../tools/data");
const { position, breakBefore, legs, segmentInfo, isContainedIn } = require("../atlas/journeys");

const { worlds: [sheet] } = compile({ spec: join(__dirname, "../data/twin-peaks/map.json") });
const route = name => sheet.books.flatMap(b => b.routes).find(r => r.name === name);
const at = name => position(sheet, name);

test("Cooper’s five miles south of Canada and twelve west of Idaho set the valley scale", () => {
  const [x, y] = at("Twin Peaks");
  const [border, state] = sheet.geography.boundaries;
  const mile = 55;
  assert.ok(border.every(p => y - p[1] === 5 * mile));
  assert.ok(state.every(p => p[0] - x === 12 * mile));
  assert.ok(at("One Eyed Jacks")[1] < border[0][1]);
  assert.ok(at("The Roadhouse")[1] > y);
  assert.ok(at("Welcome sign")[1] > at("The Roadhouse")[1]);
  assert.ok(sheet.places.titles["Population 51,201"]);
});

test("Laura’s last night goes east to the train car, then west by water to the Martells’ shore", () => {
  const last = route("Laura’s last night");
  assert.deepEqual(last.stops, [
    "Palmer house", "Sparkwood Road", "The Log Lady’s cabin", "Jacques Renault’s cabin",
    "The train car", "The river", "Blue Pine Lodge",
  ]);
  assert.ok(breakBefore(sheet, last, 1)); // leave the inset
  const paths = legs(sheet, last);
  assert.equal(paths.length, 5);
  for (const path of paths.slice(0, 3)) assert.ok(path[0][0] < path.at(-1)[0]);
  assert.equal(segmentInfo(sheet, "The river", "Blue Pine Lodge", last.name).mode, "river");
  assert.ok(paths.at(-1).every(([x], i, points) => !i || x < points[i - 1][0]));
  const ronette = route("Ronette");
  assert.deepEqual(ronette.stops.slice(0, 2), ["The train car", "Rail bridge"]);
  assert.equal(breakBefore(sheet, ronette, 2), "Found next morning, over the state line.");
  assert.equal(isContainedIn(sheet, "Rail bridge", "Over the state line"), false);
});

test("the dream, the double and the last drive take different paths", () => {
  assert.deepEqual(route("Cooper’s dream").stops, ["Great Northern Hotel", "The Red Room"]);
  assert.deepEqual(route("Cooper into the Lodge").stops, [
    "Sheriff’s station", "Glastonbury Grove", "The Red Room", "Cooper’s double", "Great Northern Hotel",
  ]);
  assert.equal(breakBefore(sheet, route("Cooper and Laura"), 2), "She is gone.");
  const drive = route("Cooper and Diane");
  assert.deepEqual(drive.stops, ["Glastonbury Grove", "430 miles", "Odessa", "Palmer house"]);
  assert.equal(breakBefore(sheet, drive, 2), "They cross over.");
  assert.match(drive.visits.at(-1).note, /Carrie/);
});

test("all four volumes have distinct places, and the widest reach beyond town is in The Return", () => {
  const volumes = sheet.books.map(b => new Set(b.routes.flatMap(r => r.stops)));
  const elsewhere = ["Twin Peaks, WA", "Deer Meadow", "Philadelphia", "New York", "Las Vegas", "Buckhorn", "Trinity site", "Odessa"];
  assert.deepEqual(volumes.map(set => elsewhere.filter(place => set.has(place)).length), [0, 0, 2, 6]);
  assert.ok(volumes[0].has("Packard Sawmill") && !volumes[1].has("Packard Sawmill"));
  assert.ok(volumes[1].has("Owl Cave") && !volumes[0].has("Owl Cave"));
  const visits = sheet.books.flatMap(b => b.routes.flatMap(r => r.visits));
  assert.deepEqual(new Set(visits.map(v => v.place)), new Set(Object.keys({
    ...sheet.places.settlements, ...sheet.places.estimates,
  })));
});
