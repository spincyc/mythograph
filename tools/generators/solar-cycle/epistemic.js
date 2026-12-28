// Pure visual open-parchment board renderer for `solar-cycle-epistemic`
// (diagram:board v2 — *Scribes, Masks & Minds*).
// Holds ONLY sculpted Wolfean SVG emblem paths (uppercase M/L/H/V/Q/C/Z),
// card boxes, zero-crossing orthogonal link routes, hairline section rules,
// named tints, key swatch styles, and region camera boxes.
// 100% of literary prose, cards, links, hypotheses, lenses, presets, motifs,
// citations, and curated tours load strictly from `sources/solar-cycle/` via common.js.
"use strict";

const path = require("node:path");
const { weigh } = require("../../kit/write");
const {
  getGroup,
  getSheet,
  resolveSheetDir,
  scopeFilter,
  sourceIndex,
  writeJSON,
  writeStage,
  sheetTours,
  shortNote,
} = require("./common");
const { sheetWords, tagSheet } = require("../../kit/source");

const SHEET_ID = "solar-cycle-epistemic";
const { say } = sheetWords(getGroup(), SHEET_ID);
const r1 = (n) => Math.round(n * 10) / 10;

// =============================================================================
// GEOMETRIC PRIMITIVES (pure uppercase M, L, H, V, Q, C, Z — zero SVG 'A')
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

function arcPts(cx, cy, rx, ry, deg0, deg1, steps = 18) {
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const rad = ((deg0 + ((deg1 - deg0) * i) / steps) * Math.PI) / 180;
    pts.push([r1(cx + Math.cos(rad) * rx), r1(cy + Math.sin(rad) * ry)]);
  }
  return pts;
}

function polyPath(pts, closed = false) {
  return (
    `M${pts[0][0]} ${pts[0][1]} ` +
    pts.slice(1).map((p) => `L${p[0]} ${p[1]}`).join(" ") +
    (closed ? " Z" : "")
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
  return `M${r1(cx)} ${r1(cy - ry)} L${r1(cx + rx)} ${r1(cy)} L${r1(cx)} ${r1(cy + ry)} L${r1(cx - rx)} ${r1(cy)} Z`;
}

// =============================================================================
// SCULPTED WOLFEAN COPPERPLATE SVG EMBLEMS (pure M/L/H/V/Q/C/Z vector paths)
// =============================================================================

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

// 1. Left Masthead Emblem: Welded Lead Coffer & Shattered Sapphire Thorn (New Sun)
function leadCofferThornEmblem(cx, cy, motif, src) {
  const vx = cx - 4;
  const vy = cy - 4;
  const rigging = [
    `M${r1(cx - 68)} ${r1(cy - 44)} L${r1(cx + 62)} ${r1(cy + 36)}`,
    `M${r1(cx - 70)} ${r1(cy - 26)} L${r1(cx + 46)} ${r1(cy + 46)}`,
    `M${r1(cx - 50)} ${r1(cy - 50)} L${r1(cx + 68)} ${r1(cy + 18)}`,
  ].join(" ");
  const vortexOuter = ellipsePath(vx, vy, 62, 38);
  const vortexArms = [
    polyPath(arcPts(vx, vy, 49, 29, -158, -18, 14), false),
    polyPath(arcPts(vx, vy, 49, 29, 22, 162, 14), false),
    polyPath(arcPts(vx, vy, 35, 20, -135, -35, 10), false),
  ].join(" ");
  const stars = [
    starPath(cx - 58, cy - 34, 5.4, 1.8, 4),
    starPath(cx + 52, cy - 38, 5.0, 1.7, 4),
    starPath(cx - 56, cy + 34, 4.4, 1.5, 4),
    starPath(cx + 60, cy + 6, 4.2, 1.4, 4),
    starPath(cx - 8, cy - 46, 3.8, 1.3, 4),
  ].join(" ");

  // Welded isometric lead coffer (left-center) with engraved iron hatching & wool cord
  const bx = cx - 22;
  const by = cy + 6;
  const cofferTop = `M${r1(bx - 32)} ${r1(by - 12)} L${r1(bx - 16)} ${r1(by - 26)} L${r1(bx + 34)} ${r1(by - 26)} L${r1(bx + 18)} ${r1(by - 12)} Z`;
  const cofferFront = `M${r1(bx - 32)} ${r1(by - 12)} H${r1(bx + 18)} V${r1(by + 18)} H${r1(bx - 32)} Z`;
  const cofferSide = `M${r1(bx + 18)} ${r1(by - 12)} L${r1(bx + 34)} ${r1(by - 26)} V${r1(by + 4)} L${r1(bx + 18)} ${r1(by + 18)} Z`;
  const cofferHatch = [
    // Side-face iron shading hatch
    `M${r1(bx + 21)} ${r1(by - 9)} V${r1(by + 15)}`,
    `M${r1(bx + 25)} ${r1(by - 13)} V${r1(by + 11)}`,
    `M${r1(bx + 29)} ${r1(by - 17)} V${r1(by + 7)}`,
    // Melted seamless weld seam + lockplate + forged iron bands
    `M${r1(bx - 32)} ${r1(by - 5)} Q${r1(bx - 20)} ${r1(by - 7.5)} ${r1(bx - 7)} ${r1(by - 4.5)} Q${r1(bx + 6)} ${r1(by - 2.5)} ${r1(bx + 18)} ${r1(by - 5)}`,
    `M${r1(bx + 18)} ${r1(by - 5)} L${r1(bx + 34)} ${r1(by - 19)}`,
    `M${r1(bx - 14)} ${r1(by - 26)} L${r1(bx - 22)} ${r1(by - 12)} V${r1(by + 18)}`,
    `M${r1(bx + 16)} ${r1(by - 26)} L${r1(bx + 8)} ${r1(by - 12)} V${r1(by + 18)}`,
    `M${r1(bx - 11)} ${r1(by - 12)} H${r1(bx - 3)} V${r1(by + 1)} H${r1(bx - 11)} Z`,
    `M${r1(bx - 7)} ${r1(by - 8)} V${r1(by - 2)}`,
    // Corner rivets
    `M${r1(bx - 28)} ${r1(by + 13)} H${r1(bx - 26)} M${r1(bx + 12)} ${r1(by + 13)} H${r1(bx + 14)}`,
  ].join(" ");
  // Knotted wool cloak cord wrapping the chest
  const cloakKnot = [
    `M${r1(bx - 34)} ${r1(by + 4)} Q${r1(bx - 12)} ${r1(by + 8)} ${r1(bx + 18)} ${r1(by + 4)}`,
    `M${r1(bx - 7)} ${r1(by + 7)} L${r1(bx - 13)} ${r1(by + 22)} M${r1(bx - 7)} ${r1(by + 7)} L${r1(bx)} ${r1(by + 21)}`,
  ].join(" ");

  // Shattered faceted blue sapphire + cruelly hooked black rose thorn (right-foreground)
  const tx = cx + 40;
  const ty = cy + 8;
  const sapphireLeft = `M${r1(tx - 18)} ${r1(ty - 12)} L${r1(tx - 7)} ${r1(ty - 26)} L${r1(tx - 1)} ${r1(ty - 6)} L${r1(tx - 13)} ${r1(ty + 12)} Z`;
  const sapphireRight = `M${r1(tx + 9)} ${r1(ty - 20)} L${r1(tx + 22)} ${r1(ty - 6)} L${r1(tx + 17)} ${r1(ty + 15)} L${r1(tx + 5)} ${r1(ty + 4)} Z`;
  const sapphireFacets = [
    `M${r1(tx - 13)} ${r1(ty - 10)} L${r1(tx - 7)} ${r1(ty - 26)} L${r1(tx - 7)} ${r1(ty + 1)}`,
    `M${r1(tx + 15)} ${r1(ty - 8)} L${r1(tx + 9)} ${r1(ty - 20)} M${r1(tx + 15)} ${r1(ty - 8)} L${r1(tx + 17)} ${r1(ty + 15)}`,
    `M${r1(tx - 20)} ${r1(ty + 18)} L${r1(tx - 12)} ${r1(ty + 14)} L${r1(tx - 14)} ${r1(ty + 23)} Z`,
    `M${r1(tx + 12)} ${r1(ty + 19)} L${r1(tx + 20)} ${r1(ty + 16)} L${r1(tx + 16)} ${r1(ty + 25)} Z`,
  ].join(" ");
  const hookedThorn = [
    `M${r1(tx - 10)} ${r1(ty + 24)}`,
    `Q${r1(tx - 8)} ${r1(ty + 4)} ${r1(tx + 2)} ${r1(ty - 17)}`,
    `Q${r1(tx + 9)} ${r1(ty - 29)} ${r1(tx + 14)} ${r1(ty - 34)}`,
    `Q${r1(tx + 10)} ${r1(ty - 14)} ${r1(tx + 6)} ${r1(ty + 6)}`,
    `Q${r1(tx + 4)} ${r1(ty + 19)} ${r1(tx + 9)} ${r1(ty + 25)}`,
    `Q${r1(tx)} ${r1(ty + 27)} ${r1(tx - 10)} ${r1(ty + 24)}Z`,
  ].join(" ");
  // Dense dark engraving ridges inside the hooked black thorn
  const thornRidges = [
    `M${r1(tx - 5)} ${r1(ty + 22)} Q${r1(tx - 3)} ${r1(ty + 3)} ${r1(tx + 7)} ${r1(ty - 22)}`,
    `M${r1(tx - 1)} ${r1(ty + 23)} Q${r1(tx + 1)} ${r1(ty + 6)} ${r1(tx + 8)} ${r1(ty - 14)}`,
    `M${r1(tx + 3)} ${r1(ty + 23)} Q${r1(tx + 3)} ${r1(ty + 11)} ${r1(tx + 7)} ${r1(ty - 4)}`,
  ].join(" ");
  const thornSpark = starPath(tx + 12, ty - 31, 8.2, 2.6, 6);

  return [
    { mark: "shape", path: vortexOuter, tint: "violet", line: "dotted", weight: 0.9, lens: ["lens-scribe-chains", "lens-relic-mechanics"] },
    { mark: "shape", path: vortexArms, tint: "violet", line: "dashed", weight: 0.9, lens: ["lens-scribe-chains", "lens-relic-mechanics"] },
    { mark: "shape", path: rigging, tint: "gold", line: "solid", weight: 0.75, lens: ["lens-scribe-chains", "lens-relic-mechanics"] },
    { mark: "shape", path: stars, fill: "gold", tint: "gold", line: "solid", weight: 0.75, lens: ["lens-scribe-chains", "lens-relic-mechanics"] },
    { mark: "shape", path: cofferSide, fill: "orange", tint: "gold", line: "solid", weight: 1.25, lens: ["lens-scribe-chains", "lens-relic-mechanics"] },
    { mark: "shape", path: cofferTop, fill: "paper", tint: "gold", line: "solid", weight: 1.2, lens: ["lens-scribe-chains", "lens-relic-mechanics"] },
    {
      mark: "shape",
      ...clickableMotifMeta(motif, src),
      path: cofferFront,
      fill: "gold",
      tint: "gold",
      line: "solid",
      weight: 1.5,
      lens: ["lens-scribe-chains", "lens-relic-mechanics"],
    },
    { mark: "shape", path: cofferHatch, tint: "orange", line: "solid", weight: 1.0, lens: ["lens-scribe-chains", "lens-relic-mechanics"] },
    { mark: "shape", path: cloakKnot, tint: "red", line: "solid", weight: 1.05, lens: ["lens-scribe-chains", "lens-relic-mechanics"] },
    { mark: "shape", path: `${sapphireLeft} ${sapphireRight}`, fill: "blue", tint: "blue", line: "solid", weight: 1.15, lens: ["lens-relic-mechanics"] },
    { mark: "shape", path: sapphireFacets, tint: "blue", line: "solid", weight: 0.85, lens: ["lens-relic-mechanics"] },
    { mark: "shape", path: hookedThorn, fill: "violet", tint: "violet", line: "solid", weight: 1.5, lens: ["lens-relic-mechanics"] },
    { mark: "shape", path: thornRidges, tint: "red", line: "solid", weight: 0.95, lens: ["lens-relic-mechanics"] },
    { mark: "shape", path: thornSpark, fill: "red", tint: "orange", line: "solid", weight: 0.95, lens: ["lens-relic-mechanics"] },
  ];
}

// 2. Right Masthead Emblem: Night Chough (Oreb) perched over Twin Orbs of Blue & Green (Short Sun)
function choughTwinOrbsEmblem(cx, cy, motif, src) {
  const blueX = cx - 34;
  const blueY = cy + 25;
  const greenX = cx + 34;
  const greenY = cy + 25;
  const orbR = 24;

  // Conjunction arc + miniature spool-shaped Whorl starcrosser
  const conjArc = polyPath(arcPts(cx, cy + 19, 60, 38, -158, -22, 16), false);
  const wx = cx + 48;
  const wy = cy - 32;
  const whorlSpool = [
    `M${r1(wx - 16)} ${r1(wy - 6)} H${r1(wx + 16)} L${r1(wx + 12)} ${r1(wy - 2.5)} H${r1(wx - 12)} Z`,
    `M${r1(wx - 12)} ${r1(wy - 2.5)} H${r1(wx + 12)} V${r1(wy + 3.5)} H${r1(wx - 12)} Z`,
    `M${r1(wx - 16)} ${r1(wy + 7)} H${r1(wx + 16)} L${r1(wx + 12)} ${r1(wy + 3.5)} H${r1(wx - 12)} Z`,
  ].join(" ");
  const whorlLongSun = `M${r1(wx - 9)} ${r1(wy + 0.5)} H${r1(wx + 9)} M${r1(wx - 21)} ${r1(wy + 0.5)} H${r1(wx - 15)} M${r1(wx + 15)} ${r1(wy + 0.5)} H${r1(wx + 21)}`;

  // Blue planet: ocean meridian bands, coastal cliffs, island archipelago
  const blueWaves = [
    `M${r1(blueX - 20)} ${r1(blueY - 8)} Q${r1(blueX - 8)} ${r1(blueY - 12)} ${r1(blueX + 2)} ${r1(blueY - 8)} Q${r1(blueX + 12)} ${r1(blueY - 4)} ${r1(blueX + 20)} ${r1(blueY - 8)}`,
    `M${r1(blueX - 22)} ${r1(blueY + 1)} Q${r1(blueX - 10)} ${r1(blueY - 3)} ${r1(blueX + 2)} ${r1(blueY + 1)} Q${r1(blueX + 12)} ${r1(blueY + 5)} ${r1(blueX + 22)} ${r1(blueY + 1)}`,
    `M${r1(blueX - 18)} ${r1(blueY + 10)} Q${r1(blueX - 6)} ${r1(blueY + 7)} ${r1(blueX + 6)} ${r1(blueY + 10)} Q${r1(blueX + 14)} ${r1(blueY + 13)} ${r1(blueX + 18)} ${r1(blueY + 10)}`,
    `M${r1(blueX - 9)} ${r1(blueY + 17)} Q${r1(blueX)} ${r1(blueY + 15)} ${r1(blueX + 9)} ${r1(blueY + 17)}`,
  ].join(" ");
  const blueArchipelago = [
    `M${r1(blueX - 13)} ${r1(blueY - 12)} L${r1(blueX - 5)} ${r1(blueY - 17)} L${r1(blueX + 4)} ${r1(blueY - 13)} L${r1(blueX - 4)} ${r1(blueY - 10)} Z`,
    `M${r1(blueX + 4)} ${r1(blueY + 4)} L${r1(blueX + 13)} ${r1(blueY + 2)} L${r1(blueX + 10)} ${r1(blueY + 8)} Z`,
    `M${r1(blueX - 15)} ${r1(blueY + 4)} L${r1(blueX - 7)} ${r1(blueY + 3)} L${r1(blueX - 9)} ${r1(blueY + 8)} Z`,
  ].join(" ");

  // Green planet: layered dense jungle canopy terraces & vine meridians
  const greenCanopy = [
    `M${r1(greenX - 21)} ${r1(greenY + 4)} Q${r1(greenX - 16)} ${r1(greenY - 10)} ${r1(greenX - 6)} ${r1(greenY - 6)} Q${r1(greenX)} ${r1(greenY - 17)} ${r1(greenX + 9)} ${r1(greenY - 9)} Q${r1(greenX + 18)} ${r1(greenY - 11)} ${r1(greenX + 21)} ${r1(greenY + 3)} Q${r1(greenX + 17)} ${r1(greenY + 15)} ${r1(greenX)} ${r1(greenY + 18)} Q${r1(greenX - 17)} ${r1(greenY + 15)} ${r1(greenX - 21)} ${r1(greenY + 4)} Z`,
  ].join(" ");
  const greenStrata = [
    `M${r1(greenX - 17)} ${r1(greenY + 2)} Q${r1(greenX - 7)} ${r1(greenY - 4)} ${r1(greenX + 2)} ${r1(greenY + 2)} Q${r1(greenX + 11)} ${r1(greenY + 7)} ${r1(greenX + 17)} ${r1(greenY + 1)}`,
    `M${r1(greenX - 13)} ${r1(greenY + 10)} Q${r1(greenX)} ${r1(greenY + 5)} ${r1(greenX + 13)} ${r1(greenY + 10)}`,
    `M${r1(greenX - 5)} ${r1(greenY - 12)} Q${r1(greenX - 2)} ${r1(greenY + 2)} ${r1(greenX - 6)} ${r1(greenY + 15)}`,
    `M${r1(greenX + 6)} ${r1(greenY - 10)} Q${r1(greenX + 9)} ${r1(greenY + 2)} ${r1(greenX + 5)} ${r1(greenY + 15)}`,
  ].join(" ");

  const perch = `M${r1(cx - 26)} ${r1(cy - 2)} Q${r1(cx)} ${r1(cy - 6)} ${r1(cx + 26)} ${r1(cy - 2)}`;

  // Night Chough (Oreb): bold engraved dark plumage with layered feather hatching, crimson beak, red throat tuft, scarlet feet
  const ox = cx - 4;
  const oy = cy - 18;
  const choughBody = [
    `M${r1(ox - 16)} ${r1(oy - 14)}`,
    `C${r1(ox - 12)} ${r1(oy - 25)} ${r1(ox + 3)} ${r1(oy - 24)} ${r1(ox + 7)} ${r1(oy - 14)}`,
    `C${r1(ox + 17)} ${r1(oy - 11)} ${r1(ox + 31)} ${r1(oy - 2)} ${r1(ox + 42)} ${r1(oy + 11)}`,
    `L${r1(ox + 28)} ${r1(oy + 10)}`,
    `L${r1(ox + 34)} ${r1(oy + 16)}`,
    `L${r1(ox + 15)} ${r1(oy + 11)}`,
    `C${r1(ox + 2)} ${r1(oy + 13)} ${r1(ox - 13)} ${r1(oy + 10)} ${r1(ox - 17)} ${r1(oy - 2)}`,
    `C${r1(ox - 19)} ${r1(oy - 7)} ${r1(ox - 19)} ${r1(oy - 11)} ${r1(ox - 16)} ${r1(oy - 14)}Z`,
  ].join(" ");
  const choughPlumageHatch = [
    // Bold copperplate dark feather contours across wing & tail so Oreb reads glossy black
    `M${r1(ox - 11)} ${r1(oy - 16)} Q${r1(ox - 2)} ${r1(oy - 18)} ${r1(ox + 4)} ${r1(oy - 11)}`,
    `M${r1(ox - 9)} ${r1(oy - 9)} Q${r1(ox + 6)} ${r1(oy - 8)} ${r1(ox + 24)} ${r1(oy + 3)}`,
    `M${r1(ox - 6)} ${r1(oy - 4)} Q${r1(ox + 10)} ${r1(oy - 2)} ${r1(ox + 31)} ${r1(oy + 8)}`,
    `M${r1(ox - 4)} ${r1(oy + 1)} Q${r1(ox + 12)} ${r1(oy + 2)} ${r1(ox + 27)} ${r1(oy + 10)}`,
    `M${r1(ox - 9)} ${r1(oy + 4)} Q${r1(ox + 5)} ${r1(oy + 6)} ${r1(ox + 21)} ${r1(oy + 11)}`,
    `M${r1(ox + 16)} ${r1(oy + 6)} L${r1(ox + 37)} ${r1(oy + 10)}`,
    `M${r1(ox + 15)} ${r1(oy + 9)} L${r1(ox + 31)} ${r1(oy + 14)}`,
  ].join(" ");
  const choughBeak = `M${r1(ox - 16)} ${r1(oy - 16)} Q${r1(ox - 28)} ${r1(oy - 16)} ${r1(ox - 36)} ${r1(oy - 9)} Q${r1(ox - 25)} ${r1(oy - 10)} ${r1(ox - 16)} ${r1(oy - 10)} Z`;
  const choughThroatTuft = `M${r1(ox - 16)} ${r1(oy - 8)} L${r1(ox - 22)} ${r1(oy - 4)} L${r1(ox - 15)} ${r1(oy - 2)} L${r1(ox - 20)} ${r1(oy + 2)} L${r1(ox - 11)} ${r1(oy + 3)} Z`;
  const choughLegs = [
    `M${r1(ox - 2)} ${r1(oy + 10)} L${r1(ox - 5)} ${r1(cy - 3)} M${r1(ox - 10)} ${r1(cy - 2)} L${r1(ox - 5)} ${r1(cy - 3)} L${r1(ox)} ${r1(cy - 2)}`,
    `M${r1(ox + 7)} ${r1(oy + 10)} L${r1(ox + 9)} ${r1(cy - 3)} M${r1(ox + 4)} ${r1(cy - 2)} L${r1(ox + 9)} ${r1(cy - 3)} L${r1(ox + 14)} ${r1(cy - 2)}`,
  ].join(" ");
  const choughEye = circlePath(ox - 10, oy - 16, 2.3);

  return [
    { mark: "shape", path: conjArc, tint: "teal", line: "dotted", weight: 0.95, lens: ["lens-memory-traps", "lens-scribe-chains"] },
    { mark: "shape", path: whorlSpool, fill: "gold", tint: "gold", line: "solid", weight: 1.0, lens: ["lens-relic-mechanics"] },
    { mark: "shape", path: whorlLongSun, tint: "orange", line: "solid", weight: 1.05, lens: ["lens-relic-mechanics"] },
    { mark: "shape", path: circlePath(blueX, blueY, orbR), fill: "blue", tint: "teal", line: "solid", weight: 1.4, lens: ["lens-memory-traps", "lens-mind-transfers"] },
    { mark: "shape", path: blueWaves, tint: "teal", line: "solid", weight: 0.9, lens: ["lens-memory-traps", "lens-mind-transfers"] },
    { mark: "shape", path: blueArchipelago, fill: "gold", tint: "teal", line: "solid", weight: 0.85, lens: ["lens-memory-traps", "lens-mind-transfers"] },
    { mark: "shape", path: circlePath(greenX, greenY, orbR), fill: "paper", tint: "green", line: "solid", weight: 1.4, lens: ["lens-mind-transfers", "lens-memory-traps"] },
    { mark: "shape", path: greenCanopy, fill: "green", tint: "green", line: "solid", weight: 0.95, lens: ["lens-mind-transfers", "lens-memory-traps"] },
    { mark: "shape", path: greenStrata, tint: "teal", line: "solid", weight: 0.85, lens: ["lens-mind-transfers", "lens-memory-traps"] },
    { mark: "shape", path: perch, tint: "gold", line: "solid", weight: 1.35, lens: ["lens-memory-traps"] },
    { mark: "shape", path: choughLegs, tint: "red", line: "solid", weight: 1.5, lens: ["lens-memory-traps"] },
    {
      mark: "shape",
      ...clickableMotifMeta(motif, src),
      path: choughBody,
      fill: "violet",
      tint: "violet",
      line: "solid",
      weight: 1.65,
      lens: ["lens-memory-traps"],
    },
    { mark: "shape", path: choughPlumageHatch, tint: "blue", line: "solid", weight: 1.05, lens: ["lens-memory-traps"] },
    { mark: "shape", path: choughBeak, fill: "red", tint: "red", line: "solid", weight: 1.1, lens: ["lens-memory-traps"] },
    { mark: "shape", path: choughThroatTuft, fill: "red", tint: "red", line: "solid", weight: 0.95, lens: ["lens-memory-traps"] },
    { mark: "shape", path: choughEye, fill: "paper", tint: "red", line: "solid", weight: 0.9, lens: ["lens-memory-traps"] },
  ];
}

// 3. Register I Open Bay (Col 4, Row I-A): Tall Arched Sacred Window & Four-Gammadion Voided Cross (Long Sun)
function sacredWindowCrossEmblem(cx, cy, motif, src) {
  // Tall gothic sanctuary arched screen (portrait 40x58, NEVER laptop!) + stepped altar + smoking censers
  const sx = cx - 44;
  const archOuter = [
    `M${r1(sx - 20)} ${r1(cy + 20)}`,
    `V${r1(cy - 10)}`,
    `Q${r1(sx - 20)} ${r1(cy - 27)} ${r1(sx)} ${r1(cy - 32)}`,
    `Q${r1(sx + 20)} ${r1(cy - 27)} ${r1(sx + 20)} ${r1(cy - 10)}`,
    `V${r1(cy + 20)}`,
    "Z",
  ].join(" ");
  const archGlass = [
    `M${r1(sx - 14)} ${r1(cy + 16)}`,
    `V${r1(cy - 8)}`,
    `Q${r1(sx - 14)} ${r1(cy - 21)} ${r1(sx)} ${r1(cy - 25)}`,
    `Q${r1(sx + 14)} ${r1(cy - 21)} ${r1(sx + 14)} ${r1(cy - 8)}`,
    `V${r1(cy + 16)}`,
    "Z",
  ].join(" ");
  const pilasters = [
    `M${r1(sx - 24)} ${r1(cy + 20)} V${r1(cy - 12)} M${r1(sx + 24)} ${r1(cy + 20)} V${r1(cy - 12)}`,
    `M${r1(sx - 27)} ${r1(cy + 20)} H${r1(sx + 27)} M${r1(sx - 31)} ${r1(cy + 26)} H${r1(sx + 31)}`,
    `M${r1(sx - 27)} ${r1(cy + 20)} L${r1(sx - 31)} ${r1(cy + 26)} M${r1(sx + 27)} ${r1(cy + 20)} L${r1(sx + 31)} ${r1(cy + 26)}`,
  ].join(" ");
  // Radiant theophany rays & pastel curtains glowing inside the tall sanctuary screen
  const theophany = [
    `M${r1(sx - 12)} ${r1(cy - 4)} Q${r1(sx)} ${r1(cy - 13)} ${r1(sx + 12)} ${r1(cy - 4)}`,
    `M${r1(sx - 12)} ${r1(cy + 5)} Q${r1(sx)} ${r1(cy - 2)} ${r1(sx + 12)} ${r1(cy + 5)}`,
    `M${r1(sx)} ${r1(cy - 22)} V${r1(cy + 14)}`,
    `M${r1(sx - 9)} ${r1(cy - 14)} L${r1(sx + 9)} ${r1(cy + 10)}`,
    `M${r1(sx + 9)} ${r1(cy - 14)} L${r1(sx - 9)} ${r1(cy + 10)}`,
  ].join(" ");
  // Twin cedar-incense smoke curls rising beside pilasters
  const censers = [
    `M${r1(sx - 29)} ${r1(cy + 19)} Q${r1(sx - 34)} ${r1(cy + 8)} ${r1(sx - 28)} ${r1(cy - 2)} Q${r1(sx - 33)} ${r1(cy - 11)} ${r1(sx - 27)} ${r1(cy - 19)}`,
    `M${r1(sx + 29)} ${r1(cy + 19)} Q${r1(sx + 34)} ${r1(cy + 8)} ${r1(sx + 28)} ${r1(cy - 2)} Q${r1(sx + 33)} ${r1(cy - 11)} ${r1(sx + 27)} ${r1(cy - 19)}`,
  ].join(" ");

  // Symmetric open-centered heraldic Voided Cross (steel cross with hollow core & detachable caliper-wrench tips) + ten-decade rosary arc
  const kx = cx + 48;
  const ky = cy + 1;
  const crossOuter = [
    `M${r1(kx - 8)} ${r1(ky - 24)} L${r1(kx - 4)} ${r1(ky - 24)} V${r1(ky - 19)} H${r1(kx + 4)} V${r1(ky - 24)} L${r1(kx + 8)} ${r1(ky - 24)}`,
    `V${r1(ky - 8)} H${r1(kx + 24)} L${r1(kx + 24)} ${r1(ky - 4)} H${r1(kx + 19)} V${r1(ky + 4)} H${r1(kx + 24)} L${r1(kx + 24)} ${r1(ky + 8)}`,
    `H${r1(kx + 8)} V${r1(ky + 24)} L${r1(kx + 4)} ${r1(ky + 24)} V${r1(ky + 19)} H${r1(kx - 4)} V${r1(ky + 24)} L${r1(kx - 8)} ${r1(ky + 24)}`,
    `V${r1(ky + 8)} H${r1(kx - 24)} L${r1(kx - 24)} ${r1(ky + 4)} H${r1(kx - 19)} V${r1(ky - 4)} H${r1(kx - 24)} L${r1(kx - 24)} ${r1(ky - 8)}`,
    `H${r1(kx - 8)} Z`,
  ].join(" ");
  const crossInnerVoid = [
    `M${r1(kx - 3.5)} ${r1(ky - 14)} H${r1(kx + 3.5)} V${r1(ky - 3.5)} H${r1(kx + 14)} V${r1(ky + 3.5)} H${r1(kx + 3.5)} V${r1(ky + 14)} H${r1(kx - 3.5)} V${r1(ky + 3.5)} H${r1(kx - 14)} V${r1(ky - 3.5)} H${r1(kx - 3.5)} Z`,
  ].join(" ");
  const jointPins = [
    circlePath(kx, ky - 11, 1.5),
    circlePath(kx + 11, ky, 1.5),
    circlePath(kx, ky + 11, 1.5),
    circlePath(kx - 11, ky, 1.5),
  ].join(" ");
  const rosaryCord = `M${r1(sx + 24)} ${r1(cy - 14)} Q${r1(cx + 2)} ${r1(cy - 29)} ${r1(kx - 10)} ${r1(ky - 20)}`;
  const rosaryBeads = [
    circlePath(cx - 10, cy - 21, 2.2),
    circlePath(cx - 1, cy - 22.5, 2.4),
    circlePath(cx + 8, cy - 22.5, 2.2),
    circlePath(cx + 17, cy - 21.5, 2.2),
    circlePath(cx + 26, cy - 20, 2.0),
  ].join(" ");

  return [
    { mark: "shape", path: rosaryCord, tint: "gold", line: "dotted", weight: 1.0, lens: ["lens-relic-mechanics"] },
    { mark: "shape", path: rosaryBeads, fill: "gold", tint: "gold", line: "solid", weight: 0.85, lens: ["lens-relic-mechanics"] },
    { mark: "shape", path: censers, tint: "violet", line: "dotted", weight: 1.0, lens: ["lens-relic-mechanics"] },
    {
      mark: "shape",
      ...clickableMotifMeta(motif, src),
      path: archOuter,
      fill: "blue",
      tint: "blue",
      line: "solid",
      weight: 1.45,
      lens: ["lens-relic-mechanics"],
    },
    { mark: "shape", path: archGlass, fill: "paper", tint: "blue", line: "solid", weight: 1.0, lens: ["lens-relic-mechanics"] },
    { mark: "shape", path: theophany, tint: "rose", line: "solid", weight: 1.05, lens: ["lens-relic-mechanics"] },
    { mark: "shape", path: circlePath(sx, cy - 7, 4.2), fill: "gold", tint: "orange", line: "solid", weight: 0.9, lens: ["lens-relic-mechanics"] },
    { mark: "shape", path: pilasters, tint: "gold", line: "solid", weight: 1.2, lens: ["lens-relic-mechanics"] },
    { mark: "shape", path: crossOuter, fill: "blue", tint: "blue", line: "solid", weight: 1.35, lens: ["lens-relic-mechanics"] },
    { mark: "shape", path: crossInnerVoid, fill: "paper", tint: "gold", line: "solid", weight: 1.05, lens: ["lens-relic-mechanics"] },
    { mark: "shape", path: jointPins, fill: "gold", tint: "gold", line: "solid", weight: 0.85, lens: ["lens-relic-mechanics"] },
  ];
}

// 4. Corridor I/II Left Emblem: Astral Mirror Prism & Tzadkiel's Silver Sails (New Sun)
function astralMirrorPrismEmblem(cx, cy, motif, src) {
  const mx = cx - 48;
  const octOuter = polyPath(Array.from({ length: 8 }, (_, i) => polar(mx, cy, 29, i * 45 + 22.5)), true);
  const octMid = polyPath(Array.from({ length: 8 }, (_, i) => polar(mx, cy, 20, i * 45 + 22.5)), true);
  const octCore = polyPath(Array.from({ length: 8 }, (_, i) => polar(mx, cy, 10, i * 45 + 22.5)), true);
  const speculumRays = [];
  for (let i = 0; i < 8; i++) {
    const p0 = polar(mx, cy, 10, i * 45 + 22.5);
    const p1 = polar(mx, cy, 29, i * 45 + 22.5);
    speculumRays.push(`M${p0[0]} ${p0[1]} L${p1[0]} ${p1[1]}`);
  }
  const lampStar = starPath(mx, cy, 7.5, 2.6, 8);

  // Coherent light beam + Tzadkiel's seven-sided silver-sail interstellar hull on right
  const px = cx + 44;
  const beam = [
    `M${r1(mx + 29)} ${r1(cy)} H${r1(px - 30)}`,
    `M${r1(mx + 27)} ${r1(cy - 8)} L${r1(px - 26)} ${r1(cy - 18)}`,
    `M${r1(mx + 27)} ${r1(cy + 8)} L${r1(px - 26)} ${r1(cy + 18)}`,
  ].join(" ");
  const sail1 = `M${r1(px - 22)} ${r1(cy - 30)} Q${r1(px - 6)} ${r1(cy)} ${r1(px - 22)} ${r1(cy + 30)} Q${r1(px - 32)} ${r1(cy)} ${r1(px - 22)} ${r1(cy - 30)} Z`;
  const sail2 = `M${r1(px - 1)} ${r1(cy - 26)} Q${r1(px + 15)} ${r1(cy)} ${r1(px - 1)} ${r1(cy + 26)} Q${r1(px - 10)} ${r1(cy)} ${r1(px - 1)} ${r1(cy - 26)} Z`;
  const sail3 = `M${r1(px + 19)} ${r1(cy - 20)} Q${r1(px + 33)} ${r1(cy)} ${r1(px + 19)} ${r1(cy + 20)} Q${r1(px + 12)} ${r1(cy)} ${r1(px + 19)} ${r1(cy - 20)} Z`;
  const shipHull = `M${r1(px - 34)} ${r1(cy - 3)} L${r1(px + 32)} ${r1(cy - 2)} L${r1(px + 42)} ${r1(cy)} L${r1(px + 32)} ${r1(cy + 2)} L${r1(px - 34)} ${r1(cy + 3)} Z`;
  const sailRibs = [
    `M${r1(px - 22)} ${r1(cy - 30)} L${r1(px + 38)} ${r1(cy)} L${r1(px - 22)} ${r1(cy + 30)}`,
    `M${r1(px - 1)} ${r1(cy - 26)} V${r1(cy + 26)} M${r1(px + 19)} ${r1(cy - 20)} V${r1(cy + 20)}`,
  ].join(" ");

  return [
    { mark: "shape", path: beam, tint: "blue", line: "dashed", weight: 1.0, lens: ["lens-relic-mechanics"] },
    {
      mark: "shape",
      ...clickableMotifMeta(motif, src),
      path: octOuter,
      fill: "paper",
      tint: "blue",
      line: "solid",
      weight: 1.45,
      lens: ["lens-relic-mechanics"],
    },
    { mark: "shape", path: octMid, fill: "blue", tint: "blue", line: "solid", weight: 0.95, lens: ["lens-relic-mechanics"] },
    { mark: "shape", path: octCore, fill: "paper", tint: "gold", line: "solid", weight: 0.9, lens: ["lens-relic-mechanics"] },
    { mark: "shape", path: speculumRays.join(" "), tint: "blue", line: "solid", weight: 0.85, lens: ["lens-relic-mechanics"] },
    { mark: "shape", path: lampStar, fill: "gold", tint: "orange", line: "solid", weight: 0.85, lens: ["lens-relic-mechanics"] },
    { mark: "shape", path: `${sail1} ${sail2} ${sail3}`, fill: "paper", tint: "blue", line: "solid", weight: 1.2, lens: ["lens-relic-mechanics"] },
    { mark: "shape", path: sailRibs, tint: "gold", line: "dotted", weight: 0.9, lens: ["lens-relic-mechanics"] },
    { mark: "shape", path: shipHull, fill: "gold", tint: "gold", line: "solid", weight: 1.2, lens: ["lens-relic-mechanics"] },
  ];
}

// 5. Corridor I/II Center Emblem: Alzabo Goblet & Neck-Chain Succession Phial (New Sun)
function alzaboVialEmblem(cx, cy, motif, src) {
  const gx = cx - 42;
  const gobletBowl = [
    `M${r1(gx - 19)} ${r1(cy - 24)} H${r1(gx + 19)}`,
    `C${r1(gx + 18)} ${r1(cy - 5)} ${r1(gx + 11)} ${r1(cy + 6)} ${r1(gx)} ${r1(cy + 7)}`,
    `C${r1(gx - 11)} ${r1(cy + 6)} ${r1(gx - 18)} ${r1(cy - 5)} ${r1(gx - 19)} ${r1(cy - 24)}Z`,
  ].join(" ");
  const gobletFluid = `M${r1(gx - 15)} ${r1(cy - 12)} Q${r1(gx)} ${r1(cy - 16)} ${r1(gx + 15)} ${r1(cy - 12)} C${r1(gx + 12)} ${r1(cy - 1)} ${r1(gx + 7)} ${r1(cy + 4)} ${r1(gx)} ${r1(cy + 5)} C${r1(gx - 7)} ${r1(cy + 4)} ${r1(gx - 12)} ${r1(cy - 1)} ${r1(gx - 15)} ${r1(cy - 12)} Z`;
  const gobletStem = [
    `M${r1(gx)} ${r1(cy + 7)} V${r1(cy + 27)}`,
    `M${r1(gx - 15)} ${r1(cy + 28)} Q${r1(gx)} ${r1(cy + 24)} ${r1(gx + 15)} ${r1(cy + 28)} Z`,
    `M${r1(gx - 5)} ${r1(cy + 15)} L${r1(gx)} ${r1(cy + 12)} L${r1(gx + 5)} ${r1(cy + 15)} L${r1(gx)} ${r1(cy + 18)} Z`,
    // Rising memory-echo smoke wisps above banquet goblet
    `M${r1(gx - 6)} ${r1(cy - 26)} Q${r1(gx - 10)} ${r1(cy - 33)} ${r1(gx - 4)} ${r1(cy - 37)}`,
    `M${r1(gx + 6)} ${r1(cy - 26)} Q${r1(gx + 10)} ${r1(cy - 33)} ${r1(gx + 4)} ${r1(cy - 37)}`,
  ].join(" ");

  const px = cx + 42;
  const chainArc = `M${r1(px - 28)} ${r1(cy - 31)} Q${r1(px)} ${r1(cy - 8)} ${r1(px + 28)} ${r1(cy - 31)}`;
  const phialBody = [
    `M${r1(px - 5)} ${r1(cy - 16)} H${r1(px + 5)} V${r1(cy - 7)}`,
    `C${r1(px + 15)} ${r1(cy - 2)} ${r1(px + 17)} ${r1(cy + 14)} ${r1(px + 10)} ${r1(cy + 23)}`,
    `Q${r1(px)} ${r1(cy + 30)} ${r1(px - 10)} ${r1(cy + 23)}`,
    `C${r1(px - 17)} ${r1(cy + 14)} ${r1(px - 15)} ${r1(cy - 2)} ${r1(px - 5)} ${r1(cy - 7)}Z`,
  ].join(" ");
  const phialDrop = `M${r1(px)} ${r1(cy - 2)} C${r1(px + 7)} ${r1(cy + 6)} ${r1(px + 8)} ${r1(cy + 15)} ${r1(px)} ${r1(cy + 21)} C${r1(px - 8)} ${r1(cy + 15)} ${r1(px - 7)} ${r1(cy + 6)} ${r1(px)} ${r1(cy - 2)} Z`;
  const phialCollar = `M${r1(px - 8)} ${r1(cy - 16)} H${r1(px + 8)} M${r1(px - 4)} ${r1(cy - 21)} H${r1(px + 4)} V${r1(cy - 16)} H${r1(px - 4)} Z M${r1(px - 9)} ${r1(cy + 5)} Q${r1(px)} ${r1(cy + 2)} ${r1(px + 9)} ${r1(cy + 5)}`;
  const transferWave = `M${r1(gx + 22)} ${r1(cy - 2)} Q${r1(cx)} ${r1(cy - 10)} ${r1(px - 19)} ${r1(cy - 2)}`;
  const transferBeads = [
    circlePath(cx - 10, cy - 5, 2.3),
    circlePath(cx, cy - 6, 2.7),
    circlePath(cx + 10, cy - 5, 2.3),
  ].join(" ");

  return [
    { mark: "shape", path: transferWave, tint: "orange", line: "dotted", weight: 1.05, lens: ["lens-mind-transfers"] },
    { mark: "shape", path: transferBeads, fill: "orange", tint: "red", line: "solid", weight: 0.85, lens: ["lens-mind-transfers"] },
    { mark: "shape", path: gobletStem, fill: "gold", tint: "gold", line: "solid", weight: 1.3, lens: ["lens-mind-transfers"] },
    { mark: "shape", path: gobletBowl, fill: "paper", tint: "gold", line: "solid", weight: 1.4, lens: ["lens-mind-transfers"] },
    { mark: "shape", path: gobletFluid, fill: "red", tint: "red", line: "solid", weight: 0.95, lens: ["lens-mind-transfers"] },
    { mark: "shape", path: chainArc, tint: "gold", line: "dotted", weight: 1.25, lens: ["lens-mind-transfers"] },
    {
      mark: "shape",
      ...clickableMotifMeta(motif, src),
      path: phialBody,
      fill: "paper",
      tint: "orange",
      line: "solid",
      weight: 1.45,
      lens: ["lens-mind-transfers"],
    },
    { mark: "shape", path: phialDrop, fill: "orange", tint: "red", line: "solid", weight: 0.95, lens: ["lens-mind-transfers"] },
    { mark: "shape", path: phialCollar, tint: "gold", line: "solid", weight: 1.1, lens: ["lens-mind-transfers"] },
  ];
}

// 6. Corridor I/II Right Emblem: Three Nested Codices, Three-Whorl Break & Chough Quill (Short Sun)
function nestedCodicesQuillEmblem(cx, cy, motif, src) {
  // Open sewn notebook on left-center with three-whorl chapter break
  const bx = cx - 22;
  const openBook = [
    `M${r1(bx - 36)} ${r1(cy - 18)} L${r1(bx)} ${r1(cy - 13)} L${r1(bx + 36)} ${r1(cy - 18)} V${r1(cy + 18)} L${r1(bx)} ${r1(cy + 23)} L${r1(bx - 36)} ${r1(cy + 18)} Z`,
  ].join(" ");
  const bookBackCover = `M${r1(bx - 40)} ${r1(cy - 15)} L${r1(bx - 36)} ${r1(cy - 18)} V${r1(cy + 18)} L${r1(bx)} ${r1(cy + 23)} L${r1(bx + 36)} ${r1(cy + 18)} V${r1(cy - 18)} L${r1(bx + 40)} ${r1(cy - 15)} V${r1(cy + 22)} L${r1(bx)} ${r1(cy + 27)} L${r1(bx - 40)} ${r1(cy + 22)} Z`;
  const pageRules = [
    `M${r1(bx)} ${r1(cy - 13)} V${r1(cy + 23)}`,
    `M${r1(bx - 29)} ${r1(cy - 9)} L${r1(bx - 7)} ${r1(cy - 6)}`,
    `M${r1(bx - 29)} ${r1(cy - 1)} L${r1(bx - 7)} ${r1(cy + 2)}`,
    `M${r1(bx - 29)} ${r1(cy + 7)} L${r1(bx - 7)} ${r1(cy + 10)}`,
    `M${r1(bx + 7)} ${r1(cy - 6)} L${r1(bx + 29)} ${r1(cy - 9)}`,
    `M${r1(bx + 7)} ${r1(cy + 10)} L${r1(bx + 29)} ${r1(cy + 7)}`,
  ].join(" ");
  // Three-whorl divider symbol on right page
  const threeWhorls = [
    circlePath(bx + 12, cy + 1, 2.4),
    circlePath(bx + 19, cy, 2.4),
    circlePath(bx + 26, cy - 1, 2.4),
  ].join(" ");

  // Oreb's black wingfeather quill + square inkwell on right
  const qx = cx + 44;
  const inkwell = `M${r1(qx - 11)} ${r1(cy + 8)} H${r1(qx + 11)} L${r1(qx + 14)} ${r1(cy + 24)} H${r1(qx - 14)} Z`;
  const quillPlume = [
    `M${r1(qx - 2)} ${r1(cy + 10)}`,
    `Q${r1(qx + 4)} ${r1(cy - 10)} ${r1(qx + 22)} ${r1(cy - 28)}`,
    `Q${r1(qx + 24)} ${r1(cy - 14)} ${r1(qx + 15)} ${r1(cy - 2)}`,
    `L${r1(qx + 9)} ${r1(cy - 4)}`,
    `L${r1(qx + 13)} ${r1(cy + 2)}`,
    `Q${r1(qx + 6)} ${r1(cy + 9)} ${r1(qx - 2)} ${r1(cy + 10)}Z`,
  ].join(" ");
  const quillShaft = `M${r1(qx - 4)} ${r1(cy + 14)} Q${r1(qx + 6)} ${r1(cy - 7)} ${r1(qx + 21)} ${r1(cy - 27)}`;

  return [
    { mark: "shape", path: bookBackCover, fill: "teal", tint: "teal", line: "solid", weight: 1.0, lens: ["lens-scribe-chains"] },
    {
      mark: "shape",
      ...clickableMotifMeta(motif, src),
      path: openBook,
      fill: "paper",
      tint: "teal",
      line: "solid",
      weight: 1.35,
      lens: ["lens-scribe-chains"],
    },
    { mark: "shape", path: pageRules, tint: "teal", line: "solid", weight: 0.85, lens: ["lens-scribe-chains"] },
    { mark: "shape", path: threeWhorls, fill: "gold", tint: "gold", line: "solid", weight: 0.9, lens: ["lens-scribe-chains"] },
    { mark: "shape", path: inkwell, fill: "gold", tint: "gold", line: "solid", weight: 1.2, lens: ["lens-scribe-chains"] },
    { mark: "shape", path: quillPlume, fill: "violet", tint: "violet", line: "solid", weight: 1.35, lens: ["lens-scribe-chains"] },
    { mark: "shape", path: quillShaft, tint: "blue", line: "solid", weight: 1.15, lens: ["lens-scribe-chains"] },
  ];
}

// 7. Register II Open Bay (Col 5, Row II-A): White-Gold Neighbor Ring & Brook Madregot
function neighborRingBrookEmblem(cx, cy, motif, src) {
  const rx = cx - 48;
  const ringOuter = circlePath(rx, cy + 2, 23);
  const ringInner = circlePath(rx, cy + 2, 14.5);
  const stoneBezel = `M${r1(rx - 9)} ${r1(cy - 26)} H${r1(rx + 9)} L${r1(rx + 6.5)} ${r1(cy - 15)} H${r1(rx - 6.5)} Z`;
  const stoneFacet = `M${r1(rx - 5)} ${r1(cy - 23)} H${r1(rx + 5)} L${r1(rx + 3.5)} ${r1(cy - 17)} H${r1(rx - 3.5)} Z`;
  const neighborFigure = [
    `M${r1(rx)} ${r1(cy - 9)}`,
    `C${r1(rx + 3.5)} ${r1(cy - 9)} ${r1(rx + 4.5)} ${r1(cy - 3)} ${r1(rx + 2.5)} ${r1(cy + 1)}`,
    `L${r1(rx + 7)} ${r1(cy + 12)} H${r1(rx - 7)} L${r1(rx - 2.5)} ${r1(cy + 1)}`,
    `C${r1(rx - 4.5)} ${r1(cy - 3)} ${r1(rx - 3.5)} ${r1(cy - 9)} ${r1(rx)} ${r1(cy - 9)}Z`,
  ].join(" ");

  // Rushing Brook Madregot waves + tilted stone threshold door on right
  const dx = cx + 48;
  const tiltedDoor = `M${r1(dx - 18)} ${r1(cy + 22)} L${r1(dx - 9)} ${r1(cy - 23)} L${r1(dx + 23)} ${r1(cy - 18)} L${r1(dx + 14)} ${r1(cy + 24)} Z`;
  const doorArch = `M${r1(dx - 8)} ${r1(cy + 20)} L${r1(dx - 2)} ${r1(cy - 10)} Q${r1(dx + 6)} ${r1(cy - 18)} ${r1(dx + 13)} ${r1(cy - 8)} L${r1(dx + 7)} ${r1(cy + 21)}`;
  const doorSteps = `M${r1(dx - 10)} ${r1(cy + 13)} L${r1(dx + 8)} ${r1(cy + 15)} M${r1(dx - 11)} ${r1(cy + 19)} L${r1(dx + 8)} ${r1(cy + 21)}`;
  const brook = [
    `M${r1(rx + 26)} ${r1(cy + 5)} Q${r1(cx - 6)} ${r1(cy - 4)} ${r1(cx + 10)} ${r1(cy + 5)} Q${r1(cx + 24)} ${r1(cy + 13)} ${r1(dx - 17)} ${r1(cy + 7)}`,
    `M${r1(rx + 28)} ${r1(cy + 13)} Q${r1(cx - 4)} ${r1(cy + 5)} ${r1(cx + 12)} ${r1(cy + 13)} Q${r1(cx + 26)} ${r1(cy + 21)} ${r1(dx - 18)} ${r1(cy + 16)}`,
  ].join(" ");
  const blossoms = [
    circlePath(cx - 10, cy - 3, 2.0),
    circlePath(cx + 8, cy + 19, 2.0),
    circlePath(cx + 20, cy + 1, 1.8),
  ].join(" ");

  return [
    { mark: "shape", path: brook, tint: "teal", line: "solid", weight: 1.25, lens: ["lens-mind-transfers", "lens-memory-traps"] },
    { mark: "shape", path: blossoms, fill: "rose", tint: "rose", line: "solid", weight: 0.8, lens: ["lens-mind-transfers"] },
    {
      mark: "shape",
      ...clickableMotifMeta(motif, src),
      path: ringOuter,
      fill: "gold",
      tint: "gold",
      line: "solid",
      weight: 1.45,
      lens: ["lens-mind-transfers", "lens-memory-traps"],
    },
    { mark: "shape", path: ringInner, fill: "paper", tint: "teal", line: "solid", weight: 1.15, lens: ["lens-mind-transfers", "lens-memory-traps"] },
    { mark: "shape", path: neighborFigure, fill: "teal", tint: "teal", line: "dotted", weight: 0.95, lens: ["lens-mind-transfers", "lens-memory-traps"] },
    { mark: "shape", path: stoneBezel, fill: "paper", tint: "gold", line: "solid", weight: 1.15, lens: ["lens-mind-transfers", "lens-memory-traps"] },
    { mark: "shape", path: stoneFacet, fill: "teal", tint: "gold", line: "solid", weight: 0.8, lens: ["lens-mind-transfers", "lens-memory-traps"] },
    { mark: "shape", path: tiltedDoor, fill: "paper", tint: "violet", line: "solid", weight: 1.35, lens: ["lens-mind-transfers", "lens-relic-mechanics"] },
    { mark: "shape", path: doorArch, tint: "violet", line: "dashed", weight: 1.05, lens: ["lens-mind-transfers", "lens-relic-mechanics"] },
    { mark: "shape", path: doorSteps, tint: "violet", line: "solid", weight: 0.9, lens: ["lens-mind-transfers", "lens-relic-mechanics"] },
  ];
}

// 8. Corridor II/III Left Emblem: Monumental Two-Headed Typhon/Piaton Relief & Mainframe Core
function typhonMainframeEmblem(cx, cy, motif, src) {
  const hx = cx - 48;
  // Terraced Mount Typhon plinth
  const mountainPlinth = `M${r1(hx - 36)} ${r1(cy + 27)} L${r1(hx - 25)} ${r1(cy + 11)} H${r1(hx + 25)} L${r1(hx + 36)} ${r1(cy + 27)} Z`;
  const plinthTerrace = `M${r1(hx - 29)} ${r1(cy + 19)} H${r1(hx + 29)} M${r1(hx - 14)} ${r1(cy + 11)} L${r1(hx - 18)} ${r1(cy + 27)} M${r1(hx + 14)} ${r1(cy + 11)} L${r1(hx + 18)} ${r1(cy + 27)}`;
  // Sculpted sovereign crowned profile (left-facing) fused with smaller gasping Piaton profile (right-facing)
  const regalProfile = [
    `M${r1(hx - 18)} ${r1(cy + 11)}`,
    `L${r1(hx - 17)} ${r1(cy + 2)}`,
    `L${r1(hx - 22)} ${r1(cy - 1)}`,
    `L${r1(hx - 18)} ${r1(cy - 5)}`,
    `L${r1(hx - 22)} ${r1(cy - 10)}`,
    `L${r1(hx - 17)} ${r1(cy - 14)}`,
    `Q${r1(hx - 15)} ${r1(cy - 22)} ${r1(hx - 5)} ${r1(cy - 22)}`,
    `C${r1(hx + 3)} ${r1(cy - 22)} ${r1(hx + 5)} ${r1(cy - 10)} ${r1(hx + 3)} ${r1(cy + 11)}Z`,
  ].join(" ");
  const piatonProfile = [
    `M${r1(hx + 4)} ${r1(cy + 11)}`,
    `C${r1(hx + 4)} ${r1(cy - 4)} ${r1(hx + 8)} ${r1(cy - 15)} ${r1(hx + 15)} ${r1(cy - 15)}`,
    `L${r1(hx + 21)} ${r1(cy - 10)}`,
    `L${r1(hx + 18)} ${r1(cy - 6)}`,
    `L${r1(hx + 22)} ${r1(cy - 2)}`,
    `L${r1(hx + 17)} ${r1(cy + 2)}`,
    `L${r1(hx + 18)} ${r1(cy + 11)}Z`,
  ].join(" ");
  const diadem = `M${r1(hx - 18)} ${r1(cy - 19)} L${r1(hx - 14)} ${r1(cy - 28)} L${r1(hx - 9)} ${r1(cy - 22)} L${r1(hx - 4)} ${r1(cy - 29)} L${r1(hx + 2)} ${r1(cy - 20)} Z`;

  // Towering Mainframe circuit slabs on right
  const sx = cx + 44;
  const slabs = [
    `M${r1(sx - 28)} ${r1(cy - 21)} H${r1(sx - 12)} V${r1(cy + 27)} H${r1(sx - 28)} Z`,
    `M${r1(sx - 7)} ${r1(cy - 27)} H${r1(sx + 9)} V${r1(cy + 27)} H${r1(sx - 7)} Z`,
    `M${r1(sx + 14)} ${r1(cy - 19)} H${r1(sx + 30)} V${r1(cy + 27)} H${r1(sx + 14)} Z`,
  ].join(" ");
  const busTraces = [
    `M${r1(sx - 24)} ${r1(cy - 12)} H${r1(sx - 16)} M${r1(sx - 24)} ${r1(cy - 2)} H${r1(sx - 16)} M${r1(sx - 24)} ${r1(cy + 8)} H${r1(sx - 16)} M${r1(sx - 24)} ${r1(cy + 18)} H${r1(sx - 16)}`,
    `M${r1(sx - 3)} ${r1(cy - 18)} H${r1(sx + 5)} M${r1(sx - 3)} ${r1(cy - 8)} H${r1(sx + 5)} M${r1(sx - 3)} ${r1(cy + 2)} H${r1(sx + 5)} M${r1(sx - 3)} ${r1(cy + 12)} H${r1(sx + 5)} M${r1(sx + 1)} ${r1(cy - 22)} V${r1(cy + 22)}`,
    `M${r1(sx + 18)} ${r1(cy - 10)} H${r1(sx + 26)} M${r1(sx + 18)} ${r1(cy)} H${r1(sx + 26)} M${r1(sx + 18)} ${r1(cy + 10)} H${r1(sx + 26)} M${r1(sx + 18)} ${r1(cy + 20)} H${r1(sx + 26)}`,
  ].join(" ");
  const scanWaves = [
    `M${r1(hx + 25)} ${r1(cy - 4)} H${r1(sx - 31)}`,
    `M${r1(hx + 27)} ${r1(cy + 4)} H${r1(sx - 31)}`,
  ].join(" ");

  return [
    { mark: "shape", path: scanWaves, tint: "blue", line: "dashed", weight: 1.05, lens: ["lens-mind-transfers", "lens-relic-mechanics"] },
    { mark: "shape", path: mountainPlinth, fill: "gold", tint: "gold", line: "solid", weight: 1.25, lens: ["lens-mind-transfers"] },
    { mark: "shape", path: plinthTerrace, tint: "orange", line: "solid", weight: 0.85, lens: ["lens-mind-transfers"] },
    {
      mark: "shape",
      ...clickableMotifMeta(motif, src),
      path: regalProfile,
      fill: "paper",
      tint: "gold",
      line: "solid",
      weight: 1.35,
      lens: ["lens-mind-transfers", "lens-relic-mechanics"],
    },
    { mark: "shape", path: piatonProfile, fill: "paper", tint: "rose", line: "dashed", weight: 1.1, lens: ["lens-mind-transfers"] },
    { mark: "shape", path: diadem, fill: "gold", tint: "orange", line: "solid", weight: 1.0, lens: ["lens-mind-transfers"] },
    { mark: "shape", path: slabs, fill: "paper", tint: "blue", line: "solid", weight: 1.3, lens: ["lens-relic-mechanics", "lens-mind-transfers"] },
    { mark: "shape", path: busTraces, tint: "blue", line: "solid", weight: 0.95, lens: ["lens-relic-mechanics", "lens-mind-transfers"] },
  ];
}

// 9. Register III Open Bay (Col 4, Row III-B): Heroic Terminus Est Square-Tipped Blade & Onyx Hilt
function terminusEstHiltEmblem(cx, cy, motif, src) {
  const by = cy - 4;
  // Glowing opal pommel + radiating star glint
  const pommel = circlePath(cx - 94, by, 7.6);
  const opalGlint = starPath(cx - 94, by, 4.4, 1.6, 4);
  // Two-span silver-banded onyx grip with helical wire wraps
  const grip = `M${r1(cx - 86)} ${r1(by - 4.8)} H${r1(cx - 42)} V${r1(by + 4.8)} H${r1(cx - 86)} Z`;
  const gripWraps = [
    `M${r1(cx - 78)} ${r1(by - 4.8)} L${r1(cx - 73)} ${r1(by + 4.8)}`,
    `M${r1(cx - 69)} ${r1(by - 4.8)} L${r1(cx - 64)} ${r1(by + 4.8)}`,
    `M${r1(cx - 60)} ${r1(by - 4.8)} L${r1(cx - 55)} ${r1(by + 4.8)}`,
    `M${r1(cx - 51)} ${r1(by - 4.8)} L${r1(cx - 46)} ${r1(by + 4.8)}`,
  ].join(" ");
  // Sculpted double-headed silver crossguard with flared quillon terminals
  const crossguard = [
    `M${r1(cx - 46)} ${r1(by - 23)} Q${r1(cx - 40)} ${r1(by - 20)} ${r1(cx - 35)} ${r1(by - 23)}`,
    `L${r1(cx - 37)} ${r1(by - 9)} V${r1(by + 9)} L${r1(cx - 35)} ${r1(by + 23)}`,
    `Q${r1(cx - 40)} ${r1(by + 20)} ${r1(cx - 46)} ${r1(by + 23)}`,
    `L${r1(cx - 44)} ${r1(by + 9)} V${r1(by - 9)} Z`,
  ].join(" ");
  // Broad double-edged intact blade stub with bevel & liquid mercury channel
  const intactBlade = `M${r1(cx - 37)} ${r1(by - 9)} H${r1(cx + 18)} L${r1(cx + 9)} ${r1(by - 1)} L${r1(cx + 20)} ${r1(by + 9)} H${r1(cx - 37)} Z`;
  const bladeBevel = `M${r1(cx - 35)} ${r1(by - 5.5)} H${r1(cx + 12)} M${r1(cx - 35)} ${r1(by + 5.5)} H${r1(cx + 14)}`;
  const mercurySpine = `M${r1(cx - 34)} ${r1(by)} H${r1(cx + 8)}`;
  // Shattered square-tipped sunken half + Lake Diuturna water ripples & dripping mercury pearls
  const brokenHalf = `M${r1(cx + 32)} ${r1(by - 9)} H${r1(cx + 100)} V${r1(by + 9)} H${r1(cx + 34)} L${r1(cx + 23)} ${r1(by - 1)} Z`;
  const shatterSparks = [
    `M${r1(cx + 17)} ${r1(by - 19)} L${r1(cx + 22)} ${r1(by - 11)}`,
    `M${r1(cx + 29)} ${r1(by - 19)} L${r1(cx + 25)} ${r1(by - 11)}`,
    `M${r1(cx + 23)} ${r1(by - 21)} V${r1(by - 13)}`,
    `M${r1(cx + 36)} ${r1(by)} H${r1(cx + 95)}`,
  ].join(" ");
  const mercuryDrops = [
    circlePath(cx + 18, by + 16, 2.4),
    circlePath(cx + 25, by + 22, 1.9),
    circlePath(cx + 11, by + 21, 1.7),
  ].join(" ");
  const lakeWaves = [
    `M${r1(cx + 22)} ${r1(by + 20)} Q${r1(cx + 42)} ${r1(by + 16)} ${r1(cx + 62)} ${r1(by + 20)} Q${r1(cx + 82)} ${r1(by + 24)} ${r1(cx + 102)} ${r1(by + 20)}`,
    `M${r1(cx + 32)} ${r1(by + 26)} Q${r1(cx + 62)} ${r1(by + 22)} ${r1(cx + 94)} ${r1(by + 26)}`,
  ].join(" ");

  return [
    { mark: "shape", path: lakeWaves, tint: "teal", line: "dotted", weight: 1.0, lens: ["lens-relic-mechanics"] },
    { mark: "shape", path: pommel, fill: "orange", tint: "gold", line: "solid", weight: 1.35, lens: ["lens-relic-mechanics"] },
    { mark: "shape", path: opalGlint, fill: "paper", tint: "orange", line: "solid", weight: 0.8, lens: ["lens-relic-mechanics"] },
    { mark: "shape", path: grip, fill: "violet", tint: "violet", line: "solid", weight: 1.4, lens: ["lens-relic-mechanics"] },
    { mark: "shape", path: gripWraps, tint: "gold", line: "solid", weight: 1.0, lens: ["lens-relic-mechanics"] },
    { mark: "shape", path: crossguard, fill: "gold", tint: "gold", line: "solid", weight: 1.35, lens: ["lens-relic-mechanics"] },
    {
      mark: "shape",
      ...clickableMotifMeta(motif, src),
      path: intactBlade,
      fill: "paper",
      tint: "gold",
      line: "solid",
      weight: 1.45,
      lens: ["lens-relic-mechanics"],
    },
    { mark: "shape", path: bladeBevel, tint: "gold", line: "solid", weight: 0.75, lens: ["lens-relic-mechanics"] },
    { mark: "shape", path: brokenHalf, fill: "blue", tint: "blue", line: "dashed", weight: 1.25, lens: ["lens-relic-mechanics"] },
    { mark: "shape", path: mercurySpine, tint: "blue", line: "solid", weight: 2.0, lens: ["lens-relic-mechanics"] },
    { mark: "shape", path: mercuryDrops, fill: "blue", tint: "blue", line: "solid", weight: 0.9, lens: ["lens-relic-mechanics"] },
    { mark: "shape", path: shatterSparks, tint: "red", line: "solid", weight: 1.05, lens: ["lens-relic-mechanics"] },
  ];
}

// =============================================================================
// PURE VISUAL LAYOUT TABLES (5 columns x 6 rows = 30 slots, 27 cards + 3 bays)
// =============================================================================

const COL_X = [78, 332, 594, 848, 1110];
const COL_W = 230;
const ROW_Y = [204, 290, 492, 578, 770, 866];
const CARD_H = 50;

function slotBox(col, row) {
  return [COL_X[col], ROW_Y[row], COL_W, CARD_H];
}

const CARD_STYLE = {
  // Register I — Three Nested Manuscripts (all crisp `page` folios)
  "ms-brown-book":        { box: slotBox(0, 0), shape: "page", align: "left", tint: "gold",   line: "solid",  weight: 1.25, size: 11 },
  "ms-house-absolute":    { box: slotBox(1, 0), shape: "page", align: "left", tint: "gold",   line: "solid",  weight: 1.35, size: 11, when: { hypothesis: "narrator-veil", weight: 2.0 } },
  "ms-gw-translator":     { box: slotBox(0, 1), shape: "page", align: "left", tint: "gold",   line: "dashed", weight: 1.35, size: 11, when: { hypothesis: "narrator-veil", tint: "red", weight: 2.1 } },
  "ms-lead-coffer":       { box: slotBox(1, 1), shape: "page", align: "left", tint: "gold",   line: "double", weight: 1.55, size: 11, when: { hypothesis: "first-severian-loop", tint: "orange", weight: 2.2 } },
  "ms-book-of-silk":      { box: slotBox(2, 0), shape: "page", align: "left", tint: "blue",   line: "solid",  weight: 1.3,  size: 11, when: { hypothesis: "silkhorn-convergence", weight: 2.0 } },
  "ms-my-defense":        { box: slotBox(2, 1), shape: "page", align: "left", tint: "blue",   line: "dashed", weight: 1.35, size: 11, when: { hypothesis: "narrator-veil", tint: "red", weight: 2.1 } },
  "ms-gaonese-notebooks": { box: slotBox(3, 1), shape: "page", align: "left", tint: "teal",   line: "solid",  weight: 1.35, size: 11, when: { hypothesis: "silkhorn-convergence", weight: 2.1 } },
  "ms-lizard-coeditors":  { box: slotBox(4, 0), shape: "page", align: "left", tint: "teal",   line: "dashed", weight: 1.3,  size: 11, when: { hypothesis: "silkhorn-convergence", weight: 2.0 } },
  "ms-remora-afterword":  { box: slotBox(4, 1), shape: "page", align: "left", tint: "teal",   line: "double", weight: 1.5,  size: 11, when: { hypothesis: "silkhorn-convergence", tint: "red", weight: 2.1 } },

  // Register II — Five Transfers of Mind (all crisp `box` chambers — zero dashed rounds)
  "cm-alzabo-thecla":     { box: slotBox(0, 2), shape: "box",  align: "left", tint: "orange", line: "solid",  weight: 1.3,  size: 11 },
  "cm-autarch-phial":     { box: slotBox(0, 3), shape: "box",  align: "left", tint: "orange", line: "solid",  weight: 1.35, size: 11 },
  "cm-jonas-in-miles":    { box: slotBox(1, 2), shape: "box",  align: "left", tint: "violet", line: "solid",  weight: 1.3,  size: 11 },
  "cm-three-severians":   { box: slotBox(1, 3), shape: "box",  align: "left", tint: "orange", line: "double", weight: 1.55, size: 11, when: { hypothesis: "first-severian-loop", tint: "red", weight: 2.2 } },
  "cm-rose-in-marble":    { box: slotBox(2, 2), shape: "box",  align: "left", tint: "violet", line: "solid",  weight: 1.3,  size: 11 },
  "cm-typhon-to-pas":     { box: slotBox(2, 3), shape: "box",  align: "left", tint: "blue",   line: "solid",  weight: 1.4,  size: 11, when: { hypothesis: "first-severian-loop", tint: "gold", weight: 2.1 } },
  "cm-inhumi-imprint":    { box: slotBox(3, 2), shape: "box",  align: "left", tint: "violet", line: "solid",  weight: 1.35, size: 11, when: { hypothesis: "silkhorn-convergence", tint: "rose", weight: 2.1 } },
  "cm-chem-proxies":      { box: slotBox(3, 3), shape: "box",  align: "left", tint: "blue",   line: "solid",  weight: 1.3,  size: 11 },
  "cm-silkhorn-bargain":  { box: slotBox(4, 3), shape: "box",  align: "left", tint: "teal",   line: "double", weight: 1.55, size: 11, when: { hypothesis: "silkhorn-convergence", tint: "red", weight: 2.3 } },

  // Register III — Relics, Proofs & Contradictions (crisp `box` cards; dashed ONLY on square `box`)
  "rp-inire-mirrors":       { box: slotBox(0, 4), shape: "box", align: "left", tint: "blue", line: "solid",  weight: 1.3,  size: 11, when: { hypothesis: "first-severian-loop", weight: 2.1 } },
  "rp-memory-slips":        { box: slotBox(0, 5), shape: "box", align: "left", tint: "red",  line: "dashed", weight: 1.35, size: 11, when: { hypothesis: "narrator-veil", tint: "red", line: "solid", weight: 2.1 } },
  "rp-claw-bootstrap":      { box: slotBox(1, 4), shape: "box", align: "left", tint: "gold", line: "double", weight: 1.55, size: 11, when: { hypothesis: "first-severian-loop", tint: "red", weight: 2.3 } },
  "rp-dorcas-ouen":         { box: slotBox(1, 5), shape: "box", align: "left", tint: "rose", line: "dashed", weight: 1.35, size: 11, when: { hypothesis: "narrator-veil", tint: "red", line: "solid", weight: 2.1 } },
  "rp-exodus-hardware":     { box: slotBox(2, 4), shape: "box", align: "left", tint: "blue", line: "solid",  weight: 1.35, size: 11, when: { hypothesis: "first-severian-loop", weight: 2.0 } },
  "rp-terminus-est":        { box: slotBox(2, 5), shape: "box", align: "left", tint: "gold", line: "solid",  weight: 1.3,  size: 11, when: { hypothesis: "first-severian-loop", weight: 2.0 } },
  "rp-quetzal-mask":        { box: slotBox(3, 4), shape: "box", align: "left", tint: "red",  line: "dashed", weight: 1.35, size: 11, when: { hypothesis: "narrator-veil", tint: "red", line: "solid", weight: 2.1 } },
  "rp-azoth-voided-cross":  { box: slotBox(4, 4), shape: "box", align: "left", tint: "teal", line: "solid",  weight: 1.35, size: 11, when: { hypothesis: "silkhorn-convergence", weight: 2.1 } },
  "rp-oreb-hyacinth-proof": { box: slotBox(4, 5), shape: "box", align: "left", tint: "rose", line: "dashed", weight: 1.4,  size: 11, when: { hypothesis: "silkhorn-convergence", tint: "red", line: "solid", weight: 2.2 } },
};

// All 22 semantic links routed orthogonally with ZERO crossings and ZERO card collisions
const LINK_STYLE = {
  // Register I chains
  "lnk-brown-memoir":        { bend: "straight", arrow: "end", tint: "gold",   line: "solid",  weight: 1.45 },
  "lnk-memoir-coffer":       { bend: "straight", arrow: "end", tint: "gold",   line: "solid",  weight: 1.45 },
  "lnk-coffer-gw":           { bend: "straight", arrow: "end", tint: "gold",   line: "solid",  weight: 1.45 },
  "lnk-book-silk-defense":   { bend: "straight", arrow: "end", tint: "blue",   line: "solid",  weight: 1.45 },
  "lnk-notebooks-coeditors": { via: [[1094, 315], [1094, 229]], bend: "elbow", arrow: "end", tint: "teal", line: "solid", weight: 1.45 },
  "lnk-coeditors-remora":    { bend: "straight", arrow: "end", tint: "teal",   line: "solid",  weight: 1.45 },

  // Cross-Register I <-> III outer/inner left conduits (concentric nested brackets: x=32 and x=56)
  "lnk-gw-slips":            { via: [[32, 315], [32, 891]], bend: "elbow", arrow: "end", tint: "red",  line: "dashed", weight: 1.5, when: { hypothesis: "narrator-veil", tint: "red", line: "solid", weight: 2.1 } },
  "lnk-mirrors-coffer":      { via: [[56, 795], [56, 358], [447, 358]], bend: "elbow", arrow: "end", tint: "blue", line: "solid", weight: 1.45, when: { hypothesis: "first-severian-loop", tint: "gold", weight: 2.1 } },

  // Cross-Register I <-> II straight verticals
  "lnk-rose-defense":        { bend: "straight", arrow: "end", tint: "violet", line: "dashed", weight: 1.45, when: { hypothesis: "narrator-veil", tint: "red", weight: 2.0 } },
  "lnk-inhumi-notebooks":    { bend: "straight", arrow: "end", tint: "violet", line: "dashed", weight: 1.45, when: { hypothesis: "silkhorn-convergence", tint: "rose", line: "solid", weight: 2.0 } },

  // Register II chain
  "lnk-thecla-autarch":      { bend: "straight", arrow: "end", tint: "orange", line: "solid",  weight: 1.5 },
  "lnk-autarch-severians":   { bend: "straight", arrow: "end", tint: "orange", line: "solid",  weight: 1.5 },

  // Cross-Register II <-> III zero-crossing ladder
  "lnk-severians-claw":      { bend: "straight", arrow: "end", tint: "gold",   line: "solid",  weight: 1.55, when: { hypothesis: "first-severian-loop", tint: "red", weight: 2.2 } },
  "lnk-claw-miles":          { via: [[516, 676], [578, 676], [578, 517]], bend: "elbow", arrow: "end", tint: "violet", line: "solid", weight: 1.45 },
  "lnk-claw-typhon":         { via: [[540, 706], [640, 706]], bend: "elbow", arrow: "end", tint: "gold", line: "dashed", weight: 1.5, when: { hypothesis: "first-severian-loop", tint: "red", line: "solid", weight: 2.1 } },
  "lnk-typhon-hardware":     { bend: "straight", arrow: "end", tint: "blue",   line: "solid",  weight: 1.45 },
  "lnk-proxies-quetzal":     { bend: "straight", arrow: "end", tint: "red",    line: "dashed", weight: 1.45, when: { hypothesis: "narrator-veil", line: "solid", weight: 2.0 } },
  "lnk-quetzal-inhumi":      { via: [[1044, 688], [1094, 688], [1094, 517]], bend: "elbow", arrow: "end", tint: "rose", line: "solid", weight: 1.45 },
  "lnk-azoth-silkhorn":      { bend: "straight", arrow: "end", tint: "teal",   line: "solid",  weight: 1.5, when: { hypothesis: "silkhorn-convergence", weight: 2.2 } },
  "lnk-silkhorn-proof":      { via: [[1360, 603], [1360, 891]], bend: "elbow", arrow: "end", tint: "rose", line: "dashed", weight: 1.5, when: { hypothesis: "silkhorn-convergence", tint: "red", line: "solid", weight: 2.2 } },

  // Register III chains
  "lnk-slips-dorcas":        { bend: "straight", arrow: "end", tint: "rose",   line: "dashed", weight: 1.45, when: { hypothesis: "narrator-veil", tint: "red", line: "solid", weight: 2.0 } },
  "lnk-terminus-claw":       { via: [[709, 843], [447, 843]], bend: "elbow", arrow: "end", tint: "gold", line: "solid", weight: 1.45, when: { hypothesis: "first-severian-loop", tint: "orange", weight: 2.1 } },
};

const HYPOTHESIS_STRIP_STYLE = {
  "narrator-veil":        { box: [904, 58,  284, 30], tint: "red",    line: "solid",  weight: 1.5,  when: { hypothesis: "narrator-veil", weight: 2.2 } },
  "silkhorn-convergence": { box: [904, 94,  284, 30], tint: "teal",   line: "dashed", weight: 1.25, when: { hypothesis: "silkhorn-convergence", line: "solid", weight: 2.2 } },
  "first-severian-loop":  { box: [904, 130, 284, 30], tint: "gold",   line: "dashed", weight: 1.25, when: { hypothesis: "first-severian-loop", line: "solid", weight: 2.2 } },
};

const KEY_ITEMS = [
  { text: "New Sun",        tint: "gold" },
  { text: "Long Sun",       tint: "blue" },
  { text: "Short Sun",      tint: "teal" },
  { text: "Mind transfer",  tint: "orange" },
  { text: say("hybrid-host"),  tint: "violet" },
  { text: say("slip-mask"),    tint: "red" },
  { text: say("chain-link"),     line: "solid",  arrow: true, tint: "gold" },
  { text: say("veil-test"),    line: "dashed", arrow: true, tint: "rose" },
];

const TOUR_TINT = {
  "tour-traps-of-memory":     "#9a2d22",
  "tour-five-mind-transfers": "#623878",
  "tour-nested-manuscripts":  "#8b6514",
  "tour-loops-and-hardware":  "#1f5a78",
};

const REGIONS = {
  "Three nested manuscripts":        [24, 178, 1352, 178],
  "Five transfers of mind":          [24, 464, 1352, 182],
  "Relics, proofs & contradictions": [24, 742, 1352, 186],
  "New Sun archive":                 [24, 178, 560,  750],
  "Long Sun Whorl":                  [578, 178, 526, 750],
  "Short Sun journals":              [836, 178, 540, 750],
};

// =============================================================================
// LOCATOR DERIVATION (100% from sources/solar-cycle/citations.json — zero prose)
// =============================================================================

function deriveLinkLocator(refIds, group) {
  const cites = (group.citations && group.citations.sources) || {};
  const parts = [];
  for (const rid of refIds || []) {
    const raw = cites[rid];
    if (!raw) continue;
    const m = raw.match(/^[^,]+,\s*([^(]+)\([^)]+\),\s*(.+)$/);
    if (m) {
      const title = m[1].trim();
      const rest = m[2].trim().split(",")[0].split(":")[0].trim();
      parts.push(`${title}, ${rest}`);
    } else {
      parts.push(raw);
    }
  }
  return parts.length ? parts.join("; ") : "Solar Cycle";
}

function sentenceCase(s) {
  if (!s) return s;
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// =============================================================================
// SPEC BUILDER
// =============================================================================

function buildSpec(group, sheet, src) {
  const struct = group.structures;
  const scopedItems = scopeFilter(struct.items, sheet.scope.item_ids);
  const itemById = new Map(scopedItems.map((it) => [it.id, it]));
  const motifById = new Map(struct.systems_and_motifs.map((m) => [m.id, m]));
  const scopedHyps = scopeFilter(struct.hypotheses, sheet.scope.hypothesis_ids);

  const spec = [];

  // Layer 1: Engraved hairline divider rules (wide, graceful spans — zero tiny slivers) + filigree finials
  const finial = (x, y, tint) => ({
    mark: "shape",
    path: diamondPath(x, y, 3.6, 3.6),
    fill: tint,
    tint,
    line: "solid",
    weight: 0.85,
  });

  spec.push(
    // Masthead framing hairlines
    { mark: "rule", points: [[204, 52], [496, 52]], tint: "gold", line: "dotted", weight: 1.05 },
    { mark: "rule", points: [[904, 52], [1188, 52]], tint: "rose", line: "solid", weight: 1.05 },
    finial(204, 52, "gold"),
    finial(496, 52, "gold"),
    finial(904, 52, "rose"),
    finial(1188, 52, "rose"),

    // Register I full-width hairline divider (y=193)
    { mark: "rule", points: [[78, 193], [1340, 193]], tint: "gold", line: "solid", weight: 1.05 },
    finial(78, 193, "gold"),
    finial(578, 193, "blue"),
    finial(1094, 193, "teal"),
    finial(1340, 193, "teal"),

    // Register II hairline divider (y=481, three wide spans around x=709 and x=963)
    { mark: "rule", points: [[78, 481], [690, 481]], tint: "orange", line: "solid", weight: 1.05 },
    { mark: "rule", points: [[728, 481], [944, 481]], tint: "blue", line: "solid", weight: 1.05 },
    { mark: "rule", points: [[982, 481], [1340, 481]], tint: "teal", line: "solid", weight: 1.05 },
    finial(78, 481, "orange"),
    finial(690, 481, "orange"),
    finial(728, 481, "blue"),
    finial(944, 481, "blue"),
    finial(982, 481, "teal"),
    finial(1340, 481, "teal"),

    // Register III hairline divider (y=759, crisp authoritative heading underline — zero floating fragments!)
    { mark: "rule", points: [[78, 759], [426, 759]], tint: "red", line: "solid", weight: 1.1 },
    finial(78, 759, "red"),
    finial(426, 759, "gold"),

    // 9 Sculpted Wolfean copperplate SVG emblems (pure M/L/H/V/Q/C/Z paths)
    ...leadCofferThornEmblem(112, 94, motifById.get("motif-lead-coffer"), src),
    ...choughTwinOrbsEmblem(1288, 94, motifById.get("motif-chough-thorn"), src),
    ...sacredWindowCrossEmblem(963, 234, motifById.get("motif-sacred-window"), src),
    ...astralMirrorPrismEmblem(193, 414, motifById.get("motif-astral-mirror-prism"), src),
    ...alzaboVialEmblem(447, 414, motifById.get("motif-alzabo-phial"), src),
    ...nestedCodicesQuillEmblem(1225, 414, motifById.get("motif-nested-codices"), src),
    ...neighborRingBrookEmblem(1225, 517, motifById.get("motif-neighbor-ring-corridors"), src),
    ...typhonMainframeEmblem(193, 682, motifById.get("motif-two-headed-typhon-pas"), src),
    ...terminusEstHiltEmblem(963, 891, motifById.get("motif-terminus-est-hilt"), src),
  );

  // Layer 2: Masthead interactive hypothesis indicator strips (non-id display badges reacting via `when`)
  for (const h of scopedHyps) {
    const hs = HYPOTHESIS_STRIP_STYLE[h.id];
    if (!hs) continue;
    spec.push({
      mark: "card",
      box: hs.box,
      title: h.label,
      shape: "box",
      align: "left",
      tint: hs.tint,
      line: hs.line,
      weight: hs.weight,
      size: 11,
      when: hs.when,
    });
  }

  // Layer 3: All 27 clickable board cards from sources/solar-cycle/structures.json
  for (const item of scopedItems) {
    const st = CARD_STYLE[item.id];
    if (!st) throw new Error(`Missing CARD_STYLE for solar-cycle-epistemic item "${item.id}"`);
    spec.push({
      mark: "card",
      id: item.id,
      name: item.name,
      box: st.box,
      title: item.title,
      text: item.text,
      shape: st.shape,
      align: st.align,
      tint: st.tint,
      line: st.line,
      weight: st.weight,
      size: st.size,
      lens: item.lens_ids,
      ...(st.when ? { when: st.when } : {}),
      locator: item.locator,
      note: shortNote(item.note),
      refs: src.refs(item.refs),
    });
  }

  // Layer 4: All 22 clickable orthogonal board links from sources/solar-cycle/structures.json
  for (const lk of struct.links) {
    const st = LINK_STYLE[lk.id];
    if (!st) throw new Error(`Missing LINK_STYLE for solar-cycle-epistemic link "${lk.id}"`);
    const fromItem = itemById.get(lk.from_id);
    const toItem = itemById.get(lk.to_id);
    if (!fromItem || !toItem) {
      throw new Error(`Link "${lk.id}" references missing item (${lk.from_id} -> ${lk.to_id})`);
    }
    const lensUnion = [...new Set([...(fromItem.lens_ids || []), ...(toItem.lens_ids || [])])];
    spec.push({
      mark: "link",
      id: lk.id,
      name: sentenceCase(lk.label),
      from: lk.from_id,
      to: lk.to_id,
      ...(st.via ? { via: st.via } : {}),
      bend: st.bend,
      arrow: st.arrow,
      tint: st.tint,
      line: st.line,
      weight: st.weight,
      lens: lensUnion,
      ...(st.when ? { when: st.when } : {}),
      locator: deriveLinkLocator(lk.refs, group),
      note: lk.note,
      refs: src.refs(lk.refs),
    });
  }

  // Layer 5: Masthead key & Roman-numeral register headers
  spec.push(
    { mark: "text", at: [204, 44], text: say("board-key"), style: "heading", anchor: "start", tint: "gold", size: 11 },
    {
      mark: "key",
      at: [204, 62],
      columns: 2,
      width: 146,
      size: 11,
      items: KEY_ITEMS,
    },
    { mark: "text", at: [904, 44], text: "READINGS", style: "heading", anchor: "start", tint: "rose", size: 11 },
    { mark: "text", at: [78, 186], text: say("i-three-nested-manuscripts"), style: "heading", anchor: "start", tint: "gold", size: 12 },
    { mark: "text", at: [78, 474], text: say("ii-five-transfers-of-mind"), style: "heading", anchor: "start", tint: "orange", size: 12 },
    { mark: "text", at: [78, 752], text: say("iii-relics-proofs-contradictions"), style: "heading", anchor: "start", tint: "red", size: 12 },
  );

  return spec;
}

// =============================================================================
// MAIN GENERATOR EXPORT
// =============================================================================

function primaryPresetHypothesis(preset) {
  const map = preset.readings || {};
  if (map["silkhorn-convergence"]) return "silkhorn-convergence";
  if (map["first-severian-loop"]) return "first-severian-loop";
  if (map["narrator-veil"]) return "narrator-veil";
  return undefined;
}

function generate(outBase) {
  const { group, sheet } = getSheet(SHEET_ID);
  const struct = group.structures;
  const dir = resolveSheetDir(SHEET_ID, outBase);
  const src = sourceIndex(group, []);

  const spec = buildSpec(group, sheet, src);

  const scopedHypotheses = scopeFilter(struct.hypotheses, sheet.scope.hypothesis_ids);
  const hypotheses = scopedHypotheses.map((h) => ({
    id: h.id,
    label: h.label,
    default: Boolean(h.default),
    locator: h.locator,
    note: h.note,
    refs: src.refs(h.refs),
  }));

  const lenses = struct.lenses.map((l) => ({
    id: l.id,
    label: l.label,
    note: l.note,
  }));

  const presets = sheet.presets.map((p) => {
    const hyp = primaryPresetHypothesis(p);
    return {
      id: p.id,
      label: p.label,
      lens: p.lens_id,
      ...(hyp ? { hypothesis: hyp } : {}),
      ...(p.item_ids && p.item_ids[0] ? { focusId: p.item_ids[0] } : {}),
      note: p.note,
    };
  });

  const geography = {
    chart: "diagram",
    archetype: "board",
    kicker: sheet.kicker,
    subtitle: sheet.subtitle,
    cartouche: [700, 94],
    note: sheet.note,
    sources: src.list,
    hypotheses,
    dynamic: {
      lenses,
      presets,
    },
    spec,
  };

  const places = {
    settlements: {},
    titles: {},
    regions: REGIONS,
  };

  // Curated step-through tours (book-01.json): 4 tours, 28 unique visits
  const itemById = new Map(struct.items.map((it) => [it.id, it]));
  const bookSrc = sourceIndex(group, []);
  const routes = sheetTours(group, SHEET_ID).map((tour) => {
    const visits = tour.stops.map((v) => {
      const it = itemById.get(v.item_id);
      if (!it) throw new Error(`Unknown item_id "${v.item_id}" in tour "${tour.id}"`);
      return {
        id: v.id,
        place: it.name,
        label: v.label,
        locator: v.locator,
        note: v.note,
        refs: bookSrc.refs(v.refs),
      };
    });
    const tourRefIds = [...new Set(tour.stops.flatMap((v) => v.refs || []))];
    return {
      name: tour.name,
      major: true,
      ...(TOUR_TINT[tour.id] ? { tint: TOUR_TINT[tour.id] } : {}),
      note: tour.note,
      refs: bookSrc.refs(tourRefIds),
      stops: visits.map((v) => v.place),
      visits,
    };
  });

  const bookMeta = sheet.books?.[0] || { title: sheet.title, series: sheet.title, unit: "book" };
  const book01 = {
    title: bookMeta.title,
    series: bookMeta.series,
    unit: bookMeta.unit || "book",
    sources: bookSrc.list,
    routes,
  };

  const mapDoc = {
    version: 1,
    id: SHEET_ID,
    name: sheet.name,
    title: sheet.title,
    author: sheet.author,
    category: sheet.category,
    layout: "dense",
    preview: [18, 18, 1364, 924],
    geography: "geography.json",
    places: "places.json",
    books: ["book-01.json"],
  };

  tagSheet(group, SHEET_ID, { geography, places, books: [book01] });
  writeJSON(path.join(dir, "map.json"), mapDoc);
  writeJSON(path.join(dir, "geography.json"), geography);
  writeJSON(path.join(dir, "places.json"), places);
  writeJSON(path.join(dir, "book-01.json"), book01);
  writeStage(dir, "live");

  const stats = weigh(path.join(dir, "map.json"));
  const cards = spec.filter((m) => m.mark === "card" && m.id).length;
  const shapes = spec.filter((m) => m.mark === "shape").length;
  const rules = spec.filter((m) => m.mark === "rule").length;
  const links = spec.filter((m) => m.mark === "link").length;
  const totalVisits = routes.reduce((acc, r) => acc + r.visits.length, 0);
  console.log(
    `[solar-cycle-epistemic] wrote ${dir} | cards=${cards} links=${links} shapes=${shapes} rules=${rules} tours=${routes.length} visits=${totalVisits} | plate=${stats.bytes}B / ${stats.limit}B`,
  );
  return stats;
}

if (require.main === module) {
  generate(process.argv[2]);
}

module.exports = { generate };
