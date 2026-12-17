const assert = require("node:assert/strict");
const { test } = require("node:test");
const diagram = require("../atlas/render/diagram");
const [sky, timeline, thresholds] = require("./companion")(
  "children-of-time", "children-of-time", "children-of-time-timeline", "children-of-time-thresholds"
);
const { events, links } = timeline.geography;
const event = id => events.find(e => e.id === id);
const journey = name => sky.books.flatMap(b => b.routes).find(r => r.name === name);
const board = thresholds.geography.spec;
const item = id => board.find(m => m.id === id);

test("the Flask reaches the spiders’ world and the Portiids choose the next recipients", () => {
  assert.deepEqual(journey("The Barrel").stops, ["Brin 2", "Barrel burns"]);
  assert.deepEqual(journey("The Flask").stops, ["Brin 2", "Kern’s World"]);
  assert.equal(event("barrel").t, event("flask").t);
  assert.match(event("forecast").note, /thirty or forty monkey generations/);
  assert.deepEqual(["flask-portiids", "portiids-empathy"].map(id => item(id).to), ["portiids", "empathy"]);
  const arrival = journey("Gilgamesh").visits.at(-1);
  assert.ok(arrival.links.some(l => l.hash === "#children-of-time-thresholds?item=empathy"));
  const scene = diagram.buildScene(thresholds.styles.parchment, thresholds.geography, null, thresholds,
    { dynamicView: { focusId: "empathy" } });
  const selection = scene.hits.find(h => h.id === "empathy");
  assert.ok(selection.relatedIds.includes("portiids"));
  assert.match(selection.note, /consent remains uncertain/);
  assert.match(thresholds.geography.sources[selection.refs[0]], /children-of-memory$/);
});

test("radio silence leaves the Nodan organism a crossing before the later expedition", () => {
  const [survey, organism] = sky.books[1].routes;
  assert.equal(survey.stops.at(-1), "Nod");
  assert.equal(organism.name, "The Nodan organism");
  assert.deepEqual(organism.stops, ["Nod", "Damascus"]);
  assert.ok(event("silence").t < event("crossing").t && event("crossing").t < event("visitors").t);
  assert.match(event("crossing").note, /Only Tchaikovsky’s recap/);
  assert.equal(item("survey-silence").arrow, "none");
  assert.equal(item("hosts-crossing").arrow, "end");
});

test("the shuttle disaster, Pil’s discovery and the former ban are disclosed late", () => {
  for (const [later, earlier] of [["escape", "crash"], ["door", "displays"], ["tribute", "ban"]]) {
    assert.ok(event(earlier).order > event(later).order && event(earlier).t < event(later).t);
    assert.ok(links.some(l => l.from === later && l.to === earlier && l.kind === "retrograde"));
  }
  assert.deepEqual(journey("The shuttles").stops, ["Imir orbit", "Imir"]);
  assert.match(item("escape").note, /only in the machine/);
  assert.match(item("door").note, /already in progress/);
  assert.match(item("pyre").note, /challenge/);
  assert.deepEqual(event("tribute").books, ["Marduk’s Long War"]);
  assert.equal(sky.passages.filter(p => p.mode === "land").length, 2);
});

test("each visit leads only to cited scenes from its own account", () => {
  for (const e of [...events, ...links]) {
    assert.ok(e.locator && e.refs.length && e.refs.every(n => timeline.geography.sources[n]));
    assert.equal(e.books.length, 1);
  }
  for (const b of sky.books) for (const r of b.routes) for (const v of r.visits) {
    assert.ok(v.refs.every(n => b.sources[n]));
    for (const { hash } of v.links || []) {
      const [target, key] = hash.split("=");
      const mark = target === "#" + timeline.id + "?event" ? event(key) : item(key);
      assert.deepEqual(mark.books, [b.title], hash);
    }
  }
});
