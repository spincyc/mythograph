// Upper Register painting for `solar-whorl-pantheon`
// (*Mainframe's Nine Gods & Sacred Windows* · standard: 3 · painted triptych).
//
// Paints:
//   - Deep starlit outer cosmos beyond the Whorl (y = 0..436)
//   - The transcendent Outsider high above center (x = 700, y = 76) strictly OUTSIDE
//     every Sacred Window bezel, with clean starlight rays clear of all typography
//   - Top-right chamfered bronze Sacred-Window key plaque (0 bare rectangles, vivid in all 3 styles)
//   - The Grand Sacred Window of Mainframe (x = 56..1346, y = 148..422) with riveted
//     bronze/slate architectural bezel, hammered gold clamps, emerald phosphor glow,
//     trailing violet-sparking cables, and sweeping translucent Holy Hues ribbons
//   - Left Urth mind-scan portal (Typhon & Piaton -> Pas)
//   - Bespoke Sacred Windows for all 6 major gods (Pas, Tartaros, Kypris | Core Rift |
//     Scylla, Echidna, Sphigx) plus 4 distinct iconic frames for Phaea, Thelxiepeia, Molpe & Hierax
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const cast = require("./cast");
const { PALETTE, F, f, l, dot } = require("./cast-head");

const { group, box, smooth, dice, times } = K;
const { pen, facet, soft, glow, strokes, circle, star, limb } = P;
const { INK, GOLD, GOLD_LIGHT, GOLD_DARK, SUN, SUN_PALE, CRIMSON, SCARLET, AZURE, SEA, STEEL, MAINFRAME, MAINFRAME_DEEP } = PALETTE;

const WINDOW_BOX = { x0: 198, x1: 1352, y0: 150, y1: 424 };
const OUTSIDER_AT = [700, 74];
const TYPHON_AT = [124, 246];
const GOD_AT = {
  pas:         [288, 246],
  tartaros:    [450, 246],
  kypris:      [614, 242],
  scylla:      [826, 246],
  echidna:     [1022, 246],
  sphigx:      [1218, 246],
  phaea:       [362, 358],
  thelxiepeia: [514, 358],
  molpe:       [924, 358],
  hierax:      [1122, 358],
};

function cham(a, b, c, d, k) {
  return [
    [a + k, b], [c - k, b], [c, b + k], [c, d - k],
    [c - k, d], [a + k, d], [a, d - k], [a, b + k],
  ];
}

// Dashed stroke built from explicit short tapered pen dashes (renders cleanly in all 3 styles).
function dashedPen(pts, w, tint, dash = 9, gap = 7) {
  const segs = [];
  let carry = 0, drawing = true;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (len < 0.5) continue;
    let pos = 0;
    while (pos < len) {
      const lim = (drawing ? dash : gap) - carry;
      const step = Math.min(len - pos, lim);
      if (drawing && step > 0.6) {
        const t0 = pos / len, t1 = (pos + step) / len;
        segs.push([
          [a[0] + (b[0] - a[0]) * t0, a[1] + (b[1] - a[1]) * t0],
          [a[0] + (b[0] - a[0]) * t1, a[1] + (b[1] - a[1]) * t1],
        ]);
      }
      pos += step;
      carry += step;
      if (carry >= (drawing ? dash : gap) - 0.01) {
        carry = 0;
        drawing = !drawing;
      }
    }
  }
  return strokes(segs, w, tint);
}

// Distinct non-possession beaded cord + open V-chevron (used for civic patronage & Urth flight).
function beadedPath(pts, tint, hiTint, { step = 8.5, r = 2.0, chevron = true } = {}) {
  const beads = [];
  let carry = step * 0.45;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (len < 0.5) continue;
    let pos = carry;
    while (pos < len - (i === pts.length - 1 && chevron ? 8 : 1)) {
      const t = pos / len;
      const px = a[0] + (b[0] - a[0]) * t;
      const py = a[1] + (b[1] - a[1]) * t;
      beads.push(dot(px, py, r, tint));
      if (hiTint) beads.push(dot(px - 0.35, py - 0.35, r * 0.46, hiTint));
      pos += step;
    }
    carry = pos - len;
  }
  if (!chevron || pts.length < 2) return group(beads);
  const b = pts[pts.length - 1];
  const a = pts[pts.length - 2];
  const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
  const ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
  const arm = 9.0, spread = 5.4;
  const chev = pen([
    [b[0] - ux * arm + nx * spread, b[1] - uy * arm + ny * spread],
    b,
    [b[0] - ux * arm - nx * spread, b[1] - uy * arm - ny * spread],
  ], 2.1, { tint, press: [1, 1], curved: false });
  return group(beads, chev);
}

// ── 1. Deep Starlit Outer Cosmos ────────────────────────────────────────────
function drawCosmicBackdrop() {
  const rnd = dice(911);
  const bg = group(
    facet([[0, 0], [1400, 0], [1400, 444], [0, 444]], "#101723", false),
    facet([[0, 0], [1400, 0], [1400, 162], [0, 162]], "#0c121d", false),
    glow(smooth([[240, 148], [460, 56], [700, 30], [940, 56], [1160, 148], [940, 126], [700, 114], [460, 126]], 16, true), "#243854"),
    glow(circle(OUTSIDER_AT[0], OUTSIDER_AT[1], 146, 20), "#2a3b52"),
  );
  const stars = [];
  for (let i = 0; i < 58; i++) {
    const sx = 28 + rnd() * 1344;
    const sy = 20 + rnd() * 122;
    if (sx > 48 && sx < 524 && sy > 24 && sy < 118) continue;    // quiet behind title
    if (sx > 1018 && sx < 1378 && sy > 20 && sy < 140) continue; // quiet behind key
    if (Math.hypot(sx - OUTSIDER_AT[0], sy - OUTSIDER_AT[1]) < 62) continue;
    if (sx > 560 && sx < 840 && (sy < 46 || sy > 116)) continue; // quiet behind Outsider labels
    const r = rnd() < 0.2 ? 1.85 : rnd() < 0.5 ? 1.3 : 0.9;
    const tint = rnd() < 0.35 ? SUN_PALE : rnd() < 0.7 ? "#d9e8f6" : GOLD_LIGHT;
    stars.push(dot(sx, sy, r, tint));
  }
  return group(bg, stars);
}

// ── 2. The Transcendent Outsider (STRICTLY OUTSIDE ANY SACRED WINDOW) ───────
function drawOutsider(own) {
  const [ox, oy] = OUTSIDER_AT;
  // Elliptical starlight rays: wide horizontally, restrained vertically so labels above (y=28) & below (y=131) stay 100% clear!
  const rays = times(14, (i) => {
    const a = (i * 360 / 14) * (Math.PI / 180);
    const rx0 = 26, ry0 = 22;
    const rx1 = i % 2 === 0 ? 64 : 44;
    const ry1 = i % 2 === 0 ? 33 : 27;
    return [
      [ox + Math.cos(a) * rx0, oy + Math.sin(a) * ry0],
      [ox + Math.cos(a) * rx1, oy + Math.sin(a) * ry1],
    ];
  });
  const part = group(
    glow(P.ellipse(ox, oy, 76, 38, 19), "#f5d782"),
    glow(P.ellipse(ox, oy, 44, 30, 17), SUN_PALE),
    strokes(rays, 1.35, GOLD_LIGHT),
    // Twin whispering star-sparks ("paired whispering voices that are one voice")
    glow(circle(ox - 70, oy, 11, 9), SUN_PALE),
    facet(star(ox - 70, oy, 6.8, 2.2, 4), "#fff8df", false),
    glow(circle(ox + 70, oy, 11, 11), SUN_PALE),
    facet(star(ox + 70, oy, 6.8, 2.2, 4), "#fff8df", false),
    cast.sacredWindow("outsider", { x: ox, y: oy, scale: 1.12, frame: false }),
  );
  // Clean dotted transcendent arcs with generous entry margins clear of "Outside every Sacred Window", bezel top, and "PAS'S HOUSE & NON-PLOTTERS"
  const kyprisRay = own("outsider-kypris", dashedPen(
    smooth([[ox - 50, oy + 18], [594, 118], [606, 144], [620, 168], [620, 192]], 10),
    1.8, GOLD_LIGHT, 6, 6,
  ));
  const pasWhisper = own("outsider-pas", dashedPen(
    smooth([[ox - 54, oy + 12], [486, 124], [312, 134], [272, 146], [272, 192]], 10),
    1.5, "#b9cce0", 5, 7,
  ));
  return group(own("outsider", part), kyprisRay, pasWhisper);
}

// ── 3. Top-Right Chamfered Bronze Key Plaque (4 Clear Styles in Folio, Relief & Ink) ─
function drawKeySwatches() {
  const x0 = 1034, x1 = 1096;
  const outer = cham(1018, 18, 1378, 138, 9);
  const inner = cham(1023, 23, 1373, 133, 6);
  return group(
    soft(outer, "#212e3a"),
    facet(inner, "#16202d", false),
    strokes(inner.map((p, i) => [p, inner[(i + 1) % inner.length]]), 1.1, GOLD_DARK),
    // Row 1: Confirmed possession (solid luminous gold beam + filled triangle)
    pen([[x0, 35], [x1 - 7, 35]], 3.4, { tint: GOLD, press: [1, 1], curved: false }),
    pen([[x0 + 2, 35], [x1 - 9, 35]], 1.2, { tint: SUN_PALE, press: [1, 1], curved: false }),
    facet([[x1 - 11, 29.5], [x1, 35], [x1 - 11, 40.5]], GOLD, false),
    // Row 2: Disputed or open echo (dashed luminous coral-amber arrow)
    dashedPen([[x0, 62], [x1 - 7, 62]], 2.8, "#f09b72", 8, 6),
    facet([[x1 - 11, 56.5], [x1, 62], [x1 - 11, 67.5]], "#f09b72", false),
    // Row 3: Patronage or flight (non-possession beaded cord + open V-chevron)
    beadedPath([[x0, 89], [x1, 89]], "#7ec8c6", "#e4fafa", { step: 8.5, r: 2.0, chevron: true }),
    // Row 4: Mainframe core war (vivid vermilion-orange lightning rift with pale inner flash)
    pen([[x0, 116], [x0 + 16, 110], [x0 + 30, 121], [x0 + 45, 111], [x1, 116]], 3.4, { tint: "#e84b3c", press: [1, 1], curved: false }),
    pen([[x0 + 2, 116], [x0 + 16, 110.5], [x0 + 30, 120.5], [x0 + 45, 111.5], [x1 - 2, 116]], 1.3, { tint: "#ffd0a4", press: [1, 1], curved: false }),
  );
}

// ── 4. Grand Sacred Window Frame & Holy Hues Ribbons ────────────────────────
function drawGrandSacredWindow() {
  const { x0, x1, y0, y1 } = WINDOW_BOX;
  const outer = cham(x0, y0, x1, y1, 15);
  const mid   = cham(x0 + 8, y0 + 8, x1 - 8, y1 - 8, 11);
  const inner = cham(x0 + 16, y0 + 16, x1 - 16, y1 - 16, 7);

  // Sweeping translucent Holy Hues ribbons (Calde Ch. 1 & 3)
  const hueRibbon = (pts, half, tint) => {
    const s = smooth(pts, 14);
    const up = s.map(([x, y], i) => [x, y - half * (0.62 + 0.38 * Math.sin(i * 0.58))]);
    const dn = s.slice().reverse().map(([x, y], i) => [x, y + half * (0.62 + 0.38 * Math.cos(i * 0.48))]);
    return glow([...up, ...dn], tint);
  };
  const holyHues = group(
    hueRibbon([[232, 210], [456, 188], [716, 224], [1036, 192], [1316, 218]], 24, "#48b69c"),
    hueRibbon([[240, 288], [488, 260], [724, 304], [1024, 266], [1308, 298]], 22, "#e6b856"),
    hueRibbon([[248, 366], [504, 344], [744, 376], [1058, 340], [1302, 372]], 18, "#c85b6a"),
    hueRibbon([[258, 248], [562, 308], [882, 232], [1266, 316]], 16, "#4c88b8"),
  );

  // Subtle architectural circuit hairlines inside Mainframe (Typhon now sits OUTSIDE the left bezel!)
  const circuitLines = strokes([
    [[x0 + 24, y0 + 48], [x1 - 24, y0 + 48]],
    [[x0 + 24, y1 - 22], [x1 - 24, y1 - 22]],
  ], 0.9, "#2a5860");

  // Varied bronze decorative sill studs (merged in one strokes pass -> zero repeated identical polygons!)
  const studLines = [];
  for (let rx = x0 + 52; rx <= x1 - 52; rx += 84) {
    studLines.push([[rx - 3, y0 + 4.5], [rx + 3, y0 + 4.5]], [[rx - 3, y1 - 4.5], [rx + 3, y1 - 4.5]]);
  }
  const clamps = [
    [[x0 - 3, y0 + 28], [x0 - 3, y0 + 12], [x0 + 12, y0 - 3], [x0 + 30, y0 - 3]],
    [[x1 + 3, y0 + 28], [x1 + 3, y0 + 12], [x1 - 12, y0 - 3], [x1 - 30, y0 - 3]],
    [[x0 - 3, y1 - 28], [x0 - 3, y1 - 12], [x0 + 12, y1 + 3], [x0 + 30, y1 + 3]],
    [[x1 + 3, y1 - 28], [x1 + 3, y1 - 12], [x1 - 12, y1 + 3], [x1 - 30, y1 + 3]],
  ];

  // Trailing sacred power cables sparking faint violet fire (Calde Ch. 2 p. 28; left cable clears middle-register header!)
  const cables = group(
    pen([[x0, y1 - 16], [x0 - 16, y1 - 12], [x0 - 30, y1 - 6]], 2.8, { tint: "#2b363e", press: [1, 0.8] }),
    pen([[x1 - 12, y1 - 2], [x1 + 10, y1 + 14], [x1 + 14, y1 + 30]], 2.8, { tint: "#2b363e", press: [1, 0.8] }),
    glow(circle(x0 - 32, y1 - 6, 8, 10), "#b88cff"),
    facet(star(x0 - 32, y1 - 6, 4.8, 1.6, 4), "#eadcff", false),
    glow(circle(x1 + 13, y1 + 24, 8.5, 10), "#b88cff"),
    facet(star(x1 + 13, y1 + 24, 5.2, 1.8, 4), "#eadcff", false),
  );

  // Phosphor projection slits along bottom bezel ONLY where possession/disputed projection beams emerge,
  // plus a distinct small bronze ring eyelet at Sphigx (x=1218) for civic patronage
  const portXs = [288, 444, 590, 616, 642, 804, 846, 1024];
  const portSlits = group(
    strokes(portXs.map((px) => [[px - 5, y1 + 1], [px + 5, y1 + 1]]), 3.0, MAINFRAME),
    dot(1218, y1 + 1, 4.5, "#374952"),
    dot(1218, y1 + 1, 2.2, "#d87a72"),
  );

  return group(
    glow(cham(x0 - 8, y0 - 8, x1 + 8, y1 + 8, 19), MAINFRAME),
    soft(outer, "#243138"),
    soft(mid, "#374952"),
    facet(inner, "#102128", false),
    strokes(inner.map((p, i) => [p, inner[(i + 1) % inner.length]]), 1.8, MAINFRAME),
    holyHues,
    circuitLines,
    strokes(studLines, 2.2, GOLD_DARK),
    clamps.map((pts) => pen(pts, 3.5, { tint: GOLD, press: [1, 1], curved: false })),
    cables,
    portSlits,
  );
}

// ── 5. Four Bespoke Iconic Frames for the Lesser Mainframe Children ─────────
// Distinct architectural frame silhouettes (arched hearth, oval mirror, kite diamond-top, pointed hawk-arch)
// so each lesser god's domain reads visually at a glance AND zero rectangles repeat!
function drawPhaeaPane(cx, cy) {
  // Rounded hearth-arch frame: larder goddess of peace, healing, and black-lamb feasts
  const pts = [
    [cx - 38, cy + 27], [cx - 38, cy - 12],
    ...times(9, (i) => {
      const a = Math.PI + (Math.PI * i) / 8;
      return [cx + Math.cos(a) * 38, cy - 12 + Math.sin(a) * 18];
    }),
    [cx + 38, cy + 27],
  ];
  const inner = [
    [cx - 33, cy + 23], [cx - 33, cy - 10],
    ...times(9, (i) => {
      const a = Math.PI + (Math.PI * i) / 8;
      return [cx + Math.cos(a) * 33, cy - 10 + Math.sin(a) * 15];
    }),
    [cx + 33, cy + 23],
  ];
  return group(
    soft(pts, "#26363c"),
    facet(inner, "#19272b", false),
    strokes(inner.map((p, i) => [p, inner[(i + 1) % inner.length]]), 1.2, GOLD),
    glow(circle(cx - 2, cy - 1, 20, 11), "#f2d08c"),
    // Warm larder oil-lamp & flame
    F([[cx - 22, cy + 12], [cx - 10, cy + 12], [cx - 12, cy + 19], [cx - 20, cy + 19]], GOLD_DARK),
    F([[cx - 16, cy + 11], [cx - 19, cy + 5], [cx - 16, cy - 3], [cx - 13, cy + 5]], SUN_PALE),
    // Black sacrificial lamb silhouette
    F([[cx - 2, cy + 12], [cx + 2, cy + 2], [cx + 18, cy + 2], [cx + 22, cy + 12], [cx + 16, cy + 16], [cx + 2, cy + 16]], "#1d1b22"),
    F([[cx + 16, cy + 3], [cx + 24, cy - 1], [cx + 27, cy + 4], [cx + 21, cy + 8]], "#1d1b22"),
    strokes([[[cx + 3, cy + 15], [cx + 2, cy + 21]], [[cx + 16, cy + 15], [cx + 17, cy + 21]]], 1.7, "#1d1b22"),
    dot(cx + 23, cy + 2, 1.0, GOLD_LIGHT),
    strokes([[[cx + 5, cy - 15], [cx + 5, cy - 5]], [[cx, cy - 10], [cx + 10, cy - 10]]], 1.6, "#88d4b8"),
  );
}

function drawThelxiepeiaPane(cx, cy) {
  // Oval mirror-pool medallion: divination, golden fish & antlered stag (Calde Ch. 2 / Ermine's pool)
  return group(
    soft(P.ellipse(cx, cy, 42, 29, 19), "#263842"),
    facet(P.ellipse(cx, cy, 37, 24.5, 17), "#142a34", false),
    strokes(P.ellipse(cx, cy, 37, 24.5, 17).map((p, i, a) => [p, a[(i + 1) % a.length]]), 1.3, GOLD),
    glow(P.ellipse(cx, cy, 24, 18, 13), "#8ad6e4"),
    F(P.ellipse(cx, cy + 11, 25, 8.5, 15), "#2c6b82"),
    f(P.ellipse(cx, cy + 10, 19, 5.5, 11), "#7ec4d8"),
    F([[cx - 9, cy + 10], [cx - 2, cy + 7], [cx + 6, cy + 10], [cx - 2, cy + 13]], GOLD),
    F([[cx + 6, cy + 10], [cx + 11, cy + 7], [cx + 11, cy + 13]], GOLD_LIGHT),
    F([[cx - 5, cy + 4], [cx - 7, cy - 6], [cx - 1, cy - 10], [cx + 5, cy - 6], [cx + 3, cy + 4]], "#c9b38c"),
    strokes([
      [[cx - 4, cy - 9], [cx - 12, cy - 19]], [[cx - 9, cy - 15], [cx - 5, cy - 21]], [[cx - 10, cy - 16], [cx - 17, cy - 16]],
      [[cx + 2, cy - 9], [cx + 10, cy - 19]], [[cx + 7, cy - 15], [cx + 3, cy - 21]], [[cx + 8, cy - 16], [cx + 15, cy - 16]],
    ], 1.5, GOLD_LIGHT),
  );
}

function drawMolpePane(cx, cy) {
  // Chamfered octagon wind-pane: music, kite & songbirds (coup plotter, crimson trim)
  const outer = cham(cx - 40, cy - 28, cx + 40, cy + 28, 11);
  const inner = cham(cx - 35, cy - 23, cx + 35, cy + 23, 8);
  return group(
    soft(outer, "#2e2436"),
    facet(inner, "#21192a", false),
    strokes(inner.map((p, i) => [p, inner[(i + 1) % inner.length]]), 1.3, SCARLET),
    glow(circle(cx, cy - 1, 21, 13), "#e09c96"),
    pen(smooth([[cx - 28, cy + 13], [cx - 10, cy + 1], [cx + 10, cy + 9], [cx + 28, cy - 4]], 8), 1.8, { tint: "#d8c4a0", press: [0.5, 0.5] }),
    F([[cx - 15, cy - 15], [cx - 5, cy - 5], [cx - 15, cy + 5], [cx - 25, cy - 5]], "#c9624e"),
    strokes([[[cx - 15, cy - 15], [cx - 15, cy + 5]], [[cx - 25, cy - 5], [cx - 5, cy - 5]]], 0.9, GOLD_LIGHT),
    F([[cx + 4, cy - 12], [cx + 12, cy - 18], [cx + 20, cy - 12], [cx + 13, cy - 8]], "#f2ebd8"),
    F([[cx + 10, cy + 4], [cx + 18, cy - 1], [cx + 26, cy + 5], [cx + 18, cy + 8]], "#e6d8c0"),
    dot(cx + 18, cy - 13, 0.9, INK),
  );
}

function drawHieraxPane(cx, cy) {
  // Pointed gothic hawk-arch: creaking black raptor wings, death god (coup plotter, crimson trim)
  const outer = [[cx - 39, cy + 27], [cx - 39, cy - 10], [cx - 20, cy - 24], [cx, cy - 31], [cx + 20, cy - 24], [cx + 39, cy - 10], [cx + 39, cy + 27]];
  const inner = [[cx - 34, cy + 23], [cx - 34, cy - 8], [cx - 17, cy - 20], [cx, cy - 26], [cx + 17, cy - 20], [cx + 34, cy - 8], [cx + 34, cy + 23]];
  return group(
    soft(outer, "#302026"),
    facet(inner, "#231519", false),
    strokes(inner.map((p, i) => [p, inner[(i + 1) % inner.length]]), 1.3, SCARLET),
    glow(circle(cx, cy - 3, 21, 15), "#c85242"),
    F([[cx, cy - 4], [cx - 14, cy - 19], [cx - 30, cy - 13], [cx - 24, cy + 3], [cx - 8, cy + 5]], "#16141a"),
    F([[cx, cy - 4], [cx + 14, cy - 19], [cx + 30, cy - 13], [cx + 24, cy + 3], [cx + 8, cy + 5]], "#16141a"),
    F([[cx - 5, cy - 6], [cx, cy - 14], [cx + 5, cy - 6], [cx + 6, cy + 12], [cx, cy + 18], [cx - 6, cy + 12]], "#1d1a22"),
    F([[cx - 3, cy - 11], [cx + 4, cy - 12], [cx + 8, cy - 8], [cx + 2, cy - 7]], GOLD),
    dot(cx + 2, cy - 10, 1.0, SCARLET),
    strokes([
      [[cx - 6, cy - 10], [cx - 24, cy - 11]], [[cx + 6, cy - 10], [cx + 24, cy - 11]],
      [[cx - 3, cy + 15], [cx - 8, cy + 20]], [[cx + 3, cy + 15], [cx + 8, cy + 20]],
    ], 1.1, "#6b5d66"),
  );
}

// Individualized Sacred Window architectural crowns for each of the 6 major gods
// (unified bronze-emerald Sacred Window language while expressing each god's domain & avoiding stamped repeats).
function windowFrameShape(style, x, y, hw, hh) {
  switch (style) {
    case "imperial": // Great Pas: stepped imperial crown pediment
      return [
        [x - hw + 6, y - hh + 6], [x - hw * 0.44, y - hh + 6], [x - hw * 0.34, y - hh],
        [x + hw * 0.34, y - hh], [x + hw * 0.44, y - hh + 6], [x + hw - 6, y - hh + 6],
        [x + hw, y - hh + 12], [x + hw, y + hh - 6], [x + hw - 6, y + hh],
        [x - hw + 6, y + hh], [x - hw, y + hh - 6], [x - hw, y - hh + 12],
      ];
    case "vault": // Blind Tartaros: rounded subterranean tunnel arch
      return [
        [x - hw, y + hh], [x - hw, y - hh + 18],
        ...times(7, (i) => {
          const a = Math.PI + (Math.PI * i) / 6;
          return [x + Math.cos(a) * hw, y - hh + 18 + Math.sin(a) * 18];
        }),
        [x + hw, y + hh],
      ];
    case "mirror": // Kypris: softly arched gilded mirror-glass tabernacle
      return [
        [x - hw + 4, y + hh], [x - hw, y + hh - 8], [x - hw, y - hh + 16],
        ...times(9, (i) => {
          const a = Math.PI + (Math.PI * i) / 8;
          return [x + Math.cos(a) * hw, y - hh + 16 + Math.sin(a) * 16];
        }),
        [x + hw, y + hh - 8], [x + hw - 4, y + hh],
      ];
    case "wave": // Scylla: canted upper shoulders & wave-notched sill
      return [
        [x - hw + 10, y - hh], [x + hw - 10, y - hh], [x + hw, y - hh + 10],
        [x + hw, y + hh - 5], [x + hw * 0.45, y + hh], [x, y + hh - 4],
        [x - hw * 0.45, y + hh], [x - hw, y + hh - 5], [x - hw, y - hh + 10],
      ];
    case "crest": // Sphigx: peaked martial shield-crest brow
      return [
        [x - hw + 5, y - hh + 8], [x, y - hh - 4], [x + hw - 5, y - hh + 8],
        [x + hw, y - hh + 14], [x + hw, y + hh - 6], [x + hw - 6, y + hh],
        [x - hw + 6, y + hh], [x - hw, y + hh - 6], [x - hw, y - hh + 14],
      ];
    case "serpent": // Echidna: steeply chamfered queenly sanctuary bezel
    default:
      return cham(x - hw, y - hh, x + hw, y + hh, 9);
  }
}

function bespokeWindow(god, { x, y, w, h, frameStyle = "serpent", accent = GOLD, auraTint } = {}) {
  const hw = w / 2, hh = h / 2;
  const outer = windowFrameShape(frameStyle, x, y, hw, hh);
  const inner = windowFrameShape(frameStyle, x, y, hw - 5, hh - 5);
  const glowPoly = windowFrameShape(frameStyle, x, y, hw - 7, hh - 7);
  const scale = Math.min(w, h) / 76;
  return group(
    auraTint && glow(windowFrameShape(frameStyle, x, y, hw + 4, hh + 4), auraTint),
    soft(outer, "#26373f"),
    facet(inner, MAINFRAME_DEEP, false),
    glow(glowPoly, MAINFRAME),
    strokes(outer.map((p, i) => [p, outer[(i + 1) % outer.length]]), 1.5, accent),
    strokes([[[x - hw + 9, y + hh - 8], [x + hw - 9, y + hh - 8]]], 1.1, MAINFRAME),
    cast.sacredWindow(god, { x, y, scale, frame: false }),
  );
}

// ── 6. Mainframe Pantheon, External Typhon Scan & Continuous Core-War Rift ──
function drawPantheonInsideWindow(own) {
  // Pas <-> Kypris warm golden consort liaison ONLY (no false sibling-to-child V-lines: all seven children descend from Pas & Echidna!)
  const familyWeb = pen(
    smooth([[GOD_AT.pas[0] + 46, 212], [452, 194], [GOD_AT.kypris[0] - 42, 212]], 10),
    1.8, { tint: GOLD, press: [0.8, 0.8] },
  );

  // Mortal Typhon OUTSIDE Mainframe's left bezel, with his emerald Urth mind-scan arrow piercing straight through the bezel into Pas!
  const [tx, ty] = TYPHON_AT;
  const bezelX = WINDOW_BOX.x0;
  const typhonScan = own("typhon", group(
    glow(circle(tx, ty, 38, 17), "#52788a"),
    cast.roundel("typhon", { state: "monarch", x: tx, y: ty, r: 30, ground: "#1c2630", rim: GOLD }),
    // Bezel intake collar where Urth's mind-scan enters Mainframe
    soft([[bezelX - 3, ty - 11], [bezelX + 14, ty - 11], [bezelX + 14, ty + 11], [bezelX - 3, ty + 11]], "#283942"),
    strokes([[[bezelX - 3, ty - 11], [bezelX + 14, ty - 11]], [[bezelX - 3, ty + 11], [bezelX + 14, ty + 11]]], 1.2, MAINFRAME),
    pen([[tx + 34, ty], [GOD_AT.pas[0] - 50, ty]], 4.0, { tint: MAINFRAME, press: [1, 1], curved: false }),
    pen([[tx + 36, ty], [GOD_AT.pas[0] - 52, ty]], 1.4, { tint: "#d2f8ee", press: [1, 1], curved: false }),
    facet([[GOD_AT.pas[0] - 56, ty - 6], [GOD_AT.pas[0] - 46, ty], [GOD_AT.pas[0] - 56, ty + 6]], MAINFRAME, false),
  ));

  // Major 6 Sacred Windows (each with bespoke architectural crown!)
  const [px, py] = GOD_AT.pas;
  const pasWin = own("pas", group(
    bespokeWindow("pas", { x: px, y: py, w: 92, h: 100, frameStyle: "imperial", accent: GOLD_LIGHT, auraTint: SUN_PALE }),
    // Erasure & reassembly lightning scar across Pas's lower bezel
    pen([[px - 42, py + 28], [px - 18, py + 36], [px - 5, py + 24], [px + 14, py + 39], [px + 42, py + 29]], 2.2, { tint: "#e84b3c", press: [0.8, 0.8], curved: false }),
    pen([[px - 38, py + 28], [px - 18, py + 35], [px - 5, py + 25], [px + 14, py + 38], [px + 38, py + 29]], 0.9, { tint: SUN_PALE, press: [0.8, 0.8], curved: false }),
  ));

  const [tax, tay] = GOD_AT.tartaros;
  const tartarosWin = own("tartaros", group(
    bespokeWindow("tartaros", { x: tax, y: tay, w: 76, h: 88, frameStyle: "vault", accent: "#7ea8c8" }),
    F([[tax - 28, tay - 24], [tax - 21, tay - 30], [tax - 16, tay - 24], [tax - 21, tay - 22]], "#0e1218"),
    F([[tax + 16, tay - 24], [tax + 21, tay - 30], [tax + 28, tay - 24], [tax + 21, tay - 22]], "#0e1218"),
  ));

  // Kypris subtly marked as outside the official Nine (dashed golden-rose outer halo ring around her gilded mirror tabernacle)
  const [kx, ky] = GOD_AT.kypris;
  const kyprisRing = windowFrameShape("mirror", kx, ky, 45, 48);
  const kyprisWin = own("kypris", group(
    bespokeWindow("kypris", { x: kx, y: ky, w: 80, h: 88, frameStyle: "mirror", accent: GOLD, auraTint: "#f8d49c" }),
    dashedPen([...kyprisRing, kyprisRing[0]], 1.5, GOLD_LIGHT, 7, 5),
  ));

  // Mainframe Core-War Rift — 100% continuous unbroken lightning bolt from top to bottom bezel (caption sits clear to the right!)
  const riftPts = [[718, 176], [708, 212], [726, 246], [706, 286], [724, 328], [710, 368], [720, 408]];
  const rift = own("rift", group(
    glow([[702, 174], [734, 174], [730, 408], [700, 408]], CRIMSON),
    pen(riftPts, 4.0, { tint: "#e44234", press: [0.9, 0.9], curved: false }),
    pen(riftPts, 1.4, { tint: "#ffd0a4", press: [0.9, 0.9], curved: false }),
    pen([[GOD_AT.scylla[0] - 44, 246], [760, 239], [728, 245]], 2.6, { tint: "#e84b3c", press: [1, 0.8], curved: false }),
    facet([[735, 239], [722, 245], [735, 251]], "#e84b3c", false),
  ));

  const [sx, sy] = GOD_AT.scylla;
  const scyllaWin = own("scylla", bespokeWindow("scylla", { x: sx, y: sy, w: 82, h: 90, frameStyle: "wave", accent: "#e86e4a", auraTint: "#e8885a" }));

  const [ex, ey] = GOD_AT.echidna;
  const echidnaWin = own("echidna", group(
    bespokeWindow("echidna", { x: ex, y: ey, w: 90, h: 100, frameStyle: "serpent", accent: "#88cfa6", auraTint: "#7bc49e" }),
    pen([[ex - 48, ey], [sx + 44, sy]], 2.2, { tint: "#e84b3c", press: [1, 1], curved: false }),
  ));

  const [spx, spy] = GOD_AT.sphigx;
  const sphigxWin = own("sphigx", group(
    bespokeWindow("sphigx", { x: spx, y: spy, w: 78, h: 94, frameStyle: "crest", accent: "#d85a50" }),
    dashedPen(smooth([[spx - 36, spy - 42], [1024, 192], [sx + 38, sy - 44]], 10), 1.6, "#e88878", 7, 6),
  ));

  return group(
    familyWeb, typhonScan, pasWin, tartarosWin, kyprisWin, rift,
    scyllaWin, echidnaWin, sphigxWin,
    own("phaea", drawPhaeaPane(...GOD_AT.phaea)),
    own("thelxiepeia", drawThelxiepeiaPane(...GOD_AT.thelxiepeia)),
    own("molpe", drawMolpePane(...GOD_AT.molpe)),
    own("hierax", drawHieraxPane(...GOD_AT.hierax)),
  );
}

function drawUpperRegister(own) {
  return group(
    drawCosmicBackdrop(),
    drawKeySwatches(),
    drawGrandSacredWindow(),
    drawOutsider(own),
    drawPantheonInsideWindow(own),
  );
}

module.exports = {
  WINDOW_BOX,
  OUTSIDER_AT,
  TYPHON_AT,
  GOD_AT,
  cham,
  dashedPen,
  beadedPath,
  drawUpperRegister,
};
