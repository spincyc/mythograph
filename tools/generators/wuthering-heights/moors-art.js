// Archival museum-print topographic & geological cross-section art for
// wuthering-heights-moors ("Four Miles of Moor", standard: 3).
// True horizontal distance scale: 200u = 1 mile (Thrushcross Grange x=152 -> Park Gate
// x=552 = 2 mi [400u] -> Wuthering Heights x=952 = 2 mi [400u] -> Penistone Crags
// x=1252 = 1.5 mi [300u]; The Nab at x=906 = 0.23 mi below the Heights).
// Shared Folio / Blueprint / Ink language: ALL text-bearing ground, fell, moor, rock,
// signpost cartouche, and title plaque polygons use style-native tint: null so Blueprint
// stays crisp white ink on Prussian navy while Folio stays warm archival buff and Ink
// stays crisp copperplate. Strictly reference-only: zero cartoon figures, zero lollipop
// trees, zero copy-pasted flat clouds, zero K.belongs() route-owned geometry.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { group, smooth, rough, ribbon, ring, box, times, dice, shape, line, heightAt } = K;
const { facet, pen, strokes, joined, diamond } = P;

// Restrained archival accent pigments used ONLY on small non-text decorative elements.
const PAL = {
  goldLit: "#e7be62",
  goldEdge: "#c99638",
  leafDk: "#7a9470",
  leafMd: "#94ad84",
  leafLt: "#b4c7a0",
  barkDk: "#6e5842",
  barkMd: "#8d7458",
  limeWhite: "#f8f4e8",
};

// Main elevation terrain profile at exact 200u/mile scale from Thrushcross Valley (left)
// rising across Thrushcross Park, Gimmerton Beck, Gimmerton Kirk & Three Headstones,
// the Guide-Post, the Limed-Stones Moor Road, The Nab (heather shoulder), Wuthering
// Heights, and Penistone Crags.
const RIDGE_CTRL = [
  [14, 634],
  [84, 636],
  [152, 636], // 0.0 mi: Thrushcross Grange
  [272, 630],
  [392, 622],
  [486, 616],
  [552, 612], // 2.0 mi: Thrushcross Park Gate
  [586, 646], // Gimmerton Beck hollow
  [604, 646],
  [630, 586],
  [656, 560], // Gimmerton Kirk
  [716, 566], // Three Headstones
  [756, 522],
  [788, 482], // Guide-Post
  [834, 444],
  [874, 396],
  [902, 344], // The Nab heather brow (natural ridge shoulder, quarter-mile below WH!)
  [922, 340],
  [952, 286], // 4.0 mi: Wuthering Heights
  [1018, 288],
  [1066, 304], // Far-side dip behind Wuthering Heights
  [1128, 272],
  [1186, 240], // Fairy Cave foot
  [1224, 174],
  [1258, 146], // 5.5 mi: Penistone Crags summit
  [1318, 166],
  [1386, 198],
];

const RIDGE_LINE = smooth(RIDGE_CTRL, 14);

function ridgeY(x) {
  return heightAt(RIDGE_LINE, x);
}

// Canonical moorland road waypoints exported so moors.js routes journeys cleanly alongside the drawn road.
const ROAD_SPINE = [
  [152, 636], // 0: Thrushcross Grange (0.0 mi)
  [252, 630], // 1: Park drive west
  [352, 624], // 2: The Park
  [452, 618], // 3: Park drive east
  [552, 612], // 4: Park Gate (2.0 mi)
  [594, 642], // 5: Gimmerton Beck bridge
  [626, 594], // 6: Kirk climb
  [656, 560], // 7: Gimmerton Kirk
  [716, 566], // 8: Three Headstones
  [754, 524], // 9: Glen climb
  [788, 482], // 10: Guide-Post
  [824, 450], // 11: Lower white stones
  [854, 418], // 12: Limed-stones road mid
  [884, 382], // 13: Upper white stones
  [908, 344], // 14: The Nab shoulder
  [934, 312], // 15: Heights approach
  [952, 286], // 16: Wuthering Heights (4.0 mi)
  [1018, 290], // 17: Behind Heights
  [1072, 304], // 18: Crag dip
  [1132, 272], // 19: Crag ascent
  [1192, 240], // 20: Penistone Crags / Fairy Cave (5.5 mi summit x=1252)
];

// Engraved chamfered archival plaque/cartouche (style-native cutaway, tint: null!).
function chamferPlaque(x, y, w, h, { c = 7, innerRule = false, pins = false, ruleY = null } = {}) {
  const outer = [
    [x + c, y], [x + w - c, y], [x + w, y + c], [x + w, y + h - c],
    [x + w - c, y + h], [x + c, y + h], [x, y + h - c], [x, y + c],
  ];
  const d = 4.2;
  const inner = [
    [x + c + 1.8, y + d], [x + w - c - 1.8, y + d], [x + w - d, y + c + 1.8], [x + w - d, y + h - c - 1.8],
    [x + w - c - 1.8, y + h - d], [x + c + 1.8, y + h - d], [x + d, y + h - c - 1.8], [x + d, y + c + 1.8],
  ];
  const pinShapes = pins
    ? [[x + c, y + c], [x + w - c, y + c], [x + w - c, y + h - c], [x + c, y + h - c]].map(([px, py]) => diamond(px, py, 2.2, 2.2))
    : null;

  return group(
    shape(outer, "cutaway", null, null),
    innerRule && shape(inner, "scaffold", null, null),
    pinShapes && facet(joined(pinShapes), PAL.goldLit, false),
    ruleY !== null && pen([[x + 34, y + ruleY], [x + w - 34, y + ruleY]], 0.65, { press: [0.8, 0.8], curved: false }),
  );
}

// Windswept Pennine fir or gaunt hawthorn leaning steadily in the moorland gale (NEVER lollipops).
function moorTree(x, y, { h = 36, lean = 9, spread = 16, kind = "fir", seed = 7 } = {}) {
  const rnd = dice(seed);
  const tipX = x + lean;
  const trunk = ribbon(
    smooth([[x - 1, y + 1], [x + lean * 0.32, y - h * 0.38], [x + lean * 0.72, y - h * 0.72], [tipX, y - h * 0.92]], 6),
    Math.max(3.2, h * 0.095),
    1.0,
  );
  const parts = [shape(trunk, "roof", PAL.barkDk, null)];

  if (kind === "fir") {
    const tiers = [0.36, 0.55, 0.73, 0.90];
    tiers.forEach((t, i) => {
      const bx = x + lean * t;
      const by = y - h * t;
      const wL = spread * (1 - t * 0.58) * rnd(0.55, 0.78);
      const wR = spread * (1 - t * 0.44) * rnd(1.05, 1.38);
      const th = h * (0.14 - i * 0.015);
      const bough = rough(
        [
          [bx - wL, by + th * 0.6],
          [bx - wL * 0.35, by - th * 0.55],
          [bx + wR * 0.4, by - th * 0.85],
          [bx + wR, by - th * 0.25],
          [bx + wR * 0.68, by + th * 0.45],
          [bx, by + th * 0.75],
        ],
        { amp: 1.4, seed: seed + i * 3, levels: 1, closed: true },
      );
      parts.push(shape(bough, "interior", i % 2 === 0 ? PAL.leafDk : PAL.leafMd, null));
    });
  } else {
    const forkY = y - h * 0.48;
    const fx = x + lean * 0.45;
    const b1 = ribbon(smooth([[fx, forkY], [fx - spread * 0.36, y - h * 0.68]], 5), 1.8, 0.7);
    const b2 = ribbon(smooth([[fx, forkY], [fx + spread * 0.56, y - h * 0.72]], 5), 1.9, 0.7);
    parts.push(shape(b1, "roof", PAL.barkMd, null), shape(b2, "roof", PAL.barkDk, null));
    const lobes = [
      [fx - spread * 0.28, y - h * 0.72, spread * 0.44, h * 0.22, PAL.leafDk],
      [fx + spread * 0.42, y - h * 0.76, spread * 0.52, h * 0.21, PAL.leafMd],
      [fx + spread * 0.08, y - h * 0.86, spread * 0.46, h * 0.20, PAL.leafLt],
    ];
    lobes.forEach(([cx, cy, rx, ry, col], i) => {
      const pts = times(9, (k) => {
        const a = (k / 9) * Math.PI * 2;
        const bump = 0.82 + (k % 2 === 0 ? 0.22 : -0.06) + rnd(-0.07, 0.07);
        return [cx + Math.cos(a) * rx * bump, cy + Math.sin(a) * ry * (Math.sin(a) > 0.2 ? 0.72 : 1) * bump];
      });
      const crown = rough(pts, { amp: 1.4, seed: seed + 13 + i * 5, levels: 1, closed: true });
      parts.push(shape(crown, "interior", col, null));
    });
  }
  return group(parts);
}

// Layer 1: Layered Distant Pennine Fells, Compacted Geological Cross-Section, Beck & Surface Marsh (ALL tint: null!).
function drawFellsAndGeology() {
  const parts = [];

  // High distant West Yorkshire fell horizon (organic mountain depth — replaces flat copy-pasted clouds!)
  const outerFells = smooth(
    [
      [14, 494], [148, 476], [286, 444], [418, 404], [552, 356],
      [688, 326], [824, 286], [952, 242], [1110, 210], [1260, 178], [1386, 166],
    ],
    26,
  );
  parts.push(
    shape([...outerFells, [1386, 826], [14, 826]], "cutaway", null, null),
    pen(outerFells, 0.65, { press: [0.55, 0.55] }),
  );

  // Secondary distant fell ridge framing the valley & Gimmerton slope
  const farFells = smooth(
    [
      [14, 574], [174, 566], [334, 558], [478, 516], [596, 444],
      [718, 404], [848, 356], [964, 276], [1124, 242], [1386, 196],
    ],
    22,
  );
  parts.push(
    shape([...farFells, [1386, 826], [14, 826]], "interior", null, null),
    pen(farFells, 0.85, { press: [0.75, 0.75] }),
  );

  // Mid-slope moor hill cradling Gimmerton hamlet (y=434) & Gimmerton Kirk (y=560)
  const midSlope = smooth(
    [
      [536, 608], [576, 480], [626, 434], [696, 456], [788, 482],
    ],
    14,
  );
  parts.push(
    shape([...midSlope, [788, 666], [536, 666]], "masonry", null, "horizontal"),
    pen(midSlope, 0.8, { press: [0.8, 0.8] }),
  );

  // Primary cross-section moorland surface down to geological datum y=826.
  // Compacted subsurface geological strata stay strictly BELOW the London road signpost, beck, kirkyard, AND Blackhorse Marsh!
  const surface = RIDGE_LINE;
  const subStratum = smooth(
    [
      [14, 722], [220, 724], [440, 730], [614, 748], [768, 756],
      [940, 744], [1072, 650], [1220, 568], [1386, 524],
    ],
    24,
  );
  const deepBedrock = smooth(
    [
      [14, 774], [320, 780], [680, 792], [960, 786], [1150, 716], [1386, 654],
    ],
    26,
  );

  parts.push(
    shape([...surface, [1386, 826], [14, 826]], "masonry", null, "horizontal"),
    shape([...subStratum, [1386, 826], [14, 826]], "foundation", null, "diagonal"),
    shape([...deepBedrock, [1386, 826], [14, 826]], "foundation", null, "cross"),
    pen(surface, 1.45, { press: [1, 1] }),
    pen(subStratum, 0.7, { press: [0.75, 0.75] }),
    pen([[14, 826], [1386, 826]], 1.4, { press: [1, 1], curved: false }),
  );

  // Slope contour & heather/bilberry brow hachures along the moorland climb & The Nab shoulder (x=890..932)
  const hachSegs = [];
  for (let x = 640; x <= 1130; x += 22) {
    const sy = ridgeY(x);
    hachSegs.push([[x, sy + 4], [x - 5, sy + 13 + (x % 3) * 3]]);
  }
  // Extra crisp heather contour ticks defining The Nab brow right below Wuthering Heights (x=892..934)
  for (let x = 892; x <= 932; x += 9) {
    const sy = ridgeY(x);
    hachSegs.push([[x, sy + 5], [x - 4, sy + 16]]);
  }
  parts.push(strokes(hachSegs, 0.58));

  // Sculpted organic water channel for Gimmerton Beck (x=564..626, y=638..668)
  const beck = smooth(
    [
      [564, 642], [580, 636], [598, 640], [616, 636], [626, 646],
      [618, 662], [596, 668], [574, 662], [562, 652],
    ],
    8,
    true,
  );
  parts.push(shape(beck, "water", null, "wave"));

  // BLACKHORSE MARSH: seated 100% ON the light moor surface (x=812..964, y=634..674),
  // cleanly ABOVE the subsurface geological stratum line (y=748..756)!
  const marshBasin = rough(
    smooth([[816, 644], [868, 634], [928, 638], [964, 654], [952, 674], [892, 678], [832, 670], [808, 656]], 10, true),
    { amp: 1.8, seed: 41, levels: 1, closed: true },
  );
  const marshPool1 = smooth([[840, 648], [868, 644], [884, 654], [860, 660], [836, 656]], 6, true);
  const marshPool2 = smooth([[894, 654], [924, 650], [938, 660], [912, 666], [890, 662]], 6, true);
  const reeds = [[826, 658], [836, 646], [886, 646], [942, 656], [874, 668]].flatMap(([rx, ry]) => [
    [[rx, ry], [rx - 2, ry - 9]],
    [[rx + 2, ry], [rx + 3, ry - 11]],
    [[rx + 4, ry], [rx + 6, ry - 8]],
  ]);
  parts.push(
    shape(marshBasin, "interior", null, "horizontal"),
    shape(marshPool1, "water", null, "wave"),
    shape(marshPool2, "water", null, "wave"),
    strokes(reeds, 0.65),
  );

  return group(parts);
}

// Layer 2: Stratified Pennine Gritstone Escarpment of Penistone Crags + Fairy Cave (summit x=1252, 5.5 mi).
function drawCrags() {
  const parts = [];

  const cragBase = [
    [1146, 260], [1166, 224], [1186, 212], [1202, 186], [1222, 174],
    [1236, 146], [1262, 136], [1282, 144], [1302, 134], [1330, 148],
    [1348, 170], [1370, 194], [1374, 240], [1316, 252], [1240, 252], [1174, 264],
  ];
  const upperLedge = [
    [1208, 190], [1234, 168], [1270, 160], [1308, 166], [1340, 180],
    [1332, 200], [1288, 196], [1240, 200], [1214, 204],
  ];
  const midButtress = [
    [1218, 218], [1258, 210], [1318, 212], [1350, 224], [1342, 240], [1280, 238], [1220, 240],
  ];
  // Warm golden last-sun highlight strictly along the western gritstone crest
  const sunEdge = [
    [1202, 186], [1222, 174], [1236, 146], [1262, 136], [1280, 143],
    [1258, 148], [1238, 160], [1226, 178], [1208, 190],
  ];
  const sunEdge2 = [
    [1282, 144], [1302, 134], [1322, 144], [1302, 144], [1286, 150],
  ];
  // Arched recessed cleft of the Fairy Cave beneath the western buttress (x=1192, y=240)
  const caveArch = K.opening(1180, 222, 24, 28, "pointed");

  const cracks = [
    [[1242, 146], [1238, 184]],
    [[1274, 142], [1276, 178]],
    [[1310, 140], [1314, 176]],
    [[1252, 200], [1250, 238]],
    [[1294, 200], [1298, 236]],
    [[1222, 182], [1288, 176], [1336, 184]],
  ];

  parts.push(
    shape(cragBase, "masonry", null, "diagonal"),
    shape(upperLedge, "cutaway", null, "horizontal"),
    shape(midButtress, "foundation", null, "horizontal"),
    facet(sunEdge, PAL.goldLit, false),
    facet(sunEdge2, PAL.goldLit, false),
    shape(caveArch, "foundation", null, "cross"),
    ...cracks.map((seg) => pen(seg, 0.75, { press: [0.7, 0.7], curved: false })),
  );

  return group(parts);
}

// Layer 3: Wuthering Heights farmhouse (x=952), Gimmerton Kirk & Three Headstones, Gimmerton hamlet,
// Guide-Post, Limed-Stones Road, Thrushcross Park (2-mile wall & gatehouse), and Thrushcross Grange (x=152).
function drawBuiltLandscape() {
  const parts = [];

  // 1. Drawn Moorland Road & Carriage Drive (clean twin-kerb roadway following ROAD_SPINE)
  const roadCurve = smooth(ROAD_SPINE.slice(0, 17), 10);
  const cragTrack = smooth(ROAD_SPINE.slice(16), 10);
  const villageBranch = smooth([[788, 482], [732, 474], [682, 456], [626, 434]], 10);
  const westExitRoad = smooth([[152, 636], [76, 638], [34, 650]], 8);
  parts.push(
    shape(ribbon(roadCurve, 7.5, 6.2), "cutaway", null, null),
    pen(K.offset(roadCurve, -3.5), 0.85, { press: [0.9, 0.9] }),
    pen(K.offset(roadCurve, 3.5), 0.85, { press: [0.9, 0.9] }),
    line(cragTrack, 1.0, "guide"),
    line(villageBranch, 0.9, "guide"),
    line(westExitRoad, 0.9, "guide"),
  );

  // Upright lime-daubed waymarking stones along the road from Guide-Post (788) to The Nab (908)
  const whiteStoneSpots = [
    [804, 466], [820, 452], [836, 436], [852, 418], [868, 400], [884, 380], [898, 360],
  ];
  for (const [sx, sy] of whiteStoneSpots) {
    const post = [[sx - 2.2, sy - 1], [sx - 1.8, sy - 11], [sx + 1.8, sy - 10.5], [sx + 2.2, sy - 1]];
    parts.push(shape(post, "cutaway", PAL.limeWhite, null));
  }

  // 2. WUTHERING HEIGHTS farmhouse on the hilltop (4.0 mi, centered at x=952, base y=286)
  const wx = 916, wy = 286;
  parts.push(
    shape(box(wx - 18, wy - 8, 120, 10), "masonry", null, "brick"),
    shape(box(wx, wy - 56, 76, 56), "masonry", null, "brick"),
    shape(box(wx + 74, wy - 40, 26, 40), "masonry", null, "brick"),
    shape([[wx - 5, wy - 56], [wx + 38, wy - 82], [wx + 81, wy - 56]], "roof", null, null),
    shape([[wx + 72, wy - 40], [wx + 87, wy - 54], [wx + 103, wy - 40]], "roof", null, null),
    shape(box(wx + 12, wy - 88, 11, 24), "masonry", null, null),
    shape(box(wx + 58, wy - 86, 11, 22), "masonry", null, null),
    shape(box(wx + 31, wy - 24, 14, 24), "foundation", null, null),
    pen([[wx + 28, wy - 26], [wx + 48, wy - 26]], 1.4, { press: [1, 1], curved: false }),
    ...[wx + 10, wx + 52].flatMap((ux) => [
      shape(box(ux, wy - 46, 16, 11), "glass", null, null),
      pen([[ux + 8, wy - 46], [ux + 8, wy - 35]], 0.7, { curved: false }),
      shape(box(ux, wy - 22, 16, 11), "glass", null, null),
      pen([[ux + 8, wy - 22], [ux + 8, wy - 11]], 0.7, { curved: false }),
    ]),
    shape(ring(wx + 87, wy - 26, 4.2, 4.2, 10), "glass", null, null),
    moorTree(wx - 14, wy - 1, { h: 46, lean: 14, spread: 15, kind: "fir", seed: 11 }),
    moorTree(wx - 28, wy + 7, { h: 32, lean: 12, spread: 13, kind: "thorn", seed: 15 }),
    moorTree(wx + 112, wy + 2, { h: 28, lean: 11, spread: 13, kind: "thorn", seed: 19 }),
  );

  // 3. THE GUIDE-POST rough gritstone sand-pillar (x=788, y=482)
  const gx = 788, gy = 482;
  parts.push(
    shape([[gx - 6, gy + 2], [gx - 4.5, gy - 28], [gx, gy - 32], [gx + 4.5, gy - 28], [gx + 6, gy + 2]], "masonry", null, null),
    pen([[gx - 12, gy - 22], [gx + 12, gy - 22]], 1.2, { press: [1, 1], curved: false }),
  );

  // 4. GIMMERTON HAMLET small hillside cottages high above the kirk (x=592..662, y=434)
  for (const [cx, cy, cw, ch] of [[592, 438, 22, 16], [616, 432, 26, 19], [644, 438, 20, 15]]) {
    parts.push(
      shape(box(cx, cy - ch, cw, ch), "masonry", null, null),
      shape([[cx - 2, cy - ch], [cx + cw / 2, cy - ch - 9], [cx + cw + 2, cy - ch]], "roof", null, null),
    );
  }

  // 5. GIMMERTON KIRK & THE THREE HEADSTONES (x=634..744, y=560..566)
  const kx = 634, ky = 560;
  parts.push(
    shape(box(kx, ky - 34, 46, 34), "masonry", null, "brick"),
    shape([[kx - 3, ky - 34], [kx + 23, ky - 50], [kx + 49, ky - 34]], "roof", null, null),
    shape(box(kx + 4, ky - 55, 10, 16), "masonry", null, null),
    shape([[kx + 3, ky - 55], [kx + 9, ky - 62], [kx + 15, ky - 55]], "roof", null, null),
    shape(K.opening(kx + 18, ky - 24, 9, 14, "pointed"), "glass", null, null),
    shape(K.opening(kx + 32, ky - 24, 9, 14, "pointed"), "glass", null, null),
    moorTree(kx - 14, ky + 4, { h: 40, lean: 7, spread: 13, kind: "fir", seed: 25 }),
    moorTree(kx + 56, ky + 2, { h: 34, lean: 6, spread: 12, kind: "fir", seed: 27 }),
    // Low kirkyard wall & three plain headstones (x=698..744)
    shape(box(kx + 64, ky - 2, 46, 9), "masonry", null, "brick"),
    ...[
      [kx + 72, ky - 2, 15, 0],
      [kx + 86, ky - 1, 17, -1],
      [kx + 100, ky - 2, 15, 0.5],
    ].map(([hx, hy, hh, tilt]) =>
      shape([[hx - 3.5, hy], [hx - 3.5 + tilt, hy - hh + 3], [hx + tilt, hy - hh], [hx + 3.5 + tilt, hy - hh + 3], [hx + 3.5, hy]], "cutaway", null, null),
    ),
  );

  // 6. THRUSHCROSS PARK 2-mile stone wall, parkland trees & gatehouse (x=224..566, gate at x=552!)
  const wallPts = [[224, 628], [328, 622], [438, 616], [544, 608]];
  parts.push(
    shape([...wallPts, [544, 620], [438, 628], [328, 634], [224, 640]], "masonry", null, "brick"),
    shape(box(540, 590, 24, 26), "masonry", null, "brick"),
    shape([[537, 590], [552, 578], [567, 590]], "roof", null, null),
    shape(box(548, 602, 8, 14), "foundation", null, null),
    // Stone bridge crossing Gimmerton Beck (x=574..614)
    shape([[574, 644], [586, 636], [602, 636], [614, 644], [614, 649], [602, 643], [586, 643], [574, 649]], "masonry", null, null),
    moorTree(264, 628, { h: 48, lean: 2, spread: 22, kind: "thorn", seed: 51 }),
    moorTree(326, 624, { h: 44, lean: 3, spread: 20, kind: "thorn", seed: 53 }),
    moorTree(386, 620, { h: 52, lean: 2, spread: 23, kind: "fir", seed: 55 }),
    moorTree(454, 616, { h: 46, lean: 3, spread: 21, kind: "thorn", seed: 57 }),
    moorTree(514, 612, { h: 42, lean: 2, spread: 19, kind: "fir", seed: 59 }),
  );

  // 7. THRUSHCROSS GRANGE manor house in the valley (0.0 mi, centered at x=152, base y=636)
  const tx = 94, ty = 636;
  parts.push(
    moorTree(tx - 24, ty + 2, { h: 50, lean: 2, spread: 22, kind: "thorn", seed: 61 }),
    moorTree(tx + 134, ty - 2, { h: 46, lean: 2, spread: 20, kind: "thorn", seed: 63 }),
    shape(box(tx, ty - 42, 118, 42), "cutaway", null, null),
    shape(box(tx + 32, ty - 52, 54, 52), "cutaway", null, null),
    shape([[tx - 4, ty - 42], [tx + 12, ty - 54], [tx + 106, ty - 54], [tx + 122, ty - 42]], "roof", null, null),
    shape([[tx + 28, ty - 52], [tx + 59, ty - 68], [tx + 90, ty - 52]], "roof", null, null),
    shape(box(tx + 14, ty - 64, 9, 14), "masonry", null, null),
    shape(box(tx + 95, ty - 64, 9, 14), "masonry", null, null),
    ...[tx + 10, tx + 40, tx + 68, tx + 96].map((ux) =>
      group(
        shape(box(ux, ty - 38, 12, 13), "glass", null, null),
        shape(box(ux, ty - 20, 12, 14), "glass", null, null),
        pen([[ux + 6, ty - 38], [ux + 6, ty - 25]], 0.55, { curved: false }),
        pen([[ux + 6, ty - 20], [ux + 6, ty - 6]], 0.55, { curved: false }),
      ),
    ),
    shape(box(tx + 53, ty - 22, 12, 22), "foundation", null, null),
  );

  return group(parts);
}

// Layer 4: True-Scale Distance Datum Bar (2 mi : 2 mi : 1.5 mi = 400u : 400u : 300u),
// Framed Off-Moor Margin Signpost Cartouches, and Archival Title Plaque.
function drawDatumAndPlaque() {
  const parts = [];

  // Horizontal distance datum plinth (y=844..920)
  parts.push(chamferPlaque(34, 844, 1332, 76, { c: 6 }));

  // Three mathematically proportional brackets: 152..552 (2 mi), 552..952 (2 mi), 952..1252 (1.5 mi)
  for (const [x0, x1, sy] of [[152, 552, 862], [552, 952, 862], [952, 1252, 862]]) {
    parts.push(
      pen([[x0, sy], [x1, sy]], 0.95, { press: [1, 1], curved: false }),
      pen([[x0, sy - 6], [x0, sy + 6]], 1.0, { press: [1, 1], curved: false }),
      pen([[x1, sy - 6], [x1, sy + 6]], 1.0, { press: [1, 1], curved: false }),
      facet(diamond(x0 + 5, sy, 2.5, 2.2), PAL.goldEdge, false),
      facet(diamond(x1 - 5, sy, 2.5, 2.2), PAL.goldEdge, false),
    );
  }
  for (const dx of [152, 552, 952, 1252]) {
    parts.push(line([[dx, 826], [dx, 856]], 0.7, "guide"));
  }

  // Framed margin signpost cartouches for Liverpool (upper road horizon) & London (valley exit road)
  // Both seated strictly ABOVE the geological subsurface strata (NEVER in bare sky or buried in subsoil!).
  parts.push(
    chamferPlaque(28, 412, 232, 42, { c: 5 }),
    shape([[36, 433], [48, 426], [48, 440]], "masonry", null, null),
    line([[260, 433], [322, 444]], 0.8, "guide"),

    chamferPlaque(28, 666, 274, 42, { c: 5 }),
    shape([[36, 687], [48, 680], [48, 694]], "masonry", null, null),
    line([[34, 650], [34, 666]], 0.8, "guide"),
  );

  // Archival museum title plaque in upper-left open sky
  parts.push(chamferPlaque(34, 28, 514, 110, { c: 8, innerRule: true, pins: true, ruleY: 47 }));

  return group(parts);
}

function buildMoorsScene() {
  return group(
    drawFellsAndGeology(),
    drawCrags(),
    drawBuiltLandscape(),
    drawDatumAndPlaque(),
  );
}

module.exports = {
  PAL,
  ROAD_SPINE,
  ridgeY,
  buildMoorsScene,
};
