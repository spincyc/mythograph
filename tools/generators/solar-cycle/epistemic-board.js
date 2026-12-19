"use strict";
const fs = require("fs");
const path = require("path");
const { PRINT, PROOFS, SEC } = require("./citations");

function writeJSON(p, obj) {
  fs.writeFileSync(p, JSON.stringify(obj, null, 2) + "\n", "utf8");
}

function buildEpistemicBoard(repo) {
  const dir = path.join(repo, "data/solar-cycle-epistemic");

  // All 20 sources are cited directly across the 12-volume strip, cards, and hypothesis toggles.
  const sources = [
    PRINT.shadowClaw,       // 0
    PRINT.swordCitadel,     // 1
    PRINT.urth,             // 2
    PRINT.litany,           // 3
    PRINT.epiphany,         // 4
    PRINT.blue,    // 5
    PRINT.green,  // 6
    PRINT.returnWhorl, // 7
    PROOFS.whetstone,       // 8
    PROOFS.orpine,          // 9
    PROOFS.gulo,            // 10
    PROOFS.kraitEnd,        // 11
    PROOFS.greenExcerpt,    // 12
    SEC.ultanBotns,         // 13
    SEC.ultanBriah,         // 14
    SEC.ultanAugur,         // 15
    SEC.gwernBeiting,       // 16
    SEC.bookOfSilk,         // 17
    SEC.propagule,          // 18
    SEC.fakeGeek,           // 19
  ];

  // Helper to add a clean clickable volume register along a lane's top bar (rule + dot + text per volume)
  function volumeRegister(y, items, tint, lens) {
    const out = [];
    const xStart = items[0].x - 8;
    const xEnd = 1354;
    out.push({
      mark: "rule",
      points: [[xStart, y + 13], [xEnd, y + 13]],
      tint,
      line: "solid",
      weight: 0.8,
      lens,
    });
    for (const v of items) {
      out.push({
        mark: "dot",
        id: v.id,
        at: [v.x, y],
        r: 4.5,
        shape: "circle",
        tint,
        name: v.name,
        note: v.note,
        locator: v.locator,
        refs: v.refs,
        lens,
      });
      out.push({
        mark: "text",
        at: [v.x + 9, y + 4],
        text: v.short,
        style: "label",
        anchor: "start",
        tint,
        size: 11,
        lens,
      });
    }
    return out;
  }

  // Symmetrical 1400 x 960 world-native board layout:
  //   Top Header (y=32..180):
  //     Left   [32, 34, 456, 140]:  Settled scenes in the books
  //     Center cartouche [700, 112]: Title plate
  //     Right  [1038, 34]:           Manuscript key
  //   Lane I   [32, 200, 1336, 174]: Brown Book (Vols. 1–5) + 5-volume clickable register
  //   Lane II  [32, 386, 1336, 174]: Book of Silk (Vols. 6–9) + 4-volume clickable register
  //   Lane III [32, 572, 1336, 180]: Blanko Scroll (Vols. 10–12) + 3-volume clickable register
  //   Lane IV  [32, 766, 1336, 162]: Contested readings (interactive hypothesis toggles)
  const spec = [
    // ==================== TOP HEADER ====================
    {
      mark: "card",
      id: "anchors-canon",
      box: [32, 42, 456, 114],
      shape: "box",
      align: "left",
      tint: "ink",
      title: "Settled scenes in the books",
      text: "1. Thecla’s alzabo meal happens at Vodalus’s camp (Claw ch. 11), never House Absolute.\n2. Blood dies at Caldé’s Palace in Caldé (chs. 12–13), never in Lake.\n3. Sun Street’s three sibyls—Rose, Mint, Marble—are three separate women.",
      size: 11,
      note: "Three recurrent confusions settled directly in Wolfe’s text: Thecla’s alzabo meal takes place in Vodalus’s forest camp; Silk kills Blood during Caldé’s siege; and human Rose, human General Mint, and chem Marble remain three distinct women.",
      locator: "Claw ch. 11; Lake ch. 4; Caldé chs. 12–13",
      refs: [0, 3, 4, 9, 10, 17],
      lens: ["new-sun", "long-sun"],
    },
    {
      mark: "key",
      at: [1038, 34],
      width: 316,
      columns: 1,
      size: 11,
      title: "Manuscript key",
      items: [
        { text: "Brown Book (Vols. 1–5)", tint: "red", shape: "square" },
        { text: "Book of Silk (Vols. 6–9)", tint: "blue", shape: "square" },
        { text: "Blanko Scroll (Vols. 10–12)", tint: "green", shape: "square" },
        { text: "Direct handoff", tint: "ink", line: "solid", arrow: true },
        { text: "Inferred echo or spoken report", tint: "violet", line: "dashed", arrow: true },
        { text: "Disputed critical reading", tint: "violet", line: "dotted" },
      ],
    },

    // ==================== LANE I: THE BROWN BOOK (VOLS. 1–5) ====================
    {
      mark: "band",
      id: "band-new-sun",
      box: [32, 200, 1336, 174],
      label: "I · Severian’s Brown Book",
      side: "top",
      anchor: "start",
      tint: "red",
      line: "solid",
      weight: 1.0,
      size: 11.5,
      lens: ["new-sun"],
    },
    ...volumeRegister(216, [
      { id: "vol-1", x: 540, short: "1. Shadow", name: "Vol. 1 · The Shadow of the Torturer", locator: "Shadow chs. 1–34 & Appendix", refs: [0, 13], note: "First volume of Severian’s memoir, framed by translator “G.W.”’s note on archaic English equivalents." },
      { id: "vol-2", x: 700, short: "2. Claw", name: "Vol. 2 · The Claw of the Conciliator", locator: "Claw chs. 1–31", refs: [0, 8, 13], note: "Severian shares Thecla’s alzabo meal at Vodalus’s camp (ch. 11), turning his narrator’s “I” plural." },
      { id: "vol-3", x: 850, short: "3. Sword", name: "Vol. 3 · The Sword of the Lictor", locator: "Sword chs. 1–37", refs: [1, 14], note: "Severian’s Thrax exile and Mount Typhon encounter reveal cracks in his claim to perfect memory." },
      { id: "vol-4", x: 1005, short: "4. Citadel", name: "Vol. 4 · The Citadel of the Autarch", locator: "Citadel chs. 1–38 & Appendix", refs: [1, 15, 16], note: "Severian absorbs the Old Autarch, writes the four volumes in Nessus, and casts them into time." },
      { id: "vol-5", x: 1170, short: "5. Urth", name: "Vol. 5 · Urth of the New Sun", locator: "Urth chs. 1–50", refs: [2, 14, 16], note: "Fifth volume written after Yesod and the Flood, revisiting Stone Town and Severian’s earlier loops." },
    ], "red", ["new-sun"]),
    {
      mark: "card",
      id: "ms-severian",
      box: [46, 238, 260, 122],
      shape: "page",
      align: "left",
      tint: "red",
      title: "Severian as Autarch",
      text: "Writes four volumes in Nessus before Yesod, plus Urth on Ushas. Claims total recall yet contradicts himself; absorbs Thecla at Vodalus’s camp.",
      size: 11,
      note: "Severian writes the four New Sun volumes as Autarch (Citadel ch. 38) and adds Urth after the flood. Sharing Thecla’s alzabo meal at Vodalus’s camp (Claw ch. 11)—never House Absolute—makes his first-person voice plural.",
      locator: "Shadow ch. 1; Claw ch. 11; Citadel ch. 38; Urth ch. 50",
      refs: [0, 1, 2, 8, 13],
      lens: ["new-sun"],
    },
    {
      mark: "card",
      id: "ms-brown-book",
      box: [386, 238, 236, 122],
      shape: "box",
      align: "left",
      tint: "gold",
      title: "The Brown Book",
      text: "Physical memoir cast into time and recovered across ages; preserves Severian’s omissions, revisions, and late marginalia.",
      size: 11,
      note: "Severian’s manuscript travels backward across time to reach our era as a damaged brown book, leaving room for missing pages, unmentioned kin (Dorcas and Ouen), and nested inset tales.",
      locator: "Citadel ch. 38; Urth ch. 50",
      refs: [1, 2, 14, 16],
      lens: ["new-sun"],
    },
    {
      mark: "card",
      id: "ms-gw-translator",
      box: [702, 238, 256, 122],
      shape: "box",
      align: "left",
      tint: "ink",
      title: "Translator “G.W.” & appendixes",
      text: "Renders Commonwealth tongues into obsolete English words (destrier, fuligin), adding postscripts that frame Severian’s claims.",
      size: 11,
      note: "Signed “G.W.” in the Shadow and Citadel appendixes, the fictional translator explains that archaic English words stand in for future Commonwealth terms, adding an ironic layer over Severian’s account.",
      locator: "Shadow Appendix; Citadel Appendix",
      refs: [0, 1, 13, 15],
      lens: ["new-sun"],
    },
    {
      mark: "card",
      id: "ms-first-severian",
      box: [1038, 238, 316, 122],
      shape: "box",
      align: "left",
      tint: "violet",
      line: "dashed",
      title: "Prior loop · First Severian",
      text: "Toggles the inferred First Severian who became Autarch without Yesod or the New Sun, versus our Severian’s altered Stone Town loop.",
      size: 11,
      note: "Toggle “Highlight First Severian loop” to spotlight the inferred earlier Severian who became Autarch without the Claw or Tzadkiel’s ship, explaining anomalies in our Severian’s past and tomb.",
      locator: "Citadel ch. 37; Urth chs. 24, 42, 49",
      refs: [1, 2, 14, 16],
      lens: ["new-sun", "disputes"],
      when: { hypothesis: "first-severian", tint: "red", line: "solid", weight: 2.2 },
    },
    {
      mark: "link",
      from: "ms-severian",
      to: "ms-brown-book",
      bend: "straight",
      arrow: "end",
      tint: "red",
      weight: 1.5,
      label: "pens",
      side: "above",
      size: 11,
      lens: ["new-sun"],
    },
    {
      mark: "link",
      from: "ms-brown-book",
      to: "ms-gw-translator",
      bend: "straight",
      arrow: "end",
      tint: "ink",
      weight: 1.5,
      label: "glosses",
      side: "above",
      size: 11,
      lens: ["new-sun"],
    },
    {
      mark: "link",
      from: "ms-first-severian",
      to: "ms-gw-translator",
      bend: "straight",
      arrow: "end",
      line: "dashed",
      tint: "violet",
      weight: 1.3,
      label: "seams",
      side: "above",
      size: 11,
      lens: ["new-sun", "disputes"],
      when: { hypothesis: "first-severian", line: "solid", weight: 2.0, tint: "red" },
    },

    // ==================== LANE II: THE BOOK OF SILK (VOLS. 6–9) ====================
    {
      mark: "band",
      id: "band-long-sun",
      box: [32, 386, 1336, 174],
      label: "II · The Book of Silk",
      side: "top",
      anchor: "start",
      tint: "blue",
      line: "solid",
      weight: 1.0,
      size: 11.5,
      lens: ["long-sun"],
    },
    ...volumeRegister(402, [
      { id: "vol-6", x: 560, short: "6. Nightside", name: "Vol. 6 · Nightside the Long Sun", locator: "Nightside chs. 1–13", refs: [3, 9, 17], note: "Third-person chronicle of Silk’s enlightenment, Blood’s Villa raid, Oreb’s recovery, and Orchid’s House." },
      { id: "vol-7", x: 750, short: "7. Lake", name: "Vol. 7 · Lake of the Long Sun", locator: "Lake chs. 1–13", refs: [3, 14, 17], note: "Traces Silk past Sphigx’s Shrine into the sub-hull vaults and Mamelta’s awakening—reconstructed from survivors." },
      { id: "vol-8", x: 920, short: "8. Caldé", name: "Vol. 8 · Caldé of the Long Sun", locator: "Caldé chs. 1–16", refs: [4, 10, 17], note: "Chronicles Limna Cavern Quay, Viron’s revolt, and Silk’s killing of Blood at Caldé’s Palace (chs. 12–13)." },
      { id: "vol-9", x: 1100, short: "9. Exodus", name: "Vol. 9 · Exodus from the Long Sun", locator: "Exodus chs. 1–18", refs: [4, 15, 17], note: "Closes in ch. 18 by revealing that Horn and Nettle authored the four-volume Book of Silk on Lizard." },
    ], "blue", ["long-sun"]),
    {
      mark: "card",
      id: "ms-horn-scribe",
      box: [46, 424, 260, 122],
      shape: "page",
      align: "left",
      tint: "blue",
      title: "Horn · schoolboy & chronicler",
      text: "Writes Silk’s Viron story in third person years later on Blue; keeps Blood’s death in Caldé and separates Rose, Mint, and Marble.",
      size: 11,
      note: "Only at the close of Exodus (ch. 18) does Horn reveal that he and Nettle wrote The Book of Silk, keeping human Rose, human General Mint, and chem Marble distinct and placing Blood’s death in Caldé chs. 12–13.",
      locator: "Nightside ch. 1; Caldé chs. 12–13; Exodus ch. 18",
      refs: [3, 4, 9, 10, 17],
      lens: ["long-sun"],
    },
    {
      mark: "card",
      id: "ms-nettle-coauthor",
      box: [386, 424, 236, 122],
      shape: "page",
      align: "left",
      tint: "blue",
      title: "Nettle · co-author & editor",
      text: "Shares authorship of The Book of Silk with Horn at Tail Bay Paper Mill on Lizard; records Quetzal’s advice and the landing on Blue.",
      size: 11,
      note: "Nettle is not merely Horn’s wife left behind on Lizard: she co-writes The Book of the Long Sun and later returns to finish Return to the Whorl.",
      locator: "Exodus ch. 18; On Blue’s Waters ch. 1",
      refs: [4, 5, 17],
      lens: ["long-sun"],
    },
    {
      mark: "card",
      id: "ms-viron-witnesses",
      box: [702, 424, 256, 122],
      shape: "box",
      align: "left",
      tint: "teal",
      title: "Accounts gathered on Blue",
      text: "Scenes Horn missed—Coldsleep Vaults, Mainframe, Limna Cavern Quay—come from Oreb, Marble, Remora, Auk, and Mamelta.",
      size: 11,
      note: "Because Horn never entered Mainframe or the Coldsleep Vaults, Long Sun’s seemingly omniscient third-person prose stitches together spoken accounts gathered on Blue from Silk’s companions.",
      locator: "Lake chs. 6–10; Caldé ch. 1; Exodus chs. 8–18",
      refs: [3, 4, 10, 17],
      lens: ["long-sun"],
    },
    {
      mark: "card",
      id: "ms-hagiography",
      box: [1038, 424, 316, 122],
      shape: "box",
      align: "left",
      tint: "gold",
      title: "Outside portrait sets up Short Sun",
      text: "Writing Silk from outside hides Silk’s interior voice—forcing readers to spot Silk’s habits, bird, and doubts inside Short Sun’s “I”.",
      size: 11,
      note: "The contrast between Long Sun’s reverent third-person portrait of Silk and Short Sun’s troubled first-person Blanko scroll powers Wolfe’s final seven volumes.",
      locator: "Exodus ch. 18; On Blue’s Waters ch. 1; Return ch. 23",
      refs: [4, 5, 7, 17, 19],
      lens: ["long-sun", "short-sun"],
    },
    {
      mark: "link",
      from: "ms-horn-scribe",
      to: "ms-nettle-coauthor",
      bend: "straight",
      arrow: "both",
      tint: "blue",
      weight: 1.5,
      label: "co-write",
      side: "above",
      size: 11,
      lens: ["long-sun"],
    },
    {
      mark: "link",
      from: "ms-viron-witnesses",
      to: "ms-nettle-coauthor",
      bend: "straight",
      arrow: "end",
      line: "dashed",
      tint: "teal",
      weight: 1.3,
      label: "reports",
      side: "above",
      size: 11,
      lens: ["long-sun"],
    },
    {
      mark: "link",
      from: "ms-viron-witnesses",
      to: "ms-hagiography",
      bend: "straight",
      arrow: "end",
      tint: "gold",
      weight: 1.4,
      label: "frames",
      side: "above",
      size: 11,
      lens: ["long-sun", "short-sun"],
    },

    // ==================== LANE III: THE BLANKO SCROLL (VOLS. 10–12) ====================
    {
      mark: "band",
      id: "band-short-sun",
      box: [32, 572, 1336, 180],
      label: "III · The Blanko Scroll",
      side: "top",
      anchor: "start",
      tint: "green",
      line: "solid",
      weight: 1.0,
      size: 11.5,
      lens: ["short-sun"],
    },
    ...volumeRegister(588, [
      { id: "vol-10", x: 580, short: "10. On Blue’s Waters", name: "Vol. 10 · On Blue’s Waters", locator: "On Blue’s Waters chs. 1–22", refs: [5, 18, 19], note: "Written in Gaon as Rajan, braiding Silkhorn’s present with Horn’s voyage from Lizard to the diverted lander." },
      { id: "vol-11", x: 840, short: "11. In Green’s Jungles", name: "Vol. 11 · In Green’s Jungles", locator: "In Green’s Jungles chs. 1–19", refs: [6, 12, 18, 19], note: "Written in Blanko under the Red Sun Whorl, recounting Horn’s fatal wound on Green and the journeys in sleep." },
      { id: "vol-12", x: 1110, short: "12. Return to the Whorl", name: "Vol. 12 · Return to the Whorl", locator: "Return chs. 1–24", refs: [7, 11, 19], note: "Fills the withheld Old Viron trek, breaks off on Lizard beach after Jahlee’s confession, and is finished by Horn’s family." },
    ], "green", ["short-sun"]),
    {
      mark: "card",
      id: "ms-silkhorn-scroll",
      box: [46, 614, 260, 124],
      shape: "page",
      align: "left",
      tint: "green",
      title: "Silkhorn’s Blanko Scroll",
      text: "Drafted retrospectively in Gaon, Blanko, and Dorp under Horn’s name (“Rajan”, “Incanto”), braiding Blue, sleep trips, and Green’s wound.",
      size: 11,
      note: "The Short Sun scroll is written out of order: opening in Gaon while recalling Lizard, pausing in Blanko to tell of Green and the sleep trips (with no lander from Blanko), and confessing Old Viron only in Return.",
      locator: "On Blue’s Waters ch. 1; In Green’s Jungles chs. 1–19; Return ch. 7",
      refs: [5, 6, 7, 12, 18, 19],
      lens: ["short-sun"],
    },
    {
      mark: "card",
      id: "ms-lizard-break",
      box: [386, 614, 236, 124],
      shape: "box",
      align: "left",
      tint: "orange",
      title: "Lizard beach · pen stops",
      text: "After Jahlee’s yawl arrives via Mucor’s Rock and she confesses imprinting Krait on infant Sinew’s blood, Silkhorn’s narrative breaks off.",
      size: 11,
      note: "Return to the Whorl ch. 22 marks a physical break in the manuscript: on Lizard beach, Jahlee separates blood-imprinting from motherhood and dies, and Silkhorn lays down the pen.",
      locator: "Return to the Whorl ch. 22 (p. 316)",
      refs: [7, 11, 19],
      lens: ["short-sun"],
    },
    {
      mark: "card",
      id: "ms-family-finish",
      box: [702, 614, 256, 124],
      shape: "page",
      align: "left",
      tint: "green",
      title: "Hoof, Hide & Nettle finish it",
      text: "Horn’s twin sons and wife finish the closing chapters—recording Hide’s wedding, Remora eliciting Silk’s name, and sailing for Pajarocu.",
      size: 11,
      note: "Because Hoof, Hide, and Nettle write the closing chapters from outside Silkhorn’s head, readers finally see him from without and hear Patera Remora draw out Silk’s name.",
      locator: "Return to the Whorl chs. 23–24",
      refs: [7, 11, 19],
      lens: ["short-sun"],
    },
    {
      mark: "card",
      id: "ms-silkhorn-hyp",
      box: [1038, 614, 316, 124],
      shape: "box",
      align: "left",
      tint: "violet",
      line: "dashed",
      title: "Silkhorn’s double voice",
      text: "Compares Neighbor-mediated fusion (Silk’s body carrying Horn’s mind) against Silk adopting Horn’s persona after Horn’s death on Green.",
      size: 11,
      note: "Toggle “Compare Silkhorn voices” to weigh literal Neighbor-mediated memory transfer after Horn’s death on Green against Silk psychologically assuming Horn’s grief and duty.",
      locator: "In Green’s Jungles ch. 12; Return ch. 23",
      refs: [6, 7, 18, 19],
      lens: ["short-sun", "disputes"],
      when: { hypothesis: "silkhorn-identity", tint: "green", line: "solid", weight: 2.2 },
    },
    {
      mark: "link",
      from: "ms-silkhorn-scroll",
      to: "ms-lizard-break",
      bend: "straight",
      arrow: "end",
      tint: "green",
      weight: 1.5,
      label: "halts",
      side: "above",
      size: 11,
      lens: ["short-sun"],
    },
    {
      mark: "link",
      from: "ms-lizard-break",
      to: "ms-family-finish",
      bend: "straight",
      arrow: "end",
      tint: "orange",
      weight: 1.5,
      label: "handoff",
      side: "above",
      size: 11,
      lens: ["short-sun"],
    },
    {
      mark: "link",
      from: "ms-silkhorn-hyp",
      to: "ms-family-finish",
      bend: "straight",
      arrow: "end",
      line: "dashed",
      tint: "violet",
      weight: 1.3,
      label: "names Silk",
      side: "above",
      size: 11,
      lens: ["short-sun", "disputes"],
      when: { hypothesis: "silkhorn-identity", line: "solid", weight: 2.0, tint: "green" },
    },
    // Cross-lane handoff from Horn's chronicle to Blanko Scroll (clean open gutter x=346)
    {
      mark: "link",
      from: "ms-horn-scribe",
      to: "ms-silkhorn-scroll",
      via: [[346, 496], [346, 658]],
      bend: "elbow",
      arrow: "end",
      line: "dashed",
      tint: "blue",
      weight: 1.4,
      lens: ["long-sun", "short-sun"],
    },

    // ==================== LANE IV: CONTESTED READINGS ====================
    {
      mark: "band",
      id: "band-disputes",
      box: [32, 766, 1336, 162],
      label: "IV · Contested readings (hypothesis toggles)",
      side: "top",
      anchor: "start",
      tint: "teal",
      line: "solid",
      weight: 1.0,
      size: 11.5,
      lens: ["disputes"],
    },
    {
      mark: "card",
      id: "hyp-mother-scylla",
      box: [46, 800, 636, 114],
      shape: "box",
      align: "left",
      tint: "violet",
      line: "dotted",
      title: "DISPUTED · Blue’s Mother = Scylla?",
      text: "Status: DISPUTED (never settled in the text). Proponents link Mainframe Scylla’s escape to Blue’s sea-being; skeptics cite the Mother’s pelagic antiquity, Seawrack’s fostering, and Cilinia’s separate grave on Urth.",
      size: 11,
      note: "Toggle “Suppose Blue’s Mother = Scylla” to inspect this Short Sun debate. Unlike settled facts (such as Pas descending from Typhon), equating Blue’s Mother with Mainframe Scylla remains explicitly disputed.",
      locator: "On Blue’s Waters ch. 14; Return ch. 22",
      refs: [5, 7, 18, 19],
      lens: ["disputes", "short-sun"],
      when: { hypothesis: "mother-scylla", tint: "red", line: "solid", weight: 2.2 },
    },
    {
      mark: "card",
      id: "hyp-pit-death",
      box: [718, 800, 636, 114],
      shape: "box",
      align: "left",
      tint: "orange",
      line: "dotted",
      title: "DISPUTED · Horn’s Island Pit death?",
      text: "Horn’s fall into Blue’s pit and Krait’s rescue are attested (On Blue’s Waters ch. 9); ONLY Seawrack’s belief that Horn died and revived in the pit is disputed, kept separate from his fatal wound on Green (In Green’s Jungles ch. 12).",
      size: 11,
      note: "Toggle “Suppose Horn died in the pit” to isolate Seawrack’s belief (On Blue’s Waters ch. 9) from Horn’s fatal wound beside the Broken Lander on Green (In Green’s Jungles ch. 12).",
      locator: "On Blue’s Waters ch. 9; In Green’s Jungles ch. 12",
      refs: [5, 6, 18, 19],
      lens: ["disputes", "short-sun"],
      when: { hypothesis: "horn-pit-death", tint: "red", line: "solid", weight: 2.2 },
    },
  ];

  const geography = {
    chart: "diagram",
    archetype: "board",
    brief: "docs/briefs/memory.md#solar-cycle",
    preferDark: false,
    kicker: "THE SOLAR CYCLE · TWELVE-BOOK MANUSCRIPTS",
    subtitle: "Voices, manuscripts, translator frames & contested readings",
    edition: "World-Native Board v2",
    cartouche: [700, 112],
    sources,
    note:
      "Narrators, manuscripts, and framing voices across all twelve Solar Cycle books, without repeating the genealogy tree: " +
      "Severian’s Brown Book and “G.W.” translator frame (Vols. 1–5), Horn and Nettle’s third-person Book of Silk (Vols. 6–9), and Silkhorn’s retrospective Blanko Scroll finished on Lizard by Hoof, Hide, and Nettle (Vols. 10–12). " +
      "Four hypothesis toggles isolate contested readings—including Blue’s Mother = Scylla (marked DISPUTED), the First Severian loop, Silkhorn’s double voice, and Horn’s Island Pit death—alongside settled scenes from the books.",
    hypotheses: [
      {
        id: "mother-scylla",
        label: "Suppose Blue’s Mother = Scylla",
        default: false,
        note: "Explicitly DISPUTED critical reading equating Blue’s pelagic Mother with Mainframe goddess Scylla; never treated as settled fact.",
      },
      {
        id: "first-severian",
        label: "Highlight First Severian loop",
        default: false,
        note: "Highlights the inferred prior-loop Autarch who ruled without Yesod or the New Sun, echoing beneath Severian’s Brown Book.",
      },
      {
        id: "silkhorn-identity",
        label: "Compare Silkhorn voices",
        default: false,
        note: "Highlights the two competing readings of Silkhorn’s double voice: Neighbor-mediated memory fusion vs. Silk adopting Horn’s grief.",
      },
      {
        id: "horn-pit-death",
        label: "Suppose Horn died in the pit",
        default: false,
        note: "Highlights Seawrack’s disputed belief that Horn died and revived in Blue’s Island Pit, kept distinct from his fatal wound on Green.",
      },
    ],
    spec,
    dynamic: {
      lenses: [
        { id: "all", label: "All twelve books" },
        { id: "new-sun", label: "I · Brown Book (Vols. 1–5)" },
        { id: "long-sun", label: "II · Book of Silk (Vols. 6–9)" },
        { id: "short-sun", label: "III · Blanko Scroll (Vols. 10–12)" },
        { id: "disputes", label: "IV · Contested readings" },
      ],
      presets: [
        { id: "book-of-silk-chronicle", label: "Book of Silk · Horn & Nettle", lens: "long-sun", focusId: "ms-horn-scribe" },
        { id: "narrator-mask-veil", label: "Severian’s narrator mask & loop", lens: "new-sun", focusId: "ms-severian" },
        { id: "lizard-handoff", label: "Blanko Scroll & Lizard handoff", lens: "short-sun", focusId: "ms-lizard-break" },
        { id: "mother-scylla-dispute", label: "Dispute · Blue’s Mother = Scylla", lens: "disputes", focusId: "hyp-mother-scylla" },
      ],
    },
  };
  writeJSON(path.join(dir, "geography.json"), geography);

  // Sync map.json title & compact region labels to match the board focus
  const mapPath = path.join(dir, "map.json");
  const mapDoc = JSON.parse(fs.readFileSync(mapPath, "utf8"));
  mapDoc.name = "The Solar Cycle · Voices & Manuscripts";
  mapDoc.places = {
    regions: {
      "I · Severian’s Brown Book": [32, 200, 1336, 174],
      "II · The Book of Silk": [32, 386, 1336, 174],
      "III · The Blanko Scroll": [32, 572, 1336, 180],
      "IV · Contested readings": [32, 766, 1336, 162],
    },
  };
  writeJSON(mapPath, mapDoc);
}

module.exports = { buildEpistemicBoard };
