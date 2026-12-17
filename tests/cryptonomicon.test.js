const {test} = require("node:test");
const assert = require("node:assert/strict");
const {loadReader,checkRoute} = require("./reader-route");
const {plateLimit,renderThumbSVG} = require("../tools/build");
const [profile,timeline,itinerary] = require("./companion")(
  "cryptonomicon","cryptonomicon","cryptonomicon-timeline","cryptonomicon-itinerary"
);
const {events,links} = timeline.geography;
const event = id => events.find(e=>e.id===id);
const {samples} = itinerary.geography.spec;
const stop = id => samples.find(s=>s.id===id);
const {visits} = profile.books[0].routes[0];

test("Randy knows the location before dinner, and the match leaves Avi’s claim open", () => {
  assert.ok(event("result").t < event("slips").t && event("slips").t < event("claim").t);
  assert.match(event("result").note,/in custody/);
  assert.match(event("slips").note,/split unclear/);
  assert.match(event("claim").note,/cannot decide/);
  assert.deepEqual(links.filter(l=>l.to==="slips").map(l=>l.from),["result"]);
  assert.ok(event("slips").t < event("funeral").t && event("funeral").t < event("email").t);
  assert.match(event("funeral").note,/back to wartime/);
  const reader = loadReader();
  const dinner = reader.findVisit(profile,"randy/slips");
  assert.equal(dinner.route.visits[dinner.index].place,"Dinner in Tokyo");
  checkRoute(reader,timeline,visits[dinner.index].links[0].hash,"slips");
});

test("Only submarine salvage reaches the beach before the party goes inland", () => {
  assert.match(event("cargo").name,/Chinese characters/);
  assert.match(event("bank").name,/Bank of Singapore/);
  assert.notDeepEqual(event("cargo").refs,event("bank").refs);
  assert.ok(event("beach").t < event("inland").t && event("inland").t < event("melt").t);
  assert.match(event("beach").note,/still lies underground/);
  assert.deepEqual(visits.slice(3).map(s=>s.place),["Beach compound","Church compound","The riverbed","Church compound"]);
  assert.deepEqual(profile.passages.filter(p=>p.break).map(p=>p.from),["Randy’s cell","Dinner in Tokyo","The riverbed"]);
});

test("A Manila gate in Tokyo, a later flight and one measured week in custody", () => {
  assert.equal(stop("midway").place,"Tokyo airport");
  assert.equal(stop("gate").place,"Tokyo airport");
  assert.equal(stop("kinakuta").breakBefore,true);
  assert.notEqual(stop("gate").panelId,stop("customs").panelId);
  const [week] = samples.filter(s=>s.kind==="dwell");
  assert.deepEqual(samples.filter(s=>s.end != null),[week]);
  assert.deepEqual([week.place,week.end-week.position,week.unit],["Randy’s cell",1,"week"]);
  assert.match(week.note,/More weeks/);
  assert.ok(week.order < stop("result").order && stop("result").order < stop("dinner").order);
  checkRoute(loadReader(),itinerary,visits[0].links[0].hash,"week");
});

test("Cryptonomicon keeps chapter sources with the marks in each view", () => {
  for (const [view,marks] of [[profile,visits],[timeline,[...events,...links]],[itinerary,samples]]) {
    assert.equal(view.books[0].title,"Cryptonomicon");
    assert.ok(Buffer.byteLength(renderThumbSVG(view)) < plateLimit(view));
    for (const mark of marks) {
      assert.ok(mark.locator && mark.note && mark.refs.length);
      if(view!==profile) assert.deepEqual(mark.books,["Cryptonomicon"]);
      for(const ref of mark.refs) assert.match(view.geography.sources[ref],/^https:\/\//);
    }
  }
});
