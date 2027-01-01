// Canonical standard-3 museum-print architectural cross-section for malazan-moons-spawn
// ("Moon’s Spawn · The Floating Basalt Keep", Tier 2 atlas elevation).
// Renders cleanly across Mythograph's shared Folio, Blueprint (Relief), and monochrome Ink styles:
//   - horizon: 960 (strictly airborne floating basalt keep in open paper sky)
//   - strictly reference-only base architecture (sOf = 0, tOf = 0, zero cartoon figures)
//   - 2 toggleable geography.overlays[] (defaultOn: false):
//       1) Siege of Pale bombardment
//       2) Black Coral descent and submerged vaults
//   - 5 canonical volumes (Forge of the High Mage, Gardens of the Moon, Memories of Ice,
//     Toll the Hounds, Orb Sceptre Throne) with unbroken solo character routes routed
//     strictly through open doorways, foreground walkways, and open-tread stair flights!
"use strict";

const path = require("node:path");
const zlib = require("node:zlib");
const { tidy, lean, faults, weigh } = require("../../kit/write");
const { misdrawn } = require("../../kit/sheets/cutaway");
const { tagSheet, tellNames, outBase } = require("../../kit/source");
const { compile } = require("../../data");
const { renderThumbSVG } = require("../../build");
const {
  getGroup,
  getSheet,
  resolveSheetDir,
  resolveCitations,
  buildSourceIndex,
  writeCompactJSON,
  writeStage,
  curly,
  descendantPlaces,
  climbTo,
} = require("./common");
const { buildMoonsSpawnScene } = require("./moons-spawn-scene");

const SHEET_ID = "malazan-moons-spawn";

// All 26 Moon's Spawn architectural anchors mapped onto exact cutaway chambers & exterior ledges.
// - Root fortress anchor ("Moon's Spawn") sits on the flat entry vestibule floor with minZoom: 16
//   so it NEVER prints a spurious interior stairwell detail label at 268%/413% zoom!
// - All 18 primary chambers, vaults, well, and exterior ledges carry resting engraved titles (>= 16.4u).
// - All 7 zoom-tier sub-chamber details have generous offsets strictly inside open chamber air!
const PLACE_SPEC = {
  // Exterior Crown, Portal & Watch Ledges
  "moons-ledge": {
    name: "Ledge on Moon’s Spawn",
    at: [214, 242],
    titleAt: [96, 208],
    size: 16.6,
    wrap: 12,
  },
  "moons-portal": {
    nameKey: "portal-short",
    at: [256, 208],
    offset: [-10, -14],
    minZoom: 2.2,
  },
  "moons-spawn-2": {
    name: "Moon’s Spawn",
    at: [340, 354],
    offset: [0, -14],
    minZoom: 16,
  },
  "high-ledge-on-moons-spawn": {
    name: "High ledge on Moon’s Spawn",
    at: [1092, 170],
    titleAt: [1252, 108],
    size: 16.6,
    wrap: 14,
  },
  "watch-ledge": {
    name: "Watch ledge",
    at: [1178, 290],
    titleAt: [1292, 260],
    size: 16.8,
  },
  "narrow-way": {
    name: "Narrow way",
    at: [1096, 310],
    offset: [0, -22],
    minZoom: 2.4,
  },
  "high-ledge": {
    name: "Spinnock’s high ledge",
    at: [1176, 426],
    titleAt: [1302, 412],
    size: 16.6,
    wrap: 12,
  },

  // Tier I — Lord's Sanctum & High Audience Galleries (all anchors sit on open foreground walkway y=354!)
  "stone-sleeping-plinth": {
    name: "Stone sleeping plinth",
    at: [418, 354],
    offset: [0, -48],
    minZoom: 2.4,
  },
  "dark-watch-room": {
    name: "Dark watch room",
    at: [470, 354],
    offset: [0, 16],
    titleAt: [432, 228],
    size: 16.6,
    wrap: 11,
  },
  "dark-antechamber-in-moons-spawn": {
    name: "Dark antechamber",
    at: [548, 354],
    offset: [0, -56],
    minZoom: 2.4,
  },
  "adapted-reception-hall": {
    name: "Reception hall",
    at: [642, 354],
    titleAt: [642, 228],
    size: 16.8,
    wrap: 10,
  },
  "side-chamber-in-moons-spawn": {
    name: "Side chamber",
    at: [752, 354],
    titleAt: [752, 228],
    size: 16.8,
    wrap: 10,
  },
  "rakes-throne-room": {
    name: "Rake’s throne room",
    at: [868, 354],
    titleAt: [930, 218],
    size: 17.6,
  },
  "raised-dais": {
    name: "Dais of Rake’s throne room",
    at: [976, 316],
    offset: [0, -24],
    minZoom: 2.4,
  },

  // Tier II — Interior Tiste Andii City, Basalt Halls & Silanah's Caverns
  "basalt-halls": {
    name: "Basalt halls",
    at: [438, 532],
    titleAt: [440, 404],
    size: 17.2,
  },
  "silent-halls": {
    name: "Silent halls",
    at: [586, 532],
    titleAt: [586, 404],
    size: 17.0,
  },
  "city-inside-moons-spawn": {
    name: "City inside Moon’s Spawn",
    at: [784, 532],
    titleAt: [784, 400],
    size: 17.6,
  },
  "moons-caverns": {
    name: "Caverns of Moon’s Spawn",
    at: [1024, 510],
    titleAt: [1022, 412],
    size: 16.8,
    wrap: 13,
  },

  // Tier III — Prisoners' Narrow Cell & Expanded Grand Assembly Chamber (wide open ceiling over Stone doors!)
  "prisoners-narrow-cell": {
    name: "Prisoners’ narrow cell",
    at: [412, 708],
    titleAt: [412, 590],
    size: 16.6,
    wrap: 11,
  },
  "thick-pillar": {
    name: "Thick pillar",
    at: [537, 708],
    offset: [18, -32],
    minZoom: 2.4,
  },
  "assembly-chamber-in-the-spawn": {
    name: "Assembly chamber",
    at: [622, 708],
    titleAt: [614, 588],
    size: 17.4,
  },
  "well-in-the-main-chamber": {
    name: "Well in the main chamber",
    at: [718, 738],
    titleAt: [718, 922],
    size: 16.4,
  },
  "curving-black-stairs": {
    name: "Curving black stairs",
    at: [812, 686],
    titleAt: [792, 616],
    size: 16.6,
    wrap: 11,
  },
  "stone-doors-in-the-spawn": {
    name: "Stone doors",
    at: [905, 666],
    titleAt: [905, 584],
    size: 16.6,
  },

  // Tier IV — Dry Intact Deep Basalt Keel: Treasure Vaults (Left) & Empty Tunnels (Right)
  "treasure-vaults": {
    name: "Treasure vaults",
    at: [596, 834],
    titleAt: [596, 770],
    size: 17.0,
  },
  "empty-tunnels": {
    name: "Empty tunnels",
    at: [840, 834],
    titleAt: [840, 770],
    size: 17.0,
  },
};

// Zoomable architectural zones for reader focus & inspection
const REGIONS = {
  "Ledge on Moon’s Spawn": [42, 166, 338, 206],
  "Rake’s throne room": [360, 178, 876, 198],
  "City inside Moon’s Spawn": [346, 368, 892, 184],
  "Assembly chamber": [348, 548, 690, 184],
  "Treasure vaults": [454, 726, 514, 196],
};

// Curated solo character itineraries across all 5 canonical volumes (from sources/malazan/itineraries.json)
const VOLUME_ROUTES = {
  "forge-of-the-high-mage": {
    limitsKey: "limits-fhm",
    items: [
      { id: "forge-of-the-high-mage/endest-silann", major: true, tint: "#9c2f24", noteKey: "rt-fhm-endest" },
      { id: "forge-of-the-high-mage/feral", major: false, tint: "#6e3d8c", noteKey: "rt-fhm-feral" },
      { id: "forge-of-the-high-mage/anomander-rake", major: true, tint: "#1f5c6e", noteKey: "rt-fhm-rake" },
    ],
  },
  "gardens-of-the-moon": {
    limitsKey: "limits-gm",
    items: [
      { id: "gardens-of-the-moon/anomander-rake", major: true, tint: "#1f5c6e", noteKey: "rt-gm-rake" },
    ],
  },
  "memories-of-ice": {
    limitsKey: "limits-mi",
    items: [
      { id: "memories-of-ice/ganoes-paran", major: true, tint: "#9c2f24", noteKey: "rt-mi-paran" },
      { id: "memories-of-ice/quick-ben", major: true, tint: "#2b6782", noteKey: "rt-mi-quick-ben" },
    ],
  },
  "toll-the-hounds": {
    limitsKey: "limits-th",
    items: [
      { id: "toll-the-hounds/apsalara", major: true, tint: "#7c4b8a", noteKey: "rt-th-apsalara" },
    ],
  },
  "orb-sceptre-throne": {
    limitsKey: "limits-ost",
    items: [
      { id: "orb-sceptre-throne/antsy", major: true, tint: "#9c2f24", noteKey: "rt-ost-antsy" },
      { id: "orb-sceptre-throne/orchid", major: true, tint: "#2b6782", noteKey: "rt-ost-orchid" },
      { id: "orb-sceptre-throne/corien", major: false, tint: "#8f5418", noteKey: "rt-ost-corien" },
      { id: "orb-sceptre-throne/seris", major: false, tint: "#6e3d8c", noteKey: "rt-ost-seris" },
      { id: "orb-sceptre-throne/cull-heel", major: false, tint: "#2a6644", noteKey: "rt-ost-cull" },
      { id: "orb-sceptre-throne/hemper-grin", major: false, tint: "#5b6220", noteKey: "rt-ost-hemper" },
    ],
  },
};

// Architecturally faithful directed interior passages threading STRICTLY along:
//   - open foreground Tier I walkway (y=354, clear of recessed furniture & Throne Dais!),
//   - open switchback stair treads inside the unbroken West Stairwell (down-left -> mid-landing -> down-right!),
//   - open arched east doorway out of Rake's throne room up Narrow way treads & through the open Watch ledge portal,
//   - open foreground Tier II/III aisles and sweeping open treads of Curving black stairs!
// ZERO walls pierced! ZERO floor beams pierced! ZERO stair undersides pierced!
const DIRECTED_LEG = {
  // Forge of the High Mage (Endest Silann, Feral, Anomander Rake)
  // Downward West Stairwell track rides cleanly in open air ON TOP of Flight A (down-left) & Flight B (down-right)
  "stone-sleeping-plinth||basalt-halls": {
    via: [[358, 354], [344, 356], [318, 396], [296, 434], [296, 446], [322, 488], [346, 526], [362, 532]],
  },
  // Upward West Stairwell track rides parallel 7u higher ON TOP of the same open stair treads!
  "basalt-halls||dark-watch-room": {
    via: [[362, 524], [348, 518], [326, 480], [302, 444], [302, 430], [324, 392], [346, 348], [362, 348], [438, 348]],
  },
  "dark-watch-room||adapted-reception-hall": {
    via: [[502, 354], [548, 354], [590, 354]],
  },
  // Walks unobstructed along open foreground Tier I walkway (y=354, clear of recessed Dais!)
  // straight through the open east Throne Room doorway (x=1046) & up the open Narrow way stairs!
  "adapted-reception-hall||narrow-way": {
    via: [[694, 354], [752, 354], [810, 354], [930, 354], [1046, 354], [1064, 342]],
  },
  // Climbs open Narrow way steps & walks straight OUT the open arched Watch ledge portal (x=1136, y=288)!
  "narrow-way||watch-ledge": {
    via: [[1132, 286]],
  },
  "watch-ledge||moons-spawn-2": {
    breakKey: "brk-endest-return",
  },
  "moons-spawn-2||dark-antechamber-in-moons-spawn": {
    via: [[362, 356], [436, 356], [502, 356]],
  },
  "dark-antechamber-in-moons-spawn||side-chamber-in-moons-spawn": {
    via: [[590, 356], [694, 356]],
  },
  "watch-ledge||side-chamber-in-moons-spawn": {
    breakKey: "brk-rake-epilogue",
  },

  // Gardens of the Moon (Anomander Rake climbing open Entry Stair & stepping OUT the open Upper Portal onto Ledge)
  "moons-spawn-2||moons-ledge": {
    via: [[332, 346], [292, 250], [268, 244]],
  },

  // Memories of Ice (Ganoes Paran & Quick Ben inside Rake's Throne Room)
  "rakes-throne-room||raised-dais": {
    via: [[918, 354], [946, 326]],
  },
  "raised-dais||rakes-throne-room": {
    via: [[944, 336], [912, 356]],
  },
  "raised-dais||moons-spawn-2": {
    via: [[938, 350], [808, 350], [694, 350], [588, 350], [502, 350], [362, 350]],
  },

  // Toll the Hounds (Lady of Thieves climbing Tier II -> West Stairwell open treads -> Vestibule)
  "silent-halls||moons-spawn-2": {
    via: [[522, 532], [438, 532], [362, 532], [346, 524], [298, 444], [298, 432], [344, 352]],
  },

  // Orb Sceptre Throne (Antsy, Orchid, Corien, Seris, Cull Heel, Hemper Grin)
  "prisoners-narrow-cell||assembly-chamber-in-the-spawn": {
    via: [[466, 708], [516, 708], [576, 708]],
  },
  "assembly-chamber-in-the-spawn||curving-black-stairs": {
    via: [[686, 708], [758, 708]],
  },
  "curving-black-stairs||stone-doors-in-the-spawn": {
    via: [[868, 668]],
  },
  "stone-doors-in-the-spawn||assembly-chamber-in-the-spawn": {
    via: [[866, 662], [808, 682], [756, 702], [684, 702]],
  },
  "assembly-chamber-in-the-spawn||stone-doors-in-the-spawn": {
    via: [[688, 712], [762, 712], [818, 688], [872, 668]],
  },
  "stone-doors-in-the-spawn||thick-pillar": {
    via: [[866, 664], [806, 686], [756, 700], [622, 700]],
  },
  "thick-pillar||assembly-chamber-in-the-spawn": {
    via: [[580, 710]],
  },
  "prisoners-narrow-cell||stone-doors-in-the-spawn": {
    breakKey: "brk-cell-doors",
  },
  "prisoners-narrow-cell||thick-pillar": {
    via: [[466, 706], [498, 706]],
  },
};

function entityTag(ids) {
  if (!Array.isArray(ids) || !ids.length) return undefined;
  return ids.length === 1 ? ids[0] : [...ids];
}

function generate(outBaseDir) {
  const groupData = getGroup();
  const { sheet } = getSheet(SHEET_ID);
  const dir = resolveSheetDir(SHEET_ID, outBaseDir);
  const cap = (sheet.wording && sheet.wording.captions) || {};

  const descSet = descendantPlaces(groupData, "moons-spawn-2");
  const placedSet = new Set(Object.keys(PLACE_SPEC));
  const nameOf = (pid) => {
    const spec = PLACE_SPEC[pid];
    return spec.nameKey ? curly(cap[spec.nameKey]) : spec.name;
  };

  // 1. Build 5 canonical book files with unbroken solo character routes from sources/malazan/itineraries.json
  const books = [];
  const bookFiles = [];
  const legPairs = [];

  for (let bi = 0; bi < sheet.books.length; bi++) {
    const bSpec = sheet.books[bi];
    const workId = bSpec.work_id;
    const vol = groupData.byId.volumes.get(workId);
    const cfg = VOLUME_ROUTES[workId];
    if (!vol || !cfg) throw new Error(`${SHEET_ID}: missing volume config for "${workId}"`);

    const bSrc = buildSourceIndex(groupData, [], { autoAdd: true });
    const routes = [];

    for (const item of cfg.items) {
      const it = groupData.byId.itineraries.get(item.id);
      if (!it) throw new Error(`${SHEET_ID}: unknown itinerary "${item.id}"`);

      const rawVisits = [];
      for (const v of it.visits || []) {
        if (!descSet.has(v.place_id) && !climbTo(groupData, v.place_id, descSet)) continue;
        const targetPid = climbTo(groupData, v.place_id, placedSet);
        if (!targetPid) continue;
        rawVisits.push({ ...v, targetPid });
      }

      const kept = rawVisits.filter((v, i, all) => i === 0 || all[i - 1].targetPid !== v.targetPid);
      if (kept.length < 2) {
        throw new Error(`${SHEET_ID}: itinerary "${item.id}" has fewer than 2 distinct Moon's Spawn stops`);
      }

      const visits = kept.map((v) => ({
        id: v.id,
        place: nameOf(v.targetPid),
        label: curly(v.label || nameOf(v.targetPid)),
        locator: v.locator,
        note: curly(v.note),
        refs: bSrc.refs(v.refs || []),
      }));

      for (let i = 1; i < kept.length; i++) {
        legPairs.push([kept[i - 1].targetPid, kept[i].targetPid]);
      }

      const entId = entityTag(it.traveler_ids);
      routes.push({
        name: curly(it.name),
        ...(item.major ? { major: true } : {}),
        ...(entId ? { entity_id: entId } : {}),
        tint: item.tint,
        note: curly(cap[item.noteKey]),
        refs: [...new Set(visits.flatMap((v) => v.refs))].sort((a, b) => a - b),
        stops: visits.map((v) => v.place),
        visits,
      });
    }

    const fileName = `book-${String(bi + 1).padStart(2, "0")}.json`;
    bookFiles.push(fileName);
    books.push({
      title: vol.title,
      series: sheet.title,
      limits: curly(cap[cfg.limitsKey]),
      sources: bSrc.list,
      routes,
    });
  }

  // 2. Build places: visited chambers -> settlements (kind: "illustrated"); unvisited landmarks -> details
  const visitedNames = new Set(books.flatMap((b) => b.routes.flatMap((r) => r.stops)));
  const settlements = {};
  const details = {};
  const titles = {};
  const ids = {};

  for (const [pid, cfg] of Object.entries(PLACE_SPEC)) {
    const rec = groupData.byId.places.get(pid);
    if (!rec) throw new Error(`${SHEET_ID}: unknown place "${pid}"`);
    const pname = nameOf(pid);
    const hasTitle = Boolean(cfg.titleAt);
    const mz = cfg.minZoom ?? (hasTitle ? 16 : 2.4);

    if (visitedNames.has(pname)) {
      settlements[pname] = {
        at: cfg.at,
        offset: cfg.offset || [0, -14],
        ...(rec.major ? { major: true } : {}),
        kind: "illustrated",
        minZoom: mz,
      };
    } else {
      details[pname] = {
        at: cfg.at,
        offset: cfg.offset || [0, -14],
        kind: "landmark",
        minZoom: mz,
      };
    }

    if (hasTitle) {
      titles[pname] = {
        at: cfg.titleAt,
        size: cfg.size,
        kind: "plain",
        ...(cfg.wrap ? { wrap: cfg.wrap } : {}),
      };
    }
    ids[pname] = pid;
  }

  // Top-left archival museum title plaque typography (ALL >= 16.4u -> >= 14.76u in Blueprint!)
  titles[sheet.name] = { at: [218, 60], size: 20.4, kind: "tier", wrap: 22 };
  titles[sheet.title] = { at: [218, 114], size: 16.8, kind: "plain" };
  titles[sheet.author] = { at: [218, 134], size: 16.4, kind: "plain" };
  titles[cap[sheet.axes.says]] = { at: [218, 166], size: 16.4, kind: "plain", wrap: 21 };

  const places = {
    settlements,
    titles,
    details,
    regions: REGIONS,
    ids,
  };

  // 3. Build architecturally routed directed passages for every walked leg
  const seenLegs = new Set();
  const passages = [];
  for (const [fromPid, toPid] of legPairs) {
    const dk = `${fromPid}||${toPid}`;
    if (seenLegs.has(dk)) continue;
    seenLegs.add(dk);
    const spec = DIRECTED_LEG[dk];
    if (!spec) {
      throw new Error(`${SHEET_ID}: missing architectural passage spec for "${dk}"`);
    }
    if (spec.breakKey) {
      passages.push({
        from: nameOf(fromPid),
        to: nameOf(toPid),
        directed: true,
        break: curly(cap[spec.breakKey]),
      });
    } else {
      passages.push({
        from: nameOf(fromPid),
        to: nameOf(toPid),
        directed: true,
        via: spec.via,
        mode: "land",
      });
    }
  }

  // 4. Assemble strictly reference-only architectural cutaway geometry (sOf = 0, tOf = 0)
  const rawScene = buildMoonsSpawnScene();
  const scene = tidy(lean(rawScene, { off: 0.22, under: 42 }));
  if (scene.structures.some((s) => s.of) || scene.lines.some((l) => l.of)) {
    throw new Error(`${SHEET_ID}: reference cutaway must keep sOf = 0`);
  }
  if (Object.values(titles).some((t) => t.of)) {
    throw new Error(`${SHEET_ID}: reference cutaway must keep tOf = 0`);
  }

  // 5. Two toggleable canonical overlays (defaultOn: false), worded strictly from wording.captions
  const overlays = [
    {
      id: "moons-spawn-pale-siege",
      label: curly(cap["ov-pale-label"]),
      note: curly(cap["ov-pale-note"]),
      defaultOn: false,
      kind: "front",
      color: "#9c2f24",
      polygons: [
        // Sorcerous bombardment shock envelope along the sheer western basalt flank & Ledge bastion
        {
          points: [
            [150, 212], [234, 206], [282, 266], [282, 408], [308, 548],
            [356, 686], [278, 710], [214, 578], [182, 428], [152, 304],
          ],
          opacity: 0.16,
          hatch: "diag",
          smooth: true,
        },
        // Fractured upper-west rampart blast zone beneath Ledge on Moon's Spawn
        {
          points: [
            [192, 264], [268, 264], [288, 346], [234, 376], [188, 326],
          ],
          opacity: 0.18,
          hatch: "cross",
          smooth: true,
        },
      ],
      lines: [
        { points: [[48, 694], [118, 560], [184, 410], [230, 268]], width: 2.3, smooth: true },
        { points: [[74, 756], [148, 622], [208, 496], [244, 386]], width: 2.1, smooth: true },
        { points: [[112, 818], [186, 696], [242, 584], [270, 504]], width: 1.9, dash: [6, 3], smooth: true },
        { points: [[214, 248], [160, 272], [114, 314]], width: 2.0, dash: [5, 3], smooth: true },
      ],
      markers: [
        { at: [214, 248], r: 5.0, kind: "ring" },
        { at: [244, 386], r: 4.8, kind: "diamond" },
        { at: [270, 504], r: 4.8, kind: "diamond" },
        { at: [312, 622], r: 4.5, kind: "triangle" },
      ],
    },
    {
      id: "moons-spawn-coral-descent",
      label: curly(cap["ov-coral-label"]),
      note: curly(cap["ov-coral-note"]),
      defaultOn: false,
      kind: "current",
      color: "#226488",
      polygons: [
        // Coral Bay submersion waterline enveloping the lower keel, Treasure vaults & Empty tunnels
        {
          points: [
            [184, 884], [336, 868], [472, 742], [698, 742], [700, 714], [736, 714],
            [738, 742], [946, 742], [1062, 868], [1216, 884], [1168, 932], [232, 932],
          ],
          opacity: 0.16,
          hatch: "horiz",
          smooth: true,
        },
        // Flooded keel vault interior around Treasure vaults & Empty tunnels
        {
          points: [[508, 792], [934, 792], [934, 848], [508, 848]],
          opacity: 0.18,
          hatch: "diag",
          smooth: false,
        },
      ],
      lines: [
        // Coral Bay descent arc & Endest Silann's containment current around the keel
        { points: [[1174, 558], [1126, 718], [1004, 846], [786, 898]], width: 2.3, smooth: true },
        // Surging seawater rising up the Well in the main chamber shaft
        { points: [[718, 888], [718, 816], [718, 716]], width: 2.2, smooth: false },
        // Resurfacing trajectory raising Moon's Spawn out of Coral Bay toward the Pannion Keep
        { points: [[422, 888], [322, 766], [268, 622], [244, 482]], width: 2.1, dash: [7, 3], smooth: true },
      ],
      markers: [
        { at: [718, 718], r: 4.8, kind: "ring" },
        { at: [596, 834], r: 4.6, kind: "square" },
        { at: [840, 834], r: 4.6, kind: "ring" },
        { at: [786, 898], r: 4.8, kind: "triangle" },
      ],
    },
  ];

  const geography = {
    chart: "elevation",
    horizon: 960,
    allEstimated: true,
    overlays,
    structures: scene.structures,
    lines: scene.lines,
    note: curly(sheet.note),
    sources: resolveCitations(groupData, sheet.sources),
  };

  // Tag places.ids, places.about, places.told, and book visit told ranges from sources/malazan/
  const tagGroup = {
    ...groupData,
    sheets: {
      ...groupData.sheets,
      [SHEET_ID]: { ...sheet, wording: { ...sheet.wording, tells: {} } },
    },
  };
  tagSheet(tagGroup, SHEET_ID, { geography, places, books });
  for (const [name, pid] of Object.entries(ids)) {
    (places.ids ||= {})[name] ??= pid;
  }
  tellNames(tagGroup, SHEET_ID, places, books);

  const errs = faults({
    id: SHEET_ID,
    name: sheet.name,
    note: geography.note,
    sources: geography.sources,
    geography,
    places,
    passages,
    books,
  });
  if (errs.length) {
    throw new Error(`faults() failed for ${SHEET_ID}:\n  - ` + errs.join("\n  - "));
  }

  const buildings = [
    [32, 26, 372, 122],     // Museum title plaque
    [212, 62, 1018, 836],   // Floating basalt massif, cutaway tiers & keel vaults
  ];
  const bad = misdrawn({ geography, places, buildings }).filter((m) => /plain rectangle/.test(m));
  if (bad.length) {
    throw new Error(`misdrawn() failed for ${SHEET_ID}:\n  - ` + bad.join("\n  - "));
  }

  const mapDoc = {
    version: 1,
    standard: 3,
    tier: sheet.tier || "atlas",
    id: SHEET_ID,
    name: sheet.name,
    title: sheet.title,
    author: sheet.author,
    category: sheet.category,
    layout: "dense",
    preview: [14, 14, 1372, 932],
    geography: "geography.json",
    places: "places.json",
    passages: "passages.json",
    books: bookFiles,
  };

  writeCompactJSON(path.join(dir, "map.json"), mapDoc);
  writeCompactJSON(path.join(dir, "geography.json"), geography);
  writeCompactJSON(path.join(dir, "places.json"), places);
  writeCompactJSON(path.join(dir, "passages.json"), passages);
  for (let i = 0; i < books.length; i++) {
    writeCompactJSON(path.join(dir, bookFiles[i]), books[i]);
  }
  writeStage(dir, "live");

  const mapPath = path.join(dir, "map.json");
  const stats = weigh(mapPath);
  const [world] = compile({ ids: [], spec: mapPath, reliefTier: "none" }).worlds;
  const gzipBytes = zlib.gzipSync(Buffer.from(renderThumbSVG(world), "utf8")).length;
  const totalRoutes = books.reduce((n, b) => n + b.routes.length, 0);
  const totalStops = books.reduce((n, b) => n + b.routes.reduce((m, r) => m + r.stops.length, 0), 0);
  console.log(
    `[${SHEET_ID}] wrote ${dir} | structures=${scene.structures.length} lines=${scene.lines.length} overlays=${overlays.length} passages=${passages.length} books=${books.length} routes=${totalRoutes} stops=${totalStops} | plate=${(stats.bytes / 1024).toFixed(1)} KiB raw / ${(gzipBytes / 1024).toFixed(1)} KiB gzip (limit ${stats.limit / 1024} KiB)`,
  );
  return { dir, spec: mapPath, ...stats, gzipBytes };
}

if (require.main === module) {
  generate(outBase());
}

module.exports = { generate, SHEET: SHEET_ID };
