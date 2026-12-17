const test = require("node:test");
const assert = require("node:assert/strict");

const places = id => require(`../data/${id}/places.json`);
const geography = id => require(`../data/${id}/geography.json`);
const at = (id, name) => {
  const p = places(id);
  const place = p.settlements[name] || p.estimates[name];
  assert.ok(place, `${id}: ${name}`);
  return place.at || place;
};
const routes = file => require(`../data/${file}`).routes;
const route = (file, name) => routes(file).find(r => r.name === name).stops;

const inside = ([x, y], ring) => ring.reduce((hit, [x1, y1], i) => {
  const [x2, y2] = ring[(i + 1) % ring.length];
  return (y1 > y) !== (y2 > y) && x < (x2 - x1) * (y - y1) / (y2 - y1) + x1 ? !hit : hit;
}, false);
const area = ring => Math.abs(ring.reduce((sum, [x, y], i) => {
  const [u, v] = ring[(i + 1) % ring.length];
  return sum + x * v - u * y;
}, 0)) / 2;

test("Earthsea follows Le Guin's map: Paln and Semel west of Havnor, Atuan east of Karego-At, Selidor far west", () => {
  const earthsea = name => at("earthsea", name);
  const [havnorX, havnorY] = earthsea("Havnor Great Port");
  const [rokeX, rokeY] = earthsea("Roke");
  const { coast } = require("../data/earthsea/land.json");
  const island = name => {
    const ring = coast.find(points => inside(earthsea(name), points));
    assert.ok(ring, `${name} stands on land`);
    return ring;
  };

  assert.ok(earthsea("Paln")[0] < havnorX - 100 && earthsea("Paln")[1] < rokeY - 100, "Paln lies west of Havnor, well north of Roke");
  assert.ok(area(island("Paln")) > 3 * area(island("Roke")), "Paln is a large island");
  assert.ok(earthsea("Semel")[0] < havnorX && earthsea("Semel")[1] < havnorY, "Semel lies north-west of Havnor");
  assert.ok(earthsea("Atuan")[0] > earthsea("Karego-At")[0], "Atuan lies east of Karego-At");
  assert.ok(earthsea("Karego-At")[0] > havnorX && rokeX < havnorX);
  const west = Math.min(...Object.keys(places("earthsea").settlements).map(name => earthsea(name)[0]));
  assert.equal(earthsea("Selidor")[0], west, "Selidor is the westernmost settlement");
  for (const name of ["Havnor Great Port", "Semel", "Atuan", "Karego-At", "Iffish", "Ismay", "Astowell", "Selidor"]) island(name);
});

test("Ged and Vetch sail from Ismay past Astowell, the last land, into the open sea", () => {
  const file = "earthsea/earthsea-01.json";
  assert.doesNotMatch(JSON.stringify([places("earthsea"), routes(file)]), /Isnay/);
  for (const name of ["Ged", "Vetch", "Voyage of Lookfar (East Reach Hunt)"]) {
    const stops = route(file, name);
    const i = stops.indexOf("Astowell");
    assert.deepEqual(stops.slice(i - 1, i + 2), ["Ismay", "Astowell", "Far Eastern Open Sea"], name);
  }
  const east = Math.max(...Object.keys(places("earthsea").settlements).map(name => at("earthsea", name)[0]));
  assert.equal(at("earthsea", "Astowell")[0], east);
});

test("Arrakis keeps the Bight beside Sietch Tabr and Observatory Mountain west of Arrakeen", () => {
  const arrakis = name => at("dune-arrakis", name);
  const pole = arrakis("Polar Sink"), bight = arrakis("Bight of the Cliff"), tabr = arrakis("Sietch Tabr");
  assert.ok(bight[0] < tabr[0] && bight[1] > tabr[1] && Math.hypot(bight[0] - tabr[0], bight[1] - tabr[1]) < 70);
  assert.ok(bight[0] < pole[0] && bight[1] < pole[1], "north-west of the pole");
  const peak = arrakis("Observatory Mountain");
  assert.ok(peak[0] < arrakis("Carthag")[0] && peak[0] < arrakis("Arrakeen")[0] && peak[1] < arrakis("Hagga Basin")[1]);
});

test("The Wheel of Time camps at Imre Stand before Cold Rocks Hold and puts Cantorin off Toman Head", () => {
  const four = routes("wheel-of-time/books/wot-04.json").filter(r => r.stops.includes("Imre Stand"));
  assert.equal(four.length, 6);
  for (const { name, stops } of four) {
    assert.equal(stops[stops.indexOf("Imre Stand") - 1], "Rhuidean", name);
    assert.equal(stops[stops.indexOf("Imre Stand") + 1], "Cold Rocks Hold", name);
  }
  for (const { name, stops } of routes("wheel-of-time/books/wot-05.json").filter(r => r.stops.includes("Jangai Pass"))) {
    assert.equal(stops[stops.indexOf("Jangai Pass") - 1], "Rhuidean", name);
  }
  const xy = name => places("wheel-of-time").settlements[name].slice(0, 2);
  const [cantorin, falme, rhuidean, imre, coldRocks] = ["Cantorin", "Falme", "Rhuidean", "Imre Stand", "Cold Rocks Hold"].map(xy);
  assert.ok(cantorin[0] < falme[0] && Math.abs(cantorin[1] - falme[1]) < 40);
  assert.ok(Math.hypot(imre[0] - rhuidean[0], imre[1] - rhuidean[1]) < Math.hypot(imre[0] - coldRocks[0], imre[1] - coldRocks[1]) / 2);
});

test("Westeros: the royal party passes the inn before Darry, and Jaime passes Harrenhal before Darry", () => {
  const royal = routes("asoiaf/book-01.json").filter(r => r.stops.includes("Darry"));
  assert.equal(royal.length, 9);
  for (const { name, stops } of royal) assert.equal(stops[stops.indexOf("Darry") - 1], "Crossroads Inn", name);
  const jaime = routes("asoiaf/book-04.json").filter(r => r.stops.includes("Darry"));
  assert.equal(jaime.length, 3);
  for (const { name, stops } of jaime) {
    assert.deepEqual(stops, ["King's Landing", "Harrenhal", "Darry", "Riverrun"], name);
  }
});

test("Glanton's company follows the chapters of Blood Meridian", () => {
  const company = route("blood-meridian/bm-01.json", "Glanton’s Scalp-Hunting Company");
  const order = ["Corralitos", "Janos", "Santa Rita del Cobre", "Dry Lake Bed Massacre", "Hueco Tanks", "Nácori", "Jesús María", "Ures", "Santa Cruz", "Tucson"];
  assert.deepEqual(company.filter(stop => order.includes(stop)), order);
  const kid = route("blood-meridian/bm-01.json", "The Kid (The Man)");
  assert.ok(kid.indexOf("Ures") < kid.indexOf("The Burning Tree") && kid.indexOf("The Burning Tree") < kid.indexOf("Santa Cruz"));
  assert.equal(route("blood-meridian/bm-01.json", "John Jackson (White)").at(-1), "Janos");

  const { spec } = geography("blood-meridian-flow");
  const ledger = spec.artifacts.find(a => a.id === "art-ledger").stops;
  const refusal = ledger.find(s => /Webster/.test(s.text));
  assert.equal(refusal.stage, "corralitos-janos");
  assert.match(refusal.text, /Ch\. 11/);
});

test("Diagram rows keep the dates, chapters and actors their texts support", () => {
  const depart = geography("border-trilogy-itinerary").spec.samples.find(s => s.id === "s06-grady-depart");
  assert.match(depart.breakLabel, /SPRING 1950/);
  assert.match(depart.note, /buried in autumn 1949.*spring 1950, an estimate/);

  const fork = geography("ulysses-score").spec.cues.find(c => c.id === "tuning-fork");
  assert.match(fork.agent, /probably Simon Dedalus/);
  assert.doesNotMatch(JSON.stringify(fork), /Goulding/);

  const { subtitle, spec } = geography("mrs-dalloway-mandala");
  const hours = (spec.dial.t1 - spec.dial.t0) / 60;
  assert.equal(hours, 17);
  assert.ok(subtitle.includes(`${hours}-Hour`));

  const doubloon = geography("moby-dick-matrix").spec.motifs.lanes.find(l => l.id === "doubloon").stops;
  assert.match(doubloon[0].note, /Before the first gam.*Ch\. 36/);
  assert.match(doubloon.at(-1).note, /After the last gam.*Ch\. 133/);

  assert.doesNotMatch(JSON.stringify(geography("malazan-chain-flow")), /turns? south|civilians north/);
  const leak = geography("green-bone-ledger").spec.entries.find(e => e.id === "doru-leak");
  assert.notEqual(leak.actor, "No Peak Clan");
});

test("Schematic sheets do not claim to follow a published map", () => {
  assert.match(geography("bas-lag-new-crobuzon").note, /does not follow the printed map/);
  assert.match(geography("elric").note, /does not follow/);
  assert.match(geography("first-law").note, /does not follow the published Best Served Cold map/);
  assert.match(geography("first-law-theaters").note, /differ from the published maps/);
  assert.match(geography("broken-earth").note, /coastline.*this atlas’s own/);
  assert.match(geography("dune-arrakis").note, /bearings and distances from the pole are approximate/);
  assert.match(geography("divine-comedy").note, /opposite side of the globe.*not Dante’s geometry/);
});
