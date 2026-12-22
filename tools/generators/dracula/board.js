// Pure visual open-parchment board renderer for `dracula-dossier`
// (diagram:board v3 — *Papers, Boxes & Blood*, Dracula, Bram Stoker).
//
// Round 2 ground-up redesign:
// - ZERO `tint: "ink"` (avoids diagram-15-board.js boolean T.ink stroke dropout);
//   every vector outline uses explicit dark/hue ink names so parchment, relief,
//   AND ink render with 100% stroke fidelity.
// - Crisp `fill: "paper"` card interiors framed by semantic borders & 7px
//   patterned/colored top ledger ribbons so ink cross-hatching NEVER obscures
//   text AND relief secondary italic subtitles stay maximally legible.
// - World-native Dracula structural topology:
//     I.   6-strand brass-clasp ledger spine -> Mina's 3-copy carbon manifold ->
//          clean bifurcation into Ch. 21 arson vs. safe-kept field dossier.
//     II.  Proportional 50-box cargo tally bar (29 + 8 + 6 + 6 + 1 = 50)
//          paired with descending London lair cards (Carfax 29 first!) and
//          Box #50 -> Czarina Catherine -> Borgo Pass sunset blades seal.
//     III. Twin-wing blood-bond architecture uniting Lucy's 4 labeled donor
//          vials & Kingstead vault with Renfield/Mina's forced drink & trance
//          through the shared Sacred Wafer & Blood Rule nexus.
// - 100% of notes, locators, refs, hypotheses, presets, tours, and entity
//   names load strictly from `sources/dracula/` via ./common.js.
"use strict";

const path = require("node:path");
const { weigh } = require("../../kit/write");
const {
  getSheet,
  resolveSheetDir,
  buildSourceIndex,
  scopeFilter,
  writeJSON,
  writeStage,
  curly,
} = require("./common");

const SHEET_ID = "dracula-dossier";
const r1 = (n) => Math.round(n * 10) / 10;

// =============================================================================
// GEOMETRIC PRIMITIVES (pure uppercase M, L, H, V, Q, C, Z — zero SVG 'A')
// =============================================================================

function rectPath(x, y, w, h) {
  return `M${r1(x)} ${r1(y)} H${r1(x + w)} V${r1(y + h)} H${r1(x)} Z`;
}

function pagePath(x, y, w, h, fold = 12) {
  return `M${r1(x)} ${r1(y)} H${r1(x + w - fold)} L${r1(x + w)} ${r1(y + fold)} V${r1(y + h)} H${r1(x)} Z`;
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

function diamondPath(cx, cy, rx, ry = rx) {
  return `M${r1(cx)} ${r1(cy - ry)} L${r1(cx + rx)} ${r1(cy)} L${r1(cx)} ${r1(cy + ry)} L${r1(cx - rx)} ${r1(cy)} Z`;
}

function polar(cx, cy, r, deg) {
  const rad = (deg * Math.PI) / 180;
  return [r1(cx + Math.cos(rad) * r), r1(cy + Math.sin(rad) * r)];
}

function polyPath(pts, closed = false) {
  return (
    `M${pts[0][0]} ${pts[0][1]} ` +
    pts
      .slice(1)
      .map((p) => `L${p[0]} ${p[1]}`)
      .join(" ") +
    (closed ? " Z" : "")
  );
}

function arcPath(cx, cy, rx, ry, deg0, deg1, steps = 16) {
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const rad = ((deg0 + ((deg1 - deg0) * i) / steps) * Math.PI) / 180;
    pts.push([r1(cx + Math.cos(rad) * rx), r1(cy + Math.sin(rad) * ry)]);
  }
  return polyPath(pts, false);
}

function closedArcDome(cx, cy, rx, ry, deg0 = 180, deg1 = 360, steps = 14) {
  return arcPath(cx, cy, rx, ry, deg0, deg1, steps) + ` L${r1(cx - rx)} ${r1(cy)} Z`;
}

function clickableMotifMeta(motif, src) {
  if (!motif) return {};
  return {
    id: motif.id,
    name: curly(motif.name),
    locator: curly(motif.locator),
    note: curly(motif.textual_mechanics),
    refs: src.refs(motif.refs),
  };
}

function finial(x, y, tint, lens) {
  return {
    mark: "shape",
    path: diamondPath(x, y, 3.0, 3.0),
    fill: tint,
    tint,
    line: "solid",
    weight: 0.85,
    ...(lens ? { lens } : {}),
  };
}

// =============================================================================
// INK-SAFE SWATCH / RIBBON MICRO-PATTERNS (crisp even on 7px bars in ink mode!)
// =============================================================================

function ribbonTextureMarks(x, y, w, h, tint, lens, extraOpts = {}) {
  const out = [
    {
      mark: "shape",
      path: rectPath(x, y, w, h),
      fill: tint,
      tint,
      line: "none",
      ...(lens ? { lens } : {}),
      ...extraOpts,
    },
  ];
  // Explicit geometric ruling ensures all 8 hue swatches & card ribbons stay
  // unmistakably distinct in monochrome ink mode (where engine negative-angle
  // rulings drop out!) as well as parchment and relief.
  if (tint === "blue") {
    const bars = [];
    for (let yy = y + 2.1; yy <= y + h - 1.5; yy += 2.6) {
      bars.push(`M${r1(x + 1.5)} ${r1(yy)} H${r1(x + w - 1.5)}`);
    }
    if (bars.length) {
      out.push({
        mark: "shape",
        path: bars.join(" "),
        tint: "blue",
        line: "solid",
        weight: 0.75,
        ...(lens ? { lens } : {}),
        ...extraOpts,
      });
    }
  } else if (tint === "red") {
    const ticks = [];
    for (let xx = x + 3; xx <= x + w - 3; xx += 6) {
      ticks.push(`M${r1(xx)} ${r1(y + 0.8)} V${r1(y + h - 0.8)}`);
    }
    if (ticks.length) {
      out.push({
        mark: "shape",
        path: ticks.join(" "),
        tint: "red",
        line: "solid",
        weight: 0.55,
        ...(lens ? { lens } : {}),
        ...extraOpts,
      });
    }
  } else if (tint === "orange") {
    const x0 = x + 0.9;
    const y0 = y + 0.9;
    const iw = Math.max(0, w - 1.8);
    const ih = Math.max(0, h - 1.8);
    const slashes = [];
    for (let d = 0; d <= iw + ih; d += 5.0) {
      const s0 = Math.max(0, d - ih);
      const s1 = Math.min(iw, d);
      if (s1 - s0 > 0.6) {
        slashes.push(`M${r1(x0 + s0)} ${r1(y0 + d - s0)} L${r1(x0 + s1)} ${r1(y0 + d - s1)}`);
      }
    }
    if (slashes.length) {
      out.push({
        mark: "shape",
        path: slashes.join(" "),
        tint: "orange",
        line: "solid",
        weight: 0.95,
        ...(lens ? { lens } : {}),
        ...extraOpts,
      });
    }
  } else if (tint === "violet") {
    // Crisp undulating twin hypnotic wave strokes — unmistakable in monochrome ink!
    const waves = [];
    const amp = Math.min(1.6, Math.max(0.9, h * 0.16));
    const step = 4.6;
    for (let wy = y + 2.4; wy <= y + h - 2.0; wy += 3.6) {
      const segs = [];
      let xx = x + 1.2;
      let up = true;
      segs.push(`M${r1(xx)} ${r1(wy)}`);
      while (xx + step <= x + w - 1.2) {
        const xm = xx + step * 0.5;
        const xe = xx + step;
        segs.push(`Q${r1(xm)} ${r1(wy + (up ? -amp : amp))} ${r1(xe)} ${r1(wy)}`);
        xx = xe;
        up = !up;
      }
      if (segs.length > 1) waves.push(segs.join(" "));
    }
    if (waves.length) {
      out.push({
        mark: "shape",
        path: waves.join(" "),
        tint: "violet",
        line: "solid",
        weight: 0.95,
        ...(lens ? { lens } : {}),
        ...extraOpts,
      });
    }
  } else if (tint === "teal") {
    // Crisp crate-lattice micro-grid — darker & clearly distinct from blue/red/orange in ink.
    const grid = [];
    for (let xx = x + 4.5; xx <= x + w - 2.5; xx += 5.5) {
      grid.push(`M${r1(xx)} ${r1(y + 1.0)} V${r1(y + h - 1.0)}`);
    }
    for (let yy = y + 3.2; yy <= y + h - 2.0; yy += 4.2) {
      grid.push(`M${r1(x + 1.2)} ${r1(yy)} H${r1(x + w - 1.2)}`);
    }
    if (grid.length) {
      out.push({
        mark: "shape",
        path: grid.join(" "),
        tint: "teal",
        line: "solid",
        weight: 0.7,
        ...(lens ? { lens } : {}),
        ...extraOpts,
      });
    }
  } else if (tint === "green") {
    // Crisp back-diagonal hatching (`\`), clipped strictly inside the ribbon box.
    const x0 = x + 0.9;
    const y0 = y + 0.9;
    const iw = Math.max(0, w - 1.8);
    const ih = Math.max(0, h - 1.8);
    const bsl = [];
    for (let d = -ih; d <= iw; d += 4.2) {
      const s0 = Math.max(0, d);
      const s1 = Math.min(iw, ih + d);
      if (s1 - s0 > 0.6) {
        bsl.push(`M${r1(x0 + s0)} ${r1(y0 + s0 - d)} L${r1(x0 + s1)} ${r1(y0 + s1 - d)}`);
      }
    }
    if (bsl.length) {
      out.push({
        mark: "shape",
        path: bsl.join(" "),
        tint: "green",
        line: "solid",
        weight: 0.7,
        ...(lens ? { lens } : {}),
        ...extraOpts,
      });
    }
  } else if (tint === "rose") {
    // Staggered horizontal seam dashes — evokes the chronology/loss seam.
    const dashes = [];
    let row = 0;
    for (let yy = y + 2.1; yy <= y + h - 1.3; yy += 2.8, row++) {
      const offset = row % 2 === 1 ? 3.0 : 0;
      for (let xx = x + 1.4 + offset; xx < x + w - 1.6; xx += 6.0) {
        const xe = Math.min(x + w - 1.4, xx + 3.2);
        if (xe - xx >= 1.2) dashes.push(`M${r1(xx)} ${r1(yy)} H${r1(xe)}`);
      }
    }
    if (dashes.length) {
      out.push({
        mark: "shape",
        path: dashes.join(" "),
        tint: "rose",
        line: "solid",
        weight: 0.85,
        ...(lens ? { lens } : {}),
        ...extraOpts,
      });
    }
  } else if (tint === "gold") {
    // Crisp staggered dotted stipple strokes (uses stroke, not fill, so ink stays vivid!).
    const rows = [];
    let row = 0;
    for (let yy = y + 2.2; yy <= y + h - 1.4; yy += 2.8, row++) {
      const sx = x + (row % 2 === 1 ? 3.8 : 1.8);
      if (sx < x + w - 1.8) rows.push(`M${r1(sx)} ${r1(yy)} H${r1(x + w - 1.8)}`);
    }
    if (rows.length) {
      out.push({
        mark: "shape",
        path: rows.join(" "),
        tint: "gold",
        line: "dotted",
        weight: 0.65,
        ...(lens ? { lens } : {}),
        ...extraOpts,
      });
    }
  }
  return out;
}

// Clean white-interior ledger/folio frame + colored top ribbon (NEVER cross-hatches text!)
function cardFrameMarks([x, y, w, h], { shape = "box", tint = "gold", line = "solid", weight = 1.35, ribbonH = 7, lens, when, cornerFold = 11, accentTint }) {
  const out = [];
  const basePath = shape === "page" ? pagePath(x, y, w, h, cornerFold) : rectPath(x, y, w, h);

  // Subtle triplicate offset carbon leaves behind Mina's manifold pivot card
  if (shape === "manifold") {
    out.push(
      { mark: "shape", path: rectPath(x + 8, y - 8, w, h), fill: "paper", tint: "teal", line: "solid", weight: 1.0, ...(lens ? { lens } : {}) },
      { mark: "shape", path: rectPath(x + 4, y - 4, w, h), fill: "paper", tint: "gold", line: "solid", weight: 1.1, ...(lens ? { lens } : {}) },
    );
  }

  // Crisp paper interior (pure white in ink, warm ivory in parchment, dark slate in relief!)
  out.push({
    mark: "shape",
    path: basePath,
    fill: "paper",
    tint,
    line: "none",
    ...(lens ? { lens } : {}),
    ...(when ? { when } : {}),
  });

  // Top semantic ledger ribbon (clear of centered text below y + ribbonH + 2)
  const ribW = shape === "page" ? w - cornerFold - 1.2 : w - 2.4;
  if (ribbonH > 0) {
    out.push(...ribbonTextureMarks(x + 1.2, y + 1.2, ribW, ribbonH, tint, lens, when ? { when } : {}));
    // Optional secondary provenance notch (e.g. blue storm bar on Demeter log, teal crate notch on waybills)
    if (accentTint) {
      out.push(...ribbonTextureMarks(x + 1.2, y + 1.2, 22, ribbonH, accentTint, lens));
      out.push({
        mark: "shape",
        path: `M${r1(x + 23.2)} ${r1(y + 1.2)} V${r1(y + 1.2 + ribbonH)}`,
        tint,
        line: "solid",
        weight: 0.9,
        ...(lens ? { lens } : {}),
      });
    }
    out.push({
      mark: "shape",
      path: `M${r1(x + 1.2)} ${r1(y + 1.2 + ribbonH)} H${r1(x + 1.2 + ribW)}`,
      tint,
      line: "solid",
      weight: 0.85,
      ...(lens ? { lens } : {}),
    });
  }

  // Crisp outer stroke (solid / dashed / double)
  out.push({
    mark: "shape",
    path: basePath,
    tint,
    line,
    weight,
    ...(lens ? { lens } : {}),
    ...(when ? { when } : {}),
  });

  if (shape === "page") {
    out.push({
      mark: "shape",
      path: `M${r1(x + w - cornerFold)} ${r1(y)} V${r1(y + cornerFold)} H${r1(x + w)}`,
      tint,
      line: "solid",
      weight: 0.9,
      ...(lens ? { lens } : {}),
    });
  }

  return out;
}

// =============================================================================
// SCULPTED VICTORIAN COPPERPLATE SVG EMBLEMS (ZERO `tint: "ink"`!)
// =============================================================================

// 1. Arena I — Pitman Shorthand Pocket Notebook & Curved Stenographic Strokes
function shorthandNotebookEmblem(cx, cy, motif, src) {
  const cover = rectPath(cx - 24, cy - 15, 48, 30);
  const leftPage = `M${r1(cx - 21)} ${r1(cy - 12)} L${r1(cx)} ${r1(cy - 10)} V${r1(cy + 13)} L${r1(cx - 21)} ${r1(cy + 11)} Z`;
  const rightPage = `M${r1(cx)} ${r1(cy - 10)} L${r1(cx + 21)} ${r1(cy - 12)} V${r1(cy + 11)} L${r1(cx)} ${r1(cy + 13)} Z`;
  const ribbon = `M${r1(cx)} ${r1(cy - 10)} V${r1(cy + 18)} L${r1(cx - 3)} ${r1(cy + 15.5)} L${r1(cx)} ${r1(cy + 13.5)} L${r1(cx + 3)} ${r1(cy + 15.5)} L${r1(cx)} ${r1(cy + 18)}`;
  const strokes = [
    `M${r1(cx - 17)} ${r1(cy - 5)} Q${r1(cx - 12)} ${r1(cy - 9)} ${r1(cx - 6)} ${r1(cy - 4)}`,
    `M${r1(cx - 18)} ${r1(cy + 2)} Q${r1(cx - 13)} ${r1(cy - 2)} ${r1(cx - 8)} ${r1(cy + 3)} Q${r1(cx - 5)} ${r1(cy + 5)} ${r1(cx - 3)} ${r1(cy)}`,
    `M${r1(cx - 17)} ${r1(cy + 8)} L${r1(cx - 10)} ${r1(cy + 6)} Q${r1(cx - 7)} ${r1(cy + 10)} ${r1(cx - 4)} ${r1(cy + 7)}`,
    `M${r1(cx + 4)} ${r1(cy - 5)} Q${r1(cx + 9)} ${r1(cy - 2)} ${r1(cx + 13)} ${r1(cy - 6)} L${r1(cx + 17)} ${r1(cy - 4)}`,
    `M${r1(cx + 5)} ${r1(cy + 2)} Q${r1(cx + 11)} ${r1(cy - 3)} ${r1(cx + 17)} ${r1(cy + 2)}`,
    `M${r1(cx + 5)} ${r1(cy + 8)} L${r1(cx + 12)} ${r1(cy + 9)} Q${r1(cx + 15)} ${r1(cy + 5)} ${r1(cx + 18)} ${r1(cy + 8)}`,
  ].join(" ");
  const vowels = [circlePath(cx - 12, cy - 2, 1.0), circlePath(cx + 9, cy - 8, 1.0), circlePath(cx + 12, cy + 5, 1.0)].join(" ");
  return [
    { mark: "shape", path: cover, fill: "gold", tint: "orange", line: "solid", weight: 1.25, lens: ["archive"] },
    {
      mark: "shape",
      ...clickableMotifMeta(motif, src),
      path: `${leftPage} ${rightPage}`,
      fill: "paper",
      tint: "gold",
      line: "solid",
      weight: 1.15,
      lens: ["archive"],
    },
    { mark: "shape", path: ribbon, fill: "blue", tint: "blue", line: "solid", weight: 1.0, lens: ["archive"] },
    { mark: "shape", path: strokes, tint: "orange", line: "solid", weight: 1.05, lens: ["archive"] },
    { mark: "shape", path: vowels, fill: "red", tint: "red", line: "solid", weight: 0.75, lens: ["archive"] },
  ];
}

// 2. Arena I — Edison Wax Phonograph Cylinder & Curved Brass Speaking Horn
function phonographCylinderEmblem(cx, cy, motif, src) {
  const tubeBody = [
    `M${r1(cx - 24)} ${r1(cy - 3)}`,
    `H${r1(cx + 4)}`,
    `C${r1(cx + 8)} ${r1(cy - 3)} ${r1(cx + 8)} ${r1(cy + 13)} ${r1(cx + 4)} ${r1(cy + 13)}`,
    `H${r1(cx - 24)}`,
    `C${r1(cx - 28)} ${r1(cy + 13)} ${r1(cx - 28)} ${r1(cy - 3)} ${r1(cx - 24)} ${r1(cy - 3)}Z`,
  ].join(" ");
  const leftRim = ellipsePath(cx - 24, cy + 5, 3.4, 8);
  const innerBore = ellipsePath(cx - 24, cy + 5, 1.4, 3.6);
  const waxGrooves = [
    `M${r1(cx - 19)} ${r1(cy - 2.5)} C${r1(cx - 16.5)} ${r1(cy + 1)} ${r1(cx - 16.5)} ${r1(cy + 9)} ${r1(cx - 19)} ${r1(cy + 12.5)}`,
    `M${r1(cx - 13.5)} ${r1(cy - 2.5)} C${r1(cx - 11)} ${r1(cy + 1)} ${r1(cx - 11)} ${r1(cy + 9)} ${r1(cx - 13.5)} ${r1(cy + 12.5)}`,
    `M${r1(cx - 8)} ${r1(cy - 2.5)} C${r1(cx - 5.5)} ${r1(cy + 1)} ${r1(cx - 5.5)} ${r1(cy + 9)} ${r1(cx - 8)} ${r1(cy + 12.5)}`,
    `M${r1(cx - 2.5)} ${r1(cy - 2.5)} C${r1(cx)} ${r1(cy + 1)} ${r1(cx)} ${r1(cy + 9)} ${r1(cx - 2.5)} ${r1(cy + 12.5)}`,
  ].join(" ");
  const reproducer = `M${r1(cx - 10)} ${r1(cy - 3)} V${r1(cy - 8.5)} H${r1(cx - 3)} V${r1(cy - 3)}`;
  const hornBody = [
    `M${r1(cx - 6)} ${r1(cy - 8.5)}`,
    `Q${r1(cx + 5)} ${r1(cy - 15)} ${r1(cx + 21)} ${r1(cy - 16)}`,
    `L${r1(cx + 24)} ${r1(cy + 2)}`,
    `Q${r1(cx + 6)} ${r1(cy - 5)} ${r1(cx - 5)} ${r1(cy - 6.5)}Z`,
  ].join(" ");
  const hornBell = ellipsePath(cx + 22.5, cy - 7, 3.8, 9);
  const spindle = `M${r1(cx - 30)} ${r1(cy + 5)} H${r1(cx - 26)} M${r1(cx + 7)} ${r1(cy + 5)} H${r1(cx + 12)}`;
  return [
    { mark: "shape", path: spindle, tint: "gold", line: "solid", weight: 1.25, lens: ["archive"] },
    {
      mark: "shape",
      ...clickableMotifMeta(motif, src),
      path: tubeBody,
      fill: "gold",
      tint: "orange",
      line: "solid",
      weight: 1.35,
      lens: ["archive"],
    },
    { mark: "shape", path: waxGrooves, tint: "orange", line: "solid", weight: 0.9, lens: ["archive"] },
    { mark: "shape", path: leftRim, fill: "paper", tint: "orange", line: "solid", weight: 1.1, lens: ["archive"] },
    { mark: "shape", path: innerBore, fill: "orange", tint: "red", line: "solid", weight: 0.8, lens: ["archive"] },
    { mark: "shape", path: reproducer, tint: "gold", line: "solid", weight: 1.3, lens: ["archive"] },
    { mark: "shape", path: hornBody, fill: "paper", tint: "gold", line: "solid", weight: 1.25, lens: ["archive"] },
    { mark: "shape", path: hornBell, fill: "gold", tint: "orange", line: "solid", weight: 1.1, lens: ["archive"] },
  ];
}

// 3. Arena I — Unmistakable Upright Victorian Typewriter (platen, emerging paper, 3 rows of round keys!)
function uprightTypewriterEmblem(cx, cy, motif, src) {
  // Typed carbon paper emerging upright behind platen roller
  const sheet = rectPath(cx - 18, cy - 30, 36, 22);
  const lines = [
    `M${r1(cx - 13)} ${r1(cy - 24)} H${r1(cx + 11)}`,
    `M${r1(cx - 13)} ${r1(cy - 20)} H${r1(cx + 13)}`,
    `M${r1(cx - 13)} ${r1(cy - 16)} H${r1(cx + 8)}`,
  ].join(" ");
  // Platen carriage roller + twin knobs
  const roller = rectPath(cx - 25, cy - 11, 50, 7);
  const knobs = `${rectPath(cx - 31, cy - 9.5, 6, 4)} ${rectPath(cx + 25, cy - 9.5, 6, 4)}`;
  // Sloped cast-iron chassis & front keyboard deck
  const body = `M${r1(cx - 24)} ${r1(cy - 4)} H${r1(cx + 24)} L${r1(cx + 30)} ${r1(cy + 14)} H${r1(cx - 30)} Z`;
  const well = `M${r1(cx - 18)} ${r1(cy - 2)} H${r1(cx + 18)} L${r1(cx + 21)} ${r1(cy + 3)} H${r1(cx - 21)} Z`;
  const keys = [];
  // Staggered small circular keycaps (3 rows) — avoids touching "8888888" rings.
  for (let i = 0; i < 6; i++) keys.push(circlePath(cx - 18.5 + i * 7.4, cy + 2.2, 1.35));
  for (let i = 0; i < 5; i++) keys.push(circlePath(cx - 14.8 + i * 7.4, cy + 6.4, 1.35));
  for (let i = 0; i < 4; i++) keys.push(circlePath(cx - 11.1 + i * 7.4, cy + 10.6, 1.35));
  const spaceBar = `M${r1(cx - 13)} ${r1(cy + 15.2)} H${r1(cx + 13)}`;
  return [
    { mark: "shape", path: sheet, fill: "paper", tint: "gold", line: "solid", weight: 1.2, lens: ["archive"] },
    { mark: "shape", path: lines, tint: "gold", line: "solid", weight: 0.85, lens: ["archive"] },
    { mark: "shape", path: knobs, fill: "gold", tint: "orange", line: "solid", weight: 1.0, lens: ["archive"] },
    { mark: "shape", path: roller, fill: "gold", tint: "orange", line: "solid", weight: 1.25, lens: ["archive"] },
    {
      mark: "shape",
      ...clickableMotifMeta(motif, src),
      path: body,
      fill: "paper",
      tint: "orange",
      line: "solid",
      weight: 1.4,
      lens: ["archive"],
    },
    { mark: "shape", path: well, fill: "gold", tint: "orange", line: "solid", weight: 0.9, lens: ["archive"] },
    { mark: "shape", path: keys.join(" "), fill: "paper", tint: "gold", line: "solid", weight: 0.95, lens: ["archive"] },
    { mark: "shape", path: spaceBar, tint: "orange", line: "solid", weight: 1.8, lens: ["archive"] },
  ];
}

// 4. Arena I — Arched Victorian Study Hearth (burning loose sheets) -> Riveted Iron Safe
function fireSafeEmblem(cx, cy) {
  // Left: Classic arched Victorian fireplace hearth with curling manuscript sheets inside the flames
  const fx = cx - 48;
  const mantelTop = rectPath(fx - 31, cy - 27, 62, 5);
  const mantelFrame = `M${r1(fx - 26)} ${r1(cy - 22)} H${r1(fx + 26)} V${r1(cy + 20)} H${r1(fx - 26)} Z`;
  const firebox = `M${r1(fx - 18)} ${r1(cy + 20)} V${r1(cy - 2)} Q${r1(fx - 18)} ${r1(cy - 15)} ${r1(fx)} ${r1(cy - 15)} Q${r1(fx + 18)} ${r1(cy - 15)} ${r1(fx + 18)} ${r1(cy - 2)} V${r1(cy + 20)} Z`;
  const hearthPlinth = rectPath(fx - 30, cy + 20, 60, 4.5);
  // Crisp clean flame (no overlapping loose paper tangling the outline!)
  const flameOuter = [
    `M${r1(fx - 11)} ${r1(cy + 16)}`,
    `Q${r1(fx - 14)} ${r1(cy + 3)} ${r1(fx - 5)} ${r1(cy - 2)}`,
    `Q${r1(fx - 7)} ${r1(cy - 9)} ${r1(fx)} ${r1(cy - 13)}`,
    `Q${r1(fx + 6)} ${r1(cy - 6)} ${r1(fx + 4)} ${r1(cy + 1)}`,
    `Q${r1(fx + 11)} ${r1(cy - 2)} ${r1(fx + 11)} ${r1(cy + 16)}Z`,
  ].join(" ");
  const flameCore = [
    `M${r1(fx - 5)} ${r1(cy + 16)}`,
    `Q${r1(fx - 6)} ${r1(cy + 7)} ${r1(fx)} ${r1(cy - 2)}`,
    `Q${r1(fx + 6)} ${r1(cy + 7)} ${r1(fx + 5)} ${r1(cy + 16)}Z`,
  ].join(" ");
  // Clean rising hearth wisps above the mantel (zero floating-bracket look!)
  const wisps = [
    `M${r1(fx - 7)} ${r1(cy - 30)} Q${r1(fx - 10)} ${r1(cy - 35)} ${r1(fx - 6)} ${r1(cy - 39)}`,
    `M${r1(fx + 2)} ${r1(cy - 30)} Q${r1(fx + 6)} ${r1(cy - 35)} ${r1(fx + 2)} ${r1(cy - 40)}`,
    `M${r1(fx + 10)} ${r1(cy - 29)} Q${r1(fx + 13)} ${r1(cy - 34)} ${r1(fx + 9)} ${r1(cy - 37)}`,
  ].join(" ");
  const grate = `M${r1(fx - 14)} ${r1(cy + 17)} H${r1(fx + 14)}`;

  // Arrow pointing right to the surviving iron safe
  const arrow = `M${r1(cx - 11)} ${r1(cy)} H${r1(cx + 11)} M${r1(cx + 6)} ${r1(cy - 5)} L${r1(cx + 11)} ${r1(cy)} L${r1(cx + 6)} ${r1(cy + 5)}`;

  // Right: Recessed riveted iron Harker safe with spoked brass vault wheel & keyhole
  const sx = cx + 48;
  const safeBody = rectPath(sx - 24, cy - 23, 48, 43);
  const safeDoor = rectPath(sx - 18, cy - 17, 36, 31);
  const safeInner = rectPath(sx - 14.5, cy - 13.5, 29, 24);
  const safeFeet = `${rectPath(sx - 21, cy + 20, 7, 4.5)} ${rectPath(sx + 14, cy + 20, 7, 4.5)}`;
  const hinges = `${rectPath(sx - 20.2, cy - 12, 3.2, 7)} ${rectPath(sx - 20.2, cy + 2.5, 3.2, 7)}`;
  const wheelRing = circlePath(sx + 1.5, cy - 4.0, 6.2);
  const wheelHub = circlePath(sx + 1.5, cy - 4.0, 1.9);
  const wheelSpokes = [0, 90, 210, 330].map((deg) => {
    const p = polar(sx + 1.5, cy - 4.0, 6.2, deg);
    return `M${r1(sx + 1.5)} ${r1(cy - 4.0)} L${p[0]} ${p[1]}`;
  }).join(" ");
  const keyPlate = rectPath(sx - 10.5, cy + 3.5, 22, 4.8);
  const keyHole = `M${r1(sx + 1.5)} ${r1(cy + 4.9)} V${r1(cy + 7.2)}`;
  const bolts = [
    `M${r1(sx + 14.5)} ${r1(cy - 9)} H${r1(sx + 17.8)}`,
    `M${r1(sx + 14.5)} ${r1(cy + 6)} H${r1(sx + 17.8)}`,
  ].join(" ");
  const rivets = [
    circlePath(sx - 21, cy - 20, 0.9),
    circlePath(sx + 21, cy - 20, 0.9),
    circlePath(sx - 21, cy + 17, 0.9),
    circlePath(sx + 21, cy + 17, 0.9),
  ].join(" ");
  return [
    { mark: "shape", path: wisps, tint: "orange", line: "dotted", weight: 1.0, lens: ["archive"] },
    { mark: "shape", path: mantelFrame, fill: "paper", tint: "orange", line: "solid", weight: 1.2, lens: ["archive"] },
    { mark: "shape", path: mantelTop, fill: "gold", tint: "orange", line: "solid", weight: 1.15, lens: ["archive"] },
    { mark: "shape", path: firebox, fill: "paper", tint: "red", line: "solid", weight: 1.15, lens: ["archive"] },
    { mark: "shape", path: flameOuter, fill: "red", tint: "red", line: "solid", weight: 1.15, lens: ["archive"] },
    { mark: "shape", path: flameCore, fill: "gold", tint: "orange", line: "solid", weight: 0.9, lens: ["archive"] },
    { mark: "shape", path: grate, tint: "orange", line: "solid", weight: 1.8, lens: ["archive"] },
    { mark: "shape", path: hearthPlinth, fill: "gold", tint: "orange", line: "solid", weight: 1.1, lens: ["archive"] },
    { mark: "shape", path: arrow, tint: "red", line: "solid", weight: 1.35, lens: ["archive"] },
    { mark: "shape", path: safeFeet, fill: "orange", tint: "orange", line: "solid", weight: 0.95, lens: ["archive"] },
    { mark: "shape", path: safeBody, fill: "teal", tint: "teal", line: "solid", weight: 1.45, lens: ["archive"] },
    { mark: "shape", path: safeDoor, fill: "paper", tint: "teal", line: "solid", weight: 1.15, lens: ["archive"] },
    { mark: "shape", path: safeInner, tint: "teal", line: "solid", weight: 0.75, lens: ["archive"] },
    { mark: "shape", path: bolts, tint: "orange", line: "solid", weight: 1.5, lens: ["archive"] },
    { mark: "shape", path: hinges, fill: "gold", tint: "orange", line: "solid", weight: 1.0, lens: ["archive"] },
    { mark: "shape", path: wheelRing, fill: "gold", tint: "orange", line: "solid", weight: 1.15, lens: ["archive"] },
    { mark: "shape", path: wheelSpokes, tint: "orange", line: "solid", weight: 1.0, lens: ["archive"] },
    { mark: "shape", path: wheelHub, fill: "paper", tint: "orange", line: "solid", weight: 0.9, lens: ["archive"] },
    { mark: "shape", path: keyPlate, fill: "gold", tint: "orange", line: "solid", weight: 0.85, lens: ["archive"] },
    { mark: "shape", path: keyHole, tint: "orange", line: "solid", weight: 1.25, lens: ["archive"] },
    { mark: "shape", path: rivets, fill: "gold", tint: "orange", line: "none", lens: ["archive"] },
  ];
}

// 5. Arena II — Isometric Rope-Handled Wooden Earth Box (all strokes explicit hues — ZERO `tint: "ink"`)
function earthBoxCrateEmblem(cx, cy, s, motif, src, fillTint = "gold", labelText = "", labelOffset = 4) {
  const w = 24 * s;
  const d = 10 * s;
  const h = 13.5 * s;
  const xR = cx + w - d * 0.8;
  const top = `M${r1(cx - w)} ${r1(cy - h * 0.4)} L${r1(cx - w + d)} ${r1(cy - h)} H${r1(cx + w + d * 0.2)} L${r1(xR)} ${r1(cy - h * 0.4)} Z`;
  const front = `M${r1(cx - w)} ${r1(cy - h * 0.4)} H${r1(xR)} V${r1(cy + h)} H${r1(cx - w)} Z`;
  const side = `M${r1(xR)} ${r1(cy - h * 0.4)} L${r1(cx + w + d * 0.2)} ${r1(cy - h)} V${r1(cy + h * 0.4)} L${r1(xR)} ${r1(cy + h)} Z`;
  const planks = [
    `M${r1(cx - w)} ${r1(cy + h * 0.08)} H${r1(xR)}`,
    `M${r1(cx - w)} ${r1(cy + h * 0.54)} H${r1(xR)}`,
    `M${r1(xR)} ${r1(cy + h * 0.08)} L${r1(cx + w + d * 0.2)} ${r1(cy - h * 0.52)}`,
    `M${r1(xR)} ${r1(cy + h * 0.54)} L${r1(cx + w + d * 0.2)} ${r1(cy - h * 0.06)}`,
  ].join(" ");
  const straps = [
    `M${r1(cx - w + 4 * s)} ${r1(cy - h * 0.4)} V${r1(cy + h)}`,
    `M${r1(xR - 4 * s)} ${r1(cy - h * 0.4)} V${r1(cy + h)}`,
  ].join(" ");
  const ropeHandles = [
    `M${r1(cx - w)} ${r1(cy + h * 0.12)} Q${r1(cx - w - 5.5 * s)} ${r1(cy + h * 0.32)} ${r1(cx - w)} ${r1(cy + h * 0.52)}`,
  ].join(" ");
  const marks = [
    { mark: "shape", path: side, fill: "orange", tint: "orange", line: "solid", weight: 1.2, lens: ["boxes"] },
    { mark: "shape", path: top, fill: "paper", tint: "orange", line: "solid", weight: 1.2, lens: ["boxes"] },
    {
      mark: "shape",
      ...clickableMotifMeta(motif, src),
      path: front,
      fill: fillTint,
      tint: "orange",
      line: "solid",
      weight: 1.4,
      lens: ["boxes"],
    },
    { mark: "shape", path: planks, tint: "orange", line: "solid", weight: 0.9, lens: ["boxes"] },
    { mark: "shape", path: straps, tint: "red", line: "solid", weight: 1.15, lens: ["boxes"] },
    { mark: "shape", path: ropeHandles, tint: "gold", line: "solid", weight: 1.5, lens: ["boxes"] },
  ];
  if (labelText) {
    marks.push({
      mark: "text",
      at: [r1(cx + w + d * 0.2 + labelOffset), r1(cy + h * 0.45)],
      text: labelText,
      style: "heading",
      anchor: "start",
      tint: "teal",
      size: 11,
      lens: ["boxes"],
    });
  }
  return marks;
}

// 6. Arena II — Demeter Schooner Hull, Masts, Sails & Storm Waves
function demeterShipEmblem(cx, cy) {
  const waves = `M${r1(cx - 42)} ${r1(cy + 14)} Q${r1(cx - 28)} ${r1(cy + 9)} ${r1(cx - 14)} ${r1(cy + 14)} Q${r1(cx)} ${r1(cy + 19)} ${r1(cx + 14)} ${r1(cy + 14)} Q${r1(cx + 28)} ${r1(cy + 9)} ${r1(cx + 42)} ${r1(cy + 14)}`;
  const hull = `M${r1(cx - 26)} ${r1(cy + 3)} H${r1(cx + 22)} L${r1(cx + 32)} ${r1(cy - 3)} L${r1(cx + 18)} ${r1(cy + 13)} H${r1(cx - 22)} Z`;
  const masts = `M${r1(cx - 8)} ${r1(cy + 3)} V${r1(cy - 22)} M${r1(cx + 8)} ${r1(cy + 3)} V${r1(cy - 18)}`;
  const sails = [
    `M${r1(cx - 8)} ${r1(cy - 20)} Q${r1(cx + 2)} ${r1(cy - 13)} ${r1(cx - 8)} ${r1(cy - 2)} L${r1(cx - 18)} ${r1(cy - 4)} Q${r1(cx - 12)} ${r1(cy - 13)} ${r1(cx - 8)} ${r1(cy - 20)}Z`,
    `M${r1(cx + 8)} ${r1(cy - 16)} Q${r1(cx + 18)} ${r1(cy - 10)} ${r1(cx + 8)} ${r1(cy - 1)} L${r1(cx + 1)} ${r1(cy - 3)} Q${r1(cx + 5)} ${r1(cy - 10)} ${r1(cx + 8)} ${r1(cy - 16)}Z`,
    `M${r1(cx + 8)} ${r1(cy - 16)} L${r1(cx + 30)} ${r1(cy - 3)} L${r1(cx + 16)} ${r1(cy - 1)} Z`,
  ].join(" ");
  return [
    { mark: "shape", path: sails, fill: "paper", tint: "teal", line: "solid", weight: 1.15, lens: ["boxes"] },
    { mark: "shape", path: masts, tint: "orange", line: "solid", weight: 1.35, lens: ["boxes"] },
    { mark: "shape", path: hull, fill: "teal", tint: "orange", line: "solid", weight: 1.35, lens: ["boxes"] },
    { mark: "shape", path: waves, tint: "blue", line: "solid", weight: 1.25, lens: ["boxes"] },
  ];
}

// 7. Arena II — King's Cross Steam Locomotive & Arched Iron Train-Shed Frame
function locomotiveEmblem(cx, cy) {
  const rail = `M${r1(cx - 46)} ${r1(cy + 14)} H${r1(cx + 46)}`;
  const ties = `M${r1(cx - 40)} ${r1(cy + 14)} V${r1(cy + 17)} M${r1(cx - 24)} ${r1(cy + 14)} V${r1(cy + 17)} M${r1(cx - 8)} ${r1(cy + 14)} V${r1(cy + 17)} M${r1(cx + 8)} ${r1(cy + 14)} V${r1(cy + 17)} M${r1(cx + 24)} ${r1(cy + 14)} V${r1(cy + 17)} M${r1(cx + 40)} ${r1(cy + 14)} V${r1(cy + 17)}`;
  // Victorian arched glass train-shed curve behind locomotive
  const shed = `M${r1(cx - 44)} ${r1(cy + 14)} V${r1(cy - 4)} Q${r1(cx - 44)} ${r1(cy - 20)} ${r1(cx - 20)} ${r1(cy - 20)} H${r1(cx + 20)} Q${r1(cx + 44)} ${r1(cy - 20)} ${r1(cx + 44)} ${r1(cy - 4)} V${r1(cy + 14)}`;
  // Freight tender car (left)
  const tender = rectPath(cx - 32, cy - 2, 22, 11);
  // Steam locomotive boiler, cab, funnel & cowcatcher (right)
  const cab = rectPath(cx - 7, cy - 11, 14, 20);
  const boiler = rectPath(cx + 7, cy - 6, 22, 15);
  const funnel = `M${r1(cx + 21)} ${r1(cy - 6)} V${r1(cy - 15)} H${r1(cx + 27)} V${r1(cy - 6)}`;
  const catcher = `M${r1(cx + 29)} ${r1(cy + 9)} L${r1(cx + 35)} ${r1(cy + 13)} H${r1(cx + 29)} Z`;
  const steam = [
    circlePath(cx + 18, cy - 19, 3.0),
    circlePath(cx + 11, cy - 22, 3.8),
    circlePath(cx + 2, cy - 24, 3.2),
  ].join(" ");
  const wheels = [
    circlePath(cx - 26, cy + 10.5, 3.2),
    circlePath(cx - 15, cy + 10.5, 3.2),
    circlePath(cx, cy + 10.5, 3.6),
    circlePath(cx + 13, cy + 10.5, 3.6),
    circlePath(cx + 24, cy + 10.5, 2.8),
  ].join(" ");
  const couplers = `M${r1(cx - 10)} ${r1(cy + 6)} H${r1(cx - 7)}`;
  return [
    { mark: "shape", path: shed, tint: "teal", line: "dotted", weight: 1.0, lens: ["boxes"] },
    { mark: "shape", path: steam, fill: "paper", tint: "teal", line: "solid", weight: 0.9, lens: ["boxes"] },
    { mark: "shape", path: tender, fill: "gold", tint: "orange", line: "solid", weight: 1.15, lens: ["boxes"] },
    { mark: "shape", path: couplers, tint: "orange", line: "solid", weight: 1.6, lens: ["boxes"] },
    { mark: "shape", path: cab, fill: "teal", tint: "orange", line: "solid", weight: 1.25, lens: ["boxes"] },
    { mark: "shape", path: boiler, fill: "teal", tint: "orange", line: "solid", weight: 1.25, lens: ["boxes"] },
    { mark: "shape", path: funnel, fill: "orange", tint: "orange", line: "solid", weight: 1.15, lens: ["boxes"] },
    { mark: "shape", path: catcher, fill: "gold", tint: "orange", line: "solid", weight: 1.0, lens: ["boxes"] },
    { mark: "shape", path: wheels, fill: "paper", tint: "orange", line: "solid", weight: 1.35, lens: ["boxes"] },
    { mark: "shape", path: rail, tint: "orange", line: "solid", weight: 1.4, lens: ["boxes"] },
    { mark: "shape", path: ties, tint: "orange", line: "solid", weight: 1.1, lens: ["boxes"] },
  ];
}

// 8. Arena II — Czarina Catherine Steamer Micro-Emblem (fills space under Czarina card, clears sl-cross-2!)
function riverSteamerEmblem(cx, cy) {
  const hull = `M${r1(cx - 32)} ${r1(cy + 2)} H${r1(cx + 26)} L${r1(cx + 36)} ${r1(cy - 3)} L${r1(cx + 22)} ${r1(cy + 11)} H${r1(cx - 28)} Z`;
  const cabin = rectPath(cx - 18, cy - 6, 26, 8);
  const stack = `M${r1(cx - 6)} ${r1(cy - 6)} V${r1(cy - 18)} H${r1(cx + 3)} V${r1(cy - 6)}`;
  const smoke = `M${r1(cx - 3)} ${r1(cy - 21)} Q${r1(cx - 14)} ${r1(cy - 25)} ${r1(cx - 24)} ${r1(cy - 22)}`;
  const wake = `M${r1(cx - 42)} ${r1(cy + 12)} Q${r1(cx - 24)} ${r1(cy + 8)} ${r1(cx - 6)} ${r1(cy + 12)} Q${r1(cx + 12)} ${r1(cy + 16)} ${r1(cx + 34)} ${r1(cy + 12)}`;
  return [
    { mark: "shape", path: smoke, tint: "orange", line: "dotted", weight: 1.15, lens: ["boxes"] },
    { mark: "shape", path: stack, fill: "red", tint: "orange", line: "solid", weight: 1.15, lens: ["boxes"] },
    { mark: "shape", path: cabin, fill: "paper", tint: "orange", line: "solid", weight: 1.1, lens: ["boxes"] },
    { mark: "shape", path: hull, fill: "orange", tint: "orange", line: "solid", weight: 1.25, lens: ["boxes"] },
    { mark: "shape", path: wake, tint: "blue", line: "solid", weight: 1.15, lens: ["boxes"] },
  ];
}

// 9. Arena II — Borgo Pass Climax: Setting Sun, Carpathian Ridge, Clean Box #50 & Crossed Kukri + Bowie
function borgoClimaxEmblem(cx, cy, motif, src) {
  // Compact scale engineered strictly for x: cx-78..cx+78, y: cy-38..cy+38
  const sunHalf = closedArcDome(cx, cy - 10, 23, 23, 180, 360, 14);
  const sunRays = [
    `M${r1(cx)} ${r1(cy - 39)} V${r1(cy - 34)}`,
    `M${r1(cx - 22)} ${r1(cy - 29)} L${r1(cx - 18)} ${r1(cy - 25)}`,
    `M${r1(cx + 22)} ${r1(cy - 29)} L${r1(cx + 18)} ${r1(cy - 25)}`,
  ].join(" ");
  const ridge = `M${r1(cx - 72)} ${r1(cy + 34)} L${r1(cx - 42)} ${r1(cy - 2)} L${r1(cx - 18)} ${r1(cy + 14)} L${r1(cx + 4)} ${r1(cy - 12)} L${r1(cx + 34)} ${r1(cy + 10)} L${r1(cx + 58)} ${r1(cy - 4)} L${r1(cx + 76)} ${r1(cy + 34)} Z`;
  // Broad-bellied American Bowie knife (cleanly separated above ridge)
  const bowieBlade = `M${r1(cx - 32)} ${r1(cy + 2)} L${r1(cx + 18)} ${r1(cy - 32)} L${r1(cx + 32)} ${r1(cy - 33)} L${r1(cx + 24)} ${r1(cy - 21)} L${r1(cx - 25)} ${r1(cy + 8)} Z`;
  const bowieFuller = `M${r1(cx - 22)} ${r1(cy + 1)} L${r1(cx + 20)} ${r1(cy - 26)}`;
  const bowieHilt = `M${r1(cx - 36)} ${r1(cy - 3)} L${r1(cx - 22)} ${r1(cy + 12)} M${r1(cx - 29)} ${r1(cy + 4)} L${r1(cx - 44)} ${r1(cy + 14)}`;
  // Curved Nepalese Kukri blade (diagonal left-top to right-bottom)
  const kukriBlade = [
    `M${r1(cx - 28)} ${r1(cy - 32)}`,
    `Q${r1(cx - 8)} ${r1(cy - 30)} ${r1(cx + 6)} ${r1(cy - 15)}`,
    `Q${r1(cx + 19)} ${r1(cy - 4)} ${r1(cx + 34)} ${r1(cy + 1)}`,
    `L${r1(cx + 29)} ${r1(cy + 7)}`,
    `Q${r1(cx + 12)} ${r1(cy + 4)} ${r1(cx - 2)} ${r1(cy - 10)}`,
    `Q${r1(cx - 14)} ${r1(cy - 21)} ${r1(cx - 28)} ${r1(cy - 32)}Z`,
  ].join(" ");
  const kukriFuller = `M${r1(cx - 18)} ${r1(cy - 26)} Q${r1(cx + 2)} ${r1(cy - 14)} ${r1(cx + 26)} ${r1(cy + 2)}`;
  const kukriHilt = `M${r1(cx + 31)} ${r1(cy + 4)} L${r1(cx + 46)} ${r1(cy + 13)} L${r1(cx + 42)} ${r1(cy + 18)} L${r1(cx + 27)} ${r1(cy + 9)} Z`;

  return [
    { mark: "shape", path: sunRays, tint: "orange", line: "solid", weight: 1.0, lens: ["boxes"] },
    { mark: "shape", path: sunHalf, fill: "orange", tint: "red", line: "solid", weight: 1.15, lens: ["boxes"] },
    { mark: "shape", path: ridge, fill: "teal", tint: "teal", line: "solid", weight: 1.2, lens: ["boxes"] },
    // Miniature clean Box #50 resting flat at center base of the mountain pass (no stray tab!)
    ...earthBoxCrateEmblem(cx + 1, cy + 25, 0.72, null, src, "red"),
    { mark: "shape", path: bowieBlade, fill: "paper", tint: "orange", line: "solid", weight: 1.35, lens: ["boxes"] },
    { mark: "shape", path: bowieFuller, tint: "orange", line: "solid", weight: 0.75, lens: ["boxes"] },
    { mark: "shape", path: bowieHilt, tint: "gold", line: "solid", weight: 2.2, lens: ["boxes"] },
    {
      mark: "shape",
      ...clickableMotifMeta(motif, src),
      path: kukriBlade,
      fill: "paper",
      tint: "red",
      line: "solid",
      weight: 1.4,
      lens: ["boxes"],
    },
    { mark: "shape", path: kukriFuller, tint: "red", line: "solid", weight: 0.75, lens: ["boxes"] },
    { mark: "shape", path: kukriHilt, fill: "gold", tint: "orange", line: "solid", weight: 1.15, lens: ["boxes"] },
  ];
}

// 10. Arena III — Victorian Glass Transfusion Vial (stepped fill levels & Roman numerals I–IV!)
function transfusionVialEmblem(cx, cy, indexNum, motif, src) {
  const romans = ["I", "II", "III", "IV"];
  const glass = [
    `M${r1(cx - 4.2)} ${r1(cy - 13.5)} H${r1(cx + 4.2)} V${r1(cy - 8.5)}`,
    `L${r1(cx + 7.8)} ${r1(cy - 4.5)} V${r1(cy + 11)}`,
    `Q${r1(cx + 7.8)} ${r1(cy + 15.5)} ${r1(cx)} ${r1(cy + 15.5)}`,
    `Q${r1(cx - 7.8)} ${r1(cy + 15.5)} ${r1(cx - 7.8)} ${r1(cy + 11)}`,
    `V${r1(cy - 4.5)} L${r1(cx - 4.2)} ${r1(cy - 8.5)}Z`,
  ].join(" ");
  // Clearly stepped descending meniscus across the 4 desperate transfusions
  const fluidTop = cy - 4.2 + (indexNum - 1) * 3.1;
  const fluid = [
    `M${r1(cx - 6.3)} ${r1(fluidTop)}`,
    `Q${r1(cx)} ${r1(fluidTop - 1.6)} ${r1(cx + 6.3)} ${r1(fluidTop)}`,
    `V${r1(cy + 10.5)}`,
    `Q${r1(cx + 6.3)} ${r1(cy + 14.2)} ${r1(cx)} ${r1(cy + 14.2)}`,
    `Q${r1(cx - 6.3)} ${r1(cy + 14.2)} ${r1(cx - 6.3)} ${r1(cy + 10.5)}Z`,
  ].join(" ");
  const hatchLines = [];
  for (let y = fluidTop + 2.3; y <= cy + 12.6; y += 2.7) {
    hatchLines.push(`M${r1(cx - 5.2)} ${r1(y)} H${r1(cx + 5.2)}`);
  }
  const ticks = `M${r1(cx + 2.2)} ${r1(cy - 5.5)} H${r1(cx + 6.5)} M${r1(cx + 3.0)} ${r1(cy - 2.0)} H${r1(cx + 6.5)} M${r1(cx + 3.0)} ${r1(cy + 1.5)} H${r1(cx + 6.5)}`;
  const cap = rectPath(cx - 5.5, cy - 17, 11, 3.5);
  // Subtle variation in cannula tube curve so the 4 vials read hand-drawn
  const tubeReach = 10 + indexNum * 0.9;
  const tube = `M${r1(cx)} ${r1(cy - 17)} Q${r1(cx + 5 + indexNum)} ${r1(cy - 20.5 + (indexNum % 2) * 1.4)} ${r1(cx + tubeReach)} ${r1(cy - 15 + (indexNum - 2) * 0.7)}`;
  return [
    { mark: "text", at: [r1(cx - 12), r1(cy + 4)], text: romans[indexNum - 1] || String(indexNum), style: "caption", anchor: "end", tint: "red", size: 11, lens: ["blood"] },
    { mark: "shape", path: tube, tint: "orange", line: "solid", weight: 1.1, lens: ["blood"] },
    { mark: "shape", path: cap, fill: "gold", tint: "orange", line: "solid", weight: 1.0, lens: ["blood"] },
    {
      mark: "shape",
      ...clickableMotifMeta(motif, src),
      path: glass,
      fill: "paper",
      tint: "orange",
      line: "solid",
      weight: 1.35,
      lens: ["blood"],
    },
    { mark: "shape", path: fluid, fill: "red", tint: "red", line: "solid", weight: 1.0, lens: ["blood"] },
    { mark: "shape", path: hatchLines.join(" "), tint: "red", line: "solid", weight: 0.9, lens: ["blood"] },
    { mark: "shape", path: ticks, tint: "orange", line: "solid", weight: 0.85, lens: ["blood"] },
  ];
}

// 11. Arena III — Kingstead Gothic Tomb Vault, Upright Crucifix, Pointed Ash Stake & Mallet
function kingsteadVaultEmblem(cx, cy) {
  const facade = rectPath(cx - 32, cy - 8, 64, 29);
  const pediment = `M${r1(cx - 38)} ${r1(cy - 8)} L${r1(cx)} ${r1(cy - 25)} L${r1(cx + 38)} ${r1(cy - 8)} Z`;
  const roofCross = `M${r1(cx)} ${r1(cy - 25)} V${r1(cy - 34)} M${r1(cx - 4.5)} ${r1(cy - 29.8)} H${r1(cx + 4.5)}`;
  const doorArch = `M${r1(cx - 13)} ${r1(cy + 21)} V${r1(cy + 2)} Q${r1(cx - 13)} ${r1(cy - 6)} ${r1(cx)} ${r1(cy - 6)} Q${r1(cx + 13)} ${r1(cy - 6)} ${r1(cx + 13)} ${r1(cy + 2)} V${r1(cy + 21)} Z`;
  const bricks = `M${r1(cx - 32)} ${r1(cy + 2)} H${r1(cx - 13)} M${r1(cx + 13)} ${r1(cy + 2)} H${r1(cx + 32)} M${r1(cx - 32)} ${r1(cy + 11)} H${r1(cx - 13)} M${r1(cx + 13)} ${r1(cy + 11)} H${r1(cx + 32)}`;
  const plinth = rectPath(cx - 38, cy + 21, 76, 4.5);
  // Crisp tapered upright pointed ash stake (clearly sharpened point, NOT a flat plank!)
  const stake = `M${r1(cx - 3.6)} ${r1(cy - 3)} H${r1(cx + 3.6)} L${r1(cx + 2.2)} ${r1(cy + 10)} L${r1(cx)} ${r1(cy + 19)} L${r1(cx - 2.2)} ${r1(cy + 10)} Z`;
  const stakeFacet = `M${r1(cx)} ${r1(cy - 3)} V${r1(cy + 18.5)}`;
  const stakeBevel = `M${r1(cx - 3.6)} ${r1(cy - 3)} L${r1(cx - 1.5)} ${r1(cy - 5.2)} H${r1(cx + 1.5)} L${r1(cx + 3.6)} ${r1(cy - 3)}`;
  // Small wooden mallet poised beside the stake head
  const malletHead = rectPath(cx + 7.5, cy - 3.5, 11.5, 6.2);
  const malletHandle = `M${r1(cx + 13.2)} ${r1(cy + 2.7)} V${r1(cy + 17.5)}`;
  const garlic = `${circlePath(cx - 23, cy + 16, 2.5)} ${circlePath(cx + 23, cy + 16, 2.5)}`;
  return [
    { mark: "shape", path: roofCross, tint: "gold", line: "solid", weight: 1.5, lens: ["blood"] },
    { mark: "shape", path: facade, fill: "paper", tint: "orange", line: "solid", weight: 1.3, lens: ["blood"] },
    { mark: "shape", path: pediment, fill: "gold", tint: "orange", line: "solid", weight: 1.3, lens: ["blood"] },
    { mark: "shape", path: bricks, tint: "orange", line: "solid", weight: 0.75, lens: ["blood"] },
    { mark: "shape", path: doorArch, fill: "rose", tint: "red", line: "solid", weight: 1.15, lens: ["blood"] },
    { mark: "shape", path: stake, fill: "gold", tint: "red", line: "solid", weight: 1.25, lens: ["blood"] },
    { mark: "shape", path: stakeBevel, fill: "paper", tint: "orange", line: "solid", weight: 0.9, lens: ["blood"] },
    { mark: "shape", path: stakeFacet, tint: "orange", line: "solid", weight: 0.75, lens: ["blood"] },
    { mark: "shape", path: malletHandle, tint: "orange", line: "solid", weight: 1.8, lens: ["blood"] },
    { mark: "shape", path: malletHead, fill: "gold", tint: "orange", line: "solid", weight: 1.15, lens: ["blood"] },
    { mark: "shape", path: garlic, fill: "paper", tint: "gold", line: "solid", weight: 0.95, lens: ["blood"] },
    { mark: "shape", path: plinth, fill: "gold", tint: "orange", line: "solid", weight: 1.2, lens: ["blood"] },
  ];
}

// 12. Arena III — Sacred Host Wafer & Radiating Cross Medallion
function sacredWaferEmblem(cx, cy, motif, src) {
  const rays = [];
  for (let i = 0; i < 16; i++) {
    const a = i * 22.5;
    const p0 = polar(cx, cy, 22, a);
    const p1 = polar(cx, cy, i % 2 === 0 ? 30 : 26, a);
    rays.push(`M${p0[0]} ${p0[1]} L${p1[0]} ${p1[1]}`);
  }
  const outerRing = circlePath(cx, cy, 19.5);
  const innerRing = circlePath(cx, cy, 15);
  const cross = [
    `M${r1(cx - 2.4)} ${r1(cy - 10.5)} H${r1(cx + 2.4)} V${r1(cy - 2.4)} H${r1(cx + 10.5)} V${r1(cy + 2.4)}`,
    `H${r1(cx + 2.4)} V${r1(cy + 10.5)} H${r1(cx - 2.4)} V${r1(cy + 2.4)} H${r1(cx - 10.5)} V${r1(cy - 2.4)} H${r1(cx - 2.4)} Z`,
  ].join(" ");
  return [
    { mark: "shape", path: rays.join(" "), tint: "gold", line: "solid", weight: 1.0, lens: ["blood"] },
    {
      mark: "shape",
      ...clickableMotifMeta(motif, src),
      path: outerRing,
      fill: "paper",
      tint: "gold",
      line: "solid",
      weight: 1.5,
      lens: ["blood"],
    },
    { mark: "shape", path: innerRing, tint: "red", line: "dotted", weight: 1.0, lens: ["blood"] },
    { mark: "shape", path: cross, fill: "red", tint: "gold", line: "solid", weight: 1.05, lens: ["blood"] },
  ];
}

// 13. Arena III — Asymmetric Sunrise/Sunset Psychic Wave (Dracula <-> Mina, ZERO `tint: "ink"`)
function psychicWaveEmblem(cx, cy) {
  const horizon = `M${r1(cx - 72)} ${r1(cy + 9)} H${r1(cx + 72)}`;
  const sunX = cx - 44;
  const sunArc = closedArcDome(sunX, cy + 9, 15, 15, 180, 360, 14);
  const sunRays = [
    `M${r1(sunX)} ${r1(cy - 11)} V${r1(cy - 17)}`,
    `M${r1(sunX - 12)} ${r1(cy - 6)} L${r1(sunX - 17)} ${r1(cy - 11)}`,
    `M${r1(sunX + 12)} ${r1(cy - 6)} L${r1(sunX + 17)} ${r1(cy - 11)}`,
    `M${r1(sunX - 18)} ${r1(cy + 3)} L${r1(sunX - 24)} ${r1(cy + 1)}`,
    `M${r1(sunX + 18)} ${r1(cy + 3)} L${r1(sunX + 24)} ${r1(cy + 1)}`,
  ].join(" ");
  const moonX = cx + 43;
  const moon = [
    `M${r1(moonX + 4)} ${r1(cy - 18)}`,
    `C${r1(moonX - 10)} ${r1(cy - 16)} ${r1(moonX - 10)} ${r1(cy + 3)} ${r1(moonX + 4)} ${r1(cy + 5)}`,
    `C${r1(moonX - 3)} ${r1(cy)} ${r1(moonX - 3)} ${r1(cy - 13)} ${r1(moonX + 4)} ${r1(cy - 18)}Z`,
  ].join(" ");
  const waveOut = `M${r1(cx - 26)} ${r1(cy + 9)} Q${r1(cx - 12)} ${r1(cy - 12)} ${r1(cx)} ${r1(cy + 5)} Q${r1(cx + 12)} ${r1(cy + 20)} ${r1(cx + 26)} ${r1(cy - 1)}`;
  const waveBack = `M${r1(cx + 26)} ${r1(cy + 14)} Q${r1(cx + 6)} ${r1(cy + 24)} ${r1(cx - 10)} ${r1(cy + 15)} Q${r1(cx - 22)} ${r1(cy + 10)} ${r1(cx - 32)} ${r1(cy + 18)}`;
  const pulseDots = `${circlePath(cx - 12, cy - 2, 2.0)} ${circlePath(cx + 12, cy + 12, 1.9)}`;
  return [
    { mark: "shape", path: sunRays, tint: "orange", line: "solid", weight: 1.05, lens: ["blood"] },
    { mark: "shape", path: sunArc, fill: "orange", tint: "red", line: "solid", weight: 1.3, lens: ["blood"] },
    { mark: "shape", path: moon, fill: "violet", tint: "violet", line: "solid", weight: 1.35, lens: ["blood"] },
    { mark: "shape", path: horizon, tint: "orange", line: "solid", weight: 1.2, lens: ["blood"] },
    { mark: "shape", path: waveOut, tint: "violet", line: "solid", weight: 1.6, lens: ["blood"] },
    { mark: "shape", path: waveBack, tint: "red", line: "dashed", weight: 1.3, lens: ["blood"] },
    { mark: "shape", path: pulseDots, fill: "violet", tint: "red", line: "solid", weight: 0.75, lens: ["blood"] },
  ];
}

// =============================================================================
// BESPOKE PROPORTIONAL 50-BOX CARGO TALLY BAR (29 + 8 + 6 + 6 + 1 = 50!)
// =============================================================================

function cargoTallyBarMarks() {
  const x0 = 44;
  const y0 = 578;
  const h = 28;
  const boxW = 10.4; // 50 boxes * 10.4 = 520px (x: 44..564)
  const segments = [
    { n: 29, tint: "blue",   label: "Carfax 29" },
    { n: 8,  tint: "blue",   label: "Pic. 8" },
    { n: 6,  tint: "blue",   label: "M.E. 6" },
    { n: 6,  tint: "blue",   label: "Berm. 6" },
    { n: 1,  tint: "orange", label: "#50" },
  ];
  const marks = [
    {
      mark: "text",
      at: [r1(x0 + 260), y0 - 7],
      text: "50-BOX TALLY · 29 + 8 + 6 + 6 = 49 CLEANSED + 1 ESCAPED",
      style: "heading",
      anchor: "middle",
      tint: "teal",
      size: 11,
      lens: ["boxes"],
    },
    // Outer double ledger cradle
    {
      mark: "shape",
      path: rectPath(x0 - 1, y0 - 1, 50 * boxW + 2, h + 2),
      fill: "paper",
      tint: "teal",
      line: "solid",
      weight: 1.25,
      lens: ["boxes"],
    },
  ];

  let cursor = x0;
  let tickPaths = [];
  for (let sIdx = 0; sIdx < segments.length; sIdx++) {
    const seg = segments[sIdx];
    const sw = seg.n * boxW;
    marks.push(...ribbonTextureMarks(cursor, y0, sw, h, seg.tint, ["boxes"]));
    // Individual crate notch marks (subtle ticks so all 50 units read visually!)
    for (let k = 1; k < seg.n; k++) {
      const tx = cursor + k * boxW;
      tickPaths.push(`M${r1(tx)} ${r1(y0)} V${r1(y0 + 7)} M${r1(tx)} ${r1(y0 + h - 7)} V${r1(y0 + h)}`);
    }
    // Bold vertical divider between London houses
    if (sIdx > 0) {
      marks.push({
        mark: "shape",
        path: `M${r1(cursor)} ${r1(y0 - 3)} V${r1(y0 + h + 4)}`,
        tint: "orange",
        line: "solid",
        weight: 1.6,
        lens: ["boxes"],
      });
    }
    // Label cleanly centered under segment (nudge #50 slightly right so Berm. 6 never crowds)
    const labelX = seg.label === "#50" ? r1(cursor + sw + 1) : r1(cursor + sw / 2);
    const labelAnchor = seg.label === "#50" ? "end" : "middle";
    marks.push({
      mark: "text",
      at: [labelX, y0 + h + 16],
      text: seg.label,
      style: "caption",
      anchor: labelAnchor,
      tint: seg.tint === "orange" ? "orange" : "blue",
      size: 11,
      lens: ["boxes"],
    });
    cursor += sw;
  }
  marks.push({
    mark: "shape",
    path: tickPaths.join(" "),
    tint: "teal",
    line: "solid",
    weight: 0.7,
    lens: ["boxes"],
  });
  // Ledger bracket uniting the proportional 50-box gauge directly to the 4 London lair cards
  marks.push(
    { mark: "rule", points: [[44, 646], [852, 646]], tint: "teal", line: "solid", weight: 1.0, lens: ["boxes"] },
    { mark: "rule", points: [[44, 639], [44, 646]], tint: "teal", line: "solid", weight: 1.0, lens: ["boxes"] },
    { mark: "rule", points: [[553.6, 639], [553.6, 646]], tint: "blue", line: "solid", weight: 1.0, lens: ["boxes"] },
    { mark: "rule", points: [[564, 639], [564, 646]], tint: "orange", line: "solid", weight: 1.0, lens: ["boxes"] },
    { mark: "rule", points: [[618, 639], [618, 646]], tint: "blue", line: "solid", weight: 1.0, lens: ["boxes"] },
    { mark: "rule", points: [[852, 639], [852, 646]], tint: "blue", line: "solid", weight: 1.0, lens: ["boxes"] },
    finial(591, 646, "teal", ["boxes"]),
  );
  return marks;
}

// =============================================================================
// BESPOKE 1:1 FAITHFUL BOARD KEY (Hues + Borders + Connectors, ZERO dropouts!)
// =============================================================================

function customBoardKeyMarks() {
  const out = [
    { mark: "text", at: [414, 44], text: "BOARD KEY · HUES, BORDERS & CONNECTORS", style: "heading", anchor: "start", tint: "gold", size: 11 },
    { mark: "rule", points: [[414, 52], [902, 52]], tint: "gold", line: "dotted", weight: 1.0 },
    finial(414, 52, "gold"),
    finial(902, 52, "gold"),
  ];

  // Hue swatches (Col 1: x=414, Col 2: x=562)
  const hueRows = [
    [414, 70,  "gold",   "Archive & paper"],
    [414, 92,  "teal",   "Earth cargo (50)"],
    [414, 114, "blue",   "Cleansed lair (49)"],
    [414, 136, "orange", "Escape / breach"],
    [562, 70,  "red",    "Blood, fire & rite"],
    [562, 92,  "violet", "Psychic trance"],
    [562, 114, "rose",   "1890 & loss seam"],
    [562, 136, "green",  "1893 date anchor"],
  ];
  for (const [x, y, tint, label] of hueRows) {
    out.push(...ribbonTextureMarks(x, y - 6, 22, 12, tint));
    out.push({ mark: "shape", path: rectPath(x, y - 6, 22, 12), tint, line: "solid", weight: 1.0 });
    out.push({ mark: "text", at: [x + 29, y + 3.5], text: label, style: "label", anchor: "start", tint: "gold", size: 11 });
  }

  // Borders (Col 3: x=716, rows 1-3)
  const borderRows = [
    [716, 70,  "solid",  "gold",   "Confirmed record"],
    [716, 92,  "dashed", "orange", "Disputed, cover, flight"],
    [716, 114, "double", "red",    "Key milestone / pivot"],
  ];
  for (const [x, y, line, tint, label] of borderRows) {
    out.push({ mark: "shape", path: rectPath(x, y - 6, 22, 12), fill: "paper", tint, line, weight: 1.25 });
    out.push({ mark: "text", at: [x + 29, y + 3.5], text: label, style: "label", anchor: "start", tint: "gold", size: 11 });
  }

  // Connectors (Row 4 spanning Col 3 + small margin; compact 2x2 under Col 3 -> Wait: 716..902 is 186px!)
  // Place 4 connector samples clearly below borders? Use 2x1 compact? No — keep 1px clean vertical rule at x=708
  // and put 4 crisp connector rows across x=716..902? Wait: we only have 4 rows vertically (70, 92, 114, 136).
  // Put border rows compactly inside Col 3 top (70, 90, 110) and connector links cleanly inside bottom strip (y=130, 149):
  // Let's keep super clean y=136 for two lines? Even better: expand masthead rule down 10px (divider at y=184)
  // so Row 5 at y=156 cleanly holds all 4 connector arrows in ONE balanced row across x=414..902!
  const connRow = [
    [414, 156, 34, "solid",  "gold",   "end",  "Sequence / flow"],
    [538, 156, 34, "dashed", "orange", "end",  "Cover, flight, raid"],
    [676, 156, 38, "dotted", "violet", "both", "Sea-hold trance"],
    [806, 156, 38, "solid",  "violet", "both", "2-way trance"],
  ];
  for (const [x, y, len, line, tint, arrow, label] of connRow) {
    out.push({
      mark: "link",
      from: [x, y],
      to: [x + len, y],
      bend: "straight",
      arrow,
      tint,
      line,
      weight: 1.35,
    });
    out.push({ mark: "text", at: [x + len + 6, y + 3.5], text: label, style: "label", anchor: "start", tint: "gold", size: 11 });
  }

  // Subtle vertical divider separating Hue key from Border key
  out.push({ mark: "rule", points: [[706, 62], [706, 128]], tint: "gold", line: "dotted", weight: 0.85 });

  return out;
}

// =============================================================================
// PURE VISUAL LAYOUT TABLES (28 clickable cards, 27 zero-crossing links!)
// =============================================================================

const CARD_STYLE = {
  // Band I — Mina's Compiled Archive (6 input slips -> clean planar bus -> brass-clasp 3-copy manifold -> fork!)
  "doc-postdated":        { box: [44,  202, 206, 46], shape: "page",     tint: "gold",   line: "dashed", weight: 1.35 },
  "doc-shorthand":        { box: [310, 202, 220, 46], shape: "page",     tint: "gold",   line: "solid",  weight: 1.35 },
  "doc-demeter-log":      { box: [44,  262, 206, 46], shape: "page",     tint: "gold",   line: "solid",  weight: 1.35 },
  "doc-seward-cylinders": { box: [310, 262, 220, 46], shape: "page",     tint: "gold",   line: "solid",  weight: 1.35 },
  "doc-press-clippings":  { box: [44,  322, 206, 46], shape: "page",     tint: "gold",   line: "solid",  weight: 1.35, accentTint: "green" },
  "doc-waybills":         { box: [310, 322, 220, 46], shape: "page",     tint: "gold",   line: "solid",  weight: 1.35, accentTint: "teal" },
  "doc-mina-manifold":    { box: [586, 256, 214, 62], shape: "manifold", tint: "gold",   line: "double", weight: 1.5 },
  "doc-vanhelsing-memo":  { box: [848, 202, 234, 48], shape: "page",     tint: "gold",   line: "solid",  weight: 1.35 },
  "doc-closing-note":     { box: [1124, 202, 222, 48], shape: "page",    tint: "rose",   line: "dashed", weight: 1.45 },
  "doc-fire-ch21":        { box: [848, 306, 234, 48], shape: "box",      tint: "red",    line: "solid",  weight: 1.55 },

  // Band II — Fifty Earth Boxes (3 transport steps + 50-box ledger bar + 4 lairs DESCENDING + #50 -> Sunset!)
  "box-castle-load":      { box: [44,  496, 166, 48], shape: "box", tint: "teal",   line: "solid",  weight: 1.35 },
  "box-demeter-whitby":   { box: [226, 496, 166, 48], shape: "box", tint: "teal",   line: "solid",  weight: 1.35 },
  "box-rail-carfax":      { box: [408, 496, 166, 48], shape: "box", tint: "teal",   line: "double", weight: 1.45 },
  "box-carfax-29":        { box: [618, 444, 234, 42], shape: "box", tint: "blue",   line: "solid",  weight: 1.3 },
  "box-piccadilly-9":     { box: [618, 494, 234, 42], shape: "box", tint: "orange", line: "solid",  weight: 1.5 },
  "box-mile-end-6":       { box: [618, 544, 234, 42], shape: "box", tint: "blue",   line: "solid",  weight: 1.3 },
  "box-bermondsey-6":     { box: [618, 594, 234, 42], shape: "box", tint: "blue",   line: "solid",  weight: 1.3 },
  "box-czarina-1":        { box: [898, 490, 210, 48], shape: "box", tint: "orange", line: "dashed", weight: 1.5 },
  "box-borgo-sunset":     { box: [1136, 490, 210, 48], shape: "box", tint: "red",   line: "double", weight: 1.55 },

  // Band III — Twin-Wing Blood Bonds (Lucy 4 Donors | Shared Host Nexus | Mina Bond & Trance)
  "bld-donor-arthur":     { box: [82,  698, 224, 44], shape: "box", tint: "red",    line: "solid",  weight: 1.3 },
  "bld-donor-seward":     { box: [82,  751, 224, 44], shape: "box", tint: "red",    line: "solid",  weight: 1.3 },
  "bld-donor-vanhelsing": { box: [82,  804, 224, 44], shape: "box", tint: "red",    line: "solid",  weight: 1.3 },
  "bld-donor-quincey":    { box: [82,  857, 224, 44], shape: "box", tint: "red",    line: "solid",  weight: 1.3 },
  "bld-lucy-staking":     { box: [364, 766, 206, 72], shape: "box", tint: "red",    line: "double", weight: 1.5 },
  "bld-wafer-scar":       { box: [596, 774, 180, 56], shape: "box", tint: "red",    line: "solid",  weight: 1.45, accentTint: "gold" },
  "bld-telepathy-link":   { box: [876, 698, 240, 52], shape: "box", tint: "violet", line: "solid",  weight: 1.45 },
  "bld-mina-baptism":     { box: [876, 778, 240, 52], shape: "box", tint: "red",    line: "double", weight: 1.55 },
  "bld-renfield-invite":  { box: [1152, 778, 194, 52], shape: "box", tint: "orange", line: "dashed", weight: 1.45 },
};

// All 27 semantic links routed orthogonally with ZERO crossings & ZERO pinches!
const LINK_STYLE = {
  // Band I — 9 archive links (10px spacing, 18px channel gap, ZERO crossings!)
  "sl-doc-2": { flip: true, bend: "straight", arrow: "end", tint: "gold", line: "dashed", weight: 1.3, showLabel: true, labelAt: 0.5, side: "above", size: 11 },
  "sl-doc-1": { via: [[562, 225], [562, 269]], bend: "elbow", arrow: "end", tint: "gold", line: "solid", weight: 1.35 },
  "sl-doc-3": { via: [[280, 276], [280, 255], [544, 255], [544, 279]], bend: "elbow", arrow: "end", tint: "gold", line: "solid", weight: 1.3 },
  "sl-doc-4": { bend: "straight", arrow: "end", tint: "gold", line: "solid", weight: 1.35 },
  "sl-doc-5": { via: [[280, 336], [280, 315], [544, 315], [544, 299]], bend: "elbow", arrow: "end", tint: "gold", line: "solid", weight: 1.3 },
  "sl-doc-6": { via: [[562, 345], [562, 309]], bend: "elbow", arrow: "end", tint: "teal", line: "solid", weight: 1.35 },
  "sl-doc-7": { via: [[824, 302], [824, 330]], bend: "elbow", arrow: "end", tint: "red",  line: "solid", weight: 1.55 },
  "sl-doc-8": { bend: "straight", arrow: "end", tint: "gold", line: "solid", weight: 1.45, showLabel: true, labelAt: 0.5, side: "right" },
  "sl-doc-9": { bend: "straight", arrow: "end", tint: "rose", line: "dashed", weight: 1.4 },

  // Band II — 8 box links (nested non-crossing exit fan: x=586 outer, y=518 straight, x=602 inner!)
  "sl-box-1": { bend: "straight", arrow: "end", tint: "teal",   line: "solid",  weight: 1.5 },
  "sl-box-2": { bend: "straight", arrow: "end", tint: "teal",   line: "solid",  weight: 1.5 },
  "sl-box-3": { via: [[586, 508], [586, 465]], bend: "elbow", arrow: "end", tint: "blue",   line: "solid", weight: 1.35 },
  "sl-box-4": { via: [[596, 518]],             bend: "elbow", arrow: "end", tint: "orange", line: "solid", weight: 1.5 },
  "sl-box-5": { via: [[602, 528], [602, 565]], bend: "elbow", arrow: "end", tint: "blue",   line: "solid", weight: 1.35 },
  "sl-box-6": { via: [[586, 537], [586, 615]], bend: "elbow", arrow: "end", tint: "blue",   line: "solid", weight: 1.35 },
  "sl-box-7": { bend: "straight", arrow: "end", tint: "orange", line: "dashed", weight: 1.55 },
  "sl-box-8": { bend: "straight", arrow: "end", tint: "red",    line: "solid",  weight: 1.55 },

  // Band III — 7 blood & trance links (exact 16–18px even spacing into Lucy's card.box y: 775..836!)
  "sl-bld-1": { via: [[340, 720], [340, 780]], bend: "elbow", arrow: "end", tint: "red", line: "solid", weight: 1.35 },
  "sl-bld-2": { via: [[326, 773], [326, 796]], bend: "elbow", arrow: "end", tint: "red", line: "solid", weight: 1.35 },
  "sl-bld-3": { via: [[326, 826], [326, 814]], bend: "elbow", arrow: "end", tint: "red", line: "solid", weight: 1.35 },
  "sl-bld-4": { via: [[340, 879], [340, 830]], bend: "elbow", arrow: "end", tint: "red", line: "solid", weight: 1.35 },
  "sl-bld-5": { bend: "straight", arrow: "end",  tint: "orange", line: "dashed", weight: 1.45 },
  "sl-bld-6": { bend: "straight", arrow: "end",  tint: "gold",   line: "solid",  weight: 1.5, showLabel: true, labelAt: 0.5, side: "above" },
  "sl-bld-7": { bend: "straight", arrow: "both", tint: "violet", line: "solid",  weight: 1.55 },

  // 3 Cross-Arena Coupling Threads — arson label moved cleanly onto upper horizontal run beneath Study arson!
  "sl-cross-1": { via: [[414, 396], [876, 396], [876, 504]], bend: "elbow", arrow: "end",  tint: "orange", line: "dashed", weight: 1.55, showLabel: true, labelAt: 0.42, side: "below" },
  "sl-cross-2": { via: [[1072, 560], [1072, 678]], bend: "elbow", arrow: "both", tint: "violet", line: "dotted", weight: 1.65, showLabel: true, labelAt: 0.46, side: "right" },
  // Strictly ONE-WAY from Renfield's sash invitation UP into Ch. 21 study arson; date-tagged label away from 6 Nov!
  "sl-cross-3": { via: [[1362, 806], [1362, 384], [990, 384]], bend: "elbow", arrow: "end", tint: "red", line: "dashed", weight: 1.55, showLabel: true, labelAt: 0.80, side: "below", size: 11 },
};

const HYPOTHESIS_STRIP_STYLE = {
  "cal-1893":     { box: [932, 66, 136, 56],  tint: "green", line: "solid",  weight: 1.55, when: { hypothesis: "cal-1893",     weight: 2.2 } },
  "cal-1890":     { box: [1081, 66, 136, 56], tint: "rose",  line: "dashed", weight: 1.35, when: { hypothesis: "cal-1890",     line: "solid", weight: 2.2 } },
  "archive-copy": { box: [1230, 66, 136, 56], tint: "gold",  line: "dashed", weight: 1.35, when: { hypothesis: "archive-copy", line: "solid", weight: 2.2 } },
};

const LENS_DEFS = [
  { id: "archive", label: "Papers & fire",     note: "Six recording media bound into Mina’s three manifold copies and spared inside the safe." },
  { id: "boxes",   label: "Fifty earth boxes", note: "Fifty crates shipped from Castle Dracula, split across four London lairs, and tracked to Borgo Pass." },
  { id: "blood",   label: "Blood & trance",    note: "Four labeled transfusions for Lucy beside Renfield’s invitation and Mina’s blood-and-trance bond, united by the Sacred Wafer." },
];

const TOUR_TINT = {
  "tour-archive-fire":   "#8b6514",
  "tour-fifty-boxes":    "#1f5a78",
  "tour-blood-bond":     "#8e2c2a",
  "tour-telepathy-race": "#623878",
};

const REGIONS = {
  "The compiled archive":    [28,  168, 1344, 224],
  "Fifty earth boxes":       [28,  416, 1344, 232],
  "Four donors & vault":     [28,  660, 560,  260],
  "Wafer rule & Mina bond":  [588, 660, 784,  260],
  "Box #50 & sunset climax": [888, 416, 484,  232],
};

// =============================================================================
// SOURCE-GROUNDED LABEL & STATE HELPERS (reads entities + structures directly)
// =============================================================================

function buildDisplayLabels(item, ent) {
  const map = {
    "doc-postdated":        [`${ent("jonathan-harker")}’s notes (Ch. 4)`,   "Post-dated 12, 19 & 29 Jun · 1893"],
    "doc-shorthand":        [`${ent("jonathan-harker")}’s diary (Ch. 1)`,   "Pitman shorthand · unread by Count"],
    "doc-demeter-log":      ["Demeter log & press (Ch. 7)",                  "Dailygraph · Whitby, 8–9 Aug"],
    "doc-seward-cylinders": [`${ent("dr-seward")}’s wax tubes (Ch. 5)`,     "Spoken diary · typed by Mina"],
    "doc-press-clippings":  ["Pall Mall & Westminster",                    "Ch. 11–14 · Wolf & Bloofer (1893)"],
    "doc-waybills":         ["Freight & sale bills (Ch. 8–20)",              "Smollet · Billington · Mitchell"],
    "doc-mina-manifold":    [`${ent("mina-harker")}’s 3-copy set (Ch. 17)`, "Typed carbons · all 6 voices"],
    "doc-vanhelsing-memo":  ["Field papers · Galatz (Ch. 26–27)",            "Mina’s Traveller’s typewriter"],
    "doc-closing-note":     ["Closing Note (1890 vs. 1897)",                 "“Hardly one authentic” · 7 yrs on"],
    "doc-fire-ch21":        ["Study arson (Ch. 21 · 2–3 Oct)",               "Originals & wax tubes burned"],

    "box-castle-load":      ["50 loaded · Castle (Ch. 4)",                   "17–30 Jun · Slovak wagons"],
    "box-demeter-whitby":   ["Demeter → Whitby (Ch. 7)",                     "Varna 6 Jul → Pier 8 Aug"],
    "box-rail-carfax":      ["King’s Cross → Carfax",                        "17–21 Aug · £8 2s. 3d. (Ch. 8)"],
    "box-carfax-29":        ["Carfax chapel (29 · Ch. 19, 22)",              "All 29 wafer-sealed · 1–3 Oct"],
    "box-piccadilly-9":     ["347 Piccadilly (9 · Ch. 20, 23)",              "Bloxam 5+4 · 8 sealed, 1 fled"],
    "box-mile-end-6":       ["Mile End · 197 Chicksand (6)",                 "Arthur & Quincey · keys, Ch. 23"],
    "box-bermondsey-6":     ["Bermondsey · Jamaica Ln (6)",                  "South shore · 3 Oct, Ch. 23"],
    "box-czarina-1":        ["Czarina Catherine (#50)",                      "Doolittle’s → Galatz · Ch. 24–26"],
    "box-borgo-sunset":     ["Borgo Pass sunset (6 Nov)",                    "Jonathan Kukri · Quincey Bowie"],

    "bld-donor-arthur":     [`#1 ${ent("arthur-holmwood")} (7 Sept)`,       "Fiancé · Hillingham · Ch. 10"],
    "bld-donor-seward":     [`#2 ${ent("dr-seward")} (10 Sept)`,            "Hidden from Arthur · Ch. 10"],
    "bld-donor-vanhelsing": [`#3 Prof. Van Helsing (13 Sept)`,               "After garlic cleared · Ch. 11"],
    "bld-donor-quincey":    [`#4 ${ent("quincey-morris")} (18 Sept)`,       "Vampire-bat clue · Ch. 12"],
    "bld-lucy-staking":     [`${ent("lucy-westenra")} staked`,               "29 Sept · Bloofer Lady · Ch. 16"],
    "bld-wafer-scar":       ["Sacred Wafer & blood rule",                    "Seals vault, 49 boxes & scar"],
    "bld-telepathy-link":   [`${ent("mina-harker")}’s Trance (Ch. 23)`,     "Dawn/dusk · hears ship hold"],
    "bld-mina-baptism":     [`${ent("mina-harker")} forced drink`,          "Dracula’s chest · 2–3 Oct, Ch. 21"],
    "bld-renfield-invite":  [`${ent("renfield")} opens sash`,               "Ch. 21 · moths & rats invite"],
  };
  return map[item.id] || [item.title, item.text];
}

function buildCardWhen(item) {
  const hyps = item.hypothesis_ids || [];
  if (hyps.includes("cal-1890")) {
    return { hypothesis: "cal-1890", tint: "rose", line: "solid", weight: 2.2 };
  }
  if (hyps.includes("archive-copy") && !hyps.includes("cal-1893")) {
    return { hypothesis: "archive-copy", tint: "gold", line: "solid", weight: 2.15 };
  }
  if (hyps.includes("archive-copy")) {
    return { hypothesis: "archive-copy", tint: "orange", line: "solid", weight: 2.1 };
  }
  if (hyps.includes("cal-1893")) {
    return { hypothesis: "cal-1893", weight: 2.0 };
  }
  return undefined;
}

// =============================================================================
// SPEC BUILDER
// =============================================================================

function buildSpec(group, sheet, src) {
  const struct = group.structures;
  const scopedItems = scopeFilter(struct.items, sheet.scope.item_ids);
  const itemById = new Map(scopedItems.map((it) => [it.id, it]));
  const motifById = new Map(struct.systems_and_motifs.map((m) => [m.id, m]));
  const entityById = new Map(group.entities.entities.map((e) => [e.id, e]));
  const ent = (id) => (entityById.get(id) ? entityById.get(id).name : id);
  const scopedHyps = scopeFilter(struct.hypotheses, sheet.scope.hypothesis_ids);

  const spec = [];

  // ── Layer 1: Engraved hairline rules & diamond finials (zero box-in-box!) ──
  spec.push(
    // Masthead THREE READINGS divider rule
    { mark: "rule", points: [[932, 52], [1366, 52]], tint: "rose", line: "solid", weight: 1.05 },
    finial(932, 52, "rose"),
    finial(1366, 52, "rose"),

    // Band I divider (y=188)
    { mark: "rule", points: [[44, 188], [1346, 188]], tint: "gold", line: "solid", weight: 1.05, lens: ["archive"] },
    finial(44, 188, "gold", ["archive"]),
    finial(554, 188, "gold", ["archive"]),
    finial(1104, 188, "rose", ["archive"]),
    finial(1346, 188, "rose", ["archive"]),

    // Band II divider (y=424, cleanly broken around x=876 for sl-cross-1!)
    { mark: "rule", points: [[44, 424], [854, 424]], tint: "teal", line: "solid", weight: 1.05, lens: ["boxes"] },
    { mark: "rule", points: [[898, 424], [1346, 424]], tint: "orange", line: "solid", weight: 1.05, lens: ["boxes"] },
    finial(44, 424, "teal", ["boxes"]),
    finial(854, 424, "orange", ["boxes"]),
    finial(898, 424, "orange", ["boxes"]),
    finial(1346, 424, "red", ["boxes"]),

    // Band III twin-wing divider (y=680, cleanly broken around x=1072 for sl-cross-2!)
    { mark: "rule", points: [[44, 680], [578, 680]], tint: "red", line: "solid", weight: 1.05, lens: ["blood"] },
    { mark: "rule", points: [[596, 680], [776, 680]], tint: "gold", line: "solid", weight: 1.2, lens: ["blood"] },
    { mark: "rule", points: [[794, 680], [1050, 680]], tint: "violet", line: "solid", weight: 1.05, lens: ["blood"] },
    { mark: "rule", points: [[1094, 680], [1346, 680]], tint: "orange", line: "solid", weight: 1.05, lens: ["blood"] },
    finial(44, 680, "red", ["blood"]),
    finial(578, 680, "red", ["blood"]),
    finial(596, 680, "gold", ["blood"]),
    finial(776, 680, "gold", ["blood"]),
    finial(794, 680, "violet", ["blood"]),
    finial(1050, 680, "violet", ["blood"]),
    finial(1094, 680, "violet", ["blood"]),
    finial(1346, 680, "orange", ["blood"]),

    // Band I brass-clasp archive binding rail flush inside left edge of Mina's 3-copy set
    { mark: "shape", path: rectPath(586.5, 264, 5.5, 52), fill: "gold", tint: "gold", line: "solid", weight: 0.9, lens: ["archive"] },
    { mark: "shape", path: [269, 279, 289, 299, 309].map((yy) => circlePath(589.2, yy, 1.45)).join(" "), fill: "paper", tint: "orange", line: "solid", weight: 0.85, lens: ["archive"] },

    // Unifying central Host nexus hairline ticks (cleanly broken where horizontal arrows cross!)
    { mark: "rule", points: [[584, 700], [584, 788]], tint: "gold", line: "dotted", weight: 0.9, lens: ["blood"] },
    { mark: "rule", points: [[584, 816], [584, 898]], tint: "gold", line: "dotted", weight: 0.9, lens: ["blood"] },
    { mark: "rule", points: [[788, 700], [788, 782]], tint: "gold", line: "dotted", weight: 0.9, lens: ["blood"] },
    { mark: "rule", points: [[788, 822], [788, 898]], tint: "gold", line: "dotted", weight: 0.9, lens: ["blood"] },

    // Quiet bottom chronology rule beneath Right Wing of Band III (red = Blood, fire & rite, NOT rose seam!)
    { mark: "rule", points: [[876, 858], [1346, 858]], tint: "red", line: "dotted", weight: 0.95, lens: ["blood"] },
    finial(876, 858, "red", ["blood"]),
    finial(1346, 858, "red", ["blood"]),
  );

  // ── Layer 2: Bespoke Board Key, Proportional 50-Box Bar & Card Frames ──────
  spec.push(...customBoardKeyMarks());
  spec.push(...cargoTallyBarMarks());

  // THREE READINGS frames (clean white interior + colored 7px ribbon bar — fixes D-02 & D-12!)
  for (const h of scopedHyps) {
    const hs = HYPOTHESIS_STRIP_STYLE[h.id];
    if (!hs) continue;
    spec.push(
      ...cardFrameMarks(hs.box, {
        shape: "box",
        tint: hs.tint,
        line: hs.line,
        weight: hs.weight,
        ribbonH: 7,
        when: hs.when,
      }),
    );
  }

  // All 28 clickable card frames (pure white interior in ink, crisp slate in relief, warm ivory in parchment!)
  for (const item of scopedItems) {
    const st = CARD_STYLE[item.id];
    if (!st) throw new Error(`Missing CARD_STYLE for dracula-dossier item "${item.id}"`);
    const when = buildCardWhen(item);
    spec.push(
      ...cardFrameMarks(st.box, {
        shape: st.shape,
        tint: st.tint,
        line: st.line,
        weight: st.weight,
        ribbonH: 7,
        lens: [item.arena],
        when,
        accentTint: st.accentTint,
      }),
    );
  }

  // ── Layer 3: Sculpted Victorian Copperplate Emblems (ALL 7 motifs, ZERO `tint: "ink"`!) ─
  spec.push(
    // Band I emblems
    ...uprightTypewriterEmblem(693, 224, motifById.get("motif-typewriter"), src),
    ...shorthandNotebookEmblem(641, 352, motifById.get("motif-shorthand"), src),
    ...phonographCylinderEmblem(749, 352, motifById.get("motif-cylinder"), src),
    ...fireSafeEmblem(1235, 314),

    // Band II emblems
    ...earthBoxCrateEmblem(106, 464, 0.88, motifById.get("motif-earth-box"), src, "gold", "50 boxes", 5),
    ...demeterShipEmblem(309, 463),
    ...locomotiveEmblem(491, 464),
    ...riverSteamerEmblem(960, 586),
    ...borgoClimaxEmblem(1241, 588, motifById.get("motif-blades"), src),

    // Band III emblems (all 4 donor vials + Gothic vault + Host wafer + sunrise/sunset pulse!)
    ...transfusionVialEmblem(60, 720, 1, motifById.get("motif-blood-vial"), src),
    ...transfusionVialEmblem(60, 773, 2, null, src),
    ...transfusionVialEmblem(60, 826, 3, null, src),
    ...transfusionVialEmblem(60, 879, 4, null, src),
    ...kingsteadVaultEmblem(467, 728),
    ...sacredWaferEmblem(686, 730, motifById.get("motif-wafer"), src),
    ...psychicWaveEmblem(1240, 728),
  );

  // ── Layer 4: Interactive Card Labels (plain shape inside Layer 2 frames) ───
  const readingSub = {
    "cal-1893":     "Ch. 14 · Weekdays",
    "cal-1890":     "1897 − 7 yrs → 1890?",
    "archive-copy": "Ch. 21 · Safe copy",
  };
  for (const h of scopedHyps) {
    const hs = HYPOTHESIS_STRIP_STYLE[h.id];
    if (!hs) continue;
    spec.push({
      mark: "card",
      box: [hs.box[0] + 4, hs.box[1] + 9, hs.box[2] - 8, hs.box[3] - 11],
      title: curly(h.label),
      text: curly(readingSub[h.id] || h.locator),
      shape: "plain",
      align: "middle",
      size: 11,
      when: hs.when,
    });
  }

  for (const item of scopedItems) {
    const st = CARD_STYLE[item.id];
    const [dispTitle, dispText] = buildDisplayLabels(item, ent);
    const when = buildCardWhen(item);
    spec.push({
      mark: "card",
      id: item.id,
      name: curly(item.name),
      // Full horizontal span keeps every link anchored flush on the outer frame border!
      box: [st.box[0], st.box[1] + 9, st.box[2], st.box[3] - 11],
      title: curly(dispTitle),
      text: curly(dispText),
      shape: "plain",
      align: "middle",
      ...(when ? { when } : {}),
      size: 11,
      lens: [item.arena],
      locator: curly(item.locator),
      note: curly(item.note),
      refs: src.refs(item.refs),
    });
  }

  // ── Layer 5: Zero-Crossing Orthogonal Links (all 27 + 2 structural bridges!) ─
  for (const lk of struct.links) {
    const st = LINK_STYLE[lk.id];
    if (!st) throw new Error(`Missing LINK_STYLE for dracula-dossier link "${lk.id}"`);
    const fromItem = itemById.get(lk.from);
    const toItem = itemById.get(lk.to);
    if (!fromItem || !toItem) {
      throw new Error(`Link "${lk.id}" references missing item (${lk.from} -> ${lk.to})`);
    }
    const lensUnion = [...new Set([fromItem.arena, toItem.arena])];
    const labelText =
      lk.id === "sl-cross-1" ? "names 347 Piccadilly"
        : lk.id === "sl-cross-3" ? "2–3 Oct · arson raid"
          : lk.id === "sl-doc-2" ? "post-dated"
            : lk.label;
    const fromId = st.flip ? lk.to : lk.from;
    const toId = st.flip ? lk.from : lk.to;
    spec.push({
      mark: "link",
      from: fromId,
      to: toId,
      ...(st.via ? { via: st.via } : {}),
      bend: st.bend,
      arrow: st.arrow,
      tint: st.tint,
      line: st.line,
      weight: st.weight,
      lens: lensUnion,
      ...(st.showLabel ? { label: curly(labelText) } : {}),
      ...(st.labelAt ? { labelAt: st.labelAt } : {}),
      ...(st.side ? { side: st.side } : {}),
      ...(st.size ? { size: st.size } : {}),
    });
  }

  // Direct manifold -> safe-copy field dossier link (fixes D-07 so Manifold clearly bifurcates!)
  spec.push(
    {
      mark: "link",
      from: "doc-mina-manifold",
      to: "doc-vanhelsing-memo",
      via: [[824, 275], [824, 226]],
      bend: "elbow",
      arrow: "end",
      tint: "gold",
      line: "solid",
      weight: 1.45,
      lens: ["archive"],
    },
    // Directional Host rule arrow flowing chronologically into shared nexus (Lucy staked -> Sacred Wafer <- Mina forced drink)
    {
      mark: "link",
      from: "bld-lucy-staking",
      to: "bld-wafer-scar",
      bend: "straight",
      arrow: "end",
      tint: "gold",
      line: "solid",
      weight: 1.5,
      lens: ["blood"],
    },
  );

  // ── Layer 6: Headings & Clean Architectural Sub-Captions ───────────────────
  spec.push(
    { mark: "text", at: [932, 44], text: "THREE READINGS", style: "heading", anchor: "start", tint: "rose", size: 11 },
    { mark: "text", at: [1149, 142], text: "Switch readings in View · 1893, 1890 & Ch. 21", style: "caption", anchor: "middle", tint: "rose", size: 11 },

    // Band I
    { mark: "text", at: [44, 180], text: "I. MINA’S COMPILED ARCHIVE · HOW FIRE SPARED THE COPIES", style: "heading", anchor: "start", tint: "gold", size: 11.5, lens: ["archive"] },
    { mark: "text", at: [1235, 360], text: "Hearth fire (Ch. 21) → safe copy lasts", style: "caption", anchor: "middle", tint: "red", size: 11, lens: ["archive"] },
    { mark: "text", at: [690, 380], text: "Pitman curves & wax voice", style: "caption", anchor: "middle", tint: "gold", size: 11, lens: ["archive"] },

    // Band II
    { mark: "text", at: [44, 416], text: "II. FIFTY EARTH BOXES · TRANSYLVANIA TO BORGO PASS SUNSET", style: "heading", anchor: "start", tint: "teal", size: 11.5, lens: ["boxes"] },
    { mark: "text", at: [960, 622], text: "Black Sea steamer → launch & cart", style: "caption", anchor: "middle", tint: "orange", size: 11, lens: ["boxes"] },
    { mark: "text", at: [1241, 638], text: "Box #50 · sunset dust (6 Nov)", style: "caption", anchor: "middle", tint: "red", size: 11, lens: ["boxes"] },

    // Band III — Twin headings + central shared rule label (fixes D-06 & D-13!)
    { mark: "text", at: [44, 672], text: "III-A. LUCY WESTENRA’S FOUR TRANSFUSIONS", style: "heading", anchor: "start", tint: "red", size: 11.2, lens: ["blood"] },
    { mark: "text", at: [686, 672], text: "HOST RULE", style: "heading", anchor: "middle", tint: "gold", size: 11.2, lens: ["blood"] },
    { mark: "text", at: [794, 672], text: "III-B. MINA’S BOND & TRANCE", style: "heading", anchor: "start", tint: "violet", size: 11.2, lens: ["blood"] },

    { mark: "text", at: [467, 860], text: "Four donors · staked by Arthur", style: "caption", anchor: "middle", tint: "red", size: 11, lens: ["blood"] },
    { mark: "text", at: [686, 860], text: "Van Helsing’s shared rule", style: "caption", anchor: "middle", tint: "gold", size: 11, lens: ["blood"] },
    { mark: "text", at: [686, 876], text: "Clears 6 Nov sunset (Ch. 22, 27)", style: "caption", anchor: "middle", tint: "gold", size: 11, lens: ["blood"] },
    { mark: "text", at: [1240, 766], text: "Dawn/dusk · ship ↔ Varna", style: "caption", anchor: "middle", tint: "violet", size: 11, lens: ["blood"] },
    { mark: "text", at: [1110, 878], text: "2–3 Oct: Renfield opens sash → Mina’s drink → study originals burn", style: "caption", anchor: "middle", tint: "red", size: 11, lens: ["blood"] },
  );

  return spec;
}

// =============================================================================
// MAIN GENERATOR EXPORT
// =============================================================================

function generate(outBase) {
  const { group, sheet } = getSheet(SHEET_ID);
  const struct = group.structures;
  const dir = resolveSheetDir(SHEET_ID, outBase);
  const src = buildSourceIndex(group, []);

  const spec = buildSpec(group, sheet, src);

  const scopedHypotheses = scopeFilter(struct.hypotheses, sheet.scope.hypothesis_ids);
  const hypotheses = scopedHypotheses.map((h) => ({
    id: h.id,
    label: curly(h.label),
    default: Boolean(h.default),
    locator: curly(h.locator),
    note: curly(h.note),
    refs: src.refs(h.refs),
  }));

  const arenaMap = {
    "preset-archive": "archive",
    "preset-boxes": "boxes",
    "preset-blood": "blood",
  };
  const scopedPresets = scopeFilter(struct.presets, sheet.scope.preset_ids);
  const presets = scopedPresets.map((p) => ({
    id: p.id,
    label: curly(p.label),
    ...(arenaMap[p.id] ? { lens: arenaMap[p.id] } : {}),
    ...(p.item_ids && p.item_ids[0] ? { focusId: p.item_ids[0] } : {}),
  }));

  const geography = {
    chart: "diagram",
    archetype: "board",
    kicker: curly(sheet.kicker),
    subtitle: curly(sheet.subtitle),
    cartouche: [218, 92],
    note: curly(sheet.note),
    sources: src.list,
    hypotheses,
    dynamic: {
      lenses: LENS_DEFS,
      presets,
    },
    spec,
  };

  const places = {
    settlements: {},
    titles: {},
    regions: REGIONS,
  };

  // Curated step-through tours (book-01.json): 4 tours, 30 visits, 100% source-driven
  const itemById = new Map(struct.items.map((it) => [it.id, it]));
  const motifById = new Map(struct.systems_and_motifs.map((m) => [m.id, m]));
  const threadById = new Map(struct.epistemic_threads.map((t) => [t.id, t]));
  const relById = new Map((group.entities.relationships || []).map((r) => [r.id, r]));
  const altTourVisit = {
    "tour-telepathy-race/bld-mina-baptism": () => {
      const rel = relById.get("rel-dracula-mina");
      return { note: rel.note, locator: rel.locator, refs: rel.refs };
    },
    "tour-telepathy-race/box-czarina-1": () => {
      const thr = threadById.get("thr-trance-leak");
      return { note: thr.textual_evidence, locator: `${thr.planted_locator}–${thr.payoff_locator}`, refs: thr.refs };
    },
    "tour-telepathy-race/doc-vanhelsing-memo": () => {
      const m = motifById.get("motif-typewriter");
      return { note: m.textual_mechanics, locator: m.locator, refs: m.refs };
    },
    "tour-telepathy-race/box-borgo-sunset": () => {
      const m = motifById.get("motif-blades");
      return { note: m.textual_mechanics, locator: m.locator, refs: m.refs };
    },
  };
  const bookSrc = buildSourceIndex(group, []);
  const routes = struct.tours.map((tour) => {
    const visits = tour.item_ids.map((itemId) => {
      const it = itemById.get(itemId);
      if (!it) throw new Error(`Unknown item_id "${itemId}" in tour "${tour.id}"`);
      const visitKey = `${tour.id}/${itemId}`;
      const alt = altTourVisit[visitKey] ? altTourVisit[visitKey]() : null;
      return {
        id: visitKey,
        place: curly(it.name),
        label: curly(it.title),
        locator: curly(alt ? alt.locator : it.locator),
        note: curly(alt ? alt.note : it.note),
        refs: bookSrc.refs(alt ? alt.refs : it.refs),
      };
    });
    const tourRefIds = [
      ...new Set(
        tour.item_ids.flatMap((id) => {
          const visitKey = `${tour.id}/${id}`;
          if (altTourVisit[visitKey]) return altTourVisit[visitKey]().refs || [];
          return (itemById.get(id) || {}).refs || [];
        }),
      ),
    ];
    return {
      name: curly(tour.title),
      major: true,
      ...(TOUR_TINT[tour.id] ? { tint: TOUR_TINT[tour.id] } : {}),
      note: curly(tour.note),
      refs: bookSrc.refs(tourRefIds),
      stops: visits.map((v) => v.place),
      visits,
    };
  });

  const book01 = {
    title: curly(sheet.title),
    series: curly(sheet.title),
    unit: "book",
    sources: bookSrc.list,
    routes,
  };

  // Strip leading "The " only in the cartouche display name so plaque() renders
  // one unified serif line above `sheet.title` ("DRACULA") without a tiny `T H E`.
  const mapDoc = {
    version: 1,
    id: SHEET_ID,
    name: curly(String(sheet.name).replace(/^The\s+/, "")),
    title: curly(sheet.title),
    author: curly(sheet.author),
    category: curly(sheet.category),
    layout: "dense",
    preview: [18, 18, 1364, 924],
    geography: "geography.json",
    places: "places.json",
    books: ["book-01.json"],
  };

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
    `[dracula-dossier] wrote ${dir} | cards=${cards} links=${links} shapes=${shapes} rules=${rules} tours=${routes.length} visits=${totalVisits} | plate=${stats.bytes}B / ${stats.limit}B`,
  );
  return stats;
}

if (require.main === module) {
  generate(process.argv[2]);
}

module.exports = { generate };
