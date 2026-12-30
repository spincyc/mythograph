// Reference-only base map (standard: 3) for Sheet 1: urth — Urth & the Commonwealth.
// At rest renders ONLY the timeless southern-hemisphere continental geography (climate: "south"),
// Cordillera & carved mountains, non-crossing SW-draining Commonwealth rivers (Gyoll & Fluminis
// through Os, Vici, Gurgustii), Lake Diuturna, organic biomes, SDF river-hugging Nessus city
// fabric with engraved bastion rampart, permanent roads/sea lanes, timeless settlements,
// two bordered insets ("Scales differ") for Yesod/Starship (with red Verthandi) and Ushas/Brook
// Madregot, cool polar Glacies wash, compass rose, scale bar, and reference-only key.
// ZERO baked character paths, ZERO story vignettes/figures, ZERO event captions, ZERO route owners.
// Every solo character journey, guided reading tour, and character_groups overlay layers dynamically
// in the reader from books/*.json and passages.json.
// All literary prose, names, notes, visits, tours, groups, and citations come strictly from
// sources/solar-cycle/ via ./common (tools/kit/source.js).
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const K = require("../../kit/shapes");
const { weigh } = require("../../kit/write");
const { sheetWords, tagSheet } = require("../../kit/source");
const {
  getGroup,
  getSheet,
  resolveSheetDir,
  buildSourceIndex,
  scopeFilter,
  writeCompactJSON,
  writeStage,
  sheetBooks,
  sheetTours,
  shortLabel,
  curly,
} = require("./common");
const G = require("./urth-geo");

const { round } = K;
const SHEET_ID = "urth";

// ── 1. Visual Coordinates, Offsets & Clean Progressive Zoom Hierarchy ────────
// Resting (1x): every settlement carries major: true (14.8u..15.6u), clear of coasts/rivers/walls.
// 2.5x Nessus zoom: ONLY Citadel of Nessus + 7 well-spaced anchors unlock (zero tangle!).
// Deep zoom (>= 3.6x): finer urban stops; micro-rooms (>= 4.8x) deferred to solar-nessus.

const SETTLEMENT_LAYOUT = {
  // ── Nessus & Citadel of Nessus (1x shows Nessus & Citadel strictly clear of the organic rampart)
  nessus: { at: [774, 624], offset: [-14, 4], major: true, kind: "capital" },
  "citadel-of-nessus": { at: [860, 616], offset: [14, 4], major: true, kind: "fortress" },
  // 2.5x Nessus anchors (7 cleanly spaced sites >= 30u apart; matches solar-cycle.test.js)
  "piteous-gate": { at: [822, 558], offset: [10, -4], minZoom: 1.9 },
  "botanic-gardens": { at: [786, 594], offset: [-10, -4], minZoom: 2.1 },
  "matachin-tower": { at: [842, 600], offset: [32, 1], minZoom: 2.0 },
  "citadel-library": { at: [856, 588], offset: [16, -6], minZoom: 2.2 },
  "house-azure": { at: [856, 654], offset: [10, 8], minZoom: 2.1 },
  "western-nessus-inn": { at: [768, 652], offset: [-10, 6], minZoom: 2.2 },
  "southern-ruins-of-nessus": { at: [716, 718], offset: [10, 10], minZoom: 1.8 },
  // Deep-zoom Nessus & Citadel stops (minZoom >= 3.6 so 2.5x stays museum-clean!)
  "gyoll-river": { at: [818, 584], offset: [10, -4], minZoom: 3.6 },
  "citadel-necropolis": { at: [846, 586], offset: [10, -6], minZoom: 3.8 },
  "atrium-of-time": { at: [868, 632], offset: [10, 4], minZoom: 3.8 },
  "bear-tower": { at: [834, 626], offset: [-10, 6], minZoom: 4.2 },
  "witches-keep": { at: [858, 602], offset: [10, -6], minZoom: 4.2 },
  "inn-of-lost-loves": { at: [776, 586], offset: [-10, -4], minZoom: 3.6 },
  "sanguinary-field": { at: [786, 568], offset: [-10, -6], minZoom: 3.8 },
  "cathedral-of-the-pelerines": { at: [770, 610], offset: [-10, -6], minZoom: 4.0 },
  "rag-shop": { at: [776, 634], offset: [-10, 4], minZoom: 4.4 },
  "wall-of-nessus": { at: [794, 560], offset: [-10, -6], minZoom: 3.8 },
  "beech-copse-camp": { at: [812, 560], offset: [10, 4], minZoom: 4.5 },
  "mouth-of-gyoll": { at: [614, 774], offset: [-14, -8], major: true, kind: "port" },

  // ── Mid-Gyoll, Saltus, House Absolute, Pampa, Stone Town & Upper Gyoll/Fluminis
  saltus: { at: [752, 532], offset: [-14, 4], major: true, kind: "city" },
  "mine-of-the-man-apes": { at: [808, 518], offset: [10, 8], minZoom: 1.8 },
  "vodalus-wood": { at: [696, 512], offset: [-12, 4], minZoom: 1.8 },
  "forbidden-road-of-gyoll": { at: [786, 468], offset: [10, 6], minZoom: 1.8 },
  "house-absolute": { at: [734, 444], offset: [-14, -4], major: true, kind: "capital" },
  "cephissus-river": { at: [688, 408], offset: [-12, -8], minZoom: 1.7 },
  "herdsman-pampa": { at: [712, 364], offset: [-12, 8], minZoom: 1.7 },
  "stone-town": { at: [674, 302], offset: [-14, -4], major: true, kind: "ruin" },
  // Per NS5 Ch. 33 ¶24–25 & Ch. 29–30: Os stands directly on upper Gyoll below Thrax & above Saltus,
  // fed by short SW-flowing Fluminis through Vici and Gurgustii.
  os: { at: [854, 412], offset: [12, 8], major: true, kind: "port" },
  gurgustii: { at: [900, 388], offset: [10, 8], minZoom: 1.7 },
  vici: { at: [944, 362], offset: [12, 8], major: true, kind: "city" },

  // ── Thrax Canyon, Carved Mountains & Mount Typhon
  // Label set WEST of Acis/Gyoll channels so "Thrax" never crosses a river!
  thrax: { at: [880, 308], offset: [-14, 4], major: true, kind: "city" },
  vincula: { at: [866, 294], offset: [-10, -4], minZoom: 2.2 },
  "archons-palace": { at: [896, 296], offset: [10, -6], minZoom: 2.2 },
  "ducks-nest": { at: [896, 318], offset: [10, 8], minZoom: 2.2 },
  "casdoes-cabin": { at: [954, 282], offset: [10, 10], minZoom: 1.7 },
  "sorcerers-tree-village": { at: [1022, 256], offset: [12, 8], minZoom: 1.7 },
  "mount-typhon": { at: [1032, 186], offset: [14, -10], major: true, kind: "ruin" },

  // ── Lake Diuturna, Orithyia Frontier & Ascian Equatorial Jungle
  "lake-diuturna": { at: [652, 208], offset: [0, 16], major: true, kind: "illustrated" },
  "baldanders-castle": { at: [646, 134], offset: [-14, -4], major: true, kind: "fortress" },
  "the-last-house": { at: [704, 60], offset: [-14, 4], major: true, kind: "landmark" },
  "orithyia-glade": { at: [794, 152], offset: [12, 6], minZoom: 1.7 },
  "pelerines-lazaret": { at: [810, 86], offset: [12, -8], major: true, kind: "camp" },
  "camp-of-eighteenth-bacele": { at: [896, 94], offset: [10, -8], minZoom: 1.7 },
  "orithyia-battle-valley": { at: [960, 146], offset: [14, 4], major: true, kind: "battlefield" },
  "ancient-ziggurat": { at: [1134, 82], offset: [0, -14], major: true, kind: "ruin" },
  "ascian-war-camp": { at: [1276, 110], offset: [-12, 16], major: true, kind: "camp" },

  // ── Inset 1: Higher Universe & Solar Orbit (x: 34..382, y: 194..468)
  "isle-of-yesod": { at: [118, 404], offset: [0, 20], major: true, kind: "illustrated" },
  "tzadkiels-starship": { at: [280, 404], offset: [0, 20], major: true, kind: "illustrated" },

  // ── Inset 2: Flooded Ushas & Brook Madregot (x: 34..382, y: 486..760)
  "brook-madregot": { at: [298, 558], offset: [-14, 4], major: true, kind: "illustrated" },
  "flooded-ushas-sea": { at: [256, 646], offset: [0, 4], major: true, kind: "illustrated" },
  "ushas-coastal-village": { at: [118, 686], offset: [12, 6], major: true, kind: "city" },
};

// Approximate coastal & deep-ocean sites rendered with zoom-gated dashed estimate markers
const ESTIMATE_LAYOUT = {
  "western-ocean-beach": { at: [510, 806], minZoom: 1.8 },
  "world-river-uroboros": [450, 876],
};

// Unvisited micro-landmarks gated into deep zoom (so 2.5x Nessus & 281% phone stay spotless!)
const DETAIL_LAYOUT = {
  // Citadel interior details (deferred to deep zoom >= 4.8; solar-nessus owns city-scale micro-rooms)
  "great-keep": [858, 616, 5.0, "fort"],
  "old-yard": [846, 626, 5.0, "landmark"],
  "grand-court": [862, 628, 5.2, "landmark"],
  barbican: [876, 634, 5.0, "fort"],
  "broken-court": [868, 612, 5.2, "ruin"],
  "matachin-oubliette": [842, 598, 5.2, "ruin"],
  "corpse-door": [832, 614, 5.0, "pass"],
  // Nessus & Gyoll micro-details
  "water-way": [814, 628, 4.8, "port"],
  "illuminated-bridge": [810, 610, 4.8, "bridge"],
  "adamnian-steps": [786, 602, 5.0, "pass"],
  "jungle-garden": [802, 592, 5.2, "landmark"],
  "garden-of-endless-sleep": [790, 592, 5.2, "landmark"],
  "blue-dimarchi-fortress": [790, 564, 4.8, "fort"],
  "algedonic-quarter": [858, 642, 4.8, "town"],
  "cathedral-of-nessus": [826, 602, 4.8, "landmark"],
  "gates-of-sorrowing-and-praise": [804, 682, 4.5, "fort"],
  "ctesiphons-cross": [812, 588, 5.0, "landmark"],
  // Outer Gyoll ports
  quiesco: [804, 498, 2.0, "port"],
  liti: [640, 796, 2.0, "port"],
  // House Absolute subterranean chambers (spread vertically & >= 3.4 so 281% phone has ZERO overlap!)
  "well-of-orchids": [756, 424, 3.6, "landmark"],
  "antechamber-of-house-absolute": [762, 444, 3.4, "landmark"],
  "chamber-of-mirrors": [764, 464, 3.8, "landmark"],
  "secret-house": [704, 460, 3.6, "landmark"],
  "hypogeum-amaranthine": [736, 480, 4.0, "ruin"],
  // Thrax canyon strongholds
  "acies-castle": [880, 276, 2.4, "fort"],
  capulus: [878, 332, 2.4, "fort"],
  // Mountain & Inset interior details (well ABOVE Starship mast & Yesod, hidden at 281% phone!)
  "cranial-chamber": [1048, 180, 2.2, "ruin"],
  "vivarium-and-cargo-holds": [204, 316, 3.5, "station"],
  "examination-chamber": [54, 316, 3.5, "landmark"],
};

// Orbital reference positions inside Inset 1 (used both by urth-geo.js and titles)
const ORBIT_SPOT = {
  lune: [104, 272],
  verthandi: [292, 272],
};

// Macro geographic plate titles (ALL rendered >= 15u on parchment, clear of coasts, rivers & roads!)
const TITLE_LAYOUT = {
  commonwealth: [1046, 488, 0, 23, "polity"],
  ascia: [1188, 36, 0, 22, "polity"],
  "world-river-uroboros": [432, 650, -78, 19, "sea"],
  "southern-isles-glacies": [914, 854, 0, 16.5, "region"],
  "xanthic-lands": [1292, 756, 0, 16.5, "region"],
  lune: [104, 248, 0, 15, "polity"],
  verthandi: [292, 248, 0, 15, "polity"],
};

// Regions of interest for reader zoom menu
const REGION_BOX = {
  "citadel-of-nessus": [818, 588, 84, 72],
  "nessus-and-gyoll": [556, 540, 356, 294],
  "house-absolute-and-saltus": [588, 278, 514, 492],
  "thrax-and-northern-mountains": [812, 156, 304, 192],
  "ascian-front-and-lake-diuturna": [556, 24, 774, 198],
  "tzadkiels-starship-and-ushas": [24, 186, 370, 584],
  "outer-commonwealth-and-seas": [24, 24, 1352, 912],
};

// Distinct cartographic route palette keyed by traveler_id / group_id / tour_id
const ROUTE_TINT = {
  severian: "#8d261e",
  dorcas: "#1f6a73",
  agia: "#86386c",
  "dr-talos": "#b46c1c",
  baldanders: "#3f4c6b",
  thecla: "#694585",
  valeria: "#3f754d",
  jonas: "#215a8c",
  jolenta: "#b8543d",
  vodalus: "#5e2932",
  hethor: "#6d5b3b",
  "little-severian": "#2c7c57",
  "old-autarch": "#8c661c",
  miles: "#446a88",
  guasacht: "#8f4e28",
  gunnie: "#207870",
  burgundofara: "#78502e",
  tzadkiel: "#9e7418",
  odilo: "#546072",
  // Curated reading tours
  "urth-exile-road": "#6b1f1a",
  "urth-northern-war": "#254e6b",
  "urth-yesod-and-ushas": "#5b3b75",
  // Character groups
  "severian-companions": "#8d261e",
  "dr-taloss-company": "#b46c1c",
  "vodalarii-insurgents": "#5e2932",
  "commonwealth-northern-army": "#8c661c",
  "starship-yesod-ushas": "#207870",
};

// Places that stand inside Inset 1 or Inset 2 (any leg crossing into/out of an inset breaks cleanly)
const INSET_OF = {
  "isle-of-yesod": "yesod",
  "examination-chamber": "yesod",
  "tzadkiels-starship": "yesod",
  "vivarium-and-cargo-holds": "yesod",
  "brook-madregot": "ushas",
  "flooded-ushas-sea": "ushas",
  "ushas-coastal-village": "ushas",
};

// Non-chronological Ch. 36 flashforward / memoir-frame tail and raw Ch. 32 offshore bridge excluded from NS4 Severian
const SKIP_VISIT_IDS = new Set([
  "severian/ch32-world-river-uroboros",
  "severian/ch36-house-absolute",
  "severian/ch38-house-absolute",
]);

// Road-, river-, mountain-, and sea-faithful passage bends keyed by "From -> To" (place IDs)
const PASSAGE_VIA_BY_ID = {
  // Lower Gyoll, Ocean Beach & Delta
  "western-ocean-beach -> world-river-uroboros": [[468, 848]],
  "world-river-uroboros -> mouth-of-gyoll": [[528, 870], [588, 848], [608, 810]],
  "western-ocean-beach -> mouth-of-gyoll": [[562, 796]],
  "mouth-of-gyoll -> southern-ruins-of-nessus": [[662, 746]],
  "mouth-of-gyoll -> citadel-of-nessus": [[662, 746], [716, 718], [762, 686], [794, 658], [812, 628], [836, 620]],
  "southern-ruins-of-nessus -> gyoll-river": [[762, 686], [794, 658], [812, 628]],
  "southern-ruins-of-nessus -> citadel-of-nessus": [[762, 686], [794, 658], [812, 628], [836, 620]],
  "gyoll-river -> citadel-of-nessus": [[838, 604]],

  // Mid-Gyoll, Saltus, House Absolute, Pampa, Stone Town
  "saltus -> mine-of-the-man-apes": [[780, 524]],
  "saltus -> vodalus-wood": [[724, 520]],
  "vodalus-wood -> forbidden-road-of-gyoll": [[746, 488]],
  "saltus -> forbidden-road-of-gyoll": [[770, 500]],
  "forbidden-road-of-gyoll -> house-absolute": [[760, 452]],
  "house-absolute -> cephissus-river": [[712, 426]],
  "cephissus-river -> herdsman-pampa": [[704, 384]],
  "herdsman-pampa -> stone-town": [[692, 332]],
  "house-absolute -> lake-diuturna": [[712, 364], [674, 302], [662, 250]],
  "house-absolute -> stone-town": [[712, 426], [688, 408], [704, 384], [712, 364], [692, 332]],
  "house-absolute -> matachin-tower": [[760, 452], [786, 468], [770, 500], [752, 532], [790, 546], [822, 558], [834, 586]],
  "citadel-of-nessus -> house-absolute": [[822, 558], [790, 546], [752, 532], [770, 500], [786, 468], [760, 452]],

  // Thrax, Carved Mountains, Mount Typhon, Lake Diuturna
  "stone-town -> vincula": [[746, 300], [818, 304]],
  "stone-town -> thrax": [[746, 300], [818, 304]],
  "thrax -> mount-typhon": [[918, 294], [954, 282], [990, 270], [1022, 256], [1032, 220]],
  "thrax -> casdoes-cabin": [[918, 294]],
  "vincula -> casdoes-cabin": [[912, 290]],
  "ducks-nest -> casdoes-cabin": [[926, 300]],
  "casdoes-cabin -> sorcerers-tree-village": [[990, 270]],
  "sorcerers-tree-village -> mount-typhon": [[1032, 220]],
  "mount-typhon -> lake-diuturna": [[966, 178], [894, 182], [814, 192], [734, 202]],
  "mount-typhon -> baldanders-castle": [[966, 178], [894, 182], [814, 192], [734, 202], [708, 170], [686, 140]],
  "lake-diuturna -> baldanders-castle": [[648, 172]],
  "baldanders-castle -> orithyia-glade": [[718, 146]],
  "matachin-tower -> mount-typhon": [[916, 444], [984, 316]],

  // Orithyia & Ascian Frontier
  "orithyia-glade -> pelerines-lazaret": [[804, 118]],
  "pelerines-lazaret -> the-last-house": [[756, 72]],
  "pelerines-lazaret -> camp-of-eighteenth-bacele": [[854, 90]],
  "camp-of-eighteenth-bacele -> orithyia-battle-valley": [[932, 118]],
  "house-absolute -> orithyia-battle-valley": [[850, 312], [912, 214]],
  "orithyia-battle-valley -> ancient-ziggurat": [[1048, 114]],
  "orithyia-battle-valley -> ascian-war-camp": [[1048, 114], [1134, 82], [1206, 94]],
  "ancient-ziggurat -> ascian-war-camp": [[1206, 94]],

  // Short SW-flowing Fluminis & Straight Upper Gyoll (Conciliator return: Vici -> Gurgustii -> Os -> Saltus -> Nessus)
  "vici -> gurgustii": [[922, 375]],
  "gurgustii -> os": [[877, 400]],
  "os -> gyoll-river": [[836, 444], [818, 474], [804, 498], [782, 536], [798, 566]],
  "gyoll-river -> saltus": [[798, 566], [782, 536]],
  "saltus -> nessus": [[782, 536], [798, 566], [814, 594], [792, 616]],
  "saltus -> matachin-tower": [[782, 536], [798, 566], [814, 594], [830, 602]],
  "citadel-of-nessus -> stone-town": [[798, 546], [740, 444], [704, 384]],

  // Inside Inset 1 & Inset 2
  "tzadkiels-starship -> isle-of-yesod": [[200, 404]],
  "brook-madregot -> ushas-coastal-village": [[212, 618], [156, 668]],
  "flooded-ushas-sea -> ushas-coastal-village": [[162, 676]],
};

// Tour stop mappings (Tour 2 faithfully tracks NS4 Ch. 1–38 via Ascian Camp -> Break -> Beach -> Samru -> Citadel!)
const TOUR_STOPS = {
  "urth-exile-road": [
    ["urth-exile/nessus", "citadel-necropolis"],
    ["urth-exile/wall", "piteous-gate"],
    ["urth-exile/saltus", "saltus"],
    ["urth-exile/absolute", "house-absolute"],
    ["urth-exile/stonetown", "stone-town"],
    ["urth-exile/thrax", "thrax"],
    ["urth-exile/typhon", "mount-typhon"],
    ["urth-exile/diuturna", "baldanders-castle"],
  ],
  "urth-northern-war": [
    ["urth-war/lazaret", "pelerines-lazaret"],
    ["urth-war/orithyia", "orithyia-battle-valley"],
    ["urth-war/ascian-camp", "ascian-war-camp"],
    ["urth-war/ocean-beach", "western-ocean-beach"],
    ["urth-war/gyoll-mouth", "mouth-of-gyoll"],
    ["urth-war/citadel", "citadel-of-nessus"],
  ],
  "urth-yesod-and-ushas": [
    ["urth-coda/ship", "tzadkiels-starship"],
    ["urth-coda/yesod", "isle-of-yesod"],
    ["urth-coda/conciliator", "os"],
    ["urth-coda/madregot", "brook-madregot"],
    ["urth-coda/flood", "flooded-ushas-sea"],
    ["urth-coda/ushas", "ushas-coastal-village"],
  ],
};

function autoArcVia(a, b, bend = 0.1) {
  const mx = (a[0] + b[0]) / 2;
  const my = (a[1] + b[1]) / 2;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy) || 1;
  const shift = Math.min(18, Math.max(3, len * bend));
  return [[round(mx - (dy / len) * shift), round(my + (dx / len) * shift)]];
}

function buildUrthSpec() {
  const groupData = getGroup();
  const { sheet } = getSheet(SHEET_ID);
  const { say } = sheetWords(groupData, SHEET_ID);
  const geoSrc = buildSourceIndex(groupData, sheet.sources);

  const scopedPlaces = scopeFilter(groupData.geography.places, sheet.scope.place_ids);
  const scopedConns = scopeFilter(groupData.geography.connections, sheet.scope.connection_ids);
  const scopedRegions = scopeFilter(groupData.geography.regions, sheet.scope.region_ids);
  const placeById = new Map(scopedPlaces.map((p) => [p.id, p]));
  const idByName = new Map(scopedPlaces.map((p) => [curly(p.name), p.id]));

  const scopePlaceSet = new Set(sheet.scope.place_ids);
  const projectPlace = (pid) => {
    const seen = new Set();
    let cur = pid;
    while (cur && !seen.has(cur)) {
      if (scopePlaceSet.has(cur) && (cur in SETTLEMENT_LAYOUT || cur in ESTIMATE_LAYOUT || cur in DETAIL_LAYOUT)) return cur;
      seen.add(cur);
      cur = groupData.byId.places.get(cur)?.within_id;
    }
    return null;
  };

  // All 5 New Sun books with unbroken solo character routes from sources/solar-cycle/itineraries.json
  const scopedBooks = sheetBooks(groupData, SHEET_ID).map((bk) => ({
    ...bk,
    routes: bk.routes
      .map((r) => {
        const visits = r.visits
          .filter((v) => !SKIP_VISIT_IDS.has(v.id))
          .map((v) => {
            const pid = projectPlace(v.place_id);
            return pid ? { ...v, place_id: pid, place: curly(placeById.get(pid).name) } : null;
          })
          .filter(Boolean)
          .filter((v, i, all) => i === 0 || all[i - 1].place !== v.place);
        return { ...r, visits };
      })
      .filter((r) => r.visits.length >= 2),
  }));

  // Collect all visited stops across solo routes and curated tours
  const visitedIds = new Set();
  for (const bk of scopedBooks) {
    for (const r of bk.routes) {
      for (const v of r.visits) visitedIds.add(v.place_id);
    }
  }
  for (const pairs of Object.values(TOUR_STOPS)) {
    for (const [, pid] of pairs) visitedIds.add(pid);
  }

  // Build settlements, estimates, details, titles, within, and coordinate lookup
  const settlements = {};
  const estimates = {};
  const details = {};
  const titles = {};
  const within = {};
  const spot = { ...ORBIT_SPOT };
  const coordById = new Map(Object.entries(ORBIT_SPOT));
  const kindMap = { station: "landmark", fort: "fortress", bridge: "landmark" };

  for (const p of scopedPlaces) {
    const name = curly(p.name);
    if (visitedIds.has(p.id)) {
      if (p.id in ESTIMATE_LAYOUT) {
        const est = ESTIMATE_LAYOUT[p.id];
        const xy = Array.isArray(est) ? est : est.at;
        estimates[name] = est;
        spot[p.id] = xy;
        coordById.set(p.id, xy);
        if (p.id in TITLE_LAYOUT) titles[name] = TITLE_LAYOUT[p.id];
      } else {
        const raw = SETTLEMENT_LAYOUT[p.id] || DETAIL_LAYOUT[p.id];
        if (!raw) throw Error(`${SHEET_ID}: missing layout for visited place "${p.id}"`);
        const lay = Array.isArray(raw)
          ? { at: [raw[0], raw[1]], offset: [8, 3], minZoom: raw[2], kind: kindMap[raw[3]] || raw[3] }
          : raw;
        const resting = !(lay.minZoom > 1);
        settlements[name] = {
          at: lay.at,
          offset: lay.offset || [10, 4],
          ...(lay.minZoom !== undefined ? { minZoom: lay.minZoom } : {}),
          ...(resting || lay.major || p.major ? { major: true } : {}),
          kind: kindMap[lay.kind || p.kind] || lay.kind || p.kind,
        };
        spot[p.id] = lay.at;
        coordById.set(p.id, lay.at);
      }
    } else if (p.id in TITLE_LAYOUT) {
      titles[name] = TITLE_LAYOUT[p.id];
      if (p.id in ORBIT_SPOT) coordById.set(p.id, ORBIT_SPOT[p.id]);
    } else if (p.id in DETAIL_LAYOUT) {
      details[name] = DETAIL_LAYOUT[p.id];
      const d = DETAIL_LAYOUT[p.id];
      spot[p.id] = [d[0], d[1]];
      coordById.set(p.id, [d[0], d[1]]);
    } else {
      throw Error(`${SHEET_ID}: unmapped place "${p.id}" (${p.name})`);
    }
  }

  for (const p of scopedPlaces) {
    if (!visitedIds.has(p.id) || !p.within_id) continue;
    const parent = placeById.get(p.within_id);
    if (parent && visitedIds.has(parent.id) && parent.id !== p.id) {
      within[curly(p.name)] = curly(parent.name);
    }
  }

  // Reference-only plaque, inset banner, scale, and key titles (all >= 15u, backed by wording.captions)
  const tell = (text, spec) => {
    if (titles[text]) throw Error(`${SHEET_ID}: duplicate title "${text}"`);
    titles[text] = spec;
  };
  const [tx, ty, tw] = G.TITLE_BOX;
  const tm = round(tx + tw / 2);
  tell(say("name"), { at: [tm, ty + 33], size: 24, kind: "polity" });
  tell(say("name-end"), { at: [tm, ty + 58], size: 19, kind: "polity" });
  tell(say("book"), { at: [tm, ty + 81], size: 15, kind: "plain" });
  tell(say("100-leagues"), { at: [tm, ty + 117], size: 15, kind: "plain" });
  tell(say("scales-differ"), { at: [tm, ty + 136], size: 15, kind: "plain" });

  // Framed inset headers ("Scales differ")
  const [yx, yy, yw] = G.INSET_YESOD;
  const [ux, uy, uw] = G.INSET_USHAS;
  tell(say("inset-yesod"), { at: [round(yx + yw / 2), yy + 19], size: 15, kind: "polity" });
  tell(say("inset-ushas"), { at: [round(ux + uw / 2), uy + 19], size: 15, kind: "polity" });

  // Compact reference-only key plaque
  const [kx, ky, kw] = G.KEY_BOX;
  tell(say("key-estimated"), { at: [round(kx + 112), ky + 37], size: 15, kind: "plain" });
  tell(say("key-south"), { at: [round(kx + kw / 2), ky + 84], size: 15, kind: "plain" });

  // Curved italic river label along the open mid-reach of River Gyoll (east bank between Saltus & Os)
  tell("Gyoll", {
    at: [834, 488],
    size: 15,
    kind: "river",
    along: [[816, 520], [834, 488], [852, 456]],
  });

  // Regions
  const regions = {};
  for (const reg of scopedRegions) {
    const box = REGION_BOX[reg.id];
    if (!box) throw Error(`${SHEET_ID}: missing REGION_BOX for "${reg.id}"`);
    regions[curly(reg.name)] = box;
  }

  // Build 5 book files: solo character routes + curated reading tours (then group routes after tagSheet)
  const toursByWork = new Map();
  for (const tour of sheetTours(groupData, SHEET_ID)) {
    if (!toursByWork.has(tour.work_id)) toursByWork.set(tour.work_id, []);
    toursByWork.get(tour.work_id).push(tour);
  }

  // Source-backed editorial overrides (from sheets/urth.json wording.captions) for raw upstream visit prose
  const visitOverride = {
    "ns2-sev/cc-antechamber": { label: say("antechamber-heading") },
    "ns2-jonas/cc-antechamber": { label: say("antechamber-heading") },
    "ns2-sev/cc-second-house": { label: say("second-house-heading") },
    "severian/ch03-pelerines-lazaret": { label: say("ns4-lazaret-path-label"), note: say("ns4-lazaret-path-note") },
    "miles/ch03-pelerines-lazaret": { label: say("ns4-lazaret-path-label"), note: say("ns4-lazaret-path-note") },
    "severian/ch20-payroll-coach-valley": { label: say("ns4-coach-valley-label"), note: say("ns4-coach-valley-note") },
    "severian/ch32-ancient-pier-southern-nessus": { label: say("ns4-ancient-pier-label"), note: say("ns4-ancient-pier-note") },
    "severian/ch33-citadel-river-steps": { label: say("ns4-river-steps-label"), note: say("ns4-river-steps-note") },
    "severian/ch33-matachin-tower": { label: say("ns4-palaemon-study-label"), note: say("ns4-palaemon-study-note") },
    "severian/ch37-living-edge-of-nessus": { label: say("ns4-living-edge-label"), note: say("ns4-living-edge-note") },
    "severian/ch37-gyoll-river": { label: say("ns4-gyoll-lugger-label"), note: say("ns4-gyoll-lugger-note") },
    "severian/ch37-southern-ruins-of-nessus": { label: say("ns4-dead-south-label"), note: say("ns4-dead-south-note") },
    "severian/ch38-citadel-of-nessus": { label: say("ns4-oubliette-tunnels-label"), note: say("ns4-oubliette-tunnels-note") },
    "old-autarch/ch29-vodalus-midnight-camp": { label: say("ns4-autarch-camp-label"), note: say("ns4-autarch-camp-note") },
    "agia/ch30-ascian-prison-tent": { label: say("ns4-agia-tent-label"), note: say("ns4-agia-tent-note") },
    "guasacht/ch19-guasachts-command-tent": { label: say("ns4-guasacht-tent-label"), note: say("ns4-guasacht-tent-note") },
    "guasacht/ch20-payroll-coach-valley": { label: say("ns4-coach-valley-label"), note: say("ns4-guasacht-valley-note") },
  };

  const booksMeta = [];
  const books = scopedBooks.map((bk) => {
    const bSrc = buildSourceIndex(groupData);
    const soloByItId = new Map();
    const routes = bk.routes.map((r, idx) => {
      const visits = r.visits.map((v) => {
        const ov = visitOverride[v.id];
        return {
          id: v.id,
          place: v.place,
          label: shortLabel(ov?.label || curly(v.label || "")),
          locator: curly(v.locator),
          note: ov?.note || curly(v.note || "").replace(/\bdossiers\b/g, "files").replace(/\bdossier\b/g, "file"),
          refs: bSrc.refs(v.refs),
        };
      });
      const tint = ROUTE_TINT[r.key];
      const built = {
        name: curly(r.name),
        ...(idx === 0 || r.major ? { major: true } : {}),
        ...(tint ? { tint } : {}),
        time: curly(r.time),
        note: curly(r.note),
        refs: bSrc.refs(r.refs),
        stops: visits.map((v) => v.place),
        visits,
      };
      soloByItId.set(r.id, built);
      return built;
    });

    // Append curated reading tours anchored to this volume
    for (const tour of toursByWork.get(bk.work_id) || []) {
      const mapping = TOUR_STOPS[tour.id];
      if (!mapping) continue;
      const visits = tour.stops.map((s) => {
        const pair = mapping.find(([sid]) => sid === s.id);
        if (!pair) throw Error(`${SHEET_ID}: tour stop ${s.id} has no mapped place`);
        const place = placeById.get(pair[1]);
        const ev = s.event_id ? groupData.byId.events.get(s.event_id) : null;
        return {
          id: s.id,
          place: curly(place.name),
          label: shortLabel(curly(s.label || ev?.name || place.name)),
          locator: curly(s.locator || ev?.locator),
          note: curly(s.note || ev?.note),
          refs: bSrc.refs(s.refs || ev?.refs || []),
        };
      });
      routes.push({
        name: curly(tour.name),
        ...(tour.major ? { major: true } : {}),
        tint: ROUTE_TINT[tour.id] || "#4b3860",
        note: curly(tour.note),
        stops: visits.map((v) => v.place),
        refs: [...new Set(visits.flatMap((v) => v.refs))],
        visits,
      });
    }

    booksMeta.push({ bk, bSrc, soloByItId });
    return {
      title: curly(bk.title),
      ...(bk.series ? { series: curly(bk.series) } : {}),
      unit: bk.unit || "book",
      limits: curly(bk.limits),
      sources: bSrc.list,
      routes,
    };
  });

  // Build passages for every walked leg across solo routes, tours, AND cross-volume seams
  // so multi-book merged routes never draw stray straight lines across inset frames or off-stage gaps.
  const walkedLegs = [];
  const walkedSet = new Set();
  const addWalked = (from, to) => {
    if (from === to) return;
    const key = `${from} -> ${to}`;
    if (!walkedSet.has(key)) {
      walkedSet.add(key);
      walkedLegs.push([from, to]);
    }
  };
  for (const bk of books) {
    for (const r of bk.routes) {
      for (let i = 1; i < r.stops.length; i++) addWalked(r.stops[i - 1], r.stops[i]);
    }
  }
  const crossVolumeSeams = new Set();
  const byTraveler = new Map();
  for (const bk of books) {
    for (const r of bk.routes) {
      const k = r.name;
      if (!byTraveler.has(k)) byTraveler.set(k, []);
      byTraveler.get(k).push(r);
    }
  }
  for (const apps of byTraveler.values()) {
    for (let i = 1; i < apps.length; i++) {
      const from = apps[i - 1].stops.at(-1);
      const to = apps[i].stops[0];
      if (from && to && from !== to) {
        addWalked(from, to);
        const fromId = idByName.get(from), toId = idByName.get(to);
        if (!(fromId === "baldanders-castle" && toId === "orithyia-glade")) {
          crossVolumeSeams.add(`${from} -> ${to}`);
        }
      }
    }
  }

  const exactBreakByKey = new Map();
  const exactConnByKey = new Map();
  const undirConnByKey = new Map();
  for (const c of scopedConns) {
    const fwd = `${curly(c.from)} -> ${curly(c.to)}`;
    const rev = `${curly(c.to)} -> ${curly(c.from)}`;
    if (c.break) {
      if (!exactBreakByKey.has(fwd)) exactBreakByKey.set(fwd, c);
    } else {
      if (!exactConnByKey.has(fwd)) exactConnByKey.set(fwd, c);
      if (!c.directed && !undirConnByKey.has(rev)) undirConnByKey.set(rev, c);
    }
  }

  const passages = [];
  const covered = new Set();

  // Pass 1: Explicit source breaks
  for (const [from, to] of walkedLegs) {
    const key = `${from} -> ${to}`;
    const brk = exactBreakByKey.get(key);
    if (brk && !covered.has(key)) {
      passages.push({ from, to, directed: true, break: curly(brk.break) });
      covered.add(key);
    }
  }

  // Pass 2: Cross-inset breaks, off-stage volume breaks, and clean road/river/sea/mountain/air bends
  for (const [from, to] of walkedLegs) {
    const fwd = `${from} -> ${to}`;
    const rev = `${to} -> ${from}`;
    if (covered.has(fwd)) continue;

    const fromId = idByName.get(from);
    const toId = idByName.get(to);
    const fromInset = INSET_OF[fromId] || null;
    const toInset = INSET_OF[toId] || null;

    // Never draw a line crossing the frame boundary between Urth and a framed inset!
    if (fromInset !== toInset) {
      const conn = exactConnByKey.get(fwd) || undirConnByKey.get(fwd);
      passages.push({
        from,
        to,
        directed: true,
        break: curly(conn?.note || say("inset-break")),
      });
      covered.add(fwd);
      continue;
    }

    // Baldanders emerging from fifty years under World-River Uroboros to House Absolute
    if (fromId === "world-river-uroboros" && toId === "house-absolute") {
      passages.push({
        from,
        to,
        directed: true,
        break: say("baldanders-sea-break"),
      });
      covered.add(fwd);
      continue;
    }

    // Off-stage cross-volume gaps carry explicit breaks when merging all 5 books.
    if (crossVolumeSeams.has(fwd)) {
      const conn = exactConnByKey.get(fwd) || undirConnByKey.get(fwd);
      passages.push({
        from,
        to,
        directed: true,
        break: curly(conn?.note || say("volume-break")),
      });
      covered.add(fwd);
      continue;
    }

    const conn = exactConnByKey.get(fwd) || undirConnByKey.get(fwd);
    const idFwd = `${fromId} -> ${toId}`;
    const idRev = `${toId} -> ${fromId}`;

    // Determine clean transport mode (avoid marking sea/river/air/portal hops as land)
    let mode = conn?.mode || "land";
    if (fromId === "western-ocean-beach" && toId === "world-river-uroboros") mode = "sea";
    if (fromId === "world-river-uroboros" && toId === "mouth-of-gyoll") mode = "sea";
    if (fromId === "mouth-of-gyoll" && toId === "citadel-of-nessus") mode = "river";
    if (fromId === "orithyia-battle-valley" && toId === "ascian-war-camp") mode = "land";
    if (fromId === "pelerines-lazaret" && toId === "orithyia-battle-valley") mode = "land";
    if (fromId === "mount-typhon" && toId === "baldanders-castle") mode = "land";
    if (fromId === "citadel-necropolis" && toId === "piteous-gate") mode = "land";
    if (fromId === "brook-madregot" && toId === "flooded-ushas-sea") mode = "portal";
    if (fromId === "flooded-ushas-sea" && toId === "ushas-coastal-village") mode = "sea";
    if (fromId === "piteous-gate" && toId === "saltus") {
      const b = exactBreakByKey.get(`${curly(placeById.get("piteous-gate").name)} -> ${curly(placeById.get("saltus").name)}`);
      if (b) {
        passages.push({ from, to, directed: true, break: curly(b.break) });
        covered.add(fwd);
        continue;
      }
    }

    const a = coordById.get(fromId);
    const b = coordById.get(toId);
    const explicitVia =
      PASSAGE_VIA_BY_ID[idFwd] ||
      (PASSAGE_VIA_BY_ID[idRev] ? [...PASSAGE_VIA_BY_ID[idRev]].reverse() : null);
    let via = explicitVia;
    if (!via) {
      if (idFwd === "saltus -> house-absolute") via = [[770, 500], [786, 468], [760, 452]];
      else if (idFwd === "pelerines-lazaret -> orithyia-battle-valley") via = [[854, 90], [896, 94], [932, 118]];
      else if (idFwd === "citadel-necropolis -> piteous-gate") via = [[834, 574]];
      else via = autoArcVia(a, b);
    }

    const full = G.cleanPolyline([a, ...via, b], { maxTurn: 128, minStep: 0.8, loopTol: 1.5 });
    G.assertCleanPolyline(`passage ${idFwd}`, full, 138);
    const bends = full.slice(1, -1);

    const revIsBreak = exactBreakByKey.has(rev);
    const canBeUndirected = !revIsBreak && !covered.has(rev) && fromInset === toInset;
    if (canBeUndirected) {
      passages.push({ from, to, mode, ...(bends.length ? { via: bends } : {}) });
      covered.add(fwd);
      covered.add(rev);
    } else {
      passages.push({ from, to, directed: true, mode, ...(bends.length ? { via: bends } : {}) });
      covered.add(fwd);
    }
  }

  // Build native terrain geometry (parchment, Swiss shaded relief with climate: "south", and ink!)
  const { coast, lakes } = G.buildCoast();
  const rivers = G.buildRivers();
  const ridges = G.buildRidges();
  G.assertNoRiverRidgeCrossings(rivers, ridges);

  const land = {
    coast,
    lakes,
    rivers,
    ridges,
    hills: G.buildHills(),
    forests: G.buildForests(),
    deserts: G.buildDeserts(),
    marshes: G.buildMarshes(),
    blocks: G.buildBlocks(),
    roads: G.buildRoads(),
  };

  // Canonical toggleable world overlays (defaultOn: false so urth's accepted museum resting plate
  // stays spotless at rest while demonstrating dynamic world phenomena in the reader).
  const overlays = [
    {
      id: "ascian-war-theater",
      label: say("ov-ascian-label"),
      note: say("ov-ascian-note"),
      defaultOn: false,
      kind: "front",
      color: "#8f3428",
      polygons: [
        {
          points: [
            [692, 46], [836, 42], [1004, 38], [1166, 44], [1334, 62],
            [1348, 134], [1226, 152], [1062, 162], [932, 174], [790, 176],
            [718, 156], [682, 108],
          ],
          opacity: 0.12,
          hatch: "diag",
          smooth: true,
        },
      ],
      lines: [
        {
          points: [
            [746, 154], [818, 138], [898, 134], [964, 146],
            [1048, 114], [1134, 82], [1214, 94], [1296, 110],
          ],
          width: 2.0,
          smooth: true,
          label: say("ov-ascian-front"),
        },
      ],
    },
    {
      id: "commonwealth-gyoll-corridor",
      label: say("ov-corridor-label"),
      note: say("ov-corridor-note"),
      defaultOn: false,
      kind: "route",
      color: "#2b6782",
      polygons: [
        {
          points: [
            [598, 766], [678, 696], [734, 594], [708, 496], [702, 424],
            [780, 358], [858, 286], [912, 294], [904, 376], [872, 444],
            [848, 524], [880, 616], [834, 686], [736, 742], [632, 792],
          ],
          opacity: 0.08,
          hatch: "dots",
          smooth: true,
        },
      ],
      lines: [
        {
          points: [
            [900, 286], [892, 320], [876, 356], [854, 412], [836, 444],
            [804, 498], [782, 536], [814, 594], [812, 628], [762, 686],
            [682, 736], [614, 774],
          ],
          width: 2.2,
          opacity: 0.72,
          smooth: true,
        },
        {
          points: [
            [784, 616], [822, 558], [752, 532], [786, 468],
            [734, 444], [788, 412], [840, 358], [880, 308],
          ],
          width: 1.75,
          dash: [6, 3],
          opacity: 0.78,
          smooth: true,
        },
        {
          points: [[944, 362], [900, 388], [854, 412]],
          width: 1.45,
          dash: [4, 2.5],
          opacity: 0.72,
          smooth: true,
        },
      ],
    },
  ];

  // Reference-only scene furniture (polar frost, organic Nessus rampart, plaque, two insets, wind compass, key)
  const drawn = G.buildScene(spot, coast);
  const geography = {
    chart: "land",
    allEstimated: true,
    climate: "south",
    symbolScale: 0.72,
    forestDensity: 0.76,
    note: curly(sheet.note),
    sources: geoSrc.list,
    overlays,
    structures: drawn.structures
      .map((s) => ({ ...s, points: s.points.map((p) => p.map(round)) }))
      .filter((s) => s.points.length > 2),
    ...(drawn.lines.length ? { lines: drawn.lines } : {}),
  };

  const places = { settlements, estimates, details, titles, within, regions };
  const spec = { geography, places, books };

  // Tag canonical source metadata (entity_id, told, places.ids, places.about) on solo routes & tours
  tagSheet(groupData, SHEET_ID, spec);

  // Add canonical character_groups as dynamic expandable group routes (`members`) per volume
  for (let i = 0; i < books.length; i++) {
    const { soloByItId } = booksMeta[i];
    for (const cg of sheet.character_groups || []) {
      const matched = cg.itinerary_ids.map((id) => soloByItId.get(id)).filter(Boolean);
      if (!matched.length) continue;
      const lead = matched[0];
      const memberNames = [...new Set(matched.map((m) => m.name))];
      const refs = [...new Set(matched.flatMap((m) => m.refs))];
      books[i].routes.push({
        name: curly(cg.label),
        tint: ROUTE_TINT[cg.id] || lead.tint,
        ...(cg.entity_id ? { entity_id: cg.entity_id } : {}),
        note: curly(cg.note),
        stops: lead.stops,
        refs,
        members: memberNames,
      });
    }
  }

  return {
    id: sheet.sheet_id,
    name: curly(sheet.name),
    title: curly(sheet.title),
    author: curly(sheet.author),
    category: curly(sheet.category),
    layout: "dense",
    preview: [0, 0, 1400, 960],
    geography,
    land,
    places,
    passages,
    books,
  };
}

function generate(outBase) {
  const spec = buildUrthSpec();
  const dir = resolveSheetDir(SHEET_ID, outBase);
  const bookFiles = ["new-01.json", "new-02.json", "new-03.json", "new-04.json", "coda-01.json"];

  const mapDoc = {
    version: 1,
    standard: 3,
    id: spec.id,
    tier: "atlas",
    lead: true,
    name: spec.name,
    title: spec.title,
    author: spec.author,
    category: spec.category,
    layout: spec.layout,
    preview: spec.preview,
    geography: "geography.json",
    land: "land.json",
    places: "places.json",
    passages: "passages.json",
    books: bookFiles,
  };

  writeCompactJSON(path.join(dir, "map.json"), mapDoc);
  writeCompactJSON(path.join(dir, "geography.json"), spec.geography);
  writeCompactJSON(path.join(dir, "land.json"), spec.land);
  writeCompactJSON(path.join(dir, "places.json"), spec.places);
  writeCompactJSON(path.join(dir, "passages.json"), spec.passages);
  spec.books.forEach((bk, i) => writeCompactJSON(path.join(dir, bookFiles[i]), bk));
  writeStage(dir, "live");

  const { bytes, limit } = weigh(path.join(dir, "map.json"));
  const kib = (bytes / 1024).toFixed(1);
  if (bytes > limit) throw Error(`${SHEET_ID}: built plate is ${kib} KiB (> ${Math.round(limit / 1024)} KiB limit)`);
  if (!outBase) {
    console.log(`${SHEET_ID} built -> ${dir} (${kib} KiB / ${Math.round(limit / 1024)} KiB)`);
  }
  return { dir, bytes };
}

if (require.main === module) {
  const idx = process.argv.indexOf("--out");
  generate(idx >= 0 ? process.argv[idx + 1] : undefined);
}

module.exports = { generate, buildUrthSpec };
