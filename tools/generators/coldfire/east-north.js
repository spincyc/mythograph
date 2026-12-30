// Northern Coast of coldfire-east ("What the Water Shows", standard: 3):
// Broad Gates of the Inland Sea framing a clear navigable water strait (x=58..80) crowned by
// twin stone cannon bastions, sheltered Inland Sea harbor with anchored tall ships, towering
// asymmetric Guardian Mountain massif, terraced Mercia (Matria's Sanctuary domed pavilion,
// Revivalist Cathedral of Mercia, Regent's Manor palazzo, whitewashed hillside houses with
// generous clear zoom-label space), and walled coastal border town Penitencia.
// Strictly reference-only: ZERO cartoon portraits, ZERO K.belongs() story layers.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { PAL, SHORE, broadRidge, pineTree } = require("./east-water");
const { group, smooth, ring, arc, box, times, dice, shape, opening, heightAt } = K;
const { facet, pen, strokes, joined } = P;

// 1. Gates of the Inland Sea (x=14..144) framing a clear navigable water channel (x=58..80)
// & sheltered Inland Sea harbor with anchored tall ships (x=136..190).
function drawInlandSeaAndGate() {
  const parts = [];

  // Broad, sheer stepped coastal granite sea-gate headlands framing the open channel (x=58..80)
  const northPeak = [
    [14, SHORE], [14, 412], [18, 396], [24, 360], [32, 348], [48, 348],
    [52, 382], [56, 434], [58, SHORE],
  ];
  const southPeak = [
    [80, SHORE], [82, 444], [88, 398], [94, 370], [114, 370], [122, 404],
    [134, 448], [142, 496], [146, SHORE],
  ];
  parts.push(
    shape(northPeak, "foundation", PAL.graniteLt, "diagonal"),
    facet([[40, 348], [48, 348], [52, 382], [56, 434], [58, SHORE], [40, SHORE], [38, 414]], PAL.graniteMd, false),
    shape(southPeak, "foundation", PAL.graniteLt, "diagonal"),
    facet([[104, 370], [114, 370], [122, 404], [134, 448], [142, 496], [146, SHORE], [108, SHORE], [102, 428]], PAL.graniteMd, false),
    // Twin stone cannon bastions crowning both headlands
    ...[[40, 348], [104, 370]].map(([fx, fy]) => group(
      shape(box(fx - 12, fy - 12, 24, 12), "masonry", PAL.stoneLit, "brick"),
      facet(joined([
        box(fx - 12, fy - 16, 4.5, 4), box(fx - 4.5, fy - 16, 4.5, 4),
        box(fx + 3, fy - 16, 4.5, 4), box(fx + 8.5, fy - 16, 3.5, 4),
      ]), PAL.stoneShd, false),
      facet(joined([box(fx - 6, fy - 8, 3.5, 4.5), box(fx + 2.5, fy - 8, 3.5, 4.5)]), PAL.graniteDk, false),
    )),
  );

  // Sheltered Inland Sea harbor with finely engraved tall-ship masts and set sails (x=140..192)
  const rnd = dice(73);
  const hulls = [], sails = [], masts = [];
  for (let i = 0; i < 6; i++) {
    const sx = 144 + i * 8.4 + rnd(-1.2, 1.2);
    const sy = SHORE - (i % 2 ? 1 : 4);
    const mh = rnd(15, 25);
    hulls.push([[sx - 6, sy - 2.5], [sx + 6.5, sy - 2.5], [sx + 4.5, sy], [sx - 4.5, sy]]);
    sails.push([[sx, sy - mh], [sx + 5.5, sy - 5], [sx, sy - 4]]);
    masts.push([[sx, sy - 2.5], [sx, sy - mh - 2]]);
  }
  parts.push(
    facet(joined(sails), PAL.stoneLit, false),
    facet(joined(hulls), PAL.barkDk, false),
    strokes(masts, 0.8, PAL.barkDk),
  );

  return group(parts);
}

// 2. Guardian Mountain, Terraced Mercia, Matria's Sanctuary, Mercia Cathedral, Regent's Manor & Penitencia.
function drawMerciaAndPenitencia() {
  const parts = [];

  // Towering broad bare-granite GUARDIAN MOUNTAIN massif behind Mercia (summit x=346, y=212)
  parts.push(
    broadRidge([
      [176, SHORE], [202, 424], [238, 344], [276, 308], [312, 260],
      [346, 212], [388, 258], [428, 298], [464, 336], [504, 424], [534, SHORE],
    ], SHORE, 17),
  );

  // Broad stepped green agricultural terraces & urban bowl of Mercia (x=186..504)
  // Top arc at y=396 leaves a serene bare-granite band at y=300..366 directly above the Cathedral!
  const citySlope = smooth([
    [186, SHORE], [204, 456], [244, 420], [296, 404], [348, 396],
    [408, 404], [456, 424], [488, 466], [502, SHORE],
  ], 16);
  parts.push(
    shape([...citySlope, [186, SHORE]], "interior", PAL.leafLt, null),
    pen(smooth([[246, 416], [304, 398], [348, 392], [404, 398], [452, 418]], 14), 1.0, { tint: PAL.leafDk, press: [0.65, 0.65] }),
  );

  // Terraced whitewashed-stone & clay-tiled hillside houses of Mercia
  const rnd = dice(29);
  const walls = [], shades = [], roofs = [], wins = [];
  for (let row = 0; row < 5; row++) {
    for (let hx = 198 + rnd(0, 6); hx < 478; hx += rnd(13, 18)) {
      const hy = SHORE - 62 + row * 15 + rnd(-2, 2);
      const hw = rnd(9, 13.5), hh = rnd(8, 12.5);
      if ((hx + hw > 220 && hx < 280 && hy < SHORE - 16) ||
          (hx + hw > 304 && hx < 392 && hy < SHORE - 14) ||
          (hx + hw > 408 && hx < 474 && hy < SHORE - 18)) continue;
      if (hy - hh < heightAt(citySlope, hx) + 6 || hy - hh < heightAt(citySlope, hx + hw) + 6) continue;
      walls.push(box(hx, hy - hh, hw * 0.62, hh));
      shades.push(box(hx + hw * 0.62, hy - hh, hw * 0.38, hh));
      roofs.push([[hx - 1, hy - hh], [hx + hw * 0.5, hy - hh - 4.6], [hx + hw + 1, hy - hh]]);
      wins.push(box(hx + hw * 0.22, hy - hh * 0.62, 2.2, 3.2));
    }
  }
  parts.push(
    facet(joined(walls), PAL.stoneLit, false),
    facet(joined(shades), PAL.stoneShd, false),
    facet(joined(roofs), PAL.clayMid, false),
    facet(joined(wins), PAL.barkDk, false),
    shape(box(186, SHORE - 8, 308, 8), "masonry", PAL.stoneMid, "brick"),
  );

  // --- MONUMENT 1: THE MATRIA'S SANCTUARY (x=256, y=SHORE-32, generous meadow margin from mountain outline!) ---
  const sx = 256, sy = SHORE - 32;
  parts.push(
    shape(box(sx - 24, sy - 6, 48, 6), "masonry", PAL.stoneMid, null),
    shape(box(sx - 20, sy - 32, 40, 26), "masonry", PAL.stoneLit, "brick"),
    shape(box(sx - 15, sy - 42, 30, 10), "masonry", PAL.stoneLit, null),
    shape([[sx - 16, sy - 42], ...arc(sx, sy - 42, 16, 15, 180, 360, 12), [sx + 16, sy - 42]], "roof", PAL.ochreWarm, null),
    shape(ring(sx, sy - 60, 2.5, 2.5, 8), "metal", PAL.goldTrim, null),
    facet(joined(times(4, (i) => opening(sx - 16.5 + i * 8.8, sy - 25, 6.2, 19, "round"))), PAL.stoneShd, false),
    pen([[sx - 22, sy - 32], [sx + 22, sy - 32]], 1.2, { press: [1, 1] }),
  );

  // --- MONUMENT 2: THE CATHEDRAL OF MERCIA (x=348, y=SHORE-30, spires reaching y=396) ---
  const cx = 348, cy = SHORE - 30;
  const spireTower = (tx, tw, th, capH) => group(
    shape(box(tx - tw * 0.5, cy - th, tw, th), "masonry", PAL.stoneLit, "brick"),
    facet(box(tx + tw * 0.1, cy - th, tw * 0.4, th), PAL.stoneMid, false),
    shape([[tx - tw * 0.62, cy - th], [tx, cy - th - capH], [tx + tw * 0.62, cy - th]], "roof", PAL.clayMid, null),
    facet([[tx + tw * 0.08, cy - th], [tx, cy - th - capH], [tx + tw * 0.62, cy - th]], PAL.clayDk, false),
    shape(opening(tx - tw * 0.22, cy - th * 0.78, tw * 0.44, th * 0.22, "pointed"), "glass", PAL.glassTint, null),
    pen([[tx, cy - th - capH], [tx, cy - th - capH - 7]], 1.1, { tint: PAL.goldTrim, press: [1, 0.5] }),
  );
  parts.push(
    shape(smooth([[cx - 44, cy + 4], [cx - 36, cy - 4], [cx, cy - 7], [cx + 36, cy - 4], [cx + 44, cy + 4]], 10, true), "interior", PAL.leafMd, null),
    spireTower(cx - 28, 16, 60, 30),
    spireTower(cx + 28, 16, 60, 30),
    shape(box(cx - 22, cy - 46, 44, 46), "masonry", PAL.stoneLit, "brick"),
    shape([[cx - 24, cy - 46], [cx, cy - 70], [cx + 24, cy - 46]], "masonry", PAL.stoneMid, null),
    spireTower(cx, 15, 82, 38),
    shape(opening(cx - 11, cy - 35, 22, 35, "pointed"), "masonry", PAL.ochreWarm, null),
    shape(opening(cx - 7, cy - 27, 14, 27, "pointed"), "interior", PAL.barkDk, null),
    shape(ring(cx, cy - 50, 5.0, 5.0, 10), "glass", PAL.ochreWarm, null),
  );

  // --- MONUMENT 3: THE REGENT'S MANOR (x=434, y=SHORE-32, generous open meadow above roof!) ---
  const rx = 434, ry = SHORE - 32;
  parts.push(
    shape(box(rx - 26, ry - 30, 52, 30), "masonry", PAL.stoneLit, "brick"),
    shape(box(rx - 13, ry - 44, 26, 14), "masonry", PAL.stoneMid, null),
    shape([[rx - 30, ry - 30], [rx - 20, ry - 39], [rx + 20, ry - 39], [rx + 30, ry - 30]], "roof", PAL.clayMid, null),
    shape([[rx - 16, ry - 44], [rx - 9, ry - 53], [rx + 9, ry - 53], [rx + 16, ry - 44]], "roof", PAL.clayLit, null),
    facet(joined(times(5, (i) => opening(rx - 22 + i * 9.2, ry - 17, 6.8, 17, "round"))), PAL.stoneShd, false),
    facet(joined(times(3, (i) => box(rx - 9 + i * 7.5, ry - 41, 3.8, 6.5))), PAL.glassTint, false),
  );

  // --- PENITENCIA (x=496..536): walled border coastal town with clean harbor frontage ---
  parts.push(
    pineTree(494, SHORE - 26, 30, 14, PAL.leafDk),
    pineTree(534, SHORE - 22, 28, 13, PAL.leafMd),
    shape(box(502, SHORE - 30, 30, 20), "masonry", PAL.stoneMid, "brick"),
    shape([[500, SHORE - 30], [517, SHORE - 43], [534, SHORE - 30]], "roof", PAL.clayDk, null),
    shape(box(496, SHORE - 14, 42, 14), "masonry", PAL.stoneShd, "brick"),
  );

  return group(parts);
}

module.exports = {
  drawInlandSeaAndGate,
  drawMerciaAndPenitencia,
};
