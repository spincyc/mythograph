// Archival museum-print architectural cutaway geometry for malazan-moons-spawn
// ("Moon’s Spawn · The Floating Basalt Keep", standard: 3, Tier 2 elevation).
//
// Craft & architectural discipline (Round 2):
//   - horizon: 960 — strictly airborne floating basalt mountain in open archival sky
//     (zero baked sea strip, zero resting flooded water; Black Coral submersion lives
//     purely inside the toggleable overlay!)
//   - strictly reference-only at rest (sOf = 0, tOf = 0, zero cast.js/folk.js figures)
//   - style-native tint: null on ALL text-bearing basalt shell, cutaway, interior, cavern,
//     vault, and title-plaque fills across Folio, Blueprint, and monochrome Ink
//   - continuous open West Stairwell (broken floor beams, zero sealing horizontal lines)
//     with open-tread switchback flights so journeys walk strictly on top of stairs
//   - real open arched exterior portals & interior stairways for ALL four exterior ledges
//     (Ledge on Moon's Spawn, High ledge, Watch ledge, Spinnock's high ledge)
//   - continuous uncluttered Tier I foreground walkway clear of recessed Throne Dais
//   - central Well shaft terminates flush inside the Tier IV floor with real arched
//     doorways opening left to Treasure vaults and right to Empty tunnels (all chambers labelled!)
//   - crisp flush roof rookery arches, smooth cavern dome, snapped basalt rock facets,
//     zero floating horizontal lines or stray geometry
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const {
  shape,
  line,
  group,
  box,
  ring,
  arc,
  smooth,
  times,
  dice,
  opening,
  stairs,
} = K;
const { pen, facet, shadow, strokes, joined, diamond } = P;

// Restrained archival mineral accents strictly on small non-text fixtures & doors
const ACC = {
  slateDk: "#545d66",
  slateMd: "#6c7680",
  slateLt: "#86909a",
  obsidian: "#443d3a",
  ebony: "#59483e",
  timber: "#8c6b48",
  bronze: "#b89046",
  bronzeLt: "#cfa95c",
  lamp: "#d9b45c",
};

// Top-left archival museum title plaque in open upper-left sky (x=34..402, y=28..148)
function drawTitlePlaque() {
  const x = 34, y = 28, w = 368, h = 120, c = 9, d = 4.5;
  const outer = [
    [x + c, y], [x + w - c, y], [x + w, y + c], [x + w, y + h - c],
    [x + w - c, y + h], [x + c, y + h], [x, y + h - c], [x, y + c],
  ];
  const inner = [
    [x + c + 2, y + d], [x + w - c - 2, y + d], [x + w - d, y + c + 2], [x + w - d, y + h - c - 2],
    [x + w - c - 2, y + h - d], [x + c + 2, y + h - d], [x + d, y + h - c - 2], [x + d, y + c + 2],
  ];
  const pins = [
    [x + c, y + c], [x + w - c, y + c], [x + w - c, y + h - c], [x + c, y + h - c],
  ].map(([px, py]) => diamond(px, py, 2.3, 2.3));

  return group(
    shape(outer, "cutaway", null, null),
    pen([...outer, outer[0]], 1.4, { press: [1, 1], curved: false }),
    pen([...inner, inner[0]], 0.72, { press: [1, 1], curved: false }),
    facet(joined(pins), ACC.bronze, false),
    pen([[x + 38, y + 66], [x + w - 38, y + 66]], 0.75, { press: [0.85, 0.85], curved: false }),
  );
}

// Dashed architectural callout leader built from P.strokes() (renders identically in SVG & Canvas2D)
function dashedLeader(x1, y1, x2, y2, dashLen = 7, gapLen = 5, w = 1.2) {
  const dx = x2 - x1, dy = y2 - y1;
  const total = Math.hypot(dx, dy);
  if (total < 4) return null;
  const ux = dx / total, uy = dy / total;
  const segs = [];
  for (let s = 0; s < total - 2; s += dashLen + gapLen) {
    const e = Math.min(total, s + dashLen);
    segs.push([[x1 + ux * s, y1 + uy * s], [x1 + ux * e, y1 + uy * e]]);
  }
  const nx = -uy, ny = ux;
  const tip = [x2, y2];
  segs.push(
    [[x2 - ux * 6.5 + nx * 3.4, y2 - uy * 6.5 + ny * 3.4], tip],
    [[x2 - ux * 6.5 - nx * 3.4, y2 - uy * 6.5 - ny * 3.4], tip],
  );
  return strokes(segs, w, null);
}

// Varied clean architectural doorway & portal profiles across tiers (zero jagged stamps!)
// profile: "pointed" | "chamfer" | "round" | "ogee" | "taper"
function basaltDoor(x, yFloor, w, h, { open = true, profile = "pointed", tint = null, skew = 0 } = {}) {
  const y = yFloor - h;
  const m = x + w * 0.5;
  let out;
  if (profile === "chamfer") {
    const c = Math.min(w * 0.34, h * 0.24) + skew;
    out = [
      [x, yFloor], [x, y + c], [x + c, y], [x + w - c, y], [x + w, y + c], [x + w, yFloor],
    ];
  } else if (profile === "taper") {
    const inset = w * 0.14 + skew * 0.6;
    const archH = h * 0.22;
    out = [
      [x, yFloor], [x + inset * 0.5, y + archH], [x + inset, y],
      [x + w - inset, y], [x + w - inset * 0.5, y + archH], [x + w, yFloor],
    ];
  } else if (profile === "ogee") {
    const sp = h * (0.42 + skew * 0.05);
    out = [
      [x, yFloor], [x, y + sp], [x + w * (0.14 + skew * 0.03), y + h * 0.2],
      [m, y], [x + w * (0.86 - skew * 0.03), y + h * 0.2], [x + w, y + sp], [x + w, yFloor],
    ];
  } else if (profile === "round") {
    const r = Math.min(w * 0.5, h * (0.44 + skew * 0.04));
    out = [[x, yFloor], ...arc(m, y + r, w * 0.5, r, 180, 360, 8 + Math.abs(Math.round(skew * 2))), [x + w, yFloor]];
  } else {
    const sp = h * (0.35 + skew * 0.04);
    out = [
      [x, yFloor], [x, y + sp], [x + w * 0.15, y + sp * 0.46], [m, y],
      [x + w * 0.85, y + sp * 0.46], [x + w, y + sp], [x + w, yFloor],
    ];
  }
  return group(
    shape(out, open ? "cutaway" : "roof", tint, null),
    pen(out, 0.96, { press: [0.9, 0.9], curved: false }),
  );
}

// Narrow arched wall embrasure / Gothic mullioned window
function lancetArch(x, y, w, h, { glass = true, bars = 1, style = "pointed" } = {}) {
  const m = x + w * 0.5;
  let out;
  if (style === "round") {
    const r = w * 0.5;
    out = [[x, y + h], ...arc(m, y + r, r, r, 180, 360, 8), [x + w, y + h]];
  } else if (style === "chamfer") {
    const c = w * 0.34;
    out = [[x, y + h], [x, y + c], [x + c, y], [x + w - c, y], [x + w, y + c], [x + w, y + h]];
  } else {
    out = [
      [x, y + h], [x, y + h * 0.34], [x + w * 0.18, y + h * 0.14],
      [m, y], [x + w * 0.82, y + h * 0.14], [x + w, y + h * 0.34], [x + w, y + h],
    ];
  }
  const segs = [[[m, y + h * 0.16], [m, y + h]]];
  if (bars >= 1) segs.push([[x + 1, y + h * 0.56], [x + w - 1, y + h * 0.56]]);
  if (bars >= 2) segs.push([[x + 1, y + h * 0.78], [x + w - 1, y + h * 0.78]]);
  return group(
    shape(out, glass ? "glass" : "cutaway", null, null),
    pen([...out, out[0]], 0.82, { press: [0.85, 0.85], curved: false }),
    strokes(segs, 0.55, null),
  );
}

// Shallow corner vault spandrels framing ONLY outer corners (never double-lining an arch!)
function cornerVaultFrame(x, y, w, h) {
  const reach = Math.min(w * 0.22, 34);
  const drop = Math.min(h, 20);
  return group(
    pen(smooth([[x + 1, y + drop], [x + reach * 0.36, y + drop * 0.26], [x + reach, y + 1.5]], 8), 0.74, { press: [0.82, 0.65] }),
    pen(smooth([[x + w - 1, y + drop], [x + w - reach * 0.36, y + drop * 0.26], [x + w - reach, y + 1.5]], 8), 0.74, { press: [0.82, 0.65] }),
  );
}

// Fluted octagonal-profile architectural basalt column
function basaltColumn(cx, yTop, yBot, w = 10.5) {
  const hw = w * 0.5, cap = w * 0.84;
  const pts = [
    [cx - cap, yTop], [cx + cap, yTop], [cx + cap, yTop + 5.5],
    [cx + hw, yTop + 10.5], [cx + hw, yBot - 10.5], [cx + cap, yBot - 5.5],
    [cx + cap, yBot], [cx - cap, yBot], [cx - cap, yBot - 5.5],
    [cx - hw, yBot - 10.5], [cx - hw, yTop + 10.5], [cx - cap, yTop + 5.5],
  ];
  return group(
    shape(pts, "masonry", null, null),
    pen([[cx - hw * 0.34, yTop + 12], [cx - hw * 0.34, yBot - 12]], 0.54, { press: [0.8, 0.8], curved: false }),
    pen([[cx + hw * 0.34, yTop + 12], [cx + hw * 0.34, yBot - 12]], 0.54, { press: [0.8, 0.8], curved: false }),
  );
}

// Hanging iron-and-bronze chamber lantern placed strictly off-center clear of room titles
function hangingLantern(cx, yTop, dropLen = 28) {
  const by = yTop + dropLen;
  const body = [
    [cx - 4.0, by], [cx + 4.0, by], [cx + 5.3, by + 5],
    [cx + 3.6, by + 13], [cx, by + 16], [cx - 3.6, by + 13], [cx - 5.3, by + 5],
  ];
  return group(
    pen([[cx, yTop], [cx, by]], 0.68, { press: [0.9, 0.9], curved: false }),
    shape(body, "glass", ACC.lamp, null),
    pen([...body, body[0]], 0.66, { press: [0.85, 0.85], curved: false }),
  );
}

// Solid stepped cutaway basalt stair flight with flush-clipped soffit & hand-rail (ZERO downward spike!)
function steppedBasaltStair(xTop, yTop, xBot, yBot, steps = 8, soffitH = 9, { soffitEndX = null } = {}) {
  const dx = (xBot - xTop) / steps;
  const dy = (yBot - yTop) / steps;
  const pts = [[xTop, yTop]];
  for (let i = 0; i < steps; i++) {
    const nx = xTop + dx * (i + 1);
    const cy = yTop + dy * i;
    const ny = yTop + dy * (i + 1);
    pts.push([nx, cy], [nx, ny]);
  }
  // Clip the sloped underside FLUSH on yBot (never protruding below the floor deck!)
  const slope = (yBot - yTop) / (xBot - xTop);
  const clipX = soffitEndX !== null ? soffitEndX : xTop + (yBot - (yTop + soffitH)) / slope;
  pts.push([clipX, yBot], [xTop, yTop + soffitH]);
  return group(
    shape(pts, "masonry", null, null),
    pen([[xTop, yTop - 11], [xBot, yBot - 11]], 0.9, { press: [0.88, 0.88], curved: false }),
  );
}

// Monotonic upper-envelope engraved billowing cumulus cloud bank (ZERO loops, ZERO sawteeth!)
function engravedCloudBank(cx, cy, lobes, seed) {
  const rnd = dice(seed);
  const domes = lobes.map(([dx, rx, ry]) => [cx + dx, rx, ry * rnd(0.95, 1.05)]);
  const xStart = Math.min(...domes.map(([lx, rx]) => lx - rx));
  const xEnd = Math.max(...domes.map(([lx, rx]) => lx + rx));
  const samples = 44;
  const topPts = [[xStart, cy]];
  for (let i = 1; i < samples; i++) {
    const x = xStart + ((xEnd - xStart) * i) / samples;
    let maxH = 0;
    for (const [lx, rx, ry] of domes) {
      const u = (x - lx) / rx;
      if (Math.abs(u) < 1) {
        const h = ry * Math.sqrt(1 - u * u);
        if (h > maxH) maxH = h;
      }
    }
    topPts.push([x, cy - maxH]);
  }
  topPts.push([xEnd, cy]);
  const w = xEnd - xStart;
  return group(
    shape([...topPts, [xStart, cy]], "cutaway", null, null),
    pen(topPts, 0.84, { press: [0.35, 0.35], curved: false }),
    pen([[xStart + 2, cy], [xEnd - 2, cy]], 0.64, { press: [0.25, 0.25], curved: false }),
    pen([[xStart + w * 0.16, cy - 3.6], [xEnd - w * 0.16, cy - 3.6]], 0.48, { press: [0.2, 0.2], curved: false }),
  );
}

// Open-sky wind drafts & soft rounded cumulus clouds framing the AIRBORNE floating mountain
function drawAtmosphericDraft() {
  const parts = [];
  const wispSpecs = [
    [[36, 338], [90, 332], [146, 338], [186, 334]],
    [[32, 514], [92, 506], [156, 516], [198, 510]],
    [[44, 688], [116, 680], [192, 688], [244, 682]],
    [[1192, 194], [1256, 188], [1316, 194], [1364, 190]],
    [[1236, 356], [1296, 350], [1360, 356]],
    [[1156, 566], [1228, 558], [1298, 566], [1362, 560]],
    [[1098, 704], [1178, 696], [1262, 704], [1352, 698]],
    // Delicate open-sky air drafts drifting far beneath the floating basalt keel
    [[218, 916], [344, 908], [468, 916], [568, 912]],
    [[856, 914], [984, 908], [1106, 916], [1206, 912]],
  ];
  for (const pts of wispSpecs) {
    parts.push(pen(pts, 0.66, { press: [0.2, 0.2] }));
  }

  parts.push(
    engravedCloudBank(112, 424, [[-44, 22, 13], [-16, 28, 22], [18, 26, 19], [46, 20, 12]], 71),
    engravedCloudBank(148, 782, [[-56, 24, 14], [-22, 32, 24], [16, 30, 20], [50, 22, 13]], 73),
    engravedCloudBank(1272, 212, [[-42, 20, 12], [-12, 28, 20], [20, 24, 17], [46, 18, 11]], 75),
    engravedCloudBank(1254, 632, [[-52, 22, 13], [-18, 30, 23], [18, 28, 19], [50, 20, 12]], 77),
    engravedCloudBank(1224, 788, [[-56, 24, 14], [-20, 34, 24], [20, 30, 21], [54, 22, 13]], 79),
    // Soft low drifting clouds far below the airborne keel flanks (reinforcing airborne flight!)
    engravedCloudBank(388, 910, [[-46, 22, 12], [-14, 30, 18], [20, 26, 16], [48, 18, 10]], 81),
    engravedCloudBank(1042, 910, [[-46, 22, 12], [-14, 30, 18], [20, 26, 16], [48, 18, 10]], 83),
  );
  return group(parts);
}

// Layer 1: Sculpted Organic Floating Black-Basalt Mountain Massif, Asymmetric Volcanic Crown & Tapered Keel
// Every shadow facet snaps cleanly onto outerMassif / innerCore edges — ZERO crisscrossing lines!
function drawFloatingBasaltMassif() {
  const parts = [];

  // Monumental asymmetric floating black-basalt mountain profile (natural craggy volcanic silhouette)
  const outerMassif = [
    // Western shoulder rising to asymmetric volcanic crown spires (y=62..176)
    [224, 274], [234, 226], [262, 192], [304, 178], [362, 176], [412, 164],
    [438, 134], [462, 122], [488, 128], [516, 98], [546, 72], [568, 62],
    [592, 74], [616, 102], [648, 116], [678, 96], [704, 90], [732, 106],
    [762, 118], [798, 86], [824, 74], [852, 92], [886, 114], [924, 100],
    [958, 110], [992, 130], [1032, 122], [1068, 146], [1106, 166],
    // Eastern cliff descending past High Ledge, Watch Ledge & Spinnock's High Ledge
    [1146, 196], [1156, 246], [1166, 286], [1158, 338], [1168, 392],
    [1156, 446], [1148, 506], [1126, 566], [1104, 626], [1082, 686],
    [1056, 744], [1024, 798], [978, 846], [912, 868],
    // Sculpted floating basalt keel hanging freely in open archival sky (no touching sea strip!)
    [828, 882], [786, 870], [752, 892], [718, 880], [684, 892], [646, 870],
    [598, 884], [552, 864], [494, 858], [446, 834], [404, 794], [352, 756],
    // Western flank wrapping cleanly outside the West Stairwell & Prisoners' Cell
    [286, 728], [264, 668], [250, 604], [240, 540], [230, 476],
    [224, 412], [220, 348], [214, 306],
  ];

  // Clean horizontal crown parapet line at y=176 supporting the flush rookery cliff hollows!
  const innerCore = [
    [274, 188], [450, 176], [630, 176], [830, 176], [1048, 176],
    [1138, 218], [1142, 372], [1138, 544], [1078, 728],
    [972, 850], [744, 864], [468, 852], [288, 726], [260, 546], [254, 368],
  ];

  parts.push(
    shape(outerMassif, "foundation", null, "diagonal"),
    shape(innerCore, "masonry", null, "cross"),
    pen([...outerMassif, outerMassif[0]], 1.55, { press: [1, 1], curved: false }),
    // Crisp continuous roof parapet baseline flush at y=176, stopping flush at the turret wall (x=1048)
    pen([[362, 176], [1048, 176]], 1.15, { press: [1, 1], curved: false }),
  );

  // Sculpted volcanic crown lee-slopes snapped strictly from peak ridges down to y=176 parapet!
  // (Placed cleanly BETWEEN rookery arches so zero ridge lines poke through any arch peak!)
  const crownShadows = [
    [[568, 62], [592, 74], [616, 102], [622, 176], [588, 176], [574, 114]],
    [[704, 90], [732, 106], [734, 176], [708, 176]],
    [[824, 74], [852, 92], [848, 176], [826, 176]],
    [[924, 100], [958, 110], [952, 176], [928, 176]],
    [[462, 122], [488, 128], [482, 176], [464, 176]],
  ];
  for (const pts of crownShadows) {
    parts.push(shadow(pts, false));
  }

  // Great Ravens' Rookery basalt cliff hollows seated FLUSH directly on the y=176 roof parapet!
  // Each hollow has its own natural hand-sculpted rocky basalt cleft silhouette (zero repeated stamps!).
  const rookeryHollows = [
    [[486, 176], [488, 160], [496, 152], [510, 150], [522, 158], [526, 176]],
    [[544, 176], [546, 158], [556, 148], [568, 146], [578, 154], [586, 176]],
    [[630, 176], [634, 160], [648, 152], [662, 154], [674, 162], [674, 176]],
    [[740, 176], [742, 156], [754, 148], [768, 149], [780, 156], [786, 176]],
    [[856, 176], [858, 158], [872, 149], [886, 151], [898, 160], [900, 176]],
    [[960, 176], [964, 162], [976, 154], [990, 156], [1002, 164], [1002, 176]],
  ];
  for (const arch of rookeryHollows) {
    parts.push(
      shape(arch, "interior", null, "cross"),
      shadow(arch, false),
      pen(arch, 0.88, { press: [0.9, 0.9], curved: false }),
    );
  }

  // Cleanly joined basalt shadow planes strictly along the outer cliff band between outerMassif & innerCore
  // (Every vertex snaps cleanly to outerMassif & innerCore — ZERO crisscrossing lines!)
  const flankFacets = [
    // West flank continuous 3-segment facet strip
    [[214, 306], [254, 306], [254, 368], [260, 546], [240, 540], [230, 476], [224, 412], [220, 348]],
    [[240, 540], [260, 546], [288, 726], [286, 728], [264, 668], [250, 604]],
    // East flank continuous facet strips
    [[1138, 218], [1156, 246], [1166, 286], [1158, 338], [1142, 338]],
    [[1142, 372], [1168, 392], [1156, 446], [1148, 506], [1138, 544]],
    [[1138, 544], [1126, 566], [1104, 626], [1082, 686], [1078, 728], [1066, 728]],
  ];
  for (const pts of flankFacets) {
    parts.push(shadow(pts, false));
  }

  // Cleanly joined lower keel bevel shadows snapped strictly inside the outer basalt keel boundary
  const keelShadows = [
    [[352, 756], [428, 788], [446, 834], [404, 794]],
    [[494, 858], [552, 854], [598, 884], [552, 864]],
    [[646, 870], [678, 868], [684, 892]],
    [[752, 892], [768, 868], [786, 870]],
    [[912, 868], [978, 846], [1012, 804], [954, 850]],
  ];
  for (const pts of keelShadows) {
    parts.push(shadow(pts, false));
  }

  // Engraved basalt cleavage striations kept strictly OUTSIDE the cross-hatched interior cut-section & hollows
  const fissures = [
    [[240, 240], [234, 336]], [[248, 366], [246, 466]], [[258, 496], [272, 616]],
    [[388, 758], [424, 808]], [[532, 856], [568, 874]], [[940, 846], [912, 864]],
    [[1148, 344], [1144, 408]],
    // Summit cleavage lines terminating cleanly ABOVE the y=176 parapet and BETWEEN hollows!
    [[518, 102], [516, 146]], [[612, 106], [612, 168]], [[704, 96], [704, 168]],
    [[824, 82], [824, 168]], [[926, 106], [926, 168]],
  ];
  parts.push(strokes(fissures, 0.72, null));

  return group(parts);
}

// Layer 2: Exterior Bastions, Open Portals & Cantilevered Watch Ledges + Dashed Callout Leaders
function drawExteriorLedges() {
  const parts = [];

  // 1. WEST FLANK: Ledge on Moon's Spawn (x=166..260, y=252) & Upper Portal opening cleanly into Vestibule
  const westBracket = [[170, 256], [260, 256], [260, 294], [236, 284], [204, 270], [176, 266]];
  parts.push(
    shape(westBracket, "masonry", null, "cross"),
    shape([[166, 246], [260, 246], [260, 258], [166, 258]], "masonry", null, null),
    shape([[166, 232], [178, 232], [178, 246], [166, 246]], "masonry", null, null),
    shape([[186, 236], [198, 236], [198, 246], [186, 246]], "masonry", null, null),
    pen([[166, 246], [260, 246]], 1.35, { press: [1, 1], curved: false }),
    // Tall arched basalt Portal opening cleanly through outer west wall into the Entry Vestibule
    basaltDoor(254, 252, 36, 54, { open: true, profile: "ogee", skew: 1 }),
    dashedLeader(122, 242, 166, 250),
  );

  // 2. UPPER EAST CROWN: High ledge on Moon's Spawn (x=1070..1140, y=178) flush against turret wall (ZERO overhang left!)
  const highBracket = [[1070, 182], [1138, 182], [1124, 198], [1082, 206], [1070, 198]];
  parts.push(
    shape(highBracket, "masonry", null, "cross"),
    shape([[1070, 174], [1140, 174], [1140, 184], [1070, 184]], "masonry", null, null),
    shape([[1126, 162], [1138, 162], [1138, 174], [1126, 174]], "masonry", null, null),
    pen([[1070, 174], [1140, 174]], 1.25, { press: [1, 1], curved: false }),
    dashedLeader(1196, 134, 1140, 168),
  );

  // 3. EAST TIER I: Watch ledge (x=1132..1224, y=298) WITH real open arched portal from Narrow Way!
  const watchBracket = [[1132, 302], [1222, 302], [1210, 316], [1174, 330], [1132, 342]];
  parts.push(
    shape(watchBracket, "masonry", null, "cross"),
    shape([[1130, 294], [1224, 294], [1224, 304], [1130, 304]], "masonry", null, null),
    shape([[1210, 282], [1222, 282], [1222, 294], [1210, 294]], "masonry", null, null),
    pen([[1130, 294], [1224, 294]], 1.3, { press: [1, 1], curved: false }),
    dashedLeader(1274, 272, 1222, 292),
  );

  // 4. EAST TIER II: Spinnock's high ledge (x=1130..1222, y=434) WITH real arched portal into Caverns!
  const spinBracket = [[1130, 438], [1220, 438], [1206, 452], [1168, 466], [1130, 474]];
  parts.push(
    shape(spinBracket, "masonry", null, "cross"),
    shape([[1128, 430], [1222, 430], [1222, 440], [1128, 440]], "masonry", null, null),
    shape([[1208, 418], [1220, 418], [1220, 430], [1208, 430]], "masonry", null, null),
    pen([[1128, 430], [1222, 430]], 1.3, { press: [1, 1], curved: false }),
    dashedLeader(1264, 424, 1222, 434),
  );

  return group(parts);
}

// Layer 3: Continuous Open West Stairwell + Tier I Lord's Sanctum, Dark Antechamber, Reception Hall,
// Side Chamber, Rake's Throne Room (with unobstructed foreground aisle!), and Open-Portal Narrow Way!
function drawTierOneAndWestStairwell() {
  const parts = [];
  const yTop = 200, yFloor = 362;

  // Heavy structural Tier I floor deck — strictly between interior chamber faces (x=356..1066)
  // ZERO seam slicing the left basalt monolith, ZERO stub jutting into the right hatched wall!
  parts.push(
    line([[356, yFloor], [1066, yFloor]], 2.4, "deck"),
  );

  // ── 1. CONTINUOUS OPEN ENTRY VESTIBULE & 3-STORY WEST STAIRWELL (x=286..356, y=200..718) ──
  // Drawn as ONE continuous open vertical cutaway polygon with open-soffit switchback flights
  // so NO horizontal seam seals Tier I / II / III headroom!
  parts.push(
    shape(box(286, yTop, 70, 518), "cutaway", null, null),
    cornerVaultFrame(286, yTop, 70, 20),
    // Grounded Entry flight descending from Upper Portal (y=252) flush onto Tier I landing corbel (y=362)
    steppedBasaltStair(286, 252, 336, yFloor, 7, 11),
    // Solid masonry Tier I landing corbel locking the entry flight cleanly into the top riser of Flight A!
    shape([[328, yFloor], [344.25, yFloor], [344.25, 372.75], [328, 367]], "masonry", null, null),
    // Tier I -> Tier II open-soffit switchback flights (Route walks strictly IN OPEN AIR ABOVE treads!)
    // Flight A: open-soffit flight descending down-left from Tier I landing (x=352, y=362) to mid-landing (x=290, y=448)
    stairs(290, 448, 62, 86, 8, { tint: null, flip: false, solid: false }),
    shape(box(286, 448, 22, 8), "masonry", null, null),
    // Flight B: open-soffit flight descending down-right to compact Tier II landing corbel (OPEN headroom to Tier III!)
    stairs(290, 540, 62, 84, 8, { tint: null, flip: true, solid: false }),
    shape([[338, 540], [356, 540], [356, 550], [344, 550], [338, 546]], "masonry", null, null),
    // Tier II -> Tier III open-soffit flight + solid bottom flight connecting directly to Prisoners' cell!
    stairs(290, 628, 62, 88, 8, { tint: null, flip: false, solid: false }),
    shape(box(286, 628, 22, 8), "masonry", null, null),
    stairs(290, 718, 62, 82, 8, { tint: null, flip: true, solid: true }),
    // Outer shaft walls
    pen([[286, yTop], [286, 718]], 1.05, { press: [1, 1], curved: false }),
    pen([[356, yTop], [356, 718]], 1.05, { press: [1, 1], curved: false }),
    // Open Tier I arched doorway linking Vestibule cleanly into Dark watch room
    basaltDoor(348, yFloor, 24, 52, { open: true, profile: "pointed", skew: 0 }),
  );

  // ── 2. DARK WATCH ROOM & STONE SLEEPING PLINTH (x=366..498, y=204..362) ──
  // Raised windows (y=248..286) leave a crystal-clear open wall band (y=292..326) for "Stone sleeping plinth"!
  parts.push(
    shape(box(366, yTop + 4, 132, yFloor - yTop - 4), "interior", null, null),
    cornerVaultFrame(366, yTop + 4, 132, 22),
    hangingLantern(382, yTop + 4, 24),
    hangingLantern(484, yTop + 4, 24),
    lancetArch(398, 248, 17, 38, { glass: true, bars: 1, style: "pointed" }),
    lancetArch(448, 248, 17, 38, { glass: true, bars: 1, style: "round" }),
    // Recessed Stone sleeping plinth (back wall behind foreground walkway!)
    shape(
      [[376, yFloor - 14], [376, yFloor - 30], [382, yFloor - 36], [430, yFloor - 36], [436, yFloor - 30], [436, yFloor - 14]],
      "masonry",
      ACC.obsidian,
      null,
    ),
    pen([[378, yFloor - 26], [434, yFloor - 26]], 0.68, { press: [0.85, 0.85], curved: false }),
    // Endest's vigil lectern standing flush on back-wall line (yFloor - 14)
    shape(
      [[464, yFloor - 14], [468, yFloor - 42], [460, yFloor - 48], [484, yFloor - 48], [478, yFloor - 42], [482, yFloor - 14]],
      "masonry",
      ACC.slateDk,
      null,
    ),
    // Open foreground basalt floor strip (y=348..362) so active routes never cross furniture!
    shape(box(366, yFloor - 14, 132, 14), "cutaway", null, "horizontal"),
    basaltDoor(490, yFloor, 24, 52, { open: true, profile: "pointed", skew: 1 }),
  );

  // ── 3. WIDENED DARK ANTECHAMBER (x=508..586, 78u wide!) & RECEPTION HALL (x=594..692) ──
  // 78u width holds "Dark antechamber" cleanly inside its walls at 268%/413% zoom!
  parts.push(
    shape(box(508, yTop + 4, 78, yFloor - yTop - 4), "interior", null, null),
    cornerVaultFrame(508, yTop + 4, 78, 18),
    hangingLantern(547, yTop + 4, 28),
    shape(box(508, yFloor - 14, 78, 14), "cutaway", null, "horizontal"),
    // Monumental double pointed doors opening cleanly from Dark antechamber into Reception hall
    basaltDoor(578, yFloor, 24, 54, { open: true, profile: "ogee", skew: -1 }),

    // Converted Reception hall (x=594..692)
    shape(box(594, yTop + 4, 98, yFloor - yTop - 4), "cutaway", null, null),
    cornerVaultFrame(594, yTop + 4, 98, 20),
    lancetArch(632, 256, 22, 42, { glass: true, bars: 2, style: "pointed" }),
    // Recessed stepped stone platform & lord's seat flush on rear baseboard (yFloor - 14)
    shape(
      [[608, yFloor - 14], [608, yFloor - 24], [618, yFloor - 24], [618, yFloor - 34], [668, yFloor - 34], [668, yFloor - 24], [678, yFloor - 24], [678, yFloor - 14]],
      "masonry",
      null,
      "horizontal",
    ),
    shape(
      [[634, yFloor - 34], [634, yFloor - 58], [642, yFloor - 64], [650, yFloor - 58], [650, yFloor - 34]],
      "masonry",
      ACC.obsidian,
      null,
    ),
    shape(box(594, yFloor - 14, 98, 14), "interior", null, "horizontal"),
    basaltDoor(684, yFloor, 24, 50, { open: true, profile: "chamfer", skew: 0 }),
  );

  // ── 4. SIDE CHAMBER WITH MAP TABLE (x=700..806) ──
  parts.push(
    shape(box(700, yTop + 4, 106, yFloor - yTop - 4), "interior", null, null),
    cornerVaultFrame(700, yTop + 4, 106, 20),
    hangingLantern(716, yTop + 4, 26),
    hangingLantern(790, yTop + 4, 26),
    lancetArch(742, 256, 22, 42, { glass: true, bars: 2, style: "chamfer" }),
    // Recessed stone map table standing cleanly behind foreground walkway (yFloor - 14)
    shape(
      [[718, yFloor - 36], [788, yFloor - 36], [792, yFloor - 29], [714, yFloor - 29]],
      "masonry",
      ACC.slateDk,
      null,
    ),
    shape([[724, yFloor - 29], [734, yFloor - 29], [736, yFloor - 14], [722, yFloor - 14]], "masonry", ACC.obsidian, null),
    shape([[772, yFloor - 29], [782, yFloor - 29], [784, yFloor - 14], [770, yFloor - 14]], "masonry", ACC.obsidian, null),
    shape(ring(740, yFloor - 39, 7.5, 2.8, 10), "metal", ACC.bronzeLt, null),
    shape(ring(764, yFloor - 39, 6.8, 2.6, 10), "metal", ACC.bronze, null),
    shape(box(700, yFloor - 14, 106, 14), "cutaway", null, "horizontal"),
    basaltDoor(798, yFloor, 24, 52, { open: true, profile: "ogee", skew: 0.5 }),
  );

  // ── 5. RAKE'S THRONE ROOM & RECESSED RAISED DAIS (x=814..1046) ──
  // Clean vaulted ceiling (NO double/floating cornice line!), Dais & pushed-aside Throne recessed
  // onto the rear sanctuary floor (yFloor - 16) leaving an UNOBSTRUCTED foreground walkway (y=346..362)
  // leading straight through the open eastern doorway (x=1036..1060) into Narrow way!
  const throneVault = [
    [814, yFloor], [814, 224], [848, 194], [930, 186], [1012, 194], [1046, 224], [1046, yFloor],
  ];
  parts.push(
    shape(throneVault, "cutaway", null, null),
    // Tall sanctuary lancets & fluted nave columns rising cleanly below the title vault (y=238..346)
    lancetArch(844, 246, 20, 52, { glass: true, bars: 2, style: "pointed" }),
    lancetArch(918, 244, 22, 54, { glass: true, bars: 2, style: "round" }),
    lancetArch(988, 246, 20, 52, { glass: true, bars: 2, style: "pointed" }),
    basaltColumn(886, 240, yFloor - 16, 10),
    basaltColumn(958, 240, yFloor - 36, 10),
    hangingLantern(828, 232, 22),
    hangingLantern(1030, 232, 22),
    // Foreground sanctuary walkway strip (y=346..362) clear of all coffins & dais steps!
    shape(box(814, yFloor - 16, 232, 16), "interior", null, "horizontal"),
    // Rows of warded Bridgeburner sarcophagi along the nave behind the walkway (yFloor - 16)
    ...[
      [826, 22, 11], [854, 22, 12], [898, 24, 11],
    ].map(([sx, sw, sh]) =>
      group(
        shape(
          [[sx, yFloor - 16], [sx + 2, yFloor - 16 - sh], [sx + sw - 2, yFloor - 16 - sh], [sx + sw, yFloor - 16]],
          "masonry",
          ACC.ebony,
          null,
        ),
        pen([[sx + 3, yFloor - 16 - sh + 4], [sx + sw - 3, yFloor - 16 - sh + 4]], 0.58, { press: [0.8, 0.8], curved: false }),
      ),
    ),
    // Recessed 3-stepped RAISED DAIS (x=926..1026, ending well left of the east doorway at x=1036!)
    shape(
      [
        [926, yFloor - 16], [926, yFloor - 24], [936, yFloor - 24], [936, yFloor - 32],
        [946, yFloor - 32], [946, yFloor - 40], [1024, yFloor - 40], [1024, yFloor - 16],
      ],
      "masonry",
      null,
      "horizontal",
    ),
    // Three solemn black wooden sarcophagi (Whiskeyjack & his two marines) on the raised dais
    ...[950, 969, 988].map((sx, idx) => {
      const h = idx === 1 ? 14 : 11;
      return group(
        shape(
          [[sx, yFloor - 40], [sx + 2, yFloor - 40 - h], [sx + 13, yFloor - 40 - h], [sx + 15, yFloor - 40]],
          "masonry",
          ACC.obsidian,
          null,
        ),
        shape(diamond(sx + 7.5, yFloor - 40 - h * 0.5, 2.0, 2.0), "metal", ACC.bronze, null),
      );
    }),
    // Tilted pushed-aside black basalt Throne of Sorrow on the dais
    shape(
      [[1006, yFloor - 40], [1011, yFloor - 78], [1019, yFloor - 84], [1025, yFloor - 74], [1022, yFloor - 40]],
      "masonry",
      ACC.slateDk,
      null,
    ),
    shape(
      [[1004, yFloor - 40], [1006, yFloor - 54], [1023, yFloor - 52], [1022, yFloor - 40]],
      "masonry",
      ACC.obsidian,
      null,
    ),
    // Tall open arched eastern doorway leading cleanly out of Rake's throne room into Narrow way!
    basaltDoor(1036, yFloor, 24, 52, { open: true, profile: "chamfer", skew: 1 }),
  );

  // ── 6. NARROW WAY TO THE WATCH LEDGE (x=1048..1142) + OPEN WATCH LEDGE PORTAL + HIGH LEDGE SHAFT ──
  // Open continuous ascending tunnel connecting the east Throne Room doorway straight up to the
  // open arched Watch Ledge exterior doorway (ZERO solid wall blocking either end!)
  const narrowTunnel = [
    [1048, yFloor], [1048, 312], [1132, 248], [1144, 248], [1144, 296], [1066, yFloor],
  ];
  parts.push(
    // Flush pointed turret portal hood & internal stair linking High ledge (y=174) cleanly down to Narrow way!
    // Built as ONE flush x=1048..1070 shaft+hood polygon (ZERO overhanging step left of shaft wall!)
    shape(
      [[1048, 312], [1048, 152], [1051.3, 145.5], [1059, 140], [1066.7, 145.5], [1070, 152], [1070, 312]],
      "cutaway",
      null,
      null,
    ),
    stairs(1050, 244, 18, 68, 6, { tint: null, flip: false, solid: true }),
    stairs(1050, 312, 18, 66, 6, { tint: null, flip: true, solid: true }),
    pen(
      [[1048, 312], [1048, 152], [1051.3, 145.5], [1059, 140], [1066.7, 145.5], [1070, 152], [1070, 294]],
      0.9,
      { press: [1, 1], curved: false },
    ),
    // Open ascending Narrow way passage + flush-clipped stepped treads (ZERO downward spike below yFloor=362!)
    shape(narrowTunnel, "cutaway", null, null),
    pen([[1048, 312], [1132, 248]], 1.15, { press: [1, 1], curved: false }),
    steppedBasaltStair(1130, 294, 1054, yFloor, 7, 11, { soffitEndX: 1066 }),
    // Real open arched exterior portal piercing the east cliff directly onto Watch ledge!
    basaltDoor(1126, 296, 24, 48, { open: true, profile: "pointed", skew: 0 }),
  );

  return group(parts);
}

// Layer 4: Tier II — Basalt Halls, Silent Halls, Interior Tiste Andii City & Smooth Vaulted Caverns
function drawTierTwoCityAndCaverns() {
  const parts = [];
  const yTop = 378, yFloor = 540;

  // Floor slab strictly between interior faces (x=356..1108) — ZERO left monolith slice, ZERO right wall stub!
  parts.push(
    line([[356, yFloor], [1108, yFloor]], 2.4, "deck"),
  );

  // ── 1. BASALT HALLS (x=362..520) — Tall colonnaded gallery beneath crisp architrave frieze ──
  parts.push(
    shape(box(362, yTop, 158, yFloor - yTop), "cutaway", null, null),
    cornerVaultFrame(362, yTop, 158, 20),
    pen([[368, 424], [514, 424]], 0.82, { press: [0.9, 0.9], curved: false }),
    basaltColumn(400, 424, yFloor, 9.5),
    basaltColumn(446, 424, yFloor, 9.5),
    basaltColumn(492, 424, yFloor, 9.5),
    basaltDoor(372, yFloor - 14, 21, 58, { open: true, profile: "chamfer", skew: 0 }),
    basaltDoor(413, yFloor - 14, 23, 60, { open: true, profile: "pointed", skew: 1 }),
    basaltDoor(458, yFloor - 14, 23, 58, { open: true, profile: "ogee" }),
    shape(box(362, yFloor - 14, 158, 14), "interior", null, "horizontal"),
    // Open Tier II landing archway connecting directly into the West Stairwell!
    basaltDoor(350, yFloor, 24, 52, { open: true, profile: "chamfer", skew: 1 }),
    basaltDoor(512, yFloor, 24, 52, { open: true, profile: "chamfer", skew: 0 }),
  );

  // ── 2. SILENT HALLS (x=528..644) — Quiet vaulted cloister arcade ──
  parts.push(
    shape(box(528, yTop, 116, yFloor - yTop), "interior", null, null),
    cornerVaultFrame(528, yTop, 116, 20),
    pen([[534, 424], [638, 424]], 0.78, { press: [0.9, 0.9], curved: false }),
    hangingLantern(546, 424, 15),
    hangingLantern(626, 424, 15),
    basaltDoor(540, yFloor - 10, 23, 70, { open: true, profile: "round" }),
    basaltDoor(573, yFloor - 10, 25, 74, { open: true, profile: "pointed", skew: -1 }),
    basaltDoor(608, yFloor - 10, 23, 70, { open: true, profile: "round" }),
    basaltDoor(636, yFloor, 22, 50, { open: true, profile: "chamfer", skew: 1 }),
  );

  // ── 3. THE CITY INSIDE MOON'S SPAWN (x=652..918) — Tiered Carved-Basalt Urban Hollow ──
  const cityDome = [
    [652, yFloor], [652, 404], [696, 378], [785, 372], [874, 378], [918, 404], [918, yFloor],
  ];
  parts.push(
    shape(cityDome, "cutaway", null, null),
    shape(box(660, 492, 250, 8), "masonry", null, "horizontal"),
    ...[
      [676, "round"], [738, "chamfer"], [800, "round"], [862, "chamfer"],
    ].map(([ax, pr]) => basaltDoor(ax, yFloor, 36, 40, { open: true, profile: pr })),
    // Carved basalt urban towers, temple belfry & stepped dwellings strictly below y=424!
    shape([[666, 492], [666, 444], [682, 428], [698, 444], [698, 492]], "masonry", null, "brick"),
    lancetArch(677, 452, 10, 20, { glass: true, bars: 0, style: "round" }),
    shape([[704, 492], [704, 454], [732, 448], [744, 458], [744, 492]], "masonry", null, "horizontal"),
    lancetArch(713, 464, 9, 16, { glass: true, bars: 0, style: "chamfer" }),
    lancetArch(728, 464, 9, 16, { glass: true, bars: 0, style: "chamfer" }),
    shape([[752, 492], [752, 444], [768, 434], [784, 426], [800, 434], [816, 444], [816, 492]], "masonry", null, "brick"),
    lancetArch(777, 446, 14, 28, { glass: true, bars: 1, style: "pointed" }),
    shape(ring(784, 422, 2.8, 2.8, 8), "metal", ACC.bronze, null),
    shape([[824, 492], [824, 452], [858, 446], [866, 456], [866, 492]], "masonry", null, "horizontal"),
    lancetArch(834, 462, 10, 16, { glass: true, bars: 0, style: "chamfer" }),
    lancetArch(849, 462, 10, 16, { glass: true, bars: 0, style: "chamfer" }),
    shape([[872, 492], [872, 446], [888, 430], [904, 446], [904, 492]], "masonry", null, "brick"),
    lancetArch(883, 454, 10, 20, { glass: true, bars: 0, style: "round" }),
    basaltDoor(910, yFloor, 20, 46, { open: true, profile: "taper" }),
  );

  // ── 4. CAVERNS OF MOON'S SPAWN (x=926..1130) — Clean Smooth Organic Vaulted Dragon Cavern ──
  // Continuous grounded basalt roosting shelf flush on yFloor (ZERO floating patches, ZERO ceiling notches!)
  // AND a real arched exterior portal opening directly onto Spinnock's high ledge at y=434!
  const cavernShell = smooth([
    [926, yFloor], [926, 422], [954, 386], [1014, 376], [1074, 386],
    [1116, 412], [1128, 456], [1124, 514], [1108, yFloor],
  ], 12);
  // Single grounded natural basalt dragon roosting terrace flush along the cavern floor & right wall
  const cavernShelf = [
    ...smooth([[954, yFloor], [982, 514], [1028, 504], [1074, 488], [1114, 482], [1124, 486]], 10, false),
    [1124, 514], [1108, yFloor],
  ];
  // Delicate engraved geological rib curves high inside the cavern dome (clean linework, no floating shards!)
  const cavernRibs = [
    smooth([[940, 446], [952, 410], [976, 392]], 8, false),
    smooth([[1076, 392], [1098, 410], [1108, 442]], 8, false),
  ];

  parts.push(
    shape(cavernShell, "interior", null, null),
    pen(cavernShell, 1.2, { press: [1, 1] }),
    shape(cavernShelf, "foundation", null, "diagonal"),
    pen(cavernShelf.slice(0, -2), 0.95, { press: [0.8, 0.8] }),
    ...cavernRibs.map((pts) => pen(pts, 0.72, { press: [0.4, 0.4] })),
    // Real open arched cliffside portal connecting the Caverns directly onto Spinnock's high ledge!
    basaltDoor(1116, 434, 24, 42, { open: true, profile: "round" }),
  );

  return group(parts);
}

// Layer 5: Tier III — Prisoners' Narrow Cell (clean doorway!) & Expanded Grand Assembly Chamber
// (wide level ceiling over Stone doors -> ZERO chamfer collision!) + East Descent Stair to Empty Tunnels!
function drawTierThreeAssembly() {
  const parts = [];
  const yTop = 556, yFloor = 718;

  // Floor slab broken cleanly at West Stairwell (x=286..356), Treasure Vault stair (x=474..506),
  // central Well shaft (x=702..734), and symmetric East Empty-Tunnels descent stair (x=936..968),
  // terminating FLUSH at the right Assembly Chamber wall (x=986 — ZERO mid-hatch right stub!)
  parts.push(
    line([[356, yFloor], [474, yFloor]], 2.2, "deck"),
    line([[506, yFloor], [702, yFloor]], 2.4, "deck"),
    line([[734, yFloor], [936, yFloor]], 2.4, "deck"),
    line([[968, yFloor], [986, yFloor]], 2.2, "deck"),
  );

  // ── 1. THE PRISONERS' NARROW CELL (x=362..464) — Clean archways, ZERO stray brown shard! ──
  parts.push(
    shape(box(362, yTop + 4, 102, yFloor - yTop - 4), "interior", null, null),
    cornerVaultFrame(362, yTop + 4, 102, 18),
    // Narrow stone sleeping bench & wall shelf
    shape(
      [[372, yFloor], [372, yFloor - 16], [420, yFloor - 16], [424, yFloor]],
      "masonry",
      ACC.timber,
      null,
    ),
    shape(box(376, 648, 38, 5), "masonry", ACC.slateMd, null),
    // Clean arched doorways west into the West Stairwell and east into the Assembly Chamber
    basaltDoor(350, yFloor, 22, 48, { open: true, profile: "taper" }),
    basaltDoor(454, yFloor, 24, 54, { open: true, profile: "taper" }),
  );

  // ── 2. EXPANDED GRAND ASSEMBLY CHAMBER + OPEN BASEMENT STAIRS & WELL SHAFT (ONE CONTINUOUS CUTAWAY!) ──
  // Merging Assembly chamber with BOTH basement descent stairs and the central Well shaft eliminates
  // ALL horizontal capping lines across the stairwell/shaft top openings at y=718!
  const assemblyHall = [
    [472, yFloor], [472, 578], [504, 558], [958, 558], [986, 578], [986, yFloor],
    // Open symmetric Eastern Descent Stair (x=936..968, y=718..848)
    [968, yFloor], [968, 848], [936, 848], [936, yFloor],
    // Open Central Well Shaft (x=702..734, y=718..848)
    [734, yFloor], [734, 848], [702, 848], [702, yFloor],
    // Open Western Treasure Vault Descent Stair (x=474..506, y=718..848)
    [506, yFloor], [506, 848], [474, 848], [474, yFloor],
  ];
  parts.push(
    shape(assemblyHall, "cutaway", null, null),
    // Two clerestory blind lancets strictly on the central-left wall clear of all labels
    lancetArch(582, 624, 18, 42, { glass: false, bars: 1, style: "chamfer" }),
    lancetArch(640, 624, 18, 42, { glass: false, bars: 1, style: "round" }),
    // Engraved countryside mosaic floor border across central assembly floor
    shape(box(564, yFloor - 11, 130, 11), "interior", null, "horizontal"),
    pen([[564, yFloor - 11], [694, yFloor - 11]], 0.85, { press: [0.9, 0.9], curved: false }),
    // MASSIVE THICK PILLAR sheltering Orchid, Corien & Antsy (x=526..548, y=558..718)
    basaltColumn(537, 558, yFloor, 20),
    shadow([[545, 568], [552, 568], [552, yFloor - 10], [545, yFloor - 10]], false),
    // Flanking rear pier cleanly beside the well curb
    basaltColumn(686, 560, yFloor, 10),

    // WELL IN THE MAIN CHAMBER — Stone curb & crisp engraved ladder descending to Tier IV floor (y=848)
    shape([[694, yFloor], [696, yFloor - 10], [702, yFloor - 10], [702, yFloor]], "masonry", ACC.slateDk, null),
    shape([[734, yFloor], [734, yFloor - 10], [740, yFloor - 10], [742, yFloor]], "masonry", ACC.slateDk, null),
    pen([[702, yFloor], [702, 848]], 1.1, { press: [1, 1], curved: false }),
    pen([[734, yFloor], [734, 848]], 1.1, { press: [1, 1], curved: false }),
    pen([[702, 848], [734, 848]], 1.25, { press: [1, 1], curved: false }),
    // Crisp engraved ladder rails & rungs descending the shaft cleanly down to the Tier IV doorways
    pen([[711, yFloor + 4], [711, 844]], 0.85, { press: [1, 1], curved: false }),
    pen([[725, yFloor + 4], [725, 844]], 0.85, { press: [1, 1], curved: false }),
    strokes(
      times(10, (i) => {
        const sy = yFloor + 12 + i * 12;
        return [[711, sy], [725, sy]];
      }),
      0.72,
      null,
    ),

    // CURVING BLACK STAIRS sweeping gracefully from Assembly floor (x=760, y=718) up to Stone Doors (x=874..936)
    (() => {
      const steps = 10;
      const x0 = 760, y0 = yFloor, x1 = 874, y1 = 670;
      const dx = (x1 - x0) / steps, dy = (y1 - y0) / steps;
      const pts = [[x0, y0]];
      for (let i = 0; i < steps; i++) {
        pts.push([x0 + dx * i, y0 + dy * (i + 1)], [x0 + dx * (i + 1), y0 + dy * (i + 1)]);
      }
      pts.push([x1 + 62, y1], [x1 + 62, y0]);
      const rail = smooth([[760, y0 - 14], [796, 694], [836, 672], [876, 656]], 8, false);
      const railBot = smooth([[760, y0 - 4], [796, 704], [836, 682], [876, 666]], 8, false);
      return group(
        shape(pts, "masonry", ACC.slateDk, "horizontal"),
        shape([...rail, ...railBot.slice().reverse()], "masonry", ACC.obsidian, null),
        pen(rail, 1.25, { press: [1, 1] }),
        shape(opening(820, 686, 40, 32, "round"), "interior", null, null),
      );
    })(),

    // THE STONE DOORS IN THE SPAWN — Towering double black-basalt doors inlaid with bronze woodland & field panels!
    // Sits cleanly centered at x=880..930 flush above the dais (x=874..936) with ZERO ceiling contact!
    (() => {
      const dx = 880, dy = 608, dw = 50, dh = 62;
      const frame = opening(dx - 6, dy - 6, dw + 12, dh + 6, "pointed");
      const doorPoly = opening(dx, dy, dw, dh, "pointed");
      return group(
        shape(frame, "masonry", null, "cross"),
        shape(doorPoly, "roof", ACC.obsidian, null),
        pen(doorPoly, 1.35, { press: [1, 1], curved: false }),
        shape(box(dx + 7, dy + 20, 14, 34), "metal", ACC.bronze, null),
        shape(box(dx + 29, dy + 20, 14, 34), "metal", ACC.bronze, null),
        strokes([
          [[dx + dw * 0.5, dy + 4], [dx + dw * 0.5, dy + dh]],
          [[dx + 9, dy + 31], [dx + 19, dy + 31]],
          [[dx + 9, dy + 43], [dx + 19, dy + 43]],
          [[dx + 31, dy + 31], [dx + 41, dy + 31]],
          [[dx + 31, dy + 43], [dx + 41, dy + 43]],
        ], 0.85, null),
        shape(ring(dx + 21, dy + 38, 2.2, 2.2, 8), "metal", ACC.bronzeLt, null),
        shape(ring(dx + 29, dy + 38, 2.2, 2.2, 8), "metal", ACC.bronzeLt, null),
      );
    })(),
  );

  // ── 3. SYMMETRIC EASTERN DESCENT STAIR FLIGHTS (x=936..968, y=718..848) cleanly INSIDE open shaft! ──
  parts.push(
    stairs(938, 788, 28, 68, 7, { tint: null, flip: true, solid: false }),
    shape(box(956, 788, 12, 4), "masonry", null, null),
    stairs(938, 848, 28, 56, 6, { tint: null, flip: false, solid: true }),
    pen([[936, 718], [936, 800]], 0.9, { press: [1, 1], curved: false }),
    pen([[968, 718], [968, 848]], 0.9, { press: [1, 1], curved: false }),
  );

  return group(parts);
}

// Layer 6: Tier IV — Deep Basalt Keel: DRY Intact Treasure Vaults (Left) & Empty Tunnels (Right)
// Both chambers connect via REAL arched doorways to the central Well shaft (ZERO bleeding water, ZERO unlabelled vaults!)
function drawTierFourKeelVaults() {
  const parts = [];
  const yTop = 742, yFloor = 848;

  // Enclosed West Treasure Vault descent stair flights cleanly INSIDE the open merged shaft (x=474..506)!
  parts.push(
    stairs(476, 788, 28, 68, 7, { tint: null, flip: false, solid: false }),
    shape(box(474, 788, 12, 4), "masonry", null, null),
    stairs(476, yFloor, 28, 56, 6, { tint: null, flip: true, solid: true }),
    pen([[474, 718], [474, yFloor]], 0.9, { press: [1, 1], curved: false }),
    pen([[506, 718], [506, 800]], 0.9, { press: [1, 1], curved: false }),
  );

  // ── 1. TREASURE VAULTS (x=508..688, y=742..848) — Dry vaulted reliquary bays ──
  const vaultOuter = opening(504, yTop - 4, 188, yFloor - yTop + 6, "vault");
  const vaultInner = opening(508, yTop + 2, 180, yFloor - yTop - 2, "vault");
  parts.push(
    shape(vaultOuter, "masonry", null, "brick"),
    shape(vaultInner, "cutaway", null, null),
    pen([[508, 790], [688, 790]], 0.82, { press: [0.9, 0.9], curved: false }),
    basaltColumn(566, 790, yFloor, 8.5),
    basaltColumn(626, 790, yFloor, 8.5),
    // Real arched doorways connecting West stair (left) and Central Well shaft (right)!
    basaltDoor(498, yFloor, 20, 38, { open: true, profile: "round", skew: 0.5 }),
    basaltDoor(682, yFloor, 24, 42, { open: true, profile: "round", skew: -0.5 }),
    // Enchanted arms, bronze-bound relic chests & gilded pedestal inside the three dry reliquary bays
    shape([[522, yFloor], [522, yFloor - 18], [552, yFloor - 18], [552, yFloor]], "masonry", ACC.timber, null),
    shape(box(520, yFloor - 22, 34, 5), "metal", ACC.bronze, null),
    shape([[582, yFloor], [585, yFloor - 24], [610, yFloor - 24], [613, yFloor]], "masonry", ACC.slateDk, null),
    shape(diamond(598, yFloor - 32, 6, 8), "metal", ACC.bronzeLt, null),
    shape([[640, yFloor], [640, yFloor - 20], [672, yFloor - 20], [672, yFloor]], "masonry", ACC.ebony, null),
    shape(box(638, yFloor - 24, 36, 5), "metal", ACC.bronze, null),
    pen([[575, yFloor - 34], [575, yFloor - 4]], 1.2, { press: [0.9, 0.9], curved: false }),
    pen([[570, yFloor - 26], [580, yFloor - 26]], 1.0, { press: [0.9, 0.9], curved: false }),
  );

  // ── 2. EMPTY TUNNELS (x=748..934, y=742..848) — Dry vaulted deep K'Chain basalt corridors! ──
  // Cleanly labelled on the resting plate, connected via REAL arched doorways to the central Well shaft
  // (left) and the eastern descent stair (right)! ZERO bleeding water, ZERO floating lines!
  const tunnelsOuter = opening(744, yTop - 4, 194, yFloor - yTop + 6, "vault");
  const tunnelsInner = opening(748, yTop + 2, 186, yFloor - yTop - 2, "vault");
  parts.push(
    shape(tunnelsOuter, "masonry", null, "brick"),
    shape(tunnelsInner, "interior", null, null),
    // Smooth stately receding arched basalt tunnel portals (zero jagged stair-stepped tops, zero floating horizontal line!)
    basaltDoor(774, yFloor, 34, 52, { open: true, profile: "round", skew: 1 }),
    basaltDoor(824, yFloor, 32, 48, { open: true, profile: "chamfer", skew: 1 }),
    basaltDoor(872, yFloor, 28, 44, { open: true, profile: "pointed", skew: 0 }),
    // Real arched doorways connecting Central Well shaft (left) and symmetric East descent stair (right)!
    basaltDoor(732, yFloor, 24, 42, { open: true, profile: "round", skew: -1 }),
    basaltDoor(924, yFloor, 20, 38, { open: true, profile: "taper" }),
  );

  // Crisp vertical dashed leader anchoring "Well in the main chamber" resting label cleanly below the floating keel!
  parts.push(dashedLeader(718, 902, 718, 854));

  return group(parts);
}

// Structural corbel stone brackets supporting the three cantilevered exterior ledges (zero floating lines!)
function drawExteriorCorbels() {
  const brackets = [
    [[260, 258], [260, 294], [242, 274]],
    [[1132, 304], [1132, 340], [1152, 318]],
    [[1130, 440], [1130, 472], [1150, 452]],
  ];
  return group(brackets.map((b) => shape(b, "masonry", ACC.slateDk, null)));
}

function buildMoonsSpawnScene() {
  return group(
    drawAtmosphericDraft(),
    drawFloatingBasaltMassif(),
    drawExteriorLedges(),
    drawTierOneAndWestStairwell(),
    drawTierTwoCityAndCaverns(),
    drawTierThreeAssembly(),
    drawTierFourKeelVaults(),
    drawExteriorCorbels(),
    drawTitlePlaque(),
  );
}

module.exports = {
  ACC,
  buildMoonsSpawnScene,
};
