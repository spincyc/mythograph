const assert = require("node:assert/strict");
const { test } = require("node:test");
const { loadReader, checkRoute } = require("./reader-route");
const { lintCanon } = require("../tools/lint-canon");
const { plateLimit, renderThumbSVG } = require("../tools/build");
const [board, family, gardens] = require("./companion")("genji", "genji", "genji-kin", "genji-gardens");
const worlds = [board, family, gardens];
const marks = board.geography.spec;
const item = id => marks.find(m => m.id === id);
const links = marks.filter(m => m.mark === "link");

test("The bird finds three warbler poems and keeps the spoken prompt distinct", () => {
  checkRoute(loadReader(), board, "#genji?item=warbler", "warbler");
  assert.match(item("warbler").note, /鴬/);
  assert.deepEqual(links.filter(m => m.onFocus === "warbler").map(m => m.to), ["send", "prompt", "reply", "echo"]);
  assert.equal(item("prompt").shape, "ring");
  assert.match(item("prompt").note, /kept mother and daughter apart/);
  const paragraphs = ["send", "prompt", "reply", "echo"].map(id => item(id).refs.map(i => board.geography.sources[i]));
  for (const [i, key] of ["23010202", "23010205", "23010207", "23010503"].entries()) {
    assert.ok(paragraphs[i].some(url => url.endsWith("/volume_23/#" + key)));
  }
  assert.deepEqual(links.filter(m => m.arrow === "end").map(m => [m.from, m.to]),
    [["send", "receive"], ["reply", "read"], ["letter", "refusal"]]);
});

test("The monk finds Ukifune alive but no path fills the gap or carries a reply", () => {
  checkRoute(loadReader(), board, "#genji?item=refusal", "refusal");
  assert.match(item("missing").note, /believe her dead/);
  assert.match(item("found").note, /later receives care at Ono/);
  assert.match(item("refusal").note, /no reply/);
  assert.ok(!links.some(m => ["refusal", "missing", "found"].includes(m.from)));
});

test("Public fathers remain when the secret ties are hidden", () => {
  checkRoute(loadReader(), family, "#genji-kin?node=kaoru", "kaoru");
  const { edges, nodes } = family.geography;
  const ties = (to, kind) => edges.filter(e => e.to === to && e.kind === kind);
  for (const [child, known, secret] of [["reizei", "emperor", "genji"], ["kaoru", "genji", "kashiwagi"]]) {
    const [publicTie] = ties(child, "bond"), [privateTie] = ties(child, "secret-parent");
    assert.equal(publicTie.from, known);
    assert.notEqual(publicTie.layer, "overlay");
    assert.equal(privateTie.from, secret);
    assert.equal(privateTie.layer, "overlay");
  }
  assert.ok(ties("genji", "parent").some(e => e.from === "emperor"));
  assert.deepEqual(ties("daughter", "parent").map(e => e.from), ["genji", "akashi"]);
  assert.deepEqual(ties("daughter", "foster").map(e => e.from), ["murasaki"]);
  assert.match(nodes.find(n => n.id === "kaoru").note, /Ben tells him.*later does he read/);
});

test("Spring receives two different challenges in the north-up plan of Rokujō", () => {
  const [leaves, call, walk] = gardens.books[0].routes;
  assert.deepEqual(leaves.stops, ["Autumn quarter", "Spring quarter", "Autumn quarter"]);
  assert.deepEqual(call.stops, ["Winter quarter", "Spring quarter", "Winter quarter"]);
  assert.deepEqual(walk.stops, ["Spring quarter", "Summer quarter"]);
  const at = season => gardens.places.settlements[season + " quarter"];
  assert.ok(at("Winter")[0] < at("Summer")[0] && at("Autumn")[0] < at("Spring")[0]);
  assert.ok(at("Winter")[1] < at("Autumn")[1] && at("Summer")[1] < at("Spring")[1]);
  assert.equal(gardens.geography.allEstimated, true);
  assert.match(leaves.visits[2].note, /wait to answer/);
  const visit = loadReader().findVisit(gardens, "call/reply");
  assert.equal(visit.index, 1);
  assert.equal(visit.route, call);
  assert.equal(call.visits[1].links[0].hash, "#genji?item=reply");
  checkRoute(loadReader(), board, call.visits[1].links[0].hash, "reply");
});

test("The Rokujō plan keeps the garden water and hills in their Chapter 21 quarters", () => {
  const { coast, lakes, rivers, hills } = gardens.land;
  assert.deepEqual(coast, []);
  assert.ok(gardens.geography.structures.length >= 120);
  const inQuarter = (line, east, south) => line.every(([x, y]) => (x > 700) === east && (y > 480) === south);
  assert.ok(lakes.some(line => inQuarter(line, true, false)), "Summer's spring");
  assert.ok(lakes.some(line => inQuarter(line, true, true)), "Spring's pond");
  assert.ok(rivers.length && rivers.every(line => inQuarter(line, false, true)), "Autumn's stream");
  assert.ok(hills.some(line => inQuarter(line, false, true)), "Autumn's old hills");
  assert.ok(hills.some(line => inQuarter(line, true, true)), "Spring's raised hills");
});

test("Genji’s three views have sourced selections and fit the library", () => {
  assert.deepEqual(lintCanon({ worlds, chapters: {}, comparisons: { atlases: [] }, tours: { tours: [] } }), []);
  for (const world of worlds) {
    assert.ok(Buffer.byteLength(renderThumbSVG(world)) < plateLimit(world));
    const g = world.geography;
    for (const mark of g.nodes || g.spec?.filter(m => m.id) || world.books[0].routes.flatMap(r => r.visits)) {
      assert.ok(mark.note && mark.locator && mark.refs.length && mark.refs.every(i => g.sources[i]), mark.id);
    }
  }
});

test("Children sit below their parents and the drawn lines clear unrelated families", () => {
  const { prepare } = require("../atlas/render/genealogy");
  const { crosses, pierces } = require("../tools/kit/tree");
  const { nodes, edges, unions } = prepare(family.geography);
  const byId = new Map(nodes.map(n => [n.id, n]));
  function descent(parent, child) {
    const a = byId.get(parent), b = byId.get(child);
    assert.ok(a.generation < b.generation && a._rect.y + a._rect.h < b._rect.y, parent + " above " + child);
  }
  const segments = [];
  function checkLine(key, points, ends) {
    for (let i = 1; i < points.length; i++) {
      const segment = [points[i - 1], points[i]];
      for (const node of nodes) {
        if (ends.includes(node.id)) continue;
        const { x, y, w, h } = node._rect;
        assert.ok(!pierces(segment, [x, y, w, h], -2), key + " must clear " + node.id);
      }
      for (const [other, line] of segments) {
        if (key !== other) assert.ok(!crosses(segment, line), key + " crosses " + other);
      }
      segments.push([key, segment]);
    }
  }
  for (const { from, to, pts } of edges) {
    descent(from, to);
    checkLine(from + " to " + to, pts, [from, to]);
  }
  for (const { partners, children = [], partnerSegs, childSegs } of unions) {
    for (const child of children) for (const parent of partners) descent(parent, child);
    for (const { node, pts } of [...partnerSegs, ...childSegs]) checkLine(partners.join(" + "), pts, [node.id]);
  }
});

test("The last memory at Rokujō leads to the unanswered letter at Ono", () => {
  const reader = loadReader();
  const visit = (world, id) => {
    const { route, index } = reader.findVisit(world, id);
    return route.visits[index];
  };
  const memory = visit(gardens, "open/sisters");
  assert.match(memory.locator, /52060908/);
  checkRoute(reader, board, memory.links[0].hash, "refusal");
  assert.match(visit(family, "ono/alive").locator, /53010209/);
  assert.match(visit(family, "ono/refuse").note, /hands back the letter/);
  const last = visit(family, "ono/guess");
  assert.match(last.locator, /54020608/);
  assert.match(last.note, /imagines/);
});
