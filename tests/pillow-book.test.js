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
  for (const mark of outing.geography.spec.filter(m => m.id)) {
    checkRoute(reader, outing, "#pillow-book-cuckoos?item=" + mark.id, mark.id);
    assert.match(mark.locator, /L\d+–\d+/);
    assert.deepEqual(mark.refs, [0]);
  }
  assert.match(item("bridge").note, /proposes.*No one says they reached it/);
  assert.equal(item("cricket").line, "dashed");
  assert.equal(item("cuckoo").line, "dashed");
  assert.match(item("heard").note, /Akinobu’s house.*deafening/);
  assert.match(item("song").note, /Two turn the machine.*never says the birds fall silent/);
  assert.match(item("letter").note, /spray he took from the carriage/);
  assert.match(item("salad").note, /Shōnagon adds the beginning/);
});
