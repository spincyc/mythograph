const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");
const { sharedAssets } = require("../engine/assets");
const map = require("../atlas/cartography");
const trips = require("../atlas/journeys");

const { worlds: [wu] } = compile({ ids: ["malazan"], reliefTier: "none" });
wu.assets = sharedAssets();
const plate = map.plate(wu, "parchment");
const { settlements, estimates, details, titles, regions } = wu.places;
const at = name => (settlements[name] || estimates[name] || details[name] || titles[name]).slice(0, 2);

function index(polygons) {
  const boxes = polygons.map(ring => {
    const xs = ring.map(p => p[0]), ys = ring.map(p => p[1]);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  });
  return ([x, y]) => polygons.findIndex((ring, i) =>
    x >= boxes[i][0] && y >= boxes[i][1] && x <= boxes[i][2] && y <= boxes[i][3] &&
    map.contains(ring, x, y));
}

// Rendering roughens each coast and lake. Narrow straits must survive that step.
for (const [stage, coast, lakes] of [
  ["authored", wu.land.coast, wu.land.lakes],
  ["rendered", plate.geom.coastPolys, plate.geom.lakePolys],
]) {
  const region = index(coast), lake = index(lakes);
  const dry = point => region(point) >= 0 && lake(point) < 0;
  const island = name => {
    const point = at(name);
    assert.ok(dry(point), `${stage} ${name}`);
    return region(point);
  };
  test(stage + " Korel has a distinct Sky Tower islet, Remnant Isle, Korel, and Fist", () => {
    const tower = island("Sky Tower"), remnant = island("Remnant Isle"), storm = island("Storm"), thol = island("Thol");
    assert.equal(new Set([tower, remnant, storm, thol]).size, 4);
    for (const name of ["Shelter", "Kor", "Lamentable Moll"])
      assert.equal(island(name), storm, name);
    for (const name of ["Aamil", "Paliss", "Banith"])
      assert.equal(island(name), thol, name);
  });
  test(stage + " Otataral separates the pilgrim’s crossing from the mainland Ehrlitan", () => {
    const main = island("Hissar"), isle = island("Karakarang");
    assert.notEqual(main, isle);
    for (const name of ["Skullcup", "Rutu Jelba", "Dosin Pali"])
      assert.equal(island(name), isle, name);
    assert.equal(island("Ehrlitan"), main);
    assert.equal(trips.segmentInfo(wu, "Karakarang", "Rutu Jelba", "Fiddler").mode, "land");
    assert.equal(trips.segmentInfo(wu, "Rutu Jelba", "Ehrlitan", "Fiddler").mode, "sea");
  });
  test(stage + " sea titles stay over open water and core land settlements sit on land", () => {
    for (const [name, point] of Object.entries(titles)) if (point[4] === "sea" && name !== "Lake Azur") assert.ok(!dry(point), name);
    for (const name of ["Darujhistan", "Unta", "Aren", "Letheras", "Malaz City", "Li Heng", "Anibar Forest", "Olphara Peninsula"]) {
      island(name);
    }
  });
}

test("The Bonehunters keeps Karsa/Anibar on Seven Cities and Kalam ending at the Deadhouse", () => {
  const book = wu.books.find(b => b.title === "The Bonehunters");
  const route = name => book.routes.find(r => r.name === name);
  assert.deepEqual(route("Karsa Orlong").stops, ["Ugarat", "Jhag Odhan", "Olphara Peninsula"]);
  assert.deepEqual(route("Anibar").stops, ["Jhag Odhan", "Anibar Forest"]);
  assert.equal(route("Kalam").stops.at(-1), "Deadhouse");
});

test("regional exports carry major theaters at their preset framing", () => {
  for (const [region, labels] of Object.entries({
    "Seven Cities": ["Aren", "Ehrlitan", "Hissar"],
    "Genabackis": ["Darujhistan", "Pale", "Capustan"],
    "Quon Tali": ["Unta", "Li Heng", "Malaz City"],
    "Lether & Kolanse": ["Letheras"],
  })) {
    const svg = trips.sheet(wu, plate, regions[region], "Regional chart", [], 1500);
    for (const label of labels) assert.ok(svg.includes(">" + label + "<"), `${region}: ${label}`);
  }
});
