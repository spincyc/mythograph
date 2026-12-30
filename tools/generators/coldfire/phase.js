// Standard-3 museum-print structural elevation plate for coldfire-phase
// ("One Street, from Noon to True Night").
// Presents Jaggonath street from Noon to True Night across four measured architectural phase bays
// (horizon: 960, sOf = 0, tOf = 0, zero dark painted skies or cartoon figures), with four
// toggleable geography.overlays[] (one for each canonical fae power) and both reading tours
// loaded strictly from sources/coldfire/.
"use strict";

const path = require("node:path");
const { tidy, lean, faults, weigh } = require("../../kit/write");
const { misdrawn } = require("../../kit/sheets/cutaway");
const { outBase, tagSheet, tellNames } = require("../../kit/source");
const {
  loadColdfireGroup,
  loadColdfireSheet,
  buildSourceIndex,
  sheetTours,
  resolveSheetDir,
  writeCompactJSON,
  writeStage,
} = require("./common");
const { scene, STREET } = require("./phase-scene");

const SHEET = "coldfire-phase";

const TOUR_TINT = {
  "fae-street": "#b87420",
  "fae-four": "#2b6e9e",
};

// All 11 scoped Jaggonath & celestial places seated cleanly inside their architectural phase bays.
// Every resting landmark is boldly titled in places.titles so pin anchors use minZoom: 16, kind: "illustrated".
const PLACE_LAYOUT = {
  jaggonath: { at: [122, 496], kind: "city" },
  "the-core": { at: [535, 86], detail: true },
  "det-fae-shoppe": { at: [280, 504] },
  "jaggonath-plaza": { at: [462, 536], name: "The central plaza" },
  "det-senzeis-house": { at: [626, 480] },
  "patriarchs-chambers": { at: [776, 452] },
  "det-jaggonath-cathedral": { at: [868, 494], name: "The cathedral", detail: true },
  "cathedral-relic-chamber": { at: [868, 704], name: "The relic chamber" },
  "three-moons": { at: [868, 66] },
  "narilkas-home": { at: [1120, 486] },
  annex: { at: [1276, 458] },
};

const TOUR_STOPS = {
  "street/noon": "jaggonath",
  "street/shop": "det-fae-shoppe",
  "street/siren": "jaggonath-plaza",
  "street/burned": "det-senzeis-house",
  "street/windows": "patriarchs-chambers",
  "street/violet": "narilkas-home",
  "street/dark": "annex",
  "four/sun": "cathedral-relic-chamber",
  "four/earth": "jaggonath-plaza",
  "four/tide": "three-moons",
  "four/night": "annex",
};

// Clean resting archival typography (ALL >= 15.6u so rendered size stays crisp on laptop & print).
function buildTitles(group, sheet) {
  const { byId } = group;
  const titles = {};
  const ids = {};
  const put = (text, at, size, kind = "plain", extra = {}) => {
    if (titles[text]) throw new Error(`${SHEET}: duplicate resting title "${text}"`);
    titles[text] = { at, size, kind, ...extra };
  };
  const bindItem = (itemId, at, size, kind = "tier", extra = {}) => {
    const rec = byId.items.get(itemId);
    put(rec.name, at, size, kind, extra);
    ids[rec.name] = itemId;
  };
  const bindSys = (sysId, at, size, kind = "plain", extra = {}) => {
    const rec = byId.systems_and_motifs.get(sysId);
    put(rec.name, at, size, kind, extra);
    ids[rec.name] = sysId;
  };

  // Top Celestial Register titles (4 bays)
  bindItem("fae-solar", [244, 106], 21, "tier");
  put(byId.places.get("the-core").name, [535, 146], 17.2, "plain");
  bindItem("fae-tidal", [798, 146], 20, "tier");
  put(byId.places.get("three-moons").name, [946, 146], 15.8, "plain");
  bindItem("fae-dark", [1152, 106], 21, "tier");

  // Street Architectural Bay titles
  put("Jaggonath", [122, 260], 18.0, "tier");
  put("The Fae Shoppe", [280, 260], 16.5, "plain");
  put("The central plaza", [468, 260], 16.5, "plain");
  put("Senzei’s house", [626, 260], 16.2, "plain");
  put("The Patriarch’s rooms", [774, 294], 15.8, "plain", { wrap: 14 });
  put("The cathedral", [868, 214], 17.8, "tier");
  put("Narilka’s home", [1120, 260], 16.5, "plain");
  put("The Annex", [1276, 260], 17.0, "plain");

  // Subterranean Geological & Relic Crypt titles
  bindItem("fae-earth", [194, 690], 21, "tier");
  bindItem("church-fire", [868, 656], 15.8, "plain");
  put("The relic chamber", [868, 760], 16.0, "plain");

  // Bottom Museum Title Plaque (left)
  put(sheet.name, [306, 834], 22.5, "tier");
  put(sheet.subtitle, [306, 868], 16.0, "plain");
  put(`${sheet.title} · ${sheet.author}`, [306, 894], 15.6, "plain");
  put("Positions are estimated", [306, 918], 15.6, "plain");

  // Bottom Structural Rules Plinth (right)
  bindItem("wards-and-charms", [722, 904], 16.2, "plain");
  bindSys("earthquakes", [978, 904], 16.2, "plain");
  bindSys("true-night", [1234, 904], 16.2, "plain");

  return { titles, ids };
}

// Four canonical toggleable overlays — one for each power of Erna (defaultOn: false).
function buildOverlays(group) {
  const solar = group.byId.items.get("fae-solar");
  const earth = group.byId.items.get("fae-earth");
  const tidal = group.byId.items.get("fae-tidal");
  const dark = group.byId.items.get("fae-dark");

  return [
    {
      id: "solar-fae",
      label: solar.name,
      note: solar.note,
      defaultOn: false,
      kind: "zone",
      color: "#b8821c",
      polygons: [
        // Noon solar illumination cone descending across Bay 1 (Jaggonath & The Fae Shoppe)
        {
          points: [[44, 184], [354, 184], [354, STREET], [44, STREET]],
          opacity: 0.14,
          hatch: "diag",
        },
        // Bound sunlight vault in the Cathedral Relic Chamber
        {
          points: [[780, 636], [956, 636], [956, 774], [780, 774]],
          opacity: 0.18,
          hatch: "dots",
        },
      ],
      lines: [
        { points: [[106, 134], [106, 356]], width: 2.0, dash: [6, 3] },
        { points: [[106, 134], [280, 332]], width: 2.0, dash: [6, 3] },
        { points: [[868, 560], [868, 704]], width: 2.2, dash: [4, 3] },
      ],
      markers: [
        { at: [106, 102], r: 5.0, kind: "star" },
        { at: [868, 704], r: 5.2, kind: "star" },
      ],
    },
    {
      id: "earth-fae",
      label: earth.name,
      note: earth.note,
      defaultOn: false,
      kind: "fault",
      color: "#9c3224",
      lines: [
        // Continuous subterranean Earth-fae river beneath the paving
        {
          points: [[42, 692], [280, 686], [460, 692], [550, 666], [680, 692], [1020, 688], [1358, 694]],
          width: 2.8,
          smooth: true,
        },
        // Quake surge leaping upward beneath Bay 2 (Central Plaza & Senzei's warded house)
        {
          points: [[550, 666], [550, 582], [510, 490], [462, 420]],
          width: 2.4,
          smooth: true,
        },
        {
          points: [[550, 582], [588, 512], [626, 480]],
          width: 2.2,
          dash: [6, 3],
          smooth: true,
        },
        // Ward-absorption arc linking The Fae Shoppe & Senzei's house
        {
          points: [[280, 488], [456, 472], [626, 496]],
          width: 1.9,
          dash: [4, 3],
          smooth: true,
        },
      ],
      markers: [
        { at: [550, 666], r: 5.0, kind: "diamond" },
        { at: [550, 582], r: 5.0, kind: "diamond" },
        { at: [280, 488], r: 4.5, kind: "ring" },
        { at: [626, 496], r: 4.5, kind: "ring" },
      ],
    },
    {
      id: "tidal-fae",
      label: tidal.name,
      note: tidal.note,
      defaultOn: false,
      kind: "current",
      color: "#2b6782",
      polygons: [
        {
          points: [[714, 184], [1022, 184], [1022, 344], [714, 344]],
          opacity: 0.13,
          hatch: "horiz",
        },
      ],
      lines: [
        // Harmonic tidal veil trembling between the three moons over the cathedral roofs
        {
          points: [[720, 214], [790, 198], [868, 220], [946, 198], [1018, 214]],
          width: 2.4,
          smooth: true,
        },
        {
          points: [[720, 266], [802, 248], [868, 272], [938, 250], [1018, 268]],
          width: 2.0,
          dash: [7, 3],
          smooth: true,
        },
      ],
      markers: [
        { at: [790, 78], r: 4.6, kind: "ring" },
        { at: [868, 66], r: 5.0, kind: "ring" },
        { at: [946, 82], r: 4.2, kind: "ring" },
      ],
    },
    {
      id: "dark-fae",
      label: dark.name,
      note: dark.note,
      defaultOn: false,
      kind: "barrier",
      color: "#6b4280",
      polygons: [
        // Three-minute True Night shroud across Bay 4 (Narilka's home & The Annex)
        {
          points: [[1046, 184], [1358, 184], [1358, STREET], [1046, STREET]],
          opacity: 0.15,
          hatch: "cross",
        },
      ],
      lines: [
        // Dark-fae tendrils creeping upward from cellar grates into the empty street
        { points: [[1103, 646], [1103, 582], [1120, 514], [1120, 446]], width: 2.1, smooth: true },
        { points: [[1199, 646], [1199, 582], [1222, 504], [1252, 424]], width: 2.2, smooth: true },
        { points: [[1295, 646], [1295, 582], [1302, 492], [1276, 412]], width: 2.1, smooth: true },
      ],
      markers: [
        { at: [1103, STREET], r: 4.4, kind: "cross" },
        { at: [1199, STREET], r: 4.4, kind: "cross" },
        { at: [1295, STREET], r: 4.4, kind: "cross" },
        { at: [1276, 412], r: 4.8, kind: "diamond" },
      ],
    },
  ];
}

function buildPhase(out) {
  const group = loadColdfireGroup();
  const { sheet } = loadColdfireSheet(SHEET);
  const dir = resolveSheetDir(SHEET, out);

  // 1. Settlements, unvisited details & canonical place IDs
  const settlements = {};
  const details = {};
  const placeIdByName = {};
  const nameOf = (pid) => PLACE_LAYOUT[pid]?.name || group.byId.places.get(pid)?.name;

  for (const pid of sheet.scope.place_ids) {
    const rec = group.byId.places.get(pid);
    const lay = PLACE_LAYOUT[pid];
    if (!rec || !lay) throw new Error(`${SHEET}: missing PLACE_LAYOUT for "${pid}"`);
    const name = nameOf(pid);
    if (lay.detail) {
      details[name] = { at: lay.at, minZoom: 16, kind: "landmark" };
    } else {
      settlements[name] = { at: lay.at, minZoom: 16, kind: "illustrated" };
    }
    placeIdByName[name] = pid;
  }

  const { titles, ids: extraIds } = buildTitles(group, sheet);
  const places = { settlements, details, titles, ids: { ...placeIdByName, ...extraIds } };

  // 2. Books & reading tours (per-book source index -> zero uncited book entries)
  const toursByWork = new Map();
  for (const tour of sheetTours(group, SHEET)) {
    if (!toursByWork.has(tour.work_id)) toursByWork.set(tour.work_id, []);
    toursByWork.get(tour.work_id).push(tour);
  }

  const books = sheet.books.map((bk) => {
    const src = buildSourceIndex(group);
    const routes = (toursByWork.get(bk.work_id) || []).map((t) => {
      const visits = t.stops.map((s) => {
        const pid = TOUR_STOPS[s.id];
        if (!pid) throw new Error(`${SHEET}: unmapped tour stop "${s.id}"`);
        const r = group.byId.events.get(s.event_id) || group.byId.items.get(s.item_id) || group.byId.entities.get(s.entity_id) || {};
        return {
          id: s.id,
          place: nameOf(pid),
          label: s.label || s.place,
          locator: s.locator || r.locator,
          note: s.note || r.note || r.description,
          refs: src.refs(s.refs || r.refs || []),
          ...(s.links ? { links: s.links } : {}),
        };
      });
      return {
        name: t.name,
        ...(t.major ? { major: true } : {}),
        tint: TOUR_TINT[t.id] || "#b87420",
        note: t.note,
        refs: [...new Set(visits.flatMap((v) => v.refs))].sort((a, b) => a - b),
        stops: visits.map((v) => v.place),
        visits,
      };
    });
    return {
      title: bk.title,
      unit: bk.unit,
      series: bk.series,
      limits: bk.limits,
      sources: src.list,
      routes,
    };
  });

  // 3. Passages walking cleanly along the paving line (STREET = 582)
  const stopKeys = Object.keys(TOUR_STOPS);
  const passages = [];
  const seen = new Set();
  for (let i = 1; i < stopKeys.length; i++) {
    const a = stopKeys[i - 1], b = stopKeys[i];
    if (a.split("/")[0] !== b.split("/")[0]) continue;
    const pa = TOUR_STOPS[a], pb = TOUR_STOPS[b];
    const from = nameOf(pa), to = nameOf(pb);
    const key = [from, to].sort().join(">");
    if (seen.has(key)) continue;
    seen.add(key);
    passages.push({
      from,
      to,
      via: [
        [PLACE_LAYOUT[pa].at[0], STREET],
        [PLACE_LAYOUT[pb].at[0], STREET],
      ],
      mode: "land",
    });
  }

  // 4. Clean museum-print elevation scene (horizon: 960, sOf = 0, tOf = 0)
  const art = tidy(lean(scene(), { off: 0.22, under: 42 }));
  if (art.structures.some((s) => s.of) || art.lines.some((l) => l.of)) {
    throw new Error(`${SHEET}: reference plate must keep sOf = 0`);
  }
  if (Object.values(titles).some((t) => t.of)) {
    throw new Error(`${SHEET}: reference plate must keep tOf = 0`);
  }

  const aboutSrc = buildSourceIndex(group, sheet.sources);
  const geography = {
    chart: "elevation",
    horizon: 960,
    allEstimated: true,
    overlays: buildOverlays(group),
    structures: art.structures,
    lines: art.lines,
    note: sheet.note,
    sources: aboutSrc.list,
  };

  // Filter retired story-caption wording.tells in-memory without mutating sources/coldfire/.
  const tagGroup = {
    ...group,
    sheets: {
      ...group.sheets,
      [SHEET]: { ...sheet, wording: { ...sheet.wording, tells: {} } },
    },
  };
  tagSheet(tagGroup, SHEET, { geography, places, books });
  Object.assign(places.ids, placeIdByName, extraIds);
  tellNames(tagGroup, SHEET, places, books);

  const errs = faults({ id: SHEET, name: sheet.name, note: geography.note, sources: geography.sources, geography, places, passages, books });
  if (errs.length) throw new Error(`${SHEET} faults:\n  - ${errs.join("\n  - ")}`);

  const buildings = [[32, 26, 1336, 766]];
  const bad = misdrawn({ geography, places, buildings }).filter((m) => /plain rectangle/.test(m));
  if (bad.length) throw new Error(`${SHEET} misdrawn:\n  - ${bad.join("\n  - ")}`);

  const bookFiles = books.map((_, i) => `book-0${i + 1}.json`);
  const mapDoc = {
    version: 1,
    id: sheet.sheet_id,
    name: sheet.name,
    title: sheet.title,
    author: sheet.author,
    category: sheet.category,
    tier: sheet.tier || "structure",
    ...(sheet.kind ? { kind: sheet.kind } : {}),
    ...(sheet.former ? { former: sheet.former } : {}),
    standard: 3,
    layout: "dense",
    preview: [14, 14, 1372, 932],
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
  const size = weigh(mapPath);
  return { dir, spec: mapPath, ...size, report: { places: Object.keys(settlements).length } };
}

module.exports = { buildPhase };

if (require.main === module) {
  const { report, ...size } = buildPhase(outBase());
  console.log(`${SHEET}: ${(size.bytes / 1024).toFixed(1)} of ${(size.limit / 1024).toFixed(0)} KiB, ${report.places} places`);
}
