// Canonical standard-3 museum-print longitudinal cutaway elevation of Tzadkiel's Starship (solar-tzadkiel-ship).
// Renders cleanly in Mythograph's shared Folio (Parchment), Blueprint (Relief), and Ink styles
// with strictly reference-only base architecture (horizon: 960, sOf = 0, tOf = 0, zero cast.js
// character figures, zero baked story captions), two canonical toggleable geography.overlays[]
// (defaultOn: false), and all 10 unbroken solo routes plus 3 canonical reading tours.
// Loads 100% of literary places, regions, itineraries, visits, reading tours, and citations
// strictly from sources/solar-cycle/ via common.js.
"use strict";

const path = require("node:path");
const zlib = require("node:zlib");
const K = require("../../kit/shapes");
const { tidy, lean, faults, weigh } = require("../../kit/write");
const { misdrawn } = require("../../kit/sheets/cutaway");
const { sheetWords, tagSheet, tellNames } = require("../../kit/source");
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
  sheetBooks,
  sheetTours,
  shortLabel,
  shortNote,
} = require("./common");
const {
  drawCelestialField,
  drawDiademPortal,
  drawMastsAndLightSails,
  drawStarshipHullBase,
  drawStarshipHullArmor,
  drawAftCorridorsAndTender,
} = require("./tzadkiel-ship-shell");
const { drawInteriorDecks } = require("./tzadkiel-ship-decks");

const SHEET_ID = "solar-tzadkiel-ship";

// ── Spatial Coordinates for All 27 Scoped Places ─────────────────────────────
// Stop anchors sit strictly at architectural corridor & mainmast/hatch positions so
// every selected route travels cleanly through open hatches, stairwells & doorways.
const PLACE_LAYOUT = {
  // Primary ship & exterior anchors (Weather Deck Stop 1 pinned at Mainmast beside open Airshaft hatch!)
  "tzadkiels-starship": { at: [1038, 294], offset: [0, -14], minZoom: 16, kind: "illustrated" },
  "tzadkiels-ship-deck": { at: [768, 418], offset: [12, -14], minZoom: 16, kind: "illustrated" },
  "first-sun-birth": { at: [1242, 76], offset: [-16, 18], minZoom: 16, kind: "illustrated" },

  // Tier 1: Upper Angelic & Officer Chambers (corridor doorway centerline y = 544)
  "tzadkiels-quarters": { at: [384, 544], offset: [0, -16], minZoom: 16, kind: "illustrated" },
  "chamber-of-tears": { at: [577, 544], offset: [0, -16], minZoom: 16, kind: "illustrated" },
  "hierodules-stateroom": { at: [834, 544], offset: [0, -16], minZoom: 16, kind: "illustrated" },
  "severians-new-stateroom": { at: [979, 544], offset: [0, -14], minZoom: 16, kind: "illustrated" },
  "severians-old-stateroom": { at: [1090, 544], offset: [0, -14], minZoom: 16, kind: "illustrated" },
  "gangway-outside-old-stateroom": { at: [1168, 544], offset: [-14, 14], minZoom: 4.5, kind: "pass" },

  // Vertical Spine & Tier 2: Crew's Quarters, Narrow Room & Workshop (corridor centerline y = 688)
  "tzadkiels-ship-infirmary": { at: [332, 688], offset: [0, -14], minZoom: 16, kind: "illustrated" },
  "tzadkiels-ship-galley": { at: [429, 688], offset: [0, -14], minZoom: 16, kind: "illustrated" },
  "tzadkiels-ship-crews-quarters": { at: [572, 688], offset: [0, -14], minZoom: 16, kind: "illustrated" },
  "gunnies-cabin": { at: [512, 648], offset: [6, -12], minZoom: 4.5, kind: "landmark" },
  "severians-crew-cabin": { at: [572, 668], offset: [0, 14], minZoom: 4.5, kind: "landmark" },
  "idass-cabin": { at: [632, 648], offset: [6, -12], minZoom: 4.5, kind: "landmark" },
  "common-airshaft": { at: [707, 688], offset: [12, 12], minZoom: 16, kind: "illustrated" },
  "narrow-room-starship": { at: [842, 688], offset: [0, -14], minZoom: 16, kind: "illustrated" },
  "workshop-chamber-starship": { at: [1022, 688], offset: [0, -14], minZoom: 16, kind: "illustrated" },

  // Tier 3: Deep Holds, Vivarium, Gunnie's Cranny & Cargo Bay (corridor centerline y = 842)
  "vivarium-and-cargo-holds": { at: [707, 842], offset: [0, 14], minZoom: 4.5, kind: "landmark" },
  "tzadkiels-ship-vivarium": { at: [436, 842], offset: [-12, -14], minZoom: 16, kind: "illustrated" },
  "shaggy-animals-habitat": { at: [522, 838], offset: [0, 14], minZoom: 4.5, kind: "landmark" },
  "gunnies-hiding-cranny": { at: [618, 842], offset: [0, 14], minZoom: 16, kind: "illustrated" },
  "odds-and-ends-cargo-bay": { at: [872, 842], offset: [0, 14], minZoom: 16, kind: "illustrated" },
  "area-with-jibers-stores": { at: [1046, 842], offset: [0, 14], minZoom: 16, kind: "illustrated" },

  // Aft Space: Corridors of Time & Urth-Bound Tender
  "corridors-of-time": { at: [140, 446], offset: [0, -16], minZoom: 16, kind: "illustrated" },
  "tzadkiels-ship-tender": { at: [152, 748], offset: [14, -14], minZoom: 16, kind: "illustrated" },
  "tender-cabin": { at: [152, 772], offset: [12, 14], minZoom: 4.5, kind: "landmark" },
};

// ── Reference-Only Engraved Resting Titles (ALL >= 16.2u so >= 14.5u after titleScale in Folio/Blueprint/Ink!) ──
// Strictly reference-only: zero baked story captions, zero `of`-owned event callouts.
const REST_TITLES = [
  { pid: "first-sun-birth", label: "First Sun Above the Topmost Sail", at: [1242, 152], size: 17.2, kind: "tier", wrap: 18 },
  { pid: "diadem-of-briah", label: "Diadem of Briah", at: [904, 52], size: 16.6, kind: "plain" },
  { pid: "tzadkiels-ship-deck", label: "Outer Weather Deck", at: [624, 396], size: 17.6, kind: "tier" },
  { pid: "tzadkiels-quarters", label: "Tzadkiel’s Quarters", at: [384, 456], size: 17.2, kind: "plain" },
  { pid: "chamber-of-tears", label: "Chamber of Tears", at: [577, 458], size: 16.8, kind: "plain" },
  { pid: "hierodules-stateroom", label: "The Hierodules’ Stateroom", at: [834, 462], size: 16.4, kind: "plain", wrap: 18 },
  { pid: "severians-new-stateroom", label: "New Stateroom", at: [979, 462], size: 16.2, kind: "plain", wrap: 10 },
  { pid: "severians-old-stateroom", label: "First Stateroom", at: [1090, 462], size: 16.2, kind: "plain", wrap: 10 },
  { pid: "tzadkiels-ship-infirmary", label: "Starship Infirmary", at: [327, 616], size: 16.2, kind: "plain", wrap: 10 },
  { pid: "tzadkiels-ship-galley", label: "Starship Galley", at: [429, 616], size: 16.2, kind: "plain", wrap: 10 },
  { pid: "tzadkiels-ship-crews-quarters", label: "Crew’s Quarters", at: [572, 610], size: 17.4, kind: "plain" },
  { pid: "common-airshaft", label: "Common Airshaft", at: [704, 608], size: 16.4, kind: "plain", wrap: 10 },
  { pid: "narrow-room-starship", label: "Narrow Room", at: [842, 610], size: 17.0, kind: "plain" },
  { pid: "workshop-chamber-starship", label: "Forward Workshop", at: [1022, 610], size: 16.8, kind: "plain" },
  { pid: "tzadkiels-ship-vivarium", label: "Starship Vivarium", at: [444, 756], size: 17.4, kind: "plain" },
  { pid: "gunnies-hiding-cranny", label: "Gunnie’s Cranny", at: [618, 756], size: 16.2, kind: "plain", wrap: 10 },
  { pid: "odds-and-ends-cargo-bay", label: "Odds-and-Ends Cargo Bay", at: [872, 758], size: 16.8, kind: "plain" },
  { pid: "area-with-jibers-stores", label: "Jibers’ Stores Camp", at: [1054, 760], size: 16.4, kind: "plain", wrap: 14 },
  { pid: "corridors-of-time", label: "The Corridors of Time", at: [140, 348], size: 18.0, kind: "tier", wrap: 16 },
  { pid: "tzadkiels-ship-tender", label: "Urth-Bound Tender", at: [152, 628], size: 17.8, kind: "tier" },
];

// ── Fine-Grained Room Mapping for Macro-Level & Interior Starship Visits ────
const VISIT_ROOM_OVERRIDE = {
  "ns5-sev/starship-mast": "tzadkiels-ship-deck",
  "ns5-sev/starship-hierodules": "hierodules-stateroom",
  "ns5-sev/starship-mutiny": "narrow-room-starship",
  "ns5-sev/starship-return": "tzadkiels-quarters",
  "ns5-gunnie/starship-crevice": "gunnies-hiding-cranny",
  "ns5-gunnie/starship-parting": "chamber-of-tears",
  "ns5-burg/starship": "tzadkiels-ship-tender",
  "ns5-tzadkiel/starship-zak": "shaggy-animals-habitat",
  "ns5-tzadkiel/captain-hall": "tzadkiels-quarters",
  "zak/ch11-tzadkiels-starship": "gunnies-hiding-cranny",
  "zak/ch11-tzadkiels-starship-2": "workshop-chamber-starship",
  "zak/ch11-tzadkiels-starship-3": "workshop-chamber-starship",
  "zak/ch13-tzadkiels-starship": "common-airshaft",
  "zak/ch13-tzadkiels-starship-2": "vivarium-and-cargo-holds",
  "zak/ch16-tzadkiels-starship": "tzadkiels-ship-deck",
  "zak/ch16-tzadkiels-starship-2": "tzadkiels-ship-deck",
  "purn/ch02-tzadkiels-starship": "gangway-outside-old-stateroom",
  "purn/ch11-tzadkiels-starship": "workshop-chamber-starship",
  "purn/ch11-tzadkiels-starship-2": "narrow-room-starship",
  "purn/ch16-tzadkiels-starship": "tzadkiels-ship-deck",
  "purn/ch16-tzadkiels-starship-2": "tzadkiels-ship-deck",
  "sidero/ch02-tzadkiels-starship": "gangway-outside-old-stateroom",
  "sidero/ch08-tzadkiels-starship": "vivarium-and-cargo-holds",
  "sidero/ch13-tzadkiels-starship": "common-airshaft",
  "sidero/ch13-tzadkiels-starship-2": "vivarium-and-cargo-holds",
  "idas/ch02-tzadkiels-starship": "gangway-outside-old-stateroom",
  "idas/ch07-tzadkiels-starship": "vivarium-and-cargo-holds",
  "barbatus/ch05-tzadkiels-starship": "gangway-outside-old-stateroom",
  "barbatus/ch26-tzadkiels-starship": "gangway-outside-old-stateroom",
  "famulimus/ch05-tzadkiels-starship": "gangway-outside-old-stateroom",
  "famulimus/ch26-tzadkiels-starship": "gangway-outside-old-stateroom",
};

// ── Canonical Reading Tour Stop -> Starship Room Mapping ────────────────────
const TOUR_STOP_PLACE = {
  "tz-out/bowsprit": "tzadkiels-ship-deck",
  "tz-out/vivarium": "odds-and-ends-cargo-bay",
  "tz-out/hierodules": "hierodules-stateroom",
  "tz-out/idas": "severians-crew-cabin",
  "tz-out/gunnie": "gunnies-hiding-cranny",
  "tz-out/ambush": "workshop-chamber-starship",
  "tz-out/raid": "narrow-room-starship",
  "tz-sail/breach": "workshop-chamber-starship",
  "tz-sail/voidfight": "tzadkiels-starship",
  "tz-sail/briah": "first-sun-birth",
  "tz-ret/deck": "tzadkiels-ship-deck",
  "tz-ret/tzadkiel": "tzadkiels-quarters",
  "tz-ret/tears": "chamber-of-tears",
  "tz-ret/tender": "tzadkiels-ship-tender",
};

// ── Coordinated Archival Route & Tour Colors ────────────────────────────────
const ROUTE_TINT = {
  "Severian": "#b52b26",
  "Gunnie": "#b8741e",
  "Burgundofara": "#2c7894",
  "Zak": "#2f7d4c",
  "Tzadkiel": "#a87e1c",
  "Barbatus": "#267d74",
  "Famulimus": "#744c98",
  "Purn": "#b46224",
  "Sidero": "#386494",
  "Idas": "#a83d62",
};

const TOUR_TINT = {
  "tz-outbound-decks": "#b87820",
  "tz-sails-and-briah": "#744a9e",
  "tz-return-tender": "#267b86",
};

// Source-backed editorial prose keys (from solar-tzadkiel-ship.json wording.captions)
const VISIT_NOTE_KEY = {
  "zak/ch02-odds-and-ends-cargo-bay": "vnote-zak-ch02",
  "zak/ch04-tzadkiels-ship-vivarium": "vnote-zak-ch04",
  "zak/ch07-shaggy-animals-habitat": "vnote-zak-ch07",
  "zak/ch13-area-with-jibers-stores": "vnote-zak-ch13-stores",
  "zak/ch13-tzadkiels-starship-2": "vnote-zak-ch13-march",
  "zak/ch16-tzadkiels-starship": "vnote-zak-ch16",
  "barbatus/ch05-hierodules-stateroom": "vnote-barb-ch05",
  "barbatus/ch26-chamber-of-tears": "vnote-barb-ch26",
  "famulimus/ch05-hierodules-stateroom": "vnote-fam-ch05",
  "famulimus/ch26-chamber-of-tears": "vnote-fam-ch26",
  "purn/ch02-odds-and-ends-cargo-bay": "vnote-purn-ch02",
  "purn/ch04-tzadkiels-ship-vivarium": "vnote-purn-ch04",
  "purn/ch11-tzadkiels-starship": "vnote-purn-ch11",
  "purn/ch16-tzadkiels-starship": "vnote-purn-ch16",
  "sidero/ch02-odds-and-ends-cargo-bay": "vnote-sid-ch02",
  "sidero/ch08-tzadkiels-starship": "vnote-sid-ch08",
  "sidero/ch13-narrow-room-starship": "vnote-sid-ch13-narrow",
  "sidero/ch13-area-with-jibers-stores": "vnote-sid-ch13-stores",
  "sidero/ch13-tzadkiels-starship-2": "vnote-sid-ch13-march",
  "idas/ch02-odds-and-ends-cargo-bay": "vnote-idas-ch02",
  "idas/ch04-tzadkiels-ship-vivarium": "vnote-idas-ch04",
  "idas/ch07-severians-crew-cabin-2": "vnote-idas-ch07",
};

const SKIP_TRANSIT_VISITS = new Set([
  "zak/ch09-gunnies-hiding-cranny",
  "zak/ch11-tzadkiels-starship",
  "zak/ch11-tzadkiels-starship-2",
  "zak/ch11-workshop-chamber-starship-2",
  "zak/ch11-tzadkiels-starship-3",
  "zak/ch13-tzadkiels-starship",
  "zak/ch13-area-with-jibers-stores-2",
  "zak/ch16-tzadkiels-starship-2",
  "barbatus/ch05-tzadkiels-starship",
  "barbatus/ch26-tzadkiels-starship",
  "famulimus/ch05-tzadkiels-starship",
  "famulimus/ch26-tzadkiels-starship",
  "purn/ch02-tzadkiels-starship",
  "purn/ch11-workshop-chamber-starship",
  "purn/ch16-tzadkiels-starship-2",
  "sidero/ch02-tzadkiels-starship",
  "sidero/ch13-tzadkiels-starship",
  "sidero/ch13-area-with-jibers-stores-2",
  "idas/ch02-tzadkiels-starship",
  "idas/ch07-tzadkiels-starship",
]);

function cleanVisitLabel(raw) {
  const s = String(raw || "").trim().replace(/^(?:To|From)\s+/i, "");
  const cap = s ? s[0].toUpperCase() + s.slice(1) : "";
  return shortLabel(cap, 7);
}
function cleanVisitNote(v, say) {
  if (VISIT_NOTE_KEY[v.id]) return shortNote(say(VISIT_NOTE_KEY[v.id]), 42);
  const stripped = String(v.note || "")
    .trim()
    .replace(/^[^:]+?\s+(?:at|returns to)\s+[^:]+:\s*/i, "");
  return shortNote(stripped, 42);
}

// ── Architectural Companionway, Airlock & Common Airshaft Passage Router ───
// Routes EVERY multi-deck & cross-room journey strictly through the open Weather Deck
// companionway hatch (x = 707), unbroken vertical Common Airshaft, and floor-level
// arched bulkhead doorways — with tight corner guides so Catmull-Rom splines NEVER
// slice through solid deck slabs, ceilings, or interior walls!
const SHAFT_X = 707;
function tierOf(y) {
  if (y < 436) return 0;
  if (y < 576) return 1;
  if (y < 720) return 2;
  return 3;
}
const gangwayY = (t) => (t === 0 ? 418 : t === 1 ? 544 : t === 2 ? 688 : 842);

function addPt(pts, x, y) {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const prev = pts[pts.length - 1];
  if (!prev || Math.hypot(prev[0] - rx, prev[1] - ry) >= 8) pts.push([rx, ry]);
}

function addHorizontalRun(pts, x1, x2, y) {
  const dist = Math.abs(x2 - x1);
  if (dist < 14) {
    addPt(pts, x2, y);
    return;
  }
  const dir = x2 > x1 ? 1 : -1;
  if (dist > 34) addPt(pts, x1 + dir * 16, y);
  const steps = Math.max(1, Math.floor(dist / 64));
  for (let i = 1; i < steps; i++) addPt(pts, x1 + ((x2 - x1) * i) / steps, y);
  if (dist > 34) addPt(pts, x2 - dir * 16, y);
  addPt(pts, x2, y);
}

function addVerticalShaftRun(pts, y1, y2) {
  const dist = Math.abs(y2 - y1);
  if (dist < 14) {
    addPt(pts, SHAFT_X, y2);
    return;
  }
  const dir = y2 > y1 ? 1 : -1;
  if (dist > 34) addPt(pts, SHAFT_X, y1 + dir * 16);
  const steps = Math.max(1, Math.floor(dist / 64));
  for (let i = 1; i < steps; i++) addPt(pts, SHAFT_X, y1 + ((y2 - y1) * i) / steps);
  if (dist > 34) addPt(pts, SHAFT_X, y2 - dir * 16);
  addPt(pts, SHAFT_X, y2);
}

function routeVia(fromName, toName, ptA, ptB) {
  const [ax, ay] = ptA;
  const [bx, by] = ptB;
  const pair = (a, b) => (fromName === a && toName === b) || (fromName === b && toName === a);

  if (pair("Forward Starship Workshop", "Tzadkiel’s Starship")) {
    const rev = fromName === "Tzadkiel’s Starship";
    const pts = [];
    addHorizontalRun(pts, 1022, SHAFT_X, 688);
    addVerticalShaftRun(pts, 688, 418);
    addHorizontalRun(pts, SHAFT_X, 1038, 418);
    addPt(pts, 1038, 356);
    return rev ? pts.slice().reverse() : pts;
  }

  if (fromName === "First Sun Above the Topmost Sail" || toName === "First Sun Above the Topmost Sail") {
    const rev = fromName === "First Sun Above the Topmost Sail";
    const pts = [[1040, 210], [1096, 134], [1168, 94]];
    return rev ? pts.slice().reverse() : pts;
  }

  if (pair("Chamber of Tears (Starship)", "Tzadkiel’s Urth-Bound Tender")) {
    const rev = fromName === "Tzadkiel’s Urth-Bound Tender";
    const pts = [];
    addHorizontalRun(pts, 577, SHAFT_X, 544);
    addVerticalShaftRun(pts, 544, 418);
    addHorizontalRun(pts, SHAFT_X, 266, 418);
    addPt(pts, 250, 520);
    addPt(pts, 224, 628);
    addPt(pts, 188, 704);
    return rev ? pts.slice().reverse() : pts;
  }

  if (/Urth-Bound Tender/.test(fromName) || /Urth-Bound Tender/.test(toName)) {
    const rev = /Urth-Bound Tender/.test(fromName);
    const pts = [[707, 418], [486, 418], [266, 418], [248, 526], [220, 636], [186, 706]];
    return rev ? pts.slice().reverse() : pts;
  }

  const tA = tierOf(ay);
  const tB = tierOf(by);
  const aG = gangwayY(tA);
  const bG = gangwayY(tB);
  const pts = [];

  if (tA === tB) {
    if (Math.abs(ay - aG) > 10) addPt(pts, ax, aG);
    addHorizontalRun(pts, ax, bx, aG);
    if (Math.abs(by - aG) > 10) addPt(pts, bx, aG);
    return pts;
  }

  if (Math.abs(ay - aG) > 10) addPt(pts, ax, aG);
  if (Math.abs(ax - SHAFT_X) > 12) addHorizontalRun(pts, ax, SHAFT_X, aG);
  else addPt(pts, SHAFT_X, aG);
  addVerticalShaftRun(pts, aG, bG);
  if (Math.abs(bx - SHAFT_X) > 12) addHorizontalRun(pts, SHAFT_X, bx, bG);
  if (Math.abs(by - bG) > 10) addPt(pts, bx, bG);
  return pts;
}

function buildPassages(books, placeAt) {
  const walked = new Map();
  for (const b of books) {
    for (const r of b.routes) {
      for (let i = 1; i < r.stops.length; i++) {
        const a = r.stops[i - 1];
        const c = r.stops[i];
        if (a === c) continue;
        const uk = [a, c].sort().join("||");
        if (!walked.has(uk)) walked.set(uk, [a, c]);
      }
    }
  }
  const passages = [];
  for (const uk of [...walked.keys()].sort()) {
    const [from, to] = walked.get(uk);
    const mode =
      from === "First Sun Above the Topmost Sail" ||
      to === "First Sun Above the Topmost Sail" ||
      from === "Tzadkiel’s Starship" ||
      to === "Tzadkiel’s Starship" ||
      /Urth-Bound Tender/.test(from) ||
      /Urth-Bound Tender/.test(to)
        ? "starship"
        : "land";
    passages.push({ from, to, via: routeVia(from, to, placeAt.get(from), placeAt.get(to)), mode });
  }
  return passages;
}

// ── Main Sheet Generator ─────────────────────────────────────────────────────
function generate(outBase) {
  const groupData = getGroup();
  const { sheet } = getSheet(SHEET_ID);
  const { say } = sheetWords(groupData, SHEET_ID);
  const dir = resolveSheetDir(SHEET_ID, outBase);

  const placeName = (pid) => curly(groupData.byId.places.get(pid).name);
  const scopePlaceSet = new Set(sheet.scope.place_ids);
  const projectVisit = (v) => {
    const override = VISIT_ROOM_OVERRIDE[v.id];
    if (override && scopePlaceSet.has(override)) return override;
    let cur = v.place_id;
    const seen = new Set();
    while (cur && !seen.has(cur)) {
      if (scopePlaceSet.has(cur) && cur in PLACE_LAYOUT) return cur;
      seen.add(cur);
      cur = groupData.byId.places.get(cur)?.within_id;
    }
    return null;
  };

  // 1. Build The Urth of the New Sun book: all 10 solo routes + all 3 canonical tours
  const [bookSpec] = sheetBooks(groupData, SHEET_ID);
  const src = buildSourceIndex(groupData, [], { autoAdd: true });
  const routes = [];

  for (const r of bookSpec.routes) {
    const visits = (r.visits || [])
      .filter((v) => !SKIP_TRANSIT_VISITS.has(v.id))
      .map((v) => {
        const pid = projectVisit(v);
        return pid
          ? {
              id: v.id,
              place: placeName(pid),
              label: cleanVisitLabel(v.label),
              locator: v.locator,
              note: cleanVisitNote(v, say),
              refs: src.refs(v.refs),
              ...(v.links ? { links: v.links } : {}),
            }
          : null;
      })
      .filter(Boolean)
      .filter((v, i, all) => i === 0 || all[i - 1].place !== v.place);

    if (!visits.length) continue;
    routes.push({
      name: r.name,
      ...(r.major ? { major: true } : {}),
      ...(ROUTE_TINT[r.name] ? { tint: ROUTE_TINT[r.name] } : {}),
      ...(r.time ? { time: r.time } : {}),
      note: shortNote(r.note, 44),
      refs: src.refs(r.refs),
      stops: visits.map((v) => v.place),
      visits,
    });
  }

  for (const tour of sheetTours(groupData, SHEET_ID)) {
    const tVisits = tour.stops.map((st) => {
      const pid = TOUR_STOP_PLACE[st.id];
      const p = groupData.byId.places.get(pid);
      if (!p) throw new Error(`${SHEET_ID}: unmapped tour stop "${st.id}"`);
      return {
        id: st.id,
        place: curly(p.name),
        label: shortLabel(st.label, 7),
        locator: st.locator,
        note: shortNote(st.note, 42),
        refs: src.refs(st.refs),
      };
    });
    routes.push({
      name: tour.name,
      ...(tour.major ? { major: true } : {}),
      tint: TOUR_TINT[tour.id] || "#b87820",
      note: shortNote(tour.note, 44),
      refs: [...new Set(tVisits.flatMap((v) => v.refs))],
      stops: tVisits.map((v) => v.place),
      visits: tVisits,
    });
  }

  const books = [
    {
      title: bookSpec.title,
      unit: bookSpec.unit,
      series: bookSpec.series,
      limits: bookSpec.limits,
      sources: src.list,
      routes,
    },
  ];

  // 2. Build places (visited settlements + zoom-gated details + reference-only resting titles)
  const visitedNames = new Set(books.flatMap((b) => b.routes.flatMap((r) => r.stops)));
  const settlements = {};
  const details = {};
  const placeAt = new Map();

  for (const pid of sheet.scope.place_ids) {
    const p = groupData.byId.places.get(pid);
    if (!p) throw new Error(`Unknown place ID in sheet scope: ${pid}`);
    const lay = PLACE_LAYOUT[pid];
    if (!lay) throw new Error(`Missing PLACE_LAYOUT for "${pid}" (${p.name})`);
    const pname = curly(p.name);
    if (visitedNames.has(pname)) {
      settlements[pname] = {
        at: lay.at,
        offset: lay.offset || [10, 4],
        ...(p.major ? { major: true } : {}),
        minZoom: lay.minZoom ?? 1.75,
        kind: lay.kind || "landmark",
      };
      placeAt.set(pname, lay.at);
    } else {
      details[pname] = {
        at: lay.at,
        minZoom: lay.minZoom === 16 ? 16 : lay.minZoom ?? 1.8,
        kind: lay.kind === "illustrated" ? "landmark" : lay.kind || "landmark",
        offset: lay.offset || [10, 4],
      };
    }
  }

  // Strictly reference-only engraved resting titles (ALL >= 16.2u, ZERO `warning` story captions, tOf = 0!)
  const titles = {};
  const shortIds = {};
  for (const rt of REST_TITLES) {
    const p = groupData.byId.places.get(rt.pid);
    if (!p) throw new Error(`Unknown REST_TITLES pid "${rt.pid}"`);
    titles[rt.label] = {
      at: rt.at,
      size: rt.size,
      kind: rt.kind,
      ...(rt.wrap ? { wrap: rt.wrap } : {}),
    };
    shortIds[rt.label] = rt.pid;
  }

  // Engraved archival museum title plaque in top-left open field (x=38..374, y=24..112)
  titles[sheet.name] = { at: [206, 54], size: 27, kind: "tier" };
  titles[sheet.title] = { at: [206, 80], size: 16.8, kind: "plain" };
  titles[sheet.author] = { at: [206, 100], size: 16.2, kind: "plain" };

  const regions = {};
  for (const rid of sheet.scope.region_ids || []) {
    const reg = groupData.byId.regions.get(rid);
    if (reg) regions[reg.name] = [20, 20, 1360, 920];
  }

  const places = { settlements, titles, details, regions };

  // 3. Assemble clean museum-print longitudinal cutaway scene (sOf = 0, tOf = 0)
  // Diadem of Briah portal renders ABOVE masts/sails so zero gray sails clip its rim;
  // outer armor strakes render over interior deck edges so zero bulkheads poke past the hull curve!
  const rawScene = K.group(
    drawCelestialField(),
    drawMastsAndLightSails(),
    drawDiademPortal(),
    drawAftCorridorsAndTender(),
    drawStarshipHullBase(),
    drawInteriorDecks(),
    drawStarshipHullArmor(),
  );
  const scene = tidy(lean(rawScene, { off: 0.22, under: 44 }));

  // Enforce strict reference-only invariants (sOf = 0, tOf = 0)
  if (scene.structures.some((s) => s.of) || scene.lines.some((l) => l.of)) {
    throw new Error(`${SHEET_ID}: reference cutaway must keep sOf = 0`);
  }
  if (Object.values(titles).some((t) => t.of)) {
    throw new Error(`${SHEET_ID}: reference cutaway must keep tOf = 0`);
  }

  // Two canonical, text-evidenced toggleable overlays (defaultOn: false),
  // every label & note drawn verbatim from sources/solar-cycle/.
  const sailSys = (groupData.structures.systems_and_motifs || []).find(
    (s) => s.id === "sys-ns5-starship-sail-propulsion",
  );
  const airshaftPlace = groupData.byId.places.get("common-airshaft");
  const connVivarium = groupData.byId.connections.get("conn-starship-vivarium");

  const overlays = [
    {
      id: "solar-sail-propulsion",
      label: sailSys.name.split(" & ")[0].replace("Between the Suns", "between the suns"),
      note: sailSys.textual_mechanics,
      defaultOn: false,
      kind: "current",
      color: "#b07b20",
      polygons: [
        // Radiation-wind light-pressure envelope sweeping across the three bowed silver light-sail arrays
        {
          points: [
            [1218, 96], [1052, 62], [750, 44], [456, 68],
            [388, 224], [412, 366], [648, 386], [964, 382], [1292, 366], [1368, 314], [1252, 128],
          ],
          opacity: 0.14,
          hatch: "diag",
          smooth: true,
        },
      ],
      lines: [
        // Radiation pressure currents streaming from the First Sun across topmost, mid & lower mirror-sails
        {
          points: [[1208, 88], [1042, 118], [758, 108], [464, 128]],
          width: 2.3,
          smooth: true,
        },
        {
          points: [[1214, 106], [1040, 210], [762, 206], [472, 222]],
          width: 2.3,
          smooth: true,
        },
        {
          points: [[1224, 126], [1040, 318], [768, 324], [484, 328]],
          width: 2.1,
          smooth: true,
        },
        // Diadem of Briah & aft Corridors of Time temporal flow vector
        {
          points: [[904, 150], [694, 240], [428, 344], [254, 414], [62, 504]],
          width: 2.0,
          dash: [6, 3],
          smooth: true,
        },
      ],
      markers: [
        { at: [1242, 76], r: 5.0, kind: "star" },
        { at: [904, 114], r: 4.8, kind: "portal" },
        { at: [254, 414], r: 4.4, kind: "ring" },
      ],
    },
    {
      id: "airshaft-and-deck-transit",
      label: airshaftPlace.name.replace("Airshaft", "airshaft").replace("Ship", "ship"),
      note: `${connVivarium.note} ${airshaftPlace.note}`,
      defaultOn: false,
      kind: "route",
      color: "#2a6e68",
      lines: [
        // Unbroken vertical Common Airshaft spine from open Weather Deck hatch down to keel floor
        {
          points: [[707, 418], [707, 544], [707, 688], [707, 842]],
          width: 2.5,
        },
        // Horizontal Tier 1 stateroom gangway corridor through arched bulkhead doorways
        {
          points: [[384, 544], [577, 544], [707, 544], [834, 544], [979, 544], [1168, 544]],
          width: 2.1,
        },
        // Horizontal Tier 2 infirmary, galley, crew's quarters, Narrow Room & Forward Workshop corridor
        {
          points: [[332, 688], [572, 688], [707, 688], [842, 688], [1022, 688]],
          width: 2.1,
        },
        // Horizontal Tier 3 Vivarium, Gunnie's Cranny, Cargo Bay & Jibers' Stores corridor
        {
          points: [[436, 842], [618, 842], [707, 842], [872, 842], [1046, 842]],
          width: 2.1,
        },
        // Exterior airlock / deck transit around stern rail to Urth-Bound Tender
        {
          points: [[707, 418], [486, 418], [266, 418], [244, 556], [160, 742]],
          width: 2.0,
          dash: [5, 3],
        },
      ],
      markers: [
        { at: [707, 418], r: 4.5, kind: "portal" },
        { at: [707, 544], r: 4.4, kind: "junction" },
        { at: [707, 688], r: 4.4, kind: "junction" },
        { at: [707, 842], r: 4.4, kind: "junction" },
      ],
    },
  ];

  // Unified archival standard: horizon: 960 (NO dark-ground horizon: 958 void backdrop).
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

  // Filter retired story-caption wording.tells in-memory on a shallow tagGroup copy (without editing sources/).
  const tagGroup = {
    ...groupData,
    sheets: {
      ...groupData.sheets,
      [SHEET_ID]: { ...sheet, wording: { ...sheet.wording, tells: {} } },
    },
  };

  tagSheet(tagGroup, SHEET_ID, { geography, places, books });
  places.ids = { ...(places.ids || {}), ...shortIds };
  tellNames(tagGroup, SHEET_ID, places, books);

  const passages = buildPassages(books, placeAt);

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
    [250, 412, 980, 500],
    [60, 620, 210, 230],
    [34, 20, 344, 96], // Museum title plaque
  ];
  const bad = misdrawn({ geography, places, buildings }).filter((m) => /plain rectangle/.test(m));
  if (bad.length) {
    throw new Error(`misdrawn() failed for ${SHEET_ID}:\n  - ` + bad.join("\n  - "));
  }

  const bookFiles = ["books/urth-01.json"];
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
    preview: [12, 12, 1376, 936],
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

  const mapPath = path.join(dir, "map.json");
  const stats = weigh(mapPath);
  const [world] = compile({ ids: [], spec: mapPath, reliefTier: "none" }).worlds;
  const gzipBytes = zlib.gzipSync(Buffer.from(renderThumbSVG(world), "utf8")).length;
  const visits = books.reduce((n, b) => n + b.routes.reduce((m, r) => m + (r.visits?.length || 0), 0), 0);
  const routeCount = books.reduce((n, b) => n + b.routes.length, 0);
  console.log(
    `[${SHEET_ID}] wrote ${dir} | structures=${scene.structures.length} lines=${scene.lines.length} overlays=${overlays.length} passages=${passages.length} books=${books.length} routes=${routeCount} visits=${visits} | plate=${(stats.bytes / 1024).toFixed(1)} KiB raw / ${(gzipBytes / 1024).toFixed(1)} KiB gzip (limit ${stats.limit / 1024} KiB)`,
  );
  return {
    dir,
    spec: mapPath,
    ...stats,
    gzipBytes,
    structures: scene.structures.length,
    lines: scene.lines.length,
    overlays: overlays.length,
    passages: passages.length,
    routes: routeCount,
    visits,
  };
}

if (require.main === module) {
  const outBase = process.argv[2] ? path.resolve(process.argv[2]) : undefined;
  generate(outBase);
}

module.exports = { generate };
