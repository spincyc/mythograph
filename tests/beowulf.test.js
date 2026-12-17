const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");
const { breakBefore, isContainedIn, position, segmentInfo } = require("../atlas/journeys");

const { worlds: [sheet] } = compile({ ids: ["beowulf"] });
const { routes } = sheet.books[0];
const route = name => routes.find(r => r.name === name);
const height = place => position(sheet, place)[1];

test("Beowulf returns to Heorot with the head and hilt before sailing home", () => {
  const hero = route("Beowulf");
  assert.deepEqual(hero.stops, [
    "The shore", "The feast", "The fight", "The track", "The mere", "The hall under the mere",
    "The feast", "The ship", "The dragon’s barrow", "Beowulf’s barrow",
  ]);
  assert.match(hero.visits[6].note, /sword hilt.*Grendel’s head/);
  assert.match(breakBefore(sheet, hero, 8), /fifty winters/);
  assert.ok(height("The hall under the mere") > height("The mere"));
  assert.ok(height("Beowulf’s barrow") < height("The dragon’s barrow"));
  assert.deepEqual(route("The Geats with the hoard").stops, ["The hoard", "Beowulf’s barrow"]);
});

test("Grendel and his mother break into Heorot on separate nights", () => {
  assert.deepEqual(route("Grendel, his last night").stops, ["The mere", "The door", "The fight", "Grendel’s bed"]);
  const mother = route("Grendel’s mother");
  assert.deepEqual(mother.stops, ["The hall under the mere", "The third bay", "The cliff", "The hall under the mere"]);
  assert.match(mother.visits[1].note, /Æschere.*son’s bloody hand/);
  assert.match(mother.visits[2].note, /Æschere’s head/);
  assert.deepEqual(route("Beowulf under the mere").stops, ["The mere", "Hrunting", "The giant’s sword", "Grendel’s bed"]);
});

test("the servant returns as guide and Wiglaf strikes before Beowulf draws his knife", () => {
  // Hall XXXII–XXXIV follows the cup as far as Beowulf. Only the man is sent back.
  assert.deepEqual(route("The cup").stops, ["The hoard", "The servant", "To the king"]);
  assert.deepEqual(route("The servant").stops, ["The servant", "To the king", "The stream"]);
  const blow = route("Wiglaf").visits.find(v => v.id === "wiglaf/blow");
  assert.match(blow.locator, /XXXVII/);
  assert.match(blow.note, /Wiglaf drives his sword.*Beowulf draws his own knife/);
});

test("every visit cites its passage and every unbroken journey follows a drawn path", () => {
  for (const r of routes) {
    assert.deepEqual(r.visits.map(v => v.place), r.stops);
    for (const [i, v] of r.visits.entries()) {
      assert.match(v.locator, /^Hall [IVXL]+/);
      assert.ok(v.note && v.refs.includes(0));
      if (!i || breakBefore(sheet, r, i)) continue;
      const a = r.stops[i - 1], b = v.place;
      assert.ok(segmentInfo(sheet, a, b, r.name).points.length > 2, v.id);
      assert.ok(!isContainedIn(sheet, a, b) && !isContainedIn(sheet, b, a), v.id);
    }
  }
});
