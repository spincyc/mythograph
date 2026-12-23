// Sheet 1: pirate-freedom (The Caribbean & Spanish Main) — Pure Visual Renderer.
// Reads all places, topological passages, breaks, itineraries, visits, limits, and Track B citations
// strictly from sources/pirate-freedom/ via tools/kit/source.js. Holds only Natural Earth vectors,
// canvas coordinates, polyline bends, zoom tiers, region boxes, and plate chrome.
"use strict";

const path = require("path");
const { round } = require("../../kit/shapes");
const { faults, weigh } = require("../../kit/write");
const {
  DATA,
  loadPirateFreedomSheet,
  scopeFilter,
  readJSON,
  writeJSON,
  writeStage,
  resolveSheetDir,
  sheetBooks,
  placeTier,
  legNames,
} = require("./common");
const { sheetWords, tagSheet } = require("../../kit/source");

function organicCoastFromOctagon(ring) {
  if (ring.length !== 8) return ring;
  let cx = 0, cy = 0;
  for (const [x, y] of ring) { cx += x; cy += y; }
  cx /= ring.length;
  cy /= ring.length;
  const seed = Math.round(cx * 13.7 + cy * 31.3) & 0xffff;
  const wave = (k, freq, phase) => Math.sin(seed * 0.017 + k * freq + phase);
  const out = [];
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length];
    const vx = a[0] - cx, vy = a[1] - cy;
    const rScale = 1 + 0.14 * wave(i, 1.9, 0.4) + 0.07 * wave(i, 3.7, 1.8);
    out.push([round(cx + vx * rScale), round(cy + vy * rScale)]);
    const mx = (a[0] + b[0]) * 0.5, my = (a[1] + b[1]) * 0.5;
    const mvx = mx - cx, mvy = my - cy;
    const mScale = 0.96 + 0.16 * wave(i + 0.5, 2.3, 2.1) - 0.06 * wave(i + 0.5, 4.1, 0.7);
    out.push([round(cx + mvx * mScale), round(cy + mvy * mScale)]);
  }
  return out;
}

// Projected canvas coordinates & label offsets keyed by canonical place ID (Natural Earth ±1px).
const SETTLEMENT_LAYOUT = {
  "havana": { at: [595, 234], offset: [-10, -8] },
  "miami": { at: [675, 130], offset: [9, 2] },
  "veracruz": { at: [87, 392], offset: [11, 2] },
  "port-royal": { at: [798, 442], offset: [11, 7] },
  "long-bay": { at: [818, 436], offset: [10, -8], minZoom: 1.5 },
  "tortuga": { at: [947, 358], offset: [0, -16] },
  "san-domingo": { at: [1053, 421], offset: [10, 5] },
  "cow-island": { at: [917, 437], offset: [-10, 12] },
  "fat-virgin-island": { at: [1258, 420], offset: [9, -8] },
  "spanish-town-vg": { at: [1259, 437], offset: [-10, 10], minZoom: 2.0 },
  "curacao": { at: [1090, 675], offset: [10, -4] },
  "pearl-islands": { at: [556, 662], offset: [11, 3] },
  "gulf-of-saint-blaise": { at: [721, 777], offset: [10, -6], minZoom: 1.6 },
  "portobelo": { at: [694, 778], offset: [-10, -10] },
  "santa-maria": { at: [766, 835], offset: [10, 4] },
  "maracaibo": { at: [990, 734], offset: [-10, 4] },
  "gibraltar": { at: [1011, 790], offset: [10, 4] },
  "rio-hato": { at: [676, 825], offset: [-10, 8] },
  "puntarenas": { at: [504, 761], offset: [-10, 10] },
  "managua": { at: [451, 675], offset: [-10, 6] },
};

const ESTIMATE_AT = {
  "our-lady-of-bethlehem": [579, 245],
  "hispaniola-buccaneer-coast": [929, 374],
  "valentins-cave": [953, 385],
  "parlay-clearing": [988, 396],
  "big-cayemite": [912, 415],
  "vanderhorsts-plantation": [1265, 433],
  "pigeon-island-fort": [992, 720],
  "sea-lanes-capture": [457, 286],
  "rosa-capture-grounds": [1028, 486],
  "castillo-blanco-grounds": [845, 540],
  "bay-of-campeche-wreck": [173, 352],
  "atlantic-passage-coruna": [1352, 256],
  "south-atlantic-magellan": [1371, 712],
  "pacific-approach-callao": [741, 928],
  "northern-approach-parishes": [704, 36],
};

const DETAIL_LAYOUT = {
  "castillo-del-morro": { at: [597, 232], minZoom: 2.4 },
  "san-juan-de-ulua": { at: [89, 391], minZoom: 2.4 },
  "panama-city": { at: [703, 811], offset: [10, 2], minZoom: 1.3 },
  "lake-bayana": { at: [726, 794], offset: [10, 3], minZoom: 2.0 },
  "lookout-island": { at: [998, 716], minZoom: 2.1 },
  "morant-point": { at: [824, 444], minZoom: 2.0 },
  "lady-marie-cape": { at: [892, 416], minZoom: 2.1 },
  "gulf-of-gonave": { at: [935, 405], minZoom: 1.8 },
  "jamaica-channel": { at: [865, 432], minZoom: 1.8 },
  "windward-passage": { at: [895, 368], minZoom: 1.7 },
  "yucatan-channel": { at: [462, 294], minZoom: 1.8 },
  "florida-straits": { at: [648, 178], minZoom: 1.7 },
  "old-bahama-channel": { at: [742, 268], minZoom: 1.9 },
  "gulf-of-venezuela": { at: [996, 684], minZoom: 1.7 },
  "kuna-village": { at: [730, 790], minZoom: 2.2 },
};

const REGION_BOX = {
  "reg-cuba-threshold": [500, 100, 320, 220],
  "reg-gulf-new-spain": [40, 220, 440, 270],
  "reg-jamaica-hispaniola": [740, 310, 360, 220],
  "reg-virgin-islands": [1140, 340, 240, 210],
  "reg-nicaragua-costa-rica": [410, 580, 230, 240],
  "reg-isthmus-darien": [620, 720, 220, 210],
  "reg-maracaibo-main": [910, 620, 240, 240],
};

const TITLE_LAYOUT = {
  "gulf-of-mexico": [310, 148, 0, 18],
  "atlantic-ocean": [1148, 292, -8, 17],
  "caribbean-sea": [958, 578, -6, 20],
  "pacific-ocean": [485, 868, 18, 16],
  "cuba": [715, 296, 18, 13],
  "hispaniola": [994, 396, 12, 11],
  "jamaica": [775, 424, 0, 10],
  "yucatan": [356, 366, 0, 13],
  "new-spain": [116, 466, 24, 13],
  "spanish-main": [1082, 774, -6, 14],
  "bahamas": [832, 210, 42, 10],
};

// Pure visual polyline bend waypoints keyed by canonical connection ID.
const PASSAGE_VIA = {
  "conn-northern-approach-nj-parishes-to-havana": [[686, 105], [648, 175]],
  "conn-northern-approach-nj-parishes-to-miami": [[692, 82]],
  "conn-havana-to-our-lady-of-bethlehem": [[586, 240]],
  "conn-havana-to-veracruz": [[462, 276], [286, 310], [166, 355]],
  "conn-veracruz-to-atlantic-passage-to-coruna": [[260, 290], [492, 240], [662, 186], [960, 200], [1200, 232]],
  "conn-atlantic-passage-to-coruna-to-caribbean-sea-lanes-capture": [[1160, 230], [835, 224], [610, 212], [500, 250]],
  "conn-veracruz-to-caribbean-sea-lanes-capture": [[220, 326], [358, 296]],
  "conn-caribbean-sea-lanes-capture-to-port-royal": [[516, 356], [662, 422]],
  "conn-port-royal-to-tortuga": [[854, 412], [902, 368]],
  "conn-tortuga-to-hispaniola-buccaneer-coast": [[938, 367]],
  "conn-hispaniola-buccaneer-coast-to-valentin-s-cave": [[941, 380]],
  "conn-hispaniola-buccaneer-coast-to-parlay-clearing": [[958, 385]],
  "conn-parlay-clearing-to-san-domingo": [[1036, 398], [1062, 412]],
  "conn-atlantic-passage-to-coruna-to-san-domingo": [[1264, 322], [1142, 386]],
  "conn-san-domingo-to-fat-virgin-island": [[1145, 434], [1214, 428]],
  "conn-vanderhorst-s-plantation-to-spanish-town-virgin-gorda": [[1262, 435]],
  "conn-spanish-town-virgin-gorda-to-fat-virgin-island": [[1254, 429]],
  "conn-fat-virgin-island-to-rosa-capture-grounds": [[1180, 466], [1100, 480]],
  "conn-rosa-capture-grounds-to-castillo-blanco-grounds": [[944, 514]],
  "conn-atlantic-passage-to-coruna-to-castillo-blanco-grounds": [[1220, 395], [1050, 488], [938, 526]],
  "conn-castillo-blanco-grounds-to-port-royal": [[818, 496]],
  "conn-port-royal-to-big-cayemite": [[856, 432], [890, 420]],
  "conn-big-cayemite-to-tortuga": [[922, 392], [932, 370]],
  "conn-tortuga-to-valentin-s-cave": [[948, 372]],
  "conn-valentin-s-cave-to-cow-island": [[905, 392], [888, 424], [904, 436]],
  "conn-tortuga-to-cow-island": [[900, 384], [888, 424], [906, 436]],
  "conn-castillo-blanco-grounds-to-cow-island": [[882, 490]],
  "conn-port-royal-to-cow-island": [[860, 450]],
  "conn-cow-island-to-long-bay": [[868, 444]],
  "conn-long-bay-to-pearl-islands": [[732, 516], [642, 594]],
  "conn-port-royal-to-pearl-islands": [[724, 520], [636, 596]],
  "conn-pearl-islands-to-gulf-of-saint-blaise": [[614, 712], [680, 746]],
  "conn-gulf-of-saint-blaise-to-portobelo": [[708, 782]],
  "conn-portobelo-to-santa-maria": [[718, 796], [744, 816]],
  "conn-santa-maria-to-long-bay": [[746, 756], [776, 608], [806, 494]],
  "conn-santa-maria-to-port-royal": [[744, 752], [774, 606], [794, 496]],
  "conn-long-bay-to-curacao": [[922, 512], [1020, 600]],
  "conn-port-royal-to-curacao": [[912, 518], [1016, 604]],
  "conn-curacao-to-pigeon-island-fort": [[1046, 682], [1006, 696]],
  "conn-pigeon-island-fort-to-maracaibo": [[991, 727]],
  "conn-maracaibo-to-gibraltar": [[998, 764]],
  "conn-gibraltar-to-port-royal": [[994, 716], [966, 646], [892, 540]],
  "conn-maracaibo-to-port-royal": [[990, 704], [954, 632], [882, 530]],
  "conn-pearl-islands-to-south-atlantic-exit-magellan": [[710, 650], [920, 622], [1140, 648], [1280, 688]],
  "conn-pacific-approach-saddle-islands-callao-to-rio-hato": [[706, 876]],
  "conn-rio-hato-to-puntarenas": [[622, 822], [558, 796]],
  "conn-puntarenas-to-managua": [[476, 720]],
  "conn-managua-to-veracruz": [[398, 636], [304, 578], [190, 502], [116, 444]],
  "conn-veracruz-to-bay-of-campeche-shipwreck": [[134, 372]],
  "conn-port-royal-to-hispaniola-buccaneer-coast": [[868, 408], [908, 384]],
  "conn-valentin-s-cave-to-parlay-clearing": [[970, 391]],
  "conn-spanish-town-virgin-gorda-to-rosa-capture-grounds": [[1178, 472], [1096, 482]],
  "conn-big-cayemite-to-cow-island": [[894, 424], [904, 434]],
  "conn-cow-island-to-pearl-islands": [[800, 534], [678, 608]],
  "conn-pearl-islands-to-portobelo": [[610, 722], [662, 756]],
  "conn-long-bay-to-maracaibo": [[912, 540], [968, 646]],
  "conn-hispaniola-buccaneer-coast-to-rosa-capture-grounds": [[1020, 400], [1072, 444]],
  "conn-rosa-capture-grounds-to-long-bay": [[926, 466], [858, 446]],
  "conn-curacao-to-maracaibo": [[1040, 686], [998, 706]],
  "conn-portobelo-to-maracaibo": [[786, 726], [898, 678], [978, 696]],
  "conn-long-bay-to-portobelo": [[772, 566], [730, 686]],
  "conn-castillo-blanco-grounds-to-portobelo": [[790, 648], [736, 724]],
  "conn-castillo-blanco-grounds-to-big-cayemite": [[878, 482]],
  "conn-cow-island-to-portobelo": [[834, 578], [758, 692]],
  "conn-cow-island-to-santa-maria": [[852, 594], [790, 720]],
  "conn-cow-island-to-maracaibo": [[948, 562], [978, 660]],
  "conn-cow-island-to-gulf-of-saint-blaise": [[846, 578], [768, 696]],
  "conn-gulf-of-saint-blaise-to-maracaibo": [[810, 718], [912, 676], [984, 696]],
  "conn-portobelo-to-curacao": [[818, 704], [964, 650]],
  "conn-santa-maria-to-maracaibo": [[828, 720], [932, 676], [988, 696]],
  "conn-pigeon-island-fort-to-gibraltar": [[998, 755]],
};

function buildLandMap(outBase) {
  const dir = resolveSheetDir("pirate-freedom", outBase);
  const { group, sheet, buildSourceIndex } = loadPirateFreedomSheet("pirate-freedom");

  const baseLand = readJSON(path.join(__dirname, "land-base.json"));
  const { road } = sheetWords(group, "pirate-freedom");
  const land = {
    ...baseLand,
    roads: baseLand.roads.map(({ road_id: id, ...line }) => ({ name: road(id), ...line })),
    coast: baseLand.coast.map(organicCoastFromOctagon),
  };

  const scopedPlaces = scopeFilter(group.geography.places, sheet.scope.place_ids);
  const settlements = {};
  const estimates = {};
  const details = {};
  const titles = {};

  for (const place of scopedPlaces) {
    const tier = placeTier(sheet, place.id);
    if (tier === "settlement") {
      const lay = SETTLEMENT_LAYOUT[place.id];
      if (!lay) throw new Error(`Missing SETTLEMENT_LAYOUT for ${place.id}`);
      settlements[place.name] = {
        at: lay.at,
        offset: lay.offset,
        ...(place.major ? { major: true } : {}),
        ...(lay.minZoom ? { minZoom: lay.minZoom } : {}),
        kind: place.kind,
      };
    } else if (tier === "estimate") {
      const at = ESTIMATE_AT[place.id];
      if (!at) throw new Error(`Missing ESTIMATE_AT for ${place.id}`);
      estimates[place.name] = at;
    } else if (tier === "detail") {
      const lay = DETAIL_LAYOUT[place.id];
      if (!lay) throw new Error(`Missing DETAIL_LAYOUT for ${place.id}`);
      details[place.name] = {
        at: lay.at,
        ...(lay.offset ? { offset: lay.offset } : {}),
        minZoom: lay.minZoom,
        kind: place.kind,
      };
    } else if (tier === "title") {
      const lay = TITLE_LAYOUT[place.id];
      if (!lay) throw new Error(`Missing TITLE_LAYOUT for ${place.id}`);
      titles[place.name] = [...lay, place.kind];
    }
  }

  const scopedRegions = scopeFilter(group.geography.regions, sheet.scope.region_ids);
  const regions = {};
  for (const reg of scopedRegions) {
    const box = REGION_BOX[reg.id];
    if (!box) throw new Error(`Missing REGION_BOX for ${reg.id}`);
    regions[reg.name] = box;
  }

  const geoSrc = buildSourceIndex(sheet.sources);
  const geography = {
    chart: "land",
    brief: sheet.brief,
    climate: "none",
    symbolScale: 0.62,
    compass: [1182, 162],
    cartouche: [215, 772],
    scale: { label: sheet.scale_label, width: 200 },
    ships: [
      [255, 198, 0.72],
      [674, 514, 0.76],
      [1146, 558, 0.72],
      [964, 168, 0.56],
    ],
    note: sheet.note,
    sources: geoSrc.list,
  };

  const scopedConns = scopeFilter(group.geography.connections, sheet.scope.connection_ids);
  const [srcBook] = sheetBooks(group, "pirate-freedom");
  const passages = scopedConns.map((c) => ({
    from: c.from,
    to: c.to,
    ...(c.mode ? { mode: c.mode } : {}),
    ...(c.directed ? { directed: true } : {}),
    ...(c.traveler_ids ? { names: legNames([srcBook], c) } : {}),
    ...(c.break ? { break: c.break } : {}),
    ...(PASSAGE_VIA[c.id] ? { via: PASSAGE_VIA[c.id] } : {}),
  }));

  const bookSrc = buildSourceIndex([], { autoAdd: true });

  const routes = srcBook.routes.map((rt) => {
    const outVisits = rt.visits.map((v) => ({
      id: v.id,
      place: v.place,
      label: v.label,
      locator: v.locator,
      note: v.note,
      refs: bookSrc.refs(v.refs),
      ...(v.links ? { links: v.links } : {}),
    }));
    const refs = [...new Set(outVisits.flatMap((v) => v.refs))];
    return {
      name: rt.name,
      ...(rt.major ? { major: true } : {}),
      time: rt.time,
      note: rt.note,
      stops: outVisits.map((v) => v.place),
      refs,
      visits: outVisits,
    };
  });

  // Filter passages strictly to legs used by active routes and assert zero missing legs.
  const usedLegs = new Set();
  for (const rt of routes) {
    for (let i = 1; i < rt.stops.length; i++) {
      usedLegs.add(rt.stops[i - 1] + "||" + rt.stops[i]);
    }
  }
  const activePassages = passages.filter((p) =>
    p.directed
      ? usedLegs.has(p.from + "||" + p.to)
      : usedLegs.has(p.from + "||" + p.to) || usedLegs.has(p.to + "||" + p.from)
  );
  const missingLegs = [];
  for (const rt of routes) {
    for (let i = 1; i < rt.stops.length; i++) {
      const a = rt.stops[i - 1], b = rt.stops[i];
      if (a === b) continue;
      const ok = activePassages.some((p) =>
        (p.from === a && p.to === b && (!p.names || p.names.includes(rt.name))) ||
        (!p.directed && p.from === b && p.to === a)
      );
      if (!ok) missingLegs.push(`${rt.name}: ${a} -> ${b}`);
    }
  }
  if (missingLegs.length) {
    throw new Error("pirate-freedom missing passages:\n  " + missingLegs.join("\n  "));
  }

  const book = {
    title: srcBook.title,
    series: srcBook.series,
    limits: srcBook.limits,
    sources: bookSrc.list,
    routes,
  };

  const places = {
    settlements,
    estimates,
    details,
    regions,
    titles,
    within: {},
  };

  const wrong = faults({
    id: sheet.sheet_id,
    name: sheet.name,
    note: geography.note,
    sources: geography.sources,
    geography,
    places,
    passages: activePassages,
    books: [book],
  });
  if (wrong.length) throw new Error("pirate-freedom faults:\n  " + wrong.join("\n  "));

  const map = {
    version: 1,
    id: sheet.sheet_id,
    name: sheet.name,
    title: sheet.title,
    author: sheet.author,
    category: sheet.category,
    layout: "dense",
    preview: [440, 115, 810, 505],
    geography: "geography.json",
    land: "land.json",
    places: "places.json",
    passages: "passages.json",
    books: ["pirate-freedom.json"],
  };

  tagSheet(group, "pirate-freedom", { geography, places, books: [book] });
  writeJSON(path.join(dir, "map.json"), map);
  writeJSON(path.join(dir, "geography.json"), geography);
  writeJSON(path.join(dir, "land.json"), land);
  writeJSON(path.join(dir, "places.json"), places);
  writeJSON(path.join(dir, "passages.json"), activePassages);
  writeJSON(path.join(dir, "pirate-freedom.json"), book);
  writeStage(dir, "live");

  return weigh(path.join(dir, "map.json"));
}

module.exports = { buildLandMap };
