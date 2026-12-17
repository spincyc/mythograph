const test = require("node:test");
const assert = require("node:assert/strict");
const { routes } = require("../data/the-last-man/book-01.json");
const { structures, lines } = require("../data/the-last-man/geography.json");
const { settlements, estimates, titles } = require("../data/the-last-man/places.json");

const at = name => settlements[name]?.at ?? estimates[name];
const distance = ([x, y], [a, b]) => Math.hypot(x - a, y - b);

test("The Last Man narrows from 1,500 at Versailles to 80 entering Dijon before the week’s 30 deaths", () => {
  const road = routes.find(r => r.stops[0] === "Versailles");
  assert.deepEqual(road.stops, ["Versailles", "Fontainebleau", "Villeneuve-la-Guyard", "Auxerre", "Dijon"]);
  assert.match(road.visits.at(-1).note, /July.*1 August/);
  const midpoint = ([x, y], [a, b]) => [(x + a) / 2, (y + b) / 2];
  // The kit draws a ribbon down one side and back up the other.
  const width = (from, to) => {
    const { points } = structures.find(({ points: p }) => p.length % 2 === 0 &&
      distance(midpoint(p[0], p.at(-1)), at(from)) < 1 &&
      distance(midpoint(p[p.length / 2 - 1], p[p.length / 2]), at(to)) < 1);
    return points.slice(0, points.length / 2).map((p, i) => distance(p, points.at(-1 - i)));
  };
  const band = width("Versailles", "Dijon");
  assert.ok(Math.abs(band[0] - 1500 / 20) < 0.1);
  assert.ok(Math.abs(band.at(-1) - 80 / 20) < 0.1);
  assert.ok(band.slice(1).every((w, i) => w < band[i]));
  assert.ok(width("Dijon", "Foot of the Jura").every(w => Math.abs(w - 50 / 20) < 0.15));
  assert.ok(titles["80 reach Dijon"] && titles["50 go on to the Jura"]);
});

test("The two musicians at Ferney are outside the fifty and the father outlives the daughter", () => {
  const stop = routes.flatMap(r => r.visits).find(v => v.place === "Ferney");
  assert.match(stop.note, /She dies first.*twelve hours later.*Neither belongs to the fifty/);
  for (const name of ["The daughter", "Her father"]) {
    const { points } = lines.find(l => l.name === name);
    assert.ok(points.every(p => distance(p, at("Ferney")) < 60));
  }
});

test("Four cross the Alps, Evelyn dies at Como and only Lionel survives the wreck", () => {
  const lastStop = { Evelyn: "Villa Pliniana", Adrian: "The storm", Clara: "The storm", Lionel: "Rome" };
  const crossing = lines.filter(l => l.kind === "cable" && l.name in lastStop);
  assert.deepEqual(crossing.map(l => l.name).sort(), Object.keys(lastStop).sort());
  for (const [name, place] of Object.entries(lastStop)) {
    const parts = lines.filter(l => l.name === name);
    let end = at("Sources of the Arveiron");
    for (const part of parts) {
      assert.ok(distance(end, part.points[0]) < 5, name);
      end = part.points.at(-1);
    }
    assert.ok(distance(end, at(place)) < 5, name);
  }
  assert.deepEqual(routes.at(-2).stops, ["The storm", "Shore near Ravenna", "Ravenna", "Forli", "Spoleto", "Rome"]);
  assert.equal(routes.at(-1).name, "The planned voyage");
  assert.match(routes.at(-1).note, /ends before he sails/);
});

test("the library plate keeps the narrowing brown band", () => {
  const { renderThumbSVG } = require("../tools/build");
  const { worlds } = require("../engine/spec").compile({ ids: ["the-last-man"] });
  const svg = renderThumbSVG(worlds[0]);
  const ribbons = structures.filter(s => s.tint === "#522c18");
  assert.ok(ribbons.length > 0);
  const colors = [...svg.matchAll(/\.(p\d+)\{[^}]*fill:#522c18\}/g)].map(m => m[1]);
  const paths = [...svg.matchAll(/<path [^>]*class="(p\d+)"/g)].filter(m => colors.includes(m[1]));
  assert.equal(paths.length, ribbons.length);
});
