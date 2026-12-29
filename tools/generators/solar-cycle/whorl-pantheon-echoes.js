// Lower Register painting for `solar-whorl-pantheon`
// (*Mainframe's Nine Gods & Sacred Windows* · standard: 3 · painted triptych).
//
// Paints across a dark pelagic horizon (y = 704..960), with ALL descending echo arcs
// emerging cleanly BELOW the middle-register vessel captions (ZERO lines through words!):
//   1. Far Left  (x = 14..370): Quadrifons' low iron garden door in carved stone wall
//      with wind-blown brown leaves, verdigris keyhole, four-faced stone keystone,
//      SilkHorn beside the door, and dashed open Outsider arc
//   2. Mid-Left  (x = 375..720): Blue's sunset ocean, towering crimson-cowled Mother
//      with draped folds, foaming wave collar & golden-gift gleam, one-armed Seawrack,
//      and two tall ethereal cloaked midnight Neighbors + dashed open Scylla echo
//   3. Mid-Right (x = 725..1075): Ancestral Urth's Gyoll delta waves, Greater Scylla's
//      crested oceanic surge with three rising sea-women & faceted crimson ruby spark,
//      slender princess Cilinia beside her Necropolis lead crypt, flying Oreb descending
//      cleanly to Urth, and dashed twin-sister oceanic link to Blue's Mother
//   4. Far Right (x = 1080..1386): Gaon's open-air Echidna temple altar on Blue
//      (strictly without a Sacred Window), scarlet-stitched yellow Sacred Books banners,
//      sculpted garlanded stonebuck/sacred cow, coiled temple serpent & milk bowls,
//      and dashed colonial echo from Echidna / Marble
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const cast = require("./cast");
const { PALETTE, F, f, l, dot, singleHead } = require("./cast-head");
const { dashedPen, beadedPath } = require("./whorl-pantheon-window");

const { group, smooth, dice } = K;
const { pen, facet, soft, glow, strokes, circle, limb } = P;
const { INK, GOLD, GOLD_LIGHT, GOLD_DARK, SUN_PALE, CRIMSON, STEEL, MAINFRAME } = PALETTE;

const ECHO_AT = {
  quadrifons:    [164, 840],
  silkhorn:      [264, 888],
  godling:       [346, 834],
  neighbors:     [446, 870],
  mother:        [572, 848],
  seawrack:      [676, 888],
  greaterScylla: [814, 852],
  cilinia:       [940, 888],
  crypt:         [1002, 862],
  gaon:          [1242, 868],
};

// ── 1. Midnight Pelagic Horizon & Shorelines ────────────────────────────────
function drawLowerBackdrop() {
  const rnd = dice(421);
  const topY = 704, botY = 960;
  const wave = (y0, amp, seedOffset, tint) => {
    const pts = [];
    for (let x = 330; x <= 1130; x += 34) {
      pts.push([x, y0 + Math.sin((x + seedOffset) * 0.026) * amp]);
    }
    pts.push([1130, botY], [330, botY]);
    return facet(pts, tint, false);
  };
  const stars = [];
  for (let i = 0; i < 32; i++) {
    const sx = 350 + rnd() * 1010;
    const sy = 716 + rnd() * 68;
    if (sx > 1110 && sx < 1360 && sy > 718 && sy < 766) continue;
    if (sx > 480 && sx < 650 && sy > 720 && sy < 764) continue;
    stars.push(dot(sx, sy, rnd() < 0.3 ? 1.4 : 0.9, rnd() < 0.4 ? SUN_PALE : "#cfe2f2"));
  }
  return group(
    facet([[0, topY], [1400, topY], [1400, botY], [0, botY]], "#0d1a25", false),
    // Sunset crimson-amber gleam behind Blue's Mother (OBW Ch. 6)
    glow(smooth([[406, 822], [508, 770], [612, 768], [712, 818], [620, 838], [496, 838]], 12, true), "#cf5e44"),
    wave(816, 6, 0, "#153042"),
    wave(848, 7, 52, "#112836"),
    wave(882, 5, 110, "#0b1c26"),
    strokes([
      [[472, 834], [526, 832]], [[604, 838], [656, 836]],
      [[754, 836], [834, 834]], [[858, 868], [912, 866]],
      [[506, 872], [588, 870]], [[736, 874], [810, 872]],
    ], 1.1, "#5292a8"),
    // Far-left dark Viron palace masonry & darkday Endroad slope (gently sloping out into the sea!) + far-right Gaon rocky shore
    facet(smooth([[0, 796], [196, 792], [358, 806], [394, 858], [418, 916], [434, botY], [0, botY]], 12), "#1b212a", false),
    facet(smooth([[1076, 870], [1114, 814], [1260, 802], [1400, 806], [1400, botY], [1062, botY]], 12), "#1d2224", false),
    soft(smooth([[412, 898], [426, 858], [472, 862], [488, 898]], 8), "#1c2a34"),
    soft(smooth([[648, 898], [658, 876], [704, 878], [712, 898]], 8), "#1e323c"),
    stars,
  );
}

// ── 2. Scene 1 (Far Left): Quadrifons' Iron Door & SilkHorn ─────────────────
function drawQuadrifonsScene(own) {
  const [dx, dy] = ECHO_AT.quadrifons;
  const doorway = group(
    // Faceted cyclopean stone masonry framing the low iron garden door (RTW Ch. 10)
    soft([[dx - 66, dy + 48], [dx - 64, dy - 42], [dx + 60, dy - 42], [dx + 64, dy + 48]], "#2d3540"),
    facet([[dx - 64, dy - 42], [dx - 24, dy - 42], [dx - 24, dy - 16], [dx - 64, dy - 16]], "#38424f", false),
    facet([[dx + 22, dy - 16], [dx + 60, dy - 16], [dx + 62, dy + 14], [dx + 22, dy + 14]], "#262e38", false),
    strokes([
      [[dx - 64, dy - 16], [dx + 60, dy - 16]],
      [[dx - 64, dy + 14], [dx + 62, dy + 14]],
      [[dx - 24, dy - 42], [dx - 24, dy - 16]],
      [[dx + 22, dy - 42], [dx + 22, dy - 16]],
      [[dx - 44, dy - 16], [dx - 44, dy + 14]],
      [[dx + 42, dy + 14], [dx + 42, dy + 48]],
    ], 1.1, "#181e26"),
    // Stepped stone threshold with wind-blown brown leaves & empty green glass bottle (RTW Ch. 10 ¶286)
    facet([[dx - 48, dy + 44], [dx + 48, dy + 44], [dx + 52, dy + 50], [dx - 52, dy + 50]], "#424a54", false),
    F([[dx - 38, dy + 44], [dx - 36, dy + 35], [dx - 33, dy + 35], [dx - 31, dy + 44]], "#4e705a"),
    dot(dx + 32, dy + 44, 2.6, "#7a5436", 1.3),
    dot(dx + 38, dy + 46, 2.2, "#8e643e", 1.2),
    // Recessed riveted iron door
    soft([[dx - 24, dy + 44], [dx - 24, dy - 6], [dx - 16, dy - 18], [dx + 16, dy - 18], [dx + 24, dy - 6], [dx + 24, dy + 44]], "#171c23"),
    strokes([
      [[dx - 20, dy + 4], [dx + 20, dy + 4]],
      [[dx - 20, dy + 26], [dx + 20, dy + 26]],
    ], 1.3, "#3c4856"),
    // Verdigris-brass keyhole glint
    glow(circle(dx + 12, dy + 17, 9, 10), GOLD_LIGHT),
    dot(dx + 12, dy + 17, 2.3, "#6ea88c"),
    dot(dx + 12, dy + 17, 1.2, GOLD_LIGHT),
    // Carved Four-Faced Quadrifons Keystone crowning the lintel
    soft([[dx - 24, dy - 47], [dx + 24, dy - 47], [dx + 18, dy - 19], [dx - 18, dy - 19]], "#4e5864"),
    glow(circle(dx, dy - 33, 20, 12), "#e2cb8c"),
    strokes([[[dx, dy - 44], [dx, dy - 22]], [[dx - 13, dy - 33], [dx + 13, dy - 33]]], 1.9, GOLD_LIGHT),
    dot(dx - 9, dy - 33, 2.6, "#d4cab2"),
    dot(dx + 9, dy - 33, 2.6, "#d4cab2"),
    dot(dx, dy - 40.5, 2.6, "#d4cab2"),
    dot(dx, dy - 25.5, 2.6, "#d4cab2"),
  );

  const sh = cast.person("silkhorn", { state: "whorl", x: ECHO_AT.silkhorn[0], y: ECHO_AT.silkhorn[1], scale: 0.72, flip: true });

  // Dashed golden mystery arc continuing straight down the clear left margin channel (x = 50, ZERO floor-line crossing!) to a cornice grommet -> Quadrifons!
  const upperDash = smooth([[50, 532], [50, 620], [50, 700]], 8);
  const lowerDash = smooth([[50, 710], [58, 774], [108, 804]], 10);
  const openOutsiderArc = group(
    dashedPen(upperDash, 2.7, "#a67524", 8, 7),
    dot(50, 706, 4.6, "#2c3842"),
    dot(50, 706, 2.4, GOLD_LIGHT),
    dashedPen(lowerDash, 2.6, GOLD_LIGHT, 8, 7),
    facet([[98, 796], [112, 805], [96, 808]], GOLD_LIGHT, false),
  );

  // Darkday Clawed Godling of Great Pas rising behind Endroad (Return Ch. 6 & Ch. 8 — immense clawed giant wielding fading Mainframe power!)
  const [gx, gy] = ECHO_AT.godling;
  const godling = own("godling", group(
    glow(P.ellipse(gx, gy - 12, 44, 48, 15), "#3b766c"),
    // Sculpted colossal hunched obsidian-slate giant torso & broad armored mantle
    F([[gx - 22, gy + 54], [gx - 27, gy + 4], [gx - 31, gy - 20], [gx - 18, gy - 36], [gx + 18, gy - 36], [gx + 31, gy - 18], [gx + 26, gy + 6], [gx + 22, gy + 54]], "#161d26"),
    f([[gx - 20, gy + 50], [gx - 24, gy + 4], [gx - 26, gy - 18], [gx - 14, gy - 32], [gx + 2, gy - 32], [gx, gy + 50]], "#222e3c"),
    // Heavy hanging right giant arm & clawed hand
    F(limb([[gx + 24, gy - 24], [gx + 34, gy - 2], [gx + 32, gy + 24]], [8.4, 7.2, 5.8]), "#161d26"),
    strokes([[[gx + 30, gy + 26], [gx + 28, gy + 34]], [[gx + 34, gy + 26], [gx + 36, gy + 34]]], 1.5, "#8da4b0"),
    // Crowned hulking giant head with glowing Mainframe-emerald eyes (clear sky behind crown!)
    F([[gx - 11, gy - 33], [gx - 13, gy - 49], [gx - 6, gy - 58], [gx + 6, gy - 58], [gx + 13, gy - 49], [gx + 11, gy - 33]], "#1a2430"),
    F([[gx - 9, gy - 55], [gx - 7, gy - 64], [gx, gy - 58], [gx + 7, gy - 64], [gx + 9, gy - 55]], GOLD_DARK),
    dot(gx - 4, gy - 45, 1.8, MAINFRAME),
    dot(gx + 4, gy - 45, 1.8, MAINFRAME),
    // Faint emerald chest glyph echoing Mainframe's waning authority
    glow(circle(gx, gy - 12, 13, 10), MAINFRAME),
    strokes([[[gx, gy - 20], [gx, gy - 4]], [[gx - 7, gy - 12], [gx + 7, gy - 12]]], 1.5, "#8de0c4"),
    // Immense outstretched left arm & five splayed iron claws reaching toward SilkHorn
    F(limb([[gx - 22, gy - 22], [gx - 38, gy - 8], [gx - 42, gy + 6]], [9.0, 7.6, 6.2]), "#1c2632"),
    F([[gx - 48, gy + 2], [gx - 36, gy + 2], [gx - 34, gy + 14], [gx - 46, gy + 16]], "#263442"),
    strokes([
      [[gx - 48, gy + 6], [gx - 57, gy + 3]],
      [[gx - 48, gy + 10], [gx - 58, gy + 11]],
      [[gx - 46, gy + 14], [gx - 55, gy + 19]],
      [[gx - 41, gy + 15], [gx - 47, gy + 23]],
      [[gx - 36, gy + 14], [gx - 39, gy + 22]],
    ], 1.7, "#b6ccd6"),
  ));

  return group(own("quadrifons", group(doorway, sh, openOutsiderArc)), godling);
}

// ── 3. Scene 2 (Center-Left): Blue's Sunset Sea, The Mother, Seawrack & Neighbors
function drawMotherScene(own) {
  const [mx, my] = ECHO_AT.mother;
  const [nx, ny] = ECHO_AT.neighbors;

  // Two tall ethereal cloaked midnight Neighbors with luminous rims & serene elongated heads (IGJ Ch. 25)
  const neighbors = own("neighbors", group(
    glow(P.ellipse(nx, ny - 34, 34, 42, 13), "#6e9eb8"),
    // Taller left Neighbor
    F([[nx - 20, ny], [nx - 17, ny - 44], [nx - 11, ny - 58], [nx - 5, ny - 44], [nx - 3, ny]], "#1b3040"),
    f([[nx - 17, ny - 2], [nx - 14, ny - 44], [nx - 11, ny - 55], [nx - 10, ny - 2]], "#2d4c62"),
    F(P.ellipse(nx - 11, ny - 64, 4.4, 6.8, 10), "#5c88a0"),
    strokes([[[nx - 17, ny - 42], [nx - 11, ny - 58]], [[nx - 11, ny - 58], [nx - 5, ny - 42]]], 1.0, "#8cc4dc"),
    // Second Neighbor slightly foreground
    F([[nx + 2, ny + 2], [nx + 5, ny - 48], [nx + 12, ny - 64], [nx + 18, ny - 48], [nx + 20, ny + 2]], "#213a4c"),
    f([[nx + 5, ny], [nx + 8, ny - 48], [nx + 12, ny - 61], [nx + 13, ny]], "#385e76"),
    F(P.ellipse(nx + 12, ny - 71, 4.8, 7.2, 10), "#72a4bc"),
    strokes([[[nx + 5, ny - 46], [nx + 12, ny - 64]], [[nx + 12, ny - 64], [nx + 18, ny - 46]]], 1.0, "#9cd4ec"),
  ));

  // Colossal crimson-cowled Mother rising waist-high from Blue's sunset waves with sculpted folds & golden-gift gleam (OBW Ch. 6)
  const mother = own("mother", group(
    facet(smooth([[mx - 90, my + 48], [mx - 72, my + 12], [mx - 12, my + 2], [mx + 58, my + 14], [mx + 80, my + 48]], 10), "#0a1620", false),
    glow(circle(mx, my - 24, 56, 19), "#d84e46"),
    // Outer draped pulsing crimson cowl
    F(smooth([[mx - 38, my + 18], [mx - 32, my - 22], [mx - 20, my - 58], [mx, my - 74], [mx + 22, my - 56], [mx + 32, my - 20], [mx + 40, my + 18]], 10), "#882228"),
    // Mid & sunlit crimson drapery folds
    f(smooth([[mx - 25, my + 14], [mx - 18, my - 24], [mx - 8, my - 54], [mx + 5, my - 54], [mx + 15, my - 18], [mx + 22, my + 14]], 8), "#b63638"),
    f(smooth([[mx - 12, my + 12], [mx - 8, my - 20], [mx - 2, my - 46], [mx + 6, my - 20], [mx + 8, my + 12]], 8), "#cf4a44"),
    // Enigmatic shadowed face inside cowl
    F(P.ellipse(mx, my - 46, 9, 12.5, 10), "#201216"),
    dot(mx - 3, my - 47, 1.35, "#ffd4a4"),
    dot(mx + 3, my - 47, 1.35, "#ffd4a4"),
    // Subtle raised hand holding glowing gold ring/jewelry toward Seawrack
    glow(circle(mx + 25, my - 16, 10, 10), SUN_PALE),
    dot(mx + 25, my - 16, 2.8, GOLD_LIGHT),
    // Foaming dark teal wave collar lapping her waist
    facet(smooth([[mx - 58, my + 16], [mx - 26, my + 7], [mx, my + 16], [mx + 28, my + 8], [mx + 58, my + 18], [mx + 50, my + 28], [mx - 50, my + 28]], 8), "#225268", false),
    strokes([[[mx - 44, my + 15], [mx - 18, my + 12]], [[mx + 14, my + 13], [mx + 46, my + 16]]], 1.4, "#82c6d4"),
  ));

  const seawrack = own("mother", cast.person("seawrack", { x: ECHO_AT.seawrack[0], y: ECHO_AT.seawrack[1], scale: 0.72, flip: true }));

  // DASHED open sea-teal echo arc starting from carved brass grommet eyelet on the Viron cornice (y = 706, ZERO overlap on "Oreb"!) -> Blue's Mother!
  const scyllaToMother = own("mother", group(
    dot(860, 706, 4.6, "#2c3842"),
    dot(860, 706, 2.4, "#68c4c2"),
    dashedPen(smooth([[856, 708], [752, 742], [622, 762]], 10), 2.5, "#68c4c2", 9, 7),
    facet([[632, 755], [616, 764], [634, 767]], "#68c4c2", false),
  ));

  return group(neighbors, mother, seawrack, scyllaToMother);
}

// ── 4. Scene 3 (Center-Right): Urth's Greater Scylla, Cilinia & Oreb's Flight
function drawCiliniaPrincess(x, y, scale = 0.72) {
  const k = {
    s: 0.90, woman: true, skin: PALETTE.SKIN_PALE, hair: "#1a141c", hairLight: "#4c3e52",
    style: "long", face: "sharp", eye: "#16121c", brow: "hard", mouth: "grim", lips: "#9c323c",
  };
  const part = group(
    F([[-11, -72], [11, -72], [18, -2], [-18, -2]], "#2a3548"),
    f([[-11, -72], [-2, -72], [-7, -2], [-18, -2]], "#1a2230"),
    pen([[-12, -52], [12, -52]], 2.0, { tint: STEEL, press: [1, 1], curved: false }),
    F(limb([[-10, -68], [-16, -52], [-12, -40]], [4.6, 3.8, 3.0]), "#1a2230"),
    F(limb([[10, -68], [16, -54], [20, -44]], [4.6, 3.8, 3.0]), "#2a3548"),
    dot(20, -44, 2.6, PALETTE.SKIN_PALE[0]),
    K.place(singleHead(k, true), 0, -74, { scale: 1.02 }),
  );
  return cast.crisp(K.place(part, x, y, { scale: scale * k.s, flip: true }), 8);
}

function drawCiliniaScene(own) {
  const [gx, gy] = ECHO_AT.greaterScylla;
  const [cx, cy] = ECHO_AT.crypt;

  // Urth's Greater Scylla: sweeping cresting sea surge, three rising sea-women & faceted crimson ruby spark (RTW Ch. 17)
  const greaterScylla = group(
    glow(P.ellipse(gx, gy - 12, 56, 44, 15), "#327e8c"),
    F(smooth([[gx - 62, gy + 24], [gx - 48, gy - 14], [gx - 18, gy - 46], [gx + 10, gy - 42], [gx + 44, gy - 14], [gx + 60, gy + 24]], 10), "#174654"),
    f(smooth([[gx - 40, gy + 18], [gx - 18, gy - 28], [gx + 10, gy - 32], [gx + 34, gy + 18]], 8), "#2a6e7c"),
    // Curling organic sea-foam crests
    strokes([
      [[gx - 46, gy - 10], [gx - 22, gy - 38]],
      [[gx - 12, gy - 42], [gx + 14, gy - 38]],
      [[gx + 22, gy - 30], [gx + 44, gy - 12]],
    ], 1.4, "#88ccd4"),
    // Three pale rising sea-women buoyed on the deep surge
    F([[gx - 24, gy + 8], [gx - 20, gy - 16], [gx - 15, gy - 22], [gx - 10, gy - 14], [gx - 8, gy + 8]], "#94c4ca"),
    dot(gx - 16, gy - 26, 3.6, "#bce0e4"),
    F([[gx - 8, gy + 4], [gx - 4, gy - 26], [gx + 2, gy - 34], [gx + 8, gy - 24], [gx + 10, gy + 4]], "#b2dce0"),
    dot(gx + 1, gy - 38, 4.2, "#d8f2f4"),
    F([[gx + 18, gy + 8], [gx + 22, gy - 14], [gx + 27, gy - 20], [gx + 32, gy - 12], [gx + 34, gy + 8]], "#88bac0"),
    dot(gx + 26, gy - 24, 3.5, "#b4dade"),
    // Gleaming faceted scarlet ruby granted from deep waves
    glow(circle(gx + 8, gy - 8, 13, 10), "#ff6b6b"),
    facet([[gx + 8, gy - 15], [gx + 13.5, gy - 8], [gx + 8, gy - 1], [gx + 2.5, gy - 8]], "#e62c38", false),
    facet([[gx + 8, gy - 13], [gx + 11, gy - 8], [gx + 8, gy - 6], [gx + 5, gy - 8]], "#ff9e9e", false),
  );

  // Necropolis stone crypt & Cilinia's small lead casket (RTW Ch. 19)
  const crypt = group(
    soft([[cx - 32, cy + 28], [cx - 32, cy - 26], [cx, cy - 42], [cx + 32, cy - 26], [cx + 32, cy + 28]], "#343b44"),
    facet([[cx - 32, cy - 26], [cx, cy - 42], [cx, cy - 26]], "#454e5a", false),
    facet([[cx - 18, cy + 28], [cx - 18, cy - 12], [cx, cy - 22], [cx + 18, cy - 12], [cx + 18, cy + 28]], "#181c22", false),
    soft([[cx - 13, cy + 16], [cx + 13, cy + 16], [cx + 11, cy + 25], [cx - 11, cy + 25]], "#7d8996"),
    strokes([[[cx - 32, cy - 26], [cx, cy - 42]], [[cx, cy - 42], [cx + 32, cy - 26]]], 1.4, "#727e8c"),
  );

  const cilinia = drawCiliniaPrincess(ECHO_AT.cilinia[0], ECHO_AT.cilinia[1], 0.72);

  // NON-POSSESSION beaded flight-and-return path + open V-chevron curving via flying Oreb directly into Cilinia's Necropolis crypt/casket (Return Ch. 19)!
  const orebDescent = group(
    dot(900, 706, 4.6, "#2c3842"),
    dot(900, 706, 2.4, "#56c4c6"),
    beadedPath(
      smooth([[900, 710], [924, 750], [968, 808], [998, 862]], 10),
      "#56c4c6", "#d8fafa", { step: 8.5, r: 2.0, chevron: true },
    ),
    cast.oreb({ pose: "fly", x: 924, y: 748, scale: 0.94 }),
  );

  // DASHED oceanic twin-sister link beneath the waves connecting Blue's Mother <-> Urth's Greater Scylla
  const sisterLink = dashedPen(
    smooth([[ECHO_AT.mother[0] + 54, 868], [696, 878], [ECHO_AT.greaterScylla[0] - 58, 868]], 10),
    2.2, "#76c2be", 8, 6,
  );

  return own("cilinia", group(greaterScylla, crypt, cilinia, orebDescent, sisterLink));
}

// ── 5. Scene 4 (Far Right): Gaon's Open-Air Echidna Rites (NO Sacred Window!)
function drawGaonScene(own) {
  const [ax, ay] = ECHO_AT.gaon;

  const altar = group(
    // Warm firelight pool across the open-air temple stones
    glow(P.ellipse(ax, ay - 6, 76, 44, 17), "#d98d3c"),
    soft([[ax - 46, ay + 24], [ax + 46, ay + 24], [ax + 42, ay + 12], [ax - 42, ay + 12]], "#4d453a"),
    soft([[ax - 33, ay + 12], [ax + 33, ay + 12], [ax + 29, ay - 6], [ax - 29, ay - 6]], "#685d4e"),
    facet([[ax - 35, ay - 12], [ax + 35, ay - 12], [ax + 32, ay - 5], [ax - 32, ay - 5]], "#94856e", false),
    strokes([[[ax - 12, ay - 6], [ax - 12, ay + 12]], [[ax + 12, ay - 6], [ax + 12, ay + 12]]], 0.9, "#3a332a"),
    // Flame atop open-air altar
    glow(circle(ax, ay - 24, 24, 13), "#f4bc5e"),
    F([[ax - 11, ay - 12], [ax - 6, ay - 29], [ax, ay - 40], [ax + 7, ay - 27], [ax + 12, ay - 12]], "#d95b2b"),
    f([[ax - 5, ay - 12], [ax, ay - 29], [ax + 5, ay - 12]], SUN_PALE),
    // Coiled temple serpent & milk-and-wine bowls on altar steps (OBW Ch. 5/9)
    F(limb([[ax + 18, ay + 20], [ax + 28, ay + 15], [ax + 37, ay + 20], [ax + 46, ay + 15]], [3.0, 2.8, 2.4, 1.4]), "#b8cfa8"),
    F([[ax - 30, ay + 18], [ax - 16, ay + 18], [ax - 18, ay + 24], [ax - 28, ay + 24]], "#dfd0aa"),
    f([[ax - 28, ay + 18], [ax - 18, ay + 18], [ax - 19, ay + 20], [ax - 27, ay + 20]], "#f8f4e8"),
  );

  // Tall yellow Sacred Books banners stitched in scarlet flanking the altar
  const banner = (bx, by, dir) => group(
    pen([[bx, by + 26], [bx, by - 58]], 2.4, { tint: "#846642", press: [1, 1], curved: false }),
    dot(bx, by - 59, 2.4, GOLD),
    F([[bx, by - 56], [bx + dir * 32, by - 50], [bx + dir * 28, by - 22], [bx, by - 26]], "#e8c04e"),
    strokes([
      [[bx + dir * 5, by - 46], [bx + dir * 24, by - 42]],
      [[bx + dir * 5, by - 38], [bx + dir * 22, by - 34]],
      [[bx + dir * 5, by - 31], [bx + dir * 20, by - 28]],
    ], 1.5, CRIMSON),
  );

  // Sculpted garlanded horned stonebuck / sacred cow beside Gaon's altar (OBW Ch. 2 & 9)
  const bx = ax - 80, by = ay + 20;
  const stonebuck = group(
    F([[bx - 24, by - 16], [bx - 18, by - 32], [bx + 10, by - 32], [bx + 20, by - 20], [bx + 15, by - 8], [bx - 18, by - 8]], "#564538"),
    f([[bx - 18, by - 31], [bx + 8, by - 31], [bx + 14, by - 22], [bx - 14, by - 22]], "#6e5a4a"),
    F([[bx + 14, by - 29], [bx + 25, by - 35], [bx + 30, by - 26], [bx + 21, by - 20]], "#564538"),
    dot(bx + 23, by - 29, 1.1, SUN_PALE),
    strokes([
      [[bx + 20, by - 34], [bx + 28, by - 44]],
      [[bx + 17, by - 33], [bx + 19, by - 44]],
      [[bx - 16, by - 10], [bx - 18, by + 4]],
      [[bx - 10, by - 10], [bx - 10, by + 4]],
      [[bx + 8, by - 10], [bx + 8, by + 4]],
      [[bx + 14, by - 10], [bx + 16, by + 4]],
    ], 2.2, "#382a20"),
    pen([[bx + 10, by - 29], [bx + 14, by - 18]], 3.4, { tint: GOLD, press: [1, 1], curved: false }),
    pen([[bx + 12, by - 28], [bx + 16, by - 17]], 1.6, { tint: CRIMSON, press: [1, 1], curved: false }),
  );

  // DASHED emerald-copper colonial echo starting from carved brass grommet eyelet on cornice (y = 706, ZERO overlap on "Ridden by Echidna"!)
  const echidnaToGaon = group(
    dot(1078, 706, 4.6, "#2c3842"),
    dot(1078, 706, 2.4, "#5eb88e"),
    dashedPen(smooth([[1078, 708], [1138, 748], [1192, 796]], 10), 2.5, "#5eb88e", 9, 7),
    facet([[1180, 794], [1198, 800], [1190, 785]], "#5eb88e", false),
  );

  return own("gaon", group(
    altar,
    banner(ax - 54, ay, -1),
    banner(ax + 54, ay, 1),
    stonebuck,
    echidnaToGaon,
  ));
}

function drawLowerRegister(own) {
  return group(
    drawLowerBackdrop(),
    drawQuadrifonsScene(own),
    drawMotherScene(own),
    drawCiliniaScene(own),
    drawGaonScene(own),
  );
}

module.exports = {
  ECHO_AT,
  drawLowerRegister,
};
