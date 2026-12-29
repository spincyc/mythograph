// Illuminated copperplate artwork, three nested manuscript codices, five
// sculpted arched mind-transfer bridges, cast.js portrait roundels, and
// 9+ sculpted Wolfean emblems for `solar-cycle-epistemic` (diagram:board, standard: 3).
//
// Pure uppercase M / L / Q / C / Z paths ONLY (zero H/V/A commands, so every
// path coordinate stream has strictly even (x, y) pairs).
// All dark/black fills use standard-3 weight 2 ("deep") rather than weight 3 so
// dark hair, fuligin masks, Oreb's plumage, and obsidian thorns stay deeply dark
// across parchment, relief (dark), and ink (monochrome) styles.
"use strict";

const cast = require("./cast");
const K = require("../../kit/shapes");
const { lean } = require("../../kit/write");

const r1 = (n) => Math.round(n * 10) / 10;

// =============================================================================
// PURE M / L / Q / C / Z PATH PRIMITIVES
// =============================================================================

function rectPath(x, y, w, h) {
  const x1 = r1(x + w), y1 = r1(y + h);
  return `M${r1(x)} ${r1(y)}L${x1} ${r1(y)}L${x1} ${y1}L${r1(x)} ${y1}Z`;
}

function pillPath(x, y, w, h) {
  const rad = Math.min(w / 2, h / 2);
  const k = rad * 0.55228475;
  const x0 = x, x1 = x + w, y0 = y, y1 = y + h, cy = y + h / 2;
  return [
    `M${r1(x0 + rad)} ${r1(y0)}`,
    `L${r1(x1 - rad)} ${r1(y0)}`,
    `C${r1(x1 - rad + k)} ${r1(y0)} ${r1(x1)} ${r1(cy - k)} ${r1(x1)} ${r1(cy)}`,
    `C${r1(x1)} ${r1(cy + k)} ${r1(x1 - rad + k)} ${r1(y1)} ${r1(x1 - rad)} ${r1(y1)}`,
    `L${r1(x0 + rad)} ${r1(y1)}`,
    `C${r1(x0 + rad - k)} ${r1(y1)} ${r1(x0)} ${r1(cy + k)} ${r1(x0)} ${r1(cy)}`,
    `C${r1(x0)} ${r1(cy - k)} ${r1(x0 + rad - k)} ${r1(y0)} ${r1(x0 + rad)} ${r1(y0)}Z`,
  ].join("");
}

function circlePath(cx, cy, r) {
  const k = r * 0.55228475;
  return [
    `M${r1(cx)} ${r1(cy - r)}`,
    `C${r1(cx + k)} ${r1(cy - r)} ${r1(cx + r)} ${r1(cy - k)} ${r1(cx + r)} ${r1(cy)}`,
    `C${r1(cx + r)} ${r1(cy + k)} ${r1(cx + k)} ${r1(cy + r)} ${r1(cx)} ${r1(cy + r)}`,
    `C${r1(cx - k)} ${r1(cy + r)} ${r1(cx - r)} ${r1(cy + k)} ${r1(cx - r)} ${r1(cy)}`,
    `C${r1(cx - r)} ${r1(cy - k)} ${r1(cx - k)} ${r1(cy - r)} ${r1(cx)} ${r1(cy - r)}Z`,
  ].join("");
}

function ellipsePath(cx, cy, rx, ry) {
  const kx = rx * 0.55228475;
  const ky = ry * 0.55228475;
  return [
    `M${r1(cx)} ${r1(cy - ry)}`,
    `C${r1(cx + kx)} ${r1(cy - ry)} ${r1(cx + rx)} ${r1(cy - ky)} ${r1(cx + rx)} ${r1(cy)}`,
    `C${r1(cx + rx)} ${r1(cy + ky)} ${r1(cx + kx)} ${r1(cy + ry)} ${r1(cx)} ${r1(cy + ry)}`,
    `C${r1(cx - kx)} ${r1(cy + ry)} ${r1(cx - rx)} ${r1(cy + ky)} ${r1(cx - rx)} ${r1(cy)}`,
    `C${r1(cx - rx)} ${r1(cy - ky)} ${r1(cx - kx)} ${r1(cy - ry)} ${r1(cx)} ${r1(cy - ry)}Z`,
  ].join("");
}

function polar(cx, cy, r, deg) {
  const rad = (deg * Math.PI) / 180;
  return [r1(cx + Math.cos(rad) * r), r1(cy + Math.sin(rad) * r)];
}

function arcPts(cx, cy, rx, ry, deg0, deg1, steps = 16) {
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const rad = ((deg0 + ((deg1 - deg0) * i) / steps) * Math.PI) / 180;
    pts.push([r1(cx + Math.cos(rad) * rx), r1(cy + Math.sin(rad) * ry)]);
  }
  return pts;
}

function polyPath(pts, closed = false) {
  if (!pts || pts.length < 2) return "";
  return (
    `M${r1(pts[0][0])} ${r1(pts[0][1])}` +
    pts.slice(1).map((p) => `L${r1(p[0])} ${r1(p[1])}`).join("") +
    (closed ? "Z" : "")
  );
}

function starPath(cx, cy, rOut, rIn, spikes = 4, offsetDeg = -90) {
  const pts = [];
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? rOut : rIn;
    pts.push(polar(cx, cy, r, offsetDeg + (i * 180) / spikes));
  }
  return polyPath(pts, true);
}

function diamondPath(cx, cy, rx, ry = rx) {
  return `M${r1(cx)} ${r1(cy - ry)}L${r1(cx + rx)} ${r1(cy)}L${r1(cx)} ${r1(cy + ry)}L${r1(cx - rx)} ${r1(cy)}Z`;
}

function finial(x, y, tint = "gold") {
  return { mark: "shape", path: diamondPath(x, y, 3.6, 3.6), fill: tint, tint, line: "solid", weight: 0.9 };
}

function clickableMotifMeta(motif, src) {
  if (!motif) return {};
  return {
    id: motif.id,
    name: motif.name,
    locator: motif.locator,
    note: motif.textual_mechanics,
    refs: src.refs(motif.refs),
  };
}

// =============================================================================
// CAST.JS PORTRAIT ROUNDELS -> STANDARD-3 MULTI-VALUE COPPERPLATE ENGRAVING
// =============================================================================

function rgbToHsl(hex) {
  const clean = String(hex || "#49392a").replace("#", "");
  const full = clean.length === 3 ? clean.replace(/(.)/g, "$1$1") : clean;
  const r = parseInt(full.slice(0, 2), 16) / 255;
  const g = parseInt(full.slice(2, 4), 16) / 255;
  const b = parseInt(full.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  if (d < 0.001) return { h: 0, s: 0, l };
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = max === r ? ((g - b) / d + (g < b ? 6 : 0)) : max === g ? ((b - r) / d + 2) : ((r - g) / d + 4);
  return { h: h * 60, s, l };
}

// Maps any cast.js hex pigment onto standard-3 engraved weights (0.4 pale, 1 mid, 2 deep).
// Crucially uses weight 2 (never 3!) for darks so relief (dark) mode renders dark hair,
// fuligin masks, and Oreb's black feathers deeply dark rather than inverted light ink.
function hexToBoardStyle(hex, kind) {
  if (kind === "pen") return { fill: "ink", weight: 2 };
  if (kind === "shade") return { fill: "ink", weight: 2 };
  const { h, s, l } = rgbToHsl(hex);
  if (l >= 0.84 && s < 0.48) return { fill: "paper", weight: 0.4 };
  if (l < 0.21) return { fill: "ink", weight: 2 };
  if (s < 0.2) {
    if (l < 0.36) return { fill: "ink", weight: 2 };
    if (l < 0.64) return { fill: "ink", weight: 1 };
    return { fill: "ink", weight: 0.4 };
  }
  let hue = "gold";
  if (h < 16 || h >= 342) hue = "red";
  else if (h < 40) hue = "orange";
  else if (h < 70) hue = "gold";
  else if (h < 158) hue = "green";
  else if (h < 198) hue = "teal";
  else if (h < 252) hue = "blue";
  else if (h < 312) hue = "violet";
  else hue = "rose";

  // Keep bright reds (Oreb beak, lips) vivid at weight 3; all other darks stay at weight 2
  const weight = l >= 0.72 ? 0.4 : l >= 0.42 ? 1 : (hue === "red" && l >= 0.32 ? 3 : 2);
  return { fill: hue, weight };
}

function partToBoardMarks(part, { lens } = {}) {
  const out = [];
  for (const s of part.structures || []) {
    if (s.kind === "glow" || !s.points || s.points.length < 3) continue;
    const pts = s.soft || s.curve ? K.smooth(s.points, 3.2, true) : s.points;
    const d = polyPath(pts, true);
    if (!d) continue;
    const { fill, weight } = hexToBoardStyle(s.tint, s.kind);
    const prev = out[out.length - 1];
    if (prev && prev.fill === fill && prev.weight === weight && prev.line === "none") {
      prev.path += d;
    } else {
      out.push({
        mark: "shape",
        path: d,
        fill,
        tint: fill === "paper" ? "ink" : fill,
        line: "none",
        weight,
        ...(lens ? { lens } : {}),
      });
    }
  }
  return out;
}

// High-craft copperplate portrait cameo using cast.js roundel() with fine facial detailing.
function portraitRoundel(who, { state, x, y, r = 24, flip = false, bgTint = "gold", bgWeight = 0.4, rimTint = "gold", fine = true, lens } = {}) {
  const raw = cast.roundel(who, { state, x, y, r, flip, ground: null, rim: null, fine });
  const slim = lean(raw, { off: 0.34 });
  const inner = partToBoardMarks(slim, { lens });
  return [
    { mark: "shape", path: circlePath(x, y, r + 3.6), fill: "paper", tint: rimTint, line: "solid", weight: 1.25, ...(lens ? { lens } : {}) },
    { mark: "shape", path: circlePath(x, y, r + 0.6), fill: bgTint, tint: bgTint === "paper" ? "ink" : bgTint, line: "none", weight: bgWeight, ...(lens ? { lens } : {}) },
    ...inner,
    { mark: "shape", path: circlePath(x, y, r + 0.6), tint: rimTint, line: "solid", weight: 1.05, ...(lens ? { lens } : {}) },
  ];
}

// Paired twin portraits for Hoof & Hide (On Blue's Waters Ch. 1: handsome twin sons of Horn & Nettle
// taking after Nettle's warm brown hair and tan skin, dressed in working Blue tunics).
function twinLook(coatHex, shadowHex) {
  return {
    s: 0.99,
    w: [20.5, 14.4, 14.8],
    skin: cast.PALETTE.SKIN_TAN,
    hair: "#4a3224",
    hairLight: "#7a5842",
    style: "short",
    face: "plain",
    eye: "#3a2a20",
    mouth: "calm",
    wear: "tunic",
    top: coatHex,
    shadow: shadowHex,
    hose: "#3c3632",
    shoe: "#221c18",
    belt: cast.PALETTE.LEATHER,
  };
}

function hoofHideRoundels(x, y, r = 19, lens) {
  const dx = r * 0.96;
  return [
    ...portraitRoundel(twinLook("#5e4b38", "#3e3024"), { x: x - dx, y, r, flip: false, bgTint: "gold", bgWeight: 0.4, rimTint: "gold", lens }),
    ...portraitRoundel(twinLook("#3c5658", "#243739"), { x: x + dx, y, r, flip: true, bgTint: "teal", bgWeight: 0.4, rimTint: "gold", lens }),
  ];
}

// =============================================================================
// ARCHITECTURAL FOLIO FRAMES: NESTED CODICES, ARCHED BRIDGES & SPECIMEN TRAYS
// =============================================================================

// Open illuminated manuscript codex frame (left nested column) with bound spine rib,
// stacked gilded page edges, corner brass clasps, and subtle nesting connector.
function codexFrame([x, y, w, h], { tint = "gold", open = false, lens } = {}) {
  const marks = [];
  const sp = 12, pe = 5.5;
  const lx = r1(x), ty = r1(y), rx = r1(x + w), by = r1(y + h);

  // Stacked page-block edge shadow
  marks.push({
    mark: "shape",
    path: `M${r1(lx + sp)} ${r1(ty + 4)}L${r1(rx + pe)} ${r1(ty + 4)}L${r1(rx + pe)} ${r1(by + pe)}L${r1(lx + sp)} ${r1(by + pe)}Z`,
    fill: "ink",
    tint: "ink",
    line: "none",
    weight: 0.4,
    ...(lens ? { lens } : {}),
  });

  // Main parchment folio leaf
  marks.push({
    mark: "shape",
    path: rectPath(lx + sp, ty, w - sp, h),
    fill: "paper",
    tint,
    line: open ? "dashed" : "solid",
    weight: 1.25,
    ...(lens ? { lens } : {}),
  });

  // Bound spine rib with raised cord bands
  marks.push({
    mark: "shape",
    path: `M${r1(lx + 4)} ${ty}L${r1(lx + sp)} ${ty}L${r1(lx + sp)} ${by}L${r1(lx + 4)} ${by}Q${lx} ${r1((ty + by) / 2)} ${r1(lx + 4)} ${ty}Z`,
    fill: tint,
    tint,
    line: "solid",
    weight: 1.15,
    ...(lens ? { lens } : {}),
  });

  const cordCount = Math.max(3, Math.round(h / 52));
  const detailSegs = [];
  for (let i = 1; i < cordCount; i++) {
    const cy = r1(ty + (h * i) / cordCount);
    detailSegs.push(`M${r1(lx + 2)} ${cy}L${r1(lx + sp)} ${cy}`);
  }
  // Stacked folio leaves along right & bottom edge + brass corner clasps
  detailSegs.push(
    `M${r1(rx + 2.4)} ${r1(ty + 6)}L${r1(rx + 2.4)} ${r1(by + 2.4)}L${r1(lx + sp + 4)} ${r1(by + 2.4)}`,
    `M${r1(rx + 4.8)} ${r1(ty + 8)}L${r1(rx + 4.8)} ${r1(by + 4.8)}L${r1(lx + sp + 7)} ${r1(by + 4.8)}`,
    `M${r1(rx - 10)} ${ty}L${rx} ${ty}L${rx} ${r1(ty + 10)}`,
    `M${r1(rx - 10)} ${by}L${rx} ${by}L${rx} ${r1(by - 10)}`,
  );

  marks.push(
    { mark: "shape", path: detailSegs.join(""), tint, line: "solid", weight: 0.85, ...(lens ? { lens } : {}) },
    { mark: "rule", points: [[r1(lx + sp + 12), r1(ty + 26)], [r1(rx - 14), r1(ty + 26)]], tint, line: "dotted", weight: 0.9, ...(lens ? { lens } : {}) },
  );
  return marks;
}

// Nested outer spine rail linking all three chronicles cleanly (stays clear of SW corner filigree!)
function nestingSpineRail() {
  return [
    { mark: "rule", points: [[38, 232], [38, 904]], tint: "gold", line: "solid", weight: 1.55 },
    { mark: "rule", points: [[38, 232], [48, 232]], tint: "gold", line: "solid", weight: 1.3 },
    { mark: "rule", points: [[38, 490], [60, 490]], tint: "gold", line: "solid", weight: 1.3 },
    { mark: "rule", points: [[38, 690], [72, 690]], tint: "gold", line: "solid", weight: 1.3 },
    { mark: "rule", points: [[38, 904], [72, 904]], tint: "gold", line: "solid", weight: 1.3 },
    finial(38, 232, "gold"),
    finial(38, 490, "gold"),
    finial(38, 690, "gold"),
    finial(38, 904, "gold"),
  ];
}

// Sculpted arched copperplate viaduct / mind-transfer bridge sweeping from left codex to right proof.
// Both ends meet their vertical piers flush at x0 and x1 (never poking past piers on diagonal spans!),
// with a gently arched top handrail and an upward-curving underside masonry soffit arch with voussoirs.
function archedBridge([x0, y0], [x1, y1], { half = 26, bow = 14, tint = "teal", dashed = false, lens } = {}) {
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;

  // Vertical-walled abutments at x0 and x1; top rail bows gently upward, underside arches upward
  const tA = [x0, y0 - half];
  const tB = [x1, y1 - half];
  const bA = [x0, y0 + half + 5];
  const bB = [x1, y1 + half + 5];
  const tMid = [mx, my - half - bow * 0.22];
  const bMid = [mx, my + half + 5 - bow];

  // Bridge spandrel silhouette (single closed curved path)
  const spandrel = [
    `M${r1(tA[0])} ${r1(tA[1])}`,
    `Q${r1(tMid[0])} ${r1(tMid[1])} ${r1(tB[0])} ${r1(tB[1])}`,
    `L${r1(bB[0])} ${r1(bB[1])}`,
    `Q${r1(bMid[0])} ${r1(bMid[1])} ${r1(bA[0])} ${r1(bA[1])}Z`,
  ].join("");

  // Inner engraved soffit molding parallel to the underside masonry arch
  const bA2 = [x0, y0 + half + 0.5];
  const bB2 = [x1, y1 + half + 0.5];
  const bMid2 = [mx, my + half + 0.5 - bow];
  const soffit = `M${r1(bA2[0])} ${r1(bA2[1])}Q${r1(bMid2[0])} ${r1(bMid2[1])} ${r1(bB2[0])} ${r1(bB2[1])}`;

  // Flared left and right bridge abutments anchored flush against the codex & specimen tray margins
  const pierL = rectPath(x0 - 4, y0 - half - 4, 8, half * 2 + 12);
  const pierR = rectPath(x1 - 4, y1 - half - 4, 8, half * 2 + 12);

  // Subtle radial voussoir ticks along the underside soffit arch
  const ticks = [];
  for (let i = 1; i <= 7; i++) {
    const t = i / 8;
    const it = 1 - t;
    const ox = it * it * bA[0] + 2 * it * t * bMid[0] + t * t * bB[0];
    const oy = it * it * bA[1] + 2 * it * t * bMid[1] + t * t * bB[1];
    const ix = it * it * bA2[0] + 2 * it * t * bMid2[0] + t * t * bB2[0];
    const iy = it * it * bA2[1] + 2 * it * t * bMid2[1] + t * t * bB2[1];
    ticks.push(`M${r1(ox)} ${r1(oy)}L${r1(ix)} ${r1(iy)}`);
  }

  return [
    { mark: "shape", path: spandrel, fill: tint, tint, line: "none", weight: 0.4, ...(lens ? { lens } : {}) },
    { mark: "shape", path: spandrel, tint, line: dashed ? "dashed" : "solid", weight: 1.0, ...(lens ? { lens } : {}) },
    { mark: "shape", path: soffit, tint, line: dashed ? "dashed" : "solid", weight: 0.75, ...(lens ? { lens } : {}) },
    { mark: "shape", path: ticks.join(""), tint, line: "solid", weight: 0.65, ...(lens ? { lens } : {}) },
    { mark: "shape", path: `${pierL}${pierR}`, fill: tint, tint, line: "solid", weight: 0.95, ...(lens ? { lens } : {}) },
  ];
}

// Custom sculpted outer pill rim for hero (double) or open-riddle (dashed) rounded mind-transfer cards
// (avoids diagram-15-board.js drawing a square box outline around round cards!).
function pillHalo([x, y, w, h], { tint = "teal", line = "solid", pad = 3.2, weight = 1.2, lens } = {}) {
  return {
    mark: "shape",
    path: pillPath(x - pad, y - pad, w + pad * 2, h + pad * 2),
    tint,
    line,
    weight,
    ...(lens ? { lens } : {}),
  };
}

// Chamfered specimen evidence tray for the right column (Relics, Proofs & Slips)
function specimenTray([x, y, w, h], { tint = "red", dashed = false, lens } = {}) {
  const c = 10;
  const x0 = r1(x), y0 = r1(y), x1 = r1(x + w), y1 = r1(y + h);
  const tray = `M${r1(x0 + c)} ${y0}L${r1(x1 - c)} ${y0}L${x1} ${r1(y0 + c)}L${x1} ${r1(y1 - c)}L${r1(x1 - c)} ${y1}L${r1(x0 + c)} ${y1}L${x0} ${r1(y1 - c)}L${x0} ${r1(y0 + c)}Z`;
  const inner = `M${r1(x0 + c + 3)} ${r1(y0 + 3.5)}L${r1(x1 - c - 3)} ${r1(y0 + 3.5)}M${r1(x0 + c + 3)} ${r1(y1 - 3.5)}L${r1(x1 - c - 3)} ${r1(y1 - 3.5)}`;
  return [
    { mark: "shape", path: tray, fill: "paper", tint, line: dashed ? "dashed" : "solid", weight: 1.1, ...(lens ? { lens } : {}) },
    { mark: "shape", path: inner, tint, line: "dotted", weight: 0.7, ...(lens ? { lens } : {}) },
  ];
}

// Top-right masthead Masked Scribes medallion frieze (replaces fake READINGS buttons)
function scribeFrieze([x, y, w, h]) {
  const x0 = r1(x), y0 = r1(y), x1 = r1(x + w), y1 = r1(y + h);
  const c = 9;
  const frame = `M${r1(x0 + c)} ${y0}L${r1(x1 - c)} ${y0}L${x1} ${r1(y0 + c)}L${x1} ${r1(y1 - c)}L${r1(x1 - c)} ${y1}L${r1(x0 + c)} ${y1}L${x0} ${r1(y1 - c)}L${x0} ${r1(y0 + c)}Z`;
  const cy = y0 + 55;
  const xs = [x0 + 50, x0 + w / 2, x1 - 50];
  return [
    { mark: "shape", path: frame, fill: "paper", tint: "gold", line: "solid", weight: 1.1 },
    { mark: "rule", points: [[r1(xs[0] + 29), cy], [r1(xs[1] - 29), cy]], tint: "gold", line: "dotted", weight: 1.0 },
    { mark: "rule", points: [[r1(xs[1] + 29), cy], [r1(xs[2] - 29), cy]], tint: "gold", line: "dotted", weight: 1.0 },
    ...portraitRoundel("severian", { state: "journeyman", x: xs[0], y: cy, r: 24, bgTint: "gold", bgWeight: 0.4, rimTint: "gold" }),
    ...portraitRoundel("horn", { state: "student", x: xs[1], y: cy, r: 24, bgTint: "gold", bgWeight: 0.4, rimTint: "gold" }),
    ...portraitRoundel("silkhorn", { state: "traveler", x: xs[2], y: cy, r: 24, bgTint: "teal", bgWeight: 1, rimTint: "teal" }),
  ];
}

// =============================================================================
// 10 SCULPTED WOLFEAN COPPERPLATE SVG EMBLEMS (STRICTLY M / L / Q / C / Z ONLY)
// =============================================================================

// 1. Welded Lead Coffer & Shattered Sapphire Thorn (New Sun — Top-Left Masthead)
function leadCofferThornEmblem(cx, cy, motif, src) {
  const vx = cx - 4, vy = cy - 4;
  const rigging = [
    `M${r1(cx - 58)} ${r1(cy - 38)}L${r1(cx + 54)} ${r1(cy + 30)}`,
    `M${r1(cx - 60)} ${r1(cy - 22)}L${r1(cx + 40)} ${r1(cy + 38)}`,
    `M${r1(cx - 44)} ${r1(cy - 42)}L${r1(cx + 58)} ${r1(cy + 14)}`,
  ].join("");
  const vortexOuter = ellipsePath(vx, vy, 54, 34);
  const vortexArms = [
    polyPath(arcPts(vx, vy, 43, 25, -158, -18, 12), false),
    polyPath(arcPts(vx, vy, 43, 25, 22, 162, 12), false),
  ].join("");
  const stars = [
    starPath(cx - 50, cy - 30, 4.8, 1.6, 4),
    starPath(cx + 46, cy - 34, 4.4, 1.5, 4),
    starPath(cx - 48, cy + 30, 3.8, 1.3, 4),
    starPath(cx + 52, cy + 6, 3.8, 1.3, 4),
  ].join("");

  const bx = cx - 18, by = cy + 6;
  const cofferTop = `M${r1(bx - 28)} ${r1(by - 10)}L${r1(bx - 14)} ${r1(by - 23)}L${r1(bx + 30)} ${r1(by - 23)}L${r1(bx + 16)} ${r1(by - 10)}Z`;
  const cofferFront = rectPath(bx - 28, by - 10, 44, 27);
  const cofferSide = `M${r1(bx + 16)} ${r1(by - 10)}L${r1(bx + 30)} ${r1(by - 23)}L${r1(bx + 30)} ${r1(by + 4)}L${r1(bx + 16)} ${r1(by + 17)}Z`;
  const cofferHatch = [
    `M${r1(bx + 19)} ${r1(by - 8)}L${r1(bx + 19)} ${r1(by + 14)}`,
    `M${r1(bx + 23)} ${r1(by - 12)}L${r1(bx + 23)} ${r1(by + 10)}`,
    `M${r1(bx + 27)} ${r1(by - 16)}L${r1(bx + 27)} ${r1(by + 6)}`,
    `M${r1(bx - 28)} ${r1(by - 4)}Q${r1(bx - 17)} ${r1(by - 6.5)} ${r1(bx - 6)} ${r1(by - 3.5)}Q${r1(bx + 5)} ${r1(by - 1.5)} ${r1(bx + 16)} ${r1(by - 4)}`,
    `M${r1(bx + 16)} ${r1(by - 4)}L${r1(bx + 30)} ${r1(by - 17)}`,
    `M${r1(bx - 12)} ${r1(by - 23)}L${r1(bx - 19)} ${r1(by - 10)}L${r1(bx - 19)} ${r1(by + 17)}`,
    `M${r1(bx + 14)} ${r1(by - 23)}L${r1(bx + 7)} ${r1(by - 10)}L${r1(bx + 7)} ${r1(by + 17)}`,
    rectPath(bx - 10, by - 10, 8, 11),
  ].join("");
  const cloakKnot = [
    `M${r1(bx - 30)} ${r1(by + 4)}Q${r1(bx - 10)} ${r1(by + 7)} ${r1(bx + 16)} ${r1(by + 4)}`,
    `M${r1(bx - 6)} ${r1(by + 6)}L${r1(bx - 11)} ${r1(by + 20)}M${r1(bx - 6)} ${r1(by + 6)}L${r1(bx)} ${r1(by + 19)}`,
  ].join("");

  const tx = cx + 35, ty = cy + 6;
  const sapphireLeft = `M${r1(tx - 16)} ${r1(ty - 10)}L${r1(tx - 6)} ${r1(ty - 23)}L${r1(tx - 1)} ${r1(ty - 5)}L${r1(tx - 11)} ${r1(ty + 11)}Z`;
  const sapphireRight = `M${r1(tx + 8)} ${r1(ty - 18)}L${r1(tx + 19)} ${r1(ty - 5)}L${r1(tx + 15)} ${r1(ty + 13)}L${r1(tx + 4)} ${r1(ty + 4)}Z`;
  const hookedThorn = [
    `M${r1(tx - 8)} ${r1(ty + 21)}`,
    `Q${r1(tx - 7)} ${r1(ty + 3)} ${r1(tx + 2)} ${r1(ty - 15)}`,
    `Q${r1(tx + 8)} ${r1(ty - 25)} ${r1(tx + 12)} ${r1(ty - 30)}`,
    `Q${r1(tx + 9)} ${r1(ty - 12)} ${r1(tx + 5)} ${r1(ty + 5)}`,
    `Q${r1(tx + 4)} ${r1(ty + 17)} ${r1(tx + 8)} ${r1(ty + 22)}`,
    `Q${r1(tx)} ${r1(ty + 24)} ${r1(tx - 8)} ${r1(ty + 21)}Z`,
  ].join("");
  const thornSpark = starPath(tx + 11, ty - 27, 7.2, 2.3, 6);

  const lens = ["lens-scribe-chains", "lens-relic-mechanics"];
  return [
    { mark: "shape", path: vortexOuter, tint: "violet", line: "dotted", weight: 0.9, lens },
    { mark: "shape", path: vortexArms, tint: "violet", line: "dashed", weight: 0.85, lens },
    { mark: "shape", path: rigging, tint: "gold", line: "solid", weight: 0.7, lens },
    { mark: "shape", path: stars, fill: "gold", tint: "gold", line: "solid", weight: 0.7, lens },
    { mark: "shape", path: cofferSide, fill: "gold", tint: "gold", line: "none", weight: 2, lens },
    { mark: "shape", path: cofferSide, tint: "ink", line: "solid", weight: 1.0, lens },
    { mark: "shape", path: cofferTop, fill: "paper", tint: "gold", line: "solid", weight: 1.1, lens },
    { mark: "shape", path: cofferFront, fill: "gold", tint: "gold", line: "none", weight: 1, lens },
    {
      mark: "shape",
      ...clickableMotifMeta(motif, src),
      path: cofferFront,
      tint: "ink",
      line: "solid",
      weight: 1.35,
      lens,
    },
    { mark: "shape", path: cofferHatch, tint: "ink", line: "solid", weight: 0.9, lens },
    { mark: "shape", path: cloakKnot, tint: "red", line: "solid", weight: 1.05, lens },
    { mark: "shape", path: `${sapphireLeft}${sapphireRight}`, fill: "blue", tint: "blue", line: "none", weight: 1, lens },
    { mark: "shape", path: `${sapphireLeft}${sapphireRight}`, tint: "blue", line: "solid", weight: 1.0, lens },
    { mark: "shape", path: hookedThorn, fill: "ink", tint: "ink", line: "none", weight: 2, lens },
    { mark: "shape", path: hookedThorn, tint: "ink", line: "solid", weight: 1.0, lens },
    { mark: "shape", path: thornSpark, fill: "red", tint: "red", line: "none", weight: 3, lens },
  ];
}

// 2. Night Chough (Oreb) over Twin Orbs of Blue & Green (Short Sun — Top-Right Masthead)
function choughTwinOrbsEmblem(cx, cy, motif, src) {
  const blueX = cx - 29, blueY = cy + 22;
  const greenX = cx + 29, greenY = cy + 22;
  const orbR = 21;
  const conjArc = polyPath(arcPts(cx, cy + 16, 52, 33, -158, -22, 14), false);

  const wx = cx + 42, wy = cy - 28;
  const whorlSpool = [
    `M${r1(wx - 14)} ${r1(wy - 5)}L${r1(wx + 14)} ${r1(wy - 5)}L${r1(wx + 10)} ${r1(wy - 2)}L${r1(wx - 10)} ${r1(wy - 2)}Z`,
    rectPath(wx - 10, wy - 2, 20, 5),
    `M${r1(wx - 14)} ${r1(wy + 6)}L${r1(wx + 14)} ${r1(wy + 6)}L${r1(wx + 10)} ${r1(wy + 3)}L${r1(wx - 10)} ${r1(wy + 3)}Z`,
  ].join("");
  const whorlLongSun = `M${r1(wx - 8)} ${r1(wy + 0.5)}L${r1(wx + 8)} ${r1(wy + 0.5)}`;

  const blueWaves = [
    `M${r1(blueX - 17)} ${r1(blueY - 6)}Q${r1(blueX - 6)} ${r1(blueY - 10)} ${r1(blueX + 2)} ${r1(blueY - 6)}Q${r1(blueX + 10)} ${r1(blueY - 3)} ${r1(blueX + 17)} ${r1(blueY - 6)}`,
    `M${r1(blueX - 19)} ${r1(blueY + 2)}Q${r1(blueX - 8)} ${r1(blueY - 2)} ${r1(blueX + 2)} ${r1(blueY + 2)}Q${r1(blueX + 10)} ${r1(blueY + 5)} ${r1(blueX + 19)} ${r1(blueY + 2)}`,
    `M${r1(blueX - 15)} ${r1(blueY + 10)}Q${r1(blueX)} ${r1(blueY + 7)} ${r1(blueX + 15)} ${r1(blueY + 10)}`,
  ].join("");
  const greenCanopy = `M${r1(greenX - 18)} ${r1(greenY + 4)}Q${r1(greenX - 14)} ${r1(greenY - 9)} ${r1(greenX - 5)} ${r1(greenY - 5)}Q${r1(greenX)} ${r1(greenY - 15)} ${r1(greenX + 8)} ${r1(greenY - 8)}Q${r1(greenX + 16)} ${r1(greenY - 9)} ${r1(greenX + 18)} ${r1(greenY + 3)}Q${r1(greenX + 15)} ${r1(greenY + 14)} ${r1(greenX)} ${r1(greenY + 16)}Q${r1(greenX - 15)} ${r1(greenY + 14)} ${r1(greenX - 18)} ${r1(greenY + 4)}Z`;
  const perch = `M${r1(cx - 24)} ${r1(cy - 1)}Q${r1(cx)} ${r1(cy - 5)} ${r1(cx + 24)} ${r1(cy - 1)}`;

  const ox = cx - 4, oy = cy - 16;
  const choughBody = [
    `M${r1(ox - 14)} ${r1(oy - 12)}`,
    `C${r1(ox - 10)} ${r1(oy - 22)} ${r1(ox + 3)} ${r1(oy - 21)} ${r1(ox + 6)} ${r1(oy - 12)}`,
    `C${r1(ox + 15)} ${r1(oy - 10)} ${r1(ox + 28)} ${r1(oy - 2)} ${r1(ox + 37)} ${r1(oy + 10)}`,
    `L${r1(ox + 25)} ${r1(oy + 9)}L${r1(ox + 30)} ${r1(oy + 14)}L${r1(ox + 13)} ${r1(oy + 10)}`,
    `C${r1(ox + 2)} ${r1(oy + 12)} ${r1(ox - 11)} ${r1(oy + 9)} ${r1(ox - 15)} ${r1(oy - 2)}`,
    `C${r1(ox - 17)} ${r1(oy - 6)} ${r1(ox - 17)} ${r1(oy - 10)} ${r1(ox - 14)} ${r1(oy - 12)}Z`,
  ].join("");
  const choughBeak = `M${r1(ox - 14)} ${r1(oy - 14)}Q${r1(ox - 24)} ${r1(oy - 14)} ${r1(ox - 31)} ${r1(oy - 8)}Q${r1(ox - 22)} ${r1(oy - 9)} ${r1(ox - 14)} ${r1(oy - 9)}Z`;
  const choughLegs = `M${r1(ox - 2)} ${r1(oy + 9)}L${r1(ox - 4)} ${r1(cy - 2)}M${r1(ox + 6)} ${r1(oy + 9)}L${r1(ox + 8)} ${r1(cy - 2)}`;
  const choughEye = circlePath(ox - 9, oy - 14, 2.0);

  const lens = ["lens-memory-traps", "lens-silkhorn-riddle"];
  return [
    { mark: "shape", path: conjArc, tint: "teal", line: "dotted", weight: 0.9, lens },
    { mark: "shape", path: whorlSpool, fill: "gold", tint: "gold", line: "solid", weight: 0.95, lens },
    { mark: "shape", path: whorlLongSun, tint: "red", line: "solid", weight: 1.0, lens },
    { mark: "shape", path: circlePath(blueX, blueY, orbR), fill: "blue", tint: "blue", line: "none", weight: 0.4, lens },
    { mark: "shape", path: circlePath(blueX, blueY, orbR), tint: "teal", line: "solid", weight: 1.25, lens },
    { mark: "shape", path: blueWaves, tint: "teal", line: "solid", weight: 0.85, lens },
    { mark: "shape", path: circlePath(greenX, greenY, orbR), fill: "paper", tint: "green", line: "solid", weight: 1.25, lens },
    { mark: "shape", path: greenCanopy, fill: "green", tint: "green", line: "none", weight: 1, lens },
    { mark: "shape", path: perch, tint: "gold", line: "solid", weight: 1.25, lens },
    { mark: "shape", path: choughLegs, tint: "red", line: "solid", weight: 1.4, lens },
    {
      mark: "shape",
      ...clickableMotifMeta(motif, src),
      path: choughBody,
      fill: "ink",
      tint: "ink",
      line: "none",
      weight: 2,
      lens,
    },
    { mark: "shape", path: choughBody, tint: "ink", line: "solid", weight: 1.0, lens },
    { mark: "shape", path: choughBeak, fill: "red", tint: "red", line: "none", weight: 3, lens },
    { mark: "shape", path: choughEye, fill: "paper", tint: "red", line: "solid", weight: 0.85, lens },
  ];
}

// 3. Alzabo Goblet & Succession Phial (Bridge 1 — Alzabo & Anima)
function alzaboVialEmblem(cx, cy, motif, src) {
  const gx = cx - 28;
  const gobletBowl = `M${r1(gx - 15)} ${r1(cy - 19)}L${r1(gx + 15)} ${r1(cy - 19)}C${r1(gx + 14)} ${r1(cy - 4)} ${r1(gx + 9)} ${r1(cy + 5)} ${r1(gx)} ${r1(cy + 6)}C${r1(gx - 9)} ${r1(cy + 5)} ${r1(gx - 14)} ${r1(cy - 4)} ${r1(gx - 15)} ${r1(cy - 19)}Z`;
  const gobletFluid = `M${r1(gx - 12)} ${r1(cy - 9)}Q${r1(gx)} ${r1(cy - 13)} ${r1(gx + 12)} ${r1(cy - 9)}C${r1(gx + 10)} ${r1(cy - 1)} ${r1(gx + 6)} ${r1(cy + 4)} ${r1(gx)} ${r1(cy + 4.5)}C${r1(gx - 6)} ${r1(cy + 4)} ${r1(gx - 10)} ${r1(cy - 1)} ${r1(gx - 12)} ${r1(cy - 9)}Z`;
  const gobletStem = [
    `M${r1(gx)} ${r1(cy + 6)}L${r1(gx)} ${r1(cy + 22)}`,
    `M${r1(gx - 12)} ${r1(cy + 23)}Q${r1(gx)} ${r1(cy + 19)} ${r1(gx + 12)} ${r1(cy + 23)}Z`,
    `M${r1(gx - 4)} ${r1(cy + 13)}L${r1(gx)} ${r1(cy + 10)}L${r1(gx + 4)} ${r1(cy + 13)}L${r1(gx)} ${r1(cy + 16)}Z`,
  ].join("");

  const px = cx + 28;
  const chainArc = `M${r1(px - 22)} ${r1(cy - 25)}Q${r1(px)} ${r1(cy - 6)} ${r1(px + 22)} ${r1(cy - 25)}`;
  const phialBody = [
    `M${r1(px - 4)} ${r1(cy - 13)}L${r1(px + 4)} ${r1(cy - 13)}L${r1(px + 4)} ${r1(cy - 6)}`,
    `C${r1(px + 12)} ${r1(cy - 2)} ${r1(px + 14)} ${r1(cy + 11)} ${r1(px + 8)} ${r1(cy + 19)}`,
    `Q${r1(px)} ${r1(cy + 24)} ${r1(px - 8)} ${r1(cy + 19)}`,
    `C${r1(px - 14)} ${r1(cy + 11)} ${r1(px - 12)} ${r1(cy - 2)} ${r1(px - 4)} ${r1(cy - 6)}Z`,
  ].join("");
  const phialDrop = `M${r1(px)} ${r1(cy - 2)}C${r1(px + 6)} ${r1(cy + 5)} ${r1(px + 6.5)} ${r1(cy + 12)} ${r1(px)} ${r1(cy + 17)}C${r1(px - 6.5)} ${r1(cy + 12)} ${r1(px - 6)} ${r1(cy + 5)} ${r1(px)} ${r1(cy - 2)}Z`;
  const wave = `M${r1(gx + 17)} ${r1(cy - 2)}Q${r1(cx)} ${r1(cy - 9)} ${r1(px - 14)} ${r1(cy - 2)}`;

  return [
    { mark: "shape", path: wave, tint: "teal", line: "dotted", weight: 1.0, lens: ["lens-mind-transfers"] },
    { mark: "shape", path: gobletStem, fill: "gold", tint: "gold", line: "solid", weight: 1.15, lens: ["lens-mind-transfers"] },
    { mark: "shape", path: gobletBowl, fill: "paper", tint: "gold", line: "solid", weight: 1.25, lens: ["lens-mind-transfers"] },
    { mark: "shape", path: gobletFluid, fill: "red", tint: "red", line: "none", weight: 3, lens: ["lens-mind-transfers"] },
    { mark: "shape", path: chainArc, tint: "gold", line: "dotted", weight: 1.1, lens: ["lens-mind-transfers"] },
    {
      mark: "shape",
      ...clickableMotifMeta(motif, src),
      path: phialBody,
      fill: "paper",
      tint: "teal",
      line: "solid",
      weight: 1.3,
      lens: ["lens-mind-transfers"],
    },
    { mark: "shape", path: phialDrop, fill: "red", tint: "red", line: "none", weight: 1, lens: ["lens-mind-transfers"] },
  ];
}

// 4. Astral Mirror Prism & Tzadkiel's Silver Sails (Bridge 2 — Mirror & Cyborg Seam)
function astralMirrorPrismEmblem(cx, cy, motif, src) {
  const mx = cx - 34;
  const octOuter = polyPath(Array.from({ length: 8 }, (_, i) => polar(mx, cy, 22, i * 45 + 22.5)), true);
  const octMid = polyPath(Array.from({ length: 8 }, (_, i) => polar(mx, cy, 14, i * 45 + 22.5)), true);
  const rays = Array.from({ length: 8 }, (_, i) => {
    const p0 = polar(mx, cy, 8, i * 45 + 22.5), p1 = polar(mx, cy, 22, i * 45 + 22.5);
    return `M${p0[0]} ${p0[1]}L${p1[0]} ${p1[1]}`;
  }).join("");
  const lampStar = starPath(mx, cy, 6.2, 2.2, 8);

  const px = cx + 32;
  const beam = `M${r1(mx + 22)} ${r1(cy)}L${r1(px - 22)} ${r1(cy)}M${r1(mx + 20)} ${r1(cy - 6)}L${r1(px - 18)} ${r1(cy - 14)}M${r1(mx + 20)} ${r1(cy + 6)}L${r1(px - 18)} ${r1(cy + 14)}`;
  const sail1 = `M${r1(px - 16)} ${r1(cy - 22)}Q${r1(px - 4)} ${r1(cy)} ${r1(px - 16)} ${r1(cy + 22)}Q${r1(px - 24)} ${r1(cy)} ${r1(px - 16)} ${r1(cy - 22)}Z`;
  const sail2 = `M${r1(px)} ${r1(cy - 19)}Q${r1(px + 12)} ${r1(cy)} ${r1(px)} ${r1(cy + 19)}Q${r1(px - 7)} ${r1(cy)} ${r1(px)} ${r1(cy - 19)}Z`;
  const sail3 = `M${r1(px + 15)} ${r1(cy - 14)}Q${r1(px + 25)} ${r1(cy)} ${r1(px + 15)} ${r1(cy + 14)}Q${r1(px + 10)} ${r1(cy)} ${r1(px + 15)} ${r1(cy - 14)}Z`;
  const hull = `M${r1(px - 26)} ${r1(cy - 2.2)}L${r1(px + 24)} ${r1(cy - 1.5)}L${r1(px + 32)} ${r1(cy)}L${r1(px + 24)} ${r1(cy + 1.5)}L${r1(px - 26)} ${r1(cy + 2.2)}Z`;

  const lens = ["lens-mind-transfers"];
  return [
    { mark: "shape", path: beam, tint: "teal", line: "dashed", weight: 0.9, lens },
    {
      mark: "shape",
      ...clickableMotifMeta(motif, src),
      path: octOuter,
      fill: "paper",
      tint: "teal",
      line: "solid",
      weight: 1.3,
      lens,
    },
    { mark: "shape", path: octMid, fill: "blue", tint: "blue", line: "none", weight: 0.4, lens },
    { mark: "shape", path: rays, tint: "teal", line: "solid", weight: 0.75, lens },
    { mark: "shape", path: lampStar, fill: "gold", tint: "gold", line: "none", weight: 3, lens },
    { mark: "shape", path: `${sail1}${sail2}${sail3}`, fill: "paper", tint: "blue", line: "solid", weight: 1.1, lens },
    { mark: "shape", path: hull, fill: "gold", tint: "gold", line: "solid", weight: 1.0, lens },
  ];
}

// 5. Two-Headed Typhon & Mainframe Core (Bridge 3 — Mainframe Digitization)
function typhonMainframeEmblem(cx, cy, motif, src) {
  const hx = cx - 32;
  const plinth = `M${r1(hx - 27)} ${r1(cy + 21)}L${r1(hx - 19)} ${r1(cy + 8)}L${r1(hx + 19)} ${r1(cy + 8)}L${r1(hx + 27)} ${r1(cy + 21)}Z`;
  const regal = [
    `M${r1(hx - 14)} ${r1(cy + 8)}L${r1(hx - 13)} ${r1(cy + 1)}L${r1(hx - 17)} ${r1(cy - 1)}L${r1(hx - 14)} ${r1(cy - 4)}L${r1(hx - 17)} ${r1(cy - 8)}L${r1(hx - 13)} ${r1(cy - 11)}`,
    `Q${r1(hx - 11)} ${r1(cy - 17)} ${r1(hx - 4)} ${r1(cy - 17)}C${r1(hx + 2)} ${r1(cy - 17)} ${r1(hx + 4)} ${r1(cy - 8)} ${r1(hx + 2)} ${r1(cy + 8)}Z`,
  ].join("");
  const piaton = [
    `M${r1(hx + 3)} ${r1(cy + 8)}C${r1(hx + 3)} ${r1(cy - 3)} ${r1(hx + 6)} ${r1(cy - 12)} ${r1(hx + 12)} ${r1(cy - 12)}`,
    `L${r1(hx + 16)} ${r1(cy - 8)}L${r1(hx + 14)} ${r1(cy - 4.5)}L${r1(hx + 17)} ${r1(cy - 1.5)}L${r1(hx + 13)} ${r1(cy + 2)}L${r1(hx + 14)} ${r1(cy + 8)}Z`,
  ].join("");
  const diadem = `M${r1(hx - 14)} ${r1(cy - 15)}L${r1(hx - 11)} ${r1(cy - 22)}L${r1(hx - 7)} ${r1(cy - 17)}L${r1(hx - 3)} ${r1(cy - 23)}L${r1(hx + 2)} ${r1(cy - 16)}Z`;

  const sx = cx + 32;
  const slabs = `${rectPath(sx - 22, cy - 17, 12, 38)}${rectPath(sx - 6, cy - 22, 12, 43)}${rectPath(sx + 10, cy - 15, 12, 36)}`;
  const traces = [
    `M${r1(sx - 19)} ${r1(cy - 9)}L${r1(sx - 13)} ${r1(cy - 9)}M${r1(sx - 19)} ${r1(cy + 1)}L${r1(sx - 13)} ${r1(cy + 1)}M${r1(sx - 19)} ${r1(cy + 11)}L${r1(sx - 13)} ${r1(cy + 11)}`,
    `M${r1(sx - 3)} ${r1(cy - 14)}L${r1(sx + 3)} ${r1(cy - 14)}M${r1(sx - 3)} ${r1(cy - 4)}L${r1(sx + 3)} ${r1(cy - 4)}M${r1(sx - 3)} ${r1(cy + 6)}L${r1(sx + 3)} ${r1(cy + 6)}M${r1(sx)} ${r1(cy - 18)}L${r1(sx)} ${r1(cy + 17)}`,
    `M${r1(sx + 13)} ${r1(cy - 7)}L${r1(sx + 19)} ${r1(cy - 7)}M${r1(sx + 13)} ${r1(cy + 3)}L${r1(sx + 19)} ${r1(cy + 3)}M${r1(sx + 13)} ${r1(cy + 13)}L${r1(sx + 19)} ${r1(cy + 13)}`,
  ].join("");
  const scan = `M${r1(hx + 19)} ${r1(cy - 3)}L${r1(sx - 24)} ${r1(cy - 3)}M${r1(hx + 20)} ${r1(cy + 3)}L${r1(sx - 24)} ${r1(cy + 3)}`;

  const lens = ["lens-mind-transfers", "lens-relic-mechanics"];
  return [
    { mark: "shape", path: scan, tint: "teal", line: "dashed", weight: 1.0, lens },
    { mark: "shape", path: plinth, fill: "gold", tint: "gold", line: "none", weight: 1, lens },
    { mark: "shape", path: plinth, tint: "ink", line: "solid", weight: 1.0, lens },
    {
      mark: "shape",
      ...clickableMotifMeta(motif, src),
      path: regal,
      fill: "paper",
      tint: "gold",
      line: "solid",
      weight: 1.25,
      lens,
    },
    { mark: "shape", path: piaton, fill: "paper", tint: "red", line: "dashed", weight: 1.0, lens },
    { mark: "shape", path: diadem, fill: "gold", tint: "gold", line: "none", weight: 3, lens },
    { mark: "shape", path: slabs, fill: "paper", tint: "teal", line: "solid", weight: 1.15, lens },
    { mark: "shape", path: traces, tint: "teal", line: "solid", weight: 0.85, lens },
  ];
}

// 6. Tall Arched Sacred Window & Four-Gammadion Voided Cross (Long Sun Proofs Bay)
function sacredWindowCrossEmblem(cx, cy, motif, src) {
  const sx = cx - 38;
  const archOuter = `M${r1(sx - 19)} ${r1(cy + 20)}L${r1(sx - 19)} ${r1(cy - 9)}Q${r1(sx - 19)} ${r1(cy - 27)} ${r1(sx)} ${r1(cy - 32)}Q${r1(sx + 19)} ${r1(cy - 27)} ${r1(sx + 19)} ${r1(cy - 9)}L${r1(sx + 19)} ${r1(cy + 20)}Z`;
  const archGlass = `M${r1(sx - 13)} ${r1(cy + 16)}L${r1(sx - 13)} ${r1(cy - 7)}Q${r1(sx - 13)} ${r1(cy - 20)} ${r1(sx)} ${r1(cy - 25)}Q${r1(sx + 13)} ${r1(cy - 20)} ${r1(sx + 13)} ${r1(cy - 7)}L${r1(sx + 13)} ${r1(cy + 16)}Z`;
  const steps = `M${r1(sx - 26)} ${r1(cy + 20)}L${r1(sx + 26)} ${r1(cy + 20)}M${r1(sx - 30)} ${r1(cy + 26)}L${r1(sx + 30)} ${r1(cy + 26)}`;
  const rays = `M${r1(sx)} ${r1(cy - 22)}L${r1(sx)} ${r1(cy + 14)}M${r1(sx - 9)} ${r1(cy - 13)}L${r1(sx + 9)} ${r1(cy + 9)}M${r1(sx + 9)} ${r1(cy - 13)}L${r1(sx - 9)} ${r1(cy + 9)}`;
  const censers = [
    `M${r1(sx - 25)} ${r1(cy + 18)}Q${r1(sx - 30)} ${r1(cy + 6)} ${r1(sx - 24)} ${r1(cy - 4)}Q${r1(sx - 29)} ${r1(cy - 14)} ${r1(sx - 23)} ${r1(cy - 22)}`,
    `M${r1(sx + 25)} ${r1(cy + 18)}Q${r1(sx + 30)} ${r1(cy + 6)} ${r1(sx + 24)} ${r1(cy - 4)}Q${r1(sx + 29)} ${r1(cy - 14)} ${r1(sx + 23)} ${r1(cy - 22)}`,
  ].join("");

  const kx = cx + 38, ky = cy + 1;
  const crossOuter = [
    `M${r1(kx - 8)} ${r1(ky - 23)}L${r1(kx - 4)} ${r1(ky - 23)}L${r1(kx - 4)} ${r1(ky - 18)}L${r1(kx + 4)} ${r1(ky - 18)}L${r1(kx + 4)} ${r1(ky - 23)}L${r1(kx + 8)} ${r1(ky - 23)}`,
    `L${r1(kx + 8)} ${r1(ky - 8)}L${r1(kx + 23)} ${r1(ky - 8)}L${r1(kx + 23)} ${r1(ky - 4)}L${r1(kx + 18)} ${r1(ky - 4)}L${r1(kx + 18)} ${r1(ky + 4)}L${r1(kx + 23)} ${r1(ky + 4)}L${r1(kx + 23)} ${r1(ky + 8)}`,
    `L${r1(kx + 8)} ${r1(ky + 8)}L${r1(kx + 8)} ${r1(ky + 23)}L${r1(kx + 4)} ${r1(ky + 23)}L${r1(kx + 4)} ${r1(ky + 18)}L${r1(kx - 4)} ${r1(ky + 18)}L${r1(kx - 4)} ${r1(ky + 23)}L${r1(kx - 8)} ${r1(ky + 23)}`,
    `L${r1(kx - 8)} ${r1(ky + 8)}L${r1(kx - 23)} ${r1(ky + 8)}L${r1(kx - 23)} ${r1(ky + 4)}L${r1(kx - 18)} ${r1(ky + 4)}L${r1(kx - 18)} ${r1(ky - 4)}L${r1(kx - 23)} ${r1(ky - 4)}L${r1(kx - 23)} ${r1(ky - 8)}L${r1(kx - 8)} ${r1(ky - 8)}Z`,
  ].join("");
  const crossInner = [
    `M${r1(kx - 3.5)} ${r1(ky - 13)}L${r1(kx + 3.5)} ${r1(ky - 13)}L${r1(kx + 3.5)} ${r1(ky - 3.5)}L${r1(kx + 13)} ${r1(ky - 3.5)}L${r1(kx + 13)} ${r1(ky + 3.5)}`,
    `L${r1(kx + 3.5)} ${r1(ky + 3.5)}L${r1(kx + 3.5)} ${r1(ky + 13)}L${r1(kx - 3.5)} ${r1(ky + 13)}L${r1(kx - 3.5)} ${r1(ky + 3.5)}L${r1(kx - 13)} ${r1(ky + 3.5)}L${r1(kx - 13)} ${r1(ky - 3.5)}L${r1(kx - 3.5)} ${r1(ky - 3.5)}Z`,
  ].join("");
  const cord = `M${r1(sx + 20)} ${r1(cy - 14)}Q${r1(cx + 1)} ${r1(cy - 28)} ${r1(kx - 9)} ${r1(ky - 19)}`;

  return [
    { mark: "shape", path: cord, tint: "gold", line: "dotted", weight: 1.0, lens: ["lens-relic-mechanics"] },
    { mark: "shape", path: censers, tint: "teal", line: "dotted", weight: 0.9, lens: ["lens-relic-mechanics"] },
    { mark: "shape", path: archOuter, fill: "teal", tint: "teal", line: "none", weight: 1, lens: ["lens-relic-mechanics"] },
    {
      mark: "shape",
      ...clickableMotifMeta(motif, src),
      path: archOuter,
      tint: "ink",
      line: "solid",
      weight: 1.35,
      lens: ["lens-relic-mechanics"],
    },
    { mark: "shape", path: archGlass, fill: "paper", tint: "teal", line: "solid", weight: 0.95, lens: ["lens-relic-mechanics"] },
    { mark: "shape", path: rays, tint: "red", line: "solid", weight: 1.0, lens: ["lens-relic-mechanics"] },
    { mark: "shape", path: circlePath(sx, cy - 6, 4.0), fill: "gold", tint: "gold", line: "none", weight: 3, lens: ["lens-relic-mechanics"] },
    { mark: "shape", path: steps, tint: "gold", line: "solid", weight: 1.2, lens: ["lens-relic-mechanics"] },
    { mark: "shape", path: crossOuter, fill: "teal", tint: "teal", line: "none", weight: 2, lens: ["lens-relic-mechanics"] },
    { mark: "shape", path: crossOuter, tint: "ink", line: "solid", weight: 1.0, lens: ["lens-relic-mechanics"] },
    { mark: "shape", path: crossInner, fill: "paper", tint: "gold", line: "solid", weight: 0.95, lens: ["lens-relic-mechanics"] },
  ];
}

// 7. Three Nested Codices, Three-Whorl Break & Chough Quill (Codex III — Short Sun)
function nestedCodicesQuillEmblem(cx, cy, motif, src) {
  const bx = cx - 16;
  const openBook = `M${r1(bx - 28)} ${r1(cy - 14)}L${r1(bx)} ${r1(cy - 10)}L${r1(bx + 28)} ${r1(cy - 14)}L${r1(bx + 28)} ${r1(cy + 14)}L${r1(bx)} ${r1(cy + 18)}L${r1(bx - 28)} ${r1(cy + 14)}Z`;
  const backCover = `M${r1(bx - 31)} ${r1(cy - 11)}L${r1(bx - 28)} ${r1(cy - 14)}L${r1(bx - 28)} ${r1(cy + 14)}L${r1(bx)} ${r1(cy + 18)}L${r1(bx + 28)} ${r1(cy + 14)}L${r1(bx + 28)} ${r1(cy - 14)}L${r1(bx + 31)} ${r1(cy - 11)}L${r1(bx + 31)} ${r1(cy + 17)}L${r1(bx)} ${r1(cy + 21)}L${r1(bx - 31)} ${r1(cy + 17)}Z`;
  const rules = [
    `M${r1(bx)} ${r1(cy - 10)}L${r1(bx)} ${r1(cy + 18)}`,
    `M${r1(bx - 22)} ${r1(cy - 7)}L${r1(bx - 5)} ${r1(cy - 4.5)}`,
    `M${r1(bx - 22)} ${r1(cy)}L${r1(bx - 5)} ${r1(cy + 2.5)}`,
    `M${r1(bx - 22)} ${r1(cy + 7)}L${r1(bx - 5)} ${r1(cy + 9.5)}`,
    `M${r1(bx + 5)} ${r1(cy - 4.5)}L${r1(bx + 22)} ${r1(cy - 7)}`,
    `M${r1(bx + 5)} ${r1(cy + 9.5)}L${r1(bx + 22)} ${r1(cy + 7)}`,
  ].join("");
  const whorls = `${circlePath(bx + 9, cy + 1, 2.0)}${circlePath(bx + 15, cy, 2.0)}${circlePath(bx + 21, cy - 1, 2.0)}`;

  const qx = cx + 33;
  const inkwell = `M${r1(qx - 9)} ${r1(cy + 6)}L${r1(qx + 9)} ${r1(cy + 6)}L${r1(qx + 11)} ${r1(cy + 19)}L${r1(qx - 11)} ${r1(cy + 19)}Z`;
  const quillPlume = `M${r1(qx - 1)} ${r1(cy + 8)}Q${r1(qx + 4)} ${r1(cy - 8)} ${r1(qx + 18)} ${r1(cy - 23)}Q${r1(qx + 20)} ${r1(cy - 11)} ${r1(qx + 12)} ${r1(cy - 1)}L${r1(qx + 7)} ${r1(cy - 3)}L${r1(qx + 10)} ${r1(cy + 2)}Q${r1(qx + 5)} ${r1(cy + 7)} ${r1(qx - 1)} ${r1(cy + 8)}Z`;
  const quillShaft = `M${r1(qx - 3)} ${r1(cy + 11)}Q${r1(qx + 5)} ${r1(cy - 5)} ${r1(qx + 17)} ${r1(cy - 22)}`;

  const lens = ["lens-scribe-chains", "lens-silkhorn-riddle"];
  return [
    { mark: "shape", path: backCover, fill: "gold", tint: "gold", line: "none", weight: 2, lens },
    {
      mark: "shape",
      ...clickableMotifMeta(motif, src),
      path: openBook,
      fill: "paper",
      tint: "gold",
      line: "solid",
      weight: 1.25,
      lens,
    },
    { mark: "shape", path: rules, tint: "ink", line: "solid", weight: 0.75, lens },
    { mark: "shape", path: whorls, fill: "gold", tint: "gold", line: "none", weight: 3, lens },
    { mark: "shape", path: inkwell, fill: "gold", tint: "ink", line: "solid", weight: 1.0, lens },
    { mark: "shape", path: quillPlume, fill: "ink", tint: "ink", line: "none", weight: 2, lens },
    { mark: "shape", path: quillPlume, tint: "ink", line: "solid", weight: 0.9, lens },
    { mark: "shape", path: quillShaft, tint: "paper", line: "solid", weight: 0.85, lens },
  ];
}

// 8. White-Gold Neighbor Ring & Brook Madregot (Bridge 5 — Neighbor & Blood)
function neighborRingBrookEmblem(cx, cy, motif, src) {
  const rx = cx - 28;
  const ringOuter = circlePath(rx, cy + 2, 19);
  const ringInner = circlePath(rx, cy + 2, 12);
  const bezel = `M${r1(rx - 7.5)} ${r1(cy - 21)}L${r1(rx + 7.5)} ${r1(cy - 21)}L${r1(rx + 5.5)} ${r1(cy - 12)}L${r1(rx - 5.5)} ${r1(cy - 12)}Z`;
  const fig = `M${r1(rx)} ${r1(cy - 7)}C${r1(rx + 2.8)} ${r1(cy - 7)} ${r1(rx + 3.6)} ${r1(cy - 2)} ${r1(rx + 2)} ${r1(cy + 1)}L${r1(rx + 5.5)} ${r1(cy + 10)}L${r1(rx - 5.5)} ${r1(cy + 10)}L${r1(rx - 2)} ${r1(cy + 1)}C${r1(rx - 3.6)} ${r1(cy - 2)} ${r1(rx - 2.8)} ${r1(cy - 7)} ${r1(rx)} ${r1(cy - 7)}Z`;

  const dx = cx + 28;
  const door = `M${r1(dx - 14)} ${r1(cy + 18)}L${r1(dx - 7)} ${r1(cy - 18)}L${r1(dx + 18)} ${r1(cy - 14)}L${r1(dx + 11)} ${r1(cy + 19)}Z`;
  const arch = `M${r1(dx - 6)} ${r1(cy + 16)}L${r1(dx - 1.5)} ${r1(cy - 8)}Q${r1(dx + 5)} ${r1(cy - 14)} ${r1(dx + 10)} ${r1(cy - 6)}L${r1(dx + 5.5)} ${r1(cy + 17)}`;
  const brook = `M${r1(rx + 21)} ${r1(cy + 4)}Q${r1(cx)} ${r1(cy - 3)} ${r1(dx - 13)} ${r1(cy + 6)}M${r1(rx + 22)} ${r1(cy + 11)}Q${r1(cx)} ${r1(cy + 5)} ${r1(dx - 14)} ${r1(cy + 13)}`;

  const lens = ["lens-mind-transfers", "lens-memory-traps", "lens-silkhorn-riddle"];
  return [
    { mark: "shape", path: brook, tint: "teal", line: "solid", weight: 1.15, lens },
    { mark: "shape", path: ringOuter, fill: "gold", tint: "gold", line: "none", weight: 1, lens },
    {
      mark: "shape",
      ...clickableMotifMeta(motif, src),
      path: ringOuter,
      tint: "gold",
      line: "solid",
      weight: 1.35,
      lens,
    },
    { mark: "shape", path: ringInner, fill: "paper", tint: "teal", line: "solid", weight: 1.0, lens },
    { mark: "shape", path: fig, fill: "teal", tint: "teal", line: "none", weight: 2, lens },
    { mark: "shape", path: bezel, fill: "paper", tint: "gold", line: "solid", weight: 1.05, lens },
    { mark: "shape", path: door, fill: "paper", tint: "teal", line: "solid", weight: 1.2, lens },
    { mark: "shape", path: arch, tint: "teal", line: "dashed", weight: 1.0, lens },
  ];
}

// 9. Broken Terminus Est Square-Tipped Blade & Onyx Hilt (New Sun Relics Bay)
function terminusEstHiltEmblem(cx, cy, motif, src) {
  const by = cy - 2;
  const pommel = circlePath(cx - 86, by, 6.8);
  const opalGlint = starPath(cx - 86, by, 3.8, 1.4, 4);
  const grip = rectPath(cx - 79, by - 4.2, 40, 8.4);
  const gripWraps = [
    `M${r1(cx - 72)} ${r1(by - 4.2)}L${r1(cx - 67)} ${r1(by + 4.2)}`,
    `M${r1(cx - 63)} ${r1(by - 4.2)}L${r1(cx - 58)} ${r1(by + 4.2)}`,
    `M${r1(cx - 54)} ${r1(by - 4.2)}L${r1(cx - 49)} ${r1(by + 4.2)}`,
    `M${r1(cx - 45)} ${r1(by - 4.2)}L${r1(cx - 40)} ${r1(by + 4.2)}`,
  ].join("");
  const crossguard = [
    `M${r1(cx - 42)} ${r1(by - 19)}Q${r1(cx - 37)} ${r1(by - 16)} ${r1(cx - 32)} ${r1(by - 19)}`,
    `L${r1(cx - 34)} ${r1(by - 8)}L${r1(cx - 34)} ${r1(by + 8)}L${r1(cx - 32)} ${r1(by + 19)}`,
    `Q${r1(cx - 37)} ${r1(by + 16)} ${r1(cx - 42)} ${r1(by + 19)}L${r1(cx - 40)} ${r1(by + 8)}L${r1(cx - 40)} ${r1(by - 8)}Z`,
  ].join("");
  const intactBlade = `M${r1(cx - 34)} ${r1(by - 7.5)}L${r1(cx + 16)} ${r1(by - 7.5)}L${r1(cx + 8)} ${r1(by - 1)}L${r1(cx + 18)} ${r1(by + 7.5)}L${r1(cx - 34)} ${r1(by + 7.5)}Z`;
  const mercurySpine = `M${r1(cx - 31)} ${r1(by)}L${r1(cx + 7)} ${r1(by)}`;
  const brokenHalf = `M${r1(cx + 28)} ${r1(by - 7.5)}L${r1(cx + 90)} ${r1(by - 7.5)}L${r1(cx + 90)} ${r1(by + 7.5)}L${r1(cx + 30)} ${r1(by + 7.5)}L${r1(cx + 20)} ${r1(by - 1)}Z`;
  const sparks = `M${r1(cx + 15)} ${r1(by - 15)}L${r1(cx + 20)} ${r1(by - 9)}M${r1(cx + 26)} ${r1(by - 15)}L${r1(cx + 22)} ${r1(by - 9)}M${r1(cx + 32)} ${r1(by)}L${r1(cx + 85)} ${r1(by)}`;
  const drops = `${circlePath(cx + 17, by + 13, 2.0)}${circlePath(cx + 23, by + 18, 1.6)}`;
  const waves = `M${r1(cx + 20)} ${r1(by + 16)}Q${r1(cx + 38)} ${r1(by + 12.5)} ${r1(cx + 56)} ${r1(by + 16)}Q${r1(cx + 74)} ${r1(by + 19.5)} ${r1(cx + 92)} ${r1(by + 16)}`;

  return [
    { mark: "shape", path: waves, tint: "teal", line: "dotted", weight: 0.95, lens: ["lens-relic-mechanics"] },
    { mark: "shape", path: pommel, fill: "red", tint: "gold", line: "solid", weight: 1.25, lens: ["lens-relic-mechanics"] },
    { mark: "shape", path: opalGlint, fill: "paper", tint: "gold", line: "solid", weight: 0.75, lens: ["lens-relic-mechanics"] },
    { mark: "shape", path: grip, fill: "ink", tint: "ink", line: "none", weight: 2, lens: ["lens-relic-mechanics"] },
    { mark: "shape", path: grip, tint: "ink", line: "solid", weight: 0.9, lens: ["lens-relic-mechanics"] },
    { mark: "shape", path: gripWraps, tint: "gold", line: "solid", weight: 0.95, lens: ["lens-relic-mechanics"] },
    { mark: "shape", path: crossguard, fill: "gold", tint: "gold", line: "none", weight: 1, lens: ["lens-relic-mechanics"] },
    { mark: "shape", path: crossguard, tint: "ink", line: "solid", weight: 1.1, lens: ["lens-relic-mechanics"] },
    {
      mark: "shape",
      ...clickableMotifMeta(motif, src),
      path: intactBlade,
      fill: "paper",
      tint: "ink",
      line: "solid",
      weight: 1.3,
      lens: ["lens-relic-mechanics"],
    },
    { mark: "shape", path: brokenHalf, fill: "teal", tint: "teal", line: "dashed", weight: 1.15, lens: ["lens-relic-mechanics"] },
    { mark: "shape", path: mercurySpine, tint: "teal", line: "solid", weight: 1.85, lens: ["lens-relic-mechanics"] },
    { mark: "shape", path: drops, fill: "teal", tint: "teal", line: "none", weight: 2, lens: ["lens-relic-mechanics"] },
    { mark: "shape", path: sparks, tint: "red", line: "solid", weight: 1.0, lens: ["lens-relic-mechanics"] },
  ];
}

// 10. Removable Chem Faceplate & Optical Lens (Bridge 4 — beside Maytera Rose & Chem Proxies)
function chemFaceplateEmblem(cx, cy, motif, src) {
  const plate = [
    `M${r1(cx)} ${r1(cy - 24)}`,
    `C${r1(cx + 16)} ${r1(cy - 24)} ${r1(cx + 21)} ${r1(cy - 8)} ${r1(cx + 18)} ${r1(cy + 7)}`,
    `C${r1(cx + 15)} ${r1(cy + 19)} ${r1(cx + 7)} ${r1(cy + 25)} ${r1(cx)} ${r1(cy + 25)}`,
    `C${r1(cx - 7)} ${r1(cy + 25)} ${r1(cx - 15)} ${r1(cy + 19)} ${r1(cx - 18)} ${r1(cy + 7)}`,
    `C${r1(cx - 21)} ${r1(cy - 8)} ${r1(cx - 16)} ${r1(cy - 24)} ${r1(cx)} ${r1(cy - 24)}Z`,
  ].join("");
  const seam = `M${r1(cx)} ${r1(cy - 22)}L${r1(cx)} ${r1(cy + 23)}`;
  const leftEye = circlePath(cx - 7.5, cy - 3.5, 4.6);
  const rightLens = circlePath(cx + 8, cy - 3.5, 5.8);
  const iris = circlePath(cx + 8, cy - 3.5, 2.4);
  const circuits = [
    `M${r1(cx + 3)} ${r1(cy + 7)}L${r1(cx + 13)} ${r1(cy + 7)}L${r1(cx + 13)} ${r1(cy + 14.5)}`,
    `M${r1(cx + 5)} ${r1(cy + 13)}L${r1(cx + 11)} ${r1(cy + 13)}`,
    `M${r1(cx - 11)} ${r1(cy + 11)}Q${r1(cx - 5.5)} ${r1(cy + 13.5)} ${r1(cx - 1.5)} ${r1(cy + 11)}`,
  ].join("");
  const bolts = `${circlePath(cx - 13.5, cy - 12, 1.5)}${circlePath(cx + 13.5, cy - 12, 1.5)}${circlePath(cx - 12.5, cy + 13, 1.5)}${circlePath(cx + 12.5, cy + 13, 1.5)}`;
  const lens = ["lens-mind-transfers"];

  return [
    { mark: "shape", path: plate, fill: "ink", tint: "ink", line: "none", weight: 0.4, lens },
    {
      mark: "shape",
      ...clickableMotifMeta(motif, src),
      path: plate,
      tint: "ink",
      line: "solid",
      weight: 1.3,
      lens,
    },
    { mark: "shape", path: seam, tint: "teal", line: "dashed", weight: 0.95, lens },
    { mark: "shape", path: leftEye, fill: "paper", tint: "ink", line: "solid", weight: 0.95, lens },
    { mark: "shape", path: rightLens, fill: "teal", tint: "teal", line: "none", weight: 1, lens },
    { mark: "shape", path: rightLens, tint: "ink", line: "solid", weight: 1.05, lens },
    { mark: "shape", path: iris, fill: "paper", tint: "teal", line: "solid", weight: 0.8, lens },
    { mark: "shape", path: circuits, tint: "teal", line: "solid", weight: 0.9, lens },
    { mark: "shape", path: bolts, fill: "gold", tint: "gold", line: "none", weight: 3, lens },
  ];
}

// 11. Powdered Inhumi Mask, Webbed Night-Wings & Retractable Palate Fangs (Long Sun Proofs Bay)
function inhumiMaskEmblem(cx, cy, motif, src) {
  const lens = ["lens-memory-traps"];
  // Sweeping nocturnal webbed inhumi wings spreading behind the sculpted pale mask
  const wingL = [
    `M${r1(cx - 13)} ${r1(cy - 6)}`,
    `Q${r1(cx - 32)} ${r1(cy - 22)} ${r1(cx - 48)} ${r1(cy - 14)}`,
    `Q${r1(cx - 37)} ${r1(cy - 4)} ${r1(cx - 43)} ${r1(cy + 6)}`,
    `Q${r1(cx - 31)} ${r1(cy + 3)} ${r1(cx - 33)} ${r1(cy + 15)}`,
    `Q${r1(cx - 22)} ${r1(cy + 10)} ${r1(cx - 12)} ${r1(cy + 14)}Z`,
  ].join("");
  const wingR = [
    `M${r1(cx + 13)} ${r1(cy - 6)}`,
    `Q${r1(cx + 32)} ${r1(cy - 22)} ${r1(cx + 48)} ${r1(cy - 14)}`,
    `Q${r1(cx + 37)} ${r1(cy - 4)} ${r1(cx + 43)} ${r1(cy + 6)}`,
    `Q${r1(cx + 31)} ${r1(cy + 3)} ${r1(cx + 33)} ${r1(cy + 15)}`,
    `Q${r1(cx + 22)} ${r1(cy + 10)} ${r1(cx + 12)} ${r1(cy + 14)}Z`,
  ].join("");
  const wingRibs = [
    `M${r1(cx - 14)} ${r1(cy - 2)}L${r1(cx - 43)} ${r1(cy - 11)}`,
    `M${r1(cx - 14)} ${r1(cy + 2)}L${r1(cx - 39)} ${r1(cy + 4)}`,
    `M${r1(cx + 14)} ${r1(cy - 2)}L${r1(cx + 43)} ${r1(cy - 11)}`,
    `M${r1(cx + 14)} ${r1(cy + 2)}L${r1(cx + 39)} ${r1(cy + 4)}`,
  ].join("");

  // Narrow austere powdered face-mask (sculpted cheekbones & chin, Quetzal's human guise)
  const mask = [
    `M${r1(cx)} ${r1(cy - 23)}`,
    `C${r1(cx + 14)} ${r1(cy - 23)} ${r1(cx + 18)} ${r1(cy - 10)} ${r1(cx + 15)} ${r1(cy + 4)}`,
    `C${r1(cx + 12)} ${r1(cy + 16)} ${r1(cx + 5)} ${r1(cy + 23)} ${r1(cx)} ${r1(cy + 24)}`,
    `C${r1(cx - 5)} ${r1(cy + 23)} ${r1(cx - 12)} ${r1(cy + 16)} ${r1(cx - 15)} ${r1(cy + 4)}`,
    `C${r1(cx - 18)} ${r1(cy - 10)} ${r1(cx - 14)} ${r1(cy - 23)} ${r1(cx)} ${r1(cy - 23)}Z`,
  ].join("");
  // Powdered cheek rouge patches + cosmetic dusting flecks
  const rouge = `${ellipsePath(cx - 8.5, cy + 2.5, 3.8, 2.5)}${ellipsePath(cx + 8.5, cy + 2.5, 3.8, 2.5)}`;
  const brow = `M${r1(cx - 11)} ${r1(cy - 10)}Q${r1(cx - 5)} ${r1(cy - 13)} ${r1(cx - 2)} ${r1(cy - 9)}M${r1(cx + 2)} ${r1(cy - 9)}Q${r1(cx + 5)} ${r1(cy - 13)} ${r1(cx + 11)} ${r1(cy - 10)}`;
  // Slit hooded eyes
  const eyes = [
    `M${r1(cx - 10.5)} ${r1(cy - 5.5)}Q${r1(cx - 6.5)} ${r1(cy - 8.5)} ${r1(cx - 2.5)} ${r1(cy - 5.5)}Q${r1(cx - 6.5)} ${r1(cy - 3.2)} ${r1(cx - 10.5)} ${r1(cy - 5.5)}Z`,
    `M${r1(cx + 2.5)} ${r1(cy - 5.5)}Q${r1(cx + 6.5)} ${r1(cy - 8.5)} ${r1(cx + 10.5)} ${r1(cy - 5.5)}Q${r1(cx + 6.5)} ${r1(cy - 3.2)} ${r1(cx + 2.5)} ${r1(cy - 5.5)}Z`,
  ].join("");
  // Parted upper palate & twin hinged retractable fangs
  const mouth = `M${r1(cx - 7)} ${r1(cy + 10.5)}Q${r1(cx)} ${r1(cy + 8)} ${r1(cx + 7)} ${r1(cy + 10.5)}Q${r1(cx)} ${r1(cy + 15.5)} ${r1(cx - 7)} ${r1(cy + 10.5)}Z`;
  const fangs = [
    `M${r1(cx - 4.8)} ${r1(cy + 9.8)}L${r1(cx - 3.6)} ${r1(cy + 17.8)}L${r1(cx - 1.6)} ${r1(cy + 10.2)}Z`,
    `M${r1(cx + 1.6)} ${r1(cy + 10.2)}L${r1(cx + 3.6)} ${r1(cy + 17.8)}L${r1(cx + 4.8)} ${r1(cy + 9.8)}Z`,
  ].join("");
  // Wide straw sun-hat / parasol brim arc above the pale mask
  const hatBrim = `M${r1(cx - 25)} ${r1(cy - 18)}Q${r1(cx)} ${r1(cy - 28)} ${r1(cx + 25)} ${r1(cy - 18)}`;
  const hatCrown = `M${r1(cx - 14)} ${r1(cy - 21)}Q${r1(cx)} ${r1(cy - 30)} ${r1(cx + 14)} ${r1(cy - 21)}`;

  return [
    { mark: "shape", path: `${wingL}${wingR}`, fill: "green", tint: "green", line: "none", weight: 1, lens },
    { mark: "shape", path: `${wingL}${wingR}`, tint: "ink", line: "solid", weight: 0.95, lens },
    { mark: "shape", path: wingRibs, tint: "ink", line: "solid", weight: 0.75, lens },
    { mark: "shape", path: `${hatBrim}${hatCrown}`, tint: "gold", line: "solid", weight: 1.2, lens },
    { mark: "shape", path: mask, fill: "ink", tint: "ink", line: "none", weight: 0.4, lens },
    {
      mark: "shape",
      ...clickableMotifMeta(motif, src),
      path: mask,
      tint: "red",
      line: "solid",
      weight: 1.3,
      lens,
    },
    { mark: "shape", path: rouge, fill: "red", tint: "red", line: "none", weight: 1, lens },
    { mark: "shape", path: brow, tint: "ink", line: "solid", weight: 0.85, lens },
    { mark: "shape", path: eyes, fill: "ink", tint: "ink", line: "none", weight: 2, lens },
    { mark: "shape", path: mouth, fill: "ink", tint: "red", line: "solid", weight: 0.9, lens },
    { mark: "shape", path: fangs, fill: "ink", tint: "ink", line: "none", weight: 0.4, lens },
    { mark: "shape", path: fangs, tint: "red", line: "solid", weight: 0.9, lens },
  ];
}

// 12. Crimson-Gemmed Azoth Dagger & Wild-Hyacinth Sprig (Short Sun Proofs Bay)
function azothHyacinthVignette(cx, cy, lens) {
  // Curved stem with three delicate hyacinth blooms
  const stem = `M${r1(cx - 16)} ${r1(cy + 26)}Q${r1(cx - 12)} ${r1(cy + 2)} ${r1(cx - 2)} ${r1(cy - 24)}`;
  const leafL = `M${r1(cx - 14)} ${r1(cy + 16)}Q${r1(cx - 26)} ${r1(cy + 6)} ${r1(cx - 22)} ${r1(cy - 8)}Q${r1(cx - 16)} ${r1(cy + 4)} ${r1(cx - 14)} ${r1(cy + 16)}Z`;
  const blooms = [
    starPath(cx - 2, cy - 23, 6.2, 2.6, 6),
    starPath(cx - 9, cy - 12, 5.4, 2.2, 6),
    starPath(cx + 4, cy - 11, 5.2, 2.1, 6),
  ].join("");
  // Slender Short Sun azoth blade with crimson pommel gem resting diagonally beside it
  const hilt = `M${r1(cx + 6)} ${r1(cy + 22)}L${r1(cx + 15)} ${r1(cy + 4)}L${r1(cx + 20)} ${r1(cy + 6.5)}L${r1(cx + 11)} ${r1(cy + 24.5)}Z`;
  const guard = `M${r1(cx + 9)} ${r1(cy + 1)}L${r1(cx + 25)} ${r1(cy + 9)}`;
  const blade = `M${r1(cx + 15)} ${r1(cy + 4)}L${r1(cx + 26)} ${r1(cy - 22)}L${r1(cx + 20)} ${r1(cy + 6.5)}Z`;
  const gem = circlePath(cx + 8.5, cy + 23.5, 3.4);

  return [
    { mark: "shape", path: stem, tint: "teal", line: "solid", weight: 1.1, ...(lens ? { lens } : {}) },
    { mark: "shape", path: leafL, fill: "teal", tint: "teal", line: "solid", weight: 0.9, ...(lens ? { lens } : {}) },
    { mark: "shape", path: blooms, fill: "violet", tint: "violet", line: "solid", weight: 0.85, ...(lens ? { lens } : {}) },
    { mark: "shape", path: blade, fill: "paper", tint: "ink", line: "solid", weight: 1.05, ...(lens ? { lens } : {}) },
    { mark: "shape", path: hilt, fill: "gold", tint: "ink", line: "solid", weight: 0.95, ...(lens ? { lens } : {}) },
    { mark: "shape", path: guard, tint: "gold", line: "solid", weight: 1.6, ...(lens ? { lens } : {}) },
    { mark: "shape", path: gem, fill: "red", tint: "red", line: "none", weight: 3, ...(lens ? { lens } : {}) },
  ];
}

module.exports = {
  r1,
  rectPath,
  pillPath,
  circlePath,
  diamondPath,
  finial,
  portraitRoundel,
  hoofHideRoundels,
  codexFrame,
  nestingSpineRail,
  archedBridge,
  pillHalo,
  specimenTray,
  scribeFrieze,
  leadCofferThornEmblem,
  choughTwinOrbsEmblem,
  alzaboVialEmblem,
  astralMirrorPrismEmblem,
  typhonMainframeEmblem,
  sacredWindowCrossEmblem,
  nestedCodicesQuillEmblem,
  neighborRingBrookEmblem,
  terminusEstHiltEmblem,
  chemFaceplateEmblem,
  inhumiMaskEmblem,
  azothHyacinthVignette,
};
