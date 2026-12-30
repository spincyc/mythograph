// Archival museum-print pedigree & household-relations geometry for sorcerers-house-genealogy
// ("Strangers and Kin", tier: "relations", chart: "elevation", standard: 3).
// Renders cleanly across Folio (Parchment), Blueprint (Relief), and monochrome Ink styles:
// - Style-native ink (`kind: "pen"`, no tint) & native line roles (`wall`, `canal`, `cable`)
//   guarantee blazing contrast in Blueprint navy AND monochrome Ink (zero pale grey ~2:1 lines!).
// - Distinct bold chamfered single-frame treatment for focal protagonist BAX (never merges with
//   square double-bordered + corner-pip faerie cards in monochrome Ink!).
// - Declarative solid double-hairline adoptive connector from MAMA straight to the exact center
//   of the BAX–GEORGE twin bracket (NEVER conjectured 'perhaps' dashes!).
// - Complete 8-item archival Key covering every recurring symbol drawn on the plate.
// Strictly reference-only: ZERO dark ground, ZERO folk.js cartoons, ZERO K.belongs().
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { group, ring, shape, line } = K;
const { facet, joined, diamond, circle } = P;

// Shared archival pigment for gold wedding rings & corner pins (all bays, cards & linework use style-native roles!)
const PAL = {
  cardAnchor: "#f8f0dc",
  goldRing: "#c99430",
};

// Segment generator for an engraved rectangle border
function rectSegs(x, y, w, h) {
  return [
    [[x, y], [x + w, y]],
    [[x + w, y], [x + w, y + h]],
    [[x + w, y + h], [x, y + h]],
    [[x, y + h], [x, y]],
  ];
}

// Chamfered 8-corner octagonal frame (unique focal treatment for BAX so he never merges with faerie cards!)
function octagonPts(x, y, w, h, c = 8) {
  return [
    [x + c, y], [x + w - c, y], [x + w, y + c], [x + w, y + h - c],
    [x + w - c, y + h], [x + c, y + h], [x, y + h - c], [x, y + c],
  ];
}

function polySegs(pts) {
  return pts.map((p, i) => [p, pts[(i + 1) % pts.length]]);
}

function barPoly([a, b], w) {
  const l = K.dist(a, b) || 1;
  const nx = (-(b[1] - a[1]) / l) * w / 2;
  const ny = ((b[0] - a[0]) / l) * w / 2;
  return [[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]];
}

// Interlocked marriage rings (outer c.pen rim + warm archival gold loop so Folio, Blueprint & Ink all pop!)
function unionRingPolys(cx, cy, r = 5.6) {
  const mkLoop = (x, dr) => {
    const out = ring(x, cy, r + dr, r + dr, 14);
    const inn = ring(x, cy, r - dr, r - dr, 14);
    return [...out, out[0], ...[...inn, inn[0]].reverse()];
  };
  return {
    rim: [mkLoop(cx - 3.9, 1.5), mkLoop(cx + 3.9, 1.5)],
    gold: [mkLoop(cx - 3.9, 0.95), mkLoop(cx + 3.9, 0.95)],
  };
}

// Shared card coordinates so genealogy.js places titles, stops, overlays & passages with exact symmetry.
// Every vertical guise card sits dead-center beneath the kin card it reveals!
const CARDS = {
  // Header strip (y: 26..126)
  title: { x: 26, y: 26, w: 304, h: 100 },
  murrays: { x: 344, y: 26, w: 274, h: 100 },
  key: { x: 632, y: 26, w: 742, h: 100 },

  // Band I — Black & Dunn elders (left bay: 26..824, y: 144..396)
  mama: { x: 42, y: 196, w: 166, h: 84 },
  thelma: { x: 232, y: 196, w: 162, h: 84 },     // cx = 313
  martha: { x: 416, y: 196, w: 160, h: 84 },     // cx = 496
  zwart: { x: 616, y: 196, w: 192, h: 84 },      // cx = 712
  guiseMower: { x: 216, y: 320, w: 194, h: 58 }, // cx = 313 (plumb under Thelma!)
  guiseDeed: { x: 420, y: 320, w: 152, h: 58 },  // cx = 496 (plumb under Martha!)

  // Band I — Faerie powers & masks (right bay: 840..1374, y: 144..396)
  guiseSkotos: { x: 856, y: 206, w: 168, h: 68 },
  guiseTramp: { x: 1036, y: 206, w: 176, h: 68 },
  guiseGreek: { x: 1222, y: 206, w: 138, h: 68 },
  nicholas: { x: 856, y: 306, w: 168, h: 74 },
  guiseTrunk: { x: 1044, y: 316, w: 162, h: 54 },
  torpedo: { x: 1222, y: 306, w: 138, h: 74 },

  // Band II — Two pairs of twins & companions (full-width bay: 26..1374, y: 414..678)
  winkle: { x: 40, y: 484, w: 176, h: 84 },
  bax: { x: 242, y: 484, w: 174, h: 84 },        // cx = 329
  george: { x: 432, y: 484, w: 160, h: 84 },     // cx = 512 (elderTwinMidX = 420.5)
  millie: { x: 626, y: 484, w: 158, h: 84 },
  ieuan: { x: 816, y: 484, w: 172, h: 84 },      // cx = 902
  emlyn: { x: 1004, y: 484, w: 172, h: 84 },     // cx = 1090 (youngTwinMidX = 996)
  lupine: { x: 1202, y: 484, w: 156, h: 84 },
  guiseFists: { x: 816, y: 602, w: 172, h: 58 }, // cx = 902 (plumb under Ieuan!)
  guiseCandle: { x: 1004, y: 602, w: 172, h: 58 }, // cx = 1090 (plumb under Emlyn!)

  // Band III — Medicine Man (left bay: 26..968, y: 696..934)
  ray: { x: 42, y: 744, w: 140, h: 72 },
  biddy: { x: 214, y: 744, w: 146, h: 72 },
  kate: { x: 118, y: 846, w: 172, h: 72 },
  doris: { x: 382, y: 766, w: 136, h: 84 },
  ted: { x: 550, y: 766, w: 118, h: 84 },
  dick: { x: 688, y: 744, w: 116, h: 66 },
  louisa: { x: 834, y: 744, w: 120, h: 66 },
  robert: { x: 694, y: 848, w: 112, h: 66 },
  cathy: { x: 836, y: 848, w: 118, h: 66 },

  // Band III — Archive & road (right bay: 984..1374, y: 696..934)
  vicki: { x: 1002, y: 744, w: 154, h: 76 },
  shell: { x: 1188, y: 744, w: 170, h: 76 },
  tina: { x: 1146, y: 850, w: 212, h: 66 },
};

const cx = (c) => c.x + c.w / 2;
const cy = (c) => c.y + c.h / 2;

function drawGenealogyScene() {
  const C = CARDS;
  const bayFills = [];
  const cardFills = [];
  const lineParts = [];

  // Style-native batched polygon accumulators:
  // penPolys -> kind: "pen" (NO tint -> sepia in Folio, bright WHITE #eef6fc in Blueprint, jet BLACK #141414 in Ink!)
  const penPolys = [];
  const goldPolys = [];
  const lightDotPolys = [];

  const addPenSegs = (segs, w) => {
    for (const s of segs) penPolys.push(barPoly(s, w));
  };

  // Archival section bay using style-native untinted "interior" fill with crisp chamfered museum corners:
  // Folio = warm archival parchment (#ece0c3), Blueprint = deep Prussian navy (#15385a -> 8:1–12:1 contrast
  // for gold 'perhaps', cyan 'proves to be', marriage rings & white connectors!), Ink = crisp #f7f7f7!
  const addBay = (x, y, w, h, chamfer = 2.5, pinOff = 8) => {
    const d = 4.2;
    const outer = octagonPts(x, y, w, h, chamfer);
    const inner = octagonPts(x + d, y + d, w - 2 * d, h - 2 * d, Math.max(1.5, chamfer - 1));
    bayFills.push(shape(outer, "interior", null, null));
    addPenSegs(polySegs(outer), 1.35);
    addPenSegs(polySegs(inner), 0.55);
    for (const [px, py] of [[x + pinOff, y + pinOff], [x + w - pinOff, y + pinOff], [x + w - pinOff, y + h - pinOff], [x + pinOff, y + h - pinOff]]) {
      goldPolys.push(diamond(px, py, 2.2, 2.2));
    }
  };

  // Archival person / guise card (100% style-native untinted fills across Folio, Blueprint & Ink!):
  // - Standard & faerie cards use untinted "cutaway" (luminous ivory in Folio, rich Prussian blue in Blueprint, white in Ink).
  // - Stranger / first-meeting guise cards use untinted "masonry" (warm archival buff in Folio, deep slate-navy in Blueprint
  //   with crisp white text, subtle archival tint in Ink) with clean single borders (zero unkeyed inset bars!).
  // - "not of this world" (faerie) cards get a crisp double inner border (canal role) + 4 c.pen corner diamonds.
  // - Focal protagonist BAX gets a razor-clean 8-corner chamfered octagonal cartouche with heavy single 2.8u c.pen rule.
  // - Deceased figures get a high-contrast style-native c.pen mourning sash at top-right.
  const addCard = (c, { faerie = false, anchor = false, dead = false, guise = false } = {}) => {
    const { x, y, w, h } = c;
    if (anchor) {
      const oct = octagonPts(x, y, w, h, 9);
      cardFills.push(shape(oct, "cutaway", null, null));
      addPenSegs(polySegs(oct), 2.8);
      return;
    }

    cardFills.push(shape(K.box(x, y, w, h), guise ? "masonry" : "cutaway", null, null));
    addPenSegs(rectSegs(x, y, w, h), 1.3);

    if (faerie) {
      const d = 4.2;
      lineParts.push(line([[x + d, y + d], [x + w - d, y + d], [x + w - d, y + h - d], [x + d, y + h - d], [x + d, y + d]], 1.25, "canal"));
      for (const [px, py] of [[x + 7.2, y + 7.2], [x + w - 7.2, y + 7.2], [x + w - 7.2, y + h - 7.2], [x + 7.2, y + h - 7.2]]) {
        penPolys.push(diamond(px, py, 2.2, 2.2));
      }
    }

    if (dead) {
      // Bold style-native c.pen mourning sash scaled cleanly for both full cards & Key swatch!
      const s = Math.min(20, Math.round(h * 0.56));
      const t = Math.max(6, Math.round(s * 0.48));
      penPolys.push([[x + w - s, y + 1], [x + w - t, y + 1], [x + w - 1, y + t], [x + w - 1, y + s]]);
    }
  };

  // Solid descent bar ("parent and child") -> style-native c.pen ("wall")
  const addDescent = (pts, w = 1.95) => lineParts.push(line(pts, w, "wall"));

  // Identity-reveal tie ("proves to be") -> style-native "canal" (teal in Folio, bright CYAN in Blueprint, dark CHARCOAL in Ink!)
  // plus crisp style-native c.pen pin ring + light center dot!
  const addProves = (pts) => {
    lineParts.push(line(pts, 2.1, "canal"));
    const end = pts[pts.length - 1];
    penPolys.push(circle(end[0], end[1], 4.5, 10));
    lightDotPolys.push(circle(end[0], end[1], 2.0, 8));
  };

  // Conjectured inference tie ("perhaps") -> style-native "cable" (warm sepia dash in Folio, bright GOLD in Blueprint, dark CHARCOAL in Ink!)
  const addPerhaps = (pts) => lineParts.push(line(pts, 1.55, "cable"));

  // Declarative adoptive tie ("adoptive" — MAMA adopts Bax & George!) -> crisp parallel double-hairline in style-native c.pen!
  // Completely distinct from 'perhaps' dashes and joins dead-center on the BAX–GEORGE twin bracket!
  const addAdoptive = (pts) => {
    const offA = [], offB = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      const prev = pts[Math.max(0, i - 1)], next = pts[Math.min(pts.length - 1, i + 1)];
      // Offset orthogonally by ±1.4u cleanly across horizontal & vertical segments
      const dx1 = p[0] - prev[0], dy1 = p[1] - prev[1];
      const dx2 = next[0] - p[0], dy2 = next[1] - p[1];
      const ox = (Math.abs(dy1) > 0.5 || Math.abs(dy2) > 0.5) ? 1.4 : 0;
      const oy = (Math.abs(dx1) > 0.5 || Math.abs(dx2) > 0.5) ? 1.4 : 0;
      offA.push([p[0] - ox, p[1] - oy]);
      offB.push([p[0] + ox, p[1] + oy]);
    }
    lineParts.push(line(offA, 0.95, "wall"), line(offB, 0.95, "wall"));
  };

  // Romantic / companion bond tie ("companion") -> crisp style-native c.pen line + bold diamond jewel!
  // Never vanishes on Blueprint navy gutter or monochrome Ink!
  const addCompanion = (pts, pipPt) => {
    lineParts.push(line(pts, 1.65, "wall"));
    const m = pipPt || [(pts[0][0] + pts[pts.length - 1][0]) / 2, (pts[0][1] + pts[pts.length - 1][1]) / 2];
    penPolys.push(diamond(m[0], m[1], 5.2, 5.2));
    lightDotPolys.push(diamond(m[0], m[1], 2.0, 2.0));
  };

  // Interlocked marriage rings helper
  const addMarriage = (mx, my, r = 5.6) => {
    const { rim, gold } = unionRingPolys(mx, my, r);
    penPolys.push(...rim);
    goldPolys.push(...gold);
  };

  // ── 1. Top Header Strip & All 5 Archival Section Bays (untinted "interior" -> deep navy on Blueprint!) ──
  addBay(C.title.x, C.title.y, C.title.w, C.title.h, 6.5, 9);
  addPenSegs([[[C.title.x + 32, C.title.y + 50], [C.title.x + C.title.w - 32, C.title.y + 50]]], 0.8);
  addBay(C.murrays.x, C.murrays.y, C.murrays.w, C.murrays.h, 6.5, 8);
  addBay(C.key.x, C.key.y, C.key.w, C.key.h, 6.5, 8);

  addBay(26, 144, 798, 252, 3.0, 8);
  addBay(840, 144, 534, 252, 3.0, 8);
  addBay(26, 414, 1348, 264, 3.0, 8);
  addBay(26, 696, 942, 238, 3.0, 8);
  addBay(984, 696, 390, 238, 3.0, 8);

  // ── 2. Complete 8-Item Archival Key (2 rows x 4 cols — EVERY recurring symbol keyed!) ──
  // Col 1: parent and child | proves to be
  addDescent([[648, 54], [682, 54]], 2.1);
  addProves([[648, 94], [682, 94]]);
  // Col 2: perhaps | adoptive
  addPerhaps([[834, 54], [868, 54]]);
  addAdoptive([[834, 94], [868, 94]]);
  // Col 3: marriage | companion
  addMarriage(1005, 54, 5.2);
  addCompanion([[986, 94], [1024, 94]], [1005, 94]);
  // Col 4: not of this world (identical untinted faerie card swatch!) | dead (identical mourning-sash swatch!)
  addCard({ x: 1154, y: 42, w: 44, h: 24 }, { faerie: true });
  addCard({ x: 1154, y: 82, w: 44, h: 24 }, { dead: true });

  // ── 3. Clean Orthogonal Pedigree Trunks, Twin Brackets, Unions & Ties ──
  const marthaZwartX = (C.martha.x + C.martha.w + C.zwart.x) / 2; // 596
  const murrayTwinMidX = (cx(C.thelma) + cx(C.martha)) / 2;       // 404.5
  const elderTwinMidX = (cx(C.bax) + cx(C.george)) / 2;           // 420.5
  const youngTwinMidX = (cx(C.ieuan) + cx(C.emlyn)) / 2;          // 996

  // Generation 0 -> Thelma & Martha (steps cleanly in header gap to meet twin bracket dead-center!)
  addDescent([[cx(C.murrays), C.murrays.y + C.murrays.h], [cx(C.murrays), 134], [murrayTwinMidX, 134], [murrayTwinMidX, 174]]);
  addDescent([[cx(C.thelma), C.thelma.y], [cx(C.thelma), 174], [cx(C.martha), 174], [cx(C.martha), C.martha.y]]);

  // Martha + Zwart union & primary pedigree trunk dropping into Band II (y = 452)
  addDescent([[C.martha.x + C.martha.w, cy(C.martha)], [C.zwart.x, cy(C.zwart)]], 1.6);
  addDescent([[marthaZwartX, cy(C.martha) + 8], [marthaZwartX, 452]]);

  // Biological branch left to Bax & George across labeled "//" orphanage break ("left at an orphanage" directly above!)
  addDescent([[marthaZwartX, 452], [512, 452]]);
  addDescent([[494, 452], [elderTwinMidX, 452], [elderTwinMidX, 468]]);
  addPenSegs([[[508, 446], [503, 458]], [[500, 446], [495, 458]]], 1.5);
  addDescent([[cx(C.bax), C.bax.y], [cx(C.bax), 468], [cx(C.george), 468], [cx(C.george), C.george.y]]);

  // MAMA declarative solid double-hairline adoptive connector routed cleanly through the open Band I–II
  // horizontal gutter (y=405, completely clear of "TWO PAIRS OF TWINS"!) and dropping DEAD-CENTER into BAX–GEORGE!
  addAdoptive([[cx(C.mama), C.mama.y + C.mama.h], [cx(C.mama), 405], [elderTwinMidX, 405], [elderTwinMidX, 468]]);

  // Biological branch right to younger twins Ieuan & Emlyn
  addDescent([[marthaZwartX, 452], [youngTwinMidX, 452], [youngTwinMidX, 468]]);
  addDescent([[cx(C.ieuan), C.ieuan.y], [cx(C.ieuan), 468], [cx(C.emlyn), 468], [cx(C.emlyn), C.emlyn.y]]);

  // George + Millie marriage bar
  addDescent([[C.george.x + C.george.w, cy(C.george)], [C.millie.x, cy(C.millie)]], 1.6);

  // The Greek -> The Skinny Torpedo (service tie)
  addDescent([[cx(C.guiseGreek), C.guiseGreek.y + C.guiseGreek.h], [cx(C.torpedo), C.torpedo.y]], 1.4);

  // Band III Town & Archive Household ties
  addDescent([[C.ray.x + C.ray.w, cy(C.ray)], [C.biddy.x, cy(C.biddy)]], 1.6);
  addDescent([[198, cy(C.ray) + 8], [198, C.kate.y]]);
  addDescent([[C.doris.x + C.doris.w, cy(C.doris)], [C.ted.x, cy(C.ted)]], 1.6);
  addDescent([[C.dick.x + C.dick.w, cy(C.dick)], [C.louisa.x, cy(C.louisa)]], 1.6);
  addDescent([[819, cy(C.dick) + 8], [819, 828], [cx(C.robert), 828], [cx(C.robert), C.robert.y]]);
  addDescent([[C.vicki.x + C.vicki.w, cy(C.vicki)], [C.shell.x, cy(C.shell)]], 1.6);
  addDescent([[cx(C.shell), C.shell.y + C.shell.h], [cx(C.shell), C.tina.y]]);

  // Conjectured "perhaps" ties ONLY (Zwart <- The Greek, Zwart -> Nicholas)
  addPerhaps([[cx(C.guiseGreek), C.guiseGreek.y], [cx(C.guiseGreek), 180], [728, 180], [728, C.zwart.y]]);
  addPerhaps([[C.zwart.x + C.zwart.w, 260], [832, 260], [832, cy(C.nicholas)], [C.nicholas.x, cy(C.nicholas)]]);

  // Companion / romantic diamond links (high-contrast style-native c.pen across navy & white!)
  addCompanion([[C.winkle.x + C.winkle.w, cy(C.winkle)], [C.bax.x, cy(C.bax)]]);
  addCompanion([[C.emlyn.x + C.emlyn.w, cy(C.emlyn)], [C.lupine.x, cy(C.lupine)]]);
  addCompanion([[cx(C.bax), C.bax.y + C.bax.h], [cx(C.bax), 687], [cx(C.doris), 687], [cx(C.doris), C.doris.y]], [cx(C.bax), 634]);
  addCompanion([[C.robert.x + C.robert.w, cy(C.robert)], [C.cathy.x, cy(C.cathy)]]);

  // Dead-straight plumb-vertical & clean orthogonal "proves to be" identity-reveal ties
  addProves([[cx(C.guiseMower), C.guiseMower.y], [cx(C.thelma), C.thelma.y + C.thelma.h]]);
  addProves([[cx(C.guiseDeed), C.guiseDeed.y], [cx(C.martha), C.martha.y + C.martha.h]]);
  addProves([[cx(C.guiseFists), C.guiseFists.y], [cx(C.ieuan), C.ieuan.y + C.ieuan.h]]);
  addProves([[cx(C.guiseCandle), C.guiseCandle.y], [cx(C.emlyn), C.emlyn.y + C.emlyn.h]]);
  addProves([[C.guiseSkotos.x, 234], [C.zwart.x + C.zwart.w, 234]]);
  addProves([[cx(C.guiseTramp), C.guiseTramp.y], [cx(C.guiseTramp), 189], [760, 189], [760, C.zwart.y]]);
  addProves([[C.guiseTrunk.x, cy(C.guiseTrunk)], [C.nicholas.x + C.nicholas.w, cy(C.guiseTrunk)]]);

  // ── 4. Union Marriage Rings (6 couples) ──
  addMarriage(marthaZwartX, cy(C.martha), 5.8);
  addMarriage((C.george.x + C.george.w + C.millie.x) / 2, cy(C.george), 5.6);
  addMarriage(198, cy(C.ray), 5.2);
  addMarriage((C.doris.x + C.doris.w + C.ted.x) / 2, cy(C.doris), 5.4);
  addMarriage(819, cy(C.dick), 4.9);
  addMarriage((C.vicki.x + C.vicki.w + C.shell.x) / 2, cy(C.vicki), 5.4);

  // ── 5. Register All 33 Archival Person & Guise Cards ──
  addCard(C.mama, { dead: true });
  addCard(C.thelma);
  addCard(C.martha, { faerie: true });
  addCard(C.zwart, { faerie: true });
  addCard(C.guiseMower, { guise: true });
  addCard(C.guiseDeed, { guise: true });

  addCard(C.guiseSkotos, { guise: true });
  addCard(C.guiseTramp, { guise: true });
  addCard(C.guiseGreek, { guise: true });
  addCard(C.nicholas, { faerie: true });
  addCard(C.guiseTrunk, { guise: true });
  addCard(C.torpedo, { faerie: true });

  addCard(C.winkle, { faerie: true });
  addCard(C.bax, { anchor: true });
  addCard(C.george);
  addCard(C.millie);
  addCard(C.ieuan, { faerie: true });
  addCard(C.emlyn, { faerie: true });
  addCard(C.lupine, { faerie: true });
  addCard(C.guiseFists, { guise: true });
  addCard(C.guiseCandle, { guise: true });

  addCard(C.ray, { dead: true });
  addCard(C.biddy);
  addCard(C.kate);
  addCard(C.doris);
  addCard(C.ted, { dead: true });
  addCard(C.dick);
  addCard(C.louisa);
  addCard(C.robert);
  addCard(C.cathy);
  addCard(C.vicki);
  addCard(C.shell);
  addCard(C.tina);

  return group(
    ...bayFills,
    ...cardFills,
    shape(joined(penPolys), "pen"),
    facet(joined(goldPolys), PAL.goldRing, false),
    facet(joined(lightDotPolys), PAL.cardAnchor, false),
    ...lineParts,
  );
}

module.exports = {
  PAL,
  CARDS,
  cx,
  cy,
  drawGenealogyScene,
};
