"use strict";
const fs = require("fs");
const path = require("path");
const { PRINT, ALL_14 } = require("./citations");

function writeJSON(p, obj) {
  fs.writeFileSync(p, JSON.stringify(obj, null, 2) + "\n", "utf8");
}

function buildTimeline(repo) {
  const dir = path.join(repo, "data/solar-cycle-timeline");

  // 100% Track B verified primary print editions (all 12 Tor volumes + Lexicon Urthus + Gate of Horn)
  // Indices:
  //   0: Shadow (1-35)   1: Claw (1-31)      2: Sword (1-38)       3: Citadel (1-38)
  //   4: Urth (1-51)     5: Nightside (1-13) 6: Lake (1-13)        7: Calde (1-10 & Epil.)
  //   8: Exodus (1-16)   9: Blue (1-16)     10: Green (1-25)      11: Return (1-20 & Aft.)
  //  12: Lexicon Urthus 13: Gate of Horn
  const sources = [...ALL_14];

  // Four balanced tracks
  const tracks = [
    { id: "urth-ushas", label: "Urth & Ushas", sublabel: "Commonwealth · Flood", tint: "#9c3543", kind: "world", weight: 1.38 },
    { id: "corridors-yesod", label: "Corridors & Yesod", sublabel: "Retrograde · Time", tint: "#7a528a", kind: "realm", weight: 0.95 },
    { id: "the-whorl", label: "The Whorl", sublabel: "300-yr starship", tint: "#286d8a", kind: "world", weight: 1.32 },
    { id: "blue-green", label: "Blue & Green", sublabel: "Short Sun · Scroll", tint: "#2b7a57", kind: "world", weight: 1.15 },
  ];

  // Rebalanced 5-segment horizontal budget giving denser narrative spans generous room:
  //   deep-past-typhon:    0.13  (// break)
  //   whorl-exodus:        0.25  (// break)
  //   short-sun-worlds:    0.19  (// break)
  //   new-sun-exile:       0.27  (continuous into Autarch/Yesod/Ushas)
  //   autarch-yesod-ushas: 0.16
  const segments = [
    { id: "deep-past-typhon", t0: 0, t1: 185, weight: 0.13, mode: "linear", breakAfter: true },
    { id: "whorl-exodus", t0: 195, t1: 455, weight: 0.24, mode: "linear", breakAfter: true },
    { id: "short-sun-worlds", t0: 465, t1: 675, weight: 0.20, mode: "linear", breakAfter: true },
    { id: "new-sun-exile", t0: 685, t1: 880, weight: 0.26, mode: "linear" },
    { id: "autarch-yesod-ushas", t0: 880, t1: 1000, weight: 0.17, mode: "linear" },
  ];

  const eras = [
    { id: "deep-past", label: "Stone Town", dates: "Deep past", t0: 0, t1: 82, segment: "deep-past-typhon", kind: "mythic" },
    { id: "typhon-reign", label: "Typhon’s Whorl", dates: "Pre-Commonwealth", t0: 82, t1: 185, segment: "deep-past-typhon", kind: "era" },
    { id: "long-sun-revolt", label: "Whorl voyage & revolt", dates: "~300 yrs (uncalibrated)", t0: 195, t1: 455, segment: "whorl-exodus", kind: "apocalypse" },
    { id: "short-sun-worlds", label: "Blue, Green & Return", dates: "Post-Exodus", t0: 465, t1: 675, segment: "short-sun-worlds", kind: "era" },
    { id: "new-sun-exile", label: "Severian’s journey", dates: "Apprentice to Lictor", t0: 685, t1: 880, segment: "new-sun-exile", kind: "era" },
    { id: "autarch-yesod", label: "Autarch & Yesod", dates: "Decade & trial", t0: 880, t1: 946, segment: "autarch-yesod-ushas", kind: "epoch" },
    { id: "flood-ushas", label: "Flood & Ushas dawn", dates: "New Sun arrives", t0: 946, t1: 1000, segment: "autarch-yesod-ushas", kind: "apocalypse" },
  ];

  // All 58 canonical events (preserving every ID including sc-tzadkiel-ship, sc-necropolis, sc-autarch-memoir).
  // Every chapter date and locator verified against all 12 primary texts.
  const events = [
    // ---- SEGMENT 1: DEEP PAST & TYPHON (t: 0..185) ----
    {
      id: "sc-apu-punchau", name: "Apu-Punchau Slain", shortName: "Apu-Punchau",
      t: 4, readingOrder: 26, track: "urth-ushas", segment: "deep-past-typhon",
      books: ["The Urth of the New Sun"], actors: ["severian"], kind: "death", major: true,
      date: "Deep past", locator: "Urth chs. 49–50", refs: [4, 12],
      note: "Living in remote antiquity as Apu-Punchau among the builders of Stone Town, Severian is summoned forward as a shade in the Cumaean’s ritual.",
    },
    {
      id: "sc-tomb", name: "Two Bodies in the Tomb", shortName: "Tomb Bodies",
      t: 66, readingOrder: 28, track: "corridors-yesod", segment: "deep-past-typhon",
      books: ["The Urth of the New Sun"], actors: ["severian"], kind: "revelation",
      date: "Ancient Urth", locator: "Urth chs. 49–50", refs: [4, 12],
      note: "In the stone tomb beneath ancient Urth, Severian confronts the bodies of his own past deaths along the corridors of time.",
    },
    {
      id: "sc-typhon-whorl", name: "Typhon as Pas", shortName: "Typhon as Pas",
      t: 104, readingOrder: 35, track: "the-whorl", segment: "deep-past-typhon",
      books: ["Lake of the Long Sun"], actors: ["typhon", "silk"], kind: "milestone", major: true,
      date: "Typhon’s reign", locator: "Lake ch. 9; Exodus ch. 11", refs: [6, 8, 13],
      note: "Monarch Typhon builds and launches the cylindrical Whorl on its 300-year voyage and scans his family into Mainframe as Pas, Echidna, Scylla, Kypris, and Tartaros.",
    },
    {
      id: "sc-conciliator", name: "Severian as Conciliator", shortName: "Conciliator",
      t: 84, offset: [0, -24], readingOrder: 23, track: "urth-ushas", segment: "deep-past-typhon",
      books: ["The Urth of the New Sun"], actors: ["severian"], kind: "convergence", major: true,
      date: "Earlier Urth", locator: "Urth chs. 30–34", refs: [4, 12],
      note: "Dropped backward from Yesod into an earlier Urth, Severian heals the sick, inspires boy Ymar, and walks into his own legend as the Conciliator.",
    },
    {
      id: "sc-prison", name: "Prisoner’s Book", shortName: "Prisoner’s Book",
      t: 181, readingOrder: 24, track: "urth-ushas", segment: "deep-past-typhon",
      books: ["The Urth of the New Sun"], actors: ["severian"], kind: "milestone",
      date: "Earlier Matachin", locator: "Urth chs. 35–40", refs: [4, 12],
      note: "Betrayed at Saltus and locked inside the Matachin Tower of an earlier age, Severian leaves the legacy that awaits his younger self.",
    },

    // ---- SEGMENT 2: THE WHORL · 300-YR VOYAGE & LONG SUN REVOLT (t: 195..455) ----
    {
      id: "sc-silk-enlighten", name: "Ball court", shortName: "Ball Court",
      t: 214, readingOrder: 30, track: "the-whorl", segment: "whorl-exodus",
      books: ["Nightside the Long Sun"], actors: ["silk", "horn"], kind: "revelation", major: true,
      date: "Night. 1", locator: "Nightside ch. 1", refs: [5, 13],
      note: "On Viron’s Palaestra ball court, young Patera Silk experiences the Outsider’s enlightenment before his schoolboys including Horn.",
    },
    {
      id: "sc-blood-villa", name: "Blood’s Villa", shortName: "Blood’s Villa",
      t: 229, readingOrder: 31, track: "the-whorl", segment: "whorl-exodus",
      books: ["Nightside the Long Sun"], actors: ["silk", "blood", "hyacinth", "mucor"], kind: "milestone",
      date: "Night. 5–7", locator: "Nightside chs. 5–7", refs: [5, 13],
      note: "Scaling Blood’s hilltop villa by night, Silk enters the skylight, startles Hyacinth, glimpses cellar-bound Mucor, and flees believing Oreb dead.",
    },
    {
      id: "sc-oreb-found", name: "Oreb alive", shortName: "Oreb Alive",
      t: 244, readingOrder: 32, track: "the-whorl", segment: "whorl-exodus",
      books: ["Nightside the Long Sun"], actors: ["silk", "oreb"], kind: "discovery",
      date: "Night. 8–9", locator: "Nightside chs. 8–9", refs: [5, 13],
      note: "Returning to Sun Street Manteion between the skylight break-in and the exorcism, Silk and Dr. Crane discover Oreb alive and tend the night chough’s injured wing.",
    },
    {
      id: "sc-orchid-house", name: "Orchid’s", shortName: "Orchid’s House",
      t: 259, readingOrder: 33, track: "the-whorl", segment: "whorl-exodus",
      books: ["Nightside the Long Sun"], actors: ["silk", "chenille", "mucor"], kind: "milestone",
      date: "Night. 10–12", locator: "Nightside chs. 10–12", refs: [5, 13],
      note: "At Orchid’s House on Lamp Street, Silk answers Chenille’s cry, finds Orpine murdered, and sees Mainframe riding and Mucor’s astral entry.",
    },
    {
      id: "sc-lake-limna", name: "Limna shrine", shortName: "Limna Shrine",
      t: 274, readingOrder: 34, track: "the-whorl", segment: "whorl-exodus",
      books: ["Lake of the Long Sun"], actors: ["silk", "oreb"], kind: "discovery",
      date: "Lake 6–8", locator: "Lake chs. 6–8", refs: [6, 13],
      note: "Walking the Pilgrim’s Way on foot from Limna before the vaults, Silk reaches Scylla’s Shrine where the opening floor drops him into the sub-hull tunnels.",
    },
    {
      id: "sc-tunnels-mamelta", name: "Mamelta", shortName: "Mamelta",
      t: 289, readingOrder: 36, track: "the-whorl", segment: "whorl-exodus",
      books: ["Lake of the Long Sun"], actors: ["silk", "mucor"], kind: "discovery",
      date: "Lake 8–9", locator: "Lake chs. 8–9", refs: [6, 13],
      note: "Beneath Viron, Incus repairs dormant chem Hammerstone while Silk rescues ancient Sleeper Mamelta awakened by Mucor in the Coldsleep Vaults.",
    },
    {
      id: "sc-airlock-stars", name: "Airlock stars", shortName: "Airlock Stars",
      t: 304, readingOrder: 37, track: "the-whorl", segment: "whorl-exodus",
      books: ["Lake of the Long Sun"], actors: ["silk"], kind: "revelation", major: true,
      date: "Lake 10", locator: "Lake ch. 10", refs: [6, 13],
      note: "Through the Exterior Airlock viewport, Silk sees stars outside the hull and confirms the Whorl is a starship nearing its destination.",
    },
    {
      id: "sc-lemur", name: "Lemur slain", shortName: "Lemur Slain",
      t: 319, readingOrder: 38, track: "the-whorl", segment: "whorl-exodus",
      books: ["Lake of the Long Sun"], actors: ["silk", "blood"], kind: "milestone",
      date: "Lake 12–13", locator: "Lake chs. 12–13", refs: [6, 13],
      note: "Foreign espionage fractures Viron’s Ayuntamiento as Lemur falls, while Blood remains alive at his villa until the siege of Caldé.",
    },
    {
      id: "sc-calde-silk", name: "Silk as Caldé", shortName: "Silk Caldé",
      t: 334, readingOrder: 39, track: "the-whorl", segment: "whorl-exodus",
      books: ["Caldé of the Long Sun"], actors: ["silk", "oreb", "blood", "hyacinth"], kind: "milestone", major: true,
      date: "Caldé 1–10", locator: "Caldé chs. 1–10", refs: [7, 13],
      note: "After the shared Lake Limna boat crossing to the cavern quay, Viron acclaims Silk as Caldé; during the siege Silk confronts and slays Blood at Caldé’s Palace in ch. 10.",
    },
    {
      id: "sc-mint", name: "Mint’s march", shortName: "General Mint",
      t: 348, readingOrder: 40, track: "the-whorl", segment: "whorl-exodus",
      books: ["Caldé of the Long Sun"], actors: ["mint"], kind: "milestone",
      date: "Caldé 4–10", locator: "Caldé chs. 4–10", refs: [7, 13],
      note: "Human bio sibyl Maytera Mint—ridden by Echidna’s martial fire—commands citizen rebels and armored chem Hammerstone beneath Blood’s Villa.",
    },
    {
      id: "sc-mint-airship", name: "Airship", shortName: "Airship Raid",
      t: 362, readingOrder: 41, track: "the-whorl", segment: "whorl-exodus",
      books: ["Caldé of the Long Sun"], actors: ["silk", "hyacinth", "oreb", "mint"], kind: "divergence",
      date: "Caldé 10 · Epil.", locator: "Caldé ch. 10 & Epilogue", refs: [7, 13],
      note: "General Saba’s unnamed Trivigaunte dirigible hovers above besieged Viron and takes Caldé Silk, Hyacinth, and Oreb aboard.",
    },
    {
      id: "sc-gondola", name: "Gondola", shortName: "Gondola",
      t: 376, readingOrder: 42, track: "the-whorl", segment: "whorl-exodus",
      books: ["Exodus from the Long Sun"], actors: ["silk", "horn"], kind: "divergence",
      date: "Ex. 1–5", locator: "Exodus chs. 1–5", refs: [8, 13],
      note: "As the airship climbs toward Mainframe through the interior sky, Horn and Viron’s refugees rally for the ship-wide Exodus.",
    },
    {
      id: "sc-mainframe-pas", name: "Plan of Pas", shortName: "Plan of Pas",
      t: 390, readingOrder: 43, track: "the-whorl", segment: "whorl-exodus",
      books: ["Exodus from the Long Sun"], actors: ["silk", "typhon"], kind: "revelation", major: true,
      date: "Ex. 8–12", locator: "Exodus chs. 8–12", refs: [8, 13],
      note: "Inside Mainframe’s crystal core, Silk confronts Pas and the dying gods and learns the Whorl was built to settle twin worlds around the Short Sun.",
    },
    {
      id: "sc-silk-stays", name: "Silk stays", shortName: "Silk Stays",
      t: 404, readingOrder: 44, track: "the-whorl", segment: "whorl-exodus",
      books: ["Exodus from the Long Sun"], actors: ["silk", "hyacinth", "mint"], kind: "milestone",
      date: "Ex. 15–16", locator: "Exodus chs. 15–16", refs: [8, 13],
      note: "Bound by Hyacinth’s refusal to descend, Silk stays aboard the darkening Whorl while Mint succeeds him as Caldé.",
    },
    {
      id: "sc-whorl-exodus", name: "Quetzal’s advice", shortName: "Exodus Landers",
      t: 444, readingOrder: 45, track: "the-whorl", segment: "whorl-exodus",
      books: ["Exodus from the Long Sun"], actors: ["horn", "oreb"], kind: "divergence", major: true,
      date: "Exodus 16", locator: "Exodus ch. 16 & Afterward", refs: [8, 13],
      note: "At the Exit Windows, dying inhumu Quetzal urges settlers toward Green: Horn, Nettle, Remora, Marble, and Mucor reject Green and land on Blue, while Auk and Chenille depart for Green.",
    },

    // ---- SEGMENT 3: BLUE, GREEN & RETURN (t: 465..675) ----
    {
      id: "sc-horn-departs", name: "Horn sails", shortName: "Horn Sails",
      t: 484, readingOrder: 47, track: "blue-green", segment: "short-sun-worlds",
      books: ["On Blue’s Waters"], actors: ["horn"], kind: "divergence",
      date: "Blue 1–4", locator: "On Blue’s Waters chs. 1–4", refs: [9, 13],
      note: "After co-authoring The Book of Silk with Nettle at Lizard’s paper mill, Horn sails in his sloop to fetch Silk back to govern New Viron.",
    },
    {
      id: "sc-horn-pit", name: "Island pit", shortName: "Island Pit",
      t: 500, readingOrder: 48, track: "blue-green", segment: "short-sun-worlds",
      books: ["On Blue’s Waters"], actors: ["horn", "krait"], kind: "milestone",
      date: "Blue 9", locator: "On Blue’s Waters ch. 9", refs: [9, 13],
      note: "Horn falls into a pit on an island of Blue where Babbie peers down and Krait pulls him out; only Seawrack’s claim that Horn actually died and revived there is disputed, distinct from his death on Green.",
    },
    {
      id: "sc-pajarocu", name: "Pajarocu", shortName: "Pajarocu",
      t: 516, readingOrder: 49, track: "blue-green", segment: "short-sun-worlds",
      books: ["On Blue’s Waters"], actors: ["horn", "krait"], kind: "divergence",
      date: "Blue 14–16", locator: "On Blue’s Waters chs. 14–16", refs: [9, 13],
      note: "Seeking a lander at Pajarocu to reach the Whorl, Horn, Sinew, and Krait are carried instead to the jungles of Green.",
    },
    {
      id: "sc-horn-green", name: "Horn dies", shortName: "Horn on Green",
      t: 534, readingOrder: 52, track: "blue-green", segment: "short-sun-worlds",
      books: ["In Green’s Jungles"], actors: ["horn", "krait", "silkhorn"], kind: "death", major: true,
      date: "Green 12 · Ret. 1", locator: "In Green’s Jungles ch. 12; Return ch. 1", refs: [10, 11, 13],
      note: "After Krait dies fighting inhumi, Horn is fatally wounded near the pillaged lander on Green; his memories survive inside Silk’s living body (Silkhorn).",
    },
    {
      id: "sc-whorl-return", name: "Old Viron & Pig", shortName: "Old Viron",
      t: 562, readingOrder: 55, track: "the-whorl", segment: "short-sun-worlds",
      books: ["Return to the Whorl"], actors: ["silkhorn", "oreb"], kind: "convergence", major: true,
      date: "Return 4–18", locator: "Return chs. 4–18", refs: [11, 13],
      note: "Descending from the East Pole Mountains That Look at Mountains into ruined Old Viron with blind Pig, Hound, and Oreb, Silkhorn flies to the West Pole eye clinic before returning to Blue.",
    },
    {
      id: "sc-rajan-gaon", name: "Gaon", shortName: "Rajan of Gaon",
      t: 552, readingOrder: 46, track: "blue-green", segment: "short-sun-worlds",
      books: ["On Blue’s Waters"], actors: ["silkhorn", "oreb", "jahlee"], kind: "milestone",
      date: "Blue 1–16", locator: "On Blue’s Waters chs. 1–16", refs: [9, 13],
      note: "Composing the retrospective scroll in Gaon under Horn’s name, Silkhorn cuts a bypass canal, digs up the inhuma Jahlee, and flees Gaon for Blanko.",
    },
    {
      id: "sc-blanko-war", name: "Blanko", shortName: "Blanko War",
      t: 570, readingOrder: 50, track: "blue-green", segment: "short-sun-worlds",
      books: ["In Green’s Jungles"], actors: ["silkhorn", "oreb", "jahlee"], kind: "milestone",
      date: "Green 1–20", locator: "In Green’s Jungles chs. 1–20", refs: [10, 13],
      note: "Under the name Incanto, Silkhorn drills Blanko’s citizens against Soldo’s invasion, tells of Horn’s ordeal at Inclito’s table, and departs along the snowy road.",
    },
    {
      id: "sc-dream", name: "Sleep trips", shortName: "Sleep Trips",
      t: 590, readingOrder: 51, track: "corridors-yesod", segment: "short-sun-worlds",
      books: ["In Green’s Jungles"], actors: ["silkhorn", "oreb", "jahlee"], kind: "jump",
      date: "Green 21–25", locator: "In Green’s Jungles chs. 21–25", refs: [10, 13],
      note: "With Blanko pinned on Blue and no lander launched, Silkhorn, Hide, Oreb, and Jahlee travel in sleep to Green (glimpsing the Red Sun Whorl) and visit Sinew in Qarya.",
    },
    {
      id: "sc-dorp", name: "Dorp", shortName: "Dorp Trial",
      t: 596, readingOrder: 53, track: "blue-green", segment: "short-sun-worlds",
      books: ["Return to the Whorl"], actors: ["silkhorn", "jahlee"], kind: "milestone",
      date: "Return 1–13", locator: "Return chs. 1–13", refs: [11, 13],
      note: "In snowy Dorp, Hide faces courtroom trial, Silkhorn reunites with Babbie and Hoof, and astral dreams open a window across worlds onto Urth.",
    },
    {
      id: "sc-nettle", name: "Lizard", shortName: "Lizard Beach",
      t: 626, readingOrder: 56, track: "blue-green", segment: "short-sun-worlds",
      books: ["Return to the Whorl"], actors: ["silkhorn", "jahlee"], kind: "death", major: true,
      date: "Return 15", locator: "Return ch. 15", refs: [11, 13],
      note: "Arriving by yawl via Mucor’s Rock, Jahlee reveals to Nettle on Lizard beach that feeding on infant Sinew shaped her son Krait’s mind, then dies before Hoof, Daisy, Hide, and Vadsig finish the scroll.",
    },
    {
      id: "sc-cilinia", name: "Cilinia", shortName: "Cilinia’s Grave",
      t: 642, offset: [0, 22], readingOrder: 57, track: "corridors-yesod", segment: "short-sun-worlds",
      books: ["Return to the Whorl"], actors: ["silkhorn"], kind: "revelation",
      date: "Return 17, 19", locator: "Return chs. 17, 19", refs: [11, 13],
      note: "Scylla’s memory returns through astral transit to the grave of Typhon’s human daughter Cilinia, knitting the Whorl’s pantheon back to Urth.",
    },
    {
      id: "sc-hide-wedding", name: "Wedding", shortName: "Hide’s Wedding",
      t: 654, readingOrder: 58, track: "blue-green", segment: "short-sun-worlds",
      books: ["Return to the Whorl"], actors: ["silkhorn", "oreb"], kind: "divergence",
      date: "Return 20 · Aft.", locator: "Return ch. 20 & Afterword", refs: [11, 13],
      note: "Edited on Lizard by Hoof, Daisy, Hide, and Vadsig: after Hide and Vadsig’s wedding in New Viron and Remora’s recognition, Silkhorn sails away with Nettle, Seawrack, Marble, and Oreb.",
    },

    // ---- SEGMENT 4: SEVERIAN’S EXILE & JOURNEY (t: 685..880, weight 0.26) ----
    {
      id: "sc-necropolis", name: "Vodalus in the Necropolis", shortName: "Necropolis",
      t: 702, readingOrder: 1, track: "urth-ushas", segment: "new-sun-exile",
      books: ["The Shadow of the Torturer"], actors: ["severian"], kind: "milestone", major: true,
      date: "Shadow 1–3", locator: "Shadow chs. 1–3", refs: [0, 12],
      note: "Apprentice Severian nearly drowns in the Gyoll and saves rebel Vodalus in the Necropolis, setting his memoir in motion.",
    },
    {
      id: "sc-valeria", name: "Valeria", shortName: "Valeria",
      t: 716, readingOrder: 2, track: "urth-ushas", segment: "new-sun-exile",
      books: ["The Shadow of the Torturer"], actors: ["severian", "hierodules"], kind: "milestone",
      date: "Shadow 10", locator: "Shadow ch. 10", refs: [0, 12],
      note: "Searching for Triskele, Severian meets Valeria in the Atrium of Time—his future Autarchia.",
    },
    {
      id: "sc-silkhorn-visit", name: "Dream visit", shortName: "Dream Visit",
      t: 712, readingOrder: 54, track: "corridors-yesod", segment: "new-sun-exile",
      books: ["Return to the Whorl"], actors: ["silkhorn", "severian"], kind: "jump",
      date: "Return 17, 19", locator: "Return chs. 17, 19", refs: [11, 13],
      note: "Dreaming from Blue, Silkhorn and Hoof glimpse boy Severian with injured Triskele beneath Matachin Tower—fixing an uncalibrated cross-world bridge.",
    },
    {
      id: "sc-thecla-exile", name: "Exile", shortName: "Exile",
      t: 730, readingOrder: 3, track: "urth-ushas", segment: "new-sun-exile",
      books: ["The Shadow of the Torturer"], actors: ["severian", "thecla"], kind: "divergence", major: true,
      date: "Shadow 12–15", locator: "Shadow chs. 12–15", refs: [0, 12],
      note: "Giving Thecla a knife in Matachin Tower earns Severian exile from the Torturers’ Guild as Lictor of Thrax.",
    },
    {
      id: "sc-dorcas", name: "Dorcas", shortName: "Dorcas",
      t: 752, readingOrder: 4, track: "urth-ushas", segment: "new-sun-exile",
      books: ["The Shadow of the Torturer"], actors: ["severian", "dorcas"], kind: "revelation",
      date: "Shadow 19–22", locator: "Shadow chs. 19–22", refs: [0, 12],
      note: "Inside the Botanic Gardens (passing from Sand Garden to Jungle Garden to the enclosed Lake of Birds), Dorcas emerges from the water before the trio exits to the Inn of Lost Loves.",
    },
    {
      id: "sc-nessus-gate", name: "Great Gate", shortName: "Great Gate",
      t: 766, readingOrder: 5, track: "urth-ushas", segment: "new-sun-exile",
      books: ["The Shadow of the Torturer"], actors: ["severian", "dorcas"], kind: "divergence",
      date: "Shadow 27–35", locator: "Shadow chs. 27–35", refs: [0, 12],
      note: "Surviving the blade-leaved avern duel at Sanguinary Field and Dr. Talos’s play, Severian leaves Nessus through the Piteous Gate.",
    },
    {
      id: "sc-green-man", name: "Whetstone", shortName: "Whetstone",
      t: 752, readingOrder: 6, track: "corridors-yesod", segment: "new-sun-exile",
      books: ["The Claw of the Conciliator"], actors: ["severian", "green-man"], kind: "milestone",
      date: "Claw 3", locator: "Claw ch. 3", refs: [1, 12],
      note: "Paying to speak alone in the Saltus tent (Dorcas absent until House Absolute), Severian hears of the captive’s photosynthetic blood and gives him a whetstone fragment.",
    },
    {
      id: "sc-saltus-alzabo", name: "Alzabo camp", shortName: "Alzabo Camp",
      t: 780, readingOrder: 7, track: "urth-ushas", segment: "new-sun-exile",
      books: ["The Claw of the Conciliator"], actors: ["severian", "thecla"], kind: "revelation", major: true,
      date: "Claw 11", locator: "Claw ch. 11", refs: [1, 12],
      note: "At Vodalus’s forest camp (Claw ch. 11), Severian partakes of the alzabo drug and absorbs Thecla’s living memories.",
    },
    {
      id: "sc-house-absolute", name: "House Absolute", shortName: "House Absolute",
      t: 794, readingOrder: 8, track: "urth-ushas", segment: "new-sun-exile",
      books: ["The Claw of the Conciliator"], actors: ["severian", "dorcas"], kind: "milestone",
      date: "Claw 16–24", locator: "Claw chs. 16–24", refs: [1, 12],
      note: "Guided by Thecla’s memories through House Absolute, Severian rejoins Dorcas while Jonas steps through Father Inire’s mirrors.",
    },
    {
      id: "sc-stone-town", name: "Stone Town", shortName: "Stone Town",
      t: 796, readingOrder: 9, track: "corridors-yesod", segment: "new-sun-exile",
      books: ["The Claw of the Conciliator"], actors: ["severian", "dorcas", "hierodules"], kind: "jump", major: true,
      date: "Claw 29–31", locator: "Claw chs. 29–31", refs: [1, 12],
      note: "Beside the Cumaean and the backwards-living Hierodules at Stone Town, Severian unknowingly summons his own future shade Apu-Punchau.",
    },
    {
      id: "sc-thrax-cyriaca", name: "Thrax", shortName: "Thrax",
      t: 808, readingOrder: 10, track: "urth-ushas", segment: "new-sun-exile",
      books: ["The Sword of the Lictor"], actors: ["severian", "dorcas"], kind: "divergence",
      date: "Sword 1–10", locator: "Sword chs. 1–10", refs: [2, 12],
      note: "After Dorcas departs Thrax, Severian spares Cyriaca in the Vincula and flees north into the mountains.",
    },
    {
      id: "sc-alzabo", name: "Casdoe’s house", shortName: "Casdoe’s House",
      t: 822, readingOrder: 11, track: "urth-ushas", segment: "new-sun-exile",
      books: ["The Sword of the Lictor"], actors: ["severian"], kind: "milestone",
      date: "Sword 14–17", locator: "Sword chs. 14–17", refs: [2, 12],
      note: "Night siege at Casdoe’s house (alzabo calling in Severa’s and Becan’s voices) followed separately by the morning zoanthrop ambush at the mountain cairn where both Severians survive.",
    },
    {
      id: "sc-little-severian", name: "Little Severian", shortName: "Little Severian",
      t: 834, readingOrder: 12, track: "urth-ushas", segment: "new-sun-exile",
      books: ["The Sword of the Lictor"], actors: ["severian"], kind: "death",
      date: "Sword 18–23", locator: "Sword chs. 18–23", refs: [2, 12],
      note: "After surviving the cairn together, Little Severian dies only later at the Carved Hand on Mount Typhon.",
    },
    {
      id: "sc-typhon-awakes", name: "Mt. Typhon", shortName: "Mount Typhon",
      t: 846, readingOrder: 13, track: "urth-ushas", segment: "new-sun-exile",
      books: ["The Sword of the Lictor"], actors: ["severian", "typhon"], kind: "milestone", major: true,
      date: "Sword 25–26", locator: "Sword chs. 25–26", refs: [2, 12],
      note: "Atop Mount Typhon, Severian wakes two-headed Typhon and grafted Piaton, refuses to serve the ancient tyrant, and slays him.",
    },
    {
      id: "sc-lake-diuturna", name: "Lake Diuturna", shortName: "Lake Diuturna",
      t: 870, readingOrder: 14, track: "urth-ushas", segment: "new-sun-exile",
      books: ["The Sword of the Lictor"], actors: ["severian", "hierodules"], kind: "milestone",
      date: "Sword 27–38", locator: "Sword chs. 27–38", refs: [2, 12],
      note: "At Baldanders’s castle beside Lake Diuturna, Severian fights the giant and breaks the Claw before the Hierodules—who live backward from Yesod.",
    },
    {
      id: "sc-lazaret-ash", name: "Ash’s hut", shortName: "Ash’s Hut",
      t: 844, readingOrder: 16, track: "corridors-yesod", segment: "new-sun-exile",
      books: ["The Citadel of the Autarch"], actors: ["severian"], kind: "jump",
      date: "Cit. 14–17", locator: "Citadel chs. 14–17", refs: [3, 12],
      note: "Climbing the stairs of Master Ash’s Last House into another age, Severian wakes to an icebound possible future in the guest-room window before Ash fades on the road.",
    },

    // ---- SEGMENT 5: AUTARCH, YESOD & USHAS FLOOD (t: 880..1000, weight 0.18) ----
    {
      id: "sc-lazaret", name: "Lazaret", shortName: "Lazaret",
      t: 886, readingOrder: 15, track: "urth-ushas", segment: "autarch-yesod-ushas",
      books: ["The Citadel of the Autarch"], actors: ["severian"], kind: "milestone",
      date: "Cit. 1–7", locator: "Citadel chs. 1–7", refs: [3, 12],
      note: "Returning the Claw’s thorn to the Pelerines’ hospital, Severian hears the stories of the wounded soldiers.",
    },
    {
      id: "sc-ascian-war", name: "Ascian war", shortName: "Ascian War",
      t: 896, readingOrder: 17, track: "urth-ushas", segment: "autarch-yesod-ushas",
      books: ["The Citadel of the Autarch"], actors: ["severian"], kind: "revelation", major: true,
      date: "Cit. 24–30", locator: "Citadel chs. 24–30", refs: [3, 12],
      note: "Wounded beside the dying Old Autarch in the northern war, Severian drinks the alzabo draft and receives the minds of past rulers.",
    },
    {
      id: "sc-green-return", name: "Green Man", shortName: "Green Man",
      t: 894, readingOrder: 18, track: "corridors-yesod", segment: "autarch-yesod-ushas",
      books: ["The Citadel of the Autarch"], actors: ["severian", "green-man"], kind: "milestone",
      date: "Citadel 31", locator: "Citadel ch. 31", refs: [3, 12],
      note: "Moving backward from Ushas’s brighter future, the Green Man frees Severian in repayment for the Saltus whetstone fragment.",
    },
    {
      id: "sc-severian-autarch", name: "Citadel return", shortName: "Citadel Return",
      t: 912, readingOrder: 19, track: "urth-ushas", segment: "autarch-yesod-ushas",
      books: ["The Citadel of the Autarch"], actors: ["severian"], kind: "convergence", major: true,
      date: "Citadel 34–38", locator: "Citadel chs. 34–38", refs: [3, 12],
      note: "Returning up the Gyoll to Nessus, Severian questions Ouen, claims the Phoenix Throne, and weds Valeria.",
    },
    {
      id: "sc-autarch-memoir", name: "The Autarch Writes", shortName: "Autarch Writes",
      t: 932, readingOrder: 20, track: "urth-ushas", segment: "autarch-yesod-ushas",
      books: ["The Citadel of the Autarch", "The Urth of the New Sun"], actors: ["severian"], kind: "milestone",
      date: "Cit. 38 · Urth 1", locator: "Citadel ch. 38; Urth ch. 1", refs: [3, 4, 12],
      note: "After a decade on the throne, Severian finishes his brown-book memoir before embarking aboard Tzadkiel’s starship.",
    },
    {
      id: "sc-tzadkiel-ship", name: "Aboard Tzadkiel’s Ship", shortName: "Tzadkiel’s Ship",
      t: 916, readingOrder: 21, track: "corridors-yesod", segment: "autarch-yesod-ushas",
      books: ["The Urth of the New Sun"], actors: ["severian", "hierodules"], kind: "divergence", major: true,
      date: "Urth 1–11", locator: "Urth chs. 1–11", refs: [4, 12],
      note: "Sailing beyond Briah with Barbatus, Famulimus, and Ossipago (who live retrograde relative to Urth), Severian journeys toward Yesod.",
    },
    {
      id: "sc-ship-death", name: "Ship death", shortName: "Ship Death",
      t: 932, offset: [0, 22], readingOrder: 27, track: "corridors-yesod", segment: "autarch-yesod-ushas",
      books: ["The Urth of the New Sun"], actors: ["severian"], kind: "death",
      date: "Urth 12", locator: "Urth ch. 12", refs: [4, 12],
      note: "Slain during the mutiny aboard Tzadkiel’s ship and resurrected as an eidolon—the first of the bodies he later finds in the ancient tomb.",
    },
    {
      id: "sc-yesod-trial", name: "Yesod trial", shortName: "Yesod Trial",
      t: 942, readingOrder: 22, track: "corridors-yesod", segment: "autarch-yesod-ushas",
      books: ["The Urth of the New Sun"], actors: ["severian", "hierodules"], kind: "revelation", major: true,
      date: "Urth 15–21", locator: "Urth chs. 15–21", refs: [4, 12],
      note: "Tested by Tzadkiel in Yesod, Severian wins the New Sun for Urth—knowing its arrival will drown the dying continents.",
    },
    {
      id: "sc-valeria-flood", name: "Ushas flood", shortName: "Ushas Flood",
      t: 950, readingOrder: 25, track: "urth-ushas", segment: "autarch-yesod-ushas",
      books: ["The Urth of the New Sun"], actors: ["severian"], kind: "apocalypse", major: true,
      date: "Urth 45–48", locator: "Urth chs. 45–48", refs: [4, 12],
      note: "Returning through Madregot to House Absolute, Severian warns Valeria as Juturna appears, then swims through drowned Nessus to the Citadel.",
    },
    {
      id: "sc-ushas-dawn", name: "Ushas dawn", shortName: "Ushas Dawn",
      t: 992, readingOrder: 29, track: "urth-ushas", segment: "autarch-yesod-ushas",
      books: ["The Urth of the New Sun"], actors: ["severian"], kind: "convergence", major: true,
      date: "Urth 51", locator: "Urth ch. 51", refs: [4, 12],
      note: "Emerging onto the bright islands of newborn Ushas under the New Sun, Severian completes his final pages as the world begins again.",
    },
  ];

  const links = [
    { from: "sc-typhon-whorl", to: "sc-silk-enlighten", kind: "causal", label: "300-yr voyage launches Viron’s crisis", locator: "Exodus ch. 11", refs: [6, 8] },
    { from: "sc-typhon-whorl", to: "sc-typhon-awakes", kind: "foreshadow", label: "Typhon waits in Mount Typhon", locator: "Sword ch. 25", refs: [2, 6] },
    { from: "sc-green-man", to: "sc-green-return", kind: "causal", label: "Whetstone debt repaid", locator: "Citadel ch. 31", refs: [1, 3] },
    { from: "sc-green-return", to: "sc-green-man", kind: "retrograde", channel: "inline", curve: -48, label: "Green Man travels backward from Ushas", locator: "Claw ch. 3; Citadel ch. 31", refs: [1, 3] },
    { from: "sc-tzadkiel-ship", to: "sc-lake-diuturna", kind: "retrograde", channel: "inline", curve: 26, label: "Hierodules live backward in time", locator: "Sword ch. 30; Urth ch. 14", refs: [2, 4] },
    { from: "sc-lake-diuturna", to: "sc-stone-town", kind: "retrograde", channel: "inline", curve: -20, label: "Barbatus & Famulimus retrograde", locator: "Claw ch. 29; Sword ch. 30", refs: [1, 2] },
    { from: "sc-yesod-trial", to: "sc-conciliator", kind: "time-jump", channel: "top", label: "Cast back as Conciliator", locator: "Urth ch. 30", refs: [4] },
    { from: "sc-conciliator", to: "sc-dorcas", kind: "foreshadow", label: "Claw’s thorn restores Dorcas", locator: "Shadow ch. 21; Urth ch. 34", refs: [0, 4] },
    { from: "sc-prison", to: "sc-valeria-flood", kind: "time-jump", channel: "top", label: "Corridors lead to the Flood", locator: "Urth ch. 45", refs: [4] },
    { from: "sc-valeria-flood", to: "sc-apu-punchau", kind: "time-jump", channel: "top", label: "Exiled into Stone Town’s past", locator: "Urth ch. 49", refs: [4] },
    { from: "sc-apu-punchau", to: "sc-stone-town", kind: "time-loop", channel: "bottom", label: "Summoned forward as shade", locator: "Claw ch. 29; Urth ch. 50", refs: [1, 4] },
    { from: "sc-tomb", to: "sc-ushas-dawn", kind: "time-jump", channel: "bottom", label: "Emerges onto Ushas", locator: "Urth ch. 51", refs: [4] },
    { from: "sc-ship-death", to: "sc-tomb", kind: "foreshadow", channel: "bottom", label: "Eidolon body in the tomb", locator: "Urth chs. 12, 49", refs: [4] },
    { from: "sc-gondola", to: "sc-whorl-exodus", kind: "causal", label: "Ascent triggers the Exodus", locator: "Exodus ch. 16", refs: [8] },
    { from: "sc-silk-stays", to: "sc-horn-green", kind: "convergence", label: "Silk’s body & Horn’s memories fuse", locator: "In Green’s Jungles ch. 12; Return ch. 1", refs: [8, 10, 11] },
    { from: "sc-pajarocu", to: "sc-horn-green", kind: "world-hop", curve: 50, label: "Diverted lander reaches Green", locator: "On Blue’s Waters ch. 16", refs: [9, 10] },
    { from: "sc-horn-green", to: "sc-whorl-return", kind: "world-hop", curve: -20, label: "Silkhorn returns to the Whorl", locator: "Return ch. 4", refs: [10, 11] },
    { from: "sc-dorp", to: "sc-silkhorn-visit", kind: "world-hop", curve: -26, label: "Astral visit to apprentice Severian", locator: "Return chs. 17, 19", refs: [11] },
  ];

  // Spread dense track runs across full segment widths so major plot anchors stay cleanly labeled at 1x
  const spreadTrack = (seg, track, tStart, tEnd) => {
    const list = events.filter(e => e.segment === seg && e.track === track).sort((a, b) => a.t - b.t);
    list.forEach((e, i) => {
      e.t = Math.round(tStart + (i * (tEnd - tStart)) / Math.max(1, list.length - 1));
    });
  };
  spreadTrack("whorl-exodus", "the-whorl", 206, 446);
  spreadTrack("short-sun-worlds", "blue-green", 476, 668);
  spreadTrack("new-sun-exile", "urth-ushas", 698, 872);

  const pinT = {
    "sc-horn-departs": 476,
    "sc-horn-pit": 500,
    "sc-pajarocu": 524,
    "sc-horn-green": 554,
    "sc-rajan-gaon": 586,
    "sc-blanko-war": 610,
    "sc-dorp": 634,
    "sc-nettle": 658,
    "sc-hide-wedding": 670,
    "sc-whorl-return": 570,
    "sc-dream": 594,
    "sc-cilinia": 644,
    "sc-valeria": 714,
    "sc-thecla-exile": 730,
    "sc-dorcas": 746,
    "sc-nessus-gate": 762,
    "sc-saltus-alzabo": 778,
    "sc-house-absolute": 794,
    "sc-thrax-cyriaca": 810,
    "sc-alzabo": 822,
    "sc-little-severian": 836,
    "sc-typhon-awakes": 852,
    "sc-lake-diuturna": 872,
    "sc-stone-town": 794,
    "sc-lazaret-ash": 844,
  };
  // Reserve minZoom 1.45 strictly for minor transitional beats; all major plot anchors stay visible at 1x!
  const detailIds = new Set([
    "sc-oreb-found", "sc-orchid-house", "sc-tunnels-mamelta", "sc-lemur", "sc-mint", "sc-mint-airship", "sc-gondola",
    "sc-hide-wedding",
    "sc-alzabo", "sc-lazaret",
  ]);
  const finalEvents = events.map(e => {
    const out = { ...e };
    if (pinT[e.id] !== undefined) out.t = pinT[e.id];
    if (detailIds.has(e.id)) out.minZoom = 1.45;
    return out;
  });

  const geography = {
    chart: "timeline",
    archetype: "cycle",
    brief: "docs/briefs/memory.md#solar-cycle",
    cartouche: [1192, 52],
    sources,
    note:
      "All twelve Solar Cycle volumes across four tracks and five balanced segments separated by three // scale breaks. " +
      "Typhon launches the Whorl before Severian’s birth, so the Whorl’s ~300-year voyage and Viron’s revolt run prior to or overlapping Severian’s Commonwealth and well before Ushas’s flood. " +
      "Retrograde links mark the backwards-living Hierodules and the Green Man; Horn’s Island Pit isolates Seawrack’s disputed death claim; and Scylla’s Shrine, Blood’s death (Caldé ch. 10), and the Lizard Island editorial team (Hoof, Daisy, Hide, and Vadsig) follow the primary texts.",
    calendar: "Urth and Ushas · Shipboard time · Blue and Green",
    chronology: {
      basis: "Five balanced segments separated by three // scale breaks: Stone Town & Typhon, the Whorl’s 300-year voyage & Long Sun revolt, the Short Sun worlds (Blue, Green & Return), Severian’s Commonwealth journey, and Autarch, Yesod & Ushas Flood.",
      uncertainty: "Wolfe deliberately leaves the exact calendrical offset between the Whorl’s shipboard clock, Blue/Green years, and Urth’s Commonwealth uncalibrated; Typhon’s launch fixes the Whorl’s voyage strictly prior to Ushas’s flood, while readingOrder tracks the twelve novels’ publication sequence.",
      travel: "Hierodules and the Green Man move retrograde against Urth’s forward stream; Severian crosses eras via Yesod and the Corridors of Time; Silkhorn visits apprentice Severian astrally.",
      refs: [4, 8, 11, 12, 13],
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
        t0: 118,
        t1: 180,
        kind: "voyage",
        tint: "#286d8a",
        note: "Launched by Typhon before Severian’s age, the Whorl travels ~300 ship-years toward Blue and Green before Silk’s enlightenment.",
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
      {
        id: "span-neighbors",
        label: "Neighbors & wild worlds",
        track: "blue-green",
        t0: 215,
        t1: 392,
        kind: "era",
        tint: "#2b7a57",
        note: "The Vanished People inhabit Blue and raise the tower cities of Green before the Whorl arrives.",
      },
      {
        id: "span-late-commonwealth",
        label: "Late Commonwealth · dying red sun",
        track: "urth-ushas",
        t0: 484,
        t1: 660,
        kind: "reign",
        tint: "#9c3543",
        note: "The waning decades of Urth’s red sun prior to Severian’s apprenticeship in Nessus (uncalibrated against Blue’s years).",
      },
      {
        id: "span-whorl-dim",
        label: "Old Viron’s dusk",
        track: "the-whorl",
        t0: 572,
        t1: 632,
        kind: "era",
        tint: "#286d8a",
        note: "After the Exodus and Silkhorn’s return, the darkening Whorl drifts on around the Short Sun.",
      },
      {
        id: "span-whorl-after",
        label: "Repaired Whorl departs",
        track: "the-whorl",
        t0: 806,
        t1: 924,
        kind: "voyage",
        tint: "#286d8a",
        note: "Following Silk’s departure on Blue, the repaired Whorl leaves the Short Sun system (uncalibrated against Severian’s clock).",
      },
      {
        id: "span-short-sun-after",
        label: "Blue & Green · Lizard Island",
        track: "blue-green",
        t0: 806,
        t1: 924,
        kind: "era",
        tint: "#2b7a57",
        note: "Hoof, Daisy, Hide, and Vadsig bind the Short Sun trilogy on Lizard Island under Caldé Blazingstar’s second year.",
      },
    ],
    events: finalEvents,
    links,
    dynamic: {
      defaultProjection: "story",
      projections: ["story", "reading"],
      timeUnit: "Uncalibrated Solar Cycle Spans",
      playheadLabel: "Scene",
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
  for (const ev of finalEvents) {
    settlements[ev.name] = [ev.t, 450, 0, 0];
  }
  writeJSON(path.join(dir, "places.json"), {
    settlements,
    regions: {
      "Stone Town & Typhon": [20, 120, 220, 740],
      "The Whorl · Voyage & Revolt": [250, 120, 310, 740],
      "Blue, Green & Return": [570, 120, 260, 740],
      "Severian, Yesod & Ushas": [840, 120, 540, 740],
    },
    details: {},
  });

  // 12 companion volume tour files (100% Track B citations, preserved exact filenames/titles/series!)
  const VOLS = [
    ["vol-01-the-shadow-of-the-torturer.json", "The Shadow of the Torturer", [PRINT.shadow, PRINT.shadowClaw, PRINT.lexicon],
      "Severian’s boyhood exile from the Matachin Tower through Nessus’s Botanic Gardens, Abban’s common-room inn, and the blade-leaved avern duel to the Piteous Gate."],
    ["vol-02-the-claw-of-the-conciliator.json", "The Claw of the Conciliator", [PRINT.claw, PRINT.shadowClaw, PRINT.lexicon],
      "From the Saltus tent whetstone and Vodalus’s forest alzabo meal to House Absolute’s mirrors and the Cumaean’s Stone Town summons."],
    ["vol-03-the-sword-of-the-lictor.json", "The Sword of the Lictor", [PRINT.sword, PRINT.swordCitadel, PRINT.lexicon],
      "Lictor Severian’s flight from Thrax across Casdoe’s house and mountain cairn to Mount Typhon and Baldanders’s castle at Lake Diuturna."],
    ["vol-04-the-citadel-of-the-autarch.json", "The Citadel of the Autarch", [PRINT.citadel, PRINT.swordCitadel, PRINT.lexicon],
      "Through the Pelerines’ hospital, Master Ash’s stair-climbing Last House, the Ascian war, and the Green Man’s return back to the Phoenix Throne."],
    ["vol-05-the-urth-of-the-new-sun.json", "The Urth of the New Sun", [PRINT.urth, PRINT.lexicon],
      "Across Tzadkiel’s starship and Yesod’s judgment back through the Conciliator’s age, Valeria’s flood, Stone Town’s antiquity, and newborn Ushas."],
    ["vol-06-nightside-the-long-sun.json", "Nightside the Long Sun", [PRINT.nightside, PRINT.litany, PRINT.gateHorn],
      "One fateful day and night in Viron: Palaestra enlightenment, Blood’s hilltop skylight, Oreb’s recovery at Sun Street, and Orpine’s murder on Lamp Street."],
    ["vol-07-lake-of-the-long-sun.json", "Lake of the Long Sun", [PRINT.lake, PRINT.litany, PRINT.gateHorn],
      "Along the Pilgrim’s Way to Scylla’s Shrine, down into the Coldsleep Vaults with Mamelta, and out to the star-lit Exterior Airlock while Blood plots above."],
    ["vol-08-calde-of-the-long-sun.json", "Caldé of the Long Sun", [PRINT.calde, PRINT.epiphany, PRINT.gateHorn],
      "From the Lake Limna cavern quay to Silk’s acclamation, Blood’s fatal duel at Caldé’s Palace (ch. 10), General Mint’s underground march, and Saba’s dirigible."],
    ["vol-09-exodus-from-the-long-sun.json", "Exodus from the Long Sun", [PRINT.exodus, PRINT.epiphany, PRINT.gateHorn],
      "Ascent to Mainframe, Pas’s Exodus plan, Silk’s choice to remain with Hyacinth, and Quetzal’s parting counsel separating Blue from Green (ch. 16)."],
    ["vol-10-on-blues-waters.json", "On Blue’s Waters", [PRINT.blue, PRINT.gateHorn],
      "Horn’s sloop voyage from Lizard across the Island Pit and Pajarocu’s diverted lander, braided with the Rajan’s retrospective pages written in Gaon."],
    ["vol-11-in-greens-jungles.json", "In Green’s Jungles", [PRINT.green, PRINT.gateHorn],
      "Incanto’s defense of Blanko, the astral sleep journeys to Green and Qarya under the Red Sun Whorl, and Horn’s remembered final stand on Green."],
    ["vol-12-return-to-the-whorl.json", "Return to the Whorl", [PRINT.returnWhorl, PRINT.gateHorn],
      "Dorp’s trial and cross-world dream of apprentice Severian, Silkhorn’s descent from East Pole into Old Viron and flight to West Pole, Jahlee’s Lizard confession, Cilinia’s grave, and the Lizard Island edition by Hoof, Daisy, Hide, and Vadsig."],
  ];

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
    "sc-lake-limna": "Following Oreb’s riddle on foot turns a shoreline pilgrimage to Scylla’s Shrine into an underground breakthrough.",
    "sc-typhon-whorl": "Mainframe’s origin links Viron’s gods directly back to the tyrant Severian met on Mount Typhon.",
    "sc-tunnels-mamelta": "Awakening an original colonist proves Viron’s generations are far shorter than the ship’s real history.",
    "sc-airlock-stars": "One look past the outer hull transforms Viron’s closed sky into an interstellar vessel.",
    "sc-lemur": "Political sabotage shakes the council chambers while Blood still holds his estate intact.",
    "sc-calde-silk": "Silk’s rise to ruler and Blood’s fatal clash at the palace in ch. 10 form the dramatic fulcrum of Volume 8.",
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
    "sc-silkhorn-visit": "A fleeting dream glimpse across worlds sets Short Sun beside apprentice Severian’s youth.",
    "sc-whorl-return": "Silkhorn’s long-withheld trek from East Pole through silent Old Viron to the West Pole clinic fills the missing gap before Gaon.",
    "sc-nettle": "On Lizard’s shore, Jahlee’s confession separates blood-imprinting from kinship just as the pen changes hands.",
    "sc-cilinia": "Visiting Typhon’s daughter’s grave closes the emotional arc of Scylla and the Whorl’s pantheon.",
    "sc-hide-wedding": "Assembled on Lizard by Hoof, Daisy, Hide, and Vadsig, the twelve-book cycle closes under open sail after Nettle sails with Silk.",
  };

  const VISIT_GLOSS_BY_VOL = {
    "vol-04-the-citadel-of-the-autarch/sc-autarch-memoir": "The fourth novel closes as Autarch Severian completes his brown-book memoir in House Absolute before departing for Yesod.",
    "vol-05-the-urth-of-the-new-sun/sc-autarch-memoir": "The coda opens as Severian copies his memoir from memory aboard Tzadkiel’s ship into a lead coffer for the corridors of time.",
  };

  for (const [filename, title, volSources, volNote] of VOLS) {
    const volEvents = finalEvents
      .filter(e => e.books.includes(title))
      .sort((a, b) => a.readingOrder - b.readingOrder);
    const volSlug = filename.replace(/\.json$/, "");
    const visits = volEvents.map((e, i) => ({
      id: `${volSlug}/${e.id}`,
      place: e.name,
      label: e.name,
      locator: e.locator,
      note: VISIT_GLOSS_BY_VOL[`${volSlug}/${e.id}`] || VISIT_GLOSS[e.id] || `Reading beat ${i + 1} in ${title}: ${e.name}.`,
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

  // Keep map.json collection title intact
  const mapPath = path.join(dir, "map.json");
  const mapDoc = JSON.parse(fs.readFileSync(mapPath, "utf8"));
  mapDoc.title = "The Solar Cycle";
  writeJSON(mapPath, mapDoc);
}

module.exports = { buildTimeline };
