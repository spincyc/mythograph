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
const { loadGround, onSection } = require("../../kit/ground");
const { compile } = require("../../data");
const { renderThumbSVG } = require("../../build");
const {
  getGroup,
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
  L,
  drawCelestialField,
  drawDiademPortal,
  drawMastsAndLightSails,
  drawStarshipHullBase,
  drawStarshipHullArmor,
  drawAftCorridorsAndTender,
} = require("./tzadkiel-ship-shell");
const { drawInteriorDecks } = require("./tzadkiel-ship-decks");

const SHEET_ID = "solar-tzadkiel-ship";

// The first local ground coordinate increases toward the bow, independently
// of the ship’s heading. Project every place before applying any zoom filters.
const view = getGroup().sheets[SHEET_ID];
const section = onSection(loadGround(view.group).urth.at, {
  ids: view.scope.place_ids, across: "E", x: [140, 1242],
});
const weather = L.deckY - 6, upper = L.t1Bot - 20, crew = L.t2Bot - 20, holds = L.t3Bot - 26;
const levels = [weather, upper, crew, holds];

// A room with its own engraved title has no need for a second label.
// Reveal cabins and minor landmarks when the reader comes closer.
const depths = {
  "tzadkiels-starship": [crew], // General passage at the forward workshop
  "tzadkiels-ship-deck": [weather],
  "tzadkiels-ship-rigging": [294],
  "first-sun-birth": [76],
  "diadem-of-briah": [114],
  "tzadkiels-quarters": [upper],
  "chamber-of-tears": [upper],
  "hierodules-stateroom": [upper],
  "severians-new-stateroom": [upper],
  "severians-old-stateroom": [upper],
  "gangway-outside-old-stateroom": [upper, [-14, 14], 3.3, "pass"],
  "tzadkiels-ship-infirmary": [crew],
  "tzadkiels-ship-galley": [crew],
  "tzadkiels-ship-crews-quarters": [crew],
  "gunnies-cabin": [648, [6, -12], 3.3, "landmark"],
  "severians-crew-cabin": [668, [0, 14], 3.3, "landmark"],
  "idass-cabin": [648, [6, -12], 3.3, "landmark"],
  "common-airshaft": [crew],
  "narrow-room-starship": [crew],
  "workshop-chamber-starship": [crew],
  "vivarium-and-cargo-holds": [holds, [0, 14], 3.3, "landmark"],
  "tzadkiels-ship-vivarium": [holds],
  "shaggy-animals-habitat": [838, [0, 14], 3.3, "landmark"],
  "gunnies-hiding-cranny": [holds],
  "odds-and-ends-cargo-bay": [holds],
  "area-with-jibers-stores": [holds],
  "corridors-of-time": [446],
  "tzadkiels-ship-tender": [748],
  "tender-cabin": [772, [12, 14], 3.3, "landmark"],
};
const points = Object.fromEntries(view.scope.place_ids.map((id) => [id, [section[id].x, depths[id][0]]]));
const SHAFT_X = section["common-airshaft"].x;

const titlesByPlace = {
  "first-sun-birth": { y: 152, size: 17.2, wrap: 18, kind: "tier" },
  "diadem-of-briah": { y: 52, size: 16.6 },
  "tzadkiels-ship-deck": { y: 396, size: 17.6, kind: "tier", dx: -144 },
  "tzadkiels-quarters": { y: 456, size: 17.2 },
  "chamber-of-tears": { y: 458, size: 16.8 },
  "hierodules-stateroom": { y: 462, size: 16.4, wrap: 18 },
  "severians-new-stateroom": { y: 462, size: 16.2, wrap: 10 },
  "severians-old-stateroom": { y: 462, size: 16.2, wrap: 10 },
  "tzadkiels-ship-infirmary": { y: 616, size: 16.2, wrap: 10, dx: -5 },
  "tzadkiels-ship-galley": { y: 616, size: 16.2, wrap: 10 },
  "tzadkiels-ship-crews-quarters": { y: 610, size: 17.4 },
  "common-airshaft": { y: 608, size: 16.4, wrap: 10, dx: -5 },
  "narrow-room-starship": { y: 610, size: 17.0 },
  "workshop-chamber-starship": { y: 610, size: 16.8 },
  "tzadkiels-ship-vivarium": { y: 756, size: 17.4, dx: 8 },
  "gunnies-hiding-cranny": { y: 756, size: 16.2, wrap: 10 },
  "odds-and-ends-cargo-bay": { y: 758, size: 16.8 },
  "area-with-jibers-stores": { y: 760, size: 16.4, wrap: 14, dx: 8 },
  "corridors-of-time": { y: 348, size: 18.0, wrap: 16, kind: "tier" },
  "tzadkiels-ship-tender": { y: 628, size: 17.8, kind: "tier", dx: -8 },
};

// ── Fine-Grained Room Mapping for Macro-Level & Interior Starship Visits ────
const VISIT_ROOM_OVERRIDE = {
  "ns5-sev/starship-mast": "tzadkiels-ship-deck",
  "ns5-sev/starship-hierodules": "hierodules-stateroom",
  "ns5-sev/starship-mutiny": "narrow-room-starship",
  "ns5-sev/starship-return": "tzadkiels-quarters",
  "ns5-gunnie/starship-crevice": "gunnies-hiding-cranny",
  "ns5-gunnie/starship-parting": "chamber-of-tears",
  "ns5-burg/starship": "tzadkiels-ship-tender",
  "ns5-tzadkiel/starship-zak": "common-airshaft",
  "ns5-tzadkiel/captain-hall": "tzadkiels-quarters",
  "zak/ch13-tzadkiels-starship-2": "vivarium-and-cargo-holds",
  "zak/ch16-tzadkiels-starship": "tzadkiels-ship-deck",
  "purn/ch11-tzadkiels-starship": "workshop-chamber-starship",
  "purn/ch11-tzadkiels-starship-2": "tzadkiels-starship",
  "purn/ch16-tzadkiels-starship": "tzadkiels-ship-deck",
  "sidero/ch08-tzadkiels-starship": "vivarium-and-cargo-holds",
  "sidero/ch13-tzadkiels-starship-2": "vivarium-and-cargo-holds",
};

// ── Canonical Reading Tour Stop -> Starship Room Mapping ────────────────────
const TOUR_STOP_PLACE = {
  "tz-out/bowsprit": "tzadkiels-ship-deck",
  "tz-out/vivarium": "odds-and-ends-cargo-bay",
  "tz-out/hierodules": "hierodules-stateroom",
  "tz-out/idas": "severians-crew-cabin",
  "tz-out/gunnie": "gunnies-hiding-cranny",
  "tz-out/ambush": "tzadkiels-starship",
  "tz-out/raid": "narrow-room-starship",
  "tz-sail/breach": "tzadkiels-ship-deck",
  "tz-sail/voidfight": "tzadkiels-ship-rigging",
  "tz-sail/briah": "diadem-of-briah",
  "tz-ret/deck": "tzadkiels-ship-deck",
  "tz-ret/tzadkiel": "tzadkiels-quarters",
  "tz-ret/tears": "chamber-of-tears",
  "tz-ret/tender": "tzadkiels-ship-tender",
};

// ── Coordinated Archival Route & Tour Colors ────────────────────────────────
const ROUTE_TINT = {
  severian: "#b52b26",
  gunnie: "#b8741e",
  burgundofara: "#2c7894",
  zak: "#2f7d4c",
  tzadkiel: "#a87e1c",
  barbatus: "#267d74",
  famulimus: "#744c98",
  purn: "#b46224",
  sidero: "#386494",
  idas: "#a83d62",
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

// Follow the openings drawn in each bulkhead. At the landing between the
// upper and crew decks the stair gives way to a ladder on the forward wall.
const SHAFT_PATH = [
  [SHAFT_X, weather], [SHAFT_X, upper], [SHAFT_X + 32, upper + 16],
  [SHAFT_X + 32, 638], [SHAFT_X, crew], [SHAFT_X, holds],
];
const TENDER_PATH = [
  [SHAFT_X, weather], [L.sternTopX - 22, weather], [254, 466],
  [246, 548], [260, 610], [265, 638], [230, 676], points["tzadkiels-ship-tender"],
];
const RIGGING_PATH = [
  points["tzadkiels-ship-deck"], [section["tzadkiels-ship-rigging"].x - 6, weather - 9],
  points["tzadkiels-ship-rigging"],
];

function routeVia(a, b) {
  const [ax, ay] = points[a], [bx, by] = points[b];
  if (b === "tzadkiels-ship-rigging") return RIGGING_PATH;
  if (b === "diadem-of-briah") return [points[a], [ax - 8, 228], [bx + 92, by + 58], points[b]];
  if (b === "tender-cabin") return [points[a], points[b]];
  const deck = (y) => levels[y < L.t1Top ? 0 : y < L.t2Top ? 1 : y < L.t3Top ? 2 : 3];
  const from = deck(ay), to = b === "tzadkiels-ship-tender" ? weather : deck(by);
  const shaft = SHAFT_PATH.filter(([, y]) => y >= Math.min(from, to) && y <= Math.max(from, to));
  if (from > to) shaft.reverse();
  const path = [points[a], [ax, from]];
  if (from !== to) path.push(...shaft);
  if (b === "tzadkiels-ship-tender") path.push(...TENDER_PATH);
  else path.push([bx, to], points[b]);
  return path;
}

// Shorten the spline tangents on either side of a turn. Only bends belong
// in via, never a second copy of the stop at either end.
function bends(path) {
  const steps = [path[0]];
  for (const [x, y] of path.slice(1)) {
    const [px, py] = steps.at(-1);
    const length = Math.hypot(x - px, y - py);
    if (!length) continue;
    const n = Math.ceil(length / 36);
    for (let i = 1; i <= n; i++) {
      steps.push([Math.round(px + (x - px) * i / n), Math.round(py + (y - py) * i / n)]);
    }
  }
  if (steps.length === 2) return [steps[0].map((c, axis) => Math.round((c + steps[1][axis]) / 2))];
  return steps.slice(1, -1);
}

function buildPassages(books, ids, trial) {
  const walked = new Map();
  for (const { routes } of books) {
    for (const r of routes) {
      for (let i = 1; i < r.stops.length; i++) {
        const from = r.stops[i - 1], to = r.stops[i];
        const a = ids[from], b = ids[to];
        const key = [a, b].sort().join("/");
        if (walked.has(key)) continue;
        // Several itineraries leave the ship for the trial and rejoin it
        // later. A direct line between rooms would erase the voyage to Yesod.
        const gap = ["ns5-sev/deck", "ns5-gunnie/starship-parting", "ns5-tzadkiel/captain-hall"].includes(r.visits[i].id);
        const exterior = ["tzadkiels-ship-rigging", "diadem-of-briah", "tzadkiels-ship-tender"].includes(b);
        walked.set(key, gap
          ? { from, to, break: trial.name }
          : { from, to, via: bends(routeVia(a, b)), mode: exterior ? "starship" : "land" });
      }
    }
  }
  return [...walked.values()];
}

// ── Main Sheet Generator ─────────────────────────────────────────────────────
function generate(outBase) {
  const groupData = getGroup();
  const sheet = view;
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
      if (scopePlaceSet.has(cur) && cur in points) return cur;
      seen.add(cur);
      cur = groupData.byId.places.get(cur)?.within_id;
    }
    return null;
  };

  // 1. Build The Urth of the New Sun book: all 10 solo routes + all 3 canonical tours
  const [bookSpec] = sheetBooks(groupData, SHEET_ID);
  const src = buildSourceIndex(groupData, [], { autoAdd: true });
  const routes = [];

  // Expand the four itinerary summaries in place, keeping their original
  // visit addresses. The reading tours stay independently selectable.
  const tours = sheetTours(groupData, SHEET_ID);
  const tourStops = new Map(tours.flatMap((t) => t.stops.map((st) => [st.id, st])));
  const eventVisit = (key) => {
    const st = tourStops.get(key);
    const ev = groupData.byId.events.get(st.event_id);
    const entry = ev.note.split(/\s+/).length > 45 ? st : ev;
    return {
      id: "ns5-sev/" + st.id.split("/")[1],
      place: placeName(TOUR_STOP_PLACE[key]),
      label: st.label, locator: entry.locator, note: entry.note, refs: src.refs(entry.refs),
    };
  };
  const sceneVisit = (id, key) => {
    const scene = groupData.byId.scenes.get(key);
    const place = groupData.byId.places.get(scene.place_id);
    return {
      id, place: placeName(scene.place_id), label: sheet.wording.visit_labels[key] || scene.title,
      locator: scene.locator, note: place.note, refs: src.refs([...scene.refs, ...place.refs]),
    };
  };
  const extend = (v) => {
    switch (v.id) {
      case "ns5-sev/starship-mast":
        return [v, eventVisit("tz-out/vivarium"),
          sceneVisit("ns5-sev/crew", "scn-uns-arriving-in-crews-quarters-and"),
          sceneVisit("ns5-sev/menagerie", "scn-uns-comforting-the-shaggy-creature"),
          sceneVisit("ns5-sev/first-stateroom", "scn-uns-the-steward-announces-three-hierodules")];
      case "ns5-sev/starship-hierodules":
        return [v, sceneVisit("ns5-sev/gangway", "scn-uns-finding-the-dead-steward-and"),
          sceneVisit("ns5-sev/pen", "scn-uns-aftermath-in-the-shaggy-friends"),
          eventVisit("tz-out/idas"), sceneVisit("ns5-sev/shaft", "scn-uns-winged-creature-attack-and-airshaft"),
          eventVisit("tz-out/gunnie"), eventVisit("tz-out/ambush")];
      case "ns5-sev/starship-mutiny":
        return [v, sceneVisit("ns5-sev/stores", "scn-uns-dinner-on-jiber-stores-and"),
          eventVisit("tz-sail/breach"), eventVisit("tz-sail/voidfight"), eventVisit("tz-sail/briah")];
      case "ns5-sev/starship-return":
        return [eventVisit("tz-ret/deck"), v,
          sceneVisit("ns5-sev/new-stateroom", "scn-uns-stateroom-arrival-and-tzadkiels-explanations"),
          eventVisit("tz-ret/tears"), eventVisit("tz-ret/tender")];
      case "ns5-burg/starship":
        return [sceneVisit("ns5-burg/chamber", "scn-uns-hierodule-farewell-and-leaving-the"), v,
          sceneVisit("ns5-burg/tender-cabin", "scn-uns-cabin-night-with-burgundofara-and")];
      default: return [v];
    }
  };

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
      .flatMap(extend)
      .filter((v, i, all) => i === 0 || all[i - 1].place !== v.place);

    if (!visits.length) continue;
    routes.push({
      name: r.name,
      ...(r.major ? { major: true } : {}),
      ...(ROUTE_TINT[r.entity_id] ? { tint: ROUTE_TINT[r.entity_id] } : {}),
      ...(r.time ? { time: r.time } : {}),
      note: shortNote(r.note, 44),
      refs: [...new Set([...src.refs(r.refs), ...visits.flatMap((v) => v.refs)])],
      stops: visits.map((v) => v.place),
      visits,
    });
  }

  for (const tour of tours) {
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

  // 2. Printed room titles name the places behind the corresponding marks.
  const settlements = {}, details = {}, estimates = {};
  const titles = {}, shortIds = {};
  for (const pid of sheet.scope.place_ids) {
    const name = placeName(pid);
    const at = points[pid];
    const [, offset = [0, -14], minZoom = 16, kind = "illustrated"] = depths[pid];
    if (sheet.scope.estimate_place_ids.includes(pid)) estimates[name] = { at, minZoom };
    else if (sheet.scope.detail_place_ids.includes(pid)) details[name] = { at, minZoom, kind: "landmark", offset };
    else settlements[name] = { at, minZoom, kind, offset };
    if (titlesByPlace[pid]) {
      const { y, size, dx = 0, kind = "plain", wrap } = titlesByPlace[pid];
      const label = sheet.wording.place_labels[pid] || name;
      titles[label] = { at: [at[0] + dx, y], size, kind, ...(wrap ? { wrap } : {}) };
      shortIds[label] = pid;
    }
  }

  titles[sheet.name] = { at: [206, 54], size: 27, kind: "tier" };
  titles[sheet.title] = { at: [206, 80], size: 16.8, kind: "plain" };
  titles[sheet.author] = { at: [206, 100], size: 16.2, kind: "plain" };
  titles[say(sheet.axes.says)] = { at: [206, 126], size: 16.8, kind: "plain" };
  titles[say("scale-note")] = { at: [206, 147], size: 16.2, kind: "plain" };
  titles[say("sails")] = { at: [176, 224], size: 17.6, kind: "tier" };

  const regions = {};
  for (const rid of sheet.scope.region_ids || []) {
    const reg = groupData.byId.regions.get(rid);
    if (reg) regions[reg.name] = [20, 20, 1360, 920];
  }

  const places = { settlements, estimates, titles, details, regions };

  // Place the Diadem over the sails and trim the decks with the outer hull.
  const rawScene = K.group(
    drawCelestialField(points["first-sun-birth"]),
    drawMastsAndLightSails(section["tzadkiels-ship-deck"].x, section["tzadkiels-ship-rigging"].x),
    drawDiademPortal(points["diadem-of-briah"]),
    drawAftCorridorsAndTender(points["corridors-of-time"], points["tzadkiels-ship-tender"]),
    K.line([[280, 218], [314, 218]], 1.2, "guide"),
    drawStarshipHullBase(),
    drawInteriorDecks(section),
    drawStarshipHullArmor(),
  );
  const scene = tidy(lean(rawScene, { off: 0.22, under: 44 }));

  // Narrative markings belong to journeys, never to the reference drawing.
  if (scene.structures.some((s) => s.of) || scene.lines.some((l) => l.of)) {
    throw new Error(`${SHEET_ID}: reference cutaway must keep sOf = 0`);
  }
  if (Object.values(titles).some((t) => t.of)) {
    throw new Error(`${SHEET_ID}: reference cutaway must keep tOf = 0`);
  }

  // The sail currents and the routes between decks live on separate layers.
  const sailSys = groupData.byId.systems_and_motifs.get("sys-ns5-starship-sail-propulsion");
  const fore = section["tzadkiels-ship-rigging"].x;
  const main = section["tzadkiels-ship-deck"].x;
  const connVivarium = groupData.byId.connections.get("conn-starship-vivarium");

  const overlays = [
    {
      id: "solar-sail-propulsion",
      label: say("sails"),
      note: sailSys.textual_mechanics,
      defaultOn: false,
      kind: "current",
      color: "#b07b20",
      polygons: [
        // Radiation-wind light-pressure envelope sweeping across the three bowed silver light-sail arrays
        {
          points: [
            [fore + 36, 78], [944, 69], [main, 42], [456, 68],
            [388, 224], [412, 366], [648, 372], [964, 372],
            [1210, 362], [1230, 302], [1140, 182],
          ],
          opacity: 0.14,
          hatch: "diag",
          smooth: true,
        },
      ],
      lines: [
        // Keep the rays clear of the title beneath the sun.
        ...[112, 212, 318].map((y) => ({
          points: [
            points["first-sun-birth"], [1152, 84 + (y - 112) / 7],
            [1104, 92 + (y - 112) / 2], [fore, y], [main, y], [456, y + 8],
          ],
          width: 2.3, smooth: true,
        })),
      ],
      markers: [
        { at: points["first-sun-birth"], r: 5.0, kind: "star" },
      ],
    },
    {
      id: "airshaft-and-deck-transit",
      label: sheet.wording.place_labels["common-airshaft"].replace(/ .+/, (tail) => tail.toLowerCase()),
      note: connVivarium.note,
      defaultOn: false,
      kind: "route",
      color: "#2a6e68",
      lines: [
        { points: SHAFT_PATH, width: 2.5 },
        ...[
          ["tzadkiels-quarters", "gangway-outside-old-stateroom"],
          ["tzadkiels-ship-infirmary", "workshop-chamber-starship"],
          ["tzadkiels-ship-vivarium", "area-with-jibers-stores"],
        ].map(([a, b]) => ({ points: [points[a], points[b]], width: 2.1 })),
        { points: TENDER_PATH, width: 2, dash: [5, 3] },
      ],
      markers: levels.map((y) => ({ at: [SHAFT_X, y], r: 4.5, kind: y === weather ? "portal" : "junction" })),
    },
  ];

  const geography = {
    chart: "elevation",
    horizon: 960,
    allEstimated: sheet.all_estimated,
    overlays,
    structures: scene.structures,
    lines: scene.lines,
    note: sheet.note,
    sources: resolveCitations(groupData, sheet.sources),
  };

  tagSheet(groupData, SHEET_ID, { geography, places, books });
  Object.assign(places.ids, shortIds);
  tellNames(groupData, SHEET_ID, places, books);
  const passages = buildPassages(books, places.ids, groupData.byId.events.get("sc-yesod-trial"));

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
    [34, 20, 344, 146], // Museum title plaque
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
