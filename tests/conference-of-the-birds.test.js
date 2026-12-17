const { test } = require("node:test");
const assert = require("node:assert/strict");
const { loadReader, checkRoute } = require("./reader-route");
const diagram = require("../atlas/render/diagram");
const [board, land] = require("./companion")(
  "conference-of-the-birds", "conference-of-the-birds", "conference-of-the-birds-land"
);
const marks = board.geography.spec;
const mark = id => marks.find(m => m.id === id);
const [birds, lessons] = land.books[0].routes;

test("The hoopoe gives seven lessons without measuring the flock’s road", () => {
  assert.deepEqual(birds.stops, ["The assembly", "The halt for questions", "The Simorg’s court"]);
  assert.equal(land.geography.allEstimated, true);
  assert.equal(land.geography.scale, undefined);
  const flockTracks = land.passages.filter(p => p.via && birds.stops.includes(p.from));
  assert.deepEqual(flockTracks.map(p => [p.from,p.to]), [[birds.stops[0],birds.stops[1]]]);
  assert.ok(land.passages.find(p => p.from === birds.stops[1] && p.to === birds.stops[2])?.break);
  assert.deepEqual(lessons.stops, ["Search", "Love", "Knowledge", "Independence", "Unity",
    "Astonishment", "Poverty and annihilation"]);
  assert.match(lessons.visits[2].note, /depends on what that traveller/);
  const cues = [3202, 3313, 3456, 3558, 3673, 3779, 3920];
  lessons.visits.forEach((v,i) => {
    assert.ok(v.locator.endsWith("from " + cues[i]));
    if (i) assert.ok(land.passages.find(p => p.from === lessons.stops[i-1] && p.to === v.place)?.break);
    assert.equal(v.links[0].hash, "#conference-of-the-birds?item=measure");
  });
  const reader = loadReader();
  const { worldId, params } = reader.parseHashRoute("#conference-of-the-birds-land?visit=valleys%2Fpoverty");
  assert.equal(worldId, land.id);
  const { route,index } = reader.findVisit(land, params.visit);
  assert.equal(index,6);
  const last = route.visits[index];
  assert.match(last.note, /pauvreté.*anéantissement.*dénuement.*mort/);
  assert.deepEqual(last.refs.map(n => land.books[0].sources[n].split("/").at(-1)).sort(), ["oiseaux3.htm","oiseaux4.htm"]);
  checkRoute(reader,board,last.links[0].hash,"measure");
});

test("Joseph’s brothers recognise the hand, the birds read their own deeds", () => {
  assert.equal(mark("inset").from,"brothers");
  assert.equal(mark("inset").to,"deeds");
  assert.equal(mark("inset").line,"dashed");
  assert.match(mark("brothers").note,/cannot read a line/);
  assert.match(mark("deeds").note,/read what they themselves have done/);
  assert.match(mark("after").locator,/4241/);
  checkRoute(loadReader(),board,birds.visits[2].links[0].hash,"deeds");
});

test("Thirty anonymous eyes belong to this company even if the court imagines more", () => {
  const eyes = marks.filter(m => m.mark === "dot");
  assert.equal(eyes.length,30);
  assert.equal(new Set(eyes.map(m => m.at.join())).size,30);
  assert.ok(eyes.every(m => !m.name && !m.id));
  assert.equal(mark("reflection").arrow,"both");
  assert.equal(mark("company").title,"sî morg");
  assert.equal(mark("simorg").title,"Simorg");
  assert.match(mark("otherwise").note,/forty or fifty.*would have seen/);
  checkRoute(loadReader(),board,birds.visits[2].links[1].hash,"otherwise");
  const g = board.geography, geom = diagram.prepare(g,{});
  diagram.buildScene({},g,geom,board,{dynamicView:{}});
  for (const m of marks.filter(m => m.note)) {
    assert.ok(geom.hitById.has(m.id),m.id);
    assert.ok(m.locator && m.refs.length && m.refs.every(n => g.sources[n].includes("/attar/oiseaux")),m.id);
  }
});

test("Tracks stay inside individual tales, with changes of scene marked as breaks", () => {
  const [, , objections, sanan, companions, mahmud, replies, joseph, vizier] = land.books[0].routes;
  assert.deepEqual(sanan.stops, ["Mecca", "The balcony", "Her street", "The temple", "The church", "The swine"]);
  assert.deepEqual(companions.stops, ["The retreat", "Greece", "The cell", "The reunion", "Hejaz road", "The desert"]);
  const pairs = (route, ...starts) => starts.map(i=>route.stops.slice(i,i+2));
  const tracks = [
    ...pairs(birds,0), ...pairs(sanan,0,1,2,3,4), ...pairs(companions,0,2,3,4),
    ...pairs(mahmud,1,3), ...pairs(vizier,1,4),
  ];
  assert.deepEqual(land.passages.filter(p=>p.via).map(p=>[p.from,p.to]),tracks);
  assert.equal(land.land.roads.length,tracks.length);
  for (const r of [objections,replies,joseph]) {
    for (const [i,stop] of r.stops.slice(1).entries()) {
      assert.ok(land.passages.find(p=>p.from===r.stops[i] && p.to===stop)?.break,stop);
    }
  }
  assert.deepEqual(objections.visits.slice(1,-1).map(v=>v.locator.split(" ")[0]),
    ["III","IV","V","VI","VII","VIII","IX","X","XI","XII"]);
  assert.match(companions.visits.at(-1).note,/turn back.*dies/);
  assert.match(vizier.visits.at(-1).note,/withdraw together/);
});

test("The figure pairs the two royal mirrors and returns to the epilogue after the vizier", () => {
  const reader = loadReader(), sources = land.books[0].sources;
  const visits = land.books[0].routes.flatMap(r=>r.visits);
  assert.equal(new Set(visits.map(v=>v.id)).size,58);
  for (const visit of visits) {
    assert.ok(visit.locator && visit.note && visit.refs.length,visit.id);
    for (const ref of visit.refs) assert.ok(sources[ref],visit.id);
    for (const link of visit.links || []) {
      const id = reader.parseHashRoute(link.hash).params.item;
      assert.ok(mark(id),link.hash);
      checkRoute(reader,board,link.hash,id);
    }
  }
  for (const [id,verse,file] of [["feather",712,""],["palace",1070,"1"],["cup",2688,"2"],["mercy",4638,"4"]]) {
    const m = mark(id);
    assert.ok(m.locator.includes(String(verse)),m.name);
    assert.ok(board.geography.sources[m.refs[0]].endsWith("/oiseaux"+file+".htm"),m.name);
  }
  assert.match(mark("after").locator,/4263/);
  assert.match(mark("mercy").note,/attendant.*pardon/);
  assert.match(board.books[0].limits,/Persian manuscripts.*4516.*Hindustani and Turkish/);
});
