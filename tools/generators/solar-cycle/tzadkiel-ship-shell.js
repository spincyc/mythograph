// Outer cosmic backdrop, First Sun Above the Topmost Sail, Diadem of Briah,
// towering bowed masts & parallel silver-foil mirror light-sails, authentic nautical
// triangular jibs & bowsprit, longitudinal faceted starship hull & wooden weather deck,
// plus ethereal aft Corridors of Time and Tzadkiel's Urth-Bound Tender plunging toward Urth.
// Visual geometry only — zero literary facts hardcoded here.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const S = require("../../kit/scene");
const { group, times, dice, smooth, box, ribbon, shape, place } = K;
const { facet, glow, pen, strokes } = P;

const lerp = (a, b, t) => a + (b - a) * t;
const mix = (a, b, t) =>
  "#" +
  [1, 3, 5]
    .map((i) =>
      Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("");

// ── Cohesive 6-Family Palette (rich tonal harmony across parchment, relief, ink) ──
const PAL = {
  // 1. Deep interstellar void, stars & Yesod portal
  void0: "#050814",
  void1: "#091024",
  void2: "#101b38",
  void3: "#18284e",
  yesodOuter: "#1c3f6c",
  yesodMid: "#2e649e",
  yesodCore: "#68aae0",
  diademRim: "#090d1b",
  starWhite: "#f8f4e6",
  starGold: "#ffe296",
  starViolet: "#cbb6f4",
  starRose: "#f2b6c8",

  // 2. First Sun cosmic radiance
  sunCore: "#fffce8",
  sunInner: "#ffe89e",
  sunMid: "#f0b44a",
  sunGlow: "#c47926",

  // 3. Silver-foil & fuligin mirror light-sails + rigging
  sailLit: "#f6f8fa",
  sailMid: "#d4dee9",
  sailShade: "#94a6be",
  sailDeep: "#52657e",
  sailGold: "#fff2c6",
  fuligin: "#111420",
  mastDark: "#1a2030",
  mastEdge: "#4a5874",
  spar: "#8694ab",
  cable: "#94a2b8",

  // 4. Faceted composite hull & wooden weather deck
  oakLit: "#ba8f5a",
  oakMid: "#8e663b",
  oakShade: "#593d20",
  hullAbyss: "#0b0f18",
  hullOuter: "#1d2536",
  hullMid: "#2d3950",
  hullLit: "#4a5b78",
  hullRim: "#8496b2",
  bulkhead: "#1f2634",
  bulkheadBand: "#141924",
  bulkheadEdge: "#62728e",

  // 5. Lit interior chambers, olive crew doors, misty airshaft, vivarium & cargo
  marbleLit: "#f0e8d4",
  marbleMid: "#cfc4ac",
  marbleShade: "#948870",
  berylGlow: "#72cab8",
  hieroDeep: "#14373c",
  hieroMid: "#245d61",
  hieroLit: "#46928e",
  ivorySlab: "#e0d6b4",
  tarnGold: "#c9a452",
  tearsWall: "#2e2638",
  tearsShade: "#1c1724",
  tearsMask: "#d0c9bd",
  cabinDark: "#4a2e18",
  cabinWarm: "#8a582b",
  cabinGlow: "#ebba64",
  oliveDoor: "#627648",
  oliveDark: "#3a4829",
  shaftDeep: "#11202b",
  shaftMid: "#1e3746",
  shaftMist: "#8eb2c2",
  violetDeep: "#361a52",
  violetMid: "#623292",
  violetFire: "#ba72f8",
  violetCore: "#f4dcff",
  cargoDark: "#3c3012",
  cargoAmber: "#9e7e2c",
  cargoLit: "#ebd06e",
  crannyDark: "#381410",
  crannyRed: "#843022",
  crannyGlow: "#e88446",
  infirmLit: "#d6e2e4",
  infirmMid: "#8ca4ac",

  // 6. Aft Corridors of Time & Urth-bound Tender
  meadowLit: "#90b464",
  meadowMid: "#628240",
  meadowDark: "#3a5226",
  brookBlue: "#7ac2e6",
  urthDeep: "#1b4475",
  urthMid: "#3d78b6",
  urthCloud: "#eaf1f7",
};

// ── Ship Coordinate System (Stern Left, Bow Right) ──────────────────────────
const L = {
  deckY: 424,
  t1Top: 442,
  t1Bot: 564,
  band1Mid: 578,
  t2Top: 592,
  t2Bot: 708,
  band2Mid: 722,
  t3Top: 736,
  t3Bot: 868,
  keelY: 896,
  shaftL: 666,
  shaftR: 748,
  sternTopX: 274,
  bowTopX: 1202,
};

const STERN_OUT = smooth(
  [[274, 424], [260, 514], [268, 622], [298, 730], [354, 824], [428, 882]],
  14,
);
const KEEL_OUT = smooth(
  [[428, 882], [560, 898], [740, 904], [910, 898], [1044, 882]],
  18,
);
const BOW_OUT = smooth(
  [[1044, 882], [1124, 824], [1178, 728], [1212, 616], [1220, 508], [1202, 416]],
  14,
);
const DECK_LINE = smooth(
  [[274, 424], [480, 426], [740, 426], [1020, 422], [1202, 416]],
  24,
);

const flat = (pts, w, tint) => pen(pts, w, { tint, press: [1, 1], curved: false });

function softPool(x, y, rx, ry, tint, rings = 3, seed = 7) {
  const rnd = dice(seed);
  return group(
    times(rings, (i) => {
      const k = 1 - i / (rings + 0.55);
      const n = 10 + ((seed + i * 3) % 7);
      const pts = times(n, (j) => {
        const a = (j / n) * Math.PI * 2 + rnd(-0.08, 0.08);
        const w = 1 + rnd(-0.05, 0.05);
        return [x + Math.cos(a) * rx * k * w, y + Math.sin(a) * ry * k * w];
      });
      return glow(pts, tint);
    }),
  );
}

// ── Layer 1: Interstellar Void, Distant Multi-Hue Stars, Diadem of Briah & First Sun ──
function drawCosmicVoid() {
  const rnd = dice(73);
  const sky = S.atmosphere([PAL.void0, PAL.void1, PAL.void2, PAL.void1, PAL.void0], {
    box: [0, 0, 1400, 960],
    seed: 19,
    drift: 18,
    stars: 0,
  });

  const nebulaA = glow(
    smooth([[340, 290], [620, 190], [940, 140], [1240, 86], [1360, 168], [1060, 270], [720, 340], [380, 404]], 28, true),
    "#1e345c",
  );
  const nebulaB = glow(
    smooth([[520, 220], [860, 148], [1190, 92], [1260, 146], [920, 240], [580, 296]], 26, true),
    "#324b7a",
  );

  const clearTitle = ([x, y]) => !(x > 46 && x < 436 && y > 32 && y < 164);
  const starBuckets = [
    { tint: PAL.starWhite, n: 132, r: 0.9 },
    { tint: PAL.starGold, n: 48, r: 1.2 },
    { tint: PAL.starViolet, n: 26, r: 1.05 },
    { tint: PAL.starRose, n: 22, r: 1.0 },
  ];
  const stars = starBuckets.map(({ tint, n, r }) => {
    const pts = times(n, () => [rnd(20, 1380), rnd(20, 940)]).filter(clearTitle);
    return facet(P.joined(pts.map(([x, y]) => P.diamond(x, y, r, r * 1.3))), tint, false);
  });

  const brightPts = [
    [474, 60],
    [640, 46],
    [1332, 196],
    [1342, 540],
    [1294, 796],
    [76, 226],
    [304, 268],
    [1330, 886],
    [1122, 344], // bright coming White Fountain star sighted on return watch!
  ];
  const glints = facet(
    P.joined(brightPts.map(([x, y], i) => P.star(x, y, i === 8 ? 5.8 : 4.2, 1.1, 4))),
    PAL.starWhite,
    false,
  );

  // Diadem of Briah: ebony star-studded portal opening into Yesod's azure cloud-sky
  const [dx, dy] = [904, 124];
  const diadem = K.belongs(
    "tz-sail/briah",
    softPool(dx, dy, 108, 66, PAL.yesodMid, 3, 11),
    facet(P.ellipse(dx, dy, 84, 50, 27), PAL.diademRim, false),
    facet(P.ellipse(dx, dy, 74, 42, 25), PAL.yesodOuter, false),
    facet(P.ellipse(dx, dy, 60, 33, 23), PAL.yesodMid, false),
    facet(P.ellipse(dx, dy, 40, 21, 19), PAL.yesodCore, false),
    facet(
      smooth([[dx - 46, dy - 6], [dx - 16, dy - 13], [dx + 18, dy - 8], [dx + 44, dy - 12], [dx + 32, dy - 2], [dx - 8, dy - 1], [dx - 42, dy + 2]], 8, true),
      "#cae5f6",
      false,
    ),
    facet(
      smooth([[dx - 34, dy + 11], [dx + 4, dy + 6], [dx + 38, dy + 12], [dx + 22, dy + 18], [dx - 24, dy + 17]], 8, true),
      "#a8d2ee",
      false,
    ),
    facet(
      P.joined(
        times(16, (i) => {
          const a = (i / 16) * Math.PI * 2;
          return P.diamond(dx + Math.cos(a) * 79, dy + Math.sin(a) * 46, 1.35, 1.55);
        }),
      ),
      PAL.starWhite,
      false,
    ),
  );

  // First Sun Above the Topmost Sail
  const [sx, sy] = [1206, 78];
  const firstSun = group(
    softPool(sx, sy, 148, 110, PAL.sunGlow, 4, 17),
    S.rays(sx, sy, 290, { from: 120, to: 215, n: 9, width: 3.0, tint: PAL.sunInner }),
    S.rays(sx, sy, 168, { from: 15, to: 115, n: 6, width: 2.3, tint: PAL.sunMid }),
    facet(P.circle(sx, sy, 41, 23), PAL.sunMid, false),
    facet(P.circle(sx, sy, 28, 19), PAL.sunInner, false),
    facet(P.circle(sx, sy, 17, 17), PAL.sunCore, false),
  );

  return group(sky, nebulaA, nebulaB, stars, glints, diadem, firstSun);
}

// ── Layer 2: Background Diverging Masts, Colossal Bowed Masts & Parallel Mirror Sails ──
function mastCurve(x0, y0, x1, y1, bow = -14) {
  const mx = (x0 + x1) * 0.5 + bow;
  const my = (y0 + y1) * 0.5;
  return smooth([[x0, y0], [mx, my], [x1, y1]], 20);
}
const onMast = (pts, t) => P.along(pts, Math.max(0, Math.min(1, t))).at;

function mirrorSail(cx, cy, w, h, { belly = 18, tilt = -0.04, lit = 1, torn = false } = {}) {
  const hw = w * 0.5;
  const hh = h * 0.5;
  const dy = hw * tilt;
  const tl = [cx - hw * 0.94, cy - hh - dy];
  const tr = [cx + hw * 0.94, cy - hh + dy];
  const br = [cx + hw * 1.03, cy + hh + dy];
  const bl = [cx - hw * 1.03, cy + hh - dy];
  const ml = [cx - hw - belly * 0.6, cy - dy * 0.25];
  const mr = [cx + hw - belly * 0.35, cy + dy * 0.25];
  const mb = [cx - belly * 0.14, cy + hh - 6];

  const fuliginTrim = facet(
    smooth([[tl[0] - 4, tl[1] + 2], [ml[0] - 5, ml[1] + 2], [bl[0] - 4, bl[1] + 3], [mb[0], mb[1] + 5], [br[0] - 1, br[1] + 3], [br[0], br[1]], [bl[0], bl[1]], [tl[0], tl[1]]], 10, true),
    PAL.fuligin,
    false,
  );

  const outline = torn
    ? [tl, tr, [cx + hw * 0.38, cy - hh * 0.18], [cx + hw * 0.78, cy + hh * 0.26], [cx + hw * 0.22, cy + hh * 0.62], mb, bl, ml]
    : smooth([tl, tr, mr, br, mb, bl, ml], 14, true);

  const baseTone = mix(PAL.sailShade, PAL.sailMid, 0.45 + 0.35 * lit);
  const leftShade = smooth([tl, [cx - hw * 0.36, cy - hh - dy * 0.3], [cx - hw * 0.42, cy], [cx - hw * 0.34, cy + hh - 4], bl, ml], 12, true);
  const rightBright = torn
    ? [[cx - hw * 0.06, cy - hh + 1], tr, [cx + hw * 0.38, cy - hh * 0.18], [cx + hw * 0.72, cy + hh * 0.24], [cx + hw * 0.18, cy + hh * 0.56], [cx - hw * 0.12, cy]]
    : smooth([[cx - hw * 0.08, cy - hh + 1], tr, [mr[0] - 1, mr[1]], [br[0] - 2, br[1] - 2], [cx + hw * 0.06, mb[1]], [cx - hw * 0.14, cy]], 14, true);
  const goldGleam = torn
    ? [[cx + hw * 0.28, cy - hh + 3], [tr[0] - 2, tr[1] + 3], [cx + hw * 0.34, cy - hh * 0.16]]
    : smooth([[cx + hw * 0.36, cy - hh + 3], [tr[0] - 2, tr[1] + 3], [mr[0] - 3, mr[1]], [br[0] - 5, br[1] - 4], [cx + hw * 0.44, mb[1] + 1]], 12, true);

  const yard = flat([[tl[0] - 12, tl[1] - 1.5], [tr[0] + 12, tr[1] - 1.5]], 3.2, PAL.mastEdge);
  const yardHi = flat([[tl[0] - 11, tl[1] - 2.6], [tr[0] + 11, tr[1] - 2.6]], 1.0, PAL.sailLit);
  const panelSeams = strokes(
    [-0.56, -0.22, 0.14, 0.52].map((u) => [
      [cx + hw * u * 0.94, cy - hh + hw * u * tilt],
      [cx + hw * u * 0.98 - belly * 0.24, cy + hw * u * tilt],
      [cx + hw * u * 1.0, cy + hh - (1 - Math.abs(u)) * 5 + hw * u * tilt],
    ]),
    0.55,
    mix(PAL.sailDeep, PAL.sailShade, 0.4),
  );
  const reefBand = strokes(
    [[[lerp(tl[0], ml[0], 0.5), lerp(tl[1], ml[1], 0.5)], [lerp(tr[0], mr[0], 0.5), lerp(tr[1], mr[1], 0.5)]]],
    0.55,
    PAL.sailDeep,
  );

  return group(
    fuliginTrim,
    facet(outline, baseTone, false),
    facet(leftShade, mix(PAL.sailDeep, PAL.sailShade, 0.36), false),
    facet(rightBright, mix(PAL.sailMid, PAL.sailLit, 0.72), false),
    lit > 0.55 && facet(goldGleam, mix(PAL.sailLit, PAL.sailGold, 0.44), false),
    panelSeams,
    reefBand,
    yard,
    yardHi,
  );
}

// Authentic tall-ship triangular jib / staysail: head high on the foremast stay, tack on bowsprit,
// curving leeward clew sweeping gracefully back toward the bow! (Ch. 2 ¶8-10)
function nauticalJib(head, tack, clew, lit = 0.9) {
  const luffMid = [lerp(head[0], tack[0], 0.48) + 6, lerp(head[1], tack[1], 0.48) - 6];
  const leechMid = [lerp(head[0], clew[0], 0.52) + 8, lerp(head[1], clew[1], 0.52) + 4];
  const footMid = [lerp(tack[0], clew[0], 0.5), lerp(tack[1], clew[1], 0.5) - 7];
  const poly = smooth([head, luffMid, tack, footMid, clew, leechMid], 10, true);
  // Subtle curved metallic shading facet along windward luff
  const bright = smooth(
    [head, luffMid, tack, [lerp(tack[0], clew[0], 0.38), lerp(tack[1], clew[1], 0.38) - 5], [lerp(head[0], clew[0], 0.44) + 4, lerp(head[1], clew[1], 0.44)]],
    10,
    true,
  );
  const seamA = [lerp(head[0], tack[0], 0.55), lerp(head[1], tack[1], 0.55)];
  const seamB = [lerp(clew[0], head[0], 0.12), lerp(clew[1], head[1], 0.12)];
  return group(
    facet(poly, mix(PAL.sailShade, PAL.sailMid, 0.56), false),
    facet(bright, mix(PAL.sailLit, PAL.sailGold, lit * 0.36), false),
    strokes([[seamA, seamB]], 0.55, PAL.sailDeep),
    flat([head, tack], 1.25, PAL.cable), // taut stay wire
    flat([head, clew], 0.7, PAL.sailDeep),
  );
}

function drawMastsAndLightSails() {
  const distantMasts = [
    [[378, 424], [326, 178], 28],
    [[634, 424], [612, 82], 32],
    [[918, 420], [944, 92], 30],
  ];
  const bgRig = distantMasts.map(([bot, top, w]) => {
    const mc = mastCurve(bot[0], bot[1], top[0], top[1], -5);
    return group(
      flat(mc, 2.2, "#24304a"),
      [0.36, 0.62, 0.84].map((t, k) => {
        const [x, y] = onMast(mc, t);
        const sw = w * (1.05 - k * 0.22);
        const sh = 24 - k * 5;
        return group(
          flat([[x - sw - 5, y - sh], [x + sw + 5, y - sh + 1]], 1.4, "#3d4e70"),
          facet(
            [[x - sw, y - sh], [x + sw, y - sh + 1], [x + sw * 1.04, y + sh + 1], [x, y + sh - 3], [x - sw * 1.04, y + sh]],
            mix("#203050", "#425982", 0.35 + k * 0.2),
            false,
          ),
        );
      }),
    );
  });

  const MIZZEN = mastCurve(494, 425, 468, 40, -12);
  const MAIN = mastCurve(768, 426, 752, 24, -14);
  const FORE = mastCurve(1032, 420, 1044, 44, -10);

  const drawMastTimber = (pts, wBot, wTop) => {
    const poly = ribbon(pts, wBot, wTop);
    const hiEdge = pts.map(([x, y], i) => [x + lerp(wBot, wTop, i / (pts.length - 1)) * 0.32, y]);
    return group(facet(poly, PAL.mastDark, false), flat(hiEdge, 1.8, PAL.mastEdge));
  };

  const webLines = [];
  const ratlines = [];
  for (const [mc, spread] of [
    [MIZZEN, [-44, -22, 22, 46]],
    [MAIN, [-54, -26, 26, 54]],
    [FORE, [-42, -20, 22, 44]],
  ]) {
    const base = mc[0];
    const head = onMast(mc, 0.92);
    const mid = onMast(mc, 0.56);
    for (const dx of spread) {
      webLines.push([[base[0] + dx, base[1]], head]);
      webLines.push([[base[0] + dx * 0.65, base[1]], mid]);
    }
    for (let k = 1; k <= 10; k++) {
      const f = k * 0.042;
      ratlines.push([
        [lerp(base[0] + spread[0], head[0], f), lerp(base[1], head[1], f)],
        [lerp(base[0] + spread[3], head[0], f), lerp(base[1], head[1], f)],
      ]);
    }
  }
  const stays = [
    [onMast(MIZZEN, 0.95), [284, 424]],
    [onMast(MIZZEN, 0.65), [308, 424]],
    [onMast(MAIN, 0.96), onMast(MIZZEN, 0.72)],
    [onMast(MAIN, 0.7), onMast(MIZZEN, 0.42)],
    [onMast(FORE, 0.95), onMast(MAIN, 0.74)],
    [onMast(FORE, 0.68), onMast(MAIN, 0.42)],
    [onMast(FORE, 0.95), [1372, 314]], // flying jib stay from foremast top to bowsprit tip!
    [onMast(FORE, 0.7), [1316, 350]],  // outer jib stay
    [onMast(FORE, 0.46), [1260, 384]], // inner staysail stay
  ];

  const mizzenSails = [
    mirrorSail(...onMast(MIZZEN, 0.27), 164, 62, { belly: 16, tilt: -0.04, lit: 0.55 }),
    mirrorSail(...onMast(MIZZEN, 0.54), 138, 54, { belly: 14, tilt: -0.05, lit: 0.72 }),
    mirrorSail(...onMast(MIZZEN, 0.79), 102, 42, { belly: 10, tilt: -0.05, lit: 0.86 }),
  ];
  const mainSails = [
    mirrorSail(...onMast(MAIN, 0.21), 216, 68, { belly: 20, tilt: -0.04, lit: 0.76 }),
    mirrorSail(...onMast(MAIN, 0.45), 188, 60, { belly: 17, tilt: -0.04, lit: 0.88 }),
    mirrorSail(...onMast(MAIN, 0.68), 152, 50, { belly: 14, tilt: -0.05, lit: 0.96 }),
    mirrorSail(...onMast(MAIN, 0.88), 106, 38, { belly: 10, tilt: -0.05, lit: 1.0 }),
  ];
  const foreSails = [
    mirrorSail(...onMast(FORE, 0.27), 160, 48, { belly: 15, tilt: -0.04, lit: 0.88 }),
    mirrorSail(...onMast(FORE, 0.55), 134, 46, { belly: 13, tilt: -0.05, lit: 0.96, torn: true }),
    mirrorSail(...onMast(FORE, 0.8), 98, 38, { belly: 10, tilt: -0.05, lit: 1.0 }),
  ];

  // Sleek tapered Bowsprit & 3 authentic tall-ship triangular silver staysails (hanging cleanly below their stays!)
  const bowsprit = group(
    facet([[1190, 412], [1374, 310], [1376, 316], [1198, 426]], PAL.mastDark, false),
    flat([[1191, 413], [1374, 311]], 1.9, PAL.spar),
    flat([[1214, 492], [1368, 318]], 1.3, PAL.cable), // bobstay
    // Graceful broad-bellied triangular silver jibs hanging cleanly between foremast stays & bowsprit
    nauticalJib([1188, 178], [1366, 314], [1262, 336], 1.0), // flying jib!
    nauticalJib([1154, 212], [1308, 348], [1214, 366], 0.9), // outer jib
    nauticalJib([1122, 260], [1252, 382], [1166, 396], 0.8), // inner staysail
  );

  const sailAura = group(
    softPool(760, 210, 220, 140, "#46608c", 2, 23),
    softPool(1048, 220, 145, 108, "#627ea8", 2, 29),
  );

  return group(
    bgRig,
    sailAura,
    strokes(ratlines, 0.45, "#425068"),
    strokes(webLines, 0.75, "#4f5e78"),
    strokes(stays, 1.05, PAL.cable),
    drawMastTimber(MIZZEN, 13, 4.5),
    drawMastTimber(MAIN, 15.5, 5.0),
    drawMastTimber(FORE, 13.5, 4.5),
    mizzenSails,
    mainSails,
    foreSails,
    bowsprit,
  );
}

// ── Layer 3: Longitudinal Faceted Starship Hull & Wooden Weather Deck ───────
function drawStarshipHull() {
  const hullPoly = [
    ...DECK_LINE,
    ...[...BOW_OUT].reverse().slice(1),
    ...[...KEEL_OUT].reverse().slice(1),
    ...[...STERN_OUT].reverse().slice(1),
  ];

  const hullBody = shape(hullPoly, "cutaway", PAL.hullAbyss);
  const outerStrake = (pts, dx, dy, tint) =>
    shape([...pts, ...[...pts].reverse().map(([x, y]) => [x + dx, y + dy])], "cutaway", tint);

  const sternArmor = group(
    outerStrake(STERN_OUT, 18, 0, PAL.hullOuter),
    outerStrake(STERN_OUT, 7, 0, PAL.hullMid),
    flat(STERN_OUT, 2.2, PAL.hullRim),
  );
  const bowArmor = group(
    outerStrake(BOW_OUT, -18, 0, PAL.hullOuter),
    outerStrake(BOW_OUT, -7, 0, PAL.hullMid),
    flat(BOW_OUT, 2.2, PAL.hullRim),
  );
  const keelArmor = group(
    outerStrake(KEEL_OUT, 0, -18, PAL.hullOuter),
    outerStrake(KEEL_OUT, 0, -7, PAL.hullMid),
    ...times(11, (i) => {
      const t = 0.08 + i * 0.084;
      const p = P.along(KEEL_OUT, t).at;
      return facet([[p[0] - 4, p[1] - 18], [p[0] + 4, p[1] - 18], [p[0] + 2, p[1] - 1], [p[0] - 2, p[1] - 1]], PAL.hullLit, false);
    }),
    flat(KEEL_OUT, 2.4, PAL.hullRim),
  );

  const deckWood = [...DECK_LINE.map(([x, y]) => [x, y - 4]), ...[...DECK_LINE].reverse().map(([x, y]) => [x, y + 7])];
  const deckStone = [...DECK_LINE.map(([x, y]) => [x, y + 7]), ...[...DECK_LINE].reverse().map(([x, y]) => [x, y + 17])];
  const deckSeams = strokes(
    times(24, (i) => {
      const x = 290 + i * 38;
      const y = lerp(424, 417, (x - 274) / 928);
      return [[x, y - 4], [x, y + 6]];
    }),
    0.75,
    PAL.oakShade,
  );

  const hatch = (x, y) =>
    group(
      facet(box(x - 16, y - 13, 32, 9), PAL.hullMid, false),
      facet(box(x - 13, y - 11, 26, 5), PAL.hullLit, false),
      flat([[x - 16, y - 13], [x + 16, y - 13]], 1.4, PAL.hullRim),
    );
  const deckRail = group(
    flat(DECK_LINE.map(([x, y]) => [x, y - 14]), 1.2, PAL.hullRim),
    strokes(
      times(26, (i) => {
        const x = 286 + i * 36;
        const y = lerp(424, 417, (x - 274) / 928);
        return [[x, y - 14], [x, y - 4]];
      }),
      0.85,
      PAL.hullLit,
    ),
  );

  const deckCables = strokes(
    [
      [[494, 421], [546, 424], [612, 421], [662, 424]],
      [[768, 421], [834, 424], [912, 420], [978, 422]],
      [[1032, 417], [1098, 420], [1162, 415]],
    ],
    2.1,
    PAL.cable,
  );

  return group(
    hullBody,
    sternArmor,
    bowArmor,
    keelArmor,
    shape(deckStone, "masonry", PAL.hullMid, "brick"),
    facet(deckWood, PAL.oakMid, false),
    flat(DECK_LINE.map(([x, y]) => [x, y - 4]), 2.0, PAL.oakLit),
    deckSeams,
    deckRail,
    hatch(534, 424),
    hatch(564, 424),
    hatch(896, 423),
    hatch(1168, 416),
    deckCables,
  );
}

// ── Layer 4: Ethereal Aft Corridors of Time & Departing Urth-Bound Tender ───
function drawAftCorridorsAndTender() {
  // 1. The Corridors of Time: atmospheric open sunlit meadow valley fading softly into starlight
  // (no rounded green pill — feathered dawn sky, layered rolling hills & winding Brook Madregot
  // flowing out of a shadowy temporal threshold beside Tzadkiel's stern!)
  const horizonGlow = group(
    softPool(152, 412, 134, 76, "#587e52", 3, 31),
    glow(smooth([[24, 418], [94, 376], [186, 356], [262, 366], [254, 422], [170, 456], [62, 502], [20, 476]], 14, true), "#a8c88c"),
  );
  // Distant misty blue-sage ridges rising along the tilted timeless horizon
  const distantRange = facet(
    smooth([[24, 444], [62, 416], [106, 408], [154, 384], [204, 388], [252, 376], [254, 418], [168, 448], [66, 492], [22, 488]], 12, true),
    "#3d5e48",
    false,
  );
  // Sunlit emerald & olive waving meadow hills descending past the winding brook
  const meadowBack = facet(
    smooth([[24, 466], [82, 434], [148, 412], [218, 396], [256, 396], [256, 434], [176, 460], [88, 500], [28, 514]], 12, true),
    PAL.meadowMid,
    false,
  );
  const meadowFore = facet(
    smooth([[44, 512], [108, 474], [178, 444], [254, 426], [254, 448], [186, 474], [116, 512], [62, 534]], 12, true),
    PAL.meadowLit,
    false,
  );
  // Winding silver-blue Brook Madregot meandering out of the tilted shadow threshold
  const brook = smooth([[254, 412], [210, 422], [168, 440], [126, 462], [86, 488], [46, 516]], 10);
  // Shadowy stone threshold portal linking the Corridors to the stern of Tzadkiel's Quarters (Ch. 40 ¶75)
  const portalShadow = facet([[244, 388], [262, 386], [262, 442], [244, 444]], "#141c24", false);
  // Tiny sunlit ridge trees adding sweeping landscape scale
  const trees = [[78, 426], [90, 420], [156, 394], [168, 392], [180, 398]].map(([tx, ty]) =>
    facet([[tx, ty - 14], [tx + 3.4, ty - 4], [tx + 2, ty], [tx - 2, ty], [tx - 3.4, ty - 4]], "#2a4024", false),
  );

  const corridors = group(
    horizonGlow,
    distantRange,
    trees,
    meadowBack,
    meadowFore,
    portalShadow,
    facet(ribbon(brook, 4.5, 13), PAL.brookBlue, false),
    flat(brook, 1.5, "#e2f6ff"),
    strokes(
      times(16, (i) => {
        const x = 52 + i * 12;
        const y = 514 - i * 4.8 + Math.sin(i * 1.5) * 5;
        return [[x, y], [x + 2.5, y - 6]];
      }),
      0.85,
      "#cde49a",
    ),
  );

  // 2. Curved Azure Cloud-Tops of Urth in bottom-left corner (Ch. 27 ¶31-49)
  const urthHorizon = group(
    softPool(118, 910, 136, 56, PAL.urthMid, 3, 37),
    facet(smooth([[16, 868], [92, 878], [164, 900], [228, 930], [274, 954], [16, 954]], 16, true), PAL.urthDeep, false),
    facet(smooth([[16, 882], [82, 892], [148, 912], [208, 936], [244, 954], [16, 954]], 16, true), PAL.urthMid, false),
    facet(
      smooth([[18, 888], [66, 892], [112, 908], [156, 920], [188, 938], [126, 936], [72, 918], [18, 908]], 12, true),
      PAL.urthCloud,
      false,
    ),
    facet(smooth([[42, 922], [98, 932], [152, 950], [66, 950]], 10, true), "#cde2f2", false),
  );

  // 3. Curved misty cloud-wake trailing gracefully out of the stern bay behind the plunging tender
  const wakeSpine = smooth([[264, 620], [246, 658], [218, 694], [182, 728], [148, 758]], 12);
  const wake = group(
    glow(ribbon(wakeSpine, 3, 28), "#c8e0f4"),
    glow(ribbon(wakeSpine, 2, 16), "#e8f4fc"),
    flat(wakeSpine, 1.8, "#f4faff"),
  );

  const tenderShip = place(
    group(
      softPool(0, 22, 64, 24, PAL.crannyGlow, 3, 41),
      flat([[-16, -4], [-20, -86]], 3.0, PAL.mastEdge),
      flat([[18, -6], [22, -76]], 2.6, PAL.mastEdge),
      mirrorSail(-18, -46, 56, 36, { belly: 7, tilt: -0.04, lit: 0.92 }),
      mirrorSail(20, -40, 46, 32, { belly: 6, tilt: -0.04, lit: 0.85 }),
      facet(smooth([[-54, -8], [54, -10], [66, -15], [48, 18], [-42, 20], [-56, 8]], 10, true), PAL.hullOuter, false),
      facet(smooth([[-52, -8], [54, -10], [50, -3], [-50, -2]], 8, true), PAL.oakMid, false),
      facet(box(-24, -2, 46, 19), PAL.cabinDark, false),
      softPool(-1, 8, 22, 11, PAL.cabinGlow, 2, 43),
      facet(box(-21, 1, 40, 14), PAL.cabinWarm, false),
      facet(box(-19, 10, 16, 4), "#d6c8ac", false),
      flat([[-52, -8], [64, -14]], 1.6, PAL.hullRim),
      flat([[-50, -8], [-78, -24]], 2.2, PAL.spar),
    ),
    152,
    756,
    { turn: -24, scale: 1.06 },
  );

  return group(corridors, urthHorizon, wake, tenderShip);
}

module.exports = {
  PAL,
  L,
  STERN_OUT,
  KEEL_OUT,
  BOW_OUT,
  DECK_LINE,
  mix,
  flat,
  softPool,
  drawCosmicVoid,
  drawMastsAndLightSails,
  drawStarshipHull,
  drawAftCorridorsAndTender,
};
