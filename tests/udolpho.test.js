const assert = require("node:assert/strict");
const { test } = require("node:test");
const diagram = require("../atlas/render/diagram");
const { loadReader, checkRoute } = require("./reader-route");
const [castle, testimony] = require("./companion")("udolpho", "udolpho", "udolpho-testimony");
const { actions } = testimony.geography.spec;

test("Emily reaches the same upper door twice, with a visit to another tower between", () => {
  const [emily] = castle.books[0].routes;
  assert.deepEqual(emily.visits.filter(v => v.place === "Upper door").map(v => v.id),
    ["emily/silence", "emily/opens"]);
  assert.deepEqual(castle.passages.filter(p => p.break).map(p => [p.from, p.to]), [
    ["Black veil", "Rampart door"], ["Upper door", "Postern"], ["Dark curtain", "Rampart door"],
  ]);
  assert.ok(emily.visits.every(v => v.locator && v.note && v.refs[0] === 0));
  assert.equal(castle.geography.levels.levels.length, 3);
});

test("Madame Montoni rules out Emily’s guess before the narrator explains either covering", () => {
  const byId = Object.fromEntries(actions.map(a => [a.id, a]));
  const { guess, couch, voice, man, wax, suspicion } = byId;
  assert.equal(guess.evidence, "inferred");
  assert.equal(couch.evidence, "primary");
  assert.deepEqual([couch,voice,man,wax].map(a => a.carrier), ["curtain","bed","curtain","veil"]);
  assert.deepEqual([voice,man,wax].map(a => a.actor), ["Madame Montoni","Narrator","Narrator"]);
  assert.ok(guess.order < couch.order && couch.order < voice.order && voice.order < man.order);
  assert.ok(man.order < wax.order && wax.order < suspicion.order);
  assert.match(man.claim, /wounds/);
  assert.match(wax.locator, /IV.XVII · 29461–29476/);
  assert.match(suspicion.claim, /had taken.*Laurentini/);
  assert.ok(actions.every(a => a.locator && a.refs[0] === 0));
});

test("Emily’s bedside visit opens the spoken reply and its disclosure step", () => {
  const reader = loadReader();
  const { route, index } = reader.findVisit(castle, "emily/voice");
  const visit = route.visits[index];
  assert.equal(visit.place, "Aunt’s bedside");
  checkRoute(reader, testimony, visit.links[0].hash, "voice");
  const step = actions.findIndex(a => a.id === "voice");
  const view = { step };
  const g = testimony.geography;
  const scene = diagram.prepare(g, view);
  diagram.buildScene({}, g, scene, testimony, { dynamicView:view });
  assert.equal(scene.hitById.size, scene.hits.length);
  for (const { id } of actions) assert.ok(scene.hitById.has(id), id);
  assert.ok(scene.hitById.has("evrow_voice"));
  assert.ok(!scene.hitById.has("evrow_man") && !scene.hitById.has("evrow_wax"));
  assert.match(scene.meta.readout.summary, /cannot be hers/);
  for (const params of [{mode:"firsthand-only"},{mode:"disputed-highlight"},{lens:"veil"},{lens:"emily"}]) {
    checkRoute(reader, testimony, reader.formatHashRoute(testimony.id, { item:"voice", step, ...params }), "voice");
  }
});
