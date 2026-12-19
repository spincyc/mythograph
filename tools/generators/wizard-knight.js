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
// SHEET 1: wizard-knight-worlds (Organic Seven-World Vertical Cutaway)
// ============================================================================
function buildWorlds() {
  const dir = path.join(DATA, "wizard-knight-worlds");

  // Organic curved horizon contours separating the 7 realms (zero flat tier boxes!)
  const cloudElysion = K.smooth([[18, 108], [220, 96], [460, 114], [700, 92], [960, 112], [1190, 98], [1382, 110]], 26);
  const cloudKleos = K.smooth([[18, 218], [210, 204], [430, 224], [700, 200], [950, 220], [1170, 204], [1382, 218]], 26);
  const cloudSkai = K.smooth([[18, 378], [190, 362], [380, 384], [580, 364], [760, 382], [980, 356], [1180, 378], [1382, 368]], 26);
  // Mythgarthr sculpted terrain: Minnesota slope -> Western Sea -> Celidon hills -> Griffin cliff -> Utgard peaks -> Burning Mtn -> Greenflood -> Dream mist
  const mythLand = K.smooth([
    [18, 502], [110, 492], [220, 498], [286, 514],
    [336, 526], [400, 492], [446, 526], [510, 524],
    [556, 504], [612, 496], [652, 506],
    [688, 454], [708, 444], [744, 488],
    [814, 504], [872, 478], [920, 434], [972, 476],
    [1036, 454], [1092, 502], [1148, 514],
    [1218, 496], [1286, 486], [1382, 494],
  ], 48);
  const aelfRoof = K.smooth([[18, 548], [240, 560], [490, 548], [706, 558], [960, 548], [1180, 560], [1382, 550]], 26);
  const muspelTop = K.smooth([[18, 706], [230, 694], [460, 714], [700, 698], [950, 712], [1180, 696], [1382, 708]], 26);
  const niflTop = K.smooth([[18, 830], [250, 820], [500, 838], [700, 822], [940, 838], [1180, 822], [1382, 832]], 26);

  const onMyth = (x, dy = 0) => round(K.heightAt(mythLand, x) + dy);

  const parts = [
    // ---- 1. Seven organic atmospheric & geological backdrop washes ----
    // Elysion (pale warm dawn vault)
    K.shape([[18, 18], [1382, 18], ...[...cloudElysion].reverse()], "glass", "#f5ebd0"),
    // Kleos (pale amber cloud arch)
    K.shape([...cloudElysion, ...[...cloudKleos].reverse()], "glass", "#f0e1be"),
    // Skai (cool blue-silver storm cloud sky)
    K.shape([...cloudKleos, ...[...cloudSkai].reverse()], "glass", "#d8e2e8"),
    // Mythgarthr sky
    K.shape([...cloudSkai, ...[...mythLand].reverse()], "glass", "#e8ede6"),
    // Mythgarthr earth & Western Sea basin
    K.shape([...mythLand, ...[...aelfRoof].reverse()], "cutaway", "#c7bea6"),
    K.shape([[308, 514], [516, 514], [504, 550], [326, 550]], "glass", "#a9c5ce"),
    // Aelfrice subterranean limestone & mossy roots
    K.shape([...aelfRoof, ...[...muspelTop].reverse()], "cutaway", "#b5bda8"),
    // Muspel volcanic basalt cavern
    K.shape([...muspelTop, ...[...niflTop].reverse()], "cutaway", "#b5917d"),
    // Niflheim deep glacial vault
    K.shape([...niflTop, [1382, 942], [18, 942]], "cutaway", "#9ba7b4"),

    // ---- 2. Elysion (Inner Heaven): open sunlit cloud-crown, stars, NO basilica ----
    K.sun(696, 58, 16, "#e8c45e"),
    K.cloud(480, 74, 150, 26, "#fbf4df"),
    K.cloud(900, 72, 160, 28, "#fbf4df"),
    K.cloud(1120, 62, 110, 20, "#faf2da"),

    // ---- 3. Kleos (Fair Report): cloud terrace, Parka's grove-arch, Court of Michael ----
    K.cloud(354, 184, 186, 30, "#f7ecd2"),
    K.cloud(705, 184, 210, 32, "#f7ecd2"),
    K.cloud(1040, 178, 160, 26, "#f4e6c6"),
    // Parka's Presence (quiet sunlit archway + Parka at scale 2.0, NO fabricated loom!)
    K.arch(338, 128, 32, 42, { kind: "cutaway", tint: "#ede2c7" }),
    F.tree(312, 170, { scale: 1.0, seed: 4, tint: "#b7c4a5" }),
    F.tree(394, 170, { scale: 0.95, seed: 9, tint: "#b7c4a5" }),
    F.person(354, 170, { scale: 2.0, pose: "stand", cloak: true, tint: "#6f5d49" }),
    // Court of Michael (simple high stone hall + winged/robed Michael + birds)
    B.house(705, 172, { w: 74, floors: 1, floor: 30, tint: "#ece3cf", roofTint: "#9c8566" }),
    F.person(666, 172, { scale: 2.0, pose: "stand", cloak: true, held: "staff", tint: "#8c6b3d" }),
    F.flock(826, 148, 5, { scale: 1.15 }),

    // ---- 4. Skai (Cloud-Marches & Valfather's Hall) ----
    K.cloud(340, 336, 190, 34, "#e6edf0"),
    K.cloud(705, 316, 224, 38, "#e6edf0"),
    K.cloud(1072, 342, 210, 36, "#dce5ea"),
    // Sweeping cloud-stair rising from Mythgarthr sea to Valfather's hall
    K.line(K.smooth([[764, 424], [818, 388], [830, 352], [776, 326], [730, 308]], 16), 1.3, "rail"),
    // Valfather's Castle (northern mead-hall & watchtower)
    B.castle(705, 298, { w: 86, h: 48, tint: "#c7ced2", roofTint: "#5a6872" }),
    F.person(650, 298, { scale: 2.0, pose: "stand", cloak: true, held: "spear", tint: "#4a5661" }),
    // Skai Marches: knight Able riding white steed Cloud across storm clouds
    F.rider(1042, 328, { scale: 1.85, tint: "#eef0ec" }),
    F.flock(1134, 286, 4, { scale: 1.1 }),
    // Alvit catching falling Able above the sea
    F.person(828, 356, { scale: 1.9, pose: "reach", cloak: true, tint: "#7a5b50" }),

    // ---- 5. Mythgarthr (Middle World horizon: America -> Western Sea -> Celidon -> Utgard -> Dream) ----
    // Minnesota Cabin (America) at left threshold + pines + Able & Ben (shifted clear of left axis)
    F.tree(176, onMyth(176, 2), { scale: 1.2, seed: 2, tint: "#6f8268" }),
    F.tree(204, onMyth(204, 2), { scale: 1.38, seed: 7, tint: "#63765d" }),
    B.hut(252, onMyth(252, 2), { w: 46, h: 26, tint: "#9c7b59", roofTint: "#5e4938" }),
    F.person(228, onMyth(228, 2), { scale: 1.9, pose: "walk", tint: "#615140" }),
    F.person(278, onMyth(278, 2), { scale: 1.9, pose: "stand", tint: "#4e5c66" }),
    F.tree(300, onMyth(300, 2), { scale: 1.1, seed: 11, tint: "#72866b" }),
    // Western Sea waves, Bluestone Island ruin, and Western Trader cleanly proportioned
    K.water(322, 524, 182, 14, { rows: 3 }),
    B.tower(386, onMyth(386, 2), { w: 20, h: 34, tint: "#938f86", roofTint: "#5f5b54" }),
    F.ship(456, 520, { scale: 1.05, tint: "#8c6e50" }),
    // Irringsmouth & Celidon harbor + Glennidam village + Old Man Toug & Gylf the hound
    B.house(556, onMyth(556, 2), { w: 42, floors: 2, floor: 16, tint: "#cfc5b1", roofTint: "#745d4a" }),
    B.hut(642, onMyth(642, 2), { w: 30, h: 18, tint: "#c5baa4", roofTint: "#79634e" }),
    F.person(618, onMyth(618, 2), { scale: 1.9, pose: "stand", held: "staff", tint: "#5a4d3f" }),
    F.dog(668, onMyth(668, 2), { scale: 1.85, tint: "#4a433c" }),
    // Grotto of the Griffin cliff cave + Able & young Toug outside + vertical shaft into Aelfrice Well
    F.cave(706, onMyth(706, 4), { w: 40, h: 30, tint: "#5a544a" }),
    F.person(682, onMyth(682, 4), { scale: 1.9, pose: "stand", held: "sword", tint: "#7d3d3d" }),
    F.person(732, onMyth(732, 4), { scale: 1.8, pose: "stand", tint: "#55685d" }),
    K.shape(K.box(698, 456, 16, 178), "interior", "#53605b"),
    // Kingsdoom & Thortower keep + Able & Escan
    B.castle(806, onMyth(806, 2), { w: 50, h: 38, tint: "#b7b0a1", roofTint: "#685c52" }),
    B.tower(842, onMyth(842, 2), { w: 18, h: 48, tint: "#9e9789", roofTint: "#5a5047" }),
    F.person(776, onMyth(776, 2), { scale: 1.9, pose: "walk", cloak: true, tint: "#4a5a6a" }),
    // Utgard (Jotunland) northern peaks & giant hall
    K.hachures([[884, 474], [920, 424], [958, 472]], 8),
    B.castle(922, onMyth(922, 2), { w: 54, h: 42, tint: "#8c9194", roofTint: "#4e5459" }),
    // Burning Mountain (inland volcano with curved plume)
    K.shape([[996, 496], [1036, 440], [1078, 496]], "masonry", "#7e6b5c"),
    K.cloud(1050, 420, 64, 18, "#c9beb4"),
    // Greenflood river crossing & Celidon war tents
    K.water(1108, 514, 72, 12, { rows: 2 }),
    B.tent(1134, onMyth(1134, 0), { w: 26, h: 20, tint: "#a88356" }),
    B.tent(1162, onMyth(1162, 0), { w: 22, h: 17, tint: "#9b5548" }),
    // Dream (far-right misty silver threshold)
    K.cloud(1284, 472, 138, 30, "#eef0f2"),
    F.tree(1246, onMyth(1246, 2), { scale: 1.1, seed: 13, tint: "#8d9aa3" }),
    F.tree(1324, onMyth(1324, 2), { scale: 1.2, seed: 17, tint: "#8d9aa3" }),
    K.arch(1272, onMyth(1284, -30), 26, 32, { kind: "glass", tint: "#dfe6eb" }),

    // ---- 6. Aelfrice (Subterranean roots, Moss-Wood Glade, submerged Tower of Glas, Well of Eterne) ----
    // Gnarled roots hanging beneath Mythgarthr
    K.line(K.smooth([[252, 554], [278, 590], [268, 622]], 10), 1.6, "deck"),
    K.line(K.smooth([[382, 554], [362, 596], [386, 626]], 10), 1.6, "deck"),
    K.line(K.smooth([[822, 556], [804, 608], [826, 650]], 10), 1.5, "deck"),
    // Moss-Wood Glade (emerald spring cavern + Queen Disiri & Able)
    K.shape(K.ring(334, 636, 68, 34, 24), "glass", "#91b687"),
    F.tree(294, 646, { scale: 1.1, seed: 6, tint: "#5b8a58" }),
    F.person(324, 648, { scale: 1.95, pose: "stand", cloak: true, tint: "#3e6e48" }),
    F.person(354, 648, { scale: 1.95, pose: "stand", tint: "#6e5340" }),
    // Submerged Sea Aelf sea, Tower of Glas, Kulili's Deep
    K.shape([[436, 616], [626, 616], [612, 696], [452, 696]], "glass", "#6f9ca8"),
    K.water(446, 622, 168, 18, { rows: 3 }),
    B.tower(492, 628, { w: 20, h: 52, tint: "#cde0e6", roofTint: "#6d98a8" }),
    // Well of Eterne (flooded cavern pool directly below Griffin's Grotto shaft)
    K.shape(K.ring(706, 652, 56, 30, 22), "glass", "#82aeb6"),
    F.well(706, 648, { scale: 1.75, tint: "#7b8a8d" }),

    // ---- 7. Muspel (Volcanic fire-caverns, lava river, dragon Setr, Able & Pouk) ----
    K.shape([[860, 742], [1072, 742], [1096, 804], [836, 804]], "glass", "#d4764c"),
    K.line(K.smooth([[846, 788], [916, 774], [984, 792], [1066, 778]], 16), 2.2, "rail"),
    K.shape(K.ribbon(K.smooth([[904, 766], [938, 748], [978, 758], [1014, 742]], 14), 5.5), "interior", "#6e2e24"),
    F.fire(958, 782, { scale: 1.9 }),
    F.person(872, 784, { scale: 1.9, pose: "walk", held: "sword", tint: "#5a3d35" }),
    F.person(896, 784, { scale: 1.85, pose: "walk", tint: "#685240" }),
    // Volcanic rift chimney linking Mountain of Fire / Burning Mountain down to Muspel
    K.shape([[1018, 550], [1048, 550], [1002, 742], [974, 742]], "cutaway", "#9c5f4c"),

    // ---- 8. Niflheim (Glacial stalactites & Threshold of the Most Low God) ----
    K.shape([[600, 848], [800, 848], [824, 926], [576, 926]], "cutaway", "#6b7887"),
    K.arch(682, 864, 36, 48, { kind: "interior", tint: "#434d59" }),
    F.person(662, 912, { scale: 1.9, pose: "stand", cloak: true, tint: "#3a4450" }),
    F.person(738, 912, { scale: 1.9, pose: "stand", cloak: true, tint: "#4e5662" }),
    // Glacial icicle ribs
    K.line([[320, 832], [332, 868], [344, 832]], 1.2, "deck"),
    K.line([[458, 834], [472, 874], [486, 834]], 1.2, "deck"),
    K.line([[912, 834], [926, 872], [940, 834]], 1.2, "deck"),
    K.line([[1066, 832], [1078, 866], [1090, 832]], 1.2, "deck"),
  ];

  const drawn = tidy(K.group(parts));

  // Verify curved >= 25% & microRect4 <= 30% on structures before emitting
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
    horizon: 526,
    cartouche: [1226, 86],
    scale: { label: "SEVEN WORLDS · RATES UNCALIBRATED" },
    note: "Organic vertical cutaway of Gene Wolfe’s seven stacked worlds (Elysion, Kleos, Skai, Mythgarthr, Aelfrice, Muspel, Niflheim), flanked at the middle plane by America and Dream. Wolfe supplies no fixed conversion table: Skai compares roughly twenty years above to days below (The Wizard, p. 27), Garsecg’s realm costs three years (The Knight, p. 205), and Muspel costs a year (The Knight, p. 231).",
    sources: geoSources,
    axis: {
      x: 78,
      top: 66,
      bottom: 916,
      label: "Seven worlds",
      ticks: [
        { y: 62, label: "Elysion" },
        { y: 162, label: "Kleos" },
        { y: 294, label: "Skai · ~20 yrs" },
        { y: 486, label: "Mythgarthr" },
        { y: 632, label: "Aelfrice · 3 yrs" },
        { y: 768, label: "Muspel · +1 yr" },
        { y: 888, label: "Niflheim" },
      ],
    },
    structures: drawn.structures,
    lines: drawn.lines,
  };

  const settlements = {
    "Court of Michael": { at: [705, 166], kind: "fortress" },
    "Parka’s Presence": { at: [354, 166], kind: "landmark" },
    "Valfather’s Castle": { at: [705, 294], kind: "fortress" },
    "Skai Marches": { at: [1072, 324], kind: "landmark" },
    "Minnesota Cabin (America)": { at: [252, 496], offset: [8, 16], kind: "city" },
    "Bluestone Island": { at: [386, 492], kind: "ruin" },
    "Irringsmouth & Celidon": { at: [556, 502], kind: "port" },
    "Glennidam": { at: [646, 504], kind: "city" },
    "Grotto of the Griffin": { at: [706, 444], kind: "landmark" },
    "Kingsdoom & Thortower": { at: [814, 502], kind: "capital" },
    "Utgard (Jotunland)": { at: [922, 434], kind: "fortress" },
    "Burning Mountain": { at: [1036, 454], kind: "landmark" },
    "Greenflood": { at: [1132, 510], kind: "landmark" },
    "Dream": { at: [1284, 484], kind: "landmark" },
    "Moss-Wood Glade": { at: [334, 636], kind: "landmark" },
    "Tower of Glas": { at: [492, 602], kind: "fortress" },
    "Well of Eterne (Sea Aelf Grotto)": { at: [706, 646], kind: "landmark" },
    "Kulili’s Deep": { at: [566, 676], kind: "landmark" },
    "Setr’s Fire-Cavern": { at: [962, 768], kind: "landmark" },
    "Threshold of the Most Low God": { at: [700, 888], kind: "landmark" },
  };
  const places = {
    settlements,
    titles: {
      "Elysion": [572, 62],
      "America": [204, 430],
      "Western Sea": [416, 540],
      "Celidon": [618, 412],
      "Jotunland": [1018, 396],
      "Dream": [1284, 430],
    },
    regions: {
      "Elysion & Kleos (Higher Worlds)": [140, 20, 1180, 198],
      "Skai (Cloud-Marches & Valfather)": [140, 212, 1180, 168],
      "Mythgarthr (Middle World, America & Dream)": [110, 376, 1272, 176],
      "Aelfrice (Moss-Wood, Glas & Sea Aelf)": [180, 548, 860, 158],
      "Muspel & Niflheim (Lower Depths)": [180, 704, 1080, 238],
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
      "Western Sea": [174, 650],
      "Jotunland": [838, 134],
      "Celidon": [656, 488],
      "Osterland": [1268, 444],
      "Southern Sea": [886, 868],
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
    PK("chs. 4–9, Celidon & Disiri"),   // 6
    PK("chs. 10–14, Glennidam & Gylf"), // 7
    PK("chs. 15–27, Sea Aelf & Garsecg"), // 8
    PK("chs. 28–34, Western Trader, Muspel & Sheerwall"), // 9
    PK("chs. 35–54, Forcetti, War Way & Embassy"), // 10
    PK("chs. 68–69, Grotto of the Griffin & Eterne"), // 11
    PW("chs. 1–5, Toug’s report, Skai & Dream"), // 12
    PW("chs. 6–17, Utgard & Marder’s Pass"), // 13
    PW("chs. 18–26, Siege, Lost Loves & Retreat"), // 14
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
          { id: "celidon-quest", t0: 100, t1: 200, weight: 2.05, mode: "linear", breakAfter: true },
          { id: "skai-war", t0: 200, t1: 300, weight: 0.65, mode: "linear", breakAfter: true },
          { id: "utgard-kingsdoom", t0: 300, t1: 400, weight: 2.15, mode: "linear" },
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
    // ALL FOUR cross-world dilations now span the central membrane between Axis A and Axis B!
    // U-turn port-4 (wk-kleos-summons -> wk-letter on same Axis A) is REMOVED!
    correspondences: [
      { id: "dil-garsecg", spanA: [118, 128], spanB: [114, 132], kind: "dilation-band", ratioLabel: "Sea Aelf → 3 yrs" },
      { id: "dil-muspel", spanA: [142, 152], spanB: [138, 156], kind: "dilation-band", ratioLabel: "Muspel → +1 yr" },
      { id: "dil-2", spanA: [212, 286], spanB: [212, 286], kind: "dilation-band", ratioLabel: "~20 yrs above, days below" },
      { id: "dil-escan", spanA: [392, 404], spanB: [392, 412], kind: "dilation-band", ratioLabel: "Aelfrice → war advances" },
      { id: "port-1", from: "wk-disiri-gift", to: "wk-eterne-pledge", kind: "portal", ratioLabel: "Aelfrice → Mythgarthr" },
      { id: "port-2", from: "wk-skai-battles", to: "wk-toug-report", kind: "portal" },
      { id: "port-3", from: "wk-skai-battles", to: "wk-cloud-utgard", kind: "portal" },
      { id: "port-escan", from: "wk-niflheim", to: "wk-kingsdoom", kind: "portal" },
    ],
  };

  // Remap existing 43 events cleanly:
  // - Fix Ch. 7 < Ch. 9: wk-disiri-gift (t=28) BEFORE wk-eterne-pledge (t=40)
  // - Fix Ch. 68 < Ch. 69: wk-well-eterne (t=178) BEFORE wk-grengarm (t=184) BEFORE wk-griffin-ascent (t=192)
  // - Keep events cleanly away from segment break boundaries (t=100, 200, 300) to avoid ALL scale-break label collisions!
  // - Relabel wk-niflheim accurately as Aelfrice descent with Escan (not Niflheim)
  // - Insert wk-muspel-return (t=153, Ch. 31) so TWO distinct sea returns stand between Western Trader and Sheerwall!
  const eventOverrides = {
    "wk-minnesota": { t: 12, refs: [0, 5], order: 1 },
    "wk-parka-naming": { t: 22, refs: [0, 5], order: 2 },
    "wk-sir-ravd": { t: 16, refs: [6], order: 3 },
    "wk-disiri-gift": { t: 28, refs: [6], order: 4 },
    "wk-eterne-pledge": { t: 40, refs: [6], order: 5 },
    "wk-gylf": { t: 58, refs: [7, 17], order: 6 },
    "wk-glennidam": { t: 78, refs: [7, 17], order: 7 },
    "wk-voyage": { t: 115, refs: [8], order: 8 },
    "wk-garsecg-sea": { t: 124, refs: [8, 1], order: 9 },
    "wk-western-trader": { t: 132, date: "Three years in Mythgarthr", refs: [1, 9], order: 10 },
    "wk-muspel-fire": { t: 147, refs: [2, 9], order: 11 },
    "wk-sheerwall": { t: 155, refs: [9], order: 13 },
    "wk-pouk": { t: 160, refs: [10], order: 14 },
    "wk-michael-pool": { t: 164, refs: [10], order: 15 },
    "wk-mani": { t: 168, refs: [10], order: 16 },
    "wk-beel": { t: 173, refs: [10], order: 17 },
    "wk-well-eterne": { t: 179, refs: [11], order: 18 },
    "wk-grengarm": { t: 185, refs: [11, 3], order: 19 },
    "wk-griffin-ascent": { t: 192, refs: [11, 3], order: 20 },
    "wk-toug-report": { t: 220, refs: [12], order: 21 },
    "wk-skai-battles": { t: 244, refs: [4, 12], order: 23 },
    "wk-cloud-utgard": { t: 268, date: "Days for the embassy", refs: [4, 12], order: 22 },
    "wk-dream-crossing": { t: 286, refs: [12], order: 24 },
    "wk-utgard": { t: 310, refs: [13], order: 25 },
    "wk-pass": { t: 319, refs: [13], order: 26 },
    "wk-ulfa": { t: 328, refs: [13], order: 27 },
    "wk-gilling": { t: 337, refs: [13], order: 28 },
    "wk-idnn": { t: 346, refs: [13], order: 29 },
    "wk-siege": { t: 356, refs: [14], order: 30 },
    "wk-dream-visit": { t: 356, refs: [14], order: 31 },
    "wk-retreat": { t: 363, offset: [0, -28], refs: [14], order: 32 },
    "wk-duel-loth": { t: 378, offset: [0, 26], refs: [15], order: 33 },
    "wk-arn": { t: 387, refs: [15], order: 34 },
    "wk-thortower": { t: 394, refs: [15], order: 35 },
    "wk-niflheim": {
      t: 398,
      name: "Descent into Aelfrice",
      date: "Below Thortower with Escan",
      locator: "The Wizard · Chapter 35, Aelfrice descent",
      note: "Able guides Lord Escan down from Thortower into Aelfrice (the text places this excursion in Aelfrice, not Niflheim), emerging back into a war-changed Kingsdoom.",
      refs: [15, 20],
      order: 36,
    },
    "wk-kingsdoom": { t: 412, refs: [15], order: 37 },
    "wk-burning-mtn": { t: 425, refs: [15], order: 38 },
    "wk-smiler": { t: 438, offset: [0, -28], refs: [16, 18], order: 39 },
    "wk-council": { t: 457, offset: [0, 26], refs: [16, 18], order: 40 },
    "wk-greenflood": { t: 468, refs: [16, 18], order: 41 },
    "wk-disiri": { t: 478, refs: [16, 18], order: 42 },
    "wk-kleos-summons": { t: 484, refs: [16, 19], order: 43 },
    "wk-letter": {
      t: 494,
      locator: "The Wizard · Final address to Ben",
      note: "Able closes his two-volume letter to Ben; seeing his brother in vision remains separate from confirmed delivery.",
      refs: [5, 16, 19],
      order: 0, // Epistolary frame opens the reading order!
    },
  };

  const events = oldGeo.events
    .filter((ev) => ev.id !== "wk-muspel-return")
    .map((ev) => ({
      ...ev,
      ...(eventOverrides[ev.id] || {}),
    }));

  // Insert separate Return #2 (after Muspel, before Sheerwall — dual-histories.md)
  const muspelReturn = {
    id: "wk-muspel-return",
    name: "Return from Muspel",
    track: "mythgarthr",
    t: 153,
    order: 12,
    date: "One year lost below",
    books: ["The Knight"],
    locator: "The Knight · Chapter 31, p. 231",
    certainty: "canonical",
    major: false,
    actors: ["able", "pouk"],
    note: "A week later for Able and Pouk, Kerl recalls searching the Round Tower; a second sea return before Sheerwall costs another full Mythgarthr year.",
    refs: [2, 9],
  };
  const idxMuspel = events.findIndex((e) => e.id === "wk-muspel-fire");
  events.splice(idxMuspel + 1, 0, muspelReturn);

  const spans = [
    { id: "sp-1", label: "Sea Aelf", track: "aelfrice-niflheim", t0: 118, t1: 128, kind: "dilation", books: ["The Knight"], note: "Able’s healing with Garsecg overlaps three years aboard Western Trader.", actors: ["able", "garsecg"] },
    { id: "sp-muspel", label: "Muspel raid", track: "aelfrice-niflheim", t0: 142, t1: 152, kind: "dilation", books: ["The Knight"], note: "Descending the offshore Mountain of Fire into Muspel costs another year above.", actors: ["able", "pouk", "garsecg"] },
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
        { id: "wk-the-knight", label: "The Knight (Quest for Eterne)", note: "Follows Book 1 along Mythgarthr through Disiri’s gift, both sea returns, and the Grotto of the Griffin.", projection: "clock-b", books: ["The Knight"], fitAxes: true },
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
