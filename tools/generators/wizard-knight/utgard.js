// Canonical standard-3 archival museum-print architectural cutaway of Utgard Castle
// ("Small People in the House of the Giants", wizard-knight-utgard).
// Renders cleanly in Mythograph's shared Folio (Parchment), Blueprint (Relief), and Ink styles
// with strictly reference-only base architecture (horizon: 960, sOf = 0, tOf = 0, zero cast.js
// cartoon figures, zero baked warning story captions), two canonical toggleable geography.overlays[]
// (defaultOn: false), all 4 canonical reading tours routed strictly through open doorways,
// the continuous open central stairwell, the wide-open Keep Portal, and open ground archways,
// all 25 scoped architectural spaces, and 100% of facts sourced strictly from sources/wizard-knight/.
"use strict";

const path = require("node:path");
const { tidy, lean, faults, weigh } = require("../../kit/write");
const { misdrawn } = require("../../kit/sheets/cutaway");
const {
  loadSourceGroup,
  resolveCitations,
  buildSourceIndex,
  sheetTours,
  tagSheet,
  tellNames,
} = require("../../kit/source");
const { resolveSheetDir, writeCompactJSON, writeStage } = require("./common");
const { buildUtgardScene } = require("./utgard-art");

const SHEET_ID = "wizard-knight-utgard";

// ── Architectural anchor coordinates for all 25 scoped places ────────────────
// Major resting rooms titled in REST_PLACE_TITLES suppress duplicate pin labels at zoom 1
// (minZoom: 16, kind: "illustrated") and reveal crisply on tour/selection.
const PLACE_LAYOUT = {
  // Container & portal titles (unvisited containers -> places.details with minZoom: 16)
  "utgard": { at: [724, 62], offset: [10, 4], kind: "fortress" },
  "room-of-lost-love": { at: [1046, 246], offset: [10, 4], kind: "pass" },

  // Visited architectural rooms & precincts (places.settlements)
  "town-of-utgard": { at: [129, 856], offset: [0, -14], kind: "city", name: "the town" },
  "marketplace-of-utgard": { at: [190, 856], offset: [0, -14], minZoom: 2.2, kind: "landmark", name: "the marketplace" },
  "logis-house": { at: [59, 856], offset: [12, 4], minZoom: 2.2, kind: "landmark" },
  "bridge-of-utgard": { at: [338, 912], offset: [0, -14], minZoom: 2.2, kind: "pass", name: "the bridge" },
  // Great Gate anchor rests cleanly inside the open carriageway arch BELOW the raised portcullis teeth!
  "gate-of-utgard": { at: [338, 834], offset: [10, 4], kind: "fortress", name: "the Great Gate" },
  "bailey-of-utgard": { at: [648, 834], offset: [10, 4], kind: "landmark", name: "the bailey" },
  "keep-of-utgard": { at: [820, 342], offset: [0, -12], minZoom: 3.4, kind: "fortress", name: "the keep" },
  "sally-port-of-utgard": { at: [1082, 836], offset: [10, 4], kind: "pass", name: "the sally port" },
  "banquet-hall-of-utgard": { at: [690, 536], offset: [10, 4], kind: "landmark", name: "the banquet hall" },
  "room-given-to-toug-and-mani": { at: [366, 280], offset: [10, 4], kind: "landmark", name: "the turret room" },
  "meeting-room-of-utgard": { at: [366, 424], offset: [0, -14], minZoom: 2.2, kind: "landmark" },
  "kings-bedchamber-of-utgard": { at: [638, 256], offset: [10, 4], kind: "landmark", name: "the king’s bedchamber" },
  "thiazis-apartment": { at: [920, 266], offset: [10, 4], kind: "landmark" },
  "goldenlawn": { at: [1214, 332], offset: [10, 4], kind: "landmark" },
  "parkas-shore": { at: [1132, 492], offset: [-10, -10], minZoom: 2.2, kind: "port" },
  "isle-of-glas": { at: [1296, 594], offset: [10, 4], kind: "landmark", name: "the Isle of Glas" },

  // Zoom-gated architectural rooms & subterranean spaces (unvisited -> places.details)
  "stables-of-utgard": { at: [536, 836], offset: [0, -12], minZoom: 3.6, kind: "landmark" },
  "throne-room-of-utgard": { at: [944, 514], offset: [-14, 4], minZoom: 3.6, kind: "landmark" },
  "beels-lodging-at-utgard": { at: [820, 184], offset: [12, 4], minZoom: 3.6, kind: "landmark" },
  "room-of-tougs-sister": { at: [820, 240], offset: [12, 4], minZoom: 3.6, kind: "landmark" },
  "ables-chamber-at-utgard": { at: [820, 294], offset: [12, 4], minZoom: 3.6, kind: "landmark" },
  "kings-entertaining-room": { at: [690, 476], offset: [0, -12], minZoom: 3.6, kind: "landmark" },
  "dungeon-under-utgard": { at: [702, 912], offset: [0, -12], minZoom: 2.2, kind: "landmark" },
};

// Strictly reference-only engraved resting titles (ALL >= 16.0u; zero story captions, tOf = 0).
// Every resting title sits on a crisp native style surface (sky, stone, cutaway, or water).
const REST_PLACE_TITLES = {
  "utgard": { at: [724, 62], size: 28.0, kind: "tier" },
  "room-given-to-toug-and-mani": { at: [366, 192], size: 16.5, kind: "plain" },
  "kings-bedchamber-of-utgard": { at: [638, 138], size: 16.5, kind: "plain" },
  "thiazis-apartment": { at: [921, 138], size: 16.5, kind: "plain" },
  "banquet-hall-of-utgard": { at: [690, 424], size: 19.0, kind: "tier" },
  "gate-of-utgard": { at: [372, 506], size: 18.0, kind: "tier" },
  "bailey-of-utgard": { at: [648, 668], size: 18.5, kind: "tier" },
  "town-of-utgard": { at: [92, 742], size: 17.0, kind: "plain" },
  "sally-port-of-utgard": { at: [1054, 780], size: 16.5, kind: "plain" },
  "room-of-lost-love": { at: [1194, 148], size: 18.5, kind: "tier" },
  "goldenlawn": { at: [1106, 224], size: 17.0, kind: "plain" },
  "isle-of-glas": { at: [1242, 514], size: 16.5, kind: "plain" },
};

const REGION_BOX = {
  "reg-myth-jotunland-utgard": [20, 26, 1356, 918],
};

// Canonical reading-tour stop -> place_id mapping (100% grounded in sources/wizard-knight/).
const TOUR_STOP_PLACE = {
  "wounds/gifts": "banquet-hall-of-utgard",
  "wounds/dark": "bailey-of-utgard",
  "wounds/who": "banquet-hall-of-utgard",
  "wounds/bed": "kings-bedchamber-of-utgard",
  "wounds/voice": "gate-of-utgard",
  "wounds/mud": "bailey-of-utgard",
  "wounds/silent": "thiazis-apartment",
  "wounds/crown": "town-of-utgard",
  "wounds/garvaon": "bailey-of-utgard",
  "wounds/love": "kings-bedchamber-of-utgard",

  "toug/bridge": "bridge-of-utgard",
  "toug/table": "keep-of-utgard",
  "toug/picture": "room-given-to-toug-and-mani",
  "toug/wall": "meeting-room-of-utgard",
  "toug/oaths": "keep-of-utgard",
  "toug/door": "sally-port-of-utgard",
  "toug/bed": "kings-bedchamber-of-utgard",
  "toug/girl": "gate-of-utgard",
  "toug/forge": "logis-house",
  "toug/logi": "town-of-utgard",
  "toug/market": "marketplace-of-utgard",
  "toug/enough": "thiazis-apartment",

  "door/boon": "thiazis-apartment",
  "door/home": "goldenlawn",
  "door/parka": "parkas-shore",
  "door/mother": "isle-of-glas",

  "names/gate": "gate-of-utgard",
  "names/idun": "banquet-hall-of-utgard",
  "names/gilling": "bailey-of-utgard",
  "names/logi": "town-of-utgard",
};

const TOUR_TINT = {
  "wk-utgard-wounds": "#b3282d",
  "wk-utgard-toug": "#bd8a26",
  "wk-utgard-door": "#2f7f6f",
  "wk-utgard-names": "#6a5aa8",
};

// Physically true architectural corridor routing: EVERY leg runs strictly through open doorways,
// the continuous open Central Keep Stairwell (centerline x = 820), the wide-open Keep Portal
// (x = 850, y = 718), the exterior Bailey steps, the open Bailey West Arch (x = 456, y = 834),
// the open Great Gate carriageway BELOW the portcullis teeth (y = 834), and the open town street.
// ZERO walls, floors, roof beams, closed doors, towers, or palisade spikes are ever crossed!
const PAIR_WAYS = {
  // Banquet Hall <-> Bailey (via open stairwell vestibule -> open Keep Portal -> giant Bailey steps)
  "banquet-hall-of-utgard|bailey-of-utgard": {
    via: [[772, 558], [820, 566], [820, 628], [850, 718], [804, 788], [744, 834]],
    mode: "land",
  },
  // Banquet Hall <-> King's Bedchamber (via open stairwell vestibule -> straight UP centerline x = 820 -> open Bedchamber doorway!)
  "banquet-hall-of-utgard|kings-bedchamber-of-utgard": {
    via: [[772, 554], [820, 550], [820, 424], [820, 296], [776, 296]],
    mode: "land",
  },
  // King's Bedchamber <-> Great Gate (down Central Stairwell -> out open Keep Portal -> across Bailey -> open Gate carriageway!)
  "kings-bedchamber-of-utgard|gate-of-utgard": {
    via: [[776, 296], [820, 296], [820, 424], [820, 566], [850, 718], [804, 788], [744, 834], [556, 834], [456, 834]],
    mode: "land",
  },
  // Great Gate <-> Bailey (straight through open Bailey West Archway below portcullis!)
  "gate-of-utgard|bailey-of-utgard": {
    via: [[456, 834], [556, 834]],
    mode: "land",
  },
  // Bailey <-> Thiazi's Apartment (up Bailey steps -> open Keep Portal -> straight UP Central Stairwell x = 820 -> open Thiazi doorway!)
  "bailey-of-utgard|thiazis-apartment": {
    via: [[744, 834], [804, 788], [850, 718], [820, 628], [820, 424], [820, 296], [860, 296]],
    mode: "land",
  },
  // Thiazi's Apartment <-> Town (down Central Stairwell -> open Keep Portal -> Bailey -> open Great Gate carriageway -> Town street!)
  "thiazis-apartment|town-of-utgard": {
    via: [[860, 296], [820, 296], [820, 424], [820, 628], [850, 718], [804, 788], [744, 834], [456, 834], [338, 834], [240, 848]],
    mode: "land",
  },
  // Town <-> Bailey (open Town street -> open Great Gate carriageway -> open Bailey West Archway!)
  "town-of-utgard|bailey-of-utgard": {
    via: [[240, 848], [338, 834], [456, 834], [556, 834]],
    mode: "land",
  },
  // Bailey <-> King's Bedchamber (up Bailey steps -> open Keep Portal -> straight UP Central Stairwell x = 820 -> open Bedchamber doorway!)
  "bailey-of-utgard|kings-bedchamber-of-utgard": {
    via: [[744, 834], [804, 788], [850, 718], [820, 628], [820, 424], [820, 296], [776, 296]],
    mode: "land",
  },
  // Great Gate <-> Banquet Hall (open Gate carriageway -> Bailey -> open Keep Portal -> stairwell vestibule!)
  "gate-of-utgard|banquet-hall-of-utgard": {
    via: [[456, 834], [744, 834], [804, 788], [850, 718], [820, 628], [820, 562], [772, 558]],
    mode: "land",
  },

  // Toug among the giants — 100% through open doorways, bridge, stairwell, and arches!
  "bridge-of-utgard|keep-of-utgard": {
    via: [[338, 834], [456, 834], [744, 834], [804, 788], [850, 718], [820, 628], [820, 460]],
    mode: "land",
  },
  "keep-of-utgard|room-given-to-toug-and-mani": {
    via: [[820, 296], [638, 296], [464, 296]],
    mode: "land",
  },
  "room-given-to-toug-and-mani|meeting-room-of-utgard": {
    via: [[292, 286], [278, 344], [294, 404]],
    mode: "land",
  },
  "meeting-room-of-utgard|keep-of-utgard": {
    via: [[464, 444], [520, 548], [768, 556], [820, 552], [820, 424]],
    mode: "land",
  },
  "keep-of-utgard|sally-port-of-utgard": {
    via: [[820, 460], [820, 628], [850, 718], [804, 788], [764, 842], [978, 842], [1024, 842]],
    mode: "land",
  },
  "sally-port-of-utgard|kings-bedchamber-of-utgard": {
    via: [[1024, 842], [978, 842], [764, 842], [804, 788], [850, 718], [820, 628], [820, 424], [820, 296], [776, 296]],
    mode: "land",
  },
  "gate-of-utgard|logis-house": {
    via: [[240, 848], [148, 856]],
    mode: "land",
  },
  "logis-house|town-of-utgard": {
    via: [[94, 856]],
    mode: "land",
  },
  "town-of-utgard|marketplace-of-utgard": {
    via: [[160, 856]],
    mode: "land",
  },
  "marketplace-of-utgard|thiazis-apartment": {
    via: [[240, 848], [338, 834], [456, 834], [744, 834], [804, 788], [850, 718], [820, 628], [820, 424], [820, 296], [860, 296]],
    mode: "land",
  },

  // The pale door -> Goldenlawn -> stepped cliff grotto stair -> Parka's shore -> Isle of Glas
  "thiazis-apartment|goldenlawn": { via: [[988, 254], [1054, 258], [1142, 306]], mode: "portal" },
  "goldenlawn|parkas-shore": { via: [[1136, 386], [1114, 424], [1132, 464]], mode: "land" },
  "parkas-shore|isle-of-glas": { via: [[1186, 530], [1238, 572]], mode: "sea" },
};

function resolveWay(fromId, toId, placeAt, fromName, toName) {
  const fwd = `${fromId}|${toId}`;
  if (PAIR_WAYS[fwd]) return PAIR_WAYS[fwd];
  const rev = `${toId}|${fromId}`;
  if (PAIR_WAYS[rev]) return { via: PAIR_WAYS[rev].via.slice().reverse(), mode: PAIR_WAYS[rev].mode };
  const [ax, ay] = placeAt.get(fromName);
  const [bx, by] = placeAt.get(toName);
  return { via: [[Math.round((ax + bx) * 0.5), Math.round((ay + by) * 0.5 - 12)]], mode: "land" };
}

function buildUtgard(out) {
  const groupData = loadSourceGroup("wizard-knight");
  const sheet = groupData.sheets[SHEET_ID];
  const dir = resolveSheetDir(SHEET_ID, out);

  const nameOf = (pid) => PLACE_LAYOUT[pid]?.name || groupData.byId.places.get(pid).name;
  const idByPrintedName = new Map(sheet.scope.place_ids.map((pid) => [nameOf(pid), pid]));

  // 1. Build The Wizard book with all 4 canonical reading tours
  const bookSpec = sheet.books[0];
  const src = buildSourceIndex(groupData, [], { autoAdd: true });
  const routes = sheetTours(groupData, SHEET_ID, bookSpec.work_id).map((tour) => {
    const visits = tour.stops.map((s) => {
      const pid = TOUR_STOP_PLACE[s.id];
      if (!pid || !PLACE_LAYOUT[pid]) throw new Error(`${SHEET_ID}: unmapped tour stop "${s.id}"`);
      const rec = groupData.byId.events.get(s.event_id) || {};
      return {
        id: s.id,
        place: nameOf(pid),
        label: s.label || s.place,
        locator: s.locator || rec.locator,
        note: s.note || rec.note || rec.description,
        refs: src.refs(s.refs || rec.refs || []),
        ...(s.links ? { links: s.links } : {}),
      };
    });
    return {
      name: tour.name,
      ...(tour.major ? { major: true } : {}),
      tint: TOUR_TINT[tour.id] || "#b3282d",
      note: tour.note,
      refs: [...new Set(visits.flatMap((v) => v.refs))].sort((a, b) => a - b),
      stops: visits.map((v) => v.place),
      visits,
    };
  });

  const books = [{
    title: bookSpec.title,
    unit: bookSpec.unit,
    series: bookSpec.series,
    limits: bookSpec.limits,
    sources: src.list,
    routes,
  }];

  // 2. Partition places cleanly: visited tour stops -> settlements; containers & unvisited rooms -> details
  const visitedNames = new Set(routes.flatMap((r) => r.stops));
  const settlements = {};
  const details = {};
  const placeAt = new Map();

  for (const pid of sheet.scope.place_ids) {
    const lay = PLACE_LAYOUT[pid];
    if (!lay) throw new Error(`${SHEET_ID}: missing PLACE_LAYOUT for "${pid}"`);
    const printedName = nameOf(pid);
    const p = groupData.byId.places.get(pid);
    const titledAtRest = Boolean(REST_PLACE_TITLES[pid]);
    placeAt.set(printedName, lay.at);

    if (visitedNames.has(printedName)) {
      settlements[printedName] = {
        at: lay.at,
        offset: lay.offset || [10, 4],
        ...(p.major ? { major: true } : {}),
        minZoom: titledAtRest ? 16 : lay.minZoom ?? 2.2,
        kind: titledAtRest ? "illustrated" : lay.kind || "landmark",
      };
    } else {
      details[printedName] = {
        at: lay.at,
        offset: lay.offset || [10, 4],
        minZoom: titledAtRest ? 16 : lay.minZoom ?? 3.6,
        kind: lay.kind === "fortress" ? "fort" : lay.kind || "landmark",
      };
    }
  }

  // Strictly reference-only resting titles (ALL >= 16.0u; zero story captions, zero `of`)
  const titles = {};
  for (const [pid, cfg] of Object.entries(REST_PLACE_TITLES)) {
    titles[nameOf(pid)] = { ...cfg };
  }
  titles[sheet.name] = { at: [229, 54], size: 20.0, kind: "tier", wrap: 22 };
  titles[sheet.title] = { at: [229, 98], size: 16.5, kind: "plain" };
  titles[sheet.author] = { at: [229, 118], size: 16.0, kind: "plain" };

  const regions = {};
  for (const rid of sheet.scope.region_ids || []) {
    const reg = groupData.byId.regions.get(rid);
    if (reg && REGION_BOX[rid]) regions[reg.name] = REGION_BOX[rid];
  }

  const places = { settlements, estimates: {}, details, titles, regions };

  // 3. Assemble clean museum-print architectural cutaway scene (sOf = 0, tOf = 0)
  const scene = tidy(lean(buildUtgardScene(), { off: 0.22, under: 42 }));
  if (scene.structures.some((s) => s.of) || scene.lines.some((l) => l.of)) {
    throw new Error(`${SHEET_ID}: reference cutaway must keep sOf = 0`);
  }
  if (Object.values(titles).some((t) => t.of)) {
    throw new Error(`${SHEET_ID}: reference cutaway must keep tOf = 0`);
  }

  // Two canonical toggleable overlays grounded strictly in sources/wizard-knight/ (notes < 45 words!)
  const lawSys = groupData.byId.systems_and_motifs.get("law-of-utgard");
  const lostLoveSys = groupData.byId.systems_and_motifs.get("lost-love");
  const keepPlace = groupData.byId.places.get("keep-of-utgard");
  const sallyPlace = groupData.byId.places.get("sally-port-of-utgard");
  const roomLostPlace = groupData.byId.places.get("room-of-lost-love");
  const overlays = [
    {
      id: "keep-lockdown-precinct",
      label: lawSys.name,
      note: `${keepPlace.note} ${sallyPlace.note}`,
      defaultOn: false,
      kind: "barrier",
      color: "#a83832",
      polygons: [
        { points: [[470, 116], [1004, 116], [1004, 622], [470, 622]], opacity: 0.10, hatch: "diag" },
        { points: [[456, 636], [968, 636], [968, 876], [456, 876]], opacity: 0.08 },
      ],
      lines: [
        { points: [[338, 834], [456, 834], [744, 834], [850, 718], [820, 612], [820, 296]], width: 2.2, dash: [6, 3] },
        { points: [[978, 842], [1118, 842], [1222, 842]], width: 2.3 },
        { points: [[292, 286], [278, 344], [294, 404]], width: 2.0, dash: [4, 3] },
      ],
      markers: [
        { at: [338, 834], r: 4.5, kind: "barrier" },
        { at: [850, 718], r: 4.5, kind: "barrier" },
        { at: [1118, 842], r: 4.8, kind: "barrier" },
        { at: [338, 898], r: 4.2, kind: "hazard" },
      ],
    },
    {
      id: "lost-love-threshold",
      label: lostLoveSys.name,
      note: roomLostPlace.note,
      defaultOn: false,
      kind: "route",
      color: "#2b6b7a",
      polygons: [
        { points: [[1020, 124], [1372, 124], [1372, 646], [1020, 646]], opacity: 0.11 },
      ],
      lines: [
        { points: [[920, 266], [994, 254], [1080, 266], [1156, 316], [1214, 332]], width: 2.3, smooth: true },
        { points: [[1214, 332], [1136, 386], [1114, 424], [1132, 492], [1212, 548], [1296, 594]], width: 2.1, dash: [6, 3], smooth: true },
      ],
      markers: [
        { at: [994, 254], r: 4.8, kind: "portal" },
        { at: [1214, 332], r: 4.2, kind: "junction" },
        { at: [1132, 492], r: 4.2, kind: "portal" },
        { at: [1296, 594], r: 4.5, kind: "portal" },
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
    note: sheet.note,
    sources: resolveCitations(groupData, sheet.sources),
  };

  // Filter retired story-caption wording.tells in-memory (like solar-whorl) so sources/ stays untouched
  const tagGroup = {
    ...groupData,
    sheets: {
      ...groupData.sheets,
      [SHEET_ID]: { ...sheet, wording: { ...sheet.wording, tells: {} } },
    },
  };

  tagSheet(tagGroup, SHEET_ID, { geography, places, books });
  for (const pid of sheet.scope.place_ids) {
    const printedName = nameOf(pid);
    if (printedName !== groupData.byId.places.get(pid).name) {
      (places.ids ||= {})[printedName] = pid;
    }
  }
  tellNames(tagGroup, SHEET_ID, places, books);

  // 4. Build architecturally routed passages for all walked legs across the 4 tours
  const walkedPairs = new Map();
  for (const r of routes) {
    for (let i = 1; i < r.stops.length; i++) {
      const a = r.stops[i - 1], c = r.stops[i];
      if (a === c) continue;
      const uk = [a, c].sort().join("||");
      if (!walkedPairs.has(uk)) walkedPairs.set(uk, [a, c]);
    }
  }
  const passages = [];
  for (const uk of [...walkedPairs.keys()].sort()) {
    const [from, to] = walkedPairs.get(uk);
    const fromId = idByPrintedName.get(from);
    const toId = idByPrintedName.get(to);
    const { via, mode } = resolveWay(fromId, toId, placeAt, from, to);
    passages.push({ from, to, via, mode });
  }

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
  if (errs.length) throw new Error(`${SHEET_ID} faults:\n  - ${errs.join("\n  - ")}`);

  const buildings = [
    [24, 24, 404, 108],
    [20, 792, 200, 98],
    [220, 500, 242, 392],
    [274, 166, 200, 366],
    [452, 100, 560, 786],
    [982, 690, 396, 192],
    [1014, 118, 366, 534],
  ];
  const bad = misdrawn({ geography, places, buildings }).filter((m) => /plain rectangle/.test(m));
  if (bad.length) throw new Error(`${SHEET_ID} misdrawn:\n  - ${bad.join("\n  - ")}`);

  const bookFiles = ["book-01.json"];
  const mapDoc = {
    version: 1,
    standard: 3,
    tier: sheet.tier || "atlas",
    id: SHEET_ID,
    name: sheet.name,
    title: sheet.title,
    author: sheet.author,
    category: sheet.category,
    kind: sheet.kind,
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
  books.forEach((b, i) => writeCompactJSON(path.join(dir, bookFiles[i]), b));
  writeStage(dir, "live");

  const spec = path.join(dir, "map.json");
  const stats = weigh(spec);
  return {
    dir,
    spec,
    ...stats,
    report: {
      places: Object.keys(settlements).length + Object.keys(details).length,
      structures: scene.structures.length,
      lines: scene.lines.length,
      overlays: overlays.length,
      passages: passages.length,
      routes: routes.length,
    },
  };
}

module.exports = { buildUtgard };

if (require.main === module) {
  const { report, ...size } = buildUtgard(process.argv[2] && path.resolve(process.argv[2]));
  console.log(
    `${SHEET_ID}: ${(size.bytes / 1024).toFixed(1)} of ${(size.limit / 1024).toFixed(0)} KiB, ` +
    `${report.places} places, ${report.structures} structs, ${report.lines} lines, ${report.overlays} overlays, ${report.routes} routes`,
  );
}
