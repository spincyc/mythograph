// Sheet 4 (NEW): pirate-freedom-board (Confession, Ships & Clues — diagram:board v2)
// World-native cold-room analytical board derived strictly from the 36-unit cross-index:
//   - Top Strip (Band A): Complete Ship Custody & Renaming Chain (9 clickable vessel cards + custody dots/arrows)
//   - Left Column (Band B): Father Chris's Surface Framing vs. Cross-Chapter Text (6 clickable paired cards)
//   - Right Column (Band C): Time-Seam Clues, Anachronisms & Unresolved Riddles (6 clickable paired cards)
//   - Footer Strip: Hypothesis toggle cards (As narrated vs. Disputed closed loop), quiet arcs & key
// Zero legacy inputs; geometrically verified for 0 overlaps/faults in engine/board.js.
"use strict";

const path = require("path");
const { weigh } = require("../../kit/write");
const { DATA, BRIEF, TITLE, AUTHOR, CATEGORY, CITE, writeJSON, writeStage, sourceTable } = require("./common");

function buildLedgerBoard() {
  const dir = path.join(DATA, "pirate-freedom-board");
  const st = sourceTable();
  const ref = (list) => st.refs(list);

  // Clean coordinate grid inside SHEET [22, 22, 1356, 916]:
  //   Header row: y = 26 .. 138  (Cartouche centered at [248, 82], right caption at x = 500 .. 1358)
  //   Band A (Ships): y = 148 .. 332  (Row A1 y=180 h=60; Row A2 y=258 h=60; 18px gutter between)
  //   Band B (Left, x=36..672) & Band C (Right, x=728..1364): y = 348 .. 844  (56px central gutter x=672..728!)
  //     6 paired rows inside Band B & C: y = 380, 456, 532, 608, 684, 760 (each h=64, 12px vertical gap)
  //   Footer Strip: y = 858 .. 924 (Hypothesis banner x=36..476, Quiet arcs x=494..914, Key x=936..1358)

  const spec = [
    // Right-side header summary beside cartouche
    { mark: "text", at: [500, 62], text: "Every ship renaming, time-seam anomaly and self-contradiction across all thirty-six units", style: "label", anchor: "start", tint: "ink" },
    { mark: "text", at: [500, 88], text: "Select any card to inspect primary chapter and page proof; switch lenses or hypotheses in View", style: "caption", anchor: "start", tint: "ink" },
    { mark: "rule", points: [[500, 108], [1356, 108]], tint: "ink", line: "dotted", weight: 1.0 },
    { mark: "dot", at: [520, 128], r: 5, shape: "square", tint: "blue", label: "9 vessel chains", side: "right", size: 11 },
    { mark: "dot", at: [680, 128], r: 5, shape: "square", tint: "red", label: "6 confession checks", side: "right", size: 11 },
    { mark: "dot", at: [880, 128], r: 5, shape: "circle", tint: "violet", label: "6 time-seam riddles", side: "right", size: 11 },
    { mark: "dot", at: [1100, 128], r: 5, shape: "diamond", tint: "gold", label: "36 / 36 units indexed", side: "right", size: 11 },

    // =========================================================================
    // BAND A: SHIP CUSTODY & RENAMING LEDGER (y = 166 .. 336)
    // =========================================================================
    {
      mark: "band",
      box: [36, 166, 1328, 170],
      label: "Ship custody and renamings (Ch. 2–34)",
      side: "top",
      anchor: "start",
      tint: "blue",
      line: "solid",
      weight: 1.2,
      lens: ["all", "ships"],
    },

    // Row A1: 5 vessel cards (x = 52, 314, 576, 838, 1100; w = 236; gap = 26; y = 194, h = 54)
    {
      mark: "card",
      id: "sh-santa-charita",
      name: "Santa Charita becomes Weald",
      box: [52, 194, 236, 54],
      title: "Santa Charita to Weald",
      text: "Macérer takes her (Ch. 5); Surrey flagship",
      shape: "box",
      tint: "blue",
      size: 11.5,
      locator: "Ch. 2–5, 31, pp. 27–58, 287; Glossary, p. 320",
      note: "Burt commands Macérer when capturing Chris’s Spanish brig Santa Charita (Ch. 5, p. 58), renaming her Weald and refitting her with two quarterdeck carronades.",
      refs: ref([CITE.CH02, CITE.CH03, CITE.CH05, CITE.CH31, CITE.GLOSSARY]),
      lens: ["all", "ships"],
    },
    {
      mark: "card",
      id: "sh-new-ark",
      name: "Duquesa de Corruna becomes New Ark",
      box: [314, 194, 236, 54],
      title: "Duquesa to New Ark",
      text: "17th-c. logbook; Mahu freed; sold Ch. 7",
      shape: "box",
      tint: "blue",
      size: 11.5,
      locator: "Ch. 6–7, pp. 61–75; Glossary, p. 318",
      note: "Captured slaver whose dated logbook confirms Chris’s century jump (Ch. 6, p. 67); Chris secretly frees Mahu and Big Ned, then sells ship and captives at Port Royal.",
      refs: ref([CITE.CH06, CITE.CH07, CITE.GLOSSARY]),
      lens: ["all", "ships"],
    },
    {
      mark: "card",
      id: "sh-windward",
      name: "Windward and the J-I-B sail",
      box: [576, 194, 236, 54],
      title: "Windward · J-I-B sail",
      text: "Bought Ch. 7; seized by Burt; Lesage",
      shape: "box",
      tint: "teal",
      size: 11.5,
      locator: "Ch. 7, pp. 75–79; Ch. 19, p. 185",
      note: "Chris rigs Windward with a triangular headsail whose vertices J, I, and B recall Fr. Luis’s geometry; Burt seizes her at Tortuga and later gives command to Lesage.",
      refs: ref([CITE.CH07, CITE.CH19]),
      lens: ["all", "ships", "clues"],
    },
    {
      mark: "card",
      id: "sh-magdelena",
      name: "Magdelena (22 guns) and Rosa",
      box: [838, 194, 236, 54],
      title: "Magdelena and Rosa",
      text: "22 guns (Ch. 9); Rosa prize (Ch. 12)",
      shape: "box",
      tint: "blue",
      size: 11.5,
      locator: "Ch. 9, pp. 97–100; Ch. 11, p. 111; Ch. 12, p. 120",
      note: "Spelled Magdelena across every chapter and Glossary (twenty 12-pounders, two 9-pounders); prize Rosa frees Willy and hosts Michet’s murder before sale.",
      refs: ref([CITE.CH09, CITE.CH11, CITE.CH12, CITE.CH13, CITE.GLOSSARY]),
      lens: ["all", "ships"],
    },
    {
      mark: "card",
      id: "sh-castillo",
      name: "Castillo Blanco burned at Cow Island",
      box: [1100, 194, 248, 54],
      title: "Castillo Blanco · burned",
      text: "Captured Ch. 15; secret wall; fire Ch. 23",
      shape: "box",
      tint: "red",
      size: 11.5,
      locator: "Ch. 15–18, 23, pp. 149–180, 215–222",
      note: "Rombeau takes Don José’s galley in Ch. 15; shallow cabinets hide Estrellita (Ch. 17) while a keel void hides Jaime across careening until the Ch. 23 blaze.",
      refs: ref([CITE.CH15, CITE.CH17, CITE.CH18, CITE.CH23]),
      lens: ["all", "ships", "confession"],
    },

    // Clean direct horizontal arrows along Row A1 (26px open gaps, zero collisions)
    { mark: "link", from: "sh-santa-charita", to: "sh-new-ark", bend: "straight", arrow: "end", tint: "blue", weight: 1.3, lens: ["all", "ships"] },
    { mark: "link", from: "sh-new-ark", to: "sh-windward", bend: "straight", arrow: "end", tint: "blue", weight: 1.3, lens: ["all", "ships"] },
    { mark: "link", from: "sh-windward", to: "sh-magdelena", bend: "straight", arrow: "end", tint: "blue", weight: 1.3, lens: ["all", "ships"] },
    { mark: "link", from: "sh-magdelena", to: "sh-castillo", bend: "straight", arrow: "end", tint: "blue", weight: 1.3, lens: ["all", "ships"] },

    // Row A2: 4 vessel cards (x = 52, 382, 712, 1042; w = 304; gap = 26; y = 264, h = 56)
    {
      mark: "card",
      id: "sh-vincente-sabina",
      name: "San Vincente becomes Santa Sabina de Roma",
      box: [52, 264, 304, 56],
      title: "San Vincente to Sabina",
      text: "Boarded Ch. 22; renamed in Ch. 24 after Novia",
      shape: "box",
      tint: "green",
      size: 11.5,
      locator: "Ch. 22–24, pp. 207–228; Glossary, p. 319",
      note: "Still called Vincente through Ch. 23’s close, San Vincente de Zaragozza becomes Chris’s flagship Santa Sabina de Roma (Sabina) by the Pearl Islands muster.",
      refs: ref([CITE.CH22, CITE.CH23, CITE.CH24, CITE.GLOSSARY]),
      lens: ["all", "ships"],
    },
    {
      mark: "card",
      id: "sh-snow-lady",
      name: "Snow Lady, Princess, Fancy and Rescue",
      box: [382, 264, 304, 56],
      title: "Snow Lady · Princess · Fancy",
      text: "Gosling’s Nieves prize, Harker, Red Jack, Jackson",
      shape: "box",
      tint: "blue",
      size: 11.5,
      locator: "Ch. 28, p. 265; Ch. 31, p. 290",
      note: "Gosling’s captured Nuestra Señora de las Nieves sails as Snow Lady beside Harker’s Princess, Red Jack’s Fancy, and Tom Jackson’s Rescue (omitted from Glossary).",
      refs: ref([CITE.CH28, CITE.CH30, CITE.CH31]),
      lens: ["all", "ships"],
    },
    {
      mark: "card",
      id: "sh-pacific-seven",
      name: "Seven Pacific ships vs. three Callao galleons",
      box: [712, 264, 304, 56],
      title: "Seven vs. three off Callao",
      text: "San Felipo, Socorro, Zumaya; Azuka dies Ch. 33",
      shape: "box",
      tint: "orange",
      size: 11.5,
      locator: "Ch. 31–33, pp. 290–299",
      note: "Without Lesage, Burt’s seven vessels round Magellan to the Saddle Islands and wait ten exact days off Callao to engage San Felipo, Socorro, and Zumaya.",
      refs: ref([CITE.CH31, CITE.CH32, CITE.CH33]),
      lens: ["all", "ships"],
    },
    {
      mark: "card",
      id: "sh-solo-sloop",
      name: "Bretagne’s four ships and Chris’s solo sloop",
      box: [1042, 264, 306, 56],
      title: "Bretagne (4 ships) and sloop",
      text: "Lesage’s ambush (Ch. 33); hurricane wreck (Ch. 34)",
      shape: "box",
      tint: "red",
      size: 11.5,
      locator: "Ch. 33–34, pp. 302–312",
      note: "Lesage turns up on the Pacific coast with four ships (Ch. 34, p. 306) to seize Burt’s fleet; later Chris’s lone Veracruz sloop wrecks five days out in a hurricane.",
      refs: ref([CITE.CH33, CITE.CH34]),
      lens: ["all", "ships", "clues"],
    },

    // Clean direct horizontal arrows along Row A2
    { mark: "link", from: "sh-vincente-sabina", to: "sh-snow-lady", bend: "straight", arrow: "end", tint: "blue", weight: 1.3, lens: ["all", "ships"] },
    { mark: "link", from: "sh-snow-lady", to: "sh-pacific-seven", bend: "straight", arrow: "end", tint: "orange", weight: 1.3, lens: ["all", "ships"] },
    { mark: "link", from: "sh-pacific-seven", to: "sh-solo-sloop", bend: "straight", arrow: "end", tint: "red", weight: 1.3, lens: ["all", "ships"] },

    // =========================================================================
    // BAND B: NARRATOR CONFESSION VS. CROSS-CHAPTER PROOF (Left Column, x = 36 .. 676)
    // =========================================================================
    {
      mark: "band",
      box: [36, 348, 640, 496],
      label: "Narrator’s framing vs. cross-chapter text",
      side: "top",
      anchor: "start",
      tint: "red",
      line: "solid",
      weight: 1.2,
      lens: ["all", "confession"],
    },

    {
      mark: "card",
      id: "cl-preface-michet",
      name: "Preface vs. Ch. 13: Michet",
      box: [52, 380, 608, 64],
      title: "Preface vs. Ch. 13: Michet murdered",
      text: "Claim: ‘in the same fight’ · Text: battle over; handshake trap; Paul Jarden takes feet",
      shape: "page",
      align: "left",
      tint: "red",
      size: 11.5,
      locator: "Preface, pp. 14–15; Ch. 13, pp. 132–133",
      note: "Preface’s rectory murder (50 men, ‘one woman — I nearly forgot her’, two-handed handspike blow, friend taking feet) matches Michet’s post-battle execution on Rosa with Jarden.",
      refs: ref([CITE.PREFACE, CITE.CH13]),
      lens: ["all", "confession"],
    },
    {
      mark: "card",
      id: "cl-sabina-swap",
      name: "Ch. 4–18: Estrellita unmasks Sabina",
      box: [52, 456, 608, 64],
      title: "Ch. 4–18: Soft hands unmask Sabina",
      text: "Claim: Novia is maid Estrellita · Text: twin cabinets, Catalan, warship skill, soft hands",
      shape: "page",
      align: "left",
      tint: "green",
      size: 11.5,
      locator: "Ch. 4, p. 45; Ch. 10, p. 109; Ch. 17–18, pp. 168–176",
      note: "Chris warns in Ch. 10 he missed a clue; flushing Estrellita from Castillo Blanco’s wall proves Novia is Sabina Guzmán, who tried to shoot Estrellita dead.",
      refs: ref([CITE.CH04, CITE.CH10, CITE.CH11, CITE.CH17, CITE.CH18, CITE.CH20]),
      lens: ["all", "confession"],
    },
    {
      mark: "card",
      id: "cl-jaime-stowaway",
      name: "Ch. 16–23: Jaime’s stowaway murders",
      box: [52, 532, 608, 64],
      title: "Ch. 16–23: Pilar refutes Jaime’s suicide",
      text: "Claim: ruined Jaime jumped overboard · Text: five strangled; keel void; Cow Island fire",
      shape: "page",
      align: "left",
      tint: "orange",
      size: 11.5,
      locator: "Ch. 16, pp. 157–162; Ch. 20, p. 189; Ch. 22–23, pp. 208–222",
      note: "Pilar reveals Jaime was tall and rich; hiding through Cow Island’s careening, Jaime strangles Ben Benson, two crewmen, Don José, and Pete before the galley burns.",
      refs: ref([CITE.CH16, CITE.CH20, CITE.CH22, CITE.CH23]),
      lens: ["all", "confession"],
    },
    {
      mark: "card",
      id: "cl-dobkin-vote",
      name: "Ch. 24 vs. 27: Dobkin’s vote",
      box: [52, 608, 608, 64],
      title: "Ch. 24 vs. 27: Dobkin’s vote reversed",
      text: "Ch. 24: Harker says Dobkin backed Maracaibo · Ch. 27: Burt says no; Harker stays silent",
      shape: "page",
      align: "left",
      tint: "gold",
      size: 11.5,
      locator: "Ch. 24, p. 228; Ch. 26, p. 253; Ch. 27, p. 259",
      note: "After Dobkin leads Cox, Isham, Ogg, and Jarden away at Santa Maria (with a sudden headcount jump), Burt reverses Dobkin’s Long Bay vote unchallenged.",
      refs: ref([CITE.CH24, CITE.CH26, CITE.CH27]),
      lens: ["all", "confession"],
    },
    {
      mark: "card",
      id: "cl-azuka-papers",
      name: "Ch. 6–33: Azuka’s gap and death",
      box: [52, 684, 608, 64],
      title: "Ch. 6–33: Azuka’s papers and Callao",
      text: "Unexplained move from Lesage to Vanderhorst; gunpoint French paper; dies off Callao",
      shape: "page",
      align: "left",
      tint: "teal",
      size: 11.5,
      locator: "Ch. 6, p. 64; Ch. 11, pp. 114–117; Ch. 15, p. 147; Ch. 33, p. 299",
      note: "Chris never learns how Azuka reached Virgin Gorda, writes her legally fragile French freedom himself, shares her with Jarden and Willy, and loses her off Callao.",
      refs: ref([CITE.CH06, CITE.CH07, CITE.CH11, CITE.CH15, CITE.CH33]),
      lens: ["all", "confession"],
    },
    {
      mark: "card",
      id: "cl-capo-casuistry",
      name: "Ch. 1–34: ‘Capo’ ethos and casuistry",
      box: [52, 760, 608, 68],
      title: "Ch. 1–34: ‘Capo’ ethos and vow casuistry",
      text: "Engineered tall; Youth Center chase cut off; ‘Capt. Cos’ online; excuses chastity vow",
      shape: "page",
      align: "left",
      tint: "red",
      size: 11.5,
      locator: "Ch. 2, p. 29; Ch. 11, p. 117; Ch. 17, p. 164; Ch. 24, p. 225; Ch. 34, p. 312",
      note: "From cutting off his Youth Center ambush chase and cheering the black flag like a church spire cross, to claiming a future chastity vow cannot bind him in the past.",
      refs: ref([CITE.CH02, CITE.CH11, CITE.CH17, CITE.CH24, CITE.CH34]),
      lens: ["all", "confession"],
    },

    // =========================================================================
    // BAND C: TIME-SEAM CLUES, ANACHRONISMS & OPEN RIDDLES (Right Column, x = 724 .. 1364)
    // =========================================================================
    {
      mark: "band",
      box: [724, 348, 640, 496],
      label: "Time-seam clues, anachronisms and riddles",
      side: "top",
      anchor: "start",
      tint: "violet",
      line: "solid",
      weight: 1.2,
      lens: ["all", "clues"],
    },

    {
      mark: "card",
      id: "cl-chicken-loop",
      name: "Ch. 1–34: Watches, chicken and face",
      box: [740, 380, 608, 64],
      title: "Ch. 1–34: Watches, chicken and likeness",
      text: "Open flight plan · Ignacio paid for stolen chicken and wears Chris’s older face",
      shape: "box",
      align: "left",
      tint: "violet",
      size: 11.5,
      locator: "Ch. 1, pp. 18–22; Ch. 34, pp. 309–312",
      note: "Watches vanish, Ignacio weeps at the gate, admits paying for young Chris’s stolen Havana chicken, and mirrors Chris’s face—yet the Miami crossing ends unnarrated.",
      refs: ref([CITE.CH01, CITE.CH34]),
      lens: ["all", "clues"],
      when: { hypothesis: "closed-loop", tint: "rose", line: "dashed", weight: 2.0 },
    },
    {
      mark: "card",
      id: "cl-parish-name-slip",
      name: "Ch. 20–21: Parish name slip",
      box: [740, 456, 608, 64],
      title: "Ch. 20–21: Our Lady vs. Holy Family",
      text: "Ch. 20 calls Wahl’s church Our Lady of Bethlehem; Ch. 21 says Holy Family; Glossary names abbey",
      shape: "box",
      align: "left",
      tint: "violet",
      size: 11.5,
      locator: "Ch. 20, p. 191; Ch. 21, p. 205; Ch. 30, p. 285; Glossary, p. 318",
      note: "Chris calls Fr. Wahl’s rural church Our Lady of Bethlehem in Ch. 20 before switching to Holy Family—while Glossary p. 318 assigns Our Lady of Bethlehem to the Cuban abbey.",
      refs: ref([CITE.CH20, CITE.CH21, CITE.CH30, CITE.GLOSSARY]),
      lens: ["all", "clues", "confession"],
    },
    {
      mark: "card",
      id: "cl-lesage-hole",
      name: "Ch. 13 & 33: Lesage’s ‘rital’ hole",
      box: [740, 532, 608, 64],
      title: "Ch. 13 & 33: ‘Rital’ and Río Hato",
      text: "20th-c. French slang via Azuka; missed Portobello yet met Burt on Pacific with four ships",
      shape: "box",
      align: "left",
      tint: "rose",
      size: 11.5,
      locator: "Ch. 13, p. 130; Ch. 24, p. 228; Ch. 33, p. 302; Ch. 34, p. 306",
      note: "Azuka calls Chris ‘rital’ (20th-c. slang learned from Lesage); absent from Portobello and Magellan, Lesage still arrives on the Pacific with four ships.",
      refs: ref([CITE.CH13, CITE.CH24, CITE.CH27, CITE.CH33, CITE.CH34, CITE.CONTASTORIE]),
      lens: ["all", "clues"],
      when: { hypothesis: "closed-loop", tint: "red", line: "dashed", weight: 2.0 },
    },
    {
      mark: "card",
      id: "cl-valentin-musket",
      name: "Ch. 8 & 21: Valentin’s empty musket",
      box: [740, 608, 608, 64],
      title: "Ch. 8 & 21: Valentin’s cave musket",
      text: "Bodies desiccated, shot once each; gifted musket present and empty; bounty uncollected",
      shape: "box",
      align: "left",
      tint: "gold",
      size: 11.5,
      locator: "Ch. 8, pp. 86–91; Ch. 21, pp. 203–205",
      note: "Chris’s gifted musket is present and empty beside Valentin and Francine, keeping ambush (Lesage or Ignacio) versus murder-suicide genuinely unresolved.",
      refs: ref([CITE.CH08, CITE.CH21, CITE.URTH_5248, CITE.GOODBYE_OLD_BUDDY]),
      lens: ["all", "clues"],
      when: { hypothesis: "closed-loop", tint: "rose", line: "dashed", weight: 2.0 },
    },
    {
      mark: "card",
      id: "cl-hoodahs-slip",
      name: "Ch. 29–31: Hoodahs’s ‘North, Chris’",
      box: [740, 684, 608, 64],
      title: "Ch. 29–31: Hoodahs’s unprompted ‘Chris’",
      text: "Marooned from Capt. Swan (1684); greets disguised ‘Señor de Messina’ as ‘Chris’ unnoticed",
      shape: "box",
      align: "left",
      tint: "teal",
      size: 11.5,
      locator: "Ch. 29, pp. 270–275; Ch. 30, p. 285; Ch. 31, p. 291",
      note: "A Moskito castaway who spent two years with an English Master calls Chris by name before hearing it, reveals the ambush trench, and vanishes near his master’s dead sons.",
      refs: ref([CITE.CH29, CITE.CH30, CITE.CH31]),
      lens: ["all", "clues"],
    },
    {
      mark: "card",
      id: "cl-anachronisms",
      name: "Ch. 5–34: 1665–1692 and modern bleeds",
      box: [740, 760, 608, 68],
      title: "Ch. 5–34: Compressed era and Lake Bayana",
      text: "d’Ogeron, Morgan 1671, Carteret, Swan 1684 vs. carronades, 1749 Port-au-Prince, 1976 Lake Bayana",
      shape: "box",
      align: "left",
      tint: "violet",
      size: 11.5,
      locator: "Ch. 5, 7, 14, 19, 20, 21, 26, 29, 33; Glossary, p. 318",
      note: "Real 1665–1692 markers collide with 1770s carronades, 1749 Port-au-Prince, 1976 hydroelectric Lake Bayana, and Chris’s geometric J-I-B sail; Burt’s Pearls sit off eastern Nicaragua.",
      refs: ref([CITE.CH05, CITE.CH07, CITE.CH14, CITE.CH19, CITE.CH20, CITE.CH21, CITE.CH26, CITE.CH29, CITE.CH33, CITE.GLOSSARY]),
      lens: ["all", "clues"],
    },

    // Clean horizontal cross-gutter connectors (across empty x = 676 .. 724 gutter, zero collisions!)
    { mark: "link", from: "cl-preface-michet", to: "cl-chicken-loop", bend: "straight", arrow: "both", tint: "red", line: "dotted", weight: 1.2 },
    { mark: "link", from: "cl-sabina-swap", to: "cl-parish-name-slip", bend: "straight", arrow: "both", tint: "violet", line: "dotted", weight: 1.2 },
    { mark: "link", from: "cl-jaime-stowaway", to: "cl-lesage-hole", bend: "straight", arrow: "both", tint: "rose", line: "dotted", weight: 1.2 },
    { mark: "link", from: "cl-dobkin-vote", to: "cl-valentin-musket", bend: "straight", arrow: "both", tint: "gold", line: "dotted", weight: 1.2 },
    { mark: "link", from: "cl-azuka-papers", to: "cl-hoodahs-slip", bend: "straight", arrow: "both", tint: "teal", line: "dotted", weight: 1.2 },
    { mark: "link", from: "cl-capo-casuistry", to: "cl-anachronisms", bend: "straight", arrow: "both", tint: "violet", line: "dotted", weight: 1.2 },

    // =========================================================================
    // FOOTER STRIP (y = 858 .. 924)
    // =========================================================================
    {
      mark: "card",
      id: "hyp-banner-open",
      name: "Reading posture: open confession",
      box: [36, 858, 434, 62],
      title: "As narrated: open return and unsolved riddles",
      text: "Ends mid-flight to Miami; Lesage and cave stay open",
      shape: "box",
      tint: "ink",
      size: 11.5,
      locator: "Ch. 21, p. 205; Ch. 33, p. 302; Ch. 34, p. 312",
      note: "The printed text ends before Miami touchdown and never proves how Ignacio crossed, how Lesage reached Río Hato, or who shot Valentin.",
      refs: ref([CITE.CH21, CITE.CH33, CITE.CH34]),
      when: { hypothesis: "closed-loop", show: "hide" },
    },
    {
      mark: "card",
      id: "hyp-banner-closed",
      name: "Disputed hypothesis: closed time-loop",
      box: [36, 858, 434, 62],
      title: "Disputed hypothesis: closed loop and second traveler",
      text: "Supposes Chris succeeds as Ignacio and Lesage crossed time",
      shape: "box",
      tint: "rose",
      line: "dashed",
      size: 11.5,
      locator: "Urth #5248 · Contastorie (disputed)",
      note: "Secondary readings argue Ignacio’s Veracruz presence proves the loop closes and Lesage’s ‘rital’ plus four ships point to another traveler; marked disputed.",
      refs: ref([CITE.URTH_5248, CITE.CONTASTORIE]),
      when: { hypothesis: "closed-loop", show: "only" },
    },
    {
      mark: "card",
      id: "cl-burt-pearls",
      name: "Ch. 5–34: Burt’s Pearls and Mahu",
      box: [488, 858, 444, 62],
      title: "Quiet arcs: Burt’s Pearls and Mahu",
      text: "Weald leaves early for Nicaragua Pearls; Mahu freed Ch. 6 to Puntarenas",
      shape: "box",
      tint: "gold",
      size: 11.5,
      locator: "Ch. 5, p. 58; Ch. 6, p. 68; Ch. 31, p. 287; Ch. 33–34, pp. 304–308",
      note: "Connects two easy-to-miss cross-chapter payoffs: Burt’s Surrey hoard on eastern Nicaragua’s Pearl Islands and Mahu’s survival from New Ark to Puntarenas.",
      refs: ref([CITE.CH05, CITE.CH06, CITE.CH31, CITE.CH33, CITE.CH34, CITE.GLOSSARY]),
      lens: ["all", "ships", "clues"],
    },
    {
      mark: "key",
      at: [950, 862],
      width: 200,
      columns: 2,
      size: 11,
      items: [
        { text: "Vessel chain", tint: "blue", shape: "square" },
        { text: "Claim vs. text", tint: "red", shape: "square" },
        { text: "Time-seam clue", tint: "violet", shape: "circle" },
        { text: "Disputed loop", tint: "rose", line: "dashed", arrow: true },
      ],
    },
  ];

  // Add focus-only vertical gutter cues connecting Band A ships to key clue cards along margins
  const marginLinks = [
    ["sh-santa-charita", "cl-burt-pearls", "gold", [[28, 215], [28, 851], [710, 851]]],
    ["sh-castillo", "cl-jaime-stowaway", "orange", [[1375, 215], [1375, 341], [696, 341], [696, 564]]],
    ["sh-solo-sloop", "cl-lesage-hole", "rose", [[1368, 291], [1368, 564]]],
  ];
  for (const [from, to, tint, via] of marginLinks) {
    spec.push({
      mark: "link",
      from,
      to,
      via,
      bend: "elbow",
      arrow: "end",
      tint,
      line: "dashed",
      weight: 1.4,
      onFocus: from,
    });
  }

  const geography = {
    chart: "diagram",
    archetype: "board",
    brief: BRIEF,
    cartouche: [248, 92],
    subtitle: "Ships, contradictions and time-seam clues",
    note: "Pairs Pirate Freedom’s vessel custody and renaming chains (Santa Charita to Weald, Duquesa de Corruna to New Ark, San Vincente to Santa Sabina de Roma, Nuestra Señora de las Nieves to Snow Lady, Castillo Blanco’s fire) with twelve cross-chapter confession contradictions and time-seam clues. Toggle the hypothesis to test a closed-loop reading while keeping the printed open ending distinct.",
    sources: st.list,
    hypotheses: [
      {
        id: "closed-loop",
        label: "Suppose the loop closes",
        default: false,
        note: "Highlights disputed secondary readings arguing Ignacio’s Veracruz presence proves Father Chris’s return succeeds and Lesage’s ‘rital’ plus four ships imply a second traveler.",
      },
    ],
    spec,
    dynamic: {
      defaultMode: "all",
      modes: [
        { id: "all", label: "As narrated (open)", note: "Follows the printed ending: Miami flight unfinished, Valentin’s cave killer unsettled, Lesage’s Río Hato arrival unexplained." },
        { id: "closed-loop", label: "Suppose loop closes", note: "Highlights disputed closed-loop and second-traveler readings while keeping textual gaps explicitly flagged." },
      ],
      lenses: [
        { id: "all", label: "Full cross-index" },
        { id: "ships", label: "Ships & renamings", note: "Isolates every capture, renaming, and vessel fate from Santa Charita to Chris’s solo sloop." },
        { id: "confession", label: "Narrator vs. text", note: "Isolates Father Chris’s surface claims alongside contradicting cross-chapter evidence." },
        { id: "clues", label: "Time-seam & riddles", note: "Isolates watches, paid chicken, parish name slip, ‘rital’, Hoodahs, and historical anachronisms." },
      ],
      presets: [
        { id: "full-ledger", label: "All ships & clues", lens: "all", focusId: "cl-preface-michet", note: "Overview of all vessel custody chains and twelve cross-chapter evidence pairings." },
        { id: "ship-custody", label: "Vessel custody chains", lens: "ships", focusId: "sh-santa-charita", note: "Traces Santa Charita to Weald, New Ark, Windward, Magdelena, Castillo Blanco, Sabina, Snow Lady, and the seven Pacific ships." },
        { id: "unreliable-confession", label: "Unreliable confession", lens: "confession", focusId: "cl-preface-michet", note: "Compares Preface vs. Ch. 13 Michet, Estrellita’s hands, Pilar’s rebuttal, Dobkin’s vote reversal, and Chris’s vow casuistry." },
        { id: "time-anomalies", label: "Time-seam & anachronisms", lens: "clues", focusId: "cl-chicken-loop", note: "Highlights watches, paid chicken, the Our Lady of Bethlehem parish slip, ‘rital’, Hoodahs’s name slip, and 1976 Lake Bayana." },
        { id: "suppose-closed", label: "Suppose the loop closes", mode: "closed-loop", note: "Switches to the disputed hypothesis view highlighting closed-loop and second-traveler arguments." },
      ],
      clickAction: "trace",
    },
  };

  const places = {
    settlements: {},
    titles: {},
    regions: {
      "Ship custody & renamings": [36, 166, 1328, 170],
      "Narrator vs. cross-chapter text": [36, 348, 640, 496],
      "Time-seam clues & riddles": [724, 348, 640, 496],
    },
  };

  const map = {
    version: 1,
    id: "pirate-freedom-board",
    name: "Confession, Ships & Clues",
    title: TITLE,
    author: AUTHOR,
    category: CATEGORY,
    layout: "dense",
    preview: [22, 22, 1356, 916],
    geography: "geography.json",
    places: "places.json",
    books: [],
  };

  writeJSON(path.join(dir, "map.json"), map);
  writeJSON(path.join(dir, "geography.json"), geography);
  writeJSON(path.join(dir, "places.json"), places);
  writeStage(dir, "live");

  return weigh(path.join(dir, "map.json"));
}

module.exports = { buildLedgerBoard };
