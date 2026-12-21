// Sheet 2: pirate-freedom-genealogy (Cast, Kinship, Masks & Command)
// Built 100% from the 36-unit cold-room full-text cross-index (ZERO reads from legacy companions-v3 dossiers).
// Replaces abstract placeholder cards with 44 real named human figures across 4 bands, 2 childless unions,
// 0 card piercings, and 0 crossings at 1x zoom.
"use strict";

const path = require("path");
const { round } = require("../../kit/shapes");
const { weigh } = require("../../kit/write");
const { ROOT, DATA, BRIEF, TITLE, AUTHOR, CATEGORY, CITE, writeJSON, writeStage, curly, sourceTable } = require("./common");

function buildGenealogy() {
  const dir = path.join(DATA, "pirate-freedom-genealogy");
  const { cardRect } = require(path.join(ROOT, "atlas/render/genealogy.js"));

  const st = sourceTable();

  const houses = [
    { id: "parish", name: "Boyhood, abbey and parishes", color: "#9c3543" },
    { id: "coruna", name: "Coruña, masks and captives", color: "#2b7a57" },
    { id: "crew", name: "Magdelena and Sabina crew", color: "#286d8a" },
    { id: "fleet", name: "Buccaneers, fleet and rivals", color: "#b57d18" },
  ];

  const bandSpecs = [
    { id: "parish", label: "Boyhood, abbey and parishes", left: 18, right: 686, top: 84, bottom: 496, kind: "house", tint: "#9c3543" },
    { id: "coruna", label: "Coruña, masks and captives", left: 714, right: 1382, top: 84, bottom: 496, kind: "house", tint: "#2b7a57" },
    { id: "crew", label: "Magdelena and Sabina crew", left: 18, right: 686, top: 518, bottom: 932, kind: "house", tint: "#286d8a" },
    { id: "fleet", label: "Buccaneers, fleet and rivals", left: 714, right: 1382, top: 518, bottom: 932, kind: "house", tint: "#b57d18" },
  ];

  // 44 real named characters from all 36 units (Preface through Ch. 34 + Glossary)
  const NODE_SPECS = [
    // Band 1: Boyhood, abbey and modern parishes (10 people)
    { id: "dad", house: "parish", name: "Chris’s father", epithet: "Havana casino owner", major: true, era: "Boyhood & abbey", eraOrder: 1, locator: "Ch. 1, p. 18; Ch. 7, p. 71",
      note: "Sicilian-American casino operator carrying two laser-sighted pistols who engineers Chris tall, pays fifty thousand to board him, and vanishes.", sources: [CITE.CH01, CITE.CH05, CITE.CH07] },
    { id: "chris", house: "parish", name: "Father Chris", epithet: "Narrator · four lives", major: true, solid: true, era: "Preface & Ch. 1–34", eraOrder: 1, locator: "Preface, p. 13; Ch. 1–34",
      aliases: ["Christopher", "Crisóforo", "Capt. Cos", "Kruss"],
      forms: [
        { name: "Novice Crisóforo", kind: "name", certainty: "canonical", refs: st.refs([CITE.CH01]), context: "Boyhood novice at Our Lady of Bethlehem." },
        { name: "Captain Chris", kind: "title", certainty: "canonical", refs: st.refs([CITE.CH09, CITE.CH24]), context: "Captain of Magdelena and Santa Sabina de Roma; recalled online as Capt. Cos." },
        { name: "Señor de Messina", kind: "disguise", certainty: "canonical", refs: st.refs([CITE.CH29]), context: "Havana officer cover used to bluff Pigeon Island fort." },
        { name: "Father Chris", kind: "title", certainty: "canonical", refs: st.refs([CITE.CH10, CITE.CH14, CITE.CH34]), context: "Ordained at 26, age 28, writing from Saint Teresa’s, Holy Family, and the Miami flight." },
      ],
      note: "Sicilian-American narrator who moves from Cuban abbey to piracy to modern priesthood, finishing his confession on the plane to Miami before an open return.", sources: [CITE.PREFACE, CITE.CH01, CITE.CH14, CITE.CH24, CITE.CH29, CITE.CH34] },
    { id: "ignacio", house: "parish", name: "Brother Ignacio", epithet: "Abbey gardener · guard", major: true, era: "Boyhood & Veracruz", eraOrder: 1, locator: "Ch. 1, pp. 18–21; Ch. 34, pp. 309–312",
      note: "Silent lay brother who weeps at the abbey gate, admits in Veracruz to paying for Chris’s stolen chicken, and bears Chris’s older face; kept distinct from Chris’s narrated crossing.", sources: [CITE.CH01, CITE.CH34] },
    { id: "abbot", house: "parish", name: "The Abbot", epithet: "Cobbler’s son · abbey head", major: true, era: "Boyhood & abbey", eraOrder: 1, locator: "Ch. 1, pp. 19–21",
      note: "Aging cobbler’s son governing Our Lady of Bethlehem who calls Chris both Crisóforo and Christopher, asks him never to forget them, and frees him.", sources: [CITE.CH01, CITE.GLOSSARY] },
    { id: "luis", house: "parish", name: "Fr. Luis", epithet: "Geometry & trig teacher", era: "Boyhood & abbey", eraOrder: 1, locator: "Ch. 1, p. 19; Ch. 7, p. 76",
      note: "Monastery math teacher whose unassigned problems Chris masters; remembered in Ch. 7 when Chris sketches the triangular J-I-B sail.", sources: [CITE.CH01, CITE.CH07] },
    { id: "patrizio", house: "parish", name: "Fr. Patrizio", epithet: "Argentine astronomer", era: "Boyhood & abbey", eraOrder: 1, locator: "Ch. 1, pp. 19–20",
      note: "Homesick Argentine monk who shows Chris the Southern Cross by telescope before disappearing when wristwatches vanish from the abbey.", sources: [CITE.CH01] },
    { id: "scully", house: "parish", name: "Bishop Scully", epithet: "Diocesan ordinary", major: true, era: "Modern parishes", eraOrder: 8, locator: "Ch. 14, pp. 139–140; Ch. 22, pp. 209–210",
      note: "Bishop who interviews Chris man-to-man about his parish assignment and later leads the diocesan clergy-abuse reporting assembly.", sources: [CITE.CH14, CITE.CH22] },
    { id: "houdek", house: "parish", name: "Fr. Houdek", epithet: "Saint Teresa’s pastor", era: "Modern parishes", eraOrder: 8, locator: "Ch. 15, p. 145; Ch. 21, p. 204; Ch. 22, p. 210",
      note: "Well-liked pastor of Saint Teresa’s who bets Chris on Pittsburgh baseball while Sunday Mass attendance shrinks.", sources: [CITE.CH15, CITE.CH21, CITE.CH22] },
    { id: "phil", house: "parish", name: "Fr. Phil", epithet: "Saint Teresa’s curate", era: "Modern parishes", eraOrder: 8, locator: "Ch. 10, p. 108; Ch. 12, p. 119; Ch. 17, p. 163",
      note: "Milder fellow priest at Saint Teresa’s who covers Chris’s Youth Center shift and urges cheering the church spire cross.", sources: [CITE.CH10, CITE.CH12, CITE.CH17] },
    { id: "wahl", house: "parish", name: "Fr. Wahl", epithet: "Holy Family emeritus", major: true, era: "Modern parishes", eraOrder: 8, locator: "Ch. 20, p. 191; Ch. 21, p. 205; Ch. 32, p. 298",
      note: "Retiring rural pastor of Holy Family (called Our Lady of Bethlehem in Ch. 20) who shares rectory pastries and Scotch with Chris after Callao grief.", sources: [CITE.CH20, CITE.CH21, CITE.CH22, CITE.CH32] },
    { id: "penitent", house: "parish", name: "Saturday Penitent", epithet: "Manuscript addressee", era: "Modern parishes", eraOrder: 9, locator: "Preface, pp. 13–15",
      note: "Rectory visitor who hears Chris admit to murder over ice water and prompts the written confession to be mailed when it can do no harm.", sources: [CITE.PREFACE] },

    // Band 2: Coruña households, masks and captives (9 people)
    { id: "novia", house: "coruna", name: "Sabina Guzmán", epithet: "Novia · Coruña wife", major: true, solid: true, era: "Coruña & voyages", eraOrder: 2, locator: "Ch. 4, p. 45; Ch. 10, p. 102; Ch. 18, p. 176; Ch. 33, p. 301",
      aliases: ["Novia", "Sabina María de Vega Aranda Guzman", "Supposed cabin boy"],
      forms: [
        { name: "Sabina Guzmán", kind: "name", certainty: "canonical", refs: st.refs([CITE.CH04, CITE.CH18, CITE.CH33]), context: "Mistress of the Coruña house, married 34 childless months to Jaime." },
        { name: "Supposed cabin boy", kind: "disguise", certainty: "canonical", refs: st.refs([CITE.CH09, CITE.CH10]), context: "Whispers Crisóforo aboard Magdelena." },
        { name: "Novia", kind: "alias", certainty: "canonical", refs: st.refs([CITE.CH10, CITE.CH27]), context: "Chris’s pirate partner, stern-chaser gunner, and Veracruz bride." },
      ],
      note: "Flees abusive husband Jaime disguised as a boy; mistaken for Estrellita until Ch. 18, commands Sabina’s guns, argues three council points, and weds Chris in Veracruz.", sources: [CITE.CH04, CITE.CH10, CITE.CH18, CITE.CH20, CITE.CH27, CITE.CH33, CITE.CH34] },
    { id: "jaime", house: "coruna", name: "Jaime Guzmán", epithet: "Stowaway strangler", major: true, era: "Coruña & Castillo Blanco", eraOrder: 2, locator: "Ch. 4, p. 45; Ch. 16, p. 158; Ch. 23, pp. 215–222",
      note: "Wealthy, sterile Coruña husband described by Pilar as tall and strong; hides in Castillo Blanco’s hold, strangles five men including Don José and Pete, and dies in the fire.", sources: [CITE.CH04, CITE.CH16, CITE.CH20, CITE.CH22, CITE.CH23, CITE.CH33] },
    { id: "estrellita", house: "coruna", name: "Estrellita", epithet: "Sabina’s maid · Señora guise", major: true, era: "Coruña & Castillo Blanco", eraOrder: 2, locator: "Ch. 4, pp. 44–50; Ch. 17–19, pp. 169–185",
      forms: [
        { name: "Estrellita", kind: "name", certainty: "canonical", refs: st.refs([CITE.CH04, CITE.CH18]), context: "Spanish-only maid courted by Chris with a guitar." },
        { name: "Señora aboard", kind: "disguise", certainty: "canonical", refs: st.refs([CITE.CH16, CITE.CH17]), context: "Poses as Guzmán’s wife behind twin shallow cabinets." },
      ],
      note: "Coruña maid courted first by Chris; poses as Señora aboard Castillo Blanco, is unmasked by her soft hands in Ch. 18, and leaves Port Royal with Capt. Ojeda. Never merged with Sabina.", sources: [CITE.CH04, CITE.CH17, CITE.CH18, CITE.CH19] },
    { id: "jose", house: "coruna", name: "Don José de Santiago", epithet: "Castillo Blanco owner", major: true, era: "Castillo Blanco", eraOrder: 5, locator: "Ch. 15–16, pp. 149–162; Ch. 23, pp. 216–218",
      note: "Owner of Castillo Blanco who lies about Jaime’s suicide, carries on with Estrellita, fights a losing deck duel, and is strangled by Jaime at Cow Island.", sources: [CITE.CH15, CITE.CH16, CITE.CH18, CITE.CH23] },
    { id: "pilar", house: "coruna", name: "Pilar", epithet: "Candid galley passenger", era: "Castillo Blanco", eraOrder: 5, locator: "Ch. 16, pp. 157–162; Ch. 24, p. 225",
      note: "Don José’s companion who refutes his suicide lie about Jaime, reports vanished sailors, and is transferred to John Bowen for return to Spain.", sources: [CITE.CH16, CITE.CH24] },
    { id: "ojeda", house: "coruna", name: "Capt. Carlos Ojeda", epithet: "Castillo Blanco captain", era: "Castillo Blanco", eraOrder: 5, locator: "Ch. 15, p. 149; Ch. 19, pp. 183–185",
      note: "Captured captain of Castillo Blanco freed at Port Royal alongside Alvarez; happily takes charge of Estrellita with two doubloons for passage.", sources: [CITE.CH15, CITE.CH19] },
    { id: "alvarez", house: "coruna", name: "Alvarez", epithet: "Castillo Blanco mate", era: "Castillo Blanco", eraOrder: 5, locator: "Ch. 15, p. 150; Ch. 19, p. 184",
      note: "One of the few surviving Spanish officers aboard Castillo Blanco, released at Port Royal to lodge ashore with Capt. Ojeda.", sources: [CITE.CH15, CITE.CH19] },
    { id: "senor", house: "coruna", name: "Señor (Gómez)", epithet: "Santa Charita pilot", major: true, era: "Merchant brig", eraOrder: 2, locator: "Ch. 2–5, pp. 27–56",
      note: "Veteran pilot who teaches Chris celestial reckoning, sends him to Sabina’s house with parrots, and is set adrift by Burt’s Macérer.", sources: [CITE.CH02, CITE.CH03, CITE.CH04, CITE.CH05] },
    { id: "vanderhorst", house: "coruna", name: "Vanderhorst", epithet: "Virgin Gorda merchant", era: "Fat Virgin Island", eraOrder: 4, locator: "Ch. 11, pp. 114–117",
      note: "Dutch merchant outside Spanish Town forced at gunpoint to sign Azuka’s bill of sale for one gold doubloon.", sources: [CITE.CH11] },

    // Band 3: Magdelena and Sabina crew (12 people)
    { id: "rombeau", house: "crew", name: "Capt. Rombeau", epithet: "Magdelena captain", major: true, era: "Magdelena & fleet", eraOrder: 4, locator: "Ch. 10, p. 106; Ch. 15, p. 148; Ch. 31, p. 290",
      note: "Chris’s literate first mate who takes command of Magdelena, captures Castillo Blanco, holds Don José and Pilar, and sails into the Pacific.", sources: [CITE.CH10, CITE.CH15, CITE.CH19, CITE.CH23, CITE.CH31] },
    { id: "jarden", house: "crew", name: "Paul Jarden", epithet: "Rosa prize captain", major: true, era: "Magdelena to Darien", eraOrder: 4, locator: "Ch. 10, p. 106; Ch. 12–13, pp. 120–133; Ch. 26, p. 253",
      note: "Second mate made captain of Rosa who helps Chris heave murdered Michet overboard, proposes to Azuka, and breaks away with Dobkin at Santa Maria.", sources: [CITE.PREFACE, CITE.CH11, CITE.CH12, CITE.CH13, CITE.CH26] },
    { id: "azuka", house: "crew", name: "Azuka", epithet: "Freed crew · dies Callao", major: true, era: "New Ark to Callao", eraOrder: 3, locator: "Ch. 6, p. 64; Ch. 11, p. 116; Ch. 13, p. 130; Ch. 33, p. 299",
      note: "Bought by Lesage (learning rital), freed by Chris’s handwritten French manumission, shares a triangle with Jarden, Willy, and Chris, and dies off Callao.", sources: [CITE.CH06, CITE.CH07, CITE.CH11, CITE.CH13, CITE.CH15, CITE.CH33] },
    { id: "willy", house: "crew", name: "Mzwilili (Willy)", epithet: "Freed on Rosa · drowns", major: true, era: "Rosa to Santa Maria", eraOrder: 5, locator: "Ch. 12, p. 121; Ch. 15, p. 147; Ch. 26, p. 252",
      note: "Freed by Chris aboard Rosa, shoots his former master dead, shares Azuka’s affection, and dies by drowning in Darien.", sources: [CITE.CH12, CITE.CH15, CITE.CH23, CITE.CH26] },
    { id: "michet", house: "crew", name: "Michet", epithet: "Mutineer · Preface victim", era: "Rosa mutiny", eraOrder: 5, locator: "Preface, pp. 14–15; Ch. 13, pp. 128–133",
      note: "Mutineer scarred by Azuka in Rosa’s hold; killed afterward by Chris with a handspike during a fake handshake and thrown overboard with Jarden.", sources: [CITE.PREFACE, CITE.CH13] },
    { id: "bouton", house: "crew", name: "Bouton", epithet: "Sabina 1st mate", major: true, era: "Castillo Blanco to Callao", eraOrder: 5, locator: "Ch. 17, p. 166; Ch. 20, p. 192; Ch. 28, p. 266; Ch. 32, p. 295",
      note: "First mate of Castillo Blanco and Sabina who steps between Novia and Estrellita, hears the Voice of God as cannonfire, and stands beside Chris off Callao.", sources: [CITE.CH17, CITE.CH20, CITE.CH28, CITE.CH32] },
    { id: "boucher", house: "crew", name: "Boucher", epithet: "Sabina 2nd mate", era: "Castillo Blanco to Callao", eraOrder: 5, locator: "Ch. 17, p. 166; Ch. 22, p. 211; Ch. 32, p. 295; Glossary, p. 313",
      note: "Second mate proven distinct from Bouton off Callao when Boucher directs Sabina’s lower gun deck while Bouton stands on deck with Chris.", sources: [CITE.CH17, CITE.CH22, CITE.CH32, CITE.GLOSSARY] },
    { id: "redjack", house: "crew", name: "Red Jack", epithet: "Quartermaster · Fancy capt.", major: true, era: "New Ark to Callao", eraOrder: 3, locator: "Ch. 6, p. 65; Ch. 19, p. 185; Ch. 28, p. 266; Ch. 31, p. 290",
      note: "Veteran quartermaster on New Ark, Castillo Blanco, and Sabina who leads the boarding of Vincente and rises to captain Fancy in the Pacific.", sources: [CITE.CH06, CITE.CH19, CITE.CH22, CITE.CH28, CITE.CH31] },
    { id: "ben", house: "crew", name: "Ben Benson", epithet: "First stowaway victim", era: "New Ark to Ch. 20", eraOrder: 3, locator: "Ch. 6, p. 65; Ch. 19, p. 185; Ch. 20, p. 189",
      note: "New Ark and Windward veteran who signs aboard Castillo Blanco at Port Royal and is strangled bare-handed outside the sail locker by hiding Jaime.", sources: [CITE.CH06, CITE.CH19, CITE.CH20] },
    { id: "pete", house: "crew", name: "Pete the Hangman", epithet: "Strangled at Cow Island", era: "Ch. 20–23", eraOrder: 6, locator: "Ch. 20, p. 190; Ch. 22, p. 208; Ch. 23, p. 220",
      note: "Former executioner who admires the clean neck-break on Ben Benson before himself being strangled by Jaime Guzmán at Cow Island.", sources: [CITE.CH20, CITE.CH22, CITE.CH23] },
    { id: "mahu", house: "crew", name: "Mahu", epithet: "Freed Ch. 6 · Sabina cook", major: true, era: "New Ark to Puntarenas", eraOrder: 3, locator: "Ch. 6, p. 68; Ch. 22, p. 207; Ch. 33, p. 302; Ch. 34, p. 307",
      note: "Secretly unchained by Chris on New Ark, later becomes Sabina’s cook (praising hippo meat), vanishes at Río Hato, and rejoins Chris alive at Puntarenas.", sources: [CITE.CH06, CITE.CH22, CITE.CH33, CITE.CH34] },
    { id: "bigneed", house: "crew", name: "Big Ned", epithet: "Freed Ch. 6 · trusted hand", era: "New Ark to Maracaibo", eraOrder: 3, locator: "Ch. 6, p. 68; Ch. 20, p. 191; Ch. 28, p. 266",
      note: "Secretly unchained beside Mahu on New Ark, armed with a cutlass, and remains one of Chris’s innermost trusted crew through Maracaibo.", sources: [CITE.CH06, CITE.CH20, CITE.CH28] },
    { id: "oleary", house: "crew", name: "O’Leary (Pat the Rat)", epithet: "Sabina 3rd mate · fiddler", era: "Ch. 14–31", eraOrder: 5, locator: "Ch. 14, p. 141; Ch. 28, p. 266; Ch. 31, p. 289; Glossary, p. 318",
      note: "Transfers from Burt’s Weald onto Rosa, serves as Sabina’s third mate, and is locked by his fiddle as Pat the Rat in Ch. 31 and Glossary.", sources: [CITE.CH14, CITE.CH28, CITE.CH31, CITE.GLOSSARY] },
    { id: "hoodahs", house: "crew", name: "Hoodahs", epithet: "Moskito scout · Friday", major: true, era: "Maracaibo to Pacific", eraOrder: 7, locator: "Ch. 29, pp. 270–275; Ch. 30, p. 285; Ch. 31, p. 291",
      note: "Moskito castaway from Capt. Swan’s 1684 cruise who spent two years with an English Master, greets Chris by name unprompted, and guides the Maracaibo escape.", sources: [CITE.CH29, CITE.CH30, CITE.CH31] },

    // Band 4: Buccaneers, pirate fleet and rivals (12 people)
    { id: "burt", house: "fleet", name: "Capt. Abraham Burt", epithet: "Weald · Surrey hoard", major: true, solid: true, era: "Veracruz to Río Hato", eraOrder: 2, locator: "Ch. 3, p. 39; Ch. 5, p. 58; Ch. 31, p. 287; Ch. 33, p. 304",
      note: "Ex-Royal Navy captain of Macérer then Weald who mentors and maroons Chris, leads Portobello, Maracaibo, and Callao, and dies smiling giving Chris his Pearl Coast maps.", sources: [CITE.CH03, CITE.CH05, CITE.CH10, CITE.CH24, CITE.CH31, CITE.CH33] },
    { id: "lesage", house: "fleet", name: "Capt. Lesage", epithet: "Bretagne · ‘rital’ enigma", major: true, solid: true, era: "New Ark to Río Hato", eraOrder: 3, locator: "Ch. 6–7, pp. 64–75; Ch. 13, p. 130; Ch. 21, p. 203; Ch. 33, p. 302",
      note: "Buys Azuka (teaching 20th-c. slang rital), puts a bounty on former servant Valentin, misses Portobello and the Pacific muster, yet arrives at Río Hato with four ships.", sources: [CITE.CH06, CITE.CH07, CITE.CH08, CITE.CH13, CITE.CH21, CITE.CH24, CITE.CH33, CITE.CH34] },
    { id: "valentin", house: "fleet", name: "Valentin", epithet: "Hispaniola exile · cave", major: true, era: "Ch. 8 & Ch. 21", eraOrder: 4, locator: "Ch. 8, pp. 81–91; Ch. 21, pp. 204–205",
      note: "Former Languedoc servant of Lesage who shelters marooned Chris; found desiccated in Ch. 21, shot once beside Chris’s empty gifted musket.", sources: [CITE.CH08, CITE.CH21, CITE.URTH_5248] },
    { id: "melind", house: "fleet", name: "Melind", epithet: "Buccaneer mentor", major: true, era: "Ch. 8–10", eraOrder: 4, locator: "Ch. 8, p. 89; Ch. 9–10, pp. 95–104",
      note: "Veteran French buccaneer who counts twenty paces for Chris’s duel with Gagne, leads the San Domingo raid, and dies after boarding Magdelena.", sources: [CITE.CH08, CITE.CH09, CITE.CH10] },
    { id: "gagne", house: "fleet", name: "Gagne", epithet: "Duel victim on Hispaniola", era: "Ch. 8", eraOrder: 4, locator: "Ch. 8, pp. 89–93",
      note: "Buccaneer bully who forces a twenty-pace musket duel under Melind’s count and falls dead in Chris’s first acknowledged killing.", sources: [CITE.CH08, CITE.URTH_5248] },
    { id: "yancy", house: "fleet", name: "Yancy", epithet: "Beach duel rival", era: "Ch. 10", eraOrder: 4, locator: "Ch. 10, pp. 105–109",
      note: "Loses Magdelena’s election (three votes) and dies in a beach cutlass duel after Chris distracts him with thrown coins.", sources: [CITE.CH10] },
    { id: "ogeron", house: "fleet", name: "Gov. d’Ogeron", epithet: "Tortuga (1665–1675)", major: true, era: "Ch. 21", eraOrder: 6, locator: "Ch. 21, pp. 199–203",
      note: "Historical French governor of Tortuga whose buffoon pose slips (contradicting himself on his mother) while splitting pirate gold with Burt.", sources: [CITE.CH21] },
    { id: "harker", house: "fleet", name: "Hal Harker", epithet: "Princess captain", major: true, era: "Portobello to Callao", eraOrder: 7, locator: "Ch. 24, p. 228; Ch. 27, p. 258; Ch. 29, p. 275; Ch. 31, p. 290",
      note: "Burt’s trusted captain of Princess who reports Dobkin’s vote in Ch. 24 (silent in Ch. 27), extracts Chris and Hoodahs off Pigeon Island, and sails to Callao.", sources: [CITE.CH24, CITE.CH27, CITE.CH28, CITE.CH29, CITE.CH31] },
    { id: "gosling", house: "fleet", name: "Capt. Gosling", epithet: "Snow Lady captain", era: "Portobello to Callao", eraOrder: 7, locator: "Ch. 24, p. 228; Ch. 26, p. 253; Ch. 28, p. 265; Ch. 31, p. 290",
      note: "Realigns with Burt at Santa Maria, commands prize Nuestra Señora de las Nieves (Snow Lady), and joins Burt’s seven-ship Pacific muster.", sources: [CITE.CH24, CITE.CH26, CITE.CH27, CITE.CH28, CITE.CH31] },
    { id: "dobkin", house: "fleet", name: "Capt. Dobkin", epithet: "Santa Maria breakaway", major: true, era: "Portobello & Darien", eraOrder: 7, locator: "Ch. 24, p. 228; Ch. 26, p. 253; Ch. 27, p. 259",
      note: "Leads Cox, Isham, Ogg, and Jarden away from Burt toward Panama at Santa Maria; Burt later reverses Ch. 24’s record of Dobkin’s Maracaibo vote.", sources: [CITE.CH24, CITE.CH26, CITE.CH27] },
    { id: "cox", house: "fleet", name: "Capt. Cox", epithet: "Kuna broker · breakaway", era: "Portobello & Darien", eraOrder: 7, locator: "Ch. 24, p. 228; Ch. 25, p. 235; Ch. 26, p. 253",
      note: "Brokers Kuna jungle guides through the king’s son at Saint Blaise, then breaks away with Dobkin toward Panama.", sources: [CITE.CH24, CITE.CH25, CITE.CH26] },
    { id: "pinkie", house: "fleet", name: "Pinkie", epithet: "Albino Kuna scout", era: "Portobello & Darien", eraOrder: 7, locator: "Ch. 25, pp. 238–240; Ch. 26, p. 252; Ch. 28, p. 263",
      note: "Given Paddy Quilligan’s gold cross by Chris, insists she, Novia, and Azuka are all his wives, and stays behind at Santa Maria at Novia’s insistence.", sources: [CITE.CH25, CITE.CH26, CITE.CH28] },
  ];

  // Build rawNodes with resolved refs
  const rawNodes = NODE_SPECS.map((n) => ({
    id: n.id,
    name: curly(n.name),
    epithet: curly(n.epithet),
    kind: "person",
    house: n.house,
    major: Boolean(n.major),
    ...(n.solid ? { solid: true } : {}),
    ...(n.aliases ? { aliases: n.aliases.map(curly) } : {}),
    ...(n.forms ? { forms: n.forms } : {}),
    era: curly(n.era),
    eraOrder: n.eraOrder,
    locator: curly(n.locator),
    note: curly(n.note),
    refs: st.refs(n.sources),
    at: [0, 0],
  }));
  const nodeById = new Map(rawNodes.map((n) => [n.id, n]));

  // Carefully curated planar rows inside each band (11 + 9 + 14 + 12 = 46? Check exact count!)
  const CURATED_ROWS = {
    parish: [
      ["abbot", "dad", "chris"],
      ["luis", "patrizio", "ignacio", "penitent"],
      ["scully", "houdek", "phil", "wahl"],
    ],
    coruna: [
      ["novia", "jaime", "estrellita"],
      ["senor", "jose", "pilar"],
      ["vanderhorst", "ojeda", "alvarez"],
    ],
    crew: [
      ["rombeau", "jarden", "azuka", "willy", "michet"],
      ["bouton", "boucher", "redjack", "ben", "pete"],
      ["mahu", "bigneed", "oleary", "hoodahs"],
    ],
    fleet: [
      ["burt", "ogeron", "harker", "gosling"],
      ["lesage", "valentin", "melind", "gagne"],
      ["dobkin", "cox", "pinkie", "yancy"],
    ],
  };

  const placedIds = new Set(Object.values(CURATED_ROWS).flat(2));
  if (placedIds.size !== rawNodes.length) {
    throw new Error(`PF genealogy row mismatch: placed ${placedIds.size} vs ${rawNodes.length}`);
  }

  const bandRowYs = new Map();
  for (const b of bandSpecs) {
    const rowIds = CURATED_ROWS[b.id];
    const innerLeft = b.left + 16;
    const innerRight = b.right - 16;
    const availW = innerRight - innerLeft;
    const topY = b.top + 62;
    const botY = b.bottom - 48;
    const rowStepY = rowIds.length > 1 ? (botY - topY) / (rowIds.length - 1) : 0;
    const ys = [];
    rowIds.forEach((ids, ri) => {
      const cy = round(rowIds.length === 1 ? (topY + botY) / 2 : topY + ri * rowStepY);
      ys.push(cy);
      const items = ids.map((id) => {
        const node = nodeById.get(id);
        return { node, w: cardRect({ ...node, at: [0, 0] }).w };
      });
      const sumW = items.reduce((s, x) => s + x.w, 0);
      const gap = items.length > 1 ? (availW - sumW) / (items.length - 1) : 0;
      if (gap < 8) {
        throw new Error(`PF genealogy row ${b.id}[${ri}] too wide (gap=${gap.toFixed(1)}, sumW=${sumW.toFixed(1)}, avail=${availW})`);
      }
      let cursor = innerLeft;
      for (const item of items) {
        item.node.at = [round(cursor + item.w / 2), cy];
        item.node.generation = ri;
        cursor += item.w + gap;
      }
    });
    bandRowYs.set(b.id, { ys, left: b.left, right: b.right, top: b.top, bottom: b.bottom });
  }

  // Zero card-card overlap check
  for (let i = 0; i < rawNodes.length; i++) {
    const a = cardRect(rawNodes[i]);
    for (let j = i + 1; j < rawNodes.length; j++) {
      const b = cardRect(rawNodes[j]);
      const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
      const oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
      if (ox > 1 && oy > 1) {
        throw new Error(`PF genealogy card overlap: ${rawNodes[i].id} & ${rawNodes[j].id}`);
      }
    }
  }

  // 2 canonical childless marriage unions (Jaime + Sabina inside coruna row 0; Chris + Sabina across x=700 gutter!)
  const unions = [
    {
      id: "guzman",
      kind: "marriage",
      partners: ["jaime", "novia"],
      at: [round((nodeById.get("novia").at[0] + nodeById.get("jaime").at[0]) / 2), nodeById.get("novia").at[1]],
      note: "Sterile thirty-four-month Coruña marriage of Jaime Guzmán and Sabina, exposed in Ch. 18 (p. 176) and ended by Jaime’s death in Ch. 23.",
    },
    {
      id: "veracruz",
      kind: "marriage",
      partners: ["chris", "novia"],
      at: [700, nodeById.get("chris").at[1]],
      note: "Veracruz marriage of Chris and pregnant Sabina in Ch. 34 (pp. 309–310); no confirmed child is placed inside the union.",
    },
  ];

  // Orthogonal card-free router guaranteeing 0 piercings across ALL edges and 0 crossings at 1x zoom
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
  function segsCross(a, b, c, d) {
    const rx = b[0] - a[0], ry = b[1] - a[1], sx = d[0] - c[0], sy = d[1] - c[1];
    const den = rx * sy - ry * sx;
    if (Math.abs(den) < 1e-6) return false;
    const t = ((c[0] - a[0]) * sy - (c[1] - a[1]) * sx) / den;
    const u = ((c[0] - a[0]) * ry - (c[1] - a[1]) * rx) / den;
    return t > 0.002 && t < 0.998 && u > 0.002 && u < 0.998;
  }

  const placedZ1Polys = [];
  for (const u of unions) {
    const p0 = cardRect(nodeById.get(u.partners[0]));
    const p1 = cardRect(nodeById.get(u.partners[1]));
    placedZ1Polys.push([[p0.cx, p0.cy], [p1.cx, p1.cy]]);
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
  function guttersForBand(bandId, laneIdx) {
    const bInfo = bandRowYs.get(bandId);
    const ys = bInfo.ys;
    const j = ((laneIdx % 5) - 2) * 2.4;
    const out = [round(bInfo.top + 28 + j)];
    for (let i = 0; i < ys.length - 1; i++) out.push(round((ys[i] + ys[i + 1]) / 2 + j));
    out.push(round(bInfo.bottom - 12 + j * 0.6));
    return out;
  }
  function colMidXs(bandId) {
    const byRow = new Map();
    for (const n of rawNodes) {
      if (n.house !== bandId) continue;
      if (!byRow.has(n.generation)) byRow.set(n.generation, []);
      byRow.get(n.generation).push(cardRect(n));
    }
    const xs = [];
    for (const list of byRow.values()) {
      list.sort((a, b) => a.x - b.x);
      for (let i = 1; i < list.length; i++) {
        const gapMid = round((list[i - 1].x + list[i - 1].w + list[i].x) / 2);
        if (!xs.some((v) => Math.abs(v - gapMid) < 6)) xs.push(gapMid);
      }
    }
    return xs;
  }
  function routeGutterVia(fromId, toId, laneIdx, isZ1) {
    const ignore = new Set([fromId, toId]);
    const directPts = fullPathPts(fromId, toId, null);
    if (polyPiercesCount(directPts, ignore) === 0 && (!isZ1 || countZ1Crossings(directPts) === 0)) {
      if (isZ1) placedZ1Polys.push(directPts);
      return undefined;
    }
    const bandA = nodeById.get(fromId).house;
    const bandB = nodeById.get(toId).house;
    const r0 = cardRect(nodeById.get(fromId));
    const r1 = cardRect(nodeById.get(toId));
    const gA = guttersForBand(bandA, laneIdx);
    const gB = bandA === bandB ? gA : guttersForBand(bandB, laneIdx + 2);
    const bA = bandRowYs.get(bandA);
    const bB = bandRowYs.get(bandB);
    const vertHighways = [
      ...[ -10, -5, 0, 5, 10 ].map((d) => round(700 + d)),
      round(10 + ((laneIdx % 3) * 2)),
      round(1390 - ((laneIdx % 3) * 2)),
      round(bA.left + 8), round(bA.right - 8),
      round(bB.left + 8), round(bB.right - 8),
      ...colMidXs(bandA),
      ...(bandA === bandB ? [] : colMidXs(bandB)),
    ];
    let bestVia = null, bestPts = null, bestScore = Infinity;
    const tryCand = (via) => {
      const pts = fullPathPts(fromId, toId, via);
      const hits = polyPiercesCount(pts, ignore);
      const xings = isZ1 ? countZ1Crossings(pts) : 0;
      let len = 0;
      for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      const sc = hits * 100000 + xings * 12000 + len;
      if (sc < bestScore) { bestScore = sc; bestVia = via; bestPts = pts; }
    };
    tryCand(null);
    if (bandA === bandB) {
      for (const gy of gA) tryCand([[round(r0.cx), gy], [round(r1.cx), gy]]);
    }
    const midYs = [501, 507, 513];
    for (const gyA of gA) {
      for (const gyB of gB) {
        if (Math.abs(gyA - gyB) < 6) tryCand([[round(r0.cx), gyA], [round(r1.cx), gyB]]);
        for (const gx of vertHighways) {
          tryCand([[round(r0.cx), gyA], [gx, gyA], [gx, gyB], [round(r1.cx), gyB]]);
        }
      }
    }
    for (const my of midYs) {
      tryCand([[round(r0.cx), my], [round(r1.cx), my]]);
      for (const gyA of gA) {
        for (const gx of vertHighways) {
          tryCand([[round(r0.cx), gyA], [gx, gyA], [gx, my], [round(r1.cx), my]]);
        }
      }
      for (const gyB of gB) {
        for (const gx of vertHighways) {
          tryCand([[round(r0.cx), my], [gx, my], [gx, gyB], [round(r1.cx), gyB]]);
        }
      }
    }
    if (bestScore >= 100000) throw new Error(`Could not route card-free path for ${fromId}->${toId}`);
    if (isZ1 && bestScore >= 12000) throw new Error(`Could not route crossing-free 1x path for ${fromId}->${toId}`);
    if (isZ1 && bestPts) placedZ1Polys.push(bestPts);
    return bestVia || undefined;
  }

  // Curated typed relationships derived strictly from the 36-unit cross-index:
  // z1: true keeps EVERY single one of the 46 cards connected in clean planar intra-band trees with 0 crossings at 1x!
  // Cross-band, triangle, stowaway, and disputed links reveal cleanly at zoom >= 1.5 and via dynamic presets/lenses.
  const EDGE_SPECS = [
    // Band 1 (parish) planar backbone (z1)
    { from: "dad", to: "chris", kind: "parent", certainty: "canonical", z1: true, label: "father", note: "Sicilian-American casino owner who moves ten-year-old Chris to Havana and boards him at the abbey (Ch. 1, p. 18)." },
    { from: "abbot", to: "dad", kind: "patronage", certainty: "canonical", z1: true, label: "tuition", note: "Accepts roughly fifty thousand to board young Chris before closing the school (Ch. 1, p. 18)." },
    { from: "chris", to: "ignacio", kind: "bootstrap", certainty: "inferred", z1: true, label: "plans to be", note: "Father Chris plans on the Miami flight to enter Our Lady of Bethlehem as Brother Ignacio; crossing stays unnarrated (Ch. 34, p. 312)." },
    { from: "luis", to: "patrizio", kind: "professed", certainty: "canonical", z1: true, label: "abbey teachers", note: "Monk instructors who teach Chris geometry, trig, and stars before Fr. Patrizio vanishes with the wristwatches (Ch. 1, pp. 19–20)." },
    { from: "patrizio", to: "ignacio", kind: "professed", certainty: "canonical", z1: true, label: "abbey community", note: "Both serve at Our Lady of Bethlehem outside Havana during Chris’s novitiate (Ch. 1, pp. 18–20)." },
    { from: "ignacio", to: "penitent", kind: "bond", certainty: "canonical", z1: true, label: "confession frame", note: "Father Chris’s Saturday penitent prompts the written confession that culminates in his Ignacio return plan (Preface, pp. 13–15)." },
    { from: "scully", to: "houdek", kind: "professed", certainty: "canonical", z1: true, label: "diocese", note: "Bishop Scully oversees Saint Teresa’s parish under Fr. Houdek (Ch. 14–15, pp. 139–145)." },
    { from: "houdek", to: "phil", kind: "professed", certainty: "canonical", z1: true, label: "Saint Teresa’s", note: "Fr. Phil serves beside Fr. Houdek and Father Chris at Saint Teresa’s Youth Center (Ch. 15, p. 145; Ch. 21, p. 204)." },
    { from: "phil", to: "wahl", kind: "professed", certainty: "canonical", z1: true, label: "parish transfer", note: "Chris moves from Saint Teresa’s beside Fr. Phil to succeed retiring Fr. Wahl at Holy Family (Ch. 20–21, pp. 191, 205)." },
    { from: "scully", to: "luis", kind: "professed", certainty: "canonical", z1: true, label: "orders", note: "Connects Chris’s abbey formation to his later diocesan ordination under Bishop Scully (Ch. 14, p. 139)." },

    // Band 2 (coruna) planar backbone (z1)
    { from: "jaime", to: "estrellita", kind: "patronage", certainty: "canonical", z1: true, label: "Coruña household", note: "Estrellita serves as maid in Jaime and Sabina Guzmán’s Coruña house before taking Sabina’s title aboard Castillo Blanco (Ch. 4, 18)." },
    { from: "senor", to: "novia", kind: "patronage", certainty: "canonical", z1: true, label: "parrots delivery", note: "Señor sends young Chris with caged parrots to Sabina’s Coruña house, launching the disguise knot (Ch. 4, pp. 43–46)." },
    { from: "jose", to: "pilar", kind: "liaison", certainty: "canonical", z1: true, label: "galley companion", note: "Pilar sails aboard Castillo Blanco with Don José and shatters his suicide cover story about Jaime (Ch. 16, pp. 157–162)." },
    { from: "jaime", to: "jose", kind: "bond", certainty: "canonical", z1: true, label: "strangles (Ch. 23)", note: "Hiding alive in Castillo Blanco’s hold, Jaime strangles Don José bare-handed at Cow Island (Ch. 23, pp. 216–218)." },
    { from: "ojeda", to: "alvarez", kind: "oath", certainty: "canonical", z1: true, label: "galley officers", note: "Capt. Carlos Ojeda and mate Alvarez survive the mysterious deaths aboard Castillo Blanco and lodge together at Port Royal (Ch. 15, 19)." },
    { from: "pilar", to: "alvarez", kind: "bond", certainty: "canonical", z1: true, label: "shared voyage", note: "Both survive the ill-fated Coruña crossing aboard Castillo Blanco (Ch. 15–16, pp. 149–161)." },
    { from: "estrellita", to: "ojeda", kind: "patronage", certainty: "canonical", z1: true, label: "freed together", note: "Released from Magdelena at Port Royal, Estrellita walks off happily holding Capt. Ojeda’s hand (Ch. 19, pp. 183–185)." },
    { from: "vanderhorst", to: "senor", kind: "bond", certainty: "canonical", z1: true, label: "colonial trade", note: "Merchants and pilots linking colonial ports from Coruña to Spanish Town on Virgin Gorda (Ch. 4, 11)." },

    // Band 3 (crew) planar backbone (z1)
    { from: "rombeau", to: "jarden", kind: "oath", certainty: "canonical", z1: true, label: "Magdelena mates", note: "First mate Rombeau and second mate Paul Jarden rise together under Chris aboard Magdelena (Ch. 10, p. 106)." },
    { from: "jarden", to: "azuka", kind: "liaison", certainty: "canonical", z1: true, label: "proposes (Ch. 13)", note: "Jarden becomes freed Azuka’s lover and asks Chris’s permission to marry her aboard Rosa (Ch. 11, p. 118; Ch. 13, p. 131)." },
    { from: "azuka", to: "willy", kind: "liaison", certainty: "canonical", z1: true, label: "three-man triangle", note: "Azuka admits on Rosa’s moonless quarterdeck that she sleeps with Willy alongside Jarden and Chris (Ch. 15, pp. 146–148)." },
    { from: "willy", to: "michet", kind: "bond", certainty: "canonical", z1: true, label: "Rosa hold", note: "Both sail aboard prize ship Rosa before Chris murders mutineer Michet with a handspike (Ch. 12–13, pp. 121–133)." },
    { from: "bouton", to: "boucher", kind: "oath", certainty: "canonical", z1: true, label: "distinct mates", note: "Proven two separate men off Callao: Bouton stands on deck with Chris while Boucher runs the lower gun deck (Ch. 32, p. 295)." },
    { from: "boucher", to: "redjack", kind: "oath", certainty: "canonical", z1: true, label: "Sabina officers", note: "Boucher (2nd mate) and Red Jack (quartermaster) serve together in Sabina’s officer roster (Ch. 28, p. 266)." },
    { from: "redjack", to: "ben", kind: "bond", certainty: "canonical", z1: true, label: "New Ark shipmates", note: "Old shipmates from New Ark and Windward who sign on Castillo Blanco together; Red Jack vows vengeance when Ben is strangled (Ch. 19–20)." },
    { from: "ben", to: "pete", kind: "bond", certainty: "canonical", z1: true, label: "stowaway victims", note: "Pete admires the clean neck-break on Ben Benson’s corpse before Jaime strangles Pete himself at Cow Island (Ch. 20, 22–23)." },
    { from: "mahu", to: "bigneed", kind: "oath", certainty: "canonical", z1: true, label: "freed Ch. 6 bloc", note: "Secretly unchained together by Chris on Duquesa de Corruna to anchor his starboard watch and later Sabina’s inner crew (Ch. 6, 28)." },
    { from: "bigneed", to: "oleary", kind: "oath", certainty: "canonical", z1: true, label: "Sabina crew", note: "Both serve on Chris’s flagship Sabina through Maracaibo and the Pacific preparations (Ch. 28, p. 266)." },
    { from: "oleary", to: "hoodahs", kind: "oath", certainty: "canonical", z1: true, label: "Pacific crew", note: "Fiddler O’Leary (Pat the Rat) and Moskito scout Hoodahs sail together aboard Sabina past Magellan (Ch. 31, pp. 289–291)." },
    { from: "rombeau", to: "bouton", kind: "oath", certainty: "canonical", z1: true, label: "Castillo Blanco", note: "Rombeau captures Castillo Blanco and promotes Bouton to first mate under Chris (Ch. 15, 17)." },
    { from: "bouton", to: "mahu", kind: "oath", certainty: "canonical", z1: true, label: "galley & deck", note: "Bouton runs deck watches while Mahu cooks lobsters and turtle below decks on Vincente and Sabina (Ch. 22, p. 207)." },

    // Band 4 (fleet) planar backbone (z1)
    { from: "burt", to: "ogeron", kind: "patronage", certainty: "canonical", z1: true, label: "corrupt gold split", note: "Historical Tortuga Governor d’Ogeron splits pirate gold with Capt. Burt while Burt cheats him (Ch. 21, p. 201)." },
    { from: "ogeron", to: "harker", kind: "bond", certainty: "canonical", z1: true, label: "Tortuga fleet", note: "Burt’s confederate captains operate out of Tortuga and Jamaica’s Long Bay (Ch. 21, 24)." },
    { from: "harker", to: "gosling", kind: "oath", certainty: "canonical", z1: true, label: "Burt’s inner four", note: "Harker (Princess) and Gosling (Snow Lady) anchor Burt’s inner circle through Maracaibo and Callao (Ch. 27, 31)." },
    { from: "lesage", to: "valentin", kind: "patronage", certainty: "canonical", z1: true, label: "former master · bounty", note: "Abusive former engagé master on Hispaniola who later places 100 pieces of eight dead or alive on Valentin’s head (Ch. 8, 21)." },
    { from: "valentin", to: "melind", kind: "bond", certainty: "canonical", z1: true, label: "Hispaniola bush", note: "French buccaneers on western Hispaniola who shelter marooned Chris before the San Domingo raid (Ch. 8–9)." },
    { from: "melind", to: "gagne", kind: "bond", certainty: "canonical", z1: true, label: "twenty-pace duel", note: "Melind counts twenty paces as second when bully Gagne forces Chris into a fatal musket duel (Ch. 8, pp. 89–93)." },
    { from: "dobkin", to: "cox", kind: "oath", certainty: "canonical", z1: true, label: "Santa Maria split", note: "Dobkin leads Cox, Isham, and Ogg away from Burt toward Panama at Santa Maria (Ch. 26, pp. 252–254)." },
    { from: "cox", to: "pinkie", kind: "patronage", certainty: "canonical", z1: true, label: "Kuna guides", note: "Capt. Cox brokers Kuna scouts including albino guide Pinkie for the Portobello march (Ch. 25, pp. 235–240)." },
    { from: "pinkie", to: "yancy", kind: "bond", certainty: "canonical", z1: true, label: "pirate rivals", note: "Contrasting fates around Chris’s command: Yancy dies in Ch. 10’s beach duel while Pinkie stays in Darien (Ch. 10, 26)." },
    { from: "burt", to: "lesage", kind: "oath", certainty: "canonical", z1: true, label: "betrayed at Río Hato", note: "Burt makes Lesage captain of Windward; Lesage misses Portobello yet arrives with four ships to massacre Burt’s Río Hato camp (Ch. 19, 33)." },
    { from: "lesage", to: "dobkin", kind: "bond", certainty: "canonical", z1: true, label: "fractured fleet", note: "Both disrupt Burt’s campaigns: Dobkin splits the fleet in Darien while Lesage destroys it at Río Hato (Ch. 26, 33)." },

    // High-signal cross-band, false-belief, murder, and disputed overlays (zoom >= 1.5 + presets!)
    { from: "chris", to: "estrellita", kind: "identity", certainty: "false-belief", z1: false, label: "mistakes Sabina for (Ch. 10–18)", note: "Mistaken recognition across Ch. 10–18: Chris assumes disguised Sabina on Magdelena is maid Estrellita until Ch. 18 (p. 176) exposes Estrellita’s soft hands." },
    { from: "chris", to: "burt", kind: "patronage", certainty: "canonical", z1: false, label: "mentor, maroons & maps", note: "Burt captures Chris’s brig, maroons him, allies with him for Portobello and Maracaibo, and dies gifting him Pearl Coast maps (Ch. 3–33)." },
    { from: "chris", to: "azuka", kind: "patronage", certainty: "canonical", z1: false, label: "writes French freedom", note: "Chris forces Vanderhorst to sell Azuka for one doubloon, writes her French manumission himself, and grieves her Callao death (Ch. 11, 33)." },
    { from: "chris", to: "michet", kind: "bond", certainty: "canonical", z1: false, label: "handspike murder", note: "Chris murders Michet with a handspike during a post-battle handshake—the exact killing confessed to the Saturday penitent (Preface, Ch. 13)." },
    { from: "chris", to: "gagne", kind: "bond", certainty: "canonical", z1: false, label: "duel killing", note: "Chris shoots Gagne dead at twenty paces on Hispaniola using his father’s Mafia counter-bluff (Ch. 8, pp. 89–93)." },
    { from: "chris", to: "yancy", kind: "bond", certainty: "canonical", z1: false, label: "cutlass killing", note: "Chris distracts Yancy with thrown coins and kills him on a beach to secure Magdelena’s command (Ch. 10, pp. 107–109)." },
    { from: "chris", to: "mahu", kind: "patronage", certainty: "canonical", z1: false, label: "frees Ch. 6 · Puntarenas", note: "Secretly unchained by Chris on New Ark, Mahu becomes Sabina’s cook and rejoins Chris alive at Puntarenas (Ch. 6, 34)." },
    { from: "chris", to: "hoodahs", kind: "patronage", certainty: "canonical", z1: false, label: "‘North, Chris’", note: "Freed from a Maracaibo inn, Hoodahs inexplicably greets disguised ‘Señor de Messina’ as ‘Chris’ and saves him from the ambush trench (Ch. 29)." },
    { from: "chris", to: "pinkie", kind: "liaison", certainty: "canonical", z1: false, label: "two kisses · barred", note: "Chris gives Pinkie a gold cross and kisses her twice; Novia refuses to let Pinkie board Sabina at Santa Maria (Ch. 25, 28)." },
    { from: "chris", to: "scully", kind: "professed", certainty: "canonical", z1: false, label: "ordained at 26", note: "Bishop Scully ordains Chris at twenty-six and assigns him from Saint Teresa’s to Holy Family (Ch. 14, 22)." },
    { from: "chris", to: "wahl", kind: "professed", certainty: "canonical", z1: false, label: "Scotch after Callao", note: "Chris becomes pastor of Holy Family beside emeritus Fr. Wahl and breaks off writing Ch. 32 to share Scotch with him (Ch. 20, 32)." },
    { from: "lesage", to: "azuka", kind: "patronage", certainty: "canonical", z1: false, label: "buys · teaches ‘rital’", note: "Lesage buys Azuka at Port Royal and teaches her French including 20th-century slang ‘rital’ (Ch. 7, 13); how she reached Vanderhorst stays unknown." },
    { from: "vanderhorst", to: "azuka", kind: "patronage", certainty: "canonical", z1: false, label: "kitchen slave", note: "Keeps Azuka in his Virgin Gorda kitchen until armed pirates coerce a one-doubloon bill of sale (Ch. 11, pp. 114–117)." },
    { from: "jaime", to: "ben", kind: "bond", certainty: "canonical", z1: false, label: "strangles (Ch. 20)", note: "First named victim of stowaway Jaime Guzmán aboard Castillo Blanco (Ch. 20, p. 189)." },
    { from: "jaime", to: "pete", kind: "bond", certainty: "canonical", z1: false, label: "strangles (Ch. 23)", note: "Jaime strangles Pete the Hangman at Cow Island before Castillo Blanco burns (Ch. 23, p. 220)." },
    { from: "jarden", to: "dobkin", kind: "oath", certainty: "canonical", z1: false, label: "joins breakaway", note: "Paul Jarden leaves Chris and Burt at Santa Maria to march toward Panama under Dobkin (Ch. 26, p. 253)." },
    { from: "ignacio", to: "novia", kind: "oath", certainty: "canonical", z1: false, label: "hired to guard", note: "Hired in Veracruz to protect pregnant Sabina, who immediately remarks how closely Ignacio resembles an older Chris (Ch. 34, pp. 310–311)." },
    // Contested secondary hypotheses (strictly tagged disputed!)
    { from: "burt", to: "dad", kind: "counterpart", certainty: "disputed", z1: false, label: "father theory? (disputed)", note: "Contested reader theory (Urth #5248) weighing Capt. Burt as Chris’s father; rebutted via height, New Jersey, and grocer-son clues." },
    { from: "lesage", to: "dad", kind: "counterpart", certainty: "disputed", z1: false, label: "wiseguy theory? (disputed)", note: "Contested reader theory (Contastorie) linking Lesage’s ‘rital’ slang and name (‘le sage’) to Chris’s Sicilian-American father; unproven." },
    { from: "ignacio", to: "valentin", kind: "substitution", certainty: "disputed", z1: false, label: "cave killer? (disputed)", note: "Contested reader debate (Urth #5248) weighing Lesage, Ignacio, or suicide for Valentin’s Ch. 21 cave death beside Chris’s empty musket; unsettled." },
  ];

  // Add secondary refs for disputed theories onto vignettes so every source is cited
  const secRefs = st.refs([CITE.URTH_5248, CITE.CONTASTORIE, CITE.CROOKALL]);

  let laneCounter = 0;
  const edges = EDGE_SPECS.map((e) => {
    const isZ1 = Boolean(e.z1);
    const via = routeGutterVia(e.from, e.to, laneCounter++, isZ1);
    const nFrom = nodeById.get(e.from);
    const nTo = nodeById.get(e.to);
    const isCrossRow = e.kind === "identity" && Math.abs(nFrom.at[1] - nTo.at[1]) > 24;
    return {
      from: e.from,
      to: e.to,
      kind: e.kind,
      certainty: e.certainty,
      ...(!isZ1 ? { layer: "overlay", minZoom: 1.5 } : {}),
      ...(isCrossRow ? { crossRow: true } : {}),
      ...(via ? { via } : {}),
      label: curly(e.label),
      note: curly(e.note),
    };
  });
  edges.sort((a, b) => (a.minZoom ?? 1) - (b.minZoom ?? 1));

  const dynEras = [
    { id: "e1", order: 1, label: "Boyhood & abbey", dates: "Ch. 1", note: "New Jersey casino roots, Havana, and Our Lady of Bethlehem." },
    { id: "e2", order: 2, label: "Santa Charita & Coruña", dates: "Ch. 2–5", note: "Señor, Capt. Burt on Macérer, Sabina and Estrellita in Coruña." },
    { id: "e3", order: 3, label: "New Ark & Port Royal", dates: "Ch. 6–7", note: "Mahu, Big Ned, Red Jack, Ben Benson, Lesage, and Azuka." },
    { id: "e4", order: 4, label: "Hispaniola & Magdelena", dates: "Ch. 8–11", note: "Valentin, Melind, Gagne, Yancy, Rombeau, Jarden, and Vanderhorst." },
    { id: "e5", order: 5, label: "Rosa & Castillo Blanco", dates: "Ch. 12–19", note: "Willy, Michet, Don José, Pilar, Ojeda, Estrellita’s hands unmasking." },
    { id: "e6", order: 6, label: "Tortuga & Cow Island", dates: "Ch. 20–23", note: "Gov. d’Ogeron, Valentin’s cave, Vincente, and Jaime’s five victims." },
    { id: "e7", order: 7, label: "Spanish Main & Pacific", dates: "Ch. 24–33", note: "Harker, Gosling, Dobkin, Cox, Pinkie, Hoodahs, Callao, and Río Hato." },
    { id: "e8", order: 8, label: "Modern parishes", dates: "Preface, Ch. 14–32", note: "Bishop Scully, Fr. Houdek, Fr. Phil, Fr. Wahl, and the Saturday penitent." },
    { id: "e9", order: 9, label: "Veracruz & open return", dates: "Ch. 34", note: "Veracruz wedding, Ignacio’s chicken admission, and the Miami flight." },
  ];

  const dynPresets = [
    { id: "kin", label: "Kinship & childless unions", mode: "atlas", edgeLens: "blood", note: "Isolates Chris’s father and the two childless narrated marriages (Jaime + Sabina; Chris + Sabina)." },
    { id: "masks", label: "Coruña masks & captives", mode: "panel", panelId: "coruna", showForms: true, note: "Focuses on Sabina Guzmán, Estrellita’s Señora guise (never merged), Jaime, Don José, Pilar, and Ojeda." },
    { id: "parishes", label: "Abbey & modern parishes", mode: "panel", panelId: "parish", showForms: true, note: "Shows Chris’s four forms alongside Brother Ignacio, his abbey teachers, Bishop Scully, Fr. Houdek, Fr. Phil, and Fr. Wahl." },
    { id: "crew", label: "Magdelena & Sabina crew", mode: "panel", panelId: "crew", note: "Maps Rombeau, Paul Jarden, Azuka, Willy, Michet, distinct mates Bouton and Boucher, Red Jack, Mahu, Big Ned, O’Leary, and Hoodahs." },
    { id: "fleet", label: "Burt’s fleet & rivals", mode: "panel", panelId: "fleet", note: "Maps Burt, Lesage, Valentin, Melind, Gov. d’Ogeron, Harker, Gosling, breakaway Dobkin and Cox, and Pinkie." },
    { id: "contested", label: "Disputed identities & killers", mode: "atlas", edgeLens: "ontological", note: "Highlights Chris’s false belief over Estrellita, his open plan to become Ignacio, and contested Urth #5248 / Contastorie theories." },
  ];

  const vignettes = [
    {
      name: "Masks and likeness clues",
      note: "Sabina and Estrellita never merge (false-belief Ch. 10–18); Brother Ignacio stays distinct from Father Chris’s four forms while watches, height, paid chicken, and ‘rital’ frame the time-seam.",
      locator: "Ch. 1, 13, 18 & 34",
      refs: st.refs([CITE.CH01, CITE.CH13, CITE.CH18, CITE.CH34]),
      marks: [
        { path: "M 92 31 L 102 31 L 108 37 L 108 45 L 102 51 L 92 51 L 86 45 L 86 37 Z M 97 41 L 97 34 M 97 41 L 103 43", stroke: "#9c3543", weight: 1.3 },
        { text: "46 real cast · masks kept separate", at: [232, 45], size: 11, italic: true, fill: "#6e4e3a" },
      ],
    },
    {
      name: "Contested readings isolated",
      note: "Secondary conjectures (Burt or Lesage as Chris’s father; Valentin’s cave killer) remain off the narrated layer and explicitly marked disputed.",
      locator: "Urth #5248 · Contastorie · Crookall",
      refs: secRefs,
      marks: [
        { path: "M 1304 31 L 1324 31 L 1314 51 Z", stroke: "#b57d18", weight: 1.3 },
        { text: "Disputed theories isolated", at: [1192, 45], size: 11, italic: true, fill: "#6e4e3a" },
      ],
    },
  ];

  const geography = {
    chart: "genealogy",
    brief: BRIEF,
    cartouche: [700, 40],
    note: "Forty-six named figures from Pirate Freedom across four bands and nine reading eras. Chris’s four roles live on his card without collapsing Brother Ignacio; Sabina Guzmán and Estrellita never merge; both marriages keep reported children separate; and contested Urth #5248 and Contastorie hypotheses stay isolated.",
    sources: st.list,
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

  const bookSt = sourceTable();
  const nodeNameById = new Map(rawNodes.map((n) => [n.id, n.name]));
  const guideRoute = (name, time, note, idsList, srcs) => ({
    name: curly(name),
    time: curly(time),
    note: curly(note),
    stops: idsList.map((id) => nodeNameById.get(id)),
    refs: bookSt.refs(srcs),
  });
  const guideBook = {
    title: TITLE,
    series: TITLE,
    limits: "All forty-six cards represent named human figures from Gene Wolfe’s Pirate Freedom (Tor Books, 2007). Sabina Guzmán and Estrellita remain separate people; Father Chris’s planned crossing as Brother Ignacio ends unnarrated on the Miami flight; and neither marriage union attaches an unconfirmed child.",
    sources: bookSt.list,
    routes: [
      guideRoute(
        "Abbey, Parishes & Open Ignacio Plan",
        "Preface, Ch. 1, 14, 20–22 & 34",
        "Traces Chris’s Sicilian-American father, the Abbot, abbey teachers Fr. Luis and Fr. Patrizio, modern parish clergy Bishop Scully, Fr. Houdek, Fr. Phil, and Fr. Wahl, and silent Brother Ignacio without closing the return loop.",
        ["dad", "abbot", "luis", "patrizio", "chris", "ignacio", "scully", "houdek", "phil", "wahl", "penitent"],
        [CITE.PREFACE, CITE.CH01, CITE.CH14, CITE.CH20, CITE.CH21, CITE.CH22, CITE.CH34]
      ),
      guideRoute(
        "Coruña Swap, Castillo Blanco & Veracruz",
        "Ch. 4, 10, 15–19, 23 & 34",
        "Follows how Señor’s parrot errand links Sabina Guzmán (Novia), abusive stowaway Jaime Guzmán, maid Estrellita, Don José, candid passenger Pilar, and Capt. Carlos Ojeda across the Ch. 18 unmasking and Cow Island fire.",
        ["senor", "novia", "jaime", "estrellita", "jose", "pilar", "ojeda", "alvarez", "vanderhorst"],
        [CITE.CH04, CITE.CH10, CITE.CH15, CITE.CH16, CITE.CH17, CITE.CH18, CITE.CH19, CITE.CH23, CITE.CH34]
      ),
      guideRoute(
        "Magdelena & Sabina Crew",
        "Preface & Ch. 6–34",
        "Tracks officers and freed hands across New Ark, Magdelena, Rosa, Castillo Blanco, and Santa Sabina de Roma—including Azuka, Mzwilili (Willy), murdered mutineer Michet, distinct mates Bouton and Boucher, Mahu, Big Ned, O’Leary, and Hoodahs.",
        ["rombeau", "jarden", "azuka", "willy", "michet", "bouton", "boucher", "redjack", "ben", "pete", "mahu", "bigneed", "oleary", "hoodahs"],
        [CITE.PREFACE, CITE.CH06, CITE.CH10, CITE.CH12, CITE.CH13, CITE.CH15, CITE.CH20, CITE.CH26, CITE.CH29, CITE.CH32, CITE.CH33, CITE.CH34]
      ),
      guideRoute(
        "Captain Burt’s Fleet, Buccaneers & Rivals",
        "Ch. 3, 5, 7–10, 19, 21 & 24–33",
        "Maps Capt. Abraham Burt’s allies and rivals across Tortuga, Hispaniola, Darien, and Río Hato: Gov. d’Ogeron, Hal Harker, Gosling, Capt. Lesage, Valentin, Melind, Gagne, breakaway Dobkin and Cox, Pinkie, and Yancy.",
        ["burt", "ogeron", "harker", "gosling", "lesage", "valentin", "melind", "gagne", "dobkin", "cox", "pinkie", "yancy"],
        [CITE.CH03, CITE.CH05, CITE.CH07, CITE.CH08, CITE.CH10, CITE.CH21, CITE.CH24, CITE.CH25, CITE.CH26, CITE.CH27, CITE.CH33]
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
