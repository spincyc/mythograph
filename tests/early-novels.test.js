const { describe, test } = require("node:test");
const assert = require("node:assert/strict");
const companion = require("./companion");
const { loadReader, checkRoute } = require("./reader-route");
const { renderThumbSVG, plateLimit } = require("../tools/build");
const { contains, distToSegSqVal, polyBox } = require("../atlas/render/base");

const group = "early-novels";
function views(id, diagram, title) {
  const set = companion(group, id, id + "-timeline", id + "-" + diagram);
  test("every selection cites its own book and opens its companions", () => {
    const reader = loadReader();
    for (const world of set) {
      assert.deepEqual(world.books.map(book => book.title), [title]);
      assert.ok(Buffer.byteLength(renderThumbSVG(world)) < plateLimit(world), world.id);
      const g = world.geography;
      for (const event of g.events || []) assert.deepEqual(event.books, [title]);
      const marks = (g.spec || []).filter(mark => mark.id);
      for (const item of [...(g.events || []), ...(g.links || []), ...marks]) {
        assert.ok(item.note && item.locator && item.refs.length, item.id);
        assert.ok(item.refs.every(i => g.sources[i]));
      }
    }
    const [map] = set;
    for (const path of map.books[0].routes) for (const visit of path.visits) {
      assert.ok(visit.locator && visit.refs.length);
      const { params } = reader.parseHashRoute(reader.formatHashRoute(id, { visit: visit.id }));
      const { route, index } = reader.findVisit(map, params.visit);
      assert.equal(route, path);
      assert.equal(route.stops[index], visit.place);
      assert.ok(visit.refs.every(i => map.books[0].sources[i]));
      for (const { hash } of visit.links) {
        const { worldId } = reader.parseHashRoute(hash);
        const target = set.find(w => w.id === worldId);
        assert.ok(target, hash);
        checkRoute(reader, target, hash);
      }
    }
  });
  return set;
}

describe("The Big U", () => {
  const [map, timeline, towers] = views(group, "towers", "The Big U");
  test("Casimir reaches the other entrance around the east face", () => {
    const [route] = map.books[0].routes;
    assert.deepEqual(route.stops, ["North exits", "East face", "South entrance"]);
    assert.match(route.visits[0].note, /wants D Tower/);
    assert.deepEqual(route.visits[1].links.map(l => l.hash), ["#early-novels-timeline?event=roof"]);
    const { north, east, south } = require("../data/early-novels/map.json").anchors;
    const [out, back] = map.passages;
    assert.ok(east[0] > north[0] && east[0] > south[0]);
    assert.ok(out.via.every(([x,y]) => y < north[1] || x === east[0]));
    assert.ok(back.via.every(([x,y]) => y > south[1] || x === east[0]));
    checkRoute(loadReader(), timeline, "#early-novels-timeline?event=roof", "roof");
    const echo = timeline.geography.links.find(l => l.from === "roof" && l.to === "rats");
    assert.equal(echo.certainty, "inferred");
    assert.match(echo.note, /No account traces/);
  });

  test("the roof becomes a refuge route and the tank makes it beyond the Plex", () => {
    const using = place => map.books[0].routes.find(route => route.stops.includes(place));
    assert.deepEqual(using("Tar City").stops.slice(0, 4), ["E12S", "Bud’s suite", "Tar City", "Food stores"]);
    assert.deepEqual(using("Dump door").stops.slice(-3), ["City sewer", "Manhole", "Street reunion"]);
    const events = timeline.geography.events;
    for (const id of ["crossing", "clear", "breach", "collapse"]) assert.ok(events.some(e => e.id === id));
    assert.equal(events.at(-1).id, "fan");
  });

  test("the fan, the organ and the computer recur across semesters", () => {
    const { events, links } = timeline.geography;
    const ids = track => events.filter(e => e.track === track).map(e => e.id);
    assert.deepEqual(ids("sound").slice(0, 3), ["breaker", "leadwire", "bass"]);
    assert.deepEqual(ids("sound").slice(-3), ["seek", "chapel", "fugue"]);
    assert.ok(links.some(l => l.from === "leadwire" && l.to === "cord"));
    assert.ok(links.some(l => l.from === "erase" && l.to === "prophet"));
    const sequence = ids("system");
    assert.equal(sequence[0], "bennett");
    assert.deepEqual(sequence.slice(-3), ["worm", "erase", "prophet"]);
  });

  test("a later political division leaves September’s plan unlettered", () => {
    const spec = towers.geography.spec;
    assert.equal(spec.filter(m => m.mark === "shape").length, 8);
    assert.match(spec.find(m => m.id === "bloc").note, /too little/);
    assert.match(spec.find(m => m.id === "bloc").note, /beneath C Tower/);
    assert.deepEqual(spec.filter(m => m.mark === "text" && /^[A-H]$/.test(m.text)).map(m => m.text).sort(),
      [..."ABCDEFGH"]);
    assert.match(spec.find(m => m.id === "double").note, /E12S/);
    assert.match(spec.find(m => m.id === "summit").locator, /February .*D24E/);
    assert.match(spec.find(m => m.id === "gasf-site").note, /Burrows/);
    assert.match(spec.find(m => m.id === "tug").note, /A, H and G/);
    assert.match(spec.find(m => m.id === "axis-exit").note, /midnight/);
    const d = spec.find(m => m.id === "gasf");
    assert.match(d.note, /D Tower/);
    assert.match(d.locator, /reader’s index, p. 271/);
    checkRoute(loadReader(), towers, "#early-novels-towers?item=gasf", "gasf");
  });
});

describe("Zodiac", () => {
  const [map, timeline, press] = views(group + "-zodiac", "press", "Zodiac");
  test("the Charles passes under Harvard Bridge and stays in the Boston panel", () => {
    const { coast, rivers, lakes } = map.land;
    const [split] = map.geography.panels.y;
    const pins = map.geography.structures.filter(s => s.kind === "metal" && s.points[0][1] < split);
    const [brighton, bridge, mit, southie, harbor] = pins.map(({ points }) => {
      const [left, top, right, bottom] = polyBox(points);
      return [(left + right) / 2, (top + bottom) / 2];
    });
    const onLand = at => coast.some(p => contains(p, ...at)) && !lakes.some(p => contains(p, ...at));
    assert.ok([brighton, mit, southie].every(onLand));
    assert.ok(lakes.some(p => contains(p, ...bridge)) && mit[1] < bridge[1]);
    const [charles] = rivers;
    assert.ok(charles[0][0] < brighton[0] && charles.at(-1)[0] > bridge[0]);
    assert.ok(charles.slice(1).some((p, i) => distToSegSqVal(...bridge, ...charles[i], ...p) < 8 ** 2),
      "the river centreline crosses the bridge marker");
    assert.ok([harbor, charles.at(-1)].every(at => !coast.some(p => contains(p, ...at))));
    assert.ok([...coast, ...lakes, ...rivers].flat().every(([, y]) => y <= split));
  });

  test("the fire arrives in the Globe and the cyclist stops over the Charles", () => {
    const [route] = map.books[0].routes;
    assert.deepEqual(route.stops, ["Brighton", "Charlesgate West", "Mass Ave Bridge", "MIT", "GEE office"]);
    assert.match(route.visits[0].note, /Southie/);
    const hash = route.visits[2].links[0].hash;
    assert.equal(hash, "#early-novels-zodiac-timeline?event=fotex");
    checkRoute(loadReader(), timeline, hash, "fotex");
    const events = Object.fromEntries(timeline.geography.events.map(e => [e.id, e]));
    assert.match(events.fotex.note, /no source on the Charles/);
    assert.ok(events.fotex.t < events.bridge.t && events.bridge.t < events.jersey.t);
    assert.ok(events.kills.order > events.jersey.order && events.kills.t < events.jersey.t);
  });

  test("the clipping, the ship and Taylor’s first theory have separate dates and status", () => {
    const events = Object.fromEntries(timeline.geography.events.map(e => [e.id, e]));
    assert.ok(events.barge.order < events.alison.order && events.alison.t < events.barge.t);
    assert.ok(events.photo.order < events.meeting.order && events.meeting.order < events.duel.order);
    assert.equal(events.spill.certainty, "inferred");
    assert.ok(events.mine.order < events.tow.order && events.tow.order < events.new.order);
    const { stops } = map.books[0].routes.find(r => r.stops.includes("Fort Point Channel"));
    assert.deepEqual(stops.slice(-3), ["South Boston piers", "Fort Point Channel", "Summer Street Bridge"]);
  });

  test("all 37 chapters have scenes and Boone’s memory precedes the shipping notice in the telling", () => {
    const { events } = timeline.geography;
    const chapters = new Set();
    for (const event of events) {
      const match = /^Chapters? (\d+)(?:–(\d+))? · /.exec(event.locator);
      assert.ok(match, event.id);
      const [, start, end = start] = match;
      for (let n = Number(start); n <= Number(end); n++) chapters.add(n);
    }
    assert.deepEqual([...chapters], Array.from({ length: 37 }, (_, i) => i + 1));
    const get = id => events.find(e => e.id === id);
    assert.ok(get("mud").order < get("watch").order && get("watch").order < get("assay").order);
    assert.ok(get("news").order < get("banks").order && get("banks").order < get("arrival").order);
    assert.ok(get("banks").t < get("news").t && get("news").t === get("arrival").t);
    assert.equal(get("banks").narrativeRole, "flashback");
  });

  test("the photographs go in the envelope with no local attribution", () => {
    const spec = press.geography.spec;
    assert.match(spec.find(m => m.id === "photos").note, /no location/);
    assert.deepEqual(spec.filter(m => m.from === "photos").map(m => m.to), ["packet"]);
    assert.deepEqual(spec.filter(m => m.to === "body").map(m => m.from), ["studies", "release"]);
    assert.match(spec.find(m => m.id === "film").locator, /Chapter 7/);
    assert.match(spec.find(m => m.id === "sketch").locator, /Chapter 9/);
    assert.equal(spec.find(m => m.from === "button" && m.to === "tip").line, "dashed");
    const beach = map.books[0].routes.flatMap(r => r.visits).find(v => v.place === "Public beach");
    assert.match(beach.note, /tail move/);
    assert.match(spec.find(m => m.id === "red").locator, /Chapter 6/);
    assert.match(spec.find(m => m.id === "printed").note, /never identifies/);
    checkRoute(loadReader(), press, "#early-novels-zodiac-press?item=packet", "packet");
  });
});
