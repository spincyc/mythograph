// Stratified archival limestone bedrock & unified subterranean imperial palace shell
// plus Tiers 1 & 2 of House Absolute in Mythograph's shared museum-print style
// (Folio, Blueprint, Ink — strictly reference-only, ZERO cast figures, ZERO sawtooth zigzags!).
// Round 2 refinements:
// - Well of Green Chimes: carved stair clear of 'Green', grounded solidly on cavern platform,
//   hanging verdigris chimes suspended from arched bronze beam (ZERO rectangular box!)
// - Picture Gallery & Hypogeum Abscititious: upgraded engraved architectural compositions &
//   4 genuinely varied classical vessels on stone plinths
// - Hypogeum Apotropaic cleanly partitioned from Antechamber by thick masonry wall + doorway arch
// - Solid engraved architectural stepped masonry staircases (archStairFlight) replacing zigzags
// - Thecla's Mirrored Chamber opened via arched passage into Secret House; Secret House cleanly
//   linked to Arched Loggia via arched doorway (no projecting white tab); eastern hillock shaft
//   capped cleanly into Secret House landing (no awkward dead-end thin blue strip!)
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const {
  PAL,
  ROOMS,
  groundY,
  chamberFrame,
  archStairFlight,
  verticalStairShaft,
  flutedColumn,
  palaceLamp,
  marbleMonument,
} = require("./house-absolute-pal");
const { group, smooth, rough, ring, arc, box, times, dice, shape, line, opening } = K;
const { facet, pen, strokes, joined } = P;

// Stratified archival bedrock cutaway & unified masonry palace backing with continuous floor plates
// and architectural stairwell shafts.
function drawSubterraneanBedrock() {
  const top = times(71, (i) => [i * 20, groundY(i * 20) + 12]);
  const midStratum = smooth([[0, 444], [260, 438], [560, 448], [860, 440], [1160, 448], [1400, 442]], 36);
  const deepStratum = smooth([[0, 646], [300, 652], [660, 642], [1000, 650], [1260, 644], [1400, 650]], 36);

  const courseLines = [];
  for (let cy = 304; cy <= 936; cy += 28) {
    courseLines.push([[46, cy], [1372, cy]]);
  }

  // Continuous dressed limestone entablatures uniting all subterranean levels into ONE palace
  const tierBands = [
    shape(box(194, 412, 1170, 4.5), "masonry", null, null),
    shape(box(194, 458, 1170, 4.0), "masonry", null, null),
    shape(box(164, 612, 598, 4.5), "masonry", null, null),
    shape(box(906, 622, 462, 4.5), "masonry", null, null),
    shape(box(164, 658, 1204, 4.0), "masonry", null, null),
  ];

  // Architectural connecting stair shafts & concealed Secret House passages embedded in the stone mass
  const connectingCorridors = group(
    // 1. Concealed Second House passage rising from Chamber of the Picture (x=834) up to Vatic Fountain hillock (x=848)
    shape(box(834, 344, 24, 38), "interior", null, null),
    verticalStairShaft(848, 254, 380, 12),
    // 2. Concealed Second House stair descending from Chamber of the Picture (x=834) into Secret House (x=932)
    shape(box(834, 414, 108, 16), "interior", null, null),
    verticalStairShaft(932, 414, 466, 12),
    // 3. Eastern hillock stair descending from Obelisk entrance (x=1363) cleanly into the horizontal tunnel (y=418..434 -> x=1089)
    //    leading into Secret House (cleanly capped inside the tunnel — zero dead-end strip below!)
    verticalStairShaft(1363, 246, 424, 12),
    shape(box(1078, 418, 291, 16), "interior", null, null),
    verticalStairShaft(1089, 418, 466, 12),
    // 4. Concealed Secret House corridor dropping from Secret House floor (x=938), running horizontally
    //    below Thecla's chamber (y=636..654), and descending cleanly at x=726 (clear of warning bells!) into Hypogeum Amaranthine!
    verticalStairShaft(938, 616, 654, 14),
    shape(box(718, 636, 228, 18), "interior", null, null),
    verticalStairShaft(726, 636, 668, 14),
  );

  return group(
    shape([...top, [1400, 960], [0, 960]], "foundation", PAL.rockCrust, "diagonal"),
    shape([...midStratum, [1400, 960], [0, 960]], "foundation", PAL.rockDeep, "cross"),
    shape([...deepStratum, [1400, 960], [0, 960]], "foundation", null, "horizontal"),
    // Unified buried palace masonry enclosure (style-native tint: null so Blueprint titles stay razor-sharp white!)
    shape(box(44, 294, 904, 168), "masonry", null, "brick"),
    shape(box(952, 294, 422, 168), "masonry", null, "brick"),
    shape(box(44, 462, 718, 476), "masonry", null, "brick"),
    shape(box(766, 462, 608, 476), "masonry", null, "brick"),
    strokes(courseLines, 0.35, PAL.stoneDk),
    ...tierBands,
    connectingCorridors,
  );
}

// 1. WELL OF GREEN CHIMES (Far Left Chasm: x = 46..184, y = 264..548)
// Carved stone stair hugs far-left wall well clear of "Green", lands solidly on floor platform,
// and chimes hang cleanly from an arched bronze suspension beam (ZERO rectangular bounding box!).
function drawWellOfGreenChimes() {
  const { x, y, w, h } = ROOMS.greenChimes;
  const floor = y + h;
  const leftWall = rough(
    [[x + 28, y - 4], [x + 14, y + 66], [x + 8, y + 146], [x + 4, y + 224], [x + 14, floor]],
    { amp: 4.0, seed: 111, levels: 1, closed: false },
  );
  const rightWall = rough(
    [[x + w - 26, y - 4], [x + w - 12, y + 72], [x + w - 6, y + 156], [x + w - 2, y + 224], [x + w - 4, floor]],
    { amp: 4.0, seed: 112, levels: 1, closed: false },
  );
  const cavernPoly = [...leftWall, ...rightWall.slice().reverse()];

  const rimMonuments = [
    marbleMonument(x + 20, y - 2, 0.22),
    marbleMonument(x + 36, y - 4, 0.2),
    marbleMonument(x + w - 34, y - 4, 0.2),
    marbleMonument(x + w - 18, y - 2, 0.22),
  ];

  // Carved winding rock-cut stair hugging far-left cavern wall (x=66..58, completely clear of 'Green' at x=128!)
  // descending solidly onto the carved stone cavern floor platform at y=534!
  const stairRailA = smooth([[x + 28, y + 8], [x + 18, y + 78], [x + 15, y + 154], [x + 16, y + 224], [x + 28, floor - 14]], 12);
  const stairRailB = smooth([[x + 37, y + 8], [x + 27, y + 78], [x + 24, y + 154], [x + 25, y + 224], [x + 38, floor - 14]], 12);
  const stepRungs = times(28, (i) => {
    const t = (i + 1) / 29;
    return [P.along(stairRailA, t).at, P.along(stairRailB, t).at];
  });

  const fungi = [
    [x + 18, y + 178, 3.0], [x + 22, y + 214, 2.6],
    [x + w - 18, y + 166, 2.8], [x + w - 20, y + 204, 3.2],
  ];

  // Arched sculpted bronze chime suspension beam & hanging verdigris gongs (ZERO rectangular frame!)
  const gx = x + w * 0.56, gy = y + 166;
  const gongs = [
    [gx - 19, gy + 36, 7.8, 11.2],
    [gx, gy + 48, 11.2, 15.0],
    [gx + 19, gy + 34, 7.6, 10.8],
    [gx - 10, gy + 72, 8.8, 12.2],
    [gx + 11, gy + 69, 8.4, 11.6],
  ];
  const chimeBeam = arc(gx, gy + 16, 30, 14, 195, 345, 12);

  return group(
    shape(cavernPoly, "cutaway", null, null),
    // Solid carved stone floor & landing platform bridging stair foot cleanly to the oak-and-bronze door
    shape(box(x + 12, floor - 14, w - 16, 14), "masonry", PAL.stoneMid, "brick"),
    line([[x + 12, floor - 14], [x + w - 4, floor - 14]], 1.4, "deck"),
    // Rock-cut descending stone steps grounded on the floor platform
    shape([...stairRailA, ...stairRailB.slice().reverse()], "masonry", PAL.stoneLit, null),
    strokes(stepRungs, 0.7, PAL.stoneDk),
    ...fungi.map(([fx, fy, fr], i) =>
      shape(ring(fx, fy, fr, fr * 0.7, 7 + (i % 3)), "glass", PAL.verdigrisLit, null),
    ),
    // Curved sculpted bronze chime beam & hanging hammered verdigris gongs
    pen(chimeBeam, 2.0, { tint: PAL.verdigrisDk, press: [1, 1] }),
    ...gongs.map(([cx, cy, rx, ry], gi) =>
      group(
        pen([[cx, gy + 6 + Math.abs(cx - gx) * 0.2], [cx, cy - ry]], 0.75, { tint: PAL.verdigrisDk, curved: false }),
        shape(ring(cx, cy, rx, ry, 11 + (gi % 3)), "metal", PAL.verdigrisMid, null),
        facet(ring(cx - 1.5, cy - 1.5, rx * 0.62, ry * 0.62, 9), PAL.verdigrisLit, false),
        shape(ring(cx, cy, rx * 0.24, ry * 0.24, 7), "metal", PAL.ochreGold, null),
      ),
    ),
    // Arched oak-and-bronze doorway seated solidly ON the cavern floor platform opening into Hypogeum Apotropaic
    shape(box(x + w - 8, floor - 52, 30, 52), "interior", null, null),
    shape(opening(x + w - 6, floor - 50, 22, 46, "round"), "roof", PAL.barkMd, null),
    strokes([[[x + w - 4, floor - 30], [x + w + 14, floor - 30]], [[x + w - 4, floor - 16], [x + w + 14, floor - 16]]], 1.1, PAL.verdigrisDk),
    ...rimMonuments,
  );
}

// 2. UPPER PICTURE GALLERY (x = 204..622, y = 298..408)
// Upgraded museum-grade architectural framed paintings & 4 distinct classical vessels on plinths!
function drawPictureGallery() {
  const { x, y, w, h } = ROOMS.pictureGallery;
  const floor = y + h;
  const framed = (px, py, pw, ph, bg, art) =>
    group(
      shape(box(px - 2.6, py - 2.6, pw + 5.2, ph + 5.2), "metal", PAL.ochreGold, null),
      shape(box(px, py, pw, ph), "interior", bg, null),
      art,
    );

  // Canvas 1: Classical stepped citadel towers & arched aqueduct in perspective
  const p1 = framed(
    x + 56, y + 36, 40, 44, PAL.mirrorWash,
    group(
      shape([[x + 56, y + 70], [x + 96, y + 70], [x + 96, y + 80], [x + 56, y + 80]], "masonry", PAL.stoneMid, null),
      shape(opening(x + 60, y + 71, 8, 9, "round"), "cutaway", PAL.hallCream, null),
      shape(opening(x + 72, y + 71, 8, 9, "round"), "cutaway", PAL.hallCream, null),
      shape(opening(x + 84, y + 71, 8, 9, "round"), "cutaway", PAL.hallCream, null),
      shape([[x + 64, y + 70], [x + 66, y + 48], [x + 70, y + 42], [x + 74, y + 48], [x + 76, y + 70]], "masonry", PAL.stoneLit, null),
      shape([[x + 79, y + 70], [x + 81, y + 54], [x + 87, y + 54], [x + 89, y + 70]], "masonry", PAL.stoneShd, null),
    ),
  );

  // Canvas 2: Arched Gothic cloister colonnade & rose window perspective (zero stick-pawn!)
  const p2 = framed(
    x + 128, y + 34, 44, 46, PAL.amaranthWash,
    group(
      shape(opening(x + 134, y + 40, 32, 40, "pointed"), "cutaway", PAL.hallCream, null),
      shape(opening(x + 141, y + 52, 18, 28, "pointed"), "interior", PAL.stoneMid, null),
      shape(ring(x + 150, y + 47, 4.5, 4.5, 10), "glass", PAL.ochreLit, null),
      strokes([[[x + 146, y + 47], [x + 154, y + 47]], [[x + 150, y + 43], [x + 150, y + 51]]], 0.6, PAL.ochreDk),
    ),
  );

  // Canvas 3: Full-rigged interstellar/tall ship with twin curved sails over wave-hatched sea
  const p3 = framed(
    x + 204, y + 36, 40, 44, PAL.mirrorGlass,
    group(
      shape(smooth([[x + 204, y + 69], [x + 224, y + 66], [x + 244, y + 69], [x + 244, y + 80], [x + 204, y + 80]], 10, true), "water", PAL.waterLit, "wave"),
      shape([[x + 210, y + 68], [x + 238, y + 68], [x + 234, y + 74], [x + 214, y + 74]], "roof", PAL.barkDk, null),
      pen([[x + 220, y + 68], [x + 220, y + 43]], 0.85, { tint: PAL.barkDk, curved: false }),
      pen([[x + 230, y + 68], [x + 230, y + 47]], 0.75, { tint: PAL.barkDk, curved: false }),
      shape([[x + 214, y + 46], [x + 226, y + 46], [x + 227, y + 58], [x + 213, y + 58]], "cutaway", PAL.hallCream, null),
      shape([[x + 225, y + 51], [x + 235, y + 51], [x + 236, y + 61], [x + 224, y + 61]], "cutaway", PAL.hallLit, null),
    ),
  );

  // Canvas 4: Lunar ridge landscape with ringed moon & heraldic gold banner planted on stone cairn (Wolfean icon!)
  const p4 = framed(
    x + 282, y + 34, 46, 46, PAL.mirrorWash,
    group(
      shape(smooth([[x + 282, y + 66], [x + 296, y + 60], [x + 312, y + 64], [x + 328, y + 61], [x + 328, y + 80], [x + 282, y + 80]], 10, true), "masonry", PAL.stoneMid, "diagonal"),
      shape(ring(x + 316, y + 45, 5.2, 5.2, 10), "glass", PAL.chalcedonyLit, null),
      pen(arc(x + 316, y + 45, 9.5, 3.0, -25, 205, 10), 0.7, { tint: PAL.chalcedonyDk }),
      // Carved stone cairn & tall heraldic golden standard
      shape([[x + 293, y + 70], [x + 298, y + 60], [x + 305, y + 60], [x + 310, y + 70]], "masonry", PAL.marbleLit, null),
      pen([[x + 301.5, y + 60], [x + 301.5, y + 41]], 1.1, { tint: PAL.ochreDk, curved: false }),
      shape([[x + 301.5, y + 42], [x + 313, y + 44.5], [x + 311, y + 50], [x + 301.5, y + 50]], "metal", PAL.ochreGold, null),
    ),
  );

  // Canvas 5: Classical domed rotunda & cypress grove beneath rayed sun
  const p5 = framed(
    x + 356, y + 36, 38, 44, PAL.hallLit,
    group(
      shape(ring(x + 375, y + 47, 5.2, 5.2, 10), "roof", PAL.sunDisc, null),
      shape([[x + 356, y + 68], [x + 394, y + 68], [x + 394, y + 80], [x + 356, y + 80]], "interior", PAL.leafDk, null),
      shape(arc(x + 375, y + 63, 9, 8, 180, 360, 10).concat([[x + 384, y + 68], [x + 366, y + 68]]), "masonry", PAL.stoneLit, null),
      shape([[x + 361, y + 68], [x + 363, y + 55], [x + 365, y + 68]], "interior", PAL.leafDk, null),
      shape([[x + 385, y + 68], [x + 387, y + 54], [x + 389, y + 68]], "interior", PAL.leafDk, null),
    ),
  );

  // Four genuinely distinct classical vessel silhouettes on varied carved stone plinths!
  const plinth = (ux, pw = 10, ph = 20) =>
    group(
      shape(box(ux - pw * 0.5, floor - ph, pw, ph), "masonry", PAL.stoneLit, null),
      shape(box(ux - pw * 0.6, floor - ph - 2.5, pw * 1.2, 2.5), "masonry", PAL.marbleLit, null),
    );
  const vessels = group(
    // 1. Tall twin-handled Greek amphora
    plinth(x + 111, 10, 20),
    shape([[x + 109, floor - 22.5], [x + 106, floor - 32], [x + 108, floor - 41], [x + 114, floor - 41], [x + 116, floor - 32], [x + 113, floor - 22.5]], "roof", PAL.tileRoof, null),
    pen([[x + 107, floor - 39], [x + 104, floor - 35], [x + 106.5, floor - 31]], 0.75, { tint: PAL.tileDk }),
    pen([[x + 115, floor - 39], [x + 118, floor - 35], [x + 115.5, floor - 31]], 0.75, { tint: PAL.tileDk }),
    // 2. Wide fluted marble crater basin
    plinth(x + 188, 11, 22),
    shape([[x + 184, floor - 24.5], [x + 180, floor - 35], [x + 196, floor - 35], [x + 192, floor - 24.5]], "masonry", PAL.marbleLit, null),
    shape(box(x + 179, floor - 37.5, 18, 2.6), "metal", PAL.ochreGold, null),
    // 3. Slender ribbed bronze ewer
    plinth(x + 263, 9.5, 20),
    shape([[x + 260, floor - 22.5], [x + 258.5, floor - 31], [x + 261.5, floor - 39], [x + 260, floor - 43], [x + 266, floor - 43], [x + 264.5, floor - 39], [x + 267.5, floor - 31], [x + 266, floor - 22.5]], "metal", PAL.verdigrisMid, null),
    // 4. Lidded alabaster funerary urn
    plinth(x + 342, 10.5, 21),
    shape([[x + 338, floor - 23.5], [x + 336.5, floor - 34], [x + 340, floor - 39], [x + 344, floor - 39], [x + 347.5, floor - 34], [x + 346, floor - 23.5]], "masonry", PAL.stoneMid, null),
    shape([[x + 338, floor - 39], [x + 342, floor - 44], [x + 346, floor - 39]], "metal", PAL.ochreGold, null),
  );

  return group(
    chamberFrame(x, y, w, h, { thick: 6 }),
    shape(box(x, y, w, h), "cutaway", null, null),
    shape(box(x, y, w, 26), "interior", null, null),
    shape(box(x, floor - 10, w, 10), "masonry", PAL.amaranthWash, null),
    line([[x, floor], [x + w, floor]], 1.6, "deck"),
    palaceLamp(x + 110, y + 26, 8),
    palaceLamp(x + 263, y + 26, 8),
    palaceLamp(x + 342, y + 26, 8),
    p1, p2, p3, p4, p5,
    vessels,
    // Clean architectural ceremonial stairwell descending to left Hypogeum Apotropaic upper landing
    shape(box(x + 6, floor, 30, 58), "interior", null, null),
    verticalStairShaft(x + 21, floor, floor + 58, 16),
  );
}

// 3. CHAMBER OF THE PICTURE (Second House, x = 642..834, y = 298..408)
function drawChamberOfThePicture() {
  const { x, y, w, h } = ROOMS.chamberPicture;
  const floor = y + h;
  const trapRoom = [[x, y + 26], [x + w, y + 36], [x + w, floor - 14], [x, floor]];
  const backWall = [[x + w - 42, y + 32], [x + w, y + 36], [x + w, floor - 14], [x + w - 42, floor - 10]];
  return group(
    chamberFrame(x, y, w, h, { thick: 6 }),
    shape(box(x, y, w, h), "masonry", PAL.stoneShd, "diagonal"),
    shape(box(x, y, w, 26), "interior", null, null),
    shape(trapRoom, "cutaway", null, null),
    shape([[x, floor], [x + w, floor - 14], [x + w - 42, floor - 10], [x, floor - 10]], "masonry", PAL.amaranthWash, null),
    shape(backWall, "interior", PAL.hallWarm, null),
    // Metal-wired deceptive doorway linking left directly from Picture Gallery
    shape(box(x - 18, y + 30, 20, h - 30), "interior", null, null),
    strokes(times(7, (i) => [[x - 14, y + 36 + i * 10], [x + 2, y + 36 + i * 10]]), 1.0, PAL.ochreDk),
    // Glass-topped cipher table & tall eclipse cabinet holding the silver mirror-book
    shape(box(x + 84, floor - 30, 36, 4.5), "glass", PAL.mirrorGlass, null),
    shape(box(x + 88, floor - 25.5, 3, 18), "roof", PAL.barkDk, null),
    shape(box(x + 113, floor - 25.5, 3, 18), "roof", PAL.barkDk, null),
    shape(box(x + w - 36, y + 38, 26, 48), "roof", PAL.barkMd, null),
    shape(box(x + w - 33, y + 41, 20, 42), "glass", PAL.chalcedonyMid, null),
    shape(ring(x + w - 23, y + 58, 6.4, 6.4, 12), "metal", PAL.ochreGold, null),
    shape(ring(x + w - 21, y + 58, 4.8, 4.8, 10), "interior", PAL.ironDk, null),
  );
}

// 4. WELL OF ORCHIDS (x = 858..1056, y = 292..416) — tiered sunken floral court grotto
function drawWellOfOrchids() {
  const { x, y, w, h } = ROOMS.wellOrchids;
  const floor = y + h;
  const cx = x + w * 0.5;
  const vine = (vx, vy0, len, blossoms, seed) => {
    const rnd = dice(seed);
    const stem = smooth([[vx, vy0], [vx + rnd(-3.5, 3.5), vy0 + len * 0.45], [vx + rnd(-4, 4), vy0 + len]], 10);
    return group(
      pen(stem, 0.95, { tint: PAL.leafDk }),
      ...blossoms.map(([t, tint], bi) => {
        const bx = vx + (bi % 2 ? 3 : -3), by = vy0 + len * t;
        return group(
          shape(P.leaf([bx, by], [bx - 6.2, by - 2.0], 2.8), "interior", tint, null),
          shape(P.leaf([bx, by], [bx + 6.2, by - 1.6], 2.8), "interior", tint, null),
          shape(ring(bx, by + 1, 2.0, 1.8, 6), "metal", PAL.ochreGold, null),
        );
      }),
    );
  };
  return group(
    chamberFrame(x, y, w, h, { thick: 6 }),
    shape(box(x, y, w, h), "cutaway", null, null),
    shape([[cx - 56, y - 30], [cx + 56, y - 30], [cx + 62, floor - 14], [cx - 62, floor - 14]], "cutaway", null, null),
    shape(box(x + 4, y + 48, 26, 5), "masonry", PAL.stoneLit, null),
    shape(box(x + w - 30, y + 48, 26, 5), "masonry", PAL.stoneLit, null),
    shape(opening(x + 7, y + 14, 20, 34, "round"), "interior", null, null),
    shape(opening(x + w - 27, y + 14, 20, 34, "round"), "interior", null, null),
    shape(box(x, floor - 14, w, 14), "masonry", PAL.stoneLit, null),
    flutedColumn(x + 32, y + 32, floor - 14, 7.0),
    flutedColumn(x + w - 32, y + 32, floor - 14, 7.0),
    shape(box(cx - 34, floor - 20, 68, 8), "masonry", PAL.marbleLit, null),
    shape(smooth([[cx - 30, floor - 19], [cx, floor - 17], [cx + 30, floor - 19], [cx + 28, floor - 13], [cx - 28, floor - 13]], 10, true), "water", null, "wave"),
    strokes([[[cx, floor - 20], [cx, floor - 48]], [[cx, floor - 34], [cx - 12, floor - 21]], [[cx, floor - 34], [cx + 12, floor - 21]]], 0.9, PAL.waterMid),
    vine(x + 14, y + 50, 50, [[0.24, PAL.heliotropeLit], [0.56, PAL.plumMid], [0.88, PAL.amaranthLit]], 311),
    vine(x + 25, y + 52, 40, [[0.32, PAL.plumMid], [0.76, PAL.heliotropeLit]], 313),
    vine(x + w - 14, y + 50, 50, [[0.24, PAL.heliotropeLit], [0.58, PAL.amaranthLit], [0.9, PAL.plumMid]], 317),
    vine(x + w - 25, y + 52, 40, [[0.32, PAL.plumMid], [0.74, PAL.heliotropeLit]], 319),
  );
}

// 5. VAULTED UPPER CHAMBERS: Hypogeum Abscititious & Hypotherm Classis
// Upgraded with carved classical marble socle & Phoenix heraldic relief tablet (no stick pawns!).
function drawEstimatedUpperVaults() {
  const ab = ROOMS.abscititious;
  const hy = ROOMS.hypotherm;
  const abFloor = ab.y + ab.h;
  return group(
    // HYPOGEUM ABSCITITIOUS (round-arched alcove with fluted socle, laurelled bust profile & framed Phoenix tablet)
    shape(opening(ab.x, ab.y, ab.w, ab.h, "round"), "masonry", null, "brick"),
    shape(opening(ab.x + 6, ab.y + 6, ab.w - 12, ab.h - 11, "round"), "cutaway", null, null),
    // Fluted marble pedestal & sculpted classical imperial bust socle
    flutedColumn(ab.x + 34, abFloor - 30, abFloor - 5, 11),
    shape(
      [[ab.x + 24, abFloor - 30], [ab.x + 26, abFloor - 38], [ab.x + 31, abFloor - 40], [ab.x + 31, abFloor - 47], [ab.x + 37, abFloor - 47], [ab.x + 37, abFloor - 40], [ab.x + 42, abFloor - 38], [ab.x + 44, abFloor - 30]],
      "masonry",
      PAL.marbleLit,
      null,
    ),
    pen(arc(ab.x + 34, abFloor - 43, 5.2, 5.5, 190, 350, 8), 0.9, { tint: PAL.ochreGold }),
    // Framed architectural imperial Phoenix heraldic tablet
    shape(box(ab.x + 62, ab.y + 56, 42, 42), "metal", PAL.ochreGold, null),
    shape(box(ab.x + 65, ab.y + 59, 36, 36), "interior", PAL.amaranthWash, null),
    shape(opening(ab.x + 71, ab.y + 64, 24, 31, "pointed"), "cutaway", PAL.hallCream, null),
    shape(
      [[ab.x + 75, ab.y + 78], [ab.x + 83, ab.y + 71], [ab.x + 91, ab.y + 78], [ab.x + 85, ab.y + 82], [ab.x + 83, ab.y + 90], [ab.x + 81, ab.y + 82]],
      "metal",
      PAL.ochreGold,
      null,
    ),

    // HYPOTHERM CLASSIS (low-vaulted antique sea-chart mosaic chamber)
    shape(opening(hy.x, hy.y, hy.w, hy.h, "vault"), "masonry", null, "brick"),
    shape(opening(hy.x + 6, hy.y + 6, hy.w - 12, hy.h - 11, "vault"), "cutaway", null, null),
    shape(box(hy.x + 14, hy.y + 54, hy.w - 28, 42), "metal", PAL.ochreGold, null),
    shape(
      [
        [hy.x + 19, hy.y + 57], [hy.x + hy.w - 19, hy.y + 57], [hy.x + hy.w - 17, hy.y + 59],
        [hy.x + hy.w - 17, hy.y + 91], [hy.x + hy.w - 19, hy.y + 93], [hy.x + 19, hy.y + 93],
        [hy.x + 17, hy.y + 91], [hy.x + 17, hy.y + 59],
      ],
      "water",
      PAL.waterLit,
      "wave",
    ),
    strokes([[[hy.x + 22, hy.y + 75], [hy.x + hy.w - 22, hy.y + 75]], [[hy.x + 63, hy.y + 60], [hy.x + 63, hy.y + 90]]], 0.5, PAL.waterMid),
    shape(rough(ring(hy.x + 36, hy.y + 70, 7.2, 4.4, 7), { amp: 1.4, seed: 341, levels: 1 }), "masonry", PAL.stoneLit, null),
    shape(rough(ring(hy.x + 54, hy.y + 81, 8.6, 4.6, 8), { amp: 1.6, seed: 343, levels: 1 }), "masonry", PAL.stoneLit, null),
    shape(rough(ring(hy.x + 76, hy.y + 68, 7.8, 4.4, 9), { amp: 1.5, seed: 347, levels: 1 }), "masonry", PAL.stoneLit, null),
    shape(rough(ring(hy.x + 92, hy.y + 82, 6.2, 3.8, 7), { amp: 1.4, seed: 349, levels: 1 }), "masonry", PAL.stoneLit, null),
    shape(P.star(hy.x + 94, hy.y + 64, 5.0, 1.8, 4), "metal", PAL.ochreGold, null),
  );
}

// 6. HYPOGEUM APOTROPAIC & LOW-CEILINGED ANTECHAMBER (x = 204..754, y = 466..606)
// Distinct masonry partition walls & doorway arches separate Hypogeum Apotropaic from Antechamber;
// solid stepped masonry staircases (archStairFlight) lead cleanly to upper landings & arched doorways!
function drawHypogeumApotropaicAndAntechamber() {
  const L = ROOMS.apotropaicLeft;
  const A = ROOMS.antechamber;
  const R = ROOMS.apotropaicRight;
  const floor = A.y + A.h;
  const dropY = A.y + 34;

  const screen = (sx, h = 34) =>
    group(
      pen([[sx, floor], [sx, floor - h]], 1.0, { tint: PAL.barkDk, curved: false }),
      pen([[sx + 24, floor], [sx + 24, floor - h + 2]], 1.0, { tint: PAL.barkDk, curved: false }),
      shape([[sx, floor - h + 1], [sx + 12, floor - h + 4], [sx + 24, floor - h + 2], [sx + 22, floor - 4], [sx + 2, floor - 5]], "interior", PAL.stoneMid, null),
      pen([[sx + 8, floor - h + 3], [sx + 7, floor - 6]], 0.6, { press: [0.8, 0.8] }),
    );

  return group(
    // Distinct architectural frames for Hypogeum Apotropaic (Left), Antechamber (Center) & Mirror Wing (Right)
    chamberFrame(L.x, L.y, L.w, L.h, { thick: 6 }),
    chamberFrame(A.x, L.y, A.w, L.h, { thick: 6 }),
    chamberFrame(R.x, R.y, R.w, R.h, { thick: 6 }),
    // Entablature masonry divider pier cleanly separating "Hypogeum Apotropaic" from "ANTECHAMBER OF HOUSE ABSOLUTE"
    // placed at x=343..353 so it sits wide clear left of the 'A' in ANTECHAMBER!
    shape(box(343, 416, 10, 44), "masonry", PAL.stoneMid, "brick"),

    // LEFT HYPOGEUM APOTROPAIC CORRIDOR (Father Inire's Wing)
    shape(box(L.x, L.y, L.w, L.h), "interior", null, null),
    shape(box(L.x, floor - 10, L.w, 10), "masonry", PAL.amaranthWash, null),
    // Arched left entrance vestibule receiving Well of Green Chimes door & broad mirror stair
    shape(box(L.x - 14, floor - 48, 22, 46), "interior", null, null),
    // Solid architectural stepped masonry staircase rising to real upper landing (y=504) & arched upper door!
    shape(box(L.x, L.y + 40, 26, 8), "masonry", PAL.stoneLit, null),
    shape(opening(L.x + 5, L.y + 8, 16, 32, "round"), "interior", PAL.stoneDk, null),
    archStairFlight(L.x + 24, floor - 2, 48, 96, { steps: 9, flip: true, solid: true, rail: true, closet: true, tint: PAL.stoneMid }),
    palaceLamp(L.x + 104, L.y + 4, 16),
    // Wheeled silver corridor ration cart
    shape(box(L.x + 84, floor - 28, 34, 15), "metal", PAL.ironLit, null),
    shape(box(L.x + 87, floor - 25, 28, 9), "cutaway", PAL.marbleLit, null),
    shape(ring(L.x + 90, floor - 6, 5.2, 5.2, 10), "metal", PAL.ironMid, null),
    shape(ring(L.x + 112, floor - 6, 5.2, 5.2, 10), "metal", PAL.ironMid, null),

    // VAST LOW-CEILINGED ANTECHAMBER (suspended dropped tile ceiling beneath vaulted frescoed ceiling)
    shape(box(A.x, A.y, A.w, dropY - A.y), "glass", PAL.mirrorWash, null),
    facet(
      smooth([[A.x + 10, dropY - 2], [A.x + 44, A.y + 17], [A.x + 102, A.y + 20], [A.x + 168, A.y + 12], [A.x + 236, A.y + 16], [A.x + 288, dropY - 2]], 12),
      PAL.hallCream,
      false,
    ),
    strokes(
      [
        [[A.x + 100, A.y], [A.x + 100, dropY]],
        [[A.x + 200, A.y], [A.x + 200, dropY]],
        ...times(7, (i) => [[A.x + 24 + i * 40, A.y + 2], [A.x + 24 + i * 40, dropY]]),
      ],
      0.65,
      PAL.ironDk,
    ),
    // Dropped acoustic/masonry ceiling panel with one lifted inspection tile
    shape(box(A.x, dropY - 2, 134, 5), "masonry", PAL.stoneMid, null),
    shape(box(A.x + 162, dropY - 2, A.w - 162, 5), "masonry", PAL.stoneMid, null),
    shape([[A.x + 134, dropY - 3], [A.x + 162, dropY - 12], [A.x + 162, dropY - 7], [A.x + 134, dropY + 2]], "masonry", PAL.stoneLit, null),
    shape(box(A.x, dropY + 3, A.w, floor - dropY - 3), "cutaway", null, null),
    shape(box(A.x, floor - 9, A.w, 9), "masonry", PAL.stoneMid, null),
    palaceLamp(A.x + 64, dropY + 3, 12),
    palaceLamp(A.x + 150, dropY + 3, 12),
    palaceLamp(A.x + 238, dropY + 3, 12),
    screen(A.x + 18, 34),
    screen(A.x + 252, 32),
    shape(box(A.x + 56, floor - 16, 40, 4), "roof", PAL.barkMd, null),
    shape(box(A.x + 60, floor - 12, 4, 10), "roof", PAL.barkDk, null),
    shape(box(A.x + 88, floor - 12, 4, 10), "roof", PAL.barkDk, null),
    shape(box(A.x + 114, floor - 16, 40, 4), "roof", PAL.barkMd, null),
    shape(box(A.x + 118, floor - 12, 4, 10), "roof", PAL.barkDk, null),
    shape(box(A.x + 146, floor - 12, 4, 10), "roof", PAL.barkDk, null),
    // Concealed rear exit arch directly above relocated Narrow Secretive Stair (x = 558 center!)
    shape(opening(544, floor - 42, 28, 40, "round"), "interior", PAL.stoneDk, null),

    // RIGHT APOTROPAIC MIRROR WING: symmetrical solid architectural staircase + upper landing + under-stair closet with Terminus Est!
    shape(box(R.x, R.y, R.w, R.h), "interior", null, null),
    shape(box(R.x, floor - 10, R.w, 10), "masonry", PAL.amaranthWash, null),
    shape(box(R.x + R.w - 22, R.y + 40, 22, 8), "masonry", PAL.stoneLit, null),
    shape(opening(R.x + R.w - 19, R.y + 8, 16, 32, "round"), "interior", PAL.stoneDk, null),
    archStairFlight(R.x + 4, floor - 2, 46, 96, { steps: 8, flip: false, solid: true, rail: true, closet: false, tint: PAL.stoneMid }),
    // Open broken under-stair closet revealing upright sword silhouette
    shape(opening(R.x + 28, floor - 42, 20, 40, "round"), "cutaway", null, null),
    pen([[R.x + 38, floor - 8], [R.x + 38, floor - 36]], 1.8, { tint: PAL.ironDk, curved: false }),
    pen([[R.x + 33, floor - 15], [R.x + 43, floor - 15]], 1.2, { tint: PAL.ochreDk, curved: false }),

    // Real arched connecting doorways piercing BOTH masonry partition walls (Hypogeum Apotropaic <-> Antechamber <-> Right Wing!)
    shape(opening(339, floor - 44, 18, 44, "round"), "cutaway", null, null),
    shape(opening(671, floor - 44, 18, 44, "round"), "cutaway", null, null),
    line([[L.x, floor], [R.x + R.w, floor]], 1.6, "deck"),
  );
}

// 7. THECLA'S MIRRORED CHILDHOOD CHAMBER (x = 776..896, y = 466..586)
// Open floor-level arched side passage joins cleanly right into Secret House (never a sealed box!).
function drawTheclasMirroredChamber() {
  const { x, y, w, h } = ROOMS.theclaMirror;
  const floor = y + h;
  return group(
    shape(opening(x, y, w, h, "pointed"), "masonry", null, "brick"),
    shape(opening(x + 6, y + 6, w - 12, h - 10, "pointed"), "cutaway", null, null),
    // Clean flush stone passage cutting cleanly between Thecla's right wall (890) and Secret House (930)
    shape(box(890, floor - 24, 40, 20), "interior", null, null),
    strokes([[[896, floor - 24], [896, floor - 4]], [[924, floor - 24], [924, floor - 4]]], 0.75, PAL.stoneDk),
    shape(opening(x + 14, y + 28, 24, floor - y - 42, "round"), "glass", PAL.mirrorGlass, null),
    shape(opening(x + w - 38, y + 28, 24, floor - y - 42, "round"), "glass", PAL.mirrorGlass, null),
    shape(opening(x + 44, y + 24, 32, floor - y - 38, "round"), "glass", PAL.chalcedonyLit, null),
    strokes(
      [
        [[x + 18, y + 48], [x + 32, y + 36]],
        [[x + 48, y + 54], [x + 70, y + 36]],
        [[x + w - 34, y + 48], [x + w - 20, y + 36]],
      ],
      0.7,
      PAL.mirrorFlash,
    ),
    shape([[x + 11, y + 26], [x + 21, y + 26], [x + 14, y + 74], [x + 10, y + 74]], "roof", PAL.heliotropeMid, null),
    shape([[x + w - 21, y + 26], [x + w - 11, y + 26], [x + w - 10, y + 74], [x + w - 14, y + 74]], "roof", PAL.heliotropeMid, null),
  );
}

// 8. SECOND HOUSE & SECRET HOUSE + ARCHED LOGGIA & PATH OF AIR (x = 918..1356, y = 464..618)
function drawSecretHouseAndPathOfAir() {
  const S = ROOMS.secretHouse;
  const Lg = ROOMS.archedLoggia;
  const Pa = ROOMS.pathOfAir;

  return group(
    chamberFrame(S.x, S.y, S.w, S.h, { thick: 6 }),
    shape(box(S.x, S.y, S.w, S.h), "masonry", null, "brick"),
    // Calm upper surveillance gallery (y=476..522) for "SECRET HOUSE" title
    shape(box(S.x + 12, S.y + 12, S.w - 24, 46), "cutaway", null, null),
    shape(box(S.x + 12, S.y + 68, S.w - 24, 76), "cutaway", null, null),
    // Vertical architectural stairwell linking upper corridor, main hall & lower Hypogeum shaft
    verticalStairShaft(S.x + 24, S.y + 14, S.y + 150, 14),
    // Concealed spy-port & hanging brass lamp inside the Secret House corridor
    shape(box(S.x + 68, S.y + 92, 18, 28), "interior", PAL.stoneMid, null),
    shape(box(S.x + 136, S.y + 90, 22, 46), "roof", PAL.barkMd, null),
    palaceLamp(S.x + 114, S.y + 68, 12),

    // ARCHED LOGGIA OVERLOOKING THE PATH OF AIR
    chamberFrame(Pa.x, Lg.y, Pa.w, Lg.h + Pa.h, { thick: 6 }),
    shape(box(Pa.x, Lg.y, Pa.w, Lg.h), "masonry", null, null),
    ...times(3, (i) => {
      const ax = Lg.x + 14 + i * 70;
      const aw = 56 + (i === 1 ? 2 : 0);
      return shape(opening(ax, Lg.y + 12, aw, Lg.h - 18, "round"), "cutaway", null, null);
    }),

    // Sculpted balustrade & stone frieze dividing Loggia from Path of Air
    shape(box(Pa.x, Lg.y + Lg.h - 6, Pa.w, 24), "interior", null, null),
    shape(box(Pa.x, Lg.y + Lg.h - 7, Pa.w, 2.4), "masonry", PAL.stoneLit, null),

    // Lower sweeping windy PATH OF AIR pale-marble colonnaded gallery
    shape(box(Pa.x, Pa.y + 18, Pa.w, Pa.h - 18), "cutaway", null, null),
    shape(box(Pa.x, Pa.y + Pa.h - 10, Pa.w, 10), "masonry", PAL.stoneLit, null),
    // Flush floor-level stone corridor cutting strictly between Secret House inner wall (1096) and Path of Air (1126)
    // (seated solidly on lower floor y=578..606 — ZERO overhanging square and ZERO white tab beside SECRET HOUSE!)
    shape(box(S.x + S.w - 12, Pa.y + Pa.h - 38, Pa.x - (S.x + S.w - 12), 28), "interior", null, null),
    strokes([[[S.x + S.w - 7, Pa.y + Pa.h - 38], [S.x + S.w - 7, Pa.y + Pa.h - 10]], [[Pa.x - 5, Pa.y + Pa.h - 38], [Pa.x - 5, Pa.y + Pa.h - 10]]], 0.75, PAL.stoneDk),
    ...times(5, (i) =>
      flutedColumn(Pa.x + 22 + i * 46, Pa.y + 18, Pa.y + Pa.h - 10, 7.5),
    ),
    strokes(
      [
        smooth([[Pa.x + 18, Pa.y + 38], [Pa.x + 92, Pa.y + 32], [Pa.x + 170, Pa.y + 40], [Pa.x + 214, Pa.y + 34]], 14),
        smooth([[Pa.x + 30, Pa.y + 54], [Pa.x + 114, Pa.y + 48], [Pa.x + 196, Pa.y + 56]], 14),
      ],
      0.7,
      PAL.ironMid,
    ),
    line([[Pa.x, Pa.y + Pa.h], [Pa.x + Pa.w, Pa.y + Pa.h]], 1.6, "deck"),
  );
}

module.exports = {
  drawSubterraneanBedrock,
  drawWellOfGreenChimes,
  drawPictureGallery,
  drawChamberOfThePicture,
  drawWellOfOrchids,
  drawEstimatedUpperVaults,
  drawHypogeumApotropaicAndAntechamber,
  drawTheclasMirroredChamber,
  drawSecretHouseAndPathOfAir,
};
