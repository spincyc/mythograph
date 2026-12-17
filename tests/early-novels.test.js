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
    for (const visit of map.books[0].routes[0].visits) {
      assert.ok(visit.locator && visit.refs.length);
      const { params } = reader.parseHashRoute(reader.formatHashRoute(id, { visit: visit.id }));
      const { route, index } = reader.findVisit(map, params.visit);
      assert.equal(route.stops[index], visit.place);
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

  test("a later political division leaves September’s plan unlettered", () => {
    const spec = towers.geography.spec;
    assert.equal(spec.filter(m => m.mark === "shape").length, 8);
    assert.match(spec.find(m => m.id === "bloc").note, /too little/);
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

  test("the photographs go in the envelope with no local attribution", () => {
    const spec = press.geography.spec;
    assert.match(spec.find(m => m.id === "photos").note, /no location/);
    assert.deepEqual(spec.filter(m => m.from === "photos").map(m => m.to), ["packet"]);
    assert.deepEqual(spec.filter(m => m.to === "body").map(m => m.from), ["studies", "release"]);
    checkRoute(loadReader(), press, "#early-novels-zodiac-press?item=packet", "packet");
  });
});
