"use strict";
const fs = require("fs");
const path = require("path");
const { tidy } = require("../../kit/write");
const K = require("../../kit/shapes");
const F = require("../../kit/figures");
const B = require("../../kit/buildings");
const { PRINT, PROOFS, SEC } = require("./citations");

function writeJSON(p, obj) {
  fs.writeFileSync(p, JSON.stringify(obj, null, 2) + "\n", "utf8");
}

function buildWhorl(repo) {
  const dir = path.join(repo, "data/solar-whorl");

  // =========================================================================
  // 1. ARCHITECTURAL GEOMETRY VIA tools/kit/ (ZERO MICRO-PRIMITIVE STUFFING)
  //    Layout (1400 x 960):
  //    - Top-left  [20..1110, 18..436]: Longitudinal O'Neill Cylinder Cutaway
  //    - Top-right [1124..1382, 18..436]: Cartouche [1252, 86] + Transverse Ring Key
  //    - Bottom    [20..1382, 456..944]: Enlarged Viron Hillside & Sub-Hull Tunnels
  // =========================================================================

  // Curved outer & inner cylinder shell profiles (smooth arcs at West & East Poles)
  const outerHull = [
    ...K.arc(82, 224, 56, 198, 90, 270, 18),
    [1048, 26],
    ...K.arc(1048, 224, 56, 198, -90, 90, 18),
    [82, 422],
  ];
  const innerHull = [
    ...K.arc(92, 224, 42, 174, 90, 270, 16),
    [1038, 50],
    ...K.arc(1038, 224, 42, 174, -90, 90, 16),
    [92, 398],
  ];

  // Inverted Skylands ceiling contour (top interior surface hanging upside-down)
  const skylandProfile = K.smooth([
    [108, 62], [190, 92], [290, 76], [398, 98], [520, 82],
    [656, 102], [790, 84], [910, 96], [1018, 68],
  ], 28);

  // Lower cylinder interior terrain contour (West Mountains -> Viron Gate -> Lake Limna -> Trivigaunte -> Lander Bays)
  const whorlFloor = K.smooth([
    [106, 356], [156, 342], [196, 304], [224, 294], [254, 308], [292, 338],
    [358, 334], [430, 338], [462, 352], [534, 354], [568, 334], [634, 332],
    [714, 326], [786, 330], [872, 336], [964, 332], [1036, 324],
  ], 38);

  const subHullTop = K.smooth([
    [116, 370], [340, 372], [600, 374], [860, 372], [1024, 368],
  ], 20);

  // Bottom cutaway hillside profile rising from Palaestra & Orilla up to Palatine & Caldé's Palace
  const vironSlope = K.smooth([
    [24, 728], [116, 726], [226, 724], [346, 706], [478, 678],
    [624, 636], [774, 610], [916, 580], [1066, 578], [1232, 574], [1378, 594],
  ], 44);
  const onHill = (x, dy = 0) => K.round(K.heightAt(vironSlope, x) + dy);
  const onWhorl = (x, dy = 0) => K.round(K.heightAt(whorlFloor, x) + dy);

  const tunnelRoof = K.smooth([
    [24, 782], [280, 774], [580, 770], [890, 774], [1180, 780], [1378, 786],
  ], 24);
  const tunnelFloor = K.smooth([
    [24, 896], [340, 892], [700, 896], [1060, 892], [1378, 898],
  ], 24);

  const parts = [
    // ---- PANEL 1: LONGITUDINAL O'NEILL CYLINDER CUTAWAY ----
    // Deep star-space backdrop behind cylinder caps
    K.shape(K.box(20, 18, 1090, 418), "cutaway", "#26313d"),
    // Exterior armored hull & inner structural ring
    K.shape(outerHull, "metal", "#6a747d"),
    K.shape(innerHull, "glass", "#dfe8ec"),

    // Warm golden ambient light band around Long Sun plasma tube
    K.shape([[96, 174], [1034, 174], [1034, 254], [96, 254]], "glass", "#f4e6bf"),
    // Inverted Skylands (curved ceiling hills + subtle clouds)
    K.shape([[108, 52], [1018, 52], ...[...skylandProfile].reverse()], "cutaway", "#9fb096"),
    K.cloud(300, 128, 128, 22, "#f5f1e6"),
    K.cloud(680, 134, 146, 24, "#f5f1e6"),
    K.cloud(884, 122, 112, 20, "#f5f1e6"),

    // Long Sun Axial Plasma Tube (West Pole Emitter -> East Pole Mainframe)
    K.shape(K.ring(96, 214, 16, 16, 18), "metal", "#c9a44b"),
    K.shape([[110, 205], [910, 205], [910, 223], [110, 223]], "glass", "#e8b948"),
    K.line([[112, 214], [906, 214]], 2.2, "rail"),
    // Nightside Shade Bar screening part of the plasma rod
    K.shape([[352, 224], [648, 224], [642, 236], [358, 236]], "metal", "#3d4650"),
    // Mainframe crystal cathedral core at East Pole axis
    K.shape(K.ring(922, 214, 34, 28, 20), "glass", "#8eb8c7"),
    K.shape(K.ring(922, 214, 16, 14, 14), "metal", "#e8c45e"),

    // Lower interior earth strata & sub-hull mechanical deck
    K.shape([...whorlFloor, [1036, 396], [106, 396]], "cutaway", "#bcae93"),
    K.shape([...subHullTop, [1024, 398], [116, 398]], "metal", "#4c5661"),

    // Mountains That Look at Mountains (double-crested western peaks + Silkhorn/Pig/Oreb/Hound)
    K.shape([[166, 340], [198, 284], [224, 306], [248, 278], [286, 338]], "masonry", "#8d8272"),
    K.hachures([[176, 334], [198, 286], [224, 306], [248, 280], [276, 332]], 10),
    F.person(186, onWhorl(186, 0), { scale: 1.35, pose: "walk", cloak: true, tint: "#5b4a3a" }),
    F.person(208, onWhorl(208, 0), { scale: 1.5, pose: "walk", tint: "#4a535e" }),
    F.bird(198, onWhorl(198, -26), { scale: 0.95, tint: "#231e19" }),

    // Viron Gate & outer wall
    B.gatehouse(366, onWhorl(366, 1), { w: 36, h: 42, tint: "#c4b69a", shut: false }),
    F.tree(330, onWhorl(330, 1), { scale: 0.72, seed: 3, tint: "#6e8664" }),

    // Lake Limna basin (retreating shoreline dashed/washed, shared boat crossing, Sphigx's Shrine, Limna jetty)
    K.shape([[446, 338], [574, 338], [562, 366], [462, 366]], "glass", "#8eb4c2"),
    K.water(456, 344, 108, 12, { rows: 2 }),
    F.boat(498, 345, { scale: 0.85, crew: 2, oars: true, tint: "#7a5735" }),
    // Sphigx's Shrine on the shore (open archway descending to sub-hull tunnels #177)
    K.arch(548, onWhorl(548, -28), 24, 28, { kind: "masonry", tint: "#d6c6a5" }),
    F.altar(548, onWhorl(548, 0), { scale: 0.95, tint: "#cbb07c", cloth: "#8d3b32" }),
    K.shape([[541, 340], [555, 340], [555, 376], [541, 376]], "interior", "#2e353d"),
    // Limna lakeside town & wooden jetty
    B.jetty(588, 342, { w: 34, h: 12, tint: "#9c784c" }),
    B.hut(616, onWhorl(616, 1), { w: 26, tint: "#cbb995", thatch: "#8f7a52" }),

    // Trivigaunte fortress, mooring mast & hovering unnamed Trivigaunte Airship
    B.tower(744, onWhorl(744, 1), { w: 22, h: 52, top: "cone", tint: "#969ea6", roofTint: "#4d5963", windows: 2 }),
    B.house(714, onWhorl(714, 1), { w: 32, floors: 1, floor: 20, tint: "#b7bec4", roofTint: "#5a6670", chimney: false }),
    K.line([[774, onWhorl(774, 0)], [774, onWhorl(774, -46)]], 1.6, "deck"),
    // Hovering dirigible aloft between Viron Gate & Mainframe
    F.balloon(676, 266, { scale: 1.05, tint: "#b86b4b", stripe: "#efe1bf" }),

    // Sub-hull Coldsleep Vaults (Mamelta awakened) & Exterior Airlock (starlight viewport)
    K.arch(644, 376, 44, 20, { kind: "interior", tint: "#323d48" }),
    K.arch(774, 376, 36, 20, { kind: "glass", tint: "#5a7c8c" }),

    // East Pole Lander Bays & Exit Windows (Quetzal's Last Advice: Blue vs. Green)
    K.arch(964, onWhorl(964, -34), 34, 34, { kind: "metal", tint: "#7a8690" }),
    K.shape([[954, 326], [964, 304], [974, 326]], "metal", "#d4b46a"),
    K.arch(1028, 290, 26, 34, { kind: "glass", tint: "#30495e" }),
    F.person(940, onWhorl(940, 0), { scale: 1.35, pose: "stand", cloak: true, tint: "#6e4e3d" }),
    F.person(992, onWhorl(992, 0), { scale: 1.35, pose: "walk", tint: "#4a5e52" }),

    // ---- PANEL 2 (TOP-RIGHT): TRANSVERSE END-CAP CROSS-SECTION KEY ----
    // Soft paper frame for cartouche + concentric O'Neill cylinder cross-section below
    K.shape(K.box(1124, 18, 258, 418), "glass", "#f2ecdd"),
    K.shape(K.ring(1253, 326, 92, 92, 36), "metal", "#6a747d"),
    K.shape(K.ring(1253, 326, 80, 80, 36), "cutaway", "#bcae93"),
    K.shape(K.ring(1253, 326, 68, 68, 36), "glass", "#dfe8ec"),
    // Inverted Skylands arc on upper inner rim & Viron ground arc on lower inner rim
    K.shape([...K.arc(1253, 326, 68, 68, -145, -35, 16), ...K.arc(1253, 326, 56, 56, -35, -145, 16)], "cutaway", "#9fb096"),
    K.shape([...K.arc(1253, 326, 68, 68, 35, 145, 16), ...K.arc(1253, 326, 56, 56, 145, 35, 16)], "cutaway", "#a69779"),
    // Central Long Sun glow + Shade Bar arc
    K.shape(K.ring(1253, 326, 20, 20, 20), "glass", "#f4e6bf"),
    K.shape(K.ring(1253, 326, 9, 9, 16), "glass", "#e8b948"),
    K.shape([...K.arc(1253, 326, 26, 26, 125, 225, 12), ...K.arc(1253, 326, 20, 20, 225, 125, 12)], "metal", "#3d4650"),
    // Subtle spokes indicating radial gravity
    K.line([[1253, 258], [1253, 282]], 0.9, "rail"),
    K.line([[1253, 370], [1253, 394]], 0.9, "rail"),

    // ---- PANEL 3 (BOTTOM): ENLARGED VIRON HILLSIDE & SUB-HULL TUNNELS ----
    // Warm sunlit sky above Viron's terraced hillside
    K.shape([[20, 456], [1382, 456], ...[...vironSlope].reverse()], "glass", "#ede9dc"),
    K.cloud(220, 520, 146, 24, "#f8f4e8"),
    K.cloud(624, 524, 158, 24, "#f8f4e8"),
    K.cloud(1078, 496, 132, 18, "#f8f4e8"),

    // Terraced earth strata beneath Viron & deep dark sub-hull stone gallery
    K.shape([...vironSlope, ...[...tunnelRoof].reverse()], "cutaway", "#c4b59a"),
    K.shape([...tunnelRoof, ...[...tunnelFloor].reverse()], "cutaway", "#585f66"),
    K.shape([...tunnelFloor, [1378, 942], [24, 942]], "metal", "#3c434b"),

    // Palaestra (ball court where Silk sees enlightenment) + Silk & young Horn
    K.arcade(62, onHill(104, -30), 86, 30, 4, { tint: "#d6cab0" }),
    F.person(96, onHill(96, 0), { scale: 1.5, pose: "reach", cloak: true, tint: "#3b3530" }),
    F.person(126, onHill(126, 0), { scale: 1.35, pose: "stand", tint: "#6b5540" }),

    // Orilla lower-quarter houses + Auk
    B.house(206, onHill(206, 0), { w: 42, floors: 2, floor: 20, tint: "#cfc1a5", roofTint: "#8a624b" }),
    B.house(248, onHill(248, 0), { w: 34, floors: 1, floor: 22, tint: "#d7cab1", roofTint: "#7b5a46" }),
    F.person(230, onHill(230, 0), { scale: 1.45, pose: "walk", tint: "#5a4d3f" }),

    // Sun Street Manteion (B.church + altar + Oreb bird + Silk + Crane tending Oreb + 3 sibyls Marble/Rose/Mint)
    B.church(350, onHill(350, 0), { w: 84, tint: "#dfd3b8", roofTint: "#8c5442", spire: true }),
    F.altar(364, onHill(364, -2), { scale: 1.0, tint: "#cbb07c", cloth: "#8d3b32" }),
    F.person(316, onHill(316, 0), { scale: 1.5, pose: "stand", cloak: true, tint: "#2f2c28" }),
    F.bird(326, onHill(326, -32), { scale: 1.15, tint: "#1f1b17" }),
    F.person(392, onHill(392, 0), { scale: 1.4, pose: "stand", tint: "#5a6670" }),
    F.person(412, onHill(412, 0), { scale: 1.4, pose: "stand", cloak: true, tint: "#6f5d4b" }),

    // Orchid's House on Lamp Street + Hyacinth & Chenille
    B.house(484, onHill(484, 0), { w: 54, floors: 2, floor: 22, tint: "#e0cdb0", roofTint: "#9c564c" }),
    F.person(458, onHill(458, 0), { scale: 1.45, pose: "stand", cloak: true, tint: "#8c4a52" }),
    F.person(516, onHill(516, 0), { scale: 1.45, pose: "stand", tint: "#7a634c" }),

    // Blood's Villa (walled hilltop estate + Mucor's dark cellar directly below + Blood & Musk)
    B.castle(634, onHill(634, 0), { scale: 0.62, tint: "#c9bea6", roofTint: "#6c483d", flag: "#8c3b32" }),
    F.tree(578, onHill(578, 0), { scale: 0.9, seed: 5, tint: "#687e5e" }),
    F.person(608, onHill(608, 0), { scale: 1.5, pose: "stand", cloak: true, tint: "#6e2e2a" }),
    F.person(666, onHill(666, 0), { scale: 1.45, pose: "stand", tint: "#4a433d" }),
    // Mucor's dim cellar directly under Blood's Villa
    K.arch(618, onHill(634, 16), 34, 34, { kind: "interior", tint: "#322e2b" }),
    F.person(634, onHill(634, 48), { scale: 1.25, pose: "stand", tint: "#7e7282" }),

    // Trivigaunte Embassy on mid-hillside
    B.house(778, onHill(778, 0), { w: 50, floors: 2, floor: 20, roofs: "hip", tint: "#b9c2c9", roofTint: "#4c5964" }),
    F.person(752, onHill(752, 0), { scale: 1.4, pose: "walk", tint: "#495663" }),

    // Grand Manteion (domed cathedral on Palatine ridge + Remora & Quetzal)
    B.tower(916, onHill(916, 0), { w: 52, h: 66, top: "dome", tint: "#dfd5be", roofTint: "#6a887d", windows: 2 }),
    B.house(880, onHill(880, 0), { w: 34, floors: 1, floor: 28, tint: "#d6ccb4", roofTint: "#7b6c5c", chimney: false }),
    B.house(952, onHill(952, 0), { w: 34, floors: 1, floor: 28, tint: "#d6ccb4", roofTint: "#7b6c5c", chimney: false }),
    F.person(896, onHill(896, 0), { scale: 1.45, pose: "stand", cloak: true, tint: "#4e463e" }),
    F.person(942, onHill(942, 0), { scale: 1.55, pose: "stand", cloak: true, tint: "#3a3538" }),

    // Ayuntamiento (civic council hall with colonnade)
    K.arcade(1022, onHill(1066, -34), 92, 34, 5, { tint: "#d8ccb2" }),
    K.shape([[1016, onHill(1066, -34)], [1068, onHill(1066, -58)], [1120, onHill(1066, -34)]], "roof", "#8a6852"),

    // Caldé's Palace (fortified Palatine keep + throne + Caldé Silk & Hyacinth)
    B.castle(1232, onHill(1232, 0), { scale: 0.72, tint: "#cfc4ac", roofTint: "#6d5244", flag: "#b88a3c" }),
    F.throne(1232, onHill(1232, -2), { scale: 0.95, tint: "#8a6234", cloth: "#8d3b32" }),
    F.person(1190, onHill(1190, 0), { scale: 1.5, pose: "stand", cloak: true, tint: "#383430" }),
    F.person(1272, onHill(1272, 0), { scale: 1.45, pose: "stand", cloak: true, tint: "#8c4a52" }),

    // Sub-hull Viron Tunnels, Hammerstone's Vault, and Limna West Shore Cavern Quay (#178)
    // Continuous vaulted subterranean corridor running beneath Orilla -> Blood's Villa -> Palatine -> Cavern Quay
    K.shape([[146, 804], [1174, 804], [1174, 874], [146, 874]], "interior", "#3a4047"),
    K.arch(320, 810, 56, 62, { kind: "cutaway", tint: "#4b525a" }),
    K.arch(566, 810, 64, 62, { kind: "cutaway", tint: "#4b525a" }),
    K.arch(836, 806, 72, 66, { kind: "cutaway", tint: "#535b64" }),
    // Vertical masonry access shaft with iron ladder rungs rising beneath Blood's Villa
    K.shape([[626, 688], [642, 688], [642, 806], [626, 806]], "interior", "#3c4248"),
    K.line([[634, 694], [634, 802]], 1.4, "rail"),
    // Rebel column in Viron Tunnels: General Mint, Patera Incus, and armored chem Hammerstone
    F.person(548, 872, { scale: 1.45, pose: "walk", held: "staff", tint: "#8c4b3b" }),
    F.person(586, 872, { scale: 1.45, pose: "walk", cloak: true, tint: "#545d66" }),
    F.person(864, 872, { scale: 1.6, pose: "stand", tint: "#7a858f" }),

    // Limna West Shore Cavern Quay (flooded subterranean dock opening onto Lake Limna #178)
    K.shape([[1170, 796], [1362, 796], [1362, 886], [1170, 886]], "glass", "#6e97a8"),
    K.water(1182, 856, 168, 18, { rows: 2 }),
    B.jetty(1214, 852, { w: 46, h: 16, tint: "#8c6b43" }),
    F.boat(1292, 856, { scale: 1.05, crew: 2, oars: true, tint: "#7a5735" }),
    F.bird(1262, 826, { scale: 1.0, tint: "#1f1b17" }),
    F.person(1210, 850, { scale: 1.4, pose: "stand", tint: "#5b5249" }),
  ];

  const drawn = tidy(K.group(parts));

  // Verify zero micro-primitive stuffing before emitting
  const structCount = drawn.structures.length;
  const microRect4 = drawn.structures.filter(s => {
    const pts = s.points || [];
    if (pts.length !== 4) return false;
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const [x, y] of pts) {
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (y < minY) minY = y; if (y > maxY) maxY = y;
    }
    return (maxX - minX) * (maxY - minY) <= 625;
  }).length;
  if (microRect4 / Math.max(1, structCount) > 0.35) {
    throw new Error(`solar-whorl: micro-rect ratio too high (${microRect4}/${structCount})`);
  }

  // =========================================================================
  // 2. geography.json
  // =========================================================================
  const geoSources = [
    PRINT.nightside,
    PRINT.lake,
    PRINT.calde,
    PRINT.exodus,
    PRINT.returnWhorl,
    PROOFS.orpine,
    PROOFS.mamelta,
    PROOFS.gulo,
    PROOFS.alambrera,
    PROOFS.kraitEnd,
    PRINT.gateHorn,
    SEC.wikiLongSun,
    SEC.ultanBriah,
    SEC.ultanAugur,
    SEC.bookOfSilk,
  ];

  const geography = {
    chart: "elevation",
    allEstimated: true,
    brief: "docs/briefs/memory.md#solar-cycle",
    horizon: 446,
    cartouche: [1253, 86],
    scale: { label: "CYLINDER & VIRON CUTAWAY · ESTIMATED" },
    note:
      "Longitudinal cutaway of Typhon’s cylindrical generation starship (the Whorl), transverse end-cap ring key, and enlarged Viron hillside and sub-hull tunnels. " +
      "Inside the hull, the axial Long Sun plasma rod and rotating Shade Bar illuminate inverted Skylands above and Viron, retreating Lake Limna (with Sphigx’s Shrine opening to the sub-hull vaults), Trivigaunte, Mainframe, and the East Pole Lander Bays below. " +
      "Blood dies at Caldé’s Palace in Caldé of the Long Sun (never in Lake), and Quetzal’s Last Advice at the Exit Windows separates Horn’s Blue landing from Auk’s Green departure.",
    sources: geoSources,
    panels: { y: [446] },
    structures: drawn.structures,
    lines: drawn.lines,
  };
  writeJSON(path.join(dir, "geography.json"), geography);

  // =========================================================================
  // 3. places.json (every settlement visited; adds Sphigx's Shrine & Limna Cavern Quay)
  // =========================================================================
  const places = {
    settlements: {
      "West Pole": [96, 214, 14, -18, 0, 1, "landmark"],
      "Mountains That Look at Mountains": [222, 294, 0, -26, 0, 1, "landmark"],
      "Viron Gate": [366, 332, -8, -28, 0, 1, "city"],
      "Lake Limna": [498, 348, -14, -22, 0, 1, "landmark"],
      "Sphigx’s Shrine": [548, 326, 10, -28, 0, 1, "temple"],
      "Limna": [618, 330, 12, -14, 0, 1, "port"],
      "Trivigaunte": [742, 326, 24, -18, 0, 1, "city"],
      "Trivigaunte Airship": [676, 266, 78, -80, 0, 1, "landmark"],
      "Coldsleep Vaults": [666, 388, -18, -26, 0, 1, "ruin"],
      "Exterior Airlock": [792, 388, 22, -26, 0, 1, "landmark"],
      "Mainframe": [922, 214, -12, -32, 0, 1, "landmark"],
      "Lander Bays": [966, 330, -26, -24, 0, 1, "port"],
      "Exit Windows": [1038, 304, -10, -34, 0, 1, "landmark"],
      "Palaestra": [104, 724, 0, -40, 0, 1, "landmark"],
      "Orilla": [222, 722, 0, -34, 0, 1, "landmark"],
      "Sun Street Manteion": [350, 702, -8, -56, 0, 1, "temple"],
      "Orchid’s House": [484, 674, 0, -48, 0, 1, "landmark"],
      "Blood’s Villa": [634, 632, 0, -54, 0, 1, "landmark"],
      "Trivigaunte Embassy": [778, 608, 0, -56, 0, 1, "landmark"],
      "Grand Manteion": [916, 578, 0, -76, 0, 1, "temple"],
      "Ayuntamiento": [1066, 576, 0, -64, 0, 1, "landmark"],
      "Caldé’s Palace": [1232, 570, 0, -76, 0, 1, "capital"],
      "Viron Tunnels": [586, 842, -16, -34, 0, 1, "landmark"],
      "Limna Cavern Quay": [1258, 848, -12, -46, 0, 1, "port"],
    },
    regions: {
      "The Whorl (Longitudinal)": [20, 18, 1090, 418],
      "West Pole & Mountains": [40, 160, 280, 220],
      "Viron & Lake Limna": [320, 260, 340, 140],
      "Trivigaunte & Airship Lanes": [640, 190, 220, 180],
      "Mainframe & Lander Bays": [860, 160, 230, 220],
      "Viron (Enlarged Cutaway)": [20, 456, 1362, 488],
      "Sun Street & Orilla": [40, 620, 500, 160],
      "Palatine & Civic Core": [740, 490, 620, 180],
    },
    titles: {
      "THE WHORL · LONGITUDINAL CUTAWAY": [564, 38, 0, 15, "chamber"],
      "END-CAP SECTION": [1253, 214, 0, 13, "chamber"],
      "VIRON HILLSIDE & SUB-HULL TUNNELS": [700, 472, 0, 15, "chamber"],
    },
    details: {
      "Inverted Skylands": [512, 74],
      "Long Sun Plasma Tube": [500, 194],
      "Shade Bar (Nightside Screen)": [500, 246],
      "West Pole Emitter": [96, 242],
      "Mucor’s Cellar": [634, 690],
      "Hammerstone’s Vault": [870, 846],
      "Lamp Street": [484, 706],
      "Retreating Limna Shore": [468, 326],
      "Quetzal’s Advice: Blue vs. Green": [1012, 358],
    },
    within: {
      "Palaestra": "Orilla",
      "Trivigaunte Embassy": "Grand Manteion",
    },
  };
  writeJSON(path.join(dir, "places.json"), places);

  // =========================================================================
  // 4. passages.json (clean portal bends between upper cylinder & lower cutaway,
  //    plus Lake Limna shared boat crossing -> Limna Cavern Quay -> Viron Tunnels)
  // =========================================================================
  const passages = [
    // Cross-panel portals (Upper Whorl <-> Lower Viron Cutaway)
    { from: "Viron Gate", to: "Sun Street Manteion", via: [[366, 404], [350, 560]], mode: "portal" },
    { from: "Viron Gate", to: "Caldé’s Palace", via: [[420, 412], [1160, 492]], mode: "portal" },
    { from: "Viron Gate", to: "Viron Tunnels", via: [[410, 420], [540, 770]], mode: "portal" },
    { from: "Viron Gate", to: "Blood’s Villa", via: [[430, 418], [620, 536]], mode: "portal" },
    { from: "Viron Gate", to: "Grand Manteion", via: [[450, 414], [890, 496]], mode: "portal" },
    { from: "Viron Gate", to: "Orilla", via: [[336, 410], [228, 590]], mode: "portal" },
    { from: "Viron Gate", to: "Ayuntamiento", via: [[462, 414], [1040, 498]], mode: "portal" },
    { from: "Viron Tunnels", to: "Coldsleep Vaults", via: [[614, 796], [666, 418]], mode: "portal" },
    { from: "Sphigx’s Shrine", to: "Viron Tunnels", via: [[548, 366], [568, 796]], mode: "portal" },
    { from: "Sphigx’s Shrine", to: "Coldsleep Vaults", via: [[548, 384], [612, 388]] },
    // #178 Shared Lake Limna boat crossing -> Limna Cavern Quay -> Viron Tunnels
    { from: "Limna", to: "Lake Limna", via: [[568, 344]] },
    { from: "Lake Limna", to: "Limna Cavern Quay", via: [[528, 396], [1258, 782]], mode: "portal" },
    { from: "Limna Cavern Quay", to: "Viron Tunnels", via: [[1020, 846], [790, 844]] },
    // Upper cylinder routes
    { from: "Viron Gate", to: "Lake Limna", via: [[434, 338]] },
    { from: "Lake Limna", to: "Sphigx’s Shrine", via: [[526, 338]] },
    { from: "Sphigx’s Shrine", to: "Limna", via: [[584, 330]] },
    { from: "Viron Gate", to: "Mountains That Look at Mountains", via: [[294, 334]] },
    { from: "Mountains That Look at Mountains", to: "West Pole", via: [[154, 294], [116, 246]] },
    { from: "Viron Gate", to: "Trivigaunte Airship", via: [[524, 292]] },
    { from: "Trivigaunte", to: "Trivigaunte Airship", via: [[726, 286]] },
    { from: "Trivigaunte Airship", to: "Mainframe", via: [[796, 232]] },
    { from: "Mainframe", to: "Lander Bays", via: [[948, 272]] },
    { from: "Lander Bays", to: "Exit Windows", via: [[1006, 314]] },
    { from: "Viron Gate", to: "Lander Bays", via: [[660, 348], [848, 344]] },
    { from: "Coldsleep Vaults", to: "Exterior Airlock", via: [[730, 390]] },
    { from: "Coldsleep Vaults", to: "Lander Bays", via: [[868, 386], [948, 356]] },
    { from: "Exterior Airlock", to: "Limna", via: [[720, 366], [642, 348]] },
    { from: "Blood’s Villa", to: "Trivigaunte Airship", via: [[656, 488], [676, 312]], mode: "portal" },
    // Lower Viron hillside & subterranean tunnel connections
    { from: "Palaestra", to: "Sun Street Manteion", via: [[228, 718]] },
    { from: "Sun Street Manteion", to: "Orilla", via: [[286, 718]] },
    { from: "Orilla", to: "Blood’s Villa", via: [[420, 694], [548, 658]] },
    { from: "Sun Street Manteion", to: "Blood’s Villa", via: [[488, 686]] },
    { from: "Sun Street Manteion", to: "Orchid’s House", via: [[418, 694]] },
    { from: "Orchid’s House", to: "Blood’s Villa", via: [[558, 654]] },
    { from: "Orchid’s House", to: "Trivigaunte Embassy", via: [[636, 654]] },
    { from: "Blood’s Villa", to: "Trivigaunte Embassy", via: [[706, 620]] },
    { from: "Blood’s Villa", to: "Viron Tunnels", via: [[634, 738], [612, 818]] },
    { from: "Blood’s Villa", to: "Caldé’s Palace", via: [[936, 608]] },
    { from: "Sun Street Manteion", to: "Grand Manteion", via: [[642, 650]] },
    { from: "Sun Street Manteion", to: "Caldé’s Palace", via: [[818, 628]] },
    { from: "Orchid’s House", to: "Caldé’s Palace", via: [[876, 622]] },
    { from: "Grand Manteion", to: "Ayuntamiento", via: [[992, 578]] },
    { from: "Ayuntamiento", to: "Caldé’s Palace", via: [[1148, 574]] },
    { from: "Grand Manteion", to: "Caldé’s Palace", via: [[1068, 560]] },
    { from: "Grand Manteion", to: "Blood’s Villa", via: [[774, 602]] },
    { from: "Grand Manteion", to: "Viron Tunnels", via: [[792, 718], [662, 822]] },
    { from: "Ayuntamiento", to: "Viron Tunnels", via: [[912, 720], [728, 826]] },
    { from: "Orchid’s House", to: "Ayuntamiento", via: [[786, 628]] },
    { from: "Orilla", to: "Viron Tunnels", via: [[346, 828]] },
    { from: "Sun Street Manteion", to: "Viron Tunnels", via: [[442, 792]] },
    { from: "Trivigaunte Embassy", to: "Viron Tunnels", via: [[724, 734]] },
  ];
  writeJSON(path.join(dir, "passages.json"), passages);

  // =========================================================================
  // 5. FIVE BOOK FILES (ZERO "Stop N" LOCATORS, ZERO 1-STOP ROUTES,
  //    BLOOD'S DEATH FIXED IN CALDÉ, READINGS #176-#179 IMPLEMENTED)
  // =========================================================================

  // --- Book 1: Nightside the Long Sun (#176 Oreb found alive at Sun Street; Crane tends wing) ---
  const long01 = {
    title: "Nightside the Long Sun",
    series: "The Book of the Long Sun",
    sources: [PRINT.nightside, PROOFS.orpine, PRINT.gateHorn, SEC.ultanAugur, SEC.wikiLongSun, SEC.mbcNightside],
    routes: [
      {
        name: "Patera Silk",
        stops: ["Palaestra", "Sun Street Manteion", "Orilla", "Blood’s Villa", "Sun Street Manteion", "Orchid’s House", "Sun Street Manteion"],
        note: "Enlightened on the ball court, Silk buys Oreb, breaks into Blood’s hilltop villa with Auk’s aid, returns to Sun Street to find Oreb alive (tended by Dr. Crane), and answers Chenille’s cry at Orchid’s House.",
        refs: [0, 1, 3],
        visits: [
          { stop: 0, locator: "Nightside · ch. 1", note: "On the Palaestra ball court, Silk receives the Outsider’s sudden enlightenment before young Horn and his schoolboys.", refs: [0] },
          { stop: 1, locator: "Nightside · chs. 2–3", note: "Silk chooses Oreb the night chough over a catachrest at market (ch. 2) and learns from chem Maytera Marble and human sibyls Maytera Rose and Maytera Mint that Blood has bought the manteion.", refs: [0, 3] },
          { stop: 2, locator: "Nightside · ch. 4", note: "In lower Orilla, Auk the thief agrees to guide Silk up the slope toward Blood’s walled estate.", refs: [0] },
          { stop: 3, locator: "Nightside · chs. 5–7", note: "Silk scales Blood’s Villa by night, enters through the skylight, startles Hyacinth, glimpses cellar-bound Mucor, and flees believing Oreb dead.", refs: [0, 5] },
          { stop: 4, locator: "Nightside · chs. 8–9", note: "Back at Sun Street Manteion, Silk and Dr. Crane discover Oreb still alive; Crane splints the chough’s injured wing (#176).", refs: [0, 3] },
          { stop: 5, locator: "Nightside · chs. 10–12", note: "Summoned to Orchid’s House on Lamp Street for an exorcism, Silk hears Chenille’s cry and discovers Orpine murdered.", refs: [0, 1] },
          { stop: 6, locator: "Nightside · ch. 13", note: "Returning to Sun Street, Silk faces Prolocutor Patera Quetzal’s summons while planning how to ransom the manteion.", refs: [0] },
        ],
      },
      {
        name: "Dr. Crane",
        stops: ["Blood’s Villa", "Sun Street Manteion", "Orchid’s House"],
        note: "Trivigaunti spy and physician attending Blood’s household (Blood, Musk, and Mucor); he visits Sun Street to tend Oreb’s injured wing alongside Silk before checking Lamp Street.",
        refs: [0, 1],
        visits: [
          { stop: 0, locator: "Nightside · ch. 6", note: "Attends Blood’s hillside compound while Musk hunts the skylight intruder.", refs: [0] },
          { stop: 1, locator: "Nightside · chs. 8–9", note: "Helps Silk discover Oreb alive at Sun Street Manteion and tends the chough’s broken wing.", refs: [0] },
          { stop: 2, locator: "Nightside · ch. 11", note: "Checks Orchid’s House as intrigue thickens between Lamp Street and Blood’s estate.", refs: [0, 1] },
        ],
      },
      {
        name: "Auk",
        stops: ["Orilla", "Blood’s Villa", "Sun Street Manteion"],
        note: "Orilla burglar who leads Silk up to Blood’s wall and waits at Sun Street for Silk’s return.",
        refs: [0, 5],
        visits: [
          { stop: 0, locator: "Nightside · ch. 4", note: "Recruited in Orilla to show Silk the back approaches up the slope.", refs: [0] },
          { stop: 1, locator: "Nightside · ch. 5", note: "Guides Silk to Blood’s garden wall before Silk climbs inside alone.", refs: [0] },
          { stop: 2, locator: "Nightside · ch. 8", note: "Waits at Sun Street Manteion as Silk returns bruised from the villa.", refs: [0] },
        ],
      },
      {
        name: "Mucor",
        stops: ["Blood’s Villa", "Orchid’s House", "Blood’s Villa"],
        note: "Held in a dim cellar beneath Blood’s Villa, the psychic girl projects her mind into Chenille at Orchid’s House while her body remains locked underground.",
        refs: [0, 1],
        visits: [
          { stop: 0, locator: "Nightside · ch. 6", note: "Silk glimpses Mucor trapped in the cellar beneath Blood’s compound.", refs: [0] },
          { stop: 1, locator: "Nightside · ch. 11", note: "Projects her spirit into Chenille on Lamp Street during the exorcism crisis.", refs: [0, 1] },
          { stop: 2, locator: "Nightside · ch. 12", note: "Withdraws back to her cellar beneath Blood’s Villa.", refs: [0] },
        ],
      },
      {
        name: "Hyacinth",
        stops: ["Orchid’s House", "Blood’s Villa"],
        note: "Summoned from Lamp Street to Blood’s Villa, Hyacinth surprises Silk during his break-in; he hurts her wrist in the dark and nurses her remorsefully afterward.",
        refs: [0, 1],
      },
      {
        name: "Blood",
        stops: ["Sun Street Manteion", "Blood’s Villa"],
        note: "Viron’s crime boss purchases Sun Street Manteion, inspects the chapterhouse before Silk’s sibyls, and returns to his walled hillside estate.",
        refs: [0, 5],
      },
      {
        name: "Patera Quetzal",
        stops: ["Grand Manteion", "Sun Street Manteion"],
        note: "Viron’s gaunt Prolocutor—secretly a disguised inhumu from Green—leaves Coadjutor Remora at the Grand Manteion to summon Silk at Sun Street.",
        refs: [0, 2],
      },
      {
        name: "Horn",
        stops: ["Palaestra", "Sun Street Manteion"],
        note: "Silk’s former schoolboy watches the ball-court enlightenment and follows his teacher’s cause at Sun Street—the chronicler who will write The Book of Silk with Nettle.",
        refs: [0, 2],
      },
    ],
  };
  function slug(s) {
    return String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").replace(/^[^a-z]/, "v-$&") || "stop";
  }
  function normalizeBook(doc) {
    for (const r of doc.routes) {
      if (!Array.isArray(r.visits)) continue;
      const rSlug = slug(r.name);
      r.visits = r.visits.map((v, j) => {
        const place = r.stops[j];
        return {
          id: `${rSlug}/${slug(place)}-${j + 1}`,
          place,
          label: place,
          locator: v.locator,
          note: v.note,
          refs: v.refs,
        };
      });
    }
    // Prune any unused sources and remap refs cleanly
    const used = new Set();
    for (const r of doc.routes) {
      for (const idx of (r.refs || [])) used.add(idx);
      for (const v of (r.visits || [])) for (const idx of (v.refs || [])) used.add(idx);
    }
    const kept = doc.sources.map((_, i) => i).filter(i => used.has(i));
    if (kept.length < doc.sources.length) {
      const remap = new Map(kept.map((o, n) => [o, n]));
      doc.sources = kept.map(i => doc.sources[i]);
      for (const r of doc.routes) {
        if (Array.isArray(r.refs)) r.refs = r.refs.filter(i => remap.has(i)).map(i => remap.get(i));
        if (Array.isArray(r.visits)) for (const v of r.visits) if (Array.isArray(v.refs)) v.refs = v.refs.filter(i => remap.has(i)).map(i => remap.get(i));
      }
    }
    return doc;
  }
  writeJSON(path.join(dir, "books/long-01.json"), normalizeBook(long01));

  // --- Book 2: Lake of the Long Sun (#177 Sphigx's Shrine BEFORE vaults; BLOOD STILL ALIVE here!) ---
  const long02 = {
    title: "Lake of the Long Sun",
    series: "The Book of the Long Sun",
    sources: [PRINT.lake, PROOFS.mamelta, PRINT.gateHorn, SEC.ultanBriah, SEC.wikiLongSun, SEC.mbcLake],
    routes: [
      {
        name: "Patera Silk",
        stops: [
          "Sun Street Manteion", "Orchid’s House", "Ayuntamiento", "Viron Gate",
          "Limna", "Sphigx’s Shrine", "Viron Tunnels", "Coldsleep Vaults",
          "Exterior Airlock", "Limna", "Lake Limna",
        ],
        note: "Silk walks from Limna to Sphigx’s Shrine (#177), where the opening floor drops him into the sub-hull tunnels and Coldsleep Vaults; there he rescues awakened Sleeper Mamelta and sees stars through the Exterior Airlock.",
        refs: [0, 1, 5],
        visits: [
          { stop: 0, locator: "Lake · ch. 1", note: "Leaves Sun Street Manteion (where Maytera Rose nears death and passes her prosthetic hand to Maytera Marble).", refs: [0] },
          { stop: 1, locator: "Lake · ch. 2", note: "Confers on Lamp Street as Trivigaunti espionage intensifies.", refs: [0] },
          { stop: 2, locator: "Lake · ch. 3", note: "Faces Viron’s oligarchs at the Ayuntamiento before slipping beyond the walls.", refs: [0] },
          { stop: 3, locator: "Lake · ch. 4", note: "Exits Viron Gate along the retreating bed of Lake Limna.", refs: [0, 5] },
          { stop: 4, locator: "Lake · ch. 5", note: "Reaches Limna on the Pilgrim’s Way, where Oreb points out a man who seems to vanish along the shore.", refs: [0, 5] },
          { stop: 5, locator: "Lake · chs. 6–7", note: "Reaches Sphigx’s Shrine on foot before the vaults: the floor opens beneath him to reveal the sub-hull tunnels (#177).", refs: [0, 5] },
          { stop: 6, locator: "Lake · ch. 8", note: "Descends through the dark sub-hull galleries beneath Viron (where inactive chem Hammerstone lies waiting).", refs: [0] },
          { stop: 7, locator: "Lake · ch. 9", note: "Finds the ancient colonist Mamelta revived from stasis by Mucor inside the Coldsleep Vaults.", refs: [0, 1] },
          { stop: 8, locator: "Lake · ch. 10", note: "Peers through the Exterior Airlock viewport and sees real stars beyond the Whorl’s hull.", refs: [0, 1] },
          { stop: 9, locator: "Lake · ch. 11", note: "Leads Mamelta back out toward Limna’s shore.", refs: [0, 1] },
          { stop: 10, locator: "Lake · chs. 12–13", note: "Crosses Lake Limna’s waters as crisis and Trivigaunti fliers close in on Viron.", refs: [0, 5] },
        ],
      },
      {
        name: "Oreb",
        stops: ["Sun Street Manteion", "Viron Gate", "Limna", "Sphigx’s Shrine", "Viron Tunnels", "Coldsleep Vaults", "Limna", "Lake Limna"],
        note: "Flies out with Silk past Viron Gate along the Pilgrim’s Way, posing the sighting puzzle at Sphigx’s Shrine before darting through the subterranean vaults and out over Lake Limna.",
        refs: [0, 5],
      },
      {
        name: "Mamelta",
        stops: ["Coldsleep Vaults", "Exterior Airlock", "Limna", "Lake Limna"],
        note: "Ancient Sleeper revived from stasis by Mucor; Silk guides her past the Exterior Airlock to Limna and across the lake.",
        refs: [0, 1],
      },
      {
        name: "Auk",
        stops: ["Orilla", "Viron Tunnels", "Viron Gate", "Lake Limna", "Limna"],
        note: "Guided through the sub-hull tunnels by a divine presence, Auk emerges beyond Viron Gate and follows Chenille along the retreating shoreline of Lake Limna (where Chenille’s disputed splash turns out to be a falling flier, not a giant fish).",
        refs: [0, 5],
      },
      {
        name: "Chenille",
        stops: ["Orchid’s House", "Trivigaunte Embassy", "Viron Tunnels", "Viron Gate", "Lake Limna", "Limna"],
        note: "Reports to Trivigaunti handlers before descending into the tunnels, emerging beyond Viron Gate and skirting Lake Limna with Auk.",
        refs: [0, 5],
      },
      {
        name: "Mucor",
        stops: ["Blood’s Villa", "Coldsleep Vaults", "Viron Tunnels", "Sun Street Manteion"],
        note: "Slips free of Blood’s cellar, wakes Mamelta in the Coldsleep Vaults, and flees through the tunnels toward Sun Street.",
        refs: [0, 1],
      },
      {
        name: "Blood",
        stops: ["Blood’s Villa", "Ayuntamiento", "Blood’s Villa"],
        note: "Still alive and dangerous throughout Lake of the Long Sun, Blood maneuvers with Viron’s councilors and hunts his escaped prisoner Mucor while Musk prowls Orilla; Blood’s fatal clash with Silk occurs later in Caldé of the Long Sun.",
        refs: [0, 2],
      },
      {
        name: "Maytera Marble",
        stops: ["Sun Street Manteion", "Blood’s Villa", "Sun Street Manteion"],
        note: "After human sibyl Maytera Rose dies at Sun Street, chem Maytera Marble receives Rose’s replacement hand and parts, carrying unsettling echoes of Rose’s memories.",
        refs: [0, 2],
      },
      {
        name: "Maytera Mint",
        stops: ["Sun Street Manteion", "Grand Manteion"],
        note: "Roused by the gathering storm in Viron, the shy human bio sibyl climbs to the Grand Manteion as unrest spreads across the city.",
        refs: [0, 2],
      },
      {
        name: "Patera Incus",
        stops: ["Grand Manteion", "Viron Tunnels"],
        note: "Sympathetic priest who descends beneath Viron and repairs the dormant chem soldier Hammerstone inside his subterranean vault.",
        refs: [0, 2],
      },
      {
        name: "Patera Quetzal",
        stops: ["Grand Manteion", "Ayuntamiento", "Viron Gate"],
        note: "The concealed inhumu Prolocutor intrigues among Viron’s oligarchs as Coadjutor Remora struggles to hold civic order.",
        refs: [0, 2],
      },
      {
        name: "Dr. Crane",
        stops: ["Blood’s Villa", "Trivigaunte Embassy"],
        note: "Coordinates foreign espionage between Blood’s estate and the Trivigaunte Embassy while Lemur is destroyed in the intrigue.",
        refs: [0, 2],
      },
    ],
  };
  writeJSON(path.join(dir, "books/long-02.json"), normalizeBook(long02));

  // --- Book 3: Caldé of the Long Sun (#178 Shared Limna boat -> Cavern Quay -> Tunnels; BLOOD DIES HERE!) ---
  const long03 = {
    title: "Caldé of the Long Sun",
    series: "The Book of the Long Sun",
    sources: [PRINT.calde, PROOFS.gulo, PROOFS.alambrera, PRINT.gateHorn, SEC.wikiLongSun, SEC.mbcCalde],
    routes: [
      {
        name: "Patera Silk",
        stops: ["Lake Limna", "Limna Cavern Quay", "Viron Tunnels", "Caldé’s Palace", "Grand Manteion", "Ayuntamiento", "Viron Gate", "Trivigaunte Airship"],
        note: "Returning across Lake Limna to Viron, Silk is acclaimed Caldé of Viron in defiance of the Ayuntamiento, confronts and slays Blood during the siege at Caldé’s Palace (chs. 12–13), and ascends with Hyacinth and Oreb onto General Saba’s unnamed Trivigaunte airship.",
        refs: [0, 1, 2, 5],
        visits: [
          { stop: 0, locator: "Caldé · ch. 1", note: "Crosses Lake Limna’s waters as Scylla’s talus works the western shore.", refs: [0] },
          { stop: 1, locator: "Caldé · ch. 1", note: "Enters the west-shore cavern quay beneath the cliffs before climbing back into Viron.", refs: [0] },
          { stop: 2, locator: "Caldé · chs. 2–3", note: "Moves through the subterranean Viron Tunnels as insurrection breaks out above.", refs: [0, 1] },
          { stop: 3, locator: "Caldé · chs. 4–13", note: "Acclaimed Caldé of Viron; during the city siege, Silk confronts Blood at Caldé’s Palace and strikes the crime lord down (Blood dies here in Caldé, chs. 12–13).", refs: [0, 2, 5] },
          { stop: 4, locator: "Caldé · ch. 6", note: "Rallies clergy and citizens at the Grand Manteion against the oligarchs.", refs: [0] },
          { stop: 5, locator: "Caldé · ch. 9", note: "Defies the crumbling Ayuntamiento while Trivigaunte airships loom overhead.", refs: [0] },
          { stop: 6, locator: "Caldé · ch. 15", note: "Exits past Viron Gate under parley with Hyacinth and Oreb.", refs: [0] },
          { stop: 7, locator: "Caldé · ch. 16", note: "Taken aboard General Saba’s unnamed Trivigaunte dirigible hovering above Viron.", refs: [0, 5] },
        ],
      },
      {
        name: "Blood",
        stops: ["Blood’s Villa", "Caldé’s Palace"],
        note: "Viron’s crime lord marches from his walled estate to confront Silk at Caldé’s Palace during the siege, where Silk kills him (chs. 12–13)—his death in Caldé of the Long Sun, not Lake.",
        refs: [0, 2, 5],
        visits: [
          { stop: 0, locator: "Caldé · ch. 10", note: "Mobilizes his faction at Blood’s hilltop villa during the siege of Viron.", refs: [0] },
          { stop: 1, locator: "Caldé · chs. 12–13", note: "Confronts Silk at Caldé’s Palace and is struck down and killed by Silk.", refs: [0, 2, 5] },
        ],
      },
      {
        name: "Auk",
        stops: ["Limna", "Lake Limna", "Limna Cavern Quay", "Viron Tunnels", "Orilla"],
        note: "Shares the ch. 1 boat crossing of Lake Limna with Chenille and Oreb (#178); at the west-shore cavern quay, Scylla’s talus transfers them into the Viron Tunnels without passing Viron Gate.",
        refs: [0, 1],
        visits: [
          { stop: 0, locator: "Caldé · ch. 1", note: "Embarks from Limna with Chenille and injured Oreb.", refs: [0] },
          { stop: 1, locator: "Caldé · ch. 1", note: "Rows across Lake Limna in the shared crossing toward the western cliffs.", refs: [0] },
          { stop: 2, locator: "Caldé · ch. 1", note: "Reaches Limna Cavern Quay, where Oreb flutters to Auk’s shoulder and Scylla’s talus transfers them into the tunnel mouth (#178).", refs: [0] },
          { stop: 3, locator: "Caldé · chs. 2–5", note: "Navigates the subterranean Viron Tunnels into the besieged city.", refs: [0, 1] },
          { stop: 4, locator: "Caldé · ch. 11", note: "Rallies Orilla’s underworld against the oligarchs and foreign invaders.", refs: [0] },
        ],
      },
      {
        name: "Chenille",
        stops: ["Limna", "Lake Limna", "Limna Cavern Quay", "Viron Tunnels", "Sun Street Manteion"],
        note: "Shares the ch. 1 Lake Limna boat crossing with Auk and Oreb, transferring via Scylla’s talus at Limna Cavern Quay straight into the Viron Tunnels (#178).",
        refs: [0, 1],
      },
      {
        name: "Oreb",
        stops: ["Limna", "Lake Limna", "Limna Cavern Quay", "Viron Tunnels", "Caldé’s Palace", "Viron Gate", "Trivigaunte Airship"],
        note: "Shares the ch. 1 boat crossing across Lake Limna—flapping his injured wing to Auk’s shoulder at the cavern quay (#178)—rejoins Caldé Silk at the palace, and flies onto the Trivigaunte airship.",
        refs: [0, 5],
      },
      {
        name: "Maytera Mint",
        stops: ["Sun Street Manteion", "Grand Manteion", "Blood’s Villa", "Viron Tunnels"],
        note: "Ridden by Echidna’s martial fire as General Mint, the human bio sibyl marches citizen rebels from Sun Street and the Grand Manteion through Blood’s Villa into the subterranean Viron Tunnels alongside Remora, Incus, and Hammerstone.",
        refs: [0, 1, 5],
      },
      {
        name: "Hammerstone",
        stops: ["Viron Tunnels", "Blood’s Villa", "Viron Tunnels"],
        note: "Repaired by Patera Incus, the armored chem soldier serves as General Mint’s vanguard beneath Blood’s Villa and weds Maytera Marble underground.",
        refs: [0, 1],
      },
      {
        name: "Maytera Marble",
        stops: ["Sun Street Manteion", "Blood’s Villa", "Viron Tunnels"],
        note: "Leaves Sun Street to find Mucor, joins Mint’s and Incus’s column beneath Blood’s Villa, and meets Hammerstone in the tunnels.",
        refs: [0, 3],
      },
      {
        name: "Patera Remora",
        stops: ["Grand Manteion", "Blood’s Villa", "Viron Tunnels"],
        note: "Trapped underground alongside General Mint’s rebels and Patera Incus during the siege of Viron.",
        refs: [0, 1],
      },
      {
        name: "Hyacinth",
        stops: ["Orchid’s House", "Caldé’s Palace", "Viron Gate", "Trivigaunte Airship"],
        note: "Leaves Lamp Street to join Caldé Silk at the palace as his beloved and ascends beside him onto General Saba’s airship.",
        refs: [0, 5],
      },
      {
        name: "General Saba",
        stops: ["Trivigaunte", "Trivigaunte Airship", "Viron Gate", "Trivigaunte Airship"],
        note: "Commands the unnamed Trivigaunte military dirigible intervening over Viron and brings Caldé Silk aboard.",
        refs: [0, 5],
      },
      {
        name: "Horn & Nettle",
        stops: ["Sun Street Manteion", "Caldé’s Palace", "Viron Gate"],
        note: "Horn and his devoted wife Nettle endure the street fighting in Viron, serve Silk’s cause, and prepare for the coming Exodus.",
        refs: [0, 3],
      },
      {
        name: "Patera Quetzal",
        stops: ["Grand Manteion", "Ayuntamiento", "Viron Tunnels"],
        note: "The concealed inhumu Prolocutor intrigues among Viron’s councilors and stalks the dark subterranean passages.",
        refs: [0, 3],
      },
    ],
  };
  writeJSON(path.join(dir, "books/long-03.json"), normalizeBook(long03));

  // --- Book 4: Exodus from the Long Sun (#179 Quetzal's Last Advice: Blue vs. Green) ---
  const long04 = {
    title: "Exodus from the Long Sun",
    series: "The Book of the Long Sun",
    sources: [PRINT.exodus, PROOFS.gulo, PRINT.gateHorn, SEC.ultanAugur, SEC.wikiLongSun, SEC.mbcExodus],
    routes: [
      {
        name: "Patera Silk",
        stops: ["Trivigaunte Airship", "Mainframe", "Lander Bays", "Mainframe"],
        note: "Ascends aboard Saba’s airship to Mainframe at the East Pole, confronts Pas and the dying gods of Heaven, oversees the Exodus at the Lander Bays, and stays behind aboard the Whorl with Hyacinth.",
        refs: [0, 2, 5],
        visits: [
          { stop: 0, locator: "Exodus · chs. 1–4", note: "Rides General Saba’s airship upward through the interior sky with Hyacinth and Oreb.", refs: [0] },
          { stop: 1, locator: "Exodus · chs. 5–11", note: "Enters Mainframe’s crystal core and uncovers Pas’s long-planned Exodus to Blue and Green.", refs: [0, 2] },
          { stop: 2, locator: "Exodus · chs. 12–16", note: "Guides Viron’s evacuees into the East Pole Lander Bays while Quetzal is unmasked and slain.", refs: [0, 5] },
          { stop: 3, locator: "Exodus · chs. 17–18", note: "Remains aboard the darkening Whorl with Hyacinth as the landers depart.", refs: [0, 5] },
        ],
      },
      {
        name: "Horn & Nettle (Blue Exodus)",
        stops: ["Viron Gate", "Lander Bays", "Exit Windows"],
        note: "Quetzal’s Last Advice (#179): dying inhumu Quetzal urges the settlers toward Green (an interpretation sees prey for his kind), but Horn, Nettle, Remora, Maytera Marble, and Mucor reject Green and their lander’s monitor carries them down to Blue.",
        refs: [0, 2, 5],
        visits: [
          { stop: 0, locator: "Exodus · ch. 12", note: "Horn, Nettle, and Viron’s refugees march east from Viron Gate toward the launch cradles.", refs: [0] },
          { stop: 1, locator: "Exodus · ch. 15", note: "Board an Exodus lander alongside Remora, Marble, and Mucor.", refs: [0] },
          { stop: 2, locator: "Exodus · chs. 17–18", note: "Quetzal’s Last Advice rejected: Horn’s lander exits through the windows bound for Blue, not Green (#179).", refs: [0, 5] },
        ],
      },
      {
        name: "Auk & Chenille (Green Exodus)",
        stops: ["Viron Tunnels", "Coldsleep Vaults", "Lander Bays", "Exit Windows"],
        note: "Leading thieves and awakened Sleepers through the sub-hull vaults to the Lander Bays, Auk and Chenille depart through the Exit Windows directly toward Green’s jungles (without rejecting Quetzal’s advice, #179).",
        refs: [0, 2, 5],
        visits: [
          { stop: 0, locator: "Exodus · ch. 9", note: "Auk and Chenille guide thieves and survivors through the subterranean galleries.", refs: [0] },
          { stop: 1, locator: "Exodus · ch. 11", note: "Gather awakened Sleepers from the Coldsleep Vaults beneath the hull.", refs: [0] },
          { stop: 2, locator: "Exodus · ch. 15", note: "Reach the East Pole Lander Bays and board a descent craft.", refs: [0] },
          { stop: 3, locator: "Exodus · ch. 17", note: "Depart through the Exit Windows bound for Green’s jungles (#179).", refs: [0, 5] },
        ],
      },
      {
        name: "Oreb",
        stops: ["Trivigaunte Airship", "Mainframe", "Lander Bays", "Exit Windows"],
        note: "Accompanies Silk to Mainframe and slips out with the Exodus landers toward Blue.",
        refs: [0, 5],
      },
      {
        name: "Hyacinth",
        stops: ["Trivigaunte Airship", "Mainframe", "Lander Bays", "Mainframe"],
        note: "Rides the airship to Mainframe with Silk and refuses to board the descent landers, binding both of them to the Whorl.",
        refs: [0, 5],
      },
      {
        name: "Maytera Mint",
        stops: ["Blood’s Villa", "Viron Tunnels", "Caldé’s Palace", "Grand Manteion"],
        note: "Escaping capture beneath Blood’s ruined villa, General Mint returns to the palace and remains aboard the Whorl as Silk’s successor Caldé.",
        refs: [0, 2],
      },
      {
        name: "Patera Remora & Maytera Marble",
        stops: ["Viron Tunnels", "Grand Manteion", "Viron Gate", "Lander Bays", "Exit Windows"],
        note: "Emerge from the tunnels with Mucor and Patera Incus to guide Viron’s surviving clergy east to the Lander Bays and down to Blue (leaving Marble’s husband Hammerstone and half-finished chem daughter Olivine aboard the Whorl).",
        refs: [0, 2, 5],
      },
      {
        name: "Hammerstone",
        stops: ["Viron Tunnels", "Viron Gate", "Mainframe"],
        note: "After wedding Maytera Marble and co-creating Olivine, the chem soldier remains aboard the Whorl’s mechanical levels as the Exodus departs.",
        refs: [0, 2],
      },
      {
        name: "Patera Quetzal",
        stops: ["Viron Tunnels", "Viron Gate", "Trivigaunte Airship"],
        note: "Unmasked at last as a winged blood-drinking inhumu from Green, the former Prolocutor is slain during the Exodus upheaval after offering his parting counsel.",
        refs: [0, 5],
      },
    ],
  };
  writeJSON(path.join(dir, "books/long-04.json"), normalizeBook(long04));

  // --- Book 5: Return to the Whorl (Silkhorn's return inside the darkening cylinder) ---
  const short03 = {
    title: "Return to the Whorl",
    series: "The Book of the Short Sun · Whorl Arc",
    sources: [PRINT.returnWhorl, PROOFS.kraitEnd, PRINT.gateHorn, SEC.propagule, SEC.fakeGeek, SEC.bookOfSilk],
    routes: [
      {
        name: "Silkhorn",
        stops: ["Viron Gate", "Sun Street Manteion", "Caldé’s Palace", "Blood’s Villa", "Mountains That Look at Mountains", "West Pole", "Lander Bays", "Exit Windows"],
        note: "After Horn’s fatal wound on Green, Silkhorn revisits silent Sun Street and Caldé Bison’s palace (where Olivine still lives), treks west with Oreb, blind Pig, and Hound past the Mountains That Look at Mountains to the West Pole, and returns to Blue.",
        refs: [0, 1, 3, 4],
        visits: [
          { stop: 0, locator: "Return · ch. 7", note: "Re-enters ruined Old Viron past Viron Gate inside the darkening cylinder.", refs: [0] },
          { stop: 1, locator: "Return · ch. 8", note: "Revisits the quiet, echoing Sun Street Manteion of Silk’s youth.", refs: [0] },
          { stop: 2, locator: "Return · ch. 9", note: "Visits Caldé’s Palace, where Bison now rules after Maytera Mint and Marble’s half-finished chem daughter Olivine lives on.", refs: [0, 5] },
          { stop: 3, locator: "Return · ch. 10", note: "Passes Blood’s ruined hillside villa where Mucor’s astral warnings reach from Blue.", refs: [0] },
          { stop: 4, locator: "Return · chs. 12–14", note: "Treks west across the Mountains That Look at Mountains with Oreb, blind Pig, and Hound.", refs: [0, 3] },
          { stop: 5, locator: "Return · ch. 15", note: "Reaches the cold West Pole emitter near the far end-cap.", refs: [0, 4] },
          { stop: 6, locator: "Return · ch. 17", note: "Old Viron’s authorities arrange descent passage at the East Pole Lander Bays.", refs: [0] },
          { stop: 7, locator: "Return · ch. 18", note: "Exits back toward Blue (and Gaon) as the narrative frame converges on the Blanko scroll.", refs: [0, 1] },
        ],
      },
      {
        name: "Oreb",
        stops: ["Viron Gate", "Sun Street Manteion", "Blood’s Villa", "Mountains That Look at Mountains", "West Pole", "Lander Bays", "Exit Windows"],
        note: "The aged night chough flies back through the dim cylinder beside Silkhorn from Old Viron to the West Pole and out again toward Blue.",
        refs: [0, 3],
      },
      {
        name: "Pig & Hound",
        stops: ["Viron Gate", "Blood’s Villa", "Caldé’s Palace", "Mountains That Look at Mountains", "West Pole"],
        note: "Massive blind Pig (subtly linked to Silk’s own Mainframe aspect) and Endroad shopkeeper Hound accompany Silkhorn and Oreb through ruined Viron toward the West Pole.",
        refs: [0, 3, 4],
      },
      {
        name: "Hammerstone",
        stops: ["Viron Tunnels", "Viron Gate", "Mainframe"],
        note: "Remaining aboard the aging Whorl beside Olivine’s memory, Hammerstone keeps watch across the mechanical decks.",
        refs: [0, 5],
      },
      {
        name: "Mucor (Astral Warning)",
        stops: ["Blood’s Villa", "Sun Street Manteion"],
        note: "From Mucor’s Rock on Blue, Mucor projects her spirit back into Blood’s ruined estate and the Sun Street chapterhouse.",
        refs: [0, 2],
      },
    ],
  };
  writeJSON(path.join(dir, "books/short-03.json"), normalizeBook(short03));
}

module.exports = { buildWhorl };
