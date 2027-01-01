#!/usr/bin/env node
// Pure visual cartographic renderer for Tier 2 canonical city map: `solar-nessus`
// (Nessus & the Citadel, standard 3).
// Resting plate renders ONLY the timeless reference urban survey (River Gyoll, bridges,
// Citadel starship-hull towers & curtain wall, Botanic Gardens faceted crystal tholus,
// road-carved organic urban blocks, streets, faceted black Wall of Nessus, compass, plaque & key).
// Every solo character journey, 4 canonical character_groups, and 3 tours layer dynamically
// from books/*.json and passages.json. All facts load strictly from sources/solar-cycle/.
"use strict";

const path = require("node:path");
const { weigh } = require("../../kit/write");
const { sheetWords, tagSheet, tellNames, placeTier } = require("../../kit/source");
const {
  getGroup,
  resolveSheetDir,
  buildSourceIndex,
  scopeFilter,
  sheetBooks,
  sheetTours,
  writeCompactJSON,
  writeStage,
  curly,
  shortLabel,
  shortNote,
} = require("./common");
const G = require("./nessus-geo");

const SHEET_ID = "solar-nessus";

// Distinct, high-contrast dynamic route palette keyed by traveler/group/tour id
const ROUTE_TINT = {
  // Solo characters
  severian: "#8c1d18",
  dorcas: "#1f6f73",
  agia: "#8a366b",
  agilus: "#5a324e",
  "dr-talos": "#b36b17",
  baldanders: "#3f4e6b",
  jolenta: "#bd5838",
  thecla: "#6e468a",
  roche: "#5c4a32",
  triskele: "#3d7a47",
  "citadel-barbican-garrison": "#4e5c6b",
  ymar: "#2a5d8a",
  "captain-hadelin": "#265a6e",
  valeria: "#4c7a52",
  eata: "#7a5230",
  // Character groups
  "nessus-torturers-guild": "#6b231e",
  "nessus-exile-road": "#7c3264",
  "nessus-talos-troupe": "#a86214",
  "nessus-typhon-and-flood": "#214f73",
  // Guided tours
  "nessus-exile-walk": "#9c2620",
  "nessus-autarch-return": "#235c5a",
  "nessus-two-ages": "#3d4c7a",
};

// Resting labels move with the places they name.
const REST_TITLES = {
  // Major districts, river, wall & stronghold (>= 17u)
  nessus: { offset: [-44, 0], size: 19.5, kind: "polity" },
  "citadel-of-nessus": { offset: [16, 118], size: 18.5, kind: "polity" },
  "wall-of-nessus": { offset: [42, -44], size: 18, kind: "polity", angle: -7 },
  "southern-ruins-of-nessus": { offset: [-44, 37], size: 17, kind: "region", wrap: 16 },
  "algedonic-quarter": { offset: [-126, 22], size: 17, kind: "region", wrap: 12 },
  "botanic-gardens": { offset: [-19, -58], size: 17, kind: "plain", wrap: 8 },
  "sanguinary-field": { offset: [-80, 2], size: 17, kind: "plain" },

  // Major named Citadel towers, precincts & city landmarks (>= 15u)
  "matachin-tower": { offset: [-96, -35], size: 15.6, kind: "plain" },
  "illuminated-bridge": { offset: [-69, -47], size: 15.5, kind: "plain", wrap: 18 },
  "old-yard": { offset: [1, 28], size: 15, kind: "plain" },
  "great-keep": { offset: [-4, -22], size: 15, kind: "plain" },
  "bear-tower": { offset: [-76, 8], size: 15.5, kind: "plain" },
  "witches-keep": { offset: [32, -50], size: 15.5, kind: "plain" },
  "atrium-of-time": { offset: [-6, 44], size: 15, kind: "plain", wrap: 10 }, // INSIDE Citadel wall!
  "citadel-library": { offset: [104, -46], size: 15.5, kind: "plain", wrap: 16 },
  "citadel-necropolis": { offset: [-12, -38], size: 16, kind: "plain" },
  "house-azure": { offset: [-12, 32], size: 15.8, kind: "plain" },
  "cathedral-of-nessus": { offset: [74, 32], size: 15.5, kind: "plain", wrap: 18 },
  "blue-dimarchi-fortress": { offset: [-110, 20], size: 15, kind: "plain", wrap: 22 },
  "piteous-gate": { offset: [0, -36], size: 16.5, kind: "polity" },
  "beech-copse-camp": { offset: [-26, 43], size: 15.5, kind: "plain" },
  "inn-of-lost-loves": { offset: [-72, 14], size: 15.5, kind: "plain" },
  "ctesiphons-cross": { offset: [62, -26], size: 15.5, kind: "plain" },
  "rag-shop": { offset: [8, 34], size: 15.5, kind: "plain" },
  "western-nessus-inn": { offset: [-31, 43], size: 15.5, kind: "plain" },
  "cathedral-of-the-pelerines": { offset: [-92, 0], size: 15.5, kind: "plain", wrap: 16 },
  "gates-of-sorrowing-and-praise": { offset: [0, 32], size: 15.5, kind: "plain" },
};

// Minor details appear with magnification.
const DETAIL_ZOOM = {
  "citadel-river-steps": [2.1, "port", [12, 12]],
  "western-bartizan": [2.3, "fort", [-12, -10]],
  "hill-outside-nessus": [2.0, "landmark", [-12, 10]],
  "hall-of-justice-steps": [3.2, "landmark", [12, -10]],
  "agiluss-scaffold": [3.2, "landmark", [-12, 12]],
  "water-way": [1.75, "port", [14, 12]],
  "adamnian-steps": [1.75, "pass", [-12, 14]],
  "ancient-pier-southern-nessus": [1.7, "port", [12, 8]],
  "grand-court": [1.95, "landmark", [0, 14]],
  barbican: [1.9, "fort", [-12, -12]],
  "broken-court": [2.05, "ruin", [0, -10]],
  "bitter-gate": [2.1, "fort", [12, -10]],
  "corpse-door": [2.05, "pass", [-12, -8]],
  "matachin-oubliette": [2.2, "ruin", [10, 8]],
  "theclas-cell": [2.35, "landmark", [10, 4]],
  "bell-keep": [2.1, "fort", [12, 8]],
  "jungle-garden": [2.15, "landmark", [-12, -10]],
  "garden-of-endless-sleep": [2.15, "landmark", [-12, 23]],
  "argosy-street": [1.85, "town", [-10, 10]],
};

// Tour stop -> real scoped place ID (expanded Book 2 tour to 4 canonical upriver-to-throne stops!)
const TOUR_STOP_PLACE = {
  "nes-ns1/necropolis": "citadel-necropolis",
  "nes-ns1/atrium": "atrium-of-time",
  "nes-ns1/thecla": "matachin-tower",
  "nes-ns1/gardens": "botanic-gardens",
  "nes-ns1/wall": "piteous-gate",
  "nes-ns4/pier": "ancient-pier-southern-nessus",
  "nes-ns4/gyoll": "gyoll-river",
  "nes-ns4/matachin": "matachin-tower",
  "nes-ns4/atrium": "atrium-of-time",
  "nes-ns5/conciliator": "matachin-tower",
  "nes-ns5/sunken": "citadel-necropolis",
};

// Sheet wording prepared for the visits with short source notes.
const NOTE_POLISH_KEY = {
  "severian/ch37-living-edge-of-nessus": "note-exiting-necropolis",
  "severian/ch37-gyoll-river": "note-dipping-lugger",
  "severian/ch38-citadel-of-nessus": "note-retracing-footprints",
  "citadel-barbican-garrison/ch33-citadel-of-nessus": "note-barbican-scuffle",
  "ymar/ch37-matachin-tower": "note-ymar-food",
  "eata/ch46-smuggling-site-south-of-citadel-hill": "note-eata-account",
};

function cleanVisitNote(rawNote) {
  let text = String(rawNote || "").trim();
  // Strip templated "Character at Place (Ch. X, p. Y):" prefixes cleanly
  text = text.replace(/^[^:]{3,115}\bat\s+[^:]{2,95}:\s*/i, "");
  text = text.replace(/\s*\(Ch\.\s*\d+[^)]*\)/gi, "");
  text = text.replace(/\bdossiers\b/g, "files").replace(/\bdossier\b/g, "file");
  text = text.replace(/\*([^*]+)\*/g, "$1");
  text = curly(text);
  if (text && /^[a-z]/.test(text)) text = text[0].toUpperCase() + text.slice(1);
  return shortNote(text, 42);
}

function cleanVisitLabel(rawLabel, visitId, say) {
  let text = curly(String(rawLabel || "").trim()).replace(/\*([^*]+)\*/g, "$1");
  const overrides = {
    "citadel-barbican-garrison/ch33-citadel-of-nessus": say("label-scuffle"),
    "severian/ch37-living-edge-of-nessus": say("label-squalid-streets"),
    "severian/ch38-citadel-of-nessus": say("label-dark-maze"),
    "ymar/ch37-matachin-tower": say("label-ymar-corridor"),
    "ns1-talos/piteous-gate": say("label-fourth-passage"),
    "ymar/ch36-matachin-tower": say("label-departure"),
    "eata/ch46-matachin-tower": say("label-departure"),
    "captain-hadelin/ch37-matachin-tower": say("label-hadelin-corridor"),
  };
  if (visitId && overrides[visitId]) text = overrides[visitId];
  if (text && /^[a-z]/.test(text)) text = text[0].toUpperCase() + text.slice(1);
  return shortLabel(text);
}

const isBoilerplateStyle = (note) => /^[^:]{3,115}\bat\s+[^:]{2,95}:/i.test(String(note || ""));

function buildNessusSpec() {
  const groupData = getGroup();
  const sheet = groupData.sheets[SHEET_ID];
  const { say } = sheetWords(groupData, SHEET_ID);
  const geoSrc = buildSourceIndex(groupData, sheet.sources);

  const scopedPlaces = scopeFilter(groupData.geography.places, sheet.scope.place_ids);
  const scopedConns = scopeFilter(groupData.geography.connections, sheet.scope.connection_ids);
  const scopedRegions = scopeFilter(groupData.geography.regions, sheet.scope.region_ids);
  const placeById = new Map(scopedPlaces.map((p) => [p.id, p]));

  // Clean <=7-word display caption for the southern pier while preserving canonical place id mapping!
  const pierDisplayName = curly(say("ancient-pier-name"));
  const nameOf = (pid) => (pid === "ancient-pier-southern-nessus" ? pierDisplayName : curly(placeById.get(pid).name));

  const projectPlace = (pid) => {
    const seen = new Set();
    let cur = pid;
    while (cur && !seen.has(cur)) {
      if (G.SPOT[cur]) return cur;
      seen.add(cur);
      cur = groupData.byId.places.get(cur)?.within_id;
    }
    return null;
  };

  const rawBooks = sheetBooks(groupData, SHEET_ID);
  const visitedIds = new Set();
  const breakByRouteLeg = new Map();

  const books = rawBooks.map((bk, bIdx) => {
    const bSrc = buildSourceIndex(groupData);
    const routes = [];

    for (const r of bk.routes) {
      const mapped = [];
      let hadOutGap = false;
      for (const v of r.visits) {
        const pid = projectPlace(v.place_id);
        if (!pid) {
          if (mapped.length) hadOutGap = true;
          continue;
        }
        mapped.push({
          ...v,
          pid,
          place: nameOf(pid),
          afterGap: hadOutGap,
        });
        hadOutGap = false;
      }

      const dedup = [];
      for (const v of mapped) {
        if (dedup.length && dedup.at(-1).pid === v.pid) {
          const prev = dedup.at(-1);
          if (isBoilerplateStyle(prev.note) && !isBoilerplateStyle(v.note)) {
            dedup[dedup.length - 1] = { ...v, afterGap: prev.afterGap || v.afterGap };
          }
          continue;
        }
        dedup.push(v);
      }
      if (!dedup.length) continue;

      const visits = dedup.map((v) => {
        visitedIds.add(v.pid);
        const vid = v.id.replaceAll("_", "-");
        return {
          id: vid,
          place: v.place,
          label: cleanVisitLabel(v.label || v.place, vid, say),
          locator: v.locator,
          note: NOTE_POLISH_KEY[vid] ? say(NOTE_POLISH_KEY[vid]) : cleanVisitNote(v.note),
          refs: bSrc.refs(v.refs),
        };
      });

      const rName = curly(r.name);
      for (let i = 1; i < dedup.length; i++) {
        const prev = dedup[i - 1], cur = dedup[i];
        const key = `${bIdx}|${rName}|${prev.place}->${cur.place}`;
        if (cur.break) breakByRouteLeg.set(key, curly(cur.note));
        else if (bk.work_id === "urth-of-the-new-sun" && r.key === "severian") {
          if (prev.pid === "gyoll-river" && cur.pid === "nessus") breakByRouteLeg.set(key, curly(say("break-ns5-alcyone-saltus")));
          if (prev.pid === "matachin-tower" && cur.pid === "wall-of-nessus") breakByRouteLeg.set(key, curly(say("break-ns5-typhon-to-flood")));
        } else if (bk.work_id === "urth-of-the-new-sun" && r.key === "captain-hadelin") {
          if (prev.pid === "gyoll-river" && cur.pid === "matachin-tower") breakByRouteLeg.set(key, curly(say("break-ns5-hadelin-saltus")));
        } else if (bk.work_id === "shadow-of-the-torturer" && r.key === "triskele") {
          if (prev.pid === "matachin-tower" && cur.pid === "beech-copse-camp") breakByRouteLeg.set(key, curly(say("break-ns1-triskele-eidolon")));
        }
      }

      const routeRefs = [...new Set([...bSrc.refs(r.refs || []), ...visits.flatMap((v) => v.refs)])];
      const rNote = cleanVisitNote(r.note || visits[0]?.note || "");
      routes.push({
        name: rName,
        ...(r.major ? { major: true } : {}),
        tint: ROUTE_TINT[r.key] || "#2c5a7a",
        ...(r.time ? { time: r.time } : {}),
        ...(rNote ? { note: rNote } : {}),
        refs: routeRefs,
        stops: visits.map((v) => v.place),
        visits,
      });
    }

    const tours = sheetTours(groupData, SHEET_ID, bk.work_id);
    for (const tour of tours) {
      const visits = tour.stops.map((s) => {
        const pid = TOUR_STOP_PLACE[s.id];
        if (!pid || !placeById.has(pid)) throw Error(`${SHEET_ID}: tour stop ${s.id} has no scoped place`);
        visitedIds.add(pid);
        const ev = s.event_id ? groupData.byId.events.get(s.event_id) : null;
        return {
          id: s.id,
          place: nameOf(pid),
          label: cleanVisitLabel(s.label || ev?.name || nameOf(pid), s.id, say),
          locator: s.locator || ev?.locator,
          note: cleanVisitNote(s.note || ev?.note || ""),
          refs: bSrc.refs(s.refs || ev?.refs || []),
        };
      });
      const tName = curly(tour.name);
      if (tour.id === "nessus-two-ages" && visits.length >= 2) {
        breakByRouteLeg.set(`${bIdx}|${tName}|${visits[0].place}->${visits[1].place}`, curly(say("break-ns5-tour-two-ages")));
      }
      routes.push({
        name: tName,
        ...(tour.major ? { major: true } : {}),
        tint: ROUTE_TINT[tour.id] || "#5a3240",
        note: cleanVisitNote(tour.note),
        refs: [...new Set(visits.flatMap((v) => v.refs))],
        stops: visits.map((v) => v.place),
        visits,
      });
    }

    return {
      work_id: bk.work_id,
      title: bk.title,
      ...(bk.series ? { series: bk.series } : {}),
      unit: bk.unit || "book",
      limits: bk.limits,
      sources: bSrc.list,
      routes,
      _bSrc: bSrc,
    };
  });

  // Build settlements, estimates, details, within, and titles
  const settlements = {};
  const estimates = {};
  const details = {};
  const titles = {};
  const within = {};
  const coordByName = new Map();

  for (const p of scopedPlaces) {
    const at = G.SPOT[p.id];
    if (!at) throw Error(`${SHEET_ID}: missing SPOT for ${p.id}`);
    const pname = nameOf(p.id);
    const tier = placeTier(sheet, p.id);
    const isRestTitled = Object.hasOwn(REST_TITLES, p.id);
    const isVisited = visitedIds.has(p.id);
    const det = DETAIL_ZOOM[p.id];

    if (tier === "estimate") {
      estimates[pname] = isRestTitled ? { at, minZoom: 16 } : at;
      coordByName.set(pname, at);
    } else if (!isVisited) {
      const [mz, dKind, off] = det || [16, "landmark", [10, 4]];
      details[pname] = { at, minZoom: isRestTitled ? 16 : mz, kind: dKind, offset: off };
      coordByName.set(pname, at);
    } else {
      const kindMap = { region: "city", detail: "landmark", fort: "fortress", bridge: "landmark" };
      const validKind = new Set(["capital", "city", "town", "village", "fortress", "port", "ruin", "temple", "camp", "pass", "battlefield", "landmark", "cross", "illustrated"]);
      const rawKind = det?.[1] || p.kind || "landmark";
      const mappedKind = kindMap[rawKind] || rawKind;
      const k = isRestTitled ? "illustrated" : (validKind.has(mappedKind) ? mappedKind : "landmark");
      settlements[pname] = {
        at,
        offset: det?.[2] || [10, 4],
        minZoom: isRestTitled ? 16 : (det?.[0] ?? 1.85),
        kind: k,
      };
      coordByName.set(pname, at);
    }

    if (isRestTitled) {
      const spec = REST_TITLES[p.id];
      titles[pname] = {
        at: [at[0] + spec.offset[0], at[1] + spec.offset[1]],
        size: spec.size,
        kind: spec.kind,
        ...(spec.angle !== undefined ? { angle: spec.angle } : {}),
        ...(spec.wrap !== undefined ? { wrap: spec.wrap } : {}),
      };
    }
  }

  // Collapse only short moves within a building or garden. Keep street
  // approaches such as the walk from the pier to the ruins.
  for (const p of scopedPlaces) {
    if (!p.within_id) continue;
    if (!["matachin-tower", "matachin-oubliette", "botanic-gardens"].includes(p.within_id)) continue;
    const parent = placeById.get(p.within_id);
    if (!parent || parent.id === p.id) continue;
    const cname = nameOf(p.id), pname = nameOf(parent.id);
    const childOk = Object.hasOwn(settlements, cname) || Object.hasOwn(estimates, cname);
    const parentOk = Object.hasOwn(settlements, pname) || Object.hasOwn(estimates, pname);
    if (childOk && parentOk) within[cname] = pname;
  }

  // Curved River Gyoll label placed cleanly along wide open southern river bend
  titles[curly(say("river-label"))] = {
    at: [350, 816],
    size: 18,
    kind: "river",
    along: [[266, 864], [334, 824], [404, 784], [452, 756]],
  };

  // Title Plaque (open NW corner outside faceted Wall)
  const [tx, ty, tw] = G.TITLE_BOX;
  const tm = Math.round(tx + tw / 2);
  titles[curly(say("title-main"))] = { at: [tm, ty + 38], size: 22.5, kind: "polity" };
  titles[curly(say("title-series"))] = { at: [tm, ty + 68], size: 15.5, kind: "plain" };
  titles[curly(say("scale-note"))] = { at: [tm, ty + 98], size: 15, kind: "plain" };

  // Reference-only Honest Survey Key (open NE corner outside faceted Wall)
  const [kx, ky, kw] = G.KEY_BOX;
  const kMid = Math.round(kx + kw / 2);
  titles[curly(say("key-heading"))] = { at: [kMid, ky + 23], size: 15.5, kind: "polity" };
  titles[curly(say("key-wall"))] = { at: [kx + 130, ky + 44], size: 15, kind: "plain" };
  titles[curly(say("key-tower"))] = { at: [kx + 130, ky + 65], size: 15, kind: "plain" };
  titles[curly(say("key-glass"))] = { at: [kx + 130, ky + 86], size: 15, kind: "plain" };
  titles[curly(say("key-est"))] = { at: [kx + 130, ky + 107], size: 15, kind: "plain" };

  const land = G.buildLand();
  const scene = G.buildScene();
  const router = G.buildRouter(land);

  // 4 canonical character_groups
  const groupRoutesPerBook = books.map(() => []);
  const itinById = groupData.byId.itineraries;
  const GROUP_STOPS = {
    "nessus-torturers-guild": {
      "shadow-of-the-torturer": ["citadel-river-steps", "citadel-necropolis", "matachin-tower", "bear-tower", "citadel-of-nessus", "house-azure"],
      "citadel-of-the-autarch": ["southern-ruins-of-nessus", "gyoll-river", "citadel-of-nessus", "matachin-tower", "atrium-of-time"],
    },
    "nessus-exile-road": {
      "shadow-of-the-torturer": ["rag-shop", "cathedral-of-the-pelerines", "botanic-gardens", "inn-of-lost-loves", "sanguinary-field", "blue-dimarchi-fortress", "hill-outside-nessus", "beech-copse-camp", "piteous-gate"],
    },
    "nessus-talos-troupe": {
      "shadow-of-the-torturer": ["western-nessus-inn", "beech-copse-camp", "piteous-gate"],
    },
    "nessus-typhon-and-flood": {
      "urth-of-the-new-sun": ["gyoll-river", "nessus", "citadel-of-nessus", "matachin-tower", "wall-of-nessus", "citadel-necropolis"],
    },
  };

  for (const grp of sheet.character_groups || []) {
    books.forEach((bk, bIdx) => {
      const routeNamesInBook = new Set(bk.routes.map((r) => r.name));
      const members = [];
      for (const itId of grp.itinerary_ids || []) {
        const it = itinById.get(itId);
        if (!it || it.work_id !== bk.work_id) continue;
        const cname = curly(it.name);
        if (routeNamesInBook.has(cname) && !members.includes(cname)) members.push(cname);
      }
      if (members.length < 2) return;
      const stopIds = GROUP_STOPS[grp.id]?.[bk.work_id];
      if (!stopIds?.length) return;
      const stops = stopIds.map(nameOf);
      const memberRoutes = bk.routes.filter((r) => members.includes(r.name));
      const refs = [...new Set(memberRoutes.flatMap((r) => r.refs))];
      const gLabel = curly(grp.label);
      if (grp.id === "nessus-typhon-and-flood") {
        breakByRouteLeg.set(`${bIdx}|${gLabel}|${nameOf("matachin-tower")}->${nameOf("wall-of-nessus")}`, curly(say("break-ns5-typhon-to-flood")));
        breakByRouteLeg.set(`${bIdx}|${gLabel}|${nameOf("gyoll-river")}->${nameOf("nessus")}`, curly(say("break-ns5-alcyone-saltus")));
      }
      groupRoutesPerBook[bIdx].push({
        name: gLabel,
        ...(grp.entity_id ? { entity_id: grp.entity_id } : {}),
        tint: ROUTE_TINT[grp.id] || "#5a4638",
        note: cleanVisitNote(grp.note),
        refs: refs.length ? refs : [0],
        stops,
        members,
      });
    });
  }

  const regions = {};
  const frames = {
    "citadel-of-nessus": [720, 452, 620, 338],
    "nessus-and-gyoll": [104, 90, 1236, 850],
  };
  for (const reg of scopedRegions) regions[curly(reg.name)] = frames[reg.id];
  regions[say("region-botanic")] = [240, 344, 580, 294];
  regions[say("region-wall")] = [92, 66, 850, 324];
  regions[say("region-ruins")] = [132, 636, 1126, 304];

  // Passages follow the same gates and bridges as the street plan.
  const connByPair = new Map();
  for (const c of scopedConns) {
    const f = nameOf(c.from_id || c.from) || curly(c.from);
    const t = nameOf(c.to_id || c.to) || curly(c.to);
    connByPair.set(`${f}->${t}`, c);
    if (!c.directed && !connByPair.has(`${t}->${f}`)) connByPair.set(`${t}->${f}`, c);
  }

  const passages = [];
  const coveredDefault = new Set();
  const coveredNamed = new Set();

  const allRoutesWithBook = [];
  books.forEach((bk, bIdx) => {
    for (const r of bk.routes) allRoutesWithBook.push([bIdx, r]);
    for (const r of groupRoutesPerBook[bIdx]) allRoutesWithBook.push([bIdx, r]);
  });

  const breakMap = new Map();
  for (const [bIdx, r] of allRoutesWithBook) {
    for (let i = 1; i < r.stops.length; i++) {
      const from = r.stops[i - 1], to = r.stops[i];
      if (from === to) continue;
      const brk = breakByRouteLeg.get(`${bIdx}|${r.name}|${from}->${to}`);
      if (brk) {
        const k = `${from}->${to}||${brk}`;
        if (!breakMap.has(k)) breakMap.set(k, { from, to, brk, names: new Set() });
        breakMap.get(k).names.add(r.name);
        coveredNamed.add(`${r.name}|${from}->${to}`);
      }
    }
  }
  for (const { from, to, brk, names } of breakMap.values()) {
    passages.push({ from, to, directed: true, break: brk, names: [...names] });
  }

  // The walk inland from the pier precedes the return up Gyoll. Include
  // both legs of the lugger trip, whose inland destination is the inn.
  const waterLegs = [
    ["ancient-pier-southern-nessus", "gyoll-river"],
    ["southern-ruins-of-nessus", "gyoll-river"],
    ["gyoll-river", "inn-of-lost-loves"],
    ["inn-of-lost-loves", "southern-ruins-of-nessus"],
  ].map((pair) => pair.map(nameOf));
  for (const [, r] of allRoutesWithBook) {
    for (let i = 1; i < r.stops.length; i++) {
      const from = r.stops[i - 1], to = r.stops[i];
      if (from === to) continue;
      if (coveredNamed.has(`${r.name}|${from}->${to}`)) continue;
      const fwd = `${from}->${to}`, rev = `${to}->${from}`;
      if (coveredDefault.has(fwd)) continue;

      const conn = connByPair.get(fwd);
      const isRiver = conn?.mode === "river" || waterLegs.some((leg) => leg.includes(from) && leg.includes(to));
      const mode = conn?.mode === "portal" ? "portal" : isRiver ? "river" : "land";
      const a = coordByName.get(from), b = coordByName.get(to);
      const via = isRiver ? router.riverWay(a, b) : router.walk(a, b);
      passages.push({ from, to, mode, via });
      coveredDefault.add(fwd);
      coveredDefault.add(rev);
    }
  }

  const geography = {
    chart: "land",
    survey: true,
    allEstimated: true,
    climate: "south",
    symbolScale: 0.72,
    note: sheet.note,
    sources: geoSrc.list,
    structures: scene.structures,
    lines: scene.lines,
  };

  const places = { settlements, estimates, details, titles, within, regions };
  const cleanBooks = books.map(({ work_id, _bSrc, ...rest }) => rest);
  tagSheet(groupData, SHEET_ID, { geography, places, books: cleanBooks });
  // Map shortened pier display caption back to its canonical place id & refresh places.about!
  places.ids[pierDisplayName] = "ancient-pier-southern-nessus";
  tellNames(groupData, SHEET_ID, places, cleanBooks);
  // Append character_groups after tagSheet (tagSheet validates solo routes & tours)
  cleanBooks.forEach((bk, bIdx) => {
    bk.routes.push(...groupRoutesPerBook[bIdx]);
  });

  const bookFiles = ["book-01.json", "book-02.json", "book-03.json"];
  const map = {
    version: 1,
    standard: 3,
    tier: sheet.tier || "atlas",
    id: SHEET_ID,
    name: sheet.name,
    title: sheet.title,
    author: sheet.author,
    category: sheet.category,
    layout: "urban",
    preview: [0, 0, 1400, 960],
    geography: "geography.json",
    land: "land.json",
    places: "places.json",
    passages: "passages.json",
    books: bookFiles,
  };

  return { map, geography, land, places, passages, books: cleanBooks, bookFiles };
}

function generate(outBase) {
  const built = buildNessusSpec();
  const dir = resolveSheetDir(SHEET_ID, outBase);
  writeCompactJSON(path.join(dir, "map.json"), built.map);
  writeCompactJSON(path.join(dir, "geography.json"), built.geography);
  writeCompactJSON(path.join(dir, "land.json"), built.land);
  writeCompactJSON(path.join(dir, "places.json"), built.places);
  writeCompactJSON(path.join(dir, "passages.json"), built.passages);
  built.bookFiles.forEach((file, i) => {
    writeCompactJSON(path.join(dir, file), built.books[i]);
  });
  writeStage(dir, "live");
  return { dir, ...weigh(path.join(dir, "map.json")) };
}

if (require.main === module) {
  const outArg = process.argv.indexOf("--out") >= 0 ? process.argv[process.argv.indexOf("--out") + 1] : undefined;
  const res = generate(outArg);
  console.log(`${SHEET_ID}: ${(res.bytes / 1024).toFixed(1)} of ${(res.limit / 1024).toFixed(0)} KiB -> ${res.dir}`);
}

module.exports = { generate, buildNessusSpec };
