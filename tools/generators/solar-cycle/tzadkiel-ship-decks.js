// Longitudinal architectural cutaway decks & chambers aboard Tzadkiel's Starship
// rendered in Mythograph's shared archival museum-print standard (Folio, Blueprint, Ink).
// Strictly reference-only: ZERO cast.js character figures, ZERO K.belongs() story layers,
// ZERO dark chiaroscuro backdrop fills or muddy spotlight cones.
// Preserves all architectural compartments, bulkheads, Companionway airshaft, olive
// speaking-lock doors, Vivarium biomes, Hiding Cranny gears, and Cargo Bay grillwork.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { PAL, L, mix, flat } = require("./tzadkiel-ship-shell");
const { group, times, smooth, box, arc, opening, shape, line } = K;
const { facet, pen, strokes } = P;

const panelBox = (x, y, w, h, kind = "cutaway", tint = null, hatch = null) => shape(box(x, y, w, h), kind, tint, hatch);

// Vertical timber/metal bulkhead paneling + warm wooden baseboard wainscoting
function paneling(x, y, w, h, step, tint, wainscotTint) {
  const n = Math.floor(w / step);
  return group(
    strokes(
      times(n, (i) => [[x + (i + 0.5) * step, y + 4], [x + (i + 0.5) * step, y + h - 4]]),
      0.55,
      tint,
    ),
    wainscotTint && panelBox(x, y + h - 24, w, 22, "masonry", wainscotTint, null),
  );
}

// Suspended shipboard brass lantern (crisp metalwork + tiny glass lens — clean in Folio, Blueprint & Ink!)
function cabinLantern(x, y) {
  return group(
    flat([[x, y], [x, y + 10]], 0.9, PAL.mastDk),
    shape(box(x - 3.6, y + 10, 7.2, 7.5), "metal", PAL.ochreDk, null),
    shape(box(x - 2.0, y + 11.5, 4.0, 4.4), "glass", PAL.sunCore, null),
  );
}

function oliveDoor(x, y, w = 15, h = 42) {
  return group(
    panelBox(x, y - h, w, h, "roof", PAL.oliveDark, null),
    panelBox(x + 2, y - h + 2, w - 4, h - 3, "interior", PAL.oliveDoor, null),
    flat([[x + w * 0.5, y - h + 3], [x + w * 0.5, y - 2]], 0.65, PAL.oliveDark),
    shape(P.circle(x + w - 4.2, y - h * 0.48, 1.8, 7), "metal", PAL.sunGold, null),
  );
}

function bunkPair(x, y, w = 31, clothA = PAL.hullMid, clothB = PAL.stoneMid) {
  return group(
    flat([[x, y - 34], [x, y]], 1.8, PAL.mastDk),
    flat([[x + w, y - 34], [x + w, y]], 1.8, PAL.mastDk),
    panelBox(x, y - 24, w, 3.0, "metal", PAL.hullOuter, null),
    panelBox(x, y - 8, w, 3.0, "metal", PAL.hullOuter, null),
    shape([[x + 2, y - 24], [x + w - 2, y - 24], [x + w - 4, y - 29], [x + 4, y - 29]], "interior", clothA, null),
    shape([[x + 2, y - 8], [x + w - 2, y - 8], [x + w - 4, y - 13], [x + 4, y - 13]], "interior", clothB, null),
    panelBox(x + 3, y - 31, 7, 3, "cutaway", PAL.hallCream, null),
    panelBox(x + 3, y - 15, 7, 3, "cutaway", PAL.hallCream, null),
  );
}

function crate(x, y, w, h, tint = PAL.oakMid) {
  return group(
    panelBox(x, y - h, w, h, "masonry", tint, null),
    flat([[x, y - h], [x + w, y]], 0.75, PAL.oakShade),
    flat([[x + w, y - h], [x, y]], 0.75, PAL.oakShade),
  );
}

function barrel(x, y, w, h, tint = PAL.oakShade) {
  return group(
    shape(
      [[x - w * 0.42, y], [x - w * 0.5, y - h * 0.5], [x - w * 0.42, y - h], [x + w * 0.42, y - h], [x + w * 0.5, y - h * 0.5], [x + w * 0.42, y]],
      "masonry",
      tint,
      null,
    ),
    strokes([[[x - w * 0.46, y - h * 0.24], [x + w * 0.46, y - h * 0.24]], [[x - w * 0.46, y - h * 0.76], [x + w * 0.46, y - h * 0.76]]], 1.2, PAL.mastDk),
  );
}

// Architectural bulkhead wall pierced cleanly by a floor-level open doorway passage
// (wall stops cleanly at lintel with dark architectural jamb & lintel bars — zero floor-cutting sticker box!).
function bulkheadWithDoor(x, yTop, yBot, w, doorH, style = "round", frameTint = PAL.mastDk) {
  const doorTop = yBot - doorH;
  const headerH = Math.max(4, doorTop - yTop);
  return group(
    // Solid upper steel bulkhead wall stopping cleanly at the doorway lintel
    panelBox(x, yTop, w, headerH, "metal", PAL.bulkhead, null),
    // Crisp architectural doorway header beam & jamb trim framing the open walk-through threshold
    panelBox(x - 1.5, doorTop - 2.5, w + 3, 3.0, "metal", frameTint, null),
    strokes(
      [
        [[x, doorTop], [x, yBot]],
        [[x + w, doorTop], [x + w, yBot]],
      ],
      1.05,
      frameTint,
    ),
  );
}

// Solid engraved architectural cutaway companionway stair flight (consistent in SVG + Canvas2D,
// ZERO sawtooth line("stair") rendering glitches!).
function shaftStairFlight(xFrom, yFrom, xTo, yTo, steps = 7) {
  const pts = [];
  const dx = (xTo - xFrom) / steps;
  const dy = (yTo - yFrom) / steps;
  for (let i = 0; i < steps; i++) {
    const sx = xFrom + i * dx;
    const sy = yFrom + i * dy;
    pts.push([sx, sy], [sx + dx, sy]);
  }
  pts.push([xTo, yTo]);
  // Closed solid steel underside stringer thickness (5.5u)
  const thick = 5.5;
  const poly = [...pts, [xTo, yTo + thick], [xFrom, yFrom + thick]];
  const railH = 9.5;
  const posts = times(Math.max(2, Math.floor(steps / 2) + 1), (k) => {
    const f = k / Math.max(1, Math.floor(steps / 2));
    const px = xFrom + (xTo - xFrom) * f;
    const py = yFrom + (yTo - yFrom) * f;
    return [[px, py], [px, py - railH]];
  });
  return group(
    shape(poly, "metal", PAL.hullMid, null),
    flat([[xFrom, yFrom - railH], [xTo, yTo - railH]], 1.0, PAL.mastDk),
    strokes(posts, 0.75, PAL.mastDk),
    flat([[xFrom, yFrom + thick], [xTo, yTo + thick]], 0.9, PAL.mastDk),
  );
}

// ── Tier 1: Upper Angelic & Officer Chambers (y = 442 .. 564) ───────────────
// Cleanly partitioned on either side of the unbroken central Common Airshaft (x = 668 .. 746),
// with open arched connecting doorways piercing every stateroom bulkhead!
function drawUpperTier(section) {
  const y0 = L.t1Top;
  const y1 = L.t1Bot;
  const h = y1 - y0;

  // 1. TZADKIEL'S QUARTERS (x = 282 .. 486): soaring marmoreal pointed arches & bronze threshold
  const hall = section["tzadkiels-quarters"].x;
  const tzadkielQuarters = group(
    panelBox(282, y0, 204, h, "cutaway", null, null),
    ...[hall - 92, hall - 28, hall + 36].map((ax) =>
      group(
        shape(opening(ax, y0 + 22, 56, h - 26, "pointed"), "interior", PAL.berylWash, null),
        shape(opening(ax + 6, y0 + 28, 44, h - 32, "pointed"), "cutaway", PAL.hallCream, null),
        panelBox(ax - 3, y0 + 22, 5, h - 26, "masonry", PAL.stoneLit, null),
        panelBox(ax + 54, y0 + 22, 5, h - 26, "masonry", PAL.stoneLit, null),
      ),
    ),
    // Calm upper cornice header for "Tzadkiel's Quarters" (style-native tint: null)
    panelBox(282, y0, 204, 22, "interior", null, null),
    flat([[282, y0 + 22], [486, y0 + 22]], 1.1, PAL.ochreDk),
    // Gilded door leaf folded open cleanly beside the right bulkhead doorway
    panelBox(472, y1 - 44, 10, 40, "metal", PAL.sunGold, null),
    panelBox(282, y1 - 4, 204, 4, "masonry", PAL.stoneMid, null),
  );

  // 2. CHAMBER OF TEARS (x = 492 .. 662): shadow-arched vaults, paired airlock hatches, weeping masks & basins
  const maskBasin = (mx) =>
    group(
      shape(P.ellipse(mx, y0 + 48, 9.4, 12.2, 12), "masonry", PAL.tearsMask, null),
      facet(P.ellipse(mx - 3.2, y0 + 46, 1.7, 1.1, 7), PAL.mastDk, false),
      facet(P.ellipse(mx + 3.2, y0 + 46, 1.7, 1.1, 7), PAL.mastDk, false),
      flat([[mx - 2.6, y0 + 53], [mx + 2.6, y0 + 53]], 0.8, PAL.mastDk),
      strokes([[[mx - 3.2, y0 + 49], [mx - 3.2, y1 - 33]], [[mx + 3.2, y0 + 49], [mx + 3.2, y1 - 33]]], 0.75, PAL.oceanMid),
      shape([[mx - 12, y1 - 32], [mx + 12, y1 - 32], [mx + 8, y1 - 21], [mx - 8, y1 - 21]], "masonry", PAL.stoneMid, null),
      panelBox(mx - 10, y1 - 33, 20, 2.2, "water", PAL.oceanLit, null),
      panelBox(mx - 3.2, y1 - 21, 6.4, 21, "masonry", PAL.stoneShd, null),
      panelBox(mx + 6, y1 - 37, 3.2, 4.0, "metal", PAL.sunGold, null),
    );
  const tears = section["chamber-of-tears"].x;
  const chamberOfTears = group(
    panelBox(492, y0, 170, h, "interior", null, null),
    ...[498, 551, 604].map((ax) => shape(opening(ax, y0 + 26, 52, h - 26, "vault"), "cutaway", null, null)),
    // Paired outer airlock hatch seals tucked cleanly into upper deck soffit
    panelBox(506, y0 - 6, 50, 8, "metal", PAL.hullOuter, null),
    panelBox(509, y0 - 5, 21, 6, "metal", PAL.hullLit, null),
    panelBox(532, y0 - 5, 21, 6, "metal", PAL.hullLit, null),
    maskBasin(tears - 53),
    maskBasin(tears),
    maskBasin(tears + 53),
    // Central padded bench
    panelBox(540, y1 - 16, 74, 7.5, "roof", "#b88a96", null),
    panelBox(544, y1 - 8.5, 66, 8.5, "masonry", PAL.stoneShd, null),
    panelBox(492, y1 - 4, 170, 4, "masonry", PAL.stoneMid, null),
  );

  // 3. THE HIERODULES' STATEROOM (x = 752 .. 916): style-native cutaway header + aquamarine dado
  const hierodulesRoom = group(
    panelBox(752, y0, 164, h, "cutaway", null, null),
    panelBox(752, y0 + 48, 164, h - 52, "interior", PAL.hieroWash, null),
    shape([[762, y1 - 4], [772, y1 - 52], [788, y1 - 48], [780, y1 - 4]], "masonry", PAL.stoneLit, null),
    facet([[763, y1 - 4], [768, y1 - 50], [773, y1 - 51], [770, y1 - 4]], PAL.sunGold, false),
    shape([[878, y1 - 4], [888, y1 - 56], [906, y1 - 52], [898, y1 - 4]], "masonry", PAL.stoneLit, null),
    facet([[890, y1 - 4], [896, y1 - 53], [905, y1 - 51], [898, y1 - 4]], PAL.sunGold, false),
    shape([[808, y1 - 4], [816, y1 - 14], [848, y1 - 12], [854, y1 - 4]], "masonry", PAL.stoneMid, null),
    // Weightless hanging ribbon streamers cleanly below the heading
    ...times(5, (i) => {
      const sx = section["hierodules-stateroom"].x - 62 + i * 30;
      const len = 20 + (i % 3) * 7;
      return pen([[sx, y0 + 50], [sx + (i % 2 ? 4 : -4), y0 + 50 + len * 0.5], [sx + (i % 2 ? -3 : 4), y0 + 50 + len]], 1.35, {
        tint: i % 2 ? PAL.ochreDk : PAL.hieroAccent,
        press: [1, 0.35],
      });
    }),
    panelBox(752, y1 - 4, 164, 4, "masonry", PAL.stoneMid, null),
  );

  // 4. SEVERIAN'S NEW STATEROOM (x = 922 .. 1036): wainscot, dawn-meadow painting & silver mirror
  const newStateroom = group(
    panelBox(922, y0, 114, h, "cutaway", null, null),
    paneling(924, y0 + 40, 110, h - 40, 16, PAL.stoneShd, PAL.stoneMid),
    cabinLantern(979, y0 + 40),
    // Sunlit dawn-meadow picture above stepped settee
    panelBox(932, y0 + 50, 50, 30, "metal", PAL.sunGold, null),
    panelBox(935, y0 + 53, 44, 12, "glass", PAL.skyPortal, null),
    shape([[935, y0 + 65], [954, y0 + 60], [979, y0 + 64], [979, y0 + 77], [935, y0 + 77]], "interior", PAL.leafLt, null),
    panelBox(934, y1 - 22, 52, 10, "roof", "#bf8074", null),
    panelBox(934, y1 - 12, 52, 12, "masonry", PAL.oakShade, null),
    // Polished silver balneary mirror
    panelBox(996, y0 + 50, 24, 34, "metal", PAL.sunGold, null),
    panelBox(999, y0 + 53, 18, 28, "glass", PAL.glassTint, null),
    flat([[1002, y0 + 57], [1013, y0 + 68]], 1.0, PAL.sailLit),
    panelBox(922, y1 - 4, 114, 4, "masonry", PAL.oakMid, null),
  );

  // 5. SEVERIAN'S FIRST STATEROOM & GANGWAY (x = 1042 .. 1200)
  const oldStateroom = group(
    panelBox(1042, y0, 96, h, "cutaway", null, null),
    paneling(1044, y0 + 40, 92, h - 40, 15, PAL.stoneShd, PAL.stoneMid),
    cabinLantern(section["severians-old-stateroom"].x, y0 + 40),
    // Writing desk, welded lead coffer & candle
    panelBox(1062, y1 - 25, 48, 5, "masonry", PAL.oakMid, null),
    panelBox(1065, y1 - 20, 4.5, 20, "masonry", PAL.oakShade, null),
    panelBox(1102, y1 - 20, 4.5, 20, "masonry", PAL.oakShade, null),
    panelBox(1072, y1 - 35, 18, 10, "metal", PAL.hullOuter, null),
    flat([[1072, y1 - 30], [1090, y1 - 30]], 1.0, PAL.mastDk),
    panelBox(1095, y1 - 33, 2.5, 8, "cutaway", PAL.hallCream, null),
    shape(P.flame(1096.2, y1 - 33, 3.6, 7.2), "metal", PAL.sunGold, null),
    // Narrow gangway outside stateroom with olive speaking-lock door & bow porthole
    panelBox(1142, y0, 60, h, "interior", null, null),
    paneling(1144, y0, 52, h, 14, PAL.mastMid),
    oliveDoor(1148, y1, 14, 42),
    shape(P.circle(1182, y0 + 54, 7.5, 12), "metal", PAL.ochreDk, null),
    shape(P.circle(1182, y0 + 54, 5.2, 12), "glass", PAL.skyPortal, null),
    panelBox(1042, y1 - 4, 158, 4, "masonry", PAL.oakMid, null),
  );

  // Structural steel bulkheads pierced by real floor-level connecting doorways (y = 524..560),
  // plus split floor-beam band A cleanly broken around the open Common Airshaft (x = 668..746)!
  const dividers = [
    bulkheadWithDoor(486, y0, y1 - 4, 6, 40, "pointed", PAL.ochreDk),
    bulkheadWithDoor(916, y0, y1 - 4, 6, 38, "round", PAL.mastDk),
    bulkheadWithDoor(1036, y0, y1 - 4, 6, 36, "vault", PAL.mastDk),
    bulkheadWithDoor(1138, y0, y1 - 4, 4, 38, "rect", PAL.oliveDark),
    // Split horizontal Tier 1/2 deck slab around open Common Airshaft
    shape([[266, y1], [668, y1], [668, L.t2Top], [268, L.t2Top]], "metal", PAL.bulkheadBand, "cross"),
    shape([[746, y1], [1210, y1], [1206, L.t2Top], [746, L.t2Top]], "metal", PAL.bulkheadBand, "cross"),
    line([[268, y1], [668, y1]], 1.5, "deck"),
    line([[746, y1], [1206, y1]], 1.5, "deck"),
    line([[270, L.t2Top], [668, L.t2Top]], 1.3, "deck"),
    line([[746, L.t2Top], [1204, L.t2Top]], 1.3, "deck"),
  ];

  return group(tzadkielQuarters, chamberOfTears, hierodulesRoom, newStateroom, oldStateroom, dividers);
}

// ── Unbroken Vertical Spine: Common Airshaft (x = 668 .. 746, Weather Deck y = 424 .. Keel y = 862!) ──
function drawCommonAirshaft() {
  const x0 = L.shaftL;
  const x1 = L.shaftR;
  const w = x1 - x0;
  const yTop = L.deckY;
  const yBot = L.t3Bot - 6; // Keel deck floor at y = 862!

  // Horizontal metal shaft landings at each mid-level & deck doorway threshold
  const landing = (lx, ly, lw) =>
    group(
      panelBox(lx, ly, lw, 4.5, "metal", PAL.hullOuter, null),
      flat([[lx, ly], [lx + lw, ly]], 1.0, PAL.mastDk),
    );

  // Recessed vertical iron service ladder along far-right shaft wall connecting Tier 1 landing (560)
  // down cleanly through the open mist gallery ("Common Airshaft" title bay) to Tier 2 stair landing (638)!
  const serviceLadder = group(
    flat([[x1 - 9, 560], [x1 - 9, 638]], 1.4, PAL.mastDk),
    flat([[x1 - 3, 560], [x1 - 3, 638]], 1.4, PAL.mastDk),
    strokes(times(9, (k) => [[x1 - 9, 566 + k * 8.5], [x1 - 3, 566 + k * 8.5]]), 0.9, PAL.mastDk),
  );

  // Continuous solid engraved companionway stair flights from Weather Deck hatch (426) straight to Keel Floor (862)!
  const stairs = group(
    // Tier 1 upper flight: Weather Deck hatch -> mid-Tier 1 landing
    shaftStairFlight(x1 - 6, 428, x0 + 6, 492, 7),
    landing(x0, 492, 22),
    // Tier 1 lower flight: mid-Tier 1 landing -> Tier 1 doorway threshold floor (560)
    shaftStairFlight(x0 + 18, 492, x1 - 6, 560, 7),
    landing(x0, 560, w),
    // Calm mist vestibule (564..638) with right-wall vertical iron service ladder (ZERO lines behind "Common Airshaft"!)
    serviceLadder,
    landing(x1 - 24, 638, 24),
    // Tier 2 lower flight: Tier 2 mid-landing -> Tier 2 doorway threshold floor (704)
    shaftStairFlight(x1 - 18, 638, x0 + 6, 704, 7),
    landing(x0, 704, w),
    // Tier 3 upper flight: Tier 2 doorway floor -> mid-Tier 3 landing (782)
    shaftStairFlight(x0 + 18, 708, x1 - 6, 782, 8),
    landing(x1 - 22, 782, 22),
    // Tier 3 lower flight: mid-Tier 3 landing -> SOLIDLY SEATED ON KEEL DECK FLOOR (862)!
    shaftStairFlight(x1 - 16, 782, x0 + 8, yBot - 4, 8),
    // Solid steel keel base plinth anchoring the bottom stair stringer onto the keel floor
    panelBox(x0 + 2, yBot - 4, 24, 4, "metal", PAL.mastMid, null),
  );

  // Left & right steel shaft walls cleanly pierced by arched doorway openings at EVERY deck tier!
  const wallRuns = (wx, side) =>
    group(
      // Weather deck coaming to Tier 1 doorway top (442..524)
      panelBox(wx, L.t1Top, 6, 82, "metal", PAL.bulkhead, null),
      // Tier 1 floor slab band to Tier 2 doorway top (560..668)
      panelBox(wx, L.t1Bot - 4, 6, 108, "metal", PAL.bulkhead, null),
      // Tier 2 floor slab band to Tier 3 doorway top (704..826)
      panelBox(wx, L.t2Bot - 4, 6, 122, "metal", PAL.bulkhead, null),
      // Framed doorway headers & jamb indicators at Tiers 1, 2, and 3
      strokes(
        [
          [[wx - 1, 524], [wx + 7, 524]],
          [[wx - 1, 668], [wx + 7, 668]],
          [[wx - 1, 826], [wx + 7, 826]],
          [[side === "L" ? wx + 6 : wx, 524], [side === "L" ? wx + 6 : wx, 560]],
          [[side === "L" ? wx + 6 : wx, 668], [side === "L" ? wx + 6 : wx, 704]],
          [[side === "L" ? wx + 6 : wx, 826], [side === "L" ? wx + 6 : wx, yBot]],
        ],
        1.1,
        PAL.mastDk,
      ),
    );

  return group(
    panelBox(x0, yTop, w, yBot - yTop, "cutaway", null, null),
    // Subtle mist strata lines kept below "Common Airshaft" heading (y = 586..630)
    strokes(
      [
        smooth([[x0 + 6, 664], [x0 + 34, 659], [x1 - 6, 666]], 12),
        smooth([[x0 + 6, 746], [x0 + 40, 740], [x1 - 6, 748]], 12),
        smooth([[x0 + 6, 820], [x0 + 36, 814], [x1 - 6, 822]], 12),
      ],
      0.65,
      PAL.shaftMist,
    ),
    stairs,
    wallRuns(x0 - 6, "L"),
    wallRuns(x1, "R"),
  );
}

// ── Tier 2: Infirmary, Galley, Crew's Quarters, Narrow Room & Workshop ──────
function drawMiddleTier(section) {
  const y0 = L.t2Top;
  const y1 = L.t2Bot;
  const h = y1 - y0;

  // 1. STARSHIP INFIRMARY (x = 278 .. 376) — left edge tapers cleanly inside curved stern hull strake!
  const infirmary = group(
    shape([[278, y0], [376, y0], [376, y1], [302, y1], [286, y0 + 58]], "cutaway", null, null),
    paneling(292, y0 + 38, 82, h - 38, 14, PAL.hullMid, PAL.infirmWash),
    cabinLantern(332, y0 + 42),
    panelBox(300, y1 - 18, 40, 7, "cutaway", PAL.hallCream, null),
    panelBox(302, y1 - 22, 9, 4, "cutaway", PAL.sailLit, null),
    panelBox(302, y1 - 11, 4, 11, "metal", PAL.mastMid, null),
    panelBox(334, y1 - 11, 4, 11, "metal", PAL.mastMid, null),
    panelBox(348, y1 - 44, 20, 44, "metal", PAL.hullMid, null),
    panelBox(351, y1 - 38, 14, 6, "cutaway", PAL.sailLit, null),
    panelBox(351, y1 - 26, 14, 6, "metal", PAL.sunGold, null),
  );

  // 2. STARSHIP GALLEY (x = 380 .. 478)
  const galley = group(
    panelBox(380, y0, 98, h, "cutaway", null, null),
    paneling(382, y0 + 38, 94, h - 38, 14, PAL.stoneShd, PAL.stoneMid),
    cabinLantern(434, y0 + 42),
    panelBox(388, y1 - 34, 24, 34, "metal", PAL.hullOuter, null),
    shape(P.flame(400, y1 - 14, 6.5, 9.5), "roof", "#d47c42", null),
    panelBox(392, y1 - 41, 16, 7, "metal", PAL.mastMid, null),
    flat([[418, y0 + 46], [462, y0 + 46]], 1.3, PAL.mastDk),
    strokes([[[424, y0 + 46], [424, y0 + 54]], [[438, y0 + 46], [438, y0 + 53]], [[452, y0 + 46], [452, y0 + 56]]], 1.0, PAL.mastDk),
    shape(P.circle(424, y0 + 58, 4.0, 9), "metal", PAL.oakMid, null),
    shape(P.circle(438, y0 + 57, 3.4, 9), "metal", PAL.oakLit, null),
    shape(P.circle(452, y0 + 60, 4.2, 9), "metal", PAL.oakMid, null),
    panelBox(422, y1 - 21, 46, 5, "masonry", PAL.oakMid, null),
    panelBox(428, y1 - 16, 4, 16, "masonry", PAL.oakShade, null),
    panelBox(460, y1 - 16, 4, 16, "masonry", PAL.oakShade, null),
  );

  // 3. CREW'S QUARTERS WARREN (x = 482 .. 662): partitions stop cleanly below "Crew's Quarters" header!
  const cabins = ["gunnies-cabin", "severians-crew-cabin", "idass-cabin"].map((id) => section[id].x);
  const crewsQuarters = group(
    panelBox(482, y0, 180, h, "cutaway", null, null),
    paneling(484, y0 + 28, 176, h - 28, 15, PAL.stoneMid, PAL.stoneLit),
    ...cabins.map((x) => cabinLantern(x, y0 + 28)),
    oliveDoor(486, y1, 14, 42),
    bunkPair(504, y1, 30, PAL.hullMid, PAL.stoneMid),
    oliveDoor(545, y1, 14, 42),
    bunkPair(564, y1, 32, PAL.stoneMid, PAL.hullMid),
    panelBox(546, y0 + 44, 15, 22, "masonry", PAL.oakMid, null),
    oliveDoor(642, y1, 14, 42),
    bunkPair(608, y1, 28, PAL.berylWash, PAL.stoneMid),
    // The crew gangway runs through both partitions, below the lanterns.
    ...cabins.slice(1).map((x, i) => bulkheadWithDoor((cabins[i] + x) / 2 - 1.5, y0 + 28, y1 - 4, 3, 36)),
  );

  // 4. NARROW ROOM (x = 752 .. 932): authentic architectural paneling, arched semblance mirror,
  // riveted brass porthole, bolted oak cabin table with stools, and chart bookshelf cabinet!
  const narrowRoom = group(
    panelBox(752, y0, 180, h, "cutaway", null, null),
    paneling(754, y0 + 26, 176, h - 26, 16, PAL.stoneShd, PAL.stoneMid),
    // Architectural pilasters framing left, center & right bays
    panelBox(762, y0 + 28, 4, h - 32, "masonry", PAL.stoneMid, null),
    panelBox(810, y0 + 28, 4, h - 32, "masonry", PAL.stoneMid, null),
    panelBox(874, y0 + 28, 4, h - 32, "masonry", PAL.stoneMid, null),
    panelBox(922, y0 + 28, 4, h - 32, "masonry", PAL.stoneMid, null),
    // Left bay: arched bronze semblance mirror niche, sconce lantern & stepped wall console
    shape(opening(770, y0 + 36, 36, 46, "round"), "metal", PAL.ochreDk, null),
    shape(opening(773, y0 + 40, 30, 39, "round"), "glass", PAL.glassTint, null),
    flat([[778, y0 + 50], [797, y0 + 68]], 1.0, PAL.sailLit),
    panelBox(770, y1 - 24, 36, 5, "masonry", PAL.oakMid, null),
    panelBox(775, y1 - 19, 4, 15, "masonry", PAL.oakShade, null),
    panelBox(797, y1 - 19, 4, 15, "masonry", PAL.oakShade, null),
    // Center bay: riveted circular brass porthole above bolted oak cabin table, stools & brass inkstand
    shape(P.circle(844, y0 + 48, 12.5, 16), "metal", PAL.ochreDk, null),
    shape(P.circle(844, y0 + 48, 9.2, 14), "glass", PAL.skyPortal, null),
    strokes([[[835, y0 + 48], [853, y0 + 48]], [[844, y0 + 39], [844, y0 + 57]]], 0.75, PAL.mastDk),
    panelBox(820, y1 - 26, 48, 5, "masonry", PAL.oakMid, null),
    panelBox(825, y1 - 21, 4.5, 17, "masonry", PAL.oakShade, null),
    panelBox(858, y1 - 21, 4.5, 17, "masonry", PAL.oakShade, null),
    panelBox(838, y1 - 31, 8, 5, "metal", PAL.sunGold, null),
    panelBox(814, y1 - 16, 10, 3.5, "masonry", PAL.oakShade, null),
    panelBox(816, y1 - 12.5, 6, 8.5, "masonry", PAL.oakShade, null),
    panelBox(864, y1 - 16, 10, 3.5, "masonry", PAL.oakShade, null),
    panelBox(866, y1 - 12.5, 6, 8.5, "masonry", PAL.oakShade, null),
    // Right bay: recessed shipboard bookshelf & chart locker with bound folios & brass lantern
    cabinLantern(898, y0 + 24),
    panelBox(882, y0 + 42, 34, 42, "masonry", PAL.oakShade, null),
    panelBox(885, y0 + 45, 28, 11, "interior", PAL.hallCream, null),
    panelBox(885, y0 + 59, 28, 11, "interior", PAL.hallCream, null),
    panelBox(885, y0 + 73, 28, 9, "interior", PAL.stoneLit, null),
    // Bound folio spines on shelves
    panelBox(887, y0 + 46, 4.5, 9.5, "roof", PAL.crimson, null),
    panelBox(892, y0 + 47, 4.0, 8.5, "metal", PAL.hullOuter, null),
    panelBox(897, y0 + 46, 4.5, 9.5, "masonry", PAL.ochreDk, null),
    panelBox(888, y0 + 60, 5.0, 9.5, "metal", PAL.oliveDark, null),
    panelBox(894, y0 + 61, 4.5, 8.5, "roof", PAL.crimson, null),
    panelBox(901, y0 + 61, 9.0, 8.5, "masonry", PAL.oakMid, null),
    panelBox(882, y1 - 24, 34, 20, "masonry", PAL.oakMid, null),
    panelBox(752, y1 - 4, 180, 4, "masonry", PAL.stoneMid, null),
  );

  // 5. FORWARD STARSHIP WORKSHOP (x = 938 .. 1106): mounted shipwright tool board, workbenches & drum
  const workshop = group(
    panelBox(938, y0, 168, h, "cutaway", null, null),
    paneling(940, y0 + 26, 164, h - 26, 16, PAL.hullMid, PAL.hullLit),
    cabinLantern(982, y0 + 22),
    cabinLantern(1058, y0 + 22),
    // Mounted tool board (wrench, hammer, handsaw, calipers, gear & copper coil)
    panelBox(952, y0 + 42, 134, 22, "interior", PAL.hullMid, null),
    flat([[962, y0 + 48], [974, y0 + 58]], 2.2, PAL.mastDk),
    shape(P.circle(962, y0 + 48, 3.2, 8), "metal", PAL.mastMid, null),
    flat([[988, y0 + 48], [988, y0 + 60]], 2.0, PAL.oakShade),
    panelBox(982, y0 + 46, 12, 4.2, "metal", PAL.mastDk, null),
    shape([[1002, y0 + 48], [1024, y0 + 50], [1024, y0 + 56], [1002, y0 + 58]], "metal", PAL.hullLit, null),
    panelBox(998, y0 + 48, 5, 10, "masonry", PAL.oakMid, null),
    strokes([[[1036, y0 + 46], [1031, y0 + 59]], [[1036, y0 + 46], [1042, y0 + 59]]], 1.5, PAL.mastDk),
    shape(P.circle(1056, y0 + 53, 5.6, 10), "metal", PAL.sunGold, null),
    pen(P.circle(1074, y0 + 53, 4.8, 12), 1.5, { tint: PAL.crimson, press: [1, 1] }),
    // Bolted steel workbenches & drum
    panelBox(950, y1 - 24, 56, 6, "metal", PAL.hullOuter, null),
    panelBox(954, y1 - 18, 5, 18, "metal", PAL.mastMid, null),
    panelBox(998, y1 - 18, 5, 18, "metal", PAL.mastMid, null),
    panelBox(958, y1 - 31, 10, 7, "metal", PAL.mastDk, null),
    panelBox(1018, y1 - 24, 58, 6, "metal", PAL.hullOuter, null),
    panelBox(1022, y1 - 18, 5, 18, "metal", PAL.mastMid, null),
    panelBox(1068, y1 - 18, 5, 18, "metal", PAL.mastMid, null),
    barrel(1090, y1, 16, 24, PAL.hullOuter),
  );

  // 6. FORWARD BOW STRUCTURAL CHAIN-LOCKER (strictly contained INSIDE curved bow armor strakes!)
  const bowLocker = group(
    shape([[1110, y0], [1196, y0], [1168, y1], [1110, y1]], "interior", null, "diagonal"),
    strokes(
      [
        [[1124, y0 + 4], [1124, y1 - 4]],
        [[1144, y0 + 4], [1144, y1 - 4]],
        [[1164, y0 + 4], [1156, y1 - 4]],
      ],
      1.0,
      PAL.mastMid,
    ),
    barrel(1134, y1 - 4, 18, 22, PAL.oakShade),
  );

  // Bulkheads with floor-level connecting doorways + split floor-beam band B around open Common Airshaft!
  const dividers = [
    bulkheadWithDoor(376, y0, y1 - 4, 4, 34, "rect", PAL.mastDk),
    bulkheadWithDoor(478, y0, y1 - 4, 4, 34, "rect", PAL.mastDk),
    bulkheadWithDoor(932, y0, y1 - 4, 6, 36, "round", PAL.mastDk),
    bulkheadWithDoor(1106, y0, y1 - 4, 4, 34, "rect", PAL.mastDk),
    // Split Tier 2/3 deck slab around open Common Airshaft (x = 668..746)
    shape([[296, y1], [668, y1], [668, L.t3Top], [306, L.t3Top]], "metal", PAL.bulkheadBand, "cross"),
    shape([[746, y1], [1182, y1], [1172, L.t3Top], [746, L.t3Top]], "metal", PAL.bulkheadBand, "cross"),
    line([[298, y1], [668, y1]], 1.5, "deck"),
    line([[746, y1], [1180, y1]], 1.5, "deck"),
    line([[308, L.t3Top], [668, L.t3Top]], 1.3, "deck"),
    line([[746, L.t3Top], [1170, L.t3Top]], 1.3, "deck"),
  ];

  return group(infirmary, galley, crewsQuarters, narrowRoom, workshop, bowLocker, dividers);
}

// ── Tier 3: Starship Vivarium, Zak's Habitat, Gunnie's Cranny, Cargo Bay & Jibers' Stores ──
function drawLowerHolds(section) {
  const y0 = L.t3Top;
  const y1 = L.t3Bot;
  const h = y1 - y0;

  // 1. STARSHIP VIVARIUM & ZAK'S HABITAT (x = 326 .. 570): glacier cliff, waterfall, filmy trees, dune & dome barrier
  const filmyTree = (bx, by, hTree, lean) => {
    const topX = bx + lean;
    const topY = by - hTree;
    return group(
      pen([[bx, by], [bx + lean * 0.4, by - hTree * 0.55], [topX, topY]], 1.5, { tint: PAL.oakShade, press: [1.0, 0.45] }),
      shape(
        smooth([[topX - 13, topY + 11], [topX - 8, topY - 4], [topX + 2, topY - 7], [topX + 12, topY + 2], [topX + 9, topY + 14], [topX - 4, topY + 13]], 8, true),
        "interior",
        PAL.leafLt,
        null,
      ),
      strokes(
        [
          [[topX - 8, topY + 4], [topX - 11, topY + 15]],
          [[topX + 1, topY - 1], [topX + 3, topY + 12]],
          [[topX + 8, topY + 3], [topX + 11, topY + 14]],
        ],
        0.75,
        PAL.leafDk,
      ),
    );
  };
  const habitat = section["shaggy-animals-habitat"].x;
  const vivarium = group(
    // Strictly tucked inside the curved stern hull armor (x=316 at y=736 curving smoothly to x=424 at y=862)
    shape([[318, y0], [570, y0], [570, y1 - 6], [424, y1 - 6], [372, y1 - 44], [344, y0 + 42]], "cutaway", null, null),
    // Faceted glacier & cliff shelf strictly inside the stern armor strakes!
    shape([[366, y1 - 42], [374, y0 + 44], [398, y0 + 48], [418, y0 + 58], [416, y1 - 14], [396, y1 - 16]], "glass", PAL.skyPortal, null),
    facet([[374, y0 + 44], [398, y0 + 48], [418, y0 + 58], [398, y0 + 68], [386, y1 - 24], [369, y1 - 38]], PAL.sailLit, false),
    shape([[402, y0 + 56], [422, y0 + 60], [420, y1 - 12], [402, y1 - 12]], "masonry", PAL.hullOuter, null),
    // Tumbling waterfall & wave-hatched plunge pool
    shape(
      smooth([[412, y0 + 56], [424, y0 + 59], [431, y0 + 78], [437, y1 - 12], [423, y1 - 12], [419, y0 + 78]], 8, true),
      "water",
      PAL.oceanLit,
      "wave",
    ),
    shape(P.ellipse(430, y1 - 10, 20, 4.6, 13), "water", PAL.oceanMid, "wave"),
    filmyTree(394, y1 - 16, 46, -3),
    filmyTree(410, y1 - 12, 42, 4),
    // Wind-carved yellow desert dune
    shape(smooth([[448, y1 - 6], [466, y1 - 30], [486, y1 - 16], [496, y1 - 6]], 8, true), "masonry", PAL.cargoAmber, null),
    // Domed invisible circular habitat barrier (empty architectural enclosure at rest!)
    shape(arc(habitat, y1 - 6, 35, 52, 180, 360, 17).concat([[habitat + 35, y1 - 6], [habitat - 35, y1 - 6]]), "glass", PAL.glassTint, null),
    line(arc(habitat, y1 - 6, 35, 52, 180, 360, 17), 1.1, "guide"),
    shape(P.ellipse(habitat, y1 - 6, 35, 5.5, 13), "masonry", PAL.stoneMid, null),
  );

  // 2. GUNNIE'S MECHANICAL HIDING CRANNY (x = 574 .. 662)
  // Calm style-native cutaway header (y = 736..782) for engraved "Gunnie's Cranny" label above
  // interlocking shipboard drive cogwheels & warm timber-braced crawlspace nook (NO pink wedge!).
  const gearSpokes = (cx, cy, r, n = 8) =>
    strokes(
      times(n, (i) => {
        const a = (i / n) * Math.PI * 2;
        return [
          [cx + Math.cos(a) * (r * 0.35), cy + Math.sin(a) * (r * 0.35)],
          [cx + Math.cos(a) * (r + 2.4), cy + Math.sin(a) * (r + 2.4)],
        ];
      }),
      1.1,
      PAL.mastDk,
    );
  const cranny = group(
    panelBox(574, y0, 88, h, "cutaway", null, null),
    panelBox(574, y0 + 46, 88, h - 52, "interior", null, "cross"),
    // Interlocking drafted drive cogwheels tucked below the "Gunnie's Cranny" header
    gearSpokes(602, y0 + 66, 15, 10),
    shape(P.circle(602, y0 + 66, 15, 16), "metal", PAL.hullOuter, null),
    shape(P.circle(602, y0 + 66, 5.5, 10), "cutaway", null, null),
    gearSpokes(636, y0 + 64, 11, 8),
    shape(P.circle(636, y0 + 64, 11, 14), "metal", PAL.hullLit, null),
    shape(P.circle(636, y0 + 64, 4.0, 8), "cutaway", null, null),
    flat([[602, y0 + 46], [602, y0 + 84]], 1.8, PAL.mastDk),
    // Timber-braced slanted mechanical crawlspace nook in warm archival buff
    shape([[578, y1 - 6], [578, y0 + 96], [658, y0 + 76], [658, y1 - 6]], "cutaway", PAL.hallLit, null),
    flat([[576, y0 + 96], [660, y0 + 76]], 2.4, PAL.mastDk),
    shape(smooth([[592, y1 - 6], [608, y1 - 15], [634, y1 - 14], [646, y1 - 6]], 8, true), "masonry", PAL.stoneLit, null),
  );

  // 3. ODDS-AND-ENDS CARGO BAY (x = 752 .. 990): style-native cutaway header + open black-bar grillwork platform
  const cargoBay = group(
    panelBox(752, y0, 238, h, "cutaway", null, null),
    paneling(754, y0 + 36, 234, h - 36, 22, PAL.stoneShd),
    ...[818, 882, 946].map((lx) =>
      group(
        panelBox(lx - 7, y0 + 1, 14, 3.6, "metal", PAL.mastDk, null),
        panelBox(lx - 5, y0 + 2, 10, 2.0, "glass", PAL.sunCore, null),
      ),
    ),
    // High open black-bar grillwork catwalk (with no railing!)
    flat([[754, y0 + 36], [986, y0 + 36]], 2.6, PAL.mastDk),
    strokes(times(22, (i) => [[760 + i * 10.5, y0 + 33], [760 + i * 10.5, y0 + 39]]), 1.0, PAL.mastDk),
    // Stacked crates, barrels, translucent sacks, paper banks & lumber
    crate(760, y1 - 6, 32, 26, PAL.oakMid),
    crate(766, y1 - 32, 22, 18, PAL.oakLit),
    crate(796, y1 - 6, 34, 20, PAL.oakShade),
    barrel(846, y1 - 6, 18, 22, PAL.oakMid),
    barrel(866, y1 - 6, 16, 20, PAL.oakShade),
    shape(smooth([[892, y1 - 6], [898, y1 - 28], [918, y1 - 30], [926, y1 - 6]], 8, true), "glass", PAL.glassTint, null),
    shape(smooth([[812, y1 - 6], [834, y1 - 18], [858, y1 - 12], [884, y1 - 6]], 8, true), "interior", PAL.hallCream, null),
    ...times(4, (i) => panelBox(932, y1 - 11 - i * 5.5, 48, 4.4, "masonry", i % 2 ? PAL.oakLit : PAL.oakMid, null)),
    crate(944, y1 - 33, 28, 20, PAL.oakMid),
  );

  // 4. JIBERS' STORES CAMP (x = 994 .. 1142) tucked cleanly inside curved bow armor strakes
  const jibers = group(
    shape([[994, y0], [1162, y0], [1082, y1 - 6], [994, y1 - 6]], "cutaway", null, null),
    barrel(1008, y1 - 6, 18, 26, PAL.hullOuter),
    crate(1022, y1 - 6, 24, 20, PAL.oakMid),
    crate(1024, y1 - 26, 18, 16, PAL.oakShade),
    panelBox(1052, y1 - 24, 18, 18, "metal", PAL.mastMid, null),
    shape(P.flame(1061, y1 - 13, 5.5, 8.5), "roof", "#d47c42", null),
  );

  const dividers = [
    bulkheadWithDoor(570, y0, y1 - 6, 4, 28, "rect", PAL.mastDk),
    bulkheadWithDoor(990, y0, y1 - 6, 4, 34, "rect", PAL.mastDk),
    panelBox(424, y1 - 6, 634, 8, "metal", PAL.bulkheadBand, "cross"),
    line([[424, y1 - 6], [1058, y1 - 6]], 1.4, "deck"),
  ];

  return group(vivarium, cranny, cargoBay, jibers, dividers);
}

function drawInteriorDecks(section) {
  return group(drawUpperTier(section), drawMiddleTier(section), drawLowerHolds(section), drawCommonAirshaft());
}

module.exports = { drawInteriorDecks };
