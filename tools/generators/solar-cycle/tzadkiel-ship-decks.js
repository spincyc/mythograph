// Longitudinal cutaway architectural decks & chambers aboard Tzadkiel's Starship.
// Soft architectural lamplight (no hard spotlight triangles in Ink mode!), wainscot paneling,
// clerestory arches, olive speaking-lock doors, misty Common Airshaft, surreal Vivarium
// biomes, mechanical Hiding Cranny, and jaundiced-lit Odds-and-Ends Cargo Bay.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const S = require("../../kit/scene");
const { PAL, L, mix, flat, softPool } = require("./tzadkiel-ship-shell");
const { group, times, dice, smooth, box, arc, opening, line } = K;
const { facet, glow, pen, strokes } = P;

const rect = (x, y, w, h, tint) => facet(box(x, y, w, h), tint, false);

// Vertical timber/metal bulkhead paneling + warm wooden baseboard wainscoting
function paneling(x, y, w, h, step, tint, wainscotTint) {
  const n = Math.floor(w / step);
  return group(
    strokes(
      times(n, (i) => [[x + (i + 0.5) * step, y + 4], [x + (i + 0.5) * step, y + h - 4]]),
      0.75,
      tint,
    ),
    wainscotTint && rect(x, y + h - 26, w, 24, wainscotTint),
    wainscotTint && flat([[x, y + h - 26], [x + w, y + h - 26]], 1.0, mix(wainscotTint, "#e8d2a8", 0.3)),
  );
}

// Delicate hanging shipboard brass lantern with soft warm upper ambient halo (reads beautifully in parchment, relief & ink!)
function cabinLantern(x, y, r, tint = PAL.cabinGlow, seed = 13) {
  return group(
    softPool(x, y + 18, r, r * 0.72, tint, 2, seed),
    flat([[x, y], [x, y + 11]], 1.2, PAL.hullRim),
    facet(box(x - 3.6, y + 10, 7.2, 7.5), "#2c241c", false),
    facet(box(x - 2.2, y + 11.5, 4.4, 4.6), PAL.sunCore, false),
  );
}

function oliveDoor(x, y, w = 15, h = 42) {
  return group(
    rect(x, y - h, w, h, PAL.oliveDark),
    rect(x + 2, y - h + 2, w - 4, h - 3, PAL.oliveDoor),
    flat([[x + w * 0.5, y - h + 3], [x + w * 0.5, y - 2]], 0.7, PAL.oliveDark),
    facet(P.circle(x + w - 4.2, y - h * 0.48, 1.8, 7), PAL.tarnGold, false),
  );
}

function bunkPair(x, y, w = 31, clothA = "#6d7d8c", clothB = "#8c6d5c") {
  return group(
    flat([[x, y - 34], [x, y]], 2.0, "#3b4250"),
    flat([[x + w, y - 34], [x + w, y]], 2.0, "#3b4250"),
    rect(x, y - 24, w, 3.0, "#4c5464"),
    rect(x, y - 8, w, 3.0, "#4c5464"),
    facet([[x + 2, y - 24], [x + w - 2, y - 24], [x + w - 4, y - 29], [x + 4, y - 29]], clothA, false),
    facet([[x + 2, y - 8], [x + w - 2, y - 8], [x + w - 4, y - 13], [x + 4, y - 13]], clothB, false),
    facet(box(x + 3, y - 31, 7, 3), "#e8dfc8", false),
    facet(box(x + 3, y - 15, 7, 3), "#e8dfc8", false),
  );
}

function crate(x, y, w, h, tint = "#6e4e2a") {
  return group(
    rect(x, y - h, w, h, tint),
    flat([[x, y - h], [x + w, y]], 0.9, mix(tint, "#181008", 0.5)),
    flat([[x + w, y - h], [x, y]], 0.9, mix(tint, "#181008", 0.5)),
    flat([[x, y - h], [x + w, y - h], [x + w, y], [x, y], [x, y - h]], 1.0, mix(tint, "#ffe6b4", 0.28)),
  );
}

function barrel(x, y, w, h, tint = "#5e4228") {
  return group(
    facet(
      [[x - w * 0.42, y], [x - w * 0.5, y - h * 0.5], [x - w * 0.42, y - h], [x + w * 0.42, y - h], [x + w * 0.5, y - h * 0.5], [x + w * 0.42, y]],
      tint,
      false,
    ),
    strokes([[[x - w * 0.46, y - h * 0.24], [x + w * 0.46, y - h * 0.24]], [[x - w * 0.46, y - h * 0.76], [x + w * 0.46, y - h * 0.76]]], 1.4, "#241910"),
  );
}

// ── Tier 1: Upper Angelic & Officer Chambers (y = 442 .. 564) ───────────────
function drawUpperTier() {
  const y0 = L.t1Top;
  const y1 = L.t1Bot;
  const h = y1 - y0;

  // 1. TZADKIEL'S STARSHIP QUARTERS (x = 282 .. 508): soaring marmoreal arches, silver-gold-beryl vault
  const tzadkielQuarters = group(
    rect(282, y0, 226, h, "#2a2834"),
    // Triple tall marmoreal pointed arches (Ch. 24 ¶7)
    ...[294, 365, 436].map((ax) =>
      group(
        facet(opening(ax, y0 + 16, 60, h - 18, "pointed"), mix(PAL.marbleShade, "#3a3846", 0.34), false),
        facet(opening(ax + 6, y0 + 22, 48, h - 24, "pointed"), mix(PAL.marbleMid, PAL.berylGlow, 0.22), false),
        rect(ax - 3, y0 + 16, 5.5, h - 18, PAL.marbleLit),
        rect(ax + 58, y0 + 16, 5.5, h - 18, PAL.marbleLit),
      ),
    ),
    // Dark vaulted cornice band across top so "Tzadkiel's Quarters" reads crisply without touching Tzadkiel's head!
    rect(282, y0, 226, 20, "#242230"),
    flat([[282, y0 + 20], [508, y0 + 20]], 1.2, PAL.tarnGold),
    S.shaft([334, y0 + 22], [386, y0 + 22], [22, h - 26], PAL.berylGlow, 0.38),
    S.shaft([388, y0 + 22], [434, y0 + 22], [-16, h - 26], PAL.sunInner, 0.38),
    // Self-opening bronze-gold double doors on right bulkhead
    rect(492, y1 - 62, 14, 62, PAL.tarnGold),
    flat([[499, y1 - 62], [499, y1]], 1.2, "#4c3818"),
    rect(282, y1 - 5, 226, 5, PAL.marbleMid),
    flat([[282, y1 - 5], [508, y1 - 5]], 1.1, PAL.marbleLit),
  );

  // 2. CHAMBER OF TEARS (x = 514 .. 692): shadow-arched hall, sculpted weeping masks & rimmed basins
  const maskBasin = (mx) =>
    group(
      facet(P.ellipse(mx, y0 + 44, 10.5, 13.5, 12), PAL.tearsMask, false),
      facet(P.ellipse(mx - 3.6, y0 + 42, 2.0, 1.3, 7), PAL.tearsShade, false),
      facet(P.ellipse(mx + 3.6, y0 + 42, 2.0, 1.3, 7), PAL.tearsShade, false),
      flat([[mx - 3, y0 + 49], [mx + 3, y0 + 49]], 0.9, "#6a6470"),
      strokes([[[mx - 3.6, y0 + 45], [mx - 3.6, y1 - 34]], [[mx + 3.6, y0 + 45], [mx + 3.6, y1 - 34]]], 0.85, "#a6cde2"),
      facet([[mx - 13, y1 - 32], [mx + 13, y1 - 32], [mx + 9, y1 - 21], [mx - 9, y1 - 21]], "#767280", false),
      rect(mx - 11, y1 - 33, 22, 2.2, "#92c4de"),
      rect(mx - 3.5, y1 - 21, 7, 21, "#54505e"),
      rect(mx + 7, y1 - 37, 3.4, 4.2, PAL.tarnGold),
    );
  const chamberOfTears = group(
    rect(514, y0, 178, h, PAL.tearsShade),
    ...[520, 575, 630].map((ax) => facet(opening(ax, y0 + 18, 54, h - 18, "vault"), PAL.tearsWall, false)),
    softPool(604, y1 - 30, 58, 30, "#5c4a72", 2, 51),
    // Paired outer airlock hatches above the Chamber of Tears (Ch. 26 ¶60–67)
    rect(520, y0, 52, 16, PAL.hullOuter),
    rect(523, y0 + 2, 22, 11, PAL.hullLit),
    rect(547, y0 + 2, 22, 11, PAL.hullLit),
    flat([[546, y0 + 1], [546, y0 + 14]], 1.4, PAL.hullAbyss),
    flat([[520, y0 + 16], [572, y0 + 16]], 1.2, PAL.hullRim),
    maskBasin(546),
    maskBasin(604),
    maskBasin(660),
    rect(562, y1 - 17, 84, 8, "#724c60"),
    rect(566, y1 - 9, 76, 9, "#422d38"),
    rect(514, y1 - 4, 178, 4, "#4b4456"),
  );

  // 3. THE HIERODULES' STATEROOM (x = 698 .. 876): freezing aquamarine/viridian fluid light, crooked mottled slabs & streamers (clear below title!)
  const hierodulesRoom = group(
    rect(698, y0, 178, h, PAL.hieroDeep),
    facet([[698, y0], [876, y0], [876, y0 + 58], [698, y0 + 70]], "#19444a", false),
    S.shaft([732, y0 + 24], [842, y0 + 24], [-10, h - 26], PAL.hieroLit, 0.28),
    facet([[704, y1], [716, y1 - 54], [734, y1 - 50], [724, y1]], PAL.ivorySlab, false),
    facet([[704, y1], [710, y1 - 53], [716, y1 - 54], [712, y1]], PAL.tarnGold, false),
    facet([[838, y1], [850, y1 - 60], [872, y1 - 56], [864, y1]], PAL.ivorySlab, false),
    facet([[852, y1], [860, y1 - 58], [872, y1 - 56], [864, y1]], PAL.tarnGold, false),
    facet([[756, y1], [764, y1 - 15], [798, y1 - 13], [804, y1]], "#b8b094", false),
    // Weightless tattered streamers starting below the room heading so zero letters touch them!
    ...times(6, (i) => {
      const sx = 716 + i * 28;
      const len = 24 + (i % 3) * 10;
      return pen([[sx, y0 + 36], [sx + (i % 2 ? 6 : -5), y0 + 36 + len * 0.5], [sx + (i % 2 ? -3 : 4), y0 + 36 + len]], 1.9, {
        tint: i % 2 ? PAL.tarnGold : "#88d4cc",
        press: [1, 0.3],
      });
    }),
    rect(698, y1 - 4, 178, 4, "#2a565a"),
  );

  // 4. SEVERIAN'S NEW STATEROOM (x = 882 .. 1018): rich mahogany wainscoting, warm lantern halo, dawn meadow wall-picture & balneary mirror
  const newStateroom = group(
    rect(882, y0, 136, h, "#5a3c24"),
    paneling(884, y0, 132, h, 16, "#442c18", "#3a2414"),
    cabinLantern(950, y0 + 24, 42, PAL.cabinGlow, 19),
    // Sunlit dawn-meadow picture above the stepped settee (Ch. 24 ¶44)
    rect(894, y0 + 38, 62, 40, PAL.tarnGold),
    rect(897, y0 + 41, 56, 18, "#7aa8cc"),
    facet([[897, y0 + 59], [920, y0 + 53], [953, y0 + 57], [953, y0 + 75], [897, y0 + 75]], PAL.meadowLit, false),
    rect(892, y1 - 24, 66, 11, "#7c463c"),
    rect(892, y1 - 13, 66, 13, "#542e28"),
    // Polished balneary mirror (Ch. 25 ¶10)
    rect(976, y0 + 38, 26, 42, PAL.tarnGold),
    rect(979, y0 + 41, 20, 36, "#a8c6d4"),
    flat([[982, y0 + 46], [995, y0 + 58]], 1.4, "#eef8fc"),
    rect(882, y1 - 4, 136, 4, PAL.oakShade),
  );

  // 5. SEVERIAN'S FIRST STATEROOM & DARK GANGWAY (x = 1024 .. 1192)
  const oldStateroom = group(
    rect(1024, y0, 100, h, "#52351c"),
    paneling(1026, y0, 96, h, 16, "#3c2512", "#342010"),
    cabinLantern(1074, y0 + 38, 32, PAL.cabinGlow, 23),
    // Writing desk, parchment, candle & welded lead coffer
    rect(1042, y1 - 26, 48, 5, "#744926"),
    rect(1045, y1 - 21, 5, 21, "#3b2210"),
    rect(1082, y1 - 21, 5, 21, "#3b2210"),
    rect(1054, y1 - 36, 18, 10, "#868e9c"),
    flat([[1054, y1 - 31], [1072, y1 - 31]], 1.2, "#3c424c"),
    rect(1076, y1 - 34, 2.6, 8, "#fbf2d8"),
    facet(P.flame(1077.3, y1 - 34, 4, 8), "#ffbe3b", false),
    // Dark gangway outside stateroom
    rect(1126, y0, 66, h, "#131822"),
    paneling(1128, y0, 62, h, 14, "#0d111a"),
    oliveDoor(1130, y1, 14, 44),
    facet(P.circle(1168, y1 - 32, 2.4, 8), "#e85432", false),
    rect(1024, y1 - 4, 168, 4, PAL.oakShade),
  );

  // Structural bulkheads + dedicated 28u dark floor-beam band A (y = 564 .. 592)
  const dividers = [
    rect(508, y0, 6, h, PAL.bulkhead),
    rect(692, y0, 6, h, PAL.bulkhead),
    rect(876, y0, 6, h, PAL.bulkhead),
    rect(1018, y0, 6, h, PAL.bulkhead),
    rect(1122, y0, 4, h, PAL.bulkhead),
    rect(264, y1, 944, L.t2Top - y1, PAL.bulkheadBand),
    flat([[264, y1], [1208, y1]], 1.5, PAL.bulkheadEdge),
    flat([[264, L.t2Top], [1208, L.t2Top]], 1.3, PAL.bulkheadEdge),
  ];

  return group(tzadkielQuarters, chamberOfTears, hierodulesRoom, newStateroom, oldStateroom, dividers);
}

// ── Vertical Spine: Common Airshaft (x = 666 .. 748, y = 592 .. 868) ────────
function drawCommonAirshaft() {
  const x0 = L.shaftL;
  const x1 = L.shaftR;
  const w = x1 - x0;
  const y0 = L.t2Top;
  const y1 = L.t3Bot;

  const mistBands = [
    smooth([[x0 + 4, 668], [x0 + 28, 654], [x0 + 56, 670], [x1 - 4, 660], [x1 - 4, 694], [x0 + 4, 698]], 10, true),
    smooth([[x0 + 4, 742], [x0 + 36, 728], [x0 + 62, 748], [x1 - 4, 738], [x1 - 4, 774], [x0 + 4, 778]], 10, true),
    smooth([[x0 + 4, 814], [x0 + 30, 800], [x0 + 58, 820], [x1 - 4, 808], [x1 - 4, 850], [x0 + 4, 854]], 10, true),
  ];

  const walkways = [652, 706, 780, 844].map((wy) =>
    group(
      rect(x0, wy, 20, 4, PAL.hullLit),
      rect(x1 - 20, wy, 20, 4, PAL.hullLit),
      strokes([[[x0 + 2, wy - 10], [x0 + 20, wy - 10]], [[x1 - 20, wy - 10], [x1 - 2, wy - 10]]], 1.0, PAL.hullRim),
    ),
  );
  const stairs = group(
    line([[x0 + 18, 600], [x1 - 18, 652], [x0 + 18, 706], [x1 - 18, 780], [x0 + 18, 844]], 1.4, "stair"),
  );

  return group(
    rect(x0, y0, w, y1 - y0, PAL.shaftDeep),
    rect(x0 + 12, y0, w - 24, y1 - y0, PAL.shaftMid),
    ...mistBands.map((pts) => glow(pts, PAL.shaftMist)),
    walkways,
    stairs,
    rect(x0 - 4, y0, 4, y1 - y0, PAL.bulkhead),
    rect(x1, y0, 4, y1 - y0, PAL.bulkhead),
  );
}

// ── Tier 2: Infirmary, Galley, Crew's Quarters, Narrow Room & Workshop ──────
function drawMiddleTier() {
  const y0 = L.t2Top;
  const y1 = L.t2Bot;
  const h = y1 - y0;

  // 1. STARSHIP INFIRMARY (x = 278 .. 376): tiled bay, cool lamp halo, medical cot & ointment cabinet
  const infirmary = group(
    rect(278, y0, 98, h, "#293f46"),
    paneling(280, y0, 94, h, 14, "#1e3036", "#1d2c32"),
    cabinLantern(326, y0 + 38, 30, "#9ed0dc", 29),
    rect(290, y1 - 18, 44, 7, PAL.infirmLit),
    rect(292, y1 - 22, 10, 4, "#eef6f8"),
    rect(292, y1 - 11, 4, 11, PAL.hullLit),
    rect(328, y1 - 11, 4, 11, PAL.hullLit),
    rect(346, y1 - 44, 20, 44, "#486068"),
    rect(349, y1 - 38, 14, 6, PAL.infirmLit),
    rect(349, y1 - 26, 14, 6, PAL.tarnGold),
  );

  // 2. STARSHIP GALLEY (x = 380 .. 478): warm timber mess hall, hearth stove, hanging copper pots & table
  const galley = group(
    rect(380, y0, 98, h, "#4c3520"),
    paneling(382, y0, 94, h, 14, "#382516", "#301f12"),
    cabinLantern(434, y0 + 38, 32, PAL.cabinGlow, 31),
    rect(388, y1 - 34, 24, 34, "#363034"),
    facet(P.flame(400, y1 - 14, 7, 10), "#f09032", false),
    rect(392, y1 - 41, 16, 7, "#524a46"),
    flat([[418, y0 + 42], [462, y0 + 42]], 1.4, PAL.hullLit),
    strokes([[[424, y0 + 42], [424, y0 + 50]], [[438, y0 + 42], [438, y0 + 49]], [[452, y0 + 42], [452, y0 + 52]]], 1.2, PAL.hullRim),
    facet(P.circle(424, y0 + 54, 4, 9), "#b67e46", false),
    facet(P.circle(438, y0 + 53, 3.4, 9), "#c48d52", false),
    facet(P.circle(452, y0 + 56, 4.4, 9), "#a26e3c", false),
    rect(422, y1 - 21, 46, 5, PAL.oakMid),
    rect(428, y1 - 16, 4, 16, PAL.oakShade),
    rect(460, y1 - 16, 4, 16, PAL.oakShade),
  );

  // 3. CREW'S QUARTERS WARREN (x = 482 .. 662): Gunnie's, Severian's & Idas's olive-doored cabins
  const crewsQuarters = group(
    rect(482, y0, 180, h, "#3a2e22"),
    paneling(484, y0, 176, h, 15, "#2a2018", "#261d16"),
    cabinLantern(512, y0 + 18, 28, "#d4a45a", 37),
    cabinLantern(572, y0 + 18, 30, PAL.cabinGlow, 41),
    cabinLantern(632, y0 + 18, 28, "#a6b8c4", 43),
    oliveDoor(486, y1, 14, 42),
    bunkPair(504, y1, 30, "#5c6c7c", "#7c6a58"),
    oliveDoor(545, y1, 14, 42),
    bunkPair(564, y1, 32, "#8a7a64", "#686258"),
    rect(546, y0 + 36, 15, 26, "#4c3824"),
    oliveDoor(642, y1, 14, 42),
    bunkPair(608, y1, 28, "#52666e", "#6e625a"),
    rect(540, y0, 3, h, PAL.bulkhead),
    rect(602, y0, 3, h, PAL.bulkhead),
  );

  // 4. NARROW ROOM OF SEVERIAN'S SEMBLANCE (x = 752 .. 932): violet-fire arches & looping mirror frames
  const narrowRoom = group(
    rect(752, y0, 180, h, "#201430"),
    paneling(754, y0, 176, h, 18, "#160d22"),
    softPool(842, y0 + 58, 74, 48, PAL.violetMid, 2, 57),
    ...[768, 816, 864].map((px) =>
      group(
        rect(px, y0 + 22, 36, h - 28, "#2c1b40"),
        flat([[px, y0 + 22], [px + 36, y0 + 22], [px + 36, y1 - 6], [px, y1 - 6], [px, y0 + 22]], 1.0, PAL.violetFire),
      ),
    ),
    rect(752, y1 - 4, 180, 4, "#3b2c4e"),
  );

  // 5. FORWARD STARSHIP WORKSHOP (x = 938 .. 1106): industrial bulkheads, mounted shipwright tool board & workbenches
  const workshop = group(
    rect(938, y0, 168, h, "#272e3a"),
    paneling(940, y0, 164, h, 16, "#1b202a", "#1a1f28"),
    cabinLantern(982, y0 + 14, 28, "#d4c89e", 47),
    cabinLantern(1058, y0 + 14, 28, "#d4c89e", 53),
    // Dark riveted wall tool board holding distinct shipwright tools (wrenches, hammer, saw, calipers, gear-wheel & copper coil)
    rect(952, y0 + 39, 134, 23, "#181d26"),
    flat([[952, y0 + 39], [1086, y0 + 39], [1086, y0 + 62], [952, y0 + 62], [952, y0 + 39]], 1.0, PAL.hullLit),
    // Heavy spanner wrench
    flat([[962, y0 + 45], [974, y0 + 56]], 2.6, "#8a98ae"),
    facet(P.circle(962, y0 + 45, 3.6, 8), "#8a98ae", false),
    facet(P.circle(960, y0 + 43, 1.8, 7), "#181d26", false),
    // Cross-peen shipwright hammer
    flat([[988, y0 + 45], [988, y0 + 58]], 2.2, "#8e663b"),
    rect(982, y0 + 43, 12, 4.4, "#92a0b4"),
    // Handsaw with wooden grip
    facet([[1002, y0 + 45], [1024, y0 + 47], [1024, y0 + 53], [1002, y0 + 55]], "#8492a6", false),
    rect(998, y0 + 45, 5, 10, "#8a5a30"),
    // Curved dividers / calipers
    strokes([[[1036, y0 + 43], [1031, y0 + 57]], [[1036, y0 + 43], [1042, y0 + 57]]], 1.8, "#98a6ba"),
    // Spare brass gear-wheel & coiled copper wire
    facet(P.circle(1056, y0 + 50, 6.0, 10), "#b88a44", false),
    facet(P.circle(1056, y0 + 50, 2.3, 8), "#181d26", false),
    pen(P.circle(1074, y0 + 50, 5.2, 12), 1.8, { tint: "#c47c44", press: [1, 1] }),
    // Heavy bolted steel workbenches + tabletop vise + storeroom drum
    rect(950, y1 - 24, 56, 6, PAL.hullLit),
    rect(954, y1 - 18, 5, 18, PAL.hullMid),
    rect(998, y1 - 18, 5, 18, PAL.hullMid),
    rect(958, y1 - 31, 10, 7, "#647286"),
    rect(1018, y1 - 24, 58, 6, PAL.hullLit),
    rect(1022, y1 - 18, 5, 18, PAL.hullMid),
    rect(1068, y1 - 18, 5, 18, PAL.hullMid),
    barrel(1090, y1, 16, 24, "#4e5662"),
  );

  // 6. BREACHED FORWARD BULKHEAD (x = 1110 .. 1196): blown hull rent venting organic crystalline frost plume!
  const frostRnd = dice(209);
  const frostMotes = times(28, () => [1142 + frostRnd(0, 86), 392 + frostRnd(0, 114)]);
  const breachChamber = group(
    rect(1110, y0, 86, h, "#0e1422"),
    rect(1110, y0 + 4, 12, h - 4, PAL.hullLit),
    flat([[1116, y0 + 4], [1116, y1]], 1.4, PAL.hullAbyss),
    facet([[1174, y0 + 24], [1204, y0 + 16], [1212, y0 + 58], [1196, y0 + 92], [1168, y0 + 76]], PAL.void0, false),
    K.belongs(
      "tz-sail/breach",
      glow(
        smooth([[1158, y0 + 52], [1192, y0 + 20], [1210, 424], [1174, 404], [1140, 416], [1132, y0 + 44]], 14, true),
        "#d4ecfa",
      ),
      facet(P.joined(frostMotes.map(([fx, fy]) => P.diamond(fx, fy, 1.35, 1.35))), "#f4fbff", false),
    ),
  );

  const dividers = [
    rect(376, y0, 4, h, PAL.bulkhead),
    rect(478, y0, 4, h, PAL.bulkhead),
    rect(932, y0, 6, h, PAL.bulkhead),
    rect(1106, y0, 4, h, PAL.bulkhead),
    rect(294, y1, 886, L.t3Top - y1, PAL.bulkheadBand),
    flat([[294, y1], [1180, y1]], 1.5, PAL.bulkheadEdge),
    flat([[294, L.t3Top], [1180, L.t3Top]], 1.3, PAL.bulkheadEdge),
  ];

  return group(infirmary, galley, crewsQuarters, narrowRoom, workshop, breachChamber, dividers);
}

// ── Tier 3: Starship Vivarium, Zak's Habitat, Gunnie's Cranny, Cargo Bay & Jibers' Stores ──
function drawLowerHolds() {
  const y0 = L.t3Top;
  const y1 = L.t3Bot;
  const h = y1 - y0;

  // 1. STARSHIP VIVARIUM & ZAK'S HABITAT (x = 326 .. 570): glacier cliff, tumbling waterfall, filmy waving trees & dune (Ch. 4 ¶8)
  const filmyTree = (bx, by, hTree, lean, seed) => {
    const topX = bx + lean;
    const topY = by - hTree;
    return group(
      // Slender organically curved trunk & branches
      pen([[bx, by], [bx + lean * 0.4, by - hTree * 0.55], [topX, topY]], 1.8, { tint: "#465848", press: [1.1, 0.45] }),
      pen([[bx + lean * 0.45, by - hTree * 0.52], [topX - 9, topY + 9]], 1.0, { tint: "#4e6450", press: [1, 0.35] }),
      pen([[bx + lean * 0.55, by - hTree * 0.62], [topX + 9, topY + 10]], 1.0, { tint: "#4e6450", press: [1, 0.35] }),
      // Translucent wispy filmy foliage sprays waving in the mist
      softPool(topX, topY + 6, 15, 11, "#629c78", 2, seed),
      glow(smooth([[topX - 15, topY + 12], [topX - 9, topY - 4], [topX + 2, topY - 8], [topX + 14, topY + 2], [topX + 11, topY + 16], [topX - 4, topY + 14]], 8, true), "#88c49a"),
      // Delicate drooping feathery willow/fern fronds
      strokes(
        [
          [[topX - 10, topY + 2], [topX - 14, topY + 14], [topX - 12, topY + 22]],
          [[topX - 4, topY - 3], [topX - 7, topY + 10], [topX - 5, topY + 20]],
          [[topX + 3, topY - 4], [topX + 5, topY + 9], [topX + 8, topY + 19]],
          [[topX + 9, topY + 1], [topX + 13, topY + 13], [topX + 15, topY + 21]],
        ],
        0.9,
        "#9cd6aa",
      ),
    );
  };
  const vivarium = group(
    facet([[326, y0], [570, y0], [570, y1], [428, y1], [362, y1 - 40]], "#142224", false),
    S.shaft([372, y0 + 2], [534, y0 + 2], [-6, h - 6], "#2c5456", 0.22),
    // Layered faceted glacier & rocky cliff shelf feeding the waterfall
    facet([[334, y1 - 36], [358, y0 + 38], [392, y0 + 48], [418, y0 + 58], [416, y1 - 16], [366, y1 - 18]], "#7baac4", false),
    facet([[358, y0 + 38], [392, y0 + 48], [418, y0 + 58], [396, y0 + 68], [372, y1 - 18], [352, y1 - 24]], "#cde8f6", false),
    facet([[398, y0 + 56], [422, y0 + 60], [420, y1 - 14], [400, y1 - 14]], "#3b525e", false),
    // Tumbling waterfall spilling forward off the glacier cliff edge into a foaming plunge pool!
    facet(
      smooth([[410, y0 + 56], [423, y0 + 59], [430, y0 + 78], [436, y1 - 14], [422, y1 - 14], [418, y0 + 78]], 8, true),
      "#74bcd8",
      false,
    ),
    strokes(
      [
        [[414, y0 + 58], [423, y0 + 74], [426, y1 - 16]],
        [[419, y0 + 60], [427, y0 + 82], [431, y1 - 15]],
        [[423, y0 + 65], [431, y0 + 90], [434, y1 - 14]],
      ],
      1.15,
      "#eefaff",
    ),
    softPool(429, y1 - 14, 16, 8, "#d4f2fc", 2, 63),
    facet(P.ellipse(429, y1 - 10, 20, 4.6, 13), "#5ca4c2", false),
    flat([[415, y1 - 11], [442, y1 - 11]], 1.0, "#dcf6ff"),
    // Filmy trees waving gently at the edge of the glacier
    filmyTree(384, y1 - 14, 52, -4, 59),
    filmyTree(403, y1 - 12, 46, 5, 65),
    // Sterile wind-carved yellow desert dune
    facet(smooth([[446, y1 - 6], [464, y1 - 30], [486, y1 - 16], [496, y1 - 6]], 8, true), "#cfa858", false),
    facet(smooth([[464, y1 - 30], [476, y1 - 20], [494, y1 - 6], [472, y1 - 6]], 6, true), "#9e7a34", false),
    // Shimmering circular invisible barrier of Zak's Vivarium Habitat
    softPool(522, y1 - 38, 40, 40, PAL.berylGlow, 2, 61),
    facet(arc(522, y1 - 6, 35, 52, 180, 360, 17).concat([[557, y1 - 6], [487, y1 - 6]]), "#284b50", false),
    pen(arc(522, y1 - 6, 35, 52, 180, 360, 17), 1.6, { tint: "#9ce8dc", press: [1, 1] }),
    facet(P.ellipse(522, y1 - 6, 35, 5.5, 13), "#6e5c42", false),
  );

  // 2. GUNNIE'S MECHANICAL HIDING CRANNY (x = 574 .. 662)
  const cranny = group(
    rect(574, y0, 88, h, "#10131b"),
    facet(P.circle(604, y0 + 26, 22, 15), "#222938", false),
    facet(P.circle(642, y0 + 22, 16, 13), "#2a3346", false),
    facet(P.circle(604, y0 + 26, 8, 9), "#10131b", false),
    flat([[604, y0], [604, y0 + 52]], 3.0, "#38445c"),
    facet([[578, y1 - 6], [578, y0 + 54], [658, y0 + 28], [658, y1 - 6]], PAL.crannyDark, false),
    softPool(618, y1 - 36, 38, 34, PAL.crannyGlow, 3, 67),
    facet([[582, y1 - 6], [582, y0 + 58], [654, y0 + 34], [654, y1 - 6]], PAL.crannyRed, false),
    flat([[576, y0 + 56], [660, y0 + 30]], 3.2, PAL.hullLit),
    facet(smooth([[592, y1 - 6], [608, y1 - 16], [634, y1 - 14], [646, y1 - 6]], 8, true), "#e6dbc0", false),
  );

  // 3. ODDS-AND-ENDS CARGO BAY (x = 752 .. 990): open black-bar grillwork platform & jaundiced overhead lamps!
  const cargoBay = group(
    rect(752, y0, 238, h, "#2c2414"),
    paneling(754, y0, 234, h, 22, "#1f190d"),
    softPool(872, y0 + 82, 102, 36, PAL.cargoAmber, 2, 73),
    // Flush jaundiced ceiling sconce bars clear above "Odds-and-Ends Cargo Bay" title!
    ...[818, 882, 946].map((lx, i) =>
      group(
        softPool(lx, y0 + 22, 24, 14, PAL.cargoLit, 2, 75 + i * 2),
        rect(lx - 7, y0 + 1, 14, 3.6, "#2c2214"),
        rect(lx - 5, y0 + 2, 10, 2.0, PAL.sunCore),
      ),
    ),
    // High open black-bar grillwork platform with NO railing (Ch. 2 ¶46)
    flat([[754, y0 + 32], [986, y0 + 32]], 3.0, "#101218"),
    strokes(times(22, (i) => [[760 + i * 10.5, y0 + 29], [760 + i * 10.5, y0 + 35]]), 1.2, "#4a505c"),
    // Towering jumble of crates, barrels, translucent sacks, dirty-snow paper banks & stacked lumber
    crate(760, y1 - 6, 32, 26, "#74542c"),
    crate(766, y1 - 32, 22, 18, "#8a6636"),
    crate(796, y1 - 6, 34, 20, "#5e4324"),
    barrel(846, y1 - 6, 18, 22, "#6c4828"),
    barrel(866, y1 - 6, 16, 20, "#583a22"),
    facet(smooth([[892, y1 - 6], [898, y1 - 28], [918, y1 - 30], [926, y1 - 6]], 8, true), "#9ec4ca", false),
    facet(smooth([[902, y1 - 10], [908, y1 - 24], [918, y1 - 26], [921, y1 - 10]], 6, true), "#d4eef2", false),
    facet(smooth([[812, y1 - 6], [834, y1 - 18], [858, y1 - 12], [884, y1 - 6]], 8, true), "#dcd4be", false),
    ...times(4, (i) => rect(932, y1 - 11 - i * 5.5, 48, 4.4, i % 2 ? PAL.oakLit : PAL.oakMid)),
    crate(944, y1 - 33, 28, 20, "#7e5a30"),
  );

  // 4. JIBERS' STORES CAMP (x = 994 .. 1136) — all props tucked strictly inside curved bow hull armor!
  const jibers = group(
    facet([[994, y0], [1142, y0], [1082, y1 - 6], [994, y1 - 6]], "#171a22", false),
    softPool(1042, y1 - 24, 38, 24, "#8e5428", 2, 71),
    barrel(1008, y1 - 6, 18, 26, "#4c5460"),
    crate(1022, y1 - 6, 24, 20, "#624628"),
    crate(1024, y1 - 26, 18, 16, "#543d24"),
    rect(1052, y1 - 24, 18, 18, "#383c44"),
    facet(P.flame(1061, y1 - 13, 6, 9), "#f29434", false),
  );

  const dividers = [
    rect(570, y0, 4, h, PAL.bulkhead),
    rect(990, y0, 4, h, PAL.bulkhead),
    rect(424, y1 - 6, 634, 8, PAL.bulkhead),
    flat([[424, y1 - 6], [1058, y1 - 6]], 1.4, PAL.bulkheadEdge),
  ];

  return group(vivarium, cranny, cargoBay, jibers, dividers);
}

function drawInteriorDecks() {
  return group(drawUpperTier(), drawMiddleTier(), drawLowerHolds(), drawCommonAirshaft());
}

module.exports = { drawInteriorDecks };
