// Architectural & perimeter cutaway of the first colony camp on Erna (coldfire-camp):
// oval timber palisade with smoothly cosine-tapered front cutaway rail, northern & southern
// gates, 21 collision-free perimeter solar lamp standards, joined 3-pod longhouse, four
// architecturally distinct cutaway drop pods (quarantine, Lise's clinic, Leo's two offices),
// joined mess tent pavilion, waste tent, last row of tents, north field graves & chapel
// frame, and southern assembly field — separated cleanly by an unobstructed axial main avenue.
// All text-bearing floor/cutaway surfaces use style-native tint: null for AAA contrast across
// Folio (Parchment), Blueprint (Relief), and monochrome Ink.
// Strictly reference-only: ZERO cartoon figures, ZERO K.belongs() story layers, ZERO unkeyed
// resting ward plaques (Angie's wards belong strictly in the toggleable camp-wards overlay).
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { PAL } = require("./camp-scene");
const { group, place, smooth, ribbon, ring, box, times, shade, shape, line, opening } = K;
const { facet, pen, strokes } = P;

const CX = 712, CY = 656, RX = 404, RY = 166;
const onRing = (deg, k = 1) => [CX + Math.cos(K.rad(deg)) * RX * k, CY - Math.sin(K.rad(deg)) * RY * k];

// Smoothly tapered height for the sectioned near palisade arc (194°..346°):
// eases continuously from full gate-shoulder height (30u) down to cutaway parapet (14u)
// across the broad front face without abrupt vertical step notches at 5 & 7 o'clock!
function nearWallH(deg) {
  if (deg <= 220) {
    const t = Math.max(0, Math.min(1, (deg - 194) / 26));
    return 14 + 16 * 0.5 * (1 + Math.cos(t * Math.PI));
  }
  if (deg >= 320) {
    const t = Math.max(0, Math.min(1, (346 - deg) / 26));
    return 14 + 16 * 0.5 * (1 + Math.cos(t * Math.PI));
  }
  return 14;
}

// Architectural solar lamp stanchion: vertical post, cross-bracket, and glass lantern globe.
function lampPost(x, y, h = 16, r = 3.8) {
  return group(
    line([[x, y], [x, y - h]], 1.2, "wall"),
    line([[x - 3.4, y - h + 3], [x + 3.4, y - h + 3]], 0.8, "wall"),
    shape(ring(x, y - h - r * 0.5, r, r, 10), "glass", PAL.lampGold, null),
    facet(ring(x, y - h - r * 0.5, r * 0.45, r * 0.45, 8), PAL.lampCore, false),
  );
}

// Architectural drop pod with distinct per-pod profile and style-native tint: null cutaway interior.
function dropPod(x, y, w, h, interior, { style = "dome", hatch = "cross" } = {}) {
  const profiles = {
    dome: [[-0.5, 0], [-0.54, -0.24], [-0.46, -0.64], [-0.28, -0.92], [0, -1], [0.28, -0.92], [0.46, -0.64], [0.54, -0.24], [0.5, 0]],
    medical: [[-0.5, 0], [-0.5, -0.58], [-0.36, -0.86], [-0.14, -1], [0.14, -1], [0.36, -0.86], [0.5, -0.58], [0.5, 0]],
    smallOffice: [[-0.48, 0], [-0.52, -0.42], [-0.38, -0.84], [0, -0.98], [0.38, -0.84], [0.52, -0.42], [0.48, 0]],
    council: [[-0.5, 0], [-0.54, -0.32], [-0.48, -0.7], [-0.22, -0.96], [0, -1.02], [0.22, -0.96], [0.48, -0.7], [0.54, -0.32], [0.5, 0]],
  };
  const hull = (profiles[style] || profiles.dome).map(([a, b]) => [a * w, b * h]);
  const inner = hull.map(([a, b]) => [a * 0.84, b * 0.88 - 2.2]);
  const basePad = [[-0.48, 0], [-0.52, 4.5], [0.52, 4.5], [0.48, 0]].map(([a, b]) => [a * w, b]);
  return place(
    group(
      shape(basePad, "foundation", null, null),
      shape(hull, "metal", null, hatch),
      shape(inner, "cutaway", null, null),
      line([[-w * 0.4, -3], [w * 0.4, -3]], 1.15, "deck"),
      pen([[-w * 0.24, -h * 0.8], [-w * 0.28, -4]], 0.55, { tint: PAL.ironDk, press: [0.8, 0.8] }),
      pen([[w * 0.24, -h * 0.8], [w * 0.28, -4]], 0.55, { tint: PAL.ironDk, press: [0.8, 0.8] }),
      interior,
    ),
    x,
    y,
  );
}

// Drafted pitched canvas A-frame tent with ridge shadow and tension guy lines.
function pitchedTent(x, y, w, h, tint = PAL.canvasMid, { openFlap = false } = {}) {
  const hw = w / 2;
  const front = [[-hw, 0], [-hw * 0.86, -h * 0.44], [0, -h], [hw * 0.86, -h * 0.44], [hw, 0]];
  const shadeSide = [[-hw, 0], [-hw * 0.86, -h * 0.44], [0, -h], [-hw * 0.08, 0]];
  return place(
    group(
      shape(front, "roof", tint, null),
      facet(shadeSide, shade(tint, 0.86), false),
      openFlap
        ? shape([[-hw * 0.22, 0], [-hw * 0.14, -h * 0.54], [0, -h * 0.68], [hw * 0.14, -h * 0.54], [hw * 0.22, 0]], "interior", null, null)
        : line([[0, -h], [0, 0]], 0.85, "wall"),
      line([[-hw * 0.86, -h * 0.44], [-hw * 1.16, 1]], 0.55, "wall"),
      line([[hw * 0.86, -h * 0.44], [hw * 1.16, 1]], 0.55, "wall"),
    ),
    x,
    y,
  );
}

// Layer 4: Compound interior floor (tint: null cutaway), unobstructed axial main camp avenue,
// far palisade wall, joined 3-pod longhouse, and 10 far-wall lamp posts.
function drawCompoundFloorAndFarPalisade() {
  const parts = [];

  // Cleared compound terrace & internal compacted gravel walkways (all tint: null!)
  const padOuter = ring(CX, CY, RX + 13, RY + 11, 36);
  const padInner = ring(CX, CY, RX - 4, RY - 4, 36);
  parts.push(
    shape(padOuter, "foundation", null, "horizontal"),
    shape(padInner, "cutaway", null, null),
    // Wide unobstructed axial Main Avenue linking Northern Gate [308, 666] -> Southern Gate [1116, 666]
    shape(
      ribbon(smooth([[314, 666], [480, 666], [712, 666], [940, 666], [1110, 666]], 24), 19, 22),
      "interior",
      null,
      null,
    ),
    // Cross walkway connecting the 3-pod longhouse cleanly down to the Main Avenue
    // (stops at Main Avenue so the mess tent & its floor label sit on clean unobstructed floor!)
    shape(
      ribbon(smooth([[704, 534], [704, 600], [704, 666]], 18), 14, 16),
      "interior",
      null,
      null,
    ),
  );

  // Far palisade stockade wall (angles 12° to 168°, behind interior buildings)
  const farTop = times(36, (i) => {
    const a = 12 + (i / 35) * 156;
    const [px, py] = onRing(a);
    return [px, py - 38];
  });
  const farBot = times(36, (i) => onRing(168 - (i / 35) * 156));
  const farPlanks = times(58, (i) => {
    const a = 14 + (i / 57) * 152;
    const [px, py] = onRing(a);
    return [[px, py], [px, py - 38]];
  });
  parts.push(
    shape([...farTop, ...farBot], "masonry", PAL.timberMid, "brick"),
    strokes(farPlanks, 0.72, PAL.timberDk),
    pen(farTop.map(([x, y]) => [x, y + 7]), 1.35, { tint: PAL.timberDk, press: [1, 1] }),
    line(farTop, 1.15, "wall"),
  );

  // Three joined cargo pods forming the back-wall longhouse shelter (x = 610..784, y = 492..534)
  const lx = 610, ly = 492, lw = 174, lh = 42;
  parts.push(
    shape(box(lx, ly, lw, lh), "metal", PAL.ironLit, "cross"),
    shape(box(lx + 4, ly + 4, lw - 8, lh - 8), "cutaway", null, null),
    line([[lx + 58, ly], [lx + 58, ly + lh]], 1.35, "wall"),
    line([[lx + 116, ly], [lx + 116, ly + lh]], 1.35, "wall"),
    line([[lx + 6, ly + 21], [lx + lw - 6, ly + 21]], 1.1, "deck"),
    line([[lx + 6, ly + 35], [lx + lw - 6, ly + 35]], 1.1, "deck"),
    ...[0, 1, 2].map((b) =>
      group(
        shape(box(lx + 10 + b * 58, ly + 14, 40, 6), "masonry", PAL.timberLit, null),
        shape(box(lx + 10 + b * 58, ly + 28, 40, 6), "masonry", PAL.timberLit, null),
      ),
    ),
  );

  // Far palisade perimeter solar lamp standards (10 cleanly spaced along the rear stockade)
  for (const a of [18, 34, 50, 66, 82, 98, 114, 130, 146, 162]) {
    const [px, py] = onRing(a);
    parts.push(lampPost(px, py - 38, 16, 3.6));
  }

  return group(parts);
}

// Layer 5: Interior colony structures — neatly arranged north & south of the unobstructed
// Main Avenue (y = 666) with wide open whitespace for every resting & zoomed label!
function drawInteriorStructures() {
  const parts = [];

  // === UPPER INTERIOR TIER (north/rear of Main Avenue, y = 548..648) ===

  // 1. Waste tent & stone-curbed compost pit (x = 502, y = 588)
  parts.push(
    pitchedTent(502, 588, 56, 42, PAL.canvasOlive, { openFlap: true }),
    shape(ring(542, 586, 12, 6, 12), "foundation", null, "cross"),
  );

  // 2. Last row of tents — neat row of 4 pitched A-frame tents (x = 582..668, y = 556..592)
  parts.push(
    pitchedTent(584, 568, 38, 30, PAL.canvasMid),
    pitchedTent(622, 570, 40, 31, PAL.canvasLit),
    pitchedTent(658, 572, 38, 29, PAL.canvasMid),
    pitchedTent(604, 592, 38, 29, PAL.canvasShd),
  );

  // 3. Quarantine pod — west quadrant cutaway with stacked solar lanterns & cot (x = 408, baseY = 648)
  // Top reaches y = 586, clear of the far wall (y = 547), clear of Main Avenue (y = 656..676),
  // and >50u clear of all foreground palisade lamps!
  const qLamps = [[-22, -20], [-24, -34], [-15, -45], [0, -50], [15, -45], [24, -34], [22, -20]];
  parts.push(
    dropPod(
      408,
      648,
      78,
      64,
      group(
        shape(box(-19, -13, 38, 6.5), "masonry", PAL.timberLit, null),
        line([[-16, -6.5], [-16, -2]], 1.1, "wall"),
        line([[16, -6.5], [16, -2]], 1.1, "wall"),
        ...qLamps.map(([lx, ly]) => shape(ring(lx, ly, 2.8, 2.8, 8), "glass", PAL.lampGold, null)),
      ),
      { style: "dome", hatch: "cross" },
    ),
  );

  // 4. Lise's clinic — pressurized medical drop pod (x = 804, baseY = 644, top y = 584)
  // Leaves generous open floor above (y = 536..584) for resting title "Lise's clinic"!
  parts.push(
    dropPod(
      804,
      644,
      74,
      60,
      group(
        shape(box(-19, -14, 24, 6), "metal", PAL.ironLit, null),
        shape(box(9, -30, 13, 25), "glass", PAL.glassTint, null),
        line([[-14, -8], [-14, -2]], 1.0, "wall"),
        line([[1, -8], [1, -2]], 1.0, "wall"),
      ),
      { style: "medical", hatch: "horizontal" },
    ),
  );

  // 5. Leo's two offices — smaller original pod + larger council pod (tops y = 586..588)
  // Leaves generous open floor above (y = 524..586) for resting title "Leo's two offices"!
  parts.push(
    dropPod(
      898,
      636,
      58,
      50,
      group(
        shape(box(-13, -13, 26, 5.5), "masonry", PAL.timberLit, null),
        shape(box(-10, -24, 11, 9), "masonry", null, null),
      ),
      { style: "smallOffice", hatch: "diagonal" },
    ),
    dropPod(
      978,
      644,
      72,
      58,
      group(
        shape(box(-18, -14, 36, 6), "masonry", PAL.timberMid, null),
        shape(box(-15, -31, 30, 10), "masonry", null, "horizontal"),
        shape(ring(0, -43, 3.0, 3.0, 8), "glass", PAL.lampGold, null),
      ),
      { style: "council", hatch: "cross" },
    ),
  );

  // === LOWER INTERIOR TIER (south/front of Main Avenue, y = 684..754) ===

  // 6. North field — quiet burial plot (3 engraved headstones) & Dani's timber chapel frame (x = 516, y = 716)
  // Sits cleanly clear of Main Avenue above and >40u clear above front palisade & lamps!
  const graves = [[482, 726], [498, 730], [514, 726]].map(([gx, gy]) =>
    group(
      shape([[gx - 4.5, gy], [gx - 4.5, gy - 10], [gx - 2.2, gy - 13], [gx + 2.2, gy - 13], [gx + 4.5, gy - 10], [gx + 4.5, gy]], "masonry", null, null),
      line([[gx - 2.8, gy - 7.5], [gx + 2.8, gy - 7.5]], 0.55, "wall"),
    ),
  );
  parts.push(
    shape(ring(516, 718, 56, 20, 18), "interior", null, null),
    ...graves,
    shape(box(534, 702, 30, 21), "masonry", PAL.timberLit, null),
    shape([[530, 702], [549, 688], [568, 702]], "roof", PAL.timberMid, null),
    shape(opening(544, 710, 10, 13, "pointed"), "cutaway", null, null),
  );

  // 7. Mess tent — joined multi-bay refectory pavilion cut open in section (x = 704, baseY = 746)
  // Roof peak at y = 682 sits cleanly south of Main Avenue (y = 666), and base at y = 746
  // leaves wide open floor below (y = 746..796) for resting title "The mess tent"!
  const mx = 704, my = 746;
  parts.push(
    shape(box(mx - 76, my - 46, 152, 46), "cutaway", null, null),
    ...[-72, -36, 0, 36, 72].map((dx) =>
      shape(box(mx + dx - 2.0, my - 48, 4.0, 48), "masonry", PAL.timberDk, null),
    ),
    shape(box(mx - 58, my - 20, 116, 5.5), "masonry", PAL.timberLit, null),
    ...[-50, -16, 16, 50].map((dx) => shape(box(mx + dx - 1.6, my - 14.5, 3.2, 13.5), "masonry", PAL.timberDk, null)),
    shape(box(mx - 54, my - 9, 108, 3.5), "masonry", PAL.timberMid, null),
    shape(
      [[mx - 84, my - 44], [mx - 46, my - 61], [mx, my - 67], [mx + 46, my - 61], [mx + 84, my - 44], [mx + 42, my - 49], [mx, my - 51], [mx - 42, my - 49]],
      "roof",
      PAL.canvasLit,
      null,
    ),
    facet([[mx - 84, my - 44], [mx - 46, my - 61], [mx, my - 67], [mx, my - 51], [mx - 42, my - 49]], PAL.canvasMid, false),
  );

  // 8. Southern field — open assembly ground, stone bonfire hearth & ceremonial tarp (x = 922, y = 716)
  // Sits cleanly clear of Main Avenue above and >44u clear above front palisade & lamps!
  const sx = 922, sy = 716;
  parts.push(
    shape(ring(sx, sy, 62, 21, 20), "interior", null, null),
    line(ring(sx, sy, 62, 21, 20), 0.75, "guide"),
    shape(ring(sx - 26, sy - 1, 9.5, 4.8, 10), "foundation", null, "cross"),
    shape([[sx + 4, sy + 5], [sx + 13, sy - 5], [sx + 42, sy - 5], [sx + 50, sy + 5]], "cutaway", null, null),
  );

  return group(parts);
}

// Layer 6: Northern & Southern Gates (no stray marks!), continuously tapered near palisade arc,
// and foreground lamp standards strictly clear of all structures, graves, fields, and gate posts.
function drawGatesAndNearPalisade() {
  const parts = [];

  // Northern Gate (left palisade opening aligned cleanly to Main Avenue, x = 308, y = 668)
  const nx = 308, ny = 668;
  parts.push(
    shape(box(nx - 14, ny - 50, 28, 50), "masonry", PAL.timberMid, "brick"),
    shape(box(nx - 18, ny - 56, 7, 58), "masonry", PAL.timberDk, null),
    shape(box(nx + 11, ny - 56, 7, 58), "masonry", PAL.timberDk, null),
    shape(box(nx - 14, ny - 29, 28, 6), "metal", PAL.ironMid, null),
    // Single gate-post lamp cleanly atop the outer north post (clear of interior & palisade)
    lampPost(nx - 15, ny - 56, 16, 3.8),
  );

  // Southern Gate (right main double-leaf gateway aligned cleanly to Main Avenue, x = 1116, y = 674)
  const gx = 1116, gy = 674;
  parts.push(
    shape(box(gx - 24, gy - 68, 48, 68), "masonry", PAL.timberMid, "brick"),
    line([[gx, gy - 68], [gx, gy]], 1.35, "wall"),
    shape(box(gx - 26, gy - 38, 52, 7.5), "masonry", PAL.timberLit, null),
    shape(box(gx - 31, gy - 76, 8.5, 80), "masonry", PAL.timberDk, null),
    shape(box(gx + 22.5, gy - 76, 8.5, 80), "masonry", PAL.timberDk, null),
    // Twin gate-post lamps mounted cleanly atop both main posts (nearest palisade lamp is >40u away!)
    lampPost(gx - 27, gy - 76, 18, 4.1),
    lampPost(gx + 27, gy - 76, 18, 4.1),
  );

  // Continuously tapered near palisade arc (194°..346°, ZERO abrupt vertical notches!)
  const nSeg = 54;
  const nearTop = times(nSeg + 1, (i) => {
    const a = 194 + (i / nSeg) * 152;
    const [px, py] = onRing(a);
    return [px, py - nearWallH(a)];
  });
  const nearBot = times(nSeg + 1, (i) => onRing(346 - (i / nSeg) * 152));
  const nearPlanks = times(86, (i) => {
    const a = 196 + (i / 85) * 148;
    const [px, py] = onRing(a);
    return [[px, py], [px, py - nearWallH(a)]];
  });
  const capRail = nearTop.map(([x, y]) => [x, y + 3.5]);

  parts.push(
    shape([...nearTop, ...nearBot], "masonry", PAL.timberLit, "brick"),
    strokes(nearPlanks, 0.72, PAL.timberDk),
    pen(capRail, 1.3, { tint: PAL.timberDk, press: [1, 1] }),
    line(nearTop, 1.15, "wall"),
  );

  // Foreground solar lamp standards completing the Ring of Lamps:
  // Chosen angles avoid EVERY dome, gravestone, southern field, title text, and gate post!
  for (const a of [206, 224, 242, 258, 276, 294, 314, 332]) {
    const [px, py] = onRing(a);
    parts.push(lampPost(px, py - nearWallH(a), 14, 3.6));
  }

  return group(parts);
}

function drawCampScene() {
  const { drawTitlePlaque, drawLandscapeAndPlinth, drawLandingModule, drawWoodlandsAndClearing } = require("./camp-scene");
  return group(
    drawLandscapeAndPlinth(),
    drawLandingModule(),
    drawWoodlandsAndClearing(),
    drawCompoundFloorAndFarPalisade(),
    drawInteriorStructures(),
    drawGatesAndNearPalisade(),
    drawTitlePlaque(),
  );
}

module.exports = {
  CX,
  CY,
  RX,
  RY,
  onRing,
  drawCampScene,
};
