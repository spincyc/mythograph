// Stage 4 Clean-Slate Cold-Room Generator for Sheet 3: coldfire-phase (diagram:board v2)
// Planetary Fae Economy & Three-Phase Pattern Folio for *The Coldfire Trilogy & Prequels*
// Derived strictly from the 170-unit cold-room extraction (ZERO legacy Mythograph reads).
// Open-parchment museum plate:
//   - Masthead (y=26..158): Title cartouche, open 2-column Board Key, 3 interactive View cards
//   - Section I (y=170..360): Four Planetary Fae Currents with 4 sculpted celestial/geological emblems
//   - Section II (y=374..562): Three Historical Pattern Phases across 1,248 years with 5 sculpted motifs
//   - Section III (y=576..808): Nine Key Workings & Sacrificial Costs (5-over-4 staggered gallery)
//   - Section IV (y=822..930): Two Preserved Open Seams across the five volumes (folded folio pages)
//   - Curated book-01.json..book-05.json: 5 per-volume board books (8 tours, 36 unique visits)
"use strict";

const path = require("path");
const { weigh } = require("../../kit/write");
const {
  BRIEF,
  TITLE,
  AUTHOR,
  CATEGORY,
  COMPANION,
  EXPECTED_BOOKS,
  CITE,
  IDS,
  resolveSheetDir,
  writeJSON,
  writeStage,
  curly,
  sourceTable,
} = require("./common");

const SHEET_ID = IDS.sheets.phase;
const r1 = (n) => Math.round(n * 10) / 10;

// =============================================================================
// GEOMETRIC HELPERS (pure uppercase M, L, H, V, Q, C, Z — zero SVG 'A' commands)
// =============================================================================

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

function arcPts(cx, cy, rx, ry, deg0, deg1, steps = 20) {
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const rad = ((deg0 + ((deg1 - deg0) * i) / steps) * Math.PI) / 180;
    pts.push([r1(cx + Math.cos(rad) * rx), r1(cy + Math.sin(rad) * ry)]);
  }
  return pts;
}

function polyPath(pts, closed = false) {
  return `M${pts[0][0]} ${pts[0][1]} ` + pts.slice(1).map((p) => `L${p[0]} ${p[1]}`).join(" ") + (closed ? " Z" : "");
}

function starPath(cx, cy, rOut, rIn, spikes = 8, offsetDeg = -90) {
  const pts = [];
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? rOut : rIn;
    pts.push(polar(cx, cy, r, offsetDeg + (i * 180) / spikes));
  }
  return polyPath(pts, true);
}

// =============================================================================
// SECTION I — FOUR SCULPTED PLANETARY FAE EMBLEMS (y: 196..292)
// =============================================================================

// 1. Solar Fae (cx=192, cy=244): Radiant Ernan sun disc + silver Church Fire flask
function solarFaeEmblem(cx, cy) {
  const sx = cx - 22;
  const raysMajor = [];
  const raysMinor = [];
  for (let i = 0; i < 12; i++) {
    const a = i * 30 - 90;
    const tip = polar(sx, cy, i % 2 === 0 ? 41 : 31, a);
    const b1 = polar(sx, cy, 20, a - 7);
    const b2 = polar(sx, cy, 20, a + 7);
    (i % 2 === 0 ? raysMajor : raysMinor).push(`M${b1[0]} ${b1[1]} L${tip[0]} ${tip[1]} L${b2[0]} ${b2[1]} Z`);
  }
  // Silver Church Fire flask on the right with golden interior ember
  const fx = cx + 48;
  const fy = cy + 6;
  const flaskBody = [
    `M${r1(fx - 4.5)} ${r1(fy - 27)} H${r1(fx + 4.5)}`,
    `L${r1(fx + 3.8)} ${r1(fy - 16)}`,
    `C${r1(fx + 14)} ${r1(fy - 10)} ${r1(fx + 17)} ${r1(fy + 6)} ${r1(fx + 13)} ${r1(fy + 20)}`,
    `Q${r1(fx)} ${r1(fy + 27)} ${r1(fx - 13)} ${r1(fy + 20)}`,
    `C${r1(fx - 17)} ${r1(fy + 6)} ${r1(fx - 14)} ${r1(fy - 10)} ${r1(fx - 3.8)} ${r1(fy - 16)}`,
    "Z",
  ].join(" ");
  const flaskCollar = [
    `M${r1(fx - 7)} ${r1(fy - 27)} H${r1(fx + 7)}`,
    `M${r1(fx - 5.5)} ${r1(fy - 31)} H${r1(fx + 5.5)} V${r1(fy - 27)} H${r1(fx - 5.5)} Z`,
    `M${r1(fx - 9)} ${r1(fy - 6)} Q${r1(fx)} ${r1(fy - 10)} ${r1(fx + 9)} ${r1(fy - 6)}`,
    `M${r1(fx - 10)} ${r1(fy + 16)} Q${r1(fx)} ${r1(fy + 20)} ${r1(fx + 10)} ${r1(fy + 16)}`,
  ].join(" ");
  const fireDrop = [
    `M${r1(fx)} ${r1(fy - 6)}`,
    `C${r1(fx + 5.5)} ${r1(fy + 1)} ${r1(fx + 8)} ${r1(fy + 7)} ${r1(fx + 6.5)} ${r1(fy + 13)}`,
    `C${r1(fx + 5)} ${r1(fy + 17.5)} ${r1(fx - 5)} ${r1(fy + 17.5)} ${r1(fx - 6.5)} ${r1(fy + 13)}`,
    `C${r1(fx - 8)} ${r1(fy + 7)} ${r1(fx - 5.5)} ${r1(fy + 1)} ${r1(fx)} ${r1(fy - 6)}Z`,
  ].join(" ");
  const spark = [
    `M${r1(fx - 17)} ${r1(fy - 22)} L${r1(fx - 11)} ${r1(fy - 22)} M${r1(fx - 14)} ${r1(fy - 25)} L${r1(fx - 14)} ${r1(fy - 19)}`,
    `M${r1(fx + 13)} ${r1(fy - 19)} L${r1(fx + 19)} ${r1(fy - 19)} M${r1(fx + 16)} ${r1(fy - 22)} L${r1(fx + 16)} ${r1(fy - 16)}`,
  ].join(" ");
  const tags = { lens: ["all", "currents"], hypothesis: ["pattern-view"] };
  return [
    { mark: "shape", path: circlePath(sx, cy, 34), tint: "gold", line: "dotted", weight: 0.9, ...tags },
    { mark: "shape", path: raysMajor.join(" "), fill: "gold", tint: "gold", line: "solid", weight: 1.0, ...tags },
    { mark: "shape", path: raysMinor.join(" "), fill: "orange", tint: "orange", line: "solid", weight: 0.85, ...tags },
    { mark: "shape", path: circlePath(sx, cy, 19.5), fill: "paper", tint: "gold", line: "solid", weight: 1.45, ...tags },
    { mark: "shape", path: circlePath(sx, cy, 11.5), fill: "gold", tint: "orange", line: "solid", weight: 1.0, ...tags },
    { mark: "shape", path: circlePath(sx, cy, 4.5), fill: "paper", tint: "orange", line: "solid", weight: 0.8, ...tags },
    { mark: "shape", path: flaskBody, fill: "paper", tint: "gold", line: "solid", weight: 1.35, ...tags },
    { mark: "shape", path: fireDrop, fill: "orange", tint: "orange", line: "solid", weight: 0.95, ...tags },
    { mark: "shape", path: flaskCollar, tint: "gold", line: "solid", weight: 1.0, ...tags },
    { mark: "shape", path: spark, tint: "orange", line: "solid", weight: 0.95, ...tags },
  ];
}

// 2. Earth Fae (cx=530, cy=244): Tectonic triple-fault dome, icy-blue bio-web & deep-ocean dead zone
function earthFaeEmblem(cx, cy) {
  const gx = cx - 22;
  const crust = [
    `M${r1(gx - 54)} ${r1(cy + 36)}`,
    `Q${r1(gx - 34)} ${r1(cy + 6)} ${r1(gx - 8)} ${r1(cy + 14)}`,
    `L${r1(gx + 6)} ${r1(cy + 2)}`,
    `Q${r1(gx + 28)} ${r1(cy + 12)} ${r1(gx + 46)} ${r1(cy + 36)}`,
    "Z",
  ].join(" ");
  const strata = [
    `M${r1(gx - 42)} ${r1(cy + 36)} Q${r1(gx - 22)} ${r1(cy + 19)} ${r1(gx - 4)} ${r1(cy + 25)} Q${r1(gx + 16)} ${r1(cy + 17)} ${r1(gx + 34)} ${r1(cy + 36)}`,
    // Triple tectonic fault cleft radiating from crust core
    `M${r1(gx - 4)} ${r1(cy + 36)} L${r1(gx - 1)} ${r1(cy + 14)} L${r1(gx + 6)} ${r1(cy + 2)}`,
    `M${r1(gx - 1)} ${r1(cy + 14)} L${r1(gx - 21)} ${r1(cy + 24)}`,
    `M${r1(gx - 1)} ${r1(cy + 14)} L${r1(gx + 22)} ${r1(cy + 23)}`,
  ].join(" ");
  // Luminous icy-blue bio-web currents spiraling up from the fault
  const bioWeb = [
    `M${r1(gx - 28)} ${r1(cy + 16)} C${r1(gx - 34)} ${r1(cy - 8)} ${r1(gx - 14)} ${r1(cy - 24)} ${r1(gx - 2)} ${r1(cy - 38)}`,
    `M${r1(gx - 4)} ${r1(cy + 10)} C${r1(gx - 12)} ${r1(cy - 10)} ${r1(gx + 8)} ${r1(cy - 22)} ${r1(gx + 4)} ${r1(cy - 41)}`,
    `M${r1(gx + 22)} ${r1(cy + 14)} C${r1(gx + 28)} ${r1(cy - 8)} ${r1(gx + 12)} ${r1(cy - 24)} ${r1(gx + 14)} ${r1(cy - 36)}`,
    `M${r1(gx - 24)} ${r1(cy - 10)} Q${r1(gx)} ${r1(cy - 22)} ${r1(gx + 22)} ${r1(cy - 12)}`,
    `M${r1(gx - 17)} ${r1(cy - 24)} Q${r1(gx + 2)} ${r1(cy - 33)} ${r1(gx + 18)} ${r1(cy - 25)}`,
  ].join(" ");
  const webNodes = [
    circlePath(gx - 2, cy - 38, 2.5),
    circlePath(gx + 4, cy - 41, 2.8),
    circlePath(gx + 14, cy - 36, 2.3),
    circlePath(gx - 16, cy - 16, 2.2),
    circlePath(gx + 16, cy - 16, 2.2),
  ].join(" ");
  // Deep-ocean dead zone basin on the right (quiet teal wave trough + crossed null ring)
  const ox = cx + 54;
  const oceanWaves = [
    `M${r1(ox - 24)} ${r1(cy + 14)} Q${r1(ox - 12)} ${r1(cy + 9)} ${r1(ox)} ${r1(cy + 14)} Q${r1(ox + 12)} ${r1(cy + 19)} ${r1(ox + 24)} ${r1(cy + 14)}`,
    `M${r1(ox - 22)} ${r1(cy + 24)} Q${r1(ox - 10)} ${r1(cy + 20)} ${r1(ox + 2)} ${r1(cy + 24)} Q${r1(ox + 13)} ${r1(cy + 28)} ${r1(ox + 22)} ${r1(cy + 24)}`,
    `M${r1(ox - 18)} ${r1(cy + 34)} Q${r1(ox)} ${r1(cy + 30)} ${r1(ox + 18)} ${r1(cy + 34)}`,
  ].join(" ");
  const deadZoneRing = circlePath(ox, cy - 12, 14);
  const deadZoneCross = `M${r1(ox - 9)} ${r1(cy - 21)} L${r1(ox + 9)} ${r1(cy - 3)} M${r1(ox + 9)} ${r1(cy - 21)} L${r1(ox - 9)} ${r1(cy - 3)}`;
  const tags = { lens: ["all", "currents"], hypothesis: ["pattern-view"] };
  return [
    { mark: "shape", path: circlePath(gx, cy + 2, 42), tint: "blue", line: "dotted", weight: 0.85, ...tags },
    { mark: "shape", path: crust, fill: "blue", tint: "blue", line: "solid", weight: 1.35, ...tags },
    { mark: "shape", path: strata, tint: "blue", line: "solid", weight: 1.0, ...tags },
    { mark: "shape", path: bioWeb, tint: "blue", line: "solid", weight: 1.2, ...tags },
    { mark: "shape", path: webNodes, fill: "paper", tint: "blue", line: "solid", weight: 1.0, ...tags },
    { mark: "shape", path: oceanWaves, tint: "teal", line: "solid", weight: 1.15, ...tags },
    { mark: "shape", path: deadZoneRing, tint: "teal", line: "dashed", weight: 1.05, ...tags },
    { mark: "shape", path: deadZoneCross, tint: "teal", line: "solid", weight: 0.9, ...tags },
  ];
}

// 3. Tidal Fae (cx=870, cy=244): Triple-Moon Orbital Dial (Domina, Prima, retrograde Casca/Loki)
function tidalFaeEmblem(cx, cy) {
  const orbitOuter = ellipsePath(cx, cy - 2, 62, 34);
  const orbitMid = ellipsePath(cx, cy - 2, 45, 25);
  const orbitInner = ellipsePath(cx, cy - 2, 28, 16);
  // Domina (largest moon, upper-left on outer track)
  const domX = cx - 44;
  const domY = cy - 26;
  const domCresc = [
    `M${r1(domX + 1)} ${r1(domY - 9.5)}`,
    `C${r1(domX - 7)} ${r1(domY - 8)} ${r1(domX - 9.5)} ${r1(domY + 5)} ${r1(domX + 1)} ${r1(domY + 9.5)}`,
    `C${r1(domX - 3.5)} ${r1(domY + 4)} ${r1(domX - 3.5)} ${r1(domY - 4)} ${r1(domX + 1)} ${r1(domY - 9.5)}Z`,
  ].join(" ");
  // Prima (medium moon, lower-right on middle track)
  const priX = cx + 38;
  const priY = cy + 12;
  // Casca/Loki (smallest retrograde moon, upper-right on inner track + counter-clockwise retrograde arc)
  const casX = cx + 19;
  const casY = cy - 15;
  const retroArc = polyPath(arcPts(cx, cy - 2, 31, 18.5, -18, -112, 14), false);
  const retroTip = [
    `M${r1(cx - 11.5)} ${r1(cy - 19.2)} L${r1(cx - 4.5)} ${r1(cy - 22.8)} L${r1(cx - 5.8)} ${r1(cy - 15.2)} Z`,
  ].join(" ");
  // Erna's banded planet core + cradling tidal wave arcs below
  const ernaBands = [
    `M${r1(cx - 9)} ${r1(cy - 5)} Q${r1(cx)} ${r1(cy - 7)} ${r1(cx + 9)} ${r1(cy - 5)}`,
    `M${r1(cx - 10)} ${r1(cy + 1)} Q${r1(cx)} ${r1(cy - 1)} ${r1(cx + 10)} ${r1(cy + 1)}`,
  ].join(" ");
  const tidalSwell = [
    `M${r1(cx - 56)} ${r1(cy + 39)} Q${r1(cx - 28)} ${r1(cy + 32)} ${r1(cx)} ${r1(cy + 39)} Q${r1(cx + 28)} ${r1(cy + 46)} ${r1(cx + 56)} ${r1(cy + 39)}`,
    `M${r1(cx - 38)} ${r1(cy + 45)} Q${r1(cx)} ${r1(cy + 40)} ${r1(cx + 38)} ${r1(cy + 45)}`,
  ].join(" ");
  const tags = { lens: ["all", "currents"], hypothesis: ["pattern-view", "iezu-dark"] };
  return [
    { mark: "shape", path: orbitOuter, tint: "teal", line: "solid", weight: 1.0, ...tags },
    { mark: "shape", path: orbitMid, tint: "teal", line: "dotted", weight: 1.0, ...tags },
    { mark: "shape", path: orbitInner, tint: "rose", line: "dashed", weight: 1.0, ...tags },
    { mark: "shape", path: circlePath(cx, cy - 2, 11.5), fill: "blue", tint: "teal", line: "solid", weight: 1.25, ...tags },
    { mark: "shape", path: ernaBands, tint: "paper", line: "solid", weight: 0.9, ...tags },
    { mark: "shape", path: circlePath(domX, domY, 10), fill: "paper", tint: "teal", line: "solid", weight: 1.35, ...tags },
    { mark: "shape", path: domCresc, fill: "teal", tint: "teal", line: "solid", weight: 0.85, ...tags },
    { mark: "shape", path: circlePath(priX, priY, 6.8), fill: "paper", tint: "blue", line: "solid", weight: 1.25, ...tags },
    { mark: "shape", path: circlePath(priX + 1.5, priY, 3.6), fill: "blue", tint: "blue", line: "none", ...tags },
    { mark: "shape", path: retroArc, tint: "rose", line: "solid", weight: 1.25, ...tags },
    { mark: "shape", path: retroTip, fill: "rose", tint: "rose", line: "solid", weight: 0.8, ...tags },
    { mark: "shape", path: circlePath(casX, casY, 5.2), fill: "gold", tint: "rose", line: "solid", weight: 1.25, ...tags },
    { mark: "shape", path: tidalSwell, tint: "teal", line: "solid", weight: 1.15, ...tags },
  ];
}

// 4. Dark Fae (cx=1208, cy=244): True Night eclipse crescent & violet mist-serpent tendrils
function darkFaeEmblem(cx, cy) {
  const ey = cy - 9;
  const crescent = [
    `M${r1(cx + 7)} ${r1(ey - 22)}`,
    `C${r1(cx + 24)} ${r1(ey - 16)} ${r1(cx + 24)} ${r1(ey + 16)} ${r1(cx + 7)} ${r1(ey + 22)}`,
    `C${r1(cx + 15)} ${r1(ey + 11)} ${r1(cx + 15)} ${r1(ey - 11)} ${r1(cx + 7)} ${r1(ey - 22)}Z`,
  ].join(" ");
  // Dipped True Night horizon (sun, Core & all three moons sunk cleanly below!)
  const horizon = `M${r1(cx - 64)} ${r1(cy + 25)} Q${r1(cx)} ${r1(cy + 20)} ${r1(cx + 64)} ${r1(cy + 25)}`;
  const setMoons = [
    circlePath(cx - 26, cy + 35, 4.2),
    circlePath(cx, cy + 37, 3.2),
    circlePath(cx + 25, cy + 35, 2.5),
  ].join(" ");
  // Sinuous violet flame-serpent tendrils rising symmetrically from True Night shadow
  const tendrilFill = [
    `M${r1(cx - 50)} ${r1(cy + 24)} C${r1(cx - 54)} ${r1(cy + 4)} ${r1(cx - 33)} ${r1(cy - 8)} ${r1(cx - 39)} ${r1(cy - 31)} C${r1(cx - 26)} ${r1(cy - 18)} ${r1(cx - 24)} ${r1(cy + 2)} ${r1(cx - 34)} ${r1(cy + 23)} Z`,
    `M${r1(cx + 50)} ${r1(cy + 24)} C${r1(cx + 54)} ${r1(cy + 4)} ${r1(cx + 33)} ${r1(cy - 8)} ${r1(cx + 39)} ${r1(cy - 31)} C${r1(cx + 26)} ${r1(cy - 18)} ${r1(cx + 24)} ${r1(cy + 2)} ${r1(cx + 34)} ${r1(cy + 23)} Z`,
  ].join(" ");
  const innerWisps = [
    `M${r1(cx - 32)} ${r1(cy + 23)} C${r1(cx - 34)} ${r1(cy + 8)} ${r1(cx - 19)} ${r1(cy + 6)} ${r1(cx - 24)} ${r1(cy - 12)}`,
    `M${r1(cx + 32)} ${r1(cy + 23)} C${r1(cx + 34)} ${r1(cy + 8)} ${r1(cx + 19)} ${r1(cy + 6)} ${r1(cx + 24)} ${r1(cy - 12)}`,
  ].join(" ");
  const innerSpire = starPath(cx - 3, ey, 10, 3.8, 4, -90);
  const tags = { lens: ["all", "currents", "seams"], hypothesis: ["pattern-view", "iezu-dark"] };
  return [
    { mark: "shape", path: circlePath(cx, ey, 29), tint: "violet", line: "dotted", weight: 0.9, ...tags },
    { mark: "shape", path: tendrilFill, fill: "violet", tint: "violet", line: "solid", weight: 1.15, ...tags },
    { mark: "shape", path: innerWisps, tint: "rose", line: "solid", weight: 1.0, ...tags },
    { mark: "shape", path: circlePath(cx, ey, 22.5), fill: "violet", tint: "violet", line: "solid", weight: 1.4, ...tags },
    { mark: "shape", path: crescent, fill: "paper", tint: "rose", line: "solid", weight: 1.0, ...tags },
    { mark: "shape", path: innerSpire, fill: "paper", tint: "rose", line: "solid", weight: 0.9, ...tags },
    { mark: "shape", path: horizon, tint: "rose", line: "dashed", weight: 1.0, ...tags },
    { mark: "shape", path: setMoons, fill: "paper", tint: "violet", line: "solid", weight: 1.0, ...tags },
  ];
}

// =============================================================================
// SECTION II — SCULPTED THREE-PHASE PROGRESSION MOTIFS (y: 402..474)
// =============================================================================

// Phase I Emblem (cx=220, cy=438): Responsive mirror-web + coiled nightmare predator vs. cracked Terran circuit
function phaseOneEmblem(cx, cy) {
  const eyeOuter = `M${r1(cx - 28)} ${r1(cy)} Q${r1(cx)} ${r1(cy - 21)} ${r1(cx + 28)} ${r1(cy)} Q${r1(cx)} ${r1(cy + 21)} ${r1(cx - 28)} ${r1(cy)} Z`;
  // Left: coiled shadowed serpent / Nightborn apparition with dorsal crest & glowing eye
  const lx = cx - 72;
  const serpentBody = [
    `M${r1(lx - 20)} ${r1(cy + 18)}`,
    `C${r1(lx - 26)} ${r1(cy + 2)} ${r1(lx - 14)} ${r1(cy - 20)} ${r1(lx + 6)} ${r1(cy - 18)}`,
    `L${r1(lx + 19)} ${r1(cy - 10)}`,
    `L${r1(lx + 8)} ${r1(cy - 5)}`,
    `C${r1(lx - 2)} ${r1(cy - 10)} ${r1(lx - 12)} ${r1(cy + 4)} ${r1(lx - 3)} ${r1(cy + 11)}`,
    `Q${r1(lx + 8)} ${r1(cy + 18)} ${r1(lx + 18)} ${r1(cy + 16)}`,
    `Q${r1(lx + 4)} ${r1(cy + 25)} ${r1(lx - 11)} ${r1(cy + 21)}`,
    "Z",
  ].join(" ");
  const leftLink = `M${r1(cx - 32)} ${r1(cy)} Q${r1(cx - 44)} ${r1(cy - 6)} ${r1(lx + 20)} ${r1(cy - 6)}`;
  // Right: fractured Terran solar/electronic module tile
  const rx = cx + 72;
  const circuitBox = `M${r1(rx - 20)} ${r1(cy - 16)} H${r1(rx + 20)} V${r1(cy + 16)} H${r1(rx - 20)} Z`;
  const circuitGrid = [
    `M${r1(rx - 20)} ${r1(cy)} H${r1(rx + 20)} M${r1(rx)} ${r1(cy - 16)} V${r1(cy + 16)}`,
    `M${r1(rx - 10)} ${r1(cy - 16)} V${r1(cy + 16)} M${r1(rx + 10)} ${r1(cy - 16)} V${r1(cy + 16)}`,
  ].join(" ");
  const crackBolt = `M${r1(rx - 14)} ${r1(cy - 23)} L${r1(rx - 2)} ${r1(cy - 4)} L${r1(rx + 6)} ${r1(cy - 8)} L${r1(rx - 3)} ${r1(cy + 10)} L${r1(rx + 14)} ${r1(cy + 23)}`;
  const rightLink = `M${r1(cx + 32)} ${r1(cy)} Q${r1(cx + 46)} ${r1(cy - 6)} ${r1(rx - 22)} ${r1(cy)}`;
  const tags = { lens: ["all", "phases"], hypothesis: ["pattern-view"] };
  return [
    { mark: "shape", path: eyeOuter, fill: "paper", tint: "blue", line: "solid", weight: 1.4, ...tags },
    { mark: "shape", path: circlePath(cx, cy, 9.5), fill: "blue", tint: "blue", line: "solid", weight: 1.1, ...tags },
    { mark: "shape", path: circlePath(cx, cy, 3.6), fill: "paper", tint: "teal", line: "solid", weight: 0.9, ...tags },
    { mark: "shape", path: `${leftLink} ${rightLink}`, tint: "blue", line: "dotted", weight: 1.1, ...tags },
    { mark: "shape", path: serpentBody, fill: "violet", tint: "violet", line: "solid", weight: 1.15, ...tags },
    { mark: "shape", path: circlePath(lx + 7, cy - 12.5, 2.2), fill: "paper", tint: "rose", line: "solid", weight: 0.85, ...tags },
    { mark: "shape", path: circuitBox, fill: "paper", tint: "teal", line: "solid", weight: 1.2, ...tags },
    { mark: "shape", path: circuitGrid, tint: "teal", line: "solid", weight: 0.75, ...tags },
    { mark: "shape", path: crackBolt, tint: "red", line: "solid", weight: 1.45, ...tags },
  ];
}

// Transition Pivot 1 (cx=460, cy=442): Day 13 Landing Module Blast breaking Phase I -> II
function pivotDay13Emblem(cx, cy) {
  const burst = starPath(cx, cy - 4, 21, 9.5, 8, -90);
  const shardArc = polyPath(arcPts(cx, cy + 16, 22, 10, 200, 340, 12), false);
  const tags = { lens: ["all", "phases", "workings"], hypothesis: ["pattern-view", "sacrificial-cost"] };
  return [
    { mark: "shape", path: burst, fill: "orange", tint: "red", line: "solid", weight: 1.15, ...tags },
    { mark: "shape", path: circlePath(cx, cy - 4, 6), fill: "paper", tint: "red", line: "solid", weight: 1.0, ...tags },
    { mark: "shape", path: shardArc, tint: "red", line: "dashed", weight: 1.1, ...tags },
  ];
}

// Phase II Emblem (cx=700, cy=438): Copperplate Sacrificial Balance Scale (personal loss -> sorcerous power)
function phaseTwoEmblem(cx, cy) {
  // Upright pillar & stepped plinth
  const pillar = [
    `M${r1(cx)} ${r1(cy - 28)} V${r1(cy + 24)}`,
    `M${r1(cx - 24)} ${r1(cy + 24)} H${r1(cx + 24)}`,
    `M${r1(cx - 15)} ${r1(cy + 20)} H${r1(cx + 15)}`,
    `M${r1(cx - 5)} ${r1(cy - 28)} L${r1(cx)} ${r1(cy - 34)} L${r1(cx + 5)} ${r1(cy - 28)} Z`,
  ].join(" ");
  // Tilted beam: left pan lower (weighted by crimson sacrifice), right pan lifted (blazing working star)
  const lx = cx - 58;
  const ly = cy - 10;
  const rx = cx + 58;
  const ry = cy - 24;
  const beam = `M${r1(lx)} ${r1(ly)} L${r1(rx)} ${r1(ry)}`;
  const cords = [
    `M${r1(lx)} ${r1(ly)} L${r1(lx - 17)} ${r1(ly + 24)} M${r1(lx)} ${r1(ly)} L${r1(lx + 17)} ${r1(ly + 24)}`,
    `M${r1(rx)} ${r1(ry)} L${r1(rx - 17)} ${r1(ry + 24)} M${r1(rx)} ${r1(ry)} L${r1(rx + 17)} ${r1(ry + 24)}`,
  ].join(" ");
  const leftPan = `M${r1(lx - 20)} ${r1(ly + 24)} Q${r1(lx)} ${r1(ly + 34)} ${r1(lx + 20)} ${r1(ly + 24)} Z`;
  const rightPan = `M${r1(rx - 20)} ${r1(ry + 24)} Q${r1(rx)} ${r1(ry + 34)} ${r1(rx + 20)} ${r1(ry + 24)} Z`;
  // Crimson blood-drop on left pan
  const bloodDrop = [
    `M${r1(lx)} ${r1(ly + 5)}`,
    `C${r1(lx + 6)} ${r1(ly + 12)} ${r1(lx + 8)} ${r1(ly + 17)} ${r1(lx + 6)} ${r1(ly + 21)}`,
    `C${r1(lx + 3.5)} ${r1(ly + 24)} ${r1(lx - 3.5)} ${r1(ly + 24)} ${r1(lx - 6)} ${r1(ly + 21)}`,
    `C${r1(lx - 8)} ${r1(ly + 17)} ${r1(lx - 6)} ${r1(ly + 12)} ${r1(lx)} ${r1(ly + 5)}Z`,
  ].join(" ");
  // Radiant blue-gold working star on right pan
  const powerStar = starPath(rx, ry + 13, 11.5, 4.4, 6, -90);
  const tags = { lens: ["all", "phases", "workings"], hypothesis: ["pattern-view", "sacrificial-cost", "iezu-dark"] };
  return [
    { mark: "shape", path: pillar, fill: "gold", tint: "gold", line: "solid", weight: 1.4, ...tags },
    { mark: "shape", path: beam, tint: "red", line: "solid", weight: 1.85, ...tags },
    { mark: "shape", path: cords, tint: "gold", line: "solid", weight: 0.9, ...tags },
    { mark: "shape", path: leftPan, fill: "red", tint: "red", line: "solid", weight: 1.15, ...tags },
    { mark: "shape", path: rightPan, fill: "gold", tint: "gold", line: "solid", weight: 1.15, ...tags },
    { mark: "shape", path: bloodDrop, fill: "red", tint: "red", line: "solid", weight: 1.0, ...tags },
    { mark: "shape", path: powerStar, fill: "blue", tint: "blue", line: "solid", weight: 1.0, ...tags },
    { mark: "shape", path: circlePath(cx, cy - 17, 4), fill: "paper", tint: "red", line: "solid", weight: 1.15, ...tags },
  ];
}

// Transition Pivot 2 (cx=940, cy=442): Year 1248 Shaitan Volcanic Crest + River Lethe Wave
function pivot1248Emblem(cx, cy) {
  const peak = [
    `M${r1(cx - 26)} ${r1(cy + 14)}`,
    `Q${r1(cx - 14)} ${r1(cy + 4)} ${r1(cx - 6)} ${r1(cy - 17)}`,
    `L${r1(cx)} ${r1(cy - 13)}`,
    `L${r1(cx + 6)} ${r1(cy - 17)}`,
    `Q${r1(cx + 14)} ${r1(cy + 4)} ${r1(cx + 26)} ${r1(cy + 14)}`,
    "Z",
  ].join(" ");
  const ridgeCleft = `M${r1(cx - 2)} ${r1(cy - 13)} L${r1(cx - 7)} ${r1(cy + 4)} L${r1(cx + 3)} ${r1(cy + 10)}`;
  const rays = [
    `M${r1(cx)} ${r1(cy - 21)} V${r1(cy - 30)}`,
    `M${r1(cx - 9)} ${r1(cy - 19)} L${r1(cx - 16)} ${r1(cy - 26)}`,
    `M${r1(cx + 9)} ${r1(cy - 19)} L${r1(cx + 16)} ${r1(cy - 26)}`,
  ].join(" ");
  const river = [
    `M${r1(cx - 28)} ${r1(cy + 20)} Q${r1(cx - 10)} ${r1(cy + 15)} ${r1(cx + 2)} ${r1(cy + 20)} Q${r1(cx + 14)} ${r1(cy + 25)} ${r1(cx + 28)} ${r1(cy + 20)}`,
    `M${r1(cx - 20)} ${r1(cy + 26)} Q${r1(cx)} ${r1(cy + 22)} ${r1(cx + 20)} ${r1(cy + 26)}`,
  ].join(" ");
  const tags = { lens: ["all", "phases", "workings"], hypothesis: ["pattern-view", "sacrificial-cost", "iezu-dark"] };
  return [
    { mark: "shape", path: peak, fill: "gold", tint: "gold", line: "solid", weight: 1.25, ...tags },
    { mark: "shape", path: ridgeCleft, tint: "orange", line: "solid", weight: 0.9, ...tags },
    { mark: "shape", path: rays, tint: "orange", line: "solid", weight: 1.25, ...tags },
    { mark: "shape", path: river, tint: "teal", line: "solid", weight: 1.2, ...tags },
  ];
}

// Phase III Emblem (cx=1180, cy=438): Post-Sorcery Dawn — rising sun over burning Forest canopy + soaring craft
function phaseThreeEmblem(cx, cy) {
  const hy = cy + 16;
  const sunArc = polyPath(arcPts(cx - 6, hy, 30, 30, 180, 360, 22), true);
  const rays = [];
  for (const ang of [-160, -135, -110, -85, -60, -35, -18]) {
    const p0 = polar(cx - 6, hy, 34, ang);
    const p1 = polar(cx - 6, hy, 44, ang);
    rays.push(`M${p0[0]} ${p0[1]} L${p1[0]} ${p1[1]}`);
  }
  // Organic receding burning Forbidden Forest canopy + drifting smoke curls on left
  const forestCanopy = [
    `M${r1(cx - 88)} ${r1(hy)}`,
    `Q${r1(cx - 88)} ${r1(hy - 14)} ${r1(cx - 78)} ${r1(hy - 14)}`,
    `Q${r1(cx - 72)} ${r1(hy - 26)} ${r1(cx - 60)} ${r1(hy - 20)}`,
    `Q${r1(cx - 50)} ${r1(hy - 22)} ${r1(cx - 44)} ${r1(hy - 10)}`,
    `Q${r1(cx - 41)} ${r1(hy - 5)} ${r1(cx - 42)} ${r1(hy)}`,
    "Z",
  ].join(" ");
  const smokeWisps = [
    `M${r1(cx - 70)} ${r1(hy - 22)} Q${r1(cx - 75)} ${r1(hy - 30)} ${r1(cx - 66)} ${r1(hy - 35)}`,
    `M${r1(cx - 56)} ${r1(hy - 21)} Q${r1(cx - 60)} ${r1(hy - 28)} ${r1(cx - 52)} ${r1(hy - 32)}`,
  ].join(" ");
  const horizon = `M${r1(cx - 90)} ${r1(hy)} H${r1(cx + 90)}`;
  const waterGlow = [
    `M${r1(cx - 42)} ${r1(hy + 7)} H${r1(cx + 36)}`,
    `M${r1(cx - 24)} ${r1(hy + 13)} H${r1(cx + 22)}`,
  ].join(" ");
  const sx = cx + 62;
  const sy = cy - 10;
  const craft = [
    `M${r1(sx - 18)} ${r1(sy + 9)}`,
    `L${r1(sx + 18)} ${r1(sy - 10)}`,
    `L${r1(sx + 2)} ${r1(sy + 4)}`,
    `L${r1(sx + 9)} ${r1(sy + 14)}`,
    `L${r1(sx - 4)} ${r1(sy + 6)}`,
    `L${r1(sx - 13)} ${r1(sy + 13)}`,
    "Z",
  ].join(" ");
  const contrail = `M${r1(sx - 20)} ${r1(sy + 12)} Q${r1(sx - 34)} ${r1(sy + 18)} ${r1(sx - 44)} ${r1(sy + 21)}`;
  const tags = { lens: ["all", "phases"], hypothesis: ["pattern-view", "sacrificial-cost", "iezu-dark"] };
  return [
    { mark: "shape", path: sunArc, fill: "gold", tint: "orange", line: "solid", weight: 1.35, ...tags },
    { mark: "shape", path: rays.join(" "), tint: "gold", line: "solid", weight: 1.15, ...tags },
    { mark: "shape", path: forestCanopy, fill: "violet", tint: "violet", line: "solid", weight: 1.1, ...tags },
    { mark: "shape", path: smokeWisps, tint: "rose", line: "dotted", weight: 1.0, ...tags },
    { mark: "shape", path: horizon, tint: "gold", line: "solid", weight: 1.2, ...tags },
    { mark: "shape", path: waterGlow, tint: "teal", line: "dotted", weight: 1.1, ...tags },
    { mark: "shape", path: contrail, tint: "blue", line: "dashed", weight: 1.0, ...tags },
    { mark: "shape", path: craft, fill: "blue", tint: "blue", line: "solid", weight: 1.1, ...tags },
  ];
}

// =============================================================================
// SECTION III — NINE BESPOKE WORKING EMBLEMS (5 upper + 4 lower)
// =============================================================================

// 1. Landing Module Blast (cx=156, cy=619)
function workLandingEmblem(cx, cy) {
  const hull = `M${r1(cx - 24)} ${r1(cy + 14)} L${r1(cx - 17)} ${r1(cy - 3)} H${r1(cx + 17)} L${r1(cx + 24)} ${r1(cy + 14)} Z`;
  const seams = [
    `M${r1(cx - 10)} ${r1(cy - 3)} L${r1(cx - 12)} ${r1(cy + 14)} M${r1(cx + 10)} ${r1(cy - 3)} L${r1(cx + 12)} ${r1(cy + 14)}`,
    `M${r1(cx - 18)} ${r1(cy + 14)} L${r1(cx - 27)} ${r1(cy + 19)} M${r1(cx + 18)} ${r1(cy + 14)} L${r1(cx + 27)} ${r1(cy + 19)}`,
    `M${r1(cx - 8)} ${r1(cy + 14)} L${r1(cx - 10)} ${r1(cy + 19)} H${r1(cx + 10)} L${r1(cx + 8)} ${r1(cy + 14)}`,
  ].join(" ");
  const blast = starPath(cx, cy - 6, 17, 7, 8, -90);
  const tags = { lens: ["all", "workings"], hypothesis: ["pattern-view", "sacrificial-cost"] };
  return [
    { mark: "shape", path: blast, fill: "orange", tint: "red", line: "solid", weight: 1.05, ...tags },
    { mark: "shape", path: hull, fill: "paper", tint: "red", line: "solid", weight: 1.2, ...tags },
    { mark: "shape", path: seams, tint: "red", line: "solid", weight: 0.95, ...tags },
  ];
}

// 2. Southern Gate Blood-Ward (cx=429, cy=619)
function workGateEmblem(cx, cy) {
  const posts = [
    `M${r1(cx - 32)} ${r1(cy + 18)} V${r1(cy - 10)} L${r1(cx - 27)} ${r1(cy - 16)} L${r1(cx - 22)} ${r1(cy - 10)} V${r1(cy + 18)}`,
    `M${r1(cx + 22)} ${r1(cy + 18)} V${r1(cy - 10)} L${r1(cx + 27)} ${r1(cy - 16)} L${r1(cx + 32)} ${r1(cy - 10)} V${r1(cy + 18)}`,
    `M${r1(cx - 22)} ${r1(cy - 4)} H${r1(cx + 22)} M${r1(cx - 34)} ${r1(cy + 18)} H${r1(cx + 34)}`,
  ].join(" ");
  const plaque = `M${r1(cx - 11)} ${r1(cy - 13)} H${r1(cx + 11)} V${r1(cy + 11)} L${r1(cx)} ${r1(cy + 16)} L${r1(cx - 11)} ${r1(cy + 11)} Z`;
  const wardSigil = `M${r1(cx)} ${r1(cy - 8)} V${r1(cy + 10)} M${r1(cx - 7)} ${r1(cy)} H${r1(cx + 7)}`;
  const tags = { lens: ["all", "workings"], hypothesis: ["pattern-view", "sacrificial-cost"] };
  return [
    { mark: "shape", path: posts, tint: "blue", line: "solid", weight: 1.15, ...tags },
    { mark: "shape", path: plaque, fill: "paper", tint: "blue", line: "solid", weight: 1.25, ...tags },
    { mark: "shape", path: circlePath(cx, cy + 1, 5.5), tint: "red", line: "solid", weight: 1.0, ...tags },
    { mark: "shape", path: wardSigil, tint: "red", line: "solid", weight: 1.15, ...tags },
  ];
}

// 3. Merentha Sacrifice & 900-Year Compact (cx=702, cy=619)
function workMerenthaEmblem(cx, cy) {
  const altar = `M${r1(cx - 30)} ${r1(cy + 18)} L${r1(cx - 24)} ${r1(cy + 6)} H${r1(cx + 24)} L${r1(cx + 30)} ${r1(cy + 18)} Z`;
  // Fractured Neocount coronet hovering above altar
  const crownLeft = `M${r1(cx - 20)} ${r1(cy + 1)} L${r1(cx - 22)} ${r1(cy - 15)} L${r1(cx - 11)} ${r1(cy - 7)} L${r1(cx - 3)} ${r1(cy - 18)} L${r1(cx - 2)} ${r1(cy + 1)} Z`;
  const crownRight = `M${r1(cx + 3)} ${r1(cy + 1)} L${r1(cx + 4)} ${r1(cy - 17)} L${r1(cx + 12)} ${r1(cy - 7)} L${r1(cx + 22)} ${r1(cy - 15)} L${r1(cx + 20)} ${r1(cy + 1)} Z`;
  const rift = `M${r1(cx - 1)} ${r1(cy - 20)} L${r1(cx + 2)} ${r1(cy - 8)} L${r1(cx - 1)} ${r1(cy + 5)}`;
  const tags = { lens: ["all", "workings", "seams"], hypothesis: ["pattern-view", "sacrificial-cost", "iezu-dark"] };
  return [
    { mark: "shape", path: altar, fill: "violet", tint: "violet", line: "solid", weight: 1.2, ...tags },
    { mark: "shape", path: crownLeft, fill: "gold", tint: "gold", line: "solid", weight: 1.05, ...tags },
    { mark: "shape", path: crownRight, fill: "gold", tint: "gold", line: "solid", weight: 1.05, ...tags },
    { mark: "shape", path: rift, tint: "red", line: "solid", weight: 1.35, ...tags },
  ];
}

// 4. Dominion Forest Canopy & Fear-Feeding (cx=975, cy=619)
function workDominionEmblem(cx, cy) {
  // Layered shadowed woodland canopy arching over upright coldfire blade & twin wolf eyes
  const canopy = [
    `M${r1(cx - 38)} ${r1(cy + 16)}`,
    `Q${r1(cx - 40)} ${r1(cy - 2)} ${r1(cx - 24)} ${r1(cy - 8)}`,
    `Q${r1(cx - 14)} ${r1(cy - 20)} ${r1(cx)} ${r1(cy - 15)}`,
    `Q${r1(cx + 14)} ${r1(cy - 20)} ${r1(cx + 24)} ${r1(cy - 8)}`,
    `Q${r1(cx + 40)} ${r1(cy - 2)} ${r1(cx + 38)} ${r1(cy + 16)}`,
    `Q${r1(cx + 20)} ${r1(cy - 4)} ${r1(cx)} ${r1(cy - 2)}`,
    `Q${r1(cx - 20)} ${r1(cy - 4)} ${r1(cx - 38)} ${r1(cy + 16)}Z`,
  ].join(" ");
  const trunks = `M${r1(cx - 28)} ${r1(cy + 17)} V${r1(cy + 4)} M${r1(cx + 28)} ${r1(cy + 17)} V${r1(cy + 4)}`;
  const blade = `M${r1(cx)} ${r1(cy - 12)} L${r1(cx + 3.2)} ${r1(cy + 8)} H${r1(cx - 3.2)} Z`;
  const guard = `M${r1(cx - 9)} ${r1(cy + 8)} H${r1(cx + 9)} M${r1(cx)} ${r1(cy + 8)} V${r1(cy + 17)}`;
  const eyes = [circlePath(cx - 16, cy + 10, 1.8), circlePath(cx + 16, cy + 10, 1.8)].join(" ");
  const tags = { lens: ["all", "workings", "seams"], hypothesis: ["pattern-view", "iezu-dark"] };
  return [
    { mark: "shape", path: canopy, fill: "violet", tint: "violet", line: "solid", weight: 1.15, ...tags },
    { mark: "shape", path: trunks, tint: "violet", line: "solid", weight: 1.2, ...tags },
    { mark: "shape", path: blade, fill: "blue", tint: "blue", line: "solid", weight: 1.0, ...tags },
    { mark: "shape", path: guard, tint: "gold", line: "solid", weight: 1.2, ...tags },
    { mark: "shape", path: eyes, fill: "red", tint: "red", line: "solid", weight: 0.7, ...tags },
  ];
}

// 5. Fae Shoppe Sacrificial Block (cx=1248, cy=619)
function workShoppeEmblem(cx, cy) {
  const arch = `M${r1(cx - 26)} ${r1(cy + 18)} V${r1(cy - 4)} Q${r1(cx)} ${r1(cy - 22)} ${r1(cx + 26)} ${r1(cy - 4)} V${r1(cy + 18)}`;
  const knot = starPath(cx, cy + 2, 13, 5.2, 8, -90);
  const sealRing = circlePath(cx, cy + 2, 15.5);
  const tags = { lens: ["all", "workings"], hypothesis: ["pattern-view", "sacrificial-cost"] };
  return [
    { mark: "shape", path: arch, tint: "orange", line: "dashed", weight: 1.15, ...tags },
    { mark: "shape", path: sealRing, fill: "paper", tint: "blue", line: "solid", weight: 1.2, ...tags },
    { mark: "shape", path: knot, fill: "orange", tint: "red", line: "solid", weight: 1.0, ...tags },
  ];
}

// 6. Soft-Tide Binding of the Undying Prince (cx=188, cy=727)
function workSoftTideEmblem(cx, cy) {
  // Faceted crystal spire + buried vat wrapped by twin luminous tidal ribbons
  const spire = `M${r1(cx - 10)} ${r1(cy + 16)} L${r1(cx - 6)} ${r1(cy - 10)} L${r1(cx)} ${r1(cy - 19)} L${r1(cx + 6)} ${r1(cy - 10)} L${r1(cx + 10)} ${r1(cy + 16)} Z`;
  const cocoon1 = ellipsePath(cx, cy + 1, 34, 12);
  const cocoon2 = `M${r1(cx - 38)} ${r1(cy - 5)} Q${r1(cx)} ${r1(cy + 19)} ${r1(cx + 38)} ${r1(cy - 5)}`;
  const cocoon3 = `M${r1(cx - 38)} ${r1(cy + 7)} Q${r1(cx)} ${r1(cy - 17)} ${r1(cx + 38)} ${r1(cy + 7)}`;
  const tags = { lens: ["all", "workings", "seams"], hypothesis: ["pattern-view", "sacrificial-cost", "iezu-dark"] };
  return [
    { mark: "shape", path: spire, fill: "paper", tint: "violet", line: "solid", weight: 1.25, ...tags },
    { mark: "shape", path: cocoon1, tint: "teal", line: "dotted", weight: 1.0, ...tags },
    { mark: "shape", path: `${cocoon2} ${cocoon3}`, tint: "teal", line: "solid", weight: 1.35, ...tags },
  ];
}

// 7. Mount Shaitan Self-Sacrifice Binding (cx=530, cy=727)
function workShaitanEmblem(cx, cy) {
  const mountain = `M${r1(cx - 42)} ${r1(cy + 18)} L${r1(cx - 11)} ${r1(cy - 8)} L${r1(cx + 11)} ${r1(cy - 8)} L${r1(cx + 42)} ${r1(cy + 18)} Z`;
  const sunburst = starPath(cx, cy - 8, 16, 6.2, 8, -90);
  const darkShards = [
    `M${r1(cx - 26)} ${r1(cy - 12)} L${r1(cx - 17)} ${r1(cy - 8)} L${r1(cx - 22)} ${r1(cy - 3)} Z`,
    `M${r1(cx + 26)} ${r1(cy - 12)} L${r1(cx + 17)} ${r1(cy - 8)} L${r1(cx + 22)} ${r1(cy - 3)} Z`,
  ].join(" ");
  const tags = { lens: ["all", "workings", "seams"], hypothesis: ["pattern-view", "sacrificial-cost", "iezu-dark"] };
  return [
    { mark: "shape", path: mountain, fill: "violet", tint: "violet", line: "solid", weight: 1.25, ...tags },
    { mark: "shape", path: sunburst, fill: "gold", tint: "orange", line: "solid", weight: 1.15, ...tags },
    { mark: "shape", path: darkShards, fill: "paper", tint: "violet", line: "solid", weight: 0.9, ...tags },
  ];
}

// 8. River Lethe Arterial Seal (cx=872, cy=727)
function workLetheEmblem(cx, cy) {
  const waves = [
    `M${r1(cx - 48)} ${r1(cy + 6)} Q${r1(cx - 24)} ${r1(cy - 2)} ${r1(cx)} ${r1(cy + 6)} Q${r1(cx + 24)} ${r1(cy + 14)} ${r1(cx + 48)} ${r1(cy + 6)}`,
    `M${r1(cx - 42)} ${r1(cy + 15)} Q${r1(cx - 18)} ${r1(cy + 9)} ${r1(cx + 4)} ${r1(cy + 15)} Q${r1(cx + 24)} ${r1(cy + 20)} ${r1(cx + 42)} ${r1(cy + 15)}`,
  ].join(" ");
  const ripples = [
    ellipsePath(cx, cy + 4, 24, 9),
    ellipsePath(cx, cy + 4, 13, 5),
  ].join(" ");
  const drop = [
    `M${r1(cx)} ${r1(cy - 19)}`,
    `C${r1(cx + 4.5)} ${r1(cy - 13)} ${r1(cx + 6)} ${r1(cy - 9)} ${r1(cx + 4.5)} ${r1(cy - 5.5)}`,
    `C${r1(cx + 2.5)} ${r1(cy - 3)} ${r1(cx - 2.5)} ${r1(cy - 3)} ${r1(cx - 4.5)} ${r1(cy - 5.5)}`,
    `C${r1(cx - 6)} ${r1(cy - 9)} ${r1(cx - 4.5)} ${r1(cy - 13)} ${r1(cx)} ${r1(cy - 19)}Z`,
  ].join(" ");
  const tags = { lens: ["all", "workings"], hypothesis: ["pattern-view", "sacrificial-cost"] };
  return [
    { mark: "shape", path: waves, tint: "teal", line: "solid", weight: 1.25, ...tags },
    { mark: "shape", path: ripples, tint: "gold", line: "dotted", weight: 1.05, ...tags },
    { mark: "shape", path: drop, fill: "red", tint: "red", line: "solid", weight: 1.0, ...tags },
  ];
}

// 9. Identity-Suicide Loophole (cx=1214, cy=727)
function workLoopholeEmblem(cx, cy) {
  // Black Ridge Pass silhouette + parted broken-name ring + drifting ash curls
  const ridge = `M${r1(cx - 44)} ${r1(cy + 18)} L${r1(cx - 16)} ${r1(cy - 2)} L${r1(cx)} ${r1(cy + 8)} L${r1(cx + 16)} ${r1(cy - 2)} L${r1(cx + 44)} ${r1(cy + 18)}`;
  const leftArc = polyPath(arcPts(cx, cy - 4, 15, 15, 110, 250, 14), false);
  const rightArc = polyPath(arcPts(cx, cy - 4, 15, 15, -70, 70, 14), false);
  const ashMotes = [
    circlePath(cx - 26, cy - 11, 1.8),
    circlePath(cx - 32, cy - 4, 1.4),
    circlePath(cx + 26, cy - 12, 1.8),
    circlePath(cx + 33, cy - 5, 1.4),
  ].join(" ");
  const tags = { lens: ["all", "workings", "seams"], hypothesis: ["pattern-view", "iezu-dark"] };
  return [
    { mark: "shape", path: ridge, tint: "violet", line: "solid", weight: 1.25, ...tags },
    { mark: "shape", path: leftArc, tint: "rose", line: "solid", weight: 1.5, ...tags },
    { mark: "shape", path: rightArc, tint: "gold", line: "dashed", weight: 1.5, ...tags },
    { mark: "shape", path: ashMotes, fill: "rose", tint: "rose", line: "solid", weight: 0.8, ...tags },
  ];
}

// =============================================================================
// SECTION IV — TWO SCULPTED OPEN-SEAM MARGIN MEDALLIONS (y: 856..920)
// =============================================================================

// Seam 1: Colony Census & Distance Emblem (cx=72, cy=887)
function seamCensusEmblem(cx, cy) {
  // Interstellar seedship spindle silhouette (bow cone, hab-ring, aft drive fin) + split tally bars
  const ship = [
    `M${r1(cx - 20)} ${r1(cy - 10)}`,
    `L${r1(cx - 14)} ${r1(cy - 16)}`,
    `L${r1(cx - 10)} ${r1(cy - 12)}`,
    `H${r1(cx + 11)}`,
    `L${r1(cx + 22)} ${r1(cy - 10)}`,
    `L${r1(cx + 11)} ${r1(cy - 7.5)}`,
    `H${r1(cx - 10)}`,
    `L${r1(cx - 14)} ${r1(cy - 4)}`,
    "Z",
  ].join(" ");
  const habRing = `M${r1(cx + 1)} ${r1(cy - 17)} V${r1(cy - 3)}`;
  const bars = [
    `M${r1(cx - 19)} ${r1(cy + 6)} H${r1(cx + 19)}`,
    `M${r1(cx - 19)} ${r1(cy + 14)} H${r1(cx - 3)}`,
    `M${r1(cx + 3)} ${r1(cy + 14)} H${r1(cx + 19)}`,
    `M${r1(cx)} ${r1(cy + 2)} V${r1(cy + 19)}`,
  ].join(" ");
  const tags = { lens: ["all", "seams"], hypothesis: ["pattern-view"] };
  return [
    { mark: "shape", path: circlePath(cx, cy, 27), fill: "paper", tint: "green", line: "solid", weight: 1.35, ...tags },
    { mark: "shape", path: ship, fill: "green", tint: "green", line: "solid", weight: 1.05, ...tags },
    { mark: "shape", path: habRing, tint: "blue", line: "solid", weight: 1.3, ...tags },
    { mark: "shape", path: bars, tint: "gold", line: "solid", weight: 1.3, ...tags },
  ];
}

// Seam 2: Alien Mother & Riven Forrest / Black Ridge Stranger Emblem (cx=740, cy=887)
function seamIezuEmblem(cx, cy) {
  // Living-ship star lotus + twin hybrid sparks
  const petals = [
    `M${r1(cx)} ${r1(cy - 20)} Q${r1(cx + 9)} ${r1(cy - 8)} ${r1(cx)} ${r1(cy + 6)} Q${r1(cx - 9)} ${r1(cy - 8)} ${r1(cx)} ${r1(cy - 20)} Z`,
    `M${r1(cx - 19)} ${r1(cy - 4)} Q${r1(cx - 7)} ${r1(cy - 9)} ${r1(cx)} ${r1(cy + 6)} Q${r1(cx - 12)} ${r1(cy + 7)} ${r1(cx - 19)} ${r1(cy - 4)} Z`,
    `M${r1(cx + 19)} ${r1(cy - 4)} Q${r1(cx + 7)} ${r1(cy - 9)} ${r1(cx)} ${r1(cy + 6)} Q${r1(cx + 12)} ${r1(cy + 7)} ${r1(cx + 19)} ${r1(cy - 4)} Z`,
  ].join(" ");
  const baseVents = `M${r1(cx - 14)} ${r1(cy + 17)} L${r1(cx)} ${r1(cy + 7)} L${r1(cx + 14)} ${r1(cy + 17)}`;
  const sparks = [
    circlePath(cx - 12, cy - 15, 2.3),
    circlePath(cx + 12, cy - 15, 2.3),
  ].join(" ");
  const tags = { lens: ["all", "seams"], hypothesis: ["pattern-view", "iezu-dark"] };
  return [
    { mark: "shape", path: circlePath(cx, cy, 27), fill: "paper", tint: "rose", line: "solid", weight: 1.35, ...tags },
    { mark: "shape", path: petals, fill: "violet", tint: "rose", line: "solid", weight: 1.05, ...tags },
    { mark: "shape", path: baseVents, tint: "gold", line: "solid", weight: 1.2, ...tags },
    { mark: "shape", path: sparks, fill: "gold", tint: "rose", line: "solid", weight: 0.9, ...tags },
  ];
}

// =============================================================================
// BOARD SPEC BUILDER
// =============================================================================

function buildSpec(src) {
  const c = (s) => curly(s);
  const refs = (list) => src.refs(list);
  const spec = [];

  // ---------------------------------------------------------------------------
  // LAYER 1: HAIRLINE SECTION RULES & SCULPTED COPPERPLATE EMBLEMS
  // ---------------------------------------------------------------------------
  spec.push(
    // Masthead open rules (no rectangular boxes!)
    { mark: "rule", points: [[446, 51], [876, 51]], tint: "gold", line: "dotted", weight: 1.1 },
    { mark: "rule", points: [[902, 51], [1368, 51]], tint: "violet", line: "solid", weight: 1.1 },

    // Section I flanking rules & 4 Planetary Fae Emblems
    { mark: "rule", points: [[32, 176], [512, 176]], tint: "gold", line: "solid", weight: 1.0 },
    { mark: "rule", points: [[888, 176], [1368, 176]], tint: "violet", line: "solid", weight: 1.0 },
    ...solarFaeEmblem(192, 244),
    ...earthFaeEmblem(530, 244),
    ...tidalFaeEmblem(870, 244),
    ...darkFaeEmblem(1208, 244),

    // Section II flanking rules & 5 Three-Phase Progression Emblems
    { mark: "rule", points: [[32, 382], [446, 382]], tint: "blue", line: "solid", weight: 1.0 },
    { mark: "rule", points: [[954, 382], [1368, 382]], tint: "gold", line: "solid", weight: 1.0 },
    ...phaseOneEmblem(220, 438),
    ...pivotDay13Emblem(460, 442),
    ...phaseTwoEmblem(700, 438),
    ...pivot1248Emblem(940, 442),
    ...phaseThreeEmblem(1180, 438),

    // Section III flanking rules & 9 Working Emblems (5 upper + 4 lower)
    { mark: "rule", points: [[32, 581], [486, 581]], tint: "red", line: "solid", weight: 1.0 },
    { mark: "rule", points: [[914, 581], [1368, 581]], tint: "teal", line: "solid", weight: 1.0 },
    ...workLandingEmblem(156, 619),
    ...workGateEmblem(429, 619),
    ...workMerenthaEmblem(702, 619),
    ...workDominionEmblem(975, 619),
    ...workShoppeEmblem(1248, 619),
    ...workSoftTideEmblem(188, 727),
    ...workShaitanEmblem(530, 727),
    ...workLetheEmblem(872, 727),
    ...workLoopholeEmblem(1214, 727),

    // Section IV flanking rules & 2 Open Seam Medallions
    { mark: "rule", points: [[32, 828], [486, 828]], tint: "green", line: "solid", weight: 1.0 },
    { mark: "rule", points: [[914, 828], [1368, 828]], tint: "rose", line: "solid", weight: 1.0 },
    ...seamCensusEmblem(72, 887),
    ...seamIezuEmblem(740, 887)
  );

  // ---------------------------------------------------------------------------
  // LAYER 2: MASTHEAD INTERACTIVE VIEW SWITCHER CARDS (y=62..128)
  // ---------------------------------------------------------------------------
  spec.push(
    {
      mark: "card",
      id: "view-pattern",
      name: c("Pattern view"),
      box: [902, 62, 146, 66],
      title: c("Pattern view"),
      text: c("Three eras, Year 1–1248"),
      shape: "box",
      tint: "gold",
      weight: 1.65,
      size: 12.5,
      hypothesis: ["pattern-view"],
      when: { hypothesis: ["sacrificial-cost", "iezu-dark"], weight: 1.0, alpha: 0.45 },
      locator: c("Nightborn Ch. 17, 22; Crown of Shadows Ch. 36, 42"),
      note: c("Shows all four planetary fae currents alongside the three historical shifts from unfiltered response through Casca’s sacrifice law to the post-sorcery dawn."),
      refs: refs([CITE.NB_17, CITE.NB_22, CITE.B3_36, CITE.B3_42]),
    },
    {
      mark: "card",
      id: "view-cost",
      name: c("Sacrificial cost"),
      box: [1062, 62, 146, 66],
      title: c("Sacrificial cost"),
      text: c("Loss powers every spell"),
      shape: "box",
      line: "dashed",
      tint: "red",
      weight: 1.3,
      size: 12.5,
      hypothesis: ["pattern-view", "sacrificial-cost"],
      when: { hypothesis: "sacrificial-cost", line: "solid", weight: 2.2 },
      locator: c("Nightborn Ch. 17–22; Black Sun Rising Ch. 10; Crown of Shadows Ch. 42"),
      note: c("Highlights how personal loss scales magical force from Ian Casca’s bombed landing module and Leon Case’s gate blood to Patriarch Jaxom’s Lethe offering."),
      refs: refs([CITE.NB_17, CITE.NB_19, CITE.NB_22, CITE.B1_10, CITE.B3_42]),
    },
    {
      mark: "card",
      id: "view-iezu",
      name: c("Iezu and dark fae"),
      box: [1222, 62, 146, 66],
      title: c("Iezu & dark fae"),
      text: c("Alien Mother & Unnamed"),
      shape: "box",
      line: "dashed",
      tint: "violet",
      weight: 1.3,
      size: 12.5,
      hypothesis: ["pattern-view", "iezu-dark"],
      when: { hypothesis: "iezu-dark", line: "solid", weight: 2.2 },
      locator: c("When True Night Falls Ch. 48, Epilogue; Crown of Shadows Ch. 38, 44–45"),
      note: c("Separates Erna’s nameless dark presence from the stranded alien starship on Mount Shaitan, tracking Calesta’s plots, Tarrant’s bargains, and open survival hints."),
      refs: refs([CITE.B2_48, CITE.B2_EPI, CITE.B3_38, CITE.B3_44, CITE.B3_45]),
    }
  );

  // ---------------------------------------------------------------------------
  // LAYER 3: SECTION I — FOUR PLANETARY FAE CURRENTS (y=300..356)
  // ---------------------------------------------------------------------------
  spec.push(
    {
      mark: "card",
      id: "fae-solar",
      name: c("Solar fae"),
      box: [44, 300, 296, 56],
      title: c("Solar fae"),
      text: c("Daylight & Church Fire; burns dark fae"),
      shape: "round",
      tint: "gold",
      weight: 1.45,
      size: 13,
      lens: ["all", "currents"],
      hypothesis: ["pattern-view"],
      locator: c("Black Sun Rising Ch. 21–22, 35, 45"),
      note: c("Sun-bound currents stored in Church Fire flasks and prayer-forged bolts destroy dark fae and burn Gerald Tarrant until Mount Shaitan remakes him mortal."),
      refs: refs([CITE.B1_21, CITE.B1_22, CITE.B1_35, CITE.B1_45, CITE.B3_38]),
    },
    {
      mark: "card",
      id: "fae-earth",
      name: c("Earth fae"),
      box: [382, 300, 296, 56],
      title: c("Earth fae"),
      text: c("Tectonic bio-web; fails over deep sea"),
      shape: "round",
      tint: "blue",
      weight: 1.45,
      size: 13,
      lens: ["all", "currents"],
      hypothesis: ["pattern-view"],
      locator: c("Nightborn Ch. 8; Black Sun Rising Ch. 30; When True Night Falls Ch. 1–2"),
      note: c("Icy-blue planetary force rising from Erna’s restless crust powers standard sorcery, quake-wards, Church prayer, and Tarrant’s coldfire blade, yet vanishes over deep oceans."),
      refs: refs([CITE.NB_08, CITE.B1_10, CITE.B1_30, CITE.B2_01, CITE.B2_02]),
    },
    {
      mark: "card",
      id: "fae-tidal",
      name: c("Tidal fae"),
      box: [722, 300, 296, 56],
      title: c("Tidal fae"),
      text: c("Domina, Prima & retrograde Casca (Loki)"),
      shape: "round",
      tint: "teal",
      weight: 1.45,
      size: 13,
      lens: ["all", "currents"],
      hypothesis: ["pattern-view", "iezu-dark"],
      locator: c("Nightborn Ch. 5; Black Sun Rising Ch. 21, 30; When True Night Falls Ch. 47"),
      note: c("Lunar currents steered by Domina, Prima, and retrograde Casca (first called Loki) resist human mastery yet prove supreme in spiritual bindings like Jenseny’s."),
      refs: refs([CITE.NB_05, CITE.B1_21, CITE.B1_30, CITE.B2_47]),
    },
    {
      mark: "card",
      id: "fae-dark",
      name: c("Dark fae"),
      box: [1060, 300, 296, 56],
      title: c("Dark fae"),
      text: c("True Night violet tide; manifests dread"),
      shape: "round",
      tint: "violet",
      weight: 1.45,
      size: 13,
      lens: ["all", "currents", "seams"],
      hypothesis: ["pattern-view", "iezu-dark"],
      when: { hypothesis: "iezu-dark", weight: 2.1 },
      locator: c("Nightborn Ch. 8; Black Sun Rising Ch. 8, 24; When True Night Falls Epilogue"),
      note: c("Deep-violet nocturnal currents surge during True Night when sun, Core, and all three moons set, feeding Tarrant’s Forest, Nightborn beasts, and the Unnamed."),
      refs: refs([CITE.NB_08, CITE.B1_08, CITE.B1_24, CITE.B2_EPI]),
    }
  );

  // ---------------------------------------------------------------------------
  // LAYER 4: SECTION II — THREE HISTORICAL PATTERN PHASES (y=482..552)
  // ---------------------------------------------------------------------------
  spec.push(
    {
      mark: "card",
      id: "phase-1-responsive",
      name: c("Phase I · Responsive fae"),
      box: [36, 482, 368, 70],
      title: c("Phase I · Responsive fae"),
      text: c("Year 1, Days 1–13 · Unfiltered fear & longing\nTia’s beast, false Julian; Terran electronics fail"),
      shape: "box",
      align: "left",
      tint: "blue",
      weight: 1.55,
      size: 13.5,
      lens: ["all", "phases"],
      hypothesis: ["pattern-view"],
      locator: c("Nightborn Ch. 4–15; When True Night Falls Prologue"),
      note: c("Erna’s neutral bio-web instantly fleshes out colonists’ unguarded nightmares and longings—Tia’s predator, Wayne’s serpents, false Julian—while anxiety corrupts Earth electronics."),
      refs: refs([CITE.NB_04, CITE.NB_08, CITE.NB_10, CITE.NB_11, CITE.B2_PRO]),
    },
    {
      mark: "card",
      id: "phase-2-sacrifice",
      name: c("Phase II · Sacrifice pattern"),
      box: [516, 482, 368, 70],
      title: c("Phase II · Sacrifice pattern"),
      text: c("Year 1 Day 13–1248 · Casca, Case & Hunter\nPower scales strictly with personal loss & grief"),
      shape: "box",
      align: "left",
      tint: "red",
      weight: 1.65,
      size: 13.5,
      lens: ["all", "phases", "workings"],
      hypothesis: ["pattern-view", "sacrificial-cost", "iezu-dark"],
      when: { hypothesis: "sacrificial-cost", weight: 2.3 },
      locator: c("Nightborn Ch. 17–22; Black Sun Rising Prologue, Ch. 10; Crown of Shadows Ch. 25"),
      note: c("Set by Casca’s landing-module blast and sealed by Case’s blood, magic obeys strict proportional loss—powering wards, Senzei’s shield, Tarrant’s pact, and Calesta’s cruelty."),
      refs: refs([CITE.NB_17, CITE.NB_19, CITE.NB_22, CITE.B1_PRO, CITE.B1_10, CITE.B3_25]),
    },
    {
      mark: "card",
      id: "phase-3-self-sacrifice",
      name: c("Phase III · Self-sacrifice dawn"),
      box: [996, 482, 368, 70],
      title: c("Phase III · Self-sacrifice dawn"),
      text: c("Year 1248 · Shaitan, Lethe & returning science\nCaster pays own life or name; Forest burns back"),
      shape: "box",
      align: "left",
      tint: "gold",
      weight: 1.6,
      size: 13.5,
      lens: ["all", "phases", "workings"],
      hypothesis: ["pattern-view", "sacrificial-cost", "iezu-dark"],
      when: { hypothesis: "sacrificial-cost", weight: 2.2 },
      locator: c("Crown of Shadows Ch. 36, 38, 42, 45"),
      note: c("Born at Mount Shaitan and locked in River Lethe, sorcery demands the caster’s own life or identity—burning back the Forest and freeing reliable machines."),
      refs: refs([CITE.B3_36, CITE.B3_38, CITE.B3_42, CITE.B3_45]),
    },

    // Main Phase Progression Spine Links (112px open horizontal channels, zero collisions)
    {
      mark: "link",
      id: "shift-1-to-2",
      name: c("Shift to sacrifice law"),
      from: "phase-1-responsive",
      to: "phase-2-sacrifice",
      bend: "straight",
      arrow: "end",
      tint: "red",
      weight: 1.85,
      label: c("Day 13"),
      side: "below",
      size: 11.5,
      lens: ["all", "phases", "workings"],
      hypothesis: ["pattern-view", "sacrificial-cost"],
      locator: c("Nightborn Ch. 17; When True Night Falls Prologue"),
      note: c("Ian Casca destroys the colony’s landing module and Terran database to bind Erna’s wild response under a deliberate law of sacrifice."),
      refs: refs([CITE.NB_17, CITE.B2_PRO]),
    },
    {
      mark: "link",
      id: "shift-2-to-3",
      name: c("Shift to self-sacrifice dawn"),
      from: "phase-2-sacrifice",
      to: "phase-3-self-sacrifice",
      bend: "straight",
      arrow: "end",
      tint: "gold",
      weight: 1.85,
      label: c("Year 1248"),
      side: "below",
      size: 11.5,
      lens: ["all", "phases", "workings"],
      hypothesis: ["pattern-view", "sacrificial-cost", "iezu-dark"],
      locator: c("Crown of Shadows Ch. 36, 42"),
      note: c("Gerald Tarrant’s summit sacrifice against Calesta initiates a gentler planetary law that Patriarch Jaxom IV permanently seals in River Lethe."),
      refs: refs([CITE.B3_36, CITE.B3_42]),
    }
  );

  // ---------------------------------------------------------------------------
  // LAYER 5: SECTION III — NINE KEY WORKINGS & COSTS (5 upper + 4 lower)
  // ---------------------------------------------------------------------------
  spec.push(
    // Upper Working Row (5 cards: x=36, 309, 582, 855, 1128; w=240, h=52, gap=33)
    {
      mark: "card",
      id: "work-landing-blast",
      name: c("Landing module blast"),
      box: [36, 644, 240, 52],
      title: c("Landing module blast"),
      text: c("Year 1 Day 13 · Casca’s loss"),
      shape: "box",
      tint: "red",
      size: 11.5,
      lens: ["all", "workings"],
      hypothesis: ["pattern-view", "sacrificial-cost"],
      when: { hypothesis: "sacrificial-cost", weight: 2.0 },
      locator: c("Nightborn Ch. 17–18; When True Night Falls Prologue"),
      note: c("Chief botanist Ian Casca blows up the colony’s landing module, DNA vault, and Terran data as Earth’s symbolic heart, sparking Erna’s sacrifice law before Case shoots him."),
      refs: refs([CITE.NB_17, CITE.NB_18, CITE.B2_PRO]),
    },
    {
      mark: "card",
      id: "work-gate-blood",
      name: c("Southern gate blood-ward"),
      box: [309, 644, 240, 52],
      title: c("Southern gate blood-ward"),
      text: c("Year 1 Day 17 · Case’s artery"),
      shape: "box",
      tint: "blue",
      size: 11.5,
      lens: ["all", "workings"],
      hypothesis: ["pattern-view", "sacrificial-cost"],
      when: { hypothesis: "sacrificial-cost", weight: 2.0 },
      locator: c("Nightborn Ch. 19, 22–23"),
      note: c("After Angie Carmelo traces the first blood-charged gate sigil, Commander Leon Case opens his neck artery before 176 colonists, empowering palisade wards that halt night attacks."),
      refs: refs([CITE.NB_19, CITE.NB_22, CITE.NB_23]),
    },
    {
      mark: "card",
      id: "work-merentha-pact",
      name: c("Merentha sacrifice pact"),
      box: [582, 644, 240, 52],
      title: c("Merentha sacrifice pact"),
      text: c("~347 A.S. · 900-year compact"),
      shape: "box",
      tint: "violet",
      size: 11.5,
      lens: ["all", "workings", "seams"],
      hypothesis: ["pattern-view", "sacrificial-cost", "iezu-dark"],
      when: { hypothesis: ["sacrificial-cost", "iezu-dark"], weight: 2.0 },
      locator: c("Black Sun Rising Prologue, Ch. 2; Crown of Shadows Ch. 9"),
      note: c("Struck by heart failure at twenty-nine, Prophet Gerald Tarrant sacrifices wife Almea and children Tory and Alix to the Unnamed—while eleven-year-old Eric escapes."),
      refs: refs([CITE.B1_PRO, CITE.B1_02, CITE.B3_09]),
    },
    {
      mark: "card",
      id: "work-dominion-canopy",
      name: c("Dominion forest canopy"),
      box: [855, 644, 240, 52],
      title: c("Dominion forest canopy"),
      text: c("Year 613 · Amoril & fear-feeding"),
      shape: "box",
      tint: "violet",
      size: 11.5,
      lens: ["all", "workings", "seams"],
      hypothesis: ["pattern-view", "iezu-dark"],
      when: { hypothesis: "iezu-dark", weight: 2.0 },
      locator: c("Dominion (Year 613); Black Sun Rising Ch. 24"),
      note: c("Entering the Forbidden Forest, Tarrant restores wolf-trapped Amoril under lifelong oath, masters the earth-fae maelstrom, shifts to fear-feeding, and plans a light-blocking canopy."),
      refs: refs([CITE.DOM, CITE.B1_24]),
    },
    {
      mark: "card",
      id: "work-shoppe-block",
      name: c("Fae Shoppe block"),
      box: [1128, 644, 240, 52],
      title: c("Fae Shoppe block"),
      text: c("Oct 1246 · Senzei blocks Hunter"),
      shape: "box",
      tint: "gold",
      size: 11.5,
      lens: ["all", "workings"],
      hypothesis: ["pattern-view", "sacrificial-cost"],
      when: { hypothesis: "sacrificial-cost", weight: 2.0 },
      locator: c("Black Sun Rising Ch. 8, 10–11"),
      note: c("To hide hollowed Ciani from Jaggonath’s predators, non-adept clerk Senzei Reese detonates his beloved shop and livelihood, raising a sacrificial knot even Tarrant cannot pierce."),
      refs: refs([CITE.B1_08, CITE.B1_10, CITE.B1_11]),
    },

    // Upper Row Chronological Flow Links (33px clean horizontal gaps)
    { mark: "link", from: "work-landing-blast", to: "work-gate-blood", bend: "straight", arrow: "end", tint: "red", weight: 1.3, lens: ["all", "workings"], hypothesis: ["pattern-view", "sacrificial-cost"] },
    { mark: "link", from: "work-gate-blood", to: "work-merentha-pact", bend: "straight", arrow: "end", tint: "violet", weight: 1.3, lens: ["all", "workings"], hypothesis: ["pattern-view", "sacrificial-cost"] },
    { mark: "link", from: "work-merentha-pact", to: "work-dominion-canopy", bend: "straight", arrow: "end", tint: "violet", weight: 1.3, lens: ["all", "workings", "seams"], hypothesis: ["pattern-view", "iezu-dark"] },
    { mark: "link", from: "work-dominion-canopy", to: "work-shoppe-block", bend: "straight", arrow: "end", tint: "gold", weight: 1.3, lens: ["all", "workings"], hypothesis: ["pattern-view", "sacrificial-cost"] },

    // Lower Working Row (4 cards: x=36, 378, 720, 1062; w=304, h=52, gap=38)
    {
      mark: "card",
      id: "work-soft-tide",
      name: c("Soft-tide Prince binding"),
      box: [36, 752, 304, 52],
      title: c("Soft-tide Prince binding"),
      text: c("Late 1247 · Jenseny binds Iso Rashi"),
      shape: "round",
      tint: "teal",
      size: 11.5,
      lens: ["all", "workings", "seams"],
      hypothesis: ["pattern-view", "sacrificial-cost", "iezu-dark"],
      when: { hypothesis: ["sacrificial-cost", "iezu-dark"], weight: 2.0 },
      locator: c("When True Night Falls Ch. 47–48"),
      note: c("Tidal adept Jenseny Kierstaad exposes the Undying Prince’s fungal body hidden in a subterranean glass vat, binds his soul in a soft-tide cocoon, and dies serenely."),
      refs: refs([CITE.B2_47, CITE.B2_48]),
    },
    {
      mark: "card",
      id: "work-shaitan-binding",
      name: c("Mount Shaitan binding"),
      box: [378, 752, 304, 52],
      title: c("Mount Shaitan binding"),
      text: c("Year 1248 · Tarrant defeats Calesta"),
      shape: "box",
      tint: "gold",
      weight: 1.45,
      size: 11.5,
      lens: ["all", "workings", "seams"],
      hypothesis: ["pattern-view", "sacrificial-cost", "iezu-dark"],
      when: { hypothesis: ["sacrificial-cost", "iezu-dark"], weight: 2.2 },
      locator: c("Crown of Shadows Ch. 36, 38"),
      note: c("Above Shaitan’s sulfur clouds, Gerald Tarrant offers his immortal power and life in selfless sacrifice to bind Calesta, turning Erna’s planetary law toward altruism."),
      refs: refs([CITE.B3_36, CITE.B3_38]),
    },
    {
      mark: "card",
      id: "work-lethe-seal",
      name: c("River Lethe arterial seal"),
      box: [720, 752, 304, 52],
      title: c("River Lethe arterial seal"),
      text: c("Year 1248 · Patriarch Jaxom’s offering"),
      shape: "round",
      tint: "teal",
      weight: 1.45,
      size: 11.5,
      lens: ["all", "workings"],
      hypothesis: ["pattern-view", "sacrificial-cost"],
      when: { hypothesis: "sacrificial-cost", weight: 2.2 },
      locator: c("Crown of Shadows Ch. 42"),
      note: c("Disguising a deep forearm cut as a symbolic palm offering, seventy-two-year-old Patriarch Jaxom IV dies in Damien’s arms in River Lethe, echoing Leon Case to lock Phase III."),
      refs: refs([CITE.B3_42, CITE.NB_22]),
    },
    {
      mark: "card",
      id: "work-identity-loophole",
      name: c("Identity-suicide loophole"),
      box: [1062, 752, 304, 52],
      title: c("Identity-suicide loophole"),
      text: c("Year 1248 · Black Ridge ash-flick"),
      shape: "box",
      line: "dashed",
      tint: "rose",
      size: 11.5,
      lens: ["all", "workings", "seams"],
      hypothesis: ["pattern-view", "iezu-dark"],
      when: { hypothesis: "iezu-dark", line: "solid", weight: 2.0 },
      locator: c("Crown of Shadows Ch. 45"),
      note: c("At Black Ridge Pass, an ancient-eyed stranger outlines surviving the new law by forfeiting name and legend forever—then twice flicks Forest ash with Tarrant’s dead reflex."),
      refs: refs([CITE.B3_45]),
    },

    // Lower Row Chronological Flow Links (38px clean horizontal gaps)
    { mark: "link", from: "work-soft-tide", to: "work-shaitan-binding", bend: "straight", arrow: "end", tint: "gold", weight: 1.35, lens: ["all", "workings", "seams"], hypothesis: ["pattern-view", "sacrificial-cost", "iezu-dark"] },
    { mark: "link", from: "work-shaitan-binding", to: "work-lethe-seal", bend: "straight", arrow: "end", tint: "teal", weight: 1.35, lens: ["all", "workings"], hypothesis: ["pattern-view", "sacrificial-cost"] },
    { mark: "link", from: "work-lethe-seal", to: "work-identity-loophole", bend: "straight", arrow: "end", tint: "rose", line: "dashed", weight: 1.35, lens: ["all", "workings", "seams"], hypothesis: ["pattern-view", "iezu-dark"] }
  );

  // ---------------------------------------------------------------------------
  // LAYER 6: SECTION IV — TWO OPEN SEAMS ACROSS THE FIVE VOLUMES (y=854..922)
  // ---------------------------------------------------------------------------
  spec.push(
    {
      mark: "card",
      id: "seam-census",
      name: c("Colony count and distance"),
      box: [112, 854, 570, 66],
      title: c("Colony count, distance & vessel name"),
      text: c("3,000+ vs. 184 colonists · 40,000 vs. 20,000 light-years to Earth\nLoki renamed Casca · Rozca’s return ship: God’s Mercy vs. God’s Glory"),
      shape: "page",
      align: "left",
      tint: "green",
      weight: 1.35,
      size: 12,
      lens: ["all", "seams"],
      hypothesis: ["pattern-view"],
      locator: c("When True Night Falls Prologue; Nightborn Ch. 1–5; Crown of Shadows Ch. 1, 42"),
      note: c("Older volumes cite 4,000 sleepers and 3,000+ survivors, while Nightborn specifies 200 sleepers (184 waking); Earth stands 40,000 or 20,000 light-years away, and Rozca’s return ship shifts names."),
      refs: refs([CITE.B2_PRO, CITE.NB_01, CITE.NB_02, CITE.NB_05, CITE.B3_01, CITE.B3_42]),
    },
    {
      mark: "card",
      id: "seam-iezu-origin",
      name: c("Alien Mother and open heirs"),
      box: [780, 854, 586, 66],
      title: c("Alien Mother, Riven Forrest & Stranger"),
      text: c("Stranded living starship nesting on Mount Shaitan · Iezu non-murder law\nRiven Forrest toasts portrait as ‘Dad’ · Black Ridge stranger stays unnamed"),
      shape: "page",
      align: "left",
      tint: "rose",
      weight: 1.35,
      size: 12,
      lens: ["all", "seams"],
      hypothesis: ["pattern-view", "iezu-dark"],
      when: { hypothesis: "iezu-dark", weight: 2.1 },
      locator: c("Crown of Shadows Ch. 38, 43–45; Black Sun Rising Epilogue"),
      note: c("Shaitan’s Mother is a stranded living starship breeding hybrid Iezu under a non-murder law; Riven Forrest toasts the Hunter’s portrait as ‘Dad’, while the Pass stranger stays unnamed."),
      refs: refs([CITE.B1_EPI, CITE.B3_38, CITE.B3_43, CITE.B3_44, CITE.B3_45]),
    }
  );

  // ---------------------------------------------------------------------------
  // LAYER 7: CONDITIONAL HYPOTHESIS LINKS (appear ONLY when View is switched)
  // Cleanly routed through open margin/gutter channels with zero card piercings!
  // ---------------------------------------------------------------------------
  spec.push(
    // Sacrificial Cost view: Case (Year 1) <-> Jaxom IV (Year 1248) arterial echo via open aisle y=701
    {
      mark: "link",
      id: "link-cost-arterial-echo",
      name: c("Arterial echo · Case to Jaxom"),
      from: "work-gate-blood",
      to: "work-lethe-seal",
      via: [[429, 701], [872, 701]],
      bend: "elbow",
      arrow: "both",
      tint: "red",
      line: "dashed",
      weight: 1.9,
      when: { hypothesis: "sacrificial-cost", show: "only" },
      lens: ["all", "workings"],
      hypothesis: ["sacrificial-cost"],
      locator: c("Nightborn Ch. 22; Crown of Shadows Ch. 42"),
      note: c("Across 1,248 years, Patriarch Jaxom IV’s hidden forearm cut in River Lethe directly mirrors Commander Leon Case’s arterial self-sacrifice at the Southern Gate."),
      refs: refs([CITE.NB_22, CITE.B3_42]),
    },
    // Sacrificial Cost view: Phase II -> Landing Module Blast via left margin x=26
    {
      mark: "link",
      id: "link-cost-phase2-blast",
      name: c("Sacrifice law to landing blast"),
      from: "phase-2-sacrifice",
      to: "work-landing-blast",
      via: [[510, 568], [156, 568]],
      bend: "elbow",
      arrow: "end",
      tint: "red",
      line: "dashed",
      weight: 1.8,
      when: { hypothesis: "sacrificial-cost", show: "only" },
      lens: ["all", "phases", "workings"],
      hypothesis: ["sacrificial-cost"],
      locator: c("Nightborn Ch. 17"),
      note: c("Destroying the colony’s irreplaceable Terran archive establishes the emotional-loss exchange rate governing every subsequent Phase II working."),
      refs: refs([CITE.NB_17]),
    },
    // Sacrificial Cost view: Phase III -> Shaitan Binding via open aisle y=566 -> centered gap x=565.5
    {
      mark: "link",
      id: "link-cost-phase3-shaitan",
      name: c("Dawn law to Shaitan summit"),
      from: "phase-3-self-sacrifice",
      to: "work-shaitan-binding",
      via: [[1020, 566], [565.5, 566]],
      bend: "elbow",
      arrow: "end",
      tint: "gold",
      line: "dashed",
      weight: 1.8,
      when: { hypothesis: "sacrificial-cost", show: "only" },
      lens: ["all", "phases", "workings"],
      hypothesis: ["sacrificial-cost"],
      locator: c("Crown of Shadows Ch. 36, 38"),
      note: c("Tarrant’s voluntary offering of immortality on Shaitan’s slope reverses Phase II’s predation into self-sacrifice."),
      refs: refs([CITE.B3_36, CITE.B3_38]),
    },
    // Iezu & Dark Fae view: Dark Fae -> Merentha Pact via open right corridor x=1374 -> y=568
    {
      mark: "link",
      id: "link-iezu-dark-pact",
      name: c("Dark fae to Merentha compact"),
      from: "fae-dark",
      to: "work-merentha-pact",
      via: [[1372, 328], [1372, 568], [702, 568]],
      bend: "elbow",
      arrow: "end",
      tint: "violet",
      line: "dashed",
      weight: 1.85,
      when: { hypothesis: "iezu-dark", show: "only" },
      lens: ["all", "currents", "seams"],
      hypothesis: ["iezu-dark"],
      locator: c("Black Sun Rising Prologue; When True Night Falls Epilogue"),
      note: c("Nocturnal dark fae and the Unnamed anchor Gerald Tarrant’s nine-century covenant, distinct from the alien Iezu brood."),
      refs: refs([CITE.B1_PRO, CITE.B2_EPI]),
    },
    // Iezu & Dark Fae view: Shaitan Binding -> Alien Mother Seam via open corridor y=814
    {
      mark: "link",
      id: "link-iezu-shaitan-mother",
      name: c("Shaitan summit to alien Mother"),
      from: "work-shaitan-binding",
      to: "seam-iezu-origin",
      via: [[530, 814], [1073, 814]],
      bend: "elbow",
      arrow: "both",
      tint: "rose",
      line: "dashed",
      weight: 1.9,
      when: { hypothesis: "iezu-dark", show: "only" },
      lens: ["all", "workings", "seams"],
      hypothesis: ["iezu-dark"],
      locator: c("Crown of Shadows Ch. 38, 44–45"),
      note: c("After Tarrant binds Calesta, Shaitan’s living starship-mother claims a replacement seed from his restarted mortal body—deepening the open mystery of Riven Forrest."),
      refs: refs([CITE.B3_38, CITE.B3_44]),
    },
    // Iezu & Dark Fae view: Identity Loophole -> Alien Mother & Stranger Seam via open vertical aisle x=1214
    {
      mark: "link",
      id: "link-iezu-loophole-stranger",
      name: c("Loophole to Black Ridge Stranger"),
      from: "work-identity-loophole",
      to: "seam-iezu-origin",
      via: [[1214, 814], [1214, 846]],
      bend: "elbow",
      arrow: "end",
      tint: "rose",
      line: "dashed",
      weight: 1.85,
      when: { hypothesis: "iezu-dark", show: "only" },
      lens: ["all", "workings", "seams"],
      hypothesis: ["iezu-dark"],
      locator: c("Crown of Shadows Ch. 45"),
      note: c("The stranger’s identity-suicide theory and twice-failed ash-flick keep Tarrant’s survival strongly suggested yet never flatly confirmed."),
      refs: refs([CITE.B3_45]),
    }
  );

  // ---------------------------------------------------------------------------
  // LAYER 8: MASTHEAD KEY, ROMAN-NUMERAL SECTION HEADINGS & CAPTIONS
  // ---------------------------------------------------------------------------
  spec.push(
    // Masthead Center: Board Key
    {
      mark: "text",
      at: [446, 42],
      text: c("Board key · currents & signals"),
      style: "heading",
      anchor: "start",
      tint: "gold",
      size: 11.5,
    },
    {
      mark: "key",
      at: [446, 61],
      columns: 2,
      width: 214,
      size: 11.5,
      items: [
        { text: c("Solar fae / dawn"), tint: "gold" },
        { text: c("Earth fae / bio-web"), tint: "blue" },
        { text: c("Tidal fae / moons"), tint: "teal" },
        { text: c("Dark fae / Unnamed"), tint: "violet" },
        { text: c("Sacrificial working"), tint: "red" },
        { text: c("Open text seam"), tint: "green" },
        { text: c("Pattern shift"), line: "solid", arrow: true, tint: "gold" },
        { text: c("Iezu / hidden tie"), line: "dashed", arrow: true, tint: "rose" },
      ],
    },

    // Masthead Right: Interactive Views Heading & Caption
    {
      mark: "text",
      at: [902, 42],
      text: c("Three lenses in View"),
      style: "heading",
      anchor: "start",
      tint: "violet",
      size: 11.5,
    },
    {
      mark: "text",
      at: [1135, 145],
      text: c("Switch View to trace sacrificial echoes & Iezu ties"),
      style: "caption",
      anchor: "middle",
      tint: "violet",
      size: 11.5,
    },

    // Section I Heading
    {
      mark: "text",
      at: [700, 180],
      text: c("I · Four planetary fae currents"),
      style: "heading",
      anchor: "middle",
      tint: "gold",
      size: 12,
    },

    // Section II Heading
    {
      mark: "text",
      at: [700, 386],
      text: c("II · Three pattern phases (Year 1–1248)"),
      style: "heading",
      anchor: "middle",
      tint: "red",
      size: 12,
    },

    // Section III Heading
    {
      mark: "text",
      at: [700, 585],
      text: c("III · Key workings & sacrificial costs"),
      style: "heading",
      anchor: "middle",
      tint: "red",
      size: 12,
    },

    // Section IV Heading
    {
      mark: "text",
      at: [700, 832],
      text: c("IV · Open seams across five volumes"),
      style: "heading",
      anchor: "middle",
      tint: "green",
      size: 12,
    }
  );

  return spec;
}

// =============================================================================
// CURATED PER-VOLUME BOOKS (book-01.json..book-05.json in EXPECTED_BOOKS order)
// =============================================================================

function buildBooks(spec) {
  const c = (s) => curly(s);
  const cardById = new Map(spec.filter((m) => m.id && m.name).map((m) => [m.id, m.name]));
  const validEvents = new Set(IDS.events);

  const makeVolume = (title, limits, rawRoutes) => {
    const bSrc = sourceTable();
    const routes = rawRoutes.map((r) => {
      const visits = r.visits.map((v) => {
        const place = cardById.get(v.cardId);
        if (!place) throw new Error(`Unknown phase cardId in route ${r.name}: ${v.cardId}`);
        const links = (v.links || []).map((lk) => {
          const m = /^#coldfire-timeline\?event=([a-z0-9-]+)$/.exec(lk.hash);
          if (!m || !validEvents.has(m[1])) {
            throw new Error(`Invalid timeline deep link in ${v.id}: ${lk.hash}`);
          }
          return { label: c(lk.label), hash: lk.hash };
        });
        return {
          id: v.id,
          place,
          label: c(v.label),
          locator: c(v.locator),
          note: c(v.note),
          refs: bSrc.refs(v.cites),
          ...(links.length ? { links } : {}),
        };
      });
      return {
        name: c(r.name),
        ...(r.major ? { major: true } : {}),
        ...(r.tint ? { tint: r.tint } : {}),
        time: c(r.time),
        note: c(r.note),
        refs: bSrc.refs(r.cites),
        stops: visits.map((v) => v.place),
        visits,
      };
    });
    return {
      title,
      unit: "book",
      series: TITLE,
      limits: c(limits),
      sources: bSrc.list,
      routes,
    };
  };

  // Book 1: Nightborn: Coldfire Rising (Year 0–2 A.S.)
  const book01 = makeVolume(
    EXPECTED_BOOKS[0],
    "Covers Erna’s Year 1 landing anomalies, True Night tides, Ian Casca’s landing-module detonation, Angie Carmelo’s blood sigils, and Leon Case’s gate offering in Nightborn: Coldfire Rising (DAW Books, 2023).",
    [
      {
        name: "Colony Landing to the Sacrifice Law",
        major: true,
        tint: "#9a2d22",
        time: "Year 0–1 A.S.",
        note: "Traces the first twenty days on Erna from the ninety-year orbital stall and unguarded nightmares through Ian Casca’s blast and Leon Case’s gate blood.",
        cites: [CITE.NB_01, CITE.NB_02, CITE.NB_05, CITE.NB_08, CITE.NB_10, CITE.NB_11, CITE.NB_17, CITE.NB_22],
        visits: [
          {
            id: "nb-law/census",
            cardId: "seam-census",
            label: "Stasis losses and twenty-thousand light-years",
            locator: "Nightborn Ch. 1–2, 5",
            note: "After rejecting Halos III and stalling ninety years in orbit, the seedship wakes 184 of 200 sleepers—differing sharply from the trilogy’s 3,000-colonist legend.",
            cites: [CITE.NB_01, CITE.NB_02, CITE.NB_05],
            links: [{ label: "Timeline · Halos III rejected", hash: "#coldfire-timeline?event=cf-halos" }],
          },
          {
            id: "nb-law/responsive",
            cardId: "phase-1-responsive",
            label: "Nightmares and failing camp electronics",
            locator: "Nightborn Ch. 4, 10–11",
            note: "Unguarded human grief materializes Tia’s forest beast and false Julian in Commander Case’s pod while anxiety degrades solar batteries and handsets.",
            cites: [CITE.NB_04, CITE.NB_10, CITE.NB_11],
            links: [{ label: "Timeline · Erna landing", hash: "#coldfire-timeline?event=cf-landing" }],
          },
          {
            id: "nb-law/moons",
            cardId: "fae-tidal",
            label: "Naming Domina, Prima and Loki",
            locator: "Nightborn Ch. 5",
            note: "At Speaker’s Rock colonists vote names for the three moons—Domina, Prima, and retrograde Loki, whose later name honors Ian Casca.",
            cites: [CITE.NB_05],
            links: [{ label: "Timeline · fae named", hash: "#coldfire-timeline?event=cf-fae-named" }],
          },
          {
            id: "nb-law/true-night",
            cardId: "fae-dark",
            label: "Violet tendrils rise beneath dark skies",
            locator: "Nightborn Ch. 8",
            note: "During Day Five’s four-minute True Night, hungry violet serpents creep toward Casca at the boundary fence until Domina’s rim drives them underground.",
            cites: [CITE.NB_08],
            links: [{ label: "Timeline · first True Night", hash: "#coldfire-timeline?event=cf-true-night" }],
          },
          {
            id: "nb-law/blast",
            cardId: "work-landing-blast",
            label: "Casca sacrifices the landing module",
            locator: "Nightborn Ch. 17–18",
            note: "Chanting before the second True Night, Ian Casca blows up Earth’s laboratories, database, and DNA archive before Case shoots him dead.",
            cites: [CITE.NB_17, CITE.NB_18],
            links: [{ label: "Timeline · Casca’s sacrifice", hash: "#coldfire-timeline?event=cf-casca-sacrifice" }],
          },
          {
            id: "nb-law/gate",
            cardId: "work-gate-blood",
            label: "Case opens his artery at the gate",
            locator: "Nightborn Ch. 22–23",
            note: "Summoning all 176 survivors beside the south ward, Leo drives a concealed spearhead into his neck so collective grief empowers the palisade.",
            cites: [CITE.NB_22, CITE.NB_23],
            links: [{ label: "Timeline · Case’s gate offering", hash: "#coldfire-timeline?event=cf-leo-sacrifice" }],
          },
        ],
      },
      {
        name: "Angie’s Wards & Erna’s Bio-Web",
        tint: "#235480",
        time: "Year 1–2 A.S.",
        note: "Follows Dr. Angela Carmelo’s applied symbology from initial blue earth-fae sparks to the colony’s first blood-painted talisman and Year 2 election.",
        cites: [CITE.NB_08, CITE.NB_16, CITE.NB_19, CITE.NB_23, CITE.NB_EPI],
        visits: [
          {
            id: "nb-ward/earth-web",
            cardId: "fae-earth",
            label: "Scooping the intangible blue tide",
            locator: "Nightborn Ch. 8, 16",
            note: "Earthquakes and luminous blue filaments sweeping through the grass reveal a living planetary web that Angie tries to focus with printed cardinal plaques.",
            cites: [CITE.NB_08, CITE.NB_16],
          },
          {
            id: "nb-ward/hand-blood",
            cardId: "work-gate-blood",
            label: "Tracing the south plaque in blood",
            locator: "Nightborn Ch. 19",
            note: "Dropping the Submission glyph from Ian’s mandala unlocks Angie’s Sight; slicing her left hand charges the south gate ward with steady blue fire.",
            cites: [CITE.NB_19],
            links: [{ label: "Timeline · Angie’s blood-ward", hash: "#coldfire-timeline?event=cf-angie-ward" }],
          },
          {
            id: "nb-ward/settled",
            cardId: "phase-2-sacrifice",
            label: "Quiet palisade and proto-rakh watcher",
            locator: "Nightborn Ch. 23, Epilogue (Year 2)",
            note: "Blood-anchored wards halt camp nightmares long enough for Sky’s Year 2 election while Pravida tracks the first curious native watcher at forest edge.",
            cites: [CITE.NB_23, CITE.NB_EPI],
            links: [{ label: "Timeline · proto-rakh watcher", hash: "#coldfire-timeline?event=cf-proto-rakh" }],
          },
        ],
      },
    ],
  );

  // Book 2: Dominion (Year 613 A.S.)
  const book02 = makeVolume(
    EXPECTED_BOOKS[1],
    "Covers Gerald Tarrant’s Year 613 entry into the Forbidden Forest, Amoril’s restoration from wolf flesh, and Faith’s encounter in Dominion (in Nightborn: Coldfire Rising, DAW Books, 2023).",
    [
      {
        name: "The Hunter’s Forest Dominion",
        major: true,
        tint: "#623878",
        time: "Year 613 A.S.",
        note: "Shows how Gerald Tarrant binds Amoril, rides out the Forest’s raw earth-fae storm, shifts from bloodthirst to fear-feeding, and challenges the Church.",
        cites: [CITE.DOM, CITE.B1_PRO],
        visits: [
          {
            id: "dom-for/pact",
            cardId: "work-merentha-pact",
            label: "Three centuries after Merentha’s altar",
            locator: "Dominion (Year 613); Black Sun Rising Prologue",
            note: "Still dependent on compelled farmhouse tankards of human blood, the exiled Prophet crosses Serpent Straits seeking stronger prey inside the Forbidden Forest.",
            cites: [CITE.DOM, CITE.B1_PRO],
            links: [{ label: "Timeline · Merentha sacrifice", hash: "#coldfire-timeline?event=cf-merentha-sacrifice" }],
          },
          {
            id: "dom-for/earth",
            cardId: "fae-earth",
            label: "Aurora-bright surges and Amoril’s blade",
            locator: "Dominion (Year 613)",
            note: "Tarrant channels earth-fae stored in his coldfire sword to twist a dying mutant white wolf back into pale sorcerer Amoril under lifelong oath.",
            cites: [CITE.DOM],
            links: [{ label: "Timeline · Amoril bound", hash: "#coldfire-timeline?event=cf-dominion-amoril" }],
          },
          {
            id: "dom-for/dark",
            cardId: "fae-dark",
            label: "Taming the Forest’s reactive maelstrom",
            locator: "Dominion (Year 613)",
            note: "Drawn by wounded knight Faith’s bright terror, Tarrant raises a reflexive barrier that snaps the Forest’s howling dark currents under his will.",
            cites: [CITE.DOM],
            links: [{ label: "Timeline · Faith spared", hash: "#coldfire-timeline?event=cf-dominion-faith" }],
          },
          {
            id: "dom-for/canopy",
            cardId: "work-dominion-canopy",
            label: "Twilight canopy and a coming war",
            locator: "Dominion (Year 613)",
            note: "Shedding crude bloodlust for pure fear-feeding, the Hunter resolves to weave a perpetual twilight canopy and sends Faith south to summon a Church crusade.",
            cites: [CITE.DOM],
          },
        ],
      },
    ],
  );

  // Book 3: Black Sun Rising (~347 A.S. & Oct 1246–Mar 1247 A.S.)
  const book03 = makeVolume(
    EXPECTED_BOOKS[2],
    "Covers Merentha’s compact, Senzei Reese’s sacrificial shop blast, Church Fire tactics, tectonic earth-fae exhaustion, and Calesta’s unmasking in Black Sun Rising (DAW Books, 1991).",
    [
      {
        name: "Sacrificial Shields & Solar Fire",
        major: true,
        tint: "#874009",
        time: "~347 & 1246–1247 A.S.",
        note: "Follows how proportional loss, bottled daylight Fire, and fault-line currents govern the quest from Jaggonath’s ruins to the Citadel of Lema.",
        cites: [CITE.B1_PRO, CITE.B1_08, CITE.B1_10, CITE.B1_11, CITE.B1_22, CITE.B1_30, CITE.B1_45],
        visits: [
          {
            id: "bsr-fire/merentha",
            cardId: "work-merentha-pact",
            label: "Almea summoned to the subterranean slab",
            locator: "Black Sun Rising Prologue",
            note: "Condemned by Church doctrine and facing fatal heart failure, Merentha’s Neocount trades his wife and younger children to seal a nine-century pact.",
            cites: [CITE.B1_PRO],
            links: [{ label: "Timeline · Merentha pact", hash: "#coldfire-timeline?event=cf-merentha-sacrifice" }],
          },
          {
            id: "bsr-fire/shoppe",
            cardId: "work-shoppe-block",
            label: "Senzei detonates the Fae Shoppe",
            locator: "Black Sun Rising Ch. 8, 10–11",
            note: "Without adept Sight, clerk Senzei Reese destroys his beloved shop to shelter hollowed Ciani, forging a boiled-down barrier the Hunter cannot breach.",
            cites: [CITE.B1_08, CITE.B1_10, CITE.B1_11],
            links: [{ label: "Timeline · Fae Shoppe blast", hash: "#coldfire-timeline?event=cf-bsr-shoppe" }],
          },
          {
            id: "bsr-fire/solar",
            cardId: "fae-solar",
            label: "Fire-tipped bolts and Lema’s sunlit crater",
            locator: "Black Sun Rising Ch. 22, 45",
            note: "Damien drips Church Fire into crossbow shafts aboard the Mordreth ferry, and Tarrant blasts Lema’s roof open so morning sun destroys pursuing demons.",
            cites: [CITE.B1_22, CITE.B1_45],
            links: [{ label: "Timeline · Hunter’s Keep", hash: "#coldfire-timeline?event=cf-bsr-forest-keep" }],
          },
          {
            id: "bsr-fire/earth",
            cardId: "fae-earth",
            label: "Drained rakhland web and triple fault",
            locator: "Black Sun Rising Ch. 30, 34",
            note: "Unrolling an ancient landing survey along the Achron canyon, Tarrant traces Lema’s drained earth-fae directly to a citadel built over three colliding plates.",
            cites: [CITE.B1_30, CITE.B1_34],
            links: [{ label: "Timeline · Achron camp", hash: "#coldfire-timeline?event=cf-bsr-achron-camp" }],
          },
          {
            id: "bsr-fire/law",
            cardId: "phase-2-sacrifice",
            label: "Calesta unmasked after Lema’s collapse",
            locator: "Black Sun Rising Ch. 45, Epilogue",
            note: "When Lema’s quake-wards shatter and the Keeper dies, the Hunter wakes in dark-fae sleep to confront Calesta—a demon gaming Erna’s sacrifice law.",
            cites: [CITE.B1_45, CITE.B1_EPI],
            links: [{ label: "Timeline · Citadel of Lema falls", hash: "#coldfire-timeline?event=cf-bsr-lema-fall" }],
          },
        ],
      },
      {
        name: "Dark Fae & Rakhland Tides",
        tint: "#1b5f5c",
        time: "Oct 1246–Mar 1247 A.S.",
        note: "Tracks Jaggonath’s three-minute True Night, Morgot’s tidal ambush, the Forest’s permanent shade, and Tarrant’s oath before sailing east.",
        cites: [CITE.B1_01, CITE.B1_08, CITE.B1_21, CITE.B1_24, CITE.B1_34, CITE.B1_EPI],
        visits: [
          {
            id: "bsr-dark/jaggonath",
            cardId: "fae-dark",
            label: "Three minutes of True Night in town",
            locator: "Black Sun Rising Ch. 1, 8",
            note: "Damien wakes at 3:05 a.m. as Casca sets behind eastern hills, watching violent violet currents prowl Jaggonath’s streets minutes before the shop blast.",
            cites: [CITE.B1_01, CITE.B1_08],
            links: [{ label: "Timeline · Damien in Jaggonath", hash: "#coldfire-timeline?event=cf-bsr-jaggonath" }],
          },
          {
            id: "bsr-dark/morgot",
            cardId: "fae-tidal",
            label: "Rainbow tidal web on Morgot’s ridge",
            locator: "Black Sun Rising Ch. 21, 34",
            note: "A wrapped plainswoman unleashes raw tidal sorcery during Morgot’s ambush—a chaotic surge no human adept controls—leaving Tarrant’s bloodlust briefly unbound.",
            cites: [CITE.B1_21, CITE.B1_34],
            links: [{ label: "Timeline · Senzei falls", hash: "#coldfire-timeline?event=cf-senzei" }],
          },
          {
            id: "bsr-dark/forest",
            cardId: "work-dominion-canopy",
            label: "Daylight blocked beneath tangled branches",
            locator: "Black Sun Rising Ch. 24",
            note: "Riding beneath interlocked boughs, Damien realizes blocked sun keeps dark fae awake continuously so the Hunter never had to halt for noon.",
            cites: [CITE.B1_24],
          },
          {
            id: "bsr-dark/vow",
            cardId: "seam-iezu-origin",
            label: "Calesta’s bait and Tarrant’s kept oath",
            locator: "Black Sun Rising Epilogue",
            note: "Testing Tarrant with a bound woman he once vowed never to harm, faceted demon Calesta reveals a cunning far removed from mindless night horrors.",
            cites: [CITE.B1_EPI],
            links: [{ label: "Timeline · Golden Glory sails", hash: "#coldfire-timeline?event=cf-bsr-faraday-sail" }],
          },
        ],
      },
    ],
  );

  // Book 4: When True Night Falls (Year 1 Prologue & Mar–late 1247 A.S.)
  const book04 = makeVolume(
    EXPECTED_BOOKS[3],
    "Covers the colony census contrast, Novatlantis’s deep-ocean fae void, Jenseny Kierstaad’s soft-tide binding of Iso Rashi, and Tarrant’s broken compact in When True Night Falls (DAW Books, 1993).",
    [
      {
        name: "Ocean Dead-Zone to Soft-Tide Binding",
        major: true,
        tint: "#1b5f5c",
        time: "Year 1 & 1247 A.S.",
        note: "Follows five midmonths across earth-fae-empty ocean to Mercia, Jenseny’s tidal defeat of the Undying Prince, and the Unnamed’s reckoning.",
        cites: [CITE.B2_PRO, CITE.B2_01, CITE.B2_02, CITE.B2_13, CITE.B2_47, CITE.B2_48, CITE.B2_49, CITE.B2_EPI],
        visits: [
          {
            id: "wtnf-tide/prologue",
            cardId: "seam-census",
            label: "Four thousand sleepers in early memory",
            locator: "When True Night Falls Prologue",
            note: "Recalling Case’s trench ambush of Ian Casca, the prologue cites four thousand colonists forty thousand light-years from Earth—an enduring cross-book seam.",
            cites: [CITE.B2_PRO],
            links: [{ label: "Timeline · Casca’s sacrifice", hash: "#coldfire-timeline?event=cf-casca-sacrifice" }],
          },
          {
            id: "wtnf-tide/ocean",
            cardId: "fae-earth",
            label: "Farseers die over deep Novatlantis water",
            locator: "When True Night Falls Ch. 1–2",
            note: "Five midmonths from Faraday aboard Golden Glory, deep ocean extinguishes earth-fae—forcing Tarrant to drain his coldfire sword and navigate by Old Science glass.",
            cites: [CITE.B2_01, CITE.B2_02],
            links: [{ label: "Timeline · Mercia arrival", hash: "#coldfire-timeline?event=cf-wtnf-mercia" }],
          },
          {
            id: "wtnf-tide/jenseny",
            cardId: "fae-tidal",
            label: "Jenseny’s roaring light and tidal Sight",
            locator: "When True Night Falls Ch. 13, 22",
            note: "Rescued from Terata Island after her father’s murder, Jenseny Kierstaad bears rare untrained synesthesia that perceives soft-tide currents other adepts miss.",
            cites: [CITE.B2_13, CITE.B2_22],
            links: [{ label: "Timeline · Terata Island", hash: "#coldfire-timeline?event=cf-wtnf-terata" }],
          },
          {
            id: "wtnf-tide/binding",
            cardId: "work-soft-tide",
            label: "Tidal cocoon traps the Undying Prince",
            locator: "When True Night Falls Ch. 47–48",
            note: "After Hesseth falls in the Wasting, Jenseny traps body-hopping Iso Rashi in a luminous tidal web, exposes his buried fungal vat, and ends his reign.",
            cites: [CITE.B2_47, CITE.B2_48],
            links: [
              { label: "Timeline · Hesseth dies", hash: "#coldfire-timeline?event=cf-hesseth" },
              { label: "Timeline · Undying Prince bound", hash: "#coldfire-timeline?event=cf-wtnf-prince-bound" },
            ],
          },
          {
            id: "wtnf-tide/compact",
            cardId: "fae-dark",
            label: "Tarrant breaks his pact; Unnamed wakes",
            locator: "When True Night Falls Ch. 49, Epilogue",
            note: "Shattering Patriarch Toshida’s pogroms through shared Divining voids Tarrant’s nine-century compact, drawing the Unnamed’s cold gaze while mocking Calesta’s pride.",
            cites: [CITE.B2_49, CITE.B2_EPI],
            links: [{ label: "Timeline · compact broken", hash: "#coldfire-timeline?event=cf-wtnf-toshida-compact" }],
          },
        ],
      },
    ],
  );

  // Book 5: Crown of Shadows (1248 A.S.)
  const book05 = makeVolume(
    EXPECTED_BOOKS[4],
    "Covers Tarrant’s self-sacrifice on Mount Shaitan, the alien starship-mother, Patriarch Jaxom IV’s River Lethe seal, Riven Forrest, and Black Ridge’s dawn in Crown of Shadows (DAW Books, 1995).",
    [
      {
        name: "Mount Shaitan, River Lethe & Dawn",
        major: true,
        tint: "#6a4e08",
        time: "Year 1248 A.S.",
        note: "Traces the closing shift from Phase II predation to Phase III self-sacrifice across Mount Shaitan’s sulfur summit, River Lethe, and Black Ridge Pass.",
        cites: [CITE.B3_25, CITE.B3_36, CITE.B3_38, CITE.B3_42, CITE.B3_45],
        visits: [
          {
            id: "cos-dawn/scrapbook",
            cardId: "phase-2-sacrifice",
            label: "Senzei’s scrapbook points to altruism",
            locator: "Crown of Shadows Ch. 25",
            note: "Unearthing Senzei’s attic notes during his final reprieve from Hell, Tarrant verifies that fatal altruistic surges outlive their casters—identifying sadism’s counter-law.",
            cites: [CITE.B3_25],
            links: [{ label: "Timeline · Tarrant’s Hell", hash: "#coldfire-timeline?event=cf-cos-tarrant-hell" }],
          },
          {
            id: "cos-dawn/shaitan",
            cardId: "work-shaitan-binding",
            label: "Self-sacrifice binds Calesta on Shaitan",
            locator: "Crown of Shadows Ch. 36, 38",
            note: "Above volcanic clouds, Gerald Tarrant offers his immortal life freely to trap Calesta, extinguishing ordinary sorcery while Damien heals his mortal heart.",
            cites: [CITE.B3_36, CITE.B3_38],
            links: [{ label: "Timeline · Mount Shaitan summit", hash: "#coldfire-timeline?event=cf-mount-shaitan" }],
          },
          {
            id: "cos-dawn/lethe",
            cardId: "work-lethe-seal",
            label: "Patriarch Jaxom IV seals River Lethe",
            locator: "Crown of Shadows Ch. 42",
            note: "Concealing a deep forearm cut beneath a symbolic palm slice, the dying Patriarch locks Phase III into Erna’s rivers with Damien steadying his shoulders.",
            cites: [CITE.B3_42],
            links: [{ label: "Timeline · River Lethe seal", hash: "#coldfire-timeline?event=cf-cos-lethe-seal" }],
          },
          {
            id: "cos-dawn/phase3",
            cardId: "phase-3-self-sacrifice",
            label: "Forest flames and returning gunpowder",
            locator: "Crown of Shadows Ch. 45",
            note: "Two weeks of perimeter wildfire shrink the Forbidden Forest beneath ash thunderheads as reliable pistols, inns, and quiet skies replace casual spells.",
            cites: [CITE.B3_45],
            links: [{ label: "Timeline · Black Ridge dawn", hash: "#coldfire-timeline?event=cf-cos-black-ridge-dawn" }],
          },
          {
            id: "cos-dawn/loophole",
            cardId: "work-identity-loophole",
            label: "Twice-failed ash flick without a name",
            locator: "Crown of Shadows Ch. 45",
            note: "An olive-skinned marksman explains surviving Phase III by killing one’s former legend completely, then twice flicks ash off silk with Tarrant’s old reflex.",
            cites: [CITE.B3_45],
          },
        ],
      },
      {
        name: "Alien Mother & Open Heirs",
        tint: "#8e3156",
        time: "Year 1248 A.S.",
        note: "Follows mortal Tarrant under harmless sunlight, the stranded living starship on Shaitan, Riven Forrest’s quiet toast, and Rozca’s dual ship names.",
        cites: [CITE.B3_01, CITE.B3_38, CITE.B3_43, CITE.B3_44, CITE.B3_45],
        visits: [
          {
            id: "cos-heir/sunlight",
            cardId: "fae-solar",
            label: "Direct morning sunlight spares mortal Tarrant",
            locator: "Crown of Shadows Ch. 38",
            note: "Descending Shaitan’s cooled lava dome after the binding, Damien watches bare daylight warm Tarrant’s flushed face harmlessly for the first time in nine centuries.",
            cites: [CITE.B3_38],
            links: [{ label: "Timeline · Faraday return", hash: "#coldfire-timeline?event=cf-cos-faraday-return" }],
          },
          {
            id: "cos-heir/seed",
            cardId: "work-shaitan-binding",
            label: "Mother claims a replacement seed",
            locator: "Crown of Shadows Ch. 38",
            note: "Restarting Tarrant’s mortal heart after Calesta’s fall, Mount Shaitan’s alien creator takes a mysterious human facet to replace her slain child.",
            cites: [CITE.B3_38],
            links: [{ label: "Timeline · Andrys riots", hash: "#coldfire-timeline?event=cf-cos-andrys-riots" }],
          },
          {
            id: "cos-heir/riven",
            cardId: "seam-iezu-origin",
            label: "Living starship and Riven’s ‘Dad’ toast",
            locator: "Crown of Shadows Ch. 38, 43–44",
            note: "Revealed as a stranded living vessel breeding hybrid Iezu under a non-murder law, Shaitan’s Mother leaves Riven Forrest’s blood toast to the Hunter unresolved.",
            cites: [CITE.B3_38, CITE.B3_43, CITE.B3_44],
            links: [{ label: "Timeline · Riven Forrest", hash: "#coldfire-timeline?event=cf-riven-born" }],
          },
          {
            id: "cos-heir/ship-seam",
            cardId: "seam-census",
            label: "God’s Mercy shifts to God’s Glory",
            locator: "Crown of Shadows Ch. 1, 42",
            note: "Preserves Crown of Shadows’ own textual seams: Rozca’s return ship changes name inside Chapter 1 while Chapter 42 recalls the 3,000-colonist landing count.",
            cites: [CITE.B3_01, CITE.B3_42],
            links: [{ label: "Timeline · Black Ridge dawn", hash: "#coldfire-timeline?event=cf-cos-black-ridge-dawn" }],
          },
        ],
      },
    ],
  );

  return [
    ["book-01.json", book01],
    ["book-02.json", book02],
    ["book-03.json", book03],
    ["book-04.json", book04],
    ["book-05.json", book05],
  ];
}

// =============================================================================
// SHEET EMITTER
// =============================================================================

function buildPhaseBoard(outBase) {
  const dir = resolveSheetDir(SHEET_ID, outBase);
  const src = sourceTable();
  const c = (s) => curly(s);

  const spec = buildSpec(src);

  // Enforce every required card ID in common.js IDS.phaseCards
  const presentIds = new Set(spec.filter((m) => m.id).map((m) => m.id));
  const missing = IDS.phaseCards.filter((id) => !presentIds.has(id));
  if (missing.length) {
    throw new Error(`coldfire-phase missing required IDS.phaseCards: ${missing.join(", ")}`);
  }

  const hypotheses = [
    {
      id: "pattern-view",
      label: c("Pattern view"),
      group: c("View"),
      default: true,
      locator: c("Nightborn Ch. 17–22; Crown of Shadows Ch. 36, 42"),
      note: c("Shows all four planetary fae currents, the three 1,248-year pattern phases, nine major workings, and open cross-volume seams together."),
      refs: src.refs([CITE.NB_17, CITE.NB_22, CITE.B3_36, CITE.B3_42]),
    },
    {
      id: "sacrificial-cost",
      label: c("Sacrificial cost"),
      group: c("View"),
      default: false,
      locator: c("Nightborn Ch. 17, 22; Black Sun Rising Ch. 10; Crown of Shadows Ch. 36, 42"),
      note: c("Highlights how personal loss scales magic across twelve centuries and traces the arterial echo linking Commander Leon Case’s gate death to Patriarch Jaxom IV’s Lethe seal."),
      refs: src.refs([CITE.NB_17, CITE.NB_22, CITE.B1_10, CITE.B3_36, CITE.B3_42]),
    },
    {
      id: "iezu-dark",
      label: c("Iezu & dark fae"),
      group: c("View"),
      default: false,
      locator: c("When True Night Falls Ch. 48, Epilogue; Crown of Shadows Ch. 38, 44–45"),
      note: c("Separates Erna’s dark presence from Mount Shaitan’s alien starship-mother while highlighting Calesta’s manipulation, Tarrant’s bargains, Riven Forrest, and Black Ridge’s nameless stranger."),
      refs: src.refs([CITE.B2_48, CITE.B2_EPI, CITE.B3_38, CITE.B3_44, CITE.B3_45]),
    },
  ];

  const geography = {
    chart: "diagram",
    archetype: "board",
    subtitle: c("Planetary fae, sacrifice & dawn"),
    cartouche: [236, 98],
    note: c("An open-parchment folio of Erna’s planetary fae economy across 1,248 years in C. S. Friedman’s Coldfire trilogy and prequels. Section I contrasts Solar, Earth, Tidal, and Dark fae with sculpted celestial and geological emblems. Section II tracks three planetary shifts from Year 1’s unfiltered response through Ian Casca and Leon Case’s sacrifice law to Gerald Tarrant and Patriarch Jaxom IV’s self-sacrifice dawn. Section III pairs nine defining workings with two preserved cross-volume seams below; switch View to highlight sacrificial echoes or Iezu and dark-fae ties."),
    sources: src.list,
    hypotheses,
    dynamic: {
      defaultMode: "pattern-view",
      modes: [
        { id: "pattern-view", label: c("Pattern view"), note: c("Full overview of all four planetary currents, three historical shifts, nine workings, and two preserved textual seams.") },
        { id: "sacrificial-cost", label: c("Sacrificial cost"), note: c("Focuses on loss-powered workings and reveals the 1,248-year echo between Case’s gate offering and Jaxom’s Lethe seal.") },
        { id: "iezu-dark", label: c("Iezu & dark fae"), note: c("Focuses on True Night darkness, the Unnamed, Mount Shaitan’s alien Mother, and the open mysteries of Riven Forrest and Black Ridge.") },
      ],
      lenses: [
        { id: "all", label: c("Full folio") },
        { id: "currents", label: c("Four fae currents"), note: c("Isolates Solar, Earth, Tidal, and Dark fae behavior across continents, oceans, and True Night.") },
        { id: "phases", label: c("Three pattern phases"), note: c("Isolates the Year 1 to Year 1248 progression from responsive fae through sacrifice to post-sorcery dawn.") },
        { id: "workings", label: c("Workings & costs"), note: c("Isolates the nine pivotal rituals from Casca’s landing blast to the identity-suicide loophole.") },
        { id: "seams", label: c("Iezu & open seams"), note: c("Isolates dark compacts, Mount Shaitan’s alien starship, Riven Forrest, and cross-volume textual seams.") },
      ],
      presets: [
        { id: "four-currents", label: c("Four fae currents"), lens: "currents", hypothesis: "pattern-view", note: c("Compares sunlight Fire, tectonic earth-fae, triple-moon tides, and nocturnal dark fae.") },
        { id: "three-phases", label: c("Three pattern phases"), lens: "phases", hypothesis: "pattern-view", note: c("Traces the three historical eras turning at Year 1 Day 13 and Year 1248.") },
        { id: "sacrificial-costs", label: c("Sacrificial costs"), lens: "workings", hypothesis: "sacrificial-cost", note: c("Highlights personal loss workings and links Leon Case’s gate sacrifice to Patriarch Jaxom’s River Lethe seal.") },
        { id: "iezu-seams", label: c("Iezu & open seams"), lens: "seams", hypothesis: "iezu-dark", note: c("Separates the Unnamed from Shaitan’s alien Mother while keeping Riven Forrest and the Black Ridge stranger open.") },
        { id: "shaitan-pivot", label: c("Mount Shaitan pivot"), focusId: "work-shaitan-binding", hypothesis: "pattern-view", note: c("Centers on Gerald Tarrant’s voluntary offering atop Mount Shaitan that shifts sorcery onto the caster.") },
      ],
    },
    spec,
  };

  const places = {
    settlements: {},
    titles: {},
    regions: {
      [c("Four planetary fae currents")]: [30, 168, 1340, 198],
      [c("Three historical pattern phases")]: [30, 374, 1340, 192],
      [c("Key workings & sacrificial costs")]: [30, 574, 1340, 238],
      [c("Open seams across five volumes")]: [30, 820, 1340, 112],
    },
  };

  const books = buildBooks(spec);
  const bookFiles = books.map(([file]) => file);

  const mapDoc = {
    version: 1,
    id: SHEET_ID,
    name: c("Fae Currents & Pattern Shifts"),
    title: TITLE,
    author: AUTHOR,
    category: CATEGORY,
    layout: "dense",
    preview: [16, 16, 1368, 928],
    geography: "geography.json",
    places: "places.json",
    books: bookFiles,
  };

  writeJSON(path.join(dir, "map.json"), mapDoc);
  writeJSON(path.join(dir, "geography.json"), geography);
  writeJSON(path.join(dir, "places.json"), places);
  for (const [file, doc] of books) writeJSON(path.join(dir, file), doc);
  writeStage(dir, "live");

  const stats = weigh(path.join(dir, "map.json"));
  const cards = spec.filter((m) => m.mark === "card").length;
  const shapes = spec.filter((m) => m.mark === "shape").length;
  const links = spec.filter((m) => m.mark === "link").length;
  const tours = books.reduce((n, [, b]) => n + b.routes.length, 0);
  const visits = books.reduce((n, [, b]) => n + b.routes.reduce((m, r) => m + r.visits.length, 0), 0);
  console.log(
    `[coldfire-phase] emitted ${dir} | books=${books.length} cards=${cards} shapes=${shapes} links=${links} tours=${tours} visits=${visits} | plate=${stats.bytes}B / ${stats.limit}B`,
  );
  return stats;
}

if (require.main === module) {
  buildPhaseBoard(process.argv[2]);
}

module.exports = { buildPhaseBoard };
