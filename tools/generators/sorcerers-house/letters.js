// Sheet 5: sorcerers-house-letters (The 44 Letters, Provenance & Twin-Swap — diagram:board v2)
// Cold-room epistolary dossier derived strictly from the 46-unit primary-text extraction
// (Gene Wolfe, The Sorcerer's House, Tor Books, 2010, pp. 9–302).
//   - Band A (y=152..376): All 44 letters (l01..l44) in two 22-card rows, sender-tinted
//   - Band B (x=36..668, y=394..622): Archival provenance & editorial apparatus (6 cards)
//   - Band C (x=702..1364, y=394..622): Split-testimony prism across recipients (5 cards)
//   - Band D (x=36..1364, y=640..848): Letter 44 twin-swap tribunal (6 evidence cards)
//   - Footer (y=860..924): Sender/badge legend key & epistemic posture note
"use strict";

const path = require("path");
const { weigh } = require("../../kit/write");
const {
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

// Sender visual encoding (Mythograph named palette tints only)
const SENDER_TINT = {
  B: "gold",    // Baxter Dunn (29 outgoing)
  S: "blue",    // Sheldon "Shotgun" Hawes (5 incoming)
  M: "teal",    // Millicent Kay Dunn (3 incoming)
  O: "violet",  // Orizia Pogach (3 incoming)
  D: "green",   // Doris Rose Griffin (2 incoming)
  G: "orange",  // George J. Dunn (1 incoming)
  Q: "rose",    // Contested "George" in Letter 44 (1)
};

const SENDER_NAME = {
  B: "Bax",
  S: "Shell",
  M: "Millie",
  O: "Orizia",
  D: "Doris",
  G: "George",
  Q: "“George”",
};

const RECIPIENT_NAME = {
  B: "Bax",
  S: "Shell",
  M: "Millie",
  O: "Orizia",
  G: "George",
};

// All 44 letters in Compiler's reading order with exact Tor Books (2010) locators,
// sender/recipient tags, epistolary seams, and Track B citations.
const LETTERS = [
  {
    n: 1, s: "B", r: "S", pp: "9–10", cite: "L01", title: "Your Old Cellmate",
    lenses: ["provenance"],
    note: "Bax writes former cellmate Shell from Room 12 of the Riverman Inn after his fraud prison term, asking for news and hinting at a small touch before taking the house.",
  },
  {
    n: 2, s: "B", r: "G", pp: "11–21", cite: "L02", title: "Your Brother",
    lenses: ["provenance", "splits"],
    note: "Squatting at the vacant Black House, Bax sees Emlyn vanish through a closed window and receives the deed from Martha Murrey. His tactful paper-mail excuse hides a pawned laptop.",
  },
  {
    n: 3, s: "B", r: "S", pp: "23–24", cite: "L03", title: "From One Big House to Another",
    lenses: [],
    note: "Bax reports owning the Black House with running water, broken panes, and shifting extra rooms, quitting his job hunt. He never uses the word haunted that Shell echoes later.",
  },
  {
    n: 4, s: "B", r: "G", pp: "25–29", cite: "L04", title: "Fisherman’s Luck",
    lenses: ["splits"],
    note: "Admitting he pawned his laptop on Broad Street, Bax recovers Emlyn’s dropped triannulus, aligns three fish, fails at angling, accepts a neighbor’s catch, and finds an opal ring inside a catfish.",
  },
  {
    n: 5, s: "B", r: "G", pp: "31–42", cite: "L05", title: "So Many Shades of Black",
    lenses: [],
    note: "A jeweler sees cheap glass until the catfish ring shifts; Doris gives Bax late husband Ted’s wedding band at Lakeshore Inn; Bax frees fox Winkle from an attic cage and notes being identical twins.",
  },
  {
    n: 6, s: "S", r: "B", pp: "43–44", cite: "L06", title: "Fresh Air", incoming: true,
    lenses: ["provenance"],
    note: "First counter-voice: Shell addresses Bax as Prof, hopes for September parole before Halloween, and calls the house haunted despite Letter 3 avoiding that word. Donor is uncredited in Compiler’s Note.",
  },
  {
    n: 7, s: "B", r: "G", pp: "45–50", cite: "L07", title: "Bax Takes a Beating",
    lenses: [],
    note: "Drafted across twenty-four hours: fairy ring, jeweler calling the stone a fire opal, attic treetops, and Ieuan’s brutal assault halted by a vanishing ringed rescuer whom Bax misidentifies.",
  },
  {
    n: 8, s: "B", r: "G", pp: "51–62", cite: "L08", title: "The Good Boy",
    lenses: [],
    note: "Martha tends Bax’s bruises and gets him a phone; exterior count reveals five ground-floor corners; Winkle speaks; Emlyn parleys upstairs, denying his father saved Bax, while Winkle steals the longlight.",
  },
  {
    n: 9, s: "B", r: "G", pp: "63–77", cite: "L09", title: "Sorcery",
    lenses: [],
    note: "Emlyn teaches three-by-three numen and facefox lore; a helical stair behind the pantry reaches Ieuan’s room, Goldwurm’s Spire view, and three gold coins. Retroactively drafted on attic paper before Martha’s dinner.",
  },
  {
    n: 10, s: "B", r: "S", pp: "79–80", cite: "L10", title: "Tough Question", seam: true,
    lenses: ["provenance"],
    note: "Order or censorship seam: Bax asks Shell for a buyer for three attic gold coins while concealing that he already pawned the smallest Corinthian coin at Letter 9’s close.",
  },
  {
    n: 11, s: "B", r: "G", pp: "81–88", cite: "L11", title: "Of Various Women",
    lenses: [],
    note: "During dinner at Martha’s seven miles away, Star Paxton is killed next door; Officer Kate Finn drives Bax home; Bax sinks a severed leg; a midnight lover bursts a cash-stuffed mattress.",
  },
  {
    n: 12, s: "B", r: "G", pp: "89–98", cite: "L12", title: "A Big Deal in Prospect", seam: true,
    lenses: [],
    note: "Time seam opens at full dark yet collapses midday errands into one sitting. Bax sews mattress bills, coerces reporter Cathy Ruth, and learns from Doris he is Alexander Skotos’s missing heir.",
  },
  {
    n: 13, s: "S", r: "B", pp: "99", cite: "L13", title: "Mouthpiece", incoming: true,
    lenses: ["provenance"],
    note: "Shell recommends publicity-hungry attorney Ben Ramsey through car-thief Rick and warns Bax away from women before hearing of the mattress cash. Incoming provenance is omitted from Compiler’s Note.",
  },
  {
    n: 14, s: "B", r: "G", pp: "101–109", cite: "L14", title: "Is It a Ghost?", seam: true,
    lenses: [],
    note: "Frame seam cites ordered suits before morning interruption. Jim Hardaway details the 960-acre Skotos Strip and pistols; a nurse dies; locksmith Les Nilsen opens the garage, exposing a six-wheeled limousine and trunk.",
  },
  {
    n: 15, s: "B", r: "S", pp: "111–112", cite: "L15", title: "Women",
    lenses: ["splits"],
    note: "Answering Letter 13, Bax discusses parole check-ins, compares shrewd tattooed Doris with his small Asian lover, and expresses warm devotion to Shell that clashes with Letter 17’s friendless plea to Millie.",
  },
  {
    n: 16, s: "M", r: "B", pp: "113–115", cite: "L16", title: "Be Careful", incoming: true,
    lenses: ["provenance"],
    note: "Millie reveals George shreds Bax’s letters into greasy trash while she tapes them together, reports Madame Orizia’s real crystal warns of twin peril, and sets up secret afternoon mail.",
  },
  {
    n: 17, s: "B", r: "M", pp: "117–119", cite: "L17", title: "A Tramp",
    lenses: ["splits"],
    note: "Flattering Millie as a friendless man with only one friend, Bax invites George anyway, finds chained dwarf Quorn in Ieuan’s empty room, and evicts limping tramp Nick and his terrier.",
  },
  {
    n: 18, s: "B", r: "M", pp: "121–134", cite: "L18", title: "Lupine",
    lenses: [],
    note: "Bax pays Nick forty dollars to sink a severed head, fails to sell a gold coin in Port Saint Jude, endures warped time down the Skotos Strip, meets Ted’s ghost and Lupine.",
  },
  {
    n: 19, s: "O", r: "B", pp: "135–136", cite: "L19", title: "The Professional", incoming: true,
    lenses: ["provenance"],
    note: "Mrs. O. Pogach diagnoses the house as an occult node, quotes five hundred to five thousand dollars plus travel beyond a hundred miles, and promises imminent astral contact. Donor uncredited.",
  },
  {
    n: 20, s: "B", r: "G", pp: "137–153", cite: "L20", title: "A Very Strange House",
    lenses: [],
    note: "Nick refurnishes the house with a July payment cue clashing against Letter 9’s summer. Winkle and Toby are familiars; a bedroom window opens onto primeval woods with astral Orizia; AQ1313 returns.",
  },
  {
    n: 21, s: "B", r: "S", pp: "155–157", cite: "L21", title: "Who Was He?",
    lenses: ["splits"],
    note: "Parallel to Letter 22: Bax gloats over the gun aimed at George, fakes parole work through A Plus Tutors, asks Shell to investigate Skotos and Mary King, and hides Winker’s fox shape.",
  },
  {
    n: 22, s: "B", r: "M", pp: "159–171", cite: "L22", title: "Silver Bullets",
    lenses: ["splits"],
    note: "Parallel to Letter 21: Emlyn names disguise-master Zwart and admits summoning Lupine; Bax passes Urban Trelawny’s three proofs at 271 Wilson before George bursts in, strikes Officer Finn, and is jailed.",
  },
  {
    n: 23, s: "B", r: "G", pp: "173–196", cite: "L23", title: "Silver Bullets (second)",
    lenses: ["splits"],
    note: "Claiming the Skotos Strip, check, and cased flintlocks, Bax drives a warped lane past Kiki and a roadside double to Lakeshore Inn, confirms silver bullets, and offers to back Finn against George.",
  },
  {
    n: 24, s: "S", r: "B", pp: "197–198", cite: "L24", title: "Never Trust", incoming: true,
    lenses: ["provenance"],
    note: "Shell warns against juggling two women and reports cat burglar Iron Mike was grilled six months earlier by the Greek and a silent torpedo, years after Skotos’s staged funeral. Donor uncredited.",
  },
  {
    n: 25, s: "B", r: "O", pp: "199–200", cite: "L25", title: "The Hitchhiker",
    lenses: ["provenance", "splits"],
    note: "First split of the Lakeshore return night: apologizing for the forest trance, Bax feeds Orizia only vanishing hitchhiker Mary King past a ruined church while omitting wolves, Kiki, and the double.",
  },
  {
    n: 26, s: "B", r: "M", pp: "201–208", cite: "L26", title: "Bax Investigates",
    lenses: ["splits"],
    note: "Second split of the Lakeshore night: Bax tells Millie only of shooting a giant wolf on the rutted road, omits Mary King and silver, and learns at 811 Walnut of Mr. Black.",
  },
  {
    n: 27, s: "B", r: "S", pp: "209–210", cite: "L27", title: "Remember the Pistols?",
    lenses: ["splits"],
    note: "Third split of the Lakeshore night: confirming the Greek match and sending a care package, Bax ducks the two-women warning, calls the wolf ‘the animal’, and begs flintlock combat tips.",
  },
  {
    n: 28, s: "B", r: "G", pp: "211–220", cite: "L28", title: "Cherchez la Femme",
    lenses: ["splits"],
    note: "Sleepless after Garden of Happiness dinner, Bax links Zwart Black and Skotos via Jake Jacobs’s V-stick clues; Toby phones about Les picking the scratching trunk; Winker warns Cathy and Toby vanished.",
  },
  {
    n: 29, s: "O", r: "B", pp: "221–222", cite: "L29", title: "Help Is on the Way", incoming: true,
    lenses: ["provenance"],
    note: "Flying to Medicine Man Hilton, Orizia proposes Bax himself is the occult locus and privately dismisses Millie’s werewolf tale on silver-bullet grounds. Incoming donor is uncredited in Compiler’s Note.",
  },
  {
    n: 30, s: "M", r: "B", pp: "223–224", cite: "L30", title: "Freedom", incoming: true,
    lenses: ["provenance"],
    note: "Millie writes that George made bail at the Hilton, shrewdly catches Orizia’s disbelief in werewolves corroborating Letter 29, and invites Bax to her spare room. Incoming donor is uncredited.",
  },
  {
    n: 31, s: "B", r: "M", pp: "225–233", cite: "L31", title: "Get Out—and Got Out",
    lenses: ["dispute"],
    note: "Descending the cellar cavern, Bax expels Quorn by house ownership, saves Orizia and Cathy, and receives Winker’s Fox Sword. Outside, George frees skeletal Nicholas from the trunk and vanishes indoors.",
  },
  {
    n: 32, s: "S", r: "B", pp: "235–236", cite: "L32", title: "A Request", incoming: true,
    lenses: ["provenance"],
    note: "Shell thanks Bax for the care package, shares Bax’s address with Vicki, reports no fresh lead on the Greek, sends pistol tips, and cryptically asks where the shot went. Donor uncredited.",
  },
  {
    n: 33, s: "M", r: "B", pp: "237–239", cite: "L33", title: "On the Home Front", incoming: true, seam: true,
    lenses: ["provenance"],
    note: "Order seam: replies to Letter 31 days later with a swimsuit photo and Orizia’s Hilton twin mistake, yet the Compiler prints it ahead of Letter 34, written on Letter 31’s own morning.",
  },
  {
    n: 34, s: "B", r: "M", pp: "241–250", cite: "L34", title: "Fox and Wolf", seam: true,
    lenses: ["provenance"],
    note: "Occurs on Letter 31’s morning, days before Letter 33. Library files link Martha, Zwart, and Skotos in GEAS; visiting twin Thelma Naber leads Martha to admit birthing all four boys.",
  },
  {
    n: 35, s: "B", r: "S", pp: "251–253", cite: "L35", title: "The Duelist",
    lenses: [],
    note: "Drafted over two days, Bax clears clogged touchholes, shoots river bottles, checks antique-gun rules with George’s lawyer, schedules a range, and solicits gunfight tricks while offering a GEAS parole letter.",
  },
  {
    n: 36, s: "B", r: "G", pp: "255–260", cite: "L36", title: "Wherever You Are",
    lenses: ["splits"],
    note: "Fourth split of the Lakeshore shooting: Bax admits the wolf reverted to a writhing naked man. Nick feeds a false trough-origin cover story, while Winker slips into the barricaded bedroom.",
  },
  {
    n: 37, s: "G", r: "B", pp: "261–262", cite: "L37", title: "The Challenge", incoming: true,
    lenses: ["provenance", "dispute"],
    note: "Only indisputable letter by George: boasts an unnamed girl showed him an ageless gold realm, notes the butler showed him the pistols, and challenges Bax to a mutual-will duel. Donor uncredited.",
  },
  {
    n: 38, s: "B", r: "M", pp: "263–270", cite: "L38", title: "Manjushri",
    lenses: [],
    note: "Winker guides Bax through the dragon fireplace screen to Musashi and Manjushri, who urges allying with Kate Finn. Bax hires Finn off-duty, triggers George’s re-arrest, and conceals Letter 37.",
  },
  {
    n: 39, s: "S", r: "B", pp: "271–272", cite: "L39", title: "Be Cool", incoming: true,
    lenses: ["provenance"],
    note: "Post-lag reply to Letter 35: Shell recommends shooting first under ten yards in dim light and packing dirt in an enemy’s touchhole, arriving after George’s challenge and re-arrest. Donor uncredited.",
  },
  {
    n: 40, s: "D", r: "B", pp: "273–274", cite: "L40", title: "Dear John", incoming: true,
    lenses: ["provenance"],
    note: "Doris breaks up bluntly, calling Bax crazy like poor Kiki and an ex-con, quits Country Hill for Minneapolis, and leaves Ted’s ring temporarily with Bax. Incoming donor is uncredited.",
  },
  {
    n: 41, s: "B", r: "G", pp: "275–287", cite: "L41", title: "The Riverman", seam: true,
    lenses: ["splits", "dispute"],
    note: "Simultaneous with Letter 42’s PS: Lupine ambushes Bax’s party at the Strip; trunk-locked Nicholas phones mid-battle; the flaming Fox Sword summons Three Rivermen; Old Nick unmasks as Zwart; Martha urges Bax to stay.",
  },
  {
    n: 42, s: "D", r: "B", pp: "289–291", cite: "L42", title: "A Terrible Mistake", incoming: true, seam: true,
    lenses: ["provenance", "splits"],
    note: "Overlaps Letter 41: weeping Ted leaves a wet TAG cloth, reversing Doris’s breakup. Her PS shows Nick, George, Orizia, and Doris trapping Nicholas, refuting Letter 43 while raising a car-trunk puzzle.",
  },
  {
    n: 43, s: "O", r: "B", pp: "293–294", cite: "L43", title: "Final Report", incoming: true,
    lenses: ["provenance", "splits"],
    note: "Addressed to Bax though Compiler’s Note credits only letters from Bax: Orizia falsely claims solo capture of Nicholas, misses all house magic, advises mailing him to a museum, and bills $4,387.76.",
  },
  {
    n: 44, s: "Q", r: "M", pp: "295–297", cite: "L44", title: "Home", contested: true,
    lenses: ["dispute"],
    note: "Signed George after an unnarrated non-duel, yet authorship is disputed: claims Bax entered faerie forever, quits George’s job, assumes Bax’s wealth, Fox Sword, and loyal fox Winkle, and writes in Bax’s scholarly Dickens-and-Grimm voice.",
  },
];

function buildLettersBoard(outBase) {
  const dir = resolveSheetDir(IDS.sheets.letters, outBase);
  const st = sourceTable();
  const ref = (list) => st.refs(list);

  // Register all 46 primary-text citations cleanly in deterministic reading order
  // so every index is stable and every source is cited.
  const allCiteKeys = [
    ...Array.from({ length: 44 }, (_, i) => `L${String(i + 1).padStart(2, "0")}`),
    "COMPILER",
    "NAMES",
  ];
  for (const key of allCiteKeys) st.add(CITE[key]);

  const spec = [
    // =========================================================================
    // HEADER SUMMARY BESIDE CARTOUCHE (Cartouche centered at [248, 94])
    // =========================================================================
    {
      mark: "text",
      at: [500, 62],
      text: curly("All forty-four letters, archive provenance, split accounts and Letter 44"),
      style: "label",
      anchor: "start",
      tint: "ink",
    },
    {
      mark: "text",
      at: [500, 88],
      text: curly("Select any card for page proof; switch lenses or hypotheses in View"),
      style: "caption",
      anchor: "start",
      tint: "ink",
    },
    {
      mark: "rule",
      points: [[500, 108], [1356, 108]],
      tint: "ink",
      line: "dotted",
      weight: 1.0,
    },
    { mark: "dot", at: [512, 130], r: 5, shape: "square", tint: "gold", label: "44 letters", side: "right", size: 11 },
    { mark: "dot", at: [634, 130], r: 5, shape: "square", tint: "blue", label: "6 provenance files", side: "right", size: 11 },
    { mark: "dot", at: [816, 130], r: 5, shape: "circle", tint: "red", label: "5 split accounts", side: "right", size: 11 },
    { mark: "dot", at: [984, 130], r: 5, shape: "diamond", tint: "rose", label: "6 swap clues", side: "right", size: 11 },
    { mark: "dot", at: [1140, 130], r: 5, shape: "diamond", tint: "teal", label: "46 / 46 units indexed", side: "right", size: 11 },

    // =========================================================================
    // BAND A: ALL 44 LETTERS (y = 168 .. 376, x = 36 .. 1364)
    // =========================================================================
    {
      mark: "band",
      box: [36, 168, 1328, 208],
      label: curly("Forty-four letters in Compiler’s reading order"),
      side: "top",
      anchor: "start",
      tint: "gold",
      line: "solid",
      weight: 1.2,
      lens: ["all", "correspondence"],
    },
  ];

  // Populate two evenly spaced rows of 22 compact clickable letter cards:
  //   w = 54, gap = 5 => 22*54 + 21*5 = 1293px; x0 = 54 => x = 54..1347 inside [36..1364]
  //   Row 1 (L1..L22): y = 198, h = 72 (198..270)
  //   Row 2 (L23..L44): y = 288, h = 72 (288..360)
  for (let i = 0; i < LETTERS.length; i++) {
    const item = LETTERS[i];
    const row = i < 22 ? 0 : 1;
    const col = i % 22;
    const x = 54 + col * 59;
    const y = row === 0 ? 198 : 288;
    const id = `l${String(item.n).padStart(2, "0")}`;
    const pairTag = `${item.s === "Q" ? "?" : item.s} to ${item.r}`;
    const compactPages = item.pp.includes("–")
      ? item.pp.replace(/(\d+)–(\d+)/, (_, a, b) => (a.length === 3 && b.length === 3 && a[0] === b[0] ? `${a}–${b.slice(1)}` : `${a}–${b}`))
      : `p.${item.pp}`;

    const citeList = [CITE[item.cite]];
    if (item.incoming) citeList.push(CITE.COMPILER);
    if (item.n === 44) citeList.push(CITE.COMPILER);
    if (item.n === 41 || item.n === 42) citeList.push(CITE.L43);

    const card = {
      mark: "card",
      id,
      name: item.contested
        ? curly(`Letter 44 · “Home” · Signed George to Millie`)
        : curly(`Letter ${item.n} · ${SENDER_NAME[item.s]} to ${RECIPIENT_NAME[item.r]}`),
      box: [x, y, 54, 72],
      title: `L${item.n}`,
      text: `${pairTag}\n${compactPages}`,
      shape: "page",
      align: "middle",
      tint: SENDER_TINT[item.s],
      line: item.contested ? "double" : (item.incoming ? "dashed" : "solid"),
      weight: item.contested ? 1.8 : 1.1,
      size: 11,
      locator: curly(`Letter ${item.n}, “${item.title},” ${item.pp.includes("–") ? "pp." : "p."} ${item.pp}`),
      note: curly(item.note),
      refs: ref(citeList),
      lens: ["all", "correspondence", ...item.lenses],
    };

    if (item.contested) {
      card.when = { hypothesis: "bax-as-george", tint: "red", line: "dashed", weight: 2.2 };
    } else if (item.seam) {
      card.when = { hypothesis: "compiler-blindspots", tint: "red", line: "dashed", weight: 2.2 };
    }

    spec.push(card);
  }

  // =========================================================================
  // BAND B: ARCHIVAL PROVENANCE & EDITORIAL APPARATUS (x = 36 .. 668, y = 394 .. 622)
  // =========================================================================
  spec.push(
    {
      mark: "band",
      box: [36, 394, 632, 228],
      label: curly("Letter provenance and Compiler’s back matter"),
      side: "top",
      anchor: "start",
      tint: "blue",
      line: "solid",
      weight: 1.2,
      lens: ["all", "provenance"],
    },
    {
      mark: "card",
      id: "donor-millie",
      name: curly("Millie and George’s papers"),
      box: [48, 422, 294, 58],
      title: curly("Millie and George’s papers"),
      text: curly("Loaned bulk & taped trash letters (L16, u45)"),
      shape: "page",
      align: "left",
      tint: "teal",
      size: 11,
      locator: curly("Letter 16, p. 114; Compiler’s Note, p. 299"),
      note: curly("Millie salvaged and taped Bax’s shredded letters out of greasy kitchen trash, then loaned the archive’s bulk alongside her missing husband George’s papers roughly a decade later."),
      refs: ref([CITE.L16, CITE.COMPILER]),
      lens: ["all", "provenance"],
    },
    {
      mark: "card",
      id: "donor-orizia",
      name: curly("Orizia Pogach donation"),
      box: [362, 422, 294, 58],
      title: curly("Orizia Pogach donation"),
      text: curly("Letters received from Bax (L25; u45)"),
      shape: "page",
      align: "left",
      tint: "violet",
      size: 11,
      locator: curly("Letter 25, pp. 199–200; Compiler’s Note, p. 299"),
      note: curly("Mrs. Orizia Pogach turned over letters she received from Baxter Dunn, accounting for Letter 25 yet never explaining how her three letters to Bax entered the book."),
      refs: ref([CITE.L25, CITE.COMPILER]),
      lens: ["all", "provenance"],
    },
    {
      mark: "card",
      id: "donor-tina",
      name: curly("Tina Hawes Kojac sale"),
      box: [48, 488, 294, 58],
      title: curly("Tina Hawes Kojac sale"),
      text: curly("Sold late Shell’s Bax letters via ad (u45)"),
      shape: "page",
      align: "left",
      tint: "blue",
      size: 11,
      locator: curly("Compiler’s Note, p. 299"),
      note: curly("Responding to the Compiler’s advertisement, Tina Hawes Kojac sold the seven letters her late father Sheldon Hawes received from Bax—not the five undated letters Shell wrote."),
      refs: ref([CITE.COMPILER, CITE.L01, CITE.L03, CITE.L10, CITE.L15, CITE.L21, CITE.L27, CITE.L35]),
      lens: ["all", "provenance"],
    },
    {
      mark: "card",
      id: "gap-incoming",
      name: curly("Missing donor: 14 incoming letters"),
      box: [362, 488, 294, 58],
      title: curly("Missing donor: 14 incoming letters"),
      text: curly("L6, 13, 16, 19, 24, 29–30,\n32–33, 37, 39–40, 42–43"),
      shape: "page",
      align: "left",
      tint: "red",
      line: "dashed",
      size: 11,
      locator: curly("Compiler’s Note, pp. 299–300"),
      note: curly("No credited donor covers fourteen letters mailed to Bax from Shell, Millie, Orizia, Doris, and George. Likely gathered at the Black House when George managed Bax’s estate."),
      refs: ref([
        CITE.COMPILER, CITE.L06, CITE.L13, CITE.L16, CITE.L19, CITE.L24,
        CITE.L29, CITE.L30, CITE.L32, CITE.L33, CITE.L37, CITE.L39, CITE.L40, CITE.L42, CITE.L43,
      ]),
      lens: ["all", "provenance"],
      when: { hypothesis: "compiler-blindspots", tint: "red", line: "dashed", weight: 2.2 },
    },
    {
      mark: "card",
      id: "u45-compiler",
      name: curly("Compiler’s Note · Dates stripped"),
      box: [48, 554, 294, 58],
      title: curly("Compiler’s Note · dates stripped"),
      text: curly("Wrong dates cut; logical order; empty locker"),
      shape: "page",
      align: "left",
      tint: "ink",
      line: "dashed",
      size: 11,
      locator: curly("Compiler’s Note, pp. 299–300"),
      note: curly("Strips all dates after finding half of Bax’s wrong, imposing a conjectural order while confirming Riverscene, Black House, Sentinel files, two disappearances, and the empty sword cabinet."),
      refs: ref([CITE.COMPILER, CITE.L44]),
      lens: ["all", "provenance", "dispute"],
      when: { hypothesis: ["bax-as-george", "compiler-blindspots"], tint: "red", line: "dashed", weight: 2.2 },
    },
    {
      mark: "card",
      id: "u46-names",
      name: curly("Significant Names · Split glossary"),
      box: [362, 554, 294, 58],
      title: curly("Significant Names · split glossary"),
      text: curly("Splits Zwart/Nick, Winker/Winkle;\nomits Nicholas, Riverman, Mama"),
      shape: "page",
      align: "left",
      tint: "ink",
      line: "dashed",
      size: 11,
      locator: curly("Significant Names, pp. 301–302"),
      note: curly("Lists thirty-six names with blunt supernatural labels clashing against Compiler’s Note skepticism; splits Zwart from Nick and Winker from Winkle; omits Nicholas, Riverman, Mama, and Nina O’Brien."),
      refs: ref([CITE.NAMES, CITE.COMPILER, CITE.L41]),
      lens: ["all", "provenance"],
      when: { hypothesis: "compiler-blindspots", tint: "red", line: "dashed", weight: 2.2 },
    },

    // Clean interior structural link inside Band B (20px open horizontal gap)
    { mark: "link", from: "u45-compiler", to: "u46-names", bend: "straight", arrow: "none", tint: "ink", line: "dotted", weight: 1.4, lens: ["all", "provenance"] },

    // =========================================================================
    // BAND C: SPLIT-TESTIMONY PRISM (x = 702 .. 1364, y = 394 .. 622)
    // =========================================================================
    {
      mark: "band",
      box: [702, 394, 662, 228],
      label: curly("Split-testimony prism across recipients"),
      side: "top",
      anchor: "start",
      tint: "red",
      line: "solid",
      weight: 1.2,
      lens: ["all", "splits"],
    },
    {
      mark: "card",
      id: "split-vampire",
      name: curly("Nicholas capture · L41–L43"),
      box: [714, 422, 311, 58],
      title: curly("Nicholas capture · L41–L43"),
      text: curly("Nicholas’s call & Doris’s PS refute Orizia"),
      shape: "box",
      align: "left",
      tint: "violet",
      size: 11,
      locator: curly("Letters 41–43, pp. 282–294"),
      note: curly("Orizia boasts solo credit for locking the vampire and bills $4,387.76, yet Nicholas’s mid-battle phone call and Doris’s postscript prove Nick, George, Doris, and Orizia cornered him together."),
      refs: ref([CITE.L41, CITE.L42, CITE.L43]),
      lens: ["all", "splits", "provenance"],
    },
    {
      mark: "card",
      id: "split-laptop",
      name: curly("Laptop lie · L2 vs. L4"),
      box: [1041, 422, 311, 58],
      title: curly("Laptop lie · L2 vs. L4"),
      text: curly("Tactful paper-mail pose vs. pawned laptop"),
      shape: "box",
      align: "left",
      tint: "gold",
      size: 11,
      locator: curly("Letter 2, p. 11; Letter 4, p. 25"),
      note: curly("In Letter 2 Bax tells George he chose paper mail out of polite tact, then confesses two letters later that he actually pawned his laptop on Broad Street."),
      refs: ref([CITE.L02, CITE.L04]),
      lens: ["all", "splits"],
    },
    {
      mark: "card",
      id: "split-arrest",
      name: curly("George’s arrest · L21–L28"),
      box: [714, 488, 311, 58],
      title: curly("George’s arrest · L21–L28"),
      text: curly("Gloats to Shell; grieves to Millie; aids police"),
      shape: "box",
      align: "left",
      tint: "orange",
      size: 11,
      locator: curly("Letters 21–23, 28, pp. 155–196, 211–220"),
      note: curly("Bax gloats to Shell over the gun held on George, performs sorrow for Millie, offers to protect Finn and Perrotta against George’s brutality claim, yet promises George help."),
      refs: ref([CITE.L21, CITE.L22, CITE.L23, CITE.L28]),
      lens: ["all", "splits"],
    },
    {
      mark: "card",
      id: "split-friendless",
      name: curly("Friendless pitch · L15 vs. L17"),
      box: [1041, 488, 311, 58],
      title: curly("Friendless pitch · L15 vs. L17"),
      text: curly("Loyal to Shell vs. ‘Only one friend’ to Millie"),
      shape: "box",
      align: "left",
      tint: "teal",
      size: 11,
      locator: curly("Letter 15, p. 112; Letter 17, p. 119"),
      note: curly("Two letters after swearing warm loyalty to cellmate Shell, Bax flatters Millie as a friendless man claiming only one friend in order to secure her secret alliance."),
      refs: ref([CITE.L15, CITE.L17]),
      lens: ["all", "splits"],
    },
    {
      mark: "card",
      id: "split-lakeshore",
      name: curly("Lakeshore four-way split · L23–L36"),
      box: [714, 554, 638, 58],
      title: curly("Lakeshore four-way split · L23–L36"),
      text: curly("Ghost Mary King (Orizia) · giant wolves (Millie) · ‘the animal’ (Shell) · naked man (L36)"),
      shape: "box",
      align: "left",
      tint: "red",
      size: 11,
      locator: curly("Letters 23, 25–27, 36, pp. 173–210, 257–258"),
      note: curly("One drive home from Lakeshore fractures into four mutually tailored versions: vanishing hitchhiker Mary King for Orizia, giant wolves for Millie, a vague animal for Shell, and a reverting naked man in Letter 36."),
      refs: ref([CITE.L23, CITE.L25, CITE.L26, CITE.L27, CITE.L36]),
      lens: ["all", "splits"],
    },

    // Clean cross-gutter link across empty x=668..702 channel (zero collisions)
    { mark: "link", from: "donor-orizia", to: "split-vampire", bend: "straight", arrow: "both", tint: "violet", line: "dotted", weight: 1.2 },

    // =========================================================================
    // BAND D: LETTER 44 TWIN-SWAP TRIBUNAL (x = 36 .. 1364, y = 640 .. 848)
    // =========================================================================
    {
      mark: "band",
      box: [36, 640, 1328, 208],
      label: curly("Letter 44 tribunal · Twin-swap clues"),
      side: "top",
      anchor: "start",
      tint: "rose",
      line: "solid",
      weight: 1.2,
      lens: ["all", "dispute"],
    },
    // Row 1 (y=668, h=72): Clue 1 (swap-winkle), Clue 2 (swap-voice), Clue 3 (swap-sword)
    {
      mark: "card",
      id: "swap-winkle",
      name: curly("Clue 1 · Winkle’s voluntary attachment"),
      box: [48, 668, 424, 72],
      title: curly("Clue 1 · Winkle’s voluntary attachment"),
      text: curly("Surface: Bax’s pet fox adopts reformed George\nSwap: loyal kitsune follows her true master"),
      shape: "box",
      align: "left",
      tint: "ink",
      line: "dashed",
      size: 11,
      locator: curly("Letter 41, pp. 279–286; Letter 44, p. 297"),
      note: curly("Letter 44 says Bax’s sleek red fox voluntarily attached herself to the writer and will roam the lakeside cabin—remarkable for Bax’s devoted kitsune unless Bax wears George’s name."),
      refs: ref([CITE.L44, CITE.L41, CITE.L31]),
      lens: ["all", "dispute"],
      when: { hypothesis: "bax-as-george", tint: "rose", line: "dashed", weight: 2.2 },
    },
    {
      mark: "card",
      id: "swap-voice",
      name: curly("Clue 2 · Scholarly Dickens voice"),
      box: [488, 668, 424, 72],
      title: curly("Clue 2 · Scholarly Dickens voice"),
      text: curly("Surface: repentant George reads at the library\nSwap: Mopsa, Dickens, Grimm echo Ph.D. Bax"),
      shape: "box",
      align: "left",
      tint: "ink",
      line: "dashed",
      size: 11,
      locator: curly("Letter 44, pp. 295–297; Significant Names, p. 301"),
      note: curly("Though George rarely wrote letters, Letter 44 brims with Mopsa the Fairy, Dickens, Grimm brothers, classical proverbs, and a sly convicted-felon joke echoing scholar Baxter Dunn’s epistolary cadence."),
      refs: ref([CITE.L44, CITE.L37, CITE.NAMES]),
      lens: ["all", "dispute"],
      when: { hypothesis: "bax-as-george", tint: "rose", line: "dashed", weight: 2.2 },
    },
    {
      mark: "card",
      id: "swap-sword",
      name: curly("Clue 3 · Fox Sword custody"),
      box: [928, 668, 424, 72],
      title: curly("Clue 3 · Fox Sword custody"),
      text: curly("Surface: parting keepsake gifted by Bax\nSwap: Winker’s ancient ken stays with Bax"),
      shape: "box",
      align: "left",
      tint: "ink",
      line: "dashed",
      size: 11,
      locator: curly("Letter 31, p. 229; Letter 44, p. 297"),
      note: curly("Bestowed on Bax by Winker and wielded to summon the Rivermen, the ancient Japanese ken travels home with Letter 44’s writer—described as a keepsake yet never surrendered."),
      refs: ref([CITE.L44, CITE.L31, CITE.L41]),
      lens: ["all", "dispute"],
      when: { hypothesis: "bax-as-george", tint: "rose", line: "dashed", weight: 2.2 },
    },
    // Row 2 (y=762, h=72): Clue 4 (swap-martha), Clue 5 (swap-resign), Clue 6 (swap-locker)
    {
      mark: "card",
      id: "swap-martha",
      name: curly("Clue 4 · Martha’s mortal-world plea"),
      box: [48, 762, 424, 72],
      title: curly("Clue 4 · Martha’s mortal-world plea"),
      text: curly("Surface: Bax enters faerie right after L41\nSwap: Bax stays seven-plus years as ‘George’"),
      shape: "box",
      align: "left",
      tint: "ink",
      line: "dashed",
      size: 11,
      locator: curly("Letter 41, pp. 286–287; Letter 44, pp. 295–296"),
      note: curly("In Letter 41 Martha urges Bax to spend time in the mortal world before joining faerie; living as George past Bax’s seven-year death declaration fulfills her counsel."),
      refs: ref([CITE.L41, CITE.L44, CITE.COMPILER]),
      lens: ["all", "dispute"],
      when: { hypothesis: "bax-as-george", tint: "rose", line: "dashed", weight: 2.2 },
    },
    {
      mark: "card",
      id: "swap-resign",
      name: curly("Clue 5 · Immediate job resignation"),
      box: [488, 762, 424, 72],
      title: curly("Clue 5 · Immediate job resignation"),
      text: curly("Surface: rich enough to retire with Millie\nSwap: avoids coworkers spotting an impostor"),
      shape: "box",
      align: "left",
      tint: "ink",
      line: "dashed",
      size: 11,
      locator: curly("Letter 44, pp. 295–297"),
      note: curly("Before returning home, the writer mails his corporate resignation, pre-announces a gentler personality to Millie, and exploits George’s first-time offender record to take a thirty-day library sentence."),
      refs: ref([CITE.L44, CITE.L22]),
      lens: ["all", "dispute"],
      when: { hypothesis: "bax-as-george", tint: "rose", line: "dashed", weight: 2.2 },
    },
    {
      mark: "card",
      id: "swap-locker",
      name: curly("Clue 6 · Empty combination locker"),
      box: [928, 762, 424, 72],
      title: curly("Clue 6 · Empty combination locker"),
      text: curly("Surface: sword lost or stolen years later\nSwap: ‘George’ unlocks cabinet for faerie"),
      shape: "box",
      align: "left",
      tint: "ink",
      line: "dashed",
      size: 11,
      locator: curly("Compiler’s Note, pp. 299–300"),
      note: curly("When George vanishes two years before Compiler’s Note, the basement cabinet with a combination lock holding Kisho Kurofuji’s pre-thirteenth-century ken stands empty with no break-in noted."),
      refs: ref([CITE.COMPILER, CITE.L44]),
      lens: ["all", "dispute", "provenance"],
      when: { hypothesis: "bax-as-george", tint: "rose", line: "dashed", weight: 2.2 },
    },

    // Clean vertical paired links inside Band D (22px open vertical gaps)
    {
      mark: "link",
      from: "swap-sword",
      to: "swap-locker",
      bend: "straight",
      arrow: "end",
      tint: "rose",
      line: "dashed",
      weight: 1.4,
      lens: ["all", "dispute"],
      when: { hypothesis: "bax-as-george", tint: "rose", line: "solid", weight: 2.0 },
    },
    {
      mark: "link",
      from: "swap-winkle",
      to: "swap-martha",
      bend: "straight",
      arrow: "none",
      tint: "rose",
      line: "dotted",
      weight: 1.4,
      lens: ["all", "dispute"],
      when: { hypothesis: "bax-as-george", tint: "rose", line: "solid", weight: 1.8 },
    },
    {
      mark: "link",
      from: "swap-voice",
      to: "swap-resign",
      bend: "straight",
      arrow: "none",
      tint: "rose",
      line: "dotted",
      weight: 1.4,
      lens: ["all", "dispute"],
      when: { hypothesis: "bax-as-george", tint: "rose", line: "solid", weight: 1.8 },
    },

    // =========================================================================
    // FOOTER STRIP (y = 860 .. 924): SENDER KEY & EPISTEMIC POSTURE
    // =========================================================================
    {
      mark: "rule",
      points: [[36, 860], [1364, 860]],
      tint: "ink",
      line: "dotted",
      weight: 0.9,
    },
    {
      mark: "key",
      at: [36, 870],
      width: 218,
      columns: 4,
      size: 11,
      items: [
        { text: "Bax (29)", tint: "gold", shape: "square" },
        { text: "Shell (5)", tint: "blue", shape: "square" },
        { text: "Millie (3)", tint: "teal", shape: "square" },
        { text: "Orizia (3)", tint: "violet", shape: "square" },
        { text: "Doris (2)", tint: "green", shape: "square" },
        { text: "George (1)", tint: "orange", shape: "square" },
        { text: "Contested L44", tint: "rose", line: "double" },
        { text: "Uncredited incoming (14)", tint: "ink", line: "dashed" },
      ],
    },
    {
      mark: "text",
      at: [942, 886],
      text: curly("Letter 44 authorship remains open and disputed"),
      style: "label",
      anchor: "start",
      tint: "rose",
      size: 11.5,
    },
    {
      mark: "text",
      at: [942, 910],
      text: curly("Switch hypotheses in View to test subtext or Compiler gaps"),
      style: "caption",
      anchor: "start",
      tint: "ink",
      size: 11,
    }
  );

  // Clean vertical link from u45-compiler (x=48..344, y=554..610) to Band D?
  // Wait: u45-compiler directly links to swap-locker only via a clean vertical-horizontal elbow in the open alley y=631!
  // Let's trace: from u45-compiler bottom center [196, 610] -> [196, 631] -> [1140, 631] -> [1140, 670] (swap-sword? No, swap-sword is at y=670, swap-locker is at y=760!).
  // Instead, swap-locker sits in Row 2 Col 3 and u45-compiler sits in Row 3 Col 1 — no long cross-sheet link needed when both carry refs + hypothesis highlighting!

  const geography = {
    chart: "diagram",
    archetype: "board",
    brief: BRIEF,
    edition: curly("Letters 1–44 · Tor, 2010"),
    cartouche: [248, 94],
    subtitle: curly("Provenance, split accounts and Letter 44"),
    note: curly("Maps all forty-four letters of The Sorcerer’s House alongside Compiler’s Note and Significant Names. Tracks how three credited donors leave fourteen incoming letters unaccounted for, compares Bax’s incompatible accounts across correspondents, and weighs six converging clues on whether Letter 44’s ‘George’ is reformed George or Bax in disguise. Toggle hypotheses in View to test each reading while keeping Letter 44’s authorship strictly disputed."),
    sources: st.list,
    hypotheses: [
      {
        id: "surface-george",
        group: "reading",
        label: curly("Surface text · Reformed George"),
        default: true,
        locator: curly("Letter 44, pp. 295–297"),
        refs: ref([CITE.L44]),
        note: curly("Reads Letter 44 at face value: George survives the non-duel, takes over Bax’s estate after Bax stays in faerie, and reforms into a gentle husband for Millie."),
      },
      {
        id: "bax-as-george",
        group: "reading",
        label: curly("Subtext · Bax as George"),
        default: false,
        locator: curly("Letter 44, pp. 295–297; Compiler’s Note, pp. 299–300"),
        refs: ref([CITE.L44, CITE.COMPILER, CITE.L41]),
        note: curly("Highlights Letter 44 and all six twin-swap clues (Winkle’s attachment, Fox Sword, Dickens voice, resignation, Martha’s plea, and the empty combination-locked basement cabinet). Disputed subtext."),
      },
      {
        id: "compiler-blindspots",
        group: "reading",
        label: curly("Editorial filter · Compiler gaps"),
        default: false,
        locator: curly("Compiler’s Note, pp. 299–300; Significant Names, pp. 301–302"),
        refs: ref([CITE.COMPILER, CITE.NAMES, CITE.L10, CITE.L33, CITE.L34, CITE.L41, CITE.L42]),
        note: curly("Highlights the fourteen uncredited incoming letters, stripped dates, Significant Names identity splits, and out-of-order or simultaneous dispatches (Letters 10, 12, 14, 33, 34, 41, and 42)."),
      },
    ],
    spec,
    dynamic: {
      defaultMode: "surface-george",
      modes: [
        {
          id: "surface-george",
          label: curly("Surface text · Reformed George"),
          note: curly("Default balanced view showing all forty-four letters, donor records, split accounts, and disputed Letter 44 clues."),
        },
        {
          id: "bax-as-george",
          label: curly("Subtext · Bax as George"),
          note: curly("Emphasizes Letter 44, the empty cabinet in Compiler’s Note, and the six converging twin-swap clues while leaving authorship open."),
        },
        {
          id: "compiler-blindspots",
          label: curly("Editorial filter · Compiler gaps"),
          note: curly("Emphasizes stripped dates, missing incoming-letter donors, Significant Names splits, and sequence seams."),
        },
      ],
      lenses: [
        { id: "all", label: curly("Full board") },
        {
          id: "correspondence",
          label: curly("All 44 letters"),
          note: curly("Isolates all forty-four letters in the Compiler’s reading order, tinted by sender with dashed borders for uncredited incoming dispatches."),
        },
        {
          id: "provenance",
          label: curly("Provenance & back matter"),
          note: curly("Isolates the three credited donors, fourteen uncredited incoming letters, Compiler’s Note, and Significant Names."),
        },
        {
          id: "splits",
          label: curly("Split testimony"),
          note: curly("Isolates Bax’s tailored contradictions across Shell, George, Millie, and Orizia, plus Orizia’s refuted vampire report."),
        },
        {
          id: "dispute",
          label: curly("Letter 44 dispute"),
          note: curly("Isolates Letter 44 and the six converging clues testing reformed George against Bax impersonating his twin."),
        },
      ],
      presets: [
        {
          id: "all-letters",
          label: curly("All 44 letters & clues"),
          lens: "all",
          focusId: "l01",
          note: curly("Full view of all forty-four letters, donor provenance, split testimonies, and Letter 44 tribunal."),
        },
        {
          id: "trace-letter-44",
          label: curly("Trace Letter 44 dispute"),
          lens: "dispute",
          focusId: "l44",
          note: curly("Isolates Letter 44, Compiler’s Note, and all six converging twin-swap clues while keeping the printed George signature disputed."),
        },
        {
          id: "provenance-audit",
          label: curly("Provenance & 14 missing donors"),
          lens: "provenance",
          focusId: "gap-incoming",
          note: curly("Highlights the three credited manuscript donors alongside the fourteen uncredited incoming letters."),
        },
        {
          id: "lakeshore-splits",
          label: curly("Four-way Lakeshore split"),
          lens: "splits",
          focusId: "split-lakeshore",
          note: curly("Compares Bax’s four mutually incompatible versions of his return from Lakeshore Inn."),
        },
        {
          id: "bax-as-george-case",
          label: curly("Subtext · Bax as George"),
          lens: "dispute",
          mode: "bax-as-george",
          hypothesis: "bax-as-george",
          focusId: "l44",
          note: curly("Tests the disputed twin-swap subtext across Letter 44 and all six tribunal clues."),
        },
        {
          id: "compiler-blindspots-view",
          label: curly("Editorial filter · Compiler gaps"),
          lens: "provenance",
          mode: "compiler-blindspots",
          hypothesis: "compiler-blindspots",
          focusId: "u45-compiler",
          note: curly("Exposes stripped dates, sequence seams (L10, L12, L14, L33–34, L41–42), and Significant Names splits."),
        },
      ],
      clickAction: "trace",
    },
  };

  const places = {
    settlements: {},
    titles: {},
    regions: {
      "The 44 letters": [36, 168, 1328, 208],
      "Letter provenance & back matter": [36, 394, 632, 228],
      "Split-testimony prism": [702, 394, 662, 228],
      "Letter 44 twin-swap tribunal": [36, 640, 1328, 208],
    },
  };

  const book = {
    title: TITLE,
    series: TITLE,
    limits: curly("Indexes all forty-four undated letters, the Compiler’s Note, and Significant Names from Gene Wolfe, The Sorcerer’s House (Tor Books, 2010), preserving Letter 44’s printed signature as disputed."),
    sources: st.list,
    routes: [],
  };

  const map = {
    version: 1,
    id: IDS.sheets.letters,
    name: curly("Letters, Provenance & Twin-Swap"),
    title: TITLE,
    author: AUTHOR,
    category: CATEGORY,
    companion: "sorcerers-house",
    layout: "dense",
    preview: [22, 22, 1356, 916],
    geography: "geography.json",
    places: "places.json",
    books: ["book-01.json"],
  };

  // Sanity guard: verify exact 61 canonical IDS.letterItems coverage
  const emittedIds = new Set(spec.filter((m) => m.id).map((m) => m.id));
  const missing = IDS.letterItems.filter((id) => !emittedIds.has(id));
  const extra = [...emittedIds].filter((id) => !IDS.letterItems.includes(id));
  if (missing.length || extra.length) {
    throw new Error(`Canonical letterItems mismatch: missing=[${missing}] extra=[${extra}]`);
  }

  writeJSON(path.join(dir, "map.json"), map);
  writeJSON(path.join(dir, "geography.json"), geography);
  writeJSON(path.join(dir, "places.json"), places);
  writeJSON(path.join(dir, "book-01.json"), book);
  writeStage(dir, "live");

  return weigh(path.join(dir, "map.json"));
}

if (require.main === module) {
  const res = buildLettersBoard(process.argv[2]);
  console.log(`sorcerers-house-letters: ${Math.round(res.bytes / 1024)} KiB / ${res.limit / 1024} KiB`);
}

module.exports = { buildLettersBoard };
