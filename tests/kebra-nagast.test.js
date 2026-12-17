const { test } = require("node:test");
const assert = require("node:assert/strict");
const { loadReader, checkRoute } = require("./reader-route");
const [board, land, timeline] = require("./companion")(
  "kebra-nagast", "kebra-nagast", "kebra-nagast-land", "kebra-nagast-timeline",
);
const indexed = rows => Object.fromEntries(rows.filter(r=>r.id).map(r=>[r.id,r]));
const marks = indexed(board.geography.spec);
const events = indexed(timeline.geography.events);
const routes = land.books[0].routes;
const visits = indexed(routes.flatMap(r => r.visits));

test("Zadok lifts only the outer covering and returns to find boards", () => {
  const links = board.geography.spec.filter(m => m.mark === "link");
  assert.deepEqual(links.filter(l=>l.arrow==="end").map(l=>[l.from,l.to]), [["outer","gift"]]);
  assert.deepEqual(links.filter(l=>l.from==="zadok").map(l=>l.to), ["boards","outer"]);
  assert.equal(marks.recall.onFocus,"zadok");
  assert.match(marks.outer.note,/three layers.*outermost/);
  assert.deepEqual([marks.outer,marks.second,marks.third,marks.boards].map(m=>m.fill),
    ["red","gold","teal","paper"]);
  assert.equal(marks.disclosure.from,"hidden");
  assert.equal(marks.disclosure.to,"camp");
  const order = ["transfer","order","gift","camp","inspection"].map(id=>events[id]);
  assert.deepEqual(order.map(e=>e.locator), ["Ch. 48","Ch. 51","Ch. 52","Ch. 53","Ch. 56"]);
  assert.ok(order.every((e,i)=>i===0 || order[i-1].t < e.t));
  assert.match(events.transfer.note,/seven days and nights/);
  assert.match(events.camp.note,/grandfather David/);
  assert.ok(events.anoint.t < events.gift.t && events.inspection.t < events.throne.t);
});

test("The road through Gâzâ and the envoy’s report open distinct passages", () => {
  assert.deepEqual(routes.map(r=>r.stops), [
    ["Gâzâ","Jerusalem","Gâzâ"],["Jerusalem","Gâzâ"],["Alexandria","Kâhĕrâ"],
  ]);
  assert.match(visits["king/witnesses"].note,/saw nothing/);
  assert.match(visits["envoy/encounter"].note,/priests/);
  assert.equal(visits["king/discovery"].links[0].hash,"#kebra-nagast?item=zadok");
  assert.equal(visits["son/halt"].links[0].hash,"#kebra-nagast?item=camp");
  const reader = loadReader();
  for (const visit of Object.values(visits)) {
    for (const {hash} of visit.links) {
      const { params } = reader.parseHashRoute(hash);
      checkRoute(reader, params.item ? board : timeline, hash, params.item ?? params.event);
    }
  }
});

test("The resumed account gives a day from Jerusalem to Waḳêrôm", () => {
  assert.equal(timeline.geography.scale.unit,"scene");
  assert.match(events.border.note,/Gâzâ.*one day.*thirteen days/);
  assert.match(events.resume.note,/single day from Jerusalem to Waḳêrôm/);
  assert.equal(timeline.geography.scale.segments.find(s=>s.id===events.return.segment).breakAfter,true);
  assert.deepEqual(timeline.geography.events.filter(e=>e.locator==="Ch. 84").map(e=>e.id),
    ["resume","messengers","road","city","masas","bur","capital"]);
  assert.match(events.messengers.note,/Messengers take ship/);
  assert.match(events.city.note,/need not mean two visits/);
  assert.match(timeline.geography.chronology.travel,/cannot be added/);
});

test("Chapter numbers resolve to Budge’s chapter URLs in each view", () => {
  const verify = (row,sources) => {
    const urls = row.refs.map(i => sources[i]);
    for (const n of row.locator.match(/\d+/g)) {
      const file = "kn" + String(Number(n)+8).padStart(3,"0") + ".htm";
      assert.ok(urls.includes("https://sacred.plzhalp.us/afr/kn/"+file),row.locator);
    }
  };
  for (const mark of Object.values(marks)) verify(mark,board.geography.sources);
  for (const visit of Object.values(visits)) verify(visit,land.books[0].sources);
  for (const row of [...timeline.geography.events,...timeline.geography.links]) {
    assert.deepEqual(row.books, ["Kebra Nagast"]);
    verify(row,timeline.geography.sources);
  }
});
