"use strict";
const fs = require("fs");
const path = require("path");
const { PRINT, PROOFS, SEC } = require("./citations");

function writeJSON(p, obj) {
  fs.writeFileSync(p, JSON.stringify(obj, null, 2) + "\n", "utf8");
}

function round1(v) {
  return Math.round(v * 10) / 10;
}

function chamferRect(pts, c = 1.6) {
  const xs = pts.map(p => p[0]);
  const ys = pts.map(p => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs);
  const y0 = Math.min(...ys), y1 = Math.max(...ys);
  return [
    [round1(x0 + c), round1(y0)],
    [round1(x1 - c), round1(y0)],
    [round1(x1), round1(y0 + c)],
    [round1(x1), round1(y1 - c)],
    [round1(x1 - c), round1(y1)],
    [round1(x0 + c), round1(y1)],
    [round1(x0), round1(y1 - c)],
    [round1(x0), round1(y0 + c)],
  ];
}

function vaultedPier(x0, x1, yTop, yBot, springY = 892, spread = 18) {
  // Symmetrical masonry pier + concave quarter-ellipse vault spandrels left and right
  const ry = springY - yTop;
  const steps = 5;
  const rightHaunch = [];
  for (let i = 1; i <= steps; i++) {
    // Center at (x1 + spread, springY): sweeps from (x1 + spread, yTop) down to (x1, springY)
    const t = ((steps - i) / steps) * (Math.PI / 2);
    rightHaunch.push([
      round1((x1 + spread) - spread * Math.cos(t)),
      round1(springY - ry * Math.sin(t)),
    ]);
  }
  const leftHaunch = [];
  for (let i = 0; i < steps; i++) {
    // Center at (x0 - spread, springY): sweeps from (x0, springY) up to (x0 - spread, yTop)
    const t = (i / steps) * (Math.PI / 2);
    leftHaunch.push([
      round1((x0 - spread) + spread * Math.cos(t)),
      round1(springY - ry * Math.sin(t)),
    ]);
  }
  return [
    [round1(x0 - spread), round1(yTop)],
    [round1(x1 + spread), round1(yTop)],
    ...rightHaunch,
    [round1(x1), round1(yBot)],
    [round1(x0), round1(yBot)],
    ...leftHaunch,
  ];
}

function buildWhorl(repo) {
  const dir = path.join(repo, "data/solar-whorl");

  // =========================================================================
  // 1. ARCHITECTURAL CUTAWAY GEOMETRY FROM whorl-base.json (f8781f97~1)
  //    Preserves the full engraved cutaway: 22 architectural objects, 2 vessels,
  //    8 clouds, 7 strata, RADIAL axis gauge, longitudinal cylinder + transverse
  //    end-cap key + enlarged Viron hillside & vaulted subterranean tunnels.
  //    Refinements:
  //      - Rename shrine object label to Sphigx's Shrine
  //      - Chamfer the 12 Coldsleep Vault stasis pods into 8-vertex cryo-capsules
  //      - Upgrade the 9 plain tunnel piers into vaulted masonry pier-arches
  //      - Open the flooded west-shore Limna Cavern Quay into Viron Tunnels
  //      - Add faceted rock relief onto Mountains That Look at Mountains
  // =========================================================================
  const base = JSON.parse(fs.readFileSync(path.join(__dirname, "whorl-base.json"), "utf8"));

  const objects = base.objects.map(o =>
    o.label === "Scylla’s Shrine" ? { ...o, label: "Sphigx’s Shrine" } : { ...o }
  );

  // Refine structures in place while preserving exact layer paint order
  const structures = [];
  for (let i = 0; i < base.structures.length; i++) {
    const s = base.structures[i];
    if (i >= 39 && i <= 50) {
      // 12 Coldsleep Vault cryo-capsules (8-vertex chamfered steel pods)
      structures.push({ ...s, points: chamferRect(s.points, 1.6) });
      continue;
    }
    if (i === 74) {
      // Extend Viron Tunnels gallery west to x = 42 for the flooded Limna Cavern Quay
      structures.push({
        ...s,
        points: [[42, 876], [1020, 876], [1020, 918], [42, 918]],
      });
      // Flooded subterranean quay pool + stone landing step + arched cavern water-gate
      structures.push({
        kind: "water",
        points: [[42, 898], [94, 898], [98, 904], [98, 918], [42, 918], [42, 904]],
      });
      structures.push({
        kind: "masonry",
        points: [[92, 904], [122, 904], [122, 918], [96, 918], [96, 908], [92, 908]],
      });
      structures.push({
        kind: "masonry",
        points: [
          [42, 876], [96, 876], [96, 884], [88, 882], [78, 880], [66, 880],
          [56, 882], [48, 886], [42, 894],
        ],
      });
      continue;
    }
    if (i >= 75 && i <= 83) {
      // Vaulted masonry pier + arched spandrel haunches
      const xs = s.points.map(p => p[0]);
      const x0 = Math.min(...xs), x1 = Math.max(...xs);
      structures.push({ ...s, points: vaultedPier(x0, x1, 876, 916, 890, 18) });
      continue;
    }
    structures.push({ ...s });
    if (i === 9) {
      // Add warm engraved shadow facets onto Mountains That Look at Mountains (lower & inverted)
      structures.push(
        { kind: "foundation", tint: "#b89f72", points: [[218, 336], [232, 352], [236, 408], [212, 394]] },
        { kind: "foundation", tint: "#b89f72", points: [[254, 326], [276, 356], [282, 422], [248, 422]] },
        { kind: "foundation", tint: "#b89f72", points: [[298, 338], [322, 378], [344, 396], [364, 422], [312, 422]] },
        { kind: "foundation", tint: "#b89f72", points: [[218, 180], [236, 164], [238, 108], [212, 122]] },
        { kind: "foundation", tint: "#b89f72", points: [[258, 188], [284, 154], [282, 94], [248, 94]] },
        { kind: "foundation", tint: "#b89f72", points: [[312, 168], [342, 126], [364, 94], [316, 94]] },
      );
    }
  }

  // Update the tunnel deck/wall lines to match the western Limna Cavern Quay extension (x = 42)
  const lines = base.lines.map((l, i) => {
    if (i === 59) return { ...l, points: [[42, 876], [1020, 876]] };
    if (i === 60) return { ...l, points: [[42, 918], [1020, 918]] };
    if (i === 61) return { ...l, points: [[42, 876], [42, 918]] };
    if (i === 63) return { ...l, points: [[124, 912], [1012, 912]] };
    return { ...l };
  });

  // Verify zero micro-primitive stuffing before emitting
  const structCount = structures.length;
  const microRect4 = structures.filter(s => {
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
    chart: base.chart,
    allEstimated: true,
    brief: "docs/briefs/memory.md#solar-cycle",
    horizon: base.horizon,
    cartouche: base.cartouche,
    scale: { label: "CYLINDER & VIRON CUTAWAY · ESTIMATED" },
    note:
      "Longitudinal cutaway of Typhon’s cylindrical generation starship (the Whorl), transverse end-cap ring key, and enlarged Viron hillside and vaulted sub-surface tunnels. " +
      "Inside the hull, the axial Long Sun plasma rod and rotating Shade Bar illuminate inverted Skylands above and Viron, retreating Lake Limna (with Sphigx’s Shrine opening to the sub-hull vaults and the flooded west-shore Limna Cavern Quay), Trivigaunte, Mainframe, and the East Pole Lander Bays below. " +
      "Blood dies at Caldé’s Palace in Caldé of the Long Sun (never in Lake), and Quetzal’s Last Advice at the Exit Windows separates Horn’s Blue landing from Auk’s Green departure.",
    sources: geoSources,
    panels: base.panels,
    strata: base.strata,
    axis: base.axis,
    vessels: base.vessels,
    clouds: base.clouds,
    objects,
    structures,
    lines,
  };
  writeJSON(path.join(dir, "geography.json"), geography);

  // =========================================================================
  // 3. places.json (all 16 core settlements visited; 8 secondary route stops
  //    in estimates to keep the 1x resting plate crisp; full architectural titles
  //    including Grandecitta & Palatine + 15 zoom-in details)
  // =========================================================================
  const places = {
    settlements: {
      "West Pole": [192, 258, 0, -28, 1],
      "Mountains That Look at Mountains": [268, 356, 12, -24],
      "Viron Gate": [434, 398, 0, -34, 1],
      "Lake Limna": [628, 434, 0, -22, 1],
      "Limna": [748, 412, 12, 4],
      "Trivigaunte": [972, 398, 0, -28, 1],
      "Mainframe": [1188, 258, -48, -22, 1],
      "Lander Bays": [1256, 344, 12, 50, 1],
      "Orilla": [142, 834, 0, -24],
      "Sun Street Manteion": [264, 804, 0, -68, 1],
      "Orchid’s House": [428, 784, 0, -44],
      "Blood’s Villa": [624, 704, 0, -48, 1],
      "Grand Manteion": [746, 672, 0, -64, 1],
      "Ayuntamiento": [848, 696, 0, -46, 1],
      "Caldé’s Palace": [938, 668, 0, -56, 1],
      "Viron Tunnels": [540, 896, 16, 4, 1],
    },
    estimates: {
      "Sphigx’s Shrine": [528, 414],
      "Coldsleep Vaults": [532, 466],
      "Exterior Airlock": [656, 480],
      "Trivigaunte Airship": [842, 316],
      "Exit Windows": [1324, 258],
      "Palaestra": [340, 820],
      "Trivigaunte Embassy": [1014, 730],
      "Limna Cavern Quay": [64, 896],
    },
    titles: {
      "The Whorl · Longitudinal Cylinder Cutaway": [674, 28, 0, 12.5, "tier"],
      "Grandecitta": [630, 158, 0, 10.2, "region"],
      "Inverted Skylands": [864, 146, 0, 10.5, "tier"],
      "Long Sun Plasma Tube": [674, 232, 0, 10.2, "chamber"],
      "Airship Lanes": [916, 288, 0, 10.2, "region"],
      "Sub-Hull Vaults & Airlock": [592, 504, 0, 9.2, "chamber"],
      "East Pole Launch Cone": [1292, 70, 0, 9.4, "tier"],
      "Viron · Hillside & Sub-Surface Cutaway": [248, 550, 0, 12.2, "tier"],
      "Sun Street Quarter": [278, 696, 0, 9.6, "region"],
      "Palatine": [520, 722, 0, 9.4, "region"],
      "Civic & Ecclesiastical Crown": [846, 566, 0, 10.4, "region"],
      "Transverse End-Cap Key": [1224, 548, 0, 11.2, "tier"],
      "Skylands": [1224, 624, 0, 8.2, "chamber"],
      "Long Sun": [1224, 694, 0, 8.0, "chamber"],
      "Viron · Limna": [1224, 728, 0, 8.0, "chamber"],
    },
    details: {
      "Shade Bar (Nightside Screen)": { at: [472, 241], minZoom: 1.65, kind: "landmark", offset: [0, -10] },
      "Sacred Window Hospital": { at: [196, 280], minZoom: 1.75, kind: "landmark", offset: [10, 4] },
      "West Pole Emitter": { at: [216, 258], minZoom: 1.85, kind: "station", offset: [0, 16] },
      "East Pole Emitter": { at: [1134, 258], minZoom: 1.85, kind: "station", offset: [0, 16] },
      "Sphigx’s Shrine (Tunnel Drop)": { at: [528, 414], minZoom: 1.55, kind: "ruin", offset: [0, -12] },
      "Coldsleep Stasis Pods": { at: [532, 466], minZoom: 1.6, kind: "station", offset: [0, -12] },
      "Exterior Airlock Viewport": { at: [656, 480], minZoom: 1.65, kind: "station", offset: [12, 4] },
      "Trivigaunte Mooring Mast": { at: [1023, 352], minZoom: 1.7, kind: "port", offset: [9, 3] },
      "Lander 1st & 17 Cradles": { at: [1264, 321], minZoom: 1.75, kind: "station", offset: [-9, -8] },
      "Quetzal’s Advice: Blue vs. Green": { at: [1316, 286], minZoom: 1.6, kind: "landmark", offset: [-12, 10] },
      "Mucor’s Cellar": { at: [616, 768], minZoom: 1.6, kind: "ruin", offset: [10, 3] },
      "Lamp Street": { at: [430, 804], minZoom: 1.75, kind: "town", offset: [0, 12] },
      "Shrunken Limna Shore": { at: [58, 862], minZoom: 1.75, kind: "port", offset: [0, -12] },
      "Cavern Quay (Scylla’s Talus)": { at: [72, 896], minZoom: 1.55, kind: "port", offset: [12, 4] },
      "Hammerstone’s Vault": { at: [786, 896], minZoom: 1.6, kind: "ruin", offset: [0, -12] },
      "Sacred Window Apse": { at: [746, 688], minZoom: 1.9, kind: "landmark", offset: [10, 3] },
    },
    regions: {
      "Sun Street & Orilla": [18, 690, 470, 256],
      "Palatine & Civic Core": [468, 560, 586, 386],
      "Viron (Enlarged Cutaway)": [14, 526, 1044, 422],
      "West Pole & Mountains": [20, 24, 380, 486],
      "Viron & Lake Limna": [340, 190, 456, 322],
      "Trivigaunte & Airship Lanes": [700, 170, 410, 340],
      "Mainframe & Lander Bays": [1060, 30, 326, 480],
      "The Whorl (Longitudinal)": [14, 14, 1372, 502],
    },
    within: {},
  };
  writeJSON(path.join(dir, "places.json"), places);

  // =========================================================================
  // 4. passages.json (clean portal arcs across y = 520 between upper cylinder
  //    & lower Viron cutaway, plus #177 Sphigx's Shrine -> Viron Tunnels and
  //    #178 Lake Limna -> Limna Cavern Quay -> Viron Tunnels)
  // =========================================================================
  const passages = [
    // Cross-panel portals (Upper Whorl <-> Lower Viron Cutaway across y = 520)
    { from: "Viron Gate", to: "Sun Street Manteion", via: [[362, 508], [308, 628]], mode: "portal" },
    { from: "Viron Gate", to: "Caldé’s Palace", via: [[496, 514], [748, 582]], mode: "portal" },
    { from: "Viron Gate", to: "Viron Tunnels", via: [[456, 518], [504, 712]], mode: "portal" },
    { from: "Viron Gate", to: "Blood’s Villa", via: [[478, 514], [556, 608]], mode: "portal" },
    { from: "Viron Gate", to: "Ayuntamiento", via: [[488, 514], [692, 594]], mode: "portal" },
    { from: "Viron Gate", to: "Grand Manteion", via: [[482, 514], [634, 596]], mode: "portal" },
    { from: "Viron Gate", to: "Orilla", via: [[338, 514], [218, 668]], mode: "portal" },
    { from: "Viron Tunnels", to: "Coldsleep Vaults", via: [[486, 738], [492, 540]], mode: "portal" },
    { from: "Sphigx’s Shrine", to: "Viron Tunnels", via: [[528, 516], [534, 720]], mode: "portal" },
    { from: "Lake Limna", to: "Limna Cavern Quay", via: [[440, 518], [116, 740]], mode: "portal" },
    { from: "Blood’s Villa", to: "Coldsleep Vaults", via: [[584, 596], [552, 518]], mode: "portal" },
    { from: "Blood’s Villa", to: "Trivigaunte Airship", via: [[706, 558], [784, 434]], mode: "portal" },
    { from: "Blood’s Villa", to: "Mountains That Look at Mountains", via: [[478, 578], [346, 444]], mode: "portal" },
    { from: "Caldé’s Palace", to: "Mountains That Look at Mountains", via: [[640, 544], [358, 436]], mode: "portal" },
    { from: "Blood’s Villa", to: "West Pole", via: [[412, 536], [268, 386]], mode: "portal" },
    // Upper cylinder routes
    { from: "Coldsleep Vaults", to: "Exterior Airlock", via: [[598, 470]], mode: "land" },
    { from: "Exterior Airlock", to: "Viron Gate", via: [[560, 456], [462, 436]], mode: "land" },
    { from: "Exterior Airlock", to: "Limna", via: [[712, 464]], mode: "land" },
    { from: "Coldsleep Vaults", to: "Limna", via: [[640, 458]], mode: "land" },
    { from: "Viron Gate", to: "Limna", via: [[588, 412]], mode: "land" },
    { from: "Viron Gate", to: "Lake Limna", via: [[524, 418]], mode: "land" },
    { from: "Limna", to: "Lake Limna", via: [[694, 424]], mode: "sea" },
    { from: "Limna", to: "Sphigx’s Shrine", via: [[638, 410]], mode: "land" },
    { from: "Lake Limna", to: "Sphigx’s Shrine", via: [[574, 426]], mode: "sea" },
    { from: "Sphigx’s Shrine", to: "Viron Gate", via: [[482, 406]], mode: "land" },
    { from: "Viron Gate", to: "Trivigaunte Airship", via: [[584, 344], [724, 322]], mode: "air" },
    { from: "Trivigaunte", to: "Trivigaunte Airship", via: [[946, 354], [898, 328]], mode: "air" },
    { from: "Trivigaunte Airship", to: "Mainframe", via: [[982, 294], [1100, 274]], mode: "air" },
    { from: "Trivigaunte Airship", to: "Lander Bays", via: [[1018, 332], [1156, 342]], mode: "air" },
    { from: "Mainframe", to: "Lander Bays", via: [[1224, 304]], mode: "land" },
    { from: "Lander Bays", to: "Exit Windows", via: [[1296, 304]], mode: "air" },
    { from: "Viron Gate", to: "Lander Bays", via: [[728, 396], [1082, 390]], mode: "land" },
    { from: "Viron Gate", to: "Mainframe", via: [[796, 380], [1096, 330]], mode: "land" },
    { from: "Coldsleep Vaults", to: "Lander Bays", via: [[846, 444], [1142, 416]], mode: "land" },
    { from: "Viron Gate", to: "Mountains That Look at Mountains", via: [[352, 384]], mode: "land" },
    { from: "Mountains That Look at Mountains", to: "West Pole", via: [[224, 312]], mode: "land" },
    { from: "West Pole", to: "Mainframe", via: [[542, 296], [890, 294]], mode: "air" },
    { from: "West Pole", to: "Lander Bays", via: [[584, 342], [978, 356]], mode: "air" },
    // Lower Viron hillside & vaulted tunnel routes
    { from: "Limna Cavern Quay", to: "Viron Tunnels", via: [[260, 896]], mode: "land" },
    { from: "Palaestra", to: "Sun Street Manteion", via: [[302, 814]], mode: "land" },
    { from: "Sun Street Manteion", to: "Orilla", via: [[202, 822]], mode: "land" },
    { from: "Sun Street Manteion", to: "Viron Tunnels", via: [[264, 858], [392, 892]], mode: "land" },
    { from: "Blood’s Villa", to: "Viron Tunnels", via: [[616, 810]], mode: "land" },
    { from: "Grand Manteion", to: "Viron Tunnels", via: [[744, 804]], mode: "land" },
    { from: "Ayuntamiento", to: "Viron Tunnels", via: [[846, 816]], mode: "land" },
    { from: "Caldé’s Palace", to: "Viron Tunnels", via: [[938, 808], [768, 892]], mode: "land" },
    { from: "Orilla", to: "Viron Tunnels", via: [[146, 874], [320, 896]], mode: "land" },
    { from: "Orchid’s House", to: "Viron Tunnels", via: [[428, 848], [478, 892]], mode: "land" },
    { from: "Trivigaunte Embassy", to: "Viron Tunnels", via: [[980, 836], [834, 896]], mode: "land" },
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
          { stop: 4, locator: "Nightside · chs. 8–9", note: "Back at Sun Street Manteion, Silk and Dr. Crane discover Oreb still alive; Crane splints the chough’s injured wing.", refs: [0, 3] },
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
        note: "Silk walks from Limna to Sphigx’s Shrine, where the opening floor drops him into the sub-hull tunnels and Coldsleep Vaults; there he rescues awakened Sleeper Mamelta and sees stars through the Exterior Airlock.",
        refs: [0, 1, 5],
        visits: [
          { stop: 0, locator: "Lake · ch. 1", note: "Leaves Sun Street Manteion (where Maytera Rose nears death and passes her prosthetic hand to Maytera Marble).", refs: [0] },
          { stop: 1, locator: "Lake · ch. 2", note: "Confers on Lamp Street as Trivigaunti espionage intensifies.", refs: [0] },
          { stop: 2, locator: "Lake · ch. 3", note: "Faces Viron’s oligarchs at the Ayuntamiento before slipping beyond the walls.", refs: [0] },
          { stop: 3, locator: "Lake · ch. 4", note: "Exits Viron Gate along the retreating bed of Lake Limna.", refs: [0, 5] },
          { stop: 4, locator: "Lake · ch. 5", note: "Reaches Limna on the Pilgrim’s Way, where Oreb points out a man who seems to vanish along the shore.", refs: [0, 5] },
          { stop: 5, locator: "Lake · chs. 6–7", note: "Reaches Sphigx’s Shrine on foot before the vaults: the floor opens beneath him to reveal the sub-hull tunnels.", refs: [0, 5] },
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
        note: "Shares the ch. 1 boat crossing of Lake Limna with Chenille and Oreb; at the west-shore cavern quay, Scylla’s talus transfers them into the Viron Tunnels without passing Viron Gate.",
        refs: [0, 1],
        visits: [
          { stop: 0, locator: "Caldé · ch. 1", note: "Embarks from Limna with Chenille and injured Oreb.", refs: [0] },
          { stop: 1, locator: "Caldé · ch. 1", note: "Rows across Lake Limna in the shared crossing toward the western cliffs.", refs: [0] },
          { stop: 2, locator: "Caldé · ch. 1", note: "Reaches Limna Cavern Quay, where Oreb flutters to Auk’s shoulder and Scylla’s talus transfers them into the tunnel mouth.", refs: [0] },
          { stop: 3, locator: "Caldé · chs. 2–5", note: "Navigates the subterranean Viron Tunnels into the besieged city.", refs: [0, 1] },
          { stop: 4, locator: "Caldé · ch. 11", note: "Rallies Orilla’s underworld against the oligarchs and foreign invaders.", refs: [0] },
        ],
      },
      {
        name: "Chenille",
        stops: ["Limna", "Lake Limna", "Limna Cavern Quay", "Viron Tunnels", "Sun Street Manteion"],
        note: "Shares the ch. 1 Lake Limna boat crossing with Auk and Oreb, transferring via Scylla’s talus at Limna Cavern Quay straight into the Viron Tunnels.",
        refs: [0, 1],
      },
      {
        name: "Oreb",
        stops: ["Limna", "Lake Limna", "Limna Cavern Quay", "Viron Tunnels", "Caldé’s Palace", "Viron Gate", "Trivigaunte Airship"],
        note: "Shares the ch. 1 boat crossing across Lake Limna—flapping his injured wing to Auk’s shoulder at the cavern quay—rejoins Caldé Silk at the palace, and flies onto the Trivigaunte airship.",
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
        note: "Quetzal’s Last Advice: dying inhumu Quetzal urges the settlers toward Green (an interpretation sees prey for his kind), but Horn, Nettle, Remora, Maytera Marble, and Mucor reject Green and their lander’s monitor carries them down to Blue.",
        refs: [0, 2, 5],
        visits: [
          { stop: 0, locator: "Exodus · ch. 12", note: "Horn, Nettle, and Viron’s refugees march east from Viron Gate toward the launch cradles.", refs: [0] },
          { stop: 1, locator: "Exodus · ch. 15", note: "Board an Exodus lander alongside Remora, Marble, and Mucor.", refs: [0] },
          { stop: 2, locator: "Exodus · chs. 17–18", note: "Quetzal’s Last Advice rejected: Horn’s lander exits through the windows bound for Blue, not Green.", refs: [0, 5] },
        ],
      },
      {
        name: "Auk & Chenille (Green Exodus)",
        stops: ["Viron Tunnels", "Coldsleep Vaults", "Lander Bays", "Exit Windows"],
        note: "Leading thieves and awakened Sleepers through the sub-hull vaults to the Lander Bays, Auk and Chenille depart through the Exit Windows directly toward Green’s jungles (without rejecting Quetzal’s advice).",
        refs: [0, 2, 5],
        visits: [
          { stop: 0, locator: "Exodus · ch. 9", note: "Auk and Chenille guide thieves and survivors through the subterranean galleries.", refs: [0] },
          { stop: 1, locator: "Exodus · ch. 11", note: "Gather awakened Sleepers from the Coldsleep Vaults beneath the hull.", refs: [0] },
          { stop: 2, locator: "Exodus · ch. 15", note: "Reach the East Pole Lander Bays and board a descent craft.", refs: [0] },
          { stop: 3, locator: "Exodus · ch. 17", note: "Depart through the Exit Windows bound for Green’s jungles.", refs: [0, 5] },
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
