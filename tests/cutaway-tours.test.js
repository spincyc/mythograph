"use strict";
// The reading tours of a view as journeys through a cutaway, and the short names of its rooms.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const S = require("../tools/kit/scene");
const { cutawaySheet } = require("../tools/kit/sheets/cutaway");
const { loadSourceGroup } = require("../tools/kit/source");

const group = loadSourceGroup("wizard-knight"), id = "wizard-knight-worlds";
// The captions of the real sheet do not stand on this one, so neither does what they tell.
const { tells: _, ...wording } = group.sheets[id].wording;
const sheet = { ...group.sheets[id], wording, tours: [{ id: "tour", work_id: group.manifest.volumes[0].work_id, name: "Two halls", stops: [...group.byId.events.values()].slice(0, 3).map((e, i) => ({ id: `two/${i}`, event_id: e.id })) }] };
const own = { ...group, sheets: { ...group.sheets, [id]: sheet } };
const ids = sheet.scope.place_ids, [a, b] = ids;
const places = Object.fromEntries(ids.map((pid, i) => [pid, { at: [80 + (i % 9) * 130, 240 + Math.floor(i / 9) * 130] }]));
const build = (more) => cutawaySheet(own, id, { scene: S.terrain([[14, 600], [700, 560], [1386, 610]], { foot: 940 }), cartouche: [1200, 100], places, ...more });
const ways = [[a, b, [[150, 200]]]];

test("a reading tour becomes a journey with a visit at each stop", () => {
  const built = build({ tours: { "two/0": a, "two/1": b, "two/2": a }, ways, tints: { tour: "#445566" } }), [route] = built.books["book-01.json"].routes;
  const name = (pid) => group.byId.places.get(pid).name, first = group.byId.events.get(sheet.tours[0].stops[0].event_id);
  assert.deepEqual(route.stops, [a, b, a].map(name));
  assert.deepEqual(route.visits.map((v) => v.id), ["two/0", "two/1", "two/2"]);
  assert.equal(route.visits[0].label, first.name);
  assert.equal(route.visits[0].locator, first.locator);
  assert.equal(route.tint, "#445566");
  assert.deepEqual(built.passages.map((p) => [p.from, p.to]), [[name(a), name(b)]]);
  assert.deepEqual(built.map.books, ["book-01.json"]);
});

test("a tour is refused where it cannot be walked, and what it leaves out is reported", () => {
  assert.throws(() => build({ tours: { "two/0": a, "two/1": b, "two/2": a } }), /no way between them/);
  assert.throws(() => build({ tours: { "two/0": a, "two/1": a }, ways }), /stops twice running/);
  assert.throws(() => build({ tours: { "two/9": a }, ways }), /has the stop two\/9/);
  const { unwalked } = build({ tours: { "two/0": a, "two/1": b }, ways }).report;
  assert.match(unwalked.join(), /two\/2 has no place/);
  // The maker is told when a stop does not stand where its scene happens.
  const scene = group.byId.events.get(sheet.tours[0].stops[0].event_id), far = ids.find((p) => p !== b && !scene.place_ids.includes(p) && !group.byId.places.get(p).within_id && !scene.place_ids.some((q) => group.byId.places.get(q)?.within_id));
  assert.ok(far, "the sources still have a place far from the first scene");
  assert.match(build({ tours: { "two/0": far, "two/1": b }, ways: [[far, b, [[150, 200]]]] }).report.elsewhere.join(), /two\/0 stands at .* and its scene happens at/);
});

test("a room may go by a shorter form of its name, and by nothing else", () => {
  const long = ids.find((pid) => group.byId.places.get(pid).name.split(" ").length > 2), words = group.byId.places.get(long).name.split(" "), brief = words.slice(-2).join(" ");
  const built = build({ places: { ...places, [long]: { ...places[long], name: brief } } });
  assert.ok(built.places.settlements[brief] || built.places.estimates[brief]);
  assert.throws(() => build({ places: { ...places, [long]: { ...places[long], name: "Broom cupboard" } } }), /no shorter form/);
});

test("a title may stand on the open picture, without a plaque", () => {
  const plain = build({}), open = build({ block: { kind: "open" } });
  assert.ok(open.geography.structures.length < plain.geography.structures.length);
  assert.deepEqual(open.places.titles, plain.places.titles);
});

test("a sheet that claims neither a scale nor an estimate has no empty line under its title", () => {
  const built = build({ allEstimated: false });
  assert.ok(!Object.hasOwn(built.places.titles, ""));
});

test("a caption may be broken into lines, and one that is not stays as it was", () => {
  const scene = [...group.byId.events.values()].find((e) => (e.place_ids || []).some((p) => ids.includes(p))), pid = scene.place_ids.find((p) => ids.includes(p)), text = "All of them stand here";
  const titled = (more) => build({ captions: [{ text, source: scene.id, at: places[pid].at, ...more }] }).places.titles[text];
  assert.equal(titled({ wrap: 12 }).wrap, 12);
  assert.equal(Object.hasOwn(titled({}), "wrap"), false);
});

test("a caption may follow a curve", () => {
  const scene = [...group.byId.events.values()].find((e) => (e.place_ids || []).some((p) => ids.includes(p))), pid = scene.place_ids.find((p) => ids.includes(p)), text = "All of them stand here", along = [[100, 300], [160, 290], [240, 300]];
  const titled = (more) => build({ captions: [{ text, source: scene.id, at: places[pid].at, ...more }] }).places.titles[text];
  assert.deepEqual(titled({ along }).along, along);
  assert.equal(Object.hasOwn(titled({}), "along"), false);
});
