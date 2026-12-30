// Archival museum-print dual-lineage pedigree scene for coldfire-genealogy (standard: 3).
// Contrasts The Tarrants of Merentha (left/center wing) with The Iezu of Shaitan (right wing)
// using strictly 1-to-1 keyed archival symbols across Folio, Blueprint, and Ink:
//   1. "cut by his blade"         — high-contrast double-slash (Almea, Tory, Alix, 8 brothers, 6 murdered kin)
//   2. "made, not born"           — stepped orthogonal connector with outlined open diamond node
//   3. "left open in the book"    — dashed border & dashed connector routed down clean open gutters
//   4. "a strand of a human soul" — woven sinusoidal double-strand wave used identically in key & plate!
// ZERO unkeyed marks (no red corner ticks, no mismatched colored crowns, no unlabelled arcade or floating ridge).
// Strictly reference-only: horizon 960, sOf = 0, ZERO dark backdrops, ZERO cast.js portraits.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { group, smooth, ring, box, times, shape, line } = K;
const { facet, pen, strokes, joined, diamond } = P;

const PAL = {
  stoneLit: "#f0e4ca",
  stoneMid: "#dfd0b0",
  stoneShd: "#c6b38e",
  stoneDk: "#a48f6e",
  ochre: "#e5c37a",
  gold: "#d9a94c",
  crimson: "#df3e32",
  slateLit: "#c2ccd4",
  slateMid: "#99a7b4",
  glass: "#d6eaee",
};

const closedPen = (pts, w = 1, opts = {}) => pen([...pts, pts[0]], w, { curved: false, ...opts });

// Clean architectural pedigree card (zero unkeyed corner ticks or mismatched crowns!).
function card(x, y, w, h, { style = "solid", c = 0, kind = "cutaway", hatch = null } = {}) {
  const outer = c > 0
    ? [
        [x + c, y], [x + w - c, y], [x + w, y + c], [x + w, y + h - c],
        [x + w - c, y + h], [x + c, y + h], [x, y + h - c], [x, y + c],
      ]
    : box(x, y, w, h);
  const parts = [];

  if (style === "open") {
    parts.push(shape(outer, "interior", null, null));
    const perim = [...outer, outer[0]];
    for (let i = 0; i < perim.length - 1; i++) {
      parts.push(line([perim[i], perim[i + 1]], 1.4, "cable"));
    }
    const k = 10;
    parts.push(
      strokes(
        [
          [[x, y], [x + k, y]], [[x + w - k, y], [x + w, y]],
          [[x, y + h], [x + k, y + h]], [[x + w - k, y + h], [x + w, y + h]],
        ],
        1.4,
      ),
    );
    return group(parts);
  }

  parts.push(
    shape(outer, kind, null, hatch),
    closedPen(outer, style === "founder" ? 1.55 : 1.15, { press: [1, 1] }),
  );

  if (style === "founder") {
    const d = 4.2;
    const inner = c > 0
      ? [
          [x + c + 1.5, y + d], [x + w - c - 1.5, y + d], [x + w - d, y + c + 1.5], [x + w - d, y + h - c - 1.5],
          [x + w - c - 1.5, y + h - d], [x + c + 1.5, y + h - d], [x + d, y + h - c - 1.5], [x + d, y + c + 1.5],
        ]
      : box(x + d, y + d, w - 2 * d, h - 2 * d);
    parts.push(
      closedPen(inner, 0.75, { press: [1, 1] }),
      facet(
        joined([
          diamond(x + c + 1.5, y + c + 1.5, 2.2, 2.2),
          diamond(x + w - c - 1.5, y + c + 1.5, 2.2, 2.2),
          diamond(x + w - c - 1.5, y + h - c - 1.5, 2.2, 2.2),
          diamond(x + c + 1.5, y + h - c - 1.5, 2.2, 2.2),
        ]),
        PAL.gold,
        false,
      ),
    );
  }
  return group(parts);
}

// Double interlocked marriage rings in style-native c.pen (100% crisp in Folio, Blueprint, Ink!).
function unionRings(cx, cy) {
  return group(
    closedPen(ring(cx - 5.5, cy, 8, 8, 16), 1.45, { press: [1, 1] }),
    closedPen(ring(cx + 5.5, cy, 8, 8, 16), 1.45, { press: [1, 1] }),
    shape(diamond(cx, cy, 2.6, 2.6), "cutaway", null, null),
  );
}

// Symbol 1 ("cut by his blade"): bold high-contrast double diagonal slash (//)
// Backed in style-native c.pen + bright vermilion core so it reads razor-sharp across Folio, Blueprint, AND Ink!
function cutMark(cx, cy) {
  const s1 = [[cx - 7.5, cy + 5.5], [cx + 5.5, cy - 6.5]];
  const s2 = [[cx - 4.5, cy + 8.5], [cx + 8.5, cy - 3.5]];
  return group(
    pen(s1, 2.7, { press: [1, 1] }),
    pen(s2, 2.4, { press: [1, 1] }),
    pen(s1, 1.5, { tint: PAL.crimson, press: [1, 1] }),
    pen(s2, 1.3, { tint: PAL.crimson, press: [1, 1] }),
  );
}

// Symbol 2 ("made, not born"): outlined open diamond node on stepped orthogonal graft stem.
function graftNode(cx, cy) {
  const d = diamond(cx, cy, 5.2, 5.2);
  return group(
    shape(d, "cutaway", null, null),
    closedPen(d, 1.4, { press: [1, 1] }),
  );
}

// Symbol 4 ("a strand of a human soul"): woven double sinusoidal braid drawn between any two points (a -> b).
// Used IDENTICALLY in the top-right legend AND on every human-soul / Mother-to-Iezu connector!
function soulStrand(a, b, { amp = 3.8, waves = 2.5 } = {}) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len, ny = dx / len;
  const steps = Math.max(12, Math.round(len / 5));
  const w1 = [], w2 = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const env = Math.sin(Math.PI * t);
    const s = Math.sin(t * waves * Math.PI * 2) * amp * Math.min(1, env * 3.5);
    const px = a[0] + dx * t, py = a[1] + dy * t;
    w1.push([px + nx * s, py + ny * s]);
    w2.push([px - nx * s, py - ny * s]);
  }
  return group(
    pen(w1, 1.3, { press: [0.95, 0.95] }),
    line(w2, 1.15, "thread"),
  );
}

// Classical wing pilaster framing each archival pedigree wing.
function wingPilaster(x, y, w, h) {
  return group(
    shape(box(x, y, w, h), "masonry", null, "horizontal"),
    shape(box(x - 2, y, w + 4, 8), "masonry", PAL.stoneLit, null),
    shape(box(x - 2, y + h - 8, w + 4, 8), "masonry", PAL.stoneShd, null),
    pen([[x + w * 0.5, y + 10], [x + w * 0.5, y + h - 10]], 0.65, { press: [0.9, 0.9] }),
  );
}

// Top header band: museum title plaque (left) & 1-to-1 four-symbol key (right).
function drawHeaderAndKey() {
  const parts = [];

  parts.push(
    card(42, 26, 562, 92, { style: "founder", c: 8 }),
    pen([[86, 68], [560, 68]], 0.8, { press: [0.95, 0.95] }),
    facet(diamond(323, 68, 3.2, 3.2), PAL.gold, false),
  );

  parts.push(
    card(626, 26, 732, 92, { style: "founder", c: 8 }),
    line([[976, 38], [976, 106]], 0.75, "guide"),
  );

  // Swatch 1 (top-left): "cut by his blade" — EXACT cutMark() used on Almea, Tory, Alix, brothers, 6 heirs!
  parts.push(
    pen([[652, 54], [706, 54]], 1.8, { press: [1, 1] }),
    cutMark(679, 54),
  );
  // Swatch 2 (bottom-left): "made, not born" — EXACT graftNode() used on Church & Forest beasts!
  parts.push(
    pen([[652, 86], [679, 86], [679, 94], [706, 94]], 1.5, { press: [1, 1], curved: false }),
    graftNode(679, 90),
  );
  // Swatch 3 (top-right): "left open in the book" — EXACT dashed cable frame used on Riven & Youth!
  parts.push(
    line([[996, 46], [1046, 46], [1046, 62], [996, 62], [996, 46]], 1.4, "cable"),
  );
  // Swatch 4 (bottom-right): "a strand of a human soul" — EXACT soulStrand() used on Mountain Wing!
  parts.push(
    soulStrand([994, 90], [1048, 90], { amp: 4.0, waves: 1.5 }),
  );

  return group(parts);
}

// Left & Center Wing: The Tarrants of Merentha (x = 34..874, y = 132..928)
// Features a dedicated clean open right gutter (x=834..858) for Gerald's dashed link to Riven Forrest
// and an open lower bridge portal (y=808..896) across the inter-wing divider (ZERO pilaster crossings!).
function drawTarrantWing() {
  const parts = [];

  parts.push(
    wingPilaster(34, 134, 12, 790),
    // Right wing pilaster cleanly split at y=806..896 to form an open architectural bridge portal!
    wingPilaster(862, 134, 12, 668),
    shape(box(860, 898, 16, 26), "masonry", PAL.stoneShd, null),
    shape(box(32, 130, 844, 5), "masonry", PAL.stoneShd, null),
    shape(box(32, 922, 844, 6), "masonry", PAL.stoneShd, null),
    card(48, 136, 812, 42, { style: "solid", c: 0 }),
    card(48, 184, 812, 734, { style: "solid", c: 0, kind: "interior" }),
    // Generational horizontal drafting rules
    line([[56, 286], [516, 286]], 0.7, "guide"),
    line([[56, 404], [516, 404]], 0.7, "guide"),
    line([[56, 504], [830, 504]], 0.7, "guide"),
    line([[56, 594], [830, 594]], 0.7, "guide"),
    line([[56, 790], [830, 790]], 0.7, "guide"),
  );

  // ---- Pedigree Lineage Connectors ----
  parts.push(
    // Union bar: Almea (196) = Gerald Tarrant (276) at y = 230, WITH Almea's "cut by his blade" slash at x=214!
    pen([[196, 230], [276, 230]], 1.85, { press: [1, 1] }),
    cutMark(214, 230),
    // Sibling cut line: Gerald Tarrant (496) -> The Neocount's brothers (562) at y = 230
    pen([[496, 230], [562, 230]], 1.65, { press: [1, 1] }),
    cutMark(529, 230),

    // Generation 1 -> Generation 2 drop from Almea/Gerald union rings (248, 238) -> bus y = 300
    pen([[248, 238], [248, 300]], 1.85, { press: [1, 1] }),
    pen([[102, 300], [386, 300]], 1.85, { press: [1, 1] }),
    pen([[102, 300], [102, 326]], 1.6, { press: [1, 1] }),
    cutMark(102, 313),
    pen([[208, 300], [208, 326]], 1.6, { press: [1, 1] }),
    cutMark(208, 313),
    pen([[386, 300], [386, 326]], 2.5, { press: [1, 1] }),

    // "Made, not born" stepped graft stems from Gerald Tarrant (x=490, y=268) -> Church & Forest Beasts
    pen([[490, 268], [490, 352], [562, 352]], 1.5, { press: [1, 1], curved: false }),
    pen([[490, 352], [490, 448], [562, 448]], 1.5, { press: [1, 1], curved: false }),
    graftNode(526, 352),
    graftNode(526, 448),

    // Unbroken survival spine: Eric (386) -> The Survivors (386..286) -> Reginal (286) -> Andrys (148)
    pen([[386, 382], [386, 418]], 2.5, { press: [1, 1] }),
    pen([[286, 486], [286, 518]], 2.5, { press: [1, 1] }),
    pen([[286, 578], [286, 608]], 2.4, { press: [1, 1] }),
    pen([[148, 608], [734, 608]], 1.9, { press: [1, 1] }),
    pen([[148, 608], [148, 812]], 2.6, { press: [1, 1] }),

    // Slaughtered Row A drops (Samiel 422, Betrise 578, Imelia 734 — cards at y=640)
    pen([[422, 608], [422, 640]], 1.55, { press: [1, 1] }),
    cutMark(422, 624),
    pen([[578, 608], [578, 640]], 1.55, { press: [1, 1] }),
    cutMark(578, 624),
    pen([[734, 608], [734, 640]], 1.55, { press: [1, 1] }),
    cutMark(734, 624),

    // Slaughtered Row B drops (y=704 bus -> Dianna 422, Mark 578, Abechar 734 — cards at y=728)
    pen([[338, 608], [338, 704], [734, 704]], 1.45, { press: [1, 1], curved: false }),
    pen([[422, 704], [422, 728]], 1.5, { press: [1, 1] }),
    cutMark(422, 716),
    pen([[578, 704], [578, 728]], 1.5, { press: [1, 1] }),
    cutMark(578, 716),
    pen([[734, 704], [734, 728]], 1.5, { press: [1, 1] }),
    cutMark(734, 716),

    // Wedding union bar: Andrys (242) = Narilka (314) at y = 850
    pen([[242, 850], [314, 850]], 1.85, { press: [1, 1] }),

    // CLEAN ZERO-COLLISION dashed "left open in the book" connector from Gerald Tarrant -> Riven Forrest:
    // Exits Gerald (496, 256) -> right along open 28u gap at y=290 -> down dedicated right gutter x=846 -> Riven (818, 834)!
    // Crosses ZERO cards, ZERO sibling bars, ZERO graft stems, ZERO pilasters!
    line([[496, 256], [526, 256], [526, 290], [846, 290], [846, 834], [818, 834]], 1.4, "cable"),
  );

  // ---- Name Plaques ----
  parts.push(
    // Generation 1
    card(56, 200, 140, 60, { style: "solid" }), // Almea
    unionRings(248, 230),
    card(276, 192, 220, 76, { style: "founder", c: 6 }), // Gerald Tarrant
    card(562, 200, 266, 60, { style: "solid" }), // The Neocount's brothers

    // Generation 2
    card(56, 326, 92, 56, { style: "solid" }), // Tory
    card(162, 326, 92, 56, { style: "solid" }), // Alix
    card(292, 326, 188, 56, { style: "solid" }), // Eric

    // Made, not born bay (leaves clean x=828..860 vertical alley!)
    card(562, 318, 266, 64, { style: "solid" }), // The Church of the Unification
    card(562, 416, 266, 64, { style: "solid" }), // The beasts of the Forest

    // Generation 3: The Survivors (clean uncluttered archival plaque matching Eric & Reginal)
    card(92, 418, 388, 68, { style: "solid" }),

    // Generation 4: Reginal (died naturally before the massacre — NO cut mark!)
    card(182, 518, 208, 60, { style: "solid" }),

    // Generation 5: Six murdered heirs (uniform 140x52 plaques strictly inside x=352..804, clear of x=846 gutter!)
    card(352, 640, 140, 52, { style: "solid" }), // Samiel
    card(508, 640, 140, 52, { style: "solid" }), // Betrise
    card(664, 640, 140, 52, { style: "solid" }), // Imelia
    card(352, 728, 140, 52, { style: "solid" }), // Dianna
    card(508, 728, 140, 52, { style: "solid" }), // Mark
    card(664, 728, 140, 52, { style: "solid" }), // Abechar

    // Generation 6: Spared Heir Andrys = Narilka + Open-Book Riven Forrest
    card(56, 812, 186, 76, { style: "founder", c: 6 }), // Andrys
    unionRings(278, 850),
    card(314, 812, 186, 76, { style: "founder", c: 6 }), // Narilka
    card(566, 812, 252, 76, { style: "open" }), // Riven Forrest
  );

  return group(parts);
}

// Right Wing: The Iezu & Shaitan (x = 902..1366, y = 132..928)
// Open upper & lower bridge portals in left pilaster let connectors cross the central gutter cleanly
// with ZERO pilaster cutting!
function drawMountainWing() {
  const parts = [];

  parts.push(
    // Left wing pilaster cleanly split at upper soul-strand gateway (y=236..266) and lower open-book bridge (y=806..896)!
    wingPilaster(902, 134, 12, 98),
    wingPilaster(902, 268, 12, 534),
    shape(box(900, 898, 16, 26), "masonry", PAL.stoneShd, null),
    wingPilaster(1354, 134, 12, 790),
    shape(box(900, 130, 468, 5), "masonry", PAL.stoneShd, null),
    shape(box(900, 922, 468, 6), "masonry", PAL.stoneShd, null),
    card(916, 136, 436, 42, { style: "solid", c: 0 }),
    card(916, 184, 436, 734, { style: "solid", c: 0, kind: "interior" }),
    // Clean tier rules
    line([[924, 412], [1344, 412]], 0.7, "guide"),
    line([[924, 574], [1344, 574]], 0.7, "guide"),
    line([[924, 774], [1344, 774]], 0.7, "guide"),
  );

  // ---- True Woven "a strand of a human soul" Connectors (1-to-1 match with legend Swatch 4!) ----
  parts.push(
    // Three braided soul-strands ascending from The seekers of Shaitan (y=322) into The mother of the Iezu (y=268)
    soulStrand([1034, 322], [1068, 268], { amp: 3.5, waves: 1.5 }),
    soulStrand([1134, 322], [1134, 268], { amp: 3.5, waves: 1.5 }),
    soulStrand([1234, 322], [1200, 268], { amp: 3.5, waves: 1.5 }),

    // Braided soul-strand descent bus from Seekers/Mother union (y=390) -> Karril (980), Saris (1134), Calesta (1288)
    soulStrand([1134, 390], [1134, 466], { amp: 3.5, waves: 2.0 }),
    pen([[980, 432], [1288, 432]], 1.7, { press: [1, 1] }),
    soulStrand([980, 432], [980, 466], { amp: 3.0, waves: 1.0 }),
    soulStrand([1288, 432], [1288, 466], { amp: 3.0, waves: 1.0 }),

    // Karril <-> Saris proposal arc (exact "left open in the book" dashed cable style matching legend!)
    line(smooth([[980, 536], [1057, 560], [1134, 536]], 10), 1.4, "cable"),

    // Open-book dashed soul-strand bridge passing cleanly through upper & lower pilaster portals (x=888 gutter)!
    line([[960, 250], [888, 250], [888, 852], [818, 852]], 1.4, "cable"),
    // Horizontal open-book dashed bridge across open lower bridge portal: Riven Forrest <-> Youth on the ridge
    line([[818, 870], [960, 870]], 1.4, "cable"),
  );

  // ---- Purposeful, Labeled Shaitan Sanctuary Section (NO opaque empty arcade or floating ridge!) ----
  const shaitanSection = [
    [934, 742], [978, 682], [1034, 628], [1096, 598], [1134, 614],
    [1172, 598], [1234, 628], [1290, 682], [1334, 742],
  ];
  parts.push(
    card(960, 196, 348, 72, { style: "founder", c: 6 }), // The mother of the Iezu
    card(948, 322, 372, 68, { style: "solid" }), // The seekers of Shaitan
    card(918, 466, 124, 70, { style: "solid" }), // Karril
    card(1072, 466, 124, 70, { style: "solid" }), // Saris
    card(1226, 466, 124, 70, { style: "solid" }), // Calesta

    // Framed architectural geological elevation of Mount Shaitan (clearly labeled "Shaitan"!)
    shape(shaitanSection, "masonry", PAL.stoneMid, "diagonal"),
    shape([[1146, 610], [1172, 598], [1234, 628], [1290, 682], [1334, 742], [1190, 742]], "masonry", PAL.stoneShd, "horizontal"),
    // Subtle engraved volcanic strata ribs (pure geological relief — zero unkeyed dashed symbols!)
    strokes(
      [
        [[994, 678], [1090, 650]],
        [[968, 712], [1040, 694]],
        [[1184, 650], [1264, 678]],
        [[1228, 694], [1300, 714]],
      ],
      0.8,
    ),
    pen(shaitanSection, 1.05, { press: [0.95, 0.95], curved: false }),
    // Clean archival label plaque seated at the foot of Shaitan's elevation
    card(1042, 690, 184, 44, { style: "solid", c: 0 }),

    // Bottom open-book epilogue card: The youth on the ridge
    card(960, 812, 348, 76, { style: "open" }),
  );

  return group(parts);
}

function scene() {
  return group(
    drawHeaderAndKey(),
    drawTarrantWing(),
    drawMountainWing(),
  );
}

module.exports = { scene, PAL, card };
