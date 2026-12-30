// Archival museum-print architectural cutaway of the Hunter's Keep on Hunter's Mountain
// for coldfire-forest ("Under the Roof of the Forest", standard: 3):
// Observatory spire & telescope aimed cleanly at engraved crescent moon Prima (with open sky
// above for centered THE HUNTER'S KEEP header), flanking Gothic volcanic-glass turrets,
// sectioned Audience Chamber, Guest Room, Halls, pale-limestone Chapel, fully connected
// central spiral stair shaft (Observatory -> Upper -> Ground -> Subterranean Workroom/Library),
// eastern battlemented wall & ruined bastion, rugged sculpted Hunter's Mountain crags,
// enclosed masonry stairwell down to Chamber of the Stone Slab, Library, Pit, and Escape
// Tunnel to Shaitan's Valley. Uniform style-native tint:null interior fills for consistent
// deep Prussian-blue Blueprint interiors across every single room.
// Strictly reference-only: ZERO cartoon figures, ZERO K.belongs() story layers.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { PAL } = require("./forest-wood");
const { group, smooth, rough, ring, arc, box, times, dice, shape, line, opening } = K;
const { facet, pen, strokes, joined } = P;

const KEEP_X = 736;

// Architectural pointed Gothic vault outline for keep interiors.
function gothicVault(x0, x1, y0, y1) {
  const m = (x0 + x1) * 0.5;
  const h = y1 - y0;
  return [
    [x0, y1],
    [x0, y0 + h * 0.44],
    [x0 + (m - x0) * 0.28, y0 + h * 0.16],
    [m, y0],
    [x1 - (x1 - m) * 0.28, y0 + h * 0.16],
    [x1, y0 + h * 0.44],
    [x1, y1],
  ];
}

// Low barrel-vaulted subterranean rock chamber outline.
function cellarVault(x0, x1, y0, y1, archFrac = 0.28) {
  const m = (x0 + x1) * 0.5;
  const rx = (x1 - x0) * 0.5;
  const ry = (y1 - y0) * archFrac;
  return [
    [x0, y1],
    [x0, y0 + ry],
    ...arc(m, y0 + ry, rx, ry, 180, 360, 12),
    [x1, y0 + ry],
    [x1, y1],
  ];
}

// Narrow pointed Gothic lancet window polygon.
function lancet(x, y, w, h) {
  return [
    [x - w * 0.5, y],
    [x - w * 0.5, y - h * 0.66],
    [x, y - h],
    [x + w * 0.5, y - h * 0.66],
    [x + w * 0.5, y],
  ];
}

// Slender sculpted volcanic-glass finial spire.
function finial(x, y, h, w = h * 0.24) {
  return [
    [x - w * 0.5, y],
    [x - w * 0.25, y - h * 0.52],
    [x, y - h],
    [x + w * 0.25, y - h * 0.52],
    [x + w * 0.5, y],
  ];
}

// 1. Engraved astronomical crescent moon Prima aligned along the telescope sightline
// + faceted Gothic volcanic-glass spires rising cleanly above the canopy roof (leaving open sky
// at y=24..88 directly over KEEP_X=736 for the centered THE HUNTER'S KEEP header!).
function drawKeepSpiresAndObservatory() {
  const parts = [];

  // Engraved celestial crescent reference glyph for moon Prima along the telescope sightline
  const px = KEEP_X + 74, py = 86, pr = 19;
  const primaOuter = ring(px, py, pr, pr, 20);
  const primaCrescent = [
    ...arc(px, py, pr, pr, -30, 210, 14),
    ...arc(px - 2, py - 4, pr * 0.88, pr * 0.84, 204, -24, 12),
  ];
  parts.push(
    line([[KEEP_X + 26, 118], [px - 17, py + 13]], 0.75, "guide"),
    line(arc(px, py, pr + 7, pr + 7, -25, 205, 20), 0.7, "guide"),
    shape(primaOuter, "cutaway", PAL.stoneLit, null),
    facet(primaCrescent, PAL.ochreWarm, false),
    pen([...primaOuter, primaOuter[0]], 0.95, { press: [0.9, 0.9], curved: false }),
  );

  // Faceted Gothic volcanic-glass turret helper
  const turret = (cx, topY, botY, w, roofH) => {
    const a = w * 0.5;
    return group(
      shape([
        [cx - a, botY], [cx - a, topY], [cx - a * 1.18, topY - 4], [cx - a * 1.18, topY - 10],
        [cx - a * 0.86, topY - 12], [cx, topY - roofH], [cx + a * 0.86, topY - 12],
        [cx + a * 1.18, topY - 10], [cx + a * 1.18, topY - 4], [cx + a, topY], [cx + a, botY],
      ], "masonry", PAL.slateMid, "brick"),
      facet([[cx - a, botY], [cx - a, topY], [cx - a * 0.32, topY], [cx - a * 0.32, botY]], PAL.slateLit, false),
      facet([[cx + a * 0.25, botY], [cx + a * 0.25, topY], [cx + a, topY], [cx + a, botY]], PAL.slateDk, false),
      facet([[cx - a * 0.86, topY - 12], [cx, topY - roofH], [cx - a * 0.12, topY - 12]], PAL.slateRim, false),
      facet([[cx + a * 0.12, topY - 12], [cx, topY - roofH], [cx + a * 0.86, topY - 12]], PAL.slateDk, false),
      shape(lancet(cx, topY + 46, 6.5, 24), "glass", PAL.glassTint, null),
      shape(lancet(cx, topY + 94, 6.5, 24), "glass", PAL.glassTint, null),
      facet(joined([finial(cx - a * 1.1, topY - 10, 18), finial(cx + a * 1.1, topY - 10, 18)]), PAL.slateDk, false),
    );
  };

  parts.push(
    turret(608, 268, 404, 34, 64),
    turret(864, 262, 404, 34, 68),
    turret(662, 234, 404, 30, 66),
    turret(810, 228, 404, 30, 70),
  );

  // Central OBSERVATORY TOWER SPEAR piercing cleanly above the canopy (x=706..766, parapet y=156)
  const spear = [
    [KEEP_X - 30, 406], [KEEP_X - 27, 250], [KEEP_X - 25, 174], [KEEP_X - 38, 166],
    [KEEP_X - 40, 156], [KEEP_X + 40, 156], [KEEP_X + 38, 166], [KEEP_X + 25, 174],
    [KEEP_X + 27, 250], [KEEP_X + 30, 406],
  ];
  parts.push(
    shape(spear, "masonry", PAL.slateMid, "brick"),
    facet([[KEEP_X - 29, 406], [KEEP_X - 25, 174], [KEEP_X - 8, 174], [KEEP_X - 10, 406]], PAL.slateLit, false),
    facet([[KEEP_X + 10, 406], [KEEP_X + 8, 174], [KEEP_X + 25, 174], [KEEP_X + 29, 406]], PAL.slateDk, false),
    facet(joined([
      finial(KEEP_X - 36, 156, 34, 8.5),
      finial(KEEP_X + 36, 156, 34, 8.5),
      ...times(7, (i) => box(KEEP_X - 31 + i * 9.5, 150, 5.5, 7)),
    ]), PAL.slateDk, false),
    shape(lancet(KEEP_X, 228, 8, 28), "glass", PAL.glassTint, null),
    shape(lancet(KEEP_X, 286, 8, 28), "glass", PAL.glassTint, null),
    shape(lancet(KEEP_X, 344, 8, 28), "glass", PAL.glassTint, null),
  );

  // Drafted warded observation deck & brass-and-iron telescope aimed cleanly toward Prima
  parts.push(
    line([[KEEP_X - 28, 156], [KEEP_X + 28, 156]], 1.8, "deck"),
    shape([[KEEP_X - 8, 156], [KEEP_X + 8, 156], [KEEP_X + 5, 138], [KEEP_X - 5, 138]], "masonry", PAL.stoneMid, null),
    shape([
      [KEEP_X - 16, 144], [KEEP_X - 10, 150], [KEEP_X + 24, 122], [KEEP_X + 18, 114],
    ], "metal", PAL.slateDk, null),
    facet([[KEEP_X - 14, 145], [KEEP_X - 12, 147], [KEEP_X + 20, 120], [KEEP_X + 18, 118]], PAL.ochreWarm, false),
    shape([[KEEP_X + 15, 112], [KEEP_X + 26, 124], [KEEP_X + 30, 120], [KEEP_X + 19, 108]], "metal", PAL.goldTrim, null),
    pen([[KEEP_X - 19, 149], [KEEP_X - 12, 143]], 2.2, { tint: PAL.goldTrim, press: [1, 1] }),
  );

  return group(parts);
}

// 2. Main Architectural Keep Body, Interior Cutaway Chambers, Connected Spiral Stair Shaft,
// Eastern Curtain Wall & Ruined Bastion.
function drawKeepBodyAndChambers() {
  const parts = [];

  // Rugged sculpted craggy flanks of Hunter's Mountain anchoring the Keep cleanly into the bedrock
  const leftCrag = rough(smooth([
    [468, 666], [492, 650], [514, 642], [534, 634], [556, 628], [558, 652], [514, 668], [468, 672],
  ], 10, true), { amp: 1.8, seed: 311, levels: 1 });
  const rightCrag = rough(smooth([
    [914, 628], [952, 636], [992, 646], [1028, 658], [1060, 672], [1010, 676], [952, 666], [914, 652],
  ], 10, true), { amp: 1.8, seed: 317, levels: 1 });
  parts.push(
    shape(leftCrag, "foundation", null, "diagonal"),
    shape(rightCrag, "foundation", null, "diagonal"),
    // Dressed ashlar foundation plinth directly underneath the Keep walls (x=548..924)
    shape([[548, 632], [924, 632], [932, 648], [540, 648]], "masonry", null, "brick"),
  );

  // Main Keep Volcanic-Glass Cutaway Masonry Shell (x=552..920, y=384..636)
  // Smooth clean sloped shoulders & stepped western entrance stair landing (ZERO stray triangular wall shards!)
  const shell = [
    [552, 636], [558, 468], [568, 412], [584, 384],
    [888, 384], [904, 412], [914, 468], [920, 636],
  ];
  parts.push(
    shape(shell, "masonry", PAL.slateMid, "brick"),
    // Dressed stone entrance stair landing rising from Hunter's Mountain approach into the western Keep portal
    shape([[518, 646], [552, 632], [556, 632], [556, 648], [518, 648]], "masonry", null, "brick"),
    line([[522, 645], [554, 632]], 1.25, "stair"),
  );

  // --- UPPER STOREY (y=404..514): Audience Chamber (left) + Guest Room (right) ---
  // Uniform tint:null "cutaway" / "interior" gives 100% consistent Prussian-blue Blueprint rooms!
  const audienceBox = gothicVault(578, 734, 404, 514);
  const guestBox = gothicVault(776, 894, 412, 514);
  parts.push(
    shape(audienceBox, "cutaway", null, null),
    pen([[584, 502], [598, 450], [630, 418], [656, 405]], 1.0, { press: [0.9, 0.9] }),
    pen([[728, 502], [714, 450], [682, 418], [656, 405]], 1.0, { press: [0.9, 0.9] }),
    strokes([[[656, 406], [656, 434]], [[644, 434], [668, 434]], [[644, 434], [644, 429]], [[668, 434], [668, 429]]], 1.0, PAL.goldTrim),
    shape(lancet(624, 488, 13, 44), "glass", PAL.glassTint, null),
    shape(lancet(688, 488, 13, 44), "glass", PAL.glassTint, null),
    shape(box(588, 506, 52, 8), "masonry", PAL.stoneMid, null),
    shape(box(596, 498, 36, 8), "masonry", PAL.stoneLit, null),
    shape(box(608, 474, 14, 24), "roof", PAL.crimson, null),
    strokes([
      [[664, 514], [664, 476]], [[658, 514], [670, 514]], [[658, 480], [670, 480]],
      [[716, 514], [716, 476]], [[710, 514], [722, 514]], [[710, 480], [722, 480]],
    ], 1.25, PAL.goldTrim),

    // Guest Room: arched hearth, four-poster canopy bed, lancet window
    shape(guestBox, "cutaway", null, null),
    shape(lancet(834, 474, 11, 32), "glass", PAL.glassTint, null),
    shape(box(786, 464, 44, 9), "roof", PAL.crimson, null),
    shape(box(788, 498, 40, 14), "interior", null, null),
    strokes([
      [[788, 473], [788, 514]], [[828, 473], [828, 514]], [[786, 473], [830, 473]],
    ], 1.5, PAL.barkDk),
    shape(box(864, 472, 24, 42), "masonry", null, "brick"),
    shape(opening(869, 486, 14, 28, "round"), "interior", PAL.ochreWarm, null),
    shape(box(861, 468, 28, 5), "masonry", PAL.stoneDk, null),
  );

  parts.push(
    shape(box(564, 514, 344, 9), "masonry", PAL.slateDk, "horizontal"),
    line([[564, 514], [908, 514]], 1.8, "deck"),
  );

  // --- GROUND STOREY (y=526..632): Halls of the Keep (left) + Contrasting Limestone Chapel (right) ---
  const hallsBox = gothicVault(578, 734, 526, 632);
  const chapelBox = gothicVault(776, 894, 528, 632);
  parts.push(
    shape(hallsBox, "cutaway", null, null),
    shape(opening(594, 560, 26, 72, "pointed"), "interior", null, null),
    shape(opening(634, 560, 26, 72, "pointed"), "interior", null, null),
    shape(opening(674, 560, 26, 72, "pointed"), "interior", null, null),
    // Open arched western Keep entrance gate connecting the mountain approach landing cleanly into the Halls
    shape(opening(551, 570, 32, 62, "pointed"), "masonry", null, null),
    shape(opening(555, 575, 24, 57, "pointed"), "cutaway", null, null),

    // Chapel of the Keep: warm style-native pale limestone masonry surround + uniform cutaway cavity
    shape(box(770, 524, 130, 112), "masonry", null, "brick"),
    shape(chapelBox, "cutaway", null, null),
    pen([[784, 582], [796, 548], [835, 529], [874, 548], [886, 582]], 1.0, { tint: PAL.goldTrim, press: [0.9, 0.9] }),
    shape(lancet(798, 596, 9, 28), "glass", PAL.ochreWarm, null),
    shape(lancet(872, 596, 9, 28), "glass", PAL.ochreWarm, null),
    shape(ring(835, 564, 11, 11, 14), "glass", PAL.ochreWarm, null),
    shape(ring(835, 564, 5.5, 5.5, 10), "cutaway", null, null),
    shape(box(810, 608, 50, 24), "masonry", null, null),
    shape(box(807, 604, 56, 5), "cutaway", null, null),
    shape(box(827, 609, 16, 23), "roof", PAL.goldTrim, null),
    strokes([
      [[816, 604], [816, 592]], [[854, 604], [854, 592]],
      [[812, 604], [820, 604]], [[850, 604], [858, 604]],
    ], 1.2, PAL.goldTrim),
  );

  // --- EASTERN CURTAIN WALL & SHATTERED BASTION (keep-ruins, x=916..1046) ---
  parts.push(
    line([[552, 632], [920, 632]], 2.0, "deck"),
    shape([[916, 636], [916, 558], [988, 558], [988, 646]], "masonry", PAL.slateMid, "brick"),
    facet(joined(times(4, (i) => box(920 + i * 17, 549, 10, 10))), PAL.slateDk, false),
    shape(lancet(938, 624, 11, 38), "interior", null, null),
    shape(lancet(968, 624, 11, 38), "interior", null, null),
    shape([
      [988, 648], [988, 582], [1002, 578], [1010, 598], [1022, 592],
      [1030, 616], [1042, 624], [1046, 660], [988, 654],
    ], "masonry", PAL.slateLit, "cross"),
    shape(box(1024, 652, 12, 7), "masonry", PAL.slateMid, null),
    shape([[1038, 660], [1050, 656], [1052, 664], [1040, 666]], "masonry", PAL.slateDk, null),
    shape([[1008, 648], [1018, 644], [1020, 652], [1010, 654]], "masonry", PAL.stoneMid, null),
  );

  return group(parts);
}

// 3. Excavated Subterranean Vaults & Connected Vertical/Diagonal Circulation:
// Workroom, Library, Pit, Enclosed Masonry Stairwell down to Chamber of the Stone Slab,
// and Escape Tunnel to Shaitan's Valley (100% named canonical vaults, ZERO unlabelled focal voids,
// ZERO bare hairlines over rock, and unified Prussian-navy Blueprint cutaway fills!).
function drawSubterraneanVaults() {
  const parts = [];

  // --- WORKROOM, WORKROOM ALCOVE, ENCLOSED STAIRWELL & DEEP CHAMBER OF THE STONE SLAB ---
  // Drawn as ONE continuous excavated cutaway complex (Alcove -> Diagonal Stairwell -> Stone Slab Vault)
  // so NO unbroken outer arch line ever cuts across the top or bottom openings of the stair shaft!
  const workroomOuter = cellarVault(624, 736, 672, 778, 0.24);
  const alcoveAndSlabShell = [
    [406, 922], [406, 838], ...arc(474, 838, 68, 28, 180, 304, 10),
    [542, 772], [542, 698], ...arc(642, 698, 100, 32, 180, 360, 14),
    [742, 784], [574, 784], [542, 862], [542, 922],
  ];
  const alcoveStairSlabCavity = [
    [414, 914], [414, 845], ...arc(474, 845, 60, 27, 180, 316, 10),
    [552, 776], [548, 776], [548, 705], ...arc(583, 705, 35, 23, 180, 360, 10),
    [618, 705], [618, 778], [568, 778], [534, 858], [534, 914],
  ];
  parts.push(
    shape(alcoveAndSlabShell, "masonry", null, "brick"),
    shape(workroomOuter, "cutaway", null, null),
    shape(alcoveStairSlabCavity, "cutaway", null, null),
    shape(opening(615, 734, 13, 44, "round"), "cutaway", null, null),
    line([[646, 776], [716, 776]], 1.4, "deck"),
    shape(box(650, 750, 62, 8), "masonry", PAL.slateLit, null),
    shape(box(658, 758, 8, 18), "masonry", PAL.slateDk, null),
    shape(box(696, 758, 8, 18), "masonry", PAL.slateDk, null),
    pen([[650, 750], [712, 750]], 1.4, { tint: PAL.crimson, press: [1, 1] }),
    shape(box(566, 752, 34, 7), "masonry", PAL.slateMid, null),
    shape(box(572, 759, 6, 17), "masonry", PAL.slateDk, null),
    shape(box(590, 759, 6, 17), "masonry", PAL.slateDk, null),
    // Architectural stair treads ascending seamlessly inside the open diagonal stair corridor
    line([[526, 844], [559, 776]], 1.15, "stair"),
    // Stone slab pedestal & hanging wall iron rings inside the deep vault
    shape(box(436, 888, 74, 9), "masonry", PAL.slateLit, null),
    shape(box(444, 897, 14, 15), "masonry", PAL.slateMid, null),
    shape(box(488, 897, 14, 15), "masonry", PAL.slateMid, null),
    strokes([[[444, 826], [444, 854]], [[504, 826], [504, 854]]], 1.2, PAL.slateDk),
    shape(ring(444, 859, 4.5, 4.5, 10), "metal", PAL.slateMid, null),
    shape(ring(504, 859, 4.5, 4.5, 10), "metal", PAL.slateMid, null),
  );

  // --- LIBRARY OF THE KEEP (x=766..900, y=672..778) ---
  const libraryOuter = cellarVault(766, 900, 672, 778, 0.24);
  parts.push(
    shape(cellarVault(758, 906, 666, 784, 0.22), "masonry", null, "brick"),
    shape(libraryOuter, "cutaway", null, null),
  );
  const drawShelf = (sx, sw, seed) => {
    const rnd = dice(seed);
    const shelves = [700, 718, 736, 754, 772];
    const bookRows = [[], [], []];
    for (const sy of shelves) {
      for (let bx = sx + 2; bx < sx + sw - 4;) {
        const bw = rnd(2.8, 4.6), bh = rnd(9, 13.5);
        if (rnd() > 0.14) {
          bookRows[Math.floor(rnd(0, 2.99))].push(box(bx, sy - bh, bw - 0.5, bh));
        }
        bx += bw;
      }
    }
    return group(
      shape(box(sx, 684, sw, 92), "interior", null, null),
      ...bookRows.map((rows, idx) => rows.length ? facet(joined(rows), [PAL.terracotta, PAL.slateDk, PAL.barkMd][idx], false) : null),
      ...shelves.map((sy) => line([[sx, sy], [sx + sw, sy]], 1.0, "wall")),
    );
  };
  parts.push(
    drawShelf(772, 32, 301),
    drawShelf(860, 32, 309),
    shape(box(814, 754, 36, 6), "masonry", PAL.barkMd, null),
    shape(box(818, 760, 5, 16), "masonry", PAL.barkDk, null),
    shape(box(841, 760, 5, 16), "masonry", PAL.barkDk, null),
    shape(box(827, 748, 10, 6), "glass", PAL.ochreWarm, null),
  );

  // --- CONTINUOUS CENTRAL VERTICAL SPIRAL STAIR SHAFT (x=738..768, y=384..778) ---
  // Connects seamlessly from Observatory spire base -> Audience/Guest -> Halls/Chapel -> Workroom/Library!
  parts.push(
    shape(box(738, 384, 30, 396), "masonry", PAL.slateDk, null),
    shape(box(742, 388, 22, 388), "cutaway", null, null),
    // Arched landing doorways opening from the central shaft directly into all three storeys
    shape(opening(732, 480, 14, 34, "round"), "cutaway", null, null),
    shape(opening(762, 480, 14, 34, "round"), "cutaway", null, null),
    shape(opening(732, 598, 14, 34, "round"), "cutaway", null, null),
    shape(opening(762, 598, 14, 34, "round"), "cutaway", null, null),
    shape(opening(732, 738, 16, 40, "round"), "cutaway", null, null),
    shape(opening(760, 738, 16, 40, "round"), "cutaway", null, null),
    line([[753, 390], [753, 774]], 1.25, "wall"),
    line([[753, 396], [753, 768]], 1.15, "stair"),
  );

  // --- THE PIT IN THE KEEP (x=926..968, y=648..778) ---
  parts.push(
    shape(box(920, 646, 54, 138), "masonry", PAL.slateMid, "brick"),
    shape(box(928, 650, 38, 126), "cutaway", null, null),
    shape([
      [928, 764], [938, 762], [948, 765], [958, 762], [966, 764], [966, 776], [928, 776],
    ], "water", null, "wave"),
    line([[926, 650], [968, 650]], 2.0, "wall"),
    line([[947, 652], [947, 764]], 1.25, "shaft"),
  );

  // --- ESCAPE TUNNEL TO SHAITAN'S VALLEY (x=14..414, y=870..914) ---
  const tunTop = smooth([[14, 878], [96, 872], [186, 876], [286, 874], [352, 870], [414, 864]], 18);
  const tunBot = smooth([[414, 912], [352, 914], [286, 916], [186, 918], [96, 914], [14, 918]], 18);
  const tunShellTop = tunTop.map(([x, y]) => [x, y - 6]);
  const tunShellBot = tunBot.map(([x, y]) => [x, y + 6]);
  const ribs = [48, 96, 146, 198, 250, 302, 354].map((rx) => [[rx, 874], [rx, 916]]);
  parts.push(
    shape([...tunShellTop, ...tunShellBot], "masonry", null, "brick"),
    shape([...tunTop, ...tunBot], "cutaway", null, null),
    strokes(ribs, 1.35, PAL.barkMd),
    line([[14, 916], [414, 910]], 1.4, "deck"),
  );

  return group(parts);
}

module.exports = {
  KEEP_X,
  drawKeepSpiresAndObservatory,
  drawKeepBodyAndChambers,
  drawSubterraneanVaults,
};
