const {test} = require("node:test");
const assert = require("node:assert/strict");
const {fitProjection} = require("../tools/fit-projection");
const {loadReader, checkRoute} = require("./reader-route");
const {renderThumbSVG, plateLimit} = require("../tools/build");
const [map, timeline, itinerary] = require("./companion")(
  "marco-polo", "marco-polo", "marco-polo-timeline", "marco-polo-itinerary");
const [narrator,brothers,family] = map.books[0].routes;
const {events,links} = timeline.geography;
const {samples,legs} = itinerary.geography.spec;

test("The illuminated chapters sit above the Mercator map on their own paper", () => {
  const {land,geography,places} = map;
  const [top] = geography.panels.y;
  assert.deepEqual(places.regions["The twelve chapters"],[0,0,1400,top]);
  assert.ok(geography.structures.filter(s=>s.points.every(([,y])=>y<=top)).length>=120);
  for (const paths of [land.coast,land.lakes,land.rivers]) {
    assert.ok(paths.length && paths.every(path=>path.every(([,y])=>y>=top)));
  }
  const {places: references} = require("../data/plates/history.json")["book-of-marco-polo"];
  const controls = Object.entries({...places.settlements,...places.estimates}).map(([id,point])=>{
    const [,,,,lon,lat] = references.find(row=>row[0]===id);
    return {id,lon,lat,at:point.slice(0,2)};
  });
  const fit = fitProjection({kind:"mercator",controls});
  assert.ok(fit.maxResidual<.1);
  assert.deepEqual(fit.inversions,[]);
});

test("The narrator turns back at Campichu, the family turns back at Jerusalem", () => {
  const chapter = id => events.find(e=>e.id===id);
  assert.equal(chapter("return").t-chapter("year").t,12);
  assert.deepEqual([...new Set(events.map(e=>e.t))],Array.from({length:14},(_,i)=>44+i));
  assert.deepEqual(events.filter(e=>e.track==="polo").map(e=>[e.t,e.name]),
    [[44,"Marco and Maffeo"],[44,"Nicolo in note 5"]]);
  assert.match(chapter("nicolo").note,/G. Text adds Nicolo/);
  assert.match(chapter("return").locator,/I.LVI · L27082–27086/);
  assert.equal(chapter("return").track,"voice");
  assert.ok(links.some(l=>l.from==="bargu" && l.to==="return"));
  assert.deepEqual(narrator.stops.slice(1,4),["Campichu","Caracoron","Campichu"]);
  for (const [i,to] of narrator.stops.slice(1).entries()) {
    const gap = map.passages.find(p=>p.from===narrator.stops[i] && p.to===to);
    assert.ok(gap.directed && gap.break && !gap.via && !gap.mode);
  }
  assert.ok(brothers.stops.includes("Bocara"));
  assert.ok(!family.stops.includes("Bocara"));
  assert.deepEqual(family.stops.slice(1,4),["Acre","Jerusalem","Acre"]);
  assert.ok(map.passages.some(p=>p.from==="Jerusalem" && p.to==="Acre" && p.via?.length));
  for (const route of [brothers,family]) assert.ok(!route.stops.includes("Caracoron"));
});

test("The second mention of Campichu has no stay, and four months west measure travel", () => {
  assert.deepEqual(samples.filter(s=>s.end!==undefined).map(s=>[s.place,s.end-s.position,s.unit]),
    [["Bocara",3,"year"],["Campichu",1,"year"],["Samara",5,"month"]]);
  const [first,again] = samples.filter(s=>s.place==="Campichu");
  assert.equal(first.stationId,again.stationId);
  assert.deepEqual([first.travelerId,first.kind,again.travelerId,again.kind],["pair","dwell","voice","report"]);
  const mission = samples.find(s=>s.id==="west");
  assert.equal(mission.kind,"departure");
  assert.match(mission.note,/four months on the road/);
  assert.deepEqual(mission.refs,[1]);
  assert.ok(legs.find(l=>l.to==="resume").dashed);
  for (const item of [...events,...links,...samples,...legs]) {
    assert.ok(item.refs.length && item.locator.includes(" · L"));
    assert.deepEqual(item.books,["The Book of Ser Marco Polo"]);
  }
});

test("Two Caracoron passages open different accounts, with the princes in Book IV", () => {
  const reader = loadReader();
  for (const [id,evidence] of [["history",/no claim that Marco visited/],["princes",/Nomogan.*George/]]) {
    const hash = "#marco-polo?visit=book%2F"+id;
    const {worldId,params} = reader.parseHashRoute(hash);
    assert.equal(worldId,map.id);
    const {route,index} = reader.findVisit(map,params.visit);
    const passage = route.visits[index];
    assert.equal(passage.place,"Caracoron");
    assert.match(passage.note,evidence);
    assert.equal(passage.refs[0],id==="history" ? 0 : 1);
  }
  checkRoute(reader,timeline,"#marco-polo-timeline?event=return","return");
  checkRoute(reader,itinerary,"#marco-polo-itinerary?item=campichu","campichu");
  for (const visit of map.books[0].routes.flatMap(r=>r.visits)) {
    for (const {hash} of visit.links || []) {
      const {params} = reader.parseHashRoute(hash);
      checkRoute(reader,params.event ? timeline : itinerary,hash,params.event ?? params.item);
    }
  }
  for (const world of [map,timeline,itinerary]) {
    assert.ok(Buffer.byteLength(renderThumbSVG(world)) < plateLimit(world));
  }
});
