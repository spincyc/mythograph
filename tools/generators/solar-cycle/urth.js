// Reference-only base map (standard: 3) for Sheet 1: urth — Urth & the Commonwealth.
// At rest renders ONLY the timeless southern-hemisphere continental geography (climate: "south"),
// Cordillera & carved mountains, non-crossing SW-draining Commonwealth rivers (Gyoll & Fluminis
// through Os, Vici, Gurgustii), Lake Diuturna, organic biomes, SDF river-hugging Nessus city
// fabric with engraved bastion rampart, permanent roads/sea lanes, timeless settlements,
// two bordered diagrams for Yesod/Starship (with red Verthandi) and Ushas/Brook
// Madregot, cool polar Glacies wash, compass rose and reference-only key.
// ZERO baked character paths, ZERO story vignettes/figures, ZERO event captions, ZERO route owners.
// Every solo character journey, guided reading tour, and character_groups overlay layers dynamically
// in the reader from books/*.json and passages.json.
// All literary prose, names, notes, visits, tours, groups, and citations come strictly from
// sources/solar-cycle/ via ./common (tools/kit/source.js).
"use strict";

const path = require("node:path");
const K = require("../../kit/shapes");
const { weigh } = require("../../kit/write");
const { loadGround, onPlan } = require("../../kit/ground");
const { sheetWords, tagSheet, tellNames } = require("../../kit/source");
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

// Fit the whole plan, including places only named at zoom. The local Thrax
// enlargement preserves the canyon's shape and puts its centre back on the map.
function project(sheet) {
  const { at } = loadGround(sheet.group).urth;
  const { axes } = sheet;
  const [orbit, ushas] = axes.insets;
  const inset = new Set(axes.insets.flatMap((frame) => frame.place_ids));
  const ids = sheet.scope.place_ids.filter((id) => !inset.has(id));
  const main = onPlan(at, { axes, ids, box: [450, 36, 842, 840] });
  const canyon = ["thrax", "acies-castle", "vincula", "archons-palace", "ducks-nest", "capulus"];
  const [x, y] = main.thrax;
  return {
    ...main,
    ...onPlan(at, { axes, ids: canyon, box: [x - 14, y - 32, 30, 56] }),
    ...onPlan(at, { ids: orbit.place_ids, box: [54, 272, 238, 132] }),
    ...onPlan(at, { ids: ushas.place_ids, box: [118, 558, 180, 128] }),
  };
}

// Furniture and zoom levels only. Every stop, named or hidden, is on the plan.
const SETTLEMENT_LAYOUT = {
  // ── Nessus & Citadel of Nessus (1x shows Nessus & Citadel strictly clear of the organic rampart)
  nessus: { offset: [-64, 14], major: true, kind: "capital" },
  "citadel-of-nessus": { offset: [54, 4], major: true, kind: "fortress" },
  // 2.5× Nessus and Citadel landmarks
  "piteous-gate": { offset: [10, -4], minZoom: 1.9 },
  "botanic-gardens": { offset: [-10, -4], minZoom: 2.1 },
  "matachin-tower": { offset: [32, -18], minZoom: 2.0 },
  "citadel-library": { offset: [24, -12], minZoom: 2.2 },
  "house-azure": { offset: [10, 8], minZoom: 2.1 },
  "western-nessus-inn": { offset: [-10, 12], minZoom: 2.2 },
  "southern-ruins-of-nessus": { offset: [-24, 9], minZoom: 1.8 },
  // Finer city landmarks come forward on the Nessus plan.
  "gyoll-river": { offset: [10, -4], minZoom: 3.6 },
  "citadel-necropolis": { offset: [10, -6], minZoom: 3.8 },
  "atrium-of-time": { offset: [10, 4], minZoom: 3.8 },
  "bear-tower": { offset: [-10, 6], minZoom: 4.2 },
  "witches-keep": { offset: [10, -6], minZoom: 4.2 },
  "inn-of-lost-loves": { offset: [-10, -4], minZoom: 3.6 },
  "sanguinary-field": { offset: [-10, -6], minZoom: 3.8 },
  "cathedral-of-the-pelerines": { offset: [-10, -6], minZoom: 4.0 },
  "rag-shop": { offset: [-10, 4], minZoom: 4.4 },
  "wall-of-nessus": { offset: [-10, -6], minZoom: 3.8 },
  "beech-copse-camp": { offset: [10, 4], minZoom: 4.5 },
  "mouth-of-gyoll": { offset: [-14, -8], major: true, kind: "port" },

  // ── Mid-Gyoll, Saltus, House Absolute, Pampa, Stone Town & Upper Gyoll/Fluminis
  saltus: { offset: [-14, 4], major: true, kind: "city" },
  "mine-of-the-man-apes": { offset: [10, 8], minZoom: 1.8 },
  "vodalus-wood": { offset: [-12, 4], minZoom: 1.8 },
  "forbidden-road-of-gyoll": { offset: [-12, 8], minZoom: 1.8 },
  "house-absolute": { offset: [-14, -4], major: true, kind: "capital" },
  "cephissus-river": { offset: [-12, -8], minZoom: 1.7 },
  "herdsman-pampa": { offset: [-12, 8], minZoom: 1.7 },
  "stone-town": { offset: [-14, -4], major: true, kind: "ruin" },
  // Per NS5 Ch. 33 ¶24–25 & Ch. 29–30: Os stands directly on upper Gyoll below Thrax & above Saltus,
  // fed by short SW-flowing Fluminis through Vici and Gurgustii.
  os: { offset: [12, 8], major: true, kind: "port" },
  gurgustii: { offset: [10, 8], minZoom: 1.7 },
  vici: { offset: [12, 8], major: true, kind: "city" },

  // ── Thrax Canyon, Carved Mountains & Mount Typhon
  // Label set WEST of Acis/Gyoll channels so "Thrax" never crosses a river!
  thrax: { offset: [-14, 4], major: true, kind: "city" },
  vincula: { offset: [-10, -4], minZoom: 2.2 },
  "archons-palace": { offset: [10, -6], minZoom: 2.2 },
  "ducks-nest": { offset: [10, 8], minZoom: 2.2 },
  "casdoes-cabin": { offset: [10, 10], minZoom: 1.7 },
  "sorcerers-tree-village": { offset: [12, 8], minZoom: 1.7 },
  "mount-typhon": { offset: [12, -15], major: true, kind: "ruin" },

  // ── Lake Diuturna, Orithyia Frontier & Ascian Equatorial Jungle
  "lake-diuturna": { offset: [0, 4], major: true, kind: "illustrated" },
  "baldanders-castle": { offset: [-14, -4], major: true, kind: "fortress" },
  "the-last-house": { offset: [-14, 4], major: true, kind: "landmark" },
  "orithyia-glade": { offset: [12, 6], minZoom: 1.7 },
  "pelerines-lazaret": { offset: [12, -5], major: true, kind: "camp" },
  "camp-of-eighteenth-bacele": { offset: [10, -8], minZoom: 1.7 },
  "orithyia-battle-valley": { offset: [14, 4], major: true, kind: "battlefield" },
  "ancient-ziggurat": { offset: [0, -14], major: true, kind: "ruin" },
  "ascian-war-camp": { offset: [-12, 16], major: true, kind: "camp" },

  // ── Inset 1: Higher Universe & Solar Orbit (x: 34..382, y: 194..468)
  "isle-of-yesod": { offset: [0, 20], major: true, kind: "illustrated" },
  "tzadkiels-starship": { offset: [0, 20], major: true, kind: "illustrated" },

  // ── Inset 2: Flooded Ushas & Brook Madregot (x: 34..382, y: 486..760)
  "brook-madregot": { offset: [-14, 4], major: true, kind: "illustrated" },
  "flooded-ushas-sea": { offset: [0, 4], major: true, kind: "illustrated" },
  "ushas-coastal-village": { offset: [12, 6], major: true, kind: "city" },
};

// Approximate coastal & deep-ocean sites rendered with zoom-gated dashed estimate markers
const ESTIMATE_LAYOUT = {
  "western-ocean-beach": { minZoom: 1.8 },
  "world-river-uroboros": {},
};

// Local details appear at closer zoom.
const DETAIL_LAYOUT = {
  // Citadel interior details (deferred to deep zoom >= 4.8; solar-nessus owns city-scale micro-rooms)
  "great-keep": [5.0, "fort"],
  "old-yard": [5.0, "landmark"],
  "grand-court": [5.2, "landmark"],
  barbican: [5.0, "fort"],
  "broken-court": [5.2, "ruin"],
  "matachin-oubliette": [5.2, "ruin"],
  "corpse-door": [5.0, "pass"],
  // Nessus & Gyoll micro-details
  "citadel-river-steps": [5.2, "port"],
  "western-bartizan": [5.2, "fort"],
  "hill-outside-nessus": [5.0, "landmark"],
  "water-way": [4.8, "port"],
  "illuminated-bridge": [4.8, "bridge"],
  "adamnian-steps": [5.0, "pass"],
  "jungle-garden": [5.2, "landmark"],
  "garden-of-endless-sleep": [5.2, "landmark"],
  "blue-dimarchi-fortress": [4.8, "fort"],
  "algedonic-quarter": [4.8, "town"],
  "cathedral-of-nessus": [4.8, "landmark"],
  "gates-of-sorrowing-and-praise": [4.5, "fort"],
  "ctesiphons-cross": [5.0, "landmark"],
  // Outer Gyoll ports
  quiesco: [2.0, "port"],
  liti: [2.0, "port"],
  // Rooms of House Absolute
  "well-of-orchids": [3.6, "landmark"],
  "antechamber-of-house-absolute": [3.4, "landmark"],
  "chamber-of-mirrors": [3.8, "landmark"],
  "secret-house": [3.6, "landmark"],
  "hypogeum-amaranthine": [4.0, "ruin"],
  // Thrax canyon strongholds
  "acies-castle": [2.4, "fort"],
  capulus: [2.4, "fort"],
  // Mountain and inset details
  "cranial-chamber": [2.2, "ruin"],
  "vivarium-and-cargo-holds": [3.5, "station"],
  "examination-chamber": [3.5, "landmark"],
};

// Lettering offsets from the projected marks. Uroboros follows the long
// open stretch of sea west of the coast, clear of the southern delta.
const TITLE_LAYOUT = {
  commonwealth: [0, 0, 0, 23, "polity"],
  ascia: [0, 0, 0, 22, "polity"],
  "world-river-uroboros": [-18, -226, -78, 19, "sea"],
  "southern-isles-glacies": [0, 0, 0, 16.5, "region"],
  "xanthic-lands": [0, 0, 0, 16.5, "region"],
  lune: [0, -24, 0, 15, "polity"],
  verthandi: [0, -24, 0, 15, "polity"],
};

// Regions of interest for reader zoom menu
const REGION_BOX = {
  "citadel-of-nessus": [818, 588, 86, 72],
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

// Non-chronological Ch. 36 flashforward / memoir-frame tail and raw Ch. 32 offshore bridge excluded from NS4 Severian
const SKIP_VISIT_IDS = new Set([
  "severian/ch32-world-river-uroboros",
  "severian/ch36-house-absolute",
  "severian/ch38-house-absolute",
]);

// A river has many reaches. One estimated stop between Os and Saltus
// avoids a detour to the city bridge on visits to the upper river.
// A separate landing keeps the mountain track out of the lake.
const LANDINGS = {
  "upper-gyoll": {
    id: "gyoll-river", alias: 1,
    visits: ["ns2-jonas/cc-gyoll-sink", "ns5-sev/gyoll-alcyone", "ns5-burg/gyoll"],
  },
  "diuturna-shore": {
    id: "lake-diuturna", alias: 0,
    visits: ["ns2-talos/diuturna", "ns3-sev/lake-diuturna", "ns3-talos/lake-shore"],
  },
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

  const spot = project(sheet);
  const ways = G.buildWays(spot);
  const insetOf = new Map(sheet.axes.insets.flatMap((frame) => frame.place_ids.map((id) => [id, frame])));
  const landings = new Map();
  for (const [key, { id, alias, visits }] of Object.entries(LANDINGS)) {
    const name = curly(placeById.get(id).aliases[alias]);
    idByName.set(name, key);
    for (const visit of visits) landings.set(visit, { name, id });
  }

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
            if (!pid) return null;
            const landing = landings.get(v.id);
            if (landing && landing.id !== pid) throw Error(`Unexpected landing for ${v.id}`);
            return { ...v, place_id: pid, place: landing?.name || curly(placeById.get(pid).name) };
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
  const kindMap = { station: "landmark", fort: "fortress", bridge: "landmark" };

  for (const p of scopedPlaces) {
    const name = curly(p.name);
    const at = spot[p.id];
    if (p.id in TITLE_LAYOUT) {
      const [dx, dy, ...font] = TITLE_LAYOUT[p.id];
      titles[name] = [at[0] + dx, at[1] + dy, ...font];
    }
    if (visitedIds.has(p.id)) {
      if (p.id in ESTIMATE_LAYOUT) {
        estimates[name] = { at, ...ESTIMATE_LAYOUT[p.id] };
      } else {
        const raw = SETTLEMENT_LAYOUT[p.id] || DETAIL_LAYOUT[p.id];
        if (!raw) throw Error(`${SHEET_ID}: missing layout for visited place "${p.id}"`);
        const lay = Array.isArray(raw) ? { offset: [8, 3], minZoom: raw[0], kind: raw[1] } : raw;
        settlements[name] = {
          at,
          offset: lay.offset || [10, 4],
          ...(lay.minZoom !== undefined ? { minZoom: lay.minZoom } : {}),
          ...(!(lay.minZoom > 1) || lay.major || p.major ? { major: true } : {}),
          kind: kindMap[lay.kind || p.kind] || lay.kind || p.kind,
        };
      }
    } else if (p.id in DETAIL_LAYOUT) {
      details[name] = [...at, ...DETAIL_LAYOUT[p.id]];
    } else if (!(p.id in TITLE_LAYOUT)) {
      throw Error(`${SHEET_ID}: unmapped place "${p.id}" (${p.name})`);
    }
  }
  for (const [name, key] of idByName) {
    if (key in LANDINGS) estimates[name] = { at: ways.at[key], minZoom: 3.6 };
  }

  for (const p of scopedPlaces) {
    if (!visitedIds.has(p.id) || !p.within_id) continue;
    // A crossing from the castle to open water is a separate journey leg.
    if (p.within_id === "lake-diuturna") continue;
    const parent = placeById.get(p.within_id);
    if (parent && visitedIds.has(parent.id) && parent.id !== p.id) {
      within[curly(p.name)] = curly(parent.name);
    }
  }

  // Plaque, inset banners and key (all >= 15u, backed by wording.captions)
  const tell = (text, spec) => {
    if (titles[text]) throw Error(`${SHEET_ID}: duplicate title "${text}"`);
    titles[text] = spec;
  };
  const [tx, ty, tw] = G.TITLE_BOX;
  const tm = round(tx + tw / 2);
  tell(say("name"), { at: [tm, ty + 33], size: 24, kind: "polity" });
  tell(say("name-end"), { at: [tm, ty + 58], size: 19, kind: "polity" });
  tell(say("book"), { at: [tm, ty + 81], size: 15, kind: "plain" });
  tell(say("scale-note"), { at: [tm, ty + 109], size: 16, kind: "plain" });
  tell(say("scales-differ"), { at: [tm, ty + 131], size: 15, kind: "plain" });

  // Framed inset headers
  const [yx, yy, yw] = G.INSET_YESOD;
  const [ux, uy, uw] = G.INSET_USHAS;
  tell(say("inset-yesod"), { at: [round(yx + yw / 2), yy + 19], size: 15, kind: "polity" });
  tell(say("inset-ushas"), { at: [round(ux + uw / 2), uy + 19], size: 15, kind: "polity" });

  // Compact reference-only key plaque
  const [kx, ky, kw] = G.KEY_BOX;
  tell(say("key-estimated"), { at: [round(kx + 112), ky + 37], size: 15, kind: "plain" });
  tell(say("key-south"), { at: [round(kx + kw / 2), ky + 84], size: 15, kind: "plain" });

  // Curved italic river label along the open mid-reach of River Gyoll (east bank between Saltus & Os)
  const [gx, gy] = spot.quiesco;
  tell(placeById.get("gyoll-river").aliases[0], {
    at: [gx + 30, gy - 10],
    size: 15,
    kind: "river",
    along: [[gx + 12, gy + 22], [gx + 30, gy - 10], [gx + 48, gy - 42]],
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
      // The source starts from the flooded sea. The more detailed itinerary
      // visits the drowned Citadel before the same jump to the earlier town.
      if (c.id === "conn-drownedcitadel-stonetown") {
        const citadel = curly(placeById.get("citadel-of-nessus").name);
        exactBreakByKey.set(`${citadel} -> ${curly(c.to)}`, c);
      }
    } else {
      if (!exactConnByKey.has(fwd)) exactConnByKey.set(fwd, c);
      if (!c.directed && !undirConnByKey.has(rev)) undirConnByKey.set(rev, c);
    }
  }

  // Match a landing by the waterbody named in its source connection.
  const canonical = (name) => {
    const landing = LANDINGS[idByName.get(name)];
    return landing ? curly(placeById.get(landing.id).name) : name;
  };
  const sourceLeg = (a, b) => `${canonical(a)} -> ${canonical(b)}`;
  const passages = [];
  const covered = new Set();

  // A gap in one account need not interrupt the same leg for other travellers.
  for (const book of scopedBooks) for (const route of book.routes) {
    route.visits.forEach((v, i) => {
      if (!v.break || !i) return;
      passages.push({ from: route.visits[i - 1].place, to: v.place, directed: true,
        names: [curly(route.name)], break: curly(v.note) });
    });
  }

  // Pass 1: Explicit source breaks
  for (const [from, to] of walkedLegs) {
    const key = `${from} -> ${to}`;
    const brk = exactBreakByKey.get(sourceLeg(from, to));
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
    const fromInset = insetOf.get(fromId);
    const toInset = insetOf.get(toId);
    const source = sourceLeg(from, to);
    const conn = exactConnByKey.get(source) || undirConnByKey.get(source);

    // Never draw a line crossing the frame boundary between Urth and a framed inset!
    if (fromInset !== toInset) {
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
      passages.push({
        from,
        to,
        directed: true,
        break: curly(conn?.note || say("volume-break")),
      });
      covered.add(fwd);
      continue;
    }

    const idFwd = `${fromId} -> ${toId}`;
    // Composite legs to the riverfront and across the epoch inset.
    let mode = conn?.mode || "land";
    if (fromId === "brook-madregot" && toId === "flooded-ushas-sea") mode = "portal";
    if (fromId === "flooded-ushas-sea" && toId === "ushas-coastal-village") mode = "sea";
    if ([
      "mouth-of-gyoll -> citadel-of-nessus",
      "southern-ruins-of-nessus -> gyoll-river",
      "gyoll-river -> inn-of-lost-loves",
      "inn-of-lost-loves -> southern-ruins-of-nessus",
      "saltus -> matachin-tower",
    ].includes(idFwd)) mode = "river";

    const a = ways.at[fromId], b = ways.at[toId];
    const via = ways.bends(fromId, toId) || autoArcVia(a, b);
    const full = G.cleanPolyline([a, ...via, b], { maxTurn: 128, minStep: 0.8, loopTol: 1.5 });
    G.assertCleanPolyline(`passage ${idFwd}`, full, 138);
    const bends = full.slice(1, -1);
    if (!bends.length) bends.push([round((a[0] + b[0]) / 2), round((a[1] + b[1]) / 2)]);

    const revIsBreak = exactBreakByKey.has(sourceLeg(to, from));
    const canBeUndirected = !revIsBreak && !covered.has(rev) && fromInset === toInset;
    if (canBeUndirected) {
      passages.push({ from, to, mode, via: bends });
      covered.add(fwd);
      covered.add(rev);
    } else {
      passages.push({ from, to, directed: true, mode, via: bends });
      covered.add(fwd);
    }
  }

  // Build native terrain geometry (parchment, Swiss shaded relief with climate: "south", and ink!)
  const { coast, lakes } = G.buildCoast(spot);
  const rivers = G.buildRivers(spot, ways);
  const ridges = G.buildRidges(spot);
  G.assertNoRiverRidgeCrossings(rivers, ridges);

  const land = {
    coast,
    lakes,
    rivers,
    ridges,
    hills: G.buildHills(),
    forests: G.buildForests(spot),
    deserts: G.buildDeserts(),
    marshes: G.buildMarshes(spot),
    blocks: G.buildBlocks(spot, rivers[0]),
    roads: G.buildRoads(ways),
  };

  // Divide the road at the palace to letter the open northern stretch.
  const palace = ways.highway.indexOf(spot["house-absolute"]);
  const postRoad = { width: 1.75, dash: [6, 3], opacity: 0.78, smooth: true };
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
          points: ways.theater,
          opacity: 0.12,
          hatch: "diag",
          smooth: true,
        },
      ],
      lines: [
        {
          points: ways.front,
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
          points: ways.valleyZone,
          opacity: 0.08,
          hatch: "dots",
          smooth: true,
        },
      ],
      lines: [
        {
          points: ways.corridor,
          width: 2.2,
          opacity: 0.72,
          smooth: true,
        },
        { ...postRoad, points: ways.highway.slice(0, palace + 1) },
        { ...postRoad, points: ways.highway.slice(palace), label: say("ov-post-road") },
        {
          points: ways.fluminis,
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
  // The named reaches share their waterbody's source card and timeline links.
  for (const [name, key] of idByName) if (key in LANDINGS) places.ids[name] = LANDINGS[key].id;
  tellNames(groupData, SHEET_ID, places, books);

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
