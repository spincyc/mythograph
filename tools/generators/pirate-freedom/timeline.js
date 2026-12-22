// Sheet 3: pirate-freedom-timeline (Two Centuries & an Open Return)
// Built 100% from Stage 1–2 cold-room Triple Sequence covering all 36 units (Preface, Ch. 1–34, Glossary).
// Features 37 balanced events across 3 tracks (including Preface & modern parish writing sessions),
// 15 cross-chapter links, an explicitly open top return-loop highway (closedLoop: false),
// and 8 companion routes with 100% unique route-perspective prose (0% duplication).
"use strict";

const path = require("path");
const { weigh } = require("../../kit/write");
const { DATA, BRIEF, TITLE, AUTHOR, CATEGORY, CITE, writeJSON, writeStage, curly, sourceTable } = require("./common");

function buildTimeline() {
  const dir = path.join(DATA, "pirate-freedom-timeline");
  const st = sourceTable();

  const tracks = [
    { id: "modern-frame", label: "21st-c. frame & Ignacio", sublabel: "Monastery · Parishes · Miami", kind: "world", tint: "#9c3543" },
    { id: "voyages-fleet", label: "Ships, raids & Pacific", sublabel: "Havana · Main · Callao", kind: "realm", tint: "#286d8a" },
    { id: "households-masks", label: "Households, masks & crew", sublabel: "Coruña · Azuka · Veracruz", kind: "realm", tint: "#2b7a57" },
  ];

  // Five well-proportioned segments with two // era breaks (21st-c. boyhood // 17th-c. career // modern confession)
  // Segment 3 (Ch. 9–23, 11 events) gets expanded breathing room while trimming Segment 1 & Segment 5 slack.
  const scale = {
    unit: "era",
    xLeft: 164,
    xRight: 1368,
    breakGap: 18,
    segments: [
      { id: "boyhood-cuba", t0: 0, t1: 100, weight: 1.15, mode: "linear", breakAfter: true },
      { id: "brig-to-marooned", t0: 100, t1: 200, weight: 1.80, mode: "linear" },
      { id: "magdelena-galley", t0: 200, t1: 300, weight: 2.90, mode: "linear" },
      { id: "main-to-veracruz", t0: 300, t1: 400, weight: 2.25, mode: "linear", breakAfter: true },
      { id: "parishes-miami", t0: 400, t1: 500, weight: 1.90, mode: "linear" },
    ],
  };

  const axis = {
    ticks: [
      { t: 12, segment: "boyhood-cuba", label: "21st-c. Cuba", major: true },
      { t: 112, segment: "brig-to-marooned", label: "Arrival", major: true },
      { t: 212, segment: "magdelena-galley", label: "Captain", major: true },
      { t: 312, segment: "main-to-veracruz", label: "Fleet & Pacific", major: true },
      { t: 412, segment: "parishes-miami", label: "Modern parishes", major: true },
    ],
  };

  const rawEvents = [
    // Segment 1: 21st-century boyhood & abbey (t: 0..100)
    { id: "pf-nj-cuba", name: "Casino move from Jersey", track: "modern-frame", t: 10, readingOrder: 2, date: "Boyhood", axisLabel: "Boyhood", kind: "milestone", actors: ["chris"], locator: "Ch. 1, p. 18", sources: [CITE.CH01],
      note: "Engineered tall for a Sicilian-American casino operator, ten-year-old Chris leaves New Jersey for post-communist Havana and boards at the abbey." },
    { id: "pf-summers-recall", name: "The summers never came", track: "households-masks", t: 30, readingOrder: 3, date: "Ch. 1 correction", axisLabel: "Memory check", kind: "revelation", actors: ["chris"], locator: "Ch. 1, p. 18", sources: [CITE.CH01],
      note: "Father Chris interrupts his boyhood account to admit his father paid roughly fifty thousand and never fetched him once boarding closed." },
    { id: "pf-monastery", name: "Watches and Ignacio", track: "modern-frame", t: 46, offset: [0, -22], readingOrder: 4, date: "Novitiate", axisLabel: "Novitiate", major: true, kind: "milestone", actors: ["chris", "ignacio"], locator: "Ch. 1, pp. 18–20; Glossary, p. 318", sources: [CITE.CH01, CITE.GLOSSARY],
      note: "Wristwatches vanish, Fr. Patrizio disappears, and Mass turns Latin while Chris herds pigs and weeds beside silent Brother Ignacio." },
    { id: "pf-abbot-gate", name: "Abbot and the gate", track: "modern-frame", t: 84, offset: [0, 22], readingOrder: 5, date: "Departure", axisLabel: "The gate", kind: "milestone", actors: ["chris", "ignacio"], locator: "Ch. 1, pp. 20–21", sources: [CITE.CH01],
      note: "Refusing solemn vows, Chris asks the Abbot to leave at once; Brother Ignacio walks him to the gate weeping silently." },

    // Segment 2: Colonial Havana, Coruña, New Ark, Port Royal, Hispaniola (t: 100..200)
    { id: "pf-gate-slip", name: "Colonial Havana and roast chicken", track: "voyages-fleet", t: 108, readingOrder: 6, date: "Late 17th century", axisLabel: "Ch. 1–2", major: true, kind: "jump", certainty: "inferred", actors: ["chris"], locator: "Ch. 1–2 · outside the monastery", sources: [CITE.CH01, CITE.CH02],
      note: "Finding a walled colonial port whose priests still recognize the abbey, Chris steals a market roast chicken and signs aboard Santa Charita." },
    { id: "pf-veracruz-burt", name: "Veracruz pier and Macérer", track: "voyages-fleet", t: 126, readingOrder: 7, date: "Ch. 3", axisLabel: "Ch. 3", kind: "milestone", certainty: "inferred", actors: ["chris", "burt"], locator: "Ch. 3, pp. 33–41", sources: [CITE.CH03],
      note: "Taught navigation by Señor, Chris meets Capt. Bram Burt of Macérer and unwittingly divulges Veracruz fort guns, silver mules, and Santa Lucía." },
    { id: "pf-spain-estrellita", name: "Parrots and Estrellita in Coruña", track: "households-masks", t: 136, readingOrder: 8, date: "Ch. 4", axisLabel: "Ch. 4", kind: "milestone", certainty: "inferred", actors: ["chris", "novia"], locator: "Ch. 4, pp. 43–50", sources: [CITE.CH04],
      note: "Delivering Señor’s parrots to Sabina’s house in Coruña, Chris borrows a priest’s guitar to court maid Estrellita." },
    { id: "pf-burt-captures", name: "Macérer renames Santa Charita", track: "voyages-fleet", t: 152, readingOrder: 9, date: "Ch. 5", axisLabel: "Ch. 5", major: true, kind: "battle", certainty: "inferred", actors: ["chris", "burt"], locator: "Ch. 5, pp. 51–58", sources: [CITE.CH05],
      note: "Burt’s Macérer captures Santa Charita, sets Señor adrift, renames the brig Weald, and hints at two buried Surrey treasure islands." },
    { id: "pf-new-ark", name: "Logbook date and Mahu freed", track: "households-masks", t: 162, readingOrder: 10, date: "Ch. 6", axisLabel: "Ch. 6", kind: "revelation", certainty: "inferred", actors: ["chris", "azuka", "lesage"], locator: "Ch. 6, pp. 61–69", sources: [CITE.CH06],
      note: "Commanding slaver Duquesa de Corruna (New Ark), Chris reads a 17th-century logbook date and secretly unchains Mahu and Big Ned; Lesage takes Azuka." },
    { id: "pf-prize", name: "Port Royal auction and J-I-B sail", track: "households-masks", t: 180, readingOrder: 11, date: "Ch. 7", axisLabel: "Ch. 7", kind: "milestone", certainty: "inferred", actors: ["chris", "azuka", "lesage", "burt"], locator: "Ch. 7, pp. 71–78", sources: [CITE.CH07],
      note: "Rationalizing the slave sale (Lesage kills a captive, buys Azuka, hoards pay), Chris buys Windward, sketches a J-I-B sail, and refuses Burt’s articles." },
    { id: "pf-marooned", name: "Valentin and the Gagne duel", track: "voyages-fleet", t: 192, readingOrder: 12, date: "Ch. 7–8", axisLabel: "Ch. 8", kind: "battle", certainty: "inferred", actors: ["chris", "burt", "valentin"], locator: "Ch. 7–8, pp. 78–94", sources: [CITE.CH07, CITE.CH08, CITE.URTH_5248],
      note: "Marooned on Hispaniola, Chris hunts boar with Lesage’s ex-servant Valentin and Francine, leaves his spare musket, and shoots Gagne at twenty paces." },

    // Segment 3: Magdelena, Fat Virgin, Rosa, Castillo Blanco, Tortuga, Cow Island (t: 200..300)
    { id: "pf-tortuga-magdelena", name: "San Domingo and Magdelena", track: "voyages-fleet", t: 206, readingOrder: 13, date: "Ch. 9", axisLabel: "Ch. 9", major: true, kind: "battle", certainty: "inferred", actors: ["chris", "rombeau"], locator: "Ch. 9, pp. 95–100; Glossary, p. 315", sources: [CITE.CH09, CITE.GLOSSARY],
      note: "Surviving a broken Spanish truce, buccaneers raid San Domingo and seize 22-gun Magdelena; Melind dies and a disguised boy whispers Crisóforo." },
    { id: "pf-novia-disguise", name: "Novia’s reveal and Yancy duel", track: "households-masks", t: 214, readingOrder: 14, date: "Ch. 10", axisLabel: "Ch. 10", major: true, kind: "revelation", certainty: "inferred", actors: ["chris", "novia"], locator: "Ch. 10, pp. 101–110", sources: [CITE.CH10],
      note: "Mistaking Sabina for Estrellita, Chris names her Novia, kills rival Yancy with thrown coins, and warns he missed a vital clue at Melind’s burial." },
    { id: "pf-fat-virgin-azuka", name: "Azuka freed on Fat Virgin", track: "households-masks", t: 228, readingOrder: 15, date: "Ch. 11", axisLabel: "Ch. 11", kind: "milestone", certainty: "inferred", actors: ["chris", "azuka", "novia"], locator: "Ch. 11, pp. 111–118", sources: [CITE.CH11],
      note: "Finding Azuka unexplainedly in Vanderhorst’s kitchen, Chris forces a one-doubloon bill of sale at gunpoint, writes her French freedom, and calls himself capo." },
    { id: "pf-michet-murder", name: "Rosa, ‘rital’ and Michet murdered", track: "voyages-fleet", t: 232, readingOrder: 16, date: "Ch. 12–13", axisLabel: "Ch. 12–13", major: true, kind: "death", certainty: "inferred", actors: ["chris", "azuka", "lesage"], locator: "Ch. 12–13, pp. 119–134", sources: [CITE.CH12, CITE.CH13],
      note: "Freeing Willy on Rosa, Chris hears Azuka call him rital (from Lesage) and murders Michet afterward with a handspike while Paul Jarden takes his feet." },
    { id: "pf-burt-cape-horn", name: "Burt’s Cape Horn pact", track: "voyages-fleet", t: 247, readingOrder: 17, date: "Ch. 14", axisLabel: "Ch. 14", kind: "milestone", certainty: "inferred", actors: ["chris", "burt"], locator: "Ch. 14, pp. 135–143", sources: [CITE.CH14],
      note: "Burt lends twelve sailors, mentions Sir George Carteret of Jersey (1664–1680) and Drake a century back, and proposes rounding Cape Horn for Callao." },
    { id: "pf-pilar-testimony", name: "Castillo Blanco and Pilar’s account", track: "households-masks", t: 254, readingOrder: 18, date: "Ch. 15–16", axisLabel: "Ch. 15–16", kind: "revelation", certainty: "inferred", actors: ["chris", "rombeau", "azuka"], locator: "Ch. 15–16, pp. 145–162", sources: [CITE.CH15, CITE.CH16],
      note: "Azuka admits sleeping with Jarden, Willy, and Chris; Rombeau captures Castillo Blanco, where Pilar shatters Don José’s tale of Jaime’s suicide." },
    { id: "pf-novia-reveal", name: "Twin cabinets and soft hands", track: "households-masks", t: 264, readingOrder: 19, date: "Ch. 17–19", axisLabel: "Ch. 17–19", major: true, kind: "revelation", certainty: "inferred", actors: ["chris", "novia"], locator: "Ch. 17–19, pp. 163–188", sources: [CITE.CH17, CITE.CH18, CITE.CH19],
      note: "Chris flushes Estrellita from back-to-back shallow cabinets; her soft hands unmask Sabina (Ch. 18, p. 176), and Estrellita leaves Port Royal with Ojeda." },
    { id: "pf-voice-santa-lucia", name: "Voice of God and Santa Lucía", track: "voyages-fleet", t: 266, readingOrder: 20, date: "Ch. 20", axisLabel: "Ch. 20", kind: "battle", certainty: "inferred", actors: ["chris", "novia"], locator: "Ch. 20, pp. 189–197", sources: [CITE.CH20],
      note: "After Ben Benson is strangled, God’s voice speaks in Chris’s cabin (heard as thunder on deck) and Novia breaks 60-gun Santa Lucía’s foremast main yard." },
    { id: "pf-tortuga-ogeron", name: "Gov. d’Ogeron at Tortuga", track: "voyages-fleet", t: 282, readingOrder: 21, date: "Ch. 21 (1665–75)", axisLabel: "Ch. 21", kind: "milestone", certainty: "inferred", actors: ["chris", "rombeau"], locator: "Ch. 21, pp. 199–203", sources: [CITE.CH21],
      note: "Governor Bertrand d’Ogeron contradicts himself on his mother, reveals Burt’s corrupt gold split, and mentions Capt. Lesage’s Bretagne and bounty on Valentin." },
    { id: "pf-valentin-dead", name: "Valentin and empty musket", track: "modern-frame", t: 288, readingOrder: 22, date: "Ch. 21 return", axisLabel: "Ch. 21 · Cave", kind: "death", certainty: "disputed", actors: ["chris", "valentin", "lesage", "ignacio"], locator: "Ch. 21, pp. 204–205", sources: [CITE.CH21, CITE.URTH_5248, CITE.GOODBYE_OLD_BUDDY],
      note: "Chris finds Valentin and Francine desiccated, shot once each, with his gifted musket present and empty—leaving Lesage, Ignacio, or suicide unsettled." },
    { id: "pf-cow-island-fire", name: "Vincente seized and Jaime’s fire", track: "voyages-fleet", t: 293, readingOrder: 23, date: "Ch. 22–23", axisLabel: "Ch. 22–23", kind: "death", certainty: "inferred", actors: ["chris", "novia", "rombeau"], locator: "Ch. 22–23, pp. 207–222", sources: [CITE.CH22, CITE.CH23],
      note: "Novia boards San Vincente first with her Port Royal dagger; at Cow Island stowaway Jaime strangles Don José and Pete before Castillo Blanco burns." },

    // Segment 4: Long Bay, Portobello, Santa Maria, Maracaibo, Pacific, Veracruz (t: 300..400)
    { id: "pf-portobello", name: "Pearls, Portobello and Santa Maria", track: "voyages-fleet", t: 318, offset: [0, -24], readingOrder: 24, date: "Ch. 24–26", axisLabel: "Ch. 24–26", kind: "battle", certainty: "inferred", actors: ["chris", "burt", "rombeau"], locator: "Ch. 24–26, pp. 223–254", sources: [CITE.CH24, CITE.CH25, CITE.CH26],
      note: "Renaming Vincente as Sabina at Nicaragua’s Pearls (without Lesage), Burt takes Portobello; past 1976 Lake Bayana, Willy drowns and Dobkin splits off." },
    { id: "pf-novia-council", name: "Novia’s three points and Dobkin slip", track: "households-masks", t: 322, readingOrder: 25, date: "Ch. 27", axisLabel: "Ch. 27", kind: "revelation", certainty: "inferred", actors: ["chris", "novia", "burt"], locator: "Ch. 27, pp. 255–261", sources: [CITE.CH27],
      note: "Burt contradicts Ch. 24 on Dobkin’s Maracaibo vote while Harker stays silent; Novia argues three points and suspects absent Lesage." },
    { id: "pf-hoodahs-bluff", name: "Curaçao, Hoodahs and fort bluff", track: "households-masks", t: 334, readingOrder: 26, date: "Ch. 28–29 (~1688+)", axisLabel: "Ch. 28–29", kind: "milestone", certainty: "inferred", actors: ["chris", "hoodahs"], locator: "Ch. 28–29, pp. 263–275", sources: [CITE.CH28, CITE.CH29],
      note: "From Curaçao Chris scouts Pigeon Island as Señor de Messina; Moskito castaway Hoodahs greets him unprompted as Chris and exposes a camouflaged trench." },
    { id: "pf-maracaibo", name: "Sack of Maracaibo", track: "voyages-fleet", t: 338, offset: [0, 26], readingOrder: 27, date: "Ch. 30", axisLabel: "Ch. 30", kind: "battle", certainty: "inferred", actors: ["chris", "burt", "hoodahs"], locator: "Ch. 30, pp. 277–285", sources: [CITE.CH30],
      note: "Routing General Sanchez, Burt’s fleet hauls Maracaibo gold and two prizes while Hoodahs vanishes near his former master’s butchered sons." },
    { id: "pf-callao-fight", name: "Callao fight and Azuka’s death", track: "voyages-fleet", t: 368, offset: [0, -24], readingOrder: 28, date: "Ch. 31–33", axisLabel: "Ch. 31–32", major: true, kind: "battle", certainty: "inferred", actors: ["chris", "burt", "azuka"], locator: "Ch. 31–33, pp. 287–299", sources: [CITE.CH31, CITE.CH32, CITE.CH33, CITE.GLOSSARY],
      note: "Weald sails early; seven ships muster at Nicaragua’s Pearls, round Magellan to the Saddle Islands, and fight San Felipo, Socorro, and Zumaya; Azuka dies." },
    { id: "pf-rio-hato", name: "Río Hato massacre and Burt’s maps", track: "voyages-fleet", t: 386, offset: [0, 26], readingOrder: 29, date: "Ch. 33 (post-1671)", axisLabel: "Ch. 33", major: true, kind: "death", certainty: "inferred", actors: ["chris", "burt", "lesage"], locator: "Ch. 33–34, pp. 300–306", sources: [CITE.CH33, CITE.CH34],
      note: "Lesage arrives with four ships despite missing Portobello, slaughters camp for Peruvian gold, and mortally wounds Burt, who smiles and gifts his Pearl maps." },
    { id: "pf-veracruz-wedding", name: "Puntarenas, Managua and wedding", track: "households-masks", t: 390, readingOrder: 30, date: "Ch. 34", axisLabel: "Ch. 34 · Vows", major: true, kind: "milestone", certainty: "inferred", actors: ["chris", "novia"], locator: "Ch. 34, pp. 307–310", sources: [CITE.CH34],
      note: "Reuniting with Mahu in Puntarenas, Chris rides north through Managua, marries pregnant Sabina in Veracruz, and plans a solo run for Burt’s hoard." },
    { id: "pf-ignacio-guards", name: "Ignacio’s chicken and likeness", track: "modern-frame", t: 395, readingOrder: 31, date: "Ch. 34 · Veracruz", axisLabel: "Veracruz", major: true, kind: "paradox", certainty: "inferred", actors: ["chris", "ignacio", "novia"], locator: "Ch. 34, pp. 309–311", sources: [CITE.CH34],
      note: "Hired to guard Sabina, Ignacio admits paying for Chris’s stolen Havana chicken and says ‘And the baby’s’; Sabina remarks Ignacio wears Chris’s face." },

    // Segment 5: Modern rescue, parishes, Preface & Miami flight (t: 400..500)
    { id: "pf-gulf-return", name: "Hurricane wreck and weather radio", track: "voyages-fleet", t: 409, readingOrder: 32, date: "Modern era", axisLabel: "Gulf wreck", major: true, kind: "jump", actors: ["chris"], locator: "Ch. 34, pp. 311–312", sources: [CITE.CH34],
      note: "Five days out alone for Burt’s Pearl Coast hoard, Chris wrecks in a hurricane and is pulled aboard by Mexican fishermen with a weather radio." },
    { id: "pf-seminary", name: "Seminary and Saint Teresa’s", track: "households-masks", t: 420, readingOrder: 33, date: "Ordained age 26", axisLabel: "Saint Teresa’s", kind: "milestone", actors: ["chris"], locator: "Ch. 10, p. 108; Ch. 14, p. 139; Ch. 34, p. 312", sources: [CITE.CH10, CITE.CH14, CITE.CH34],
      note: "Crossing from Mexico to the US, Chris passes an FBI check, is ordained under Bishop Scully, and runs Saint Teresa’s Youth Center beside Fr. Phil." },
    { id: "pf-preface", name: "Preface: Saturday penitent", track: "modern-frame", t: 426, offset: [0, -24], readingOrder: 1, date: "Writing opens", axisLabel: "Preface", major: true, kind: "revelation", actors: ["chris"], locator: "Preface, pp. 13–15; Ch. 2, p. 29", sources: [CITE.PREFACE, CITE.CH02],
      note: "Over ice water Father Chris confesses a shipboard handshake murder (Michet) to a Saturday visitor and begins writing after Youth Center evenings." },
    { id: "pf-scully-study", name: "Scully’s study and parish slip", track: "modern-frame", t: 450, offset: [0, 26], readingOrder: 34, date: "Ch. 14–22 frame", axisLabel: "Parishes", kind: "revelation", actors: ["chris"], locator: "Ch. 14, p. 139; Ch. 20, p. 191; Ch. 21, p. 205; Ch. 22, p. 209", sources: [CITE.CH14, CITE.CH15, CITE.CH20, CITE.CH21, CITE.CH22],
      note: "Told at twenty-eight he will get a parish, Chris transfers from Saint Teresa’s to Fr. Wahl’s parish—calling it Our Lady of Bethlehem before Holy Family." },
    { id: "pf-capt-cos-web", name: "‘Capt. Cos’ online and Wahl’s Scotch", track: "households-masks", t: 465, readingOrder: 35, date: "Ch. 24–32 frame", axisLabel: "Capt. Cos", kind: "revelation", actors: ["chris"], locator: "Ch. 24, p. 225; Ch. 30, p. 285; Ch. 32, p. 298", sources: [CITE.CH24, CITE.CH30, CITE.CH32],
      note: "Finding himself online as Capt. Cos, resisting the monorail to New Jersey, and breaking off Ch. 32 for Scotch with Fr. Wahl, Chris nears departure." },
    { id: "pf-priest-miami", name: "Finished aboard the Miami flight", track: "modern-frame", t: 474, offset: [-8, -24], readingOrder: 36, date: "Flight to Miami", axisLabel: "Miami flight", major: true, kind: "revelation", actors: ["chris", "ignacio"], locator: "Ch. 34, p. 312", sources: [CITE.CH34],
      note: "As Cuban politics shift again, Father Chris finishes his confession aboard a flight to Miami before a Havana connection." },
    { id: "pf-ignacio-plan", name: "Vow casuistry and open return", track: "modern-frame", t: 493, offset: [-12, 26], readingOrder: 37, date: "Prospective", axisLabel: "Open plan", kind: "paradox", certainty: "inferred", actors: ["chris", "ignacio", "novia"], locator: "Ch. 34, p. 312", sources: [CITE.CH34, CITE.CONTASTORIE],
      note: "Excusing his chastity vow as a future oath, Chris plans to enter Our Lady of Bethlehem as Ignacio and rejoin Sabina; the crossing remains unnarrated." },
  ];

  const events = rawEvents.map((e) => ({
    id: e.id,
    name: curly(e.name),
    track: e.track,
    t: e.t,
    ...(e.offset ? { offset: e.offset } : {}),
    readingOrder: e.readingOrder,
    date: curly(e.date),
    axisLabel: curly(e.axisLabel),
    ...(e.major ? { major: true } : {}),
    kind: e.kind,
    ...(e.certainty ? { certainty: e.certainty } : {}),
    books: [TITLE],
    actors: e.actors,
    locator: curly(e.locator),
    refs: st.refs(e.sources),
    note: curly(e.note),
  }));

  const spans = [
    { id: "sp-frame", label: "Abbey boyhood, parish writing & Miami plan", track: "modern-frame", t0: 10, t1: 495, kind: "cycle", books: [TITLE], actors: ["chris", "ignacio"],
      note: "Spans boyhood Havana, Valentin’s cave mystery, modern parish writing at Saint Teresa’s and Holy Family, and the open Miami flight plan." },
    { id: "sp-voyages", label: "17th-century ships, Spanish Main & Callao", track: "voyages-fleet", t0: 105, t1: 414, kind: "voyage", books: [TITLE], actors: ["chris", "burt", "rombeau", "lesage"],
      note: "Brackets 1665–1692 voyages from colonial Havana through San Domingo, Castillo Blanco, Portobello, Maracaibo, Callao, and the Gulf hurricane." },
    { id: "sp-boyhood", label: "Father’s silence", track: "households-masks", t0: 16, t1: 88, kind: "lifespan", books: [TITLE], actors: ["chris"],
      note: "After paying roughly fifty thousand to board Chris, his father never returns once the boarding school closes." },
    { id: "sp-households", label: "Coruña masks, Azuka, Veracruz & modern reckoning", track: "households-masks", t0: 136, t1: 472, kind: "quest", books: [TITLE], actors: ["chris", "novia", "azuka", "hoodahs"],
      note: "Links Sabina and Estrellita’s swap, Azuka’s 27-chapter arc, Hoodahs’s name slip, Veracruz marriage, and Father Chris’s modern web research." },
  ];

  const rawLinks = [
    { from: "pf-nj-cuba", to: "pf-summers-recall", kind: "foreshadow", label: "Memory check", certainty: "canonical", locator: "Ch. 1, p. 18", sources: [CITE.CH01], note: "Father Chris interrupts his own boyhood summary to admit the promised summers stopped." },
    { from: "pf-monastery", to: "pf-gate-slip", kind: "time-jump", label: "Undated seam", certainty: "inferred", locator: "Ch. 1–2, pp. 20–27", sources: [CITE.CH01, CITE.CH02], note: "Watches vanish inside the abbey and colonial Havana awaits outside the gate." },
    { from: "pf-spain-estrellita", to: "pf-novia-disguise", kind: "causal", label: "False belief", certainty: "canonical", locator: "Ch. 4 & 10", sources: [CITE.CH04, CITE.CH10], note: "Courting Estrellita in Coruña causes Chris to misidentify disguised Sabina aboard Magdelena." },
    { from: "pf-pilar-testimony", to: "pf-novia-reveal", kind: "causal", label: "Soft hands", certainty: "canonical", locator: "Ch. 16–18, pp. 157–176", sources: [CITE.CH16, CITE.CH18], note: "Pilar refutes Don José’s tale before twin shallow cabinets and Estrellita’s hands expose Sabina." },
    { from: "pf-prize", to: "pf-fat-virgin-azuka", kind: "causal", label: "Unexplained gap", certainty: "canonical", locator: "Ch. 7 & 11", sources: [CITE.CH07, CITE.CH11], note: "Sold to Lesage at Port Royal, Azuka turns up unexplainedly in Vanderhorst’s kitchen on Virgin Gorda." },
    { from: "pf-preface", to: "pf-michet-murder", kind: "foreshadow", label: "Preface confession", certainty: "canonical", locator: "Preface, pp. 14–15; Ch. 13, pp. 132–133", sources: [CITE.PREFACE, CITE.CH13], note: "The Preface’s shipboard handshake murder with a friend taking feet proves to be Michet and Paul Jarden." },
    { from: "pf-marooned", to: "pf-valentin-dead", kind: "causal", label: "Empty musket", certainty: "disputed", locator: "Ch. 8 & 21, pp. 86–91, 204–205", sources: [CITE.CH08, CITE.CH21, CITE.URTH_5248], note: "Chris’s gifted spare musket lies present and empty beside desiccated Valentin and Francine." },
    { from: "pf-portobello", to: "pf-novia-council", kind: "causal", label: "Vote reversal", certainty: "canonical", locator: "Ch. 24, p. 228; Ch. 27, p. 259", sources: [CITE.CH24, CITE.CH27], note: "Harker reports Dobkin backed Maracaibo in Ch. 24, then stays silent as Burt reverses the vote in Ch. 27." },
    { from: "pf-burt-captures", to: "pf-rio-hato", kind: "foreshadow", label: "Surrey hoard", certainty: "canonical", locator: "Ch. 5, p. 58; Ch. 31, p. 287; Ch. 33, p. 304", sources: [CITE.CH05, CITE.CH31, CITE.CH33], note: "Burt’s early mention of two treasure islands pays off in Weald’s early sailing and his dying smile." },
    { from: "pf-rio-hato", to: "pf-veracruz-wedding", kind: "causal", label: "Pearl maps", certainty: "canonical", locator: "Ch. 33–34, pp. 304–310", sources: [CITE.CH33, CITE.CH34], note: "Burt’s Pearl Coast maps drive Chris’s solo voyage after marrying Sabina in Veracruz." },
    { from: "pf-gate-slip", to: "pf-ignacio-guards", kind: "foreshadow", label: "Paid chicken", certainty: "canonical", locator: "Ch. 1, p. 22; Ch. 34, p. 310", sources: [CITE.CH01, CITE.CH34], note: "Ignacio admits in Veracruz that he paid the vendor for young Chris’s stolen Havana roast chicken." },
    { from: "pf-ignacio-guards", to: "pf-gulf-return", kind: "time-jump", label: "Weather radio", certainty: "canonical", locator: "Ch. 34, pp. 311–312", sources: [CITE.CH34], note: "Five days out alone, Chris wrecks in a hurricane and returns to the age of radio." },
    { from: "pf-priest-miami", to: "pf-ignacio-plan", kind: "causal", label: "Open plan", certainty: "canonical", locator: "Ch. 34, p. 312", sources: [CITE.CH34], note: "Before landing in Miami, Father Chris sets out his plan to become Brother Ignacio." },
    { from: "pf-ignacio-plan", to: "pf-monastery", kind: "time-loop", label: "Brother Ignacio", certainty: "inferred", locator: "Ch. 1 & 34, pp. 18, 312", sources: [CITE.CH01, CITE.CH34], note: "Projected open loop back to Our Lady of Bethlehem as the silent gardener young Chris knew." },
    { from: "pf-ignacio-plan", to: "pf-ignacio-guards", kind: "time-loop", label: "Return to Veracruz", certainty: "inferred", locator: "Ch. 34, pp. 310–312", sources: [CITE.CH34], note: "Projected second crossing to guard Sabina and dig up Burt’s Pearl Islands hoard; unnarrated." },
  ];

  const links = rawLinks.map((lk) => ({
    from: lk.from,
    to: lk.to,
    kind: lk.kind,
    label: curly(lk.label),
    certainty: lk.certainty,
    books: [TITLE],
    locator: curly(lk.locator),
    refs: st.refs(lk.sources),
    note: curly(lk.note),
  }));

  const geography = {
    chart: "timeline",
    archetype: "cycle",
    brief: BRIEF,
    cartouche: [290, 36],
    calendar: "Near-future Cuba and the late 17th century",
    note: "Thirty-seven sequenced milestones covering all thirty-six units of Pirate Freedom—interleaving Chris’s 17th-century voyages with his real modern parish writing frame (Preface, Saint Teresa’s, Bishop Scully, Fr. Wahl’s Our Lady of Bethlehem/Holy Family slip, ‘Capt. Cos’ web research, and the Miami flight). The top return-loop highway stays explicitly open.",
    sources: st.list,
    scale,
    axis,
    cycle: {
      closedLoop: false,
      topChannelHeight: 94,
      bottomChannelHeight: 94,
      causalRoots: ["pf-nj-cuba", "pf-monastery"],
      loops: [
        {
          id: "ignacio-mobius-loop",
          label: "The open plan to become Ignacio",
          kind: "bootstrap",
          closed: false,
          eventIds: [
            "pf-nj-cuba", "pf-monastery", "pf-abbot-gate", "pf-gate-slip",
            "pf-veracruz-wedding", "pf-ignacio-guards", "pf-gulf-return",
            "pf-seminary", "pf-preface", "pf-scully-study", "pf-priest-miami", "pf-ignacio-plan",
          ],
          linkIds: [1, 10, 11, 12, 13, 14],
          note: "Father Chris connects watches, paid chicken, and Veracruz likeness before planning on the Miami flight to enter Our Lady of Bethlehem as Ignacio; the crossing remains unnarrated.",
        },
        {
          id: "novia-estrellita-arc",
          label: "Coruña swap and Veracruz vows",
          kind: "causal",
          closed: false,
          eventIds: [
            "pf-spain-estrellita", "pf-novia-disguise", "pf-pilar-testimony",
            "pf-novia-reveal", "pf-novia-council", "pf-veracruz-wedding", "pf-ignacio-guards",
          ],
          linkIds: [2, 3],
          note: "Traces how courting Estrellita in Coruña leads Chris to misidentify disguised Sabina across eight chapters until Ch. 18’s soft-hands check.",
        },
      ],
    },
    tracks,
    spans,
    events,
    links,
    chronology: {
      basis: "Events follow Christopher’s personal sequence from near-future Havana through his 17th-century voyages to his modern parish writing sessions (Preface, Saint Teresa’s, Holy Family, and the Miami flight). Chapter and page numbers follow Tor Books (2007), pp. 13–320.",
      uncertainty: "Historical references span 1665–1692 (d’Ogeron at Tortuga, Morgan’s 1671 burning of Panama, Carteret’s New Jersey, Capt. Swan’s 1684 cruise, pre-1692 Port Royal) alongside anachronisms (carronades, 1749 Port-au-Prince, 1976 Lake Bayana). The crossing mechanism and Valentin’s killer remain open.",
      travel: "Mexican fishermen with a weather radio pull Chris back to modern times. On the Miami flight (Ch. 34, p. 312) he outlines his return as Brother Ignacio; the narrative ends before landing.",
      refs: st.refs([CITE.PREFACE, CITE.CH01, CITE.CH14, CITE.CH19, CITE.CH21, CITE.CH26, CITE.CH29, CITE.CH33, CITE.CH34, CITE.GLOSSARY]),
    },
    dynamic: {
      defaultProjection: "calendar-worlds",
      projections: ["calendar-worlds", "causal-loop", "reading"],
      timeUnit: "Personal sequence across two centuries & modern confession frame",
      actors: [
        { id: "chris", label: "Chris / Father Chris", color: "#9c3543", kind: "character" },
        { id: "ignacio", label: "Brother Ignacio", color: "#b57d18", kind: "character" },
        { id: "burt", label: "Captain Abraham Burt", color: "#286d8a", kind: "character" },
        { id: "novia", label: "Sabina Guzmán (Novia)", color: "#2b7a57", kind: "character" },
        { id: "azuka", label: "Azuka", color: "#3f7c73", kind: "character" },
        { id: "rombeau", label: "Captain Rombeau", color: "#4e6d8a", kind: "character" },
        { id: "valentin", label: "Valentin", color: "#6b5b47", kind: "character" },
        { id: "lesage", label: "Captain Lesage", color: "#7c4d6b", kind: "character" },
        { id: "hoodahs", label: "Hoodahs", color: "#875a2b", kind: "character" },
      ],
      presets: [
        { id: "pf-ignacio-loop", label: "Ignacio & the modern parishes", note: "Highlights the abbey novitiate, Veracruz chicken/likeness clues, Preface, Saint Teresa’s, Holy Family, and the open Miami flight.", loopId: "ignacio-mobius-loop", trackIds: ["modern-frame"], fitAxes: true },
        { id: "pf-spanish-main", label: "Ships, Spanish Main & Pacific", note: "Focuses on the 17th-century sea career from Santa Charita through Magdelena, Castillo Blanco, Portobello, Maracaibo, Callao, and Río Hato.", trackIds: ["voyages-fleet"], domain: [102, 416], fitAxes: true },
        { id: "pf-confession-reading", label: "Reading order (Preface first)", note: "Projects all 37 events in reading order, placing Preface’s rectory murder confession before Ch. 1’s boyhood move.", projection: "reading", fitAxes: false },
        { id: "pf-novia-thread", label: "Masks, Azuka & Veracruz vows", note: "Isolates Sabina and Estrellita’s swap, Azuka’s 27-chapter arc, Hoodahs’s rescue, and Veracruz marriage.", actor: "novia", trackIds: ["households-masks"], fitAxes: true },
      ],
    },
  };

  // Companion routes in vol-01-pirate-freedom.json with 100% distinct route-perspective prose (0% dup notes!)
  const evById = new Map(events.map((e) => [e.id, e]));
  const bookSt = sourceTable();
  const makeTlRoute = (name, time, note, steps) => {
    const visits = steps.map(([evId, idSuffix, label, visitNote, extraSources]) => {
      const ev = evById.get(evId);
      if (!ev) throw new Error("Unknown timeline event id: " + evId);
      const srcs = extraSources ? extraSources : ev.refs.map((r) => geography.sources[r]);
      return {
        id: idSuffix,
        place: ev.name,
        label: curly(label),
        locator: ev.locator,
        note: curly(visitNote),
        refs: bookSt.refs(srcs),
      };
    });
    return {
      name: curly(name),
      time: curly(time),
      note: curly(note),
      stops: visits.map((v) => v.place),
      refs: [...new Set(visits.flatMap((v) => v.refs))],
      visits,
    };
  };

  const routes = [
    makeTlRoute(
      "Full Confession (Personal Order)",
      "Boyhood Cuba to Miami flight",
      "Walks Christopher’s complete life in personal sequence from New Jersey and Havana through piracy, modern parishes, and the unfinished flight.",
      [
        ["pf-nj-cuba", "chron/nj", "Casino boyhood", "Step 1: Chris’s Sicilian-American father leaves New Jersey to open a Havana casino and boards his tall ten-year-old son."],
        ["pf-summers-recall", "chron/summers", "Corrected memory", "Step 2: Looking back mid-chapter, the adult priest undercuts his own account by admitting his father never came back."],
        ["pf-monastery", "chron/monastery", "Vanishing watches", "Step 3: Inside the abbey watches disappear and Mass turns Latin while Chris tends pigs alongside silent Ignacio."],
        ["pf-abbot-gate", "chron/gate", "Leaving the abbey", "Step 4: Refusing vows, Chris walks out past the Abbot while Ignacio weeps at the threshold."],
        ["pf-gate-slip", "chron/colonial", "Stealing the chicken", "Step 5: Outside the gate lies walled colonial Havana, where Chris steals a market chicken and signs onto Santa Charita."],
        ["pf-veracruz-burt", "chron/veracruz", "Meeting Burt ashore", "Step 6: On a Veracruz pier Chris chats with Captain Burt of Macérer and naively describes the silver fleet."],
        ["pf-spain-estrellita", "chron/coruna", "Coruña courtship", "Step 7: Carrying parrots to Sabina’s house in Coruña, Chris borrows a guitar to woo young maid Estrellita."],
        ["pf-burt-captures", "chron/weald", "Brig renamed Weald", "Step 8: Macérer seizes Santa Charita, turns Señor adrift, and renames the brig Weald after Burt’s Surrey home."],
        ["pf-new-ark", "chron/new-ark", "Slaver logbook", "Step 9: Reading a 17th-century logbook confirms the time jump; Chris unchains Mahu and Big Ned as loyal crew."],
        ["pf-prize", "chron/port-royal", "Auction and J-I-B", "Step 10: Selling captives at Port Royal, Chris invents a triangular J-I-B sail before refusing Burt’s pirate articles."],
        ["pf-marooned", "chron/hispaniola", "Gagne shot dead", "Step 11: Sheltered by Valentin and Francine, Chris leaves a spare musket in their cave and kills bully Gagne."],
        ["pf-tortuga-magdelena", "chron/magdelena", "Taking Magdelena", "Step 12: After a broken truce parlay, buccaneers storm San Domingo to seize 22-gun Magdelena; Melind dies."],
        ["pf-novia-disguise", "chron/novia", "Cabin-boy reveal", "Step 13: Misreading disguised Sabina as Estrellita, Chris wins a beach cutlass duel against Yancy using thrown coins."],
        ["pf-fat-virgin-azuka", "chron/azuka", "French manumission", "Step 14: On Virgin Gorda Chris coerces Vanderhorst into a one-doubloon bill of sale and writes Azuka’s French freedom."],
        ["pf-michet-murder", "chron/michet", "Handspike killing", "Step 15: After Rosa’s capture and Azuka’s ‘rital’ slur, Chris murders mutineer Michet during a handshake with Jarden’s help."],
        ["pf-burt-cape-horn", "chron/cape-horn", "Carteret and Cape Horn", "Step 16: Reunited with Burt at sea, Chris hears Carteret’s New Jersey mentioned and agrees to raid Callao."],
        ["pf-pilar-testimony", "chron/pilar", "Pilar’s rebuttal", "Step 17: Aboard captured Castillo Blanco, Pilar refutes Don José’s tale of Jaime’s poverty and suicide."],
        ["pf-novia-reveal", "chron/unmask", "Soft hands proof", "Step 18: Flushed from back-to-back cabinets, Estrellita’s uncalloused hands prove Novia is Sabina Guzmán."],
        ["pf-voice-santa-lucia", "chron/voice", "Thunder and stern chaser", "Step 19: God’s cabin command sounds like thunder on deck before Novia cripples the 60-gun Santa Lucía."],
        ["pf-tortuga-ogeron", "chron/ogeron", "Tortuga governor", "Step 20: Governor d’Ogeron exposes Burt’s gold arrangement and reveals Lesage’s Bretagne and Valentin bounty."],
        ["pf-valentin-dead", "chron/cave", "Cave sealed", "Step 21: Chris finds desiccated Valentin and Francine shot beside his own empty musket and walls the cave shut."],
        ["pf-cow-island-fire", "chron/cow-island", "Galley ablaze", "Step 22: After boarding San Vincente, stowaway Jaime strangles Don José and Pete before Castillo Blanco burns."],
        ["pf-portobello", "chron/portobello", "Portobello and split", "Step 23: Naming Vincente after Sabina, the fleet takes Portobello before Dobkin breaks away past Lake Bayana."],
        ["pf-novia-council", "chron/council", "Council reversal", "Step 24: In Weald’s cabin Novia argues for Maracaibo while Burt rewrites Dobkin’s earlier vote unchallenged."],
        ["pf-hoodahs-bluff", "chron/hoodahs", "Señor de Messina", "Step 25: Rescued slave Hoodahs greets Chris by name unprompted and exposes Pigeon Island’s camouflaged ambush trench."],
        ["pf-maracaibo", "chron/maracaibo", "Lake Maracaibo sack", "Step 26: Routed Spanish defenders yield gold and ships while Hoodahs vanishes near his former master’s butchered sons."],
        ["pf-callao-fight", "chron/callao", "Azuka dies off Callao", "Step 27: Seven ships round Magellan from Nicaragua’s Pearls; Azuka falls fighting San Felipo, Socorro, and Zumaya."],
        ["pf-rio-hato", "chron/rio-hato", "Lesage’s four ships", "Step 28: Lesage arrives unexpectedly with four ships to massacre camp; dying Burt smiles and passes Chris his maps."],
        ["pf-veracruz-wedding", "chron/wedding", "Veracruz vows", "Step 29: Reuniting with Mahu at Puntarenas, Chris rides north through Managua and marries pregnant Sabina."],
        ["pf-ignacio-guards", "chron/ignacio", "Chicken and face", "Step 30: Newly hired guard Ignacio admits paying for Chris’s stolen chicken while Sabina notes their uncanny likeness."],
        ["pf-gulf-return", "chron/radio", "Weather radio rescue", "Step 31: Wrecked five days into a solo hoard run, Chris is hauled into modern times by Mexican fishermen."],
        ["pf-seminary", "chron/seminary", "Ordained at twenty-six", "Step 32: Crossing into the US, Chris clears an FBI check, enters seminary, and serves Saint Teresa’s Youth Center."],
        ["pf-preface", "chron/preface", "Saturday visitor", "Step 33: Confessing a handshake killing over ice water, Father Chris promises a written account to his rectory guest."],
        ["pf-scully-study", "chron/parishes", "Parish name slip", "Step 34: Moving from Saint Teresa’s to Fr. Wahl’s rural church, Chris calls it Our Lady of Bethlehem before Holy Family."],
        ["pf-capt-cos-web", "chron/cos", "Web lore and Scotch", "Step 35: Reading online lore about Capt. Cos and sharing Scotch with Fr. Wahl, Chris finishes his notebooks."],
        ["pf-priest-miami", "chron/miami", "Miami cabin draft", "Step 36: Aboard the Miami flight bound for Havana, Father Chris closes his manuscript as Cuba opens again."],
        ["pf-ignacio-plan", "chron/plan", "Unnarrated return", "Step 37: Rationalizing his chastity vow, Chris resolves to become Brother Ignacio before landing; the loop stays open."],
      ]
    ),

    makeTlRoute(
      "Modern Writing Frame (Preface & Parishes)",
      "Writing present across parishes & flight",
      "Tracks the exact modern venues where Father Chris writes, confesses, researches himself online, and prepares his return.",
      [
        ["pf-preface", "frame/preface", "Rectory ice water", "Frame beat 1: Over ice water Chris tells a Saturday penitent he is a murderer and promises to write the truth."],
        ["pf-summers-recall", "frame/ch1", "Youth Center evenings", "Frame beat 2: Writing after locking up Saint Teresa’s Youth Center, Chris interrupts himself to admit his father vanished."],
        ["pf-seminary", "frame/st-teresa", "Fr. Phil and Surrey", "Frame beat 3: At Saint Teresa’s alongside Fr. Phil and Fr. Houdek, a British penitent confirms Burt died short of Surrey."],
        ["pf-scully-study", "frame/scully", "Bishop Scully and Wahl", "Frame beat 4: Interviewed by Bishop Scully at twenty-eight, Chris transfers to Fr. Wahl’s parish and mixes its name with the abbey."],
        ["pf-capt-cos-web", "frame/cos", "Capt. Cos and Scotch", "Frame beat 5: Chris checks pirate websites for Capt. Cos, resists the New Jersey monorail, and drinks Scotch with Fr. Wahl."],
        ["pf-priest-miami", "frame/miami", "Plane to Miami", "Frame beat 6: Writing on the flight to Miami for a Havana connection, Chris completes the confession."],
        ["pf-ignacio-plan", "frame/plan", "Vow casuistry", "Frame beat 7: Claiming a vow not yet taken cannot bind him in the past, Chris ends mid-flight before touchdown."],
      ]
    ),

    makeTlRoute(
      "Brother Ignacio & Loop Clues",
      "Abbey gate to Veracruz & Miami",
      "Follows every direct sighting and cross-chapter clue linking Father Chris to Brother Ignacio without closing the loop.",
      [
        ["pf-monastery", "loop/abbey", "Silent gardener", "Sighting 1: Silent Brother Ignacio tends pigs and weeds beside young Chris as wristwatches vanish from the monastery."],
        ["pf-abbot-gate", "loop/gate", "Weeping at departure", "Sighting 2: Ignacio walks impatient young Chris to the abbey gate and weeps without speaking a word."],
        ["pf-gate-slip", "loop/chicken", "Havana roast chicken", "Clue planted: Starving in colonial Havana, runaway Chris steals a market roast chicken—paid for offstage."],
        ["pf-ignacio-guards", "loop/veracruz", "Paid chicken and likeness", "Sighting 3: Hired in Veracruz, Ignacio reveals he paid for that chicken, mentions the baby, and mirrors Chris’s face."],
        ["pf-gulf-return", "loop/radio", "Thrown back forward", "Seam reversal: A hurricane wreck throws Chris forward to modern Mexico, separating him from pregnant Sabina."],
        ["pf-priest-miami", "loop/miami", "Cuba reopens", "Trigger: News of political change in Cuba puts Father Chris aboard the Miami plane toward Havana."],
        ["pf-ignacio-plan", "loop/open", "Declared return", "Projection: Chris plans to become Ignacio and retrieve Burt’s gold with Sabina, yet the book closes before landing."],
      ]
    ),

    makeTlRoute(
      "Sabina Guzmán (Novia) & Estrellita",
      "Coruña through Castillo Blanco to Veracruz",
      "Follows the Coruña mistress-and-maid disguise knot from parrots and guitar to soft hands, stern-chaser fire, and Veracruz marriage.",
      [
        ["pf-spain-estrellita", "novia/coruna", "Parrots and guitar", "Coruña seed: Chris courts maid Estrellita with a borrowed guitar while barely registering mistress Sabina Guzmán."],
        ["pf-novia-disguise", "novia/boy", "Whispered Crisóforo", "Mistaken identity: Aboard Magdelena Sabina sheds her boy’s slops; Chris calls her Novia, convinced she is Estrellita."],
        ["pf-fat-virgin-azuka", "novia/catalan", "Catalan and pistol", "Warning signs: Speaking fluent Catalan, jealous Novia slashes Chris twice before backing him with twin brass pistols."],
        ["pf-pilar-testimony", "novia/pilar", "Denying the Guzmans", "Tension spikes: Sabina stiffens at Jaime’s name on Castillo Blanco and denies any Guzmans existed."],
        ["pf-novia-reveal", "novia/hands", "Unmasked by touch", "Truth forced: Trapped behind twin cabinets, Estrellita calls Novia ‘Señora’ and her soft hands expose Sabina."],
        ["pf-voice-santa-lucia", "novia/gunner", "Stern chaser mastery", "Warship skill: Taking charge of the stern chaser, Sabina brings down Santa Lucía’s foremast main yard."],
        ["pf-cow-island-fire", "novia/vincente", "First up the rope", "Boarding lead: Climbing San Vincente first with her Port Royal dagger, Sabina survives a face blow before Jaime burns the galley."],
        ["pf-novia-council", "novia/council", "Three council points", "Strategy: Speaking in Burt’s cabin at Long Bay, Sabina shapes the Maracaibo raid and suspects Lesage."],
        ["pf-veracruz-wedding", "novia/wedding", "Veracruz marriage", "Fulfillment: Having sworn her full legal name at Río Hato, pregnant Sabina weds Chris in Veracruz."],
        ["pf-ignacio-guards", "novia/likeness", "Recognizing the face", "Final clue: Sabina remarks at once that newly hired bodyguard Ignacio looks just like an older Chris."],
      ]
    ),

    makeTlRoute(
      "Captain Abraham Burt",
      "Macérer through Weald to Río Hato",
      "Traces ex-Royal Navy captain Burt from Veracruz intelligence gathering to his Surrey Pearl Coast hoard and dying smile.",
      [
        ["pf-veracruz-burt", "burt/veracruz", "Channel-Island mistake", "Opening gambit: Skipper of Macérer, Burt mistakes New Jersey for Jersey and pumps young Chris for Veracruz intelligence."],
        ["pf-burt-captures", "burt/weald", "Capturing his own flagship", "Flagship won: Burt captures Santa Charita, renames her Weald after Surrey, and hints at two buried treasure islands."],
        ["pf-prize", "burt/articles", "Confiscating Windward", "Rupture: When Chris refuses pirate articles at Tortuga, Burt seizes Windward and chains him below decks."],
        ["pf-marooned", "burt/maroon", "Marooning Chris", "Exile: Burt dumps Chris on western Hispaniola with his musket and share rather than set him free."],
        ["pf-burt-cape-horn", "burt/alliance", "Cape Horn proposal", "Reunion: Meeting Rosa at sea, Burt lends twelve sailors, names Carteret’s New Jersey, and pitches a Callao cruise."],
        ["pf-portobello", "burt/portobello", "Split at Santa Maria", "Leadership tested: Outvoted into Portobello, Burt refuses Dobkin’s Panama march and saves sixty loyal hands."],
        ["pf-novia-council", "burt/dobkin", "Rewriting the vote", "Memory rewrite: Burt tells his inner four that Dobkin opposed Maracaibo—reversing Ch. 24 while Harker stays quiet."],
        ["pf-maracaibo", "burt/maracaibo", "Refusing retirement", "Wealth without rest: Sacking Lake Maracaibo fills Burt’s chests, yet he refuses to retire home to Surrey."],
        ["pf-callao-fight", "burt/pacific", "Weald sails early", "Secret stop: Sailing Weald ahead of his seven ships, Burt visits his buried Pearl Coast hoard before rounding Magellan."],
        ["pf-rio-hato", "burt/death", "Dying smile", "Final legacy: Gut-shot in Lesage’s ambush, Burt smiles as he hands Chris his Pearl Coast maps from his blue coat."],
      ]
    ),

    makeTlRoute(
      "Azuka’s 27-Chapter Arc",
      "New Ark wardrobe to Callao sea fight",
      "Follows Azuka from hiding on Duquesa de Corruna through Lesage, Vanderhorst, French manumission, and her death off Callao.",
      [
        ["pf-new-ark", "azuka/new-ark", "Wardrobe stowaway", "Origin: Discovered hiding in the slaver’s wardrobe and declined by Chris, Azuka shares Lesage’s cabin."],
        ["pf-prize", "azuka/auction", "Bought by Lesage", "Port Royal sale: Lesage buys Azuka at auction and teaches her French including the modern slang ‘rital’."],
        ["pf-fat-virgin-azuka", "azuka/freed", "Gunpoint paper", "Precarious freedom: Found unexplainedly in Vanderhorst’s kitchen, Azuka receives Chris’s handwritten French manumission."],
        ["pf-michet-murder", "azuka/rosa", "‘Rital’ and cheek cross", "Rosa mutiny: Azuka scars Michet’s cheek, calls Chris ‘rital’, frees him with his stolen dagger, and is ceded to Jarden."],
        ["pf-pilar-testimony", "azuka/triangle", "Moonless deck", "Three partners: Beneath moonless stars Azuka tells Chris she sleeps with Jarden, Willy, and him together."],
        ["pf-portobello", "azuka/brawl", "Pearls brawl", "Rivalry: At Nicaragua’s Pearls Azuka brawls violently with jealous Novia before joining the Darien march."],
        ["pf-callao-fight", "azuka/death", "Lost off Callao", "Final battle: Fighting San Felipo, Socorro, and Zumaya off Callao, Azuka dies of battle wounds—the sole woman named dead."],
      ]
    ),

    makeTlRoute(
      "Captain Lesage & the Río Hato Enigma",
      "New Ark to four ships at Río Hato",
      "Traces Lesage’s Port Royal killing, ‘rital’ anachronism, Valentin bounty, missing rudder, and unexplained four-ship Pacific arrival.",
      [
        ["pf-new-ark", "lesage/mate", "First mate on New Ark", "Rise: Backing Chris against Magnan, Lesage wins first mate’s berth and takes Azuka into his cabin."],
        ["pf-prize", "lesage/hoard", "Unsold captive killed", "Warning signs: Lesage kills an unsold prisoner without consequence, buys Azuka, and alone hoards his pay."],
        ["pf-michet-murder", "lesage/rital", "Anachronistic ‘rital’", "Linguistic clue: Azuka directs the 20th-century French slur ‘rital’ at Chris—learned directly from Lesage."],
        ["pf-valentin-dead", "lesage/bounty", "100-piece bounty", "Suspect: Commanding three-master Bretagne, Lesage posts a dead-or-alive bounty on his runaway servant Valentin."],
        ["pf-novia-council", "lesage/absent", "Missing rudder excuse", "Absence: Claiming an unshipped rudder and refusing Harker’s help, Lesage misses Long Bay, Portobello, and Maracaibo."],
        ["pf-rio-hato", "lesage/ambush", "Four ships on the Pacific", "The big hole: Absent from the seven-ship Magellan cruise, Lesage still arrives at Pacific Río Hato with four ships to steal the gold."],
      ]
    ),

    makeTlRoute(
      "Jaime Guzmán’s Stowaway Terror",
      "Coruña through Castillo Blanco to Cow Island",
      "Tracks how Pilar’s testimony and five bare-handed strangulations unravel Don José’s cover story about Sabina’s husband.",
      [
        ["pf-spain-estrellita", "jaime/coruna", "Coruña marriage", "Background: Wealthy, sterile Jaime Guzmán’s cruelty in Coruña drives his wife Sabina to flee disguised as a boy."],
        ["pf-pilar-testimony", "jaime/pilar", "Pilar refutes suicide", "Cover broken: Pilar tells Novia Jaime was strong and rich, and sailors kept vanishing before Don José hid their corpses."],
        ["pf-novia-reveal", "jaime/stranger", "Vanished stranger", "Sighting: Amid Estrellita’s unmasking, a tall stranger vanishes on Castillo Blanco’s deck—dismissed by Bouton."],
        ["pf-voice-santa-lucia", "jaime/ben", "Ben Benson strangled", "First pirate killed: Ben Benson is found strangled bare-handed outside the sail locker; Pete notes the clean neck-break."],
        ["pf-cow-island-fire", "jaime/fire", "Cow Island climax", "Endgame: Surviving careening in a keel void, Jaime strangles Don José and Pete before dying in Castillo Blanco’s blaze."],
      ]
    ),
  ];

  const book = {
    title: TITLE,
    series: TITLE,
    limits: "Morgan’s 1671 burning of Panama, Tortuga governor d’Ogeron (1665–1675), Carteret’s New Jersey (1664–1680), Capt. Swan’s 1684 cruise, and the 1692 Port Royal earthquake bracket the voyages alongside anachronisms. Father Chris’s planned crossing as Ignacio ends unnarrated on the Miami flight.",
    sources: bookSt.list,
    routes,
  };

  const places = {
    settlements: {},
    titles: {},
    regions: {
      "Boyhood & abbey": [140, 80, 230, 820],
      "Caribbean & Spanish Main": [320, 80, 800, 820],
      "Modern parishes & Miami flight": [1090, 80, 290, 820],
    },
  };

  const map = {
    version: 1,
    id: "pirate-freedom-timeline",
    name: "Two Centuries & an Open Return",
    title: TITLE,
    author: AUTHOR,
    category: CATEGORY,
    layout: "dense",
    preview: [14, 14, 1372, 932],
    geography: "geography.json",
    places: "places.json",
    books: ["vol-01-pirate-freedom.json"],
  };

  writeJSON(path.join(dir, "map.json"), map);
  writeJSON(path.join(dir, "geography.json"), geography);
  writeJSON(path.join(dir, "places.json"), places);
  writeJSON(path.join(dir, "vol-01-pirate-freedom.json"), book);
  writeStage(dir, "live");

  return weigh(path.join(dir, "map.json"));
}

module.exports = { buildTimeline };
