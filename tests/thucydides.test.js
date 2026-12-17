const assert = require("node:assert/strict");
const { test } = require("node:test");
const { loadReader, checkRoute } = require("./reader-route");
const { renderThumbSVG, plateLimit } = require("../tools/build");
const [land, time, retreat] = require("./companion")("thucydides","thucydides","thucydides-timeline","thucydides-itinerary");
const { events, links } = time.geography;
const byId = id => events.find(e=>e.id===id);
const { samples, legs } = retreat.geography.spec;
const mark = id => samples.find(s=>s.id===id);

test("The book turns in winter sixteen, the vote waits for summer seventeen", () => {
  const [melos,opening,vote] = ["war-16-w","book-vi","war-17-s"].map(byId);
  assert.deepEqual([melos.date,opening.date,vote.date],["Winter 16","Winter 16","Summer 17"]);
  assert.ok(melos.readingOrder < opening.readingOrder && opening.readingOrder < vote.readingOrder);
  assert.equal(opening.t,melos.t);
  assert.ok(byId("war-16-s").t < opening.t && opening.t < vote.t);
  assert.match(opening.note,/heading announces year seventeen/);
  assert.match(opening.locator,/12536–12538/);
  assert.ok(links.some(l=>l.from===opening.id && l.to===melos.id));
  assert.equal(events.filter(e=>e.track==="summer").length,21);
  assert.equal(events.filter(e=>e.track==="winter").length,20);
  assert.equal(events.at(-1).id,"war-21-s");
  assert.match(events.at(-1).note,/Ephesus/);
  assert.match(events.at(-1).note,/bracketed sentence/);
});

test("No ship goes from Melos to Athens at the turn of the page", () => {
  const gap = land.passages.find(p=>p.from==="Melos" && p.to==="Athens");
  assert.match(gap.break,/same winter/);
  assert.equal(gap.via,undefined);
  const [winter,fleet] = land.books[0].routes;
  assert.deepEqual(fleet.stops,["Piraeus","Corcyra","Rhegium","Catana","Syracuse","Catana"]);
  const reader = loadReader();
  const { params } = reader.parseHashRoute("#thucydides?visit=winter%2Fathens");
  const found = reader.findVisit(land,params.visit);
  assert.equal(found.route,winter);
  assert.equal(found.route.stops[found.index],"Athens");
  checkRoute(reader,time,winter.visits[found.index].links[0].hash,"book-vi");
  checkRoute(reader,time,fleet.visits[0].links[0].hash,"war-17-s");
  assert.match(land.books[0].limits,/Pleiades contributors .*CC BY 3\.0/);
  for (const route of land.books[0].routes)
    for (const visit of route.visits) {
      assert.ok(visit.refs.some(i=>land.books[0].sources[i].startsWith("https://pleiades.stoa.org/places/")));
    }
});

test("The eclipse brings a prescription, packing a day, surrender a later report", () => {
  assert.equal(mark("eclipse").kind,"requested-dwell");
  assert.deepEqual(samples.filter(s=>s.end!=null).map(s=>[s.id,s.end-s.position,s.unit]),[["packs",1,"day"]]);
  assert.equal(mark("surrender").travelerId,"demosthenes");
  assert.equal(mark("crossing").travelerId,"nicias");
  assert.equal(mark("surrender").position,mark("crossing").position);
  assert.ok(mark("horseman").position > mark("crossing").position);
  assert.equal(mark("horseman").kind,"report");
  checkRoute(loadReader(),retreat,"#thucydides-itinerary?item=horseman","horseman");
  assert.equal(mark("captives").kind,"report");
  assert.match(mark("captives").note,/at least 7,000 prisoners taken in all/);
  assert.match(mark("captives").note,/how many died remain unknown/);
});

test("Crawley’s locators are retained in every view", () => {
  for (const w of [land,time,retreat]) {
    assert.ok(Buffer.byteLength(renderThumbSVG(w))<plateLimit(w),w.id);
    const cited = w===land ? w.books[0].routes.flatMap(r=>r.visits) : w===time ? [...events,...links] : [...samples,...legs];
    for (const m of cited) {
      assert.ok(m.note && m.locator.includes("L") && m.refs.includes(0),m.id);
      assert.match(w.geography.sources[m.refs[0]],/7142\/pg7142\.txt$/);
      if (w!==land) assert.deepEqual(m.books,[w.books[0].title]);
    }
  }
});
