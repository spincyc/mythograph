const { test } = require("node:test");
const assert = require("node:assert/strict");
const { contains } = require("../atlas/render/base");
const { lintCanon } = require("../tools/lint-canon");
const { model:{runes}, sources:{edition} } = require("../research/expansion-v7/kalevala.json");
const [sea, time, kin, lid] = require("./companion")(
  "kalevala", "kalevala", "kalevala-timeline", "kalevala-kin", "kalevala-lid",
);
const byId = rows => Object.fromEntries(rows.filter(r=>r.id).map(r=>[r.id,r]));
const events = byId(time.geography.events);
const marks = byId(lid.geography.spec);
const routes = sea.books[0].routes;
const visits = byId(routes.flatMap(r=>r.visits));

test("Pohya’s river meets the northern shore while the smith’s cataract stays unplaced", () => {
  const { coast, rivers, ridges, hills } = sea.land;
  const at = name => sea.places.settlements[name].slice(0, 2);
  const north = coast.find(p => contains(p, ...at("Pohya")));
  const south = coast.find(p => contains(p, ...at("The singer’s fir")));
  assert.ok(north && south && north !== south);
  const west = coast.find(p => contains(p, ...at("Aino’s home")));
  const island = coast.find(p => contains(p, ...at("Ahti’s island")));
  assert.equal(new Set([north,south,west,island]).size,4);
  assert.equal(rivers.length,2);
  for (const [i,bank] of [north,west].entries()) {
    const [mouthX,mouthY] = rivers[i].at(-1);
    assert.ok(rivers[i].slice(0,-1).every(p=>contains(bank,...p)));
    assert.ok(bank.some(([x,y])=>x===mouthX && y===mouthY));
  }
  assert.deepEqual(rivers[0].at(-1),at("River mouth"));
  assert.match(visits["rescue/bay"].note,/Youkola’s river/);
  assert.equal(ridges.length,4);
  assert.ok(ridges.slice(0,3).flat().every(p=>contains(north,...p)));
  assert.ok(ridges.at(-1).every(p=>contains(island,...p)));
  assert.ok(hills.some(line => line.every(p => contains(south, ...p))));
  assert.match(sea.geography.note, /river mouth in XLIX.*cataract in XXXIX.*unplaced/);
  assert.ok(!coast.some(p => contains(p, ...at("Wainola"))), "the western farewell starts afloat");
});

test("The lid sinks, floats ashore in pieces and goes north with Louhi", () => {
  const arms = lid.geography.spec.filter(m=>m.from==="lid");
  assert.deepEqual(arms.map(m=>m.to), ["deep","drift","north"]);
  assert.equal(new Set(arms.map(m=>m.weight)).size, 1);
  assert.ok(arms.every(m=>m.arrow==="none"));
  assert.match(marks.deep.note,/drops the coloured lid/);
  assert.match(marks.drift.note,/pieces of the lid/);
  assert.match(marks.north.note,/lid to Pohya.*handle at sea/);
  assert.match(marks.lid.note,/No passage specifies how much/);
  assert.equal(visits["louhi/north"].links[0].hash,"#kalevala-lid?item=north");
  assert.equal(marks.north.locator,"Rune XLIII · L22220–22228");
  assert.deepEqual(sea.passages.filter(p=>p.from==="Alue waters").map(p=>p.to),["Wainola shore","Pohya"]);
  assert.equal(sea.passages.find(p=>p.from==="Alue waters" && p.to==="Pohya").mode,undefined);
  assert.equal(visits["drift/shore"].links[0].hash,"#kalevala-lid?item=drift");
  assert.match(marks.shore.note,/harvest is still a hope/);
  assert.match(marks.tidings.note,/hears that Wainola prospers/);
  assert.match(marks.tidings.locator,/Rune XLV · L22605–22616/);
  assert.ok(events.recover.t<events.disease.t && events.disease.t<events.future.t);
});

test("The narrator and smith differ on the second root and the singer only forecasts a return", () => {
  assert.match(events.lock.note,/seabed/);
  assert.match(events.project.note,/waterfall/);
  assert.ok(events.open.t<events.lift.t && events.lift.t<events.break.t);
  assert.match(events.lift.note,/ploughs/);
  assert.deepEqual(time.geography.links.filter(l=>l.from==="break").map(l=>l.to),["drift","north"]);
  assert.ok(events.recover.t<events.future.t && events.future.t<events.sail.t);
  assert.match(events.future.note,/will need him/);
  assert.deepEqual(routes.at(-1).stops,["Wainola","Far horizon"]);
  assert.equal(visits["singer/home"].links[0].hash,"#kalevala-lid?item=future");
});

test("The first bargain gives the daughter a choice and makes no marriage", () => {
  const {nodes,edges,unions}=kin.geography;
  assert.equal(unions.filter(u=>/Rune (?:VII|X) ·/.test(u.note)).length,0);
  assert.deepEqual(edges.filter(e=>e.kind==="parent").map(e=>[e.from,e.to]),
    [["ilmatar","singer"],["louhi","daughter"],["louhi","younger"],["ahti-mother","ahti"],["birth","kullervo"]]);
  const answer=edges.find(e=>e.from==="daughter" && e.to==="smith" && e.kind==="bond");
  assert.match(answer.note,/Rune X .*refuses/);
  const wedding=byId(unions).wedding;
  assert.deepEqual(wedding.partners,["smith","daughter"]);
  assert.match(wedding.note,/Rune XVIII .*Rune XXIV/);
  assert.ok(events.decline.t<events.choice.t && events.choice.t<events.marriage.t);
  assert.ok(!unions.some(u=>u.partners.includes("younger") || u.partners.includes("aino")));
  assert.match(byId(nodes).daughter.note,/freedom.*harvest/);
  assert.match(byId(nodes).smith.note,/refuses/);
});

test("Kullervo’s mother has two accounts, and the singer and Louhi return by separate routes", () => {
  const {nodes,edges,unions}=kin.geography;
  assert.match(byId(nodes).birth.locator,/Rune XXXI ·/);
  assert.match(byId(nodes).returned.locator,/Rune XXXIV ·/);
  assert.ok(edges.some(e=>e.from==="birth" && e.to==="returned" && e.kind==="identity" && e.certainty==="disputed"));
  assert.deepEqual(byId(unions).reunion.children,["kullervo","lost","brother","other"]);
  const homeward=sea.passages.filter(p=>p.from==="Island of light" && p.to==="Home smithy");
  assert.equal(homeward.length,2);
  assert.ok(homeward.find(p=>p.names.includes("The singer seeks the lights")).break);
  assert.equal(homeward.find(p=>p.names.includes("Louhi at the smith’s window")).mode,"air");
});

test("Every rune is present in reading order and every route step has a passage", () => {
  const timeline=time.geography.events;
  assert.deepEqual([...new Set(timeline.map(e=>e.date))],runes.map(r=>r.rune));
  const starts=timeline.map(e=>Number(e.locator.match(/· L(\d+)/)[1]));
  assert.deepEqual(starts,[...starts].sort((a,b)=>a-b));
  for (const route of routes) {
    for (const [i,to] of route.stops.slice(1).entries()) {
      const from=route.stops[i];
      const steps=sea.passages.filter(p=>{
        const connects=(p.from===from && p.to===to) || (!p.directed && p.from===to && p.to===from);
        return connects && (!p.names || p.names.includes(route.name));
      });
      assert.equal(steps.length,1,route.name+" from "+from+" to "+to);
    }
  }
});

test("Kalevala’s named scenes and links point into Crawford’s edition", () => {
  const worlds = [sea,time,kin,lid];
  assert.deepEqual(lintCanon({worlds,chapters:{},comparisons:{atlases:[]},tours:{tours:[]}}),[]);
  for (const w of worlds) {
    const {sources,nodes,vignettes,events,links,spec}=w.geography;
    assert.equal(sources[0],edition.url);
    assert.deepEqual(w.books[0].sources,sources);
    const visits=w.books[0].routes.flatMap(r=>r.visits || []);
    for (const entry of [nodes,vignettes,events,links,spec?.filter(m=>m.id),visits].filter(Boolean).flat()) {
      assert.equal(entry.refs[0],0);
      assert.ok(entry.refs.length>1);
      assert.match(entry.locator,/^Rune [IVXL]+ · L\d+–\d+/);
      const expected=new Set([0]);
      for (const part of entry.locator.split(/ · (?=Rune )/)) {
        const [,id]=part.match(/^Rune ([IVXL]+) ·/);
        const rune=runes.find(r=>r.rune===id);
        for (const [,a,b] of part.matchAll(/L(\d+)–(\d+)/g)) {
          assert.ok(rune.first<=Number(a) && Number(a)<Number(b) && Number(b)<=rune.last,entry.locator);
        }
        const index=sources.findIndex(s=>{
          const range=s.match(/Crawford \(1888\), Runes? ([IVXL]+)(?:–([IVXL]+))?,/);
          if (!range) return false;
          const [,start,end=start]=range;
          return rune.first>=runes.find(r=>r.rune===start).first && rune.last<=runes.find(r=>r.rune===end).last;
        });
        assert.ok(index>0,entry.locator);
        expected.add(index);
      }
      assert.deepEqual(entry.refs,[...expected]);
    }
  }
  for (const entry of [...Object.values(events),...time.geography.links,...Object.values(marks)])
    assert.deepEqual(entry.books,["Kalevala"]);
});
