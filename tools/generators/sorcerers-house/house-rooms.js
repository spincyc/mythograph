// Clean museum-print architectural interiors & furnishings for sorcerers-house ("The Black House").
// Strictly reference-only: ZERO cartoon folk.js people/animals, ZERO K.belongs() route layers,
// ZERO dark chiaroscuro glow washes. Every interior frame, shelf, table, cage bar, muntin,
// furnace duct, and cellar stair uses style-native ink (`inkBars` / outlined structures) so
// Folio (Parchment), Blueprint (Relief), and monochrome Ink all hold blazing contrast!
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { PAL, PLAN, GROUND_Y, inkBars } = require("./house-walls");
const { group, box, ring, times, shape, line, opening, stairs } = K;
const { facet, pen, joined } = P;

// Drafted brick fireplace & mantel elevation
function hearth(x, y, w, h) {
  return group(
    shape(box(x, y - h, w, h), "masonry", PAL.hearthBrick, "brick"),
    shape(box(x - 3, y - h - 4, w + 6, 4), "masonry", PAL.stoneLit, null),
    shape(opening(x + w * 0.22, y - h * 0.56, w * 0.56, h * 0.56, "round"), "interior", PAL.stoneShd, "diagonal"),
  );
}

// Drafted multi-pane casement window elevation (style-native ink muntins)
function casement(x, y, w, h) {
  return group(
    shape(box(x, y, w, h), "glass", PAL.glassTint, null),
    inkBars([
      [[x + w / 2, y], [x + w / 2, y + h]],
      [[x, y + h / 2], [x + w, y + h / 2]],
    ], 1.15),
  );
}

// Drafted tall four-poster bed architectural elevation (style-native ink posts & canopy frame)
function fourPoster(x, y, w, h) {
  const posts = [
    [[x + 4, y], [x + 4, y - h]],
    [[x + w - 4, y], [x + w - 4, y - h]],
    [[x, y - h], [x + w, y - h]],
    [[x + 4, y - h * 0.28], [x + w - 4, y - h * 0.28]],
  ];
  return group(
    shape(box(x + 6, y - h * 0.36, w - 12, h * 0.14), "interior", PAL.stoneLit, null),
    shape(box(x + 4, y - h * 0.22, w - 8, h * 0.12), "masonry", PAL.timberMid, null),
    inkBars(posts, 2.0),
    shape(box(x - 2, y - h - 3, w + 4, 4.5), "roof", PAL.timberDk, null),
  );
}

// Drafted antique wardrobe elevation
function wardrobe(x, y, w, h) {
  return group(
    shape([[x, y], [x, y - h], [x - 2, y - h - 3], [x + w / 2, y - h - 7], [x + w + 2, y - h - 3], [x + w, y - h], [x + w, y]], "masonry", PAL.timberMid, null),
    inkBars([
      [[x + w / 2, y - 3], [x + w / 2, y - h + 3]],
      [[x + 4, y - h + 4], [x + w - 4, y - h + 4]],
      [[x + 4, y - 4], [x + w - 4, y - 4]],
    ], 0.9),
  );
}

// Drafted writing desk elevation
function writingDesk(x, y, w, h) {
  return group(
    shape(box(x, y - h, w, h * 0.38), "masonry", PAL.timberMid, null),
    inkBars([
      [[x + 4, y - h * 0.62], [x + 4, y]],
      [[x + w - 4, y - h * 0.62], [x + w - 4, y]],
      [[x + 3, y - h * 0.82], [x + w - 3, y - h * 0.82]],
    ], 1.5),
  );
}

// Architectural interiors of the original 9-room house core
function drawNineRoomInteriors() {
  const parts = [];
  const { house } = PLAN;
  const f1 = house.f1Floor, f1t = house.f1Top;
  const f2 = house.f2Floor, f2t = house.f2Top;
  const { reception, living, dining, pantry, kitchen, side } = house.roomsDown;
  const { closedWin, tramps, closet, spare } = house.roomsUp;

  // 1. Reception room: straight Front stairs rising to second floor (style-native handrail)
  parts.push(
    stairs(reception[0] + 6, f1, 48, 76, 8, { tint: PAL.timberLit }),
    pen([[reception[0] + 8, f1 - 14], [reception[0] + 52, f1 - 82]], 1.4, { press: [1, 1], curved: false }),
  );

  // 2. Living Room: coat closet with bronze Triannulus emblem on hat shelf, hearth & armchair outline
  const lx0 = living[0], lx1 = living[1];
  parts.push(
    shape(box(lx0 + 3, f1 - 58, 24, 58), "interior", PAL.stoneMid, null),
    inkBars([[[lx0 + 4, f1 - 44], [lx0 + 26, f1 - 44]], [[lx0 + 4, f1 - 36], [lx0 + 26, f1 - 36]]], 1.2),
    shape(box(lx0 + 8, f1 - 53, 14, 8), "metal", PAL.brassGold, null),
    shape(ring(lx0 + 15, f1 - 49, 2.8, 2.3, 10), "pen"),
    hearth(lx1 - 34, f1, 30, 48),
    shape(box(lx0 + 36, f1 - 24, 24, 24), "masonry", PAL.stoneMid, null),
    inkBars([[[lx0 + 30, f1 - 2], [lx1 - 36, f1 - 2]]], 1.5),
  );

  // 3. Dining Room: table, chairs, casement window & pendant luminaire
  const dx0 = dining[0], dx1 = dining[1], dmx = (dx0 + dx1) / 2;
  parts.push(
    casement(dx0 + 8, f1t + 36, 18, 28),
    shape(box(dmx - 22, f1 - 22, 44, 5), "masonry", PAL.timberMid, null),
    inkBars([
      [[dmx - 16, f1 - 17], [dmx - 16, f1]],
      [[dmx + 16, f1 - 17], [dmx + 16, f1]],
      [[dmx - 28, f1], [dmx - 28, f1 - 26]],
      [[dmx + 28, f1], [dmx + 28, f1 - 26]],
      [[dmx, f1t + 26], [dmx, f1t + 40]],
      [[dmx - 10, f1t + 40], [dmx + 10, f1t + 40]],
    ], 1.45),
  );

  // 4. Butler's Pantry: tall shelves & arched rear doorway to the Winding Stair
  parts.push(
    shape(opening(pantry[0] + 6, f1 - 48, 22, 48, "round"), "interior", PAL.stoneShd, "diagonal"),
    inkBars(times(4, (i) => [[pantry[0] + 3, f1t + 14 + i * 10], [pantry[1] - 3, f1t + 14 + i * 10]]), 1.1),
  );

  // 5. Kitchen: old porcelain sink, stove & flue pipe, back window
  const kx0 = kitchen[0], kx1 = kitchen[1];
  parts.push(
    casement(kx0 + 8, f1t + 36, 18, 24),
    shape(box(kx0 + 4, f1 - 24, 28, 24), "masonry", PAL.stoneLit, null),
    shape(box(kx1 - 30, f1 - 26, 26, 26), "metal", PAL.ironLit, null),
    inkBars([
      [[kx0 + 14, f1 - 24], [kx0 + 14, f1 - 32]],
      [[kx1 - 17, f1 - 26], [kx1 - 17, f1t + 26]],
    ], 1.6),
  );

  // 6. Side door & narrow stair
  const sx0 = side[0];
  parts.push(
    stairs(sx0 + 2, f1, 18, 56, 6, { tint: PAL.timberLit, flip: true }),
    shape(box(sx0 + 21, f1 - 50, 14, 50), "masonry", PAL.timberMid, null),
    inkBars([[[sx0 + 20, f1 - 34], [sx0 + 36, f1 - 38]], [[sx0 + 20, f1 - 18], [sx0 + 36, f1 - 14]]], 1.6),
  );

  // 7. Second Floor: Closed window room, Tramps' rooms, Oak-rod Closet Ladder, Boarded spare room
  parts.push(
    casement(closedWin[0] + 14, f2t + 22, 24, 48),
    shape(box(closedWin[0] + 50, f2 - 18, 38, 12), "masonry", PAL.stoneMid, null),
    inkBars([
      [[closedWin[0] + 50, f2], [closedWin[0] + 50, f2 - 28]],
      [[closedWin[0] + 88, f2], [closedWin[0] + 88, f2 - 22]],
    ], 1.7),
    hearth(tramps[0] + 10, f2, 28, 46),
    casement(tramps[1] - 32, f2t + 24, 20, 34),
    shape(box(closet[0] + 12, f2t, 32, f2 - f2t), "interior", PAL.stoneMid, null),
    line([[closet[0] + 28, f2 - 2], [closet[0] + 28, f2t + 2]], 1.4, "shaft"),
    casement(spare[0] + 52, f2t + 24, 22, 36),
    inkBars([
      [[spare[0] + 49, f2t + 32], [spare[0] + 77, f2t + 30]],
      [[spare[0] + 49, f2t + 44], [spare[0] + 77, f2t + 46]],
      [[spare[0] + 49, f2t + 54], [spare[0] + 77, f2t + 52]],
    ], 1.6),
    shape(box(spare[0] + 14, f2 - 26, 26, 26), "masonry", PAL.timberLit, null),
  );

  return group(parts);
}

// Architectural interiors of the grown upper wings (Laboratory, Attic, Ieuan's, Master Bedroom)
function drawGrownRoomInteriors() {
  const parts = [];
  const { lab, attic, ieuan, master } = PLAN;
  const attY = attic.y + attic.h - 8;
  const ieuY = ieuan.y + ieuan.h - 4;
  const mbY = master.y + master.h - 4;

  // 1. Impossible Laboratory (style-native ink workbench, shelving & alembic flasks!)
  parts.push(
    shape(box(lab.x + 16, lab.y + lab.h - 32, 62, 5), "masonry", PAL.timberMid, null),
    inkBars([
      [[lab.x + 22, lab.y + lab.h - 27], [lab.x + 22, lab.y + lab.h - 6]],
      [[lab.x + 72, lab.y + lab.h - 27], [lab.x + 72, lab.y + lab.h - 6]],
      [[lab.x + 104, lab.y + lab.h - 6], [lab.x + 104, lab.y + lab.h - 52]],
      [[lab.x + 148, lab.y + lab.h - 6], [lab.x + 148, lab.y + lab.h - 52]],
      [[lab.x + 104, lab.y + lab.h - 20], [lab.x + 148, lab.y + lab.h - 20]],
      [[lab.x + 104, lab.y + lab.h - 36], [lab.x + 148, lab.y + lab.h - 36]],
      [[lab.x + 104, lab.y + lab.h - 52], [lab.x + 148, lab.y + lab.h - 52]],
      [[lab.x + 36, lab.y + lab.h - 46], [lab.x + 36, lab.y + lab.h - 54]],
      [[lab.x + 56, lab.y + lab.h - 44], [lab.x + 56, lab.y + lab.h - 52]],
    ], 1.4),
    shape(ring(lab.x + 36, lab.y + lab.h - 40, 6.0, 6.5, 10), "glass", PAL.glassTint, null),
    shape(ring(lab.x + 56, lab.y + lab.h - 39, 5.0, 5.5, 10), "glass", PAL.glassTint, null),
  );

  // 2. Attic: trapdoor, Winkle's wire cage (cleanly left of truss post x=746!), four-poster, desk + coins, dormer
  const cageX = 648, cageW = 74, cageH = 44;
  parts.push(
    shape([[628, attY], [624, attY - 24], [629, attY - 25], [634, attY]], "masonry", PAL.timberMid, null),
    shape(box(cageX, attY - cageH, cageW, cageH), "interior", PAL.stoneLit, null),
    inkBars([
      [[cageX, attY - cageH], [cageX + cageW, attY - cageH]],
      [[cageX, attY - cageH / 2], [cageX + cageW, attY - cageH / 2]],
      ...times(8, (i) => [[cageX + (cageW * i) / 7, attY], [cageX + (cageW * i) / 7, attY - cageH]]),
    ], 1.0),
    fourPoster(760, attY, 92, 84),
    wardrobe(862, attY, 36, 76),
    writingDesk(914, attY, 54, 36),
    facet(joined([
      ring(933, attY - 38, 3.0, 2.0, 8),
      ring(941, attY - 38, 3.0, 2.0, 8),
      ring(949, attY - 38, 3.0, 2.0, 8),
    ]), PAL.brassGold, false),
    shape([[1014, 152], [1042, 134], [1068, 152], [1068, 224], [1014, 224]], "masonry", PAL.stoneMid, null),
    casement(1024, 156, 36, 56),
  );

  // 3. Ieuan's Bedroom: arched stair doorway + iron staple ring, centered four-poster, flanking wardrobes
  parts.push(
    shape(opening(ieuan.x + 6, ieuY - 72, 26, 72, "round"), "interior", PAL.timberLit, null),
    shape(ring(ieuan.x + 30, ieuY - 38, 4.2, 4.2, 10), "metal", PAL.ironMid, null),
    inkBars([[[ieuan.x + 34, ieuY - 36], [ieuan.x + 48, ieuY - 26]]], 1.4),
    wardrobe(ieuan.x + 76, ieuY, 32, 66),
    fourPoster(ieuan.x + 128, ieuY, 104, 72),
    wardrobe(ieuan.x + 252, ieuY, 34, 68),
    shape(box(ieuan.x + 300, ieuY - 20, 34, 20), "masonry", PAL.timberMid, null),
  );

  // 4. Master Bedroom: clear west doorway from Long Hall, grand four-poster, hearth right beside the
  // three-leaf painted fireplace Silk Screen (canonically "behind his fireplace screen"!) & tall forest window.
  parts.push(
    fourPoster(master.x + 32, mbY, 88, 94),
    hearth(master.x + 128, mbY, 30, 48),
    // Three-leaf folding Silk Screen directly beside the hearth (threshold to Manjushri's Shrine)
    shape(box(master.x + 166, mbY - 92, 20, 92), "masonry", PAL.stoneLit, null),
    shape(box(master.x + 188, mbY - 96, 24, 96), "cutaway", PAL.sunriseSky, null),
    shape(box(master.x + 214, mbY - 92, 20, 92), "masonry", PAL.stoneLit, null),
    pen([[master.x + 168, mbY - 28], [master.x + 176, mbY - 46], [master.x + 184, mbY - 32]], 1.1, { press: [0.9, 0.9] }),
    facet(ring(master.x + 200, mbY - 60, 4.8, 4.8, 12), PAL.sunriseSun, false),
    pen([[master.x + 216, mbY - 34], [master.x + 224, mbY - 52], [master.x + 232, mbY - 28]], 1.1, { press: [0.9, 0.9] }),
    // Tall eastern bedroom window bay (threshold to Forest beyond the window)
    casement(master.x + master.w - 30, master.y + 44, 24, 96),
  );

  return group(parts);
}

// Subterranean Cellar, Laundry Room, Candlelit Room & Three-Car Garage architectural contents
function drawCellarAndGarageContents() {
  const parts = [];
  const { garage, laundry, cellar, candle } = PLAN;
  const gFloor = GROUND_Y;
  const lFloor = laundry.y + laundry.h;
  const cFloor = cellar.y + cellar.h - 4;
  const kFloor = candle.y + candle.h;

  // 1. Vintage six-door, three-axle limousine architectural side-elevation + strapped rear trunk
  const carX = garage.x + 16;
  const carBody = [
    [carX, gFloor - 14], [carX, gFloor - 29], [carX + 34, gFloor - 32],
    [carX + 38, gFloor - 44], [carX + 43, gFloor - 44], [carX + 46, gFloor - 31],
    [carX + 58, gFloor - 31], [carX + 60, gFloor - 50], [carX + 122, gFloor - 50],
    [carX + 126, gFloor - 44], [carX + 126, gFloor - 14],
  ];
  const carWins = [
    box(carX + 64, gFloor - 46, 16, 14),
    box(carX + 84, gFloor - 46, 16, 14),
    box(carX + 104, gFloor - 46, 16, 14),
  ];
  const tyres = [carX + 16, carX + 94, carX + 116].map((wx) =>
    group(
      shape(ring(wx, gFloor - 10, 10, 10, 14), "metal", PAL.ironDk, null),
      facet(ring(wx, gFloor - 10, 5.2, 5.2, 10), PAL.stoneLit, false),
    ),
  );
  parts.push(
    shape(carBody, "metal", PAL.ironMid, null),
    facet(joined(carWins), PAL.glassTint, false),
    ...tyres,
    shape(box(carX + 129, gFloor - 42, 28, 32), "masonry", PAL.timberMid, null),
    inkBars([
      [[carX + 135, gFloor - 43], [carX + 135, gFloor - 9]],
      [[carX + 151, gFloor - 43], [carX + 151, gFloor - 9]],
      [[carX + 129, gFloor - 28], [carX + 157, gFloor - 28]],
    ], 1.5),
    inkBars([[[226, gFloor], [226, gFloor - 26]]], 2.0),
    shape([[218, gFloor - 26], [218, gFloor - 33], [221, gFloor - 36], [231, gFloor - 36], [234, gFloor - 33], [234, gFloor - 26]], "metal", PAL.ironLit, null),
  );

  // 2. Laundry Room: drafted washer & dryer elevations
  parts.push(
    shape(box(laundry.x + 20, lFloor - 44, 40, 44), "metal", PAL.clapLit, null),
    shape(ring(laundry.x + 40, lFloor - 20, 11, 11, 12), "glass", PAL.glassTint, null),
    shape(box(laundry.x + 76, lFloor - 44, 40, 44), "metal", PAL.clapLit, null),
    shape(ring(laundry.x + 96, lFloor - 20, 11, 11, 12), "interior", PAL.stoneShd, null),
  );

  // 3. Cellar Cavern: vanished west stair (high-contrast "cable"), coal furnace + bordered metal plenum ducts,
  // style-native ink storage workbench & shelving bays, and crisp outlined stone steps rising to Candlelit Room
  const ductL = K.ribbon(K.smooth([[394, cFloor - 80], [388, cellar.y + 42], [364, cellar.y + 6]], 10), 7.5, 6.5);
  const ductR = K.ribbon(K.smooth([[414, cFloor - 80], [424, cellar.y + 46], [454, cellar.y + 6]], 10), 7.5, 6.5);

  parts.push(
    line([[264, cellar.y + 8], [332, cFloor - 4]], 1.35, "cable"),
    line([[276, cellar.y + 8], [344, cFloor - 4]], 1.35, "cable"),
    shape(ductL, "metal", PAL.ironMid, null),
    shape(ductR, "metal", PAL.ironLit, null),
    shape([[376, cFloor], [376, cFloor - 62], [388, cFloor - 80], [420, cFloor - 80], [432, cFloor - 62], [432, cFloor]], "metal", PAL.ironMid, "cross"),
    shape(box(390, cFloor - 44, 28, 22), "interior", PAL.stoneDk, null),
    // Crisp style-native ink workbench & shelving racks (razor-sharp on Folio, Blueprint navy, AND Ink!)
    shape(box(464, cFloor - 32, 70, 5), "masonry", PAL.timberMid, null),
    inkBars([
      [[470, cFloor], [470, cFloor - 27]], [[528, cFloor], [528, cFloor - 27]],
      [[564, cFloor], [564, cFloor - 74]], [[624, cFloor], [624, cFloor - 74]],
      [[564, cFloor - 22], [624, cFloor - 22]], [[564, cFloor - 46], [624, cFloor - 46]], [[564, cFloor - 70], [624, cFloor - 70]],
      [[646, cFloor], [646, cFloor - 56]], [[696, cFloor], [696, cFloor - 56]],
      [[646, cFloor - 20], [696, cFloor - 20]], [[646, cFloor - 40], [696, cFloor - 40]],
    ], 1.6),
    // Uneven stone steps climbing seamlessly from cellar floor (y=908) to Candlelit Room floor (y=862)
    stairs(722, cFloor, 102, 54, 7, { tint: PAL.stoneMid }),
    // Crisp style-native handrail & nosing line over the stone stair so Blueprint & Ink stay high-contrast
    line([[724, cFloor - 14], [820, cFloor - 62]], 1.35, "wall"),
  );

  // 4. Candlelit Room: arched doors, style-native candelabra & ceremonial Fox Sword emblem
  parts.push(
    shape(opening(candle.x + 8, kFloor - 64, 24, 64, "round"), "interior", PAL.timberLit, null),
    shape(opening(candle.x + candle.w - 34, kFloor - 64, 24, 64, "round"), "interior", PAL.stoneMid, null),
    inkBars([
      [[candle.x + 56, kFloor], [candle.x + 56, kFloor - 38]],
      [[candle.x + 48, kFloor - 38], [candle.x + 64, kFloor - 38]],
      [[candle.x + 50, kFloor - 2], [candle.x + 62, kFloor - 2]],
      [[candle.x + 176, kFloor], [candle.x + 176, kFloor - 38]],
      [[candle.x + 168, kFloor - 38], [candle.x + 184, kFloor - 38]],
      [[candle.x + 170, kFloor - 2], [candle.x + 182, kFloor - 2]],
    ], 1.5),
    shape(box(candle.x + 50, kFloor - 48, 3, 10), "masonry", PAL.brassGold, null),
    shape(box(candle.x + 60, kFloor - 48, 3, 10), "masonry", PAL.brassGold, null),
    shape(box(candle.x + 170, kFloor - 48, 3, 10), "masonry", PAL.brassGold, null),
    shape(box(candle.x + 180, kFloor - 48, 3, 10), "masonry", PAL.brassGold, null),
    shape(box(candle.x + 90, kFloor - 22, 56, 22), "masonry", PAL.stoneMid, null),
    shape([[candle.x + 98, kFloor - 22], [candle.x + 102, kFloor - 30], [candle.x + 134, kFloor - 30], [candle.x + 138, kFloor - 22]], "masonry", PAL.hearthBrick, null),
    inkBars([
      [[candle.x + 94, kFloor - 34], [candle.x + 142, kFloor - 34]],
      [[candle.x + 106, kFloor - 40], [candle.x + 106, kFloor - 28]],
    ], 2.0),
  );

  return group(parts);
}

module.exports = {
  drawNineRoomInteriors,
  drawGrownRoomInteriors,
  drawCellarAndGarageContents,
};
