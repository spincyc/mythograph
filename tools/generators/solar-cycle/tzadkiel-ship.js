// Canonical standard-3 longitudinal cutaway elevation of Tzadkiel's Starship (solar-tzadkiel-ship).
// Loads 100% of literary places, regions, itineraries, visits, reading tours, captions,
// and citations strictly from sources/solar-cycle/ via common.js.
// Visual painting lives in tzadkiel-ship-shell.js, tzadkiel-ship-decks.js, and tzadkiel-ship-cast.js;
// every recurring Solar Cycle character is drawn with tools/generators/solar-cycle/cast.js.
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
  drawCosmicVoid,
  drawMastsAndLightSails,
  drawStarshipHull,
  drawAftCorridorsAndTender,
} = require("./tzadkiel-ship-shell");
const { drawInteriorDecks } = require("./tzadkiel-ship-decks");
const { drawCastScenes } = require("./tzadkiel-ship-cast");

const SHEET_ID = "solar-tzadkiel-ship";

// ── Spatial Coordinates for All 27 Scoped Places (staggered for zero zoomed collisions!) ──
const PLACE_LAYOUT = {
  // Primary ship & exterior anchors
  "tzadkiels-starship": { at: [1038, 294], offset: [0, -14], minZoom: 16, kind: "illustrated" },
  "tzadkiels-ship-deck": { at: [1182, 414], offset: [-14, -14], minZoom: 16, kind: "illustrated" },
  "first-sun-birth": { at: [1206, 78], offset: [-16, 18], minZoom: 16, kind: "illustrated" },

  // Tier 1: Upper Angelic & Officer Chambers (y = 442..564)
  "tzadkiels-quarters": { at: [396, 514], offset: [0, -18], minZoom: 16, kind: "illustrated" },
  "chamber-of-tears": { at: [604, 514], offset: [0, -18], minZoom: 16, kind: "illustrated" },
  "hierodules-stateroom": { at: [786, 514], offset: [0, -18], minZoom: 16, kind: "illustrated" },
  "severians-new-stateroom": { at: [950, 514], offset: [0, -14], minZoom: 16, kind: "illustrated" },
  "severians-old-stateroom": { at: [1074, 526], offset: [0, 14], minZoom: 16, kind: "illustrated" },
  "gangway-outside-old-stateroom": { at: [1156, 548], offset: [-14, 14], minZoom: 1.95, kind: "pass" },

  // Vertical Spine & Tier 2: Crew's Quarters, Narrow Room & Workshop (y = 592..708)
  "tzadkiels-ship-infirmary": { at: [326, 654], offset: [0, -14], minZoom: 16, kind: "illustrated" },
  "tzadkiels-ship-galley": { at: [428, 654], offset: [0, -14], minZoom: 16, kind: "illustrated" },
  "tzadkiels-ship-crews-quarters": { at: [572, 606], offset: [0, -12], minZoom: 16, kind: "illustrated" },
  "gunnies-cabin": { at: [512, 636], offset: [6, -12], minZoom: 2.0, kind: "landmark" },
  "severians-crew-cabin": { at: [572, 668], offset: [0, 16], minZoom: 1.8, kind: "landmark" },
  "idass-cabin": { at: [634, 636], offset: [8, -12], minZoom: 2.0, kind: "landmark" },
  "common-airshaft": { at: [708, 700], offset: [12, 12], minZoom: 16, kind: "illustrated" },
  "narrow-room-starship": { at: [842, 654], offset: [0, -14], minZoom: 16, kind: "illustrated" },
  "workshop-chamber-starship": { at: [1022, 654], offset: [0, -14], minZoom: 16, kind: "illustrated" },

  // Tier 3: Deep Holds, Vivarium & Cargo Bay (y = 736..868)
  "vivarium-and-cargo-holds": { at: [706, 854], offset: [0, 14], minZoom: 1.95, kind: "landmark" },
  "tzadkiels-ship-vivarium": { at: [436, 812], offset: [-12, -14], minZoom: 16, kind: "illustrated" },
  "shaggy-animals-habitat": { at: [522, 824], offset: [0, 14], minZoom: 1.8, kind: "landmark" },
  "gunnies-hiding-cranny": { at: [618, 824], offset: [0, 14], minZoom: 1.75, kind: "landmark" },
  "odds-and-ends-cargo-bay": { at: [872, 810], offset: [0, 14], minZoom: 16, kind: "illustrated" },
  "area-with-jibers-stores": { at: [1052, 810], offset: [0, 14], minZoom: 16, kind: "illustrated" },

  // Aft Space: Corridors of Time & Urth-Bound Tender
  "corridors-of-time": { at: [148, 438], offset: [0, -16], minZoom: 16, kind: "illustrated" },
  "tzadkiels-ship-tender": { at: [152, 748], offset: [14, -14], minZoom: 16, kind: "illustrated" },
  "tender-cabin": { at: [152, 770], offset: [12, 14], minZoom: 1.95, kind: "landmark" },
};

// ── Bold Resting Engraved Titles (ALL rendered glyphs >= 15.0u, major >= 17.5u) ──
const REST_TITLES = [
  { pid: "first-sun-birth", label: "First Sun Above the Topmost Sail", at: [1206, 144], size: 17.6, kind: "tier", wrap: 18 },
  { pid: "tzadkiels-ship-deck", label: "Outer Weather Deck", at: [634, 404], size: 18.5, kind: "tier" },
  { pid: "tzadkiels-quarters", label: "Tzadkiel’s Quarters", at: [396, 454], size: 17.6, kind: "plain" },
  { pid: "chamber-of-tears", label: "Chamber of Tears", at: [604, 456], size: 17.4, kind: "plain" },
  { pid: "hierodules-stateroom", label: "The Hierodules’ Stateroom", at: [786, 458], size: 16.8, kind: "plain", wrap: 20 },
  { pid: "severians-new-stateroom", label: "New Stateroom", at: [950, 456], size: 16.0, kind: "plain" },
  { pid: "severians-old-stateroom", label: "First Stateroom", at: [1074, 460], size: 15.8, kind: "plain", wrap: 10 },
  { pid: "tzadkiels-ship-infirmary", label: "Starship Infirmary", at: [327, 610], size: 15.8, kind: "plain", wrap: 10 },
  { pid: "tzadkiels-ship-galley", label: "Starship Galley", at: [429, 610], size: 15.8, kind: "plain", wrap: 10 },
  { pid: "tzadkiels-ship-crews-quarters", label: "Crew’s Quarters", at: [572, 608], size: 17.6, kind: "plain" },
  { pid: "common-airshaft", label: "Common Airshaft", at: [708, 612], size: 16.6, kind: "plain", wrap: 10 },
  { pid: "narrow-room-starship", label: "Narrow Room", at: [842, 608], size: 17.2, kind: "plain" },
  { pid: "workshop-chamber-starship", label: "Forward Workshop", at: [1022, 608], size: 17.0, kind: "plain" },
  { pid: "tzadkiels-ship-vivarium", label: "Starship Vivarium", at: [448, 752], size: 17.6, kind: "plain" },
  { pid: "odds-and-ends-cargo-bay", label: "Odds-and-Ends Cargo Bay", at: [892, 752], size: 16.8, kind: "plain" },
  { pid: "area-with-jibers-stores", label: "Jibers’ Stores Camp", at: [1062, 754], size: 16.8, kind: "plain", wrap: 14 },
  { pid: "corridors-of-time", label: "The Corridors of Time", at: [148, 336], size: 18.2, kind: "tier", wrap: 16 },
  { pid: "tzadkiels-ship-tender", label: "Urth-Bound Tender", at: [152, 628], size: 18.0, kind: "tier" },
];

// ── Story Captions at Rest (ALL rendered glyphs >= 15.0u, clear on desktop & 390px phone!) ──
const STORY_CAPTIONS = [
  { key: "cap-bowsprit", at: [1266, 418], size: 15.8, wrap: 17, of: ["tz-out/bowsprit"] },
  { key: "cap-voidfight", at: [1038, 376], size: 16.0, wrap: 22, of: ["tz-sail/voidfight"] },
  { key: "cap-tzadkiel", at: [396, 578], size: 15.8, of: ["tz-ret/tzadkiel"] },
  { key: "cap-hierodules", at: [786, 578], size: 15.8, of: ["tz-out/hierodules"] },
  { key: "cap-semblance", at: [842, 722], size: 15.8, of: ["tz-out/raid"] },
  { key: "cap-cargo", at: [872, 790], size: 15.8, of: ["tz-out/vivarium"] },
  { key: "cap-tender", at: [152, 846], size: 16.2, wrap: 22, of: ["tz-ret/tender"] },
];

// ── Fine-Grained Room Mapping for Macro-Level & Interior Starship Visits ────
// Maps every interior corridor/storeroom/hold visit onto its true below-decks chamber
// so zero interior visits spike onto the open weather deck or foremast!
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
  // Interior gangway, storeroom & hold visits on Zak, Purn, Sidero, Idas, Barbatus & Famulimus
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

// ── Coordinated Route & Tour Colors ─────────────────────────────────────────
const ROUTE_TINT = {
  "Severian": "#e25042",
  "Gunnie": "#e2a23c",
  "Burgundofara": "#5eb6d6",
  "Zak": "#72c484",
  "Tzadkiel": "#f4d468",
  "Barbatus": "#58a8a4",
  "Famulimus": "#9c74d6",
  "Purn": "#d67a44",
  "Sidero": "#7898c8",
  "Idas": "#c46282",
};

const TOUR_TINT = {
  "tz-outbound-decks": "#e8a842",
  "tz-sails-and-briah": "#a474f0",
  "tz-return-tender": "#62c4d4",
};

// Source-backed editorial prose overrides (in solar-tzadkiel-ship.json wording.captions)
// replacing raw automated scene-title / shared transit notes on solo itineraries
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

// Transit bounce visits sharing a scene with the primary chamber visit right beside them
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

// Strip mechanical "Name at To ...: " prefixes while preserving verbatim source text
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

// ── Architectural Companionway, Breach, Airlock & Airshaft Passage Router ───
// Respects the actual exits of the ship:
//  - Tour 2 climbs straight out the Forward Workshop hull breach up to the foremast rigging duel;
//  - Tour 3 exits straight out through the Chamber of Tears outer hatches around the stern to the tender;
//  - Multi-deck interior paths ride offset left/right Common Airshaft rails (x=670 / x=744),
//    staying 100% clear of the "Common Airshaft" title at [708, 612]!
function tierOf(y) {
  if (y < 438) return 0;
  if (y < 578) return 1;
  if (y < 720) return 2;
  return 3;
}
const gangwayY = (t) => (t === 0 ? 420 : t === 1 ? 550 : t === 2 ? 694 : 836);

function routeVia(fromName, toName, ptA, ptB) {
  const [ax, ay] = ptA;
  const [bx, by] = ptB;
  const pair = (a, b) => (fromName === a && toName === b) || (fromName === b && toName === a);

  // 1. Forward Workshop -> Foremast Rigging Duel: straight out the breached forward hull!
  if (pair("Forward Starship Workshop", "Tzadkiel’s Starship")) {
    const rev = fromName === "Tzadkiel’s Starship";
    const pts = [[1118, 650], [1190, 622], [1204, 418], [1114, 342]];
    return rev ? pts.slice().reverse() : pts;
  }

  // 2. Foremast Rigging Duel / Deck -> First Sun Above the Topmost Sail
  if (fromName === "First Sun Above the Topmost Sail" || toName === "First Sun Above the Topmost Sail") {
    const rev = fromName === "First Sun Above the Topmost Sail";
    const pts = [[1040, 210], [1072, 134], [1138, 96]];
    return rev ? pts.slice().reverse() : pts;
  }

  // 3. Chamber of Tears -> Urth-Bound Tender: straight up out the paired outer airlock hatches & around stern!
  if (pair("Chamber of Tears (Starship)", "Tzadkiel’s Urth-Bound Tender")) {
    const rev = fromName === "Tzadkiel’s Urth-Bound Tender";
    const pts = [[548, 454], [548, 419], [264, 419], [242, 560], [208, 676]];
    return rev ? pts.slice().reverse() : pts;
  }

  // Any other route touching the Urth-Bound Tender exits cleanly via the deck/stern
  if (/Urth-Bound Tender/.test(fromName) || /Urth-Bound Tender/.test(toName)) {
    const rev = /Urth-Bound Tender/.test(fromName);
    const pts = [[548, 419], [264, 419], [242, 560], [208, 676]];
    return rev ? pts.slice().reverse() : pts;
  }

  const tA = tierOf(ay);
  const tB = tierOf(by);

  if (tA === tB) {
    const midX = Math.round((ax + bx) * 0.5);
    return [[midX, gangwayY(tA)]];
  }

  // Multi-deck architectural path: ride offset side rails of Common Airshaft (x=670 left / x=744 right)
  // so vertical lines NEVER touch or obscure the "Common Airshaft" title at [708, 612]!
  const aG = gangwayY(tA);
  const bG = gangwayY(tB);
  const railX = ax < 690 && bx < 690 ? 670 : ax >= 690 && bx >= 690 ? 744 : ax < 690 ? 670 : 744;
  const pts = [];
  if (Math.abs(ax - railX) > 48) pts.push([Math.round((ax + railX) * 0.5), aG]);
  pts.push([railX, aG]);
  if (Math.abs(bG - aG) > 150) pts.push([railX, Math.round((aG + bG) * 0.5)]);
  pts.push([railX, bG]);
  if (Math.abs(bx - railX) > 48) pts.push([Math.round((railX + bx) * 0.5), bG]);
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
      tint: TOUR_TINT[tour.id] || "#e8a842",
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

  // 2. Build places (visited settlements + zoom-gated details + bold resting titles & captions)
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

  for (const c of STORY_CAPTIONS) {
    titles[say(c.key)] = {
      at: c.at,
      size: c.size,
      kind: "warning",
      ...(c.wrap ? { wrap: c.wrap } : {}),
      ...(c.of ? { of: c.of } : {}),
    };
  }

  // Open dark-ground typographic title block in top-left starlit void (all lines >= 16u!)
  titles[sheet.name] = { at: [236, 76], size: 32, kind: "tier" };
  titles[sheet.title] = { at: [236, 110], size: 17.5, kind: "plain" };
  titles[sheet.author] = { at: [236, 134], size: 16.0, kind: "plain" };

  const regions = {};
  for (const rid of sheet.scope.region_ids || []) {
    const reg = groupData.byId.regions.get(rid);
    if (reg) regions[reg.name] = [20, 20, 1360, 920];
  }

  const places = { settlements, titles, details, regions };

  // 3. Assemble full-bleed cosmic chiaroscuro cutaway scene back-to-front
  const rawScene = K.group(
    drawCosmicVoid(),
    drawMastsAndLightSails(),
    drawAftCorridorsAndTender(),
    drawStarshipHull(),
    drawInteriorDecks(),
    drawCastScenes(),
  );
  const scene = tidy(lean(rawScene, { off: 0.22, under: 44 }));

  const geography = {
    chart: "elevation",
    horizon: 958,
    allEstimated: true,
    structures: scene.structures,
    lines: scene.lines,
    note: sheet.note,
    sources: resolveCitations(groupData, sheet.sources),
  };

  tagSheet(groupData, SHEET_ID, { geography, places, books });
  places.ids = { ...(places.ids || {}), ...shortIds };
  tellNames(groupData, SHEET_ID, places, books);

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
    `[${SHEET_ID}] wrote ${dir} | structures=${scene.structures.length} lines=${scene.lines.length} passages=${passages.length} books=${books.length} routes=${routeCount} visits=${visits} | plate=${(stats.bytes / 1024).toFixed(1)} KiB raw / ${(gzipBytes / 1024).toFixed(1)} KiB gzip (limit ${stats.limit / 1024} KiB)`,
  );
  return {
    dir,
    spec: mapPath,
    ...stats,
    gzipBytes,
    structures: scene.structures.length,
    lines: scene.lines.length,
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
