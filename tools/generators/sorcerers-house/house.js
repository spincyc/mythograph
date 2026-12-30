// Canonical standard-3 museum-print architectural cutaway elevation of The Black House (sorcerers-house).
// Renders cleanly in Mythograph's shared Folio (Parchment), Blueprint (Relief), and Ink styles
// with strictly reference-only base architecture (horizon: 960, sOf = 0, tOf = 0, ZERO folk.js
// cartoons, ZERO baked warning story captions), two canonical toggleable geography.overlays[]
// (defaultOn: false), all 4 reading tours with doorway/stair-true directed parallel routing,
// and all 10 character itineraries loaded strictly from sources/sorcerers-house/.
"use strict";

const path = require("node:path");
const K = require("../../kit/shapes");
const { tidy, lean, faults, weigh, writeJSON } = require("../../kit/write");
const { misdrawn } = require("../../kit/sheets/cutaway");
const { sheetBooks, sheetTours, tagSheet, tellNames, resolveCitations, buildSourceIndex } = require("../../kit/source");
const { GROUP_ID, getSourceGroup, getSheetSource, resolveSheetDir, writeStage } = require("./common");
const { drawTitlePlaque, drawGroundAndRiver, drawExpandedWingsShell, drawOriginalHouseAndGarage } = require("./house-walls");
const { drawNineRoomInteriors, drawGrownRoomInteriors, drawCellarAndGarageContents } = require("./house-rooms");
const { drawEasternPortalInsets } = require("./house-beyond");

const SHEET = GROUP_ID;

// Canonical place coordinates & display tiers (strictly matching sources/sorcerers-house/ scope).
// Visited places titled boldly at rest use kind: "illustrated", minZoom: 16 to suppress duplicate pin text;
// secondary stops & rooms gate cleanly above resting phone overview (minZoom: 2.9–3.6) with unobstructed offsets!
const PLACE_LAYOUT = {
  "mm-black-house": { at: [264, 630], offset: [-14, 12], tier: "settlement", major: true, minZoom: 2.9, kind: "landmark" },
  "bh-garage": { at: [123, 586], tier: "settlement", major: true, minZoom: 16, kind: "illustrated" },
  "bh-limousine": { at: [92, 576], offset: [0, -12], tier: "settlement", minZoom: 3.2, kind: "landmark" },
  "bh-det-locked-trunk": { at: [188, 576], offset: [0, -12], tier: "settlement", minZoom: 3.4, kind: "landmark" },
  "bh-mailbox-driveway": { at: [226, 594], offset: [-14, -12], tier: "settlement", minZoom: 3.2, kind: "landmark", name: "Mailbox" },
  "bh-front-porch": { at: [262, 540], offset: [0, -12], tier: "settlement", major: true, minZoom: 2.9, kind: "landmark", name: "Front porch" },
  "bh-det-front-stairs": { at: [316, 550], offset: [0, -10], tier: "detail", minZoom: 3.6, kind: "landmark" },
  "bh-living-room": { at: [404, 608], tier: "settlement", major: true, minZoom: 16, kind: "illustrated" },
  "bh-det-triannulus": { at: [378, 574], offset: [12, 4], tier: "detail", minZoom: 3.6, kind: "landmark", name: "Triannulus" },
  "bh-dining-room": { at: [511, 608], tier: "settlement", major: true, minZoom: 16, kind: "illustrated" },
  "bh-butlers-pantry": { at: [581, 552], offset: [14, -8], tier: "settlement", major: true, minZoom: 4.5, kind: "landmark" },
  "bh-kitchen": { at: [638, 608], tier: "settlement", major: true, minZoom: 16, kind: "illustrated" },
  // Stop 1 of "How the house grows": pin cleanly on side stair landing, label offset right into open Long Hall!
  "bh-side-door-stairs": { at: [697, 610], offset: [24, -2], tier: "settlement", major: true, minZoom: 2.9, kind: "landmark", name: "Side door" },
  "bh-closed-window-room": { at: [358, 466], offset: [0, -10], tier: "settlement", major: true, minZoom: 2.9, kind: "landmark", name: "Closed window" },
  "bh-nicks-room": { at: [444, 466], offset: [0, -10], tier: "settlement", major: true, minZoom: 2.9, kind: "landmark" },
  "bh-helical-stair": { at: [638, 368], tier: "settlement", minZoom: 16, kind: "illustrated" },
  "bh-det-impossible-lab": { at: [506, 154], tier: "detail", minZoom: 16, kind: "landmark" },
  "bh-det-wire-cage": { at: [684, 248], tier: "settlement", minZoom: 16, kind: "illustrated" },
  // Open attic floor landing right beside stairwell (clear of cage & four-poster!)
  "bh-attic": { at: [744, 258], tier: "settlement", major: true, minZoom: 16, kind: "illustrated" },
  "bh-det-attic-coins": { at: [940, 236], offset: [0, -12], tier: "detail", minZoom: 3.4, kind: "landmark" },
  "bh-ieuans-bedroom": { at: [892, 386], tier: "settlement", major: true, minZoom: 16, kind: "illustrated" },
  "bh-det-dwarf-staple": { at: [744, 386], offset: [12, -8], tier: "settlement", minZoom: 2.9, kind: "landmark" },
  "bh-master-bedroom": { at: [866, 610], tier: "settlement", major: true, minZoom: 16, kind: "illustrated" },
  "bh-det-dragon-screen": { at: [990, 578], offset: [0, -14], tier: "settlement", minZoom: 2.9, kind: "landmark" },
  "bh-laundry-room": { at: [137, 842], tier: "settlement", minZoom: 16, kind: "illustrated", name: "Laundry" },
  "bh-subterranean-cavern": { at: [496, 824], tier: "settlement", minZoom: 16, kind: "illustrated" },
  "bh-candlelit-room": { at: [938, 794], tier: "settlement", major: true, minZoom: 16, kind: "illustrated" },
  "bh-det-fox-sword-pillow": { at: [942, 826], offset: [0, -12], tier: "settlement", minZoom: 2.9, kind: "landmark" },
  "bh-back-lawn": { at: [1086, 650], offset: [-10, 8], tier: "settlement", minZoom: 3.2, kind: "landmark" },
  "bh-fairy-ring": { at: [1124, 654], tier: "settlement", minZoom: 16, kind: "illustrated", name: "Mushrooms" },
  "bh-wooded-slope": { at: [1248, 774], tier: "settlement", minZoom: 16, kind: "illustrated", name: "Wood" },
  "bh-river": { at: [1282, 888], tier: "settlement", minZoom: 16, kind: "illustrated" },
  "bh-goldwurms-spire": { at: [1236, 134], tier: "settlement", minZoom: 16, kind: "illustrated" },
  "bh-primeval-forest": { at: [1236, 336], tier: "settlement", minZoom: 16, kind: "illustrated" },
  "bh-manjushri-shrine": { at: [1314, 512], tier: "settlement", minZoom: 16, kind: "illustrated", name: "Shrine" },
  "bh-det-musashi-ridge": { at: [1174, 526], offset: [8, 4], tier: "settlement", minZoom: 2.9, kind: "landmark" },
  "bh-det-crimson-sunrise": { at: [1246, 512], offset: [0, 14], tier: "detail", minZoom: 3.4, kind: "landmark" },
};

// Resting reference-only architectural room, ground & realm titles (ALL >= 15.5u after titleScale;
// ZERO baked story captions, ZERO kind: "warning", ZERO route ownership!)
const REST_TITLES = {
  "bh-garage": { at: [123, 492], size: 17.6, kind: "plain" },
  "bh-living-room": { at: [404, 554], size: 16.8, kind: "plain" },
  "bh-dining-room": { at: [511, 554], size: 16.8, kind: "plain" },
  "bh-kitchen": { at: [638, 554], size: 16.8, kind: "plain" },
  "bh-helical-stair": { at: [536, 304], size: 17.4, kind: "plain" },
  "bh-det-impossible-lab": { at: [506, 98], size: 17.4, kind: "plain" },
  "bh-det-wire-cage": { at: [684, 182], size: 16.8, kind: "plain" },
  "bh-attic": { at: [845, 98], size: 20.5, kind: "tier" },
  "bh-ieuans-bedroom": { at: [892, 330], size: 17.4, kind: "plain" },
  "bh-master-bedroom": { at: [902, 480], size: 18.0, kind: "plain" },
  "bh-laundry-room": { at: [137, 772], size: 17.4, kind: "plain" },
  "bh-subterranean-cavern": { at: [540, 718], size: 20.5, kind: "tier" },
  "bh-candlelit-room": { at: [938, 726], size: 17.6, kind: "plain" },
  // Positioned cleanly in open air above the mushroom ring & woodland grove -> crisp WHITE in Blueprint!
  "bh-fairy-ring": { at: [1124, 632], size: 16.8, kind: "plain" },
  "bh-wooded-slope": { at: [1276, 706], size: 17.6, kind: "plain" },
  "bh-river": { at: [1286, 918], size: 18.4, kind: "sea" },
  "bh-goldwurms-spire": { at: [1235, 62], size: 17.4, kind: "plain" },
  "bh-primeval-forest": { at: [1235, 256], size: 16.8, kind: "plain" },
  "bh-manjushri-shrine": { at: [1235, 456], size: 18.0, kind: "plain" },
};

// Zoomable regions matching sources/sorcerers-house/sheets/sorcerers-house.json
const REGION_BOX = {
  "reg-bh-attic-spire": [406, 26, 978, 266],
  "reg-bh-second-floor": [274, 290, 810, 248],
  "reg-bh-ground-portals": [230, 224, 1154, 424],
  "reg-bh-cellar-garage": [18, 496, 1368, 450],
};

// Reading tour stop -> place_id mapping (grounded in sources/sorcerers-house/)
const TOUR_STOP_PLACE = {
  "grows/enters-house": "bh-side-door-stairs",
  "grows/attic-treetops": "bh-attic",
  "grows/winding-stair": "bh-helical-stair",
  "grows/furnished-rooms": "bh-master-bedroom",
  "grows/cellar-search": "bh-subterranean-cavern",
  "grows/spire-kate": "bh-attic",
  "grows/sentinel-stories": "mm-black-house",
  "opens/attic-treetops": "bh-attic",
  "opens/attic-spire": "bh-goldwurms-spire",
  "opens/forest-portal": "bh-master-bedroom",
  "opens/winker-name": "bh-primeval-forest",
  "opens/dragon-screen": "bh-det-dragon-screen",
  "opens/musashi": "bh-det-musashi-ridge",
  "opens/manjushri-spire": "bh-manjushri-shrine",
  "opens/spire-kate": "bh-attic",
  "tenants/candle-boy": "bh-closed-window-room",
  "tenants/attic-fox": "bh-det-wire-cage",
  "tenants/night-visitor": "bh-living-room",
  "tenants/garage-limousine": "bh-garage",
  "tenants/chained-dwarf": "bh-det-dwarf-staple",
  "tenants/evict-nick": "bh-nicks-room",
  "tenants/cellar-nicholas": "bh-det-locked-trunk",
  "cellar/cellar-search": "bh-subterranean-cavern",
  "cellar/quorn-out": "bh-candlelit-room",
  "cellar/fox-sword": "bh-det-fox-sword-pillow",
  "cellar/cellar-nicholas": "bh-det-locked-trunk",
};

const TOUR_TINT = {
  "house-grows": "#9e7226",
  "house-openings": "#2a705a",
  "house-tenants": "#9c3543",
  "house-cellar": "#38608f",
};

const CHAR_TINT = {
  bax_dunn: "#a83226",
  winkle_winker: "#b8681e",
  emlyn_black: "#2b7556",
  ieuan_black: "#6e428c",
  nick: "#46688a",
  doris_griffin: "#2a7b74",
  orizia_pogach: "#9c4068",
  quorn: "#6f5838",
  george_dunn: "#3d568c",
  kate_finn: "#5e7a2c",
};

// Explicit directed architectural corridors for "How the house grows" (zero wall/fireplace/sky/roof/text crossings,
// separated into clean parallel stair-shaft & hallway lanes so paired strands NEVER tangle!).
const DIRECTED_LEGS = {
  // Leg 1: Side door -> Kitchen -> Butler's Pantry doorway -> Winding stair LEFT lane (x=574) -> Attic floor landing
  "Side door>Attic": {
    via: [[676, 610], [600, 610], [574, 610], [574, 526], [574, 434], [604, 390], [648, 346], [668, 302], [670, 260]],
    mode: "land",
  },
  // Leg 2: Attic floor landing -> Winding stair spiral center
  "Attic>Winding stair": {
    via: [[676, 260], [674, 306], [656, 346]],
    mode: "land",
  },
  // Leg 3: Winding stair CENTER lane (x=580) -> ground doorway corridor (y=618) -> Long Hall -> Master Bedroom west doorway
  "Winding stair>Master Bedroom": {
    via: [[612, 396], [580, 436], [580, 526], [580, 618], [676, 618], [716, 618], [790, 618], [834, 618]],
    mode: "land",
  },
  // Leg 4: Master Bedroom west doorway -> Long Hall -> Side-door Cellar stair shaft (x=696) -> open Cellar floor (clear of "CELLAR"!)
  "Master Bedroom>Cellar": {
    via: [[834, 626], [790, 626], [716, 626], [696, 626], [696, 686], [696, 766], [636, 824]],
    mode: "land",
  },
  // Leg 5: Cellar floor -> parallel Cellar stair shaft (x=684) -> ground corridor (y=602) -> Winding stair RIGHT lane (x=586) -> Attic
  "Cellar>Attic": {
    via: [[624, 814], [684, 762], [684, 684], [684, 602], [586, 602], [586, 526], [586, 438], [616, 398], [660, 354], [682, 306], [684, 262]],
    mode: "land",
  },
  // Leg 6: Attic -> outer Winding stair lane (x=592) -> 2nd-floor doorways (y=514) -> Front stairs -> Front porch -> exterior house threshold!
  "Attic>The Black House": {
    via: [[690, 264], [688, 310], [666, 358], [622, 402], [592, 444], [592, 514], [520, 514], [438, 514], [344, 514], [332, 536], [298, 622], [284, 622]],
    mode: "land",
  },
};

// Architectural corridor & stair router for all other tours & character itineraries
const ZONE = {
  attic: new Set(["Attic", "Winkle’s cage", "Laboratory"]),
  second: new Set(["Closed window", "Tramps’ rooms", "Ieuan’s Bedroom", "Quorn’s staple"]),
  ground: new Set(["Front porch", "Living Room", "Dining Room", "Butler’s Pantry", "Kitchen", "Side door", "Master Bedroom", "Silk screen"]),
  cellar: new Set(["Laundry", "Cellar", "Candlelit room", "Gift of the Fox Sword"]),
  westExt: new Set(["Three-car garage", "The limousine", "Trunk of the limousine", "Mailbox", "The Black House"]),
  eastExt: new Set(["Back lawn", "Mushrooms", "Wood", "The River"]),
  portal: new Set(["Goldwurm’s Spire", "Forest beyond the window", "Shrine", "Musashi’s ridge"]),
};

const zoneOf = (name) => Object.keys(ZONE).find((z) => ZONE[z].has(name)) || "ground";

function routeVia(from, to, a, b) {
  const za = zoneOf(from), zb = zoneOf(to);
  const mx = Math.round((a[0] + b[0]) / 2);
  const my = Math.round((a[1] + b[1]) / 2);

  // Explicit portal thresholds
  if ((from === "Attic" && to === "Goldwurm’s Spire") || (to === "Attic" && from === "Goldwurm’s Spire")) {
    const pts = [[960, 210], [1052, 184], [1118, 146]];
    return from === "Attic" ? pts : pts.slice().reverse();
  }
  if ((from === "Master Bedroom" && to === "Forest beyond the window") || (to === "Master Bedroom" && from === "Forest beyond the window")) {
    const pts = [[1036, 540], [1078, 430], [1116, 344]];
    return from === "Master Bedroom" ? pts : pts.slice().reverse();
  }
  if ((from === "Silk screen" && to === "Musashi’s ridge") || (to === "Silk screen" && from === "Musashi’s ridge")) {
    const pts = [[1056, 578], [1114, 544]];
    return from === "Silk screen" ? pts : pts.slice().reverse();
  }
  if ((from === "Musashi’s ridge" && to === "Shrine") || (to === "Musashi’s ridge" && from === "Shrine")) {
    return [[1240, 520]];
  }
  if ((from === "Forest beyond the window" && to === "Silk screen") || (to === "Forest beyond the window" && from === "Silk screen")) {
    const pts = [[1116, 366], [1082, 466], [1048, 566]];
    return from === "Forest beyond the window" ? pts : pts.slice().reverse();
  }
  if ((from === "Goldwurm’s Spire" && to === "Master Bedroom") || (to === "Goldwurm’s Spire" && from === "Master Bedroom")) {
    const pts = [[1118, 162], [1056, 200], [924, 250], [678, 276], [648, 366], [581, 616], [790, 616]];
    return from === "Goldwurm’s Spire" ? pts : pts.slice().reverse();
  }
  if ((from === "Shrine" && to === "Attic") || (to === "Shrine" && from === "Attic")) {
    const pts = [[1120, 544], [1054, 578], [790, 616], [581, 616], [626, 384], [678, 276], [718, 260]];
    return from === "Shrine" ? pts : pts.slice().reverse();
  }

  // Cellar <-> Candlelit room via uneven east steps
  if ((from === "Cellar" && to === "Candlelit room") || (to === "Cellar" && from === "Candlelit room")) {
    const pts = [[664, 836], [766, 856], [834, 818]];
    return from === "Cellar" ? pts : pts.slice().reverse();
  }
  if ((from === "Candlelit room" && to === "Gift of the Fox Sword") || (to === "Candlelit room" && from === "Gift of the Fox Sword")) {
    return [[940, 810]];
  }
  if ((from === "Laundry" && to === "Cellar") || (to === "Laundry" && from === "Cellar")) {
    const pts = [[224, 862], [326, 842]];
    return from === "Laundry" ? pts : pts.slice().reverse();
  }

  // Winding stair hub
  if (from === "Winding stair" || to === "Winding stair") {
    const other = from === "Winding stair" ? to : from;
    const zo = zoneOf(other);
    const pts = zo === "attic"
      ? [[674, 316], [684, 266]]
      : zo === "second"
        ? [[670, 382]]
        : [[582, 464], [581, 614]];
    return from === "Winding stair" ? pts : pts.slice().reverse();
  }

  // Attic <-> lower zones via Winding Stair or Closet Ladder
  if (za === "attic" || zb === "attic") {
    const rev = zb === "attic";
    const other = rev ? from : to;
    const zo = zoneOf(other);
    let pts;
    if (zo === "attic") return [[mx, Math.min(a[1], b[1]) - 10]];
    if (zo === "second" && (other === "Closed window" || other === "Tramps’ rooms")) {
      pts = [[676, 276], [626, 396], [584, 514], [480, 514]];
    } else if (zo === "cellar") {
      pts = [[676, 276], [634, 376], [581, 614], [690, 614], [690, 764], [630, 820]];
    } else if (zo === "eastExt") {
      pts = [[676, 276], [634, 376], [581, 616], [790, 616], [1056, 636]];
    } else if (zo === "westExt") {
      pts = [[676, 276], [626, 396], [581, 616], [296, 616], [244, 622]];
    } else {
      pts = [[676, 276], [634, 376], [581, 614]];
    }
    return rev ? pts.slice().reverse() : pts;
  }

  // Cellar <-> upper/exterior zones via east cellar stair shaft
  if (za === "cellar" || zb === "cellar") {
    const rev = zb === "cellar";
    const other = rev ? from : to;
    const zo = zoneOf(other);
    if (zo === "cellar") return [[mx, Math.max(a[1], b[1]) - 12]];
    const pts = zo === "westExt"
      ? [[688, 764], [688, 618], [296, 618], [234, 622]]
      : zo === "second"
        ? [[688, 764], [688, 614], [581, 614], [612, 434]]
        : [[688, 764], [688, 618]];
    return rev ? pts.slice().reverse() : pts;
  }

  // Second floor <-> Ground / Exterior via Front Stairs or Winding Stair
  if (za === "second" || zb === "second") {
    const rev = zb === "second";
    const other = rev ? from : to;
    const zo = zoneOf(other);
    if (zo === "second") return [[mx, 504]];
    const useWind = from === "Ieuan’s Bedroom" || to === "Ieuan’s Bedroom" || from === "Quorn’s staple" || to === "Quorn’s staple";
    const pts = useWind
      ? [[662, 390], [612, 434], [581, 614]]
      : [[336, 516], [302, 614]];
    return rev ? pts.slice().reverse() : pts;
  }

  // Same-floor ground corridor or exterior path
  if (za === "eastExt" && zb === "eastExt") return [[mx, Math.round(my - 10)]];
  if ((za === "ground" && zb === "eastExt") || (za === "eastExt" && zb === "ground")) {
    const pts = [[696, 618], [1052, 638]];
    return za === "ground" ? pts : pts.slice().reverse();
  }
  if ((za === "ground" && zb === "westExt") || (za === "westExt" && zb === "ground")) {
    const pts = [[294, 618], [242, 622]];
    return za === "ground" ? pts : pts.slice().reverse();
  }
  if (za === "westExt" && zb === "westExt") return [[mx, Math.min(a[1], b[1]) - 8]];
  return [[mx, 614]];
}

function inferMode(from, to) {
  if (ZONE.portal.has(from) !== ZONE.portal.has(to)) return "portal";
  return "land";
}

function buildHouse(out) {
  const group = getSourceGroup();
  const { sheet } = getSheetSource(SHEET);
  const dir = resolveSheetDir(SHEET, out);

  const nameOf = (pid) => PLACE_LAYOUT[pid]?.name || group.byId.places.get(pid)?.name;
  const placeAt = new Map();
  const settlements = {};
  const details = {};
  const shown = new Map();

  for (const pid of sheet.scope.place_ids) {
    if (pid === "bh-ground-floor" || pid === "bh-second-floor") continue;
    const lay = PLACE_LAYOUT[pid];
    if (!lay) throw new Error(`${SHEET}: missing PLACE_LAYOUT for ${pid}`);
    const name = nameOf(pid);
    shown.set(name, pid);
    placeAt.set(name, lay.at);
    if (lay.tier === "detail") {
      details[name] = { at: lay.at, offset: lay.offset || [8, 4], kind: lay.kind || "landmark", minZoom: lay.minZoom ?? 3.4 };
    } else {
      settlements[name] = {
        at: lay.at,
        offset: lay.offset || [10, 4],
        ...(lay.major ? { major: true } : {}),
        kind: lay.kind || "landmark",
        minZoom: lay.minZoom ?? 2.9,
      };
    }
  }

  // Strictly reference-only titles (ZERO story captions, ZERO kind: "warning", ALL >= 15.5u)
  const titles = {};
  for (const [pid, cfg] of Object.entries(REST_TITLES)) {
    titles[nameOf(pid)] = { ...cfg };
  }
  // Museum title plaque text (top-left, centered at x = 214, y = 44..154)
  titles[sheet.name] = { at: [214, 82], size: 25.5, kind: "tier" };
  titles[sheet.title] = { at: [214, 118], size: 17.0, kind: "plain" };
  titles[sheet.author] = { at: [214, 139], size: 16.6, kind: "plain" };

  const regions = {};
  for (const rid of sheet.scope.region_ids) {
    const reg = group.byId.regions.get(rid);
    regions[reg.name] = REGION_BOX[rid];
  }

  const places = { settlements, estimates: {}, details, titles, regions };

  // Build book-01.json: 4 canonical reading tours FIRST, followed by all 10 character itineraries
  const src = buildSourceIndex(group, [], { autoAdd: true });
  const [bookSpec] = sheetBooks(group, SHEET);
  const routes = [];

  for (const t of sheetTours(group, SHEET)) {
    const visits = t.stops.map((s) => {
      const pid = TOUR_STOP_PLACE[s.id];
      const rec = group.byId.events.get(s.event_id) || group.byId.items.get(s.item_id) || group.byId.entities.get(s.entity_id) || {};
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
      name: t.name,
      ...(t.major ? { major: true } : {}),
      tint: TOUR_TINT[t.id] || "#9e7226",
      note: t.note,
      refs: [...new Set(visits.flatMap((v) => v.refs))].sort((a, b) => a - b),
      stops: visits.map((v) => v.place),
      visits,
    });
  }

  const settlementIds = new Set(Object.keys(PLACE_LAYOUT).filter((pid) => PLACE_LAYOUT[pid].tier !== "detail"));
  for (const r of bookSpec.routes) {
    const visits = (r.visits || [])
      .filter((v) => settlementIds.has(v.place_id))
      .map((v) => ({
        id: v.id.replace(/_/g, "-"),
        place: nameOf(v.place_id),
        label: v.label,
        locator: v.locator,
        note: v.note,
        refs: src.refs(v.refs || []),
        ...(v.links ? { links: v.links } : {}),
      }))
      .filter((v, i, arr) => i === 0 || arr[i - 1].place !== v.place);
    if (visits.length < 2) continue;
    const leadEnt = group.byId.entities.get(r.traveler_ids?.[0]);
    routes.push({
      name: r.name,
      ...(r.major ? { major: true } : {}),
      tint: CHAR_TINT[r.key] || "#5a6874",
      ...(r.time ? { time: r.time } : {}),
      note: r.note || leadEnt?.role_summary || sheet.note,
      refs: [...new Set([...src.refs(r.refs || []), ...visits.flatMap((v) => v.refs)])].sort((a, b) => a - b),
      stops: visits.map((v) => v.place),
      visits,
    });
  }

  const book = {
    title: bookSpec.title,
    unit: bookSpec.unit,
    series: bookSpec.series,
    limits: bookSpec.limits,
    sources: src.list,
    routes,
  };

  // Build architecturally routed passages: directed parallel lanes for explicit tour legs,
  // plus doorway/stair-true undirected passages for every other walked leg.
  const passages = [];
  const emittedDirected = new Set();
  const walkedUndirected = new Map();

  for (const r of routes) {
    for (let i = 1; i < r.stops.length; i++) {
      const a = r.stops[i - 1], b = r.stops[i];
      if (a === b) continue;
      const dk = `${a}>${b}`, rev = `${b}>${a}`;
      if (DIRECTED_LEGS[dk] || DIRECTED_LEGS[rev]) {
        if (!emittedDirected.has(dk)) {
          emittedDirected.add(dk);
          const spec = DIRECTED_LEGS[dk];
          passages.push({
            from: a,
            to: b,
            directed: true,
            via: spec ? spec.via : routeVia(a, b, placeAt.get(a), placeAt.get(b)),
            mode: spec ? spec.mode : inferMode(a, b),
          });
        }
        continue;
      }
      const uk = [a, b].sort().join("||");
      if (!walkedUndirected.has(uk)) walkedUndirected.set(uk, [a, b]);
    }
  }
  for (const [, [from, to]] of [...walkedUndirected.entries()].sort((x, y) => x[0].localeCompare(y[0]))) {
    passages.push({
      from,
      to,
      via: routeVia(from, to, placeAt.get(from), placeAt.get(to)),
      mode: inferMode(from, to),
    });
  }

  // Assemble strictly reference-only architectural cutaway scene (sOf = 0, tOf = 0)
  const rawScene = K.group(
    drawGroundAndRiver(),
    drawExpandedWingsShell(),
    drawOriginalHouseAndGarage(),
    drawNineRoomInteriors(),
    drawGrownRoomInteriors(),
    drawCellarAndGarageContents(),
    drawEasternPortalInsets(),
    drawTitlePlaque(),
  );
  const scene = tidy(lean(rawScene, { off: 0.2, under: 40 }));

  if (scene.structures.some((s) => s.of) || scene.lines.some((l) => l.of)) {
    throw new Error(`${SHEET}: reference cutaway must keep sOf = 0`);
  }
  if (Object.values(titles).some((t) => t.of)) {
    throw new Error(`${SHEET}: reference cutaway must keep tOf = 0`);
  }

  // Two canonical toggleable overlays (defaultOn: false), 100% text-grounded in sources/sorcerers-house/
  const portalLayer = group.byId.theaters.get("black-house").elevation_layers.find((l) => l.id === "east-portal-realms");
  const growsTour = sheet.tours.find((t) => t.id === "house-grows");
  const overlays = [
    {
      id: "portal-thresholds",
      label: portalLayer.name,
      note: portalLayer.description,
      defaultOn: false,
      kind: "route",
      color: "#2a705a",
      lines: [
        { points: [[1042, 184], [1082, 152], [1110, 128]], width: 2.3, smooth: true },
        { points: [[1052, 502], [1078, 412], [1110, 332]], width: 2.3, smooth: true },
        { points: [[990, 578], [1062, 578], [1110, 540]], width: 2.3, smooth: true },
      ],
      markers: [
        { at: [1042, 184], r: 5.0, kind: "portal" },
        { at: [1052, 502], r: 5.0, kind: "portal" },
        { at: [990, 578], r: 5.0, kind: "portal" },
      ],
    },
    {
      id: "house-growth-passages",
      label: growsTour.name,
      note: growsTour.note,
      defaultOn: false,
      kind: "zone",
      color: "#a66b22",
      polygons: [
        {
          points: [[612, 138], [845, 34], [1078, 138], [1078, 638], [716, 638], [716, 286], [612, 286]],
          opacity: 0.12,
          hatch: "diag",
        },
        {
          points: [[234, 672], [798, 672], [1062, 688], [1062, 870], [812, 870], [796, 918], [234, 918]],
          opacity: 0.12,
          hatch: "diag",
        },
      ],
      lines: [
        { points: [[581, 610], [581, 492], [608, 404], [656, 356], [676, 274]], width: 2.2, smooth: true },
        { points: [[520, 522], [520, 428], [626, 276]], width: 1.9, dash: [5, 3] },
        { points: [[689, 636], [689, 764], [740, 846], [834, 796], [938, 796]], width: 2.0, smooth: true },
        { points: [[1036, 790], [1036, 654], [689, 654], [689, 616]], width: 1.8, dash: [5, 3] },
      ],
      markers: [
        { at: [581, 610], r: 4.5, kind: "junction" },
        { at: [676, 274], r: 4.5, kind: "junction" },
        { at: [744, 386], r: 4.2, kind: "junction" },
        { at: [834, 796], r: 4.5, kind: "junction" },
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
    sources: resolveCitations(group, sheet.sources),
  };

  tagSheet(group, SHEET, { geography, places, books: [book] });
  for (const [name, pid] of shown) {
    if (name !== group.byId.places.get(pid).name) (places.ids ||= {})[name] ??= pid;
  }
  tellNames(group, SHEET, places, [book]);

  const wrong = faults({
    id: SHEET,
    name: sheet.name,
    note: geography.note,
    sources: geography.sources,
    geography,
    places,
    passages,
    books: [book],
  });
  if (wrong.length) throw new Error(`${SHEET}: faults() failed:\n  - ${wrong.join("\n  - ")}`);

  const buildings = [
    [24, 500, 198, 170],
    [234, 340, 490, 336],
    [406, 30, 676, 616],
    [60, 668, 1008, 260],
    [1092, 34, 286, 588],
    [30, 38, 370, 122],
  ];
  const bad = misdrawn({ geography, places, buildings });
  if (bad.length) throw new Error(`${SHEET}: misdrawn() failed:\n  - ${bad.join("\n  - ")}`);

  const mapDoc = {
    version: 1,
    standard: 3,
    tier: sheet.tier || "atlas",
    id: SHEET,
    name: sheet.name,
    title: sheet.title,
    author: sheet.author,
    category: sheet.category,
    ...(sheet.kind ? { kind: sheet.kind } : {}),
    layout: "dense",
    preview: [14, 14, 1372, 932],
    companion: sheet.companion,
    geography: "geography.json",
    places: "places.json",
    passages: "passages.json",
    books: ["book-01.json"],
  };

  writeJSON(path.join(dir, "map.json"), mapDoc);
  writeJSON(path.join(dir, "geography.json"), geography);
  writeJSON(path.join(dir, "places.json"), places);
  writeJSON(path.join(dir, "passages.json"), passages);
  writeJSON(path.join(dir, "book-01.json"), book);
  writeStage(dir, "live");

  const stats = weigh(path.join(dir, "map.json"));
  return { ...stats, report: { places: shown.size, routes: routes.length, overlays: overlays.length } };
}

module.exports = { buildHouse };

if (require.main === module) {
  const { report, ...size } = buildHouse(process.argv[2]);
  console.log(`${SHEET}: ${(size.bytes / 1024).toFixed(1)} of ${(size.limit / 1024).toFixed(0)} KiB, ${report.places} places, ${report.routes} routes, ${report.overlays} overlays`);
}
