// Archival museum-print exterior shell, rigging & celestial diagram for Tzadkiel's Starship
// (solar-tzadkiel-ship, standard: 3 longitudinal cutaway).
// High-to-mid-luma mineral pigments matching solar-whorl so Folio (Parchment), Blueprint (Relief),
// and monochrome Ink all print cleanly at A3/A2/A1/24x36 framed-print and laptop scales.
// Strictly reference-only: ZERO dark void backdrop polygons, ZERO K.belongs() story layers.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { group, times, smooth, box, ribbon, ring, shape, line, place } = K;
const { facet, pen, strokes, joined, diamond } = P;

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

// ── Cohesive Archival Museum-Print Palette (harmonized with whorl-shell.js PAL) ──
const PAL = {
  // 1. Celestial Ornaments, First Sun & Diadem of Briah Portal
  sunWhite: "#fffdf0",
  sunCore: "#f8e296",
  sunGold: "#e2b24e",
  ochreDk: "#b38436",
  skyPortal: "#c8e0ec",
  skyPortalMid: "#94bdd4",
  cloudLit: "#f8fafc",

  // 2. Silver-Foil & Fuligin Mirror Light-Sails + Bowed Masts & Rigging
  sailLit: "#f8fafb",
  sailMid: "#dfe7ee",
  sailShade: "#bfc9d4",
  sailGold: "#f7ecd0",
  fuligin: "#687585",
  mastMid: "#9aa8b6",
  mastDk: "#6e7d8c",
  spar: "#8392a2",
  cable: "#7b8a9a",

  // 3. Faceted Composite Hull & Wooden Weather Deck
  oakLit: "#dec59a",
  oakMid: "#c4a06c",
  oakShade: "#9b7848",
  hullOuter: "#aebbc7",
  hullMid: "#c6d0d9",
  hullLit: "#dce3ea",
  hullRim: "#6c7c8c",
  bulkhead: "#96a4b2",
  bulkheadBand: "#b6c1cc",

  // 4. Cutaway Interior Chambers, Olive Doors, Misty Airshaft, Vivarium & Cargo
  stoneLit: "#f2e7cf",
  stoneMid: "#dfd0b0",
  stoneShd: "#c5b28e",
  hallCream: "#f8f0dc",
  hallLit: "#efe2c4",
  berylWash: "#d6eae2",
  hieroWash: "#d0e6e4",
  hieroAccent: "#7aaea8",
  tearsWash: "#e5dfe8",
  tearsMask: "#ede8de",
  cabinWash: "#efe0c2",
  cabinWood: "#c9a574",
  oliveDoor: "#94aa7e",
  oliveDark: "#6a7e56",
  shaftWash: "#dce9ef",
  shaftMist: "#b8d2de",
  narrowWash: "#e4dff0",
  narrowTrim: "#8d78b0",
  workshopWash: "#dfe6ec",
  cargoWash: "#efe4c2",
  cargoAmber: "#d9bd78",
  crannyWash: "#e8d6cc",
  crannyAccent: "#c2866c",
  infirmWash: "#e0eeee",
  crimson: "#b84e44",

  // 5. Aft Corridors of Time & Urth's Engraved Planetary Horizon
  leafLt: "#c2d2ad",
  leafMd: "#a6bd96",
  leafDk: "#8da682",
  oceanLit: "#9ec4cc",
  oceanMid: "#7ba7b4",
  glassTint: "#d4e8ee",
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
  shaftL: 668,
  shaftR: 746,
  shaftMid: 707,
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

// Engraved notched archival museum title plaque (8 chamfered corners matching solar-whorl).
function drawTitlePlaque() {
  const x = 38, y = 24, w = 336, h = 88, c = 8;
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
  ].map(([px, py]) => diamond(px, py, 2.4, 2.4));

  return group(
    shape(outer, "cutaway", null, null),
    pen([...outer, outer[0]], 1.4, { press: [1, 1], curved: false }),
    pen([...inner, inner[0]], 0.65, { press: [1, 1], curved: false }),
    facet(joined(pins), PAL.sunGold, false),
    pen([[x + 36, y + 42], [x + w - 36, y + 42]], 0.65, { press: [0.8, 0.8], curved: false }),
  );
}

// ── Layer 1: Open Style-Native Celestial Field, First Sun & Museum Title Plaque ──
function drawCelestialField() {
  // Sparse engraved 4-point celestial compass stars in open margins (zero noisy dark sky box!)
  const compassStars = [
    [408, 60], [608, 46], [1344, 214], [1344, 540], [1298, 796],
    [72, 224], [308, 256], [1334, 886], [1124, 344],
  ];
  const glints = facet(
    joined(compassStars.map(([x, y], i) => P.star(x, y, i === 8 ? 5.2 : 3.6, 1.1, 4))),
    PAL.mastDk,
    false,
  );

  // First Sun Above the Topmost Sail: engraved archival solar emblem clear above its title
  const [sx, sy] = [1242, 76];
  const rays = times(16, (i) => {
    const a = (i / 16) * Math.PI * 2;
    const len = i % 2 === 0 ? 54 : 40;
    return [
      [sx + Math.cos(a) * 34, sy + Math.sin(a) * 34],
      [sx + Math.cos(a) * len, sy + Math.sin(a) * len],
    ];
  });
  const firstSun = group(
    strokes(rays, 0.75, PAL.ochreDk),
    shape(P.circle(sx, sy, 32, 24), "glass", PAL.sunCore, null),
    facet(P.circle(sx, sy, 21, 20), PAL.sunGold, false),
    facet(P.circle(sx, sy, 12, 18), PAL.sunWhite, false),
    line(P.circle(sx, sy, 38, 24), 0.7, "guide"),
  );

  return group(glints, firstSun, drawTitlePlaque());
}

// ── Layer 2B: Diadem of Briah Elliptical Portal (drawn ABOVE masts & sails so zero sails clip its rim!) ──
function drawDiademPortal() {
  const [dx, dy] = [904, 114];
  const outerDiadem = P.ellipse(dx, dy, 70, 35, 28);
  const innerDiadem = P.ellipse(dx, dy, 61, 28, 26);
  return group(
    shape(outerDiadem, "metal", PAL.hullMid, null),
    shape(innerDiadem, "glass", PAL.skyPortal, null),
    facet(
      smooth([[dx - 38, dy - 4], [dx - 12, dy - 10], [dx + 16, dy - 6], [dx + 36, dy - 9], [dx + 25, dy - 1], [dx - 8, dy], [dx - 35, dy + 2]], 8, true),
      PAL.cloudLit,
      false,
    ),
    facet(
      smooth([[dx - 28, dy + 8], [dx + 4, dy + 5], [dx + 32, dy + 9], [dx + 18, dy + 13], [dx - 18, dy + 12]], 8, true),
      PAL.cloudLit,
      false,
    ),
    facet(
      joined(
        times(14, (i) => {
          const a = (i / 14) * Math.PI * 2;
          return diamond(dx + Math.cos(a) * 65.5, dy + Math.sin(a) * 31.5, 1.4, 1.5);
        }),
      ),
      PAL.sunGold,
      false,
    ),
    pen([...outerDiadem, outerDiadem[0]], 1.15, { press: [1, 1], curved: false }),
    line(P.ellipse(dx, dy, 76, 41, 28), 0.75, "guide"),
  );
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
  const ml = [cx - hw - belly * 0.58, cy - dy * 0.25];
  const mr = [cx + hw - belly * 0.34, cy + dy * 0.25];
  const mb = [cx - belly * 0.14, cy + hh - 6];

  // Clean charcoal-slate fuligin backing strip along leeward left & bottom sail edge (no corner tails!)
  const leftEdge = smooth([tl, ml, bl], 12);
  const botEdge = smooth([bl, mb, br], 12);
  const fuliginPts = [
    ...leftEdge.map(([x, y]) => [x - 4.5, y + 1.5]),
    ...botEdge.slice(1).map(([x, y]) => [x - 1.5, y + 3.8]),
    ...botEdge.slice().reverse(),
    ...leftEdge.slice(0, -1).reverse(),
  ];
  const fuliginTrim = shape(fuliginPts, "metal", PAL.fuligin, null);

  const outline = torn
    ? [tl, tr, [cx + hw * 0.38, cy - hh * 0.18], [cx + hw * 0.78, cy + hh * 0.26], [cx + hw * 0.22, cy + hh * 0.62], mb, bl, ml]
    : smooth([tl, tr, mr, br, mb, bl, ml], 14, true);

  const leftShade = smooth([tl, [cx - hw * 0.34, cy - hh - dy * 0.3], [cx - hw * 0.4, cy], [cx - hw * 0.32, cy + hh - 4], bl, ml], 12, true);
  const goldGleam = torn
    ? [[cx + hw * 0.28, cy - hh + 3], [tr[0] - 2, tr[1] + 3], [cx + hw * 0.34, cy - hh * 0.16]]
    : smooth([[cx + hw * 0.38, cy - hh + 3], [tr[0] - 2, tr[1] + 3], [mr[0] - 3, mr[1]], [br[0] - 5, br[1] - 4], [cx + hw * 0.44, mb[1] + 1]], 12, true);

  const yard = flat([[tl[0] - 11, tl[1] - 1.5], [tr[0] + 11, tr[1] - 1.5]], 2.8, PAL.mastDk);
  const panelSeams = strokes(
    [-0.56, -0.22, 0.14, 0.52].map((u) => [
      [cx + hw * u * 0.94, cy - hh + hw * u * tilt],
      [cx + hw * u * 0.98 - belly * 0.22, cy + hw * u * tilt],
      [cx + hw * u * 1.0, cy + hh - (1 - Math.abs(u)) * 5 + hw * u * tilt],
    ]),
    0.5,
    PAL.mastDk,
  );
  const reefBand = strokes(
    [[[lerp(tl[0], ml[0], 0.5), lerp(tl[1], ml[1], 0.5)], [lerp(tr[0], mr[0], 0.5), lerp(tr[1], mr[1], 0.5)]]],
    0.55,
    PAL.mastDk,
  );

  return group(
    fuliginTrim,
    shape(outline, "cutaway", PAL.sailLit, null),
    facet(leftShade, mix(PAL.sailShade, PAL.sailMid, 0.5), false),
    lit > 0.6 && facet(goldGleam, PAL.sailGold, false),
    panelSeams,
    reefBand,
    yard,
  );
}

// Authentic tall-ship triangular silver jib / staysail with crisp corners at head, tack & clew.
function nauticalJib(head, tack, clew, lit = 0.9) {
  const luffMid = [lerp(head[0], tack[0], 0.48) + 4, lerp(head[1], tack[1], 0.48) - 4];
  const leechMid = [lerp(head[0], clew[0], 0.52) + 6, lerp(head[1], clew[1], 0.52) + 3];
  const footMid = [lerp(tack[0], clew[0], 0.5), lerp(tack[1], clew[1], 0.5) - 6];
  const luff = smooth([head, luffMid, tack], 12);
  const foot = smooth([tack, footMid, clew], 12);
  const leech = smooth([clew, leechMid, head], 12);
  const poly = [...luff, ...foot.slice(1), ...leech.slice(1, -1)];
  const splitFoot = [lerp(tack[0], clew[0], 0.42), lerp(tack[1], clew[1], 0.42) - 4];
  const bright = [...luff, splitFoot];
  const seamA = [lerp(head[0], tack[0], 0.55), lerp(head[1], tack[1], 0.55)];
  const seamB = [lerp(clew[0], head[0], 0.14), lerp(clew[1], head[1], 0.14)];
  return group(
    shape(poly, "cutaway", PAL.sailMid, null),
    facet(bright, lit > 0.85 ? PAL.sailLit : PAL.sailGold, false),
    strokes([[seamA, seamB]], 0.5, PAL.mastDk),
    flat([head, tack], 1.15, PAL.mastDk),
  );
}

function drawMastsAndLightSails() {
  // Two cleanly spaced distant background masts conveying depth WITHOUT cluttering
  // behind "OUTER WEATHER DECK" (x=520..730) or rising into the Diadem of Briah portal (y=73..155).
  const distantMasts = [
    [[374, 424], [330, 182], 24],
    [[904, 422], [908, 224], 23],
  ];
  const bgRig = distantMasts.map(([bot, top, w], mi) => {
    const mc = mastCurve(bot[0], bot[1], top[0], top[1], -4);
    const sailTs = mi === 0 ? [0.36, 0.62, 0.84] : [0.36, 0.64];
    return group(
      flat(mc, 1.7, PAL.mastMid),
      sailTs.map((t, k) => {
        const [x, y] = onMast(mc, t);
        const sw = w * (1.04 - k * 0.22);
        const sh = 21 - k * 4;
        return group(
          flat([[x - sw - 4, y - sh], [x + sw + 4, y - sh + 1]], 1.15, PAL.mastDk),
          shape(
            [[x - sw, y - sh], [x + sw, y - sh + 1], [x + sw * 1.04, y + sh + 1], [x, y + sh - 3], [x - sw * 1.04, y + sh]],
            "interior",
            PAL.sailShade,
            null,
          ),
        );
      }),
    );
  });

  const MIZZEN = mastCurve(484, 425, 458, 40, -12);
  const MAIN = mastCurve(768, 426, 752, 24, -14);
  const FORE = mastCurve(1032, 420, 1044, 44, -10);

  const drawMastTimber = (pts, wBot, wTop) => {
    const poly = ribbon(pts, wBot, wTop);
    const hiEdge = pts.map(([x, y], i) => [x + lerp(wBot, wTop, i / (pts.length - 1)) * 0.28, y]);
    return group(shape(poly, "metal", PAL.mastMid, null), flat(hiEdge, 1.3, PAL.hullLit));
  };

  const webLines = [];
  const ratlines = [];
  for (const [mc, spread] of [
    [MIZZEN, [-32, -16, 16, 32]],
    [MAIN, [-36, -18, 18, 36]],
    [FORE, [-34, -17, 17, 34]],
  ]) {
    const base = mc[0];
    const head = onMast(mc, 0.92);
    const mid = onMast(mc, 0.56);
    for (const dx of spread) {
      webLines.push([[base[0] + dx, base[1]], head]);
      webLines.push([[base[0] + dx * 0.65, base[1]], mid]);
    }
    for (let k = 1; k <= 9; k++) {
      const f = k * 0.042;
      ratlines.push([
        [lerp(base[0] + spread[0], head[0], f), lerp(base[1], head[1], f)],
        [lerp(base[0] + spread[3], head[0], f), lerp(base[1], head[1], f)],
      ]);
    }
  }
  // Route ALL stays cleanly clear of "FIRST SUN ABOVE / THE TOPMOST SAIL" (x=1160..1325, y=138..184)
  // and cleanly underneath the Diadem of Briah oval portal (x=828..980, y=73..155)!
  const stays = [
    [onMast(MIZZEN, 0.95), [284, 424]],
    [onMast(MIZZEN, 0.65), [308, 424]],
    [onMast(MAIN, 0.95), onMast(MIZZEN, 0.72)],
    [onMast(MAIN, 0.68), onMast(MIZZEN, 0.42)],
    [onMast(FORE, 0.60), onMast(MAIN, 0.42)],
    [onMast(FORE, 0.38), onMast(MAIN, 0.22)],
    [onMast(FORE, 0.60), [1372, 314]],
    [onMast(FORE, 0.44), [1314, 350]],
    [onMast(FORE, 0.29), [1256, 384]],
  ];

  const mizzenSails = [
    mirrorSail(...onMast(MIZZEN, 0.28), 160, 60, { belly: 16, tilt: -0.04, lit: 0.55 }),
    mirrorSail(...onMast(MIZZEN, 0.55), 136, 52, { belly: 14, tilt: -0.05, lit: 0.72 }),
    mirrorSail(...onMast(MIZZEN, 0.80), 100, 40, { belly: 10, tilt: -0.05, lit: 0.86 }),
  ];
  const mainSails = [
    mirrorSail(...onMast(MAIN, 0.24), 212, 64, { belly: 20, tilt: -0.04, lit: 0.76 }),
    mirrorSail(...onMast(MAIN, 0.47), 184, 58, { belly: 17, tilt: -0.04, lit: 0.88 }),
    mirrorSail(...onMast(MAIN, 0.69), 148, 48, { belly: 14, tilt: -0.05, lit: 0.96 }),
    mirrorSail(...onMast(MAIN, 0.88), 104, 36, { belly: 10, tilt: -0.05, lit: 1.0 }),
  ];
  const foreSails = [
    mirrorSail(...onMast(FORE, 0.27), 156, 48, { belly: 15, tilt: -0.04, lit: 0.88 }),
    mirrorSail(...onMast(FORE, 0.55), 132, 46, { belly: 13, tilt: -0.05, lit: 0.96, torn: true }),
    mirrorSail(...onMast(FORE, 0.80), 96, 36, { belly: 10, tilt: -0.05, lit: 1.0 }),
  ];

  // Sleek tapered bowsprit & 3 authentic tall-ship triangular silver staysails riding the lowered jib stays
  const bowsprit = group(
    shape([[1190, 412], [1374, 310], [1376, 316], [1198, 426]], "metal", PAL.mastMid, null),
    flat([[1191, 413], [1374, 311]], 1.4, PAL.hullLit),
    flat([[1214, 492], [1368, 318]], 1.1, PAL.cable),
    nauticalJib([1188, 245], [1366, 314], [1274, 336], 1.0),
    nauticalJib([1156, 294], [1308, 350], [1220, 368], 0.9),
    nauticalJib([1120, 340], [1252, 384], [1168, 398], 0.8),
  );

  return group(
    bgRig,
    strokes(ratlines, 0.45, PAL.cable),
    strokes(webLines, 0.7, PAL.cable),
    strokes(stays, 0.95, PAL.mastDk),
    drawMastTimber(MIZZEN, 12.5, 4.5),
    drawMastTimber(MAIN, 15.0, 5.0),
    drawMastTimber(FORE, 13.0, 4.5),
    mizzenSails,
    mainSails,
    foreSails,
    bowsprit,
  );
}

// ── Layer 3A: Longitudinal Hull Cavity Base (drawn behind interior decks) ──
function drawStarshipHullBase() {
  const hullPoly = [
    ...DECK_LINE,
    ...[...BOW_OUT].reverse().slice(1),
    ...[...KEEL_OUT].reverse().slice(1),
    ...[...STERN_OUT].reverse().slice(1),
  ];
  return shape(hullPoly, "cutaway", null, null);
}

// ── Layer 3B: Outer Armored Hull Strakes & Wooden Weather Deck (drawn over interior deck seams!) ──
function drawStarshipHullArmor() {
  const outerStrake = (pts, dx, dy, tint, hatch) =>
    shape([...pts, ...[...pts].reverse().map(([x, y]) => [x + dx, y + dy])], "metal", tint, hatch);

  const sternArmor = group(
    outerStrake(STERN_OUT, 18, 0, PAL.hullOuter, "cross"),
    outerStrake(STERN_OUT, 7, 0, PAL.hullMid, null),
    pen(STERN_OUT, 1.6, { press: [1, 1] }),
  );
  const bowArmor = group(
    outerStrake(BOW_OUT, -18, 0, PAL.hullOuter, "cross"),
    outerStrake(BOW_OUT, -7, 0, PAL.hullMid, null),
    pen(BOW_OUT, 1.6, { press: [1, 1] }),
  );
  const keelArmor = group(
    outerStrake(KEEL_OUT, 0, -18, PAL.hullOuter, "cross"),
    outerStrake(KEEL_OUT, 0, -7, PAL.hullMid, null),
    ...times(11, (i) => {
      const t = 0.08 + i * 0.084;
      const p = P.along(KEEL_OUT, t).at;
      return shape([[p[0] - 4, p[1] - 18], [p[0] + 4, p[1] - 18], [p[0] + 2, p[1] - 1], [p[0] - 2, p[1] - 1]], "metal", PAL.hullLit, null);
    }),
    pen(KEEL_OUT, 1.8, { press: [1, 1] }),
  );

  // Split the Weather Deck cleanly around the open central Common Airshaft companionway hatch (x = 670..744)
  const deckAft = smooth([[274, 424], [474, 426], [670, 426]], 14);
  const deckFwd = smooth([[744, 426], [980, 423], [1202, 416]], 14);
  const deckBand = (pts) => [
    shape([...pts.map(([x, y]) => [x, y + 7]), ...[...pts].reverse().map(([x, y]) => [x, y + 17])], "metal", PAL.bulkheadBand, "cross"),
    shape([...pts.map(([x, y]) => [x, y - 4]), ...[...pts].reverse().map(([x, y]) => [x, y + 7])], "masonry", PAL.oakMid, "horizontal"),
  ];
  const deckSeams = strokes(
    times(24, (i) => {
      const x = 290 + i * 38;
      if (x >= 666 && x <= 748) return null;
      const y = lerp(424, 417, (x - 274) / 928);
      return [[x, y - 4], [x, y + 6]];
    }).filter(Boolean),
    0.7,
    PAL.oakShade,
  );

  // Open framed companionway hatch coaming & propped steel hatch leaves directly over Common Airshaft
  const companionwayHatch = group(
    shape(box(664, 415, 7, 28), "metal", PAL.hullOuter, null),
    shape(box(743, 415, 7, 28), "metal", PAL.hullOuter, null),
    shape([[650, 418], [665, 408], [668, 412], [653, 422]], "metal", PAL.hullLit, null),
    shape([[746, 412], [749, 408], [764, 418], [761, 422]], "metal", PAL.hullLit, null),
    flat([[664, 415], [671, 415]], 1.2, PAL.mastDk),
    flat([[743, 415], [750, 415]], 1.2, PAL.mastDk),
  );

  const hatch = (x, y) =>
    group(
      shape(box(x - 16, y - 13, 32, 9), "metal", PAL.hullMid, null),
      shape(box(x - 13, y - 11, 26, 5), "metal", PAL.hullLit, null),
    );
  const deckRail = group(
    flat(deckAft.map(([x, y]) => [x, y - 14]), 1.1, PAL.hullRim),
    flat(deckFwd.map(([x, y]) => [x, y - 14]), 1.1, PAL.hullRim),
    strokes(
      times(26, (i) => {
        const x = 286 + i * 36;
        if (x >= 662 && x <= 752) return null;
        const y = lerp(424, 417, (x - 274) / 928);
        return [[x, y - 14], [x, y - 4]];
      }).filter(Boolean),
      0.8,
      PAL.hullRim,
    ),
  );

  const deckCables = strokes(
    [
      [[484, 421], [540, 424], [602, 421], [652, 424]],
      [[768, 421], [834, 424], [912, 420], [978, 422]],
      [[1032, 417], [1098, 420], [1162, 415]],
    ],
    1.7,
    PAL.mastDk,
  );

  return group(
    sternArmor,
    bowArmor,
    keelArmor,
    ...deckBand(deckAft),
    ...deckBand(deckFwd),
    deckSeams,
    deckRail,
    companionwayHatch,
    hatch(524, 424),
    hatch(556, 424),
    hatch(896, 423),
    hatch(1168, 416),
    deckCables,
  );
}

// ── Layer 4: Aft Corridors of Time & Departing Urth-Bound Tender ────────────
function drawAftCorridorsAndTender() {
  // 1. The Corridors of Time: engraved archival elliptical medallion opening off the stern portal
  const [mx, my, mrx, mry] = [140, 446, 108, 66];
  const outerRim = P.ellipse(mx, my, mrx, mry, 32);
  const innerRim = P.ellipse(mx, my, mrx - 5, mry - 4, 30);
  const ridgeClip = smooth(
    [[42, 456], [78, 424], [126, 414], [174, 400], [220, 408], [240, 426], [234, 466], [198, 496], [138, 508], [76, 496], [46, 474]],
    10,
    true,
  );
  const meadowFore = smooth(
    [[54, 478], [104, 456], [164, 438], [232, 430], [228, 466], [192, 494], [138, 506], [84, 496]],
    10,
    true,
  );
  const brook = smooth([[238, 422], [194, 434], [148, 452], [102, 474], [54, 488]], 10);
  const trees = [[84, 426], [96, 422], [156, 404], [168, 402], [180, 406]].map(([tx, ty]) =>
    shape([[tx, ty - 12], [tx + 3.0, ty - 3.5], [tx + 1.6, ty], [tx - 1.6, ty], [tx - 3.0, ty - 3.5]], "interior", PAL.leafDk, null),
  );

  const corridors = group(
    // Subtle connecting dashed bridge line to stern threshold portal
    line([[246, 446], [272, 446]], 1.0, "guide"),
    shape(outerRim, "cutaway", null, null),
    shape(innerRim, "glass", PAL.skyPortal, null),
    shape(ridgeClip, "interior", PAL.leafMd, null),
    ...trees,
    shape(meadowFore, "interior", PAL.leafLt, null),
    shape(ribbon(brook, 4.0, 10.5), "water", PAL.oceanLit, "wave"),
    pen(brook, 0.8, { press: [0.8, 0.8] }),
    // Crisp engraved medallion double frame
    pen([...outerRim, outerRim[0]], 1.3, { press: [1, 1], curved: false }),
    pen([...innerRim, innerRim[0]], 0.65, { press: [0.9, 0.9], curved: false }),
    line(P.ellipse(mx, my, mrx + 6, mry + 5, 32), 0.7, "guide"),
  );

  // 2. Engraved Curved Planetary Horizon of Urth (bottom-left corner, matching Blue & Green on solar-whorl)
  const urthRim = smooth([[16, 868], [92, 878], [164, 900], [228, 930], [274, 954]], 16);
  const urthHorizon = group(
    shape([...urthRim, [16, 954]], "water", PAL.oceanLit, "wave"),
    facet(smooth([[18, 888], [66, 892], [112, 908], [156, 920], [188, 938], [126, 936], [72, 918], [18, 908]], 12, true), PAL.cloudLit, false),
    facet(smooth([[42, 922], [98, 932], [152, 950], [66, 950]], 10, true), PAL.cloudLit, false),
    pen(urthRim, 1.35, { press: [1, 1] }),
    line(smooth([[16, 858], [96, 868], [172, 892], [242, 924], [286, 950]], 18), 0.75, "guide"),
  );

  // 3. Curved dashed orbital descent trajectory & drafted two-masted Urth-Bound Tender
  const wakeSpine = smooth([[264, 620], [246, 658], [218, 694], [182, 728], [148, 758]], 12);
  const wake = line(wakeSpine, 1.0, "guide");

  const tenderShip = place(
    group(
      flat([[-16, -4], [-20, -84]], 2.6, PAL.mastDk),
      flat([[18, -6], [22, -74]], 2.3, PAL.mastDk),
      mirrorSail(-18, -46, 54, 34, { belly: 7, tilt: -0.04, lit: 0.92 }),
      mirrorSail(20, -40, 44, 30, { belly: 6, tilt: -0.04, lit: 0.85 }),
      shape(smooth([[-54, -8], [54, -10], [66, -15], [48, 18], [-42, 20], [-56, 8]], 10, true), "metal", PAL.hullOuter, "cross"),
      shape(smooth([[-52, -8], [54, -10], [50, -3], [-50, -2]], 8, true), "masonry", PAL.oakMid, null),
      shape(box(-24, -2, 46, 19), "cutaway", PAL.cabinWash, null),
      shape(box(-19, 9, 17, 4.5), "interior", PAL.stoneLit, null),
      flat([[-50, -8], [-76, -23]], 1.9, PAL.mastDk),
    ),
    152,
    756,
    { turn: -24, scale: 1.04 },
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
  drawCelestialField,
  drawDiademPortal,
  drawMastsAndLightSails,
  drawStarshipHullBase,
  drawStarshipHullArmor,
  drawAftCorridorsAndTender,
};
