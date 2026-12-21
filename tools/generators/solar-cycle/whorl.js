"use strict";
const fs = require("fs");
const path = require("path");
const { PRINT } = require("./citations");

function writeJSON(p, obj) {
  fs.writeFileSync(p, JSON.stringify(obj, null, 2) + "\n", "utf8");
}

function round1(v) {
  return Math.round(v * 10) / 10;
}

function shiftPts(pts, dx, dy = 0) {
  return pts.map(([x, y]) => [round1(x + dx), round1(y + dy)]);
}

function mirrorXPts(pts, axisSum) {
  return pts.map(([x, y]) => [round1(axisSum - x), round1(y)]);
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
  const ry = springY - yTop;
  const steps = 5;
  const rightHaunch = [];
  for (let i = 1; i <= steps; i++) {
    const t = ((steps - i) / steps) * (Math.PI / 2);
    rightHaunch.push([
      round1((x1 + spread) - spread * Math.cos(t)),
      round1(springY - ry * Math.sin(t)),
    ]);
  }
  const leftHaunch = [];
  for (let i = 0; i < steps; i++) {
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
  // 1. ARCHITECTURAL CUTAWAY GEOMETRY FROM whorl-base.json
  //    Preserves the engraved cutaway style, RADIAL gauge, chamfered cryo-pods,
  //    vaulted tunnel piers, Limna Cavern Quay, and Transverse End-Cap Key.
  //    Canon repairs:
  //      - Move Mountains That Look at Mountains from West Pole to ring Mainframe
  //        at East Pole (Return ch. 4 confirms they ring Mainframe at East Pole).
  //      - Reorder cylinder floor cleanly West -> East:
  //          West Pole -> Trivigaunte (south-azimuthal offset noted on End-Cap Key)
  //          -> Limna & Lake Limna + Scylla's Shrine -> Viron Gate
  //          -> Mountains That Look at Mountains -> Mainframe & Lander Bays.
  //      - Restore Scylla's Shrine (Lake chs. 6-8) and promote it to zoom-1 visible.
  //      - Add East-Pole rotating Shade Ribbon along Long Sun Plasma Tube (Exodus ch. 16).
  // =========================================================================
  const base = JSON.parse(fs.readFileSync(path.join(__dirname, "whorl-base.json"), "utf8"));

  // Reorder upper-cylinder architectural objects cleanly West -> East:
  //   0..2: Viron Gate cluster (+396 -> x=794, 832, 868)
  //   3:    Scylla's Shrine (stay Scylla's Shrine! -> [692, 422])
  //   4:    Lake Limna (-60 -> [572, 428])
  //   5:    Limna (-288 -> [460, 422])
  //   6..7: Trivigaunte + Mooring Mast (-656 -> x=294, 360)
  //   8..21: Lower Viron hillside cutaway unchanged
  const objects = base.objects.map((o, i) => {
    const copy = { ...o, at: Array.isArray(o.at) ? [...o.at] : o.at };
    if (i <= 2) {
      copy.at = [round1(copy.at[0] + 396), copy.at[1]];
    } else if (i === 3) {
      copy.label = "Scylla’s Shrine";
      copy.at = [692, 422];
    } else if (i === 4) {
      copy.at = [round1(copy.at[0] - 60), copy.at[1]];
    } else if (i === 5) {
      copy.at = [round1(copy.at[0] - 288), copy.at[1]];
    } else if (i === 6 || i === 7) {
      copy.at = [round1(copy.at[0] - 656), copy.at[1]];
    }
    return copy;
  });

  // Shift upper airships into the open central-west air corridor between Trivigaunte & Viron
  const vessels = [
    { at: [538, 326], scale: 1.02, kind: "dirigible", flip: false },
    { at: [388, 314], scale: 0.62, kind: "skiff", flip: false },
  ];

  // Transform structures cleanly in paint order
  const MTN_AXIS = 1326; // mirrors [198..364] -> [962..1128] hugging Mainframe (1148)
  const structures = [];
  for (let i = 0; i < base.structures.length; i++) {
    const s = base.structures[i];

    // Mountains That Look at Mountains (lower s[8] & inverted upper s[9]) -> East Pole around Mainframe
    if (i === 8 || i === 9) {
      structures.push({ ...s, points: mirrorXPts(s.points, MTN_AXIS) });
      if (i === 9) {
        // Warm engraved shadow facets mirrored onto East Pole Mountains (lower & inverted)
        const facets = [
          [[218, 336], [232, 352], [236, 408], [212, 394]],
          [[254, 326], [276, 356], [282, 422], [248, 422]],
          [[298, 338], [322, 378], [344, 396], [364, 422], [312, 422]],
          [[218, 180], [236, 164], [238, 108], [212, 122]],
          [[258, 188], [284, 154], [282, 94], [248, 94]],
          [[312, 168], [342, 126], [364, 94], [316, 94]],
        ];
        for (const pts of facets) {
          structures.push({ kind: "foundation", tint: "#b89f72", points: mirrorXPts(pts, MTN_AXIS) });
        }
      }
      continue;
    }

    // Shift western inverted skylands left (-120) so ceiling stays balanced west-to-east
    if (i === 10 || (i >= 21 && i <= 24)) {
      structures.push({ ...s, points: shiftPts(s.points, -120) });
      continue;
    }
    // Shift Grandecitta left (-80 -> x=486..620)
    if (i >= 12 && i <= 20) {
      structures.push({ ...s, points: shiftPts(s.points, -80) });
      continue;
    }
    // Shift eastern inverted skylands left (-125 -> x=635..937) to clear East Pole inverted mountains (962..1128)
    if (i === 11 || (i >= 25 && i <= 30)) {
      structures.push({ ...s, points: shiftPts(s.points, -125) });
      continue;
    }
    // Add rotating East-Pole Shade Ribbon right after Long Sun top bar (s[34])
    if (i === 34) {
      structures.push({ ...s });
      structures.push({
        kind: "roof",
        tint: "#48423c",
        points: [[528, 269], [1120, 269], [1120, 276], [516, 276]],
      });
      continue;
    }
    // Viron Gate foundation (s[35]) -> shifted east (+396 -> x=776..888)
    if (i === 35) {
      structures.push({ ...s, points: shiftPts(s.points, 396) });
      continue;
    }
    // Lake Limna shore & water (s[36], s[37]) -> shifted west (-60 -> x=484..664)
    if (i === 36 || i === 37) {
      structures.push({ ...s, points: shiftPts(s.points, -60) });
      if (i === 37) {
        // Ayuntamiento submarine silhouette submerged in Lake Limna
        structures.push({
          kind: "metal",
          tint: "#5a6b6e",
          points: [[534, 434], [552, 434], [556, 437], [552, 440], [534, 440], [530, 437]],
        });
      }
      continue;
    }
    // Coldsleep Vaults chamber (s[38]) widened (+12px right -> 466..610 -> +106 => 572..716)
    // so all 12 chamfered pods sit symmetrically inside 6 equal bays with generous wall clearance!
    if (i === 38) {
      structures.push({ ...s, points: shiftPts([[466, 450], [610, 450], [610, 480], [466, 480]], 106) });
      continue;
    }
    if (i === 51 || i === 52) {
      structures.push({ ...s, points: shiftPts(s.points, 106) });
      continue;
    }
    // 12 Coldsleep Vault cryo-capsules (s[39..50]) centered inside 6 equal 24px bays (5px margin all around)
    if (i >= 39 && i <= 50) {
      const idx = i - 39;
      const col = Math.floor(idx / 2);
      const row = idx % 2;
      const px0 = 471 + col * 24;
      const px1 = px0 + 14;
      const py0 = row === 0 ? 455 : 468;
      const py1 = py0 + 7;
      structures.push({
        ...s,
        points: chamferRect(shiftPts([[px0, py0], [px1, py0], [px1, py1], [px0, py1]], 106), 1.6),
      });
      continue;
    }
    // Trivigaunte foundation (s[53]) -> shifted west (-656 -> x=232..414)
    if (i === 53) {
      structures.push({ ...s, points: shiftPts(s.points, -656) });
      continue;
    }
    // East-Pole lower Lander Bay scaffold (base s[57] -> geo s[65]) & pods (s[58..61]):
    // trimmed strictly inside the curved East-Pole outer hull contour so zero wireframes protrude into sky
    if (i === 57) {
      structures.push({
        ...s,
        points: [[1232, 304], [1284, 304], [1276, 354], [1258, 386], [1232, 386]],
      });
      continue;
    }
    if (i === 58) {
      structures.push({ ...s, points: [[1236, 312], [1274, 312], [1274, 330], [1236, 330]] });
      continue;
    }
    if (i === 59) {
      structures.push({ ...s, points: [[1236, 344], [1268, 344], [1268, 362], [1236, 362]] });
      continue;
    }
    if (i === 60) {
      structures.push({ ...s, points: [[1274, 314], [1284, 321], [1274, 328]] });
      continue;
    }
    if (i === 61) {
      structures.push({ ...s, points: [[1268, 346], [1277, 353], [1268, 360]] });
      continue;
    }
    // East-Pole upper launch scaffold (base s[62] -> geo s[70]) & upper cradle (s[63]):
    // trimmed strictly inside the curved East-Pole outer hull contour
    if (i === 62) {
      structures.push({
        ...s,
        points: [[1232, 138], [1264, 138], [1280, 184], [1284, 212], [1232, 212]],
      });
      continue;
    }
    if (i === 63) {
      structures.push({ ...s, points: [[1236, 154], [1266, 154], [1272, 170], [1236, 170]] });
      continue;
    }
    // Lower Viron Tunnels gallery extended west to flooded Limna Cavern Quay
    if (i === 74) {
      structures.push({
        ...s,
        points: [[42, 876], [1020, 876], [1020, 918], [42, 918]],
      });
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
    // Vaulted masonry tunnel piers
    if (i >= 75 && i <= 83) {
      const xs = s.points.map(p => p[0]);
      const x0 = Math.min(...xs), x1 = Math.max(...xs);
      structures.push({ ...s, points: vaultedPier(x0, x1, 876, 916, 890, 18) });
      continue;
    }
    structures.push({ ...s });
    // On Transverse End-Cap Key (after s[90]), add south-azimuthal Trivigaunte marker block on 4:30 inner rim
    if (i === 90) {
      structures.push({
        kind: "masonry",
        points: [[1274, 703], [1284, 703], [1284, 713], [1274, 713]],
      });
    }
  }

  // Update lines to match anchored West-Pole struts, widened vaults, Scylla's Shrine drop shaft,
  // Viron drop framing, western Limna Cavern Quay, and End-Cap 4:30 Trivigaunte pointer
  const lines = base.lines.map((l, i) => {
    // Anchor the two West-Pole diagonal struts cleanly into the inner hull ceiling/floor
    if (i === 22) return { ...l, points: [[204, 224], [256.5, 94]] };
    if (i === 23) return { ...l, points: [[204, 292], [256.5, 422]] };
    if (i === 36) return { ...l, points: shiftPts(l.points, -60) };
    // Widened Coldsleep Vault chamber perimeter & 5 equal bay dividers (shifted +106)
    if (i === 37) return { ...l, points: shiftPts([[466, 450], [610, 450], [610, 480], [466, 480], [466, 450]], 106) };
    if (i >= 38 && i <= 42) {
      const dx = 490 + (i - 38) * 24;
      return { ...l, points: shiftPts([[dx, 452], [dx, 478]], 106) };
    }
    if (i === 43) return { ...l, points: shiftPts([[586, 452], [586, 478]], 106) };
    // Shrine-to-Coldsleep vertical shaft directly under Scylla's Shrine (x=692) into chamber roof (y=450)
    if (i === 44) return { ...l, points: [[692, 422], [692, 450]] };
    if (i === 45) return { ...l, points: [[686, 450], [698, 450]] };
    if (i === 46) return { ...l, points: [[716, 468], [736, 468]] };
    if (i === 47) return { ...l, points: shiftPts(l.points, 106) };
    // Viron zoom framing lines drop cleanly clear of Exterior Airlock [796, 886]
    if (i === 54) return { ...l, points: [[796, 424], [796, 514]] };
    if (i === 55) return { ...l, points: [[886, 424], [886, 514]] };
    // Lower tunnel gallery west extension
    if (i === 59) return { ...l, points: [[42, 876], [1020, 876]] };
    if (i === 60) return { ...l, points: [[42, 918], [1020, 918]] };
    if (i === 61) return { ...l, points: [[42, 876], [42, 918]] };
    if (i === 63) return { ...l, points: [[124, 912], [1012, 912]] };
    return { ...l };
  });
  // Leader line tying the 4:30 Trivigaunte marker block on the Transverse End-Cap Key to its label
  lines.push({ kind: "guide", points: [[1284, 712], [1312, 742]] });

  // Guard against micro-primitive stuffing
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
  // 2. geography.json (100% Track B primary Tor + Gate of Horn citations)
  // =========================================================================
  const geoSources = [
    PRINT.nightside,
    PRINT.lake,
    PRINT.calde,
    PRINT.exodus,
    PRINT.returnWhorl,
    PRINT.gateHorn,
  ];

  const geography = {
    chart: base.chart,
    allEstimated: true,
    brief: "docs/briefs/memory.md#solar-cycle",
    horizon: base.horizon,
    cartouche: base.cartouche,
    scale: { label: "CYLINDER & VIRON CUTAWAY" },
    note:
      "Longitudinal cutaway of Typhon’s cylindrical generation starship (the Whorl), transverse end-cap ring key, and enlarged Viron hillside and vaulted sub-surface tunnels. " +
      "From West Pole (automated eye clinic) east across Trivigaunte (set azimuthally south on the cylinder wall), Limna, Lake Limna, Scylla’s Shrine (dropping to the sub-hull vaults and flooded Limna Cavern Quay), and Viron, the Mountains That Look at Mountains ring Mainframe and the East Pole Lander Bays (Return ch. 4). " +
      "An axial Long Sun plasma tube and East-Pole rotating Shade Ribbon illuminate inverted Skylands above; Blood dies at Caldé’s Palace in Caldé ch. 10, and Quetzal’s Last Advice at the Exit Windows (Exodus ch. 16) separates Horn’s Blue landing from Auk’s Green departure.",
    sources: geoSources,
    panels: base.panels,
    strata: base.strata,
    axis: { ...base.axis, x: 48, label: "DIAMETER" },
    vessels,
    clouds: base.clouds,
    objects,
    structures,
    lines,
  };
  writeJSON(path.join(dir, "geography.json"), geography);

  // =========================================================================
  // 3. places.json (17 zoom-1 settlements including Scylla's Shrine; clean West->East layout)
  // =========================================================================
  const places = {
    settlements: {
      "West Pole": [192, 258, 0, -28, 1],
      "Trivigaunte": [294, 398, 0, -32, 1],
      "Limna": [460, 412, -16, -24],
      "Lake Limna": [572, 434, 0, -28, 1],
      "Scylla’s Shrine": [692, 414, 0, -34, 1],
      "Viron Gate": [832, 398, 0, -36, 1],
      "Mountains That Look at Mountains": [1038, 354, -22, -26],
      "Mainframe": [1188, 258, -58, -26, 1],
      "Lander Bays": [1256, 344, 12, 50, 1],
      "Orilla": [142, 834, 0, -40],
      "Sun Street Manteion": [264, 804, 0, -68, 1],
      "Orchid’s House": [428, 784, 0, -44],
      "Blood’s Villa": [624, 704, 0, -48, 1],
      "Grand Manteion": [746, 672, 0, -64, 1],
      "Ayuntamiento": [848, 696, 0, -46, 1],
      "Caldé’s Palace": [938, 668, 0, -56, 1],
      "Viron Tunnels": [540, 896, 16, 4, 1],
    },
    estimates: {
      "Coldsleep Vaults": [644, 466],
      "Exterior Airlock": [762, 480],
      "Trivigaunte Airship": [538, 326],
      "Exit Windows": [1324, 258],
      "Palaestra": [340, 820],
      "Trivigaunte Embassy": [1014, 730],
      "Limna Cavern Quay": [64, 896],
    },
    titles: {
      "The Whorl · Longitudinal Cylinder Cutaway": [674, 28, 0, 12.5, "tier"],
      "Grandecitta": [552, 158, 0, 10.2, "region"],
      "Inverted Skylands": [776, 146, 0, 10.5, "tier"],
      "Long Sun Plasma Tube": [674, 231, 0, 10.2, "chamber"],
      "Shade Ribbon": [892, 286, 0, 8.2, "chamber"],
      "Airship Lanes": [636, 298, 0, 10.0, "region"],
      "Sub-Hull Vaults & Airlock": [686, 507, 0, 9.2, "chamber"],
      "East Pole Launch Cone": [1292, 70, 0, 9.4, "tier"],
      "Viron · Hillside & Sub-Surface Cutaway": [248, 550, 0, 12.2, "tier"],
      "Sun Street Quarter": [278, 696, 0, 9.6, "region"],
      "Palatine": [520, 722, 0, 9.4, "region"],
      "Mucor’s Cellar": [682, 771, 0, 7.6, "chamber"],
      "Civic & Ecclesiastical Crown": [846, 566, 0, 10.4, "region"],
      "Transverse End-Cap Key": [1224, 548, 0, 11.2, "tier"],
      "Skylands": [1224, 624, 0, 8.2, "chamber"],
      "Long Sun": [1224, 694, 0, 8.0, "chamber"],
      "Viron · Limna": [1224, 728, 0, 8.0, "chamber"],
      "Trivigaunte": [1330, 754, 0, 7.8, "chamber"],
    },
    details: {
      "West Pole Clinic (Pig’s Eye)": { at: [196, 280], minZoom: 1.7, kind: "landmark", offset: [10, 4] },
      "West Pole Emitter": { at: [216, 258], minZoom: 1.85, kind: "station", offset: [0, 16] },
      "East Pole Emitter": { at: [1134, 258], minZoom: 1.85, kind: "station", offset: [0, 16] },
      "Scylla’s Shrine (Tunnel Drop)": { at: [692, 414], minZoom: 1.65, kind: "ruin", offset: [0, -14] },
      "Ayuntamiento Submarine": { at: [543, 437], minZoom: 1.65, kind: "port", offset: [0, 14] },
      "Coldsleep Stasis Pods": { at: [644, 466], minZoom: 1.6, kind: "station", offset: [0, -12] },
      "Exterior Airlock Viewport": { at: [762, 480], minZoom: 1.65, kind: "station", offset: [12, 4] },
      "Trivigaunte Mooring Mast": { at: [360, 352], minZoom: 1.7, kind: "port", offset: [9, 3] },
      "Lander 1st & 17 Cradles": { at: [1264, 321], minZoom: 1.75, kind: "station", offset: [-9, -8] },
      "Quetzal’s Advice: Blue vs. Green": { at: [1316, 286], minZoom: 1.6, kind: "landmark", offset: [-12, 10] },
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
      "West Pole & Trivigaunte": [20, 24, 410, 486],
      "Lake Limna, Shrine & Viron": [420, 190, 500, 322],
      "East Pole Mountains & Mainframe": [920, 30, 466, 480],
      "Airship Lanes & Skylands": [320, 90, 580, 280],
      "The Whorl (Longitudinal)": [14, 14, 1372, 502],
    },
    within: {},
  };
  writeJSON(path.join(dir, "places.json"), places);

  // =========================================================================
  // 4. passages.json (updated for West->East cylinder layout & Scylla's Shrine)
  // =========================================================================
  const passages = [
    // Cross-panel portals (Upper Whorl <-> Lower Viron Cutaway across y = 520)
    { from: "Viron Gate", to: "Sun Street Manteion", via: [[640, 514], [380, 628]], mode: "portal" },
    { from: "Viron Gate", to: "Caldé’s Palace", via: [[856, 514], [912, 592]], mode: "portal" },
    { from: "Viron Gate", to: "Viron Tunnels", via: [[760, 518], [628, 712]], mode: "portal" },
    { from: "Viron Gate", to: "Blood’s Villa", via: [[768, 514], [678, 608]], mode: "portal" },
    { from: "Viron Gate", to: "Ayuntamiento", via: [[838, 514], [846, 594]], mode: "portal" },
    { from: "Viron Gate", to: "Grand Manteion", via: [[804, 514], [768, 596]], mode: "portal" },
    { from: "Viron Gate", to: "Orilla", via: [[540, 514], [250, 668]], mode: "portal" },
    { from: "Viron Tunnels", to: "Coldsleep Vaults", via: [[640, 720], [700, 540]], mode: "portal" },
    { from: "Scylla’s Shrine", to: "Viron Tunnels", via: [[680, 516], [610, 720]], mode: "portal" },
    { from: "Lake Limna", to: "Limna Cavern Quay", via: [[400, 518], [116, 740]], mode: "portal" },
    { from: "Blood’s Villa", to: "Coldsleep Vaults", via: [[664, 596], [712, 518]], mode: "portal" },
    { from: "Blood’s Villa", to: "Trivigaunte Airship", via: [[584, 558], [556, 434]], mode: "portal" },
    { from: "Blood’s Villa", to: "Mountains That Look at Mountains", via: [[800, 560], [970, 444]], mode: "portal" },
    { from: "Caldé’s Palace", to: "Mountains That Look at Mountains", via: [[966, 544], [1018, 436]], mode: "portal" },
    { from: "Viron Tunnels", to: "West Pole", via: [[340, 620], [220, 420]], mode: "portal" },
    { from: "Caldé’s Palace", to: "West Pole", via: [[560, 540], [250, 390]], mode: "portal" },
    { from: "Blood’s Villa", to: "West Pole", via: [[412, 536], [244, 386]], mode: "portal" },
    // Upper cylinder routes (West -> East: West Pole -> Trivigaunte -> Limna -> Lake Limna -> Scylla's Shrine -> Viron Gate -> Mountains -> Mainframe -> Lander Bays -> Exit Windows)
    { from: "Coldsleep Vaults", to: "Exterior Airlock", via: [[790, 472]], mode: "land" },
    { from: "Exterior Airlock", to: "Viron Gate", via: [[844, 444]], mode: "land" },
    { from: "Exterior Airlock", to: "Limna", via: [[650, 462]], mode: "land" },
    { from: "Coldsleep Vaults", to: "Limna", via: [[594, 452]], mode: "land" },
    { from: "Viron Gate", to: "Limna", via: [[640, 404]], mode: "land" },
    { from: "Viron Gate", to: "Lake Limna", via: [[712, 416]], mode: "land" },
    { from: "Viron Gate", to: "Scylla’s Shrine", via: [[762, 406]], mode: "land" },
    { from: "Limna", to: "Lake Limna", via: [[516, 424]], mode: "sea" },
    { from: "Limna", to: "Scylla’s Shrine", via: [[576, 404]], mode: "land" },
    { from: "Lake Limna", to: "Scylla’s Shrine", via: [[634, 424]], mode: "sea" },
    { from: "Viron Gate", to: "Trivigaunte Airship", via: [[704, 344]], mode: "air" },
    { from: "Trivigaunte", to: "Trivigaunte Airship", via: [[410, 356]], mode: "air" },
    { from: "Trivigaunte Airship", to: "Mainframe", via: [[856, 298]], mode: "air" },
    { from: "Trivigaunte Airship", to: "Lander Bays", via: [[912, 336]], mode: "air" },
    { from: "Mountains That Look at Mountains", to: "Viron Gate", via: [[934, 384]], mode: "land" },
    { from: "Mountains That Look at Mountains", to: "Mainframe", via: [[1118, 306]], mode: "land" },
    { from: "Mainframe", to: "Lander Bays", via: [[1224, 304]], mode: "land" },
    { from: "Lander Bays", to: "Exit Windows", via: [[1296, 304]], mode: "air" },
    { from: "Viron Gate", to: "Lander Bays", via: [[1040, 392]], mode: "land" },
    { from: "Viron Gate", to: "Mainframe", via: [[1012, 336]], mode: "land" },
    { from: "Coldsleep Vaults", to: "Lander Bays", via: [[1016, 438]], mode: "land" },
    { from: "Viron Gate", to: "West Pole", via: [[500, 336]], mode: "air" },
    { from: "West Pole", to: "Mainframe", via: [[674, 294]], mode: "air" },
    { from: "West Pole", to: "Lander Bays", via: [[720, 346]], mode: "air" },
    { from: "West Pole", to: "Exit Windows", via: [[740, 298], [1160, 292]], mode: "air" },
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
  // 5. FIVE BOOK FILES (100% TRACK B CITATIONS, VERIFIED CHAPTER BOUNDS,
  //    SCYLLA'S SHRINE RESTORED, BLOOD DIES IN CALDÉ CH. 10)
  // =========================================================================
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

  // --- Book 1: Nightside the Long Sun (chs. 1-13) ---
  const long01 = {
    title: "Nightside the Long Sun",
    series: "The Book of the Long Sun",
    sources: [PRINT.nightside, PRINT.litany, PRINT.gateHorn],
    routes: [
      {
        name: "Patera Silk",
        stops: ["Palaestra", "Sun Street Manteion", "Orilla", "Blood’s Villa", "Sun Street Manteion", "Orchid’s House", "Sun Street Manteion"],
        note: "Enlightened on the ball court, Silk buys Oreb, breaks into Blood’s hilltop villa with Auk’s aid, returns to Sun Street to find Oreb alive (tended by Dr. Crane), and answers Chenille’s cry at Orchid’s House.",
        refs: [0, 1],
        visits: [
          { stop: 0, locator: "Nightside · ch. 1", note: "On the Palaestra ball court, Silk receives the Outsider’s sudden enlightenment before young Horn and his schoolboys.", refs: [0] },
          { stop: 1, locator: "Nightside · chs. 2–3", note: "Silk chooses Oreb the night chough at market (ch. 2) and learns from chem Maytera Marble and human sibyls Maytera Rose and Maytera Mint that Blood has bought the manteion.", refs: [0, 2] },
          { stop: 2, locator: "Nightside · ch. 4", note: "In lower Orilla, Auk the thief agrees to guide Silk up the slope toward Blood’s walled estate.", refs: [0] },
          { stop: 3, locator: "Nightside · chs. 5–7", note: "Silk scales Blood’s Villa by night, enters through the skylight, startles Hyacinth, glimpses cellar-bound Mucor, and flees believing Oreb dead.", refs: [0] },
          { stop: 4, locator: "Nightside · chs. 8–9", note: "Back at Sun Street Manteion, Silk and Dr. Crane discover Oreb still alive; Crane splints the chough’s injured wing.", refs: [0, 2] },
          { stop: 5, locator: "Nightside · chs. 10–12", note: "Summoned to Orchid’s House on Lamp Street for an exorcism, Silk hears Chenille’s cry and discovers Orpine murdered.", refs: [0, 1] },
          { stop: 6, locator: "Nightside · ch. 13", note: "As night ends over Viron, Silk confronts the crisis around his manteion while Dr. Crane returns to his infirmary.", refs: [0] },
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
          { stop: 2, locator: "Nightside · chs. 11–13", note: "Checks Orchid’s House before returning to lock his infirmary door as intrigue thickens across Viron.", refs: [0, 1] },
        ],
      },
      {
        name: "Auk",
        stops: ["Orilla", "Blood’s Villa", "Sun Street Manteion"],
        note: "Orilla burglar who leads Silk up to Blood’s wall and waits at Sun Street for Silk’s return.",
        refs: [0],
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
        refs: [0],
      },
      {
        name: "Patera Quetzal",
        stops: ["Grand Manteion", "Sun Street Manteion"],
        note: "Viron’s gaunt Prolocutor—secretly a disguised inhumu from Green—leaves Coadjutor Remora at the Grand Manteion and watches Silk’s rising unrest at Sun Street.",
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
  writeJSON(path.join(dir, "books/long-01.json"), normalizeBook(long01));

  // --- Book 2: Lake of the Long Sun (chs. 1-13; Scylla's Shrine restored!) ---
  const long02 = {
    title: "Lake of the Long Sun",
    series: "The Book of the Long Sun",
    sources: [PRINT.lake, PRINT.litany, PRINT.gateHorn],
    routes: [
      {
        name: "Patera Silk",
        stops: [
          "Sun Street Manteion", "Orchid’s House", "Ayuntamiento", "Viron Gate",
          "Limna", "Scylla’s Shrine", "Viron Tunnels", "Coldsleep Vaults",
          "Exterior Airlock", "Limna", "Lake Limna",
        ],
        note: "Silk walks from Limna to Scylla’s Shrine (chs. 6–8), where the opening floor drops him into the sub-hull tunnels and Coldsleep Vaults; there he rescues awakened Sleeper Mamelta and sees stars through the Exterior Airlock.",
        refs: [0, 1],
        visits: [
          { stop: 0, locator: "Lake · ch. 1", note: "Leaves Sun Street Manteion where Maytera Rose nears death before her living parts pass to chem Maytera Marble.", refs: [0] },
          { stop: 1, locator: "Lake · ch. 2", note: "Confers on Lamp Street as Trivigaunti espionage intensifies.", refs: [0] },
          { stop: 2, locator: "Lake · ch. 3", note: "Faces Viron’s oligarchs at the Ayuntamiento before slipping beyond the walls.", refs: [0] },
          { stop: 3, locator: "Lake · ch. 4", note: "Exits Viron Gate along the retreating bed of Lake Limna.", refs: [0] },
          { stop: 4, locator: "Lake · ch. 5", note: "Reaches Limna on the Pilgrim’s Way, where Oreb points out a figure vanishing along the shore.", refs: [0] },
          { stop: 5, locator: "Lake · chs. 6–8", note: "Reaches lacustral Scylla’s Shrine on foot before the vaults: Scylla’s stony lips open in the floor to drop him into the sub-hull tunnels.", refs: [0] },
          { stop: 6, locator: "Lake · ch. 8", note: "Descends through the dark sub-hull galleries beneath Viron where inactive chem Hammerstone lies waiting.", refs: [0] },
          { stop: 7, locator: "Lake · ch. 9", note: "Finds the ancient colonist Mamelta revived from stasis by Mucor inside the Coldsleep Vaults.", refs: [0, 1] },
          { stop: 8, locator: "Lake · ch. 10", note: "Peers through the Exterior Airlock viewport and sees real stars beyond the Whorl’s hull.", refs: [0, 1] },
          { stop: 9, locator: "Lake · ch. 11", note: "Leads Mamelta back out toward Limna’s shore as Echidna’s purge of Pas is uncovered.", refs: [0, 1] },
          { stop: 10, locator: "Lake · chs. 12–13", note: "Crosses Lake Limna’s waters as crisis and Trivigaunti fliers close in on Viron.", refs: [0] },
        ],
      },
      {
        name: "Oreb",
        stops: ["Sun Street Manteion", "Viron Gate", "Limna", "Scylla’s Shrine", "Viron Tunnels", "Coldsleep Vaults", "Limna", "Lake Limna"],
        note: "Flies out with Silk past Viron Gate along the Pilgrim’s Way, posing the sighting riddle at Scylla’s Shrine before darting through the subterranean vaults and out over Lake Limna.",
        refs: [0],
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
        note: "Guided through the sub-hull tunnels, Auk emerges beyond Viron Gate and follows Chenille along the retreating shoreline of Lake Limna.",
        refs: [0],
      },
      {
        name: "Chenille",
        stops: ["Orchid’s House", "Trivigaunte Embassy", "Viron Tunnels", "Viron Gate", "Lake Limna", "Limna"],
        note: "Reports to Trivigaunti handlers before descending into the tunnels, emerging beyond Viron Gate and skirting Lake Limna with Auk.",
        refs: [0],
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
        note: "Still alive and dangerous throughout Lake of the Long Sun, Blood maneuvers with Viron’s councilors and hunts Mucor; Blood’s fatal clash with Silk occurs later in Caldé ch. 10.",
        refs: [0, 2],
      },
      {
        name: "Maytera Marble",
        stops: ["Sun Street Manteion", "Blood’s Villa", "Sun Street Manteion"],
        note: "After human sibyl Maytera Rose dies, chem Maytera Marble receives Rose’s hand and living parts, carrying unsettling echoes of Rose’s memories.",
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

  // --- Book 3: Caldé of the Long Sun (chs. 1-10 & Epilogue; Blood slain in ch. 10!) ---
  const long03 = {
    title: "Caldé of the Long Sun",
    series: "The Book of the Long Sun",
    sources: [PRINT.calde, PRINT.epiphany, PRINT.gateHorn],
    routes: [
      {
        name: "Patera Silk",
        stops: ["Lake Limna", "Limna Cavern Quay", "Viron Tunnels", "Caldé’s Palace", "Grand Manteion", "Ayuntamiento", "Viron Gate", "Trivigaunte Airship"],
        note: "Returning across Lake Limna to Viron, Silk is acclaimed Caldé of Viron, confronts and slays Blood at Caldé’s Palace (ch. 10), and ascends with Hyacinth and Oreb onto General Saba’s Trivigaunte airship.",
        refs: [0, 1],
        visits: [
          { stop: 0, locator: "Caldé · ch. 1", note: "Crosses Lake Limna’s waters as Scylla’s talus works the western shore.", refs: [0] },
          { stop: 1, locator: "Caldé · ch. 1", note: "Enters the west-shore cavern quay beneath the cliffs before climbing back into Viron.", refs: [0] },
          { stop: 2, locator: "Caldé · chs. 2–3", note: "Moves through the subterranean Viron Tunnels as insurrection breaks out above.", refs: [0, 1] },
          { stop: 3, locator: "Caldé · chs. 4–10", note: "Acclaimed Caldé of Viron; during the city siege, Silk confronts Blood at Caldé’s Palace and kills him in ch. 10.", refs: [0, 1] },
          { stop: 4, locator: "Caldé · ch. 5", note: "Rallies clergy and citizens at the Grand Manteion against the oligarchs.", refs: [0] },
          { stop: 5, locator: "Caldé · ch. 7", note: "Defies the crumbling Ayuntamiento while Trivigaunte airships approach overhead.", refs: [0] },
          { stop: 6, locator: "Caldé · ch. 9", note: "Parleys beyond Viron Gate as Trivigaunti forces press the perimeter.", refs: [0] },
          { stop: 7, locator: "Caldé · ch. 10 & Epilogue", note: "Taken aboard General Saba’s unnamed Trivigaunte dirigible hovering above Viron.", refs: [0] },
        ],
      },
      {
        name: "Blood",
        stops: ["Blood’s Villa", "Caldé’s Palace"],
        note: "Viron’s crime lord marches from his walled estate to confront Silk at Caldé’s Palace during the siege, where Silk kills him in Caldé ch. 10.",
        refs: [0, 1],
        visits: [
          { stop: 0, locator: "Caldé · ch. 8", note: "Mobilizes his faction at Blood’s hilltop villa during the siege of Viron.", refs: [0] },
          { stop: 1, locator: "Caldé · ch. 10", note: "Confronts Silk at Caldé’s Palace and is struck down and killed by Silk.", refs: [0, 1] },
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
          { stop: 4, locator: "Caldé · ch. 8", note: "Rallies Orilla’s underworld against the oligarchs and foreign invaders.", refs: [0] },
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
        note: "Shares the ch. 1 boat crossing across Lake Limna, rejoins Caldé Silk at the palace, and flies onto the Trivigaunte airship.",
        refs: [0],
      },
      {
        name: "Maytera Mint",
        stops: ["Sun Street Manteion", "Grand Manteion", "Blood’s Villa", "Viron Tunnels"],
        note: "Ridden by Echidna’s martial fire as General Mint, the human bio sibyl marches citizen rebels from Sun Street and the Grand Manteion through Blood’s Villa into the subterranean Viron Tunnels.",
        refs: [0, 1],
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
        note: "Carrying Maytera Rose’s transplanted organs (ch. 2), Marble leaves Sun Street to find Mucor, joins Mint’s column beneath Blood’s Villa, and meets Hammerstone in the tunnels.",
        refs: [0, 2],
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
        refs: [0],
      },
      {
        name: "General Saba",
        stops: ["Trivigaunte", "Trivigaunte Airship", "Viron Gate", "Trivigaunte Airship"],
        note: "Commands the unnamed Trivigaunte military dirigible intervening over Viron (chs. 8–10) and brings Caldé Silk aboard.",
        refs: [0],
      },
      {
        name: "Horn & Nettle",
        stops: ["Sun Street Manteion", "Caldé’s Palace", "Viron Gate"],
        note: "Horn and his devoted wife Nettle endure the street fighting in Viron, serve Silk’s cause, and prepare for the coming Exodus.",
        refs: [0, 2],
      },
      {
        name: "Patera Quetzal",
        stops: ["Grand Manteion", "Ayuntamiento", "Viron Tunnels"],
        note: "The concealed inhumu Prolocutor intrigues among Viron’s councilors and stalks the dark subterranean passages.",
        refs: [0, 2],
      },
    ],
  };
  writeJSON(path.join(dir, "books/long-03.json"), normalizeBook(long03));

  // --- Book 4: Exodus from the Long Sun (chs. 1-16, My Defense & Afterward) ---
  const long04 = {
    title: "Exodus from the Long Sun",
    series: "The Book of the Long Sun",
    sources: [PRINT.exodus, PRINT.epiphany, PRINT.gateHorn],
    routes: [
      {
        name: "Patera Silk",
        stops: ["Trivigaunte Airship", "Mainframe", "Lander Bays", "Mainframe"],
        note: "Ascends aboard Saba’s airship to Mainframe at the East Pole, restores Pas with Auk’s recovered fragment, oversees the Exodus at the Lander Bays, and stays behind aboard the Whorl with Hyacinth.",
        refs: [0, 2],
        visits: [
          { stop: 0, locator: "Exodus · chs. 1–4", note: "Rides General Saba’s airship upward through the interior sky with Hyacinth and Oreb.", refs: [0] },
          { stop: 1, locator: "Exodus · chs. 5–11", note: "Enters Mainframe’s crystal core and uncovers Pas’s long-planned Exodus to Blue and Green.", refs: [0, 2] },
          { stop: 2, locator: "Exodus · chs. 12–15", note: "Guides Viron’s evacuees toward the East Pole Lander Bays while Quetzal is unmasked.", refs: [0] },
          { stop: 3, locator: "Exodus · ch. 16 & Afterward", note: "Remains aboard the darkening Whorl with Hyacinth as the landers cast off.", refs: [0] },
        ],
      },
      {
        name: "Horn & Nettle (Blue Exodus)",
        stops: ["Viron Gate", "Lander Bays", "Exit Windows"],
        note: "Quetzal’s Last Advice: dying inhumu Quetzal urges the settlers toward Green, but Horn, Nettle, Remora, Maytera Marble, and Mucor reject Green and their lander’s monitor carries them down to Blue.",
        refs: [0, 2],
        visits: [
          { stop: 0, locator: "Exodus · ch. 12", note: "Horn, Nettle, and Viron’s refugees march east from Viron Gate toward the launch cradles.", refs: [0] },
          { stop: 1, locator: "Exodus · ch. 15", note: "Board an Exodus lander alongside Remora, Marble, and Mucor.", refs: [0] },
          { stop: 2, locator: "Exodus · ch. 16 & Afterward", note: "Quetzal’s Last Advice rejected: Horn’s lander exits through the windows bound for Blue, not Green.", refs: [0] },
        ],
      },
      {
        name: "Auk & Chenille (Green Exodus)",
        stops: ["Viron Tunnels", "Coldsleep Vaults", "Lander Bays", "Exit Windows"],
        note: "After helping recover Pas’s fragment from Patera Jerboa (ch. 9), Auk and Chenille lead thieves and awakened Sleepers to the Lander Bays and depart directly for Green’s jungles.",
        refs: [0, 2],
        visits: [
          { stop: 0, locator: "Exodus · ch. 9", note: "Auk and Chenille guide thieves and survivors through the subterranean galleries.", refs: [0] },
          { stop: 1, locator: "Exodus · ch. 11", note: "Gather awakened Sleepers from the Coldsleep Vaults beneath the hull.", refs: [0] },
          { stop: 2, locator: "Exodus · ch. 15", note: "Reach the East Pole Lander Bays and board a descent craft.", refs: [0] },
          { stop: 3, locator: "Exodus · ch. 16", note: "Depart through the Exit Windows bound for Green’s jungles.", refs: [0] },
        ],
      },
      {
        name: "Oreb",
        stops: ["Trivigaunte Airship", "Mainframe", "Lander Bays", "Exit Windows"],
        note: "Accompanies Silk to Mainframe and slips out with the Exodus landers toward Blue.",
        refs: [0],
      },
      {
        name: "Hyacinth",
        stops: ["Trivigaunte Airship", "Mainframe", "Lander Bays", "Mainframe"],
        note: "Rides the airship to Mainframe with Silk and refuses to board the descent landers, binding both of them to the Whorl.",
        refs: [0],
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
        note: "Emerge from the tunnels with Mucor and Patera Incus to guide Viron’s surviving clergy east to the Lander Bays and down to Blue, leaving Hammerstone and Olivine aboard the Whorl.",
        refs: [0, 2],
      },
      {
        name: "Hammerstone",
        stops: ["Viron Tunnels", "Viron Gate", "Mainframe"],
        note: "After wedding Maytera Marble and co-creating Olivine (ch. 14), the chem soldier remains aboard the Whorl’s mechanical levels as the Exodus departs.",
        refs: [0, 2],
      },
      {
        name: "Patera Quetzal",
        stops: ["Viron Tunnels", "Viron Gate", "Trivigaunte Airship"],
        note: "Unmasked at last as a winged blood-drinking inhumu from Green (chs. 11–13), the former Prolocutor is slain after offering his parting counsel in My Defense.",
        refs: [0],
      },
    ],
  };
  writeJSON(path.join(dir, "books/long-04.json"), normalizeBook(long04));

  // --- Book 5: Return to the Whorl (chs. 1-20 & Afterword; preserved selection-identity!) ---
  const short03 = {
    title: "Return to the Whorl",
    series: "The Book of the Short Sun · Whorl Arc",
    sources: [PRINT.returnWhorl, PRINT.gateHorn],
    routes: [
      {
        name: "Silkhorn",
        stops: ["Mountains That Look at Mountains", "Viron Gate", "Blood’s Villa", "Sun Street Manteion", "Caldé’s Palace", "Viron Tunnels", "West Pole", "Exit Windows"],
        note: "Descending from the East Pole Mountains That Look at Mountains to ruined Old Viron with blind Pig, Hound, and Oreb (chs. 4–14), Silkhorn meets Bison and Olivine, flies in Hari Mau’s lander to the West Pole eye clinic (ch. 18), and returns to Blue.",
        refs: [0, 1],
        visits: [
          { stop: 0, locator: "Return · ch. 4", note: "Confirms the Mountains That Look at Mountains ring Mainframe around the East Pole as he descends with blind Pig toward Viron.", refs: [0] },
          { stop: 1, locator: "Return · ch. 6", note: "Enters darkened Old Viron past Viron Gate alongside Pig, Hound, and Oreb.", refs: [0] },
          { stop: 2, locator: "Return · ch. 8", note: "Stumbles dripping into Blood’s ruined reception hall in abandoned Viron.", refs: [0] },
          { stop: 3, locator: "Return · ch. 10", note: "Walks silent Sun Street with Pig as buried memories of Silk’s youth surface.", refs: [0, 1] },
          { stop: 4, locator: "Return · chs. 12–14", note: "Visits Olivine and Caldé Bison (with Mint) at the palace, learning Hari Mau’s party guards a lander.", refs: [0, 1] },
          { stop: 5, locator: "Return · ch. 16", note: "Parleys with Hari Mau above the tunnels and insists on flying to the West Pole before returning to Blue.", refs: [0] },
          { stop: 6, locator: "Return · ch. 18", note: "Flies in Hari Mau’s damaged lander to the West Pole clinic where blind Pig receives a new blue eye.", refs: [0] },
          { stop: 7, locator: "Return · ch. 18", note: "Casts off from the Whorl toward Blue as the Short Sun blazes to the left.", refs: [0] },
        ],
      },
      {
        name: "Oreb",
        stops: ["Mountains That Look at Mountains", "Viron Gate", "Blood’s Villa", "Sun Street Manteion", "West Pole", "Exit Windows"],
        note: "The aged night chough flies beside Silkhorn from the East Pole Mountains into Old Viron, to the West Pole clinic, and back down toward Blue.",
        refs: [0],
      },
      {
        name: "Pig & Hound",
        stops: ["Mountains That Look at Mountains", "Viron Gate", "Blood’s Villa", "Caldé’s Palace", "West Pole"],
        note: "Massive blind Pig (ridden by divine Silk in ch. 18) and Endroad shopkeeper Hound guide Silkhorn from East Pole into Old Viron until Pig gains sight at the West Pole clinic.",
        refs: [0, 1],
      },
      {
        name: "Hammerstone",
        stops: ["Viron Tunnels", "Viron Gate", "Mainframe"],
        note: "Remaining aboard the aging Whorl beside Olivine’s memory, Hammerstone keeps watch across the mechanical decks.",
        refs: [0, 1],
      },
      {
        name: "Mucor (Astral Warning)",
        stops: ["Blood’s Villa", "Sun Street Manteion"],
        note: "From Mucor’s Rock on Blue, Mucor projects her spirit back into Blood’s ruined estate and the Sun Street chapterhouse.",
        refs: [0, 1],
      },
    ],
  };
  writeJSON(path.join(dir, "books/short-03.json"), normalizeBook(short03));

  // Sync map.json subtitle/title cleanly while preserving title="The Solar Cycle" and exact book order
  const mapPath = path.join(dir, "map.json");
  const mapDoc = JSON.parse(fs.readFileSync(mapPath, "utf8"));
  mapDoc.title = "The Solar Cycle";
  writeJSON(mapPath, mapDoc);
}

module.exports = { buildWhorl };
