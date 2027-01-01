"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const timeline = require("../atlas/render/timeline");
const { geometry } = require("../engine/geography");
const { timelineSheet } = require("../tools/kit/sheets/timeline");

function chronicle(clock = "order") {
  const eras = [
    { id: "early", label: "Early", t0: 0, t1: 20, clock },
    { id: "late", label: "Late", t0: 30, t1: 100, clock },
  ];
  const tracks = [{ id: "bay", label: "Bay" }, { id: "pier", label: "Pier" }];
  const events = [
    ["a", 5, "bay", 2], ["b", 10, "bay", 3], ["c", 10, "pier", 4],
    ["d", 15, "pier", 5], ["e", 80, "bay", 1],
  ].map(([id, t, track_id, reading_order]) => ({
    id, name: "Scene " + id, t, era_id: t < 20 ? "early" : "late", track_id, reading_order,
    kind: "milestone", locator: "Part " + reading_order, refs: ["part"],
  }));
  Object.assign(events[3], { scene_id: "arrival", people: [{ entity_id: "ann" }, { entity_id: "ben", role: "mentioned" }] });
  const sheet = {
    sheet_id: "tale", scope: {}, axis_title: clock === "order" ? "Story order · no time scale" : "Days",
    axis_marks: [
      { t: 10, era_id: "early", label: "A bell", major: true, refs: ["bell"] },
      { t: 11, era_id: "early", label: "Second bell", refs: ["bell"] },
      { t: 80, era_id: "late", label: "The tide turns", major: true, refs: ["part"] },
    ],
    plate: {
      layers: tracks.map(({ id, label }) => ({ id, label: label + " account", track_ids: [id] })),
      sets: [{ id: "both", label: "Both", layer_ids: ["bay", "pier"] }],
    },
  };
  const group = {
    chronology: { eras, tracks, events, links: [] }, sources: { part: "Tale, I", bell: "Tale, II" },
    sheets: { tale: sheet }, unitOf: new Map(), manifest: { volumes: [] },
    byId: {
      events: new Map(events.map((e) => [e.id, e])),
      scenes: new Map([["arrival", { place_ids: ["port"] }]]),
      places: new Map([["port", { name: "Harbour" }]]),
      entities: new Map([["ann", { name: "Ann" }], ["ben", { name: "Ben" }]]),
    },
  };
  const { map, geography, places } = timelineSheet(group, sheet, { standard: 4, tier0: ["a", "b", "c", "e"], tier1: [] });
  const compiled = geometry({ ...map, geography, places }, sheet.sheet_id);
  return { ...compiled.geography, standard: map.standard };
}

const style = { layers: {}, paper: "white", pen: "black", ink: true };
const svg = (geo, geom, opts) => timeline(style, geo, geom, { name: "Tale" }, opts);

test("a single ruler sets eras, gaps, cited ticks, every stroke and the playhead", () => {
  for (const clock of ["order", "days"]) {
    const geo = chronicle(clock), geom = timeline.prepare(geo), { axis, scale, events, eras } = geom;
    assert.equal(scale.unit, clock);
    const unit = (axis.xRight - axis.xLeft) / 100;
    const near = (a, b) => assert.ok(Math.abs(a - b) <= 0.11, `${a} != ${b}`);
    near(eras[0].xRight - eras[0].xLeft, 20 * unit);
    near(eras[1].xLeft - eras[0].xRight, 10 * unit);
    near(eras[1].xRight - eras[1].xLeft, 70 * unit);
    const plate = svg(geo, geom);
    assert.ok(plate.includes(geo.axis.measures));
    assert.equal(axis.ticks.length, 3);
    for (const t of axis.ticks) {
      assert.ok(plate.includes(t.label));
      assert.equal(t.x, scale.project(t.t));
      assert.equal(geo.sources[t.refs[0]], t.t < 20 ? "Tale, II" : "Tale, I");
    }
    for (const e of events) {
      assert.equal(e.at[0], scale.project(e.t));
      assert.equal(timeline.samplePlayhead(geom, { eventId: e.id }).x, e.at[0]);
      assert.equal(e._effMinZoom, 1);
    }
    assert.equal(events[1].at[0], events[2].at[0]);
    assert.equal(events[1].at[0], axis.ticks[0].x);
    assert.notEqual(events[1].at[1], events[2].at[1]);
    for (const selected of [events[1], events[2]]) {
      const sample = timeline.samplePlayhead(geom, { eventId: selected.id });
      assert.equal(sample.y, selected.at[1]);
      assert.equal(sample.activeEvents[0].id, selected.id);
      assert.deepEqual(sample.activeEvents.map((e) => e.id).sort(), ["b", "c"]);
    }
  }
});

test("reading order changes the ordinate and refitting keeps only ticks on the new ruler", () => {
  const geo = chronicle(), story = timeline.prepare(geo), reading = timeline.prepare(geo, { projection: "reading-2d" });
  assert.equal(reading.events.length, story.events.length);
  for (const e of story.events) assert.equal(reading.eventById.get(e.id).at[0], e.at[0]);
  assert.ok(reading.eventById.get("e").at[1] < reading.eventById.get("a").at[1]);
  const late = timeline.prepare(geo, { domain: [30, 100], fitAxes: true });
  assert.deepEqual(late.axis.ticks.map((t) => t.t), [80]);
  assert.equal(late.events[0].at[0], late.axis.ticks[0].x);
});

test("coincident accounts keep two targets and their original layers on a common geographical lane", () => {
  const geo = chronicle();
  geo.dynamic.theaters = [{ id: "inlet", label: "Inlet" }];
  for (const e of geo.events) e.theater = "inlet";
  const geom = timeline.prepare(geo, { projection: "theaters" });
  const first = geom.eventById.get("b"), second = geom.eventById.get("c");
  assert.equal(first.at[0], second.at[0]);
  assert.notEqual(first.at[1], second.at[1]);
  const shown = timeline.engravedItems(style, geom, null, { activeOverlays: ["pier"] });
  assert.equal(shown.filter((it) => it.overlay && it.layer === "events").length, 2);
});

// Horizontal names in the staircase start or end beside their leader.
// Follow each upright to the type, including when the names run to the left.
function sceneLeader(plate, e, zoom) {
  const x = e.at[0], box = zoom === 2.8 ? "_sceneBox" : "_detailBox";
  const lines = plate.engraving.filter(it => it.minZoom === zoom && it.of?.[1] === e);
  const stem = lines.find(it => it.d)?.d;
  const [x1, y1, x2, y2] = stem.slice(1).split(/[ L]/).map(Number);
  assert.equal(x1, x);
  assert.equal(x2, x);
  const [left, top, right, bottom] = e[box];
  assert.ok(x >= left - 2 && x <= right + 2 && y2 >= top - 2 && y2 <= bottom + 2, e.name);
  assert.equal(lines.filter(it => it.text && !it.italic).map(it => it.text).join(" "), e.name);
  for (const other of plate.events) {
    if (other === e) continue;
    const [l, t, r, b] = other[box];
    assert.ok(x < l || x > r || Math.max(y1, y2) <= t || Math.min(y1, y2) >= b, e.name + " through " + other.name);
  }
  return x2;
}

test("the six accounts of the three shared moments keep their own words on their vertical", () => {
  const geo = require("../data/treasure-island-timeline/geography.json");
  const plate = timeline.prepare({ ...geo, standard: 4 });
  const { engraving, events } = plate;
  const pairs = events.filter(e => geo.keyLabels[e.id]);
  assert.equal(pairs.length, 3);
  for (const first of pairs) {
    const x = first.at[0], letter = geo.keyLabels[first.id].split(" · ")[0];
    const witnesses = events.filter(e => e.t === first.t);
    assert.equal(witnesses.length, 2);
    assert.equal(engraving.filter(it => it.minZoom === 2.8 && it.x === x && it.text === letter).length, 2);
    for (const e of witnesses) {
      assert.equal(e.at[0], x);
      for (const zoom of [2.8, 4.8]) assert.equal(sceneLeader(plate, e, zoom), x);
    }
  }
});

test("the comparison key breaks the ruling and the officers hear of Jim’s absence at A", () => {
  const geo = require("../data/treasure-island-timeline/geography.json");
  const plate = timeline.prepare({ ...geo, standard: 4 });
  const keyTop = plate.tracks.at(-1).yTop, frame = plate.eras.at(-1).xLeft;
  for (const zoomRatio of [1, 1.6, 2.8]) {
    const shown = timeline.engravedItems(style, plate, null, { zoomRatio });
    for (const label of ["A · ASHORE", "B · THE LONG NINE", "C · THE STOCKADE"])
      assert.ok(shown.some(it => it.text === label && it.y > keyTop), label);
    const rules = shown.filter(it => it.layer === "grid" && !it.dash);
    for (const era of plate.eras.slice(0, -1))
      assert.ok(rules.some(it => it.d.startsWith("M" + era.xLeft + " ") && it.d.endsWith("V" + keyTop)), era.label);
    assert.ok(rules.some(it => it.d.startsWith("M" + frame + " ") && it.d.endsWith("V" + plate.eras.at(-1).yBottom)));
  }
  const first = plate.eventById.get("ti-learning-jim-went-ashore-scouting-th");
  const heading = plate.engraving.filter(it => it.text && !it.italic && it.of?.[1] === first && it.minZoom === 2.8);
  assert.match(heading.map(it => it.text).join(" "), /Learning Jim went ashore/);
});

test("chapter leaders drop clear of the rule at each chapter opening and keep the subject inside its part", () => {
  const geo = require("../data/treasure-island-timeline/geography.json");
  const plate = timeline.prepare({ ...geo, standard: 4 });
  const register = plate.engraving.filter(it => it.layer === "tracks" && it.minZoom === 1.6);
  for (const track of plate.tracks.slice(0, -1)) {
    const events = plate.events.filter(e => e.track === track.id).sort((a, b) => a.t - b.t);
    for (const locator of new Set(events.map(e => e.locator))) {
      const first = events.find(e => e.locator === locator);
      const part = plate.eras.find(era => era.id === first.era);
      const start = `M${first.at[0]} ${track.yTop}L`;
      const i = register.findIndex(it => it.d?.startsWith(start));
      assert.ok(i >= 0, locator);
      const [x, y] = register[i].d.slice(start.length).split(" ").map(Number);
      const drop = y - track.yTop;
      assert.ok(drop >= 7 && Math.abs(x - first.at[0]) <= drop, locator);
      const title = [];
      for (const it of register.slice(i + 1)) {
        if (!it.text || it.y >= track.yBottom) break;
        assert.ok(it.x > part.xLeft && it.x < part.xRight && it.y > y, locator);
        title.push(it.text);
      }
      assert.equal(title.join(" "), locator + " " + geo.keyLabels[locator]);
    }
  }
});

test("a phone opens on the officers alone, keeping the opening scene for a long or combined account", () => {
  const compositor = require("node:fs").readFileSync(require.resolve("../atlas/reader/compositor"), "utf8");
  const geo = { ...require("../data/treasure-island-timeline/geography.json"), standard: 4 };
  const el = { hidden: true, offsetHeight: 48, classList: { contains: () => true } };
  const mr = {
    data: { geography: geo, places: {} }, world: [0, 0, 1400, 960], viewW: 390, viewH: 700,
    $: () => el, dom: { drawer: el, main: el },
    clamp: (x, lo, hi) => Math.max(lo, Math.min(hi, x)),
  };
  require("node:vm").runInNewContext(compositor, { _MR: mr, window: { innerWidth: mr.viewW }, requestAnimationFrame: () => 1 });
  mr.updateViewMetrics = () => {};
  for (const projection of ["story", "theaters", "characters", "reading-2d"]) {
    const plate = timeline.prepare(geo, { projection });
    mr.getCurrentGeom = () => plate;
    const state = { loyalists: false, hawkins: false };
    mr.activeOverlaysFor = () => state;
    mr.openOnPhone();
    const opening = mr.openFrame;
    const officers = plate.events.filter(e => e._sourceTrack === "track-loyalists").map(e => e.at[0]);
    assert.ok(Math.min(...officers) > opening[0] + opening[2]);
    state.loyalists = true;
    mr.openSelectedTrackOnPhone();
    const [x, , w] = mr.openFrame;
    assert.equal(w, opening[2]);
    assert.ok(officers.every(at => x < at && at < x + w));
    assert.ok(Math.abs(x + w / 2 - (Math.min(...officers) + Math.max(...officers)) / 2) < 0.1);
    mr.openOnPhone();
    assert.equal(mr.openFrame[0], x);
    state.hawkins = true;
    mr.openOnPhone();
    assert.deepEqual(mr.openFrame, opening);
    state.loyalists = false;
    mr.openOnPhone();
    assert.deepEqual(mr.openFrame, opening);
    mr.x -= 100;
    state.loyalists = true;
    state.hawkins = false;
    mr.openSelectedTrackOnPhone();
    assert.deepEqual(mr.openFrame, opening, "respect a reader’s pan");
  }
});

test("projected turns and chapter openings stay beside their own strokes and inside their part", () => {
  const geo = require("../data/treasure-island-timeline/geography.json");
  for (const projection of ["theaters", "characters"]) {
    const plate = timeline.prepare({ ...geo, standard: 4 }, { projection });
    const middle = timeline.engravedItems(style, plate, null, { zoomRatio: 2.5 });
    const titles = new Set();
    for (const e of plate.events.slice().sort((a, b) => a.t - b.t)) {
      const chapter = [e.track, e.era, e.locator].join("/");
      if (!titles.has(chapter)) {
        const words = middle.filter(it => it.text && it.of?.[1] === e).map(it => it.text).join(" ");
        assert.ok(words.includes(e.locator), chapter);
        titles.add(chapter);
      }
      if (e.shortName) assert.ok(e._labelBox, e.shortName);
      const era = plate.eras.find(a => a.id === e.era);
      for (const box of [e._labelBox, e._chapterBox].filter(Boolean)) {
        assert.ok(box[0] >= era.xLeft && box[2] <= era.xRight, chapter);
        assert.ok(box[0] <= e.at[0] + 8 && box[2] >= e.at[0] - 8, chapter);
      }
      assert.ok(e._sceneBox, e.name);
    }
    for (const field of ["_labelBox", "_chapterBox", "_sceneBox"]) {
      const labels = plate.events.filter(e => e[field]);
      for (let i = 0; i < labels.length; i++) {
        const a = labels[i][field];
        for (const other of labels.slice(i + 1)) {
          const b = other[field];
          assert.ok(a[2] <= b[0] || b[2] <= a[0] || a[3] <= b[1] || b[3] <= a[1],
            `${projection} ${field} · ${labels[i].name} / ${other.name}`);
        }
      }
    }
    const route = timeline.engravedItems(style, plate, null, { zoomRatio: 2.5, activeOverlays: ["hawkins"] })
      .filter(it => it.layer === "tracks" && it.overlay);
    assert.equal(route.length, 1);
    assert.match(route[0].d, /M.+M/, "leave gaps in the trace for the chapter names");
    if (projection === "theaters") {
      for (const jim of plate.events.filter(e => geo.keyLabels[e.id])) {
        const officer = plate.events.find(e => e !== jim && e.t === jim.t);
        assert.equal(jim.at[0], officer.at[0]);
        for (const field of ["_labelBox", "_chapterBox", "_sceneBox"]) {
          assert.ok(jim[field][3] < jim.at[1], jim.name);
          assert.ok(officer[field][1] > officer.at[1], officer.name);
        }
      }
    }
  }
});

test("the schooner follows local waters and the coracle leaves the bow after the hawser is cut", () => {
  const geo = require("../data/treasure-island-timeline/geography.json");
  const { events } = timeline.prepare({ ...geo, standard: 4 }, { projection: "theaters" });
  const scene = prefix => events.find(e => e.id.startsWith("ti-" + prefix));
  assert.equal(events.find(e => e.t === 279).track, "west-country-england");
  assert.equal(events.find(e => e.t === 332).track, "atlantic-and-spanish-main");
  for (const e of events.filter(e => e.t >= 374 && e.t <= scene("weighing-anchor").t))
    assert.equal(e.track, "treasure-island", e.name);
  assert.ok(scene("overhearing-cabin").place_ids.includes("ben-gunns-handmade-boat"));
  assert.ok(scene("peeking-into-cabin").place_ids.includes("coracle-at-stern-window"));
  assert.equal(scene("overhearing-cabin").mobilePlace, undefined);
  assert.ok(scene("watchmen-wake").place_ids.includes("hispaniola"));
  for (const [name, water] of [["watchmen-wake", "skeleton-island-straits"], ["waking-off-haulbowline", "west-coast-sea"],
    ["mastering-the-coracle", "west-coast-sea"], ["sighting-and-chasing", "reach-beyond-the-cape"]]) {
    const e = scene(name);
    assert.ok(e.place_ids.includes("ben-gunns-handmade-boat"));
    assert.ok(e.place_ids.includes(water));
    assert.equal(e.mobilePlace.id, "ben-gunns-handmade-boat");
    assert.equal(e.mobilePlace.at, water);
  }
  for (const name of ["sighting-and-chasing", "hawkins-boards-deck", "foraging-in", "hawkins-claims-ship"]) {
    assert.ok(scene(name).place_ids.includes("reach-beyond-the-cape"));
    assert.ok(!scene(name).place_ids.includes("west-coast-sea"));
  }
  const swell = scene("schooner-charges").place_ids;
  assert.ok(swell.includes("coracle-on-swell"));
  assert.ok(swell.includes("hispaniola-bowsprit"));
  assert.ok(!swell.some(id => ["west-coast-sea", "reach-beyond-the-cape"].includes(id)));
  assert.equal(scene("shrouds-standoff").place_ids[0], "hispaniola-mizzen-cross-trees");
  assert.ok(scene("shrouds-standoff").place_ids.includes("north-inlet"));
});

test("the return from the pit has five names on their own ticks, including the days spent loading gold", () => {
  const geo = require("../data/treasure-island-timeline/geography.json");
  const plate = timeline.prepare({ ...geo, standard: 4 });
  const pit = plate.events.find(e => e.id.startsWith("ti-gold-fever")).at[0];
  const turns = plate.events.filter(e => e.at[0] > pit && e.track === "track-jim" && e.shortName);
  assert.equal(turns.length, 5);
  for (const e of turns) {
    assert.ok(e._stem.every(([x]) => x === e.at[0] && x > pit), e.name);
    for (const zoom of [2.8, 4.8]) assert.ok(sceneLeader(plate, e, zoom) > pit, e.name);
  }
  for (const zoomRatio of [1, 1.6]) {
    const shown = timeline.engravedItems(style, plate, null, { zoomRatio });
    for (const e of turns) {
      const name = shown.filter(it => it.text && it.of?.[1] === e && !it.italic).map(it => it.text).join(" ");
      assert.equal(name, e.shortName);
    }
    assert.match(turns.find(e => e.id.startsWith("ti-loading-gold")).shortName, /loading gold.*days/i);
  }
});

test("the same lettering and account strokes serve both painters, with independent depth and layers", () => {
  const geo = chronicle(), geom = timeline.prepare(geo);
  const rest = svg(geo, geom);
  assert.doesNotMatch(rest, /Scene d|Part 5|Bay account|Pier account/);
  assert.match(svg(geo, geom, { zoomRatio: 1.6 }), /Part 5/);
  const close = svg(geo, geom, { zoomRatio: 2.8 });
  assert.deepEqual(geo.events[3].place_ids, ["port"]);
  assert.match(close, /Scene d/);
  assert.match(close, /Harbour · Ann/);
  assert.doesNotMatch(close, /Ben/);
  const one = svg(geo, geom, { activeOverlays: { pier: true } });
  assert.match(one, /Pier account/);
  assert.doesNotMatch(one, /Bay account/);
  const activeOverlays = new Set(geo.sets[0].layer_ids);
  const both = timeline.engravedItems(style, geom, null, { activeOverlays });
  assert.deepEqual(both.filter((i) => i.overlay && i.text).map((i) => i.text), ["Bay account", "Pier account"]);
  assert.equal(both.filter((i) => i.overlay && i.layer === "tracks" && i.dash).length, 1);
  const lettering = [];
  const ctx = {
    save() {}, restore() {}, fillRect() {}, translate() {}, rotate() {}, stroke() {}, fill() {}, setLineDash() {},
    fillText(s) { lettering.push(s); },
  };
  const opts = { activeOverlays, zoomRatio: 2.8 };
  timeline.paintEngraved(ctx, { ...style, font: { face: "serif", weight: 600 } }, geom, { name: "Tale" }, opts, (d) => d);
  assert.deepEqual(lettering, [...svg(geo, geom, opts).matchAll(/<text [^>]+>([^<]*)<\/text>/g)].map((m) => m[1]));
});

test("a tick without evidence or outside its own era cannot be printed", () => {
  const geo = chronicle();
  geo.axis.ticks[0].refs = [];
  assert.throws(() => timeline.prepare(geo), /source/);
  geo.axis.ticks[0].refs = [0];
  geo.axis.ticks[0].t = 80;
  assert.throws(() => timeline.prepare(geo), /outside/);
});

test("the moving camera reaches the full scene register at exactly the fourth step", () => {
  const mr = { data: { geography: { standard: 4, chart: "timeline" } }, fitted: 0.41 };
  require("node:vm").runInNewContext(require("node:fs").readFileSync(require.resolve("../atlas/reader/compositor"), "utf8"),
    { _MR: mr, window: {}, requestAnimationFrame: () => 1 });
  for (const [zoom, step] of [[2.8, 2.8], [4.79, 2.8], [4.8, 4.8], [6, 4.8]]) {
    mr.scale = zoom * mr.fitted;
    assert.equal(mr.plateDepth(), step);
  }
});

test("timeline layers name their own scenes and every label belongs to its mark", () => {
  const spec = { ...require("../data/treasure-island-timeline/map.json"), geography: structuredClone(require("../data/treasure-island-timeline/geography.json")), places: require("../data/treasure-island-timeline/places.json") };
  const g = spec.geography, id = g.events[0].id;
  const layer = { id: "observation", label: "Observation", kind: "annotation", event_ids: [id], labels: { [id]: "A mark" } };
  g.overlays.push(layer);
  const compile = () => geometry(spec, spec.id).geography;
  assert.deepEqual(compile().overlays.at(-1).labels, layer.labels);
  layer.labels.other = "Orphan";
  assert.throws(compile, /other/);
  delete layer.labels.other;
  layer.event_ids = ["missing"];
  assert.throws(compile, /missing/);
  layer.event_ids = [id];
  g.events[0].timeBasis = "invented";
  assert.throws(compile, /timeBasis/);
});
