// Sheet 4: pirate-freedom-board (Confession, Ships & Clues — diagram:board v3)
// Open-parchment museum-plate composition derived strictly from the 36-unit cold-room crawl
// (Gene Wolfe, Pirate Freedom, Tor Books, 2007, Preface, Ch. 1–34, Glossary):
//   - Masthead (y=26..156): Title cartouche, open 2-column Board Key, and 2 Reading Posture badges
//   - Section I (y=166..412): Two maritime fleet streams with 9 sculpted sailing-vessel silhouettes
//     (Spanish brig, slaver + logbook, Windward J-I-B triangular sail, 22-gun Magdelena + Rosa,
//     blazing Castillo Blanco, flagship Sabina, Burt's 4-ship squadron, 7-vs-3 Callao broadside,
//     and Lesage's 4 ships + Chris's hurricane-wrecked solo sloop)
//   - Section II (y=424..842): Asymmetrical Confession pages (left) vs. Time-Seam pills (right)
//     flanking a central sculpted Time-Seam Spine (vanished watch, twin shallow cabinets,
//     8-point compass rose, cave arch & empty musket, North-bearing dial, open broken-circle arc)
//   - Section III (y=850..928): Open-return flight crest + hypothesis toggle paired with
//     Pearl Islands scallop motif + Burt's Pearls & Mahu quiet arcs
//   - Curated book-01.json: 4 step-through board tours with distinct original scene notes
"use strict";

const path = require("path");
const { weigh } = require("../../kit/write");
const { DATA, BRIEF, TITLE, AUTHOR, CATEGORY, CITE, writeJSON, writeStage, curly, sourceTable } = require("./common");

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

// Smooth cubic-sampled circular arc (avoids SVG 'A' command, uses pure M/L/Z)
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

// 1. Santa Charita -> Weald (cx=154, wy=228): two-masted Spanish brig with quarterdeck refit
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
    // Aft main square sail + topsail
    `M${r1(cx - 20)} ${r1(wy - 12)} Q${r1(cx - 10)} ${r1(wy - 19)} ${r1(cx - 18)} ${r1(wy - 27)} L${r1(cx - 1)} ${r1(wy - 26)} Q${r1(cx + 6)} ${r1(wy - 19)} ${r1(cx - 3)} ${r1(wy - 12)} Z`,
    `M${r1(cx - 17)} ${r1(wy - 29)} Q${r1(cx - 11)} ${r1(wy - 33)} ${r1(cx - 15)} ${r1(wy - 38)} L${r1(cx - 4)} ${r1(wy - 37)} Q${r1(cx + 1)} ${r1(wy - 33)} ${r1(cx - 4)} ${r1(wy - 29)} Z`,
    // Fore square sail + staysail
    `M${r1(cx + 5)} ${r1(wy - 11)} Q${r1(cx + 14)} ${r1(wy - 17)} ${r1(cx + 7)} ${r1(wy - 25)} L${r1(cx + 21)} ${r1(wy - 24)} Q${r1(cx + 27)} ${r1(wy - 17)} ${r1(cx + 19)} ${r1(wy - 11)} Z`,
    `M${r1(cx + 24)} ${r1(wy - 11)} L${r1(cx + 16)} ${r1(wy - 31)} L${r1(cx + 40)} ${r1(wy - 14)} Z`,
  ].join(" ");
  const rig = [
    `M${r1(cx - 10)} ${r1(wy - 8)} V${r1(wy - 41)}`,
    `M${r1(cx + 14)} ${r1(wy - 8)} V${r1(wy - 36)}`,
    `M${r1(cx + 27)} ${r1(wy - 9)} L${r1(cx + 44)} ${r1(wy - 16)}`,
    `M${r1(cx - 10)} ${r1(wy - 41)} L${r1(cx + 14)} ${r1(wy - 36)} L${r1(cx + 44)} ${r1(wy - 16)}`,
    // Quarterdeck carronade barrels, stern lantern & hull wale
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

// 2. Duquesa de Corruna -> New Ark (cx=427, wy=228): tall merchantman + open 17th-c. logbook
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
    // Main lower + topsail
    `M${r1(scx - 20)} ${r1(wy - 12)} Q${r1(scx - 11)} ${r1(wy - 19)} ${r1(scx - 17)} ${r1(wy - 27)} L${r1(scx + 1)} ${r1(wy - 26)} Q${r1(scx + 8)} ${r1(wy - 19)} ${r1(scx - 1)} ${r1(wy - 12)} Z`,
    `M${r1(scx - 16)} ${r1(wy - 29)} Q${r1(scx - 10)} ${r1(wy - 33)} ${r1(scx - 14)} ${r1(wy - 38)} L${r1(scx - 3)} ${r1(wy - 37)} Q${r1(scx + 2)} ${r1(wy - 33)} ${r1(scx - 3)} ${r1(wy - 29)} Z`,
    // Fore lower + topsail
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
  // Miniature open 17th-century dated logbook + crimson bookmark ribbon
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

// 3. Windward & the J-I-B geometric triangular sail (cx=700, wy=228 — Stream 1 centerpiece!)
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
  // Prominent triangular J-I-B geometric headsail (crisp white paper contrast!)
  const J = [cx + 1, wy - 41];
  const I = [cx + 2, wy - 11];
  const B = [cx + 55, wy - 14];
  const jibSail = `M${r1(J[0])} ${r1(J[1])} L${r1(B[0])} ${r1(B[1])} L${r1(I[0])} ${r1(I[1])} Z`;
  // Fr. Luis geometric median/altitude lines inside the triangular jib
  const jibGeom = [
    `M${r1(I[0])} ${r1(I[1] - 6)} H${r1(I[0] + 6)} V${r1(I[1])}`,
    `M${r1(I[0])} ${r1(I[1])} L${r1((J[0] + B[0]) / 2)} ${r1((J[1] + B[1]) / 2)}`,
    `M${r1(J[0])} ${r1(J[1])} L${r1((I[0] + B[0]) / 2)} ${r1((I[1] + B[1]) / 2)}`,
  ].join(" ");
  // Crisp engraved vector 'J', 'I', 'B' letters positioned cleanly in open air clear of sail strokes
  const jibLetters = [
    // 'J' perched cleanly above-right of masthead J, clear of hypotenuse
    `M${r1(J[0] + 5)} ${r1(J[1] - 5)} H${r1(J[0] + 11)} M${r1(J[0] + 9)} ${r1(J[1] - 5)} V${r1(J[1] + 1)} C${r1(J[0] + 9)} ${r1(J[1] + 3)} ${r1(J[0] + 5.5)} ${r1(J[1] + 3)} ${r1(J[0] + 5)} ${r1(J[1] + 1)}`,
    // 'I' inside lower-left tack clear of right-angle box
    `M${r1(I[0] + 10)} ${r1(I[1] - 9)} H${r1(I[0] + 14.5)} M${r1(I[0] + 12.25)} ${r1(I[1] - 9)} V${r1(I[1] - 2)} M${r1(I[0] + 10)} ${r1(I[1] - 2)} H${r1(I[0] + 14.5)}`,
    // 'B' right of bowsprit vertex B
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

// 4. Magdelena (22-gun privateer frigate) + trailing prize sloop Rosa (cx=973, wy=228)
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

// 5. Castillo Blanco burned at Cow Island (cx=1246, wy=228): Spanish galley + roaring flame tongues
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
  // Tall dramatic double-tongued crimson blaze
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
  // Luminous amber/gold inner flames
  const innerFlame = [
    `M${r1(cx - 15)} ${r1(wy - 9)}`,
    `Q${r1(cx - 18)} ${r1(wy - 20)} ${r1(cx - 7)} ${r1(wy - 25)}`,
    `Q${r1(cx - 2)} ${r1(wy - 33)} ${r1(cx + 4)} ${r1(wy - 35)}`,
    `Q${r1(cx + 10)} ${r1(wy - 24)} ${r1(cx + 17)} ${r1(wy - 25)}`,
    `Q${r1(cx + 20)} ${r1(wy - 17)} ${r1(cx + 14)} ${r1(wy - 9)}`,
    "Z",
  ].join(" ");
  // Oars kissing the waterline cleanly + charred falling mast + swirling smoke plumes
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

// 6. San Vincente -> Santa Sabina de Roma (cx=187, wy=354): grand 3-masted flagship galleon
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

// 7. Snow Lady, Princess, Fancy & Rescue (cx=529, wy=354): 4 varied buccaneer rigs
function squadronSnowLadyShapes(cx, wy) {
  // Rescue (far left swift sloop)
  const r1x = cx - 64;
  const rescueHull = `M${r1(r1x - 13)} ${r1(wy - 8)} L${r1(r1x + 15)} ${r1(wy - 9)} L${r1(r1x + 11)} ${r1(wy - 3)} L${r1(r1x - 10)} ${r1(wy - 3)} Z`;
  const rescueSail = `M${r1(r1x - 9)} ${r1(wy - 10)} L${r1(r1x - 1)} ${r1(wy - 26)} L${r1(r1x + 12)} ${r1(wy - 10)} Z`;
  // Princess (mid-left two-masted brigantine)
  const p2x = cx - 22;
  const prinHull = `M${r1(p2x - 18)} ${r1(wy - 7)} L${r1(p2x + 19)} ${r1(wy - 8)} L${r1(p2x + 14)} ${r1(wy)} L${r1(p2x - 15)} ${r1(wy)} Z`;
  const prinSail = [
    `M${r1(p2x - 12)} ${r1(wy - 9)} Q${r1(p2x - 5)} ${r1(wy - 17)} ${r1(p2x - 9)} ${r1(wy - 25)} L${r1(p2x + 2)} ${r1(wy - 24)} Q${r1(p2x + 7)} ${r1(wy - 17)} ${r1(p2x + 1)} ${r1(wy - 9)} Z`,
    `M${r1(p2x + 6)} ${r1(wy - 9)} L${r1(p2x + 10)} ${r1(wy - 22)} L${r1(p2x + 20)} ${r1(wy - 9)} Z`,
  ].join(" ");
  // Snow Lady (center-right larger snow-rigged prize brig with topsails!)
  const s3x = cx + 26;
  const snowHull = `M${r1(s3x - 23)} ${r1(wy - 9)} L${r1(s3x + 23)} ${r1(wy - 10)} L${r1(s3x + 18)} ${r1(wy)} L${r1(s3x - 19)} ${r1(wy)} Z`;
  const snowSail = [
    `M${r1(s3x - 15)} ${r1(wy - 11)} Q${r1(s3x - 7)} ${r1(wy - 19)} ${r1(s3x - 12)} ${r1(wy - 26)} L${r1(s3x + 1)} ${r1(wy - 25)} Q${r1(s3x + 7)} ${r1(wy - 19)} ${r1(s3x)} ${r1(wy - 11)} Z`,
    `M${r1(s3x - 11)} ${r1(wy - 28)} L${r1(s3x - 9)} ${r1(wy - 36)} L${r1(s3x)} ${r1(wy - 35)} L${r1(s3x - 1)} ${r1(wy - 28)} Z`,
    `M${r1(s3x + 6)} ${r1(wy - 11)} Q${r1(s3x + 14)} ${r1(wy - 18)} ${r1(s3x + 9)} ${r1(wy - 26)} L${r1(s3x + 21)} ${r1(wy - 25)} Q${r1(s3x + 25)} ${r1(wy - 18)} ${r1(s3x + 19)} ${r1(wy - 11)} Z`,
  ].join(" ");
  // Fancy (far-right nimble ketch)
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

// 8. Seven Pacific ships vs. three Callao galleons (cx=871, wy=354): engraved sea broadside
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
  // Directional broadside volley streaks & rising cannon-smoke billows between the fleets
  const fx = cx + 2;
  const smokeCloud = [
    // Two soft billowing gun-smoke puffs drifting aloft above the gun decks
    `M${r1(fx - 11)} ${r1(wy - 21)} Q${r1(fx - 15)} ${r1(wy - 27)} ${r1(fx - 8)} ${r1(wy - 30)} Q${r1(fx - 5)} ${r1(wy - 36)} ${r1(fx + 2)} ${r1(wy - 33)} Q${r1(fx + 10)} ${r1(wy - 35)} ${r1(fx + 11)} ${r1(wy - 27)} Q${r1(fx + 15)} ${r1(wy - 22)} ${r1(fx + 7)} ${r1(wy - 20)} Q${r1(fx - 2)} ${r1(wy - 18)} ${r1(fx - 11)} ${r1(wy - 21)} Z`,
  ].join(" ");
  const volleyTrails = [
    // Three crisp crossing broadside shot arcs + tiny muzzle sparks
    `M${r1(cx - 17)} ${r1(wy - 8)} Q${r1(cx + 2)} ${r1(wy - 12)} ${r1(cx + 21)} ${r1(wy - 9)}`,
    `M${r1(cx - 15)} ${r1(wy - 14)} Q${r1(cx + 3)} ${r1(wy - 19)} ${r1(cx + 20)} ${r1(wy - 15)}`,
    `M${r1(cx - 13)} ${r1(wy - 5)} L${r1(cx - 4)} ${r1(wy - 6)} M${r1(cx + 8)} ${r1(wy - 12)} L${r1(cx + 18)} ${r1(wy - 12)}`,
  ].join(" ");
  const cannonBalls = [
    circlePath(cx - 1, wy - 10.5, 1.5),
    circlePath(cx + 5, wy - 16.5, 1.5),
  ].join(" ");

  // 3 tall high-pooped Spanish treasure galleons with curved billowing square sails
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

// 9. Bretagne's 4 ambush ships + Chris's hurricane-wrecked solo sloop (cx=1213, wy=354)
function bretagneAndWreckShapes(cx, wy) {
  // Lead flagship Bretagne (larger 2-masted warship) + 3 consorts in staggered Pacific line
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

// Engraved astrolabe meridian brackets flanking the central spine cleanly between row connectors
function astrolabeSpineBrackets(cx, rowCenters) {
  const segs = [];
  const xL = cx - 42;
  const xR = cx + 42;
  // Subtle top & bottom flanking corner ticks leaving the central watch lug & broken loop airy
  segs.push(
    `M${xL} 468 V459 H${r1(xL + 8)}`,
    `M${xR} 468 V459 H${r1(xR - 8)}`,
    `M${xL} 826 V835 H${r1(xL + 8)}`,
    `M${xR} 826 V835 H${r1(xR - 8)}`,
  );
  // Graduated astrolabe bracket ticks tucked cleanly BETWEEN consecutive row connectors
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

// Emblem 1 (cy=485): Vanished Wristwatch Dial — stopped/missing hands & glass seam crack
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

// Emblem 2 (cy=550): Twin Shallow Cabinets / Split Masks (Sabina vs. Estrellita & Parish Slip)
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

// Emblem 3 (cy=615): Grand Engraved 8-Point Mariner's Compass Rose (spine centerpiece!)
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

// Emblem 4 (cy=680): Limestone Cave Arch & Valentin's Empty Flintlock Musket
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

// Emblem 5 (cy=745): Octagonal North-Bearing Dial (Hoodahs's "North, Chris")
function bearingNorthEmblem(cx, cy) {
  const octPts = Array.from({ length: 8 }, (_, i) => polar(cx, cy, 23, i * 45 + 22.5));
  const oct = `M${octPts[0][0]} ${octPts[0][1]} ` + octPts.slice(1).map((p) => `L${p[0]} ${p[1]}`).join(" ") + " Z";
  const northSpear = `M${cx} ${r1(cy - 18)} L${r1(cx + 6)} ${cy} L${cx} ${r1(cy - 3.2)} L${r1(cx - 6)} ${cy} Z`;
  const southTail = `M${cx} ${r1(cy + 18)} L${r1(cx + 5.2)} ${cy} L${cx} ${r1(cy + 3.2)} L${r1(cx - 5.2)} ${cy} Z`;
  // Crisp forward vector 'N' neatly positioned in upper-right quadrant + E/W crosshairs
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

// Emblem 6 (cy=810): Open Broken-Circle Time-Return Arc (explicit Miami gap!)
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
    // Delicate 4-point treasure-chart glint crowning the center pearl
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
// MAIN BUILDER
// =============================================================================

function buildLedgerBoard() {
  const dir = path.join(DATA, "pirate-freedom-board");
  const st = sourceTable();
  const ref = (list) => st.refs(list);

  const spec = [];

  // ===========================================================================
  // LAYER 1: OPEN-PARCHMENT RULES & SCULPTED MARITIME / TIME-SEAM MOTIFS
  // (Listed before cards, text & dots so shapes sit cleanly beneath.)
  // ===========================================================================
  spec.push(
    // ── Masthead framing rules (cartouche centered at [242, 92], right edge ~445) ──
    { mark: "rule", points: [[470, 52], [902, 52]], tint: "gold", line: "dotted", weight: 1.1 },
    { mark: "rule", points: [[924, 52], [1366, 52]], tint: "rose", line: "solid", weight: 1.1 },

    // ── Section I flanking rules, stream divider & scalloped sea-swell horizons ──
    { mark: "rule", points: [[34, 172], [500, 172]], tint: "blue", line: "solid", weight: 1.05, lens: ["all", "ships"] },
    { mark: "rule", points: [[900, 172], [1366, 172]], tint: "orange", line: "solid", weight: 1.05, lens: ["all", "ships"] },
    { mark: "rule", points: [[36, 296], [516, 296]], tint: "blue", line: "dotted", weight: 0.9, lens: ["all", "ships"] },
    { mark: "rule", points: [[884, 296], [1364, 296]], tint: "orange", line: "dotted", weight: 0.9, lens: ["all", "ships"] },
    { mark: "shape", path: waveHorizonPath(38, 1362, 228.5, 28, 2.0), tint: "blue", line: "dotted", weight: 0.9, lens: ["all", "ships"] },
    { mark: "shape", path: waveHorizonPath(38, 1362, 354.5, 28, 2.0), tint: "teal", line: "dotted", weight: 0.9, lens: ["all", "ships"] },

    // ── Section I: 9 Sculpted Sailing-Vessel Vignettes ──
    ...brigSantaCharitaShapes(154, 228),
    ...merchantNewArkShapes(427, 228),
    ...cutterWindwardJibShapes(700, 228),
    ...frigateMagdelenaShapes(973, 228),
    ...burningGalleyCastilloShapes(1246, 228),
    ...flagshipSabinaShapes(187, 354),
    ...squadronSnowLadyShapes(529, 354),
    ...callaoBattleShapes(871, 354),
    ...bretagneAndWreckShapes(1213, 354),

    // ── Section II flanking rules & vertical astrolabe meridian segments ──
    { mark: "rule", points: [[34, 426], [462, 426]], tint: "red", line: "solid", weight: 1.05, lens: ["all", "confession"] },
    { mark: "rule", points: [[938, 426], [1366, 426]], tint: "violet", line: "solid", weight: 1.05, lens: ["all", "clues"] },
    ...astrolabeSpineBrackets(700, [485, 550, 615, 680, 745, 810]),
    // Short meridian threads linking the 6 Time-Seam Spine emblems without crossing inside them
    { mark: "rule", points: [[700, 514], [700, 526]], tint: "gold", line: "dotted", weight: 1.2 },
    { mark: "rule", points: [[700, 574], [700, 584]], tint: "gold", line: "dotted", weight: 1.2 },
    { mark: "rule", points: [[700, 646], [700, 653]], tint: "gold", line: "dotted", weight: 1.2 },
    { mark: "rule", points: [[700, 706], [700, 720]], tint: "gold", line: "dotted", weight: 1.2 },
    { mark: "rule", points: [[700, 770], [700, 785]], tint: "gold", line: "dotted", weight: 1.2 },

    // ── Section II: 6 Sculpted Time-Seam Spine Emblems (cx=700, cy=485..810) ──
    ...wristwatchEmblem(700, 485),
    ...twinCabinetsEmblem(700, 550),
    ...compassRoseEmblem(700, 615),
    ...caveMusketEmblem(700, 680),
    ...bearingNorthEmblem(700, 745),
    ...openLoopEmblem(700, 810),

    // ── Section III flanking rules & Footer Motifs ──
    { mark: "rule", points: [[34, 853], [516, 853]], tint: "rose", line: "solid", weight: 1.05 },
    { mark: "rule", points: [[884, 853], [1366, 853]], tint: "gold", line: "solid", weight: 1.05 },
    ...openReturnCrestShapes(74, 898),
    ...pearlIslandsShellShapes(748, 898)
  );

  // ===========================================================================
  // LAYER 2: MASTHEAD READING POSTURE SUMMARY BADGES (visual display cards)
  // ===========================================================================
  spec.push(
    {
      mark: "card",
      box: [924, 64, 213, 58],
      title: curly("As narrated (open)"),
      text: curly("Miami flight unfinished"),
      shape: "box",
      tint: "gold",
      weight: 1.75,
      size: 12.5,
      when: { hypothesis: "closed-loop", weight: 1.0, alpha: 0.45 },
    },
    {
      mark: "card",
      box: [1153, 64, 213, 58],
      title: curly("Suppose loop closes"),
      text: curly("Ignacio & Lesage crossed"),
      shape: "box",
      tint: "rose",
      line: "dashed",
      weight: 1.35,
      size: 12.5,
      when: { hypothesis: "closed-loop", tint: "red", line: "solid", weight: 2.2 },
    }
  );

  // ===========================================================================
  // LAYER 3: SECTION I — 9 CLICKABLE VESSEL CARDS & CUSTODY ARROWS
  // ===========================================================================
  spec.push(
    // Stream 1 (Upper Sea Lane): Chris's Command Line (5 cards, w=236, gap=37, y=234, h=46)
    {
      mark: "card",
      id: "sh-santa-charita",
      name: curly("Santa Charita becomes Weald"),
      box: [36, 234, 236, 46],
      title: curly("Santa Charita to Weald"),
      text: curly("Macérer takes her (Ch. 5); Surrey"),
      shape: "round",
      tint: "blue",
      size: 11.5,
      locator: curly("Ch. 2–5, 31, pp. 27–58, 287; Glossary, p. 320"),
      note: curly("Burt commands Macérer when capturing Chris’s Spanish brig Santa Charita (Ch. 5, p. 58), renaming her Weald and refitting her with two quarterdeck carronades."),
      refs: ref([CITE.CH02, CITE.CH03, CITE.CH05, CITE.CH31, CITE.GLOSSARY]),
      lens: ["all", "ships"],
    },
    {
      mark: "card",
      id: "sh-new-ark",
      name: curly("Duquesa de Corruna becomes New Ark"),
      box: [309, 234, 236, 46],
      title: curly("Duquesa to New Ark"),
      text: curly("17th-c. logbook; Mahu freed (Ch. 7)"),
      shape: "box",
      tint: "blue",
      size: 11.5,
      locator: curly("Ch. 6–7, pp. 61–75; Glossary, p. 318"),
      note: curly("Captured slaver whose dated logbook confirms Chris’s century jump (Ch. 6, p. 67); Chris secretly frees Mahu and Big Ned, then sells ship and captives at Port Royal."),
      refs: ref([CITE.CH06, CITE.CH07, CITE.GLOSSARY]),
      lens: ["all", "ships"],
    },
    {
      mark: "card",
      id: "sh-windward",
      name: curly("Windward and the J-I-B sail"),
      box: [582, 234, 236, 46],
      title: curly("Windward · J-I-B sail"),
      text: curly("Bought Ch. 7; Burt gives to Lesage"),
      shape: "round",
      tint: "teal",
      weight: 1.4,
      size: 11.5,
      locator: curly("Ch. 7, pp. 75–79; Ch. 19, p. 185"),
      note: curly("Chris rigs Windward with a triangular headsail whose vertices J, I, and B recall Fr. Luis’s geometry; Burt seizes her at Tortuga and later gives command to Lesage."),
      refs: ref([CITE.CH07, CITE.CH19]),
      lens: ["all", "ships", "clues"],
    },
    {
      mark: "card",
      id: "sh-magdelena",
      name: curly("Magdelena (22 guns) and Rosa"),
      box: [855, 234, 236, 46],
      title: curly("Magdelena and Rosa"),
      text: curly("22 guns (Ch. 9); Rosa prize (Ch. 12)"),
      shape: "box",
      tint: "blue",
      size: 11.5,
      locator: curly("Ch. 9, pp. 97–100; Ch. 11, p. 111; Ch. 12, p. 120"),
      note: curly("Spelled Magdelena across every chapter and Glossary (twenty 12-pounders, two 9-pounders); prize Rosa frees Willy and hosts Michet’s murder before sale."),
      refs: ref([CITE.CH09, CITE.CH11, CITE.CH12, CITE.CH13, CITE.GLOSSARY]),
      lens: ["all", "ships"],
    },
    {
      mark: "card",
      id: "sh-castillo",
      name: curly("Castillo Blanco burned at Cow Island"),
      box: [1128, 234, 236, 46],
      title: curly("Castillo Blanco · burned"),
      text: curly("Secret wall; Cow Island fire (Ch. 23)"),
      shape: "box",
      line: "dashed",
      tint: "red",
      size: 11.5,
      locator: curly("Ch. 15–18, 23, pp. 149–180, 215–222"),
      note: curly("Rombeau takes Don José’s galley in Ch. 15; shallow cabinets hide Estrellita (Ch. 17) while a keel void hides Jaime across careening until the Ch. 23 blaze."),
      refs: ref([CITE.CH15, CITE.CH17, CITE.CH18, CITE.CH23]),
      lens: ["all", "ships", "confession"],
    },

    // Stream 1 custody links (37px open gaps, zero collisions)
    { mark: "link", from: "sh-santa-charita", to: "sh-new-ark", bend: "straight", arrow: "end", tint: "blue", weight: 1.35, lens: ["all", "ships"] },
    { mark: "link", from: "sh-new-ark", to: "sh-windward", bend: "straight", arrow: "end", tint: "teal", weight: 1.35, lens: ["all", "ships"] },
    { mark: "link", from: "sh-windward", to: "sh-magdelena", bend: "straight", arrow: "end", tint: "blue", weight: 1.35, lens: ["all", "ships"] },
    { mark: "link", from: "sh-magdelena", to: "sh-castillo", bend: "straight", arrow: "end", tint: "red", weight: 1.35, lens: ["all", "ships"] },

    // Stream 2 (Lower Sea Lane): Flagship Sabina & Rival Fleets (4 cards, w=302, gap=40, y=360, h=48)
    {
      mark: "card",
      id: "sh-vincente-sabina",
      name: curly("San Vincente becomes Santa Sabina de Roma"),
      box: [36, 360, 302, 48],
      title: curly("San Vincente to Sabina"),
      text: curly("Boarded Ch. 22; flagship renamed for Novia"),
      shape: "round",
      tint: "green",
      weight: 1.45,
      size: 11.5,
      locator: curly("Ch. 22–24, pp. 207–228; Glossary, p. 319"),
      note: curly("Still called Vincente through Ch. 23’s close, San Vincente de Zaragozza becomes Chris’s flagship Santa Sabina de Roma (Sabina) by the Pearl Islands muster."),
      refs: ref([CITE.CH22, CITE.CH23, CITE.CH24, CITE.GLOSSARY]),
      lens: ["all", "ships"],
    },
    {
      mark: "card",
      id: "sh-snow-lady",
      name: curly("Snow Lady, Princess, Fancy and Rescue"),
      box: [378, 360, 302, 48],
      title: curly("Snow Lady · Princess · Fancy"),
      text: curly("Gosling’s Nieves prize, Harker, Red Jack, Jackson"),
      shape: "box",
      tint: "blue",
      size: 11.5,
      locator: curly("Ch. 28, p. 265; Ch. 31, p. 290"),
      note: curly("Gosling’s captured Nuestra Señora de las Nieves sails as Snow Lady beside Harker’s Princess, Red Jack’s Fancy, and Tom Jackson’s Rescue (omitted from Glossary)."),
      refs: ref([CITE.CH28, CITE.CH30, CITE.CH31]),
      lens: ["all", "ships"],
    },
    {
      mark: "card",
      id: "sh-pacific-seven",
      name: curly("Seven Pacific ships vs. three Callao galleons"),
      box: [720, 360, 302, 48],
      title: curly("Seven vs. three off Callao"),
      text: curly("San Felipo, Socorro, Zumaya; Azuka dies Ch. 33"),
      shape: "round",
      tint: "orange",
      size: 11.5,
      locator: curly("Ch. 31–33, pp. 290–299"),
      note: curly("Without Lesage, Burt’s seven vessels round Magellan to the Saddle Islands and wait ten exact days off Callao to engage San Felipo, Socorro, and Zumaya."),
      refs: ref([CITE.CH31, CITE.CH32, CITE.CH33]),
      lens: ["all", "ships"],
    },
    {
      mark: "card",
      id: "sh-solo-sloop",
      name: curly("Bretagne’s four ships and Chris’s solo sloop"),
      box: [1062, 360, 302, 48],
      title: curly("Bretagne (4 ships) and sloop"),
      text: curly("Lesage’s ambush (Ch. 33); hurricane wreck (Ch. 34)"),
      shape: "box",
      line: "dashed",
      tint: "red",
      size: 11.5,
      locator: curly("Ch. 33–34, pp. 302–312"),
      note: curly("Lesage turns up on the Pacific coast with four ships (Ch. 34, p. 306) to seize Burt’s fleet; later Chris’s lone Veracruz sloop wrecks five days out in a hurricane."),
      refs: ref([CITE.CH33, CITE.CH34]),
      lens: ["all", "ships", "clues"],
    },

    // Stream 2 fleet links (40px open gaps)
    { mark: "link", from: "sh-vincente-sabina", to: "sh-snow-lady", bend: "straight", arrow: "end", tint: "blue", weight: 1.35, lens: ["all", "ships"] },
    { mark: "link", from: "sh-snow-lady", to: "sh-pacific-seven", bend: "straight", arrow: "end", tint: "orange", weight: 1.35, lens: ["all", "ships"] },
    { mark: "link", from: "sh-pacific-seven", to: "sh-solo-sloop", bend: "straight", arrow: "end", tint: "red", weight: 1.35, lens: ["all", "ships"] }
  );

  // ===========================================================================
  // LAYER 4: SECTION II — 6 FOLDED CONFESSION PAGES (LEFT) & 6 TIME-SEAM PILLS (RIGHT)
  // ===========================================================================
  spec.push(
    // Left Column (x=34..580, w=546, h=54, y=458..837): Folded manuscript pages
    {
      mark: "card",
      id: "cl-preface-michet",
      name: curly("Preface vs. Ch. 13: Michet"),
      box: [34, 458, 546, 54],
      title: curly("Preface vs. Ch. 13: Michet murdered"),
      text: curly("Claim: ‘in the same fight’ · Text: battle over; handshake trap; Jarden takes feet"),
      shape: "page",
      align: "left",
      tint: "red",
      size: 11.5,
      locator: curly("Preface, pp. 14–15; Ch. 13, pp. 132–133"),
      note: curly("Preface’s rectory murder (50 men, ‘one woman — I nearly forgot her’, two-handed handspike blow, friend taking feet) matches Michet’s post-battle execution on Rosa with Jarden."),
      refs: ref([CITE.PREFACE, CITE.CH13]),
      lens: ["all", "confession"],
    },
    {
      mark: "card",
      id: "cl-sabina-swap",
      name: curly("Ch. 4–18: Estrellita unmasks Sabina"),
      box: [34, 523, 546, 54],
      title: curly("Ch. 4–18: Soft hands unmask Sabina"),
      text: curly("Claim: Novia is maid Estrellita · Text: twin cabinets, Catalan, warship skill"),
      shape: "page",
      align: "left",
      tint: "green",
      size: 11.5,
      locator: curly("Ch. 4, p. 45; Ch. 10, p. 109; Ch. 17–18, pp. 168–176"),
      note: curly("Chris warns in Ch. 10 he missed a clue; flushing Estrellita from Castillo Blanco’s wall proves Novia is Sabina Guzmán, who tried to shoot Estrellita dead."),
      refs: ref([CITE.CH04, CITE.CH10, CITE.CH11, CITE.CH17, CITE.CH18, CITE.CH20]),
      lens: ["all", "confession"],
    },
    {
      mark: "card",
      id: "cl-jaime-stowaway",
      name: curly("Ch. 16–23: Jaime’s stowaway murders"),
      box: [34, 588, 546, 54],
      title: curly("Ch. 16–23: Pilar refutes Jaime’s suicide"),
      text: curly("Claim: ruined Jaime jumped · Text: five strangled; keel void; Cow Island fire"),
      shape: "page",
      align: "left",
      tint: "orange",
      size: 11.5,
      locator: curly("Ch. 16, pp. 157–162; Ch. 20, p. 189; Ch. 22–23, pp. 208–222"),
      note: curly("Pilar reveals Jaime was tall and rich; hiding through Cow Island’s careening, Jaime strangles Ben Benson, two crewmen, Don José, and Pete before the galley burns."),
      refs: ref([CITE.CH16, CITE.CH20, CITE.CH22, CITE.CH23]),
      lens: ["all", "confession"],
    },
    {
      mark: "card",
      id: "cl-dobkin-vote",
      name: curly("Ch. 24 vs. 27: Dobkin’s vote"),
      box: [34, 653, 546, 54],
      title: curly("Ch. 24 vs. 27: Dobkin’s vote reversed"),
      text: curly("Ch. 24: Harker says Dobkin backed Maracaibo · Ch. 27: Burt denies it unchallenged"),
      shape: "page",
      align: "left",
      tint: "gold",
      size: 11.5,
      locator: curly("Ch. 24, p. 228; Ch. 26, p. 253; Ch. 27, p. 259"),
      note: curly("After Dobkin leads Cox, Isham, Ogg, and Jarden away at Santa Maria (with a sudden headcount jump), Burt reverses Dobkin’s Long Bay vote unchallenged."),
      refs: ref([CITE.CH24, CITE.CH26, CITE.CH27]),
      lens: ["all", "confession"],
    },
    {
      mark: "card",
      id: "cl-azuka-papers",
      name: curly("Ch. 6–33: Azuka’s gap and death"),
      box: [34, 718, 546, 54],
      title: curly("Ch. 6–33: Azuka’s papers and Callao"),
      text: curly("Unexplained move from Lesage to Vanderhorst; gunpoint French paper; dies Ch. 33"),
      shape: "page",
      align: "left",
      tint: "teal",
      size: 11.5,
      locator: curly("Ch. 6, p. 64; Ch. 11, pp. 114–117; Ch. 15, p. 147; Ch. 33, p. 299"),
      note: curly("Chris never learns how Azuka reached Virgin Gorda, writes her legally fragile French freedom himself, shares her with Jarden and Willy, and loses her off Callao."),
      refs: ref([CITE.CH06, CITE.CH07, CITE.CH11, CITE.CH15, CITE.CH33]),
      lens: ["all", "confession"],
    },
    {
      mark: "card",
      id: "cl-capo-casuistry",
      name: curly("Ch. 1–34: ‘Capo’ ethos and casuistry"),
      box: [34, 783, 546, 54],
      title: curly("Ch. 1–34: ‘Capo’ ethos and vow casuistry"),
      text: curly("Engineered tall; Youth Center chase cut; ‘Capt. Cos’; excuses chastity vow"),
      shape: "page",
      align: "left",
      tint: "red",
      size: 11.5,
      locator: curly("Ch. 2, p. 29; Ch. 11, p. 117; Ch. 17, p. 164; Ch. 24, p. 225; Ch. 34, p. 312"),
      note: curly("From cutting off his Youth Center ambush chase and cheering the black flag like a church spire cross, to claiming a future chastity vow cannot bind him in the past."),
      refs: ref([CITE.CH02, CITE.CH11, CITE.CH17, CITE.CH24, CITE.CH34]),
      lens: ["all", "confession"],
    },

    // Right Column (x=820..1366, w=546, h=54, y=458..837): Rounded time-seam pills
    {
      mark: "card",
      id: "cl-chicken-loop",
      name: curly("Ch. 1–34: Watches, chicken and face"),
      box: [820, 458, 546, 54],
      title: curly("Ch. 1–34: Watches, chicken and likeness"),
      text: curly("Open flight plan · Ignacio paid for stolen chicken and wears Chris’s older face"),
      shape: "round",
      align: "left",
      tint: "violet",
      size: 11.5,
      locator: curly("Ch. 1, pp. 18–22; Ch. 34, pp. 309–312"),
      note: curly("Watches vanish, Ignacio weeps at the gate, admits paying for young Chris’s stolen Havana chicken, and mirrors Chris’s face—yet the Miami crossing ends unnarrated."),
      refs: ref([CITE.CH01, CITE.CH34]),
      lens: ["all", "clues"],
      when: { hypothesis: "closed-loop", tint: "rose", weight: 2.3 },
    },
    {
      mark: "card",
      id: "cl-parish-name-slip",
      name: curly("Ch. 20–21: Parish name slip"),
      box: [820, 523, 546, 54],
      title: curly("Ch. 20–21: Our Lady vs. Holy Family"),
      text: curly("Ch. 20 calls Wahl’s parish Our Lady of Bethlehem; Ch. 21 switches to Holy Family"),
      shape: "round",
      align: "left",
      tint: "violet",
      size: 11.5,
      locator: curly("Ch. 20, p. 191; Ch. 21, p. 205; Ch. 30, p. 285; Glossary, p. 318"),
      note: curly("Chris calls Fr. Wahl’s rural church Our Lady of Bethlehem in Ch. 20 before switching to Holy Family—while Glossary p. 318 assigns Our Lady of Bethlehem to the Cuban abbey."),
      refs: ref([CITE.CH20, CITE.CH21, CITE.CH30, CITE.GLOSSARY]),
      lens: ["all", "clues", "confession"],
    },
    {
      mark: "card",
      id: "cl-lesage-hole",
      name: curly("Ch. 13 & 33: Lesage’s ‘rital’ hole"),
      box: [820, 588, 546, 54],
      title: curly("Ch. 13 & 33: ‘Rital’ and Río Hato"),
      text: curly("20th-c. French slang via Azuka; missed Portobello yet meets Burt with four ships"),
      shape: "round",
      align: "left",
      tint: "rose",
      size: 11.5,
      locator: curly("Ch. 13, p. 130; Ch. 24, p. 228; Ch. 33, p. 302; Ch. 34, p. 306"),
      note: curly("Azuka calls Chris ‘rital’ (20th-c. slang learned from Lesage); absent from Portobello and Magellan, Lesage still arrives on the Pacific with four ships."),
      refs: ref([CITE.CH13, CITE.CH24, CITE.CH27, CITE.CH33, CITE.CH34, CITE.CONTASTORIE]),
      lens: ["all", "clues"],
      when: { hypothesis: "closed-loop", tint: "red", weight: 2.3 },
    },
    {
      mark: "card",
      id: "cl-valentin-musket",
      name: curly("Ch. 8 & 21: Valentin’s empty musket"),
      box: [820, 653, 546, 54],
      title: curly("Ch. 8 & 21: Valentin’s cave musket"),
      text: curly("Bodies desiccated, shot once; gifted musket present and empty; bounty uncollected"),
      shape: "round",
      align: "left",
      tint: "gold",
      size: 11.5,
      locator: curly("Ch. 8, pp. 86–91; Ch. 21, pp. 203–205"),
      note: curly("Chris’s gifted musket is present and empty beside Valentin and Francine, keeping ambush (Lesage or Ignacio) versus murder-suicide genuinely unresolved."),
      refs: ref([CITE.CH08, CITE.CH21, CITE.URTH_5248, CITE.GOODBYE_OLD_BUDDY]),
      lens: ["all", "clues"],
      when: { hypothesis: "closed-loop", tint: "rose", weight: 2.3 },
    },
    {
      mark: "card",
      id: "cl-hoodahs-slip",
      name: curly("Ch. 29–31: Hoodahs’s ‘North, Chris’"),
      box: [820, 718, 546, 54],
      title: curly("Ch. 29–31: Hoodahs’s unprompted ‘Chris’"),
      text: curly("Swan’s maroon (1684) greets disguised ‘Señor de Messina’ by name unnoticed"),
      shape: "round",
      align: "left",
      tint: "teal",
      size: 11.5,
      locator: curly("Ch. 29, pp. 270–275; Ch. 30, p. 285; Ch. 31, p. 291"),
      note: curly("A Moskito castaway who spent two years with an English Master calls Chris by name before hearing it, reveals the ambush trench, and vanishes near his master’s dead sons."),
      refs: ref([CITE.CH29, CITE.CH30, CITE.CH31]),
      lens: ["all", "clues"],
    },
    {
      mark: "card",
      id: "cl-anachronisms",
      name: curly("Ch. 5–34: 1665–1692 and modern bleeds"),
      box: [820, 783, 546, 54],
      title: curly("Ch. 5–34: Compressed era and Lake Bayana"),
      text: curly("d’Ogeron, Morgan 1671, Swan 1684 vs. carronades, 1749 Port-au-Prince, 1976 lake"),
      shape: "round",
      align: "left",
      tint: "violet",
      size: 11.5,
      locator: curly("Ch. 5, 7, 14, 19, 20, 21, 26, 29, 33; Glossary, p. 318"),
      note: curly("Real 1665–1692 markers collide with 1770s carronades, 1749 Port-au-Prince, 1976 hydroelectric Lake Bayana, and Chris’s geometric J-I-B sail; Burt’s Pearls sit off eastern Nicaragua."),
      refs: ref([CITE.CH05, CITE.CH07, CITE.CH14, CITE.CH19, CITE.CH20, CITE.CH21, CITE.CH26, CITE.CH29, CITE.CH33, CITE.GLOSSARY]),
      lens: ["all", "clues"],
    },

    // Clean horizontal paired rays across the Time-Seam Spine (passing cleanly beneath opaque emblems!)
    { mark: "link", from: "cl-preface-michet", to: "cl-chicken-loop", bend: "straight", arrow: "both", tint: "red", line: "dotted", weight: 1.25 },
    { mark: "link", from: "cl-sabina-swap", to: "cl-parish-name-slip", bend: "straight", arrow: "both", tint: "green", line: "dotted", weight: 1.25 },
    { mark: "link", from: "cl-jaime-stowaway", to: "cl-lesage-hole", bend: "straight", arrow: "both", tint: "rose", line: "dotted", weight: 1.25 },
    { mark: "link", from: "cl-dobkin-vote", to: "cl-valentin-musket", bend: "straight", arrow: "both", tint: "gold", line: "dotted", weight: 1.25 },
    { mark: "link", from: "cl-azuka-papers", to: "cl-hoodahs-slip", bend: "straight", arrow: "both", tint: "teal", line: "dotted", weight: 1.25 },
    { mark: "link", from: "cl-capo-casuistry", to: "cl-anachronisms", bend: "straight", arrow: "both", tint: "violet", line: "dotted", weight: 1.25 }
  );

  // ===========================================================================
  // LAYER 5: SECTION III — OPEN RETURN TOGGLE & QUIET ARCS FOOTER CARDS
  // ===========================================================================
  spec.push(
    {
      mark: "card",
      id: "hyp-banner-open",
      name: curly("Reading posture: open confession"),
      box: [110, 870, 566, 56],
      title: curly("As narrated: open return and unsolved riddles"),
      text: curly("Ends mid-flight to Miami; Lesage’s four ships and Valentin’s cave stay open"),
      shape: "box",
      align: "left",
      tint: "gold",
      weight: 1.35,
      size: 11.5,
      locator: curly("Ch. 21, p. 205; Ch. 33, p. 302; Ch. 34, p. 312"),
      note: curly("The printed text ends before Miami touchdown and never proves how Ignacio crossed, how Lesage reached Río Hato, or who shot Valentin."),
      refs: ref([CITE.CH21, CITE.CH33, CITE.CH34]),
      when: { hypothesis: "closed-loop", show: "hide" },
    },
    {
      mark: "card",
      id: "hyp-banner-closed",
      name: curly("Disputed hypothesis: closed time-loop"),
      box: [110, 870, 566, 56],
      title: curly("Disputed reading: closed loop and second traveler"),
      text: curly("Supposes Chris succeeds as Ignacio and Lesage crossed time; kept disputed"),
      shape: "box",
      align: "left",
      tint: "rose",
      line: "dashed",
      weight: 1.6,
      size: 11.5,
      locator: curly("Urth #5248 · Contastorie (disputed)"),
      note: curly("Secondary readings argue Ignacio’s Veracruz presence proves the loop closes and Lesage’s ‘rital’ plus four ships point to another traveler; marked disputed."),
      refs: ref([CITE.URTH_5248, CITE.CONTASTORIE]),
      when: { hypothesis: "closed-loop", show: "only" },
    },
    {
      mark: "card",
      id: "cl-burt-pearls",
      name: curly("Ch. 5–34: Burt’s Pearls and Mahu"),
      box: [792, 870, 574, 56],
      title: curly("Quiet arcs: Burt’s Pearls and Mahu"),
      text: curly("Weald leaves early for Nicaragua Pearls; Mahu freed Ch. 6 to Puntarenas"),
      shape: "round",
      align: "left",
      tint: "gold",
      weight: 1.35,
      size: 11.5,
      locator: curly("Ch. 5, p. 58; Ch. 6, p. 68; Ch. 31, p. 287; Ch. 33–34, pp. 304–308"),
      note: curly("Connects two easy-to-miss cross-chapter payoffs: Burt’s Surrey hoard on eastern Nicaragua’s Pearl Islands and Mahu’s survival from New Ark to Puntarenas."),
      refs: ref([CITE.CH05, CITE.CH06, CITE.CH31, CITE.CH33, CITE.CH34, CITE.GLOSSARY]),
      lens: ["all", "ships", "clues"],
    }
  );

  // Focus-only cross-section trace links routed along distinct open margin corridors
  const focusLinks = [
    ["sh-santa-charita", "cl-burt-pearls", "gold", [[26, 257], [26, 933], [1079, 933]]],
    ["sh-castillo", "cl-jaime-stowaway", "orange", [[1375, 257], [1375, 417], [30, 417], [30, 615]]],
    ["sh-solo-sloop", "cl-lesage-hole", "rose", [[1370, 384], [1370, 615]]],
  ];
  for (const [from, to, tint, via] of focusLinks) {
    spec.push({
      mark: "link",
      from,
      to,
      via,
      bend: "elbow",
      arrow: "end",
      tint,
      line: "dashed",
      weight: 1.4,
      onFocus: from,
    });
  }

  // ===========================================================================
  // LAYER 6: MASTHEAD KEY, ROMAN-NUMERAL SECTION HEADINGS & STREAM CAPTIONS
  // ===========================================================================
  spec.push(
    // Masthead Center: Board Key
    {
      mark: "text",
      at: [470, 42],
      text: curly("Board key · vessels, claims & clues"),
      style: "heading",
      anchor: "start",
      size: 11.5,
    },
    {
      mark: "key",
      at: [470, 62],
      columns: 2,
      width: 216,
      size: 11.5,
      items: [
        { text: curly("Chris’s command"), tint: "blue" },
        { text: curly("Rival fleet"), tint: "orange" },
        { text: curly("Flagship / prize"), tint: "green" },
        { text: curly("Fire or wreck"), tint: "red" },
        { text: curly("Confession page"), tint: "gold" },
        { text: curly("Time-seam clue"), tint: "violet" },
        { text: curly("Custody handoff"), line: "solid", arrow: true, tint: "blue" },
        { text: curly("Disputed loop"), line: "dashed", arrow: true, tint: "rose" },
      ],
    },

    // Masthead Right: Reading Posture heading & caption
    {
      mark: "text",
      at: [924, 42],
      text: curly("Two readings in View"),
      style: "heading",
      anchor: "start",
      tint: "rose",
      size: 11.5,
    },
    {
      mark: "text",
      at: [1145, 142],
      text: curly("Switch hypotheses in View; return stays open"),
      style: "caption",
      anchor: "middle",
      tint: "rose",
      size: 11.5,
    },

    // Section I heading & centered maritime stream divider caption
    {
      mark: "text",
      at: [700, 176],
      text: curly("I · Ship custody & fleet streams"),
      style: "heading",
      anchor: "middle",
      tint: "blue",
      size: 12,
    },
    {
      mark: "text",
      at: [700, 299],
      text: curly("Chris’s command (above)  ·  Sabina & rivals (below)"),
      style: "caption",
      anchor: "middle",
      tint: "blue",
      size: 11,
      lens: ["all", "ships"],
    },

    // Section II heading & 3 column captions
    {
      mark: "text",
      at: [700, 430],
      text: curly("II · Confession claims vs. time-seam spine"),
      style: "heading",
      anchor: "middle",
      tint: "red",
      size: 12,
    },
    {
      mark: "text",
      at: [307, 447],
      text: curly("Father Chris’s framing vs. chapter text"),
      style: "caption",
      anchor: "middle",
      tint: "red",
      size: 11,
      lens: ["all", "confession"],
    },
    {
      mark: "text",
      at: [700, 447],
      text: curly("Time-seam spine · 1665–1692 / 21st c."),
      style: "caption",
      anchor: "middle",
      tint: "gold",
      size: 11,
    },
    {
      mark: "text",
      at: [1093, 447],
      text: curly("Time-seam clues, slips & anachronisms"),
      style: "caption",
      anchor: "middle",
      tint: "violet",
      size: 11,
      lens: ["all", "clues"],
    },

    // Section III footer heading
    {
      mark: "text",
      at: [700, 857],
      text: curly("III · Open return & quiet arcs"),
      style: "heading",
      anchor: "middle",
      tint: "gold",
      size: 12,
    }
  );

  // ===========================================================================
  // GEOGRAPHY, PLACES & 4 CURATED BOARD TOURS (book-01.json)
  // ===========================================================================
  const geography = {
    chart: "diagram",
    archetype: "board",
    brief: BRIEF,
    cartouche: [242, 92],
    subtitle: curly("Ships, contradictions and time-seam clues"),
    note: curly("Pairs Pirate Freedom’s vessel custody and renaming streams (Santa Charita to Weald, Duquesa de Corruna to New Ark, Windward’s triangular J-I-B sail, Magdelena and Rosa, Castillo Blanco’s fire, San Vincente to Santa Sabina de Roma, and Burt’s Pacific fleet) with twelve cross-chapter confession contradictions and time-seam clues flanking an engraved time-seam spine. Toggle the hypothesis to test a closed-loop reading while keeping the printed open ending distinct."),
    sources: st.list,
    hypotheses: [
      {
        id: "closed-loop",
        label: curly("Suppose the loop closes"),
        default: false,
        note: curly("Highlights disputed secondary readings arguing Ignacio’s Veracruz presence proves Father Chris’s return succeeds and Lesage’s ‘rital’ plus four ships imply a second traveler."),
      },
    ],
    spec,
    dynamic: {
      defaultMode: "all",
      modes: [
        { id: "all", label: curly("As narrated (open)"), note: curly("Follows the printed ending: Miami flight unfinished, Valentin’s cave killer unsettled, Lesage’s Río Hato arrival unexplained.") },
        { id: "closed-loop", label: curly("Suppose loop closes"), note: curly("Highlights disputed closed-loop and second-traveler readings while keeping textual gaps explicitly flagged.") },
      ],
      lenses: [
        { id: "all", label: curly("Full cross-index") },
        { id: "ships", label: curly("Ships & renamings"), note: curly("Isolates every capture, renaming, and vessel fate from Santa Charita to Chris’s solo sloop.") },
        { id: "confession", label: curly("Narrator vs. text"), note: curly("Isolates Father Chris’s surface claims alongside contradicting cross-chapter evidence.") },
        { id: "clues", label: curly("Time-seam & riddles"), note: curly("Isolates watches, paid chicken, parish name slip, ‘rital’, Hoodahs, and historical anachronisms.") },
      ],
      presets: [
        { id: "full-ledger", label: curly("All ships & clues"), lens: "all", focusId: "cl-preface-michet", note: curly("Overview of all vessel custody streams and twelve cross-chapter confession and time-seam pairings.") },
        { id: "ship-custody", label: curly("Vessel custody streams"), lens: "ships", focusId: "sh-santa-charita", note: curly("Traces Santa Charita to Weald, New Ark, Windward, Magdelena, Castillo Blanco, Sabina, Snow Lady, and the seven Pacific ships.") },
        { id: "unreliable-confession", label: curly("Unreliable confession"), lens: "confession", focusId: "cl-preface-michet", note: curly("Compares Preface vs. Ch. 13 Michet, Estrellita’s hands, Pilar’s rebuttal, Dobkin’s vote reversal, and Chris’s vow casuistry.") },
        { id: "time-anomalies", label: curly("Time-seam & anachronisms"), lens: "clues", focusId: "cl-chicken-loop", note: curly("Highlights watches, paid chicken, the Our Lady of Bethlehem parish slip, ‘rital’, Hoodahs’s name slip, and 1976 Lake Bayana.") },
        { id: "suppose-closed", label: curly("Suppose the loop closes"), mode: "closed-loop", hypothesis: "closed-loop", note: curly("Switches to the disputed hypothesis view highlighting closed-loop and second-traveler arguments.") },
      ],
      clickAction: "trace",
    },
  };

  const places = {
    settlements: {},
    titles: {},
    regions: {
      [curly("Ship custody & fleet streams")]: [34, 166, 1332, 246],
      [curly("Confession claims vs. time-seam spine")]: [34, 424, 1332, 416],
      [curly("Open return & quiet arcs")]: [34, 850, 1332, 80],
    },
  };

  // Build 4 curated step-through board tours (book-01.json) with distinct original prose
  // and Track B Tor Books 2007 primary-text citations.
  const cardById = new Map(spec.filter((m) => m.id && m.name).map((m) => [m.id, m.name]));
  const bSrc = sourceTable();
  const buildRoute = (r) => {
    const visits = r.visits.map((v) => {
      const place = cardById.get(v.cardId);
      if (!place) throw new Error(`Unknown board cardId in route ${r.name}: ${v.cardId}`);
      return {
        id: v.id,
        place,
        label: curly(v.label),
        locator: curly(v.locator),
        note: curly(v.note),
        refs: bSrc.refs(v.cites),
      };
    });
    return {
      name: curly(r.name),
      ...(r.major ? { major: true } : {}),
      ...(r.tint ? { tint: r.tint } : {}),
      time: curly(r.time),
      note: curly(r.note),
      refs: bSrc.refs(r.cites),
      stops: visits.map((v) => v.place),
      visits,
    };
  };

  const routes = [
    buildRoute({
      name: "Chris’s Ship Custody Chain",
      major: true,
      tint: "#235480",
      time: "Ch. 2–34",
      note: "Follows every vessel Chris sails, buys, captures, or loses across the Caribbean and Pacific—from his Cuban novice brig to the solo sloop broken in a Veracruz hurricane.",
      cites: [CITE.CH02, CITE.CH05, CITE.CH06, CITE.CH07, CITE.CH09, CITE.CH12, CITE.CH15, CITE.CH22, CITE.CH23, CITE.CH24, CITE.CH34, CITE.GLOSSARY],
      visits: [
        {
          id: "pfb-chris/santa-charita",
          cardId: "sh-santa-charita",
          label: "Novice deckhand on the Spanish brig",
          locator: "Ch. 2–5, pp. 27–58",
          note: "Slipping away from Havana’s monastery, Chris signs onto the merchant brig Santa Charita, learns sail handling between Veracruz and Spain, and watches pirates take her off Cuba.",
          cites: [CITE.CH02, CITE.CH03, CITE.CH05],
        },
        {
          id: "pfb-chris/new-ark",
          cardId: "sh-new-ark",
          label: "First prize and seventeenth-century logbook",
          locator: "Ch. 6–7, pp. 61–75",
          note: "Seizing the slaver Duquesa de Corruna gives Chris his first command; her dated entries expose his jump into the 1600s before he frees Mahu and sells her at Port Royal.",
          cites: [CITE.CH06, CITE.CH07, CITE.GLOSSARY],
        },
        {
          id: "pfb-chris/windward",
          cardId: "sh-windward",
          label: "Rigging the triangular J-I-B headsail",
          locator: "Ch. 7, pp. 75–79",
          note: "With Port Royal silver, Chris buys the swift cutter Windward and cuts a modern triangular jib labeled J, I, and B from Fr. Luis’s geometry before losing her at Tortuga.",
          cites: [CITE.CH07],
        },
        {
          id: "pfb-chris/magdelena",
          cardId: "sh-magdelena",
          label: "Twenty-two guns and the prize Rosa",
          locator: "Ch. 9–13, pp. 97–133",
          note: "Commissioned under Magdelena’s twenty-two cannon, Chris drills a French-buccaneer crew, captures the merchantman Rosa to liberate young Willy, and executes Michet on her deck.",
          cites: [CITE.CH09, CITE.CH11, CITE.CH12, CITE.CH13, CITE.GLOSSARY],
        },
        {
          id: "pfb-chris/castillo",
          cardId: "sh-castillo",
          label: "Secret compartments burned at Cow Island",
          locator: "Ch. 15–23, pp. 149–222",
          note: "Prize galley Castillo Blanco conceals both maid Estrellita behind cabin woodwork and murderous husband Jaime inside her bilge until flames consume her at Cow Island.",
          cites: [CITE.CH15, CITE.CH17, CITE.CH18, CITE.CH23],
        },
        {
          id: "pfb-chris/sabina",
          cardId: "sh-vincente-sabina",
          label: "Renaming Vincente for his bride",
          locator: "Ch. 22–24, pp. 207–228",
          note: "Boarded as San Vincente de Zaragozza during the Cow Island crisis, the big Spanish warship sails into the Pearl Islands muster freshly renamed Santa Sabina de Roma.",
          cites: [CITE.CH22, CITE.CH23, CITE.CH24, CITE.GLOSSARY],
        },
        {
          id: "pfb-chris/solo-sloop",
          cardId: "sh-solo-sloop",
          label: "Lone Veracruz sloop wrecked at sea",
          locator: "Ch. 34, pp. 308–312",
          note: "Stripped of ships and fortune after Pacific betrayal, Chris buys one small sloop in Veracruz, sails five days toward Cuba, and loses her beneath a hurricane.",
          cites: [CITE.CH34],
        },
      ],
    }),

    buildRoute({
      name: "Burt & Lesage’s Rival Fleets",
      tint: "#874009",
      time: "Ch. 5–34",
      note: "Traces how Captain Abraham Burt and Captain Lesage strip away Chris’s prizes, assemble a seven-ship Pacific armada, fight off Callao, and divide the plunder.",
      cites: [CITE.CH05, CITE.CH07, CITE.CH19, CITE.CH28, CITE.CH30, CITE.CH31, CITE.CH32, CITE.CH33, CITE.CH34, CITE.GLOSSARY],
      visits: [
        {
          id: "pfb-rivals/weald",
          cardId: "sh-santa-charita",
          label: "Burt turns Santa Charita into Weald",
          locator: "Ch. 5, p. 58; Ch. 31, p. 287",
          note: "Sailing aboard Macérer, Burt captures Chris’s first brig, mounts two heavy quarterdeck carronades, and renames her Weald for his boyhood home in Surrey.",
          cites: [CITE.CH05, CITE.CH31, CITE.GLOSSARY],
        },
        {
          id: "pfb-rivals/windward",
          cardId: "sh-windward",
          label: "Seized at Tortuga and given to Lesage",
          locator: "Ch. 7, p. 79; Ch. 19, p. 185",
          note: "Confiscating Chris’s newly rigged cutter at Tortuga, Burt later hands Windward’s wheel to French captain Lesage—putting Chris’s own headsail craft into a rival’s squadron.",
          cites: [CITE.CH07, CITE.CH19],
        },
        {
          id: "pfb-rivals/snow-lady",
          cardId: "sh-snow-lady",
          label: "Burt’s four-captain buccaneer squadron",
          locator: "Ch. 28, p. 265; Ch. 31, p. 290",
          note: "To raid Maracaibo and cross south, Burt unites Gosling’s captured Snow Lady with Hal Harker’s Princess, Red Jack’s Fancy, and Tom Jackson’s Rescue.",
          cites: [CITE.CH28, CITE.CH30, CITE.CH31],
        },
        {
          id: "pfb-rivals/callao",
          cardId: "sh-pacific-seven",
          label: "Seven pirate hulls off Callao",
          locator: "Ch. 31–33, pp. 290–299",
          note: "Rounding Magellan without Lesage, Burt’s seven vessels wait ten days off Peru to tackle treasure galleons San Felipo, Socorro, and Zumaya in a brutal broadside.",
          cites: [CITE.CH31, CITE.CH32, CITE.CH33],
        },
        {
          id: "pfb-rivals/bretagne",
          cardId: "sh-solo-sloop",
          label: "Lesage ambushes Burt with four warships",
          locator: "Ch. 33–34, pp. 302–306",
          note: "At Río Hato, Lesage sweeps out of nowhere aboard Bretagne leading four fresh warships, forcing Burt’s battered Pacific survivors to yield their silver haul.",
          cites: [CITE.CH33, CITE.CH34],
        },
        {
          id: "pfb-rivals/pearls",
          cardId: "cl-burt-pearls",
          label: "Weald’s hidden silver off Nicaragua",
          locator: "Ch. 31, p. 287; Ch. 33–34, pp. 304–308",
          note: "Yet Burt outwits Lesage’s ambush in advance, detaching Weald early to cache his Surrey hoard among eastern Nicaragua’s Pearl Islands where Mahu later crosses paths.",
          cites: [CITE.CH31, CITE.CH33, CITE.CH34, CITE.GLOSSARY],
        },
      ],
    }),

    buildRoute({
      name: "Six Confession Contradictions",
      tint: "#9a2d22",
      time: "Preface & Ch. 1–34",
      note: "Steps through six points where Father Chris’s smooth self-justification collides directly with details he lets slip across earlier or later chapters.",
      cites: [CITE.PREFACE, CITE.CH02, CITE.CH04, CITE.CH06, CITE.CH10, CITE.CH11, CITE.CH13, CITE.CH15, CITE.CH16, CITE.CH17, CITE.CH18, CITE.CH20, CITE.CH22, CITE.CH23, CITE.CH24, CITE.CH26, CITE.CH27, CITE.CH33, CITE.CH34],
      visits: [
        {
          id: "pfb-conf/michet",
          cardId: "cl-preface-michet",
          label: "Rectory confession vs. Michet’s killing",
          locator: "Preface, pp. 14–15; Ch. 13, pp. 132–133",
          note: "Chris tells his Saturday penitent the killing happened in battle, yet Chapter 13 shows him luring unarmed Michet into a handshake trap after Rosa’s fight ended.",
          cites: [CITE.PREFACE, CITE.CH13],
        },
        {
          id: "pfb-conf/sabina",
          cardId: "cl-sabina-swap",
          label: "Lady’s soft hands expose Novia’s alias",
          locator: "Ch. 4, p. 45; Ch. 10, p. 109; Ch. 17–18, pp. 168–176",
          note: "Chris accepts Novia’s story that she is lowly maid Estrellita until flushing the real Estrellita from Castillo Blanco’s false wall exposes Sabina Guzmán’s aristocratic swap.",
          cites: [CITE.CH04, CITE.CH10, CITE.CH17, CITE.CH18],
        },
        {
          id: "pfb-conf/jaime",
          cardId: "cl-jaime-stowaway",
          label: "Pilar shatters the drowned-husband tale",
          locator: "Ch. 16, pp. 157–162; Ch. 20, p. 189; Ch. 22–23, pp. 208–222",
          note: "After Novia paints Jaime as a poor man who leapt overboard, Pilar’s testimony unmasks a wealthy predator lurking beneath deckboards to strangle five victims.",
          cites: [CITE.CH16, CITE.CH20, CITE.CH22, CITE.CH23],
        },
        {
          id: "pfb-conf/dobkin",
          cardId: "cl-dobkin-vote",
          label: "Reversing Dobkin’s Long Bay ballot",
          locator: "Ch. 24, p. 228; Ch. 26, p. 253; Ch. 27, p. 259",
          note: "In Chapter 24 Hal Harker reports Dobkin favored raiding Maracaibo; three chapters later Burt insists Dobkin opposed it, and neither Harker nor Chris objects.",
          cites: [CITE.CH24, CITE.CH26, CITE.CH27],
        },
        {
          id: "pfb-conf/azuka",
          cardId: "cl-azuka-papers",
          label: "Missing transfer and fragile freedom paper",
          locator: "Ch. 6, p. 64; Ch. 11, pp. 114–117; Ch. 15, p. 147; Ch. 33, p. 299",
          note: "Chris glosses over how Azuka moved from Lesage to auction at Virgin Gorda, pens her flimsy manumission himself at gunpoint, and mourns her death off Callao.",
          cites: [CITE.CH06, CITE.CH11, CITE.CH15, CITE.CH33],
        },
        {
          id: "pfb-conf/capo",
          cardId: "cl-capo-casuistry",
          label: "Mob-boss pride and chastity loopholes",
          locator: "Ch. 2, p. 29; Ch. 11, p. 117; Ch. 17, p. 164; Ch. 34, p. 312",
          note: "Boasting of mob-bred height, cutting short his street-fight chase, and arguing future priesthood vows cannot restrain seventeenth-century affairs expose Chris’s self-serving logic.",
          cites: [CITE.CH02, CITE.CH11, CITE.CH17, CITE.CH24, CITE.CH34],
        },
      ],
    }),

    buildRoute({
      name: "Six Time-Seam Anachronisms",
      tint: "#623878",
      time: "Ch. 1–34 & Glossary",
      note: "Follows six temporal fractures—vanished watches, swapped church names, twentieth-century slang, an empty cave musket, a castaway’s slip, and modern engineering—ending mid-air.",
      cites: [CITE.CH01, CITE.CH05, CITE.CH07, CITE.CH08, CITE.CH13, CITE.CH14, CITE.CH19, CITE.CH20, CITE.CH21, CITE.CH26, CITE.CH29, CITE.CH30, CITE.CH31, CITE.CH33, CITE.CH34, CITE.GLOSSARY],
      visits: [
        {
          id: "pfb-seam/watches",
          cardId: "cl-chicken-loop",
          label: "Missing watches and Ignacio’s mirror face",
          locator: "Ch. 1, pp. 18–22; Ch. 34, pp. 309–312",
          note: "Wristwatches vanish inside the monastery while weeping Brother Ignacio admits settling Chris’s Havana chicken debt and bears Chris’s own aged features in Veracruz.",
          cites: [CITE.CH01, CITE.CH34],
        },
        {
          id: "pfb-seam/parish",
          cardId: "cl-parish-name-slip",
          label: "Abbey name bleeding into rural parish",
          locator: "Ch. 20, p. 191; Ch. 21, p. 205; Glossary, p. 318",
          note: "Mid-confession Chris names Father Wahl’s country church Our Lady of Bethlehem, then switches to Holy Family—betraying a slip with the Cuban monastery’s title.",
          cites: [CITE.CH20, CITE.CH21, CITE.CH30, CITE.GLOSSARY],
        },
        {
          id: "pfb-seam/lesage",
          cardId: "cl-lesage-hole",
          label: "Modern slang and four Pacific warships",
          locator: "Ch. 13, p. 130; Ch. 33, p. 302; Ch. 34, p. 306",
          note: "Azuka echoes Lesage’s twentieth-century French slur ‘rital’, and despite skipping Portobello and Magellan, Lesage materializes on Panama’s Pacific shore commanding four ships.",
          cites: [CITE.CH13, CITE.CH33, CITE.CH34],
        },
        {
          id: "pfb-seam/valentin",
          cardId: "cl-valentin-musket",
          label: "Empty gifted musket beside two bodies",
          locator: "Ch. 8, pp. 86–91; Ch. 21, pp. 203–205",
          note: "Returning to Valentin’s Hispaniola cave, Chris finds both lovers dried and shot once while his own gifted musket lies spent beside them with the bounty unclaimed.",
          cites: [CITE.CH08, CITE.CH21],
        },
        {
          id: "pfb-seam/hoodahs",
          cardId: "cl-hoodahs-slip",
          label: "Castaway calls disguised Chris by name",
          locator: "Ch. 29, pp. 270–275; Ch. 31, p. 291",
          note: "Marooned from Captain Swan’s 1684 voyage, Moskito guide Hoodahs greets disguised ‘Señor de Messina’ as Chris unprompted before guiding the raiders past an ambush.",
          cites: [CITE.CH29, CITE.CH30, CITE.CH31],
        },
        {
          id: "pfb-seam/anachronisms",
          cardId: "cl-anachronisms",
          label: "Compressed buccaneer era and Lake Bayana",
          locator: "Ch. 5, 14, 19, 21, 26, 29, 33; Glossary, p. 318",
          note: "Governor d’Ogeron, Morgan’s 1671 raid, and Swan’s 1684 cruise share one decade with 1770s carronades, 1749 Port-au-Prince, and 1976 hydroelectric Lake Bayana.",
          cites: [CITE.CH05, CITE.CH07, CITE.CH14, CITE.CH19, CITE.CH20, CITE.CH21, CITE.CH26, CITE.CH29, CITE.CH33, CITE.GLOSSARY],
        },
        {
          id: "pfb-seam/open-end",
          cardId: "hyp-banner-open",
          label: "Account breaks off above the sea",
          locator: "Ch. 34, p. 312",
          note: "Father Chris closes his notebook aboard the jet bound for Miami, refusing to show whether he reaches Cuba’s gate or ever closes Ignacio’s circle.",
          cites: [CITE.CH34],
        },
      ],
    }),
  ];

  const book = {
    title: TITLE,
    series: TITLE,
    limits: curly("Traces all ship custody chains, narrator contradictions, and time-seam clues across the thirty-six units of Gene Wolfe, Pirate Freedom (Tor Books, 2007), keeping the Miami return open."),
    sources: bSrc.list,
    routes,
  };

  const map = {
    version: 1,
    id: "pirate-freedom-board",
    name: curly("Confession, Ships & Clues"),
    title: TITLE,
    author: AUTHOR,
    category: CATEGORY,
    layout: "dense",
    preview: [22, 22, 1356, 916],
    geography: "geography.json",
    places: "places.json",
    books: ["book-01.json"],
  };

  writeJSON(path.join(dir, "map.json"), map);
  writeJSON(path.join(dir, "geography.json"), geography);
  writeJSON(path.join(dir, "places.json"), places);
  writeJSON(path.join(dir, "book-01.json"), book);
  writeStage(dir, "live");

  return weigh(path.join(dir, "map.json"));
}

module.exports = { buildLedgerBoard };
