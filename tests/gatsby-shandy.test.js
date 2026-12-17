const assert = require("node:assert/strict");
const { describe, test } = require("node:test");
const { loadReader, checkRoute } = require("./reader-route");
const { plateLimit, renderThumbSVG } = require("../tools/build");

function checkViews(views, title) {
  for (const w of views) {
    assert.equal(w.title, title);
    assert.deepEqual(w.books.map(b=>b.title),[title]);
    assert.ok(Buffer.byteLength(renderThumbSVG(w)) < plateLimit(w),w.id);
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
