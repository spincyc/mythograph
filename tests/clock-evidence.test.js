const test = require("node:test");
const assert = require("node:assert/strict");
const diagram = require("../atlas/render/diagram");
const timeline = require("../atlas/render/timeline-layout");
const score = require("../data/mrs-dalloway-score/geography.json");
const mandala = require("../data/mrs-dalloway-mandala/geography.json");
const london = require("../data/mrs-dalloway-timeline/geography.json");
const matrix = require("../data/ulysses-matrix/geography.json");
const dublin = require("../data/ulysses-timeline/geography.json");

function render(g, view = {}) {
  const geom = diagram.prepare(g, view);
  const scene = diagram.buildScene({}, g, geom, {}, { dynamicView: view });
  return { hits: geom.hitById, readout: geom.meta.readout, commands: scene.cmds };
}

test("Harcourt pp. 35–36 pair the street call and Septimus’s hearing, leaving Evans on the clock", () => {
  const { hits } = render(score);
  const birds = hits.get("sparrows"), words = hits.get("septimus-greek");
  assert.match(birds.title, /one sparrow, then two/i);
  assert.match(words.title, /Greek/);
  assert.deepEqual([birds.meta.lane, words.meta.lane], ["bells", "voices"]);
  assert.deepEqual([birds.meta.line, words.meta.line], [35, 36]);
  for (const hit of [birds, words, hits.get("rail:sparrows"), hits.get("rail:septimus-greek")]) {
    const { readout } = render(score, hit.meta.clickPatch);
    assert.deepEqual(readout.activeCueIds, ["sparrows", "septimus-greek"]);
  }
  assert.doesNotMatch(JSON.stringify(score), /hears (?:dead comrade )?Evans|Evans.{0,10}voice|Evans behind railings/i);
  const vision = london.events.find(e => e.id === "mdal-railings");
  assert.equal(vision.narrativeRole, "vision");
  assert.match(vision.note, /Evans/);
  assert.equal(mandala.spec.nodes.find(n => /Evans/.test(n.label)).t, vision.t);
});

test("a textual echo on pages 71, 74 and 76 cannot establish simultaneous sound", () => {
  const stops = score.dynamic.scrubber.stops;
  assert.deepEqual(stops.map(s => s.id), score.spec.cues.map(c => c.id));
  for (const stop of stops) {
    const { readout } = render(score, { step: stop.value });
    assert.doesNotMatch(readout.summary, /simultaneous/i);
    if (["bb-1130", "st-margaret-1130", "peter-remember"].includes(stop.id)) {
      assert.deepEqual(readout.activeCueIds, [stop.id]);
      if (stop.id !== "bb-1130") assert.match(readout.subtitle, /Echo of Big Ben/);
    }
  }
  // Even printing the after-chime on the very same page supplies no sync evidence.
  const compressed = structuredClone(score);
  compressed.spec.cues.find(c => c.id === "st-margaret-1130").line = 71;
  const { readout } = render(compressed, { step: "bb-1130" });
  assert.deepEqual(readout.activeCueIds, ["bb-1130"]);
  assert.ok(london.synchronies.some(s => s.t === 720 && s.id === "sync-noon"));
});

test("Harcourt pp. 226–229 separate the fall, Rezia’s count and Peter’s unnamed passenger", () => {
  const { hits, readout } = render(mandala, { step: 1080 });
  const fall = london.events.find(e => e.id === "mdal-1800-suicide");
  assert.equal(readout.terminatedStates[0].termT, fall.t);
  assert.ok(fall.t < readout.handT);
  assert.match(hits.get("tick_h18").note, /after the fall.*unnamed clock/i);
  const bridge = hits.get("bridge_cat-ambulance");
  assert.match(bridge.title, /possible link/i);
  assert.match(bridge.note, /passenger is unnamed/i);
  for (const [label, targets] of [
    ["Around eleven", ["node_sep-1145"]],
    ["Before six", ["term_septimus", "callout_11"]],
    ["6:00 PM", ["tick_h18", "node_rez-1800"]],
    ["Early evening", ["bridge_cat-ambulance", "node_p-1805", "callout_12"]],
  ]) {
    for (const id of targets) {
      const selected = render(mandala, hits.get(id).meta.clickPatch);
      assert.equal(selected.readout.timeLabel, label, id);
      assert.doesNotMatch(JSON.stringify(selected.commands), /5:58 PM|6:01 PM|11:01 AM/);
    }
  }
  const bell = render(score, { step: "ambulance-bell" });
  assert.match(bell.readout.note, /passenger is unnamed/i);
  assert.deepEqual(bell.readout.activeCueIds, ["ambulance-bell"]);
  assert.equal(london.links.find(l => l.to === "mdal-1805-ambulance").certainty, "inferred");
  assert.ok(!london.synchronies.some(s => /ambulance/i.test(s.label)));
  for (const sheet of [mandala, score, london]) {
    assert.doesNotMatch(JSON.stringify(sheet), /(?:bears|carries) Septimus|Septimus lies inside|6:05 PM/);
  }
});

test("Wandering Rocks shares its full window across nineteen sections while Conmee keeps his watch", () => {
  const zoom = dublin.dynamic.presets.find(p => p.id === "ul-wandering-rocks-zoom");
  const { events, synchronies } = timeline.prepare(dublin, zoom);
  assert.deepEqual(zoom.domain, [895, 960]);
  assert.equal(events.length, 19);
  assert.ok(!synchronies.some(s => s.id === "sync-rocks"));
  const cards = [...render(matrix).hits.values()].filter(hit => hit.id.startsWith("sub_wr"));
  assert.equal(cards.length, 19);
  assert.match(cards[0].note, /five to three/);
  assert.equal(events[0].clockValue, 895);
  for (const [i, card] of cards.entries()) {
    assert.equal(events[i].locator, "Episode 10 · Section " + (i + 1));
    assert.ok(card.title.startsWith((i + 1) + ". "));
    assert.match(card.subtitle, /Approx. 14:55–16:00/);
    if (i === 0) continue;
    assert.deepEqual(events[i].tRange, zoom.domain);
    assert.equal(events[i].clockValue, matrix.spec.substrip.timeRange);
    assert.doesNotMatch(card.subtitle.replace(matrix.spec.substrip.timeRange, "") + card.note, /\d{1,2}:\d{2}/);
  }
});

test("selecting the Liffey thread outlines only sections 4, 12 and 16, then clears", () => {
  const thread = render(matrix).hits.get("elijah-drift");
  const { hits, readout, commands } = render(matrix, thread.meta.clickPatch);
  const selected = ["sub_wr04", "sub_wr12", "sub_wr16"];
  assert.deepEqual(thread.relatedIds, selected);
  assert.match(readout.subtitle, /14:55–16:00/);
  assert.match(readout.note, /quays seem to sail west/);
  const outlines = commands.filter(c => c.layer === "hud" && c.op === "rect");
  assert.deepEqual(outlines.map(c => [c.x, c.y]), selected.map(id => [hits.get(id).x, hits.get(id).y]));
  assert.equal(render(matrix, hits.get(thread.id).meta.clickPatch).readout, null);
});

test("published Dalloway steps keep their passages when the score gains an inner voice", () => {
  const fs = require("node:fs");
  const vm = require("node:vm");
  const cite = require("../atlas/reader/cite");
  const { compile } = require("../tools/data");
  const context = vm.createContext({
    Cartography: {}, AtlasCanvas: {}, AtlasLabels: {}, Journeys: {}, AtlasDiagram: diagram,
    URLSearchParams, document: { getElementById: () => null },
  });
  for (const name of ["state", "dynamic-ui"]) {
    vm.runInContext(fs.readFileSync(require.resolve("../atlas/reader/" + name), "utf8"), context);
  }
  const reader = context._MR;
  const { worlds } = compile({ ids: ["mrs-dalloway-score", "ulysses-score", "piranesi-concordance"] });
  function load(id) {
    reader.data = worlds.find(w => w.id === id);
    reader.dynamicView = null;
    reader.dynamicControls = reader.describeDynamicControls();
  }
  function open(query) {
    const route = "#" + reader.data.id + "?" + query;
    const { params } = reader.parseHashRoute(route);
    assert.ok(reader.applyDynamicParams(params, { fromHash: true }));
    return reader.dynamicView;
  }
  load("mrs-dalloway-score");
  // Old step 3 was the passage at the railings. All later steps were
  // already published before the second stave gained a separate cue.
  const published = ["bb-1000", "car-backfire", "bb-1100", "sparrows", "bb-1130",
    "st-margaret-1130", "peter-remember", "bb-1200", "shop-1330", "bb-1500",
    "rezia-six", "ambulance-bell", "sally-voice", "clarissa-midnight"];
  const stops = reader.dynamicControls.scrubber.stops;
  const steps = [...published, "septimus-greek"];
  assert.equal(stops.length, steps.length);
  for (const [bookmark, id] of steps.entries()) {
    const view = open("step=" + bookmark);
    assert.equal(stops[view.step].id, id);
    const route = reader.formatHashRoute(reader.data.id, reader.serializeDynamicParams());
    assert.equal(route, "#mrs-dalloway-score?step=" + bookmark);
    const record = { id, revision: "a".repeat(40), title: "Mrs Dalloway", locator: stops[view.step].label, route };
    assert.equal(new URL(cite(record).permalink).hash, route);
  }
  const preset = open("preset=eleven-thirty-double-chime");
  assert.equal(stops[preset.step].id, "st-margaret-1130");
  assert.equal(reader.serializeDynamicParams().step, "5");
  assert.equal(open("preset=eleven-thirty-double-chime&step=11").step, 12);
  load("piranesi-concordance");
  assert.equal(open("step=1").focusId, "j2-excised");
  assert.equal(reader.dynamicView.step, null);
  assert.equal(open("preset=exact-base-only").step, 1);
  assert.equal(reader.serializeDynamicParams().step, "0");
  assert.equal(open("step=0").step, 1);
  assert.equal(open("step=4").step, 4);

  load("ulysses-score");
  for (const stop of reader.dynamicControls.scrubber.stops) {
    assert.equal(open("step=" + stop.value).step, stop.value);
    assert.equal(reader.serializeDynamicParams().step, String(stop.value));
  }
});
