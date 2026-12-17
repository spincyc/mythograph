const assert = require("node:assert/strict");
const { test } = require("node:test");
const { checkRoute, loadReader } = require("./reader-route");
const { plateLimit, renderThumbSVG } = require("../tools/build");
const [map, timeline, itinerary] = require("./companion")(
  "don-quixote", "don-quixote", "don-quixote-timeline", "don-quixote-itinerary",
);
const { events, links } = timeline.geography;
const { samples } = itinerary.geography.spec;
const [first, second] = map.books.map(b => b.routes[0]);
const event = id => events.find(e => e.id === id);

test("Sancho interrupts the reading, the listeners stay at the same inn", () => {
  assert.equal(first.visits[1].place, first.visits.at(-1).place);
  assert.ok(map.passages.some(p => p.break && p.from === first.visits[1].place && p.to === "Sierra Morena"));
  assert.ok(!first.stops.some(s => /Florence|Micomicon/.test(s)));
  const inChapter = events.filter(e => e.date === "I.XXXV");
  assert.deepEqual(inChapter.map(e => e.id), ["cry", "blood", "wine", "county", "dorothea", "resume"]);
  assert.equal(event("trial").track, event("resume").track);
  assert.match(event("resume").note, /same manuscript/);
  assert.ok(links.some(l => l.from === "county" && l.to === "dorothea"));
  const reader = loadReader();
  const inn = reader.findVisit(map, "princess/skins");
  assert.equal(inn.route, first);
  assert.equal(inn.index, first.stops.length - 1);
  checkRoute(reader, timeline, first.visits[inn.index].links[0].hash, "cry");
});

test("The rival tilts at Saragossa, the knight reaches Barcelona", () => {
  assert.deepEqual(events.filter(e => e.date === "II.LIX").map(e => e.id), ["rival", "juan", "refuse", "redirect"]);
  assert.match(event("juan").note, /Don Juan/);
  assert.match(event("redirect").note, /Don Jeronimo/);
  assert.equal(event("press").track, "text");
  assert.equal(event("sea").track, "road");
  assert.ok(event("press").t < event("sea").t && event("sea").t < event("proof").t);
  assert.equal(second.stops.at(-1), "Barcelona");
  assert.ok(!second.stops.includes("Saragossa"));
  const report = samples.find(s => s.id === "tilt");
  assert.equal(report.kind, "report");
  assert.equal(report.travelerId, "juan");
  assert.ok(!samples.some(s => s.stationId === report.stationId && s.travelerId === "knight"));
  assert.match(event("tarfe").note, /Avellaneda/);
  assert.deepEqual(events.filter(e => e.kind === "death").map(e => e.id), ["death"]);
  assert.match(event("death").note, /Alonso Quixano and Don Quixote/);
  const reader = loadReader();
  checkRoute(reader, timeline, "#don-quixote-timeline?event=tarfe", "tarfe");
  checkRoute(reader, itinerary, "#don-quixote-itinerary?item=tilt", "tilt");
});

test("Only stated stays have duration, and every reading has a source", () => {
  const stays = samples.filter(s => s.end !== undefined);
  assert.deepEqual(stays.map(s => [s.stationId, s.unit, s.end - s.position]),
    [["inn", "day", 2], ["diego", "day", 4], ["couple", "day", 3]]);
  assert.equal(new Set(stays.map(s => s.panelId)).size, 3);
  for (const mark of [...events, ...links, ...samples]) {
    const cited = (mark.from ? [mark.from,mark.to] : [mark.id]).flatMap(id=>({
      notebook:[1], errand:[1], cry:[2], blood:[2], wine:[2], guide:[3], "three-days":[3],
      ebro:[4], arrival:mark.stationId ? [4] : [], pit:[5], rescue:[5],
      juan:[6], refuse:[6], redirect:[6], refusal:[6], tilt:[6], sea:[7], thicket:[7], strand:[7],
    })[id] ?? []);
    assert.deepEqual(mark.refs,[0,...new Set(cited)],mark.locator);
    assert.match(mark.locator, /^II?\.[IVXL]+/);
    assert.deepEqual(mark.books, [map.books[Number(mark.locator.startsWith("II."))].title]);
  }
  for (const view of [map, timeline, itinerary]) {
    assert.ok(Buffer.byteLength(renderThumbSVG(view)) < plateLimit(view));
  }
});

test("The Spanish passages stay attached to the right book and chapter", () => {
  const indexes = ["parte1/cap26/cap26_02", "parte1/cap35/default", "parte2/cap22/default",
    "parte2/cap29/default", "parte2/cap55/default", "parte2/cap59/cap59_03", "parte2/cap61/default"];
  const primary = "https://www.gutenberg.org/cache/epub/996/pg996.txt";
  const spanish = indexes.map(key=>"https://cvc.cervantes.es/literatura/clasicos/quijote/edicion/"+key+".htm");
  for (const view of [map, timeline, itinerary])
    assert.deepEqual(view.geography.sources,[primary,...spanish]);
  for (const book of map.books) for (const route of book.routes) {
    assert.deepEqual(route.stops,route.visits.map(v=>v.place));
    for (const visit of route.visits) {
      assert.match(visit.locator,/^II?\.[IVXL]+/);
      assert.equal(book.sources[visit.refs[0]],primary);
      for (const n of visit.refs.slice(1)) {
        const index = spanish.indexOf(book.sources[n]);
        assert.ok(index >= 0 && visit.locator.split(" · ").includes(
          ["I.XXVI","I.XXXV","II.XXII","II.XXIX","II.LV","II.LIX","II.LXI"][index]));
      }
      for (const link of visit.links) assert.ok(event(link.hash.split("?event=")[1]),link.hash);
    }
  }
});

test("The river clock measures motion and Sancho’s errand stops short of El Toboso", () => {
  const river = samples.filter(s=>s.panelId==="ebro");
  assert.deepEqual(river.map(s=>[s.kind,s.unit,s.position,s.stationId]),
    [["departure","day",0,"trees"],["arrival","day",2,"river"]]);
  assert.deepEqual(samples.filter(s=>s.travelerId==="sancho").map(s=>s.stationId),["inn","glen"]);
  assert.deepEqual(samples.filter(s=>s.kind==="report").map(s=>[s.travelerId,s.stationId]),
    [["curate","tale"],["juan","printed"]]);
  assert.ok(links.some(l=>l.from==="outside" && l.to==="inside" && l.kind==="divergence"));
  assert.ok(links.some(l=>l.from==="ricote" && l.to==="pit" && l.kind==="causal"));
  const government = map.books[1].routes.find(r=>r.stops.includes("Barataria"));
  assert.deepEqual(government.stops,["The duke’s castle","Barataria","Ricote’s grove","The pit","The duke’s castle"]);
  assert.equal(map.books[1].routes.at(-1).stops.at(-1),map.books[0].routes[1].stops[0]);
});
