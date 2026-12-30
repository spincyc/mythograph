// Archival museum-print architectural cross-section artwork for wizard-knight-utgard
// ("Small People in the House of the Giants", standard: 3).
// Renders cleanly across Mythograph's shared Folio (Parchment), Blueprint (Relief), and Ink styles
// AND identically between static SVG plates and interactive Canvas2D desktop/phone readers:
//   - horizon: 960 (zero dark chiaroscuro backdrop boxes, zero cast.js cartoon figures, sOf = 0)
//   - Native style masonry/cutaway/water fills on all label-bearing zones so Folio, Blueprint,
//     and monochrome Ink all achieve crisp print-grade contrast
//   - Continuous open Central Keep Stairwell (x = 796..844) rising straight from the wide-open
//     Keep Entrance Portal through a framed truss bay in the Banquet Hall to the Upper Suite,
//     with open interior archway portals between rooms and open carriageway arches through
//     the Bailey, Great Gate (below portcullis teeth), and Sally Port
//   - Grounded town buildings & rear stone tower seated solidly on bedrock foundations (y = 886),
//     zero wireframes atop battlements, zero stray lines or unlabelled scale ticks
//   - Explicit geometric stepped masonry stairs (Canvas2D-identical treads) & organic multi-lobed trees
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { group, shape, line, smooth, arc, box, times, dice, rad } = K;
const { facet, pen, strokes, joined, diamond } = P;

// Shared high-to-mid-luma museum-print pigment palette (crisp in Folio, Blueprint, and Ink).
const PAL = {
  rockOuter: "#cfc0a4",
  rockDeep: "#b5a384",
  stoneLit: "#efe3c8",
  stoneMid: "#dfd0b0",
  stoneShd: "#c5b28e",
  stoneCool: "#bcc6d0",
  stoneSlate: "#9aa6b4",

  timberLit: "#c9ab80",
  timberMid: "#a6855c",
  timberDk: "#846646",
  tileRoof: "#bf6f4e",
  hearthWarm: "#e4ae66",
  goldTrim: "#d6a94e",
  paleDoor: "#f6ecd4",

  ironLit: "#c2ccd4",
  ironMid: "#99a8b4",
  waterLit: "#a4c8cf",

  leafLt: "#c2d2ad",
  leafMd: "#a4bc92",
  leafDk: "#88a27c",
  meadowLit: "#dce3be",
  sandLit: "#e9d8b2",
  opalBeach: "#ce7a5c",
};

// Chamfered 8-corner archival frame (adapts natively across Folio, Blueprint, and Ink).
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

// Crenellated giant parapet merlons spanning x0..x1 along baseline y.
function merlonWall(x0, x1, y, yBot, n, merlonH = 14, tint = null, hatch = "brick") {
  const step = (x1 - x0) / n;
  const top = [];
  for (let i = 0; i < n; i++) {
    const ax = x0 + i * step;
    top.push([ax, y], [ax, y - merlonH], [ax + step * 0.62, y - merlonH], [ax + step * 0.62, y]);
  }
  top.push([x1, y]);
  return group(
    shape([[x0, yBot], ...top, [x1, yBot]], "masonry", tint, hatch),
    pen([[x0, yBot], ...top, [x1, yBot]], 1.25, { press: [1, 1], curved: false }),
  );
}

// Timber log palisade crowning cyclopean outer walls.
function logPalisade(x0, x1, y, h = 36, w = 16) {
  const n = Math.max(4, Math.round((x1 - x0) / w));
  const step = (x1 - x0) / n;
  const top = [];
  const seams = [];
  for (let i = 0; i < n; i++) {
    const ax = x0 + i * step;
    const lh = h * (0.88 + ((i * 7) % 5) * 0.04);
    top.push([ax + 0.5, y - lh + 8], [ax + step * 0.5, y - lh], [ax + step - 0.5, y - lh + 8]);
    if (i > 0) seams.push([[ax, y - lh + 8], [ax, y]]);
  }
  return group(
    shape([[x0, y], ...top, [x1, y]], "roof", PAL.timberMid, "horizontal"),
    strokes(seams, 0.85),
    line([[x0, y - h * 0.36], [x1, y - h * 0.36]], 1.25, "wall"),
  );
}

// Explicit geometric stepped masonry flight (solid stepped polygon + untinted crisp riser/tread pen).
// Renders 100% identically in static SVG plates AND interactive Canvas2D desktop/phone readers!
function steppedFlight(x0, y0, x1, y1, steps = 7, { depth = 7, tint = PAL.stoneMid, hatch = null } = {}) {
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

// Organic multi-lobed architectural oak / broadleaf tree (zero geometric lollipop circles!).
function woodlandTree(x, y, { h = 56, rx = 20, ry = 15, tint = PAL.leafMd, hiTint = PAL.leafLt, seed = 7 } = {}) {
  const rnd = dice(seed);
  const trunkTop = y - h * 0.56;
  const tw = Math.max(2.2, rx * 0.16);
  const trunk = [
    [x - tw * 1.45, y + 1.5], [x - tw * 0.78, y - h * 0.18], [x - tw * 0.58, trunkTop],
    [x + tw * 0.58, trunkTop], [x + tw * 0.78, y - h * 0.18], [x + tw * 1.45, y + 1.5],
  ];
  const cy = y - h * 0.7;
  const lobes = 8 + (seed % 3);
  const canopy = times(lobes, (i) => {
    const ang = (i / lobes) * 360 + rnd(-10, 10);
    const rScale = 0.72 + rnd(0, 0.18);
    const lx = x + rx * rScale * Math.cos(rad(ang));
    const ly = cy + ry * rScale * Math.sin(rad(ang));
    return arc(lx, ly, rx * (0.34 + rnd(0, 0.08)), ry * (0.36 + rnd(0, 0.08)), ang - 68, ang + 68, 3);
  }).flat();
  const hiCrown = times(5, (i) => {
    const ang = (i / 5) * 360 + rnd(-12, 12);
    const lx = x - rx * 0.24 + rx * 0.34 * Math.cos(rad(ang));
    const ly = cy - ry * 0.2 + ry * 0.3 * Math.sin(rad(ang));
    return arc(lx, ly, rx * 0.22, ry * 0.22, ang - 60, ang + 60, 2);
  }).flat();
  return group(
    shape(trunk, "roof", PAL.timberDk, null),
    strokes([
      [[x, trunkTop + 6], [x - rx * 0.36, cy + ry * 0.12]],
      [[x, trunkTop + 5], [x + rx * 0.32, cy + ry * 0.08]],
    ], 1.05),
    shape(canopy, "interior", tint, "diagonal"),
    facet(hiCrown, hiTint, false),
    line([...canopy, canopy[0]], 0.9, "wall"),
  );
}

// Organic terraced coastal pine tree with irregular boughs (for Isle of Glas headland).
function coastalPine(x, y, { h = 28, w = 15, tint = PAL.leafDk, seed = 5 } = {}) {
  const rnd = dice(seed);
  const pts = [
    [x - w * 0.54, y - h * 0.24], [x - w * 0.22, y - h * 0.32],
    [x - w * (0.46 + rnd(-0.05, 0.05)), y - h * 0.52], [x - w * 0.18, y - h * 0.58],
    [x - w * 0.34, y - h * 0.78], [x + rnd(-0.5, 0.5), y - h],
    [x + w * 0.34, y - h * 0.76], [x + w * 0.18, y - h * 0.56],
    [x + w * (0.48 + rnd(-0.05, 0.05)), y - h * 0.48], [x + w * 0.2, y - h * 0.3],
    [x + w * 0.52, y - h * 0.22], [x + w * 0.12, y - h * 0.18], [x - w * 0.12, y - h * 0.18],
  ];
  return group(
    shape([[x - 1.6, y + 1], [x - 1.1, y - h * 0.26], [x + 1.1, y - h * 0.26], [x + 1.6, y + 1]], "roof", PAL.timberDk, null),
    shape(pts, "interior", tint, "diagonal"),
    pen([...pts, pts[0]], 0.85, { press: [0.9, 0.9], curved: false }),
  );
}

// Open vaulted doorway cutaway connecting adjacent chambers (shows open architectural passage clearly).
function openDoorway(x, yBot, w, h, archH = 12) {
  const pts = [
    [x, yBot], [x, yBot - h + archH], [x + w * 0.5, yBot - h], [x + w, yBot - h + archH], [x + w, yBot],
  ];
  return group(
    shape(pts, "cutaway", null, null),
    pen([[x, yBot], [x, yBot - h + archH], [x + w * 0.5, yBot - h], [x + w, yBot - h + archH], [x + w, yBot]], 1.15, { press: [1, 1], curved: false }),
  );
}

// Layer 1: Grounded distant giant towers, bedrock foundation & subterranean dungeon vault.
function drawFoundationAndBackground() {
  const parts = [];

  // Distant background rear towers — tall western blue tower solidly grounded all the way down to bedrock (y = 886)!
  // Zero wireframes atop battlements!
  parts.push(
    merlonWall(164, 240, 408, 886, 4, 12, PAL.stoneCool, "horizontal"),
    // Solid beveled dressed-stone foundation plinth anchoring the tall blue tower cleanly to bedrock
    shape([[158, 886], [164, 868], [240, 868], [246, 886]], "masonry", PAL.stoneSlate, "brick"),
    pen([[158, 886], [164, 868], [240, 868], [246, 886]], 1.1, { press: [1, 1], curved: false }),
    merlonWall(634, 796, 114, 152, 6, 12, PAL.stoneCool, "horizontal"),
    merlonWall(1018, 1152, 650, 742, 5, 12, PAL.stoneCool, "horizontal"),
  );

  // Continuous geological bedrock plinth across the base (sloped outer ends avoid upright-cut warnings)
  const leftRock = smooth([
    [16, 886], [88, 884], [156, 886], [218, 884], [228, 944], [24, 944],
  ], 18);
  const mainRock = smooth([
    [438, 884], [520, 880], [640, 876], [780, 878], [940, 876],
    [1120, 874], [1260, 862], [1380, 850], [1372, 944], [430, 944],
  ], 20);
  parts.push(
    shape(leftRock, "foundation", PAL.rockOuter, "diagonal"),
    shape(mainRock, "foundation", PAL.rockOuter, "diagonal"),
    shape([
      [218, 884], [228, 944], [430, 944], [438, 884], [418, 924], [338, 932], [254, 924],
    ], "foundation", PAL.rockDeep, "cross"),
    pen([[16, 886], [218, 884], [228, 944], [430, 944], [438, 884]], 1.25, { press: [1, 1], curved: false }),
    pen([[438, 884], [964, 876], [1246, 864], [1380, 850]], 1.25, { press: [1, 1], curved: false }),
  );

  // Subterranean vaulted dungeon cut cleanly inside the bedrock below the bailey (x = 568..840, y = 888..932)
  const dungBox = [
    [568, 932], [568, 902], [588, 888], [820, 888], [840, 902], [840, 932],
  ];
  parts.push(
    shape(dungBox, "cutaway", null, null),
    pen([...dungBox, dungBox[0]], 1.2, { press: [1, 1], curved: false }),
    line([[640, 889], [640, 932]], 1.2, "wall"),
    line([[768, 889], [768, 932]], 1.2, "wall"),
    strokes(times(5, (i) => [[592 + i * 8, 898], [592 + i * 8, 930]]), 0.75),
    strokes(times(5, (i) => [[784 + i * 8, 898], [784 + i * 8, 930]]), 0.75),
    // Explicit stepped stone flight connecting dungeon vault up to bailey floor
    steppedFlight(838, 904, 872, 878, 5, { depth: 5.5, tint: PAL.stoneMid }),
  );

  return group(parts);
}

// Layer 2: Central Cyclopean Keep Cutaway & West Turret Wing with continuous open stairwell & open archways.
function drawKeepAndRooms() {
  const parts = [];

  // Native style masonry (tint = null) on main keep & west turret; crisp battlements with ZERO wireframes!
  parts.push(
    merlonWall(468, 1006, 114, 878, 14, 14, null, "brick"),
    merlonWall(278, 468, 174, 528, 5, 14, null, "brick"),
  );

  // Heavy cutaway floor decks — intentionally OPEN across the continuous Central Keep Stairwell (x = 796..844)!
  parts.push(
    line([[282, 344], [462, 344]], 2.2, "deck"),
    line([[474, 342], [794, 342]], 2.6, "deck"),
    line([[846, 342], [1000, 342]], 2.6, "deck"),
    line([[474, 624], [798, 624]], 2.6, "deck"),
    line([[896, 624], [1000, 624]], 2.6, "deck"),
  );

  // ── Room 1: The Turret Room (x = 296..442, y = 204..334) ───────────────────
  const [tx, ty, tw, th] = [296, 204, 146, 130];
  const tFloor = ty + th;
  parts.push(
    shape(box(tx, ty, tw, th), "cutaway", null, null),
    line([[tx + 4, ty + 10], [tx + tw - 4, ty + 10]], 1.4, "wall"),
    // West arched window bay seated cleanly inside the turret room wall (zero wall bisect!)
    shape([[tx + 12, ty + 104], [tx + 12, ty + 62], [tx + 24, ty + 52], [tx + 36, ty + 62], [tx + 36, ty + 104]], "glass", PAL.waterLit, null),
    // Framed portrait niche on the rear wall
    shape(box(tx + 54, ty + 28, 32, 48), "masonry", PAL.goldTrim, null),
    shape(box(tx + 58, ty + 32, 24, 40), "interior", PAL.stoneCool, "horizontal"),
    // Giant table & bedstead
    shape(box(tx + 52, tFloor - 28, 38, 5), "roof", PAL.timberMid, null),
    strokes([[[tx + 56, tFloor - 23], [tx + 56, tFloor]], [[tx + 86, tFloor - 23], [tx + 86, tFloor]]], 1.4),
    shape(box(tx + 98, tFloor - 30, 38, 30), "masonry", PAL.stoneLit, "horizontal"),
    shape(box(tx + 96, tFloor - 34, 40, 6), "roof", PAL.timberDk, null),
    line([...box(tx, ty, tw, th), [tx, ty]], 1.3, "wall"),
  );

  // ── Room 2: The Meeting Room (x = 296..442, y = 356..474; ZERO stray curved lines!) ─
  const [mx, my, mw, mh] = [296, 356, 146, 118];
  parts.push(
    shape(box(mx, my, mw, mh), "cutaway", null, null),
    shape([
      [mx + 12, my + 74], [mx + 12, my + 34], [mx + 24, my + 22], [mx + 36, my + 34], [mx + 36, my + 74],
    ], "glass", PAL.waterLit, null),
    shape(box(mx + 56, my + mh - 28, 56, 6), "masonry", PAL.stoneMid, null),
    shape(box(mx + 62, my + mh - 22, 8, 22), "masonry", PAL.stoneShd, null),
    shape(box(mx + 98, my + mh - 22, 8, 22), "masonry", PAL.stoneShd, null),
    line([...box(mx, my, mw, mh), [mx, my]], 1.3, "wall"),
  );

  // ── Room 3: The King's Bedchamber (x = 486..790, y = 148..324) ─────────────
  const [bx, by, bw, bh] = [486, 148, 304, 176];
  const bFloor = by + bh;
  const bedTop = bFloor - 50;
  parts.push(
    shape(box(bx, by, bw, bh), "cutaway", null, null),
    line([[bx + 4, by + 12], [bx + bw - 4, by + 12]], 1.6, "wall"),
    // Monumental house-sized four-poster canopy bed
    shape(box(bx + 54, by + 26, 196, 14), "roof", PAL.tileRoof, "horizontal"),
    shape(box(bx + 56, by + 40, 10, bFloor - by - 40), "masonry", PAL.goldTrim, null),
    shape(box(bx + 238, by + 40, 10, bFloor - by - 40), "masonry", PAL.goldTrim, null),
    shape([[bx + 66, by + 40], [bx + 90, by + 40], [bx + 72, bedTop - 16], [bx + 66, bedTop - 16]], "roof", PAL.tileRoof, "diagonal"),
    shape([[bx + 238, by + 40], [bx + 214, by + 40], [bx + 232, bedTop - 16], [bx + 238, bedTop - 16]], "roof", PAL.tileRoof, "diagonal"),
    // Deep under-bed crawlspace & giant mattress
    shape(box(bx + 66, bedTop + 14, 172, bFloor - bedTop - 14), "interior", PAL.stoneShd, "cross"),
    shape(box(bx + 62, bedTop - 6, 180, 20), "masonry", PAL.stoneLit, "horizontal"),
    shape(smooth([
      [bx + 188, bedTop - 6], [bx + 196, bedTop - 20], [bx + 232, bedTop - 20], [bx + 238, bedTop - 6],
    ], 8, true), "interior", PAL.paleDoor, null),
    line([[bx + 220, bedTop], [bx + 220, bFloor]], 1.0, "shaft"),
    line([...box(bx, by, bw, bh), [bx, by]], 1.3, "wall"),
  );

  // ── Room 4: Thiazi's Apartment (x = 850..992, y = 148..324) ────────────────
  const [zx, zy, zw, zh] = [850, 148, 142, 176];
  const zFloor = zy + zh;
  parts.push(
    shape(box(zx, zy, zw, zh), "cutaway", null, null),
    line([[zx + 4, zy + 12], [zx + zw - 4, zy + 12]], 1.4, "wall"),
    // Tall giant chambers/wardrobes left of the ajar pale door
    shape(box(zx + 18, zFloor - 92, 26, 92), "roof", PAL.timberDk, "horizontal"),
    shape(box(zx + 22, zFloor - 44, 28, 44), "roof", PAL.timberMid, null),
    ...[56, 84].map((dx, i) => group(
      shape(box(zx + dx, zFloor - 112, 22, 112), "roof", [PAL.timberMid, PAL.stoneSlate][i], "horizontal"),
      line([[zx + dx + 11, zFloor - 110], [zx + dx + 11, zFloor - 2]], 0.65, "wall"),
    )),
    // Narrow pale door opening ajar on the eastern wall
    shape(box(zx + zw - 18, zy + 46, 20, 122), "glass", PAL.paleDoor, null),
    shape([
      [zx + zw - 18, zy + 46], [zx + zw - 28, zy + 52], [zx + zw - 28, zy + 172], [zx + zw - 18, zy + 168],
    ], "masonry", PAL.stoneLit, null),
    line([...box(zx, zy, zw, zh), [zx, zy]], 1.3, "wall"),
  );

  // ── Room 5: The Banquet Hall (x = 486..992, y = 358..612) ──────────────────
  // Hearth on left (x = 494..582), open central gallery (x = 590..794) holding "THE BANQUET HALL",
  // continuous Central Keep Stairwell bay (x = 796..844) passing cleanly BETWEEN roof trusses
  // (ZERO beams crossed!), and King Gilling's royal throne dais on the right (x = 870..988).
  const [hx, hy, hw, hh] = [486, 358, 506, 254];
  const hFloor = hy + hh;
  parts.push(
    shape(box(hx, hy, hw, hh), "cutaway", null, null),
    // Exposed monumental hammer-beam roof trusses split cleanly around the stairwell shaft (x = 796..844)!
    shape(box(hx + 2, hy + 2, 306, 9), "roof", PAL.timberDk, null),
    shape(box(hx + 8, hy + 16, 298, 6), "roof", PAL.timberMid, null),
    shape(box(846, hy + 2, 144, 9), "roof", PAL.timberDk, null),
    shape(box(848, hy + 16, 138, 6), "roof", PAL.timberMid, null),
    ...[544, 636, 734, 916].map((rx) => group(
      shape([[rx - 3.5, hy + 2], [rx + 3.5, hy + 2], [rx + 3.5, hy + 34], [rx - 3.5, hy + 34]], "roof", PAL.timberDk, null),
      pen([[rx - 18, hy + 16], [rx, hy + 34], [rx + 18, hy + 16]], 1.15, { press: [1, 1], curved: false }),
    )),
    // Colossal hooded cyclopean stone hearth on the left (x = 494..584)
    shape([
      [hx + 10, hFloor], [hx + 10, hy + 114], [hx + 28, hy + 34],
      [hx + 78, hy + 34], [hx + 96, hy + 114], [hx + 96, hFloor],
    ], "masonry", PAL.stoneMid, "brick"),
    shape(box(hx + 6, hy + 108, 94, 10), "masonry", PAL.stoneLit, null),
    shape([
      [hx + 24, hFloor], [hx + 24, hy + 152], [hx + 38, hy + 132],
      [hx + 68, hy + 132], [hx + 82, hy + 152], [hx + 82, hFloor],
    ], "interior", PAL.hearthWarm, "diagonal"),
    // Long giant feasting trestle tables & benches in open central floor (x = 598..754)
    shape(box(hx + 114, hFloor - 44, 152, 8), "roof", PAL.timberMid, null),
    strokes([[[hx + 126, hFloor - 36], [hx + 126, hFloor]], [[hx + 254, hFloor - 36], [hx + 254, hFloor]]], 1.8),
    shape(box(hx + 134, hFloor - 22, 112, 5), "roof", PAL.timberLit, null),
    // Two-stepped stone dais & towering royal throne of King Gilling (right, x = 864..990)
    shape(box(864, hFloor - 14, 126, 14), "masonry", PAL.stoneMid, null),
    shape(box(884, hFloor - 28, 106, 14), "masonry", PAL.stoneLit, null),
    shape([
      [914, hFloor - 28], [910, hy + 94], [924, hy + 74],
      [944, hy + 58], [964, hy + 74], [978, hy + 94], [974, hFloor - 28],
    ], "masonry", PAL.goldTrim, "diagonal"),
    shape(box(922, hy + 106, 44, 112), "interior", PAL.tileRoof, "horizontal"),
    line([...box(hx, hy, hw, hh), [hx, hy]], 1.4, "wall"),
  );

  // ── Continuous Open Central Keep Stairwell Core (x = 796..844, y = 148..612) ──
  // Connects King's Bedchamber, Thiazi's Apartment, Banquet Hall, AND descends straight through
  // the floor slab into the open Keep Entrance Portal below (ZERO solid walls/floors crossed!).
  parts.push(
    shape(box(796, 148, 48, 464), "cutaway", null, null),
    // Flanking stairwell wall jambs — OPEN at upper doorways (y = 266..324) & Banquet Hall vestibule (y = 532..612)!
    line([[796, 148], [796, 266]], 1.3, "wall"),
    line([[796, 324], [796, 532]], 1.3, "wall"),
    line([[844, 148], [844, 266]], 1.3, "wall"),
    line([[844, 324], [844, 532]], 1.3, "wall"),
    line([[796, 148], [844, 148]], 1.3, "wall"),
    // Alternating explicit stepped stone flights + landings (100% crisp in SVG & Canvas2D!)
    steppedFlight(800, 162, 840, 206, 6, { depth: 6.5, tint: PAL.stoneMid }),
    shape(box(830, 206, 14, 5), "masonry", PAL.stoneLit, null),
    steppedFlight(838, 212, 800, 258, 6, { depth: 6.5, tint: PAL.stoneMid }),
    shape(box(796, 258, 16, 5), "masonry", PAL.stoneLit, null),
    steppedFlight(800, 266, 840, 320, 7, { depth: 6.5, tint: PAL.stoneMid }),
    shape(box(798, 320, 44, 6), "masonry", PAL.stoneLit, null),
    steppedFlight(838, 336, 800, 394, 7, { depth: 6.5, tint: PAL.stoneMid }),
    shape(box(796, 394, 16, 5), "masonry", PAL.stoneLit, null),
    steppedFlight(800, 400, 840, 464, 7, { depth: 6.5, tint: PAL.stoneMid }),
    shape(box(828, 464, 16, 5), "masonry", PAL.stoneLit, null),
    steppedFlight(838, 470, 800, 532, 7, { depth: 6.5, tint: PAL.stoneMid }),
    // Glowing arched stairwell lancet windows along centerline
    ...[184, 240, 368, 434, 502].map((wy) =>
      shape([[815, wy + 10], [815, wy - 3], [820, wy - 8], [825, wy - 3], [825, wy + 10]], "glass", PAL.hearthWarm, null),
    ),
    // Open interior arched doorways connecting Upper Suite & Turret to the Keep
    openDoorway(442, 324, 44, 56, 10),
    openDoorway(442, 474, 44, 56, 10),
    openDoorway(784, 324, 16, 58, 8),
    openDoorway(840, 324, 16, 58, 8),
  );

  // ── Zone 6: The Bailey Courtyard & WIDE-OPEN Giant Keep Portal (x = 456..968, y = 636..876) ─
  parts.push(
    shape(box(456, 636, 512, 240), "cutaway", null, null),
    // Clean square-cut vertical stair throat through the floor deck (x = 798..852) into the open Keep Portal vault
    shape([[798, 612], [852, 612], [852, 656], [892, 656], [892, 776], [804, 776], [804, 656], [798, 656]], "cutaway", null, null),
    // Explicit interior stepped stairs + stone landing block descending inside the Keep Portal vault (612 -> 776)
    steppedFlight(806, 616, 868, 694, 8, { depth: 7, tint: PAL.stoneMid }),
    shape(box(864, 694, 24, 10), "masonry", PAL.stoneLit, null),
    steppedFlight(870, 704, 816, 772, 7, { depth: 7, tint: PAL.stoneMid }),
    // Giant vaulted stables alcove in left-rear bailey wall
    shape([
      [502, 876], [502, 796], [536, 766], [570, 796], [570, 876],
    ], "interior", PAL.stoneShd, "diagonal"),
    // Colossal giant stone steps ascending right to the WIDE-OPEN Keep Portal (x = 732..966)
    ...times(5, (i) => {
      const sy = 856 - i * 20;
      const sx = 734 + i * 16;
      return shape(box(sx, sy, 966 - sx, 20), "masonry", i % 2 ? PAL.stoneMid : PAL.stoneLit, "brick");
    }),
    // Towering carved stone voussoir surround + OPEN Keep Portal archway with folded-back wooden doors!
    shape([
      [796, 776], [796, 672], [820, 648], [880, 648], [904, 672], [904, 776],
      [892, 776], [892, 676], [874, 658], [826, 658], [808, 676], [808, 776],
    ], "masonry", PAL.stoneLit, "brick"),
    pen([
      [808, 776], [808, 676], [826, 658], [874, 658], [892, 676], [892, 776],
    ], 1.4, { press: [1, 1], curved: false }),
    // Folded-back open timber door leaves hinged neatly against the left and right portal jambs
    shape([[792, 774], [792, 676], [808, 682], [808, 776]], "roof", PAL.timberMid, "horizontal"),
    shape([[892, 776], [892, 682], [908, 676], [908, 774]], "roof", PAL.timberMid, "horizontal"),
    // Wall-mounted iron torch sconces
    ...[596, 694, 766].map((bx0) => group(
      pen([[bx0, 704], [bx0, 682]], 1.6, { press: [1, 1], curved: false }),
      shape([[bx0 - 5, 682], [bx0 + 5, 682], [bx0 + 3, 689], [bx0 - 3, 689]], "metal", PAL.ironMid, null),
    )),
    // Bailey outer frame wall — OPEN at West Gate Carriageway (x = 456, y = 786..876) & East Sally Port (x = 968, y = 800..876)!
    line([[456, 786], [456, 636], [798, 636]], 1.35, "wall"),
    line([[896, 636], [968, 636], [968, 800]], 1.35, "wall"),
    line([[456, 876], [968, 876]], 1.35, "wall"),
    // Open vaulted archway at east Sally Port (west Bailey-to-Great-Gate archway is cut cleanly in drawWesternApproach)
    openDoorway(964, 876, 40, 76, 12),
  );

  return group(parts);
}

// Layer 3: Left Approach — Great Gate visage (open carriageway below portcullis!), bridge & GROUNDED town!
function drawWesternApproach() {
  const parts = [];

  // Cyclopean Great Gate tower crowned with timber palisade (y = 532..566)
  parts.push(
    logPalisade(232, 448, 566, 34, 16),
    shape([[224, 886], [232, 566], [448, 566], [456, 886]], "masonry", PAL.stoneCool, "brick"),
    // Sculpted stone brow-lintels & eye-window recesses
    shape([[260, 630], [272, 608], [308, 608], [316, 630]], "interior", PAL.stoneSlate, "cross"),
    shape([[360, 630], [368, 608], [404, 608], [416, 630]], "interior", PAL.stoneSlate, "cross"),
    shape([[252, 610], [274, 594], [318, 600], [314, 610]], "masonry", PAL.stoneLit, null),
    shape([[358, 600], [402, 594], [424, 610], [362, 610]], "masonry", PAL.stoneLit, null),
    // Sculpted central stone nose pier
    shape([[326, 610], [350, 610], [362, 670], [314, 670]], "masonry", PAL.stoneLit, "diagonal"),
    // Vaulted Great Gate mouth archway + raised iron portcullis teeth (leaving y = 792..886 WIDE OPEN!)
    shape([
      [252, 886], [254, 766], [276, 712], [338, 690], [400, 712], [422, 766], [424, 886],
    ], "cutaway", null, null),
    pen([
      [252, 886], [254, 766], [276, 712], [338, 690], [400, 712], [422, 766], [424, 886],
    ], 1.5, { press: [1, 1], curved: false }),
    // Open side carriageway arch cuts connecting Great Gate vault smoothly to Town street & Bailey
    openDoorway(222, 886, 34, 84, 14),
    openDoorway(420, 882, 48, 86, 14),
    shape(box(258, 742, 160, 8), "metal", PAL.ironMid, null),
    ...times(7, (i) => {
      const px = 272 + i * 22;
      const topY = 706 + Math.abs(i - 3) * 8;
      return shape([[px - 5, topY], [px + 5, topY], [px + 5, 768], [px, 786], [px - 5, 768]], "metal", PAL.ironLit, null);
    }),
  );

  // Burnable heavy timber trestle bridge spanning the dry rock chasm
  parts.push(
    shape(box(236, 886, 200, 12), "roof", PAL.timberDk, "horizontal"),
    line([[246, 898], [286, 926], [338, 898], [390, 926], [428, 898]], 1.4, "wall"),
    line([[246, 898], [428, 898]], 1.2, "wall"),
    line([[286, 926], [390, 926]], 1.1, "wall"),
  );

  // Utgard Town: ALL THREE buildings seated solidly side-by-side on dressed-stone ground foundations (y = 886)!
  // Zero floating planks, zero cantilevered houses, zero stacking on roof peaks!
  const groundedHouse = (x, yBase, w, wallH, roofH, wallTint, roofTint) => group(
    // Dressed-stone foundation plinth anchored into bedrock
    shape(box(x - 2, yBase - 10, w + 4, 10), "masonry", PAL.stoneShd, "brick"),
    shape(box(x, yBase - 10 - wallH, w, wallH), "masonry", wallTint, "horizontal"),
    shape([[x - 4, yBase - 10 - wallH], [x + w * 0.5, yBase - 10 - wallH - roofH], [x + w + 4, yBase - 10 - wallH]], "roof", roofTint, "diagonal"),
    shape(box(x + w * 0.34, yBase - 32, w * 0.32, 32), "cutaway", null, null),
    pen([[x - 2, yBase], [x - 2, yBase - 10], [x, yBase - 10], [x, yBase - 10 - wallH], [x + w * 0.5, yBase - 10 - wallH - roofH], [x + w, yBase - 10 - wallH], [x + w, yBase - 10], [x + w + 2, yBase - 10], [x + w + 2, yBase]], 1.05, { press: [1, 1], curved: false }),
  );
  parts.push(
    // 1. Logi's Open Forge Hall seated squarely on bedrock (x = 24..94, y = 804..886)
    shape([[24, 886], [24, 830], [59, 804], [94, 830], [94, 886]], "cutaway", null, null),
    shape([[20, 832], [59, 800], [98, 832], [92, 836], [59, 810], [26, 836]], "roof", PAL.timberDk, "diagonal"),
    shape(box(34, 860, 26, 26), "masonry", PAL.stoneShd, "brick"),
    shape([[38, 860], [44, 850], [52, 848], [58, 860]], "interior", PAL.hearthWarm, null),
    shape([[68, 886], [71, 874], [65, 870], [84, 870], [78, 874], [81, 886]], "metal", PAL.ironMid, null),
    pen([[24, 886], [24, 830], [59, 804], [94, 830], [94, 886]], 1.2, { press: [1, 1], curved: false }),

    // 2. Giant Gable Town House seated solidly on stone foundation (x = 100..158, y = 796..886)
    groundedHouse(100, 886, 58, 50, 30, PAL.stoneMid, PAL.stoneSlate),

    // 3. Marketplace Hall seated solidly on stone foundation beside the Gate Road (x = 164..216, y = 808..886)
    groundedHouse(164, 886, 52, 42, 26, PAL.stoneLit, PAL.timberMid),
  );

  return group(parts);
}

// Layer 4: Eastern Curtain Wall & Mortal-Scale Sally Port Cutaway (explicit Canvas2D stepped stairs!).
function drawEasternCurtainAndSallyPort() {
  const parts = [];

  parts.push(
    logPalisade(1008, 1372, 704, 38, 16),
    shape([[1006, 876], [1006, 704], [1374, 694], [1374, 852]], "masonry", null, "brick"),
    shape([
      [988, 876], [988, 766], [1006, 756], [1208, 756], [1222, 768], [1222, 876],
    ], "cutaway", null, null),
    // Explicit Canvas2D-identical stepped stone descent into the sally port passage
    steppedFlight(998, 804, 1048, 868, 7, { depth: 7, tint: PAL.stoneMid }),
    shape(box(1110, 774, 16, 102), "metal", PAL.ironMid, "cross"),
    facet(joined([790, 816, 842, 864].map((ry) => diamond(1118, ry, 2.2, 2.2))), PAL.ironLit, false),
    shape([[1190, 876], [1190, 788], [1206, 772], [1222, 788], [1222, 876]], "interior", PAL.stoneMid, "diagonal"),
    pen([
      [988, 876], [988, 766], [1006, 756], [1208, 756], [1222, 768], [1222, 876],
    ], 1.25, { press: [1, 1], curved: false }),
  );

  return group(parts);
}

// Layer 5: Right Portal Bay — The Room of Lost Loves (strictly clamped, organic trees & Canvas2D stairs!).
function drawRoomOfLostLoves() {
  const parts = [];

  parts.push(
    chamferFrame(1018, 122, 356, 526, 10, "cutaway", null, null),
    shape(box(994, 198, 26, 114), "glass", PAL.paleDoor, null),
    line([[994, 254], [1034, 254]], 1.0, "guide"),
  );

  // Upper Terrace: strictly clamped within x = 1024..1366
  const lawnTop = [[1024, 344], [1084, 341], [1168, 344], [1268, 342], [1366, 344]];
  parts.push(
    shape([...lawnTop, [1366, 398], [1024, 398]], "masonry", PAL.meadowLit, "horizontal"),
    pen(lawnTop, 1.0, { press: [0.8, 0.8], curved: false }),
  );

  // Organic multi-lobed sunlit oak colonnade leading inward from the pale door (zero lollipops!)
  parts.push(
    woodlandTree(1048, 344, { h: 52, rx: 17, ry: 13.5, tint: PAL.leafMd, hiTint: PAL.leafLt, seed: 71 }),
    woodlandTree(1082, 344, { h: 60, rx: 20, ry: 15.5, tint: PAL.leafDk, hiTint: PAL.leafMd, seed: 72 }),
    woodlandTree(1118, 344, { h: 64, rx: 21, ry: 16.5, tint: PAL.leafMd, hiTint: PAL.leafLt, seed: 73 }),
  );

  // Goldenlawn Manor House & Battlemented Flanking Tower
  parts.push(
    merlonWall(1306, 1356, 212, 344, 4, 10, PAL.stoneMid, "brick"),
    shape(box(1176, 214, 118, 130), "masonry", PAL.stoneLit, "brick"),
    shape([[1168, 214], [1192, 184], [1278, 184], [1302, 214]], "roof", PAL.tileRoof, "diagonal"),
    shape(box(1200, 172, 10, 16), "masonry", PAL.stoneMid, null),
    shape([[1224, 192], [1235, 176], [1246, 192]], "masonry", PAL.stoneLit, null),
    ...[1194, 1216, 1254, 1276].map((wx) => shape(box(wx - 4, 232, 8, 14), "glass", PAL.waterLit, null)),
    ...[1194, 1216, 1254, 1276].map((wx) =>
      shape([[wx - 4.5, 282], [wx - 4.5, 268], [wx, 263], [wx + 4.5, 268], [wx + 4.5, 282]], "glass", PAL.waterLit, null),
    ),
    ...[1205, 1265].map((wx) =>
      shape([[wx - 8, 320], [wx - 8, 304], [wx, 297], [wx + 8, 304], [wx + 8, 320]], "glass", PAL.hearthWarm, null),
    ),
    shape(box(1148, 326, 70, 18), "masonry", PAL.stoneMid, "brick"),
    shape(box(1254, 326, 112, 18), "masonry", PAL.stoneMid, "brick"),
    shape(box(1220, 314, 32, 30), "roof", PAL.timberDk, "horizontal"),
    line([[1236, 314], [1236, 344]], 1.0, "wall"),
  );

  // Mid Terrace: Rocky Cliff Shelf & explicit Canvas2D-identical stepped grotto stair
  const cliffPoly = [
    [1024, 398], [1366, 398], [1366, 424], [1280, 420], [1192, 434], [1142, 468], [1024, 468],
  ];
  parts.push(
    shape(cliffPoly, "foundation", PAL.rockOuter, "diagonal"),
    shape([[1086, 398], [1132, 398], [1156, 468], [1114, 468]], "cutaway", null, null),
    steppedFlight(1100, 400, 1142, 464, 9, { depth: 7.5, tint: PAL.stoneMid }),
    pen([[1086, 398], [1114, 468]], 1.1, { press: [1, 1], curved: false }),
    pen([[1132, 398], [1156, 468]], 1.1, { press: [1, 1], curved: false }),
  );

  // Lower Sea Cove: native wave-hatched water (tint = null -> bright white text in Blueprint!)
  const seaTop = times(11, (i) => [
    1156 + (210 * i) / 10,
    476 + (i === 0 || i === 10 ? 0 : Math.sin(i * 1.4) * 1.8),
  ]);
  parts.push(
    shape([...seaTop, [1366, 642], [1024, 642], [1024, 476]], "water", null, "wave"),
    pen(seaTop, 0.9, { press: [0.8, 0.8] }),
    shape([
      [1024, 468], [1154, 468], [1174, 488], [1176, 510], [1154, 534], [1106, 548], [1024, 548],
    ], "masonry", PAL.sandLit, "horizontal"),
    shape([
      [1238, 642], [1252, 600], [1286, 574], [1330, 564], [1366, 560], [1366, 642],
    ], "masonry", PAL.opalBeach, "diagonal"),
    shape([
      [1284, 576], [1320, 562], [1366, 556], [1366, 576], [1312, 582],
    ], "interior", PAL.leafMd, null),
    // Organic coastal pines on the Isle of Glas headland (zero geometric lollipops!)
    coastalPine(1328, 564, { h: 28, w: 15, tint: PAL.leafDk, seed: 81 }),
    coastalPine(1350, 559, { h: 33, w: 17, tint: PAL.leafMd, seed: 82 }),
  );

  return group(parts);
}

// Layer 6: Notched archival museum title plaque in top-left open sky (x = 34..424, y = 26..126).
function drawTitlePlaque() {
  return group(
    chamferFrame(34, 26, 390, 100, 8, "cutaway", null, null),
    pen([[74, 84], [384, 84]], 0.65, { press: [0.8, 0.8], curved: false }),
  );
}

function buildUtgardScene() {
  return group(
    drawFoundationAndBackground(),
    drawKeepAndRooms(),
    drawWesternApproach(),
    drawEasternCurtainAndSallyPort(),
    drawRoomOfLostLoves(),
    drawTitlePlaque(),
  );
}

module.exports = { PAL, buildUtgardScene };
