// Sheet 4: pirate-freedom-board (Confession, Ships & Clues — diagram:board v3) — Pure Visual Renderer.
// Loads all 24 clickable cards, 16 board links, hypotheses, modes, lenses, presets, headings/captions,
// key entries, 4 curated step-through tours, limits, and Track B citations strictly from
// sources/pirate-freedom/ via tools/kit/source.js. Holds only SVG silhouettes, emblems, layout boxes,
// palettes, and visual link bends.
"use strict";

const path = require("path");
const { weigh } = require("../../kit/write");
const {
  DATA,
  loadPirateFreedomSheet,
  scopeFilter,
  writeJSON,
  writeStage,
  resolveSheetDir,
  sheetTours,
} = require("./common");
const { tagSheet } = require("../../kit/source");

const r1 = (n) => Math.round(n * 10) / 10;

// =============================================================================
// GEOMETRIC HELPERS (pure uppercase M, L, H, V, Q, C, Z paths for board shapes)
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

function polar(cx, cy, r, deg) {
  const rad = (deg * Math.PI) / 180;
  return [r1(cx + Math.cos(rad) * r), r1(cy + Math.sin(rad) * r)];
}

function arcPoly(cx, cy, r, deg0, deg1, steps = 28) {
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const a = deg0 + ((deg1 - deg0) * i) / steps;
    pts.push(polar(cx, cy, r, a));
  }
  return pts;
}

function annularBandPath(cx, cy, rIn, rOut, deg0, deg1, steps = 36) {
  const outer = arcPoly(cx, cy, rOut, deg0, deg1, steps);
  const inner = arcPoly(cx, cy, rIn, deg1, deg0, steps);
  const parts = [`M${outer[0][0]} ${outer[0][1]}`];
  for (let i = 1; i < outer.length; i++) parts.push(`L${outer[i][0]} ${outer[i][1]}`);
  for (let i = 0; i < inner.length; i++) parts.push(`L${inner[i][0]} ${inner[i][1]}`);
  parts.push("Z");
  return parts.join(" ");
}

function openArcStrokePath(cx, cy, r, deg0, deg1, steps = 20) {
  const pts = arcPoly(cx, cy, r, deg0, deg1, steps);
  return `M${pts[0][0]} ${pts[0][1]} ` + pts.slice(1).map((p) => `L${p[0]} ${p[1]}`).join(" ");
}

function waveHorizonPath(x0, x1, y, step = 28, amp = 2.1) {
  const segs = [`M${r1(x0)} ${r1(y)}`];
  let x = x0;
  let dir = -1;
  while (x < x1 - 4) {
    const nx = Math.min(x1, x + step);
    const mx = (x + nx) / 2;
    segs.push(`Q${r1(mx)} ${r1(y + dir * amp)} ${r1(nx)} ${r1(y)}`);
    x = nx;
    dir *= -1;
  }
  return segs.join(" ");
}

// =============================================================================
// SECTION I — SCULPTED MARITIME VESSEL SILHOUETTES (9 unique copperplate ships)
// =============================================================================

function brigSantaCharitaShapes(cx, wy) {
  const hull = [
    `M${r1(cx - 34)} ${r1(wy - 11)}`,
    `L${r1(cx - 17)} ${r1(wy - 9.5)}`,
    `L${r1(cx - 12)} ${r1(wy - 6.5)}`,
    `L${r1(cx + 22)} ${r1(wy - 7.5)}`,
    `L${r1(cx + 34)} ${r1(wy - 11.5)}`,
    `Q${r1(cx + 30)} ${r1(wy - 4)} ${r1(cx + 26)} ${r1(wy)}`,
    `L${r1(cx - 29)} ${r1(wy)}`,
    "Z",
  ].join(" ");
  const sails = [
    `M${r1(cx - 20)} ${r1(wy - 12)} Q${r1(cx - 10)} ${r1(wy - 19)} ${r1(cx - 18)} ${r1(wy - 27)} L${r1(cx - 1)} ${r1(wy - 26)} Q${r1(cx + 6)} ${r1(wy - 19)} ${r1(cx - 3)} ${r1(wy - 12)} Z`,
    `M${r1(cx - 17)} ${r1(wy - 29)} Q${r1(cx - 11)} ${r1(wy - 33)} ${r1(cx - 15)} ${r1(wy - 38)} L${r1(cx - 4)} ${r1(wy - 37)} Q${r1(cx + 1)} ${r1(wy - 33)} ${r1(cx - 4)} ${r1(wy - 29)} Z`,
    `M${r1(cx + 5)} ${r1(wy - 11)} Q${r1(cx + 14)} ${r1(wy - 17)} ${r1(cx + 7)} ${r1(wy - 25)} L${r1(cx + 21)} ${r1(wy - 24)} Q${r1(cx + 27)} ${r1(wy - 17)} ${r1(cx + 19)} ${r1(wy - 11)} Z`,
    `M${r1(cx + 24)} ${r1(wy - 11)} L${r1(cx + 16)} ${r1(wy - 31)} L${r1(cx + 40)} ${r1(wy - 14)} Z`,
  ].join(" ");
  const rig = [
    `M${r1(cx - 10)} ${r1(wy - 8)} V${r1(wy - 41)}`,
    `M${r1(cx + 14)} ${r1(wy - 8)} V${r1(wy - 36)}`,
    `M${r1(cx + 27)} ${r1(wy - 9)} L${r1(cx + 44)} ${r1(wy - 16)}`,
    `M${r1(cx - 10)} ${r1(wy - 41)} L${r1(cx + 14)} ${r1(wy - 36)} L${r1(cx + 44)} ${r1(wy - 16)}`,
    `M${r1(cx - 32)} ${r1(wy - 12)} H${r1(cx - 22)} M${r1(cx - 30)} ${r1(wy - 14)} H${r1(cx - 24)}`,
    `M${r1(cx - 27)} ${r1(wy - 4.2)} H${r1(cx + 24)}`,
  ].join(" ");
  const pennant = `M${r1(cx - 10)} ${r1(wy - 41)} L${r1(cx - 26)} ${r1(wy - 39)} L${r1(cx - 10)} ${r1(wy - 36)} Z`;
  return [
    { mark: "shape", path: sails, fill: "paper", tint: "blue", line: "solid", weight: 1.0, lens: ["all", "ships"] },
    { mark: "shape", path: hull, fill: "blue", tint: "blue", line: "solid", weight: 1.35, lens: ["all", "ships"] },
    { mark: "shape", path: rig, tint: "blue", line: "solid", weight: 0.9, lens: ["all", "ships"] },
    { mark: "shape", path: pennant, fill: "red", tint: "red", line: "solid", weight: 0.85, lens: ["all", "ships"] },
  ];
}

function merchantNewArkShapes(cx, wy) {
  const scx = cx - 14;
  const hull = [
    `M${r1(scx - 31)} ${r1(wy - 11)}`,
    `L${r1(scx - 16)} ${r1(wy - 9.5)}`,
    `L${r1(scx + 24)} ${r1(wy - 9)}`,
    `L${r1(scx + 32)} ${r1(wy - 12)}`,
    `L${r1(scx + 25)} ${r1(wy)}`,
    `L${r1(scx - 27)} ${r1(wy)}`,
    "Z",
  ].join(" ");
  const sails = [
    `M${r1(scx - 20)} ${r1(wy - 12)} Q${r1(scx - 11)} ${r1(wy - 19)} ${r1(scx - 17)} ${r1(wy - 27)} L${r1(scx + 1)} ${r1(wy - 26)} Q${r1(scx + 8)} ${r1(wy - 19)} ${r1(scx - 1)} ${r1(wy - 12)} Z`,
    `M${r1(scx - 16)} ${r1(wy - 29)} Q${r1(scx - 10)} ${r1(wy - 33)} ${r1(scx - 14)} ${r1(wy - 38)} L${r1(scx - 3)} ${r1(wy - 37)} Q${r1(scx + 2)} ${r1(wy - 33)} ${r1(scx - 3)} ${r1(wy - 29)} Z`,
    `M${r1(scx + 6)} ${r1(wy - 11)} Q${r1(scx + 15)} ${r1(wy - 18)} ${r1(scx + 9)} ${r1(wy - 26)} L${r1(scx + 23)} ${r1(wy - 25)} Q${r1(scx + 29)} ${r1(wy - 18)} ${r1(scx + 21)} ${r1(wy - 11)} Z`,
    `M${r1(scx + 10)} ${r1(wy - 28)} L${r1(scx + 12)} ${r1(wy - 34)} L${r1(scx + 20)} ${r1(wy - 33)} L${r1(scx + 19)} ${r1(wy - 28)} Z`,
  ].join(" ");
  const rig = [
    `M${r1(scx - 9)} ${r1(wy - 9)} V${r1(wy - 41)}`,
    `M${r1(scx + 15)} ${r1(wy - 9)} V${r1(wy - 37)}`,
    `M${r1(scx + 27)} ${r1(wy - 10)} L${r1(scx + 40)} ${r1(wy - 16)}`,
    `M${r1(scx - 9)} ${r1(wy - 41)} L${r1(scx + 15)} ${r1(wy - 37)} L${r1(scx + 40)} ${r1(wy - 16)}`,
    `M${r1(scx - 24)} ${r1(wy - 4.2)} H${r1(scx + 23)}`,
  ].join(" ");
  const bx = cx + 45;
  const by = wy - 13;
  const bookCover = `M${r1(bx - 14)} ${r1(by - 9)} L${r1(bx)} ${r1(by - 6)} L${r1(bx + 14)} ${r1(by - 9)} V${r1(by + 8)} L${r1(bx)} ${r1(by + 11)} L${r1(bx - 14)} ${r1(by + 8)} Z`;
  const bookLines = [
    `M${r1(bx)} ${r1(by - 6)} V${r1(by + 11)}`,
    `M${r1(bx - 11)} ${r1(by - 3)} L${r1(bx - 3)} ${r1(by - 1.5)}`,
    `M${r1(bx - 11)} ${r1(by + 1)} L${r1(bx - 3)} ${r1(by + 2.5)}`,
    `M${r1(bx - 11)} ${r1(by + 5)} L${r1(bx - 3)} ${r1(by + 6.5)}`,
    `M${r1(bx + 3)} ${r1(by - 1.5)} L${r1(bx + 11)} ${r1(by - 3)}`,
    `M${r1(bx + 3)} ${r1(by + 2.5)} L${r1(bx + 11)} ${r1(by + 1)}`,
    `M${r1(bx + 3)} ${r1(by + 6.5)} L${r1(bx + 11)} ${r1(by + 5)}`,
  ].join(" ");
  const ribbon = `M${r1(bx - 1)} ${r1(by + 10)} L${r1(bx - 2.5)} ${r1(by + 15)} L${r1(bx)} ${r1(by + 13.5)} L${r1(bx + 2.5)} ${r1(by + 15)} L${r1(bx + 1)} ${r1(by + 10)}`;
  return [
    { mark: "shape", path: sails, fill: "paper", tint: "blue", line: "solid", weight: 1.0, lens: ["all", "ships"] },
    { mark: "shape", path: hull, fill: "blue", tint: "blue", line: "solid", weight: 1.3, lens: ["all", "ships"] },
    { mark: "shape", path: rig, tint: "blue", line: "solid", weight: 0.9, lens: ["all", "ships"] },
    { mark: "shape", path: bookCover, fill: "paper", tint: "gold", line: "solid", weight: 1.15, lens: ["all", "ships"] },
    { mark: "shape", path: bookLines, tint: "gold", line: "solid", weight: 0.85, lens: ["all", "ships"] },
    { mark: "shape", path: ribbon, tint: "red", line: "solid", weight: 1.0, lens: ["all", "ships"] },
  ];
}

function cutterWindwardJibShapes(cx, wy) {
  const hull = [
    `M${r1(cx - 42)} ${r1(wy - 9)}`,
    `L${r1(cx + 26)} ${r1(wy - 8)}`,
    `L${r1(cx + 38)} ${r1(wy - 11.5)}`,
    `L${r1(cx + 29)} ${r1(wy)}`,
    `L${r1(cx - 36)} ${r1(wy)}`,
    "Z",
  ].join(" ");
  const mainSail = `M${r1(cx - 34)} ${r1(wy - 11)} L${r1(cx - 28)} ${r1(wy - 33)} L${r1(cx - 3)} ${r1(wy - 39)} L${r1(cx - 3)} ${r1(wy - 11)} Z`;
  const J = [cx + 1, wy - 41];
  const I = [cx + 2, wy - 11];
  const B = [cx + 55, wy - 14];
  const jibSail = `M${r1(J[0])} ${r1(J[1])} L${r1(B[0])} ${r1(B[1])} L${r1(I[0])} ${r1(I[1])} Z`;
  const jibGeom = [
    `M${r1(I[0])} ${r1(I[1] - 6)} H${r1(I[0] + 6)} V${r1(I[1])}`,
    `M${r1(I[0])} ${r1(I[1])} L${r1((J[0] + B[0]) / 2)} ${r1((J[1] + B[1]) / 2)}`,
    `M${r1(J[0])} ${r1(J[1])} L${r1((I[0] + B[0]) / 2)} ${r1((I[1] + B[1]) / 2)}`,
  ].join(" ");
  const jibLetters = [
    `M${r1(J[0] + 5)} ${r1(J[1] - 5)} H${r1(J[0] + 11)} M${r1(J[0] + 9)} ${r1(J[1] - 5)} V${r1(J[1] + 1)} C${r1(J[0] + 9)} ${r1(J[1] + 3)} ${r1(J[0] + 5.5)} ${r1(J[1] + 3)} ${r1(J[0] + 5)} ${r1(J[1] + 1)}`,
    `M${r1(I[0] + 10)} ${r1(I[1] - 9)} H${r1(I[0] + 14.5)} M${r1(I[0] + 12.25)} ${r1(I[1] - 9)} V${r1(I[1] - 2)} M${r1(I[0] + 10)} ${r1(I[1] - 2)} H${r1(I[0] + 14.5)}`,
    `M${r1(B[0] + 4)} ${r1(B[1] - 5)} V${r1(B[1] + 2.5)} M${r1(B[0] + 4)} ${r1(B[1] - 5)} H${r1(B[0] + 7.5)} C${r1(B[0] + 9.8)} ${r1(B[1] - 5)} ${r1(B[0] + 9.8)} ${r1(B[1] - 1.3)} ${r1(B[0] + 7.2)} ${r1(B[1] - 1.3)} H${r1(B[0] + 4)} M${r1(B[0] + 7.2)} ${r1(B[1] - 1.3)} C${r1(B[0] + 10.2)} ${r1(B[1] - 1.3)} ${r1(B[0] + 10.2)} ${r1(B[1] + 2.5)} ${r1(B[0] + 7.5)} ${r1(B[1] + 2.5)} H${r1(B[0] + 4)}`,
  ].join(" ");
  const rig = [
    `M${r1(cx - 1)} ${r1(wy - 9)} V${r1(wy - 42)}`,
    `M${r1(cx + 30)} ${r1(wy - 9)} L${r1(cx + 56)} ${r1(wy - 14)}`,
    `M${r1(cx - 35)} ${r1(wy - 4)} H${r1(cx + 28)}`,
  ].join(" ");
  const dots = [
    circlePath(J[0], J[1], 2.2),
    circlePath(I[0], I[1], 2.2),
    circlePath(B[0], B[1], 2.2),
  ].join(" ");
  return [
    { mark: "shape", path: mainSail, fill: "teal", tint: "teal", line: "solid", weight: 1.0, lens: ["all", "ships", "clues"] },
    { mark: "shape", path: jibSail, fill: "paper", tint: "teal", line: "solid", weight: 1.4, lens: ["all", "ships", "clues"] },
    { mark: "shape", path: jibGeom, tint: "gold", line: "dotted", weight: 0.9, lens: ["all", "ships", "clues"] },
    { mark: "shape", path: jibLetters, tint: "teal", line: "solid", weight: 1.05, lens: ["all", "ships", "clues"] },
    { mark: "shape", path: hull, fill: "teal", tint: "teal", line: "solid", weight: 1.3, lens: ["all", "ships", "clues"] },
    { mark: "shape", path: rig, tint: "teal", line: "solid", weight: 0.95, lens: ["all", "ships", "clues"] },
    { mark: "shape", path: dots, fill: "gold", tint: "teal", line: "solid", weight: 0.85, lens: ["all", "ships", "clues"] },
  ];
}

function frigateMagdelenaShapes(cx, wy) {
  const fcx = cx - 15;
  const hull = [
    `M${r1(fcx - 36)} ${r1(wy - 12.5)}`,
    `L${r1(fcx - 20)} ${r1(wy - 10)}`,
    `L${r1(fcx + 26)} ${r1(wy - 9.5)}`,
    `L${r1(fcx + 37)} ${r1(wy - 12.5)}`,
    `L${r1(fcx + 29)} ${r1(wy)}`,
    `L${r1(fcx - 31)} ${r1(wy)}`,
    "Z",
  ].join(" ");
  const gunports = [-20, -10, 0, 10, 20]
    .map((dx) => `M${r1(fcx + dx - 2.1)} ${r1(wy - 6.8)} H${r1(fcx + dx + 2.1)} V${r1(wy - 3.6)} H${r1(fcx + dx - 2.1)} Z`)
    .join(" ");
  const sails = [
    `M${r1(fcx - 22)} ${r1(wy - 13)} Q${r1(fcx - 13)} ${r1(wy - 20)} ${r1(fcx - 19)} ${r1(wy - 28)} L${r1(fcx - 3)} ${r1(wy - 27)} Q${r1(fcx + 4)} ${r1(wy - 20)} ${r1(fcx - 4)} ${r1(wy - 13)} Z`,
    `M${r1(fcx - 18)} ${r1(wy - 30)} Q${r1(fcx - 12)} ${r1(wy - 34)} ${r1(fcx - 16)} ${r1(wy - 39)} L${r1(fcx - 6)} ${r1(wy - 38)} Q${r1(fcx - 1)} ${r1(wy - 34)} ${r1(fcx - 6)} ${r1(wy - 30)} Z`,
    `M${r1(fcx + 4)} ${r1(wy - 12)} Q${r1(fcx + 13)} ${r1(wy - 19)} ${r1(fcx + 7)} ${r1(wy - 27)} L${r1(fcx + 22)} ${r1(wy - 26)} Q${r1(fcx + 28)} ${r1(wy - 19)} ${r1(fcx + 20)} ${r1(wy - 12)} Z`,
    `M${r1(fcx + 8)} ${r1(wy - 29)} L${r1(fcx + 10)} ${r1(wy - 36)} L${r1(fcx + 19)} ${r1(wy - 35)} L${r1(fcx + 18)} ${r1(wy - 29)} Z`,
  ].join(" ");
  const rig = [
    `M${r1(fcx - 11)} ${r1(wy - 10)} V${r1(wy - 42)}`,
    `M${r1(fcx + 14)} ${r1(wy - 9)} V${r1(wy - 39)}`,
    `M${r1(fcx + 28)} ${r1(wy - 10)} L${r1(fcx + 44)} ${r1(wy - 16)}`,
    `M${r1(fcx - 11)} ${r1(wy - 42)} L${r1(fcx + 14)} ${r1(wy - 39)} L${r1(fcx + 44)} ${r1(wy - 16)}`,
  ].join(" ");
  const pirateFlag = `M${r1(fcx - 11)} ${r1(wy - 42)} L${r1(fcx - 27)} ${r1(wy - 40)} L${r1(fcx - 23)} ${r1(wy - 38)} L${r1(fcx - 27)} ${r1(wy - 36)} L${r1(fcx - 11)} ${r1(wy - 37.5)} Z`;
  const rx = cx + 44;
  const rosaHull = `M${r1(rx - 14)} ${r1(wy - 6)} L${r1(rx + 15)} ${r1(wy - 7)} L${r1(rx + 11)} ${r1(wy)} L${r1(rx - 12)} ${r1(wy)} Z`;
  const rosaSail = `M${r1(rx - 9)} ${r1(wy - 8)} Q${r1(rx - 2)} ${r1(wy - 17)} ${r1(rx + 1)} ${r1(wy - 25)} Q${r1(rx + 9)} ${r1(wy - 17)} ${r1(rx + 12)} ${r1(wy - 8)} Z`;
  const towLine = `M${r1(fcx + 34)} ${r1(wy - 6)} Q${r1(cx + 26)} ${r1(wy - 2)} ${r1(rx - 14)} ${r1(wy - 5)}`;
  return [
    { mark: "shape", path: sails, fill: "paper", tint: "blue", line: "solid", weight: 1.0, lens: ["all", "ships"] },
    { mark: "shape", path: hull, fill: "blue", tint: "blue", line: "solid", weight: 1.3, lens: ["all", "ships"] },
    { mark: "shape", path: gunports, fill: "paper", tint: "blue", line: "solid", weight: 0.7, lens: ["all", "ships"] },
    { mark: "shape", path: rig, tint: "blue", line: "solid", weight: 0.9, lens: ["all", "ships"] },
    { mark: "shape", path: pirateFlag, fill: "red", tint: "red", line: "solid", weight: 0.85, lens: ["all", "ships"] },
    { mark: "shape", path: towLine, tint: "teal", line: "dotted", weight: 0.9, lens: ["all", "ships"] },
    { mark: "shape", path: rosaSail, fill: "paper", tint: "teal", line: "solid", weight: 0.95, lens: ["all", "ships"] },
    { mark: "shape", path: rosaHull, fill: "teal", tint: "teal", line: "solid", weight: 1.1, lens: ["all", "ships"] },
  ];
}

function burningGalleyCastilloShapes(cx, wy) {
  const hull = [
    `M${r1(cx - 44)} ${r1(wy - 15)}`,
    `L${r1(cx - 26)} ${r1(wy - 13)}`,
    `L${r1(cx - 18)} ${r1(wy - 8)}`,
    `L${r1(cx + 28)} ${r1(wy - 8)}`,
    `L${r1(cx + 46)} ${r1(wy - 12)}`,
    `L${r1(cx + 35)} ${r1(wy - 1)}`,
    `L${r1(cx - 39)} ${r1(wy - 1)}`,
    "Z",
  ].join(" ");
  const outerFlame = [
    `M${r1(cx - 24)} ${r1(wy - 9)}`,
    `Q${r1(cx - 33)} ${r1(wy - 24)} ${r1(cx - 19)} ${r1(wy - 33)}`,
    `Q${r1(cx - 19)} ${r1(wy - 23)} ${r1(cx - 10)} ${r1(wy - 27)}`,
    `Q${r1(cx - 12)} ${r1(wy - 38)} ${r1(cx + 1)} ${r1(wy - 43)}`,
    `Q${r1(cx + 7)} ${r1(wy - 31)} ${r1(cx + 15)} ${r1(wy - 37)}`,
    `Q${r1(cx + 18)} ${r1(wy - 26)} ${r1(cx + 26)} ${r1(wy - 31)}`,
    `Q${r1(cx + 33)} ${r1(wy - 21)} ${r1(cx + 24)} ${r1(wy - 9)}`,
    "Z",
  ].join(" ");
  const innerFlame = [
    `M${r1(cx - 15)} ${r1(wy - 9)}`,
    `Q${r1(cx - 18)} ${r1(wy - 20)} ${r1(cx - 7)} ${r1(wy - 25)}`,
    `Q${r1(cx - 2)} ${r1(wy - 33)} ${r1(cx + 4)} ${r1(wy - 35)}`,
    `Q${r1(cx + 10)} ${r1(wy - 24)} ${r1(cx + 17)} ${r1(wy - 25)}`,
    `Q${r1(cx + 20)} ${r1(wy - 17)} ${r1(cx + 14)} ${r1(wy - 9)}`,
    "Z",
  ].join(" ");
  const details = [
    `M${r1(cx - 16)} ${r1(wy - 5)} L${r1(cx - 21)} ${r1(wy + 1)}`,
    `M${r1(cx - 6)} ${r1(wy - 5)} L${r1(cx - 11)} ${r1(wy + 1)}`,
    `M${r1(cx + 4)} ${r1(wy - 5)} L${r1(cx - 1)} ${r1(wy + 1)}`,
    `M${r1(cx + 14)} ${r1(wy - 5)} L${r1(cx + 9)} ${r1(wy + 1)}`,
    `M${r1(cx + 24)} ${r1(wy - 5)} L${r1(cx + 19)} ${r1(wy + 1)}`,
    `M${r1(cx + 2)} ${r1(wy - 9)} L${r1(cx - 15)} ${r1(wy - 38)}`,
    `M${r1(cx - 38)} ${r1(wy - 11)} H${r1(cx - 26)}`,
    `M${r1(cx - 28)} ${r1(wy - 33)} Q${r1(cx - 36)} ${r1(wy - 39)} ${r1(cx - 26)} ${r1(wy - 43)}`,
    `M${r1(cx + 18)} ${r1(wy - 37)} Q${r1(cx + 27)} ${r1(wy - 42)} ${r1(cx + 36)} ${r1(wy - 40)}`,
  ].join(" ");
  return [
    { mark: "shape", path: outerFlame, fill: "red", tint: "red", line: "solid", weight: 1.2, lens: ["all", "ships", "confession"] },
    { mark: "shape", path: innerFlame, fill: "orange", tint: "orange", line: "solid", weight: 0.95, lens: ["all", "ships", "confession"] },
    { mark: "shape", path: hull, fill: "red", tint: "red", line: "solid", weight: 1.3, lens: ["all", "ships", "confession"] },
    { mark: "shape", path: details, tint: "red", line: "solid", weight: 0.9, lens: ["all", "ships", "confession"] },
  ];
}

function flagshipSabinaShapes(cx, wy) {
  const hull = [
    `M${r1(cx - 49)} ${r1(wy - 16.5)}`,
    `L${r1(cx - 26)} ${r1(wy - 13)}`,
    `L${r1(cx - 18)} ${r1(wy - 9.5)}`,
    `L${r1(cx + 28)} ${r1(wy - 9.5)}`,
    `L${r1(cx + 43)} ${r1(wy - 13.5)}`,
    `L${r1(cx + 34)} ${r1(wy)}`,
    `L${r1(cx - 43)} ${r1(wy)}`,
    "Z",
  ].join(" ");
  const gunports = [-24, -10, 4, 18]
    .map((dx) => `M${r1(cx + dx - 2.2)} ${r1(wy - 6.8)} H${r1(cx + dx + 2.2)} V${r1(wy - 3.6)} H${r1(cx + dx - 2.2)} Z`)
    .join(" ");
  const sails = [
    `M${r1(cx - 40)} ${r1(wy - 17)} L${r1(cx - 24)} ${r1(wy - 33)} L${r1(cx - 18)} ${r1(wy - 15)} Z`,
    `M${r1(cx - 14)} ${r1(wy - 12)} Q${r1(cx - 4)} ${r1(wy - 20)} ${r1(cx - 11)} ${r1(wy - 28)} L${r1(cx + 8)} ${r1(wy - 27)} Q${r1(cx + 15)} ${r1(wy - 20)} ${r1(cx + 6)} ${r1(wy - 12)} Z`,
    `M${r1(cx - 10)} ${r1(wy - 30)} Q${r1(cx - 3)} ${r1(wy - 35)} ${r1(cx - 8)} ${r1(wy - 40)} L${r1(cx + 5)} ${r1(wy - 39)} Q${r1(cx + 10)} ${r1(wy - 35)} ${r1(cx + 4)} ${r1(wy - 30)} Z`,
    `M${r1(cx + 13)} ${r1(wy - 12)} Q${r1(cx + 21)} ${r1(wy - 19)} ${r1(cx + 15)} ${r1(wy - 26)} L${r1(cx + 31)} ${r1(wy - 25)} Q${r1(cx + 37)} ${r1(wy - 19)} ${r1(cx + 29)} ${r1(wy - 12)} Z`,
    `M${r1(cx + 16)} ${r1(wy - 28)} L${r1(cx + 18)} ${r1(wy - 36)} L${r1(cx + 28)} ${r1(wy - 35)} L${r1(cx + 27)} ${r1(wy - 28)} Z`,
    `M${r1(cx + 38)} ${r1(wy - 12)} L${r1(cx + 48)} ${r1(wy - 19)} L${r1(cx + 52)} ${r1(wy - 11)} Z`,
  ].join(" ");
  const rig = [
    `M${r1(cx - 28)} ${r1(wy - 13)} V${r1(wy - 35)}`,
    `M${r1(cx - 2)} ${r1(wy - 9)} V${r1(wy - 43)}`,
    `M${r1(cx + 23)} ${r1(wy - 9)} V${r1(wy - 39)}`,
    `M${r1(cx + 35)} ${r1(wy - 11)} L${r1(cx + 55)} ${r1(wy - 19)}`,
    `M${r1(cx - 28)} ${r1(wy - 35)} L${r1(cx - 2)} ${r1(wy - 43)} L${r1(cx + 23)} ${r1(wy - 39)} L${r1(cx + 55)} ${r1(wy - 19)}`,
    `M${r1(cx - 47)} ${r1(wy - 16)} V${r1(wy - 23)} M${r1(cx - 49.5)} ${r1(wy - 23)} H${r1(cx - 44.5)}`,
  ].join(" ");
  const flag = `M${r1(cx - 2)} ${r1(wy - 43)} L${r1(cx - 20)} ${r1(wy - 41)} L${r1(cx - 15)} ${r1(wy - 39)} L${r1(cx - 20)} ${r1(wy - 37)} L${r1(cx - 2)} ${r1(wy - 38)} Z`;
  return [
    { mark: "shape", path: sails, fill: "paper", tint: "green", line: "solid", weight: 1.0, lens: ["all", "ships"] },
    { mark: "shape", path: hull, fill: "green", tint: "green", line: "solid", weight: 1.35, lens: ["all", "ships"] },
    { mark: "shape", path: gunports, fill: "paper", tint: "gold", line: "solid", weight: 0.75, lens: ["all", "ships"] },
    { mark: "shape", path: rig, tint: "green", line: "solid", weight: 0.9, lens: ["all", "ships"] },
    { mark: "shape", path: flag, fill: "gold", tint: "gold", line: "solid", weight: 0.9, lens: ["all", "ships"] },
  ];
}

function squadronSnowLadyShapes(cx, wy) {
  const r1x = cx - 64;
  const rescueHull = `M${r1(r1x - 13)} ${r1(wy - 8)} L${r1(r1x + 15)} ${r1(wy - 9)} L${r1(r1x + 11)} ${r1(wy - 3)} L${r1(r1x - 10)} ${r1(wy - 3)} Z`;
  const rescueSail = `M${r1(r1x - 9)} ${r1(wy - 10)} L${r1(r1x - 1)} ${r1(wy - 26)} L${r1(r1x + 12)} ${r1(wy - 10)} Z`;
  const p2x = cx - 22;
  const prinHull = `M${r1(p2x - 18)} ${r1(wy - 7)} L${r1(p2x + 19)} ${r1(wy - 8)} L${r1(p2x + 14)} ${r1(wy)} L${r1(p2x - 15)} ${r1(wy)} Z`;
  const prinSail = [
    `M${r1(p2x - 12)} ${r1(wy - 9)} Q${r1(p2x - 5)} ${r1(wy - 17)} ${r1(p2x - 9)} ${r1(wy - 25)} L${r1(p2x + 2)} ${r1(wy - 24)} Q${r1(p2x + 7)} ${r1(wy - 17)} ${r1(p2x + 1)} ${r1(wy - 9)} Z`,
    `M${r1(p2x + 6)} ${r1(wy - 9)} L${r1(p2x + 10)} ${r1(wy - 22)} L${r1(p2x + 20)} ${r1(wy - 9)} Z`,
  ].join(" ");
  const s3x = cx + 26;
  const snowHull = `M${r1(s3x - 23)} ${r1(wy - 9)} L${r1(s3x + 23)} ${r1(wy - 10)} L${r1(s3x + 18)} ${r1(wy)} L${r1(s3x - 19)} ${r1(wy)} Z`;
  const snowSail = [
    `M${r1(s3x - 15)} ${r1(wy - 11)} Q${r1(s3x - 7)} ${r1(wy - 19)} ${r1(s3x - 12)} ${r1(wy - 26)} L${r1(s3x + 1)} ${r1(wy - 25)} Q${r1(s3x + 7)} ${r1(wy - 19)} ${r1(s3x)} ${r1(wy - 11)} Z`,
    `M${r1(s3x - 11)} ${r1(wy - 28)} L${r1(s3x - 9)} ${r1(wy - 36)} L${r1(s3x)} ${r1(wy - 35)} L${r1(s3x - 1)} ${r1(wy - 28)} Z`,
    `M${r1(s3x + 6)} ${r1(wy - 11)} Q${r1(s3x + 14)} ${r1(wy - 18)} ${r1(s3x + 9)} ${r1(wy - 26)} L${r1(s3x + 21)} ${r1(wy - 25)} Q${r1(s3x + 25)} ${r1(wy - 18)} ${r1(s3x + 19)} ${r1(wy - 11)} Z`,
  ].join(" ");
  const f4x = cx + 74;
  const fancyHull = `M${r1(f4x - 14)} ${r1(wy - 8)} L${r1(f4x + 15)} ${r1(wy - 9)} L${r1(f4x + 11)} ${r1(wy - 2)} L${r1(f4x - 11)} ${r1(wy - 2)} Z`;
  const fancySail = [
    `M${r1(f4x - 10)} ${r1(wy - 10)} L${r1(f4x - 6)} ${r1(wy - 22)} L${r1(f4x - 1)} ${r1(wy - 10)} Z`,
    `M${r1(f4x + 2)} ${r1(wy - 10)} L${r1(f4x + 4)} ${r1(wy - 28)} L${r1(f4x + 15)} ${r1(wy - 10)} Z`,
  ].join(" ");
  const masts = [
    `M${r1(r1x)} ${r1(wy - 8)} V${r1(wy - 28)}`,
    `M${r1(p2x - 4)} ${r1(wy - 7)} V${r1(wy - 28)} M${r1(p2x + 10)} ${r1(wy - 7)} V${r1(wy - 24)}`,
    `M${r1(s3x - 6)} ${r1(wy - 9)} V${r1(wy - 39)} M${r1(s3x + 13)} ${r1(wy - 9)} V${r1(wy - 31)}`,
    `M${r1(f4x - 6)} ${r1(wy - 8)} V${r1(wy - 24)} M${r1(f4x + 4)} ${r1(wy - 8)} V${r1(wy - 30)}`,
  ].join(" ");
  return [
    { mark: "shape", path: `${rescueSail} ${fancySail}`, fill: "paper", tint: "teal", line: "solid", weight: 0.9, lens: ["all", "ships"] },
    { mark: "shape", path: `${rescueHull} ${fancyHull}`, fill: "teal", tint: "teal", line: "solid", weight: 1.05, lens: ["all", "ships"] },
    { mark: "shape", path: `${prinSail} ${snowSail}`, fill: "paper", tint: "blue", line: "solid", weight: 1.0, lens: ["all", "ships"] },
    { mark: "shape", path: `${prinHull} ${snowHull}`, fill: "blue", tint: "blue", line: "solid", weight: 1.2, lens: ["all", "ships"] },
    { mark: "shape", path: masts, tint: "blue", line: "solid", weight: 0.85, lens: ["all", "ships"] },
  ];
}

function callaoBattleShapes(cx, wy) {
  const pirateCoords = [
    [cx - 92, wy - 14, 0.54],
    [cx - 73, wy - 10, 0.58],
    [cx - 54, wy - 14, 0.55],
    [cx - 35, wy - 10, 0.60],
    [cx - 78, wy, 0.64],
    [cx - 53, wy, 0.68],
    [cx - 28, wy, 0.72],
  ];
  const pHulls = [];
  const pSails = [];
  for (const [x, y, s] of pirateCoords) {
    pHulls.push(`M${r1(x - 10 * s)} ${r1(y - 4.5 * s)} H${r1(x + 11 * s)} L${r1(x + 8 * s)} ${r1(y)} H${r1(x - 8 * s)} Z`);
    pSails.push(`M${r1(x - 6 * s)} ${r1(y - 5.5 * s)} Q${r1(x + 2 * s)} ${r1(y - 12 * s)} ${r1(x - 1 * s)} ${r1(y - 19 * s)} Q${r1(x + 7 * s)} ${r1(y - 13 * s)} ${r1(x + 8 * s)} ${r1(y - 5.5 * s)} Z`);
  }
  const fx = cx + 2;
  const smokeCloud = [
    `M${r1(fx - 11)} ${r1(wy - 21)} Q${r1(fx - 15)} ${r1(wy - 27)} ${r1(fx - 8)} ${r1(wy - 30)} Q${r1(fx - 5)} ${r1(wy - 36)} ${r1(fx + 2)} ${r1(wy - 33)} Q${r1(fx + 10)} ${r1(wy - 35)} ${r1(fx + 11)} ${r1(wy - 27)} Q${r1(fx + 15)} ${r1(wy - 22)} ${r1(fx + 7)} ${r1(wy - 20)} Q${r1(fx - 2)} ${r1(wy - 18)} ${r1(fx - 11)} ${r1(wy - 21)} Z`,
  ].join(" ");
  const volleyTrails = [
    `M${r1(cx - 17)} ${r1(wy - 8)} Q${r1(cx + 2)} ${r1(wy - 12)} ${r1(cx + 21)} ${r1(wy - 9)}`,
    `M${r1(cx - 15)} ${r1(wy - 14)} Q${r1(cx + 3)} ${r1(wy - 19)} ${r1(cx + 20)} ${r1(wy - 15)}`,
    `M${r1(cx - 13)} ${r1(wy - 5)} L${r1(cx - 4)} ${r1(wy - 6)} M${r1(cx + 8)} ${r1(wy - 12)} L${r1(cx + 18)} ${r1(wy - 12)}`,
  ].join(" ");
  const cannonBalls = [
    circlePath(cx - 1, wy - 10.5, 1.5),
    circlePath(cx + 5, wy - 16.5, 1.5),
  ].join(" ");
  const galleonCoords = [
    [cx + 36, wy, 0.90],
    [cx + 64, wy - 5, 0.84],
    [cx + 90, wy, 0.94],
  ];
  const gHulls = [];
  const gSails = [];
  const gMasts = [];
  for (const [x, y, s] of galleonCoords) {
    gHulls.push(`M${r1(x - 14 * s)} ${r1(y - 7.5 * s)} L${r1(x + 4 * s)} ${r1(y - 8 * s)} L${r1(x + 14 * s)} ${r1(y - 12 * s)} L${r1(x + 11 * s)} ${r1(y)} L${r1(x - 11 * s)} ${r1(y)} Z`);
    gSails.push(
      `M${r1(x - 9 * s)} ${r1(y - 10 * s)} Q${r1(x - 12 * s)} ${r1(y - 17 * s)} ${r1(x - 7 * s)} ${r1(y - 25 * s)} L${r1(x + 6 * s)} ${r1(y - 24 * s)} Q${r1(x + 2 * s)} ${r1(y - 17 * s)} ${r1(x + 5 * s)} ${r1(y - 10 * s)} Z`,
      `M${r1(x - 6 * s)} ${r1(y - 27 * s)} Q${r1(x - 8 * s)} ${r1(y - 31 * s)} ${r1(x - 5 * s)} ${r1(y - 36 * s)} L${r1(x + 5 * s)} ${r1(y - 35 * s)} Q${r1(x + 2 * s)} ${r1(y - 31 * s)} ${r1(x + 4 * s)} ${r1(y - 27 * s)} Z`,
    );
    gMasts.push(`M${r1(x - 1 * s)} ${r1(y - 8 * s)} V${r1(y - 39 * s)} M${r1(x - 12 * s)} ${r1(y - 8 * s)} L${r1(x - 19 * s)} ${r1(y - 13 * s)}`);
  }
  return [
    { mark: "shape", path: pSails.join(" "), fill: "paper", tint: "gold", line: "solid", weight: 0.85, lens: ["all", "ships"] },
    { mark: "shape", path: pHulls.join(" "), fill: "gold", tint: "orange", line: "solid", weight: 0.95, lens: ["all", "ships"] },
    { mark: "shape", path: smokeCloud, fill: "paper", tint: "orange", line: "solid", weight: 0.85, lens: ["all", "ships"] },
    { mark: "shape", path: volleyTrails, tint: "red", line: "dotted", weight: 1.05, lens: ["all", "ships"] },
    { mark: "shape", path: cannonBalls, fill: "red", tint: "red", line: "solid", weight: 0.8, lens: ["all", "ships"] },
    { mark: "shape", path: gSails.join(" "), fill: "paper", tint: "orange", line: "solid", weight: 0.95, lens: ["all", "ships"] },
    { mark: "shape", path: gHulls.join(" "), fill: "orange", tint: "red", line: "solid", weight: 1.15, lens: ["all", "ships"] },
    { mark: "shape", path: gMasts.join(" "), tint: "red", line: "solid", weight: 0.8, lens: ["all", "ships"] },
  ];
}

function bretagneAndWreckShapes(cx, wy) {
  const bx = cx - 22;
  const bretHull = `M${r1(bx - 18)} ${r1(wy - 9)} L${r1(bx + 18)} ${r1(wy - 10)} L${r1(bx + 14)} ${r1(wy)} L${r1(bx - 15)} ${r1(wy)} Z`;
  const bretSails = [
    `M${r1(bx - 12)} ${r1(wy - 11)} Q${r1(bx - 5)} ${r1(wy - 19)} ${r1(bx - 10)} ${r1(wy - 28)} L${r1(bx + 1)} ${r1(wy - 27)} Q${r1(bx + 6)} ${r1(wy - 19)} ${r1(bx)} ${r1(wy - 11)} Z`,
    `M${r1(bx + 5)} ${r1(wy - 11)} Q${r1(bx + 11)} ${r1(wy - 18)} ${r1(bx + 7)} ${r1(wy - 25)} L${r1(bx + 16)} ${r1(wy - 24)} Q${r1(bx + 20)} ${r1(wy - 18)} ${r1(bx + 15)} ${r1(wy - 11)} Z`,
    `M${r1(bx - 9)} ${r1(wy - 30)} L${r1(bx - 7)} ${r1(wy - 36)} L${r1(bx + 1)} ${r1(wy - 35)} L${r1(bx)} ${r1(wy - 30)} Z`,
  ].join(" ");
  const consorts = [
    [cx - 94, wy - 8, 0.72],
    [cx - 72, wy - 1, 0.80],
    [cx - 50, wy - 7, 0.74],
  ];
  const fHulls = [bretHull];
  const fSails = [bretSails];
  const fMasts = [`M${r1(bx - 5)} ${r1(wy - 9)} V${r1(wy - 39)} M${r1(bx + 10)} ${r1(wy - 9)} V${r1(wy - 29)}`];
  for (const [x, y, s] of consorts) {
    fHulls.push(`M${r1(x - 12 * s)} ${r1(y - 6 * s)} L${r1(x + 13 * s)} ${r1(y - 8 * s)} L${r1(x + 10 * s)} ${r1(y)} L${r1(x - 10 * s)} ${r1(y)} Z`);
    fSails.push(`M${r1(x - 7 * s)} ${r1(y - 8 * s)} Q${r1(x - 1 * s)} ${r1(y - 16 * s)} ${r1(x - 5 * s)} ${r1(y - 24 * s)} L${r1(x + 5 * s)} ${r1(y - 23 * s)} Q${r1(x + 10 * s)} ${r1(y - 16 * s)} ${r1(x + 4 * s)} ${r1(y - 8 * s)} Z`);
    fMasts.push(`M${r1(x - 1 * s)} ${r1(y - 7 * s)} V${r1(y - 27 * s)}`);
  }
  const squall = [
    `M${r1(cx + 12)} ${r1(wy - 36)} L${r1(cx + 2)} ${r1(wy - 6)}`,
    `M${r1(cx + 21)} ${r1(wy - 38)} L${r1(cx + 11)} ${r1(wy - 8)}`,
    `M${r1(cx + 29)} ${r1(wy - 35)} L${r1(cx + 22)} ${r1(wy - 14)}`,
  ].join(" ");
  const sx = cx + 60;
  const wreckHull = `M${r1(sx - 24)} ${r1(wy - 14)} L${r1(sx + 20)} ${r1(wy - 2)} L${r1(sx + 13)} ${r1(wy + 3)} L${r1(sx - 22)} ${r1(wy - 5)} Z`;
  const tornSail = `M${r1(sx - 4)} ${r1(wy - 18)} L${r1(sx + 18)} ${r1(wy - 28)} L${r1(sx + 25)} ${r1(wy - 12)} L${r1(sx + 15)} ${r1(wy - 14)} L${r1(sx + 11)} ${r1(wy - 7)} Z`;
  const snappedMast = [
    `M${r1(sx - 3)} ${r1(wy - 8)} L${r1(sx - 11)} ${r1(wy - 29)}`,
    `M${r1(sx - 11)} ${r1(wy - 29)} L${r1(sx + 20)} ${r1(wy - 28)}`,
    `M${r1(sx - 32)} ${r1(wy)} Q${r1(sx - 18)} ${r1(wy - 12)} ${r1(sx - 8)} ${r1(wy - 2)} Q${r1(sx + 6)} ${r1(wy - 13)} ${r1(sx + 22)} ${r1(wy - 2)} Q${r1(sx + 32)} ${r1(wy - 10)} ${r1(sx + 36)} ${r1(wy + 1)}`,
  ].join(" ");
  return [
    { mark: "shape", path: fSails.join(" "), fill: "paper", tint: "rose", line: "solid", weight: 0.95, lens: ["all", "ships", "clues"] },
    { mark: "shape", path: fHulls.join(" "), fill: "rose", tint: "rose", line: "solid", weight: 1.15, lens: ["all", "ships", "clues"] },
    { mark: "shape", path: fMasts.join(" "), tint: "rose", line: "solid", weight: 0.85, lens: ["all", "ships", "clues"] },
    { mark: "shape", path: squall, tint: "red", line: "dashed", weight: 1.1, lens: ["all", "ships", "clues"] },
    { mark: "shape", path: tornSail, fill: "paper", tint: "red", line: "solid", weight: 1.0, lens: ["all", "ships", "clues"] },
    { mark: "shape", path: wreckHull, fill: "red", tint: "red", line: "solid", weight: 1.25, lens: ["all", "ships", "clues"] },
    { mark: "shape", path: snappedMast, tint: "red", line: "solid", weight: 1.15, lens: ["all", "ships", "clues"] },
  ];
}

// =============================================================================
// SECTION II — ENGRAVED ASTROLABE TIME-SEAM SPINE & 6 ICONIC EMBLEMS (cx=700)
// =============================================================================

function astrolabeSpineBrackets(cx, rowCenters) {
  const segs = [];
  const xL = cx - 42;
  const xR = cx + 42;
  segs.push(
    `M${xL} 468 V459 H${r1(xL + 8)}`,
    `M${xR} 468 V459 H${r1(xR - 8)}`,
    `M${xL} 826 V835 H${r1(xL + 8)}`,
    `M${xR} 826 V835 H${r1(xR - 8)}`,
  );
  for (let i = 0; i < rowCenters.length - 1; i++) {
    const ym = (rowCenters[i] + rowCenters[i + 1]) / 2;
    segs.push(
      `M${xL} ${r1(ym - 14)} V${r1(ym + 14)} M${xL} ${r1(ym)} H${r1(xL + 6)}`,
      `M${xR} ${r1(ym - 14)} V${r1(ym + 14)} M${xR} ${r1(ym)} H${r1(xR - 6)}`,
    );
  }
  return [
    { mark: "shape", path: segs.join(" "), tint: "gold", line: "solid", weight: 0.9 },
  ];
}

function wristwatchEmblem(cx, cy) {
  const straps = [
    `M${r1(cx - 10)} ${r1(cy - 27)} H${r1(cx + 10)} L${r1(cx + 7.5)} ${r1(cy - 18)} H${r1(cx - 7.5)} Z`,
    `M${r1(cx - 7.5)} ${r1(cy + 18)} H${r1(cx + 7.5)} L${r1(cx + 10)} ${r1(cy + 27)} H${r1(cx - 10)} Z`,
    `M${r1(cx + 20.5)} ${r1(cy - 3.2)} H${r1(cx + 25)} V${r1(cy + 3.2)} H${r1(cx + 20.5)} Z`,
  ].join(" ");
  const ticks = [];
  for (let i = 0; i < 12; i++) {
    const a = i * 30 - 90;
    const r0 = i % 3 === 0 ? 13.0 : 15.0;
    const p0 = polar(cx, cy, r0, a);
    const p1 = polar(cx, cy, 17.8, a);
    ticks.push(`M${p0[0]} ${p0[1]} L${p1[0]} ${p1[1]}`);
  }
  const phantomHands = `M${r1(cx - 8)} ${r1(cy - 6.5)} L${r1(cx)} ${r1(cy)} L${r1(cx + 9.5)} ${r1(cy - 5.5)}`;
  const glassCrack = `M${r1(cx - 12)} ${r1(cy + 12)} L${r1(cx - 3)} ${r1(cy + 3)} L${r1(cx + 2.5)} ${r1(cy - 1)} L${r1(cx + 11)} ${r1(cy - 12)}`;
  return [
    { mark: "shape", path: straps, fill: "gold", tint: "gold", line: "solid", weight: 1.05, lens: ["all", "clues", "confession"] },
    { mark: "shape", path: circlePath(cx, cy, 21.5), fill: "paper", tint: "violet", line: "solid", weight: 1.55, lens: ["all", "clues", "confession"] },
    { mark: "shape", path: circlePath(cx, cy, 18.2), tint: "violet", line: "solid", weight: 0.75, lens: ["all", "clues", "confession"] },
    { mark: "shape", path: ticks.join(" "), tint: "violet", line: "solid", weight: 0.95, lens: ["all", "clues", "confession"] },
    { mark: "shape", path: phantomHands, tint: "violet", line: "dashed", weight: 1.2, lens: ["all", "clues", "confession"] },
    { mark: "shape", path: glassCrack, tint: "rose", line: "solid", weight: 1.15, lens: ["all", "clues", "confession"] },
    { mark: "shape", path: circlePath(cx, cy, 2.6), fill: "paper", tint: "rose", line: "solid", weight: 1.05, lens: ["all", "clues", "confession"] },
  ];
}

function twinCabinetsEmblem(cx, cy) {
  const outer = `M${r1(cx - 27)} ${r1(cy - 22)} H${r1(cx + 27)} V${r1(cy + 22)} H${r1(cx - 27)} Z`;
  const leftDoor = `M${r1(cx - 25)} ${r1(cy - 20)} H${r1(cx - 1.5)} V${r1(cy + 20)} H${r1(cx - 25)} Z`;
  const rightDoor = `M${r1(cx + 1.5)} ${r1(cy - 20)} H${r1(cx + 25)} V${r1(cy + 20)} H${r1(cx + 1.5)} Z`;
  const detail = [
    `M${r1(cx - 30)} ${r1(cy - 22)} H${r1(cx + 30)} M${r1(cx - 30)} ${r1(cy + 22)} H${r1(cx + 30)}`,
    `M${r1(cx)} ${r1(cy - 22)} V${r1(cy + 22)}`,
    `M${r1(cx - 21)} ${r1(cy + 14)} V${r1(cy - 6)} Q${r1(cx - 13)} ${r1(cy - 17)} ${r1(cx - 5)} ${r1(cy - 6)} V${r1(cy + 14)} Z`,
    `M${r1(cx + 5)} ${r1(cy + 14)} V${r1(cy - 6)} Q${r1(cx + 13)} ${r1(cy - 17)} ${r1(cx + 21)} ${r1(cy - 6)} V${r1(cy + 14)} Z`,
    circlePath(cx - 13, cy + 1, 2.4),
    `M${r1(cx - 13)} ${r1(cy + 3.4)} L${r1(cx - 14.8)} ${r1(cy + 9)} H${r1(cx - 11.2)} Z`,
    circlePath(cx + 13, cy + 1, 2.4),
    `M${r1(cx + 13)} ${r1(cy + 3.4)} L${r1(cx + 11.2)} ${r1(cy + 9)} H${r1(cx + 14.8)} Z`,
  ].join(" ");
  return [
    { mark: "shape", path: outer, fill: "paper", tint: "green", line: "solid", weight: 1.45, lens: ["all", "confession", "clues"] },
    { mark: "shape", path: leftDoor, fill: "green", tint: "green", line: "solid", weight: 0.9, lens: ["all", "confession", "clues"] },
    { mark: "shape", path: rightDoor, fill: "violet", tint: "violet", line: "solid", weight: 0.9, lens: ["all", "confession", "clues"] },
    { mark: "shape", path: detail, tint: "green", line: "solid", weight: 0.95, lens: ["all", "confession", "clues"] },
  ];
}

function compassRoseEmblem(cx, cy) {
  const ordDark = [];
  const ordLight = [];
  for (const ang of [-45, 45, 135, 225]) {
    const tip = polar(cx, cy, 21.0, ang);
    const l = polar(cx, cy, 5.6, ang - 45);
    const r = polar(cx, cy, 5.6, ang + 45);
    ordDark.push(`M${cx} ${cy} L${tip[0]} ${tip[1]} L${r[0]} ${r[1]} Z`);
    ordLight.push(`M${cx} ${cy} L${tip[0]} ${tip[1]} L${l[0]} ${l[1]} Z`);
  }
  const cardDark = [];
  const cardLight = [];
  for (const ang of [-90, 0, 90, 180]) {
    const tip = polar(cx, cy, 28.5, ang);
    const l = polar(cx, cy, 6.8, ang - 45);
    const r = polar(cx, cy, 6.8, ang + 45);
    cardDark.push(`M${cx} ${cy} L${tip[0]} ${tip[1]} L${r[0]} ${r[1]} Z`);
    cardLight.push(`M${cx} ${cy} L${tip[0]} ${tip[1]} L${l[0]} ${l[1]} Z`);
  }
  return [
    { mark: "shape", path: circlePath(cx, cy, 29), fill: "paper", tint: "gold", line: "solid", weight: 1.45, lens: ["all", "clues", "confession"] },
    { mark: "shape", path: circlePath(cx, cy, 24), tint: "gold", line: "dotted", weight: 0.95, lens: ["all", "clues", "confession"] },
    { mark: "shape", path: ordLight.join(" "), fill: "paper", tint: "blue", line: "solid", weight: 0.8, lens: ["all", "clues", "confession"] },
    { mark: "shape", path: ordDark.join(" "), fill: "blue", tint: "blue", line: "solid", weight: 0.9, lens: ["all", "clues", "confession"] },
    { mark: "shape", path: cardLight.join(" "), fill: "paper", tint: "gold", line: "solid", weight: 0.95, lens: ["all", "clues", "confession"] },
    { mark: "shape", path: cardDark.join(" "), fill: "gold", tint: "gold", line: "solid", weight: 1.05, lens: ["all", "clues", "confession"] },
    { mark: "shape", path: circlePath(cx, cy, 3.8), fill: "paper", tint: "red", line: "solid", weight: 1.2, lens: ["all", "clues", "confession"] },
  ];
}

function caveMusketEmblem(cx, cy) {
  const caveOuter = [
    `M${r1(cx - 29)} ${r1(cy + 20)}`,
    `L${r1(cx - 27)} ${r1(cy - 3)}`,
    `Q${r1(cx - 24)} ${r1(cy - 24)} ${r1(cx)} ${r1(cy - 25)}`,
    `Q${r1(cx + 24)} ${r1(cy - 24)} ${r1(cx + 27)} ${r1(cy - 3)}`,
    `L${r1(cx + 29)} ${r1(cy + 20)}`,
    "Z",
  ].join(" ");
  const caveRim = [
    `M${r1(cx - 24)} ${r1(cy + 19)} L${r1(cx - 22)} ${r1(cy - 2)} Q${r1(cx - 19)} ${r1(cy - 18)} ${r1(cx)} ${r1(cy - 19)} Q${r1(cx + 19)} ${r1(cy - 18)} ${r1(cx + 22)} ${r1(cy - 2)} L${r1(cx + 24)} ${r1(cy + 19)}`,
    `M${r1(cx - 15)} ${r1(cy - 14)} L${r1(cx - 5)} ${r1(cy - 12)} M${r1(cx + 4)} ${r1(cy - 14)} L${r1(cx + 14)} ${r1(cy - 12)}`,
    `M${r1(cx - 29)} ${r1(cy + 20)} H${r1(cx + 29)}`,
  ].join(" ");
  const stock = [
    `M${r1(cx - 22)} ${r1(cy + 14)}`,
    `L${r1(cx - 20)} ${r1(cy + 4.5)}`,
    `L${r1(cx - 8)} ${r1(cy + 2)}`,
    `L${r1(cx + 4)} ${r1(cy - 3)}`,
    `L${r1(cx + 5.5)} ${r1(cy + 1)}`,
    `L${r1(cx - 7)} ${r1(cy + 6.5)}`,
    `L${r1(cx - 15.5)} ${r1(cy + 15)}`,
    "Z",
  ].join(" ");
  const barrel = [
    `M${r1(cx - 6)} ${r1(cy + 1.5)} L${r1(cx + 22)} ${r1(cy - 10.5)}`,
    `M${r1(cx - 5)} ${r1(cy + 3.8)} L${r1(cx + 23)} ${r1(cy - 8.2)}`,
    `M${r1(cx - 5)} ${r1(cy + 1)} L${r1(cx - 7.5)} ${r1(cy - 4.5)} L${r1(cx - 3)} ${r1(cy - 5.5)}`,
    `M${r1(cx - 7)} ${r1(cy + 6.5)} Q${r1(cx - 4)} ${r1(cy + 10.5)} ${r1(cx - 0.5)} ${r1(cy + 4.5)}`,
  ].join(" ");
  const emptyPan = circlePath(cx + 23, cy - 9.4, 2.6);
  return [
    { mark: "shape", path: caveOuter, fill: "paper", tint: "gold", line: "solid", weight: 1.45, lens: ["all", "clues", "confession"] },
    { mark: "shape", path: caveRim, tint: "gold", line: "solid", weight: 0.85, lens: ["all", "clues", "confession"] },
    { mark: "shape", path: stock, fill: "orange", tint: "orange", line: "solid", weight: 1.05, lens: ["all", "clues", "confession"] },
    { mark: "shape", path: barrel, tint: "gold", line: "solid", weight: 1.3, lens: ["all", "clues", "confession"] },
    { mark: "shape", path: emptyPan, fill: "paper", tint: "red", line: "solid", weight: 1.1, lens: ["all", "clues", "confession"] },
  ];
}

function bearingNorthEmblem(cx, cy) {
  const octPts = Array.from({ length: 8 }, (_, i) => polar(cx, cy, 23, i * 45 + 22.5));
  const oct = `M${octPts[0][0]} ${octPts[0][1]} ` + octPts.slice(1).map((p) => `L${p[0]} ${p[1]}`).join(" ") + " Z";
  const northSpear = `M${cx} ${r1(cy - 18)} L${r1(cx + 6)} ${cy} L${cx} ${r1(cy - 3.2)} L${r1(cx - 6)} ${cy} Z`;
  const southTail = `M${cx} ${r1(cy + 18)} L${r1(cx + 5.2)} ${cy} L${cx} ${r1(cy + 3.2)} L${r1(cx - 5.2)} ${cy} Z`;
  const cross = [
    `M${r1(cx - 18)} ${cy} H${r1(cx - 7.5)} M${r1(cx + 7.5)} ${cy} H${r1(cx + 18)}`,
    `M${r1(cx + 7.5)} ${r1(cy - 8.5)} V${r1(cy - 14.5)} L${r1(cx + 12)} ${r1(cy - 8.5)} V${r1(cy - 14.5)}`,
  ].join(" ");
  return [
    { mark: "shape", path: oct, fill: "paper", tint: "teal", line: "solid", weight: 1.5, lens: ["all", "clues", "confession"] },
    { mark: "shape", path: circlePath(cx, cy, 18), tint: "teal", line: "dotted", weight: 0.85, lens: ["all", "clues", "confession"] },
    { mark: "shape", path: southTail, fill: "paper", tint: "teal", line: "solid", weight: 1.0, lens: ["all", "clues", "confession"] },
    { mark: "shape", path: northSpear, fill: "teal", tint: "teal", line: "solid", weight: 1.1, lens: ["all", "clues", "confession"] },
    { mark: "shape", path: cross, tint: "teal", line: "solid", weight: 0.95, lens: ["all", "clues", "confession"] },
    { mark: "shape", path: circlePath(cx, cy, 2.5), fill: "gold", tint: "teal", line: "solid", weight: 0.9, lens: ["all", "clues", "confession"] },
  ];
}

function openLoopEmblem(cx, cy) {
  const openBand = annularBandPath(cx, cy, 14.5, 22.5, 24, 304, 36);
  const tip = polar(cx, cy, 18.5, 318);
  const b1 = polar(cx, cy, 25.0, 302);
  const b2 = polar(cx, cy, 12.0, 302);
  const arrowHead = `M${tip[0]} ${tip[1]} L${b1[0]} ${b1[1]} L${b2[0]} ${b2[1]} Z`;
  const gapTicks = [
    `M${polar(cx, cy, 12.5, 24).join(" ")} L${polar(cx, cy, 24.5, 24).join(" ")}`,
    `M${cx} ${r1(cy - 6.5)} L${r1(cx + 6.5)} ${cy} L${cx} ${r1(cy + 6.5)} L${r1(cx - 6.5)} ${cy} Z`,
  ].join(" ");
  const closedBridge = openArcStrokePath(cx, cy, 18.5, -40, 22, 16);
  return [
    { mark: "shape", path: circlePath(cx, cy, 22.8), fill: "paper", tint: "violet", line: "none", lens: ["all", "clues", "confession"] },
    { mark: "shape", path: openBand, fill: "violet", tint: "violet", line: "solid", weight: 1.25, lens: ["all", "clues", "confession"], when: { hypothesis: "closed-loop", tint: "rose", weight: 1.55 } },
    { mark: "shape", path: arrowHead, fill: "rose", tint: "rose", line: "solid", weight: 1.05, lens: ["all", "clues", "confession"] },
    { mark: "shape", path: gapTicks, tint: "rose", line: "solid", weight: 1.05, lens: ["all", "clues", "confession"] },
    { mark: "shape", path: closedBridge, tint: "red", line: "dashed", weight: 2.1, lens: ["all", "clues"], when: { hypothesis: "closed-loop", show: "only" } },
  ];
}

// =============================================================================
// SECTION III — FOOTER MOTIFS (Open Flight Crest & Pearl Islands Scallop)
// =============================================================================

function openReturnCrestShapes(cx, cy) {
  const openRing = openArcStrokePath(cx, cy, 21, 35, 325, 28);
  const closedArc = openArcStrokePath(cx, cy, 21, -32, 32, 12);
  const plane = [
    `M${r1(cx - 13)} ${r1(cy + 4)}`,
    `L${r1(cx + 14)} ${r1(cy - 6)}`,
    `L${r1(cx + 3)} ${r1(cy + 2)}`,
    `L${r1(cx + 8)} ${r1(cy + 11)}`,
    `L${r1(cx - 2)} ${r1(cy + 4)}`,
    `L${r1(cx - 9)} ${r1(cy + 9)}`,
    "Z",
  ].join(" ");
  const horizon = `M${r1(cx - 18)} ${r1(cy + 13)} Q${r1(cx)} ${r1(cy + 9)} ${r1(cx + 18)} ${r1(cy + 13)}`;
  return [
    { mark: "shape", path: circlePath(cx, cy, 22), fill: "paper", tint: "gold", line: "none" },
    { mark: "shape", path: openRing, tint: "gold", line: "solid", weight: 1.5, when: { hypothesis: "closed-loop", tint: "rose" } },
    { mark: "shape", path: closedArc, tint: "red", line: "dashed", weight: 1.8, when: { hypothesis: "closed-loop", show: "only" } },
    { mark: "shape", path: plane, fill: "rose", tint: "rose", line: "solid", weight: 1.05 },
    { mark: "shape", path: horizon, tint: "blue", line: "dotted", weight: 1.0 },
  ];
}

function pearlIslandsShellShapes(cx, cy) {
  const shell = [
    `M${r1(cx - 8)} ${r1(cy + 16)}`,
    `L${r1(cx - 25)} ${r1(cy - 2)}`,
    `Q${r1(cx - 23)} ${r1(cy - 17)} ${r1(cx - 11)} ${r1(cy - 19)}`,
    `Q${r1(cx)} ${r1(cy - 24)} ${r1(cx + 11)} ${r1(cy - 19)}`,
    `Q${r1(cx + 23)} ${r1(cy - 17)} ${r1(cx + 25)} ${r1(cy - 2)}`,
    `L${r1(cx + 8)} ${r1(cy + 16)}`,
    "Z",
  ].join(" ");
  const ribs = [
    `M${r1(cx)} ${r1(cy + 14)} L${r1(cx - 19)} ${r1(cy - 6)}`,
    `M${r1(cx)} ${r1(cy + 14)} L${r1(cx - 10)} ${r1(cy - 15)}`,
    `M${r1(cx)} ${r1(cy + 14)} V${r1(cy - 18)}`,
    `M${r1(cx)} ${r1(cy + 14)} L${r1(cx + 10)} ${r1(cy - 15)}`,
    `M${r1(cx)} ${r1(cy + 14)} L${r1(cx + 19)} ${r1(cy - 6)}`,
    `M${r1(cx)} ${r1(cy - 15)} V${r1(cy - 9)} M${r1(cx - 3)} ${r1(cy - 12)} H${r1(cx + 3)}`,
  ].join(" ");
  const pearls = [
    circlePath(cx - 9, cy + 1, 3.8),
    circlePath(cx, cy - 3, 4.4),
    circlePath(cx + 9, cy + 1, 3.8),
  ].join(" ");
  const waves = `M${r1(cx - 26)} ${r1(cy + 19)} Q${r1(cx - 13)} ${r1(cy + 15)} ${r1(cx)} ${r1(cy + 19)} Q${r1(cx + 13)} ${r1(cy + 23)} ${r1(cx + 26)} ${r1(cy + 19)}`;
  return [
    { mark: "shape", path: shell, fill: "gold", tint: "gold", line: "solid", weight: 1.3, lens: ["all", "ships", "clues"] },
    { mark: "shape", path: ribs, tint: "gold", line: "solid", weight: 0.85, lens: ["all", "ships", "clues"] },
    { mark: "shape", path: pearls, fill: "paper", tint: "gold", line: "solid", weight: 1.15, lens: ["all", "ships", "clues"] },
    { mark: "shape", path: waves, tint: "teal", line: "solid", weight: 1.05, lens: ["all", "ships", "clues"] },
  ];
}

// =============================================================================
// PURE VISUAL LAYOUT MAPS (positions, boxes, shapes, tints, weights, routes)
// =============================================================================

const POSTURE_BADGE_LAYOUT = {
  all: {
    box: [924, 64, 213, 58],
    shape: "box",
    tint: "gold",
    weight: 1.75,
    size: 12.5,
    when: { hypothesis: "closed-loop", weight: 1.0, alpha: 0.45 },
  },
  "closed-loop": {
    box: [1153, 64, 213, 58],
    shape: "box",
    tint: "rose",
    line: "dashed",
    weight: 1.35,
    size: 12.5,
    when: { hypothesis: "closed-loop", tint: "red", line: "solid", weight: 2.2 },
  },
};

const CARD_LAYOUT = {
  // Stream 1
  "sh-santa-charita": { box: [36, 234, 236, 46], shape: "round", tint: "blue", size: 11.5 },
  "sh-new-ark": { box: [309, 234, 236, 46], shape: "box", tint: "blue", size: 11.5 },
  "sh-windward": { box: [582, 234, 236, 46], shape: "round", tint: "teal", weight: 1.4, size: 11.5 },
  "sh-magdelena": { box: [855, 234, 236, 46], shape: "box", tint: "blue", size: 11.5 },
  "sh-castillo": { box: [1128, 234, 236, 46], shape: "box", line: "dashed", tint: "red", size: 11.5 },
  // Stream 2
  "sh-vincente-sabina": { box: [36, 360, 302, 48], shape: "round", tint: "green", weight: 1.45, size: 11.5 },
  "sh-snow-lady": { box: [378, 360, 302, 48], shape: "box", tint: "blue", size: 11.5 },
  "sh-pacific-seven": { box: [720, 360, 302, 48], shape: "round", tint: "orange", size: 11.5 },
  "sh-solo-sloop": { box: [1062, 360, 302, 48], shape: "box", line: "dashed", tint: "red", size: 11.5 },
  // Confession Left Column
  "cl-preface-michet": { box: [34, 458, 546, 54], shape: "page", align: "left", tint: "red", size: 11.5 },
  "cl-sabina-swap": { box: [34, 523, 546, 54], shape: "page", align: "left", tint: "green", size: 11.5 },
  "cl-jaime-stowaway": { box: [34, 588, 546, 54], shape: "page", align: "left", tint: "orange", size: 11.5 },
  "cl-dobkin-vote": { box: [34, 653, 546, 54], shape: "page", align: "left", tint: "gold", size: 11.5 },
  "cl-azuka-papers": { box: [34, 718, 546, 54], shape: "page", align: "left", tint: "teal", size: 11.5 },
  "cl-capo-casuistry": { box: [34, 783, 546, 54], shape: "page", align: "left", tint: "red", size: 11.5 },
  // Time-Seam Right Column
  "cl-chicken-loop": { box: [820, 458, 546, 54], shape: "round", align: "left", tint: "violet", size: 11.5, when: { hypothesis: "closed-loop", tint: "rose", weight: 2.3 } },
  "cl-parish-name-slip": { box: [820, 523, 546, 54], shape: "round", align: "left", tint: "violet", size: 11.5 },
  "cl-lesage-hole": { box: [820, 588, 546, 54], shape: "round", align: "left", tint: "rose", size: 11.5, when: { hypothesis: "closed-loop", tint: "red", weight: 2.3 } },
  "cl-valentin-musket": { box: [820, 653, 546, 54], shape: "round", align: "left", tint: "gold", size: 11.5, when: { hypothesis: "closed-loop", tint: "rose", weight: 2.3 } },
  "cl-hoodahs-slip": { box: [820, 718, 546, 54], shape: "round", align: "left", tint: "teal", size: 11.5 },
  "cl-anachronisms": { box: [820, 783, 546, 54], shape: "round", align: "left", tint: "violet", size: 11.5 },
  // Footer
  "hyp-banner-open": { box: [110, 870, 566, 56], shape: "box", align: "left", tint: "gold", weight: 1.35, size: 11.5, when: { hypothesis: "closed-loop", show: "hide" } },
  "hyp-banner-closed": { box: [110, 870, 566, 56], shape: "box", align: "left", tint: "rose", line: "dashed", weight: 1.6, size: 11.5, when: { hypothesis: "closed-loop", show: "only" } },
  "cl-burt-pearls": { box: [792, 870, 574, 56], shape: "round", align: "left", tint: "gold", weight: 1.35, size: 11.5 },
};

const LINK_LAYOUT = {
  "blnk-01-sh-santa-charita-to-sh-new-ark": { bend: "straight", arrow: "end", tint: "blue", weight: 1.35 },
  "blnk-02-sh-new-ark-to-sh-windward": { bend: "straight", arrow: "end", tint: "teal", weight: 1.35 },
  "blnk-03-sh-windward-to-sh-magdelena": { bend: "straight", arrow: "end", tint: "blue", weight: 1.35 },
  "blnk-04-sh-magdelena-to-sh-castillo": { bend: "straight", arrow: "end", tint: "red", weight: 1.35 },
  "blnk-05-sh-vincente-sabina-to-sh-snow-lady": { bend: "straight", arrow: "end", tint: "blue", weight: 1.35 },
  "blnk-06-sh-snow-lady-to-sh-pacific-seven": { bend: "straight", arrow: "end", tint: "orange", weight: 1.35 },
  "blnk-07-sh-pacific-seven-to-sh-solo-sloop": { bend: "straight", arrow: "end", tint: "red", weight: 1.35 },
  "blnk-08-cl-preface-michet-to-cl-chicken-loop": { bend: "straight", arrow: "both", tint: "red", line: "dotted", weight: 1.25 },
  "blnk-09-cl-sabina-swap-to-cl-parish-name-slip": { bend: "straight", arrow: "both", tint: "green", line: "dotted", weight: 1.25 },
  "blnk-10-cl-jaime-stowaway-to-cl-lesage-hole": { bend: "straight", arrow: "both", tint: "rose", line: "dotted", weight: 1.25 },
  "blnk-11-cl-dobkin-vote-to-cl-valentin-musket": { bend: "straight", arrow: "both", tint: "gold", line: "dotted", weight: 1.25 },
  "blnk-12-cl-azuka-papers-to-cl-hoodahs-slip": { bend: "straight", arrow: "both", tint: "teal", line: "dotted", weight: 1.25 },
  "blnk-13-cl-capo-casuistry-to-cl-anachronisms": { bend: "straight", arrow: "both", tint: "violet", line: "dotted", weight: 1.25 },
  "blnk-14-sh-santa-charita-to-cl-burt-pearls": { via: [[26, 257], [26, 933], [1079, 933]], bend: "elbow", arrow: "end", tint: "gold", line: "dashed", weight: 1.4 },
  "blnk-15-sh-castillo-to-cl-jaime-stowaway": { via: [[1375, 257], [1375, 417], [30, 417], [30, 615]], bend: "elbow", arrow: "end", tint: "orange", line: "dashed", weight: 1.4 },
  "blnk-16-sh-solo-sloop-to-cl-lesage-hole": { via: [[1370, 384], [1370, 615]], bend: "elbow", arrow: "end", tint: "rose", line: "dashed", weight: 1.4 },
};

const HEADING_LAYOUT = {
  "hd-key": { at: [470, 42], style: "heading", anchor: "start", size: 11.5 },
  "hd-readings": { at: [924, 42], style: "heading", anchor: "start", tint: "rose", size: 11.5 },
  "cap-readings": { at: [1145, 142], style: "caption", anchor: "middle", tint: "rose", size: 11.5 },
  "hd-sec1": { at: [700, 176], style: "heading", anchor: "middle", tint: "blue", size: 12 },
  "cap-sec1": { at: [700, 299], style: "caption", anchor: "middle", tint: "blue", size: 11 },
  "hd-sec2": { at: [700, 430], style: "heading", anchor: "middle", tint: "red", size: 12 },
  "cap-sec2-left": { at: [307, 447], style: "caption", anchor: "middle", tint: "red", size: 11 },
  "cap-sec2-mid": { at: [700, 447], style: "caption", anchor: "middle", tint: "gold", size: 11 },
  "cap-sec2-right": { at: [1093, 447], style: "caption", anchor: "middle", tint: "violet", size: 11 },
  "hd-sec3": { at: [700, 857], style: "heading", anchor: "middle", tint: "gold", size: 12 },
};

const KEY_ITEM_STYLE = {
  "key-1": { tint: "blue" },
  "key-2": { tint: "orange" },
  "key-3": { tint: "green" },
  "key-4": { tint: "red" },
  "key-5": { tint: "gold" },
  "key-6": { tint: "violet" },
  "key-7": { line: "solid", arrow: true, tint: "blue" },
  "key-8": { line: "dashed", arrow: true, tint: "rose" },
};

const REGION_BOX = {
  "bd-reg-ships": [34, 166, 1332, 246],
  "bd-reg-confession": [34, 424, 1332, 416],
  "bd-reg-footer": [34, 850, 1332, 80],
};

const TOUR_TINT = ["#235480", "#874009", "#9a2d22", "#623878"];

// =============================================================================
// MAIN BUILDER
// =============================================================================

function buildLedgerBoard(outBase) {
  const dir = resolveSheetDir("pirate-freedom-board", outBase);
  const { group, sheet, buildSourceIndex } = loadPirateFreedomSheet("pirate-freedom-board");
  const st = group.structures;
  const src = buildSourceIndex(sheet.sources);

  const scopedItems = scopeFilter(st.items, sheet.scope.item_ids);
  const itemCardMark = (item) => {
    const lay = CARD_LAYOUT[item.id];
    if (!lay) throw new Error(`Missing CARD_LAYOUT for ${item.id}`);
    const { box, when, ...style } = lay;
    return {
      mark: "card",
      id: item.id,
      name: item.name,
      box,
      title: item.title,
      text: item.text,
      ...style,
      locator: item.locator,
      note: item.note,
      refs: src.refs(item.refs),
      ...(item.lens_ids ? { lens: item.lens_ids } : {}),
      ...(when ? { when } : {}),
    };
  };

  const linkMark = (lk) => {
    const lay = LINK_LAYOUT[lk.id];
    if (!lay) throw new Error(`Missing LINK_LAYOUT for ${lk.id}`);
    return {
      mark: "link",
      from: lk.from_id,
      to: lk.to_id,
      ...(lay.via ? { via: lay.via } : {}),
      bend: lay.bend,
      arrow: lay.arrow,
      tint: lay.tint,
      ...(lay.line ? { line: lay.line } : {}),
      weight: lay.weight,
      ...(lk.lens_ids ? { lens: lk.lens_ids } : {}),
      ...(lk.focus_item_id ? { onFocus: lk.focus_item_id } : {}),
    };
  };

  const spec = [];

  // LAYER 1: OPEN-PARCHMENT RULES & SCULPTED MARITIME / TIME-SEAM MOTIFS
  spec.push(
    { mark: "rule", points: [[470, 52], [902, 52]], tint: "gold", line: "dotted", weight: 1.1 },
    { mark: "rule", points: [[924, 52], [1366, 52]], tint: "rose", line: "solid", weight: 1.1 },
    { mark: "rule", points: [[34, 172], [500, 172]], tint: "blue", line: "solid", weight: 1.05, lens: ["all", "ships"] },
    { mark: "rule", points: [[900, 172], [1366, 172]], tint: "orange", line: "solid", weight: 1.05, lens: ["all", "ships"] },
    { mark: "rule", points: [[36, 296], [516, 296]], tint: "blue", line: "dotted", weight: 0.9, lens: ["all", "ships"] },
    { mark: "rule", points: [[884, 296], [1364, 296]], tint: "orange", line: "dotted", weight: 0.9, lens: ["all", "ships"] },
    { mark: "shape", path: waveHorizonPath(38, 1362, 228.5, 28, 2.0), tint: "blue", line: "dotted", weight: 0.9, lens: ["all", "ships"] },
    { mark: "shape", path: waveHorizonPath(38, 1362, 354.5, 28, 2.0), tint: "teal", line: "dotted", weight: 0.9, lens: ["all", "ships"] },
    ...brigSantaCharitaShapes(154, 228),
    ...merchantNewArkShapes(427, 228),
    ...cutterWindwardJibShapes(700, 228),
    ...frigateMagdelenaShapes(973, 228),
    ...burningGalleyCastilloShapes(1246, 228),
    ...flagshipSabinaShapes(187, 354),
    ...squadronSnowLadyShapes(529, 354),
    ...callaoBattleShapes(871, 354),
    ...bretagneAndWreckShapes(1213, 354),
    { mark: "rule", points: [[34, 426], [462, 426]], tint: "red", line: "solid", weight: 1.05, lens: ["all", "confession"] },
    { mark: "rule", points: [[938, 426], [1366, 426]], tint: "violet", line: "solid", weight: 1.05, lens: ["all", "clues"] },
    ...astrolabeSpineBrackets(700, [485, 550, 615, 680, 745, 810]),
    { mark: "rule", points: [[700, 514], [700, 526]], tint: "gold", line: "dotted", weight: 1.2 },
    { mark: "rule", points: [[700, 574], [700, 584]], tint: "gold", line: "dotted", weight: 1.2 },
    { mark: "rule", points: [[700, 646], [700, 653]], tint: "gold", line: "dotted", weight: 1.2 },
    { mark: "rule", points: [[700, 706], [700, 720]], tint: "gold", line: "dotted", weight: 1.2 },
    { mark: "rule", points: [[700, 770], [700, 785]], tint: "gold", line: "dotted", weight: 1.2 },
    ...wristwatchEmblem(700, 485),
    ...twinCabinetsEmblem(700, 550),
    ...compassRoseEmblem(700, 615),
    ...caveMusketEmblem(700, 680),
    ...bearingNorthEmblem(700, 745),
    ...openLoopEmblem(700, 810),
    { mark: "rule", points: [[34, 853], [516, 853]], tint: "rose", line: "solid", weight: 1.05 },
    { mark: "rule", points: [[884, 853], [1366, 853]], tint: "gold", line: "solid", weight: 1.05 },
    ...openReturnCrestShapes(74, 898),
    ...pearlIslandsShellShapes(748, 898),
  );

  // LAYER 2: MASTHEAD READING POSTURE SUMMARY BADGES
  for (const m of sheet.modes) {
    const lay = POSTURE_BADGE_LAYOUT[m.id];
    spec.push({
      mark: "card",
      box: lay.box,
      title: m.summary_title,
      text: m.summary_text,
      shape: lay.shape,
      tint: lay.tint,
      ...(lay.line ? { line: lay.line } : {}),
      weight: lay.weight,
      size: lay.size,
      when: lay.when,
    });
  }

  // LAYER 3: SECTION I — VESSEL CARDS & CUSTODY LINKS
  const stream1Items = scopedItems.filter((it) => it.ext?.stream === "command-line");
  const stream2Items = scopedItems.filter((it) => it.ext?.stream === "fleet-line");
  const custodyLinks = st.links.filter((lk) => lk.kind === "vessel_custody");
  spec.push(
    ...stream1Items.map(itemCardMark),
    ...custodyLinks.slice(0, 4).map(linkMark),
    ...stream2Items.map(itemCardMark),
    ...custodyLinks.slice(4).map(linkMark),
  );

  // LAYER 4: SECTION II — CONFESSION PAGES, TIME-SEAM PILLS & HORIZONTAL RAYS
  const leftItems = scopedItems.filter((it) => it.ext?.stream === "confession-left");
  const rightItems = scopedItems.filter((it) => it.ext?.stream === "clues-right");
  const pairedLinks = st.links.filter((lk) => lk.kind === "confession_clue_pair");
  spec.push(
    ...leftItems.map(itemCardMark),
    ...rightItems.map(itemCardMark),
    ...pairedLinks.map(linkMark),
  );

  // LAYER 5: SECTION III — FOOTER CARDS & FOCUS TRACE LINKS
  const footerItems = scopedItems.filter((it) => it.ext?.stream === "footer-left" || it.ext?.stream === "footer-right");
  const focusLinks = st.links.filter((lk) => lk.kind === "cross_section_trace");
  spec.push(
    ...footerItems.map(itemCardMark),
    ...focusLinks.map(linkMark),
  );

  // LAYER 6: MASTHEAD KEY, ROMAN-NUMERAL SECTION HEADINGS & STREAM CAPTIONS
  const headingById = new Map(sheet.headings.map((h) => [h.id, h]));
  const textMark = (id) => {
    const h = headingById.get(id);
    const lay = HEADING_LAYOUT[id];
    return {
      mark: "text",
      at: lay.at,
      text: h.text,
      style: lay.style,
      anchor: lay.anchor,
      ...(lay.tint ? { tint: lay.tint } : {}),
      size: lay.size,
      ...(h.lens_ids ? { lens: h.lens_ids } : {}),
    };
  };

  spec.push(
    textMark("hd-key"),
    {
      mark: "key",
      at: [470, 62],
      columns: 2,
      width: 216,
      size: 11.5,
      items: sheet.key_entries.map((entry) => ({
        text: entry.text,
        ...KEY_ITEM_STYLE[entry.id],
      })),
    },
    textMark("hd-readings"),
    textMark("cap-readings"),
    textMark("hd-sec1"),
    textMark("cap-sec1"),
    textMark("hd-sec2"),
    textMark("cap-sec2-left"),
    textMark("cap-sec2-mid"),
    textMark("cap-sec2-right"),
    textMark("hd-sec3"),
  );

  const scopedHypotheses = scopeFilter(st.hypotheses, sheet.scope.hypothesis_ids);

  const geography = {
    chart: "diagram",
    archetype: "board",
    brief: sheet.brief,
    cartouche: [242, 92],
    subtitle: sheet.subtitle,
    note: sheet.note,
    sources: src.list,
    hypotheses: scopedHypotheses.map((h) => ({
      id: h.id,
      label: h.label,
      default: h.default,
      note: h.note,
    })),
    spec,
    dynamic: {
      defaultMode: sheet.default_mode,
      modes: sheet.modes.map((m) => ({ id: m.id, label: m.label, note: m.note })),
      lenses: st.lenses.map((l) => ({
        id: l.id,
        label: l.label,
        ...(l.note ? { note: l.note } : {}),
      })),
      presets: sheet.presets.map((p) => ({
        id: p.id,
        label: p.label,
        ...(p.lens_id ? { lens: p.lens_id } : {}),
        ...(p.mode ? { mode: p.mode } : {}),
        ...(p.hypothesis_id ? { hypothesis: p.hypothesis_id } : {}),
        ...(p.focus_id ? { focusId: p.focus_id } : {}),
        note: p.note,
      })),
      clickAction: sheet.click_action,
    },
  };

  const places = {
    settlements: {},
    titles: {},
    regions: Object.fromEntries(sheet.region_labels.map((r) => [r.label, REGION_BOX[r.id]])),
  };

  const bookSrc = buildSourceIndex([], { autoAdd: true });
  const routes = sheetTours(group, "pirate-freedom-board").map((tour, idx) => {
    const visits = tour.stops.map((v) => ({
      id: v.id,
      place: v.place,
      label: v.label,
      locator: v.locator,
      note: v.note,
      refs: bookSrc.refs(v.refs),
    }));
    return {
      name: tour.name,
      ...(tour.major ? { major: true } : {}),
      tint: TOUR_TINT[idx],
      time: tour.time,
      note: tour.note,
      refs: bookSrc.refs(tour.refs),
      stops: visits.map((v) => v.place),
      visits,
    };
  });

  const book = {
    title: sheet.title,
    series: sheet.title,
    limits: sheet.books[0].limits,
    sources: bookSrc.list,
    routes,
  };

  const map = {
    version: 1,
    id: sheet.sheet_id,
    name: sheet.name,
    title: sheet.title,
    author: sheet.author,
    category: sheet.category,
    layout: "dense",
    preview: [22, 22, 1356, 916],
    geography: "geography.json",
    places: "places.json",
    books: ["book-01.json"],
  };

  tagSheet(group, "pirate-freedom-board", { geography, places });
  writeJSON(path.join(dir, "map.json"), map);
  writeJSON(path.join(dir, "geography.json"), geography);
  writeJSON(path.join(dir, "places.json"), places);
  writeJSON(path.join(dir, "book-01.json"), book);
  writeStage(dir, "live");

  return weigh(path.join(dir, "map.json"));
}

module.exports = { buildLedgerBoard };
