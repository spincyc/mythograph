const { test } = require("node:test");
const assert = require("node:assert/strict");
const { lintCanon } = require("../tools/lint-canon");
const { plateLimit, renderThumbSVG } = require("../tools/build");

const worlds = require("./companion")("final-architecture",
  "final-architecture", "final-architecture-timeline", "final-architecture-signals");
const [sky, time, signals] = worlds;
const byId = rows => Object.fromEntries(rows.filter(row => row.id).map(row => [row.id, row]));
const marks = byId(signals.geography.spec);
const events = byId(time.geography.events);
const visits = byId(sky.books.flatMap(b => b.routes.flatMap(r => r.visits)));
const gaps = sky.passages.filter(p => p.break);

test("The trilogy shares its volumes and each claim points to that volume’s sources", () => {
  assert.deepEqual(lintCanon({worlds, chapters:{}, comparisons:{atlases:[]}, tours:{tours:[]}}), []);
  for (const w of worlds) {
    assert.ok(Buffer.byteLength(renderThumbSVG(w)) < plateLimit(w));
    assert.deepEqual(w.books.map(b => b.title), ["Shards of Earth", "Eyes of the Void", "Lords of Uncreation"]);
    if (w === sky) continue;
    const g = w.geography;
    const claims = w === time ? [...g.events, ...g.links] : g.spec.filter(m => m.note);
    for (const c of claims) {
      const book = w.books.find(b => b.title === c.books[0]);
      assert.equal(c.books.length, 1);
      assert.ok(c.locator && c.refs.length && c.note);
      assert.ok(c.refs.every(i => book.sources.includes(g.sources[i])));
    }
    for (const book of w.books) assert.ok(claims.some(c => c.books.includes(book.title)));
  }
});

test("Every trilogy visit returns to the same scene and its evidence", () => {
  for (const b of sky.books) for (const r of b.routes) for (const v of r.visits) {
    const id = v.id.split("/")[1], moment = events[id];
    assert.equal(v.locator, moment.locator);
    assert.equal(v.note, moment.note);
    assert.deepEqual(v.refs.map(i => b.sources[i]), moment.refs.map(i => time.geography.sources[i]));
  }
  assert.ok(events.bridge.t < events.pods.t && events.pods.t < events.hospital.t);
  assert.equal(events.peace.date, "6 years later");
  assert.equal(events.recall.date, "39 years later");
  assert.ok(events.loop.t < events.pair.t && events.withdrawal.t < events.choices.t);
  assert.ok(events.arrival.t < events.arks.t && events.arks.t < events.host.t);
  for (const key of ["temple", "nursery", "orbit", "seat", "estoc", "presence"]) {
    assert.equal(events[key].certainty, "canonical");
    assert.ok(events[key].refs.some(i => /checked against an unofficial/.test(time.geography.sources[i])));
    assert.match(events[key].locator,/Chapter/);
  }
  for (const route of [sky.books[1].routes[2], sky.books[1].routes[3]]) {
    route.stops.slice(1).forEach((to, i) => {
      assert.ok(gaps.some(p => p.from === route.stops[i] && p.to === to));
    });
  }
});

test("The Gamin never reaches Roshu and 122 years is a strict lower bound", () => {
  assert.ok(!sky.books[0].routes.flatMap(r => r.stops).includes("Roshu"));
  assert.match(visits["signal/departure"].note, /over seven hundred passengers.*Roshu.*never arrive/);
  assert.ok(gaps.some(p => p.from === "Amraji" && p.to === "The Gamin"));
  assert.ok(events.earth.t < events.departure.t && events.departure.t < events.found.t && events.found.t < events.salvage.t);
  assert.match(events.departure.date, /51 years/);
  assert.match(events.found.date, /Over 70 years/);
  assert.equal(events.approach.date, "A year later");
  assert.equal(marks.salvage.title, "Over 122 years");
  assert.equal(events.salvage.certainty, "inferred");
  assert.equal(visits["signal/salvage"].links[0].hash, "#final-architecture-signals?item=salvage");
});

test("Orbit passages locate the recovery mission and distinguish the two freighters", () => {
  const orbit = "https://books.google.com/books?id=k7T7DwAAQBAJ";
  for (const [id,part] of [["seizure","PT51"],["coffin","PT88"],["theft","PT112"],["joan","PT130"],
    ["tarekuma","PT139"],["intercept","PT166"],["hail","PT212"],["wreck","PT319"],["offer","PT423"]]) {
    assert.ok(events[id].locator.includes(part));
    assert.ok(events[id].refs.some(i=>time.geography.sources[i]===orbit));
  }
  assert.deepEqual(sky.books[0].routes.slice(5).map(r=>r.stops),[
    ["Huei-Cavor","Oumaru","Coffin","Lung-Crow"],
    ["Lung-Crow","Dark Joan","Tarekuma","Intercept course"],
    ["Jericho","Anchortown","Trine’s dig"]
  ]);
  assert.equal(visits["signal/theft"].place,visits["signal/orbital"].place);
  assert.ok(events.theft.t < events.joan.t && events.joan.t < events.tarekuma.t);
  assert.ok(events.jericho.t < events.wreck.t && events.wreck.t < events.second.t);
  assert.match(events.wreck.note,/Originator relics/);
  assert.match(events.offer.note,/contract/);
});

test("A Temple enters unspace and a different fragment leaves the laboratory for orbit", () => {
  assert.deepEqual(sky.books[1].routes[0].stops, ["Arc Pallator", "The Temple", "Criccieth’s Hell", "In orbit"]);
  const gap = gaps.find(p => p.to === "Criccieth’s Hell");
  assert.deepEqual([gap.from, gap.mode, gap.via], ["The Temple", undefined, undefined]);
  assert.equal(visits["signal/lab"].links[0].hash, "#final-architecture-signals?item=machine");
  assert.match(marks.machine.note, /remains on Criccieth’s Hell/);
  assert.ok(events.machine.t < events.nursery.t && events.nursery.t < events.orbit.t);
  assert.ok(sky.passages.some(p => p.from === "Arc Pallator" && p.to === "The Temple" && !p.break));
  assert.ok(sky.passages.some(p => p.from === "Criccieth’s Hell" && p.to === "In orbit" && !p.break));
  assert.match(events.orbit.note,/second and a half/);
  assert.ok(events.temple.t < events.image.t && events.image.t < events.lab.t);
  assert.match(events.call.note,/their masters/);
  assert.match(events.return.note, /half a century.*forty years.*eighty years/);
});

test("The Assur appeal joins two voices and leaves two possible listeners after withdrawal", () => {
  assert.equal(visits["signal/pair"].links[0].hash, "#final-architecture-signals?item=plea");
  const lines = signals.geography.spec.filter(m => m.mark === "link");
  assert.deepEqual(lines.filter(m => m.to === "plea").map(m => m.from), ["andecka", "grave"]);
  const replies = lines.filter(m => m.from === "plea");
  assert.deepEqual(replies.map(m => m.to), ["listeners", "masters"]);
  assert.ok(replies.every(m => m.line === "dotted" && m.arrow === "none"));
  assert.ok(lines.every(m => m.from !== "presence" && m.to !== "presence"));
  assert.equal(events.presence.certainty, "canonical");
  assert.match(events.presence.note, /two distinct forces/);
  assert.ok(events.presence.t < events.bed.t && events.bed.t < events.salute.t);
  assert.match(events.bed.note, /yet to wake/);
  assert.match(events.salute.note, /unsure whether/);
  assert.match(events.estoc.note, /Aklu has made/);
  assert.match(events.tow.note, /salvage arm/);
  assert.deepEqual(sky.books[2].routes[1].stops, ["Seat of Record","Razor’s Edge","Estoc"]);
  assert.ok(gaps.some(p => p.from === "Seat of Record" && p.to === "Razor’s Edge"));
  assert.ok(sky.passages.some(p => p.from === "Razor’s Edge" && p.to === "Estoc" && !p.break));
  assert.ok(events.plea.t < events.withdrawal.t && events.withdrawal.t < events.presence.t);
});

require("node:test").describe("Salvation’s Child", () => {
  const volumes = require("./companion")("final-architecture", "final-architecture-child",
    "final-architecture-child-flight", "final-architecture-child-timeline");
  const [board, flight, sequence] = volumes;
  const claims = byId(board.geography.spec);
  const moments = byId(sequence.geography.events);
  const { loadReader, checkRoute } = require("./reader-route");

  test("the warning leads the report by one panel and the sight by a page turn", () => {
    const reader = loadReader();
    assert.deepEqual(sequence.geography.events.filter(e => e.segment === "warning").map(e => e.id),
      ["window","warning","report","reveal","order","brace","question","sound","again"]);
    for (const key of ["window","warning","report","reveal","order","brace","question","sound","again"]) {
      assert.equal(claims[key].locator, moments[key].locator);
      assert.equal(claims[key].note, moments[key].note);
      checkRoute(reader, board, "#final-architecture-child?item="+key, key);
    }
    assert.match(claims.warning.locator, /59 · panel 2/);
    assert.match(claims.report.locator, /59 · panel 3/);
    assert.match(claims.reveal.locator, /60 · full page/);
    assert.match(claims.order.note, /calling Xavi’s name/);
    assert.match(claims.family.note, /Marta Torino.*Xavienne/);
    assert.deepEqual(claims.family.refs, [0,1]);
    assert.match(claims.again.note, /before anyone answers/);
    checkRoute(reader, sequence, "#final-architecture-child-timeline?event=warning", "warning");
  });

  test("the novels keep their own clock, competing ship names and a separate exit for the Architect", () => {
    assert.equal(moments.titan.certainty,"disputed");
    assert.match(moments.titan.note,/year 7.*fifteen/);
    assert.equal(moments.transport.certainty,"disputed");
    assert.match(moments.transport.note,/Samark.*Monumento/);
    assert.equal(moments.transport.refs.filter(i => /checked against an unofficial/.test(sequence.geography.sources[i])).length,2);
    assert.match(moments.turn.note,/belongs to the Architect/);
    assert.ok(flight.passages.some(p => p.from === "Bridge" && p.to === "System exit" && p.break));
    assert.ok(!flight.passages.some(p => p.from === "Ascent" || p.from === "Away from the glass"));
    assert.ok(moments.heard.t < moments.turn.t && moments.turn.t < moments.last.t && moments.last.t < moments.hand.t);
    for (const key of ["closeup","impact","scale","reach","distance"]) {
      assert.ok(claims[key].refs.some(i => board.geography.sources[i].includes("interview-with-adrian-tchaikovsky")));
      checkRoute(loadReader(),board,"#final-architecture-child?item="+key,key);
    }
  });

  test("the opening counts back from the alarm and never sends a ship from Mars to Titan", () => {
    assert.deepEqual(lintCanon({worlds:volumes, chapters:{}, comparisons:{atlases:[]}, tours:{tours:[]}}), []);
    assert.deepEqual(flight.books[0].routes.map(r => r.stops),
      [["Earth","Solar colonies"],["Solar colonies","Nearer stars"],
       ["Quarters","Corridor","Street","Launch pad","Ladder","Ayou hold","Port control"],
       ["Bar","Interview","Classroom","Rail"],["Concourse","Hermes","Boarding","Cabin","Ascent"],
       ["Window","Deck","In Marta’s arms","Away from the glass"],
       ["Probes","Castigar","Second Dawn","Berlenhof","Outposts"],
       ["Clerk’s World","Convoys","Evacuees"],["Amraji","Ark","Liftoff","Gamin"],
       ["Samark","Forthbridge","Pods","Bridge","System exit"],["Museum","Square","Idris","Xavi","Dinner"],
       ["Survey ship","Mass shadow","Unspace"]]);
    assert.ok(flight.passages.some(p => p.from === "Ayou hold" && p.to === "Port control" && p.break));
    assert.match(moments.control.locator, /Page 11/);
    assert.match(moments.control.note, /before launch/);
    assert.match(moments.hermes.note, /Captain Voss.*Samark/);
    for (const route of flight.books[0].routes) for (const v of route.visits) {
      const event = moments[v.id.split("/")[1]];
      assert.equal(v.locator, event.locator);
      assert.equal(v.links[0].hash, "#final-architecture-child-timeline?event=" + event.id);
      assert.deepEqual(v.refs.map(i => flight.books[0].sources[i]), event.refs.map(i => sequence.geography.sources[i]));
    }
    assert.equal(flight.books[0].routes[1].visits[0].links[0].hash, "#final-architecture-child-timeline?event=worlds");
    assert.equal(moments.loss.date, "50 years earlier");
    assert.equal(moments.worlds.date, "35 years earlier");
    assert.equal(moments.worlds.name, "Mars and Titan");
    assert.ok(moments.siren.t < moments.waking.t && moments.waking.t < moments.loss.t);
    assert.deepEqual(sequence.geography.scale.segments.map(s=>!!s.breakAfter), [true,true,true,true,false]);
    assert.match(sequence.geography.chronology.uncertainty, /no date for Xavi/);
    for (const c of [...sequence.geography.events, ...sequence.geography.links]) {
      assert.ok(c.locator && c.refs.length && c.note);
      assert.ok(c.refs.every(i => sequence.books[0].sources.includes(sequence.geography.sources[i])));
    }
  });
});
