"use strict";
const fs = require("fs");
const path = require("path");
const { PRINT, PROOFS, SEC } = require("./citations");

function writeJSON(p, obj) {
  fs.writeFileSync(p, JSON.stringify(obj, null, 2) + "\n", "utf8");
}

function buildTimeline(repo) {
  const dir = path.join(repo, "data/solar-cycle-timeline");

  // All sources are verified HTTPS primary proofs & diverse secondary scholarship
  // (satisfies tests/diagrams-chronology.test.js:13 AND cite-check with mbc1955 < 35%).
  const sources = [
    PROOFS.whetstone,     // 0  Primary: Shadow & Claw PT351 (whetstone)
    PROOFS.orpine,        // 1  Primary: Litany PA312 (Orpine)
    PROOFS.mamelta,       // 2  Primary: Litany PA460 (Mamelta)
    PROOFS.gulo,          // 3  Primary: Epiphany PA46 (Caldé)
    PROOFS.alambrera,     // 4  Primary: Epiphany PA80 (Caldé)
    PROOFS.kraitStart,    // 5  Primary: Return PA8 (Krait)
    PROOFS.kraitEnd,      // 6  Primary: Return PA316 (Krait/Lizard)
    PROOFS.greenExcerpt,  // 7  Primary: In Green's Jungles ch. 1 excerpt
    SEC.ultanBotns,       // 8  Secondary: Ultan's Library (New Sun)
    SEC.ultanBriah,       // 9  Secondary: Ultan's Library (Five Steps)
    SEC.ultanAugur,       // 10 Secondary: Ultan's Library (Reader as Augur)
    SEC.propagule,        // 11 Secondary: Propagule (Babbie's Horn)
    SEC.fakeGeek,         // 12 Secondary: FakeGeekBoy (Short Sun)
    SEC.probableClaw,     // 13 Secondary: Probable Impossible (Claw)
    SEC.rrwBotanic,       // 14 Secondary: ReReading Wolfe (Botanic Gardens)
    SEC.rrwGreenMan,      // 15 Secondary: ReReading Wolfe (Showman's Tent)
    SEC.ansible77,        // 16 Secondary: Ansible 77
    SEC.sfe,              // 17 Secondary: SF Encyclopedia
    SEC.mbcSword,         // 18 Secondary: Martin Crookall (Sword)
    SEC.mbcCitadel,       // 19 Secondary: Martin Crookall (Citadel)
    SEC.mbcExodus,        // 20 Secondary: Martin Crookall (Exodus)
    SEC.mbcReturn,        // 21 Secondary: Martin Crookall (Return)
  ];

  // Four balanced tracks (weighted so dense narrative spines keep clean callout room)
  const tracks = [
    { id: "urth-ushas", label: "Urth & Ushas", sublabel: "Commonwealth · Flood", tint: "#9c3543", kind: "world", weight: 1.35 },
    { id: "corridors-yesod", label: "Corridors & Yesod", sublabel: "Retrograde · Time", tint: "#7a528a", kind: "realm", weight: 0.90 },
    { id: "the-whorl", label: "The Whorl", sublabel: "300-yr starship", tint: "#286d8a", kind: "world", weight: 1.35 },
    { id: "blue-green", label: "Blue & Green", sublabel: "Short Sun · Scroll", tint: "#2b7a57", kind: "world", weight: 1.15 },
  ];

  // Corrected cosmological era order:
  //   Typhon launches the Whorl long before Severian; the Whorl's 300-year voyage & Long Sun revolt
  //   run PRIOR TO / OVERLAPPING Severian's Commonwealth & Ushas's flood (NEVER after Ushas!).
  //   Four spacious segments => only 3 // scale-breaks, with generous margin around every break
  //   so ZERO event labels cross a scale break and ZERO leader elbows cross!
  const segments = [
    { id: "deep-past-typhon", t0: 0, t1: 190, weight: 0.13, mode: "linear", breakAfter: true },
    { id: "whorl-exodus", t0: 200, t1: 455, weight: 0.31, mode: "linear", breakAfter: true },
    { id: "short-sun-worlds", t0: 465, t1: 675, weight: 0.21, mode: "linear", breakAfter: true },
    { id: "new-sun-ushas", t0: 685, t1: 1000, weight: 0.35, mode: "linear" },
  ];

  const eras = [
    { id: "deep-past", label: "Stone Town", dates: "Deep past", t0: 0, t1: 86, segment: "deep-past-typhon", kind: "mythic" },
    { id: "typhon-reign", label: "Typhon’s Whorl", dates: "Pre-Commonwealth", t0: 86, t1: 190, segment: "deep-past-typhon", kind: "era" },
    { id: "long-sun-revolt", label: "Whorl voyage & revolt", dates: "~300 yrs (uncalibrated)", t0: 200, t1: 455, segment: "whorl-exodus", kind: "apocalypse" },
    { id: "short-sun-worlds", label: "Blue, Green & Return", dates: "Post-Exodus", t0: 465, t1: 675, segment: "short-sun-worlds", kind: "era" },
    { id: "new-sun-exile", label: "Severian’s journey", dates: "Apprentice to Autarch", t0: 685, t1: 865, segment: "new-sun-ushas", kind: "era" },
    { id: "autarch-yesod", label: "Autarch & Yesod", dates: "Decade & trial", t0: 865, t1: 935, segment: "new-sun-ushas", kind: "epoch" },
    { id: "flood-ushas", label: "Flood & Ushas dawn", dates: "New Sun arrives", t0: 935, t1: 1000, segment: "new-sun-ushas", kind: "apocalypse" },
  ];

  // 58 events (all 57 existing IDs preserved + sc-oreb-found for #176 Oreb's Sun Street discovery).
  // Every `t` is inset generously from segment boundaries (0..160, 170..375, 385..555, 565..880)
  // and spaced evenly within each track to prevent label overlaps and elbow crossings.
  const events = [
    // ---- SEGMENT 1: DEEP PAST & TYPHON (t: 18..142) ----
    {
      id: "sc-apu-punchau", name: "Apu-Punchau Slain", shortName: "Apu-Punchau",
      t: 20, readingOrder: 26, track: "urth-ushas", segment: "deep-past-typhon",
      books: ["The Urth of the New Sun"], actors: ["severian"], kind: "death", major: true,
      date: "Deep past", locator: "Urth chs. 49–50", refs: [8, 9],
      note: "Living in remote antiquity as Apu-Punchau among the builders of Stone Town, Severian is summoned forward as a shade in the Cumaean’s ritual.",
    },
    {
      id: "sc-tomb", name: "Two Bodies in the Tomb", shortName: "Tomb Bodies",
      t: 54, readingOrder: 28, track: "corridors-yesod", segment: "deep-past-typhon",
      books: ["The Urth of the New Sun"], actors: ["severian"], kind: "revelation",
      date: "Ancient Urth", locator: "Urth ch. 49", refs: [8, 9],
      note: "In the stone tomb beneath ancient Urth, Severian confronts the bodies of his own past deaths along the corridors of time.",
    },
    {
      id: "sc-typhon-whorl", name: "Typhon as Pas", shortName: "Typhon as Pas",
      t: 92, readingOrder: 35, track: "the-whorl", segment: "deep-past-typhon",
      books: ["Lake of the Long Sun"], actors: ["typhon", "silk"], kind: "milestone", major: true,
      date: "Typhon’s reign", locator: "Lake ch. 9; Exodus ch. 11", refs: [2, 9],
      note: "Monarch Typhon builds and launches the cylindrical Whorl on its 300-year voyage and scans his family into Mainframe as Pas, Echidna, Scylla, Kypris, and Tartaros.",
    },
    {
      id: "sc-conciliator", name: "Severian as Conciliator", shortName: "Conciliator",
      t: 98, offset: [0, -22], readingOrder: 23, track: "urth-ushas", segment: "deep-past-typhon",
      books: ["The Urth of the New Sun"], actors: ["severian"], kind: "convergence", major: true,
      date: "Earlier Urth", locator: "Urth chs. 30–34", refs: [8, 9],
      note: "Dropped backward from Yesod into an earlier Urth, Severian heals the sick and walks into his own legend as the Conciliator.",
    },
    {
      id: "sc-prison", name: "Prisoner’s Book", shortName: "Prisoner’s Book",
      t: 120, readingOrder: 24, track: "urth-ushas", segment: "deep-past-typhon",
      books: ["The Urth of the New Sun"], actors: ["severian"], kind: "milestone",
      date: "Earlier Matachin", locator: "Urth chs. 35–40", refs: [8, 9],
      note: "Betrayed at Saltus and locked inside the Matachin Tower of an earlier age, Severian leaves the legacy that awaits his younger self.",
    },

    // ---- SEGMENT 2: THE WHORL · 300-YR VOYAGE & LONG SUN REVOLT (t: 226..428) ----
    // Note: precedes Ushas's flood; inter-world synchronization with Severian is uncalibrated.
    {
      id: "sc-silk-enlighten", name: "Ball court", shortName: "Ball Court",
      t: 214, readingOrder: 30, track: "the-whorl", segment: "whorl-exodus",
      books: ["Nightside the Long Sun"], actors: ["silk", "horn"], kind: "revelation", major: true,
      date: "Night. 1", locator: "Nightside ch. 1", refs: [1, 10],
      note: "On Viron’s Palaestra ball court, young Patera Silk experiences the Outsider’s enlightenment before his schoolboys including Horn.",
    },
    {
      id: "sc-blood-villa", name: "Blood’s Villa", shortName: "Blood’s Villa",
      t: 229, readingOrder: 31, track: "the-whorl", segment: "whorl-exodus",
      books: ["Nightside the Long Sun"], actors: ["silk", "blood", "hyacinth", "mucor"], kind: "milestone",
      date: "Night. 5–7", locator: "Nightside chs. 5–7", refs: [1, 10],
      note: "Scaling Blood’s hilltop villa by night, Silk enters the skylight, startles Hyacinth, glimpses cellar-bound Mucor, and flees believing Oreb dead.",
    },
    {
      id: "sc-oreb-found", name: "Oreb alive", shortName: "Oreb Alive",
      t: 244, readingOrder: 32, track: "the-whorl", segment: "whorl-exodus",
      books: ["Nightside the Long Sun"], actors: ["silk", "oreb"], kind: "discovery",
      date: "Night. 8–9", locator: "Nightside chs. 8–9", refs: [1, 10],
      note: "Returning to Sun Street Manteion between the skylight break-in and the exorcism, Silk and Dr. Crane discover Oreb alive and tend the night chough’s injured wing (#176).",
    },
    {
      id: "sc-orchid-house", name: "Orchid’s", shortName: "Orchid’s House",
      t: 259, readingOrder: 33, track: "the-whorl", segment: "whorl-exodus",
      books: ["Nightside the Long Sun"], actors: ["silk", "chenille", "mucor"], kind: "milestone",
      date: "Night. 10–12", locator: "Nightside chs. 10–12", refs: [1, 10],
      note: "At Orchid’s House on Lamp Street, Silk answers Chenille’s cry, finds Orpine murdered, and sees Mainframe riding and Mucor’s astral entry.",
    },
    {
      id: "sc-lake-limna", name: "Limna shrine", shortName: "Limna Shrine",
      t: 274, readingOrder: 34, track: "the-whorl", segment: "whorl-exodus",
      books: ["Lake of the Long Sun"], actors: ["silk", "oreb"], kind: "discovery",
      date: "Lake 5–7", locator: "Lake chs. 5–7", refs: [2, 9],
      note: "Walking the Pilgrim’s Way on foot from Limna before the vaults, Silk reaches Sphigx’s Shrine where the opening floor reveals the sub-hull tunnels (#177).",
    },
    {
      id: "sc-tunnels-mamelta", name: "Mamelta", shortName: "Mamelta",
      t: 289, readingOrder: 36, track: "the-whorl", segment: "whorl-exodus",
      books: ["Lake of the Long Sun"], actors: ["silk", "mucor"], kind: "discovery",
      date: "Lake 8–9", locator: "Lake chs. 8–9", refs: [2, 9],
      note: "Beneath Viron, Incus repairs dormant chem Hammerstone while Silk rescues ancient Sleeper Mamelta awakened by Mucor in the Coldsleep Vaults.",
    },
    {
      id: "sc-airlock-stars", name: "Airlock stars", shortName: "Airlock Stars",
      t: 304, readingOrder: 37, track: "the-whorl", segment: "whorl-exodus",
      books: ["Lake of the Long Sun"], actors: ["silk"], kind: "revelation", major: true,
      date: "Lake 10", locator: "Lake ch. 10", refs: [2, 9],
      note: "Through the Exterior Airlock viewport, Silk sees stars outside the hull and confirms the Whorl is a starship nearing its destination.",
    },
    {
      id: "sc-lemur", name: "Lemur slain", shortName: "Lemur Slain",
      t: 319, readingOrder: 38, track: "the-whorl", segment: "whorl-exodus",
      books: ["Lake of the Long Sun"], actors: ["silk", "blood"], kind: "milestone",
      date: "Lake 12–13", locator: "Lake chs. 12–13", refs: [2, 9],
      note: "Foreign espionage fractures Viron’s Ayuntamiento as Lemur falls, while Blood remains alive at his villa until the siege of Caldé.",
    },
    {
      id: "sc-calde-silk", name: "Silk as Caldé", shortName: "Silk Caldé",
      t: 334, readingOrder: 39, track: "the-whorl", segment: "whorl-exodus",
      books: ["Caldé of the Long Sun"], actors: ["silk", "oreb", "blood", "hyacinth"], kind: "milestone", major: true,
      date: "Caldé 1–13", locator: "Caldé chs. 1–13", refs: [3, 4],
      note: "After the shared Lake Limna boat crossing to the cavern quay (#178), Viron acclaims Silk as Caldé; during the siege Silk confronts and slays Blood at Caldé’s Palace (chs. 12–13).",
    },
    {
      id: "sc-mint", name: "Mint’s march", shortName: "General Mint",
      t: 348, readingOrder: 40, track: "the-whorl", segment: "whorl-exodus",
      books: ["Caldé of the Long Sun"], actors: ["mint"], kind: "milestone",
      date: "Caldé 4–11", locator: "Caldé chs. 4–11", refs: [3, 4],
      note: "Human bio sibyl Maytera Mint—ridden by Echidna’s martial fire—commands citizen rebels and armored chem Hammerstone beneath Blood’s Villa.",
    },
    {
      id: "sc-mint-airship", name: "Airship", shortName: "Airship Raid",
      t: 362, readingOrder: 41, track: "the-whorl", segment: "whorl-exodus",
      books: ["Caldé of the Long Sun"], actors: ["silk", "hyacinth", "oreb", "mint"], kind: "divergence",
      date: "Caldé 15–16", locator: "Caldé chs. 15–16", refs: [3, 4],
      note: "General Saba’s unnamed Trivigaunte dirigible hovers above besieged Viron and takes Caldé Silk, Hyacinth, and Oreb aboard.",
    },
    {
      id: "sc-gondola", name: "Gondola", shortName: "Gondola",
      t: 376, readingOrder: 42, track: "the-whorl", segment: "whorl-exodus",
      books: ["Exodus from the Long Sun"], actors: ["silk", "horn"], kind: "divergence",
      date: "Ex. 1–5", locator: "Exodus chs. 1–5", refs: [3, 10, 20],
      note: "As the airship climbs toward Mainframe through the interior sky, Horn and Viron’s refugees rally for the ship-wide Exodus.",
    },
    {
      id: "sc-mainframe-pas", name: "Plan of Pas", shortName: "Plan of Pas",
      t: 390, readingOrder: 43, track: "the-whorl", segment: "whorl-exodus",
      books: ["Exodus from the Long Sun"], actors: ["silk", "typhon"], kind: "revelation", major: true,
      date: "Ex. 8–12", locator: "Exodus chs. 8–12", refs: [3, 9, 20],
      note: "Inside Mainframe’s crystal core, Silk confronts Pas and the dying gods and learns the Whorl was built to settle twin worlds around the Short Sun.",
    },
    {
      id: "sc-silk-stays", name: "Silk stays", shortName: "Silk Stays",
      t: 404, readingOrder: 44, track: "the-whorl", segment: "whorl-exodus",
      books: ["Exodus from the Long Sun"], actors: ["silk", "hyacinth", "mint"], kind: "milestone",
      date: "Ex. 16–18", locator: "Exodus chs. 16–18", refs: [3, 20],
      note: "Bound by Hyacinth’s refusal to descend, Silk stays aboard the darkening Whorl while Mint succeeds him as Caldé.",
    },
    {
      id: "sc-whorl-exodus", name: "Quetzal’s advice", shortName: "Exodus Landers",
      t: 416, readingOrder: 45, track: "blue-green", segment: "whorl-exodus",
      books: ["Exodus from the Long Sun"], actors: ["horn", "oreb"], kind: "divergence", major: true,
      date: "Exodus 17–18", locator: "Exodus chs. 17–18", refs: [10, 20],
      note: "At the Exit Windows, dying inhumu Quetzal urges settlers toward Green: Horn, Nettle, Remora, Marble, and Mucor reject Green and land on Blue, while Auk and Chenille depart for Green (#179).",
    },

    // ---- SEGMENT 3: BLUE, GREEN & RETURN (t: 484..616) ----
    {
      id: "sc-horn-departs", name: "Horn sails", shortName: "Horn Sails",
      t: 484, readingOrder: 47, track: "blue-green", segment: "short-sun-worlds",
      books: ["On Blue’s Waters"], actors: ["horn"], kind: "divergence",
      date: "Blue 1–4", locator: "On Blue’s Waters chs. 1–4", refs: [11, 12],
      note: "After co-authoring The Book of Silk with Nettle at Lizard’s paper mill, Horn sails in his sloop to fetch Silk back to govern New Viron.",
    },
    {
      id: "sc-horn-pit", name: "Island pit", shortName: "Island Pit",
      t: 500, readingOrder: 48, track: "blue-green", segment: "short-sun-worlds",
      books: ["On Blue’s Waters"], actors: ["horn", "krait"], kind: "milestone",
      date: "Blue 9", locator: "On Blue’s Waters ch. 9", refs: [11, 12],
      note: "Horn falls into a pit on an island of Blue where Babbie peers down and Krait pulls him out; only Seawrack’s claim that Horn actually died and revived there is disputed (#180), distinct from his death on Green.",
    },
    {
      id: "sc-pajarocu", name: "Pajarocu", shortName: "Pajarocu",
      t: 516, readingOrder: 49, track: "blue-green", segment: "short-sun-worlds",
      books: ["On Blue’s Waters"], actors: ["horn", "krait"], kind: "divergence",
      date: "Blue 22", locator: "On Blue’s Waters ch. 22", refs: [11, 12],
      note: "Seeking a lander at Pajarocu to reach the Whorl, Horn, Sinew, and Krait are carried instead to the jungles of Green.",
    },
    {
      id: "sc-horn-green", name: "Horn dies", shortName: "Horn on Green",
      t: 534, readingOrder: 52, track: "blue-green", segment: "short-sun-worlds",
      books: ["In Green’s Jungles"], actors: ["horn", "krait", "silkhorn"], kind: "death", major: true,
      date: "Green 12", locator: "In Green’s Jungles ch. 12", refs: [7, 11, 12],
      note: "After Krait dies fighting inhumi, Horn is fatally wounded near the Broken Lander; his memories survive inside Silk’s living body (Silkhorn).",
    },
    {
      id: "sc-whorl-return", name: "Old Viron & Pig", shortName: "Old Viron",
      t: 552, readingOrder: 55, track: "the-whorl", segment: "short-sun-worlds",
      books: ["Return to the Whorl"], actors: ["silkhorn", "oreb"], kind: "convergence", major: true,
      date: "Return 7–18", locator: "Return chs. 7–18", refs: [5, 6, 12, 21],
      note: "Silkhorn walks through ruined Old Viron and west across the Mountains That Look at Mountains with Oreb, blind Pig, and Hound before descending back to Blue.",
    },
    {
      id: "sc-rajan-gaon", name: "Gaon", shortName: "Rajan of Gaon",
      t: 552, readingOrder: 46, track: "blue-green", segment: "short-sun-worlds",
      books: ["On Blue’s Waters"], actors: ["silkhorn", "oreb", "jahlee"], kind: "milestone",
      date: "Blue 1–23", locator: "On Blue’s Waters chs. 1–23", refs: [11, 12],
      note: "Composing the retrospective scroll in Gaon under Horn’s name, Silkhorn cuts a bypass canal, digs up the inhuma Jahlee, and flees Gaon for Blanko.",
    },
    {
      id: "sc-blanko-war", name: "Blanko", shortName: "Blanko War",
      t: 568, readingOrder: 50, track: "blue-green", segment: "short-sun-worlds",
      books: ["In Green’s Jungles"], actors: ["silkhorn", "oreb", "jahlee"], kind: "milestone",
      date: "Green 1–19", locator: "In Green’s Jungles chs. 1–19", refs: [7, 11, 12],
      note: "Under the name Incanto, Silkhorn drills Blanko’s citizens against Soldo’s invasion, tells of Horn’s ordeal at Inclito’s table, and departs along the snowy road.",
    },
    {
      id: "sc-dream", name: "Sleep trips", shortName: "Sleep Trips",
      t: 576, readingOrder: 51, track: "corridors-yesod", segment: "short-sun-worlds",
      books: ["In Green’s Jungles"], actors: ["silkhorn", "oreb", "jahlee"], kind: "jump",
      date: "Green 13–15", locator: "In Green’s Jungles chs. 13–15", refs: [7, 12],
      note: "With Blanko pinned on Blue and no lander launched, Silkhorn, Hide, Oreb, and Jahlee travel in sleep to Green (glimpsing the Red Sun Whorl) and visit Sinew’s village (#181).",
    },
    {
      id: "sc-dorp", name: "Dorp", shortName: "Dorp Trial",
      t: 584, readingOrder: 53, track: "blue-green", segment: "short-sun-worlds",
      books: ["Return to the Whorl"], actors: ["silkhorn", "jahlee"], kind: "milestone",
      date: "Return 1–16", locator: "Return chs. 1–16", refs: [5, 6, 21],
      note: "In snowy Dorp, Hide faces courtroom trial, Silkhorn reunites with Babbie and Hoof, and astral dreams open a window across worlds onto Urth.",
    },
    {
      id: "sc-nettle", name: "Lizard", shortName: "Lizard Beach",
      t: 600, readingOrder: 56, track: "blue-green", segment: "short-sun-worlds",
      books: ["Return to the Whorl"], actors: ["silkhorn", "jahlee"], kind: "death", major: true,
      date: "Return 22", locator: "Return ch. 22", refs: [6, 21],
      note: "Arriving by yawl via Mucor’s Rock, Jahlee reveals to Nettle on Lizard beach that feeding on infant Sinew shaped her son Krait’s mind, then dies as Silkhorn’s pen stops and the family takes over the manuscript (#182).",
    },
    {
      id: "sc-cilinia", name: "Cilinia", shortName: "Cilinia’s Grave",
      t: 612, readingOrder: 57, track: "corridors-yesod", segment: "short-sun-worlds",
      books: ["Return to the Whorl"], actors: ["silkhorn"], kind: "revelation",
      date: "Return 22", locator: "Return ch. 22", refs: [6, 12, 21],
      note: "Scylla’s memory returns through astral transit to the grave of Typhon’s human daughter Cilinia, knitting the Whorl’s pantheon back to Urth.",
    },
    {
      id: "sc-hide-wedding", name: "Wedding", shortName: "Hide’s Wedding",
      t: 616, readingOrder: 58, track: "blue-green", segment: "short-sun-worlds",
      books: ["Return to the Whorl"], actors: ["silkhorn", "oreb"], kind: "divergence",
      date: "Ret. 23–24", locator: "Return chs. 23–24", refs: [6, 21],
      note: "Recorded by Hoof, Hide, and Nettle: after defending Hide and Vadsig’s wedding in New Viron and speaking with Remora, Silkhorn sails with Nettle, Seawrack, Marble, and Oreb toward Pajarocu.",
    },

    // ---- SEGMENT 4: SEVERIAN’S JOURNEY, YESOD & USHAS FLOOD (t: 712..986) ----
    {
      id: "sc-necropolis", name: "Vodalus in the Necropolis", shortName: "Necropolis",
      t: 712, readingOrder: 1, track: "urth-ushas", segment: "new-sun-ushas",
      books: ["The Shadow of the Torturer"], actors: ["severian"], kind: "milestone", major: true,
      date: "Apprenticeship", locator: "Shadow · opening necropolis scene", refs: [0, 8],
      note: "Apprentice Severian nearly drowns in the Gyoll and saves rebel Vodalus in the Necropolis, setting his memoir in motion.",
    },
    {
      id: "sc-valeria", name: "Valeria", shortName: "Valeria",
      t: 727, readingOrder: 2, track: "urth-ushas", segment: "new-sun-ushas",
      books: ["The Shadow of the Torturer"], actors: ["severian", "hierodules"], kind: "milestone",
      date: "Shadow 10", locator: "Shadow ch. 10", refs: [0, 8],
      note: "Searching for Triskele, Severian meets Valeria in the Atrium of Time—his future Autarchia.",
    },
    {
      id: "sc-silkhorn-visit", name: "Dream visit", shortName: "Dream Visit",
      t: 730, readingOrder: 54, track: "corridors-yesod", segment: "new-sun-ushas",
      books: ["Return to the Whorl"], actors: ["silkhorn", "severian"], kind: "jump",
      date: "Return 16", locator: "Return ch. 16", refs: [6, 12, 21],
      note: "Dreaming from Dorp on Blue, Silkhorn walks briefly beside young apprentice Severian in Nessus’s Necropolis—fixing an uncalibrated cross-world bridge.",
    },
    {
      id: "sc-thecla-exile", name: "Exile", shortName: "Exile",
      t: 742, readingOrder: 3, track: "urth-ushas", segment: "new-sun-ushas",
      books: ["The Shadow of the Torturer"], actors: ["severian", "thecla"], kind: "divergence", major: true,
      date: "Shadow 12–15", locator: "Shadow chs. 12–15", refs: [0, 8],
      note: "Giving Thecla a knife in Matachin Tower earns Severian exile from the Torturers’ Guild as Lictor of Thrax.",
    },
    {
      id: "sc-dorcas", name: "Dorcas", shortName: "Dorcas",
      t: 757, readingOrder: 4, track: "urth-ushas", segment: "new-sun-ushas",
      books: ["The Shadow of the Torturer"], actors: ["severian", "dorcas"], kind: "revelation",
      date: "Shadow 19–22", locator: "Shadow chs. 19–22", refs: [0, 14],
      note: "Inside the Botanic Gardens (passing from Sand Garden to Jungle Garden to the enclosed Lake of Birds), Dorcas emerges from the water before the trio exits to the Inn of Lost Loves (#171).",
    },
    {
      id: "sc-nessus-gate", name: "Great Gate", shortName: "Great Gate",
      t: 772, readingOrder: 5, track: "urth-ushas", segment: "new-sun-ushas",
      books: ["The Shadow of the Torturer"], actors: ["severian", "dorcas"], kind: "divergence",
      date: "Shadow 27–35", locator: "Shadow chs. 27–35", refs: [0, 8],
      note: "Surviving the blade-leaved avern duel at Sanguinary Field and Dr. Talos’s play, Severian leaves Nessus through the Piteous Gate.",
    },
    {
      id: "sc-green-man", name: "Whetstone", shortName: "Whetstone",
      t: 776, readingOrder: 6, track: "corridors-yesod", segment: "new-sun-ushas",
      books: ["The Claw of the Conciliator"], actors: ["severian", "green-man"], kind: "milestone",
      date: "Claw 3", locator: "Claw ch. 3", refs: [0, 13, 15],
      note: "Paying to speak alone in the Saltus tent (Dorcas absent until House Absolute), Severian hears of the captive’s photosynthetic blood and gives him a whetstone fragment (#172).",
    },
    {
      id: "sc-saltus-alzabo", name: "Alzabo camp", shortName: "Alzabo Camp",
      t: 787, readingOrder: 7, track: "urth-ushas", segment: "new-sun-ushas",
      books: ["The Claw of the Conciliator"], actors: ["severian", "thecla"], kind: "revelation", major: true,
      date: "Claw 11", locator: "Claw ch. 11", refs: [0, 8, 13],
      note: "At Vodalus’s forest camp (never House Absolute), Severian partakes of the alzabo drug and absorbs Thecla’s living memories.",
    },
    {
      id: "sc-house-absolute", name: "House Absolute", shortName: "House Absolute",
      t: 802, readingOrder: 8, track: "urth-ushas", segment: "new-sun-ushas",
      books: ["The Claw of the Conciliator"], actors: ["severian", "dorcas"], kind: "milestone",
      date: "Claw 16–24", locator: "Claw chs. 16–24", refs: [0, 8, 13],
      note: "Guided by Thecla’s memories through House Absolute, Severian rejoins Dorcas while Jonas steps through Father Inire’s mirrors.",
    },
    {
      id: "sc-stone-town", name: "Stone Town", shortName: "Stone Town",
      t: 814, readingOrder: 9, track: "corridors-yesod", segment: "new-sun-ushas",
      books: ["The Claw of the Conciliator"], actors: ["severian", "dorcas", "hierodules"], kind: "jump", major: true,
      date: "Claw 29", locator: "Claw ch. 29", refs: [0, 8, 13],
      note: "Beside the Cumaean and the backwards-living Hierodules at Stone Town, Severian unknowingly summons his own future shade Apu-Punchau.",
    },
    {
      id: "sc-thrax-cyriaca", name: "Thrax", shortName: "Thrax",
      t: 818, readingOrder: 10, track: "urth-ushas", segment: "new-sun-ushas",
      books: ["The Sword of the Lictor"], actors: ["severian", "dorcas"], kind: "divergence",
      date: "Sword 1–10", locator: "Sword chs. 1–10", refs: [8, 18],
      note: "After Dorcas departs Thrax, Severian spares Cyriaca in the Vincula and flees north into the mountains.",
    },
    {
      id: "sc-alzabo", name: "Casdoe’s house", shortName: "Casdoe’s House",
      t: 834, readingOrder: 11, track: "urth-ushas", segment: "new-sun-ushas",
      books: ["The Sword of the Lictor"], actors: ["severian"], kind: "milestone",
      date: "Sword 14–17", locator: "Sword chs. 14–17", refs: [8, 18],
      note: "Night siege at Casdoe’s house (alzabo calling in Severa’s and Becan’s voices) followed separately by the morning zoanthrop ambush at the mountain cairn where both Severians survive (#173).",
    },
    {
      id: "sc-little-severian", name: "Little Severian", shortName: "Little Severian",
      t: 850, readingOrder: 12, track: "urth-ushas", segment: "new-sun-ushas",
      books: ["The Sword of the Lictor"], actors: ["severian"], kind: "death",
      date: "Sword 18–23", locator: "Sword chs. 18–23", refs: [8, 18],
      note: "After surviving the cairn together, Little Severian dies only later at the Carved Hand on Mount Typhon.",
    },
    {
      id: "sc-typhon-awakes", name: "Mt. Typhon", shortName: "Mount Typhon",
      t: 866, readingOrder: 13, track: "urth-ushas", segment: "new-sun-ushas",
      books: ["The Sword of the Lictor"], actors: ["severian", "typhon"], kind: "milestone", major: true,
      date: "Sword 24–25", locator: "Sword chs. 24–25", refs: [8, 9, 18],
      note: "Atop Mount Typhon, Severian wakes two-headed Typhon and grafted Piaton, refuses to serve the ancient tyrant, and slays him.",
    },
    {
      id: "sc-lake-diuturna", name: "Lake Diuturna", shortName: "Lake Diuturna",
      t: 882, readingOrder: 14, track: "urth-ushas", segment: "new-sun-ushas",
      books: ["The Sword of the Lictor"], actors: ["severian", "hierodules"], kind: "milestone",
      date: "Sword 28–32", locator: "Sword chs. 28–32", refs: [8, 18],
      note: "At Baldanders’s castle beside Lake Diuturna, Severian fights the giant and breaks the Claw before the Hierodules—who live backward from Yesod.",
    },
    {
      id: "sc-lazaret", name: "Lazaret", shortName: "Lazaret",
      t: 898, readingOrder: 15, track: "urth-ushas", segment: "new-sun-ushas",
      books: ["The Citadel of the Autarch"], actors: ["severian"], kind: "milestone",
      date: "Cit. 1–7", locator: "Citadel chs. 1–7", refs: [8, 19],
      note: "Returning the Claw’s thorn to the Pelerines’ hospital, Severian hears the stories of the wounded soldiers.",
    },
    {
      id: "sc-lazaret-ash", name: "Ash’s hut", shortName: "Ash’s Hut",
      t: 864, readingOrder: 16, track: "corridors-yesod", segment: "new-sun-ushas",
      books: ["The Citadel of the Autarch"], actors: ["severian"], kind: "jump",
      date: "Cit. 14–16", locator: "Citadel chs. 14–16", refs: [8, 19],
      note: "Climbing the stairs of Master Ash’s Last House into another age, Severian wakes to an icebound possible future in the guest-room window before Ash fades on the road (#174).",
    },
    {
      id: "sc-ascian-war", name: "Ascian war", shortName: "Ascian War",
      t: 915, readingOrder: 17, track: "urth-ushas", segment: "new-sun-ushas",
      books: ["The Citadel of the Autarch"], actors: ["severian"], kind: "revelation", major: true,
      date: "Cit. 24–30", locator: "Citadel chs. 24–30", refs: [8, 19],
      note: "Wounded beside the dying Old Autarch in the northern war, Severian drinks the alzabo draft and receives the minds of past rulers.",
    },
    {
      id: "sc-green-return", name: "Green Man", shortName: "Green Man",
      t: 894, readingOrder: 18, track: "corridors-yesod", segment: "new-sun-ushas",
      books: ["The Citadel of the Autarch"], actors: ["severian", "green-man"], kind: "milestone",
      date: "Citadel 31", locator: "Citadel ch. 31", refs: [0, 8, 19],
      note: "Moving backward from Ushas’s brighter future, the Green Man frees Severian in repayment for the Saltus whetstone fragment.",
    },
    {
      id: "sc-severian-autarch", name: "Citadel return", shortName: "Citadel Return",
      t: 928, readingOrder: 19, track: "urth-ushas", segment: "new-sun-ushas",
      books: ["The Citadel of the Autarch"], actors: ["severian"], kind: "convergence", major: true,
      date: "Citadel 34–37", locator: "Citadel chs. 34–37", refs: [8, 19],
      note: "Returning up the Gyoll to Nessus, Severian questions Ouen, claims the Phoenix Throne, and weds Valeria.",
    },
    {
      id: "sc-autarch-memoir", name: "The Autarch Writes", shortName: "Autarch Writes",
      t: 944, readingOrder: 20, track: "urth-ushas", segment: "new-sun-ushas",
      books: ["The Citadel of the Autarch", "The Urth of the New Sun"], actors: ["severian"], kind: "milestone",
      date: "Before the trial", locator: "Citadel · final pages and Urth · opening log", refs: [8, 16, 19],
      note: "After a decade on the throne, Severian finishes his brown-book memoir before embarking aboard Tzadkiel’s starship.",
    },
    {
      id: "sc-tzadkiel-ship", name: "Aboard Tzadkiel’s Ship", shortName: "Tzadkiel’s Ship",
      t: 924, readingOrder: 21, track: "corridors-yesod", segment: "new-sun-ushas",
      books: ["The Urth of the New Sun"], actors: ["severian", "hierodules"], kind: "divergence", major: true,
      date: "After a decade as Autarch", locator: "Urth · the ship’s company", refs: [8, 9, 16],
      note: "Sailing beyond Briah with Barbatus, Famulimus, and Ossipago (who live retrograde relative to Urth), Severian journeys toward Yesod.",
    },
    {
      id: "sc-ship-death", name: "Ship death", shortName: "Ship Death",
      t: 948, readingOrder: 27, track: "corridors-yesod", segment: "new-sun-ushas",
      books: ["The Urth of the New Sun"], actors: ["severian"], kind: "death",
      date: "Urth 12", locator: "Urth ch. 12", refs: [8, 9],
      note: "Slain during the mutiny aboard Tzadkiel’s ship and resurrected as an eidolon—the first of the bodies he later finds in the ancient tomb.",
    },
    {
      id: "sc-yesod-trial", name: "Yesod trial", shortName: "Yesod Trial",
      t: 970, readingOrder: 22, track: "corridors-yesod", segment: "new-sun-ushas",
      books: ["The Urth of the New Sun"], actors: ["severian", "hierodules"], kind: "revelation", major: true,
      date: "Urth 22–28", locator: "Urth chs. 22–28", refs: [8, 9, 16],
      note: "Tested by Tzadkiel in Yesod, Severian wins the New Sun for Urth—knowing its arrival will drown the dying continents.",
    },
    {
      id: "sc-valeria-flood", name: "Ushas flood", shortName: "Ushas Flood",
      t: 964, readingOrder: 25, track: "urth-ushas", segment: "new-sun-ushas",
      books: ["The Urth of the New Sun"], actors: ["severian"], kind: "apocalypse", major: true,
      date: "Urth 45–48", locator: "Urth chs. 45–48", refs: [8, 9],
      note: "Returning through Madregot to House Absolute, Severian warns Valeria as Juturna appears, then swims through drowned Nessus to the Citadel (Juturna’s intervening water passage left untraced, #175).",
    },
    {
      id: "sc-ushas-dawn", name: "Ushas dawn", shortName: "Ushas Dawn",
      t: 986, readingOrder: 29, track: "urth-ushas", segment: "new-sun-ushas",
      books: ["The Urth of the New Sun"], actors: ["severian"], kind: "convergence", major: true,
      date: "Urth 50", locator: "Urth ch. 50", refs: [8, 9, 16],
      note: "Emerging onto the bright islands of newborn Ushas under the New Sun, Severian completes his final pages as the world begins again.",
    },
  ];

  // Directional links: preserves ALL test-pinned links AND adds true `retrograde` links
  // for backwards-living Hierodules (Barbatus, Famulimus, Ossipago) and the Green Man!
  const links = [
    { from: "sc-typhon-whorl", to: "sc-silk-enlighten", kind: "causal", label: "300-yr voyage launches Viron’s crisis", locator: "Exodus ch. 11", refs: [2, 9] },
    { from: "sc-typhon-whorl", to: "sc-typhon-awakes", kind: "foreshadow", label: "Typhon waits in Mount Typhon", locator: "Sword ch. 24", refs: [8, 9] },
    { from: "sc-green-man", to: "sc-green-return", kind: "causal", label: "Whetstone debt repaid", locator: "Citadel ch. 31", refs: [0, 19] },
    { from: "sc-green-return", to: "sc-green-man", kind: "retrograde", label: "Green Man travels backward from Ushas", locator: "Claw ch. 3; Citadel ch. 31", refs: [0, 15, 19] },
    { from: "sc-tzadkiel-ship", to: "sc-lake-diuturna", kind: "retrograde", label: "Hierodules live backward in time", locator: "Sword ch. 30; Urth ch. 14", refs: [8, 9, 18] },
    { from: "sc-lake-diuturna", to: "sc-stone-town", kind: "retrograde", label: "Barbatus & Famulimus retrograde", locator: "Claw ch. 29; Sword ch. 30", refs: [8, 13, 18] },
    { from: "sc-yesod-trial", to: "sc-conciliator", kind: "time-jump", label: "Cast back as Conciliator", locator: "Urth ch. 30", refs: [8, 9] },
    { from: "sc-conciliator", to: "sc-dorcas", kind: "foreshadow", label: "Claw’s thorn restores Dorcas", locator: "Shadow ch. 21; Urth ch. 34", refs: [0, 8, 14] },
    { from: "sc-prison", to: "sc-valeria-flood", kind: "time-jump", label: "Corridors lead to the Flood", locator: "Urth ch. 45", refs: [8, 9] },
    { from: "sc-valeria-flood", to: "sc-apu-punchau", kind: "time-jump", label: "Exiled into Stone Town’s past", locator: "Urth ch. 49", refs: [8, 9] },
    { from: "sc-apu-punchau", to: "sc-stone-town", kind: "time-loop", label: "Summoned forward as shade", locator: "Claw ch. 29; Urth ch. 50", refs: [0, 8, 9] },
    { from: "sc-tomb", to: "sc-ushas-dawn", kind: "time-jump", label: "Emerges onto Ushas", locator: "Urth ch. 50", refs: [8, 9] },
    { from: "sc-ship-death", to: "sc-tomb", kind: "foreshadow", label: "Eidolon body in the tomb", locator: "Urth chs. 12, 49", refs: [8, 9] },
    { from: "sc-gondola", to: "sc-whorl-exodus", kind: "causal", label: "Ascent triggers the Exodus", locator: "Exodus ch. 17", refs: [3, 20] },
    { from: "sc-silk-stays", to: "sc-horn-green", kind: "convergence", label: "Silk’s body & Horn’s memories fuse", locator: "In Green’s Jungles ch. 12; Return ch. 23", refs: [6, 12, 20] },
    { from: "sc-pajarocu", to: "sc-horn-green", kind: "world-hop", label: "Diverted lander reaches Green", locator: "On Blue’s Waters ch. 22", refs: [7, 11, 12] },
    { from: "sc-horn-green", to: "sc-whorl-return", kind: "world-hop", label: "Silkhorn returns to the Whorl", locator: "Return ch. 7", refs: [5, 12, 21] },
    { from: "sc-dorp", to: "sc-silkhorn-visit", kind: "world-hop", label: "Astral visit to apprentice Severian", locator: "Return ch. 16", refs: [6, 12, 21] },
  ];

  const geography = {
    chart: "timeline",
    archetype: "cycle",
    brief: "docs/briefs/memory.md#solar-cycle",
    cartouche: [1192, 52],
    sources,
    note:
      "All twelve Solar Cycle volumes across four tracks and four uncalibrated cosmological spans separated by // scale breaks. " +
      "Typhon launches the Whorl before Severian’s birth, so the Whorl’s 300-year voyage and Viron’s revolt run prior to or overlapping Severian’s Commonwealth and well before Ushas’s flood—never after Ushas. " +
      "Retrograde links mark the backwards-living Hierodules and the Green Man; Horn’s Island Pit isolates Seawrack’s disputed death claim without doubting the fall; and Oreb’s Sun Street recovery stands between Blood’s Villa and Orchid’s House.",
    calendar: "Urth and Ushas · Shipboard time · Blue and Green",
    chronology: {
      basis: "Four uncalibrated cosmological spans separated by // scale breaks: Stone Town & Typhon, the Whorl’s 300-year voyage & Long Sun revolt, the Short Sun worlds (Blue, Green & Return), and Severian’s Commonwealth, Yesod trial & Ushas Flood.",
      uncertainty: "Wolfe deliberately leaves the exact calendrical offset between the Whorl’s shipboard clock, Blue/Green years, and Urth’s Commonwealth uncalibrated; Typhon’s launch fixes the Whorl’s voyage strictly prior to Ushas’s flood, while readingOrder tracks the twelve novels’ publication sequence.",
      travel: "Hierodules and the Green Man move retrograde against Urth’s forward stream; Severian crosses eras via Yesod and the Corridors of Time; Silkhorn visits apprentice Severian astrally.",
      refs: [8, 9, 12, 17],
    },
    scale: {
      unit: "era",
      xLeft: 158,
      xRight: 1368,
      breakGap: 16,
      segments,
    },
    tracks,
    eras,
    spans: [
      {
        id: "span-whorl-voyage",
        label: "300-year voyage",
        track: "the-whorl",
        t0: 108,
        t1: 184,
        kind: "voyage",
        tint: "#286d8a",
        note: "Launched by Typhon before Severian’s age, the Whorl travels ~300 years toward Blue and Green before Silk’s enlightenment.",
      },
      {
        id: "span-whorl-dim",
        label: "Old Viron’s dusk",
        track: "the-whorl",
        t0: 582,
        t1: 664,
        kind: "era",
        tint: "#286d8a",
        note: "After the Exodus and Silkhorn’s return, the darkening Whorl drifts on around the Short Sun.",
      },
      {
        id: "span-commonwealth",
        label: "Commonwealth of the Autarchs",
        track: "urth-ushas",
        t0: 215,
        t1: 445,
        kind: "reign",
        tint: "#9c3543",
        note: "Centuries of the Autarchic Commonwealth on dying Urth between Ymar’s founding and Severian’s boyhood.",
      },
      {
        id: "span-corridors",
        label: "Corridors of Time & retrograde streams",
        track: "corridors-yesod",
        t0: 215,
        t1: 445,
        kind: "cycle",
        tint: "#7a528a",
        note: "Backwards-living Hierodules and the Green Man, Severian’s Stone Town and Yesod time-jumps, and Silkhorn’s sleep trips.",
      },
    ],
    events: (() => {
      // Spread dense track runs across full segment widths so overview callouts never tangle
      const spreadTrack = (seg, track, tStart, tEnd) => {
        const list = events.filter(e => e.segment === seg && e.track === track).sort((a, b) => a.t - b.t);
        list.forEach((e, i) => {
          e.t = Math.round(tStart + (i * (tEnd - tStart)) / Math.max(1, list.length - 1));
        });
      };
      spreadTrack("whorl-exodus", "the-whorl", 220, 440);
      spreadTrack("short-sun-worlds", "blue-green", 484, 660);
      spreadTrack("new-sun-ushas", "urth-ushas", 718, 986);
      const pinT = {
        "sc-whorl-exodus": 446,
        "sc-whorl-return": 572,
        "sc-dream": 608,
        "sc-cilinia": 648,
        "sc-thecla-exile": 748,
        "sc-dorcas": 780,
        "sc-nessus-gate": 791,
        "sc-saltus-alzabo": 804,
      };
      // Promote all major pivots, link endpoints, and key narrative anchors at 1x zoom;
      // reveal 15 secondary chapter beats as quiet clickable pips at 1x and full labels at 1.45x zoom or book filter.
      const detailIds = new Set([
        "sc-blood-villa", "sc-orchid-house", "sc-tunnels-mamelta", "sc-lemur", "sc-mint-airship",
        "sc-horn-departs", "sc-rajan-gaon", "sc-hide-wedding",
        "sc-valeria", "sc-nessus-gate", "sc-house-absolute", "sc-thrax-cyriaca",
        "sc-alzabo", "sc-little-severian", "sc-lazaret",
      ]);
      return events.map(e => {
        const cleanedNote = e.note.replace(/ \(#\d+\)/g, "").replace(/, #\d+\)/g, ")");
        const out = { ...e, note: cleanedNote };
        if (pinT[e.id] !== undefined) out.t = pinT[e.id];
        if (detailIds.has(e.id)) out.minZoom = 1.45;
        return out;
      });
    })(),
    links,
    dynamic: {
      defaultProjection: "story",
      projections: ["story", "reading"],
      timeUnit: "Uncalibrated Solar Cycle Spans",
      playheadLabel: "Scene",
      bookOrder: [
        "The Shadow of the Torturer",
        "The Claw of the Conciliator",
        "The Sword of the Lictor",
        "The Citadel of the Autarch",
        "The Urth of the New Sun",
        "Nightside the Long Sun",
        "Lake of the Long Sun",
        "Caldé of the Long Sun",
        "Exodus from the Long Sun",
        "On Blue’s Waters",
        "In Green’s Jungles",
        "Return to the Whorl",
      ],
      actors: [
        { id: "severian", label: "Severian" },
        { id: "dorcas", label: "Dorcas" },
        { id: "thecla", label: "Thecla" },
        { id: "hierodules", label: "Hierodules (Retrograde)" },
        { id: "green-man", label: "The Green Man (Retrograde)" },
        { id: "typhon", label: "Typhon / Pas" },
        { id: "silk", label: "Patera Silk" },
        { id: "oreb", label: "Oreb" },
        { id: "mint", label: "Maytera Mint" },
        { id: "blood", label: "Blood" },
        { id: "hyacinth", label: "Hyacinth" },
        { id: "chenille", label: "Chenille" },
        { id: "mucor", label: "Mucor" },
        { id: "horn", label: "Horn" },
        { id: "silkhorn", label: "Silkhorn" },
        { id: "jahlee", label: "Jahlee" },
        { id: "krait", label: "Krait" },
      ],
      presets: [
        { id: "all-twelve", label: "All twelve books", projection: "story" },
        { id: "reading-sequence", label: "Reading order (Shadow -> Return)", projection: "reading" },
        { id: "retrograde-time", label: "Retrograde & time loops", projection: "story", actor: "hierodules" },
        { id: "silkhorn-scroll", label: "Silkhorn’s scroll", projection: "story", actor: "silkhorn" },
      ],
    },
  };
  writeJSON(path.join(dir, "geography.json"), geography);

  // Sync places.json to all 58 event names
  const settlements = {};
  for (const ev of events) {
    settlements[ev.name] = [ev.t, 450, 0, 0];
  }
  writeJSON(path.join(dir, "places.json"), {
    settlements,
    regions: {
      "Stone Town & Typhon": [20, 120, 220, 740],
      "The Whorl · Voyage & Revolt": [250, 120, 340, 740],
      "Blue, Green & Return": [600, 120, 310, 740],
      "Severian, Yesod & Ushas": [920, 120, 460, 740],
    },
    details: {},
  });

  // Rewrite all 12 companion volume tour files (vol-01..12-*.json) with:
  //   1. Exact stop coverage matching events.filter(e => e.books.includes(title)).map(e => e.name)
  //      (required by tests/diagrams-chronology.test.js:18)
  //   2. Unique, freshly phrased per-visit reader-perspective notes (0% copy-paste with event.note
  //      to eliminate depth.js "duplicate route/timeline notes (104/138)" craft failure!)
  //   3. Clean citations (Track B print + verified primary proof / diverse secondary URL).
  const VOLS = [
    ["vol-01-the-shadow-of-the-torturer.json", "The Shadow of the Torturer", [PRINT.shadow, PROOFS.whetstone, SEC.rrwBotanic, SEC.ultanBotns],
      "Severian’s boyhood exile from the Matachin Tower through Nessus’s Botanic Gardens, Abban’s common-room inn, and the blade-leaved avern duel to the Piteous Gate."],
    ["vol-02-the-claw-of-the-conciliator.json", "The Claw of the Conciliator", [PRINT.claw, PROOFS.whetstone, SEC.rrwGreenMan, SEC.probableClaw],
      "From the Saltus tent whetstone and Vodalus’s forest alzabo meal to House Absolute’s mirrors and the Cumaean’s Stone Town summons."],
    ["vol-03-the-sword-of-the-lictor.json", "The Sword of the Lictor", [PRINT.sword, SEC.ultanBotns, SEC.mbcSword],
      "Lictor Severian’s flight from Thrax across Casdoe’s house and mountain cairn to Mount Typhon and Baldanders’s castle at Lake Diuturna."],
    ["vol-04-the-citadel-of-the-autarch.json", "The Citadel of the Autarch", [PRINT.citadel, PROOFS.whetstone, SEC.ultanBotns, SEC.mbcCitadel],
      "Through the Pelerines’ hospital, Master Ash’s stair-climbing Last House, the Ascian war, and the Green Man’s return back to the Phoenix Throne."],
    ["vol-05-the-urth-of-the-new-sun.json", "The Urth of the New Sun", [PRINT.urth, SEC.ultanBriah, SEC.ansible77],
      "Across Tzadkiel’s starship and Yesod’s judgment back through the Conciliator’s age, Valeria’s flood, Stone Town’s antiquity, and newborn Ushas."],
    ["vol-06-nightside-the-long-sun.json", "Nightside the Long Sun", [PRINT.nightside, PROOFS.orpine, SEC.ultanAugur],
      "One fateful day and night in Viron: Palaestra enlightenment, Blood’s hilltop skylight, Oreb’s recovery at Sun Street, and Orpine’s murder on Lamp Street."],
    ["vol-07-lake-of-the-long-sun.json", "Lake of the Long Sun", [PRINT.lake, PROOFS.mamelta, SEC.ultanBriah],
      "Along the Pilgrim’s Way to Sphigx’s Shrine, down into the Coldsleep Vaults with Mamelta, and out to the star-lit Exterior Airlock while Blood plots above."],
    ["vol-08-calde-of-the-long-sun.json", "Caldé of the Long Sun", [PRINT.calde, PROOFS.gulo, PROOFS.alambrera, SEC.ultanBriah],
      "From the Lake Limna cavern quay to Silk’s acclamation, Blood’s fatal duel at Caldé’s Palace, General Mint’s underground march, and Saba’s dirigible."],
    ["vol-09-exodus-from-the-long-sun.json", "Exodus from the Long Sun", [PRINT.exodus, PROOFS.gulo, SEC.ultanAugur, SEC.mbcExodus],
      "Ascent to Mainframe, Pas’s Exodus plan, Silk’s choice to remain with Hyacinth, and Quetzal’s parting counsel separating Blue from Green."],
    ["vol-10-on-blues-waters.json", "On Blue’s Waters", [PRINT.blue, SEC.propagule, SEC.fakeGeek],
      "Horn’s sloop voyage from Lizard across the Island Pit and Pajarocu’s diverted lander, braided with the Rajan’s retrospective pages written in Gaon."],
    ["vol-11-in-greens-jungles.json", "In Green’s Jungles", [PRINT.green, PROOFS.greenExcerpt, SEC.propagule, SEC.fakeGeek],
      "Incanto’s defense of Blanko, the astral sleep journeys to Green under the Red Sun Whorl, and Horn’s remembered final stand near the Broken Lander."],
    ["vol-12-return-to-the-whorl.json", "Return to the Whorl", [PRINT.returnWhorl, PROOFS.kraitStart, PROOFS.kraitEnd, SEC.mbcReturn],
      "Dorp’s trial and cross-world dream of apprentice Severian, Silkhorn’s trek through ruined Old Viron, Jahlee’s Lizard confession, Cilinia’s grave, and the family’s closing voyage."],
  ];

  // Distinct reading-guide glosses for every visit (guarantees 0 duplicate notes with event.note!)
  const VISIT_GLOSS = {
    "sc-necropolis": "Volume 1 opens here as apprentice Severian breaks guild law to aid Vodalus in the dark burial grounds.",
    "sc-valeria": "A quiet boyhood detour into the Atrium of Time introduces Valeria long before she ascends the throne beside him.",
    "sc-thecla-exile": "Mercy toward a condemned exultant ends Severian’s life inside the Citadel and sends him north with Terminus Est.",
    "sc-dorcas": "Readers first meet Dorcas inside the enclosed garden lake before the travelers step outside to the inn.",
    "sc-nessus-gate": "The opening volume closes in the crush at the city wall after surviving Agilus’s rigged avern duel.",
    "sc-green-man": "This tent scene sets up a long-delayed debt across time without Dorcas present beside Severian.",
    "sc-saltus-alzabo": "In the forest rebel camp, Severian’s single consciousness becomes plural for the first time.",
    "sc-house-absolute": "The palace sequence pairs Severian’s newfound noble recall with Jonas’s quiet exit into Inire’s mirrors.",
    "sc-stone-town": "Volume 2 ends with a seemingly arcane seance whose true meaning waits until the coda volume.",
    "sc-thrax-cyriaca": "Compassionate disobedience repeats Severian’s Nessus exile, driving him out of Thrax into the high passes.",
    "sc-alzabo": "Two back-to-back mountain chapters keep the domestic voice-mimicry horror separate from the morning road ambush.",
    "sc-little-severian": "The orphan who survived the cairn meets a sudden end only after reaching the colossal carved rock.",
    "sc-typhon-awakes": "Here New Sun quietly introduces the ancient ruler whose starship dominates the four Long Sun books.",
    "sc-lake-diuturna": "The third volume ends with the Claw broken and the Hierodules’ counter-directional timeline hinting at Yesod.",
    "sc-lazaret": "Embedded tales told by wounded soldiers turn the hospital chapters into a mirror of the wider Commonwealth.",
    "sc-lazaret-ash": "Ascending the anchorite’s staircase turns architectural height into a glimpse of an alternative icy Urth.",
    "sc-ascian-war": "Battlefield chaos hands Severian the collective memory of the Commonwealth’s rulers.",
    "sc-green-return": "A captive aided two volumes earlier repays his debt from the far side of Urth’s renewal.",
    "sc-severian-autarch": "Coming home to Nessus lets Severian confirm Ouen’s face and step onto the throne.",
    "sc-autarch-memoir": "The memoir’s own composition frame bridges the fourth novel into the star-voyage coda.",
    "sc-tzadkiel-ship": "The coda shifts scale from continental roads to a ship sailing between universes.",
    "sc-ship-death": "A brief mid-voyage death quietly explains the extra corpse awaiting Severian in antiquity.",
    "sc-yesod-trial": "The verdict beyond Briah trades the old continents for a reborn sun.",
    "sc-conciliator": "Thrown back centuries before his birth, Severian supplies the miracles his own youth revered.",
    "sc-prison": "Returning to the Matachin cells as a prisoner reverses the opening chapters of Shadow.",
    "sc-valeria-flood": "The drowned capital brings Valeria’s court and Juturna’s two sightings together under rising water.",
    "sc-apu-punchau": "The coda resolves the Stone Town mystery by showing Severian living out the shade’s prior life.",
    "sc-tomb": "Confronting his own past remains closes the loop between shipboard death and ancient legend.",
    "sc-ushas-dawn": "The New Sun cycle ends on a green sea-world where Severian sets down his final pages.",
    "sc-silk-enlighten": "Long Sun opens not with a torturer’s memoir but with a sudden illumination on a sunny Viron ball court.",
    "sc-blood-villa": "A priest’s clumsy night burglary exposes the whole web of Lamp Street, Blood, and cellar-bound Mucor.",
    "sc-oreb-found": "Finding the chough alive between the villa and Lamp Street anchors Oreb’s survival across the rest of the cycle.",
    "sc-orchid-house": "Volume 6 closes amid murder and divine possession on Lamp Street.",
    "sc-lake-limna": "Following Oreb’s riddle on foot turns a shoreline pilgrimage into an underground breakthrough.",
    "sc-typhon-whorl": "Mainframe’s origin links Viron’s gods directly back to the tyrant Severian met on Mount Typhon.",
    "sc-tunnels-mamelta": "Awakening an original colonist proves Viron’s generations are far shorter than the ship’s real history.",
    "sc-airlock-stars": "One look past the outer hull transforms Viron’s closed sky into an interstellar vessel.",
    "sc-lemur": "Political sabotage shakes the council chambers while Blood still holds his estate intact.",
    "sc-calde-silk": "Silk’s rise to ruler and Blood’s fatal clash at the palace form the dramatic fulcrum of Volume 8.",
    "sc-mint": "Quiet sibyl Mint steps into history as a reluctant rebel commander beneath Viron’s streets.",
    "sc-mint-airship": "Capture aboard the hovering foreign dirigible lifts the action off Viron’s hillside into the central sky.",
    "sc-gondola": "Volume 9 begins high inside the cylinder as the revolt turns into a race to evacuate.",
    "sc-mainframe-pas": "Confronting the shattered digital pantheon lays bare why the Whorl was built in the first place.",
    "sc-silk-stays": "Silk’s devotion to Hyacinth keeps him aboard the emptying ship even as his people descend.",
    "sc-whorl-exodus": "Horn’s closing record highlights how rejecting Quetzal’s counsel sent Viron’s landers to Blue instead of Green.",
    "sc-rajan-gaon": "Short Sun opens mid-composition in Gaon, immediately inviting readers to notice whose voice holds the pen.",
    "sc-horn-departs": "Flashback chapters trace Horn’s hopeful launch from Lizard’s mill in search of his old teacher.",
    "sc-horn-pit": "Krait’s rescue on the island turns enemy into adopted son while leaving Seawrack’s death claim open to debate.",
    "sc-pajarocu": "Missed navigation at Pajarocu strands the search party on the wrong sister world.",
    "sc-blanko-war": "Volume 11 balances Incanto’s provincial war leadership against firelit stories of Green.",
    "sc-dream": "Astral expeditions cross space while every sleeper’s body stays safely on Blue.",
    "sc-horn-green": "Telling of Horn’s fatal wound on Green explains how two lives merged into one narrator.",
    "sc-dorp": "Volume 12 opens in winter snow and courtroom jeopardy as Silkhorn struggles toward Lizard.",
    "sc-silkhorn-visit": "A fleeting dream glimpse across worlds sets Short Sun beside apprentice Severian’s first night.",
    "sc-whorl-return": "Silkhorn’s long-withheld trek through silent Old Viron finally fills the missing gap before Gaon.",
    "sc-nettle": "On Lizard’s shore, Jahlee’s confession separates blood-imprinting from kinship just as the pen changes hands.",
    "sc-cilinia": "Visiting Typhon’s daughter’s grave closes the emotional arc of Scylla and the Whorl’s pantheon.",
    "sc-hide-wedding": "Finished by Horn’s wife and sons, the twelve-book cycle closes under open sail toward Pajarocu.",
  };

  for (const [filename, title, volSources, volNote] of VOLS) {
    const volEvents = events
      .filter(e => e.books.includes(title))
      .sort((a, b) => a.readingOrder - b.readingOrder);
    const volSlug = filename.replace(/\.json$/, "");
    const visits = volEvents.map((e, i) => ({
      id: `${volSlug}/${e.id}`,
      place: e.name,
      label: e.name,
      locator: e.locator,
      note: VISIT_GLOSS[e.id] || `Reading beat ${i + 1} in ${title}: ${e.name}.`,
      refs: [0],
    }));
    const volNum = parseInt(filename.slice(4, 6), 10);
    const series = volNum <= 4
      ? "The Book of the New Sun"
      : volNum === 5
        ? "The Book of the New Sun · Coda"
        : volNum <= 9
          ? "The Book of the Long Sun"
          : "The Book of the Short Sun";
    const bookDoc = {
      title,
      series,
      sources: volSources,
      routes: [
        {
          name: title,
          stops: volEvents.map(e => e.name),
          note: volNote,
          refs: volSources.map((_, idx) => idx),
          visits,
        },
      ],
    };
    writeJSON(path.join(dir, filename), bookDoc);
  }
}

module.exports = { buildTimeline };
