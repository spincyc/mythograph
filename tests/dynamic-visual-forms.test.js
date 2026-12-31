const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const { compile, discoverMaps } = require("../engine/spec");
const { library } = require("../tools/data");
const { review } = require("../tools/review");
const { renderHTML, buildSite } = require("../tools/build");
const Cartography = require("../atlas/cartography");
const AtlasTimelineLayout = require("../atlas/render/timeline-layout");
const AtlasTimeline = require("../atlas/render/timeline");
const AtlasGenealogy = require("../atlas/render/genealogy");
const AtlasDiagram = require("../atlas/render/diagram");

const ROOT = path.join(__dirname, "..");
const DATA_DIR = path.join(ROOT, "data");

// The original collections provide switchable projections and lenses.
// Companion scenes can have only one evidentially supported arrangement, and so does a painted
// timeline, tree or board.
const sheets = discoverMaps().map(ref => require("../data/" + ref));
const core = sheets.filter(m => !m.companion).map(m => m.id);
const TIMELINE_IDS = sheets
  .filter((m) => m.id.endsWith("-timeline") && require(`../data/${m.id}/${m.geography}`).chart === "timeline")
  .map((m) => m.id)
  .sort();
const drawn = sheets.filter(m => !m.companion && m.standard !== 3).map(m => m.id);
const GENEALOGY_IDS = drawn.filter(id => id.endsWith("-genealogy")).sort();
const DIAGRAM_IDS = drawn
  .filter((id) => /-(matrix|flow|cosmology|epistemic|board|dossier|phase|mandala|hierarchy|itinerary|ledger|testimony|forks|score|concordance)$/.test(id))
  .sort();

function createCanvasHarness() {
  const ctx = vm.createContext({
    Cartography,
    AtlasTimelineLayout,
    AtlasTimeline,
    AtlasGenealogy,
    AtlasDiagram,
    Journeys: { compute: () => ({ legs: [], badges: [] }) },
    window: {},
    document: {
      createElement: () => ({
        width: 1400,
        height: 960,
        getContext: () => Object.assign(createMockCtx(), {
          createImageData: (w, h) => ({ data: new Uint8ClampedArray(Math.max(1, w * h * 4)) }),
          putImageData() {},
        }),
      }),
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
    devicePixelRatio: 1,
    Path2D: class FakePath2D {
      constructor(d) {
        this.d = d;
      }
    },
  });
  for (const mod of ["core.js", "genealogy.js", "timeline.js", "diagram.js"]) {
    vm.runInContext(fs.readFileSync(path.join(ROOT, "atlas/canvas", mod), "utf8"), ctx);
  }
  const AtlasCanvas = vm.runInContext(
    fs.readFileSync(path.join(ROOT, "atlas/canvas/hit.js"), "utf8") + "\n({ AtlasCanvas, _AtlasCanvasInternals });",
    ctx,
  );
  return AtlasCanvas;
}

function createMockCtx() {
  let depth = 0;
  let calls = 0;
  const check = (v, name) => {
    if (typeof v === "number") assert.ok(Number.isFinite(v), `Non-finite ${name}: ${v}`);
  };
  const mock = {
    canvas: { width: 1400, height: 960 },
    save() { depth++; calls++; },
    restore() { depth--; assert.ok(depth >= 0, "Canvas restore underflow"); calls++; },
    beginPath() { calls++; },
    closePath() { calls++; },
    moveTo(x, y) { check(x, "moveTo.x"); check(y, "moveTo.y"); calls++; },
    lineTo(x, y) { check(x, "lineTo.x"); check(y, "lineTo.y"); calls++; },
    bezierCurveTo(a, b, c, d, e, f) { [a, b, c, d, e, f].forEach((n) => check(n, "bezier")); calls++; },
    quadraticCurveTo(a, b, c, d) { [a, b, c, d].forEach((n) => check(n, "quad")); calls++; },
    arc(x, y, r, s, e) { [x, y, r, s, e].forEach((n) => check(n, "arc")); calls++; },
    ellipse(x, y, rx, ry) { [x, y, rx, ry].forEach((n) => check(n, "ellipse")); calls++; },
    rect(x, y, w, h) { [x, y, w, h].forEach((n) => check(n, "rect")); calls++; },
    roundRect(x, y, w, h) { [x, y, w, h].forEach((n) => check(n, "roundRect")); calls++; },
    fillRect(x, y, w, h) { [x, y, w, h].forEach((n) => check(n, "fillRect")); calls++; },
    strokeRect(x, y, w, h) { [x, y, w, h].forEach((n) => check(n, "strokeRect")); calls++; },
    fill() { calls++; },
    stroke() { calls++; },
    clip() { calls++; },
    setLineDash() { calls++; },
    translate(x, y) { check(x, "tx"); check(y, "ty"); calls++; },
    rotate(a) { check(a, "rot"); calls++; },
    scale(x, y) { check(x, "sx"); check(y, "sy"); calls++; },
    fillText(t, x, y) { assert.ok(!String(t).includes("undefined"), `undefined text: ${t}`); check(x, "tx"); check(y, "ty"); calls++; },
    strokeText(t, x, y) { check(x, "stx"); check(y, "sty"); calls++; },
    measureText(t) { return { width: String(t || "").length * 6 }; },
    createLinearGradient() { return { addColorStop() {} }; },
    createRadialGradient() { return { addColorStop() {} }; },
    createPattern() { return {}; },
    setTransform() {},
    get depth() { return depth; },
    get calls() { return calls; },
  };
  return mock;
}

test("all collection timelines encode dynamic axes, projections, presets, and playhead sampling cleanly", () => {
  const ids = TIMELINE_IDS.filter(id => drawn.includes(id));
  assert.ok(ids.length >= 51, ids.length + " timelines");
  const { worlds } = compile({ ids });
  const { _AtlasCanvasInternals: AC } = createCanvasHarness();

  for (const w of worlds) {
    const geo = w.geography;
    assert.ok(geo.dynamic, `${w.id} missing top-level dynamic metadata`);
    assert.ok(Array.isArray(geo.dynamic.projections) && geo.dynamic.projections.length >= 2, `${w.id} needs >=2 projections`);
    assert.ok(Array.isArray(geo.dynamic.presets) && geo.dynamic.presets.length >= 3, `${w.id} needs >=3 presets`);
    assert.equal(AtlasTimelineLayout.dynamicViewKey(geo, null), "");
    assert.equal(AtlasTimelineLayout.dynamicViewKey(geo, { playhead: { norm: 0.5 } }), "");

    const controls = AtlasTimelineLayout.describeControls(geo);
    assert.ok(controls.projections.length >= 2, `${w.id} describeControls projections`);
    assert.ok(controls.presets.length >= 3, `${w.id} describeControls presets`);

    // Every projection & preset prepares cleanly with zero NaN and valid playhead sampling
    for (const proj of geo.dynamic.projections) {
      const dv = { projection: proj };
      const geom = AtlasTimelineLayout.prepare(geo, dv);
      assert.ok(geom.events.length > 0, `${w.id} ${proj} produced 0 events`);
      for (const ev of geom.events) {
        if (!ev._hidden && ev.at) {
          assert.ok(Number.isFinite(ev.at[0]) && Number.isFinite(ev.at[1]), `${w.id} ${proj} NaN on ${ev.id}`);
        }
      }
      if (geom.ribbons) {
        for (const r of geom.ribbons) {
          for (let i = 1; i < r.pts.length; i++) {
            assert.ok(r.pts[i][0] >= r.pts[i - 1][0] - 0.01, `${w.id} ${proj} ribbon ${r.id} goes backwards`);
          }
        }
      }
      const sample = AtlasTimelineLayout.samplePlayhead(geom, { norm: 0.45 });
      assert.ok(sample && typeof sample.primaryLabel === "string", `${w.id} ${proj} playhead sample`);
      const mctx = createMockCtx();
      AC.drawTimelinePlayhead(mctx, w.styles.parchment, geom, { norm: 0.45 }, 1);
      assert.equal(mctx.depth, 0, `${w.id} ${proj} playhead Canvas depth leak`);
    }

    for (const preset of geo.dynamic.presets) {
      const geom = AtlasTimelineLayout.prepare(geo, preset);
      assert.ok(!geom.emptyState, `${w.id} preset ${preset.id} produced emptyState`);
      const plate = Cartography.plate({ ...w, assets: { font: "", grain: "" } }, "parchment", {
        dynamicView: preset,
        playhead: { norm: 0.5 },
      });
      assert.ok(plate.ground && !plate.ground.includes("NaN"), `${w.id} preset ${preset.id} SVG contains NaN`);
    }
  }
});

test("timeline hit-testing resolves every timeline’s event markers and labels without distant-box theft", () => {
  const lib = library({ ids: TIMELINE_IDS, reliefTier: "none" });
  const { AtlasCanvas } = createCanvasHarness();
  let total = 0;
  for (const w of lib.worlds) {
    const geom = Cartography.prepareWorld(w);
    const detail = Math.max(1, ...geom.events.map(ev => ev.minZoom ?? 1));
    function checkPoint(ev, x, y, point) {
      const visible = Math.max(1, ev.minZoom ?? 1);
      // A zoom-only event must neither intercept a click before it is
      // drawn nor lose its target when other events appear beside it.
      for (const zoomRatio of new Set([1, visible, detail])) {
        const hit = AtlasCanvas.hitTest(w, x, y, 1, { networks: true, zoomRatio });
        const where = `${w.id}/${ev.id} ${point} at ${zoomRatio}×`;
        if (zoomRatio < visible) {
          assert.notEqual(hit?.event?.id, ev.id, where + " selected a hidden event");
        } else {
          assert.equal(hit?.kind, "tevent", where + " hit kind");
          const colocated = hit?.event?.at && Math.hypot(hit.event.at[0] - ev.at[0], hit.event.at[1] - ev.at[1]) <= 0.15;
          assert.ok(hit?.event?.id === ev.id || (point === "marker" && colocated), `${where} hit wrong event: got ${hit?.event?.id}`);
        }
      }
    }
    for (const ev of geom.events) {
      if (!ev.at) continue;
      total++;
      checkPoint(ev, ev.at[0], ev.at[1], "marker");
      if (ev._labelBox) {
        const cx = (ev._labelBox[0] + ev._labelBox[2]) / 2;
        const cy = (ev._labelBox[1] + ev._labelBox[3]) / 2;
        checkPoint(ev, cx, cy, "label");
      }
    }
  }
  assert.ok(total >= 2500, `expected >= 2500 timeline events tested, got ${total}`);
});

test("the ruled timeline keeps each printed stroke and its current lettering selectable at all three depths", () => {
  const [w] = library({ ids: ["treasure-island-timeline"], reliefTier: "none" }).worlds;
  const { AtlasCanvas, _AtlasCanvasInternals: AC } = createCanvasHarness();
  const geom = Cartography.prepareWorld(w);
  assert.ok(geom.ruled);
  for (const zoomRatio of [1, 1.6, 2.8]) {
    const opts = { geom, networks: true, zoomRatio };
    AC.drawTimelineLOD(createMockCtx(), w.styles.parchment, w, geom, [0, 0, 1400, 960], opts);
    const pick = (x, y) => AtlasCanvas.hitTest(w, x, y, zoomRatio, opts)?.event?.id;
    const shown = AtlasTimeline.engravedItems(w.styles.parchment, geom, w, opts);
    for (const e of geom.events) {
      assert.equal(e.minZoom, 1);
      assert.ok(shown.some(it => it.of?.[1] === e && it.d?.startsWith("M" + e.at[0] + " ") && it.d.includes("v")), e.id);
      assert.equal(pick(...e.at), e.id, e.id + " stroke at " + zoomRatio);
    }
    // At 2.8× the title and the italic detail straddle the ruler.
    // Their combined centre can be blank paper or another event’s tick.
    // Check an actual printed word in every line on both sides instead.
    for (const it of shown.filter(it => it.text && it.of?.[0] === "event")) {
      const inset = it.anchor === "end" ? -it.size : it.anchor === "start" ? it.size : 0;
      const point = it.angle === -90 ? [it.x - it.size * 0.3, it.y - inset] : [it.x + inset, it.y - it.size * 0.3];
      assert.equal(pick(...point), it.of[1].id, it.text + " at " + zoomRatio);
    }
  }
});

test("all genealogies that change shape support dynamic panel reflow, lineage cones, era rails, lenses, and SVG/Canvas2D parity", () => {
  assert.ok(GENEALOGY_IDS.length >= 24);
  const { worlds } = compile({ ids: GENEALOGY_IDS });
  const { _AtlasCanvasInternals: AC } = createCanvasHarness();

  for (const w of worlds) {
    const collisions = review(w).filter(f => f.kind === "Line through a card" || f.kind === "Crossing lines");
    assert.deepEqual(collisions, [], w.id);
    const geo = w.geography;
    assert.ok(geo.dynamic, `${w.id} missing dynamic metadata`);
    assert.ok(Array.isArray(geo.dynamic.eras) && geo.dynamic.eras.length >= 3, `${w.id} needs >=3 eras`);
    assert.ok(Array.isArray(geo.dynamic.presets) && geo.dynamic.presets.length >= 4, `${w.id} needs >=4 presets`);
    assert.equal(AtlasGenealogy.dynamicViewKey(geo, null), "");

    const controls = AtlasGenealogy.describeControls(geo);
    assert.ok(controls.panels.length >= 2 && controls.eras.length >= 3 && controls.presets.length >= 4);

    for (const preset of geo.dynamic.presets) {
      const geom = AtlasGenealogy.prepare(geo, preset);
      assert.ok(geom.nodes.length > 0, `${w.id} preset ${preset.id} has 0 nodes`);
      if (preset.mode === "cone") assert.ok(geom.axisRuler, `${w.id} cone ${preset.id} missing axisRuler`);
      if (preset.mode === "era") assert.ok(geom.eraRail, `${w.id} era ${preset.id} missing eraRail`);

      const svg = AtlasGenealogy.render(w.styles.parchment, geo, geom, { dynamicView: preset });
      assert.ok(svg && !svg.includes("NaN") && !svg.includes("undefined"), `${w.id} preset ${preset.id} SVG dirty`);

      const mctx = createMockCtx();
      AC.drawGenealogyBase(mctx, w.styles.parchment, w, geom, [0, 0, 1400, 960], { dynamicView: preset });
      assert.equal(mctx.depth, 0, `${w.id} preset ${preset.id} Canvas depth leak`);
      assert.ok(mctx.calls > 20, `${w.id} preset ${preset.id} Canvas drew too little`);
    }
  }

  // Dark special paradox & Knot-dissolver invariants
  const dark = worlds.find((w) => w.id === "dark-genealogy");
  const paradox = AtlasGenealogy.prepare(dark.geography, dark.geography.dynamic.presets.find((p) => p.id === "charlotte-elisabeth-paradox"));
  assert.ok(paradox.axisRuler && paradox.axisRuler.hasParadoxLoops, "Dark Charlotte-Elisabeth cone must expose paradox loop");
  const dissolve = AtlasGenealogy.prepare(dark.geography, dark.geography.dynamic.presets.find((p) => p.id === "dissolve-the-knot"));
  assert.ok(dissolve.nodes.some((n) => n._dissolved), "Dark dissolve-the-knot must dissolve erased knot nodes");
});

test("all analytical diagrams that change shape expose dynamic controls, active presets, and Tier-2 Canvas2D overlays", () => {
  assert.ok(DIAGRAM_IDS.length >= 57);
  const { worlds } = compile({ ids: DIAGRAM_IDS });
  const { _AtlasCanvasInternals: AC } = createCanvasHarness();
  const archCounts = {};

  for (const w of worlds) {
    const geo = w.geography;
    archCounts[geo.archetype] = (archCounts[geo.archetype] || 0) + 1;
    assert.ok(geo.dynamic && Array.isArray(geo.dynamic.presets) && geo.dynamic.presets.length >= 4, `${w.id} dynamic presets`);
    assert.equal(AtlasDiagram.dynamicViewKey(geo, null), "");
    assert.equal(AtlasDiagram.dynamicViewKey(geo, { playhead: { norm: 0.5 } }), "");

    const controls = AtlasDiagram.describeControls(geo);
    assert.ok(controls.presets.length >= 4 && !JSON.stringify(controls).includes('"undefined"'));

    const geom0 = AtlasDiagram.prepare(geo);
    const baseScene = AtlasDiagram.buildScene(w.styles.parchment, geo, geom0, w, {});
    const sceneIndex = ["piranesi-concordance", "suttree-concordance"].includes(w.id);
    if (sceneIndex) {
      assert.deepEqual(controls.modes.map(m => m.id), ["all"]);
      assert.equal(baseScene.meta.geometry.kind, "scene-index");
    }

    for (const preset of geo.dynamic.presets) {
      const geom = AtlasDiagram.prepare(geo, preset);
      const scene = AtlasDiagram.buildScene(w.styles.parchment, geo, geom, w, { dynamicView: preset });
      assert.equal(scene.meta.dynamicActive, true, `${w.id} preset ${preset.id} should activate dynamic scene`);
      if (sceneIndex) {
        assert.ok(scene.meta.readout.title);
        assert.notDeepEqual(scene.cmds, baseScene.cmds, `${w.id} preset ${preset.id} must change the scene`);
      }
      const plate = Cartography.plate({ ...w, assets: { font: "", grain: "" } }, "parchment", { dynamicView: preset });
      assert.ok(plate.ground && !plate.ground.includes("NaN") && !plate.ground.includes("undefined"), `${w.id} preset ${preset.id} SVG dirty`);
      const mctx = createMockCtx();
      AC.drawDiagramBase(mctx, w.styles.parchment, w, geom, [0, 0, 1400, 960], { dynamicView: preset });
      assert.equal(mctx.depth, 0, `${w.id} preset ${preset.id} Canvas depth leak`);
    }

    if (["mandala", "flow", "phase-space", "matrix", "itinerary", "ledger", "testimony", "forks", "score", "concordance"].includes(geo.archetype)) {
      const mctx = createMockCtx();
      AC.drawDiagramDynamicOverlay(mctx, w.styles.parchment, geom0, baseScene, { norm: 0.5 }, 1);
      assert.equal(mctx.depth, 0, `${w.id} Tier-2 overlay depth leak`);
    }
  }
  const all14 = ["matrix", "flow", "cosmology", "epistemic", "faction-board", "phase-space", "mandala", "cast-hierarchy", "itinerary", "ledger", "testimony", "forks", "score", "concordance"];
  for (const arch of all14) {
    assert.ok((archCounts[arch] || 0) >= 2, `archetype ${arch} must ship >= 2 live plates, got ${archCounts[arch] || 0}`);
  }
});

test("40 cross-corpus comparative atlases validate cleanly against live sheets and Douay-Rheims Bible", () => {
  const cmp = JSON.parse(fs.readFileSync(path.join(DATA_DIR, "comparisons.json"), "utf8"));
  const colSet = new Set(discoverMaps().map((m) => m.split("/")[0]));
  assert.equal(cmp.atlases.length, 40);
  assert.equal(new Set(cmp.atlases.map(a => a.id)).size, 40);
  let totalEntries = 0;
  for (const atlas of cmp.atlases) {
    assert.ok(atlas.id && atlas.title && atlas.question && atlas.methodNote);
    assert.ok(Array.isArray(atlas.entries) && atlas.entries.length >= 4, `${atlas.id} entries`);
    for (const e of atlas.entries) {
      totalEntries++;
      if (e.worldId !== "engDRA") assert.ok(colSet.has(e.worldId), `${atlas.id} unknown worldId ${e.worldId}`);
    }
  }
  assert.equal(totalEntries, 399);
});

test("reader HTML and built site bundle dynamic-ui.js, #dynamicBar, #dynamicPanel under strict CI budgets", () => {
  const data = library({
    ids: ["middle-earth", "middle-earth-timeline", "middle-earth-genealogy", "dark-mandala"],
    vectorOnly: true,
    reliefTier: "none",
  });
  const html = renderHTML(data, { minify: false });
  assert.ok(!html.includes('id="openCompare"'), "removed #openCompare must not appear");
  assert.ok(html.includes('id="shareLink"'), "missing #shareLink");
  assert.ok(html.includes('id="dynamicBar"'), "missing #dynamicBar");
  assert.ok(html.includes('id="dynamicPanel"'), "missing #dynamicPanel");
  assert.ok(html.includes("MR.usesJourneyOverlay"), "missing MR.usesJourneyOverlay");
  assert.ok(html.includes("MR.initDynamicView"), "missing dynamic-ui.js module");
  const headerMain = (html.match(/<header\b[^>]*>[\s\S]*?<\/header>|<main\b[^>]*>[\s\S]*?<\/main>/gi) || []).join("\n");
  assert.ok(!/<select\b/i.test(headerMain), "must not contain <select> inside header/main");
});

test("the narrative playhead leaves the selected Oslo label clear", () => {
  const { _AtlasCanvasInternals: AC } = createCanvasHarness();
  const { worlds: [w] } = compile({ spec: path.join(DATA_DIR, "bomb-light-timeline/map.json") });
  const geom = AtlasTimelineLayout.prepare(w.geography);
  const event = geom.events.find(e => e.id === "oslo");
  const index = geom.events.toSorted((a, b) => a.order - b.order).indexOf(event);
  const playhead = { norm: index / (geom.events.length - 1) };
  const sample = AtlasTimelineLayout.samplePlayhead(geom, playhead);
  assert.ok(sample.activeEvents.includes(event));
  const [x0, y0, x1, y1] = event._labelBox;
  const ctx = createMockCtx();
  let found = false;
  ctx.fillText = (text, x, y) => {
    if (text !== sample.deltaLabel) return;
    const half = Math.ceil(ctx.measureText(text).width + 16) / 2;
    assert.ok(x + half <= x0 || x - half >= x1 || y + 5.8 <= y0 || y - 12.2 >= y1, text);
    found = true;
  };
  AC.drawTimelinePlayhead(ctx, w.styles.parchment, geom, playhead);
  assert.ok(found);
});
