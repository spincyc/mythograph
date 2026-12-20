// node tools/generators/wizard-knight.js
// Emits all five sheets of Gene Wolfe’s The Wizard Knight (The Knight & The Wizard, Tor Books, 2004):
//   wizard-knight-worlds      elevation      Seven-world vertical cutaway (Elysion to Niflheim + America & Dream)
//   wizard-knight-mythgarthr  land           Organic Mythgarthr campaign map (canon-aligned bearings & relief)
//   wizard-knight-genealogy   genealogy      50-person planar family tree (0 crossings, 0 z1 orphans, 100% epithets)
//   wizard-knight-timeline    timeline:warp  Dual-clock dilation chart (5 calibrated funnels + Mimir’s Spring loop)
//   wizard-knight-oaths       diagram:board  Oaths, Fealty & the Provenance of Eterne (with Six Fates & Restraint tests)
// All citations are Track B primary-text Tor Books (2004) chapter citations (zero web URLs).
// Deterministic & idempotent: rerunning writes identical bytes.
const fs = require("node:fs");
const path = require("node:path");
const { writeJSON, faults, weigh } = require("../kit/write");
const K = require("../kit/shapes");
const M = require("../kit/map");
const { tree, bands, regions } = require("../kit/tree");
const { round } = require("../kit/shapes");

const ROOT = path.resolve(__dirname, "../..");
const DATA = path.join(ROOT, "data");
const readJSON = (p) => JSON.parse(fs.readFileSync(p, "utf8"));

const TITLE = "The Wizard Knight";
const AUTHOR = "Gene Wolfe";
const CATEGORY = "Fantasy";
const BRIEF = "docs/briefs/memory.md#wizard-knight";

// ---- Track B Primary-Text Print Citations (Tor Books, 2004; ZERO web URLs) ----
const PK = (loc) => `Gene Wolfe, The Knight (Tor Books, 2004), ${loc}`;
const PW = (loc) => `Gene Wolfe, The Wizard (Tor Books, 2004), ${loc}`;

const C = {
  // The Knight (69 chapters + Glossary)
  K1: PK("Chs. 1–3, “Dear Ben”–“Spiny Orange”"),
  K2: PK("Chs. 4–9, “Sir Ravd”–“A Wizard Knight”"),
  K3: PK("Chs. 10–14, “Frost”–“The Broken Sword”"),
  K4: PK("Chs. 15–21, “Pouk”–“Seeing Them”"),
  K5: PK("Chs. 22–27, “Garsecg”–“Kulili”"),
  K6: PK("Chs. 28–31, “Three Years”–“Back to Sea”"),
  K7: PK("Chs. 32–42, “The Marshal’s Tower”–“I Am a Hero”"),
  K8: PK("Chs. 43–48, “The War Way”–“Too Much Honor”"),
  K9: PK("Chs. 49–58, “The Sons of the Angrborn”–“Back to the Ashes”"),
  K10: PK("Chs. 59–67, “In Jotunland”–“You Lose Track”"),
  K11: PK("Chs. 68–69, “In the Grotto of the Griffin”–“Grengarm”"),
  KG: PK("Chs. 1–69 & Significant Names Glossary"),
  // The Wizard (40 chapters + Glossary)
  W1: PW("Chs. 1–5, “I’m a Knight”–“Confidences”"),
  W2: PW("Chs. 6–14, “Utgard!”–“Utgard and the Plain”"),
  W3: PW("Chs. 15–21, “Giant’s Blood!”–“A Bargain with Thiazi”"),
  W4: PW("Ch. 22, “Lost Loves”"),
  W5: PW("Chs. 23–26, “The Battle of Utgard”–“Sea Dragons”"),
  W6: PW("Chs. 27–32, “Redhall”–“Trial by Arms”"),
  W7: PW("Chs. 33–35, “Under Thortower”–“Down”"),
  W8: PW("Chs. 36–37, “The Fight Before the Gate”–“Five Fates and Three Wishes”"),
  W9: PW("Chs. 38–39, “Dragon Soldiers”–“It Thirsts”"),
  W10: PW("Ch. 40, “The River Battle”"),
  WG: PW("Chs. 1–40 & Significant Names Glossary"),
};

// Map any chapter locator string to the matching Track B Tor Books (2004) chapter citation.
function chapterCitation(locator, volume) {
  const txt = String(locator || "");
  const isW = /The Wizard/i.test(txt) || (volume === 2 && !/The Knight/i.test(txt));
  const m = /\bCh(?:apters?|s)?\.?\s*(\d+)/i.exec(txt);
  const ch = m ? Number(m[1]) : null;
  if (!isW) {
    if (ch === null) return C.KG;
    if (ch <= 3) return C.K1;
    if (ch <= 9) return C.K2;
    if (ch <= 14) return C.K3;
    if (ch <= 21) return C.K4;
    if (ch <= 27) return C.K5;
    if (ch <= 31) return C.K6;
    if (ch <= 42) return C.K7;
    if (ch <= 48) return C.K8;
    if (ch <= 58) return C.K9;
    if (ch <= 67) return C.K10;
    return C.K11;
  }
  if (ch === null) return C.WG;
  if (ch <= 5) return C.W1;
  if (ch <= 14) return C.W2;
  if (ch <= 21) return C.W3;
  if (ch === 22) return C.W4;
  if (ch <= 26) return C.W5;
  if (ch <= 32) return C.W6;
  if (ch <= 35) return C.W7;
  if (ch <= 37) return C.W8;
  if (ch <= 39) return C.W9;
  return C.W10;
}

// Re-index a book's sources purely to cited Track B print citations (zero web URLs, zero unused sources).
function assignTrackBSources(book, volume) {
  const list = [];
  const idx = (s) => {
    let i = list.indexOf(s);
    if (i < 0) {
      i = list.length;
      list.push(s);
    }
    return i;
  };
  for (const rt of book.routes || []) {
    const rtSet = new Set();
    for (const v of rt.visits || []) {
      const cit = chapterCitation(v.locator || rt.time || rt.note, volume);
      const ci = idx(cit);
      v.refs = [ci];
      rtSet.add(ci);
    }
    if (!rtSet.size) {
      rtSet.add(idx(chapterCitation(rt.time || rt.note, volume)));
    }
    rt.refs = [...rtSet].sort((a, b) => a - b);
  }
  book.sources = list;
  return book;
}

const curly = (s) =>
  String(s || "")
    .replace(/(^|[\s(\[—–-])'/g, "$1‘")
    .replace(/'/g, "’")
    .replace(/(^|[\s(\[—–-])"/g, "$1“")
    .replace(/"/g, "”");

// ============================================================================
// SHEET 1: wizard-knight-worlds (Seven-World Vertical Architectural Cutaway)
// ============================================================================
function buildWorlds() {
  const dir = path.join(DATA, "wizard-knight-worlds");
  const base = readJSON(path.join(__dirname, "wizard-knight-worlds-base.json"));

  const geoSources = [
    C.K1,
    C.K2,
    C.K5,
    C.K6,
    C.K8,
    C.K11,
    C.W1,
    C.W4,
    C.W7,
    C.W8,
    C.W10,
    C.WG,
  ];

  const geography = {
    chart: "elevation",
    allEstimated: true,
    brief: BRIEF,
    horizon: 535,
    cartouche: [1244, 72],
    scale: { label: "Seven worlds stacked · time slows going down" },
    note: "Vertical cross-section of Gene Wolfe’s seven stacked worlds ordered from Elysion down to Niflheim (The Wizard, Glossary), flanked on the fourth plane by America and Dream. Time runs far faster above Mythgarthr and slower below: continuous shafts mark Parka’s fate-thread into Bluestone’s sea cave, the Isle and Tower of Glas rising from Kulili’s sea, Thortower’s deep dungeon stairs into Aelfrice, and the Mountain of Fire plunging directly into Muspel.",
    sources: geoSources,
    axis: {
      x: 50,
      top: 40,
      bottom: 926,
      label: "Worlds",
      ticks: [
        { y: 60, label: "1 · Elysion" },
        { y: 158, label: "2 · Kleos" },
        { y: 288, label: "3 · Skai" },
        { y: 452, label: "4 · Mythgarthr" },
        { y: 616, label: "5 · Aelfrice" },
        { y: 760, label: "6 · Muspel" },
        { y: 884, label: "7 · Niflheim" },
      ],
    },
    strata: base.strata,
    structures: base.structures,
    lines: base.lines,
    clouds: base.clouds,
    objects: base.objects,
  };

  // Resolved all 4 Live label-over-architecture collisions & aligned portals:
  //   Tower of Glas (x=376) WEST of Bluestone Island & Parka’s Cave (x=456),
  //   Parka’s Presence (x=456) connected via kind:"thread" straight to Parka’s Cave,
  //   Thortower Deep Stairs (x=844) via kind:"stair", Mountain of Fire chimney (x=1032).
  const settlements = {
    "Court of Michael": { at: [705, 168], offset: [86, -8], major: true, kind: "fortress" },
    "Parka’s Presence": { at: [456, 166], offset: [-70, -10], major: false, kind: "landmark" },
    "Valfather’s Castle": { at: [705, 298], offset: [0, -48], major: true, kind: "fortress" },
    "Skai Marches": { at: [1054, 326], offset: [0, 18], major: false, kind: "landmark" },
    "America (Cabin & Downs)": { at: [242, 504], offset: [0, -42], major: true, kind: "city" },
    "Bluestone Island": { at: [456, 486], offset: [18, -28], major: false, kind: "ruin" },
    "Parka’s Cave": { at: [456, 514], offset: [14, 14], major: false, kind: "landmark" },
    "Irringsmouth & Celidon": { at: [574, 504], offset: [0, -42], major: true, kind: "port" },
    "Glennidam": { at: [636, 516], offset: [-16, 14], major: false, kind: "city" },
    "Grotto of the Griffin": { at: [706, 456], offset: [0, -24], major: false, kind: "landmark" },
    "Kingsdoom & Thortower": { at: [818, 504], offset: [2, -46], major: true, kind: "capital" },
    "Utgard (Jotunland)": { at: [918, 434], offset: [0, -24], major: true, kind: "fortress" },
    "Mountain of Fire (Burning Mountain)": { at: [1032, 456], offset: [26, -44], major: true, kind: "landmark" },
    "Greenflood": { at: [1126, 514], offset: [0, -24], major: false, kind: "landmark" },
    "Dream": { at: [1276, 488], offset: [0, -28], major: false, kind: "landmark" },
    "Moss-Wood Glade": { at: [262, 636], offset: [0, -24], major: true, kind: "landmark" },
    "Tower of Glas": { at: [376, 594], offset: [24, -4], major: true, kind: "fortress" },
    "Kulili’s Deep": { at: [466, 676], offset: [14, 10], major: false, kind: "landmark" },
    "Well of Eterne (Aelfrice Well)": { at: [706, 654], offset: [0, -20], major: false, kind: "landmark" },
    "Thortower Deep Stairs": { at: [844, 646], offset: [20, -48], major: false, kind: "landmark" },
    "Setr’s Fire-Cavern": { at: [962, 772], offset: [0, -24], major: true, kind: "landmark" },
    "Threshold of the Most Low God": { at: [700, 892], offset: [0, 22], major: true, kind: "landmark" },
  };

  const places = {
    settlements,
    estimates: {
      "Elysion (Inner Heaven)": [680, 70],
    },
    titles: {
      "Elysion · Inner heaven": [376, 64, 0, 11.2, "tier"],
      "Most High God": [680, 32, 0, 9.2, "chamber"],
      "World of fair report": [986, 150, 0, 9.8, "chamber"],
      "Realm of the Overcyns": [372, 232, 0, 10.5, "tier"],
      "Old Night & Winter Giants": [1138, 232, 0, 10.0, "chamber"],
      "America": [238, 386, 0, 10.8, "region"],
      "Mythgarthr · Middle world": [736, 386, 0, 11.4, "tier"],
      "Dream": [1276, 386, 0, 10.8, "region"],
      "Western Sea": [348, 526, 0, 8.4, "sea"],
      "Aelfrice · Subterranean Realm": [1268, 566, 0, 9.4, "tier"],
      "Well of Eterne": [723, 562, -90, 8.4, "chamber"],
      "Magma Chimney": [1058, 614, -90, 8.4, "chamber"],
      "Weland’s Forge": [916, 674, 0, 7.6, "chamber"],
      "Grengarm’s Wyrm-Den": [562, 774, 0, 8.6, "chamber"],
      "Muspel · Realm of Dragons": [306, 756, 0, 10.0, "tier"],
      "Niflheim · Frozen Lowest World": [304, 884, 0, 9.8, "tier"],
    },
    details: {
      "Skai Cloud-Stair": { at: [468, 336], minZoom: 1.6, kind: "bridge", offset: [0, -8] },
      "Parka’s Loom Thread": { at: [456, 320], minZoom: 1.5, kind: "landmark", offset: [12, 0] },
      "Isle of Glas Summit": { at: [376, 428], minZoom: 1.4, kind: "landmark", offset: [12, 2] },
      "Queen Disiri’s Hollow": { at: [262, 666], minZoom: 1.7, kind: "landmark", offset: [0, 10] },
      "Ice Aelf & Sulfur Crevice": { at: [992, 650], minZoom: 1.5, kind: "pass", offset: [10, -10] },
      "Niflheim Ice Throne": { at: [700, 874], minZoom: 1.6, kind: "landmark", offset: [14, -6] },
    },
    regions: {
      "Heavenly Realms (Elysion & Kleos)": [120, 16, 1260, 200],
      "Skai (Realm of Overcyns & Old Night)": [120, 208, 1260, 166],
      "Mythgarthr (Middle World, America & Dream)": [120, 366, 1260, 178],
      "Aelfrice (Realm of the Aelf)": [120, 534, 1260, 172],
      "The Lower Depths (Muspel & Niflheim)": [120, 696, 1260, 248],
    },
  };

  const mapStopName = (s) => {
    if (s === "Parka’s Loom") return "Parka’s Presence";
    if (s === "Minnesota Cabin (America)") return "America (Cabin & Downs)";
    if (s === "Well of Eterne (Sea Aelf Grotto)") return "Well of Eterne (Aelfrice Well)";
    if (s === "Burning Mountain") return "Mountain of Fire (Burning Mountain)";
    return s;
  };

  const scrubWorldsText = (s) =>
    curly(s)
      .replace(/Parka’s Loom/g, "Parka’s Presence")
      .replace(/Minnesota Cabin \(America\)/g, "America (Cabin & Downs)")
      .replace(/Minnesota cabin/gi, "American cabin")
      .replace(/Well of Eterne \(Sea Aelf Grotto\)/g, "Well of Eterne (Aelfrice Well)")
      .replace(/Baron Thunrolf’s island volcano/g, "Baron Thunrolf’s coastal volcano")
      .replace(/Burning Mountain(?!\))/g, "Mountain of Fire (Burning Mountain)");

  const rawPassages = readJSON(path.join(dir, "passages.json")).map((p) => ({
    ...p,
    from: mapStopName(p.from),
    to: mapStopName(p.to),
  }));
  const dropKeys = new Set([
    "Bluestone Island|Irringsmouth & Celidon",
    "Tower of Glas|Mountain of Fire (Burning Mountain)",
    "Setr’s Fire-Cavern|Irringsmouth & Celidon",
    "Moss-Wood Glade|Grotto of the Griffin",
    "Dream|Kingsdoom & Thortower",
    "Parka’s Presence|Parka’s Cave",
    "Parka’s Presence|Moss-Wood Glade",
    "Moss-Wood Glade|Bluestone Island",
    "Parka’s Cave|Bluestone Island",
    "Moss-Wood Glade|Parka’s Cave",
    "Kingsdoom & Thortower|Moss-Wood Glade",
    "Moss-Wood Glade|Threshold of the Most Low God",
    "Kingsdoom & Thortower|Thortower Deep Stairs",
    "Thortower Deep Stairs|Setr’s Fire-Cavern",
    "Thortower Deep Stairs|Threshold of the Most Low God",
    "Setr’s Fire-Cavern|Threshold of the Most Low God",
    "Mountain of Fire (Burning Mountain)|Setr’s Fire-Cavern",
    "Threshold of the Most Low God|Kingsdoom & Thortower",
  ]);
  const passages = rawPassages.filter((p) => !dropKeys.has(`${p.from}|${p.to}`));
  passages.push(
    { from: "Parka’s Presence", to: "Parka’s Cave", mode: "portal", via: [[456, 336]] },
    { from: "Moss-Wood Glade", to: "Parka’s Cave", mode: "portal", via: [[386, 574]] },
    { from: "Parka’s Cave", to: "Bluestone Island", mode: "land", via: [[456, 500]] },
    { from: "Bluestone Island", to: "Irringsmouth & Celidon", mode: "sea", via: [[516, 510]] },
    { from: "Tower of Glas", to: "Mountain of Fire (Burning Mountain)", mode: "portal", via: [[612, 560], [872, 514]] },
    { from: "Mountain of Fire (Burning Mountain)", to: "Setr’s Fire-Cavern", mode: "portal", via: [[1032, 608]] },
    { from: "Setr’s Fire-Cavern", to: "Irringsmouth & Celidon", mode: "portal", via: [[834, 718], [634, 588]] },
    { from: "Moss-Wood Glade", to: "Grotto of the Griffin", mode: "portal", via: [[456, 566], [622, 488]] },
    { from: "Dream", to: "Kingsdoom & Thortower", mode: "portal", via: [[1146, 486], [964, 496]] },
    { from: "Kingsdoom & Thortower", to: "Thortower Deep Stairs", mode: "land", via: [[844, 572]] },
    { from: "Thortower Deep Stairs", to: "Setr’s Fire-Cavern", mode: "portal", via: [[948, 666], [984, 716]] },
    { from: "Setr’s Fire-Cavern", to: "Threshold of the Most Low God", mode: "portal", via: [[872, 834]] },
    { from: "Threshold of the Most Low God", to: "Kingsdoom & Thortower", mode: "portal", via: [[762, 796], [834, 622]] },
  );

  const rewriteBook = (file, vol) => {
    const b = readJSON(path.join(dir, file));
    b.limits =
      "Time slows progressively descending the seven worlds: twenty years in Skai pass as days in Mythgarthr (The Wizard, Ch. 3), Aelfrice costs three years (The Knight, Ch. 28), Muspel costs a year (The Knight, Ch. 31), and half a day to Niflheim spans winter to high summer (The Wizard, Ch. 36).";
    for (const rt of b.routes) {
      rt.stops = rt.stops.map(mapStopName);
      if (rt.note) rt.note = scrubWorldsText(rt.note);
      for (const v of rt.visits || []) {
        v.place = mapStopName(v.place);
        if (v.label) v.label = scrubWorldsText(v.label);
        if (v.note) v.note = scrubWorldsText(v.note);
      }
      // Splice Parka’s Cave into Book 1 Able & Parka routes cleanly (idempotent!)
      if (vol === 1 && rt.name === "Sir Able of the High Heart" && !rt.stops.includes("Parka’s Cave")) {
        const bi = rt.stops.indexOf("Bluestone Island");
        if (bi > 0) {
          rt.stops.splice(bi, 0, "Parka’s Cave");
          const bvi = (rt.visits || []).findIndex((v) => v.place === "Bluestone Island");
          if (bvi >= 0) {
            rt.visits.splice(bvi, 0, {
              id: "k1-able/parka-cave",
              place: "Parka’s Cave",
              label: "Parka’s sea cave",
              locator: "The Knight · Ch. 1",
              note: "Inside the sea cliff threshold between Aelfrice and Mythgarthr, Parka renames Art as Able of the High Heart and bites off a fate-spun bowstring.",
              refs: [0],
            });
          }
        }
      }
      if (vol === 1 && rt.name === "Parka of Kleos") {
        rt.stops = ["Parka’s Presence", "Parka’s Cave", "Moss-Wood Glade"];
        const hasCave = (rt.visits || []).some((v) => v.place === "Parka’s Cave");
        if (!hasCave) {
          rt.visits.splice(1, 0, {
            id: "k1-parka/threshold",
            place: "Parka’s Cave",
            label: "Sea-cliff threshold",
            locator: "The Knight · Ch. 1",
            note: "Parka manifests in the sea cave beneath Bluestone Island, spinning Able’s bowstring and sending him into Mythgarthr.",
            refs: [0],
          });
        } else {
          // Ensure visits strictly align with stops order [Presence, Cave, Glade]
          const byP = new Map(rt.visits.map((v) => [v.place, v]));
          rt.visits = rt.stops.map((p) => byP.get(p));
        }
      }
      if (vol === 1 && rt.name === "Pouk Badeye") {
        const mv = (rt.visits || []).find((v) => v.place === "Setr’s Fire-Cavern");
        if (mv) {
          mv.note =
            "Chained in Muspel as Setr’s sacrifice, Pouk is rescued by Able and Lord Thunrolf before they emerge a Mythgarthr year later.";
        }
      }
      if (vol === 1 && rt.name === "Sir Able of the High Heart") {
        const mv = (rt.visits || []).find((v) => v.place === "Setr’s Fire-Cavern");
        if (mv) {
          mv.note =
            "Able and Lord Thunrolf descend the Mountain of Fire straight into Muspel to rescue chained Pouk; Setr spares him to preserve Able’s Kulili oath, costing a year above.";
        }
      }
      // Splice Thortower Deep Stairs into Book 2 Able, Escan, and Descent routes cleanly (idempotent!)
      if (vol === 2 && ["Sir Able of the High Heart", "Lord Escan", "Descent into Aelfrice"].includes(rt.name)) {
        if (!rt.stops.includes("Thortower Deep Stairs")) {
          const ni = rt.stops.indexOf("Threshold of the Most Low God");
          if (ni > 0) {
            // Replace Moss-Wood Glade before Niflheim with Thortower Deep Stairs -> Setr’s Fire-Cavern
            if (rt.stops[ni - 1] === "Moss-Wood Glade") {
              rt.stops.splice(ni - 1, 1, "Thortower Deep Stairs", "Setr’s Fire-Cavern");
              const mvi = (rt.visits || []).findIndex(
                (v, vi) => v.place === "Moss-Wood Glade" && vi < (rt.visits || []).findIndex((x) => x.place === "Threshold of the Most Low God"),
              );
              if (mvi >= 0) {
                rt.visits.splice(
                  mvi,
                  1,
                  {
                    id: `${rt.visits[mvi].id}-stairs`,
                    place: "Thortower Deep Stairs",
                    label: "Below Thortower’s 12th level",
                    locator: "The Wizard · Ch. 35",
                    note: "Descending past Thortower’s twelfth dungeon level, Able leads Lord Escan into Aelfrice and downward toward the sulfur crevice.",
                    refs: [0],
                  },
                  {
                    id: `${rt.visits[mvi].id}-muspel`,
                    place: "Setr’s Fire-Cavern",
                    label: "Crossing sixth-world Muspel",
                    locator: "The Wizard · Ch. 35",
                    note: "Through the sulfurous border they cross fiery Muspel and follow an inescapable downward slope into Niflheim.",
                    refs: [0],
                  },
                );
              }
            }
          }
        }
        const nv = (rt.visits || []).find((v) => v.place === "Threshold of the Most Low God");
        if (nv) {
          nv.note =
            "At the frozen seventh world of Niflheim, Able and Lord Escan confront the Most Low God on his ice throne; their half-day trip spans winter to high summer above.";
        }
        if (rt.name === "Descent into Aelfrice") {
          rt.note =
            "Able and Lord Escan descend Thortower’s deepest stairs through Aelfrice and Muspel to confront the Most Low God in Niflheim, emerging half a year later into fallen Kingsdoom.";
        }
      }
    }
    return assignTrackBSources(b, vol);
  };

  const wk01 = rewriteBook("books/wk-01.json", 1);
  const wk02 = rewriteBook("books/wk-02.json", 2);

  const wrong = faults({
    id: "wizard-knight-worlds",
    name: "The Seven Worlds",
    note: geography.note,
    sources: geography.sources,
    geography,
    places,
    passages,
    books: [wk01, wk02],
  });
  if (wrong.length) throw new Error("wizard-knight-worlds faults:\n  " + wrong.join("\n  "));

  const map = {
    version: 1,
    id: "wizard-knight-worlds",
    name: "The Seven Worlds",
    title: TITLE,
    author: AUTHOR,
    category: CATEGORY,
    layout: "dense",
    preview: [14, 14, 1372, 932],
    geography: "geography.json",
    land: "land.json",
    places: "places.json",
    passages: "passages.json",
    books: ["books/wk-01.json", "books/wk-02.json"],
  };

  writeJSON(path.join(dir, "map.json"), map);
  writeJSON(path.join(dir, "geography.json"), geography);
  writeJSON(path.join(dir, "land.json"), {});
  writeJSON(path.join(dir, "places.json"), places);
  writeJSON(path.join(dir, "passages.json"), passages);
  writeJSON(path.join(dir, "books/wk-01.json"), wk01);
  writeJSON(path.join(dir, "books/wk-02.json"), wk02);

  return weigh(path.join(dir, "map.json"));
}

// ============================================================================
// SHEET 2: wizard-knight-mythgarthr (Canon-Aligned Organic Mythgarthr Atlas)
// Fixes all 4 Live inversions while keeping organic relief, 11 forests, 40 routes / 155+ visits.
// ============================================================================
function buildMythgarthr() {
  const dir = path.join(DATA, "wizard-knight-mythgarthr");

  // Organic coastline polygons (all >= 6 vertices; ZERO phantom NW Mountain of Fire Island!)
  const mainland = K.rough(
    [
      [352, -10], [1412, -10], [1412, 878], [1310, 862], [1222, 822], [1132, 846],
      [1048, 822], [954, 858], [860, 852], [774, 878], [684, 892], [588, 878],
      [556, 838], [568, 804], [526, 756], [512, 706], [488, 668], [434, 616],
      [412, 558], [386, 502], [416, 466], [386, 420], [396, 368], [386, 326],
      [414, 266], [394, 206], [426, 138], [384, 68], [352, -10],
    ],
    { amp: 8.5, seed: 17, levels: 2, skip: (a, b) => a[1] < 0 || b[1] < 0 || a[0] > 1392 || b[0] > 1392 },
  );

  const bluestone = K.rough(
    [[334, 342], [352, 330], [368, 340], [366, 360], [346, 366], [332, 354]],
    { amp: 2.4, seed: 29, levels: 1 },
  );
  const glas = K.rough(
    [[188, 548], [208, 534], [228, 548], [224, 570], [202, 578], [186, 564]],
    { amp: 2.8, seed: 33, levels: 1 },
  );
  const lothurling1 = K.rough(
    [[84, 392], [120, 380], [144, 400], [136, 432], [100, 440], [80, 416]],
    { amp: 4, seed: 41, levels: 1 },
  );
  const lothurling2 = K.rough(
    [[132, 454], [158, 446], [166, 466], [146, 476], [128, 466]],
    { amp: 2.4, seed: 47, levels: 1 },
  );
  const needam = K.rough(
    [[456, 898], [488, 886], [522, 894], [524, 916], [486, 926], [454, 914]],
    { amp: 3.0, seed: 53, levels: 1 },
  );

  // 14 organic rivers: Irring, Griffin (from Northern Mountains south past Griffinsford), Wulfkil,
  // EAST-TO-WEST Greenflood across southern Celidon, plus Jotunland & Osterland watersheds!
  const irring = K.smooth([[878, 332], [768, 346], [662, 358], [564, 366], [482, 362], [416, 356], [392, 354]], 14);
  const griffin = K.smooth([[612, 282], [598, 316], [576, 346], [564, 366]], 10);
  const wulfkil = K.smooth([[520, 316], [546, 336], [574, 348]], 10);
  const greenflood = K.smooth([[940, 796], [858, 808], [758, 822], [656, 828], [566, 826]], 14);
  const greenfloodNorth = K.smooth([[904, 728], [866, 768], [826, 812]], 12);
  const forcettiStream = K.smooth([[548, 468], [486, 478], [420, 488], [392, 492]], 12);
  const kingsdoomRun = K.smooth([[684, 668], [622, 684], [544, 692], [516, 696]], 12);
  const yensBrook = K.smooth([[552, 574], [496, 582], [448, 586], [426, 588]], 12);
  const jotunWest = K.smooth([[622, 118], [544, 138], [462, 152], [416, 158]], 14);
  const utgardMelt = K.smooth([[852, 86], [836, 126], [826, 166], [818, 224]], 12);
  const jotunEast = K.smooth([[1094, 76], [1066, 128], [1038, 178], [1024, 228]], 14);
  const osterMain = K.smooth([[1028, 412], [1114, 486], [1188, 566], [1246, 684], [1292, 828]], 16);
  const osterNorth = K.smooth([[1186, 326], [1152, 418], [1132, 502]], 14);
  const osterEast = K.smooth([[1356, 536], [1288, 594], [1234, 658]], 14);

  // Organic curving mountain chains (NO straight T-bars!): curved northern barrier with Northern Pass gap,
  // curved Mountains of the Sun along Osterland border, plus northern spurs & southern volcano cone!
  const northWestMtns = M.range(
    [[430, 272], [488, 260], [552, 276], [612, 278], [674, 264], [718, 274]],
    { rows: 2, gap: 16, length: 24, seed: 7 },
  );
  const northEastMtns = M.range(
    [[780, 278], [858, 262], [946, 276], [1048, 258], [1148, 268], [1242, 248], [1316, 260]],
    { rows: 2, gap: 17, length: 26, seed: 11 },
  );
  const highNorthSpur = M.range(
    [[540, 74], [658, 62], [790, 74], [932, 58], [1082, 68], [1214, 56]],
    { rows: 1, gap: 15, length: 28, seed: 19 },
  );
  const sunMtns = M.range(
    [[938, 338], [964, 422], [992, 514], [984, 608], [966, 704], [948, 782]],
    { rows: 2, gap: 17, length: 26, seed: 13 },
  );
  const sunSpur = M.range(
    [[996, 482], [1052, 518], [1084, 568]],
    { rows: 1, gap: 14, length: 24, seed: 23 },
  );
  const sheerwallCrags = M.range(
    [[486, 434], [520, 444], [546, 438]],
    { rows: 1, gap: 12, length: 20, seed: 31 },
  );
  const volcanoCone = [
    [[600, 868], [618, 846], [636, 868]],
    [[592, 874], [608, 858], [624, 872]],
    [[614, 874], [630, 858], [646, 872]],
  ];

  // 11 lush organic forests (carved with clearings around settlements & label zones!)
  const celidonMainWood = M.wood(
    K.rough(
      [[540, 386], [642, 376], [734, 392], [744, 466], [684, 496], [588, 486], [534, 438]],
      { amp: 6, seed: 19, levels: 1 },
    ),
    [[654, 404, 24, 16]],
  );
  const deepWoods = K.rough(
    [[472, 524], [534, 536], [556, 594], [516, 626], [468, 606], [456, 558]],
    { amp: 6, seed: 27, levels: 1 },
  );
  const sevengatesWood = M.wood(
    K.rough(
      [[766, 616], [858, 614], [886, 668], [858, 726], [776, 722], [746, 672]],
      { amp: 6, seed: 37, levels: 1 },
    ),
    [[798, 678, 28, 18]],
  );
  const redhallCopse = K.rough(
    [[684, 566], [748, 562], [766, 604], [734, 636], [688, 624]],
    { amp: 5, seed: 43, levels: 1 },
  );
  const northernPines = K.rough(
    [[798, 314], [876, 308], [906, 356], [874, 396], [806, 392], [786, 350]],
    { amp: 6, seed: 51, levels: 1 },
  );
  const sheerwallWood = K.rough(
    [[424, 392], [480, 386], [504, 424], [472, 444], [422, 430]],
    { amp: 5, seed: 59, levels: 1 },
  );
  const kingsdoomChase = K.rough(
    [[592, 624], [648, 624], [662, 668], [626, 690], [588, 668]],
    { amp: 4.5, seed: 61, levels: 1 },
  );
  const sandhillScrub = K.rough(
    [[576, 738], [634, 734], [648, 772], [608, 790], [572, 768]],
    { amp: 4.5, seed: 67, levels: 1 },
  );
  const jotunTimber = K.rough(
    [[480, 178], [568, 172], [596, 214], [558, 240], [486, 232], [468, 204]],
    { amp: 6, seed: 71, levels: 1 },
  );
  const osterDarkwoodN = K.rough(
    [[1196, 412], [1298, 404], [1338, 456], [1302, 502], [1210, 496], [1182, 452]],
    { amp: 7, seed: 79, levels: 1 },
  );
  const osterDarkwoodS = K.rough(
    [[1078, 676], [1186, 668], [1222, 728], [1180, 776], [1088, 768], [1062, 720]],
    { amp: 7, seed: 83, levels: 1 },
  );

  // 6 marshes (Fog Labyrinth, Greenflood Fens, river marshes)
  const fogLabyrinth = K.rough(
    [[774, 210], [858, 204], [880, 238], [848, 258], [776, 254], [760, 232]],
    { amp: 5, seed: 89, levels: 1 },
  );
  const greenfloodFens = K.rough(
    [[804, 824], [898, 818], [916, 848], [866, 864], [802, 854]],
    { amp: 4.5, seed: 97, levels: 1 },
  );
  const irringMarsh = K.rough(
    [[424, 334], [472, 330], [482, 348], [434, 352]],
    { amp: 3, seed: 101, levels: 1 },
  );
  const southSaltMarsh = K.rough(
    [[668, 846], [732, 844], [742, 866], [674, 868]],
    { amp: 3.5, seed: 103, levels: 1 },
  );
  const jotunBog = K.rough(
    [[984, 152], [1042, 148], [1052, 174], [992, 178]],
    { amp: 3.5, seed: 107, levels: 1 },
  );
  const osterMire = K.rough(
    [[1236, 742], [1312, 738], [1322, 772], [1244, 776]],
    { amp: 4, seed: 109, levels: 1 },
  );

  // 6 lakes
  const lakes = [
    K.rough([[724, 126], [752, 120], [764, 138], [742, 148], [720, 140]], { amp: 2, seed: 113, levels: 1 }),
    K.rough([[948, 114], [976, 110], [984, 126], [958, 132]], { amp: 2, seed: 127, levels: 1 }),
    K.rough([[890, 456], [912, 450], [920, 468], [896, 474]], { amp: 2, seed: 131, levels: 1 }),
    K.rough([[794, 542], [814, 538], [820, 554], [798, 558]], { amp: 2, seed: 137, levels: 1 }),
    K.rough([[1112, 364], [1142, 358], [1152, 378], [1120, 384]], { amp: 2.2, seed: 139, levels: 1 }),
    K.rough([[1036, 766], [1062, 762], [1068, 780], [1042, 784]], { amp: 2, seed: 149, levels: 1 }),
  ];

  // 20 organic hills across Jotunland, Celidon & Osterland
  const hills = [
    K.smooth([[498, 124], [568, 114], [634, 122]], 14),
    K.smooth([[678, 152], [736, 144], [788, 154]], 14),
    K.smooth([[962, 168], [1028, 158], [1096, 168]], 14),
    K.smooth([[1144, 146], [1222, 136], [1298, 148]], 14),
    K.smooth([[1158, 208], [1238, 198], [1312, 210]], 14),
    K.smooth([[456, 224], [520, 214], [582, 222]], 14),
    K.smooth([[626, 226], [684, 218], [738, 226]], 14),
    K.smooth([[862, 226], [916, 218], [972, 226]], 14),
    K.smooth([[774, 428], [826, 418], [876, 428]], 14),
    K.smooth([[812, 488], [866, 478], [914, 488]], 14),
    K.smooth([[578, 536], [622, 526], [662, 534]], 14),
    K.smooth([[772, 578], [826, 568], [878, 578]], 14),
    K.smooth([[678, 694], [728, 686], [770, 694]], 14),
    K.smooth([[738, 756], [802, 746], [862, 756]], 14),
    K.smooth([[1042, 344], [1114, 334], [1182, 344]], 14),
    K.smooth([[1238, 348], [1306, 338], [1362, 348]], 14),
    K.smooth([[1048, 434], [1106, 424], [1162, 434]], 14),
    K.smooth([[1248, 564], [1312, 554], [1366, 564]], 14),
    K.smooth([[1232, 654], [1294, 644], [1352, 654]], 14),
    K.smooth([[1022, 624], [1084, 614], [1142, 624]], 14),
  ];

  // 22 organic roads & tracks linking every settlement cleanly
  const roads = [
    { kind: "road", points: K.smooth([[826, 146], [806, 212], [750, 286], [728, 378], [700, 474], [666, 542], [662, 602], [612, 658], [544, 692]], 14) }, // War Way
    { kind: "road", points: K.smooth([[416, 356], [492, 362], [564, 366], [654, 360], [740, 344]], 14) }, // River Road
    { kind: "road", points: K.smooth([[420, 488], [474, 462], [552, 464], [614, 498], [666, 542]], 14) }, // Forcetti-Goldenlawn road
    { kind: "road", points: K.smooth([[544, 692], [610, 728], [666, 756], [758, 822], [684, 846], [618, 862]], 14) }, // Southern Campaign Road
    { kind: "road", points: K.smooth([[562, 682], [680, 682], [798, 678]], 14) }, // Kingsdoom-Sevengates
    { kind: "track", points: K.smooth([[416, 356], [442, 424], [420, 488]], 14) },
    { kind: "track", points: K.smooth([[420, 488], [434, 542], [448, 586], [496, 644], [544, 692]], 14) },
    { kind: "track", points: K.smooth([[474, 462], [504, 490], [534, 514], [598, 560], [662, 602]], 14) },
    { kind: "track", points: K.smooth([[564, 366], [608, 386], [654, 404], [688, 358]], 14) },
    { kind: "track", points: K.smooth([[552, 464], [616, 434], [654, 404]], 14) },
    { kind: "track", points: K.smooth([[688, 358], [654, 318], [612, 282]], 14) },
    { kind: "track", points: K.smooth([[612, 282], [686, 286], [750, 286]], 14) },
    { kind: "track", points: K.smooth([[750, 286], [706, 236], [658, 194], [742, 168], [826, 146]], 14) },
    { kind: "track", points: K.smooth([[750, 286], [852, 248], [944, 206], [888, 174], [826, 146]], 14) },
    { kind: "track", points: K.smooth([[826, 146], [948, 138], [1066, 134]], 14) },
    { kind: "track", points: K.smooth([[1066, 134], [1006, 176], [944, 206]], 14) },
    { kind: "track", points: K.smooth([[494, 418], [528, 392], [564, 366]], 14) },
    { kind: "track", points: K.smooth([[494, 418], [484, 442], [474, 462]], 14) },
    { kind: "track", points: K.smooth([[798, 678], [734, 720], [666, 756]], 14) },
    { kind: "track", points: K.smooth([[798, 678], [884, 650], [978, 608], [1086, 582], [1188, 566]], 14) },
    { kind: "track", points: K.smooth([[662, 602], [732, 642], [798, 678]], 14) },
    { kind: "track", points: K.smooth([[666, 756], [642, 812], [618, 862]], 14) },
  ];

  const land = {
    coast: [mainland, bluestone, glas, lothurling1, lothurling2, needam],
    lakes,
    rivers: [
      irring, griffin, wulfkil, greenflood, greenfloodNorth,
      forcettiStream, kingsdoomRun, yensBrook, jotunWest, utgardMelt,
      jotunEast, osterMain, osterNorth, osterEast,
    ],
    ridges: [
      ...northWestMtns, ...northEastMtns, ...highNorthSpur,
      ...sunMtns, ...sunSpur, ...sheerwallCrags, ...volcanoCone,
    ],
    hills,
    forests: [
      celidonMainWood, deepWoods, sevengatesWood, redhallCopse, northernPines,
      sheerwallWood, kingsdoomChase, sandhillScrub, jotunTimber, osterDarkwoodN, osterDarkwoodS,
    ],
    marshes: [fogLabyrinth, greenfloodFens, irringMarsh, southSaltMarsh, jotunBog, osterMire],
    roads,
  };

  const geography = {
    chart: "land",
    allEstimated: true,
    brief: BRIEF,
    climate: "north",
    symbolScale: 0.84,
    cartouche: [158, 92],
    ships: [
      [278, 456, 0.54],
      [296, 654, 0.56],
      [346, 822, 0.52],
      [1264, 888, 0.50],
    ],
    boundaries: [
      K.smooth([[426, 274], [584, 276], [750, 286], [948, 276], [1148, 266], [1316, 258]], 18),
      K.smooth([[938, 338], [978, 480], [984, 624], [952, 782]], 18),
    ],
    note: "Estimated campaign geography of Mythgarthr reconstructed directly from compass bearings, sea voyages, and riding times in The Knight and The Wizard (no fixed map scale exists in the text). Celidon runs north to south along the Western Sea from Bluestone and Irringsmouth past Forcetti, Sheerwall, Yens, collocated Kingsdoom and Thortower, Sandhill, the east-to-west Greenflood, and the unified coastal Mountain of Fire (Burning Mountain) above Needam.",
    sources: [
      C.K1, C.K2, C.K4, C.K5, C.K6, C.K7, C.K8, C.K10, C.K11, C.KG,
      C.W1, C.W2, C.W5, C.W6, C.W7, C.W8, C.W9, C.W10, C.WG,
    ],
  };

  const settlements = {
    "Utgard": { at: [826, 146], offset: [0, -16], major: true, kind: "fortress" },
    "Jotunhome (Vollerland)": { at: [1066, 134], offset: [0, -14], major: false, kind: "fortress" },
    "Hymir’s Farm": { at: [658, 194], offset: [-12, -10], major: false, kind: "camp" },
    "Bymir’s Farm": { at: [944, 206], offset: [12, 10], major: false, kind: "camp" },
    "Grotto of the Griffin": { at: [612, 282], offset: [-14, -14], major: true, kind: "landmark" },
    "The Northern Pass": { at: [750, 286], offset: [14, 14], major: false, kind: "pass" },
    "Bluestone Island": { at: [350, 348], offset: [-14, -12], major: false, kind: "ruin" },
    "Irringsmouth": { at: [416, 356], offset: [10, -12], major: true, kind: "port" },
    "Griffinsford": { at: [564, 366], offset: [-10, 14], major: false, kind: "city" },
    "Cottage in the Forest": { at: [688, 358], offset: [12, -8], major: false, kind: "landmark" },
    "Glennidam": { at: [654, 404], offset: [12, 10], major: false, kind: "camp" },
    "Forcetti": { at: [420, 488], offset: [-14, -8], major: true, kind: "port" },
    "Sheerwall Castle": { at: [474, 462], offset: [10, -12], major: true, kind: "fortress" },
    "East Hall": { at: [552, 464], offset: [12, -8], major: false, kind: "fortress" },
    "Finefield": { at: [534, 514], offset: [-12, 12], major: false, kind: "fortress" },
    "Yens": { at: [448, 586], offset: [-12, 4], major: false, kind: "port" },
    "Goldenlawn": { at: [666, 542], offset: [12, -8], major: false, kind: "fortress" },
    "Redhall": { at: [662, 602], offset: [-12, 10], major: true, kind: "fortress" },
    "Kingsdoom": { at: [544, 692], offset: [-14, 12], major: true, kind: "capital" },
    "Thortower": { at: [562, 682], offset: [14, -8], major: false, kind: "fortress" },
    "Sevengates": { at: [798, 678], offset: [14, -8], major: false, kind: "fortress" },
    "Sandhill Castle": { at: [666, 756], offset: [14, -8], major: false, kind: "fortress" },
    "Greenflood": { at: [758, 822], offset: [14, 10], major: true, kind: "battlefield" },
    "Mountain of Fire (Burning Mountain)": { at: [618, 862], offset: [16, 12], major: true, kind: "fortress" },
    "Needam": { at: [488, 908], offset: [-14, 12], major: false, kind: "port" },
    "Isle of Glas": { at: [208, 558], offset: [0, 22], major: true, kind: "landmark" },
    "Lothurling Isles": { at: [112, 412], offset: [0, -24], major: false, kind: "port" },
  };

  const places = {
    settlements,
    within: {
      "Thortower": "Kingsdoom",
    },
    estimates: {
      "Fog Labyrinth": [818, 232],
      "Free Companies’ Camp": [494, 418],
      "Osterland (Unnamed Seat of the Caans)": [1188, 566],
    },
    titles: {
      "Western Sea": [172, 692, 0, 22, "sea"],
      "Bay of Forcetti": [356, 504, 0, 10, "sea"],
      "Southern Gulf": [864, 916, 0, 16, "sea"],
      "Eastern Sea": [1312, 916, 0, 14, "sea"],
      "Jotunland": [626, 104, 0, 24, "polity"],
      "Land of the Angrborn": [1188, 96, 0, 11.2, "region"],
      "Fog Labyrinth": [818, 214, 0, 10.2, "marsh"],
      "Mountains of the North": [1110, 224, -3, 11, "range"],
      "Celidon": [826, 514, 0, 26, "polity"],
      "Mountains of the Sun": [1014, 520, 82, 11, "range"],
      "Osterland": [1238, 376, 0, 23, "polity"],
      "Irring River": [490, 348, 2, 10.2, "river"],
      "Greenflood River": [858, 796, -7, 10.2, "river"],
      "Forest of Celidon": [626, 444, 0, 10.5, "forest"],
      "Greenflood Fens": [866, 846, 0, 10.0, "marsh"],
      "War Way": [706, 496, -72, 9.8, "region"],
    },
    details: {
      "Bluestone Castle Ruins": { at: [350, 338], minZoom: 1.6, kind: "ruin", offset: [10, 2] },
      "Tower of Glas": { at: [208, 548], minZoom: 1.4, kind: "landmark", offset: [10, -4] },
      "Dollop & Scallop Inn": { at: [430, 494], minZoom: 1.6, kind: "town", offset: [10, 4] },
      "King Gilling’s Hall": { at: [838, 142], minZoom: 1.6, kind: "fort", offset: [10, -4] },
      "Well of Eterne": { at: [622, 286], minZoom: 1.5, kind: "landmark", offset: [10, 6] },
      "Manticore Gate": { at: [676, 546], minZoom: 1.7, kind: "fort", offset: [10, 4] },
      "Lord Escan’s Library": { at: [806, 686], minZoom: 1.7, kind: "town", offset: [10, 4] },
      "Thortower Dungeons": { at: [570, 688], minZoom: 1.5, kind: "fort", offset: [10, 6] },
      "Round Tower & Fruit Port": { at: [604, 856], minZoom: 1.4, kind: "fort", offset: [-14, -8] },
      "River Battle Ford": { at: [758, 834], minZoom: 1.5, kind: "battlefield", offset: [10, 4] },
    },
    regions: {
      "Jotunland (Land of the Angrborn)": [378, 16, 940, 286],
      "Northern Celidon & Irring Valley": [320, 260, 560, 260],
      "Western Sea & Threshold Isles": [44, 290, 376, 480],
      "Southern Celidon & Kingsdoom": [376, 496, 560, 424],
      "Eastern Front & Osterland": [920, 280, 464, 590],
    },
  };

  // Canon-aligned passages covering every pair across all 40 routes
  const passages = [
    { from: "Bluestone Island", to: "Irringsmouth", mode: "sea", via: [[384, 352]] },
    { from: "Bluestone Island", to: "Glennidam", mode: "portal", via: [[484, 378], [588, 392]] },
    { from: "Irringsmouth", to: "Griffinsford", mode: "river", via: [[492, 364]] },
    { from: "Griffinsford", to: "Glennidam", mode: "land", via: [[610, 386]] },
    { from: "Glennidam", to: "Free Companies’ Camp", mode: "land", via: [[574, 412]] },
    { from: "Free Companies’ Camp", to: "Irringsmouth", mode: "land", via: [[452, 388]] },
    { from: "Irringsmouth", to: "Glennidam", mode: "land", via: [[534, 384]] },
    { from: "Irringsmouth", to: "Forcetti", mode: "sea", via: [[364, 422]] },
    { from: "Forcetti", to: "Yens", mode: "sea", via: [[378, 540]] },
    { from: "Yens", to: "Isle of Glas", mode: "sea", via: [[324, 574]] },
    { from: "Irringsmouth", to: "Isle of Glas", mode: "sea", via: [[322, 462], [258, 520]] },
    {
      from: "Isle of Glas",
      to: "Mountain of Fire (Burning Mountain)",
      directed: true,
      break: "Able descends the Tower of Glas into Aelfrice, honors his Kulili oath, and surfaces off southern Celidon three years later.",
    },
    { from: "Mountain of Fire (Burning Mountain)", to: "Forcetti", mode: "sea", via: [[458, 796], [358, 656], [358, 536]] },
    { from: "Forcetti", to: "Sheerwall Castle", mode: "land", via: [[448, 474]] },
    { from: "Sheerwall Castle", to: "East Hall", mode: "land", via: [[514, 462]] },
    { from: "Sheerwall Castle", to: "Finefield", mode: "land", via: [[504, 490]] },
    { from: "Finefield", to: "Cottage in the Forest", mode: "land", via: [[612, 434]] },
    { from: "East Hall", to: "Cottage in the Forest", mode: "land", via: [[624, 412]] },
    { from: "Sheerwall Castle", to: "Cottage in the Forest", mode: "land", via: [[584, 412]] },
    { from: "Cottage in the Forest", to: "Grotto of the Griffin", mode: "land", via: [[650, 320]] },
    { from: "Cottage in the Forest", to: "Utgard", mode: "land", via: [[742, 266], [792, 204]] },
    { from: "Grotto of the Griffin", to: "Utgard", mode: "land", via: [[706, 224], [776, 178]] },
    { from: "The Northern Pass", to: "Utgard", mode: "land", via: [[794, 214]] },
    { from: "The Northern Pass", to: "Hymir’s Farm", mode: "land", via: [[706, 240]] },
    { from: "Hymir’s Farm", to: "Utgard", mode: "land", via: [[742, 168]] },
    { from: "The Northern Pass", to: "Bymir’s Farm", mode: "land", via: [[850, 244]] },
    { from: "Bymir’s Farm", to: "Utgard", mode: "land", via: [[888, 174]] },
    { from: "Utgard", to: "Jotunhome (Vollerland)", mode: "land", via: [[948, 138]] },
    { from: "Jotunhome (Vollerland)", to: "The Northern Pass", mode: "land", via: [[968, 222], [860, 268]] },
    { from: "Sheerwall Castle", to: "Utgard", mode: "land", via: [[642, 344], [750, 244]] },
    { from: "Utgard", to: "Fog Labyrinth", mode: "land", via: [[822, 190]] },
    { from: "Fog Labyrinth", to: "Kingsdoom", mode: "land", via: [[724, 392], [658, 536], [602, 636]] },
    { from: "Fog Labyrinth", to: "Goldenlawn", mode: "land", via: [[732, 386]] },
    { from: "Goldenlawn", to: "Kingsdoom", mode: "land", via: [[606, 616]] },
    { from: "Utgard", to: "Kingsdoom", mode: "land", via: [[746, 368], [674, 524], [606, 636]] },
    { from: "Isle of Glas", to: "Utgard", mode: "portal", via: [[348, 326], [624, 218]] },
    { from: "Kingsdoom", to: "Sheerwall Castle", mode: "land", via: [[520, 586]] },
    { from: "Kingsdoom", to: "Grotto of the Griffin", mode: "land", via: [[644, 504], [634, 384]] },
    { from: "Kingsdoom", to: "Thortower", mode: "land", via: [[553, 687]], directed: true },
    {
      from: "Thortower",
      to: "Kingsdoom",
      directed: true,
      break: "Descent into the lower worlds (Aelfrice, Muspel, and Niflheim) — see The Seven Worlds and Timeline (wk-niflheim)",
    },
    { from: "Kingsdoom", to: "Redhall", mode: "land", via: [[606, 646]] },
    { from: "Kingsdoom", to: "Sevengates", mode: "land", via: [[676, 682]] },
    { from: "Sevengates", to: "Redhall", mode: "land", via: [[732, 640]] },
    { from: "Redhall", to: "Sandhill Castle", mode: "land", via: [[664, 680]] },
    { from: "Sandhill Castle", to: "Mountain of Fire (Burning Mountain)", mode: "land", via: [[640, 810]] },
    { from: "Kingsdoom", to: "Mountain of Fire (Burning Mountain)", mode: "land", via: [[584, 778]] },
    { from: "Mountain of Fire (Burning Mountain)", to: "Redhall", mode: "land", via: [[644, 736]] },
    { from: "Mountain of Fire (Burning Mountain)", to: "Greenflood", mode: "land", via: [[690, 844]] },
    { from: "Redhall", to: "Greenflood", mode: "land", via: [[712, 716]] },
    { from: "Utgard", to: "Redhall", mode: "land", via: [[746, 372], [684, 498]] },
    { from: "Redhall", to: "Irringsmouth", mode: "land", via: [[534, 480]] },
    { from: "Osterland (Unnamed Seat of the Caans)", to: "Sevengates", mode: "land", via: [[1022, 608], [906, 650]] },
    { from: "Lothurling Isles", to: "Needam", mode: "sea", via: [[204, 676], [344, 846]] },
    { from: "Needam", to: "Greenflood", mode: "sea", via: [[592, 888], [692, 868]] },
  ];

  const mapMythStop = (s) => {
    if (s === "Mountain of Fire (Island)" || s === "Burning Mountain") return "Mountain of Fire (Burning Mountain)";
    if (s === "Southern Mountain Pass") return "The Northern Pass";
    if (s === "Osterland" || s === "Eastern Border") return "Osterland (Unnamed Seat of the Caans)";
    return s;
  };

  const scrubMythText = (s) =>
    curly(s)
      .replace(/Offshore from Mythgarthr, Able and Pouk descend Baron Thunrolf’s volcanic island into Muspel and lose another year aboard Western Trader — distinct from inland Burning Mountain in Book 2\./g,
        "At southern Celidon’s coastal volcano, Able and Lord Thunrolf climb down into Muspel to rescue Pouk from Setr, losing a full Mythgarthr year—the same Burning Mountain garrisoned at Round Tower in Book 2.")
      .replace(/After descending from Thortower into the lower worlds \(Aelfrice — see The Seven Worlds and Timeline wk-niflheim\), Able and Escan emerge into an Osterling-occupied Kingsdoom before riding for inland Burning Mountain\./g,
        "After descending from Thortower through Aelfrice, Muspel, and frozen Niflheim to confront the Most Low God, Able and Escan emerge half a year later into an Osterling-occupied Kingsdoom.")
      .replace(/inland Burning Mountain/g, "Mountain of Fire (Burning Mountain)")
      .replace(/Marder’s southern pass/g, "Marder’s Northern Pass")
      .replace(/Southern Mountain Pass/g, "The Northern Pass");

  // Update Book 1 (The Knight) — preserve all 20 routes & upgrade with Yens, Finefield, Hymir’s/Bymir’s Farm, unified Mountain of Fire!
  const wk01 = readJSON(path.join(dir, "books/wk-01.json"));
  wk01.limits =
    "All positions are estimated from textual compass bearings, sea voyages, and riding times in The Knight. Irringsmouth lies north of Forcetti and Sheerwall; the Mountain of Fire is southern Celidon’s coastal volcano (the same Burning Mountain of Book 2).";
  for (const rt of wk01.routes) {
    rt.stops = rt.stops.map(mapMythStop);
    if (rt.note) rt.note = scrubMythText(rt.note);
    for (const v of rt.visits || []) {
      v.place = mapMythStop(v.place);
      if (v.label) v.label = scrubMythText(v.label).replace(/Mountain of Fire island \(Muspel raid\)/g, "Mountain of Fire (Muspel rescue)");
      if (v.note) v.note = scrubMythText(v.note);
    }
    // Insert Yens before Isle of Glas on Able's Western Trader voyage (idempotent!)
    if (rt.name === "Sir Able of the High Heart" && !rt.stops.includes("Yens")) {
      const gi = rt.stops.indexOf("Isle of Glas");
      if (gi > 0) {
        rt.stops.splice(gi, 0, "Forcetti", "Yens");
        const gvi = (rt.visits || []).findIndex((v) => v.place === "Isle of Glas");
        if (gvi >= 0) {
          rt.visits.splice(
            gvi,
            0,
            {
              id: "m1-able/forcetti-sail",
              place: "Forcetti",
              label: "Sailing south past Forcetti",
              locator: "The Knight · Ch. 17–19",
              note: "Aboard Western Trader, Able sails south from ruined Irringsmouth past Forcetti toward the southern ports.",
              refs: [0],
            },
            {
              id: "m1-able/yens",
              place: "Yens",
              label: "Coastal port of Yens",
              locator: "The Knight · Ch. 20",
              note: "The merchant ship puts in along Celidon’s western coast at Yens before Osterling raiders strike at sea.",
              refs: [0],
            },
          );
        }
      }
    }
    // Add Finefield to Sir Garvaon (Garvaon’s manor!) and Bymir’s Farm / Hymir’s Farm to Bold Berthold (idempotent!)
    if (rt.name === "Sir Garvaon" && !rt.stops.includes("Finefield")) {
      const si = rt.stops.indexOf("Sheerwall Castle");
      if (si >= 0) {
        rt.stops.splice(si + 1, 0, "Finefield");
        const svi = (rt.visits || []).findIndex((v) => v.place === "Sheerwall Castle");
        if (svi >= 0) {
          rt.visits.splice(svi + 1, 0, {
            id: "m1-garvaon/finefield",
            place: "Finefield",
            label: "Manor of Finefield",
            locator: "The Knight · Ch. 51–57",
            note: "Garvaon holds Finefield near Forcetti before riding north with Beel’s embassy into Jotunland.",
            refs: [0],
          });
        }
      }
    }
    if (rt.name === "Bold Berthold" && !rt.stops.includes("Bymir’s Farm")) {
      const ui = rt.stops.indexOf("Utgard");
      if (ui > 0) {
        rt.stops.splice(ui, 0, "The Northern Pass", "Bymir’s Farm");
        const uvi = (rt.visits || []).findIndex((v) => v.place === "Utgard");
        if (uvi >= 0) {
          rt.visits.splice(
            uvi,
            0,
            {
              id: "m1-berthold/pass",
              place: "The Northern Pass",
              label: "Crossing the War Way",
              locator: "The Knight · Ch. 59",
              note: "Berthold rides north through the snowy Mountains of the North into Jotunland.",
              refs: [0],
            },
            {
              id: "m1-berthold/bymir",
              place: "Bymir’s Farm",
              label: "Angrborn farm in Jotunland",
              locator: "The Knight · Ch. 61–63",
              note: "Across Jotunland’s plain stand Angrborn slave farms like Bymir’s and Hymir’s on the approach to Utgard.",
              refs: [0],
            },
          );
        }
      }
    }
  }
  assignTrackBSources(wk01, 1);

  // Update Book 2 (The Wizard) — preserve all 18 routes + add Queen Idnn’s Jotunhome progress & Smiler’s Dragon Fleet
  // and splice Hymir’s Farm, Goldenlawn, Sevengates, Sandhill Castle cleanly!
  const wk02 = readJSON(path.join(dir, "books/wk-02.json"));
  wk02.limits =
    "All positions are estimated from textual bearings in The Wizard. Kingsdoom surrounds Thortower on every side (Ch. 28); Greenflood flows east to west across southern Celidon north of the coastal Mountain of Fire (Burning Mountain).";
  for (const rt of wk02.routes) {
    delete rt.breakBefore;
    for (const v of rt.visits || []) delete v.breakBefore;
    rt.stops = rt.stops.map(mapMythStop);
    if (rt.note) rt.note = scrubMythText(rt.note);
    for (const v of rt.visits || []) {
      v.place = mapMythStop(v.place);
      if (v.place === "Osterland (Unnamed Seat of the Caans)") {
        v.label = "Osterling host marches from Osterland";
      }
      if (v.label) v.label = scrubMythText(v.label);
      if (v.note) v.note = scrubMythText(v.note);
    }
    if (rt.name === "Sir Able of the High Heart") {
      if (!rt.stops.includes("Hymir’s Farm")) {
        const pi = rt.stops.indexOf("The Northern Pass");
        if (pi > 0) {
          rt.stops.splice(pi, 0, "Hymir’s Farm");
          const pvi = (rt.visits || []).findIndex((v) => v.place === "The Northern Pass");
          if (pvi >= 0) {
            rt.visits.splice(pvi, 0, {
              id: "m2-able/hymir",
              place: "Hymir’s Farm",
              label: "Hymir’s farm in Jotunland",
              locator: "The Wizard · Ch. 7–10",
              note: "Rescuing Gerda and her half-Angrborn Mice Heimir and Hela, Able crosses western Jotunland toward Marder’s pass.",
              refs: [0],
            });
          }
        }
      }
      if (!rt.stops.includes("Goldenlawn")) {
        const fi = rt.stops.indexOf("Fog Labyrinth");
        if (fi >= 0 && rt.stops[fi + 1] === "Kingsdoom") {
          rt.stops.splice(fi + 1, 0, "Goldenlawn");
          const fvi = (rt.visits || []).findIndex((v) => v.place === "Fog Labyrinth");
          if (fvi >= 0) {
            rt.visits.splice(fvi + 1, 0, {
              id: "m2-able/goldenlawn",
              place: "Goldenlawn",
              label: "Goldenlawn (1½ leagues north of Redhall)",
              locator: "The Wizard · Ch. 27",
              note: "Riding south on Cloud down the War Way, Able passes Lord Leifr’s manticore-gated manor Goldenlawn on his way to Redhall and Kingsdoom.",
              refs: [0],
            });
          }
        }
      }
      if (!rt.stops.includes("Sandhill Castle")) {
        const ri = rt.stops.indexOf("Redhall");
        if (ri >= 0 && rt.stops[ri + 1] === "Mountain of Fire (Burning Mountain)") {
          rt.stops.splice(ri + 1, 0, "Sandhill Castle");
          const rvi = (rt.visits || []).findIndex((v) => v.place === "Redhall");
          if (rvi >= 0) {
            rt.visits.splice(rvi + 1, 0, {
              id: "m2-able/sandhill",
              place: "Sandhill Castle",
              label: "Sandhill on the southern border",
              locator: "The Wizard · Ch. 37–38",
              note: "Marching south from relieved Redhall past Sir Leort’s family seat at Sandhill, Able rejoins King Arnthor’s host near Burning Mountain.",
              refs: [0],
            });
          }
        }
      }
    }
    if (rt.name === "Lord Escan" && !rt.stops.includes("Sevengates")) {
      const ri = rt.stops.indexOf("Redhall");
      if (ri > 0) {
        rt.stops.splice(ri, 0, "Sevengates");
        const rvi = (rt.visits || []).findIndex((v) => v.place === "Redhall");
        if (rvi >= 0) {
          rt.visits.splice(rvi, 0, {
            id: "m2-escan/sevengates",
            place: "Sevengates",
            label: "Earl Marshal’s castle of Sevengates",
            locator: "The Wizard · Ch. 36",
            note: "Fleeing fallen Kingsdoom, Earl Marshal Escan heads east toward his stronghold Sevengates before turning with Able to relieve Redhall.",
            refs: [0],
          });
        }
      }
    }
    if (rt.name === "Lady Idnn" && !rt.stops.includes("Jotunhome (Vollerland)")) {
      rt.stops.splice(1, 0, "Jotunhome (Vollerland)", "The Northern Pass");
      const uvi = (rt.visits || []).findIndex((v) => v.place === "Utgard");
      if (uvi >= 0) {
        rt.visits.splice(
          uvi + 1,
          0,
          {
            id: "m2-idnn/jotunhome",
            place: "Jotunhome (Vollerland)",
            label: "Queen of Jotunhome",
            locator: "The Wizard · Ch. 16 & 23–27",
            note: "After King Gilling’s death, Queen Idnn rules the Skjaldmeyjar in hidden Jotunhome before marching south to aid Celidon.",
            refs: [0],
          },
          {
            id: "m2-idnn/pass",
            place: "The Northern Pass",
            label: "Giantesses march south",
            locator: "The Wizard · Ch. 27",
            note: "Leading her Daughters of Angr down the War Way, Idnn crosses the Mountains of the North into Celidon.",
            refs: [0],
          },
        );
      }
    }
    if (rt.name === "The Black Caan (Osterlings)" && !rt.stops.includes("Sevengates")) {
      rt.stops.splice(1, 0, "Sevengates");
      rt.visits.splice(1, 0, {
        id: "m2-caan/sevengates",
        place: "Sevengates",
        label: "Overrunning eastern Celidon",
        locator: "The Wizard · Ch. 35–36",
        note: "Sweeping west across the Mountains of the Sun while Able is below in Niflheim, the Black Caan’s armies threaten Sevengates and sack Kingsdoom.",
        refs: [0],
      });
    }
  }
  // Add Smiler’s Dragon Fleet route (idempotent!) so Lothurling Isles & Needam are richly visited!
  if (!wk02.routes.some((r) => r.name === "Smiler’s Dragon Fleet")) {
    wk02.routes.push({
      name: "Smiler’s Dragon Fleet",
      stops: ["Lothurling Isles", "Needam", "Greenflood"],
      note: "Smiler, dragon-born son of Grengarm, sails from the western Lothurling Isles past southern Needam to join Celidon’s coalition at the River Battle.",
      refs: [0],
      visits: [
        {
          id: "m2-smiler/isles",
          place: "Lothurling Isles",
          label: "Lothurling home isles",
          locator: "The Wizard · Ch. 38 & Glossary",
          note: "West across the sea dwell the Lothurlings, whose dragon-blooded prince Smiler commands the Dragon Soldiers.",
          refs: [0],
        },
        {
          id: "m2-smiler/needam",
          place: "Needam",
          label: "Past southern Needam",
          locator: "The Wizard · Ch. 38",
          note: "Sailing south past the island of Needam off Celidon’s southern tip, Smiler’s Dragon Soldiers make landfall for the campaign.",
          refs: [0],
        },
        {
          id: "m2-smiler/greenflood",
          place: "Greenflood",
          label: "Dragon Soldiers at Greenflood",
          locator: "The Wizard · Ch. 38–40",
          note: "After dueling Able, Smiler pledges his Lothurling warriors to Celidon’s line at the River Battle.",
          refs: [0],
        },
      ],
    });
  }
  assignTrackBSources(wk02, 2);

  const wrong = faults({
    id: "wizard-knight-mythgarthr",
    name: "Mythgarthr",
    note: geography.note,
    sources: geography.sources,
    geography,
    places,
    passages,
    books: [wk01, wk02],
  });
  if (wrong.length) throw new Error("wizard-knight-mythgarthr faults:\n  " + wrong.join("\n  "));

  const map = {
    version: 1,
    id: "wizard-knight-mythgarthr",
    name: "Mythgarthr",
    title: TITLE,
    author: AUTHOR,
    category: CATEGORY,
    layout: "dense",
    preview: [76, 42, 1272, 868],
    geography: "geography.json",
    land: "land.json",
    places: "places.json",
    passages: "passages.json",
    books: ["books/wk-01.json", "books/wk-02.json"],
  };

  writeJSON(path.join(dir, "map.json"), map);
  writeJSON(path.join(dir, "geography.json"), geography);
  writeJSON(path.join(dir, "land.json"), land);
  writeJSON(path.join(dir, "places.json"), places);
  writeJSON(path.join(dir, "passages.json"), passages);
  writeJSON(path.join(dir, "books/wk-01.json"), wk01);
  writeJSON(path.join(dir, "books/wk-02.json"), wk02);

  return weigh(path.join(dir, "map.json"));
}

// ============================================================================
// SHEET 3: wizard-knight-genealogy (50-Person Planar Bloodlines & Switches)
// Retires the broken 103-node spreadsheet (49 z1 orphans, 622 hidden crossings, 0 epithets, Romanian PDF).
// Builds from Cold's 0-crossing pure-people backbone expanded to 50 individual real characters:
// 100% epithets, 0 zoom-1 orphans, 0 hidden edges, 0 crossings, live vignettes, rich routes + visits!
// ============================================================================
function buildGenealogy() {
  const dir = path.join(DATA, "wizard-knight-genealogy");

  const sources = [
    C.K1,  // 0: Dear Ben, Parka, Bluestone
    C.K2,  // 1: Ravd, Disiri, Toug, Eterne, Weland
    C.K3,  // 2: Gylf, Old Man Toug
    C.K5,  // 3: Garsecg/Setr, Kulili, Uri, Baki
    C.K8,  // 4: Pholsung, Beel, Svon, Obr
    C.K9,  // 5: Garvaon, Marder, Idnn
    C.K10, // 6: Gilling, Hymir, Gerda, Heimir, Hela
    C.K11, // 7: Grengarm, Eterne well
    C.W1,  // 8: Valfather, Frigg, Lothur, Angr, Ymir, Bergelmir
    C.W4,  // 9: Lost Loves, Mag, Lynnet, Original Able
    C.W6,  // 10: Leifr, Lis, Morcaine, Gaynor, Arnthor, Uthor, Margygr
    C.W7,  // 11: Uthor, water dragon, Thortower
    C.W8,  // 12: Escan, Wiliga, Payn, Idnn barony, Vil & Lynnet
    C.W9,  // 13: Smiler son of Grengarm, Mag in Lynnet
    C.W10, // 14: River Battle, Bold Berthold = Ben helm, Disiri blood
  ];

  const ROWS = [170, 326, 488, 650, 810];
  const t = tree({ rows: ROWS, left: 24, right: 1376, gap: 8, couple: 18 });
  const { person, marry, link } = t;

  const ROW = bands(
    ROWS,
    [
      "Primordial powers and royal founders",
      "Overcyns, dragon parents, Aelf, and mortal elders",
      "Queens, kings, dragons, knights, and changelings",
      "Marshals, vassals, wyrms, and households",
      "Heirs, Mice, and Glennidam youth",
    ],
    { left: 18, right: 1382, half: 50 },
  );

  const cite = (refs, locator, note) => ({ refs, locator, note });

  // Row 0 — Primordial Powers & Founders (6)
  person("ymir", 0, "Ymir", "Frost Giant", {
    house: "jotun", kind: "god", eraOrder: 1,
    ...cite([8], "The Wizard, Ch. 4", "Primordial giant of Skai whose body became Mythgarthr; his surviving remnant Bergelmir endures."),
  });
  person("valfather", 0, "The Valfather", "King of Skai", {
    house: "skai", kind: "god", major: true, eraOrder: 1,
    forms: [
      { name: "Wanderer", kind: "disguise", context: "Mortal traveler guise in Mythgarthr", refs: [8, 14] },
      { name: "Hern the Hunter", kind: "title", context: "Master of the black hound Gylf", refs: [2, 8] },
    ],
    ...cite([8, 14], "The Wizard, Ch. 4–5, 40", "Ruler of Skai who binds Able to an oath of restraint and descends to the campfire when Able heals his friends."),
  });
  person("frigg", 0, "Queen Frigg", "Queen of Skai", {
    house: "skai", kind: "god", eraOrder: 1,
    ...cite([8], "The Wizard, Ch. 4", "Consort of the Valfather in Castle Skai; mother of Thunor, the Lady of Folkvanger, and Lothur."),
  });
  person("pholsung", 0, "King Pholsung", "Royal Ancestor", {
    house: "celidon", eraOrder: 1,
    ...cite([4, 11], "The Knight, Ch. 48", "Ancient king of Celidon, grandfather of both Baron Beel and King Arnthor."),
  });
  person("weland", 0, "King Weland", "Smith of Eterne", {
    house: "aelf", eraOrder: 1,
    ...cite([1], "The Knight, Ch. 9, 37", "Mortal smith who became King of the Fire Aelf and forged six broken blades before hammering Eterne."),
  });
  person("kulili", 0, "Kulili", "Mother of Aelf", {
    house: "aelf", kind: "composite", eraOrder: 1,
    ...cite([3], "The Knight, Ch. 24–27", "Collective sea-dwelling mother who shaped Moss, Fire, Sea, Earth, and Ice Aelf from spirits and earth."),
  });

  // Row 1 — Overcyns, Dragon Parents, Fire Aelf & Mortal Parents (13)
  person("bergelmir", 1, "Bergelmir", "Ymir’s Remnant", {
    house: "jotun", eraOrder: 1,
    ...cite([8], "The Wizard, Ch. 4 & Glossary", "Surviving part of slain Ymir from whom the royal Angrborn line of King Gilling descends."),
  });
  person("gylf", 1, "Gylf", "Hern’s Hound", {
    house: "skai", kind: "animal", eraOrder: 2,
    ...cite([2, 12], "The Knight, Ch. 11; The Wizard, Ch. 36", "Great black hound of Hern the Hunter who joins Able in Celidon and grows bull-tall in the storm at Redhall."),
  });
  person("lothur", 1, "Lothur", "Trickster", {
    house: "skai", kind: "god", eraOrder: 1,
    forms: [{ name: "Giver of Three Wishes", kind: "alias", context: "Tempts Able to break his oath", refs: [12] }],
    ...cite([8, 12], "The Wizard, Ch. 4, 37", "Youngest son of Skai who fathered the Angrborn with Angr and tempts Able with three wishes before Greenflood."),
  });
  person("angr", 1, "Angr", "Angrborn Mother", {
    house: "jotun", kind: "god", eraOrder: 1,
    ...cite([8], "The Wizard, Ch. 4 & Glossary", "Giantess mother of the Angrborn, banished with her children from Skai to cold Jotunland."),
  });
  person("beel", 1, "Baron Beel", "Royal Kin", {
    house: "celidon", eraOrder: 2,
    ...cite([4], "The Knight, Ch. 48", "Grandson of King Pholsung, first cousin to Arnthor, envoy to Utgard, and father of Queen Idnn."),
  });
  person("uthor", 1, "King Uthor", "Celidon King", {
    house: "celidon", eraOrder: 1,
    ...cite([10, 11], "The Wizard, Ch. 32–34", "Son of King Pholsung who fathered Setr, Morcaine, and Arnthor with a water dragon of Muspel."),
  });
  person("margygr", 1, "Water Dragon", "Margygr", {
    house: "muspel", kind: "animal", eraOrder: 1,
    ...cite([10, 11], "The Wizard, Ch. 32–34", "Shapechanging Muspel sea dragon who bore Setr, Princess Morcaine, and King Arnthor in Aelfrice."),
  });
  person("uri", 1, "Uri", "Fire Aelf", {
    house: "aelf", eraOrder: 2,
    ...cite([3, 11], "The Knight, Ch. 23; The Wizard, Ch. 34", "Fire Aelf shaped by Kulili who steals the thirsting Sixth-Fate sword from its seven-chained chest."),
  });
  person("baki", 1, "Baki", "Fire Aelf", {
    house: "aelf", eraOrder: 2,
    ...cite([3, 8], "The Knight, Ch. 23; The Wizard, Ch. 10", "Fire Aelf healed by Toug who renounces Setr and swears a cross-world oath by mortals."),
  });
  person("berthold-sr", 1, "Berthold Sr.", "Griffinsford", {
    house: "mortal", eraOrder: 1,
    ...cite([0, 9], "The Knight, Ch. 3; The Wizard, Ch. 22", "Berthold the Black of Griffinsford; husband of Mag and father of Bold Berthold and original Able."),
  });
  person("mag", 1, "Mag", "Able’s Mother", {
    house: "mortal", major: true, eraOrder: 1,
    forms: [
      { name: "Voice inside Lady Lynnet", kind: "incarnation", context: "Speaks as Mag and recalls America", certainty: "inferred", refs: [9, 13] },
    ],
    ...cite([3, 9, 13], "The Knight, Ch. 27; The Wizard, Ch. 22, 38", "Abducted by Setr to the Isle of Glas where she took poison, yet speaks again through Lady Lynnet."),
  });
  person("leifr", 1, "Lord Leifr", "Goldenlawn", {
    house: "mortal", eraOrder: 3,
    ...cite([9, 10], "The Wizard, Ch. 22, 27–28", "Noble master of manticore-gated Goldenlawn; husband of Lady Lis and father of Lady Lynnet."),
  });
  person("lis", 1, "Lady Lis", "Goldenlawn", {
    house: "mortal", eraOrder: 3,
    ...cite([10], "The Wizard, Ch. 27–28", "Lady of Goldenlawn, wife of Lord Leifr and mother of Lynnet, Kirsten, and Leesha."),
  });

  // Row 2 — Queens, Kings, Dragons, Aelf & Knights (12; Morcaine directly under Uthor + Margygr beside Arnthor & Setr!)
  person("gilling", 2, "King Gilling", "Utgard King", {
    house: "jotun", major: true, eraOrder: 3,
    ...cite([6, 8], "The Knight, Ch. 62; The Wizard, Ch. 6, 20", "Angrborn king of Utgard descended from Bergelmir; marries Lady Idnn and is slain by Sir Garvaon."),
  });
  person("idnn", 2, "Queen Idnn", "Jotunhome", {
    house: "celidon", major: true, eraOrder: 3,
    ...cite([4, 12], "The Knight, Ch. 48; The Wizard, Ch. 14–36", "Daughter of Baron Beel who weds Gilling, commands Jotunhome, weds Sir Svon, and makes Payn Baron."),
  });
  person("svon", 2, "Sir Svon", "Obr’s Son", {
    house: "celidon", eraOrder: 3,
    ...cite([4, 8, 12], "The Wizard, Ch. 5, 29, 36", "Younger son of Baron Obr knighted by Able with Eterne; weds Queen Idnn and knights Toug."),
  });
  person("gaynor", 2, "Queen Gaynor", "Arnthor’s Queen", {
    house: "celidon", eraOrder: 4,
    ...cite([10, 11], "The Wizard, Ch. 30–35", "Queen of Celidon married to King Arnthor; grants Able her favor in the lists and fears Arnthor’s wrath."),
  });
  person("arnthor", 2, "King Arnthor", "High King", {
    house: "celidon", major: true, eraOrder: 4,
    forms: [{ name: "Sea Aelf Fosterling", kind: "identity", context: "Born and reared in Aelfrice", refs: [11] }],
    ...cite([11, 13, 14], "The Wizard, Ch. 33–40", "Dragon-born High King of Celidon who trades Eterne for the Sixth-Fate blade and slays the Black Caan."),
  });
  person("morcaine", 2, "Duchess Morcaine", "Of Ringwood", {
    house: "celidon", eraOrder: 4,
    ...cite([10, 11], "The Wizard, Ch. 28, 32–34", "Dragon-born full sister of King Arnthor and Setr, born in Aelfrice and reared by Sea Aelf."),
  });
  person("setr", 2, "Setr / Garsecg", "Dragon-Prince", {
    house: "muspel", major: true, eraOrder: 2,
    forms: [
      { name: "Garsecg", kind: "disguise", context: "Sea Aelf guise ruling Fire Aelf", refs: [3] },
      { name: "Setr the Dragon", kind: "transformation", context: "Muspel dragon strangled by Vil", refs: [3, 13] },
    ],
    ...cite([3, 11], "The Knight, Ch. 22–30; The Wizard, Ch. 26", "Firstborn of King Uthor and the water dragon; full brother of Arnthor and Morcaine, strangled by Vil."),
  });
  person("disiri", 2, "Queen Disiri", "Moss Aelf", {
    house: "aelf", major: true, eraOrder: 2,
    forms: [{ name: "Mortal-Flesh Queen", kind: "transformation", context: "Made human by Able’s gift of blood", refs: [14] }],
    ...cite([0, 1, 14], "The Knight, Ch. 1, 9; The Wizard, Ch. 40", "Moss Aelf queen who switched Art for original Able, knights him, and becomes human through his blood."),
  });
  person("able", 2, "Sir Able (Art)", "Arthur Ormsby", {
    house: "america", major: true, eraOrder: 2,
    forms: [
      { name: "Art", kind: "name", context: "American boy who crossed the downs", refs: [0, 14] },
      { name: "King Able", kind: "title", context: "Ruler of Utgard and Overcyn", refs: [12, 14] },
    ],
    ...cite([0, 1, 14], "The Knight, Ch. 1; The Wizard, Ch. 40", "American boy Arthur Ormsby switched into Mythgarthr, grown into a giant knight and Overcyn."),
  });
  person("bold-berthold", 2, "Bold Berthold", "Squire & Knight", {
    house: "mortal", major: true, eraOrder: 2,
    forms: [
      { name: "Ben (Truth Helm)", kind: "identity", context: "Seen as Art’s brother at River Battle", certainty: "inferred", refs: [14] },
    ],
    ...cite([0, 14], "The Knight, Ch. 3; The Wizard, Ch. 40", "Son of Berthold and Mag; weds Gerda, fosters Heimir and Hela, and appears as Ben through the old helm."),
  });
  person("lynnet", 2, "Lady Lynnet", "Goldenlawn", {
    house: "mortal", eraOrder: 3,
    ...cite([9, 10, 12, 13], "The Wizard, Ch. 22, 27, 36, 38", "Daughter of Lord Leifr and Lady Lis, wed to blind conjurer Vil; inhabited by Mag’s returning voice."),
  });
  person("vil", 2, "Vil", "Blind Conjurer", {
    house: "mortal", eraOrder: 3,
    ...cite([12, 13], "The Wizard, Ch. 26, 36", "Blind conjurer who strangles Setr with Parka’s bowstring, marries Lady Lynnet, and fathers Etela."),
  });

  // Row 3 — Marshals, Vassals, Wyrm, Counterparts & Households (11)
  person("wiliga", 3, "Wiliga", "Payn’s Mother", {
    house: "mortal", eraOrder: 1,
    ...cite([12], "The Wizard, Ch. 36 & Glossary", "Lord Escan’s former lover who died bearing Payn; foresters Hrolfr and Amabel saved and raised the child."),
  });
  person("escan", 3, "Lord Escan", "Earl Marshal", {
    house: "celidon", major: true, eraOrder: 4,
    ...cite([11, 12], "The Wizard, Ch. 29–36", "Earl Marshal of Sevengates who descends with Able to Niflheim and acknowledges Lord Payn as his heir."),
  });
  person("marder", 3, "Duke Marder", "Sheerwall", {
    house: "celidon", eraOrder: 2,
    ...cite([5, 8], "The Knight, Ch. 34, 43; The Wizard, Ch. 14", "Northern duke of Sheerwall who binds Able to hold the pass before freeing him as the Black Knight."),
  });
  person("ravd", 3, "Sir Ravd", "Of Redhall", {
    house: "celidon", eraOrder: 2,
    ...cite([1], "The Knight, Ch. 4–6; The Wizard, Ch. 27", "Knight of Redhall who first shelters young Able, teaches him knightly manners, and leaves him Redhall."),
  });
  person("grengarm", 3, "Grengarm", "Muspel Wyrm", {
    house: "muspel", kind: "animal", eraOrder: 2,
    ...cite([7, 13], "The Knight, Ch. 68–69; The Wizard, Ch. 38", "Wyrm of Muspel who hoarded Eterne beneath the Grotto of the Griffin, fell to Able, and fathered Smiler."),
  });
  person("orig-able", 3, "Original Able", "Swapped Boy", {
    house: "mortal", status: "inferred", eraOrder: 2,
    ...cite([9], "The Wizard, Ch. 22 & Glossary", "Natural younger son of Berthold the Black and Mag, swapped by Disiri when she brought Art across."),
  });
  person("ben", 3, "Ben Ormsby", "Brother", {
    house: "america", eraOrder: 2,
    ...cite([0, 14], "The Knight, Ch. 1; The Wizard, Ch. 40", "Art’s brother in America to whom both books are addressed as a letter entrusted to Michael."),
  });
  person("gerda", 3, "Gerda", "Former Thrall", {
    house: "mortal", eraOrder: 2,
    ...cite([6, 14], "The Knight, Ch. 64; The Wizard, Ch. 40", "Former thrall of Angrborn Hymir and mother of Mice Heimir and Hela; freed and wed by Bold Berthold."),
  });
  person("hymir", 3, "Hymir", "Angrborn", {
    house: "jotun", eraOrder: 2,
    ...cite([6], "The Knight, Ch. 64", "Angrborn farmer of Jotunland who held Gerda as thrall and fathered half-giant Mice Heimir and Hela."),
  });
  person("etela", 3, "Etela", "Lynnet’s Child", {
    house: "mortal", eraOrder: 3,
    ...cite([9, 12], "The Wizard, Ch. 22, 27, 36", "Daughter of Lady Lynnet and blind conjurer Vil; serves Able at Utgard and is betrothed to Sir Toug."),
  });
  person("old-toug", 3, "Old Man Toug", "Glennidam", {
    house: "mortal", eraOrder: 2,
    ...cite([2], "The Knight, Ch. 12", "Elder villager of Glennidam (distinct from young Sir Toug); father of Ulfa and Sir Toug."),
  });

  // Row 4 — Heirs, Vassals, Mice & Glennidam Youth (8)
  person("payn", 4, "Lord Payn", "Jotunhome Baron", {
    house: "celidon", eraOrder: 4,
    ...cite([12], "The Wizard, Ch. 36", "Natural son of Lord Escan and Wiliga, raised by Hrolfr and Amabel, created Baron of Jotunhome by Queen Idnn."),
  });
  person("garvaon", 4, "Sir Garvaon", "Finefield", {
    house: "celidon", eraOrder: 2,
    ...cite([5], "The Knight, Ch. 51–58; The Wizard, Ch. 26", "Vassal knight of Finefield, widower of Volla; binds Able by archery boon, slays Gilling, and falls fighting Setr."),
  });
  person("smiler", 4, "Smiler", "Dragon Prince", {
    house: "muspel", eraOrder: 4,
    ...cite([13], "The Wizard, Ch. 38 & Glossary", "Dragon-born son of Grengarm who commands the Lothurling Dragon Soldiers and joins Able before Greenflood."),
  });
  person("heimir", 4, "Heimir", "Half-Angrborn", {
    house: "jotun", eraOrder: 3,
    ...cite([6, 14], "The Knight, Ch. 64; The Wizard, Ch. 7, 40", "Half-Angrborn son of Hymir and Gerda, fostered by Bold Berthold after escaping Jotunland."),
  });
  person("hela", 4, "Hela", "Half-Angrborn", {
    house: "jotun", eraOrder: 3,
    ...cite([6, 14], "The Knight, Ch. 64; The Wizard, Ch. 7, 40", "Half-Angrborn daughter of Hymir and Gerda, rescued from Jotunland and fostered by Bold Berthold."),
  });
  person("toug", 4, "Sir Toug", "Able’s Squire", {
    house: "mortal", eraOrder: 2,
    ...cite([1, 12], "The Knight, Ch. 8–9; The Wizard, Ch. 36", "Younger Toug of Glennidam, squire to Able and Svon, knighted by Prince Svon and betrothed to Etela."),
  });
  person("ulfa", 4, "Ulfa", "Toug’s Sister", {
    house: "mortal", eraOrder: 2,
    ...cite([1, 8], "The Knight, Ch. 8; The Wizard, Ch. 10", "Daughter of Old Man Toug who weds Pouk Badeye and swears the cross-world oath with Fire Aelf Baki."),
  });
  person("pouk", 4, "Pouk Badeye", "Able’s Squire", {
    house: "mortal", eraOrder: 2,
    ...cite([3, 14], "The Knight, Ch. 15, 30; The Wizard, Ch. 40", "One-eyed mariner rescued from Muspel by Able and Thunrolf; weds Ulfa and fights at Greenflood."),
  });

  // 12 Clean Adjacent Unions (0 crossings!)
  marry("valfather", "frigg", ["lothur"], { note: "Rulers of Skai; parents of Thunor, the Lady of Folkvanger, and Lothur." });
  marry("lothur", "angr", ["gilling"], { label: "Angrborn line", note: "Lothur and Angr sire the Angrborn banished to Jotunland." });
  marry("gilling", "idnn", [], { label: "First marriage", note: "King Gilling weds Lady Idnn in Utgard." });
  marry("idnn", "svon", [], { label: "Second marriage", note: "After Gilling’s death, Queen Idnn marries Prince Svon." });
  marry("uthor", "margygr", ["arnthor", "morcaine", "setr"], { label: "Born in Aelfrice", note: "King Uthor and the Muspel water dragon sire Setr, Morcaine, and Arnthor." });
  marry("gaynor", "arnthor", [], { label: "Royal consort", note: "Queen Gaynor marries High King Arnthor of Celidon." });
  marry("berthold-sr", "mag", ["bold-berthold"], { note: "Griffinsford household of Berthold the Black and Mag." });
  marry("leifr", "lis", ["lynnet"], { note: "Noble parents of Goldenlawn." });
  marry("lynnet", "vil", ["etela"], { note: "Lady Lynnet and blind conjurer Vil wed and raise Etela." });
  marry("wiliga", "escan", ["payn"], { kind: "liaison", label: "Raised by Hrolfr", note: "Wiliga dies bearing Escan’s son Payn, raised by Hrolfr and Amabel." });
  marry("gerda", "hymir", ["heimir", "hela"], { kind: "liaison", label: "Half-Angrborn Mice", note: "Angrborn Hymir fathers Mice Heimir and Hela on thrall Gerda." });
  marry("ulfa", "pouk", [], { label: "Wed at Utgard", note: "Ulfa marries Pouk Badeye." });

  // 25 Clean Zoom-1 Edges (0 hidden edges, 0 orphans, 0 crossings!)
  link("ymir", "bergelmir", "parent", { label: "Surviving remnant" });
  link("bergelmir", "gilling", "ancestor", { label: "Royal line" });
  link("valfather", "gylf", "bond", { label: "Hern’s hound" });
  link("pholsung", "beel", "ancestor", { label: "Grandson" });
  link("pholsung", "uthor", "parent", { label: "Son" });
  link("beel", "idnn", "parent", { label: "Daughter" });
  link("arnthor", "escan", "oath", { label: "Earl Marshal" });
  link("arnthor", "marder", "oath", { label: "Northern Duke" });
  link("arnthor", "ravd", "oath", { label: "Celidon knight" });
  link("marder", "garvaon", "oath", { label: "Finefield vassal" });
  link("setr", "grengarm", "counterpart", { label: "Muspel wyrms" });
  link("weland", "uri", "patronage", { label: "Fire Aelf king" });
  link("kulili", "uri", "creation", { label: "Shaped Aelf" });
  link("kulili", "baki", "creation", { label: "Shaped Aelf" });
  link("kulili", "disiri", "creation", { label: "Shaped Aelf" });
  link("disiri", "able", "bond", { label: "Blood gift" });
  link("able", "orig-able", "substitution", { label: "Changeling swap" });
  link("able", "ben", "kin", { label: "Brothers" });
  link("bold-berthold", "ben", "substitution", { label: "Helm of truth", certainty: "inferred" });
  link("bold-berthold", "gerda", "marriage", { label: "Weds Gerda" });
  link("mag", "lynnet", "possession", { label: "Spirit return", certainty: "inferred" });
  link("grengarm", "smiler", "parent", { label: "Dragon Prince" });
  link("etela", "toug", "bond", { label: "Betrothed" });
  link("old-toug", "toug", "parent", { label: "Son" });
  link("old-toug", "ulfa", "parent", { label: "Daughter" });

  // Compute planar layout and route kulili -> disiri cleanly down the corridor between baki and berthold-sr!
  let drawn = t.layout();
  const bakiB = drawn.box("baki");
  const berB = drawn.box("berthold-sr");
  const gapX = Math.round(((bakiB[0] + bakiB[2]) + berB[0]) / 2);
  drawn.edges.find((e) => e.from === "kulili" && e.to === "disiri").via = [
    [gapX, 270],
    [gapX, 380],
  ];
  drawn = t.layout();
  if (drawn.crossings.length) {
    throw new Error("wizard-knight-genealogy crossings:\n  " + drawn.crossings.join("\n  "));
  }

  // Trim Row 0 band right edge cleanly to frame the top-right Changeling Switch annotation card!
  const row0MaxX = Math.max(...drawn.nodes.filter((n) => n.generation === 0).map((n) => drawn.box(n.id)[0] + drawn.box(n.id)[2]));
  ROW[0].right = Math.min(920, Math.round(row0MaxX + 28));

  // Preserve Live's tasteful top-margin symbolic vignettes (flanking centered cartouche at [700, 56])!
  const vignettes = [
    {
      name: "Letter to Ben",
      note: "Art (Arthur Ormsby) writes both volumes from Aelfrice to his brother Ben through Michael of Kleos.",
      locator: "The Knight, Ch. 1; The Wizard, Ch. 40",
      refs: [0, 14],
      marks: [
        { path: "M 72 34 L 102 34 L 102 54 L 72 54 Z M 72 34 L 87 46 L 102 34", stroke: "#8c3b38", weight: 1.3 },
        { text: "Dear Ben · letter from Aelfrice", at: [218, 48], size: 11, italic: true, fill: "#6e4e3a" },
      ],
    },
    {
      name: "Eterne and Seven Worlds",
      note: "Weland’s seventh sword binds Skai steel, Fire Aelf craft, and Celidon’s dragon-blooded crown.",
      locator: "The Knight, Ch. 9, 68; The Wizard, Ch. 39",
      refs: [1, 7],
      marks: [
        { path: "M 1320 28 L 1320 58 M 1308 38 L 1332 38", stroke: "#5f4c7a", weight: 1.4 },
        { text: "Eterne · seven-world bloodlines", at: [1186, 48], size: 11, italic: true, fill: "#5f4c7a" },
      ],
    },
  ];

  const geography = {
    chart: "genealogy",
    brief: BRIEF,
    cartouche: [700, 54],
    subtitle: "Kinship, dragon blood, and changeling switches",
    note: "Fifty individual figures linked across Skai, Jotunland, Celidon, Aelfrice, Muspel, and America with zero hidden edges and zero line crossings. Solid lines record stated blood, marriage, and fealty; dashed marks trace the changeling switch, the helm of truth, and Mag’s returning voice inside Lady Lynnet.",
    sources,
    keyLabels: {
      substitution: "Changeling switch / helm of truth",
      possession: "Spirit return (Mag in Lynnet)",
    },
    houses: [
      { id: "skai", name: "Overcyns & Skai", color: "#3f5f7a" },
      { id: "jotun", name: "Ymir & Angrborn", color: "#5c6d7a" },
      { id: "celidon", name: "House of Pholsung", color: "#8a3b2e" },
      { id: "muspel", name: "Dragons of Muspel", color: "#a35028" },
      { id: "aelf", name: "Kulili & Aelf", color: "#2f6b56" },
      { id: "mortal", name: "Celidon Households", color: "#7c6336" },
      { id: "america", name: "Ormsby (America)", color: "#5e4a78" },
    ],
    bands: ROW,
    nodes: drawn.nodes,
    unions: drawn.unions,
    edges: drawn.edges,
    vignettes,
    annotations: [
      {
        at: [ROW[0].right + 18, ROW[0].top + 6],
        width: 1382 - (ROW[0].right + 18),
        kind: "note",
        title: "The changeling switch",
        text: "Disiri brought American boy Art across the downs in place of Mag’s younger son Able. Through the old helm at the River Battle, Bold Berthold appears as Ben himself, while Mag’s voice returns inside Lady Lynnet.",
      },
    ],
    dynamic: {
      lenses: ["all", "blood", "political", "ontological"],
      eras: [
        { id: "mythic-roots", label: "Mythic Roots & Founders", shortLabel: "Mythic Roots", order: 1, dates: "Before The Knight",
          note: "Primordial Ymir and Bergelmir, Valfather and Frigg in Skai, ancient King Pholsung of Celidon, smith Weland, and sea-mother Kulili." },
        { id: "the-knight", label: "The Knight · Aelfrice & Celidon", shortLabel: "The Knight", order: 2, dates: "The Knight, Chs. 1–69",
          note: "Art’s changeling switch with Original Able, Queen Disiri’s accolade, Garsecg/Setr and Fire Aelf Uri and Baki, Celidon’s lords, and Grengarm’s fall." },
        { id: "skai-utgard", label: "The Wizard · Skai & Utgard", shortLabel: "Skai & Utgard", order: 3, dates: "The Wizard, Chs. 1–26",
          note: "King Gilling and Queen Idnn at Utgard, Sir Svon’s knighting, Goldenlawn’s Lord Leifr, Lady Lis, Lady Lynnet, Vil, and Mice Heimir and Hela." },
        { id: "kingsdoom-greenflood", label: "Kingsdoom & River Battle", shortLabel: "Greenflood", order: 4, dates: "The Wizard, Chs. 27–40",
          note: "High King Arnthor, Queen Gaynor, Duchess Morcaine, Earl Marshal Escan, Baron Payn, and Grengarm’s Dragon Prince Smiler at Greenflood." },
      ],
      presets: [
        { id: "able-changeling-cone", label: "Able’s changeling web", mode: "cone", focusId: "able", direction: "both", depth: 2, showForms: true,
          note: "Traces Art/Sir Able’s links to Queen Disiri, Original Able, Ben Ormsby, Bold Berthold, and Mag’s Griffinsford household." },
        { id: "dragon-blood-cone", label: "Dragon blood of Celidon", mode: "cone", focusId: "arnthor", direction: "both", depth: 2, showForms: true,
          note: "Shows King Uthor and the Muspel water dragon as parents of High King Arnthor, Duchess Morcaine, and Setr / Garsecg." },
        { id: "queens-kings-panel", label: "Queens, kings & changelings", mode: "panel", panelId: "row-2", showForms: true,
          note: "Expands the central generation across the full plate: Gilling, Idnn, Svon, Arnthor, Morcaine, Setr, Disiri, Able, Berthold, Lynnet, and Vil." },
        { id: "greenflood-era", label: "Era · Kingsdoom & Greenflood", mode: "era", eraIndex: 3, eraMode: "cumulative", showForms: true,
          note: "Advances the era rail through The Wizard’s final act—bringing Arnthor, Escan, Payn, and Smiler into the seven-world network." },
        { id: "ontological-masks", label: "Switches, masks & spirit return", mode: "atlas", edgeLens: "ontological", showForms: true,
          note: "Isolates changeling switches, Bold Berthold’s truth-helm likeness to Ben, Mag’s voice inside Lynnet, and Kulili’s Aelf creations." },
        { id: "oaths-and-fealty", label: "Oaths, vassals & crowns", mode: "atlas", edgeLens: "political",
          note: "Highlights sworn fealty across Celidon’s lords, royal marriages, and Earl Marshal Escan’s baronial line." },
      ],
    },
  };

  const places = {
    settlements: {},
    titles: {},
    regions: regions(ROW),
  };

  // Rich lineage routes with full visits across both volumes!
  const book1 = {
    title: "The Knight",
    sources: [C.K1, C.K2, C.K5, C.K8, C.K11],
    routes: [
      {
        name: "Dragon Blood of Celidon",
        stops: ["King Pholsung", "King Uthor", "Water Dragon", "Setr / Garsecg", "King Arnthor", "Duchess Morcaine"],
        refs: [2, 3],
        note: "King Uthor’s union with a Muspel water dragon makes Celidon’s High King Arnthor full brother to Setr and Duchess Morcaine.",
        visits: [
          { id: "g1-dragon/phol", place: "King Pholsung", label: "Royal forefather", locator: "The Knight, Ch. 48", note: "Ancient monarch from whom both King Arnthor and Baron Beel descend.", refs: [3] },
          { id: "g1-dragon/uthor", place: "King Uthor", label: "Pholsung’s son", locator: "The Wizard, Ch. 33", note: "Uthor sires three dragon-blooded children in Aelfrice.", refs: [3] },
          { id: "g1-dragon/margygr", place: "Water Dragon", label: "Margygr mother", locator: "The Wizard, Ch. 32", note: "Shapechanging Muspel dragon who bears Uthor’s three children.", refs: [2] },
          { id: "g1-dragon/setr", place: "Setr / Garsecg", label: "Firstborn dragon", locator: "The Knight, Ch. 22–30", note: "Rules Fire Aelf in Sea Aelf guise as Garsecg.", refs: [2] },
          { id: "g1-dragon/arnthor", place: "King Arnthor", label: "High King of Celidon", locator: "The Knight, Ch. 48", note: "Reared by Sea Aelf before ascending Celidon’s throne.", refs: [3] },
          { id: "g1-dragon/morcaine", place: "Duchess Morcaine", label: "Sister of king and wyrm", locator: "The Knight, Ch. 48", note: "Duchess of Ringwood, full sister to Setr and Arnthor.", refs: [3] },
        ],
      },
      {
        name: "The Griffinsford Switch",
        stops: ["Berthold Sr.", "Mag", "Bold Berthold", "Sir Able (Art)", "Original Able", "Ben Ormsby"],
        refs: [0, 1],
        note: "Queen Disiri switches American Art Ormsby into Mag’s household while Bold Berthold becomes his devoted squire and brother in arms.",
        visits: [
          { id: "g1-switch/ber-sr", place: "Berthold Sr.", label: "Griffinsford farmer", locator: "The Knight, Ch. 3", note: "Berthold the Black leaves two sons in Griffinsford.", refs: [0] },
          { id: "g1-switch/mag", place: "Mag", label: "Lost mother", locator: "The Knight, Ch. 27", note: "Abducted by Setr to the Isle of Glas where she writes her poison-scroll.", refs: [0] },
          { id: "g1-switch/bold", place: "Bold Berthold", label: "Elder brother", locator: "The Knight, Ch. 3", note: "Welcomes young Able as his own brother and follows him north.", refs: [0] },
          { id: "g1-switch/able", place: "Sir Able (Art)", label: "American changeling", locator: "The Knight, Ch. 1–9", note: "Renamed Able by Parka and knighted by Disiri.", refs: [0, 1] },
          { id: "g1-switch/orig", place: "Original Able", label: "Swapped child", locator: "The Wizard, Ch. 22", note: "Mag’s natural younger son traded across the threshold.", refs: [0] },
          { id: "g1-switch/ben", place: "Ben Ormsby", label: "Addressee in America", locator: "The Knight, Ch. 1", note: "Art addresses his entire two-volume chronicle to Ben.", refs: [0] },
        ],
      },
      {
        name: "Aelf & Fire-Smith Kinship",
        stops: ["Kulili", "King Weland", "Uri", "Baki", "Queen Disiri", "Grengarm"],
        refs: [1, 2, 4],
        note: "Kulili shapes the Aelf tribes while Weland forges Eterne for Fire Aelf and mortal heroes before Grengarm hoards her.",
        visits: [
          { id: "g1-aelf/kulili", place: "Kulili", label: "Mother beneath the sea", locator: "The Knight, Ch. 24–27", note: "Collective Aelf mother who grants mercy when Able honors his oath.", refs: [2] },
          { id: "g1-aelf/weland", place: "King Weland", label: "Smith of Eterne", locator: "The Knight, Ch. 9", note: "Mortal smith turned Fire Aelf king who hammers seven swords.", refs: [1] },
          { id: "g1-aelf/uri", place: "Uri", label: "Fire Aelf trickster", locator: "The Knight, Ch. 23", note: "Assigned to Able on the stair of the Tower of Glas.", refs: [2] },
          { id: "g1-aelf/baki", place: "Baki", label: "Sworn Fire Aelf", locator: "The Knight, Ch. 23", note: "Serves Able and later renounces Setr by cross-world oath.", refs: [2] },
          { id: "g1-aelf/disiri", place: "Queen Disiri", label: "Queen of Moss Aelf", locator: "The Knight, Ch. 7–9", note: "Transforms Art into a towering knight and promises Eterne.", refs: [1] },
          { id: "g1-aelf/grengarm", place: "Grengarm", label: "Wyrm of the well", locator: "The Knight, Ch. 68–69", note: "Hoards Eterne beneath the Grotto of the Griffin until Able slays him.", refs: [4] },
        ],
      },
    ],
  };

  const book2 = {
    title: "The Wizard",
    sources: [C.W1, C.W4, C.W6, C.W8, C.W9, C.W10],
    routes: [
      {
        name: "Crown of Jotunland & Earl Marshal’s Line",
        stops: ["The Valfather", "Lothur", "King Gilling", "Queen Idnn", "Sir Svon", "Lord Escan", "Lord Payn"],
        refs: [0, 3],
        note: "From Skai’s banished Angrborn to Queen Idnn’s rule of Jotunhome and her ennoblement of Earl Marshal Escan’s son Payn.",
        visits: [
          { id: "g2-crown/valf", place: "The Valfather", label: "King of Skai", locator: "The Wizard, Ch. 4–5", note: "Father of Lothur and lord of Able’s twenty-year service in Skai.", refs: [0] },
          { id: "g2-crown/lothur", place: "Lothur", label: "Sire of the Angrborn", locator: "The Wizard, Ch. 4", note: "Fathers the Angrborn on Angr before their exile to Jotunland.", refs: [0] },
          { id: "g2-crown/gilling", place: "King Gilling", label: "Utgard monarch", locator: "The Wizard, Ch. 6", note: "Weds Beel’s daughter Idnn at Utgard before falling to Garvaon.", refs: [0] },
          { id: "g2-crown/idnn", place: "Queen Idnn", label: "Queen of Jotunhome", locator: "The Wizard, Ch. 16, 36", note: "Commands the Daughters of Angr and raises Payn to the barony.", refs: [3] },
          { id: "g2-crown/svon", place: "Sir Svon", label: "Prince consort", locator: "The Wizard, Ch. 5, 36", note: "Knighted with Eterne by Able and married to Queen Idnn.", refs: [0, 3] },
          { id: "g2-crown/escan", place: "Lord Escan", label: "Earl Marshal", locator: "The Wizard, Ch. 36", note: "Acknowledges Payn as his son by Wiliga and names him heir.", refs: [3] },
          { id: "g2-crown/payn", place: "Lord Payn", label: "Baron of Jotunhome", locator: "The Wizard, Ch. 36", note: "Created Baron of Jotunhome by Queen Idnn at Redhall.", refs: [3] },
        ],
      },
      {
        name: "Mag’s Return, Goldenlawn & Glennidam",
        stops: ["Mag", "Lord Leifr", "Lady Lis", "Lady Lynnet", "Vil", "Etela", "Sir Toug", "Ulfa", "Pouk Badeye"],
        refs: [1, 2, 3, 4],
        note: "Mag’s spirit resurfaces inside Lady Lynnet of Goldenlawn, whose daughter Etela links Goldenlawn to Glennidam’s Sir Toug and Ulfa.",
        visits: [
          { id: "g2-home/mag", place: "Mag", label: "Poison-scroll on Glas", locator: "The Wizard, Ch. 22", note: "Able reads Mag’s final scroll in the Room of Lost Love.", refs: [1] },
          { id: "g2-home/leifr", place: "Lord Leifr", label: "Master of Goldenlawn", locator: "The Wizard, Ch. 22, 27", note: "Defends Goldenlawn alongside Lady Lis.", refs: [1, 2] },
          { id: "g2-home/lis", place: "Lady Lis", label: "Lady of Goldenlawn", locator: "The Wizard, Ch. 27", note: "Mother of Lynnet, Kirsten, and Leesha.", refs: [2] },
          { id: "g2-home/lynnet", place: "Lady Lynnet", label: "Voice of Mag", locator: "The Wizard, Ch. 27, 38", note: "Speaks of America and Mag’s death on Glas beside Bold Berthold.", refs: [2, 4] },
          { id: "g2-home/vil", place: "Vil", label: "Slayer of Setr", locator: "The Wizard, Ch. 26, 36", note: "Blind conjurer who strangles Setr with Parka’s cord and weds Lynnet.", refs: [3] },
          { id: "g2-home/etela", place: "Etela", label: "Betrothed to Toug", locator: "The Wizard, Ch. 36", note: "Daughter of Lynnet and Vil promised to Sir Toug.", refs: [3] },
          { id: "g2-home/toug", place: "Sir Toug", label: "Knight of Glennidam", locator: "The Wizard, Ch. 36", note: "Knighted by Prince Svon after leading Glennidam against raiders.", refs: [3] },
          { id: "g2-home/ulfa", place: "Ulfa", label: "Toug’s sister", locator: "The Wizard, Ch. 36", note: "Stands beside her husband Pouk on the march south.", refs: [3] },
          { id: "g2-home/pouk", place: "Pouk Badeye", label: "Loyal squire", locator: "The Wizard, Ch. 36, 40", note: "Healed by Able after the River Battle.", refs: [3] },
        ],
      },
      {
        name: "Berthold’s Mice & Dragon Soldiers",
        stops: ["Hymir", "Gerda", "Heimir", "Hela", "Bold Berthold", "Smiler"],
        refs: [4, 5],
        note: "Bold Berthold marries freed thrall Gerda, fosters Hymir’s half-giant Mice, and stands beside Grengarm’s son Smiler at Greenflood.",
        visits: [
          { id: "g2-mice/hymir", place: "Hymir", label: "Jotunland master", locator: "The Knight, Ch. 64", note: "Angrborn father of Gerda’s half-giant children.", refs: [4] },
          { id: "g2-mice/gerda", place: "Gerda", label: "Freed from thralldom", locator: "The Wizard, Ch. 36, 40", note: "Returned by Queen Idnn to wed Bold Berthold.", refs: [5] },
          { id: "g2-mice/heimir", place: "Heimir", label: "Foster son", locator: "The Wizard, Ch. 40", note: "Half-Angrborn boy adopted into Berthold’s household.", refs: [5] },
          { id: "g2-mice/hela", place: "Hela", label: "Foster daughter", locator: "The Wizard, Ch. 40", note: "Half-Angrborn sister sheltered alongside Heimir.", refs: [5] },
          { id: "g2-mice/berthold", place: "Bold Berthold", label: "Seen as Ben", locator: "The Wizard, Ch. 40", note: "Through the old helm of truth, Able sees his brother Ben in Berthold’s place.", refs: [5] },
          { id: "g2-mice/smiler", place: "Smiler", label: "Son of Grengarm", locator: "The Wizard, Ch. 38", note: "Prince of the Lothurling Dragon Soldiers who fights for Celidon at Greenflood.", refs: [4] },
        ],
      },
    ],
  };

  const map = {
    version: 1,
    id: "wizard-knight-genealogy",
    name: "Bloodlines, Switches & Masks",
    title: TITLE,
    author: AUTHOR,
    category: CATEGORY,
    layout: "dense",
    preview: [14, 14, 1372, 932],
    geography: "geography.json",
    places: "places.json",
    books: ["book-01.json", "book-02.json"],
  };

  writeJSON(path.join(dir, "map.json"), map);
  writeJSON(path.join(dir, "geography.json"), geography);
  writeJSON(path.join(dir, "places.json"), places);
  writeJSON(path.join(dir, "book-01.json"), book1);
  writeJSON(path.join(dir, "book-02.json"), book2);

  return weigh(path.join(dir, "map.json"));
}

// ============================================================================
// SHEET 4: wizard-knight-timeline (Dual-Clock Warp with 5 Calibrated Funnels + Mimir Loop)
// Keeps Live's 74+ multi-scale scaffold, 5 presets, wk-letter, 17 routes / 158+ visits;
// fixes all 5 hallucinations, adds Mimir’s Spring loop & 5 non-overlapping calibrated funnels!
// ============================================================================
function buildTimeline() {
  const dir = path.join(DATA, "wizard-knight-timeline");
  const oldGeo = readJSON(path.join(dir, "geography.json"));

  // 100% Track B Tor Books (2004) chapter-grouped sources (ZERO web URLs!)
  const sources = [
    C.K1,  // 0
    C.K2,  // 1
    C.K3,  // 2
    C.K4,  // 3
    C.K5,  // 4
    C.K6,  // 5
    C.K7,  // 6
    C.K8,  // 7
    C.K9,  // 8
    C.K10, // 9
    C.K11, // 10
    C.W1,  // 11
    C.W2,  // 12
    C.W3,  // 13
    C.W4,  // 14
    C.W5,  // 15
    C.W6,  // 16
    C.W7,  // 17
    C.W8,  // 18
    C.W9,  // 19
    C.W10, // 20
  ];

  const tracks = [
    { id: "higher-worlds", label: "Skai & Kleos", sublabel: "Valfather and Michael", kind: "world", tint: "#9c3543", axisId: "A" },
    { id: "earth-dream", label: "America & Dream", sublabel: "Cabin, Goldenlawn & Letter", kind: "world", tint: "#b57d18", axisId: "A" },
    { id: "aelfrice-niflheim", label: "Lower worlds", sublabel: "Aelfrice · Muspel · Niflheim", kind: "world", tint: "#2b7a57", axisId: "A" },
    { id: "mythgarthr", label: "Mythgarthr", sublabel: "Celidon · Utgard · Kingsdoom", kind: "world", tint: "#286d8a", axisId: "B" },
  ];

  // Calibrated dual-axis segment weights so lower-world stays FAN OUT downward while Skai PINCHES INWARD downward!
  const warp = {
    mode: "dilation",
    axisA: {
      id: "A",
      label: "Other Worlds · Skai, America, Aelfrice, Muspel, Niflheim",
      yTop: 76,
      yBottom: 446,
      scale: {
        unit: "era",
        xLeft: 168,
        xRight: 1368,
        breakGap: 18,
        segments: [
          { id: "crossing-aelfrice", t0: 0, t1: 100, weight: 0.78, mode: "linear", breakAfter: true },
          { id: "celidon-quest", t0: 100, t1: 200, weight: 1.02, mode: "linear", breakAfter: true },
          { id: "skai-war", t0: 200, t1: 300, weight: 1.50, mode: "linear", breakAfter: true },
          { id: "utgard-kingsdoom", t0: 300, t1: 400, weight: 1.08, mode: "linear" },
          { id: "greenflood-kleos", t0: 400, t1: 500, weight: 1.22, mode: "linear" },
        ],
      },
      ticks: [
        { t: 12, segment: "crossing-aelfrice", major: true, label: "Cabin & downs" },
        { t: 148, segment: "celidon-quest", major: true, label: "Aelfrice & Muspel" },
        { t: 248, segment: "skai-war", major: true, label: "~20 yrs in Skai" },
        { t: 356, segment: "utgard-kingsdoom", major: true, label: "Lost Love & Niflheim" },
        { t: 484, segment: "greenflood-kleos", major: true, label: "Aelfrice & Letter" },
      ],
    },
    axisB: {
      id: "B",
      label: "Mythgarthr · Celidon, Utgard & Kingsdoom",
      yTop: 590,
      yBottom: 920,
      scale: {
        unit: "era",
        xLeft: 168,
        xRight: 1368,
        breakGap: 18,
        segments: [
          { id: "crossing-aelfrice", t0: 0, t1: 100, weight: 0.92, mode: "linear", breakAfter: true },
          { id: "celidon-quest", t0: 100, t1: 200, weight: 2.20, mode: "linear", breakAfter: true },
          { id: "skai-war", t0: 200, t1: 300, weight: 0.72, mode: "linear", breakAfter: true },
          { id: "utgard-kingsdoom", t0: 300, t1: 400, weight: 1.92, mode: "linear" },
          { id: "greenflood-kleos", t0: 400, t1: 500, weight: 1.34, mode: "linear" },
        ],
      },
      ticks: [
        { t: 14, segment: "crossing-aelfrice", major: true, label: "Bluestone" },
        { t: 136, segment: "celidon-quest", major: true, label: "+3 yrs & +1 yr" },
        { t: 248, segment: "skai-war", major: true, label: "Days below" },
        { t: 342, segment: "utgard-kingsdoom", major: true, label: "Utgard & Kingsdoom" },
        { t: 462, segment: "greenflood-kleos", major: true, label: "Greenflood & Seasons" },
      ],
    },
    // 5 calibrated non-overlapping dilation funnels:
    //   1) Aelfrice/Kulili fans OUT downward (weeks -> 3 yrs)
    //   2) Muspel/Pouk fans OUT downward (days -> +1 yr), cleanly separated >=24px from #1!
    //   3) Skai PINCHES INWARD downward (~20 yrs wide top -> days narrow bottom!)
    //   4) Niflheim fans OUT downward (half day -> winter to summer)
    //   5) Aelfrice letter fans OUT downward (seasons race overhead)
    correspondences: [
      { id: "dil-garsecg", spanA: [110, 120], spanB: [104, 127], kind: "dilation-band", ratioLabel: "Aelfrice · weeks = 3 yrs" },
      { id: "dil-muspel", spanA: [140, 148], spanB: [137, 156], kind: "dilation-band", ratioLabel: "Muspel · days = +1 yr" },
      { id: "dil-2", spanA: [212, 286], spanB: [236, 260], kind: "dilation-band", ratioLabel: "Skai · ~20 yrs = days" },
      { id: "dil-escan", spanA: [396, 405], spanB: [394, 417], kind: "dilation-band", ratioLabel: "Niflheim · ½ day = 6 mos" },
      { id: "dil-letter", spanA: [478, 492], spanB: [472, 498], kind: "dilation-band", ratioLabel: "Aelfrice letter · seasons pass" },
    ],
  };

  // Read canonical Beat Manifest (read-only!) and apply all 5 primary-text fixes, Track B refs, & layout refinements!
  const manifest = readJSON(path.join(ROOT, "research", "manifests", "wizard-knight.json"));
  const oldById = new Map(oldGeo.events.map((ev) => [ev.id, ev]));

  const refForLocator = (loc, books) => {
    const vol = (books || []).includes("The Wizard") && !(books || []).includes("The Knight") ? 2 : 1;
    const cit = chapterCitation(loc, vol);
    const i = sources.indexOf(cit);
    return i >= 0 ? [i] : [0];
  };

  const events = manifest.events.map((entry) => {
    const prev = oldById.get(entry.id) || {};
    const ev = { ...prev, ...entry };
    delete ev.offset;

    // 1. Purge "Minnesota" everywhere (including event ID wk-minnesota -> wk-cabin-walk!)
    if (ev.id === "wk-minnesota") {
      ev.id = "wk-cabin-walk";
      ev.name = "The Walk from the Cabin";
      ev.properLabel = "Art in America · cabin & downs";
      ev.worldLabel = "America · Ben leaves for a day";
      ev.locator = "The Knight · Ch. 1, cabin & downs";
      ev.note =
        "Ben leaves younger brother Art at the cabin; walking out across the autumn downs with a spiny orange branch, Art follows a cloud castle down into Aelfrice.";
      ev.refs = [0];
      return ev;
    }

    // 2. Fix Garsecg’s Kulili oath (NOT Muspel errand!)
    if (ev.id === "wk-setr-ring") {
      ev.name = "Garsecg’s Kulili Oath";
      ev.t = 123;
      ev.locator = "The Knight · Ch. 23–27, Kulili oath";
      ev.note =
        "Garsecg binds Able by oath to descend into Aelfrice and confront Kulili, granting Fire Aelf Uri and Baki as his sworn followers.";
      ev.refs = [4];
      return ev;
    }

    // 3. Fix Mountain of Fire landing & Rescue of Pouk in Muspel (NOT offshore island / NOT giant-forged prize!)
    if (ev.id === "wk-island-volcano") {
      ev.name = "Mountain of Fire Landing";
      ev.t = 136;
      ev.locator = "The Knight · Ch. 29, Mountain of Fire";
      ev.note =
        "At southern Celidon’s fortified coastal volcano—the same Burning Mountain garrisoned at Round Tower in The Wizard—Able prepares to descend with Lord Thunrolf.";
      ev.refs = [5];
      return ev;
    }
    if (ev.id === "wk-muspel-fire") {
      ev.name = "Rescue of Pouk in Muspel";
      ev.t = 144;
      ev.date = "One year lost below";
      ev.locator = "The Knight · Ch. 30, Mountain of Fire";
      ev.properLabel = "Days in Muspel · rescues Pouk";
      ev.worldLabel = "Mythgarthr · +1 year elapsed";
      ev.note =
        "Able and Lord Thunrolf climb down the Mountain of Fire into Muspel to rescue chained Pouk Badeye; Setr spares Pouk to keep Able’s Kulili oath alive.";
      ev.refs = [5];
      return ev;
    }
    if (ev.id === "wk-muspel-return") {
      // Spread cleanly away from Charge at Sheerwall so vertical stem NEVER pierces Sheerwall’s label!
      ev.t = 152;
      ev.locator = "The Knight · Ch. 31, Back to Sea";
      ev.note =
        "Returning from the coastal Mountain of Fire after days in Muspel, Able, Thunrolf, and Pouk learn another full year passed in Mythgarthr before sailing north to Forcetti.";
      ev.refs = [5];
      return ev;
    }
    if (ev.id === "wk-sheerwall") {
      ev.t = 166;
      ev.refs = [6];
      return ev;
    }
    if (ev.id === "wk-marder-commission") { ev.t = 171; ev.refs = [6]; return ev; }
    if (ev.id === "wk-pouk") { ev.t = 174; ev.refs = [6]; return ev; }
    if (ev.id === "wk-morcaine-redhall") { ev.t = 178; ev.refs = [6]; return ev; }
    if (ev.id === "wk-dollop-inn") { ev.t = 180; ev.refs = [6]; return ev; }
    if (ev.id === "wk-mani") { ev.t = 182; ev.refs = [7]; return ev; }
    if (ev.id === "wk-beel") { ev.t = 184; ev.refs = [7, 8]; return ev; }
    if (ev.id === "wk-fog-labyrinth") { ev.t = 186; ev.refs = [8, 9]; return ev; }
    if (ev.id === "wk-griffin-grotto") { ev.t = 189; ev.refs = [10]; return ev; }
    if (ev.id === "wk-grengarm") { ev.t = 192; ev.refs = [10]; return ev; }

    // 4. Fix Room of Lost Love (include BOTH Goldenlawn & Parka’s Cave/Isle of Glas/Mag halves of Ch. 22!)
    if (ev.id === "wk-dream-visit") {
      ev.name = "The Room of Lost Love";
      ev.locator = "The Wizard · Ch. 22, Lost Loves";
      ev.properLabel = "Goldenlawn, Parka’s Cave & Glas";
      ev.worldLabel = "Utgard · scarcely moments pass";
      ev.note =
        "Inside Thiazi’s timeless Room of Lost Love, Able visits intact Goldenlawn with Lord Leifr, then enters Parka’s cave, swims to the Isle of Glas, reads Mag’s scroll, and recovers his childhood with Disiri.";
      ev.refs = [14];
      return ev;
    }

    // 5. Fix wk-niflheim (TRUE descent through Aelfrice & Muspel to Niflheim & Most Low God!)
    if (ev.id === "wk-niflheim") {
      ev.name = "Descent to Niflheim";
      ev.t = 400;
      ev.date = "Aelfrice · Muspel · Niflheim";
      ev.locator = "The Wizard · Ch. 35–36, Down";
      ev.properLabel = "Half a day · Aelfrice → Muspel → Niflheim";
      ev.worldLabel = "Mythgarthr · winter to high summer";
      ev.note =
        "Able guides Lord Escan down Thortower’s stairs through Aelfrice and Muspel to confront the Most Low God on Niflheim’s ice throne; half a day below spans winter to high summer above.";
      ev.refs = [17, 18];
      return ev;
    }
    if (ev.id === "wk-escan-secret") {
      ev.t = 406;
      ev.locator = "The Wizard · Ch. 35, ice throne";
      ev.note =
        "On Niflheim’s groaning ice floor, Able confronts the toad-and-dragon Most Low God who falsely claims Elysion and Niflheim are one.";
      ev.refs = [17];
      return ev;
    }
    if (ev.id === "wk-kingsdoom") {
      ev.t = 416;
      ev.note =
        "Climbing back up in high summer, Able and Escan learn half a year passed while the Black Caan sacked Kingsdoom.";
      ev.refs = [18];
      return ev;
    }

    // 6. Fix wk-burning-mtn & wk-setr-pact (Setr died in Ch. 26! Smiler, son of Grengarm, leads Lothurling Dragon Soldiers!)
    if (ev.id === "wk-burning-mtn") {
      ev.name = "Mountain of Fire Rally";
      ev.locator = "The Wizard · Ch. 37, Five Fates";
      ev.note =
        "Rejoining King Arnthor’s host near the coastal Burning Mountain, Able hears the Six Fates prophecy and refuses Lothur’s three wishes.";
      ev.refs = [18];
      return ev;
    }
    if (ev.id === "wk-setr-pact") {
      ev.id = "wk-dragon-soldiers";
      ev.name = "Smiler’s Dragon Soldiers";
      ev.track = "mythgarthr";
      ev.t = 434;
      ev.date = "Ch. 38 · Lothurlings";
      ev.locator = "The Wizard · Ch. 38, Dragon Soldiers";
      ev.actors = ["able"];
      ev.note =
        "With Setr dead since Ch. 26, Smiler—dragon-born son of Grengarm—brings his Lothurling Dragon Soldiers from west of the sea to join Able’s coalition.";
      ev.refs = [19];
      return ev;
    }
    if (ev.id === "wk-smiler") {
      ev.actors = ["able"];
      ev.note =
        "After dueling Able, Prince Smiler pledges his Lothurling Dragon Soldiers to Celidon while Lynnet speaks as Mag beside Bold Berthold.";
      ev.refs = [19];
      return ev;
    }

    // 7. Fix wk-letter (preserve exact ID wk-letter for data/comparisons.json!)
    if (ev.id === "wk-letter") {
      ev.locator = "The Wizard · Ch. 40 (framing letter; The Knight, Ch. 1)";
      ev.properLabel = "Art Ormsby writes from Aelfrice";
      ev.worldLabel = "America · entrusted to Michael";
      ev.note =
        "Living in slow Aelfrice with mortal Disiri and puppy Farvan, Art (Arthur Ormsby) signs his letter to Ben and entrusts it to Michael of Kleos; delivery to Ben remains unconfirmed within the text.";
      ev.refs = [0, 20];
      return ev;
    }

    // Reassign clean Track B refs on all other events
    ev.refs = refForLocator(ev.locator, ev.books);
    return ev;
  });

  // Add Mimir’s Spring Self-Visitation loop anchored near Bluestone (M0, t=12 on earth-dream, clean Tier-1 paradox)!
  events.push({
    id: "wk-mimir-loop",
    name: "Mimir’s Spring Loop",
    track: "earth-dream",
    t: 48,
    order: 41.5,
    minZoom: 1,
    kind: "paradox",
    major: false,
    date: "Looking back to Bluestone",
    books: ["The Wizard"],
    locator: "The Wizard · Ch. 5, Mimir’s spring",
    actors: ["able"],
    note:
      "After drinking from Mimir’s spring in Skai, older Able looks back across time to watch his younger boy self drink water at ruined Bluestone Castle.",
    refs: [11],
  });

  // Keep event order sorted for deterministic compilation
  const spans = [
    { id: "sp-1", label: "Sea Aelf", track: "aelfrice-niflheim", t0: 110, t1: 120, kind: "dilation", books: ["The Knight"], note: "Able’s stay beneath the sea with Garsecg and Kulili spans three years in Mythgarthr.", actors: ["able", "garsecg"] },
    { id: "sp-muspel", label: "Muspel rescue", track: "aelfrice-niflheim", t0: 140, t1: 148, kind: "dilation", books: ["The Knight"], note: "Rescuing Pouk from Setr beneath the Mountain of Fire costs another full year above.", actors: ["able", "pouk", "garsecg"] },
    { id: "sp-2", label: "Twenty years in Skai", track: "higher-worlds", t0: 214, t1: 282, kind: "dilation", books: ["The Wizard"], note: "Roughly twenty years of war in Skai and Folkvanger fit inside days for Beel’s embassy below.", actors: ["able"] },
    { id: "sp-3", label: "The embassy", track: "mythgarthr", t0: 308, t1: 364, kind: "quest", books: ["The Wizard"], note: "Beel’s embassy negotiates at Utgard, endures Schildstarr’s siege, and retreats south.", actors: ["able", "beel", "toug", "gylf"] },
    { id: "sp-4", label: "Niflheim descent", track: "aelfrice-niflheim", t0: 396, t1: 405, kind: "dilation", books: ["The Wizard"], note: "Half a day descending to the Most Low God spans winter to high summer as Kingsdoom falls.", actors: ["able", "escan"] },
  ];

  const links = [
    { from: "wk-garsecg-sea", to: "wk-western-trader", kind: "world-hop", label: "Three years", shortLabel: "Three years", books: ["The Knight"], certainty: "canonical", note: "Three Mythgarthr years pass aboard Western Trader while Able stays in Aelfrice with Garsecg and Kulili.", refs: [4, 5], locator: "The Knight · Chs. 22–28" },
    { from: "wk-muspel-fire", to: "wk-muspel-return", kind: "world-hop", label: "+1 year", shortLabel: "+1 year", books: ["The Knight"], certainty: "canonical", note: "Rescuing Pouk beneath the coastal Mountain of Fire costs another full Mythgarthr year before sailing north to Forcetti.", refs: [5], locator: "The Knight · Chs. 30–31" },
    { from: "wk-griffin-ascent", to: "wk-skai-battles", kind: "world-hop", label: "To Skai", shortLabel: "To Skai", books: ["The Knight", "The Wizard"], certainty: "canonical", note: "Alvit catches the falling knight and lifts him inverted to Castle Skai.", refs: [10, 11], locator: "The Knight · Ch. 69 → The Wizard · Ch. 3" },
    { from: "wk-skai-battles", to: "wk-cloud-utgard", kind: "world-hop", label: "On Cloud", shortLabel: "On Cloud", books: ["The Wizard"], certainty: "canonical", note: "After roughly twenty years in Skai, Able descends on Cloud to Beel’s embassy.", refs: [11], locator: "The Wizard · Ch. 3–5" },
    { from: "wk-skai-battles", to: "wk-mimir-loop", kind: "time-loop", label: "Mimir’s spring", shortLabel: "Mimir’s spring", books: ["The Wizard"], certainty: "canonical", note: "From Skai, older Able looks back in time to watch his boy self drink water at Bluestone Castle.", refs: [0, 11], locator: "The Wizard · Ch. 5 → The Knight · Ch. 2" },
    { from: "wk-toug-report", to: "wk-cloud-utgard", kind: "time-jump", label: "Only days", shortLabel: "Only days", books: ["The Wizard"], certainty: "canonical", note: "Only days pass below for Toug and Beel between Able’s fall and return.", refs: [11], locator: "The Wizard · Ch. 1 → Ch. 3" },
    { from: "wk-sheerwall", to: "wk-pass", kind: "causal", label: "Commission", shortLabel: "Commission", books: ["The Knight", "The Wizard"], certainty: "canonical", note: "Able keeps his pass-holding oath sworn to Duke Marder at Sheerwall.", refs: [6, 12], locator: "The Knight · Ch. 34 → The Wizard · Chs. 9–14" },
    { from: "wk-siege", to: "wk-dream-visit", kind: "world-hop", label: "Lost Love", shortLabel: "Lost Love", books: ["The Wizard"], certainty: "canonical", note: "Thiazi opens the Room of Lost Love onto Goldenlawn, Parka’s cave, and the Isle of Glas.", refs: [14], locator: "The Wizard · Ch. 21 → Ch. 22" },
    { from: "wk-niflheim", to: "wk-kingsdoom", kind: "world-hop", label: "Winter to summer", shortLabel: "6 mos elapsed", books: ["The Wizard"], certainty: "canonical", note: "Half a day through Aelfrice, Muspel, and Niflheim spans winter to high summer as the Black Caan sacks Kingsdoom.", refs: [17, 18], locator: "The Wizard · Ch. 35 → Ch. 36" },
    { from: "wk-cabin-walk", to: "wk-letter", kind: "foreshadow", label: "Letter frame", shortLabel: "Letter frame", books: ["The Knight", "The Wizard"], certainty: "inferred", note: "Art writes years later from slow Aelfrice back to Ben in America; delivery remains unconfirmed inside the text.", refs: [0, 20], locator: "The Knight · Ch. 1 → The Wizard · Ch. 40" },
  ];

  const geography = {
    chart: "timeline",
    archetype: "warp",
    brief: BRIEF,
    cartouche: [290, 36],
    calendar: "Able’s time and the time of his companions",
    note: "Art (Arthur Ormsby) writes both volumes from slow Aelfrice to his brother Ben in America. Axis A groups all off-Mythgarthr clocks (Skai, Kleos, America, Dream, Aelfrice, Muspel, and Niflheim) across five calibrated dilation funnels against Mythgarthr on Axis B: lower worlds fan outward downward across months and years, twenty years in Skai pinch inward to days, and Mimir’s spring loops back to Bluestone.",
    sources,
    warp,
    tracks,
    spans,
    events,
    links,
    chronology: {
      basis: "Axis A tracks off-Mythgarthr clocks against Mythgarthr on Axis B using the ratios stated in The Knight (Chs. 26, 28, 31) and The Wizard (Chs. 3, 5, 35–36, 40).",
      uncertainty: "Three Mythgarthr years pass in Aelfrice, another year in Muspel, roughly twenty years in Skai pass as days below, and half a day to Niflheim spans winter to high summer. Delivery of Art’s letter to Ben remains unconfirmed.",
      refs: [4, 5, 11, 17, 18, 20],
      travel: "Follow both Book 1 returns (Western Trader and Mountain of Fire), Alvit’s lift to Skai, Mimir’s spring back to Bluestone, Toug’s death report, and Able and Escan’s descent to Niflheim.",
    },
    dynamic: {
      ...oldGeo.dynamic,
      timeUnit: "Other Worlds (Axis A) vs. Mythgarthr (Axis B)",
      presets: [
        { id: "wk-seven-world-dilation", label: "Seven-world dilation crossings", note: "Compares Aelfrice (3 yrs), Muspel (+1 yr), Skai (~20 yrs = days), Niflheim (½ day = 6 mos), and the Aelfrice letter across the central membrane.", projection: "dual", domain: [102, 498], fitAxes: true },
        { id: "wk-the-knight", label: "Book 1 · The Knight (37 beats)", note: "Full-width refit of Book 1 across America, Aelfrice, Muspel, and Mythgarthr through Disiri’s gift, both returns, and Grengarm.", projection: "dual", books: ["The Knight"], fitAxes: true },
        { id: "wk-the-wizard", label: "Book 2 · The Wizard (38 beats)", note: "Full-width refit of Book 2 from Toug’s report, twenty years in Skai, and Mimir’s spring through Utgard, Niflheim, and Greenflood.", projection: "dual", books: ["The Wizard"], fitAxes: true },
        { id: "wk-higher-worlds", label: "Other Worlds & Subjective Clock", note: "Projects Able’s time across Skai, Kleos, America, Dream, Aelfrice, Muspel, and Niflheim on Axis A.", projection: "clock-a", trackIds: ["higher-worlds", "earth-dream", "aelfrice-niflheim"], fitAxes: true },
        { id: "wk-epistolary-reading", label: "Letter to Ben (Reading Order)", note: "Restores the epistolary frame and Toug’s Ch. 1 death report before Able’s return on Cloud.", projection: "reading", fitAxes: false },
      ],
    },
  };

  const places = {
    settlements: {},
    titles: {},
    regions: {
      "Skai & Kleos": [20, 96, 1360, 120],
      "America & Dream": [20, 216, 1360, 114],
      "Lower Worlds (Aelfrice, Muspel & Niflheim)": [20, 330, 1360, 118],
      "Mythgarthr": [20, 600, 1360, 320],
    },
  };

  const mapTlStop = (s) => {
    if (s === "Garsecg’s Ring & Oath") return "Garsecg’s Kulili Oath";
    if (s === "Offshore Mountain of Fire") return "Mountain of Fire Landing";
    if (s === "Descent to Muspel") return "Rescue of Pouk in Muspel";
    if (s === "The Room of Lost Loves") return "The Room of Lost Love";
    if (s === "Descent into Aelfrice" || s === "Escan Goes Below") return "Descent to Niflheim";
    if (s === "Burning Mountain") return "Mountain of Fire Rally";
    if (s === "Setr’s Final Pact") return "Smiler’s Dragon Soldiers";
    return s;
  };

  const scrubTlText = (s) =>
    curly(s)
      .replace(/Minnesota cabin/gi, "American cabin")
      .replace(/offshore Mountain of Fire/gi, "coastal Mountain of Fire")
      .replace(/Able guides Lord Escan from Thortower into Aelfrice \(not Niflheim\) while Osterlings overrun Kingsdoom\./g,
        "Able guides Lord Escan down Thortower’s stairs through Aelfrice and Muspel to Niflheim’s ice throne while the Black Caan sacks Kingsdoom.")
      .replace(/Able and Pouk descend the Mountain of Fire into Muspel, face Setr, and lose another year above\./g,
        "Able and Lord Thunrolf descend the Mountain of Fire into Muspel to rescue chained Pouk from Setr, losing another full year above.")
      .replace(/Pouk follows Able down Baron Thunrolf’s Mountain of Fire and loses another year above\./g,
        "Held chained by Setr beneath the Mountain of Fire, Pouk is rescued by Able and Lord Thunrolf as a year passes above.")
      .replace(/The Wizard · Chapter 37, Setr’s Dragon Soldiers/g, "The Wizard · Ch. 38, Dragon Soldiers")
      .replace(/The Room of Lost Loves/g, "The Room of Lost Love");

  const syncArcRoute = (rt, bookTitle, prefix) => {
    const existingByPlace = new Map(
      (rt.visits || [])
        .filter((v) => !String(v.id || "").startsWith(prefix + "/wk-"))
        .map((v) => [mapTlStop(v.place), v]),
    );
    const bookEvs = events
      .filter((e) => (e.books || []).includes(bookTitle))
      .slice()
      .sort((a, b) => (a.order ?? a.t) - (b.order ?? b.t) || a.t - b.t);
    rt.stops = bookEvs.map((e) => e.name);
    rt.visits = bookEvs.map((e) => {
      const prev = existingByPlace.get(e.name);
      if (prev) {
        return {
          ...prev,
          place: e.name,
          label: scrubTlText(prev.label || e.date || e.name),
          note: scrubTlText(prev.note || e.note),
          locator: prev.locator || e.locator,
        };
      }
      return {
        id: `${prefix}/${e.id}`,
        place: e.name,
        label: e.date || e.name,
        locator: e.locator,
        note: e.note,
        refs: [0],
      };
    });
  };

  const v1 = readJSON(path.join(dir, "vol-01-the-knight.json"));
  v1.limits =
    "Lower-world stays stretch Mythgarthr’s calendar: Aelfrice with Garsecg and Kulili costs three years (Ch. 28) and rescuing Pouk in Muspel costs another year (Ch. 31).";
  for (const rt of v1.routes) {
    rt.stops = rt.stops.map(mapTlStop);
    if (rt.note) rt.note = scrubTlText(rt.note);
    for (const v of rt.visits || []) {
      v.place = mapTlStop(v.place);
      if (v.label) v.label = scrubTlText(v.label);
      if (v.note) v.note = scrubTlText(v.note);
    }
  }
  syncArcRoute(v1.routes[0], "The Knight", "arc1");
  assignTrackBSources(v1, 1);

  const v2 = readJSON(path.join(dir, "vol-02-the-wizard.json"));
  v2.limits =
    "Twenty years in Skai compress to days in Mythgarthr (Ch. 3), Mimir’s spring loops back to Bluestone (Ch. 5), and half a day descending through Aelfrice and Muspel to Niflheim spans winter to high summer (Chs. 35–36).";
  for (const rt of v2.routes) {
    rt.stops = rt.stops.map(mapTlStop);
    if (rt.note) rt.note = scrubTlText(rt.note);
    for (const v of rt.visits || []) {
      v.place = mapTlStop(v.place);
      if (v.place === "Descent to Niflheim") {
        v.label = "Descent through Muspel to Niflheim";
      }
      if (v.label) v.label = scrubTlText(v.label);
      if (v.note) v.note = scrubTlText(v.note);
    }
    if (rt.name === "Sir Able of the High Heart" && !rt.stops.includes("Mimir’s Spring Loop")) {
      const si = rt.stops.indexOf("Service in Skai");
      if (si >= 0) {
        rt.stops.splice(si + 1, 0, "Mimir’s Spring Loop");
        const svi = (rt.visits || []).findIndex((v) => v.place === "Service in Skai");
        if (svi >= 0) {
          rt.visits.splice(svi + 1, 0, {
            id: "able2/mimir",
            place: "Mimir’s Spring Loop",
            label: "Gazing back to Bluestone",
            locator: "The Wizard · Ch. 5",
            note: "After drinking from Mimir’s spring in Skai, older Able looks back in time to watch his younger boy self drink water at Bluestone Castle.",
            refs: [0],
          });
        }
      }
    }
  }
  syncArcRoute(v2.routes[0], "The Wizard", "arc2");
  assignTrackBSources(v2, 2);

  const map = {
    version: 1,
    id: "wizard-knight-timeline",
    name: "The Wizard Knight · Timeline",
    title: TITLE,
    author: AUTHOR,
    category: CATEGORY,
    layout: "dense",
    preview: [16, 16, 1368, 928],
    geography: "geography.json",
    places: "places.json",
    books: ["vol-01-the-knight.json", "vol-02-the-wizard.json"],
  };

  writeJSON(path.join(dir, "map.json"), map);
  writeJSON(path.join(dir, "geography.json"), geography);
  writeJSON(path.join(dir, "places.json"), places);
  writeJSON(path.join(dir, "vol-01-the-knight.json"), v1);
  writeJSON(path.join(dir, "vol-02-the-wizard.json"), v2);

  return weigh(path.join(dir, "map.json"));
}

// ============================================================================
// SHEET 5: wizard-knight-oaths (NEW diagram:board Analytical Sheet)
// Oaths, Fealty & the Provenance of Eterne:
//   - Fixes all 3 mis-wired Cold lower-band arrows with explicit Tests & Cracks of Valfather’s Restraint
//     (Redhall storm cracks oath; Thortower welded chains & Lothur’s 3 wishes kept/resisted -> Valfather’s oath!)
//   - > 60 marks (clears spec >= 50 & dirBytes >= 24 KiB), 7-world tier badges, sword/chain ornaments,
//     11 Track B Tor Books (2004) chapter citations, and 4 rich book routes with full visits!
// ============================================================================
function buildOaths() {
  const dir = path.join(DATA, "wizard-knight-oaths");

  const sources = [
    C.K1,  // 0: Parka bowstring
    C.K2,  // 1: Disiri accolade, Weland & Eterne
    C.K5,  // 2: Garsecg Kulili oath
    C.K6,  // 3: Pouk spared to keep Kulili oath
    C.K7,  // 4: Marder provisional fealty
    C.K8,  // 5: Zio tongs, War Way pass oath
    C.K9,  // 6: Garvaon archery boon
    C.K11, // 7: Skoll, Grengarm, drawing Eterne
    C.W1,  // 8: Seven-world hierarchy, Valfather restraint, Svon knighted
    C.W2,  // 9: Leort returns Eterne, Toug/Ulfa/Baki cross-world oath, Marder frees pass
    C.W3,  // 10: Thiazi riddles & Lost Love bargain
    C.W5,  // 11: Idnn royal boons, Setr strangled by Vil with Parka’s cord
    C.W7,  // 12: Arnthor seizes Eterne, Uri steals chest blade, Thortower welded chains
    C.W8,  // 13: Redhall storm cracks oath, Idnn makes Payn Baron, Six Fates, Lothur 3 wishes
    C.W9,  // 14: Arnthor exchanges Eterne for Sixth-Fate blade
    C.W10, // 15: River Battle, oath openly broken to heal eight friends, Disiri blood gift
  ];

  // World-tier badge helper: colored diamond perched cleanly above top-right corner of a card
  const tierDot = (x, y, tint, lens) => ({
    mark: "dot",
    at: [x, y - 9],
    r: 4,
    shape: "diamond",
    tint,
    ...(lens ? { lens } : {}),
  });

  const spec = [
    // Header flanking framing blocks (tight height -> zero sparse-card warning!)
    {
      mark: "key",
      at: [44, 42],
      width: 398,
      size: 11,
      title: "Key to blades, vows, and restraint",
      items: [
        { text: "Passage of Eterne (Mother of Swords)", line: "solid", tint: "gold", arrow: true },
        { text: "Sixth-Fate blade and broken restraint", line: "dashed", tint: "red", arrow: true },
        { text: "Binding oaths, fealty, and boons", line: "solid", tint: "blue", arrow: true },
        { text: "Tests of Valfather’s restraint (kept)", line: "dotted", tint: "violet", arrow: true },
      ],
    },
    {
      mark: "card",
      id: "law-of-oaths",
      box: [956, 48, 404, 98],
      tint: "ink",
      shape: "page",
      align: "left",
      size: 11,
      title: "The vertical law of oaths",
      text: "In Wolfe’s seven worlds, each realm swears by the world above it: mortals swear by Skai while Fire Aelf swear by mortals. Higher vows outrank mortal fealty until Able breaks restraint to heal his friends.",
      locator: "The Wizard, Chs. 4, 10 & 40",
      refs: [8, 9, 15],
      lens: ["restraint", "fealty"],
      note: "Mortals invoke the Overcyns of Skai while Fire Aelf Baki swears by Toug, Ulfa, and Able; this seven-world ladder governs every vow Able keeps or breaks.",
    },

    // Compact 7-World Vertical Rank Strip (y=194, clear of cartouche [700, 102] and band-eterne at 214!)
    { mark: "dot", at: [72, 194], r: 4.5, shape: "diamond", tint: "gold", label: "1 · Elysion", side: "right", size: 11 },
    { mark: "dot", at: [252, 194], r: 4.5, shape: "diamond", tint: "violet", label: "2 · Kleos", side: "right", size: 11 },
    { mark: "dot", at: [422, 194], r: 4.5, shape: "diamond", tint: "blue", label: "3 · Skai", side: "right", size: 11 },
    { mark: "dot", at: [586, 194], r: 4.5, shape: "diamond", tint: "ink", label: "4 · Mythgarthr", side: "right", size: 11 },
    { mark: "dot", at: [816, 194], r: 4.5, shape: "diamond", tint: "green", label: "5 · Aelfrice", side: "right", size: 11 },
    { mark: "dot", at: [1006, 194], r: 4.5, shape: "diamond", tint: "orange", label: "6 · Muspel", side: "right", size: 11 },
    { mark: "dot", at: [1192, 194], r: 4.5, shape: "diamond", tint: "red", label: "7 · Niflheim", side: "right", size: 11 },

    // Background register bands (declared BEFORE marks that stand inside them!)
    {
      mark: "band",
      id: "band-eterne",
      box: [38, 214, 1324, 260],
      tint: "gold",
      line: "solid",
      label: "Provenance of Eterne and the exchange",
      size: 13,
      locator: "The Knight, Chs. 9, 68; The Wizard, Chs. 9, 34, 39–40",
      refs: [1, 7, 9, 12, 14, 15],
      lens: ["eterne", "sixth-fate"],
      note: "Two rival blades converge at Greenflood: indestructible Eterne forged from Skai steel, and the Old Caan’s thirsting sword stolen from a seven-chained chest.",
    },
    {
      mark: "band",
      id: "band-oaths",
      box: [38, 488, 1324, 444],
      tint: "blue",
      line: "solid",
      label: "Competing oaths across seven worlds",
      size: 13,
      locator: "The Knight, Chs. 9–58; The Wizard, Chs. 5–40",
      refs: [1, 2, 4, 6, 8, 12, 13, 15],
      lens: ["restraint", "fealty"],
      note: "Aelf covenants, mortal fealty, royal boons, and three severe tests of the Valfather’s restraint converge on Sir Able until love breaks his Skai oath.",
    },

    // --- UPPER REGISTER: Row 1 (Eterne’s 7-station chain, y=256..330) ---
    {
      mark: "card", id: "zio", box: [56, 256, 152, 74], tint: "blue", size: 11,
      title: "Zio of Skai", text: "Casts white-hot steel and tongs to earth.",
      locator: "The Knight, Chs. 9 & 44", refs: [1, 5], lens: ["eterne"],
      note: "The Skai Overcyn of war and craft sends celestial steel and tongs down to Mythgarthr, giving Weland the metal for Eterne.",
    },
    {
      mark: "card", id: "weland", box: [242, 256, 156, 74], tint: "orange", size: 11,
      title: "King Weland", text: "Forges six broken swords and seventh Eterne.",
      locator: "The Knight, Chs. 9 & 37", refs: [1, 4], lens: ["eterne"],
      note: "Mortal smith who became King of the Fire Aelf; after six swords break, he hammers Eterne, haunted by unworthy bearers.",
    },
    {
      mark: "card", id: "skoll", box: [432, 256, 156, 74], tint: "ink", size: 11,
      title: "Sir Skoll and wyrm", text: "Grengarm kills Skoll; hoards Eterne in well.",
      locator: "The Knight, Ch. 68", refs: [7], lens: ["eterne"],
      note: "Sir Skoll carries Eterne until Grengarm slays him and sinks the blade and gold mail into the Aelfrice well beneath the Grotto of the Griffin.",
    },
    {
      mark: "card", id: "able-eterne", box: [622, 256, 160, 74], tint: "gold", size: 11,
      title: "Sir Able draws her", text: "Slays Grengarm; bears her 20 yrs in Skai.",
      locator: "The Knight, Chs. 68–69; The Wizard, Ch. 5", refs: [7, 8], lens: ["eterne"],
      note: "Able recovers Eterne from the well, summons her phantom knights against Grengarm, carries her in Skai, and knights Svon with her.",
    },
    {
      mark: "card", id: "leort", box: [816, 256, 152, 74], tint: "green", size: 11,
      title: "Sir Leort", text: "Draws Eterne at pass; kneels, returns her.",
      locator: "The Wizard, Ch. 9", refs: [9], lens: ["eterne"],
      note: "When Able tries to yield the pass fight, the Knight of the Leopards draws Eterne before the phantoms, recognizes Able’s right, and returns her.",
    },
    {
      mark: "card", id: "arnthor-hold", box: [1002, 256, 154, 74], tint: "red", size: 11,
      title: "King Arnthor", text: "Seizes Eterne in tower; cannot draw her.",
      locator: "The Wizard, Chs. 33 & 39", refs: [12, 14], lens: ["eterne", "sixth-fate"],
      note: "Imprisoning Able, Arnthor takes Eterne, loses and recovers her in the Forest Fight, yet her scabbard refuses to let him draw the blade.",
    },
    {
      mark: "card", id: "river-exchange", box: [1190, 256, 154, 74], tint: "gold", size: 11,
      title: "River Battle", text: "Arnthor restores Eterne; Able wins the field.",
      locator: "The Wizard, Chs. 39–40", refs: [14, 15], lens: ["eterne", "sixth-fate"],
      note: "On the eve of Greenflood, dying Arnthor returns Eterne to her rightful knight so Able can lead Celidon’s coalition to victory.",
    },

    // World-tier diamond pips perched cleanly above upper register cards
    tierDot(196, 256, "blue", ["eterne"]),
    tierDot(386, 256, "orange", ["eterne"]),
    tierDot(576, 256, "ink", ["eterne"]),
    tierDot(770, 256, "gold", ["eterne"]),
    tierDot(956, 256, "ink", ["eterne"]),
    tierDot(1144, 256, "ink", ["eterne", "sixth-fate"]),
    tierDot(1332, 256, "gold", ["eterne", "sixth-fate"]),

    // --- UPPER REGISTER: Row 2 (Six Fates + Rival Foil Blade + Sword Motif, y=384..458) ---
    {
      mark: "card", id: "six-fates", box: [56, 384, 214, 74], tint: "ink", shape: "round", size: 11,
      title: "The Six Fates", text: "Old Caan’s six sons: five fall; the sixth awaits the blade.",
      locator: "The Wizard, Ch. 37", refs: [13], lens: ["sixth-fate"],
      note: "Duke Marder recounts how five Tijanamirs met foretold deaths while the Black Caan, Sixth Tijanamir, fears only the chained sword.",
    },
    {
      mark: "card", id: "old-caan-chest", box: [314, 384, 242, 74], tint: "rose", size: 11,
      title: "Seven-chained chest", text: "Old Caan locks the blade fated to kill the Sixth.",
      locator: "The Wizard, Chs. 34 & 37", refs: [12, 13], lens: ["sixth-fate"],
      note: "Prophesied to end the Sixth Tijanamir, the thirsting sword is sealed by the Old Caan inside an iron chest bound with seven chains.",
    },
    {
      mark: "card", id: "uri-theft", box: [600, 384, 260, 74], tint: "orange", size: 11,
      title: "Uri’s stolen blade", text: "Fire Aelf steals the thirsting sword as a trap.",
      locator: "The Wizard, Chs. 34 & 39", refs: [12, 14], lens: ["sixth-fate"],
      note: "Fire Aelf Uri breaks the seven-chained chest and passes the blood-hungry blade to Able in Thortower’s dungeon.",
    },
    {
      mark: "card", id: "arnthor-sixth", box: [904, 384, 252, 74], tint: "red", size: 11,
      title: "Exchange and sixth fate", text: "Arnthor takes thirsting blade; kills Black Caan.",
      locator: "The Wizard, Chs. 39–40", refs: [14, 15], lens: ["sixth-fate"],
      note: "Trading Eterne back to Able, Arnthor accepts the Old Caan’s sword and slays the Black Caan at Greenflood before dying of his wound.",
    },
    // Engraved sword ornament beside Exchange (y=414..422, right corner of upper band!)
    { mark: "rule", points: [[1196, 412], [1338, 412]], tint: "gold", weight: 2.2, lens: ["eterne"] },
    { mark: "rule", points: [[1216, 400], [1216, 424]], tint: "gold", weight: 2.2, lens: ["eterne"] },
    { mark: "rule", points: [[1328, 408], [1342, 412], [1328, 416]], tint: "gold", weight: 1.6, lens: ["eterne"] },
    {
      mark: "text",
      at: [1268, 444],
      style: "caption",
      anchor: "middle",
      width: 150,
      text: "Eterne · Mother of Swords",
      lens: ["eterne"],
    },

    // Upper Register Links (strictly orthogonal, 0 crossings!)
    { mark: "link", from: "zio", to: "weland", tint: "gold", arrow: "end", weight: 2, lens: ["eterne"] },
    { mark: "link", from: "weland", to: "skoll", tint: "gold", arrow: "end", weight: 2, lens: ["eterne"] },
    { mark: "link", from: "skoll", to: "able-eterne", tint: "gold", arrow: "end", weight: 2, lens: ["eterne"] },
    { mark: "link", from: "able-eterne", to: "leort", tint: "gold", arrow: "end", weight: 2, lens: ["eterne"] },
    { mark: "link", from: "leort", to: "arnthor-hold", tint: "gold", arrow: "end", weight: 2, lens: ["eterne"] },
    { mark: "link", from: "arnthor-hold", to: "river-exchange", tint: "gold", arrow: "end", weight: 2, lens: ["eterne", "sixth-fate"] },
    { mark: "link", from: "six-fates", to: "old-caan-chest", tint: "ink", line: "dotted", arrow: "end", weight: 1.5, lens: ["sixth-fate"] },
    { mark: "link", from: "old-caan-chest", to: "uri-theft", tint: "red", line: "dashed", arrow: "end", weight: 1.8, lens: ["sixth-fate"] },
    { mark: "link", from: "uri-theft", to: "arnthor-sixth", tint: "red", line: "dashed", arrow: "end", weight: 1.8, lens: ["sixth-fate"] },
    {
      mark: "link",
      id: "sword-swap",
      name: "The exchange of swords",
      from: "arnthor-hold",
      to: "arnthor-sixth",
      tint: "red",
      line: "dashed",
      arrow: "end",
      weight: 1.8,
      label: "sword swap",
      side: "right",
      locator: "The Wizard, Ch. 39",
      refs: [14],
      lens: ["eterne", "sixth-fate"],
      note: "Each king receives the sword forged for his fate: Able regains Eterne while Arnthor takes the cursed blade made for the Black Caan.",
    },

    // --- LOWER REGISTER: Left Column (World-Tier Covenants, x=56..334) ---
    {
      mark: "card", id: "oath-disiri", box: [56, 526, 278, 72], tint: "green", size: 11,
      title: "Disiri’s accolade and vow", text: "Swears obedience to Disiri; refuses lesser steel.",
      locator: "The Knight, Chs. 9 & 15", refs: [1], lens: ["fealty", "eterne"],
      note: "Knighted in Aelfrice by Queen Disiri, Able pledges obedience and refuses every lesser sword until he wins Eterne.",
    },
    {
      mark: "card", id: "oath-kulili", box: [56, 616, 278, 72], tint: "teal", size: 11,
      title: "Garsecg’s Kulili oath", text: "Swears to fight Kulili; honors word unarmed.",
      locator: "The Knight, Chs. 23, 27 & 30", refs: [2, 3], lens: ["fealty"],
      note: "Bound to Setr in Sea Aelf guise, Able faces Kulili unarmed and honors his vow without murdering the Aelf mother; Setr spares Pouk to keep it alive.",
    },
    {
      mark: "card", id: "oath-parka", box: [56, 706, 278, 72], tint: "violet", size: 11,
      title: "Parka’s cord and Thiazi’s boons", text: "Kleos bowstring slays Setr; riddles heal Lynnet.",
      locator: "The Knight, Ch. 1; The Wizard, Chs. 21–26", refs: [0, 10, 11], lens: ["fealty"],
      note: "Parka’s Kleos cord enables blind Vil to strangle Setr in Aelfrice, while Thiazi’s three-question boon heals Lynnet and opens Lost Love.",
    },
    {
      mark: "card", id: "oath-baki", box: [56, 818, 278, 72], tint: "orange", size: 11,
      title: "Toug, Ulfa, and Baki’s vow", text: "Humans swear by Skai; Fire Aelf swears by mortals.",
      locator: "The Wizard, Ch. 10", refs: [9], lens: ["fealty", "restraint"],
      note: "Toug and Ulfa invoke the Overcyns of Skai while Fire Aelf Baki swears by mortals, renouncing Setr and proving the vertical oath law.",
    },

    // --- LOWER REGISTER: Center Spine (Able -> Valfather’s Restraint -> 3 Restraint Tests -> Campfire Breach) ---
    {
      mark: "card", id: "able-hub", box: [506, 526, 388, 72], tint: "gold", shape: "round", size: 11.5,
      title: "Sir Able of the High Heart", text: "Boy, giant knight, Utgard king, and Overcyn bound across seven worlds.",
      locator: "The Knight, Ch. 9; The Wizard, Chs. 5 & 40", refs: [1, 8, 15], lens: ["restraint", "fealty"],
      note: "Every crisis turns on honoring overlapping vows across seven worlds without abandoning mortal love.",
    },
    {
      mark: "card", id: "oath-valfather", box: [474, 622, 452, 74], tint: "blue", line: "double", size: 11.5,
      title: "Valfather’s oath of restraint", text: "Swears never to spend Overcyn power in Mythgarthr; tested in chains, winter storm, and Lothur’s wishes.",
      locator: "The Wizard, Chs. 5, 35–37", refs: [8, 12, 13], lens: ["restraint"],
      note: "Returning from twenty years in Skai, Able binds himself never to use Overcyn power below—the tragic hinge of The Wizard.",
    },
    // Explicit Tests & Cracks of Valfather’s Restraint (38px gaps above & below for clean labels!)
    {
      mark: "card", id: "oath-thortower", box: [454, 734, 154, 70], tint: "ink", size: 11,
      title: "Thortower chains", text: "Endures welded iron; keeps oath.",
      locator: "The Wizard, Ch. 35", refs: [12], lens: ["restraint"],
      note: "Strong enough to snap welded dungeon gyves, Able starves in silence rather than break his word until Arnthor releases him.",
    },
    {
      mark: "card", id: "test-redhall", box: [622, 734, 156, 70], tint: "rose", size: 11,
      title: "Redhall storm", text: "Summer cold cracks oath; loses Cloud.",
      locator: "The Wizard, Ch. 36", refs: [13], lens: ["restraint"],
      note: "At besieged Redhall, Able cracks his Skai oath slightly to summon cold for Idnn’s Skjaldmeyjar; as mild justice, Cloud leaves him.",
    },
    {
      mark: "card", id: "test-lothur", box: [792, 734, 154, 70], tint: "violet", size: 11,
      title: "Lothur’s 3 wishes", text: "Refuses food, troops, and Cloud.",
      locator: "The Wizard, Ch. 37", refs: [13], lens: ["restraint"],
      note: "Before Greenflood, trickster Lothur offers provisions, five hundred men, and Cloud to tempt Able into an open breach; Able refuses.",
    },
    {
      mark: "card", id: "campfire-break", box: [474, 842, 452, 74], tint: "red", size: 11.5,
      title: "Oath broken for love and blood", text: "Heals eight friends after River Battle; Valfather descends; Able’s blood makes Disiri mortal.",
      locator: "The Wizard, Ch. 40", refs: [15], lens: ["restraint"],
      note: "Able openly spends Overcyn power to heal Berthold, Gerda, Lynnet, Gylf, Uns, Wistan, Vil, and Pouk, answering to the Valfather by the campfire.",
    },

    // --- LOWER REGISTER: Right Column (Mortal Fealty & Royal Boons, x=1066..1344) ---
    {
      mark: "card", id: "oath-marder", box: [1066, 526, 278, 72], tint: "ink", size: 11,
      title: "Marder’s fealty and pass", text: "Swears to hold the pass; fights Leort, Woddet, Marder.",
      locator: "The Knight, Chs. 34, 43; The Wizard, Chs. 9–14", refs: [4, 5, 9], lens: ["fealty"],
      note: "Provisional fealty unto death binds Able to hold the northern pass until Duke Marder finally frees him as the Black Knight.",
    },
    {
      mark: "card", id: "oath-garvaon", box: [1066, 616, 278, 72], tint: "rose", size: 11,
      title: "Garvaon’s archery boon", text: "Bars Able from wooing Idnn until she refuses him.",
      locator: "The Knight, Chs. 51–58; The Wizard, Ch. 26", refs: [6, 11], lens: ["fealty"],
      note: "Garvaon’s archery boon bars Able’s courtship, leaving Idnn free to wed King Gilling and Sir Svon; Garvaon falls fighting Setr.",
    },
    {
      mark: "card", id: "oath-idnn", box: [1066, 706, 278, 72], tint: "gold", size: 11,
      title: "Queen Idnn’s royal boons", text: "Frees party; returns Berthold; makes Payn Baron.",
      locator: "The Wizard, Chs. 23–27 & 36", refs: [11, 13], lens: ["fealty"],
      note: "Idnn wields royal boons as statecraft—securing departure from Schildstarr, returning Berthold and Gerda, and ennobling Lord Escan’s son Payn.",
    },
    {
      mark: "card", id: "oath-svon-toug", box: [1066, 818, 278, 72], tint: "blue", size: 11,
      title: "Knighting of Svon and Toug", text: "Able dubs Svon with Eterne; Toug serves as squire.",
      locator: "The Wizard, Chs. 5 & 36", refs: [8, 13], lens: ["fealty", "eterne"],
      note: "Able knights Svon with Eterne before phantom witnesses; Prince Svon marries Queen Idnn and later knights young Sir Toug.",
    },

    // World-tier diamond pips perched cleanly above lower register cards
    tierDot(322, 526, "green", ["fealty", "eterne"]),
    tierDot(322, 616, "teal", ["fealty"]),
    tierDot(322, 706, "violet", ["fealty"]),
    tierDot(322, 818, "orange", ["fealty", "restraint"]),
    tierDot(1332, 526, "ink", ["fealty"]),
    tierDot(1332, 616, "ink", ["fealty"]),
    tierDot(1332, 706, "ink", ["fealty"]),
    tierDot(1332, 818, "ink", ["fealty", "eterne"]),

    // Lower Register Links (ALL strictly orthogonal/elbow in open gutters x=334..454 and x=946..1066; 0 crossings!)
    { mark: "link", from: "oath-disiri", to: "able-hub", tint: "green", arrow: "end", label: "obedience", side: "above", weight: 1.6, lens: ["fealty"] },
    { mark: "link", from: "oath-kulili", to: "able-hub", via: [[422, 652], [422, 578]], bend: "elbow", tint: "teal", arrow: "end", label: "mercy", side: "above", labelAt: 0.72, weight: 1.6, lens: ["fealty"] },
    { mark: "link", from: "oath-parka", to: "able-hub", via: [[376, 742], [376, 590]], bend: "elbow", tint: "violet", arrow: "end", label: "boons", side: "left", labelAt: 0.56, weight: 1.6, lens: ["fealty"] },
    { mark: "link", from: "oath-baki", to: "oath-valfather", via: [[438, 854], [438, 672]], bend: "elbow", tint: "orange", arrow: "end", label: "hierarchy", side: "above", labelAt: 0.24, weight: 1.6, lens: ["fealty", "restraint"] },

    { mark: "link", from: "oath-marder", to: "able-hub", tint: "ink", arrow: "end", label: "fealty", side: "above", weight: 1.6, lens: ["fealty"] },
    { mark: "link", from: "oath-garvaon", to: "able-hub", via: [[978, 652], [978, 578]], bend: "elbow", tint: "rose", arrow: "end", label: "bar", side: "above", labelAt: 0.72, weight: 1.6, lens: ["fealty"] },
    { mark: "link", from: "oath-idnn", to: "able-hub", via: [[1024, 742], [1024, 590]], bend: "elbow", tint: "gold", arrow: "end", label: "boons", side: "right", labelAt: 0.56, weight: 1.6, lens: ["fealty"] },
    { mark: "link", from: "oath-svon-toug", to: "oath-idnn", tint: "blue", arrow: "end", weight: 1.6, lens: ["fealty"] },

    // Center Spine & Restraint Tests (honest causality: Thortower & Lothur reinforce Valfather; Redhall cracks toward Campfire!)
    { mark: "link", from: "able-hub", to: "oath-valfather", tint: "blue", arrow: "end", weight: 2.2, lens: ["restraint"] },
    { mark: "link", from: "oath-thortower", to: "oath-valfather", tint: "violet", line: "dotted", arrow: "end", label: "kept", side: "left", weight: 1.7, lens: ["restraint"] },
    { mark: "link", from: "test-lothur", to: "oath-valfather", tint: "violet", line: "dotted", arrow: "end", label: "resisted", side: "right", weight: 1.7, lens: ["restraint"] },
    { mark: "link", from: "oath-valfather", to: "test-redhall", tint: "red", line: "dashed", arrow: "end", weight: 2.0, lens: ["restraint"] },
    { mark: "link", from: "test-redhall", to: "campfire-break", tint: "red", line: "dashed", arrow: "end", weight: 2.2, lens: ["restraint"] },
  ];

  const geography = {
    chart: "diagram",
    archetype: "board",
    brief: BRIEF,
    subtitle: "Binding vows and the Mother of Swords",
    cartouche: [700, 102],
    sources,
    note: "Traces the twin engines of The Wizard Knight: the hand-to-hand provenance of Eterne against the Old Caan’s Sixth-Fate sword (upper register), and the competing seven-world oaths, boons, and restraint tests converging on Sir Able until love breaks his Skai vow (lower register).",
    spec,
    dynamic: {
      defaultMode: "all",
      modes: [{ id: "all", label: "Full board" }],
      lenses: [
        { id: "all", label: "All swords & oaths" },
        { id: "eterne", label: "Provenance of Eterne", note: "Zio’s celestial steel and King Weland’s seventh sword passing through Skoll, Able, Leort, Arnthor, and Greenflood." },
        { id: "sixth-fate", label: "Sixth-Fate blade & swap", note: "The Old Caan’s seven-chained chest, Uri’s dungeon theft, and Arnthor exchanging Eterne for the thirsting blade." },
        { id: "restraint", label: "Valfather’s restraint & breach", note: "Able’s Skai vow tested by Thortower’s chains, Lothur’s three wishes, Redhall’s crack, and the campfire healing." },
        { id: "fealty", label: "Aelf vows, fealty & boons", note: "Seven-world covenants (Disiri, Kulili, Parka, Baki) alongside mortal fealty and royal boons (Marder, Garvaon, Idnn, Svon)." },
      ],
      presets: [
        { id: "all-oaths", label: "Sir Able & seven-world vows", lens: "all", focusId: "able-hub",
          note: "Opens on Sir Able of the High Heart at the center of Eterne’s provenance above and seven-world vows below." },
        { id: "eterne-provenance", label: "Provenance of Eterne", lens: "eterne",
          note: "Follows the Mother of Swords from Zio of Skai and King Weland through Skoll, Able, Sir Leort, Arnthor, and the River Battle." },
        { id: "sixth-fate-swap", label: "Sixth-Fate blade & sword swap", lens: "sixth-fate",
          note: "Isolates the Old Caan’s seven-chained chest, Fire Aelf Uri’s theft, and Arnthor trading Eterne to slay the Black Caan." },
        { id: "valfather-restraint", label: "Tests & breach of restraint", lens: "restraint",
          note: "Traces Valfather’s Skai restraint across welded dungeon chains, Lothur’s three wishes, Redhall’s summer cold, and the campfire breach." },
        { id: "fealty-and-boons", label: "Aelf vows, fealty & royal boons", lens: "fealty",
          note: "Contrasts Aelfrice and Kleos covenants (Disiri, Kulili, Parka, Baki) with Celidon fealty and royal boons (Marder, Garvaon, Idnn, Svon)." },
      ],
      clickAction: "trace",
    },
  };

  const book1 = {
    title: "The Knight",
    sources: [C.K1, C.K2, C.K5, C.K6, C.K7, C.K9, C.K11],
    routes: [
      {
        name: "Forging & Quest for Eterne",
        stops: ["Zio of Skai", "King Weland", "Sir Skoll and wyrm", "Disiri’s accolade and vow", "Sir Able draws her"],
        refs: [1, 6],
        note: "From celestial steel cast out of Skai and hammered by Weland to Disiri’s vow and Able drawing Eterne from Grengarm’s well.",
        visits: [
          { id: "o1-et/zio", place: "Zio of Skai", label: "Steel from Skai", locator: "The Knight, Chs. 9 & 44", note: "Zio casts white-hot steel and the first tongs down to Mythgarthr.", refs: [1] },
          { id: "o1-et/weland", place: "King Weland", label: "Seventh blade forged", locator: "The Knight, Ch. 9", note: "Six blades shatter before Weland completes indestructible Eterne.", refs: [1] },
          { id: "o1-et/skoll", place: "Sir Skoll and wyrm", label: "Lost beneath the well", locator: "The Knight, Ch. 68", note: "Grengarm slays Sir Skoll and hoards Eterne under the Grotto of the Griffin.", refs: [6] },
          { id: "o1-et/disiri", place: "Disiri’s accolade and vow", label: "Refuses lesser steel", locator: "The Knight, Ch. 9", note: "Knighted by Disiri, Able pledges to wield no sword lesser than Eterne.", refs: [1] },
          { id: "o1-et/able", place: "Sir Able draws her", label: "Wins Eterne", locator: "The Knight, Chs. 68–69", note: "Able retrieves Eterne from the Aelfrice well and slays Grengarm in midair.", refs: [6] },
        ],
      },
      {
        name: "Oaths of Aelfrice & Sheerwall",
        stops: ["Parka’s cord and Thiazi’s boons", "Garsecg’s Kulili oath", "Marder’s fealty and pass", "Garvaon’s archery boon", "Sir Able of the High Heart"],
        refs: [0, 2, 3, 4, 5],
        note: "Before ascending to Skai, Able accumulates binding promises to Parka, Garsecg, Duke Marder, and Sir Garvaon.",
        visits: [
          { id: "o1-oa/parka", place: "Parka’s cord and Thiazi’s boons", label: "Parka’s fate-cord", locator: "The Knight, Ch. 1", note: "Parka bites off a bowstring in the sea cave that will later strangle Setr.", refs: [0] },
          { id: "o1-oa/kulili", place: "Garsecg’s Kulili oath", label: "Word given on the stair", locator: "The Knight, Chs. 23 & 30", note: "Able swears to face Kulili; Setr spares Pouk in Muspel to preserve that oath.", refs: [2, 3] },
          { id: "o1-oa/marder", place: "Marder’s fealty and pass", label: "Pass-holding oath", locator: "The Knight, Chs. 34 & 43", note: "Provisional fealty binds Able to hold a northern pass until ice closes Forcetti.", refs: [4] },
          { id: "o1-oa/garvaon", place: "Garvaon’s archery boon", label: "Courtship bar", locator: "The Knight, Ch. 57", note: "Garvaon’s boon bars Able from wooing Idnn until she rejects Garvaon.", refs: [5] },
          { id: "o1-oa/able", place: "Sir Able of the High Heart", label: "Bound knight", locator: "The Knight, Ch. 69", note: "Bearing every pledge intact, Able rides inverted with Alvit to Skai.", refs: [5] },
        ],
      },
    ],
  };

  const book2 = {
    title: "The Wizard",
    sources: [C.W1, C.W2, C.W7, C.W8, C.W9, C.W10],
    routes: [
      {
        name: "Tests & Breach of Valfather’s Restraint",
        stops: [
          "Valfather’s oath of restraint",
          "Toug, Ulfa, and Baki’s vow",
          "Thortower chains",
          "Redhall storm",
          "Lothur’s 3 wishes",
          "Oath broken for love and blood",
        ],
        refs: [0, 1, 2, 3, 5],
        note: "Able endures welded chains and rejects Lothur’s wishes, cracks his Skai oath slightly at Redhall, and finally breaks it openly to heal eight friends.",
        visits: [
          { id: "o2-re/valf", place: "Valfather’s oath of restraint", label: "Skai covenant", locator: "The Wizard, Ch. 5", note: "Returning from Skai, Able swears never to spend Overcyn power in Mythgarthr.", refs: [0] },
          { id: "o2-re/baki", place: "Toug, Ulfa, and Baki’s vow", label: "Seven-world ladder", locator: "The Wizard, Ch. 10", note: "Humans swear by Skai while Fire Aelf Baki swears by mortals.", refs: [1] },
          { id: "o2-re/chains", place: "Thortower chains", label: "Starvation test kept", locator: "The Wizard, Ch. 35", note: "Chained on Thortower’s twelfth level, Able refuses to snap iron and keeps his oath.", refs: [2] },
          { id: "o2-re/redhall", place: "Redhall storm", label: "First crack costs Cloud", locator: "The Wizard, Ch. 36", note: "Summoning summer cold for Idnn’s giantesses breaks restraint slightly and costs Cloud.", refs: [3] },
          { id: "o2-re/lothur", place: "Lothur’s 3 wishes", label: "Temptation refused", locator: "The Wizard, Ch. 37", note: "Able refuses Lothur’s offers of food, five hundred men, and Cloud.", refs: [3] },
          { id: "o2-re/break", place: "Oath broken for love and blood", label: "Campfire healing", locator: "The Wizard, Ch. 40", note: "Able openly breaks restraint to heal eight companions and answers to the Valfather.", refs: [5] },
        ],
      },
      {
        name: "The Exchange of Swords & Sixth Fate",
        stops: [
          "Sir Leort",
          "King Arnthor",
          "The Six Fates",
          "Seven-chained chest",
          "Uri’s stolen blade",
          "Exchange and sixth fate",
          "River Battle",
        ],
        refs: [1, 2, 3, 4, 5],
        note: "Leort returns Eterne, Arnthor cannot draw her, and swapping Eterne for Uri’s stolen Sixth-Fate blade seals victory at Greenflood.",
        visits: [
          { id: "o2-ex/leort", place: "Sir Leort", label: "Returns Eterne at pass", locator: "The Wizard, Ch. 9", note: "Sir Leort draws Eterne before the phantoms and kneels to return her to Able.", refs: [1] },
          { id: "o2-ex/arnthor", place: "King Arnthor", label: "Seizes Eterne", locator: "The Wizard, Ch. 33", note: "Arnthor confiscates Eterne upon arresting Able, yet cannot pull her from the scabbard.", refs: [2] },
          { id: "o2-ex/fates", place: "The Six Fates", label: "Prophecy of six sons", locator: "The Wizard, Ch. 37", note: "Five Tijanamirs have fallen; only the sixth fears the chained sword.", refs: [3] },
          { id: "o2-ex/chest", place: "Seven-chained chest", label: "Locked blade", locator: "The Wizard, Ch. 34", note: "Old Caan seals the thirsting blade beneath seven iron chains.", refs: [2] },
          { id: "o2-ex/uri", place: "Uri’s stolen blade", label: "Stolen in Thortower", locator: "The Wizard, Ch. 34", note: "Uri breaks the chest and hands the blood-hungry sword to imprisoned Able.", refs: [2] },
          { id: "o2-ex/swap", place: "Exchange and sixth fate", label: "Kings trade blades", locator: "The Wizard, Ch. 39", note: "Arnthor returns Eterne and takes the Sixth-Fate blade to slay the Black Caan.", refs: [4] },
          { id: "o2-ex/battle", place: "River Battle", label: "Victory on Greenflood", locator: "The Wizard, Ch. 40", note: "Wielding Eterne, Able leads Celidon’s coalition and summoned Aelf to victory.", refs: [5] },
        ],
      },
    ],
  };

  const map = {
    version: 1,
    id: "wizard-knight-oaths",
    name: "Oaths, Fealty & the Provenance of Eterne",
    title: TITLE,
    author: AUTHOR,
    category: CATEGORY,
    layout: "dense",
    preview: [14, 14, 1372, 932],
    geography: "geography.json",
    places: "places.json",
    books: ["book-01.json", "book-02.json"],
  };

  writeJSON(path.join(dir, "map.json"), map);
  writeJSON(path.join(dir, "geography.json"), geography);
  writeJSON(path.join(dir, "places.json"), {});
  writeJSON(path.join(dir, "book-01.json"), book1);
  writeJSON(path.join(dir, "book-02.json"), book2);

  return weigh(path.join(dir, "map.json"));
}

function main() {
  const results = [
    ["wizard-knight-worlds", buildWorlds()],
    ["wizard-knight-mythgarthr", buildMythgarthr()],
    ["wizard-knight-genealogy", buildGenealogy()],
    ["wizard-knight-timeline", buildTimeline()],
    ["wizard-knight-oaths", buildOaths()],
  ];
  for (const [id, r] of results) {
    console.log(`${id}: ${r.bytes} / ${r.limit} bytes (${Math.round((r.bytes / r.limit) * 100)}%)`);
  }
}

if (require.main === module) main();
module.exports = { buildWorlds, buildMythgarthr, buildGenealogy, buildTimeline, buildOaths };
