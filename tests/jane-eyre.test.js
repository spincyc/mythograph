const assert = require("node:assert/strict");
const test = require("node:test");
const { compile } = require("../tools/data");

const { worlds: [sheet] } = compile({ spec: "data/jane-eyre/map.json" });
const { settlements, regions, titles } = sheet.places;
const route = name => sheet.books[0].routes.find(r => r.name === name);
const inside = ([x, y], [left, top, w, h]) =>
  x >= left && x <= left + w && y >= top && y <= top + h;

test("Jane goes through Whitcross penniless, teaches at Morton, then returns to the ruin", () => {
  const jane = route("Jane, the five houses");
  assert.deepEqual(jane.stops.slice(jane.stops.indexOf("The orchard")), [
    "The orchard", "Whitcross", "Kitchen at Moor House", "Morton school",
    "Parlour at Moor House", "Thornfield in ruins", "Parlour at Ferndean",
  ]);
  assert.match(jane.visits.find(v => v.place === "Whitcross").note, /twenty shillings/);
  assert.ok(titles["Fifty miles"], "Bessie gives a distance to Lowood in chapter 5");
  assert.notDeepEqual(settlements["Hay Lane"].slice(0, 2), settlements["The stile"].slice(0, 2));
});

test("Bertha’s room opens off the tapestried room on the third storey, below the attic", () => {
  const third = regions["The third storey"];
  const [tapestry, locked] = ["The tapestried room", "Locked room"].map(name => settlements[name]);
  assert.ok(inside(tapestry, third) && inside(locked, third));
  assert.ok(settlements["The roof"][1] < third[1]);
  assert.ok(locked[1] < settlements["Rochester’s bedroom"][1]);
  assert.ok(tapestry[1] < settlements["Jane’s bedroom"][1]);
  const bertha = route("Bertha, let out at night");
  assert.deepEqual(bertha.stops, [
    "Locked room", "Rochester’s bedroom", "Locked room", "The tapestried room", "Jane’s closet", "The roof",
  ]);
  assert.match(bertha.visits[1].locator, /Ch\. 15/);
  assert.match(bertha.visits.at(-1).locator, /Ch\. 36/);
  for (const [i, to] of bertha.stops.slice(1).entries()) {
    const from = bertha.stops[i];
    const leg = sheet.passages.find(p => p.from === from && p.to === to ||
      !p.directed && p.from === to && p.to === from);
    assert.ok(leg.via.length && [settlements[from], ...leg.via, settlements[to]]
      .every(point => inside(point, regions.Thornfield)), from + " → " + to);
  }
});
