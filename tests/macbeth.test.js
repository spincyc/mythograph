const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { compile } = require("../tools/data");
const { layout } = require("../atlas/render/labels");
const { breakBefore } = require("../atlas/journeys");

const { worlds: [w] } = compile({ spec: path.join(__dirname, "../data/macbeth/map.json") });
const routes = w.books.flatMap(b => b.routes);
const visits = routes.flatMap(r => r.visits);
const stops = name => routes.filter(r => r.name === name).flatMap(r => r.stops)
  .filter((s, i, all) => s !== all[i - 1]);
const leg = (from, to) => w.passages.find(p => p.from === from && p.to === to);

test("Macbeth follows five acts and distinguishes a murder, a burial and a promised coronation", () => {
  assert.deepEqual(w.books.map(b => b.title), ["Act 1", "Act 2", "Act 3", "Act 4", "Act 5"]);
  assert.ok(w.books.every(b => b.unit === "part"));
  const opening = ["Fife", "The heath", "Forres", "Inverness"];
  assert.deepEqual(stops("Macbeth"), [...opening, "Scone", "The palace", "Dunsinane"]);
  assert.deepEqual(stops("Banquo and Fleance"), [...opening, "The palace", "Banquo’s road"]);
  assert.deepEqual(stops("Duncan"), ["Forres", "Inverness", "Colmekill"]);
  assert.equal(visits.find(v => v.id === "reports/burial").place, "Saint Colme’s Inch");
  assert.match(leg("Inverness", "Colmekill").break, /Iona/);
  assert.deepEqual(stops("Malcolm"), ["Forres", "Inverness", "England", "Birnam", "Dunsinane", "Scone"]);
  assert.deepEqual(stops("Macduff"), ["Inverness", "Fife", "England", "Birnam", "Dunsinane"]);
  assert.match(leg("The palace", "Dunsinane").break, /witches, place unknown/);
  assert.match(leg("Dunsinane", "Scone").break, /invites/);
  for (const [a, b] of [["Inverness", "England"], ["Fife", "England"], ["England", "Birnam"]])
    assert.ok(leg(a, b).break);
});

test("the seven promises belong to places, with no journey implied between them", () => {
  const readings = routes.filter(r => ["The Sisters’ greetings", "The apparitions"].includes(r.name));
  const promises = readings.flatMap(r => r.visits);
  assert.deepEqual(promises.map(v => v.place),
    ["Glamis", "Cawdor", "Scone", "Banquo’s road", "Fife", "Dunsinane", "Birnam"]);
  for (const r of readings)
    for (let i = 1; i < r.stops.length; ++i) assert.ok(breakBefore(w, r, i));
  assert.ok(!breakBefore(w, w.books[4].routes.find(r => r.name === "Malcolm"), 2));
  const { parchment, ink } = w.styles;
  for (const [style, colour] of [[parchment, "#891d23"], [ink, ink.pen], [{ ...parchment, dark: true }, "#ffa6a8"]]) {
    const { titles } = layout(style, w.places);
    const warnings = titles.filter(t => t.kind === "warning");
    assert.deepEqual(warnings.map(t => t.name), promises.map(v => v.label));
    assert.ok(warnings.every((t, i) => t.name.startsWith((i + 1) + " · ") && t.st.isItalic && t.st.fill === colour));
    if (!style.ink) assert.equal(titles.filter(t => t.st.fill === colour).length, 7);
  }
});

test("the branch carriers cross the Tay within the inset, thirteen miles from wood to castle", () => {
  const dropped = "Where the boughs are thrown down";
  assert.deepEqual(stops("The wood"), ["Birnam Wood", dropped, "Dunsinane Hill"]);
  const start = w.places.settlements["Birnam Wood"];
  const hill = w.places.settlements["Dunsinane Hill"];
  const march = [start, ...leg("Birnam Wood", dropped).via, w.places.estimates[dropped],
    ...leg(dropped, "Dunsinane Hill").via, hill];
  assert.ok(w.geography.survey);
  assert.deepEqual(w.geography.panels.x, [910]);
  assert.ok(march.every(([x]) => x > 910));
  const distance = ([x, y], [a, b]) => Math.hypot(x - a, y - b);
  const ring = w.geography.lines.find(line => line.kind === "guide").points;
  const mile = 14.7 * 1.609344;
  assert.ok(ring.every(p => Math.abs(distance(p, hill) - 3 * mile) < 0.15));
  assert.equal(Math.round(distance(start, hill) / mile), 13);
  // Follow the same river past Dunkeld and Perth. Its crossing with the army is conjectural.
  const tay = w.land.rivers.find(line => line.some(p => distance(p, [1009, 599]) < 12)
    && line.some(p => distance(p, [1143, 875]) < 12));
  const side = ([x, y], [a, b], [u, v]) => (a - x) * (v - y) - (b - y) * (u - x);
  assert.ok(march.some((a, i) => i && tay.some((c, j) => {
    if (!j) return false;
    const b = march[i - 1], d = tay[j - 1];
    return side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;
  })));
  for (const place of ["The heath", "The palace", "Banquo’s road", "Macduff’s castle", dropped]) {
    assert.ok(w.places.estimates[place], place);
    assert.ok(visits.some(v => v.place === place && /guess/.test(v.note)), place);
  }
});
