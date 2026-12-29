// Engraved Yorkshire moorland reference cartography for "Gimmerton and the Moors" (wuthering-heights-map).
// Strictly timeless geographic reference marks ONLY: continuous copperplate elevation contours,
// quarry-pit hachures, white limed guide-stones, dry-stone moor dykes, miniature architectural
// estate glyphs, broken rings on estimated sites, off-edge road pointers, and compass north glyph.
// Zero character paths, zero story moments.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const M = require("../../kit/map");

const { group, round, dist, times, smooth, ring, box } = K;
const { facet, pen } = P;

const INK = "#34291f";
const SEPIA = "#6d5b44";
const CONTOUR = "#ae9979";
const WALL = "#645646";
const STONE = "#8b7f6e";
const ROOF = "#5c4a3c";
const MANOR = "#bda27c";
const PAPER = "#f5ebd2";
const LIMED = "#fbf5e8";
const FIR = "#3f533e";
const CRAG = "#93846f";
const CRAG_SHADE = "#64594c";

// ---- helpers ----
const inBox = ([x, y], [bx, by, bw, bh], pad = 12) =>
  x >= bx - pad && x <= bx + bw + pad && y >= by - pad && y <= by + bh + pad;

const nearPt = ([x, y], [cx, cy], r) => Math.hypot(x - cx, y - cy) <= r;

// Splits an open curve wherever it enters an exclusion zone (title plaque or compass rose).
function trimCurve(points, plaqueBox, compassAt, compassR = 64) {
  const out = [];
  let run = [];
  for (const p of points) {
    if (inBox(p, plaqueBox, 10) || nearPt(p, compassAt, compassR)) {
      if (run.length > 1) out.push(run);
      run = [];
    } else {
      run.push(p);
    }
  }
  if (run.length > 1) out.push(run);
  return out;
}

// Dashed ink oval or circle used to mark estimated geographic positions.
function brokenRing(x, y, rx, ry, { on = 7.5, off = 5.5, w = 1.2, tint = SEPIA, steps = 40 } = {}) {
  const full = (v) => Math.sign(v) * Math.abs(v) ** 0.72;
  const pts = times(steps, (i) => {
    const a = (i / steps) * Math.PI * 2;
    return [x + rx * full(Math.cos(a)), y + ry * full(Math.sin(a))];
  });
  const loop = [...pts, pts[0]];
  const len = loop.slice(1).reduce((s, p, i) => s + dist(loop[i], p), 0);
  const n = Math.max(8, Math.round(len / (on + off)));
  const frac = on / (on + off);
  const segs = [];
  for (let i = 0; i < n; i++) {
    const a = P.along(loop, i / n).at;
    const b = P.along(loop, (i + frac) / n).at;
    segs.push(pen([a.map(round), b.map(round)], w, { tint, press: [1, 1], curved: false }));
  }
  return group(segs);
}

// Crisp engraved off-sheet road pointer (double ring + directional arrow).
function offEdgeArrow([x, y], deg, { tint = INK } = {}) {
  const a = (deg * Math.PI) / 180;
  const u = [Math.cos(a), Math.sin(a)];
  const v = [-u[1], u[0]];
  const pt = (d, s) => [round(x + u[0] * d + v[0] * s), round(y + u[1] * d + v[1] * s)];
  return group(
    brokenRing(x, y, 12, 12, { on: 5, off: 4, w: 1.0, tint: SEPIA, steps: 24 }),
    facet(ring(x, y, 4.6, 4.6, 12), PAPER),
    facet(ring(x, y, 3.2, 3.2, 12), tint),
    facet(ring(x, y, 1.4, 1.4, 8), PAPER),
    pen([pt(6, 0), pt(26, 0)], 1.6, { tint, press: [1, 1], curved: false }),
    facet([pt(30, 0), pt(20, -4.6), pt(22.6, 0), pt(20, 4.6)], tint, false),
  );
}

// ---- continuous copperplate hairline topographic contours (dipping upstream into beck & burn valleys) ----
function contours(plaqueBox, compassAt) {
  const raw = [
    // Upper crag bench (~1350 ft) wrapping Penistone Crags & northern high moor
    [[372, 46], [442, 134], [526, 198], [622, 198], [708, 156], [794, 96], [866, 44]],
    // High moor plateau (~1150 ft) curving upstream across West Moor Burn, wrapping Wuthering Heights & NE glen
    [[44, 248], [162, 232], [256, 206], [284, 184], [326, 214], [462, 266], [612, 326], [732, 316], [858, 246], [984, 212], [1122, 178], [1182, 124], [1222, 62]],
    // Mid-moor slope (~950 ft) dipping upstream into West Moor Burn and Gimmerton Beck glen
    [[38, 404], [174, 392], [296, 384], [338, 356], [392, 398], [526, 412], [656, 408], [794, 396], [932, 376], [1036, 350], [1082, 324], [1156, 348], [1274, 326], [1368, 286]],
    // Glen shelf (~750 ft) flanking Blackhorse Marsh, curving cleanly north of The Park, above Gimmerton Kirk & eastern fells
    [[42, 566], [178, 554], [304, 542], [352, 504], [434, 488], [526, 466], [618, 464], [744, 484], [862, 480], [948, 462], [992, 430], [1066, 486], [1192, 514], [1352, 506]],
    // Valley floor contour (~550 ft) wrapping south of Thrushcross Park & sweeping upstream into lower Gimmerton Beck (clear of THE GLEN OF GIMMERTON)
    [[48, 744], [182, 724], [296, 706], [332, 676], [372, 774], [462, 804], [576, 790], [684, 730], [776, 654], [858, 608], [920, 636], [1032, 634], [1166, 662], [1356, 676]],
  ];
  const out = [];
  for (const pts of raw) {
    const sm = M.simplify(smooth(pts, 12), 1.3).map((p) => p.map(round));
    for (const seg of trimCurve(sm, plaqueBox, compassAt, 66)) {
      out.push(pen(seg, 0.72, { tint: CONTOUR, press: [1, 1] }));
    }
  }
  return group(out);
}

// ---- subtle hollow / quarry-pit hachures beside the white-stones road (Ch. 3 ¶65) ----
function quarryPits() {
  const pits = [[664, 344], [712, 356], [666, 406], [714, 420]];
  const out = [];
  for (const [px, py] of pits) {
    const rim = times(9, (k) => {
      const a = (k / 8) * Math.PI * 1.45 - 0.5;
      return [round(px + 5.8 * Math.cos(a)), round(py + 3.8 * Math.sin(a))];
    });
    out.push(pen(rim, 0.85, { tint: SEPIA, press: [1, 1] }));
    for (const k of [2, 4, 6]) {
      const p = rim[k];
      out.push(pen([p, [round(px + (p[0] - px) * 0.48), round(py + (p[1] - py) * 0.48)]], 0.65, { tint: SEPIA, press: [1, 1], curved: false }));
    }
  }
  return group(out);
}

// ---- crisp row of whitewashed limed guide-stones spaced along one side of the moor track ----
function limedStones(trackPoints) {
  const sm = smooth(trackPoints, 10);
  const out = [];
  const count = 9;
  for (let i = 1; i <= count; i++) {
    const t = i / (count + 1);
    const { at, dir } = P.along(sm, t);
    const nx = -dir[1], ny = dir[0];
    const side = nx >= 0 ? 1 : -1;
    const x = round(at[0] + side * nx * 6.5);
    const y = round(at[1] + side * ny * 6.5);
    out.push(
      facet([[x - 2.3, y + 1.8], [x - 1.7, y - 3.2], [x + 1.7, y - 3.4], [x + 2.3, y + 1.8]], LIMED, false),
      pen([[x - 2.3, y + 1.8], [x - 1.7, y - 3.2], [x + 1.7, y - 3.4], [x + 2.3, y + 1.8], [x - 2.3, y + 1.8]], 0.72, { tint: INK, press: [1, 1], curved: false }),
    );
  }
  return group(out);
}

// ---- dry-stone moorland intake dykes around Wuthering Heights (authentic Yorkshire field walls) ----
function heightsDykes([x, y]) {
  const dykes = [
    [[x - 32, y - 16], [x - 4, y - 24], [x + 30, y - 18], [x + 34, y + 12], [x + 14, y + 20]],
    [[x - 32, y - 16], [x - 34, y + 12], [x - 12, y + 18]],
    [[x + 30, y - 18], [x + 56, y - 12], [x + 54, y + 10], [x + 34, y + 12]],
    [[x - 34, y + 12], [x - 56, y + 6], [x - 54, y - 12], [x - 32, y - 16]],
  ];
  return group(dykes.map((pts) => pen(pts, 0.95, { tint: WALL, press: [1, 1], curved: false })));
}

// ---- timeless miniature engraved estate & landmark vignettes ----
function penistoneCrags([x, y], caveAt) {
  // Weathered layered sandstone crag outcrops nestled beneath the northern crags ridge
  const outcrop = (dx, dy, w, h) => [
    facet([[x + dx - w, y + dy], [x + dx - w * 0.7, y + dy - h], [x + dx + w * 0.6, y + dy - h * 0.92], [x + dx + w, y + dy]], CRAG, false),
    facet([[x + dx + w * 0.1, y + dy - h * 0.95], [x + dx + w * 0.6, y + dy - h * 0.92], [x + dx + w, y + dy], [x + dx + w * 0.25, y + dy]], CRAG_SHADE, false),
    pen([[x + dx - w, y + dy], [x + dx - w * 0.7, y + dy - h], [x + dx + w * 0.6, y + dy - h * 0.92], [x + dx + w, y + dy]], 0.9, { tint: INK, press: [1, 1], curved: false }),
    pen([[x + dx - w * 0.65, y + dy - h * 0.45], [x + dx + w * 0.55, y + dy - h * 0.42]], 0.65, { tint: INK, press: [1, 1], curved: false }),
  ];
  const [cx, cy] = caveAt;
  return group(
    outcrop(-14, 4, 10, 7.5),
    outcrop(12, 3, 10.5, 8.5),
    outcrop(-1, 6, 12.5, 10.5),
    // Fairy Cave rock arch beneath the western crag shelf
    facet([[cx - 6, cy + 2], [cx - 4.5, cy - 3.8], [cx, cy - 6.2], [cx + 4.5, cy - 3.8], [cx + 6, cy + 2]], CRAG, false),
    facet([[cx - 2.6, cy + 2], [cx - 2.2, cy - 1.8], [cx, cy - 3.4], [cx + 2.2, cy - 1.8], [cx + 2.6, cy + 2]], INK, false),
    pen([[cx - 6.5, cy + 2], [cx - 4.8, cy - 4.2], [cx, cy - 6.8], [cx + 4.8, cy - 4.2], [cx + 6.5, cy + 2]], 0.9, { tint: INK, press: [1, 1], curved: false }),
  );
}

function wutheringHeights([x, y]) {
  // Miniature hilltop Yorkshire stone farmhouse + walled yard + 3 stunted firs leaning east (Ch. 1 ¶9)
  const fir = (dx, dy, s = 1) => [
    pen([[x + dx, y + dy], [x + dx + 3.5 * s, y + dy - 10 * s]], 1.0, { tint: INK, press: [1, 1], curved: false }),
    facet([
      [x + dx + 0.5 * s, y + dy - 3 * s],
      [x + dx + 5.5 * s, y + dy - 12 * s],
      [x + dx + 8.5 * s, y + dy - 6 * s],
      [x + dx + 4.5 * s, y + dy - 3 * s],
    ], FIR, false),
  ];
  return group(
    heightsDykes([x, y]),
    facet(box(x - 16, y - 4, 32, 14), "#dfd1b5", false),
    pen([[x - 16, y - 4], [x + 16, y - 4], [x + 16, y + 10], [x - 16, y + 10], [x - 16, y - 4]], 0.95, { tint: INK, press: [1, 1], curved: false }),
    facet([[x - 12, y + 3], [x - 12, y - 8], [x - 4, y - 14], [x + 4, y - 8], [x + 12, y - 8], [x + 12, y + 3]], STONE, false),
    facet([[x - 13, y - 7], [x - 4, y - 15], [x + 5, y - 7], [x + 13, y - 7], [x + 11, y - 11], [x - 4, y - 15]], ROOF, false),
    pen([[x - 12, y + 3], [x - 12, y - 8], [x - 4, y - 14], [x + 4, y - 8], [x + 12, y - 8], [x + 12, y + 3], [x - 12, y + 3]], 1.0, { tint: INK, press: [1, 1], curved: false }),
    facet(box(x + 6, y - 15, 3.2, 7), ROOF, false),
    fir(-19, 3, 0.9),
    fir(-14, -7, 0.8),
    fir(15, -3, 0.85),
  );
}

function theNab([x, y]) {
  // Steep brow hachures curving beneath the western edge of Wuthering Heights
  const brow = smooth([[x - 18, y - 3], [x - 6, y - 8], [x + 8, y - 6], [x + 18, y + 1]], 8);
  const ticks = times(6, (i) => {
    const p = brow[Math.min(brow.length - 1, Math.round(((i + 0.5) / 6) * (brow.length - 1)))];
    return pen([p, [round(p[0] - 2), round(p[1] + 6.5)]], 0.85, { tint: SEPIA, press: [1, 1], curved: false });
  });
  return group(pen(brow, 1.25, { tint: INK, press: [1, 1] }), ticks);
}

function guidePost([x, y]) {
  // Notched stone sand-pillar standing at the crossroads (Ch. 11 ¶3)
  return group(
    facet(ring(x, y + 4, 6.2, 3.2, 10), "#cbbca0"),
    facet([[x - 3.2, y + 4], [x - 2.6, y - 12], [x + 2.6, y - 12], [x + 3.2, y + 4]], STONE, false),
    facet([[x, y - 12], [x + 2.6, y - 12], [x + 3.2, y + 4], [x, y + 4]], ROOF, false),
    pen([[x - 3.2, y + 4], [x - 2.6, y - 12], [x + 2.6, y - 12], [x + 3.2, y + 4], [x - 3.2, y + 4]], 0.95, { tint: INK, press: [1, 1], curved: false }),
    facet(ring(x, y - 5, 1.3, 1.3, 6), INK),
  );
}

function gimmertonVillage([x, y]) {
  const cottage = (dx, dy, w, h) => [
    facet(box(x + dx - w / 2, y + dy - h / 2, w, h), MANOR, false),
    facet([[x + dx - w / 2 - 0.8, y + dy - h / 2], [x + dx, y + dy - h / 2 - 3.8], [x + dx + w / 2 + 0.8, y + dy - h / 2]], ROOF, false),
    pen([[x + dx - w / 2, y + dy + h / 2], [x + dx - w / 2, y + dy - h / 2], [x + dx, y + dy - h / 2 - 3.8], [x + dx + w / 2, y + dy - h / 2], [x + dx + w / 2, y + dy + h / 2], [x + dx - w / 2, y + dy + h / 2]], 0.8, { tint: INK, press: [1, 1], curved: false }),
  ];
  return group(
    cottage(-11, -3, 9, 6),
    cottage(1, -6, 10, 6.5),
    cottage(12, -1, 8.5, 5.5),
    cottage(-5, 6, 9, 6),
    cottage(7, 7, 8, 5.5),
  );
}

function gimmertonKirk([x, y], gravesAt) {
  const [gx, gy] = gravesAt;
  const stone = (dx, dy) => [
    facet([[gx + dx - 1.7, gy + dy + 2.5], [gx + dx - 1.7, gy + dy - 3.5], [gx + dx, gy + dy - 4.8], [gx + dx + 1.7, gy + dy - 3.5], [gx + dx + 1.7, gy + dy + 2.5]], STONE, false),
    pen([[gx + dx - 1.7, gy + dy + 2.5], [gx + dx - 1.7, gy + dy - 3.5], [gx + dx, gy + dy - 4.8], [gx + dx + 1.7, gy + dy - 3.5], [gx + dx + 1.7, gy + dy + 2.5]], 0.75, { tint: INK, press: [1, 1], curved: false }),
  ];
  return group(
    // Stone nave with pitched roof & chancel
    facet(box(x - 6, y - 5, 16, 9), STONE, false),
    facet([[x - 6, y - 5], [x + 2, y - 10], [x + 10, y - 5]], ROOF, false),
    // Square west belfry tower
    facet(box(x - 12, y - 13, 6.5, 17), STONE, false),
    pen([[x - 12, y + 4], [x - 12, y - 13], [x - 5.5, y - 13], [x - 5.5, y - 5], [x + 2, y - 10], [x + 10, y - 5], [x + 10, y + 4], [x - 12, y + 4]], 0.95, { tint: INK, press: [1, 1], curved: false }),
    pen([[x - 8.8, y - 13], [x - 8.8, y - 18.5]], 0.9, { tint: INK, press: [1, 1], curved: false }),
    pen([[x - 11.2, y - 16.4], [x - 6.4, y - 16.4]], 0.9, { tint: INK, press: [1, 1], curved: false }),
    // Low dry-stone kirkyard wall corner around the three headstones next the moor
    pen([[gx - 12, gy - 7], [gx + 11, gy - 6.5], [gx + 12, gy + 7], [gx - 11, gy + 7.5]], 0.9, { tint: WALL, press: [1, 1], curved: false }),
    stone(-5.5, 0),
    stone(0, 0.5),
    stone(5.5, 0),
  );
}

function parkGate([x, y]) {
  return group(
    facet(box(x - 9, y - 5, 7, 7), MANOR, false),
    pen([[x - 9, y + 2], [x - 9, y - 5], [x - 2, y - 5], [x - 2, y + 2], [x - 9, y + 2]], 0.85, { tint: INK, press: [1, 1], curved: false }),
    facet(box(x + 2, y - 4, 3.2, 6), STONE, false),
    facet(box(x + 8, y - 4, 3.2, 6), STONE, false),
    pen([[x + 2, y - 4], [x + 5.2, y - 4], [x + 5.2, y + 2], [x + 2, y + 2], [x + 2, y - 4]], 0.75, { tint: INK, press: [1, 1], curved: false }),
    pen([[x + 8, y - 4], [x + 11.2, y - 4], [x + 11.2, y + 2], [x + 8, y + 2], [x + 8, y - 4]], 0.75, { tint: INK, press: [1, 1], curved: false }),
  );
}

function thrushcrossGrange([x, y]) {
  // Georgian valley manor house + generous landscaped lawn clearing inside the wooded park
  return group(
    facet(ring(x, y + 4, 34, 22, 18), "#ebe1c6"),
    facet(box(x - 13, y - 7, 26, 11), MANOR, false),
    facet(box(x - 16, y - 4, 5, 10), MANOR, false),
    facet(box(x + 11, y - 4, 5, 10), MANOR, false),
    facet([[x - 14, y - 7], [x - 9, y - 12], [x + 9, y - 12], [x + 14, y - 7]], ROOF, false),
    pen([[x - 16, y + 6], [x - 16, y - 4], [x - 13, y - 4], [x - 13, y - 7], [x - 9, y - 12], [x + 9, y - 12], [x + 13, y - 7], [x + 13, y - 4], [x + 16, y - 4], [x + 16, y + 6], [x + 11, y + 6], [x + 11, y + 4], [x - 11, y + 4], [x - 11, y + 6], [x - 16, y + 6]], 1.0, { tint: INK, press: [1, 1], curved: false }),
  );
}

// Fine scale-bar tick risers at 0, 1, 2, 3, 4 miles.
function scaleTicks(x, y, w, n = 4) {
  const out = [];
  for (let i = 0; i <= n; i++) {
    const px = round(x + (w * i) / n);
    out.push(pen([[px, y - 3.5], [px, y + 8.5]], i % 2 === 0 ? 1.0 : 0.7, { tint: INK, press: [1, 1], curved: false }));
  }
  return group(out);
}

// Crisp vector "N" above the compass rose.
function northGlyph([cx, cy], r) {
  const y = cy - r - 12, h = 10, w = 7;
  return group(
    pen([[cx - w / 2, y + h / 2], [cx - w / 2, y - h / 2]], 1.5, { tint: INK, press: [1, 1], curved: false }),
    pen([[cx - w / 2, y - h / 2], [cx + w / 2, y + h / 2]], 1.6, { tint: INK, press: [1, 1], curved: false }),
    pen([[cx + w / 2, y + h / 2], [cx + w / 2, y - h / 2]], 1.5, { tint: INK, press: [1, 1], curved: false }),
  );
}

function landmarks(spot) {
  return group(
    penistoneCrags(spot["penistone-crags"], spot["fairy-cave"]),
    wutheringHeights(spot["wuthering-heights"]),
    theNab(spot["the-nab"]),
    guidePost(spot["sand-pillar-guidepost"]),
    gimmertonVillage(spot["gimmerton-village"]),
    gimmertonKirk(spot["gimmerton-kirk"], spot["three-headstones"]),
    parkGate(spot["thrushcross-park"]),
    thrushcrossGrange(spot["thrushcross-grange"]),
    brokenRing(spot["blackhorse-marsh"][0], spot["blackhorse-marsh"][1], 68, 42, { on: 8, off: 6, w: 1.2, tint: SEPIA, steps: 48 }),
    offEdgeArrow(spot["liverpool"], 180),
    offEdgeArrow(spot["london-and-south"], 90),
    offEdgeArrow(spot["roadside-public-house"], 0),
  );
}

module.exports = {
  contours,
  quarryPits,
  limedStones,
  landmarks,
  brokenRing,
  scaleTicks,
  northGlyph,
};
