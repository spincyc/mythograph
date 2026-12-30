// Archival museum-print woodland, vaulted canopy, terrain, and geological bedrock cross-section
// for coldfire-forest ("Under the Roof of the Forest", standard: 3).
// Renders cleanly across Folio (Parchment), Blueprint (Relief), and monochrome Ink
// with high-to-mid-luma archival pigments, style-native geological bedrock strata for uniform
// crisp Blueprint/Folio/Ink label contrast, flush-shaded sculpted botanical crowns, and
// frame-clamped trunks & roots (strictly inside x=20..1380).
// Strictly reference-only: ZERO dark-ground backdrop boxes, ZERO K.belongs(), ZERO cartoon figures.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { group, smooth, rough, ring, arc, box, times, dice, shape, line, heightAt } = K;
const { facet, pen, strokes, joined, diamond, shadow } = P;

const clampX = (x) => Math.max(20, Math.min(1380, x));
const clampPts = (pts) => pts.map(([x, y]) => [clampX(x), y]);

// High-to-mid-luma archival museum-print pigment palette (matching solar-whorl).
const PAL = {
  // 1. Mountain Stone & Architectural Accents
  stoneLit: "#f0e4ca",
  stoneMid: "#dfd0b0",
  stoneShd: "#c4b08c",
  stoneDk: "#a48f6e",

  // 2. Volcanic-Glass Keep Masonry (mid-luma obsidian slate so Ink & Blueprint stay crisp)
  slateLit: "#b6c2ce",
  slateMid: "#94a2b0",
  slateDk: "#748392",
  slateRim: "#d0dae2",

  // 3. Warm Furnishings, Hearth & Accents
  ochreWarm: "#e6c47a",
  goldTrim: "#d2a246",
  terracotta: "#bf6f4e",
  crimson: "#b24c3e",

  // 4. Forbidden Forest Canopy, Bark & Dry Crown Transition
  leafLt: "#c2d2ad",
  leafMd: "#a4bc94",
  leafDk: "#87a07a",
  leafDry: "#c7ba8e",
  leafAsh: "#b9a684",
  barkLt: "#b49c7c",
  barkMd: "#947a5e",
  barkDk: "#78624a",
  barkBg: "#d6cab2",

  // 5. Distant Mountains, Water Pools & Smoke
  mtnLit: "#ded4be",
  mtnShd: "#c7bca4",
  oceanLit: "#9ec4cc",
  oceanMid: "#7ba7b4",
  glassTint: "#d4e8ec",
  smokeLt: "#ece5d6",
  smokeMid: "#d9d0be",
};

// Continuous sculpted ground surface across x=14..1386: stream-bed gully in Bay 2 (x=188),
// calm moonlit clearing meadow in Bay 3 (x=306), rising organically up Hunter's Mountain.
const GROUND_CTRL = [
  [14, 672], [74, 668], [132, 672], [188, 686], [248, 672], [306, 668], [368, 672],
  [436, 668], [476, 664], [508, 648], [534, 636], [562, 632], [912, 632], [954, 640],
  [1004, 652], [1052, 666], [1114, 678], [1180, 672], [1268, 668], [1338, 674], [1386, 670],
];
const GROUND = smooth(GROUND_CTRL, 16);
const groundAt = (x) => heightAt(GROUND, Math.max(14, Math.min(1386, x)));

// Sculpted canopy baseline heights for trunk framing.
const CANOPY_TOP_CTRL = [
  [14, 266], [84, 254], [156, 262], [232, 252], [296, 258], [374, 246], [462, 254],
  [544, 248], [600, 262], [872, 262], [946, 248], [1042, 254], [1142, 252], [1238, 266],
  [1318, 260], [1386, 272],
];
const CANOPY_BOT_CTRL = [
  [14, 364], [84, 356], [154, 370], [232, 356], [296, 370], [374, 360], [462, 368],
  [544, 358], [600, 368], [872, 368], [946, 358], [1042, 368], [1142, 360], [1238, 366],
  [1318, 356], [1386, 364],
];
const CANOPY_TOP = smooth(CANOPY_TOP_CTRL, 18);
const CANOPY_BOT = smooth(CANOPY_BOT_CTRL, 18);
const canopyTopAt = (x) => heightAt(CANOPY_TOP, Math.max(14, Math.min(1386, x)));
const canopyBotAt = (x) => heightAt(CANOPY_BOT, Math.max(14, Math.min(1386, x)));

// Engraved 8-corner archival museum title plaque in the clean upper-left sky.
function drawTitlePlaque() {
  const x = 38, y = 34, w = 384, h = 118, c = 8;
  const outer = [
    [x + c, y], [x + w - c, y], [x + w, y + c], [x + w, y + h - c],
    [x + w - c, y + h], [x + c, y + h], [x, y + h - c], [x, y + c],
  ];
  const d = 4.5;
  const inner = [
    [x + c + 2, y + d], [x + w - c - 2, y + d], [x + w - d, y + c + 2], [x + w - d, y + h - c - 2],
    [x + w - c - 2, y + h - d], [x + c + 2, y + h - d], [x + d, y + h - c - 2], [x + d, y + c + 2],
  ];
  const pins = [
    [x + c, y + c], [x + w - c, y + c], [x + w - c, y + h - c], [x + c, y + h - c],
  ].map(([px, py]) => diamond(px, py, 2.3, 2.3));

  return group(
    shape(outer, "cutaway", null, null),
    pen([...outer, outer[0]], 1.4, { press: [1, 1], curved: false }),
    pen([...inner, inner[0]], 0.65, { press: [1, 1], curved: false }),
    facet(joined(pins), PAL.goldTrim, false),
    pen([[x + 36, y + 66], [x + w - 36, y + 66]], 0.65, { press: [0.8, 0.8], curved: false }),
  );
}

// Organic billowing rising smoke plume (rounded soft cumulus puffs & curling wind wisps — ZERO flat-bottomed stacked blocks!).
function drawRisingSmokePlume() {
  // Soft continuous rising main plume sweeping organically upward and eastward from the scorched crown
  const mainPlume = smooth([
    [1228, 266], [1218, 244], [1226, 224], [1214, 206], [1224, 188], [1244, 178],
    [1246, 160], [1266, 146], [1292, 140], [1322, 142], [1346, 152], [1360, 168],
    [1352, 186], [1364, 204], [1350, 224], [1336, 240], [1328, 266],
    [1296, 264], [1262, 264],
  ], 12, true);
  // Secondary brighter sunlit upper-right drifting billow & wispy trailing puff
  const upperBillow = smooth([
    [1252, 194], [1244, 176], [1258, 158], [1282, 146], [1310, 144], [1336, 152],
    [1354, 166], [1352, 184], [1334, 196], [1306, 200], [1274, 202],
  ], 12, true);
  const sideWisp = smooth([
    [1224, 224], [1222, 208], [1236, 194], [1258, 192], [1274, 204], [1270, 220], [1246, 228],
  ], 10, true);
  return group(
    shape(mainPlume, "interior", PAL.smokeMid, null),
    facet(upperBillow, PAL.smokeLt, false),
    facet(sideWisp, PAL.smokeLt, false),
    // Delicate curling wind-drift arcs suggesting rising smoke texture (clean in Folio, Blueprint & Ink)
    pen(smooth([[1242, 232], [1268, 214], [1306, 208], [1336, 198]], 10), 0.75, { tint: PAL.stoneDk, press: [0.25, 0.25] }),
    pen(smooth([[1258, 180], [1288, 166], [1322, 166], [1346, 174]], 10), 0.7, { tint: PAL.stoneDk, press: [0.25, 0.25] }),
    pen(smooth([[1212, 214], [1234, 204], [1256, 204]], 8), 0.65, { tint: PAL.stoneDk, press: [0.2, 0.2] }),
    pen(smooth([[1228, 264], [1218, 244], [1226, 224], [1214, 206], [1224, 188], [1244, 178], [1246, 160], [1266, 146], [1292, 140], [1322, 142], [1346, 152], [1360, 168], [1352, 186], [1364, 204], [1350, 224], [1336, 240], [1328, 264]], 12), 0.85, { press: [0.7, 0.7] }),
  );
}

// Distant northern Black Ridge mountain silhouette, moon Domina, and eastern dry-season storm smoke.
function drawDistantRidges() {
  const parts = [];
  const ridge = (pts, lit, shd, seed) => {
    const sky = rough(smooth(pts, 14), { amp: 2.0, seed, levels: 1, closed: false });
    const baseY = 282;
    const poly = [...sky, [pts.at(-1)[0], baseY], [pts[0][0], baseY]];
    parts.push(
      facet(poly, lit, false),
      pen(sky, 0.85, { press: [0.85, 0.85] }),
    );
    for (let i = 1; i < pts.length - 1; i++) {
      const prev = pts[i - 1], cur = pts[i], next = pts[i + 1];
      if (cur[1] < prev[1] && cur[1] <= next[1]) {
        parts.push(
          facet(
            [cur, [cur[0] * 0.45 + next[0] * 0.55, cur[1] * 0.45 + next[1] * 0.55 + 4], next, [next[0] - 4, baseY], [cur[0] + 4, baseY]],
            shd,
            false,
          ),
        );
      }
    }
  };
  // Western northern ridge behind canopy (low enough that THE FORBIDDEN FOREST floats in clean sky!)
  ridge([[24, 274], [94, 236], [156, 250], [238, 212], [312, 240], [404, 206], [488, 234], [552, 218], [608, 268]], PAL.mtnLit, PAL.mtnShd, 11);
  // Eastern northern ridge behind keep & canopy
  ridge([[862, 268], [934, 214], [1004, 240], [1082, 202], [1160, 234], [1238, 214], [1312, 244], [1376, 274]], PAL.mtnLit, PAL.mtnShd, 19);

  // Subtle engraved celestial moon Domina glyph in upper-west sky clear of plaque & keep title
  const dx = 486, dy = 86, dr = 19;
  const domRim = ring(dx, dy, dr, dr, 20);
  parts.push(
    shape(domRim, "cutaway", PAL.stoneLit, null),
    facet(arc(dx + 4, dy, dr * 0.78, dr * 0.92, -78, 78, 10), PAL.stoneMid, false),
    pen([...domRim, domRim[0]], 0.95, { press: [0.9, 0.9], curved: false }),
    line(arc(dx, dy, dr + 6, dr + 6, -40, 210, 18), 0.65, "guide"),
  );

  // Natural billowing rising smoke plume & scorching ember snags above the eastern dry crown
  parts.push(
    drawRisingSmokePlume(),
    strokes([
      [[1218, 266], [1224, 240]], [[1236, 264], [1242, 236]],
      [[1258, 264], [1264, 232]], [[1286, 264], [1292, 234]],
      [[1314, 266], [1310, 242]], [[1338, 268], [1332, 246]],
    ], 1.25, PAL.terracotta),
  );

  return group(parts);
}

// Quiet recessed woodland background colonnade beneath the canopy (delicate architectural depth lines).
function drawUnderCanopyDepth() {
  const parts = [];
  const rnd = dice(29);
  const bgXs = [92, 166, 208, 266, 322, 396, 444, 1028, 1076, 1146, 1200, 1286, 1322];
  const trunks = [];
  for (const x of bgXs) {
    const w = rnd(5.2, 8.8);
    const lean = rnd(-5, 5);
    const y0 = canopyBotAt(x) - 10;
    const y1 = groundAt(x) + 4;
    trunks.push(clampPts([
      [x - w * 0.5 + lean, y0], [x + w * 0.5 + lean, y0],
      [x + w * 0.4, (y0 + y1) * 0.5], [x + w * 0.72, y1],
      [x - w * 0.72, y1], [x - w * 0.4, (y0 + y1) * 0.5],
    ]));
  }
  parts.push(facet(joined(trunks), PAL.barkBg, false));
  for (const tr of trunks) {
    parts.push(pen([tr[0], tr[5], tr[4]], 0.45, { tint: PAL.stoneDk, press: [0.5, 0.5] }));
  }
  return group(parts);
}

// Monumental foreground ancient tree trunks spaced cleanly around every glade, stream, trail, and title,
// with wide clearing bay (x=126..248 -> 100u clear air for "The clearing") and explicit canopy bounds
// [canL, canR] so EVERY upper branch disappears cleanly into foliage!
const FOREGROUND_TRUNKS = [
  { x: 48, w: 20, lean: 4, seed: 11, canL: 24, canR: 144 },
  { x: 132, w: 19, lean: -4, seed: 17, canL: 26, canR: 146 },
  { x: 248, w: 19, lean: 3, seed: 23, canL: 220, canR: 282 },
  { x: 368, w: 21, lean: -4, seed: 31, canL: 332, canR: 580 },
  { x: 1094, w: 23, lean: -4, seed: 43, canL: 892, canR: 1192 },
  { x: 1236, w: 24, lean: 5, seed: 53, canL: 1180, canR: 1370 },
  { x: 1344, w: 22, lean: -5, seed: 61, canL: 1190, canR: 1372 },
];

function drawOneTrunk({ x, w, lean, seed, canL, canR }) {
  const rnd = dice(seed);
  const y0 = groundAt(x) + 6;
  const y1 = canopyBotAt(x) - 18;
  const mid = (t) => [clampX(x + lean * t + Math.sin(t * 4.6 + seed) * w * 0.2), y0 + (y1 - y0) * t];
  const spine = times(9, (i) => mid(i / 8));
  const widths = [1.85, 1.32, 1.02, 0.92, 0.88, 0.86, 0.94, 1.14, 1.44].map((k) => k * w);
  const body = clampPts(P.limb(spine, widths));

  // Arching upper canopy limbs strictly directed UP into their OWN canopy mass [canL, canR]
  // (zero bare brown twigs protruding into empty sky gaps!)
  const bough = (idx, targetX, k) => {
    const [px, py] = spine[idx];
    const tx = Math.max(canL, Math.min(canR, targetX));
    const ty = canopyBotAt(tx) - 22;
    const pts = smooth([
      [px, py],
      [(px + tx) * 0.5, (py + ty) * 0.5 - 6],
      [tx, ty],
    ], 12);
    return clampPts(P.limb(pts, pts.map((_, j) => Math.max(2.5, k * w * (1 - 0.68 * (j / pts.length))))));
  };
  const leftLimb = bough(6, x - w * 2.1, 0.44);
  const rightLimb = bough(7, x + w * 2.0, 0.42);

  // Flaring ground-hugging buttress toes clamped cleanly inside the inner frame margin [20, 1380]
  const toes = [-1, 1].map((s) => clampPts(P.limb([
    [x + s * w * 0.36, y0 - w * 0.72],
    [clampX(x + s * w * 1.05), y0 - 5],
    [clampX(x + s * w * 1.55), y0 + 4],
  ], [w * 0.48, w * 0.25, 2.0])));

  // Shaded bark flank & fine vertical engraved bark flutes
  const shadeSide = clampPts([
    ...spine.map(([px, py], i) => [px + widths[i] * 0.08, py]),
    ...spine.map(([px, py], i) => [px + widths[i] * 0.48, py]).reverse(),
  ]);
  const flutes = times(Math.max(2, Math.round(w / 8)), (fi) => {
    const u = ((fi + 0.5) / Math.max(2, Math.round(w / 8)) - 0.5) * w * 0.62;
    const t0 = rnd(0.10, 0.35);
    const t1 = Math.min(0.86, t0 + rnd(0.24, 0.42));
    return [0, 0.5, 1].map((k) => {
      const [px, py] = mid(t0 + (t1 - t0) * k);
      return [clampX(px + u), py];
    });
  });

  const eastDry = x > 1180;
  return group(
    shape(body, "masonry", eastDry ? PAL.barkLt : PAL.barkMd, null),
    facet(leftLimb, eastDry ? PAL.barkMd : PAL.barkDk, false),
    facet(rightLimb, eastDry ? PAL.barkMd : PAL.barkDk, false),
    ...toes.map((t) => facet(t, eastDry ? PAL.barkMd : PAL.barkDk, false)),
    facet(shadeSide, eastDry ? PAL.barkMd : PAL.barkDk, false),
    ...flutes.map((fl) => pen(fl, 0.65, { tint: PAL.barkDk, press: [0.3, 0.3] })),
  );
}

function drawForegroundTrunks() {
  return group(FOREGROUND_TRUNKS.map(drawOneTrunk));
}

// Broad, billowing botanical canopy cloud with organic tree-crown domes and flush lower shading
// derived directly from the scalloped underside (zero misaligned horizontal shading seams!).
function organicCanopyMass(x0, x1, seed, { dry = false, leftFlat = false, rightFlat = false } = {}) {
  const rnd = dice(seed);
  const yTop = (x) => canopyTopAt(x);
  const yBot = (x) => canopyBotAt(x);
  const spanW = x1 - x0;
  const domes = Math.max(1, Math.round(spanW / 68));
  const sx0 = leftFlat ? x0 : x0 + 14;
  const sx1 = rightFlat ? x1 : x1 - 14;

  // Build explicit top and bottom scalloped arcs so lower shading hugs the bottom contour 100% flush!
  const topCtrl = [];
  if (leftFlat) {
    topCtrl.push([x0, yTop(x0) - 4]);
  } else {
    const midY = (yTop(x0) + yBot(x0)) * 0.5;
    topCtrl.push(
      [x0 + 10, yBot(x0) + 2],
      [x0 - 2, midY + 16],
      [x0 - 3, midY - 12],
      [x0 + 10, yTop(x0) - 4],
    );
  }
  for (let i = 0; i < domes; i++) {
    const ax = sx0 + ((sx1 - sx0) * i) / domes;
    const bx = sx0 + ((sx1 - sx0) * (i + 1)) / domes;
    const mx = (ax + bx) * 0.5 + rnd(-5, 5);
    const bulge = rnd(14, 24);
    if (i > 0) topCtrl.push([ax, yTop(ax) + rnd(0, 4)]);
    topCtrl.push([ax + (bx - ax) * 0.24, yTop(ax) - bulge * 0.72]);
    topCtrl.push([mx, yTop(mx) - bulge]);
    topCtrl.push([ax + (bx - ax) * 0.76, yTop(bx) - bulge * 0.70]);
  }
  if (rightFlat) {
    topCtrl.push([x1, yTop(x1) - 4], [x1, yBot(x1) + 4]);
  } else {
    const midY = (yTop(x1) + yBot(x1)) * 0.5;
    topCtrl.push(
      [x1 - 10, yTop(x1) - 4],
      [x1 + 3, midY - 12],
      [x1 + 2, midY + 16],
      [x1 - 10, yBot(x1) + 2],
    );
  }

  const botCtrl = [];
  const underBays = Math.max(2, Math.round(spanW / 74));
  for (let i = underBays - 1; i >= 0; i--) {
    const ax = sx0 + ((sx1 - sx0) * i) / underBays;
    const bx = sx0 + ((sx1 - sx0) * (i + 1)) / underBays;
    const mx = (ax + bx) * 0.5;
    const dip = rnd(5, 11);
    botCtrl.push([ax + (bx - ax) * 0.74, yBot(bx) + dip * 0.65]);
    botCtrl.push([mx, yBot(mx) + dip]);
    botCtrl.push([ax + (bx - ax) * 0.26, yBot(ax) + dip * 0.62]);
    if (i > 0) botCtrl.push([ax, yBot(ax) - rnd(1, 4)]);
  }
  if (leftFlat) botCtrl.push([x0, yBot(x0) + 4]);

  const outline = clampPts(smooth([...topCtrl, ...botCtrl], 12, true));

  // Derive lower shaded foliage ribbon DIRECTLY from outline's actual lower vertices (100% flush!)
  const lowerEdge = outline.filter(([px, py]) => py >= (yTop(px) + yBot(px)) * 0.52);
  lowerEdge.sort((a, b) => a[0] - b[0]);
  const upperBand = lowerEdge
    .slice()
    .reverse()
    .map(([px, py], idx) => [px, Math.max(yTop(px) + 24, py - 24 - Math.sin(idx * 0.45 + seed) * 4)]);
  const lowerRibbon = lowerEdge.length >= 4 ? [...lowerEdge, ...upperBand] : null;

  // Interwoven horizontal gnarled boughs tucked strictly inside the vaulted roof
  const boughs = [];
  for (let bx = sx0 + 18; bx < sx1 - 36; bx += 78) {
    const by = yTop(bx) + (yBot(bx) - yTop(bx)) * 0.68 + rnd(-4, 4);
    const len = Math.min(sx1 - bx - 12, rnd(52, 82));
    const bPts = smooth([
      [bx, by + rnd(-4, 4)],
      [bx + len * 0.36, by + rnd(-6, 4)],
      [bx + len * 0.72, by + rnd(-4, 6)],
      [bx + len, by + rnd(-4, 4)],
    ], 16);
    boughs.push(P.limb(bPts, [2.8, 4.4, 3.8, 2.2]));
  }

  // Delicate engraved botanical crown arcs suggesting depth inside the roof foliage
  const archStrokes = [];
  for (let i = 0; i < domes; i++) {
    const cx = sx0 + ((sx1 - sx0) * (i + 0.5)) / domes;
    const cy = yTop(cx) + rnd(24, 40);
    const rw = Math.min(26, (sx1 - sx0) / (domes * 2.15));
    const rh = rnd(8, 13);
    archStrokes.push(pen(arc(cx, cy, rw, rh, 198, 342, 8), 0.8, { tint: dry ? PAL.barkDk : PAL.leafDk, press: [0.2, 0.2] }));
  }

  return group(
    shape(outline, "masonry", dry ? PAL.leafAsh : PAL.leafLt, "diagonal"),
    lowerRibbon ? facet(lowerRibbon, dry ? PAL.leafDry : PAL.leafMd, false) : null,
    boughs.length ? facet(joined(boughs), PAL.barkMd, false) : null,
    ...archStrokes,
    pen([...outline, outline[0]], 1.0, { press: [0.9, 0.9], curved: false }),
  );
}

// The vaulted interwoven "Roof of the Forest" spanning x=18..1382, parted cleanly
// around the Keep spires and pierced by the two Year-613 western moonlight gaps.
function drawForestCanopyRoof() {
  return group(
    organicCanopyMass(16, 152, 31, { leftFlat: true }),
    organicCanopyMass(212, 290, 41),
    organicCanopyMass(318, 594, 51),
    organicCanopyMass(878, 1206, 61),
    organicCanopyMass(1168, 1384, 71, { dry: true, rightFlat: true }),
  );
}

// Continuous geological bedrock mass from x=14..1386 down to y=944 using style-native
// tint:null strata ("masonry" / "foundation" / deep shaded "foundation") so Folio gets warm
// archival stone, Blueprint gets deep Prussian navy (100% crisp white subterranean labels!),
// and Ink gets balanced light-to-mid engraving greys with crisp black lettering.
function drawBedrockAndRoots() {
  const parts = [];
  const baseY = 944;

  // Smooth geological strata: keep deepStratum cleanly BELOW "The workroom" & "The library" (y=814)
  // so both cellar labels sit on the warm archival middle bedrock (#c2a57a -> >7.6:1 contrast in Folio,
  // deep Prussian #12304f -> >12:1 crisp white in Blueprint, #d8d8d8 -> >12:1 crisp black in Ink!).
  const midStratum = smooth(
    GROUND_CTRL.map(([x, y], i) => [x, y + 64 + Math.sin(i * 1.1) * 7]),
    20,
  );
  const deepStratum = smooth(
    GROUND_CTRL.map(([x, y], i) => [x, x < 420 ? y + 190 : 858 + Math.cos(i * 0.9) * 7]),
    20,
  );

  const deepPoly = [...deepStratum, [1386, baseY], [14, baseY]];
  parts.push(
    shape([...GROUND, [1386, baseY], [14, baseY]], "masonry", null, "diagonal"),
    shape([...midStratum, [1386, baseY], [14, baseY]], "foundation", null, "cross"),
    shape(deepPoly, "foundation", null, "horizontal"),
    shadow(deepPoly),
    pen(GROUND, 1.35, { press: [1, 1] }),
  );

  // Subtle rocky banks framing the dry stream bed (Bay 2: x=165..213) & eastern army mud trough
  // (x=1142..1188 -> wide clean margin from BOTH Trunk 5 right flare & Trunk 6 left flare!)
  parts.push(
    shape(smooth([[165, 678], [178, 688], [198, 689], [213, 678], [205, 696], [173, 696]], 10, true), "foundation", null, "horizontal"),
    shape(smooth([[1142, 674], [1165, 684], [1188, 674], [1181, 688], [1149, 688]], 10, true), "foundation", null, null),
  );

  // Sculpted organic buttress root filaments reaching into the upper earth stratum
  // (strictly clamped inside x=22..1378 and steered clear of all subterranean vaults & titles).
  const rootGroups = [
    { x: 48, dirs: [1.14, 1.48], len: 86, w: 5.8, seed: 201 },
    { x: 132, dirs: [1.34, 1.82], len: 82, w: 5.2, seed: 207 },
    { x: 248, dirs: [1.22, 1.72], len: 84, w: 5.2, seed: 213 },
    { x: 368, dirs: [1.26, 1.82], len: 92, w: 5.8, seed: 219 },
    { x: 1094, dirs: [1.02, 1.44, 1.76], len: 120, w: 6.2, seed: 227 },
    { x: 1236, dirs: [1.10, 1.56, 2.04], len: 132, w: 6.6, seed: 233 },
    { x: 1344, dirs: [1.62, 2.08], len: 118, w: 6.4, seed: 241 },
  ];
  const rootPolys = [];
  for (const rg of rootGroups) {
    const rnd = dice(rg.seed);
    for (const ang of rg.dirs) {
      let cx = clampX(rg.x + Math.cos(ang) * 10);
      let cy = groundAt(cx) + 6;
      const pts = [[cx, cy]];
      for (let s = 1; s <= 4; s++) {
        const a = ang + rnd(-0.22, 0.22);
        cx = clampX(cx + (Math.cos(a) * rg.len) / 4);
        cy = Math.min(808, cy + (Math.sin(a) * rg.len) / 4);
        pts.push([cx, cy]);
      }
      const sp = smooth(pts, 16);
      rootPolys.push(clampPts(P.limb(sp, sp.map((_, i) => Math.max(1.2, rg.w * (1 - 0.82 * (i / sp.length)))))));
      const [bx, by] = pts[2];
      const ba = ang + (rnd() > 0.5 ? 0.45 : -0.45);
      const bPts = clampPts(smooth([
        [bx, by],
        [clampX(bx + Math.cos(ba) * 22), by + Math.sin(ba) * 20],
        [clampX(bx + Math.cos(ba) * 40), Math.min(808, by + Math.sin(ba) * 38)],
      ], 14));
      rootPolys.push(clampPts(P.limb(bPts, bPts.map((_, i) => Math.max(1.0, rg.w * 0.52 * (1 - 0.78 * (i / bPts.length)))))));
    }
  }
  parts.push(facet(joined(rootPolys), PAL.barkMd, false));

  return group(parts);
}

module.exports = {
  PAL,
  GROUND,
  groundAt,
  canopyTopAt,
  canopyBotAt,
  drawTitlePlaque,
  drawDistantRidges,
  drawUnderCanopyDepth,
  drawForegroundTrunks,
  drawForestCanopyRoof,
  drawBedrockAndRoots,
};
