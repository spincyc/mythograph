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
  assert.match(event("slips").note,/seconds of both latitude and longitude to tenths/);
  assert.match(event("slips").note,/leaving off degrees and minutes/);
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
  assert.match(event("cargo").note,/U-553/);
  assert.match(event("passage").note,/Bischoff/);
  assert.match(event("north").note,/north of Manila.*Bank of Singapore/);
  assert.match(event("bank").note,/northern Luzon/);
  assert.deepEqual(visits.slice(2).map(s=>s.place),["Beach compound","The return boat","South Palawan",
    "North Palawan","Mindoro","Village church","Church compound","The riverbed","Church compound","Golgotha"]);
  assert.match(visits[2].note,/Kinakuta/);
  assert.ok(event("beach").t < event("islands").t && event("islands").t < event("inland").t);
  const firstRoute = new Set(visits.map(v=>v.place));
  assert.deepEqual(profile.passages.filter(p=>p.break && firstRoute.has(p.from) && firstRoute.has(p.to))
    .map(p=>p.from),["Randy’s cell","Dinner in Tokyo","Village church","The riverbed"]);
});

test("A Manila gate in Tokyo, a later flight and one measured week in custody", () => {
  assert.equal(stop("midway").place,"Tokyo airport");
  assert.equal(stop("gate").place,"Tokyo airport");
  assert.equal(stop("kinakuta").breakBefore,true);
  assert.notEqual(stop("gate").panelId,stop("customs").panelId);
  assert.ok(stop("gate").order < stop("touchdown").order && stop("touchdown").order < stop("kinakuta").order);
  assert.equal(stop("window").kind,"sighting");
  assert.deepEqual(samples.filter(s=>s.stationId==="pal").map(s=>s.id),["palawan-one","palawan-two"]);
  assert.ok(stop("land").order < stop("boat").order && stop("boat").order < stop("palawan-one").order);
  const [week,blockade] = samples.filter(s=>s.kind==="dwell");
  assert.deepEqual(samples.filter(s=>s.end != null),[week,blockade]);
  assert.deepEqual([blockade.place,blockade.end-blockade.position,blockade.unit],["Mission",1,"week"]);
  assert.notEqual(week.panelId,blockade.panelId);
  assert.ok(stop("wound").order < blockade.order && blockade.order < stop("flow").order);
  assert.equal(stop("flow").kind,"report");
  assert.deepEqual([week.place,week.end-week.position,week.unit],["Randy’s cell",1,"week"]);
  assert.match(week.note,/More weeks/);
  assert.ok(week.order < stop("result").order && stop("result").order < stop("dinner").order);
  checkRoute(loadReader(),itinerary,visits[0].links[0].hash,"week");
});

test("Cryptonomicon keeps chapter sources with the marks in each view", () => {
  const journeys = profile.books[0].routes;
  for (const [view,marks] of [[profile,journeys.flatMap(r=>r.visits)],[timeline,[...events,...links]],[itinerary,samples]]) {
    assert.equal(view.books[0].title,"Cryptonomicon");
    assert.ok(Buffer.byteLength(renderThumbSVG(view)) < plateLimit(view));
    for (const mark of marks) {
      assert.ok(mark.locator && mark.note && mark.refs.length);
      if(view!==profile) assert.deepEqual(mark.books,["Cryptonomicon"]);
      // Keep the edition/preview URL on every mark. Later scenes also
      // carry the unlinked citation to the chapters actually consulted.
      const sources = mark.refs.map(n=>view.geography.sources[n]);
      assert.match(sources[0],/^https:\/\//);
      for (const ref of mark.refs.filter(n=>n<6)) assert.match(view.geography.sources[ref],/^https:\/\//);
      for (const ref of mark.refs.filter(n=>n>=6)) {
        assert.match(view.geography.sources[ref],/^Neal Stephenson, Cryptonomicon \(Avon, 1999\), .+\. Checked against an unofficial English transcription\.$/);
      }
      if (!mark.refs.includes(0)) {
        for (const part of mark.locator.split(" / ")) {
          const chapter=part.split(" · ")[0];
          assert.ok(sources.some(s=>s.includes(", "+chapter)),mark.locator);
        }
      }
    }
  }
});

test("The three wartime boats and the two journeys through the divide stay distinct", () => {
  const stops = prefix => profile.books[0].routes.find(r=>r.visits[0].id.startsWith(prefix+"/")).stops;
  assert.deepEqual(stops("detachment").slice(1,7),["Caesar’s Reef","Outer Qwghlm","English Channel",
    "Dover Strait","North Sea crossing","Norrsbruck"]);
  assert.deepEqual(stops("bischoff"),["The rendezvous","Mindoro Strait","Palawan Passage","Palawan wreck"]);
  assert.deepEqual(stops("works").slice(-7),["Golgotha","Basalt ridge","Lake Yamamoto","The riverbed",
    "Golgotha","The Bubble","Lake Yamamoto"]);
  assert.ok(event("granite").t < event("doug").t && event("doug").t < event("prayers").t);
  assert.ok(event("brief").t < event("photos").t && event("photos").t < event("passage").t);
  for (const route of profile.books[0].routes) {
    assert.equal(route.visits.length,route.stops.length);
    for (let i=1;i<route.stops.length;i++) {
      assert.equal(profile.passages.filter(p=>p.from===route.stops[i-1] && p.to===route.stops[i]).length,1);
    }
  }
});
