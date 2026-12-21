#!/usr/bin/env node
// node tools/generators/malazan-moons-spawn.js [data/malazan-moons-spawn]
// Deterministic vertical architectural cutaway generator for:
//   malazan-moons-spawn  elevation  Moon’s Spawn · The Floating Basalt Keep
// Covers Gardens of the Moon (Siege of Pale & Darujhistan) and Memories of Ice
// (Coral Bay submerged dive, eruption, and the Bridgeburners’ Funeral Sanctum).
// Rerunning writes byte-for-byte identical JSON files.
const fs = require("node:fs");
const path = require("node:path");
const { writeSheet } = require("../kit/write");
const K = require("../kit/shapes");
const F = require("../kit/figures");
const B = require("../kit/buildings");

const { round, shape, line, group, place, box, ring, arc, smooth, rough, ribbon, comb, serpent, times, dice, shade, heightAt } = K;

const ID = "malazan-moons-spawn";
const TITLE = "Malazan";
const NAME = "Moon’s Spawn · The Floating Basalt Keep";
const AUTHOR = "Steven Erikson & Ian C. Esslemont";
const CATEGORY = "Fantasy";

const HORIZON = 758;

// Track B primary-text print citations (Tor editions of Gardens of the Moon, Memories of Ice & Toll the Hounds)
const cGotM = (loc) => `Steven Erikson, Gardens of the Moon (Tor), ${loc}`;
const cMoI  = (loc) => `Steven Erikson, Memories of Ice (Tor), ${loc}`;
const cTtH  = (loc) => `Steven Erikson, Toll the Hounds (Tor), ${loc}`;

const GOTM_SOURCES = [
  cGotM("Ch. 2, Siege of Pale & High Portal duel"),
  cGotM("Ch. 3, Retreat over the Tahlyn Mountains & Pale tunnels"),
  cGotM("Ch. 6, Crone’s flight from the rookeries & Baruk’s estate"),
  cGotM("Ch. 10, Crone over the Rhivi Plain & Brood’s camp"),
  cGotM("Ch. 12, Fang of Darkness & Silanah’s five-dragon lore"),
  cGotM("Ch. 13, Darujhistan rooftops & High Priestess’s healing"),
  cGotM("Ch. 17, Rake’s duty, bookish warlocks & Silanah’s caverns"),
  cGotM("Ch. 20, Serrat on the tower & Silanah vs. Raest"),
  cGotM("Ch. 22, Raest driven back & Moon’s Spawn approaching"),
  cGotM("Ch. 23, Low descent over Darujhistan & belfry veering"),
  cGotM("Ch. 24 & Epilogue, Finnest House & southward drift"),
];

const MOI_SOURCES = [
  cMoI("Ch. 3, Brood’s parley, Crone & Moon’s Spawn vanishing"),
  cMoI("Ch. 15, Crone reports Moon’s Spawn hidden in the Domin"),
  cMoI("Ch. 20, Coral’s cliff-palace & cat-men’s anchor netting"),
  cMoI("Ch. 22, Pannion Seer on K’Chain Nah’ruk sky keeps"),
  cMoI("Ch. 23, Paran senses Moon’s Spawn lost & Crone’s despair"),
  cMoI("Ch. 24, Korlat & Orfantal above Coral’s killing field"),
  cMoI("Ch. 25, Submerged eruption from Ortnal’s Cut & keep roof"),
  cMoI("Ch. 25, Weeping basalt, Tiste Andii evacuation & sea drift"),
  cMoI("Ch. 25, Paran & Quick Ben in the Throne Hall sarcophagus chamber"),
];

const GEO_SOURCES = [
  cGotM("Ch. 2–3, Quarter-mile hover over Pale & siege scars"),
  cGotM("Ch. 6 & 13, Inner city, rookeries, warlocks & High Priestess"),
  cGotM("Ch. 12, 17 & 20, Silanah Redwings & Soletaken caverns"),
  cGotM("Ch. 23, Jagged underside low above Darujhistan’s spires"),
  cMoI("Ch. 20 & 22, K’Chain Nah’ruk sky keep core & Coral’s fjord"),
  cMoI("Ch. 25, Eruption from Coral Bay, keep impact & Throne Hall barrow"),
  cTtH("Ch. 2 & Ch. 24, Endest Silann holding back the sea inside Moon’s Spawn"),
];

// ============================================================================
// CUSTOM SCULPTURAL HELPERS (Multi-vertex engraved geometry, zero micro-stuffing)
// ============================================================================

// Pointed gothic vault chamber carved cleanly into dark volcanic basalt
function vaultChamber(x, y, w, h, { fill = "#ddd6ca", rim = "#292c35", floorH = 6, floorTint = "#555056", archDepth = 22, ribs = 3 } = {}) {
  const m = x + w / 2;
  const springY = y + archDepth;
  const outer = [
    [x - 5, y + h + 3], [x - 5, springY - 2], [x + w * 0.14, y + archDepth * 0.3],
    [m, y - 5], [x + w * 0.86, y + archDepth * 0.3], [x + w + 5, springY - 2],
    [x + w + 5, y + h + 3],
  ];
  const inner = [
    [x, y + h], [x, springY], [x + w * 0.16, y + archDepth * 0.34],
    [m, y], [x + w * 0.84, y + archDepth * 0.34], [x + w, springY],
    [x + w, y + h],
  ];
  const ribLines = [];
  for (let i = 1; i <= ribs; i++) {
    const rx = x + (w * i) / (ribs + 1);
    const ry = y + archDepth * (0.26 + 0.56 * Math.abs((rx - m) / (w / 2)));
    ribLines.push(line([[rx, ry], [rx, y + h - floorH]], 0.65, "wall", 1.5));
  }
  const floorPoly = [
    [x, y + h - floorH], [x + w, y + h - floorH], [x + w, y + h],
    [m, y + h + 0.8], [x, y + h],
  ];
  return group(
    shape(outer, "foundation", rim),
    shape(inner, "cutaway", fill),
    shape(floorPoly, "masonry", floorTint),
    ribLines,
  );
}

// Sculpted hanging wrought-iron Tiste Andii lantern (6-vertex body + chain)
function darkLantern(x, yTop, drop = 16) {
  const cy = yTop + drop;
  return group(
    line([[x, yTop], [x, cy]], 0.65),
    shape([[x - 3.5, cy], [x + 3.5, cy], [x + 5, cy + 5], [x + 3, cy + 11], [x - 3, cy + 11], [x - 5, cy + 5]], "metal", "#3d3944"),
    shape([[x - 2.5, cy + 3], [x + 2.5, cy + 3], [x + 1.8, cy + 9], [x - 1.8, cy + 9], [x, cy + 10]], "glass", "#ecd08a"),
  );
}

// Upright beveled black-wood Bridgeburner sarcophagus (6-vertex coffin + lid + ward web)
function uprightSarcophagus(x, yFloor, w = 13, h = 38, { tint = "#353138", lid = "#4c4752", ward = true } = {}) {
  const hw = w / 2;
  const shoulderY = yFloor - h * 0.72;
  const body = [
    [x - hw * 0.72, yFloor], [x - hw, shoulderY], [x - hw * 0.62, yFloor - h],
    [x + hw * 0.62, yFloor - h], [x + hw, shoulderY], [x + hw * 0.72, yFloor],
  ];
  const panel = [
    [x - hw * 0.44, yFloor - 4], [x - hw * 0.62, shoulderY], [x - hw * 0.36, yFloor - h + 4],
    [x + hw * 0.36, yFloor - h + 4], [x + hw * 0.62, shoulderY], [x + hw * 0.44, yFloor - 4],
  ];
  return group(
    shape(body, "roof", tint),
    shape(panel, "interior", lid),
    ward && line([[x - hw * 0.85, shoulderY - 2], [x, yFloor - h * 0.52], [x + hw * 0.85, shoulderY + 4]], 0.55, "guide"),
    ward && line([[x - hw * 0.68, yFloor - h * 0.32], [x + hw * 0.68, yFloor - h * 0.22]], 0.45, "guide", 1.5),
  );
}

// Horizontal black-wood dais sarcophagus (Whiskeyjack & the two marines)
function daisSarcophagus(x, yFloor, w = 34, h = 13, tint = "#2e2a31") {
  const hw = w / 2;
  const base = [
    [x - hw + 2, yFloor], [x - hw, yFloor - h * 0.65], [x - hw + 3, yFloor - h],
    [x + hw - 3, yFloor - h], [x + hw, yFloor - h * 0.65], [x + hw - 2, yFloor],
  ];
  const crest = [
    [x - hw + 5, yFloor - h], [x - hw + 8, yFloor - h - 3.5], [x + hw - 8, yFloor - h - 3.5],
    [x + hw - 5, yFloor - h], [x, yFloor - h + 0.8],
  ];
  return group(
    shape(base, "roof", tint),
    shape(crest, "metal", "#5a5364"),
    line([[x - hw + 4, yFloor - h * 0.5], [x + hw - 4, yFloor - h * 0.5]], 0.6, "guide"),
  );
}

// Leaning Throne of Sorrow pushed to the dais edge with carved obsidian wing-finials (MoI Ch. 25)
function tiltedThrone(x, yFloor, scale = 1.2) {
  const raw = group(
    shape([
      [-11, -2], [-13, -30], [-16, -40], [-9, -38], [-6, -48], [0, -56],
      [6, -48], [9, -38], [16, -40], [13, -30], [11, -2],
    ], "metal", "#383540"),
    shape([
      [-6.5, -12], [-7.5, -32], [0, -45], [7.5, -32], [6.5, -12], [0, -10],
    ], "interior", "#5c4a66"),
    shape([
      [-13, -16], [-13, -2], [-9, -2], [-9, -11], [9, -11], [9, -2], [13, -2], [13, -16],
    ], "metal", "#4c4856"),
    line([[-6, -34], [0, -48], [6, -34]], 0.85),
    line([[-12, -34], [-9, -37], [0, -53], [9, -37], [12, -34]], 0.7, "wall", 1.5),
  );
  return place(raw, x, yFloor, { scale, turn: 13 });
}

// Graceful engraved Eleint / Soletaken dragon with curved scalloped bat-wings & coiled tail
function dragon(x, y, { scale = 1, flip = false, turn = 0, bodyTint = "#9e3f32", wingTint = "#bc5342", bellyTint = "#d89c78", crestTint = "#e0d2b4", flying = false, coiled = false } = {}) {
  const torso = smooth([
    [-38, -14], [-22, -24], [-2, -26], [18, -22], [30, -14],
    [22, -6], [2, -7], [-18, -6], [-34, -8],
  ], 4, true);
  const neckHead = smooth([
    [15, -20], [26, -35], [38, -45], [52, -45], [62, -40], [58, -35],
    [48, -36], [40, -33], [32, -22], [23, -12],
  ], 3.5, true);
  // Coiled tail stays neatly inside Silanah's Cavern; flying tail trails sinuously in sky!
  const tail = coiled
    ? smooth([
        [-32, -10], [-48, -6], [-58, -12], [-54, -20], [-42, -18],
        [-48, -13], [-44, -8], [-32, -5],
      ], 4, true)
    : smooth([
        [-34, -10], [-54, -5], [-74, -14], [-92, -9], [-80, -3],
        [-58, 2], [-34, -5],
      ], 4, true);
  // Sweeping scalloped membranous dragon wings!
  const farWing = flying
    ? [
        ...smooth([[-8, -22], [-24, -54], [-58, -66]], 6),
        ...smooth([[-58, -66], [-44, -50], [-48, -40], [-32, -34], [-34, -24], [-14, -18]], 5),
      ]
    : [
        ...smooth([[-6, -22], [-20, -54], [-46, -60]], 6),
        ...smooth([[-46, -60], [-36, -44], [-40, -34], [-26, -28], [-14, -18]], 5),
      ];
  const nearWing = flying
    ? [
        ...smooth([[4, -20], [22, -64], [-14, -76]], 6),
        ...smooth([[-14, -76], [-24, -58], [-38, -50], [-20, -42], [-28, -30], [-6, -26], [12, -14]], 5),
      ]
    : [
        ...smooth([[2, -20], [16, -62], [-20, -72]], 6),
        ...smooth([[-20, -72], [-28, -54], [-42, -46], [-26, -38], [-32, -26], [-8, -22], [12, -14]], 5),
      ];
  const horns = [
    [40, -45], [30, -56], [36, -44], [26, -50], [38, -40],
  ];
  const legs = flying
    ? [
        shape([[16, -10], [22, 2], [30, 6], [24, 6], [18, 1], [10, -10]], "metal", shade(bodyTint, 0.78)),
        shape([[-20, -8], [-26, 4], [-18, 8], [-22, 6], [-30, 2], [-24, -10]], "metal", shade(bodyTint, 0.78)),
      ]
    : [
        shape([[15, -12], [20, -2], [27, 0], [17, 0], [13, -4], [9, -12]], "metal", shade(bodyTint, 0.8)),
        shape([[-20, -10], [-26, -2], [-16, 0], [-24, 0], [-30, -4], [-24, -12]], "metal", shade(bodyTint, 0.8)),
      ];

  const d = group(
    shape(farWing, "interior", shade(wingTint, 0.76)),
    shape(tail, "metal", shade(bodyTint, 0.88)),
    legs,
    shape(torso, "metal", bodyTint),
    shape(smooth([[-22, -8], [0, -10], [18, -8], [15, -5], [-4, -5], [-20, -5]], 4, true), "interior", bellyTint),
    shape(neckHead, "metal", bodyTint),
    shape(horns, "interior", crestTint),
    shape(nearWing, "interior", wingTint),
    // Sweeping wing bone spars & ribs
    line(smooth([[2, -20], [16, -62], [-20, -72]], 8), 1.05),
    line([[10, -46], [-38, -48]], 0.7, "wall", 1.5),
    line([[8, -36], [-28, -32]], 0.7, "wall", 1.5),
    line([[50, -41], [51, -41]], 1.6),
  );
  return place(d, x, y, { scale, flip, turn });
}

// Sculpted Great Raven (Crone perched or kin in flight, 15-ft wingspan)
function greatRaven(x, y, { scale = 1, flip = false, perched = false, tint = "#2a282d" } = {}) {
  if (perched) {
    const r = group(
      shape([
        [-12, -2], [-16, -10], [-10, -20], [-2, -24], [5, -24], [9, -20], [16, -18],
        [9, -15], [7, -8], [2, -2], [-8, 3], [-19, 6],
      ], "metal", tint),
      shape([[-10, -17], [-25, -25], [-18, -12], [-8, -8], [-4, -14]], "interior", shade(tint, 1.35)),
      line([[-3, -2], [-4, 4], [-7, 5], [-4, 4], [-1, 5]], 0.9),
      line([[3, -2], [4, 4], [1, 5], [4, 4], [7, 5]], 0.9),
      line([[5, -21], [5.4, -21]], 1.5),
    );
    return place(r, x, y, { scale, flip });
  }
  const wing = [
    [-22, 2], [-12, -2], [-6, -5], [-16, -18], [-8, -14], [-3, -19], [2, -13],
    [7, -6], [14, -7], [21, -4], [13, -1], [8, 3], [2, 5], [3, 12], [-2, 9],
    [-6, 13], [-8, 5], [-18, 6],
  ];
  return place(shape(wing, "metal", tint), x, y, { scale, flip });
}

// Alien K'Chain Nah'ruk chamfered crystalline levitation prism & canted hexagonal gyro-conduits
function nahrukPrismAssembly(cx, cy, rx = 38, ry = 28) {
  // Outer canted octagonal chamfered gimbal frame
  const outerOct = [
    [cx - rx, cy - ry * 0.34], [cx - rx * 0.44, cy - ry], [cx + rx * 0.44, cy - ry],
    [cx + rx, cy - ry * 0.34], [cx + rx, cy + ry * 0.34], [cx + rx * 0.44, cy + ry],
    [cx - rx * 0.44, cy + ry], [cx - rx, cy + ry * 0.34],
  ];
  const innerRecess = [
    [cx - rx * 0.78, cy - ry * 0.28], [cx - rx * 0.34, cy - ry * 0.78], [cx + rx * 0.34, cy - ry * 0.78],
    [cx + rx * 0.78, cy - ry * 0.28], [cx + rx * 0.78, cy + ry * 0.28], [cx + rx * 0.34, cy + ry * 0.78],
    [cx - rx * 0.34, cy + ry * 0.78], [cx - rx * 0.78, cy + ry * 0.28],
  ];
  // Tilted hexagonal sorcerous gimbal collar (non-circular alien geometry)
  const tiltedHex = [
    [cx - rx * 0.62, cy - ry * 0.14], [cx - rx * 0.14, cy - ry * 0.66], [cx + rx * 0.56, cy - ry * 0.44],
    [cx + rx * 0.62, cy + ry * 0.14], [cx + rx * 0.14, cy + ry * 0.66], [cx - rx * 0.56, cy + ry * 0.44],
  ];
  // Suspended faceted crystalline levitation core
  const crystal = [
    [cx, cy - ry * 0.54], [cx + rx * 0.28, cy - ry * 0.16], [cx + rx * 0.22, cy + ry * 0.24],
    [cx, cy + ry * 0.54], [cx - rx * 0.22, cy + ry * 0.24], [cx - rx * 0.28, cy - ry * 0.16],
  ];
  const crystalHighlight = [
    [cx, cy - ry * 0.54], [cx + rx * 0.16, cy - ry * 0.10], [cx, cy + ry * 0.54], [cx - rx * 0.10, cy - ry * 0.08],
  ];
  return group(
    shape(outerOct, "metal", "#667175"),
    shape(innerRecess, "cutaway", "#3c454e"),
    shape(tiltedHex, "metal", "#788386"),
    shape(crystal, "glass", "#9ac6cc"),
    shape(crystalHighlight, "glass", "#cde4e8"),
    // Angular gimbal strut braces & crystalline facet creases
    line([[cx - rx, cy], [cx - rx * 0.28, cy]], 0.9),
    line([[cx + rx * 0.28, cy], [cx + rx, cy]], 0.9),
    line([[cx - rx * 0.44, cy - ry], [cx - rx * 0.18, cy - ry * 0.34]], 0.75),
    line([[cx + rx * 0.44, cy - ry], [cx + rx * 0.18, cy - ry * 0.34]], 0.75),
    line([[cx - rx * 0.44, cy + ry], [cx - rx * 0.18, cy + ry * 0.34]], 0.75),
    line([[cx + rx * 0.44, cy + ry], [cx + rx * 0.18, cy + ry * 0.34]], 0.75),
    line([[cx - rx * 0.28, cy - ry * 0.16], [cx + rx * 0.28, cy - ry * 0.16]], 0.65, "wall", 1.4),
    line([[cx - rx * 0.22, cy + ry * 0.24], [cx + rx * 0.22, cy + ry * 0.24]], 0.65, "wall", 1.4),
  );
}

// Flanking K'Chain Nah'ruk faceted crystalline resonance capacitor obelisk
function nahrukCapacitor(cx, cy, w = 24, h = 44) {
  const hw = w / 2, hh = h / 2;
  const housing = [
    [cx - hw, cy + hh], [cx - hw * 1.15, cy + hh * 0.25], [cx - hw * 0.78, cy - hh * 0.62],
    [cx, cy - hh], [cx + hw * 0.78, cy - hh * 0.62], [cx + hw * 1.15, cy + hh * 0.25],
    [cx + hw, cy + hh],
  ];
  const prism = [
    [cx, cy - hh * 0.78], [cx + hw * 0.56, cy - hh * 0.14], [cx + hw * 0.44, cy + hh * 0.56],
    [cx, cy + hh * 0.74], [cx - hw * 0.44, cy + hh * 0.56], [cx - hw * 0.56, cy - hh * 0.14],
  ];
  return group(
    shape(housing, "metal", "#6a7579"),
    shape(prism, "glass", "#96c2c9"),
    line([[cx, cy - hh * 0.78], [cx, cy + hh * 0.74]], 0.75),
    line([[cx - hw * 0.56, cy - hh * 0.14], [cx + hw * 0.56, cy - hh * 0.14]], 0.65),
    line([[cx - hw * 1.05, cy + hh * 0.34], [cx + hw * 1.05, cy + hh * 0.34]], 0.8),
  );
}

// Hanging Tiste Andii dark-violet/silver banner
function banner(x, yTop, w = 12, h = 32, tint = "#4b4159") {
  const pts = [
    [x - w / 2, yTop], [x + w / 2, yTop], [x + w / 2, yTop + h],
    [x, yTop + h - 8], [x - w / 2, yTop + h],
  ];
  return group(
    shape(pts, "interior", tint),
    line([[x - w / 2 - 2, yTop], [x + w / 2 + 2, yTop]], 1.1),
  );
}

// Smooth engraved billowing cloud bank (no sawtooth!)
function softCloud(x, y, w, h = 18, tint = "#e3e5e6") {
  const pts = smooth([
    [x, y], [x + w * 0.08, y - h * 0.65], [x + w * 0.24, y - h * 0.95],
    [x + w * 0.42, y - h * 0.78], [x + w * 0.56, y - h * 1.12],
    [x + w * 0.76, y - h * 0.92], [x + w * 0.92, y - h * 0.56], [x + w, y],
  ], 10);
  return group(
    shape([...pts, [x + w, y + 2], [x, y + 2]], "interior", tint),
    line([[x + w * 0.14, y - 2.5], [x + w * 0.86, y - 2.5]], 0.55, "wall", 1.5),
  );
}

// ============================================================================
// 1. SKY, CLOUDS, ATMOSPHERIC WASH & DISTANT HORIZON BACKDROP
// ============================================================================
function buildSkyAndBackdrop() {
  const highCloudBand = smooth([
    [14, 178], [260, 162], [540, 180], [860, 156], [1160, 174], [1386, 160],
  ], 34);
  const midMistBand = smooth([
    [14, 574], [240, 558], [520, 588], [840, 562], [1140, 586], [1386, 568],
  ], 34);
  return group(
    // Layered dusk-parchment sky strata
    shape(box(14, 14, 1372, HORIZON - 14), "interior", "#b6bdc8"),
    shape([[14, 178], ...highCloudBand, [1386, HORIZON], [14, HORIZON]], "interior", "#c8cdd5"),
    shape([[14, 574], ...midMistBand, [1386, HORIZON], [14, HORIZON]], "interior", "#d8d6cd"),
    // Pale copper-tinted twilight moon behind upper clouds (clear of cartouche!)
    K.moon(1042, 74, 19, 0.78, "#f7eed6"),
    // Soft engraved cloud decks framing Moon's Spawn in open sky
    softCloud(44, 214, 146, 17, "#dfe3e7"),
    softCloud(56, 502, 162, 19, "#e5e4dd"),
    softCloud(1118, 128, 168, 17, "#e0e4e8"),
    softCloud(1134, 476, 176, 20, "#dde4e9"),
    // Distant mountain ranges (Tahlyn Mountains on left, Gadrobi/Coral hills center-right)
    shape([
      [14, HORIZON], [14, 678], [62, 646], [122, 666], [188, 634],
      [252, 660], [318, 644], [388, 678], [456, 704], [524, HORIZON],
    ], "interior", "#9e9c95"),
    shape([
      [512, HORIZON], [564, 718], [634, 696], [712, 710], [786, 688],
      [848, 676], [848, HORIZON],
    ], "interior", "#a9a99f"),
  );
}

// ============================================================================
// 2. MONUMENTAL FLOATING BLACK-BASALT MOUNTAIN: MOON'S SPAWN (y = 50..634)
// ============================================================================
function buildMountainMass() {
  // Dramatic jagged floating volcanic mountain ("ragged as a blackened tooth" / "Fang of Darkness")
  // Raised ~34 units higher than V1 for generous breathing room above Darujhistan & Black Coral!
  const outerRim = [
    // Jagged western face with sheared notches & overhanging crag (generous sky clearance from cartouche!)
    [258, 344], [244, 308], [270, 266], [292, 232], [338, 200], [386, 178],
    [416, 150], [444, 102], [474, 82], [506, 118], [552, 96], [598, 66],
    // Towering fractured central basalt crown
    [654, 48], [692, 66], [736, 54], [784, 86], [824, 74],
    // Eastern rookery spire & ragged dragon-cliff shoulder
    [876, 68], [916, 106], [964, 118], [1004, 154], [1052, 184], [1084, 234],
    [1122, 286], [1114, 338], [1142, 386], [1106, 436], [1068, 476], [1024, 502],
    // Deeply serrated inverted mountain fang & craggy broken underside (y = 502..636)
    [974, 534], [932, 526], [888, 568], [854, 564], [818, 608], [786, 628],
    [746, 616], [708, 636], [672, 618], [634, 626], [592, 594], [546, 598],
    [496, 564], [448, 558], [404, 524], [356, 508], [312, 466], [268, 424], [246, 382],
  ];

  // Sculptural geological basalt cleavage plates — EVERY vertex strictly inside outerRim!
  const facets = [
    // Upper crest crags
    [[386, 178], [444, 102], [474, 82], [516, 166], [444, 184], [398, 188]],
    [[472, 82], [552, 96], [598, 66], [628, 152], [548, 168], [504, 118]],
    [[598, 66], [654, 48], [736, 54], [762, 146], [666, 158], [618, 134]],
    [[736, 54], [824, 74], [876, 68], [902, 154], [812, 174], [762, 146]],
    [[876, 68], [964, 118], [1052, 184], [1018, 242], [934, 212], [898, 148]],
    // Western scarred flank & overhang
    [[244, 308], [286, 232], [352, 206], [354, 336], [312, 396], [258, 344]],
    [[246, 382], [344, 336], [406, 434], [448, 558], [356, 508], [268, 424]],
    [[356, 508], [436, 448], [514, 486], [546, 598], [468, 556], [404, 524]],
    // Interior dark load-bearing basalt piers strictly between chambers
    [[424, 186], [470, 184], [470, 320], [430, 326], [418, 258]],
    [[854, 184], [896, 182], [892, 328], [854, 332], [848, 258]],
    [[576, 320], [608, 320], [608, 442], [578, 442], [572, 382]],
    [[828, 320], [870, 320], [872, 452], [828, 454], [822, 386]],
    // Eastern soaring dragon cliff buttresses
    [[1018, 184], [1084, 234], [1142, 386], [1086, 412], [1058, 286], [1004, 232]],
    [[1068, 476], [1142, 386], [1106, 436], [1024, 502], [932, 526], [964, 446], [1044, 440]],
    // Lower keel & serrated fang facets
    [[462, 522], [552, 508], [602, 554], [592, 594], [518, 574], [474, 548]],
    [[592, 554], [708, 560], [746, 616], [708, 636], [634, 626], [592, 594]],
    [[724, 556], [848, 534], [888, 568], [818, 608], [786, 628], [746, 616]],
    [[834, 456], [964, 434], [974, 534], [888, 568], [842, 536], [824, 496]],
    // Internal horizontal basalt deck slabs strictly INSIDE the silhouette (no protruding corners!)
    [[392, 168], [948, 166], [964, 186], [656, 190], [374, 186]],
    [[316, 310], [872, 310], [876, 330], [596, 334], [308, 328]],
    [[364, 432], [928, 432], [918, 454], [648, 458], [382, 452]],
    [[484, 542], [874, 538], [858, 558], [676, 562], [508, 556]],
  ];

  const facetTints = ["#323640", "#3c414d", "#292c35", "#474c5a", "#2f333d", "#414654"];

  // Siege-riven western flank blast scars & glowing amber fissures (Tayschrenn & A'Karonys at Pale!)
  const paleScars = [
    shape([[252, 338], [282, 318], [316, 336], [302, 358], [322, 378], [292, 392], [266, 368]], "glass", "#c85b32"),
    shape([[266, 344], [288, 330], [304, 346], [290, 366], [274, 358]], "glass", "#e8a246"),
    shape([[272, 404], [312, 390], [340, 416], [322, 438], [290, 428]], "glass", "#ba502c"),
    shape([[332, 464], [368, 446], [396, 474], [378, 496], [348, 486]], "glass", "#c46234"),
    line([[258, 346], [314, 340], [342, 364]], 1.6),
    line([[278, 414], [328, 408], [358, 438]], 1.5),
    line([[438, 102], [464, 142], [450, 168]], 1.2),
    // Falling sheared basalt monoliths & flaming debris plummeting toward Pale!
    shape([[242, 468], [268, 458], [286, 484], [272, 508], [246, 498]], "foundation", "#363944"),
    shape([[292, 524], [318, 514], [338, 542], [322, 566], [296, 554]], "foundation", "#2e313b"),
    shape([[352, 578], [376, 568], [392, 594], [376, 614], [354, 604]], "foundation", "#3c404d"),
    shape([[252, 458], [266, 424], [280, 458], [270, 472], [258, 470]], "glass", "#dc843c"),
    shape([[302, 512], [314, 482], [328, 512], [318, 526], [306, 524]], "glass", "#d27335"),
    shape([[360, 566], [370, 544], [382, 566], [372, 578], [364, 576]], "glass", "#d87d38"),
    line([[272, 448], [262, 508], [298, 574]], 0.9, "guide"),
    line([[324, 500], [364, 588], [398, 672]], 0.9, "guide"),
  ];

  // Columnar basalt vertical rock striations (zoom-gated fine engraving)
  const striations = [
    [[344, 198], [340, 304]], [[452, 114], [448, 168]], [[548, 98], [546, 158]],
    [[748, 72], [750, 148]], [[948, 124], [952, 208]], [[1048, 196], [1054, 316]],
    [[1092, 286], [1086, 402]], [[494, 480], [502, 542]], [[868, 476], [860, 548]],
    [[648, 578], [654, 620]], [[754, 580], [762, 624]],
    [[388, 462], [396, 514]], [[946, 464], [954, 518]],
  ].map((pts) => line(pts, 0.55, "wall", 1.5));

  return group(
    shape(outerRim, "foundation", "#262932", "diagonal"),
    facets.map((pts, i) => shape(pts, "foundation", facetTints[i % facetTints.length], i % 4 === 0 ? "diagonal" : undefined)),
    paleScars,
    striations,
    line([...outerRim, outerRim[0]], 2.0, "wall"),
  );
}

// Saltwater torrents weeping from Moon's Spawn strictly into the right-hand Coral Bay / Black Coral third!
// Rendered AFTER buildHorizonBelow() so cascades pour cleanly in front of clouds and into Coral Bay clear of Black Coral Keep's cliff.
function buildCoralWaterfalls() {
  return group(
    // Dark recessed basalt spill clefts inside Moon's Spawn's southeastern face (zero awkward white oval blobs!)
    shape([[966, 486], [990, 476], [998, 510], [978, 522], [960, 506]], "foundation", "#1e222b"),
    shape([[1022, 460], [1048, 448], [1058, 484], [1038, 496], [1016, 480]], "foundation", "#1e222b"),
    // Primary waterfall 1: plunges from eastern basalt fissure strictly east of Black Coral's sea-cliff (x >= 1014) into Coral Bay!
    shape([
      ...smooth([[978, 492], [992, 488], [1012, 554], [1026, 646], [1038, 757]], 14),
      [1027, 758],
      ...smooth([[1016, 757], [1010, 648], [996, 556], [974, 504]], 14),
    ], "glass", "#b0d1de"),
    // Primary waterfall 2: sweeping eastern cascade pouring directly into Coral Bay Harbour!
    shape([
      ...smooth([[1030, 468], [1048, 462], [1062, 536], [1074, 642], [1086, 755]], 16),
      [1072, 756],
      ...smooth([[1058, 755], [1052, 644], [1042, 538], [1024, 480]], 16),
    ], "glass", "#a5c9dc"),
    // Fine engraved vertical falling-water filaments & delicate spray arcs at the bay waterline
    line(smooth([[984, 498], [1008, 606], [1024, 754]], 12), 0.9, "canal"),
    line(smooth([[992, 514], [1016, 626], [1032, 754]], 12), 0.55, "canal", 1.4),
    line(smooth([[1038, 474], [1060, 594], [1070, 752]], 14), 1.0, "canal"),
    line(smooth([[1046, 492], [1068, 612], [1078, 752]], 14), 0.6, "canal", 1.4),
    // Crisp engraved splash arcs where torrents strike Coral Bay
    line(smooth([[1012, 754], [1026, 744], [1042, 754]], 8), 0.75, "canal"),
    line(smooth([[1050, 752], [1072, 738], [1092, 752]], 8), 0.85, "canal"),
    line(smooth([[1058, 748], [1074, 742], [1088, 750]], 8), 0.55, "canal"),
  );
}

// ============================================================================
// 3. INTERIOR CUTAWAY CHAMBERS & FIGURES INSIDE MOON'S SPAWN (shifted cleanly up!)
// ============================================================================
function buildInteriorChambers() {
  // ---- A. UPPER CRAGS & GREAT RAVENS' ROOKERIES (y = 86..170) ----
  const rookeries = [
    // Left pocked rookery cave
    shape([[484, 168], [486, 128], [514, 108], [556, 106], [586, 124], [596, 168]], "cutaway", "#d0cabd"),
    shape([[494, 168], [502, 136], [528, 122], [566, 126], [584, 168]], "interior", "#8d8983"),
    // Central high roost cavern (Crone's crag)
    shape([[624, 168], [630, 112], [662, 84], [708, 86], [744, 110], [754, 168]], "cutaway", "#dad3c4"),
    shape([[638, 168], [648, 124], [684, 104], [724, 118], [740, 168]], "interior", "#9e988c"),
    // Eastern starlit cliff roost
    shape([[784, 168], [790, 126], [826, 106], [872, 112], [898, 136], [904, 168]], "cutaway", "#d0cabd"),
    shape([[798, 168], [808, 138], [842, 124], [878, 134], [890, 168]], "interior", "#8b8780"),
    // Woven twig nests & ledges
    shape([[508, 168], [524, 158], [556, 158], [570, 168], [538, 170]], "roof", "#6c5942"),
    shape([[656, 168], [674, 156], [712, 156], [728, 168], [692, 170]], "roof", "#6c5942"),
    shape([[814, 168], [832, 158], [866, 158], [880, 168], [848, 170]], "roof", "#6c5942"),
    // Crone (prominent matriarch) + roosting & launching Great Ravens
    greatRaven(692, 156, { scale: 1.18, perched: true }),
    greatRaven(542, 158, { scale: 0.88, perched: true, flip: true }),
    greatRaven(844, 158, { scale: 0.90, perched: true }),
    greatRaven(662, 118, { scale: 0.72 }),
    greatRaven(520, 132, { scale: 0.68, flip: true }),
    greatRaven(828, 134, { scale: 0.68 }),
    greatRaven(722, 130, { scale: 0.56, flip: true }),
  ];

  // ---- B. HIGH PORTAL & LEDGE (x = 290..450, y = 188..310) ----
  const highPortal = [
    vaultChamber(348, 192, 96, 118, { fill: "#d2ccd6", rim: "#292c35", archDepth: 28, ribs: 2 }),
    // Jutting basalt ledge facing Pale's Three Siege Hills
    shape([[288, 304], [352, 304], [352, 316], [326, 326], [294, 316]], "masonry", "#585c66"),
    // Shadowed portal recess opening onto the ledge
    shape(K.opening(340, 234, 22, 70, "pointed"), "roof", "#23222a"),
    // Anomander Rake standing on the High Ledge, silver mane blowing, Dragnipur slung across his back!
    F.person(316, 304, { scale: 1.78, pose: "spread", dress: "cloak", tint: "#23222a", skin: "#2b282e", hat: "long", hatTint: "#e2e4ea", hold: "sword" }),
    // Long 6.5-ft Dragnipur scabbard & silver dragonskull crosshilt angled across Rake's back
    line([[304, 294], [330, 262]], 2.2),
    line([[324, 260], [334, 267]], 1.4),
    // Kurald Galain dark-silver wave shimmering before the portal
    line([[298, 274], [266, 262], [242, 280]], 1.0, "guide"),
    line([[296, 290], [264, 294], [238, 312]], 0.9, "guide"),
    // Vestibule arch east into the Throne Hall + brazier & dark lantern
    shape(K.opening(440, 254, 18, 50, "pointed"), "roof", "#302d38"),
    F.brazier(396, 304, { scale: 1.38 }),
    darkLantern(396, 212, 16),
  ];

  // ---- C. THRONE HALL & BRIDGEBURNERS' FUNERAL SANCTUM (x = 468..856, y = 184..312) ----
  const T_LEFT = 468, T_TOP = 184, T_W = 388, T_H = 128, T_FLOOR = T_TOP + T_H - 6;
  const throneHall = [
    vaultChamber(T_LEFT, T_TOP, T_W, T_H, { fill: "#e0dae3", rim: "#292c35", archDepth: 30, ribs: 6, floorTint: "#4e4956" }),
    // Six gothic Tiste Andii arched bays + fluted stone columns between bays
    times(6, (i) => shape(K.opening(T_LEFT + 22 + i * 60, T_TOP + 36, 44, 84, "pointed"), "interior", "#d0c9d8")),
    times(5, (i) => K.column(T_LEFT + 72 + i * 60, T_TOP + 40, 5.5, 80, "#9f98aa")),
    // Hanging Tiste Andii banners & dark lanterns along the vaulted ceiling
    banner(T_LEFT + 44, T_TOP + 22, 12, 32, "#4b4159"),
    banner(T_LEFT + 164, T_TOP + 16, 12, 34, "#433a50"),
    banner(T_LEFT + 284, T_TOP + 18, 12, 32, "#4b4159"),
    darkLantern(T_LEFT + 104, T_TOP + 16, 14),
    darkLantern(T_LEFT + 224, T_TOP + 14, 14),
    darkLantern(T_LEFT + 344, T_TOP + 20, 14),
    // Arched formal entrance threshold on the left
    shape(K.opening(T_LEFT + 4, T_FLOOR - 56, 26, 56, "pointed"), "roof", "#2d2a34"),
    // Raised three-stepped stone dais on the far right (x = 706..850)
    shape([[706, T_FLOOR], [714, T_FLOOR - 8], [848, T_FLOOR - 8], [852, T_FLOOR], [778, T_FLOOR + 0.8]], "masonry", "#8d8696"),
    shape([[718, T_FLOOR - 8], [726, T_FLOOR - 15], [846, T_FLOOR - 15], [848, T_FLOOR - 8], [782, T_FLOOR - 7.2]], "masonry", "#a49dae"),
    shape([[730, T_FLOOR - 15], [738, T_FLOOR - 21], [842, T_FLOOR - 21], [844, T_FLOOR - 15], [786, T_FLOOR - 14.2]], "masonry", "#b8b1c2"),
    // Anomander Rake's huge Throne of Sorrow pushed to the right edge of the dais, leaning!
    tiltedThrone(824, T_FLOOR - 17, 1.18),
    // Three black-wood sarcophagi commanding the center of the dais (Whiskeyjack & two marines!)
    daisSarcophagus(764, T_FLOOR - 21, 34, 12, "#2a2730"),
    daisSarcophagus(764, T_FLOOR - 33, 28, 10, "#36323e"),
    daisSarcophagus(795, T_FLOOR - 21, 22, 11, "#2f2b36"),
    // Coruscating web of Kurald Galain woven over the dais + faint new glow from Paran's blessing!
    line([[710, T_FLOOR - 2], [736, T_FLOOR - 38], [786, T_FLOOR - 48], [834, T_FLOOR - 34], [848, T_FLOOR - 2]], 0.95, "guide"),
    line([[726, T_FLOOR - 16], [766, T_FLOOR - 44], [810, T_FLOOR - 24]], 0.75, "guide"),
    shape(ring(766, T_FLOOR - 46, 5.5, 5.5, 10), "glass", "#f0e2aa"),
    // Two perspective rows of upright black-wood Bridgeburner sarcophagi (Hedge, Trotts, Detoran, Twist & kin!)
    uprightSarcophagus(574, T_FLOOR - 4, 11, 34, { tint: "#48434f", lid: "#5e5866", ward: false }),
    uprightSarcophagus(596, T_FLOOR - 4, 11, 35, { tint: "#48434f", lid: "#5e5866", ward: false }),
    uprightSarcophagus(618, T_FLOOR - 4, 11, 34, { tint: "#48434f", lid: "#5e5866", ward: false }),
    uprightSarcophagus(640, T_FLOOR - 4, 11, 36, { tint: "#48434f", lid: "#5e5866", ward: false }),
    uprightSarcophagus(662, T_FLOOR - 4, 11, 34, { tint: "#48434f", lid: "#5e5866", ward: false }),
    uprightSarcophagus(564, T_FLOOR, 13, 38),
    uprightSarcophagus(586, T_FLOOR, 13, 40),
    uprightSarcophagus(608, T_FLOOR, 13, 38),
    uprightSarcophagus(630, T_FLOOR, 13, 41),
    uprightSarcophagus(652, T_FLOOR, 13, 39),
    uprightSarcophagus(674, T_FLOOR, 13, 40),
    // Quick Ben's small pebble laid before the dais + fitful mage-light globe floating overhead
    shape(ring(698, T_FLOOR - 2, 3.2, 2.2, 8), "metal", "#d8c89e"),
    shape(ring(534, T_TOP + 54, 7.5, 7.5, 12), "glass", "#f5e4a2"),
    // Ganoes Paran (hand raised in farewell blessing) & Quick Ben (kneeling to set his pebble)
    F.person(512, T_FLOOR, { scale: 1.56, pose: "reach", dress: "cloak", tint: "#4a5a6e", hat: "hair" }),
    F.person(542, T_FLOOR, { scale: 1.52, pose: "kneel", dress: "robe", tint: "#5a4d42", skin: "#6e513c", hat: "none" }),
  ];

  // ---- D. HIGH PRIESTESS'S SANCTUARY & WARLOCKS' LIBRARY (x = 320..578, y = 328..434) ----
  const M_TOP = 328, M_H = 106, M_FLOOR = M_TOP + M_H - 6;
  const sanctuaryAndLibrary = [
    // Left vault: High Priestess's Sanctuary (widened to 148px with shallow vault arch for generous label clearance!)
    vaultChamber(320, M_TOP, 148, M_H, { fill: "#e4ddcc", rim: "#2a2e38", archDepth: 15, ribs: 2 }),
    shape(K.opening(354, M_TOP + 34, 80, 66, "pointed"), "interior", "#d5ceb9"),
    line([[464, M_TOP + 46], [450, M_TOP + 46]], 1.0),
    darkLantern(450, M_TOP + 46, 10),
    F.altar(394, M_FLOOR, { scale: 1.5, w: 28, cloth: "#5c4a63" }),
    F.person(394, M_FLOOR - 14, { scale: 1.25, pose: "lie", dress: "cloak", tint: "#32303a", plain: true }),
    F.person(356, M_FLOOR, { scale: 1.56, pose: "reach", dress: "robe", tint: "#4f435d", skin: "#36333c", hat: "long", hatTint: "#28252d" }),
    F.brazier(438, M_FLOOR, { scale: 1.38 }),

    // Right vault: Warlocks' Library ("three elderly, exceedingly bookish warlocks", GotM Ch. 6!)
    vaultChamber(480, M_TOP, 98, M_H, { fill: "#e7dfc9", rim: "#2a2e38", archDepth: 18, ribs: 2 }),
    F.shelf(504, M_FLOOR, { scale: 1.55, w: 22, h: 32, rows: 4, of: "books", seed: 19 }),
    F.shelf(554, M_FLOOR, { scale: 1.55, w: 22, h: 32, rows: 4, of: "books", seed: 31 }),
    F.table(529, M_FLOOR, { scale: 1.38, w: 24, laid: "papers" }),
    // Three elderly bookish Tiste Andii warlocks studying & reading!
    F.person(496, M_FLOOR, { scale: 1.38, pose: "stand", dress: "robe", tint: "#5a5462", skin: "#34323a", hat: "long", hatTint: "#d5d8de", hold: "book" }),
    F.person(529, M_FLOOR, { scale: 1.44, pose: "hold", dress: "robe", tint: "#4f4a59", skin: "#34323a", hat: "long", hatTint: "#d8dbe2", hold: "book" }),
    F.person(559, M_FLOOR, { scale: 1.36, pose: "bow", dress: "robe", tint: "#5d5766", skin: "#34323a", hat: "long", hatTint: "#cfd3da", flip: true }),
    shape(K.opening(468, M_FLOOR - 44, 12, 44, "pointed"), "roof", "#302d38"),
  ];

  // ---- E. NIGHT-HUNTERS' WAR GALLERY & INNER CITY HALLS (x = 604..832, y = 328..434) ----
  const warGallery = [
    vaultChamber(604, M_TOP, 228, M_H, { fill: "#dbd5cd", rim: "#2a2e38", archDepth: 22, ribs: 4 }),
    times(4, (i) => shape(K.opening(618 + i * 52, M_TOP + 28, 40, 72, "pointed"), "interior", "#cbc4bc")),
    times(3, (i) => K.column(664 + i * 52, M_TOP + 32, 6, 68, "#96908c")),
    banner(640, M_TOP + 16, 11, 28, "#3e374b"),
    banner(794, M_TOP + 16, 11, 28, "#3e374b"),
    darkLantern(718, M_TOP + 14, 14),
    F.chest(624, M_FLOOR, { scale: 1.35, open: true, gold: true }),
    F.chest(812, M_FLOOR, { scale: 1.35, open: false }),
    // Serrat, Korlat, Orfantal, and Horult gathered in the colonnaded war gallery
    F.person(654, M_FLOOR, { scale: 1.56, pose: "point", dress: "cloak", tint: "#32303c", skin: "#34323a", hat: "long", hatTint: "#25232b", hold: "sword" }),
    F.person(700, M_FLOOR, { scale: 1.56, pose: "stand", dress: "cloak", tint: "#433d52", skin: "#36333c", hat: "long", hatTint: "#28252f" }),
    F.person(746, M_FLOOR, { scale: 1.56, pose: "hold", dress: "cloak", tint: "#383545", skin: "#34323a", hat: "long", hatTint: "#28252f", hold: "sword", flip: true }),
    F.person(782, M_FLOOR, { scale: 1.48, pose: "walk", dress: "cloak", tint: "#2f2d38", skin: "#34323a", hat: "hood", flip: true }),
    K.stairs(608, M_FLOOR, 34, 46, 7, { tint: "#8c8682" }),
    K.ladder([718, M_FLOOR], [718, 456]),
    shape(K.opening(578, M_FLOOR - 44, 26, 44, "vault"), "interior", "#b4aea6"),
  ];

  // ---- F. SILANAH'S CAVERN & ELEINT AERIE (x = 876..1082, y = 216..420) ----
  const silanahCavern = [
    shape([
      [874, 424], [872, 294], [898, 234], [954, 212], [1024, 224],
      [1066, 262], [1082, 314], [1086, 402], [1046, 424],
    ], "foundation", "#262932"),
    shape([
      [884, 416], [884, 298], [908, 246], [956, 226], [1018, 236],
      [1056, 272], [1076, 324], [1074, 402], [1044, 416],
    ], "cutaway", "#dad3c6"),
    // Inner shadowed cavern recess + compact jagged stalactites tucked high in vault (leaving wide clean label space!)
    shape([[892, 412], [896, 312], [932, 266], [988, 268], [1028, 314], [1024, 412]], "interior", "#c5beb0"),
    shape([[922, 232], [930, 250], [940, 230]], "foundation", "#383c48"),
    shape([[978, 234], [986, 252], [996, 236]], "foundation", "#383c48"),
    shape([[1026, 248], [1034, 264], [1042, 256]], "foundation", "#383c48"),
    // Basalt aerie floor shelf
    shape([[884, 408], [1054, 408], [1062, 418], [880, 418]], "masonry", "#58555c"),
    // SILANAH REDWINGS (True Eleint crimson dragon!) coiled cleanly INSIDE her cavern!
    dragon(984, 406, { scale: 1.02, flip: false, coiled: true, bodyTint: "#a63d30", wingTint: "#c45644", bellyTint: "#dfb088", crestTint: "#ead8b0", flying: false }),
    // Connecting vault passage west to Night-Hunters' Gallery
    shape(K.opening(832, 380, 44, 44, "vault"), "interior", "#aba59c"),
  ];

  // ---- G. K'CHAIN NAH'RUK (SHORT-TAIL) CORE & SORCERY CONDUITS (x = 468..834, y = 446..543) ----
  const C_TOP = 446, C_BOT = 543;
  const nahrukCore = [
    shape([
      [464, C_BOT + 4], [464, C_TOP + 20], [492, C_TOP - 4], [810, C_TOP - 4],
      [838, C_TOP + 20], [838, C_BOT + 4],
    ], "foundation", "#252b33"),
    shape([
      [472, C_BOT], [472, C_TOP + 22], [496, C_TOP + 2], [806, C_TOP + 2],
      [830, C_TOP + 22], [830, C_BOT],
    ], "cutaway", "#d0d8d8"),
    // Chamfered alien stone wall recesses flanking the central crystalline bay (leaving clean upper band for label!)
    shape([[484, C_TOP + 28], [580, C_TOP + 28], [592, C_TOP + 42], [592, C_BOT - 8], [484, C_BOT - 8]], "interior", "#c1cbcc"),
    shape([[712, C_TOP + 42], [724, C_TOP + 28], [818, C_TOP + 28], [818, C_BOT - 8], [712, C_BOT - 8]], "interior", "#c1cbcc"),
    shape([[472, C_BOT - 8], [830, C_BOT - 8], [830, C_BOT], [472, C_BOT]], "metal", "#546068"),
    // Central alien K'Chain Nah'ruk chamfered crystalline gyro-prism & twin flanking capacitor obelisks (MoI Ch. 22)
    nahrukPrismAssembly(652, 506, 36, 27),
    nahrukCapacitor(524, 510, 24, 40),
    nahrukCapacitor(780, 510, 24, 40),
    // Stepped angular crystalline-sorcerous conduit channels linking capacitors to central gyro-prism
    shape([[538, 504], [568, 504], [580, 494], [614, 494], [614, 504], [584, 504], [572, 514], [538, 514]], "metal", "#5a666d"),
    shape([[766, 504], [736, 504], [724, 494], [690, 494], [690, 504], [720, 504], [732, 514], [766, 514]], "metal", "#5a666d"),
    // Canted alien structural pylon brackets flanking central chamber (never blocking label!)
    shape([[596, C_BOT - 8], [604, C_TOP + 30], [612, C_TOP + 30], [608, C_BOT - 8], [602, C_BOT - 8]], "metal", "#646f76"),
    shape([[692, C_BOT - 8], [696, C_TOP + 30], [704, C_TOP + 30], [708, C_BOT - 8], [700, C_BOT - 8]], "metal", "#646f76"),
    // Flanking energy conduit shafts tucked strictly at sides (zero vertical pipes crossing centered labels!)
    line([[524, 488], [524, 446]], 1.2, "shaft"),
    line([[780, 488], [780, 446]], 1.2, "shaft"),
    line([[576, 535], [576, 574]], 1.2, "shaft"),
    line([[732, 535], [732, 574]], 1.2, "shaft"),
    line([[542, 509], [570, 509], [582, 499], [612, 499]], 0.8, "guide"),
    line([[762, 509], [734, 509], [722, 499], [692, 499]], 0.8, "guide"),
  ];

  // ---- H. FLOODED ABYSSAL VAULTS & ENDEST SILANN HOLDING BACK THE SEA (x = 588..826, y = 569..624) ----
  const floodedVaults = [
    shape([
      [584, 616], [588, 578], [616, 569], [804, 569], [828, 582], [824, 618], [712, 628],
    ], "foundation", "#242a32"),
    shape([
      [594, 610], [598, 582], [622, 574], [798, 574], [818, 586], [814, 612], [712, 620],
    ], "interior", "#c6d3d7"),
    // Crushing trapped seawater filling the lower half of the fractured vaults
    shape([
      [594, 596], [634, 593], [678, 598], [728, 592], [776, 597], [816, 594],
      [814, 612], [712, 620], [594, 610],
    ], "water", "#6c97a8"),
    // High Mage Endest Silann kneeling on a dry basalt shelf, holding back the sea with raised hands!
    shape([[614, 600], [656, 600], [652, 610], [618, 608]], "masonry", "#565a62"),
    F.person(636, 600, { scale: 1.35, pose: "cheer", dress: "robe", tint: "#3e3a4a", skin: "#34323a", hat: "long", hatTint: "#dadde2" }),
    line([[656, 580], [674, 592], [660, 610]], 1.0, "guide"),
  ];

  // Vertical architectural shafts tying the tiers cleanly together (clear of centered labels!)
  const shafts = [
    line([[529, 312], [529, 334]], 1.3, "shaft"),
    line([[692, 168], [692, 192]], 1.3, "shaft"),
    line([[718, 312], [718, 334]], 1.3, "shaft"),
  ];

  return group(rookeries, highPortal, throneHall, sanctuaryAndLibrary, warGallery, silanahCavern, nahrukCore, floodedVaults, shafts);
}

// ============================================================================
// 4. AERIAL DRAGONS, GREAT RAVENS & VEERING OVER DARUJHISTAN
// ============================================================================
function buildSkyActors() {
  return group(
    // Four silver-barbed black Tiste Andii Soletaken dragons soaring over Genabackis (Silanah inside her cavern is the sole crimson dragon!)
    dragon(1158, 256, { scale: 0.68, flip: true, turn: -8, bodyTint: "#282a33", wingTint: "#414654", bellyTint: "#727885", crestTint: "#d5dae2", flying: true }),
    dragon(1254, 224, { scale: 0.54, flip: true, turn: -5, bodyTint: "#2b2e38", wingTint: "#454a59", bellyTint: "#6e7482", crestTint: "#d5dae2", flying: true }),
    dragon(1206, 336, { scale: 0.62, flip: true, turn: 7, bodyTint: "#262831", wingTint: "#3e4250", bellyTint: "#6c7280", crestTint: "#dce0e8", flying: true }),
    dragon(1118, 164, { scale: 0.46, flip: false, turn: -12, bodyTint: "#2c2f3a", wingTint: "#464b5a", bellyTint: "#6e7482", crestTint: "#d5dae2", flying: true }),
    // Great Ravens wheeling out of Moon's Spawn's crest
    greatRaven(414, 96, { scale: 0.80, flip: true }),
    greatRaven(378, 128, { scale: 0.64, flip: true }),
    greatRaven(966, 92, { scale: 0.84 }),
    greatRaven(1018, 126, { scale: 0.70 }),
    greatRaven(1062, 108, { scale: 0.58 }),
    greatRaven(1248, 412, { scale: 0.74, flip: true }),
    F.flock(462, 66, { n: 8, w: 96, h: 32, seed: 17 }),
    F.flock(942, 66, { n: 9, w: 112, h: 34, seed: 29 }),
    F.flock(1176, 404, { n: 7, w: 88, h: 30, seed: 41 }),
    F.flock(178, 248, { n: 6, w: 76, h: 28, seed: 53 }),
    // Anomander Rake veering into giant silver-maned black dragon cleanly in open air above Darujhistan!
    dragon(548, 658, { scale: 0.48, flip: false, turn: 12, bodyTint: "#23252e", wingTint: "#3c404f", bellyTint: "#686e7c", crestTint: "#e4e8f0", flying: true }),
  );
}

// ============================================================================
// 5. GROUND & SEA HORIZON BELOW (PALE · DARUJHISTAN · BLACK CORAL & ORTNAL'S CUT)
// ============================================================================
function buildHorizonBelow() {
  // ---- LEFT SECTOR: SIEGE OF PALE (x = 14..486, GotM Ch. 2-3) ----
  const paleHills = smooth([
    [14, HORIZON], [48, 728], [104, 704], [154, 738], [206, 700],
    [252, 734], [296, 704], [338, 742], [362, HORIZON], [488, HORIZON],
  ], 14);
  const paleGround = [
    K.ground(paleHills, 946, { tint: "#8c7f6a", hatch: "diagonal" }),
    // Clean perimeter-ordered subterranean earth strata (ZERO diagonal bow-tie artifacts!)
    shape([[14, 836], [146, 832], [312, 838], [488, 834], [488, 946], [14, 946]], "foundation", "#736857"),
    shape([[14, 892], [176, 888], [344, 894], [488, 890], [488, 946], [14, 946]], "foundation", "#62594b"),
    // Malazan 2nd & 6th Army camp tents + infantry ranks on far-left ridge
    B.tent(36, heightAt(paleHills, 36) + 2, { w: 22, h: 16, tint: "#d6cab0", stripe: "#8e4a38", flag: "#8e4a38" }),
    B.tent(62, heightAt(paleHills, 62) + 2, { w: 20, h: 15, tint: "#cfc2a6", stripe: "#8e4a38" }),
    F.crowd(162, 744, { w: 54, n: 6, rows: 1, pikes: true, scale: 0.72, tint: "#3b3530", seed: 11 }),
    // Hill 3 (Cadre Hill): Tattersail, Calot shielding her beneath blue Mockra/Thyr glow, Hairlock
    F.person(96, heightAt(paleHills, 96) + 1, { scale: 1.25, pose: "kneel", dress: "robe", tint: "#6e5575" }),
    F.person(114, heightAt(paleHills, 114) + 1, { scale: 1.32, pose: "spread", dress: "robe", tint: "#4f6278" }),
    F.person(132, heightAt(paleHills, 132) + 1, { scale: 1.22, pose: "strike", dress: "cloak", tint: "#5a463a" }),
    shape([[88, 692], [110, 674], [130, 690], [116, 700], [96, 700]], "glass", "#6fa6c8"),
    // Hill 2 (High Mages' Hill): Nightchill, giant Bellurdan, A'Karonys with flame staff (beam anchored directly at staff tip!)
    F.person(186, heightAt(paleHills, 186) + 1, { scale: 1.34, pose: "spread", dress: "gown", tint: "#32303c" }),
    F.person(206, heightAt(paleHills, 206) + 1, { scale: 1.58, pose: "strike", dress: "coat", tint: "#7a5e44" }),
    F.person(226, heightAt(paleHills, 226) + 1, { scale: 1.26, pose: "hold", dress: "robe", tint: "#9e4830", hold: "staff" }),
    // Hill 1 (Tayschrenn's Hill): High Mage Tayschrenn raising both hands skyward, unleashing golden High Telas wave directly from his fingertips!
    F.person(294, heightAt(paleHills, 294) + 1, { scale: 1.42, pose: "cheer", dress: "robe", tint: "#3d343e", hat: "hood" }),
    shape(ribbon(smooth([[294, heightAt(paleHills, 294) - 22], [254, 582], [224, 480], [240, 398], [272, 352]], 14), 4, 22), "glass", "#e6aa46"),
    shape(ribbon(smooth([[294, heightAt(paleHills, 294) - 22], [260, 580], [234, 482], [250, 400], [278, 356]], 14), 2, 10), "glass", "#f6d87a"),
    shape(ribbon(smooth([[230, heightAt(paleHills, 226) - 22], [202, 566], [204, 456], [252, 370]], 14), 3, 13), "glass", "#d97636"),
    // Walled City of Pale (x = 354..474) with towers & breached battlement
    K.wall(362, HORIZON - 46, 106, 46, { stuff: "brick", tint: "#c5b9a0" }),
    K.battlement(358, HORIZON - 46, 114, { h: 6, n: 12, tint: "#c5b9a0" }),
    B.tower(370, HORIZON, { w: 22, h: 74, top: "battlement", tint: "#beb196", windows: 2 }),
    B.tower(458, HORIZON, { w: 22, h: 68, top: "ruin", tint: "#b8ab90", windows: 2 }),
    B.house(414, HORIZON - 44, { w: 32, floors: 1, floor: 16, tint: "#cfc3aa", roofTint: "#6e5548", lit: false }),
    // Cutaway Bridgeburners' collapsed siege tunnels beneath Pale's walls (y = 774..868)
    shape([[336, 774], [476, 774], [476, 868], [336, 868], [336, 820]], "foundation", "#4d463c"),
    shape([[344, 796], [428, 796], [428, 782], [468, 782], [468, 848], [396, 848], [396, 828], [344, 828]], "interior", "#c8bba0"),
    // Timber tunnel props & fallen basalt/earth collapse
    line([[376, 796], [376, 828]], 1.4),
    line([[410, 796], [410, 848]], 1.4),
    F.rock(434, 846, { w: 18, h: 14, tint: "#6f675b" }),
    F.rock(450, 846, { w: 14, h: 11, tint: "#625a4e", seed: 11 }),
    F.person(364, 826, { scale: 1.25, pose: "crouch", dress: "coat", tint: "#4a4f54", plain: true }),
    F.person(388, 826, { scale: 1.28, pose: "reach", dress: "coat", tint: "#5a4d42", plain: true }),
    F.person(418, 846, { scale: 1.25, pose: "carry", dress: "coat", tint: "#42474c", plain: true }),
    line([[344, 796], [344, 758]], 1.2, "shaft"),
  ];

  // ---- CENTER SECTOR: LAKE AZUR & DARUJHISTAN SPIRES / BELFRY (x = 488..842, GotM Ch. 6-24) ----
  const darujhistan = [
    // Lake Azur basin on left side of center sector
    K.water(488, HORIZON, 108, 62, { tint: "#7a9ead", waves: 3, seed: 19 }),
    // Clean perimeter-ordered lakebed & Darujhistan ground (ZERO diagonal artifacts!)
    shape([[488, 820], [542, 822], [596, 820], [596, 946], [488, 946]], "foundation", "#736958"),
    shape([[596, HORIZON], [718, HORIZON], [842, HORIZON], [842, 946], [596, 946]], "foundation", "#7c7262", "diagonal"),
    // Subterranean natural gas caverns & Vorcan's catacomb shafts beneath Darujhistan (GotM Ch. 13)
    shape([[614, 818], [678, 804], [754, 808], [818, 826], [812, 876], [732, 888], [644, 882], [610, 862]], "interior", "#b4c6bc"),
    shape([[624, 830], [682, 818], [748, 822], [804, 836], [798, 866], [728, 876], [648, 870]], "glass", "#8ebbb2"),
    line([[646, HORIZON], [646, 816]], 1.0, "shaft"),
    line([[734, HORIZON], [734, 812]], 1.0, "shaft"),
    line([[788, HORIZON], [788, 824]], 1.0, "shaft"),
    // Ascending tiers of Darujhistan + Baruk's warded Estate (delicate engraved ward arc + stone estate, no blunt teal polygon!) + Bronze-Tiled Belfry
    K.skyline(586, HORIZON, 246, { low: 14, high: 36, tint: "#b7b2a4", seed: 23, depth: 4 }),
    line(smooth([[596, 756], [599, 724], [624, 709], [649, 724], [652, 756]], 10), 0.9, "guide"),
    line(smooth([[592, 756], [596, 720], [624, 704], [652, 720], [656, 756]], 10), 0.55, "guide"),
    B.house(624, HORIZON, { w: 42, floors: 2, floor: 17, tint: "#dcd3be", roofTint: "#4a5f64", lit: true }),
    // Darujhistan's Blue Gas-Flame Lanterns along the tiers
    shape(ring(668, 738, 5, 5, 8), "glass", "#72b8c4"),
    shape(ring(700, 732, 5, 5, 8), "glass", "#72b8c4"),
    shape(ring(772, 734, 5, 5, 8), "glass", "#72b8c4"),
    // Bronze-Tiled Belfry Tower where Rake stands before veering (GotM Ch. 23)
    B.tower(734, HORIZON, { w: 28, h: 86, top: "cone", tint: "#b8b09e", roofTint: "#5a746c", windows: 2, gate: true }),
    F.person(734, HORIZON - 86, { scale: 1.05, pose: "stand", dress: "cloak", plain: true }),
    B.tower(796, HORIZON, { w: 24, h: 58, top: "dome", tint: "#c4baa4", windows: 2 }),
  ];

  // ---- RIGHT SECTOR: BLACK CORAL CLIFF-KEEP, HARBOUR NETTING & ORTNAL'S CUT (x = 842..1352, MoI Ch. 20-25) ----
  const coralSeaCliff = [
    [842, HORIZON], [846, 682], [902, 672], [964, 674], [998, 694],
    [1014, 742], [1024, 804], [1038, 886], [1052, 946], [842, 946],
  ];
  const coralFarCliff = [
    [1250, 946], [1260, 868], [1268, 796], [1274, 738], [1296, 724], [1386, 724], [1386, 946],
  ];
  // Jagged inverted-mountain submerged Moon's Spawn silhouette in Ortnal's Cut!
  const submergedGhost = [
    [1078, 858], [1098, 834], [1124, 832], [1148, 812], [1168, 822],
    [1188, 814], [1212, 830], [1240, 852], [1236, 872], [1212, 890],
    [1188, 900], [1166, 908], [1140, 900], [1110, 890], [1084, 874],
  ];
  const coralTheater = [
    // Deep, dark abyssal waters of Coral Bay & Ortnal's Cut (clean perimeter-ordered polygons!)
    K.water(1008, HORIZON, 344, 188, { tint: "#5b7d8e", swell: 2.2, waves: 5, seed: 37 }),
    shape([[1028, 822], [1156, 820], [1282, 822], [1262, 912], [1044, 912]], "water", "#426172"),
    // Unified dark seabed strip beneath Ortnal's Cut matching the left/center dark base strata!
    shape([[1040, 910], [1156, 908], [1266, 910], [1266, 946], [1040, 946]], "foundation", "#474d54"),
    // Sheer dark sea-cliffs framing the harbour fjord
    shape(coralSeaCliff, "foundation", "#4a4d54", "diagonal"),
    shape(coralFarCliff, "foundation", "#52555c", "diagonal"),
    // Cliff-buried Black Coral Keep + parapet under Moon's Spawn's dripping apex
    K.wall(862, 674, 128, 84, { stuff: "brick", tint: "#7a797e" }),
    K.battlement(858, 674, 136, { h: 6, n: 12, tint: "#6f6e74" }),
    B.tower(870, 758, { w: 22, h: 92, top: "ruin", tint: "#6c6c72", windows: 2, lit: false }),
    times(3, (i) => shape(K.opening(894 + i * 28, 706, 18, 34, "pointed"), "interior", "#44424c")),
    // Rooftop parapet: Paran & Quick Ben behind low wall, crushed Matron & crouching Jaghut Seer
    F.person(908, 674, { scale: 1.15, pose: "crouch", dress: "cloak", plain: true }),
    F.person(928, 674, { scale: 1.12, pose: "crouch", dress: "robe", plain: true }),
    F.person(968, 674, { scale: 1.18, pose: "kneel", dress: "robe", tint: "#88a4b2" }),
    shape([[936, 674], [944, 661], [960, 663], [964, 674], [950, 675]], "metal", "#5a5248"),
    // Engraved rising-water surge crests & hydraulic spray where Moon's Spawn erupted in Coral Bay!
    shape([
      [1018, 760], [1038, 751], [1052, 756], [1074, 745], [1092, 753],
      [1120, 741], [1142, 749], [1166, 740], [1192, 751], [1222, 745],
      [1246, 754], [1260, 760], [1220, 763], [1140, 764], [1052, 763],
    ], "glass", "#cfe2e8"),
    line(smooth([[1022, 758], [1054, 750], [1090, 756], [1132, 744], [1174, 752], [1216, 747], [1256, 758]], 10), 0.9, "canal"),
    line(smooth([[1066, 752], [1114, 744], [1156, 746], [1198, 752]], 10), 0.65, "canal"),
    line([[1122, 744], [1118, 734]], 0.55, "canal"),
    line([[1162, 742], [1166, 732]], 0.55, "canal"),
    // Cat-men's woven hanging anchor netting & driftwood huts bow-lifted upward, cleanly terminating west of SEA LEVEL!
    line(smooth([[1012, 738], [1074, 720], [1142, 716], [1208, 724], [1268, 740]], 12), 1.3, "cable"),
    line(smooth([[1014, 750], [1078, 734], [1144, 730], [1208, 738], [1266, 750]], 12), 1.0, "cable"),
    times(10, (i) => line([[1026 + i * 24, 722 + Math.abs(i - 4.5) * 2.5], [1026 + i * 24, 754]], 0.65, "cable", 1.5)),
    shape([[1094, 724], [1104, 715], [1114, 724], [1112, 732], [1096, 732]], "roof", "#7d6044"),
    shape([[1152, 722], [1162, 713], [1172, 722], [1170, 730], [1154, 730]], "roof", "#7d6044"),
    shape([[1210, 728], [1220, 719], [1230, 728], [1228, 736], [1212, 736]], "roof", "#7d6044"),
    // Mooring rings driven into the cliff piers (clear of the SEA LEVEL axis label!)
    shape(ring(1018, 746, 3.2, 3.2, 8), "metal", "#8a7a60"),
    shape(ring(1268, 746, 3.2, 3.2, 8), "metal", "#8a7a60"),
    // Ghosted submerged Moon's Spawn mountain silhouette + internal chamber echo + dashed eruption & eastward burial drift paths!
    shape(submergedGhost, "scaffold"),
    line([...submergedGhost, submergedGhost[0]], 1.0, "guide"),
    line([[1104, 860], [1216, 860]], 0.65, "guide", 1.5),
    line([[1124, 878], [1198, 878]], 0.65, "guide", 1.5),
    line(smooth([[1158, 814], [1132, 766], [1086, 682], [1012, 578]], 14), 1.2, "guide"),
    line(smooth([[1076, 476], [1174, 534], [1258, 616], [1296, 696]], 14), 1.1, "guide"),
  ];

  return group(paleGround, darujhistan, coralTheater);
}

// ============================================================================
// 6. PLACES, PASSAGES, AND PRIMARY-TEXT-CITED BOOKS (ZERO BOILERPLATE!)
// ============================================================================
const SPOTS = {
  "Great Ravens’ Rookeries":   [692, 132],
  "High Portal & Ledge":       [356, 272],
  "Throne Hall":               [688, 254],
  "High Priestess’s Sanctuary":[394, 392],
  "Warlocks’ Library":         [529, 392],
  "Night-Hunters’ Gallery":    [718, 392],
  "Silanah’s Cavern":          [954, 316],
  "Siege-Riven Flank":         [288, 384],
  "K’Chain Nah’ruk Core":      [652, 508],
  "Flooded Abyssal Vaults":    [716, 594],
  "Three Siege Hills":         [204, 718],
  "Pale’s Walls & Tunnels":    [414, 812],
  "Baruk’s Estate":            [624, 734],
  "Darujhistan Belfry":        [734, 710],
  "High Air over Genabackis":  [1168, 206],
  "Black Coral Keep":          [926, 706],
  "Coral Bay Harbour":         [1162, 744],
  "Ortnal’s Cut Abyss":        [1166, 868],
};

const SETTLEMENTS = {
  "Great Ravens’ Rookeries":   { at: SPOTS["Great Ravens’ Rookeries"],    offset: [0, -64],  major: true },
  "High Portal & Ledge":       { at: SPOTS["High Portal & Ledge"],        offset: [-36, -74], major: true },
  "Throne Hall":               { at: SPOTS["Throne Hall"],                offset: [0, -56],  major: true },
  "High Priestess’s Sanctuary":{ at: SPOTS["High Priestess’s Sanctuary"], offset: [0, -40] },
  "Warlocks’ Library":         { at: SPOTS["Warlocks’ Library"],          offset: [0, -42] },
  "Night-Hunters’ Gallery":    { at: SPOTS["Night-Hunters’ Gallery"],     offset: [0, -44],  major: true },
  "Silanah’s Cavern":          { at: SPOTS["Silanah’s Cavern"],           offset: [14, -30], major: true },
  "Siege-Riven Flank":         { at: SPOTS["Siege-Riven Flank"],          offset: [-54, -12] },
  "K’Chain Nah’ruk Core":      { at: SPOTS["K’Chain Nah’ruk Core"],       offset: [0, -44],  major: true },
  "Flooded Abyssal Vaults":    { at: SPOTS["Flooded Abyssal Vaults"],     offset: [-18, 44] },
  "Three Siege Hills":         { at: SPOTS["Three Siege Hills"],          offset: [-26, -42], major: true },
  "Pale’s Walls & Tunnels":    { at: SPOTS["Pale’s Walls & Tunnels"],     offset: [0, 72] },
  "Baruk’s Estate":            { at: SPOTS["Baruk’s Estate"],             offset: [-18, -32] },
  "Darujhistan Belfry":        { at: SPOTS["Darujhistan Belfry"],         offset: [-54, -32], major: true },
  "High Air over Genabackis":  { at: SPOTS["High Air over Genabackis"],   offset: [10, -56] },
  "Black Coral Keep":          { at: SPOTS["Black Coral Keep"],           offset: [0, -64],  major: true },
  "Coral Bay Harbour":         { at: [1144, 744],                         offset: [0, -34] },
  "Ortnal’s Cut Abyss":        { at: SPOTS["Ortnal’s Cut Abyss"],         offset: [0, -56],  major: true },
};

const TITLES = {
  "UPPER CRAGS · 30,000 GREAT RAVENS":     { at: [692, 34],  size: 11.5, kind: "tier" },
  "SIEGE OF PALE · 1163 BS":               { at: [226, 928], size: 11.5, kind: "region" },
  "DARUJHISTAN · LAKE AZUR":               { at: [684, 928], size: 11.5, kind: "region" },
  "CORAL BAY & ORTNAL’S CUT · 1164 BS":    { at: [1154, 928], size: 11.5, kind: "region" },
  "Throne of Sorrow & Bridgeburners’ tomb":{ at: [662, 322], size: 10.2, kind: "chamber" },
  "Alien Short-Tail sorcery core":         { at: [652, 558], size: 9.2,  kind: "chamber" },
};

const DETAILS = {
  "Crone, matriarch of Great Ravens":  { at: [692, 152], minZoom: 1.6, offset: [0, -14] },
  "Rake & Dragnipur on the ledge":     { at: [316, 282], minZoom: 1.6, offset: [-20, -14] },
  "Tilted Throne of Sorrow":           { at: [824, 272], minZoom: 1.6, offset: [0, -24] },
  "Whiskeyjack’s dais sarcophagus":    { at: [764, 272], minZoom: 1.6, offset: [0, -26] },
  "Hedge, Trotts & Twist (warded)":    { at: [628, 286], minZoom: 1.7, offset: [0, -24] },
  "Quick Ben’s pebble & Paran":        { at: [542, 294], minZoom: 1.7, offset: [0, -22] },
  "Jekaral tended by High Priestess":  { at: [398, 402], minZoom: 1.7, offset: [0, -18] },
  "Three elderly bookish warlocks":    { at: [514, 412], minZoom: 1.7, offset: [0, -18] },
  "Serrat, Korlat, Orfantal & Horult": { at: [714, 414], minZoom: 1.7, offset: [0, -16] },
  "Silanah Redwings (Eleint)":         { at: [984, 378], minZoom: 1.6, offset: [0, -22] },
  "Endest Silann holds back the sea":  { at: [636, 578], minZoom: 1.6, offset: [-14, -14] },
  "Tayschrenn’s High Telas flame":     { at: [244, 496], minZoom: 1.6, offset: [-26, 0] },
  "Calot’s shield over Tattersail":    { at: [110, 686], minZoom: 1.7, offset: [0, -16] },
  "Nightchill, Bellurdan & A’Karonys": { at: [206, 686], minZoom: 1.7, offset: [0, -16] },
  "Bridgeburners’ collapsed saps":     { at: [404, 832], minZoom: 1.6, offset: [0, 18] },
  "Darujhistan gas caverns":           { at: [714, 852], minZoom: 1.7, offset: [0, 14] },
  "Rake veering above Darujhistan":    { at: [548, 650], minZoom: 1.6, offset: [0, -18] },
  "Pannion Seer & crushed Matron":     { at: [950, 668], minZoom: 1.7, offset: [12, -16] },
  "Cat-men’s lifted anchor nets":      { at: [1162, 722], minZoom: 1.6, offset: [0, -14] },
  "Submerged sky keep silhouette":     { at: [1166, 862], minZoom: 1.6, offset: [0, 26] },
};

const REGIONS = {
  "Rookeries & High Portal":       [240, 28, 720, 290],
  "Throne Hall & Funeral Sanctum": [440, 168, 444, 178],
  "Inner City & Silanah’s Cavern": [324, 208, 774, 250],
  "Nah’ruk Core & Flooded Keel":   [432, 434, 520, 214],
  "Siege of Pale & Tunnels":       [16, 448, 486, 488],
  "Darujhistan & Belfry":          [484, 616, 366, 322],
  "Black Coral & Ortnal’s Cut":    [836, 540, 534, 404],
};

// Every leg used by any route gets an explicit architectural/flight passage
const PASSAGES = [
  // Interior shafts, doorways & halls
  { from: "Great Ravens’ Rookeries",    to: "High Portal & Ledge",       via: [[528, 182], [412, 218]], mode: "air" },
  { from: "Throne Hall",                to: "High Portal & Ledge",       via: [[448, 272]], mode: "land" },
  { from: "High Portal & Ledge",        to: "Siege-Riven Flank",         via: [[312, 324]], mode: "air" },
  { from: "Throne Hall",                to: "Warlocks’ Library",         via: [[514, 312], [514, 342]], mode: "land" },
  { from: "Throne Hall",                to: "Night-Hunters’ Gallery",    via: [[714, 312], [714, 342]], mode: "land" },
  { from: "High Priestess’s Sanctuary", to: "Warlocks’ Library",         via: [[460, 394]], mode: "land" },
  { from: "Warlocks’ Library",          to: "Night-Hunters’ Gallery",    via: [[578, 394]], mode: "land" },
  { from: "Night-Hunters’ Gallery",     to: "Silanah’s Cavern",          via: [[854, 394], [902, 372]], mode: "land" },
  { from: "High Priestess’s Sanctuary", to: "K’Chain Nah’ruk Core",      via: [[482, 434], [552, 474]], mode: "land" },
  { from: "K’Chain Nah’ruk Core",       to: "Throne Hall",               via: [[652, 434], [652, 320]], mode: "land" },
  { from: "K’Chain Nah’ruk Core",       to: "Flooded Abyssal Vaults",    via: [[652, 548], [682, 574]], mode: "land" },
  { from: "Flooded Abyssal Vaults",     to: "High Portal & Ledge",       via: [[454, 496], [372, 374]], mode: "portal" },
  { from: "Flooded Abyssal Vaults",     to: "High Priestess’s Sanctuary",via: [[528, 522], [434, 442]], mode: "land" },
  { from: "Three Siege Hills",          to: "Darujhistan Belfry",        via: [[462, 742], [628, 728]], mode: "land" },
  // Aerial flight corridors & warren portals
  { from: "Great Ravens’ Rookeries",    to: "High Air over Genabackis",  via: [[946, 108], [1072, 148]], mode: "air" },
  { from: "Silanah’s Cavern",           to: "High Air over Genabackis",  via: [[1084, 302], [1132, 248]], mode: "air" },
  { from: "High Air over Genabackis",   to: "Baruk’s Estate",            via: [[1094, 466], [856, 616], [682, 696]], mode: "air" },
  { from: "High Air over Genabackis",   to: "Darujhistan Belfry",        via: [[1086, 448], [866, 602], [776, 668]], mode: "air" },
  { from: "High Air over Genabackis",   to: "Coral Bay Harbour",         via: [[1216, 454], [1202, 634]], mode: "air" },
  { from: "High Air over Genabackis",   to: "Ortnal’s Cut Abyss",        via: [[1258, 504], [1254, 744]], mode: "air" },
  { from: "Siege-Riven Flank",          to: "Baruk’s Estate",            via: [[396, 562], [524, 672]], mode: "portal" },
  { from: "Siege-Riven Flank",          to: "Three Siege Hills",         via: [[240, 496], [230, 622]], mode: "air" },
  { from: "High Portal & Ledge",        to: "Pale’s Walls & Tunnels",    via: [[336, 476], [386, 648]], mode: "air" },
  { from: "High Portal & Ledge",        to: "Baruk’s Estate",            via: [[428, 472], [544, 642]], mode: "air" },
  { from: "Night-Hunters’ Gallery",     to: "Baruk’s Estate",            via: [[642, 548], [628, 668]], mode: "portal" },
  { from: "Night-Hunters’ Gallery",     to: "Black Coral Keep",          via: [[828, 524], [888, 636]], mode: "portal" },
  { from: "Silanah’s Cavern",           to: "Darujhistan Belfry",        via: [[946, 488], [834, 632]], mode: "air" },
  { from: "Silanah’s Cavern",           to: "Coral Bay Harbour",         via: [[1096, 454], [1142, 628]], mode: "air" },
  { from: "Darujhistan Belfry",         to: "High Priestess’s Sanctuary",via: [[568, 594], [434, 486]], mode: "portal" },
  { from: "Darujhistan Belfry",         to: "Baruk’s Estate",            via: [[682, 722]], mode: "land" },
  { from: "Three Siege Hills",          to: "Pale’s Walls & Tunnels",    via: [[326, 756], [364, 796]], mode: "land" },
  { from: "Black Coral Keep",           to: "Coral Bay Harbour",         via: [[1036, 728]], mode: "air" },
  { from: "Black Coral Keep",           to: "Throne Hall",               via: [[848, 504], [776, 346]], mode: "portal" },
  { from: "Black Coral Keep",           to: "Flooded Abyssal Vaults",    via: [[834, 652]], mode: "air" },
  { from: "Black Coral Keep",           to: "Great Ravens’ Rookeries",   via: [[1056, 466], [976, 178]], mode: "air" },
  { from: "Black Coral Keep",           to: "Warlocks’ Library",         via: [[732, 566], [568, 466]], mode: "portal" },
  { from: "Coral Bay Harbour",          to: "Night-Hunters’ Gallery",    via: [[968, 564], [826, 454]], mode: "portal" },
  { from: "Coral Bay Harbour",          to: "Flooded Abyssal Vaults",    via: [[1012, 664], [858, 624]], mode: "sea" },
  { from: "Ortnal’s Cut Abyss",         to: "Flooded Abyssal Vaults",    via: [[1034, 796], [856, 668]], mode: "sea" },
  { from: "Ortnal’s Cut Abyss",         to: "Throne Hall",               via: [[1132, 636], [912, 314]], mode: "air" },
  { from: "High Portal & Ledge",        to: "Black Coral Keep",          via: [[642, 452], [856, 628]], mode: "portal" },
];

const v = (id, placeName, label, locator, note, refs) => ({
  id, place: placeName, label, locator, note, refs,
});

const BOOKS = [
  {
    title: "Gardens of the Moon",
    series: "Malazan Book of the Fallen",
    sources: GOTM_SOURCES,
    limits: "Traces Moon’s Spawn from the Siege of Pale to Darujhistan’s Fête in 1163 BS. Room proportions and vertical alignments inside the floating basalt mountain are schematic.",
    routes: [
      {
        name: "Anomander Rake · Siege to Darujhistan",
        major: true,
        time: "1163 BS · Pale & Darujhistan",
        refs: [0, 1, 2, 6, 9, 10],
        stops: ["Throne Hall", "High Portal & Ledge", "Siege-Riven Flank", "Baruk’s Estate", "Darujhistan Belfry", "High Air over Genabackis"],
        note: "Rake answers Tayschrenn’s assault alone from the high portal, retreats south to save his city, seals a pact with Baruk, and veers into dragon form above Darujhistan.",
        visits: [
          v("rake-gotm/throne", "Throne Hall", "Moon’s Spawn halts above Pale", "Ch. 2", "After three years of steady rotation above Pale, Moon’s Spawn halts as Rake rises from the Throne of Sorrow to meet the coming strike.", [0]),
          v("rake-gotm/ledge", "High Portal & Ledge", "Rake steps onto the high ledge", "Ch. 2", "Silver mane blowing, Rake emerges from a shadowed recess near the crest to answer seven imperial mages arrayed across three hilltops single-handed.", [0]),
          v("rake-gotm/flank", "Siege-Riven Flank", "Retreat across the Tahlyn peaks", "Ch. 2–3", "With most Tiste Andii soldiers north under Brood, Rake pulls the burning, listing mountain south to preserve his people.", [0, 1]),
          v("rake-gotm/baruk", "Baruk’s Estate", "Pact with the High Alchemist", "Ch. 6 & 17", "Walking through snuffed light, Rake allies with Baruk to keep Darujhistan intact and beyond Empress Laseen’s grasp.", [2, 6]),
          v("rake-gotm/belfry", "Darujhistan Belfry", "Silanah dismissed on the belfry", "Ch. 23", "Standing on pitted bronze tiles beneath Moon’s Spawn’s low underside, Rake sends Silanah home to meet the Galayn Lord alone.", [9]),
          v("rake-gotm/dragon", "High Air over Genabackis", "Silver-maned black dragon climbs", "Ch. 23–24", "Veering into an immense black dragon dwarfing Silanah, Rake plummets on the demon before withdrawing Moon’s Spawn westward.", [9, 10]),
        ],
      },
      {
        name: "Crone · Messenger of the rookeries",
        major: true,
        time: "1163 BS · Pale, Rhivi Plain & Darujhistan",
        refs: [0, 2, 3, 4, 8, 9],
        stops: ["Great Ravens’ Rookeries", "High Air over Genabackis", "Baruk’s Estate", "High Portal & Ledge", "Great Ravens’ Rookeries"],
        note: "Matriarch of thirty thousand Great Ravens, Crone launches from the pocked basalt crags, parleys with Baruk and Brood, survives Hairlock’s Chaos ambush, and heralds Moon’s Spawn’s descent.",
        visits: [
          v("crone-gotm/roost", "Great Ravens’ Rookeries", "Updrafts past pocked basalt caves", "Ch. 2 & 6", "Brushing scarred black rock past calling kin, Crone climbs high updrafts above smoldering crags on Rake’s night errand.", [0, 2]),
          v("crone-gotm/plain", "High Air over Genabackis", "Chaos ambush on the Rhivi Plain", "Ch. 10", "Returning south from Caladan Brood’s camp, Crone rescues Hurtle’s scouts and barely escapes Hairlock’s Chaos fire.", [3]),
          v("crone-gotm/baruk", "Baruk’s Estate", "Shattered glass and hound guise", "Ch. 6 & 12", "Crashing through Baruk’s wards, Crone mocks Turban Orr in the guise of a hound and warns of converging powers.", [2, 4]),
          v("crone-gotm/report", "High Portal & Ledge", "Report on the Gadrobi threat", "Ch. 12", "Crone carries news of the soul-shifted puppet and the buried Jaghut Tyrant back to her lord’s high chamber.", [4]),
          v("crone-gotm/return", "Great Ravens’ Rookeries", "Triumphant cry over Darujhistan", "Ch. 22–23", "After witnessing Raest vanish before Silanah, Crone shrieks in glee as Moon’s Spawn sails low over the Fête.", [8, 9]),
        ],
      },
      {
        name: "Silanah & the black dragons",
        major: true,
        time: "1163 BS · Gadrobi Hills & Darujhistan",
        refs: [4, 6, 7, 8, 9, 10],
        stops: ["Silanah’s Cavern", "High Air over Genabackis", "Darujhistan Belfry", "Silanah’s Cavern", "Night-Hunters’ Gallery"],
        note: "Red-winged Eleint Silanah and four black Tiste Andii Soletaken dragons launch from Moon’s Spawn’s caverns to batter the Jaghut Tyrant Raest before returning home.",
        visits: [
          v("silanah-gotm/aerie", "Silanah’s Cavern", "Dweller in the Moon’s caverns", "Ch. 12 & 17", "Old chronicles name Moon’s Spawn the Fang of Darkness, home to crimson Eleint Silanah and five black dragons.", [4, 6]),
          v("silanah-gotm/raest", "High Air over Genabackis", "Five dragons strike Raest", "Ch. 20 & 22", "Silanah leads four silver-barbed black dragons over the Gadrobi Hills, scorching Raest with fire while taking grievous burns.", [7, 8]),
          v("silanah-gotm/belfry", "Darujhistan Belfry", "Keening farewell at the belfry", "Ch. 23", "Banking between Darujhistan’s towers to aid Rake against the Galayn Lord, Silanah hears her friend bid her go home.", [9]),
          v("silanah-gotm/return", "Silanah’s Cavern", "Return to the eastern aerie", "Ch. 23–24", "Loosing a thin wail, crimson Silanah climbs westward back into Moon’s Spawn’s shadowed caverns as Rake faces the demon.", [9, 10]),
          v("silanah-gotm/gallery", "Night-Hunters’ Gallery", "Korlat halts vengeance at dawn", "Ch. 24", "With Raest bound in the newborn Azath house, Korlat and Orfantal withdraw their kin back to Moon’s Spawn’s halls.", [10]),
        ],
      },
      {
        name: "Serrat & the night-hunters",
        time: "1163 BS · Darujhistan rooftops",
        refs: [2, 5, 6, 7, 10],
        stops: ["Night-Hunters’ Gallery", "Baruk’s Estate", "Darujhistan Belfry", "High Priestess’s Sanctuary", "Warlocks’ Library", "Night-Hunters’ Gallery"],
        note: "Serrat leads Rake’s assassin-mages against Darujhistan’s Guild and the Coin Bearer, returning wounded hunters to the High Priestess before Korlat succeeds her.",
        visits: [
          v("serrat-gotm/gallery", "Night-Hunters’ Gallery", "Cadre mustered for Darujhistan", "Ch. 13 & 17", "Rake’s deadliest lieutenant Serrat briefs Korlat, Orfantal, and Horult to dismantle Vorcan’s Assassins’ Guild across the city.", [5, 6]),
          v("serrat-gotm/rooftops", "Baruk’s Estate", "Rooftop clash with Kalam", "Ch. 13", "Serrat’s twelve hunters lose Dashtal to paralt poison and Jekaral to Kalam before Rake destroys Tayschrenn’s Korvalah demon.", [5]),
          v("serrat-gotm/tower", "Darujhistan Belfry", "Crimson Guard warning on stairs", "Ch. 20", "Hunting Crokus and Apsalar on a tower stair, Serrat freezes as Crimson Guard blades warn Rake off the Coin Bearer.", [7]),
          v("serrat-gotm/healer", "High Priestess’s Sanctuary", "High Priestess mends Jekaral", "Ch. 13", "Obeying Rake’s command, Serrat brings broken-necked Jekaral back inside Moon’s Spawn for the High Priestess’s care.", [5]),
          v("serrat-gotm/mourn", "Warlocks’ Library", "Three nights mourning Dashtal", "Ch. 6 & 13", "Granted three days’ respite beside the quiet warlocks’ vaults, the surviving night-hunters mourn their poisoned kin.", [2, 5]),
          v("serrat-gotm/korlat", "Night-Hunters’ Gallery", "Korlat assumes blood-kin command", "Ch. 24", "After Serrat falls in Darujhistan, her blood-kin Korlat ends the hunt outside Finnest House and leads the hunters home.", [10]),
        ],
      },
      {
        name: "Tayschrenn & Pale’s mage assault",
        major: true,
        time: "1163 BS · Day of the Enfilade",
        refs: [0, 1],
        stops: ["Three Siege Hills", "Siege-Riven Flank", "High Portal & Ledge", "Pale’s Walls & Tunnels", "Three Siege Hills"],
        note: "High Mage Tayschrenn arrays seven imperial mages—four High Mages and the 2nd Cadre—across three hilltops to shatter Moon’s Spawn, unleashing golden fire while rival High Mages die on the plain.",
        visits: [
          v("tayschrenn-gotm/hills", "Three Siege Hills", "Three hilltops arrayed at dawn", "Ch. 2", "Tayschrenn takes the closest hill beneath Moon’s Spawn’s shadow while Nightchill, Bellurdan, A’Karonys, and the 2nd Cadre deploy.", [0]),
          v("tayschrenn-gotm/flank", "Siege-Riven Flank", "Golden fire shears black cliffs", "Ch. 2", "Tayschrenn’s rolling wave of golden flame and A’Karonys’s staff blaze tear fiery basalt cliffs off Moon’s Spawn’s side.", [0]),
          v("tayschrenn-gotm/duel", "High Portal & Ledge", "Elder sorcery rains from above", "Ch. 2", "Rake’s Kurald Galain barrage answers from the high portal while Tayschrenn shunts waves across Onearm’s Host on the plain.", [0]),
          v("tayschrenn-gotm/pale", "Pale’s Walls & Tunnels", "Basalt rain buries Pale’s saps", "Ch. 2–3", "Flaming rock chunks smash Pale’s tiled roofs and collapse the Bridgeburners’ undermining tunnels beneath the ancient curtain wall.", [0, 1]),
          v("tayschrenn-gotm/after", "Three Siege Hills", "Four mages dead on the plain", "Ch. 2–3", "Calot, Nightchill, and A’Karonys perish, Hairlock is bisected, and marines carry exhausted Tayschrenn from the blackened crest.", [0, 1]),
        ],
      },
      {
        name: "Quick Ben & Kalam · Pale to the Fête",
        time: "1163 BS · Pale tunnels to Lake Azur",
        refs: [0, 1, 5, 8, 9, 10],
        stops: ["Pale’s Walls & Tunnels", "Three Siege Hills", "Darujhistan Belfry", "Baruk’s Estate", "High Air over Genabackis"],
        note: "Surviving the tunnel collapse at Pale, Quick Ben soul-shifts Hairlock beneath Moon’s Spawn, fights Tiste Andii hunters in Darujhistan, and watches the fortress drift south.",
        visits: [
          v("qb-gotm/tunnels", "Pale’s Walls & Tunnels", "Survivors of the tunnel collapse", "Ch. 2–3", "Dug out from Pale’s shattered sapping tunnels, Whiskeyjack’s Ninth Squad emerges as one of few Bridgeburner remnants.", [0, 1]),
          v("qb-gotm/hairlock", "Three Siege Hills", "Hairlock bound to a puppet", "Ch. 2", "Amid ash and falling basalt below Moon’s Spawn, Quick Ben transfers bisected Hairlock’s mind into a wooden puppet.", [0]),
          v("qb-gotm/roofs", "Darujhistan Belfry", "Alley and rooftop skirmishes", "Ch. 13 & 23", "Kalam batters two Tiste Andii hunters in Darujhistan before Moon’s Spawn settles so low it hides the stars.", [5, 9]),
          v("qb-gotm/fete", "Baruk’s Estate", "Fête night beneath black stone", "Ch. 22–23", "While Moon’s Spawn looms like a god’s heel overhead, Kalam catches Fiddler and Hedge and Quick Ben intercepts Raest.", [8, 9]),
          v("qb-gotm/epilogue", "High Air over Genabackis", "Gold light on scarred basalt", "Epilogue", "From Lake Azur’s shore, Quick Ben, Mallet, and Whiskeyjack watch ravaged Moon’s Spawn drift southward across the horizon.", [10]),
        ],
      },
      {
        name: "Tiste Andii elders & inner city",
        time: "1163 BS · Inside the floating city",
        refs: [0, 1, 2, 5, 6],
        stops: ["Warlocks’ Library", "High Priestess’s Sanctuary", "K’Chain Nah’ruk Core", "Throne Hall", "High Portal & Ledge"],
        note: "While their legions fight in Brood’s northern campaign, children, priests, and three elderly bookish warlocks keep vigil inside Moon’s Spawn’s ancient hollowed rock.",
        visits: [
          v("elders-gotm/library", "Warlocks’ Library", "Three elderly bookish warlocks", "Ch. 6", "Rake admits to Baruk that only children, priests, and three bookish warlocks remained inside the city during Pale’s siege.", [2]),
          v("elders-gotm/shrine", "High Priestess’s Sanctuary", "Sanctuary beneath Kurald Galain", "Ch. 6 & 13", "Sheltered behind Elder wards, the High Priestess tends wounded night-hunters returning from Darujhistan’s dark streets.", [2, 5]),
          v("elders-gotm/core", "K’Chain Nah’ruk Core", "Ancient chambers beneath the city", "Ch. 6 & 17", "Dwelling inside the mountain’s older vaults, the Tiste Andii endure millennia of quiet stoicism far from lost Kharkanas.", [2, 6]),
          v("elders-gotm/throne", "Throne Hall", "Duty over empty despair", "Ch. 17", "Rake reflects that raising Moon’s Spawn into safety would preserve only history and despair unless bound to a living cause.", [6]),
          v("elders-gotm/drift", "High Portal & Ledge", "Listing fortress leaves Pale", "Ch. 2–3", "Trailing smoke from a dozen fires, the battered city-mountain wheels past Pale toward Lake Azur and Darujhistan.", [0, 1]),
        ],
      },
    ],
  },
  {
    title: "Memories of Ice",
    series: "Malazan Book of the Fallen",
    sources: MOI_SOURCES,
    limits: "Follows Moon’s Spawn’s covert dive beneath Coral Bay, its shattering eruption against Black Coral’s keep, the Tiste Andii evacuation, and Paran and Quick Ben’s farewell inside the Bridgeburners’ sarcophagus chamber in 1164 BS.",
    routes: [
      {
        name: "Moon’s Spawn · Coral Bay dive & breaking",
        major: true,
        time: "1164 BS · Ortnal’s Cut to the eastern sea",
        refs: [0, 1, 2, 3, 6, 7],
        stops: ["High Air over Genabackis", "Ortnal’s Cut Abyss", "Flooded Abyssal Vaults", "Coral Bay Harbour", "Black Coral Keep", "Throne Hall", "Ortnal’s Cut Abyss"],
        note: "Hidden beneath Coral Bay’s ice-choked waters, Moon’s Spawn erupts through the harbour netting, smashes Black Coral’s keep to crush the Matron, and drifts seaward as a dying tomb.",
        visits: [
          v("ms-moi/vanish", "High Air over Genabackis", "Floating mountain vanishes south", "Ch. 3 & 15", "Departing northern Genabackis, Moon’s Spawn slips unseen past Pannion scouts and vanishes from every sky and warren.", [0, 1]),
          v("ms-moi/dive", "Ortnal’s Cut Abyss", "Hidden beneath Coral Bay’s trench", "Ch. 25", "Rake sinks the entire mountain into the abyssal depths of Ortnal’s Cut, unseen by the Seer’s circling condors.", [6]),
          v("ms-moi/flood", "Flooded Abyssal Vaults", "Crushing pressure splits the keel", "Ch. 25", "Months under deep ocean pressure open massive fractures that flood the lowest vaults with crippling weights of seawater.", [6, 7]),
          v("ms-moi/erupt", "Coral Bay Harbour", "Eruption lifts the cat-men’s nets", "Ch. 25", "Boiling seas flee aside as the scarred black mountain surges upward, hoisting Coral’s hanging harbour netting into mist.", [2, 6]),
          v("ms-moi/impact", "Black Coral Keep", "Basalt apex crushes the Matron", "Ch. 25", "Leaning and raining waterfalls, Moon’s Spawn ploughs across the parapet roof, pinning the Matron and dropping stone on K’ell Hunters.", [6]),
          v("ms-moi/tomb", "Throne Hall", "A worthy floating sarcophagus", "Ch. 25", "Weeping salt rain over Korlat’s grief, the dying mountain receives Whiskeyjack and the fallen Bridgeburners in its Throne Hall.", [7]),
          v("ms-moi/sink", "Ortnal’s Cut Abyss", "Eastward drift beneath the waves", "Ch. 25", "Listing drunkenly out over the eastern ocean, Moon’s Spawn loses its last power as water waits to claim its broken chambers.", [7]),
        ],
      },
      {
        name: "Anomander Rake · Unveiling & funeral rite",
        major: true,
        time: "1164 BS · Coral Bay & Black Coral",
        refs: [3, 6, 7, 8],
        stops: ["K’Chain Nah’ruk Core", "Flooded Abyssal Vaults", "High Portal & Ledge", "Black Coral Keep", "Throne Hall", "Night-Hunters’ Gallery"],
        note: "Rake draws on the sky keep’s last reserves to raise it from the deep, confronts Lady Envy, seals Whiskeyjack’s sarcophagus by hand, and settles his people in Black Coral.",
        visits: [
          v("rake-moi/core", "K’Chain Nah’ruk Core", "Sky keep’s final power roused", "Ch. 22 & 25", "Summoning the battered K’Chain Nah’ruk fortress’s last failing lift, Rake prepares to break surface beneath the Seer’s keep.", [3, 6]),
          v("rake-moi/unveil", "Flooded Abyssal Vaults", "All Tiste Andii unveil Darkness", "Ch. 25", "With the deepest halls flooding, Rake unites every Tiste Andii in a full ritual unveiling of Kurald Galain.", [6]),
          v("rake-moi/ledge", "High Portal & Ledge", "Lone silhouette on the high ledge", "Ch. 25", "As Moon’s Spawn spins two-thirds clear of the bay, watchers glimpse Rake standing alone upon the high streaming ledge.", [6]),
          v("rake-moi/envy", "Black Coral Keep", "Envy warned and Seguleh banished", "Ch. 25", "Stepping through the gloom inside the keep, Rake receives Envy’s warning about Draconus and banishes the masked Seguleh.", [7]),
          v("rake-moi/wards", "Throne Hall", "Throne pushed aside for the fallen", "Ch. 25", "Working alone, Rake shoves his high throne off center, sets three dais sarcophagi, and weaves dark Kurald Galain wards.", [8]),
          v("rake-moi/settle", "Night-Hunters’ Gallery", "Possessions left for Black Coral", "Ch. 25", "Abandoning Moon’s Spawn and every possession inside its halls, Rake claims the night-shrouded city of Black Coral below.", [7, 8]),
        ],
      },
      {
        name: "Ganoes Paran & Quick Ben · The sarcophagus visit",
        major: true,
        time: "1164 BS · Dawn after Black Coral",
        refs: [4, 5, 6, 8],
        stops: ["Black Coral Keep", "Coral Bay Harbour", "Night-Hunters’ Gallery", "Throne Hall", "Warlocks’ Library", "Black Coral Keep"],
        note: "After watching Moon’s Spawn rise from Coral Bay, Paran draws its card in dirt so he and Quick Ben can step inside the Throne Hall and bless the fallen Bridgeburners.",
        visits: [
          v("paran-moi/roof", "Black Coral Keep", "Veiled behind the keep parapet", "Ch. 24–25", "Hiding under Quick Ben’s veil from circling condors, Paran hears harbour ice exploding as the Seguleh fight K’ell Hunters.", [5, 6]),
          v("paran-moi/bay", "Coral Bay Harbour", "Witnessing the rising mountain", "Ch. 25", "Edging along the harbourside wall, Paran and Quick Ben watch Moon’s Spawn tear upward from glass-smooth water.", [6]),
          v("paran-moi/card", "Night-Hunters’ Gallery", "Stepping through a drawn card", "Ch. 25", "Having missed the ridge ceremony, Paran sketches Moon’s Spawn as a Deck card in dirt and pulls Quick Ben into pitch dark.", [4, 8]),
          v("paran-moi/sanctum", "Throne Hall", "Quick Ben’s pebble & Paran’s blessing", "Ch. 25", "Passing thirty-odd upright coffins—Hedge, Trotts, Detoran, and Twist—Quick Ben lays a pebble before Whiskeyjack’s dais.", [8]),
          v("paran-moi/hallway", "Warlocks’ Library", "Abandoned city beyond the arch", "Ch. 25", "Peering down the silent hallway outside the arched threshold, Quick Ben notes the Tiste Andii left everything behind.", [8]),
          v("paran-moi/glow", "Black Coral Keep", "A new radiance answers the blessing", "Ch. 25", "Stepping back through Paran’s portal after blessing the dead, they leave a faint new glow dancing with Rake’s dark web.", [8]),
        ],
      },
      {
        name: "Korlat & Orfantal · Dragons over Coral",
        major: true,
        time: "1164 BS · Battle of Black Coral",
        refs: [5, 6, 7],
        stops: ["High Air over Genabackis", "Silanah’s Cavern", "Coral Bay Harbour", "Black Coral Keep", "Flooded Abyssal Vaults"],
        note: "After Kallor murders Whiskeyjack, Korlat veers to aid Orfantal against demonic condors, joins crimson Silanah over Coral Bay, and weeps beneath Moon’s Spawn’s salt rain.",
        visits: [
          v("korlat-moi/sky", "High Air over Genabackis", "Veering to save her brother", "Ch. 24–25", "Leaving Whiskeyjack’s body on the ridge, wounded Korlat veers into dragon form to rescue Orfantal from chained condors.", [5, 6]),
          v("korlat-moi/surge", "Silanah’s Cavern", "Silanah wheels out into Darkness", "Ch. 25", "Drawn by the cold surge of Kurald Galain, Korlat and Orfantal bank toward Moon’s Spawn alongside crimson Silanah.", [6]),
          v("korlat-moi/harbour", "Coral Bay Harbour", "Demonic condors incinerated", "Ch. 25", "Wheeling above the churning bay, black dragons and crimson Silanah lash waves of Darkness that burn the Seer’s condors.", [6]),
          v("korlat-moi/gate", "Black Coral Keep", "Weeping under Moon’s Spawn’s rain", "Ch. 25", "Orfantal guards the sky with Silanah while Korlat lands at the north gate and weeps beneath the fortress’s salt rain.", [7]),
          v("korlat-moi/dying", "Flooded Abyssal Vaults", "Seeing the home that must die", "Ch. 25", "Gazing up as Moon’s Spawn pauses groaning overhead, Korlat knows trapped ocean weight has doomed their ancient home.", [7]),
        ],
      },
      {
        name: "Crone & the Great Ravens · Return to Coral",
        time: "1164 BS · Capustan to Black Coral",
        refs: [0, 1, 4, 6, 7],
        stops: ["Great Ravens’ Rookeries", "High Air over Genabackis", "Coral Bay Harbour", "Black Coral Keep", "Great Ravens’ Rookeries"],
        note: "Driven from Coral’s skies by sorcerous condors, Crone fears Rake and her roost destroyed until thirty thousand Great Ravens return shrieking over the erupting bay.",
        visits: [
          v("crone-moi/spy", "Great Ravens’ Rookeries", "Scouting the Pannion Domin", "Ch. 3 & 15", "While Moon’s Spawn hides far south, Crone’s kin spy across Capustan and Outlook, spotting the Seer’s Jaghut ice.", [0, 1]),
          v("crone-moi/fear", "High Air over Genabackis", "Condors bar the southern sky", "Ch. 22–23", "Unable to sense Rake or her basalt roost past the Seer’s vultures, Crone rails at Brood in rare despair.", [4]),
          v("crone-moi/charge", "Coral Bay Harbour", "Thirty thousand ravens return", "Ch. 25", "When Moon’s Spawn explodes from Coral Bay, tens of thousands of Great Ravens stream behind Korlat and Orfantal.", [6]),
          v("crone-moi/gate", "Black Coral Keep", "Report to Brood & Rake’s vigil", "Ch. 25", "Crone reports to defeated Caladan Brood at the north gate and flaps beside Rake at the hilltop gathering.", [7]),
          v("crone-moi/farewell", "Great Ravens’ Rookeries", "Last cries around broken crags", "Ch. 25", "Swinging close to the leaning basalt flanks one last time, the ravens shriek echoing cries as their roost drifts out.", [7]),
        ],
      },
      {
        name: "Fallen Bridgeburners · Interment in the sanctum",
        time: "1164 BS · Black Coral to the eastern sea",
        refs: [6, 7, 8],
        stops: ["Black Coral Keep", "Coral Bay Harbour", "Night-Hunters’ Gallery", "Throne Hall", "Ortnal’s Cut Abyss"],
        note: "Lieutenant Picker agrees to inter Whiskeyjack, Twist, Hedge, Trotts, Detoran, and thirty-odd fallen Bridgeburners inside Rake’s Throne Hall before Moon’s Spawn sails to sea.",
        visits: [
          v("bb-moi/fallen", "Black Coral Keep", "Cost of storming Black Coral", "Ch. 25", "Hedge falls to his own cusser inside the breach, Trotts dies of his wounds, and Kallor slays Whiskeyjack on the ridge.", [6, 7]),
          v("bb-moi/picker", "Coral Bay Harbour", "Picker accepts Rake’s offer", "Ch. 25", "Asked by Rake to grant the dead a worthy sarcophagus, Picker grins wryly that they always wondered what lay inside.", [7]),
          v("bb-moi/veil", "Night-Hunters’ Gallery", "Borne inside under Darkness", "Ch. 25", "With quiet ceremony beneath a shroud of Kurald Galain, the bodies vanish from the ridge and wagon into Moon’s Spawn.", [7]),
          v("bb-moi/dais", "Throne Hall", "Dais and flanking upright coffins", "Ch. 25", "Whiskeyjack and two fallen marines lie upon the dais while thirty-odd Bridgeburners and Twist stand upright along the approach.", [8]),
          v("bb-moi/sea", "Ortnal’s Cut Abyss", "Sailing toward a sunken barrow", "Ch. 25", "Blessed unknowingly by the Master of the Deck, the fallen soldiers drift eastward toward the open sea inside their stone tomb.", [7, 8]),
        ],
      },
      {
        name: "Tiste Andii · Core to Black Coral",
        time: "1164 BS · Abandonment of the sky keep",
        refs: [3, 6, 7, 8],
        stops: ["K’Chain Nah’ruk Core", "Flooded Abyssal Vaults", "High Priestess’s Sanctuary", "Warlocks’ Library", "Night-Hunters’ Gallery", "Black Coral Keep"],
        note: "As trapped ocean torrents crack the ancient Short-Tail foundations, the Tiste Andii priests, warlocks, and citizens abandon their floating city to settle Black Coral.",
        visits: [
          v("evac-moi/core", "K’Chain Nah’ruk Core", "Short-Tail mechanisms failing", "Ch. 22 & 25", "Built by K’Chain Nah’ruk sorcery-binders and frozen millennia in Jaghut ice, the sky keep’s deepest engines finally give way.", [3, 6]),
          v("evac-moi/flood", "Flooded Abyssal Vaults", "Seawater sunders the lower vaults", "Ch. 25", "Crushed by Coral Bay’s depths, the lowest basalt chambers pour torrents of salt water that the dying keep cannot sustain.", [6, 7]),
          v("evac-moi/shrine", "High Priestess’s Sanctuary", "Last vigil in the dark city", "Ch. 25", "Priests and civilians quit the quiet sanctuaries that sheltered the last Tiste Andii for uncounted centuries.", [7, 8]),
          v("evac-moi/books", "Warlocks’ Library", "Libraries left untouched behind", "Ch. 25", "Departing without sentiment, the elderly warlocks leave whole rooms of scrolls and ancient belongings inside the abandoned rock.", [8]),
          v("evac-moi/gallery", "Night-Hunters’ Gallery", "Silent arching halls emptied", "Ch. 25", "Every colonnade and gallery stands vacant as the people file down into the spreading veil of Darkness below.", [7, 8]),
          v("evac-moi/coral", "Black Coral Keep", "New home in perpetual Night", "Ch. 25", "Because the full unveiling of Kurald Galain permanently cloaks Coral, the Tiste Andii claim the city as their new home.", [7]),
        ],
      },
    ],
  },
];

// ============================================================================
// ASSEMBLE & WRITE SHEET
// ============================================================================
function buildSheet() {
  const scene = group(
    buildSkyAndBackdrop(),
    buildMountainMass(),
    buildInteriorChambers(),
    buildSkyActors(),
    buildHorizonBelow(),
    buildCoralWaterfalls(),
  );

  return {
    id: ID,
    title: TITLE,
    name: NAME,
    author: AUTHOR,
    category: CATEGORY,
    layout: "dense",
    preview: [14, 14, 1372, 932],
    note: "Vertical architectural cutaway of Moon’s Spawn, the floating black-basalt mountain fortress of Anomander Rake and the Tiste Andii across Gardens of the Moon (1163 BS) and Memories of Ice (1164 BS). Built originally as a K’Chain Nah’ruk sky keep, its upper crags house thirty thousand Great Ravens above the High Portal, the twenty-by-forty-pace Throne Hall converted into the Bridgeburners’ Funeral Sanctum, the inner city’s warlocks and night-hunters, Silanah’s eastern dragon cavern, and the flooded Short-Tail core. Along the horizon below stand Pale’s three siege hills, Darujhistan’s belfry, and Black Coral’s cliff-keep over Ortnal’s Cut. Interior heights and vertical alignments are schematic reconstructions.",
    sources: GEO_SOURCES,
    geography: {
      chart: "elevation",
      horizon: HORIZON,
      cartouche: [192, 68],
      allEstimated: true,
      scale: { label: "Quarter-mile hover · Schematic vertical scale" },
      axis: {
        x: 1358,
        top: 108,
        bottom: 904,
        label: "ALTITUDE",
        ticks: [
          { y: 124, label: "+3,100 FT" },
          { y: 266, label: "+2,600 FT" },
          { y: 404, label: "+2,100 FT" },
          { y: 536, label: "+1,650 FT" },
          { y: 632, label: "+1,320 FT (¼ MI)" },
          { y: 758, label: "SEA LEVEL" },
          { y: 882, label: "−400 FT" },
        ],
      },
      strata: [
        { top: 14, bottom: 178, kind: "sky", tint: "#b7c0cc" },
        { top: 570, bottom: 706, kind: "cloud", tint: "#e3e1da" },
        { top: 758, bottom: 946, kind: "subterranean", tint: "#6f685c" },
      ],
      clouds: [
        [108, 304, 0.92, false],
        [1240, 152, 0.85, false],
        [1238, 368, 0.82, false],
        [454, 646, 1.02, true],
        [1132, 594, 0.88, false],
      ],
    },
    scene,
    places: {
      settlements: SETTLEMENTS,
      titles: TITLES,
      details: DETAILS,
      regions: REGIONS,
    },
    passages: PASSAGES,
    books: BOOKS,
  };
}

if (require.main === module) {
  const outDir = path.resolve(process.argv[2] || path.join(__dirname, "../../data", ID));
  const sheet = buildSheet();
  const res = writeSheet(outDir, sheet);
  fs.writeFileSync(path.join(outDir, "STAGE"), "live\n");
  const pic = path.join(outDir, "picture.svg");
  if (fs.existsSync(pic)) fs.rmSync(pic);
  console.log(`${res.spec}`);
  console.log(`Plate: ${(res.bytes / 1024).toFixed(1)} KiB / ${res.limit / 1024} KiB`);
}

module.exports = { buildSheet };
