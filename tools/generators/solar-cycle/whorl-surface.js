// West Pole, East Pole Mainframe & Pylon, sculpted Mountains That Look at Mountains,
// General Saba's Airship & Fliers, layered Piranesian Viron (Sun Street -> Palatine),
// Blood's Villa, Shrine of Scylla, natural curved Lake Limna, Limna, and Endroad.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { PAL, SUN_Y, floorY, softPool, mistWisp } = require("./whorl-shell");
const { group, place, smooth, rough, ribbon, ring, arc, box, times, dice, shade, shape, line, opening, heightAt } = K;
const { facet, shadow, glow, pen, strokes, joined } = P;

function gnarledTree(x, y, { h = 32, spread = 18, trunk = PAL.barkDk, leaf = PAL.leafMd, seed = 21 } = {}) {
  const rnd = dice(seed);
  const spine = smooth([[x - 1.2, y], [x + rnd(-2.2, 2.2), y - h * 0.35], [x + rnd(-2, 2), y - h * 0.68]], 10);
  const lobe = (cx, cy, rx, ry, t, s) =>
    facet(rough(ring(cx, cy, rx, ry, 8 + (s % 2)), { amp: Math.min(rx, ry) * 0.28, seed: s, levels: 1 }), t, false);
  return group(
    lobe(x + spread * 0.36, y - h * 0.76, spread * 0.42, h * 0.2, shade(leaf, 0.72), seed + 1),
    lobe(x - spread * 0.34, y - h * 0.78, spread * 0.44, h * 0.21, shade(leaf, 0.84), seed + 2),
    facet(ribbon(spine, Math.max(2.8, h * 0.095), Math.max(1.3, h * 0.045)), trunk, false),
    lobe(x, y - h * 0.88, spread * 0.46, h * 0.2, leaf, seed + 3),
    lobe(x - spread * 0.16, y - h * 0.92, spread * 0.26, h * 0.12, shade(leaf, 1.18), seed + 4),
  );
}

function poplarTree(x, y, { h = 22, w = 5.2, tint = PAL.leafMd, seed = 51 } = {}) {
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
    facet([[x - 1, y], [x - 0.8, y - h * 0.22], [x + 0.8, y - h * 0.22], [x + 1, y]], PAL.barkDk, false),
    facet(pts, shade(tint, 0.76), false),
    facet([pts[0], pts[8], pts[7], pts[6], [x, y - h * 0.16]], shade(tint, 1.12), false),
  );
}

// Sculpted organic mountain ridge tapering cleanly into adjacent slopes (zero upright side cuts!).
function mountainRidgeBand(skyPts, basePts, litTint, shdTint, hatch = "diagonal") {
  const sky = smooth(skyPts, 12);
  const base = smooth(basePts, 16);
  const parts = [facet([...sky, ...base.slice().reverse()], litTint, false)];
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
          "facet",
          shdTint,
          hatch,
        ),
      );
    }
  }
  return group(parts);
}

// Arched colonnade batched via P.joined so openings weigh tiny bytes and never trigger repeated-stamp warnings!
function cleanArcade(x, y, w, h, n, wallTint, openTint) {
  const s = w / n;
  const arches = times(n, (i) => opening(x + s * i + s * 0.14, y + h * 0.12, s * 0.72, h * 0.88, "round"));
  return group(
    facet(box(x, y, w, h), wallTint, false),
    facet(joined(arches), openTint, false),
  );
}

// Architectural vaulted chamber outline with custom arch spring ratio & segment count
// so every subterranean hall, reactor rotunda, apse, and silo has its own distinct profile.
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
    shape([...wallOuter, ...wallInner.slice().reverse()], "metal", PAL.ironDk, "cross"),
    shape(
      [[152, 248], [190, 248], [186, 368], [186, 526], [202, 622], [176, 622], [150, 522], [146, 372]],
      "masonry",
      PAL.stoneDk,
      "brick",
    ),
  );

  // Axial Long Sun western emitter collar & glowing armored plasma feed shaft
  // Collar seals cleanly over the Rotating Shade's western mount (x=154..196).
  parts.push(
    facet([[152, SUN_Y - 17], [194, SUN_Y - 13], [194, SUN_Y + 13], [152, SUN_Y + 17]], PAL.ironLit, false),
    facet([[154, SUN_Y - 11], [194, SUN_Y - 8], [194, SUN_Y + 8], [154, SUN_Y + 11]], PAL.ironMid, false),
    facet(box(134, SUN_Y + 17, 16, 113), PAL.ironMid, false),
    glow(box(135, SUN_Y + 17, 14, 113), PAL.sunGold),
    facet(box(140, SUN_Y + 17, 4.5, 113), PAL.sunCore, false),
  );

  // Vaulted WEST POLE REACTOR & VIEWING ROTUNDA (scoped strictly to Stop 3: whorl-ss3/westpole!)
  parts.push(
    K.belongs(
      "whorl-ss3/westpole",
      facet(batteredVault(94, 384, 88, 88, 4, { spring: 0.48, n: 13 }), PAL.ironDk, false),
      facet(batteredVault(100, 392, 76, 76, 4, { spring: 0.48, n: 11 }), PAL.voidMid, false),
      softPool(138, 428, 34, 28, PAL.crimson, 3, 2),
      softPool(138, 428, 20, 17, PAL.sunAmber, 2, 5),
      facet(ring(138, 428, 13, 11.8, 13), PAL.sunAmber, true),
      facet(ring(138, 428, 7.6, 6.8, 11), PAL.sunCore, true),
      facet(ring(138, 428, 3.8, 3.4, 9), PAL.sunWhite, true),
      strokes([[[112, 428], [164, 428]], [[138, 404], [138, 452]]], 0.9, PAL.ironLit),
      line([[104, 458], [172, 458]], 1.4, "deck"),
      // Viewing Room arched window & blinking emerald sick-bay surgical beacon
      facet(opening(104, 404, 18, 18, "round"), PAL.windowGlow, false),
      softPool(166, 408, 11, 11, PAL.tunnelBright, 2, 9),
      facet(ring(166, 408, 3.8, 3.8, 8), PAL.tunnelBright, true),
      // Soft crimson-amber darkday sandstorm plumes sweeping outside the West Pole threshold
      mistWisp(162, 428, 56, 10, PAL.sunAmber, 43),
      mistWisp(170, 446, 52, 9, PAL.crimson, 44),
    ),
  );

  // Lower West Pole Airlock Chamber & Docked Gaonese Orbital Lander poised toward Blue
  parts.push(
    K.belongs(
      "whorl-ss3/westpole",
      facet(batteredVault(102, 474, 64, 72, 4, { spring: 0.40, n: 10 }), PAL.ironMid, false),
      facet(batteredVault(108, 480, 52, 62, 4, { spring: 0.40, n: 9 }), PAL.voidMid, false),
      line([[136, 468], [136, 542]], 1.0, "shaft"),
      place(
        group(
          softPool(0, 26, 18, 14, PAL.windowGlow, 2, 13),
          facet([[-12, 10], [-22, 26], [-8, 22]], PAL.ironDk, false),
          facet([[12, 10], [22, 26], [8, 22]], PAL.ironDk, false),
          facet([[-10, -24], [10, -24], [14, 18], [9, 26], [-9, 26], [-14, 18]], PAL.ironLit, false),
          facet([[0, -24], [10, -24], [14, 18], [9, 26], [0, 26]], PAL.ironMid, false),
          facet(arc(0, 24, 10, 9, 0, 180, 10), PAL.windowGlow, false),
          facet(box(-6, -12, 12, 3.2), PAL.sunCore, false),
          facet(box(-6, -2, 12, 3.2), PAL.sunCore, false),
        ),
        106,
        584,
        { scale: 1.0, turn: 24 },
      ),
    ),
  );

  return group(parts);
}

// Layer 6: East Pole Mainframe Sanctuary & Concentric Mountains That Look at Mountains.
function drawEastPoleMainframeAndMountains() {
  const parts = [];

  // Eastern Rocky Desert plains, whitewashed Trivigaunte WEST of the mountains (Exodus Ch. 3, 15),
  // and anthropomorphic Pas-Shaped City on the rocky desert bluff before the alpine wall!
  parts.push(
    facet([[1076, 566], [1096, 540], [1148, 534], [1168, 546], [1168, 578], [1074, 578]], PAL.stoneMid, false),
    facet([[1124, 536], [1148, 534], [1168, 546], [1168, 578], [1120, 576]], PAL.stoneShd, false),
    // Tall whitewashed TRIVIGAUNTE & Rani's Palace seated on the eastern plains west of the peaks
    facet(box(1096, 514, 10, 28), PAL.stoneLit, false),
    facet(box(1106, 504, 11, 38), PAL.stoneLit, false),
    facet(box(1117, 496, 11, 44), PAL.stoneMid, false),
    facet([[1115, 496], [1122.5, 484], [1130, 496]], PAL.crimson, false),
    facet(box(1110, 510, 3.6, 5.5), PAL.sunCore, false),
    facet(box(1121, 502, 3.6, 6.5), PAL.sunCore, false),
    // Anthropomorphic PAS-SHAPED CITY on terraced rocky bench east of Trivigaunte, still west of peaks
    facet([[1134, 540], [1142, 514], [1162, 510], [1168, 534], [1166, 552], [1134, 552]], PAL.stoneShd, false),
    facet(
      [
        [1149, 492], [1153, 496], [1160, 499], [1158, 504], [1154, 503],
        [1155, 513], [1151, 513], [1149, 507], [1147, 513], [1143, 513],
        [1144, 503], [1140, 504], [1138, 499], [1145, 496],
      ],
      PAL.ochreWarm,
      false,
    ),
    facet(box(1147.5, 499, 3, 4), PAL.shadeInk, false),
  );

  // MOUNTAINS THAT LOOK AT MOUNTAINS — THREE atmospheric concentric alpine ranges
  // rising strictly EAST of Trivigaunte & Pas-Shaped City (x=1164..1284) up to East Pole!
  parts.push(
    mountainRidgeBand(
      [[1164, 502], [1186, 444], [1202, 456], [1226, 404], [1246, 422], [1266, 386], [1282, 424]],
      [[1164, 506], [1224, 482], [1282, 434]],
      PAL.skyHaze,
      PAL.skyWarm,
      null,
    ),
    mistWisp(1176, 458, 76, 9, PAL.cloudLit, 73),
    mountainRidgeBand(
      [[1166, 526], [1192, 458], [1210, 472], [1234, 420], [1252, 440], [1270, 406], [1284, 446]],
      [[1166, 532], [1228, 500], [1284, 454]],
      PAL.stoneMid,
      PAL.stoneDk,
      "diagonal",
    ),
    mountainRidgeBand(
      [[1162, 554], [1188, 492], [1208, 504], [1230, 458], [1248, 474], [1266, 444], [1282, 478]],
      [[1162, 560], [1226, 522], [1282, 484]],
      PAL.stoneLit,
      PAL.stoneShd,
      "diagonal",
    ),
  );

  // Curved East Pole armored bulkhead framing x=1218..1344
  const eastOuter = smooth([[1218, 196], [1284, 246], [1328, 328], [1342, 418], [1312, 514], [1234, 606]], 16);
  const eastInner = smooth([[1208, 232], [1258, 288], [1292, 368], [1282, 468], [1216, 558]], 16);
  parts.push(shape([...eastOuter, ...eastInner.slice().reverse()], "metal", PAL.ironDk, "cross"));

  // Vaulted East Pole MAINFRAME & THE PYLON Sanctuary — radiant axial cathedral apse!
  const mfVault = smooth(
    [
      [1230, 240], [1262, 214], [1302, 224], [1328, 272], [1334, 336],
      [1318, 386], [1276, 398], [1236, 374], [1228, 304],
    ],
    16,
    true,
  );
  parts.push(
    K.belongs(
      ["whorl-ls4/mainframe", "whorl-ls4/pas"],
      facet(mfVault, PAL.voidMid, false),
      facet(batteredVault(1240, 230, 82, 156, 5, { spring: 0.34, n: 14 }), PAL.skyNight, false),
      softPool(1284, 304, 46, 66, PAL.windowGlow, 3, 17),
      // Concentric vaulted cathedral arches inside Mainframe
      pen(arc(1281, 294, 34, 52, 190, 350, 12), 1.0, { tint: PAL.ironMid, press: [0.6, 0.6] }),
      pen(arc(1281, 294, 24, 38, 190, 350, 10), 0.9, { tint: PAL.windowMid, press: [0.6, 0.6] }),
      // Monumental tapered faceted MAINFRAME PYLON anchoring the eastern Long Sun!
      facet([[1248, SUN_Y - 16], [1274, SUN_Y - 20], [1274, SUN_Y + 18], [1248, SUN_Y + 14]], PAL.ironLit, false),
      facet([[1272, 224], [1296, 224], [1304, 390], [1264, 390]], PAL.ironLit, false),
      facet([[1284, 224], [1296, 224], [1304, 390], [1284, 390]], PAL.ironDk, false),
      facet([[1260, 354], [1268, 326], [1268, 390], [1256, 390]], PAL.ironMid, false),
      facet([[1300, 326], [1308, 354], [1312, 390], [1300, 390]], PAL.ironDk, false),
      softPool(1284, 308, 14, 66, PAL.sunGold, 2, 19),
      facet(box(1280, 240, 8, 136), PAL.sunGold, false),
      facet(box(1282, 246, 4, 124), PAL.sunWhite, false),
      // Weightless obsidian computational monolith slabs hovering around the Pylon
      ...[
        [1242, 286, 13, 34, PAL.windowGlow],
        [1248, 332, 15, 28, PAL.sunGold],
        [1306, 280, 14, 38, PAL.windowGlow],
        [1304, 332, 14, 28, PAL.crimson],
      ].map(([mx, my, mw, mh, gcol]) =>
        group(
          facet([[mx, my + 3], [mx + mw, my], [mx + mw, my + mh], [mx, my + mh + 3]], PAL.shadeInk, false),
          facet(box(mx + 3, my + 6, 3.2, mh - 12), gcol, false),
        ),
      ),
      // Luminous weightless Mainframe fountain arcs
      glow(ribbon(smooth([[1264, 382], [1250, 354], [1240, 372]], 8), 3.4, 1.0), PAL.windowGlow),
      glow(ribbon(smooth([[1304, 382], [1316, 352], [1324, 370]], 8), 3.4, 1.0), PAL.windowGlow),
    ),
  );

  return group(parts);
}

// Layer 7: Sculpted Flagship General Saba's Airship (crisp chiaroscuro, zero lampshade halo!),
// escort Trivigaunti dirigibles, gossamer Fliers & hovering Ayuntamiento floaters.
function drawAirshipsAndFliers() {
  const parts = [];

  // Monumental sculpted flagship: GENERAL SABA'S AIRSHIP (x=926, y=344)
  const ax = 926, ay = 344;
  const envHull = smooth(
    [
      [ax - 78, ay], [ax - 62, ay - 18], [ax - 22, ay - 24], [ax + 26, ay - 22],
      [ax + 64, ay - 13], [ax + 82, ay], [ax + 64, ay + 13], [ax + 26, ay + 22],
      [ax - 22, ay + 24], [ax - 62, ay + 18],
    ],
    12,
    true,
  );
  const envTopLit = smooth(
    [
      [ax - 74, ay - 2], [ax - 58, ay - 17], [ax - 20, ay - 23], [ax + 26, ay - 21],
      [ax + 62, ay - 12], [ax + 78, ay - 2], [ax + 26, ay - 6], [ax - 22, ay - 7],
    ],
    12,
    true,
  );
  const envBellyShd = smooth(
    [
      [ax - 74, ay + 3], [ax - 22, ay + 10], [ax + 26, ay + 9], [ax + 76, ay + 2],
      [ax + 60, ay + 13], [ax + 24, ay + 21], [ax - 22, ay + 23], [ax - 60, ay + 17],
    ],
    12,
    true,
  );
  parts.push(
    K.belongs(
      ["whorl-ls4/mainframe", "whorl-ls3/calde"],
      // Dorsal, ventral steering fins & crimson Trivigaunti pennant
      facet([[ax - 34, ay - 21], [ax - 72, ay - 35], [ax - 80, ay - 28], [ax - 64, ay - 13]], PAL.tileDk, false),
      facet([[ax - 34, ay + 21], [ax - 72, ay + 34], [ax - 80, ay + 27], [ax - 64, ay + 13]], PAL.tileDk, false),
      facet([[ax - 80, ay - 28], [ax - 98, ay - 32], [ax - 92, ay - 28], [ax - 98, ay - 24]], PAL.crimson, false),
      // Faceted mummy-colored gasbag catching golden Long Sun glare along its dorsal crest
      facet(envHull, PAL.stoneMid, false),
      facet(envTopLit, PAL.stoneLit, false),
      facet(envBellyShd, PAL.stoneShd, false),
      pen(envHull, 1.0, { tint: PAL.barkDk, press: [0.8, 0.8], curved: false }),
      pen(smooth([[ax - 60, ay - 17], [ax - 18, ay - 23], [ax + 28, ay - 21], [ax + 64, ay - 12]], 14), 1.4, { tint: PAL.sunCore, press: [0.2, 0.2] }),
      // Brass mooring cone
      facet([[ax + 72, ay - 9.5], [ax + 82, ay], [ax + 72, ay + 9.5], [ax + 75, ay]], PAL.sunGold, false),
      // Envelope longitudinal & curved gore ribs
      pen(smooth([[ax - 76, ay], [ax, ay - 1], [ax + 80, ay]], 18), 0.75, { tint: PAL.stoneDk, press: [0.6, 0.6] }),
      strokes(
        [-50, -28, -6, 16, 38, 56].map((dx) => {
          const h = 22 * Math.sqrt(Math.max(0.14, 1 - (dx / 80) ** 2));
          return [[ax + dx, ay - h], [ax + dx + 1.5, ay + h]];
        }),
        0.7,
        PAL.stoneDk,
      ),
      // Four propeller booms & engine nacelles
      strokes(
        [-42, -16, 16, 42].flatMap((dx) => [
          [[ax + dx, ay + 21], [ax + dx, ay + 28]],
          [[ax + dx - 4.8, ay + 24], [ax + dx - 4.8, ay + 31]],
        ]),
        0.95,
        PAL.ironLit,
      ),
      ...[-42, -16, 16, 42].map((dx) => facet(box(ax + dx - 3.8, ay + 26, 7.6, 3.4), PAL.ironDk, false)),
      // Suspension rigging cables to slung officer gondola (cleanly clear of caption below!)
      strokes(
        [
          [[ax - 34, ay + 22], [ax - 24, ay + 35]],
          [[ax - 14, ay + 23], [ax - 11, ay + 35]],
          [[ax + 14, ay + 23], [ax + 11, ay + 35]],
          [[ax + 34, ay + 21], [ax + 24, ay + 35]],
        ],
        0.7,
        PAL.stoneLit,
      ),
      facet([[ax - 28, ay + 34], [ax + 28, ay + 34], [ax + 32, ay + 39], [ax + 24, ay + 45], [ax - 24, ay + 45], [ax - 32, ay + 39]], PAL.barkMd, false),
      facet(box(ax - 18, ay + 36, 36, 6), PAL.hallGlow, false),
      ...[-14, -5, 4, 13].map((gx) => facet(box(ax + gx - 2, ay + 37, 4.2, 3.6), PAL.sunCore, false)),
    ),
  );

  // Escort Trivigaunti dirigibles
  const smallAirship = (sx, sy, sc = 0.45, flp = false) =>
    place(
      group(
        facet([[-36, -8], [-50, -15], [-46, -5]], PAL.tileDk, false),
        facet([[-36, 8], [-50, 14], [-46, 5]], PAL.tileDk, false),
        facet(ring(0, 0, 46, 13, 14), PAL.stoneMid, true),
        facet(smooth([[-40, -2], [-18, -12], [20, -11], [42, -2], [16, -4], [-18, -4]], 10, true), PAL.stoneLit, false),
        facet(box(-14, 15, 28, 6), PAL.barkMd, false),
        facet(box(-10, 16.5, 20, 3), PAL.sunCore, false),
        strokes([[[-14, 11], [-10, 15]], [[14, 11], [10, 15]]], 0.7, PAL.stoneLit),
      ),
      sx,
      sy,
      { scale: sc, flip: flp },
    );
  parts.push(
    K.belongs("whorl-ls3/calde", smallAirship(776, 336, 0.48, false)),
    K.belongs("whorl-ls4/mainframe", smallAirship(1078, 326, 0.42, true)),
  );

  // Gossamer-winged Fliers & hovering Ayuntamiento blower floaters in SKY ABOVE VIRON
  const flier = (fx, fy, sc = 1, flp = false) =>
    place(
      group(
        facet([[0, 0], [-14, -8], [-22, -4], [-10, 1], [-16, 4], [0, 2]], PAL.cloudLit, false),
        facet([[0, 0], [14, -8], [22, -4], [10, 1], [16, 4], [0, 2]], PAL.cloudLit, false),
        facet([[0, -3], [2.5, 4], [-2.5, 4]], PAL.shadeInk, false),
      ),
      fx,
      fy,
      { scale: sc, flip: flp },
    );
  parts.push(
    K.belongs("whorl-ls4/siyuf", flier(450, 354, 0.9, false), flier(502, 342, 0.76, true), flier(542, 362, 0.68, false)),
  );

  const floater = (fx, fy, tint = PAL.ironDk) =>
    group(
      facet([[fx - 13, fy], [fx - 7, fy - 4], [fx + 7, fy - 4], [fx + 13, fy], [fx + 8, fy + 3.5], [fx - 8, fy + 3.5]], tint, false),
      facet(box(fx - 5, fy - 3, 10, 2.4), PAL.windowGlow, false),
      glow([[fx - 9, fy + 3.5], [fx - 5, fy + 7.5], [fx + 5, fy + 7.5], [fx + 9, fy + 3.5]], PAL.sunGold),
    );
  parts.push(
    floater(456, 396, PAL.ironDk),
    floater(608, 404, PAL.leafDk),
    floater(704, 406, PAL.ironDk),
  );

  return group(parts);
}

// Layer 8: Layered Piranesian Viron — receding illuminated urban tiers, Sun Street Manteion
// cutaway, Orchid's Yellow House, Market, Alambrera fortress, and Palatine Hill acropolis.
function drawVironAndSunStreet() {
  const parts = [];

  // Two receding background urban hillside silhouette tiers with glowing evening city windows!
  const farSkyline = [
    [206, 588], [218, 540], [244, 534], [258, 518], [284, 520], [296, 536], [326, 526],
    [354, 510], [386, 522], [416, 504], [448, 514], [486, 496], [526, 502], [566, 474],
    [608, 456], [654, 444], [708, 452], [744, 488], [768, 566], [768, 608], [206, 608],
  ];
  const midSkyline = [
    [214, 588], [230, 554], [260, 548], [278, 540], [308, 544], [336, 532], [374, 536],
    [408, 526], [440, 534], [478, 518], [516, 520], [552, 496], [592, 482], [634, 470],
    [690, 468], [730, 484], [756, 522], [768, 568], [768, 608], [214, 608],
  ];
  // Warm receding city-tier lantern windows batched into one crisp shape!
  const cityLamps = [
    [248, 548], [262, 556], [284, 546], [312, 552], [386, 536], [420, 534], [468, 532],
    [492, 530], [522, 528], [576, 500], [598, 496], [616, 486], [734, 496], [748, 526],
  ].map(([wx, wy]) => box(wx, wy, 3.2, 4.4));

  parts.push(
    facet(farSkyline, PAL.skyMid, false),
    facet(midSkyline, PAL.stoneDk, false),
    facet(joined(cityLamps), PAL.ochreWarm, false),
    // Stepped limestone Palatine acropolis retaining bastions & arched viaduct vaults
    shape([[546, 598], [588, 558], [636, 522], [732, 526], [768, 570], [768, 624], [546, 624]], "masonry", PAL.stoneShd, "brick"),
    facet([[584, 564], [636, 522], [688, 522], [688, 618], [584, 618]], PAL.stoneMid, false),
    cleanArcade(598, 592, 82, 24, 4, PAL.stoneShd, PAL.rockAbyss),
  );

  // 1. BURNED QUARTER, OLD CEMETERY & TEASEL'S TENEMENT (x=204..284)
  const bqY = floorY(228);
  parts.push(
    facet([[206, bqY], [206, bqY - 26], [216, bqY - 34], [224, bqY - 18], [232, bqY - 30], [242, bqY - 14], [246, bqY]], PAL.stoneDk, false),
    facet(box(212, bqY - 14, 10, 14), PAL.shadeInk, false),
    facet(box(234, bqY - 12, 8, 12), PAL.shadeInk, false),
    poplarTree(250, floorY(250), { h: 24, w: 5.2, tint: PAL.leafDk, seed: 81 }),
    poplarTree(267, floorY(267), { h: 20, w: 4.6, tint: PAL.leafDk, seed: 82 }),
    facet([[254, floorY(258)], [254, floorY(258) - 10], [258, floorY(258) - 13], [262, floorY(258) - 10], [262, floorY(258)]], PAL.stoneMid, false),
    facet(box(268, floorY(276) - 44, 16, 44), PAL.stoneShd, false),
    facet([[266, floorY(276) - 44], [276, floorY(276) - 50], [286, floorY(276) - 44]], PAL.tileDk, false),
    ...[35, 25, 15].map((dy) => facet(box(272, floorY(276) - dy, 3.6, 5), PAL.ochreWarm, false)),
  );

  // 2. SUN STREET PALAESTRA & BALL COURT (x=280..320)
  const palY = floorY(296);
  parts.push(
    K.belongs(
      "whorl-ls1/ballcourt",
      facet(box(282, palY - 26, 24, 26), PAL.stoneLit, false),
      facet(box(296, palY - 26, 10, 26), PAL.stoneMid, false),
      facet([[280, palY - 26], [294, palY - 35], [308, palY - 26]], PAL.tileRoof, false),
      facet(box(286, palY - 18, 7, 9), PAL.hallGlow, false),
      facet(box(306, palY - 12, 14, 12), PAL.stoneMid, false),
    ),
  );

  // 3. FEATURED CUTAWAY: SUN STREET MANTEION & SACRED WINDOW (x=318..376)
  const mY = floorY(346);
  parts.push(
    K.belongs(
      ["whorl-ls1/ballcourt", "whorl-ls2/submarine", "whorl-ls4/siyuf"],
      softPool(346, mY - 32, 44, 38, PAL.sunCore, 3, 11),
      shape(box(318, mY - 54, 58, 54), "masonry", PAL.stoneMid, "brick"),
      facet(box(360, mY - 54, 16, 54), PAL.stoneShd, false),
      // Red-clay temple roof with open roof god-gate + crisp Ink eaves highlight
      facet([[314, mY - 54], [342, mY - 74], [352, mY - 74], [380, mY - 54]], PAL.tileRoof, false),
      facet([[347, mY - 74], [352, mY - 74], [380, mY - 54], [356, mY - 54]], PAL.tileDk, false),
      pen([[314, mY - 54], [342, mY - 74], [352, mY - 74], [380, mY - 54]], 1.0, { tint: PAL.barkDk, press: [0.8, 0.8], curved: false }),
      facet(box(324, mY - 49, 46, 47), PAL.hallGlow, false),
      glow([[342, mY - 74], [352, mY - 74], [362, mY - 4], [332, mY - 4]], PAL.sunWhite),
      facet(box(327, mY - 46, 18, 16), PAL.crimson, false),
      facet(box(329, mY - 44, 14, 12), PAL.windowGlow, false),
      facet(box(332, mY - 41, 8, 6), PAL.sunWhite, false),
      facet(box(336, mY - 12, 18, 10), PAL.barkMd, false),
      facet(box(338, mY - 13, 14, 2.6), PAL.crimson, false),
    ),
  );

  // 4. GARDEN ARBOR, TRIANGULAR MANSE & CENOBY (x=376..426)
  const gY = floorY(398);
  parts.push(
    gnarledTree(382, gY, { h: 25, spread: 14, leaf: PAL.leafMd, seed: 85 }),
    facet([[389, gY], [389, gY - 38], [399, gY - 50], [409, gY - 38], [409, gY]], PAL.stoneLit, false),
    facet([[399, gY - 50], [409, gY - 38], [409, gY], [399, gY]], PAL.stoneMid, false),
    facet([[387, gY - 38], [399, gY - 52], [411, gY - 38]], PAL.tileRoof, false),
    facet(box(394, gY - 34, 10, 13), PAL.hallGlow, false),
    facet(box(395, gY - 17, 8, 15), PAL.ochreWarm, false),
    facet(box(409, gY - 28, 18, 28), PAL.stoneMid, false),
    cleanArcade(411, gY - 14, 14, 14, 2, PAL.stoneShd, PAL.hallGlow),
    facet([[408, gY - 28], [418, gY - 34], [428, gY - 28]], PAL.tileDk, false),
  );

  // 5. ORCHID'S YELLOW HOUSE, BRICK STREET & VAULTED ORILLA CELLARS (x=426..492)
  const oY = floorY(452);
  parts.push(
    K.belongs(
      "whorl-ls1/orchid",
      softPool(446, oY - 28, 30, 26, PAL.ochreWarm, 2, 14),
      facet(box(428, oY - 46, 36, 46), PAL.ochreWarm, false),
      facet(box(450, oY - 46, 14, 46), PAL.stoneMid, false),
      facet([[425, oY - 46], [446, oY - 56], [467, oY - 46]], PAL.tileRoof, false),
      facet(box(433, oY - 38, 24, 15), PAL.hallGlow, false),
      cleanArcade(432, oY - 20, 26, 20, 3, PAL.ochreWarm, PAL.hallGlow),
    ),
    facet(box(464, oY - 34, 24, 34), PAL.stoneShd, false),
    facet([[462, oY - 34], [476, oY - 44], [490, oY - 34]], PAL.tileDk, false),
    // Orilla waterfront cellar vaults
    shape(box(424, oY + 2, 64, 28), "foundation", PAL.rockDeep, "brick"),
    facet(opening(428, oY + 8, 18, 16, "vault"), PAL.stoneMid, false),
    facet(opening(450, oY + 6, 24, 18, "vault"), PAL.hallGlow, false),
  );

  // 6. VIRON MARKET, XIPHIAS'S HOUSE & THE ALAMBRERA FORTRESS (x=492..594)
  const mkY = floorY(518);
  const aY = floorY(562);
  parts.push(
    facet(box(496, mkY - 38, 28, 38), PAL.stoneMid, false),
    facet([[494, mkY - 38], [510, mkY - 48], [526, mkY - 38]], PAL.tileRoof, false),
    facet(box(502, mkY - 26, 14, 12), PAL.hallGlow, false),
    ...[496, 514, 532].map((ax, idx) =>
      group(
        facet([[ax, mkY - 14], [ax + 15, mkY - 14], [ax + 17, mkY - 9], [ax - 2, mkY - 9]], idx % 2 === 0 ? PAL.crimson : PAL.ochreWarm, false),
        strokes([[[ax + 1, mkY - 9], [ax + 1, mkY]], [[ax + 14, mkY - 9], [ax + 14, mkY]]], 0.8, PAL.barkDk),
      ),
    ),
    // THE ALAMBRERA prison fortress & convict pit shaft
    K.belongs(
      ["whorl-ls3/revolt", "whorl-ls3/calde"],
      softPool(562, aY - 34, 38, 34, PAL.crimson, 2, 16),
      shape(box(540, aY - 54, 46, 56), "masonry", PAL.stoneShd, "brick"),
      facet(box(568, aY - 54, 18, 56), PAL.stoneDk, false),
      K.battlement(540, aY - 54, 46, { h: 5, n: 6, tint: PAL.stoneShd, kind: "facet" }),
      facet(box(536, aY - 66, 12, 68), PAL.stoneMid, false),
      facet(box(578, aY - 66, 12, 68), PAL.stoneDk, false),
      K.battlement(536, aY - 66, 12, { h: 4, n: 2, tint: PAL.stoneMid, kind: "facet" }),
      K.battlement(578, aY - 66, 12, { h: 4, n: 2, tint: PAL.stoneDk, kind: "facet" }),
      ...[548, 560, 572].map((wx) => facet(box(wx, aY - 40, 4, 9), PAL.shadeInk, false)),
      facet(opening(554, aY - 18, 16, 18, "round"), PAL.shadeInk, false),
      pen([[542, aY - 70], [542, aY - 84]], 1.0, { tint: PAL.stoneLit, press: [0.8, 0.8] }),
      facet([[542, aY - 84], [556, aY - 80], [542, aY - 76]], PAL.crimson, false),
      // Tucked subterranean breach arch under Alambrera foundation leading toward Mainframe Tunnels
      facet(smooth([[553, aY + 2], [569, aY + 2], [571, aY + 18], [551, aY + 18]], 8, true), PAL.rockDeep, false),
      facet(opening(555, aY + 4, 12, 14, "vault"), PAL.shadeInk, false),
    ),
  );

  // 7. THE PALATINE ACROPOLIS: JUZGADO, CALDÉ'S PALACE, PROLOCUTOR'S, GRAND MANTEION & ERMINE'S
  const pTop = 522;
  parts.push(
    facet(box(592, pTop - 36, 36, 46), PAL.stoneLit, false),
    facet(box(614, pTop - 36, 14, 46), PAL.stoneShd, false),
    facet([[588, pTop - 36], [610, pTop - 48], [632, pTop - 36]], PAL.stoneMid, false),
    cleanArcade(596, pTop - 20, 28, 22, 4, PAL.stoneMid, PAL.hallGlow),

    // CALDÉ'S PALACE
    K.belongs(
      ["whorl-ls3/calde", "whorl-ls4/siyuf", "whorl-ss3/viron"],
      softPool(653, pTop - 48, 46, 46, PAL.sunCore, 3, 18),
      facet(box(628, pTop - 70, 50, 72), PAL.stoneLit, false),
      facet(box(658, pTop - 70, 20, 72), PAL.stoneMid, false),
      facet(box(640, pTop - 88, 26, 18), PAL.stoneLit, false),
      facet(box(654, pTop - 88, 12, 18), PAL.stoneShd, false),
      facet([[636, pTop - 88], [653, pTop - 104], [670, pTop - 88]], PAL.tileRoof, false),
      facet([[653, pTop - 104], [670, pTop - 88], [653, pTop - 88]], PAL.tileDk, false),
      facet(box(645, pTop - 84, 16, 10), PAL.hallGlow, false),
      strokes([[[633, pTop - 70], [633, pTop - 86]], [[673, pTop - 70], [673, pTop - 86]]], 0.95, PAL.stoneLit),
      facet([[633, pTop - 86], [648, pTop - 82], [633, pTop - 78]], PAL.crimson, false),
      facet([[673, pTop - 86], [688, pTop - 82], [673, pTop - 78]], PAL.crimson, false),
      facet(box(634, pTop - 54, 38, 28), PAL.hallGlow, false),
      cleanArcade(634, pTop - 26, 38, 26, 5, PAL.stoneLit, PAL.ochreWarm),
    ),

    // PROLOCUTOR'S PALACE
    K.belongs(
      ["whorl-ls4/pas", "whorl-ss3/viron"],
      facet(box(676, pTop - 54, 22, 58), PAL.stoneMid, false),
      facet(box(688, pTop - 54, 10, 58), PAL.stoneDk, false),
      facet([[674, pTop - 54], [687, pTop - 68], [700, pTop - 54]], PAL.ironDk, false),
      facet(box(681, pTop - 42, 10, 14), PAL.hallGlow, false),
    ),

    // GRAND MANTEION
    K.belongs(
      ["whorl-ls4/pas", "whorl-ss3/viron"],
      softPool(714, pTop - 40, 32, 34, PAL.sunCore, 2, 22),
      facet(box(694, pTop - 48, 40, 58), PAL.stoneLit, false),
      facet(box(716, pTop - 48, 18, 58), PAL.stoneShd, false),
      facet(arc(714, pTop - 48, 20, 26, 180, 360, 12).concat([[734, pTop - 48], [694, pTop - 48]]), PAL.tileRoof, false),
      facet(arc(714, pTop - 48, 20, 26, 270, 360, 7).concat([[734, pTop - 48], [714, pTop - 48]]), PAL.tileDk, false),
      strokes([[[704, pTop - 66], [704, pTop - 48]], [[714, pTop - 74], [714, pTop - 48]], [[724, pTop - 66], [724, pTop - 48]]], 0.7, PAL.stoneLit),
      facet(box(710, pTop - 78, 8, 6), PAL.sunCore, false),
      facet(opening(704, pTop - 32, 20, 32, "vault"), PAL.hallGlow, false),
      facet(box(710, pTop - 28, 8, 10), PAL.windowGlow, false),
    ),

    // ERMINE'S & GLASSHOUSE CONSERVATORY + ALAMEDA POPLARS + TALUS FOUNDRY
    facet(box(724, 550 - 32, 24, 34), PAL.stoneLit, false),
    facet([[722, 550 - 32], [736, 550 - 40], [750, 550 - 32]], PAL.tileRoof, false),
    facet(box(728, 550 - 24, 16, 12), PAL.hallGlow, false),
    facet(arc(753, 562, 11, 14, 180, 360, 10).concat([[764, 570], [742, 570]]), PAL.windowGlow, false),
    facet(box(745, 566, 16, 4), PAL.lakeLt, false),
    poplarTree(644, 558, { h: 20, w: 4.4, tint: PAL.leafMd, seed: 101 }),
    poplarTree(660, 556, { h: 22, w: 4.6, tint: PAL.leafLt, seed: 102 }),
    poplarTree(676, 558, { h: 20, w: 4.4, tint: PAL.leafMd, seed: 103 }),
    shape(box(690, 574, 26, 18), "foundation", PAL.ironDk, "brick"),
    facet(box(694, 558, 5, 16), PAL.stoneDk, false),
    facet(box(706, 562, 5, 12), PAL.stoneDk, false),
    softPool(703, 584, 14, 9, PAL.sunAmber, 2, 24),
    facet(box(696, 580, 14, 8), PAL.sunAmber, false),
  );

  return group(parts);
}

// Layer 9: Blood's Villa, Shrine of Scylla Promontory, natural curved Lake Limna basin, Limna & Endroad.
function drawBloodsVillaLakeLimnaAndEndroad() {
  const parts = [];

  // Rolling background grassy meadow tucked cleanly behind Endroad
  const northMeadow = smooth([[994, 580], [1018, 534], [1048, 520], [1082, 528], [1096, 558], [1096, 574], [994, 586]], 16);
  parts.push(facet(northMeadow, PAL.leafLt, false));

  // Surface sward turf strips over the unified subterranean bedrock (thin organic caps, ZERO vertical cuts!)
  const ruralLeft = times(14, (i) => {
    const x = 762 + (i / 13) * (894 - 762);
    return [x, floorY(x)];
  });
  const ruralRight = times(14, (i) => {
    const x = 990 + (i / 13) * (1096 - 990);
    return [x, floorY(x)];
  });
  parts.push(
    facet([...ruralLeft, [888, 602], [826, 604], [764, 598]], PAL.leafMd, false),
    facet([...ruralRight, [1096, 574], [1044, 594], [994, 598]], PAL.ochreWarm, false),
  );

  // 1. WATERSHED WOODS & BLOOD'S CRENELATED HILLTOP VILLA (x=768..856)
  const vY = floorY(806);
  parts.push(
    gnarledTree(774, vY + 4, { h: 32, spread: 18, leaf: PAL.leafDk, seed: 111 }),
    gnarledTree(848, vY + 6, { h: 34, spread: 19, leaf: PAL.leafMd, seed: 112 }),
    K.belongs(
      ["whorl-ls1/villa", "whorl-ls3/calde", "whorl-ss3/darkday"],
      softPool(808, vY - 22, 34, 28, PAL.sunGold, 2, 26),
      facet(box(780, vY - 10, 58, 12), PAL.stoneShd, false),
      shape(box(788, vY - 40, 42, 36), "masonry", PAL.stoneMid, "brick"),
      facet(box(814, vY - 40, 16, 36), PAL.stoneShd, false),
      K.battlement(788, vY - 40, 42, { h: 4.5, n: 5, tint: PAL.stoneMid, kind: "facet" }),
      facet(box(784, vY - 50, 12, 46), PAL.stoneLit, false),
      facet(box(822, vY - 48, 12, 44), PAL.stoneDk, false),
      facet(arc(792, vY - 26, 9, 10, 180, 360, 8).concat([[801, vY - 14], [783, vY - 14]]), PAL.windowGlow, false),
      facet(box(812, vY - 34, 14, 10), PAL.hallGlow, false),
      facet([[826, vY + 2], [838, vY + 2], [836, vY - 3], [828, vY - 3]], PAL.stoneLit, false),
      facet(arc(832, vY - 3, 5, 6, 180, 360, 8), PAL.lakeLt, false),
    ),
  );

  // 2. SHRINE OF SCYLLA PROMONTORY, CURVED CARPETED DROP-CHUTE & NATURAL LAKESIDE BASIN!
  const scY = floorY(886);
  const lakeBasin = smooth(
    [
      [888, 584], [928, 586], [966, 585], [1004, 582],
      [996, 598], [976, 616], [948, 632], [914, 634], [894, 618],
    ],
    12,
    true,
  );
  const scyllaChute = smooth([[892, 622], [886, 646], [872, 666], [856, 676]], 10);
  parts.push(
    shape(
      smooth([[852, 632], [862, scY + 6], [874, scY - 8], [900, scY - 4], [908, 586], [902, 634], [876, 638]], 10, true),
      "masonry",
      PAL.stoneMid,
      "horizontal",
    ),
    facet([[890, scY - 5], [900, scY - 4], [908, 586], [902, 634], [884, 636]], PAL.stoneDk, false),
    K.belongs(
      ["whorl-ls2/tunnels", "whorl-ls2/submarine"],
      softPool(887, scY - 20, 24, 22, PAL.windowGlow, 2, 28),
      facet(box(876, scY - 26, 22, 20), PAL.stoneLit, false),
      facet(arc(887, scY - 26, 12, 13, 180, 360, 10).concat([[899, scY - 26], [875, scY - 26]]), PAL.windowGlow, false),
      facet(opening(882, scY - 18, 10, 12, "round"), PAL.hallGlow, false),
      // Dark floor mouth & curved stone drop-chute from Scylla's pillar down to carpeted steps (Lake Ch. 7)
      facet(opening(886, 610, 14, 16, "vault"), PAL.shadeInk, false),
      facet(ribbon(scyllaChute, 10, 8), PAL.rockAbyss, false),
      pen(scyllaChute, 2.2, { tint: PAL.crimsonDk, press: [0.4, 0.4] }),
    ),
    K.belongs(
      ["whorl-ls2/tunnels", "whorl-ls2/submarine"],
      shape(lakeBasin, "water", PAL.lakeMid, "wave"),
      // Deep cliffside water trench beneath Scylla's promontory transitioning cleanly to sunlit shallows
      facet(smooth([[894, 604], [936, 608], [972, 604], [954, 628], [916, 632], [896, 618]], 10, true), PAL.lakeDk, false),
      facet(smooth([[892, 584], [948, 586], [1000, 582], [992, 594], [898, 594]], 12, true), PAL.lakeLt, false),
      pen(smooth([[888, 584], [946, 586], [1004, 582]], 12), 1.1, { tint: PAL.cloudLit, press: [0.4, 0.4] }),
      strokes([[[910, 591], [934, 591]], [[948, 595], [978, 594]], [[922, 610], [952, 610]]], 0.85, PAL.cloudLit),
      place(
        group(
          facet([[-10, 0], [10, 0], [7, 3.5], [-7, 3.5]], PAL.barkMd, false),
          facet([[0, 0], [0, -14], [9, -3]], PAL.cloudLit, false),
        ),
        946,
        585,
        { scale: 0.82 },
      ),
    ),
  );

  // 3. LIMNA HORSESHOE SHORE, GODLING'S BRIDGE, ENDROAD & TRIVIGAUNTI CAMP PAVILIONS
  const lmY = floorY(996);
  parts.push(
    facet(box(974, lmY - 18, 16, 18), PAL.stoneMid, false),
    facet([[972, lmY - 18], [982, lmY - 25], [992, lmY - 18]], PAL.tileRoof, false),
    facet(box(990, lmY - 24, 18, 24), PAL.stoneLit, false),
    facet([[988, lmY - 24], [999, lmY - 32], [1010, lmY - 24]], PAL.tileRoof, false),
    facet(box(978, lmY - 12, 6, 7), PAL.sunGold, false),
    K.belongs(
      "whorl-ss3/darkday",
      facet([[1014, 574], [1040, 566], [1040, 574], [1032, 574], [1027, 569], [1022, 574]], PAL.stoneMid, false),
      facet(box(1044, floorY(1052) - 18, 18, 18), PAL.stoneLit, false),
      facet([[1042, floorY(1052) - 18], [1053, floorY(1052) - 25], [1064, floorY(1052) - 18]], PAL.tileRoof, false),
      facet(box(1064, floorY(1070) - 14, 14, 14), PAL.stoneMid, false),
      facet([[1062, floorY(1070) - 14], [1071, floorY(1070) - 20], [1080, floorY(1070) - 14]], PAL.tileDk, false),
    ),
    ...[1028, 1044, 1060, 1074].map((tx, idx) =>
      group(
        facet([[tx - 7, 528], [tx, 514 - (idx === 1 ? 5 : 0)], [tx + 7, 528]], idx === 1 ? PAL.crimson : PAL.stoneLit, false),
        facet([[tx, 514 - (idx === 1 ? 5 : 0)], [tx + 7, 528], [tx, 528]], idx === 1 ? PAL.crimsonDk : PAL.stoneMid, false),
        pen([[tx, 514 - (idx === 1 ? 5 : 0)], [tx, 507 - (idx === 1 ? 5 : 0)]], 0.75, { tint: PAL.stoneLit, press: [0.8, 0.8] }),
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
