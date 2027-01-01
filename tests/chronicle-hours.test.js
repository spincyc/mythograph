"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const timeline = require("../atlas/render/timeline");
const geo = { ...require("../data/treasure-island-timeline/geography.json"), standard: 4 };
const style = { layers: {}, ink: true, pen: "black" };
const projections = ["story", "reading-2d", "theaters", "characters"];

function reader() {
  const context = vm.createContext({ Cartography: require("../atlas/cartography"), AtlasTimeline: timeline });
  for (const name of ["core", "timeline", "hit"])
    vm.runInContext(fs.readFileSync(require.resolve("../atlas/canvas/" + name), "utf8"), context);
  return vm.runInContext("AtlasCanvas", context);
}

test("the scale changes at the two clock boundaries and survives a refit to the island", () => {
  const plate = timeline.prepare(geo), { scale } = plate;
  assert.deepEqual(scale.segments.map(s => s.clock), ["order", "hours", "order"]);
  assert.equal(plate.scaleBreaks.length, 2);
  for (const [i, br] of plate.scaleBreaks.entries()) {
    assert.equal(br.x0, scale.segments[i].p1);
    assert.equal(br.x1, scale.segments[i + 1].p0);
    assert.ok(br.x0 < br.x && br.x < br.x1 && scale.invert(br.x).inBreak);
    assert.ok(plate.engraving.some(it => it.breakIndex === i && it.d));
  }
  for (const [i, run] of scale.segments.entries())
    assert.ok(plate.engraving.some(it => it.runIndex === i && it.text === geo.keyLabels[run.clock] && it.x > run.p0 && it.x < run.p1));
  const island = timeline.prepare(geo, { domain: [400, 496], fitAxes: true });
  assert.equal(island.scaleBreaks.length, 0);
  assert.equal(island.scale.segments.length, 1);
  assert.equal(island.scale.unit, "hours");
  for (const { scale, axis, engraving } of [plate, island]) {
    const length = scale.project(418) - scale.project(412);
    for (let d = 0; d < 4; d++) {
      const noon = 412 + d * 24, x = scale.project(noon);
      assert.ok(Math.abs(scale.project(noon + 6) - x - length) < 0.11);
      assert.ok(engraving.some(it => it.text === "Day " + (d + 1) && it.y < axis.y && it.x === x));
      assert.ok(engraving.some(it => it.layer === "grid" && it.d.startsWith("M" + x + " ")));
    }
  }
});

test("the wash follows night from dusk to dawn, through the lanes and clear of the key", () => {
  const plate = timeline.prepare(geo);
  const shade = plate.engraving.filter(it => it.layer === "tracks" && it.fill);
  const night = [[400, 406], [418, 430], [442, 454], [466, 478], [490, 496]];
  const start = plate.axis.y, stop = plate.tracks.at(-1).yTop;
  const x = plate.scale.project;
  assert.deepEqual(shade.map(it => it.d), night.map(([a, b]) => `M${x(a)} ${start}H${x(b)}V${stop}H${x(a)}Z`));
  assert.equal(new Set(shade.map(it => it.fill + it.op)).size, 1);
  for (const text of [geo.keyLabels.daylight, geo.keyLabels.interpolated])
    assert.ok(plate.engraving.some(it => it.text === text && !it.overlay), text);
  const height = t => t.yBottom - t.yTop;
  assert.ok(height(plate.tracks[0]) > height(plate.tracks[1]));
});

test("each clock keeps ticks, strokes, playhead and picks together in every projection", () => {
  const canvas = reader();
  for (const projection of projections) {
    const geom = timeline.prepare(geo, { projection });
    const { axis, events, scale } = geom;
    assert.equal(scale.breaks.length, 2);
    geom._chart = "timeline";
    const opts = { geom, zoomRatio: 1 };
    const printed = timeline.engravedItems(style, geom, null, opts);
    for (const run of scale.segments) {
      const ticks = axis.ticks.filter(t => t.t >= run.t0 && t.t <= run.t1);
      assert.ok(ticks.length);
      for (const tick of ticks) {
        assert.equal(tick.x, scale.project(tick.t));
        assert.ok(printed.some(it => it.text === tick.label), tick.label);
        assert.equal(timeline.samplePlayhead(geom, { t: tick.t }).x, tick.x);
      }
      const inside = events.filter(e => e.t >= run.t0 && e.t <= run.t1);
      assert.ok(inside.length);
      for (const e of inside) {
        const [x, y] = e.at;
        assert.ok(x >= run.p0 && x <= run.p1);
        assert.equal(x, scale.project(e.t));
        const stroke = printed.find(it => it.of?.[1] === e && it.d?.startsWith("M" + x + " ") && it.d.includes("v"));
        assert.ok(stroke, e.name);
        assert.equal(stroke.opacity < 1, e.timeBasis === "interpolated");
        const at = timeline.samplePlayhead(geom, { eventId: e.id });
        assert.deepEqual([at.x, at.y], e.at);
        assert.equal(at.activeEvents[0]?.id, e.id);
        assert.equal(canvas.hitTest({ geography: geo }, x, y, 1, opts)?.event?.id, e.id);
      }
    }
  }
});

test("all scene titles and their full register stay level, readable and selectable", () => {
  const canvas = reader();
  for (const projection of projections) {
    const geom = timeline.prepare(geo, { projection });
    geom._chart = "timeline";
    for (const zoomRatio of [1, 1.6, 2.8, 4.8]) {
      const opts = { zoomRatio, geom };
      const shown = timeline.engravedItems(style, geom, null, opts);
      canvas.drawTimelineLOD({}, style, {}, geom, null, opts);
      for (const it of shown.filter(it => it.text)) {
        assert.ok(!it.angle, projection + " " + it.text);
        assert.ok(it.size * zoomRatio >= 11, it.text);
        if (it.of?.[0] !== "event") continue;
        const x = it.x + (it.anchor === "end" ? -it.size : it.anchor === "start" ? it.size : 0);
        const pick = canvas.hitTest({ geography: geo }, x, it.y - it.size * 0.3, zoomRatio, opts);
        assert.equal(pick?.event?.id, it.of[1].id, projection + " " + zoomRatio + " " + it.text);
      }
      if (zoomRatio === 1) for (const e of geom.events.filter(e => e.shortName)) {
        const words = shown.filter(it => it.text && it.of?.[1] === e).map(it => it.text).join(" ");
        assert.equal(words, e.shortName, projection + " " + e.name);
      }
      if (zoomRatio < 2.8) continue;
      for (const e of geom.events) {
        const words = (italic) => shown.filter(it => it.text && it.of?.[1] === e && !!it.italic === italic).map(it => it.text).join(" ");
        assert.equal(words(false), e.name, projection + " " + e.name);
        if (zoomRatio === 4.8) {
          assert.ok(words(true).includes(e.locator), e.name);
          assert.ok(words(true).includes(e.sceneLabel), e.name);
        }
      }
    }
  }
});

test("each tide observation and each change of hands has a separate, switchable mark", () => {
  const plate = timeline.prepare(geo);
  for (const id of ["tide", "chart"]) {
    const layer = geo.overlays.find(o => o.id === id);
    assert.ok(layer?.event_ids.length, id);
    assert.ok(!timeline.engravedItems(style, plate).some(it => it.overlay?.id === id));
    const selected = timeline.engravedItems(style, plate, null, { activeOverlays: [id] }).filter(it => it.overlay);
    assert.ok(selected.every(it => it.overlay.id === id));
    for (const event of layer.event_ids) {
      const x = plate.eventById.get(event).at[0];
      for (const layer of ["events", "frame"])
        assert.ok(selected.some(it => it.layer === layer && it.d?.startsWith("M" + x + " ")), event);
      assert.ok(selected.some(it => it.text === layer.labels[event]), event);
    }
  }
});
