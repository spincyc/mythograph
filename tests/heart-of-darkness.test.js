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
  const water = river.passages.filter(p=>p.mode==="river" && p.via.length);
  assert.deepEqual(water.map(p=>[p.from,p.to]),[
    ...voyage.stops.slice(1).map((stop,i)=>[voyage.stops[i],stop]),
    ["Shallows","The reed hut"],["Western passage","Midstream"],["Midstream","Inner Station"],
  ]);
  assert.deepEqual(audiences.stops,["The Nellie","The journalist","The Intended"]);
  assert.deepEqual(river.passages.filter(p=>p.break && !p.mode && !p.via).map(p=>[p.from,p.to]),[
    ["The Nellie","The journalist"],["The journalist","The Intended"],
    ["The reed hut","Hill house"],["Hill house","Inner Station"],["Inner Station","Steamer deck"],
    ["Steamer deck","The cabin"],["The cabin","Inner Station"],["Forest edge","Steamer deck"],
    ["Island repairs","The cabin"],["The cabin","Mess room"],["Mess room","The Nellie"],
  ]);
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
  for (const visit of river.books[0].routes.flatMap(r=>r.visits)) {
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
    const parts = [...new Set([...mark.locator.matchAll(/(I+) ¶/g)].map(m=>m[1].length-1))];
    assert.deepEqual(mark.refs,samples.includes(mark)?[...parts,...parts.map(n=>n+3)]:parts);
  }
  for (const view of [river,timeline,itinerary]) {
    assert.ok(Buffer.byteLength(renderThumbSVG(view)) < plateLimit(view));
  }
});

test("Every change of place has a path or a cited break, including the night search", () => {
  for (const route of river.books[0].routes) {
    for (const [i,to] of route.stops.entries()) {
      if (i===0) continue;
      const from = route.stops[i-1];
      const leg = river.passages.find(p=>p.from===from && p.to===to);
      assert.ok(leg?.via?.length || /I+ ¶/.test(leg?.break),from+" → "+to);
    }
  }
  const night = river.books[0].routes.find(r=>r.visits[0].id==="night/rail");
  assert.deepEqual(night.stops,["Steamer deck","The cabin","Inner Station","Grass trail","Forest edge","Steamer deck"]);
  assert.ok(night.visits.every(v=>v.locator.startsWith("III ¶")));
  assert.deepEqual(samples.filter(s=>s.panelId==="city").map(s=>s.id),["visitors","threshold","drawing"]);
  assert.match(samples.at(-1).note,/missed ebb/);
});

test("The whole telling keeps event order and each shorter reading points to its own visits", () => {
  const [all,...readings] = timeline.books[0].routes;
  assert.deepEqual(all.stops,events.map(e=>e.name));
  assert.deepEqual(all.visits.map(v=>v.locator),events.map(e=>e.locator));
  assert.equal(readings.length,5);
  for (const route of [all,...readings]) {
    assert.deepEqual(route.visits.map(v=>v.place),route.stops);
    for (const v of route.visits) {
      const e = event(v.id.split("/")[1]);
      assert.equal(v.locator,e.locator);
      assert.deepEqual(v.refs,[...e.refs,...e.refs.map(n=>n+3)]);
      assert.ok(v.refs.every(n=>route.refs.includes(n)));
    }
  }
  assert.ok(event("portrait").t < event("mail").t);
  assert.ok(event("smoke").t < event("example").t);
  assert.ok(event("sure").t < event("ebb").t);
});
