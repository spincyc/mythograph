const assert = require("node:assert/strict");
const { test } = require("node:test");
const { loadReader, checkRoute } = require("./reader-route");
const { renderThumbSVG, plateLimit } = require("../tools/build");
const terrain = require("../atlas/render/terrain");
const [river,timeline,itinerary] = require("./companion")(
  "heart-of-darkness", "heart-of-darkness", "heart-of-darkness-timeline", "heart-of-darkness-itinerary",
);
const [voyage,audiences] = river.books[0].routes;
const {events,links} = timeline.geography;
const {samples} = itinerary.geography.spec;
const event = id => events.find(e=>e.id===id);

test("The creek meets Central Station and the hill overlooks the Inner Station", () => {
  const { land, places, geography } = river;
  const central = places.settlements["Central Station"].slice(0,2);
  const [x,y] = places.settlements["Inner Station"];
  assert.match(river.books[0].limits,/river and city are unnamed/);
  assert.deepEqual(land.rivers.map(r=>r.at(-1)),[central]);
  assert.ok(land.coast.some(bank=>bank.some(([a,b])=>a===central[0] && b===central[1])));
  assert.ok(land.hills.some(slope=>slope.some(([a,b])=>Math.abs(a-x)<40 && b<y)));
  // The steamer profile and three audience scenes use their own scales.
  const [bankEdge,sceneEdge] = geography.panels.y;
  const {coastPolys} = terrain.prepare(river);
  assert.ok(coastPolys.every(bank=>bank.every(([,v])=>v<=bankEdge)));
  assert.ok(audiences.stops.every(name=>places.settlements[name][1]>sceneEdge));
});

test("The Nellie stays at anchor while the steamer turns at the Inner Station", () => {
  assert.ok(river.geography.allEstimated);
  assert.deepEqual(voyage.stops,["Central Station","The reed hut","Night anchorage","Western passage",
    "Inner Station","Downstream","Island repairs"]);
  assert.equal(river.passages.filter(p=>p.mode==="river" && p.via.length).length,6);
  assert.deepEqual(audiences.stops,["The Nellie","The journalist","The Intended"]);
  assert.deepEqual(river.passages.filter(p=>p.break && !p.mode && !p.via).map(p=>p.to),audiences.stops.slice(1));
  assert.deepEqual(events.filter(e=>e.track==="deck").map(e=>e.id),["anchor","opening","dark","heckle","match","ebb"]);
  assert.equal(new Set(events.map(e=>Math.floor(e.t))).size,20);
  assert.ok(event("lie").t < event("landing").t);
  assert.ok(event("loss").t < event("order").t);
  assert.ok(event("gesture").t < event("call").t && event("call").t < event("response").t);
});

test("The whisper, the news at dinner and the answer to the Intended stay distinct", () => {
  assert.deepEqual(["whisper","death","name"].map(id=>[event(id).locator,event(id).track]),[
    ["III ¶42–43","voices"],["III ¶44–45","voices"],["III ¶83–85","teller"],
  ]);
  assert.match(event("whisper").note,/Kurtz whispers.*twice/);
  assert.match(event("death").note,/attendant announces/);
  assert.match(event("name").note,/Marlow tells the Intended.*her name/);
  assert.ok(links.some(e=>e.from==="whisper" && e.to==="name" && e.kind==="divergence"));
  const reader = loadReader();
  const {params} = reader.parseHashRoute("#heart-of-darkness?visit=words%2Fname");
  const {route,index} = reader.findVisit(river,params.visit);
  assert.equal(route.visits[index].place,"The Intended");
  checkRoute(reader,timeline,route.visits[index].links[0].hash,"whisper");
  checkRoute(reader,timeline,route.visits[index].links[1].hash,"name");
});

test("The journalist alone takes the shortened report, with publication left open", () => {
  assert.match(event("offer").note,/postscript torn off.*leaves dissatisfied/);
  assert.match(event("family").note,/family letters/);
  assert.match(event("handoff").note,/journalist takes.*never learn/);
  assert.match(event("table").note,/Letters and a portrait/);
  assert.match(event("doubt").note,/different set of papers/);
  const reader = loadReader();
  for (const visit of [...voyage.visits,...audiences.visits]) {
    for (const {hash} of visit.links || []) {
      checkRoute(reader,hash.startsWith("#heart-of-darkness-itinerary")?itinerary:timeline,hash);
    }
  }
});

test("The ten days below the rapids are the only measured stay", () => {
  const measured = samples.filter(s=>s.end!==undefined);
  assert.deepEqual(measured.map(s=>[s.id,s.unit,s.end-s.position]),[["delay","day",10]]);
  assert.deepEqual(samples.filter(s=>s.panelId==="up").map(s=>s.id),
    ["march","repairs","wood","fog","attack","bank"]);
  assert.equal(samples.find(s=>s.id==="visitors").breakBefore,true);
  checkRoute(loadReader(),itinerary,"#heart-of-darkness-itinerary?item=delay","delay");
  for (const mark of [...events,...links,...samples]) {
    assert.deepEqual(mark.books,["Heart of Darkness"]);
    assert.match(mark.locator,/^I{1,3} ¶\d/);
    assert.deepEqual(mark.refs,[...new Set([...mark.locator.matchAll(/(I+) ¶/g)].map(m=>m[1].length-1))]);
  }
  for (const view of [river,timeline,itinerary]) {
    assert.ok(Buffer.byteLength(renderThumbSVG(view)) < plateLimit(view));
  }
});
