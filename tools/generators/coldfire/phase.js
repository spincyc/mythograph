// Pure visual open-parchment board renderer for Sheet 3: coldfire-phase (diagram:board v2).
// Holds ONLY geometric SVG copperplate emblem builders, card boxes, link bends, tints,
// hairline section rules, legend swatch styling, and plate chrome.
// All literary prose, card contents, hypotheses, lenses, presets, headings, legends,
// citations, and 5-volume tours load exclusively from sources/coldfire/ via tools/kit/source.js.
"use strict";

const path = require("node:path");
const { weigh } = require("../../kit/write");
const {
  loadColdfireSheet,
  buildSourceIndex,
  validateCrossLinks,
  resolveSheetDir,
  writeJSON,
  writeStage,
  sheetBooks,
  sheetTours,
} = require("./common");
const { tagSheet } = require("../../kit/source");

const SHEET_ID = "coldfire-phase";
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
// SCULPTED COPPERPLATE EMBLEMS (pure vector paths)
// =============================================================================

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
    `M${r1(gx - 4)} ${r1(cy + 36)} L${r1(gx - 1)} ${r1(cy + 14)} L${r1(gx + 6)} ${r1(cy + 2)}`,
    `M${r1(gx - 1)} ${r1(cy + 14)} L${r1(gx - 21)} ${r1(cy + 24)}`,
    `M${r1(gx - 1)} ${r1(cy + 14)} L${r1(gx + 22)} ${r1(cy + 23)}`,
  ].join(" ");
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

function tidalFaeEmblem(cx, cy) {
  const orbitOuter = ellipsePath(cx, cy - 2, 62, 34);
  const orbitMid = ellipsePath(cx, cy - 2, 45, 25);
  const orbitInner = ellipsePath(cx, cy - 2, 28, 16);
  const domX = cx - 44;
  const domY = cy - 26;
  const domCresc = [
    `M${r1(domX + 1)} ${r1(domY - 9.5)}`,
    `C${r1(domX - 7)} ${r1(domY - 8)} ${r1(domX - 9.5)} ${r1(domY + 5)} ${r1(domX + 1)} ${r1(domY + 9.5)}`,
    `C${r1(domX - 3.5)} ${r1(domY + 4)} ${r1(domX - 3.5)} ${r1(domY - 4)} ${r1(domX + 1)} ${r1(domY - 9.5)}Z`,
  ].join(" ");
  const priX = cx + 38;
  const priY = cy + 12;
  const casX = cx + 19;
  const casY = cy - 15;
  const retroArc = polyPath(arcPts(cx, cy - 2, 31, 18.5, -18, -112, 14), false);
  const retroTip = [
    `M${r1(cx - 11.5)} ${r1(cy - 19.2)} L${r1(cx - 4.5)} ${r1(cy - 22.8)} L${r1(cx - 5.8)} ${r1(cy - 15.2)} Z`,
  ].join(" ");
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

function darkFaeEmblem(cx, cy) {
  const ey = cy - 9;
  const crescent = [
    `M${r1(cx + 7)} ${r1(ey - 22)}`,
    `C${r1(cx + 24)} ${r1(ey - 16)} ${r1(cx + 24)} ${r1(ey + 16)} ${r1(cx + 7)} ${r1(ey + 22)}`,
    `C${r1(cx + 15)} ${r1(ey + 11)} ${r1(cx + 15)} ${r1(ey - 11)} ${r1(cx + 7)} ${r1(ey - 22)}Z`,
  ].join(" ");
  const horizon = `M${r1(cx - 64)} ${r1(cy + 25)} Q${r1(cx)} ${r1(cy + 20)} ${r1(cx + 64)} ${r1(cy + 25)}`;
  const setMoons = [
    circlePath(cx - 26, cy + 35, 4.2),
    circlePath(cx, cy + 37, 3.2),
    circlePath(cx + 25, cy + 35, 2.5),
  ].join(" ");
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

function phaseOneEmblem(cx, cy) {
  const eyeOuter = `M${r1(cx - 28)} ${r1(cy)} Q${r1(cx)} ${r1(cy - 21)} ${r1(cx + 28)} ${r1(cy)} Q${r1(cx)} ${r1(cy + 21)} ${r1(cx - 28)} ${r1(cy)} Z`;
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

function phaseTwoEmblem(cx, cy) {
  const pillar = [
    `M${r1(cx)} ${r1(cy - 28)} V${r1(cy + 24)}`,
    `M${r1(cx - 24)} ${r1(cy + 24)} H${r1(cx + 24)}`,
    `M${r1(cx - 15)} ${r1(cy + 20)} H${r1(cx + 15)}`,
    `M${r1(cx - 5)} ${r1(cy - 28)} L${r1(cx)} ${r1(cy - 34)} L${r1(cx + 5)} ${r1(cy - 28)} Z`,
  ].join(" ");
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
  const bloodDrop = [
    `M${r1(lx)} ${r1(ly + 5)}`,
    `C${r1(lx + 6)} ${r1(ly + 12)} ${r1(lx + 8)} ${r1(ly + 17)} ${r1(lx + 6)} ${r1(ly + 21)}`,
    `C${r1(lx + 3.5)} ${r1(ly + 24)} ${r1(lx - 3.5)} ${r1(ly + 24)} ${r1(lx - 6)} ${r1(ly + 21)}`,
    `C${r1(lx - 8)} ${r1(ly + 17)} ${r1(lx - 6)} ${r1(ly + 12)} ${r1(lx)} ${r1(ly + 5)}Z`,
  ].join(" ");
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

function phaseThreeEmblem(cx, cy) {
  const hy = cy + 16;
  const sunArc = polyPath(arcPts(cx - 6, hy, 30, 30, 180, 360, 22), true);
  const rays = [];
  for (const ang of [-160, -135, -110, -85, -60, -35, -18]) {
    const p0 = polar(cx - 6, hy, 34, ang);
    const p1 = polar(cx - 6, hy, 44, ang);
    rays.push(`M${p0[0]} ${p0[1]} L${p1[0]} ${p1[1]}`);
  }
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

function workMerenthaEmblem(cx, cy) {
  const altar = `M${r1(cx - 30)} ${r1(cy + 18)} L${r1(cx - 24)} ${r1(cy + 6)} H${r1(cx + 24)} L${r1(cx + 30)} ${r1(cy + 18)} Z`;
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

function workDominionEmblem(cx, cy) {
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

function workSoftTideEmblem(cx, cy) {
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

function workLetheEmblem(cx, cy) {
  const waves = [
    `M${r1(cx - 48)} ${r1(cy + 6)} Q${r1(cx - 24)} ${r1(cy - 2)} ${r1(cx)} ${r1(cy + 6)} Q${r1(cx + 24)} ${r1(cy + 14)} ${r1(cx + 48)} ${r1(cy + 6)}`,
    `M${r1(cx - 42)} ${r1(cy + 15)} Q${r1(cx - 18)} ${r1(cy + 9)} ${r1(cx + 4)} ${r1(cy + 15)} Q${r1(cx + 24)} ${r1(cy + 20)} ${r1(cx + 42)} ${r1(cy + 15)}`,
  ].join(" ");
  const ripples = [ellipsePath(cx, cy + 4, 24, 9), ellipsePath(cx, cy + 4, 13, 5)].join(" ");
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

function workLoopholeEmblem(cx, cy) {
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

function seamCensusEmblem(cx, cy) {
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

function seamIezuEmblem(cx, cy) {
  const petals = [
    `M${r1(cx)} ${r1(cy - 20)} Q${r1(cx + 9)} ${r1(cy - 8)} ${r1(cx)} ${r1(cy + 6)} Q${r1(cx - 9)} ${r1(cy - 8)} ${r1(cx)} ${r1(cy - 20)} Z`,
    `M${r1(cx - 19)} ${r1(cy - 4)} Q${r1(cx - 7)} ${r1(cy - 9)} ${r1(cx)} ${r1(cy + 6)} Q${r1(cx - 12)} ${r1(cy + 7)} ${r1(cx - 19)} ${r1(cy - 4)} Z`,
    `M${r1(cx + 19)} ${r1(cy - 4)} Q${r1(cx + 7)} ${r1(cy - 9)} ${r1(cx)} ${r1(cy + 6)} Q${r1(cx + 12)} ${r1(cy + 7)} ${r1(cx + 19)} ${r1(cy - 4)} Z`,
  ].join(" ");
  const baseVents = `M${r1(cx - 14)} ${r1(cy + 17)} L${r1(cx)} ${r1(cy + 7)} L${r1(cx + 14)} ${r1(cy + 17)}`;
  const sparks = [circlePath(cx - 12, cy - 15, 2.3), circlePath(cx + 12, cy - 15, 2.3)].join(" ");
  const tags = { lens: ["all", "seams"], hypothesis: ["pattern-view", "iezu-dark"] };
  return [
    { mark: "shape", path: circlePath(cx, cy, 27), fill: "paper", tint: "rose", line: "solid", weight: 1.35, ...tags },
    { mark: "shape", path: petals, fill: "violet", tint: "rose", line: "solid", weight: 1.05, ...tags },
    { mark: "shape", path: baseVents, tint: "gold", line: "solid", weight: 1.2, ...tags },
    { mark: "shape", path: sparks, fill: "gold", tint: "rose", line: "solid", weight: 0.9, ...tags },
  ];
}

// =============================================================================
// VISUAL LAYOUT TABLES (boxes, lines, tints, curves, section chrome)
// =============================================================================

const CARD_STYLE = {
  "view-pattern": { box: [902, 62, 146, 66], shape: "box", tint: "gold", weight: 1.65, size: 12.5, when: { hypothesis: ["sacrificial-cost", "iezu-dark"], weight: 1, alpha: 0.45 } },
  "view-cost": { box: [1062, 62, 146, 66], shape: "box", line: "dashed", tint: "red", weight: 1.3, size: 12.5, when: { hypothesis: "sacrificial-cost", line: "solid", weight: 2.2 } },
  "view-iezu": { box: [1222, 62, 146, 66], shape: "box", line: "dashed", tint: "violet", weight: 1.3, size: 12.5, when: { hypothesis: "iezu-dark", line: "solid", weight: 2.2 } },
  "fae-solar": { box: [44, 300, 296, 56], shape: "round", tint: "gold", weight: 1.45, size: 13 },
  "fae-earth": { box: [382, 300, 296, 56], shape: "round", tint: "blue", weight: 1.45, size: 13 },
  "fae-tidal": { box: [722, 300, 296, 56], shape: "round", tint: "teal", weight: 1.45, size: 13 },
  "fae-dark": { box: [1060, 300, 296, 56], shape: "round", tint: "violet", weight: 1.45, size: 13, when: { hypothesis: "iezu-dark", weight: 2.1 } },
  "phase-1-responsive": { box: [36, 482, 368, 70], shape: "box", align: "left", tint: "blue", weight: 1.55, size: 13.5 },
  "phase-2-sacrifice": { box: [516, 482, 368, 70], shape: "box", align: "left", tint: "red", weight: 1.65, size: 13.5, when: { hypothesis: "sacrificial-cost", weight: 2.3 } },
  "phase-3-self-sacrifice": { box: [996, 482, 368, 70], shape: "box", align: "left", tint: "gold", weight: 1.6, size: 13.5, when: { hypothesis: "sacrificial-cost", weight: 2.2 } },
  "work-landing-blast": { box: [36, 644, 240, 52], shape: "box", tint: "red", size: 11.5, when: { hypothesis: "sacrificial-cost", weight: 2 } },
  "work-gate-blood": { box: [309, 644, 240, 52], shape: "box", tint: "blue", size: 11.5, when: { hypothesis: "sacrificial-cost", weight: 2 } },
  "work-merentha-pact": { box: [582, 644, 240, 52], shape: "box", tint: "violet", size: 11.5, when: { hypothesis: ["sacrificial-cost", "iezu-dark"], weight: 2 } },
  "work-dominion-canopy": { box: [855, 644, 240, 52], shape: "box", tint: "violet", size: 11.5, when: { hypothesis: "iezu-dark", weight: 2 } },
  "work-shoppe-block": { box: [1128, 644, 240, 52], shape: "box", tint: "gold", size: 11.5, when: { hypothesis: "sacrificial-cost", weight: 2 } },
  "work-soft-tide": { box: [36, 752, 304, 52], shape: "round", tint: "teal", size: 11.5, when: { hypothesis: ["sacrificial-cost", "iezu-dark"], weight: 2 } },
  "work-shaitan-binding": { box: [378, 752, 304, 52], shape: "box", tint: "gold", weight: 1.45, size: 11.5, when: { hypothesis: ["sacrificial-cost", "iezu-dark"], weight: 2.2 } },
  "work-lethe-seal": { box: [720, 752, 304, 52], shape: "round", tint: "teal", weight: 1.45, size: 11.5, when: { hypothesis: "sacrificial-cost", weight: 2.2 } },
  "work-identity-loophole": { box: [1062, 752, 304, 52], shape: "box", line: "dashed", tint: "rose", size: 11.5, when: { hypothesis: "iezu-dark", line: "solid", weight: 2 } },
  "seam-census": { box: [112, 854, 570, 66], shape: "page", align: "left", tint: "green", weight: 1.35, size: 12 },
  "seam-iezu-origin": { box: [780, 854, 586, 66], shape: "page", align: "left", tint: "rose", weight: 1.35, size: 12, when: { hypothesis: "iezu-dark", weight: 2.1 } },
};

const LINK_STYLE = {
  "shift-1-to-2": { bend: "straight", arrow: "end", tint: "red", weight: 1.85, side: "below", size: 11.5 },
  "shift-2-to-3": { bend: "straight", arrow: "end", tint: "gold", weight: 1.85, side: "below", size: 11.5 },
  "flow-work-01": { anonymous: true, bend: "straight", arrow: "end", tint: "red", weight: 1.3 },
  "flow-work-02": { anonymous: true, bend: "straight", arrow: "end", tint: "violet", weight: 1.3 },
  "flow-work-03": { anonymous: true, bend: "straight", arrow: "end", tint: "violet", weight: 1.3 },
  "flow-work-04": { anonymous: true, bend: "straight", arrow: "end", tint: "gold", weight: 1.3 },
  "flow-work-05": { anonymous: true, bend: "straight", arrow: "end", tint: "gold", weight: 1.35 },
  "flow-work-06": { anonymous: true, bend: "straight", arrow: "end", tint: "teal", weight: 1.35 },
  "flow-work-07": { anonymous: true, bend: "straight", arrow: "end", tint: "rose", line: "dashed", weight: 1.35 },
  "link-cost-arterial-echo": { via: [[429, 701], [872, 701]], bend: "elbow", arrow: "both", tint: "red", line: "dashed", weight: 1.9, when: { hypothesis: "sacrificial-cost", show: "only" } },
  "link-cost-phase2-blast": { via: [[510, 568], [156, 568]], bend: "elbow", arrow: "end", tint: "red", line: "dashed", weight: 1.8, when: { hypothesis: "sacrificial-cost", show: "only" } },
  "link-cost-phase3-shaitan": { via: [[1020, 566], [565.5, 566]], bend: "elbow", arrow: "end", tint: "gold", line: "dashed", weight: 1.8, when: { hypothesis: "sacrificial-cost", show: "only" } },
  "link-iezu-dark-pact": { via: [[1372, 328], [1372, 568], [702, 568]], bend: "elbow", arrow: "end", tint: "violet", line: "dashed", weight: 1.85, when: { hypothesis: "iezu-dark", show: "only" } },
  "link-iezu-shaitan-mother": { via: [[530, 814], [1073, 814]], bend: "elbow", arrow: "both", tint: "rose", line: "dashed", weight: 1.9, when: { hypothesis: "iezu-dark", show: "only" } },
  "link-iezu-loophole-stranger": { via: [[1214, 814], [1214, 846]], bend: "elbow", arrow: "end", tint: "rose", line: "dashed", weight: 1.85, when: { hypothesis: "iezu-dark", show: "only" } },
};

const LEGEND_SWATCHES = [
  { tint: "gold" },
  { tint: "blue" },
  { tint: "teal" },
  { tint: "violet" },
  { tint: "red" },
  { tint: "green" },
  { line: "solid", arrow: true, tint: "gold" },
  { line: "dashed", arrow: true, tint: "rose" },
];

const REGION_BOXES = [
  [30, 168, 1340, 198],
  [30, 374, 1340, 192],
  [30, 574, 1340, 238],
  [30, 820, 1340, 112],
];

const TOUR_TINT = {
  "nb-law": "#9a2d22",
  "nb-ward": "#235480",
  "dom-for": "#623878",
  "bsr-fire": "#874009",
  "bsr-dark": "#1b5f5c",
  "wtnf-tide": "#1b5f5c",
  "cos-dawn": "#6a4e08",
  "cos-heir": "#8e3156",
};

function renderCard(item, src) {
  const st = CARD_STYLE[item.id];
  if (!st) throw new Error(`Missing CARD_STYLE for board item "${item.id}"`);
  return {
    mark: "card",
    id: item.id,
    name: item.name,
    box: st.box,
    title: item.title,
    text: item.text,
    shape: st.shape,
    ...(st.align ? { align: st.align } : {}),
    ...(st.line ? { line: st.line } : {}),
    tint: st.tint,
    ...(st.weight !== undefined ? { weight: st.weight } : {}),
    size: st.size,
    ...(item.lens_ids ? { lens: item.lens_ids } : {}),
    ...(item.hypothesis_ids ? { hypothesis: item.hypothesis_ids } : {}),
    ...(st.when ? { when: st.when } : {}),
    locator: item.locator,
    note: item.note,
    refs: src.refs(item.refs),
  };
}

function renderLink(lk, src) {
  const st = LINK_STYLE[lk.id];
  if (!st) throw new Error(`Missing LINK_STYLE for board link "${lk.id}"`);
  if (st.anonymous) {
    return {
      mark: "link",
      from: lk.from_id,
      to: lk.to_id,
      bend: st.bend,
      arrow: st.arrow,
      tint: st.tint,
      ...(st.line ? { line: st.line } : {}),
      weight: st.weight,
      ...(lk.lens_ids ? { lens: lk.lens_ids } : {}),
      ...(lk.hypothesis_ids ? { hypothesis: lk.hypothesis_ids } : {}),
    };
  }
  return {
    mark: "link",
    id: lk.id,
    name: lk.name,
    from: lk.from_id,
    to: lk.to_id,
    ...(st.via ? { via: st.via } : {}),
    bend: st.bend,
    arrow: st.arrow,
    tint: st.tint,
    ...(st.line ? { line: st.line } : {}),
    weight: st.weight,
    ...(lk.label ? { label: lk.label } : {}),
    ...(st.side ? { side: st.side } : {}),
    ...(st.size !== undefined ? { size: st.size } : {}),
    ...(st.when ? { when: st.when } : {}),
    ...(lk.lens_ids ? { lens: lk.lens_ids } : {}),
    ...(lk.hypothesis_ids ? { hypothesis: lk.hypothesis_ids } : {}),
    locator: lk.locator,
    note: lk.note,
    refs: src.refs(lk.refs),
  };
}

function buildSpec(group, sheet, src) {
  const itemById = group.byId.items;
  const linkById = new Map(group.structures.links.map((l) => [l.id, l]));
  const card = (id) => renderCard(itemById.get(id), src);
  const link = (id) => renderLink(linkById.get(id), src);
  const h = Object.fromEntries(sheet.headings.map((x) => [x.id, x.text]));

  return [
    // Layer 1: Hairline section rules & sculpted copperplate emblems
    { mark: "rule", points: [[446, 51], [876, 51]], tint: "gold", line: "dotted", weight: 1.1 },
    { mark: "rule", points: [[902, 51], [1368, 51]], tint: "violet", line: "solid", weight: 1.1 },
    { mark: "rule", points: [[32, 176], [512, 176]], tint: "gold", line: "solid", weight: 1.0 },
    { mark: "rule", points: [[888, 176], [1368, 176]], tint: "violet", line: "solid", weight: 1.0 },
    ...solarFaeEmblem(192, 244),
    ...earthFaeEmblem(530, 244),
    ...tidalFaeEmblem(870, 244),
    ...darkFaeEmblem(1208, 244),
    { mark: "rule", points: [[32, 382], [446, 382]], tint: "blue", line: "solid", weight: 1.0 },
    { mark: "rule", points: [[954, 382], [1368, 382]], tint: "gold", line: "solid", weight: 1.0 },
    ...phaseOneEmblem(220, 438),
    ...pivotDay13Emblem(460, 442),
    ...phaseTwoEmblem(700, 438),
    ...pivot1248Emblem(940, 442),
    ...phaseThreeEmblem(1180, 438),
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
    { mark: "rule", points: [[32, 828], [486, 828]], tint: "green", line: "solid", weight: 1.0 },
    { mark: "rule", points: [[914, 828], [1368, 828]], tint: "rose", line: "solid", weight: 1.0 },
    ...seamCensusEmblem(72, 887),
    ...seamIezuEmblem(740, 887),

    // Layer 2: Masthead View Switcher Cards
    card("view-pattern"),
    card("view-cost"),
    card("view-iezu"),

    // Layer 3: Section I — Four Planetary Fae Currents
    card("fae-solar"),
    card("fae-earth"),
    card("fae-tidal"),
    card("fae-dark"),

    // Layer 4: Section II — Three Historical Pattern Phases + Spine Links
    card("phase-1-responsive"),
    card("phase-2-sacrifice"),
    card("phase-3-self-sacrifice"),
    link("shift-1-to-2"),
    link("shift-2-to-3"),

    // Layer 5: Section III — Nine Key Workings & Chronological Flow Links
    card("work-landing-blast"),
    card("work-gate-blood"),
    card("work-merentha-pact"),
    card("work-dominion-canopy"),
    card("work-shoppe-block"),
    link("flow-work-01"),
    link("flow-work-02"),
    link("flow-work-03"),
    link("flow-work-04"),
    card("work-soft-tide"),
    card("work-shaitan-binding"),
    card("work-lethe-seal"),
    card("work-identity-loophole"),
    link("flow-work-05"),
    link("flow-work-06"),
    link("flow-work-07"),

    // Layer 6: Section IV — Two Open Seams
    card("seam-census"),
    card("seam-iezu-origin"),

    // Layer 7: Conditional Hypothesis Links
    link("link-cost-arterial-echo"),
    link("link-cost-phase2-blast"),
    link("link-cost-phase3-shaitan"),
    link("link-iezu-dark-pact"),
    link("link-iezu-shaitan-mother"),
    link("link-iezu-loophole-stranger"),

    // Layer 8: Masthead Key, Roman-Numeral Section Headings & Captions
    { mark: "text", at: [446, 42], text: h.board_key, style: "heading", anchor: "start", tint: "gold", size: 11.5 },
    {
      mark: "key",
      at: [446, 61],
      columns: 2,
      width: 214,
      size: 11.5,
      items: sheet.key_entries.map(({ text }, idx) => ({ text, ...LEGEND_SWATCHES[idx] })),
    },
    { mark: "text", at: [902, 42], text: h.views_heading, style: "heading", anchor: "start", tint: "violet", size: 11.5 },
    { mark: "text", at: [1135, 145], text: h.views_caption, style: "caption", anchor: "middle", tint: "violet", size: 11.5 },
    { mark: "text", at: [700, 180], text: h.section_1, style: "heading", anchor: "middle", tint: "gold", size: 12 },
    { mark: "text", at: [700, 386], text: h.section_2, style: "heading", anchor: "middle", tint: "red", size: 12 },
    { mark: "text", at: [700, 585], text: h.section_3, style: "heading", anchor: "middle", tint: "red", size: 12 },
    { mark: "text", at: [700, 832], text: h.section_4, style: "heading", anchor: "middle", tint: "green", size: 12 },
  ];
}

function buildBooks(group, sheet) {
  const itemById = group.byId.items;
  return sheetBooks(group, SHEET_ID).map((vol) => {
    const bSrc = buildSourceIndex(group);
    const tours = sheetTours(group, SHEET_ID, vol.work_id);
    const routes = tours.map((t) => {
      const visits = t.stops.map((v) => {
        const it = itemById.get(v.item_id);
        if (!it) throw new Error(`Unknown phase item_id in route "${t.name}": ${v.item_id}`);
        const links = validateCrossLinks(group, v.links);
        return {
          id: v.id,
          place: it.name,
          label: v.label,
          locator: v.locator,
          note: v.note,
          refs: bSrc.refs(v.refs),
          ...(links ? { links } : {}),
        };
      });
      const slug = t.stops[0].id.split("/")[0];
      const tint = TOUR_TINT[slug];
      return {
        name: t.name,
        ...(t.major ? { major: true } : {}),
        ...(tint ? { tint } : {}),
        time: t.time,
        note: t.note,
        refs: bSrc.refs(t.refs),
        stops: visits.map((v) => v.place),
        visits,
      };
    });
    return [
      vol.file,
      {
        title: vol.title,
        unit: "book",
        series: sheet.title,
        limits: vol.limits,
        sources: bSrc.list,
        routes,
      },
    ];
  });
}

function buildPhaseBoard(outBase) {
  const { group, sheet, buildSourceIndex: makeIndex } = loadColdfireSheet(SHEET_ID);
  const dir = resolveSheetDir(SHEET_ID, outBase);
  const src = makeIndex(sheet.sources);

  const spec = buildSpec(group, sheet, src);

  const hypotheses = group.structures.hypotheses.map((h) => ({
    id: h.id,
    label: h.label,
    group: h.group,
    default: Boolean(h.default),
    locator: h.locator,
    note: h.note,
    refs: src.refs(h.refs),
  }));

  const geography = {
    chart: "diagram",
    archetype: "board",
    subtitle: sheet.subtitle,
    cartouche: [236, 98],
    note: sheet.note,
    sources: src.list,
    hypotheses,
    dynamic: {
      defaultMode: sheet.default_mode,
      modes: group.structures.hypotheses.map((h) => ({
        id: h.id,
        label: h.label,
        note: sheet.wording.reading_notes[h.id],
      })),
      lenses: group.structures.lenses.map((l) => ({
        id: l.id,
        label: l.label,
        ...(l.note ? { note: l.note } : {}),
      })),
      presets: sheet.presets.map((p) => ({
        id: p.id,
        label: p.label,
        ...(p.lens_id ? { lens: p.lens_id } : {}),
        ...(p.focus_id ? { focusId: p.focus_id } : {}),
        ...(p.hypothesis_id ? { hypothesis: p.hypothesis_id } : {}),
        note: p.note,
      })),
    },
    spec,
  };

  const places = {
    settlements: {},
    titles: {},
    regions: Object.fromEntries(sheet.region_labels.map((r, idx) => [r.label, REGION_BOXES[idx]])),
  };

  const books = buildBooks(group, sheet);
  const bookFiles = books.map(([file]) => file);

  const mapDoc = {
    version: 1,
    id: sheet.sheet_id,
    name: sheet.name,
    title: sheet.title,
    author: sheet.author,
    category: sheet.category,
    layout: "dense",
    preview: [16, 16, 1368, 928],
    geography: "geography.json",
    places: "places.json",
    books: bookFiles,
  };

  tagSheet(group, SHEET_ID, { geography, places });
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
