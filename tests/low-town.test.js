const { describe, test } = require("node:test");
const assert = require("node:assert/strict");
const { renderThumbSVG, plateLimit } = require("../tools/build");
const { lintCanon } = require("../tools/lint-canon");
const companion = require("./companion");

const indexed = rows => Object.fromEntries(rows.filter(r => r.id).map(r => [r.id,r]));
function checkSources(sources, refs, printOnly=false) {
  // Every claim retains all the edition links it shipped with. Extra
  // references identify individual episodes in those editions.
  const urls=sources.map((s,i)=>/^https:\/\//.test(s) ? i : -1).filter(i=>i>=0);
  assert.ok(urls.length);
  if (printOnly) {
    assert.ok(refs.length);
    for (const i of refs)
      assert.match(sources[i], /^Daniel Polansky, (Low Town, Anchor, 2012|Tomorrow, the Killing, Hodder & Stoughton, 2012), .+ · .+/);
    return;
  }
  assert.deepEqual(refs.slice(0,urls.length),urls);
  for (const i of refs.slice(urls.length)) assert.match(sources[i], /^Daniel Polansky, .+ · .+/);
}
function checkTours(world) {
  const book=world.books[0], routes=book.routes;
  assert.deepEqual(book.sources,world.geography.sources);
  assert.equal(new Set(routes.map(r=>JSON.stringify(r.stops))).size,routes.length);
  const visits=new Set();
  for (const route of routes) {
    assert.ok(route.stops.length>=3 && route.note,route.name);
    const continuation=({
      "low-town":["After the grate","Yancey and the two squares","A scent on the wind",
        "The other two children","The two ducal households","Two studies and a funeral"],
      "low-town-timeline":["Celia’s remedy","The errand boy","Two investigations","Beyond the shortcut"],
      "low-town-locket-kin":["The cost of command","The man who opens the door","The people at the front"],
      "low-town-locket-timeline":["After Beneharnum"],
    })[world.id]?.includes(route.name);
    checkSources(book.sources,route.refs,continuation);
    if (world.geography.chart==="timeline" && !route.visits) continue;
    assert.deepEqual(route.stops,route.visits.map(v=>v.place));
    for (const visit of route.visits) {
      assert.ok(visit.label && visit.locator && visit.note,visit.id);
      const later=continuation || (visit.id.startsWith("mandate/") && visit.id!=="mandate/edwin")
        || (visit.id.startsWith("house/") && visit.id!=="house/mazzie")
        || (visit.id.startsWith("choice/") && !["choice/mazzie","choice/yancey"].includes(visit.id));
      checkSources(book.sources,visit.refs,later);
      assert.ok(!visits.has(visit.id),visit.id);
      visits.add(visit.id);
    }
  }
  assert.equal(new Set(routes.flatMap(r=>r.refs)).size,book.sources.length);
}

function checkReading(title, walk, time, board) {
  checkTours(walk);
  checkTours(time);
  const worlds = [walk,time,board];
  assert.deepEqual(lintCanon({worlds,chapters:{},comparisons:{atlases:[]},tours:{tours:[]}}), []);
  for (const w of worlds) {
    assert.deepEqual(w.books.map(b => b.title), [title]);
    assert.ok(Buffer.byteLength(renderThumbSVG(w)) < plateLimit(w), w.id);
    const g = w.geography;
    for (const item of [...g.events || [], ...g.links || [], ...(g.spec || []).filter(s => s.id)]) {
      assert.ok(item.locator && item.note && item.refs.length);
      assert.deepEqual(item.books,[title]);
      const afterOpening=(w.id==="low-town-timeline" && item.order>29)
        || (w.id==="low-town-locket-timeline" && item.order>32)
        || (w.id==="low-town-alleys" && ["rats","awning","satchel","agents","call","stock","perimeter"].includes(item.id))
        || (w.id==="low-town-locket" && ["angles","hair","stay"].includes(item.id));
      checkSources(g.sources,item.refs,afterOpening);
    }
  }
  assert.ok(time.geography.chronology.refs.length);
  for(const event of time.geography.events) assert.match(time.geography.sources[event.refs.at(-1)],/^Daniel Polansky, /);
  assert.ok(time.geography.tracks.length>=3 && time.geography.links.length>=4);
  assert.ok(time.geography.events.length>=28 && time.books[0].routes.length>=5);
  assert.deepEqual(time.books[0].routes[0].stops, time.geography.events.map(e=>e.name));
}

function elevationWater(walk) {
  const { structures, panels } = walk.geography;
  assert.ok(structures.length >= 120);
  assert.deepEqual(walk.land.coast, []);
  assert.equal(panels.y.length,walk.id==="low-town" ? 2 : 1);
  for(const split of panels.y) for (const {points} of structures) {
    assert.ok(points.every(([,y])=>y < split) || points.every(([,y])=>y > split), "keep the gutter clear");
  }
  return structures.filter(s=>s.kind === "water").map(s=>s.points);
}

describe("Low Town · Warden’s errands", () => {
  const [walk,time,alleys] = companion("low-town","low-town","low-town-timeline","low-town-alleys");
  const route = walk.books[0].routes[0], visits = indexed(route.visits);
  const events = indexed(time.geography.events), marks = indexed(alleys.geography.spec);
  const routes = walk.books[0].routes;
  const opening = new Set(routes.slice(0,10).flatMap(r=>r.stops));

  test("The reported canal stays in its own inset beyond both walks", () => {
    const water = elevationWater(walk);
    const east = Math.max(...[...opening].map(name=>walk.places.settlements[name][0]));
    assert.equal(water.length, 1);
    assert.ok(water[0].every(([x,y]) => x > east && y < walk.geography.panels.y[0]));
  });

  test("The docks and Yancey stay ahead of him, with no street across the afternoon", () => {
    checkReading("Low Town",walk,time,alleys);
    assert.deepEqual(route.stops,["Warden’s room","Staggering Earl","Mac’s wall","Food stand","Shortcut"]);
    assert.match(visits["warden/wall"].note, /women’s sightings.*east of the canal/);
    const cuts = walk.passages.filter(p=>p.break && opening.has(p.from) && opening.has(p.to));
    assert.deepEqual(cuts.map(p=>[p.from,p.to,p.directed]), [["Mac’s wall","Food stand",true]]);
    assert.match(cuts[0].break, /31–32/);
    assert.ok(!cuts[0].via && !cuts[0].mode);
    assert.equal(visits["warden/shortcut"].links[0].hash,"#low-town-alleys?item=child");
    assert.match(marks.child.note,/identification open/);
    assert.equal(marks.possible.line,"dashed");
    assert.match(marks.grate.note,/Nothing traces an outlet/);
  });

  test("The next chapter sends two boys out before the agents inspect the door", () => {
    const last=routes[9];
    assert.equal(last.visits[0].id,"alarm/examine");
    assert.equal(last.stops.at(-1),"Abandoned building");
    assert.equal(last.visits.filter(v=>v.place==="Shortcut").length,2);
    assert.match(marks.agents.locator,/Chapter 2 · Crispin/);
    assert.ok(events.grate.order<events.odour.order && events.agents.order<events.music.order);
    assert.ok(events.epidemic.t<events.war.t && events.epidemic.order>events.eye.order);
    assert.ok(events.duke.t<events.list.t && events.list.t<events.master.t && events.charm.t<events.roof.t);
    assert.equal(time.geography.events.at(-1).id,"home");
  });

  test("Later walks distinguish the two squares, dead ends, estates and studies", () => {
    const [squares,scent,traces,dukes,wards]=routes.slice(10);
    assert.deepEqual(squares.stops.slice(1,5),["West quay","Square of Benevolence","Packing crates","Square of Exultation"]);
    assert.match(events.music.note,/Yancey sets off first/);
    assert.deepEqual(scent.stops.slice(-3),["Kiren dead end","Black House","Holding room"]);
    assert.equal(traces.stops.filter(s=>s==="The Box").length,2);
    assert.ok(traces.stops.indexOf("Herm’s Bridge")>traces.stops.indexOf("Meskie’s kitchen"));
    assert.deepEqual(dukes.stops.slice(2,4),["Illador’s drawing room","Midwinter hall"]);
    assert.deepEqual(wards.stops.slice(1,4),["The Crane’s study","Open study door","Wren’s chair"]);
    assert.equal(wards.stops.at(-1),"Back table");
    assert.equal(wards.visits.at(-1).links[0].hash,"#low-town-timeline?event=home");
    for(const {stops,visits} of routes.slice(10)) {
      for(let i=1;i<stops.length;i++){
        const p=walk.passages.find(p=>p.from===stops[i-1] && p.to===stops[i]);
        assert.ok(p,visits[i].id);
        if (p.break) assert.ok(p.directed && !p.via && !p.mode,visits[i].id);
        else assert.ok(p.via.length,visits[i].id);
      }
    }
    for(const [from,to] of [["Illador’s drawing room","Midwinter hall"],["Aerie stairwell","Mac’s rooftop"],
      ["Foot of Mac’s stairs","Bar before dinner"]]) {
      assert.ok(walk.passages.find(p=>p.from===from && p.to===to).break);
    }
  });

  test("The search and district descriptions stop at their insets", () => {
    const extra=walk.books[0].routes.slice(1);
    const search=extra.find(r=>r.visits[0].id==="search/home");
    assert.deepEqual(search.stops,["Outside Tara’s home","Fishermen’s guild","Church of Prachetas","Guards","Door to door","Wells"]);
    assert.ok(!extra.some(r=>r.stops.includes("Mac’s wall") && r.stops.includes("Food stand")));
    assert.ok(events.sightings.t < events.missing.t && events.sightings.order > events.warning.order);
  });

  test("The question at breakfast brings back a disappearance three days earlier", () => {
    assert.equal(visits["warden/breakfast"].links[0].hash,"#low-town-timeline?event=missing");
    assert.equal(events.missing.date,"Three days earlier");
    assert.ok(events.question.order < events.missing.order && events.missing.t < events.eggs.t);
    assert.ok(events.promise.t < events.missing.t && events.passes.t < events.child.t);
    assert.equal(events.child.name,"Tara?");
    assert.match(marks.home.locator,/block 14/);
    assert.match(marks.child.locator,/blocks 32–34/);
  });
});

describe("The Soft Touch · A visitor’s return", () => {
  const [walk,time,faces] = companion("low-town","low-town-return","low-town-return-timeline","low-town-return-face");
  const route = walk.books[0].routes[0], visits = indexed(route.visits);
  const events = indexed(time.geography.events), marks = indexed(faces.geography.spec);

  test("The quay and canal stay separate and the walk passes under the high line", () => {
    const water = elevationWater(walk);
    const {Quay:[quay,y], Canal:[canal], "High line":[rail], "Low Town":[alley]} = walk.places.settlements;
    assert.equal(water.length, 2);
    assert.ok(water.some(points=>points.every(([x])=>x < quay)));
    assert.ok(water.some(points=>points.every(([x])=>x > rail && x < alley) &&
      points.some(([x])=>x < canal) && points.some(([x])=>x > canal)));
    assert.ok(route.stops.every(stop=>walk.places.settlements[stop][1] === y));
    assert.ok(walk.geography.structures.some(s=>s.kind === "metal" &&
      s.points.every(([,v])=>v < y) && s.points.some(([x])=>x < rail) && s.points.some(([x])=>x > rail)));
  });

  test("The estimate belongs under the high line and the correction belongs at the tower", () => {
    checkReading("The Soft Touch",walk,time,faces);
    assert.deepEqual(route.stops,["Quay","High line","Canal","Low Town","Fishmonger","Tower courtyard"]);
    assert.match(visits["girl/rail"].note,/away about fifteen years/);
    assert.match(walk.books[0].limits,/Only Adrian Collins’s introduction/);
    for (const visit of route.visits.slice(0,-1)) assert.doesNotMatch(visit.note,/Wren|Crane/);
    assert.equal(visits["girl/court"].links[0].hash,"#low-town-return-face?item=crane");
    assert.match(marks.crane.locator,/touching the tower/);
    assert.deepEqual([marks.order.from,marks.order.to],["crane","name"]);
    assert.match(marks.name.note,/answer to one of McCourt’s men/);
  });

  test("The older books provide context without extending the Day 1 clock", () => {
    for (const r of time.books[0].routes) for (const v of r.visits)
      assert.match(v.locator,/^Day 1 ¶/);
    assert.equal(time.geography.events.at(-1).id,"guard");
    assert.ok(time.books[0].sources.some(s=>s.includes("Wren on the roof")));
  });

  test("The inset separates the rival parties from the walk to the tower", () => {
    const routes=walk.books[0].routes;
    const eyal=routes.find(r=>r.visits[0].id==="eyal/entry");
    const y=walk.geography.panels.y[0];
    assert.equal(eyal.stops.at(-1),eyal.stops[0]);
    assert.ok(eyal.stops.every(s=>walk.places.settlements[s][1]>y));
    assert.ok(events.root.order<events.three.order && events.cane.order<events.arm.order);
    assert.ok(events.arm.order<events.whistles.order && events.whistles.order<events.kneel.order);
  });

  test("His lost smile precedes the introduction and the first frown follows the fight", () => {
    assert.equal(visits["girl/court"].links[1].hash,"#low-town-return-timeline?event=ring");
    const sequence = ["touch","ring","name","three","clash","kneel","frown"].map(k=>events[k].t);
    assert.deepEqual(sequence,sequence.toSorted((a,b)=>a-b));
    assert.match(events.ring.note,/surrounded them/);
    assert.match(events.seen.note,/exact moment is open/);
    assert.match(marks.frown.note,/well before/);
  });
});

const { loadReader, checkRoute } = require("./reader-route");

function checkSample(title, rooms, time, board, kin) {
  checkReading(title,rooms,time,board);
  checkTours(kin);
  assert.ok(kin.books[0].routes.length>=4);
  elevationWater(rooms);
  const g = kin.geography;
  assert.equal(kin.title, title);
  const common=title==="Tomorrow, the Killing" ? 7 : 8;
  assert.deepEqual(g.sources.slice(0,common),board.geography.sources.slice(0,common));
  assert.deepEqual(lintCanon({worlds:[rooms,time,board,kin],chapters:{},comparisons:{atlases:[]},tours:{tours:[]}}), []);
  for (const row of [...g.nodes,...g.vignettes]) {
    const march=title==="Tomorrow, the Killing" && ["pretories","wren"].includes(row.id);
    checkSources(g.sources,row.refs,march);
    if(march) assert.match(row.locator,/^Chapter 45 ·/);
    else if(title==="She Who Waits" && row.id==="adolphus") assert.match(row.locator,/^Chapter 4 ¶/);
    else assert.match(row.locator,/^Chapter [123] ¶/);
    assert.ok(row.note);
  }
  for (const tie of g.edges) {
    if (tie.from==="pretories") assert.match(tie.note,/^The square before the speeches ·/);
    else if (["pretories","wren"].includes(tie.to) && title==="Tomorrow, the Killing")
      assert.match(tie.note,/^Chapter 45 ·/);
    else if(tie.from==="wren" && tie.to==="adolphus") assert.match(tie.note,/^Tomorrow, the Killing, chapter 45 ·/);
    else if(title==="She Who Waits" && tie.from==="adolphus") assert.match(tie.note,/^Chapter 4 ¶/);
    else assert.match(tie.note,/^Chapter [123] ¶/);
  }
  const gaps = rooms.passages.filter(p=>p.break);
  assert.equal(gaps.length,1);
  assert.ok(gaps[0].directed && !gaps[0].via && !gaps[0].mode);
  return [gaps[0].from,gaps[0].to];
}

describe("Tomorrow, the Killing · Edwin’s request", () => {
  const [board,rooms,time,kin] = companion("low-town","low-town-locket","low-town-locket-study",
    "low-town-locket-timeline","low-town-locket-kin");
  const marks = indexed(board.geography.spec), events = indexed(time.geography.events);
  const visits = indexed(rooms.books[0].routes[0].visits);

  test("The locket comes back after a refusal and a limited offer", () => {
    assert.deepEqual(checkSample("Tomorrow, the Killing",rooms,time,board,kin),["Gilded door","Staggering Earl"]);
    assert.equal(marks.guess.line,"dashed");
    assert.match(marks.listen.note,/no promise/);
    assert.deepEqual([marks.answer.from,marks.answer.to],["listen","hand"]);
    assert.ok(events.row.t < events.gone.t && events.row.order > events.gone.order);
    assert.ok(events.refusal.t < events.offer.t && events.offer.t < events.murder.t);
    checkRoute(loadReader(),board,visits["offer/handle"].links[0].hash,"listen");
    checkRoute(loadReader(),time,visits["offer/handle"].links[1].hash,"row");
  });

  test("The rout comes last in the sample and before the pension in story time", () => {
    assert.ok(events.pension.order<events.training.order && events.retreat.t<events.found.t);
    assert.ok(events.hex.t<events.alone.t && events.alone.t<events.retreat.t);
    assert.deepEqual(kin.geography.unions.map(u=>u.partners),[["adolphus","adeline"]]);
    assert.ok(kin.geography.edges.some(e=>e.from==="hroudland" && e.to==="roussel" && e.label==="Restrains"));
  });

  test("Later accounts qualify the general’s first account and the veterans’ succession", () => {
    assert.match(marks.stay.locator,/^Chapter 6 ·/);
    assert.ok(events.justice.order>events.offer.order && events.cafe.t<events.heat.t);
    assert.equal(kin.geography.edges.find(e=>e.to==="pretories").from,"roland");
    assert.equal(kin.geography.edges.find(e=>e.to==="wren").kind,"bond");
    assert.ok(events.confess.order<events.standard.order && events.steel.order>events.standard.order);
    assert.equal(time.geography.events.at(-1).id,"harbour");
  });

  test("Two Rhaines share a name and only Edwin is shown as Roland’s parent", () => {
    const { edges,nodes } = kin.geography;
    assert.equal(indexed(nodes).mother.name,"Rhaine");
    assert.deepEqual(edges.filter(e=>e.kind==="parent").map(e=>[e.from,e.to]),
      [["mother","daughter"],["edwin","daughter"],["edwin","roland"]]);
    assert.equal(edges.find(e=>e.from==="roland" && e.to==="adolphus").kind,"bond");
    assert.match(events.pension.note,/proposed tax/);
    checkRoute(loadReader(),kin,"#low-town-locket-kin?node=roland","roland");
  });
});

describe("She Who Waits · Two red disks", () => {
  const [board,rooms,time,kin] = companion("low-town","low-town-tin","low-town-tin-rooms",
    "low-town-tin-timeline","low-town-tin-kin");
  const marks = indexed(board.geography.spec), events = indexed(time.geography.events);
  const visits = indexed(rooms.books[0].routes[0].visits);

  test("The Professor can name the drug but gives only hearsay about sellers", () => {
    assert.deepEqual(checkSample("She Who Waits",rooms,time,board,kin),["Bedroom","Canal"]);
    assert.equal(marks.rumour.line,"dashed");
    assert.match(marks.unknown.note,/cannot identify the supplier/);
    assert.match(marks.price.note,/one argent/);
    assert.match(marks.coins.note,/another/);
    assert.ok(events.tin.t < events.lesson.t && events.lesson.t < events.catch.t);
    assert.ok(events.coins.t < events.satchel.t && events.satchel.t < events.purse.t);
    checkRoute(loadReader(),board,visits["tin/professor"].links[0].hash,"unknown");
    checkRoute(loadReader(),time,visits["tin/professor"].links[1].hash,"plague");
  });

  test("The rounds visit Mazzie before the Professor and the return to Adolphus", () => {
    assert.deepEqual(kin.geography.unions.map(u=>u.partners),[["gertrude","reinhardt"]]);
    assert.ok(events.purser.t<events.lesson.t && events.decline.t<events.canal.t);
    assert.ok(events.purse.t<events.return.t && events.return.t<events.trenches.t);
    assert.match(events.trenches.locator,/^Chapter 4 ¶/);
    assert.ok(kin.geography.edges.some(e=>e.from==="professor" && e.to==="warden" && e.kind==="bond"));
  });

  test("The two argents, the earlier guardianship and the limits of the sample", () => {
    assert.match(marks["first-coin"].note,/alone would pay for a dose/);
    assert.match(marks["second-coin"].note,/doubles/);
    assert.match(marks.trick.locator,/^Chapter 3 ¶/);
    assert.ok(kin.geography.edges.some(e=>e.from==="wren" && e.to==="adolphus" && e.kind==="bond"));
    assert.equal(time.geography.events.at(-1).id,"trenches");
    for (const r of time.books[0].routes) assert.equal(r.stops.length,r.visits.length);
  });

  test("Family, guardianship and teaching remain distinct", () => {
    const { edges } = kin.geography;
    assert.deepEqual(edges.filter(e=>e.kind==="parent").map(e=>e.to),["sarah","sarah","warden"]);
    assert.deepEqual(edges.filter(e=>e.to==="wren").map(e=>[e.kind,e.label]),
      [["bond","Guardian"],["bond","Teaches"]]);
    checkRoute(loadReader(),kin,"#low-town-tin-kin?node=wren","wren");
  });
});
