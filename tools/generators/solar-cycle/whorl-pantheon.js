// Painted Sacred Window Triptych generator for `solar-whorl-pantheon`
// (*Mainframe's Nine Gods & Sacred Windows* · Tier 2 · Speculative · standard: 3).
//
// Three-register illuminated altarpiece (`chart: "elevation"`, `horizon: 958`):
//   UPPER  -> Dark cosmic vault with the transcendent Outsider strictly OUTSIDE the
//             glowing bronze Sacred Window holding Typhon's scan, Great Pas, Blind
//             Tartaros, Kypris, Phaea, Thelxiepeia | crimson Core Rift | Scylla,
//             Echidna, Molpe, Hierax, and Sphigx
//   MIDDLE -> Warm travertine parchment manteion colonnade holding Viron's 10 mortal &
//             chem vessels beneath planar zero-crossing projection rays (solid for
//             confirmed possessions, dashed for disputed Hyacinth & Pig, dotted for
//             Pas's embryo, plus the Outsider's outer starlight arc to Patera Silk)
//   LOWER  -> Midnight pelagic sea & stone shrines: Quadrifons' Iron Door & SilkHorn,
//             Blue's crimson-cowled Mother & Seawrack with midnight Neighbors, Urth's
//             Greater Scylla & Cilinia's Necropolis crypt (receiving Oreb's flight),
//             and Gaon's open-air Echidna rites without Sacred Windows
//
// 100% of prose, captions, tells, entities, events, citations, and 4 reading tours
// load strictly from `sources/solar-cycle/` via common.js and tools/kit/source.js.
"use strict";

const path = require("node:path");
const K = require("../../kit/shapes");
const { tidy, lean, weigh } = require("../../kit/write");
const { sheetWords, tagSheet } = require("../../kit/source");
const letters = require("../../../atlas/render/labels");
const {
  getGroup,
  getSheet,
  resolveSheetDir,
  buildSourceIndex,
  sheetTours,
  writeCompactJSON,
  writeStage,
} = require("./common");
const W = require("./whorl-pantheon-window");
const V = require("./whorl-pantheon-vessels");
const E = require("./whorl-pantheon-echoes");

const SHEET_ID = "solar-whorl-pantheon";
const { group, belongs, round } = K;

const TOUR_TINT = {
  "pan-murder-resurrection-pas": "#e2b13a",
  "pan-goddesses-vessels":       "#d66452",
  "pan-tartaros-lesser":         "#5cb8d8",
  "pan-blue-green-echoes":       "#68c49a",
};

// Every tour stop stands neatly BESIDE its figure or lower bezel corner so stop badges NEVER cover a face!
const STOP_AT = {
  // Tour 1: The Erasure & Return of Great Pas
  "pan-pas/outsider":      [142, 606],
  "pan-pas/echidna":       [1058, 278],
  "pan-pas/quetzal":       [732, 266],
  "pan-pas/resurrect":     [324, 278],
  // Tour 2: Kypris, Echidna & Scylla in Mortal Flesh
  "pan-ves/kypris-glass":  [646, 276],
  "pan-ves/mint-fragment": [668, 616],
  "pan-ves/scylla":        [784, 616],
  "pan-ves/jerboa":        [356, 616],
  // Tour 3: Blind Tartaros, Sphigx & the Seven Children
  "pan-sev/sacrifices":    [1156, 362],
  "pan-sev/tartaros":      [468, 616],
  "pan-sev/godling":       [328, 846],
  // Tour 4: Echoes on Blue, Green & Ancestral Urth
  "pan-bg/gaon":           [1278, 862],
  "pan-bg/mother":         [610, 838],
  "pan-bg/confirm":        [474, 846],
  "pan-bg/quadrifons":     [198, 844],
  "pan-bg/cilinia":        [966, 864],
};

const midpoint = ([ax, ay], [bx, by], bow = 18) => {
  const dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy) || 1;
  return [round((ax + bx) / 2 - (dy / len) * bow), round((ay + by) / 2 + (dx / len) * bow)];
};

const REGIONS = {
  "The Outsider & Mainframe’s Nine": [24, 18, 1352, 412],
  "Mortal & Chem Vessels in Viron":  [24, 430, 1352, 276],
  "Quadrifons & Darkday Whorl":      [24, 706, 376, 236],
  "Blue’s Sea & The Mother":         [396, 706, 334, 236],
  "Urth’s Crypt & Gaon’s Rites":     [724, 706, 652, 236],
};

// ── Programmatic Label Collision & Frame-Margin Self-Audit ──────────────────
function checkTitleClearance(titles) {
  const boxes = [];
  for (const [text, cfg] of Object.entries(titles)) {
    const [x, y] = cfg.at;
    const size = cfg.size || 16.5;
    const kind = cfg.kind || "plain";
    const upper = kind === "polity" || kind === "tier";
    const scale = 0.94 * (kind === "polity" ? 1.02 : kind === "tier" ? 0.92 : 1);
    const fs = size * scale;
    const lines = cfg.wrap ? letters.wrapped(text, cfg.wrap) : [text];
    const lineH = fs * 1.18;
    const maxW = Math.max(...lines.map((ln) =>
      letters.typeWidth(upper ? ln.toUpperCase() : ln, fs, !upper, fs * (upper ? 0.14 : 0.04)),
    ));
    const totalH = lines.length * lineH;
    const x0 = x - maxW / 2, x1 = x + maxW / 2;
    const y0 = y - totalH / 2 - fs * 0.12, y1 = y + totalH / 2 + fs * 0.12;
    boxes.push({ text, x0, x1, y0, y1, fs });
  }
  const faults = [];
  for (let i = 0; i < boxes.length; i++) {
    const a = boxes[i];
    if (a.x0 < 16 || a.x1 > 1384 || a.y0 < 16 || a.y1 > 944) {
      faults.push(`"${a.text}" nears/crosses frame (${round(a.x0)},${round(a.y0)}..${round(a.x1)},${round(a.y1)})`);
    }
    for (let j = i + 1; j < boxes.length; j++) {
      const b = boxes[j];
      const ox = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0);
      const oy = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0);
      if (ox > 1.5 && oy > 1.5) {
        faults.push(`"${a.text}" overlaps "${b.text}" by ${round(ox)}x${round(oy)}`);
      }
    }
  }
  if (faults.length) {
    throw new Error(`${SHEET_ID} label clearance check failed:\n  - ${faults.join("\n  - ")}`);
  }
}

// ── Build All Resting Typography (EVERY line >= 16.2u -> >= 14.6u in Relief!) ─
function buildTitles(groupData, sheet, say) {
  const ent = (id) => groupData.byId.entities.get(id).name;
  const titles = {};
  const put = (text, at, size, kind = "plain", more = {}) => {
    if (titles[text]) throw new Error(`${SHEET_ID}: duplicate title "${text}"`);
    titles[text] = { at: at.map(round), size, kind, ...more };
  };

  // Top-Left Masthead Title & Series Credit (raised cleanly above Outsider's golden ray!)
  put(sheet.name, [286, 54], 25.5, "polity", { wrap: 24 });
  put(`${sheet.title} · ${sheet.author}`, [286, 102], 16.5, "plain");

  // Top-Center Transcendent Outsider (clear above & below the elliptical sunburst corona!)
  put(ent("the-outsider"), [700, 29], 19.2, "plain");
  put(say("outsider-tag"), [700, 126], 16.4, "plain");

  // Top-Right 4-Row Visual Key inside chamfered bronze tablet
  put(say("key-confirmed"), [1234, 38], 16.2, "plain");
  put(say("key-disputed"),  [1234, 65], 16.2, "plain");
  put(say("key-patronage"), [1234, 92], 16.2, "plain");
  put(say("key-corewar"),   [1234, 119], 16.2, "plain");

  // Inside Grand Sacred Window — Faction Headers (centered over Nine-God interior x = 198..1352!)
  put(say("hdr-loyal"),  [456, 178], 18.2, "tier");
  put(say("hdr-rebels"), [1034, 178], 18.2, "tier");

  // External Mortal Urth Scan (STRICTLY OUTSIDE Mainframe's left bezel!) & 6 Major Deities inside
  put(ent("typhon"),          [124, 294], 16.8, "plain");
  put(say("cap-scan"),        [124, 316], 16.2, "plain");
  put(ent("pas"),             [288, 312], 19.0, "plain");
  put(ent("tartaros"),        [450, 308], 17.8, "plain");
  put(ent("kypris"),          [614, 306], 18.2, "plain");
  put(say("cap-kypris-nine"), [614, 328], 16.2, "warning");
  // Sits cleanly to the right of the unbroken crimson Core Rift (ZERO break, ZERO line through text!)
  put(say("cap-rift"),        [790, 366], 16.2, "warning", { wrap: 12 });
  put(ent("scylla"),          [826, 308], 18.2, "plain");
  put(ent("echidna"),         [1022, 312], 19.0, "plain");
  put(ent("sphigx"),          [1218, 308], 17.8, "plain");

  // Inside Grand Sacred Window — 4 Lesser Children
  put(ent("phaea"),       [362, 402], 16.6, "plain");
  put(ent("thelxiepeia"), [514, 402], 16.6, "plain");
  put(ent("molpe"),       [924, 402], 16.6, "plain");
  put(ent("hierax"),      [1122, 402], 16.6, "plain");

  // Middle Register — Warm Parchment Colonnade Header placed in 100% ray-free open parchment bay (x = 78..246, y = 446..486!)
  put(say("hdr-vessels"),   [162, 466], 18.0, "tier", { wrap: 16 });

  put(ent("patera-silk"),   [116, 670], 17.2, "plain");
  put(ent("pig"),           [226, 670], 17.2, "plain");
  put(say("cap-pig"),       [226, 692], 16.2, "warning");
  put(ent("patera-jerboa"), [330, 670], 16.8, "plain");
  put(ent("auk"),           [444, 670], 17.4, "plain");
  put(ent("hyacinth"),      [538, 670], 17.0, "plain");
  put(say("cap-hyacinth"),  [538, 692], 16.2, "warning");
  put(ent("maytera-mint"),  [646, 670], 16.8, "plain");
  put(say("cap-mint"),      [646, 692], 16.2, "plain");
  put(ent("chenille"),      [760, 670], 17.4, "plain");
  put(ent("oreb"),          [884, 670], 17.4, "plain");
  put(ent("maytera-marble"),[1032, 670], 16.8, "plain");
  put(say("cap-marble"),    [1032, 692], 16.2, "plain");
  put(ent("general-saba"),  [1218, 670], 17.0, "plain");
  put(say("cap-saba"),      [1218, 692], 16.2, "plain");

  // Lower Register — Four Echo Scenes + Darkday Clawed Godling Motif
  put(say("cap-quadrifons"), [164, 766], 17.6, "plain");
  put(say("cap-quad-open"),  [164, 916], 16.2, "warning");
  put(ent("silkhorn"),       [264, 916], 17.0, "plain");
  put(say("cap-godling"),    [346, 744], 16.2, "plain");

  put(ent("the-mother"),     [568, 742], 18.4, "plain");
  put(say("cap-mother-open"),[568, 916], 16.2, "warning");
  put(ent("seawrack"),       [676, 916], 17.0, "plain");

  put(ent("greater-scylla"), [806, 774], 17.6, "plain");
  put(ent("cilinia"),        [944, 916], 17.2, "plain");
  put(say("cap-cilinia"),    [1036, 776], 16.2, "plain");

  put(say("cap-gaon"),       [1242, 742], 17.8, "plain");
  put(say("cap-gaon-sub"),   [1242, 916], 16.2, "plain");

  checkTitleClearance(titles);
  return titles;
}

// ── Main Generator ──────────────────────────────────────────────────────────
function generate(outBase) {
  const groupData = getGroup();
  const { sheet } = getSheet(SHEET_ID);
  const { say } = sheetWords(groupData, SHEET_ID);
  const dir = resolveSheetDir(SHEET_ID, outBase);

  const tours = sheetTours(groupData, SHEET_ID);
  const [tPas, tVes, tTar, tBg] = tours.map((t) => t.name);

  const OWNED = {
    outsider:          [tPas, tBg],
    "outsider-kypris": [tPas, tVes],
    "outsider-pas":    [tPas],
    typhon:            [tPas],
    pas:               [tPas, tVes],
    tartaros:          [tTar],
    kypris:            [tPas, tVes],
    rift:              [tPas],
    scylla:            [tPas, tVes, tBg],
    echidna:           [tPas, tVes, tBg],
    sphigx:            [tTar],
    phaea:             [tTar],
    thelxiepeia:       [tTar],
    molpe:             [tPas, tTar],
    hierax:            [tPas, tTar],
    "outsider-silk":   [tPas],
    "silk-pig":        [tTar],
    "pas-jerboa":      [tPas, tVes],
    "tartaros-auk":    [tTar],
    "kypris-hyacinth": [tVes],
    "kypris-mint":     [tVes],
    "kypris-chenille": [tVes],
    "scylla-chenille": [tVes],
    "scylla-oreb":     [tVes, tBg],
    "echidna-marble":  [tPas, tVes],
    "sphigx-saba":     [tTar],
    silk:              [tPas, tTar],
    pig:               [tTar],
    jerboa:            [tPas, tVes],
    auk:               [tTar],
    hyacinth:          [tVes],
    mint:              [tPas, tVes],
    chenille:          [tVes],
    oreb:              [tVes, tBg],
    marble:            [tPas, tVes],
    saba:              [tTar],
    quadrifons:        [tBg],
    godling:           [tTar],
    neighbors:         [tBg],
    mother:            [tBg],
    cilinia:           [tBg],
    gaon:              [tBg],
  };
  const own = (key, ...parts) => {
    const names = OWNED[key];
    return names && names.length ? belongs(names.length === 1 ? names[0] : names, ...parts) : group(...parts);
  };

  const rawArt = group(
    W.drawUpperRegister(own),
    V.drawMiddleRegister(own),
    E.drawLowerRegister(own),
  );
  const art = tidy(lean(rawArt, { off: 0.28 }));

  const titles = buildTitles(groupData, sheet, say);

  const settlements = {};
  const passages = new Map();
  const src = buildSourceIndex(groupData);
  const aboutSrc = buildSourceIndex(groupData, sheet.sources);

  const routes = tours.map((tour) => {
    const visits = tour.stops.map((stop) => {
      const at = STOP_AT[stop.id];
      if (!at) throw new Error(`${SHEET_ID}: missing STOP_AT for "${stop.id}"`);
      const ev = stop.event_id ? groupData.byId.events.get(stop.event_id) : null;
      const placeName = stop.label || ev?.name || stop.place;
      settlements[placeName] = { at: at.map(round), minZoom: 16, kind: "illustrated" };
      return {
        id: stop.id,
        place: placeName,
        label: stop.label || ev?.name || placeName,
        locator: stop.locator || ev?.locator || "",
        note: stop.note || ev?.note || "",
        refs: src.refs(stop.refs || ev?.refs || []),
      };
    });
    visits.slice(1).forEach((v, i) => {
      const from = visits[i].place;
      const to = v.place;
      const key = `${from}>${to}`;
      if (!passages.has(key) && !passages.has(`${to}>${from}`)) {
        passages.set(key, {
          from,
          to,
          via: [midpoint(settlements[from].at, settlements[to].at, i % 2 === 0 ? 18 : -18)],
          mode: "sea",
        });
      }
    });
    return {
      name: tour.name,
      tint: TOUR_TINT[tour.id] || "#d9a436",
      major: Boolean(tour.major),
      note: tour.note,
      refs: [...new Set(visits.flatMap((v) => v.refs))],
      stops: visits.map((v) => v.place),
      visits,
    };
  });

  const geography = {
    chart: "elevation",
    horizon: 958,
    brief: sheet.brief,
    note: sheet.note,
    sources: aboutSrc.list,
    structures: art.structures,
    lines: art.lines,
  };
  const places = { settlements, titles, regions: REGIONS };
  const book01 = {
    title: sheet.title,
    series: sheet.title,
    unit: "book",
    sources: src.list,
    routes,
  };
  const mapDoc = {
    version: 1,
    id: SHEET_ID,
    name: sheet.name,
    title: sheet.title,
    author: sheet.author,
    category: sheet.category,
    ...(sheet.tier ? { tier: sheet.tier } : {}),
    standard: 3,
    layout: "dense",
    preview: [14, 14, 1372, 932],
    geography: "geography.json",
    places: "places.json",
    passages: "passages.json",
    books: ["book-01.json"],
  };

  tagSheet(groupData, SHEET_ID, { geography, places, books: [book01] });

  // Apply source-backed sheet wording overrides for Hyacinth, Kypris & Patera Jerboa click-notes
  const entityNotes = sheet.wording?.entity_notes || {};
  const entityLocators = sheet.wording?.entity_locators || {};
  for (const [eid, noteText] of Object.entries(entityNotes)) {
    const entName = groupData.byId.entities.get(eid)?.name;
    if (entName && places.about?.[entName]) {
      places.about[entName].note = noteText;
    }
  }
  for (const [eid, locText] of Object.entries(entityLocators)) {
    const entName = groupData.byId.entities.get(eid)?.name;
    if (entName && places.about?.[entName]) {
      places.about[entName].locator = locText;
      if (eid === "patera-jerboa" && places.about[entName].told) {
        places.about[entName].told.through = "return-to-the-whorl/ch17";
      }
    }
  }

  writeCompactJSON(path.join(dir, "map.json"), mapDoc);
  writeCompactJSON(path.join(dir, "geography.json"), geography);
  writeCompactJSON(path.join(dir, "places.json"), places);
  writeCompactJSON(path.join(dir, "passages.json"), [...passages.values()]);
  writeCompactJSON(path.join(dir, "book-01.json"), book01);
  writeStage(dir, "live");

  const stats = weigh(path.join(dir, "map.json"));
  console.log(
    `[${SHEET_ID}] wrote ${dir} | structures=${art.structures.length} lines=${art.lines.length} titles=${Object.keys(titles).length} about=${Object.keys(places.about || {}).length} tours=${routes.length} stops=${routes.reduce((n, r) => n + r.stops.length, 0)} | plate=${(stats.bytes / 1024).toFixed(1)} KiB / ${(stats.limit / 1024).toFixed(0)} KiB`,
  );
  return stats;
}

module.exports = { generate };

if (require.main === module) {
  generate(process.argv[2]);
}
