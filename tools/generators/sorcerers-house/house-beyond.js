// Clean museum-print framed architectural/spatial insets for the three eastern portal realms
// of The Black House (Goldwurm's Spire, Forest beyond the window, Manjushri's Shrine).
// High-to-mid-luma archival pigments & style-native engraved linework so Folio, Blueprint, and Ink
// all read crisply with ZERO dark diorama paint, ZERO folk.js cartoons, and ZERO K.belongs().
// Every landscape polygon & bridge is clipped strictly inside [x + 6, x + w - 6] x [y + 36, y + h - 6].
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { PAL, PLAN, inkBars, notchedBox } = require("./house-walls");
const { group, smooth, rough, ring, box, times, dice, shape, line, ribbon } = K;
const { facet, pen, joined, diamond } = P;

// Shared chamfered museum inset frame with double hairline rule & corner pins
function insetFrame(x, y, w, h, skyTint) {
  const c = 8, d = 4.5;
  const outer = notchedBox(x, y, w, h, c);
  const inner = [
    [x + c + 1.5, y + d], [x + w - c - 1.5, y + d], [x + w - d, y + c + 1.5], [x + w - d, y + h - c - 1.5],
    [x + w - c - 1.5, y + h - d], [x + c + 1.5, y + h - d], [x + d, y + h - c - 1.5], [x + d, y + c + 1.5],
  ];
  const pins = [
    [x + c, y + c], [x + w - c, y + c], [x + w - c, y + h - c], [x + c, y + h - c],
  ].map(([px, py]) => diamond(px, py, 2.2, 2.2));
  return {
    back: group(
      shape(outer, "cutaway", null, null),
      facet(box(x + 6, y + 36, w - 12, h - 42), skyTint, false),
    ),
    front: group(
      inkBars([[[x + 16, y + 36], [x + w - 16, y + 36]]], 0.75),
      pen([...outer, outer[0]], 1.4, { press: [1, 1], curved: false }),
      pen([...inner, inner[0]], 0.6, { press: [1, 1], curved: false }),
      facet(joined(pins), PAL.brassGold, false),
    ),
  };
}

// Inset I: Goldwurm's Spire seen from the small Attic dormer window
function drawSpireInset() {
  const { x, y, w, h } = PLAN.insets.spire;
  const frame = insetFrame(x, y, w, h, PAL.skyTint);
  const bot = y + h - 6;
  const xL = x + 6, xR = x + w - 6;

  const farHills = smooth([[xL, bot - 54], [x + 74, bot - 68], [x + 148, bot - 58], [x + 220, bot - 72], [xR, bot - 52]], 12);
  const midHill = smooth([[xL, bot - 34], [x + 82, bot - 44], [x + 140, bot - 64], [x + 198, bot - 42], [xR, bot - 30]], 12);
  const nearTreeLine = smooth([
    [xL, bot - 16], [x + 34, bot - 26], [x + 68, bot - 18], [x + 106, bot - 28],
    [x + 146, bot - 20], [x + 184, bot - 29], [x + 226, bot - 18], [xR, bot - 24],
  ], 10);

  const sx = x + 140, sBase = bot - 60, sTop = y + 50;
  const spireBody = [[sx - 8.5, sBase], [sx - 5.5, sTop + 34], [sx, sTop], [sx + 5.5, sTop + 34], [sx + 8.5, sBase]];

  return group(
    frame.back,
    facet([...farHills, [xR, bot], [xL, bot]], PAL.leafLt, false),
    pen(farHills, 0.75, { press: [0.85, 0.85] }),
    shape([...midHill, [xR, bot], [xL, bot]], "masonry", PAL.leafMd, "diagonal"),
    shape(spireBody, "masonry", PAL.stoneLit, null),
    facet([[sx, sTop], [sx + 5.5, sTop + 34], [sx + 8.5, sBase], [sx, sBase]], PAL.stoneShd, false),
    inkBars([
      [[sx - 4.2, sTop + 40], [sx + 4.2, sTop + 40]],
      [[sx - 6.0, sBase - 14], [sx + 6.0, sBase - 14]],
      [[sx - 0.5, sTop + 26], [sx - 0.5, sTop + 34]],
    ], 0.9),
    pen([...spireBody, spireBody[0]], 1.0, { press: [1, 1], curved: false }),
    facet([...nearTreeLine, [xR, bot], [xL, bot]], PAL.leafDk, false),
    pen(nearTreeLine, 0.8, { press: [0.85, 0.85] }),
    // High-contrast stepped architectural threshold connector ("cable" -> bright gold in Blueprint, charcoal in Ink!)
    line([[1066, 182], [1082, 182], [1082, 128], [x, 128]], 1.15, "cable"),
    frame.front,
  );
}

// Inset II: Ancient Primeval Forest outside the Master Bedroom window
function drawForestInset() {
  const { x, y, w, h } = PLAN.insets.forest;
  const frame = insetFrame(x, y, w, h, PAL.turfLit);
  const bot = y + h - 6, top = y + 36;
  const xL = x + 6, xR = x + w - 6;
  const rnd = dice(19);

  // Monumental ancient timber trunks with organic varied leans & buttresses (zero identical repeated stamps)
  const trunk = (tx, tw, tint, detail = true, lean = 0, flare = 1.32) => {
    const poly = [
      [tx - tw * (flare + 0.08), bot], [tx - tw * 0.72, bot - 22 - lean * 2], [tx - tw * 0.54 + lean, top],
      [tx + tw * 0.54 + lean, top], [tx + tw * 0.74, bot - 24 + lean * 2], [tx + tw * flare, bot],
    ];
    return group(
      shape(poly, "masonry", tint, null),
      detail
        ? inkBars([
          [[tx - tw * 0.2 + lean * 0.6, top + 12], [tx - tw * 0.24, bot - 22]],
          [[tx + tw * 0.22 + lean * 0.6, top + 20], [tx + tw * 0.18, bot - 18]],
        ], 0.85)
        : null,
    );
  };

  const canopyEdge = smooth([
    [xL, top + 30], [x + 48, top + 40], [x + 94, top + 28], [x + 140, top + 44],
    [x + 188, top + 28], [x + 232, top + 40], [xR, top + 32],
  ], 10);
  const canopyPoly = [[xL, top], [xR, top], ...canopyEdge.slice().reverse()];

  const gladeHills = smooth([[xL, bot - 48], [x + 96, bot - 62], [x + 178, bot - 52], [xR, bot - 60]], 12);
  const floorEdge = smooth([[xL, bot - 22], [x + 70, bot - 30], [x + 142, bot - 20], [x + 214, bot - 30], [xR, bot - 22]], 12);

  const ferns = [[x + 56, bot - 6, 1], [x + 126, bot - 6, -1], [x + 218, bot - 6, -1]].map(([fx, fy, dir]) =>
    pen(smooth([[fx, fy], [fx + dir * 10, fy - 16], [fx + dir * 24, fy - 24]], 6), 1.3, { press: [1, 0.45] }),
  );
  const barkTicks = times(6, (i) => {
    const bx = x + 36 + i * 42 + rnd(-4, 4);
    return [[bx, bot - 14], [bx + 6, bot - 14]];
  });

  return group(
    frame.back,
    facet([...gladeHills, [xR, bot], [xL, bot]], PAL.leafLt, false),
    trunk(x + 142, 6.5, PAL.stoneShd, false, -1.6, 1.15),
    trunk(x + 72, 6.0, PAL.stoneShd, false, 1.8, 1.48),
    trunk(x + 102, 9.5, PAL.timberLit, true, -2.2, 1.24),
    trunk(x + 190, 10.0, PAL.timberLit, true, 2.0, 1.40),
    trunk(x + 38, 13.5, PAL.timberMid, true, 1.2, 1.30),
    trunk(x + 240, 13.0, PAL.timberMid, true, -1.4, 1.44),
    facet(canopyPoly, PAL.leafMd, false),
    pen(canopyEdge, 0.9, { press: [0.85, 0.85] }),
    facet([...floorEdge, [xR, bot], [xL, bot]], PAL.leafMd, false),
    pen(floorEdge, 0.8, { press: [0.85, 0.85] }),
    inkBars(barkTicks, 0.8),
    ...ferns,
    line([[1064, 502], [1082, 502], [1082, 336], [x, 336]], 1.15, "cable"),
    frame.front,
  );
}

// Inset III: Manjushri's Shrine, Musashi's Ridge & Crimson Sunrise behind the Silk Screen
function drawShrineInset() {
  const { x, y, w, h } = PLAN.insets.shrine;
  const frame = insetFrame(x, y, w, h, PAL.sunriseSky);
  const bot = y + h - 6, seaY = y + 92;
  const xL = x + 6, xR = x + w - 6;

  const sunX = x + 150, sunY = seaY - 12;
  const sunDisc = ring(sunX, sunY, 16.5, 16.5, 18);

  const seaTop = smooth([[xL, seaY + 1], [x + 76, seaY - 1.5], [x + 150, seaY + 0.8], [x + 224, seaY - 1.2], [xR, seaY + 0.5]], 14);
  const fieldsTop = smooth([[xL, bot - 40], [x + 92, bot - 42], [x + 180, bot - 39], [xR, bot - 41]], 14);
  const seaPoly = [...seaTop, ...fieldsTop.slice().reverse()];

  const ridgeEdge = smooth([[xL, seaY + 14], [x + 44, seaY + 2], [x + 86, seaY + 8], [x + 124, seaY + 24], [x + 156, bot - 40]], 10);
  const ridgePoly = [...ridgeEdge, [x + 156, bot], [xL, bot]];
  const pineTrunk = smooth([[x + 62, seaY + 4], [x + 66, seaY - 12], [x + 76, seaY - 24]], 6);
  const pineCrown = [
    rough(ring(x + 78, seaY - 26, 15, 5.5, 10), { amp: 1.4, seed: 31, levels: 1 }),
    rough(ring(x + 60, seaY - 16, 12, 4.5, 10), { amp: 1.2, seed: 32, levels: 1 }),
  ];

  const shrineTop = smooth([[x + 172, seaY + 4], [x + 210, seaY - 6], [xR, seaY - 9]], 10);
  const shrinePoint = [...shrineTop, [xR, seaY + 10], [x + 172, seaY + 10]];
  const gx = x + 218, gy = seaY - 7;
  const shrineGate = inkBars([
    [[gx - 11, gy], [gx - 11, gy - 20]],
    [[gx + 11, gy], [gx + 11, gy - 20]],
    [[gx - 18, gy - 20], [gx + 18, gy - 20]],
    [[gx - 14, gy - 14], [gx + 14, gy - 14]],
    [[gx, gy - 20], [gx, gy - 14]],
  ], 1.7);

  // Lower flooded rice fields & raised narrow road/bridge clipped strictly flush at y = bot (ZERO border overflow!)
  const fieldsPoly = [...fieldsTop, [xR, bot], [xL, bot]];
  const roadPoly = [
    [x + 139, bot - 0.5],
    [x + 150, bot - 0.5],
    [x + 140, bot - 21],
    [x + 125, bot - 40],
    [x + 118, bot - 40],
    [x + 131, bot - 21],
  ];

  return group(
    frame.back,
    facet(sunDisc, PAL.sunriseSun, false),
    pen([...sunDisc, sunDisc[0]], 0.85, { press: [0.9, 0.9], curved: false }),
    shape(seaPoly, "water", PAL.waterLit, "wave"),
    shape(shrinePoint, "masonry", PAL.stoneMid, "diagonal"),
    shrineGate,
    shape(ridgePoly, "masonry", PAL.stoneShd, "diagonal"),
    facet(ribbon(pineTrunk, 3.2, 1.4), PAL.timberDk, false),
    facet(joined(pineCrown), PAL.leafDk, false),
    shape(fieldsPoly, "water", PAL.turfLit, "horizontal"),
    shape(roadPoly, "masonry", PAL.stoneLit, null),
    line([[1024, 578], [1082, 578], [1082, 540], [x, 540]], 1.15, "cable"),
    frame.front,
  );
}

function drawEasternPortalInsets() {
  return group(drawSpireInset(), drawForestInset(), drawShrineInset());
}

module.exports = {
  drawSpireInset,
  drawForestInset,
  drawShrineInset,
  drawEasternPortalInsets,
};
