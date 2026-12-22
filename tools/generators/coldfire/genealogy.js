// Sheet 2: coldfire-genealogy (Twelve-Century Lineages, Pacts & Iezu Tree)
// Clean-slate Cold-Room generator derived exclusively from the 170-unit five-volume extraction
// (Nightborn: Coldfire Rising, Dominion, Black Sun Rising, When True Night Falls, Crown of Shadows).
// Defines 44 figures across 4 full-width horizontal bands, 3 family unions, 6 stepped solid anchors,
// 100% zoom-1 visible ties (0 hidden edges, 0 crossings, 0 card/annotation piercings, 0 orphans,
// 0 perimeter detours, 1 connected web), 2 engraved masthead vignettes, 2 open-pocket annotations,
// 5 focused presets, and 5 per-volume companion books with validated cross-sheet deep links.
"use strict";

const fs = require("fs");
const path = require("path");
const { round } = require("../../kit/shapes");
const { weigh } = require("../../kit/write");
const {
  ROOT,
  BRIEF,
  TITLE,
  AUTHOR,
  CATEGORY,
  COMPANION,
  EXPECTED_BOOKS,
  CITE,
  IDS,
  resolveSheetDir,
  writeJSON,
  writeStage,
  curly,
  sourceTable,
} = require("./common");

function buildGenealogy(outBase) {
  const dir = resolveSheetDir(IDS.sheets.genealogy, outBase);
  const genealogy = require(path.join(ROOT, "atlas/render/genealogy.js"));
  const { cardRect } = genealogy;

  const st = sourceTable();

  // Five cohesive Coldfire house hues carried on card accents and solid focal anchors.
  const houses = [
    { id: "colony", name: "Colony founders (Year 1–2)", color: "#286b82" },
    { id: "tarrant", name: "House Tarrant of Merentha", color: "#8f2d38" },
    { id: "church", name: "Church and western companions", color: "#9c6816" },
    { id: "rakh", name: "Rakh, eastern and southern realms", color: "#2c7250" },
    { id: "iezu", name: "The Unnamed and Iezu brood", color: "#5a3d7a" },
  ];

  // Four full-width horizontal bands across x = 20..1380, y = 66..900 (masthead y = 14..60; key y = 922..944).
  const bandSpecs = [
    {
      id: "colony",
      label: "Colony founders (Year 1–2 A.S.)",
      left: 20,
      right: 1380,
      top: 66,
      bottom: 184,
      kind: "era",
    },
    {
      id: "tarrant",
      label: "House Tarrant of Merentha (347–1248 A.S.)",
      left: 20,
      right: 1380,
      top: 190,
      bottom: 422,
      kind: "house",
    },
    {
      id: "realms",
      label: "Church, companions and three-continent cast",
      left: 20,
      right: 1380,
      top: 428,
      bottom: 744,
      kind: "realm",
    },
    {
      id: "powers",
      label: "The Unnamed and Iezu brood",
      left: 20,
      right: 1380,
      top: 750,
      bottom: 900,
      kind: "realm",
    },
  ];

  // 44 cast cards (all 41 required IDS.nodes + 3 grounding cast: Faux-Julian, Tia Reyes, Gresham Alder).
  // Exactly 6 stepped solid anchors: Gerald Tarrant (15), Damien Vryce (15), Patriarch Jaxom IV (14),
  // The Unnamed (14), Ciani of Faraday (13), and Hesseth sa-Restrath (13).
  const NODE_SPECS = [
    // ── Band 1 (y = 144): Colony Founders (Year 1–2 A.S.) — 10 cards ──
    {
      id: "faux-julian", house: "colony", name: "Faux-Julian", epithet: "Dark-Fae boy mimic",
      era: "Year 1 A.S.", eraOrder: 1, locator: "NB Ch. 10–11, pp. 117–126",
      note: "Predatory nocturnal apparition mimicking Leon Case’s dead son to drain his life on Day 7; driven off by Annalise Perez and kept distinct from living Julian.",
      sources: [CITE.NB_10, CITE.NB_11],
      at: [74, 144], generation: 0,
    },
    {
      id: "julian-case", house: "colony", name: "Julian Case", epithet: "Leo’s late Earth son",
      era: "Pre-Landing", eraOrder: 1, locator: "NB Ch. 2, p. 25; Ch. 20, p. 209",
      note: "Leon Case’s young son killed on Earth when a derailed train struck 432 Madison; Leo’s grief over his death powers Erna’s early mimic terror and final gate vow.",
      sources: [CITE.NB_02, CITE.NB_20, CITE.NB_22],
      at: [198, 144], generation: 0,
    },
    {
      id: "leon-case", house: "colony", name: "Leon Case", epithet: "1st Commander · Day 17",
      major: true, era: "Year 1 A.S.", eraOrder: 1, locator: "NB Ch. 1–22; B2 Prologue",
      aliases: ["Leo Case", "Leonid Case", "Colony Commander"],
      note: "First Colony Commander who names Erna, executes Ian Casca on Day 13, and gives his own arterial blood at the Southern Gate on Day 17 to empower camp wards.",
      sources: [CITE.NB_01, CITE.NB_03, CITE.NB_17, CITE.NB_22, CITE.B2_PRO],
      at: [322, 144], generation: 0,
    },
    {
      id: "tia-reyes", house: "colony", name: "Tia Reyes", epithet: "Geologist · Day 2 death",
      era: "Year 1 A.S.", eraOrder: 1, locator: "NB Ch. 1–5, pp. 18–55",
      note: "Colony geologist grieving her stasis-lost partner; slain in the southwest woods by a phantom infant horror in Erna’s first fatal Nightborn attack.",
      sources: [CITE.NB_01, CITE.NB_03, CITE.NB_04, CITE.NB_05],
      at: [452, 144], generation: 0,
    },
    {
      id: "annalise-perez", house: "colony", name: "Annalise Perez", epithet: "Chief medic · Leo’s love",
      major: true, era: "Year 1 A.S.", eraOrder: 1, locator: "NB Ch. 1–22; B2 Prologue",
      aliases: ["Lise Perez"],
      note: "Chief medical officer who rescues Leo from Faux-Julian, cultures penicillin on Erna, shares Leo’s brief love, and guards the colony’s genetic records.",
      sources: [CITE.NB_01, CITE.NB_11, CITE.NB_20, CITE.NB_22, CITE.B2_PRO],
      at: [580, 144], generation: 0,
    },
    {
      id: "danika-lin", house: "colony", name: "Danika Lin", epithet: "Chaplain · 1st sanctuary",
      era: "Year 1 A.S.", eraOrder: 1, locator: "NB Ch. 1, 13, 18–22",
      aliases: ["Dani Lin"],
      note: "Non-sectarian colony chaplain who builds Erna’s first chapel tent, adapts Psalm 121 against nightborn terrors, and holds interim command after Leo’s death.",
      sources: [CITE.NB_01, CITE.NB_13, CITE.NB_18, CITE.NB_22],
      at: [706, 144], generation: 0,
    },
    {
      id: "ian-casca", house: "colony", name: "Ian Casca", epithet: "Botanist · Day 13 blast",
      major: true, era: "Year 1 A.S.", eraOrder: 1, locator: "NB Ch. 1–17; B1 Ch. 21; B3 Ch. 42",
      aliases: ["Chief Botanist", "Casca"],
      note: "Colony botanist who coins the term fae, destroys the Landing Module on Day 13 to set Erna’s Sacrifice Pattern, is shot by Leo, and lends his name to moon Casca.",
      sources: [CITE.NB_10, CITE.NB_17, CITE.B1_21, CITE.B2_PRO, CITE.B3_42],
      at: [834, 144], generation: 0,
    },
    {
      id: "angela-carmelo", house: "colony", name: "Dr. Angela Carmelo", epithet: "2nd Commander · wards",
      major: true, era: "Year 1–2 A.S.", eraOrder: 1, locator: "NB Ch. 10–23 & Epilogue",
      aliases: ["Angie Carmelo", "Second Colony Commander"],
      note: "Applied symbologist who tutors Ian Casca in bark sigils, paints Erna’s first blood-wards on Day 14, and leads the colony until Year 2 elections.",
      sources: [CITE.NB_10, CITE.NB_12, CITE.NB_19, CITE.NB_23, CITE.NB_EPI],
      at: [984, 144], generation: 0,
    },
    {
      id: "sky-rachkovsky", house: "colony", name: "Anton “Sky” Rachkovsky", epithet: "Elected Year 2 leader",
      era: "Year 1–2 A.S.", eraOrder: 1, locator: "NB Ch. 6, 14, 22 & Epilogue",
      aliases: ["Sky Rachkovsky"],
      note: "Team Paleo hunter with uncanny sway over native prey who wins Erna’s first free six-candidate election at the end of Year 2.",
      sources: [CITE.NB_06, CITE.NB_14, CITE.NB_EPI],
      at: [1152, 144], generation: 0,
    },
    {
      id: "pravida-rakhi", house: "colony", name: "Pravida Rakhi", epithet: "Xenobiologist · 41 A.S.",
      major: true, era: "Year 1–41 A.S.", eraSpan: [1, 2], locator: "NB Ch. 1–Epilogue; B1 Ch. 12, p. 104",
      aliases: ["Pravda Rakhi"],
      note: "Colony xenobiologist who tracks the first forest watcher in Year 2 and in 41 A.S. proclaims rakh Erna’s highest native species, sparking humanoid rakh evolution.",
      sources: [CITE.NB_01, CITE.NB_04, CITE.NB_EPI, CITE.B1_12],
      at: [1306, 144], generation: 0,
    },

    // ── Band 2 (Row 2a y = 266, Row 2b y = 374): House Tarrant of Merentha (~347–1248 A.S.) — 11 cards ──
    {
      id: "gerald-tarrant", house: "tarrant", name: "Gerald Tarrant", epithet: "Prophet · Hunter · Shaitan",
      major: true, solid: true, size: 15, w: 176,
      era: "347–1248 A.S.", eraSpan: [2, 6], locator: "B1 Pro., Ch. 25; DOM; B2 Ch. 49; B3 Ch. 36–40",
      aliases: ["First Neocount of Merentha", "The Prophet", "The Hunter"],
      forms: [
        { name: "Neocount & Prophet", kind: "title", certainty: "canonical", refs: st.refs([CITE.B1_PRO, CITE.B1_25]), context: "Mortal lord of Merentha and erased founder of the Church of the Unification.", eraOrder: 2 },
        { name: "Hunter of the Forest", kind: "alias", certainty: "canonical", refs: st.refs([CITE.DOM, CITE.B1_21, CITE.B1_25]), context: "Fear-feeding master of the Forbidden Forest under a nine-century compact.", eraOrder: 3 },
        { name: "Shaitan Sacrifice", kind: "transformation", certainty: "canonical", refs: st.refs([CITE.B3_36, CITE.B3_38]), context: "Voluntary self-sacrifice on Mount Shaitan defeating Calesta and rewriting Erna’s fae.", eraOrder: 6 },
      ],
      note: "First Neocount of Merentha and erased Church Prophet who trades his family for nine centuries of undeath, breaks his pact saving Mercia, and binds Calesta on Shaitan.",
      sources: [CITE.B1_PRO, CITE.B1_25, CITE.DOM, CITE.B2_49, CITE.B3_36, CITE.B3_38, CITE.B3_40],
      at: [436, 274], generation: 1,
    },
    {
      id: "almea-tarrant", house: "tarrant", name: "Almea Tarrant", epithet: "Wife · sacrificed ~347",
      era: "~347 A.S.", eraOrder: 2, locator: "B1 Prologue, p. 11; B1 Epi.; B3 Ch. 12, 36",
      note: "Devoted wife of the First Neocount murdered slowly on his Merentha worktable to seal his compact; kept separate from the later Shaitan shadow echo.",
      sources: [CITE.B1_PRO, CITE.B1_EPI, CITE.B3_12, CITE.B3_36],
      at: [676, 274], generation: 1,
    },
    {
      id: "gresham-alder", house: "tarrant", name: "Gresham Alder", epithet: "Silversmith · Nari’s mentor",
      era: "1246–1248 A.S.", eraSpan: [4, 6], locator: "B1 Ch. 3, p. 42; B3 Ch. 5, 20, 30",
      note: "Master silversmith in Jaggonath who mentors Narilka like a daughter and fills Andrys Tarrant’s commission for replica Merentha regalia.",
      sources: [CITE.B1_03, CITE.B3_05, CITE.B3_20, CITE.B3_30],
      at: [1062, 274], generation: 1,
    },
    {
      id: "amoril", house: "tarrant", name: "Amoril", epithet: "613 oath · Forest steward",
      major: true, era: "613–1248 A.S.", eraSpan: [3, 6], locator: "DOM Year 613; B1 Epi.; B3 Ch. 3, 12, 39",
      aliases: ["The albino", "Pale Forest servant"],
      note: "Vain albino sorcerer restored from white-wolf form by Tarrant in 613 under a blood-marked oath; later sells Tarrant’s trace blood to The Unnamed and dies at the keep.",
      sources: [CITE.DOM, CITE.B1_EPI, CITE.B3_03, CITE.B3_12, CITE.B3_39],
      at: [1262, 274], generation: 1,
    },
    {
      id: "black-ridge-stranger", house: "tarrant", name: "Unnamed Stranger", epithet: "Black Ridge marksman",
      era: "1248 A.S.", eraOrder: 6, locator: "B3 Ch. 45, pp. 491–495",
      aliases: ["Dark-eyed stranger"],
      note: "Ancient-eyed marksman at Black Ridge Pass who explains the identity-suicide loophole to Damien and repeats Tarrant’s failed ash-flicking reflex without giving his name.",
      sources: [CITE.B3_45],
      at: [110, 374], generation: 1,
    },
    {
      id: "riven-forrest", house: "tarrant", name: "Riven Forrest", epithet: "Hunt Shoppe tracker",
      era: "1248 A.S.", eraOrder: 6, locator: "B3 Ch. 44, pp. 481–486",
      note: "Extralegal Jaggonath tracker who drinks body-warmed blood, harmonizes with human terror, and raises his cup to a portrait of the Hunter whispering “Dad.”",
      sources: [CITE.B3_44],
      at: [256, 374], generation: 1,
    },
    {
      id: "tory-alix", house: "tarrant", name: "Tory & Alix", epithet: "Slain children · ~347",
      era: "~347 A.S.", eraOrder: 2, locator: "B1 Prologue, p. 12; B3 Ch. 12, p. 140",
      note: "Nine-year-old son Tory and five-year-old daughter Alix, sacrificed beside their mother Almea in Merentha’s cavern when Gerald sealed his nine-century compact.",
      sources: [CITE.B1_PRO, CITE.B3_12],
      at: [524, 374], generation: 1,
    },
    {
      id: "eric-tarrant", house: "tarrant", name: "Eric Tarrant", epithet: "11-yr surviving heir",
      era: "~347 A.S.", eraOrder: 2, locator: "B1 Prologue, p. 12; B2 Ch. 31; B3 Ch. 9",
      note: "Eleven-year-old eldest son staying at a neighbor’s estate during the slaughter; returns to slash his father’s portrait and founds ten centuries of Merentha heirs.",
      sources: [CITE.B1_PRO, CITE.B2_31, CITE.B3_09],
      at: [656, 374], generation: 1,
    },
    {
      id: "samiel-tarrant", house: "tarrant", name: "Samiel Tarrant", epithet: "Coronet rebel · ~1242",
      era: "~1242 A.S.", eraOrder: 4, locator: "B3 Prologue, pp. 14–19; Ch. 9, 37",
      note: "Elder Merentha heir who defies the founder’s ban by claiming the Neocount title and coronet, provoking the Eighth Purge that wipes out the household.",
      sources: [CITE.B3_PRO, CITE.B3_09, CITE.B3_37],
      at: [810, 374], generation: 1,
    },
    {
      id: "andrys-tarrant", house: "tarrant", name: "Andrys Tarrant", epithet: "8th Survivor · Merentha",
      major: true, era: "1242–1248 A.S.", eraSpan: [4, 6], locator: "B3 Prologue, Ch. 2, 9, 32, 40, 43",
      aliases: ["Heir of Merentha", "Eighth Survivor"],
      note: "Sole survivor of the Eighth Purge wearing Gerald’s exact face; manipulated by Calesta into leading the Forest strike, claims Tarrant’s execution, and weds Narilka.",
      sources: [CITE.B3_PRO, CITE.B3_09, CITE.B3_32, CITE.B3_40, CITE.B3_43],
      at: [1012, 374], generation: 1,
    },
    {
      id: "narilka-lessing", house: "tarrant", name: "Narilka Lessing", epithet: "Silversmith · spared",
      major: true, era: "1246–1248 A.S.", eraSpan: [4, 6], locator: "B1 Ch. 3; B3 Ch. 2, 7, 14, 39, 43",
      aliases: ["Nari Lessing"],
      note: "Talented Jaggonath silversmith spared by the Hunter with a protective amulet; shielded by Saris against Calesta, slays Amoril in the keep, and marries Andrys.",
      sources: [CITE.B1_03, CITE.B3_02, CITE.B3_07, CITE.B3_14, CITE.B3_39, CITE.B3_43],
      at: [1226, 374], generation: 1,
    },

    // ── Band 3 (Row 3a y = 508, Row 3b y = 664): Church, Companions & Three-Continent Cast — 18 cards ──
    {
      id: "faith", house: "church", name: "Faith", epithet: "613 Fae-immune knight",
      era: "613 A.S.", eraOrder: 3, locator: "DOM Year 613, pp. 251–295",
      note: "Rare Earth’s-blessing Church demon-hunter immune to fae; trapped in the Forbidden Forest by Tarrant in 613 and released southward to draw a Church war.",
      sources: [CITE.DOM],
      at: [86, 508], generation: 2,
    },
    {
      id: "patriarch-jaxom", house: "church", name: "Patriarch Jaxom IV", epithet: "Eastern head · Lethe",
      major: true, solid: true, size: 14, w: 156,
      era: "1246–1248 A.S.", eraSpan: [4, 6], locator: "B1 Ch. 2, 7, 13; B2 Ch. 1; B3 Ch. 18, 42",
      aliases: ["Patriarch of Jaggonath", "Holy Father"],
      note: "Aged head of Jaggonath’s Church and repressed natural adept; awakened by Tarrant’s cobalt ward, seals the Self-sacrifice Pattern with his arterial blood in River Lethe.",
      sources: [CITE.B1_02, CITE.B1_07, CITE.B1_13, CITE.B3_18, CITE.B3_42],
      at: [244, 508], generation: 2,
    },
    {
      id: "damien-vryce", house: "church", name: "Damien Vryce", epithet: "Warrior-Priest · Flame",
      major: true, solid: true, size: 15, w: 144,
      era: "1246–1248 A.S.", eraSpan: [4, 6], locator: "B1 Ch. 1–46; B2 Ch. 1–49; B3 Ch. 1–45",
      aliases: ["Damien Kilcannon Vryce", "Knight of the Flame"],
      forms: [
        { name: "Knight of the Flame", kind: "title", certainty: "canonical", refs: st.refs([CITE.B1_01, CITE.B1_02]), context: "Western warrior-priest sent to train Jaggonath acolytes.", eraOrder: 4 },
        { name: "Resigned Pilgrim", kind: "transformation", certainty: "canonical", refs: st.refs([CITE.B3_26, CITE.B3_45]), context: "Resigns priesthood to escort Tarrant to Shaitan and witnesses the new dawn.", eraOrder: 6 },
      ],
      note: "Western warrior-priest who forges an enduring blood and nightmare channel with Gerald Tarrant, sails east to break Calesta’s snare, and steadies the Patriarch at Lethe.",
      sources: [CITE.B1_01, CITE.B1_28, CITE.B2_20, CITE.B3_26, CITE.B3_36, CITE.B3_42, CITE.B3_45],
      at: [420, 508], generation: 2,
    },
    {
      id: "senzei-reese", house: "church", name: "Senzei Reese", epithet: "Shoppe block · slain",
      era: "1246–1247 A.S.", eraOrder: 4, locator: "B1 Ch. 1, 10, 34, 38",
      aliases: ["Mer Reese", "Zen"],
      note: "Non-adept sorcerer who sacrifices the Fae Shoppe to save Ciani, summons Hesseth with a Calling, and is slain in an eastern pass illusion trap.",
      sources: [CITE.B1_01, CITE.B1_10, CITE.B1_34, CITE.B1_38],
      at: [560, 508], generation: 2,
    },
    {
      id: "hesseth", house: "rakh", name: "Hesseth sa-Restrath", epithet: "Rakh shaman · Wasting",
      major: true, solid: true, size: 13, w: 140,
      era: "1246–1247 A.S.", eraSpan: [4, 5], locator: "B1 Ch. 34–46; B2 Ch. 2, 27–39",
      aliases: ["Mes Hesseth", "Sanctified Woman"],
      forms: [
        { name: "Rakh khrast guide", kind: "title", certainty: "canonical", refs: st.refs([CITE.B1_34, CITE.B1_46]), context: "Negotiator and tidal-fae guide across the western Rakhlands.", eraOrder: 4 },
        { name: "Veiled human guise", kind: "disguise", certainty: "canonical", refs: st.refs([CITE.B2_02, CITE.B2_08]), context: "Reshaped by Tarrant to sail east and spy inside Mercia.", eraOrder: 5 },
      ],
      note: "Western rakh shaman who guides the party to Lema, endures human reshaping to sail east, shields Jenseny like a daughter, and dies in The Wasting.",
      sources: [CITE.B1_34, CITE.B1_46, CITE.B2_02, CITE.B2_27, CITE.B2_39],
      at: [702, 508], generation: 2,
    },
    {
      id: "miranda-kierstaad", house: "rakh", name: "Miranda Kierstaad", epithet: "Glass-garden mother",
      era: "Pre-1247 A.S.", eraOrder: 5, locator: "B2 Ch. 13, 15, 19, 47",
      note: "Late wife of Protector Leman Kierstaad and maker of the wrought-glass garden; died six winters before the Eastern campaign, leaving Jenseny in Leman’s care.",
      sources: [CITE.B2_13, CITE.B2_15, CITE.B2_19],
      at: [840, 508], generation: 2,
    },
    {
      id: "leman-kierstaad", house: "rakh", name: "Leman Kierstaad", epithet: "Protector · slain",
      era: "1247 A.S.", eraOrder: 5, locator: "B2 Ch. 5, 13, 28, 31, 34",
      aliases: ["Protector Leman Kierstaad"],
      note: "Coastal Protector who hides adept daughter Jenseny from Eastern priests, strikes a failed border truce with Iso Rashi, and is devoured and replaced by an infiltrator.",
      sources: [CITE.B2_05, CITE.B2_13, CITE.B2_28, CITE.B2_34],
      at: [990, 508], generation: 2,
    },
    {
      id: "pierced-one", house: "rakh", name: "Pierced Lost One", epithet: "Cave-rakh tunnel elder",
      era: "1246–1247 A.S.", eraOrder: 4, locator: "B1 Ch. 38, 40–43",
      aliases: ["The Pierced One"],
      note: "Elderly subterranean Lost One shaman who tests Damien with Tarrant’s coldfire blade and guides the companions through taboo caverns beneath Lema.",
      sources: [CITE.B1_38, CITE.B1_40, CITE.B1_41, CITE.B1_43],
      at: [1118, 508], generation: 2,
    },
    {
      id: "ciani-faraday", house: "church", name: "Ciani of Faraday", epithet: "Adept · Rakh loremaster",
      major: true, solid: true, size: 13, w: 138,
      era: "1246–1247 A.S.", eraSpan: [4, 5], locator: "B1 Ch. 1, 10, 38, 45–46",
      aliases: ["Ciani sa-Faraday", "Fray Vanning"],
      note: "Certified adept and Fae Shoppe proprietor whose stolen six-year memory returns when Lema falls; protected by Tarrant’s oath and chooses to remain in the Rakhlands.",
      sources: [CITE.B1_01, CITE.B1_10, CITE.B1_38, CITE.B1_45, CITE.B1_46],
      at: [1256, 508], generation: 2,
    },

    // ── Band 3 Row 3b (y = 664): Ocean, Mercia & Southern Continent — 9 cards ──
    {
      id: "lio-rozca", house: "church", name: "Capt. Lio Rozca", epithet: "Golden Glory master",
      era: "1247–1248 A.S.", eraSpan: [5, 6], locator: "B2 Ch. 4–12; B3 Ch. 1",
      aliases: ["Captain Rozca"],
      note: "Master of the western turbine vessel Golden Glory who converts to Damien’s faith in Mercia, defies Toshida to sail a decoy, and carries them west again.",
      sources: [CITE.B2_04, CITE.B2_08, CITE.B2_12, CITE.B3_01],
      at: [92, 664], generation: 2,
    },
    {
      id: "rasya-maradez", house: "church", name: "Rasya Maradez", epithet: "Pilot · Damien’s lover",
      era: "1247 A.S.", eraOrder: 5, locator: "B2 Ch. 2–12, 49; B3 Ch. 19",
      note: "Chief pilot of Golden Glory and Damien’s shipboard lover across Novatlantis; draws Toshida’s eye in Mercia and is later lynched in Lural Protectorate.",
      sources: [CITE.B2_02, CITE.B2_06, CITE.B2_08, CITE.B2_49, CITE.B3_19],
      at: [228, 664], generation: 2,
    },
    {
      id: "andir-toshida", house: "rakh", name: "Andir Toshida", epithet: "Regent · Mercia Patriarch",
      major: true, era: "1247 A.S.", eraOrder: 5, locator: "B2 Ch. 4, 7–12, 49",
      aliases: ["Lord Regent of Mercia", "Patriarch Toshida"],
      forms: [
        { name: "Lord Regent", kind: "title", certainty: "canonical", refs: st.refs([CITE.B2_04, CITE.B2_07]), context: "Civil governor of Mercia resenting the Matria’s supremacy.", eraOrder: 5 },
        { name: "Patriarch of Mercia", kind: "title", certainty: "canonical", refs: st.refs([CITE.B2_49]), context: "Burns the Matria and channels fifty thousand citizens via Tarrant’s Divining.", eraOrder: 5 },
      ],
      note: "Mercian Regent who vets Golden Glory, strikes a silent bargain with Damien, burns the Matria to seize the Patriarchate, and joins Tarrant’s world-saving Divining.",
      sources: [CITE.B2_04, CITE.B2_07, CITE.B2_08, CITE.B2_49],
      at: [368, 664], generation: 2,
    },
    {
      id: "matria-mercia", house: "rakh", name: "Matria of Mercia", epithet: "Oracle · burned 1247",
      major: true, era: "1247 A.S.", eraOrder: 5, locator: "B2 Ch. 7–12, 14, 49",
      note: "Disguised rakh oracle-autarch linked across northern eastern cathedrals who senses Tarrant’s arrival, orders Damien’s execution, and is burned publicly by Toshida.",
      sources: [CITE.B2_07, CITE.B2_11, CITE.B2_14, CITE.B2_49],
      at: [510, 664], generation: 2,
    },
    {
      id: "katassah", house: "rakh", name: "Katassah", epithet: "Rakh captain · rebel",
      era: "1247 A.S.", eraOrder: 5, locator: "B2 Ch. 35, 40–49",
      note: "Southern eastern-rakh guard captain serving Iso Rashi before turning rebel; he releases Damien from prison and impersonates the dead Prince to charter Silver Siren northward.",
      sources: [CITE.B2_35, CITE.B2_40, CITE.B2_44, CITE.B2_48, CITE.B2_49],
      at: [662, 664], generation: 2,
    },
    {
      id: "iso-rashi", house: "rakh", name: "Undying Prince", epithet: "Iso Rashi · body-hopper",
      major: true, era: "536–1247 A.S.", eraSpan: [3, 5], locator: "B2 Ch. 26–27, 43–47; B3 Ch. 1",
      aliases: ["Iso Rashi", "Undying Prince (Iso Rashi)", "His Highness"],
      note: "Descendant of Third Expedition survivors who sustains immortality by jumping hosts from a fungal tank, partners with Calesta, and falls to Jenseny’s tidal binding.",
      sources: [CITE.B2_26, CITE.B2_27, CITE.B2_44, CITE.B2_46, CITE.B2_47, CITE.B3_01],
      at: [798, 664], generation: 2,
    },
    {
      id: "jenseny-kierstaad", house: "rakh", name: "Jenseny Kierstaad", epithet: "Soft-tide adept",
      major: true, era: "1247 A.S.", eraOrder: 5, locator: "B2 Ch. 5, 13, 25–28, 47",
      aliases: ["Kasa", "Kastareth"],
      note: "Protector Kierstaad’s hidden daughter rescued from Terata Island and mentored by Hesseth; traps the Undying Prince in soft-tide tidal fae at the cost of her life.",
      sources: [CITE.B2_05, CITE.B2_13, CITE.B2_27, CITE.B2_34, CITE.B2_47],
      at: [942, 664], generation: 2,
    },
    {
      id: "impostor-kierstaad", house: "rakh", name: "Impostor Kierstaad", epithet: "Rakh shapeshifter",
      era: "1247 A.S.", eraOrder: 5, locator: "B2 Ch. 5, 15, 17, 19",
      aliases: ["Impostor Leman Kierstaad", "Mock-Kierstaad"],
      note: "Selectively bred eastern rakh commander who slays and impersonates Protector Leman Kierstaad under Iso Rashi’s orders; kept strictly separate from Jenseny’s real father.",
      sources: [CITE.B2_05, CITE.B2_15, CITE.B2_19],
      at: [1072, 664], generation: 2,
    },
    {
      id: "master-lema", house: "rakh", name: "Master of Lema", epithet: "Lema sorceress · host",
      major: true, era: "950–1247 A.S.", eraOrder: 4, locator: "B1 Ch. 29, 31, 42–45, Epi.",
      aliases: ["Keeper of Souls", "Calesta’s symbiote"],
      note: "Ancient human sorceress who raised the Citadel of Lema over a triple fault, stole Ciani’s memories, partnered with Calesta, and died when Tarrant shattered her wards.",
      sources: [CITE.B1_29, CITE.B1_42, CITE.B1_44, CITE.B1_45, CITE.B1_EPI],
      at: [1216, 664], generation: 2,
    },

    // ── Band 4 (y = 838): The Unnamed & Iezu Brood — 5 cards ──
    {
      id: "karril", house: "iezu", name: "Karril", epithet: "Pleasure Iezu · 900 yrs",
      kind: "god", major: true, era: "347–1248 A.S.", eraSpan: [2, 6], locator: "B1 Ch. 10–11; B2 Ch. 9, 28; B3 Ch. 17–21, 36, 43",
      aliases: ["Iezu of Pleasure"],
      note: "Pleasure-feeding Iezu who first spoke with Tarrant nine centuries ago, secures Ciani’s protection vow, guides Damien into Hell, and defies Iezu law on Mount Shaitan.",
      sources: [CITE.B1_10, CITE.B1_11, CITE.B2_28, CITE.B3_17, CITE.B3_21, CITE.B3_36, CITE.B3_43],
      at: [464, 838], generation: 3,
    },
    {
      id: "calesta", house: "iezu", name: "Calesta", epithet: "Sadism Iezu · symbiote",
      kind: "god", major: true, era: "950–1248 A.S.", eraSpan: [4, 6], locator: "B1 Ch. 29–Epi.; B2 Ch. 26–Epi.; B3 Pro.–Ch. 36",
      note: "Cruelty-feeding Iezu who partners sequentially with Lema’s Master and Iso Rashi, grooms Andrys against his ancestor, and is destroyed by Tarrant’s Shaitan Binding.",
      sources: [CITE.B1_29, CITE.B1_EPI, CITE.B2_26, CITE.B2_EPI, CITE.B3_PRO, CITE.B3_36],
      at: [704, 838], generation: 3,
    },
    {
      id: "mother-iezu", house: "iezu", name: "Mother of the Iezu", epithet: "Shaitan alien starship",
      kind: "god", major: true, era: "250–1248 A.S.", eraSpan: [2, 6], locator: "B2 Ch. 24, 26; B3 Ch. 27, 36, 38",
      aliases: ["Iezu Progenitor"],
      note: "Stranded alien creature-starship nesting on Mount Shaitan who bred the hybrid human-alien Iezu brood for a millennium under a strict ban on killing kin.",
      sources: [CITE.B2_24, CITE.B2_26, CITE.B3_27, CITE.B3_36, CITE.B3_38],
      at: [912, 838], generation: 3,
    },
    {
      id: "saris", house: "iezu", name: "Saris", epithet: "Beauty Iezu · goddess",
      kind: "god", era: "1248 A.S.", eraOrder: 6, locator: "B3 Ch. 14, 30, 43",
      aliases: ["Goddess of Beauty"],
      note: "Iezu worshiped as Goddess of Beauty by Narilka; shields her devotee from brother Calesta’s illusions, attends the Merentha wedding, and debates reproduction with Karril.",
      sources: [CITE.B3_14, CITE.B3_30, CITE.B3_43],
      at: [1092, 838], generation: 3,
    },
    {
      id: "the-unnamed", house: "iezu", name: "The Unnamed", epithet: "Devourer · Dark Fae",
      kind: "god", major: true, solid: true, size: 14, w: 144,
      era: "347–1248 A.S.", eraSpan: [2, 6], locator: "B2 Epilogue; B3 Ch. 3, 12, 19, 34, 38",
      aliases: ["Devourer", "The Unnamed (Devourer)"],
      note: "Primordial Dark-Fae collective of human malice holding Gerald Tarrant’s nine-century compact; remakes treacherous Amoril until Tarrant’s Shaitan death severs the bond.",
      sources: [CITE.B2_EPI, CITE.B3_03, CITE.B3_12, CITE.B3_19, CITE.B3_34, CITE.B3_38],
      at: [1256, 838], generation: 3,
    },
  ];

  // Build rawNodes with resolved refs and curly quotes.
  const rawNodes = NODE_SPECS.map((n) => ({
    id: n.id,
    name: curly(n.name),
    epithet: curly(n.epithet),
    kind: n.kind || "person",
    house: n.house,
    major: Boolean(n.major),
    ...(n.solid ? { solid: true } : {}),
    ...(n.size ? { size: n.size } : {}),
    ...(n.w ? { w: n.w } : {}),
    ...(n.aliases ? { aliases: n.aliases.map(curly) } : {}),
    ...(n.forms
      ? {
          forms: n.forms.map((f) => ({
            ...f,
            name: curly(f.name),
            context: curly(f.context),
          })),
        }
      : {}),
    era: curly(n.era),
    ...(n.eraOrder !== undefined ? { eraOrder: n.eraOrder } : {}),
    ...(n.eraSpan ? { eraSpan: n.eraSpan } : {}),
    generation: n.generation,
    locator: curly(n.locator),
    note: curly(n.note),
    refs: st.refs(n.sources),
    at: n.at,
  }));
  const nodeById = new Map(rawNodes.map((n) => [n.id, n]));

  // Verify every canonical node ID in common.js is present.
  for (const reqId of IDS.nodes) {
    if (!nodeById.has(reqId)) {
      throw new Error(`Missing required common.js node ID: ${reqId}`);
    }
  }

  // Verify every card stays inside its host band with clean margins and zero overlaps.
  for (const n of rawNodes) {
    const r = cardRect(n);
    const b = bandSpecs[n.generation];
    if (r.x < b.left + 4 || r.x + r.w > b.right - 4 || r.y < b.top + 24 || r.y + r.h > b.bottom - 4) {
      throw new Error(
        `Coldfire genealogy card ${n.id} (${r.x}..${r.x + r.w}, ${r.y}..${r.y + r.h}) overflows band ${b.id} (${b.left}..${b.right}, ${b.top}..${b.bottom})`
      );
    }
  }
  for (let i = 0; i < rawNodes.length; i++) {
    const a = cardRect(rawNodes[i]);
    for (let j = i + 1; j < rawNodes.length; j++) {
      const b = cardRect(rawNodes[j]);
      const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
      const oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
      if (ox > -8 && oy > -8) {
        throw new Error(
          `Coldfire genealogy card overlap/graze: ${rawNodes[i].id} & ${rawNodes[j].id} (ox=${ox.toFixed(1)}, oy=${oy.toFixed(1)})`
        );
      }
    }
  }

  // Three marriage unions anchored at the visual midpoint between partner card borders.
  const midX = (idA, idB) => {
    const a = cardRect(nodeById.get(idA));
    const b = cardRect(nodeById.get(idB));
    const left = a.x < b.x ? a : b;
    const right = a.x < b.x ? b : a;
    return round((left.x + left.w + right.x) / 2);
  };
  const unions = [
    {
      id: "tarrant-merentha",
      kind: "marriage",
      partners: ["gerald-tarrant", "almea-tarrant"],
      children: ["tory-alix", "eric-tarrant"],
      at: [midX("gerald-tarrant", "almea-tarrant"), 274],
      busY: 326,
      note: curly("Merentha marriage of Gerald and Almea Tarrant; he sacrifices Almea, Tory, and Alix to seal his nine-century compact while eldest son Eric escapes (B1 Prologue; B2 Ch. 31)."),
    },
    {
      id: "merentha-wedding",
      kind: "marriage",
      partners: ["andrys-tarrant", "narilka-lessing"],
      at: [midX("andrys-tarrant", "narilka-lessing"), 374],
      note: curly("Merentha Castle wedding of Andrys Tarrant and Narilka Lessing beneath a white silk canopy after the River Lethe baptism (B3 Ch. 43)."),
    },
    {
      id: "kierstaad-family",
      kind: "marriage",
      partners: ["miranda-kierstaad", "leman-kierstaad"],
      children: ["jenseny-kierstaad"],
      at: [midX("miranda-kierstaad", "leman-kierstaad"), 508],
      busY: 566,
      note: curly("Marriage of Protector Leman Kierstaad and glass-garden artisan Miranda, whose hidden adept daughter Jenseny binds the Undying Prince (B2 Ch. 5, 15, 47)."),
    },
  ];

  // All 64 text-grounded edges surfaced at zoom 1 (0 hidden edges, 0 artificial fillers, 0 crossings, 0 piercings).
  const EDGE_SPECS = [
    // ── Band 1: Colony Founders (Year 1–2 A.S.) ──
    { from: "faux-julian", to: "julian-case", kind: "doppelganger", certainty: "canonical", layer: "overlay",
      label: "Dark-Fae mimic", note: "Nocturnal construct replicates Julian’s likeness and voice to lure Leo on Day 7 without being his real son (NB Ch. 10–11)." },
    { from: "leon-case", to: "julian-case", kind: "parent", certainty: "canonical",
      label: "Father and son", note: "Leo’s grief over Julian’s death at 432 Madison drove him to Erna and fuels his Day 17 sacrifice (NB Ch. 2, 20, 22)." },
    { from: "faux-julian", to: "leon-case", kind: "bond", certainty: "canonical", via: [[74, 112], [308, 112]],
      label: "Day 7 ambush", note: "Apparition drains Leon Case in his pod until chief medic Annalise Perez intervenes (NB Ch. 10–11)." },
    { from: "leon-case", to: "tia-reyes", kind: "oath", certainty: "canonical",
      label: "Geologist inner circle", note: "Commander Case includes Tia Reyes in his early-revival advisory circle and leads the search when she vanishes (NB Ch. 1, 3–4)." },
    { from: "tia-reyes", to: "annalise-perez", kind: "bond", certainty: "canonical",
      label: "Tentmate and autopsy", note: "Lise shares Tia’s tent and leads her confidential autopsy after Erna’s first Nightborn killing (NB Ch. 3–4)." },
    { from: "annalise-perez", to: "danika-lin", kind: "bond", certainty: "canonical",
      label: "Stand by Leo", note: "Chaplain Dani comforts Lise after Leo’s sacrifice and delays cremation for her farewell (NB Ch. 21–22)." },
    { from: "leon-case", to: "annalise-perez", kind: "liaison", certainty: "canonical", via: [[336, 114], [580, 114]],
      label: "Lovers on Erna", note: "Lise rescues Leo from Faux-Julian, shares his final days, and mourns their lost future after Day 17 (NB Ch. 11, 14–22)." },
    { from: "leon-case", to: "danika-lin", kind: "patronage", certainty: "canonical", via: [[330, 106], [706, 106]],
      label: "Interim successor", note: "Leo authorizes Dani’s non-sectarian chapel tent and names her three-day interim commander in his farewell note (NB Ch. 19, 22)." },
    { from: "leon-case", to: "ian-casca", kind: "bond", certainty: "canonical", via: [[322, 98], [834, 98]],
      label: "Executes Day 13", note: "Commander Case appoints Casca to his inner circle and executes him after Casca bombs the Landing Module (NB Ch. 1, 17; B2 Pro.)." },
    { from: "leon-case", to: "angela-carmelo", kind: "oath", certainty: "canonical", via: [[314, 91], [974, 91]],
      label: "Gate blood-ward", note: "Leon Case gives his arterial blood at the Southern Gate on Day 17 to seal Angela Carmelo’s perimeter wards (NB Ch. 19, 22)." },
    { from: "angela-carmelo", to: "ian-casca", kind: "patronage", certainty: "canonical",
      label: "Ritual sigil tutor", note: "Dr. Carmelo trains Casca in applied symbology and bark sigils without knowing he will bomb the Landing Module (NB Ch. 10, 12, 19)." },
    { from: "angela-carmelo", to: "sky-rachkovsky", kind: "oath", certainty: "canonical",
      label: "Passes command Year 2", note: "Second Commander Angie hands leadership to elected Team Paleo hunter Sky at midnight ending Year 2 (NB Epilogue)." },
    { from: "sky-rachkovsky", to: "pravida-rakhi", kind: "bond", certainty: "canonical",
      label: "Expedition kit handoff", note: "Winning the Year 2 election, Sky hands his packed wilderness kit to Pravida for Angie’s dawn expedition (NB Epilogue)." },
    { from: "angela-carmelo", to: "pravida-rakhi", kind: "bond", certainty: "canonical", via: [[992, 106], [1306, 106]],
      label: "Wilderness expedition", note: "On her last night as commander, Angie welcomes xenobiologist Pravida onto her dawn wilderness survey (NB Epilogue)." },
    { from: "ian-casca", to: "pravida-rakhi", kind: "bond", certainty: "canonical", via: [[852, 174], [1306, 174]],
      label: "Exobiology team", note: "Ian Casca and Pravida Rakhi collaborate on Erna’s exobiology team before Casca’s Day 13 blast (NB Ch. 11, 13)." },

    // ── Band 1 -> Band 2 Bridges (Founding Colony -> House Tarrant) ──
    { from: "danika-lin", to: "gerald-tarrant", kind: "professed", certainty: "inferred", via: [[706, 174], [392, 174]],
      label: "First chapel to Church", note: "Dani Lin’s adapted Erna chapel predates by three centuries the Church of the Unification founded by Gerald Tarrant (NB Ch. 18; B2 Ch. 6)." },
    { from: "ian-casca", to: "gerald-tarrant", kind: "blood-imprint", certainty: "canonical", layer: "overlay", via: [[824, 182], [422, 182]],
      label: "First sacrifice pattern", note: "Ian Casca’s Day 13 Landing Module blast sets the planetary Sacrifice Pattern that Tarrant masters and finally rewrites at Shaitan (NB Ch. 17; B1 Ch. 21; B3 Ch. 36, 42)." },

    // ── Band 2: House Tarrant of Merentha (~347–1248 A.S.) ──
    { from: "gerald-tarrant", to: "amoril", kind: "oath", certainty: "canonical", via: [[490, 236], [1262, 236]],
      label: "Year 613 blood oath", note: "Tarrant restores Amoril from white-wolf form under an ingested blood oath of service; Amoril later betrays him to The Unnamed (DOM; B3 Ch. 12, 34)." },
    { from: "gerald-tarrant", to: "black-ridge-stranger", kind: "identity", certainty: "inferred", layer: "overlay", via: [[358, 314], [110, 314]],
      label: "Identity-suicide loophole?", note: "Ancient eyes, secret knowledge of the burning, and a failed ash-flicking reflex point toward survival without naming him (B3 Ch. 45)." },
    { from: "gerald-tarrant", to: "riven-forrest", kind: "creation", certainty: "inferred", layer: "overlay", via: [[374, 330], [256, 330]],
      label: "Toasts portrait ‘Dad’", note: "Blood-drinking tracker Riven Forrest toasts the Hunter’s office portrait as “Dad” despite Tarrant’s procreation ban (B1 Epi.; B3 Ch. 44)." },
    { from: "eric-tarrant", to: "samiel-tarrant", kind: "ancestor", certainty: "canonical",
      label: "Ten-century line", note: "Nearly ten centuries of Merentha Tarrants descend from eleven-year-old survivor Eric to defiant elder heir Samiel (B1 Pro.; B3 Pro., Ch. 9)." },
    { from: "samiel-tarrant", to: "andrys-tarrant", kind: "kin", certainty: "canonical",
      label: "Brothers · 8th Purge", note: "Samiel’s claim to the forbidden coronet triggers the Eighth Purge that kills him and leaves younger brother Andrys as lone heir (B3 Pro., Ch. 9)." },
    { from: "eric-tarrant", to: "andrys-tarrant", kind: "ancestor", certainty: "canonical", via: [[656, 408], [984, 408]],
      label: "Eighth Survivor heir", note: "Andrys Tarrant stands as the last direct descendant of Eric’s surviving branch wearing founder Gerald’s exact face (B3 Pro., Ch. 40)." },
    { from: "gerald-tarrant", to: "narilka-lessing", kind: "oath", certainty: "canonical", via: [[506, 245], [1174, 245], [1174, 322], [1226, 322]],
      label: "Forest safe-passage", note: "After sparing Narilka in a three-night Hunt, the Hunter gifts her his protective gold amulet promising Forest safety (B1 Ch. 3; B3 Ch. 7, 35)." },
    { from: "gresham-alder", to: "narilka-lessing", kind: "patronage", certainty: "canonical", via: [[1062, 326], [1192, 326]],
      label: "Silversmith mentor", note: "Master artisan Gresham trains Narilka in silverwork and releases her with a father’s blessing to follow Andrys (B1 Ch. 3; B3 Ch. 5, 20, 30)." },

    // ── Band 2 -> Band 3 Bridges (House Tarrant -> Church & Companions) ──
    { from: "gerald-tarrant", to: "faith", kind: "bond", certainty: "canonical", via: [[392, 456], [86, 456]],
      label: "Freed in Year 613", note: "Tarrant snares Fae-immune Church knight Faith inside the Forbidden Forest and releases her southward to provoke a crusade (DOM)." },
    { from: "gerald-tarrant", to: "patriarch-jaxom", kind: "patronage", certainty: "canonical", via: [[410, 468], [244, 468]],
      label: "Prophet’s cobalt ward", note: "Tarrant’s cobalt crystal awakens the Patriarch’s repressed fae-sight; the Patriarch’s River Lethe sacrifice later seals Tarrant’s Shaitan Pattern (B3 Ch. 18, 42)." },
    { from: "gerald-tarrant", to: "damien-vryce", kind: "blood-imprint", certainty: "canonical", layer: "overlay", via: [[428, 468], [412, 468]],
      label: "Psychic blood channel", note: "Shared blood and nightmare channel binds Damien and Tarrant from Rakhland beach through Novatlantis to Mount Shaitan (B1 Ch. 28, 38; B2 Ch. 20; B3 Ch. 36)." },
    { from: "gerald-tarrant", to: "ciani-faraday", kind: "oath", certainty: "canonical", via: [[446, 454], [1272, 454]],
      label: "Eternal protection vow", note: "Sworn to Karril never to harm Ciani, Tarrant apprentices her in dark-fae work and satisfies his debt of honor at Lema (B1 Ch. 11, 38, 45)." },

    // ── Band 3: Church, Western Companions & Rakhlands (Row 3a <-> Row 3b) ──
    { from: "faith", to: "patriarch-jaxom", kind: "professed", certainty: "canonical",
      label: "Church militant order", note: "Both serve the One God’s orthodox Church six centuries apart in its long war against the Forbidden Forest (DOM; B1 Ch. 13)." },
    { from: "patriarch-jaxom", to: "damien-vryce", kind: "professed", certainty: "canonical",
      label: "Church head · Lethe", note: "Patriarch Jaxom IV dispatches Damien with the last Solar-fae flask, disciplines his compromise, and leans on him during the Lethe sacrifice (B1 Ch. 13; B3 Ch. 42)." },
    { from: "damien-vryce", to: "senzei-reese", kind: "bond", certainty: "canonical",
      label: "Rakhlands companions", note: "Damien fights beside Senzei from Jaggonath into the Rakhlands and buries him after the eastern pass ambush (B1 Ch. 10–34)." },
    { from: "senzei-reese", to: "hesseth", kind: "bond", certainty: "canonical",
      label: "Answers Calling", note: "Hesseth confirms she deciphered Senzei Reese’s Calling message and journeyed out to guide the humans across the plains (B1 Ch. 38)." },
    { from: "damien-vryce", to: "ciani-faraday", kind: "liaison", certainty: "canonical", via: [[432, 462], [1256, 462]],
      label: "Lovers and quest", note: "Damien loves Ciani in Jaggonath, quests across the Rakhlands to restore her stolen memory, and parts when she stays loremaster (B1 Ch. 5–46)." },
    { from: "ciani-faraday", to: "senzei-reese", kind: "patronage", certainty: "canonical", via: [[1240, 470], [560, 470]],
      label: "Fae Shoppe mentor", note: "Ciani anchors non-adept assistant Senzei for years; he sacrifices the Fae Shoppe to save her and joins the Rakhlands pursuit (B1 Ch. 1, 10, 34)." },
    { from: "damien-vryce", to: "hesseth", kind: "oath", certainty: "canonical", via: [[454, 550], [692, 550]],
      label: "Rakhlands and East", note: "Hesseth guides Damien to Lema and accompanies him across Novatlantis as trusted ally until her death in The Wasting (B1 Ch. 40, 46; B2 Ch. 2–39)." },
    { from: "hesseth", to: "pierced-one", kind: "bond", certainty: "canonical", via: [[702, 478], [1118, 478]],
      label: "Cave-rakh translator", note: "Hesseth bridges the subterranean Lost One elder’s dialect and guides the companions through taboo mountain warrens (B1 Ch. 38–41)." },
    { from: "pierced-one", to: "master-lema", kind: "bond", certainty: "canonical", via: [[1118, 594], [1202, 594]],
      label: "Hunts soul-eater", note: "The Pierced One braves taboo tunnels beneath Lema so Damien and Tarrant can destroy the devourer of rakhene souls (B1 Ch. 38, 41)." },
    { from: "ciani-faraday", to: "master-lema", kind: "memory-transfer", certainty: "canonical", layer: "overlay", via: [[1256, 594], [1230, 594]],
      label: "Six stolen years", note: "Lema’s sorceress strips six years of Ciani’s memories in Jaggonath; her death beneath the crater restores Ciani’s past instantaneously (B1 Ch. 10, 45)." },

    // ── Band 3: Ocean, Mercia & Southern Continents (Row 3b) ──
    { from: "damien-vryce", to: "lio-rozca", kind: "professed", certainty: "canonical", via: [[390, 562], [92, 562]],
      label: "Converts in Mercia", note: "Capt. Rozca kneels in Mercia Cathedral to swear faith to Damien and sails Golden Glory as a decoy past Toshida’s harbor guard (B2 Ch. 8, 12)." },
    { from: "damien-vryce", to: "rasya-maradez", kind: "liaison", certainty: "canonical", via: [[404, 576], [228, 576]],
      label: "Shipboard lovers", note: "Golden Glory’s pilot shares Damien’s bed across the five-midmonth Novatlantis crossing before perishing in Lural Protectorate (B2 Ch. 2, 6, 49)." },
    { from: "damien-vryce", to: "andir-toshida", kind: "oath", certainty: "inferred", via: [[418, 592], [368, 592]],
      label: "Mercia silence pact", note: "Both strike an unspoken bargain lifting harbor quarantine in exchange for silence on western Patriarchs and sorcery (B2 Ch. 8)." },
    { from: "lio-rozca", to: "rasya-maradez", kind: "oath", certainty: "canonical",
      label: "Golden Glory pilot", note: "Pilot Rasya Maradez navigates Golden Glory through Novatlantis and Mercia’s inland sea under Capt. Rozca’s command (B2 Ch. 4, 8, 12)." },
    { from: "andir-toshida", to: "rasya-maradez", kind: "liaison", certainty: "inferred",
      label: "Mercia gala allure", note: "Toshida admits covert fascination with silver-haired pilot Rasya at Mercia’s fireworks gala (B2 Ch. 7–8)." },
    { from: "matria-mercia", to: "andir-toshida", kind: "oath", certainty: "canonical",
      label: "Regent burns Matria", note: "Legally subordinate to the Matria’s cathedral web, Regent Toshida nurses deep resentment until burning her publicly to become Patriarch (B2 Ch. 7–12, 49)." },
    { from: "hesseth", to: "jenseny-kierstaad", kind: "foster", certainty: "canonical", via: [[712, 596], [922, 596]],
      label: "Shelters as ‘kasa’", note: "Despite human-rakh enmity, Hesseth defends Jenseny against Tarrant, comforts her as “kasa,” and teaches tidal control (B2 Ch. 27–39)." },
    { from: "impostor-kierstaad", to: "leman-kierstaad", kind: "substitution", certainty: "canonical", layer: "overlay", via: [[1072, 596], [990, 596]],
      label: "Slays and replaces", note: "Eastern rakh infiltrator murders coastal Protector Leman Kierstaad and governs his keep in stolen human form (B2 Ch. 5, 15, 19)." },
    { from: "iso-rashi", to: "katassah", kind: "oath", certainty: "canonical",
      label: "Guard captain rebels", note: "Rakh officer Katassah serves the Prince’s southern citadel before he releases Damien and impersonates the dead Prince aboard Silver Siren (B2 Ch. 40–49)." },
    { from: "jenseny-kierstaad", to: "iso-rashi", kind: "possession", certainty: "canonical", layer: "overlay",
      label: "Soft-tide binding", note: "Jenseny traps body-hopping Iso Rashi with rare soft-tide tidal fae inside his crystal palace, ending both their lives (B2 Ch. 47)." },
    { from: "iso-rashi", to: "impostor-kierstaad", kind: "oath", certainty: "canonical", via: [[808, 712], [1072, 712]],
      label: "Infiltrator commander", note: "The Undying Prince directs the shapeshifting rakh warrior occupying Kierstaad Keep to ambush the southbound travelers (B2 Ch. 15, 19)." },

    // ── Band 4: The Unnamed & Iezu Brood (+ 5 Concentric Header-Free Right Rails) ──
    { from: "karril", to: "damien-vryce", kind: "oath", certainty: "canonical", via: [[464, 782], [588, 782], [588, 594], [438, 594]],
      label: "Guide into Hell", note: "At risk of the Mother’s wrath, Karril guides Damien through true night into Tarrant’s Hell to win Tarrant’s reprieve (B3 Ch. 17–21, 38)." },
    { from: "karril", to: "calesta", kind: "kin", certainty: "canonical",
      label: "Rival Iezu brothers", note: "Born of the same Shaitan progenitor under non-murder law, pleasure-feeding Karril loathes sadist brother Calesta’s schemes (B2 Ch. 26; B3 Ch. 33, 36)." },
    { from: "mother-iezu", to: "calesta", kind: "creation", certainty: "canonical", layer: "overlay",
      label: "Alien-human brood", note: "Stranded starship progenitor blends her energy with human soul-strands to birth Calesta under Iezu law (B3 Ch. 36, 38)." },
    { from: "mother-iezu", to: "saris", kind: "creation", certainty: "canonical", layer: "overlay",
      label: "Alien-human brood", note: "Mother of the Iezu conceived Saris alongside Karril and Calesta as part of Erna’s hybrid species (B3 Ch. 38, 43)." },
    { from: "mother-iezu", to: "karril", kind: "creation", certainty: "canonical", layer: "overlay", via: [[912, 868], [486, 868]],
      label: "Alien-human brood", note: "Karril translates his alien Mother’s mind on Shaitan as she weighs Tarrant’s killing of Calesta (B3 Ch. 36, 38)." },
    { from: "karril", to: "saris", kind: "kin", certainty: "canonical", via: [[468, 878], [1092, 878]],
      label: "Iezu siblings", note: "Karril addresses Saris as “Sis” at the Merentha wedding and proposes exploring biological Iezu reproduction together (B3 Ch. 43)." },
    { from: "calesta", to: "iso-rashi", kind: "possession", certainty: "canonical", layer: "overlay", via: [[704, 774], [798, 774]],
      label: "Southern symbiote", note: "Partners with immortal Iso Rashi across the southern continent before abandoning him to plot west (B2 Ch. 26–48; B3 Ch. 1)." },
    { from: "calesta", to: "master-lema", kind: "possession", certainty: "canonical", layer: "overlay", via: [[716, 782], [1216, 782]],
      label: "Rakhlands symbiote", note: "Calesta serves as Lema’s obedient symbiote while secretly farming torment in her triple-fault fortress (B1 Ch. 29, 42, Epi.)." },
    { from: "calesta", to: "saris", kind: "kin", certainty: "canonical", via: [[740, 804], [1078, 804]],
      label: "Warns brother off", note: "Saris confronts brother Calesta over his threat to a world she shares and blocks his illusions around Narilka (B3 Ch. 14)." },
    // 5 Concentric Header-Free Right Rails (x = 1338, 1347, 1356, 1365, 1374) — 0 crossings, 0 header hits!
    { from: "calesta", to: "andrys-tarrant", kind: "patronage", certainty: "canonical", via: [[728, 792], [1338, 792], [1338, 412], [1012, 412]],
      label: "Vengeance manipulation", note: "Calesta grooms traumatized Andrys with massacre nightmares and regalia orders to ruin Gerald Tarrant (B3 Pro., Ch. 2, 9, 40)." },
    { from: "saris", to: "narilka-lessing", kind: "professed", certainty: "canonical", via: [[1108, 804], [1347, 804], [1347, 374]],
      label: "Worshiped goddess", note: "Narilka serves Saris since youth for protection against Calesta before Saris releases her for the Church wedding (B3 Ch. 14, 30, 43)." },
    { from: "the-unnamed", to: "amoril", kind: "blood-imprint", certainty: "canonical", layer: "overlay", via: [[1356, 838], [1356, 274]],
      label: "Remakes for Forest", note: "Accepting Tarrant’s trace blood from traitor Amoril, The Unnamed remakes him through freezing torment in promise of the Forest (B3 Ch. 12, 34)." },
    { from: "the-unnamed", to: "gerald-tarrant", kind: "blood-imprint", certainty: "canonical", layer: "overlay", via: [[1256, 876], [1365, 876], [1365, 227], [476, 227]],
      label: "900-year compact", note: "Sustains Tarrant’s undead longevity for nine centuries until his Mercia Divining and Shaitan death dissolve the dark bargain (B2 Epi.; B3 Ch. 3, 19, 38)." },
    { from: "karril", to: "gerald-tarrant", kind: "oath", certainty: "canonical", via: [[450, 888], [1374, 888], [1374, 219], [462, 219]],
      label: "900-yr acquaintance", note: "First human Karril ever spoke with nine centuries ago; defies Iezu law on Mount Shaitan to keep Calesta from killing him (B1 Ch. 11; B2 Ch. 28; B3 Ch. 33, 36)." },
  ];

  const edges = EDGE_SPECS.map((e) => {
    const nFrom = nodeById.get(e.from);
    const nTo = nodeById.get(e.to);
    if (!nFrom || !nTo) throw new Error(`Unknown edge endpoint: ${e.from} -> ${e.to}`);
    const isCrossRow = e.kind === "identity" && Math.abs(nFrom.at[1] - nTo.at[1]) > 24;
    return {
      from: e.from,
      to: e.to,
      kind: e.kind,
      certainty: e.certainty,
      ...(e.layer ? { layer: e.layer } : {}),
      ...(isCrossRow ? { crossRow: true } : {}),
      ...(e.via ? { via: e.via } : {}),
      ...(e.curve !== undefined ? { curve: e.curve } : {}),
      label: curly(e.label),
      note: curly(e.note),
    };
  });

  // Six chronological reading/historical eras for the era scrubber.
  const dynEras = [
    { id: "e1", order: 1, label: "Colony landing", dates: "Year 1–2 A.S.", note: "Seedship touchdown, Faux-Julian, Casca’s blast, and Leo’s gate sacrifice." },
    { id: "e2", order: 2, label: "Rakh shift and Sacrifice", dates: "41–347 A.S.", note: "Pravida’s declaration, Tarrant’s Merentha slaughter, Eric’s escape, and Karril’s first contact." },
    { id: "e3", order: 3, label: "Dominion and expeditions", dates: "536–613 A.S.", note: "Third Eastern Expedition, Amoril’s wolf-oath, and Faith’s release from the Forest." },
    { id: "e4", order: 4, label: "Black Sun Rising", dates: "1242–1247 A.S.", note: "Samiel’s Eighth Purge, Fae Shoppe blast, Hesseth’s Rakhlands quest, and Lema’s fall." },
    { id: "e5", order: 5, label: "When True Night Falls", dates: "1247 A.S.", note: "Golden Glory voyage, Mercia’s coup, Kierstaad’s betrayal, and Iso Rashi’s binding." },
    { id: "e6", order: 6, label: "Crown of Shadows", dates: "1248 A.S.", note: "Shaitan Binding, River Lethe seal, Merentha wedding, Riven Forrest, and Black Ridge dawn." },
  ];

  // Five focused presets matching the Coldfire narrative structure.
  const dynPresets = [
    {
      id: "full-web",
      label: "Full twelve-century web",
      mode: "atlas",
      edgeLens: "all",
      showForms: true,
      note: curly("Displays all forty-four figures, three marriages, and sixty-four twelve-century blood, pact, and symbiote ties at overview zoom."),
    },
    {
      id: "house-tarrant",
      label: "House Tarrant and the sacrifice",
      mode: "panel",
      panelId: "tarrant",
      showForms: true,
      note: curly("Expands House Tarrant from Gerald and Almea through Eric, Samiel, Andrys, and Narilka alongside Amoril, Riven Forrest, and the Black Ridge stranger."),
    },
    {
      id: "colony-founders",
      label: "Colony founders (Year 1–2)",
      mode: "panel",
      panelId: "colony",
      showForms: true,
      note: curly("Focuses on Leon Case, Julian, Faux-Julian, Ian Casca, Dr. Angela Carmelo, Danika Lin, Annalise Perez, Tia Reyes, Sky, and Pravida Rakhi."),
    },
    {
      id: "iezu-pacts",
      label: "Iezu symbiotes and dark pacts",
      mode: "atlas",
      edgeLens: "ontological",
      showForms: true,
      note: curly("Isolates Dark-Fae compacts, Casca’s Sacrifice Pattern, Calesta’s hosts, the Mother’s Iezu creation, doppelgangers, and Black Ridge survival clues."),
    },
    {
      id: "eastern-southern",
      label: "Eastern and southern ties",
      mode: "panel",
      panelId: "realms",
      showForms: true,
      note: curly("Expands Church, Rakhlands, Golden Glory, Mercia, Kierstaad, and Southern Continent companions around Damien, Patriarch Jaxom IV, Ciani, and Hesseth."),
    },
  ];

  // Two open-pocket annotations cleanly tucked into Band 2 (upper-left) and Band 4 (lower-left).
  const annotations = [
    {
      at: [36, 224],
      width: 286,
      kind: "paradox",
      title: "Identity seams and shadows",
      text: curly("Faux-Julian stays separate from Julian Case, living Almea from her Shaitan echo, and Leman Kierstaad from his rakh replacement. Riven Forrest and the Black Ridge stranger stay open."),
    },
    {
      at: [42, 790],
      width: 318,
      kind: "note",
      title: "Two non-human powers",
      text: curly("The Unnamed feeds on human malice and holds Tarrant’s dark compact. The alien Mother on Shaitan bred Calesta, Karril, and Saris under an Iezu non-murder law."),
    },
  ];

  // Two engraved folio masthead vignettes flanking cartouche [700, 38] inside y = 14..60.
  // All path commands strictly use uppercase M/L/H/V/Q/C/Z with coordinates inside [0..1400, 0..960].
  const vignettes = [
    {
      name: curly("Black sun and broken coronet"),
      note: curly("An eclipsed gold-and-obsidian sun with coldfire rays beside the cracked silver Merentha coronet, marking Gerald Tarrant’s three forms from Neocount and Prophet to Shaitan Sacrifice."),
      locator: "B1 Prologue; B3 Prologue, Ch. 2 & 36",
      refs: st.refs([CITE.B1_PRO, CITE.B3_PRO, CITE.B3_02, CITE.B3_36]),
      marks: [
        // Heraldic left & right engraved bracket rails (cx = 64, cy = 37)
        { path: "M32 19 L26 23 L26 51 L32 55", stroke: "trim", weight: 0.85 },
        { path: "M126 19 L132 23 L132 51 L126 55", stroke: "trim", weight: 0.85 },
        // Coldfire solar rays radiating from Black Sun (cx = 58, cy = 37)
        { path: "M58 17 L58 22 M58 52 L58 57 M38 37 L43 37 M73 37 L78 37", stroke: "#9c6816", weight: 1.2 },
        { path: "M44 23 L47.5 26.5 M68.5 47.5 L72 51 M72 23 L68.5 26.5 M47.5 47.5 L44 51", stroke: "#286b82", weight: 1.0 },
        // Outer golden corona ring & eclipsed obsidian solar core (cx = 58, cy = 37, r = 13 / 9.5)
        { path: "M45 37 C45 29.8 50.8 24 58 24 C65.2 24 71 29.8 71 37 C71 44.2 65.2 50 58 50 C50.8 50 45 44.2 45 37 Z", fill: "#9c6816", stroke: "pen", weight: 1.1 },
        { path: "M48.5 37 C48.5 31.8 52.8 27.5 58 27.5 C63.2 27.5 67.5 31.8 67.5 37 C67.5 42.2 63.2 46.5 58 46.5 C52.8 46.5 48.5 42.2 48.5 37 Z", fill: "pen", stroke: "#8f2d38", weight: 1.1 },
        // Hairline divider between Black Sun and Broken Coronet
        { path: "M84 22 L84 52", stroke: "trim", weight: 0.7, dash: [2, 2] },
        // Broken Merentha silver-and-garnet coronet (left & right split halves around x = 104)
        { path: "M90 45 L90 31 L96 36 L102 27 L102 45 Z", fill: "#8f2d38", stroke: "pen", weight: 0.9 },
        { path: "M107 45 L107 27 L113 36 L119 31 L119 45 Z", fill: "#d9c9a6", stroke: "#8f2d38", weight: 0.95, dash: [3, 2] },
        { path: "M90 45 L102 45 M107 45 L119 45", stroke: "pen", weight: 1.2 },
        // Diagonal fracture stroke across the broken crown
        { path: "M104.5 23 L104.5 50", stroke: "#9c6816", weight: 0.95 },
        { text: curly("Black sun and broken coronet"), at: [286, 33], size: 13, fill: "pen", spacing: 0.45 },
        { text: curly("House Tarrant · nine-century sacrifice"), at: [286, 50], size: 11, italic: true, fill: "trim" },
      ],
    },
    {
      name: curly("Triple moons and forest canopy"),
      note: curly("Erna’s three moons—Domina, Prima, and retrograde Casca—poised above the Forbidden Forest’s emerald canopy arch, bridging Year 1 Colony Founders to the three-continent web."),
      locator: "NB Ch. 5; B1 Ch. 4, 8 & 27; DOM Year 613",
      refs: st.refs([CITE.NB_05, CITE.B1_04, CITE.B1_08, CITE.B1_27, CITE.DOM]),
      marks: [
        // Heraldic bracket rails around Triple Moons & Canopy (cx = 1320, cy = 37)
        { path: "M1274 19 L1268 23 L1268 51 L1274 55", stroke: "trim", weight: 0.85 },
        { path: "M1364 19 L1370 23 L1370 51 L1364 55", stroke: "trim", weight: 0.85 },
        // Orbital horizon arc spanning the three moons
        { path: "M1282 40 Q1319 14 1356 40", stroke: "trim", weight: 0.7, dash: [2.5, 2] },
        // Moon 1: Domina (center-top golden orb, cx = 1319, cy = 27, r = 7.5)
        { path: "M1311.5 27 C1311.5 22.9 1314.9 19.5 1319 19.5 C1323.1 19.5 1326.5 22.9 1326.5 27 C1326.5 31.1 1323.1 34.5 1319 34.5 C1314.9 34.5 1311.5 31.1 1311.5 27 Z", fill: "#9c6816", stroke: "pen", weight: 0.9 },
        // Moon 2: Prima (left slate-blue orb, cx = 1296, cy = 31, r = 5.2)
        { path: "M1290.8 31 C1290.8 28.1 1293.1 25.8 1296 25.8 C1298.9 25.8 1301.2 28.1 1301.2 31 C1301.2 33.9 1298.9 36.2 1296 36.2 C1293.1 36.2 1290.8 33.9 1290.8 31 Z", fill: "#286b82", stroke: "pen", weight: 0.85 },
        // Moon 3: Casca / Loki (right pale-violet retrograde orb, cx = 1342, cy = 31, r = 4.6)
        { path: "M1337.4 31 C1337.4 28.5 1339.5 26.4 1342 26.4 C1344.5 26.4 1346.6 28.5 1346.6 31 C1346.6 33.5 1344.5 35.6 1342 35.6 C1339.5 35.6 1337.4 33.5 1337.4 31 Z", fill: "#5a3d7a", stroke: "pen", weight: 0.85 },
        // Forbidden Forest emerald canopy arch & dark trunk silhouette beneath moons
        { path: "M1282 51 Q1300 38 1319 43 Q1338 38 1356 51 L1356 54 L1282 54 Z", fill: "#2c7250", stroke: "pen", weight: 0.85 },
        { path: "M1294 51 Q1319 42 1344 51", stroke: "paper", weight: 0.75 },
        { text: curly("Triple moons and forest canopy"), at: [1106, 33], size: 13, fill: "pen", spacing: 0.45 },
        { text: curly("Forty-four figures · three continents"), at: [1106, 50], size: 11, italic: true, fill: "trim" },
      ],
    },
  ];

  const geography = {
    chart: "genealogy",
    subtitle: curly("C. S. Friedman · Erna (Years 1–1248)"),
    cartouche: [700, 38],
    note: curly("Forty-four figures spanning twelve centuries of C. S. Friedman’s Erna across four horizontal bands: Year 1–2 Colony Founders, House Tarrant of Merentha, the three-continent Church and rakh cast, and The Unnamed beside the alien Iezu brood. Gerald Tarrant’s three forms share one card while Riven Forrest and the Black Ridge stranger stay open; Faux-Julian, living Almea, and Impostor Kierstaad never merge with their originals."),
    sources: st.list,
    houses,
    bands: bandSpecs,
    nodes: rawNodes,
    unions,
    edges,
    annotations,
    keyLabels: {
      "blood-imprint": "Compact or pattern",
      possession: "Symbiote or binding",
      creation: "Iezu or lineage",
      doppelganger: "Fae mimic",
      substitution: "Rakh impostor",
      identity: "Survival clue?",
      "memory-transfer": "Stolen memory",
      foster: "Foster bond",
      professed: "Vow or Church",
      oath: "Oath or pact",
      patronage: "Mentor or patron",
    },
    vignettes,
    dynamic: {
      lenses: ["all", "blood", "political", "ontological"],
      eras: dynEras,
      presets: dynPresets,
    },
  };

  // ── Exact Rendered-Geometry Invariant Suite (ported from pirate-freedom/genealogy.js) ──
  const geom = genealogy.prepare(geography);
  const segCross = (a, b, c, d) => {
    const rx = b[0] - a[0], ry = b[1] - a[1], sx = d[0] - c[0], sy = d[1] - c[1];
    const den = rx * sy - ry * sx;
    if (Math.abs(den) < 1e-6) return null;
    const t = ((c[0] - a[0]) * sy - (c[1] - a[1]) * sx) / den;
    const u = ((c[0] - a[0]) * ry - (c[1] - a[1]) * rx) / den;
    return t > 0.001 && t < 0.999 && u > 0.001 && u < 0.999 ? [a[0] + t * rx, a[1] + t * ry] : null;
  };
  const passage = (pts, [x0, y0, x1, y1]) => {
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], dx = pts[i][0] - ax, dy = pts[i][1] - ay;
      let t0 = 0, t1 = 1;
      for (const [p, q] of [[-dx, ax - x0], [dx, x1 - ax], [-dy, ay - y0], [dy, y1 - ay]]) {
        if (Math.abs(p) < 1e-9) { if (q < 0) t1 = -1; }
        else if (p < 0) t0 = Math.max(t0, q / p);
        else t1 = Math.min(t1, q / p);
      }
      if (t1 > t0) total += (t1 - t0) * Math.hypot(dx, dy);
    }
    return total;
  };

  // 1. Zero hidden edges at zoom 1
  const hiddenEdges = geom.edges.filter((e) => (e.minZoom ?? 1) > 1);
  if (hiddenEdges.length > 0) {
    throw new Error(`Hidden zoom-1 edges forbidden (${hiddenEdges.length})`);
  }

  // 2. Zero card piercings & zero annotation piercings (across edges AND union lines)
  const piercingIssues = [];
  for (const e of geom.edges) {
    for (const n of geom.nodes) {
      if (n.id === e.from || n.id === e.to) continue;
      const r = n._rect;
      if (passage(e.pts, [r.x + 3, r.y + 3, r.x + r.w - 3, r.y + r.h - 3]) >= 1) {
        piercingIssues.push(`Card piercing: ${e.from}->${e.to} pierces ${n.id}`);
      }
    }
    for (const a of geom.annotations) {
      if (passage(e.pts, [a.at[0] - 2, a.at[1] - 2, a.at[0] + a.width + 2, a.at[1] + a.h + 2]) >= 1) {
        piercingIssues.push(`Annotation piercing: ${e.from}->${e.to} hits "${a.title}"`);
      }
    }
  }
  for (const u of geom.unions) {
    const own = new Set([...u.partnerNodes, ...u.childNodes].map((n) => n.id));
    for (const seg of [...u.partnerSegs, ...u.childSegs]) {
      for (const n of geom.nodes) {
        if (own.has(n.id)) continue;
        const r = n._rect;
        if (passage(seg.pts, [r.x + 3, r.y + 3, r.x + r.w - 3, r.y + r.h - 3]) >= 1) {
          piercingIssues.push(`Union piercing: union:${u.id} pierces ${n.id}`);
        }
      }
    }
  }
  if (piercingIssues.length > 0) {
    throw new Error(`Piercing regressions (${piercingIssues.length}):\n  ${piercingIssues.join("\n  ")}`);
  }

  // 3. Zero crossings across all edges and unions
  const allLines = [
    ...geom.unions.map((u) => ({ name: `union:${u.id}`, parts: [...u.partnerSegs, ...u.childSegs].map((s) => s.pts) })),
    ...geom.edges.map((e) => ({ name: `${e.from}->${e.to}`, parts: [e.pts] })),
  ];
  const foundX = [];
  for (let i = 0; i < allLines.length; i++) {
    for (let j = i + 1; j < allLines.length; j++) {
      const a = allLines[i], b = allLines[j];
      const hits = [];
      for (const p of a.parts) {
        for (const q of b.parts) {
          for (let k = 1; k < p.length; k++) {
            for (let m = 1; m < q.length; m++) {
              const x = segCross(p[k - 1], p[k], q[m - 1], q[m]);
              if (x && !hits.some((o) => Math.hypot(o[0] - x[0], o[1] - x[1]) < 6)) hits.push(x);
            }
          }
        }
      }
      for (const x of hits) foundX.push(`${a.name} X ${b.name} @ (${Math.round(x[0])},${Math.round(x[1])})`);
    }
  }
  if (foundX.length > 0) {
    throw new Error(`Crossing regressions (${foundX.length}):\n  ${foundX.join("\n  ")}`);
  }

  // 4. Zero orphans, single connected component, and zero perimeter wire detours
  const adj = new Map(geom.nodes.map((n) => [n.id, new Set()]));
  for (const e of geom.edges) {
    if (e.from !== e.to) {
      adj.get(e.from).add(e.to);
      adj.get(e.to).add(e.from);
    }
  }
  for (const u of geom.unions) {
    const members = [...u.partnerNodes, ...u.childNodes].map((n) => n.id);
    for (let i = 1; i < members.length; i++) {
      adj.get(members[0]).add(members[i]);
      adj.get(members[i]).add(members[0]);
    }
  }
  const orphans = geom.nodes.filter((n) => adj.get(n.id).size === 0).map((n) => n.id);
  if (orphans.length > 0) throw new Error(`Orphan nodes: ${orphans.join(", ")}`);
  const visited = new Set();
  let components = 0;
  for (const n of geom.nodes) {
    if (visited.has(n.id)) continue;
    components++;
    const stack = [n.id];
    visited.add(n.id);
    while (stack.length) {
      for (const nxt of adj.get(stack.pop())) {
        if (!visited.has(nxt)) {
          visited.add(nxt);
          stack.push(nxt);
        }
      }
    }
  }
  if (components !== 1) throw new Error(`Expected 1 connected web, found ${components} components`);

  const x0 = Math.min(...geom.nodes.map((n) => n._rect.x));
  const y0 = Math.min(...geom.nodes.map((n) => n._rect.y));
  const x1 = Math.max(...geom.nodes.map((n) => n._rect.x + n._rect.w));
  const y1 = Math.max(...geom.nodes.map((n) => n._rect.y + n._rect.h));
  const detours = [];
  for (const e of geom.edges) {
    let len = 0, maxOut = 0;
    for (let i = 1; i < e.pts.length; i++) len += Math.hypot(e.pts[i][0] - e.pts[i - 1][0], e.pts[i][1] - e.pts[i - 1][1]);
    for (const [px, py] of e.pts) maxOut = Math.max(maxOut, x0 - px, px - x1, y0 - py, py - y1);
    if ((len > 800 && maxOut > 45) || maxOut > 60) {
      detours.push(`${e.from}->${e.to} (len=${Math.round(len)}, maxOut=${Math.round(maxOut)})`);
    }
  }
  if (detours.length > 0) throw new Error(`Perimeter wire detours:\n  ${detours.join("\n  ")}`);

  const places = {
    settlements: {},
    titles: {},
    regions: Object.fromEntries(bandSpecs.map((b) => [b.label, [b.left, b.top, b.right - b.left, b.bottom - b.top]])),
  };

  // Validate any cross-sheet deep links against common.js canonical IDS.
  const validEvents = new Set(IDS.events);
  const validPhase = new Set(IDS.phaseCards);
  const deepLink = (label, sheetKey, kind, targetId) => {
    if (kind === "event" && !validEvents.has(targetId)) throw new Error(`Invalid timeline event deep link: ${targetId}`);
    if (kind === "item" && !validPhase.has(targetId)) throw new Error(`Invalid phase card deep link: ${targetId}`);
    return { label: curly(label), hash: `#${IDS.sheets[sheetKey]}?${kind}=${targetId}` };
  };

  // Build 5 per-volume books matching EXPECTED_BOOKS order (every route has stops.length >= 2 and full visits).
  const nodeNameById = new Map(rawNodes.map((n) => [n.id, n.name]));
  const buildVolumeBook = (title, limits, routeDefs) => {
    const bookSt = sourceTable();
    const routes = routeDefs.map((rd) => {
      if (!Array.isArray(rd.visits) || rd.visits.length < 2) {
        throw new Error(`Route "${rd.name}" in "${title}" must have >= 2 visits`);
      }
      const stops = rd.visits.map((v) => {
        const nm = nodeNameById.get(v.nodeId);
        if (!nm) throw new Error(`Unknown stop nodeId: ${v.nodeId}`);
        return nm;
      });
      const visits = rd.visits.map((v) => ({
        id: v.visitId,
        place: nodeNameById.get(v.nodeId),
        label: curly(v.label),
        locator: curly(v.locator),
        note: curly(v.note),
        refs: bookSt.refs(v.sources),
        ...(v.links?.length ? { links: v.links } : {}),
      }));
      const routeSources = rd.sources?.length ? rd.sources : rd.visits.flatMap((v) => v.sources);
      return {
        name: curly(rd.name),
        time: curly(rd.time),
        ...(rd.major ? { major: true } : {}),
        note: curly(rd.note),
        stops,
        visits,
        refs: bookSt.refs(routeSources),
      };
    });
    return {
      title: curly(title),
      series: TITLE,
      limits: curly(limits),
      sources: bookSt.list,
      routes,
    };
  };

  const volumeBooks = [
    // book-01.json: Nightborn: Coldfire Rising
    buildVolumeBook(
      EXPECTED_BOOKS[0],
      "Covers the Year 1–2 colony generation from Nightborn: Coldfire Rising (DAW Books, 2023). Living Julian Case stays distinct from the nocturnal Faux-Julian construct, and Pravida’s Year 2 forest watcher bridges directly into her Year 41 proclamation.",
      [
        {
          name: "Colony founders and the sacrifice pattern",
          time: "Year 1–2 A.S.",
          major: true,
          note: "Follows Leon Case, his late son Julian, Faux-Julian, Annalise Perez, Tia Reyes, Ian Casca, Dr. Angela Carmelo, Danika Lin, Sky Rachkovsky, and Pravida Rakhi across landing and the first sacrifice.",
          visits: [
            {
              visitId: "nb-founders/leon-case", nodeId: "leon-case", label: "First commander on Erna",
              locator: "NB Ch. 1–3, 22", sources: [CITE.NB_01, CITE.NB_03, CITE.NB_22],
              note: "Leading the sleepers down from ninety-year orbit, Case names Erna and seals the palisade on Day 17 with his own blood.",
              links: [
                deepLink("Erna colony landing", "timeline", "event", "cf-landing"),
                deepLink("Day 17 gate sacrifice", "timeline", "event", "cf-leo-sacrifice"),
                deepLink("Gate blood-ward working", "phase", "item", "work-gate-blood"),
              ],
            },
            {
              visitId: "nb-founders/julian-case", nodeId: "julian-case", label: "Grief from 432 Madison",
              locator: "NB Ch. 2, 20", sources: [CITE.NB_02, CITE.NB_20],
              note: "Guilt over the elevated-train crash that killed his young son shapes Leo’s vulnerability once nocturnal fae currents wake.",
            },
            {
              visitId: "nb-founders/faux-julian", nodeId: "faux-julian", label: "True night mimic",
              locator: "NB Ch. 10–11", sources: [CITE.NB_10, CITE.NB_11],
              note: "Erna’s responsive currents fashion a predatory boy-double inside Pod 4 on Day 7 to drain Leo’s life.",
              links: [
                deepLink("First true night", "timeline", "event", "cf-true-night"),
                deepLink("Phase I responsive fae", "phase", "item", "phase-1-responsive"),
              ],
            },
            {
              visitId: "nb-founders/annalise-perez", nodeId: "annalise-perez", label: "Medic breaks the lure",
              locator: "NB Ch. 11, 20", sources: [CITE.NB_11, CITE.NB_20],
              note: "Annalise Perez fights off the mimic at Leo’s bedside, isolates Ernan penicillin, and shares his final week alive.",
            },
            {
              visitId: "nb-founders/tia-reyes", nodeId: "tia-reyes", label: "First nightborn fatality",
              locator: "NB Ch. 3–4", sources: [CITE.NB_03, CITE.NB_04],
              note: "Geologist Tia Reyes dies beyond the southern fence in Day 2’s phantom infant attack, proving thoughts take flesh.",
            },
            {
              visitId: "nb-founders/ian-casca", nodeId: "ian-casca", label: "Landing module sacrifice",
              locator: "NB Ch. 10, 17", sources: [CITE.NB_10, CITE.NB_17],
              note: "After coining the word fae, Casca bombs the Landing Module on Day 13 and locks sorcery to personal loss.",
              links: [
                deepLink("Casca’s Day 13 blast", "timeline", "event", "cf-casca-sacrifice"),
                deepLink("Landing module blast", "phase", "item", "work-landing-blast"),
                deepLink("Phase II sacrifice pattern", "phase", "item", "phase-2-sacrifice"),
              ],
            },
            {
              visitId: "nb-founders/angela-carmelo", nodeId: "angela-carmelo", label: "First blood-ward working",
              locator: "NB Ch. 19, 23", sources: [CITE.NB_19, CITE.NB_23],
              note: "Dr. Carmelo turns Casca’s ruin into blood-painted palisade wards on Day 14 and assumes second command.",
              links: [deepLink("Day 14 blood-ward", "timeline", "event", "cf-angie-ward")],
            },
            {
              visitId: "nb-founders/danika-lin", nodeId: "danika-lin", label: "First sanctuary tent",
              locator: "NB Ch. 13, 18, 22", sources: [CITE.NB_13, CITE.NB_18, CITE.NB_22],
              note: "Chaplain Dani raises a non-sectarian chapel tent, adapts Terran psalms against night terrors, and guides mourning.",
            },
            {
              visitId: "nb-founders/sky-rachkovsky", nodeId: "sky-rachkovsky", label: "Year 2 free election",
              locator: "NB Ch. 14 & Epilogue", sources: [CITE.NB_14, CITE.NB_EPI],
              note: "Hunter Anton Rachkovsky wins Erna’s first six-candidate ballot at midnight ending Year 2.",
            },
            {
              visitId: "nb-founders/pravida-rakhi", nodeId: "pravida-rakhi", label: "Forest watcher at Year 2",
              locator: "NB Epilogue", sources: [CITE.NB_EPI],
              note: "Joining Angie’s dawn expedition with Sky’s kit, xenobiologist Pravida investigates the first proto-rakh watcher.",
              links: [deepLink("Proto-rakh contact", "timeline", "event", "cf-proto-rakh")],
            },
          ],
        },
      ]
    ),

    // book-02.json: Dominion
    buildVolumeBook(
      EXPECTED_BOOKS[1],
      "Covers the Year 613 A.S. novella Dominion (in Nightborn: Coldfire Rising, DAW Books, 2023), bridging Gerald Tarrant’s Merentha fall to his five-century rule over the Forbidden Forest.",
      [
        {
          name: "Forbidden Forest oath and knight",
          time: "Year 613 A.S.",
          major: true,
          note: "Traces Gerald Tarrant’s entry into the Forbidden Forest, his blood-marked restoration of wolf-bound Amoril, and his calculated release of Fae-immune knight Faith.",
          visits: [
            {
              visitId: "dom-forest/gerald-tarrant", nodeId: "gerald-tarrant", label: "Subduing the Forest maelstrom",
              locator: "DOM Year 613, pp. 246–283", sources: [CITE.DOM],
              note: "Nearly three centuries into undeath, Tarrant tames the chaotic woods, shifts from blood to fear, and conceives his twilight canopy.",
              links: [deepLink("Forest canopy symbiosis", "phase", "item", "work-dominion-canopy")],
            },
            {
              visitId: "dom-forest/amoril", nodeId: "amoril", label: "Restored under blood oath",
              locator: "DOM Year 613, pp. 264–279", sources: [CITE.DOM],
              note: "Freed from white-wolf shape by Tarrant’s coldfire blade, vain albino sorcerer Amoril ingests his master’s blood in permanent fealty.",
              links: [deepLink("Amoril’s Year 613 oath", "timeline", "event", "cf-dominion-amoril")],
            },
            {
              visitId: "dom-forest/faith", nodeId: "faith", label: "Fae-immune knight released",
              locator: "DOM Year 613, pp. 251–295", sources: [CITE.DOM],
              note: "Snared in forest vines yet untouched by sorcery, Church huntress Faith walks south bearing Tarrant’s challenge to her order.",
              links: [deepLink("Faith freed southward", "timeline", "event", "cf-dominion-faith")],
            },
          ],
        },
      ]
    ),

    // book-03.json: Black Sun Rising
    buildVolumeBook(
      EXPECTED_BOOKS[2],
      "Covers Black Sun Rising (DAW Books, 1991), from the ~347 A.S. Merentha prologue through the October 1246–March 1247 Rakhlands campaign and Lema’s collapse.",
      [
        {
          name: "Merentha fall and Rakhlands quest",
          time: "~347 & Oct 1246–Mar 1247 A.S.",
          major: true,
          note: "Links Gerald Tarrant’s Merentha family slaughter and surviving heir Eric to Damien Vryce’s expedition with Ciani, Senzei, Hesseth, and the Pierced One against Lema.",
          visits: [
            {
              visitId: "bsr-quest/gerald-tarrant", nodeId: "gerald-tarrant", label: "Neocount trades his soul",
              locator: "B1 Prologue, Ch. 25", sources: [CITE.B1_PRO, CITE.B1_25],
              note: "Dying of heart failure at twenty-nine, Merentha’s lord seals nine centuries of darkness before unmasking himself in the Forest keep.",
              links: [
                deepLink("Merentha compact (~347)", "timeline", "event", "cf-merentha-sacrifice"),
                deepLink("Merentha pact mechanics", "phase", "item", "work-merentha-pact"),
              ],
            },
            {
              visitId: "bsr-quest/almea-tarrant", nodeId: "almea-tarrant", label: "Sacrificed on Merentha’s table",
              locator: "B1 Prologue, p. 11; Epilogue", sources: [CITE.B1_PRO, CITE.B1_EPI],
              note: "Almea’s slow ritual murder anchors the Hunter’s subterranean replica worktable centuries later.",
            },
            {
              visitId: "bsr-quest/tory-alix", nodeId: "tory-alix", label: "Two younger children slain",
              locator: "B1 Prologue, p. 12", sources: [CITE.B1_PRO],
              note: "Nine-year-old Tory and five-year-old Alix die beside their mother inside the cavern beneath Merentha Castle.",
            },
            {
              visitId: "bsr-quest/eric-tarrant", nodeId: "eric-tarrant", label: "Absent eldest heir escapes",
              locator: "B1 Prologue, p. 12", sources: [CITE.B1_PRO],
              note: "Staying away from home that night, eleven-year-old Eric survives to perpetuate House Tarrant for nearly a millennium.",
            },
            {
              visitId: "bsr-quest/patriarch-jaxom", nodeId: "patriarch-jaxom", label: "Relic vault Solar flask",
              locator: "B1 Ch. 2, 13", sources: [CITE.B1_02, CITE.B1_13],
              note: "Reluctant to license Church sorcery, Jaggonath’s Patriarch still entrusts Damien with the cathedral’s final Solar-fae vial.",
              links: [deepLink("Damien arrives in Jaggonath", "timeline", "event", "cf-bsr-jaggonath")],
            },
            {
              visitId: "bsr-quest/damien-vryce", nodeId: "damien-vryce", label: "Nightmare channel forged",
              locator: "B1 Ch. 1, 28, 38", sources: [CITE.B1_01, CITE.B1_28, CITE.B1_38],
              note: "Warrior-priest Damien gives his blood and fears on the Rakhland shore so the Hunter can fight beside them.",
            },
            {
              visitId: "bsr-quest/ciani-faraday", nodeId: "ciani-faraday", label: "Six stolen years restored",
              locator: "B1 Ch. 1, 10, 45–46", sources: [CITE.B1_01, CITE.B1_10, CITE.B1_45, CITE.B1_46],
              note: "Stripped of six years of memory in Jaggonath, adept Ciani recovers her past at Lema and remains loremaster among the rakh.",
            },
            {
              visitId: "bsr-quest/senzei-reese", nodeId: "senzei-reese", label: "Shoppe sacrifice and pass",
              locator: "B1 Ch. 10, 34", sources: [CITE.B1_10, CITE.B1_34],
              note: "Non-adept assistant Senzei burns the Fae Shoppe to save Ciani, then falls to an eastern pass illusion ambush.",
              links: [
                deepLink("Fae Shoppe block", "timeline", "event", "cf-bsr-shoppe"),
                deepLink("Senzei’s pass death", "timeline", "event", "cf-senzei"),
                deepLink("Shoppe sacrificial block", "phase", "item", "work-shoppe-block"),
              ],
            },
            {
              visitId: "bsr-quest/hesseth", nodeId: "hesseth", label: "Khrast guide answers Calling",
              locator: "B1 Ch. 34, 38, 46", sources: [CITE.B1_34, CITE.B1_38, CITE.B1_46],
              note: "Answering Senzei’s Calling across the plains, rakh shaman Hesseth leads the humans east and insists on sailing across the sea.",
            },
            {
              visitId: "bsr-quest/pierced-one", nodeId: "pierced-one", label: "Subterranean Lema guide",
              locator: "B1 Ch. 38, 40–43", sources: [CITE.B1_38, CITE.B1_40, CITE.B1_43],
              note: "Testing Damien with the coldfire blade, the cave-rakh elder guides the companions through taboo fault warrens.",
            },
            {
              visitId: "bsr-quest/master-lema", nodeId: "master-lema", label: "Triple-fault citadel collapses",
              locator: "B1 Ch. 29, 44–45", sources: [CITE.B1_29, CITE.B1_44, CITE.B1_45],
              note: "Lema’s ancient human sorceress perishes when Tarrant snaps her decades-old seismic wards above the fault junction.",
              links: [deepLink("Fall of Lema’s citadel", "timeline", "event", "cf-bsr-lema-fall")],
            },
            {
              visitId: "bsr-quest/calesta", nodeId: "calesta", label: "Symbiote unmasked in Forest",
              locator: "B1 Ch. 29, 42, Epilogue", sources: [CITE.B1_29, CITE.B1_42, CITE.B1_EPI],
              note: "Surviving Lema’s ruin, sadistic demon Calesta visits the Hunter’s keep and provokes a trans-oceanic blood feud.",
            },
          ],
        },
        {
          name: "Jaggonath margins and pleasure shrine",
          time: "1246–1247 A.S.",
          major: false,
          note: "Tracks Narilka Lessing’s nocturnal escape from the Hunter after leaving Gresham’s shop alongside Karril’s intervention in the Temple of Pleasure.",
          visits: [
            {
              visitId: "bsr-jagg/gresham-alder", nodeId: "gresham-alder", label: "Late dusk dismissal",
              locator: "B1 Ch. 3, p. 42", sources: [CITE.B1_03],
              note: "Silversmith employer Gresham Alder keeps young clerk Narilka downstairs until dusk before sending her home.",
            },
            {
              visitId: "bsr-jagg/narilka-lessing", nodeId: "narilka-lessing", label: "Spared on the road",
              locator: "B1 Ch. 3, pp. 42–49", sources: [CITE.B1_03],
              note: "Walking home past dark, Narilka endures a terrifying encounter that marks her future ties to House Tarrant.",
            },
            {
              visitId: "bsr-jagg/karril", nodeId: "karril", label: "Pleasure shrine bargain",
              locator: "B1 Ch. 10–11", sources: [CITE.B1_10, CITE.B1_11],
              note: "Worshiped as a local god in Jaggonath, Karril briefs Damien and binds his old acquaintance to guard Ciani.",
              links: [deepLink("Karril’s early contact", "timeline", "event", "cf-karril-contact")],
            },
            {
              visitId: "bsr-jagg/gerald-tarrant", nodeId: "gerald-tarrant", label: "Swears Ciani’s safety",
              locator: "B1 Ch. 11, 25", sources: [CITE.B1_11, CITE.B1_25],
              note: "Honoring Karril’s price, the Hunter gives his solemn word never to harm Ciani before receiving Damien at his keep.",
              links: [deepLink("Audience at the Forest keep", "timeline", "event", "cf-bsr-forest-keep")],
            },
          ],
        },
      ]
    ),

    // book-04.json: When True Night Falls
    buildVolumeBook(
      EXPECTED_BOOKS[3],
      "Covers When True Night Falls (DAW Books, 1993), tracking the Novatlantis crossing, Mercia’s coup, Kierstaad’s murdered household, and Iso Rashi’s southern citadel; Impostor Kierstaad never merges with Leman Kierstaad.",
      [
        {
          name: "Eastern voyage, Mercia and Wasting",
          time: "Mar–late 1247 A.S.",
          major: true,
          note: "Follows Damien across Novatlantis with Capt. Rozca and Rasya into Mercia’s power struggle, through Jenseny’s rescue and Hesseth’s death to Katassah, Iso Rashi, and The Unnamed.",
          visits: [
            {
              visitId: "wtnf-east/damien-vryce", nodeId: "damien-vryce", label: "Five midmonths over deep water",
              locator: "B2 Ch. 1–2, 20", sources: [CITE.B2_01, CITE.B2_02, CITE.B2_20],
              note: "Sustaining a starved Hunter across Earth-fae-dead seas, Damien leads the three-person hunt onto the Eastern Continent.",
            },
            {
              visitId: "wtnf-east/lio-rozca", nodeId: "lio-rozca", label: "Decoy sail out of Mercia",
              locator: "B2 Ch. 4, 8, 12", sources: [CITE.B2_04, CITE.B2_08, CITE.B2_12],
              note: "Converted in Mercia Cathedral, Golden Glory’s master invokes port law to outwit Toshida and cover Damien’s escape.",
            },
            {
              visitId: "wtnf-east/rasya-maradez", nodeId: "rasya-maradez", label: "Pilot lost in Lural",
              locator: "B2 Ch. 2, 6, 49", sources: [CITE.B2_02, CITE.B2_06, CITE.B2_49],
              note: "Shipboard navigator and Damien’s lover across Novatlantis, Rasya survives Golden Glory’s wreck only to be lynched ashore.",
            },
            {
              visitId: "wtnf-east/andir-toshida", nodeId: "andir-toshida", label: "Regent seizes Mercia’s throne",
              locator: "B2 Ch. 4, 8, 49", sources: [CITE.B2_04, CITE.B2_08, CITE.B2_49],
              note: "Striking a wary harbor truce with Damien, Toshida later burns the Matria and channels fifty thousand citizens via Divining.",
              links: [
                deepLink("Arrival in Mercia", "timeline", "event", "cf-wtnf-mercia"),
                deepLink("Toshida coup and broken pact", "timeline", "event", "cf-wtnf-toshida-compact"),
              ],
            },
            {
              visitId: "wtnf-east/matria-mercia", nodeId: "matria-mercia", label: "Cathedral web overthrown",
              locator: "B2 Ch. 7, 11, 14, 49", sources: [CITE.B2_07, CITE.B2_11, CITE.B2_14, CITE.B2_49],
              note: "Linked secretly to northern disguised rakh Matrias, Mercia’s oracle issues execution dispatches before Toshida burns her publicly.",
            },
            {
              visitId: "wtnf-east/miranda-kierstaad", nodeId: "miranda-kierstaad", label: "Wrought-glass garden memory",
              locator: "B2 Ch. 13, 15, 19", sources: [CITE.B2_13, CITE.B2_15, CITE.B2_19],
              note: "Six years dead before the invasion, Miranda leaves behind the glass garden that exposes the keep’s changed habits.",
            },
            {
              visitId: "wtnf-east/leman-kierstaad", nodeId: "leman-kierstaad", label: "Coastal lord betrayed",
              locator: "B2 Ch. 5, 28, 34", sources: [CITE.B2_05, CITE.B2_28, CITE.B2_34],
              note: "Protector Kierstaad admits southern envoys to warn northern cities, only to be slain when Iso Rashi breaks the truce.",
            },
            {
              visitId: "wtnf-east/impostor-kierstaad", nodeId: "impostor-kierstaad", label: "Shapeshifter holds the keep",
              locator: "B2 Ch. 5, 15, 19", sources: [CITE.B2_05, CITE.B2_15, CITE.B2_19],
              note: "Wearing the murdered Protector’s stolen form, a selectively bred eastern rakh sets seismic ambushes along the coast.",
            },
            {
              visitId: "wtnf-east/jenseny-kierstaad", nodeId: "jenseny-kierstaad", label: "Terata rescue and binding",
              locator: "B2 Ch. 13, 27, 47", sources: [CITE.B2_13, CITE.B2_27, CITE.B2_47],
              note: "Freed from Terata Island’s traps, hidden adept Jenseny seals Iso Rashi in soft-tide currents at the cost of her life.",
              links: [
                deepLink("Terata Island rescue", "timeline", "event", "cf-wtnf-terata"),
                deepLink("Soft-tide tidal binding", "phase", "item", "work-soft-tide"),
                deepLink("Tidal fae current", "phase", "item", "fae-tidal"),
              ],
            },
            {
              visitId: "wtnf-east/hesseth", nodeId: "hesseth", label: "Human guise to The Wasting",
              locator: "B2 Ch. 2, 28, 39", sources: [CITE.B2_02, CITE.B2_28, CITE.B2_39],
              note: "Reshaped into human form for Mercia, Hesseth fosters Jenseny as “kasa” and yields her life crossing The Wasting.",
              links: [deepLink("Hesseth dies in The Wasting", "timeline", "event", "cf-hesseth")],
            },
            {
              visitId: "wtnf-east/katassah", nodeId: "katassah", label: "Rebel captain charters Siren",
              locator: "B2 Ch. 40, 44, 48–49", sources: [CITE.B2_40, CITE.B2_44, CITE.B2_48, CITE.B2_49],
              note: "Turning against Iso Rashi’s rule, rakh captain Katassah unlocks the cell so he releases Damien and hijacks Silver Siren north.",
            },
            {
              visitId: "wtnf-east/iso-rashi", nodeId: "iso-rashi", label: "Body-hopping monarch bound",
              locator: "B2 Ch. 26–27, 46–47", sources: [CITE.B2_26, CITE.B2_27, CITE.B2_46, CITE.B2_47],
              note: "Anchored to an aging body in glass, the Third Expedition immortal loses his hosts when Jenseny’s tidal net closes.",
              links: [deepLink("Undying Prince bound", "timeline", "event", "cf-wtnf-prince-bound")],
            },
            {
              visitId: "wtnf-east/the-unnamed", nodeId: "the-unnamed", label: "Compact broken at Mercia",
              locator: "B2 Ch. 49 & Epilogue", sources: [CITE.B2_49, CITE.B2_EPI],
              note: "When Tarrant’s shared Divining saves Mercia’s city, the dark collective dismisses Calesta and summons its servant to answer.",
            },
          ],
        },
      ]
    ),

    // book-05.json: Crown of Shadows
    buildVolumeBook(
      EXPECTED_BOOKS[4],
      "Covers Crown of Shadows (DAW Books, 1995), from the ~1242 Eighth Purge through Mount Shaitan, River Lethe, and the 1248 epilogues; Riven Forrest and the Black Ridge stranger stay open.",
      [
        {
          name: "Merentha purge, Shaitan and Lethe",
          time: "~1242 & 1248 A.S.",
          major: true,
          note: "Follows House Tarrant’s Eighth Purge and Andrys’s marriage beside Tarrant’s Shaitan sacrifice, Patriarch Jaxom’s Lethe seal, Riven Forrest, and Black Ridge Pass.",
          visits: [
            {
              visitId: "cos-arc/samiel-tarrant", nodeId: "samiel-tarrant", label: "Eighth Tarrant purge",
              locator: "B3 Prologue, pp. 14–19", sources: [CITE.B3_PRO],
              note: "Claiming Merentha’s forbidden coronet brings the immortal founder home to cut down Samiel and the whole household.",
              links: [deepLink("Merentha eighth purge", "timeline", "event", "cf-merentha-massacre")],
            },
            {
              visitId: "cos-arc/andrys-tarrant", nodeId: "andrys-tarrant", label: "Eighth Survivor’s crusade",
              locator: "B3 Prologue, Ch. 9, 40, 43", sources: [CITE.B3_PRO, CITE.B3_09, CITE.B3_40, CITE.B3_43],
              note: "Coerced by Calesta into leading the Forest strike in replica armor, Andrys claims the Hunter’s execution and weds in peace.",
              links: [
                deepLink("Jaggonath riots and Andrys", "timeline", "event", "cf-cos-andrys-riots"),
                deepLink("Merentha wedding", "timeline", "event", "cf-cos-merentha-wedding"),
              ],
            },
            {
              visitId: "cos-arc/gresham-alder", nodeId: "gresham-alder", label: "Replica sun regalia",
              locator: "B3 Ch. 5, 20, 30", sources: [CITE.B3_05, CITE.B3_20, CITE.B3_30],
              note: "Master smith Gresham finishes Andrys’s Revivalist breastplate and blesses Narilka when she rides north after him.",
            },
            {
              visitId: "cos-arc/narilka-lessing", nodeId: "narilka-lessing", label: "Slays Amoril and weds",
              locator: "B3 Ch. 7, 39, 43", sources: [CITE.B3_07, CITE.B3_39, CITE.B3_43],
              note: "Braving the collapsing Forest to save Andrys, Narilka flips mutated Amoril to his death and enters Merentha as bride.",
            },
            {
              visitId: "cos-arc/amoril", nodeId: "amoril", label: "Trace-blood betrayal at keep",
              locator: "B3 Ch. 12, 34, 39", sources: [CITE.B3_12, CITE.B3_34, CITE.B3_39],
              note: "Surrendering Tarrant’s blood to The Unnamed buys Amoril a freezing remaking before his fatal parapet plunge.",
            },
            {
              visitId: "cos-arc/damien-vryce", nodeId: "damien-vryce", label: "Resigns priesthood for Shaitan",
              locator: "B3 Ch. 26, 36, 42", sources: [CITE.B3_26, CITE.B3_36, CITE.B3_42],
              note: "Laying down his vows to escort Tarrant up Mount Shaitan, Damien survives to hold the dying Patriarch upright in River Lethe.",
            },
            {
              visitId: "cos-arc/gerald-tarrant", nodeId: "gerald-tarrant", label: "Supreme Shaitan self-sacrifice",
              locator: "B3 Ch. 36, 38, 40", sources: [CITE.B3_36, CITE.B3_38, CITE.B3_40],
              note: "Voluntarily surrendering his own life in Shaitan’s crater destroys Calesta, ends his compact, and fractures the old sorcery.",
              links: [
                deepLink("Mount Shaitan binding", "timeline", "event", "cf-mount-shaitan"),
                deepLink("Shaitan self-sacrifice", "phase", "item", "work-shaitan-binding"),
                deepLink("Phase III self-sacrifice", "phase", "item", "phase-3-self-sacrifice"),
              ],
            },
            {
              visitId: "cos-arc/patriarch-jaxom", nodeId: "patriarch-jaxom", label: "River Lethe arterial seal",
              locator: "B3 Ch. 18, 42", sources: [CITE.B3_18, CITE.B3_42],
              note: "Awakened by Tarrant’s cobalt crystal, the seventy-two-year-old Patriarch sheds his blood in River Lethe to lock the new Pattern.",
              links: [
                deepLink("River Lethe arterial seal", "timeline", "event", "cf-cos-lethe-seal"),
                deepLink("Lethe arterial working", "phase", "item", "work-lethe-seal"),
              ],
            },
            {
              visitId: "cos-arc/riven-forrest", nodeId: "riven-forrest", label: "Toast at Hunt Shoppe",
              locator: "B3 Ch. 44", sources: [CITE.B3_44],
              note: "Raising warmed blood to the Hunter’s office portrait as “Dad,” extralegal tracker Riven leaves his lineage unanswered.",
              links: [deepLink("Riven Forrest epilogue", "timeline", "event", "cf-riven-born")],
            },
            {
              visitId: "cos-arc/black-ridge-stranger", nodeId: "black-ridge-stranger", label: "Identity-suicide loophole",
              locator: "B3 Ch. 45", sources: [CITE.B3_45],
              note: "Watching the Forest burn at Black Ridge Pass, a dark-eyed marksman explains how renouncing one’s self might endure.",
              links: [
                deepLink("Black Ridge dawn", "timeline", "event", "cf-cos-black-ridge-dawn"),
                deepLink("Identity-suicide loophole", "phase", "item", "work-identity-loophole"),
              ],
            },
          ],
        },
        {
          name: "The Unnamed and Shaitan’s Iezu brood",
          time: "1248 A.S.",
          major: false,
          note: "Separates planetary Dark-Fae entity The Unnamed from the stranded alien Mother on Mount Shaitan and traces Karril, Calesta, and Saris.",
          visits: [
            {
              visitId: "cos-powers/the-unnamed", nodeId: "the-unnamed", label: "Planetary dark-fae patron",
              locator: "B3 Ch. 12, 19, 34", sources: [CITE.B3_12, CITE.B3_19, CITE.B3_34],
              note: "Independent of Shaitan’s nest, the malice-born collective grants Tarrant a one-month reprieve from Hell before losing its claim.",
              links: [
                deepLink("Tarrant’s Hell reprieve", "timeline", "event", "cf-cos-tarrant-hell"),
                deepLink("Dark Fae current", "phase", "item", "fae-dark"),
              ],
            },
            {
              visitId: "cos-powers/mother-iezu", nodeId: "mother-iezu", label: "Alien starship on Shaitan",
              locator: "B3 Ch. 27, 36, 38", sources: [CITE.B3_27, CITE.B3_36, CITE.B3_38],
              note: "Nesting inside the volcano, the stranded living vessel reveals how she blended human soul-strands to create her children.",
              links: [deepLink("Iezu origin seam", "phase", "item", "seam-iezu-origin")],
            },
            {
              visitId: "cos-powers/karril", nodeId: "karril", label: "Karril breaks Iezu law",
              locator: "B3 Ch. 17–21, 33, 36", sources: [CITE.B3_17, CITE.B3_21, CITE.B3_33, CITE.B3_36],
              note: "Escorting Damien into Hell and shielding Tarrant on Shaitan’s flank, Karril risks his Mother’s judgment to block Calesta.",
            },
            {
              visitId: "cos-powers/calesta", nodeId: "calesta", label: "Symbiote predator defeated",
              locator: "B3 Ch. 9, 36, 38", sources: [CITE.B3_09, CITE.B3_36, CITE.B3_38],
              note: "Bound indivisibly to Tarrant’s flesh and soul at Shaitan’s rim, sadistic brother Calesta is consumed by the Binding.",
              links: [deepLink("Mount Shaitan binding", "timeline", "event", "cf-mount-shaitan")],
            },
            {
              visitId: "cos-powers/saris", nodeId: "saris", label: "Saris at the Merentha wedding",
              locator: "B3 Ch. 14, 43", sources: [CITE.B3_14, CITE.B3_43],
              note: "Having warded Narilka against Calesta’s lures, Saris masks the wedding storm and weighs Karril’s proposal of Iezu parenthood.",
            },
          ],
        },
      ]
    ),
  ];

  const bookFiles = volumeBooks.map((_, idx) => `book-0${idx + 1}.json`);

  const map = {
    version: 1,
    id: IDS.sheets.genealogy,
    name: "Twelve-Century Lineages, Pacts & Iezu Tree",
    title: TITLE,
    author: AUTHOR,
    category: CATEGORY,
    layout: "dense",
    preview: [14, 14, 1372, 932],
    geography: "geography.json",
    places: "places.json",
    books: bookFiles,
  };

  // Remove stale single-book file if present from pre-reconciliation runs.
  const staleBook = path.join(dir, "coldfire-genealogy.json");
  if (fs.existsSync(staleBook)) fs.unlinkSync(staleBook);

  writeJSON(path.join(dir, "map.json"), map);
  writeJSON(path.join(dir, "geography.json"), geography);
  writeJSON(path.join(dir, "places.json"), places);
  volumeBooks.forEach((bk, idx) => writeJSON(path.join(dir, bookFiles[idx]), bk));
  writeStage(dir, "live");

  const stats = weigh(path.join(dir, "map.json"));
  return {
    ...stats,
    nodes: geom.nodes.length,
    unions: geom.unions.length,
    edges: geom.edges.length,
    hiddenEdges: hiddenEdges.length,
    crossings: foundX.length,
    piercings: piercingIssues.length,
    orphans: orphans.length,
    components,
    detours: detours.length,
    books: bookFiles.length,
  };
}

if (require.main === module) {
  const outBase = process.argv[2];
  const res = buildGenealogy(outBase);
  console.log(
    `coldfire-genealogy built: ${res.nodes} nodes, ${res.unions} unions, ${res.edges} zoom-1 edges (${res.hiddenEdges} hidden), ` +
    `${res.crossings} crossings, ${res.piercings} piercings, ${res.orphans} orphans, ${res.components} component(s), ` +
    `${res.detours} detours, ${(res.bytes / 1024).toFixed(1)} / ${(res.limit / 1024).toFixed(0)} KiB`
  );
}

module.exports = { buildGenealogy };
