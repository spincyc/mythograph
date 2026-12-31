// Reference-only engraved civic architecture, refined copperplate slope hachures,
// rural field enclosures, waterfront piers, and cream parchment cartouche/key for
// solar-viron (standard: 3). Strictly timeless reference survey — ZERO baked routes,
// ZERO character figures, ZERO story-moment scenes or route owners.
"use strict";

const K = require("../../kit/shapes");
const { AT, TITLE_BOX, FORESTS, shift, villaGate, villaApproach, villaDrive, prisonGate, cemeteryGate } = require("./viron-geo");

const { shape, line, group, box, ring, ribbon, smooth, round, dist, dice, times, rad, shade } = K;

// Refined engraved civic palette (adapts cleanly to crisp grayscale in Ink via elevation.js toned()).
const PAL = {
  stone: "#cfc0a2",
  stoneDk: "#9e8b6f",
  civic: "#8d634f",
  civicLt: "#b48a72",
  temple: "#9b7252",
  roof: "#a96042",
  court: "#efe3c6",
  pit: "#4d433b",
  yellow: "#d9b45b",
  glass: "#b8d6d9",
  water: "#7aa9b3",
  wall: "#7c6b56",
  hachure: "#6b5743",
  ink: "#3a2a1e",
  green: "#7b915c",
  tent: "#dfd3b7",
  paper: "#f7ecd2",
  plaque: "#f8eed6",
  trim: "#7e5d38",
};

// Fine copperplate slope hachures — short, closely spaced, warm umber tapered ticks (no spiky caterpillar!).
function slopeHachures(path, length, { gap = 4.4, side = 1, seed = 5, width = 1.0, rimLine = true } = {}) {
  const rnd = dice(seed);
  const segs = [];
  let total = 0;
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1], b = path[i], l = dist(a, b);
    if (l < 1) continue;
    segs.push({ a, b, l, s0: total, dir: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] });
    total += l;
  }
  const atS = (s) => {
    for (const seg of segs) {
      if (s <= seg.s0 + seg.l) {
        const t = (s - seg.s0) / seg.l;
        return { at: [seg.a[0] + (seg.b[0] - seg.a[0]) * t, seg.a[1] + (seg.b[1] - seg.a[1]) * t], dir: seg.dir };
      }
    }
    const last = segs.at(-1);
    return { at: last.b, dir: last.dir };
  };
  const tris = [];
  for (let s = gap * 0.5; s < total; s += gap * rnd(0.84, 1.16)) {
    const { at, dir } = atS(s);
    const n = [-dir[1] * side, dir[0] * side];
    const h = length * rnd(0.7, 1.12);
    const lean = rnd(-0.07, 0.07);
    tris.push(
      shape(
        [
          [round(at[0] - dir[0] * width * 0.5), round(at[1] - dir[1] * width * 0.5)],
          [round(at[0] + dir[0] * width * 0.5), round(at[1] + dir[1] * width * 0.5)],
          [round(at[0] + (n[0] + dir[0] * lean) * h), round(at[1] + (n[1] + dir[1] * lean) * h)],
        ],
        "facet",
        PAL.hachure,
      ),
    );
  }
  return rimLine ? group(tris, line(path.map((p) => p.map(round)), 0.55, "wall")) : group(tris);
}

function rotRect([cx, cy], w, h, deg = 0) {
  const c = Math.cos(rad(deg)), s = Math.sin(rad(deg));
  return [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]].map(([x, y]) => [
    round(cx + x * c - y * s),
    round(cy + x * s + y * c),
  ]);
}

function buildingPlan(pts, tint, { hatch, inner, lines = [] } = {}) {
  const shd = pts.map(([x, y]) => [round(x + 1.8), round(y + 2.2)]);
  const parts = [shape(shd, "shade"), shape(pts, "masonry", tint, hatch)];
  if (inner) parts.push(shape(inner, "interior", PAL.court));
  for (const l of lines) parts.push(line(l.map((p) => p.map(round)), 0.5, "wall"));
  return group(...parts);
}

// Fine engraved masonry perimeter wall (clean double-line architectural wall instead of coarse battlements)
function masonryWall(pts, weight = 1.65) {
  return group(
    line(pts.map((p) => p.map(round)), weight, "wall"),
    line(pts.map((p) => p.map(round)), 0.45, "guide"),
  );
}

// Delicate dashed ring marking an estimated precinct
function estimateRing([cx, cy], rx, ry, seed = 11) {
  const n = 22;
  const pts = times(n + 1, (i) => {
    const a = (i / n) * Math.PI * 2;
    const w = 1 + 0.06 * Math.sin(a * 3 + seed);
    return [cx + rx * w * Math.cos(a), cy + ry * w * Math.sin(a)];
  });
  const segs = [];
  for (let i = 0; i < n; i += 2) {
    segs.push(line([pts[i].map(round), pts[i + 1].map(round)], 0.95, "guide"));
  }
  return group(...segs);
}

// ── 1. Refined Rural Countryside Hedgerows, Orchards & Outer Suburban Fringe ─
// Subtle organic stone field lines, small roadside cottages & hillside tree tufts —
// authentic 18th-century estate survey texture with ZERO floating dashed rectangles!
function buildRuralCountryside() {
  const parts = [];

  // Gentle organic stone field hedgerows along Endroad's wheatfields & hillsides (no crossing lines!)
  const hedgerows = [
    [[88, 134], [142, 144], [186, 158]],
    [[346, 114], [398, 120], [442, 116]],
    [[762, 142], [812, 144], [848, 136]],
    [[984, 168], [1038, 160], [1088, 166]],
  ];
  for (const h of hedgerows) {
    parts.push(line(smooth(h, 8).map((p) => p.map(round)), 0.42, "wall"));
  }

  // Quiet hillside orchard / tree-tuft clusters dotting the open northern & western countryside
  const treeTufts = [
    [104, 122], [112, 128], [118, 120],
    [354, 108], [362, 112], [368, 104], [434, 108], [441, 113],
    [682, 108], [690, 112], [685, 118],
    [820, 124], [828, 120], [834, 128],
    [996, 142], [1004, 138], [1010, 146], [1024, 142],
    [1184, 294], [1192, 298], [1198, 290],
    [156, 378], [164, 384], [170, 376],
    [340, 608], [348, 612], [356, 606],
  ];
  for (const [tx, ty] of treeTufts) {
    parts.push(shape(ring(tx, ty, 2.3, 2.3, 6), "facet", PAL.green));
  }

  // Scattered small suburban houses along outgoing roads (fading smoothly out of Viron!)
  const cottages = [
    [688, 560, 12, 8, -12], [718, 562, 11, 7, 8], [708, 594, 10, 7, -6],
    [872, 228, 11, 8, 18], [898, 214, 10, 7, -14],
    [1102, 434, 12, 8, 4], [1134, 452, 10, 7, -8], [1162, 432, 9, 6, 12],
    [224, 488, 12, 8, -36], [198, 496, 10, 7, -34],
    [432, 138, 11, 7, 4], [386, 138, 10, 7, 10],
  ];
  for (const [x, y, w, h, ang] of cottages) {
    parts.push(shape(rotRect([x, y], w, h, ang), "masonry", PAL.stone));
  }
  return group(...parts);
}

// ── 1b. Engraved Woodland Contours & Tree Stipple (visible in Ink, Parchment & Relief!) ─
// Because atlas/render/terrain.js omits land.forests in Ink style when survey:true,
// engraving delicate woodland contours & miniature tree crowns ensures every grove stays
// visibly drawn across ALL three visual styles!
function pointInPoly(pt, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > pt[1]) !== (yj > pt[1]) && pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function buildEngravedWoodlands() {
  const parts = [];
  // Open woodland groves (skip Blood's Villa [0], Old Cemetery [1], Manteion garden [4] which have stone walls)
  const openIndices = [5, 6, 7, 8, 9];
  const rnd = dice(73);
  for (const idx of openIndices) {
    const poly = FORESTS[idx];
    if (!poly || poly.length < 3) continue;
    const closed = [...poly, poly[0]];
    parts.push(line(closed, 0.55, "wall"));
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const [x, y] of poly) {
      if (x < x0) x0 = x;
      if (y < y0) y0 = y;
      if (x > x1) x1 = x;
      if (y > y1) y1 = y;
    }
    const step = 11.5;
    for (let y = y0 + 5; y <= y1 - 5; y += step * 0.85) {
      for (let x = x0 + 5; x <= x1 - 5; x += step) {
        const px = round(x + rnd(-3.2, 3.2)), py = round(y + rnd(-2.8, 2.8));
        if (pointInPoly([px, py], poly)) {
          parts.push(shape(ring(px, py, rnd(1.7, 2.4), rnd(1.6, 2.2), 6), "facet", PAL.green));
        }
      }
    }
  }
  return group(...parts);
}

// ── 2. Palatine Hill Terraces, Scylla Cliff Promontory & Paleo-Shore Bluff ───
function buildTopographicHachures() {
  // Palatine Hill escarpment — steepest on north, east & south, opening gently on the west toward Juzgado!
  const palNorthEast = smooth([
    [466, 236], [518, 206], [596, 200], [680, 208], [730, 240],
    [742, 286], [724, 336], [662, 358], [574, 358], [496, 340], [460, 316],
  ], 14);
  const palInnerArc = smooth([
    [486, 244], [534, 218], [608, 214], [680, 224], [718, 258],
    [714, 306], [664, 336], [580, 338], [512, 322],
  ], 14);
  // Gentler western slope hachures descending toward Juzgado (short delicate strokes)
  const palWestGentle = smooth([[460, 316], [444, 286], [450, 256], [466, 236]], 12);

  // Scylla's rugged boat-prow cliff scarp plunging into Lake Limna (inset slightly above coast)
  const scyllaEastCliff = smooth([[536, 778], [544, 816], [550, 844], [538, 864], [512, 878], [482, 880]], 12);
  const scyllaWestCliff = smooth([[482, 880], [448, 866], [420, 840], [392, 806], [358, 780]], 12);

  // Western lake cliff cove flanking Scylla's Western Cliff Cavern ([274, 766])
  const westernCliff = smooth([[310, 760], [288, 748], [260, 750], [242, 738]], 10);

  // Ancient recessed paleo-shoreline bluff behind The Orilla
  const paleoShore = smooth([[882, 608], [944, 616], [1006, 614], [1068, 602], [1128, 586]], 16);

  return group(
    slopeHachures(palNorthEast, 6.8, { gap: 4.2, side: -1, seed: 3, width: 1.05 }),
    slopeHachures(palInnerArc, 5.0, { gap: 4.8, side: -1, seed: 9, width: 0.9, rimLine: false }),
    slopeHachures(palWestGentle, 4.8, { gap: 5.6, side: -1, seed: 11, width: 0.85, rimLine: false }),
    slopeHachures(scyllaEastCliff, 6.8, { gap: 4.2, side: -1, seed: 13, width: 1.1, rimLine: false }),
    slopeHachures(scyllaWestCliff, 6.5, { gap: 4.5, side: -1, seed: 17, width: 1.05, rimLine: false }),
    slopeHachures(westernCliff, 5.5, { gap: 4.4, side: 1, seed: 19, width: 0.95, rimLine: false }),
    slopeHachures(paleoShore, 5.2, { gap: 5.8, side: 1, seed: 23, width: 0.9 }),
  );
}

// ── 3. Monumental Palatine Hill Civic Landmarks ──────────────────────────────
function buildPalatineMonuments() {
  const parts = [];

  // Prolocutor's Palace (western Palatine crest overlooking Juzgado, with circular bull's-eye hall)
  const [px, py] = AT["prolocutors-palace"];
  parts.push(
    buildingPlan(rotRect([px, py], 44, 30, -8), PAL.civic, {
      hatch: "cross",
      inner: rotRect([px, py], 20, 14, -8),
      lines: [
        [[px - 19, py - 11], [px + 19, py - 14]],
        [[px - 19, py + 13], [px + 19, py + 10]],
      ],
    }),
    // Circular western bull's-eye projection overlooking the Juzgado below
    shape(ring(px - 23, py + 2, 7.5, 7.5, 14), "masonry", PAL.civicLt),
    shape(ring(px - 23, py + 2, 3.6, 3.6, 10), "interior", PAL.court),
  );

  // Grand Manteion (monumental octagonal domed temple facing Prolocutor's Palace across Palatine plaza)
  const [gx, gy] = AT["grand-manteion"];
  parts.push(
    shape(ring(gx + 2, gy + 2.5, 22, 22, 8), "shade"),
    shape(ring(gx, gy, 21, 21, 8), "masonry", PAL.temple, "cross"),
    shape(ring(gx, gy, 14, 14, 16), "interior", PAL.court),
    shape(ring(gx, gy, 10, 10, 16), "masonry", shade(PAL.temple, 1.25)),
    shape(ring(gx - 2, gy - 2, 4.5, 4.5, 12), "facet", shade(PAL.temple, 1.55)),
    line(ring(gx, gy, 17.5, 17.5, 8).concat([ring(gx, gy, 17.5, 17.5, 8)[0]]), 0.5, "wall"),
  );

  // Paved Palatine Grand Plaza fountain/obelisk cleanly south of Grand Manteion title
  parts.push(
    shape(ring(576, 294, 5.0, 5.0, 10), "interior", PAL.court),
    line(ring(576, 294, 5.0, 5.0, 10).concat([ring(576, 294, 5.0, 5.0, 10)[0]]), 0.55, "wall"),
    shape(ring(576, 294, 1.7, 1.7, 6), "masonry", PAL.wall),
  );

  // Caldé's Palace (monumental courtyard palace + rear walled garden + oak + Quadrifons' Iron Door!)
  const [cx, cy] = AT["caldes-palace"];
  const [qx, qy] = AT["quadrifons-iron-door"];
  parts.push(
    buildingPlan(rotRect([cx, cy], 48, 34, 4), PAL.civic, {
      hatch: "cross",
      inner: rotRect([cx, cy], 24, 16, 4),
      lines: [
        [[cx - 20, cy - 13], [cx + 20, cy - 11]],
        [[cx - 20, cy + 12], [cx + 20, cy + 14]],
      ],
    }),
    // Corner pavilions of Caldé's Palace
    shape(box(cx - 25, cy - 19, 8, 8), "masonry", PAL.civicLt),
    shape(box(cx + 17, cy - 17, 8, 8), "masonry", PAL.civicLt),
    shape(box(cx - 25, cy + 11, 8, 8), "masonry", PAL.civicLt),
    shape(box(cx + 17, cy + 13, 8, 8), "masonry", PAL.civicLt),
    // Palace rear garden wall with crisp threshold gap at Quadrifons' Iron Door + garden oak canopy!
    masonryWall([[cx + 24, cy - 16], [qx + 3, cy - 16], [qx + 3, qy - 5]], 1.3),
    masonryWall([[qx + 3, qy + 5], [qx + 3, cy + 20], [cx + 24, cy + 20]], 1.3),
    shape(box(qx + 0.5, qy - 4.5, 5, 9), "metal", PAL.pit),
    shape(ring(qx - 9, qy - 3, 7, 6.5, 10), "facet", PAL.green),
  );

  // Ermine's (aristocratic hotel courtyard + luminous Glasshouse & Mirror Pool)
  const [ex, ey] = AT.ermines;
  const [mx, my] = AT["ermines-glasshouse-pool"];
  parts.push(
    buildingPlan(rotRect([ex, ey], 32, 22, -4), PAL.civicLt, {
      hatch: "diagonal",
      inner: rotRect([ex, ey], 14, 10, -4),
    }),
    shape(rotRect([mx, my], 22, 16, -4), "glass", PAL.glass),
    shape(ring(mx, my, 5.5, 4, 12), "water", PAL.water),
    line([[mx - 10, my], [mx + 10, my]], 0.45, "guide"),
    line([[mx, my - 7], [mx, my + 7]], 0.45, "guide"),
  );

  return group(...parts);
}

// ── 4. Western Civic Monuments (Juzgado, Alambrera, Alameda, Xiphias) ────────
function buildWesternMonuments() {
  const parts = [];

  // The Juzgado (massive gabled courthouse + twin square towers at western foot of Palatine)
  const [jx, jy] = AT["the-juzgado"];
  parts.push(
    buildingPlan(rotRect([jx, jy], 42, 26, -18), PAL.civic, {
      hatch: "cross",
      inner: rotRect([jx, jy], 18, 10, -18),
    }),
    shape(rotRect([jx - 17, jy - 8], 11, 11, -18), "masonry", shade(PAL.civic, 0.85)),
    shape(rotRect([jx + 16, jy + 6], 11, 11, -18), "masonry", shade(PAL.civic, 0.85)),
  );

  // The Alambrera (dreaded gray-walled fortress prison with corner bastions & recessed convict pit)
  const [ax, ay] = AT["the-alambrera"];
  parts.push(
    shape(box(ax - 22, ay - 18, 44, 36), "foundation", PAL.stoneDk, "cross"),
    shape(box(ax - 12, ay - 10, 24, 20), "facet", PAL.pit),
    masonryWall([shift(prisonGate, 6, 0), [ax + 22, ay - 18], [ax + 22, ay + 18],
      [ax - 22, ay + 18], [ax - 22, ay - 18], shift(prisonGate, -6, 0)], 1.8),
    shape(box(ax - 5, ay - 19, 10, 9), "facet", PAL.court),
    line([[ax - 12, ay - 10], [ax + 12, ay - 10], [ax + 12, ay + 10], [ax - 12, ay + 10], [ax - 12, ay - 10]], 0.85, "wall"),
    ...([[-23, -19], [16, -19], [-23, 12], [16, 12]].map(([dx, dy]) =>
      shape(box(ax + dx, ay + dy, 7, 7), "masonry", PAL.wall),
    )),
  );

  // Alameda poplar-tree double colonnade flanking the parade boulevard
  const alamedaTrees = [
    [184, 480], [206, 464], [228, 446], [250, 428], [272, 410], [312, 376], [334, 358],
    [202, 496], [224, 480], [246, 462], [268, 444], [290, 426], [328, 392], [350, 374],
  ];
  for (const [tx, ty] of alamedaTrees) {
    parts.push(shape(ring(tx, ty, 3.0, 3.0, 7), "facet", PAL.green));
  }

  // Master Xiphias's fencing hall
  const [xx, xy] = AT["master-xiphias-house"];
  parts.push(
    buildingPlan(rotRect([xx, xy], 24, 14, -42), PAL.stone, {
      hatch: "diagonal",
      lines: [[[xx - 7, xy + 5], [xx + 7, xy - 5]]],
    }),
  );

  return group(...parts);
}

// ── 5. Viron Market & Iconic Sun Street Quarter Compound ─────────────────────
function buildMarketAndSunStreet() {
  const parts = [];

  // Viron Market: paved commercial square with rows of merchant stalls + central market cross + Corn Exchange
  const [mkx, mky] = AT["viron-market"];
  parts.push(
    shape(box(mkx - 28, mky - 18, 56, 36), "interior", PAL.court),
    line([[mkx - 28, mky - 18], [mkx + 28, mky - 18], [mkx + 28, mky + 18], [mkx - 28, mky + 18], [mkx - 28, mky - 18]], 0.75, "wall"),
  );
  for (const dy of [-10, 5]) {
    for (let dx = -22; dx <= 16; dx += 9.5) {
      parts.push(shape(box(mkx + dx, mky + dy, 6.5, 4.5), "masonry", PAL.stone));
    }
  }
  // Market fountain/cross at center
  parts.push(shape(ring(mkx, mky, 2.8, 2.8, 8), "masonry", PAL.wall));

  const [cex, cey] = AT["viron-corn-exchange"];
  parts.push(buildingPlan(rotRect([cex, cey], 24, 13, 0), PAL.stoneDk, { hatch: "horizontal" }));

  // Sun Street Chapter Compound (exact Wolfe triangle where Silver Street meets Sun Street!):
  // 1) Triangular Manse at west vertex [802, 482]
  const [mnx, mny] = AT["sun-street-manse"];
  parts.push(
    buildingPlan([[mnx - 11, mny + 4], [mnx + 9, mny + 4], [mnx + 9, mny - 13]], PAL.roof, { hatch: "diagonal" }),
  );

  // 2) Sun Street Manteion garden stone wall + Grapevine Arbor [834, 476]
  const [arx, ary] = AT["manteion-garden-arbor"];
  parts.push(
    // Leave openings to the manse, the cenoby and the temple.
    masonryWall([[arx - 20, ary - 1], [arx - 20, ary - 11], [arx - 12, ary - 11]], 1.2),
    masonryWall([[arx - 1, ary - 11], [arx + 20, ary - 12], [arx + 20, ary - 4]], 1.2),
    shape(ring(arx, ary - 2, 5.2, 4.2, 8), "facet", PAL.green),
    line([[arx - 9, ary - 1], [arx + 9, ary - 1]], 0.5, "guide"),
    line([[arx, ary - 7], [arx, ary + 5]], 0.5, "guide"),
  );

  // 3) Sun Street Cenoby on diagonal Silver Street [820, 444] — cleanly separated from Manteion Garden wall!
  const [cnx, cny] = AT["sun-street-cenoby"];
  parts.push(buildingPlan(rotRect([cnx, cny], 22, 11, -38), PAL.civicLt, { hatch: "diagonal" }));

  // 4) Sun Street Manteion [868, 476] with rear Sacred Window Sanctum [868, 453]
  const [mtx, mty] = AT["sun-street-manteion"];
  parts.push(
    buildingPlan(box(mtx - 13, mty - 14, 26, 20), PAL.temple, {
      hatch: "cross",
      inner: box(mtx - 7, mty - 9, 14, 10),
    }),
    shape(box(mtx - 6, mty - 22, 12, 7), "glass", PAL.glass),
  );

  // 5) Ball Court [902, 476]
  const [bcx, bcy] = AT["ball-court"];
  parts.push(
    shape(box(bcx - 13, bcy - 12, 26, 18), "interior", PAL.court),
    line([[bcx - 13, bcy - 12], [bcx + 13, bcy - 12], [bcx + 13, bcy + 6], [bcx - 13, bcy + 6], [bcx - 13, bcy - 12]], 0.7, "wall"),
    line([[bcx, bcy - 12], [bcx, bcy + 6]], 0.45, "guide"),
  );

  // 6) Sun Street Palaestra [936, 476]
  const [plx, ply] = AT["sun-street-palaestra"];
  parts.push(buildingPlan(box(plx - 13, ply - 12, 26, 18), PAL.civicLt, { hatch: "horizontal" }));

  // Orchid's Yellow House [972, 514] on Lamp Street + rear Abandoned Manteion [994, 504]
  const [ox, oy] = AT["orchids-yellow-house"];
  const [oax, oay] = AT["orchids-abandoned-manteion"];
  parts.push(
    buildingPlan(rotRect([ox, oy], 24, 18, 8), PAL.yellow, {
      hatch: "diagonal",
      inner: rotRect([ox, oy], 10, 8, 8),
    }),
    buildingPlan(rotRect([oax, oay], 18, 13, 8), PAL.stoneDk, { hatch: "cross" }),
  );

  // Brick Street Manteion [1052, 442]
  const [brx, bry] = AT["brick-street-manteion"];
  parts.push(
    shape(ring(brx, bry, 12, 12, 8), "masonry", PAL.temple, "cross"),
    shape(ring(brx, bry, 6, 6, 12), "interior", PAL.court),
  );

  // The Cock Tavern cellar warehouse & Auk's Bolthole in the Orilla
  const [ckx, cky] = AT["the-cock-tavern"];
  const [akx, aky] = AT["auks-bolthole"];
  parts.push(
    buildingPlan(rotRect([ckx, cky], 18, 12, -12), PAL.stoneDk, { hatch: "horizontal" }),
    buildingPlan(rotRect([akx, aky], 15, 11, 14), PAL.stone, { hatch: "horizontal" }),
  );

  return group(...parts);
}

// ── 6. Northern Estates, Eastern Works & Southern Lake Limna Landmarks ───────
function buildOuterAndLakesideMonuments() {
  const parts = [];

  // Blood's Villa [555, 100] — refined double-line stone estate wall + OPEN unmeasured interior rooms
  // + circular Scylla's Fountain + low battlemented right-wing Conservatory!
  const [bx, by] = AT["bloods-villa"];
  const [fx, fy] = AT["scyllas-fountain"];
  const [mcx, mcy] = AT["mucors-room-conservatory"];
  parts.push(
    // Clean engraved estate wall (gate opening at south center [555, 144])
    masonryWall([[-11, 0], [-73, 0], [-75, -74], [79, -74], [81, 0], [11, 0]]
      .map(([dx, dy]) => shift(villaGate, dx, dy)), 1.75),
    shape(box(bx - 12, villaGate[1] - 3.5, 4.5, 6), "masonry", PAL.wall),
    shape(box(bx + 7.5, villaGate[1] - 3.5, 4.5, 6), "masonry", PAL.wall),
    // Gravel drive path from south gate around Scylla's Fountain to front portico
    line([villaApproach, ...villaDrive], 0.55, "guide"),
    // Quiet ornamental garden trees tucked cleanly inside the villa corners
    ...([[-60, -18], [-58, 22], [58, -18], [58, 26]].map(([dx, dy]) =>
      shape(ring(bx + dx, by + dy, 3.0, 3.0, 7), "facet", PAL.green),
    )),
    // Open-plan outer U-shaped villa shell (unmeasured interior rooms intentionally left blank!)
    shape(box(bx - 36, by - 16, 64, 24), "interior", PAL.paper),
    line(
      [
        [bx - 36, by + 8], [bx - 36, by - 16], [bx + 28, by - 16],
        [bx + 28, by + 8], [bx + 14, by + 8], [bx + 14, by - 4],
        [bx - 8, by - 4],
      ],
      1.6,
      "wall",
    ),
    line([[bx - 18, by - 4], [bx - 22, by - 4], [bx - 22, by + 8], [bx - 36, by + 8]], 1.6, "wall"),
    // Low battlemented right-wing Conservatory addition (Mucor's room)
    shape(box(mcx - 13, mcy - 10, 26, 20), "masonry", PAL.stone, "diagonal"),
    // Circular Scylla's Fountain on the front lawn court
    shape(ring(fx, fy, 7.5, 7.5, 14), "water", PAL.water),
    line(ring(fx, fy, 9.5, 9.5, 14).concat([ring(fx, fy, 9.5, 9.5, 14)[0]]), 0.75, "wall"),
  );

  // Great Pas's Godling Bridge [272, 130] spanning the NW brook gully on Endroad
  const [gbx, gby] = AT["godlings-bridge"];
  parts.push(
    shape(rotRect([gbx, gby], 26, 9, 26), "masonry", PAL.stone),
    line([[gbx - 12, gby - 8], [gbx + 12, gby + 3]], 1.2, "wall"),
    line([[gbx - 12, gby - 1], [gbx + 12, gby + 10]], 1.2, "wall"),
  );

  // Endroad rural farmstead cottages
  const [erx, ery] = AT.endroad;
  parts.push(
    buildingPlan(rotRect([erx - 12, ery - 8], 13, 9, 24), PAL.stone),
    buildingPlan(rotRect([erx + 10, ery + 6], 12, 8, 26), PAL.stone),
    buildingPlan(rotRect([erx - 4, ery + 12], 11, 8, 22), PAL.stone),
  );

  // Old Cemetery [898, 144] — refined stone enclosure wall, cypress rows & stone chapel vault
  const [ocx, ocy] = AT["old-cemetery"];
  parts.push(
    masonryWall([[-7, 0], [-39, 0], [-41, -48], [45, -50], [49, 0], [7, 0]]
      .map(([dx, dy]) => shift(cemeteryGate, dx, dy)), 1.4),
    estimateRing([ocx, ocy], 58, 36, 7),
    buildingPlan(box(ocx - 8, ocy - 5, 16, 10), PAL.stoneDk),
    ...([[-32, -12], [-18, -14], [18, -14], [32, -12], [-28, 10], [26, 10]].map(([dx, dy]) =>
      shape(ring(ocx + dx, ocy + dy, 3.2, 3.2, 6), "facet", PAL.green),
    )),
  );

  // Viron Talus Foundry [1134, 354] — twin furnace halls inside dashed estimate ring
  const [tfx, tfy] = AT["viron-talus-foundry"];
  parts.push(
    estimateRing([tfx, tfy], 48, 34, 15),
    buildingPlan(rotRect([tfx - 8, tfy - 4], 26, 14, -22), PAL.stoneDk, { hatch: "cross" }),
    buildingPlan(rotRect([tfx + 12, tfy + 8], 20, 12, -22), PAL.wall, { hatch: "horizontal" }),
  );

  // Subtle dashed estimate bounds for Burned Quarter (strictly inside Orilla cliff!), The Fisc & Schola.
  // ZERO wartime Trivigaunti Camp tents baked onto the timeless reference survey!
  parts.push(
    estimateRing(AT["burned-quarter"], 40, 24, 31),
    estimateRing(AT["the-fisc"], 32, 22, 41),
    estimateRing(AT.schola, 34, 24, 51),
  );

  // Subtle engraved western lake cliff cavern arch at [274, 766] (Caldé Ch. 1 western cliff inlet)
  const [cvx, cvy] = AT["scyllas-cliff-cavern"];
  parts.push(
    shape([[cvx - 5, cvy - 2], [cvx - 4, cvy - 7], [cvx, cvy - 9], [cvx + 4, cvy - 7], [cvx + 5, cvy - 2]], "facet", PAL.pit),
    line([[cvx - 6, cvy - 2], [cvx - 4, cvy - 8], [cvx, cvy - 10], [cvx + 4, cvy - 8], [cvx + 6, cvy - 2]], 0.9, "wall"),
  );

  // Limna Waterfront: stone quay embankment, flanking breakwater arms, wooden fishing piers,
  // skiffs, waterfront boathouses & The Rusty Lantern
  parts.push(
    line(smooth([[596, 738], [634, 720], [676, 713], [724, 718], [768, 730]], 10).map((p) => p.map(round)), 1.5, "wall"),
    // Flanking curved low stone breakwater arms sheltering Limna's small harbor
    shape(ribbon([[598, 738], [608, 756], [622, 760]], 3.2), "masonry", PAL.stoneDk),
    shape(ribbon([[764, 730], [752, 750], [738, 754]], 3.2), "masonry", PAL.stoneDk),
  );
  const piers = [
    [[624, 724], [630, 748]],
    [[656, 718], [660, 746]],
    [[694, 718], [692, 748]],
    [[732, 724], [724, 748]],
  ];
  for (const [a, b] of piers) {
    parts.push(shape(ribbon([a, b], 4.0), "masonry", PAL.wall));
  }
  for (const [sx, sy, ang] of [[638, 742, 72], [668, 740, 84], [700, 742, 96]]) {
    parts.push(shape(rotRect([sx, sy], 11, 3.6, ang), "masonry", PAL.civic));
  }
  for (const [hx, hy, ang] of [[612, 722, -24], [646, 712, -10], [682, 709, 2]]) {
    parts.push(shape(rotRect([hx, hy], 10, 6, ang), "masonry", PAL.stoneDk));
  }
  const [rlx, rly] = AT["the-rusty-lantern"];
  parts.push(buildingPlan(rotRect([rlx, rly], 16, 10, 18), PAL.roof, { hatch: "diagonal" }));

  // Shrine of Scylla [500, 858] — cliff-top pillared sanctuary overlooking Lake Limna's combers!
  const [scx, scy] = AT["shrine-of-scylla"];
  parts.push(
    shape(ring(scx + 2, scy + 2, 16, 16, 8), "shade"),
    shape(ring(scx, scy, 15, 15, 8), "masonry", PAL.temple, "cross"),
    shape(ring(scx, scy, 9, 9, 12), "interior", PAL.court),
    shape(ring(scx, scy, 4.2, 4.2, 10), "masonry", PAL.pit),
    line([[scx - 6, scy - 16], [scx + 6, scy - 16]], 0.75, "wall"),
    line([[scx - 5, scy - 18.5], [scx + 5, scy - 18.5]], 0.6, "wall"),
  );

  // Carved white resting stones dotting Pilgrims' Way
  for (const [wx, wy] of [[564, 732], [538, 739], [512, 756], [496, 784], [493, 818]]) {
    parts.push(shape(ring(wx, wy, 2.3, 2.3, 6), "interior", PAL.paper));
  }

  return group(...parts);
}

// ── 7. Cream Parchment Cartouche & Quiet Reference Key (in SE Lake Limna) ────
// Clean light-ground engraved plaque (crisp in Parchment, Relief & Ink; zero dark-on-dark halo!).
function buildCartoucheAndKey() {
  const [tx, ty, tw, th] = TITLE_BOX;
  // Balanced legend block inside tw=364: swatches [tx+40..tx+62], labels start at tx+74 (12u air gap!)
  const kx = tx + 40;
  const y0 = ty + 89;
  const dy = 21;
  return group(
    // Subtle offset shadow + cream parchment panel + double engraved rule + corner diamonds
    shape(box(tx + 4, ty + 4, tw, th), "shade"),
    shape(box(tx, ty, tw, th), "interior", PAL.plaque),
    line([[tx, ty], [tx + tw, ty], [tx + tw, ty + th], [tx, ty + th], [tx, ty]], 1.45, "wall"),
    line([[tx + 5, ty + 5], [tx + tw - 5, ty + 5], [tx + tw - 5, ty + th - 5], [tx + 5, ty + th - 5], [tx + 5, ty + 5]], 0.65, "wall"),
    // Corner engraved pips
    ...([[tx + 5, ty + 5], [tx + tw - 5, ty + 5], [tx + tw - 5, ty + th - 5], [tx + 5, ty + th - 5]].map(([px, py]) =>
      shape([[px, py - 3.2], [px + 3.2, py], [px, py + 3.2], [px - 3.2, py]], "facet", PAL.trim),
    )),
    // Scrollwork rule beneath subtitle
    line([[tx + 24, ty + 73], [tx + tw - 24, ty + 73]], 0.65, "wall"),
    shape([[tx + tw / 2, ty + 70.5], [tx + tw / 2 + 3.5, ty + 73], [tx + tw / 2, ty + 75.5], [tx + tw / 2 - 3.5, ty + 73]], "facet", PAL.trim),
    // Swatch 1: Palaces, temples & civic halls
    shape(box(kx, y0 - 7, 22, 11), "masonry", PAL.civic, "cross"),
    // Swatch 2: Engraved urban quarters
    shape(box(kx, y0 + dy - 7, 22, 11), "masonry", PAL.stone, "diagonal"),
    // Swatch 3: Palatine terraces & cliffs (miniature copperplate hachure bar)
    line([[kx, y0 + dy * 2 - 3], [kx + 22, y0 + dy * 2 - 3]], 0.85, "wall"),
    ...times(5, (i) =>
      shape(
        [[kx + 2 + i * 4.5, y0 + dy * 2 - 3], [kx + 3.6 + i * 4.5, y0 + dy * 2 - 3], [kx + 2.8 + i * 4.5, y0 + dy * 2 + 4]],
        "facet",
        PAL.hachure,
      ),
    ),
    // Swatch 4: Estimated quarters & camps (crisp dashed box)
    line([[kx, y0 + dy * 3 - 7], [kx + 9, y0 + dy * 3 - 7]], 1.0, "guide"),
    line([[kx + 13, y0 + dy * 3 - 7], [kx + 22, y0 + dy * 3 - 7]], 1.0, "guide"),
    line([[kx, y0 + dy * 3 + 3], [kx + 9, y0 + dy * 3 + 3]], 1.0, "guide"),
    line([[kx + 13, y0 + dy * 3 + 3], [kx + 22, y0 + dy * 3 + 3]], 1.0, "guide"),
    line([[kx, y0 + dy * 3 - 7], [kx, y0 + dy * 3 + 3]], 1.0, "guide"),
    line([[kx + 22, y0 + dy * 3 - 7], [kx + 22, y0 + dy * 3 + 3]], 1.0, "guide"),
    // Quiet bottom divider above schematic survey note
    line([[tx + 24, ty + 162], [tx + tw - 24, ty + 162]], 0.5, "guide"),
  );
}

function buildScene() {
  return group(
    buildRuralCountryside(),
    buildEngravedWoodlands(),
    buildTopographicHachures(),
    buildPalatineMonuments(),
    buildWesternMonuments(),
    buildMarketAndSunStreet(),
    buildOuterAndLakesideMonuments(),
    buildCartoucheAndKey(),
  );
}

module.exports = { buildScene };
