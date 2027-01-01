"use strict";

const assert = require("node:assert/strict");
const { test } = require("node:test");
const { events, eras } = require("../sources/treasure-island/chronology.json");
const view = require("../sources/treasure-island/sheets/treasure-island-timeline.json");
const { custody_chains } = require("../sources/treasure-island/structures.json");
const schema = require("../sources/schema/chronology.schema.json");

const story = events.toSorted((a, b) => a.story_order - b.story_order);
const scene = (prefix) => {
  const hits = story.filter(e => e.id.startsWith("ti-" + prefix));
  assert.equal(hits.length, 1, prefix);
  return hits[0];
};

test("Only the four island days through supper have a scale of hours", () => {
  assert.deepEqual(eras.map(e => e.clock), ["order", "order", "hours", "hours", "hours", "order", "order"]);
  assert.deepEqual(view.scope.era_ids, eras.map(e => e.id));
  const hours = story.filter(e => eras.find(a => a.id === e.era_id).clock === "hours");
  assert.equal(hours.length, 88);
  assert.equal(hours[0], scene("warping-the-becalmed"));
  assert.equal(hours.at(-1), scene("reunion-in-ben"));
  assert.equal(scene("loading-gold").era_id, eras[5].id);
  assert.deepEqual([eras[0].t0, eras[1].t1, eras[6].t0, eras[6].t1], [0, 399, 1000, 1050]);
  for (const e of hours) {
    const day = Number(/day (\d)/i.exec(e.calendar_date)[1]);
    const hour = e.t - (400 + (day - 1) * 24);
    assert.ok(hour >= 0 && hour < 24, e.id);
  }
  assert.deepEqual(view.presets.find(p => p.id === "preset-island-days").domain, [400, 496]);
});

test("The boats, the cannon and Jim’s arrival each have one time for both narrators", () => {
  const meetings = [
    ["jim-sneaks-into", "learning-jim", 413.5],
    ["cannon-and-musketry", "cannon-shot-swamps", 416.5],
    ["jim-enters-the-stockade", "jim-hawkins-climbs"],
  ];
  for (const [jim, doctor, t] of meetings) {
    const a = scene(jim), b = scene(doctor);
    assert.equal(a.t, b.t);
    assert.equal(a.time_basis, b.time_basis);
    assert.notEqual(a.track_id, b.track_id);
    if (t) assert.equal(a.t, t);
    else assert.ok(a.t > 418 && a.t < 424);
  }
  assert.equal(new Set(events.map(e => e.t)).size, events.length - meetings.length);
});

test("The book fixes the light and the hour of waiting before the attack", () => {
  for (const [name, t] of [
    ["jim-evades-bombardment", 418], ["morning-cry", 430],
    ["doctor-tends-wounded", 436.2], ["narrator-spies-silver", 442],
    ["waking-off", 455], ["hands-sinks-dead", 465.7],
    ["securing-sails", 466], ["dr-livesey-arrives-at-dawn", 478],
  ]) assert.equal(scene(name).t, t, name);
  assert.equal(scene("opening-volley").t - scene("smollett-reprimands").t, 1);
  const out = scene("narrator-arms"), back = scene("sneaking-into-stockade");
  assert.ok(out.t > 436 && out.t < 442);
  assert.ok(back.t > 466 && back.t < 472);
  const hours = Math.round(back.t - out.t);
  assert.equal(hours, 29);
  assert.ok(view.key_labels.ruler.includes(`about ${hours} hours`));
  for (const e of [out, back]) assert.match(view.wording.event_short_names[e.id], /stockade/);
});

test("Between observations, successive instants fall at equal intervals", () => {
  const basis = schema.$defs.event.properties.time_basis;
  assert.ok(basis);
  assert.equal(scene("jim-sneaks-into").time_basis, "told");
  assert.equal(scene("jim-evades-bombardment").time_basis, "estimated");
  assert.equal(scene("jim-enters-the-stockade").time_basis, "interpolated");
  const hours = story.filter(e => e.time_basis);
  assert.equal(hours.length, 88);
  const times = [...new Map(hours.map(e => [e.t, e])).values()];
  for (const [i, e] of times.entries()) {
    assert.ok(basis.enum.includes(e.time_basis), e.id);
    if (e.time_basis === "interpolated") {
      const middle = (times[i - 1].t + times[i + 1].t) / 2;
      assert.ok(Math.abs(e.t - middle) < 1e-6, e.id);
    }
  }
});

test("All four noons are cited and the ruler identifies estimates", () => {
  const noons = view.axis_marks.filter(m => /^Day \d$/.test(m.label));
  assert.deepEqual(noons.map(m => [m.label, m.t]), [["Day 1", 412], ["Day 2", 436], ["Day 3", 460], ["Day 4", 484]]);
  assert.ok(view.axis_marks.every(m => m.refs.length && eras.some(e => e.id === m.era_id && e.t0 <= m.t && m.t <= e.t1)));
  assert.match(view.key_labels.daylight, /06:00.*18:00.*estimat/i);
  assert.match(view.key_labels.interpolated, /lighter/i);
});

test("The tide follows observations and Flint’s chart follows its four changes of hand", () => {
  const layer = id => view.plate.layers.find(l => l.id === id);
  const chain = custody_chains.find(c => c.id === "chain-flints-treasure-map");
  assert.deepEqual(view.scope.custody_chain_ids, [chain.id]);
  assert.equal(layer("chart").event_ids.length, chain.transitions.length);
  assert.deepEqual(layer("chart").event_ids, ["captain-drinks-rum", "opening-the-sea-chest", "dance-reports", "flints-chart-wins"].map(s => scene(s).id));
  for (const name of ["sinking-surplus", "fighting-the-westward", "jim-evades-bombardment", "finding-ben-gunns", "drifting-in-the-coracle", "waiting-on-the-tide", "hands-sinks-dead", "rowing-to-north"]) {
    assert.ok(layer("tide").event_ids.includes(scene(name).id), name);
  }
  for (const id of ["chart", "tide"]) {
    assert.deepEqual(Object.keys(view.wording[id + "_labels"]), layer(id).event_ids);
    assert.ok(view.plate.sets.some(s => s.layer_ids.includes(id)));
  }
});

test("a rush, a glimpse and a fall stay brief beside an hour of waiting", () => {
  const gap = (a, b) => scene(b).t - scene(a).t;
  for (const [from, to] of [
    ["opening-volley", "aftermath-joyce"],  // XXI, still astride the fence
    ["overhearing-cabin", "peeking-into"],  // XXIII, alongside as the ship swings
    ["hands-charges", "hands-sinks-dead"], // XXVI–XXVII, the dirk and the fall
    ["gold-fever", "mutiny-at-the-empty"],  // XXXII, a short exchange before the shots
  ]) assert.ok(gap(from, to) > 0 && gap(from, to) <= 0.25, from);
  assert.ok(gap("peeking-into", "watchmen-wake") >= 2);
  assert.ok(gap("aftermath-joyce", "doctor-tends") > 3);
  assert.match(view.key_labels.interpolated, /order.*no duration/);
  assert.match(view.key_labels.daylight, /dashed.*estimat/i);
});

test("Jim’s two estimates bound his absence, and the short walk to the pit stays near midday", () => {
  for (const prefix of ["narrator-arms", "sneaking-into-stockade"])
    assert.equal(scene(prefix).time_basis, "estimated");
  const skeleton = scene("fragrant-climb").t;
  const pit = scene("gold-fever").t;
  assert.ok(skeleton < 484 && pit > 484 && pit - skeleton < 1);
  assert.ok(scene("heading-off").t - pit < 1);
  assert.ok(scene("aftermath-joyce").t - scene("opening-volley").t < 0.15);
});
