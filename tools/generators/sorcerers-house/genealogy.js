// Sheet 3: sorcerers-house-genealogy (Bloodlines, Masks, Homunculi & Mortal Circle)
// Built 100% from the 46-unit cold-room primary-text extraction (Gene Wolfe, The Sorcerer’s House, Tor Books, 2010).
// Defines all 42 named figures from IDS.nodes across 5 horizontal generational & realm bands, 4 unions,
// 5 multi-form cards (including Zwart’s 4 names, Bax’s Henry Parkhill alias, Toby’s 2 forms, Lupine’s 3 forms,
// and unified Winkle/Winker), strictly separate homunculus Nicholas, contested Letter 44 swap,
// all 46 edges visible at zoom 1 (0 hidden edges), and 5 companion tours.
"use strict";

const path = require("path");
const { weigh } = require("../../kit/write");
const {
  ROOT,
  BRIEF,
  TITLE,
  AUTHOR,
  CATEGORY,
  CITE,
  IDS,
  writeJSON,
  writeStage,
  curly,
  sourceTable,
  resolveSheetDir,
} = require("./common");

function buildGenealogy(outBase) {
  const dir = resolveSheetDir(IDS.sheets.genealogy, outBase);
  const genealogy = require(path.join(ROOT, "atlas/render/genealogy.js"));
  const { cardRect } = genealogy;

  const st = sourceTable();

  // Four house colors carried on card accent stripes & solid focal anchors.
  const houses = [
    { id: "bloodline", name: "Black & Dunn", color: "#8f2d38" },
    { id: "faerie", name: "Faerie powers", color: "#2b6e52" },
    { id: "archive", name: "Archive & road", color: "#286482" },
    { id: "town", name: "Medicine Man", color: "#a87118" },
  ];

  // Five full-width horizontal generational & realm bands inside y = 66..900
  // (masthead cartouche + engraved vignettes occupy y = 14..60; bottom legend occupies y = 924..944).
  const bandSpecs = [
    {
      id: "elders",
      label: "Elder roots and rival sorcerers",
      left: 20,
      right: 1380,
      top: 66,
      bottom: 196,
      kind: "generation",
    },
    {
      id: "parents",
      label: "Sorcerer marriage and Skotos estate",
      left: 20,
      right: 1380,
      top: 202,
      bottom: 334,
      kind: "generation",
    },
    {
      id: "twins",
      label: "Black and Dunn twins · lovers and law",
      left: 20,
      right: 1380,
      top: 340,
      bottom: 538,
      kind: "generation",
    },
    {
      id: "circle",
      label: "Faerie powers, donors and circle",
      left: 20,
      right: 1380,
      top: 544,
      bottom: 718,
      kind: "realm",
    },
    {
      id: "outer",
      label: "Shrine, night road, press and trades",
      left: 20,
      right: 1380,
      top: 724,
      bottom: 900,
      kind: "realm",
    },
  ];

  // All 42 exact IDs from IDS.nodes — every card is a concrete named person or named supernatural being.
  // 5 primary anchors carry solid: true and stepped size (13–15) with calibrated card widths.
  const NODE_SPECS = [
    // ── Band 1 (y = 148): Elder Generation · Murray Roots, Rival Sorcerers & Police Parents (6) ──
    {
      id: "murray_parents", house: "bloodline", name: "Mamma & Papa Murray", epithet: "Twins’ parents",
      era: "Backstory & L34", eraOrder: 3, locator: "Letter 34, p. 243",
      note: "Parents of identical twins Thelma and Martha Murray, seen smiling stiffly in Thelma’s black-and-white portrait; Martha eloped to faerie fearing they would never accept Zwart Black.",
      sources: [CITE.L34],
      at: [194, 148], generation: 0,
    },
    {
      id: "toby", house: "faerie", name: "Toby", epithet: "Terrier familiar",
      aliases: ["Nick’s dog"],
      forms: [
        {
          name: "Toby (terrier)", kind: "identity", certainty: "canonical", era: "L17–41", eraOrder: 2,
          refs: st.refs([CITE.L17, CITE.L20, CITE.L28, CITE.L41]),
          context: "Scruffy terrier familiar who phones Bax to warn of Les Nilsen picking the trunk.",
        },
        {
          name: "Sharp-eyed little footman", kind: "transformation", certainty: "canonical", era: "L41", eraOrder: 3,
          refs: st.refs([CITE.L41]),
          context: "Human footman form attending Zwart Black and Martha when Toby drops his canine guise on the riverbank.",
        },
      ],
      era: "L17–41", eraOrder: 2, eraSpan: [2, 3], locator: "Letter 17, p. 118; Letter 20, p. 142; Letter 41, p. 282",
      note: "Scruffy terrier familiar revealed as Zwart’s sharp-eyed little footman who phones Bax about the scratching trunk, scouts faerie for George, and bites Lupine on the riverbank.",
      sources: [CITE.L17, CITE.L20, CITE.L28, CITE.L36, CITE.L41, CITE.NAMES],
      at: [496, 148], generation: 0,
    },
    {
      id: "ambrosius", house: "bloodline", name: "Ambrosius", epithet: "Murdered sorcerer",
      era: "Backstory & L9, L38", eraOrder: 1, locator: "Letter 9, p. 74; Letter 38, p. 270",
      note: "Old master of Emlyn and friendly rival of Zwart Black and Martha; strangled and thrown into the river by Goldwurm, leaving the colour-shifting catfish ring Bax finds.",
      sources: [CITE.L04, CITE.L09, CITE.L38, CITE.NAMES],
      at: [776, 148], generation: 0,
    },
    {
      id: "goldwurm", house: "bloodline", name: "Goldwurm", epithet: "Spire warlock",
      era: "L9 & L38", eraOrder: 1, locator: "Letter 9, p. 73; Letter 38, p. 269",
      note: "Warlock who strangled Ambrosius to seize his tower across the attic treetops and still hunts his murdered master’s missing weapon of sorcery.",
      sources: [CITE.L09, CITE.L38, CITE.NAMES],
      at: [918, 148], generation: 0,
    },
    {
      id: "ray_finn", house: "town", name: "Sgt. Ray Finn", epithet: "Late police father",
      aliases: ["Ray Finn"],
      era: "Backstory & L26", eraOrder: 2, locator: "Letter 26, p. 205",
      note: "Late police sergeant, Biddy’s husband, and Kate’s father who died two years short of retirement; his range routine and photo anchor the Walnut Street bungalow.",
      sources: [CITE.L26],
      at: [1196, 148], generation: 0,
    },
    {
      id: "biddy_finn", house: "town", name: "Biddy Finn", epithet: "Eyewitness widow",
      aliases: ["Bridget Finn"],
      era: "L26", eraOrder: 2, locator: "Letter 26, p. 202",
      note: "Kate’s sharp-eyed widowed mother at Eight Eleven Walnut who serves Bax oxtail soup and supplies the clue of Mr. Black buying black powder with a stylish brunette.",
      sources: [CITE.L26, CITE.NAMES],
      at: [1322, 148], generation: 0,
    },

    // ── Band 2 (y = 278): Sorcerer Marriage, Trough Creation & Skotos Estate (7) ──
    {
      id: "thelma_naber", house: "bloodline", name: "Thelma Naber", epithet: "Martha’s twin · neighbor",
      aliases: ["Old Mrs. Naber", "Thelma Murray Naber"],
      era: "L2–34", eraOrder: 1, eraSpan: [1, 3], locator: "Letter 2, p. 13; Letter 34, p. 243",
      note: "Nearly ninety-year-old widow beside the Black House who lends Bax her mower and wheelbarrow, revealed in Letter 34 as Martha Murrey’s identical twin who stayed in mortal time.",
      sources: [CITE.L02, CITE.L05, CITE.L34, CITE.COMPILER, CITE.NAMES],
      at: [108, 278], generation: 1,
    },
    {
      id: "martha_murrey", house: "bloodline", name: "Martha Murrey", epithet: "Biological mother · GEAS",
      major: true, solid: true, size: 14, w: 142,
      aliases: ["Martha Murray", "Mrs. Murrey"],
      era: "L2–41", eraOrder: 1, eraSpan: [1, 4], locator: "Letter 2, p. 14; Letter 34, p. 247; Letter 41, p. 275",
      note: "Thelma’s twin who spent roughly forty ageless years in faerie, left infant Bax and George at an orphanage, forged Black’s instructions, heads GEAS Inc., and reunites with Zwart.",
      sources: [CITE.L02, CITE.L08, CITE.L11, CITE.L34, CITE.L41, CITE.NAMES],
      at: [288, 278], generation: 1,
    },
    {
      id: "zwart_black", house: "bloodline", name: "Zwart Black", epithet: "Sorcerer · four names",
      major: true, solid: true, size: 14, w: 132,
      aliases: ["Mr. Black", "Z. Black", "Alexander Skotos", "the Greek", "Old Nick", "Nick"],
      forms: [
        {
          name: "Zwart Black", kind: "name", certainty: "canonical", era: "L2–41", eraOrder: 3,
          refs: st.refs([CITE.L28, CITE.L34, CITE.L41, CITE.NAMES]),
          context: "Sorcerer husband of Martha, father of all four sons, and vice-president of GEAS Inc.",
        },
        {
          name: "Mr. Black", kind: "name", certainty: "canonical", era: "L2–34", eraOrder: 1,
          refs: st.refs([CITE.L02, CITE.L26, CITE.L34]),
          context: "Absent owner of 1300 Riverpath recalled buying black powder at All Sports with a well-dressed brunette.",
        },
        {
          name: "Alexander Skotos", kind: "alias", certainty: "canonical", era: "L14–36", eraOrder: 1,
          refs: st.refs([CITE.L14, CITE.L24, CITE.L28, CITE.L34, CITE.L36, CITE.NAMES]),
          context: "Ten-year Medicine Man gun collector, GEAS secretary-treasurer, and ‘the Greek’ who staged an overseas funeral.",
        },
        {
          name: "Old Nick", kind: "disguise", certainty: "canonical", era: "L17–41", eraOrder: 2,
          refs: st.refs([CITE.L17, CITE.L20, CITE.L36, CITE.L41, CITE.NAMES]),
          context: "Limping butler with a V-topped crutch-staff who fed Bax a false trough-origin story before unmasking at the riverbank.",
        },
      ],
      era: "L2–41", eraOrder: 1, eraSpan: [1, 4], locator: "Letter 17, p. 118; Letter 34, p. 247; Letter 41, p. 285",
      note: "Master sorcerer behind four names—Zwart Black, Mr. Black, Alexander Skotos, and butler Old Nick—father of all four sons and maker of distinct vampire Nicholas; unmasked in Letter 41.",
      sources: [CITE.L02, CITE.L14, CITE.L17, CITE.L24, CITE.L26, CITE.L28, CITE.L34, CITE.L36, CITE.L41, CITE.NAMES],
      at: [520, 278], generation: 1,
    },
    {
      id: "nicholas_butler", house: "faerie", name: "Nicholas the Butler", epithet: "Trough-grown vampire",
      kind: "clone", major: true, aliases: ["Nicholas"],
      era: "L14–43", eraOrder: 1, eraSpan: [1, 4], locator: "Letter 14, p. 106; Letter 31, p. 232; Letter 36, p. 257; Letter 41, p. 276",
      note: "Distinct vampire butler grown in Zwart’s trough and kept separate from Old Nick; freed from the limousine trunk by George, raids downriver families, and surrenders for a cell phone.",
      sources: [CITE.L14, CITE.L31, CITE.L36, CITE.L41, CITE.L42, CITE.L43],
      at: [676, 278], generation: 1,
    },
    {
      id: "jake_jacobs", house: "town", name: "Jake Jacobs", epithet: "Veteran realtor",
      era: "L28", eraOrder: 2, locator: "Letter 28, p. 212",
      note: "Retiring thirty-year Country Hill agent who reveals Zwart Black’s name, Skotos’s V-topped stick, and the closed-casket three-person funeral over Chinese dinner.",
      sources: [CITE.L28, CITE.NAMES],
      at: [844, 278], generation: 1,
    },
    {
      id: "jim_hardaway", house: "town", name: "Jim Hardaway", epithet: "Agency head · executor",
      major: true, aliases: ["Mr. Hardaway"],
      era: "L12–41", eraOrder: 1, eraSpan: [1, 3], locator: "Letter 14, p. 102; Letter 22, p. 164; Letter 34, p. 241",
      note: "Head of Country Hill Real Estate who assembled the Skotos Strip over a decade ago, executes Skotos’s will, and stood among the three mourners at his closed-casket funeral.",
      sources: [CITE.L05, CITE.L12, CITE.L14, CITE.L22, CITE.L23, CITE.L28, CITE.L34, CITE.NAMES],
      at: [978, 278], generation: 1,
    },
    {
      id: "urban_trelawny", house: "town", name: "Urban Trelawny", epithet: "Skotos estate lawyer",
      era: "L14–23", eraOrder: 2, locator: "Letter 22, p. 164; Letter 23, p. 174",
      note: "Estate attorney at Two Seventy-one Wilson who administers Alexander Skotos’s three-proof will, bluffs intruding George with a flintless pistol, and hands Bax the dueling case.",
      sources: [CITE.L14, CITE.L22, CITE.L23, CITE.NAMES],
      at: [1124, 278], generation: 1,
    },

    // ── Band 3 (y = 418, Mama at y = 492): Principal Generation · Black & Dunn Twins, Lovers & Law (9) ──
    {
      id: "emlyn_black", house: "bloodline", name: "Emlyn Black", epithet: "Faerie twin · sorcerer",
      major: true, aliases: ["Emlyn The Good"],
      era: "L2–41", eraOrder: 1, eraSpan: [1, 3], locator: "Letter 2, p. 15; Letter 8, p. 55; Letter 41, p. 286",
      note: "Faerie-raised son of Zwart and Martha who drops the triannulus, instructs Bax in sorcery, accidentally summons Lupine, and vows to recover her pledged soul.",
      sources: [CITE.L02, CITE.L08, CITE.L09, CITE.L22, CITE.L41, CITE.NAMES],
      at: [104, 418], generation: 2,
    },
    {
      id: "ieuan_black", house: "bloodline", name: "Ieuan Black", epithet: "Faerie twin · keeper",
      major: true, aliases: ["Ieuan"],
      era: "L7–41", eraOrder: 1, eraSpan: [1, 3], locator: "Letter 7, p. 49; Letter 17, p. 118; Letter 41, p. 286",
      note: "Emlyn’s colder twin who resembles Bax closely, beats Bax before Ted’s spirit intervenes, chains Quorn to his bedroom door, and joins Emlyn’s quest for Lupine’s soul.",
      sources: [CITE.L07, CITE.L09, CITE.L17, CITE.L23, CITE.L41, CITE.NAMES],
      at: [236, 418], generation: 2,
    },
    {
      id: "millie_dunn", house: "bloodline", name: "Millicent Dunn", epithet: "George’s wife · donor",
      major: true, aliases: ["Millie", "Millicent Kay Dunn"],
      era: "L16–45", eraOrder: 2, eraSpan: [2, 4], locator: "Letter 16, p. 113; Letter 33, p. 237; Compiler’s Note, p. 299",
      note: "Mount Holyoke-educated wife of George who tapes Bax’s shredded letters out of garbage, consults Orizia, receives Letter 44, and loans the core collection to the Compiler.",
      sources: [CITE.L16, CITE.L30, CITE.L33, CITE.L44, CITE.COMPILER, CITE.NAMES],
      at: [388, 418], generation: 2,
    },
    {
      id: "george_dunn", house: "bloodline", name: "George J. Dunn", epithet: "Identical twin · exec",
      major: true, solid: true, size: 14, w: 136,
      aliases: ["George"],
      era: "L1–45", eraOrder: 1, eraSpan: [1, 4], locator: "Letter 5, p. 41; Letter 22, p. 168; Letter 37, p. 261",
      note: "Bax’s wealthy twin who shreds his mail, strikes Officer Finn, frees Nicholas from the trunk, challenges Bax to a duel, and vanishes two years before the Compiler’s Note.",
      sources: [CITE.L05, CITE.L16, CITE.L22, CITE.L31, CITE.L37, CITE.L42, CITE.L44, CITE.COMPILER, CITE.NAMES],
      at: [554, 418], generation: 2,
    },
    {
      id: "mama", house: "bloodline", name: "Mama", epithet: "Adoptive mother",
      aliases: ["Mother"],
      era: "Backstory & L41", eraOrder: 3, locator: "Letter 14, p. 102; Letter 41, p. 275",
      note: "Adoptive mother who raised infant twins Bax and George from the orphanage and left Bax the post-prison allowance; Bax reserves capitalized Mother solely for her.",
      sources: [CITE.L14, CITE.L34, CITE.L41],
      at: [668, 492], generation: 2,
    },
    {
      id: "bax_dunn", house: "bloodline", name: "Baxter Dunn", epithet: "Twin · Black House heir",
      major: true, solid: true, size: 15, w: 144,
      aliases: ["Bax", "Prof", "Henry Parkhill"],
      forms: [
        {
          name: "Baxter Dunn", kind: "name", certainty: "canonical", era: "L1–45", eraOrder: 1,
          refs: st.refs([CITE.L01, CITE.L02, CITE.L41, CITE.COMPILER]),
          context: "Paroled twin scholar who inherits 1300 Riverpath and the Skotos Strip before vanishing.",
        },
        {
          name: "Henry Parkhill", kind: "alias", certainty: "canonical", era: "L21", eraOrder: 2,
          refs: st.refs([CITE.L21]),
          context: "Invented tutoring-boss identity Bax uses for A Plus Tutors to satisfy his parole officer.",
        },
      ],
      era: "L1–45", eraOrder: 1, eraSpan: [1, 4], locator: "Letter 1, p. 9; Letter 22, p. 165; Compiler’s Note, p. 299",
      note: "Ambidextrous ex-convict with two doctorates who inherits the expanding Black House and Skotos Strip, awakens sorcery, disappears into faerie, and is later declared legally dead.",
      sources: [CITE.L01, CITE.L02, CITE.L05, CITE.L21, CITE.L22, CITE.L34, CITE.L41, CITE.L44, CITE.COMPILER, CITE.NAMES],
      at: [776, 418], generation: 2,
    },
    {
      id: "doris_griffin", house: "town", name: "Doris Rose Griffin", epithet: "Country Hill realtor",
      major: true, aliases: ["Doris"],
      era: "L5–42", eraOrder: 1, eraSpan: [1, 4], locator: "Letter 5, p. 32; Letter 18, p. 133; Letter 40, p. 273; Letter 42, p. 289",
      note: "Shrewd, tattooed realtor and widow of Ted Griffin who lends Bax Ted’s ring, drives him to the Skotos Strip, breaks off in Letter 40, then stays after Ted’s apparition.",
      sources: [CITE.L05, CITE.L12, CITE.L18, CITE.L28, CITE.L40, CITE.L42, CITE.NAMES],
      at: [984, 418], generation: 2,
    },
    {
      id: "ted_griffin", house: "town", name: "Ted Griffin", epithet: "Late husband · ring",
      aliases: ["Ted", "TAG"],
      era: "L5–42", eraOrder: 1, eraSpan: [1, 4], locator: "Letter 5, p. 37; Letter 18, p. 134; Letter 42, p. 289",
      note: "Doris’s husband who died two years earlier; his wedding band guards Bax against Ieuan, and his weeping apparition appears at the Skotos Strip and leaves Doris a damp monogrammed handkerchief.",
      sources: [CITE.L05, CITE.L07, CITE.L18, CITE.L42, CITE.NAMES],
      at: [1124, 418], generation: 2,
    },
    {
      id: "kate_finn", house: "town", name: "Officer Kate Finn", epithet: "Policewoman · ally",
      major: true, aliases: ["Katie", "Officer Finn"],
      era: "L11–44", eraOrder: 1, eraSpan: [1, 4], locator: "Letter 11, p. 84; Letter 22, p. 170; Letter 38, p. 266",
      note: "Twenty-four-year-old officer struck by George at the will reading; hired off-duty per Manjushri’s oracle, she triggers George’s re-arrest, tours the expanding rooms, and asks court mercy.",
      sources: [CITE.L11, CITE.L22, CITE.L26, CITE.L38, CITE.L44, CITE.NAMES],
      at: [1260, 418], generation: 2,
    },

    // ── Band 4 (y = 636): Faerie Powers, Letter Donors & Bax’s Direct Circle (11) ──
    {
      id: "lupine", house: "faerie", name: "Lupine", epithet: "Hound of Horror",
      major: true, aliases: ["Hound of Horror", "False Doris"],
      forms: [
        {
          name: "Lupine", kind: "name", certainty: "canonical", era: "L18–41", eraOrder: 2,
          refs: st.refs([CITE.L18, CITE.L41, CITE.NAMES]),
          context: "Human woman who pledged her soul for a shaggy wolf-skin before Bax burns it at the riverbank.",
        },
        {
          name: "Hound of Horror", kind: "transformation", certainty: "canonical", era: "L11–41", eraOrder: 1,
          refs: st.refs([CITE.L11, CITE.L18, CITE.L26, CITE.L41]),
          context: "Monstrous wolf shape that kills Star Paxton and leads the pack along Brompton road and the Skotos Strip.",
        },
        {
          name: "False Doris", kind: "disguise", certainty: "canonical", era: "L18", eraOrder: 2,
          refs: st.refs([CITE.L18]),
          context: "Illusory passenger seat guise mimicking Doris Rose Griffin on the return from the Skotos Strip.",
        },
      ],
      era: "L11–41", eraOrder: 1, eraSpan: [1, 3], locator: "Letter 18, p. 129; Letter 26, p. 201; Letter 41, p. 285",
      note: "Werewolf who pledged her soul for a shaggy wolf-skin, kills Star Paxton and two others, rides disguised as Doris, and loses her burned skin at the Skotos Strip riverbank.",
      sources: [CITE.L11, CITE.L14, CITE.L18, CITE.L22, CITE.L26, CITE.L41, CITE.NAMES],
      at: [76, 636], generation: 3,
    },
    {
      id: "quorn", house: "faerie", name: "Quorn", epithet: "Ironskin · chained dwarf",
      aliases: ["Ironskin"],
      era: "L17–31", eraOrder: 2, locator: "Letter 17, p. 118; Letter 31, p. 228",
      note: "Malevolent dwarf chained by Ieuan to an upstairs staple who slips his collar, assaults Cathy Ruth and Orizia in the candlelit cellar, and flees Bax’s ownership command.",
      sources: [CITE.L17, CITE.L31, CITE.NAMES],
      at: [184, 636], generation: 3,
    },
    {
      id: "orizia_pogach", house: "archive", name: "Orizia Pogach", epithet: "Madame Orizia · donor",
      major: true, aliases: ["Madame Orizia", "Mrs. O. Pogach"],
      era: "L16–45", eraOrder: 2, eraSpan: [2, 4], locator: "Letter 19, p. 135; Letter 31, p. 229; Letter 43, p. 293",
      note: "Psychic mixing genuine trance sight with mercenary fraud; visits the forest portal, survives Quorn’s cellar, bills four thousand dollars claiming false solo credit, and supplies Bax’s letters.",
      sources: [CITE.L16, CITE.L19, CITE.L20, CITE.L25, CITE.L29, CITE.L31, CITE.L33, CITE.L43, CITE.COMPILER, CITE.NAMES],
      at: [302, 636], generation: 3,
    },
    {
      id: "compiler", house: "archive", name: "Anonymous Compiler", epithet: "Undated editor",
      major: true,
      era: "Compiler’s Note", eraOrder: 4, locator: "Compiler’s Note, pp. 299–300; Significant Names, pp. 301–302",
      note: "Skeptical editor writing roughly a decade later who collects letters from Millie, Orizia, and Tina, strips dates he deems wrong, and splits Zwart and Winkle in his name list.",
      sources: [CITE.COMPILER, CITE.NAMES],
      at: [428, 636], generation: 3,
    },
    {
      id: "tina_kojac", house: "archive", name: "Tina Hawes Kojac", epithet: "Shell’s daughter · donor",
      aliases: ["Mrs. Tina Hawes Kojac"],
      era: "Compiler’s Note", eraOrder: 4, locator: "Compiler’s Note, p. 299",
      note: "Daughter of Sheldon Hawes who answers the Compiler’s advertisement years later and sells him Bax’s letters to her late father.",
      sources: [CITE.COMPILER],
      at: [554, 636], generation: 3,
    },
    {
      id: "sheldon_hawes", house: "archive", name: "Sheldon Hawes", epithet: "Shell · cellmate",
      major: true, aliases: ["Shell", "Shotgun Hawes"],
      era: "L1–39", eraOrder: 1, eraSpan: [1, 3], locator: "Letter 1, p. 9; Letter 6, p. 43; Letter 24, p. 197",
      note: "Bax’s Building 19 cellmate who calls him Prof, recommends lawyer Ben Ramsey, uncovers the Greek through Iron Mike, and sends belated pistol-duel sabotage advice.",
      sources: [CITE.L01, CITE.L06, CITE.L13, CITE.L24, CITE.L32, CITE.L39, CITE.COMPILER, CITE.NAMES],
      at: [668, 636], generation: 3,
    },
    {
      id: "mutazz", house: "archive", name: "Mutazz", epithet: "Riverman motel",
      era: "L2–9", eraOrder: 1, locator: "Letter 2, p. 12; Letter 7, p. 48",
      note: "Manager of the Riverman Inn down the road from the Black House whom Bax despises and suspects of trying to forge an allowance check.",
      sources: [CITE.L02, CITE.L07, CITE.L09, CITE.NAMES],
      at: [772, 636], generation: 3,
    },
    {
      id: "kiki", house: "archive", name: "Kiki", epithet: "Brompton Lake woman",
      era: "L23–40", eraOrder: 2, eraSpan: [2, 3], locator: "Letter 23, p. 182; Letter 40, p. 273",
      note: "Barefoot old woman who washes her shroud in Brompton Lake, rides briefly in Bax’s limousine, and warns of an unseen presence in the back seat.",
      sources: [CITE.L23, CITE.L40, CITE.NAMES],
      at: [916, 636], generation: 3,
    },
    {
      id: "winkle_winker", house: "faerie", name: "Winkle / Winker", epithet: "Shapeshifting kitsune",
      major: true, solid: true, size: 13, w: 132,
      aliases: ["Winkle", "Winker", "Winker Inari"],
      forms: [
        {
          name: "Winkle", kind: "transformation", certainty: "canonical", era: "L5–44", eraOrder: 1,
          refs: st.refs([CITE.L05, CITE.L08, CITE.L09, CITE.L20, CITE.L41, CITE.L44, CITE.NAMES]),
          context: "Speaking attic fox freed from an unsoiled cage who serves as Bax’s familiar.",
        },
        {
          name: "Winker Inari", kind: "identity", certainty: "canonical", era: "L11–41", eraOrder: 2,
          refs: st.refs([CITE.L11, CITE.L20, CITE.L31, CITE.L38, CITE.L41, CITE.NAMES]),
          context: "Japanese woman who bestows the Fox Sword and guides Bax to Manjushri; split into two names in Significant Names.",
        },
      ],
      era: "L5–44", eraOrder: 1, eraSpan: [1, 4], locator: "Letter 5, p. 41; Letter 20, p. 142; Letter 31, p. 230; Letter 41, p. 280",
      note: "Single shapeshifting facefox freed from the attic cage who becomes Bax’s lover and familiar, bestows the Fox Sword, guides him to Manjushri, and stays with Letter 44’s writer.",
      sources: [CITE.L05, CITE.L08, CITE.L11, CITE.L20, CITE.L31, CITE.L38, CITE.L41, CITE.L44, CITE.NAMES],
      at: [1044, 636], generation: 3,
    },
    {
      id: "rivermen", house: "faerie", name: "The Rivermen", epithet: "Three river giants",
      kind: "god",
      era: "L41", eraOrder: 3, locator: "Letter 41, p. 284",
      note: "Three eight-foot hairy giants summoned by Bax’s blazing Fox Sword at the Skotos Strip who break the werewolf pack and salute him before vanishing into the trees.",
      sources: [CITE.L41],
      at: [1168, 636], generation: 3,
    },
    {
      id: "les_nilsen", house: "town", name: "Les Nilsen", epithet: "Locksmith",
      aliases: ["Les"],
      era: "L14–28", eraOrder: 1, eraSpan: [1, 2], locator: "Letter 14, p. 108; Letter 17, p. 118; Letter 28, p. 216",
      note: "Locksmith who torches open the three-bay garage, fabricates keys for the six-wheeled limousine, refers restorer Joe, and picks the scratching rear trunk lock.",
      sources: [CITE.L14, CITE.L17, CITE.L28, CITE.NAMES],
      at: [1268, 636], generation: 3,
    },

    // ── Band 5 (y = 816): Shrine Guardians, Victims, Night Road, Press & Trades (9) ──
    {
      id: "star_paxton", house: "faerie", name: "Star Paxton", epithet: "First werewolf victim",
      aliases: ["Mrs. Wesley Paxton"],
      era: "L11–14", eraOrder: 1, locator: "Letter 11, p. 82; Letter 12, p. 91",
      note: "Martha Murrey’s next-door neighbour killed on her lawn by Lupine; her severed leg appears seven miles away on Bax’s porch the same night.",
      sources: [CITE.L11, CITE.L12, CITE.L14, CITE.NAMES],
      at: [98, 816], generation: 4,
    },
    {
      id: "cathy_ruth", house: "archive", name: "Cathy Ruth", epithet: "Sentinel reporter",
      era: "L12–31", eraOrder: 1, eraSpan: [1, 2], locator: "Letter 12, p. 91; Letter 23, p. 187; Letter 31, p. 228",
      note: "Medicine Man Sentinel reporter coerced by Bax who bargains for an exclusive, pulls the unsigned Skotos note, gets Dick Quist to test the silver bullets, and survives Quorn’s cellar.",
      sources: [CITE.L12, CITE.L23, CITE.L26, CITE.L28, CITE.L31, CITE.NAMES],
      at: [426, 816], generation: 4,
    },
    {
      id: "dick_quist", house: "archive", name: "Dick Quist", epithet: "Town jeweler",
      aliases: ["Poppa Quist"],
      era: "L23", eraOrder: 2, locator: "Letter 23, p. 190",
      note: "Jeweler and Cathy’s future father-in-law who confirms Skotos’s bullets are coin silver, calls Bax’s ring a star sapphire, and flees the booth once Alexander Skotos is named.",
      sources: [CITE.L23, CITE.NAMES],
      at: [556, 816], generation: 4,
    },
    {
      id: "ben_ramsey", house: "archive", name: "Ben Ramsey", epithet: "Defense attorney",
      aliases: ["Benjamin Ramsey"],
      era: "L13–23", eraOrder: 1, eraSpan: [1, 2], locator: "Letter 13, p. 99; Letter 15, p. 111",
      note: "Publicity-loving criminal lawyer recommended to Bax by Shell through car-thief Rick in case legal trouble resurfaces.",
      sources: [CITE.L13, CITE.L15, CITE.L23],
      at: [718, 816], generation: 4,
    },
    {
      id: "mary_king", house: "archive", name: "Mary King", epithet: "Vanishing hitchhiker",
      era: "L21–25", eraOrder: 2, locator: "Letter 21, p. 156; Letter 25, p. 200",
      note: "Pale hitchhiker in white whom Bax picks up near a ruined church on the return from Lakeshore Inn; she vanishes from the limousine seat before Doris’s eyes.",
      sources: [CITE.L21, CITE.L25, CITE.NAMES],
      at: [860, 816], generation: 4,
    },
    {
      id: "manjushri", house: "faerie", name: "Manjushri", epithet: "Lion-headed wisdom",
      kind: "god",
      era: "L38", eraOrder: 3, locator: "Letter 38, p. 264",
      note: "Lion-headed personification of wisdom holding book and naked sword beyond the dragon fireplace screen who commands Bax to join forces with the woman George struck.",
      sources: [CITE.L38, CITE.NAMES],
      at: [1014, 816], generation: 4,
    },
    {
      id: "musashi", house: "faerie", name: "Miyamoto Musashi", epithet: "Shrine swordsman",
      era: "L38", eraOrder: 3, locator: "Letter 38, p. 264",
      note: "Two-sworded samurai guarding the moonless ridge before Manjushri’s shrine who steps aside in dread before the presence attending Bax.",
      sources: [CITE.L38, CITE.NAMES],
      at: [1142, 816], generation: 4,
    },
    {
      id: "joe_mechanic", house: "town", name: "Joe", epithet: "AAAA Autos restorer",
      aliases: ["Mr. Joseph"],
      era: "L17–20", eraOrder: 2, locator: "Letter 17, p. 118; Letter 20, p. 148",
      note: "Proprietor of AAAA Autos of the World referred by Les Nilsen who restores the antique six-wheeled limousine, delivers it with plate AQ1313, and teaches Bax stick shift.",
      sources: [CITE.L17, CITE.L18, CITE.L20],
      at: [1252, 816], generation: 4,
    },
    {
      id: "dominick_perrotta", house: "town", name: "Dominick Perrotta", epithet: "Kate’s police partner",
      aliases: ["Officer Perrotta"],
      era: "L22–44", eraOrder: 2, eraSpan: [2, 4], locator: "Letter 22, p. 170; Letter 23, p. 174",
      note: "Rough-spoken officer partnered with Kate Finn who subdues George at Trelawny’s office, spots the missing flint immediately, and later faces George’s brutality accusation.",
      sources: [CITE.L22, CITE.L23, CITE.L28, CITE.L44, CITE.NAMES],
      at: [1328, 766], generation: 4,
    },
  ];

  // Fix Dominick Perrotta & Joe spacing cleanly on Band 5 row y = 816:
  // Re-space Band 5 cleanly without vertical stagger!
  const b5At = {
    star_paxton: [76, 818],
    cathy_ruth: [380, 818],
    dick_quist: [502, 818],
    ben_ramsey: [668, 818],
    mary_king: [896, 818],
    manjushri: [1008, 818],
    musashi: [1118, 818],
    joe_mechanic: [1224, 818],
    dominick_perrotta: [1326, 818],
  };
  for (const n of NODE_SPECS) {
    if (b5At[n.id]) n.at = b5At[n.id];
  }

  // Enforce exact 1-to-1 match with IDS.nodes (42 nodes)
  const expectedIds = new Set(IDS.nodes);
  const actualIds = new Set(NODE_SPECS.map((n) => n.id));
  for (const id of expectedIds) {
    if (!actualIds.has(id)) throw new Error(`Missing required IDS.nodes entry: ${id}`);
  }
  for (const id of actualIds) {
    if (!expectedIds.has(id)) throw new Error(`Unexpected node not in IDS.nodes: ${id}`);
  }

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
            ...(f.era ? { era: curly(f.era) } : {}),
          })),
        }
      : {}),
    era: curly(n.era),
    eraOrder: n.eraOrder,
    ...(n.eraSpan ? { eraSpan: n.eraSpan } : {}),
    generation: n.generation,
    locator: curly(n.locator),
    note: curly(n.note),
    refs: st.refs(n.sources),
    at: n.at,
  }));

  // Verify every card stays inside its host band with clean margins and zero card-card overlaps
  const bandByGen = [bandSpecs[0], bandSpecs[1], bandSpecs[2], bandSpecs[3], bandSpecs[4]];
  for (const n of rawNodes) {
    const r = cardRect(n);
    const b = bandByGen[n.generation];
    if (r.x < b.left + 4 || r.x + r.w > b.right - 4 || r.y < b.top + 26 || r.y + r.h > b.bottom - 4) {
      throw new Error(`Card ${n.id} (${r.x}..${r.x + r.w}, ${r.y}..${r.y + r.h}) overflows band ${b.id}`);
    }
  }
  for (let i = 0; i < rawNodes.length; i++) {
    const a = cardRect(rawNodes[i]);
    for (let j = i + 1; j < rawNodes.length; j++) {
      const b = cardRect(rawNodes[j]);
      const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
      const oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
      if (ox > -8 && oy > -8) {
        throw new Error(`Card overlap or tight graze: ${rawNodes[i].id} & ${rawNodes[j].id} (ox=${ox}, oy=${oy})`);
      }
    }
  }

  // 4 Marriages / Unions
  const unions = [
    {
      id: "martha_zwart",
      kind: "marriage",
      partners: ["martha_murrey", "zwart_black"],
      at: [406, 278],
      busY: 320,
      children: ["emlyn_black", "ieuan_black", "george_dunn", "bax_dunn"],
      note: curly("Elopement marriage of Martha Murrey and sorcerer Zwart Black in faerie, uniting both twin pairs—Bax and George left at an orphanage, Emlyn and Ieuan raised in faerie (Letters 34 & 41)."),
    },
    {
      id: "george_millie",
      kind: "marriage",
      partners: ["millie_dunn", "george_dunn"],
      at: [460, 418],
      note: curly("Childless marriage of George J. Dunn and Millicent Kay Dunn, tested by George’s shredded letters and his disappearance years after Letter 44 (Letters 16, 33 & Compiler’s Note)."),
    },
    {
      id: "ted_doris",
      kind: "marriage",
      partners: ["doris_griffin", "ted_griffin"],
      at: [1060, 418],
      note: curly("Marriage of Doris Rose Griffin and Ted Griffin, ended by Ted’s death two years before Bax arrives; Ted’s wedding ring and apparition still watch over Doris and Bax (Letters 5, 18 & 42)."),
    },
    {
      id: "ray_biddy",
      kind: "marriage",
      partners: ["ray_finn", "biddy_finn"],
      at: [1260, 148],
      busY: 186,
      children: ["kate_finn"],
      note: curly("Marriage of late police sergeant Ray Finn and Biddy Finn at Eight Eleven Walnut, parents of Officer Kate Finn (Letter 26)."),
    },
  ];

  // ALL 46 edges surfaced at zoom 1 (0 hidden edges, 0 zoom-1 orphans).
  // Clean orthogonal corridors & direct adjacent-row strokes avoid card piercings and perimeter detours.
  const EDGE_SPECS = [
    // ── Band 1 & Band 2: Murray Roots, Sorcerer Elders, Trough Creation & Skotos Estate ──
    {
      from: "murray_parents", to: "thelma_naber", kind: "parent", certainty: "canonical",
      via: [[194, 184], [108, 184]],
      label: "Twin daughter",
      note: "Thelma stayed in Medicine Man, marrying Mr. Naber and aging nearly ninety years while her twin vanished.",
    },
    {
      from: "murray_parents", to: "martha_murrey", kind: "parent", certainty: "canonical",
      via: [[194, 184], [288, 184]],
      label: "Twin daughter",
      note: "Martha altered Murray to Murrey after eloping with Zwart Black into ageless faerie.",
    },
    {
      from: "thelma_naber", to: "martha_murrey", kind: "kin", certainty: "canonical",
      label: "Identical twins",
      note: "Identical sisters separated by roughly forty years of faerie time dilation, uncovered by Bax in Letter 34.",
    },
    {
      from: "zwart_black", to: "toby", kind: "oath", certainty: "canonical",
      curve: 0,
      label: "Familiar",
      note: "Terrier familiar serving Zwart Black under his Old Nick disguise, guarding the house and tracking Lupine.",
    },
    {
      from: "zwart_black", to: "nicholas_butler", kind: "creation", certainty: "canonical", layer: "overlay",
      curve: -18,
      label: "Grown in trough (L36)",
      note: "Zwart grew vampire homunculus Nicholas in his trough decades earlier and discharged him; Nicholas remains wholly separate from Old Nick.",
    },
    {
      from: "zwart_black", to: "nicholas_butler", kind: "kin", certainty: "false-belief", layer: "overlay",
      curve: 18,
      label: "Claimed trough sibling (L36 cover)",
      note: "Old Nick’s Letter 36 cover story claiming Zwart grew both him and Nicholas in the trough, exposed when Nick unmasks as Zwart in Letter 41.",
    },
    {
      from: "goldwurm", to: "ambrosius", kind: "bond", certainty: "canonical",
      label: "Strangled master",
      note: "Goldwurm strangled his sorcerer master Ambrosius, cast his body into the river, and seized his spire.",
    },
    {
      from: "ambrosius", to: "zwart_black", kind: "bond", certainty: "canonical",
      via: [[738, 186], [738, 238], [566, 238], [566, 252]],
      label: "Friendly rivals",
      note: "Ambrosius was a friendly rival of Zwart Black and Martha before Goldwurm murdered him and lost his magic ring.",
    },
    {
      from: "ambrosius", to: "bax_dunn", kind: "bond", certainty: "canonical", layer: "overlay",
      via: [[776, 344]],
      label: "Catfish ring custody",
      note: "Bax pulls Ambrosius’s colour-shifting opal ring from a river catfish belly in Letter 4 and wears it through Letter 38.",
    },
    {
      from: "urban_trelawny", to: "zwart_black", kind: "patronage", certainty: "canonical", layer: "overlay",
      via: [[1124, 108], [674, 108], [674, 224], [546, 224], [546, 252]],
      label: "Skotos estate counsel",
      note: "Attorney for Zwart’s Alexander Skotos persona who holds the three-proof will and cased flintlock dueling pistols.",
    },
    {
      from: "jim_hardaway", to: "jake_jacobs", kind: "patronage", certainty: "canonical",
      label: "Country Hill",
      note: "Longtime agency colleague whose thirty-year memory links Zwart Black directly to Alexander Skotos.",
    },
    {
      from: "jim_hardaway", to: "urban_trelawny", kind: "bond", certainty: "canonical",
      label: "Skotos estate",
      note: "Estate executor Hardaway and attorney Trelawny jointly administer Alexander Skotos’s will at Two Seventy-one Wilson.",
    },

    // ── Band 2 → Band 3: Twins, Adoptive Mother, Trunk Release, Estate & Police ──
    {
      from: "george_dunn", to: "nicholas_butler", kind: "bond", certainty: "canonical", layer: "overlay",
      via: [[584, 392], [584, 368], [676, 368]],
      label: "Freed from trunk (L31)",
      note: "George unstraps the limousine trunk in Letter 31, releasing vampire Nicholas before helping trap him again in Letter 42.",
    },
    {
      from: "emlyn_black", to: "ieuan_black", kind: "kin", certainty: "canonical",
      label: "Faerie twins",
      note: "Faerie-raised younger twin brothers of Bax and George who unite in Letter 41 to recover Lupine’s pledged soul.",
    },
    {
      from: "george_dunn", to: "bax_dunn", kind: "kin", certainty: "canonical",
      label: "Identical twins",
      note: "Identical twin sons of Martha and Zwart left at an orphanage together; George proves the third test of Skotos’s will.",
    },
    {
      from: "bax_dunn", to: "george_dunn", kind: "substitution", certainty: "disputed", layer: "overlay",
      curve: 24,
      label: "Letter 44 swap?",
      note: "Contested reading of Letter 44: literary voice, Winkle, the Fox Sword, and resignation suggest Bax may impersonate George, though the text never states a swap.",
    },
    {
      from: "mama", to: "george_dunn", kind: "adoptive", certainty: "canonical",
      curve: -12,
      label: "Adoptive mother",
      note: "Adopted George alongside Bax from the orphanage, raising both boys as Dunns without disclosing their faerie birth.",
    },
    {
      from: "mama", to: "bax_dunn", kind: "adoptive", certainty: "canonical",
      curve: 12,
      label: "Adoptive mother",
      note: "Raised Bax from the orphanage and provided his sustaining post-prison allowance; Bax honors only her as Mother.",
    },
    {
      from: "jim_hardaway", to: "doris_griffin", kind: "patronage", certainty: "canonical",
      label: "Country Hill",
      note: "Country Hill Real Estate head who employs Doris until she resigns in Letter 40.",
    },
    {
      from: "urban_trelawny", to: "kate_finn", kind: "bond", certainty: "canonical",
      via: [[1124, 322], [1232, 322], [1232, 392]],
      label: "Will arrest (L22)",
      note: "Officer Finn answers the call at Trelawny’s Wilson Street office and arrests George after he strikes her.",
    },
    {
      from: "bax_dunn", to: "doris_griffin", kind: "liaison", certainty: "canonical",
      label: "Lovers",
      note: "Realtor who becomes Bax’s lover, guides him through Medicine Man, breaks off in Letter 40, and returns after Ted’s vision.",
    },
    {
      from: "ted_griffin", to: "bax_dunn", kind: "bond", certainty: "inferred", layer: "overlay",
      via: [[992, 466]],
      label: "Protective ring & spirit",
      note: "Wearing Ted’s wedding band summons a vanishing ringed rescuer against Ieuan in Letter 7 and precedes Ted’s apparition in Letter 18.",
    },
    {
      from: "bax_dunn", to: "kate_finn", kind: "patronage", certainty: "canonical", layer: "overlay",
      via: [[1064, 492]],
      label: "Off-duty hire (L38)",
      note: "Following Manjushri’s oracle, Bax hires Officer Finn off-duty; she checks George’s bail jump and tours the house.",
    },

    // ── Band 3 → Band 4: Faerie Powers, Donors & Bax’s Direct Circle ──
    {
      from: "emlyn_black", to: "lupine", kind: "liaison", certainty: "canonical",
      label: "Soul quest",
      note: "Emlyn mistakenly summoned Lupine with the triannulus and pledges in Letter 41 to win back her forfeited soul.",
    },
    {
      from: "ieuan_black", to: "quorn", kind: "patronage", certainty: "canonical",
      label: "Chained captive",
      note: "Ieuan kept malevolent dwarf Quorn chained to an iron staple behind his upstairs door before Quorn broke loose.",
    },
    {
      from: "millie_dunn", to: "orizia_pogach", kind: "patronage", certainty: "canonical", layer: "overlay",
      curve: -10,
      label: "Psychic client",
      note: "Millie consults Madame Orizia over George’s fury, sparking Orizia’s astral forest visit and journey to Medicine Man.",
    },
    {
      from: "compiler", to: "millie_dunn", kind: "bond", certainty: "canonical",
      curve: -10,
      label: "Letter donor",
      note: "Millie loans the Compiler the main sheaf of taped letters from Bax alongside George’s papers.",
    },
    {
      from: "compiler", to: "orizia_pogach", kind: "bond", certainty: "canonical",
      label: "Letter donor",
      note: "Orizia Pogach supplies the Compiler with Bax’s correspondence to her, though incoming letters to Bax remain unaccounted.",
    },
    {
      from: "compiler", to: "tina_kojac", kind: "bond", certainty: "canonical",
      label: "Letter donor",
      note: "Tina Hawes Kojac answers the Compiler’s advertisement and sells him Bax’s letters to her late father.",
    },
    {
      from: "sheldon_hawes", to: "tina_kojac", kind: "parent", certainty: "canonical",
      label: "Father",
      note: "Sheldon Hawes’s daughter who preserves his prison correspondence from Bax and later sells it to the Compiler.",
    },
    {
      from: "bax_dunn", to: "sheldon_hawes", kind: "oath", certainty: "canonical",
      label: "Cellmates",
      note: "Former Building 19 cellmates who trade candid advice on cash, parole, lawyers, the Greek, and flintlock duels.",
    },
    {
      from: "bax_dunn", to: "mutazz", kind: "bond", certainty: "canonical",
      curve: 0,
      label: "Riverman motel",
      note: "Bax lodges at Mutazz’s Riverman Inn upon reaching town, steals blankets on leaving, and suspects check forgery.",
    },
    {
      from: "bax_dunn", to: "kiki", kind: "bond", certainty: "canonical",
      curve: 0,
      label: "Road warning",
      note: "Uncanny roadside woman who rides briefly with Bax and Doris toward Lakeshore and warns of an unseen companion.",
    },
    {
      from: "bax_dunn", to: "winkle_winker", kind: "oath", certainty: "canonical",
      curve: 0,
      label: "Familiar",
      note: "Freed from the attic cage, shapeshifting kitsune Winkle becomes Bax’s lover, familiar, and bearer of the Fox Sword.",
    },
    {
      from: "bax_dunn", to: "rivermen", kind: "oath", certainty: "canonical",
      curve: 0,
      label: "Summoned (L41)",
      note: "Coached by Martha, Bax calls three eight-foot Rivermen with the blazing Fox Sword to crush Lupine’s wolf pack.",
    },
    {
      from: "bax_dunn", to: "les_nilsen", kind: "patronage", certainty: "canonical", layer: "overlay",
      curve: -6,
      label: "Garage & trunk locks",
      note: "Bax hires locksmith Les Nilsen to torch the three-bay garage in Letter 14 and pick the scratching trunk in Letter 28.",
    },

    // ── Band 4 → Band 5: Victims, Press, Night Road, Shrine, Restorer & Police Partner ──
    {
      from: "lupine", to: "star_paxton", kind: "bond", certainty: "canonical",
      label: "First victim",
      note: "Lupine tore off Star Paxton’s leg beside Martha’s house and dropped it on Bax’s front porch seven miles away.",
    },
    {
      from: "orizia_pogach", to: "cathy_ruth", kind: "bond", certainty: "canonical",
      label: "Cellar captives",
      note: "Both women are assaulted by escaped dwarf Quorn in the candlelit cellar before Bax expels him in Letter 31.",
    },
    {
      from: "cathy_ruth", to: "dick_quist", kind: "bond", certainty: "canonical",
      label: "Silver appraisal",
      note: "Cathy brings Skotos’s bullets to her future father-in-law Dick Quist, who verifies coin silver and bolts at Skotos’s name.",
    },
    {
      from: "sheldon_hawes", to: "ben_ramsey", kind: "bond", certainty: "canonical",
      label: "Lawyer tip",
      note: "Shell recommends publicity-hungry defense counsel Ben Ramsey to Bax in Letter 13.",
    },
    {
      from: "bax_dunn", to: "mary_king", kind: "bond", certainty: "canonical", layer: "overlay",
      curve: 0,
      label: "Vanishing rider",
      note: "Pale hitchhiker Bax lifts near a ruined church on the Lakeshore return, reported solely to Madame Orizia in Letter 25.",
    },
    {
      from: "kiki", to: "mary_king", kind: "bond", certainty: "canonical",
      label: "Lakeshore night",
      note: "Both uncanny roadside women board Bax’s limousine on the same warped Brompton Lake journey in Letters 23 and 25.",
    },
    {
      from: "winkle_winker", to: "manjushri", kind: "patronage", certainty: "canonical",
      label: "Oracle guide",
      note: "Winker leads Bax through the hinged dragon screen into moonless Japan to hear Manjushri’s counsel.",
    },
    {
      from: "musashi", to: "manjushri", kind: "bond", certainty: "canonical",
      label: "Shrine guardian",
      note: "Miyamoto Musashi guards the moonless approach to Manjushri’s shrine and yields passage when Bax arrives.",
    },
    {
      from: "les_nilsen", to: "joe_mechanic", kind: "bond", certainty: "canonical",
      label: "Car referral",
      note: "Locksmith Les Nilsen refers antique-auto restorer Joe after torching open the garage and cutting limousine keys.",
    },
    {
      from: "kate_finn", to: "dominick_perrotta", kind: "bond", certainty: "canonical",
      via: [[1336, 468]],
      label: "Police partners",
      note: "Patrol partners who arrest George after he strikes Kate at Trelawny’s office in Letter 22.",
    },
  ];

  const edges = EDGE_SPECS.map((e) => ({
    from: e.from,
    to: e.to,
    kind: e.kind,
    certainty: e.certainty,
    ...(e.layer ? { layer: e.layer } : {}),
    ...(e.via ? { via: e.via } : {}),
    ...(e.curve !== undefined ? { curve: e.curve } : {}),
    label: curly(e.label),
    note: curly(e.note),
  }));

  const dynEras = [
    {
      id: "e1", order: 1, label: "Arrival and growing house", dates: "L1–15",
      note: curly("Bax moves from the Riverman Inn to Riverpath Road, frees Winkle, meets Martha, Doris, Emlyn, Ieuan, Hardaway, and Cathy, and opens the garage."),
    },
    {
      id: "e2", order: 2, label: "Millie, Nick and cellar", dates: "L16–33",
      note: curly("Millie tapes shredded mail, Old Nick moves in, Orizia enters the forest portal, George is jailed, Quorn is expelled, and Nicholas escapes the trunk."),
    },
    {
      id: "e3", order: 3, label: "Bloodline, shrine and battle", dates: "L34–41",
      note: curly("GEAS links Martha and Zwart, George sends a duel challenge, Manjushri speaks in moonless Japan, Rivermen crush the wolves, and Old Nick unmasks."),
    },
    {
      id: "e4", order: 4, label: "Aftermath and Letter 44", dates: "L42–46",
      note: curly("Nicholas returns to the trunk, Orizia claims false credit, Letter 44 raises the contested twin swap, and the Compiler publishes the undated letters."),
    },
  ];

  const dynPresets = [
    {
      id: "blood", label: "Bloodlines and adoptive family", mode: "atlas", edgeLens: "blood",
      note: curly("Isolates the Murray twin sisters, Martha and Zwart’s four sons, Mama’s adoption, and the Finn and Griffin marriages."),
    },
    {
      id: "masks", label: "Zwart’s masks and homunculus", mode: "atlas", edgeLens: "ontological", showForms: true,
      note: curly("Displays Zwart Black’s four names alongside Winkle and Winker’s shapeshifting forms while keeping trough-grown Nicholas separate."),
    },
    {
      id: "bax-cone", label: "Baxter Dunn’s lineage cone", mode: "cone", focusId: "bax_dunn", direction: "both", depth: 2, edgeLens: "all", showForms: true,
      note: curly("Centers on Baxter Dunn across bloodline parents, twin brother George, faerie familiars, and Medicine Man ties."),
    },
    {
      id: "era-reveals", label: "Bloodline and riverbank reveals", mode: "era", era: "e3", eraMode: "cumulative", edgeLens: "all", showForms: true,
      note: curly("Highlights the cast active through Letter 41 as Martha’s parentage, Manjushri’s shrine, and Zwart’s unmasking converge."),
    },
    {
      id: "twins-panel", label: "Black and Dunn twins", mode: "panel", panelId: "twins", showForms: true,
      note: curly("Expands the principal generation of George, Baxter, Emlyn, Ieuan, Millicent, Mama, Doris, Ted, and Officer Kate Finn."),
    },
    {
      id: "circle-panel", label: "Faerie powers and mortal circle", mode: "panel", panelId: "circle", showForms: true,
      note: curly("Focuses on Lupine, Quorn, Winkle and Winker, the Rivermen, the Compiler’s letter donors, Shell, Mutazz, Kiki, and Les Nilsen."),
    },
  ];

  // Two concise engraved annotations tucked inside verified open pockets (<= 26 words each)
  const annotations = [
    {
      at: [264, 110],
      width: 184,
      kind: "note",
      title: "Four names, one sorcerer",
      text: curly("Zwart Black, Mr. Black, Alexander Skotos, and Old Nick share one card. Vampire Nicholas stays distinct as Zwart’s trough-grown creation."),
    },
    {
      at: [148, 778],
      width: 182,
      kind: "paradox",
      title: "Letter 44 twin swap",
      text: curly("Letter 44 carries George’s signature, yet its literary voice, Winkle, and the vanished Fox Sword leave a twin swap openly unsettled."),
    },
  ];

  // Two engraved folio vignettes flanking the centered cartouche [700, 38] inside y = 14..60.
  const vignettes = [
    {
      name: curly("Three masks and separate homunculus"),
      note: curly("Zwart Black, Mr. Black, Alexander Skotos, and Old Nick are one sorcerer shown as four names; vampire butler Nicholas stands apart as a trough-grown creation."),
      locator: "Letters 34, 36 & 41; Significant Names",
      refs: st.refs([CITE.L34, CITE.L36, CITE.L41, CITE.NAMES]),
      marks: [
        // Heraldic left & right engraved bracket rails around the Triannulus (cx = 64, cy = 37)
        { path: "M34 19 L28 23 L28 51 L34 55", stroke: "trim", weight: 0.85 },
        { path: "M94 19 L100 23 L100 51 L94 55", stroke: "trim", weight: 0.85 },
        // Interlaced Triannulus triple rings (Zwart Black · Alexander Skotos · Old Nick)
        { path: "M46 33 C46 27.5 50.5 23 56 23 C61.5 23 66 27.5 66 33 C66 38.5 61.5 43 56 43 C50.5 43 46 38.5 46 33 Z", stroke: "#8f2d38", weight: 1.45 },
        { path: "M62 33 C62 27.5 66.5 23 72 23 C77.5 23 82 27.5 82 33 C82 38.5 77.5 43 72 43 C66.5 43 62 38.5 62 33 Z", stroke: "#a87118", weight: 1.45 },
        { path: "M54 44 C54 38.5 58.5 34 64 34 C69.5 34 74 38.5 74 44 C74 49.5 69.5 54 64 54 C58.5 54 54 49.5 54 44 Z", stroke: "#286482", weight: 1.45 },
        // Central gold seal diamond binding the three masks
        { path: "M64 33.4 L67.2 36.8 L64 40.2 L60.8 36.8 Z", fill: "#a87118", stroke: "pen", weight: 0.55 },
        // Hairline boundary & separate trough-grown homunculus double ring (cx = 116, cy = 37)
        { path: "M104 22 L104 52", stroke: "trim", weight: 0.7, dash: [2, 2] },
        { path: "M108 37 C108 32.6 111.6 29 116 29 C120.4 29 124 32.6 124 37 C124 41.4 120.4 45 116 45 C111.6 45 108 41.4 108 37 Z", stroke: "#2b6e52", weight: 1.15, dash: [3, 2] },
        { path: "M112 37 C112 34.8 113.8 33 116 33 C118.2 33 120 34.8 120 37 C120 39.2 118.2 41 116 41 C113.8 41 112 39.2 112 37 Z", fill: "#2b6e52", stroke: "pen", weight: 0.5 },
        { text: curly("Three Masks & Triannulus"), at: [280, 33], size: 13, fill: "pen", spacing: 0.45 },
        { text: curly("Zwart, Skotos & Old Nick unified · Nicholas apart"), at: [280, 50], size: 11, italic: true, fill: "trim" },
      ],
    },
    {
      name: curly("Twin mirror and Fox Sword"),
      note: curly("Emblem of the identical Dunn twins and Winkle’s blazing Fox Sword across the contested Letter 44 boundary, where Baxter’s voice echoes under George’s name."),
      locator: "Letters 31, 41 & 44; Compiler’s Note",
      refs: st.refs([CITE.L31, CITE.L41, CITE.L44, CITE.COMPILER]),
      marks: [
        // Heraldic bracket rails around the Twin Mirror & Fox Sword (cx = 1326, cy = 37)
        { path: "M1292 19 L1286 23 L1286 51 L1292 55", stroke: "trim", weight: 0.85 },
        { path: "M1360 19 L1366 23 L1366 51 L1360 55", stroke: "trim", weight: 0.85 },
        // Left solid twin crest (Baxter Dunn)
        { path: "M1321 24 L1303 24 L1303 39 C1303 45.5 1311 49.5 1321 52 Z", fill: "#8f2d38", stroke: "pen", weight: 0.85 },
        { path: "M1318 28 L1307 28 L1307 38 C1307 42.5 1312 45.5 1318 47.5", stroke: "paper", weight: 0.75 },
        // Right dashed mirror crest (George J. Dunn / contested Letter 44 boundary)
        { path: "M1331 24 L1349 24 L1349 39 C1349 45.5 1341 49.5 1331 52 Z", fill: "#d9c9a6", stroke: "#8f2d38", weight: 1.05, dash: [3, 2] },
        // Upright blazing Fox Sword separating the mirrored twin halves
        { path: "M1326 17 L1328.6 25 L1327.6 44 L1324.4 44 L1323.4 25 Z", fill: "#a87118", stroke: "pen", weight: 0.7 },
        { path: "M1318 44 L1334 44 L1334 46.6 L1318 46.6 Z", fill: "#a87118", stroke: "pen", weight: 0.65 },
        { path: "M1324.7 46.6 L1327.3 46.6 L1327.3 53.2 L1324.7 53.2 Z", fill: "#2b6e52", stroke: "pen", weight: 0.55 },
        { path: "M1326 52.8 L1328.4 55 L1326 57.2 L1323.6 55 Z", fill: "#a87118", stroke: "pen", weight: 0.5 },
        // Subtle twin flame rays at the Fox Sword tip
        { path: "M1321 20 L1317 17 M1331 20 L1335 17", stroke: "#a87118", weight: 0.9 },
        { text: curly("Twin Mirror & Fox Sword"), at: [1120, 33], size: 13, fill: "pen", spacing: 0.45 },
        { text: curly("Forty-two cast · Letter 44 swap contested"), at: [1120, 50], size: 11, italic: true, fill: "trim" },
      ],
    },
  ];

  const geography = {
    chart: "genealogy",
    brief: BRIEF,
    subtitle: curly("Gene Wolfe · The Sorcerer’s House (Letters 1–44)"),
    cartouche: [700, 38],
    note: curly("Forty-two named figures from Gene Wolfe’s The Sorcerer’s House arranged across five horizontal generational and realm bands and four reading eras. Zwart Black holds his four names—Zwart Black, Mr. Black, Alexander Skotos, and Old Nick—on one card while trough-grown vampire Nicholas stands apart. Winkle and Winker Inari unite as one shapeshifting kitsune, and Letter 44’s possible twin swap stays openly contested."),
    sources: st.list,
    houses,
    bands: bandSpecs,
    nodes: rawNodes,
    unions,
    edges,
    annotations,
    keyLabels: { substitution: "Twin swap?" },
    vignettes,
    dynamic: {
      lenses: ["all", "blood", "political", "ontological"],
      eras: dynEras,
      presets: dynPresets,
    },
  };

  // Validate exact rendered geometry from atlas/render/genealogy.js (0 piercings, track exact crossings!)
  const geom = genealogy.prepare(geography);
  const segCross = (a, b, c, d) => {
    const rx = b[0] - a[0], ry = b[1] - a[1], sx = d[0] - c[0], sy = d[1] - c[1];
    const den = rx * sy - ry * sx;
    if (Math.abs(den) < 1e-6) return null;
    const t = ((c[0] - a[0]) * sy - (c[1] - a[1]) * sx) / den;
    const u = ((c[0] - a[0]) * ry - (c[1] - a[1]) * rx) / den;
    return t > 0.001 && t < 0.999 && u > 0.001 && u < 0.999 ? [a[0] + t * rx, a[1] + t * ry] : null;
  };
  const allLines = [];
  for (const u of geom.unions) {
    allLines.push({ name: `union:${u.id}`, parts: [...u.partnerSegs, ...u.childSegs].map((s) => s.pts) });
  }
  for (const e of geom.edges) {
    allLines.push({ name: `${e.from}->${e.to}`, parts: [e.pts] });
  }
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
  if (foundX.length > 1) {
    throw new Error(`Unexpected crossing regression (${foundX.length}):\n  ${foundX.join("\n  ")}`);
  }

  const places = {
    settlements: {},
    titles: {},
    regions: Object.fromEntries(bandSpecs.map((b) => [b.label, [b.left, b.top, b.right - b.left, b.bottom - b.top]])),
  };

  // 5 Companion Tours covering all 42 cards with crisp original prose and Track B citations
  const bookSt = sourceTable();
  const nodeNameById = new Map(rawNodes.map((n) => [n.id, n.name]));
  const guideRoute = (name, time, note, idsList, srcs, major = false) => ({
    name: curly(name),
    time: curly(time),
    ...(major ? { major: true } : {}),
    note: curly(note),
    stops: idsList.map((id) => nodeNameById.get(id)),
    refs: bookSt.refs(srcs),
  });

  const guideBook = {
    title: TITLE,
    series: TITLE,
    limits: curly("Covers all forty-two named figures across Letters 1–44, the Compiler’s Note, and Significant Names in Gene Wolfe’s The Sorcerer’s House (Tor Books, 2010). Zwart Black’s four names stay unified while vampire Nicholas remains distinct, Winkle and Winker share one kitsune card, and Letter 44’s swap remains openly contested."),
    sources: bookSt.list,
    routes: [
      guideRoute(
        "Murray, Black & Dunn bloodlines",
        "Letters 2, 5, 16, 34, 41 & 44",
        "Follows the Murray parents through identical sisters Thelma and Martha, Zwart Black’s marriage, both twin pairs of sons, Millie’s taped letters, Mama’s adoption, and the contested Letter 44 swap.",
        ["murray_parents", "thelma_naber", "martha_murrey", "zwart_black", "emlyn_black", "ieuan_black", "bax_dunn", "george_dunn", "millie_dunn", "mama"],
        [CITE.L02, CITE.L05, CITE.L16, CITE.L34, CITE.L41, CITE.L44, CITE.COMPILER],
        true
      ),
      guideRoute(
        "Zwart’s masks & homunculus Nicholas",
        "Letters 14, 17, 22, 28, 31, 36 & 41–42",
        "Separates triple-masked sorcerer Zwart Black (Skotos and Old Nick) from trough-grown vampire Nicholas, tracking estate lawyer Trelawny, Hardaway, Jake Jacobs, familiar Toby, Les Nilsen, Joe, and George’s trunk mistake.",
        ["zwart_black", "urban_trelawny", "jim_hardaway", "jake_jacobs", "toby", "nicholas_butler", "les_nilsen", "joe_mechanic", "george_dunn"],
        [CITE.L14, CITE.L17, CITE.L20, CITE.L22, CITE.L28, CITE.L31, CITE.L36, CITE.L41, CITE.L42],
        true
      ),
      guideRoute(
        "Winkle, shrine & faerie powers",
        "Letters 4–5, 9, 11, 17–18, 31, 38 & 41",
        "Traces murdered Ambrosius’s catfish ring and Goldwurm’s spire through shapeshifting kitsune Winkle, Musashi and Manjushri beyond the fireplace screen, the summoned Rivermen, werewolf Lupine, Star Paxton, and Quorn.",
        ["ambrosius", "goldwurm", "bax_dunn", "winkle_winker", "musashi", "manjushri", "rivermen", "emlyn_black", "lupine", "star_paxton", "ieuan_black", "quorn"],
        [CITE.L04, CITE.L05, CITE.L09, CITE.L11, CITE.L17, CITE.L18, CITE.L31, CITE.L38, CITE.L41],
        true
      ),
      guideRoute(
        "Medicine Man: Doris, police & press",
        "Letters 5, 11–12, 22–23, 26, 38 & 40–42",
        "Follows mortal witnesses across town from Ted Griffin’s protective ring and Doris at Country Hill to the Finn police household, partner Dominick Perrotta, reporter Cathy Ruth, and jeweler Dick Quist.",
        ["ted_griffin", "doris_griffin", "jim_hardaway", "ray_finn", "biddy_finn", "kate_finn", "dominick_perrotta", "cathy_ruth", "dick_quist"],
        [CITE.L05, CITE.L11, CITE.L12, CITE.L22, CITE.L23, CITE.L26, CITE.L38, CITE.L40, CITE.L42],
        false
      ),
      guideRoute(
        "Prison ties, night road & letter archive",
        "Letters 1, 6, 13, 19, 23–25 & Compiler’s Note",
        "Connects Bax’s Riverman motel stay and warped Lakeshore riders Kiki and Mary King with cellmate Shell, counsel Ben Ramsey, daughter Tina Kojac, psychic Orizia, Millie, and the skeptical Compiler.",
        ["bax_dunn", "mutazz", "kiki", "mary_king", "sheldon_hawes", "ben_ramsey", "tina_kojac", "compiler", "orizia_pogach", "millie_dunn"],
        [CITE.L01, CITE.L06, CITE.L13, CITE.L19, CITE.L23, CITE.L25, CITE.L43, CITE.COMPILER, CITE.NAMES],
        false
      ),
    ],
  };

  const map = {
    version: 1,
    id: IDS.sheets.genealogy,
    name: curly("Bloodlines, Masks, Homunculi & Mortal Circle"),
    title: TITLE,
    author: AUTHOR,
    category: CATEGORY,
    companion: "sorcerers-house",
    layout: "dense",
    preview: [14, 14, 1372, 932],
    geography: "geography.json",
    places: "places.json",
    books: ["book-01.json"],
  };

  writeJSON(path.join(dir, "map.json"), map);
  writeJSON(path.join(dir, "geography.json"), geography);
  writeJSON(path.join(dir, "places.json"), places);
  writeJSON(path.join(dir, "book-01.json"), guideBook);
  writeStage(dir, "live");

  return weigh(path.join(dir, "map.json"));
}

if (require.main === module) {
  const res = buildGenealogy(process.argv[2]);
  if (res) console.log(res);
}

module.exports = { buildGenealogy };
