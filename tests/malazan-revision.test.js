const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");
const { sharedAssets } = require("../engine/assets");
const map = require("../atlas/cartography");
const trips = require("../atlas/journeys");

const { worlds: [wu] } = compile({ ids: ["malazan"] });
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
    assert.ok(dry(point), name);
    return region(point);
  };
  test(stage + " Korel has a central Tower islet, a ring of water and two distinct crater rims", () => {
    const tower = island("Sky Tower"), remnant = island("Remnant Isle"), protector = island("Protector Isle");
    assert.equal(new Set([tower, remnant, protector, island("Storm"), island("Thol")]).size, 5);
    const [x, y] = at("Sky Tower");
    for (let i = 0; i < 32; i++) {
      const angle = i * Math.PI / 16;
      const radial = r => [x + r * Math.cos(angle), y + r * Math.sin(angle)];
      assert.equal(region(radial(2)), tower);
      assert.equal(region(radial(9)), -1, "open water around Sky Tower");
    }
    assert.equal(region([x, y - 21]), remnant);
    assert.equal(region([x, y + 21]), protector);
    assert.equal(region(at("Tower Sea")), -1);
    for (const name of ["Shelter", "Elri", "Kor", "Blood Isthmus", "Theft", "Lamentable Moll"])
      assert.equal(island(name), island("Storm"));
    for (const name of ["Aamil", "Paliss", "Banith", "Three Sisters", "Kevil"])
      assert.equal(island(name), island("Thol"));
    assert.notEqual(island("East Watch"), island("Kevil"));
  });
  test(stage + " Otataral separates the pilgrim’s crossing from the mine escape", () => {
    const main = island("Hissar"), isle = island("Karakarang");
    assert.notEqual(main, isle);
    for (const name of ["Otataral Island", "Skullcup", "Rutu Jelba", "Dosin Pali", "Talgai Mountains"])
      assert.equal(island(name), isle);
    assert.equal(island("Ehrlitan"), main);
    assert.notEqual(island("Galladi"), isle);
    assert.equal(region(at("Otataral Sea")), -1);
    assert.equal(region(titles["Talgai Sea"]), -1);
    assert.ok(at("Karakarang")[1] < at("Rutu Jelba")[1]);
    assert.ok(at("Rutu Jelba")[0] < at("Skullcup")[0]);
    assert.ok(at("Skullcup")[1] < at("Dosin Pali")[1]);
    assert.ok(at("Dosin Pali")[0] > at("Hissar")[0]);
    assert.equal(region(at("Sinker Lake")), isle);
    assert.ok(lake(at("Sinker Lake")) >= 0);
    const pilgrim = wu.land.roads.find(r => r.name === "Tano pilgrim route");
    const leg = trips.segmentInfo(wu, "Karakarang", "Rutu Jelba", "Fiddler");
    assert.equal(leg.mode, "land");
    assert.deepEqual(leg.points, pilgrim.points);
    assert.equal(trips.segmentInfo(wu, "Rutu Jelba", "Ehrlitan", "Fiddler").mode, "sea");
  });
  test(stage + " chart distinguishes channels, lake shores and the southern desert", () => {
    for (const name of Object.keys(settlements)) island(name);
    for (const name of ["Lake Fort", "Destruction", "Sea of Glass", "Anibar forest"]) island(name);
    for (const name of ["The Narrows", "Sea of Gold", "Sea of Dread", "Off Cawn", "Off Belikan", "Sparrow Pass Cut"]) assert.equal(region(at(name)), -1);
    for (const [name, point] of Object.entries(titles)) if (point[4] === "sea") assert.ok(!dry(point), name);
    assert.equal(titles["Sea of Glass"][4], "desert");
    assert.ok(at("Sea of Glass")[1] > at("Stratem")[1]);
  });
  test(stage + " roads stay on land and charted voyages clear intervening islands", () => {
    function check(points, mode, name) {
      // Sailing legs may include the approach between an inland stop and its port.
      let offshore = false, landed = false;
      for (let i = 1; i < points.length; i++) {
        const [x, y] = points[i - 1], dx = points[i][0] - x, dy = points[i][1] - y;
        const steps = Math.max(1, Math.ceil(2 * Math.hypot(dx, dy)));
        for (let j = 0; j <= steps; j++) {
          const point = [x + dx * j / steps, y + dy * j / steps];
          if (mode === "land") assert.ok(dry(point), name);
          else if (!dry(point)) {
            assert.ok(!landed, name);
            offshore = true;
          } else if (offshore) landed = true;
        }
      }
    }
    for (const road of wu.land.roads) check(road.points, "land", road.name);
    for (const p of wu.passages) if (p.mode === "sea" || p.mode === "land")
      check([at(p.from), ...p.via, at(p.to)], p.mode, p.from + " → " + p.to);
  });
}

test("The Bonehunters keeps the Anibar expedition on Seven Cities and Kalam at the Deadhouse", () => {
  const book = wu.books.find(b => b.title === "The Bonehunters");
  const route = name => book.routes.find(r => r.name === name);
  const forest = ["Anibar forest", "Olphara Peninsula"];
  for (const name of ["Karsa Orlong", "Samar Dev", "Boatfinder", "Anibar expedition"]) {
    const expected = ["Karsa Orlong", "Samar Dev"].includes(name) ? ["Ugarat", "Jhag Odhan", ...forest] : forest;
    assert.deepEqual(route(name).stops, expected);
    for (let i = 1; i < expected.length; i++)
      assert.equal(trips.segmentInfo(wu, expected[i - 1], expected[i], name).mode, "land");
  }
  assert.equal(route("Kalam Mekhar").stops.at(-1), "Deadhouse");
  assert.equal(trips.segmentInfo(wu, "Drift Avalii", "Quon Tali", "Icarium").mode, "portal");
  assert.equal(trips.segmentInfo(wu, "Pale", "Darujhistan", "Coll").mode, "land");
  assert.equal(trips.segmentInfo(wu, "Pale", "Darujhistan", "Anomander Rake").mode, "air");
  for (const [a, b] of [["Thol", "Sea of Storms"], ["Black Coral", "The Spire"], ["Hissar", "Aren"]])
    assert.ok(trips.segmentInfo(wu, a, b).passage.break);
});

test("regional exports carry the islands, ports and water labels at their preset framing", () => {
  for (const [region, labels] of Object.entries({
    "Stormwall installations": ["Wind Tower", "Tower of Ruel’s Tears", "Great Tower", "Tower of Stars", "Ice Tower"],
    "Tower Sea": ["Remnant Isle", "Protector Isle", "Sky Tower", "Tower Sea"],
    "Otataral Island": ["Karakarang", "Rutu Jelba", "OTATARAL ISLAND", "Dosin Pali", "Skullcup"],
    Fist: ["Paliss", "Fist Sea", "Three Sisters", "Kevil"],
  })) {
    const svg = trips.sheet(wu, plate, regions[region], "Regional chart", [], 1500);
    for (const label of labels) assert.ok(svg.includes(">" + label + "<"), label);
  }
});

test("offshore encounters, the flood rescue and Antsy’s return preserve the limits of the witnesses", () => {
  function visits(title, name) {
    return wu.books.find(b => b.title === title).routes.filter(r => r.stops.includes(name));
  }
  assert.equal(visits("Deadhouse Landing", "Off Cawn").length, 8);
  assert.equal(visits("Deadhouse Landing", "Cawn").length, 0);
  assert.ok(visits("Forge of the High Mage", "Cawn").length);
  const ship = visits("Forge of the High Mage", "Off Belikan");
  assert.equal(ship.length, 3);
  for (const route of ship) {
    assert.deepEqual(route.stops, ["Ictor", "Belade", "Off Belikan", "Sparrow Pass Cut"]);
    for (let i = 1; i < route.stops.length; i++)
      assert.equal(trips.segmentInfo(wu, route.stops[i - 1], route.stops[i], route.name).mode, "sea");
  }
  const rescued = visits("The God Is Not Willing", "Blued Spine Hills")
    .filter(r => r.stops.at(-2) === "Culvern battlefield");
  assert.equal(rescued.length, 7);
  for (const route of rescued)
    assert.equal(trips.segmentInfo(wu, ...route.stops.slice(-2), route.name).mode, "portal");
  const antsy = visits("Orb Sceptre Throne", "The Spawns").find(r => r.name === "Antsy");
  assert.match(trips.breakBefore(wu, antsy, 2), /K’rul’s Bar/);
  assert.equal(trips.legs(wu, antsy).length, 1);
});
