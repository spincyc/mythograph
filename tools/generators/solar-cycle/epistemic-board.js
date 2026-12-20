"use strict";
const fs = require("fs");
const path = require("path");
const { ALL_14 } = require("./citations");

function writeJSON(p, obj) {
  fs.writeFileSync(p, JSON.stringify(obj, null, 2) + "\n", "utf8");
}

function buildEpistemicBoard(repo) {
  const dir = path.join(repo, "data/solar-cycle-epistemic");

  // 100% Track B verified primary print editions (all 12 Tor volumes + Lexicon Urthus + Gate of Horn)
  const sources = [...ALL_14];

  const geography = {
    chart: "diagram",
    archetype: "epistemic",
    brief: "docs/briefs/memory.md#solar-cycle",
    preferDark: false,
    kicker: "MYTHOGRAPH · EPISTEMIC ARCHITECTURE · GENE WOLFE",
    subtitle: "Alzabo gestalts, Mainframe riding & scribe chains",
    edition: "URTH · WHORL · BLUE & GREEN",
    sources,
    note:
      "Maps cognitive containment and manuscript transmission (“Who Holds the Pen”) across Urth (Severian’s alzabo gestalt, ingesting Thecla at Vodalus’s camp in Claw ch. 11, never House Absolute; drafted in House Absolute and Ushas, copied aboard Tzadkiel’s ship into a lead coffer, and translated by G. W.), " +
      "The Whorl (Typhon/Pas Mainframe pantheon riding distinct mortal vessels—human Maytera Mint, Chenille, and separate human Maytera Rose whose living organs pass into chem Maytera Marble in Caldé ch. 2—with Blood killed at Caldé’s Palace in Caldé ch. 10, and Horn & Nettle authoring the Book of Silk), " +
      "and Blue & Green (Silkhorn’s Neighbor-mediated fusion, divine Silk riding Pig in Return ch. 18, and Inhumi blood-imprinting, penned with Oreb’s quills and bound on Lizard by Hoof, Daisy, Hide, and Vadsig after Silkhorn and Nettle sail away), indexed to a three-tier confidence register where Blue’s Mother = Scylla and Horn’s Island Pit death remain explicitly DISPUTED.",
    stops: [
      {
        name: "Severian (Alzabo Gestalt)",
        at: [227, 308],
        major: true,
        note: "Biological outer hull containing Thecla (ingested at Vodalus’s camp, Claw ch. 11) and the Old Autarch’s hive of ~1,000 prior Autarchs; composes Vols. 1–4 at House Absolute (copied on Tzadkiel’s ship into a lead coffer for translator G. W.) and Vol. 5 on Ushas.",
      },
      {
        name: "Thecla",
        at: [146, 350],
        major: true,
        note: "Exultant Chatelaine ingested via the alzabo analeptic meal at Vodalus’s forest camp (Claw ch. 11, never House Absolute); emotionally dominant interior voice inside Severian.",
      },
      {
        name: "The Old Autarch & Ymar Legion",
        at: [303, 355],
        major: true,
        note: "Concentric alzabo hive of ~1,000 prior Autarchs founded by Ymar after Typhon’s fall, ingested beside the dying Old Autarch in Citadel chs. 24–30.",
      },
      {
        name: "Apu-Punchau",
        at: [116, 484],
        note: "Past-era temporal eidolon of Severian (“Head of Day”) summoned at Stone Town before Severian lives those years (Urth chs. 49–50).",
      },
      {
        name: "The New Sun",
        at: [227, 484],
        note: "Post-Yesod resurrection of Severian returning via Tzadkiel’s ship to flood Urth and birth Ushas (Urth chs. 46–51).",
      },
      {
        name: "Dorcas & Ouen",
        at: [341, 484],
        note: "Severian’s hidden paternal grandmother (raised as amnesiac lover in the Botanic Gardens) and father (waiter at the Inn of Lost Loves, Citadel ch. 37).",
      },
      {
        name: "Typhon / Pas Mainframe",
        at: [603, 292],
        major: true,
        note: "Two-headed Monarch of Urth digitized into Mainframe as Pas, Patriarch of The Nine; restored from fragments including one inside Patera Jerboa (Exodus ch. 9).",
      },
      {
        name: "Echidna",
        at: [483, 328],
        note: "Uploaded matriarch of The Nine who led the Mainframe coup and rides human sibyl Maytera Mint as General Mint (separate from human Maytera Rose, whose living parts graft into chem Maytera Marble in Caldé ch. 2).",
      },
      {
        name: "Scylla",
        at: [603, 352],
        note: "Patron goddess of Viron (Cilinia), rides Chenille and Oreb; whether her fragmented upload became Blue’s oceanic Mother remains DISPUTED.",
      },
      {
        name: "Kypris",
        at: [722, 328],
        note: "Goddess of love allied with Pas; rides Chenille and is strongly inferred as an earthly conduit through Hyacinth.",
      },
      {
        name: "Patera Silk",
        at: [735, 480],
        major: true,
        note: "Augur and Caldé of Viron (who kills Blood at Caldé’s Palace in Caldé ch. 10, never Lake); strongly inferred cold-storage embryo clone of Typhon/Pas ordered by male Caldé Tussah; briefly rides blind Pig in Return ch. 18.",
      },
      {
        name: "Silkhorn (Patera Silk’s Body)",
        at: [286, 709],
        major: true,
        note: "Writes with Oreb’s molted quills in Gaon, Blanko, and Dorp while inhabiting Silk’s scarred body; after he and Nettle sail away, Hoof (chs. 17, 19), Patera Remora (ch. 20), Daisy (coda), Hide, and Vadsig bind the Lizard Island edition.",
      },
      {
        name: "Horn’s Soul & Voice",
        at: [286, 746],
        major: true,
        note: "Co-author of the Book of Silk with Nettle (against Scleroderma’s rival memoir); Krait pulls Horn alive from Blue’s pit (only Seawrack’s claim he died there is disputed) before his mortal wound on Green.",
      },
      {
        name: "Krait (Inhumu)",
        at: [621, 662],
        note: "Krait rescues Horn at the pit on Blue (ch. 9) and dies defending him on Green; Jahlee traces her son’s human traits to the blood she took from infant Sinew (Return ch. 15).",
      },
      {
        name: "Jahlee (Inhuma)",
        at: [621, 729],
        note: "Arriving on Lizard Island via Mucor’s Rock, Jahlee tells Nettle how feeding on infant Sinew shaped Krait (Return ch. 15) before dying after attacking Nettle.",
      },
      {
        name: "Babbie (Hus)",
        at: [621, 797],
        note: "Loyal tusked hus of Blue bound empathetically to Silkhorn across Neighbor astral dream-walks.",
      },
    ],
    spec: {
      title: "The Solar Cycle · Epistemic & Consciousness Map",
      fieldTitle: "CONSCIOUSNESS CONTAINMENT & MINDS WITHIN MINDS",
      fieldSubtitle: "Who lives inside whom & who holds the pen across Urth, The Whorl & Blue/Green",
      ledgerTitle: "WOLFEAN CONFIDENCE REGISTER",
      footerLeft: "Sources: Gene Wolfe, New Sun (1980–83), Urth (1987), Long Sun (1993–96), Short Sun (1999–2001); Andre-Driussi, Lexicon Urthus & Gate of Horn.",
      footerRight: "MYTHOGRAPH · SOLAR CYCLE · PLATE I",
      zones: [
        { id: "z-urth", label: "I · URTH", sublabel: "Alzabo Biological Gestalt · Coffer to G. W.", x: 0.008, y: 0.010, w: 0.486, h: 0.532, tint: "#9c2f24" },
        { id: "z-whorl", label: "II · THE WHORL", sublabel: "Mainframe Pantheon · Book of Silk", x: 0.506, y: 0.010, w: 0.486, h: 0.532, tint: "#8e5f14" },
        { id: "z-bg", label: "III · BLUE & GREEN", sublabel: "Silkhorn Fusion & Inhumi Blood-Imprinting", x: 0.008, y: 0.556, w: 0.984, h: 0.434, tint: "#1e6357" },
      ],
      containers: [
        {
          id: "severian-hull",
          label: "SEVERIAN",
          sublabel: "Outer Biological Hull · Selective Recall",
          shape: "ellipse",
          cx: 0.254, cy: 0.242, rx: 0.220, ry: 0.180,
          depth: 0, tint: "#9c2f24", strokeStyle: "double", labelPos: "top", badge: "URTH", ref: 1,
          note: "Torturer apprentice, Autarch, and Bringer of the New Sun. Drafts Vols. 1–4 in House Absolute (one copy for Ultan’s Library, a second copied on Tzadkiel’s ship into a lead coffer cast backward to translator G. W.) and Vol. 5 on Ushas.",
          relatedIds: ["claim-1", "claim-5", "claim-8"],
        },
        {
          id: "thecla-hull",
          label: "THECLA",
          sublabel: "Exultant Chatelaine",
          shape: "ellipse",
          cx: 0.150, cy: 0.282, rx: 0.094, ry: 0.095,
          depth: 1, tint: "#b83b2c", strokeStyle: "solid", labelPos: "top", badge: "ALZABO",
          note: "Consumed via the alzabo analeptic meal at Vodalus’s camp (Claw ch. 11, never House Absolute); persists as an emotionally dominant interior consciousness inside Severian.",
          relatedIds: ["claim-1", "severian-hull"],
        },
        {
          id: "old-autarch-hull",
          label: "OLD AUTARCH",
          sublabel: "Ymar & ~1,000 Prior",
          shape: "ellipse",
          cx: 0.352, cy: 0.282, rx: 0.104, ry: 0.100,
          depth: 1, tint: "#7c2a1e", strokeStyle: "solid", halos: 2, labelPos: "top", badge: "ALZABO HIVE",
          note: "Consumed beside the dying flier in the northern war (Citadel chs. 24–30); transfers the concentric alzabo hive of ~1,000 preceding Autarchs founded by Ymar after Typhon’s fall.",
          relatedIds: ["claim-1", "severian-hull"],
        },
        {
          id: "mainframe-hull",
          label: "TYPHON / MAINFRAME",
          sublabel: "Uploaded Pantheon · The Nine",
          shape: "octagon",
          cx: 0.750, cy: 0.222, rx: 0.218, ry: 0.165,
          depth: 0, tint: "#8e5f14", strokeStyle: "double", labelPos: "top", badge: "THE WHORL", ref: 3,
          note: "Two-headed Monarch Typhon of Urth digitized himself and his imperial family into the Whorl’s Mainframe computer, ruling colonists via sacred screens and psychic riding; chronicled on Blue by Horn and Nettle in the Book of Silk.",
          relatedIds: ["claim-3", "claim-4", "claim-6", "claim-7"],
        },
        {
          id: "pas-core",
          label: "PAS",
          sublabel: "Mainframe Core",
          shape: "octagon",
          cx: 0.750, cy: 0.218, rx: 0.080, ry: 0.052,
          depth: 1, tint: "#b57d18", strokeStyle: "solid", labelPos: "inner", badge: "CORE",
          note: "Patriarch of The Nine and Typhon’s digital upload; deleted in Echidna’s coup until restored from fragments (including one inside Patera Jerboa, Exodus ch. 9) to complete the Exodus.",
          relatedIds: ["claim-3", "claim-4", "ent-silk-whorl"],
        },
        {
          id: "silk-body-hull",
          label: "PATERA SILK’S BODY",
          sublabel: "Caldé of Viron · Mask: “Rajan of Gaon”",
          shape: "capsule",
          cx: 0.326, cy: 0.785, rx: 0.296, ry: 0.175,
          depth: 0, tint: "#1e6357", strokeStyle: "double", labelPos: "top", badge: "COMPOSITE HULL", ref: 2,
          note: "Silk’s tall, scarred physical body mourning Hyacinth, writing with Oreb’s molted quills in Gaon, Blanko, and Dorp until recognized as Silk by Patera Remora (Return ch. 20); divine Silk also rides blind Pig (Return ch. 18).",
          relatedIds: ["claim-2", "claim-9", "ent-silk-whorl"],
        },
        {
          id: "neighbor-membrane",
          label: "NEIGHBOR DREAM-ESSENCE",
          sublabel: "Vanished People Astral Membrane",
          shape: "capsule",
          cx: 0.326, cy: 0.808, rx: 0.238, ry: 0.120,
          depth: 1, tint: "#1f5a7a", strokeStyle: "dashed", labelPos: "top", badge: "ASTRAL",
          note: "A Neighbor offers to carry mortally wounded Horn from Green to Silk on the Whorl; Silkhorn and Hoof also travel in sleep without a lander to Green and Severian’s Red Sun Whorl (Green chs. 21–22; Return chs. 17, 19).",
          relatedIds: ["claim-2", "claim-9", "severian-hull"],
        },
        {
          id: "horn-soul-core",
          label: "HORN’S SOUL & VOICE",
          sublabel: "Horn’s voice or Silk’s?",
          shape: "capsule",
          cx: 0.326, cy: 0.844, rx: 0.168, ry: 0.062,
          depth: 2, tint: "#2b6144", strokeStyle: "dotted", labelPos: "inner", badge: "CORE VOICE", ref: 9,
          note: "Horn’s fall into Blue’s pit (Blue ch. 9) precedes his fatal wound on Green (Return ch. 1); only Seawrack’s belief he died in the pit is disputed. Critics divide between Neighbor-mediated fusion and Silk’s dissociative grief.",
          relatedIds: ["claim-2", "claim-9", "ent-krait"],
        },
        {
          id: "inhumi-pods-hull",
          label: "IMPRINTED VESSELS",
          sublabel: "Non-Union · Blood & Bond",
          shape: "capsule",
          cx: 0.842, cy: 0.785, rx: 0.136, ry: 0.175,
          depth: 0, tint: "#6a3a7a", strokeStyle: "dashed", labelPos: "top", badge: "INHUMI & HUS", ref: 3,
          note: "Separate creatures shaped by blood-feeding mimicry (inhumi) or empathic bonding (hus)—never merged into Silkhorn’s body.",
          relatedIds: ["claim-3", "ent-krait", "ent-jahlee", "ent-babbie"],
        },
      ],
      entities: [
        {
          id: "ent-thecla", label: "Thecla Voice", sublabel: "Vodalus’s camp · Claw",
          kind: "memory", x: 0.150, y: 0.304, tier: "I", size: "sm",
          note: "Thecla’s aristocratic voice and memories—absorbed at Vodalus’s forest camp (Claw ch. 11)—resurface involuntarily whenever Severian faces grief or nobility.",
          relatedIds: ["claim-1", "thecla-hull"],
        },
        {
          id: "ent-ymar", label: "Autarch Hive", sublabel: "Founded post-Typhon",
          kind: "composite", x: 0.352, y: 0.306, tier: "I", size: "sm",
          note: "Collective consciousness of ~1,000 prior Autarchs preserved across centuries by imperial alzabo succession.",
          relatedIds: ["claim-1", "old-autarch-hull"],
        },
        {
          id: "ent-gyoll", label: "First Severian?", sublabel: "Gyoll seam · prior loop",
          kind: "memory", x: 0.056, y: 0.100, tier: "III", ref: 8, size: "sm", labelAlign: "below", labelWidth: 86,
          note: "Memory fracture: did young Severian survive the River Gyoll via undine rescue, and how does the prior-loop “First Severian” relate to our Severian’s altered Stone Town loop?",
          relatedIds: ["claim-8", "severian-hull"],
        },
        {
          id: "ent-twin", label: "Twin sister?", sublabel: "Merryn / Severa?",
          kind: "persona", x: 0.048, y: 0.354, tier: "III", ref: 8, size: "sm", labelAlign: "below", labelWidth: 82,
          note: "Guild custom hands female twins to the Witches; Severian never names a sister, leaving Merryn and Jolenta debated.",
          relatedIds: ["claim-8", "severian-hull"],
        },
        {
          id: "ent-apu-punchau", label: "Apu-Punchau", sublabel: "Past eidolon · Stone Town",
          kind: "persona", x: 0.120, y: 0.480, tier: "I", size: "md", labelWidth: 102,
          note: "Temporal incarnation of Severian (“Head of Day”) stranded in Urth’s deep past and summoned at the Stone Town (Urth chs. 49–50).",
          relatedIds: ["claim-1", "severian-hull"],
        },
        {
          id: "ent-new-sun", label: "The New Sun", sublabel: "Post-Yesod · Ushas",
          kind: "composite", x: 0.254, y: 0.480, tier: "I", size: "md", labelWidth: 102,
          note: "Resurrected post-Yesod Severian passing Tzadkiel’s test to flood Urth and bring the New Sun to Ushas (Urth chs. 46–51).",
          relatedIds: ["claim-1", "severian-hull"],
        },
        {
          id: "ent-dorcas", label: "Dorcas & Ouen", sublabel: "Hidden kin · grandmother",
          kind: "person", x: 0.410, y: 0.480, tier: "II", ref: 5, size: "md", labelWidth: 106,
          note: "Waiter Ouen is Severian’s father; Dorcas (“Cas”) is his paternal grandmother unwittingly resurrected and taken as lover (Citadel ch. 37).",
          relatedIds: ["claim-5", "severian-hull"],
        },
        {
          id: "ent-echidna", label: "Echidna", sublabel: "Matriarch · Coup",
          kind: "god", x: 0.594, y: 0.258, tier: "I", size: "sm",
          note: "Pas’s uploaded wife; led the Mainframe coup and psychically rides human bio sibyl Maytera Mint as General Mint (separate from Maytera Rose and chem Maytera Marble).",
          relatedIds: ["claim-3", "ent-maytera"],
        },
        {
          id: "ent-scylla", label: "Scylla", sublabel: "Viron · Mother? (disputed)",
          kind: "god", x: 0.750, y: 0.300, tier: "III", ref: 7, size: "sm",
          note: "Eldest daughter of Pas & Echidna (Cilinia); rides Chenille and Oreb. Whether her fragmented upload became Blue’s oceanic Mother remains DISPUTED and unsettled in the text.",
          relatedIds: ["claim-3", "claim-7", "ent-chenille"],
        },
        {
          id: "ent-kypris", label: "Kypris", sublabel: "Love · Pas ally",
          kind: "god", x: 0.904, y: 0.258, tier: "I", size: "sm",
          note: "Goddess of love allied with Pas’s Exodus plan; rides Chenille and is strongly inferred to channel through Hyacinth.",
          relatedIds: ["claim-3", "claim-6", "ent-chenille", "ent-hyacinth"],
        },
        {
          id: "ent-maytera", label: "Maytera Mint", sublabel: "Human sibyl · General",
          kind: "person", x: 0.568, y: 0.478, tier: "I", size: "sm", labelWidth: 92,
          note: "Human bio sibyl ridden by Echidna as General Mint—strictly distinct from human Maytera Rose (whose living parts graft into chem Maytera Marble in Caldé ch. 2).",
          relatedIds: ["claim-3", "ent-echidna"],
        },
        {
          id: "ent-chenille", label: "Chenille", sublabel: "Dual ridden vessel",
          kind: "person", x: 0.684, y: 0.478, tier: "I", size: "sm", labelWidth: 90,
          note: "Caldé Tussah’s natural daughter at Orchid’s House, repeatedly ridden by both Scylla and Kypris (as well as psychic Mucor).",
          relatedIds: ["claim-3", "ent-scylla", "ent-kypris"],
        },
        {
          id: "ent-hyacinth", label: "Hyacinth", sublabel: "Kypris conduit?",
          kind: "person", x: 0.798, y: 0.478, tier: "II", ref: 6, size: "sm", labelWidth: 86,
          note: "Silk’s wife; strongly inferred earthly conduit/mirror of Kypris whose refusal to descend binds Silk to the Whorl.",
          relatedIds: ["claim-3", "claim-6", "ent-kypris"],
        },
        {
          id: "ent-silk-whorl", label: "Patera Silk", sublabel: "Embryo clone · rides Pig",
          kind: "person", x: 0.916, y: 0.478, tier: "II", ref: 4, size: "md", labelWidth: 96,
          note: "Caldé of Viron gestated from a cold-storage embryo ordered by male Caldé Tussah (Exodus ch. 13); strongly inferred genetic clone of Typhon/Pas. Slays Blood at Caldé’s Palace in Caldé ch. 10 and briefly rides blind Pig in Return ch. 18.",
          relatedIds: ["claim-4", "claim-2", "silk-body-hull"],
        },
        {
          id: "ent-krait", label: "Krait", sublabel: "Inhumu · Jahlee’s son",
          kind: "composite", x: 0.752, y: 0.720, tier: "I", size: "sm", labelAlign: "right", labelWidth: 116,
          note: "Horn treats Krait as a son after his rescue at Blue’s pit (Blue ch. 9). Jahlee attributes Krait’s human mind to the blood she took from infant Sinew (Return ch. 15).",
          relatedIds: ["claim-3", "horn-soul-core"],
        },
        {
          id: "ent-jahlee", label: "Jahlee", sublabel: "Inhuma · Krait’s mother",
          kind: "composite", x: 0.752, y: 0.812, tier: "I", size: "sm", labelAlign: "right", labelWidth: 116,
          note: "On Lizard Island (Return ch. 15) Jahlee admits feeding on infant Sinew (never skipping Jahlee in blood-imprinting). She dies there after attacking Nettle.",
          relatedIds: ["claim-3", "silk-body-hull"],
        },
        {
          id: "ent-babbie", label: "Babbie", sublabel: "Hus · empathic bond",
          kind: "memory", x: 0.752, y: 0.902, tier: "I", size: "sm", labelAlign: "right", labelWidth: 116,
          note: "Loyal tusked hus of Blue who accompanies Silkhorn empathetically during Neighbor astral dream-walks.",
          relatedIds: ["claim-2", "neighbor-membrane"],
        },
      ],
      transfers: [
        { from: "severian-hull", to: "ent-apu-punchau", kind: "merge", strokeStyle: "double", curve: 0.06, color: "#9c3324", label: "Past self", labelT: 0.66, labelOffset: [18, 18] },
        { from: "severian-hull", to: "ent-new-sun", kind: "merge", strokeStyle: "double", curve: 0, color: "#9c3324", label: "Rebirth", labelT: 0.50, labelOffset: [0, 4] },
        { from: "severian-hull", to: "ent-dorcas", kind: "transfer", strokeStyle: "dashed", curve: -0.10, color: "#9c2f24", label: "Recursive kin", labelT: 0.56, labelOffset: [20, 4] },
        { from: "ent-echidna", to: "ent-maytera", kind: "riding", strokeStyle: "dashed", curve: 0.10, color: "#6a3a7a", label: "Riding", labelT: 0.62, labelOffset: [-14, 0] },
        { from: "ent-scylla", to: "ent-chenille", kind: "riding", strokeStyle: "dashed", curve: 0.14, color: "#6a3a7a" },
        { from: "ent-kypris", to: "ent-chenille", kind: "riding", strokeStyle: "dashed", curve: -0.10, color: "#6a3a7a", label: "Riding", labelT: 0.54, labelOffset: [-12, -5] },
        { from: "ent-kypris", to: "ent-hyacinth", kind: "riding", strokeStyle: "dotted", curve: 0.14, color: "#6a3a7a", label: "Inferred", labelT: 0.72, labelOffset: [20, 2] },
        { from: "mainframe-hull", to: "ent-silk-whorl", kind: "transfer", strokeStyle: "dashed", via: [0.974, 0.358], color: "#9c6012", label: "Vault?", labelT: 0.72, labelOffset: [-24, 4] },
        { from: "ent-silk-whorl", to: "silk-body-hull", kind: "merge", strokeStyle: "double", via: [0.662, 0.578], color: "#1e6357", label: "Same body", labelT: 0.46, labelOffset: [12, 8] },
        { from: "ent-jahlee", to: "ent-krait", kind: "imprint", strokeStyle: "dashed", curve: -0.12, color: "#8c2b40", label: "Sinew’s blood", labelT: 0.50, labelOffset: [0, -10] },
        { from: "neighbor-membrane", to: "severian-hull", kind: "transfer", strokeStyle: "dashed", via: [0.008, 0.542], color: "#1f5a7a", label: "Astral dream-walk", labelT: 0.52, labelOffset: [46, 3] },
      ],
      tiers: [
        {
          id: "I",
          numeral: "I",
          label: "TEXTUALLY STATED",
          sublabel: "Explicitly Proven in Canon",
          certainty: "stated",
          tint: "#245b43",
          items: [
            {
              id: "claim-1", ref: 1, realm: "URTH",
              title: "Severian’s alzabo gestalt & coffer to G. W.",
              evidence: "Ingests Thecla at Vodalus’s camp (Claw ch. 11, never House Absolute) & ~1,000 Autarchs (Citadel ch. 30); copies memoir on Tzadkiel’s ship into a lead coffer translated by G. W.",
              distortion: "Mask: Brown Book boasts “perfect recall” while editing grief, cruelty & self-doubt.",
              relatedIds: ["severian-hull", "thecla-hull", "old-autarch-hull", "ent-apu-punchau", "ent-new-sun"],
            },
            {
              id: "claim-2", ref: 2, realm: "BLUE & GREEN",
              title: "Silkhorn’s quills & Lizard Island scribe chain",
              evidence: "Horn & Nettle draft the Book of Silk; Silk’s body writes with Oreb’s quills before Hoof (chs. 17, 19), Remora (ch. 20), Daisy (coda), Hide & Vadsig bind the edition after Nettle sails with Silk.",
              distortion: "Mask: layered manuscripts hide Silk’s voice until Short Sun’s “I” cracks.",
              relatedIds: ["silk-body-hull", "neighbor-membrane", "horn-soul-core", "ent-silk-whorl"],
            },
            {
              id: "claim-3", ref: 3, realm: "WHORL · BLUE",
              title: "Mainframe riding, Rose→Marble graft & imprinting",
              evidence: "Echidna rides human Maytera Mint; Rose’s organs pass to chem Marble (Caldé ch. 2); Blood dies in Caldé ch. 10; Silk rides Pig (Return ch. 18); Sinew→Jahlee→Krait (Return ch. 15).",
              distortion: "Mask: mortals worship uploaded tyrants as gods and mistake mimics for kin.",
              relatedIds: ["mainframe-hull", "ent-echidna", "ent-maytera", "ent-scylla", "ent-kypris", "inhumi-pods-hull", "ent-krait", "ent-jahlee"],
            },
          ],
        },
        {
          id: "II",
          numeral: "II",
          label: "STRONGLY IMPLIED",
          sublabel: "Consensus Subtextual Deduction",
          certainty: "implied",
          tint: "#9c6012",
          items: [
            {
              id: "claim-4", ref: 4, realm: "THE WHORL",
              title: "Patera Silk = Typhon / Pas embryo clone",
              evidence: "Male Caldé Tussah (Chenille’s father) ordered Pas’s cold-storage embryo (Exodus ch. 13); Silk shares Typhon’s stature, wins Pas’s favor & matches Auk’s vision.",
              distortion: "Subtext: presented as a humble Sun Street orphan born to a gardener’s wife.",
              relatedIds: ["ent-silk-whorl", "mainframe-hull", "pas-core"],
            },
            {
              id: "claim-5", ref: 5, realm: "URTH",
              title: "Severian’s Hidden Family (Ouen & Dorcas)",
              evidence: "Waiter Ouen resembles Severian and recognizes Dorcas; boatman’s lost “Cas” confirms Dorcas is paternal grandmother (Citadel ch. 37).",
              distortion: "Subtext: Severian unknowingly resurrects and takes his own grandmother as lover.",
              relatedIds: ["ent-dorcas", "severian-hull"],
            },
            {
              id: "claim-6", ref: 6, realm: "THE WHORL",
              title: "Hyacinth as Kypris’s earthly conduit",
              evidence: "Silk’s love for Hyacinth mirrors Kypris’s sudden favor and riding of Chenille, binding Silk to the darkening Whorl.",
              distortion: "Subtext: Book of Silk reports Lamp Street from outside, never confirming divine channeling.",
              relatedIds: ["ent-hyacinth", "ent-kypris", "mainframe-hull"],
            },
          ],
        },
        {
          id: "III",
          numeral: "III",
          label: "UNRELIABLE / CONTESTED",
          sublabel: "Disputed Readings & Narrator Blind-Spots",
          certainty: "unreliable",
          tint: "#8c2b40",
          items: [
            {
              id: "claim-7", ref: 7, realm: "WHORL · BLUE",
              title: "DISPUTED · Blue’s Mother = Fragmented Scylla?",
              evidence: "Never settled in the text: proponents link Mainframe Scylla to Blue’s sea-being via Seawrack; skeptics cite the Mother’s pelagic antiquity & Cilinia’s Urth grave (Return ch. 19).",
              distortion: "Status: DISPUTED critical inference—physical link between Mainframe and Blue’s sea is unstated.",
              relatedIds: ["ent-scylla", "mainframe-hull"],
            },
            {
              id: "claim-8", ref: 8, realm: "URTH",
              title: "First Severian, Gyoll Drowning & Unnamed Twin",
              evidence: "Prior-loop “First Severian” and eidolon mechanics contest whether Juturna saved him; Guild custom also hints at an unnamed twin (Merryn/Severa).",
              distortion: "Blind-spot: four volumes of memoir never acknowledge a sister or unbroken first loop.",
              relatedIds: ["ent-gyoll", "ent-twin", "severian-hull"],
            },
            {
              id: "claim-9", ref: 9, realm: "BLUE & GREEN",
              title: "DISPUTED · Silkhorn Fusion & Island Pit Death?",
              evidence: "Blue’s pit rescue is attested (Blue ch. 9; only Seawrack’s claim Horn died there is disputed); whether Neighbors merged Horn into Silk or grieving Silk dissociated stays open.",
              distortion: "Blind-spot: layered Blanko Scroll & Lizard Island editing leave both metaphysical seams unresolved.",
              relatedIds: ["horn-soul-core", "neighbor-membrane", "silk-body-hull"],
            },
          ],
        },
      ],
      key: {
        boundaryTitle: "BOUNDARIES",
        boundaries: [
          { style: "solid", label: "Stated / Settled", color: "#245b43" },
          { style: "dashed", label: "Implied / Permeable", color: "#9c6012" },
          { style: "dotted", label: "Unreliable / Contested", color: "#8c2b40" },
        ],
        vectorLabel: "Riding · Bridge · Astral",
        seals: [
          { kind: "person", label: "Person", color: "#1f5a7a" },
          { kind: "composite", label: "Composite", color: "#1e6357" },
          { kind: "memory", label: "Memory", color: "#9c2f24" },
          { kind: "god", label: "Mainframe God", color: "#8e5f14" },
          { kind: "persona", label: "Persona", color: "#6a3a7a" },
        ],
      },
    },
    dynamic: {
      defaultMode: "all",
      modes: [
        { id: "all", label: "All Layers" },
        { id: "narrator-mask", label: "Narrator Mask" },
        { id: "tier-1", label: "Stated (I)" },
        { id: "gaps-2-3", label: "Gaps (II–III)" },
      ],
      scrubber: {
        kind: "stage",
        label: "Epistemic Accretion",
        min: 0, max: 8, step: 1, playable: true, nullable: true,
        nullLabel: "All 9 Claims",
        stops: [
          { value: 0, id: "claim-1", label: "#1 · Severian’s Alzabo Gestalt & Coffer", detail: "Tier I · Urth · Thecla (Vodalus’s camp) & ~1,000 Autarchs; lead coffer to G. W." },
          { value: 1, id: "claim-2", label: "#2 · Silkhorn & Lizard Island Scribe Chain", detail: "Tier I · Blue & Green · Oreb’s quills; Hoof, Remora, Daisy, Hide & Vadsig bind edition" },
          { value: 2, id: "claim-3", label: "#3 · Mainframe Riding, Rose→Marble & Pig", detail: "Tier I · Whorl & Blue · Echidna/Mint, Rose→Marble, Blood dies Caldé ch. 10, Sinew→Jahlee→Krait" },
          { value: 3, id: "claim-4", label: "#4 · Patera Silk = Typhon Clone", detail: "Tier II · Whorl · Male Caldé Tussah’s cold-storage embryo lineage" },
          { value: 4, id: "claim-5", label: "#5 · Severian’s Hidden Family", detail: "Tier II · Urth · Waiter Ouen and resurrected grandmother Dorcas" },
          { value: 5, id: "claim-6", label: "#6 · Hyacinth as Kypris Conduit", detail: "Tier II · Whorl · Inferred earthly mirror of Kypris binding Silk to the Whorl" },
          { value: 6, id: "claim-7", label: "#7 · DISPUTED: Blue’s Mother = Scylla?", detail: "Tier III · Whorl & Blue · Unsettled critical hypothesis linking Mainframe Scylla to Blue’s sea" },
          { value: 7, id: "claim-8", label: "#8 · First Severian & Gyoll Seam", detail: "Tier III · Urth · Prior-loop Autarch, Gyoll drowning seam & unnamed twin sister" },
          { value: 8, id: "claim-9", label: "#9 · DISPUTED: Silkhorn & Pit Death?", detail: "Tier III · Blue & Green · Seawrack’s disputed pit-death claim & Neighbor merge vs. trauma" },
        ],
      },
      lenses: [
        { id: "z-urth", label: "I · Urth (New Sun)", group: "Solar Realms" },
        { id: "z-whorl", label: "II · The Whorl (Long Sun)", group: "Solar Realms" },
        { id: "z-bg", label: "III · Blue & Green (Short Sun)", group: "Solar Realms" },
      ],
      narratorMask: {
        concealedContainers: ["horn-soul-core", "neighbor-membrane", "inhumi-pods-hull"],
        concealedEntities: ["ent-gyoll", "ent-twin", "ent-dorcas", "ent-silk-whorl"],
        concealedTransfers: ["riding", "imprint"],
        surfaceLabel: "Severian & Silkhorn’s Surface Self-Account",
        maskNote: "Elevates Severian’s boast of eidetic recall and Silkhorn’s insistence “I am Horn” while veiling buried parentage, Gyoll seams, and Neighbor containment.",
      },
      clickAction: "isolate",
      presets: [
        {
          id: "narrator-mask-veil",
          label: "Narrator Mask (Surface Self-Account)",
          note: "Veils buried hulls and unreliable seams while promoting Severian’s and Silkhorn’s self-justifying claims above settled evidence.",
          mode: "narrator-mask",
        },
        {
          id: "tier-1-stated-canon",
          label: "Tier I · Textually Stated Canon",
          note: "Strips inferred and contested layers to expand the three stated pillars: Alzabo gestalt (Vodalus’s camp), Silkhorn & Lizard Island scribe chain, and Mainframe riding with Rose→Marble graft.",
          mode: "tier-1",
        },
        {
          id: "wolfe-open-seams",
          label: "Tiers II–III · implied & contested seams",
          note: "Exposes Wolfe’s critical puzzles: Silk as Typhon clone, Dorcas as grandmother, disputed Blue’s Mother = Scylla, First Severian & Gyoll drowning, and Silkhorn’s pit/fusion seams.",
          mode: "gaps-2-3",
        },
        {
          id: "silkhorn-nested-hull",
          label: "Claim #9 · Silkhorn Triple-Nested Hull",
          note: "Focuses Blue & Green’s concentric puzzle—Silk’s body, Neighbor dream-essence, and Horn’s voice—leaving pit death and transplant vs. trauma unresolved.",
          lens: "z-bg",
          focusId: "claim-9",
        },
        {
          id: "whorl-mainframe-pantheon",
          label: "The Whorl · Mainframe pantheon & clone",
          note: "Isolates Typhon’s digitized Pas core, Echidna/Scylla/Kypris riding vessels, and the cold-storage embryo lineage of Patera Silk.",
          lens: "z-whorl",
          focusId: "claim-4",
        },
      ],
    },
  };

  writeJSON(path.join(dir, "geography.json"), geography);

  const mapPath = path.join(dir, "map.json");
  const mapDoc = JSON.parse(fs.readFileSync(mapPath, "utf8"));
  mapDoc.title = "The Solar Cycle";
  mapDoc.name = "The Solar Cycle · Epistemic & Consciousness Map";
  mapDoc.places = {
    regions: {
      "Urth · Severian’s Alzabo Gestalt": [28, 128, 390, 412],
      "The Whorl · Typhon/Pas Mainframe Pantheon": [414, 128, 396, 412],
      "Blue & Green · Silkhorn & Inhumi Imprinting": [28, 526, 782, 352],
      "Three-Tier Wolfean Confidence Register": [814, 100, 562, 778],
    },
  };
  writeJSON(mapPath, mapDoc);
}

module.exports = { buildEpistemicBoard };
