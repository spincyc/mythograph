// Archival museum-print optical & structural survey geometry for wizard-knight-helm
// ("Through the Old Helm", tier: "structure", chart: "elevation", standard: 3).
// Renders cleanly across Folio (Parchment), Blueprint (Relief), and monochrome Ink:
//   - Style-native tint: null ("cutaway", "masonry") behind EVERY text-bearing card & lens
//     so Folio sepia-on-cream, Blueprint white-on-navy, and Ink black-on-white all stay crisp.
//   - Drafted architectural elevation of The Old Helm in the top-center band with measured
//     eye-slit aperture and radiating sight-lines (ZERO dark painted iron, ZERO cast.js faces!).
//   - 1-to-1 keyed four-register optical emblems repeated identically in the key and on the
//     central visor-slit divider of each of the 14 dual-lens comparison bays:
//       1. Nobler or stronger      — gold double-frame + diamond emblem
//       2. Aelf, beast or serpent  — amber-crimson flame chevron emblem
//       3. Overcyn or hidden grief — cobalt vaulted arc + concentric ring emblem
//       4. Refused or unexplained  — dashed cable aperture frame + crossbar
//   - Four-stage bottom custody plinth tracing cust-helm from Borda's gift to the Greenflood.
//   - Strictly reference-only: horizon: 960, sOf = 0, ZERO K.belongs(), batched borders via joined().
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { group, box, ring, arc, shape, line, dist } = K;
const { facet, joined, diamond } = P;

// Mid-luma high-chroma archival mineral accents (0.44 <= luma <= 0.62) tuned for Folio, Blueprint & Ink.
const PAL = {
  gold: "#d49c36",     // Nobler or stronger (Gylf, Uns, Svon, Ironmouth)
  crimson: "#cf483c",  // Aelf / beast / serpent revelation (Uri & Baki, Org, Morcaine, Disiri)
  amber: "#c98828",    // Flame chevron & visor brass accent
  cobalt: "#4280b0",   // Overcyn & hidden grief/youth (Escan, Lothur, Gaynor, Valfather)
  emerald: "#288a58",  // Custody transfer & river restoration accent
};

// 14 measured optical sight-bays arranged in 2 chronological rows of 7 across x = 30..1370.
const BAY_XS = [30, 224, 418, 612, 806, 1000, 1194];
const BAY_W = 176;
const BAY_H = 232;
const ROW1_Y = 210;
const ROW2_Y = 532;

const BAY_KEYS = [
  // Row 1 — Thortower, Road & Redhall
  { key: "uri", col: 0, row: 0, reg: "aelf" },
  { key: "org", col: 1, row: 0, reg: "aelf" },
  { key: "gylf", col: 2, row: 0, reg: "bright" },
  { key: "uns", col: 3, row: 0, reg: "bright" },
  { key: "escan", col: 4, row: 0, reg: "upper" },
  { key: "svon", col: 5, row: 0, reg: "bright" },
  { key: "arnthor", col: 6, row: 0, reg: "off" },
  // Row 2 — Pavilion, Cliff Road & River Fire
  { key: "morcaine", col: 0, row: 1, reg: "aelf" },
  { key: "lothur", col: 1, row: 1, reg: "upperOff" },
  { key: "gaynor", col: 2, row: 1, reg: "upper" },
  { key: "ironmouth", col: 3, row: 1, reg: "bright" },
  { key: "disiri", col: 4, row: 1, reg: "aelf" },
  { key: "valfather", col: 5, row: 1, reg: "upper" },
  { key: "gerda", col: 6, row: 1, reg: "off" },
];

const BAYS = Object.fromEntries(
  BAY_KEYS.map((b) => {
    const x = BAY_XS[b.col];
    const y = b.row === 0 ? ROW1_Y : ROW2_Y;
    return [
      b.key,
      {
        ...b,
        x,
        y,
        w: BAY_W,
        h: BAY_H,
        cx: x + BAY_W / 2,
        lensY: y + 10,
        lensH: 106,
        slitY: y + 130,
        pedY: y + 148,
        pedH: 74,
      },
    ];
  }),
);

// Header & bottom custody plinth boxes
const BOXES = {
  title: { x: 30, y: 24, w: 506, h: 112 },
  helmDiagram: { x: 552, y: 24, w: 288, h: 112 },
  key: { x: 856, y: 24, w: 514, h: 112 },
  custodyBand: { x: 30, y: 814, w: 1340, h: 112 },
  custStages: [
    { id: "gift", x: 46, y: 856, w: 294, h: 56 },
    { id: "testing", x: 382, y: 856, w: 294, h: 56 },
    { id: "uns", x: 718, y: 856, w: 294, h: 56 },
    { id: "river", x: 1054, y: 856, w: 300, h: 56 },
  ],
};

function barPoly([a, b], w) {
  const l = dist(a, b) || 1;
  const nx = (-(b[1] - a[1]) / l) * (w / 2);
  const ny = ((b[0] - a[0]) / l) * (w / 2);
  return [
    [a[0] + nx, a[1] + ny],
    [b[0] + nx, b[1] + ny],
    [b[0] - nx, b[1] - ny],
    [a[0] - nx, a[1] - ny],
  ];
}

function rectSegs(x, y, w, h) {
  return [
    [[x, y], [x + w, y]],
    [[x + w, y], [x + w, y + h]],
    [[x + w, y + h], [x, y + h]],
    [[x, y + h], [x, y]],
  ];
}

function ringAnnulus(x, y, r, thick = 1.6) {
  const out = ring(x, y, r + thick / 2, r + thick / 2, 16);
  const inn = ring(x, y, r - thick / 2, r - thick / 2, 16);
  return [...out, out[0], ...[...inn, inn[0]].reverse()];
}

function chevronPoly(cx, cy, w, h) {
  return [
    [cx, cy - h * 0.55],
    [cx + w * 0.55, cy + h * 0.45],
    [cx + w * 0.22, cy + h * 0.45],
    [cx, cy - h * 0.06],
    [cx - w * 0.22, cy + h * 0.45],
    [cx - w * 0.55, cy + h * 0.45],
  ];
}

function arrowRight(x0, x1, y) {
  return [
    [x1, y],
    [x1 - 8, y - 4.8],
    [x1 - 8, y + 4.8],
  ];
}

function drawHelmScene() {
  const masonryShapes = [];
  const cardShapes = [];
  const lineParts = [];
  const penPolys = [];
  const buckets = new Map();

  const addPoly = (tint, poly) => {
    if (!buckets.has(tint)) buckets.set(tint, []);
    buckets.get(tint).push(poly);
  };
  const addSegs = (tint, segs, w = 1.3) => {
    for (const seg of segs) addPoly(tint, barPoly(seg, w));
  };
  const addPenSegs = (segs, w = 1.3) => {
    for (const seg of segs) penPolys.push(barPoly(seg, w));
  };

  // Style-native cutaway card (tint: null -> crisp in Folio, Blueprint, and Ink!)
  const addCard = (x, y, w, h, { founder = false, dashed = false, innerTint = null } = {}) => {
    cardShapes.push(shape(box(x, y, w, h), "cutaway", null, null));
    if (dashed) {
      lineParts.push(line([[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]], 1.5, "cable"));
      const k = 9;
      addPenSegs([
        [[x, y], [x + k, y]], [[x, y], [x, y + k]],
        [[x + w - k, y], [x + w, y]], [[x + w, y], [x + w, y + k]],
        [[x, y + h], [x + k, y + h]], [[x, y + h - k], [x, y + h]],
        [[x + w - k, y + h], [x + w, y + h]], [[x + w, y + h - k], [x + w, y + h]],
      ], 1.35);
      return;
    }
    addPenSegs(rectSegs(x, y, w, h), founder ? 1.7 : 1.2);
    if (founder) {
      const d = 4.2;
      addPenSegs(rectSegs(x + d, y + d, w - 2 * d, h - 2 * d), 0.75);
      addPoly(PAL.gold, diamond(x + 7.5, y + 7.5, 2.5, 2.5));
      addPoly(PAL.gold, diamond(x + w - 7.5, y + 7.5, 2.5, 2.5));
      addPoly(PAL.gold, diamond(x + w - 7.5, y + h - 7.5, 2.5, 2.5));
      addPoly(PAL.gold, diamond(x + 7.5, y + h - 7.5, 2.5, 2.5));
    }
    if (innerTint) {
      const d = 4.0;
      addSegs(innerTint, rectSegs(x + d, y + d, w - 2 * d, h - 2 * d), 1.15);
    }
  };

  // The 4 optical sight-register emblems — drawn IDENTICALLY in the Key and on each bay's visor-slit!
  const addEmblem = (reg, cx, cy) => {
    if (reg === "bright") {
      // 1. Nobler or stronger: double gold diamond
      penPolys.push(diamond(cx, cy, 8.2, 8.2));
      addPoly(PAL.gold, diamond(cx, cy, 6.4, 6.4));
      cardShapes.push(shape(diamond(cx, cy, 2.4, 2.4), "cutaway", null, null));
    } else if (reg === "aelf") {
      // 2. Aelf, beast or serpent: amber-crimson flame chevron
      penPolys.push(chevronPoly(cx, cy, 16, 13));
      addPoly(PAL.crimson, chevronPoly(cx, cy, 12.2, 9.8));
    } else if (reg === "upper" || reg === "upperOff") {
      // 3. Overcyn or hidden grief: cobalt concentric ring + vault dot (1-to-1 with Key!)
      penPolys.push(ringAnnulus(cx, cy, 6.6, 2.0));
      addPoly(PAL.cobalt, ringAnnulus(cx, cy, 6.6, 1.1));
      addPoly(PAL.cobalt, diamond(cx, cy, 2.5, 2.5));
    } else if (reg === "off") {
      // 4. Refused or unexplained: dashed aperture box + diagonal slash
      lineParts.push(line([[cx - 9, cy - 5], [cx + 9, cy - 5], [cx + 9, cy + 5], [cx - 9, cy + 5], [cx - 9, cy - 5]], 1.35, "cable"));
      addPenSegs([[[cx - 6, cy + 5], [cx + 6, cy - 5]]], 1.45);
    }
  };

  // ── 1. Top Header Band: Title Plaque, Drafted Helm Optical Elevation & 1-to-1 Key ──
  const T = BOXES.title;
  addCard(T.x, T.y, T.w, T.h, { founder: true });
  addPenSegs([[[T.x + 34, T.y + 49], [T.x + T.w - 34, T.y + 49]]], 0.8);
  addPoly(PAL.gold, diamond(T.x + T.w / 2, T.y + 49, 3.2, 3.2));

  // Drafted Architectural Elevation of The Old Helm (center top card, tint: null so Folio/Blueprint/Ink shine!)
  const H = BOXES.helmDiagram;
  addCard(H.x, H.y, H.w, H.h, { founder: true });
  const hx = H.x + H.w / 2; // 696
  const hy = H.y + 57;      // 81 (generous air above "THE OLD HELM"!)
  // Semi-cylindrical iron helmet silhouette with nasal ridge, riveted brow-band & crisp horizontal eye-slit
  const domePts = [
    [hx - 54, hy + 20],
    [hx - 52, hy - 4],
    ...arc(hx, hy - 4, 52, 42, 180, 360, 14),
    [hx + 52, hy - 4],
    [hx + 54, hy + 20],
  ];
  masonryShapes.push(
    shape(domePts, "masonry", null, "cross"),
    // Eye-slit aperture (style-native cutaway bright slot across the helm!)
    shape(box(hx - 40, hy - 5, 80, 11), "cutaway", null, null),
  );
  // Crisp structural helm contours, brow rivets, nasal bar & optical sight-rays
  lineParts.push(
    line([...domePts, domePts[0]], 1.4, "wall"),
    line([[hx - 53, hy - 12], [hx + 53, hy - 12]], 1.1, "wall"),
    line([[hx - 54, hy + 12], [hx + 54, hy + 12]], 1.1, "wall"),
    line([[hx, hy - 46], [hx, hy + 20]], 1.2, "wall"),
    line([[hx - 40, hy - 5], [hx + 40, hy - 5], [hx + 40, hy + 6], [hx - 40, hy + 6], [hx - 40, hy - 5]], 1.35, "wall"),
    // Radiating architectural optical sight-lines flanking the eye-slit
    line([[hx - 42, hy], [H.x + 18, hy - 22]], 0.75, "guide"),
    line([[hx - 42, hy], [H.x + 18, hy]], 0.75, "guide"),
    line([[hx - 42, hy], [H.x + 18, hy + 22]], 0.75, "guide"),
    line([[hx + 42, hy], [H.x + H.w - 18, hy - 22]], 0.75, "guide"),
    line([[hx + 42, hy], [H.x + H.w - 18, hy]], 0.75, "guide"),
    line([[hx + 42, hy], [H.x + H.w - 18, hy + 22]], 0.75, "guide"),
  );
  // Four engraved brow-band brass rivets
  for (const rx of [hx - 36, hx - 16, hx + 16, hx + 36]) {
    addPoly(PAL.amber, diamond(rx, hy - 16, 2.3, 2.3));
  }

  // Right 1-to-1 Optical Sight Key Plaque
  const KBox = BOXES.key;
  addCard(KBox.x, KBox.y, KBox.w, KBox.h, { founder: true });
  lineParts.push(line([[1104, 36], [1104, 124]], 0.75, "guide"));
  addEmblem("bright", 884, 58);
  addEmblem("aelf", 884, 100);
  addEmblem("upper", 1126, 58);
  addEmblem("off", 1126, 100);

  // ── 2. Dual-Row Gallery Header Rule & 14 Measured Optical Sight-Bays ──
  // Subtle drafting guide lines framing the two sight galleries & central routing alley
  lineParts.push(
    line([[30, 148], [1370, 148]], 0.85, "wall"),
    line([[30, 486], [1370, 486]], 0.7, "guide"),
    line([[30, 796], [1370, 796]], 0.85, "wall"),
  );

  for (const b of Object.values(BAYS)) {
    // Outer architectural bay niche (style-native masonry tint: null)
    masonryShapes.push(shape(box(b.x, b.y, b.w, b.h), "masonry", null, "horizontal"));
    addPenSegs(rectSegs(b.x, b.y, b.w, b.h), 1.35);

    // Upper Optical Lens Card ("Through the Helm" — style-native cutaway tint: null)
    const lx = b.x + 8, lw = b.w - 16;
    const isOff = b.reg === "off" || b.reg === "upperOff";
    const lensAccent = b.reg === "bright" ? PAL.gold : b.reg === "aelf" ? PAL.crimson : b.reg === "upper" ? PAL.cobalt : null;
    addCard(lx, b.lensY, lw, b.lensH, { dashed: isOff, innerTint: isOff ? null : lensAccent });

    // Subtle vaulted sight-lens arch inside top of every upper optical window
    const archPts = arc(b.cx, b.lensY + 26, lw * 0.41, 18, 195, 345, 10);
    lineParts.push(line(archPts, 0.75, "guide"));

    // Central Measured Visor-Slit Bar dividing "Through the Helm" (above) from "To Every Eye" (below)
    lineParts.push(
      line([[b.x + 12, b.slitY], [b.cx - 18, b.slitY]], 1.4, "wall"),
      line([[b.cx + 18, b.slitY], [b.x + b.w - 12, b.slitY]], 1.4, "wall"),
    );
    addEmblem(b.reg, b.cx, b.slitY);

    // Lower Pedestal Card ("To Every Eye" — uniform disciplined archival borders across all 14 bays!)
    addCard(lx, b.pedY, lw, b.pedH);
  }

  // ── 3. Bottom Four-Stage Custody Plinth (cust-helm: Borda -> Able -> Uns -> Greenflood) ──
  const CB = BOXES.custodyBand;
  masonryShapes.push(shape(box(CB.x, CB.y, CB.w, CB.h), "masonry", null, "horizontal"));
  addPenSegs(rectSegs(CB.x, CB.y, CB.w, CB.h), 1.45);
  addPenSegs(rectSegs(CB.x + 4, CB.y + 4, CB.w - 8, CB.h - 8), 0.65);

  for (let i = 0; i < BOXES.custStages.length; i++) {
    const st = BOXES.custStages[i];
    addCard(st.x, st.y, st.w, st.h, { founder: i === 0 || i === 3, innerTint: i === 1 || i === 2 ? PAL.emerald : null });
    if (i < BOXES.custStages.length - 1) {
      const next = BOXES.custStages[i + 1];
      const yMid = st.y + st.h / 2;
      const x0 = st.x + st.w + 4, x1 = next.x - 4;
      lineParts.push(line([[x0, yMid], [x1 - 6, yMid]], 1.9, "wall"));
      addSegs(PAL.emerald, [[[x0, yMid], [x1 - 6, yMid]]], 1.4);
      penPolys.push(arrowRight(x0, x1, yMid));
      addPoly(PAL.emerald, arrowRight(x0, x1 - 1, yMid));
    }
  }

  const accentParts = [...buckets.entries()].map(([tint, polys]) => facet(joined(polys), tint, false));
  const penPart = penPolys.length ? shape(joined(penPolys), "pen", null, null) : null;

  return group(
    ...masonryShapes,
    ...cardShapes,
    penPart,
    ...accentParts,
    ...lineParts,
  );
}

module.exports = { PAL, BAYS, BOXES, drawHelmScene };
