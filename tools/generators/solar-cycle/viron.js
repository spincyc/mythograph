#!/usr/bin/env node
// Pure visual cartographic renderer for solar-viron (Viron & Lake Limna, standard: 3).
// Reference-only engraved urban survey: timeless topography, Palatine Hill terraces,
// Viron's 45-degree diagonal street grid slashed east-west by Sun Street, Limna's
// horseshoe shore, Lake Limna, and monumental architectural footprints.
// ZERO baked character routes, ZERO story figures, ZERO route owners (K.belongs).
// All literary prose, itineraries, visits, tours, character groups, and citations
// load strictly from sources/solar-cycle/ via tools/generators/solar-cycle/common.js.
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const zlib = require("node:zlib");
const { tidy, weigh } = require("../../kit/write");
const { dist } = require("../../kit/shapes");
const { renderThumbSVG } = require("../../build");
const { compile } = require("../../data");
const { sheetWords, tagSheet, tellNames } = require("../../kit/source");
const labels = require("../../../atlas/render/labels");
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
  shortNote,
} = require("./common");
const G = require("./viron-geo");
const { buildScene } = require("./viron-art");

const SHEET_ID = "solar-viron";
const { AT, TITLE_BOX, COMPASS_AT } = G;

// Cohesive dynamic route tints keyed by semantic traveler_id / character group / tour
const TRAVELER_TINT = {
  "patera-silk": "#9c2824",
  silkhorn: "#9c2824",
  oreb: "#4c4340",
  "maytera-marble": "#265c7a",
  "maytera-rose": "#7d3c68",
  "maytera-mint": "#246b50",
  "patera-incus": "#6a4c28",
  "prolocutor-quetzal": "#53346e",
  auk: "#a85c1b",
  orchid: "#b3446c",
  chenille: "#1f7872",
  hyacinth: "#8f3255",
  blood: "#6e1f27",
  musk: "#5f5236",
  "captain-serval": "#365070",
  "generalissimo-oosik": "#4e5c30",
  "corporal-hammerstone": "#54636e",
  "generalissimo-siyuf": "#80342e",
  pig: "#6f4e2d",
  hound: "#3c694a",
  olivine: "#4f6b82",
  "calde-bison": "#7d5b20",
};

const GROUP_TINT = {
  "viron-clergy-chapter": "#8a2b28",
  "viron-orchids-flash": "#9c4d24",
  "viron-blood-guard-trivigaunte": "#3a4f66",
  "viron-darkday-returners": "#2e644a",
};

const TOUR_TINT = {
  "viron-nightside-walk": "#7f2c26",
  "viron-limna-descent": "#1e5c78",
  "viron-palatine-uprising": "#8c541a",
  "viron-exodus-streets": "#4a3d73",
  "viron-darkday-ghosts": "#2c664a",
};

// Canonical tour stop -> mapped Viron place_id (100% grounded in sources/solar-cycle/)
const TOUR_STOP_PLACE = {
  "vir-ls1/sunstreet": "sun-street-manteion",
  "vir-ls1/villa": "bloods-villa",
  "vir-ls1/orchid": "orchids-yellow-house",
  "vir-ls2/shrine": "shrine-of-scylla",
  "vir-ls2/rose": "lake-limna",
  "vir-ls3/alambrera": "the-alambrera",
  "vir-ls3/palatine": "caldes-palace",
  "vir-ls4/alameda": "the-alameda",
  "vir-ls4/chapel": "prolocutors-palace",
  "vir-ss3/endroad": "endroad",
  "vir-ss3/palace": "caldes-palace",
};

const BOOK_FILES = {
  "nightside-the-long-sun": "ls1-nightside.json",
  "lake-of-the-long-sun": "ls2-lake.json",
  "calde-of-the-long-sun": "ls3-calde.json",
  "exodus-from-the-long-sun": "ls4-exodus.json",
  "return-to-the-whorl": "ss3-return.json",
};

// ── Resting Engraved Titles (>= 15u at rest; major districts/landmarks >= 17u) ─
// Every place title here matches its exact canonical name in sources/solar-cycle/geography.json
// so tagSheet/tellNames binds it into places.ids and places.about automatically!
const REST_PLACE_TITLES = {
  // Macro quarters & water
  viron: { offset: [-61, 2], size: 23, kind: "polity" },
  "the-palatine": { offset: [-14, -98], size: 20, kind: "polity" },
  "lake-limna": { offset: [46, 56], size: 24, kind: "sea" },

  // Major landmarks at rest (wide breathing air, clear of Palatine hachures & roads!)
  "grand-manteion": { offset: [2, 44], size: 16, kind: "plain" },
  "caldes-palace": { offset: [82, -70], size: 16.5, kind: "plain" },
  "prolocutors-palace": { offset: [-90, -20], size: 16.5, kind: "plain" },
  "the-juzgado": { offset: [-56, -18], size: 17.5, kind: "plain" },
  ermines: { offset: [-80, -8], size: 16.5, kind: "plain" },
  "the-alambrera": { offset: [2, 46], size: 17.5, kind: "plain" },
  "viron-market": { offset: [32, -32], size: 17, kind: "plain" },
  "sun-street-manse": { offset: [-68, -5], size: 15, kind: "plain" },
  "sun-street-cenoby": { offset: [12, -33], size: 15, kind: "plain" },
  "sun-street-manteion": { offset: [48, -38], size: 17, kind: "plain" },
  "orchids-yellow-house": { offset: [108, -14], size: 15.5, kind: "plain" },
  "the-orilla": { offset: [-2, 48], size: 17.5, kind: "region" },
  "bloods-villa": { offset: [3, -46], size: 18.5, kind: "polity" },
  "old-cemetery": { offset: [0, -40], size: 15.5, kind: "plain" },
  "burned-quarter": { offset: [94, 16], size: 15.5, kind: "plain" },
  "viron-talus-foundry": { offset: [32, -42], size: 15.5, kind: "plain" },
  endroad: { offset: [1, -36], size: 17, kind: "polity" },
  "godlings-bridge": { offset: [-137, 49], size: 15.5, kind: "plain" },
  "scyllas-cliff-cavern": { offset: [-10, -54], size: 15.5, kind: "plain" },
  limna: { offset: [-41, -30], size: 19, kind: "polity" },
  "shrine-of-scylla": { offset: [-74, 50], size: 17.5, kind: "plain" },

  // Major avenues & trails (>= 15u, cleanly flanking their actual avenues & dotted path!)
  "sun-street": { offset: [-51, 16], size: 16.5, kind: "region" },
  "gold-street": { offset: [0, 14], angle: -44, size: 15, kind: "plain" },
  "cage-street": { offset: [-40, 16], angle: 44, size: 15.5, kind: "plain" },
  "the-alameda": { offset: [-86, 6], angle: -38, size: 16.5, kind: "region" },
  "pilgrims-way": { offset: [-30, -20], angle: -22, size: 15, kind: "plain" },
};

// Zoomed-in settlement offsets & staggered minZoom tiers (zero pileups at 250%-413% on 390px phone!)
const ZOOMED_SETTLE = {
  "sun-street-palaestra": { offset: [14, -6], minZoom: 2.2 },
  "the-cock-tavern": { offset: [-12, 6], minZoom: 2.0 },
  "auks-bolthole": { offset: [12, 4], minZoom: 2.0 },
  "brick-street-manteion": { offset: [12, -4], minZoom: 2.0 },
  "master-xiphias-house": { offset: [10, 22], minZoom: 2.3 },
  "the-rusty-lantern": { offset: [12, 4], minZoom: 2.0 },
  "manteion-garden-arbor": { offset: [-6, 30], minZoom: 2.8 },
  "orchids-abandoned-manteion": { offset: [10, 18], minZoom: 3.6 },
  "mucors-room-conservatory": { offset: [14, 4], minZoom: 2.3 },
  "hyacinths-suite": { offset: [-12, -4], minZoom: 2.5 },
  "scyllas-fountain": { offset: [12, 6], minZoom: 2.3 },
  "ermines-glasshouse-pool": { offset: [14, 4], minZoom: 2.4 },
  "olivines-workshop": { offset: [12, -8], minZoom: 2.5 },
};

// Clean detail kinds & offsets for unvisited detail places (staggered so Stop 1 at 413% is spotless!)
const DETAIL_KIND = {
  "ball-court": [3.8, "landmark", 6, -18],
  "sacred-window-sanctum": [4.6, "landmark", 12, -4],
  "teasels-tenement": [3.0, "town", -10, 8],
  "sun-street-eating-house": [3.4, "town", 8, 12],
  "quadrifons-iron-door": [2.2, "pass", 8, 4],
  "oratorium-abolitus": [2.6, "landmark", -8, 6],
  "lyrichord-room": [2.8, "landmark", -8, 6],
  "trade-street": [4.4, "landmark", -8, -8],
  "wine-street-viron": [4.4, "landmark", 8, -6],
  "viron-corn-exchange": [2.3, "landmark", 12, -6],
};

// Explicit non-physical / non-chronological dream, vision, reported-remark & backstory visit IDs
// omitted from physical route lines so routes never draw false geographic jumps!
const SKIP_VISITS = new Set([
  "patera-silk/ch01-limna",
  "patera-silk/ch01-lake-limna",
  "silkhorn/ch04-viron",
  "silkhorn/ch06-viron-northern-approach-road",
  "silkhorn/ch08-viron",
  "silkhorn/ch11-viron",
  "silkhorn/ch11-horns-old-manteion-sun-street",
  "pig/afterword-calde-silks-country-manse",
  "pig/ch06-viron-northern-approach-road",
  "oreb/ch06-viron-northern-approach-road",
  "hound/ch10-endroad",
  "hound/ch04-viron",
  "hound/ch06-viron-northern-approach-road",
]);

// True on-lake water voyages ONLY (strict allowlist — never blue river lines over dry city blocks!)
const pairKey = (a, b) => (a < b ? `${a}|${b}` : `${b}|${a}`);
const RIVER_WAYS = new Map([
  [pairKey("limna", "lake-limna"), [[688, 754]]],
  [pairKey("the-rusty-lantern", "lake-limna"), [[714, 756]]],
  [pairKey("shrine-of-scylla", "lake-limna"), [[648, 826], [584, 858]]],
  [pairKey("lake-limna", "scyllas-cliff-cavern"), [[578, 898], [412, 898], [322, 828]]],
  [pairKey("limna", "scyllas-cliff-cavern"), [[694, 792], [578, 898], [412, 898], [322, 828]]],
]);

// Genuine aerial floater & airship legs ONLY (Tour 1 Sun Street <-> Blood's Villa stays dry land!)
const AIR_PAIRS = new Set([
  pairKey("viron", "lake-limna"),
  pairKey("trivigaunti-camp", "lake-limna"),
  pairKey("caldes-palace", "lake-limna"),
  pairKey("the-alameda", "viron-talus-foundry"),
  pairKey("ermines-glasshouse-pool", "the-alambrera"),
  pairKey("ermines", "the-alambrera"),
  pairKey("the-juzgado", "ermines"),
  pairKey("bloods-villa", "ermines-glasshouse-pool"),
  pairKey("bloods-villa", "orchids-yellow-house"),
  pairKey("bloods-villa", "orchids-abandoned-manteion"),
  pairKey("bloods-villa", "caldes-palace"),
  pairKey("bloods-villa", "gold-street"),
  pairKey("bloods-villa", "grand-manteion"),
]);

// Structural text cleaners for machine-generated upstream visit strings (zero invented prose!)
const DANGLING_END = /\s+(?:the|a|an|of|to|in|at|by|with|and|or|from|for|on|as|into|beside|alongside|through)\.?$/i;

function tidyLocator(loc) {
  return String(loc || "")
    .replace(/;\s*Exodus,\s*Ch\.\s*1\b/gi, "")
    .replace(/;\s*Return,\s*Ch\.\s*\d+[^;]*/gi, "")
    .trim();
}

function tidyLabel(raw, fallback) {
  let s = String(raw || fallback || "")
    .replace(/^(?:To|From)\s+/i, "")
    .replace(/\s+by boat$/i, "")
    .trim();
  if (s) s = s[0].toUpperCase() + s.slice(1);
  s = shortLabel(s, 7).replace(DANGLING_END, "").trim();
  return s || fallback;
}

function tidyNote(raw, maxWords = 44) {
  let s = String(raw || "")
    .replace(/^[^:(]{2,36}\s+at\s+(?:To|From)\s+[^:(]{2,52}\s*\([^)]+\):\s*/i, "")
    .replace(/^[^:(]{2,36}\s+at\s+[^:(]{2,52}\s*\([^)]+\):\s*/i, "")
    .replace(/^[^:(]{2,36}\s*\((?:To|From)\s+[^)]{2,56}\):\s*/i, "")
    .replace(/\s+/g, " ")
    .trim();
  if (!s) return "";
  let out = shortNote(s, maxWords);
  // Strip any dangling preposition/article clipped by word truncation
  while (DANGLING_END.test(out)) {
    out = out.replace(DANGLING_END, "").replace(/[,;:\s]+$/, "") + ".";
  }
  return out;
}

function buildVironSpec() {
  const groupData = getGroup();
  const { sheet } = getSheet(SHEET_ID);
  const { say } = sheetWords(groupData, SHEET_ID);
  const geoSrc = buildSourceIndex(groupData, sheet.sources);

  const scopedPlaces = scopeFilter(groupData.geography.places, sheet.scope.place_ids);
  const scopedConns = scopeFilter(groupData.geography.connections, sheet.scope.connection_ids);
  const scopedRegions = scopeFilter(groupData.geography.regions, sheet.scope.region_ids);
  const placeById = new Map(scopedPlaces.map((p) => [p.id, p]));
  const scopeSet = new Set(sheet.scope.place_ids);
  const estimateSet = new Set(sheet.scope.estimate_place_ids);

  // Project each itinerary visit onto its nearest mapped place inside solar-viron scope
  const projectPlace = (pid) => {
    const seen = new Set();
    let cur = pid;
    while (cur && !seen.has(cur)) {
      if (scopeSet.has(cur)) return cur;
      seen.add(cur);
      cur = groupData.byId.places.get(cur)?.within_id;
    }
    return null;
  };

  // Detect raw stage-1 boilerplate stubs vs. curated prose visits when multiple consecutive
  // micro-visits project onto the same mapped Viron place (prevents itinerary sub-stop
  // chronological reordering from replacing a curated note or climax stop with a stub).
  const isStage1Stub = (v) =>
    /\bat\s+[^:]{2,70}:/.test(v.note || "") ||
    /\([^)]+\)\.$/.test(v.note || "") ||
    /^(?:To|From)\s+/i.test(v.label || "");

  const collapseConsecutiveSamePlace = (list) => {
    const runs = [];
    for (const v of list) {
      if (!runs.length || runs[runs.length - 1][0].place !== v.place) runs.push([v]);
      else runs[runs.length - 1].push(v);
    }
    return runs.map((run) => {
      if (run.length === 1 || !isStage1Stub(run[0])) return run[0];
      return run.find((v) => !isStage1Stub(v)) || run[0];
    });
  };

  // Load all 5 books with unbroken solo character routes (protagonist first!)
  // Filter explicit non-physical/non-chronological remarks & visions so routes track true physical travel.
  const rawBooks = sheetBooks(groupData, SHEET_ID);
  const scopedBooks = rawBooks.map((bk) => ({
    ...bk,
    routes: bk.routes
      .map((r) => {
        const visits = collapseConsecutiveSamePlace(
          r.visits
            .filter((v) => !SKIP_VISITS.has(v.id))
            .map((v) => {
              const pid = projectPlace(v.place_id);
              return pid ? { ...v, place_id: pid, place: placeById.get(pid).name } : null;
            })
            .filter(Boolean),
        );
        return { ...r, visits };
      })
      .filter((r) => r.visits.length >= 2),
  }));

  // Track which places are actually visited by solo routes or tours (must be in settlements or estimates)
  const visitedIds = new Set();
  for (const bk of scopedBooks) {
    for (const r of bk.routes) for (const v of r.visits) visitedIds.add(v.place_id);
  }
  for (const pid of Object.values(TOUR_STOP_PLACE)) visitedIds.add(pid);

  // Build settlements, estimates, details, titles, within, regions
  const settlements = {};
  const estimates = {};
  const details = {};
  const titles = {};
  const within = {};
  const idByName = new Map();

  for (const p of scopedPlaces) {
    idByName.set(p.name, p.id);
    if (estimateSet.has(p.id)) {
      const zoom = DETAIL_KIND[p.id]?.[0];
      estimates[p.name] = zoom ? { at: AT[p.id], minZoom: zoom } : AT[p.id];
    } else if (visitedIds.has(p.id) || (sheet.scope.settlement_place_ids || []).includes(p.id)) {
      // Places already titled boldly at rest in places.titles suppress duplicate resting pin labels
      // (minZoom: 16, kind: "illustrated") just like sorcerers-house-medicine-man;
      // secondary visited places reveal cleanly on zoom (minZoom: 1.75..2.1)!
      const titledAtRest = Boolean(REST_PLACE_TITLES[p.id]);
      const isDetailSub = (sheet.scope.detail_place_ids || []).includes(p.id);
      const zcfg = ZOOMED_SETTLE[p.id];
      settlements[p.name] = {
        at: AT[p.id],
        offset: zcfg?.offset || [10, 4],
        kind: "illustrated",
        ...(p.major && !isDetailSub ? { major: true } : {}),
        minZoom: titledAtRest ? 16 : zcfg?.minZoom ?? (isDetailSub ? 2.2 : 1.9),
      };
    } else {
      const [mz, kind, ox = 7, oy = 3] = DETAIL_KIND[p.id] || [2.2, "landmark", 7, 3];
      details[p.name] = { at: AT[p.id], minZoom: mz, kind, offset: [ox, oy] };
    }
  }

  for (const p of scopedPlaces) {
    if (!p.within_id) continue;
    const parent = placeById.get(p.within_id);
    if (parent && parent.name !== p.name && (settlements[p.name] || estimates[p.name]) && (settlements[parent.name] || estimates[parent.name])) {
      within[p.name] = parent.name;
    }
  }

  // Engraved resting titles (>= 15u across the entire plate!)
  for (const [pid, cfg] of Object.entries(REST_PLACE_TITLES)) {
    const p = placeById.get(pid);
    if (!p) throw new Error(`${SHEET_ID}: unknown REST_PLACE_TITLES id "${pid}"`);
    const { offset, ...type } = cfg;
    titles[p.name] = { at: G.shift(AT[pid], ...offset), ...type };
  }

  // Title plaque & quiet reference key text (all >= 15u!)
  // Swatches span [tx+40..tx+62]; italic Georgia renders ~1.11x labels.typeWidth, so starting
  // centered text at tx+74 + 1.11*w/2 keeps a crisp 12u gap beside every swatch!
  const [tx, ty, tw] = TITLE_BOX;
  const tmid = Math.round(tx + tw / 2);
  const keyTextX = (text, size) => Math.round(tx + 74 + (labels.typeWidth(text, size, true) * 1.11) / 2);
  const keyLines = [
    ["key-civic", ty + 90],
    ["key-quarters", ty + 111],
    ["key-hills", ty + 132],
    ["key-estimated", ty + 153],
  ];
  titles[say("sheet-name")] = { at: [tmid, ty + 38], size: 25, kind: "polity" };
  titles[say("series-author")] = { at: [tmid, ty + 63], size: 15.5, kind: "plain" };
  for (const [k, y] of keyLines) {
    const text = say(k);
    titles[text] = { at: [keyTextX(text, 15), y], size: 15, kind: "plain" };
  }
  titles[say("scale-note")] = { at: [tmid, ty + 178], size: 15, kind: "plain" };

  // Regions
  const regions = {};
  for (const reg of scopedRegions) {
    const box = G.REGION_BOX[reg.id];
    if (!box) throw new Error(`${SHEET_ID}: missing REGION_BOX for "${reg.id}"`);
    regions[reg.name] = box;
  }

  // Build the 5 book documents (solo character routes + book reading tour)
  const toursByWork = new Map();
  for (const tour of sheetTours(groupData, SHEET_ID)) {
    toursByWork.set(tour.work_id, tour);
  }

  const seenVisitIds = new Set();
  const normVisitId = (rawId, prefix, bookTag) => {
    const clean = String(rawId || "")
      .toLowerCase()
      .replace(/[^a-z0-9/-]+/g, "-")
      .replace(/^-+|-+$/g, "");
    let cand;
    if (/^[a-z][a-z0-9-]*\/[a-z][a-z0-9-]*$/.test(clean)) {
      cand = clean;
    } else {
      const parts = clean.split("/").filter(Boolean);
      const tail = (parts.at(-1) || "stop").replace(/^[^a-z]+/, "s");
      const head = (parts.length > 1 ? parts[0] : prefix).toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^[^a-z]+/, "r");
      cand = `${head}/${tail}`;
    }
    if (seenVisitIds.has(cand)) {
      const [h, t] = cand.split("/");
      let alt = `${bookTag}-${h}/${t}`;
      let k = 2;
      while (seenVisitIds.has(alt)) alt = `${bookTag}-${h}/${t}-${k++}`;
      cand = alt;
    }
    seenVisitIds.add(cand);
    return cand;
  };

  const books = scopedBooks.map((bk) => {
    const bSrc = buildSourceIndex(groupData, [], { autoAdd: true });
    const bookTag = (BOOK_FILES[bk.work_id] || bk.work_id).split("-")[0];
    const routes = bk.routes.map((r) => {
      const leadId = r.traveler_ids?.[0] || r.key;
      const prefix = `${bookTag}-${leadId}`.replace(/[^a-z0-9-]+/g, "-");
      const visits = r.visits.map((v) => ({
        id: normVisitId(v.id, prefix, bookTag),
        place: v.place,
        label: tidyLabel(v.label, v.place),
        locator: tidyLocator(v.locator),
        note: tidyNote(v.note, 42),
        refs: bSrc.refs(v.refs),
      }));
      return {
        name: r.name,
        ...(r.major ? { major: true } : {}),
        tint: TRAVELER_TINT[leadId] || "#5a4636",
        ...(r.time ? { time: r.time } : {}),
        ...(r.note ? { note: tidyNote(r.note, 44) } : {}),
        refs: bSrc.refs(r.refs),
        stops: visits.map((v) => v.place),
        visits,
      };
    });

    // Append this book's canonical reading tour
    const tour = toursByWork.get(bk.work_id);
    if (tour) {
      const tVisits = tour.stops.map((st) => {
        const pid = TOUR_STOP_PLACE[st.id];
        if (!pid || !placeById.has(pid)) throw new Error(`${SHEET_ID}: unmapped tour stop "${st.id}"`);
        const placeName = placeById.get(pid).name;
        return {
          id: st.id,
          place: placeName,
          label: shortLabel(st.label, 7),
          locator: st.locator,
          note: shortNote(st.note, 42),
          refs: bSrc.refs(st.refs),
        };
      });
      routes.push({
        name: tour.name,
        ...(tour.major ? { major: true } : {}),
        tint: TOUR_TINT[tour.id] || "#4a3d73",
        note: shortNote(tour.note, 44),
        refs: [...new Set(tVisits.flatMap((v) => v.refs))],
        stops: tVisits.map((v) => v.place),
        visits: tVisits,
      });
    }

    return {
      work_id: bk.work_id,
      file: BOOK_FILES[bk.work_id],
      doc: {
        title: bk.title,
        unit: bk.unit || "book",
        ...(bk.series ? { series: bk.series } : {}),
        limits: bk.limits,
        sources: bSrc.list,
        routes,
      },
      bSrc,
    };
  });

  // Tag solo routes, tours, places.ids, and places.about BEFORE appending character_groups
  // (tagSheet verifies every non-tour route against sheetBooks itineraries).
  const scene = tidy(buildScene());
  const geography = {
    chart: "land",
    survey: true,
    allEstimated: sheet.all_estimated,
    climate: "none",
    symbolScale: 0.72,
    compass: COMPASS_AT,
    note: sheet.note,
    sources: geoSrc.list,
    structures: scene.structures.map((s) => ({ ...s, points: s.points.map((p) => p.map(Math.round)) })).filter((s) => s.points.length > 2),
    ...(scene.lines.length ? { lines: scene.lines } : {}),
  };

  const land = {
    coast: G.LAND_COAST,
    ridges: G.RIDGES,
    hills: G.HILLS,
    rivers: G.RIVERS,
    forests: G.FORESTS,
    blocks: G.buildBlocks(),
    roads: G.buildRoads(),
  };

  const places = { settlements, estimates, details, titles, within, regions };
  tagSheet(groupData, SHEET_ID, { geography, places, books: books.map((b) => b.doc) });

  // Now attach the 4 canonical character_groups dynamically into each relevant book's routes!
  // Each group uses `members` matching individual routes in that same book (engine/spec.js contract),
  // so the reader's "Groups" toggle overlays and cross-links every faction across Viron!
  const itinById = new Map((groupData.itineraries.itineraries || []).map((it) => [it.id, it]));
  for (const cg of sheet.character_groups || []) {
    for (const bk of books) {
      const bookItinIds = cg.itinerary_ids.filter((iid) => itinById.get(iid)?.work_id === bk.work_id);
      if (!bookItinIds.length) continue;
      const memberNames = [];
      const stopPool = [];
      const refIds = new Set();
      for (const iid of bookItinIds) {
        const it = itinById.get(iid);
        const matchRoute = bk.doc.routes.find((r) => r.name === it.name);
        if (!matchRoute) continue;
        if (!memberNames.includes(matchRoute.name)) memberNames.push(matchRoute.name);
        if (!stopPool.length) {
          stopPool.push(...matchRoute.stops);
        } else {
          for (const st of matchRoute.stops) {
            if (!stopPool.includes(st)) stopPool.push(st);
          }
        }
        for (const rid of it.refs || []) refIds.add(rid);
      }
      if (!memberNames.length || !stopPool.length) continue;
      // Collapse consecutive duplicates if any
      const cleanStops = stopPool.filter((s, i) => i === 0 || stopPool[i - 1] !== s);
      bk.doc.routes.push({
        name: cg.label,
        entity_id: cg.entity_id,
        tint: GROUP_TINT[cg.id] || "#4a5a6a",
        note: shortNote(cg.note, 44),
        refs: bk.bSrc.refs([...refIds]),
        stops: cleanStops,
        members: memberNames,
      });
    }
  }

  // Build street-following dry passages for EVERY consecutive leg across all solo routes,
  // tours & groups — BOTH raw consecutive pairs AND effective plotted pairs after
  // atlas/journeys.js absorbs broad `within` parents (like Viron or Endroad) into their
  // adjacent child stops (prevents straight-line beelines on SilkHorn & group overlays!).
  const walk = G.buildWalker();
  const connByPair = new Map();
  for (const c of scopedConns) {
    const fwd = `${c.from_id}|${c.to_id}`;
    const rev = `${c.to_id}|${c.from_id}`;
    if (!connByPair.has(fwd) || c.mode === "air" || c.mode === "river") connByPair.set(fwd, c);
    if (!c.directed && (!connByPair.has(rev) || c.mode === "air" || c.mode === "river")) connByPair.set(rev, c);
  }

  const isContainedIn = (childName, parentName) => {
    let cur = childName;
    for (let hops = 0; hops < 6 && Object.hasOwn(within, cur); hops++) {
      cur = within[cur];
      if (cur === parentName) return true;
    }
    return false;
  };

  const plottedStopsOf = (stops) => {
    const L = stops.length;
    const prevDiff = new Array(L);
    let last = null;
    for (let i = 0; i < L; i++) {
      if (i > 0 && stops[i] !== stops[i - 1]) last = stops[i - 1];
      prevDiff[i] = last;
    }
    const absorbed = new Array(L).fill(false);
    let next = null;
    for (let i = L - 1; i >= 0; i--) {
      if (i < L - 1 && stops[i] !== stops[i + 1]) next = stops[i + 1];
      const cur = stops[i];
      if ((prevDiff[i] && isContainedIn(prevDiff[i], cur)) || (next && isContainedIn(next, cur))) {
        absorbed[i] = true;
      }
    }
    const out = [];
    for (let i = 0; i < L; i++) {
      if (!absorbed[i] && (!out.length || out[out.length - 1] !== stops[i])) out.push(stops[i]);
    }
    return out;
  };

  // The same streets can be crossed on foot or by floater, and a second
  // traveller at the cliff may use a completely different way to the lake.
  const flight = (a, b) => ({
    mode: "air",
    via: [[Math.round((a[0] + b[0]) / 2), Math.round((a[1] + b[1]) / 2 - Math.min(28, dist(a, b) * 0.14))]],
  });
  const passages = [];
  const seenLeg = new Set();
  const addLeg = (from, to) => {
    if (from === to) return;
    const fid = idByName.get(from), tid = idByName.get(to);
    if (!fid || !tid) return;
    const key = pairKey(fid, tid);
    if (seenLeg.has(key)) return;
    seenLeg.add(key);

    const a = AT[fid], b = AT[tid];
    // 1. Subterranean cavern tunnels to inland city stops -> explicit narrative break (NEVER river over city!)
    if ((fid === "scyllas-cliff-cavern" || tid === "scyllas-cliff-cavern") && !RIVER_WAYS.has(key)) {
      passages.push({ from, to, break: say("break-tunnels") });
      return;
    }
    // 2. True on-lake water voyages ONLY (around Scylla's headland to western cliff cavern!)
    if (RIVER_WAYS.has(key)) {
      const canonForward = fid < tid;
      const pts = RIVER_WAYS.get(key);
      passages.push({ from, to, mode: "river", via: canonForward ? pts : [...pts].reverse() });
      return;
    }
    // 3. Genuine aerial floater & airship legs ONLY
    const link = connByPair.get(fid + "|" + tid);
    if (AIR_PAIRS.has(key) || (link?.mode === "air" && link.id !== "conn-bloods-villa-sun-street-floater")) {
      passages.push({ from, to, ...flight(a, b) });
      return;
    }
    // 4. Any other non-water leg touching Lake Limna -> explicit offstage break (NEVER river across streets!)
    if (fid === "lake-limna" || tid === "lake-limna") {
      passages.push({ from, to, break: say("break-offstage") });
      return;
    }
    // 5. Dry street-following land route skirting Palatine Hill (NEVER through Grand Manteion!)
    passages.push({ from, to, mode: "land", via: walk(a, b) });
  };

  const pairs = (stops) => [stops, plottedStopsOf(stops)].flatMap(path =>
    path.slice(1).map((to, i) => [path[i], to]));
  // Passage selectors are shared by every volume. A legitimate connection in
  // any volume takes precedence over a coincidental gap in another one.
  const groupPairs = new Map();
  for (const { doc } of books) {
    for (const group of doc.routes.filter(r => r.members)) {
      if (!groupPairs.has(group.name)) groupPairs.set(group.name, new Set());
      for (const member of doc.routes.filter(r => group.members.includes(r.name))) {
        for (const [from, to] of pairs(member.stops)) groupPairs.get(group.name).add(pairKey(from, to));
      }
    }
  }
  const groupCuts = new Map();
  for (const { doc } of books) {
    for (const route of doc.routes) {
      // A group is an index of several travellers. Joining the end of
      // one itinerary to the start of another invents a shared journey.
      const actual = groupPairs.get(route.name);
      for (const [from, to] of pairs(route.stops)) {
        const key = pairKey(from, to);
        if (!actual || actual.has(key)) addLeg(from, to);
        else {
          if (!groupCuts.has(key)) groupCuts.set(key, { from, to, names: new Set() });
          groupCuts.get(key).names.add(route.name);
        }
      }
    }
  }
  for (const { from, to, names } of groupCuts.values()) {
    passages.push({ from, to, names: [...names], break: say("break-group") });
  }

  const special = (from, to, ids, reason) => passages.push({
    from: placeById.get(from).name,
    to: placeById.get(to).name,
    names: ids.map(id => sheet.tours.find(t => t.id === id)?.name
      || sheet.character_groups.find(g => g.id === id)?.label || groupData.byId.entities.get(id).name),
    ...(reason ? { break: say(reason) } : flight(AT[from], AT[to])),
  });
  special("sun-street-manteion", "bloods-villa", ["blood", "viron-blood-guard-trivigaunte"]);
  special("cage-street", "the-alambrera", ["oreb", "generalissimo-oosik", "prolocutor-quetzal", "viron-blood-guard-trivigaunte"]);
  special("the-alambrera", "bloods-villa", ["patera-silk", "patera-incus", "viron-clergy-chapter"], "break-tunnels");
  special("shrine-of-scylla", "lake-limna", ["patera-silk", "viron-clergy-chapter", "viron-limna-descent"], "break-tunnels");
  special("shrine-of-scylla", "lake-limna", ["auk"], "break-boat");
  special("pilgrims-way", "lake-limna", ["oreb"], "break-boat");
  special("trivigaunti-camp", "viron", ["patera-silk", "oreb", "viron-clergy-chapter"], "break-offstage");
  special("trivigaunti-camp", "burned-quarter", ["patera-silk", "maytera-marble"], "break-offstage");

  // Refresh places.about after all routes are finalized
  tellNames(groupData, SHEET_ID, places, books.map((b) => b.doc));

  const mapDoc = {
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
    books: books.map((b) => b.file),
  };

  return { mapDoc, geography, land, places, passages, books };
}

function generate(outBase) {
  const dir = resolveSheetDir(SHEET_ID, outBase);
  const { mapDoc, geography, land, places, passages, books } = buildVironSpec();

  fs.mkdirSync(dir, { recursive: true });
  writeCompactJSON(path.join(dir, "map.json"), mapDoc);
  writeCompactJSON(path.join(dir, "geography.json"), geography);
  writeCompactJSON(path.join(dir, "land.json"), land);
  writeCompactJSON(path.join(dir, "places.json"), places);
  writeCompactJSON(path.join(dir, "passages.json"), passages);
  for (const bk of books) {
    writeCompactJSON(path.join(dir, bk.file), bk.doc);
  }
  writeStage(dir, "live");

  const mapPath = path.join(dir, "map.json");
  const weight = weigh(mapPath);
  const [world] = compile({ ids: [], spec: mapPath, reliefTier: "none" }).worlds;
  const svg = renderThumbSVG(world);
  const gzipBytes = zlib.gzipSync(Buffer.from(svg, "utf8")).length;

  return {
    id: SHEET_ID,
    dir,
    spec: mapPath,
    ...weight,
    gzipBytes,
    toString() {
      return dir;
    },
  };
}

if (require.main === module) {
  const outBase = process.argv[2] ? path.resolve(process.argv[2]) : undefined;
  const res = generate(outBase);
  console.log(
    `${SHEET_ID} built -> ${res.dir} (${(res.bytes / 1024).toFixed(1)} KiB raw / ${(res.gzipBytes / 1024).toFixed(1)} KiB gzip, limit ${(res.limit / 1024).toFixed(0)} KiB)`,
  );
}

module.exports = { generate };
