const { test } = require("node:test");
const assert = require("node:assert/strict");
const { loadReader, checkRoute } = require("./reader-route");
const diagram = require("../atlas/render/diagram");
const { renderThumbSVG, plateLimit } = require("../tools/build");
const { lintCanon } = require("../tools/lint-canon");
const [board, land, time] = require("./companion")(
  "metamorphoses", "metamorphoses", "metamorphoses-land", "metamorphoses-timeline",
);

test("Kline adds two names without moving the Latin flights or changing the hoopoe", () => {
  function hits(dynamicView) {
    const g = board.geography, geom = diagram.prepare(g, dynamicView);
    diagram.buildScene({}, g, geom, board, { dynamicView });
    return geom.hitById;
  }
  const latin = hits({}), kline = hits({focusId:"kline"});
  assert.deepEqual([...kline.keys()].filter(id => !latin.has(id)), ["procne","philomela"]);
  const box = ({x,y,w,h}) => [x,y,w,h];
  for (const id of ["woods","eaves","hoopoe"]) assert.deepEqual(box(kline.get(id)), box(latin.get(id)));
  const mark = id => board.geography.spec.find(m => m.id === id);
  assert.deepEqual(["procne","philomela"].map(id => [mark(id).to,mark(id).label,mark(id).line]), [
    ["woods","Procne · nightingale","dotted"], ["eaves","Philomela · swallow","dotted"],
  ]);
  assert.match(board.geography.sources[mark("woods").refs[0]], /thelatinlibrary/);
  assert.match(board.geography.sources[mark("procne").refs[0]], /Metamorph6.php/);
  assert.equal(mark("epops").to, "hoopoe");
  checkRoute(loadReader(), board, "#metamorphoses?item=kline", "kline");
});

test("Two men see the bird, only Mopsus names Caeneus and a rival account survives", () => {
  const links = board.geography.spec.filter(m => m.mark === "link");
  assert.deepEqual(links.filter(m => m.to === "bird").map(m => m.from), ["nestor","mopsus"]);
  assert.deepEqual(links.filter(m => m.to === "caeneus").map(m => [m.from,m.line]), [["mopsus","dotted"]]);
  assert.ok(links.some(m => m.from === "caeneus" && m.to === "tartarus" && m.line === "dashed"));
  const { events, links: sequence } = time.geography;
  const order = ids => events.filter(e => ids.includes(e.id)).map(e => e.id);
  for (const ids of [["nest","calchas","stone"],["feast","below","tawny","hail"],["star","augustus","readers"]])
    assert.deepEqual(order(ids), ids);
  assert.deepEqual(events.filter(e => e.certainty === "disputed").map(e => e.id), ["below","hail"]);
  assert.ok([...events,...sequence].every(e => e.books[0] === "Metamorphoses" && e.locator && e.refs.length));
  checkRoute(loadReader(), time, "#metamorphoses-timeline?event=hail", "hail");
});

test("Only the fleet connects two Aegean sites. Delos locates Anius’s telling", () => {
  const reader = loadReader();
  assert.deepEqual(land.passages.filter(p => !p.break).map(p => [p.from,p.to,p.mode]), [["Aulis","Troy","sea"]]);
  assert.deepEqual(land.passages.filter(p => p.break).map(p => p.to), ["Megara","Aulis","Delos"]);
  const parsed = reader.parseHashRoute("#metamorphoses-land?visit=birds%2Fdoves");
  const {route,index} = reader.findVisit(land,parsed.params.visit), visit = route.visits[index];
  assert.equal(visit.place, "Delos");
  assert.match(visit.note, /island marks the conversation/);
  checkRoute(reader, time, visit.links[0].hash, "doves");
  const worlds = [board,land,time];
  for (const w of worlds) assert.ok(Buffer.byteLength(renderThumbSVG(w)) < plateLimit(w),w.id);
  assert.deepEqual(lintCanon({worlds, chapters:{}, comparisons:{atlases:[]}, tours:{tours:[]}}), []);
});
