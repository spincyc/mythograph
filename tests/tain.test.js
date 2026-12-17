const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { compile } = require("../tools/data");

const { worlds: [sheet] } = compile({ spec: path.resolve(__dirname, "../data/tain/map.json") });
const { settlements, estimates, titles } = sheet.places;
const at = place => settlements[place] || estimates[place];
const [book] = sheet.books;
const route = name => book.routes.find(r => r.name === name);

test("the raid and the enlarged fords put the withe and the bull’s hill on the same ground", () => {
  const [divider] = sheet.geography.panels.x;
  const raid = (lon, lat) => [14 + (lon + 8.75) * 201, 14 + (55.30 - lat) * 344];
  const fords = (lon, lat) => [640 + (lon + 7.08) * 719, 14 + (54.39 - lat) * 1223];
  function near(name, [x, y]) {
    const [a, b] = at(name);
    assert.ok(Math.hypot(x - a, y - b) < 0.1, name);
  }
  near("Cruachan", raid(-8.30, 53.80));
  near("Ath Luain", raid(-7.94, 53.42));
  near("Iraird Chuillend", raid(-7.01, 53.72));
  near("Iraird Cuillenn", fords(-7.01, 53.72));
  near("Etan Tairb", raid(-6.49, 53.97));
  near("Ath Da Ferta", fords(-6.49, 53.97));
  near("Ath Fir Diad", fords(-6.54, 53.86));
  near("Emain Macha", fords(-6.70, 54.35));
  for (const leg of sheet.passages) {
    if ((at(leg.from)[0] < divider) !== (at(leg.to)[0] < divider)) {
      assert.ok(leg.break, leg.from + " to " + leg.to);
    }
  }
});

test("Medb camps at Cul Sibrinne before Cul Sibrille and takes different passes in the two accounts", () => {
  const out = route("Medb’s army, marching out").stops;
  const camps = ["Cul Sibrinne", "Granard", "Cul Sibrille"];
  assert.deepEqual(out.filter(place => camps.includes(place)), camps);
  assert.ok(at("Cul Sibrinne")[0] < sheet.geography.panels.x[0]);
  assert.ok(at("Cul Sibrille")[0] > sheet.geography.panels.x[0]);
  assert.deepEqual(route("The harrying of Cualnge").stops, [
    "Findabair Cuailnge", "The river Cronn", "Bernas Bo Cuailnge", "Colptha", "Glass Gatlaig", "Druim Fene",
  ]);
  const divided = route("Medb and Fergus’s half, in another account");
  assert.deepEqual(divided.stops.slice(0, 2), ["Findabair Cuailnge", "Bernas Ulad"]);
  assert.equal(route("Ailill’s half, in another account").stops[1], "The Midluachair road");
});

test("the seventeen scenes follow Faraday, with Lug’s vigil before Oengus at Ath Da Ferta", () => {
  const numbers = Object.keys(titles).filter(k => /^\d+ · /.test(k)).map(k => parseInt(k, 10));
  assert.deepEqual(numbers.sort((a, b) => a - b), Array.from({ length: 17 }, (_, i) => i + 1));
  const hero = route("Cuchulainn");
  assert.deepEqual(hero.stops.slice(hero.stops.indexOf("Focherd")), [
    "Focherd", "Ath Darteisc", "The mound in Lerga", "Breslech Mor", "Ath Da Ferta",
    "Fuilcarnn", "Ath Fir Diad", "Garach and Irgarach", "Ath Luain",
  ]);
  assert.match(hero.visits.find(v => v.place === "Ath Fir Diad").note, /Gae Bolga along the stream/);
  assert.deepEqual(route("Sualtaim").stops, ["Rath Sualtaim", "Fuilcarnn", "Emain Macha"]);
});

test("the Dun drops three pieces on his way home and dies beyond the trench in Cuib", () => {
  const home = route("The Brown Bull, going home");
  assert.deepEqual(home.stops, [
    "Tarbga in Mag Ai", "The loch by Cruachan", "Cruachan", "Findlethe", "Ath Luain",
    "Iraird Chuillend", "Tromma", "Etan Tairb", "Gort Buraig", "Druim Tairb",
  ]);
  const note = place => home.visits.find(v => v.place === place).note;
  assert.match(note("Findlethe"), /shoulder-blade/);
  assert.match(note("Ath Luain"), /drops the loin/);
  assert.match(note("Tromma"), /liver falls/);
  assert.match(note("Gort Buraig"), /trench/);
  assert.match(note("Druim Tairb"), /between Ulster and Iveagh/);
  assert.ok(home.stops.every(place => at(place)[0] < sheet.geography.panels.x[0]));
});

test("all twelve journeys have a Faraday passage for each stop", () => {
  assert.equal(book.routes.length, 12);
  assert.match(book.sources[0], /14391/);
  for (const r of book.routes) {
    assert.deepEqual(r.visits.map(v => v.place), r.stops);
    for (const visit of r.visits) {
      assert.ok(visit.refs.includes(0), visit.id);
      assert.match(visit.locator, /Faraday .*lines \d+–\d+/);
    }
  }
});
