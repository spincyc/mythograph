const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");
const { closestOnPoly } = require("../atlas/render/base");
const { legs, breakBefore } = require("../atlas/journeys");

const { worlds: [trial, castle] } = compile({ ids: ["trial-attics", "castle-village"] });
const route = (world, name) => world.books[0].routes.find(r => r.name === name);
const point = (world, name) => (world.places.settlements[name] || world.places.estimates[name]).slice(0, 2);

test("Josef K. finds court offices in opposite suburbs, first by stairs and later behind a bed", () => {
  const hearing = route(trial, "The first hearing");
  assert.deepEqual(hearing.stops, ["Bank", "K.’s room", "Juliusstraße", "The courtroom"]);
  assert.match(breakBefore(trial, hearing, 1), /Sunday/);
  const climb = legs(trial, hearing).at(-1);
  assert.equal(climb[0][1] - climb.at(-1)[1], 5 * 72);
  assert.match(hearing.visits.at(-1).note, /usher’s wife/);
  const offices = route(trial, "The offices");
  assert.deepEqual(offices.stops, ["The courtroom", "Attic stair", "Attic offices", "Open air"]);
  assert.match(breakBefore(trial, offices, 3), /air/);
  const painter = route(trial, "The painter");
  assert.deepEqual(painter.stops, ["Bank", "Painter’s gate", "Titorelli’s studio", "Behind the bed", "Court corridor"]);
  assert.equal(legs(trial, painter).length, 4);
  const [first, lawyer, bank, last] = ["Attic offices", "Huld", "Bank", "Court corridor"].map(p => point(trial, p));
  assert.ok(first[0] < lawyer[0] && lawyer[0] < bank[0] && bank[0] < last[0]);
  assert.equal(lawyer[1], bank[1]); // The first bell at street level, p. 170.
  assert.ok(first[1] < point(trial, "The courtroom")[1] && last[1] < point(trial, "Painter’s gate")[1]);
});

test("the open gate belongs to the countryman, the last open window to Josef’s story", () => {
  const gate = trial.books[0].routes.filter(r => r.stops.includes("Before the Law"));
  assert.deepEqual(gate.map(r => r.name), ["The countryman"]);
  const end = route(trial, "The end");
  assert.deepEqual(end.stops, ["K.’s room", "Moonlit bridge", "The quarry"]);
  assert.match(end.visits.at(-1).locator, /401/);
});

test("the main street turns aside and the surveyor comes back by sledge", () => {
  const walk = route(castle, "Toward the castle");
  assert.deepEqual(walk.stops, ["Brückenhof", "The church", "The bend", "Lasemann’s house", "Gerstäcker’s sledge", "Brückenhof"]);
  const path = legs(castle, walk);
  assert.equal(path.length, 5);
  const [x, y] = point(castle, "The bend");
  const [cross, chapel] = point(castle, "The church");
  assert.ok(point(castle, "The school")[1] < chapel && chapel > y && cross < x);
  assert.ok(path[2].some(([a, b]) => a > x + 60 && b < y));
  assert.ok(castle.passages.flatMap(p => p.via || []).every(([, b]) => b > point(castle, "The castle")[1]));
  assert.deepEqual(castle.books[0].routes.filter(r => r.stops.includes("The castle")).map(r => r.name), ["The crows"]);
  assert.equal(castle.geography.compass, undefined);
  assert.equal(castle.geography.scale, undefined);
  assert.ok(castle.geography.allEstimated);
  const amber = castle.geography.structures.filter(s => ["#ffb73c", "#efa536"].includes(s.tint));
  assert.ok(amber.length && amber.every(s => s.points.every(([, b]) => b > 350)));
});

test("the winter view puts the hill above the bend and the brook under the wooden bridge", () => {
  const [x, y] = point(castle, "Wooden bridge");
  const [cx, cy] = point(castle, "The castle");
  const [, bend] = point(castle, "The bend");
  assert.ok(castle.land.rivers.some(brook => closestOnPoly(brook, x, y, false).dist < 6));
  assert.ok(castle.land.hills.some(slope => closestOnPoly(slope, cx, cy, false).dist < 15));
  assert.ok(castle.land.hills.flat().every(([, b]) => b < bend));
});

test("Barnabas takes K. home, then Olga leads him to the nearer inn", () => {
  const [x, y] = point(castle, "Barnabas’s house");
  const distance = name => {
    const [a, b] = point(castle, name);
    return Math.hypot(x - a, y - b);
  };
  assert.ok(distance("Herrenhof") < distance("Brückenhof"));
  assert.deepEqual(route(castle, "Following Barnabas").stops.slice(0, 3), ["Brückenhof", "Barnabas’s house", "Herrenhof"]);
  const amalia = route(castle, "Amalia’s secret");
  assert.match(breakBefore(castle, amalia, 1), /Olga.*three years/);
  assert.equal(legs(castle, amalia).length, 0);
  const end = route(castle, "Erlanger").visits.at(-1);
  assert.equal(end.place, "The corridor");
  assert.match(end.locator, /491/);
});
