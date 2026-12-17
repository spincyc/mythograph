const { describe, test } = require("node:test");
const assert = require("node:assert/strict");
const { renderThumbSVG, plateLimit } = require("../tools/build");
const { lintCanon } = require("../tools/lint-canon");
const companion = require("./companion");

const indexed = rows => Object.fromEntries(rows.filter(r => r.id).map(r => [r.id,r]));
function checkReading(title, walk, time, board) {
  const worlds = [walk,time,board];
  assert.deepEqual(lintCanon({worlds,chapters:{},comparisons:{atlases:[]},tours:{tours:[]}}), []);
  for (const w of worlds) {
    assert.deepEqual(w.books.map(b => b.title), [title]);
    assert.ok(Buffer.byteLength(renderThumbSVG(w)) < plateLimit(w), w.id);
    const g = w.geography;
    for (const item of [...g.events || [], ...g.links || [], ...(g.spec || []).filter(s => s.id)]) {
      assert.ok(item.locator && item.note && item.refs.length);
      assert.deepEqual(item.books,[title]);
      for (const i of item.refs) assert.match(g.sources[i], /^https:\/\//);
    }
  }
  assert.ok(time.geography.chronology.refs.length);
  const route = walk.books[0].routes[0];
  assert.deepEqual(route.stops, route.visits.map(v=>v.place));
  for (const visit of route.visits) assert.ok(visit.refs.length && visit.locator && visit.note);
  assert.deepEqual(time.books[0].routes[0].stops, time.geography.events.map(e=>e.name));
}

function elevationWater(walk) {
  const { structures, panels } = walk.geography;
  assert.ok(structures.length >= 120);
  assert.deepEqual(walk.land.coast, []);
  assert.equal(panels.y.length, 1);
  const [split] = panels.y;
  for (const {points} of structures) {
    assert.ok(points.every(([,y])=>y < split) || points.every(([,y])=>y > split), "keep the gutter clear");
  }
  return structures.filter(s=>s.kind === "water").map(s=>s.points);
}

describe("Low Town · Warden’s errands", () => {
  const [walk,time,alleys] = companion("low-town","low-town","low-town-timeline","low-town-alleys");
  const route = walk.books[0].routes[0], visits = indexed(route.visits);
  const events = indexed(time.geography.events), marks = indexed(alleys.geography.spec);

  test("The reported canal stays in its own inset beyond both walks", () => {
    const water = elevationWater(walk);
    const east = Math.max(...Object.values(walk.places.settlements).map(([x])=>x));
    assert.equal(water.length, 1);
    assert.ok(water[0].every(([x,y]) => x > east && y < walk.geography.panels.y[0]));
  });

  test("The docks and Yancey stay ahead of him, with no street across the afternoon", () => {
    checkReading("Low Town",walk,time,alleys);
    assert.deepEqual(route.stops,["Warden’s room","Staggering Earl","Mac’s wall","Food stand","Shortcut"]);
    assert.match(visits["warden/wall"].note, /women’s sightings.*east of the canal/);
    const cuts = walk.passages.filter(p=>p.break);
    assert.deepEqual(cuts.map(p=>[p.from,p.to,p.directed]), [["Mac’s wall","Food stand",true]]);
    assert.match(cuts[0].break, /31–32/);
    assert.ok(!cuts[0].via && !cuts[0].mode);
    assert.equal(visits["warden/shortcut"].links[0].hash,"#low-town-alleys?item=child");
    assert.match(marks.child.note,/identification open/);
    assert.equal(marks.possible.line,"dashed");
    assert.match(marks.grate.note,/Nothing traces an outlet/);
  });

  test("The question at breakfast brings back a disappearance three days earlier", () => {
    assert.equal(visits["warden/breakfast"].links[0].hash,"#low-town-timeline?event=missing");
    assert.equal(events.missing.date,"Three days earlier");
    assert.ok(events.question.order < events.missing.order && events.missing.t < events.eggs.t);
    assert.ok(events.promise.t < events.missing.t && events.passes.t < events.child.t);
    assert.equal(events.child.name,"Tara?");
    assert.match(marks.home.locator,/block 14/);
    assert.match(marks.child.locator,/blocks 32–34/);
  });
});

describe("The Soft Touch · A visitor’s return", () => {
  const [walk,time,faces] = companion("low-town","low-town-return","low-town-return-timeline","low-town-return-face");
  const route = walk.books[0].routes[0], visits = indexed(route.visits);
  const events = indexed(time.geography.events), marks = indexed(faces.geography.spec);

  test("The quay and canal stay separate and the walk passes under the high line", () => {
    const water = elevationWater(walk);
    const {Quay:[quay,y], Canal:[canal], "High line":[rail], "Low Town":[alley]} = walk.places.settlements;
    assert.equal(water.length, 2);
    assert.ok(water.some(points=>points.every(([x])=>x < quay)));
    assert.ok(water.some(points=>points.every(([x])=>x > rail && x < alley) &&
      points.some(([x])=>x < canal) && points.some(([x])=>x > canal)));
    assert.ok(route.stops.every(stop=>walk.places.settlements[stop][1] === y));
    assert.ok(walk.geography.structures.some(s=>s.kind === "metal" &&
      s.points.every(([,v])=>v < y) && s.points.some(([x])=>x < rail) && s.points.some(([x])=>x > rail)));
  });

  test("The estimate belongs under the high line and the correction belongs at the tower", () => {
    checkReading("The Soft Touch",walk,time,faces);
    assert.deepEqual(route.stops,["Quay","High line","Canal","Low Town","Fishmonger","Tower courtyard"]);
    assert.match(visits["girl/rail"].note,/away about fifteen years/);
    assert.match(walk.books[0].limits,/Only Adrian Collins’s introduction/);
    for (const visit of route.visits.slice(0,-1)) assert.doesNotMatch(visit.note,/Wren|Crane/);
    assert.equal(visits["girl/court"].links[0].hash,"#low-town-return-face?item=crane");
    assert.match(marks.crane.locator,/touching the tower/);
    assert.deepEqual([marks.order.from,marks.order.to],["crane","name"]);
    assert.match(marks.name.note,/answer to one of McCourt’s men/);
  });

  test("His lost smile precedes the introduction and the first frown follows the fight", () => {
    assert.equal(visits["girl/court"].links[1].hash,"#low-town-return-timeline?event=ring");
    const sequence = ["touch","ring","name","three","clash","kneel","frown"].map(k=>events[k].t);
    assert.deepEqual(sequence,sequence.toSorted((a,b)=>a-b));
    assert.match(events.ring.note,/surrounded them/);
    assert.match(events.seen.note,/exact moment is open/);
    assert.match(marks.frown.note,/well before/);
  });
});
