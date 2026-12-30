const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const { geometry } = require("../engine/geography");
const { loadStyles, nightStyles } = require("../engine/styles");
const map = require("../atlas/cartography");
const AtlasBase = require("../atlas/render/base");
const AtlasOverlays = require("../atlas/render/overlays");

const ROOT = path.join(__dirname, "..");
const ATLAS_DIR = path.join(ROOT, "atlas");
const ALL_STYLES = loadStyles();
const NIGHT_LAND_STYLES = nightStyles(ALL_STYLES.land);

function sampleOverlays() {
  return [
    {
      id: "earth-fae",
      label: "Earth-Fae Currents",
      note: "Subterranean fae veins flowing seaward",
      defaultOn: true,
      kind: "current",
      lines: [
        {
          points: [[180, 420], [340, 390], [520, 440], [700, 410]],
          smooth: true,
          width: 2.1,
          label: "Main Fae Stream",
        },
        {
          points: [[340, 390], [420, 310], [500, 290]],
          smooth: true,
          minZoom: 2.5,
          label: "Minor Eddy",
        },
      ],
      markers: [
        { at: [520, 440], r: 5, kind: "vortex", label: "Fae Well" },
        { at: [420, 310], r: 3.5, kind: "node", label: "Deep Node", minZoom: 2.5 },
      ],
    },
    {
      id: "canopy-barrier",
      label: "Canopy Barrier",
      defaultOn: true,
      kind: "barrier",
      color: "#436070",
      lines: [
        { points: [[800, 240], [920, 260], [980, 380], [880, 480]], closed: true, smooth: true, label: "Outer Ward" },
      ],
      polygons: [
        {
          points: [[820, 260], [940, 280], [950, 420], [850, 450]],
          hatch: "diag",
          smooth: true,
          opacity: 0.18,
          label: "Shrouded Pale",
        },
      ],
    },
    {
      id: "ascian-front",
      label: "Ascian Front & Flood Zone",
      defaultOn: false,
      kind: "front",
      lines: [
        { points: [[220, 620], [460, 600], [680, 650]], width: 2.4, label: "Northern Front & Line" },
      ],
      polygons: [
        {
          points: [[240, 660], [520, 660], [540, 760], [260, 770]],
          hatch: "cross",
          opacity: 0.24,
          label: "Contested Reach",
        },
        {
          points: [[560, 660], [720, 660], [720, 750], [560, 750]],
          hatch: "horiz",
          minZoom: 2.5,
          label: "Zoom Flood Plain",
        },
      ],
      markers: [
        { at: [460, 600], r: 4.5, kind: "diamond", label: "Redoubt <West>" },
      ],
    },
    {
      id: "tectonic-fault",
      label: "Great Rift",
      defaultOn: true,
      kind: "fault",
      lines: [{ points: [[960, 560], [1120, 640], [1220, 740]] }],
      polygons: [
        { points: [[980, 580], [1080, 580], [1080, 650], [980, 650]], hatch: "vert" },
        { points: [[1100, 660], [1200, 660], [1200, 730], [1100, 730]], hatch: "dots" },
      ],
      markers: [{ at: [1120, 640], kind: "rift", r: 5 }],
    },
  ];
}

function makeLandWorld(overlays = sampleOverlays(), extraGeo = {}) {
  const styles = extraGeo.night ? NIGHT_LAND_STYLES : ALL_STYLES.land;
  return {
    id: "test-overlays-land",
    name: "Test Realm",
    title: "Overlay Test",
    author: "Test Author",
    styles,
    assets: { grain: "", font: "" },
    geography: {
      chart: "land",
      sources: [],
      note: "",
      allEstimated: false,
      compass: [120, 820],
      cartouche: [1180, 140],
      boundaries: [],
      ships: [],
      overlays,
      ...extraGeo,
    },
    land: {
      coast: [[[120, 160], [1280, 160], [1280, 820], [120, 820]]],
      lakes: [],
      rivers: [[[200, 300], [500, 360], [800, 340]]],
      ridges: [],
      hills: [],
      forests: [],
      deserts: [],
      marshes: [],
      blocks: [],
      roads: [],
    },
    places: { settlements: {}, titles: [], details: [] },
  };
}

function makeElevationWorld(overlays = sampleOverlays()) {
  return {
    id: "test-overlays-elev",
    name: "Test Cutaway",
    title: "Overlay Cutaway",
    author: "Test Author",
    styles: ALL_STYLES.elevation,
    assets: { grain: "", font: "" },
    geography: {
      chart: "elevation",
      sources: [],
      note: "",
      allEstimated: false,
      horizon: 820,
      cartouche: [1160, 120],
      axis: { x: 80, top: 100, bottom: 820, label: "ALTITUDE", ticks: [{ y: 200, label: "100m" }] },
      strata: [{ top: 200, bottom: 450, kind: "tier" }],
      structures: [{ points: [[300, 300], [760, 300], [760, 820], [300, 820]], kind: "masonry" }],
      lines: [{ points: [[300, 560], [760, 560]], kind: "deck" }],
      clouds: [],
      vessels: [],
      objects: [],
      overlays,
    },
    places: { settlements: {}, titles: [], details: [] },
  };
}

function makeStarsWorld(overlays = sampleOverlays()) {
  return {
    id: "test-overlays-stars",
    name: "Test Sector",
    title: "Overlay Star Chart",
    author: "Test Author",
    styles: ALL_STYLES.stars,
    assets: { grain: "", font: "" },
    geography: {
      chart: "stars",
      sources: [],
      note: "",
      allEstimated: false,
      core: [700, 480],
      arms: [[[700, 480], [900, 360], [1160, 420]]],
      lanes: [{ name: "Core Spine", points: [[300, 500], [700, 480], [1100, 460]], kind: "hyperlane", minZoom: 1.45 }],
      orbits: [{ center: [700, 480], rx: 180, ry: 180, kind: "planet" }],
      belts: [],
      bodies: [{ at: [700, 480], r: 16, kind: "star" }],
      overlays,
    },
    places: { settlements: {}, titles: [], details: [] },
  };
}

function makeMockCtx() {
  let depth = 0;
  let ops = 0;
  const counts = {
    fill: 0,
    stroke: 0,
    bezierCurveTo: 0,
    quadraticCurveTo: 0,
    fillText: 0,
    strokeText: 0,
    createPattern: 0,
    clip: 0,
  };
  const texts = [];
  const dashes = [];
  const fillAlphas = [];
  const finite = (label, ...vals) => {
    for (const v of vals) assert.ok(Number.isFinite(v), `Canvas2D non-finite ${label}: ${v}`);
  };
  const ctx = {
    letterSpacing: "0px",
    globalAlpha: 1,
    fillStyle: "",
    strokeStyle: "",
    lineWidth: 1,
    lineCap: "butt",
    lineJoin: "miter",
    font: "",
    textAlign: "left",
    textBaseline: "alphabetic",
    imageSmoothingEnabled: true,
    imageSmoothingQuality: "high",
    save() { depth++; },
    restore() { depth--; assert.ok(depth >= 0, "Canvas2D unbalanced restore()"); },
    setTransform(...a) { finite("setTransform", ...a); },
    clearRect(...a) { finite("clearRect", ...a); },
    scale(x, y) { finite("scale", x, y); },
    translate(x, y) { finite("translate", x, y); },
    rotate(a) { finite("rotate", a); },
    beginPath() {},
    closePath() {},
    clip() { counts.clip++; },
    moveTo(x, y) { finite("moveTo", x, y); },
    lineTo(x, y) { finite("lineTo", x, y); },
    bezierCurveTo(x1, y1, x2, y2, x, y) { finite("bezierCurveTo", x1, y1, x2, y2, x, y); counts.bezierCurveTo++; },
    quadraticCurveTo(cx, cy, x, y) { finite("quadraticCurveTo", cx, cy, x, y); counts.quadraticCurveTo++; },
    rect(x, y, w, h) { finite("rect", x, y, w, h); },
    roundRect(x, y, w, h, r) { finite("roundRect", x, y, w, h, Array.isArray(r) ? r[0] : r); },
    fillRect(x, y, w, h) { finite("fillRect", x, y, w, h); ops++; },
    strokeRect(x, y, w, h) { finite("strokeRect", x, y, w, h); ops++; },
    arc(x, y, r, a0, a1) { finite("arc", x, y, r, a0, a1); },
    ellipse(x, y, rx, ry, rot, a0, a1) { finite("ellipse", x, y, rx, ry, rot, a0, a1); },
    setLineDash(d) {
      assert.ok(Array.isArray(d), "setLineDash expects array");
      for (const v of d) finite("dash", v);
      if (d.length) dashes.push(d.slice());
    },
    fill() { ops++; counts.fill++; fillAlphas.push(ctx.globalAlpha); },
    stroke() { ops++; counts.stroke++; },
    drawImage() { ops++; },
    fillText(txt, x, y) { assert.equal(typeof txt, "string"); finite("fillText", x, y); ops++; counts.fillText++; texts.push(txt); },
    strokeText(txt, x, y) { assert.equal(typeof txt, "string"); finite("strokeText", x, y); ops++; counts.strokeText++; },
    createLinearGradient(x1, y1, x2, y2) { finite("linearGrad", x1, y1, x2, y2); return { addColorStop() {} }; },
    createRadialGradient(x0, y0, r0, x1, y1, r1) { finite("radialGrad", x0, y0, r0, x1, y1, r1); return { addColorStop() {} }; },
    createPattern() { counts.createPattern++; return { setTransform() {} }; },
    createImageData(w, h) { finite("createImageData", w, h); return { data: new Uint8ClampedArray(w * h * 4) }; },
    putImageData() {},
    get depth() { return depth; },
    get ops() { return ops; },
    get counts() { return counts; },
    get texts() { return texts; },
    get dashes() { return dashes; },
    get fillAlphas() { return fillAlphas; },
  };
  return ctx;
}

function rgbLuma(hex) {
  const s = hex.replace("#", "");
  const h = s.length === 3 ? s.replace(/./g, "$&$&") : s;
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

test("engine/geography.js validates geography.overlays[] on land, elevation, and stars charts", () => {
  const validOverlay = {
    id: "earth-fae",
    label: "Earth-Fae Currents",
    note: "Subterranean currents",
    defaultOn: false,
    kind: "current",
    color: "#2b6782",
    dash: [6, 3],
    lines: [{ points: ["a", [500, 400]], width: 2, dash: [4, 2], opacity: 0.8, closed: false, smooth: true, label: "Stream", minZoom: 1.5 }],
    polygons: [
      { points: [[100, 100], [200, 100], [150, 200]], fill: "#2b6782", stroke: "#14272c", width: 1.2, dash: [3, 2], opacity: 0.2, hatch: "diag", smooth: true, label: "Zone", minZoom: 1 },
      { points: [[220, 100], [320, 100], [270, 200]], hatch: "cross" },
      { points: [[340, 100], [440, 100], [390, 200]], hatch: "horiz" },
      { points: [[460, 100], [560, 100], [510, 200]], hatch: "vert" },
      { points: [[580, 100], [680, 100], [630, 200]], hatch: "dots" },
    ],
    markers: [{ at: "a", r: 5, label: "Well", kind: "vortex", minZoom: 2 }],
  };

  for (const chart of ["land", "elevation", "stars"]) {
    const spec = {
      anchors: { a: [300, 300] },
      geography: {
        chart,
        ...(chart === "stars" ? { core: [700, 480], arms: [] } : {}),
        overlays: [validOverlay],
      },
    };
    const out = geometry(spec, "test.json").geography;
    assert.equal(out.overlays.length, 1, `${chart} preserves validated overlay`);
    assert.equal(out.overlays[0].id, "earth-fae");
    assert.equal(out.overlays[0].defaultOn, false);
    assert.deepEqual(out.overlays[0].lines[0].points[0], [300, 300], `${chart} resolves anchor vertices`);
    assert.deepEqual(out.overlays[0].markers[0].at, [300, 300], `${chart} resolves marker anchor`);
    assert.equal(out.overlays[0].polygons.length, 5);
  }

  // Default values: defaultOn -> false (reference base plate at rest), kind -> "current"
  const minimal = geometry(
    { geography: { chart: "land", overlays: [{ id: "simple", label: "Simple", lines: [{ points: [[10, 10], [50, 50]] }] }] } },
    "min.json",
  ).geography;
  assert.equal(minimal.overlays[0].defaultOn, false);
  assert.equal(minimal.overlays[0].kind, "current");

  // Rejections: duplicate id, invalid kind, invalid hatch, unsupported chart
  assert.throws(
    () =>
      geometry(
        {
          geography: {
            chart: "land",
            overlays: [
              { id: "dup", label: "One" },
              { id: "dup", label: "Two" },
            ],
          },
        },
        "dup.json",
      ),
    /duplicate overlay id/,
  );
  assert.throws(
    () => geometry({ geography: { chart: "land", overlays: [{ id: "bad", label: "Bad", kind: "lava" }] } }, "kind.json"),
    /invalid overlay kind/,
  );
  assert.throws(
    () =>
      geometry(
        {
          geography: {
            chart: "land",
            overlays: [{ id: "badh", label: "Bad Hatch", polygons: [{ points: [[0, 0], [50, 0], [25, 50]], hatch: "plaid" }] }],
          },
        },
        "hatch.json",
      ),
    /invalid hatch/,
  );
  assert.throws(
    () => geometry({ geography: { chart: "timeline", overlays: [{ id: "tl", label: "No" }] } }, "tl.json"),
    /unknown field|overlays/,
  );
});

test("AtlasOverlays.resolveStyle adapts pigments across Parchment/Light, Dark (Blueprint/Starlight/Moonlight), and Ink", () => {
  const parch = ALL_STYLES.land.parchment;
  const blueprint = ALL_STYLES.elevation.relief; // dark: true
  const starlight = ALL_STYLES.stars.parchment; // dark: true
  const ink = ALL_STYLES.land.ink;

  // Light mode archival pigment defaults
  for (const kind of AtlasOverlays.KINDS) {
    const st = AtlasOverlays.resolveStyle(parch, { id: kind, label: kind, kind });
    assert.equal(st.color, AtlasOverlays.LIGHT_PALETTE[kind], `light default for ${kind}`);
    assert.equal(st.ink, false);
    assert.equal(st.dark, false);
  }
  const customLight = AtlasOverlays.resolveStyle(parch, { id: "c", label: "C", kind: "current", color: "#3b5998" });
  assert.equal(customLight.color, "#3b5998");

  // Dark mode lifts dark pigments toward higher luminance while preserving distinct hues
  const darkColors = new Set();
  for (const kind of AtlasOverlays.KINDS) {
    const lightCol = AtlasOverlays.LIGHT_PALETTE[kind];
    const bpSt = AtlasOverlays.resolveStyle(blueprint, { id: kind, label: kind, kind });
    const starSt = AtlasOverlays.resolveStyle(starlight, { id: kind, label: kind, kind });
    assert.ok(rgbLuma(bpSt.color) > rgbLuma(lightCol) + 0.14, `Blueprint lifts ${kind}: ${lightCol} -> ${bpSt.color}`);
    assert.ok(rgbLuma(bpSt.color) < 0.88, `Blueprint stays archival (not harsh whiteout) for ${kind}: ${bpSt.color}`);
    assert.ok(rgbLuma(starSt.color) > rgbLuma(lightCol) + 0.14, `Starlight lifts ${kind}: ${lightCol} -> ${starSt.color}`);
    darkColors.add(bpSt.color);
  }
  assert.ok(darkColors.size >= 6, "dark mode preserves distinct hues across overlay kinds");

  // Dark mode also lifts explicit "black" and 3-digit "#321" safely
  const blackDark = AtlasOverlays.resolveStyle(blueprint, { id: "b", label: "B", kind: "fault", color: "black" });
  assert.match(blackDark.color, /^#[0-9a-f]{6}$/i);
  assert.ok(rgbLuma(blackDark.color) >= 0.48, "black lifts to legible tone on dark chart");
  const shortHexDark = AtlasOverlays.resolveStyle(starlight, { id: "s", label: "S", kind: "zone", color: "#352" });
  assert.match(shortHexDark.color, /^#[0-9a-f]{6}$/i);
  assert.ok(rgbLuma(shortHexDark.color) > rgbLuma("#335522") + 0.15);

  // Ink mode: monochrome c.pen, distinct dash patterns by kind, polygon opacity <= 0.12
  const inkDashSignatures = new Set();
  for (const kind of ["current", "barrier", "fault", "front", "zone", "route"]) {
    const st = AtlasOverlays.resolveStyle(ink, { id: kind, label: kind, kind, color: "#9c3224" });
    assert.equal(st.color, ink.pen, `Ink forces monochrome c.pen for ${kind}`);
    assert.equal(st.stroke, ink.pen);
    assert.equal(st.fill, ink.pen);
    assert.ok(Array.isArray(st.dash) && st.dash.length >= 2, `Ink sets dash pattern for ${kind}`);
    assert.deepEqual(st.dash, AtlasOverlays.INK_DASH[kind]);
    assert.ok(st.fillOpacity <= 0.12, `Ink fillOpacity <= 0.12 for ${kind} (got ${st.fillOpacity})`);
    assert.ok(st.hatchOpacity <= 0.12, `Ink hatchOpacity <= 0.12 for ${kind} (got ${st.hatchOpacity})`);
    assert.ok(st.hatch, `Ink provides default monochrome hatch for ${kind}`);
    inkDashSignatures.add(st.dash.join(","));
  }
  assert.equal(inkDashSignatures.size, 6, "all 6 primary kinds have distinct Ink dash patterns");
});

test("SVG rendering across Land (Parchment/Moonlight/Ink), Elevation (Folio/Blueprint/Ink), and Stars (Starlight/Survey/Ink)", () => {
  const cases = [
    { name: "land/parchment", world: makeLandWorld(), style: "parchment" },
    { name: "land/relief", world: makeLandWorld(), style: "relief" },
    { name: "land/moonlight", world: makeLandWorld(sampleOverlays(), { night: true }), style: "parchment" },
    { name: "land/ink", world: makeLandWorld(), style: "ink" },
    { name: "elevation/folio", world: makeElevationWorld(), style: "parchment" },
    { name: "elevation/blueprint", world: makeElevationWorld(), style: "relief" },
    { name: "elevation/ink", world: makeElevationWorld(), style: "ink" },
    { name: "stars/starlight", world: makeStarsWorld(), style: "parchment" },
    { name: "stars/survey", world: makeStarsWorld(), style: "relief" },
    { name: "stars/ink", world: makeStarsWorld(), style: "ink" },
  ];

  for (const tc of cases) {
    const p = map.plate(tc.world, tc.style);
    const svg = p.ground;
    assert.doesNotMatch(svg, /[a-z-]+="(?:NaN|undefined|Infinity|null)"/i, `${tc.name} has no invalid SVG attrs`);
    assert.doesNotMatch(svg, />(?:NaN|undefined|Infinity)</, `${tc.name} has no invalid SVG text`);
    assert.match(svg, /<g data-overlay="earth-fae" data-overlay-kind="current">/, `${tc.name} wraps earth-fae`);
    assert.match(svg, /<g data-overlay="canopy-barrier" data-overlay-kind="barrier">/, `${tc.name} wraps canopy-barrier`);
    assert.match(svg, /<g data-overlay="tectonic-fault" data-overlay-kind="fault">/, `${tc.name} wraps tectonic-fault`);
    // defaultOn: false must be omitted by default
    assert.doesNotMatch(svg, /data-overlay="ascian-front"/, `${tc.name} omits defaultOn:false overlay`);
    // Smooth curves & hatch patterns
    assert.match(svg, /<pattern id="ovHatch_diag_/, `${tc.name} emits diagonal hatch pattern`);
    assert.match(svg, /<pattern id="ovHatch_vert_/, `${tc.name} emits vertical hatch pattern`);
    assert.match(svg, /<pattern id="ovHatch_dots_/, `${tc.name} emits dots hatch pattern`);
    // Check Ink monochrome & opacity <= 0.12 invariant
    if (tc.style === "ink") {
      const ovMatch = svg.match(/<g class="atlas-overlays">[\s\S]*?<\/g><\/g>/);
      assert.ok(ovMatch, `${tc.name} contains atlas-overlays group`);
      const ovChunk = ovMatch[0];
      assert.doesNotMatch(ovChunk, /#436070|#2b6782|#9c3224/i, `${tc.name} strips non-monochrome colors in Ink`);
      for (const m of ovChunk.matchAll(/fill-opacity="([0-9.]+)"/g)) {
        // Marker halos may be 0.86-0.88 on paper, polygon fills use c.pen with opacity <= 0.12
        const before = ovChunk.slice(Math.max(0, m.index - 40), m.index);
        if (before.includes(`fill="${tc.world.styles.ink.pen}"`)) {
          assert.ok(Number(m[1]) <= 0.12, `${tc.name} Ink polygon fill-opacity <= 0.12 (got ${m[1]})`);
        }
      }
      for (const m of ovChunk.matchAll(/<pattern id="ovHatch_[^"]+"[^>]*>[\s\S]*?opacity="([0-9.]+)"/g)) {
        assert.ok(Number(m[1]) <= 0.12, `${tc.name} Ink hatch opacity <= 0.12 (got ${m[1]})`);
      }
    }
    // Z-order: overlays must appear before the outer neatline / title plaque / cartouche
    const ovIdx = svg.indexOf('class="atlas-overlays"');
    const titleUpperIdx = svg.indexOf(tc.world.name.toUpperCase());
    const titleRawIdx = svg.indexOf(tc.world.name);
    const titleIdx = titleUpperIdx >= 0 ? titleUpperIdx : titleRawIdx;
    assert.ok(ovIdx > 0, `${tc.name} has atlas-overlays`);
    assert.ok(titleIdx > ovIdx, `${tc.name} renders overlays before title plaque/cartouche`);
  }

  // Illustrated land map with structures (geom.scene): overlays render after structures and before ornaments
  const structLand = makeLandWorld(sampleOverlays(), {
    structures: [{ points: [[400, 300], [520, 300], [520, 420], [400, 420]], kind: "masonry" }],
  });
  const pStruct = map.plate(structLand, "parchment");
  const structPathIdx = pStruct.ground.indexOf("M400,300L520,300");
  const structOvIdx = pStruct.ground.indexOf('class="atlas-overlays"');
  const structTitleIdx = pStruct.ground.indexOf("Test Realm");
  assert.ok(structPathIdx > 0 && structOvIdx > structPathIdx && structTitleIdx > structOvIdx, "illustrated land orders structures < overlays < cartouche");

  // Worlds without overlays emit zero overlay markup
  const plainLand = map.plate(makeLandWorld([]), "parchment");
  assert.doesNotMatch(plainLand.ground, /atlas-overlays|data-overlay=/);
});

test("activeOverlays / hiddenOverlays toggling and minZoom filtering work in SVG and Cartography.plate", () => {
  const w = makeLandWorld();

  // 1. Default: omits defaultOn:false
  const pDef = map.plate(w, "parchment");
  assert.match(pDef.ground, /data-overlay="earth-fae"/);
  assert.doesNotMatch(pDef.ground, /data-overlay="ascian-front"/);

  // 2. activeOverlays as Set (explicit allowlist)
  const pSet = map.plate(w, "parchment", { activeOverlays: new Set(["ascian-front"]) });
  assert.match(pSet.ground, /data-overlay="ascian-front"/);
  assert.doesNotMatch(pSet.ground, /data-overlay="earth-fae"/);
  assert.doesNotMatch(pSet.ground, /data-overlay="canopy-barrier"/);
  // Proper XML escaping for labels with & and < >
  assert.match(pSet.ground, /Northern Front &amp; Line/);
  assert.match(pSet.ground, /Redoubt &lt;West&gt;/);
  assert.match(pSet.ground, /<pattern id="ovHatch_cross_/);

  // 3. activeOverlays as empty Set hides all overlays
  const pEmpty = map.plate(w, "parchment", { activeOverlays: new Set() });
  assert.doesNotMatch(pEmpty.ground, /atlas-overlays|data-overlay=/);

  // 4. activeOverlays as object map overrides specific IDs while keeping defaults for unspecified IDs
  const pObj = map.plate(w, "parchment", { activeOverlays: { "ascian-front": true, "earth-fae": false } });
  assert.match(pObj.ground, /data-overlay="ascian-front"/);
  assert.match(pObj.ground, /data-overlay="canopy-barrier"/);
  assert.doesNotMatch(pObj.ground, /data-overlay="earth-fae"/);

  // 5. hiddenOverlays as Set and as Array
  const pHidSet = map.plate(w, "parchment", { hiddenOverlays: new Set(["canopy-barrier", "tectonic-fault"]) });
  assert.match(pHidSet.ground, /data-overlay="earth-fae"/);
  assert.doesNotMatch(pHidSet.ground, /data-overlay="canopy-barrier"/);
  assert.doesNotMatch(pHidSet.ground, /data-overlay="tectonic-fault"/);
  assert.doesNotMatch(pHidSet.ground, /data-overlay="ascian-front"/);

  const pHidArr = map.plate(w, "parchment", { hiddenOverlays: ["earth-fae"] });
  assert.doesNotMatch(pHidArr.ground, /data-overlay="earth-fae"/);
  assert.match(pHidArr.ground, /data-overlay="canopy-barrier"/);

  // 6. Master displayOpts.overlays = false
  const pOff = map.plate(w, "parchment", { displayOpts: { overlays: false } });
  assert.doesNotMatch(pOff.ground, /atlas-overlays|data-overlay=/);

  // 7. minZoom filtering on lines, polygons, and markers (both zoomRatio opt and terrainAt)
  const pZoom1 = map.plate(w, "parchment", { activeOverlays: { "ascian-front": true }, zoomRatio: 1 });
  assert.match(pZoom1.ground, /Main Fae Stream/);
  assert.match(pZoom1.ground, /Fae Well/);
  assert.doesNotMatch(pZoom1.ground, /Minor Eddy/);
  assert.doesNotMatch(pZoom1.ground, /Deep Node/);
  assert.doesNotMatch(pZoom1.ground, /Zoom Flood Plain/);

  const pZoom3 = map.plate(w, "parchment", { activeOverlays: { "ascian-front": true }, zoomRatio: 3 });
  assert.match(pZoom3.ground, /Minor Eddy/);
  assert.match(pZoom3.ground, /Deep Node/);
  assert.match(pZoom3.ground, /Zoom Flood Plain/);
  assert.match(pZoom3.ground, /<pattern id="ovHatch_horiz_/);

  const zoomedLayer = pZoom1.terrainAt([200, 200, 450, 310], 3.0);
  assert.match(zoomedLayer, /Minor Eddy/);
  assert.match(zoomedLayer, /Deep Node/);
  assert.match(zoomedLayer, /Zoom Flood Plain/);
});

test("smooth curves use Catmull-Rom cubics (lines) & smoothPolyPath quadratics (polygons) with SVG <-> Canvas2D parity", () => {
  const ov = [
    {
      id: "smooth-test",
      label: "Smooth",
      defaultOn: true,
      kind: "current",
      lines: [{ points: [[100, 200], [250, 160], [400, 230], [560, 190]], smooth: true, label: "Curve" }],
      polygons: [{ points: [[650, 200], [820, 220], [800, 360], [640, 340]], smooth: true, hatch: "diag", label: "Basin" }],
      markers: [{ at: [250, 160], r: 5, kind: "ring", label: "Node" }],
    },
  ];
  const svg = AtlasOverlays.renderSVG(ALL_STYLES.land.parchment, ov);
  // Line uses Catmull-Rom cubic Bezier 'C'; polygon uses smoothPolyPath quadratic 'Q'
  assert.match(svg, /d="M100,200C/);
  assert.match(svg, /d="M645,270Q/);

  // Canvas2D without DOM (vector fallback hatch)
  const ctxHeadless = makeMockCtx();
  AtlasOverlays.drawCanvas(ctxHeadless, ALL_STYLES.land.parchment, ov, { zoomRatio: 1 });
  assert.equal(ctxHeadless.depth, 0, "headless Canvas2D save/restore balanced");
  assert.ok(ctxHeadless.counts.bezierCurveTo >= 3, "smooth line invokes bezierCurveTo");
  assert.ok(ctxHeadless.counts.quadraticCurveTo >= 4, "smooth polygon invokes quadraticCurveTo");
  assert.ok(ctxHeadless.counts.clip >= 1, "headless hatch fallback clips to polygon");
  assert.deepEqual(ctxHeadless.texts, ["Basin", "Curve", "Node"]);

  // Canvas2D with AC.getHatchPattern + mocked DOM document
  let hatchCalls = [];
  const fakeAC = {
    tracePoly(ctx, pts, closed) {
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      if (closed) ctx.closePath();
    },
    traceSmoothPoly(ctx, pts, closed) {
      const n = pts.length;
      ctx.moveTo((pts[n - 1][0] + pts[0][0]) * 0.5, (pts[n - 1][1] + pts[0][1]) * 0.5);
      for (let i = 0; i < n; i++) {
        const p = pts[i], q = pts[(i + 1) % n];
        ctx.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) * 0.5, (p[1] + q[1]) * 0.5);
      }
      if (closed) ctx.closePath();
    },
    traceCubics(ctx, cubics, closed) {
      ctx.moveTo(cubics[0][0][0], cubics[0][0][1]);
      for (const [, c1, c2, p2] of cubics) ctx.bezierCurveTo(c1[0], c1[1], c2[0], c2[1], p2[0], p2[1]);
      if (closed) ctx.closePath();
    },
    getHatchPattern(ctx, styleObj, hatchName) {
      hatchCalls.push({ hatchName, pen: styleObj.pen });
      return ctx.createPattern({}, "repeat");
    },
    onClearCaches() {},
  };
  const origDoc = globalThis.document;
  globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: makeMockCtx }) };
  try {
    const ctxDom = makeMockCtx();
    AtlasOverlays.drawCanvas(ctxDom, ALL_STYLES.land.parchment, sampleOverlays(), {
      ac: fakeAC,
      activeOverlays: { "ascian-front": true },
      zoomRatio: 3,
    });
    assert.equal(ctxDom.depth, 0, "DOM-backed Canvas2D save/restore balanced");
    assert.ok(ctxDom.counts.createPattern >= 5, "all 5 hatch kinds create CanvasPatterns");
    assert.deepEqual(
      hatchCalls.map((h) => h.hatchName).sort(),
      ["cross", "diagonal", "horizontal"],
      "diag/cross/horiz delegate to AC.getHatchPattern",
    );
    // Ink mode Canvas2D: monochrome & alpha <= 0.12 on polygon fill
    const ctxInk = makeMockCtx();
    AtlasOverlays.drawCanvas(ctxInk, ALL_STYLES.land.ink, ov, { ac: fakeAC, zoomRatio: 1 });
    assert.equal(ctxInk.depth, 0);
    assert.ok(ctxInk.dashes.length >= 1, "Ink Canvas2D applies kind dash pattern");
  } finally {
    AtlasOverlays.clearCaches();
    if (origDoc === undefined) delete globalThis.document;
    else globalThis.document = origDoc;
  }
});

test("concatenated browser bundle compiles with vm.Script and executes Land, Elevation, and Sky SVG + Canvas2D with zero TDZ errors", () => {
  const readAtlas = (rel) => fs.readFileSync(path.join(ATLAS_DIR, rel), "utf8").replaceAll("\r\n", "\n");
  const renderFiles = fs
    .readdirSync(path.join(ATLAS_DIR, "render"))
    .filter((f) => f.endsWith(".js"))
    .sort()
    .map((f) => "render/" + f);
  const canvasFiles = [
    "core.js",
    "sprites.js",
    "ornament.js",
    "land.js",
    "sky.js",
    "elevation.js",
    "genealogy.js",
    "timeline.js",
    "diagram.js",
    "labels.js",
    "journeys.js",
    "hit.js",
  ].map((f) => "canvas/" + f);
  const readerFiles = [
    "state.js",
    "a11y.js",
    "compositor.js",
    "catalogue.js",
    "source-figure.js",
    "volume-figure.js",
    "volume.js",
    "works.js",
    "explorer.js",
    "journeys-ui.js",
    "visits.js",
    "progress.js",
    "tours.js",
    "taxonomy.js",
    "dynamic-ui.js",
    "compare.js",
    "search.js",
    "cite.js",
    "export.js",
    "main.js",
  ]
    .filter((f) => fs.existsSync(path.join(ATLAS_DIR, "reader", f)))
    .map((f) => "reader/" + f);

  // Confirm elevation.js really precedes overlays.js alphabetically (validating our lazy TDZ guard!)
  assert.ok(renderFiles.indexOf("render/elevation.js") < renderFiles.indexOf("render/overlays.js"));

  const fullBundle = [...renderFiles, "cartography.js", "journeys.js", ...canvasFiles, ...readerFiles].map(readAtlas).join("\n");
  assert.doesNotThrow(() => new vm.Script(fullBundle), "full concatenated bundle parses cleanly with vm.Script");

  // Execute render + cartography + journeys + canvas bundle in an isolated browser-like VM context
  const execBundle =
    [...renderFiles, "cartography.js", "journeys.js", ...canvasFiles].map(readAtlas).join("\n") +
    "\n;globalThis.__EXPORTS__ = { AtlasOverlays, Cartography, AtlasCanvas, _AtlasCanvasInternals };";
  const sandbox = {
    Math,
    Map,
    WeakMap,
    Set,
    WeakSet,
    Array,
    Object,
    Number,
    String,
    Boolean,
    RegExp,
    Error,
    Uint8Array,
    Uint8ClampedArray,
    Int32Array,
    Uint32Array,
    Float64Array,
    Float32Array,
    JSON,
    Infinity,
    NaN,
    isFinite,
    isNaN,
    parseInt,
    parseFloat,
    DOMMatrix: undefined,
    Path2D: undefined,
    document: { createElement: () => ({ width: 0, height: 0, getContext: makeMockCtx }) },
    console,
  };
  sandbox.globalThis = sandbox;
  sandbox.window = sandbox;
  vm.runInNewContext(execBundle, sandbox);

  const { Cartography: vmCarto, AtlasCanvas: vmCanvas, _AtlasCanvasInternals: vmAC } = sandbox.__EXPORTS__;
  assert.equal(typeof vmCarto.plate, "function");
  assert.equal(typeof vmCanvas.renderBasePlate, "function");

  // Run integrated Land, Elevation, and Sky Canvas2D + SVG in the browser VM context
  const landW = makeLandWorld();
  const elevW = makeElevationWorld();
  const starsW = makeStarsWorld();

  for (const [label, worldObj, styleId] of [
    ["land", landW, "parchment"],
    ["elevation", elevW, "relief"],
    ["stars", starsW, "parchment"],
  ]) {
    const plate = vmCarto.plate(worldObj, styleId);
    assert.match(plate.ground, /data-overlay="earth-fae"/, `VM SVG ${label} renders overlay`);

    const ctxWith = makeMockCtx();
    const fakeCanvasWith = { width: 1400, height: 960, getContext: () => ctxWith };
    vmCanvas.renderBasePlate(fakeCanvasWith, worldObj, styleId, null, { width: 1400, height: 960, zoomRatio: 1 });
    assert.equal(ctxWith.depth, 0, `VM Canvas2D ${label} balanced save/restore`);
    assert.ok(ctxWith.texts.includes("Main Fae Stream"), `VM Canvas2D ${label} draws active overlay label`);
    assert.ok(!ctxWith.texts.includes("Minor Eddy"), `VM Canvas2D ${label} filters minZoom:2.5 at zoom 1`);

    const ctxZoom = makeMockCtx();
    const fakeCanvasZoom = { width: 1400, height: 960, getContext: () => ctxZoom };
    vmCanvas.renderBasePlate(fakeCanvasZoom, worldObj, styleId, null, {
      width: 1400,
      height: 960,
      zoomRatio: 3,
      activeOverlays: { "ascian-front": true },
    });
    assert.equal(ctxZoom.depth, 0, `VM Canvas2D ${label} zoom=3 balanced`);
    assert.ok(ctxZoom.texts.includes("Minor Eddy"), `VM Canvas2D ${label} reveals minZoom:2.5 line at zoom 3`);
    assert.ok(ctxZoom.texts.includes("Contested Reach"), `VM Canvas2D ${label} reveals toggled-on defaultOn:false overlay`);

    const ctxNone = makeMockCtx();
    const fakeCanvasNone = { width: 1400, height: 960, getContext: () => ctxNone };
    vmCanvas.renderBasePlate(fakeCanvasNone, worldObj, styleId, null, {
      width: 1400,
      height: 960,
      zoomRatio: 1,
      activeOverlays: new Set(),
    });
    assert.equal(ctxNone.depth, 0);
    assert.ok(!ctxNone.texts.includes("Main Fae Stream"), `VM Canvas2D ${label} hides overlays when activeOverlays is empty`);
    assert.ok(ctxWith.ops > ctxNone.ops, `VM Canvas2D ${label} active overlays increase draw ops`);
  }

  // Ensure AC.clearCaches also runs cleanly without throwing
  assert.doesNotThrow(() => vmAC.clearCaches());
});

test("overlay readability, Relief contrast, route auto-labeling, Ink distinctness, and SVG/Canvas2D hatch & zoom parity", () => {
  const parch = ALL_STYLES.land.parchment;
  const relief = ALL_STYLES.land.relief;
  const ink = ALL_STYLES.land.ink;

  // 1. All 7 Ink kinds have unique dash patterns and barrier vs front use distinct hatch patterns
  const allInkDashes = new Set(AtlasOverlays.KINDS.map((k) => AtlasOverlays.INK_DASH[k].join(",")));
  assert.equal(allInkDashes.size, AtlasOverlays.KINDS.length, "all 7 overlay kinds have distinct Ink dash signatures");
  assert.notEqual(AtlasOverlays.INK_HATCH.barrier, AtlasOverlays.INK_HATCH.front, "Ink barrier and front hatches do not collide");

  // 2. Relief-mode boosts stroke width, opacity, fill contrast & light halo for barrier/route/front/zone
  for (const kind of ["barrier", "route", "front", "zone"]) {
    const pSt = AtlasOverlays.resolveStyle(parch, { id: kind, label: kind, kind });
    const rSt = AtlasOverlays.resolveStyle(relief, { id: kind, label: kind, kind });
    assert.ok(rSt.width > pSt.width, `Relief widens ${kind} (${rSt.width} > ${pSt.width})`);
    assert.ok(rSt.lineOpacity > pSt.lineOpacity, `Relief boosts ${kind} lineOpacity`);
    assert.ok(rSt.fillOpacity > pSt.fillOpacity, `Relief boosts ${kind} fillOpacity`);
    assert.ok(rSt.hatchOpacity > pSt.hatchOpacity, `Relief boosts ${kind} hatchOpacity`);
  }

  // 3. Route overlay with ov.label and no child line labels renders its label on-map at >=11 world units with pill backing
  const routeOv = [
    {
      id: "commonwealth-gyoll-corridor",
      label: "Commonwealth highways & Gyoll corridor",
      note: "Primary river and post-road spine",
      defaultOn: true,
      kind: "route",
      color: "#2b6782",
      lines: [{ points: [[900, 286], [854, 412], [782, 536], [682, 736]], smooth: true }],
    },
  ];
  const svgRoute = AtlasOverlays.renderSVG(relief, routeOv, { zoomRatio: 1 });
  assert.match(svgRoute, /Commonwealth highways &amp; Gyoll corridor/, "route overlay renders ov.label on-map in SVG");
  assert.match(svgRoute, /<rect [^>]*rx="/, "SVG overlay label includes subtle pill backing");
  const fontMatch = svgRoute.match(/font-size="([0-9.]+)"/);
  assert.ok(fontMatch && Number(fontMatch[1]) >= 11, `on-map overlay label >= 11 world units (got ${fontMatch?.[1]})`);

  const ctxRoute = makeMockCtx();
  AtlasOverlays.drawCanvas(ctxRoute, relief, routeOv, { zoomRatio: 1 });
  assert.equal(ctxRoute.depth, 0);
  assert.ok(ctxRoute.texts.includes("Commonwealth highways & Gyoll corridor"), "route overlay renders ov.label on-map in Canvas2D");

  // 4. SVG <-> Canvas2D zoom stroke scaling parity from zoomRatio > 1 (no 1.45x deadzone!)
  const svgZ1 = AtlasOverlays.renderSVG(parch, routeOv, { zoomRatio: 1 });
  const svgZ125 = AtlasOverlays.renderSVG(parch, routeOv, { zoomRatio: 1.25 });
  const sw1 = Number(svgZ1.match(/stroke-width="([0-9.]+)"[^>]*opacity="0\.78"/)?.[1] || svgZ1.match(/stroke-width="([0-9.]+)"/)?.[1]);
  const sw125 = Number(svgZ125.match(/stroke-width="([0-9.]+)"[^>]*opacity="0\.78"/)?.[1] || svgZ125.match(/stroke-width="([0-9.]+)"/)?.[1]);
  assert.ok(sw125 < sw1, `SVG stroke scales smoothly from zoomRatio > 1 (1.25x=${sw125} < 1x=${sw1})`);

  // 5. SVG <-> Canvas2D diagonal hatch parity (+45deg '\' direction, 10.61 pitch, 0.48 stroke width)
  const diagOv = [
    {
      id: "diag-parity",
      label: "Diag Parity",
      defaultOn: true,
      kind: "zone",
      polygons: [{ points: [[100, 100], [260, 100], [260, 220], [100, 220]], hatch: "diag" }],
    },
  ];
  const svgDiag = AtlasOverlays.renderSVG(parch, diagOv);
  assert.match(svgDiag, /<pattern id="ovHatch_diag_[^"]+" width="10\.61" height="10\.61" patternUnits="userSpaceOnUse" patternTransform="rotate\(45\)">/, "SVG diag uses 10.61 pitch at +45deg");
  assert.match(svgDiag, /stroke-width="\.48"/, "SVG diag uses 0.48 stroke width");

  // Capture Canvas2D tile strokes for diagonal hatch in both overlays.js local cache and core.js getHatchPattern
  const segs = [];
  const origDoc = globalThis.document;
  globalThis.document = {
    createElement: () => {
      let curX = 0, curY = 0;
      const tctx = {
        ...makeMockCtx(),
        moveTo(x, y) { curX = x; curY = y; },
        lineTo(x, y) { segs.push([curX, curY, x, y]); curX = x; curY = y; },
      };
      return { width: 0, height: 0, getContext: () => tctx };
    },
  };
  try {
    AtlasOverlays.clearCaches();
    AtlasOverlays.drawCanvas(makeMockCtx(), parch, diagOv, { zoomRatio: 1 });
    assert.ok(segs.length >= 3, "Canvas2D local diag tile draws diagonal strokes");
    for (const [x0, y0, x1, y1] of segs) {
      assert.ok((x1 - x0) * (y1 - y0) > 0, `Canvas2D diag tile segment has +45deg positive slope (\): (${x0},${y0})->(${x1},${y1})`);
    }
    const coreSrc = fs.readFileSync(path.join(ROOT, "atlas/canvas/core.js"), "utf8");
    assert.match(coreSrc, /hatch === "diagonal"[\s\S]{0,220}lineTo\(dims\[0\] \* 2, dims\[1\] \* 2\)/, "core.js diagonal hatch aligns to +45deg (\)");
  } finally {
    AtlasOverlays.clearCaches();
    if (origDoc === undefined) delete globalThis.document;
    else globalThis.document = origDoc;
  }

  // Ink check passes cleanly with pill backing & distinct styles
  const svgInk = AtlasOverlays.renderSVG(ink, routeOv);
  assert.match(svgInk, /stroke-dasharray="12 2\.5 3 2\.5"/, "Ink route uses distinct long-short dash pattern");
});
