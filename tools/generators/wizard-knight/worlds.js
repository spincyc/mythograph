// Canonical standard-3 archival museum-print vertical cosmography of the Seven Stacked Worlds
// ("One World Is Another's Sky", wizard-knight-worlds).
// Renders cleanly in Mythograph's shared Folio (Parchment), Blueprint (Relief), and Ink styles
// with strictly reference-only base art (horizon: 960, sOf = 0, tOf = 0, zero cast.js cartoon
// figures, zero baked warning captions), two canonical toggleable geography.overlays[]
// (defaultOn: false), unbroken solo character routes + canonical reading tours across both
// volumes, physically routed shafts/stairs + clean source-grounded narrative break passages for
// magical/dream/realm leaps, and 100% of literary facts sourced strictly from sources/wizard-knight/.
"use strict";

const path = require("node:path");
const { tidy, lean, faults, weigh } = require("../../kit/write");
const { misdrawn } = require("../../kit/sheets/cutaway");
const {
  loadSourceGroup,
  resolveCitations,
  buildSourceIndex,
  sheetBooks,
  sheetTours,
  tagSheet,
  tellNames,
} = require("../../kit/source");
const { resolveSheetDir, writeCompactJSON, writeStage } = require("./common");
const { buildWorldsScene } = require("./worlds-art");

const SHEET_ID = "wizard-knight-worlds";

// ── Landmark coordinates for all 35 scoped places ────────────────────────────
// Every landmark sits on visible drawn terrain/architecture (zero floating sky pins!).
const PLACE_LAYOUT = {
  // Upper Heavens
  "elysion-zenith": { at: [700, 56], offset: [10, 4], kind: "landmark", name: "Elysion" },
  "kleos-threshold": { at: [700, 102], offset: [10, 4], kind: "landmark", name: "Kleos" },
  "skai": { at: [780, 178], offset: [10, 4], kind: "landmark" },
  "valfathers-castle": { at: [494, 178], offset: [10, 4], kind: "fortress" },
  "spring-mimir": { at: [242, 186], offset: [10, 4], kind: "landmark" },

  // Outer realms
  "dream-meadow": { at: [100, 326], offset: [10, 4], kind: "landmark", name: "Dream" },
  "america-cabin": { at: [120, 718], offset: [10, 4], kind: "landmark" },
  "old-night-void": { at: [1230, 868], offset: [10, 4], kind: "landmark", name: "Old Night" },

  // Mythgarthr surface landmarks
  "bluestone-island": { at: [268, 354], offset: [10, 4], kind: "landmark" },
  "isle-of-glas": { at: [568, 366], offset: [10, 4], kind: "landmark" },
  "isle-of-glas-roof": { at: [526, 358], offset: [-10, -10], minZoom: 2.6, kind: "landmark" },
  "detail-valley-water-gate": { at: [604, 364], offset: [10, -10], minZoom: 2.6, kind: "port" },
  "bold-bertholds-hut": { at: [726, 362], offset: [0, -14], minZoom: 3.2, kind: "landmark" },
  "michaels-pool": { at: [816, 366], offset: [0, -16], minZoom: 3.2, kind: "landmark" },
  "garvaons-pavilion": { at: [896, 355], offset: [0, -14], minZoom: 3.2, kind: "landmark" },
  "grotto-of-the-griffin": { at: [994, 354], offset: [10, 4], kind: "landmark" },
  "well-of-the-grotto": { at: [966, 372], offset: [-12, 10], minZoom: 2.6, kind: "pass" },
  "thortower": { at: [1106, 358], offset: [10, 4], kind: "fortress" },
  "thortower-level-12": { at: [1174, 496], offset: [-12, 4], minZoom: 2.4, kind: "pass", name: "the twelfth level" },
  "mountain-of-fire": { at: [1238, 344], offset: [10, 4], kind: "landmark" },
  "mountain-of-fire-rim": { at: [1238, 288], offset: [-10, -8], minZoom: 2.6, kind: "pass" },
  "round-tower-of-the-mountain-of-fire": { at: [1188, 378], offset: [-12, -8], minZoom: 2.8, kind: "fortress" },

  // Aelfrice, Tower of Glas, Parka's Cave & subterranean worlds
  // "aelfrice" rests on the visible western shore rise (never floating in blank sky under "A"!)
  "aelfrice": { at: [828, 608], offset: [10, 4], kind: "landmark" },
  "parkas-cave": { at: [192, 526], offset: [10, 4], kind: "landmark" },
  "tower-of-glas": { at: [568, 558], offset: [10, 4], kind: "fortress" },
  "detail-fire-opal-stair": { at: [496, 580], offset: [-10, -8], minZoom: 2.6, kind: "pass" },
  "glas-inside-stairs": { at: [568, 476], offset: [12, 4], minZoom: 2.8, kind: "pass" },
  "aelfrice-sea": { at: [388, 616], offset: [0, -12], minZoom: 2.4, kind: "port" },
  "aelfrice-shore": { at: [796, 610], offset: [0, 22], minZoom: 2.4, kind: "port" },
  "aelfrice-forest": { at: [902, 586], offset: [0, -34], minZoom: 2.4, kind: "landmark" },
  "disiris-garden": { at: [1014, 598], offset: [0, -12], minZoom: 2.8, kind: "landmark" },
  "garsecgs-cave": { at: [284, 676], offset: [12, 4], minZoom: 2.6, kind: "landmark" },
  "kulilis-abyss": { at: [340, 720], offset: [10, 4], kind: "landmark" },
  "sulfurous-crevice": { at: [1054, 646], offset: [10, 10], minZoom: 2.4, kind: "pass" },
  "muspel-fire-floor": { at: [700, 774], offset: [10, 4], kind: "landmark" },
  "niflheim-ice-throne": { at: [700, 900], offset: [10, 4], kind: "landmark" },
};

// Strictly reference-only engraved resting titles (ALL >= 16.0u; zero story captions, tOf = 0).
// The seven world names stand in strictly ascending y order from Elysion down to Niflheim.
const REST_PLACE_TITLES = {
  "elysion-zenith": { at: [700, 46], size: 19.5, kind: "tier" },
  "kleos-threshold": { at: [700, 88], size: 19.5, kind: "tier" },
  "skai": { at: [700, 152], size: 23.0, kind: "tier" },
  "valfathers-castle": { at: [374, 144], size: 16.8, kind: "plain" },
  "spring-mimir": { at: [242, 148], size: 16.5, kind: "plain" },

  "dream-meadow": { at: [100, 274], size: 17.0, kind: "plain" },
  "bluestone-island": { at: [272, 310], size: 16.5, kind: "plain" },
  "isle-of-glas": { at: [568, 304], size: 16.8, kind: "plain" },
  "grotto-of-the-griffin": { at: [966, 294], size: 16.5, kind: "plain" },
  "thortower": { at: [1106, 250], size: 16.8, kind: "plain" },
  "mountain-of-fire": { at: [1282, 240], size: 16.5, kind: "plain", wrap: 12 },

  "parkas-cave": { at: [192, 502], size: 16.5, kind: "plain" },
  "tower-of-glas": { at: [444, 488], size: 16.8, kind: "plain" },
  "aelfrice": { at: [766, 466], size: 27.0, kind: "tier" },
  "america-cabin": { at: [120, 650], size: 16.5, kind: "plain", wrap: 14 },
  "kulilis-abyss": { at: [340, 750], size: 16.5, kind: "plain" },
  "muspel-fire-floor": { at: [700, 706], size: 24.0, kind: "tier" },
  "niflheim-ice-throne": { at: [700, 846], size: 20.5, kind: "tier" },
  "old-night-void": { at: [1230, 836], size: 18.0, kind: "tier" },
};

const REGION_BOX = {
  "reg-worlds-upper": [110, 22, 1180, 198],
  "reg-worlds-glas": [240, 286, 610, 504],
  "reg-worlds-fire-muspel": [410, 224, 920, 588],
  "reg-worlds-thortower-niflheim": [536, 234, 710, 704],
};

// Canonical reading-tour stop -> place_id mapping (100% grounded in sources/wizard-knight/).
const TOUR_STOP_PLACE = {
  "down-and-up/crossing": "america-cabin",
  "down-and-up/kneels": "aelfrice-forest",
  "down-and-up/sea": "aelfrice-sea",
  "down-and-up/stair": "detail-fire-opal-stair",
  "down-and-up/garden": "isle-of-glas-roof",
  "down-and-up/pool": "detail-valley-water-gate",
  "down-and-up/kulili": "kulilis-abyss",
  "down-and-up/fire": "muspel-fire-floor",
  "down-and-up/michael": "michaels-pool",
  "down-and-up/grotto": "grotto-of-the-griffin",
  "down-and-up/skai": "valfathers-castle",

  "most-low/stairs": "thortower-level-12",
  "most-low/crevice": "sulfurous-crevice",
  "most-low/god": "niflheim-ice-throne",
  "most-low/shore": "aelfrice-shore",
  "most-low/home": "thortower",

  "gods/berthold": "bold-bertholds-hut",
  "gods/garsecg": "isle-of-glas-roof",
  "gods/made": "kulilis-abyss",
  "gods/kneels": "michaels-pool",
  "gods/elk": "kleos-threshold",
  "gods/mani": "garvaons-pavilion",

  "setr/baki": "tower-of-glas",
  "setr/cliff": "aelfrice-shore",
  "setr/ships": "aelfrice-sea",
  "setr/kulili": "kulilis-abyss",
  "setr/neck": "aelfrice-shore",
  "setr/alvit": "valfathers-castle",
};

const ROUTE_TINT = {
  "Sir Able of the High Heart": "#1d8a49",
  "Setr, who calls himself Garsecg": "#b8452a",
  "Michael": "#2c689c",
  "Lord Escan": "#8c5b28",
  "Kulili": "#287680",
  "The Valfather": "#6d4c94",
};

const TOUR_TINT = {
  "wk-worlds-down-and-up": "#1d8a49",
  "wk-worlds-most-low": "#1b7844",
  "wk-worlds-gods": "#9e7226",
  "wk-worlds-setr": "#2f6f73",
};

// Physically continuous architectural passages ONLY: every drawn leg travels strictly through
// open air/water or a drawn physical shaft/stairwell (Tower of Glas, Volcanic Conduit,
// Thortower Eastern Stairwell, Sulfurous Crevice, Muspel->Niflheim chasm, open Skai/Mythgarthr/Aelfrice).
// All magical/dream/inset/sky-portal/multi-chapter leaps use clean Mythograph narrative `break`
// passages (ZERO diagonal rock slicing, ZERO ceiling/floor slicing, ZERO mid-air hairpins!).
const PHYSICAL_WAYS = {
  // Open Aelfrice sea, shore & Tower of Glas climb into Isle of Glas (Mythgarthr)
  "aelfrice-forest|aelfrice-shore": { via: [[854, 602]], mode: "land" },
  "aelfrice-shore|aelfrice": { via: [[812, 609]], mode: "land" },
  "aelfrice-shore|aelfrice-sea": { via: [[686, 626], [568, 636], [462, 626]], mode: "sea" },
  "aelfrice-sea|detail-fire-opal-stair": { via: [[448, 610], [492, 616]], mode: "sea" },
  "aelfrice-sea|tower-of-glas": { via: [[454, 614], [520, 588]], mode: "sea" },
  "aelfrice-shore|tower-of-glas": { via: [[694, 614], [612, 594]], mode: "sea" },
  "detail-fire-opal-stair|glas-inside-stairs": { via: [[528, 578], [568, 548]], mode: "land" },
  "detail-fire-opal-stair|isle-of-glas-roof": { via: [[528, 578], [568, 546], [568, 456], [568, 378]], mode: "land" },
  "glas-inside-stairs|isle-of-glas-roof": { via: [[568, 412], [568, 372]], mode: "land" },
  "isle-of-glas-roof|detail-valley-water-gate": { via: [[568, 356]], mode: "land" },

  // Open continuous water descent from Sea of Aelfrice straight down into Kulili's deep (x = 268..404 open!)
  "aelfrice-sea|kulilis-abyss": { via: [[364, 664]], mode: "sea" },
  "aelfrice-shore|kulilis-abyss": { via: [[680, 628], [568, 638], [412, 634], [362, 672]], mode: "sea" },

  // Mountain of Fire volcanic lava conduit (directed so descent & ascent sit side-by-side cleanly inside shaft)
  "mountain-of-fire-rim|muspel-fire-floor": {
    directed: true,
    via: [[1236, 404], [1230, 514], [1198, 622], [1128, 704], [1044, 752], [974, 764], [856, 770]],
    mode: "portal",
  },
  "muspel-fire-floor|mountain-of-fire-rim": {
    directed: true,
    via: [[856, 774], [978, 768], [1048, 756], [1136, 708], [1206, 626], [1238, 516], [1244, 404]],
    mode: "portal",
  },

  // Thortower Eastern Stairwell -> Aelfrice -> Sulfurous Crevice -> Muspel -> open abyssal chasm -> Niflheim
  "thortower|thortower-level-12": { via: [[1162, 374], [1174, 412]], mode: "land" },
  "thortower|aelfrice-shore": { via: [[1162, 374], [1174, 434], [1174, 520], [1156, 616], [1040, 622], [910, 620]], mode: "land" },
  "thortower-level-12|sulfurous-crevice": { via: [[1174, 558], [1148, 616], [1090, 628]], mode: "land" },
  "aelfrice-shore|muspel-fire-floor": { via: [[926, 624], [1054, 646], [1024, 696], [986, 728], [860, 762]], mode: "land" },
  "sulfurous-crevice|niflheim-ice-throne": { via: [[1024, 696], [986, 728], [876, 758], [788, 784], [788, 846], [744, 886]], mode: "land" },
  "muspel-fire-floor|niflheim-ice-throne": { via: [[788, 784], [788, 846], [744, 886]], mode: "land" },
  "niflheim-ice-throne|aelfrice-shore": { via: [[744, 886], [788, 846], [788, 784], [876, 758], [986, 728], [1024, 696], [1054, 646], [926, 624]], mode: "land" },

  // Open Mythgarthr surface & open Skai sky
  "bold-bertholds-hut|isle-of-glas-roof": { via: [[644, 358]], mode: "sea" },
  "michaels-pool|grotto-of-the-griffin": { via: [[904, 360]], mode: "land" },
  "skai|valfathers-castle": { via: [[636, 178]], mode: "air" },
  "valfathers-castle|spring-mimir": { via: [[368, 184]], mode: "land" },
};

// Extract the concise verbatim first sentence of a source note (always verbatim in sources/wizard-knight/).
function firstSentence(text) {
  const s = String(text || "").trim();
  const m = s.match(/^.+?[.!?](?=\s|$)/);
  return m ? m[0] : s;
}

function buildWorlds(out) {
  const groupData = loadSourceGroup("wizard-knight");
  const sheet = groupData.sheets[SHEET_ID];
  const dir = resolveSheetDir(SHEET_ID, out);
  const scopeSet = new Set(sheet.scope.place_ids);

  const nameOf = (pid) => PLACE_LAYOUT[pid]?.name || groupData.byId.places.get(pid).name;
  const idByPrintedName = new Map(sheet.scope.place_ids.map((pid) => [nameOf(pid), pid]));

  const projectPlace = (pid) => {
    const seen = new Set();
    let cur = pid;
    while (cur && !seen.has(cur)) {
      if (scopeSet.has(cur) && cur in PLACE_LAYOUT) return cur;
      seen.add(cur);
      cur = groupData.byId.places.get(cur)?.within_id;
    }
    return null;
  };

  // 1. Build both volumes: unbroken solo character routes + canonical reading tours
  const bookSpecs = sheetBooks(groupData, SHEET_ID);
  const toursByWork = new Map();
  for (const tour of sheetTours(groupData, SHEET_ID)) {
    if (!toursByWork.has(tour.work_id)) toursByWork.set(tour.work_id, []);
    toursByWork.get(tour.work_id).push(tour);
  }

  const books = bookSpecs.map((bookSpec) => {
    const src = buildSourceIndex(groupData, [], { autoAdd: true });
    const routes = [];

    for (const r of bookSpec.routes || []) {
      const kept = (r.visits || [])
        .map((v) => {
          const pid = projectPlace(v.place_id);
          return pid ? { ...v, _pid: pid, _place: nameOf(pid) } : null;
        })
        .filter(Boolean)
        .filter((v, i, all) => i === 0 || all[i - 1]._place !== v._place);
      if (kept.length < 2) continue;
      // Register citation refs strictly AFTER deduplication so zero uncited sources enter book.sources
      const visits = kept.map((v) => ({
        id: v.id.replaceAll("_", "-"),
        place: v._place,
        label: v.label,
        locator: v.locator,
        note: v.note,
        refs: src.refs(v.refs || []),
        ...(v.links ? { links: v.links } : {}),
      }));
      const ent = groupData.byId.entities.get(r.traveler_ids?.[0]);
      routes.push({
        name: r.name,
        ...(r.major ? { major: true } : {}),
        ...(ROUTE_TINT[r.name] ? { tint: ROUTE_TINT[r.name] } : {}),
        ...(r.time ? { time: r.time } : {}),
        note: r.note || ent?.role_summary || ent?.note,
        refs: src.refs(r.refs || []),
        stops: visits.map((v) => v.place),
        visits,
      });
    }

    for (const tour of toursByWork.get(bookSpec.work_id) || []) {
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
      routes.push({
        name: tour.name,
        ...(tour.major ? { major: true } : {}),
        tint: TOUR_TINT[tour.id] || "#2f6f73",
        note: tour.note,
        refs: [...new Set(visits.flatMap((v) => v.refs))].sort((a, b) => a - b),
        stops: visits.map((v) => v.place),
        visits,
      });
    }

    return {
      title: bookSpec.title,
      unit: bookSpec.unit,
      series: bookSpec.series,
      limits: bookSpec.limits,
      sources: src.list,
      routes,
    };
  });

  // 2. Partition places cleanly: visited places -> settlements; unvisited landmarks -> details
  const visitedNames = new Set(books.flatMap((b) => b.routes.flatMap((r) => r.stops)));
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
        minZoom: titledAtRest ? 16 : lay.minZoom ?? 2.4,
        kind: titledAtRest ? "illustrated" : lay.kind || "landmark",
      };
    } else {
      details[printedName] = {
        at: lay.at,
        offset: lay.offset || [10, 4],
        minZoom: titledAtRest ? 16 : lay.minZoom ?? 2.6,
        kind: lay.kind === "fortress" ? "fort" : lay.kind || "landmark",
      };
    }
  }

  // Strictly reference-only resting titles (ALL >= 16.0u; zero story captions, zero `of`)
  const titles = {};
  for (const [pid, cfg] of Object.entries(REST_PLACE_TITLES)) {
    titles[nameOf(pid)] = { ...cfg };
  }
  const mythLayer = groupData.byId.theaters.get("seven-worlds").elevation_layers.find((l) => l.id === "world-4-mythgarthr");
  titles[mythLayer.name] = { at: [474, 250], size: 25.0, kind: "tier" };
  titles[sheet.name] = { at: [205, 868], size: 19.5, kind: "tier" };
  titles[sheet.title] = { at: [205, 902], size: 16.5, kind: "plain" };
  titles[sheet.author] = { at: [205, 922], size: 16.0, kind: "plain" };

  const regions = {};
  for (const rid of sheet.scope.region_ids || []) {
    const reg = groupData.byId.regions.get(rid);
    if (reg && REGION_BOX[rid]) regions[reg.name] = REGION_BOX[rid];
  }

  const places = { settlements, estimates: {}, details, titles, regions };

  // 3. Assemble clean museum-print architectural cutaway scene (sOf = 0, tOf = 0)
  const scene = tidy(lean(buildWorldsScene(), { off: 0.22, under: 42 }));
  if (scene.structures.some((s) => s.of) || scene.lines.some((l) => l.of)) {
    throw new Error(`${SHEET_ID}: reference cutaway must keep sOf = 0`);
  }
  if (Object.values(titles).some((t) => t.of)) {
    throw new Error(`${SHEET_ID}: reference cutaway must keep tOf = 0`);
  }

  // Two canonical toggleable overlays grounded strictly in sources/wizard-knight/structures.json
  const gatesSys = groupData.byId.systems_and_motifs.get("gates-between-the-worlds");
  const timeSys = groupData.byId.systems_and_motifs.get("time-between-the-worlds");
  const overlays = [
    {
      id: "interworld-ways",
      label: gatesSys.name,
      note: gatesSys.textual_mechanics,
      defaultOn: false,
      kind: "route",
      color: "#2a6e54",
      lines: [
        { points: [[568, 620], [568, 492], [568, 364]], width: 2.5 },
        { points: [[206, 466], [230, 432], [252, 398]], width: 2.0, dash: [5, 3] },
        { points: [[1238, 288], [1240, 408], [1232, 520], [1192, 640], [1100, 730], [976, 766], [700, 774]], width: 2.4, smooth: true },
        { points: [[1106, 358], [1174, 496], [1148, 616], [1054, 646], [986, 728], [788, 784], [788, 846], [700, 900]], width: 2.2, dash: [7, 3], smooth: true },
        { points: [[340, 624], [340, 720]], width: 2.1, dash: [4, 3] },
      ],
      markers: [
        { at: [568, 364], r: 4.6, kind: "portal" },
        { at: [604, 364], r: 4.2, kind: "portal" },
        { at: [1238, 288], r: 4.6, kind: "portal" },
        { at: [1174, 496], r: 4.2, kind: "junction" },
        { at: [1054, 646], r: 4.4, kind: "portal" },
        { at: [340, 720], r: 4.4, kind: "portal" },
        { at: [788, 804], r: 4.2, kind: "junction" },
        { at: [700, 900], r: 4.6, kind: "portal" },
      ],
    },
    {
      id: "time-and-sight",
      label: timeSys.name,
      note: timeSys.textual_mechanics,
      defaultOn: false,
      kind: "zone",
      color: "#9a6c1c",
      polygons: [
        { points: [[116, 114], [1284, 114], [1284, 208], [116, 208]], opacity: 0.11 },
        { points: [[246, 404], [1154, 404], [1132, 646], [268, 646]], opacity: 0.12, hatch: "horiz" },
        { points: [[406, 650], [994, 650], [974, 802], [864, 802], [848, 924], [552, 924], [536, 802], [426, 802]], opacity: 0.15, hatch: "diag" },
      ],
      lines: [
        { points: [[640, 886], [640, 724], [640, 520], [640, 310], [640, 174]], width: 1.7, dash: [4, 3] },
        { points: [[860, 760], [860, 540], [860, 320], [860, 174]], width: 1.7, dash: [4, 3] },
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

  tagSheet(groupData, SHEET_ID, { geography, places, books });
  places.ids["the twelfth level"] = "thortower-level-12";
  tellNames(groupData, SHEET_ID, places, books);

  // 4. Build passages: physically continuous drawn routes along shafts/stairs/open spaces,
  //    and clean source-grounded narrative `break` passages for magical/realm/multi-chapter leaps.
  const walkedDirected = new Map();
  for (const b of books) {
    for (const r of b.routes) {
      for (let i = 1; i < r.stops.length; i++) {
        const from = r.stops[i - 1], to = r.stops[i];
        if (from === to) continue;
        const dk = `${from}||${to}`;
        if (!walkedDirected.has(dk)) walkedDirected.set(dk, { from, to, toVisit: r.visits[i] });
      }
    }
  }

  const emittedUndirected = new Set();
  const passages = [];
  for (const dk of [...walkedDirected.keys()].sort()) {
    const { from, to, toVisit } = walkedDirected.get(dk);
    const fromId = idByPrintedName.get(from);
    const toId = idByPrintedName.get(to);
    const fwdKey = `${fromId}|${toId}`;
    const revKey = `${toId}|${fromId}`;
    const uk = [from, to].sort().join("||");

    if (PHYSICAL_WAYS[fwdKey]) {
      const spec = PHYSICAL_WAYS[fwdKey];
      if (spec.directed) {
        passages.push({ from, to, directed: true, via: spec.via, mode: spec.mode });
      } else if (!emittedUndirected.has(uk)) {
        emittedUndirected.add(uk);
        passages.push({ from, to, via: spec.via, mode: spec.mode });
      }
    } else if (PHYSICAL_WAYS[revKey] && !PHYSICAL_WAYS[revKey].directed) {
      const spec = PHYSICAL_WAYS[revKey];
      if (!emittedUndirected.has(uk)) {
        emittedUndirected.add(uk);
        passages.push({ from, to, via: spec.via.slice().reverse(), mode: spec.mode });
      }
    } else {
      // Magical / dream / inset / sky-portal / multi-chapter leap -> clean narrative break from sources
      const why = firstSentence(toVisit?.note) || toVisit?.label || to;
      passages.push({ from, to, directed: true, break: why });
    }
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
    [34, 248, 134, 110],
    [34, 624, 174, 130],
    [34, 838, 342, 100],
    [1098, 786, 266, 130],
    [540, 366, 56, 266],
    [1078, 266, 58, 96],
    [1130, 396, 76, 252],
  ];
  const bad = misdrawn({ geography, places, buildings }).filter((m) => /plain rectangle/.test(m));
  if (bad.length) throw new Error(`${SHEET_ID} misdrawn:\n  - ${bad.join("\n  - ")}`);

  const bookFiles = ["book-01.json", "book-02.json"];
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
      routes: books.reduce((n, b) => n + b.routes.length, 0),
    },
  };
}

module.exports = { buildWorlds };

if (require.main === module) {
  const { report, ...size } = buildWorlds(process.argv[2] && path.resolve(process.argv[2]));
  console.log(
    `${SHEET_ID}: ${(size.bytes / 1024).toFixed(1)} of ${(size.limit / 1024).toFixed(0)} KiB, ` +
    `${report.places} places, ${report.structures} structs, ${report.lines} lines, ${report.overlays} overlays, ${report.routes} routes`,
  );
}
