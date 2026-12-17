const assert = require("node:assert/strict");
const { test } = require("node:test");
const { loadReader, checkRoute } = require("./reader-route");
const diagram = require("../atlas/render/diagram");
const layout = require("../atlas/render/timeline-layout");
const [board, calendar] = require("./companion")("decameron", "decameron", "decameron-timeline");
const { events, links, spans } = calendar.geography;
const event = id => events.find(e => e.id===id);
const marks = board.geography.spec;
const mark = id => marks.find(m => m.id===id);
const tales = marks.filter(m => /^day-\d+-\d+$/.test(m.id));

test("Dioneo is fourth before his bargain, last nine times and king once", () => {
  assert.equal(tales.length,100);
  assert.deepEqual(tales.filter(m => m.title==="DI").map(m => m.id), [
    "day-1-4", ...Array.from({length:9},(_,i) => "day-"+(i+2)+"-10"),
  ]);
  assert.equal(mark("day-1-10").title,"PA");
  assert.equal(mark("ruler-7").title,"Dioneo");
  assert.equal(marks.filter(m => m.title==="Dioneo").length,1);
  assert.match(mark("bargain").note,/Filomena agrees/);
  assert.match(mark("day-6-10").note,/follows Elisa’s theme/);
  assert.match(mark("day-7-10").note,/invokes his privilege/);
  assert.ok(links.some(l => l.from==="licisca" && l.to==="day-7"));
  checkRoute(loadReader(),board,"#decameron?item=day-7-10","day-7-10");
});

test("Only X.8 changes hands between the two counts of the hundred tales", () => {
  assert.equal(mark("day-10-6").title,"FI");
  assert.equal(mark("day-10-8").title,"FM");
  assert.equal(mark("payne").title,"FI");
  assert.equal(event("eighth").certainty,"disputed");
  assert.deepEqual(event("eighth").refs,[0,1,2,3,4]);
  for (const [focusId,totals] of [["day-10-8",[10,10]],["payne",[9,11]]]) {
    const reading = tales.map(m => (m.id==="day-10-8" ? mark(focusId) : m).title);
    assert.deepEqual(["FM","FI"].map(name => reading.filter(n => n===name).length),totals);
    assert.equal(reading.at(-1),"DI");
    const reader = loadReader();
    checkRoute(reader,board,"#decameron?item="+focusId,focusId);
    const view = reader.dynamicView;
    const scene = diagram.prepare(board.geography,view);
    diagram.buildScene({},board.geography,scene,board,{dynamicView:view});
    for (const m of marks.filter(m => m.id))
      assert.equal(scene.hitById.has(m.id),!m.onFocus || m.onFocus===focusId,m.id);
    const count = mark(mark("count-"+focusId).to);
    assert.equal(count.title,"Filomena "+totals[0]+" · Fiammetta "+totals[1]);
  }
});

test("Both crowns precede the pauses, and the palace return precedes Lauretta’s delay", () => {
  assert.deepEqual(events.filter(e => e.track==="ruler").map(e => e.t),[1,2,5,6,7,8,9,12,13,14]);
  assert.deepEqual(spans.map(s => [s.t0,s.t1]),[[2,5],[9,12]]);
  assert.equal(event("home").t-event("departure").t+1,15);
  assert.equal(event("return").t,event("defer").t);
  assert.ok(event("return").readingOrder < event("defer").readingOrder);
  assert.ok(event("defer").readingOrder < event("friday-2").readingOrder);
  for (const [i,phaseId] of ["first-pause","second-pause"].entries()) {
    const {eventById} = layout.prepare(calendar.geography,{phaseId});
    const pause = ["friday-","saturday-"].map(key => eventById.get(key+(i+1)));
    assert.deepEqual(pause.map(e => e.t),i===0?[3,4]:[10,11]);
    assert.deepEqual(pause.map(e => e.date),["Friday","Saturday"]);
  }
  for (const row of [...events,...links,...marks.filter(m => m.id)]) {
    assert.ok(row.refs.length && row.locator);
    assert.deepEqual(row.books,["The Decameron"]);
  }
  checkRoute(loadReader(),calendar,"#decameron-timeline?event=defer","defer");
  checkRoute(loadReader(),calendar,"#decameron-timeline?preset=telling","telling");
});
