"use strict";

// Stage 4 Cold-Room Sheet Generator — Sheet 3: `wizard-knight-genealogy`
// Chart form: `genealogy` ("Bloodlines, Realms & Masks")
// Derived strictly from the 113-unit cold-room primary-text extraction and shared registry.

const path = require("path");
const { tree, regions } = require("../../kit/tree");
const {
  BRIEF,
  TITLE,
  AUTHOR,
  CATEGORY,
  CITE,
  IDS,
  writeCompactJSON,
  writeStage,
  curly,
  sourceTable,
  resolveSheetDir,
} = require("./common");

const SHEET_ID = IDS.sheets.genealogy;

// Six horizontal realm & generation bands inside y = 66..900
// (cartouche occupies y = 14..58; bottom legend occupies y >= 911)
const ROWS = [128, 264, 402, 542, 682, 824];
const BUS_Y = [174, 310, 448, 590, 728];

const HOUSES = [
  {
    id: "upper",
    name: "Elysion & Skai",
    color: "#8b6d29",
    note: curly("Beings of the three highest worlds: Elysion, Kleos, and Skai, including Valfather’s household, his Valkyrie, and his hound and steed."),
  },
  {
    id: "giants",
    name: "Jotunland",
    color: "#4a6a7d",
    note: curly("Frost Giants and Angrborn descending from primal Ymir, Bergelmir, and mother Angr across Utgard and Jotunland."),
  },
  {
    id: "celidon",
    name: "House of Celidon",
    color: "#8e3535",
    note: curly("Royal heirs of King Pholsung and King Uthor’s dragon-blooded children alongside Celidon’s dukes, barons, and Earl Marshal."),
  },
  {
    id: "griffinsford",
    name: "Griffinsford",
    color: "#2f6b47",
    note: curly("Black Berthold and Mag’s woodsmen family, the changeling knot linking Lost Able, Art, and Ben, and Gerda’s half-giant children."),
  },
  {
    id: "aelfrice",
    name: "Aelfrice & Below",
    color: "#74457c",
    note: curly("Kulili and the Aelf she shaped beneath Mythgarthr, Grengarm of the Griffin Grotto, and the blasphemous entity of Niflheim."),
  },
  {
    id: "companions",
    name: "Companions",
    color: "#7b5836",
    note: curly("Glennidam’s Toug household, Goldenlawn’s heirs, and the sworn knights and servants who ride beside Sir Able."),
  },
];

const BANDS = [
  {
    id: "band-upper",
    label: "Worlds 1–2 · Elysion, Kleos & First Progenitors",
    left: 20,
    right: 1380,
    top: 66,
    bottom: 196,
    kind: "world",
  },
  {
    id: "band-elders",
    label: "Skai hall, giant roots and royal kin",
    left: 20,
    right: 1380,
    top: 202,
    bottom: 334,
    kind: "realm",
  },
  {
    id: "band-courts",
    label: "Skai Kin, Utgard, Jotunhome & Griffinsford Parents",
    left: 20,
    right: 1380,
    top: 340,
    bottom: 472,
    kind: "generation",
  },
  {
    id: "band-heirs",
    label: "Dragon heirs, captors and changeling kin",
    left: 20,
    right: 1380,
    top: 478,
    bottom: 614,
    kind: "generation",
  },
  {
    id: "band-principal",
    label: "Principal generation · Sir Able and companions",
    left: 20,
    right: 1380,
    top: 620,
    bottom: 752,
    kind: "generation",
  },
  {
    id: "band-below",
    label: "Worlds 5–7 · Aelfrice, Muspel and Niflheim",
    left: 20,
    right: 1380,
    top: 758,
    bottom: 900,
    kind: "world",
  },
];

const ERAS = [
  {
    id: "ancient-roots",
    label: "Elder age and myths",
    shortLabel: "Elder age",
    order: 1,
    dates: "Before Vol. 1",
    note: curly("Elysion, Kleos, Skai, primal giants, Kulili’s shaping of the Aelf, and Celidon’s elder kings."),
  },
  {
    id: "knight-arc",
    label: "Vol. 1 · The Knight",
    shortLabel: "The Knight",
    order: 2,
    dates: "Years 1–5",
    note: curly("Able’s arrival, Disiri’s accolade, Garsecg at Glas, Sheerwall fealty, Beel’s embassy, and Grengarm."),
  },
  {
    id: "wizard-utgard",
    label: "Vol. 2 · Utgard & Glas",
    shortLabel: "Utgard & Glas",
    order: 3,
    dates: "Years 5–6",
    note: curly("Skai return, Toug’s blood-healing, Gilling’s court, Mag’s scroll, and Setr’s death on Aelfrice’s shore."),
  },
  {
    id: "greenflood-reveals",
    label: "Thortower & Greenflood",
    shortLabel: "Greenflood",
    order: 4,
    dates: "Year 6 & Frame",
    note: curly("Uthor’s dragon children, Escan’s secret heir, Setr’s old helm, and Art’s letter from Aelfrice."),
  },
];

const PRESETS = [
  {
    id: "all-realms",
    label: "All realms & reveals",
    note: curly("Full seven-world pedigree showing bloodlines, unions, oaths, and identity masks."),
    mode: "atlas",
    edgeLens: "all",
    showForms: false,
  },
  {
    id: "vol1-knight",
    label: "Vol. 1: The Knight",
    note: curly("Isolates lineages and disguises disclosed before Able returns from Skai."),
    mode: "era",
    era: "knight-arc",
    eraMode: "cumulative",
    edgeLens: "all",
    showForms: true,
  },
  {
    id: "bloodlines-hybrids",
    label: "Bloodlines & hybrids",
    note: curly("Focuses on royal dragon descent, giant ancestry, marriages, and concealed parentage."),
    mode: "atlas",
    edgeLens: "blood",
    showForms: false,
  },
  {
    id: "oaths-mirrors",
    label: "Oaths, masks & mirrors",
    note: curly("Isolates changeling swaps, blood covenants, possession, creation, and helm counterparts."),
    mode: "atlas",
    edgeLens: "ontological",
    showForms: true,
  },
  {
    id: "able-cone",
    label: "Sir Able’s lineage cone",
    note: curly("Centers on Art’s changeling knot, sworn companions, and blood covenants."),
    mode: "cone",
    focusId: "able_art",
    direction: "both",
    depth: 2,
    edgeLens: "all",
    showForms: true,
  },
];

function checkId(list, value, kind) {
  if (!list.includes(value)) {
    throw new Error(`Unknown ${kind} ID: ${value}`);
  }
  return value;
}

function makeForm(name, kind, context, extra = {}) {
  return { name: curly(name), kind, context: curly(context), ...extra };
}

function buildGenealogy(outBase) {
  const geoSrc = sourceTable();
  const r = (...cites) => geoSrc.refs(cites);

  const t = tree({ rows: ROWS, left: 28, right: 1372, gap: 15, couple: 34 });
  const addPerson = (id, row, name, epithet, more) => {
    checkId(IDS.nodes, id, "node");
    const { note, locator, refs, ...rest } = more;
    return t.person(id, row, curly(name), curly(epithet), {
      ...rest,
      note: curly(note),
      locator: curly(locator),
      refs,
    });
  };

  // === ROW 0 (5): Worlds 1–2 & First Progenitors ===
  addPerson("pholsung", 0, "King Pholsung", "Old King of Celidon", {
    house: "celidon",
    w: 108,
    eraSpan: [1, 4],
    note: "Former King of Celidon, grandfather of Lord Beel and reigning King Arnthor, and great-grandfather of Idnn.",
    locator: "The Knight · Glossary; Ch. 48",
    refs: r(CITE.K_GLOSS, CITE.K48),
  });
  addPerson("ymir", 0, "Ymir", "First giant · Old Night", {
    house: "giants",
    w: 112,
    eraSpan: [1, 4],
    note: "Primal giant cast down from Kleos whose slain frame formed Mythgarthr and whose remnant Bergelmir began giant royalty.",
    locator: "The Wizard · Glossary; Ch. 4, 20",
    refs: r(CITE.W_GLOSS, CITE.W04, CITE.W20),
  });
  addPerson("parka", 0, "Parka", "Fate-cutter · Kleos", {
    house: "upper",
    kind: "god",
    w: 104,
    eraSpan: [1, 4],
    note: "Kleos dweller who outranks Valfather, names boy Able of the High Heart, and gives him a fate-thread bowstring and three seeds.",
    locator: "The Knight · Ch. 1; The Wizard · Ch. 26",
    refs: r(CITE.K01, CITE.K25, CITE.W26),
  });
  addPerson("most_high_god", 0, "Most High God", "Elysion · World 1", {
    house: "upper",
    kind: "god",
    w: 112,
    eraSpan: [1, 4],
    note: "Infinite sovereign of Elysion who made the seven worlds; mortals often mistake Skai’s Valfather for him.",
    locator: "The Knight · Ch. 11; The Wizard · Ch. 35",
    refs: r(CITE.K11, CITE.W_GLOSS, CITE.W35),
  });
  addPerson("michael", 0, "Sir Michael", "Exiled Kleos knight", {
    house: "upper",
    kind: "god",
    w: 108,
    eraSpan: [1, 4],
    note: "Knight exiled from Kleos who compels Valfather to kneel at his pool and later carries Art’s letter to Ben.",
    locator: "The Knight · Ch. 44; The Wizard · Ch. 40",
    refs: r(CITE.K44, CITE.W40),
  });

  // === ROW 1 (7): World 3 & Elder Houses ===
  addPerson("garvaon", 1, "Sir Garvaon", "Finefield knight", {
    house: "companions",
    w: 96,
    eraSpan: [2, 3],
    note: "Lord Beel’s senior knight and widower of Volla who secretly loves Idnn; slain by Setr and lifted to Skai by Alvit. His hand in Gilling’s stabbing remains inferred.",
    locator: "The Knight · Ch. 47, 56–57; The Wizard · Ch. 26–27",
    refs: r(CITE.K47, CITE.K56, CITE.K57, CITE.W26, CITE.W27),
  });
  addPerson("lord_beel", 1, "Lord Beel", "Pholsung’s grandson", {
    house: "celidon",
    major: true,
    w: 108,
    eraSpan: [2, 4],
    note: "Baron, adept, and former Exchequer; grandson of King Pholsung and first cousin to King Arnthor, who sends him as envoy to Utgard.",
    locator: "The Knight · Ch. 48, 50, 54; The Wizard · Ch. 23",
    refs: r(CITE.K48, CITE.K50, CITE.K54, CITE.W23),
  });
  addPerson("bergelmir", 1, "Bergelmir", "Remnant of Ymir", {
    house: "giants",
    w: 98,
    eraSpan: [1, 4],
    note: "Living remnant of Ymir cited by Schildstarr as the ancestral root of Utgard’s royal giant kings.",
    locator: "The Wizard · Glossary; Ch. 14",
    refs: r(CITE.W_GLOSS, CITE.W14),
  });
  addPerson("angr", 1, "Angr", "Mother of Angrborn", {
    house: "giants",
    w: 102,
    eraSpan: [1, 4],
    note: "Ancestral giantess from whom all Angrborn and the hidden Daughters of Angr trace their lineage; coupled with Lothur in Skai.",
    locator: "The Wizard · Ch. 4, 21",
    refs: r(CITE.K_GLOSS, CITE.W04, CITE.W21),
  });
  addPerson("alvit", 1, "Alvit", "Valkyrie of Skai", {
    house: "upper",
    kind: "god",
    w: 98,
    eraSpan: [2, 4],
    note: "Shield-maiden riding for Valfather who catches Able midair after Grengarm’s fall, binds him by kiss and vow, and later lifts Garvaon to Skai.",
    locator: "The Knight · Ch. 69; The Wizard · Ch. 19, 26",
    refs: r(CITE.K69, CITE.W19, CITE.W26),
  });
  addPerson("valfather", 1, "Valfather", "King of Skai", {
    house: "upper",
    kind: "god",
    major: true,
    solid: true,
    size: 14,
    w: 104,
    eraSpan: [1, 4],
    forms: [
      makeForm("The Wanderer", "alias", "Cloaked guest in Utgard who blesses Idnn and names Able Drakoritter.", { eraOrder: 3 }),
      makeForm("Hern the Hunter", "alias", "Master of the nocturnal Wild Hunt and Gylf’s Skai pack.", { eraOrder: 2 }),
      makeForm("Bright Shadow", "transformation", "True aspect exposed through Setr’s old helm at Greenflood.", { eraOrder: 4 }),
    ],
    note: "One-eyed Overcyn king of Skai who serves Parka, kneels to Michael, lends Able Cloud and Gylf, and appears under Setr’s helm as a bright shadow.",
    locator: "The Knight · Ch. 44; The Wizard · Ch. 20, 40",
    refs: r(CITE.K44, CITE.W_GLOSS, CITE.W20, CITE.W40),
  });
  addPerson("frigg", 1, "Frigg", "Queen of Skai", {
    house: "upper",
    kind: "god",
    w: 92,
    eraSpan: [1, 4],
    note: "Queen of Skai, wife of Valfather, and mother of Thunor.",
    locator: "The Wizard · Glossary",
    refs: r(CITE.W_GLOSS),
  });

  // === ROW 2 (11): Skai Kin, Utgard, Jotunhome & Griffinsford Parents ===
  addPerson("uthor", 2, "King Uthor", "Dragon sire", {
    house: "celidon",
    eraSpan: [1, 4],
    note: "Late King of Celidon whose union with a Muspel water-dragon produced Setr, Morcaine, and Arnthor.",
    locator: "The Wizard · Ch. 28, 33, 37",
    refs: r(CITE.W28, CITE.W33, CITE.W37),
  });
  addPerson("muspel_dragon", 2, "Muspel Dragon", "Water-dragon", {
    house: "celidon",
    eraSpan: [1, 4],
    note: "Water-dragon of Muspel who bore Setr, Princess Morcaine, and King Arnthor to King Uthor; emblemized on Morcaine’s barding.",
    locator: "The Wizard · Glossary; Ch. 28, 32",
    refs: r(CITE.W_GLOSS, CITE.W28, CITE.W32),
  });
  addPerson("svon", 2, "Prince Svon", "Baron Obr’s son", {
    house: "celidon",
    major: true,
    eraSpan: [2, 4],
    forms: [
      makeForm("Squire Svon", "title", "Younger son of Baron Obr serving Sir Ravd and then Able.", { eraOrder: 2 }),
      makeForm("Sir Svon", "title", "Knighted by Able with Eterne before entering Utgard.", { eraOrder: 3 }),
      makeForm("Prince Svon", "title", "Husband of Queen Idnn who dubs Sir Toug at Redhall.", { eraOrder: 4 }),
    ],
    note: "Younger son of Baron Obr and distant kin of Lord Beel; former squire of Sir Ravd and Able, dosed with Baki’s blood, and wed to Queen Idnn.",
    locator: "The Knight · Ch. 48; The Wizard · Ch. 5, 12, 36",
    refs: r(CITE.K48, CITE.W05, CITE.W12, CITE.W36),
  });
  addPerson("idnn", 2, "Queen Idnn", "Jotunhome", {
    house: "celidon",
    major: true,
    eraSpan: [2, 4],
    note: "Lord Beel’s daughter and Pholsung’s great-granddaughter; her tribute marriage to King Gilling crowns her monarch of hidden Jotunhome before she weds Prince Svon.",
    locator: "The Knight · Ch. 54; The Wizard · Ch. 16, 36",
    refs: r(CITE.K54, CITE.W14, CITE.W16, CITE.W36),
  });
  addPerson("king_gilling", 2, "King Gilling", "Utgard king", {
    house: "giants",
    major: true,
    eraSpan: [2, 3],
    note: "Angrborn King of Utgard of Ymir’s blood who weds Idnn unconsummated, dies after a second stabbing, and is succeeded by King Schildstarr.",
    locator: "The Wizard · Ch. 12, 14, 20",
    refs: r(CITE.W12, CITE.W14, CITE.W20, CITE.W25),
  });
  addPerson("angrboda", 2, "Angrboda", "Angr’s daughter", {
    house: "giants",
    eraSpan: [1, 4],
    note: "Giantess daughter of Angr dwelling in Skai as the wife of Lothur.",
    locator: "The Wizard · Ch. 24, 38",
    refs: r(CITE.W24, CITE.W38),
  });
  addPerson("lothur", 2, "Lothur", "Fox of Skai", {
    house: "upper",
    kind: "god",
    eraSpan: [1, 4],
    note: "Youngest and most devious Overcyn, called Valfather’s son by some and a Kleos exile by others; wed Angrboda, coupled with Angr, and grants Able three wishes.",
    locator: "The Wizard · Ch. 4, 24, 37",
    refs: r(CITE.W04, CITE.W24, CITE.W37),
  });
  addPerson("thunor", 2, "Thunor", "Eldest son", {
    house: "upper",
    kind: "god",
    eraSpan: [1, 4],
    note: "Valfather and Frigg’s eldest son, husband of Sif, and hammer-bearing war leader who taught Able giant-growth in Skai.",
    locator: "The Wizard · Glossary; Ch. 3, 24",
    refs: r(CITE.W_GLOSS, CITE.W03, CITE.W24),
  });
  addPerson("the_lady", 2, "The Lady", "Folkvangr", {
    house: "upper",
    kind: "god",
    eraSpan: [1, 4],
    note: "Valfather’s youngest daughter and sovereign of Folkvangr, who swore eternal friendship to Able and shares slain heroes with her father.",
    locator: "The Knight · Glossary; The Wizard · Ch. 3",
    refs: r(CITE.K_GLOSS, CITE.W_GLOSS, CITE.W03),
  });
  addPerson("berthold_black", 2, "Berthold the Black", "Griffinsford", {
    house: "griffinsford",
    eraSpan: [1, 4],
    note: "Griffinsford woodsman remembered by Bold Berthold as Black Berthold; husband of Mag and father of Bold Berthold and the lost infant Able.",
    locator: "The Knight · Ch. 3; The Wizard · Ch. 22, 38",
    refs: r(CITE.K03, CITE.W22, CITE.W38),
  });
  addPerson("mag", 2, "Mag", "Abducted mother", {
    house: "griffinsford",
    eraSpan: [1, 4],
    note: "Mother of Bold Berthold and lost infant Able; carried off to the Isle of Glas where her bones and testament lie, yet her presence lingers in Lady Lynnet.",
    locator: "The Knight · Ch. 3, 24; The Wizard · Ch. 22, 40",
    refs: r(CITE.K03, CITE.K24, CITE.W22, CITE.W40),
  });

  // === ROW 3 (12): Dragon Heirs, Giant Captors, Changeling Parents & Goldenlawn ===
  addPerson("gaynor", 3, "Queen Gaynor", "Virgin queen", {
    house: "celidon",
    eraSpan: [4, 4],
    note: "Queen of Celidon confined by jealous courtiers; confesses her marriage to King Arnthor remained unconsummated, bestows her white favor on Able, and faces an open succession.",
    locator: "The Wizard · Ch. 30, 32, 38",
    refs: r(CITE.W30, CITE.W32, CITE.W38),
  });
  addPerson("arnthor", 3, "King Arnthor", "Dragon king", {
    house: "celidon",
    major: true,
    solid: true,
    size: 14,
    w: 106,
    eraSpan: [2, 4],
    note: "Sea-Aelf-reared king of Celidon with storm-black dragon eyes and sorcerous command; swaps Eterne for the Sixth Fate blade, slays the Black Caan at Greenflood, and is cremated.",
    locator: "The Wizard · Ch. 33, 39–40",
    refs: r(CITE.K_GLOSS, CITE.W33, CITE.W39, CITE.W40),
  });
  addPerson("morcaine", 3, "Princess Morcaine", "Ringwood", {
    house: "celidon",
    major: true,
    eraSpan: [2, 4],
    note: "Duchess of Ringwood and Aelfrice-born daughter of Uthor; rescued from Grengarm’s altar by Able, dwells at will in Glas, and shows serpentine lower coils under Setr’s helm.",
    locator: "The Knight · Ch. 69; The Wizard · Ch. 28, 32, 37",
    refs: r(CITE.K69, CITE.W28, CITE.W32, CITE.W37),
  });
  addPerson("setr_garsecg", 3, "Setr / Garsecg", "Blue dragon", {
    house: "celidon",
    major: true,
    solid: true,
    size: 13,
    status: "disputed",
    w: 118,
    eraSpan: [2, 4],
    forms: [
      makeForm("Setr", "name", "Firstborn Muspel-dragon son of Uthor and overlord of the Fire Aelf.", { eraOrder: 2 }),
      makeForm("Garsecg", "alias", "Thin blue-glass Aelf aspect at Glas; K:ch66 and W:ch11 keep Setr/Garsecg duality unsettled.", { certainty: "disputed", eraOrder: 2 }),
      makeForm("Blue Dragon", "transformation", "Colossal dragon strangled on Aelfrice’s shore by Vil and Etela.", { eraOrder: 3 }),
    ],
    note: "Firstborn dragon brother of Morcaine and Arnthor. Glossaries equate Garsecg with Setr’s Aelf alias, yet K:ch66 and W:ch11 preserve a live wingless-versus-winged duality.",
    locator: "The Knight · Ch. 26, 66; The Wizard · Ch. 11, 26",
    refs: r(CITE.K26, CITE.K66, CITE.W_GLOSS, CITE.W11, CITE.W26),
  });
  addPerson("lord_thiazi", 3, "Lord Thiazi", "Utgard wizard", {
    house: "giants",
    eraSpan: [3, 4],
    note: "Angrborn chief minister and sorcerer of Utgard serving Gilling and then Schildstarr; keeper of the Room of Lost Love and broker of Toug’s alternating slave boon.",
    locator: "The Wizard · Ch. 19, 21–23",
    refs: r(CITE.W19, CITE.W21, CITE.W23),
  });
  addPerson("hymir", 3, "Hymir", "Gerda’s captor", {
    house: "giants",
    eraSpan: [2, 3],
    note: "Deceased Angrborn giant who abducted Gerda, fathered full-giant Hyndle, and sired half-giant Mice Heimir and Hela upon her.",
    locator: "The Knight · Glossary; Ch. 64; The Wizard · Ch. 13",
    refs: r(CITE.K_GLOSS, CITE.K64, CITE.W13),
  });
  addPerson("gerda", 3, "Gerda", "Wife & mother", {
    house: "griffinsford",
    eraSpan: [2, 4],
    note: "Bold Berthold’s abducted betrothed, enslaved by Hymir and Hyndle; mother of Heimir and Hela, later wed to Berthold and rejuvenated by Able at Greenflood.",
    locator: "The Knight · Ch. 64–65; The Wizard · Ch. 16, 40",
    refs: r(CITE.K64, CITE.K65, CITE.W16, CITE.W40),
  });
  addPerson("bold_berthold", 3, "Bold Berthold", "Outlaw woodsman", {
    house: "griffinsford",
    major: true,
    eraSpan: [2, 4],
    note: "Son of Berthold the Black and Mag, older brother of lost Able, husband of Gerda, and slayer of Schildstarr; distinct from Ben despite Setr’s helm vision at Greenflood.",
    locator: "The Knight · Ch. 3, 65; The Wizard · Ch. 40",
    refs: r(CITE.K03, CITE.K65, CITE.W40),
  });
  addPerson("lost_able", 3, "Lost Able", "Swapped infant", {
    house: "griffinsford",
    status: "inferred",
    w: 94,
    eraSpan: [1, 4],
    note: "Mag’s natural infant son and Bold Berthold’s younger brother, swapped out by Disiri for Art and remembered by Mag’s presence in Lynnet as visiting her on Glas.",
    locator: "The Knight · Ch. 3; The Wizard · Glossary; Ch. 22, 38",
    refs: r(CITE.K03, CITE.W_GLOSS, CITE.W22, CITE.W38),
  });
  addPerson("lynnet", 3, "Lady Lynnet", "Goldenlawn", {
    house: "companions",
    eraSpan: [3, 4],
    note: "Daughter of Lord Leifr and Lady Lis, mother of Etela, and wife of blind Vil; enslaved by smith Logi and distinct from Mag even though Mag lingers within her.",
    locator: "The Wizard · Ch. 22, 35, 38, 40",
    refs: r(CITE.W22, CITE.W35, CITE.W38, CITE.W40),
  });
  addPerson("vil", 3, "Vil", "Blind smith", {
    house: "companions",
    eraSpan: [3, 4],
    note: "Blind slave smith freed from Logi who strangles Setr with Parka’s bowstring, marries Lady Lynnet to rebuild Goldenlawn, and is probably Etela’s father.",
    locator: "The Wizard · Glossary; Ch. 23, 26, 35",
    refs: r(CITE.W_GLOSS, CITE.W23, CITE.W26, CITE.W35),
  });
  addPerson("old_man_toug", 3, "Old Man Toug", "Glennidam", {
    house: "companions",
    eraSpan: [2, 2],
    note: "Glennidam woodsman who guides Able against Jer’s Free Company; father and namesake of young Toug and Ulfa, strictly distinct from his son.",
    locator: "The Knight · Ch. 12–14",
    refs: r(CITE.K12, CITE.K13, CITE.K14),
  });

  // === ROW 4 (11): Principal Generation ===
  addPerson("escan", 4, "Lord Escan", "Earl Marshal", {
    house: "celidon",
    eraSpan: [4, 4],
    note: "Earl Marshal of Celidon who worships the Most Low God in Niflheim, leaves a rapturous double seated in Aelfrice, and secretly fathers Payn on deceased Wiliga.",
    locator: "The Wizard · Ch. 29, 31, 35–36",
    refs: r(CITE.W29, CITE.W31, CITE.W35, CITE.W36),
  });
  addPerson("marder", 4, "Duke Marder", "Sheerwall", {
    house: "celidon",
    major: true,
    eraSpan: [2, 4],
    forms: [
      makeForm("Duke of Sheerwall", "title", "Able’s feudal liege and veteran of the Battle of Five Fates.", { eraOrder: 2 }),
      makeForm("The Black Knight", "disguise", "Third pass challenger testing Able’s incorruptibility.", { eraOrder: 3 }),
    ],
    note: "Duke of Sheerwall who accepts Able’s fealty, grants him Redhall, tests him in the pass as the Black Knight, and cremates King Arnthor’s body.",
    locator: "The Knight · Ch. 34; The Wizard · Ch. 13–14, 40",
    refs: r(CITE.K34, CITE.W13, CITE.W14, CITE.W40),
  });
  addPerson("woddet", 4, "Sir Woddet", "Golden Sun", {
    house: "companions",
    eraSpan: [2, 4],
    note: "Sheerwall champion of East Hall and Second Knight in the pass; healed after Able’s altar sacrifice and bound in mutual devotion to half-giantess Hela.",
    locator: "The Knight · Ch. 42; The Wizard · Ch. 11, 24, 38",
    refs: r(CITE.K42, CITE.W11, CITE.W24, CITE.W38),
  });
  addPerson("hela", 4, "Hela", "Half-giant Mouse", {
    house: "griffinsford",
    eraSpan: [2, 4],
    note: "Yellow-haired half-giant daughter of Hymir and Gerda, stepdaughter of Bold Berthold, and devoted protector who carries wounded Sir Woddet from single combat.",
    locator: "The Knight · Ch. 64; The Wizard · Ch. 7, 13, 38",
    refs: r(CITE.K64, CITE.W07, CITE.W13, CITE.W38),
  });
  addPerson("heimir", 4, "Heimir", "Half-giant Mouse", {
    house: "griffinsford",
    eraSpan: [2, 4],
    note: "Half-giant son of Hymir and Gerda driven out by full-giant half-brother Hyndle; fiercely guards his mother and enters Hela and Woddet’s service.",
    locator: "The Knight · Ch. 64; The Wizard · Ch. 7, 27",
    refs: r(CITE.K64, CITE.W07, CITE.W27),
  });
  addPerson("ben", 4, "Ben", "Art’s brother", {
    house: "griffinsford",
    eraSpan: [2, 4],
    note: "Art’s older brother in America and recipient of his two-volume letter; remains distinct from Bold Berthold even after Setr’s helm shows Ben beside young Gerda.",
    locator: "The Knight · Ch. 1; The Wizard · Ch. 38, 40",
    refs: r(CITE.K01, CITE.W38, CITE.W40),
  });
  addPerson("able_art", 4, "Sir Able (Art)", "Arthur Ormsby", {
    house: "griffinsford",
    major: true,
    solid: true,
    size: 15,
    w: 122,
    eraSpan: [1, 4],
    forms: [
      makeForm("Boy Able", "name", "Boy crossing from America into Aelfrice and Parka’s cave.", { eraOrder: 2 }),
      makeForm("Sir Able of the High Heart", "title", "Name bestowed by Parka and knighted by Queen Disiri.", { eraOrder: 2 }),
      makeForm("Drakoritter", "alias", "Title held across twenty years fighting giants in Skai.", { eraOrder: 3 }),
      makeForm("Art (Arthur Ormsby)", "identity", "True signature closing the letter from Aelfrice.", { eraOrder: 4 }),
    ],
    note: "Narrator writing to Ben from Aelfrice; swapped into Disiri’s garden as a child, knighted in Mythgarthr, forged over twenty years in Skai, and distinct from Lost Able.",
    locator: "The Knight · Ch. 1, 9; The Wizard · Ch. 3, 40",
    refs: r(CITE.K01, CITE.K09, CITE.W03, CITE.W40),
  });
  addPerson("etela", 4, "Etela", "Lynnet’s daughter", {
    house: "companions",
    eraSpan: [3, 4],
    note: "Daughter of Lady Lynnet and probably blind Vil; rescued from Logi’s forge by Toug, guides Vil to strangle Setr, and plans to marry Sir Toug.",
    locator: "The Wizard · Ch. 16, 26, 36",
    refs: r(CITE.W16, CITE.W26, CITE.W36),
  });
  addPerson("toug", 4, "Sir Toug", "White griffin", {
    house: "companions",
    major: true,
    eraSpan: [2, 4],
    forms: [
      makeForm("Young Toug", "name", "Glennidam boy held unaged and mute by Disiri in Aelfrice.", { eraOrder: 2 }),
      makeForm("Sir Toug", "title", "White-griffin knight dubbed by Prince Svon at Redhall.", { eraOrder: 4 }),
    ],
    note: "Son of Old Man Toug and younger brother of Ulfa, strictly separate from his father; wields Sword Breaker, heals Baki with his blood, and weds Etela.",
    locator: "The Knight · Ch. 8, 69; The Wizard · Ch. 4, 36",
    refs: r(CITE.K08, CITE.K69, CITE.W04, CITE.W36),
  });
  addPerson("ulfa", 4, "Ulfa", "Toug’s sister", {
    house: "companions",
    eraSpan: [2, 4],
    note: "Elder daughter of Old Man Toug and sister of young Toug; recovers broken Battlemaid, marries Pouk, and is flown home to Glennidam by Able.",
    locator: "The Knight · Ch. 8, 14; The Wizard · Ch. 10, 18",
    refs: r(CITE.K08, CITE.K14, CITE.W10, CITE.W18),
  });
  addPerson("pouk", 4, "Pouk", "Sailor servant", {
    house: "companions",
    eraSpan: [2, 4],
    note: "One-eyed Irringsmouth topman and Able’s loyal servingman; marries Ulfa, endures Utgard captivity beside her, and fights at Redhall and Greenflood.",
    locator: "The Knight · Ch. 15, 28; The Wizard · Ch. 16, 18",
    refs: r(CITE.K15, CITE.K28, CITE.W16, CITE.W18),
  });

  // === ROW 5 (10): Worlds 5–7 Below, Heirs & Sworn Spirits ===
  addPerson("most_low_god", 5, "Most Low God", "World 7 · Niflheim", {
    house: "aelfrice",
    kind: "god",
    eraSpan: [1, 4],
    note: "Toad-and-dragon entity in freezing Niflheim worshipped by Lord Escan; routed in fire and earthquake when claiming to be the Most High God.",
    locator: "The Wizard · Ch. 35",
    refs: r(CITE.W35),
  });
  addPerson("payn", 5, "Lord Payn", "Escan’s secret son", {
    house: "celidon",
    eraSpan: [4, 4],
    note: "Confidential clerk revealed as Lord Escan’s unlawful son by deceased Wiliga; created Baron of Jotunhome by Queen Idnn and named heir to Sevengates.",
    locator: "The Wizard · Ch. 29, 36–37",
    refs: r(CITE.W29, CITE.W36, CITE.W37),
  });
  addPerson("grengarm", 5, "Grengarm", "Grotto dragon", {
    house: "aelfrice",
    eraSpan: [2, 4],
    forms: [
      makeForm("Dragon", "transformation", "Winged dragon slain midair by Able with Eterne.", { eraOrder: 2 }),
      makeForm("Bleeding Dwarf", "disguise", "Diminished shape taken beside Morcaine’s grotto altar.", { eraOrder: 2 }),
    ],
    note: "Dragon of He-who-smiles guarding Eterne at the Grotto of the Griffin; held Morcaine on his altar until slain midair by Able.",
    locator: "The Knight · Ch. 68–69; The Wizard · Glossary",
    refs: r(CITE.K68, CITE.K69, CITE.W_GLOSS),
  });
  addPerson("smiler", 5, "He-who-smiles", "Dragon Prince", {
    house: "companions",
    eraSpan: [4, 4],
    note: "Osterling Dragon Prince whose dragon was Grengarm; commands Dragon Soldiers, allies with Arnthor, and hails Able as Scatter of the Dragon’s Blood.",
    locator: "The Wizard · Glossary; Ch. 38–39",
    refs: r(CITE.W_GLOSS, CITE.W38, CITE.W39),
  });
  addPerson("gylf", 5, "Gylf", "Hound of Skai", {
    house: "upper",
    kind: "animal",
    eraSpan: [2, 4],
    forms: [
      makeForm("Brown Hound", "disguise", "Large dog traded by the Bodachan for infant Ossar.", { eraOrder: 2 }),
      makeForm("Black Skai Beast", "transformation", "Giant fanged wolf-hound of Valfather’s Wild Hunt.", { eraOrder: 2 }),
      makeForm("Golden Dog", "identity", "Carnelian-eyed hound revealed by Setr’s old helm.", { eraOrder: 4 }),
    ],
    note: "Speaking hound strayed from Valfather’s Skai pack, fostered by Bodachan, and lent to Able until Valfather’s recall.",
    locator: "The Knight · Ch. 11, 39, 44; The Wizard · Ch. 30, 40",
    refs: r(CITE.K11, CITE.K39, CITE.K44, CITE.W30, CITE.W40),
  });
  addPerson("cloud", 5, "Cloud", "Skai flying steed", {
    house: "upper",
    kind: "animal",
    eraSpan: [3, 4],
    forms: [
      makeForm("Flying Mare", "disguise", "Cloud-colored mount gifted to Able in Skai.", { eraOrder: 3 }),
      makeForm("Horned Skai Steed", "transformation", "Grows a white forehead horn in Mythgarthr.", { eraOrder: 4 }),
    ],
    note: "Telepathic Skai steed explicitly not a mortal horse, gifted by Valfather to Able and recalled to Skai before Greenflood.",
    locator: "The Wizard · Ch. 3, 28, 36, 40",
    refs: r(CITE.W03, CITE.W28, CITE.W36, CITE.W40),
  });
  addPerson("disiri", 5, "Queen Disiri", "Moss Aelf queen", {
    house: "aelfrice",
    major: true,
    solid: true,
    size: 14,
    w: 108,
    eraSpan: [1, 4],
    forms: [
      makeForm("Playmate Girl", "name", "Childhood friend in Aelfrice’s tree-towered garden.", { eraOrder: 1 }),
      makeForm("Queen Disiri", "title", "Moss Aelf queen who knights Able and binds him.", { eraOrder: 2 }),
      makeForm("Blood-Embodied Woman", "transformation", "Retains human form under Setr’s helm after drinking Art’s blood.", { eraOrder: 4 }),
    ],
    note: "Moss Aelf queen shaped by Kulili who swapped Berthold’s brother for Art, knights Able, and becomes real even under Setr’s helm after drinking Art’s blood.",
    locator: "The Knight · Ch. 7, 9; The Wizard · Ch. 40",
    refs: r(CITE.K07, CITE.K09, CITE.W_GLOSS, CITE.W40),
  });
  addPerson("kulili", 5, "Kulili", "Root-mother", {
    house: "aelfrice",
    kind: "god",
    major: true,
    solid: true,
    size: 13,
    w: 94,
    eraSpan: [1, 4],
    note: "Abyssal root-thread sea dragon beneath Aelfrice who formed the Aelf from trees, beasts, and herself after humans seen overhead, before her creations drove her below.",
    locator: "The Knight · Ch. 27, 63; The Wizard · Ch. 26–27",
    refs: r(CITE.K27, CITE.K63, CITE.W26, CITE.W27),
  });
  addPerson("baki", 5, "Baki", "Fire Aelf · healer", {
    house: "aelfrice",
    eraSpan: [2, 4],
    forms: [
      makeForm("Khimaira", "transformation", "Winged guard bound by Setr on Glas’s opal stair.", { eraOrder: 2 }),
      makeForm("Fire Aelf", "name", "Copper-skinned Aelf maiden whose blood heals Able.", { eraOrder: 2 }),
      makeForm("Red-Haired Maid", "disguise", "Human guise worn in Utgard and at Redhall.", { eraOrder: 3 }),
    ],
    note: "Fire Aelf maiden enslaved by Setr; heals wounded Able with her blood, is healed in turn by Toug’s blood, and doses bruised Svon before gaining freedom at Setr’s death.",
    locator: "The Knight · Ch. 23, 33; The Wizard · Ch. 4, 12, 28",
    refs: r(CITE.K23, CITE.K33, CITE.W04, CITE.W12, CITE.W28),
  });
  addPerson("uri", 5, "Uri", "Fire Aelf · thief", {
    house: "aelfrice",
    eraSpan: [2, 4],
    forms: [
      makeForm("Khimaira", "transformation", "Winged guard captured beside Baki on Glas’s stair.", { eraOrder: 2 }),
      makeForm("Fire Aelf", "name", "Non-kin sister of Baki bound as Setr’s slave.", { eraOrder: 2 }),
      makeForm("Flame & Offal", "identity", "Elemental reality exposed through Setr’s old helm.", { eraOrder: 4 }),
    ],
    note: "Fire Aelf companion whom Baki calls sister without literal kinship; spies for Setr, appears as flame and offal under the helm, and steals the Sixth Fate sword.",
    locator: "The Knight · Ch. 23, 59; The Wizard · Ch. 30, 34",
    refs: r(CITE.K23, CITE.K59, CITE.W30, CITE.W34),
  });

  // === UNIONS (11) ===
  const addUnion = (a, b, kids, more) =>
    t.marry(a, b, kids, {
      ...more,
      ...(more.label && { label: curly(more.label) }),
      note: curly(more.note),
    });

  addUnion("uthor", "muspel_dragon", ["arnthor", "morcaine", "setr_garsecg"], {
    kind: "liaison",
    busY: BUS_Y[2],
    certainty: "canonical",
    label: "Royal dragon union",
    note: "King Uthor of Celidon and a Muspel water-dragon produce Setr (firstborn dragon), Princess Morcaine, and King Arnthor.",
  });
  addUnion("gaynor", "arnthor", [], {
    kind: "marriage",
    certainty: "canonical",
    label: "Unconsummated marriage",
    note: "Royal marriage of King Arnthor and Queen Gaynor; Gaynor explicitly confesses the union remained unconsummated and childless.",
  });
  addUnion("svon", "idnn", [], {
    kind: "marriage",
    certainty: "canonical",
    label: "Queen & prince consort",
    note: "Queen Idnn weds Sir Svon after Gilling’s death, making him Prince Svon of Jotunhome before the siege of Redhall.",
  });
  addUnion("idnn", "king_gilling", [], {
    kind: "marriage",
    certainty: "canonical",
    label: "Tribute marriage",
    note: "Unconsummated diplomatic wedding in Utgard making Idnn Queen of Jotunland and sovereign monarch of hidden Jotunhome.",
  });
  addUnion("angrboda", "lothur", [], {
    kind: "marriage",
    certainty: "canonical",
    label: "Skai marriage",
    note: "Overcyn Lothur dwells wed to the giantess Angrboda in Skai.",
  });
  addUnion("valfather", "frigg", ["thunor", "the_lady"], {
    kind: "marriage",
    busY: BUS_Y[1],
    certainty: "canonical",
    label: "King & queen of Skai",
    note: "Valfather and Queen Frigg rule Skai; Thunor is Valfather’s eldest son and The Lady of Folkvangr his youngest daughter.",
  });
  addUnion("berthold_black", "mag", ["bold_berthold", "lost_able"], {
    kind: "marriage",
    busY: BUS_Y[2],
    certainty: "canonical",
    label: "Griffinsford family",
    note: "Berthold the Black and Mag bore Bold Berthold and infant Able before Mag was carried off to the Isle of Glas.",
  });
  addUnion("hymir", "gerda", ["hela", "heimir"], {
    kind: "liaison",
    busY: BUS_Y[3],
    certainty: "canonical",
    label: "Captive union",
    note: "Angrborn giant Hymir abducted Gerda and sired half-giant Mouse children Heimir and Hela upon her.",
  });
  addUnion("gerda", "bold_berthold", [], {
    kind: "marriage",
    certainty: "canonical",
    label: "Reunited spouses",
    note: "Childhood betrothed reunited as slaves in Jotunland, freed by Able, wed, and restored to youth around the Greenflood campfire.",
  });
  addUnion("lynnet", "vil", [], {
    kind: "marriage",
    certainty: "canonical",
    label: "Goldenlawn marriage",
    note: "Freed from Logi’s forge, Lady Lynnet marries blind Vil to rebuild Goldenlawn together.",
  });
  addUnion("ulfa", "pouk", [], {
    kind: "marriage",
    certainty: "canonical",
    label: "Devoted marriage",
    note: "Ulfa and Able’s sailor servant Pouk wed and endure giant captivity side by side before reuniting in Celidon.",
  });

  // === EDGES (40) ===
  const addEdge = (from, to, kind, more) =>
    t.link(from, to, kind, {
      ...more,
      ...(more.label && { label: curly(more.label) }),
      note: curly(more.note),
    });

  // Upper Worlds hierarchy & Skai
  addEdge("most_high_god", "parka", "divine", {
    certainty: "canonical",
    label: "World 1 to Kleos",
    note: "Kleos stands one tier below Elysion, giving Parka authority above Skai’s Overcyns.",
  });
  addEdge("most_high_god", "michael", "divine", {
    certainty: "canonical",
    label: "Elysion exile",
    note: "Sir Michael is a knight sent down from Kleos, the second world beneath Elysion.",
  });
  addEdge("parka", "valfather", "patronage", {
    certainty: "canonical",
    label: "Kleos authority",
    note: "Able affirms that Kleos-born Parka outranks Skai’s Valfather, who serves her.",
  });
  addEdge("valfather", "alvit", "patronage", {
    certainty: "canonical",
    label: "Valkyrie liege",
    note: "Alvit rides as Valfather’s shield-maiden, collecting fallen warriors for Skai.",
  });
  addEdge("valfather", "lothur", "divine", {
    certainty: "disputed",
    label: "Disputed son",
    note: "Conflicting accounts call Lothur Valfather’s youngest son or an original exile from Kleos.",
  });

  // Giant descent & Utgard
  addEdge("ymir", "bergelmir", "ancestor", {
    certainty: "canonical",
    label: "Surviving remnant",
    note: "Bergelmir was the living remnant of primal Ymir from whom Utgard’s giant kings descend.",
  });
  addEdge("ymir", "angr", "ancestor", {
    certainty: "canonical",
    label: "Giant bloodline",
    note: "Hela and Thiazi trace Angr’s lineage back to primal Ymir and the Giants of Old Night.",
  });
  addEdge("bergelmir", "king_gilling", "ancestor", {
    certainty: "canonical",
    label: "Royal giant blood",
    note: "King Gilling’s royal legitimacy descends from Bergelmir and Ymir’s blood.",
  });
  addEdge("angr", "angrboda", "parent", {
    certainty: "canonical",
    label: "Daughter of Angr",
    note: "Angrboda is identified as a daughter of ancestral giantess Angr.",
  });
  addEdge("king_gilling", "lord_thiazi", "patronage", {
    certainty: "canonical",
    label: "Chief minister",
    note: "Lord Thiazi serves King Gilling as chief minister and sorcerer before backing Schildstarr.",
  });
  addEdge("lord_thiazi", "hymir", "kin", {
    certainty: "canonical",
    label: "Angrborn kin",
    note: "Both Lord Thiazi and Hymir belong to the Angrborn descendants of mother Angr.",
  });

  // Royal House of Celidon & nobility
  addEdge("pholsung", "uthor", "parent", {
    certainty: "inferred",
    via: [[216, 174], [109, 174]],
    label: "Elder royal son",
    note: "Inferred from Beel’s statement that Pholsung was grandfather to both Beel and King Arnthor, whose royal father was Uthor.",
  });
  addEdge("pholsung", "lord_beel", "ancestor", {
    certainty: "canonical",
    label: "Grandson",
    note: "King Pholsung’s younger son fathered Lord Beel, making Beel first cousin to King Arnthor.",
  });
  addEdge("lord_beel", "garvaon", "patronage", {
    certainty: "canonical",
    label: "Sworn escort",
    note: "Sir Garvaon commands Lord Beel’s escort and swears always to stand beside him despite fearing Beel’s magic.",
  });
  addEdge("lord_beel", "idnn", "parent", {
    certainty: "canonical",
    label: "Father & daughter",
    note: "Widowed Baron Beel raised Idnn alone and delivered her to Utgard hoping to restore royal blood to his branch.",
  });
  addEdge("arnthor", "escan", "patronage", {
    certainty: "canonical",
    label: "Earl Marshal",
    note: "Lord Escan serves King Arnthor as Earl Marshal and senior counselor at Thortower.",
  });
  addEdge("arnthor", "marder", "patronage", {
    certainty: "canonical",
    label: "Royal deputy",
    note: "King Arnthor elevates Duke Marder of Sheerwall as his deputy for the southern campaign.",
  });
  addEdge("marder", "woddet", "patronage", {
    certainty: "canonical",
    label: "Sheerwall knight",
    note: "Sir Woddet rides as Duke Marder’s most trusted Sheerwall champion in the pass and south.",
  });
  addEdge("escan", "most_low_god", "oath", {
    certainty: "canonical",
    label: "Niflheim worship",
    note: "Beneath Thortower, Lord Escan kneels in Niflheim to worship the Most Low God and hears its whispered secret.",
  });
  addEdge("escan", "payn", "secret-parent", {
    certainty: "canonical",
    curve: -12,
    label: "Secret natural son",
    note: "Lord Escan confesses Payn is his unlawful son by deceased Wiliga and names the newly baroned youth heir to Sevengates.",
  });

  // Griffinsford, Changeling Knot & Possession
  addEdge("bold_berthold", "ben", "counterpart", {
    certainty: "disputed",
    label: "Helm vision mirror",
    note: "Through Setr’s old helm by Greenflood’s campfire, Bold Berthold vanishes and Art sees Ben beside young Gerda; Art offers no explanation.",
  });
  addEdge("lost_able", "able_art", "substitution", {
    certainty: "inferred",
    label: "Changeling swap",
    note: "Disiri swapped Mag’s infant Able for Art, who later takes his place beside Berthold while remaining distinct from Mag’s lost son.",
  });
  addEdge("ben", "able_art", "kin", {
    certainty: "canonical",
    label: "Earth brothers",
    note: "Art writes his entire two-volume letter from Aelfrice to his elder Earth brother Ben.",
  });
  addEdge("mag", "lynnet", "possession", {
    certainty: "inferred",
    label: "Lingering presence",
    note: "Mag’s presence enters Lynnet on the Isle of Glas, speaking through her on the march and remaining with cured Lynnet after Greenflood.",
  });

  // Goldenlawn, Glennidam & Companions
  addEdge("lynnet", "etela", "parent", {
    certainty: "canonical",
    curve: 14,
    label: "Mother & daughter",
    note: "Lady Lynnet is Etela’s mother; both are freed from giant smith Logi’s house-forge in Utgard.",
  });
  addEdge("vil", "etela", "parent", {
    certainty: "inferred",
    curve: -14,
    label: "Probable father",
    note: "Both the glossary and Idnn’s report hedge that blind Vil is probably Etela’s father.",
  });
  addEdge("old_man_toug", "toug", "parent", {
    certainty: "canonical",
    curve: 14,
    label: "Father & namesake",
    note: "Old Man Toug explicitly names young Toug his boy and namesake, refuting any time-dilation conflation.",
  });
  addEdge("old_man_toug", "ulfa", "parent", {
    certainty: "canonical",
    curve: -14,
    label: "Father & daughter",
    note: "Old Man Toug fights beside his elder daughter Ulfa against Jer’s Free Company.",
  });
  addEdge("etela", "toug", "bond", {
    certainty: "canonical",
    label: "Betrothed",
    note: "Rescued by Toug in Utgard, Etela grows to womanhood beside him and agrees to marry him.",
  });
  addEdge("woddet", "hela", "bond", {
    certainty: "canonical",
    label: "Devoted bond",
    note: "Half-giantess Hela swears never to leave Sir Woddet and bears him wounded from the field.",
  });

  // Dragons, Skai Steeds & Aelfrice Blood Covenants
  addEdge("smiler", "grengarm", "bond", {
    certainty: "canonical",
    label: "Prince & dragon",
    note: "He-who-smiles was the Osterling Dragon Prince whose dragon was Grengarm.",
  });
  addEdge("able_art", "smiler", "ancestor", {
    certainty: "disputed",
    curve: 14,
    label: "Hailed ancestor",
    note: "He-who-smiles addresses Able as Scatter of the Dragon’s Blood and his ultimate ancestor, a claim Able never explains.",
  });
  addEdge("able_art", "gylf", "bond", {
    certainty: "canonical",
    label: "Sworn hound",
    note: "Traded to Able by the Bodachan until Valfather whistles, Gylf guards Able across Mythgarthr and Jotunland.",
  });
  addEdge("able_art", "cloud", "bond", {
    certainty: "canonical",
    label: "Telepathic mount",
    note: "Valfather’s flying steed carries Able across sky and Dream until recalled to Skai before Greenflood.",
  });
  addEdge("able_art", "disiri", "blood-imprint", {
    certainty: "canonical",
    label: "Embodying blood",
    note: "Art cuts his arm at Greenflood and feeds Disiri human blood until she stands real even under Setr’s old helm.",
  });
  addEdge("baki", "able_art", "blood-imprint", {
    certainty: "canonical",
    label: "Healing blood",
    note: "Fire Aelf Baki heals bruised Able overnight at Sheerwall when he drinks her blood.",
  });
  addEdge("toug", "baki", "blood-imprint", {
    certainty: "canonical",
    label: "Reversing blood",
    note: "At Able’s urging, Toug feeds his blood to broken-backed Baki, binding her as his sworn worshipper.",
  });
  addEdge("kulili", "disiri", "creation", {
    certainty: "canonical",
    label: "Shaped by Kulili",
    note: "Kulili displays molding Disiri and the Moss Aelf from forest elements and her own pearly substance.",
  });
  addEdge("kulili", "baki", "creation", {
    certainty: "canonical",
    label: "Shaped by Kulili",
    note: "Baki confesses the Fire Aelf were made by Kulili to love her before rebelling and driving her into the abyss.",
  });
  addEdge("baki", "uri", "bond", {
    certainty: "canonical",
    label: "Non-kin sisters",
    note: "Uri clarifies she and Baki are not literal sisters; both Fire Aelf served Setr as winged Khimairae.",
  });

  const laid = t.layout({ rounds: 120 });
  if (laid.crossings.length) {
    throw new Error(`Genealogy layout still has crossings:\n  ${laid.crossings.join("\n  ")}`);
  }

  // Gently widen clearances on same-row medallion edges where open space exists (preserves 0 crossings!)
  const nodeMap = new Map(laid.nodes.map((n) => [n.id, n]));
  const shiftX = (id, dx) => {
    const n = nodeMap.get(id);
    if (n) n.at[0] = Math.round((n.at[0] + dx) * 10) / 10;
  };
  // Row 0: clear space around Most High God's two divine medallions, keeping Sir Michael clear of Annotation 1
  shiftX("parka", -76);
  shiftX("most_high_god", -52);
  shiftX("michael", -28);
  // Row 1: clear space for Garvaon<-Beel and Alvit<-Valfather patronage medallions (keeping Angr clear of Alvit and 0 crossings)
  shiftX("garvaon", -34);
  shiftX("bergelmir", -20);
  shiftX("angr", -20);
  shiftX("alvit", -10);
  shiftX("valfather", 10);
  shiftX("frigg", 10);
  const valUnion = laid.unions.find((u) => u.partners.includes("valfather"));
  if (valUnion) valUnion.at[0] = Math.round((valUnion.at[0] + 10) * 10) / 10;
  // Sync pholsung -> uthor via x-coordinates directly to laid node centers
  const pholUthor = laid.edges.find((e) => e.from === "pholsung" && e.to === "uthor");
  if (pholUthor) {
    pholUthor.via = [
      [nodeMap.get("pholsung").at[0], BUS_Y[0]],
      [nodeMap.get("uthor").at[0], BUS_Y[0]],
    ];
  }
  // Row 3: clear space between Setr/Garsecg, Lord Thiazi, and Hymir for kin medallion
  shiftX("lord_thiazi", -14);
  // Row 4: clear space between Ben and Sir Able (Art) for kin medallion
  shiftX("hela", -14);
  shiftX("heimir", -14);
  shiftX("ben", -16);
  // Row 5: balance Most Low God/Payn on left of Annotation 3, and give Grengarm..Uri crisp medallion spacing inside x <= 1368
  shiftX("most_low_god", -34);
  shiftX("payn", -34);
  shiftX("grengarm", -4);
  shiftX("smiler", 4);
  shiftX("gylf", 2);
  shiftX("cloud", 0);
  shiftX("disiri", -2);
  shiftX("kulili", 16);
  shiftX("baki", 28);
  shiftX("uri", 36);

  // Build name lookup for route validation
  const nameById = new Map(laid.nodes.map((n) => [n.id, n.name]));
  const N = (id) => {
    const nm = nameById.get(id);
    if (!nm) throw new Error(`Tour references missing node ID: ${id}`);
    return nm;
  };

  // Three crisp annotations tucked inside verified quiet pockets (0 collisions, <= 28 words each)
  const annotations = [
    {
      at: [1124, 92],
      width: 244,
      kind: "note",
      title: "Seven-world authority",
      text: curly("Elysion and Kleos outrank Skai, where Valfather kneels to Michael and serves Parka. Below, four blood covenants bind Baki, Able, Toug, Svon, and Disiri."),
    },
    {
      at: [1046, 224],
      width: 322,
      kind: "paradox",
      title: "The changeling and helm mirror",
      text: curly("Disiri swapped Mag’s infant Able for Art. Under Setr’s helm at Greenflood, Bold Berthold appears as Ben beside young Gerda, while Mag lingers within Lady Lynnet."),
    },
    {
      at: [268, 780],
      width: 244,
      kind: "warning",
      title: "Dragon heirs and regicide",
      text: curly("Uthor and a Muspel dragon bore Setr (Garsecg in Aelf form), Morcaine, and Arnthor, whose marriage to Gaynor went unconsummated. Garvaon’s hand in Gilling’s death stays inferred."),
    },
  ];

  // Two crisp engraved top-margin vignettes in open parchment right of the cartouche (y = 15..59, zero overlaps)
  const vignettes = [
    {
      name: curly("The Seven-World Stack"),
      locator: curly("The Knight · Glossary; The Wizard · Glossary"),
      refs: r(CITE.K_GLOSS, CITE.W_GLOSS),
      note: curly("Orders the seven stacked worlds from Elysion and Kleos down through Skai, Mythgarthr, Aelfrice, Muspel, and Niflheim, where upper clocks race and lower realms slow."),
      marks: [
        // Vertical world-axis spine and flanking engraved bracket rails (cx = 560)
        { path: "M560 19 L560 57", stroke: "trim", weight: 0.9 },
        { path: "M536 20 L530 24 L530 52 L536 56", stroke: "trim", weight: 0.85 },
        { path: "M584 20 L590 24 L590 52 L584 56", stroke: "trim", weight: 0.85 },
        // Radiant zenith star above World 1 Elysion
        { path: "M560 14.4 L561.1 16.5 L563.3 17 L561.1 17.5 L560 19.6 L558.9 17.5 L556.7 17 L558.9 16.5 Z", fill: "#8b6d29", stroke: "pen", weight: 0.4 },
        // Seven tapered horizontal world bars (Elysion -> Kleos -> Skai -> Mythgarthr -> Aelfrice -> Muspel -> Niflheim)
        { path: "M548 20.5 L572 20.5 L572 23.1 L548 23.1 Z", fill: "#8b6d29", stroke: "pen", weight: 0.5 },
        { path: "M544 26 L576 26 L576 28.6 L544 28.6 Z", fill: "#b28d3b", stroke: "pen", weight: 0.5 },
        { path: "M540 31.5 L580 31.5 L580 34.1 L540 34.1 Z", fill: "#4a6a7d", stroke: "pen", weight: 0.5 },
        { path: "M536 37 L584 37 L584 40.4 L536 40.4 Z", fill: "#2f6b47", stroke: "pen", weight: 0.7 },
        { path: "M540 43.3 L580 43.3 L580 45.9 L540 45.9 Z", fill: "#74457c", stroke: "pen", weight: 0.5 },
        { path: "M544 48.8 L576 48.8 L576 51.4 L544 51.4 Z", fill: "#8e3535", stroke: "pen", weight: 0.5 },
        { path: "M548 54.3 L572 54.3 L572 56.9 L548 56.9 Z", fill: "#3a4f5e", stroke: "pen", weight: 0.5 },
        { text: curly("The Seven-World Stack"), at: [716, 33], size: 13, fill: "pen", spacing: 0.5 },
        { text: curly("Elysion to Niflheim · fast skies, slow depths"), at: [716, 50], size: 11, italic: true, fill: "trim" },
      ],
    },
    {
      name: curly("The Helm & Changeling Knot"),
      locator: curly("The Knight · Ch. 1; The Wizard · Ch. 40"),
      refs: r(CITE.K01, CITE.W40),
      note: curly("Emblem of Setr’s true-sight helm and Disiri’s changeling swap, where Art replaces Lost Able and Greenflood’s campfire mirrors Bold Berthold as Earth brother Ben."),
      marks: [
        // Stylized horned true-sight helm (cx = 1084)
        { path: "M1071 30 C1060 26 1054 20 1058 16 C1062 19 1068 22 1075 25 Z", fill: "#d9c9a6", stroke: "pen", weight: 0.85 },
        { path: "M1097 30 C1108 26 1114 20 1110 16 C1106 19 1100 22 1093 25 Z", fill: "#d9c9a6", stroke: "pen", weight: 0.85 },
        { path: "M1069 39 L1070 29 C1071 21 1077 18 1084 18 C1091 18 1097 21 1098 29 L1099 39 L1093 44 L1090 37 L1078 37 L1075 44 Z", fill: "#4a6a7d", stroke: "pen", weight: 0.9 },
        { path: "M1070 31 L1098 31", stroke: "paper", weight: 0.95 },
        { path: "M1084 18 L1084 41", stroke: "paper", weight: 0.95 },
        { path: "M1074 33.5 L1081 33.5", stroke: "pen", weight: 1.3 },
        { path: "M1087 33.5 L1094 33.5", stroke: "pen", weight: 1.3 },
        // Interlaced dual-brother changeling knot beneath the helm
        { path: "M1084 51 C1078 44.5 1063 45.5 1063 51.5 C1063 57.5 1078 58.5 1084 51 Z", stroke: "#2f6b47", weight: 1.65 },
        { path: "M1084 51 C1090 44.5 1105 45.5 1105 51.5 C1105 57.5 1090 58.5 1084 51 Z", stroke: "#8e3535", weight: 1.65 },
        { path: "M1084 48.2 L1086.8 51 L1084 53.8 L1081.2 51 Z", fill: "#8b6d29", stroke: "pen", weight: 0.5 },
        { text: curly("The Helm & Changeling Knot"), at: [1242, 33], size: 13, fill: "pen", spacing: 0.5 },
        { text: curly("Art & Lost Able · Berthold mirrored as Ben"), at: [1242, 50], size: 11, italic: true, fill: "trim" },
      ],
    },
  ];

  const geography = {
    chart: "genealogy",
    brief: BRIEF,
    subtitle: curly("The Wizard Knight · Seven-World Pedigree"),
    cartouche: [164, 36],
    vignettes,
    houses: HOUSES,
    bands: BANDS,
    nodes: laid.nodes,
    unions: laid.unions,
    edges: laid.edges,
    keyLabels: {
      possession: "cohabitation",
      substitution: "changeling swap",
    },
    dynamic: {
      eras: ERAS,
      presets: PRESETS,
    },
    annotations,
    note: curly(
      "Traces fifty-six named figures across the seven worlds of Gene Wolfe’s The Wizard Knight, ordered from Elysion and Kleos down through Skai, Jotunland, Celidon, Griffinsford, and Aelfrice to Muspel and Niflheim. Multi-form beings occupy single cards with ordered guise histories, while contested identities remain visibly separate: Old Man Toug from Sir Toug, Lost Able from Art, Bold Berthold from Ben, and Mag from Lady Lynnet. Dotted and dashed links separate unconfirmed claims from sworn kin, marking Lothur’s parentage, Vil’s probable paternity of Etela, and the bond between Garsecg and Setr."
    ),
    sources: geoSrc.list,
  };

  // Regions for reader camera framing
  const places = {
    regions: {
      ...regions(BANDS),
      "The Changeling Knot": [740, 340, 560, 420],
      "Royal House of Celidon": [20, 66, 520, 830],
      "Skai & Jotunland": [420, 66, 620, 540],
      "Aelfrice & Blood Covenants": [720, 610, 640, 290],
    },
  };

  // Deep-link helpers validated strictly against common.js IDS
  const evLink = (label, eventId) => ({
    label: curly(label),
    hash: `#${IDS.sheets.timeline}?event=${checkId(IDS.events, eventId, "event")}`,
  });
  const oathLink = (label, itemId) => ({
    label: curly(label),
    hash: `#${IDS.sheets.oaths}?item=${checkId(IDS.oathItems, itemId, "oathItem")}`,
  });

  // === BOOK 01: THE KNIGHT (3 Lineage Tours, 23 Stops) ===
  const b1Src = sourceTable();
  const r1 = (...cites) => b1Src.refs(cites);

  const makeRoute = (rFn, def) => {
    const stops = def.visits.map((v) => N(v.node));
    const visits = def.visits.map((v, i) => ({
      id: v.id,
      place: stops[i],
      label: curly(v.label),
      locator: curly(v.locator),
      note: curly(v.note),
      refs: rFn(...v.cites),
      ...(v.links?.length && { links: v.links }),
    }));
    return {
      name: curly(def.name),
      time: curly(def.time),
      major: !!def.major,
      tint: def.tint,
      note: curly(def.note),
      refs: rFn(...def.cites),
      stops,
      visits,
    };
  };

  const book01 = {
    title: "The Knight",
    unit: "book",
    limits: curly("Follows lineages, oaths, and identity disclosures revealed across Volume 1 from Parka’s cave to Able’s midair ascent to Skai."),
    routes: [
      makeRoute(r1, {
        name: "Able’s Seven-World Ascent",
        time: "The Knight · Ch. 1–69",
        major: true,
        tint: "#2f6b47",
        note: "Traces the patrons, lovers, beasts, and dragons who reshape boy Able across Kleos, Mythgarthr, Aelfrice, and Skai.",
        cites: [CITE.K01, CITE.K09, CITE.K27, CITE.K44, CITE.K69],
        visits: [
          {
            id: "ascent/parka",
            node: "parka",
            label: "Naming in Parka’s cave",
            locator: "The Knight · Ch. 1",
            note: "Kleos-born Parka names the boy Able of the High Heart and gives him three seeds plus a fate-thread bowstring.",
            cites: [CITE.K01],
            links: [evLink("Parka’s cave crossing", "wk-k-crossing"), oathLink("Parka’s fate-thread bowstring", "relic-bowstring")],
          },
          {
            id: "ascent/berthold",
            node: "bold_berthold",
            label: "Adopted woodsman brother",
            locator: "The Knight · Ch. 2–3",
            note: "Outlaw Bold Berthold welcomes the stranger as his lost brother Able and schools him in forest craft beside the Griffin.",
            cites: [CITE.K02, CITE.K03],
            links: [evLink("Shelter at Berthold’s hut", "wk-k-berthold"), oathLink("Changeling mirror thesis", "hyp-changeling")],
          },
          {
            id: "ascent/disiri",
            node: "disiri",
            label: "Manhood and Moss Aelf accolade",
            locator: "The Knight · Ch. 7, 9",
            note: "Queen Disiri releases Able’s hidden stature for a drop of blood and dubs him knight inside slow-time Aelfrice.",
            cites: [CITE.K07, CITE.K09],
            links: [evLink("Disiri’s accolade in Aelfrice", "wk-k-accolade"), oathLink("Disiri’s blood and knighthood oath", "oath-disiri")],
          },
          {
            id: "ascent/gylf",
            node: "gylf",
            label: "Trade for Valfather’s hound",
            locator: "The Knight · Ch. 11",
            note: "Bodachan trade the storm-strayed Skai hound Gylf to Able for infant Ossar until Valfather whistles his pack home.",
            cites: [CITE.K11],
            links: [evLink("Bodachan trade for Gylf", "wk-k-gylf-trade"), oathLink("Gylf under Setr’s helm", "helm-gylf")],
          },
          {
            id: "ascent/setr",
            node: "setr_garsecg",
            label: "Unmasking on the Glas roof",
            locator: "The Knight · Ch. 22–26",
            note: "Dappled light atop the Tower of Glas reveals the blue-glass Aelf Garsecg as Setr, dragon son of a Mythgarthr king.",
            cites: [CITE.K22, CITE.K26],
            links: [evLink("Setr unmasked in sunlight", "wk-k-setr-sun"), oathLink("Garsecg and Setr duality", "hyp-garsecg-setr")],
          },
          {
            id: "ascent/kulili",
            node: "kulili",
            label: "Creator beneath Aelfrice’s waves",
            locator: "The Knight · Ch. 27",
            note: "Abyssal root-mother Kulili displays how she molded Disiri and the Aelf from forest and pearl after humans overhead.",
            cites: [CITE.K27],
            links: [evLink("Descent to Kulili’s abyss", "wk-k-kulili-abyss"), oathLink("Able’s vow against Kulili", "oath-kulili")],
          },
          {
            id: "ascent/michael",
            node: "michael",
            label: "Kleos knight humbles Valfather",
            locator: "The Knight · Ch. 44",
            note: "Exiled Sir Michael forces Valfather to kneel at his woodland pool and hints that Able’s earthly mother never knew him.",
            cites: [CITE.K44],
            links: [evLink("Parley at Michael’s pool", "wk-k-michael-pool")],
          },
          {
            id: "ascent/alvit",
            node: "alvit",
            label: "Valkyrie catch above Grengarm",
            locator: "The Knight · Ch. 69",
            note: "After Able slays Grengarm midair with Eterne, Alvit catches him, seals his battle vow by kiss, and bears him to Skai.",
            cites: [CITE.K69],
            links: [evLink("Grengarm slain and Skai ascent", "wk-k-grengarm-skai"), oathLink("Alvit’s battle oath", "oath-alvit")],
          },
        ],
      }),

      makeRoute(r1, {
        name: "Blood, Steel & Sworn Circles",
        time: "The Knight · Ch. 8–69",
        major: true,
        tint: "#7b5836",
        note: "Follows Able’s mortal allies from Glennidam and Sheerwall alongside the first blood covenant with Fire Aelf Baki.",
        cites: [CITE.K08, CITE.K12, CITE.K15, CITE.K33, CITE.K34, CITE.K69],
        visits: [
          {
            id: "circles/able",
            node: "able_art",
            label: "Knightly household in the making",
            locator: "The Knight · Ch. 8, 15",
            note: "Newly grown Able gathers allies across northern Celidon while awaiting the sword Disiri promised him.",
            cites: [CITE.K08, CITE.K15],
            links: [evLink("Manhood beside the Griffin", "wk-k-disiri-manhood"), oathLink("Spiny-orange bow", "relic-bow")],
          },
          {
            id: "circles/old-toug",
            node: "old_man_toug",
            label: "Glennidam father and namesake",
            locator: "The Knight · Ch. 12, 14",
            note: "Old Man Toug guides Able to the outlaws’ cave, expressly distinguishing himself from his vanished boy namesake.",
            cites: [CITE.K12, CITE.K14],
            links: [evLink("Battle at the outlaws’ cave", "wk-k-caesura-cave")],
          },
          {
            id: "circles/ulfa",
            node: "ulfa",
            label: "Recovery of broken Battlemaid",
            locator: "The Knight · Ch. 8, 14",
            note: "Old Man Toug’s elder daughter fights beside Able and pulls Sir Ravd’s shattered sword Battlemaid from outlaw spoils.",
            cites: [CITE.K08, CITE.K14],
            links: [oathLink("Broken Battlemaid", "relic-battlemaid")],
          },
          {
            id: "circles/pouk",
            node: "pouk",
            label: "Topman and sword breaker",
            locator: "The Knight · Ch. 15, 28",
            note: "Dockhand Pouk helps Able buy the Lothuring mace Sword Breaker and later quits his berth to serve him loyally.",
            cites: [CITE.K15, CITE.K28],
            links: [evLink("Pouk and Western Trader", "wk-k-pouk-trader"), oathLink("Sword Breaker custody", "relic-swordbreaker")],
          },
          {
            id: "circles/baki",
            node: "baki",
            label: "Fire Aelf healing blood",
            locator: "The Knight · Ch. 23, 33",
            note: "Freed from Glas’s stair, Baki heals bruised Able overnight in Sheerwall with a draught of Fire Aelf blood.",
            cites: [CITE.K23, CITE.K33],
            links: [evLink("Baki’s blood at Sheerwall", "wk-k-sheerwall-blood"), oathLink("Baki’s blood into Able", "blood-baki-able")],
          },
          {
            id: "circles/marder",
            node: "marder",
            label: "Fealty at Sheerwall Castle",
            locator: "The Knight · Ch. 34, 43",
            note: "Duke Marder accepts Able’s homage, adopts him among Sheerwall’s knights, and sets him to guard the northern pass.",
            cites: [CITE.K34, CITE.K43],
            links: [evLink("Fealty to Duke Marder", "wk-k-marder-fealty"), oathLink("Marder’s feudal oath", "oath-marder")],
          },
          {
            id: "circles/woddet",
            node: "woddet",
            label: "Comrade in Sheerwall’s hall",
            locator: "The Knight · Ch. 35, 42",
            note: "East Hall champion Sir Woddet rescues Able from lists injury and makes room for him at the knights’ table.",
            cites: [CITE.K35, CITE.K42],
          },
          {
            id: "circles/toug",
            node: "toug",
            label: "Mute return and mace gift",
            locator: "The Knight · Ch. 67–69",
            note: "Unaged Toug emerges mute from Aelfrice, receives Sword Breaker from Able, and accepts the white-griffin shield boon.",
            cites: [CITE.K67, CITE.K69],
            links: [evLink("Eterne drawn from the grotto", "wk-k-eterne-grotto"), oathLink("Sword Breaker gifted to Toug", "relic-swordbreaker")],
          },
        ],
      }),

      makeRoute(r1, {
        name: "Northern Embassy & Giant Captives",
        time: "The Knight · Ch. 47–69",
        major: false,
        tint: "#8e3535",
        note: "Traces King Pholsung’s royal kin, Beel’s tribute embassy toward Jotunland, and the captives found beyond the High Pass.",
        cites: [CITE.K48, CITE.K54, CITE.K57, CITE.K64, CITE.K69],
        visits: [
          {
            id: "embassy/pholsung",
            node: "pholsung",
            label: "Old royal blood of Celidon",
            locator: "The Knight · Ch. 48",
            note: "Lord Beel invokes his grandfather King Pholsung to establish his cousinship with Celidon’s reigning king.",
            cites: [CITE.K48],
            links: [evLink("Embassy into the Mountains of Mice", "wk-k-beel-mice")],
          },
          {
            id: "embassy/beel",
            node: "lord_beel",
            label: "Adept envoy to Jotunland",
            locator: "The Knight · Ch. 48–50",
            note: "Widowed Baron Beel leads Arnthor’s peace embassy north, hoping to marry Idnn to a giant king.",
            cites: [CITE.K48, CITE.K50],
          },
          {
            id: "embassy/idnn",
            node: "idnn",
            label: "Tribute bride to King Gilling",
            locator: "The Knight · Ch. 54",
            note: "Idnn confesses she rides north as a silver goblet meant to become Queen of Jotunland.",
            cites: [CITE.K54],
            links: [evLink("Idnn confesses her betrothal", "wk-k-idnn-boon")],
          },
          {
            id: "embassy/garvaon",
            node: "garvaon",
            label: "Widower’s boon over Idnn",
            locator: "The Knight · Ch. 57–58",
            note: "Still mourning late wife Volla, Sir Garvaon redeems his boon to keep Able from courting Idnn.",
            cites: [CITE.K57, CITE.K58],
            links: [oathLink("Garvaon’s sworn boon", "oath-garvaon")],
          },
          {
            id: "embassy/hymir",
            node: "hymir",
            label: "Angrborn sire of Mice",
            locator: "The Knight · Ch. 64",
            note: "Giant Hymir abducted Gerda years earlier and fathered both full-giant Hyndle and half-giant Mice Heimir and Hela.",
            cites: [CITE.K64],
            links: [evLink("Gerda and blinded Berthold found", "wk-k-gerda-berthold")],
          },
          {
            id: "embassy/gerda",
            node: "gerda",
            label: "Enslaved mother on the plain",
            locator: "The Knight · Ch. 64–65",
            note: "Shackled by Hyndle, Gerda meets blinded Bold Berthold by moonlight and recounts bearing Heimir and Hela.",
            cites: [CITE.K64, CITE.K65],
          },
          {
            id: "embassy/morcaine",
            node: "morcaine",
            label: "Unidentified captive on the altar",
            locator: "The Knight · Ch. 69",
            note: "Able frees a flame-fingered woman bound naked on Grengarm’s altar before learning she is Celidon’s princess.",
            cites: [CITE.K69],
            links: [evLink("Eterne and the grotto altar", "wk-k-eterne-grotto"), oathLink("Eterne lifted from the well", "relic-eterne")],
          },
        ],
      }),
    ],
    sources: b1Src.list,
  };

  // === BOOK 02: THE WIZARD (3 Lineage Tours, 23 Stops) ===
  const b2Src = sourceTable();
  const r2 = (...cites) => b2Src.refs(cites);

  const book02 = {
    title: "The Wizard",
    unit: "book",
    limits: curly("Follows the changeling revelations, Utgard’s giant dynasty, royal dragon bloodlines, and Greenflood’s helm visions across Volume 2."),
    routes: [
      makeRoute(r2, {
        name: "The Changeling & Helm Mirror",
        time: "The Wizard · Ch. 22–40",
        major: true,
        tint: "#2f6b47",
        note: "Unpacks Mag’s testament on Glas, Lynnet’s cohabitation with Mag, Vil’s probable paternity of Etela, and Setr’s helm vision at Greenflood.",
        cites: [CITE.W_GLOSS, CITE.W22, CITE.W26, CITE.W35, CITE.W38, CITE.W40],
        visits: [
          {
            id: "mirror/black-berthold",
            node: "berthold_black",
            label: "Griffinsford father recalled",
            locator: "The Wizard · Ch. 22, 38",
            note: "Under Lynnet’s questioning on the march, Bold Berthold recalls Black Berthold as the woodsman father he shared with lost Able.",
            cites: [CITE.W22, CITE.W38],
          },
          {
            id: "mirror/mag",
            node: "mag",
            label: "Mag’s testament under the lime",
            locator: "The Wizard · Ch. 22",
            note: "Inside the Room of Lost Love, Able reads Mag’s scroll on the Isle of Glas and buries her bones beneath the lime tree.",
            cites: [CITE.W22],
            links: [evLink("Room of Lost Love and Mag’s scroll", "wk-w-lost-love"), oathLink("Changeling mirror evidence", "hyp-changeling")],
          },
          {
            id: "mirror/lost-able",
            node: "lost_able",
            label: "Disiri’s swapped infant",
            locator: "The Wizard · Glossary; Ch. 38",
            note: "The glossary admits Disiri swapped Berthold’s infant brother for Art, while Lynnet distinguishes her own chained visitor from Sir Able.",
            cites: [CITE.W_GLOSS, CITE.W38],
            links: [evLink("Vol. 2 glossary disclosures", "wk-w-glossary")],
          },
          {
            id: "mirror/lynnet",
            node: "lynnet",
            label: "Mag lingers in healed Lynnet",
            locator: "The Wizard · Ch. 35, 40",
            note: "Cured at Greenflood, Lady Lynnet remains herself yet whispers softly that Mag arrived on the sea isle and stays with her.",
            cites: [CITE.W35, CITE.W40],
          },
          {
            id: "mirror/vil",
            node: "vil",
            label: "Blind smith strangles Setr",
            locator: "The Wizard · Ch. 26, 35",
            note: "Guided by Etela atop Setr’s back, blind Vil strangles the dragon with Parka’s bowstring before wedding Lynnet at Goldenlawn.",
            cites: [CITE.W26, CITE.W35],
            links: [evLink("Sea dragons at the Tower of Glas", "wk-w-sea-dragons"), oathLink("Bowstring slays Setr", "relic-bowstring")],
          },
          {
            id: "mirror/etela",
            node: "etela",
            label: "Lynnet’s child and Vil’s ward",
            locator: "The Wizard · Glossary; Ch. 26, 35",
            note: "Daughter of Lady Lynnet and probably blind Vil; grows to womanhood beside Toug after escaping Logi’s forge.",
            cites: [CITE.W_GLOSS, CITE.W26, CITE.W35],
          },
          {
            id: "mirror/bold-berthold",
            node: "bold_berthold",
            label: "Rejuvenated slayer of Schildstarr",
            locator: "The Wizard · Ch. 40",
            note: "Restored to sight and youth beside Gerda by Greenflood’s campfire, Bold Berthold later rides north to slay King Schildstarr.",
            cites: [CITE.W40],
            links: [evLink("River Battle and campfire healings", "wk-w-river-battle")],
          },
          {
            id: "mirror/ben",
            node: "ben",
            label: "Ben glimpsed through Setr’s helm",
            locator: "The Wizard · Ch. 40",
            note: "Setr’s truth-revealing helm replaces Bold Berthold with Art’s Earth brother Ben beside young Gerda, closing the letter’s opening vision.",
            cites: [CITE.W40],
            links: [evLink("Art signs his letter from Aelfrice", "wk-letter"), oathLink("Berthold and Ben helm vision", "helm-berthold-ben")],
          },
        ],
      }),

      makeRoute(r2, {
        name: "Utgard’s Crown & Blood Covenants",
        time: "The Wizard · Ch. 4–36",
        major: true,
        tint: "#4a6a7d",
        note: "Maps giant ancestry from Ymir through Utgard’s kings alongside Idnn’s sovereignty over Jotunhome and Toug’s mirrored blood ties.",
        cites: [CITE.W04, CITE.W12, CITE.W14, CITE.W16, CITE.W20, CITE.W21, CITE.W36],
        visits: [
          {
            id: "utgard/ymir",
            node: "ymir",
            label: "First giant of Old Night",
            locator: "The Wizard · Glossary; Ch. 4",
            note: "Ymir’s slain body becomes Mythgarthr while his surviving blood anchors Utgard’s giant kings.",
            cites: [CITE.W_GLOSS, CITE.W04],
          },
          {
            id: "utgard/bergelmir",
            node: "bergelmir",
            label: "Royal root cited in council",
            locator: "The Wizard · Glossary; Ch. 14",
            note: "Giant nobles invoke surviving remnant Bergelmir as the royal founder behind King Gilling’s crown.",
            cites: [CITE.W_GLOSS, CITE.W14],
          },
          {
            id: "utgard/angr",
            node: "angr",
            label: "Mother of all Angrborn",
            locator: "The Wizard · Ch. 4, 21",
            note: "Thiazi confirms every Angrborn descends from mother Angr, whom Overcyn Lothur met in Skai.",
            cites: [CITE.W04, CITE.W21],
          },
          {
            id: "utgard/gilling",
            node: "king_gilling",
            label: "Double stabbing in Utgard",
            locator: "The Wizard · Ch. 12, 20, 27",
            note: "Wounded during the dark melee and stabbed a second time at noon, King Gilling dies leaving his killer unpunished in Skai.",
            cites: [CITE.W12, CITE.W20, CITE.W27],
            links: [evLink("King Gilling dies at Utgard", "wk-w-gilling-dies"), oathLink("Gilling regicide record", "hyp-gilling-murder")],
          },
          {
            id: "utgard/thiazi",
            node: "lord_thiazi",
            label: "Minister’s alternating slave boon",
            locator: "The Wizard · Ch. 19, 21",
            note: "Wizard-minister Thiazi grants Svon and Toug alternating picks of Logi’s slaves and admits Able to the Room of Lost Love.",
            cites: [CITE.W19, CITE.W21],
            links: [evLink("Toug’s alternating slave boon", "wk-w-tougs-boon"), oathLink("Thiazi’s bargain", "oath-thiazi")],
          },
          {
            id: "utgard/idnn",
            node: "idnn",
            label: "Monarch of hidden Jotunhome",
            locator: "The Wizard · Ch. 16, 24",
            note: "Marrying Gilling crowns Idnn sovereign over the giantesses of Jotunhome, whom she leads south under a vow to the Wanderer.",
            cites: [CITE.W16, CITE.W24],
            links: [evLink("Jotunhome sovereignty revealed", "wk-w-jotunhome-logi")],
          },
          {
            id: "utgard/svon",
            node: "svon",
            label: "Fire Aelf wine and royal wedding",
            locator: "The Wizard · Ch. 12, 36",
            note: "Bruised Svon unknowingly drinks Baki’s blood-wine from Toug in Utgard and later marries Queen Idnn as Prince Svon.",
            cites: [CITE.W12, CITE.W36],
            links: [evLink("Utgard combat and blood-wine", "wk-w-utgard-combat"), oathLink("Baki’s blood into Svon", "blood-baki-svon")],
          },
          {
            id: "utgard/toug",
            node: "toug",
            label: "Blood-healer dubbed Sir Toug",
            locator: "The Wizard · Ch. 4, 36",
            note: "Toug reverses Able’s debt by healing broken-backed Baki with his own blood and earns knighthood from Prince Svon at Redhall.",
            cites: [CITE.W04, CITE.W36],
            links: [evLink("Toug’s blood-miracle", "wk-w-toug-miracle"), oathLink("Toug’s blood into Baki", "blood-toug-baki")],
          },
        ],
      }),

      makeRoute(r2, {
        name: "Dragon Blood, Niflheim & Greenflood",
        time: "The Wizard · Ch. 28–40",
        major: true,
        tint: "#8e3535",
        note: "Reveals King Uthor’s dragon-blooded dynasty at Thortower, Lord Escan’s Niflheim secret and double, and Arnthor’s fatal triumph on Greenflood.",
        cites: [CITE.W28, CITE.W32, CITE.W33, CITE.W35, CITE.W36, CITE.W39, CITE.W40],
        visits: [
          {
            id: "dragon/uthor",
            node: "uthor",
            label: "Royal father named at court",
            locator: "The Wizard · Ch. 33",
            note: "Thortower’s herald announces Morcaine as Daughter of Uthor, anchoring the three dragon-blooded siblings to Celidon’s late king.",
            cites: [CITE.W33],
            links: [evLink("Dungeon beneath Thortower", "wk-w-dungeon-sword")],
          },
          {
            id: "dragon/muspel-mother",
            node: "muspel_dragon",
            label: "Muspel water-dragon mother",
            locator: "The Wizard · Ch. 28, 32",
            note: "Morcaine confirms a Muspel water-dragon bore Setr, Arnthor, and herself, pictured on Loth’s margygr barding.",
            cites: [CITE.W28, CITE.W32],
            links: [evLink("Escan and Morcaine at court", "wk-w-escan-morcaine")],
          },
          {
            id: "dragon/arnthor",
            node: "arnthor",
            label: "Sixth Fate swap and river death",
            locator: "The Wizard · Ch. 39–40",
            note: "Arnthor returns Eterne for Uri’s thirsting blade, turns Osterling dragons, slays the Black Caan, and is swiftly cremated.",
            cites: [CITE.W39, CITE.W40],
            links: [evLink("Sword swap before Greenflood", "wk-w-sword-swap"), oathLink("Sixth Fate blade custody", "relic-sixth-fate")],
          },
          {
            id: "dragon/gaynor",
            node: "gaynor",
            label: "Unconsummated queen’s champion",
            locator: "The Wizard · Ch. 32, 38",
            note: "Defended by Able in Trial by Arms, virgin Queen Gaynor offers consort partnership before Celidon’s throne falls vacant.",
            cites: [CITE.W32, CITE.W38],
            links: [evLink("Trial by Arms at Thortower", "wk-w-trial-arms"), oathLink("Unresolved endings record", "claim-open-endings")],
          },
          {
            id: "dragon/escan",
            node: "escan",
            label: "Earl Marshal’s Aelfrice double",
            locator: "The Wizard · Ch. 35",
            note: "Driven down Thortower’s twelfth stair by Able, Lord Escan leaves a rapturous seated double behind beside Aelfrice’s sea.",
            cites: [CITE.W35],
            links: [evLink("Descent under Thortower to Niflheim", "wk-w-down-niflheim"), oathLink("Escan’s seated double", "claim-escan-double")],
          },
          {
            id: "dragon/payn",
            node: "payn",
            label: "Unlawful son named heir",
            locator: "The Wizard · Ch. 36–37",
            note: "Queen Idnn creates Escan’s secret son by Wiliga Baron of Jotunhome, allowing Escan to name Payn heir to Sevengates.",
            cites: [CITE.W36, CITE.W37],
            links: [evLink("Sally before Redhall gate", "wk-w-redhall-gate")],
          },
          {
            id: "dragon/most-low",
            node: "most_low_god",
            label: "Blasphemer routed in World 7",
            locator: "The Wizard · Ch. 35",
            note: "In freezing Niflheim, the entity worshipped by Escan claims to be Elysion’s sovereign and flees in quake and flame.",
            cites: [CITE.W35],
          },
        ],
      }),
    ],
    sources: b2Src.list,
  };

  const mapDoc = {
    version: 1,
    id: SHEET_ID,
    name: "Bloodlines, Realms & Masks",
    title: TITLE,
    author: AUTHOR,
    category: CATEGORY,
    layout: "dense",
    preview: [14, 14, 1372, 932],
    geography: "geography.json",
    places: "places.json",
    books: ["book-01.json", "book-02.json"],
  };

  const dir = resolveSheetDir(SHEET_ID, outBase);
  writeCompactJSON(path.join(dir, "map.json"), mapDoc);
  writeCompactJSON(path.join(dir, "geography.json"), geography);
  writeCompactJSON(path.join(dir, "places.json"), places);
  writeCompactJSON(path.join(dir, "book-01.json"), book01);
  writeCompactJSON(path.join(dir, "book-02.json"), book02);
  writeStage(dir, "live");

  return {
    dir,
    spec: path.join(dir, "map.json"),
    nodes: laid.nodes.length,
    unions: laid.unions.length,
    edges: laid.edges.length,
    crossings: laid.crossings.length,
  };
}

if (require.main === module) {
  const outBase = process.argv[2] || undefined;
  const info = buildGenealogy(outBase);
  console.log(
    `Built ${SHEET_ID} -> ${info.dir} (${info.nodes} nodes, ${info.unions} unions, ${info.edges} edges, ${info.crossings} crossings)`
  );
}

module.exports = { buildGenealogy };
