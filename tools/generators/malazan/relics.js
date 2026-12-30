// Canonical Tier 4 standard-3 museum-print custody-chain board for malazan-relics.
// Traces all 14 canonical multi-volume weapon, tome, and relic custody chains
// strictly from sources/malazan/ via tools/kit/source.js, with four archival panels
// snapped to a unified [58..1342] grid, opaque Ink-safe cards and tracks, solid ink
// custody glyphs matching the key 1-to-1, and ten volume-scoped reading routes.
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { weigh } = require("../../kit/write");
const { sheetWords, tagSheet } = require("../../kit/source");
const B = require("../../kit/board");
const { emblemMarks } = require("../../kit/emblems");
const engineBoard = require("../../../engine/board");
const renderBoard = require("../../../atlas/render/diagram-15-board");
const {
  getGroup,
  getSheet,
  resolveSheetDir,
  buildSourceIndex,
  scopeFilter,
  outBase,
  writeJSON,
  writeCompactJSON,
  writeStage,
} = require("./common");

const SHEET_ID = "malazan-relics";
// Centered so the 362px cartouche aligns flush with x=58 (matching all lower panels and key).
const CARTOUCHE = [239, 106];

const r1 = (n) => Math.round(n * 10) / 10;

// Unified archival grid [x = 58..1342] clearing all four engraved corner ornaments.
const PANELS = [
  {
    id: "band-flint",
    captionKey: "band-flint",
    means: "relic",
    tint: "teal",
    box: [434, 26, 908, 160],
    emblemX: 454,
    cardX: 476,
    cardW: 172,
    cardH: 42,
    railX0: 694,
    railX1: 1296,
    ys: [86, 146],
    chains: [
      { id: "cust-v26-2-tools-flint-sword", emblem: "sword" },
      { id: "cust-v8-9-tools-flint-sword-2", emblem: "sword" },
    ],
  },
  {
    id: "band-elder",
    captionKey: "band-elder",
    means: "elder",
    tint: "violet",
    box: [58, 192, 1284, 218],
    emblemX: 78,
    cardX: 100,
    cardW: 196,
    cardH: 39,
    railX0: 342,
    railX1: 1298,
    ys: [242, 290, 338, 386],
    chains: [
      { id: "cust-v28-2-anomanders-sword", emblem: "swords" },
      { id: "cust-v29-1-dragnipur", emblem: "chain" },
      { id: "cust-v5-1-rhulads-sword", emblem: "flame" },
      { id: "cust-v9-1-weapon-offered-by-osserc", emblem: "sword" },
    ],
  },
  {
    id: "band-mortal",
    captionKey: "band-mortal",
    means: "mortal",
    tint: "red",
    box: [58, 416, 1284, 316],
    emblemX: 78,
    cardX: 100,
    cardW: 190,
    cardH: 38,
    railX0: 342,
    railX1: 1298,
    ys: [466, 514.5, 563, 611.5, 660, 708.5],
    chains: [
      { id: "cust-v1-4-lorns-otataral-sword", emblem: "sword" },
      { id: "cust-v2-2-tavores-otataral-sword", emblem: "sword" },
      { id: "cust-v1-3-parans-sword", emblem: "dice" },
      { id: "cust-v4-3-kalams-long-knives-2", emblem: "dagger" },
      { id: "cust-v4-2-karsas-bloodwood-sword", emblem: "sword" },
      { id: "cust-v11-1-kiskas-staff", emblem: "spear" },
    ],
  },
  {
    id: "band-relics",
    captionKey: "band-relics",
    means: "relic",
    tint: "teal",
    box: [58, 738, 1284, 132],
    emblemX: 78,
    cardX: 100,
    cardW: 194,
    cardH: 40,
    railX0: 342,
    railX1: 1298,
    ys: [788, 842],
    chains: [
      { id: "cust-v2-1-book-of-dryjhna", emblem: "book" },
      { id: "cust-v24-3-kellanveds-brown-flint-spear-point", emblem: "spear" },
    ],
  },
];

// Curated meaningful custody stops for each chain (1-indexed transition numbers from structures.json).
// Eliminates redundant consecutive same-bearer repeats (X -> X) and momentary within-scene drops
// while preserving every real handoff, seizure, multi-chapter loss, and untold recovery gap.
const CURATED_CHAIN = {
  "cust-v26-2-tools-flint-sword": {
    includeOrigin: false, // s1 begins with Tool drawing his own sword from his belt
    steps: [1, 3, 4, 5, 6, 7],
  },
  "cust-v8-9-tools-flint-sword-2": {
    includeOrigin: true,
    steps: [1, 4, 5, 6, 8],
  },
  "cust-v28-2-anomanders-sword": {
    includeOrigin: true,
    steps: [3, 4, 6, 7, 8, 9, 10],
  },
  "cust-v29-1-dragnipur": {
    includeOrigin: true,
    steps: [1, 2, 3, 4, 5, 6, 9, 10],
  },
  "cust-v5-1-rhulads-sword": {
    includeOrigin: true,
    steps: [1, 2, 4, 8, 9, 10, 11],
    endBroken: true, // Withal brings his hammer down on the sword at its original forge
  },
  "cust-v9-1-weapon-offered-by-osserc": {
    includeOrigin: true,
    steps: [1, 2, 3, 4, 6, 7, 11, 13, 14, 15, 16, 18],
  },
  "cust-v1-4-lorns-otataral-sword": {
    includeOrigin: true,
    steps: [2, 3, 5, 6, 7, 8, 10],
  },
  "cust-v2-2-tavores-otataral-sword": {
    includeOrigin: true,
    steps: [3, 4, 5, 6, 9],
  },
  "cust-v1-3-parans-sword": {
    includeOrigin: true,
    openOrigin: { nameKey: "chance-s0-name", eventKey: "chance-s0-event", noteKey: "chance-s0-note" },
    steps: [1, 4, 5, 9],
    labelOverride: { 9: "Cotillion" }, // matches card subtitle "Given to Cotillion"
  },
  "cust-v4-3-kalams-long-knives-2": {
    includeOrigin: true,
    steps: [1, 2, 3, 7, 8, 9, 10, 11, 12],
    gapBefore: { 12: true }, // explicit Minala bridge node after Deadhouse sheaths gap
    labelOverride: { 8: "Apsalar", 9: "Shadowthrone" }, // era-accurate names in Malaz City
  },
  "cust-v4-2-karsas-bloodwood-sword": {
    includeOrigin: true,
    steps: [1, 2, 3, 4, 5, 6, 7, 8],
  },
  "cust-v11-1-kiskas-staff": {
    includeOrigin: true,
    steps: [1, 6, 7, 8, 9, 11, 12, 13],
  },
  "cust-v2-1-book-of-dryjhna": {
    includeOrigin: true,
    steps: [1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
  },
  "cust-v24-3-kellanveds-brown-flint-spear-point": {
    includeOrigin: true,
    steps: [1, 3, 4, 6, 7, 8, 9, 10, 11, 13, 14, 15],
  },
};

// Volume-scoped custody reading tours for all 10 volumes in sheet.books.
// Each visit carries its own concise reading-route gloss (never duplicating the board node's note).
const VOLUME_ROUTES = {
  "gardens-of-the-moon": [
    {
      chainId: "cust-v1-3-parans-sword",
      noteKey: "route-gm-chance",
      major: true,
      stops: [
        [0, "v-gm-chance-0"],
        [1, "v-gm-chance-1"],
        [4, "v-gm-chance-4"],
        [5, "v-gm-chance-5"],
        [9, "v-gm-chance-9"],
      ],
    },
    {
      chainId: "cust-v1-4-lorns-otataral-sword",
      noteKey: "route-gm-lorn",
      stops: [
        [2, "v-gm-lorn-2"],
        [3, "v-gm-lorn-3"],
        [5, "v-gm-lorn-5"],
      ],
    },
  ],
  "memories-of-ice": [
    {
      chainId: "cust-v26-2-tools-flint-sword",
      noteKey: "route-mi-tool",
      major: true,
      stops: [
        [3, "v-mi-tool-3"],
        [4, "v-mi-tool-4"],
        [5, "v-mi-tool-5"],
        [6, "v-mi-tool-6"],
        [7, "v-mi-tool-7"],
      ],
    },
    {
      chainId: "cust-v29-1-dragnipur",
      noteKey: "route-mi-dragnipur",
      stops: [
        [1, "v-mi-drag-1"],
        [2, "v-mi-drag-2"],
      ],
    },
  ],
  "house-of-chains": [
    {
      chainId: "cust-v4-2-karsas-bloodwood-sword",
      noteKey: "route-hc-karsa",
      major: true,
      stops: [
        [1, "v-hc-karsa-1"],
        [2, "v-hc-karsa-2"],
        [3, "v-hc-karsa-3"],
        [4, "v-hc-karsa-4"],
        [5, "v-hc-karsa-5"],
        [6, "v-hc-karsa-6"],
        [7, "v-hc-karsa-7"],
        [8, "v-hc-karsa-8"],
      ],
    },
    {
      chainId: "cust-v28-2-anomanders-sword",
      noteKey: "route-hc-vengeance",
      stops: [
        [6, "v-hc-veng-6"],
        [7, "v-hc-veng-7"],
        [8, "v-hc-veng-8"],
      ],
    },
    {
      chainId: "cust-v4-3-kalams-long-knives-2",
      noteKey: "route-hc-kalam",
      stops: [
        [1, "v-hc-kal-1"],
        [2, "v-hc-kal-2"],
        [3, "v-hc-kal-3"],
      ],
    },
    {
      chainId: "cust-v2-2-tavores-otataral-sword",
      routeNameKey: "title-cust-v2-2-tavores-otataral-sword",
      noteKey: "route-hc-tavore",
      stops: [
        [3, "v-hc-tav-3"],
        [4, "v-hc-tav-4"],
      ],
    },
    {
      chainId: "cust-v2-1-book-of-dryjhna",
      noteKey: "route-hc-dryjhna",
      stops: [
        [9, "v-hc-dry-9"],
        [10, "v-hc-dry-10"],
      ],
    },
  ],
  "the-bonehunters": [
    {
      chainId: "cust-v4-3-kalams-long-knives-2",
      noteKey: "route-bh-kalam",
      major: true,
      stops: [
        [7, "v-bh-kal-7"],
        [8, "v-bh-kal-8"],
        [9, "v-bh-kal-9"],
        [10, "v-bh-kal-10"],
        [11, "v-bh-kal-11"],
      ],
    },
    {
      chainId: "cust-v1-4-lorns-otataral-sword",
      noteKey: "route-bh-lorn",
      stops: [
        [6, "v-bh-lorn-6"],
        [7, "v-bh-lorn-7"],
        [8, "v-bh-lorn-8"],
        [10, "v-bh-lorn-10"],
      ],
    },
    {
      chainId: "cust-v2-1-book-of-dryjhna",
      noteKey: "route-bh-dryjhna",
      stops: [
        [11, "v-bh-dry-11"],
        [12, "v-bh-dry-12"],
      ],
    },
    {
      chainId: "cust-v2-2-tavores-otataral-sword",
      routeNameKey: "title-cust-v2-2-tavores-otataral-sword",
      noteKey: "route-bh-tavore",
      stops: [
        [5, "v-bh-tav-5"],
        [6, "v-bh-tav-6"],
      ],
    },
  ],
  "toll-the-hounds": [
    {
      chainId: "cust-v29-1-dragnipur",
      noteKey: "route-th-dragnipur",
      major: true,
      stops: [
        [3, "v-th-drag-3"],
        [4, "v-th-drag-4"],
        [5, "v-th-drag-5"],
        [6, "v-th-drag-6"],
        [9, "v-th-drag-9"],
        [10, "v-th-drag-10"],
      ],
    },
    {
      chainId: "cust-v28-2-anomanders-sword",
      noteKey: "route-th-vengeance",
      stops: [
        [9, "v-th-veng-9"],
        [10, "v-th-veng-10"],
      ],
    },
  ],
  "stonewielder": [
    {
      chainId: "cust-v9-1-weapon-offered-by-osserc",
      noteKey: "route-sw-osserc",
      major: true,
      stops: [
        [1, "v-sw-oss-1"],
        [2, "v-sw-oss-2"],
        [3, "v-sw-oss-3"],
        [4, "v-sw-oss-4"],
        [6, "v-sw-oss-6"],
        [7, "v-sw-oss-7"],
      ],
    },
    {
      chainId: "cust-v11-1-kiskas-staff",
      noteKey: "route-sw-kiska",
      stops: [
        [1, "v-sw-kis-1"],
        [6, "v-sw-kis-6"],
        [7, "v-sw-kis-7"],
        [8, "v-sw-kis-8"],
        [9, "v-sw-kis-9"],
        [11, "v-sw-kis-11"],
      ],
    },
  ],
  "dust-of-dreams": [
    {
      chainId: "cust-v8-9-tools-flint-sword-2",
      noteKey: "route-dd-tool",
      major: true,
      stops: [
        [1, "v-dd-tool-1"],
        [4, "v-dd-tool-4"],
        [5, "v-dd-tool-5"],
        [6, "v-dd-tool-6"],
      ],
    },
  ],
  "the-crippled-god": [
    {
      chainId: "cust-v2-2-tavores-otataral-sword",
      routeNameKey: "title-cust-v2-2-tavores-otataral-sword",
      noteKey: "route-cg-tavore",
      major: true,
      stops: [
        [9, "v-cg-tav-9"],
        ["card", "v-cg-tav-card"],
      ],
    },
    {
      chainId: "cust-v4-3-kalams-long-knives-2",
      noteKey: "route-cg-kalam",
      stops: [
        [12, "v-cg-kal-12"],
        ["card", "v-cg-kal-card"],
      ],
    },
  ],
  "orb-sceptre-throne": [
    {
      chainId: "cust-v11-1-kiskas-staff",
      noteKey: "route-ost-kiska",
      major: true,
      stops: [
        [12, "v-ost-kis-12"],
        [13, "v-ost-kis-13"],
        ["card", "v-ost-kis-card"],
      ],
    },
  ],
  "kellanveds-reach": [
    {
      chainId: "cust-v24-3-kellanveds-brown-flint-spear-point",
      noteKey: "route-kr-flint",
      major: true,
      stops: [
        [13, "v-kr-flint-13"],
        [14, "v-kr-flint-14"],
        [15, "v-kr-flint-15"],
      ],
    },
  ],
};

const ROUTE_TINTS = ["#623878", "#9a2d22", "#1b5f5c", "#6a4e08", "#235480"];

// Collective groups, unnamed agents, or non-individual holders -> solid diamond glyph (◆).
// Every other entity with an entity id is a named individual -> solid circle glyph (●).
const GROUP_OR_UNNAMED = new Set([
  "Unnamed seller",
  "The hawker in G’danisban",
  "Pardu shareholder",
  "Wickan guards carrying Tavore’s sword",
  "Shadowthrone’s three wraiths",
  "Barahn war party",
  "Moranth",
  "The mage’s nacht",
]);

// Exact verbatim substrings of verbose custodian/location labels for crisp 11u stop typography.
const SHORT_WHO = new Map([
  ["Cave beneath the terondai in Black Coral", "Black Coral"],
  ["Wickan guards carrying Tavore’s sword", "Wickan guards"],
  ["Summit clearing between the boulders", "Summit clearing"],
  ["Beside the back wall of Coll’s estate", "Coll’s estate"],
  ["The forging begun in All Darkness", "All Darkness"],
  ["Book broken and pages scattered", "Pages scattered"],
  ["Ritual chamber at Baruk’s estate", "Baruk’s estate"],
  ["Grassy verge on Withal’s island", "Withal’s island"],
  ["Shadowthrone’s three wraiths", "Three wraiths"],
  ["The sheaths at the Deadhouse", "Deadhouse"],
  ["The headland beyond the city", "The headland"],
  ["Ground beneath the enkar’al", "Enkar’al"],
  ["Domed chamber in the keep", "In the keep"],
  ["Wedged between the planks", "The planks"],
  ["The hawker in G’danisban", "The hawker"],
  ["Tower approach at Morn", "At Morn"],
  ["Ground before the escort", "The escort"],
  ["Shattered into fragments", "Shattered"],
  ["Abyss beyond the path", "Abyss"],
  ["Lodged in Rake’s skull", "Rake’s skull"],
  ["Rocks above the shore", "The shore"],
  ["Cracked and replaced", "Cracked"],
  ["Out of Tavore’s sight", "Missing"],
  ["Missing after the fall", "Missing"],
  ["Rubbish in an alley", "Alley"],
  ["Missing at Smiley’s", "Smiley’s"],
  ["Ridgepole at home", "Ridgepole"],
  ["Pardu shareholder", "Shareholder"],
  ["The dream tundra", "Dream tundra"],
  ["The Barghast pyre", "Barghast pyre"],
  ["Altar in the grove", "Altar"],
  ["Barahn war party", "Barahn"],
  ["The mage’s nacht", "Nacht"],
  ["Toc the Younger", "Toc"],
  ["Anomander Rake", "Rake"],
  ["Ganoes Paran", "Paran"],
  ["Dassem Ultor", "Dassem"],
  ["Karsa Orlong", "Karsa"],
  ["Onos T’oolan", "Tool"],
  ["Felisin Paran", "Felisin"],
  ["Caladan Brood", "Brood"],
  ["Hust Henarald", "Henarald"],
  ["Torvald Nom", "Torvald"],
  ["Galar Baras", "Galar"],
  ["At Jadeen’s feet", "Jadeen’s feet"],
  ["Unnamed seller", "Seller"],
  ["High Fist’s vaults", "Vaults"],
]);

function shortWhoLabel(label) {
  return SHORT_WHO.get(label) || label;
}

function isUntoldNote(note) {
  return /\b(?:untold|unseen|unknown|unclear|unrecorded|out of sight|without explaining)\b/i.test(note || "");
}

function dotShapeFor(who, forceBroken = false) {
  if (forceBroken || who.kind === "lost") return "cross";
  if (GROUP_OR_UNNAMED.has(who.label)) return "diamond";
  if (!who.id) return "ring";
  return "circle";
}

// Build curated stop descriptors for one custody chain without self-transfer repeats.
function buildChainStops(chain, prefix, cfg, geoSrc, say) {
  const stops = [];

  if (cfg.includeOrigin) {
    const firstFrom = chain.transitions[0].from;
    const origin = {
      id: `${chain.id}-s0`,
      stepNum: 0,
      who: firstFrom,
      label: shortWhoLabel(firstFrom.label),
      openable: false,
      incomingLine: null,
    };
    if (cfg.openOrigin) {
      const firstRefs = chain.transitions[0].refs || [];
      origin.openable = true;
      origin.name = say(cfg.openOrigin.nameKey);
      origin.event = say(cfg.openOrigin.eventKey);
      origin.note = say(cfg.openOrigin.noteKey);
      origin.locator = chain.origin_locator;
      origin.rawRefs = firstRefs;
      origin.refs = geoSrc.refs(firstRefs);
    }
    stops.push(origin);
  }

  cfg.steps.forEach((stepNum, idx) => {
    const tr = chain.transitions[stepNum - 1];
    if (!tr) throw new Error(`${SHEET_ID}: ${chain.id} has no transition ${stepNum}`);

    if (cfg.gapBefore?.[stepNum]) {
      stops.push({
        id: `${chain.id}-g${stepNum}`,
        who: tr.from,
        label: shortWhoLabel(tr.from.label),
        openable: false,
        incomingLine: "dashed",
      });
    }

    const isLast = idx === cfg.steps.length - 1;
    const label = cfg.labelOverride?.[stepNum] || shortWhoLabel(tr.to.label);

    stops.push({
      id: `${chain.id}-s${stepNum}`,
      stepNum,
      who: tr.to,
      label,
      forceBroken: Boolean(isLast && cfg.endBroken),
      openable: true,
      name: `${prefix} · ${tr.event}`,
      event: tr.event,
      note: tr.note,
      locator: tr.locator,
      rawRefs: tr.refs || [],
      refs: geoSrc.refs(tr.refs || []),
      incomingLine: stops.length === 0 ? null : (isUntoldNote(tr.note) ? "dashed" : "solid"),
    });
  });

  // Guard: refuse any consecutive identical labels (X -> X) on the resting plate.
  for (let i = 1; i < stops.length; i++) {
    if (stops[i].label === stops[i - 1].label) {
      throw new Error(`${SHEET_ID}: consecutive identical stop "${stops[i].label}" on ${chain.id}`);
    }
  }

  return stops;
}

// Relax horizontal stop coordinates along [x0, x1] so no same-side labels collide and
// no label overhangs the artifact card on the left or panel edge on the right.
function solveStopXs(stops, x0, x1, minLeft, maxRight, fontSize = 11) {
  const n = stops.length;
  const widths = stops.map((s) => renderBoard.measure(s.label, fontSize));
  const xs = stops.map((_, i) => x0 + (n > 1 ? (i / (n - 1)) * (x1 - x0) : 0));
  const minXs = widths.map((w) => Math.max(x0 - 14, minLeft + w / 2));
  const maxXs = widths.map((w) => Math.min(x1 + 14, maxRight - w / 2));
  const minStep = 28;
  const minSameSideGap = 10;

  for (let iter = 0; iter < 60; iter++) {
    for (let i = 0; i < n; i++) {
      if (xs[i] < minXs[i]) xs[i] = minXs[i];
      if (xs[i] > maxXs[i]) xs[i] = maxXs[i];
    }
    for (let i = 0; i < n - 1; i++) {
      const gap = xs[i + 1] - xs[i];
      if (gap < minStep) {
        const push = (minStep - gap) / 2;
        xs[i] -= push;
        xs[i + 1] += push;
      }
    }
    for (let i = 0; i < n - 2; i++) {
      const need = (widths[i] + widths[i + 2]) / 2 + minSameSideGap;
      const gap = xs[i + 2] - xs[i];
      if (gap < need) {
        const push = (need - gap) / 2;
        xs[i] -= push;
        xs[i + 2] += push;
      }
    }
    for (let i = 0; i < n; i++) {
      if (xs[i] < minXs[i]) xs[i] = minXs[i];
      if (xs[i] > maxXs[i]) xs[i] = maxXs[i];
    }
  }
  return xs.map(r1);
}

// Build a volume-specific citation locator from the transition's refs belonging to workId.
function volumeLocator(group, workId, refIds, fallbackLocator) {
  const vol = group.byId.volumes.get(workId);
  const labels = [];
  for (const r of refIds) {
    const u = group.unitOf.get(r);
    if (u && u.work_id === workId) {
      const unitObj = (vol.units || []).find((x) => x.cite_id === r);
      const lbl = unitObj?.label || u.unit;
      const full = `${vol.title}, ${lbl}`;
      if (!labels.includes(full)) labels.push(full);
    }
  }
  return labels.length ? labels.join("; ") : fallbackLocator;
}

function slugPart(s) {
  return String(s || "")
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 44);
}

function generate(outDirArg) {
  const group = getGroup();
  const { sheet } = getSheet(SHEET_ID);
  const { say } = sheetWords(group, SHEET_ID);
  const outDir = resolveSheetDir(SHEET_ID, outDirArg);

  const scopedChains = scopeFilter(group.structures.custody_chains, sheet.scope.custody_chain_ids || []);
  const chainById = new Map(scopedChains.map((c) => [c.id, c]));
  const placedChainIds = new Set();

  const geoSrc = buildSourceIndex(group);

  const bandMarks = [];
  const accentShapes = [];
  const emblemList = [];
  const ruleMarks = [];
  const cardMarks = [];
  const dotMarks = [];
  const linkMarks = [];

  const chainIndex = new Map();

  for (const panel of PANELS) {
    const [bx, by, bw, bh] = panel.box;
    // Outer archival panel frame: untinted opaque paper fill so monochrome Ink stays 100% clean behind labels and cards.
    bandMarks.push({
      mark: "band",
      box: panel.box,
      line: "double",
      weight: 1.1,
    });
    // Tinted category header strip strictly along the top 22px of the panel (zero hatching over cards or ribbons).
    bandMarks.push({
      mark: "band",
      box: [bx + 5, by + 5, bw - 10, 22],
      label: say(panel.captionKey),
      side: "top",
      anchor: "start",
      size: 11.5,
      means: panel.means,
      tint: panel.tint,
      line: "solid",
      weight: 0.7,
    });

    const cardRight = panel.cardX + panel.cardW;
    const bandRight = bx + bw;

    panel.chains.forEach((spec, idx) => {
      const chain = chainById.get(spec.id);
      if (!chain) throw new Error(`${SHEET_ID}: missing scoped custody chain ${spec.id}`);
      const cfg = CURATED_CHAIN[chain.id];
      if (!cfg) throw new Error(`${SHEET_ID}: missing curated stop config for ${chain.id}`);
      placedChainIds.add(chain.id);

      const cy = panel.ys[idx];
      const cardY = r1(cy - panel.cardH / 2);
      const prefix = say(`prefix-${chain.id}`);
      const cardTitle = say(`title-${chain.id}`);
      const cardFate = say(`fate-${chain.id}`);

      // Engraved woodcut emblem on clean paper left of the card.
      const emb = B.meant(
        emblemMarks(spec.emblem, { at: [panel.emblemX, cy], size: 24, tint: panel.tint }),
        panel.means,
      );
      emblemList.push(...emb);

      // Sleek 3.5px mineral category colour bar beside each opaque artifact card.
      const ax0 = r1(panel.cardX - 6);
      const ax1 = r1(panel.cardX - 2.5);
      const ay0 = r1(cardY + 2);
      const ay1 = r1(cardY + panel.cardH - 2);
      accentShapes.push({
        mark: "shape",
        path: `M${ax0} ${ay0}L${ax1} ${ay0}L${ax1} ${ay1}L${ax0} ${ay1}Z`,
        fill: panel.tint,
        tint: panel.tint,
        line: "none",
        weight: 1,
        means: panel.means,
      });

      const allChainRefs = [...new Set([...(chain.refs || []), ...chain.transitions.flatMap((t) => t.refs || [])])];

      // Opaque paper-backed artifact card (untinted so Ink prints pure white #ffffff behind text).
      cardMarks.push({
        mark: "card",
        id: chain.id,
        box: [panel.cardX, cardY, panel.cardW, panel.cardH],
        title: cardTitle,
        text: cardFate,
        shape: "box",
        align: "left",
        size: 12.5,
        weight: 1.0,
        name: chain.item_name,
        note: chain.final_state,
        locator: chain.origin_locator,
        refs: geoSrc.refs(allChainRefs),
      });

      const stops = buildChainStops(chain, prefix, cfg, geoSrc, say);
      const xs = solveStopXs(stops, panel.railX0, panel.railX1, cardRight + 10, bandRight - 10, 11);

      // Subtle guide stem from artifact card to the first stop.
      ruleMarks.push({
        mark: "rule",
        points: [[r1(cardRight + 2), cy], [r1(xs[0] - 8), cy]],
        tint: "ink",
        line: "dotted",
        weight: 1.0,
      });

      const byStep = new Map();
      stops.forEach((st, sIdx) => {
        const x = xs[sIdx];
        // Uniform label phase across all 14 rows: stop #1 always sits ABOVE the rail.
        const side = sIdx % 2 === 0 ? "above" : "below";
        const shape = dotShapeFor(st.who, st.forceBroken);
        const isLast = sIdx === stops.length - 1;
        const r = shape === "cross" ? 5.0 : shape === "diamond" ? 4.8 : isLast && shape === "circle" ? 5.6 : 4.7;

        // Neutral ink tint guarantees solid opaque black dots/diamonds, pure white rings,
        // and bold crosses in monochrome Ink, matching the legend 1-to-1 in every style.
        const dot = {
          mark: "dot",
          id: st.id,
          at: [x, cy],
          r,
          shape,
          tint: "ink",
          label: st.label,
          side,
          size: 11,
        };
        if (st.openable) {
          dot.name = st.name;
          dot.note = st.note;
          dot.locator = st.locator;
          dot.refs = st.refs;
          byStep.set(st.stepNum, st);
        }
        dotMarks.push(dot);

        if (sIdx > 0) {
          linkMarks.push({
            mark: "link",
            from: stops[sIdx - 1].id,
            to: st.id,
            bend: "straight",
            arrow: "end",
            tint: "ink",
            line: st.incomingLine || "solid",
            weight: st.incomingLine === "dashed" ? 1.3 : 1.5,
          });
        }
      });

      chainIndex.set(chain.id, {
        chain,
        cardName: chain.item_name,
        cardNote: chain.final_state,
        cardLocator: chain.origin_locator,
        allChainRefs,
        byStep,
      });
    });
  }

  const missed = scopedChains.filter((c) => !placedChainIds.has(c.id));
  if (missed.length) {
    throw new Error(`${SHEET_ID}: unplaced custody chains: ${missed.map((c) => c.id).join(", ")}`);
  }

  // Footer legend band flush with [58..1342], untinted opaque paper, holding a 5x2 key (9 items).
  bandMarks.push({
    mark: "band",
    box: [58, 876, 1284, 58],
    line: "solid",
    weight: 0.9,
  });

  const keyMark = {
    mark: "key",
    at: [74, 884],
    columns: 5,
    width: 252,
    size: 12,
    items: [
      { text: say("key-elder"), means: "elder", tint: "violet" },
      { text: say("key-mortal"), means: "mortal", tint: "red" },
      { text: say("key-relic"), means: "relic", tint: "teal" },
      { text: say("key-direct"), line: "solid", tint: "ink", arrow: true },
      { text: say("key-untold"), line: "dashed", tint: "ink", arrow: true },
      { text: say("key-bearer"), shape: "circle", tint: "ink" },
      { text: say("key-group"), shape: "diamond", tint: "ink" },
      { text: say("key-rest"), shape: "ring", tint: "ink" },
      { text: say("key-broken"), shape: "cross", tint: "ink" },
    ],
  };

  // Ordered mark stack: bands -> accents -> emblems -> rules -> cards -> dots -> links -> key.
  const rawSpec = [
    ...bandMarks,
    ...accentShapes,
    ...emblemList,
    ...ruleMarks,
    ...cardMarks,
    ...dotMarks,
    ...linkMarks,
    keyMark,
  ];

  // Validate colour key semantics and keep `means` on claimed marks (strict standard-3 contract).
  const checkedSpec = B.meaning(rawSpec);
  const CLAIMS = new Set(["band", "card", "dot", "link", "shape"]);
  const held = new Set(
    rawSpec.flatMap((m) => (m.mark === "key" ? m.items.filter((it) => (it.tint || "ink") !== "ink" && it.means).map((it) => it.means) : [])),
  );
  const keepMeans = (m, orig) => (held.has(orig.means) ? { ...m, means: orig.means } : m);
  const spec = checkedSpec.map((m, i) =>
    m.mark === "key"
      ? { ...m, items: m.items.map((it, k) => keepMeans(it, rawSpec[i].items[k])) }
      : CLAIMS.has(m.mark)
        ? keepMeans(m, rawSpec[i])
        : m,
  );

  // Run engine geometry and misprint verification before writing.
  const subtitle = say("subtitle");
  const about = { at: CARTOUCHE, name: sheet.name, title: sheet.title, author: sheet.author, line: subtitle };
  const { marks: parsedMarks } = engineBoard.board(spec, SHEET_ID, geoSrc.list.length, about);
  const laid = renderBoard.layout(parsedMarks, about);
  const misprintCheck = B.misprints(checkedSpec, { title: laid.title?.box });
  if (misprintCheck.faults.length) {
    throw new Error(`${SHEET_ID}: board misprints:\n  ${misprintCheck.faults.join("\n  ")}`);
  }

  // Build 10 volume-scoped custody reading books matching sheet.books.
  const bookFiles = [];
  const usedVisitIds = new Set();

  (sheet.books || []).forEach((bookMeta, bIdx) => {
    const vol = group.byId.volumes.get(bookMeta.work_id);
    if (!vol) throw new Error(`${SHEET_ID}: unknown book work_id ${bookMeta.work_id}`);
    const routeSpecs = VOLUME_ROUTES[bookMeta.work_id] || [];
    if (!routeSpecs.length) throw new Error(`${SHEET_ID}: no routes configured for ${bookMeta.work_id}`);

    const bookSrc = buildSourceIndex(group);
    const routes = routeSpecs.map((rSpec, rIdx) => {
      const info = chainIndex.get(rSpec.chainId);
      if (!info) throw new Error(`${SHEET_ID}: unknown route chainId ${rSpec.chainId}`);
      const routeSlug = `${slugPart(bookMeta.work_id)}-${slugPart(rSpec.chainId).slice(0, 18)}`;

      const visits = [];
      const routeRefIds = new Set();

      for (const [step, visitNoteKey] of rSpec.stops) {
        const visitNote = say(visitNoteKey);
        if (step === "card") {
          const volRefs = info.allChainRefs.filter((r) => group.unitOf.get(r)?.work_id === bookMeta.work_id);
          const pickRefs = volRefs.length ? volRefs : info.allChainRefs;
          pickRefs.forEach((r) => routeRefIds.add(r));
          let vid = `${routeSlug}/final-state`;
          if (usedVisitIds.has(vid)) vid = `${routeSlug}/final-${bIdx + 1}`;
          usedVisitIds.add(vid);
          visits.push({
            id: vid,
            place: info.cardName,
            label: say(`fate-${rSpec.chainId}`),
            locator: volumeLocator(group, bookMeta.work_id, pickRefs, info.cardLocator),
            note: visitNote,
            refs: bookSrc.refs(pickRefs),
          });
          continue;
        }
        const st = info.byStep.get(step);
        if (!st) throw new Error(`${SHEET_ID}: ${rSpec.chainId} has no curated step ${step}`);
        const volRefs = st.rawRefs.filter((r) => group.unitOf.get(r)?.work_id === bookMeta.work_id);
        const pickRefs = volRefs.length ? volRefs : st.rawRefs;
        pickRefs.forEach((r) => routeRefIds.add(r));

        let vid = `${routeSlug}/s${step}-${slugPart(st.event).slice(0, 20)}`;
        if (usedVisitIds.has(vid)) vid = `${routeSlug}/s${step}-b${bIdx + 1}`;
        usedVisitIds.add(vid);

        visits.push({
          id: vid,
          place: st.name,
          label: st.event,
          locator: volumeLocator(group, bookMeta.work_id, pickRefs, st.locator),
          note: visitNote,
          refs: bookSrc.refs(pickRefs),
        });
      }

      const routeRefs = bookSrc.refs([...routeRefIds]);
      return {
        name: rSpec.routeNameKey ? say(rSpec.routeNameKey) : info.cardName,
        ...(rSpec.major ? { major: true } : {}),
        tint: ROUTE_TINTS[(bIdx + rIdx) % ROUTE_TINTS.length],
        note: say(rSpec.noteKey),
        refs: routeRefs,
        stops: visits.map((v) => v.place),
        visits,
      };
    });

    const fileName = `book-${String(bIdx + 1).padStart(2, "0")}-${bookMeta.work_id}.json`;
    bookFiles.push([
      fileName,
      {
        title: vol.title,
        unit: "book",
        limits: say(`limits-${bookMeta.work_id}`),
        sources: bookSrc.list,
        routes,
      },
    ]);
  });

  const geography = {
    chart: "diagram",
    archetype: "board",
    subtitle,
    cartouche: CARTOUCHE,
    note: say("sheet-note"),
    sources: geoSrc.list,
    spec,
  };

  const places = {
    regions: {
      [say("region-all")]: [24, 24, 1352, 912],
      [say("band-flint")]: [430, 24, 916, 166],
      [say("band-elder")]: [54, 190, 1292, 224],
      [say("band-mortal")]: [54, 414, 1292, 322],
      [say("band-relics")]: [54, 736, 1292, 138],
    },
  };

  const mapDoc = {
    version: 1,
    standard: 3,
    id: SHEET_ID,
    tier: "structure",
    name: sheet.name,
    title: sheet.title,
    author: sheet.author,
    category: sheet.category,
    layout: "dense",
    preview: [14, 14, 1372, 932],
    geography: "geography.json",
    places: "places.json",
    books: bookFiles.map(([f]) => f),
  };

  tagSheet(group, SHEET_ID, { geography, places, books: bookFiles.map(([, doc]) => doc) });

  fs.mkdirSync(outDir, { recursive: true });
  const keepFiles = new Set(["map.json", "geography.json", "places.json", ...bookFiles.map(([f]) => f)]);
  for (const f of fs.readdirSync(outDir)) {
    if (/\.json$/.test(f) && !keepFiles.has(f)) fs.rmSync(path.join(outDir, f));
  }
  writeJSON(path.join(outDir, "map.json"), mapDoc);
  writeCompactJSON(path.join(outDir, "geography.json"), geography);
  writeJSON(path.join(outDir, "places.json"), places);
  for (const [file, doc] of bookFiles) {
    writeJSON(path.join(outDir, file), doc);
  }
  writeStage(outDir, "live");

  const totalRoutes = bookFiles.reduce((n, [, b]) => n + b.routes.length, 0);
  const totalStops = bookFiles.reduce((n, [, b]) => n + b.routes.reduce((m, r) => m + r.stops.length, 0), 0);

  return {
    ...weigh(path.join(outDir, "map.json")),
    outDir,
    chains: scopedChains.length,
    marks: spec.length,
    dots: dotMarks.length,
    links: linkMarks.length,
    openable: spec.filter((m) => m.note).length,
    books: bookFiles.length,
    routes: totalRoutes,
    stops: totalStops,
    sources: geoSrc.list.length,
  };
}

if (require.main === module) {
  const stats = generate(outBase());
  console.log(
    `[${SHEET_ID}] wrote ${stats.outDir} (${stats.chains} chains, ${stats.dots} stops, ${stats.links} arrows, ${stats.openable} clickable, ${stats.marks} marks; ${stats.books} books, ${stats.routes} routes, ${stats.stops} route stops; ${stats.sources} geo sources; ${(stats.bytes / 1024).toFixed(1)}/${Math.round(stats.limit / 1024)} KiB)`,
  );
}

module.exports = { generate };
