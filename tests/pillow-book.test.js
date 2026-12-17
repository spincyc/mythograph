const assert = require("node:assert/strict");
const { test } = require("node:test");
const { loadReader, checkRoute } = require("./reader-route");
const [house, outing] = require("./companion")("pillow-book", "pillow-book", "pillow-book-cuckoos");
const [litter, ladies, host] = house.books[0].routes;
const item = id => outing.geography.spec.find(mark => mark.id === id);

test("At Narimasa’s house the watchers change sides of a threshold", () => {
  assert.equal(house.geography.allEstimated, true);
  assert.ok(house.geography.structures.length >= 120);
  assert.deepEqual(litter.stops, ["East gate", "Narimasa’s house"]);
  assert.deepEqual(ladies.stops, ["The carriages", "North gate", "Muddy footpath", "Guardhouse", "East wing"]);
  assert.deepEqual(host.stops, ["Under the eaves", "Sliding door"]);
  assert.match(ladies.visits[3].note, /stare at them/);
  assert.match(ladies.visits[4].note, /lamp.*lights Narimasa/);
  assert.match(host.visits[1].note, /refuse him/);
  assert.deepEqual(house.passages.filter(p => p.break).map(p => [p.from, p.to]), [["Guardhouse", "East wing"]]);
  const reader = loadReader();
  const path = reader.findVisit(house, "ladies/paths");
  assert.equal(path.route, ladies);
  assert.match(path.route.visits[path.index].note, /scholarship.*muddy paths/);
  checkRoute(reader, outing, ladies.visits[0].links[0].hash, "blossom");
});

test("The printed and reconstructed years stay apart from the birthday", () => {
  const [move, birth] = litter.visits;
  assert.match(move.note, /Waley prints 998.*month eight.*Koten Library.*999/);
  assert.doesNotMatch(move.note, /day seven/);
  assert.match(birth.note, /three months later.*1000.*day seven of month eleven in 999/);
  const urls = visit => visit.refs.map(i => house.books[0].sources[i]);
  assert.ok(urls(move).some(url => url.includes("kotenlibrary.jp/en/makura/007/")));
  assert.ok(urls(birth).some(url => url.includes("musashino-u.ac.jp")));
});

test("Two reports at the proposed bridge give way to the sound of threshing and singing", () => {
  const reader = loadReader();
  const comparisons = {
    bridge: [1, 2], cricket: [1, 5], ground: [1], song: [1, 3], forgotten: [1, 5],
    race: [5], salad: [1, 2], vigil: [1, 4, 5],
  };
  for (const mark of outing.geography.spec.filter(m => m.id)) {
    checkRoute(reader, outing, "#pillow-book-cuckoos?item=" + mark.id, mark.id);
    assert.match(mark.locator, /L\d+–\d+/);
    assert.deepEqual(mark.refs, [0, ...(comparisons[mark.id] || [])], mark.id);
  }
  assert.match(item("bridge").note, /proposes.*No one says they reached it/);
  assert.equal(item("cricket").line, "dashed");
  assert.equal(item("cuckoo").line, "dashed");
  assert.match(item("heard").note, /Akinobu’s house.*deafening/);
  assert.match(item("song").note, /Two turn the machine.*never says the birds fall silent/);
  assert.match(item("letter").note, /spray he took from the carriage/);
  assert.match(item("salad").note, /Shōnagon adds the beginning/);
});

test("The suggested bridge and the month-four festival stay off the carriage route", () => {
  const reader = loadReader();
  const trip = reader.findVisit(house, "outing/palace").route;
  assert.deepEqual(trip.stops, ["Palace", "Riding ground", "Road to Kamo", "Akinobu’s house", "First Ward", "Eastern Gate", "Palace"]);
  assert.match(trip.visits[0].note, /suggest.*Northern Gate/);
  assert.match(trip.visits[2].label, /memory of month four/);
  assert.match(trip.visits[5].note, /Tsuchimikado/);
  const spray = reader.findVisit(house, "spray/paper").route;
  assert.deepEqual(spray.stops, ["First Ward", "Ichijō Avenue", "Eastern Gate", "First Ward", "Palace"]);
  assert.match(spray.visits.at(-1).note, /messenger delivers/);
  for (const [id, target] of [["outing/palace", "bridge"], ["outing/house", "song"], ["outing/confession", "salad"], ["spray/paper", "letter"]]) {
    const { route, index } = reader.findVisit(house, id);
    checkRoute(reader, outing, route.visits[index].links[0].hash, target);
  }
});

test("Waley’s arrangement and the two numbered Japanese texts stay distinct", () => {
  assert.match(item("bridge").note, /§99 in Yuku Koten.*§100 in Koten Library/);
  assert.match(item("cricket").note, /cricket.*higurashi.*cicada/);
  assert.match(item("song").note, /no lyrics.*§241.*another scene/);
  assert.match(item("forgotten").text, /nearly forget the poem/);
  assert.match(item("salad").note, /bracken shoots/);
  assert.match(item("vigil").locator, /L828–845.*§§100–101/);
  const visits = new Map(house.books[0].routes.flatMap(route => route.visits.map(v => [v.id, v])));
  for (const [id, section] of [["pages/home", 320], ["service/lamp", 179], ["advice/bow", 8],
    ["temple/lamps", 119], ["crowd/view", 309], ["village/yomogi", 202]]) {
    const v = visits.get(id);
    assert.match(v.locator, new RegExp("§" + section + "(?![0-9])"));
    assert.ok(v.refs.some(i => house.books[0].sources[i].endsWith("/makura/" + String(section).padStart(3, "0") + "/")));
  }
  assert.match(visits.get("temple/lamps").note, /lamps light the Buddha/);
  assert.match(visits.get("crowd/view").note, /block her sight/);
  assert.match(visits.get("leave/address").note, /Minamoto no Narimasa.*Taira no Narimasa/);
  assert.match(visits.get("advice/bow").note, /Korenaka.*interview.*Koten.*himself/);
  assert.match(visits.get("pages/court").note, /circulation at court.*afterword/);
});
