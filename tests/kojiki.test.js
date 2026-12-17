const assert = require("node:assert/strict");
const { test } = require("node:test");
const { loadReader, checkRoute } = require("./reader-route");
const [board, plan] = require("./companion")("kojiki", "kojiki", "kojiki-land");

const marks = board.geography.spec.filter(m => m.id);
const byId = Object.fromEntries(marks.map(m => [m.id, m]));
const [flight, emerging] = plan.books[0].routes;

test("Kojiki IX · only the two voices cross the stone", () => {
  const exchanges = marks.filter(m => m.mark === "link" && m.locator.includes("· IX ·"));
  assert.deepEqual(exchanges.map(m => [m.from, m.to, m.line, m.arrow]), [
    ["sister", "brother", "dotted", "end"],
    ["brother", "sister", "dotted", "end"],
  ]);
  assert.match(byId.threat.label, /1,000 deaths/);
  assert.match(byId.reply.label, /1,500 houses for childbirth/);
  const [x, y] = byId.stone.at;
  assert.ok(byId.sister.box[0] + byId.sister.box[2] < x && x < byId.brother.box[0]);
  assert.ok(exchanges[0].via[0][1] < y && y < exchanges[1].via[0][1]);
  assert.deepEqual(flight.stops, ["Palace door", "Inner room", "Grapes", "Shoots", "Three peaches"]);
  assert.match(byId.wish.note, /wishes to go/);
  assert.deepEqual(plan.books[0].routes.map(r => r.name), [
    "Izanagi", "Amaterasu", "Susanoo", "Ōkuninushi", "Fire-Subside",
    "Jim-mu", "Homu-chi-wake", "Yamato-take", "The white bird", "Jin-gō and the heir", "The red jewel",
    "Nin-toku", "Iha-no-hime", "Medori and Hayabusa-wake", "Ohoke and Woke", "Oki-me", "Three reigns",
  ]);
  assert.ok(!Object.hasOwn(plan.places.settlements, "Nether Distant Land"));
});

test("Kojiki XVI · the rope follows the hand and precedes the return of light", () => {
  assert.deepEqual(marks.filter(m => m.locator.includes("· XVI ·")).map(m => m.id),
    ["shut", "stamp", "laughter", "question", "mirror", "emerge", "rope", "light-0", "light-1"]);
  assert.deepEqual([byId.laughter.from, byId.question.from], ["stamp", "shut"]);
  assert.equal(byId.emerge.arrow, "end");
  assert.notEqual(byId.emerge.line, "dotted");
  assert.match(byId.rope.note, /behind Amaterasu/);
  assert.deepEqual(emerging.stops, ["Rock dwelling", "Open door", "Outside"]);
  const { structures, panels } = plan.geography;
  assert.ok(structures.length >= 120);
  assert.deepEqual(plan.land.coast, []);
  assert.equal(panels.y.length, 1);
  for (const route of [flight, emerging]) for (const place of route.stops) {
    const [x, y] = plan.places.settlements[place];
    assert.ok(y < panels.y[0] && x < panels.x[0]);
    assert.equal(y < plan.places.regions["The heavenly rock dwelling"][1], route === flight);
    assert.ok(x < 441, "The walk must stop before the separate picture of the barrier");
  }
});

test("Kojiki · follow each visit to the same passage in Chamberlain", () => {
  const reader = loadReader();
  for (const mark of marks) {
    const section = mark.locator.split(" · ")[1];
    const n = { IX: 9, XII: 12, XVI: 16, XXIII: 23, XLII: 42, LXXII: 72, CXXIV: 124, CLXIV: 164 }[section];
    assert.ok(board.geography.sources[mark.refs[0]].endsWith("/Section_" + n));
    checkRoute(reader, board, "#kojiki?item=" + mark.id, mark.id);
  }
  for (const route of plan.books[0].routes) {
    assert.deepEqual([...new Set(route.visits.flatMap(v => v.refs))], route.refs);
    for (const visit of route.visits) {
      assert.ok(visit.note && visit.locator);
      if (route.refs.length === 1) assert.deepEqual(visit.refs, route.refs);
      assert.equal(visit.refs.length, 1);
      const section = visit.locator.split(" · ").at(-2);
      const number = plan.books[0].sources[visit.refs[0]].split("_").at(-1);
      const values = { I: 1, V: 5, X: 10, L: 50, C: 100 };
      const n = [...section].reduce((total, c, i) => total +
        (values[c] < values[section[i + 1]] ? -values[c] : values[c]), 0);
      assert.equal(n, Number(number), visit.id);
      for (const { hash } of visit.links || []) {
        const { params } = reader.parseHashRoute(hash);
        checkRoute(reader, board, hash, params.item);
        assert.equal(board.geography.sources[byId[params.item].refs[0]], plan.books[0].sources[visit.refs[0]]);
      }
    }
  }
  const { params } = reader.parseHashRoute("#kojiki-land?visit=kojiki%2Foutside");
  const { route, index } = reader.findVisit(plan, params.visit);
  assert.equal(route.visits[index].links[0].hash, "#kojiki?item=rope");
});

test("Kojiki · the later notices keep the two transfers separate", () => {
  const last = plan.books[0].routes.at(-1);
  const legs = plan.passages.filter(p => last.stops.includes(p.from));
  assert.equal(legs.length, last.stops.length - 1);
  assert.deepEqual(legs.filter(p => !p.break).map(p => [p.from, p.to]), [
    ["Lake Ihare", "Middle tomb"], ["Ohonu", "Great tomb"],
  ]);
  assert.match(last.visits.at(-1).locator, /volume III · CLXXX/);
  assert.match(last.visits.at(-1).note, /Shinaga/);
  assert.ok(plan.passages.some(p => p.from === "Harima" && p.to === "Furnace" && p.break));
  assert.ok(plan.passages.some(p => p.from === "Naniha" && p.to === "The passage" && p.break));
});
