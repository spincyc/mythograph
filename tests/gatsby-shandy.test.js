const assert = require("node:assert/strict");
const { describe, test } = require("node:test");
const { loadReader, checkRoute } = require("./reader-route");
const { plateLimit, renderThumbSVG } = require("../tools/build");
const { fitProjection } = require("../tools/fit-projection");

function checkViews(views, title) {
  for (const w of views) {
    assert.equal(w.title, title);
    assert.deepEqual(w.books.map(b=>b.title),[title]);
    assert.ok(Buffer.byteLength(renderThumbSVG(w)) < plateLimit(w),w.id);
    const {sources, routes} = w.books[0];
    const ids = new Set();
    for (const route of routes) {
      assert.equal(route.visits.length,route.stops.length);
      for (const v of route.visits) {
        assert.ok(v.id && !ids.has(v.id), v.id);
        ids.add(v.id);
        assert.match(v.locator,/lines? \d+/);
        assert.ok(v.refs.every(i=>sources[i]),v.id);
        assert.ok(v.refs.some(i=>sources[i].includes("Gutenberg")),v.id);
      }
    }
    const g = w.geography;
    for (const e of [...g.events || [], ...g.links || []]) {
      assert.ok(e.locator && e.refs.length);
      assert.deepEqual(e.books,[title]);
    }
  }
}

describe("Fitzgerald · the exchanged cars", () => {
  const [board, map, time] = require("./companion")("gatsby-shandy","gatsby-shandy","gatsby-shandy-land","gatsby-shandy-timeline");
  const item = key=>board.geography.spec.find(m=>m.id===key);

  test("Two names reach Nick, but the man who reports yellow missed the collision", () => {
    checkViews([board,map,time],"The Great Gatsby");
    checkRoute(loadReader(),board,"#gatsby-shandy?item=yellow","yellow");
    assert.match(item("yellow").note,/collision, he explicitly says no/);
    assert.match(item("michaelis").note,/light green/);
    assert.equal(item("driver").from,"daisy");
    assert.equal(item("driver").to,"gatsby");
    assert.match(item("daisy").note,/offers to say he did/);
    assert.match(item("gatsby").note,/owned the car/);
    assert.equal(item("gaze").line,undefined);
    assert.equal(item("borrowed").line,"dashed");
  });

  test("Two stops at the same garage lead to opposing statements", () => {
    assert.equal(map.geography.allEstimated,true);
    const reader = loadReader();
    const {params} = reader.parseHashRoute("#gatsby-shandy-land?visit=plaza%2Freturn");
    const {route,index} = reader.findVisit(map,params.visit);
    const previous = route.visits.find(v=>v.id==="plaza/sale");
    assert.equal(previous.place,route.visits[index].place);
    assert.match(previous.note,/he bought/);
    assert.match(route.visits[index].note,/disclaim ownership/);
    for (const visit of route.visits) for (const link of visit.links||[]) {
      checkRoute(reader,board,link.hash,reader.parseHashRoute(link.hash).params.item);
    }
    assert.ok(!route.stops.includes("Queensboro Bridge"));
  });

  test("The wreck on Nick’s first visit precedes Daisy’s party and the last walk to the beach", () => {
    const reader = loadReader();
    const visit = (w,id)=> {
      const {route,index} = reader.findVisit(w,id);
      return route.visits[index];
    };
    assert.match(visit(map,"invited/crash").locator,/Ch. 3 · lines 1848/);
    assert.match(visit(map,"saturday/company").locator,/VI · lines 3588/);
    const end = visit(time,"nick/current");
    assert.match(end.locator,/6419–6432/);
    assert.ok(visit(map,"shore/water").locator.includes(end.locator));
  });

  test("The unnamed river bounds the ash heaps above the cars", () => {
    const {coast,rivers,hills} = map.land;
    const [divider] = map.geography.panels.y;
    assert.equal(rivers.length,1);
    assert.ok(hills.length);
    const [river] = rivers;
    assert.ok(coast.flat().some(([x,y])=>x===river.at(-1)[0] && y===river.at(-1)[1]));
    assert.ok([...coast,...rivers,...hills].flat().every(([,y])=>y<=divider));
    assert.match(map.books[0].limits,/river unnamed/);
    assert.equal(map.land.ridges.length,0); // Ash heaps use the low hill symbols.
  });

  test("The Cody disclosure comes late and the lost hours stay unresolved", () => {
    checkRoute(loadReader(),time,"#gatsby-shandy-timeline?event=confidence","confidence");
    const event = id=>time.geography.events.find(e=>e.id===id);
    assert.ok(event("cody").order < event("impact").order);
    assert.ok(event("confidence").t > event("impact").t);
    assert.equal(event("motive").t,event("impact").t);
    assert.ok(event("motive").order > event("confidence").order);
    assert.match(event("gap").note,/150 minutes.*three hours/);
    assert.ok(event("flyleaf").t < event("cody").t);
    assert.ok(event("flyleaf").order > event("confidence").order);
  });
});

describe("Sterne · two chapters out of place", () => {
  const [board, map, time] = require("./companion")("gatsby-shandy","gatsby-shandy-sterne","gatsby-shandy-sterne-land","gatsby-shandy-sterne-timeline");
  test("The blanks reach different chapters after Mrs Wadman blushes", () => {
    checkViews([board,map,time],"Tristram Shandy");
    const reader = loadReader();
    const marks = board.geography.spec;
    const chapters = marks.filter(m=>m.id?.startsWith("s4-"));
    assert.equal(chapters.length,10);
    assert.equal(chapters[2].title,"LXXIX");
    assert.match(chapters[2].note,/Tristram translates/);
    assert.equal(chapters[7].title,"LXXXIV");
    for (const [i,n] of [19451,19517].entries()) {
      const start = chapters[i], end = chapters[i+8];
      assert.equal(start.text,undefined);
      assert.equal(start.title,end.title);
      assert.match(end.locator,new RegExp("lines "+n+"–"));
      assert.equal(marks.find(m=>m.from===start.id).to,end.id);
      checkRoute(reader,board,"#gatsby-shandy-sterne?item="+end.id,end.id);
    }
    assert.match(chapters[8].note,/as he sits down/);
    assert.match(chapters[9].note,/Toby blushes/);
  });

  test("The post list measures stages without inventing three extra pins", () => {
    const route = map.books[0].routes[0];
    assert.deepEqual(route.stops,["Dover","Calais","Boulogne-sur-Mer","Montreuil","Abbeville","Amiens","Paris"]);
    assert.equal(map.passages[0].mode,"sea");
    assert.ok(route.visits.every(v=>v.refs.length>1));
    assert.match(route.visits[3].locator,/14669/);
    assert.match(route.visits[4].note,/Three single posts/);
  });

  test("The Seine meets the Marne by Paris and the rivers stay clear of the post list", () => {
    const points = require("../data/plates/travel.json")["tristram-shandy"].places.slice(3,10);
    const controls = points.map(([id,,,,lon,lat])=>({id,lon,lat,at:map.places.settlements[id].slice(0,2)}));
    const fit = fitProjection({kind:"equirectangular",controls});
    assert.ok(fit.maxResidual<0.1);
    assert.deepEqual(fit.inversions,[]);
    const [divider] = map.geography.panels.x;
    const {rivers,coast} = map.land;
    assert.ok([...rivers,...coast].flat().every(([x])=>x<=divider));
    const [marne,seine,thames] = rivers;
    const [x,y] = map.places.settlements.Paris;
    assert.ok(seine.some(([a,b])=>Math.hypot(a-x,b-y)<10));
    const [cx,cy] = marne.at(-1);
    assert.ok(seine.some(([a,b])=>a===cx && b===cy));
    assert.ok(thames.every(([,y])=>y<map.places.settlements.Dover[1]));
    const {sources,routes} = map.books[0];
    assert.ok(routes[0].visits.at(-1).refs.some(i=>sources[i].endsWith("ne_10m_rivers_lake_centerlines.geojson")));
  });

  test("Maria intervenes before the two restorations and Obadiah interrupts at the end", () => {
    const {events,links} = time.geography;
    const at = id=>events.find(e=>e.id===id).t;
    assert.deepEqual(["empty","second","blush","maria","back","declare","tone","map","complaint","bull"].map(at),
      [19116,19118,19127,19345,19426,19453,19519,19610,19879,19937]);
    assert.ok(links.some(l=>l.from==="empty" && l.to==="declare"));
    assert.ok(links.some(l=>l.from==="second" && l.to==="tone"));
    const reader = loadReader();
    const {route,index} = reader.findVisit(map,"visitor/end");
    assert.match(route.visits[index].locator,/XCII · lines 19937–19940/);
    checkRoute(reader,board,route.visits[index].links[0].hash,"obadiah");
  });

  test("The sermon falls twice, then the listener and reader trade places", () => {
    checkRoute(loadReader(),time,"#gatsby-shandy-sterne-timeline?event=listen","listen");
    const {events,links} = time.geography;
    const event = id=>events.find(e=>e.id===id);
    assert.equal(event("fall").t,4150);
    assert.equal(event("repeat").t,4155);
    assert.equal(event("listen").track,"trim");
    assert.equal(event("read").track,"walter");
    assert.ok(links.some(l=>l.from==="listen" && l.to==="read"));
    assert.ok(event("yorick").t>event("finis").t);
  });
});
