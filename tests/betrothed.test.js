const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { compile } = require("../engine/spec");
const trips = require("../atlas/journeys");

const { worlds: [map] } = compile({ ids: ["betrothed"] });
const { routes } = map.books[0];
const byName = name => routes.find(r => r.name === name);

test("the lovers part after the lake crossing, and Renzo avoids the two named crossings", () => {
  assert.deepEqual(byName("The flight").stops, ["The village", "The Bione mouth", "The far shore", "Monza"]);
  const escape = byName("Renzo’s escape");
  assert.deepEqual(escape.stops, [
    "The cathedral", "The eastern gate", "Gorgonzola", "The hut by the Adda", "The crossing", "Bergamo",
  ]);
  for (const name of ["The village", "The castle of the Unknown", "The hut by the Adda", "The crossing"])
    assert.ok(Object.hasOwn(map.places.estimates, name), name);
  for (const name of ["Cassano", "Canonica"]) {
    assert.ok(Object.hasOwn(map.places.settlements, name));
    assert.ok(routes.every(r => !r.stops.includes(name)));
  }
  const lake = map.passages.find(p => p.from === "The Bione mouth");
  assert.equal(lake.mode, "sea");
  for (const route of routes) {
    const breaks = route.stops.filter((_, i) => trips.breakBefore(map, route, i));
    assert.equal(trips.legs(map, route).length + breaks.length, route.stops.length - 1, route.name);
  }
});

test("the Milan plan puts the lazaretto outside the eastern gate, with all six plague stops visible", () => {
  const route = byName("Renzo in the plague");
  const layout = trips.compute(map, [route], map.styles.parchment, 1);
  assert.deepEqual(layout.badges.map(b => b.name), [
    "Bergamo", "The village", "The gate Nuova", "The dead-cart", "The lazaretto", "Sesto",
  ]);
  assert.deepEqual(route.stops.filter((_, i) => trips.breakBefore(map, route, i)), ["The gate Nuova", "Sesto"]);
  assert.ok(trips.position(map, "The lazaretto")[1] < trips.position(map, "The eastern gate")[1]);
  assert.equal(route.visits[3].locator, "Ch. 33");
  assert.match(route.visits[4].note, /Father Felix leads the procession/);
  assert.match(route.visits[5].note, /Christopher releases Lucy/);
  for (const name of ["Chapel", "Women’s quarter", "Goats and infants"]) {
    const [x, y] = map.places.titles[name];
    const [left, top, w, h] = map.places.regions["The lazaretto"];
    assert.ok(x > left && x < left + w && y > top && y < top + h, name);
  }
});

test("Lucy and Renzo keep their map colours when selected, with the style palette in Ink or dark mode", () => {
  const blue = byName("Lucy carried off"), green = byName("Renzo in the plague");
  assert.equal(blue.tint, "#155fa8");
  assert.equal(green.tint, "#146640");
  const first = { title: "First", routes: [blue, green] };
  const second = { title: "Second", routes: [{ ...blue, tint: "#eee" }, green] };
  const mr = { data: map, style: "parchment", trips, cycles: [first, second] };
  vm.runInNewContext(fs.readFileSync(require.resolve("../atlas/reader/journeys-ui"), "utf8"), { _MR: mr });
  mr.routes = mr.buildMergedCatalog([second, first]).routes;
  mr.assignColors();
  assert.deepEqual(Array.from(mr.routes, r => r.color), [blue.tint, green.tint]);
  mr.style = "ink";
  mr.assignColors();
  assert.deepEqual(Array.from(mr.routes, r => r.color), map.styles.ink.routes.slice(0, 2));
  assert.equal(trips.color(0, { dark: true, routes: ["#fff"] }, green), "#fff");
  assert.equal(trips.color(0, map.styles.parchment, {}), map.styles.parchment.routes[0]);
  for (const r of [blue, green]) {
    const view = trips.compute(map, [r], map.styles.parchment, 1);
    assert.ok(view.legs.every(leg => leg.stroke === r.tint));
    assert.ok(view.badges.every(b => b.fill === r.tint));
  }
});

test("route tints use the same colour validation as the illustrated ground", t => {
  const base = path.join(__dirname, "..", ".scratch");
  fs.mkdirSync(base, { recursive: true });
  const dir = fs.mkdtempSync(path.join(base, "route-tint-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const spec = path.join(dir, "map.json");
  fs.writeFileSync(spec, JSON.stringify({
    version: 1, id: "sample", name: "Sample", geography: { chart: "land" },
    places: { settlements: { Quay: [20, 40] } },
    books: [{ title: "A crossing", routes: [{ name: "Boat", stops: ["Quay"], tint: "url(#pattern)" }] }],
  }));
  assert.throws(() => compile({ spec }), /tint.*hex color/);
});

test("seven town centres use the same north-up projection between Lecco and Milan", () => {
  const controls = require("../data/plates/europe.json")["the-betrothed"].places.slice(0, 7);
  for (const [name, , , , lon, lat] of controls) {
    const [x, y] = trips.position(map, name.replace(" d'Adda", ""));
    const x0 = 14 + (lon - 9.12) * 1257;
    const y0 = 14 + (45.92 - lat) * 1790;
    assert.ok(Math.hypot(x - x0, y - y0) <= 10, name);
  }
});
