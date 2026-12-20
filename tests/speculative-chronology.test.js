const test = require("node:test");
const assert = require("node:assert/strict");
const { weakLinks } = require("../tools/citation-domains");

const isSupportedSource = (s) =>
  typeof s === "string" &&
  (/^https:\/\/|; checked against an unofficial /.test(s) ||
    (weakLinks(s).length === 0 && /\S.*[,·]\s*\S/u.test(s) && !/^\s*[a-z][a-z\d+.-]*:/i.test(s)));

function sheet(id) {
  const dir = "../data/" + id + "-timeline/";
  const g = require(dir + "geography.json");
  const books = require(dir + "map.json").books.map(file => require(dir + file));
  const event = key => g.events.find(e => e.id === key);
  return { g, books, event };
}

test("Each scene has evidence, a locator and a stop in the correct volume", () => {
  for (const id of ["piranesi", "bas-lag", "little-big", "aegypt", "between-two-fires", "coldfire", "dying-earth"]) {
    const { g, books } = sheet(id);
    for (const item of [g.chronology, ...g.events, ...g.links]) {
      assert.ok(item.refs.length && item.refs.every(i => isSupportedSource(g.sources[i])), id);
      if (item !== g.chronology) assert.ok(item.locator.length > 3, id);
    }
    for (const book of books) {
      const stops = g.events.filter(e => e.books.includes(book.title)).map(e => e.name);
      assert.deepEqual([...book.routes[0].stops].sort(), stops.sort(), book.title);
      for (const route of book.routes) {
        for (const stop of route.stops) assert.ok(stops.includes(stop), book.title + " / " + stop);
        for (const i of route.refs) assert.ok(book.sources[i], route.name);
      }
    }
  }
});

test("The reconstructed interview and the entry dating the investigation are years apart", () => {
  const { event, g } = sheet("piranesi");
  assert.equal(event("pir-battersea-trap").date, "15 November 2012");
  assert.equal(event("pir-part6-wave").date, "Day 27, month 9");
  assert.ok(event("pir-london").t < event("pir-nov26-return").t);
  assert.equal(event("pir-three-tides").certainty, "inferred");
  assert.ok(g.links.some(l => l.from === "pir-part5-truth" && l.to === "pir-battersea-trap" && l.kind === "retrograde"));
});

test("Hedrigall's story and the immobilized Council have different temporal effects", () => {
  const { event, g } = sheet("bas-lag");
  assert.equal(event("bl-alternative").certainty, "disputed");
  assert.ok(g.links.some(l => l.from === "bl-missing" && l.kind === "divergence" && l.certainty === "disputed"));
  assert.ok(event("bl-time-golem").t < event("bl-ann-hari").t);
  assert.ok(event("bl-ann-hari").t < event("bl-monument").t);
});

test("Little, Big separates childhood scenes from the books that revisit them", () => {
  const { event } = sheet("little-big");
  for (const [earlier, later] of [["lb-edgewood-built", "lb-smoky-walk"], ["lb-stork", "lb-old-law-farm"]]) {
    assert.ok(event(earlier).t < event(later).t);
    assert.ok(event(earlier).order > event(later).order);
  }
  assert.equal(event("lb-sleep").certainty, "disputed");
  assert.equal(event("lb-world-elsewhere").orderSegment, "bk-5");
});

test("Ægypt separates the two clocks and keeps incompatible versions of a scene", () => {
  const { g, event } = sheet("aegypt");
  assert.equal(g.tracks.find(t => t.id === "bruno-rudolf").axisId, "A");
  assert.ok(g.warp.axisA.scale.segments.every(s => s.t1 <= 300));
  assert.ok(g.warp.axisB.scale.segments.every(s => s.t0 >= 300));
  assert.equal(event("ae-donkey").certainty, "disputed");
  assert.ok(g.links.some(l => l.kind === "divergence" && l.from === "ae-diesel" && l.to === "ae-petrol"));
  assert.ok(g.links.some(l => l.kind === "time-jump" && l.to === "ae-ball"));
});

test("The return to Normandy follows the damaged Avignon, with no assumed reset", () => {
  const { g, event } = sheet("between-two-fires");
  assert.ok(event("btf-harrowing-hell").t < event("btf-awakening").t);
  assert.ok(event("btf-awakening").t < event("btf-normandy-reborn").t);
  assert.ok(g.links.some(l => l.to === "btf-normandy-reborn" && l.certainty === "disputed"));
  assert.ok(!g.links.some(l => l.kind === "time-loop"));
});

test("Coldfire uses the author's A.S. calendar and separates the two family massacres", () => {
  const { event, books } = sheet("coldfire");
  assert.equal(event("cf-casca-sacrifice").date, "Day 13 (0/1 A.S.)");
  assert.equal(event("cf-schism").date, "c. 315 A.S.");
  assert.equal(event("cf-dominion-amoril").date, "613 A.S.");
  assert.ok(event("cf-merentha-sacrifice").t < event("cf-merentha-massacre").t);
  assert.ok(event("cf-mount-shaitan").t < event("cf-riven-born").t);
  assert.equal(books[3].routes[0].stops[0], event("cf-casca-sacrifice").name);
});

test("Cugel goes into deep time and back before the pilgrims, then loses a spell and travels north", () => {
  const { g, event, books } = sheet("dying-earth");
  const sequence = books[1].routes[0].stops;
  const pos = sequence.indexOf(event("de-pharesm").name);
  assert.deepEqual(sequence.slice(pos + 1, pos + 4), ["de-remote", "de-back", "de-pilgrims"].map(i => event(i).name));
  assert.ok(event("de-remote").t < event("de-pharesm").t);
  assert.ok(!g.links.some(l => l.kind === "time-loop" && l.from === "de-botched-spell"));
  assert.ok(g.links.some(l => l.kind === "time-jump" && l.from === "de-old-romarth-trip" && l.to === "de-vindication"));
});
