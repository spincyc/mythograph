// Sheet 2: pirate-freedom-genealogy (Cast, Kinship, Masks & Command)
// Built 100% from the 36-unit cold-room full-text cross-index (ZERO reads from legacy data or dossiers).
// Defines all 46 named human characters across 5 full-width horizontal bands, 2 childless unions,
// 6 stepped solid anchor figures, all 62 authentic narrative edges visible at zoom 1 (0 hidden edges,
// 0 artificial filler links, 0 card piercings, 0 crossings at 1x zoom, 0 perimeter detours),
// engraved folio masthead vignettes, 2 open-pocket annotations, and 4 companion guide tours.
"use strict";

const path = require("path");
const { round } = require("../../kit/shapes");
const { weigh } = require("../../kit/write");
const { ROOT, DATA, BRIEF, TITLE, AUTHOR, CATEGORY, CITE, writeJSON, writeStage, curly, sourceTable } = require("./common");

function buildGenealogy() {
  const dir = path.join(DATA, "pirate-freedom-genealogy");
  const genealogy = require(path.join(ROOT, "atlas/render/genealogy.js"));
  const { cardRect } = genealogy;

  const st = sourceTable();

  // Four house colors carried on card accent stripes and solid focal anchors.
  const houses = [
    { id: "parish", name: "Boyhood, abbey and parishes", color: "#9c3543" },
    { id: "coruna", name: "Coruña, masks and captives", color: "#2b7a57" },
    { id: "crew", name: "Magdelena and Sabina crew", color: "#286d8a" },
    { id: "fleet", name: "Buccaneers, fleet and rivals", color: "#b57d18" },
  ];

  // Five full-width horizontal bands inside y = 66..900 (masthead y = 14..60; bottom legend y = 924..944).
  // Warm alternating parchment/ivory fills (no heavy tinted quadrant boxes) keep the 6 solid anchors dominant.
  const bandSpecs = [
    {
      id: "parish",
      label: "Hispaniola exiles, abbey and modern parishes",
      left: 20,
      right: 1380,
      top: 66,
      bottom: 192,
      kind: "generation",
    },
    {
      id: "rivals",
      label: "Rival captains, Havana father and the time-seam",
      left: 20,
      right: 1380,
      top: 198,
      bottom: 342,
      kind: "generation",
    },
    {
      id: "spine",
      label: "Captains, Chris, Coruña marriages and stowaway terror",
      left: 20,
      right: 1380,
      top: 348,
      bottom: 522,
      kind: "generation",
    },
    {
      id: "crew",
      label: "Magdelena, Rosa crew and Castillo Blanco captives",
      left: 20,
      right: 1380,
      top: 528,
      bottom: 710,
      kind: "realm",
    },
    {
      id: "outer",
      label: "Azuka’s circle and Sabina’s officer watch",
      left: 20,
      right: 1380,
      top: 716,
      bottom: 900,
      kind: "realm",
    },
  ];

  // All 46 named human characters from all 36 units (Preface through Ch. 34 + Glossary).
  // 6 anchor figures carry solid: true and stepped size (13–15) with calibrated card widths.
  const NODE_SPECS = [
    // ── Band 1 (y = 144): Hispaniola Exiles, Abbey & Modern Parishes (10) ──
    {
      id: "valentin", house: "fleet", name: "Valentin", epithet: "Hispaniola exile · cave",
      major: true, era: "Ch. 8 & Ch. 21", eraOrder: 4, locator: "Ch. 8, pp. 81–91; Ch. 21, pp. 204–205",
      note: "Former Languedoc servant of Lesage who shelters marooned Chris; found desiccated in Ch. 21, shot once beside Chris’s empty gifted musket.",
      sources: [CITE.CH08, CITE.CH21, CITE.URTH_5248],
      at: [78, 144], generation: 0,
    },
    {
      id: "melind", house: "fleet", name: "Melind", epithet: "Buccaneer mentor",
      major: true, era: "Ch. 8–10", eraOrder: 4, locator: "Ch. 8, p. 89; Ch. 9–10, pp. 95–104",
      note: "Veteran French buccaneer who counts twenty paces for Chris’s duel with Gagne, leads the San Domingo raid, and dies after boarding Magdelena.",
      sources: [CITE.CH08, CITE.CH09, CITE.CH10],
      at: [192, 144], generation: 0,
    },
    {
      id: "gagne", house: "fleet", name: "Gagne", epithet: "Duel victim on Hispaniola",
      era: "Ch. 8", eraOrder: 4, locator: "Ch. 8, pp. 89–93",
      note: "Buccaneer bully who forces a twenty-pace musket duel under Melind’s count and falls dead in Chris’s first acknowledged killing.",
      sources: [CITE.CH08, CITE.URTH_5248],
      at: [314, 144], generation: 0,
    },
    {
      id: "luis", house: "parish", name: "Fr. Luis", epithet: "Geometry & trig teacher",
      era: "Boyhood & abbey", eraOrder: 1, locator: "Ch. 1, p. 19; Ch. 7, p. 76",
      note: "Monastery math teacher whose unassigned problems Chris masters; remembered in Ch. 7 when Chris sketches the triangular J-I-B sail.",
      sources: [CITE.CH01, CITE.CH07],
      at: [480, 144], generation: 0,
    },
    {
      id: "patrizio", house: "parish", name: "Fr. Patrizio", epithet: "Argentine astronomer",
      era: "Boyhood & abbey", eraOrder: 1, locator: "Ch. 1, pp. 19–20",
      note: "Homesick Argentine monk who shows Chris the Southern Cross by telescope before disappearing when wristwatches vanish from the abbey.",
      sources: [CITE.CH01],
      at: [604, 144], generation: 0,
    },
    {
      id: "penitent", house: "parish", name: "Saturday Penitent", epithet: "Manuscript addressee",
      era: "Modern parishes", eraOrder: 9, locator: "Preface, pp. 13–15",
      note: "Rectory visitor who hears Chris admit to murder over ice water and prompts the written confession to be mailed when it can do no harm.",
      sources: [CITE.PREFACE],
      at: [724, 144], generation: 0,
    },
    {
      id: "wahl", house: "parish", name: "Fr. Wahl", epithet: "Holy Family emeritus",
      major: true, era: "Modern parishes", eraOrder: 8, locator: "Ch. 20, p. 191; Ch. 21, p. 205; Ch. 32, p. 298",
      note: "Retiring rural pastor of Holy Family (called Our Lady of Bethlehem in Ch. 20) who shares rectory pastries and Scotch with Chris after Callao grief.",
      sources: [CITE.CH20, CITE.CH21, CITE.CH22, CITE.CH32],
      at: [844, 144], generation: 0,
    },
    {
      id: "scully", house: "parish", name: "Bishop Scully", epithet: "Diocesan ordinary",
      major: true, era: "Modern parishes", eraOrder: 8, locator: "Ch. 14, pp. 139–140; Ch. 22, pp. 209–210",
      note: "Bishop who interviews Chris man-to-man about his parish assignment and later leads the diocesan clergy-abuse reporting assembly.",
      sources: [CITE.CH14, CITE.CH22],
      at: [962, 144], generation: 0,
    },
    {
      id: "houdek", house: "parish", name: "Fr. Houdek", epithet: "Saint Teresa’s pastor",
      era: "Modern parishes", eraOrder: 8, locator: "Ch. 15, p. 145; Ch. 21, p. 204; Ch. 22, p. 210",
      note: "Well-liked pastor of Saint Teresa’s who bets Chris on Pittsburgh baseball while Sunday Mass attendance shrinks.",
      sources: [CITE.CH15, CITE.CH21, CITE.CH22],
      at: [1096, 144], generation: 0,
    },
    {
      id: "phil", house: "parish", name: "Fr. Phil", epithet: "Saint Teresa’s curate",
      era: "Modern parishes", eraOrder: 8, locator: "Ch. 10, p. 108; Ch. 12, p. 119; Ch. 17, p. 163",
      note: "Milder fellow priest at Saint Teresa’s who covers Chris’s Youth Center shift and urges cheering the church spire cross.",
      sources: [CITE.CH10, CITE.CH12, CITE.CH17],
      at: [1228, 144], generation: 0,
    },

    // ── Band 2 (y = 282): Rival Captains, Havana Father & Time-Seam (6) ──
    {
      id: "lesage", house: "fleet", name: "Capt. Lesage", epithet: "Bretagne · ‘rital’ enigma",
      major: true, solid: true, size: 14, w: 144,
      era: "New Ark to Río Hato", eraOrder: 3, locator: "Ch. 6–7, pp. 64–75; Ch. 13, p. 130; Ch. 21, p. 203; Ch. 33, p. 302",
      note: "Buys Azuka (teaching 20th-c. slang rital), puts a bounty on former servant Valentin, misses Portobello and the Pacific muster, yet arrives at Río Hato with four ships.",
      sources: [CITE.CH06, CITE.CH07, CITE.CH08, CITE.CH13, CITE.CH21, CITE.CH24, CITE.CH33, CITE.CH34],
      at: [106, 282], generation: 1,
    },
    {
      id: "dad", house: "parish", name: "Chris’s father", epithet: "Havana casino owner",
      major: true, era: "Boyhood & abbey", eraOrder: 1, locator: "Ch. 1, p. 18; Ch. 7, p. 71",
      note: "Sicilian-American casino operator carrying two laser-sighted pistols who engineers Chris tall, pays fifty thousand to board him, and vanishes.",
      sources: [CITE.CH01, CITE.CH05, CITE.CH07],
      at: [256, 282], generation: 1,
    },
    {
      id: "abbot", house: "parish", name: "The Abbot", epithet: "Cobbler’s son · abbey head",
      major: true, era: "Boyhood & abbey", eraOrder: 1, locator: "Ch. 1, pp. 19–21",
      note: "Aging cobbler’s son governing Our Lady of Bethlehem who calls Chris both Crisóforo and Christopher, asks him never to forget them, and frees him.",
      sources: [CITE.CH01, CITE.GLOSSARY],
      at: [388, 282], generation: 1,
    },
    {
      id: "yancy", house: "fleet", name: "Yancy", epithet: "Beach duel rival",
      era: "Ch. 10", eraOrder: 4, locator: "Ch. 10, pp. 105–109",
      note: "Loses Magdelena’s election (three votes) and dies in a beach cutlass duel after Chris distracts him with thrown coins.",
      sources: [CITE.CH10],
      at: [502, 282], generation: 1,
    },
    {
      id: "ignacio", house: "parish", name: "Brother Ignacio", epithet: "Abbey gardener · guard",
      major: true, solid: true, size: 14, w: 144,
      era: "Boyhood & Veracruz", eraOrder: 1, locator: "Ch. 1, pp. 18–21; Ch. 34, pp. 309–312",
      note: "Silent lay brother who weeps at the abbey gate, admits in Veracruz to paying for Chris’s stolen chicken, and bears Chris’s older face; kept distinct from Chris’s narrated crossing.",
      sources: [CITE.CH01, CITE.CH34],
      at: [936, 282], generation: 1,
    },
    {
      id: "senor", house: "coruna", name: "Señor (Gómez)", epithet: "Santa Charita pilot",
      major: true, era: "Merchant brig", eraOrder: 2, locator: "Ch. 2–5, pp. 27–56",
      note: "Veteran pilot who teaches Chris celestial reckoning, sends him to Sabina’s house with parrots, and is set adrift by Burt’s Macérer.",
      sources: [CITE.CH02, CITE.CH03, CITE.CH04, CITE.CH05],
      at: [1076, 282], generation: 1,
    },

    // ── Band 3 (y = 438): Central Spine · Captains, Chris, Coruña Marriages & Stowaway Terror (10) ──
    {
      id: "harker", house: "fleet", name: "Hal Harker", epithet: "Princess captain",
      major: true, era: "Portobello to Callao", eraOrder: 7, locator: "Ch. 24, p. 228; Ch. 27, p. 258; Ch. 29, p. 275; Ch. 31, p. 290",
      note: "Burt’s trusted captain of Princess who reports Dobkin’s vote in Ch. 24 (silent in Ch. 27), extracts Chris and Hoodahs off Pigeon Island, and sails to Callao.",
      sources: [CITE.CH24, CITE.CH27, CITE.CH28, CITE.CH29, CITE.CH31],
      at: [80, 438], generation: 2,
    },
    {
      id: "burt", house: "fleet", name: "Capt. Abraham Burt", epithet: "Weald · Surrey hoard",
      major: true, solid: true, size: 14, w: 156,
      era: "Veracruz to Río Hato", eraOrder: 2, locator: "Ch. 3, p. 39; Ch. 5, p. 58; Ch. 31, p. 287; Ch. 33, p. 304",
      note: "Ex-Royal Navy captain of Macérer then Weald who mentors and maroons Chris, leads Portobello, Maracaibo, and Callao, and dies smiling giving Chris his Pearl Coast maps.",
      sources: [CITE.CH03, CITE.CH05, CITE.CH10, CITE.CH24, CITE.CH31, CITE.CH33],
      at: [224, 438], generation: 2,
    },
    {
      id: "dobkin", house: "fleet", name: "Capt. Dobkin", epithet: "Santa Maria breakaway",
      major: true, era: "Portobello & Darien", eraOrder: 7, locator: "Ch. 24, p. 228; Ch. 26, p. 253; Ch. 27, p. 259",
      note: "Leads Cox, Isham, Ogg, and Jarden away from Burt toward Panama at Santa Maria; Burt later reverses Ch. 24’s record of Dobkin’s Maracaibo vote.",
      sources: [CITE.CH24, CITE.CH26, CITE.CH27],
      at: [374, 438], generation: 2,
    },
    {
      id: "cox", house: "fleet", name: "Capt. Cox", epithet: "Kuna broker · breakaway",
      era: "Portobello & Darien", eraOrder: 7, locator: "Ch. 24, p. 228; Ch. 25, p. 235; Ch. 26, p. 253",
      note: "Brokers Kuna jungle guides through the king’s son at Saint Blaise, then breaks away with Dobkin toward Panama.",
      sources: [CITE.CH24, CITE.CH25, CITE.CH26],
      at: [494, 438], generation: 2,
    },
    {
      id: "pinkie", house: "fleet", name: "Pinkie", epithet: "Albino Kuna scout",
      era: "Portobello & Darien", eraOrder: 7, locator: "Ch. 25, pp. 238–240; Ch. 26, p. 252; Ch. 28, p. 263",
      note: "Given Paddy Quilligan’s gold cross by Chris, insists she, Novia, and Azuka are all his wives, and stays behind at Santa Maria at Novia’s insistence.",
      sources: [CITE.CH25, CITE.CH26, CITE.CH28],
      at: [604, 438], generation: 2,
    },
    {
      id: "chris", house: "parish", name: "Father Chris", epithet: "Narrator · four lives",
      major: true, solid: true, size: 15, w: 148,
      era: "Preface & Ch. 1–34", eraOrder: 1, locator: "Preface, p. 13; Ch. 1–34",
      aliases: ["Christopher", "Crisóforo", "Capt. Cos", "Kruss"],
      forms: [
        { name: "Novice Crisóforo", kind: "name", certainty: "canonical", refs: st.refs([CITE.CH01]), context: "Boyhood novice at Our Lady of Bethlehem." },
        { name: "Captain Chris", kind: "title", certainty: "canonical", refs: st.refs([CITE.CH09, CITE.CH24]), context: "Captain of Magdelena and Santa Sabina de Roma; recalled online as Capt. Cos." },
        { name: "Señor de Messina", kind: "disguise", certainty: "canonical", refs: st.refs([CITE.CH29]), context: "Havana officer cover used to bluff Pigeon Island fort." },
        { name: "Father Chris", kind: "title", certainty: "canonical", refs: st.refs([CITE.CH10, CITE.CH14, CITE.CH34]), context: "Ordained at 26, age 28, writing from Saint Teresa’s, Holy Family, and the Miami flight." },
      ],
      note: "Sicilian-American narrator who moves from Cuban abbey to piracy to modern priesthood, finishing his confession on the plane to Miami before an open return.",
      sources: [CITE.PREFACE, CITE.CH01, CITE.CH14, CITE.CH24, CITE.CH29, CITE.CH34],
      at: [740, 438], generation: 2,
    },
    {
      id: "novia", house: "coruna", name: "Sabina Guzmán", epithet: "Novia · Coruña wife",
      major: true, solid: true, size: 14, w: 144,
      era: "Coruña & voyages", eraOrder: 2, locator: "Ch. 4, p. 45; Ch. 10, p. 102; Ch. 18, p. 176; Ch. 33, p. 301",
      aliases: ["Novia", "Sabina María de Vega Aranda Guzman", "Supposed cabin boy"],
      forms: [
        { name: "Sabina Guzmán", kind: "name", certainty: "canonical", refs: st.refs([CITE.CH04, CITE.CH18, CITE.CH33]), context: "Mistress of the Coruña house, married 34 childless months to Jaime." },
        { name: "Supposed cabin boy", kind: "disguise", certainty: "canonical", refs: st.refs([CITE.CH09, CITE.CH10]), context: "Whispers Crisóforo aboard Magdelena." },
        { name: "Novia", kind: "alias", certainty: "canonical", refs: st.refs([CITE.CH10, CITE.CH27]), context: "Chris’s pirate partner, stern-chaser gunner, and Veracruz bride." },
      ],
      note: "Flees abusive husband Jaime disguised as a boy; mistaken for Estrellita until Ch. 18, commands Sabina’s guns, argues three council points, and weds Chris in Veracruz.",
      sources: [CITE.CH04, CITE.CH10, CITE.CH18, CITE.CH20, CITE.CH27, CITE.CH33, CITE.CH34],
      at: [918, 438], generation: 2,
    },
    {
      id: "jaime", house: "coruna", name: "Jaime Guzmán", epithet: "Stowaway strangler",
      major: true, era: "Coruña & Castillo Blanco", eraOrder: 2, locator: "Ch. 4, p. 45; Ch. 16, p. 158; Ch. 23, pp. 215–222",
      note: "Wealthy, sterile Coruña husband described by Pilar as tall and strong; hides in Castillo Blanco’s hold, strangles five men including Don José and Pete, and dies in the fire.",
      sources: [CITE.CH04, CITE.CH16, CITE.CH20, CITE.CH22, CITE.CH23, CITE.CH33],
      at: [1064, 438], generation: 2,
    },
    {
      id: "ben", house: "crew", name: "Ben Benson", epithet: "First stowaway victim",
      era: "New Ark to Ch. 20", eraOrder: 3, locator: "Ch. 6, p. 65; Ch. 19, p. 185; Ch. 20, p. 189",
      note: "New Ark and Windward veteran who signs aboard Castillo Blanco at Port Royal and is strangled bare-handed outside the sail locker by hiding Jaime.",
      sources: [CITE.CH06, CITE.CH19, CITE.CH20],
      at: [1180, 438], generation: 2,
    },
    {
      id: "pete", house: "crew", name: "Pete the Hangman", epithet: "Strangled at Cow Island",
      era: "Ch. 20–23", eraOrder: 6, locator: "Ch. 20, p. 190; Ch. 22, p. 208; Ch. 23, p. 220",
      note: "Former executioner who admires the clean neck-break on Ben Benson before himself being strangled by Jaime Guzmán at Cow Island.",
      sources: [CITE.CH20, CITE.CH22, CITE.CH23],
      at: [1298, 438], generation: 2,
    },

    // ── Band 4 (y = 624): Magdelena, Rosa Crew & Castillo Blanco Captives (11) ──
    {
      id: "gosling", house: "fleet", name: "Capt. Gosling", epithet: "Snow Lady captain",
      era: "Portobello to Callao", eraOrder: 7, locator: "Ch. 24, p. 228; Ch. 26, p. 253; Ch. 28, p. 265; Ch. 31, p. 290",
      note: "Realigns with Burt at Santa Maria, commands prize Nuestra Señora de las Nieves (Snow Lady), and joins Burt’s seven-ship Pacific muster.",
      sources: [CITE.CH24, CITE.CH26, CITE.CH27, CITE.CH28, CITE.CH31],
      at: [80, 624], generation: 3,
    },
    {
      id: "ogeron", house: "fleet", name: "Gov. d’Ogeron", epithet: "Tortuga (1665–1675)",
      major: true, era: "Ch. 21", eraOrder: 6, locator: "Ch. 21, pp. 199–203",
      note: "Historical French governor of Tortuga whose buffoon pose slips (contradicting himself on his mother) while splitting pirate gold with Burt.",
      sources: [CITE.CH21],
      at: [184, 624], generation: 3,
    },
    {
      id: "azuka", house: "crew", name: "Azuka", epithet: "Freed crew · dies Callao",
      major: true, solid: true, size: 13, w: 136,
      era: "New Ark to Callao", eraOrder: 3, locator: "Ch. 6, p. 64; Ch. 11, p. 116; Ch. 13, p. 130; Ch. 33, p. 299",
      note: "Bought by Lesage (learning rital), freed by Chris’s handwritten French manumission, shares a triangle with Jarden, Willy, and Chris, and dies off Callao.",
      sources: [CITE.CH06, CITE.CH07, CITE.CH11, CITE.CH13, CITE.CH15, CITE.CH33],
      at: [314, 624], generation: 3,
    },
    {
      id: "jarden", house: "crew", name: "Paul Jarden", epithet: "Rosa prize captain",
      major: true, era: "Magdelena to Darien", eraOrder: 4, locator: "Ch. 10, p. 106; Ch. 12–13, pp. 120–133; Ch. 26, p. 253",
      note: "Second mate made captain of Rosa who helps Chris heave murdered Michet overboard, proposes to Azuka, and breaks away with Dobkin at Santa Maria.",
      sources: [CITE.PREFACE, CITE.CH11, CITE.CH12, CITE.CH13, CITE.CH26],
      at: [446, 624], generation: 3,
    },
    {
      id: "michet", house: "crew", name: "Michet", epithet: "Mutineer · Preface victim",
      era: "Rosa mutiny", eraOrder: 5, locator: "Preface, pp. 14–15; Ch. 13, pp. 128–133",
      note: "Mutineer scarred by Azuka in Rosa’s hold; killed afterward by Chris with a handspike during a fake handshake and thrown overboard with Jarden.",
      sources: [CITE.PREFACE, CITE.CH13],
      at: [552, 624], generation: 3,
    },
    {
      id: "rombeau", house: "crew", name: "Capt. Rombeau", epithet: "Magdelena captain",
      major: true, era: "Magdelena & fleet", eraOrder: 4, locator: "Ch. 10, p. 106; Ch. 15, p. 148; Ch. 31, p. 290",
      note: "Chris’s literate first mate who takes command of Magdelena, captures Castillo Blanco, holds Don José and Pilar, and sails into the Pacific.",
      sources: [CITE.CH10, CITE.CH15, CITE.CH19, CITE.CH23, CITE.CH31],
      at: [688, 624], generation: 3,
    },
    {
      id: "hoodahs", house: "crew", name: "Hoodahs", epithet: "Moskito scout · Friday",
      major: true, era: "Maracaibo to Pacific", eraOrder: 7, locator: "Ch. 29, pp. 270–275; Ch. 30, p. 285; Ch. 31, p. 291",
      note: "Moskito castaway from Capt. Swan’s 1684 cruise who spent two years with an English Master, greets Chris by name unprompted, and guides the Maracaibo escape.",
      sources: [CITE.CH29, CITE.CH30, CITE.CH31],
      at: [796, 624], generation: 3,
    },
    {
      id: "estrellita", house: "coruna", name: "Estrellita", epithet: "Sabina’s maid · Señora guise",
      major: true, era: "Coruña & Castillo Blanco", eraOrder: 2, locator: "Ch. 4, pp. 44–50; Ch. 17–19, pp. 169–185",
      forms: [
        { name: "Estrellita", kind: "name", certainty: "canonical", refs: st.refs([CITE.CH04, CITE.CH18]), context: "Spanish-only maid courted by Chris with a guitar." },
        { name: "Señora aboard", kind: "disguise", certainty: "canonical", refs: st.refs([CITE.CH16, CITE.CH17]), context: "Poses as Guzmán’s wife behind twin shallow cabinets." },
      ],
      note: "Coruña maid courted first by Chris; poses as Señora aboard Castillo Blanco, is unmasked by her soft hands in Ch. 18, and leaves Port Royal with Capt. Ojeda. Never merged with Sabina.",
      sources: [CITE.CH04, CITE.CH17, CITE.CH18, CITE.CH19],
      at: [918, 624], generation: 3,
    },
    {
      id: "jose", house: "coruna", name: "Don José de Santiago", epithet: "Castillo Blanco owner",
      major: true, era: "Castillo Blanco", eraOrder: 5, locator: "Ch. 15–16, pp. 149–162; Ch. 23, pp. 216–218",
      note: "Owner of Castillo Blanco who lies about Jaime’s suicide, carries on with Estrellita, fights a losing deck duel, and is strangled by Jaime at Cow Island.",
      sources: [CITE.CH15, CITE.CH16, CITE.CH18, CITE.CH23],
      at: [1062, 624], generation: 3,
    },
    {
      id: "ojeda", house: "coruna", name: "Capt. Carlos Ojeda", epithet: "Castillo Blanco captain",
      era: "Castillo Blanco", eraOrder: 5, locator: "Ch. 15, p. 149; Ch. 19, pp. 183–185",
      note: "Captured captain of Castillo Blanco freed at Port Royal alongside Alvarez; happily takes charge of Estrellita with two doubloons for passage.",
      sources: [CITE.CH15, CITE.CH19],
      at: [1196, 624], generation: 3,
    },
    {
      id: "pilar", house: "coruna", name: "Pilar", epithet: "Candid galley passenger",
      era: "Castillo Blanco", eraOrder: 5, locator: "Ch. 16, pp. 157–162; Ch. 24, p. 225",
      note: "Don José’s companion who refutes his suicide lie about Jaime, reports vanished sailors, and is transferred to John Bowen for return to Spain.",
      sources: [CITE.CH16, CITE.CH24],
      at: [1306, 624], generation: 3,
    },

    // ── Band 5 (y = 814): Azuka’s Circle & Sabina’s Officer Watch (9) ──
    {
      id: "vanderhorst", house: "coruna", name: "Vanderhorst", epithet: "Virgin Gorda merchant",
      era: "Fat Virgin Island", eraOrder: 4, locator: "Ch. 11, pp. 114–117",
      note: "Dutch merchant outside Spanish Town forced at gunpoint to sign Azuka’s bill of sale for one gold doubloon.",
      sources: [CITE.CH11],
      at: [286, 814], generation: 4,
    },
    {
      id: "willy", house: "crew", name: "Mzwilili (Willy)", epithet: "Freed on Rosa · drowns",
      major: true, era: "Rosa to Santa Maria", eraOrder: 5, locator: "Ch. 12, p. 121; Ch. 15, p. 147; Ch. 26, p. 252",
      note: "Freed by Chris aboard Rosa, shoots his former master dead, shares Azuka’s affection, and dies by drowning in Darien.",
      sources: [CITE.CH12, CITE.CH15, CITE.CH23, CITE.CH26],
      at: [446, 814], generation: 4,
    },
    {
      id: "bouton", house: "crew", name: "Bouton", epithet: "Sabina 1st mate",
      major: true, era: "Castillo Blanco to Callao", eraOrder: 5, locator: "Ch. 17, p. 166; Ch. 20, p. 192; Ch. 28, p. 266; Ch. 32, p. 295",
      note: "First mate of Castillo Blanco and Sabina who steps between Novia and Estrellita, hears the Voice of God as cannonfire, and stands beside Chris off Callao.",
      sources: [CITE.CH17, CITE.CH20, CITE.CH28, CITE.CH32],
      at: [646, 814], generation: 4,
    },
    {
      id: "mahu", house: "crew", name: "Mahu", epithet: "Freed Ch. 6 · Sabina cook",
      major: true, era: "New Ark to Puntarenas", eraOrder: 3, locator: "Ch. 6, p. 68; Ch. 22, p. 207; Ch. 33, p. 302; Ch. 34, p. 307",
      note: "Secretly unchained by Chris on New Ark, later becomes Sabina’s cook (praising hippo meat), vanishes at Río Hato, and rejoins Chris alive at Puntarenas.",
      sources: [CITE.CH06, CITE.CH22, CITE.CH33, CITE.CH34],
      at: [758, 814], generation: 4,
    },
    {
      id: "bigneed", house: "crew", name: "Big Ned", epithet: "Freed Ch. 6 · trusted hand",
      era: "New Ark to Maracaibo", eraOrder: 3, locator: "Ch. 6, p. 68; Ch. 20, p. 191; Ch. 28, p. 266",
      note: "Secretly unchained beside Mahu on New Ark, armed with a cutlass, and remains one of Chris’s innermost trusted crew through Maracaibo.",
      sources: [CITE.CH06, CITE.CH20, CITE.CH28],
      at: [876, 814], generation: 4,
    },
    {
      id: "oleary", house: "crew", name: "O’Leary (Pat the Rat)", epithet: "Sabina 3rd mate · fiddler",
      era: "Ch. 14–31", eraOrder: 5, locator: "Ch. 14, p. 141; Ch. 28, p. 266; Ch. 31, p. 289; Glossary, p. 318",
      note: "Transfers from Burt’s Weald onto Rosa, serves as Sabina’s third mate, and is locked by his fiddle as Pat the Rat in Ch. 31 and Glossary.",
      sources: [CITE.CH14, CITE.CH28, CITE.CH31, CITE.GLOSSARY],
      at: [996, 814], generation: 4,
    },
    {
      id: "boucher", house: "crew", name: "Boucher", epithet: "Sabina 2nd mate",
      era: "Castillo Blanco to Callao", eraOrder: 5, locator: "Ch. 17, p. 166; Ch. 22, p. 211; Ch. 32, p. 295; Glossary, p. 313",
      note: "Second mate proven distinct from Bouton off Callao when Boucher directs Sabina’s lower gun deck while Bouton stands on deck with Chris.",
      sources: [CITE.CH17, CITE.CH22, CITE.CH32, CITE.GLOSSARY],
      at: [1102, 814], generation: 4,
    },
    {
      id: "redjack", house: "crew", name: "Red Jack", epithet: "Quartermaster · Fancy capt.",
      major: true, era: "New Ark to Callao", eraOrder: 3, locator: "Ch. 6, p. 65; Ch. 19, p. 185; Ch. 28, p. 266; Ch. 31, p. 290",
      note: "Veteran quartermaster on New Ark, Castillo Blanco, and Sabina who leads the boarding of Vincente and rises to captain Fancy in the Pacific.",
      sources: [CITE.CH06, CITE.CH19, CITE.CH22, CITE.CH28, CITE.CH31],
      at: [1212, 814], generation: 4,
    },
    {
      id: "alvarez", house: "coruna", name: "Alvarez", epithet: "Castillo Blanco mate",
      era: "Castillo Blanco", eraOrder: 5, locator: "Ch. 15, p. 150; Ch. 19, p. 184",
      note: "One of the few surviving Spanish officers aboard Castillo Blanco, released at Port Royal to lodge ashore with Capt. Ojeda.",
      sources: [CITE.CH15, CITE.CH19],
      at: [1318, 814], generation: 4,
    },
  ];

  // Build rawNodes with resolved refs and curly quotes
  const rawNodes = NODE_SPECS.map((n) => ({
    id: n.id,
    name: curly(n.name),
    epithet: curly(n.epithet),
    kind: "person",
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
    eraOrder: n.eraOrder,
    generation: n.generation,
    locator: curly(n.locator),
    note: curly(n.note),
    refs: st.refs(n.sources),
    at: n.at,
  }));
  const nodeById = new Map(rawNodes.map((n) => [n.id, n]));

  // Verify every card stays inside its host band with clean margins and zero card-card overlaps
  for (const n of rawNodes) {
    const r = cardRect(n);
    const b = bandSpecs[n.generation];
    if (r.x < b.left + 4 || r.x + r.w > b.right - 4 || r.y < b.top + 26 || r.y + r.h > b.bottom - 4) {
      throw new Error(`PF genealogy card ${n.id} (${r.x}..${r.x + r.w}, ${r.y}..${r.y + r.h}) overflows band ${b.id}`);
    }
  }
  for (let i = 0; i < rawNodes.length; i++) {
    const a = cardRect(rawNodes[i]);
    for (let j = i + 1; j < rawNodes.length; j++) {
      const b = cardRect(rawNodes[j]);
      const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
      const oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
      if (ox > -8 && oy > -8) {
        throw new Error(`PF genealogy card overlap/graze: ${rawNodes[i].id} & ${rawNodes[j].id} (ox=${ox.toFixed(1)}, oy=${oy.toFixed(1)})`);
      }
    }
  }

  // 2 childless marriage unions directly along the central spine (Band 3, y = 438)
  // Place each union medallion at the true visual midpoint between card borders (not card centers of unequal widths).
  const rChris = cardRect(nodeById.get("chris"));
  const rNovia = cardRect(nodeById.get("novia"));
  const rJaime = cardRect(nodeById.get("jaime"));
  const unions = [
    {
      id: "guzman",
      kind: "marriage",
      partners: ["jaime", "novia"],
      at: [round((rNovia.x + rNovia.w + rJaime.x) / 2), 438],
      note: curly("Sterile thirty-four-month Coruña marriage of Jaime Guzmán and Sabina, exposed in Ch. 18 (p. 176) and ended by Jaime’s death in Ch. 23."),
    },
    {
      id: "veracruz",
      kind: "marriage",
      partners: ["chris", "novia"],
      at: [round((rChris.x + rChris.w + rNovia.x) / 2), 438],
      note: curly("Veracruz marriage of Chris and pregnant Sabina in Ch. 34 (pp. 309–310); no confirmed child is placed inside the union."),
    },
  ];

  // ALL 62 genuine text-grounded narrative edges surfaced at zoom 1 (0 hidden edges, 0 artificial fillers).
  // 44 direct strokes + 18 header-free rainbow-nested corridors -> 0 piercings, 0 crossings, 0 detours.
  const EDGE_SPECS = [
    // ── Band 1 & Band 2 -> Chris (Exiles, Abbey & Modern Parishes) ──
    { from: "lesage", to: "valentin", kind: "patronage", certainty: "canonical", curve: 0,
      label: "Former master and bounty", note: "Abusive former engagé master on Hispaniola who later places 100 pieces of eight dead or alive on Valentin’s head (Ch. 8, 21)." },
    { from: "valentin", to: "melind", kind: "bond", certainty: "canonical",
      label: "Hispaniola bush", note: "French buccaneers on western Hispaniola who shelter marooned Chris before the San Domingo raid (Ch. 8–9)." },
    { from: "melind", to: "gagne", kind: "bond", certainty: "canonical",
      label: "Twenty-pace duel", note: "Melind counts twenty paces as second when bully Gagne forces Chris into a fatal musket duel (Ch. 8, pp. 89–93)." },
    { from: "chris", to: "burt", kind: "patronage", certainty: "canonical", via: [[644, 404], [262, 404]],
      label: "Mentor and Pearl maps", note: "Burt captures Chris’s brig, maroons him, allies with him for Portobello and Maracaibo, and dies gifting him Pearl Coast maps (Ch. 3–33)." },
    { from: "dad", to: "chris", kind: "parent", certainty: "canonical", via: [[274, 392], [654, 392]],
      label: "Father", note: "Sicilian-American casino owner who moves ten-year-old Chris to Havana and boards him at Our Lady of Bethlehem (Ch. 1, p. 18)." },
    { from: "chris", to: "yancy", kind: "bond", certainty: "canonical", curve: 0,
      label: "Beach duel killing", note: "Chris distracts Yancy with thrown coins and kills him on a beach to secure Magdelena’s command (Ch. 10, pp. 107–109)." },
    { from: "chris", to: "gagne", kind: "bond", certainty: "canonical", via: [[552, 300]],
      label: "Duel killing", note: "Chris shoots Gagne dead at twenty paces on Hispaniola using his father’s counter-bluff (Ch. 8, pp. 89–93)." },
    { from: "luis", to: "chris", kind: "patronage", certainty: "canonical", curve: -14,
      label: "Geometry and J-I-B sail", note: "Monastery teacher whose unassigned geometry problems Chris masters and recalls when sketching the triangular J-I-B sail (Ch. 1, 7)." },
    { from: "patrizio", to: "chris", kind: "professed", certainty: "canonical", curve: 0,
      label: "Southern Cross", note: "Homesick Argentine monk who shows young Chris the Southern Cross by telescope before disappearing with the wristwatches (Ch. 1, pp. 19–20)." },
    { from: "chris", to: "penitent", kind: "bond", certainty: "canonical", curve: 0,
      label: "Confession addressee", note: "Rectory visitor over ice water to whom Father Chris admits murder and addresses the written manuscript (Preface, pp. 13–15)." },
    { from: "chris", to: "wahl", kind: "professed", certainty: "canonical", curve: 0,
      label: "Scotch after Callao", note: "Chris becomes pastor of Holy Family beside emeritus Fr. Wahl and breaks off writing Ch. 32 to share Scotch with him (Ch. 20, 32)." },
    { from: "chris", to: "scully", kind: "professed", certainty: "canonical", curve: 0,
      label: "Ordained at 26", note: "Bishop Scully ordains Chris at twenty-six and reassigns him from Saint Teresa’s to Holy Family (Ch. 14, 22)." },
    { from: "dad", to: "abbot", kind: "patronage", certainty: "canonical",
      label: "Abbey tuition", note: "Chris’s father pays roughly fifty thousand to board him at Our Lady of Bethlehem before the Abbot closes the school (Ch. 1, p. 18)." },
    { from: "luis", to: "patrizio", kind: "professed", certainty: "canonical",
      label: "Abbey teachers", note: "Fellow monks at Our Lady of Bethlehem teaching Chris geometry, trigonometry, and southern skies (Ch. 1, pp. 19–20)." },
    { from: "scully", to: "houdek", kind: "professed", certainty: "canonical",
      label: "Diocese", note: "Bishop Scully oversees Saint Teresa’s parish under pastor Fr. Houdek (Ch. 14–15, pp. 139–145)." },
    { from: "houdek", to: "phil", kind: "professed", certainty: "canonical",
      label: "Saint Teresa’s", note: "Fr. Phil serves beside pastor Fr. Houdek and Father Chris at Saint Teresa’s Youth Center (Ch. 15, p. 145; Ch. 21, p. 204)." },

    // ── Contested Paternity & Time-Seam ──
    { from: "lesage", to: "dad", kind: "counterpart", certainty: "disputed", layer: "overlay", curve: 0,
      label: "Wiseguy theory?", note: "Contested reader theory (Contastorie) linking Lesage’s ‘rital’ slang and name (‘le sage’) to Chris’s Sicilian-American father; unproven." },
    { from: "burt", to: "dad", kind: "counterpart", certainty: "disputed", layer: "overlay", curve: 0,
      label: "Father theory?", note: "Contested reader theory (Urth #5248) weighing Capt. Burt as Chris’s father; rebutted via height, New Jersey, and grocer-son clues." },
    { from: "chris", to: "ignacio", kind: "bootstrap", certainty: "inferred", layer: "overlay", curve: -8,
      label: "Plans to be", note: "Father Chris plans on the Miami flight to enter Our Lady of Bethlehem as Brother Ignacio; crossing stays unnarrated (Ch. 34, p. 312)." },
    { from: "ignacio", to: "novia", kind: "oath", certainty: "canonical", curve: 0,
      label: "Hired to guard", note: "Hired in Veracruz to protect pregnant Sabina, who immediately remarks how closely Ignacio resembles an older Chris (Ch. 34, pp. 310–311)." },
    { from: "ignacio", to: "valentin", kind: "substitution", certainty: "disputed", layer: "overlay", via: [[936, 228], [1362, 228], [1362, 102], [78, 102]],
      label: "Cave killer?", note: "Contested reader debate (Urth #5248) weighing Lesage, Ignacio, or suicide for Valentin’s Ch. 21 cave death beside Chris’s empty musket; unsettled." },

    // ── Captains, Buccaneers & Darien Split ──
    { from: "burt", to: "lesage", kind: "oath", certainty: "canonical", curve: 0,
      label: "Betrayed at Río Hato", note: "Burt makes Lesage captain of Windward; Lesage misses Portobello yet arrives with four ships to massacre Burt’s Río Hato camp (Ch. 19, 33)." },
    { from: "burt", to: "ogeron", kind: "patronage", certainty: "canonical", curve: 0,
      label: "Corrupt gold split", note: "Historical Tortuga Governor d’Ogeron splits pirate gold with Capt. Burt while Burt cheats him (Ch. 21, p. 201)." },
    { from: "burt", to: "harker", kind: "oath", certainty: "canonical",
      label: "Princess captain", note: "Hal Harker commands Princess in Burt’s inner circle through Portobello, Maracaibo, and the Pacific voyage (Ch. 24–31)." },
    { from: "harker", to: "gosling", kind: "oath", certainty: "canonical",
      label: "Burt’s inner four", note: "Harker (Princess) and Gosling (Snow Lady) anchor Burt’s inner fleet through Maracaibo and Callao (Ch. 27, 31)." },
    { from: "burt", to: "dobkin", kind: "oath", certainty: "canonical",
      label: "Santa Maria split", note: "Portobello confederate who breaks away toward Panama; Burt later reverses Ch. 24’s record of Dobkin’s Maracaibo vote (Ch. 24, 26–27)." },
    { from: "dobkin", to: "cox", kind: "oath", certainty: "canonical",
      label: "Panama march", note: "Dobkin leads Cox, Isham, Ogg, and Jarden away from Burt toward Panama at Santa Maria (Ch. 26, pp. 252–254)." },
    { from: "cox", to: "pinkie", kind: "patronage", certainty: "canonical",
      label: "Kuna guides", note: "Capt. Cox brokers Kuna scouts including albino guide Pinkie for the Portobello march (Ch. 25, pp. 235–240)." },
    { from: "chris", to: "pinkie", kind: "liaison", certainty: "canonical",
      label: "Two kisses and barred", note: "Chris gives Pinkie a gold cross and kisses her twice; Novia refuses to let Pinkie board Sabina at Santa Maria (Ch. 25, 28)." },

    // ── Coruña, Masks, Captives & Stowaway Victims ──
    { from: "senor", to: "novia", kind: "patronage", certainty: "canonical", curve: 0,
      label: "Parrots delivery", note: "Señor sends young Chris with caged parrots to Sabina’s Coruña house, launching the disguise knot (Ch. 4, pp. 43–46)." },
    { from: "chris", to: "estrellita", kind: "identity", certainty: "false-belief", layer: "overlay", curve: 0,
      label: "Mistakes Sabina for", note: "Mistaken recognition across Ch. 10–18: Chris assumes disguised Sabina on Magdelena is maid Estrellita until Ch. 18 (p. 176) exposes Estrellita’s soft hands." },
    { from: "jaime", to: "estrellita", kind: "patronage", certainty: "canonical", curve: 0,
      label: "Coruña household", note: "Estrellita serves as maid in Jaime and Sabina Guzmán’s Coruña house before taking Sabina’s title aboard Castillo Blanco (Ch. 4, 18)." },
    { from: "jaime", to: "jose", kind: "bond", certainty: "canonical", curve: 0,
      label: "Strangles at Cow Island", note: "Hiding alive in Castillo Blanco’s hold, Jaime strangles Don José bare-handed at Cow Island (Ch. 23, pp. 216–218)." },
    { from: "jose", to: "estrellita", kind: "liaison", certainty: "canonical",
      label: "Galley affair", note: "Don José carries on aboard Castillo Blanco with maid Estrellita while she poses as Guzmán’s wife (Ch. 16–18)." },
    { from: "jose", to: "ojeda", kind: "patronage", certainty: "canonical",
      label: "Castillo Blanco owner", note: "Galley owner Don José de Santiago employs Capt. Carlos Ojeda for the ill-fated Coruña crossing (Ch. 15–16)." },
    { from: "jose", to: "pilar", kind: "liaison", certainty: "canonical", via: [[1082, 566], [1306, 566]],
      label: "Galley companion", note: "Pilar sails aboard Castillo Blanco with Don José and shatters his suicide cover story about Jaime (Ch. 16, pp. 157–162)." },
    { from: "estrellita", to: "ojeda", kind: "patronage", certainty: "canonical", via: [[918, 684], [1174, 684]],
      label: "Freed together", note: "Released from Magdelena at Port Royal, Estrellita walks off happily holding Capt. Ojeda’s hand (Ch. 19, pp. 183–185)." },
    { from: "ojeda", to: "alvarez", kind: "oath", certainty: "canonical", via: [[1216, 684], [1316, 684]],
      label: "Galley officers", note: "Capt. Carlos Ojeda and mate Alvarez survive the stowaway deaths aboard Castillo Blanco and lodge together at Port Royal (Ch. 15, 19)." },
    { from: "jaime", to: "ben", kind: "bond", certainty: "canonical",
      label: "Strangles in Ch. 20", note: "First named victim of stowaway Jaime Guzmán aboard Castillo Blanco outside the sail locker (Ch. 20, p. 189)." },
    { from: "ben", to: "pete", kind: "bond", certainty: "canonical",
      label: "Stowaway victims", note: "Pete admires the clean neck-break on Ben Benson’s corpse before Jaime strangles Pete himself at Cow Island (Ch. 20, 22–23)." },
    { from: "jaime", to: "pete", kind: "bond", certainty: "canonical", via: [[1064, 384], [1298, 384]],
      label: "Strangles in Ch. 23", note: "Jaime strangles Pete the Hangman at Cow Island before Castillo Blanco burns (Ch. 23, p. 220)." },

    // ── Azuka, Rosa, Magdelena & Sabina Crew ──
    { from: "lesage", to: "azuka", kind: "patronage", certainty: "canonical", via: [[28, 282], [28, 684], [260, 684]],
      label: "Buys and teaches ‘rital’", note: "Lesage buys Azuka at Port Royal and teaches her French including 20th-century slang ‘rital’ (Ch. 7, 13); how she reached Vanderhorst stays unknown." },
    { from: "vanderhorst", to: "azuka", kind: "patronage", certainty: "canonical", curve: 0,
      label: "Kitchen slave", note: "Keeps Azuka in his Virgin Gorda kitchen until armed pirates coerce a one-doubloon bill of sale (Ch. 11, pp. 114–117)." },
    { from: "jarden", to: "dobkin", kind: "oath", certainty: "canonical", curve: 0,
      label: "Joins breakaway", note: "Paul Jarden leaves Chris and Burt at Santa Maria to march toward Panama under Dobkin (Ch. 26, p. 253)." },
    { from: "jarden", to: "azuka", kind: "liaison", certainty: "canonical",
      label: "Proposes in Ch. 13", note: "Jarden becomes freed Azuka’s lover and asks Chris’s permission to marry her aboard Rosa (Ch. 11, p. 118; Ch. 13, p. 131)." },
    { from: "jarden", to: "michet", kind: "bond", certainty: "canonical",
      label: "Heaves overboard", note: "Second mate Paul Jarden helps Chris heave murdered mutineer Michet overboard from Rosa (Preface; Ch. 13, p. 133)." },
    { from: "azuka", to: "michet", kind: "bond", certainty: "canonical", via: [[374, 678], [546, 678]],
      label: "Scars in Rosa hold", note: "Azuka slashes mutineer Michet across the face during the fight in Rosa’s hold before Chris kills him (Ch. 13, pp. 128–132)." },
    { from: "azuka", to: "willy", kind: "liaison", certainty: "canonical", via: [[322, 766], [428, 766]],
      label: "Three-man triangle", note: "Azuka admits on Rosa’s moonless quarterdeck that she sleeps with Willy alongside Jarden and Chris (Ch. 15, pp. 146–148)." },
    { from: "chris", to: "michet", kind: "bond", certainty: "canonical", via: [[662, 492], [552, 492]],
      label: "Handspike murder", note: "Chris murders Michet with a handspike during a post-battle handshake—the exact killing confessed to the Saturday penitent (Preface, Ch. 13)." },
    { from: "chris", to: "rombeau", kind: "oath", certainty: "canonical", curve: 0,
      label: "Magdelena captain", note: "Chris promotes literate first mate Rombeau to command Magdelena before capturing Castillo Blanco (Ch. 10, 15)." },
    { from: "chris", to: "azuka", kind: "patronage", certainty: "canonical", via: [[676, 502], [604, 502], [604, 748], [356, 748]],
      label: "Writes French freedom", note: "Chris forces Vanderhorst to sell Azuka for one doubloon, writes her French manumission himself, and grieves her Callao death (Ch. 11, 33)." },
    { from: "chris", to: "willy", kind: "patronage", certainty: "canonical", via: [[690, 512], [626, 512], [626, 766], [462, 766]],
      label: "Frees aboard Rosa", note: "Chris frees Mzwilili (Willy) aboard prize ship Rosa; Willy sails beside him until drowning in Darien (Ch. 12, 26)." },
    { from: "chris", to: "mahu", kind: "patronage", certainty: "canonical", via: [[742, 560], [742, 748], [758, 748]],
      label: "Frees Ch. 6 · Puntarenas", note: "Secretly unchained by Chris on New Ark, Mahu becomes Sabina’s cook and rejoins Chris alive at Puntarenas (Ch. 6, 34)." },
    { from: "chris", to: "hoodahs", kind: "patronage", certainty: "canonical", curve: 0,
      label: "‘North, Chris’", note: "Freed from a Maracaibo inn, Hoodahs inexplicably greets disguised ‘Señor de Messina’ as ‘Chris’ and saves him from the ambush trench (Ch. 29)." },
    { from: "rombeau", to: "bouton", kind: "oath", certainty: "canonical", curve: 0,
      label: "Castillo Blanco", note: "Rombeau captures Castillo Blanco and promotes Bouton to first mate under Chris (Ch. 15, 17)." },
    { from: "bouton", to: "mahu", kind: "oath", certainty: "canonical",
      label: "Galley and deck", note: "Bouton runs deck watches while Mahu cooks lobsters and turtle below decks on Vincente and Sabina (Ch. 22, p. 207)." },
    { from: "mahu", to: "bigneed", kind: "oath", certainty: "canonical",
      label: "Freed Ch. 6 bloc", note: "Secretly unchained together by Chris on Duquesa de Corruna to anchor his starboard watch and later Sabina’s inner crew (Ch. 6, 28)." },
    { from: "bigneed", to: "oleary", kind: "oath", certainty: "canonical",
      label: "Sabina crew", note: "Both serve on Chris’s flagship Sabina through Maracaibo and the Pacific preparations (Ch. 28, p. 266)." },
    { from: "oleary", to: "hoodahs", kind: "oath", certainty: "canonical", via: [[996, 756], [796, 756]],
      label: "Pacific crew", note: "Fiddler O’Leary (Pat the Rat) and Moskito scout Hoodahs sail together aboard Sabina past Magellan (Ch. 31, pp. 289–291)." },
    { from: "bouton", to: "boucher", kind: "oath", certainty: "canonical", via: [[646, 874], [1102, 874]],
      label: "Distinct mates", note: "Proven two separate men off Callao: Bouton stands on deck with Chris while Boucher runs the lower gun deck (Ch. 32, p. 295)." },
    { from: "boucher", to: "redjack", kind: "oath", certainty: "canonical",
      label: "Sabina officers", note: "Boucher (2nd mate) and Red Jack (quartermaster) serve together in Sabina’s officer roster (Ch. 28, p. 266)." },
    { from: "redjack", to: "ben", kind: "bond", certainty: "canonical", via: [[1212, 874], [1368, 874], [1368, 504], [1180, 504]],
      label: "New Ark shipmates", note: "Old shipmates from New Ark and Windward who sign on Castillo Blanco together; Red Jack vows vengeance when Ben is strangled (Ch. 19–20)." },
  ];

  // All 62 edges surfaced at zoom 1 (0 hidden edges!)
  const edges = EDGE_SPECS.map((e) => {
    const nFrom = nodeById.get(e.from);
    const nTo = nodeById.get(e.to);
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

  // Add secondary refs for disputed theories onto vignettes so every source is cited
  const secRefs = st.refs([CITE.URTH_5248, CITE.CONTASTORIE, CITE.CROOKALL]);

  const dynEras = [
    { id: "e1", order: 1, label: "Boyhood and abbey", dates: "Ch. 1", note: "New Jersey casino roots, Havana, and Our Lady of Bethlehem." },
    { id: "e2", order: 2, label: "Santa Charita and Coruña", dates: "Ch. 2–5", note: "Señor, Capt. Burt on Macérer, Sabina and Estrellita in Coruña." },
    { id: "e3", order: 3, label: "New Ark and Port Royal", dates: "Ch. 6–7", note: "Mahu, Big Ned, Red Jack, Ben Benson, Lesage, and Azuka." },
    { id: "e4", order: 4, label: "Hispaniola and Magdelena", dates: "Ch. 8–11", note: "Valentin, Melind, Gagne, Yancy, Rombeau, Jarden, and Vanderhorst." },
    { id: "e5", order: 5, label: "Rosa and Castillo Blanco", dates: "Ch. 12–19", note: "Willy, Michet, Don José, Pilar, Ojeda, and Estrellita’s hands unmasking." },
    { id: "e6", order: 6, label: "Tortuga and Cow Island", dates: "Ch. 20–23", note: "Gov. d’Ogeron, Valentin’s cave, Vincente, and Jaime’s five victims." },
    { id: "e7", order: 7, label: "Spanish Main and Pacific", dates: "Ch. 24–33", note: "Harker, Gosling, Dobkin, Cox, Pinkie, Hoodahs, Callao, and Río Hato." },
    { id: "e8", order: 8, label: "Modern parishes", dates: "Preface, Ch. 14–32", note: "Bishop Scully, Fr. Houdek, Fr. Phil, Fr. Wahl, and the Saturday penitent." },
    { id: "e9", order: 9, label: "Veracruz and open return", dates: "Ch. 34", note: "Veracruz wedding, Ignacio’s chicken admission, and the Miami flight." },
  ];

  const dynPresets = [
    {
      id: "kin", label: "Kinship and childless unions", mode: "atlas", edgeLens: "blood",
      note: curly("Isolates Chris’s father, the two childless narrated marriages (Jaime and Sabina; Chris and Sabina), and Rosa’s romantic triangle."),
    },
    {
      id: "contested", label: "Masks, time-seam and disputes", mode: "atlas", edgeLens: "ontological", showForms: true,
      note: curly("Highlights Chris’s four attested lives, his mistaken recognition of Estrellita, his open plan to become Ignacio, and contested Urth #5248 / Contastorie theories."),
    },
    {
      id: "chris-cone", label: "Father Chris’s direct circle", mode: "cone", focusId: "chris", direction: "both", depth: 1, edgeLens: "all", showForms: true,
      note: curly("Centers directly on Father Chris across Havana abbey teachers, modern parish clergy, Sabina, Brother Ignacio, Burt, Azuka, and his crew."),
    },
    {
      id: "spine-panel", label: "Central spine and Coruña marriages", mode: "panel", panelId: "spine", showForms: true,
      note: curly("Expands the central spine linking Capt. Burt, Dobkin, Cox, Pinkie, Father Chris, Sabina Guzmán, Jaime Guzmán, Ben Benson, and Pete."),
    },
    {
      id: "crew-panel", label: "Magdelena crew and Castillo Blanco", mode: "panel", panelId: "crew", showForms: true,
      note: curly("Focuses on Azuka, Paul Jarden, Michet, Rombeau, Hoodahs, Estrellita’s Señora guise, Don José, Capt. Ojeda, and Pilar."),
    },
    {
      id: "parish-panel", label: "Exiles, abbey and modern parishes", mode: "panel", panelId: "parish", showForms: true,
      note: curly("Focuses on Valentin, Melind, Gagne, abbey instructors Fr. Luis and Fr. Patrizio, the Saturday Penitent, Fr. Wahl, Bishop Scully, Fr. Houdek, and Fr. Phil."),
    },
  ];

  // Two concise engraved annotations tucked inside verified open pockets (<= 26 words each)
  const annotations = [
    {
      at: [1148, 250],
      width: 204,
      kind: "note",
      title: "Four lives and the seam",
      text: curly("Father Chris holds all four names on one card. Brother Ignacio stays separate while Sabina Guzmán and Estrellita never merge."),
    },
    {
      at: [34, 766],
      width: 190,
      kind: "paradox",
      title: "Open return and disputes",
      text: curly("Chris plans to enter the abbey as Ignacio on his Miami flight. Claims tying Burt, Lesage, or Ignacio to Chris’s father or Valentin remain disputed."),
    },
  ];

  // Two engraved folio vignettes flanking the centered cartouche [700, 38] inside y = 14..60.
  const vignettes = [
    {
      name: curly("Vanished watch and abbey cross"),
      note: curly("Father Chris’s four lives—Novice Crisóforo, Captain Chris, Señor de Messina, and Father Chris—share one card while Brother Ignacio stands apart across the vanishing-watch time-seam."),
      locator: "Ch. 1, 13, 18 & 34",
      refs: st.refs([CITE.CH01, CITE.CH13, CITE.CH18, CITE.CH34]),
      marks: [
        // Heraldic left & right engraved bracket rails around the Watch & Cross (cx = 64, cy = 37)
        { path: "M34 19 L28 23 L28 51 L34 55", stroke: "trim", weight: 0.85 },
        { path: "M94 19 L100 23 L100 51 L94 55", stroke: "trim", weight: 0.85 },
        // Watch crown & bow atop bezel
        { path: "M61 19 L67 19 M64 19 L64 22", stroke: "#b57d18", weight: 1.2 },
        // Outer brass watch bezel & inner dial ring (cx = 64, cy = 37, r = 15 / 12)
        { path: "M49 37 C49 28.7 55.7 22 64 22 C72.3 22 79 28.7 79 37 C79 45.3 72.3 52 64 52 C55.7 52 49 45.3 49 37 Z", fill: "paper", stroke: "#b57d18", weight: 1.45 },
        { path: "M52.5 37 C52.5 30.6 57.6 25.5 64 25.5 C70.4 25.5 75.5 30.6 75.5 37 C75.5 43.4 70.4 48.5 64 48.5 C57.6 48.5 52.5 43.4 52.5 37 Z", stroke: "trim", weight: 0.65 },
        // Crimson abbey cross inscribed inside watch face (four lives)
        { path: "M64 26.5 L64 47.5 M53.5 37 L74.5 37", stroke: "#9c3543", weight: 1.45 },
        // Frozen watch hands & central brass pin
        { path: "M64 37 L64 29.5 M64 37 L70.2 39.5", stroke: "pen", weight: 1.15 },
        { path: "M64 34.8 L66.2 37 L64 39.2 L61.8 37 Z", fill: "#b57d18", stroke: "pen", weight: 0.5 },
        // Hairline boundary & separate dashed ring for Brother Ignacio (cx = 116, cy = 37)
        { path: "M104 22 L104 52", stroke: "trim", weight: 0.7, dash: [2, 2] },
        { path: "M108 37 C108 32.6 111.6 29 116 29 C120.4 29 124 32.6 124 37 C124 41.4 120.4 45 116 45 C111.6 45 108 41.4 108 37 Z", stroke: "#9c3543", weight: 1.15, dash: [3, 2] },
        { path: "M112.5 37 C112.5 35.1 114.1 33.5 116 33.5 C117.9 33.5 119.5 35.1 119.5 37 C119.5 38.9 117.9 40.5 116 40.5 C114.1 40.5 112.5 38.9 112.5 37 Z", fill: "#9c3543", stroke: "pen", weight: 0.5 },
        { text: curly("Vanished Watch & Abbey Cross"), at: [282, 33], size: 13, fill: "pen", spacing: 0.45 },
        { text: curly("Four lives on one card · Ignacio apart"), at: [282, 50], size: 11, italic: true, fill: "trim" },
      ],
    },
    {
      name: curly("Twin masks and disputed compass"),
      note: curly("Sabina Guzmán and maid Estrellita remain separate people despite Chris’s Ch. 10–18 mistake, while secondary conjectures on Chris’s father and Valentin’s cave death stay marked disputed."),
      locator: "Ch. 18; Urth #5248 · Contastorie · Crookall",
      refs: secRefs,
      marks: [
        // Heraldic bracket rails around the Twin Masks & Disputed Compass (cx = 1326, cy = 37)
        { path: "M1292 19 L1286 23 L1286 51 L1292 55", stroke: "trim", weight: 0.85 },
        { path: "M1360 19 L1366 23 L1366 51 L1360 55", stroke: "trim", weight: 0.85 },
        // Left solid forest-green mask crest (Sabina Guzmán / Novia)
        { path: "M1321 24 L1303 24 L1303 39 C1303 45.5 1311 49.5 1321 52 Z", fill: "#2b7a57", stroke: "pen", weight: 0.85 },
        { path: "M1318 28 L1307 28 L1307 38 C1307 42.5 1312 45.5 1318 47.5", stroke: "paper", weight: 0.75 },
        // Right dashed hollow mask crest (Estrellita’s Señora guise — never merged)
        { path: "M1331 24 L1349 24 L1349 39 C1349 45.5 1341 49.5 1331 52 Z", fill: "#d9c9a6", stroke: "#2b7a57", weight: 1.05, dash: [3, 2] },
        // Upright brass compass needle dividing the two masks
        { path: "M1326 17 L1329.2 37 L1326 57 L1322.8 37 Z", fill: "#b57d18", stroke: "pen", weight: 0.7 },
        { path: "M1326 17 L1329.2 37 L1326 37 Z", fill: "#9c3543", stroke: "pen", weight: 0.45 },
        { path: "M1318 37 L1334 37", stroke: "pen", weight: 0.75 },
        { path: "M1324 37 C1324 35.9 1324.9 35 1326 35 C1327.1 35 1328 35.9 1328 37 C1328 38.1 1327.1 39 1326 39 C1324.9 39 1324 38.1 1324 37 Z", fill: "paper", stroke: "pen", weight: 0.6 },
        // Subtle twin directional ticks at compass apex
        { path: "M1321 20 L1317 17 M1331 20 L1335 17", stroke: "#b57d18", weight: 0.9 },
        { text: curly("Twin Masks & Disputed Compass"), at: [1118, 33], size: 13, fill: "pen", spacing: 0.45 },
        { text: curly("Forty-six cast · contested links marked"), at: [1118, 50], size: 11, italic: true, fill: "trim" },
      ],
    },
  ];

  const geography = {
    chart: "genealogy",
    brief: BRIEF,
    subtitle: curly("Gene Wolfe · Pirate Freedom (Ch. 1–34)"),
    cartouche: [700, 38],
    note: curly("Forty-six named figures from Pirate Freedom across five horizontal bands and nine reading eras. Father Chris’s four lives share one card without collapsing Brother Ignacio; Sabina Guzmán and Estrellita never merge; both narrated marriages stay childless; and all sixty-two kinship, crew, and contested ties surface at overview zoom."),
    sources: st.list,
    houses,
    bands: bandSpecs,
    nodes: rawNodes,
    unions,
    edges,
    annotations,
    keyLabels: {
      bootstrap: "Open return",
      counterpart: "Father theory?",
      substitution: "Cave killer?",
    },
    vignettes,
    dynamic: {
      lenses: ["all", "blood", "political", "ontological"],
      eras: dynEras,
      presets: dynPresets,
    },
  };

  // Validate exact rendered geometry directly from atlas/render/genealogy.js:prepare()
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
  for (const e of geom.edges) {
    for (const n of geom.nodes) {
      if (n.id === e.from || n.id === e.to) continue;
      const r = n._rect;
      if (passage(e.pts, [r.x + 3, r.y + 3, r.x + r.w - 3, r.y + r.h - 3]) >= 1) {
        throw new Error(`Card piercing regression: ${e.from}->${e.to} pierces ${n.id}`);
      }
    }
    for (const a of geom.annotations) {
      if (passage(e.pts, [a.at[0] - 2, a.at[1] - 2, a.at[0] + a.width + 2, a.at[1] + a.h + 2]) >= 1) {
        throw new Error(`Annotation piercing regression: ${e.from}->${e.to} hits annotation "${a.title}"`);
      }
    }
  }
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
    throw new Error(`Unexpected crossing regression (${foundX.length}):\n  ${foundX.join("\n  ")}`);
  }

  const places = {
    settlements: {},
    titles: {},
    regions: Object.fromEntries(bandSpecs.map((b) => [b.label, [b.left, b.top, b.right - b.left, b.bottom - b.top]])),
  };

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
    limits: curly("All forty-six cards represent named human figures from Gene Wolfe’s Pirate Freedom (Tor Books, 2007). Sabina Guzmán and Estrellita remain separate people; Father Chris’s planned crossing as Brother Ignacio ends unnarrated on the Miami flight; and neither marriage union attaches an unconfirmed child."),
    sources: bookSt.list,
    routes: [
      guideRoute(
        "Abbey, parishes and open Ignacio plan",
        "Preface, Ch. 1, 14, 20–22 & 34",
        "Traces Chris’s Sicilian-American father, the Abbot, abbey teachers Fr. Luis and Fr. Patrizio, modern parish clergy Bishop Scully, Fr. Houdek, Fr. Phil, and Fr. Wahl, and silent Brother Ignacio without closing the return loop.",
        ["dad", "abbot", "luis", "patrizio", "chris", "ignacio", "scully", "houdek", "phil", "wahl", "penitent"],
        [CITE.PREFACE, CITE.CH01, CITE.CH14, CITE.CH20, CITE.CH21, CITE.CH22, CITE.CH34],
        true
      ),
      guideRoute(
        "Coruña swap, Castillo Blanco and Veracruz",
        "Ch. 4, 10, 15–19, 23 & 34",
        "Follows how Señor’s parrot errand links Sabina Guzmán (Novia), abusive stowaway Jaime Guzmán, maid Estrellita, Don José, candid passenger Pilar, and Capt. Carlos Ojeda across the Ch. 18 unmasking and Cow Island fire.",
        ["senor", "novia", "jaime", "estrellita", "jose", "pilar", "ojeda", "alvarez", "vanderhorst"],
        [CITE.CH04, CITE.CH10, CITE.CH15, CITE.CH16, CITE.CH17, CITE.CH18, CITE.CH19, CITE.CH23, CITE.CH34],
        true
      ),
      guideRoute(
        "Magdelena and Sabina crew",
        "Preface & Ch. 6–34",
        "Tracks officers and freed hands across New Ark, Magdelena, Rosa, Castillo Blanco, and Santa Sabina de Roma—including Azuka, Mzwilili (Willy), murdered mutineer Michet, distinct mates Bouton and Boucher, Mahu, Big Ned, O’Leary, and Hoodahs.",
        ["rombeau", "jarden", "azuka", "willy", "michet", "bouton", "boucher", "redjack", "ben", "pete", "mahu", "bigneed", "oleary", "hoodahs"],
        [CITE.PREFACE, CITE.CH06, CITE.CH10, CITE.CH12, CITE.CH13, CITE.CH15, CITE.CH20, CITE.CH26, CITE.CH29, CITE.CH32, CITE.CH33, CITE.CH34],
        true
      ),
      guideRoute(
        "Captain Burt’s fleet, buccaneers and rivals",
        "Ch. 3, 5, 7–10, 19, 21 & 24–33",
        "Maps Capt. Abraham Burt’s allies and rivals across Tortuga, Hispaniola, Darien, and Río Hato: Gov. d’Ogeron, Hal Harker, Gosling, Capt. Lesage, Valentin, Melind, Gagne, breakaway Dobkin and Cox, Pinkie, and Yancy.",
        ["burt", "ogeron", "harker", "gosling", "lesage", "valentin", "melind", "gagne", "dobkin", "cox", "pinkie", "yancy"],
        [CITE.CH03, CITE.CH05, CITE.CH07, CITE.CH08, CITE.CH10, CITE.CH21, CITE.CH24, CITE.CH25, CITE.CH26, CITE.CH27, CITE.CH33],
        false
      ),
    ],
  };

  const map = {
    version: 1,
    id: "pirate-freedom-genealogy",
    name: "Cast, Kinship, Masks & Command",
    title: TITLE,
    author: AUTHOR,
    category: CATEGORY,
    layout: "dense",
    preview: [14, 14, 1372, 932],
    geography: "geography.json",
    places: "places.json",
    books: ["pirate-freedom-genealogy.json"],
  };

  writeJSON(path.join(dir, "map.json"), map);
  writeJSON(path.join(dir, "geography.json"), geography);
  writeJSON(path.join(dir, "places.json"), places);
  writeJSON(path.join(dir, "pirate-freedom-genealogy.json"), guideBook);
  writeStage(dir, "live");

  return weigh(path.join(dir, "map.json"));
}

module.exports = { buildGenealogy };
