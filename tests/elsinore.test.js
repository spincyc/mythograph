const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");
const { breakBefore } = require("../atlas/journeys");

const [sheet] = compile({ spec: require.resolve("../data/elsinore/map.json") }).worlds;
const routes = sheet.books.flatMap(b => b.routes);
const path = name => routes.filter(r => r.name === name).flatMap(r => r.stops);
const visits = new Map(routes.flatMap(r => r.visits.map(v => [v.id, v])));

test("Elsinore gives every illustrated stop a scene in the five acts of Hamlet", () => {
  assert.equal(sheet.companion, "hamlet");
  assert.deepEqual(sheet.books.map(b => b.title), ["Act 1", "Act 2", "Act 3", "Act 4", "Act 5"]);
  assert.ok(sheet.books.every(b => b.unit === "part"));
  assert.deepEqual(new Set([...visits.values()].map(v => v.place)), new Set(Object.keys(sheet.places.estimates)));
  for (const book of sheet.books) for (const route of book.routes) for (const visit of route.visits) {
    const [, act, scene] = /^(\d)\.(\d)\./.exec(visit.locator);
    assert.ok(visit.refs.some(i => book.sources[i].endsWith("/hamlet/read/" + act + "/" + scene + "/")), visit.id);
  }
});

test("Gertrude knows about Polonius behind the arras but cannot see the Ghost", () => {
  assert.deepEqual(path("The Ghost"), ["The orchard", "The platform", "Under the floor", "The Queen’s closet"]);
  assert.deepEqual(path("Polonius"), [
    "Room of state", "Ophelia’s closet", "The lobby", "The Queen’s closet", "Under the staircase",
  ]);
  assert.match(visits.get("ghost/queen").note, /Gertrude sees nothing/);
  assert.match(visits.get("polonius/queen").note, /Gertrude knows/);
  assert.match(visits.get("hamlet/queen").note, /only then asks who/);
  assert.match(visits.get("hamlet/prayer").note, /could not pray/);
  assert.deepEqual(path("Ophelia"), [
    "Ophelia’s closet", "The lobby", "The play", "The willow", "The churchyard",
  ]);
});

test("Hamlet replaces the order before the sea fight he reports first, with no invented course or landing", () => {
  const route = { name: "Hamlet", stops: path("Hamlet") };
  assert.deepEqual(route.stops, [
    "Room of state", "The platform", "Foot of the tower", "Ophelia’s closet", "The lobby", "The play",
    "Where the King kneels", "The Queen’s closet", "Cabin at night", "The pirates", "The churchyard", "The great hall",
  ]);
  assert.match(visits.get("hamlet/cabin").locator, /^5\.2\./);
  assert.match(visits.get("hamlet/pirates").locator, /^4\.6\./);
  assert.ok(breakBefore(sheet, route, route.stops.indexOf("The pirates")));
  assert.ok(breakBefore(sheet, route, route.stops.indexOf("The churchyard")));
});

test("the final poisoning turns the red from hidden people to the cup and the blade", () => {
  assert.deepEqual(path("The poison"), ["The orchard", "The play", "The great hall"]);
  assert.match(visits.get("poison/play").note, /nephew/);
  assert.match(visits.get("poison/hall").note, /point of his sword.*cup/);
  for (const name of ["Gertrude", "Claudius", "Laertes", "Hamlet"]) {
    assert.ok(sheet.places.titles[name]);
    assert.ok(visits.get("hamlet/hall").note.includes(name));
  }
  const [left, top, width, height] = sheet.places.regions["The fencing match"];
  const red = sheet.geography.structures.filter(s => s.tint === "#db2036");
  const inHall = red.filter(s => s.points.every(([x, y]) =>
    x >= left && x <= left + width && y >= top && y <= top + height));
  assert.equal(inHall.length, 2);
  assert.equal(red.length - inHall.length, 10 + 1); // The key repeats one figure.
});
