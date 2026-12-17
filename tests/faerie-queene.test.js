const assert = require("node:assert/strict");
const { test } = require("node:test");
const [house, time, kin, endings] = require("./companion")("faerie-queene",
  "faerie-queene", "faerie-queene-timeline", "faerie-queene-kin", "faerie-queene-endings");

const routes = house.books[0].routes;
const events = new Map(time.geography.events.map(e => [e.id, e]));
const board = endings.geography.spec;
const mark = id => board.find(m => m.id === id);

test("the masque returns through the wicket before Britomart can follow", () => {
  const [knight, scudamour, company] = routes;
  assert.deepEqual(scudamour.stops, ["Porch", "Fire"]);
  assert.deepEqual(company.stops, ["Inner room", "The masque", "Inner room"]);
  const index = knight.visits.findIndex(v => v.id === "knight/locked");
  assert.deepEqual(knight.stops.slice(index, index + 4), ["Iron wicket", "The watch", "Brass door", "Pillar"]);
  assert.equal(knight.visits[index].links[0].hash, "#faerie-queene-timeline?event=locked");
  assert.ok(events.get("withdraw").t < events.get("locked").t);
  assert.ok(events.get("locked").t < events.get("brass").t);
  assert.match(events.get("brass").note, /uncertain/);
  assert.match(house.passages.find(p => p.from === "Iron wicket").break, /Day passes/);
  assert.match(house.passages.find(p => p.from === "Pillar").break, /disappear/);
});

test("the embrace closes the earlier reading and never leads into Book IV", () => {
  const [early, revised] = routes.slice(-2);
  assert.equal(early.stops[0], revised.stops[0]);
  assert.deepEqual(early.visits.at(-1).links.map(l => l.hash), ["#faerie-queene-endings?item=embrace"]);
  assert.ok(early.visits.every(v => v.refs.every(i => house.books[0].sources[i].includes("wikisource"))));
  assert.match(mark("embrace").locator, /590–591/);
  assert.match(endings.geography.sources[mark("embrace").refs[0]], /pageindex_590/);
  const next = id => board.filter(m => m.from === id).map(m => m.to);
  assert.deepEqual(next("return"), ["embrace", "absence"]);
  assert.deepEqual(next("embrace"), ["envy"]);
  assert.deepEqual(next("envy"), []);
  assert.deepEqual(next("absence"), ["wedding"]);
  assert.equal(events.has("embrace"), false);
});

test("each loss is explained after its consequences", () => {
  for (const [event, consequence] of [["wedding", "absence"], ["forest", "search"]]) {
    assert.ok(events.get(event).t < events.get(consequence).t);
    assert.ok(events.get(event).order > events.get(consequence).order);
    assert.ok(time.geography.links.some(l => l.from === consequence && l.to === event && l.kind === "retrograde"));
  }
  assert.ok(events.get("wedding").t < events.get("report").t);
  assert.ok(events.get("forest").t > events.get("absence").t);
});

test("the nymph and Psyche foster the twins born to Chrysogonee", () => {
  const children = (id, kind) => kin.geography.edges.filter(e => e.from === id && e.kind === kind).map(e => e.to);
  assert.deepEqual(children("chrysogonee", "parent"), ["belphoebe", "amoret"]);
  assert.deepEqual(children("nymph", "foster"), ["belphoebe"]);
  assert.deepEqual(children("psyche", "foster"), ["amoret"]);
  assert.deepEqual(kin.geography.unions.find(u => u.partners.includes("psyche")).children, ["pleasure"]);
  const amoret = kin.geography.nodes.find(n => n.id === "amoret");
  assert.deepEqual(amoret.eraOrders.map(i => kin.geography.dynamic.eras[i].id), ["birth", "care", "court"]);
});

test("visits lead to cited passages, with separate references for each view", () => {
  for (const route of routes) for (const visit of route.visits) {
    assert.ok(visit.links.length);
    for (const { hash } of visit.links) {
      const [, sheet, kind, id] = /^#([a-z-]+)\?(event|item)=([a-z-]+)$/.exec(hash);
      const view = kind === "event" ? time : endings;
      assert.equal(sheet, view.id);
      const target = kind === "event" ? events.get(id) : mark(id);
      assert.ok(target?.locator && target.refs.length, hash);
      assert.ok(target.refs.some(i => visit.refs.some(j =>
        house.books[0].sources[j] === view.geography.sources[i])), hash);
    }
  }
  for (const e of [...events.values(), ...time.geography.links]) {
    assert.deepEqual(e.books, ["The Faerie Queene"]);
    assert.ok(e.locator && e.refs.length && e.refs.every(i => time.geography.sources[i]));
  }
});

test("the six books lead to a separate trial and the unfinished prayer", () => {
  const closes = ["service", "net", "absence", "warrant", "bark", "escape", "moon", "verdict", "rest"];
  assert.deepEqual(closes, [...closes].sort((a, b) => events.get(a).order - events.get(b).order));
  assert.equal(time.geography.events.at(-1).locator, "Mutabilitie VIII.1–2 · Unperfite");
  assert.match(events.get("escape").note, /fate or human fault/);
  assert.equal(events.get("silence").refs.length, 2);
  assert.ok(events.get("foundling").t < events.get("belgard").t);
  assert.ok(events.get("foundling").order > events.get("belgard").order);
  const visited = new Set(time.books[0].routes.flatMap(route => route.visits.map(v => v.place)));
  for (const e of events.values()) assert.ok(visited.has(e.name), e.id);
});

test("the shepherds foster the child of the secretly married pair", () => {
  assert.deepEqual(kin.geography.unions.find(u => u.children?.includes("pastorella")).partners,
    ["bellamour", "claribell"]);
  const foster = kin.geography.edges.filter(e => e.kind === "foster" && e.to === "pastorella");
  assert.deepEqual(foster.map(e => e.from), ["meliboe", "wife"]);
  assert.ok(kin.geography.unions.every(u => !u.partners.includes("picteland")));
});

test("the six couples precede the wounded lady and the lion", () => {
  const pairs = routes.find(r => r.name === "Six pairs in the masque").visits.slice(3);
  assert.deepEqual(pairs.map(v => v.locator), ["III.xii.7–9", "III.xii.10–11", "III.xii.12–13",
    "III.xii.14–15", "III.xii.16–17", "III.xii.18"]);
  const train = routes.find(r => r.name === "Cupid’s train");
  assert.deepEqual(train.stops.slice(0, 2), ["The lady", "The lion"]);
});
