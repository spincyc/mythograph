const assert = require("node:assert/strict");
const { test } = require("node:test");
const diagram = require("../atlas/render/diagram");
const { loadReader, checkRoute } = require("./reader-route");
const [house, testimony] = require("./companion")("story-of-an-hour", "story-of-an-hour", "story-of-an-hour-testimony");
const { spec } = testimony.geography;

test("The bedroom door leads to Louise’s reply, while her whisper and prayer have no named listener", () => {
  const reader = loadReader();
  const { params } = reader.parseHashRoute("#story-of-an-hour?visit=sisters%2Fanswer");
  const { route, index } = reader.findVisit(house, params.visit);
  const visit = route.visits[index];
  assert.equal(visit.place, "The bedroom door");
  assert.equal(route.stops[0], "The armchair");
  assert.equal(route.stops.at(-1), "Foot of the stairs");
  assert.ok(!route.stops.includes("The open window"));
  checkRoute(reader, testimony, visit.links[0].hash, "answer");
  const { actions } = spec;
  assert.deepEqual(actions.filter(a => a.carrier === "door").map(a => [a.actor, a.recipient, a.locator]),
    [["Josephine", "Louise", "¶17"], ["Louise", "Josephine", "¶18"]]);
  const privateActs = actions.filter(a => a.carrier === "alone");
  assert.deepEqual(privateActs.map(a => a.id), ["whisper", "seasons"]);
  assert.ok(privateActs.every(a => a.actor === "Louise" && !a.recipient));
  checkRoute(reader, testimony, "#story-of-an-hour-testimony?preset=through-door", "through-door");
  checkRoute(reader, testimony, "#story-of-an-hour-testimony?lens=josephine&item=answer", "answer");
});

test("Brently’s return overturns the report, while the doctors alone ascribe the death to joy", () => {
  const reader = loadReader();
  const byId = Object.fromEntries(spec.actions.map(a => [a.id, a]));
  assert.equal(byId.check.actor, "Richards");
  assert.equal(byId.check.carrier, "wire");
  assert.equal(byId.report.transmission, "hearsay");
  assert.equal(byId.entrance.transmission, "direct");
  assert.match(byId.entrance.claim, /enters alive/);
  assert.equal(byId.verdict.actor, "Doctors");
  assert.equal(byId.verdict.transmission, "hearsay");
  assert.equal(byId.verdict.locator, "¶23");
  assert.equal(spec.attributions.find(a => a.id === "last").status, "inferred");
  for (const mode of ["firsthand-only", "disputed-highlight"]) {
    checkRoute(reader, testimony, reader.formatHashRoute(testimony.id, { mode, item: "verdict" }), "verdict");
  }
});

test("Every testimony mark is addressable and the pronoun comparison cites both printings", () => {
  const g = testimony.geography;
  const drawing = diagram.prepare(g, {});
  diagram.buildScene({}, g, drawing, testimony, { dynamicView: {} });
  assert.equal(drawing.hits.length, drawing.hitById.size);
  for (const item of [...spec.propositions, ...spec.carriers, ...spec.actions, ...spec.witnesses, ...spec.attributions]) {
    assert.ok(item.locator && item.refs.length && item.refs.every(i => g.sources[i]), item.id);
    assert.ok(drawing.hitById.has(item.id), item.id);
  }
  assert.deepEqual(drawing.hitById.get("answer").relatedIds, ["door", "louise", "josephine"]);
  assert.deepEqual(drawing.hitById.get("whisper").relatedIds, ["alone", "louise"]);
  const word = spec.attributions.find(a => a.id === "word");
  assert.deepEqual(word.refs, [0, 1, 2]);
  assert.match(g.sources[1], /VogueDream\.jpg$/);
  assert.match(g.sources[2], /LifeDream\.jpg$/);
  assert.match(word.note, /Vogue omits “her”/);
});

test("The outlook and the imagined seasons stay separate from the sisters’ descent", () => {
  const reader = loadReader();
  const path = id => reader.findVisit(house, id).route;
  const walk = path("sisters/down");
  const view = path("window/square");
  const thought = path("years/summer");
  assert.deepEqual(view.stops.filter(s => walk.stops.includes(s)), ["The armchair"]);
  assert.deepEqual(thought.stops.filter(s => walk.stops.includes(s)), ["The armchair"]);
  const gap = (a, b) => house.passages.find(p => p.from === a && p.to === b).break;
  assert.ok(gap("The whisper", "Josephine’s plea"));
  assert.ok(gap("Folded hands", "The armchair"));
  assert.ok(gap("The whisper", "Spring"));
  assert.ok(gap("Foot of the stairs", "The doctors’ words"));
  const drawing = diagram.prepare(testimony.geography, {});
  diagram.buildScene({}, testimony.geography, drawing, testimony, { dynamicView: {} });
  for (const route of house.books[0].routes) {
    for (const visit of route.visits) {
      assert.ok(visit.locator && visit.refs.length && visit.links.length, visit.id);
      for (const link of visit.links) {
        const { worldId, params } = reader.parseHashRoute(link.hash);
        assert.equal(worldId, testimony.id);
        assert.ok(drawing.hitById.has(params.item), link.hash);
      }
    }
  }
});

test("The keyhole and homecoming presets stop on the answer and entrance after the private acts", () => {
  const step = id => spec.actions[testimony.geography.dynamic.presets.find(p => p.id === id).step];
  assert.equal(step("through-door").id, "answer");
  assert.equal(step("at-home").id, "entrance");
  assert.equal(step("surprise").actor, "Brently");
  for (const id of ["whisper", "mourning", "will", "again", "seasons", "yesterday"]) {
    const act = spec.actions.find(a => a.id === id);
    assert.equal(act.actor, "Louise");
    assert.ok(!act.recipient);
  }
  const firstWord = spec.attributions.find(a => a.id === "fancy");
  assert.deepEqual(firstWord.refs, [1, 2, 4]);
  assert.match(firstWord.note, /Both periodicals print “How”/);
  assert.match(testimony.geography.sources[4], /manifold\.artsci\.tamu\.edu/);
});
