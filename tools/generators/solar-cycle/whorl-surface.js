// Architectural surface elevations for solar-whorl (standard: 3):
// West Pole bulkhead & reactor rotunda, East Pole Mainframe & Pylon sanctuary,
// sculpted Mountains That Look at Mountains, General Saba's Airship & Fliers,
// terraced Viron (Sun Street Manteion -> Alambrera -> Palatine Hill -> Grand Manteion),
// Blood's Villa, Shrine of Scylla, wave-hatched Lake Limna, Limna, and Endroad.
// Strictly reference-only: ZERO K.belongs() story layers, ZERO neon glow pools.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { PAL, SUN_Y, floorY } = require("./whorl-shell");
const { group, place, smooth, rough, ribbon, ring, arc, box, times, dice, shade, shape, line, opening, heightAt } = K;
const { facet, pen, strokes, joined } = P;

function gnarledTree(x, y, { h = 30, spread = 17, trunk = PAL.barkDk, leaf = PAL.leafMd, seed = 21 } = {}) {
  const rnd = dice(seed);
  const spine = smooth([[x - 1.1, y], [x + rnd(-2.0, 2.0), y - h * 0.35], [x + rnd(-1.8, 1.8), y - h * 0.68]], 10);
  const lobe = (cx, cy, rx, ry, t, s) => {
    const pts = rough(ring(cx, cy, rx, ry, 8 + (s % 2)), { amp: Math.min(rx, ry) * 0.26, seed: s, levels: 1 });
    return group(facet(pts, t, false), pen([...pts, pts[0]], 0.65, { press: [0.8, 0.8], curved: false }));
  };
  return group(
    lobe(x + spread * 0.34, y - h * 0.76, spread * 0.4, h * 0.19, shade(leaf, 0.88), seed + 1),
    lobe(x - spread * 0.32, y - h * 0.78, spread * 0.42, h * 0.2, shade(leaf, 0.94), seed + 2),
    facet(ribbon(spine, Math.max(2.6, h * 0.09), Math.max(1.2, h * 0.045)), trunk, false),
    lobe(x, y - h * 0.88, spread * 0.44, h * 0.19, leaf, seed + 3),
  );
}

function poplarTree(x, y, { h = 21, w = 5.0, tint = PAL.leafMd, seed = 51 } = {}) {
  const rnd = dice(seed);
  const pts = [
    [x, y - h],
    [x + w * 0.44, y - h * 0.78],
    [x + w * 0.62 * rnd(0.9, 1.1), y - h * 0.54],
    [x + w * 0.48, y - h * 0.3],
    [x + w * 0.22, y - h * 0.15],
    [x - w * 0.22, y - h * 0.15],
    [x - w * 0.48, y - h * 0.3],
    [x - w * 0.62 * rnd(0.9, 1.1), y - h * 0.54],
    [x - w * 0.44, y - h * 0.78],
  ];
  return group(
    facet([[x - 0.9, y], [x - 0.7, y - h * 0.22], [x + 0.7, y - h * 0.22], [x + 0.9, y]], PAL.barkDk, false),
    facet(pts, tint, false),
    pen([...pts, pts[0]], 0.6, { press: [0.8, 0.8], curved: false }),
  );
}

// Sculpted organic mountain ridge tapering cleanly into adjacent slopes with architectural ridge ink lines.
function mountainRidgeBand(skyPts, basePts, litTint, shdTint, hatch = "diagonal") {
  const sky = smooth(skyPts, 12);
  const base = smooth(basePts, 16);
  const parts = [
    facet([...sky, ...base.slice().reverse()], litTint, false),
    pen(sky, 0.95, { press: [0.85, 0.85] }),
  ];
  for (let i = 1; i < skyPts.length - 1; i++) {
    const prev = skyPts[i - 1], cur = skyPts[i], next = skyPts[i + 1];
    if (cur[1] < prev[1] && cur[1] <= next[1]) {
      const bY = heightAt(base, Math.max(base[0][0], Math.min(base.at(-1)[0], cur[0] + 10)));
      const bRight = heightAt(base, Math.max(base[0][0], Math.min(base.at(-1)[0], next[0])));
      parts.push(
        shape(
          [
            cur,
            [cur[0] * 0.48 + next[0] * 0.52, cur[1] * 0.48 + next[1] * 0.52 + 4],
            next,
            [next[0] - 3, bRight],
            [cur[0] + 3, bY],
            [cur[0] + 5, (cur[1] + bY) * 0.48],
          ],
          "masonry",
          shdTint,
          hatch,
        ),
      );
    }
  }
  return group(parts);
}

// Arched colonnade batched via P.joined so openings stay light and crisp across all styles.
function cleanArcade(x, y, w, h, n, wallTint, openTint) {
  const s = w / n;
  const arches = times(n, (i) => opening(x + s * i + s * 0.14, y + h * 0.12, s * 0.72, h * 0.88, "round"));
  return group(
    shape(box(x, y, w, h), "masonry", wallTint, null),
    facet(joined(arches), openTint, false),
    ...arches.map((a) => pen(a, 0.65, { press: [0.8, 0.8], curved: false })),
  );
}

// Architectural vaulted chamber outline with custom arch spring ratio & segment count.
function batteredVault(x, y, w, h, batter = 5, { spring = 0.44, n = 12 } = {}) {
  const m = x + w / 2;
  return [
    [x + batter, y + h],
    [x, y + h * spring],
    ...arc(m, y + h * spring, w / 2, h * spring, 180, 360, n),
    [x + w, y + h * spring],
    [x + w - batter, y + h],
  ];
}

// Layer 5: Vaulted West Pole Bulkhead, Reactor Rotunda & Docked Orbital Lander.
function drawWestPoleBulkhead() {
  const parts = [];

  const wallOuter = smooth([[190, 224], [124, 286], [86, 376], [78, 466], [94, 562], [138, 646], [202, 704]], 16);
  const wallInner = smooth([[198, 264], [174, 344], [170, 466], [184, 568], [204, 628]], 16);
  parts.push(
    shape([...wallOuter, ...wallInner.slice().reverse()], "metal", null, "cross"),
    shape(
      [[152, 248], [190, 248], [186, 368], [186, 526], [202, 622], [176, 622], [150, 522], [146, 372]],
      "masonry",
      null,
      "brick",
    ),
  );

  // Axial Long Sun western emitter collar & vertical plasma feed duct
  parts.push(
    shape([[152, SUN_Y - 16], [194, SUN_Y - 12], [194, SUN_Y + 12], [152, SUN_Y + 16]], "metal", PAL.ironLit, null),
    shape(box(134, SUN_Y + 16, 16, 114), "metal", PAL.ironMid, null),
    shape(box(139, SUN_Y + 16, 6, 114), "glass", PAL.sunCore, null),
  );

  // Vaulted WEST POLE REACTOR & VIEWING ROTUNDA (reference architectural section)
  parts.push(
    shape(batteredVault(94, 384, 88, 88, 4, { spring: 0.48, n: 13 }), "metal", null, "cross"),
    shape(batteredVault(100, 392, 76, 76, 4, { spring: 0.48, n: 11 }), "interior", null, null),
    shape(ring(138, 428, 14, 12.6, 14), "metal", PAL.ochreWarm, null),
    shape(ring(138, 428, 8.2, 7.4, 12), "glass", PAL.sunCore, null),
    facet(ring(138, 428, 3.8, 3.4, 10), PAL.sunWhite, false),
    strokes([[[112, 428], [164, 428]], [[138, 402], [138, 454]]], 0.85, PAL.ironDk),
    line([[104, 458], [172, 458]], 1.4, "deck"),
    // Viewing Room arched observation glass & medical bay chamber marker
    shape(opening(104, 404, 18, 18, "round"), "glass", null, null),
    shape(ring(164, 412, 4.2, 4.2, 10), "glass", PAL.tunnelAccent, null),
  );

  // Lower West Pole Airlock Chamber & Docked Orbital Lander poised toward Blue
  parts.push(
    shape(batteredVault(102, 474, 64, 72, 4, { spring: 0.40, n: 10 }), "metal", null, "cross"),
    shape(batteredVault(108, 480, 52, 62, 4, { spring: 0.40, n: 9 }), "interior", null, null),
    line([[136, 468], [136, 542]], 1.0, "shaft"),
    place(
      group(
        shape([[-12, 10], [-22, 26], [-8, 22]], "metal", PAL.ironMid, null),
        shape([[12, 10], [22, 26], [8, 22]], "metal", PAL.ironMid, null),
        shape([[-10, -24], [10, -24], [14, 18], [9, 26], [-9, 26], [-14, 18]], "metal", PAL.ironLit, null),
        facet([[0, -24], [10, -24], [14, 18], [9, 26], [0, 26]], PAL.ironMid, false),
        shape(arc(0, 24, 10, 9, 0, 180, 10), "glass", null, null),
        facet(box(-6, -12, 12, 3.2), PAL.sunCore, false),
        facet(box(-6, -2, 12, 3.2), PAL.sunCore, false),
      ),
      106,
      584,
      { scale: 0.98, turn: 24 },
    ),
  );

  return group(parts);
}

// Layer 6: East Pole Mainframe Sanctuary & Concentric Mountains That Look at Mountains.
function drawEastPoleMainframeAndMountains() {
  const parts = [];

  // Eastern Rocky Desert terrace, whitewashed Trivigaunte WEST of the mountains,
  // and anthropomorphic Pas-Shaped City on the rocky desert bluff
  parts.push(
    shape(
      smooth([[1076, 558], [1096, 538], [1148, 532], [1172, 542], [1166, 556], [1124, 568], [1082, 572]], 10, true),
      "masonry",
      PAL.stoneMid,
      "horizontal",
    ),
    // Tall whitewashed TRIVIGAUNTE & Rani's Palace seated on the eastern plains west of the peaks
    shape(box(1096, 514, 10, 28), "masonry", PAL.stoneLit, null),
    shape(box(1106, 504, 11, 38), "masonry", PAL.stoneLit, null),
    shape(box(1117, 496, 11, 44), "masonry", PAL.stoneMid, null),
    shape([[1115, 496], [1122.5, 484], [1130, 496]], "roof", PAL.crimson, null),
    facet(box(1110, 510, 3.6, 5.5), PAL.hallLit, false),
    facet(box(1121, 502, 3.6, 6.5), PAL.hallLit, false),
    // Anthropomorphic PAS-SHAPED CITY on terraced rocky bench east of Trivigaunte
    shape([[1134, 540], [1142, 514], [1162, 510], [1168, 534], [1166, 552], [1134, 552]], "masonry", PAL.stoneShd, null),
    shape(
      [
        [1149, 492], [1153, 496], [1160, 499], [1158, 504], [1154, 503],
        [1155, 513], [1151, 513], [1149, 507], [1147, 513], [1143, 513],
        [1144, 503], [1140, 504], [1138, 499], [1145, 496],
      ],
      "masonry",
      PAL.ochreWarm,
      null,
    ),
  );

  // MOUNTAINS THAT LOOK AT MOUNTAINS — THREE engraved concentric alpine ranges
  // rising strictly EAST of Trivigaunte & Pas-Shaped City (x=1164..1284) up to East Pole!
  parts.push(
    mountainRidgeBand(
      [[1164, 502], [1186, 444], [1202, 456], [1226, 404], [1246, 422], [1266, 386], [1282, 424]],
      [[1164, 506], [1224, 482], [1282, 434]],
      PAL.stoneLit,
      PAL.stoneMid,
      "horizontal",
    ),
    mountainRidgeBand(
      [[1166, 526], [1192, 458], [1210, 472], [1234, 420], [1252, 440], [1270, 406], [1284, 446]],
      [[1166, 532], [1228, 500], [1284, 454]],
      PAL.stoneMid,
      PAL.stoneShd,
      "diagonal",
    ),
    mountainRidgeBand(
      [[1162, 554], [1188, 492], [1208, 504], [1230, 458], [1248, 474], [1266, 444], [1282, 478]],
      [[1162, 560], [1226, 522], [1282, 484]],
      PAL.stoneLit,
      PAL.stoneDk,
      "diagonal",
    ),
  );

  // Curved East Pole armored bulkhead framing x=1218..1344
  const eastOuter = smooth([[1218, 196], [1284, 246], [1328, 328], [1342, 418], [1312, 514], [1234, 606]], 16);
  const eastInner = smooth([[1208, 232], [1258, 288], [1292, 368], [1282, 468], [1216, 558]], 16);
  parts.push(shape([...eastOuter, ...eastInner.slice().reverse()], "metal", null, "cross"));

  // Vaulted East Pole MAINFRAME & THE PYLON Sanctuary — drafted architectural apse
  const mfVault = smooth(
    [
      [1230, 240], [1262, 214], [1302, 224], [1328, 272], [1334, 336],
      [1318, 386], [1276, 398], [1236, 374], [1228, 304],
    ],
    16,
    true,
  );
  parts.push(
    shape(mfVault, "metal", null, "cross"),
    shape(batteredVault(1240, 230, 82, 156, 5, { spring: 0.34, n: 14 }), "cutaway", null, null),
    // Concentric vaulted cathedral arches inside Mainframe
    pen(arc(1281, 294, 34, 52, 190, 350, 12), 0.9, { press: [0.7, 0.7] }),
    pen(arc(1281, 294, 24, 38, 190, 350, 10), 0.75, { press: [0.7, 0.7] }),
    // Monumental tapered faceted MAINFRAME PYLON anchoring the eastern Long Sun!
    shape([[1248, SUN_Y - 15], [1274, SUN_Y - 19], [1274, SUN_Y + 17], [1248, SUN_Y + 13]], "metal", PAL.ironLit, null),
    shape([[1272, 224], [1296, 224], [1304, 390], [1264, 390]], "metal", PAL.ironLit, null),
    facet([[1284, 224], [1296, 224], [1304, 390], [1284, 390]], PAL.ironMid, false),
    shape([[1260, 354], [1268, 326], [1268, 390], [1256, 390]], "metal", PAL.ironMid, null),
    shape([[1300, 326], [1308, 354], [1312, 390], [1300, 390]], "metal", PAL.ironDk, null),
    shape(box(1280, 240, 8, 136), "glass", PAL.sunGold, null),
    facet(box(1282, 246, 4, 124), PAL.sunWhite, false),
    // Hovering computational monolith slabs flanking the Pylon
    ...[
      [1243, 286, 12, 34, PAL.glassTint],
      [1248, 332, 14, 28, PAL.sunCore],
      [1306, 280, 13, 38, PAL.glassTint],
      [1304, 332, 13, 28, PAL.ochreWarm],
    ].map(([mx, my, mw, mh, gcol]) =>
      group(
        shape([[mx, my + 2], [mx + mw, my], [mx + mw, my + mh], [mx, my + mh + 2]], "metal", PAL.ironMid, null),
        facet(box(mx + 3, my + 6, 3.2, mh - 12), gcol, false),
      ),
    ),
  );

  return group(parts);
}

// Layer 7: Architectural elevation of General Saba's Airship, escort dirigibles, Fliers & floaters.
function drawAirshipsAndFliers() {
  const parts = [];

  // Monumental drafted flagship: GENERAL SABA'S AIRSHIP (x=926, y=344)
  const ax = 926, ay = 344;
  const envHull = smooth(
    [
      [ax - 76, ay], [ax - 60, ay - 17], [ax - 22, ay - 23], [ax + 26, ay - 21],
      [ax + 62, ay - 12], [ax + 80, ay], [ax + 62, ay + 12], [ax + 26, ay + 21],
      [ax - 22, ay + 23], [ax - 60, ay + 17],
    ],
    12,
    true,
  );
  const envBellyShd = smooth(
    [
      [ax - 72, ay + 3], [ax - 22, ay + 9], [ax + 26, ay + 8], [ax + 74, ay + 2],
      [ax + 58, ay + 12], [ax + 24, ay + 20], [ax - 22, ay + 22], [ax - 58, ay + 16],
    ],
    12,
    true,
  );
  parts.push(
    // Dorsal & ventral steering fins + crimson Trivigaunti pennant
    shape([[ax - 34, ay - 20], [ax - 70, ay - 33], [ax - 78, ay - 26], [ax - 62, ay - 12]], "roof", PAL.tileDk, null),
    shape([[ax - 34, ay + 20], [ax - 70, ay + 32], [ax - 78, ay + 25], [ax - 62, ay + 12]], "roof", PAL.tileDk, null),
    shape([[ax - 78, ay - 26], [ax - 95, ay - 30], [ax - 89, ay - 26], [ax - 95, ay - 22]], "roof", PAL.crimson, null),
    // Linen gasbag envelope with crisp architectural gore ribs & pen silhouette
    shape(envHull, "masonry", PAL.stoneLit, null),
    facet(envBellyShd, PAL.stoneMid, false),
    pen([...envHull, envHull[0]], 1.15, { press: [0.9, 0.9], curved: false }),
    // Brass mooring nose cone
    shape([[ax + 70, ay - 9], [ax + 80, ay], [ax + 70, ay + 9], [ax + 73, ay]], "metal", PAL.sunGold, null),
    // Longitudinal keel spine & curved transverse gore ribs
    pen(smooth([[ax - 74, ay], [ax, ay - 1], [ax + 78, ay]], 18), 0.75, { press: [0.7, 0.7] }),
    ...[-50, -28, -6, 16, 38, 56].map((dx) => {
      const h = 21 * Math.sqrt(Math.max(0.14, 1 - (dx / 78) ** 2));
      return pen([[ax + dx, ay - h], [ax + dx + 1.4, ay + h]], 0.6, { press: [0.7, 0.7] });
    }),
    // Four propeller booms & engine nacelles
    ...[-42, -16, 16, 42].flatMap((dx) => [
      pen([[ax + dx, ay + 20], [ax + dx, ay + 27]], 0.85, { press: [0.8, 0.8] }),
      shape(box(ax + dx - 3.6, ay + 25, 7.2, 3.2), "metal", PAL.ironMid, null),
    ]),
    // Suspension rigging cables to slung officer gondola
    line([[ax - 34, ay + 21], [ax - 24, ay + 34]], 0.7, "cable"),
    line([[ax - 14, ay + 22], [ax - 11, ay + 34]], 0.7, "cable"),
    line([[ax + 14, ay + 22], [ax + 11, ay + 34]], 0.7, "cable"),
    line([[ax + 34, ay + 20], [ax + 24, ay + 34]], 0.7, "cable"),
    shape([[ax - 28, ay + 34], [ax + 28, ay + 34], [ax + 32, ay + 39], [ax + 24, ay + 45], [ax - 24, ay + 45], [ax - 32, ay + 39]], "masonry", PAL.barkMd, null),
    shape(box(ax - 18, ay + 36, 36, 5.5), "glass", PAL.hallLit, null),
  );

  // Escort Trivigaunti dirigibles
  const smallAirship = (sx, sy, sc = 0.45, flp = false) =>
    place(
      group(
        shape([[-36, -8], [-50, -15], [-46, -5]], "roof", PAL.tileDk, null),
        shape([[-36, 8], [-50, 14], [-46, 5]], "roof", PAL.tileDk, null),
        shape(ring(0, 0, 46, 13, 14), "masonry", PAL.stoneMid, null),
        shape(box(-14, 15, 28, 6), "masonry", PAL.barkMd, null),
        pen([[-14, 11], [-10, 15]], 0.7, { press: [0.8, 0.8] }),
        pen([[14, 11], [10, 15]], 0.7, { press: [0.8, 0.8] }),
      ),
      sx,
      sy,
      { scale: sc, flip: flp },
    );
  parts.push(
    smallAirship(776, 336, 0.46, false),
    smallAirship(1078, 326, 0.40, true),
  );

  // Delicate drafted gossamer Fliers & hovering Ayuntamiento floaters in SKY ABOVE VIRON
  const flier = (fx, fy, sc = 1, flp = false) =>
    place(
      group(
        shape([[0, 0], [-14, -8], [-22, -4], [-10, 1], [-16, 4], [0, 2]], "glass", PAL.hallLit, null),
        shape([[0, 0], [14, -8], [22, -4], [10, 1], [16, 4], [0, 2]], "glass", PAL.hallLit, null),
        facet([[0, -3], [2.4, 4], [-2.4, 4]], PAL.barkDk, false),
      ),
      fx,
      fy,
      { scale: sc, flip: flp },
    );
  parts.push(flier(450, 354, 0.9, false), flier(502, 342, 0.76, true), flier(542, 362, 0.68, false));

  const floater = (fx, fy) =>
    group(
      shape([[fx - 13, fy], [fx - 7, fy - 4], [fx + 7, fy - 4], [fx + 13, fy], [fx + 8, fy + 3.5], [fx - 8, fy + 3.5]], "metal", PAL.ironMid, null),
      shape(box(fx - 5, fy - 3, 10, 2.4), "glass", null, null),
    );
  parts.push(floater(456, 404), floater(608, 404), floater(704, 406));

  return group(parts);
}

// Layer 8: Terraced Piranesian Viron — receding limestone urban hillside tiers,
// Sun Street Manteion cutaway, Orchid's Yellow House, Market, Alambrera fortress,
// and Palatine Hill acropolis (Juzgado, Caldé's Palace, Prolocutor's, Grand Manteion).
function drawVironAndSunStreet() {
  const parts = [];

  // Two soft receding background urban hillside tiers (archival stone silhouettes)
  const farSkyline = [
    [206, 588], [218, 542], [244, 536], [258, 520], [284, 522], [296, 538], [326, 528],
    [354, 512], [386, 524], [416, 506], [448, 516], [486, 498], [526, 504], [566, 476],
    [608, 458], [654, 446], [708, 454], [744, 490], [768, 566], [768, 608], [206, 608],
  ];
  const midSkyline = [
    [214, 588], [230, 554], [260, 548], [278, 540], [308, 544], [336, 532], [374, 536],
    [408, 526], [440, 534], [478, 518], [516, 520], [552, 496], [592, 482], [634, 470],
    [690, 468], [730, 484], [756, 522], [768, 568], [768, 608], [214, 608],
  ];

  parts.push(
    facet(farSkyline, PAL.stoneLit, false),
    pen(farSkyline.slice(0, -2), 0.6, { press: [0.8, 0.8], curved: false }),
    facet(midSkyline, PAL.stoneMid, false),
    pen(midSkyline.slice(0, -2), 0.7, { press: [0.8, 0.8], curved: false }),
    // Stepped limestone Palatine acropolis retaining bastions & arched viaduct vaults
    shape([[546, 598], [588, 558], [636, 522], [732, 526], [768, 570], [768, 624], [546, 624]], "masonry", null, "brick"),
    facet([[584, 564], [636, 522], [688, 522], [688, 618], [584, 618]], PAL.stoneLit, false),
    cleanArcade(598, 592, 82, 24, 4, PAL.stoneShd, PAL.stoneDk),
  );

  // 1. BURNED QUARTER, OLD CEMETERY & TEASEL'S TENEMENT (x=204..284)
  const bqY = floorY(228);
  parts.push(
    shape([[206, bqY], [206, bqY - 26], [216, bqY - 34], [224, bqY - 18], [232, bqY - 30], [242, bqY - 14], [246, bqY]], "masonry", PAL.stoneShd, null),
    facet(box(212, bqY - 14, 10, 14), PAL.stoneDk, false),
    facet(box(234, bqY - 12, 8, 12), PAL.stoneDk, false),
    poplarTree(250, floorY(250), { h: 24, w: 5.0, tint: PAL.leafDk, seed: 81 }),
    poplarTree(267, floorY(267), { h: 20, w: 4.5, tint: PAL.leafDk, seed: 82 }),
    shape([[254, floorY(258)], [254, floorY(258) - 10], [258, floorY(258) - 13], [262, floorY(258) - 10], [262, floorY(258)]], "masonry", PAL.stoneLit, null),
    shape(box(268, floorY(276) - 44, 16, 44), "masonry", PAL.stoneMid, null),
    shape([[266, floorY(276) - 44], [276, floorY(276) - 50], [286, floorY(276) - 44]], "roof", PAL.tileDk, null),
    ...[35, 25, 15].map((dy) => facet(box(272, floorY(276) - dy, 3.6, 5), PAL.hallLit, false)),
  );

  // 2. SUN STREET PALAESTRA & BALL COURT (x=280..320)
  const palY = floorY(296);
  parts.push(
    shape(box(282, palY - 26, 24, 26), "masonry", PAL.stoneLit, null),
    shape([[280, palY - 26], [294, palY - 35], [308, palY - 26]], "roof", PAL.tileRoof, null),
    facet(box(286, palY - 18, 7, 9), PAL.hallLit, false),
    shape(box(306, palY - 12, 14, 12), "masonry", PAL.stoneMid, null),
  );

  // 3. ARCHITECTURAL CUTAWAY: SUN STREET MANTEION & SACRED WINDOW (x=318..376)
  const mY = floorY(346);
  parts.push(
    shape(box(318, mY - 54, 58, 54), "masonry", null, "brick"),
    // Red-clay temple roof with open roof god-gate
    shape([[314, mY - 54], [342, mY - 74], [352, mY - 74], [380, mY - 54]], "roof", PAL.tileRoof, null),
    facet([[347, mY - 74], [352, mY - 74], [380, mY - 54], [356, mY - 54]], PAL.tileDk, false),
    // Cutaway sanctuary interior + framed glass Sacred Window + stone altar
    shape(box(324, mY - 49, 46, 47), "interior", null, null),
    shape(box(328, mY - 44, 18, 15), "roof", PAL.crimson, null),
    shape(box(330, mY - 42, 14, 11), "glass", null, null),
    shape(box(337, mY - 12, 20, 10), "masonry", PAL.barkMd, null),
    facet(box(339, mY - 13, 16, 2.4), PAL.crimson, false),
  );

  // 4. GARDEN ARBOR, TRIANGULAR MANSE & CENOBY (x=376..426)
  const gY = floorY(398);
  parts.push(
    gnarledTree(382, gY, { h: 24, spread: 13, leaf: PAL.leafMd, seed: 85 }),
    shape([[389, gY], [389, gY - 38], [399, gY - 50], [409, gY - 38], [409, gY]], "masonry", PAL.stoneLit, null),
    shape([[387, gY - 38], [399, gY - 52], [411, gY - 38]], "roof", PAL.tileRoof, null),
    shape(box(394, gY - 34, 10, 13), "interior", null, null),
    shape(box(395, gY - 17, 8, 15), "interior", null, null),
    shape(box(409, gY - 28, 18, 28), "masonry", PAL.stoneMid, null),
    cleanArcade(411, gY - 14, 14, 14, 2, PAL.stoneShd, PAL.hallLit),
    shape([[408, gY - 28], [418, gY - 34], [428, gY - 28]], "roof", PAL.tileDk, null),
  );

  // 5. ORCHID'S YELLOW HOUSE, BRICK STREET & VAULTED ORILLA CELLARS (x=426..492)
  const oY = floorY(452);
  parts.push(
    shape(box(428, oY - 46, 36, 46), "masonry", PAL.ochreWarm, null),
    shape([[425, oY - 46], [446, oY - 56], [467, oY - 46]], "roof", PAL.tileRoof, null),
    shape(box(433, oY - 38, 24, 15), "interior", null, null),
    cleanArcade(432, oY - 20, 26, 20, 3, PAL.ochreWarm, PAL.hallLit),
    shape(box(464, oY - 34, 24, 34), "masonry", PAL.stoneShd, null),
    shape([[462, oY - 34], [476, oY - 44], [490, oY - 34]], "roof", PAL.tileDk, null),
    // Orilla waterfront cellar vaults
    shape(box(424, oY + 2, 64, 28), "foundation", null, "brick"),
    shape(opening(428, oY + 8, 18, 16, "vault"), "interior", null, null),
    shape(opening(450, oY + 6, 24, 18, "vault"), "interior", null, null),
  );

  // 6. VIRON MARKET, XIPHIAS'S HOUSE & THE ALAMBRERA FORTRESS (x=492..594)
  const mkY = floorY(518);
  const aY = floorY(562);
  parts.push(
    shape(box(496, mkY - 38, 28, 38), "masonry", PAL.stoneMid, null),
    shape([[494, mkY - 38], [510, mkY - 48], [526, mkY - 38]], "roof", PAL.tileRoof, null),
    shape(box(502, mkY - 26, 14, 12), "interior", null, null),
    ...[496, 514, 532].map((ax, idx) =>
      group(
        shape([[ax, mkY - 14], [ax + 15, mkY - 14], [ax + 17, mkY - 9], [ax - 2, mkY - 9]], "roof", idx % 2 === 0 ? PAL.crimson : PAL.ochreWarm, null),
        pen([[ax + 1, mkY - 9], [ax + 1, mkY]], 0.75, { press: [0.8, 0.8] }),
        pen([[ax + 14, mkY - 9], [ax + 14, mkY]], 0.75, { press: [0.8, 0.8] }),
      ),
    ),
    // THE ALAMBRERA prison fortress & subterranean vault arch
    shape(box(540, aY - 54, 46, 56), "masonry", null, "brick"),
    K.battlement(540, aY - 54, 46, { h: 5, n: 6, tint: PAL.stoneMid, kind: "masonry" }),
    shape(box(536, aY - 66, 12, 68), "masonry", PAL.stoneLit, null),
    shape(box(578, aY - 66, 12, 68), "masonry", PAL.stoneShd, null),
    K.battlement(536, aY - 66, 12, { h: 4, n: 2, tint: PAL.stoneLit, kind: "masonry" }),
    K.battlement(578, aY - 66, 12, { h: 4, n: 2, tint: PAL.stoneShd, kind: "masonry" }),
    ...[548, 560, 572].map((wx) => facet(box(wx, aY - 40, 4, 9), PAL.stoneDk, false)),
    shape(opening(554, aY - 18, 16, 18, "round"), "interior", PAL.stoneDk, null),
    pen([[542, aY - 70], [542, aY - 84]], 1.0, { press: [0.9, 0.9] }),
    shape([[542, aY - 84], [556, aY - 80], [542, aY - 76]], "roof", PAL.crimson, null),
    shape(opening(555, aY + 4, 12, 14, "vault"), "interior", null, null),
  );

  // 7. THE PALATINE ACROPOLIS: JUZGADO, CALDÉ'S PALACE, PROLOCUTOR'S, GRAND MANTEION & ERMINE'S
  const pTop = 522;
  parts.push(
    shape(box(592, pTop - 36, 36, 46), "masonry", PAL.stoneLit, null),
    shape([[588, pTop - 36], [610, pTop - 48], [632, pTop - 36]], "roof", PAL.stoneMid, null),
    cleanArcade(596, pTop - 20, 28, 22, 4, PAL.stoneMid, PAL.hallLit),

    // CALDÉ'S PALACE
    shape(box(628, pTop - 70, 50, 72), "masonry", PAL.stoneLit, "brick"),
    shape(box(640, pTop - 88, 26, 18), "masonry", PAL.stoneLit, null),
    shape([[636, pTop - 88], [653, pTop - 104], [670, pTop - 88]], "roof", PAL.tileRoof, null),
    facet([[653, pTop - 104], [670, pTop - 88], [653, pTop - 88]], PAL.tileDk, false),
    shape(box(645, pTop - 84, 16, 10), "interior", null, null),
    pen([[633, pTop - 70], [633, pTop - 86]], 0.9, { press: [0.9, 0.9] }),
    pen([[673, pTop - 70], [673, pTop - 86]], 0.9, { press: [0.9, 0.9] }),
    shape([[633, pTop - 86], [648, pTop - 82], [633, pTop - 78]], "roof", PAL.crimson, null),
    shape([[673, pTop - 86], [688, pTop - 82], [673, pTop - 78]], "roof", PAL.crimson, null),
    shape(box(634, pTop - 54, 38, 28), "interior", null, null),
    cleanArcade(634, pTop - 26, 38, 26, 5, PAL.stoneLit, PAL.ochreWarm),

    // PROLOCUTOR'S PALACE
    shape(box(676, pTop - 54, 22, 58), "masonry", PAL.stoneMid, null),
    shape([[674, pTop - 54], [687, pTop - 68], [700, pTop - 54]], "roof", PAL.ironDk, null),
    shape(box(681, pTop - 42, 10, 14), "interior", null, null),

    // GRAND MANTEION
    shape(box(694, pTop - 48, 40, 58), "masonry", PAL.stoneLit, "brick"),
    shape(arc(714, pTop - 48, 20, 26, 180, 360, 12).concat([[734, pTop - 48], [694, pTop - 48]]), "roof", PAL.tileRoof, null),
    pen([[704, pTop - 66], [704, pTop - 48]], 0.7, { press: [0.8, 0.8] }),
    pen([[714, pTop - 74], [714, pTop - 48]], 0.7, { press: [0.8, 0.8] }),
    pen([[724, pTop - 66], [724, pTop - 48]], 0.7, { press: [0.8, 0.8] }),
    shape(box(710, pTop - 78, 8, 6), "masonry", PAL.sunCore, null),
    shape(opening(704, pTop - 32, 20, 32, "vault"), "interior", null, null),
    shape(box(710, pTop - 28, 8, 10), "glass", null, null),

    // ERMINE'S & GLASSHOUSE CONSERVATORY + ALAMEDA POPLARS + TALUS FOUNDRY
    shape(box(724, 550 - 32, 24, 34), "masonry", PAL.stoneLit, null),
    shape([[722, 550 - 32], [736, 550 - 40], [750, 550 - 32]], "roof", PAL.tileRoof, null),
    shape(box(728, 550 - 24, 16, 12), "interior", null, null),
    shape(arc(753, 562, 11, 14, 180, 360, 10).concat([[764, 570], [742, 570]]), "glass", null, null),
    shape(box(745, 566, 16, 4), "water", null, null),
    poplarTree(644, 558, { h: 20, w: 4.4, tint: PAL.leafMd, seed: 101 }),
    poplarTree(660, 556, { h: 22, w: 4.6, tint: PAL.leafLt, seed: 102 }),
    poplarTree(676, 558, { h: 20, w: 4.4, tint: PAL.leafMd, seed: 103 }),
    shape(box(690, 574, 26, 18), "foundation", PAL.ironMid, "brick"),
    shape(box(694, 558, 5, 16), "masonry", PAL.stoneShd, null),
    shape(box(706, 562, 5, 12), "masonry", PAL.stoneShd, null),
    shape(box(696, 580, 14, 8), "interior", PAL.ochreWarm, null),
  );

  return group(parts);
}

// Layer 9: Blood's Villa, Shrine of Scylla Promontory, wave-hatched Lake Limna basin, Limna & Endroad.
function drawBloodsVillaLakeLimnaAndEndroad() {
  const parts = [];

  // Rolling background meadow tucked cleanly behind Endroad and tapering into the eastern foothills
  const northMeadowTop = smooth([[994, 580], [1018, 534], [1048, 520], [1080, 526], [1102, 542]], 12);
  const northMeadow = [...northMeadowTop, [1092, 560], [1046, 576], [994, 586]];
  parts.push(
    facet(northMeadow, PAL.leafLt, false),
    pen(northMeadowTop, 0.7, { press: [0.8, 0.8] }),
  );

  // Surface sward turf strips over the unified subterranean bedrock (tapered smoothly into foothills)
  const ruralLeft = times(14, (i) => {
    const x = 762 + (i / 13) * (894 - 762);
    return [x, floorY(x)];
  });
  const ruralRightTop = times(14, (i) => {
    const x = 990 + (i / 13) * (1104 - 990);
    return [x, floorY(x)];
  });
  const ruralRightBot = smooth(
    [[1104, floorY(1104)], [1086, 560], [1060, 576], [1028, 590], [994, 596]],
    12,
  );
  parts.push(
    facet([...ruralLeft, [888, 602], [826, 604], [764, 598]], PAL.leafMd, false),
    pen(ruralLeft, 0.85, { press: [0.85, 0.85] }),
    facet([...ruralRightTop, ...ruralRightBot], PAL.ochreWarm, false),
    pen(ruralRightTop, 0.85, { press: [0.85, 0.85] }),
  );

  // 1. WATERSHED WOODS & BLOOD'S CRENELATED HILLTOP VILLA (x=768..856)
  const vY = floorY(806);
  parts.push(
    gnarledTree(774, vY + 4, { h: 30, spread: 17, leaf: PAL.leafDk, seed: 111 }),
    gnarledTree(848, vY + 6, { h: 32, spread: 18, leaf: PAL.leafMd, seed: 112 }),
    shape(box(780, vY - 10, 58, 12), "masonry", PAL.stoneShd, null),
    shape(box(788, vY - 40, 42, 36), "masonry", null, "brick"),
    K.battlement(788, vY - 40, 42, { h: 4.5, n: 5, tint: PAL.stoneMid, kind: "masonry" }),
    shape(box(784, vY - 50, 12, 46), "masonry", PAL.stoneLit, null),
    shape(box(822, vY - 48, 12, 44), "masonry", PAL.stoneShd, null),
    shape(arc(792, vY - 26, 9, 10, 180, 360, 8).concat([[801, vY - 14], [783, vY - 14]]), "glass", null, null),
    shape(box(812, vY - 34, 14, 10), "interior", null, null),
    shape([[826, vY + 2], [838, vY + 2], [836, vY - 3], [828, vY - 3]], "masonry", PAL.stoneLit, null),
    shape(arc(832, vY - 3, 5, 6, 180, 360, 8), "water", null, null),
  );

  // 2. SHRINE OF SCYLLA PROMONTORY, CURVED SUBSURFACE DROP-CHUTE & WAVE-HATCHED LAKE LIMNA BASIN
  const scY = floorY(886);
  const lakeBasin = smooth(
    [
      [888, 584], [928, 586], [966, 585], [1004, 582],
      [998, 604], [982, 622], [952, 634], [914, 634], [894, 618],
    ],
    12,
    true,
  );
  const scyllaChute = smooth([[892, 622], [886, 644], [874, 661], [862, 668]], 10);
  parts.push(
    shape(
      smooth([[852, 632], [862, scY + 6], [874, scY - 8], [900, scY - 4], [908, 586], [902, 634], [876, 638]], 10, true),
      "masonry",
      null,
      "horizontal",
    ),
    shape(box(876, scY - 26, 22, 20), "masonry", PAL.stoneLit, null),
    shape(arc(887, scY - 26, 12, 13, 180, 360, 10).concat([[899, scY - 26], [875, scY - 26]]), "glass", null, null),
    shape(opening(882, scY - 18, 10, 12, "round"), "interior", null, null),
    // Subsurface drop-chute descending cleanly from Scylla's pillar into a framed tunnel portal
    shape(opening(886, 610, 14, 16, "vault"), "interior", PAL.stoneDk, null),
    shape(ribbon(scyllaChute, 8.5, 7.0), "interior", null, null),
    line(scyllaChute, 1.05, "stair"),
    shape(opening(854, 660, 12, 13, "round"), "masonry", PAL.stoneMid, null),
    // Natural curved wave-hatched Lake Limna water basin + delicate sailboat silhouette
    shape(lakeBasin, "water", null, "wave"),
    pen(smooth([[888, 584], [946, 586], [1004, 582]], 12), 1.0, { press: [0.8, 0.8] }),
    place(
      group(
        shape([[-10, 0], [10, 0], [7, 3.5], [-7, 3.5]], "masonry", PAL.barkMd, null),
        shape([[0, 0], [0, -14], [9, -3]], "cutaway", null, null),
      ),
      946,
      585,
      { scale: 0.84 },
    ),
  );

  // 3. LIMNA HORSESHOE SHORE, GODLING'S BRIDGE, ENDROAD & TRIVIGAUNTI CAMP PAVILIONS
  const lmY = floorY(996);
  parts.push(
    shape(box(974, lmY - 18, 16, 18), "masonry", PAL.stoneMid, null),
    shape([[972, lmY - 18], [982, lmY - 25], [992, lmY - 18]], "roof", PAL.tileRoof, null),
    shape(box(990, lmY - 24, 18, 24), "masonry", PAL.stoneLit, null),
    shape([[988, lmY - 24], [999, lmY - 32], [1010, lmY - 24]], "roof", PAL.tileRoof, null),
    facet(box(978, lmY - 12, 6, 7), PAL.hallLit, false),
    // Godling's Bridge & Endroad farmhouses
    shape([[1014, 574], [1040, 566], [1040, 574], [1032, 574], [1027, 569], [1022, 574]], "masonry", PAL.stoneMid, null),
    shape(box(1044, floorY(1052) - 18, 18, 18), "masonry", PAL.stoneLit, null),
    shape([[1042, floorY(1052) - 18], [1053, floorY(1052) - 25], [1064, floorY(1052) - 18]], "roof", PAL.tileRoof, null),
    shape(box(1064, floorY(1070) - 14, 14, 14), "masonry", PAL.stoneMid, null),
    shape([[1062, floorY(1070) - 14], [1071, floorY(1070) - 20], [1080, floorY(1070) - 14]], "roof", PAL.tileDk, null),
    // Trivigaunti Camp pavilions on the meadow slope
    ...[1028, 1044, 1060, 1074].map((tx, idx) =>
      group(
        shape([[tx - 7, 528], [tx, 514 - (idx === 1 ? 5 : 0)], [tx + 7, 528]], idx === 1 ? "roof" : "masonry", idx === 1 ? PAL.crimson : PAL.stoneLit, null),
        pen([[tx, 514 - (idx === 1 ? 5 : 0)], [tx, 507 - (idx === 1 ? 5 : 0)]], 0.7, { press: [0.8, 0.8] }),
      ),
    ),
  );

  return group(parts);
}

module.exports = {
  batteredVault,
  drawWestPoleBulkhead,
  drawEastPoleMainframeAndMountains,
  drawAirshipsAndFliers,
  drawVironAndSunStreet,
  drawBloodsVillaLakeLimnaAndEndroad,
};
