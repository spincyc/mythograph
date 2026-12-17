const {test,describe} = require("node:test");
const assert = require("node:assert/strict");
const companion = require("./companion");
const {lintCanon} = require("../tools/lint-canon");
const {plateLimit, renderThumbSVG} = require("../tools/build");

const byId = rows => Object.fromEntries(rows.filter(r=>r.id).map(r=>[r.id,r]));
const arrows = (world,id) => world.geography.spec.filter(m=>m.to===id).map(m=>m.from);
function check(worlds, titles) {
  test("Citations and targets stay with the right volumes", () => {
    assert.deepEqual(lintCanon({worlds,chapters:{},comparisons:{atlases:[]},tours:{tours:[]}}),[]);
    for (const w of worlds) {
      assert.ok(Buffer.byteLength(renderThumbSVG(w)) < plateLimit(w),w.id);
      assert.deepEqual(w.books.map(b=>b.title), titles);
      const g=w.geography;
      if(g.chart==="stars") continue;
      if (g.chart==="timeline") {
        for (const b of w.books) {
          const episodes=g.events.filter(e=>e.books[0]===b.title);
          const visits=b.routes.flatMap(r=>r.visits);
          assert.deepEqual(visits.map(t=>t.place),episodes.map(e=>e.name));
          for (const [i,t] of visits.entries()) {
            const e=episodes[i];
            assert.equal(t.locator,e.locator);
            assert.deepEqual(t.refs.map(n=>b.sources[n]), e.refs.map(n=>g.sources[n]));
            assert.ok(t.note && t.note!==e.note,t.id);
          }
          assert.ok(b.routes.every(r=>r.stops.length>=3));
          assert.equal(new Set(visits.map(t=>t.id)).size,visits.length);
        }
      }
      const marks = g.events ?? g.spec.filter(m=>m.note);
      for (const m of [...marks,...(g.links || [])]) {
        const book = w.books.find(b=>b.title===m.books[0]);
        assert.equal(m.books.length,1);
        assert.ok(m.locator && m.refs.length && m.note);
        assert.ok(m.refs.every(i=>book.sources.includes(g.sources[i])), m.name || m.label);
      }
      for (const title of titles) assert.ok(marks.some(m=>m.books[0]===title),title);
    }
  });
}

describe("The Culture · Fellow travellers", () => {
  const views=companion("culture","culture","culture-companions","culture-timeline");
  const [sky,partners,time]=views;
  check(views,["Consider Phlebas","The Player of Games"]);
  test("One Mind survives the hull and two evacuees need Balveda",()=>{
    const [mind,horza]=sky.books[0].routes;
    assert.equal(mind.stops.at(-1),"Schar’s World");
    assert.equal(horza.stops.at(-1),mind.stops.at(-1));
    assert.equal(horza.visits.at(-1).links[0].hash,"#culture-companions?item=rescue");
    assert.deepEqual(arrows(partners,"rescue"),["escape","orders"]);
    const gap=sky.passages.find(p=>p.break);
    assert.deepEqual([gap.from,gap.to,gap.mode,gap.via],["Clear Air Turbulence","Vavatch",undefined,undefined]);
    const e=byId(time.geography.events);
    assert.ok(e.build.t<e.burst.t && e.burst.t<e.escape.t && e.escape.t<e.rescue.t);
    assert.ok(e.rescue.t<e.kit.t && e.kit.t<e.repair.t && e.repair.t<e.foug.t);
    assert.match(e.rescue.note,/damaged Mind and an unconscious Horza/);
  });
  test("Gurgeh’s terms and his escort point to the teller, leaving him the last game",()=>{
    const route=sky.books[1].routes[0];
    assert.deepEqual(route.stops,["Chiark","Eä","Echronedal","Chiark"]);
    assert.equal(route.visits.at(-1).links[0].hash,"#culture-companions?item=teller");
    assert.deepEqual(arrows(partners,"teller"),["bargain","flere"]);
    assert.deepEqual(arrows(partners,"final"),[]);
    const e=byId(time.geography.events);
    assert.ok(e.final.t<e.shot.t && e.shot.t<e.field.t && e.field.t<e.ash.t && e.ash.t<e.teller.t);
    assert.match(byId(partners.geography.spec).teller.note,/blackmail or a test/);
  });
});

describe("The Culture · Borrowed names",()=>{
  const views=companion("culture","culture-names","culture-names-timeline");
  const [names,time]=views, e=byId(time.geography.events), m=byId(names.geography.spec);
  check(views,["Use of Weapons","Inversions"]);
  test("Cullis names the young man before the meeting with Livueta",()=>{
    assert.equal(m.balcony.title,"Unnamed");
    assert.equal(m.cullis.title,"Zakalwe");
    assert.match(e.cullis.locator,/Prologue/);
    assert.ok(e.balcony.t<e.cullis.t && e.cullis.t<e.refusal.t);
    assert.ok(e.refusal.t<e.cullisagain.t && e.cullisagain.t<e.escoerea.t);
    assert.equal(m.refusal.title,"Elethiomel");
    assert.deepEqual(arrows(names,"refusal"),["cullis","chair"]);
  });
  test("Oelph cannot see the pages and both readings remain open",()=>{
    assert.ok(e.call.t<e.candle.t && e.candle.t<e.lock.t);
    assert.match(m.lock.note,/out of sight/);
    assert.ok(e.vosill.t<e.perrund.t && e.perrund.t<e.cabin.t && e.cabin.t<e.versions.t);
    for (const k of ["cousin","vosill"]) {
      assert.equal(e[k].certainty,"disputed");
      assert.equal(m["dewar-"+k].line,"dotted");
      assert.equal(m["dewar-"+k].arrow,"none");
    }
  });
});

describe("The Culture · Ships in conversation",()=>{
  const views=companion("culture","culture-signals","culture-signals-timeline");
  const [ships,time]=views, e=byId(time.geography.events), m=byId(ships.geography.spec);
  check(views,["Excession","The Hydrogen Sonata"]);
  test("The envelope adds no sixth signal and both answers contest the fifth",()=>{
    const inner=time.geography.events.filter(s=>s.locator.startsWith("n428855/1446"));
    assert.deepEqual(inner.map(s=>s.id),["broadcast","short","anomaly","peril","clear"]);
    assert.ok(e.file.t<inner[0].t);
    assert.ok(e.clear.t<e.unlock.t && e.unlock.t<e.sixth.t && e.sixth.t<e.offer.t && e.offer.t<e.endname.t);
    assert.equal(ships.geography.spec.filter(s=>s.text==="Fate Amenable To Change").length,3);
    assert.equal(ships.geography.spec.filter(s=>s.text==="Ethics Gradient").length,3);
    assert.match(m.clear.note,/Scapsile Vault Craft/);
    for(const k of ["lie","subverted"]) {
      assert.equal(e[k].certainty,"disputed");
      assert.deepEqual(arrows(ships,k),["clear"]);
    }
  });
  test("Ablate’s history interrupts the meeting and only the scan suggests a confession",()=>{
    assert.ok(e.meeting.t<e.planet.t && e.planet.t<e.hail.t);
    assert.match(e.planet.note,/Two millennia/);
    assert.ok(e.shield.t<e.scan.t && e.scan.t<e.confession.t && e.confession.t<e.loss.t);
    assert.ok(e.search.t<e.experiment.t && e.experiment.t<e.crossing.t && e.crossing.t<e.sonata.t && e.sonata.t<e.hum.t);
    assert.equal(e.confession.certainty,"inferred");
    assert.deepEqual(arrows(ships,"confession"),["scan"]);
  });
});

describe("The Culture · Watching and listening",()=>{
  const views=companion("culture","culture-senses","culture-senses-timeline");
  const [senses,time]=views, e=byId(time.geography.events), m=byId(senses.geography.spec);
  check(views,["Look to Windward","Matter","Surface Detail"]);
  test("The footsteps, imagined answer and actual call aboard Soliton are separate",()=>{
    assert.ok(e.morning.t<e.prints.t && e.prints.t<e.imagined.t && e.imagined.t<e.ring.t);
    assert.ok(e.ring.t<e.war.t && e.war.t<e.concert.t && e.concert.t<e.mate.t && e.mate.t<e.pensions.t);
    assert.equal(e.imagined.certainty,"inferred");
    assert.match(m.ring.note,/nose ring/);
    assert.doesNotMatch(m.ring.note,/tracks/);
  });
  test("Xuss takes over the watch before the accounts of the two brothers",()=>{
    assert.ok(e.display.t<e.road.t && e.road.t<e.sleep.t && e.sleep.t<e.flee.t);
    assert.equal(m.sleep.title,"Turminder Xuss");
    assert.ok(e.towards.t<e.railcar.t && e.railcar.t<e.stone.t && e.stone.t<e.reactor.t && e.reactor.t<e.lease.t);
    assert.match(e.towards.note,/arrival remains unmarked/);
  });
  test("Lededje hears Jasken before Veppers and sees both later",()=>{
    assert.equal(e.first.name,"Jasken");
    assert.equal(e.second.name,"Veppers");
    assert.ok(e.first.t<e.second.t && e.second.t<e.gantry.t);
    assert.ok(e.home.t<e.substrate.t && e.substrate.t<e.wires.t && e.wires.t<e.transfer.t && e.transfer.t<e.table.t);
    assert.match(m.gantry.note,/below and to her left/);
    assert.match(m.lace.note,/first body stays behind/);
  });
});

describe("The Culture · Linter’s choice",()=>{
  const views=companion("culture","culture-earth","culture-earth-timeline");
  const [earth,time]=views, m=byId(earth.geography.spec), e=byId(time.geography.events);
  check(views,["The State of the Art"]);
  test("The eleven quoted passages retain their order within the title novella",()=>{
    const passages=time.geography.events;
    assert.deepEqual(passages.filter(ev=>ev.locator.startsWith("Title novella · p")).map(ev=>ev.id),[
      "memorial","stay","warning","intervene","change","necessity","freedom","hope","hand","grip","suffering"
    ]);
    assert.ok(passages.every(ev=>/^Title novella · (?:pp?\. |§)\d/.test(ev.locator)));
    assert.equal(e.glands.locator,"Title novella · §4.3 · Drug glands and immunity");
    assert.ok(passages.every(ev=>!ev.locator.match(/§.*§/)));
    assert.deepEqual(passages.map(ev=>ev.id),[
      "petrain","reconstruct","arrival","archive","museums","west","contact","pause","detour","match",
      "volvo","river","memorial","grille","television","stay","risk","warning","india","intervene",
      "wall","elbe","pool","rumour","oslo","pen","change","glands","clock","necessity","hangar",
      "freedom","captain","combat","frankfurt","control","police","sample","destroy","adjective",
      "finalcall","standby","church","hope","corner","hand","knife","brooch","grip","summon","tagm",
      "leave","sunlight","suffering","flake","translator"
    ]);
    assert.match(time.geography.chronology.uncertainty,/no measured duration/);
    assert.match(e.intervene.note,/wants the Culture to intervene/);
    assert.match(e.freedom.note,/helping Linter change/);
    assert.match(m.earth.note,/control planet/);
    assert.ok(!e.earth && !e.reading);
  });
  test("Sma reports a hand and a voice, Norman proposes a refusal",()=>{
    assert.equal(m.hand.mark,"shape");
    assert.equal(m.hand.note,e.hand.note);
    assert.match(m.hand.note,/cannot make out his words/);
    assert.match(m.hand.locator,/p\. 196 · Norman, p\. 142/);
    assert.match(earth.geography.sources[m.hand.refs[0]],/#page=142$/);
    assert.deepEqual(arrows(earth,"reading"),["unheard"]);
    assert.equal(m["unheard-reading"].line,"dotted");
    assert.equal(m["unheard-reading"].arrow,"none");
    assert.match(m.reading.note,/Norman suggests/);
    const {loadReader,checkRoute}=require("./reader-route");
    const reader=loadReader();
    checkRoute(reader,earth,"#culture-earth?item=hand","hand");
    checkRoute(reader,earth,"#culture-earth?item=unheard-reading","unheard-reading");
    checkRoute(reader,time,"#culture-earth-timeline?event=hand","hand");
  });
});
