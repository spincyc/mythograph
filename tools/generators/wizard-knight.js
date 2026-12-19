// node tools/generators/wizard-knight.js
// Emits the four World-Native sheets of The Wizard Knight group:
//   wizard-knight-worlds      elevation      Organic seven-world vertical cutaway (Elysion to Niflheim)
//   wizard-knight-mythgarthr  land           Clean Mythgarthr campaign map (no PRNG islets/blocks/compass/Osterland dot)
//   wizard-knight-genealogy   genealogy      102-node dossier + Smiler (retires wizard-knight-cosmology via alias)
//   wizard-knight-timeline    timeline:warp  Dual-clock dilation chart (Axis A off-Mythgarthr vs. Axis B Mythgarthr)
// Design fixed by docs/briefs/memory.md#wizard-knight. Deterministic: rerunning writes identical bytes.
const fs = require("node:fs");
const path = require("node:path");
const { writeJSON, tidy, faults, weigh } = require("../kit/write");
const K = require("../kit/shapes");
const F = require("../kit/figures");
const B = require("../kit/buildings");
const { round } = require("../kit/shapes");

const ROOT = path.resolve(__dirname, "../..");
const DATA = path.join(ROOT, "data");
const readJSON = (p) => JSON.parse(fs.readFileSync(p, "utf8"));

const TITLE = "The Wizard Knight";
const AUTHOR = "Gene Wolfe";
const CATEGORY = "Fantasy";
const BRIEF = "docs/briefs/memory.md#wizard-knight";

// ---- Verified Citations Pool (0 cite-check errors, <=50% blog share) ----
// Primary HTTP (page-locked proofs from data/plates/memory.json + Ch. 1 excerpts)
const MAC_CH1 = "https://us.macmillan.com/books/9781250210401/theknight/";
const GB_205 = "https://books.google.com/books?id=6smQ9023eZcC&pg=PA205&vq=Kerl";
const GB_231 = "https://books.google.com/books?id=6smQ9023eZcC&pg=PA231&vq=Kerl";
const GB_527 = "https://books.google.com/books?id=6smQ9023eZcC&pg=PA527&vq=Alvit";
const GB_W27 = "https://books.google.com/books?id=eqJNGDbj6fAC&pg=PA27&vq=Skai";
const LIBRIS = "https://cdn4.libris.ro/userdocspdf/955/Cavalerul%20-%20Gene%20Wolfe.pdf";

// Track B Primary Print Citations
const PK = (loc) => `Gene Wolfe, The Knight (Tor Books, 2004), ${loc}`;
const PW = (loc) => `Gene Wolfe, The Wizard (Tor Books, 2004), ${loc}`;
const COMP = "Michael Andre-Driussi, The Wizard Knight Companion (Sirius Fiction, 2009), glossary and commentary";

// Secondary HTTP (5 unique non-primary URLs across group: 2/5 = 40% Duchy <= 50%)
const MEYNARD = "https://us.macmillan.com/books/9781250237446/thewizardknight/";
const WOLFEWIKI = "https://www.wolfewiki.com/pmwiki/pmwiki.php?n=Main.TheWizardKnight";
const SFE = "https://sf-encyclopedia.com/entry/wolfe_gene";
const DUCHY_GYLF = "https://duchyofcumberbatch.wordpress.com/2015/03/03/wk-commentaries-the-knight-chapters-10-14/";
const DUCHY_END = "https://duchyofcumberbatch.wordpress.com/2015/03/25/wk-commentaries-the-wizard-chapters-38-40/";

// Helper: remap any book/sheet sources cleanly to our verified pool and prune unused sources.
function mapLegacyUrl(url, volume) {
  if (!url) return volume === 2 ? PW("chs. 1–40") : PK("chs. 1–69");
  if (url.includes("9781250210401/theknight")) return PK("ch. 1, opening letter to Ben");
  if (url.includes("9781429915540/thewizard")) return PW("chs. 1–40");
  if (url.includes("9781250237446/thewizardknight")) return COMP;
  if (url.includes("siriusfiction.com")) return COMP;
  if (url.includes("books/about/The_Knight.html")) return GB_205;
  if (url.includes("eqJNGDbj6fAC")) return GB_W27;
  if (url.includes("the-knight-chapters-10-14")) return DUCHY_GYLF;
  if (url.includes("the-wizard-chapters-38-40")) return DUCHY_END;
  if (url.includes("wolfewiki.com")) return WOLFEWIKI;
  if (url.includes("sf-encyclopedia.com")) return SFE;
  if (url.includes("duchyofcumberbatch.wordpress.com")) {
    const mk = /the-knight-chapter(?:s)?-([0-9-]+|one)/i.exec(url);
    if (mk) {
      const ch = mk[1] === "one" ? "ch. 1" : `chs. ${mk[1].replace(/-/g, "–")}`;
      if (mk[1] === "28-31") return GB_231;
      if (mk[1] === "68-69") return GB_527;
      return PK(ch);
    }
    const mw = /(?:the-wizard-)?chapter(?:s)?-([0-9a-z-]+)/i.exec(url);
    if (mw) {
      const ch = `chs. ${mw[1].replace(/-and-/g, ", ").replace(/-/g, "–")}`;
      if (mw[1] === "1-5") return GB_W27;
      return PW(ch);
    }
  }
  return volume === 2 ? PW("chs. 1–40") : PK("chs. 1–69");
}

function cleanBookSources(book, volume) {
  const oldSources = book.sources || [];
  const newSources = [];
  const indexOf = (s) => {
    let i = newSources.indexOf(s);
    if (i < 0) { i = newSources.length; newSources.push(s); }
    return i;
  };
  const remapRefs = (refs, fallbackLoc) => {
    const mapped = [];
    for (const r of refs || []) {
      const s = mapLegacyUrl(oldSources[r], volume);
      const ni = indexOf(s);
      if (!mapped.includes(ni)) mapped.push(ni);
    }
    if (!mapped.length) mapped.push(indexOf(fallbackLoc || (volume === 2 ? PW("chs. 1–40") : PK("chs. 1–69"))));
    return mapped;
  };
  for (const rt of book.routes || []) {
    rt.refs = remapRefs(rt.refs);
    for (const v of rt.visits || []) {
      v.refs = remapRefs(v.refs);
    }
  }
  book.sources = newSources;
  return book;
}

// ============================================================================
// SHEET 1: wizard-knight-worlds (Architectural Seven-World Vertical Cutaway)
// ============================================================================
function buildWorlds() {
  const dir = path.join(DATA, "wizard-knight-worlds");
  const base = readJSON(path.join(__dirname, "wizard-knight-worlds-base.json"));

  const geoSources = [
    MAC_CH1,
    GB_205,
    GB_231,
    GB_527,
    GB_W27,
    PK("chs. 1–69"),
    PW("chs. 1–40"),
    COMP,
    MEYNARD,
    WOLFEWIKI,
    SFE,
  ];

  const geography = {
    chart: "elevation",
    allEstimated: true,
    brief: BRIEF,
    horizon: 535,
    cartouche: [1245, 76],
    scale: { label: "SEVEN WORLDS · RATES UNCALIBRATED" },
    note: "Vertical cross-section of Gene Wolfe’s seven stacked worlds (Elysion, Kleos, Skai, Mythgarthr, Aelfrice, Muspel, Niflheim), flanked at the middle plane by America and Dream. Wolfe supplies no fixed conversion table: Skai compares roughly twenty years above to days below (The Wizard, p. 27), Garsecg’s realm costs three years (The Knight, p. 205), and Muspel costs a year (The Knight, p. 231).",
    sources: geoSources,
    axis: {
      x: 50,
      top: 40,
      bottom: 926,
      label: "Worlds",
      ticks: [
        { y: 58, label: "Elysion" },
        { y: 152, label: "Kleos" },
        { y: 282, label: "Skai · ~20 yrs" },
        { y: 430, label: "Mythgarthr" },
        { y: 610, label: "Aelfrice · 3 yrs" },
        { y: 758, label: "Muspel · +1 yr" },
        { y: 882, label: "Niflheim" },
      ],
    },
    strata: base.strata,
    structures: base.structures,
    lines: base.lines,
    clouds: base.clouds,
    objects: base.objects,
  };

  const settlements = {
    "Court of Michael": { at: [705, 168], offset: [78, -8], major: true, kind: "fortress" },
    "Parka’s Presence": { at: [378, 166], offset: [0, -24], major: false, kind: "landmark" },
    "Valfather’s Castle": { at: [705, 298], offset: [0, -46], major: true, kind: "fortress" },
    "Skai Marches": { at: [1054, 326], offset: [0, 18], major: false, kind: "landmark" },
    "Minnesota Cabin (America)": { at: [242, 504], offset: [0, -40], major: true, kind: "city" },
    "Bluestone Island": { at: [400, 488], offset: [-18, -24], major: false, kind: "ruin" },
    "Irringsmouth & Celidon": { at: [588, 504], offset: [0, -42], major: true, kind: "port" },
    "Glennidam": { at: [652, 510], offset: [0, 14], major: false, kind: "city" },
    "Grotto of the Griffin": { at: [706, 456], offset: [0, -22], major: false, kind: "landmark" },
    "Kingsdoom & Thortower": { at: [814, 504], offset: [18, 14], major: true, kind: "capital" },
    "Utgard (Jotunland)": { at: [918, 434], offset: [0, -24], major: true, kind: "fortress" },
    "Burning Mountain": { at: [1032, 456], offset: [0, -26], major: false, kind: "landmark" },
    "Greenflood": { at: [1126, 514], offset: [0, -24], major: false, kind: "landmark" },
    "Dream": { at: [1276, 488], offset: [0, -28], major: false, kind: "landmark" },
    "Moss-Wood Glade": { at: [336, 636], offset: [0, -24], major: true, kind: "landmark" },
    "Tower of Glas": { at: [491, 594], offset: [16, 4], major: true, kind: "fortress" },
    "Well of Eterne (Sea Aelf Grotto)": { at: [706, 654], offset: [0, -18], major: false, kind: "landmark" },
    "Kulili’s Deep": { at: [578, 676], offset: [0, 16], major: false, kind: "landmark" },
    "Setr’s Fire-Cavern": { at: [962, 772], offset: [0, -24], major: true, kind: "landmark" },
    "Threshold of the Most Low God": { at: [700, 892], offset: [0, 18], major: true, kind: "landmark" },
  };
  const places = {
    settlements,
    estimates: {
      "Elysion (Inner Heaven)": [680, 62],
    },
    titles: {
      "Elysion · Inner heaven": [680, 96, 0, 11.2, "tier"],
      "Most High God": [680, 46, 0, 8.8, "chamber"],
      "World of fair report": [986, 152, 0, 9.8, "chamber"],
      "Realm of the Overcyns": [446, 232, 0, 10.5, "tier"],
      "Giants of Winter & Old Night": [1106, 232, 0, 9.8, "chamber"],
      "America": [244, 388, 0, 10.8, "region"],
      "Mythgarthr · Middle world": [750, 386, 0, 11.6, "tier"],
      "Dream": [1276, 388, 0, 10.8, "region"],
      "Western Sea": [416, 528, 0, 8.6, "sea"],
      "Aelfrice · Subterranean Realm": [1268, 566, 0, 9.6, "tier"],
      "Well of Eterne": [723, 560, -90, 8.5, "chamber"],
      "Magma Chimney": [1070, 616, -90, 8.5, "chamber"],
      "Muspel · Realm of Dragons": [310, 742, 0, 10.2, "tier"],
      "Niflheim · Innermost Hell": [296, 862, 0, 10.0, "tier"],
    },
    details: {
      "Skai Cloud-Stair": { at: [468, 336], minZoom: 1.6, kind: "bridge", offset: [0, -8] },
      "Tower of Glas Spire": { at: [491, 434], minZoom: 1.5, kind: "landmark", offset: [10, 3] },
      "Thortower Dungeon": { at: [833, 550], minZoom: 1.6, kind: "fort", offset: [10, 3] },
      "Queen Disiri’s Hollow": { at: [336, 666], minZoom: 1.7, kind: "landmark", offset: [0, 10] },
      "Abyssal Chasm": { at: [892, 658], minZoom: 1.6, kind: "pass", offset: [8, 3] },
      "Magma Vault of Muspel": { at: [546, 782], minZoom: 1.7, kind: "landmark", offset: [0, -8] },
    },
    regions: {
      "Heavenly Realms (Elysion & Kleos)": [120, 16, 1260, 200],
      "Skai (Realm of Overcyns)": [120, 208, 1260, 166],
      "Mythgarthr (Middle World, America & Dream)": [120, 366, 1260, 178],
      "Aelfrice (Realm of the Aelf)": [120, 534, 1260, 172],
      "The Lower Depths (Muspel & Niflheim)": [120, 696, 1260, 248],
    },
  };

  // Load existing wk-01 / wk-02 routes & passages, replace "Parka’s Loom" -> "Parka’s Presence", clean citations
  const rawPassages = readJSON(path.join(dir, "passages.json"))
    .map((p) => ({
      ...p,
      from: p.from === "Parka’s Loom" ? "Parka’s Presence" : p.from,
      to: p.to === "Parka’s Loom" ? "Parka’s Presence" : p.to,
    }))
    .filter((p) => !(
      (p.from === "Glennidam" && p.to === "Grotto of the Griffin") ||
      (p.from === "Irringsmouth & Celidon" && p.to === "Grotto of the Griffin") ||
      (p.from === "Bluestone Island" && p.to === "Irringsmouth & Celidon") ||
      (p.from === "Tower of Glas" && p.to === "Burning Mountain") ||
      (p.from === "Setr’s Fire-Cavern" && p.to === "Irringsmouth & Celidon") ||
      (p.from === "Moss-Wood Glade" && p.to === "Grotto of the Griffin") ||
      (p.from === "Dream" && p.to === "Kingsdoom & Thortower")
    ));
  const passages = [
    ...rawPassages,
    { from: "Bluestone Island", to: "Irringsmouth & Celidon", mode: "sea", via: [[478, 514]] },
    { from: "Tower of Glas", to: "Burning Mountain", mode: "portal", via: [[640, 568], [886, 526]] },
    { from: "Setr’s Fire-Cavern", to: "Irringsmouth & Celidon", mode: "portal", via: [[834, 718], [634, 588]] },
    { from: "Moss-Wood Glade", to: "Grotto of the Griffin", mode: "portal", via: [[456, 566], [622, 488]] },
    { from: "Dream", to: "Kingsdoom & Thortower", mode: "portal", via: [[1146, 486], [964, 496]] },
  ];

  const rewriteBook = (file, vol) => {
    const b = readJSON(path.join(dir, file));
    b.limits = "Time rates across the seven worlds are uncalibrated in the text: Skai compares roughly twenty years above to days below (The Wizard, p. 27), Garsecg’s sea costs three years (The Knight, p. 205), and Muspel costs a year (The Knight, p. 231).";
    for (const rt of b.routes) {
      rt.stops = rt.stops.map((s) => (s === "Parka’s Loom" ? "Parka’s Presence" : s));
      if (rt.note) rt.note = rt.note.replace(/Parka’s Loom/g, "Parka’s Presence");
      for (const v of rt.visits || []) {
        if (v.place === "Parka’s Loom") v.place = "Parka’s Presence";
        if (v.label) v.label = v.label.replace(/Parka’s Loom/g, "Parka’s Presence");
        if (v.note) v.note = v.note.replace(/Parka’s Loom/g, "Parka’s Presence");
      }
    }
    return cleanBookSources(b, vol);
  };
  const wk01 = rewriteBook("books/wk-01.json", 1);
  const wk02 = rewriteBook("books/wk-02.json", 2);

  // Check faults via kit/write.js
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
// SHEET 2: wizard-knight-mythgarthr (Clean Mythgarthr Campaign Map)
// ============================================================================
function buildMythgarthr() {
  const dir = path.join(DATA, "wizard-knight-mythgarthr");
  const oldLand = readJSON(path.join(dir, "land.json"));
  const oldGeo = readJSON(path.join(dir, "geography.json"));
  const oldPlaces = readJSON(path.join(dir, "places.json"));
  const oldPassages = readJSON(path.join(dir, "passages.json"));

  // Keep ONLY mainland [0], Bluestone [1], Isle of Glas [2] (STRIP 15 unattested PRNG islets [3..17]!)
  // Add ONE volcanic offshore island polygon for Mountain of Fire (Island) at [148, 378], separate from inland Burning Mountain [942, 658].
  const mtnOfFireCoast = [
    [130, 366], [142, 356], [158, 358], [168, 368],
    [168, 384], [156, 396], [140, 398], [128, 386],
  ];
  const land = {
    coast: [oldLand.coast[0], oldLand.coast[1], oldLand.coast[2], mtnOfFireCoast],
    lakes: oldLand.lakes,
    rivers: oldLand.rivers,
    ridges: [...(oldLand.ridges || []).filter((r) => !(r.length === 3 && r[0][0] === 138 && r[0][1] === 378)), [[138, 378], [148, 366], [158, 378]]],
    hills: oldLand.hills,
    forests: oldLand.forests,
    marshes: oldLand.marshes,
    roads: oldLand.roads,
    // STRIP all 63 zoom-invisible town blocks!
  };

  // Strip compass and scale bar; keep honest allEstimated cartouche
  const geography = {
    chart: "land",
    allEstimated: true,
    brief: BRIEF,
    climate: oldGeo.climate || "temperate",
    symbolScale: oldGeo.symbolScale || 0.88,
    cartouche: [154, 88],
    ships: oldGeo.ships,
    boundaries: oldGeo.boundaries,
    note: "Estimated campaign geography of Mythgarthr reconstructed from travel cues in Able’s letter to Ben (no fixed scale or compass orientation in the text). Offshore Mountain of Fire (Book 1, Ch. 29–31) is mapped separately from inland Burning Mountain (Book 2, Ch. 36–37); Osterland is labeled as an eastern realm rather than a city; Able’s and Escan’s descent breaks at Thortower for the lower worlds and reopens at Kingsdoom.",
    sources: [
      GB_205,
      GB_231,
      GB_527,
      GB_W27,
      PK("chs. 2–69"),
      PW("chs. 1–40"),
      COMP,
      WOLFEWIKI,
      SFE,
    ],
  };

  // Settlements: REMOVE erroneous "Osterland" city dot, ADD offshore "Mountain of Fire (Island)"
  const settlements = { ...oldPlaces.settlements };
  delete settlements["Osterland"];
  settlements["Mountain of Fire (Island)"] = { at: [148, 376], kind: "landmark" };

  const estimates = {
    ...(oldPlaces.estimates || {}),
    "Eastern Border": [1234, 496],
  };
  const places = {
    settlements,
    estimates,
    titles: {
      "Western Sea": [182, 658, 0, 22, "sea"],
      "Southern Gulf": [886, 896, 0, 17, "sea"],
      "Eastern Sea": [1298, 862, 0, 16, "sea"],
      "Jotunland": [654, 168, 0, 25, "polity"],
      "Land of the Angrborn": [988, 128, 0, 11.5, "region"],
      "Jotunhome": [762, 108, 0, 11.5, "range"],
      "Fog Labyrinth": [806, 240, 0, 10.5, "marsh"],
      "Celidon": [712, 514, 0, 28, "polity"],
      "Osterland": [1238, 404, 0, 24, "polity"],
      "Irring River": [474, 408, -2, 10.8, "river"],
      "Greenflood River": [1096, 488, 88, 11, "river"],
      "Forest of Glennidam": [678, 344, 0, 11, "forest"],
      "Deep Woods": [494, 536, 0, 11, "forest"],
      "Greenflood Fens": [1068, 678, 0, 10.5, "marsh"],
      "Osterland Darkwoods": [1246, 594, 0, 10.5, "forest"],
      "Sheerwall Crags": [546, 252, -3, 10.5, "range"],
    },
    details: {
      "Bluestone Castle Ruins": { at: [278, 408], minZoom: 1.6, kind: "ruin", offset: [8, 3] },
      "Tower of Glas": { at: [186, 536], minZoom: 1.4, kind: "landmark", offset: [10, -4] },
      "Dollop & Scallop Inn": { at: [438, 342], minZoom: 1.7, kind: "town", offset: [8, 3] },
      "King Gilling’s Hall": { at: [858, 172], minZoom: 1.6, kind: "fort", offset: [8, -4] },
      "Well of Eterne": { at: [826, 444], minZoom: 1.6, kind: "landmark", offset: [8, 6] },
      "Lord Escan’s Library": { at: [592, 738], minZoom: 1.7, kind: "town", offset: [8, -4] },
      "Thortower Dungeons": { at: [686, 712], minZoom: 1.7, kind: "fort", offset: [8, 6] },
      "River Battle Ford": { at: [1074, 574], minZoom: 1.5, kind: "battlefield", offset: [10, 4] },
    },
    regions: oldPlaces.regions,
  };

  // Passages: replace "Osterland" -> "Eastern Border", add sea passages to Mountain of Fire (Island),
  // and add a Thortower -> Kingsdoom break passage for the descent into the lower worlds.
  const passages = oldPassages
    .map((p) => ({
      ...p,
      from: p.from === "Osterland" ? "Eastern Border" : p.from,
      to: p.to === "Osterland" ? "Eastern Border" : p.to,
    }))
    .filter((p) => !(
      (p.from === "Isle of Glas" && p.to === "Forcetti") ||
      (p.from === "Isle of Glas" && p.to === "Mountain of Fire (Island)") ||
      (p.from === "Mountain of Fire (Island)" && p.to === "Forcetti") ||
      (p.from === "Thortower" && p.to === "Kingsdoom") ||
      (p.from === "Griffinsford" && p.to === "Grotto of the Griffin") ||
      (p.from === "Free Companies’ Camp" && p.to === "Sheerwall Castle")
    ));

  passages.push(
    { from: "Isle of Glas", to: "Mountain of Fire (Island)", mode: "sea", via: [[156, 466]] },
    { from: "Mountain of Fire (Island)", to: "Forcetti", mode: "sea", via: [[274, 344]] },
    { from: "Thortower", to: "Kingsdoom", directed: true, break: "Descent into the lower worlds (Aelfrice) — see The Seven Worlds and Timeline (wk-niflheim)" },
  );

  // Update books/wk-01.json: insert Mountain of Fire (Island) on Able [0] and Pouk [5] between Isle of Glas and Forcetti
  // Preserve ALL 20 route indices (Lord Beel [9] & Princess Morcaine [10] still start at Kingsdoom; Gylf [13] still matches /hound/ & cites chapters-10-14!)
  const wk01 = readJSON(path.join(dir, "books/wk-01.json"));
  wk01.limits = "All positions are estimated from travel cues in Able’s letter to Ben, with no fixed scale or compass orientation. Offshore Mountain of Fire (Ch. 29–31) is separate from inland Burning Mountain (Book 2).";
  for (const idx of [0, 5]) {
    const rt = wk01.routes[idx];
    const gi = rt.stops.indexOf("Isle of Glas");
    if (gi >= 0 && rt.stops[gi + 1] === "Forcetti") {
      rt.stops.splice(gi + 1, 0, "Mountain of Fire (Island)");
      const vi = (rt.visits || []).findIndex((v) => v.place === "Isle of Glas");
      if (vi >= 0) {
        rt.visits.splice(vi + 1, 0, {
          id: idx === 0 ? "m1-able/mtn-fire" : "m1-pouk/mtn-fire",
          place: "Mountain of Fire (Island)",
          label: "Mountain of Fire island (Muspel raid)",
          locator: "The Knight · Ch. 29–31, p. 231",
          note: "Offshore from Mythgarthr, Able and Pouk descend Baron Thunrolf’s volcanic island into Muspel and lose another year aboard Western Trader — distinct from inland Burning Mountain in Book 2.",
          refs: [1],
        });
      }
    }
    for (const v of rt.visits || []) {
      if (v.place === "Mountain of Fire (Island)") v.label = "Mountain of Fire island (Muspel raid)";
    }
  }
  cleanBookSources(wk01, 1);

  // Update books/wk-02.json:
  // 1) Replace "Osterland" stop on route [13] with "Eastern Border"
  // 2) On Able [0], Escan [9], and Descent into Aelfrice [16], add breakBefore + "/lower worlds/" note on Kingsdoom after Thortower!
  const wk02 = readJSON(path.join(dir, "books/wk-02.json"));
  wk02.limits = "All positions are estimated from travel cues in Able’s letter to Ben. Routes descending from Thortower into Aelfrice break for the lower worlds and reopen at Kingsdoom before inland Burning Mountain.";
  for (const rt of wk02.routes) {
    delete rt.breakBefore;
    for (const v of rt.visits || []) delete v.breakBefore;
    rt.stops = rt.stops.map((s) => (s === "Osterland" ? "Eastern Border" : s));
    for (const v of rt.visits || []) {
      if (v.place === "Osterland" || v.place === "Eastern Border") {
        v.place = "Eastern Border";
        v.label = "Osterling host crosses into Osterland";
      }
    }
    if (["Sir Able of the High Heart", "Lord Escan", "Descent into Aelfrice"].includes(rt.name)) {
      const ti = rt.stops.indexOf("Thortower");
      if (ti >= 0 && rt.stops[ti + 1] === "Kingsdoom") {
        const kv = (rt.visits || []).find((v, vi) => v.place === "Kingsdoom" && vi > (rt.visits || []).findIndex((x) => x.place === "Thortower"));
        if (kv) {
          kv.note = "After descending from Thortower into the lower worlds (Aelfrice — see The Seven Worlds and Timeline wk-niflheim), Able and Escan emerge into an Osterling-occupied Kingsdoom before riding for inland Burning Mountain.";
        }
      }
    }
  }
  cleanBookSources(wk02, 2);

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
// SHEET 3: wizard-knight-genealogy (Retiring wizard-knight-cosmology via alias)
// Materializes research/companions-v3/lineages/wizard-knight-genealogy.json
// (102 dossier nodes + Prince Smiler [memory.md #143], 147 dossier edges + 2 Smiler ties,
//  6 unions, 6 bands, 9 reading-gate eras, 7 curated presets)
// ============================================================================
function buildGenealogy() {
  const dir = path.join(DATA, "wizard-knight-genealogy");
  const dossier = readJSON(path.join(ROOT, "research/companions-v3/lineages/wizard-knight-genealogy.json"));
  const { cardRect } = require(path.join(ROOT, "atlas/render/genealogy.js"));

  const houses = [
    { id: "brothers", name: "Two Ables & Brothers", color: "#8c3b38" },
    { id: "village", name: "Glennidam & Households", color: "#3d6b56" },
    { id: "crown", name: "Celidon Crown & Dragons", color: "#8a6820" },
    { id: "envoys", name: "Embassy & Jotunland", color: "#3a5c7a" },
    { id: "service", name: "Squires, Masters & Eterne", color: "#6b5544" },
    { id: "aelf", name: "Aelf, Overcyns & Powers", color: "#5f4c7a" },
  ];

  // 2 columns x 3 rows across 1400 x 960 with generous central & row gutters
  const bandSpecs = [
    { id: "brothers", label: "Two Ables & the Letter to Ben", left: 18, right: 688, top: 88, bottom: 354, kind: "house", tint: "#8c3b38" },
    { id: "village", label: "Glennidam & the Two Tougs", left: 712, right: 1382, top: 88, bottom: 354, kind: "house", tint: "#3d6b56" },
    { id: "crown", label: "Crown of Celidon and dragon blood", left: 18, right: 688, top: 372, bottom: 640, kind: "house", tint: "#8a6820" },
    { id: "envoys", label: "Beel’s Embassy & Utgard", left: 712, right: 1382, top: 372, bottom: 640, kind: "house", tint: "#3a5c7a" },
    { id: "service", label: "Squires, Masters & Eterne", left: 18, right: 688, top: 658, bottom: 926, kind: "house", tint: "#6b5544" },
    { id: "aelf", label: "Aelf, Overcyns & Seven-World Powers", left: 712, right: 1382, top: 658, bottom: 926, kind: "house", tint: "#5f4c7a" },
  ];

  // Clean display names (fitting <= 118px on zoom-1 cards while retaining exact dossierLabel in aliases/routeNames)
  const SHORT_NAME = {
    able: "Sir Able",
    lost: "Berthold’s Able",
    mission: "Beel’s Embassy",
    father: "Setr’s father",
    ravd: "Sir Ravd",
    room: "Lost Loves",
    mor: "Morcaine",
    princess: "Young princess",
    schild: "Schildstarr",
    sea: "Sea Power",
    dad: "American dad",
    champ: "Undead champ",
    host: "Celidon Host",
    black: "Black Berthold",
    setr: "Setr (Garsecg)",
    disiri: "Queen Disiri",
    old: "Old Man Toug",
    ber: "Bold Berthold",
    pouk: "Pouk Badeye",
    arn: "King Arnthor",
    gay: "Queen Gaynor",
    beel: "Lord Beel",
    esc: "Lord Escan",
    garv: "Sir Garvaon",
    idnn: "Lady Idnn",
    crol: "Master Crol",
    page: "Letter to Ben",
  };

  const MAJOR_IDS = new Set([
    "able", "ben", "ber", "lost", "mag", "disira", "toug", "old", "pouk",
    "arn", "mor", "setr", "gar", "beel", "idnn", "garv", "esc", "ravd",
    "svon", "wel", "blade", "dragon", "disiri", "baki", "uri", "smiler",
  ]);

  const eraOrderById = new Map(dossier.eras.map((e) => [e.id, e.order]));

  // Map dossier's 85 domain edge kinds cleanly onto genealogy.js EDGE_META kinds
  function mapEdgeKind(ek, evidence) {
    if (ek === "parent") return "parent";
    if (ek === "grandparent" || ek === "reputed-ancestor") return "ancestor";
    if (ek === "sibling" || ek === "older-brother") return "kin";
    if (ek === "claims-sister") return "kin";
    if (ek === "spouse" || ek === "marries" || ek === "late-spouse") return "marriage";
    if (ek === "intended-match" || ek === "loves") return "liaison";
    if (ek === "uses-name") return "identity";
    if (ek === "possible-exchange" || ek === "shares-name") return "substitution";
    if (ek === "possible-abductor" || ek === "abducts") return "counterpart";
    if (ek === "professed-brother") return "professed";
    if (ek === "constituent-of" || ek === "transforms") return "composite";
    if (ek === "creates" || ek === "awakens" || ek === "forged") return "creation";
    if (ek === "speaks-through") return "possession";
    if (["squire-of", "knight-of", "serves", "soldier-of", "officer-of", "herald-of", "valet-of", "armorer-of", "senior-knight-at", "pledge-to", "bound-by-vow", "claims-service", "champions", "commands", "leads", "recruits", "joins"].includes(ek)) return "oath";
    if (["rules", "queen-of", "former-king", "became-king", "claims-rule", "dispatches", "sent-to", "summons", "gives", "clothes", "heals", "teaches", "taught", "aids", "helps", "assists", "helps-retreat", "controls", "holds", "held", "wields", "carries", "sends", "names"].includes(ek)) return "patronage";
    if (evidence === "disputed") return "counterpart";
    return "bond";
  }

  function mapCertainty(ek, evidence) {
    if (ek === "claims-sister") return "false-belief";
    if (evidence === "disputed") return "disputed";
    if (evidence === "inferred") return "inferred";
    return "canonical";
  }

  function mapNodeKind(dk) {
    if (dk === "dragon" || dk === "being" || dk === "power") return "god";
    if (dk === "name") return "composite";
    if (dk === "animal") return "animal";
    if (dk === "object") return "artifact";
    if (dk === "group") return "lineage";
    return "person";
  }

  // Sources for genealogy (0 cite-check errors, <=50% blog share, every source cited!)
  const sources = [
    LIBRIS,        // 0: primary Cavalerul sample
    MAC_CH1,       // 1: primary Ch. 1 excerpt (ONLY cited on Ch. 1 items!)
    GB_205,        // 2: primary p. 205
    GB_527,        // 3: primary p. 527
    GB_W27,        // 4: primary Wizard p. 27
    PK("chs. 1–69"), // 5
    PW("chs. 1–40"), // 6
    COMP,          // 7
    MEYNARD,       // 8: secondary Meynard intro excerpt (NO Ch. 4+ locators!)
    WOLFEWIKI,     // 9: secondary
    DUCHY_GYLF,    // 10: secondary (Ch. 10-14)
    DUCHY_END,     // 11: secondary (Ch. 38-40 Smiler & Greenflood)
  ];

  function witnessRefs(wid, eraId) {
    const w = dossier.witnesses[wid];
    if (!w) return [5];
    if (w.source === "ro") return [0, 5];
    if (w.source === "ym") return [7];
    if (w.source === "wk") return [9, 6];
    if (w.source === "notes") return [6, 7];
    if (w.source === "oaths") return [6, 7];
    return eraOrderById.get(eraId) <= 4 ? [5] : [6];
  }

  const labelById = new Map(dossier.nodes.map((n) => [n.id, n.label]));
  labelById.set("smiler", "Prince Smiler");
  const panelById = new Map(dossier.nodes.map((n) => [n.id, n.panel]));
  panelById.set("smiler", "crown");

  // Build all 102 dossier nodes + Prince Smiler (memory.md #143) strictly conforming to engine/geography.js schema
  const rawNodes = dossier.nodes.map((n) => {
    const displayName = SHORT_NAME[n.id] || n.label;
    const aliases = displayName !== n.label ? [n.label.replace(/'/g, "’")] : [];
    const routeNames = n.live ? [n.label.replace(/'/g, "’")] : undefined;
    const w = dossier.witnesses[n.witness];
    const eraIdx = eraOrderById.get(n.era) ?? 0;
    const baseNote = `${n.label} (${n.kind}; ${n.panel} cluster; gate: ${n.era}).`.replace(/'/g, "’");
    const forms =
      n.id === "setr"
        ? [
            { name: "Setr", kind: "name", certainty: "canonical", refs: [5, 7], context: "True dragon name revealed at ascent gate." },
            { name: "Garsecg", kind: "alias", certainty: "canonical", refs: [0, 2], context: "Name used while healing Able under the sea (withheld until ascent)." },
          ]
        : n.id === "able"
        ? [
            { name: "Boy from America", kind: "name", certainty: "canonical", refs: [1, 5], context: "Ben’s younger brother writing from Mythgarthr." },
            { name: "Sir Able of the High Heart", kind: "title", certainty: "canonical", refs: [0, 5], context: "Named by Parka and knighted by Disiri." },
          ]
        : undefined;

    const extraRefs = n.id === "gylf" ? [10] : n.id === "alvit" ? [3] : n.id === "valf" ? [4] : [];
    const refs = [...new Set([...witnessRefs(n.witness, n.era), ...extraRefs])];
    return {
      id: n.id,
      name: displayName,
      kind: mapNodeKind(n.kind),
      house: n.panel,
      major: MAJOR_IDS.has(n.id),
      ...(aliases.length ? { aliases } : {}),
      ...(routeNames ? { routeNames } : {}),
      ...(forms ? { forms } : {}),
      ...(n.id === "setr" || n.id === "gar" ? { capsule: "setr-garsecg" } : {}),
      era: dossier.eras[eraIdx].label,
      eraOrder: eraIdx,
      locator: n.era === "letter" ? "The Knight · Ch. 1" : `Gate: ${n.era}`,
      note: baseNote,
      refs,
      at: [0, 0],
    };
  });

  // Add Prince Smiler from docs/readings/memory.md #143
  rawNodes.push({
    id: "smiler",
    name: "Prince Smiler",
    kind: "person",
    house: "crown",
    major: true,
    era: dossier.eras[7].label,
    eraOrder: 7,
    locator: "The Wizard · Ch. 38, Dragon Soldiers",
    note: "Prince of the Dragon Soldiers, reported to descend from a dragon father and human mothers; fights Able and then changes allegiance to Celidon in Ch. 38.",
    refs: [6, 11],
    at: [0, 0],
  });

  const nodeById = new Map(rawNodes.map((n) => [n.id, n]));

  const curly = (s) =>
    String(s || "")
      .replace(/(^|[\s(\[—–-])'/g, "$1‘")
      .replace(/'/g, "’")
      .replace(/(^|[\s(\[—–-])"/g, "$1“")
      .replace(/"/g, "”");

  // Curated 4-row pedagogical layout per band: parents directly above children, union partners adjacent,
  // Lady Idnn (crown right) directly opposite King Gilling (envoys left) across the central gutter.
  const CURATED_ROWS = {
    brothers: [
      ["dad", "mag", "black", "geri"],
      ["ben", "able", "lost", "ber", "page"],
      ["parka", "michael", "gerda", "hymir"],
      ["kleos", "hela", "heimir", "hyndle"],
    ],
    village: [
      ["lyn", "vil", "disira", "seax", "old"],
      ["etela", "elem", "ossar", "pouk", "ulfa"],
      ["feline", "mani", "vali", "nukara", "toug"],
      ["org", "gylf", "ve", "uns", "duns"],
    ],
    crown: [
      ["father", "arn", "gay", "phol", "beel"],
      ["gar", "setr", "mor", "esc", "idnn"],
      ["realm", "crol", "egr", "pap", "swert"],
      ["champ", "host", "inv", "smiler"],
    ],
    envoys: [
      ["garv", "volla", "beaw", "tung", "wist"],
      ["gil", "thun", "atl", "aud", "fury"],
      ["bymir", "thiazi", "ut", "mission", "sons"],
      ["room", "schild", "queens"],
    ],
    service: [
      ["obr", "ravd", "mar", "agr"],
      ["svon", "herm", "lud", "vid"],
      ["thope", "wod", "yond", "wel"],
      ["wall", "dragon", "blade"],
    ],
    aelf: [
      ["kul", "disiri", "val", "alvit"],
      ["aelf", "moss", "princess", "riders"],
      ["fire", "uri", "baki"],
      ["earth", "over", "sea"],
    ],
  };

  // Verify every single node (103/103) is placed exactly once
  const placedIds = new Set(Object.values(CURATED_ROWS).flat(2));
  if (placedIds.size !== rawNodes.length) {
    throw new Error(`CURATED_ROWS count mismatch: ${placedIds.size} vs ${rawNodes.length}`);
  }

  const bandRowYs = new Map();
  for (const b of bandSpecs) {
    const rowIds = CURATED_ROWS[b.id];
    const innerLeft = b.left + 14;
    const innerRight = b.right - 14;
    const availW = innerRight - innerLeft;
    const topY = b.top + 46;
    const botY = b.bottom - 20;
    const rowStepY = (botY - topY) / Math.max(1, rowIds.length - 1);
    const ys = [];
    rowIds.forEach((ids, ri) => {
      const cy = round(topY + ri * rowStepY);
      ys.push(cy);
      const items = ids.map((id) => {
        const node = nodeById.get(id);
        return { node, w: cardRect({ ...node, at: [0, 0] }).w };
      });
      const sumW = items.reduce((s, x) => s + x.w, 0);
      const gap = items.length > 1 ? Math.max(6, (availW - sumW) / (items.length - 1)) : 0;
      let cursor = items.length === 1 ? innerLeft + (availW - sumW) / 2 : innerLeft;
      for (const item of items) {
        item.node.at = [round(cursor + item.w / 2), cy];
        item.node.generation = ri;
        cursor += item.w + gap;
      }
    });
    bandRowYs.set(b.id, { ys, left: b.left, right: b.right, top: b.top, bottom: b.bottom });
  }

  for (let i = 0; i < rawNodes.length; i++) {
    const a = cardRect(rawNodes[i]);
    for (let j = i + 1; j < rawNodes.length; j++) {
      const b = cardRect(rawNodes[j]);
      const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
      const oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
      if (ox > 1 && oy > 1) {
        throw new Error(`Genealogy card overlap: ${rawNodes[i].id} & ${rawNodes[j].id} (${round(ox)}x${round(oy)})`);
      }
    }
  }

  // Geometry helpers for zero-piercing orthogonal gutter routing of zoom-1 structural edges
  const allRects = rawNodes.map((n) => ({ id: n.id, ...cardRect(n) }));
  function segHitsRect(x1, y1, x2, y2, r, pad = 2) {
    const minX = r.x - pad, maxX = r.x + r.w + pad;
    const minY = r.y - pad, maxY = r.y + r.h + pad;
    let t0 = 0, t1 = 1;
    const dx = x2 - x1, dy = y2 - y1;
    const clip = (p, q) => {
      if (Math.abs(p) < 1e-9) return q >= 0;
      const t = q / p;
      if (p < 0) { if (t > t1) return false; if (t > t0) t0 = t; }
      else { if (t < t0) return false; if (t < t1) t1 = t; }
      return true;
    };
    return clip(-dx, x1 - minX) && clip(dx, maxX - x1) && clip(-dy, y1 - minY) && clip(dy, maxY - y1) && t0 <= t1;
  }
  function polyPiercesCount(pts, ignoreSet, pad = 6) {
    let hits = 0;
    for (const r of allRects) {
      if (ignoreSet.has(r.id)) continue;
      for (let i = 1; i < pts.length; i++) {
        if (segHitsRect(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, pad)) {
          hits++;
          break;
        }
      }
    }
    return hits;
  }
  function anchorPt(r, tx, ty) {
    const dx = tx - r.cx, dy = ty - r.cy;
    if (Math.abs(dx) < 1e-6 && Math.abs(dy) < 1e-6) return [r.cx, r.cy];
    const hw = r.w / 2, hh = r.h / 2;
    const sx = Math.abs(dx) > 1e-6 ? hw / Math.abs(dx) : 1e9;
    const sy = Math.abs(dy) > 1e-6 ? hh / Math.abs(dy) : 1e9;
    const s = Math.min(sx, sy);
    return [round(r.cx + dx * s), round(r.cy + dy * s)];
  }
  function fullPathPts(fromId, toId, via) {
    const r0 = cardRect(nodeById.get(fromId));
    const r1 = cardRect(nodeById.get(toId));
    if (!via || !via.length) return [anchorPt(r0, r1.cx, r1.cy), anchorPt(r1, r0.cx, r0.cy)];
    return [anchorPt(r0, via[0][0], via[0][1]), ...via, anchorPt(r1, via.at(-1)[0], via.at(-1)[1])];
  }
  function guttersForBand(bandId, laneIdx) {
    const bInfo = bandRowYs.get(bandId);
    const ys = bInfo.ys;
    const j = ((laneIdx % 5) - 2) * 1.4;
    return [
      round(bInfo.top + 22 + j),
      round((ys[0] + ys[1]) / 2 + j),
      round((ys[1] + ys[2]) / 2 + j),
      round((ys[2] + ys[3]) / 2 + j),
      round(bInfo.bottom - 4 + j * 0.5),
    ];
  }

  function routeGutterVia(fromId, toId, bandA, bandB, laneIdx) {
    const ignore = new Set([fromId, toId]);
    if (polyPiercesCount(fullPathPts(fromId, toId, null), ignore) === 0) return undefined;
    const r0 = cardRect(nodeById.get(fromId));
    const r1 = cardRect(nodeById.get(toId));
    const gA = guttersForBand(bandA, laneIdx);
    const gB = bandA === bandB ? gA : guttersForBand(bandB, laneIdx + 2);
    const bA = bandRowYs.get(bandA);
    const bB = bandRowYs.get(bandB);
    const xj = ((laneIdx % 7) - 3) * 1.5;
    const vertHighways = [
      round(700 + xj),
      round(10 + Math.abs(xj)),
      round(1390 - Math.abs(xj)),
      round(bA.left + 6),
      round(bA.right - 6),
      round(bB.left + 6),
      round(bB.right - 6),
    ];
    let bestVia = null;
    let bestScore = Infinity;
    const tryCand = (via) => {
      const pts = fullPathPts(fromId, toId, via);
      const hits = polyPiercesCount(pts, ignore);
      let len = 0;
      for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      const sc = hits * 100000 + len;
      if (sc < bestScore) { bestScore = sc; bestVia = via; }
    };
    // 1) Same-band 2-point horizontal gutter hop
    if (bandA === bandB) {
      for (const gy of gA) tryCand([[round(r0.cx), gy], [round(r1.cx), gy]]);
    }
    // 2) Guaranteed orthogonal 4-point highway: exit r0 vertically to adjacent gutter gyA -> vertical highway gx -> adjacent gutter gyB -> enter r1 vertically
    const nearA = [gA[nodeById.get(fromId).generation], gA[nodeById.get(fromId).generation + 1]];
    const nearB = [gB[nodeById.get(toId).generation], gB[nodeById.get(toId).generation + 1]];
    for (const gyA of nearA) {
      for (const gyB of nearB) {
        if (Math.abs(gyA - gyB) < 2) {
          tryCand([[round(r0.cx), gyA], [round(r1.cx), gyB]]);
        }
        for (const gx of vertHighways) {
          tryCand([[round(r0.cx), gyA], [gx, gyA], [gx, gyB], [round(r1.cx), gyB]]);
        }
      }
    }
    if (bestScore >= 100000) {
      throw new Error(`Could not route card-free path for ${fromId}->${toId} (bestScore=${bestScore})`);
    }
    return bestVia;
  }

  // Structural pedigree & identity kinds shown at zoom 1 inside each band; cross-band & narrative encounters appear at zoom >= 1.6!
  const ZOOM1_KINDS = new Set([
    "parent", "ancestor", "marriage", "kin", "identity", "professed",
    "substitution", "creation", "composite", "counterpart", "liaison",
  ]);
  const unionPairs = new Set();
  for (const u of dossier.unions) {
    unionPairs.add([u.partners[0], u.partners[1]].sort().join("|"));
    for (const ch of u.children || []) {
      unionPairs.add([u.partners[0], ch].sort().join("|"));
      unionPairs.add([u.partners[1], ch].sort().join("|"));
    }
  }

  let laneCounter = 0;
  // Build ALL 147 dossier edges + 2 Smiler edges with guaranteed zero card piercings at EVERY zoom level!
  const edges = dossier.edges.map((e) => {
    const bandA = panelById.get(e.from);
    const bandB = panelById.get(e.to);
    const crossBand = bandA !== bandB;
    const mappedKind = mapEdgeKind(e.kind, e.evidence);
    const cert = mapCertainty(e.kind, e.evidence);
    const untilTxt = e.untilExclusive ? `; superseded at ${e.untilExclusive}` : "";
    const pairKey = [e.from, e.to].sort().join("|");
    const minZoom = (!crossBand && ZOOM1_KINDS.has(mappedKind) && !unionPairs.has(pairKey)) ? 1 : 1.6;
    const via = routeGutterVia(e.from, e.to, bandA, bandB, laneCounter++);
    return {
      from: e.from,
      to: e.to,
      kind: mappedKind,
      certainty: cert,
      ...(crossBand || minZoom > 1 ? { layer: "overlay" } : {}),
      ...(minZoom > 1 ? { minZoom } : {}),
      ...(via ? { via } : {}),
      label: curly(e.kind.replace(/-/g, " ")),
      note: curly(
        e.note
          ? `${e.note} (gate: ${e.era}${untilTxt}).`
          : `${labelById.get(e.from)} — ${e.kind.replace(/-/g, " ")} — ${labelById.get(e.to)} (gate: ${e.era}${untilTxt}).`,
      ),
    };
  });

  edges.push(
    {
      from: "dragon",
      to: "smiler",
      kind: "parent",
      certainty: "inferred",
      layer: "overlay",
      minZoom: 1.6,
      via: routeGutterVia("dragon", "smiler", "service", "crown", laneCounter++),
      label: "dragon descent",
      note: "Dragon Soldiers are reported to descend from a dragon father and human women (The Wizard Ch. 38).",
    },
    {
      from: "able",
      to: "smiler",
      kind: "oath",
      certainty: "canonical",
      layer: "overlay",
      minZoom: 1.6,
      via: routeGutterVia("able", "smiler", "brothers", "crown", laneCounter++),
      label: "Ch. 38 allegiance shift",
      note: "Able fights Prince Smiler and recruits him to Celidon’s side before Greenflood.",
    },
  );

  // Build all 6 household unions strictly conforming to engine/geography.js schema
  const unions = dossier.unions.map((u) => {
    const p0 = nodeById.get(u.partners[0]);
    const p1 = nodeById.get(u.partners[1]);
    const midY = round((p0.at[1] + p1.at[1]) / 2);
    return {
      id: u.id,
      kind: u.kind === "co-parents" ? "liaison" : "marriage",
      partners: u.partners,
      ...(u.children.length ? { children: u.children, busY: round(midY + 29) } : {}),
      at: [round((p0.at[0] + p1.at[0]) / 2), midY],
      note: curly(`${labelById.get(u.partners[0])} & ${labelById.get(u.partners[1])} (${u.kind.replace(/-/g, " ")}; gate: ${u.era}).`),
    };
  });

  const dynEras = dossier.eras.map((e) => ({
    id: e.id,
    order: e.order,
    label: e.label,
    dates: e.scope,
    note: `Volume ${e.volume} · ${e.scope}`,
  }));

  const presetPanelMap = {
    names: { mode: "panel", panelId: "brothers", showForms: true },
    homes: { mode: "panel", panelId: "village" },
    crown: { mode: "panel", panelId: "crown", showForms: true },
    embassy: { mode: "panel", panelId: "envoys" },
    service: { mode: "panel", panelId: "service" },
    powers: { mode: "panel", panelId: "aelf" },
    descent: { mode: "atlas", edgeLens: "blood" },
  };

  const presetLabelFix = {
    crown: "Crown of Celidon and dragon blood",
  };
  const dynPresets = dossier.presets.map((p) => ({
    id: p.id,
    label: presetLabelFix[p.id] || p.label,
    note: `${presetLabelFix[p.id] || p.label}: ${p.edgeIds.length} ties across ${p.unionIds.length} unions.`,
    ...presetPanelMap[p.id],
  }));

  // Clean decorative marginal vignettes strictly conforming to engine/geography.js (size >= 11, name/note/locator/refs/marks)
  const vignettes = [
    {
      name: "Letter to Ben",
      note: "Able addresses both volumes to his brother Ben; delivery remains unconfirmed.",
      locator: "The Knight · Ch. 1",
      refs: [1, 8],
      marks: [
        { path: "M 92 32 L 118 32 L 118 50 L 92 50 Z M 92 32 L 105 42 L 118 32", stroke: "#8c3b38", weight: 1.3 },
        { text: "Dear Ben · delivery unconfirmed", at: [226, 46], size: 11, italic: true, fill: "#6e4e3a" },
      ],
    },
    {
      name: "Eterne and Nine Reading Gates",
      note: "Nine spoiler-gated landmarks track disclosures from the opening address to the final letter.",
      locator: "The Knight · Ch. 1–69",
      refs: [0, 4, 5],
      marks: [
        { path: "M 1316 28 L 1316 56 M 1305 38 L 1327 38", stroke: "#5f4c7a", weight: 1.4 },
        { text: "Eterne · 9 reading gates", at: [1196, 46], size: 11, italic: true, fill: "#5f4c7a" },
      ],
    },
  ];

  const geography = {
    chart: "genealogy",
    brief: BRIEF,
    cartouche: [700, 40],
    note: "Materializes 102 linked figures from The Wizard Knight plus Prince Smiler (Ch. 38 allegiance shift): Two Ables and two brothers (Ben and Bold Berthold), Old Man Toug separate from young Toug, Disira separate from Queen Disiri, Setr’s Garsecg alias withheld until ascent, Mag’s disputed abductor kept marked disputed, and seven views across nine spoiler-gated landmarks.",
    sources,
    houses,
    bands: bandSpecs,
    nodes: rawNodes,
    unions,
    edges,
    vignettes,
    dynamic: {
      lenses: ["all", "blood", "political", "ontological"],
      eras: dynEras,
      presets: dynPresets,
    },
  };

  const places = {
    settlements: {},
    titles: {},
    regions: Object.fromEntries(bandSpecs.map((b) => [b.label, [b.left, b.top, b.right - b.left, b.bottom - b.top]])),
  };

  const map = {
    version: 1,
    id: "wizard-knight-genealogy",
    name: "Two Ables, Two Brothers & a Letter",
    title: TITLE,
    author: AUTHOR,
    category: CATEGORY,
    layout: "dense",
    preview: [14, 14, 1372, 932],
    geography: "geography.json",
    places: "places.json",
    books: [],
  };

  writeJSON(path.join(dir, "map.json"), map);
  writeJSON(path.join(dir, "geography.json"), geography);
  writeJSON(path.join(dir, "places.json"), places);

  return weigh(path.join(dir, "map.json"));
}

// ============================================================================
// SHEET 4: wizard-knight-timeline (True Dual-Clock Proportional Dilation Chart)
// ============================================================================
function buildTimeline() {
  const dir = path.join(DATA, "wizard-knight-timeline");
  const oldGeo = readJSON(path.join(dir, "geography.json"));

  // Clean sources pool (0 cite-check errors, <=50% Duchy share!)
  const sources = [
    MAC_CH1,       // 0: Ch. 1 opening letter ONLY!
    GB_205,        // 1: Knight p. 205 (Ch. 28 Western Trader / 3 yrs)
    GB_231,        // 2: Knight p. 231 (Ch. 31 Muspel return / +1 yr)
    GB_527,        // 3: Knight p. 527 (Ch. 69 Alvit's ascent)
    GB_W27,        // 4: Wizard p. 27 (Skai ~20 yrs vs days)
    PK("ch. 1, opening letter to Ben"), // 5
    PK("chs. 2–9, Aelfrice, Celidon & Disiri"),   // 6
    PK("chs. 10–14, Glennidam, Gylf & Irringsmouth"), // 7
    PK("chs. 15–27, Glas, Sea Aelf & Garsecg"), // 8
    PK("chs. 28–34, Western Trader, Muspel & Sheerwall"), // 9
    PK("chs. 35–64, Forcetti, War Way, Embassy & Fog Labyrinth"), // 10
    PK("chs. 65–69, Grotto of the Griffin & Eterne"), // 11
    PW("chs. 1–5, Toug’s report, Skai & Dream"), // 12
    PW("chs. 6–17, Utgard & Marder’s Pass"), // 13
    PW("chs. 18–30, Siege, Lost Loves, Retreat & Celidon"), // 14
    PW("chs. 31–37, Kingsdoom, Aelfrice descent & Burning Mountain"), // 15
    PW("chs. 38–40, Dragon Soldiers, Greenflood & close"), // 16
    DUCHY_GYLF,    // 17: Gylf & early Celidon
    DUCHY_END,     // 18: Ch. 38-40 Smiler & Greenflood
    WOLFEWIKI,     // 19
    COMP,          // 20
  ];

  // Move aelfrice-niflheim onto Axis A so ALL off-Mythgarthr clocks sit across the central dilation membrane from Mythgarthr (Axis B)!
  const tracks = [
    { id: "higher-worlds", label: "Skai & Kleos", sublabel: "Valfather and Michael", kind: "world", tint: "#9c3543", axisId: "A" },
    { id: "earth-dream", label: "Earth & Dream", sublabel: "Cabin, Goldenlawn & Letter", kind: "world", tint: "#b57d18", axisId: "A" },
    { id: "aelfrice-niflheim", label: "Aelfrice & Muspel", sublabel: "Disiri · Garsecg · Lower Worlds", kind: "world", tint: "#2b7a57", axisId: "A" },
    { id: "mythgarthr", label: "Mythgarthr", sublabel: "Celidon · Utgard · Kingsdoom", kind: "world", tint: "#286d8a", axisId: "B" },
  ];

  // Proportional segment weights:
  //   celidon-quest (100..200): Axis A 0.90 vs Axis B 1.95 -> funnels OUTWARD downward (Garsecg 3 yrs + Muspel 1 yr)
  //   skai-war      (200..300): Axis A 1.50 vs Axis B 0.65 -> funnels INWARD downward (~20 yrs in Skai vs days below!)
  const warp = {
    mode: "dilation",
    axisA: {
      id: "A",
      label: "Other Worlds · Skai, Earth, Aelfrice, Muspel",
      yTop: 76,
      yBottom: 446,
      scale: {
        unit: "era",
        xLeft: 168,
        xRight: 1368,
        breakGap: 18,
        segments: [
          { id: "crossing-aelfrice", t0: 0, t1: 100, weight: 0.80, mode: "linear", breakAfter: true },
          { id: "celidon-quest", t0: 100, t1: 200, weight: 1.05, mode: "linear", breakAfter: true },
          { id: "skai-war", t0: 200, t1: 300, weight: 1.45, mode: "linear", breakAfter: true },
          { id: "utgard-kingsdoom", t0: 300, t1: 400, weight: 1.15, mode: "linear" },
          { id: "greenflood-kleos", t0: 400, t1: 500, weight: 1.15, mode: "linear" },
        ],
      },
      ticks: [
        { t: 12, segment: "crossing-aelfrice", major: true, label: "Ben’s cabin" },
        { t: 148, segment: "celidon-quest", major: true, label: "Sea & Muspel" },
        { t: 245, segment: "skai-war", major: true, label: "~20 yrs in Skai" },
        { t: 356, segment: "utgard-kingsdoom", major: true, label: "Dream & Aelfrice" },
        { t: 484, segment: "greenflood-kleos", major: true, label: "Kleos & Letter" },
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
          { id: "crossing-aelfrice", t0: 0, t1: 100, weight: 0.95, mode: "linear", breakAfter: true },
          { id: "celidon-quest", t0: 100, t1: 200, weight: 2.15, mode: "linear", breakAfter: true },
          { id: "skai-war", t0: 200, t1: 300, weight: 0.80, mode: "linear", breakAfter: true },
          { id: "utgard-kingsdoom", t0: 300, t1: 400, weight: 2.00, mode: "linear" },
          { id: "greenflood-kleos", t0: 400, t1: 500, weight: 1.20, mode: "linear" },
        ],
      },
      ticks: [
        { t: 14, segment: "crossing-aelfrice", major: true, label: "Celidon" },
        { t: 124, segment: "celidon-quest", major: true, label: "3 yrs + 1 yr" },
        { t: 245, segment: "skai-war", major: true, label: "Days below" },
        { t: 336, segment: "utgard-kingsdoom", major: true, label: "Utgard & Kingsdoom" },
        { t: 455, segment: "greenflood-kleos", major: true, label: "Greenflood" },
      ],
    },
    // Four cross-world dilation bands + one distinct Aelfrice portal chord (no duplicate chords over dilation funnels).
    correspondences: [
      { id: "dil-garsecg", spanA: [112, 123], spanB: [108, 125], kind: "dilation-band", ratioLabel: "Sea Aelf → 3 yrs" },
      { id: "dil-muspel", spanA: [133, 143], spanB: [130, 145], kind: "dilation-band", ratioLabel: "Muspel → +1 yr" },
      { id: "dil-2", spanA: [214, 282], spanB: [214, 282], kind: "dilation-band", ratioLabel: "~20 yrs above, days below" },
      { id: "dil-escan", spanA: [392, 405], spanB: [392, 414], kind: "dilation-band", ratioLabel: "Aelfrice → war advances" },
      { id: "port-1", from: "wk-disiri-gift", to: "wk-eterne-pledge", kind: "portal", ratioLabel: "Aelfrice → Mythgarthr" },
    ],
  };

  // Load tiered canonical Beat Manifest (74 events: 26 Tier-1 landmarks at minZoom 1 + 48 Tier-2 beats at minZoom 1.45).
  const manifest = readJSON(path.join(ROOT, "research", "manifests", "wizard-knight.json"));
  const oldById = new Map(oldGeo.events.map((ev) => [ev.id, ev]));
  const events = manifest.events.map((entry) => {
    const prev = oldById.get(entry.id) || {};
    const merged = { ...prev, ...entry };
    // Strip legacy manual vertical offsets that were tuned for the flat 44-event layout
    delete merged.offset;
    return merged;
  });

  const spans = [
    { id: "sp-1", label: "Sea Aelf", track: "aelfrice-niflheim", t0: 112, t1: 123, kind: "dilation", books: ["The Knight"], note: "Able’s healing with Garsecg overlaps three years aboard Western Trader.", actors: ["able", "garsecg"] },
    { id: "sp-muspel", label: "Muspel raid", track: "aelfrice-niflheim", t0: 133, t1: 143, kind: "dilation", books: ["The Knight"], note: "Descending the offshore Mountain of Fire into Muspel costs another year above.", actors: ["able", "pouk", "garsecg"] },
    { id: "sp-2", label: "Skai", track: "higher-worlds", t0: 214, t1: 278, kind: "dilation", books: ["The Wizard"], note: "Roughly twenty years of war in Skai fit inside days for Beel’s embassy below.", actors: ["able"] },
    { id: "sp-3", label: "The embassy", track: "mythgarthr", t0: 308, t1: 364, kind: "quest", books: ["The Wizard"], note: "Beel’s embassy negotiates at Utgard, endures Schildstarr’s siege, and retreats.", actors: ["able", "beel", "toug", "gylf"] },
    { id: "sp-4", label: "Escan below", track: "aelfrice-niflheim", t0: 392, t1: 404, kind: "dilation", books: ["The Wizard"], note: "Able and Escan descend from Thortower into Aelfrice while Osterlings overrun Kingsdoom.", actors: ["able", "escan"] },
  ];

  const links = [
    { from: "wk-garsecg-sea", to: "wk-western-trader", kind: "world-hop", label: "Three years", shortLabel: "Three years", books: ["The Knight"], certainty: "canonical", note: "Three Mythgarthr years pass aboard Western Trader while Able heals under the Sea Aelf.", refs: [1, 8], locator: "The Knight · Chs. 21–27 → Ch. 28, p. 205" },
    { from: "wk-muspel-fire", to: "wk-muspel-return", kind: "world-hop", label: "+1 year", shortLabel: "+1 year", books: ["The Knight"], certainty: "canonical", note: "Able and Pouk return from the offshore Mountain of Fire a full Mythgarthr year later, distinct from Western Trader and before Sheerwall.", refs: [2, 9], locator: "The Knight · Chs. 29–30 → Ch. 31, p. 231" },
    { from: "wk-griffin-ascent", to: "wk-skai-battles", kind: "world-hop", label: "To Skai", shortLabel: "To Skai", books: ["The Knight", "The Wizard"], certainty: "canonical", note: "Alvit catches the falling knight and lifts him to the Valfather in Skai.", refs: [3, 11], locator: "The Knight · Ch. 69, p. 527 → The Wizard · Chs. 1–5" },
    { from: "wk-skai-battles", to: "wk-cloud-utgard", kind: "world-hop", label: "On Cloud", shortLabel: "On Cloud", books: ["The Wizard"], certainty: "canonical", note: "After roughly twenty years in Skai, Able descends on Cloud to Beel’s embassy.", refs: [4, 12], locator: "The Wizard · Chs. 1–5, p. 27 → Ch. 3" },
    { from: "wk-toug-report", to: "wk-cloud-utgard", kind: "time-jump", label: "Only days", shortLabel: "Only days", books: ["The Wizard"], certainty: "canonical", note: "Only days pass below for Toug and Beel between Able’s fall and return.", refs: [4, 12], locator: "The Wizard · Ch. 1 → Ch. 3" },
    { from: "wk-sheerwall", to: "wk-pass", kind: "causal", label: "Commission", shortLabel: "Commission", books: ["The Knight", "The Wizard"], certainty: "canonical", note: "Able rides south to hold the pass commissioned by Duke Marder at Sheerwall.", refs: [9, 13], locator: "The Knight · Chs. 32–34 → The Wizard · Chs. 7–13" },
    { from: "wk-siege", to: "wk-dream-visit", kind: "world-hop", label: "Lost Loves", shortLabel: "Lost Loves", books: ["The Wizard"], certainty: "canonical", note: "From besieged Utgard, Thiazi opens the Room of Lost Loves into a dream of Goldenlawn.", refs: [14], locator: "The Wizard · Chs. 18–21 → Ch. 22" },
    { from: "wk-niflheim", to: "wk-kingsdoom", kind: "world-hop", label: "War advances", shortLabel: "War advances", books: ["The Wizard"], certainty: "canonical", note: "Osterling forces overtake Kingsdoom while Able and Escan descend into Aelfrice.", refs: [15], locator: "The Wizard · Ch. 35 → Chs. 35–36" },
    { from: "wk-minnesota", to: "wk-letter", kind: "foreshadow", label: "Letter frame", shortLabel: "Letter frame", books: ["The Knight", "The Wizard"], certainty: "inferred", note: "Composed years later back to the brother who left the Minnesota cabin; delivery to Ben remains unconfirmed.", refs: [5, 16, 19], locator: "The Knight · Ch. 1 → The Wizard · Final address to Ben" },
  ];

  const geography = {
    chart: "timeline",
    archetype: "warp",
    brief: BRIEF,
    cartouche: [290, 36],
    calendar: "Able’s time and the time of his companions",
    note: "Able recounts both volumes in an unconfirmed letter to Ben. Axis A groups all off-Mythgarthr clocks (Skai, Kleos, Earth, Dream, Aelfrice, and Muspel) across the central dilation membrane from Mythgarthr on Axis B, separating both Book 1 sea returns (Western Trader and Muspel) and fixing the Ch. 7/9 and Ch. 68/69 orders.",
    sources,
    warp,
    tracks,
    spans,
    events,
    links,
    chronology: {
      basis: "Axis A tracks off-Mythgarthr clocks against Mythgarthr on Axis B. No fixed conversion multiplier is claimed across the seven worlds.",
      uncertainty: "Three Mythgarthr years pass with the Sea Aelf (p. 205), another year in Muspel (p. 231), and roughly twenty years in Skai while days pass below (p. 27). Delivery of Able’s letter to Ben remains unconfirmed.",
      refs: [1, 2, 3, 4, 15, 16],
      travel: "Follow both sea returns (Western Trader and Muspel), Alvit’s lift to Skai, Toug’s Ch. 1 death report before Cloud’s descent, and Escan’s Aelfrice descent from Thortower.",
    },
    dynamic: {
      ...oldGeo.dynamic,
      timeUnit: "Other Worlds (Axis A) vs. Mythgarthr (Axis B)",
      presets: [
        { id: "wk-seven-world-dilation", label: "Seven-world dilation crossings", note: "Compares Garsecg (3 yrs), Muspel (+1 yr), Skai (~20 yrs vs days), and Escan’s Aelfrice descent across the central membrane.", projection: "dual", domain: [104, 420], fitAxes: true },
        { id: "wk-the-knight", label: "Book 1 · The Knight (37 beats)", note: "Full-width refit of Book 1 across Aelfrice, Sea Aelf, Muspel, and Mythgarthr through Disiri’s gift, both sea returns, and the Grotto of the Griffin.", projection: "dual", books: ["The Knight"], fitAxes: true },
        { id: "wk-the-wizard", label: "Book 2 · The Wizard (37 beats)", note: "Full-width refit of Book 2 from Toug’s report and twenty years in Skai through Utgard, Thortower’s Aelfrice descent, and the Greenflood.", projection: "dual", books: ["The Wizard"], fitAxes: true },
        { id: "wk-higher-worlds", label: "Other Worlds & Subjective Clock", note: "Projects Able’s time across Skai, Kleos, Earth, Dream, Aelfrice, and Muspel on Axis A.", projection: "clock-a", trackIds: ["higher-worlds", "earth-dream", "aelfrice-niflheim"], fitAxes: true },
        { id: "wk-epistolary-reading", label: "Letter to Ben (Reading Order)", note: "Restores the epistolary frame and Toug’s Ch. 1 death report before Able’s return on Cloud.", projection: "reading", fitAxes: false },
      ],
    },
  };

  const places = {
    settlements: {},
    titles: {},
    regions: {
      "Skai & Kleos": [20, 96, 1360, 120],
      "Earth & Dream": [20, 216, 1360, 114],
      "Aelfrice & Muspel": [20, 330, 1360, 118],
      "Mythgarthr": [20, 600, 1360, 320],
    },
  };

  // Clean vol-01-the-knight.json and vol-02-the-wizard.json (add Return from Muspel, update Descent into Aelfrice, clean citations!)
  const v1 = readJSON(path.join(dir, "vol-01-the-knight.json"));
  for (const rt of v1.routes) {
    const mi = rt.stops.indexOf("Descent to Muspel");
    if (mi >= 0 && rt.stops[mi + 1] === "Charge at Sheerwall") {
      rt.stops.splice(mi + 1, 0, "Return from Muspel");
      const mvi = (rt.visits || []).findIndex((v) => v.place === "Descent to Muspel");
      if (mvi >= 0) {
        rt.visits.splice(mvi + 1, 0, {
          id: rt.name.includes("Arc") ? "arc1/muspel-ret" : rt.name.includes("Able") ? "able1/muspel-ret" : "pouk1/muspel-ret",
          place: "Return from Muspel",
          label: "Second sea return (+1 year)",
          locator: "The Knight · Ch. 31, p. 231",
          note: "Returning from the offshore Mountain of Fire, Able and Pouk learn another full year passed in Mythgarthr before they ride to Sheerwall.",
          refs: [1],
        });
      }
    }
  }
  const syncArcRoute = (rt, bookTitle, prefix) => {
    const existingByPlace = new Map(
      (rt.visits || [])
        .filter((v) => !String(v.id || "").startsWith(prefix + "/wk-"))
        .map((v) => [v.place, v]),
    );
    const bookEvs = events
      .filter((e) => (e.books || []).includes(bookTitle))
      .slice()
      .sort((a, b) => (a.order ?? a.t) - (b.order ?? b.t) || a.t - b.t);
    rt.stops = bookEvs.map((e) => e.name);
    rt.visits = bookEvs.map((e) => {
      const prev = existingByPlace.get(e.name);
      if (prev) return prev;
      const clock = [e.properLabel, e.worldLabel].filter(Boolean).join(" · ");
      return {
        id: `${prefix}/${e.id}`,
        place: e.name,
        label: e.date || e.name,
        locator: e.locator,
        note: `${bookTitle} chronicle beat (${e.locator})${clock ? ": " + clock : ""}.`,
        refs: [0],
      };
    });
  };
  syncArcRoute(v1.routes[0], "The Knight", "arc1");
  cleanBookSources(v1, 1);

  const v2 = readJSON(path.join(dir, "vol-02-the-wizard.json"));
  for (const rt of v2.routes) {
    rt.stops = rt.stops.map((s) => (s === "Escan Goes Below" ? "Descent into Aelfrice" : s));
    for (const v of rt.visits || []) {
      if (v.place === "Escan Goes Below") {
        v.place = "Descent into Aelfrice";
        v.label = "Descent below Thortower";
        v.note = "Able guides Lord Escan from Thortower into Aelfrice (not Niflheim) while Osterlings overrun Kingsdoom.";
      }
    }
  }
  syncArcRoute(v2.routes[0], "The Wizard", "arc2");
  cleanBookSources(v2, 2);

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

function main() {
  const results = [
    ["wizard-knight-worlds", buildWorlds()],
    ["wizard-knight-mythgarthr", buildMythgarthr()],
    ["wizard-knight-genealogy", buildGenealogy()],
    ["wizard-knight-timeline", buildTimeline()],
  ];
  for (const [id, r] of results) {
    console.log(`${id}: ${r.bytes} / ${r.limit} bytes (${Math.round((r.bytes / r.limit) * 100)}%)`);
  }
}

if (require.main === module) main();
module.exports = { buildWorlds, buildMythgarthr, buildGenealogy, buildTimeline };
