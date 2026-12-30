// Canonical standard-3 museum-print architectural pedigree elevation for
// Wuthering Heights ("Two Families and a Stranger", wuthering-heights, tier: "relations").
// Strictly reference-only base plate (horizon: 960, sOf = 0, tOf = 0, zero cast.js
// cartoon portraits, zero baked story-event captions), 1-to-1 accurate 9-symbol archival
// legend with Ink-safe geometric patterns, two canonical toggleable geography.overlays[]
// (defaultOn: false), and four reading tours routed strictly through open channels
// between framed pedigree cards.
"use strict";

const path = require("node:path");
const K = require("../../kit/shapes");
const { tidy, lean, weigh, faults } = require("../../kit/write");
const { misdrawn } = require("../../kit/sheets/cutaway");
const { sheetWords, tagSheet } = require("../../kit/source");
const {
  getGroup,
  getSheet,
  resolveSheetDir,
  buildSourceIndex,
  sheetTours,
  writeCompactJSON,
  writeStage,
} = require("./common");
const { CARDS, LEGEND_COLS, LEGEND_ROWS, buildGenealogyScene } = require("./genealogy-art");

const SHEET = "wuthering-heights";

const TINT = {
  "The Earnshaw eyes": "#a83824",
  "Two Catherines": "#a6701c",
  "A name for a stranger": "#2b6488",
  "From the door to the book": "#2d7452",
};

// Perimeter badge anchor points placed cleanly on card corners/edges (never over names or rings!).
const STOPS = {
  "hareton-of-1500": [446, 130],
  "old-mr-earnshaw": [446, 229],
  "first-heathcliff": [594, 229],
  "frances-earnshaw": [42, 442],
  "hindley-earnshaw": [258, 456],
  "catherine-earnshaw": [434, 456],
  heathcliff: [614, 386],
  "tour-eyes/heathcliff": [798, 386],
  "edgar-linton": [842, 442],
  "isabella-linton": [1142, 442],
  "hareton-earnshaw": [206, 617],
  "tour-two-catherines/hareton-earnshaw": [422, 617],
  "tour-hareton-door/hareton-earnshaw": [319, 658],
  "cathy-linton": [586, 617],
  "linton-heathcliff": [910, 617],
};

// Route EVERY tour leg cleanly through open horizontal/vertical channels between cards
// with tight corner-guard waypoints so Catmull-Rom splines NEVER clip card corners or text!
const VIA = {
  // Tour 1: The Earnshaw eyes (Hindley -> Catherine -> Hareton -> Cathy -> Heathcliff)
  "tour-eyes/hindley-earnshaw>tour-eyes/catherine-earnshaw": [[276, 466], [346, 466], [416, 466]],
  "tour-eyes/catherine-earnshaw>tour-eyes/hareton-earnshaw": [[412, 476], [216, 476], [190, 492], [190, 594]],
  "tour-eyes/hareton-earnshaw>tour-eyes/cathy-linton": [[192, 658], [216, 686], [404, 686], [568, 686], [578, 658]],
  "tour-eyes/cathy-linton>tour-eyes/heathcliff": [[578, 566], [598, 548], [788, 548], [806, 530], [806, 404]],

  // Tour 2: Two Catherines (Catherine -> Edgar -> Cathy -> Linton -> Hareton)
  "tour-two-catherines/catherine-earnshaw>tour-two-catherines/edgar-linton": [[444, 468], [634, 468], [824, 468]],
  "tour-two-catherines/edgar-linton>tour-two-catherines/cathy-linton": [[822, 468], [822, 552], [600, 552], [584, 576]],
  "tour-two-catherines/cathy-linton>tour-two-catherines/linton-heathcliff": [[584, 656], [604, 684], [884, 684], [898, 652]],
  "tour-two-catherines/linton-heathcliff>tour-two-catherines/hareton-earnshaw": [[898, 572], [880, 554], [442, 554], [430, 586]],

  // Tour 3: A name for a stranger (First Heathcliff -> Old Mr. Earnshaw -> Heathcliff -> Isabella -> Linton)
  "tour-one-name/first-heathcliff>tour-one-name/old-mr-earnshaw": [[578, 178], [460, 178]],
  "tour-one-name/old-mr-earnshaw>tour-one-name/heathcliff": [[454, 276], [472, 304], [596, 304], [602, 366]],
  "tour-one-name/heathcliff>tour-one-name/isabella-linton": [[602, 326], [618, 314], [1110, 314], [1124, 344], [1124, 424]],
  "tour-one-name/isabella-linton>tour-one-name/linton-heathcliff": [[1126, 468], [1126, 552], [910, 552], [898, 584]],

  // Tour 4: From the door to the book (Hareton 1500 -> Hindley -> Frances -> Hareton 1778)
  "tour-hareton-door/hareton-of-1500>tour-hareton-door/hindley-earnshaw": [[454, 174], [244, 174], [234, 194], [234, 344], [254, 356]],
  "tour-hareton-door/hindley-earnshaw>tour-hareton-door/frances-earnshaw": [[232, 462], [60, 462]],
  "tour-hareton-door/frances-earnshaw>tour-hareton-door/hareton-earnshaw": [[42, 668], [64, 684], [302, 684]],
};

// Keep pure pedigree structural & legend tells; filter narrative slogan tells in-memory.
const KEPT_TELL_KEYS = new Set([
  "stranger", "door", "wedding", "lintons", "dead-boy",
  "key-thorn", "key-vine", "key-both", "key-bare",
  "key-ring", "key-open", "key-broken", "key-thin", "key-red",
  "Wuthering Heights",
]);

const LEGEND_KEYS = [
  ["key-thorn", "key-vine", "key-both"],
  ["key-bare", "key-ring", "key-open"],
  ["key-broken", "key-thin", "key-red"],
];

// Trim day/month prose from entity dates so years fit crisply inside framed pedigree cards.
const years = (dates) => dates
  .replace(/\b(?:\d{1,2} )?(?:Jan|Feb|Mar|Apr|May|June|July|Aug|Sept|Oct|Nov|Dec|late|spring|summer|autumn|winter) (?=\d)/g, "")
  .replace(/^d\. c\. /, "died about ")
  .replace(/^d\. /, "died ")
  .replace(/^b\. /, "born ")
  .replace(/^c\. /, "about ");

function buildTitles(sheet, byId, say) {
  const out = {};
  const put = (text, x, y, size, kind = "plain", more = {}) => {
    if (out[text]) throw Error(`${SHEET}: duplicate title "${text}"`);
    out[text] = { at: [K.round(x), K.round(y)], size, ...(kind && { kind }), ...more };
  };
  const who = (id) => byId.entities.get(id);
  const dateOf = (id) => sheet.wording?.dates?.[id] || years(who(id).dates);
  const cx = (id) => CARDS[id][0] + CARDS[id][2] / 2;
  const cy = (id) => CARDS[id][1];

  // Wing pediment titles
  put(byId.places.get("wuthering-heights").name, 316, 65, 20.0, "polity");
  put(byId.places.get("thrushcross-grange").name, 1084, 65, 20.0, "polity");

  // Generation 0: Hareton of 1500 lintel crest (kind: "chamber" marks architectural stone lintel, not event caption)
  put(who("hareton-of-1500").name, cx("hareton-of-1500"), cy("hareton-of-1500") + 24, 16.8, "chamber");
  put(say("door"), cx("hareton-of-1500"), cy("hareton-of-1500") + 46, 16.2, "chamber");

  // Generation 1: Old Earnshaws, First Heathcliff, Old Lintons
  const card2 = (id, nameWrap) => {
    const x = cx(id), y = cy(id);
    if (nameWrap) {
      put(who(id).name, x, y + 25, 16.4, "plain", { wrap: nameWrap });
      put(dateOf(id), x, y + 60, 16.2);
    } else {
      put(who(id).name, x, y + 29, 16.6);
      put(dateOf(id), x, y + 54, 16.2);
    }
  };
  card2("old-mrs-earnshaw");
  card2("old-mr-earnshaw");
  put(say("dead-boy"), cx("first-heathcliff"), cy("first-heathcliff") + 25, 16.2, "plain", { wrap: 11 });
  put(who("first-heathcliff").dates, cx("first-heathcliff"), cy("first-heathcliff") + 60, 16.2);

  put(who("old-mr-linton").name, cx("old-mr-linton"), cy("old-mr-linton") + 41, 16.8);
  put(who("old-mrs-linton").name, cx("old-mrs-linton"), cy("old-mrs-linton") + 41, 16.8);
  put(say("lintons"), 1080, 288, 16.2);

  // Generation 2: Frances, Hindley, Catherine, Heathcliff, Edgar, Isabella
  card2("frances-earnshaw", 11);
  card2("hindley-earnshaw", 11);
  card2("catherine-earnshaw", 11);
  card2("edgar-linton");
  card2("isabella-linton");

  // Central focal figure: Heathcliff (clean vertical rhythm with hairline divider at y=392)
  put(who("heathcliff").name, cx("heathcliff"), cy("heathcliff") + 30, 22.0, "tier");
  put(dateOf("heathcliff"), cx("heathcliff"), cy("heathcliff") + 54, 16.2);
  put(say("stranger"), cx("heathcliff"), cy("heathcliff") + 94, 16.2, "plain", { wrap: 17 });

  // Generation 3: Hareton, Cathy, Linton + betrothal date under open ring
  card2("hareton-earnshaw");
  card2("cathy-linton");
  card2("linton-heathcliff");
  put(say("wedding"), 509, 650, 16.2, "plain", { wrap: 12 });

  // 3x3 Archival Legend Labels (aligned cleanly right of each 48u graphic swatch)
  LEGEND_KEYS.forEach((colKeys, col) => {
    colKeys.forEach((key, row) => {
      put(say(key), LEGEND_COLS[col] + 58, LEGEND_ROWS[row] + 5.5, 16.2, "plain", { align: "left" });
    });
  });

  // Centered Archival Museum Title Plaque (y=844..936)
  put(sheet.name, 700, 876, 27.0, "tier");
  put(`${sheet.title} · ${sheet.author}`, 700, 905, 16.4);
  put(sheet.subtitle, 700, 926, 16.2);

  return out;
}

// Two canonical toggleable overlays (defaultOn: false) grounded strictly in sources/wuthering-heights/.
function buildOverlays(byId) {
  const prop = byId.systems_and_motifs.get("motif-property-law");
  const eyes = byId.systems_and_motifs.get("motif-names-hair");
  const mid = (id) => [CARDS[id][0] + CARDS[id][2] / 2, CARDS[id][1] + CARDS[id][3] / 2];

  return [
    {
      id: "property-inheritance-chain",
      label: prop.name,
      note: prop.textual_mechanics,
      defaultOn: false,
      kind: "route",
      color: "#8f4e18",
      lines: [
        // Wuthering Heights mortgage chain: Old Mr. Earnshaw -> Hindley -> Heathcliff -> Hareton
        {
          points: [[356, 264], [323, 362], [323, 476], [648, 476], [648, 454], [648, 544], [319, 544], [319, 576]],
          width: 2.3,
          opacity: 0.88,
        },
        // Thrushcross Grange entail chain: Old Mr. Linton -> Edgar -> Linton -> Heathcliff -> Cathy
        {
          points: [[954, 264], [940, 362], [940, 508], [1014, 508], [1014, 576], [760, 550], [760, 454], [700, 576]],
          width: 2.2,
          dash: [6, 3],
          opacity: 0.86,
        },
      ],
      markers: [
        { at: [356, 264], r: 4.5, kind: "square" },
        { at: [323, 362], r: 4.5, kind: "diamond" },
        { at: [700, 454], r: 5.0, kind: "star" },
        { at: [319, 576], r: 4.8, kind: "ring" },
        { at: [700, 576], r: 4.8, kind: "ring" },
      ],
    },
    {
      id: "earnshaw-eyes-echoes",
      label: eyes.name,
      note: eyes.note,
      defaultOn: false,
      kind: "zone",
      color: "#8c2c38",
      lines: [
        // Four bearers of the Earnshaw dark eyes: Hindley, Catherine, Hareton, Cathy
        { points: [mid("hindley-earnshaw"), mid("hareton-earnshaw")], width: 2.0, dash: [4, 3], opacity: 0.84 },
        { points: [mid("catherine-earnshaw"), mid("cathy-linton")], width: 2.0, dash: [4, 3], opacity: 0.84 },
        { points: [mid("hareton-earnshaw"), mid("cathy-linton")], width: 2.0, opacity: 0.84 },
      ],
      markers: [
        { at: mid("hindley-earnshaw"), r: 5.2, kind: "ring" },
        { at: mid("catherine-earnshaw"), r: 5.2, kind: "ring" },
        { at: mid("hareton-earnshaw"), r: 5.2, kind: "ring" },
        { at: mid("cathy-linton"), r: 5.2, kind: "ring" },
      ],
    },
  ];
}

function generate(out) {
  const dir = resolveSheetDir(SHEET, out);
  const source = getGroup();
  const { sheet } = getSheet(SHEET);
  const { say } = sheetWords(source, SHEET);
  const { byId } = source;

  const about = buildSourceIndex(source, sheet.sources);
  const src = buildSourceIndex(source);
  const settlements = {};
  const passages = new Map();

  const routes = sheetTours(source, SHEET).map((tour) => {
    const visits = tour.stops.map((stop) => {
      const who = byId.entities.get(stop.entity_id);
      const at = STOPS[stop.id] || STOPS[stop.entity_id];
      if (!at) throw Error(`${SHEET}: ${stop.id} has no anchor`);
      settlements[stop.place] = { at, minZoom: 16, kind: "illustrated" };
      return {
        id: stop.id,
        place: stop.place,
        label: stop.place,
        locator: stop.locator || who.locator,
        note: stop.note || who.note || who.role_summary,
        refs: src.refs(stop.refs || who.refs),
      };
    });
    visits.slice(1).forEach((v, n) => {
      const fromId = tour.stops[n].id;
      const toId = tour.stops[n + 1].id;
      const from = visits[n].place;
      const to = v.place;
      const via = VIA[`${fromId}>${toId}`];
      if (!via) throw Error(`${SHEET}: missing VIA for ${fromId}>${toId}`);
      if (!passages.has(`${to}>${from}`)) {
        passages.set(`${from}>${to}`, { from, to, via, mode: "land" });
      }
    });
    return {
      name: tour.name,
      tint: TINT[tour.name],
      major: Boolean(tour.major),
      note: tour.note,
      refs: [...new Set(visits.flatMap((v) => v.refs))],
      stops: visits.map((v) => v.place),
      visits,
    };
  });

  const art = tidy(lean(buildGenealogyScene(), { off: 0.25, under: 48 }));
  if (art.structures.some((s) => s.of) || art.lines.some((l) => l.of)) {
    throw Error(`${SHEET}: base cutaway must keep sOf = 0`);
  }

  const titles = buildTitles(sheet, byId, say);
  if (Object.values(titles).some((t) => t.of)) {
    throw Error(`${SHEET}: base cutaway must keep tOf = 0`);
  }

  const regions = {
    [byId.houses.get("house-earnshaw").name]: [24, 24, 588, 688],
    [byId.houses.get("house-linton").name]: [790, 24, 588, 688],
    [byId.houses.get("house-heathcliff").name]: [590, 320, 540, 380],
  };
  const places = { settlements, titles, regions };
  const overlays = buildOverlays(byId);

  const volume = sheet.books?.[0] || {};
  const geography = {
    chart: "elevation",
    horizon: 960,
    brief: sheet.brief,
    note: sheet.note,
    sources: about.list,
    overlays,
    structures: art.structures,
    lines: art.lines,
  };
  const books = [{
    title: volume.title || sheet.title,
    sources: src.list,
    routes,
  }];
  const legs = [...passages.values()];

  const wrong = faults({
    id: sheet.sheet_id,
    name: sheet.name,
    note: sheet.note,
    sources: about.list,
    geography,
    places,
    passages: legs,
    books,
  });
  if (wrong.length) throw Error(wrong.join("\n"));

  const buildings = [[24, 24, 586, 686], [790, 24, 586, 686], [24, 716, 1352, 118], [360, 840, 680, 100]];
  const bad = misdrawn({ geography, places, buildings }).filter((m) => /plain rectangle/.test(m));
  if (bad.length) throw Error(bad.join("\n"));

  const map = {
    version: 1,
    id: sheet.sheet_id,
    name: sheet.name,
    title: sheet.title,
    author: sheet.author,
    category: sheet.category,
    ...(sheet.kind && { kind: sheet.kind }),
    tier: sheet.tier || "relations",
    standard: 3,
    layout: "dense",
    preview: [14, 14, 1372, 932],
    companion: sheet.companion,
    ...(sheet.lead && { lead: true }),
    geography: "geography.json",
    places: "places.json",
    passages: "passages.json",
    books: ["book-01.json"],
  };

  // Filter retired non-structural tells in-memory without modifying sources/.
  const activeTells = Object.fromEntries(
    Object.entries(sheet.wording?.tells || {}).filter(([k]) => KEPT_TELL_KEYS.has(k)),
  );
  const tagGroup = {
    ...source,
    sheets: {
      ...source.sheets,
      [SHEET]: { ...sheet, wording: { ...sheet.wording, tells: activeTells } },
    },
  };
  tagSheet(tagGroup, SHEET, { geography, places, books });

  for (const [file, data] of [
    ["map.json", map],
    ["geography.json", geography],
    ["places.json", places],
    ["passages.json", legs],
    ["book-01.json", books[0]],
  ]) {
    writeCompactJSON(path.join(dir, file), data);
  }
  writeStage(dir, "live");
  return dir;
}

module.exports = { generate, scene: () => tidy(lean(buildGenealogyScene(), { off: 0.25, under: 48 })) };
if (require.main === module) {
  const { bytes, limit } = weigh(path.join(generate(process.argv[2]), "map.json"));
  console.log(`${SHEET}: ${(bytes / 1024).toFixed(1)} KiB of ${(limit / 1024).toFixed(0)}`);
}
