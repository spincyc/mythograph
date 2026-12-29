// Painted illuminated chronicle backdrop for solar-cycle-timeline (standard 3).
// Holds ONLY pure visual geometry (atmospheric epoch glazes, world-track crowns,
// three uncalibrated // fracture columns, header cosmological crests, world
// silhouettes, and cast.js portrait roundels), aligned deterministically to the
// exact column, track-cell, span, event, header, and link geometry returned by
// timeline-layout. Stays cleanly behind paintEngraved typography in all views.
// Contains zero literary prose or ungrounded facts.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { lean, merge, tidy } = require("../../kit/write");
const { roundel, triskele, PALETTE } = require("./cast");
const timelineLayout = require("../../../atlas/render/timeline-layout");

const { group, place, times, dice, smooth, box, ring } = K;
const { facet, soft, shadow, glow, pen, strokes } = P;

// Five cohesive Solar Cycle pigment families (parchment values; elevation.js toned()
// adapts every tint coherently into Blueprint/relief and monochrome Ink).
const C = {
  // 1. Old Sun vermilion & Urth terracotta
  oldSun: "#c24e32",
  oldSunLit: "#e48a4c",
  oldSunGlow: "#df9b7a",
  urthTint: "#8c3b2e",
  urthDeep: "#4a2422",
  // 2. Briah sapphire & Ushas ocean
  briah: "#1e4b6c",
  ushas: "#2c688a",
  ushasLit: "#6aa8c8",
  ushasGlow: "#72b4d8",
  foam: "#d6ebf2",
  // 3. Sovereign gold & Long Sun amber
  gold: PALETTE.GOLD,
  goldLit: PALETTE.GOLD_LIGHT,
  goldDeep: PALETTE.GOLD_DARK,
  longSunGlow: "#ecc46e",
  deepTimeGlow: "#e8be76",
  whorlTint: "#9c6a22",
  // 4. Pelagic Blue & Short Sun emerald
  shortSun: "#2a7556",
  shortSunLit: "#68b08e",
  shortSunGlow: "#72b99a",
  blueWorld: "#286e96",
  greenWorld: "#2d744c",
  mainframe: PALETTE.MAINFRAME,
  // 5. Fuligin, slate & archival umber
  fuligin: "#181520",
  space: "#162438",
  umber: "#5e4632",
  umberSoft: "#8a7054",
  fracture: "#7d5b3e",
  paper: "#f5ebd4",
};

const disc = (x, y, r, tint, n = 22) => soft(P.circle(x, y, r, n), tint);
const star = (x, y, r, tint = C.goldLit) => facet(P.star(x, y, 4, r, r * 0.36), tint, false);

// Draw a seamless closed elliptical or circular ring as two open overlapping pen halves
// so SVG ribbons never close on themselves and self-fill.
function loopStroke(x, y, rx, ry, w, tint, n = 28) {
  const pts = ring(x, y, rx, ry, n);
  const half = n >> 1;
  const a = pts.slice(0, half + 1);
  const b = [...pts.slice(half), pts[0], pts[1]];
  return group(
    pen(a, w, { tint, press: [1, 1] }),
    pen(b, w, { tint, press: [1, 1] }),
  );
}

// Smooth beveled rounded pill (built as concentric outer bezel + inner fill — zero self-fill!)
function pillBox(x0, y0, x1, y1, r = 7) {
  const rr = Math.min(r, (x1 - x0) / 3, (y1 - y0) / 2);
  return [
    [x0 + rr, y0], [x1 - rr, y0],
    [x1, y0 + rr], [x1, y1 - rr],
    [x1 - rr, y1], [x0 + rr, y1],
    [x0, y1 - rr], [x0, y0 + rr],
  ];
}

function viewportPill(x0, y0, x1, y1, r, rimTint, fillTint) {
  return group(
    soft(pillBox(x0 - 1.5, y0 - 1.5, x1 + 1.5, y1 + 1.5, r + 1), rimTint),
    soft(pillBox(x0, y0, x1, y1, r), fillTint),
  );
}

// ── Header Flanking Crests (y = 14..78, left & right of centered title rules) ──
function leftCrestOldSun() {
  const cx = 86, cy = 44;
  const rays = times(16, (i) => {
    const a = (i * 360) / 16;
    const r0 = 21, r1 = i % 2 === 0 ? 31 : 26;
    return [P.polar(cx, cy, r0, a), P.polar(cx, cy, r1, a)];
  });
  const spire = (x, h, w) => [
    facet([[x - w * 0.5, 74], [x - w * 0.36, 74 - h * 0.72], [x, 74 - h], [x + w * 0.36, 74 - h * 0.72], [x + w * 0.5, 74]], C.urthDeep, false),
    facet([[x - w * 0.65, 74], [x - w * 0.36, 74 - h * 0.35], [x - w * 0.26, 74]], C.urthTint, false),
    facet([[x + w * 0.65, 74], [x + w * 0.36, 74 - h * 0.35], [x + w * 0.26, 74]], C.urthTint, false),
  ];
  return group(
    glow(P.circle(cx, cy, 34, 20), C.oldSunLit),
    glow(P.circle(cx, cy, 24, 18), C.oldSun),
    strokes(rays, 1.05, C.oldSun),
    disc(cx, cy, 18.5, C.oldSun, 22),
    disc(cx - 2, cy - 2, 13.5, C.oldSunLit, 20),
    disc(cx, cy, 7.2, C.fuligin, 18),
    loopStroke(cx, cy, 9.2, 9.2, 0.9, C.goldLit, 24),
    spire(42, 24, 7),
    spire(52, 34, 8.5),
    spire(63, 21, 6.5),
    spire(116, 26, 7.5),
    spire(127, 19, 6),
    strokes([[[32, 74], [138, 74]]], 1.1, C.umberSoft),
  );
}

function rightCrestShortSun() {
  const cx = 1314, cy = 44;
  const bx = cx - 29, by = cy + 10;
  const gx = cx + 31, gy = cy - 9;
  const whorlNeedle = [
    facet([[cx - 48, cy - 21], [cx - 23, cy - 28], [cx - 22, cy - 23.2], [cx - 47, cy - 16.2]], C.umber, false),
    strokes([[[cx - 45, cy - 18.6], [cx - 25, cy - 25.4]]], 1.45, C.goldLit),
    star(cx - 19, cy - 27, 4.2, C.goldLit),
  ];
  return group(
    glow(P.circle(cx, cy, 31, 20), C.goldLit),
    loopStroke(cx, cy, 43, 15.5, 0.85, C.umberSoft, 30),
    // Bright Short Sun
    disc(cx, cy, 12.5, C.gold, 22),
    disc(cx - 1.5, cy - 1.5, 8.5, C.goldLit, 18),
    // Blue (ocean world, smooth high-res crescent)
    disc(bx, by, 10.2, C.briah, 22),
    disc(bx, by, 9.1, C.blueWorld, 22),
    disc(bx - 1.8, by - 1.6, 6.0, C.ushasLit, 18),
    // Green (jungle world, smooth high-res crescent)
    disc(gx, gy, 9.1, C.shortSun, 22),
    disc(gx, gy, 8.0, C.greenWorld, 22),
    disc(gx - 1.4, gy - 1.4, 5.1, C.shortSunLit, 18),
    whorlNeedle,
    star(cx + 46, cy + 16, 3.4, C.goldLit),
    star(cx - 44, cy + 18, 2.8, C.ushasLit),
    strokes([[[1262, 74], [1368, 74]]], 1.1, C.umberSoft),
  );
}

// ── Atmospheric Five-Epoch Glazes & Track Crowns ──
function eraAccent(id) {
  return {
    "epoch-deep-time": C.goldDeep,
    "epoch-new-sun": C.urthTint,
    "epoch-ushas": C.ushas,
    "epoch-long-sun": C.whorlTint,
    "epoch-short-sun": C.shortSun,
  }[id] || C.umber;
}

function epochAtmospheres(geom) {
  const glazes = {
    "epoch-deep-time": C.deepTimeGlow,
    "epoch-new-sun": C.oldSunGlow,
    "epoch-ushas": C.ushasGlow,
    "epoch-long-sun": C.longSunGlow,
    "epoch-short-sun": C.shortSunGlow,
  };
  const parts = [];
  for (const era of geom.eras) {
    const x0 = era.xLeft - 2, x1 = era.xRight + 2;
    const top = 86, bot = 913;
    const tint = glazes[era.id] || C.deepTimeGlow;
    parts.push(glow(box(x0, top, x1 - x0, bot - top), tint));
    parts.push(glow(box(x0, top, x1 - x0, Math.max(40, geom.axis.y - top - 2)), tint));
    parts.push(facet(box(x0, top, x1 - x0, 3.2), eraAccent(era.id), false));
  }

  // Epoch 3 (Ushas): warm New Sun dawn burst at Flood horizon + layered oceanic swells below
  const ushasEra = geom.eras.find((e) => e.id === "epoch-ushas");
  const floodEv = geom.eventById.get("sc-ushas-flood");
  if (ushasEra && floodEv) {
    const fy = floodEv.at[1];
    const ux0 = ushasEra.xLeft, ux1 = ushasEra.xRight, midX = (ux0 + ux1) / 2;
    parts.push(glow(P.circle(midX, fy, 78, 22), C.goldLit));
    parts.push(glow(P.circle(midX, fy, 44, 18), C.gold));
    for (const [dy, amp, tint] of [[14, 5, C.ushasLit], [76, 6, C.ushasGlow], [154, 5.5, C.ushasLit]]) {
      const y = fy + dy;
      const crest = smooth([
        [ux0, y],
        [ux0 + (ux1 - ux0) * 0.25, y - amp],
        [midX, y + amp * 0.7],
        [ux0 + (ux1 - ux0) * 0.75, y - amp * 0.85],
        [ux1, y],
      ], 10);
      parts.push(glow([...crest, [ux1, 868], [ux0, 868]], tint));
    }
  }

  // Epoch 4 (Long Sun): coastal jade glaze in lower Blue Landing cell
  const bgEra3 = geom.trackById.get("blue-green")?._cells?.find((c) => c.era === 3);
  if (bgEra3) {
    const [bx0, by0, bx1, by1] = bgEra3.box;
    parts.push(glow(box(bx0, by0, bx1 - bx0, by1 - by0), C.shortSunGlow));
  }

  // Epoch 5 (Short Sun): twilight dream-travel glaze over Urth cell & amber over Whorl Darkday cell
  const urthEra4 = geom.trackById.get("urth-commonwealth")?._cells?.find((c) => c.era === 4);
  if (urthEra4) {
    const [ux0, uy0, ux1, uy1] = urthEra4.box;
    parts.push(glow(box(ux0, uy0, ux1 - ux0, uy1 - uy0), C.oldSunGlow));
  }
  const whorlEra4 = geom.trackById.get("whorl")?._cells?.find((c) => c.era === 4);
  if (whorlEra4) {
    const [wx0, wy0, wx1, wy1] = whorlEra4.box;
    parts.push(glow(box(wx0, wy0, wx1 - wx0, wy1 - wy0), C.longSunGlow));
  }

  // Sculpted world-track crown rules & gentle depth bevels
  for (const tr of geom.tracks) {
    const accent = tr.tint || C.umber;
    for (const c of tr._cells || []) {
      const [x0, y0, x1] = c.box;
      parts.push(facet(box(x0, y0, x1 - x0, 2.6), accent, false));
      parts.push(shadow(box(x0, y0 + 2.6, x1 - x0, 3.0), false));
    }
  }
  return group(...parts);
}

// ── Crisp Engraved Small-Caps Vector Lettering (Col. 5 Shelf Track Headings) ──
// Uniform-width architectural stroke glyphs rendered in `pen` (tint omitted -> c.pen)
// so headings match engraved track labels identically across Parchment, Relief, and Ink.
const CAPS_GLYPHS = {
  B: { w: 5.2, s: [[[0, 0], [0, 1]], [[0, 0], [0.68, 0], [0.92, 0.12], [0.92, 0.36], [0.68, 0.48], [0, 0.48]], [[0.68, 0.48], [0.98, 0.6], [0.98, 0.86], [0.7, 1], [0, 1]]] },
  D: { w: 5.6, s: [[[0, 0], [0, 1]], [[0, 0], [0.58, 0], [0.95, 0.2], [1, 0.5], [0.95, 0.8], [0.58, 1], [0, 1]]] },
  E: { w: 4.8, s: [[[0.95, 0], [0, 0], [0, 1], [1, 1]], [[0, 0.49], [0.82, 0.49]]] },
  G: { w: 5.8, s: [[[0.94, 0.2], [0.76, 0.03], [0.46, 0], [0.16, 0.14], [0, 0.48], [0.16, 0.86], [0.48, 1], [0.84, 0.92], [0.98, 0.72], [0.98, 0.52], [0.56, 0.52]]] },
  H: { w: 5.6, s: [[[0, 0], [0, 1]], [[1, 0], [1, 1]], [[0, 0.49], [1, 0.49]]] },
  L: { w: 4.6, s: [[[0, 0], [0, 1], [0.96, 1]]] },
  N: { w: 5.8, s: [[[0, 1], [0, 0], [1, 1], [1, 0]]] },
  O: { w: 6.0, s: [[[0.5, 0], [0.82, 0.08], [1, 0.34], [1, 0.66], [0.82, 0.92], [0.5, 1], [0.18, 0.92], [0, 0.66], [0, 0.34], [0.18, 0.08], [0.5, 0]]] },
  R: { w: 5.2, s: [[[0, 1], [0, 0], [0.68, 0], [0.94, 0.13], [0.94, 0.38], [0.68, 0.5], [0, 0.5]], [[0.54, 0.5], [0.98, 1]]] },
  S: { w: 5.0, s: [[[0.92, 0.16], [0.72, 0.02], [0.42, 0], [0.14, 0.12], [0.08, 0.3], [0.24, 0.44], [0.78, 0.56], [0.96, 0.72], [0.86, 0.92], [0.52, 1], [0.18, 0.94], [0.02, 0.8]]] },
  T: { w: 5.2, s: [[[0, 0], [1, 0]], [[0.5, 0], [0.5, 1]]] },
  U: { w: 5.6, s: [[[0, 0], [0, 0.72], [0.18, 0.94], [0.5, 1], [0.82, 0.94], [1, 0.72], [1, 0]]] },
  W: { w: 7.4, s: [[[0, 0], [0.22, 1], [0.5, 0.28], [0.78, 1], [1, 0]]] },
  "&": { w: 5.8, s: [[[0.98, 0.98], [0.26, 0.32], [0.22, 0.12], [0.44, 0], [0.68, 0.1], [0.66, 0.28], [0.12, 0.62], [0.06, 0.84], [0.34, 1], [0.72, 0.9], [0.96, 0.54]]] },
};

function engravedHeading(lines, x0, y0, { h = 8.0, strokeW = 1.05, track = 1.5, lineStep = 11.8, spaceW = 3.8 } = {}) {
  const quads = [];
  const addBar = (ax, ay, bx, by) => {
    const dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy);
    if (len < 0.05) return;
    const ux = dx / len, uy = dy / len;
    const nx = -uy * (strokeW / 2), ny = ux * (strokeW / 2);
    const pad = strokeW * 0.36;
    const p0x = ax - ux * pad, p0y = ay - uy * pad;
    const p1x = bx + ux * pad, p1y = by + uy * pad;
    quads.push([
      [p0x + nx, p0y + ny],
      [p1x + nx, p1y + ny],
      [p1x - nx, p1y - ny],
      [p0x - nx, p0y - ny],
    ]);
  };
  let maxX = x0;
  lines.forEach((line, li) => {
    let cx = x0;
    const cy = y0 + li * lineStep;
    for (const ch of line) {
      if (ch === " ") { cx += spaceW; continue; }
      const g = CAPS_GLYPHS[ch];
      if (!g) { cx += spaceW; continue; }
      const gw = g.w * (h / 8.0);
      for (const poly of g.s) {
        for (let i = 1; i < poly.length; i++) {
          addBar(cx + poly[i - 1][0] * gw, cy + poly[i - 1][1] * h, cx + poly[i][0] * gw, cy + poly[i][1] * h);
        }
      }
      cx += gw + track;
    }
    if (cx > maxX) maxX = cx - track;
  });
  return {
    part: K.shape(P.joined(quads), "pen"),
    box: [x0 - 1, y0 - 1, maxX + 1, y0 + (lines.length - 1) * lineStep + h + 1],
  };
}

// ── Three Crisp Architectural Uncalibrated // Epoch-Break Seams ──
// Keep the // fracture marks strictly in the header/axis band (never behind gutter wires!).
// Below the axis, draw a quiet hairline only in alleys clear of link risers.
function epochBreakVeins(geom) {
  const wireXs = [];
  for (const l of geom.links || []) {
    if (l._hidden || !l.pts?.length) continue;
    for (let i = 1; i < l.pts.length; i++) {
      const a = l.pts[i - 1], b = l.pts[i];
      if (Math.abs(a[0] - b[0]) < 2 && Math.abs(b[1] - a[1]) > 40 && Math.max(a[1], b[1]) > 210) {
        wireXs.push(a[0]);
      }
    }
  }
  const parts = [];
  for (const br of geom.scaleBreaks || []) {
    const cx = br.x;
    const w = Math.max(7, (br.x1 - br.x0) * 0.34);
    parts.push(shadow(box(cx - w * 0.5, 90, w, 72), false));
    parts.push(strokes([
      [[cx - 4.2, 107], [cx - 0.6, 95]],
      [[cx + 0.6, 107], [cx + 4.2, 95]],
      [[cx - 4.2, 132], [cx - 0.6, 120]],
      [[cx + 0.6, 132], [cx + 4.2, 120]],
    ], 1.0, C.fracture));
    const hasWire = wireXs.some((wx) => Math.abs(wx - cx) < 12);
    if (!hasWire) {
      parts.push(shadow(box(cx - 2.0, 172, 4.0, 738), false));
      parts.push(strokes([[[cx, 174], [cx, 906]]], 0.5, C.umberSoft));
    } else {
      parts.push(strokes([
        [[cx - 3.6, 910], [cx - 0.6, 901]],
        [[cx + 0.6, 910], [cx + 3.6, 901]],
      ], 0.85, C.fracture));
    }
  }
  return group(...parts);
}

// ── Whorl Cylinder Helper (Typhon's generation starship) ──
function whorlShip(x, y, { len = 56, h = 13, angle = 0 } = {}) {
  const half = len / 2, hh = h / 2;
  const hull = [
    [-half + 5, -hh], [half - 5, -hh], [half, -hh * 0.55], [half, hh * 0.55],
    [half - 5, hh], [-half + 5, hh], [-half, hh * 0.55], [-half, -hh * 0.55],
  ];
  const darkHull = [
    [-half + 5, 0], [half - 5, 0], [half, hh * 0.55],
    [half - 5, hh], [-half + 5, hh], [-half, hh * 0.55],
  ];
  const ribs = times(5, (i) => {
    const rx = -half + 10 + ((len - 20) * i) / 4;
    return [[rx, -hh + 1], [rx, hh - 1]];
  });
  return place(
    group(
      glow(P.ellipse(0, 0, half + 8, hh + 5, 16), C.goldLit),
      facet(hull, "#7d6f5d", false),
      facet(darkHull, "#4a4238", false),
      facet([[-half, -hh * 0.55], [-half - 6, 0], [-half, hh * 0.55]], "#968572", false),
      facet([[half, -hh * 0.55], [half + 6, 0], [half, hh * 0.55]], "#a89680", false),
      strokes([[[-half + 7, 0], [half - 7, 0]]], 2.2, C.goldLit),
      strokes([[[-half + 9, 0], [half - 9, 0]]], 1.0, "#fff8dc"),
      strokes(ribs, 0.7, "#2a2420"),
    ),
    x,
    y,
    { turn: angle },
  );
}

// ── Tzadkiel's Luminous Solar-Sailed Starship (curved billowing spinnaker sails) ──
function tzadkielStarship(x, y, scale = 1) {
  const sailUpper = smooth([[-22, -2], [-15, -22], [1, -28], [16, -18], [8, -2]], 4);
  const sailLower = smooth([[-16, 2], [-8, 19], [6, 22], [15, 12], [6, 2]], 4);
  const sailFore = smooth([[8, -2], [18, -16], [30, -4], [18, 2]], 4);
  const hull = [[-26, 0], [-10, -3.4], [18, -2.4], [28, 0], [18, 2.4], [-10, 3.4]];
  return place(
    group(
      glow(P.circle(2, 0, 30, 18), C.goldLit),
      soft(sailUpper, "#f6e5b4"),
      soft(sailLower, "#dbc48c"),
      soft(sailFore, "#fff4d2"),
      facet(hull, C.goldDeep, false),
      strokes([
        [[-4, -27], [-4, 21]],
        [[8, -2], [19, -15]],
        [[-26, 0], [28, 0]],
        [[-22, -2], [1, -28]],
      ], 0.85, C.gold),
      star(29, 0, 3.8, "#fff8e0"),
      star(-28, 0, 2.6, C.foam),
    ),
    x,
    y,
    { scale },
  );
}

// ── Whorl Three-Century Starflight Corridor (Epochs 0..2 bottom lane) ──
function whorlTransitStrip(geom) {
  const whorl = geom.trackById.get("whorl");
  if (!whorl?._cells) return group();
  const rnd = dice(407);
  const parts = [];
  const transitSpan = (geom.spans || []).find((s) => s.id === "span-whorl-transit");
  const railY = transitSpan ? transitSpan.y : 898;
  // Launching Whorl viewport strictly BELOW "THE LONG SUN WHORL" header,
  // ABOVE sc-whorl-launch, and cleanly LEFT of span-whorl-transit start cap
  const c0 = whorl._cells.find((c) => c.era === 0);
  if (c0) {
    const [x0, y0] = c0.box;
    const capX = transitSpan ? transitSpan.x0 : x0 + 89;
    const vx0 = x0 + 5, vy0 = y0 + 27, vx1 = Math.min(x0 + 83, capX - 6), vy1 = y0 + 66;
    const lx = (vx0 + vx1) / 2, ly = (vy0 + vy1) / 2;
    parts.push(
      group(
        viewportPill(vx0, vy0, vx1, vy1, 6, C.whorlTint, C.space),
        strokes([[[lx - 24, ly + 8], [lx - 6, ly + 2.5]], [[lx - 20, ly + 12], [lx - 5, ly + 6.5]]], 1.05, C.goldLit),
        whorlShip(lx + 4, ly - 1, { len: 40, h: 8.8, angle: -12 }),
        star(vx0 + 10, vy0 + 9, 1.9, C.goldLit),
        star(vx1 - 10, vy0 + 8, 1.8, C.foam),
        star(vx1 - 9, vy1 - 8, 1.7, C.goldLit),
      ),
    );
  }
  // Smooth beveled deep-space starfield viewport strictly RIGHT of "Whorl's three-century starflight"
  // and cleanly ABOVE the span rail (zero rail overlap!)
  const c1 = whorl._cells.find((c) => c.era === 1);
  if (c1) {
    const [x0, y0, x1] = c1.box;
    const sx0 = Math.max(x0 + 139, (transitSpan?._labelBox?.[2] ?? x0 + 134) + 7);
    const sx1 = x1 - 6, vy0 = y0 + 2.5, vy1 = Math.min(y0 + 21.5, railY - 4), cy = (vy0 + vy1) / 2;
    parts.push(
      group(
        viewportPill(sx0, vy0, sx1, vy1, 5, C.whorlTint, C.space),
        whorlShip((sx0 + sx1) / 2, cy, { len: 44, h: 8.0, angle: 0 }),
        times(7, () => star(rnd(sx0 + 10, sx1 - 10), rnd(vy0 + 4, vy1 - 4), rnd(1.2, 2.0), C.goldLit)),
      ),
    );
  }
  // In Epoch 2 the transit span rail runs along railY; glide a sleek arriving Whorl
  // cleanly ABOVE the rail with twinkling star glints flanking the course (zero overlap!)
  const c2 = whorl._cells.find((c) => c.era === 2);
  if (c2) {
    const [x0, y0, x1, y1] = c2.box;
    const shipY = Math.round((y0 + railY) / 2);
    parts.push(
      group(
        glow(box(x0 + 6, y0 + 2, x1 - x0 - 12, y1 - y0 - 4), C.longSunGlow),
        whorlShip(x1 - 46, shipY, { len: 36, h: 7.2, angle: 0 }),
        times(5, () => star(rnd(x0 + 12, x1 - 76), rnd(y0 + 4, railY - 5), rnd(1.3, 2.1), C.gold)),
        times(5, () => star(rnd(x0 + 12, x1 - 12), rnd(railY + 4, y1 - 3), rnd(1.2, 1.9), C.ushas)),
      ),
    );
  }
  return group(...parts);
}

// ── Exact Clearance Guard (labels, markers, spans, track headers, AND resting links!) ──
function ptSegDist(px, py, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy;
  let t = l2 ? ((px - a[0]) * dx + (py - a[1]) * dy) / l2 : 0;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (a[0] + t * dx), py - (a[1] + t * dy));
}

// Liang-Barsky exact segment-vs-AABB intersection check
function segHitsBox(p0, p1, b) {
  let t0 = 0, t1 = 1;
  const dx = p1[0] - p0[0], dy = p1[1] - p0[1];
  for (const [p, q] of [[-dx, p0[0] - b[0]], [dx, b[2] - p0[0]], [-dy, p0[1] - b[1]], [dy, b[3] - p0[1]]]) {
    if (p === 0) { if (q < 0) return false; }
    else {
      const r = q / p;
      if (p < 0) { if (r > t1) return false; if (r > t0) t0 = r; }
      else { if (r < t0) return false; if (r < t1) t1 = r; }
    }
  }
  return t0 <= t1;
}

function collectObstacles(geom) {
  const boxes = [];
  const segs = [];
  for (const ev of geom.events) {
    if (ev._labelBox) boxes.push(ev._labelBox);
    if (ev.at) boxes.push([ev.at[0] - 9, ev.at[1] - 9, ev.at[0] + 9, ev.at[1] + 9]);
  }
  for (const sp of geom.spans || []) {
    if (sp._labelBox) boxes.push(sp._labelBox);
    if (sp.x0 !== undefined && sp.y !== undefined) boxes.push([sp.x0, sp.y - 6, sp.x1, sp.y + 6]);
  }
  for (const it of geom.engraving || []) {
    if (it.layer === "tracks" && it.text) {
      const w = timelineLayout.measureText(it.text, it.size, { bold: true, tracking: it.tracking || 0 });
      boxes.push([it.x - 2, it.y - it.size, it.x + w + 2, it.y + 3]);
    }
  }
  for (const l of geom.links || []) {
    if (l._hidden || !l.pts || l.pts.length < 2) continue;
    for (let i = 1; i < l.pts.length; i++) segs.push([l.pts[i - 1], l.pts[i]]);
  }
  return { boxes, segs };
}

function isBoxClear(b, obs, pad = 2) {
  const padded = [b[0] - pad, b[1] - pad, b[2] + pad, b[3] + pad];
  for (const o of obs.boxes) {
    if (padded[0] < o[2] && padded[2] > o[0] && padded[1] < o[3] && padded[3] > o[1]) return false;
  }
  for (const [p0, p1] of obs.segs) {
    if (segHitsBox(p0, p1, padded)) return false;
  }
  return true;
}

function isDiscClear(x, y, rad, obs) {
  for (const o of obs.boxes) {
    const dx = Math.max(o[0] - x, 0, x - o[2]);
    const dy = Math.max(o[1] - y, 0, y - o[3]);
    if (Math.hypot(dx, dy) < rad) return false;
  }
  for (const [p0, p1] of obs.segs) {
    if (ptSegDist(x, y, p0, p1) < rad + 2) return false;
  }
  return true;
}

function snapClear(x, y, r, obs, maxShift = 12) {
  const need = r * 1.15 + 3;
  if (!obs || isDiscClear(x, y, need, obs)) return [x, y];
  for (let d = 2; d <= maxShift; d += 2) {
    for (const [dx, dy] of [[0, -d], [0, d], [-d, 0], [d, 0], [-d, -d], [d, -d], [-d, d], [d, d]]) {
      if (isDiscClear(x + dx, y + dy, need, obs)) return [x + dx, y + dy];
    }
  }
  return null;
}

function framedPortrait(who, { state, x, y, r, ground, rim, flip = false, obs, owner }) {
  const spot = snapClear(x, y, r, obs, 12);
  if (!spot) {
    throw new Error(`[solar-cycle-timeline] roundel "${who}" near (${x},${y}) r=${r} collides with text/markers/links`);
  }
  const [px, py] = spot;
  const art = group(
    glow(P.circle(px, py, r * 1.38, 22), rim),
    roundel(who, { state, x: px, y: py, r, ground, rim, flip }),
  );
  return owner ? owner(art) : art;
}

// Epoch 1: Primeval Stone Town stepped ziggurat + Monarch Typhon roundel
function epoch1Art(geom, obs, show) {
  const zx = 175, zy = 270;
  if (!isBoxClear([zx, zy - 48, zx + 46, zy], obs, 1)) {
    throw new Error("[solar-cycle-timeline] Epoch 1 Stone Town ziggurat collides with layout");
  }
  const ziggurat = show(
    ["sc-apu-punchau-reign", "sc-starfaring-age"],
    glow(P.circle(zx + 23, zy - 40, 17, 16), C.goldLit),
    disc(zx + 23, zy - 40, 6.0, C.gold, 18),
    facet([[zx, zy], [zx + 4, zy - 12], [zx + 42, zy - 12], [zx + 46, zy]], C.umberSoft, false),
    facet([[zx + 7, zy - 12], [zx + 10, zy - 23], [zx + 36, zy - 23], [zx + 39, zy - 12]], C.umber, false),
    facet([[zx + 13, zy - 23], [zx + 15, zy - 33], [zx + 31, zy - 33], [zx + 33, zy - 23]], C.urthTint, false),
    shadow([[zx + 23, zy - 33], [zx + 33, zy - 23], [zx + 39, zy - 12], [zx + 46, zy], [zx + 23, zy]], false),
    strokes([[[zx + 20, zy], [zx + 20, zy - 33]], [[zx + 26, zy], [zx + 26, zy - 33]]], 0.7, C.paper),
  );
  const typhon = framedPortrait("typhon", {
    state: "monarch",
    x: 197,
    y: 617,
    r: 23,
    ground: "#2b1d24",
    rim: C.gold,
    flip: true,
    obs,
    owner: (art) => show(["sc-typhon-empire", "sc-conciliator-typhon"], art),
  });
  return group(ziggurat, typhon);
}

// Epoch 2: Triskele beside sc-triskele-valeria + Matachin Tower spires & Young Severian + Thecla + Baldanders + Autarch Severian
function epoch2Art(geom, obs, show) {
  const cy = 532;
  const tower = (tx, h, w) => [
    facet([[tx - w / 2, cy], [tx - w * 0.38, cy - h * 0.78], [tx, cy - h], [tx + w * 0.38, cy - h * 0.78], [tx + w / 2, cy]], C.urthDeep, false),
    shadow([[tx, cy - h], [tx + w * 0.38, cy - h * 0.78], [tx + w / 2, cy], [tx, cy]], false),
  ];
  // Three-legged hound Triskele placed directly beside "Triskele Revived and Valeria's Atrium"
  if (!isBoxClear([496, 314, 548, 360], obs, 1)) {
    throw new Error("[solar-cycle-timeline] Epoch 2 Triskele hound collides with layout");
  }
  const hound = show(
    ["sc-triskele-valeria"],
    glow(P.circle(522, 339, 24, 16), C.deepTimeGlow),
    shadow(P.ellipse(522, 353, 18, 3.4, 14), false),
    triskele({ pose: "walk", x: 522, y: 352, scale: 0.43, flip: true }),
  );
  const youngSeverian = show(
    ["sc-necropolis", "sc-thecla-exile", "sc-botanic-dorcas", "sc-agilus-wall", "sc-saltus-alzabo"],
    glow(P.circle(305, 495, 42, 20), C.oldSunGlow),
    tower(272, 68, 9),
    tower(284, 82, 11),
    tower(331, 62, 8.5),
    framedPortrait("severian", {
      state: "journeyman",
      x: 305,
      y: 495,
      r: 30,
      ground: "#221824",
      rim: C.oldSun,
      obs,
    }),
  );
  const thecla = framedPortrait("thecla", {
    state: "court",
    x: 520,
    y: 456,
    r: 19,
    ground: "#1a2238",
    rim: C.gold,
    flip: true,
    obs,
    owner: (art) => show(["sc-thecla-exile", "sc-saltus-alzabo"], art),
  });
  const baldanders = framedPortrait("baldanders", {
    state: "robed",
    x: 526,
    y: 702,
    r: 22,
    ground: "#221e28",
    rim: C.umberSoft,
    flip: true,
    obs,
    owner: (art) => show(["sc-typhon-awakening", "sc-baldanders-castle"], art),
  });
  const autarch = framedPortrait("severian", {
    state: "autarch",
    x: 288,
    y: 804,
    r: 25,
    ground: "#2c221d",
    rim: C.gold,
    obs,
    owner: (art) => show(["sc-orithyia-ascension", "sc-autarch-memoir"], art),
  });
  return group(hound, youngSeverian, thecla, baldanders, autarch);
}

// Epoch 3: Tzadkiel's Solar-Sailed Starship + Tzadkiel (Angel) + Apu-Punchau Severian + Sculpted Flood waves
function epoch3Art(geom, obs, show) {
  if (!isBoxClear([714, 217, 777, 267], obs, 1)) {
    throw new Error("[solar-cycle-timeline] Epoch 3 Tzadkiel starship collides with layout");
  }
  const starship = show(["sc-tzadkiel-ship", "sc-yesod-trial"], tzadkielStarship(745, 243, 0.76));
  const tzadkiel = framedPortrait("tzadkiel", {
    state: "angel",
    x: 608,
    y: 444,
    r: 24,
    ground: "#162a42",
    rim: C.goldLit,
    obs,
    owner: (art) => show(["sc-tzadkiel-ship", "sc-yesod-trial", "sc-dis-tender-jump"], art),
  });
  const apu = framedPortrait("severian", {
    state: "apu-punchau",
    x: 615,
    y: 569,
    r: 28,
    ground: "#281e16",
    rim: C.gold,
    obs,
    owner: (art) => show(["sc-madregot-return", "sc-ushas-flood", "sc-apu-punchau-reign"], art),
  });
  const waves = [];
  for (let wy = 696; wy <= 846; wy += 30) {
    const wave = smooth([[579, wy], [589, wy - 5], [600, wy + 2.2], [610, wy - 2.8]], 4);
    waves.push(pen(wave, 1.35, { tint: C.ushas }));
    waves.push(pen(wave.map(([wx, y]) => [wx, y + 4.2]), 0.8, { tint: C.ushasLit }));
  }
  return group(starship, tzadkiel, apu, show(["sc-ushas-flood", "sc-sunken-nessus", "sc-ushas-bower"], ...waves));
}

// Epoch 4: Golden Long Sun filament + Viron gables + Oreb + Patera Silk + General Mint + Pas + Exodus Landers
function epoch4Art(geom, obs, show) {
  // Golden Long Sun filament strictly RIGHT of "THE LONG SUN WHORL" header (x = 963..1021)
  const sx0 = 964, sx1 = 1021;
  if (!isBoxClear([sx0 - 1, 212, sx1 + 1, 255], obs, 1)) {
    throw new Error("[solar-cycle-timeline] Epoch 4 Long Sun Viron skyline collides with layout");
  }
  const gable = (gx, gw, gh, wallTint, roofTint) => [
    facet(box(gx, 254 - gh, gw, gh), wallTint, false),
    shadow(box(gx + gw * 0.62, 254 - gh, gw * 0.38, gh), false),
    facet([[gx - 1.5, 254 - gh], [gx + gw * 0.5, 254 - gh - gw * 0.42], [gx + gw + 1.5, 254 - gh]], roofTint, false),
    facet(box(gx + gw * 0.38, 254 - gh * 0.62, gw * 0.24, gh * 0.38), C.goldLit, false),
  ];
  const vironCrown = show(
    ["sc-silk-enlightenment", "sc-blood-villa", "sc-calde-silk"],
    glow([[sx0, 218], [sx1, 218], [sx1 + 1, 255], [sx0 - 1, 255]], C.goldLit),
    facet(box(sx0, 214, sx1 - sx0, 5.5), C.gold, false),
    facet(box(sx0 + 4, 215.4, sx1 - sx0 - 8, 2.6), "#fff8dc", false),
    gable(sx0 + 3, 16, 13, "#b89f78", C.urthTint),
    gable(sx0 + 22, 18, 18, "#c8b088", C.umber),
    facet([[sx0 + 43, 254], [sx0 + 43, 227], [sx0 + 48, 221], [sx0 + 53, 227], [sx0 + 53, 254]], C.umberSoft, false),
    strokes([[[sx0 + 2, 254], [sx1 - 2, 254]]], 0.85, C.umber),
  );
  const orebArt = framedPortrait("oreb", {
    state: "perched",
    x: 826,
    y: 376,
    r: 18,
    ground: "#222b36",
    rim: C.whorlTint,
    obs,
    owner: (art) => show(["sc-silk-enlightenment", "sc-blood-villa", "sc-orchid-kypris"], art),
  });
  const silk = framedPortrait("patera-silk", {
    state: "calde",
    x: 844,
    y: 476,
    r: 31,
    ground: "#1c222a",
    rim: C.gold,
    obs,
    owner: (art) => show(["sc-silk-enlightenment", "sc-limna-tunnels", "sc-calde-silk"], art),
  });
  const mint = framedPortrait("maytera-mint", {
    state: "general",
    x: 993,
    y: 666,
    r: 20,
    ground: "#241d24",
    rim: C.oldSun,
    flip: true,
    obs,
    owner: (art) => show(["sc-viron-revolt", "sc-calde-silk"], art),
  });
  const pas = framedPortrait("pas", {
    x: 998,
    y: 718,
    r: 17,
    ground: "#12262e",
    rim: C.mainframe,
    obs,
    owner: (art) => show(["sc-pas-resurrection", "sc-airship-mainframe"], art),
  });
  // Descending orbital Exodus landers cleanly in open left bay RIGHT BESIDE "Viron Tunnel Exodus and Landing Day"
  if (!isBoxClear([802, 814, 850, 864], obs, 1)) {
    throw new Error("[solar-cycle-timeline] Epoch 4 Exodus landers collide with layout");
  }
  const lander = (lx, ly, s = 1) => place(
    group(
      glow(P.circle(0, 3, 6.5, 12), C.goldLit),
      facet([[-7.5, 0], [-4.5, -8.5], [4.5, -8.5], [7.5, 0]], "#4e5c68", false),
      facet([[0, -8.5], [4.5, -8.5], [7.5, 0], [0, 0]], "#2f3a44", false),
      facet([[-4.5, -8.5], [0, -13], [4.5, -8.5]], C.goldLit, false),
      facet([[-8.2, 0], [8.2, 0], [6.6, 2.2], [-6.6, 2.2]], C.umber, false),
      strokes([[[-6.5, 2], [-9.2, 5.2]], [[6.5, 2], [9.2, 5.2]]], 1.0, C.umber),
    ),
    lx,
    ly,
    { scale: s },
  );
  const landers = show(
    ["sc-airship-mainframe", "sc-exodus-landing", "sc-book-of-silk"],
    glow(box(803, 850, 46, 12), C.ushasGlow),
    pen(smooth([[836, 816], [826, 825], [817, 839]], 4), 0.95, { tint: C.gold }),
    pen(smooth([[847, 821], [840, 831], [835, 844]], 4), 0.95, { tint: C.gold }),
    lander(817, 840, 0.80),
    lander(835, 846, 0.72),
    pen(smooth([[803, 855], [815, 853], [826, 856], [838, 853], [849, 855]], 8), 1.1, { tint: C.ushas }),
    pen(smooth([[805, 860], [819, 858], [833, 861], [846, 859]], 6), 0.8, { tint: C.ushasLit }),
  );
  return group(vironCrown, orebArt, silk, mint, pas, landers);
}

// Epoch 5: Moonlit dream-travel vignette + Darkday Whorl shelf emblem + Seawrack beside Island Pit +
// SilkHorn beside Gaon/Blanko + Twin Worlds beside Receding Whorl + High-Contrast Disputed Pit/Green Seam
function epoch5Art(geom, obs, show) {
  const parts = [];
  // Moonlit Matachin Tower & Cilinia's Crypt dream-travel vignette in open left pocket of Urth cell
  if (isBoxClear([1062, 240, 1096, 296], obs, 1)) {
    const mx = 1079, my = 294;
    parts.push(
      group(
        glow(P.circle(mx, my - 22, 18, 16), C.oldSunGlow),
        pen(smooth([[mx - 8, my - 30], [mx, my - 37], [mx + 9, my - 26]], 6), 0.85, { tint: C.gold }),
        facet([[mx - 15, my], [mx - 13, my - 23], [mx - 8, my - 30], [mx - 3, my - 23], [mx - 1, my]], C.urthDeep, false),
        strokes([[[mx - 8, my - 30], [mx - 8, my - 34]]], 0.8, C.urthDeep),
        facet(box(mx - 9.2, my - 18, 2.4, 7), C.goldLit, false),
        facet([[mx + 2, my], [mx + 3.5, my - 15], [mx + 9, my - 20], [mx + 14.5, my - 15], [mx + 16, my]], C.umber, false),
        facet([[mx + 6.5, my], [mx + 6.5, my - 7.5], [mx + 9, my - 10.5], [mx + 11.5, my - 7.5], [mx + 11.5, my]], C.fuligin, false),
        disc(mx + 9, my - 32, 4.0, C.oldSunLit, 16),
        disc(mx + 9, my - 32, 1.7, C.fuligin, 12),
        strokes([[[mx - 16, my], [mx + 16, my]]], 0.8, C.urthTint),
      ),
    );
  }
  // Col. 5 Whorl shelf: engraved small-caps shelf heading + dimmed Darkday Whorl viewport
  // (leaves top purple wire y=324 and bottom purple wire y=416 completely clear!)
  const whorlHeading = engravedHeading(["THE LONG SUN", "WHORL"], 1066, 335, {
    h: 7.4,
    strokeW: 1.0,
    track: 1.45,
    lineStep: 11.4,
    spaceW: 3.4,
  });
  if (!isBoxClear(whorlHeading.box, obs, 1)) {
    throw new Error("[solar-cycle-timeline] Col. 5 Whorl shelf heading collides with layout");
  }
  parts.push(
    group(
      whorlHeading.part,
      facet(box(1066, 356.5, 84, 1.3), C.gold, false),
    ),
  );
  if (isBoxClear([1066, 360, 1152, 408], obs, 1)) {
    const wx = 1109, wy = 383;
    parts.push(
      group(
        viewportPill(1068, 363, 1150, 403, 6.5, C.whorlTint, C.space),
        whorlShip(wx, wy, { len: 48, h: 9.5, angle: 0 }),
        // Darkday eclipsed shadow bands dimming the Long Sun center
        facet(box(wx - 11, wy - 1.4, 22, 2.8), "#3b3532", false),
        star(1078, 372, 1.8, C.goldLit),
        star(1140, 371, 1.7, C.foam),
        star(1138, 395, 1.6, C.goldLit),
      ),
    );
  }
  // Col. 5 Blue & Green shelf: engraved small-caps track heading cleanly in open top-right pocket
  const bgHeading = engravedHeading(["BLUE & GREEN"], 1269, 474, {
    h: 7.6,
    strokeW: 1.02,
    track: 1.45,
    spaceW: 3.4,
  });
  if (!isBoxClear(bgHeading.box, obs, 1)) {
    throw new Error("[solar-cycle-timeline] Col. 5 Blue & Green shelf heading collides with layout");
  }
  parts.push(
    group(
      bgHeading.part,
      facet(box(1269, 484.5, bgHeading.box[2] - 1270, 1.3), C.shortSunLit, false),
    ),
  );
  // Seawrack portrait roundel placed DIRECTLY beside "Seawrack, Island Pit and Krait's Oath"
  parts.push(
    framedPortrait("seawrack", {
      x: 1314,
      y: 549,
      r: 20,
      ground: "#143038",
      rim: C.ushasLit,
      flip: true,
      obs,
      owner: (art) => show(["sc-seawrack-pit", "sc-lizard-jahlee", "sc-wedding-silk"], art),
    }),
  );
  // Weathered SilkHorn roundel right beside "Rajan of Gaon" & "Blanko War"
  parts.push(
    framedPortrait("silkhorn", {
      state: "traveler",
      x: 1312,
      y: 736,
      r: 22,
      ground: "#1a2b28",
      rim: C.shortSunLit,
      flip: true,
      obs,
      owner: (art) => show(["sc-green-pit-silkhorn", "sc-rajan-gaon", "sc-blanko-battle", "sc-dorp-trial"], art),
    }),
  );
  // Twin worlds Blue & Green with receding Whorl star placed directly beside "Co-Editors' Afterword and Receding Whorl"
  if (isDiscClear(1100, 868, 22, obs)) {
    const cx = 1100, cy = 868;
    parts.push(
      show(
        ["sc-shadelow-pajarocu", "sc-editors-afterword"],
        glow(P.circle(cx, cy, 20, 18), C.ushasGlow),
        loopStroke(cx, cy, 21, 9, 0.75, C.umberSoft, 24),
        disc(cx - 9, cy + 3, 7.2, C.briah, 20),
        disc(cx - 9, cy + 3, 6.2, C.blueWorld, 20),
        disc(cx - 10.2, cy + 1.8, 3.8, C.ushasLit, 16),
        disc(cx + 9.5, cy - 3, 6.4, C.shortSun, 20),
        disc(cx + 9.5, cy - 3, 5.4, C.greenWorld, 20),
        disc(cx + 8.5, cy - 4, 3.3, C.shortSunLit, 16),
        star(cx + 16, cy - 14, 3.0, C.goldLit),
      ),
    );
  }
  // High-contrast paired dashed open circles framing Horn's disputed Island Pit vs. Green lander death:
  // dark backing dashes keep Parchment/Ink crisp while bright luminous gold-amber dashes (#f6be48)
  // glow vividly on dark Relief so the open dispute never vanishes in any style.
  const pitEv = geom.eventById.get("sc-seawrack-pit");
  const greenEv = geom.eventById.get("sc-green-pit-silkhorn");
  if (pitEv && greenEv) {
    const darkDashes = [];
    const brightDashes = [];
    for (const [px, py] of [pitEv.at, greenEv.at]) {
      for (let i = 0; i < 8; i++) {
        const a0 = i * 45 + 6, a1 = i * 45 + 31;
        darkDashes.push([P.polar(px, py, 13.0, a0), P.polar(px, py, 13.0, a1)]);
        brightDashes.push([P.polar(px, py, 11.8, a0), P.polar(px, py, 11.8, a1)]);
      }
    }
    // Delicate vertical dashed alignment seam linking sc-seawrack-pit down to sc-green-pit-silkhorn's tAlt ghost circle
    if (greenEv._ghostX !== undefined) {
      const gx = greenEv._ghostX;
      const y0 = pitEv.at[1] + 14;
      const y1 = greenEv.at[1] - 7;
      for (let yy = y0; yy + 4 < y1; yy += 9) {
        darkDashes.push([[gx + 0.7, yy], [gx + 0.7, Math.min(yy + 4.5, y1)]]);
        brightDashes.push([[gx, yy], [gx, Math.min(yy + 4.5, y1)]]);
      }
    }
    parts.push(
      show(
        ["sc-seawrack-pit", "sc-green-pit-silkhorn"],
        strokes(darkDashes, 1.15, "#241612"),
        strokes(brightDashes, 1.65, "#f6be48"),
      ),
    );
  }
  return group(...parts);
}

// ── Quiet Archival Footer Key Plinth (y = 918 .. 948) ──
function footerPlinth() {
  return group(
    glow(box(26, 917, 1348, 30), C.deepTimeGlow),
    strokes([[[26, 947], [1374, 947]]], 0.75, C.umberSoft),
  );
}

// Assemble full painted standard-3 scene from deterministic prepared timeline geometry.
function buildTimelineScene(geom) {
  const obs = collectObstacles(geom);
  // Keep vignettes in geom.scene behind paintEngraved typography (avoids drawChosenLayer
  // pasting static portraits over refitted tour labels on engraved-band timelines).
  const show = (_ids, ...parts) => group(...parts);
  const raw = group(
    epochAtmospheres(geom),
    whorlTransitStrip(geom),
    epochBreakVeins(geom),
    leftCrestOldSun(),
    rightCrestShortSun(),
    epoch1Art(geom, obs, show),
    epoch2Art(geom, obs, show),
    epoch3Art(geom, obs, show),
    epoch4Art(geom, obs, show),
    epoch5Art(geom, obs, show),
    footerPlinth(),
  );
  const compact = lean(merge(raw, { crisp: 10, reach: 0.3 }), { off: 0.16 });
  return tidy(compact);
}

module.exports = { buildTimelineScene };
