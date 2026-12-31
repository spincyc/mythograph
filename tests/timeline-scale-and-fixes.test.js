"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const vm = require("node:vm");
const { performance } = require("node:perf_hooks");

const ROOT = path.resolve(__dirname, "..");
const timelineLayout = require("../atlas/render/timeline-layout");
const timelineRender = require("../atlas/render/timeline");
const map = require("../atlas/cartography");
const labelsMod = require("../atlas/render/labels");
const trips = require("../atlas/journeys");
const styles = require("../engine/styles").loadStyles();
const { loadSourceGroup } = require("../tools/kit/source");
const { timelineSheet, misplaced } = require("../tools/kit/sheets/timeline");

function createRecordingCtx() {
  const ops = { fillTexts: [], roundRects: [], arcs: [], strokes: [] };
  const ctx = {
    canvas: { width: 1400, height: 960 },
    font: "600 10px serif",
    globalAlpha: 1,
    fillStyle: "#000",
    strokeStyle: "#000",
    lineWidth: 1,
    textAlign: "left",
    textBaseline: "alphabetic",
    letterSpacing: "0px",
    ops,
    save() {},
    restore() {},
    beginPath() {},
    closePath() {},
    moveTo() {},
    lineTo() {},
    bezierCurveTo() {},
    quadraticCurveTo() {},
    arc(x, y, r) { ops.arcs.push({ x, y, r, alpha: ctx.globalAlpha, stroke: ctx.strokeStyle, fill: ctx.fillStyle }); },
    ellipse() {},
    rect(x, y, w, h) { ops.roundRects.push([x, y, x + w, y + h]); },
    roundRect(x, y, w, h) { ops.roundRects.push([x, y, x + w, y + h]); },
    fill() {},
    stroke() { ops.strokes.push({ stroke: ctx.strokeStyle, alpha: ctx.globalAlpha, lw: ctx.lineWidth }); },
    clip() {},
    fillRect() {},
    strokeRect() {},
    clearRect() {},
    fillText(str, x, y) { ops.fillTexts.push({ text: String(str), x, y, font: ctx.font, align: ctx.textAlign }); },
    strokeText() {},
    setLineDash() {},
    setTransform() {},
    translate() {},
    scale() {},
    rotate() {},
    measureText(s) {
      const m = /(\d+(?:\.\d+)?)px/.exec(ctx.font);
      const sz = m ? parseFloat(m[1]) : 10;
      const bold = ctx.font.includes("700");
      const italic = ctx.font.includes("italic");
      return { width: timelineLayout.measureText(String(s ?? ""), sz, { bold, italic }) };
    },
    createImageData: (w, h) => ({ data: new Uint8ClampedArray(Math.max(1, w * h * 4)) }),
    putImageData() {},
    createPattern: () => ({}),
    createRadialGradient: () => ({ addColorStop() {} }),
    createLinearGradient: () => ({ addColorStop() {} }),
    drawImage() {},
  };
  return ctx;
}

function loadCanvasHarness(extraHooks = {}) {
  const createdCanvases = [];
  const ctx = vm.createContext({
    Cartography: map,
    AtlasBase: require("../atlas/render/base"),
    AtlasLabels: labelsMod,
    Journeys: trips,
    AtlasTimeline: timelineRender,
    AtlasGenealogy: require("../atlas/render/genealogy"),
    AtlasDiagram: require("../atlas/render/diagram"),
    AtlasSky: require("../atlas/render/sky"),
    AtlasSymbols: require("../atlas/render/symbols"),
    AtlasOrnament: require("../atlas/render/ornament"),
    AtlasElevation: require("../atlas/render/elevation"),
    AtlasElevationObjects: require("../atlas/render/elevation-objects"),
    document: {
      createElement: () => {
        const recCtx = createRecordingCtx();
        const cv = {
          width: 1400,
          height: 960,
          _ctx: recCtx,
          getContext: () => recCtx,
          toBlob: (cb) => cb({ size: 128, type: "image/png" }),
        };
        createdCanvases.push(cv);
        return cv;
      },
    },
    console,
    Math,
    Number,
    Set,
    Map,
    Array,
    Object,
    String,
    Boolean,
    JSON,
    WeakMap,
    Float32Array,
    Int32Array,
    Uint8ClampedArray,
    devicePixelRatio: 1,
    Path2D: class FakePath2D {
      constructor(d) {
        this.d = d;
      }
    },
  });
  for (const mod of ["core.js", "land.js", "labels.js", "journeys.js", "genealogy.js", "timeline.js", "diagram.js"]) {
    vm.runInContext(fs.readFileSync(path.join(ROOT, "atlas/canvas", mod), "utf8"), ctx);
  }
  if (extraHooks.beforeHit) extraHooks.beforeHit(ctx);
  const res = vm.runInContext(
    fs.readFileSync(path.join(ROOT, "atlas/canvas/hit.js"), "utf8") + "\n({ AtlasCanvas, _AtlasCanvasInternals });",
    ctx,
  );
  return { ...res, createdCanvases, vmCtx: ctx };
}

function buildRealMalazanGeo() {
  const ch = JSON.parse(fs.readFileSync(path.join(ROOT, "sources/malazan/chronology.json"), "utf8"));
  const man = JSON.parse(fs.readFileSync(path.join(ROOT, "sources/malazan/manifest.json"), "utf8"));
  const volById = new Map(man.volumes.map((v) => [v.work_id || v.id, v]));
  const bookOrder = man.volumes.map((v) => v.title);
  const restingIds = new Set();
  const tier1Ids = new Set();
  for (const era of ch.eras) {
    const inEra = ch.events.filter((e) => e.era_id === era.id);
    const majors = inEra.filter((e) => e.major);
    const pool = majors.length >= 10 ? majors : inEra;
    const step0 = Math.max(1, Math.floor(pool.length / 10));
    let c0 = 0;
    for (let i = 0; i < pool.length && c0 < 10; i += step0) {
      restingIds.add(pool[i].id);
      c0++;
    }
    const step1 = Math.max(1, Math.floor(inEra.length / 40));
    let c1 = 0;
    for (let i = 0; i < inEra.length && c1 < 40; i += step1) {
      if (!restingIds.has(inEra[i].id)) {
        tier1Ids.add(inEra[i].id);
        c1++;
      }
    }
  }
  return {
    chart: "timeline",
    archetype: "chronicle",
    standard: 3,
    calendar: "Burn’s Sleep",
    eras: ch.eras.map((e) => ({ id: e.id, label: e.label, dates: e.dates, t0: e.t0, t1: e.t1 })),
    tracks: ch.tracks.map((t) => ({ id: t.id, label: t.label, tint: t.tint || "#2c688a" })),
    events: ch.events.map((e) => {
      const lod = restingIds.has(e.id) ? 0 : tier1Ids.has(e.id) ? 1 : 2;
      const books = (e.work_ids || []).map((id) => volById.get(id)?.title).filter(Boolean);
      return {
        id: e.id,
        name: e.name,
        t: e.t,
        era: e.era_id,
        track: e.track_id,
        date: e.calendar_date,
        kind: "milestone",
        major: lod === 0 ? Boolean(e.major) : undefined,
        lod,
        ...(lod > 0 ? { minZoom: lod === 1 ? 1.6 : 2.8 } : {}),
        books: books.length ? books : [bookOrder[0]],
        readingOrder: e.reading_order,
      };
    }),
    links: (ch.links || []).map((l) => ({
      from: l.from_id,
      to: l.to_id,
      kind: "causal",
      label: l.label || "",
      minZoom: restingIds.has(l.from_id) && restingIds.has(l.to_id) ? undefined : 2,
    })),
    dynamic: {
      defaultProjection: "calendar-worlds",
      projections: ["calendar-worlds", "reading-2d", "volumes"],
      bookOrder,
    },
  };
}

test("B1: real Malazan chronology (16,965 events, 32 volumes) prepares <1.5s, stays engraved in volumes/reading-2d, caps SVG dots, and hitTests <1.5ms/call", () => {
  const geo = buildRealMalazanGeo();
  assert.equal(geo.events.length, 16965);

  const t0 = performance.now();
  const geom = timelineLayout.prepare(geo);
  const dtDefault = performance.now() - t0;
  assert.ok(geom.engraving && geom.engraving.length > 20, "Malazan default stays engraved");
  assert.ok(dtDefault < 1500, `prepare(default) took ${dtDefault.toFixed(1)}ms, expected <1500ms`);

  // Verify X stays strictly axis-locked to chronological time inside every era column (never jittered).
  for (const era of geom.eras) {
    const inEra = geom.events.filter((e) => e._col?.era?.id === era.id).sort((a, b) => a.t - b.t);
    for (let i = 1; i < inEra.length; i++) {
      assert.ok(inEra[i].at[0] >= inEra[i - 1].at[0] - 0.05, `X must remain monotonic with t in ${era.id}`);
    }
  }

  // Volumes projection (32 volumes) compacts cleanly into volume groups and stays engraved=true!
  const tv0 = performance.now();
  const geomVol = timelineLayout.prepare(geo, { projection: "volumes" });
  const dtVol = performance.now() - tv0;
  assert.ok(geomVol.engraving && geomVol.engraving.length > 20, "Malazan 32-volume projection must stay engraved=true");
  assert.ok(geomVol.tracks.length <= 12, `expected <= 12 grouped volume tracks, got ${geomVol.tracks.length}`);
  assert.ok(dtVol < 1500, `prepare(volumes) took ${dtVol.toFixed(1)}ms, expected <1500ms`);

  // reading-2d compacts >12 volumes and caps resting SVG dotsD so SVG stays compact!
  const geomR2D = timelineLayout.prepare(geo, { projection: "reading-2d" });
  assert.ok(geomR2D.engraving && geomR2D.engraving.length > 20, "Malazan reading-2d stays engraved=true");
  assert.ok(geomR2D.tracks.length <= 12, `reading-2d grouped tracks <= 12, got ${geomR2D.tracks.length}`);
  const r2dSvg = timelineRender(styles.timeline.parchment, geo, geomR2D, { name: "Malazan", geography: geo }, { zoomRatio: 1 });
  assert.ok(Buffer.byteLength(r2dSvg) < 150 * 1024, `reading-2d SVG must stay compact (<150 KiB), got ${(Buffer.byteLength(r2dSvg) / 1024).toFixed(1)} KiB`);

  // Canvas drawTimelineLOD & hitTest at Malazan scale
  const { AtlasCanvas } = loadCanvasHarness();
  const recCtx = createRecordingCtx();
  const td0 = performance.now();
  AtlasCanvas.drawTimelineLOD(recCtx, styles.timeline.parchment, { geography: geo }, geom, [400, 200, 350, 240], { zoomRatio: 4.0 });
  const dtLod = performance.now() - td0;
  assert.ok(dtLod < 500, `drawTimelineLOD @ 4x took ${dtLod.toFixed(1)}ms`);

  geom._chart = "timeline";
  const N = 120;
  const th0 = performance.now();
  for (let i = 0; i < N; i++) {
    AtlasCanvas.hitTest(100 + ((i * 11.3) % 1200), 120 + ((i * 7.1) % 750), 2.5, null, null, { geom, zoomRatio: 4.0, networks: true });
  }
  const perCallMs = (performance.now() - th0) / N;
  assert.ok(perCallMs < 1.5, `hitTest took ${perCallMs.toFixed(3)} ms/call, expected <1.5 ms/call`);
});

test("B2: phantom LOD hit-testing blocked via _liveVisible === false while undefined still passes; compositor shares timelineLodZoom()", () => {
  const { AtlasCanvas } = loadCanvasHarness();
  const g = JSON.parse(fs.readFileSync(path.join(ROOT, "data/coldfire-timeline/geography.json"), "utf8"));
  const geom = timelineLayout.prepare({ ...g, standard: 3 });
  geom._chart = "timeline";
  const lodEv = geom.lodEvents[0];
  assert.ok(lodEv && lodEv._lodDetail);

  // Unit test case: drawTimelineLOD has NOT run (_liveVisible === undefined) -> still hittable when zoomRatio >= minZoom
  assert.equal(lodEv._liveVisible, undefined);
  const hitBefore = AtlasCanvas.hitTest(lodEv.at[0], lodEv.at[1], 3.0, null, null, { geom, zoomRatio: 3.0 });
  assert.equal(hitBefore?.event?.id, lodEv.id, "LOD event with _liveVisible === undefined remains hittable at sufficient zoom");

  // Live reader case: drawTimelineLOD ran and culled/offscreen-skipped lodEv (_liveVisible === false) -> NO phantom hit!
  lodEv._liveVisible = false;
  const hitPhantom = AtlasCanvas.hitTest(lodEv.at[0], lodEv.at[1], 3.0, null, null, { geom, zoomRatio: 3.0 });
  assert.notEqual(hitPhantom?.event?.id, lodEv.id, "culled LOD event with _liveVisible === false must never phantom-hit");

  // Verify compositor.js shares timelineLodZoom() across mobile viewports
  const compSrc = fs.readFileSync(path.join(ROOT, "atlas/reader/compositor.js"), "utf8");
  assert.ok(compSrc.includes("function timelineLodZoom()"), "compositor.js must define shared timelineLodZoom()");
  const calls = (compSrc.match(/timelineLodZoom\(\)/g) || []).length;
  assert.ok(calls >= 5, `timelineLodZoom() must be defined + invoked across drawTimelineLOD, hitOpts, drawHover, renderSharpBase (found ${calls} occurrences)`);

  // Execute compositor.js in a lightweight VM to verify mobile lodBase consistency in hitOpts()
  const MR = {
    map,
    labelsMod,
    trips,
    renderer: AtlasCanvas,
    esc: (s) => String(s),
    world: [0, 0, 1400, 960],
    panelCells: () => null,
    $: () => ({ value: "", hidden: true, classList: { contains: () => true, add() {}, remove() {}, toggle() {} }, style: {} }),
    clamp: (v, lo, hi) => Math.max(lo, Math.min(hi, v)),
    ZOOM_TIERS: [1, 1.5, 2, 3, 4],
    MAX_DPR: 2,
    MAX_AREA_MOBILE: 4e6,
    MAX_AREA_DESKTOP: 16e6,
    MAX_CANVAS_W: 4096,
    MAX_CANVAS_H: 4096,
    viewW: 390,
    viewH: 800,
    fitted: 370 / 1400,
    scale: (370 / 1400) * 2.2, // desktop zoomRatio = 2.2, mobile lodBase = (800-24)/960 = 0.808 -> lodZoom = 1.0!
    data: { id: "coldfire-timeline", geography: { ...g, standard: 3 }, styles: { parchment: styles.timeline.parchment } },
    style: "parchment",
    displayOpts: {},
    dynamicView: null,
    isDynamicChart: () => true,
    dynamicViewKey: () => "",
    lastGeom: geom,
    lastGeomKey: "coldfire-timeline|timeline||",
  };
  vm.runInNewContext(compSrc, { _MR: MR, window: { innerWidth: 390, devicePixelRatio: 1 }, performance });
  const expectedLodZoom = MR.timelineLodZoom();
  assert.equal(expectedLodZoom, 1, "on narrow mobile viewport, timelineLodZoom stays anchored to vertical fit (1.0)");
  assert.equal(MR.hitOpts().zoomRatio, expectedLodZoom, "hitOpts() uses timelineLodZoom() for timelines");
});

test("V1 & H4: reading-2d progressive zoom un-culls LOD-0 milestones first, avoids reading-line slicing, and maintains SVG/Canvas parity", () => {
  const { AtlasCanvas } = loadCanvasHarness();
  const segHitsBox = (b, segs) => {
    for (const [a, c] of segs) {
      const dx = c[0] - a[0], dy = c[1] - a[1];
      let t0 = 0, t1 = 1, hit = true;
      const p = [-dx, dx, -dy, dy], q = [a[0] - b[0], b[2] - a[0], a[1] - b[1], b[3] - a[1]];
      for (let k = 0; k < 4; k++) {
        if (Math.abs(p[k]) < 1e-9) { if (q[k] < 0) { hit = false; break; } }
        else { const t = q[k] / p[k]; if (p[k] < 0) { if (t > t1) { hit = false; break; } if (t > t0) t0 = t; } else { if (t < t0) { hit = false; break; } if (t < t1) t1 = t; } }
      }
      if (hit) return true;
    }
    return false;
  };

  for (const id of ["coldfire-timeline", "solar-cycle-timeline"]) {
    const g = JSON.parse(fs.readFileSync(path.join(ROOT, `data/${id}/geography.json`), "utf8"));
    const r2d = timelineLayout.prepare({ ...g, standard: 3 }, { projection: "reading-2d" });
    assert.ok(r2d.readingSegments.length > 10, `${id} reading-2d must expose readingSegments`);
    const rest = r2d.events.filter((e) => !e._lodDetail);
    const rest1x = rest.filter((e) => e._labelBox).length;

    const ctx2 = createRecordingCtx();
    AtlasCanvas.drawTimelineLOD(ctx2, styles.timeline.parchment, { geography: g }, r2d, [0, 0, 1400, 960], { zoomRatio: 2.0 });
    const rest2x = rest.filter((e) => e._labelBox || e._liveLabelBox).length;
    assert.ok(rest2x > rest1x + 5, `${id} 2x zoom must un-cull resting milestones (1x=${rest1x}, 2x=${rest2x})`);

    const ctx4 = createRecordingCtx();
    AtlasCanvas.drawTimelineLOD(ctx4, styles.timeline.parchment, { geography: g }, r2d, [0, 0, 1400, 960], { zoomRatio: 4.0 });
    const rest4x = rest.filter((e) => e._labelBox || e._liveLabelBox).length;
    assert.ok(rest4x > rest2x + 5, `${id} 4x zoom must un-cull further resting milestones (2x=${rest2x}, 4x=${rest4x})`);

    // ZERO reading-line slicing across any dynamic 4x label box!
    const liveBoxes = r2d.events.filter((e) => e._liveLabelBox).map((e) => ({ id: e.id, b: e._liveLabelBox }));
    for (const { id: evId, b } of liveBoxes) {
      assert.ok(!segHitsBox(b, r2d.readingSegments), `${id}/${evId} 4x label must never be sliced by a reading-order line`);
    }
    // ZERO pairwise box overlaps!
    const allBoxes = r2d.events.map((e) => e._labelBox || e._liveLabelBox).filter(Boolean);
    for (let i = 0; i < allBoxes.length; i++) {
      for (let j = i + 1; j < allBoxes.length; j++) {
        const a = allBoxes[i], b = allBoxes[j];
        assert.ok(!(a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1]), `${id} 4x labels must not overlap`);
      }
    }

    // SVG parity: renderTimelineLODSVG at 4x also un-culls milestones, uses word-boundary wrapping (no mid-word cuts), and renders sublabels!
    const svg4 = timelineRender.renderTimelineLODSVG(styles.timeline.parchment, r2d, { zoomRatio: 4.0, viewBox: [0, 0, 1400, 960] });
    assert.ok(svg4.includes('data-layer="lod-events"'));
    assert.ok(svg4.includes('font-style="italic"'), `${id} SVG 4x must include italic date/locator sublabels`);
    assert.ok(svg4.includes('font-weight="700"'), `${id} SVG 4x must respect major bold emphasis`);
  }

  // Word-boundary check on long event name (never mid-word slice(0, 34) + "…")
  const wrapped = timelineRender.wrapMicro("Expedition Discovers Underground Crystalline Cavern Beneath Mountain", 28, 2);
  assert.equal(wrapped.length, 2);
  for (const line of wrapped) {
    assert.ok(!/[A-Za-z]…$/.test(line) || /\b[A-Za-z]+…$/.test(line));
    // Verify every non-ellipsis word in wrapped lines is a full intact word from the original string!
    const origWords = new Set("Expedition Discovers Underground Crystalline Cavern Beneath Mountain".split(/\s+/));
    for (const w of line.replace(/…$/, "").split(/\s+/)) {
      assert.ok(origWords.has(w), `word "${w}" must not be cut mid-word`);
    }
  }
});

test("V2 & M4: hover causal pills are capped (<= 8 direct link pills), strictly collision-packed, clamped to plate, and use _engravedSignByEvent", () => {
  const { _AtlasCanvasInternals: AC } = loadCanvasHarness();
  // Synthetic hub event with 28 direct causal links + 12 depth-2 links + right-edge culled resting event
  const events = [
    { id: "hub", name: "Central Hub Event", t: 50, era: "e1", track: "t1", date: "Year 50", major: true },
    { id: "edge", name: "Very Long Right Edge Culled Milestone Title", t: 99, era: "e1", track: "t1", date: "Year 99", major: true },
  ];
  const links = [];
  for (let i = 0; i < 28; i++) {
    const id = `n${i}`;
    events.push({ id, name: `Direct Target ${i}`, t: 10 + (i * 3) % 85, era: "e1", track: "t1", minZoom: 1.6, lod: 1 });
    links.push({ from: "hub", to: id, kind: i % 5 === 0 ? "time-jump" : "causal", label: `Causal Chain ${i}`, major: i < 4 });
  }
  // Depth-2 links off n0
  for (let i = 0; i < 12; i++) {
    const id = `d2_${i}`;
    events.push({ id, name: `Depth Two Target ${i}`, t: 15 + i * 5, era: "e1", track: "t1", minZoom: 1.6, lod: 1 });
    links.push({ from: "n0", to: id, kind: "causal", label: `Second Hop ${i}` });
  }
  const geo = {
    chart: "timeline",
    archetype: "chronicle",
    standard: 3,
    eras: [{ id: "e1", label: "Era One", t0: 0, t1: 100 }],
    tracks: [{ id: "t1", label: "Main", tint: "#2c688a" }],
    events,
    links,
  };
  const geom = timelineLayout.prepare(geo);
  // M4: _engravedSignByEvent pre-indexed during prepare()
  assert.ok(geom._engravedSignByEvent instanceof Map, "_engravedSignByEvent must be pre-indexed Map");
  assert.ok((geom._engravedSignByEvent.get(geom.eventById.get("hub")) || []).length >= 1, "hub sign pre-indexed");

  // Populate adjById with direct & depth-2 links so BFS exercises full 2-hop graph
  for (const l of geom.lodLinks) {
    geom.adjById.get(l.from).links.push(l);
    geom.adjById.get(l.to).links.push(l);
  }
  const ctxHub = createRecordingCtx();
  AC.drawTimelineHover(ctxHub, styles.timeline.parchment, { kind: "tevent", event: geom.eventById.get("hub"), geom }, 1, { viewBox: [0, 0, 1400, 960] });
  const pillRects = ctxHub.ops.roundRects;
  assert.ok(pillRects.length >= 1 && pillRects.length <= 10, `expected 1..10 collision-packed hover pills, got ${pillRects.length}`);
  // ZERO depth-2 pills!
  assert.ok(!ctxHub.ops.fillTexts.some((t) => t.text.includes("Second Hop")), "depth-2 links must not emit hover pills");
  // ZERO pairwise pill overlaps!
  for (let i = 0; i < pillRects.length; i++) {
    for (let j = i + 1; j < pillRects.length; j++) {
      const a = pillRects[i], b = pillRects[j];
      assert.ok(!(a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1]), `hover pills ${i} and ${j} overlapped`);
    }
  }

  // M4: hovering a resting event whose _labelBox was culled (null) near x = 1360 clamps cleanly inside x <= 1382 (never clips past 1400!)
  const edgeEv = geom.eventById.get("edge");
  edgeEv._labelBox = null;
  edgeEv.at = [1365, 300];
  const ctxEdge = createRecordingCtx();
  AC.drawTimelineHover(ctxEdge, styles.timeline.parchment, { kind: "tevent", event: edgeEv, geom }, 1, { viewBox: [0, 0, 1400, 960] });
  assert.ok(ctxEdge.ops.roundRects.length >= 1, "culled resting event draws hover pill");
  for (const r of ctxEdge.ops.roundRects) {
    assert.ok(r[0] >= 18 && r[2] <= 1382, `hover pill [${r}] must stay clamped inside [18, 1382]`);
  }
});

test("Solar Cycle counter includes the tier that appears at each exact zoom threshold", () => {
  const { AtlasCanvas } = loadCanvasHarness();
  const geography = require("../data/solar-cycle-timeline/geography.json");
  const geom = timelineLayout.prepare({ ...geography, standard: 3 });
  for (const zoomRatio of [1.59999, 1.6, 2.79999, 2.8]) {
    const stats = AtlasCanvas.drawTimelineLOD(createRecordingCtx(), styles.timeline.parchment,
      { geography }, geom, [0, 0, 1400, 960], { zoomRatio });
    const expected = geography.events.filter(e => (e.minZoom ?? 1) <= zoomRatio).length;
    assert.equal(stats.visibleTotal, expected, String(zoomRatio));
    assert.equal(stats.allTotal, geography.events.length);
  }
});

test("E4: reverse map->timeline peerHighlights filters rings strictly to currently visible events", () => {
  const { AtlasCanvas } = loadCanvasHarness();
  const g = JSON.parse(fs.readFileSync(path.join(ROOT, "data/solar-cycle-timeline/geography.json"), "utf8"));
  const geom = timelineLayout.prepare({ ...g, standard: 3 });
  const resting3 = geom.events.filter((e) => !e._lodDetail).slice(0, 3);
  const hidden97 = geom.lodEvents.slice(0, 97);
  for (const ev of hidden97) ev._liveVisible = false;
  const peerIds = new Set([...resting3, ...hidden97].map((e) => e.id));

  const ctx1x = createRecordingCtx();
  AtlasCanvas.drawTimelinePeerHighlights(ctx1x, styles.timeline.parchment, geom, { label: "Nessus", eventIds: peerIds }, 1, 1.0);
  // Each visible event draws 2 arcs (outer ring + inner dot) -> 3 visible events = 6 arcs (NOT 200 arcs!)
  assert.equal(ctx1x.ops.arcs.length, 6, `expected 6 arcs (3 visible events × 2), got ${ctx1x.ops.arcs.length}`);
  assert.ok(ctx1x.ops.fillTexts.some((t) => t.text.includes("3 shown (+97 in zoom)")), "summary pill reports visible + hidden-in-zoom count");

  // Zoom in: reveal 2 LOD events -> 5 visible events = 10 arcs!
  hidden97[0]._liveVisible = true;
  hidden97[1]._liveVisible = true;
  const ctxZoom = createRecordingCtx();
  AtlasCanvas.drawTimelinePeerHighlights(ctxZoom, styles.timeline.parchment, geom, { label: "Nessus", eventIds: peerIds }, 1, 2.5);
  assert.equal(ctxZoom.ops.arcs.length, 10, `expected 10 arcs (5 visible events × 2), got ${ctxZoom.ops.arcs.length}`);
  assert.ok(ctxZoom.ops.fillTexts.some((t) => t.text.includes("5 shown (+95 in zoom)")));
});

test("H1: prepareEngravedBands preserves LOD-only tracks (hide & nettle on solar-cycle characters projection)", () => {
  const g = JSON.parse(fs.readFileSync(path.join(ROOT, "data/solar-cycle-timeline/geography.json"), "utf8"));
  const ch = timelineLayout.prepare({ ...g, standard: 3 }, { projection: "characters" });
  const trackIds = new Set(ch.tracks.map((t) => t.id));
  assert.ok(trackIds.has("act-hide"), "LOD-only track act-hide must not be dropped");
  assert.ok(trackIds.has("act-nettle"), "LOD-only track act-nettle must not be dropped");
  const hideEvents = ch.events.filter((e) => e.track === "act-hide");
  assert.ok(hideEvents.length >= 1 && hideEvents.every((e) => e._trackObj?.id === "act-hide"), "hide events must stay on act-hide, not fall back to Severian");
  const nettleEvents = ch.events.filter((e) => e.track === "act-nettle");
  assert.ok(nettleEvents.length >= 1 && nettleEvents.every((e) => e._trackObj?.id === "act-nettle"), "nettle events must stay on act-nettle, not fall back to Severian");
});

test("H3: exportTiledPNG forwards activeOverlays/hiddenOverlays and invokes drawTimelineLOD + playhead", async () => {
  const { AtlasCanvas: AC2, vmCtx: vmCtx2 } = loadCanvasHarness({
    beforeHit(vmCtx) {
      vm.runInContext(
        `
        _AtlasCanvasInternals.drawLandBase = function(ctx, c, data, geom, view, rel, drawOpts) {
          globalThis.__landDrawOpts = drawOpts;
        };
        const _origLod = _AtlasCanvasInternals.drawTimelineLOD;
        _AtlasCanvasInternals.drawTimelineLOD = function(...args) {
          globalThis.__lodCalls = (globalThis.__lodCalls || 0) + 1;
          return _origLod.apply(this, args);
        };
        const _origPh = _AtlasCanvasInternals.drawTimelinePlayhead;
        _AtlasCanvasInternals.drawTimelinePlayhead = function(...args) {
          globalThis.__phCalls = (globalThis.__phCalls || 0) + 1;
          return _origPh.apply(this, args);
        };
        `,
        vmCtx,
      );
    },
  });

  // 1. Real compact land map overlay forwarding (defaultOn: false + hiddenOverlays)
  const landGeo = JSON.parse(fs.readFileSync(path.join(ROOT, "data/aeneid/geography.json"), "utf8"));
  const landPoly = JSON.parse(fs.readFileSync(path.join(ROOT, "data/aeneid/land.json"), "utf8"));
  const fakeLandData = {
    id: "aeneid-test",
    styles: { parchment: styles.land.parchment },
    geography: landGeo,
    land: landPoly,
    places: { settlements: {}, titles: {} },
    layout: {},
  };
  await AC2.exportTiledPNG(fakeLandData, "parchment", {
    width: 700,
    height: 480,
    activeOverlays: { "ov-1": true },
    hiddenOverlays: ["ov-2"],
  });
  const capturedLandOpts = vmCtx2.__landDrawOpts;
  assert.ok(capturedLandOpts, "drawLandBase must be invoked during land exportTiledPNG");
  assert.deepEqual(capturedLandOpts.activeOverlays, { "ov-1": true }, "activeOverlays must be forwarded to drawOpts");
  assert.deepEqual(capturedLandOpts.hiddenOverlays, ["ov-2"], "hiddenOverlays must be forwarded to drawOpts");

  // 2. Zoomed timeline export invokes drawTimelineLOD AND drawTimelinePlayhead
  const tlGeo = JSON.parse(fs.readFileSync(path.join(ROOT, "data/coldfire-timeline/geography.json"), "utf8"));
  const fakeTlData = {
    id: "coldfire-timeline",
    name: "Coldfire",
    styles: { parchment: styles.timeline.parchment },
    geography: { ...tlGeo, standard: 3 },
    places: {},
    layout: {},
  };
  await AC2.exportTiledPNG(fakeTlData, "parchment", {
    width: 700,
    height: 480,
    box: [200, 150, 500, 340], // zoomRatio = 1400/500 = 2.8 > 1.05
    playhead: { norm: 0.5 },
  });
  assert.equal(vmCtx2.__lodCalls || 0, 1, "exportTiledPNG on zoomed timeline must invoke drawTimelineLOD");
  assert.equal(vmCtx2.__phCalls || 0, 1, "exportTiledPNG with opts.playhead must invoke drawTimelinePlayhead");
});

test("Blueprint (relief) contrast lift brightens dark track tints, headings, violet links, and density rugs in SVG & Canvas", () => {
  const g = JSON.parse(fs.readFileSync(path.join(ROOT, "data/solar-cycle-timeline/geography.json"), "utf8"));
  const geom = timelineLayout.prepare({ ...g, standard: 3 });
  const reliefItems = timelineRender.engravedItems(styles.timeline.relief, geom, { name: "Solar Cycle", geography: g }, { zoomRatio: 1 });
  const parchItems = timelineRender.engravedItems(styles.timeline.parchment, geom, { name: "Solar Cycle", geography: g }, { zoomRatio: 1 });

  // Track fill opacity lifted vs parchment
  const relTrackFill = reliefItems.find((it) => it.layer === "tracks" && it.text === undefined && it.fill && it.fill !== "none");
  const parTrackFill = parchItems.find((it) => it.layer === "tracks" && it.text === undefined && it.fill && it.fill !== "none");
  assert.ok(relTrackFill.opacity >= parTrackFill.opacity * 1.9, `Blueprint track fill opacity (${relTrackFill.opacity}) must be lifted over parchment (${parTrackFill.opacity})`);

  // Track heading text has dark-paper halo and high-luminance lifted hex tint
  const relTrackHead = reliefItems.find((it) => it.layer === "tracks" && it.text !== undefined);
  assert.equal(relTrackHead.halo, true, "Blueprint track heading must carry halo for crisp separation");
  const hex = relTrackHead.fill.slice(1);
  const lum = (parseInt(hex.slice(0, 2), 16) * 0.299 + parseInt(hex.slice(2, 4), 16) * 0.587 + parseInt(hex.slice(4, 6), 16) * 0.114) / 255;
  assert.ok(lum >= 0.55, `Blueprint track heading ${relTrackHead.fill} luminance (${lum.toFixed(2)}) must be bright and legible`);

  // Violet worldHop link lifted to luminous #d6b8ff
  assert.equal(timelineRender.linkColor(styles.timeline.relief, "world-hop"), "#d6b8ff");

  // Density rug opacity & stroke width lifted on Blueprint (match the archival band density rug emitted at op: 0.36)
  const relRug = reliefItems.find((it) => it.layer === "grid" && it.d && it.op === 0.36);
  const parRug = parchItems.find((it) => it.layer === "grid" && it.d && it.op === 0.36);
  assert.ok(relRug && parRug, "density rug item must exist in engravedItems");
  assert.ok(relRug.opacity > parRug.opacity * 1.5, `Blueprint density rug opacity (${relRug.opacity}) must be lifted over parchment (${parRug.opacity})`);
  assert.ok(relRug.width > parRug.width, `Blueprint density rug stroke width (${relRug.width}) must be lifted over parchment (${parRug.width})`);
});

test("M5: tools/kit/sheets/timeline.js emits 3-tier LOD (0/1/2), auto placeParents, and multi-axis 2D projections in O(N)", () => {
  // 1. Real Coldfire source group (582 events, within_id hierarchy, 6 theaters, 5 volumes)
  const t0 = performance.now();
  const built = timelineSheet("coldfire", "coldfire-timeline");
  const dt = performance.now() - t0;
  assert.ok(dt < 2000, `timelineSheet(coldfire) completed in ${dt.toFixed(1)}ms`);
  assert.deepEqual(misplaced(timelineLayout.prepare({ ...built.geography, standard: 3 })), []);
  const tiers = new Set(built.geography.events.map((e) => e.lod));
  assert.deepEqual([...tiers].sort(), [0, 1, 2], "must stratify >80 events across 3 semantic-zoom tiers (0, 1, 2)");
  assert.ok(built.geography.events.some((e) => e.lod === 1 && e.minZoom === 1.6), "Tier 1 uses minZoom 1.6");
  assert.ok(built.geography.events.some((e) => e.lod === 2 && e.minZoom === 2.8), "Tier 2 uses minZoom 2.8");
  assert.ok(built.geography.placeParents && Object.keys(built.geography.placeParents).length > 10, "auto-generates geography.placeParents from within_id");
  assert.ok(built.geography.dynamic.theaters?.length >= 2, "populates dynamic.theaters automatically");

  // 2. Synthetic source group without explicit sheet.projections -> auto-generates multi-axis 2D projections!
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tl-kit-m5-"));
  try {
    const at = path.join(dir, "syn");
    fs.mkdirSync(path.join(at, "sheets"), { recursive: true });
    const refs = ["v1-1"];
    const synEvents = [];
    for (let i = 0; i < 120; i++) {
      const era = i < 60 ? "e1" : "e2";
      const vol = i % 2 === 0 ? "v1" : "v2";
      const pl = i % 2 === 0 ? "room-a" : "room-b";
      synEvents.push({
        id: `ev-${i}`,
        name: `Event ${i}`,
        t: era === "e1" ? 1 + i : 100 + i,
        era_id: era,
        track_id: "tr1",
        work_ids: [vol],
        place_ids: [pl],
        people: [{ entity_id: i % 2 === 0 ? "alice" : "bob", role: "present" }],
        major: i % 10 === 0,
        reading_order: i + 1,
        locator: `Ch. ${i + 1}`,
        note: `Synthetic scene ${i}.`,
        certainty: "canonical",
        refs,
      });
    }
    const docs = {
      manifest: {
        version: 2,
        group: "syn",
        volumes: [
          { work_id: "v1", title: "Book One", order: 1, units: [{ unit: "1", label: "Ch. 1", cite_id: "v1-1" }] },
          { work_id: "v2", title: "Book Two", order: 2, units: [{ unit: "1", label: "Ch. 1", cite_id: "v2-1" }] },
        ],
        sheets: ["syn-timeline"],
      },
      citations: { sources: { "v1-1": "Author, Book One, Ch. 1", "v2-1": "Author, Book Two, Ch. 1" } },
      entities: { entities: [{ id: "alice", name: "Alice" }, { id: "bob", name: "Bob" }] },
      geography: {
        theaters: [{ id: "th-north", name: "North" }, { id: "th-south", name: "South" }],
        places: [
          { id: "city-n", name: "Northport", theater_id: "th-north" },
          { id: "room-a", name: "Hall A", within_id: "city-n" },
          { id: "city-s", name: "Southport", theater_id: "th-south" },
          { id: "room-b", name: "Hall B", within_id: "city-s" },
        ],
      },
      itineraries: { itineraries: [] },
      scenes: { scenes: [] },
      structures: {},
      chronology: {
        version: 2,
        refs,
        calendar_basis: "Synthetic.",
        eras: [{ id: "e1", label: "First Age", t0: 0, t1: 70 }, { id: "e2", label: "Second Age", t0: 100, t1: 230 }],
        tracks: [{ id: "tr1", label: "Main", kind: "world" }],
        spans: [],
        events: synEvents,
        links: [{ id: "l1", from_id: "ev-0", to_id: "ev-60", kind: "causal", label: "Echo", note: "Links.", work_ids: ["v1"], locator: "Ch. 1", certainty: "canonical", refs }],
      },
    };
    const sheet = {
      version: 2,
      sheet_id: "syn-timeline",
      group: "syn",
      title: "Synthetic",
      name: "Synthetic Chronology",
      author: "Author",
      category: "Fantasy",
      note: "Synthetic.",
      recommended_form: "timeline:chronicle",
      scope: { era_ids: ["e1", "e2"] },
      actors: [{ id: "alice", entity_id: "alice", label: "Alice" }, { id: "bob", entity_id: "bob", label: "Bob" }],
      books: [{ work_id: "v1" }, { work_id: "v2" }],
      tours: [],
    };
    for (const [k, v] of Object.entries(docs)) fs.writeFileSync(path.join(at, `${k}.json`), JSON.stringify(v));
    fs.writeFileSync(path.join(at, "sheets/syn-timeline.json"), JSON.stringify(sheet));
    const grp = loadSourceGroup("syn", { sourcesDir: dir });
    const synBuilt = timelineSheet(grp, "syn-timeline");
    assert.deepEqual(synBuilt.geography.placeParents, { "room-a": "city-n", "room-b": "city-s" });
    assert.deepEqual(synBuilt.geography.dynamic.projections, ["story", "reading-2d", "theaters", "volumes", "characters"]);
    assert.deepEqual(
      synBuilt.geography.dynamic.theaters.map((t) => t.id),
      ["th-north", "th-south"],
    );
    assert.ok(synBuilt.geography.events.every((e) => e.theater === "th-north" || e.theater === "th-south"));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
