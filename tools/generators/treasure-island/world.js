#!/usr/bin/env node
// Reference-only Admiralty hydrographic atlas (standard: 3, Tier 2) for `treasure-island` — Flint’s Island.
// At rest renders strictly reference cartography: richly sculpted north-up dragon-shaped Treasure Island
// (~9 x 5 miles) and Skeleton Island, coastal shoal contours, tidal sandbar, Spy-glass / Foremast /
// Mizzenmast / Two-Peaked Hill relief, two winding swampy rivers, irregular pine & live-oak woodlands,
// marshes, framed NE title cartouche with 1-mile schematic scale bar, SW reference chart key, and SE
// Admiralty wind compass rose. ZERO baked red crosses, ZERO baked character routes, ZERO resting story
// captions. Three toggleable overlays (Flint’s three crosses & sightline, anchorages/tides/west-coast
// current, low fever swamps), Jim Hawkins’s unbroken solo circuit + nine solo routes, two guided tours,
// and two members-backed character groups load strictly from sources/treasure-island/ via tools/kit/source.js.
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const M = require("../../kit/map");
const T = require("../../kit/terrain");
const base = require("../../../atlas/render/base");
const { weigh, writeJSON: writeKitJSON } = require("../../kit/write");
const {
  loadSourceGroup,
  buildSourceIndex,
  sheetBooks,
  sheetTours,
  sheetWords,
  tagSheet,
  entityTag,
  outBase,
} = require("../../kit/source");

const { group, round, dist, smooth, box, ring } = K;
const { facet, pen, shadow } = P;

const GROUP = "treasure-island";
const SHEET_ID = "treasure-island";
const ROOT = path.resolve(__dirname, "../../..");
const DATA = path.join(ROOT, "data");
const BOOK_FILE = "books/treasure-island.json";

const PAPER = "#f6ebd0";
const INK = "#2e2217";
const GILT = "#b58a3c";
const SHOAL = "#486e7c";
const WATER_INK = "#224a59";
const FORT_INK = "#3b2c1e";
const MARSH_TINT = "#768a54";

// Framed NE museum title cartouche & SW 5-row reference-only chart key in open sea (clear of coasts & frame).
const TITLE_BOX = [962, 36, 382, 198];
const KEY_BOX = [42, 718, 286, 198];
const COMPASS_AT = [1166, 760];
const SCALE_MILE_W = 90;

const TEXT_KEYS = new Set([
  "note", "label", "name", "title", "limits", "text", "break", "heading", "time", "subtitle",
]);

function curly(s) {
  return String(s || "")
    .replace(/(^|[\s(\[—–-])'/g, "$1‘")
    .replace(/'/g, "’")
    .replace(/(^|[\s(\[—–-])"/g, "$1“")
    .replace(/"/g, "”");
}

function curlyTree(v) {
  if (Array.isArray(v)) return v.map(curlyTree);
  if (v && typeof v === "object") {
    const out = {};
    for (const [k, val] of Object.entries(v)) {
      out[k] = typeof val === "string" && TEXT_KEYS.has(k) ? curly(val) : curlyTree(val);
    }
    return out;
  }
  return v;
}

// ── 1. Geometry Helpers & Topology Guards ────────────────────────────────────

function cross2(a, b, c) {
  return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
}

function segHit(a, b, c, d) {
  const d1 = cross2(c, d, a), d2 = cross2(c, d, b);
  const d3 = cross2(a, b, c), d4 = cross2(a, b, d);
  if (!(((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0)))) return null;
  const denom = (b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0]);
  if (Math.abs(denom) < 1e-9) return null;
  const t = ((c[0] - a[0]) * (d[1] - c[1]) - (c[1] - a[1]) * (d[0] - c[0])) / denom;
  return [round(a[0] + t * (b[0] - a[0])), round(a[1] + t * (b[1] - a[1]))];
}

function assertNoRiverRidgeCrossings(rivers, ridges) {
  for (let ri = 0; ri < rivers.length; ri++) {
    const rv = rivers[ri];
    for (let gi = 0; gi < ridges.length; gi++) {
      const rg = ridges[gi];
      for (let i = 0; i < rv.length - 1; i++) {
        for (let j = 0; j < rg.length - 1; j++) {
          const hit = segHit(rv[i], rv[i + 1], rg[j], rg[j + 1]);
          if (hit) throw Error(`treasure-island geometry: river[${ri}] crosses ridge[${gi}] at ${JSON.stringify(hit)}`);
        }
      }
    }
  }
}

function sculptCoast(ctrl, { seed, rough = 0.68, torn = 3, reach = 1.15, capes = [], spits = [], firths = [] }) {
  const raw = T.coastline(ctrl, { seed, rough, torn, capes, spits, firths });
  return M.simplify(raw, reach).map((p) => p.map(round));
}

function organicBiome(ctrl, seed, rough = 0.92, reach = 1.2) {
  return M.simplify(T.coastline(ctrl, { seed, rough, torn: 2 }), reach).map((p) => p.map(round));
}

function meanderRiver(ctrl, seed, amp = 9.5) {
  const pts = smooth(ctrl, 8);
  const n = pts.length;
  if (n <= 2) return pts.map((p) => p.map(round));
  let s = seed >>> 0;
  const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 0xffffffff; };
  const p1 = rnd() * Math.PI * 2, p2 = rnd() * Math.PI * 2;
  const out = [pts[0].map(round)];
  for (let i = 1; i < n - 1; i++) {
    const t = i / (n - 1);
    const prev = pts[i - 1], next = pts[i + 1];
    const dx = next[0] - prev[0], dy = next[1] - prev[1];
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    const env = Math.sin(Math.PI * t);
    const wave = Math.sin(t * Math.PI * 4.2 + p1) * 0.65 + Math.sin(t * Math.PI * 8.4 + p2) * 0.35;
    out.push([round(pts[i][0] + nx * wave * amp * env), round(pts[i][1] + ny * wave * amp * env)]);
  }
  out.push(pts[n - 1].map(round));
  return out;
}

// Dashed Admiralty shoal contour polyline as crisp pen dashes (clean in Parchment, Relief, and Ink).
function dashedContour(ctrl, { dash = 7.5, gap = 6, weight = 0.85, tint = SHOAL, closed = false } = {}) {
  const pts = smooth(ctrl, 5, closed);
  const segs = closed ? [...pts, pts[0]] : pts;
  const parts = [];
  let carry = 0, drawing = true, cur = [];
  const flush = () => {
    if (cur.length >= 2) {
      parts.push(pen(cur.map((p) => p.map(round)), weight, { tint, press: [0.9, 0.9], curved: false }));
    }
    cur = [];
  };
  for (let i = 1; i < segs.length; i++) {
    let a = segs[i - 1], b = segs[i];
    let left = dist(a, b);
    while (left > 0.2) {
      const target = (drawing ? dash : gap) - carry;
      if (left <= target) {
        if (drawing) {
          if (!cur.length) cur.push(a);
          cur.push(b);
        }
        carry += left;
        left = 0;
      } else {
        const t = target / left;
        const m = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
        if (drawing) {
          if (!cur.length) cur.push(a);
          cur.push(m);
          flush();
        }
        a = m;
        left -= target;
        carry = 0;
        drawing = !drawing;
      }
    }
  }
  flush();
  return parts;
}

// ── 2. Island Cartography (Sculpted Coastlines, Winding Rivers, Relief, Irregular Woods) ─

function buildLandGeometry() {
  // Dragon-shaped Treasure Island (~9 x 5 miles, north-up) with articulated coves, rocky cliff
  // headlands, deep curved North Inlet estuary NE, crescent Rum Cove E, narrow Sandy Spit SE
  // sheltering Captain Kidd's Anchorage, Haulbowline Head SW, Yellow-Sand Bay & Cape of the Woods W.
  const mainIsland = sculptCoast(
    [
      [646, 60], [692, 52], [744, 58], [786, 56], [824, 78], [834, 98],
      [812, 114], [766, 118], [724, 134], [692, 158], [670, 196], [662, 236],
      [684, 250], [706, 224], [724, 188], [754, 160], [798, 146], [836, 144],
      [862, 168], [866, 204], [882, 238], [876, 276], [888, 310],
      [868, 334], [858, 348], [878, 366], [894, 396],
      [884, 434], [898, 474], [884, 514], [896, 558], [886, 602], [898, 650],
      [896, 704], [890, 748], [878, 784], [862, 792], [850, 778],
      [854, 742], [860, 706], [852, 684], [832, 676], [794, 684],
      [750, 692], [712, 694], [670, 696], [644, 706],
      [636, 740], [642, 776], [632, 816], [640, 852],
      [614, 880], [574, 896], [534, 884], [492, 898], [448, 892], [416, 882], [400, 858],
      [426, 830], [456, 802], [468, 764], [460, 718], [446, 672], [416, 640],
      [382, 608], [370, 576], [398, 546], [426, 510],
      [412, 470], [434, 430], [416, 386], [436, 340], [428, 294], [456, 250],
      [464, 206], [498, 168], [520, 126], [564, 102], [604, 78],
    ],
    {
      seed: 1884,
      rough: 0.62,
      torn: 2,
      reach: 1.05,
      capes: [
        { path: [[370, 576], [354, 570]], width: 15 },
        { path: [[400, 858], [386, 868]], width: 14 },
        { path: [[412, 470], [398, 464]], width: 12 },
        { path: [[894, 396], [906, 400]], width: 11 },
      ],
      firths: [
        { path: [[858, 348], [844, 348]], width: 12 },
        { path: [[434, 430], [448, 434]], width: 11 },
      ],
    },
  );

  // Skeleton Island: craggy, tooth-shaped rocky islet sheltering Captain Kidd's Anchorage on the south,
  // with a sharp eastern tooth aligned on Allardyce's E.S.E. by E. bearing.
  const skeletonIsland = sculptCoast(
    [
      [710, 796], [728, 778], [754, 780], [778, 770], [804, 774], [830, 772],
      [840, 784], [824, 798], [818, 814], [794, 824], [768, 818], [744, 828], [718, 816],
    ],
    {
      seed: 1891,
      rough: 0.78,
      torn: 1,
      reach: 0.8,
      capes: [{ path: [[830, 772], [842, 770]], width: 8 }],
      firths: [{ path: [[768, 818], [768, 808]], width: 8 }],
    },
  );

  const coast = [mainIsland, skeletonIsland];

  // Two winding swampy rivers draining southward into Captain Kidd's Anchorage (strictly source -> anchorage).
  // Spaced cleanly around the central marsh basin so neither watercourse crosses any resting label.
  const eastRiver = meanderRiver(
    [[766, 378], [744, 420], [764, 466], [730, 512], [752, 560], [724, 608], [736, 654], [722, 692], [722, 706]],
    403,
    9.5,
  );
  // Join feeder brook cleanly onto the eastern watercourse's exact midpoint vertex (zero confluence gap).
  const confluence = eastRiver.reduce((best, p) => (dist(p, [748, 558]) < dist(best, [748, 558]) ? p : best), eastRiver[0]);
  const feederBrook = meanderRiver([[634, 492], [656, 524], [690, 510], [718, 546], confluence], 409, 7.5);
  const secondRiver = meanderRiver([[582, 534], [608, 566], [584, 600], [620, 628], [606, 666], [644, 688], [648, 716]], 421, 9.0);
  const rivers = [eastRiver, feederBrook, secondRiver];

  // Hill Relief: Foremast Hill (N), towering Spy-glass Hill (center), Mizzenmast Hill (SW),
  // Two-Peaked Hill (NE), and northern cape ridge — zero crossings with rivers, zero peaks under labels!
  const ridges = [
    // Spy-glass Hill central massif & flanking shoulder (below Spy-glass Hill label at y=412)
    smooth([[530, 444], [552, 478], [544, 514]], 10).map((p) => p.map(round)),
    smooth([[568, 446], [588, 480], [578, 510]], 10).map((p) => p.map(round)),
    // Foremast Hill (north of Spy-glass, peaks start at y=256 cleanly below Foremast Hill label)
    smooth([[556, 256], [574, 290], [566, 318]], 10).map((p) => p.map(round)),
    // Mizzenmast Hill (bare dark cliffy height SW, peaks cleanly below Mizzenmast Hill label at y=794)
    smooth([[536, 826], [552, 854], [542, 876]], 10).map((p) => p.map(round)),
    // The Two-Peaked Hill (twin NE summits cleanly below label at y=272 and above Ben Gunn's Cave at y=340)
    smooth([[786, 294], [798, 322]], 8).map((p) => p.map(round)),
    smooth([[814, 292], [826, 320]], 8).map((p) => p.map(round)),
    // Northern headland ridge above North Inlet
    smooth([[672, 78], [716, 74], [752, 80]], 10).map((p) => p.map(round)),
  ];
  assertNoRiverRidgeCrossings(rivers, ridges);

  const hills = [
    // Spy-glass southern shoulder & plateau west brow
    smooth([[514, 548], [540, 572]], 8).map((p) => p.map(round)),
    smooth([[502, 650], [520, 682]], 8).map((p) => p.map(round)),
    // Haulbowline gentle rise east of the headland (keeps Haulbowline Head text completely clear)
    smooth([[466, 836], [492, 844]], 6).map((p) => p.map(round)),
    // Foremast flanking rises
    smooth([[596, 326], [622, 344]], 8).map((p) => p.map(round)),
    smooth([[510, 336], [532, 358]], 8).map((p) => p.map(round)),
    // North-east hummock near North Silver Cache
    smooth([[754, 222], [778, 240]], 8).map((p) => p.map(round)),
    // Stockade cleared knoll subtle rise
    smooth([[780, 636], [798, 646]], 6).map((p) => p.map(round)),
    // Skeleton Island central crag
    smooth([[746, 796], [790, 792]], 8).map((p) => p.map(round)),
  ];

  // Irregular, concave, terrain-hugging pine & live-oak woodlands (sculpted clear of resting labels!).
  const forests = [
    // Stockade Woods: northern & western timber arc framing the cleared Stockade knoll (clear of SE labels)
    organicBiome(
      [
        [740, 616], [766, 586], [812, 582], [846, 598], [844, 622],
        [808, 616], [774, 624], [762, 658], [738, 658],
      ],
      503, 0.85,
    ),
    // Cape of the Woods: jagged pine forest running from the western cape inland along the ridge
    organicBiome(
      [
        [384, 588], [414, 554], [450, 560], [478, 588], [492, 624],
        [456, 622], [434, 646], [404, 622],
      ],
      511, 0.88,
    ),
    // Spy-glass western pine belt framing the open elevated Spy-glass Plateau bench (x=520..602 open!)
    organicBiome(
      [
        [468, 646], [500, 622], [520, 648], [502, 694], [534, 720],
        [524, 756], [492, 756], [474, 712], [462, 680],
      ],
      527, 0.88,
    ),
    // Foremast western slope pines (trimmed east edge <= 510 so Spy-glass Hill title sits on clean parchment)
    organicBiome(
      [
        [450, 286], [486, 250], [510, 266], [504, 310], [512, 352],
        [502, 396], [474, 410], [458, 370], [442, 336],
      ],
      531, 0.88,
    ),
    // Northern inlet pine ridge (hugging the NW bank of North Inlet)
    organicBiome(
      [
        [574, 134], [622, 108], [666, 128], [652, 174], [656, 214],
        [618, 224], [602, 188], [568, 174],
      ],
      543, 0.88,
    ),
    // North-East Island Woods (trimmed south edge <= 212 so Two-Peaked Hill title floats cleanly below)
    organicBiome(
      [
        [718, 200], [752, 164], [802, 156], [848, 174], [844, 208],
        [808, 198], [776, 212], [742, 206], [718, 224],
      ],
      551, 0.86,
    ),
  ];

  // Low malarial marshes & broad reedy fen cleanly framed between the two swampy rivers
  const marshes = [
    organicBiome(
      [
        [634, 616], [668, 592], [714, 596], [726, 636], [716, 678],
        [688, 686], [652, 684], [638, 654], [628, 636],
      ],
      603, 0.78,
    ),
    organicBiome(
      [
        [658, 542], [696, 530], [726, 550], [716, 584], [682, 590], [656, 568],
      ],
      611, 0.78,
    ),
  ];

  return { coast, lakes: [], rivers, ridges, hills, forests, deserts: [], marshes, roads: [] };
}

// ── 3. Cross-Style Reference Hydrographic Glyphs & Furniture ─────────────────

function northGlyph([cx, cy], r) {
  const y = cy - r - 12, h = 10, w = 7;
  return group(
    pen([[cx - w / 2, y + h / 2], [cx - w / 2, y - h / 2]], 1.45, { tint: INK, press: [1, 1], curved: false }),
    pen([[cx - w / 2, y - h / 2], [cx + w / 2, y + h / 2]], 1.55, { tint: INK, press: [1, 1], curved: false }),
    pen([[cx + w / 2, y + h / 2], [cx + w / 2, y - h / 2]], 1.45, { tint: INK, press: [1, 1], curved: false }),
  );
}

// Unified Admiralty anchor-in-circle harbour emblem (r=5.2 matches portMark cleanly clear of adjacent labels!).
function portGlyph([cx, cy]) {
  return group(
    facet(ring(cx, cy, 5.2, 5.2, 14), WATER_INK),
    facet(ring(cx, cy, 3.8, 3.8, 14), PAPER),
    pen([[cx, cy - 2.8], [cx, cy + 2.8]], 0.95, { tint: WATER_INK, press: [1, 1], curved: false }),
    pen([[cx - 2.0, cy - 1.0], [cx + 2.0, cy - 1.0]], 0.85, { tint: WATER_INK, press: [1, 1], curved: false }),
    pen([[cx - 2.6, cy + 1.0], [cx, cy + 3.0], [cx + 2.6, cy + 1.0]], 0.9, { tint: WATER_INK, press: [1, 1], curved: false }),
  );
}

// Unified timber stockade palisade with interior log-house roof (renders identically across Parchment, Relief, Ink, and Key!).
function stockadeGlyph([cx, cy]) {
  return group(
    facet([[cx - 6.6, cy + 5.2], [cx - 6.6, cy - 5.2], [cx + 6.6, cy - 5.2], [cx + 6.6, cy + 5.2]], FORT_INK, false),
    facet([[cx - 4.9, cy + 3.6], [cx - 4.9, cy - 3.6], [cx + 4.9, cy - 3.6], [cx + 4.9, cy + 3.6]], PAPER, false),
    facet([[cx - 3.4, cy + 2.2], [cx - 3.4, cy - 0.8], [cx, cy - 3.2], [cx + 3.4, cy - 0.8], [cx + 3.4, cy + 2.2]], FORT_INK, false),
    pen([[cx - 7.0, cy - 5.6], [cx + 7.0, cy - 5.6]], 1.15, { tint: FORT_INK, press: [1, 1], curved: false }),
    pen([[cx - 7.0, cy + 5.6], [cx + 7.0, cy + 5.6]], 1.15, { tint: FORT_INK, press: [1, 1], curved: false }),
  );
}

// Unified engraved cavern-mouth arch for Ben Gunn's Cave (renders identically across Parchment, Relief, Ink, and Key!).
function caveGlyph([cx, cy]) {
  return group(
    facet(
      [[cx - 6, cy + 3], [cx - 5.5, cy - 2.5], [cx - 2.5, cy - 5.5], [cx + 2.5, cy - 5.5], [cx + 5.5, cy - 2.5], [cx + 6, cy + 3]],
      PAPER,
      false,
    ),
    facet(
      [[cx - 4.2, cy + 2.5], [cx - 3.8, cy - 1.5], [cx - 1.6, cy - 3.8], [cx + 1.6, cy - 3.8], [cx + 3.8, cy - 1.5], [cx + 4.2, cy + 2.5]],
      INK,
      false,
    ),
    pen([[cx - 6.5, cy + 3], [cx - 5.5, cy - 2.5], [cx - 2.5, cy - 5.5], [cx + 2.5, cy - 5.5], [cx + 5.5, cy - 2.5], [cx + 6.5, cy + 3]], 1.15, {
      tint: INK,
      press: [1, 1],
      curved: false,
    }),
  );
}

function buildTitleCartouche() {
  const [x, y, w, h] = TITLE_BOX;
  const midX = round(x + w / 2);
  const barX = round(midX - SCALE_MILE_W / 2);
  const barY = y + 128;
  return group(
    M.plaque(x, y, w, h, { kind: "plate", tint: PAPER }),
    pen([[x + 34, y + 66], [x + w - 34, y + 66]], 0.8, { tint: GILT, press: [1, 1], curved: false }),
    M.bar(barX, barY, SCALE_MILE_W, 4),
  );
}

function buildReferenceKey() {
  const [x, y, w, h] = KEY_BOX;
  const rule = (d, wt, tint = INK) =>
    pen([...box(x + d, y + d, w - 2 * d, h - 2 * d), [x + d, y + d]], wt, { tint, press: [1, 1], curved: false });
  const sx = x + 32;
  const r1 = y + 58, r2 = y + 88, r3 = y + 118, r4 = y + 148, r5 = y + 176;
  return group(
    shadow(box(x + 3, y + 4, w, h), false),
    facet(box(x, y, w, h), PAPER, false),
    rule(0, 1.35),
    rule(4.2, 0.55),
    pen([[x + 18, y + 38], [x + w - 18, y + 38]], 0.65, { tint: GILT, press: [1, 1], curved: false }),
    // Row 1: Harbour or anchorage (exact match to portGlyph across all styles)
    portGlyph([sx, r1]),
    // Row 2: Timber stockade (exact match to stockadeGlyph across all styles)
    stockadeGlyph([sx, r2]),
    // Row 3: Cave shelter (exact match to caveGlyph across all styles)
    caveGlyph([sx, r3 + 1]),
    // Row 4: Coastal shoals dashed hydrographic line
    ...dashedContour([[sx - 13, r4], [sx + 13, r4]], { dash: 4.5, gap: 3.5, weight: 1.2, tint: SHOAL }),
    // Row 5: Woods & marshes irregular swatch
    facet([[sx - 12, r5 + 3], [sx - 8, r5 - 4], [sx, r5 - 6], [sx + 11, r5 - 3], [sx + 9, r5 + 4], [sx - 4, r5 + 5]], MARSH_TINT, false),
  );
}

function buildAdmiraltyHydrography(coordById, on) {
  const [cx, cy] = COMPASS_AT;
  // Subtle Admiralty rhumb-line hairlines radiating strictly in open SE sea (clear of land & routes).
  const rhumb = [];
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const p0 = [round(cx + Math.cos(a) * 54), round(cy + Math.sin(a) * 54)];
    const len = i === 0 || i === 4 ? 118 : i === 2 || i === 6 ? 98 : 112;
    const p1 = [round(cx + Math.cos(a) * (54 + len)), round(cy + Math.sin(a) * (54 + len))];
    if (p1[0] > 940 && p1[0] < 1372 && p1[1] > 560 && p1[1] < 932) {
      rhumb.push(pen([p0, p1], 0.45, { tint: SHOAL, press: [0.85, 0.85], curved: false }));
    }
  }
  // Coastal bathymetric 3-fathom shoal contours & half-water sandbar — strictly verified in water (!on.dry)!
  const rawShoals = [
    // Skeleton Island outer shoal contour
    ...dashedContour(
      [[694, 796], [724, 764], [768, 756], [820, 756], [852, 772], [856, 798], [834, 826], [786, 844], [732, 838], [696, 820]],
      { dash: 7.5, gap: 6, weight: 0.9, closed: true },
    ),
    // Half-water tidal shoal bar joining Sandy Spit & Skeleton Island
    ...dashedContour([[842, 776], [854, 782]], { dash: 3.5, gap: 3, weight: 1.05 }),
    ...dashedContour([[838, 788], [856, 794]], { dash: 3.5, gap: 3, weight: 1.05 }),
    // North Inlet shoal channel approaches (strictly inside the open water mouth & fairway!)
    ...dashedContour([[858, 114], [826, 122], [784, 128], [744, 140], [714, 166], [694, 202]], { dash: 6.5, gap: 5.5, weight: 0.85 }),
    // Yellow-Sand Bay & Haulbowline Head surf breakers shoal line
    ...dashedContour([[380, 868], [412, 820], [448, 786], [452, 730], [434, 676], [398, 636], [356, 594]], { dash: 7.5, gap: 6.5, weight: 0.85 }),
    // East coast outer shoal shelf along Rum Cove & Sandy Spit
    ...dashedContour([[910, 316], [892, 346], [912, 384], [916, 478], [916, 596], [914, 718], [898, 790]], { dash: 8.5, gap: 7.5, weight: 0.8 }),
  ];
  // Guarantee zero shoal dashes ever touch dry land
  const shoals = rawShoals.filter((s) =>
    (s.lines || []).every((ln) => ln.points.every((pt) => !on.dry(pt[0], pt[1]))),
  );

  return group(
    M.rose(cx, cy, 46, { kind: "wind" }),
    northGlyph(COMPASS_AT, 46),
    // Cross-style keyed hydrographic symbols placed at exact settled coordinates
    portGlyph(coordById.get("north-inlet")),
    portGlyph(coordById.get("rum-cove")),
    portGlyph(coordById.get("proper-landing-place")),
    portGlyph(coordById.get("capt-kidds-anchorage")),
    stockadeGlyph(coordById.get("stockade")),
    caveGlyph(coordById.get("ben-gunns-cave")),
    ...rhumb,
    ...shoals,
  );
}

// ── 4. Scoped Gazetteer (100% Grounded in sources/treasure-island/) ──────────

// Strictly reference-only resting landmarks (1x, major: true, kind: "illustrated").
// Man-made & shelter landmarks carry keyed cross-style Admiralty glyphs; natural landforms carry typography only.
// Story-moment Mutineers' Swamp Camp is demoted to zoom (1.7x) & fever-swamps overlay; The Block House folds onto The Stockade.
const PLOTTED_SETTLEMENTS = {
  // ── Primary resting reference sites (1×) ──
  "north-inlet":               { at: [680, 240], offset: [-16, 8],  major: true, kind: "illustrated", snapShore: true },
  "ben-gunns-cave":            { at: [824, 340], offset: [-14, 4],  major: true, kind: "illustrated" },
  "rum-cove":                  { at: [872, 346], offset: [18, 4],   major: true, kind: "illustrated", snapShore: true },
  "cape-of-the-woods":         { at: [374, 576], offset: [-16, -4], major: true, kind: "illustrated", snapShore: true },
  "stockade":                  { at: [788, 650], offset: [14, -12], major: true, kind: "illustrated" },
  "proper-landing-place":      { at: [834, 678], offset: [14, -4],  major: true, kind: "illustrated", snapShore: true },
  "capt-kidds-anchorage":      { at: [736, 730], offset: [0, 14],   major: true, kind: "illustrated", allowWater: true },
  "spy-glass-plateau":         { at: [558, 682], offset: [0, -10],  major: true, kind: "illustrated" },
  "white-rock":                { at: [874, 768], offset: [16, 4],   major: true, kind: "illustrated", snapShore: true },
  "haulbowline-head":          { at: [406, 862], offset: [14, -2],  major: true, kind: "illustrated", snapShore: true },

  // ── Zoom-gated routable landmarks (revealed at 1.6×–2.1× or when selected route visits) ──
  "camp-among-the-swamps":     { at: [684, 566], offset: [-14, -8], minZoom: 1.7, kind: "landmark" },
  "stockade-tidal-shore":      { at: [796, 684], offset: [10, 12],  minZoom: 2.0, kind: "landmark", snapShore: true },
  "sandy-spit":                { at: [876, 710], offset: [14, 0],   minZoom: 1.6, kind: "landmark", snapShore: true },
  "hollow-beneath-the-white-rock": { at: [864, 782], offset: [14, 14], minZoom: 2.1, kind: "landmark", snapShore: true },
  "second-river-mouth":        { at: [648, 696], offset: [-12, -10], minZoom: 1.7, kind: "landmark", snapShore: true },
  "beach-with-the-gigs":       { at: [640, 750], offset: [-14, 6],  minZoom: 2.0, kind: "port", snapShore: true },
  "foot-of-the-big-pine":      { at: [604, 728], offset: [-10, 12], minZoom: 1.7, kind: "landmark" },
  "third-tall-tree":           { at: [512, 624], offset: [-12, -10], minZoom: 1.6, kind: "landmark" },
  "excavation":                { at: [496, 652], offset: [-14, 8],  minZoom: 2.0, kind: "landmark" },
  "cemetery":                  { at: [748, 396], offset: [12, 4],   minZoom: 1.8, kind: "landmark" },
  "live-oak-thicket":          { at: [704, 594], offset: [-12, 4],  minZoom: 1.9, kind: "landmark" },
};

// Routable natural hills rendered via places.titles (kind: "range") so ALL FOUR island hills share uniform italic relief typography!
const PLOTTED_HILL_STOPS = {
  "two-peaked-hill": { at: [806, 294], titleAt: [806, 272] },
  "mizzenmast-hill": { at: [536, 804], titleAt: [536, 792] },
};

// Zoom-gated non-routed landmarks (places.details), spaced cleanly from overlay crosses even on phone zoom!
const PLOTTED_DETAILS = {
  "north-cache":              { at: [772, 240], minZoom: 1.7, kind: "landmark" },
  "sand-hill":                { at: [712, 68],  minZoom: 1.8, kind: "landmark" },
  "three-masted-wreck":       { at: [674, 246], minZoom: 1.7, kind: "ruin" },
  "north-inlet-narrows":      { at: [796, 134], minZoom: 1.8, kind: "port" },
  "river-mouth":              { at: [718, 694], minZoom: 1.8, kind: "landmark" },
  "eastern-watercourse":      { at: [744, 466], minZoom: 2.0, kind: "landmark" },
  "little-green-dell":        { at: [684, 636], minZoom: 2.0, kind: "landmark" },
  "beach-near-the-stockade":  { at: [754, 688], minZoom: 2.2, kind: "landmark" },
  "knoll":                    { at: [792, 630], minZoom: 2.3, kind: "landmark" },
};

// Fold sub-features onto their exact canonical plotted location (the Block House stands INSIDE the Stockade palisade!).
const PLACE_PROJECT = {
  "block-house": "stockade",
  "shore-side-thicket": "second-river-mouth",
  "marshy-tract": "live-oak-thicket",
  "strip-of-wood": "proper-landing-place",
  "trees": "stockade",
  "east-coast": "sandy-spit",
  "fairway": "capt-kidds-anchorage",
  "north-east-island-woods": "two-peaked-hill",
  "island-marshes": "camp-among-the-swamps",
  "west-coast-sea": "haulbowline-head",
  "river-mouth": "capt-kidds-anchorage",
  "wood-under-the-union-jack": "stockade",
};

// ── 5. Toggleable World Overlays (defaultOn: false -> 100% Reference Plate at Rest) ──

function buildOverlays(say) {
  const goldAt = PLOTTED_SETTLEMENTS["third-tall-tree"].at;
  // Offset silver & arms red X marks slightly from zoomed detail dots so labels never collide on phone!
  const silverAt = [812, 224];
  const armsAt = [728, 96];
  const pointerAt = PLOTTED_SETTLEMENTS["foot-of-the-big-pine"].at;
  const swampCampAt = PLOTTED_SETTLEMENTS["camp-among-the-swamps"].at;

  return [
    {
      id: "flints-bearings",
      label: say("ov-flint-bearings-label"),
      note: say("ov-flint-bearings-note"),
      defaultOn: false,
      kind: "annotation",
      color: "#9c2824",
      lines: [
        // Allardyce's skeleton sightline: E.S.E. and by E. (101.25 deg) through Skeleton Island's eastern tooth
        // into open eastern sea, placing its label cleanly at [1076, 821] (clear of anchorage, White Rock, & rose).
        {
          points: [pointerAt, [836, 774], [978, 802]],
          width: 1.85,
          dash: [7, 4],
        },
        {
          points: [[978, 802], [1174, 841]],
          width: 1.55,
          dash: [5, 4],
          opacity: 0.78,
          label: say("ov-flint-ese"),
        },
        // Flint's reverse-side bearing: Spy-glass shoulder, a point N. of N.N.E. (11.25 deg E of N).
        // Upper labeled segment floats cleanly in open cream parchment south of Spy-glass peaks.
        {
          points: [goldAt, [542, 548]],
          width: 1.65,
          dash: [5, 4],
        },
        {
          points: [[542, 548], [556, 488]],
          width: 1.65,
          dash: [5, 4],
          label: say("ov-flint-nne"),
        },
        // Secondary triangulation ray from the Third Tall Tree toward Skeleton Island
        {
          points: [goldAt, [832, 774]],
          width: 1.15,
          dash: [2.5, 4],
          opacity: 0.62,
        },
      ],
      markers: [
        { at: goldAt, r: 7.5, kind: "cross", label: say("ov-flint-gold") },
        { at: silverAt, r: 6.8, kind: "cross", label: say("ov-flint-silver") },
        { at: armsAt, r: 6.8, kind: "cross", label: say("ov-flint-arms") },
        { at: pointerAt, r: 5.2, kind: "ring" },
      ],
    },
    {
      id: "currents-tides",
      label: say("ov-currents-tides-label"),
      note: say("ov-currents-tides-note"),
      defaultOn: false,
      kind: "current",
      color: "#1b5e7a",
      polygons: [
        // Tidal flats & half-water sandbar off Stockade and between Sandy Spit and Skeleton Island
        {
          points: [[746, 694], [834, 684], [858, 704], [856, 766], [838, 782], [818, 772], [824, 720], [748, 712]],
          opacity: 0.16,
          hatch: "dots",
          smooth: true,
        },
      ],
      lines: [
        // Westward ebb through Captain Kidd's Anchorage turning south out through Skeleton Island Straits
        {
          points: [[814, 724], [748, 742], [684, 756], [670, 816], [662, 876], [612, 906], [534, 916]],
          width: 2.1,
          smooth: true,
          label: say("ov-ebb-label"),
        },
        // West-coast current staying east of Chart Key (x >= 344 below y=718), then sweeping cleanly west of Cape of the Woods!
        {
          points: [[364, 902], [348, 818], [344, 714], [296, 668], [222, 616], [216, 536], [254, 442], [324, 316], [416, 142]],
          width: 2.1,
          smooth: true,
          label: say("ov-west-current-label"),
        },
        // Shoal approach channel into North Inlet Narrows
        {
          points: [[876, 108], [824, 128], [754, 146], [704, 184], [684, 224]],
          width: 1.65,
          dash: [5, 3],
          smooth: true,
        },
      ],
    },
    {
      id: "fever-swamps",
      label: say("ov-swamp-belt-label"),
      note: say("ov-swamp-belt-note"),
      defaultOn: false,
      kind: "zone",
      color: "#4f6b34",
      polygons: [
        // Framed strictly inside the western/central marsh basin; centroid sits at y~646 cleanly below "The Island Marshes"
        {
          points: [
            [624, 628], [654, 574], [708, 574], [724, 608], [724, 662],
            [708, 694], [654, 694], [626, 668],
          ],
          opacity: 0.19,
          hatch: "diag",
          smooth: true,
          label: say("ov-swamp-label"),
        },
      ],
      markers: [
        { at: swampCampAt, r: 6.4, kind: "ring" },
      ],
    },
  ];
}

// ── 6. Terrain-Verified Passage Routing (0 Land-Over-Water, 0 Ship-Over-Land) ─

function samplePassageCurve(bends) {
  if (bends.length > 2) {
    return base.sampleCubics(base.catmullRomCubics(bends, false, 0.5), 4).map((s) => [s.x, s.y]);
  }
  const out = [];
  for (let i = 1; i < bends.length; i++) {
    const p = bends[i - 1], q = bends[i];
    const n = Math.max(1, Math.ceil(dist(p, q) / 4));
    for (let k = 0; k <= n; k++) out.push([p[0] + ((q[0] - p[0]) * k) / n, p[1] + ((q[1] - p[1]) * k) / n]);
  }
  return out;
}

function worstViolation(pts, mode, on) {
  const a = pts[0], z = pts[pts.length - 1];
  const line = samplePassageCurve(pts);
  let run = 0, worst = 0;
  for (let i = 1; i < line.length; i++) {
    const pt = line[i];
    const bad = mode === "sea" ? on.dry(pt[0], pt[1]) : !on.dry(pt[0], pt[1]);
    if (Math.min(dist(pt, a), dist(pt, z)) <= 15 || !bad) {
      run = 0;
    } else {
      run += dist(line[i - 1], pt);
      if (run > worst) worst = run;
    }
  }
  return worst;
}

function arcMid(a, b, bend = 0.08) {
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
  const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
  const shift = Math.min(36, Math.max(3, len * Math.abs(bend))) * Math.sign(bend || 1);
  return [round(mx - (dy / len) * shift), round(my + (dx / len) * shift)];
}

// Explicit canonical coastal sea legs & dry-land trails between plotted stops (unordered unless directed).
const EXPLICIT_LEGS = {
  // Southern anchorage & boat landings (strictly open water)
  "capt-kidds-anchorage|second-river-mouth": { mode: "sea", via: [[692, 716]] },
  "capt-kidds-anchorage|foot-of-the-big-pine": { mode: "sea", via: [[686, 728], [642, 728]] },
  "capt-kidds-anchorage|beach-with-the-gigs": { mode: "sea", via: [[688, 738]] },
  "capt-kidds-anchorage|proper-landing-place": { mode: "sea", via: [[786, 712], [818, 698]] },
  "capt-kidds-anchorage|stockade": { mode: "sea", via: [[762, 704], [786, 686]] },
  "capt-kidds-anchorage|hollow-beneath-the-white-rock": { mode: "sea", via: [[796, 746], [838, 764]] },
  "capt-kidds-anchorage|sandy-spit": { mode: "sea", via: [[798, 722], [842, 718]] },
  // Coracle & Hispaniola western passage around Haulbowline Head and Cape of the Woods to North Inlet
  "capt-kidds-anchorage|haulbowline-head": {
    mode: "sea",
    via: [[676, 762], [666, 826], [646, 898], [526, 922], [412, 906]],
  },
  "haulbowline-head|cape-of-the-woods": {
    mode: "sea",
    via: [[358, 816], [340, 718], [336, 622]],
  },
  "cape-of-the-woods|north-inlet": {
    mode: "sea",
    via: [[336, 476], [368, 336], [420, 186], [516, 78], [646, 26], [794, 36], [868, 84], [852, 126], [762, 134], [704, 174]],
  },
  "capt-kidds-anchorage|north-inlet": {
    mode: "sea",
    via: [[676, 762], [666, 826], [646, 898], [516, 924], [386, 896], [334, 736], [328, 558], [372, 330], [442, 168], [548, 62], [684, 24], [826, 48], [868, 102], [824, 128], [750, 140], [702, 178]],
  },
  // East-coast boat run from anchorage/gigs to Rum Cove and North Inlet
  "beach-with-the-gigs|north-inlet": {
    mode: "sea",
    via: [[676, 774], [670, 844], [752, 864], [886, 836], [932, 706], [928, 526], [924, 354], [916, 198], [868, 118], [762, 134], [704, 176]],
  },
  "beach-with-the-gigs|rum-cove": {
    mode: "sea",
    via: [[676, 774], [670, 844], [752, 864], [886, 836], [932, 706], [928, 526], [922, 396]],
  },
  "north-inlet|rum-cove": {
    mode: "sea",
    via: [[704, 176], [762, 134], [860, 124], [902, 196], [916, 286]],
  },
  // Overland trails (100% dry land inside Treasure Island!)
  "north-inlet|stockade": { mode: "land", via: [[706, 286], [732, 368], [756, 464], [778, 562]] },
  "north-inlet|two-peaked-hill": { mode: "land", via: [[732, 256], [762, 276]] },
  "two-peaked-hill|stockade": { mode: "land", via: [[818, 422], [822, 540]] },
  "two-peaked-hill|cemetery": { mode: "land", via: [[768, 344]] },
  "two-peaked-hill|live-oak-thicket": { mode: "land", via: [[746, 434], [724, 518]] },
  "two-peaked-hill|stockade-tidal-shore": { mode: "land", via: [[822, 436], [824, 568]] },
  "cemetery|stockade": { mode: "land", via: [[766, 526]] },
  "cemetery|sandy-spit": { mode: "land", via: [[806, 512], [860, 622]] },
  "stockade|sandy-spit": { mode: "land", via: [[838, 660], [868, 680]] },
  "sandy-spit|hollow-beneath-the-white-rock": { mode: "land", via: [[876, 744]] },
  "stockade|hollow-beneath-the-white-rock": { mode: "land", via: [[844, 662], [872, 694], [876, 742]] },
  "sandy-spit|camp-among-the-swamps": { mode: "land", via: [[870, 676], [834, 630], [760, 594]] },
  "camp-among-the-swamps|stockade": { mode: "land", via: [[744, 606]] },
  "stockade|ben-gunns-cave": { mode: "land", via: [[826, 548], [836, 440]] },
  "ben-gunns-cave|excavation": { mode: "land", via: [[752, 420], [668, 494], [584, 586]] },
  "second-river-mouth|live-oak-thicket": { mode: "land", via: [[680, 648]] },
  "second-river-mouth|foot-of-the-big-pine": { mode: "land", via: [[624, 714]] },
  "foot-of-the-big-pine|spy-glass-plateau": { mode: "land", via: [[582, 708]] },
  "spy-glass-plateau|third-tall-tree": { mode: "land", via: [[546, 664]] },
  "third-tall-tree|excavation": { mode: "land", via: [[516, 654]] },
  "excavation|spy-glass-plateau": { mode: "land", via: [[540, 676]] },
  "excavation|mizzenmast-hill": { mode: "land", via: [[522, 744]] },
  "spy-glass-plateau|beach-with-the-gigs": { mode: "land", via: [[606, 720]] },
  "rum-cove|ben-gunns-cave": { mode: "land", via: [[850, 342]] },
  "second-river-mouth|camp-among-the-swamps": { mode: "land", via: [[664, 632]] },
  "proper-landing-place|stockade": { mode: "land", via: [[812, 662]] },
  "stockade|stockade-tidal-shore": { mode: "land", via: [[790, 666]] },
  "live-oak-thicket|stockade-tidal-shore": { mode: "land", via: [[746, 646]] },
  "cemetery|excavation": { mode: "land", via: [[668, 496], [584, 586]] },
};

function routeLeg(fromId, toId, coordById, on) {
  const a = coordById.get(fromId), b = coordById.get(toId);
  const k1 = `${fromId}|${toId}`, k2 = `${toId}|${fromId}`;
  if (EXPLICIT_LEGS[k1]) return EXPLICIT_LEGS[k1];
  if (EXPLICIT_LEGS[k2]) return { mode: EXPLICIT_LEGS[k2].mode, via: [...EXPLICIT_LEGS[k2].via].reverse() };

  for (const bend of [0.04, -0.04, 0.12, -0.12, 0.22, -0.22, 0.34, -0.34]) {
    const mid = arcMid(a, b, bend);
    if (worstViolation([a, mid, b], "land", on) <= 10) return { mode: "land", via: [mid] };
  }
  throw Error(`${SHEET_ID}: could not route dry land leg ${fromId} -> ${toId}`);
}

// ── 7. Route Colors & Source-Grounded Visit Hygiene ──────────────────────────

const ROUTE_TINTS = {
  "jim-hawkins": "#b52332",
  "long-john-silver": "#7a2c1c",
  "dr-livesey": "#1652b8",
  "captain-smollett": "#0c7c66",
  "squire-trelawney": "#6a327c",
  "abraham-gray": "#236e8a",
  "ben-gunn": "#9c6210",
  "israel-hands": "#8a3c58",
  "george-merry": "#5c4d24",
  "tom-morgan": "#4a5e2a",
};

const TOUR_TINTS = {
  "ti-three-crosses": "#9c2824",
  "ti-coracle-run": "#1b5e7a",
};

const GROUP_TINTS = {
  "faithful-party": "#1652b8",
  "mutineers": "#7a2c1c",
};

const SOLO_FALLBACK_NOTE = {
  "captain-smollett": ["route-smollett-note", "time-days-1-8"],
  "squire-trelawney": ["route-trelawney-note", "time-days-1-8"],
  "abraham-gray": ["route-gray-note", "time-days-1-8"],
  "ben-gunn": ["route-gunn-note", "time-three-years"],
  "israel-hands": ["route-hands-note", "time-days-1-6"],
  "george-merry": ["route-merry-note", "time-days-5-6"],
  "tom-morgan": ["route-morgan-note", "time-days-5-6"],
};

// Bespoke rich visits on the three major protagonists (+ both reading tours); companions carry full stops & route summaries.
const WITH_VISITS = new Set([
  "jim-hawkins",
  "long-john-silver",
  "dr-livesey",
]);

// Plain-English, perspective-distinct sourced captions from wording.captions replacing any raw Title-Case or duplicated visit note.
const VISIT_NOTE_KEY = {
  "jim-hawkins": {
    "XXIV:haulbowline-head": "v-jim-haulbowline",
    "XXIV:cape-of-the-woods": "v-jim-cape",
    "XXVI:north-inlet": "v-jim-north-inlet",
    "XXVII:north-inlet": "v-jim-north-inlet",
    "XXVII:two-peaked-hill": "v-jim-two-peaked-night",
    "XXXI:capt-kidds-anchorage": "v-jim-anchorage-31",
    "XXXII:spy-glass-plateau": "v-jim-plateau-32",
    "XXXIII:excavation": "v-jim-excavation",
    "XXXIII:spy-glass-plateau": "v-jim-plateau-33",
    "XXXIV:rum-cove": "v-jim-rum-cove-34",
    "XXXIV:north-inlet": "v-jim-embark",
  },
  "long-john-silver": {
    "XIII:capt-kidds-anchorage": "v-sil-anchorage-13",
    "XIII:second-river-mouth": "v-sil-second-river-13",
    "XVIII:stockade-tidal-shore": "v-sil-tidal-shore",
    "XX:stockade": "v-sil-stockade-20",
    "XXII:camp-among-the-swamps": "v-sil-swamp-camp",
    "XXVII:stockade": "v-sil-stockade-27",
    "XXX:stockade": "v-sil-stockade-27",
    "XXXI:capt-kidds-anchorage": "v-sil-anchorage-31",
    "XXXI:second-river-mouth": "v-sil-second-river-31",
    "XXXI:foot-of-the-big-pine": "v-sil-big-pine",
    "XXXII:spy-glass-plateau": "v-sil-plateau-32",
    "XXXII:third-tall-tree": "v-sil-third-pine",
    "XXXIII:excavation": "v-sil-excavation",
    "XXXIII:spy-glass-plateau": "v-sil-plateau-33",
    "XXXIII:beach-with-the-gigs": "v-sil-gigs",
    "XXXIII:north-inlet": "v-sil-north-inlet-33",
    "XXXIII:rum-cove": "v-sil-rum-cove",
    "XXXIII:ben-gunns-cave": "v-sil-cave",
    "XXXIV:rum-cove": "v-sil-rum-cove-34",
    "XXXIV:north-inlet": "v-sil-embark",
  },
  "dr-livesey": {
    "XIII:capt-kidds-anchorage": "v-liv-anchorage-13",
    "XVI:stockade": "v-liv-stockade-16",
    "XVI:capt-kidds-anchorage": "v-liv-anchorage-16",
    "XVII:proper-landing-place": "v-liv-landing",
    "XVIII:stockade": "v-liv-stockade-18",
    "XXI:stockade": "v-liv-stockade-18",
    "XXII:ben-gunns-cave": "v-liv-cave-22",
    "XXVIII:stockade": "v-liv-stockade-30",
    "XXX:stockade": "v-liv-stockade-30",
    "XXX:ben-gunns-cave": "v-liv-cave-30",
    "XXXIII:excavation": "v-liv-excavation",
    "XXXIII:spy-glass-plateau": "v-liv-plateau-33",
    "XXXIII:beach-with-the-gigs": "v-liv-gigs",
    "XXXIII:north-inlet": "v-liv-north-inlet-33",
    "XXXIII:rum-cove": "v-liv-rum-cove",
    "XXXIII:ben-gunns-cave": "v-liv-cave-33",
    "XXXIV:rum-cove": "v-liv-rum-cove-34",
    "XXXIV:north-inlet": "v-liv-embark",
  },
};

function stripBoilerplatePrefix(note) {
  return String(note || "")
    .replace(/^[^:]{2,56} at [^:]{2,56}:\s*/, "")
    .replace(/^[^:]{2,48} \([^)]{4,64}\):\s*/, "")
    .trim();
}

function looksTitleCaseHeadline(s) {
  const words = String(s || "").replace(/[^A-Za-z’'\s-]/g, "").split(/\s+/).filter((w) => w.length >= 4);
  if (words.length < 3) return false;
  const caps = words.filter((w) => /^[A-Z]/.test(w)).length;
  return caps / words.length >= 0.72;
}

const PROPER_WORDS = new Set([
  "Jim", "Hawkins", "Silver", "Silver’s", "Livesey", "Livesey’s", "Smollett", "Trelawney",
  "Ben", "Gunn", "Gunn’s", "Flint", "Flint’s", "Israel", "Hands", "Allardyce", "Allardyce’s",
  "Abraham", "Gray", "George", "Merry", "Tom", "Morgan", "Kidd’s", "Skeleton", "Island",
  "Spy-glass", "North", "Inlet", "Rum", "Cove", "White", "Rock", "Haulbowline", "Head",
  "Cape", "Woods", "Stockade", "Block", "House", "Union", "Jack", "Hispaniola", "Hispaniola’s",
  "Mizzenmast", "Foremast", "Two-Peaked", "Hill", "Plateau", "Walrus", "Captain", "Squire", "Dr.",
]);

function sentenceCaseCaption(raw, fallback) {
  const s = curly(String(raw || fallback || "").replace(/^(?:To|From)\s+/i, "").trim());
  const words = s.split(/\s+/).map((w, i) => {
    const clean = w.replace(/[,;:.]+$/, "");
    if (i === 0) return w.charAt(0).toUpperCase() + w.slice(1);
    if (PROPER_WORDS.has(clean)) return w;
    return w.toLowerCase();
  });
  return words.join(" ").replace(/[,;:\s]+$/, "");
}

function safeNote(raw, maxWords = 44) {
  const text = curly(stripBoilerplatePrefix(raw));
  const words = text.split(/\s+/);
  if (words.length <= maxWords) return text;
  const sents = text.split(/(?<=[.!?])\s+/);
  let out = "";
  for (const s of sents) {
    const cand = out ? `${out} ${s}` : s;
    if (cand.split(/\s+/).length <= maxWords) out = cand;
    else break;
  }
  return out || words.slice(0, maxWords).join(" ").replace(/[,;:\s]+$/, "") + ".";
}

// ── 8. Main Spec Builder ─────────────────────────────────────────────────────

function buildSpec() {
  const groupData = loadSourceGroup(GROUP);
  const sheet = groupData.sheets[SHEET_ID];
  const { say } = sheetWords(groupData, SHEET_ID);
  const geoSrc = buildSourceIndex(groupData, sheet.sources);

  const land = buildLandGeometry();
  const on = T.ground(land);
  const terrainFaults = T.groundFaults(land);
  if (terrainFaults.length) {
    throw Error(`${SHEET_ID}: terrain faults:\n  ` + terrainFaults.join("\n  "));
  }

  function snapDryShore(p) {
    const h = T.harbour(on, p);
    if (on.dry(h[0], h[1])) return h;
    const { at } = on.shore(p);
    for (const r of [4, 7, 10, 14]) {
      for (let i = 0; i < 16; i++) {
        const a = (i * Math.PI) / 8;
        const q = [round(at[0] + r * Math.cos(a)), round(at[1] + r * Math.sin(a))];
        if (on.dry(q[0], q[1])) return q;
      }
    }
    return h;
  }

  const coordById = new Map();
  const nameById = new Map();
  const idByName = new Map();

  // Verify every inland plotted settlement sits solidly on dry land!
  const wetFaults = [];
  for (const [pid, cfg] of Object.entries(PLOTTED_SETTLEMENTS)) {
    const rec = groupData.byId.places.get(pid);
    if (!rec) throw Error(`${SHEET_ID}: unknown place_id "${pid}"`);
    const name = curly(rec.name);
    const pt = cfg.snapShore ? snapDryShore(cfg.at) : cfg.at;
    if (!cfg.allowWater && !on.dry(pt[0], pt[1])) {
      wetFaults.push(`${pid} (${name}) at ${JSON.stringify(pt)}`);
    }
    coordById.set(pid, pt);
    nameById.set(pid, name);
    idByName.set(name, pid);
  }
  if (wetFaults.length) {
    throw Error(`${SHEET_ID}: wet inland settlements:\n  ` + wetFaults.join("\n  "));
  }

  const estimates = {};
  for (const [pid, cfg] of Object.entries(PLOTTED_HILL_STOPS)) {
    const rec = groupData.byId.places.get(pid);
    if (!rec) throw Error(`${SHEET_ID}: unknown hill place_id "${pid}"`);
    const name = curly(rec.name);
    if (!on.dry(cfg.at[0], cfg.at[1])) throw Error(`${SHEET_ID}: wet hill stop ${pid}`);
    estimates[name] = cfg.at;
    coordById.set(pid, cfg.at);
    nameById.set(pid, name);
    idByName.set(name, pid);
  }

  const details = {};
  for (const [pid, cfg] of Object.entries(PLOTTED_DETAILS)) {
    const rec = groupData.byId.places.get(pid);
    if (!rec) throw Error(`${SHEET_ID}: unknown detail place_id "${pid}"`);
    const name = curly(rec.name);
    details[name] = [cfg.at[0], cfg.at[1], cfg.minZoom, cfg.kind];
    coordById.set(pid, cfg.at);
    nameById.set(pid, name);
    idByName.set(name, pid);
  }

  // Project source itineraries onto plotted stops cleanly (eliminating same-chapter A->B->A micro-bounces).
  const srcBooks = sheetBooks(groupData, SHEET_ID);
  const bookSrc = buildSourceIndex(groupData, [], { autoAdd: true });
  const soloByItId = new Map();

  function projectStopId(visit, slug) {
    const pid = visit.place_id;
    if (pid === "treasure-island-isle") return null;
    // In Ch. XVI Captain Smollett stays continuously aboard Hispaniola until the fifth jolly-boat evacuation (Ch. XVII).
    if (slug === "captain-smollett" && visit.locator === "XVI" && pid === "stockade") return null;
    if (pid === "hispaniola") {
      // Ch. XXXIV weighing anchor out of North Inlet past the marooned mutineers.
      if (visit.locator === "XXXIV" && !/^From\b/i.test(visit.label || "")) return "north-inlet";
      return null;
    }
    if (pid === "stockade-woods") {
      // Dr. Livesey marches north to Ben Gunn's Cave in Ch. XXII and returns there after Ch. XXX truce (skip "From the woods" entry).
      if (slug === "dr-livesey" && (visit.locator === "XXII" || (visit.locator === "XXX" && !/^From\b/i.test(visit.label || "")))) {
        return "ben-gunns-cave";
      }
      return null;
    }
    if (pid === "ben-gunns-handmade-boat") {
      if (visit.locator === "XXIV") return "cape-of-the-woods";
      return "capt-kidds-anchorage";
    }
    if (pid in PLOTTED_SETTLEMENTS || pid in PLOTTED_HILL_STOPS) return pid;
    if (pid in PLACE_PROJECT) return PLACE_PROJECT[pid];
    return null;
  }

  function preferVisit(cur, cand) {
    const curClean = stripBoilerplatePrefix(cur.note);
    const candClean = stripBoilerplatePrefix(cand.note);
    const curTitle = looksTitleCaseHeadline(curClean);
    const candTitle = looksTitleCaseHeadline(candClean);
    if (curTitle && !candTitle) return cand;
    if (!curTitle && candTitle) return cur;
    return candClean.length > curClean.length ? cand : cur;
  }

  const routes = [];
  for (const rt of srcBooks[0].routes) {
    const slug = rt.key;
    const rawProjected = [];
    for (const v of rt.visits) {
      let pid = projectStopId(v, slug);
      if (!pid) {
        if (slug === "israel-hands" && v.place_id === "treasure-island-isle" && rawProjected.length === 0) {
          pid = "capt-kidds-anchorage";
        } else {
          continue;
        }
      }
      const prev = rawProjected.at(-1);
      if (prev && prev.pid === pid) {
        prev.v = preferVisit(prev.v, v);
        continue;
      }
      // Collapse same-chapter A -> B -> A scene-boundary bounce (e.g. Ch. XV Cemetery -> "From Two-Peaked Hill" -> "To Cemetery").
      if (
        rawProjected.length >= 2 &&
        rawProjected.at(-2).pid === pid &&
        rawProjected.at(-1).v.locator === v.locator &&
        rawProjected.at(-2).v.locator === v.locator
      ) {
        const mid = rawProjected.pop();
        if (/^From\b/i.test(mid.v.label || "")) {
          // Mid was a misordered departure marker; merge destination v cleanly into A.
          rawProjected.at(-1).v = preferVisit(rawProjected.at(-1).v, v);
        } else {
          rawProjected.at(-1).v = preferVisit(rawProjected.at(-1).v, v);
          rawProjected.push(mid);
        }
        continue;
      }
      // In Ch. XXXIII (u0034 ¶29, ¶31), Abraham Gray evacuates from The Stockade to Ben Gunn's Cave during the truce
      // before marching diagonally NE->SW with Livesey & Ben Gunn to ambush the empty pit!
      if (slug === "abraham-gray" && prev && prev.pid === "stockade" && pid === "excavation") {
        rawProjected.push({ pid: "ben-gunns-cave", place: nameById.get("ben-gunns-cave"), v });
      }
      rawProjected.push({ pid, place: nameById.get(pid), v });
    }

    // Final consecutive dedup pass (merges adjacent visits mapped onto the same plotted place, e.g. Ch. XIX + XVIII Stockade).
    const collapsed = [];
    for (const item of rawProjected) {
      if (collapsed.length && collapsed.at(-1).place === item.place) {
        collapsed.at(-1).v = preferVisit(collapsed.at(-1).v, item.v);
        continue;
      }
      collapsed.push(item);
    }

    // Include Ch. XXXIV boat embarkation via Rum Cove -> North Inlet (carrying bullion & wounded Smollett by gig, NOT overland!).
    const fullJourney = groupData.byId.itineraries.get(rt.id);
    const embarkVisit = fullJourney?.visits.find(
      (v) => v.locator === "XXXIV" && v.place_id === "hispaniola" && !/^From\b/i.test(v.label || ""),
    );
    if (embarkVisit && collapsed.at(-1)?.pid !== "north-inlet") {
      if (collapsed.at(-1)?.pid === "ben-gunns-cave") {
        collapsed.push({ pid: "rum-cove", place: nameById.get("rum-cove"), v: embarkVisit });
      }
      collapsed.push({ pid: "north-inlet", place: nameById.get("north-inlet"), v: embarkVisit });
    } else if (
      slug === "long-john-silver" &&
      collapsed.length >= 2 &&
      collapsed.at(-1).pid === "north-inlet" &&
      collapsed.at(-2).pid === "ben-gunns-cave"
    ) {
      // Silver's own Ch. XXXIV North Inlet visit also embarks by boat from Rum Cove, not overland across Two-Peaked Hill!
      const finalStop = collapsed.pop();
      collapsed.push({ pid: "rum-cove", place: nameById.get("rum-cove"), v: finalStop.v });
      collapsed.push(finalStop);
    }

    const fb = SOLO_FALLBACK_NOTE[slug];
    const routeNote = curly(rt.note || (fb ? say(fb[0]) : ""));
    const routeTime = curly(rt.time || (fb ? say(fb[1]) : say("time-days-1-8")));

    let visits;
    if (WITH_VISITS.has(slug)) {
      const noteMap = VISIT_NOTE_KEY[slug] || {};
      visits = collapsed.map((c, idx) => {
        const key = `${c.v.locator}:${c.pid}`;
        const noteText = noteMap[key] ? curly(say(noteMap[key])) : safeNote(c.v.note, 44);
        // Use plotted place name when raw label refers to a vessel/sub-feature (e.g. Ben Gunn's handmade boat at Cape of the Woods, Hispaniola at North Inlet, Block House/trees at Stockade).
        const usePlaceLabel =
          c.v.place_id === "ben-gunns-handmade-boat" ||
          c.v.place_id === "hispaniola" ||
          c.v.place_id === "stockade-woods" ||
          c.v.place_id === "block-house" ||
          c.v.place_id === "trees" ||
          (c.pid === "rum-cove" && c.v.locator === "XXXIV");
        const heading = usePlaceLabel
          ? c.place
          : sentenceCaseCaption(c.v.label, c.place);
        return {
          id: `${slug}/s${idx + 1}-${c.pid}`,
          place: c.place,
          label: heading,
          locator: curly(c.v.locator),
          note: noteText,
          refs: bookSrc.refs(c.v.refs || rt.refs || []),
        };
      });
    }

    const routeRefs = visits
      ? [...new Set(visits.flatMap((v) => v.refs))]
      : bookSrc.refs([...new Set(collapsed.flatMap((c) => c.v.refs || rt.refs || []))]);

    const built = {
      name: curly(rt.name),
      ...(rt.major ? { major: true } : {}),
      tint: ROUTE_TINTS[slug] || "#2b5a86",
      entity_id: entityTag(rt.traveler_ids || []),
      time: routeTime,
      note: routeNote,
      stops: collapsed.map((c) => c.place),
      refs: routeRefs,
      ...(visits ? { visits } : {}),
    };
    routes.push(built);
    soloByItId.set(rt.id, built);
  }

  // Wire the two canonical reading tours (`ti-three-crosses` & `ti-coracle-run`) with complete handcrafted headings
  const TOUR_PLACE_MAP = {
    "ti-crosses/anchorage": "capt-kidds-anchorage",
    "ti-crosses/pointer": "foot-of-the-big-pine",
    "ti-crosses/empty-pit": "third-tall-tree",
    "ti-crosses/ambush": "excavation",
    "ti-crosses/cave": "ben-gunns-cave",
    "ti-coracle/slip-out": "stockade",
    "ti-coracle/white-rock": "hollow-beneath-the-white-rock",
    "ti-coracle/hawser": "capt-kidds-anchorage",
    "ti-coracle/haulbowline": "haulbowline-head",
    "ti-coracle/board-ship": "cape-of-the-woods",
    "ti-coracle/north-inlet": "north-inlet",
  };
  const tours = sheetTours(groupData, SHEET_ID);
  for (const tour of tours) {
    const visits = tour.stops.map((st) => {
      const pid = TOUR_PLACE_MAP[st.id];
      if (!pid || !nameById.has(pid)) throw Error(`${SHEET_ID}: tour stop ${st.id} has no plotted place`);
      const place = nameById.get(pid);
      const ev = groupData.byId.events.get(st.event_id);
      return {
        id: st.id,
        place,
        label: curly(st.heading || sentenceCaseCaption(ev?.name || place, place)),
        locator: curly(ev?.locator || ""),
        note: safeNote(st.note || ev?.note || "", 44),
        refs: bookSrc.refs(ev?.refs || []),
      };
    });
    routes.push({
      name: curly(tour.name),
      ...(tour.major ? { major: true } : {}),
      tint: TOUR_TINTS[tour.id] || "#9c2824",
      note: curly(tour.note),
      stops: visits.map((v) => v.place),
      refs: [...new Set(visits.flatMap((v) => v.refs))],
      visits,
    });
  }

  // Canonical collective stops for character_groups (no solo Jim coracle on Loyalists, no Cave/North Inlet on Mutineers!).
  const GROUP_STOP_IDS = {
    "faithful-party": [
      "capt-kidds-anchorage",
      "proper-landing-place",
      "stockade",
      "ben-gunns-cave",
      "rum-cove",
      "north-inlet",
    ],
    "mutineers": [
      "capt-kidds-anchorage",
      "second-river-mouth",
      "camp-among-the-swamps",
      "stockade",
      "capt-kidds-anchorage",
      "second-river-mouth",
      "foot-of-the-big-pine",
      "spy-glass-plateau",
      "third-tall-tree",
      "excavation",
      "mizzenmast-hill",
    ],
  };

  // Build settlements & containment map (`within`)
  const settlements = {};
  for (const [pid, cfg] of Object.entries(PLOTTED_SETTLEMENTS)) {
    const name = nameById.get(pid);
    settlements[name] = {
      at: coordById.get(pid),
      offset: cfg.offset,
      ...(cfg.major ? { major: true } : {}),
      ...(cfg.minZoom ? { minZoom: cfg.minZoom } : {}),
      kind: cfg.kind,
    };
  }

  // Keep ONLY non-routed parent containment (White Rock holds Hollow Beneath the White Rock)
  // so atlas/journeys.js NEVER swallows Captain Kidd's Anchorage, The Stockade, or Spy-glass Plateau stops!
  const within = {};
  for (const [childId, parentId] of [
    ["hollow-beneath-the-white-rock", "white-rock"],
  ]) {
    const cName = nameById.get(childId), pName = nameById.get(parentId);
    if (settlements[cName] && settlements[pName]) within[cName] = pName;
  }

  // Collect all consecutive pairs walked across every solo route, tour, and collective faction group!
  const walkedPairs = new Map();
  const allStopLists = [
    ...routes.map((r) => r.stops),
    ...Object.values(GROUP_STOP_IDS).map((ids) => ids.map((id) => nameById.get(id))),
  ];
  for (const stops of allStopLists) {
    for (let i = 1; i < stops.length; i++) {
      const from = stops[i - 1], to = stops[i];
      if (from === to) continue;
      if (within[from] === to || within[to] === from) continue;
      const key = `${from} -> ${to}`;
      if (!walkedPairs.has(key)) walkedPairs.set(key, [from, to]);
    }
  }

  const passages = [];
  const covered = new Set();
  const routeErrs = [];
  for (const [key, [from, to]] of walkedPairs.entries()) {
    if (covered.has(key)) continue;
    const rev = `${to} -> ${from}`;
    const fromId = idByName.get(from), toId = idByName.get(to);
    const leg = routeLeg(fromId, toId, coordById, on);
    const fullPts = [coordById.get(fromId), ...leg.via, coordById.get(toId)];
    const worst = worstViolation(fullPts, leg.mode, on);
    if (leg.mode === "land" && worst > 12) {
      routeErrs.push(`land passage ${from} (${fromId}) -> ${to} (${toId}) crosses ${Math.round(worst)}u water`);
    }
    if (leg.mode === "sea" && worst > 20) {
      routeErrs.push(`sea passage ${from} (${fromId}) -> ${to} (${toId}) crosses ${Math.round(worst)}u land`);
    }
    passages.push({ from, to, mode: leg.mode, via: leg.via });
    covered.add(key);
    covered.add(rev);
  }
  if (routeErrs.length) throw Error(`${SHEET_ID}: passage faults:\n  ` + routeErrs.join("\n  "));

  // Reference-only titles: landforms, sea areas, cartouche text, and reference key text.
  // Every resting title stands >= 14.5 units for effortless print and laptop legibility!
  const placeName = (id) => curly(groupData.byId.places.get(id).name);
  const [tx, ty, tw] = TITLE_BOX;
  const tm = round(tx + tw / 2);
  const [kx, ky] = KEY_BOX;
  const klx = kx + 54;

  const titles = {
    // ── Sea & open-water titles (14.8–20u italic sea) ──
    [placeName("open-sea")]:                { at: [1156, 468], angle: 0, size: 20, kind: "sea" },
    [placeName("west-coast-sea")]:          { at: [192, 344],  angle: 0, size: 19, kind: "sea" },
    [placeName("yellow-sand-bay")]:         { at: [386, 730],  angle: -76, size: 14.8, kind: "sea" },
    [placeName("skeleton-island-straits")]: { at: [646, 916],  angle: 0, size: 14.8, kind: "sea" },

    // ── Island landforms & relief titles (ALL FOUR hills unified in classic italic "range" typography!) ──
    [placeName("spy-glass-hill")]:          { at: [576, 412],  angle: 0, size: 18, kind: "range" },
    [placeName("foremast-hill")]:           { at: [556, 224],  angle: 0, size: 15.2, kind: "range" },
    [placeName("two-peaked-hill")]:         { at: PLOTTED_HILL_STOPS["two-peaked-hill"].titleAt, angle: 0, size: 15.2, kind: "range" },
    [placeName("mizzenmast-hill")]:         { at: PLOTTED_HILL_STOPS["mizzenmast-hill"].titleAt, angle: 0, size: 15.2, kind: "range" },
    [placeName("skeleton-island")]:         { at: [792, 858],  angle: 0, size: 16.0, kind: "region" },
    [placeName("open-sandy-country")]:      { at: [810, 468],  angle: 0, size: 14.8, kind: "plain", wrap: 14 },
    [placeName("island-marshes")]:          { at: [674, 598],  angle: 0, size: 14.8, kind: "marsh", wrap: 11 },

    // ── Top-Right Engraved Museum Title Cartouche ──
    [curly(sheet.name)]:                    { at: [tm, ty + 42],  size: 24.5, kind: "polity" },
    [curly(sheet.title)]:                   { at: [tm, ty + 88],  size: 15.5, kind: "plain" },
    [say("by")]:                            { at: [tm, ty + 111], size: 15.0, kind: "plain" },
    [say("scale-label")]:                   { at: [tm, ty + 153], size: 14.8, kind: "plain" },
    [say("scale-estimated")]:               { at: [tm, ty + 178], size: 14.6, kind: "plain" },

    // ── SW 5-Row Reference-Only Hydrographic Key (exact cross-style glyph match) ──
    [say("key-title")]:                     { at: [round(kx + KEY_BOX[2] / 2), ky + 25], size: 15.0, kind: "polity" },
    [say("key-harbour")]:                   { at: [klx, ky + 62],  size: 14.6, kind: "plain", align: "left" },
    [say("key-fort")]:                      { at: [klx, ky + 92],  size: 14.6, kind: "plain", align: "left" },
    [say("key-cave")]:                      { at: [klx, ky + 122], size: 14.6, kind: "plain", align: "left" },
    [say("key-shoals")]:                    { at: [klx, ky + 152], size: 14.6, kind: "plain", align: "left" },
    [say("key-marshes")]:                   { at: [klx, ky + 180], size: 14.6, kind: "plain", align: "left" },
  };

  const scene = group(
    buildTitleCartouche(),
    buildReferenceKey(),
    buildAdmiraltyHydrography(coordById, on),
  );

  const geography = {
    chart: "land",
    allEstimated: true,
    climate: "none",
    symbolScale: 0.72,
    forestDensity: 0.76,
    note: curly(sheet.note),
    sources: geoSrc.list,
    overlays: buildOverlays(say),
    structures: scene.structures
      .map((s) => ({ ...s, points: s.points.map((p) => p.map(round)) }))
      .filter((s) => s.points.length > 2),
    ...(scene.lines.length ? { lines: scene.lines } : {}),
  };

  const places = {
    settlements,
    estimates,
    details,
    titles,
    within,
    regions: {
      [placeName("treasure-island-isle")]: [280, 20, 740, 916],
      [placeName("capt-kidds-anchorage")]: [576, 558, 380, 326],
      [placeName("spy-glass-plateau")]: [358, 520, 460, 380],
      [placeName("north-inlet")]: [512, 36, 440, 370],
    },
  };

  const book = {
    title: curly(srcBooks[0].title),
    unit: srcBooks[0].unit || "book",
    series: curly(srcBooks[0].series || srcBooks[0].title),
    limits: curly(srcBooks[0].limits),
    sources: bookSrc.list,
    routes,
  };

  // Tag every drawn place & route against sources/treasure-island/ (populates places.ids, places.about, places.told)
  tagSheet(groupData, SHEET_ID, { geography, places, books: [book] });

  // Append members-backed canonical character_groups with faithful collective stops (no solo detours!)
  for (const cg of sheet.character_groups || []) {
    const matched = (cg.itinerary_ids || []).map((id) => soloByItId.get(id)).filter(Boolean);
    if (matched.length < 2) continue;
    const lead = matched[0];
    const groupStops = (GROUP_STOP_IDS[cg.id] || []).map((id) => nameById.get(id)).filter(Boolean);
    book.routes.push({
      name: curly(cg.label),
      tint: GROUP_TINTS[cg.id] || lead.tint,
      ...(cg.entity_id ? { entity_id: cg.entity_id } : {}),
      time: say("time-days-1-8"),
      note: curly(cg.note),
      stops: groupStops.length ? groupStops : lead.stops,
      refs: [...new Set(matched.flatMap((m) => m.refs))],
      members: [...new Set(matched.map((m) => m.name))],
    });
  }

  return {
    id: sheet.sheet_id,
    name: curly(sheet.name),
    title: curly(sheet.title),
    author: curly(sheet.author),
    category: curly(sheet.category),
    companion: sheet.companion,
    tier: sheet.tier || "atlas",
    layout: "dense",
    preview: [0, 0, 1400, 960],
    geography,
    land,
    places,
    passages,
    book,
  };
}

function resolveSheetDir(sheetId, outDir) {
  return outDir ? path.join(path.resolve(outDir), sheetId) : path.join(DATA, sheetId);
}

function generate(outDir) {
  const spec = buildSpec();
  const dir = resolveSheetDir(SHEET_ID, outDir);

  const mapDoc = {
    version: 1,
    standard: 3,
    tier: spec.tier,
    id: spec.id,
    name: spec.name,
    title: spec.title,
    author: spec.author,
    category: spec.category,
    layout: spec.layout,
    companion: spec.companion,
    preview: spec.preview,
    geography: "geography.json",
    land: "land.json",
    places: "places.json",
    passages: "passages.json",
    books: [BOOK_FILE],
  };

  // Remove any stale root book-01.json while keeping books/treasure-island.json canonical.
  if (fs.existsSync(dir)) {
    for (const f of fs.readdirSync(dir)) {
      if (/^book-\d\d\.json$/.test(f)) fs.rmSync(path.join(dir, f), { force: true });
    }
  }

  writeKitJSON(path.join(dir, "map.json"), curlyTree(mapDoc));
  writeKitJSON(path.join(dir, "geography.json"), curlyTree(spec.geography));
  writeKitJSON(path.join(dir, "land.json"), spec.land);
  writeKitJSON(path.join(dir, "places.json"), curlyTree(spec.places));
  writeKitJSON(path.join(dir, "passages.json"), curlyTree(spec.passages));
  writeKitJSON(path.join(dir, BOOK_FILE), curlyTree(spec.book));
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "STAGE"), "live\n", "utf8");

  const { bytes, limit } = weigh(path.join(dir, "map.json"));
  const kib = (bytes / 1024).toFixed(1);
  const limKib = (limit / 1024).toFixed(0);
  if (bytes >= limit) {
    throw Error(`${SHEET_ID}: built plate is ${kib} KiB (>= ${limKib} KiB limit)`);
  }
  return { dir, bytes, limit };
}

if (require.main === module) {
  const res = generate(outBase());
  console.log(`${SHEET_ID} -> ${res.dir} (${(res.bytes / 1024).toFixed(1)} KiB / ${(res.limit / 1024).toFixed(0)} KiB)`);
}

module.exports = { generate, buildSpec };
