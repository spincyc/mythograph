// Sheet 3: sorcerers-house-genealogy (Bloodlines, Masks, Homunculi & Mortal Circle)
// Built 100% from the 46-unit cold-room primary-text extraction (Gene Wolfe, The Sorcerer’s House, Tor Books, 2010).
// Defines all 42 named figures from IDS.nodes across 4 balanced bands, 4 unions, 5 forms on 2 shapeshifting/masked
// figures, strictly separate homunculus Nicholas, contested Letter 44 swap, 0 crossings at 1x zoom, and 5 tours.
"use strict";

const path = require("path");
const { round } = require("../../kit/shapes");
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
  const { cardRect } = require(path.join(ROOT, "atlas/render/genealogy.js"));

  const st = sourceTable();

  // Concise house names keep the bottom legend crisp without truncation; bands carry full titles.
  const houses = [
    { id: "bloodline", name: "Black & Dunn", color: "#8f2d38" },
    { id: "faerie", name: "Faerie powers", color: "#2b6e52" },
    { id: "archive", name: "Archive & road", color: "#286482" },
    { id: "town", name: "Medicine Man", color: "#a87118" },
  ];

  // Generous 36u central horizontal gutter (494..530) for clean, well-spaced cross-band corridors.
  const bandSpecs = [
    { id: "bloodline", label: "Murray, Black & Dunn bloodlines", left: 18, right: 730, top: 84, bottom: 494, kind: "house", tint: "#8f2d38" },
    { id: "faerie", label: "Familiars, homunculus & faerie powers", left: 752, right: 1382, top: 84, bottom: 494, kind: "house", tint: "#2b6e52" },
    { id: "archive", label: "Archive, prison & road circle", left: 18, right: 730, top: 530, bottom: 936, kind: "house", tint: "#286482" },
    { id: "town", label: "Medicine Man, estate & law", left: 752, right: 1382, top: 530, bottom: 936, kind: "house", tint: "#a87118" },
  ];

  // All 42 exact IDs from IDS.nodes — every card is a concrete named person or named supernatural being.
  const NODE_SPECS = [
    // ── Band 1: Bloodlines & Elder Sorcerers (12) ──────────────────────────
    {
      id: "murray_parents", house: "bloodline", name: "Mamma & Papa Murray", epithet: "Twins’ parents",
      era: "Backstory & L34", eraOrder: 3, locator: "Letter 34, p. 243",
      note: "Parents of identical twins Thelma and Martha Murray, seen smiling stiffly in Thelma’s black-and-white portrait; Martha eloped to faerie fearing they would never accept Zwart Black.",
      sources: [CITE.L34],
      at: [188, 140], generation: 0,
    },
    {
      id: "ambrosius", house: "bloodline", name: "Ambrosius", epithet: "Murdered sorcerer",
      era: "Backstory & L9, L38", eraOrder: 1, locator: "Letter 9, p. 74; Letter 38, p. 270",
      note: "Old master of Emlyn and friendly rival of Zwart Black and Martha; strangled and thrown into the river by Goldwurm, leaving the colour-shifting catfish ring Bax finds.",
      sources: [CITE.L04, CITE.L09, CITE.L38, CITE.NAMES],
      at: [466, 140], generation: 0,
    },
    {
      id: "goldwurm", house: "bloodline", name: "Goldwurm", epithet: "Spire warlock",
      era: "L9 & L38", eraOrder: 1, locator: "Letter 9, p. 73; Letter 38, p. 269",
      note: "Warlock who strangled Ambrosius to seize his tower across the attic treetops and still hunts his murdered master’s missing weapon of sorcery.",
      sources: [CITE.L09, CITE.L38, CITE.NAMES],
      at: [638, 140], generation: 0,
    },
    {
      id: "thelma_naber", house: "bloodline", name: "Thelma Naber", epithet: "Martha’s twin · neighbor",
      aliases: ["Old Mrs. Naber", "Thelma Murray Naber"],
      era: "L2–34", eraOrder: 1, eraSpan: [1, 3], locator: "Letter 2, p. 13; Letter 34, p. 243",
      note: "Nearly ninety-year-old widow beside the Black House who lends Bax her mower and wheelbarrow, revealed in Letter 34 as Martha Murrey’s identical twin who stayed in mortal time.",
      sources: [CITE.L02, CITE.L05, CITE.L34, CITE.COMPILER, CITE.NAMES],
      at: [104, 240], generation: 1,
    },
    {
      id: "martha_murrey", house: "bloodline", name: "Martha Murrey", epithet: "Biological mother · GEAS",
      major: true, aliases: ["Martha Murray", "Mrs. Murrey"],
      era: "L2–41", eraOrder: 1, eraSpan: [1, 4], locator: "Letter 2, p. 14; Letter 34, p. 247; Letter 41, p. 275",
      note: "Thelma’s twin who spent roughly forty ageless years in faerie, left infant Bax and George at an orphanage, forged Black’s instructions, heads GEAS Inc., and reunites with Zwart.",
      sources: [CITE.L02, CITE.L08, CITE.L11, CITE.L34, CITE.L41, CITE.NAMES],
      at: [294, 240], generation: 1,
    },
    {
      id: "zwart_black", house: "bloodline", name: "Zwart Black", epithet: "Sorcerer · four names",
      major: true, solid: true,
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
      at: [564, 240], generation: 1,
    },
    {
      id: "millie_dunn", house: "bloodline", name: "Millicent Dunn", epithet: "George’s wife · donor",
      major: true, aliases: ["Millie", "Millicent Kay Dunn"],
      era: "L16–45", eraOrder: 2, eraSpan: [2, 4], locator: "Letter 16, p. 113; Letter 33, p. 237; Compiler’s Note, p. 299",
      note: "Mount Holyoke-educated wife of George who tapes Bax’s shredded letters out of garbage, consults Orizia, receives Letter 44, and loans the core collection to the Compiler.",
      sources: [CITE.L16, CITE.L30, CITE.L33, CITE.L44, CITE.COMPILER, CITE.NAMES],
      at: [92, 352], generation: 2,
    },
    {
      id: "george_dunn", house: "bloodline", name: "George J. Dunn", epithet: "Identical twin · exec",
      major: true, aliases: ["George"],
      era: "L1–45", eraOrder: 1, eraSpan: [1, 4], locator: "Letter 5, p. 41; Letter 22, p. 168; Letter 37, p. 261",
      note: "Bax’s wealthy twin who shreds his mail, strikes Officer Finn, frees Nicholas from the trunk, challenges Bax to a duel, and vanishes two years before the Compiler’s Note.",
      sources: [CITE.L05, CITE.L16, CITE.L22, CITE.L31, CITE.L37, CITE.L42, CITE.L44, CITE.COMPILER, CITE.NAMES],
      at: [232, 352], generation: 2,
    },
    {
      id: "bax_dunn", house: "bloodline", name: "Baxter Dunn", epithet: "Twin · Black House heir",
      major: true, solid: true, aliases: ["Bax", "Prof", "Henry Parkhill"],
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
      at: [392, 352], generation: 2,
    },
    {
      id: "emlyn_black", house: "bloodline", name: "Emlyn Black", epithet: "Faerie twin · sorcerer",
      major: true, aliases: ["Emlyn The Good"],
      era: "L2–41", eraOrder: 1, eraSpan: [1, 3], locator: "Letter 2, p. 15; Letter 8, p. 55; Letter 41, p. 286",
      note: "Faerie-raised son of Zwart and Martha who drops the triannulus, instructs Bax in sorcery, accidentally summons Lupine, and vows to recover her pledged soul.",
      sources: [CITE.L02, CITE.L08, CITE.L09, CITE.L22, CITE.L41, CITE.NAMES],
      at: [540, 352], generation: 2,
    },
    {
      id: "ieuan_black", house: "bloodline", name: "Ieuan Black", epithet: "Faerie twin · keeper",
      major: true, aliases: ["Ieuan"],
      era: "L7–41", eraOrder: 1, eraSpan: [1, 3], locator: "Letter 7, p. 49; Letter 17, p. 118; Letter 41, p. 286",
      note: "Emlyn’s colder twin who resembles Bax closely, beats Bax before Ted’s spirit intervenes, chains Quorn to his bedroom door, and joins Emlyn’s quest for Lupine’s soul.",
      sources: [CITE.L07, CITE.L09, CITE.L17, CITE.L23, CITE.L41, CITE.NAMES],
      at: [666, 352], generation: 2,
    },
    {
      id: "mama", house: "bloodline", name: "Mama", epithet: "Adoptive mother",
      aliases: ["Mother"],
      era: "Backstory & L41", eraOrder: 3, locator: "Letter 14, p. 102; Letter 41, p. 275",
      note: "Adoptive mother who raised infant twins Bax and George from the orphanage and left Bax the post-prison allowance; Bax reserves capitalized Mother solely for her.",
      sources: [CITE.L14, CITE.L34, CITE.L41],
      at: [284, 456], generation: 3,
    },

    // ── Band 2: Familiars, Homunculus & Faerie Powers (9) ──────────────────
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
      at: [890, 148], generation: 0,
    },
    {
      id: "nicholas_butler", house: "faerie", name: "Nicholas the Butler", epithet: "Trough-grown vampire",
      kind: "clone", major: true, aliases: ["Nicholas"],
      era: "L14–43", eraOrder: 1, eraSpan: [1, 4], locator: "Letter 14, p. 106; Letter 31, p. 232; Letter 36, p. 257; Letter 41, p. 276",
      note: "Distinct vampire butler grown in Zwart’s trough and kept separate from Old Nick; freed from the limousine trunk by George, raids downriver families, and surrenders for a cell phone.",
      sources: [CITE.L14, CITE.L31, CITE.L36, CITE.L41, CITE.L42, CITE.L43],
      at: [1192, 148], generation: 0,
    },
    {
      id: "quorn", house: "faerie", name: "Quorn", epithet: "Ironskin · chained dwarf",
      aliases: ["Ironskin"],
      era: "L17–31", eraOrder: 2, locator: "Letter 17, p. 118; Letter 31, p. 228",
      note: "Malevolent dwarf chained by Ieuan to an upstairs staple who slips his collar, assaults Cathy Ruth and Orizia in the candlelit cellar, and flees Bax’s ownership command.",
      sources: [CITE.L17, CITE.L31, CITE.NAMES],
      at: [850, 290], generation: 1,
    },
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
      at: [1072, 290], generation: 1,
    },
    {
      id: "star_paxton", house: "faerie", name: "Star Paxton", epithet: "First werewolf victim",
      aliases: ["Mrs. Wesley Paxton"],
      era: "L11–14", eraOrder: 1, locator: "Letter 11, p. 82; Letter 12, p. 91",
      note: "Martha Murrey’s next-door neighbour killed on her lawn by Lupine; her severed leg appears seven miles away on Bax’s porch the same night.",
      sources: [CITE.L11, CITE.L12, CITE.L14, CITE.NAMES],
      at: [1282, 290], generation: 1,
    },
    {
      id: "rivermen", house: "faerie", name: "The Rivermen", epithet: "Three river giants",
      kind: "god",
      era: "L41", eraOrder: 3, locator: "Letter 41, p. 284",
      note: "Three eight-foot hairy giants summoned by Bax’s blazing Fox Sword at the Skotos Strip who break the werewolf pack and salute him before vanishing into the trees.",
      sources: [CITE.L41],
      at: [828, 438], generation: 2,
    },
    {
      id: "winkle_winker", house: "faerie", name: "Winkle / Winker", epithet: "Shapeshifting kitsune",
      major: true, aliases: ["Winkle", "Winker", "Winker Inari"],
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
      at: [984, 438], generation: 2,
    },
    {
      id: "manjushri", house: "faerie", name: "Manjushri", epithet: "Lion-headed wisdom",
      kind: "god",
      era: "L38", eraOrder: 3, locator: "Letter 38, p. 264",
      note: "Lion-headed personification of wisdom holding book and naked sword beyond the dragon fireplace screen who commands Bax to join forces with the woman George struck.",
      sources: [CITE.L38, CITE.NAMES],
      at: [1148, 438], generation: 2,
    },
    {
      id: "musashi", house: "faerie", name: "Miyamoto Musashi", epithet: "Shrine swordsman",
      era: "L38", eraOrder: 3, locator: "Letter 38, p. 264",
      note: "Two-sworded samurai guarding the moonless ridge before Manjushri’s shrine who steps aside in dread before the presence attending Bax.",
      sources: [CITE.L38, CITE.NAMES],
      at: [1302, 438], generation: 2,
    },

    // ── Band 3: Archive, Prison & Road Circle (10) ─────────────────────────
    {
      id: "compiler", house: "archive", name: "Anonymous Compiler", epithet: "Undated editor",
      major: true,
      era: "Compiler’s Note", eraOrder: 4, locator: "Compiler’s Note, pp. 299–300; Significant Names, pp. 301–302",
      note: "Skeptical editor writing roughly a decade later who collects letters from Millie, Orizia, and Tina, strips dates he deems wrong, and splits Zwart and Winkle in his name list.",
      sources: [CITE.COMPILER, CITE.NAMES],
      at: [92, 594], generation: 0,
    },
    {
      id: "tina_kojac", house: "archive", name: "Tina Hawes Kojac", epithet: "Shell’s daughter · donor",
      aliases: ["Mrs. Tina Hawes Kojac"],
      era: "Compiler’s Note", eraOrder: 4, locator: "Compiler’s Note, p. 299",
      note: "Daughter of Sheldon Hawes who answers the Compiler’s advertisement years later and sells him Bax’s letters to her late father.",
      sources: [CITE.COMPILER],
      at: [248, 594], generation: 0,
    },
    {
      id: "sheldon_hawes", house: "archive", name: "Sheldon Hawes", epithet: "Shell · cellmate",
      major: true, aliases: ["Shell", "Shotgun Hawes"],
      era: "L1–39", eraOrder: 1, eraSpan: [1, 3], locator: "Letter 1, p. 9; Letter 6, p. 43; Letter 24, p. 197",
      note: "Bax’s Building 19 cellmate who calls him Prof, recommends lawyer Ben Ramsey, uncovers the Greek through Iron Mike, and sends belated pistol-duel sabotage advice.",
      sources: [CITE.L01, CITE.L06, CITE.L13, CITE.L24, CITE.L32, CITE.L39, CITE.COMPILER, CITE.NAMES],
      at: [392, 594], generation: 0,
    },
    {
      id: "mutazz", house: "archive", name: "Mutazz", epithet: "Riverman motel",
      era: "L2–9", eraOrder: 1, locator: "Letter 2, p. 12; Letter 7, p. 48",
      note: "Manager of the Riverman Inn down the road from the Black House whom Bax despises and suspects of trying to forge an allowance check.",
      sources: [CITE.L02, CITE.L07, CITE.L09, CITE.NAMES],
      at: [638, 594], generation: 0,
    },
    {
      id: "orizia_pogach", house: "archive", name: "Orizia Pogach", epithet: "Madame Orizia · donor",
      major: true, aliases: ["Madame Orizia", "Mrs. O. Pogach"],
      era: "L16–45", eraOrder: 2, eraSpan: [2, 4], locator: "Letter 19, p. 135; Letter 31, p. 229; Letter 43, p. 293",
      note: "Psychic mixing genuine trance sight with mercenary fraud; visits the forest portal, survives Quorn’s cellar, bills four thousand dollars claiming false solo credit, and supplies Bax’s letters.",
      sources: [CITE.L16, CITE.L19, CITE.L20, CITE.L25, CITE.L29, CITE.L31, CITE.L33, CITE.L43, CITE.COMPILER, CITE.NAMES],
      at: [92, 736], generation: 1,
    },
    {
      id: "ben_ramsey", house: "archive", name: "Ben Ramsey", epithet: "Defense attorney",
      aliases: ["Benjamin Ramsey"],
      era: "L13–23", eraOrder: 1, eraSpan: [1, 2], locator: "Letter 13, p. 99; Letter 15, p. 111",
      note: "Publicity-loving criminal lawyer recommended to Bax by Shell through car-thief Rick in case legal trouble resurfaces.",
      sources: [CITE.L13, CITE.L15, CITE.L23],
      at: [392, 736], generation: 1,
    },
    {
      id: "kiki", house: "archive", name: "Kiki", epithet: "Brompton Lake woman",
      era: "L23–40", eraOrder: 2, eraSpan: [2, 3], locator: "Letter 23, p. 182; Letter 40, p. 273",
      note: "Barefoot old woman who washes her shroud in Brompton Lake, rides briefly in Bax’s limousine, and warns of an unseen presence in the back seat.",
      sources: [CITE.L23, CITE.L40, CITE.NAMES],
      at: [638, 736], generation: 1,
    },
    {
      id: "cathy_ruth", house: "archive", name: "Cathy Ruth", epithet: "Sentinel reporter",
      era: "L12–31", eraOrder: 1, eraSpan: [1, 2], locator: "Letter 12, p. 91; Letter 23, p. 187; Letter 31, p. 228",
      note: "Medicine Man Sentinel reporter coerced by Bax who bargains for an exclusive, pulls the unsigned Skotos note, gets Dick Quist to test the silver bullets, and survives Quorn’s cellar.",
      sources: [CITE.L12, CITE.L23, CITE.L26, CITE.L28, CITE.L31, CITE.NAMES],
      at: [92, 876], generation: 2,
    },
    {
      id: "dick_quist", house: "archive", name: "Dick Quist", epithet: "Town jeweler",
      aliases: ["Poppa Quist"],
      era: "L23", eraOrder: 2, locator: "Letter 23, p. 190",
      note: "Jeweler and Cathy’s future father-in-law who confirms Skotos’s bullets are coin silver, calls Bax’s ring a star sapphire, and flees the booth once Alexander Skotos is named.",
      sources: [CITE.L23, CITE.NAMES],
      at: [342, 876], generation: 2,
    },
    {
      id: "mary_king", house: "archive", name: "Mary King", epithet: "Vanishing hitchhiker",
      era: "L21–25", eraOrder: 2, locator: "Letter 21, p. 156; Letter 25, p. 200",
      note: "Pale hitchhiker in white whom Bax picks up near a ruined church on the return from Lakeshore Inn; she vanishes from the limousine seat before Doris’s eyes.",
      sources: [CITE.L21, CITE.L25, CITE.NAMES],
      at: [638, 876], generation: 2,
    },

    // ── Band 4: Medicine Man, Estate & Law (11) ────────────────────────────
    {
      id: "doris_griffin", house: "town", name: "Doris Rose Griffin", epithet: "Country Hill realtor",
      major: true, aliases: ["Doris"],
      era: "L5–42", eraOrder: 1, eraSpan: [1, 4], locator: "Letter 5, p. 32; Letter 18, p. 133; Letter 40, p. 273; Letter 42, p. 289",
      note: "Shrewd, tattooed realtor and widow of Ted Griffin who lends Bax Ted’s ring, drives him to the Skotos Strip, breaks off in Letter 40, then stays after Ted’s apparition.",
      sources: [CITE.L05, CITE.L12, CITE.L18, CITE.L28, CITE.L40, CITE.L42, CITE.NAMES],
      at: [838, 594], generation: 0,
    },
    {
      id: "ted_griffin", house: "town", name: "Ted Griffin", epithet: "Late husband · ring",
      aliases: ["Ted", "TAG"],
      era: "L5–42", eraOrder: 1, eraSpan: [1, 4], locator: "Letter 5, p. 37; Letter 18, p. 134; Letter 42, p. 289",
      note: "Doris’s husband who died two years earlier; his wedding band guards Bax against Ieuan, and his weeping apparition appears at the Skotos Strip and leaves Doris a damp monogrammed handkerchief.",
      sources: [CITE.L05, CITE.L07, CITE.L18, CITE.L42, CITE.NAMES],
      at: [1002, 594], generation: 0,
    },
    {
      id: "ray_finn", house: "town", name: "Sgt. Ray Finn", epithet: "Late police father",
      aliases: ["Ray Finn"],
      era: "Backstory & L26", eraOrder: 2, locator: "Letter 26, p. 205",
      note: "Late police sergeant, Biddy’s husband, and Kate’s father who died two years short of retirement; his range routine and photo anchor the Walnut Street bungalow.",
      sources: [CITE.L26],
      at: [1182, 594], generation: 0,
    },
    {
      id: "biddy_finn", house: "town", name: "Biddy Finn", epithet: "Eyewitness widow",
      aliases: ["Bridget Finn"],
      era: "L26", eraOrder: 2, locator: "Letter 26, p. 202",
      note: "Kate’s sharp-eyed widowed mother at Eight Eleven Walnut who serves Bax oxtail soup and supplies the clue of Mr. Black buying black powder with a stylish brunette.",
      sources: [CITE.L26, CITE.NAMES],
      at: [1322, 594], generation: 0,
    },
    {
      id: "jim_hardaway", house: "town", name: "Jim Hardaway", epithet: "Agency head · executor",
      major: true, aliases: ["Mr. Hardaway"],
      era: "L12–41", eraOrder: 1, eraSpan: [1, 3], locator: "Letter 14, p. 102; Letter 22, p. 164; Letter 34, p. 241",
      note: "Head of Country Hill Real Estate who assembled the Skotos Strip over a decade ago, executes Skotos’s will, and stood among the three mourners at his closed-casket funeral.",
      sources: [CITE.L05, CITE.L12, CITE.L14, CITE.L22, CITE.L23, CITE.L28, CITE.L34, CITE.NAMES],
      at: [838, 736], generation: 1,
    },
    {
      id: "urban_trelawny", house: "town", name: "Urban Trelawny", epithet: "Skotos estate lawyer",
      era: "L14–23", eraOrder: 2, locator: "Letter 22, p. 164; Letter 23, p. 174",
      note: "Estate attorney at Two Seventy-one Wilson who administers Alexander Skotos’s three-proof will, bluffs intruding George with a flintless pistol, and hands Bax the dueling case.",
      sources: [CITE.L14, CITE.L22, CITE.L23, CITE.NAMES],
      at: [1038, 736], generation: 1,
    },
    {
      id: "kate_finn", house: "town", name: "Officer Kate Finn", epithet: "Policewoman · ally",
      major: true, aliases: ["Katie", "Officer Finn"],
      era: "L11–44", eraOrder: 1, eraSpan: [1, 4], locator: "Letter 11, p. 84; Letter 22, p. 170; Letter 38, p. 266",
      note: "Twenty-four-year-old officer struck by George at the will reading; hired off-duty per Manjushri’s oracle, she triggers George’s re-arrest, tours the expanding rooms, and asks court mercy.",
      sources: [CITE.L11, CITE.L22, CITE.L26, CITE.L38, CITE.L44, CITE.NAMES],
      at: [1252, 736], generation: 1,
    },
    {
      id: "jake_jacobs", house: "town", name: "Jake Jacobs", epithet: "Veteran realtor",
      era: "L28", eraOrder: 2, locator: "Letter 28, p. 212",
      note: "Retiring thirty-year Country Hill agent who reveals Zwart Black’s name, Skotos’s V-topped stick, and the closed-casket three-person funeral over Chinese dinner.",
      sources: [CITE.L28, CITE.NAMES],
      at: [838, 876], generation: 2,
    },
    {
      id: "les_nilsen", house: "town", name: "Les Nilsen", epithet: "Locksmith",
      aliases: ["Les"],
      era: "L14–28", eraOrder: 1, eraSpan: [1, 2], locator: "Letter 14, p. 108; Letter 17, p. 118; Letter 28, p. 216",
      note: "Locksmith who torches open the three-bay garage, fabricates keys for the six-wheeled limousine, refers restorer Joe, and picks the scratching rear trunk lock.",
      sources: [CITE.L14, CITE.L17, CITE.L28, CITE.NAMES],
      at: [976, 876], generation: 2,
    },
    {
      id: "joe_mechanic", house: "town", name: "Joe", epithet: "AAAA Autos restorer",
      aliases: ["Mr. Joseph"],
      era: "L17–20", eraOrder: 2, locator: "Letter 17, p. 118; Letter 20, p. 148",
      note: "Proprietor of AAAA Autos of the World referred by Les Nilsen who restores the antique six-wheeled limousine, delivers it with plate AQ1313, and teaches Bax stick shift.",
      sources: [CITE.L17, CITE.L18, CITE.L20],
      at: [1106, 876], generation: 2,
    },
    {
      id: "dominick_perrotta", house: "town", name: "Dominick Perrotta", epithet: "Kate’s police partner",
      aliases: ["Officer Perrotta"],
      era: "L22–44", eraOrder: 2, eraSpan: [2, 4], locator: "Letter 22, p. 170; Letter 23, p. 174",
      note: "Rough-spoken officer partnered with Kate Finn who subdues George at Trelawny’s office, spots the missing flint immediately, and later faces George’s brutality accusation.",
      sources: [CITE.L22, CITE.L23, CITE.L28, CITE.L44, CITE.NAMES],
      at: [1252, 876], generation: 2,
    },
  ];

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
  const nodeById = new Map(rawNodes.map((n) => [n.id, n]));

  // Verify every card stays inside its host band with clean margins and zero card-card overlaps
  const bandById = new Map(bandSpecs.map((b) => [b.id, b]));
  for (const n of rawNodes) {
    const r = cardRect(n);
    const b = bandById.get(n.house);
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
      if (ox > -6 && oy > -6) {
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
      at: [428, 240],
      busY: 296,
      children: ["george_dunn", "bax_dunn", "emlyn_black", "ieuan_black"],
      note: curly("Elopement marriage of Martha Murrey and sorcerer Zwart Black in faerie, uniting both twin pairs—Bax and George left at an orphanage, Emlyn and Ieuan raised in faerie (Letters 34 & 41)."),
    },
    {
      id: "george_millie",
      kind: "marriage",
      partners: ["millie_dunn", "george_dunn"],
      at: [162, 352],
      note: curly("Childless marriage of George J. Dunn and Millicent Kay Dunn, tested by George’s shredded letters and his disappearance years after Letter 44 (Letters 16, 33 & Compiler’s Note)."),
    },
    {
      id: "ted_doris",
      kind: "marriage",
      partners: ["doris_griffin", "ted_griffin"],
      at: [920, 594],
      note: curly("Marriage of Doris Rose Griffin and Ted Griffin, ended by Ted’s death two years before Bax arrives; Ted’s wedding ring and apparition still watch over Doris and Bax (Letters 5, 18 & 42)."),
    },
    {
      id: "ray_biddy",
      kind: "marriage",
      partners: ["ray_finn", "biddy_finn"],
      at: [1252, 594],
      busY: 664,
      children: ["kate_finn"],
      note: curly("Marriage of late police sergeant Ray Finn and Biddy Finn at Eight Eleven Walnut, parents of Officer Kate Finn (Letter 26)."),
    },
  ];

  // Geometry verification helpers (matching atlas/render/genealogy.js exactly)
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
  function polyPiercesCount(pts, ignoreSet, pad = 4) {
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
  function segsCross(a, b, c, d) {
    const rx = b[0] - a[0], ry = b[1] - a[1], sx = d[0] - c[0], sy = d[1] - c[1];
    const den = rx * sy - ry * sx;
    if (Math.abs(den) < 1e-6) return false;
    const t = ((c[0] - a[0]) * sy - (c[1] - a[1]) * sx) / den;
    const u = ((c[0] - a[0]) * ry - (c[1] - a[1]) * rx) / den;
    return t > 0.002 && t < 0.998 && u > 0.002 && u < 0.998;
  }

  // Register ALL union partner + child-drop segments as zoom-1 geometry
  const placedZ1Polys = [];
  for (const u of unions) {
    const p0 = cardRect(nodeById.get(u.partners[0]));
    const p1 = cardRect(nodeById.get(u.partners[1]));
    placedZ1Polys.push([[p0.cx, p0.cy], [p1.cx, p1.cy]]);
    if (u.children && u.children.length) {
      const [ux, uy] = u.at;
      const busY = u.busY;
      const cxs = u.children.map((cid) => cardRect(nodeById.get(cid)).cx);
      placedZ1Polys.push([[ux, uy], [ux, busY]]);
      if (cxs.length > 1) placedZ1Polys.push([[Math.min(...cxs), busY], [Math.max(...cxs), busY]]);
      for (const cid of u.children) {
        const cr = cardRect(nodeById.get(cid));
        placedZ1Polys.push([[cr.cx, busY], [cr.cx, cr.y]]);
      }
    }
  }
  function countZ1Crossings(pts) {
    let c = 0;
    for (const other of placedZ1Polys) {
      for (let i = 1; i < pts.length; i++) {
        for (let j = 1; j < other.length; j++) {
          if (segsCross(pts[i - 1], pts[i], other[j - 1], other[j])) c++;
        }
      }
    }
    return c;
  }

  // Automatic fallback router for zoom-1.5 overlays (never routes outside band frame)
  const bandGutterYs = {
    bloodline: [190, 290, 404, 486],
    faerie: [220, 366, 484],
    archive: [664, 806, 924],
    town: [664, 806, 924],
  };
  function autoOverlayVia(fromId, toId, laneIdx) {
    const ignore = new Set([fromId, toId]);
    const direct = fullPathPts(fromId, toId, null);
    if (polyPiercesCount(direct, ignore, 5) === 0) return undefined;
    const r0 = cardRect(nodeById.get(fromId));
    const r1 = cardRect(nodeById.get(toId));
    const bA = nodeById.get(fromId).house;
    const bB = nodeById.get(toId).house;
    const j = ((laneIdx % 5) - 2) * 3;
    const gA = bandGutterYs[bA].map((y) => round(y + j));
    const gB = bandGutterYs[bB].map((y) => round(y + j));
    const midYs = [504, 512, 520];
    const vertXs = [36, 174, 344, 468, 536, 738, 742, 746, 932, 1134, 1364];
    let bestVia = null, bestScore = Infinity;
    const tryCand = (via) => {
      const pts = fullPathPts(fromId, toId, via);
      const hits = polyPiercesCount(pts, ignore, 5);
      let len = 0;
      for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      const sc = hits * 100000 + len;
      if (sc < bestScore) { bestScore = sc; bestVia = via; }
    };
    for (const gy of [...gA, ...midYs]) tryCand([[round(r0.cx), gy], [round(r1.cx), gy]]);
    for (const gyA of [...gA, ...midYs]) {
      for (const gyB of [...gB, ...midYs]) {
        for (const gx of vertXs) {
          tryCand([[round(r0.cx), gyA], [gx, gyA], [gx, gyB], [round(r1.cx), gyB]]);
        }
      }
    }
    if (bestScore >= 100000) throw new Error(`Could not route card-free overlay for ${fromId}->${toId}`);
    return bestVia;
  }

  // Curated planar edges: 37 visible at zoom 1 (0 crossings!) + 9 overlays at zoom 1.5 (19.6% hidden <= 25% target).
  // ZERO mentorship edges; strictly validated schema kinds only.
  const EDGE_SPECS = [
    // ── Band 1: Bloodlines, Twins, Adoptive Mother & Elder Sorcerers (z1) ──
    {
      from: "murray_parents", to: "thelma_naber", kind: "parent", certainty: "canonical", z1: true,
      label: "Twin daughter",
      note: "Thelma stayed in Medicine Man, marrying Mr. Naber and aging nearly ninety years while her twin vanished.",
    },
    {
      from: "murray_parents", to: "martha_murrey", kind: "parent", certainty: "canonical", z1: true,
      label: "Twin daughter",
      note: "Martha altered Murray to Murrey after eloping with Zwart Black into ageless faerie.",
    },
    {
      from: "thelma_naber", to: "martha_murrey", kind: "kin", certainty: "canonical", z1: true,
      label: "Identical twins",
      note: "Identical sisters separated by roughly forty years of faerie time dilation, uncovered by Bax in Letter 34.",
    },
    {
      from: "george_dunn", to: "bax_dunn", kind: "kin", certainty: "canonical", z1: true,
      label: "Identical twins",
      note: "Identical twin sons of Martha and Zwart left at an orphanage together; George proves the third test of Skotos’s will.",
    },
    {
      from: "emlyn_black", to: "ieuan_black", kind: "kin", certainty: "canonical", z1: true,
      label: "Faerie twins",
      note: "Faerie-raised younger twin brothers of Bax and George who unite in Letter 41 to recover Lupine’s pledged soul.",
    },
    {
      from: "mama", to: "george_dunn", kind: "adoptive", certainty: "canonical", z1: true,
      via: [[214, 456]],
      label: "Adoptive mother",
      note: "Adopted George alongside Bax from the orphanage, raising both boys as Dunns without disclosing their faerie birth.",
    },
    {
      from: "mama", to: "bax_dunn", kind: "adoptive", certainty: "canonical", z1: true,
      via: [[354, 456]],
      label: "Adoptive mother",
      note: "Raised Bax from the orphanage and provided his sustaining post-prison allowance; Bax honors only her as Mother.",
    },
    {
      from: "bax_dunn", to: "george_dunn", kind: "substitution", certainty: "disputed", layer: "overlay", z1: true,
      via: [[340, 388], [272, 388]],
      label: "Letter 44 swap?",
      note: "Contested reading of Letter 44: literary voice, Winkle, the Fox Sword, and resignation suggest Bax may impersonate George, though the text never states a swap.",
    },
    {
      from: "goldwurm", to: "ambrosius", kind: "bond", certainty: "canonical", z1: true,
      label: "Strangled master",
      note: "Goldwurm strangled his sorcerer master Ambrosius, cast his body into the river, and seized his spire.",
    },
    {
      from: "ambrosius", to: "zwart_black", kind: "bond", certainty: "canonical", z1: true,
      label: "Friendly rivals",
      note: "Ambrosius was a friendly rival of Zwart Black and Martha before Goldwurm murdered him and lost his magic ring.",
    },

    // ── Band 1 → Band 2: Sorcerers, Familiars, Homunculus & Faerie (z1) ────
    {
      from: "zwart_black", to: "toby", kind: "oath", certainty: "canonical", z1: true,
      via: [[738, 224], [738, 148]],
      label: "Familiar",
      note: "Terrier familiar serving Zwart Black under his Old Nick disguise, guarding the house and tracking Lupine.",
    },
    {
      from: "zwart_black", to: "nicholas_butler", kind: "creation", certainty: "canonical", layer: "overlay", z1: true,
      via: [[746, 240], [1192, 240]],
      label: "Grown in trough (L36)",
      note: "Zwart grew vampire homunculus Nicholas in his trough decades earlier and discharged him; Nicholas remains wholly separate from Old Nick.",
    },
    {
      from: "ieuan_black", to: "quorn", kind: "patronage", certainty: "canonical", z1: true,
      via: [[740, 352], [740, 290]],
      label: "Chained captive",
      note: "Ieuan kept malevolent dwarf Quorn chained to an iron staple behind his upstairs door before Quorn broke loose.",
    },
    {
      from: "emlyn_black", to: "lupine", kind: "liaison", certainty: "canonical", z1: true,
      via: [[540, 398], [1072, 398]],
      label: "Soul quest",
      note: "Emlyn mistakenly summoned Lupine with the triannulus and pledges in Letter 41 to win back her forfeited soul.",
    },
    {
      from: "lupine", to: "star_paxton", kind: "bond", certainty: "canonical", z1: true,
      label: "First victim",
      note: "Lupine tore off Star Paxton’s leg beside Martha’s house and dropped it on Bax’s front porch seven miles away.",
    },
    {
      from: "bax_dunn", to: "rivermen", kind: "oath", certainty: "canonical", z1: true,
      via: [[442, 438]],
      label: "Summoned (L41)",
      note: "Coached by Martha, Bax calls three eight-foot Rivermen with the blazing Fox Sword to crush Lupine’s wolf pack.",
    },
    {
      from: "bax_dunn", to: "winkle_winker", kind: "oath", certainty: "canonical", z1: true,
      via: [[428, 482], [984, 482]],
      label: "Familiar",
      note: "Freed from the attic cage, shapeshifting kitsune Winkle becomes Bax’s lover, familiar, and bearer of the Fox Sword.",
    },
    {
      from: "winkle_winker", to: "manjushri", kind: "patronage", certainty: "canonical", z1: true,
      label: "Oracle guide",
      note: "Winker leads Bax through the hinged dragon screen into moonless Japan to hear Manjushri’s counsel.",
    },
    {
      from: "musashi", to: "manjushri", kind: "bond", certainty: "canonical", z1: true,
      label: "Shrine guardian",
      note: "Miyamoto Musashi guards the moonless approach to Manjushri’s shrine and yields passage when Bax arrives.",
    },

    // ── Band 1 → Band 3 & Band 4: Bax’s Mortal Circle (z1, spaced 10u apart) ─
    {
      from: "bax_dunn", to: "sheldon_hawes", kind: "oath", certainty: "canonical", z1: true,
      label: "Cellmates",
      note: "Former Building 19 cellmates who trade candid advice on cash, parole, lawyers, the Greek, and flintlock duels.",
    },
    {
      from: "bax_dunn", to: "kiki", kind: "bond", certainty: "canonical", z1: true,
      via: [[402, 522], [534, 522], [534, 736]],
      label: "Road warning",
      note: "Uncanny roadside woman who rides briefly with Bax and Doris toward Lakeshore and warns of an unseen companion.",
    },
    {
      from: "bax_dunn", to: "mutazz", kind: "bond", certainty: "canonical", z1: true,
      via: [[412, 512], [638, 512]],
      label: "Riverman motel",
      note: "Bax lodges at Mutazz’s Riverman Inn upon reaching town, steals blankets on leaving, and suspects check forgery.",
    },
    {
      from: "bax_dunn", to: "doris_griffin", kind: "liaison", certainty: "canonical", z1: true,
      via: [[420, 502], [742, 502], [742, 594]],
      label: "Lovers",
      note: "Realtor who becomes Bax’s lover, guides him through Medicine Man, breaks off in Letter 40, and returns after Ted’s vision.",
    },

    // ── Band 3: Archive, Prison & Press (z1) ───────────────────────────────
    {
      from: "compiler", to: "millie_dunn", kind: "bond", certainty: "canonical", z1: true,
      label: "Letter donor",
      note: "Millie loans the Compiler the main sheaf of taped letters from Bax alongside George’s papers.",
    },
    {
      from: "compiler", to: "tina_kojac", kind: "bond", certainty: "canonical", z1: true,
      label: "Letter donor",
      note: "Tina Hawes Kojac answers the Compiler’s advertisement and sells him Bax’s letters to her late father.",
    },
    {
      from: "compiler", to: "orizia_pogach", kind: "bond", certainty: "canonical", z1: true,
      label: "Letter donor",
      note: "Orizia Pogach supplies the Compiler with Bax’s correspondence to her, though incoming letters to Bax remain unaccounted.",
    },
    {
      from: "sheldon_hawes", to: "tina_kojac", kind: "parent", certainty: "canonical", z1: true,
      label: "Father",
      note: "Sheldon Hawes’s daughter who preserves his prison correspondence from Bax and later sells it to the Compiler.",
    },
    {
      from: "sheldon_hawes", to: "ben_ramsey", kind: "bond", certainty: "canonical", z1: true,
      label: "Lawyer tip",
      note: "Shell recommends publicity-hungry defense counsel Ben Ramsey to Bax in Letter 13.",
    },
    {
      from: "orizia_pogach", to: "cathy_ruth", kind: "bond", certainty: "canonical", z1: true,
      label: "Cellar captives",
      note: "Both women are assaulted by escaped dwarf Quorn in the candlelit cellar before Bax expels him in Letter 31.",
    },
    {
      from: "cathy_ruth", to: "dick_quist", kind: "bond", certainty: "canonical", z1: true,
      label: "Silver appraisal",
      note: "Cathy brings Skotos’s bullets to her future father-in-law Dick Quist, who verifies coin silver and bolts at Skotos’s name.",
    },
    {
      from: "kiki", to: "mary_king", kind: "bond", certainty: "canonical", z1: true,
      label: "Lakeshore night",
      note: "Both uncanny roadside women board Bax’s limousine on the same warped Brompton Lake journey in Letters 23 and 25.",
    },

    // ── Band 4: Medicine Man, Estate, Trades & Law (z1) ────────────────────
    {
      from: "jim_hardaway", to: "doris_griffin", kind: "patronage", certainty: "canonical", z1: true,
      label: "Country Hill",
      note: "Country Hill Real Estate head who employs Doris until she resigns in Letter 40.",
    },
    {
      from: "jim_hardaway", to: "jake_jacobs", kind: "patronage", certainty: "canonical", z1: true,
      label: "Country Hill",
      note: "Longtime agency colleague whose thirty-year memory links Zwart Black directly to Alexander Skotos.",
    },
    {
      from: "jim_hardaway", to: "urban_trelawny", kind: "bond", certainty: "canonical", z1: true,
      label: "Skotos estate",
      note: "Estate executor Hardaway and attorney Trelawny jointly administer Alexander Skotos’s will at Two Seventy-one Wilson.",
    },
    {
      from: "urban_trelawny", to: "kate_finn", kind: "bond", certainty: "canonical", z1: true,
      label: "Will arrest (L22)",
      note: "Officer Finn answers the call at Trelawny’s Wilson Street office and arrests George after he strikes her.",
    },
    {
      from: "kate_finn", to: "dominick_perrotta", kind: "bond", certainty: "canonical", z1: true,
      label: "Police partners",
      note: "Patrol partners who arrest George after he strikes Kate at Trelawny’s office in Letter 22.",
    },
    {
      from: "les_nilsen", to: "joe_mechanic", kind: "bond", certainty: "canonical", z1: true,
      label: "Car referral",
      note: "Locksmith Les Nilsen refers antique-auto restorer Joe after torching open the garage and cutting limousine keys.",
    },

    // ── Zoom-1.5 Overlays: Cross-Band Ties, False Cover & Ring Custody (9) ─
    {
      from: "zwart_black", to: "nicholas_butler", kind: "kin", certainty: "false-belief", layer: "overlay", z1: false,
      via: [[746, 208], [1152, 208]],
      label: "Claimed trough sibling (L36 cover)",
      note: "Old Nick’s Letter 36 cover story claiming Zwart grew both him and Nicholas in the trough, exposed when Nick unmasks as Zwart in Letter 41.",
    },
    {
      from: "bax_dunn", to: "mary_king", kind: "bond", certainty: "canonical", layer: "overlay", z1: false,
      via: [[398, 526], [522, 526], [522, 876]],
      label: "Vanishing rider",
      note: "Pale hitchhiker Bax lifts near a ruined church on the Lakeshore return, reported solely to Madame Orizia in Letter 25.",
    },
    {
      from: "urban_trelawny", to: "zwart_black", kind: "patronage", certainty: "canonical", layer: "overlay", z1: false,
      label: "Skotos estate counsel",
      note: "Attorney for Zwart’s Alexander Skotos persona who holds the three-proof will and cased flintlock dueling pistols.",
    },
    {
      from: "ambrosius", to: "bax_dunn", kind: "bond", certainty: "canonical", layer: "overlay", z1: false,
      via: [[466, 200], [392, 200]],
      label: "Catfish ring custody",
      note: "Bax pulls Ambrosius’s colour-shifting opal ring from a river catfish belly in Letter 4 and wears it through Letter 38.",
    },
    {
      from: "millie_dunn", to: "orizia_pogach", kind: "patronage", certainty: "canonical", layer: "overlay", z1: false,
      label: "Psychic client",
      note: "Millie consults Madame Orizia over George’s fury, sparking Orizia’s astral forest visit and journey to Medicine Man.",
    },
    {
      from: "ted_griffin", to: "bax_dunn", kind: "bond", certainty: "inferred", layer: "overlay", z1: false,
      label: "Protective ring & spirit",
      note: "Wearing Ted’s wedding band summons a vanishing ringed rescuer against Ieuan in Letter 7 and precedes Ted’s apparition in Letter 18.",
    },
    {
      from: "bax_dunn", to: "kate_finn", kind: "patronage", certainty: "canonical", layer: "overlay", z1: false,
      label: "Off-duty hire (L38)",
      note: "Following Manjushri’s oracle, Bax hires Officer Finn off-duty; she checks George’s bail jump and tours the house.",
    },
    {
      from: "bax_dunn", to: "les_nilsen", kind: "patronage", certainty: "canonical", layer: "overlay", z1: false,
      label: "Garage & trunk locks",
      note: "Bax hires locksmith Les Nilsen to torch the three-bay garage in Letter 14 and pick the scratching trunk in Letter 28.",
    },
    {
      from: "george_dunn", to: "nicholas_butler", kind: "bond", certainty: "canonical", layer: "overlay", z1: false,
      label: "Freed from trunk (L31)",
      note: "George unstraps the limousine trunk in Letter 31, releasing vampire Nicholas before helping trap him again in Letter 42.",
    },
  ];

  let overlayIdx = 0;
  const edges = EDGE_SPECS.map((e) => {
    const isZ1 = Boolean(e.z1);
    const ignore = new Set([e.from, e.to]);
    const via = e.via || (!isZ1 ? autoOverlayVia(e.from, e.to, overlayIdx++) : undefined);
    const pts = fullPathPts(e.from, e.to, via);
    const pierces = polyPiercesCount(pts, ignore, 3);
    if (pierces > 0) {
      throw new Error(`Card piercing (${pierces}) on edge ${e.from}->${e.to} (z1=${isZ1})`);
    }
    if (isZ1) {
      const xings = countZ1Crossings(pts);
      if (xings > 0) {
        throw new Error(`Zoom-1 crossing (${xings}) on edge ${e.from}->${e.to}`);
      }
      placedZ1Polys.push(pts);
    }
    return {
      from: e.from,
      to: e.to,
      kind: e.kind,
      certainty: e.certainty,
      ...(e.layer ? { layer: e.layer } : {}),
      ...(!isZ1 ? { minZoom: 1.5 } : {}),
      ...(via ? { via } : {}),
      label: curly(e.label),
      note: curly(e.note),
    };
  });
  edges.sort((a, b) => (a.minZoom ?? 1) - (b.minZoom ?? 1));

  const dynEras = [
    {
      id: "e1", order: 1, label: "Arrival & growing house", dates: "L1–15",
      note: curly("Bax moves from the Riverman Inn to Riverpath Road, frees Winkle, meets Martha, Doris, Emlyn, Ieuan, Hardaway, and Cathy, and opens the garage."),
    },
    {
      id: "e2", order: 2, label: "Millie, Nick & cellar", dates: "L16–33",
      note: curly("Millie tapes shredded mail, Old Nick moves in, Orizia enters the forest portal, George is jailed, Quorn is expelled, and Nicholas escapes the trunk."),
    },
    {
      id: "e3", order: 3, label: "Bloodline, shrine & battle", dates: "L34–41",
      note: curly("GEAS links Martha and Zwart, George sends a duel challenge, Manjushri speaks in moonless Japan, Rivermen crush the wolves, and Old Nick unmasks."),
    },
    {
      id: "e4", order: 4, label: "Aftermath & Letter 44", dates: "L42–46",
      note: curly("Nicholas returns to the trunk, Orizia claims false credit, Letter 44 raises the contested twin swap, and the Compiler publishes the undated letters."),
    },
  ];

  const dynPresets = [
    {
      id: "blood", label: "Bloodlines & adoptive family", mode: "atlas", edgeLens: "blood",
      note: curly("Isolates the Murray twin sisters, Martha and Zwart’s four sons, Mama’s adoption, and the Finn and Griffin marriages."),
    },
    {
      id: "masks", label: "Zwart’s masks & homunculus", mode: "atlas", edgeLens: "ontological", showForms: true,
      note: curly("Displays Zwart Black’s three masks alongside Winkle and Winker’s shapeshifting forms while keeping trough-grown Nicholas separate."),
    },
    {
      id: "faerie", label: "Familiars & faerie powers", mode: "panel", panelId: "faerie", showForms: true,
      note: curly("Focuses on Toby, vampire Nicholas, Quorn, Lupine, Star Paxton, Winkle and Winker, Manjushri, Miyamoto Musashi, and the Rivermen."),
    },
    {
      id: "archive", label: "Archive, prison & road", mode: "panel", panelId: "archive",
      note: curly("Traces the Anonymous Compiler’s three letter donors alongside Shell’s prison circle, Cathy Ruth, Dick Quist, Kiki, and Mary King."),
    },
    {
      id: "town", label: "Medicine Man, estate & law", mode: "panel", panelId: "town",
      note: curly("Maps Doris and Ted Griffin, Country Hill Real Estate, Urban Trelawny, the Finn police family, Dominick Perrotta, Les Nilsen, and Joe."),
    },
  ];

  const vignettes = [
    {
      name: "Triple masks and separate homunculus",
      note: curly("Zwart Black, Alexander Skotos, and Old Nick are one sorcerer shown as three forms; vampire butler Nicholas stays a separate creation, and Winkle and Winker share one kitsune card."),
      locator: "Letters 34, 36 & 41; Significant Names",
      refs: st.refs([CITE.L34, CITE.L36, CITE.L41, CITE.NAMES]),
      marks: [
        { path: "M 86 43 C 86 38 90 35 94 35 C 98 35 102 38 102 43 C 102 48 98 51 94 51 C 90 51 86 48 86 43 Z M 96 43 C 96 38 100 35 104 35 C 108 35 112 38 112 43 C 112 48 108 51 104 51 C 100 51 96 48 96 43 Z M 91 35 C 91 30 95 27 99 27 C 103 27 107 30 107 35 C 107 40 103 43 99 43 C 95 43 91 40 91 35 Z", stroke: "#8f2d38", weight: 1.2 },
        { text: "Triple-masked Zwart · separate homunculus", at: [256, 45], size: 11, italic: true, fill: "#6e4e3a" },
      ],
    },
    {
      name: "Contested Letter 44 boundary",
      note: curly("Letter 44’s literary voice, Winkle, and the vanished Fox Sword suggest Bax may pose as George, yet the text leaves the swap unstated and open."),
      locator: "Letter 44 & Compiler’s Note",
      refs: st.refs([CITE.L44, CITE.COMPILER]),
      marks: [
        { path: "M 1304 31 L 1324 31 L 1314 51 Z", stroke: "#2b6e52", weight: 1.2 },
        { text: "42 cast · Letter 44 swap contested", at: [1178, 45], size: 11, italic: true, fill: "#6e4e3a" },
      ],
    },
  ];

  const geography = {
    chart: "genealogy",
    brief: BRIEF,
    subtitle: curly("Gene Wolfe · The Sorcerer’s House (Letters 1–44)"),
    cartouche: [700, 40],
    note: curly("Forty-two named figures from Gene Wolfe’s The Sorcerer’s House arranged across four bands and four reading eras. Zwart Black holds his three masks—Zwart Black, Alexander Skotos, and Old Nick—on one card while trough-grown vampire Nicholas stands apart. Winkle and Winker Inari unite as one shapeshifting kitsune, and Letter 44’s possible twin swap stays openly contested."),
    sources: st.list,
    houses,
    bands: bandSpecs,
    nodes: rawNodes,
    unions,
    edges,
    keyLabels: { substitution: "Twin swap?" },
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
    limits: curly("Covers all forty-two named figures across Letters 1–44, the Compiler’s Note, and Significant Names in Gene Wolfe’s The Sorcerer’s House (Tor Books, 2010). Zwart Black’s three masks stay unified while vampire Nicholas remains distinct, Winkle and Winker share one kitsune card, and Letter 44’s swap remains openly contested."),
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
