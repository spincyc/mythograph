const assert = require("node:assert/strict");
const { describe, test } = require("node:test");
const companion = require("./companion");
const diagram = require("../atlas/render/diagram");
const { contains, polyBox } = require("../atlas/render/base");
const { plateLimit, renderThumbSVG } = require("../tools/build");
const { views } = require("../tools/generators/shorter-works");
const readings = require("../data/works/shorter.json");

// Every title is its own set. Run the helper inside that title's suite so the
// shared review assertion has a distinct full name for each book.
const readingsById = new Map(readings.map(w => [w.id, w]));
const group = "shorter-works";
const compiled = {};
for (const key of new Set(views.map(([key]) => key))) {
  const title = readingsById.get(key).title;
  const ids = views.filter(([work]) => work === key).map(([, suffix]) => group + suffix);
  describe(title, () => {
    const set = companion(group, ...ids);
    for (const world of set) compiled[world.id] = world;
    test("only this book appears and every reading is sourced", () => {
      for (const world of set) {
        assert.deepEqual(world.books.map(b => b.title), [title]);
        assert.ok(Buffer.byteLength(renderThumbSVG(world)) < plateLimit(world));
        for (const m of world.geography.spec || []) {
          if (m.id || ["link", "card"].includes(m.mark)) {
            assert.ok(m.locator && m.note && m.refs?.length, m.id);
            assert.ok(m.refs.every(i => world.geography.sources[i]));
          }
        }
      }
    });
  });
}

function open(suffix, focusId) {
  const world = compiled[group + suffix];
  const g = world.geography;
  const view = { focusId };
  const scene = diagram.buildScene(world.styles.parchment, g, diagram.prepare(g, view), world, { dynamicView: view });
  const picked = scene.hits.find(hit => hit.id === focusId);
  assert.ok(picked?.note, "#" + world.id + "?item=" + focusId);
  assert.equal(scene.meta.readout.note, picked.note);
  return Object.fromEntries(g.spec.filter(m => m.id).map(m => [m.id, m]));
}

test("BodyMod forks at P879, without a route to the clerk", () => {
  const m = open("", "number");
  assert.equal(m.number.title, "P879");
  const towns = Object.values(m).filter(l => l.from === "number").map(l => m[l.to].title);
  assert.deepEqual(towns, ["Ketchikan", "Seattle"]);
  assert.deepEqual(compiled[group].books[0].routes, []);
});

test("only the multiple of eight comes back through the sloth", () => {
  const m = open("-beans", "sloth");
  const [first, second, last] = [m.estimate, m.revision, m.sloth].map(v => Number(v.title.replaceAll(",", "")));
  assert.deepEqual([first % 8, second - first, second % 8], [5, 3, 0]);
  assert.equal(last, second);
  assert.equal(m.match.to, "sloth");
});

test("one residential window serves two uses and the office floor stays open", () => {
  const m = open("-jipi", "apartment");
  assert.equal(m.apartment.title, "50");
  assert.deepEqual(Object.values(m).filter(l => l.from === "apartment").map(l => l.to), ["lodging", "consulate"]);
  assert.match(m.office.text, /unknown/);
  assert.deepEqual(m.index.refs, [0, 1]);
});

test("the bar changes shelter above Everest, but 20 km measures the stock", () => {
  const m = open("-tower", "hut");
  assert.match(m.hut.note, /Everest/);
  assert.match(m.stock.note, /construction/);
  assert.match(m.nickname.note, /10,000/);
  assert.deepEqual(m.oxygen.refs, [1]);
});

test("Stephenson laughs on the WELL while Fahlman’s closing sign stays unresolved", () => {
  const m = open("-smile", "well");
  assert.equal(m[m["well-reading"].to].title, "He laughs aloud");
  assert.match(m.fahlman.note, /open/);
  assert.equal(m["directive-response"].title, "A straight face");
});

test("the line crosses the river between offices and factories", () => {
  const m = open("-lounge", "lines");
  assert.deepEqual([m.lines.from, m.lines.to, m.lines.line], ["factory", "offices", "dashed"]);
  assert.match(m.lines.note, /no specific circuit/);
});

test("the window log has exactly two timed arrivals over 180 minutes", () => {
  const m = open("-watch", "dog");
  const elapsed = item => (item.at[0] - m.start.at[0]) * 180 / (m.end.at[0] - m.start.at[0]);
  assert.equal(elapsed(m.car), 15);
  assert.equal(elapsed(m.papers), 25);
  assert.ok(!m.dog.at && !m.theft.at);
  assert.match(m.broadcast.locator, /satire/);
});

test("FLAG reaches three small islands and crosses the Nile Delta on land", () => {
  const { land, places, passages } = compiled[group + "-cable"];
  const towns = places.settlements;
  for (const name of ["Penang", "Lan Tao Island", "Koje-do Island"]) {
    const [x, y] = towns[name];
    const rings = land.coast.filter(ring => contains(ring, x, y));
    assert.equal(rings.length, 1, name);
    const [west, north, east, south] = polyBox(rings[0]);
    assert.ok(east - west < 6 && south - north < 6, name + " merged into the mainland");
  }
  const delta = land.rivers.filter(river => {
    const [x, y] = river.at(-1);
    return x > towns.Alexandria[0] && x < towns["Port Said"][0] && y < towns.Suez[1];
  });
  assert.equal(delta.length, 2, "Rosetta and Damietta branches");
  const [rosetta, damietta] = delta.sort((a, b) => a.at(-1)[0] - b.at(-1)[0]);
  assert.deepEqual(rosetta.at(-2), damietta[0], "both arms meet on the Nile");
  for (const from of ["Alexandria", "Port Said"]) {
    assert.equal(passages.find(p => p.from === from && p.to === "Suez").mode, "land");
  }
});

test("the cable branch links to the gardens as a reporting stop", () => {
  const sheet = compiled[group + "-cable"];
  const visits = sheet.books[0].routes.flatMap(r => r.visits);
  const branch = visits.find(v => v.id === "branch/penang");
  assert.equal(branch.links[0].hash, "#shorter-works-gardens?item=gardens");
  assert.ok(visits.every(v => v.refs.length && v.locator && !v.place.includes("Gardens")));
  assert.ok(sheet.passages.some(p => p.from === "Ninomiya" && p.to === "Miura" && p.break));
  const m = open("-gardens", "gardens");
  assert.match(m.gardens.note, /5.43875° N, 100.29028° E/);
  assert.match(m.gum.note, /submarine/);
  assert.match(m.rubber.note, /land/);
  assert.equal(m["to-gardens"].weight, m["to-sri-lanka"].weight);
});

test("the buyer invokes other drivers after the offer of free home repairs", () => {
  const m = open("-crossroads", "reply");
  assert.ok(m.repairs.box[1] < m.reply.box[1]);
  assert.match(m.reply.note, /other people/);
});

test("Slashdot preserves printed numbers, speaker roles and the invented destination", () => {
  const m = open("-slashdot", "a4");
  assert.deepEqual([1, 2, 3, 4].map(i => m["q" + i].name), ["arashiakari", "MosesJones", "randalx", "Call Me Black Cloud"]);
  assert.match(m.a1.note, /intent remains open/);
  assert.match(m.a4.note, /locusts.*Seattle/);
});

test("one laptop search has alternative precedents, each able to stop work", () => {
  const m = open("-search", "search");
  assert.equal(m["find-failure"].from, m["find-success"].from);
  assert.match(m.failure.note, /money/);
  assert.match(m.success.note, /patents/);
  assert.match(m.delay.note, /uncertain/);
});

test("anticipation takes no hours off either strip", () => {
  open("-mail", "anticipation");
  const marks = compiled[group + "-mail"].geography.spec;
  const cells = marks.filter(m => m.mark === "shape" && m.fill);
  const widths = cells.map(m => m.points[1][0] - m.points[0][0]);
  assert.equal(cells.length, 8);
  assert.equal(new Set(widths).size, 1);
  assert.equal(marks.filter(m => m.mark === "dot").length, 3);
});

test("the introduction distinguishes selected anecdotes from the intact cable report", () => {
  const m = open("-remarks", "cable");
  const { loadReader, checkRoute } = require("./reader-route");
  checkRoute(loadReader(), compiled[group + "-remarks"], "#shorter-works-remarks?item=cable", "cable");
  assert.deepEqual([m.mao.title, m.cable.title], ["Anecdotes only", "Kept intact"]);
  assert.match(m.cable.note, /says he kept it whole/);
  assert.deepEqual(m.cable.refs, [0, 1]);
  assert.deepEqual([m.spew.title, m.caper.title], ["Spew", "The Great Simoleon Caper"]);
  assert.match(m.essay.note, /Cratchit sits.*walking as he types/);
  assert.match(m.uk.note, /2010/);
  assert.match(m.us.note, /2012/);
});

test("the October announcement revises a forecast and precedes the planned release", () => {
  const m = open("-graphomane", "october");
  const { loadReader, checkRoute } = require("./reader-route");
  checkRoute(loadReader(), compiled[group + "-graphomane"], "#shorter-works-graphomane?item=october", "october");
  assert.equal(m[m.change.from].title, "September");
  assert.equal(m[m.change.to].title, "13 October");
  assert.deepEqual(m.change.refs, [1, 3]);
  assert.match(m.september.note, /probable/);
  assert.match(m.october.locator, /^10 October 2026/);
  assert.match(m.october.note, /still lie ahead/);
  assert.match(m.appeal.note, /invites volunteers/);
  assert.match(m.appeal.note, /hope/);
});

test("the sloth names himself online before the replacement totals and the skybox", () => {
  const m = open("-beans", "codex");
  assert.match(m.codex.locator, /set-top box/);
  assert.match(m.paper.note, /new answers.*pencil/);
  assert.match(m.gold.note, /in person/);
  assert.match(m.flag.note, /program/);
  assert.ok(m.codex.box[0] < m.paper.box[0] && m.paper.box[0] < m.gold.box[0]);
});

test("the existing APC has its own connections and the closing recollection is a break", () => {
  const { passages, books: [book] } = compiled[group + "-cable"];
  const apc = book.routes.find(r => r.visits[0].id === "apc/singapore");
  assert.deepEqual(apc.stops, ["Singapore", "Miura", "Hong Kong"]);
  assert.ok(!passages.some(p => p.from === "Singapore" && p.to === "Hong Kong"));
  const last = book.routes.find(r => r.visits[0].id === "slack/songkhla").visits.at(-1);
  assert.equal(last.place, "Silvermine Bay");
  assert.ok(last.refs.some(i => book.sources[i].includes("The Legacy")));
  assert.ok(passages.some(p => p.from === "Southampton" && p.to === last.place && p.break));
  for (const route of book.routes) {
    assert.deepEqual(route.stops, route.visits.map(v => v.place));
    for (const visit of route.visits) {
      assert.ok(visit.refs.some(i => book.sources[i].startsWith("Neal Stephenson, Mother Earth Mother Board")));
    }
  }
});

test("the interview continues through publishing and the editing tabs count all eighteen titles", () => {
  const posts = open("-slashdot", "a12");
  for (let n = 5; n <= 12; n++) assert.match(posts["a" + n].locator, new RegExp("answer " + n + " "));
  assert.match(posts.a12.note, /publisher/);
  const edit = open("-remarks", "titles-16");
  const tabs = Object.values(edit).filter(m => m.id.startsWith("titles-"));
  assert.deepEqual(tabs.map(m => m.title), ["1–3", "4–6", "7–9", "10–12", "13–15", "16–18"]);
  assert.ok(tabs.every(m => m.refs.includes(0) && m.refs.includes(1)));
  assert.match(tabs.at(-1).note, /Why I Am a Bad Correspondent/);
});

test("the camera is speculative and the newsletter's contest remains conditional", () => {
  const essay = open("-smile", "video");
  assert.match(essay.video.locator, /closing paragraph/);
  assert.match(essay.video.note, /imagines/);
  const posts = open("-graphomane", "contest");
  assert.equal(posts.perform.from, "web");
  assert.equal(posts.perform.to, "stage");
  assert.match(posts.contest.note, /hopes/);
});
