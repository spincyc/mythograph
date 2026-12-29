// Reference base map of Bram Stoker's Dracula: Britain, Continental Europe, the Carpathians,
// the Black Sea, and the Mediterranean–Atlantic sea lane.
// All names, notes, solo journeys, group overlays, and citations come from sources/dracula/ by id.
// The resting plate renders strictly the timeless geographic reference layer (Natural Earth 1:10m
// coastlines, rivers, mountain ranges, forests, 1890s railways, coach roads, sea lanes, settlements,
// title plaque, conformal scale bar, and wind compass rose); zero baked paths, zero route owners,
// and zero story captions appear at rest. Every character path layers dynamically in the reader.
"use strict";

const path = require("node:path");
const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const M = require("../../kit/map");
const { weigh, writeJSON: writeText } = require("../../kit/write");
const { sheetWords, tagSheet } = require("../../kit/source");
const {
  getGroup, scopeFilter, resolveSheetDir, writeStage, buildSourceIndex, sheetBooks, sheetTours, curly,
} = require("./common");
const G = require("./map-geo");

const { group, round } = K;
const { pen } = P;

const SHEET = "dracula-map";
const INK = "#2e241b";

// Title plaque in the open NE plain (Belarus/Ukraine, zero coasts, zero story stops).
const TITLE_BOX = [1004, 38, 338, 158];
// Wind compass rose in open NW North Atlantic Ocean (zero coasts, zero sea lanes).
const COMPASS_AT = [126, 152];

// Distinct, legible dynamic route tints for all 8 solo travellers + Council of Six group overlay.
const TINT = {
  "jonathan-harker": "#b02a2a",
  "count-dracula": "#4a1b54",
  "mina-harker": "#1d5d8a",
  "van-helsing": "#9b5d16",
  "dr-seward": "#1f7a53",
  "arthur-holmwood": "#6d3b8c",
  "quincey-morris": "#b34b20",
  "lucy-westenra": "#8c3d5e",
  "council-of-six": "#2b3d59",
};

// Tiny sub-degree visual separation ONLY where zoomed stops share the same continental pixel
// (all nudges <= 10u, well within kit/map.pins' 14u honesty ceiling).
const NUDGE = {
  "london-piccadilly": [-3, 3],
  carfax: [4, 2],
  "sewards-asylum": [8, -2],
  hillingham: [-4, -4],
  kingstead: [-7, -8],
  "mile-end": [4, -3],
  bermondsey: [4, 4],
  "doolittles-wharf": [6, 1],
  "castle-dracula": [7, 5],
  "holy-circle": [9, 8],
  "sunset-hollow": [11, 11],
  "borgo-by-road": [2, 2],
  strasba: [-3, 3],
};

// Resting (minZoom: 1) vs progressive zoom settlement hierarchy.
// Resting cities are well-spaced across Europe and Britain with crisp typography; inner-London
// and Purfleet estates open cleanly in progressive zoom tiers so 1x rest and 390px phone stay uncluttered.
const REST = {
  exeter: { offset: [6, 18], kind: "city" },
  london: { offset: [-11, -5], kind: "capital" },
  whitby: { offset: [-11, -4], kind: "port" },
  amsterdam: { offset: [11, -6], kind: "port" },
  hamburg: { offset: [11, -4], kind: "port" },
  paris: { offset: [-11, 5], kind: "capital" },
  munich: { offset: [0, 16], kind: "city" },
  vienna: { offset: [0, -12], kind: "capital" },
  "buda-pesth": { offset: [-10, 14], kind: "capital" },
  klausenburgh: { offset: [-11, -5], kind: "city" },
  bistritz: { offset: [-11, 4], kind: "city" },
  "borgo-pass": { offset: [-7, -18], kind: "pass" },
  "castle-dracula": { offset: [12, 10], kind: "fortress" },
  bucharest: { offset: [-11, -7], kind: "city" },
  galatz: { offset: [12, 8], kind: "port" },
  varna: { offset: [11, 5], kind: "port" },
  bosphorus: { offset: [11, -5], kind: "pass" },
  dardanelles: { offset: [-11, 8], kind: "pass" },
  gibraltar: { offset: [-12, -9], kind: "pass" },
};

// Zoom-gated settlements visited by dynamic journeys (open cleanly when zooming into Britain, London, or Moldavia).
const ZOOMED = {
  hull: { offset: [-11, 5], minZoom: 1.5, kind: "port" },
  veresti: { offset: [0, -12], minZoom: 1.8, kind: "city" },
  ring: { offset: [-9, 9], minZoom: 1.8, kind: "town" },
  fundu: { offset: [10, 5], minZoom: 2.0, kind: "town" },
  "sereth-bistritza": { offset: [10, -4], minZoom: 2.4, kind: "landmark" },
  carfax: { offset: [11, 10], minZoom: 2.5, kind: "town" },
  "robin-hoods-bay": { offset: [10, 4], minZoom: 2.6, kind: "village" },
  "borgo-prund": { offset: [-9, 6], minZoom: 3.2, kind: "village" },
  "sewards-asylum": { offset: [11, -7], minZoom: 3.4, kind: "landmark" },
  "london-piccadilly": { offset: [-10, 6], minZoom: 4.4, kind: "landmark" },
  hillingham: { offset: [-10, -6], minZoom: 4.8, kind: "landmark" },
  "doolittles-wharf": { offset: [10, 2], minZoom: 5.2, kind: "port" },
  kingstead: { offset: [-10, -8], minZoom: 5.6, kind: "landmark" },
  "mile-end": { offset: [9, -6], minZoom: 6.4, kind: "town" },
  bermondsey: { offset: [9, 8], minZoom: 6.4, kind: "town" },
};

// Speculative Carpathian sites placed from Stoker's text and notes: rendered with dashed uncertainty rings.
const ESTIMATES = {
  strasba: { minZoom: 3.6 },
  "sunset-hollow": { minZoom: 4.4 },
  "borgo-by-road": { minZoom: 5.0 },
  "holy-circle": { minZoom: 5.6 },
};

// Geographic landmarks mentioned in the book but not direct journey stops: shown on zoom as details.
const DETAILS = {
  launceston: [2.0, "town", [-10, 5]],
  "zoo-regents-park": [6.8, "landmark", [9, -4]],
  "north-foreland": [4.6, "landmark", [10, -4]],
  "straits-of-dover": [3.8, "pass", [10, 6]],
  "cape-matapan": [1.8, "landmark", [-10, 8]],
};

// Crisp vector "N" above the wind compass rose (avoids single-letter title entry).
function northGlyph([cx, cy], r) {
  const y = cy - r - 11, h = 9, w = 6.5;
  return group(
    pen([[cx - w / 2, y + h / 2], [cx - w / 2, y - h / 2]], 1.4, { tint: INK, press: [1, 1], curved: false }),
    pen([[cx - w / 2, y - h / 2], [cx + w / 2, y + h / 2]], 1.5, { tint: INK, press: [1, 1], curved: false }),
    pen([[cx + w / 2, y + h / 2], [cx + w / 2, y - h / 2]], 1.4, { tint: INK, press: [1, 1], curved: false }),
  );
}

// Resolve a visit's place_id to a pinned continental stop (walking within_id upward).
function stopOf(g, stops, visit) {
  for (let p = g.byId.places.get(visit.place_id); p; p = g.byId.places.get(p.within_id)) {
    if (stops.has(p.id)) return p;
  }
  return undefined;
}

// Build geographically faithful degree bends + travel mode for every leg across Europe & the seas.
function routeLeg(a, b, degOf, isBreak, breakText, castleVarnaBreak) {
  if (isBreak) return { break: breakText };
  const pair = `${a}>${b}`;
  const C = G.CORRIDORS;
  const sl = (line, x, y) => G.sliceDeg(line, degOf[x], degOf[y]);
  const lonL = degOf["london-piccadilly"];
  const dover = [1.31, 51.12], calais = [1.85, 50.95];
  const isLondon = (id) => ["london", "london-piccadilly", "hillingham", "kingstead", "mile-end", "bermondsey", "doolittles-wharf", "carfax", "sewards-asylum"].includes(id);

  // 0. Unrecorded overland haul of Count Dracula's fifty earth-boxes from Castle Dracula to Varna (Ch. 4, Ch. 7, Ch. 26)
  if (pair === "castle-dracula>varna") {
    return { break: castleVarnaBreak };
  }

  // 1. Open-water sea voyages (Demeter, Czarina Catherine, Hull–Hamburg, and Van Helsing's North Sea crossings)
  if (pair === "varna>gibraltar") {
    return {
      mode: "sea",
      bends: [...C.laneBlackSeaVarna.slice().reverse().slice(1), ...C.laneMarmara.slice().reverse().slice(1), ...C.laneMedStraits.slice().reverse().slice(1, -1)],
    };
  }
  if (pair === "gibraltar>whitby") {
    return {
      mode: "sea",
      bends: [...C.laneChannelGibraltar.slice().reverse().slice(1), ...C.laneNorthSea.slice().reverse().slice(1, -1)],
    };
  }
  if (pair === "doolittles-wharf>gibraltar") {
    return {
      mode: "sea",
      bends: [...C.laneThamesOut, ...C.laneChannelGibraltar.slice(1, -1)],
    };
  }
  if (pair === "gibraltar>dardanelles") {
    return { mode: "sea", bends: C.laneMedStraits.slice(1, -1) };
  }
  if (pair === "dardanelles>bosphorus") {
    return { mode: "sea", bends: C.laneMarmara.slice(1, -1) };
  }
  if (pair === "bosphorus>galatz") {
    // Sea crossing across Black Sea bypassing Varna to Sulina mouth and up the lower Danube to Galatz
    return { mode: "river", bends: [...C.laneBlackSeaDanube.slice(1), [28.88, 45.18]] };
  }
  if (pair === "hull>hamburg") {
    return { mode: "sea", bends: C.laneHullHamburg.slice(1, -1) };
  }

  // 2. North Sea packet sea crossings (Van Helsing: Amsterdam <-> London / Purfleet across open North Sea)
  if (a === "amsterdam" && isLondon(b)) {
    return { mode: "sea", bends: [[4.32, 52.3], [3.05, 52.02], [1.62, 51.68], [0.82, 51.5]] };
  }
  if (isLondon(a) && b === "amsterdam") {
    return { mode: "sea", bends: [[0.82, 51.5], [1.62, 51.68], [3.05, 52.02], [4.32, 52.3]] };
  }

  // 3. Cross-Channel Orient Express & Continental rail legs (via Dover–Calais packet ferry)
  const crossChannelEast = (fromId, toId) => {
    const pre = fromId === "exeter" ? [...sl(C.railWest, "exeter", "london-piccadilly"), lonL] : [];
    const chan = [[0.75, 51.28], dover, [1.58, 51.04], calais];
    const post = toId === "paris"
      ? [[2.25, 50.05]]
      : toId === "galatz"
        ? [...G.sliceDeg(C.railOrient, calais, degOf.bucharest), degOf.bucharest, ...sl(C.railMoldavia, "bucharest", "galatz")]
        : G.sliceDeg(C.railOrient, calais, degOf[toId]);
    return { mode: "land", bends: [...pre, ...chan, ...post] };
  };
  if (["exeter>munich", "sewards-asylum>paris", "london-piccadilly>varna", "bermondsey>varna", "sewards-asylum>galatz", "london-piccadilly>paris"].includes(pair)) {
    return crossChannelEast(a, b);
  }
  if (pair === "buda-pesth>exeter") {
    return {
      mode: "land",
      bends: [
        ...G.sliceDeg(C.railOrient, degOf["buda-pesth"], calais),
        calais, [1.58, 51.04], dover, [0.75, 51.28], lonL,
        ...sl(C.railWest, "london-piccadilly", "exeter"),
      ],
    };
  }

  // 4. Continental rail trunks (strictly aligned with drawn railways!)
  if (["munich>vienna", "vienna>buda-pesth", "paris>varna", "varna>bucharest"].includes(pair)) {
    return { mode: "land", bends: sl(C.railOrient, a, b) };
  }
  if (["buda-pesth>klausenburgh", "klausenburgh>buda-pesth", "klausenburgh>bistritz"].includes(pair)) {
    return { mode: "land", bends: sl(C.railTransylvania, a, b) };
  }
  if (pair === "hamburg>buda-pesth") {
    return { mode: "land", bends: [...sl(C.railNorthEur, "hamburg", "vienna"), degOf.vienna, ...sl(C.railOrient, "vienna", "buda-pesth")] };
  }
  if (pair === "varna>galatz") {
    return { mode: "land", bends: [...sl(C.railOrient, "varna", "bucharest"), degOf.bucharest, ...sl(C.railMoldavia, "bucharest", "galatz")] };
  }
  if (["bucharest>galatz", "galatz>veresti"].includes(pair)) {
    return { mode: "land", bends: sl(C.railMoldavia, a, b) };
  }

  // 5. British rail corridors & Yorkshire cliff walk
  if (["exeter>london-piccadilly", "exeter>kingstead", "exeter>sewards-asylum", "ring>hillingham"].includes(pair)) {
    return { mode: "land", bends: sl(C.railWest, a === "ring" ? "ring" : "exeter", "london-piccadilly") };
  }
  if (pair === "hillingham>exeter") {
    return { mode: "land", bends: sl(C.railWest, "london-piccadilly", "exeter") };
  }
  if (["london>whitby", "london-piccadilly>whitby", "whitby>carfax", "whitby>hillingham", "whitby>hull"].includes(pair)) {
    const start = isLondon(a) ? "london-piccadilly" : a;
    const end = isLondon(b) ? "london-piccadilly" : b;
    return { mode: "land", bends: sl(C.railNorth, start, end) };
  }
  if (pair === "whitby>robin-hoods-bay" || pair === "robin-hoods-bay>whitby") {
    return { mode: "land", bends: [[-0.59, 54.455]] };
  }

  // 6. Moldavian river chase (Sereth & Bistritza) and Carpathian coach/horse roads
  if (pair === "galatz>fundu") {
    return { mode: "river", bends: G.sliceDeg(G.COAST.rivers.sereth, degOf.galatz, degOf.fundu) };
  }
  if (pair === "fundu>sereth-bistritza") {
    return { mode: "river", bends: [[26.72, 46.69]] };
  }
  if (pair === "galatz>sereth-bistritza") {
    return { mode: "river", bends: [...G.sliceDeg(G.COAST.rivers.sereth, degOf.galatz, degOf.fundu), degOf.fundu, [26.72, 46.69]] };
  }
  if (pair === "sereth-bistritza>strasba") {
    return { mode: "river", bends: [[26.28, 46.88]] };
  }
  if (pair === "galatz>strasba") {
    return {
      mode: "land",
      bends: [...G.sliceDeg(G.COAST.rivers.sereth, degOf.galatz, degOf.fundu), degOf.fundu, [26.72, 46.69], degOf["sereth-bistritza"], [26.28, 46.88]],
    };
  }
  if (pair === "galatz>sunset-hollow") {
    // Council of Six collective advance from Galatz up the Sereth–Bistritza corridor to the Carpathian sunset convergence
    return {
      mode: "river",
      bends: [...G.sliceDeg(G.COAST.rivers.sereth, degOf.galatz, degOf.fundu), degOf.fundu, [26.72, 46.69], degOf["sereth-bistritza"], [26.28, 46.88], degOf.strasba, [25.75, 47.02]],
    };
  }
  if (pair === "fundu>strasba") {
    return { mode: "land", bends: [[26.72, 46.69], degOf["sereth-bistritza"], [26.28, 46.88]] };
  }
  if (pair === "veresti>borgo-pass") {
    return { mode: "land", bends: sl(C.roadBorgo, "veresti", "borgo-pass") };
  }
  if (["bistritz>borgo-prund", "borgo-prund>borgo-pass"].includes(pair)) {
    return { mode: "land", bends: [[(degOf[a][0] + degOf[b][0]) / 2, (degOf[a][1] + degOf[b][1]) / 2 + 0.03]] };
  }
  if (["sereth-bistritza>sunset-hollow", "strasba>sunset-hollow"].includes(pair)) {
    return { mode: "land", bends: [[25.75, 47.02]] };
  }

  // 7. Short local legs (London metropolitan / Purfleet / Borgo Pass / Whitby–Robin Hood's Bay)
  const p0 = degOf[a], p1 = degOf[b];
  const mx = (p0[0] + p1[0]) / 2 - (p1[1] - p0[1]) * 0.14;
  const my = (p0[1] + p1[1]) / 2 + (p1[0] - p0[0]) * 0.14;
  return { mode: "land", bends: [[mx, my]] };
}

function generate(out) {
  const groupData = getGroup();
  const sheet = groupData.sheets[SHEET];
  const { say } = sheetWords(groupData, SHEET);
  const dir = resolveSheetDir(SHEET, out);

  const scoped = scopeFilter(groupData.geography.places, sheet.scope.place_ids);
  const byId = new Map(scoped.map((p) => [p.id, p]));

  // Project all pinned places from real WGS84 coordinates (plus London & Cape Matapan classic coordinates).
  const spot = {};
  const degOf = {};
  const EXTRA_GEO = { london: [-0.1276, 51.5074], "cape-matapan": [22.48, 36.38] };
  for (const p of scoped) {
    const deg = p.real_geo ? [p.real_geo.lon, p.real_geo.lat] : EXTRA_GEO[p.id];
    if (!deg) continue;
    degOf[p.id] = deg;
    const raw = G.at(deg[0], deg[1]);
    const [dx, dy] = NUDGE[p.id] || [0, 0];
    spot[p.id] = [round(raw[0] + dx), round(raw[1] + dy)];
  }

  // Build settlements, estimates, details, and geographic-only titles (all curly typographic apostrophes).
  const placeName = (p) => curly(p.name);
  const settlements = {}, estimates = {}, details = {}, titles = {};
  const tell = (text, spec) => {
    if (titles[text]) throw Error(`${SHEET}: duplicate title "${text}"`);
    titles[text] = spec;
  };
  for (const p of scoped) {
    const label = placeName(p);
    if (DETAILS[p.id]) {
      const [minZoom, kind, offset] = DETAILS[p.id];
      details[label] = { at: spot[p.id], minZoom, kind, offset };
    } else if (REST[p.id]) {
      const { offset, kind } = REST[p.id];
      settlements[label] = { at: spot[p.id], offset, major: true, kind };
    } else if (ZOOMED[p.id]) {
      const { offset, minZoom, kind } = ZOOMED[p.id];
      settlements[label] = { at: spot[p.id], offset, minZoom, kind };
    } else if (ESTIMATES[p.id]) {
      const { minZoom } = ESTIMATES[p.id];
      estimates[label] = { at: spot[p.id], minZoom };
    }
  }

  // Build the 8 unbroken solo character routes from sources/dracula/itineraries.json.
  const stops = new Set([...Object.keys(REST), ...Object.keys(ZOOMED), ...Object.keys(ESTIMATES)]);
  const books = sheetBooks(groupData, SHEET);
  const bookSrc = buildSourceIndex(groupData, [], { autoAdd: true });
  const legMap = new Map();
  const soloByItId = new Map();
  const escapeBreak = sheet.wording?.breaks?.["ev-shovel-escape"];
  const castleVarnaBreak = sheet.wording?.breaks?.["conn-castle-varna"];

  const routes = books[0].routes.map((rt) => {
    const visits = rt.visits.flatMap((v) => {
      const atPlace = stopOf(groupData, stops, v);
      if (!atPlace) return [];
      const links = (v.links || []).filter((l) => /\?(visit|event|item)=/.test(l.hash));
      return [{
        at: atPlace.id,
        isBreak: Boolean(v.break),
        id: v.id,
        place: placeName(atPlace),
        label: curly(v.label),
        locator: curly(v.locator),
        note: curly(v.note),
        refs: bookSrc.refs(v.refs),
        ...(links.length ? { links } : {}),
      }];
    });
    const dedup = [];
    for (const v of visits) {
      if (dedup.length && dedup.at(-1).at === v.at) continue;
      dedup.push(v);
    }
    for (let i = 1; i < dedup.length; i++) {
      const a = dedup[i - 1].at, b = dedup[i].at, brk = dedup[i].isBreak;
      const key = `${a}>${b}`;
      if (!legMap.has(key)) {
        const res = routeLeg(a, b, degOf, brk, escapeBreak, castleVarnaBreak);
        const via = res.bends ? G.projectBends(res.bends) : undefined;
        legMap.set(key, {
          from: placeName(byId.get(a)),
          to: placeName(byId.get(b)),
          directed: true,
          ...(res.break
            ? { break: res.break }
            : {
                mode: res.mode || "land",
                via: via?.length ? via : [[round((spot[a][0] + spot[b][0]) / 2), round((spot[a][1] + spot[b][1]) / 2)]],
              }),
        });
      }
    }
    const routeObj = {
      name: rt.name,
      ...(rt.major && { major: true }),
      tint: TINT[rt.traveler_ids[0]] || "#2b5a86",
      ...(rt.time && { time: rt.time }),
      note: curly(rt.note),
      stops: dedup.map((v) => v.place),
      refs: [...new Set(dedup.flatMap((v) => v.refs))],
      visits: dedup.map(({ at: _a, isBreak: _b, ...v }) => v),
    };
    soloByItId.set(rt.id, routeObj);
    return routeObj;
  });

  // Add the Council of Six collective tour (with visits + passages) and attach dynamic `members` after tagSheet!
  const COUNCIL_PLACES = {
    "dr-council-pursuit/asylum": "sewards-asylum",
    "dr-council-pursuit/carfax": "carfax",
    "dr-council-pursuit/piccadilly": "london-piccadilly",
    "dr-council-pursuit/paris": "paris",
    "dr-council-pursuit/varna": "varna",
    "dr-council-pursuit/bucharest": "bucharest",
    "dr-council-pursuit/galatz": "galatz",
    "dr-council-pursuit/hollow": "sunset-hollow",
  };
  const councilTour = sheetTours(groupData, SHEET).find((t) => t.id === "dr-council-pursuit");
  let councilRoute = null;
  if (councilTour) {
    const cVisits = councilTour.stops.map((s) => {
      const pid = COUNCIL_PLACES[s.id];
      const place = byId.get(pid);
      return {
        at: pid,
        id: s.id,
        place: placeName(place),
        label: curly(s.label),
        locator: curly(s.locator),
        note: curly(s.note),
        refs: bookSrc.refs(s.refs),
      };
    });
    for (let i = 1; i < cVisits.length; i++) {
      const a = cVisits[i - 1].at, b = cVisits[i].at, key = `${a}>${b}`;
      if (!legMap.has(key)) {
        const res = routeLeg(a, b, degOf, false, escapeBreak, castleVarnaBreak);
        const via = res.bends ? G.projectBends(res.bends) : undefined;
        legMap.set(key, {
          from: placeName(byId.get(a)),
          to: placeName(byId.get(b)),
          directed: true,
          ...(res.break
            ? { break: res.break }
            : {
                mode: res.mode || "land",
                via: via?.length ? via : [[round((spot[a][0] + spot[b][0]) / 2), round((spot[a][1] + spot[b][1]) / 2)]],
              }),
        });
      }
    }
    councilRoute = {
      name: councilTour.name,
      tint: TINT["council-of-six"],
      note: councilTour.note,
      stops: cVisits.map((v) => v.place),
      refs: [...new Set(cVisits.flatMap((v) => v.refs))],
      visits: cVisits.map(({ at: _a, ...v }) => v),
    };
    routes.push(councilRoute);
  }

  const passages = [...legMap.values()];

  // Reference-only geographic titles (strictly seas, countries, ranges, rivers — ZERO story captions!).
  const geoName = (id) => groupData.byId.places.get(id).name;
  // Seas
  tell(say("atlantic"), { at: [108, 434], angle: 0, size: 19, kind: "sea", wrap: 10 });
  tell(geoName("bay-of-biscay"), { at: [272, 502], angle: 0, size: 16, kind: "sea", wrap: 9 });
  tell(geoName("english-channel"), { at: [330, 344], angle: -20, size: 16, kind: "sea" });
  tell(geoName("north-sea"), { at: [534, 152], angle: 0, size: 18, kind: "sea" });
  tell(say("mediterranean"), { at: [648, 768], angle: 2, size: 20, kind: "sea" });
  tell(geoName("archipelago"), { at: [1106, 756], angle: 0, size: 16, kind: "sea" });
  tell(geoName("black-sea"), { at: [1274, 526], angle: 0, size: 18.5, kind: "sea" });
  // Countries & historic regions (truthfully placed and clear of coasts, roads, and icons)
  tell(geoName("england"), { at: [414, 240], angle: 0, size: 15.8, kind: "region" });
  tell(geoName("france"), { at: [460, 466], angle: 0, size: 19.5, kind: "region" });
  tell(geoName("germany"), { at: [646, 336], angle: 0, size: 19.5, kind: "region" });
  tell(geoName("hungary"), { at: [872, 474], angle: 0, size: 16, kind: "region" });
  tell(geoName("transylvania"), { at: [1004, 463], angle: 0, size: 15.8, kind: "region" });
  tell(geoName("moldavia"), { at: [1114, 396], angle: 0, size: 15.8, kind: "region" });
  tell(geoName("turkey-land"), { at: [1278, 654], angle: 0, size: 16, kind: "region" });
  // Ranges & Rivers (positioned cleanly off mountain peaks, roads, and coasts)
  tell(geoName("carpathians"), { at: [960, 336], angle: -20, size: 16, kind: "range" });
  tell(say("alps"), { at: [690, 492], angle: -18, size: 16, kind: "range" });
  tell(say("pyrenees"), { at: [432, 558], angle: 12, size: 15.5, kind: "range" });
  tell(say("balkans"), { at: [1042, 598], angle: 2, size: 15.5, kind: "range" });
  tell(geoName("danube"), { at: [978, 536], angle: 8, size: 16, kind: "river" });

  // Reference furniture ONLY: title plaque + true 300-mile conformal scale bar, and wind compass rose.
  const [tx, ty, tw, th] = TITLE_BOX, tm = round(tx + tw / 2);
  const scaleWidth = Math.round(300 * G.unit("mi"));
  const barX = round(tm - scaleWidth / 2), barY = ty + 122;
  const scene = [
    M.plaque(tx, ty, tw, th, { kind: "plate" }),
    M.bar(barX, barY, scaleWidth, 4),
    M.rose(COMPASS_AT[0], COMPASS_AT[1], 42, { kind: "wind" }),
    northGlyph(COMPASS_AT, 42),
  ];
  tell(say("name"), { at: [tm, ty + 32], size: 22, kind: "polity" });
  tell(say("name-end"), { at: [tm, ty + 59], size: 21, kind: "polity" });
  tell(say("book"), { at: [tm, ty + 86], size: 15.5, kind: "plain" });
  tell(say("by"), { at: [tm, ty + 106], size: 14.5, kind: "plain" });
  tell(sheet.scale_label, { at: [tm, barY + 22], size: 14.5, kind: "plain" });

  const { coast, lakes } = G.buildCoast();
  const land = {
    coast,
    lakes,
    rivers: G.buildRivers(),
    ridges: G.buildRidges(),
    hills: G.buildHills(),
    forests: G.buildForests(),
    roads: G.buildRoads(say),
  };

  const drawn = group(scene);
  const geoSrc = buildSourceIndex(groupData, sheet.sources);
  const regionBox = (r) => {
    const pts = r.place_ids.filter((id) => spot[id]).map((id) => spot[id]);
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    const padX = Math.max(54, Math.round((Math.max(...xs) - Math.min(...xs)) * 0.14));
    const padY = Math.max(48, Math.round((Math.max(...ys) - Math.min(...ys)) * 0.16));
    const x0 = Math.max(16, Math.min(...xs) - padX), y0 = Math.max(16, Math.min(...ys) - padY);
    const x1 = Math.min(1384, Math.max(...xs) + padX), y1 = Math.min(944, Math.max(...ys) + padY);
    return [round(x0), round(y0), round(Math.max(140, x1 - x0)), round(Math.max(100, y1 - y0))];
  };

  const geography = {
    chart: "land",
    climate: "north",
    symbolScale: 0.56,
    forestDensity: 0.7,
    note: sheet.note,
    sources: geoSrc.list,
    structures: drawn.structures
      .map((s) => ({ ...s, points: s.points.map((p) => p.map(round)) }))
      .filter((s) => s.points.length > 2),
    ...(drawn.lines.length ? { lines: drawn.lines } : {}),
  };

  const places = {
    settlements,
    estimates,
    details,
    titles,
    regions: Object.fromEntries(
      scopeFilter(groupData.geography.regions, sheet.scope.region_ids).map((r) => [r.name, regionBox(r)]),
    ),
  };

  const book = {
    title: books[0].title,
    unit: books[0].unit,
    series: books[0].series,
    limits: books[0].limits,
    sources: bookSrc.list,
    routes,
  };

  tagSheet(groupData, SHEET, { geography, places, books: [book] });

  // Curl straight quotes inside tagSheet-derived place notes so zero straight apostrophes reach the reader.
  for (const entry of Object.values(places.about || {})) {
    if (entry.note) entry.note = curly(entry.note);
    if (entry.locator) entry.locator = curly(entry.locator);
  }

  // Attach dynamic group membership to The Council of Six route after tagSheet validation.
  const cg = (sheet.character_groups || [])[0];
  if (cg && councilRoute) {
    const members = cg.itinerary_ids.map((id) => soloByItId.get(id)?.name).filter(Boolean);
    if (members.length) {
      councilRoute.members = [...new Set(members)];
      if (cg.entity_id) councilRoute.entity_id = cg.entity_id;
    }
  }

  const map = {
    version: 1,
    standard: 3,
    id: SHEET,
    name: sheet.name,
    title: sheet.title,
    author: sheet.author,
    category: sheet.category,
    kind: sheet.kind,
    layout: "dense",
    preview: [0, 0, 1400, 960],
    geography: "geography.json",
    land: "land.json",
    places: "places.json",
    passages: "passages.json",
    books: ["book-01.json"],
  };

  for (const [file, doc] of Object.entries({ map, geography, land, places, passages, "book-01": book })) {
    writeText(path.join(dir, `${file}.json`), doc);
  }
  writeStage(dir, "live");
  return weigh(path.join(dir, "map.json"));
}

module.exports = { generate, SHEET };

if (require.main === module) {
  console.log(generate(process.argv[2]));
}
