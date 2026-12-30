// Archival museum-print cosmographic vertical elevation artwork for wizard-knight-worlds
// ("One World Is Another's Sky", standard: 3).
// Renders cleanly across Mythograph's shared Folio (Parchment), Blueprint (Relief), and Ink styles
// AND identically between static SVG plates and interactive Canvas2D desktop/phone readers:
//   - horizon: 960 (zero dark full-bleed backdrops, zero cartoon cast.js figures, sOf = 0)
//   - Seven diminishing stacked cosmographic tiers (Elysion -> Kleos -> Skai -> Mythgarthr ->
//     Aelfrice -> Muspel -> Niflheim), plus strictly clamped outer insets for Dream, America & Old Night
//   - Explicit geometric stepped masonry/timber stair flights (Canvas2D-identical treads)
//   - Organic multi-lobed architectural woodland clusters (zero geometric lollipop trees)
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { group, shape, line, place, smooth, ring, arc, box, times, dice, rad } = K;
const { facet, pen, strokes, joined, diamond } = P;

// High-to-mid-luma archival museum pigment palette (harmonized across Folio, Blueprint & Ink).
// Open interiors & title-bearing surfaces use native style fills (tint = null) so Blueprint
// keeps crisp white-on-navy text, Folio warm dark-on-parchment, and Ink crisp black-on-white.
const PAL = {
  rockOuter: "#cfc0a4",
  rockDeep: "#b4a182",
  rockBasalt: "#9d8e7e",
  stoneLit: "#efe3c8",
  stoneMid: "#dfd0b0",
  stoneShd: "#c4b08c",
  stoneCool: "#bcc5cf",
  stoneSlate: "#9ba6b4",

  tileRoof: "#bf6f4e",
  opalLit: "#dfa06c",
  opalMid: "#c6714c",
  lavaLit: "#e6b46c",
  lavaMid: "#cf7d4a",
  goldTrim: "#d6a94e",

  cloudLit: "#f3ece0",
  cloudMid: "#dce4ec",
  iceLit: "#dde9f0",
  iceMid: "#b4cddc",
  waterMid: "#82aebc",

  leafLt: "#c2d2ad",
  leafMd: "#a4bc92",
  leafDk: "#88a27c",
  meadowLit: "#dce3be",
  timberMid: "#a6855c",
  timberDk: "#846646",
};

const CX = 700;

function archPts(x0, x1, yEdge, sag, n = 19) {
  return times(n, (i) => {
    const t = i / (n - 1);
    const u = (t - 0.5) * 2;
    return [x0 + (x1 - x0) * t, yEdge + sag * (1 - u * u)];
  });
}

// Notched 8-corner archival plaque / inset frame (adapts natively across Folio, Blueprint, Ink).
function chamferFrame(x, y, w, h, c = 8, kind = "cutaway", tint = null, hatch = null) {
  const outer = [
    [x + c, y], [x + w - c, y], [x + w, y + c], [x + w, y + h - c],
    [x + w - c, y + h], [x + c, y + h], [x, y + h - c], [x, y + c],
  ];
  const d = 4.2;
  const inner = [
    [x + c + 1.5, y + d], [x + w - c - 1.5, y + d], [x + w - d, y + c + 1.5], [x + w - d, y + h - c - 1.5],
    [x + w - c - 1.5, y + h - d], [x + c + 1.5, y + h - d], [x + d, y + h - c - 1.5], [x + d, y + c + 1.5],
  ];
  const pins = [
    [x + c, y + c], [x + w - c, y + c], [x + w - c, y + h - c], [x + c, y + h - c],
  ].map(([px, py]) => diamond(px, py, 2.2, 2.2));
  return group(
    shape(outer, kind, tint, hatch),
    pen([...outer, outer[0]], 1.35, { press: [1, 1], curved: false }),
    pen([...inner, inner[0]], 0.65, { press: [1, 1], curved: false }),
    facet(joined(pins), PAL.goldTrim, false),
  );
}

// Clean wave-topped native water polygon (tapered foot hugs battered rock walls with zero upright-cut warnings).
function waterBasin(x0, x1, yTop, yBot, tint = null, swell = 1.6) {
  const n = Math.max(8, Math.round((x1 - x0) / 28));
  const top = times(n + 1, (i) => [
    x0 + ((x1 - x0) * i) / n,
    yTop + (i === 0 || i === n ? 0 : Math.sin(i * 1.45) * swell),
  ]);
  const bot = [[x1 - 6, yBot], [x0 + (x1 - x0) * 0.66, yBot], [x0 + (x1 - x0) * 0.33, yBot], [x0 + 6, yBot]];
  return group(
    shape([...top, ...bot], "water", tint, "wave"),
    pen(top, 0.9, { press: [0.8, 0.8] }),
  );
}

// Explicit geometric stepped flight (solid masonry/timber stringer + crisp riser/tread pen outline).
// Renders 100% identically in static SVG plates AND interactive Canvas2D desktop/phone readers!
function steppedFlight(x0, y0, x1, y1, steps = 8, { depth = 7.5, tint = PAL.stoneMid, hatch = null } = {}) {
  const dx = (x1 - x0) / steps;
  const dy = (y1 - y0) / steps;
  const goingUp = y1 < y0;
  const top = [[x0, y0]];
  for (let i = 0; i < steps; i++) {
    const ax = x0 + dx * i, ay = y0 + dy * i;
    const bx = x0 + dx * (i + 1), by = y0 + dy * (i + 1);
    if (goingUp) {
      top.push([ax, by], [bx, by]);
    } else {
      top.push([bx, ay], [bx, by]);
    }
  }
  const poly = [...top, [x1, y1 + depth], [x0, y0 + depth]];
  return group(
    shape(poly, "masonry", tint, hatch),
    pen(top, 1.2, { press: [1, 1], curved: false }),
    pen([[x0, y0 + depth], [x1, y1 + depth]], 0.9, { press: [1, 1], curved: false }),
  );
}

// Organic multi-lobed architectural broadleaf tree (tapered trunk + scalloped lobed foliage cluster).
function woodlandTree(x, y, { h = 30, rx = 12, ry = 10, tint = PAL.leafMd, hiTint = PAL.leafLt, seed = 7 } = {}) {
  const rnd = dice(seed);
  const trunkTop = y - h * 0.56;
  const tw = Math.max(1.4, rx * 0.14);
  const trunk = [
    [x - tw * 1.45, y + 1.5], [x - tw * 0.75, y - h * 0.18], [x - tw * 0.55, trunkTop],
    [x + tw * 0.55, trunkTop], [x + tw * 0.75, y - h * 0.18], [x + tw * 1.45, y + 1.5],
  ];
  const cy = y - h * 0.68;
  const lobes = 7 + (seed % 3);
  const canopy = times(lobes, (i) => {
    const ang = (i / lobes) * 360 + rnd(-10, 10);
    const rScale = 0.72 + rnd(0, 0.18);
    const lx = x + rx * rScale * Math.cos(rad(ang));
    const ly = cy + ry * rScale * Math.sin(rad(ang));
    return arc(lx, ly, rx * (0.34 + rnd(0, 0.08)), ry * (0.36 + rnd(0, 0.08)), ang - 68, ang + 68, 3);
  }).flat();
  const hiLobes = 5;
  const hiCrown = times(hiLobes, (i) => {
    const ang = (i / hiLobes) * 360 + rnd(-12, 12);
    const lx = x - rx * 0.24 + rx * 0.34 * Math.cos(rad(ang));
    const ly = cy - ry * 0.2 + ry * 0.3 * Math.sin(rad(ang));
    return arc(lx, ly, rx * 0.22, ry * 0.22, ang - 60, ang + 60, 2);
  }).flat();
  return group(
    shape(trunk, "roof", PAL.timberDk, null),
    strokes([
      [[x, trunkTop + 4], [x - rx * 0.32, cy + ry * 0.1]],
      [[x, trunkTop + 3], [x + rx * 0.28, cy + ry * 0.06]],
    ], 0.9),
    shape(canopy, "interior", tint, "diagonal"),
    facet(hiCrown, hiTint, false),
    line([...canopy, canopy[0]], 0.85, "wall"),
  );
}

// Organic slender cypress / conifer tree with irregular notched boughs (for Dream meadow).
function cypressTree(x, y, { h = 28, w = 8, tint = PAL.leafDk, seed = 3 } = {}) {
  const rnd = dice(seed);
  const pts = [
    [x - w * 0.2, y - 3],
    [x - w * 0.56, y - h * 0.26],
    [x - w * 0.38, y - h * 0.34],
    [x - w * (0.5 + rnd(-0.06, 0.06)), y - h * 0.56],
    [x - w * 0.28, y - h * 0.66],
    [x - w * 0.32, y - h * 0.82],
    [x + rnd(-0.6, 0.6), y - h],
    [x + w * 0.34, y - h * 0.8],
    [x + w * 0.24, y - h * 0.64],
    [x + w * (0.52 + rnd(-0.06, 0.06)), y - h * 0.52],
    [x + w * 0.34, y - h * 0.32],
    [x + w * 0.54, y - h * 0.22],
    [x + w * 0.2, y - 3],
  ];
  return group(
    pen([[x, y + 1], [x, y - 5]], 1.4, { press: [1, 0.8], curved: false }),
    shape(pts, "interior", tint, "diagonal"),
    pen([...pts, pts[0]], 0.85, { press: [0.9, 0.9], curved: false }),
  );
}

// Layer 1: Upper celestial vault bands — Elysion (I), Kleos (II), and Skai (III).
function drawUpperHeavens() {
  const parts = [];

  const zenithTop = archPts(152, 1248, 66, -42, 25);
  const elysionDiv = archPts(136, 1264, 72, -10, 21);
  const kleosDiv = archPts(112, 1288, 114, -10, 23);
  const skaiFloor = archPts(112, 1288, 212, -12, 25);

  // Elysion zenith crown (native cutaway fill guarantees high-contrast lettering in Blueprint!)
  parts.push(
    shape([...zenithTop, ...elysionDiv.slice().reverse()], "cutaway", null, null),
    pen(zenithTop, 1.4, { press: [0.9, 0.9] }),
    ...times(19, (i) => {
      const x = 196 + i * 56;
      if (Math.abs(x - CX) < 92) return null;
      const u = (x - CX) / 548;
      const y0 = 66 - 42 * (1 - u * u) + 2;
      const y1 = 72 - 10 * (1 - u * u) - 2;
      return line([[x, y0], [x, Math.min(y1, y0 + (i % 2 === 0 ? 11 : 6))]], 0.7, "wall");
    }),
  );

  // Kleos terrace band with fine double architectural cornice molding
  parts.push(
    shape([...elysionDiv, ...kleosDiv.slice().reverse()], "cutaway", null, null),
    pen(elysionDiv, 1.1, { press: [0.9, 0.9] }),
    line(elysionDiv.map(([x, y]) => [x, y + 3.4]), 0.65, "guide"),
    line([[168, 92], [588, 86]], 0.55, "guide"),
    line([[812, 86], [1232, 92]], 0.55, "guide"),
  );

  // Skai open cloud-vault chamber
  parts.push(
    shape([...kleosDiv, ...skaiFloor.slice().reverse()], "cutaway", null, null),
    pen(kleosDiv, 1.2, { press: [0.9, 0.9] }),
  );

  // Drafted Skai cloud-meadow terraces strictly clamped inside Skai outer walls (x = 114..1286)!
  // Open smooth() on ridge top only — NEVER closed smooth() around corners, preventing overshoot!
  const leftCloudTop = smooth([
    [114, 209], [142, 195], [192, 188], [254, 187], [326, 191], [398, 195], [476, 190], [548, 195], [608, 203],
  ], 14, false);
  const rightCloudTop = smooth([
    [790, 203], [852, 193], [924, 187], [1002, 188], [1082, 186], [1160, 190], [1232, 197], [1286, 209],
  ], 14, false);
  parts.push(
    shape([...leftCloudTop, [608, 207], [114, 211]], "masonry", PAL.cloudLit, "horizontal"),
    shape([...rightCloudTop, [1286, 211], [790, 207]], "masonry", PAL.cloudLit, "horizontal"),
    pen(leftCloudTop, 0.9, { press: [0.9, 0.9] }),
    pen(rightCloudTop, 0.9, { press: [0.9, 0.9] }),
    pen(skaiFloor, 1.35, { press: [1, 1] }),
  );

  // Architectural Spring Mimir (stone fountain basin & rising water jets at [242, 186])
  const mx = 242, my = 186;
  parts.push(
    shape(ring(mx, my, 30, 8, 14), "masonry", PAL.stoneLit, null),
    shape(ring(mx, my - 1, 22, 5.2, 12), "water", null, "wave"),
    pen([[mx - 8, my - 3], [mx - 10, my - 14]], 1.0, { press: [0.8, 0.4] }),
    pen([[mx, my - 4], [mx, my - 17]], 1.1, { press: [0.8, 0.4] }),
    pen([[mx + 8, my - 3], [mx + 10, my - 14]], 1.0, { press: [0.8, 0.4] }),
  );

  // Architectural Valfather's Castle (star-spired flying citadel centered at [494, 166])
  const vx = 494, vy = 166;
  const spire = (deg, len, halfW, tint = PAL.stoneLit) =>
    place(
      group(
        shape([[-halfW, 0], [-halfW * 0.8, -len], [halfW * 0.8, -len], [halfW, 0]], "masonry", tint, null),
        shape([[-halfW * 1.3, -len], [0, -len - 11], [halfW * 1.3, -len]], "roof", PAL.stoneSlate, null),
      ),
      vx,
      vy,
      { turn: deg },
    );
  parts.push(
    spire(-126, 17, 3.8, PAL.stoneMid),
    spire(126, 17, 3.8, PAL.stoneMid),
    spire(-54, 21, 4.2, PAL.stoneLit),
    spire(54, 21, 4.2, PAL.stoneLit),
    spire(-90, 24, 4.4, PAL.stoneLit),
    spire(90, 24, 4.4, PAL.stoneLit),
    spire(180, 18, 4.0, PAL.stoneMid),
    shape([
      [vx - 15, vy - 10], [vx - 10, vy - 10], [vx - 10, vy - 14], [vx - 4, vy - 14], [vx - 4, vy - 10],
      [vx + 4, vy - 10], [vx + 4, vy - 14], [vx + 10, vy - 14], [vx + 10, vy - 10], [vx + 15, vy - 10],
      [vx + 13, vy + 11], [vx - 13, vy + 11],
    ], "masonry", PAL.stoneLit, "brick"),
    spire(0, 26, 4.8, PAL.stoneLit),
    pen([[vx, vy - 37], [vx, vy - 46]], 0.9, { press: [1, 1], curved: false }),
    shape([[vx, vy - 46], [vx + 10, vy - 44], [vx, vy - 41]], "roof", PAL.tileRoof, null),
  );

  // Subtle architectural cloud-ridge drafting arcs on eastern Skai
  parts.push(
    line(smooth([[860, 174], [936, 166], [1018, 172], [1100, 168]], 16), 0.75, "guide"),
    line(smooth([[920, 184], [1024, 178], [1148, 184]], 16), 0.7, "guide"),
  );

  return group(parts);
}

// Layer 2: Battered stepped geological rock cross-section walls framing Mythgarthr, Aelfrice, Muspel & Niflheim.
function drawSteppedWellSection() {
  const parts = [];

  const wellCavity = [
    [176, 212], [1224, 212],
    [1202, 402], [1156, 402],
    [1132, 648], [996, 648],
    [974, 804], [864, 804],
    [848, 926], [552, 926],
    [536, 804], [426, 804],
    [404, 648], [268, 648],
    [244, 402], [198, 402],
  ];
  parts.push(shape(wellCavity, "cutaway", null, null));

  const leftOuter = [
    [62, 212], [68, 304], [78, 398], [102, 488], [134, 572],
    [182, 654], [244, 730], [326, 796], [420, 856], [492, 906], [534, 938],
  ];
  const leftInner = [
    [552, 926], [536, 804], [426, 804], [404, 648], [268, 648],
    [244, 402], [198, 402], [176, 212],
  ];

  // Right rock flank starts at y = 276 on the far east so "Mountain of Fire" sits in clean open sky!
  const rightOuter = [
    [1340, 276], [1330, 344], [1320, 398], [1298, 488], [1266, 572],
    [1218, 654], [1156, 730], [1074, 796], [980, 856], [908, 906], [866, 938],
  ];
  const rightInner = [
    [848, 926], [864, 804], [974, 804], [996, 648], [1132, 648],
    [1156, 402], [1202, 402], [1224, 276],
  ];

  parts.push(
    shape([...leftOuter, ...leftInner], "foundation", PAL.rockOuter, "diagonal"),
    shape([...rightOuter, ...rightInner], "foundation", PAL.rockOuter, "diagonal"),
  );

  // Deeper basaltic lower strata bands (y = 648..938)
  const leftDeep = [
    [182, 654], [244, 730], [326, 796], [420, 856], [492, 906], [534, 938],
    [552, 926], [536, 804], [426, 804], [404, 648], [268, 648],
  ];
  const rightDeep = leftDeep.map(([x, y]) => [2 * CX - x, y]);
  parts.push(
    shape(leftDeep, "foundation", PAL.rockDeep, "cross"),
    shape(rightDeep, "foundation", PAL.rockDeep, "cross"),
  );

  // Bedrock foundation plinth beneath Niflheim
  parts.push(shape([[534, 938], [552, 926], [848, 926], [866, 938]], "foundation", PAL.rockBasalt, "cross"));

  parts.push(
    pen(leftOuter, 1.35, { press: [1, 1], curved: false }),
    pen(rightOuter, 1.35, { press: [1, 1], curved: false }),
    pen(leftInner, 1.4, { press: [1, 1], curved: false }),
    pen(rightInner, 1.4, { press: [1, 1], curved: false }),
  );

  // Horizontal world-tier deck slabs — intentionally OPEN at real physical passages:
  //   - y = 402 open across Tower of Glas (556..580) & Thortower eastern stairwell (1156..1202)
  //   - y = 648 open across Kulili's deep sea mouth (268..404) & Sulfurous Crevice (1044..1072)
  //   - y = 804 open across Muspel->Niflheim abyssal chasm (764..812)
  for (const [x0, x1, y] of [
    [198, 556, 402], [580, 1156, 402],
    [404, 1044, 648], [1072, 1132, 648],
    [426, 764, 804], [812, 974, 804],
  ]) {
    parts.push(line([[x0, y], [x1, y]], 2.1, "deck"));
  }

  // Engraved tier level index ticks along the outer margins
  const marginTicks = [46, 88, 152, 304, 524, 726, 866].flatMap((ty) => [
    [[22, ty], [35, ty]],
    [[1365, ty], [1378, ty]],
  ]);
  parts.push(
    line([[28.5, 36], [28.5, 896]], 0.7, "guide"),
    line([[1371.5, 36], [1371.5, 896]], 0.7, "guide"),
    strokes(marginTicks, 0.9),
  );

  return group(parts);
}

// Layer 3: Mythgarthr (Tier IV, y = 212..402).
function drawMythgarthr() {
  const parts = [];

  parts.push(waterBasin(196, 676, 370, 400, null, 1.5));

  // Drafted reference sailing ship on the Western Sea (x = 408, y = 370)
  const sx = 408, sy = 370;
  parts.push(
    shape([[sx - 18, sy - 4], [sx - 14, sy + 2], [sx + 13, sy + 2], [sx + 18, sy - 5], [sx, sy - 3]], "roof", PAL.timberDk, null),
    pen([[sx, sy - 3], [sx, sy - 28]], 1.1, { press: [1, 0.7], curved: false }),
    shape([[sx - 9, sy - 9], [sx - 11, sy - 18], [sx - 7, sy - 25], [sx + 7, sy - 25], [sx + 10, sy - 18], [sx + 8, sy - 9]], "masonry", PAL.stoneLit, null),
  );

  // Celidon rising coast, pastures, and eastern hills (x = 668..1202, y = 344..400)
  const celidonTop = smooth([
    [666, 372], [692, 364], [734, 362], [790, 366], [856, 360],
    [926, 354], [998, 352], [1072, 356], [1144, 360], [1202, 366],
  ], 16);
  parts.push(
    shape([...celidonTop, [1202, 400], [666, 400]], "masonry", PAL.meadowLit, "horizontal"),
    pen(celidonTop, 1.0, { press: [0.8, 0.8] }),
  );

  // Distant engraved northern mountain silhouette behind Celidon
  const farPeaks = [
    [704, 362], [736, 326], [764, 344], [802, 316], [838, 342],
    [876, 322], [912, 348], [942, 354],
  ];
  parts.push(
    shape([...farPeaks, [942, 362], [704, 362]], "masonry", PAL.stoneCool, "diagonal"),
    pen(farPeaks, 0.85, { press: [0.8, 0.8] }),
  );

  // Bluestone Island (rocky crag + ruined stone keep at [268, 370])
  const bx = 268, by = 370;
  parts.push(
    shape([
      [bx - 42, by + 2], [bx - 34, by - 14], [bx - 16, by - 22], [bx + 14, by - 21],
      [bx + 34, by - 12], [bx + 40, by + 2],
    ], "foundation", PAL.stoneSlate, "diagonal"),
    shape([
      [bx - 19, by - 20], [bx - 19, by - 40], [bx - 12, by - 38], [bx - 8, by - 44],
      [bx - 3, by - 34], [bx + 6, by - 35], [bx + 12, by - 40], [bx + 18, by - 29],
      [bx + 18, by - 19],
    ], "masonry", PAL.stoneLit, "brick"),
  );

  // Isle of Glas (garden island crowning Tower of Glas at [568, 368] with organic woodland trees)
  const gx = 568, gy = 368;
  parts.push(
    shape([
      [gx - 54, gy + 2], [gx - 38, gy - 8], [gx, gy - 13], [gx + 38, gy - 8],
      [gx + 54, gy + 2], [gx + 30, gy + 12], [gx - 30, gy + 12],
    ], "masonry", PAL.leafLt, "horizontal"),
    shape(ring(gx + 28, gy - 2, 11, 3.6, 10), "water", null, "wave"),
    woodlandTree(gx - 34, gy - 3, { h: 22, rx: 9, ry: 7.5, tint: PAL.leafMd, hiTint: PAL.leafLt, seed: 21 }),
    woodlandTree(gx - 17, gy - 5, { h: 26, rx: 10.5, ry: 8.5, tint: PAL.leafDk, hiTint: PAL.leafMd, seed: 22 }),
    woodlandTree(gx + 11, gy - 4, { h: 23, rx: 9.2, ry: 7.5, tint: PAL.leafMd, hiTint: PAL.leafLt, seed: 23 }),
  );

  // Bold Berthold's Hut ([726, 362])
  const hx = 726, hy = 362;
  parts.push(
    shape([[hx - 14, hy], [hx - 11, hy - 12], [hx, hy - 20], [hx + 11, hy - 12], [hx + 14, hy]], "roof", PAL.timberMid, "diagonal"),
    shape([[hx - 3, hy], [hx - 3, hy - 9], [hx + 3, hy - 9], [hx + 3, hy]], "interior", PAL.stoneLit, null),
  );

  // The Winged Man's Pool ([816, 366]) framed by organic woodland trees
  const px = 816, py = 366;
  parts.push(
    woodlandTree(px - 23, py - 2, { h: 25, rx: 10.5, ry: 8.5, tint: PAL.leafDk, hiTint: PAL.leafMd, seed: 31 }),
    woodlandTree(px + 23, py - 2, { h: 23, rx: 9.5, ry: 8.0, tint: PAL.leafMd, hiTint: PAL.leafLt, seed: 32 }),
    shape(ring(px, py + 1, 18, 4.8, 12), "water", null, "wave"),
  );

  // Garvaon's Pavilion ([896, 355])
  const vx = 896, vy = 355;
  parts.push(
    shape([[vx - 13, vy], [vx - 15, vy - 12], [vx, vy - 26], [vx + 15, vy - 12], [vx + 13, vy]], "masonry", PAL.stoneLit, null),
    shape([[vx - 15, vy - 12], [vx, vy - 26], [vx + 15, vy - 12]], "roof", PAL.stoneSlate, null),
    pen([[vx, vy - 26], [vx, vy - 34]], 0.9, { press: [1, 1], curved: false }),
    shape([[vx, vy - 34], [vx + 9, vy - 32], [vx, vy - 30]], "roof", PAL.goldTrim, null),
  );

  // Grotto of the Griffin (carved cliff arch & well basin at [994, 354])
  const rx = 994, ry = 354;
  parts.push(
    shape([
      [rx - 32, ry + 4], [rx - 28, ry - 20], [rx - 14, ry - 36], [rx, ry - 42],
      [rx + 14, ry - 36], [rx + 28, ry - 20], [rx + 32, ry + 4],
    ], "masonry", PAL.stoneMid, "diagonal"),
    shape([
      [rx - 12, ry + 4], [rx - 12, ry - 12], [rx, ry - 22], [rx + 12, ry - 12], [rx + 12, ry + 4],
    ], "cutaway", null, null),
    shape([[rx - 3, ry - 28], [rx + 3, ry - 28], [rx + 2, ry - 21], [rx - 2, ry - 21]], "masonry", PAL.stoneLit, null),
    shape(ring(rx - 24, ry + 12, 12, 4, 10), "water", null, "wave"),
  );

  // Thortower (multi-turret fortress with an open stair archway leading into its eastern dungeon shaft)
  const tx = 1106, ty = 358;
  const turret = (dx, hw, h, cap) => group(
    shape([[tx + dx - hw, ty], [tx + dx - hw, ty - h], [tx + dx + hw, ty - h], [tx + dx + hw, ty]], "masonry", PAL.stoneLit, "brick"),
    shape([[tx + dx - hw * 1.25, ty - h], [tx + dx, ty - h - cap], [tx + dx + hw * 1.25, ty - h]], "roof", PAL.stoneSlate, null),
  );
  parts.push(
    turret(-21, 5.5, 36, 12),
    turret(21, 5.5, 38, 12),
    shape([[tx - 21, ty], [tx - 21, ty - 24], [tx + 21, ty - 24], [tx + 21, ty]], "masonry", PAL.stoneMid, "brick"),
    turret(-8, 6, 48, 14),
    turret(9, 7.5, 64, 18),
    shape([[tx - 6, ty], [tx - 6, ty - 11], [tx, ty - 15], [tx + 6, ty - 11], [tx + 6, ty]], "cutaway", null, null),
    pen([[tx + 9, ty - 82], [tx + 9, ty - 92]], 0.9, { press: [1, 1], curved: false }),
    shape([[tx + 9, ty - 92], [tx + 20, ty - 90], [tx + 9, ty - 87]], "roof", PAL.tileRoof, null),
    // Stepped stone corridor threshold connecting Thortower east gate into the descending dungeon stairwell
    shape([[1132, 360], [1166, 362], [1192, 400], [1156, 400], [1132, 378]], "cutaway", null, null),
  );

  // Mountain of Fire (stratified volcano cone with Round Tower bastion on shoulder, crater at [1238, 288])
  const fx = 1238, fy = 400;
  parts.push(
    shape([
      [fx - 64, fy], [fx - 44, fy - 42], [fx - 26, fy - 86], [fx - 12, fy - 112],
      [fx + 12, fy - 112], [fx + 28, fy - 82], [fx + 48, fy - 38], [fx + 64, fy],
    ], "foundation", PAL.rockBasalt, "diagonal"),
    shape([
      [fx - 22, fy - 92], [fx - 12, fy - 112], [fx - 4, fy - 112], [fx - 8, fy - 94], [fx - 15, fy - 98],
    ], "interior", PAL.cloudLit, null),
    shape([
      [fx + 4, fy - 112], [fx + 12, fy - 112], [fx + 22, fy - 92], [fx + 14, fy - 96], [fx + 8, fy - 92],
    ], "interior", PAL.cloudLit, null),
    shape(box(fx - 56, fy - 40, 14, 24), "masonry", PAL.stoneLit, "brick"),
    shape(box(fx - 58, fy - 44, 18, 4), "masonry", PAL.stoneMid, null),
    line(smooth([[fx, fy - 114], [fx + 10, fy - 126], [fx + 28, fy - 134]], 8), 0.85, "guide"),
    line(smooth([[fx - 6, fy - 116], [fx + 4, fy - 130], [fx + 20, fy - 138]], 8), 0.7, "guide"),
  );

  return group(parts);
}

// Layer 4: Aelfrice (Tier V, y = 402..648) & rock-cut shafts with Canvas2D-explicit stepped stairs.
function drawAelfriceAndShafts() {
  const parts = [];

  // Inverted Mythgarthr horizon strip clinging to Aelfrice's ceiling ("One World Is Another's Sky")
  const ceilLine = smooth([
    [246, 404], [320, 416], [420, 420], [520, 416], [640, 412],
    [760, 418], [880, 422], [1000, 416], [1154, 404],
  ], 18);
  parts.push(
    shape([[246, 403], [1154, 403], ...ceilLine.slice().reverse()], "masonry", PAL.cloudMid, "horizontal"),
    pen(ceilLine, 0.75, { press: [0.8, 0.8] }),
    shape([[742, 416], [762, 429], [782, 418]], "masonry", PAL.stoneCool, null),
    shape([[778, 418], [802, 434], [826, 420]], "masonry", PAL.stoneCool, null),
    shape([[894, 421], [906, 432], [918, 420]], "interior", PAL.leafMd, null),
    shape([[930, 419], [944, 431], [958, 418]], "interior", PAL.leafLt, null),
  );

  // Sea of Aelfrice (native wave-hatched water) + continuous open mouth into Kulili's deep
  parts.push(waterBasin(266, 748, 604, 647, null, 1.8));
  const abyssPoly = smooth([
    [270, 647], [254, 672], [262, 718], [292, 764], [340, 780],
    [388, 766], [412, 728], [416, 682], [404, 647],
  ], 14, true);
  parts.push(
    shape(abyssPoly, "water", null, "wave"),
    pen(abyssPoly, 1.2, { press: [1, 1], curved: false }),
    line(smooth([[272, 688], [336, 696], [400, 688]], 12), 0.7, "guide"),
    line(smooth([[276, 732], [338, 740], [398, 730]], 12), 0.7, "guide"),
    // Garsecg's sea-cave recessed in the western abyss wall
    shape([[258, 684], [258, 666], [274, 660], [288, 668], [288, 684]], "cutaway", null, null),
  );

  // Aelfrice shore, woodland hills & Disiri's garden
  const aelfShore = smooth([
    [736, 610], [776, 606], [834, 600], [904, 588], [978, 594], [1048, 604], [1106, 612], [1132, 618],
  ], 16);
  parts.push(
    shape([...aelfShore, [1132, 647], [736, 647]], "masonry", PAL.leafLt, "horizontal"),
    pen(aelfShore, 1.0, { press: [0.8, 0.8] }),
  );

  // Organic multi-lobed architectural woodland cluster for the forest of Aelfrice
  const forestSpecs = [
    [856, 596, 26, 11.5, 9, PAL.leafMd, PAL.leafLt, 41],
    [886, 591, 34, 14.5, 11, PAL.leafDk, PAL.leafMd, 42],
    [920, 588, 39, 16.0, 12.5, PAL.leafDk, PAL.leafLt, 43],
    [955, 592, 31, 13.0, 10, PAL.leafMd, PAL.leafLt, 44],
    [984, 596, 26, 11.0, 9, PAL.leafDk, PAL.leafMd, 45],
  ];
  for (const [fx, fy, fh, rx, ry, tint, hiTint, seed] of forestSpecs) {
    parts.push(woodlandTree(fx, fy, { h: fh, rx, ry, tint, hiTint, seed }));
  }
  // Disiri's garden arched trellis bower ([1014, 602])
  parts.push(
    shape([[1004, 604], [1004, 590], [1014, 582], [1024, 590], [1024, 604]], "cutaway", null, null),
    pen([[1002, 604], [1002, 588], [1014, 579], [1026, 588], [1026, 604]], 1.0, { press: [1, 1], curved: false }),
  );

  // Central Monumental Spire: TOWER OF GLAS (x = 568, spanning y = 370..626)
  const tx = 568, tTop = 370, tFoot = 626;
  const rungSegs = [];
  for (let ry = tTop + 20; ry <= tFoot - 18; ry += 12) {
    rungSegs.push([[tx - 3.6, ry], [tx + 3.6, ry]]);
  }
  parts.push(
    shape([
      [tx - 82, tFoot + 6], [tx - 62, tFoot - 8], [tx - 24, tFoot - 12],
      [tx + 24, tFoot - 12], [tx + 54, tFoot - 5], [tx + 68, tFoot + 6],
    ], "foundation", PAL.opalMid, "diagonal"),
    shape([
      [tx - 12, tTop], [tx + 12, tTop], [tx + 18, (tTop + tFoot) * 0.5],
      [tx + 24, tFoot], [tx - 24, tFoot], [tx - 18, (tTop + tFoot) * 0.5],
    ], "masonry", PAL.opalLit, "brick"),
    facet([
      [tx + 2, tTop + 2], [tx + 11, tTop + 2], [tx + 17, (tTop + tFoot) * 0.5],
      [tx + 23, tFoot - 1], [tx + 4, tFoot - 1],
    ], PAL.opalMid, false),
    // Explicit Canvas2D-visible interior stair stringers & rungs inside the Tower of Glas
    strokes([
      [[tx - 3.6, tTop + 14], [tx - 3.6, tFoot - 14]],
      [[tx + 3.6, tTop + 14], [tx + 3.6, tFoot - 14]],
      ...rungSegs,
    ], 0.95),
    shape(box(tx + 14, 444, 11, 4), "masonry", PAL.stoneLit, null),
    shape(box(tx - 27, 514, 11, 4), "masonry", PAL.stoneLit, null),
    ...[418, 460, 504, 548, 588].map((wy) =>
      shape([[tx - 11, wy + 7], [tx - 11, wy - 2], [tx - 8.5, wy - 5], [tx - 6, wy - 2], [tx - 6, wy + 7]], "cutaway", null, null),
    ),
    // Explicit Canvas2D-identical stepped leaning fire-opal stair descending to the western sea-reef
    steppedFlight(tx - 78, 622, tx - 18, 558, 11, { depth: 6.5, tint: PAL.opalLit }),
  );

  // Rock-cut Chamber 1 (Left wall): PARKA'S CAVE + explicit stepped ascending rock stair
  const caveOuter = smooth([
    [130, 538], [126, 496], [152, 470], [194, 464], [234, 476],
    [258, 488], [258, 528], [224, 540], [174, 544],
  ], 12, true);
  parts.push(
    shape(caveOuter, "cutaway", null, null),
    shape([[140, 538], [148, 524], [236, 524], [244, 534], [174, 542]], "masonry", PAL.stoneMid, "horizontal"),
    line(smooth([[138, 498], [164, 476], [202, 472], [242, 486]], 10), 0.75, "guide"),
    pen(caveOuter, 1.25, { press: [1, 1], curved: false }),
    steppedFlight(206, 466, 252, 398, 9, { depth: 7, tint: PAL.stoneMid }),
  );

  // Rock-cut Shaft 2 (Right wall): THORTOWER'S ENDLESS STAIR (x = 1132..1202, y = 398..646)
  // Explicit stepped zigzag flights + stone landings + open lower archway onto Aelfrice shore!
  const stairShaft = [
    [1156, 398], [1202, 398], [1196, 646], [1132, 646], [1134, 594], [1148, 590],
  ];
  parts.push(
    shape(stairShaft, "cutaway", null, null),
    pen([[1156, 398], [1148, 590], [1134, 594]], 1.2, { press: [1, 1], curved: false }),
    pen([[1202, 398], [1196, 646], [1132, 646]], 1.25, { press: [1, 1], curved: false }),
    // Four explicit stepped stone flights with landings (100% crisp in SVG & Canvas2D!)
    steppedFlight(1160, 404, 1194, 446, 6, { depth: 7, tint: PAL.stoneMid }),
    shape(box(1186, 446, 12, 6), "masonry", PAL.stoneLit, null),
    steppedFlight(1192, 452, 1156, 496, 6, { depth: 7, tint: PAL.stoneMid }),
    shape(box(1152, 496, 12, 6), "masonry", PAL.stoneLit, null),
    steppedFlight(1158, 502, 1192, 548, 6, { depth: 7, tint: PAL.stoneMid }),
    shape(box(1184, 548, 12, 6), "masonry", PAL.stoneLit, null),
    steppedFlight(1190, 554, 1146, 608, 7, { depth: 7, tint: PAL.stoneMid }),
    shape(box(1134, 608, 22, 7), "masonry", PAL.stoneLit, null),
  );

  // Rock-cut Shaft 3 (Far right wall): MOUNTAIN OF FIRE VOLCANIC CONDUIT -> MUSPEL
  const pipeSpine = smooth([
    [1238, 294], [1240, 402], [1234, 514], [1202, 624], [1132, 706], [1046, 754], [976, 766],
  ], 18);
  const pipeCasing = K.ribbon(pipeSpine, 18, 30);
  const pipeCore = K.ribbon(pipeSpine, 8, 14);
  parts.push(
    shape(pipeCasing, "cutaway", PAL.lavaLit, null),
    facet(pipeCore, PAL.lavaMid, false),
    pen(K.offset(pipeSpine, 10), 1.15, { press: [1, 1] }),
    pen(K.offset(pipeSpine, -10), 1.15, { press: [1, 1] }),
  );

  // Rock-cut Shaft 4 (Lower right Aelfrice -> Muspel): SULFUROUS CREVICE with explicit stepped rock treads
  const crevPoly = [
    [1044, 646], [1072, 646], [1054, 686], [1024, 720], [982, 738],
    [984, 718], [1014, 702], [1036, 674],
  ];
  parts.push(
    shape(crevPoly, "cutaway", PAL.lavaLit, null),
    pen([[1044, 646], [1036, 674], [1014, 702], [984, 718]], 1.15, { press: [1, 1], curved: false }),
    pen([[1072, 646], [1054, 686], [1024, 720], [982, 738]], 1.15, { press: [1, 1], curved: false }),
    steppedFlight(1058, 650, 990, 724, 8, { depth: 6.5, tint: PAL.stoneMid }),
  );

  return group(parts);
}

// Layer 5: Muspel (Tier VI, y = 648..804) & Niflheim (Tier VII, y = 804..926).
function drawMuspelAndNiflheim() {
  const parts = [];

  // Muspel inverted Aelfrice ceiling ridge
  const mCeil = smooth([
    [406, 650], [490, 664], [590, 668], [700, 664], [810, 668], [910, 662], [994, 650],
  ], 18);
  parts.push(
    shape([[406, 649], [994, 649], ...mCeil.slice().reverse()], "masonry", PAL.stoneMid, "horizontal"),
    pen(mCeil, 0.8, { press: [0.8, 0.8] }),
  );

  // Muspel stepped basalt floor split cleanly around an open abyssal cleft (x = 764..812) down to Niflheim
  const mFloorLeft = smooth([
    [422, 770], [472, 760], [546, 772], [626, 764], [700, 774], [758, 768],
  ], 14);
  const mFloorRight = smooth([
    [818, 768], [866, 772], [928, 762], [978, 770],
  ], 10);
  parts.push(
    shape([...mFloorLeft, [766, 803], [426, 803]], "foundation", PAL.lavaLit, "horizontal"),
    shape([...mFloorRight, [974, 803], [810, 803]], "foundation", PAL.lavaLit, "horizontal"),
    pen(mFloorLeft, 1.15, { press: [1, 1] }),
    pen(mFloorRight, 1.15, { press: [1, 1] }),
    pen([[758, 768], [766, 804]], 1.15, { press: [1, 1], curved: false }),
    pen([[818, 768], [810, 804]], 1.15, { press: [1, 1], curved: false }),
    line(smooth([[454, 786], [516, 780], [576, 790]], 12), 1.1, "wall"),
    line(smooth([[636, 788], [696, 782], [748, 790]], 10), 1.1, "wall"),
    line(smooth([[834, 784], [894, 790], [948, 782]], 10), 1.1, "wall"),
  );

  // Niflheim: icy crystalline vault (x = 536..864, y = 804..926; icicles leave cleft x = 764..812 clear!)
  const icicleSpecs = [
    [568, 12, 26], [602, 16, 36], [642, 10, 20], [742, 11, 22], [830, 14, 30],
  ];
  for (const [ix, iw, ih] of icicleSpecs) {
    parts.push(
      shape([
        [ix - iw * 0.5, 805], [ix + iw * 0.5, 805], [ix + iw * 0.14, 805 + ih * 0.6],
        [ix, 805 + ih], [ix - iw * 0.18, 805 + ih * 0.55],
      ], "glass", PAL.iceLit, "diagonal"),
    );
  }
  parts.push(
    shape([[566, 906], [570, 862], [582, 854], [586, 906]], "glass", PAL.iceLit, "diagonal"),
    shape([[814, 906], [818, 854], [830, 862], [834, 906]], "glass", PAL.iceLit, "diagonal"),
  );

  // Niflheim frozen floor terrace & stepped ice throne dais
  const nFloor = [
    [550, 908], [596, 902], [642, 906], [700, 904], [758, 906], [804, 902], [850, 908],
    [848, 925], [552, 925],
  ];
  parts.push(
    shape(nFloor, "glass", PAL.iceMid, "horizontal"),
    pen(nFloor.slice(0, 7), 1.1, { press: [1, 1], curved: false }),
    shape([[658, 908], [666, 898], [734, 898], [742, 908]], "masonry", PAL.iceLit, null),
    shape([[678, 898], [682, 882], [700, 874], [718, 882], [722, 898]], "glass", PAL.iceLit, "diagonal"),
  );

  return group(parts);
}

// Layer 6: Outer archival insets (strictly clipped inside inner borders!) & museum title plaque.
function drawOuterInsetsAndPlaque() {
  const parts = [];

  // 1. Dream inset (x = 36..164, y = 250..356; inner border x = 40.2..159.8, y = 254.2..351.8)
  // Open smooth() ONLY on top ridge + straight inner-border foot => ZERO hill bulge outside frame!
  const dreamRidge = smooth([[43, 336], [64, 322], [96, 315], [130, 321], [157, 334]], 10, false);
  parts.push(
    chamferFrame(36, 250, 128, 106, 7, "cutaway", null, null),
    shape([...dreamRidge, [157, 344], [151, 350], [49, 350], [43, 344]], "masonry", PAL.leafLt, "horizontal"),
    pen(dreamRidge, 0.85, { press: [0.9, 0.9] }),
    cypressTree(66, 324, { h: 28, w: 8.5, tint: PAL.leafDk, seed: 51 }),
    cypressTree(78, 320, { h: 32, w: 9.5, tint: PAL.leafDk, seed: 52 }),
    cypressTree(128, 322, { h: 26, w: 8.2, tint: PAL.leafMd, seed: 53 }),
    line([[164, 316], [184, 316]], 0.9, "guide"),
  );

  // 2. The cabin in America inset (x = 36..206, y = 626..752; inner border x = 40.2..201.8, y = 630.2..747.8)
  // Strictly clamped meadow & organic autumn broadleaf trees (zero hill bulge, zero lollipops!)
  const americaRidge = smooth([[43, 736], [84, 728], [136, 728], [199, 736]], 12, false);
  parts.push(
    chamferFrame(36, 626, 170, 126, 8, "cutaway", null, null),
    shape([...americaRidge, [199, 740], [193, 746], [49, 746], [43, 740]], "masonry", PAL.meadowLit, "horizontal"),
    pen(americaRidge, 0.85, { press: [0.9, 0.9] }),
    shape(box(96, 706, 46, 24), "masonry", PAL.timberMid, "horizontal"),
    shape([[90, 706], [104, 690], [134, 690], [148, 706]], "roof", PAL.timberDk, "diagonal"),
    shape(box(126, 682, 7, 12), "masonry", PAL.stoneMid, null),
    shape(box(114, 714, 9, 16), "interior", PAL.stoneShd, null),
    shape(box(102, 714, 8, 8), "glass", PAL.cloudLit, null),
    woodlandTree(68, 732, { h: 35, rx: 13.5, ry: 11.5, tint: PAL.opalLit, hiTint: PAL.goldTrim, seed: 61 }),
    woodlandTree(170, 733, { h: 33, rx: 13.0, ry: 10.8, tint: PAL.goldTrim, hiTint: PAL.stoneLit, seed: 62 }),
    line(smooth([[206, 678], [232, 650], [262, 622]], 10), 0.9, "guide"),
  );

  // 3. Old Night outer void panel (native cutaway + cross hatch -> crisp bright white title in Blueprint!)
  parts.push(
    chamferFrame(1100, 788, 262, 126, 8, "cutaway", null, "cross"),
    line(arc(1100, 852, 86, 64, -55, 55, 12), 0.75, "guide"),
    line(arc(1100, 852, 138, 92, -40, 40, 12), 0.75, "guide"),
  );

  // 4. Notched archival museum title plaque (lower-left corner, x = 36..374, y = 840..936)
  parts.push(
    chamferFrame(36, 840, 338, 96, 8, "cutaway", null, null),
    pen([[74, 882], [336, 882]], 0.65, { press: [0.8, 0.8], curved: false }),
  );

  return group(parts);
}

function buildWorldsScene() {
  return group(
    drawUpperHeavens(),
    drawSteppedWellSection(),
    drawMythgarthr(),
    drawAelfriceAndShafts(),
    drawMuspelAndNiflheim(),
    drawOuterInsetsAndPlaque(),
  );
}

module.exports = { PAL, CX, buildWorldsScene };
