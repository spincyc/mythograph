#!/usr/bin/env node
// Canonical Tier 4 standard-3 museum-print structural ledger for eighty-days-itinerary
// ("Timetable, Solar Gain, Ledger & Warrant", chart: "diagram", archetype: "board", canon_only: true).
// Reads 100% of literary facts from sources/eighty-days/ via tools/kit/source.js across four
// border-ruled museum panels on the 1400 x 960 archival grid:
//   I.   Daily Telegraph 80-day timetable vs. actual leg durations & running variance
//   II.  Eastward 360-degree solar gain (+4 min/deg = +24 h) & Passepartout's London watch
//   III. £20,000 carpet-bag & Barings wager-cheque custody ribbons & proportional outlay ledger
//   IV.  Detective Fix's arrest-warrant mail chase & British vs. foreign jurisdiction chain
// Deterministic output: running twice yields byte-identical JSON files.
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const B = require("../../kit/board");
const { emblemMarks } = require("../../kit/emblems");
const { weigh, writeJSON } = require("../../kit/write");
const {
  loadSourceGroup,
  loadSheetSource,
  buildSourceIndex,
  sheetWords,
  tagSheet,
  outBase,
} = require("../../kit/source");
const engineBoard = require("../../../engine/board");
const renderBoard = require("../../../atlas/render/diagram-15-board");

const ROOT = path.resolve(__dirname, "../../..");
const DATA = path.join(ROOT, "data");
const GROUP = "eighty-days";
const SHEET_ID = "eighty-days-itinerary";

const CARTOUCHE = [700, 102];
const ROUTE_TINTS = ["#235480", "#1b5f5c", "#6a4e08", "#36602f"];

const r1 = (n) => Math.round(n * 10) / 10;

// Convert straight ASCII quotes/apostrophes into typographic curly quotes cleanly.
function curly(text) {
  if (typeof text !== "string") return text;
  return text
    .replace(/(^|[\s(\[—–-])"/g, "$1“")
    .replace(/"/g, "”")
    .replace(/(^|[\s(\[—–-])'/g, "$1‘")
    .replace(/'/g, "’");
}

function splitSentences(text) {
  return String(text || "").trim().split(/(?<=[.!?])\s+/).filter(Boolean);
}

function wordCount(text) {
  return String(text || "").trim().split(/\s+/).filter(Boolean).length;
}

// Merge one or two verbatim source notes using complete sentences while keeping <= maxWords.
function mergeNotes(texts, maxWords = 44) {
  const seen = new Set();
  const norm = (s) => s.toLowerCase().replace(/[^\p{L}\d]+/gu, " ").trim();
  const out = [];
  let words = 0;
  for (const src of texts) {
    for (const sent of splitSentences(src)) {
      const cleanSent = curly(sent);
      const k = norm(cleanSent);
      if (!k || seen.has(k)) continue;
      const w = wordCount(cleanSent);
      if (out.length && words + w > maxWords) continue;
      if (!out.length && w > maxWords) {
        // Trim cleanly at a semicolon or clause boundary when a single source sentence exceeds maxWords.
        const clauses = cleanSent.split(/;\s+/);
        let acc = clauses[0];
        if (!/[.!?]$/.test(acc)) acc += ".";
        if (wordCount(acc) <= maxWords) {
          seen.add(k);
          out.push(acc);
          words += wordCount(acc);
        } else {
          const short = cleanSent.split(/\s+/).slice(0, maxWords - 1).join(" ").replace(/[,;—–-]+$/, "") + ".";
          seen.add(k);
          out.push(short);
          words += wordCount(short);
        }
        continue;
      }
      seen.add(k);
      out.push(cleanSent);
      words += w;
    }
  }
  return out.join(" ");
}

function mergeLocators(...locs) {
  const parts = [];
  const seen = new Set();
  for (const loc of locs) {
    for (const seg of String(loc || "").split(/\s*;\s*/).filter(Boolean)) {
      if (!seen.has(seg)) {
        seen.add(seg);
        parts.push(seg);
      }
    }
  }
  return parts.join("; ");
}

function rectPath(x, y, w, h) {
  const x0 = r1(x), y0 = r1(y), x1 = r1(x + w), y1 = r1(y + h);
  return `M${x0} ${y0}L${x1} ${y0}L${x1} ${y1}L${x0} ${y1}Z`;
}

function withLens(marks, lensId) {
  return marks.map((m) => (m.lens ? m : { ...m, lens: lensId }));
}

// Fetch a source record by ID across items, systems, custody chains, events, or calendar seams.
function findRecord(group, id) {
  return (
    group.byId.items.get(id) ||
    group.byId.systems_and_motifs.get(id) ||
    group.byId.custody_chains.get(id) ||
    group.byId.events.get(id) ||
    group.byId.calendar_seams.get(id) ||
    null
  );
}

function recordMeta(group, src, ids, nameText, opts = {}) {
  const recs = ids.map((id) => {
    const r = findRecord(group, id);
    if (!r) throw new Error(`${SHEET_ID}: unknown source record "${id}"`);
    return r;
  });
  const noteTexts = recs.map((r) => r.note || r.textual_mechanics || r.final_state || r.description || "");
  const locators = recs.map((r) => r.locator || r.origin_locator || "");
  const refIds = [
    ...new Set([
      ...recs.flatMap((r) => [
        ...(r.refs || []),
        ...((r.transitions || []).flatMap((t) => t.refs || [])),
      ]),
      ...(opts.extraRefs || []),
    ]),
  ];
  return {
    name: curly(nameText),
    note: opts.note ? curly(opts.note) : mergeNotes(noteTexts, 43),
    locator: opts.locator ? opts.locator : mergeLocators(...locators),
    refs: src.refs(refIds),
  };
}

// ── Panel geometry on the 1400 x 960 archival grid ──
// Header row [y=26..178] inset [x=62..1338] clears top corner filigree.
// Four symmetric quadrants [x=28..1372, y=192..900] clear all four corner ornaments.
const HEADER_KEY_BOX = [62, 26, 438, 152];
const HEADER_WAGER_BOX = [900, 26, 438, 152];

const PANELS = {
  timetable: { id: "panel-timetable", box: [28, 192, 664, 348], tint: "blue", means: "planned" },
  solar:     { id: "panel-solar-gain", box: [708, 192, 664, 348], tint: "teal", means: "solar" },
  ledger:    { id: "panel-ledger", box: [28, 554, 664, 346], tint: "gold", means: "funds" },
  warrant:   { id: "panel-warrant", box: [708, 554, 664, 346], tint: "green", means: "british" },
};

// Eight published Daily Telegraph legs (Ch. III) paired with actual durations & exact variance in days.
const TIMETABLE_LEGS = [
  {
    idx: 1, planned: 7, actual: 6.6, varX: 0, actualTint: "teal", actualMeans: "solar",
    dotId: "phileas-foggs-travel-journal", dotRecs: ["phileas-foggs-travel-journal"],
    nameKey: "leg-1-name", daysKey: "leg-1-days", varKey: "leg-1-var", titleKey: "leg-1-title",
  },
  {
    idx: 2, planned: 13, actual: 11, varX: 2.0, actualTint: "teal", actualMeans: "solar",
    dotId: "peninsular-and-oriental-company-steamer-incentives", dotRecs: ["peninsular-and-oriental-company-steamer-incentives"],
    barId: "peninsular-company-voyage-allowances", barTitleKey: "leg-2-bar",
    nameKey: "leg-2-name", daysKey: "leg-2-days", varKey: "leg-2-var", titleKey: "leg-2-title",
  },
  {
    idx: 3, planned: 3, actual: 5, varX: 0, actualTint: "red", actualMeans: "shock",
    dotId: "ev-awed-the-train-halts-at-kholby", dotRecs: ["ev-awed-the-train-halts-at-kholby"],
    barId: "indian-railway-ticket-policy-at-kholby", barTitleKey: "leg-3-bar",
    nameKey: "leg-3-name", daysKey: "leg-3-days", varKey: "leg-3-var", titleKey: "leg-3-title",
  },
  {
    idx: 4, planned: 13, actual: 12, varX: -1.0, actualTint: "red", actualMeans: "shock",
    dotId: "steam-and-rail-connection-chain", dotRecs: ["steam-and-rail-connection-chain"],
    noteKey: "leg-4-note", extraRefs: ["awed-u0018"], locator: "CHAPTER V.; CHAPTER XVIII.",
    nameKey: "leg-4-name", daysKey: "leg-4-days", varKey: "leg-4-var", titleKey: "leg-4-title",
  },
  {
    idx: 5, planned: 6, actual: 7, varX: 0, actualTint: "teal", actualMeans: "solar",
    dotId: "ev-awed-chartering-john-bunsbys-tankadere-to", dotRecs: ["ev-awed-chartering-john-bunsbys-tankadere-to"],
    noteKey: "leg-5-note", extraRefs: ["awed-u0021", "awed-u0024"], locator: "CHAPTER XX.; CHAPTER XXI.; CHAPTER XXIV.",
    nameKey: "leg-5-name", daysKey: "leg-5-days", varKey: "leg-5-var", titleKey: "leg-5-title",
  },
  {
    idx: 6, planned: 22, actual: 21, varX: 0, actualTint: "teal", actualMeans: "solar",
    dotId: "phileas-foggs-bradshaw", dotRecs: ["phileas-foggs-bradshaw"],
    nameKey: "leg-6-name", daysKey: "leg-6-days", varKey: "leg-6-var", titleKey: "leg-6-title",
  },
  {
    idx: 7, planned: 7, actual: 8.2, varX: -0.031, actualTint: "red", actualMeans: "shock",
    dotId: "winter-prairie-sailing-sledges", dotRecs: ["winter-prairie-sailing-sledges"],
    noteKey: "leg-7-note", locator: "CHAPTER XXXI.",
    nameKey: "leg-7-name", daysKey: "leg-7-days", varKey: "leg-7-var", titleKey: "leg-7-title",
  },
  {
    idx: 8, planned: 9, actual: 8.5, varX: 0.997, actualTint: "teal", actualMeans: "solar",
    dotId: "ev-awed-cab-dash-to-reform-club", dotRecs: ["ev-awed-cab-dash-to-reform-club"],
    noteKey: "leg-8-note", extraRefs: ["awed-u0033", "awed-u0034", "awed-u0036"], locator: "CHAPTER XXXIII.; CHAPTER XXXIV.; CHAPTER XXXVI.; CHAPTER XXXVII.",
    barId: "transatlantic-irish-mail-relay", barTitleKey: "leg-8-bar",
    nameKey: "leg-8-name", daysKey: "leg-8-days", varKey: "leg-8-var", titleKey: "leg-8-title",
  },
];

function buildMarks(group, sheet, say, src) {
  const bands = [];
  const shapes = [];
  const emblems = [];
  const axes = [];
  const rules = [];
  const cards = [];
  const dots = [];
  const links = [];
  const texts = [];

  // ── 1. TOP HEADER ROW: ARCHIVAL KEY (LEFT) + WAGER CONTRACT SUMMARY (RIGHT) ──
  bands.push({
    mark: "band",
    box: HEADER_KEY_BOX,
    line: "solid",
    weight: 0.9,
  });

  const keyMark = {
    mark: "key",
    at: [74, 36],
    title: say("key-title"),
    columns: 2,
    width: 210,
    size: 12.8,
    items: [
      { text: say("key-planned"), means: "planned", tint: "blue" },
      { text: say("key-solar"), means: "solar", tint: "teal" },
      { text: say("key-shock"), means: "shock", tint: "red" },
      { text: say("key-funds"), means: "funds", tint: "gold" },
      { text: say("key-british"), means: "british", tint: "green" },
      { text: say("key-foreign"), means: "foreign", tint: "violet", shape: "ring" },
      { text: say("key-sequence"), line: "solid", tint: "ink", arrow: true },
      { text: say("key-dashed"), line: "dashed", tint: "ink", arrow: true },
    ],
  };

  bands.push(
    {
      mark: "band",
      box: HEADER_WAGER_BOX,
      line: "double",
      weight: 1.0,
    },
    {
      mark: "band",
      box: [905, 31, 428, 25],
      label: say("band-wager"),
      side: "top",
      anchor: "start",
      size: 12.4,
      means: "funds",
      tint: "gold",
      line: "solid",
      weight: 0.7,
    },
  );

  // Three openable KPI wager contract cards (untinted paper, bold 18u headlines for print-distance hierarchy).
  cards.push(
    {
      mark: "card",
      id: "memorandum-of-the-eighty-day-wager",
      box: [912, 65, 134, 101],
      title: say("wager-term-title"),
      text: say("wager-term-text"),
      shape: "box",
      size: 18,
      weight: 1.05,
      ...recordMeta(
        group,
        src,
        ["memorandum-of-the-eighty-day-wager", "phileas-foggs-eighty-day-wager"],
        say("wager-term-name"),
        { note: say("wager-term-note"), locator: "CHAPTER III." },
      ),
    },
    {
      mark: "card",
      id: "phileas-fogg-bonds",
      box: [1054, 65, 132, 101],
      title: say("wager-stake-title"),
      text: say("wager-stake-text"),
      shape: "box",
      size: 18,
      weight: 1.05,
      ...recordMeta(
        group,
        src,
        ["phileas-fogg-bonds", "london-speculative-betting-market"],
        say("wager-stake-name"),
        { note: say("wager-stake-note"), extraRefs: ["awed-u0003"], locator: "CHAPTER III.; CHAPTER V.; CHAPTER XXXVI." },
      ),
    },
    {
      mark: "card",
      id: "twenty-thousand-pound-reform-club-wager-prize",
      box: [1194, 65, 134, 101],
      title: say("wager-win-title"),
      text: say("wager-win-text"),
      shape: "box",
      size: 18,
      weight: 1.05,
      ...recordMeta(
        group,
        src,
        ["twenty-thousand-pound-reform-club-wager-prize", "ev-awed-counting-the-final-seconds-as"],
        say("wager-win-name"),
        { note: say("wager-win-note"), locator: "CHAPTER XXXVI.; CHAPTER XXXVII." },
      ),
    },
  );

  // ── 2. QUADRANT OUTER FRAMES & TINTED HEADER STRIPS (Quadrant titles at 15u!) ──
  const panelHeaderSpec = [
    [PANELS.timetable, "panel-timetable", "compass"],
    [PANELS.solar,     "panel-solar-gain", "sun"],
    [PANELS.ledger,    "panel-ledger", "coin"],
    [PANELS.warrant,   "panel-warrant", "scales"],
  ];
  for (const [p, capKey, embName] of panelHeaderSpec) {
    const [bx, by, bw] = p.box;
    bands.push(
      {
        mark: "band",
        box: p.box,
        line: "double",
        weight: 1.0,
        lens: p.id,
      },
      {
        mark: "band",
        box: [bx + 5, by + 5, bw - 10, 30],
        label: say(capKey),
        side: "top",
        anchor: "start",
        size: 15.0,
        means: p.means,
        tint: p.tint,
        line: "solid",
        weight: 0.75,
        lens: p.id,
      },
    );
    emblems.push(
      ...withLens(
        emblemMarks(embName, { at: [bx + bw - 23, by + 20], size: 22, tint: "ink" }),
        p.id,
      ),
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // PANEL I · DAILY TELEGRAPH 80-DAY TIMETABLE VS. ACTUAL (Upper-Left)
  // ═══════════════════════════════════════════════════════════════════════════
  {
    const lens = PANELS.timetable.id;
    const barX0 = 194;
    const barScale = 8.2; // 0..24 days -> 196.8u (x = 194..390.8)
    const barX1 = r1(barX0 + 24 * barScale);
    const daysColX = 398;
    const varZeroX = 480;
    const varScale = 15; // Exact proportional scale: -1 d -> 465, 0 d -> 480, +1 d -> 495, +2 d -> 510
    const varLabelX = 524; // Aligned column clear of +2 d dot (510 + 5.2 = 515.2)
    const rowY0 = 262;
    const rowPitch = 26.8;
    const axisY = 466;

    texts.push(
      { mark: "text", at: [188, 243], text: say("tt-col-leg"), style: "caption", anchor: "end", size: 12.2, lens },
      { mark: "text", at: [r1((barX0 + barX1) / 2), 243], text: say("tt-col-bars"), style: "caption", anchor: "middle", size: 12.2, lens },
      { mark: "text", at: [576, 243], text: say("tt-col-var"), style: "caption", anchor: "middle", size: 12.2, lens },
    );

    // Crisp vertical dotted grid lines along the 0..24 day bar scale and exact -1..+2 day variance scale.
    for (const d of [6, 12, 18, 24]) {
      const gx = r1(barX0 + d * barScale);
      rules.push({ mark: "rule", points: [[gx, 249], [gx, axisY]], tint: "ink", line: "dotted", weight: 0.65, lens });
    }
    for (const vd of [-1, 0, 1, 2]) {
      const vx = r1(varZeroX + vd * varScale);
      rules.push({
        mark: "rule",
        points: [[vx, 249], [vx, axisY]],
        tint: "ink",
        line: "dotted",
        weight: vd === 0 ? 0.95 : 0.6,
        lens,
      });
    }

    axes.push(
      {
        mark: "axis",
        from: [barX0, axisY],
        to: [barX1, axisY],
        range: [0, 24],
        side: "below",
        size: 12.0,
        tint: "ink",
        weight: 1.1,
        lens,
        ticks: [
          [0, say("tt-axis-0")],
          [6, say("tt-axis-6")],
          [12, say("tt-axis-12")],
          [18, say("tt-axis-18")],
          [24, say("tt-axis-24")],
        ],
      },
      {
        mark: "axis",
        from: [r1(varZeroX - varScale), axisY],
        to: [r1(varZeroX + 2 * varScale), axisY],
        range: [-1, 2],
        side: "below",
        size: 11.6,
        tint: "ink",
        weight: 1.0,
        lens,
        ticks: [
          [-1, say("tt-var-m1")],
          [0, say("tt-var-0")],
          [1, say("tt-var-p1")],
          [2, say("tt-var-p2")],
        ],
      },
    );

    const varDotIds = [];
    TIMETABLE_LEGS.forEach((leg, i) => {
      const cy = r1(rowY0 + i * rowPitch);
      const pw = r1(leg.planned * barScale);
      const aw = r1(leg.actual * barScale);
      const barH = 8.4; // > 7u pattern spacing so every Ink ruling matches key swatches identically

      // Left leg label (crisp 12.8u right-aligned to bar spine).
      texts.push({
        mark: "text",
        at: [188, r1(cy + 4.2)],
        text: say(leg.nameKey),
        style: "label",
        anchor: "end",
        size: 12.8,
        lens,
      });

      // Top bar: Daily Telegraph planned days rendered as a band so Parchment/Obsidian wash & Ink
      // vertical ruling match the top-left key swatch identically.
      const planBar = {
        mark: "band",
        box: [barX0, r1(cy - barH - 0.8), pw, barH],
        tint: "blue",
        means: "planned",
        line: "solid",
        weight: 0.9,
        lens,
      };
      if (leg.barId) {
        Object.assign(planBar, { id: leg.barId }, recordMeta(group, src, [leg.barId], say(leg.barTitleKey)));
      }
      bands.push(planBar);

      // Bottom bar: Actual elapsed days rendered as a band so Parchment/Obsidian wash & Ink
      // cross-hatch (teal) / horizontal ruling (red) match the key swatches identically.
      bands.push({
        mark: "band",
        box: [barX0, r1(cy + 0.8), aw, barH],
        tint: leg.actualTint,
        means: leg.actualMeans,
        line: "solid",
        weight: 0.95,
        lens,
      });

      // Aligned planned / actual column clearly right of the 24 d grid line.
      texts.push({
        mark: "text",
        at: [daysColX, r1(cy + 4.0)],
        text: say(leg.daysKey),
        style: "caption",
        anchor: "start",
        size: 12.2,
        lens,
      });

      // Right variance dot on exact proportional scale + aligned variance label column.
      const vx = r1(varZeroX + leg.varX * varScale);
      const isKey = leg.idx === 2 || leg.idx === 4 || leg.idx === 8;
      dots.push({
        mark: "dot",
        id: leg.dotId,
        at: [vx, cy],
        r: isKey ? 5.2 : 4.6,
        shape: leg.actualMeans === "shock" ? "diamond" : "circle",
        tint: leg.actualTint,
        means: leg.actualMeans,
        lens,
        ...recordMeta(group, src, leg.dotRecs, say(leg.titleKey), {
          ...(leg.noteKey ? { note: say(leg.noteKey) } : {}),
          ...(leg.extraRefs ? { extraRefs: leg.extraRefs } : {}),
          ...(leg.locator ? { locator: leg.locator } : {}),
        }),
      });
      texts.push({
        mark: "text",
        at: [varLabelX, r1(cy + 4.0)],
        text: say(leg.varKey),
        style: "label",
        anchor: "start",
        size: 12.4,
        lens,
      });
      varDotIds.push(leg.dotId);
    });

    // Connect running variance dots sequentially with neutral ink profile lines.
    for (let i = 1; i < varDotIds.length; i++) {
      links.push({
        mark: "link",
        from: varDotIds[i - 1],
        to: varDotIds[i],
        bend: "straight",
        arrow: "none",
        tint: "ink",
        line: "solid",
        weight: 1.25,
        lens,
      });
    }

    // Panel I crisp two-line accounting & solar-gain vs. Reform Club entry footnotes.
    texts.push(
      { mark: "text", at: [360, 511], text: say("tt-foot-1"), style: "caption", anchor: "middle", size: 11.6, lens },
      { mark: "text", at: [360, 528], text: say("tt-foot-2"), style: "caption", anchor: "middle", size: 11.6, lens },
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // PANEL II · EASTWARD SOLAR GAIN (+4 MIN/DEG = +24 H) & WATCH (Upper-Right)
  // ═══════════════════════════════════════════════════════════════════════════
  {
    const lens = PANELS.solar.id;
    const gx0 = 782;
    const gx1 = 1324;
    const gy0 = 394; // 0 h baseline — shared origin for BOTH local solar noon AND London watch!
    const gy1 = 252; // +24 h (360 deg eastward gain)
    const axisX_Y = 406; // Clean longitude scale bar 12u below 0 h watch line
    const xAt = (deg) => r1(gx0 + (deg / 360) * (gx1 - gx0));
    const yAt = (hrs) => r1(gy0 - (hrs / 24) * (gy0 - gy1));

    // Bold 180th meridian dashed seam line (red / shock).
    const x180 = xAt(180);
    rules.push({
      mark: "rule",
      points: [[x180, gy1 - 4], [x180, gy0]],
      tint: "red",
      means: "shock",
      line: "dashed",
      weight: 1.45,
      lens,
    });

    // Coordinate axes (0..360 deg eastward longitude bar + 0..+24 h gain scale).
    axes.push(
      {
        mark: "axis",
        from: [gx0, axisX_Y],
        to: [gx1, axisX_Y],
        range: [0, 360],
        side: "below",
        size: 12.2,
        tint: "ink",
        weight: 1.1,
        lens,
        ticks: [
          [0, say("sol-x0")],
          [90, say("sol-x90")],
          [180, say("sol-x180")],
          [270, say("sol-x270")],
          [360, say("sol-x360")],
        ],
      },
      {
        mark: "axis",
        from: [gx0, gy0],
        to: [gx0, gy1],
        range: [0, 24],
        side: "left",
        size: 12.2,
        tint: "ink",
        weight: 1.1,
        lens,
        ticks: [
          [0, say("sol-y0")],
          [6, say("sol-y6")],
          [12, say("sol-y12")],
          [18, say("sol-y18")],
          [24, say("sol-y24")],
        ],
      },
    );

    // Rising local solar time diagonal (+4 min/deg -> +24 h over 360 deg) starting at exact (0 deg, 0 h).
    rules.push({
      mark: "rule",
      points: [[gx0, gy0], [gx1, gy1]],
      tint: "teal",
      means: "solar",
      line: "solid",
      weight: 2.4,
      lens,
    });

    // Flat dashed London watch line starting at the exact same (0 deg, 0 h) origin!
    rules.push({
      mark: "rule",
      points: [[gx0, gy0], [gx1, gy0]],
      tint: "ink",
      line: "dashed",
      weight: 1.45,
      lens,
    });

    // Vertical dotted gain stem at 360 deg closing the full 24-hour triangle cleanly.
    rules.push({
      mark: "rule",
      points: [[gx1, gy1 + 8], [gx1, gy0 - 3]],
      tint: "teal",
      means: "solar",
      line: "dotted",
      weight: 1.0,
      lens,
    });

    // Clear slope annotation in open upper-left quadrant.
    texts.push({
      mark: "text",
      at: [914, 268],
      text: say("sol-slope"),
      style: "label",
      anchor: "middle",
      size: 13.4,
      tint: "teal",
      means: "solar",
      lens,
    });

    // Clickable canonical checkpoints along the solar curve & 0 h watch baseline.
    const y77 = yAt(77 / 15);
    const y180 = yAt(12);
    const y270 = yAt(18);
    dots.push(
      {
        mark: "dot",
        id: "eastward-meridian-time-shift",
        at: [xAt(77), y77],
        r: 5.2,
        shape: "circle",
        tint: "teal",
        means: "solar",
        label: say("sol-pt-india"),
        side: "above",
        size: 12.6,
        lens,
        ...recordMeta(group, src, ["eastward-meridian-time-shift"], say("sol-pt-india-name")),
      },
      {
        mark: "dot",
        id: "ev-awed-crossing-the-180th-meridian-and",
        at: [x180, y180],
        r: 6.2,
        shape: "diamond",
        tint: "red",
        means: "shock",
        lens,
        ...recordMeta(group, src, ["ev-awed-crossing-the-180th-meridian-and"], say("sol-pt-180-name")),
      },
      {
        mark: "dot",
        id: "meridian-time-difference",
        at: [x180, gy0],
        r: 5.4,
        shape: "ring",
        tint: "ink",
        lens,
        ...recordMeta(
          group,
          src,
          ["meridian-time-difference", "seam-pacific-dateline-gain"],
          say("sol-pt-watch180-name"),
          { note: say("sol-pt-watch180-note"), locator: "CHAPTER XXIV." },
        ),
      },
      {
        mark: "dot",
        id: "passepartouts-watch",
        at: [1252, gy0],
        r: 5.4,
        shape: "circle",
        tint: "ink",
        lens,
        ...recordMeta(group, src, ["passepartouts-watch"], say("sol-pt-0-name")),
      },
      {
        mark: "dot",
        id: "eastward-solar-gain-90w",
        at: [xAt(270), y270],
        r: 5.2,
        shape: "circle",
        tint: "teal",
        means: "solar",
        lens,
        ...recordMeta(
          group,
          src,
          ["eastward-meridian-time-shift", "eastward-circumnavigation-calendar-gain"],
          say("sol-pt-270-name"),
          {
            note: say("sol-pt-270-note"),
            extraRefs: ["awed-u0031"],
            locator: "CHAPTER XI.; CHAPTER XXXI.; CHAPTER XXXVII.",
          },
        ),
      },
      {
        mark: "dot",
        id: "eastward-circumnavigation-calendar-gain",
        at: [gx1, gy1],
        r: 6.0,
        shape: "circle",
        tint: "teal",
        means: "solar",
        lens,
        ...recordMeta(
          group,
          src,
          ["eastward-circumnavigation-calendar-gain", "seam-pacific-dateline-gain"],
          say("sol-pt-360-name"),
        ),
      },
    );

    // Carefully positioned checkpoint labels with generous daylight above the rising diagonal & watch baseline.
    texts.push(
      { mark: "text", at: [x180 - 11, r1(y180 - 5)], text: say("sol-pt-180"), style: "label", anchor: "end", size: 12.6, lens },
      { mark: "text", at: [xAt(270) - 10, r1(y270 - 6)], text: say("sol-pt-270"), style: "label", anchor: "end", size: 12.6, lens },
      { mark: "text", at: [gx1 - 12, r1(gy1 - 4)], text: say("sol-pt-360"), style: "label", anchor: "end", size: 12.6, lens },
      { mark: "text", at: [x180 + 10, r1(gy0 - 12)], text: say("sol-pt-watch180"), style: "label", anchor: "start", size: 12.4, lens },
      { mark: "text", at: [1252, r1(gy0 - 14)], text: say("sol-watch-line"), style: "label", anchor: "middle", size: 12.4, lens },
    );

    // Bottom dual-calendar payoff cards (bold 15.4u titles, compact 276u boxes with zero hollow space).
    cards.push(
      {
        mark: "card",
        id: "ev-awed-special-train-to-london-arrives",
        box: [724, 446, 276, 80],
        title: say("sol-card-fogg-title"),
        text: say("sol-card-fogg-text"),
        shape: "box",
        size: 15.4,
        weight: 1.05,
        lens,
        ...recordMeta(group, src, ["ev-awed-special-train-to-london-arrives"], say("sol-card-fogg-name"), {
          note: say("sol-card-fogg-note"),
        }),
      },
      {
        mark: "card",
        id: "ev-awed-passepartout-discovers-it-is-saturday",
        box: [1076, 446, 276, 80],
        title: say("sol-card-true-title"),
        text: say("sol-card-true-text"),
        shape: "box",
        size: 15.4,
        weight: 1.05,
        lens,
        ...recordMeta(group, src, ["ev-awed-passepartout-discovers-it-is-saturday"], say("sol-card-true-name"), {
          note: say("sol-card-true-note"),
        }),
      },
    );

    links.push({
      mark: "link",
      from: "ev-awed-special-train-to-london-arrives",
      to: "ev-awed-passepartout-discovers-it-is-saturday",
      bend: "straight",
      arrow: "end",
      tint: "teal",
      means: "solar",
      weight: 1.8,
      label: say("sol-arrow"),
      side: "above",
      size: 13.4,
      lens,
    });
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // PANEL III · £20,000 CARPET-BAG & BARINGS WAGER LEDGER (Lower-Left)
  // ═══════════════════════════════════════════════════════════════════════════
  {
    const lens = PANELS.ledger.id;

    // Ribbon 1: £20,000 Barings wager cheque (Fogg -> Five clubmates -> Uncollected).
    cards.push({
      mark: "card",
      id: "phileas-foggs-wager-cheque",
      box: [42, 612, 152, 42],
      title: say("led-cheque-title"),
      text: say("led-cheque-text"),
      shape: "box",
      align: "left",
      size: 15.0,
      weight: 1.0,
      lens,
      ...recordMeta(group, src, ["phileas-foggs-wager-cheque"], say("led-cheque-name")),
    });

    const chequeChain = group.byId.custody_chains.get("cust-phileas-foggs-wager-cheque");
    const chequeRibbon = B.meant(
      B.custodyRibbon({
        tint: "gold",
        width: 9.5,
        sag: 3.0,
        tail: 24,
        end: "held",
        type: 12.5,
        stops: [
          { at: [228, 633], title: say("led-cheque-s1"), text: say("led-cheque-s1t"), side: "above", anchor: "start" },
          { at: [396, 633], title: say("led-cheque-s2"), text: say("led-cheque-s2t"), side: "below" },
          {
            at: [606, 633],
            title: say("led-cheque-s3"),
            text: say("led-cheque-s3t"),
            side: "above",
            id: "cust-phileas-foggs-wager-cheque",
            name: say("led-cheque-chain-name"),
            note: curly(chequeChain.final_state),
            locator: chequeChain.origin_locator,
            refs: src.refs(chequeChain.refs),
          },
        ],
      }),
      "funds",
    );
    shapes.push(...withLens(chequeRibbon.filter((m) => m.mark === "shape"), lens));
    texts.push(...withLens(chequeRibbon.filter((m) => m.mark === "text"), lens));

    // Ribbon 2: £20,000 carpet-bag (Fogg -> Passepartout -> Fogg -> Aouda).
    cards.push({
      mark: "card",
      id: "phileas-foggs-carpet-bag",
      box: [42, 672, 152, 42],
      title: say("led-bag-title"),
      text: say("led-bag-text"),
      shape: "box",
      align: "left",
      size: 15.0,
      weight: 1.0,
      lens,
      ...recordMeta(group, src, ["phileas-foggs-carpet-bag"], say("led-bag-name")),
    });

    const bagChain = group.byId.custody_chains.get("cust-phileas-foggs-carpet-bag");
    const bagRibbon = B.meant(
      B.custodyRibbon({
        tint: "gold",
        width: 9.5,
        sag: 3.0,
        tail: 24,
        end: "held",
        type: 12.5,
        stops: [
          { at: [228, 692], title: say("led-bag-s1"), text: say("led-bag-s1t"), side: "above", anchor: "start" },
          { at: [348, 692], title: say("led-bag-s2"), text: say("led-bag-s2t"), side: "below" },
          { at: [494, 692], title: say("led-bag-s3"), text: say("led-bag-s3t"), side: "above" },
          {
            at: [606, 692],
            title: say("led-bag-s4"),
            text: say("led-bag-s4t"),
            side: "below",
            id: "cust-phileas-foggs-carpet-bag",
            name: say("led-bag-chain-name"),
            note: curly(bagChain.final_state),
            locator: bagChain.origin_locator,
            refs: src.refs(bagChain.refs),
          },
        ],
      }),
      "funds",
    );
    shapes.push(...withLens(bagRibbon.filter((m) => m.mark === "shape"), lens));
    texts.push(...withLens(bagRibbon.filter((m) => m.mark === "text"), lens));

    // Horizontal dotted ledger divider rule with generous breathing room below "Fort Kearney, Ch. XXX".
    rules.push({ mark: "rule", points: [[42, 753], [678, 753]], tint: "ink", line: "dotted", weight: 0.9, lens });

    // Proportional £20,000 total gauge bar rendered as bands so Ink stipple (gold) & cross-hatch (teal) match the key.
    const gaugeX = 42, gaugeY = 773, gaugeW = 636, gaugeH = 13;
    const spentW = r1(gaugeW * 0.95);
    const leftW = r1(gaugeW - spentW);
    bands.push(
      {
        mark: "band",
        id: "phileas-foggs-banknotes",
        box: [gaugeX, gaugeY, spentW, gaugeH],
        tint: "gold",
        means: "funds",
        line: "solid",
        weight: 0.95,
        lens,
        ...recordMeta(group, src, ["phileas-foggs-banknotes"], say("led-banknotes-name")),
      },
      {
        mark: "band",
        box: [r1(gaugeX + spentW), gaugeY, leftW, gaugeH],
        tint: "teal",
        means: "solar",
        line: "solid",
        weight: 0.95,
        lens,
      },
    );
    texts.push(
      { mark: "text", at: [gaugeX, gaugeY - 5], text: say("led-total-spent"), style: "label", anchor: "start", size: 12.6, lens },
      { mark: "text", at: [r1(gaugeX + gaugeW), gaugeY - 5], text: say("led-total-left"), style: "label", anchor: "end", size: 12.6, tint: "teal", means: "solar", lens },
    );

    // Four major documented outlay & settlement voucher cards (2 x 2 grid, 15u headlines filling >60% width).
    const vouchers = [
      {
        id: "two-thousand-pounds-in-banknotes-for-kiouni",
        recs: ["two-thousand-pounds-in-banknotes-for-kiouni", "ev-awed-fogg-buys-kiouni-for-two"],
        box: [46, 794, 306, 46],
        accent: "gold", means: "funds",
        titleKey: "led-kiouni-title", textKey: "led-kiouni-text", nameKey: "led-kiouni-name",
      },
      {
        id: "two-thousand-pounds-bail-in-bank-bills",
        recs: ["two-thousand-pounds-bail-in-bank-bills", "ev-awed-trial-before-judge-obadiah-and"],
        box: [372, 794, 306, 46],
        accent: "red", means: "shock",
        titleKey: "led-bail-title", textKey: "led-bail-text", nameKey: "led-bail-name",
      },
      {
        id: "sixty-thousand-dollars-in-bank-bills-for",
        recs: ["sixty-thousand-dollars-in-bank-bills-for", "cust-henrietta-wooden-upperworks", "ev-awed-buying-the-henriettas-woodwork-for"],
        box: [46, 846, 306, 46],
        accent: "red", means: "shock",
        titleKey: "led-henrietta-title", textKey: "led-henrietta-text", nameKey: "led-henrietta-name",
      },
      {
        id: "remaining-one-thousand-pounds-divided-between-passepartout",
        recs: [
          "remaining-one-thousand-pounds-divided-between-passepartout",
          "gas-company-bill-in-the-saville-row",
          "phileas-foggs-household-expense-accountability",
        ],
        box: [372, 846, 306, 46],
        accent: "teal", means: "solar",
        titleKey: "led-split-title", textKey: "led-split-text", nameKey: "led-split-name",
      },
    ];
    for (const v of vouchers) {
      const [vx, vy, vw, vh] = v.box;
      shapes.push({
        mark: "shape",
        path: rectPath(vx - 4, vy + 1, 3.5, vh - 2),
        fill: v.accent,
        tint: v.accent,
        means: v.means,
        line: "none",
        weight: 2,
        lens,
      });
      cards.push({
        mark: "card",
        id: v.id,
        box: v.box,
        title: say(v.titleKey),
        text: say(v.textKey),
        shape: "box",
        align: "left",
        size: 15.0,
        weight: 0.95,
        lens,
        ...recordMeta(group, src, v.recs, say(v.nameKey)),
      });
    }
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // PANEL IV · FIX'S WARRANT & COLONIAL JURISDICTION BORDERS (Lower-Right)
  // ═══════════════════════════════════════════════════════════════════════════
  {
    const lens = PANELS.warrant.id;

    // Two unmistakably distinct jurisdiction sub-bands (in colour AND monochrome Ink):
    //   Upper: Foreign soil (open unhatched ground + dashed violet frame + hollow ring markers)
    //   Lower: British soil (green wash / -45° hatched in Ink + solid frame + filled markers)
    // Placing Foreign soil on top & British soil on bottom gives strictly left-to-right flow
    // from Suez (Egypt, foreign) through India/HK -> Yokohama/America -> Liverpool -> release card
    // with the Liverpool->release connector staying strictly inside British soil (never crossing Foreign soil!).
    shapes.push({
      mark: "shape",
      path: rectPath(722, 596, 636, 106),
      tint: "violet",
      means: "foreign",
      line: "dashed",
      weight: 1.05,
      lens,
    });
    texts.push({
      mark: "text",
      at: [734, 613],
      text: say("war-band-foreign"),
      style: "heading",
      anchor: "start",
      size: 12.2,
      tint: "violet",
      means: "foreign",
      lens,
    });

    bands.push({
      mark: "band",
      box: [722, 710, 636, 108],
      label: say("war-band-british"),
      side: "bottom",
      anchor: "start",
      size: 12.2,
      tint: "green",
      means: "british",
      line: "solid",
      weight: 1.0,
      lens,
    });

    const yFor = 674;
    const yBrit = 755;

    // Seven chronological pursuit & jurisdiction stations moving strictly left-to-right.
    dots.push(
      {
        mark: "dot",
        id: "fixs-telegraphic-dispatch-from-suez-to-rowan",
        at: [786, yFor],
        r: 5.8,
        shape: "ring",
        tint: "violet",
        means: "foreign",
        label: say("war-suez"),
        side: "above",
        size: 12.4,
        lens,
        ...recordMeta(group, src, ["fixs-telegraphic-dispatch-from-suez-to-rowan"], say("war-suez-name"), {
          note: say("war-suez-note"),
          extraRefs: ["awed-u0006"],
          locator: "CHAPTER V.; CHAPTER VI.; CHAPTER VIII.",
        }),
      },
      {
        mark: "dot",
        id: "british-indian-arrest-warrant-jurisdiction",
        at: [856, yBrit],
        r: 5.6,
        shape: "circle",
        tint: "green",
        means: "british",
        label: say("war-bombay"),
        side: "above",
        size: 12.4,
        lens,
        ...recordMeta(group, src, ["british-indian-arrest-warrant-jurisdiction"], say("war-bombay-name")),
      },
      {
        mark: "dot",
        id: "english-law-on-indian-religious-offences-and",
        at: [960, yBrit],
        r: 5.6,
        shape: "circle",
        tint: "green",
        means: "british",
        label: say("war-calcutta"),
        side: "below",
        size: 12.4,
        lens,
        ...recordMeta(group, src, ["english-law-on-indian-religious-offences-and"], say("war-calcutta-name")),
      },
      {
        mark: "dot",
        id: "english-arrest-warrant-versus-extradition-jurisdiction",
        at: [1062, yBrit],
        r: 5.8,
        shape: "circle",
        tint: "green",
        means: "british",
        label: say("war-hk"),
        side: "above",
        size: 12.4,
        lens,
        ...recordMeta(group, src, ["english-arrest-warrant-versus-extradition-jurisdiction"], say("war-hk-name")),
      },
      {
        mark: "dot",
        id: "ev-awed-fixs-useless-warrant-in-yokohama",
        at: [1126, yFor],
        r: 5.8,
        shape: "ring",
        tint: "violet",
        means: "foreign",
        label: say("war-yoko"),
        side: "above",
        size: 12.4,
        lens,
        ...recordMeta(group, src, ["ev-awed-fixs-useless-warrant-in-yokohama"], say("war-yoko-name")),
      },
      {
        mark: "dot",
        id: "fixs-warrant-of-arrest",
        at: [1244, yFor],
        r: 5.8,
        shape: "ring",
        tint: "violet",
        means: "foreign",
        label: say("war-usa"),
        side: "above",
        size: 12.4,
        lens,
        ...recordMeta(group, src, ["fixs-warrant-of-arrest", "cust-fixs-warrant-of-arrest"], say("war-usa-name")),
      },
      {
        mark: "dot",
        id: "ev-awed-dublin-mail-dash-and-fix",
        at: [1306, yBrit],
        r: 6.4,
        shape: "diamond",
        tint: "red",
        means: "shock",
        label: say("war-liv"),
        side: "above",
        size: 12.4,
        lens,
        ...recordMeta(group, src, ["ev-awed-dublin-mail-dash-and-fix"], say("war-liv-name"), {
          note: say("war-liv-note"),
          extraRefs: ["awed-u0034"],
          locator: "CHAPTER XXXIII.; CHAPTER XXXIV.",
        }),
      },
    );

    // Fix's chronological pursuit chain: Foreign (Suez) -> British (Bombay, Calcutta, HK) -> Foreign (Yokohama, USA) -> British (Liverpool).
    links.push(
      {
        mark: "link",
        from: "fixs-telegraphic-dispatch-from-suez-to-rowan",
        to: "british-indian-arrest-warrant-jurisdiction",
        bend: "elbow",
        via: [[786, yBrit]],
        arrow: "end",
        tint: "ink",
        line: "solid",
        weight: 1.35,
        lens,
      },
      { mark: "link", from: "british-indian-arrest-warrant-jurisdiction", to: "english-law-on-indian-religious-offences-and", bend: "straight", arrow: "end", tint: "ink", line: "solid", weight: 1.35, lens },
      { mark: "link", from: "english-law-on-indian-religious-offences-and", to: "english-arrest-warrant-versus-extradition-jurisdiction", bend: "straight", arrow: "end", tint: "ink", line: "solid", weight: 1.35, lens },
      {
        mark: "link",
        from: "english-arrest-warrant-versus-extradition-jurisdiction",
        to: "ev-awed-fixs-useless-warrant-in-yokohama",
        bend: "elbow",
        via: [[1126, yBrit]],
        arrow: "end",
        tint: "ink",
        line: "solid",
        weight: 1.35,
        lens,
      },
      {
        mark: "link",
        from: "ev-awed-fixs-useless-warrant-in-yokohama",
        to: "fixs-warrant-of-arrest",
        bend: "straight",
        arrow: "end",
        tint: "ink",
        line: "solid",
        weight: 1.35,
        lens,
      },
      {
        mark: "link",
        from: "fixs-warrant-of-arrest",
        to: "ev-awed-dublin-mail-dash-and-fix",
        bend: "elbow",
        via: [[1244, yBrit]],
        arrow: "end",
        tint: "ink",
        line: "solid",
        weight: 1.35,
        lens,
      },
      // Delayed Scotland Yard warrant mail line shooting straight across Foreign soil from Suez to Yokohama.
      {
        mark: "link",
        from: "fixs-telegraphic-dispatch-from-suez-to-rowan",
        to: "ev-awed-fixs-useless-warrant-in-yokohama",
        bend: "straight",
        arrow: "end",
        tint: "ink",
        line: "dashed",
        weight: 1.4,
        label: say("war-mail-lbl"),
        labelAt: 0.5,
        side: "above",
        size: 12.2,
        lens,
      },
    );

    // Bottom payoff cards: Bank robbery reward + passport match | Liverpool 2:33 p.m. release vs. 17 Dec Edinburgh capture.
    shapes.push(
      {
        mark: "shape",
        path: rectPath(722, 830, 3.5, 58),
        fill: "green",
        tint: "green",
        means: "british",
        line: "none",
        weight: 2,
        lens,
      },
      {
        mark: "shape",
        path: rectPath(1042, 830, 3.5, 58),
        fill: "red",
        tint: "red",
        means: "shock",
        line: "none",
        weight: 2,
        lens,
      },
    );
    cards.push(
      {
        mark: "card",
        id: "bank-of-england-robbery-reward",
        box: [726, 829, 304, 60],
        title: say("war-reward-title"),
        text: say("war-reward-text"),
        shape: "box",
        align: "left",
        size: 15.0,
        weight: 0.95,
        lens,
        ...recordMeta(
          group,
          src,
          ["bank-of-england-robbery-reward", "phileas-foggs-passport"],
          say("war-reward-name"),
          { note: say("war-reward-note") },
        ),
      },
      {
        mark: "card",
        id: "ev-awed-fix-frees-fogg-at-2",
        box: [1046, 829, 312, 60],
        title: say("war-free-title"),
        text: say("war-free-text"),
        shape: "box",
        align: "left",
        size: 15.0,
        weight: 0.95,
        lens,
        ...recordMeta(
          group,
          src,
          ["ev-awed-fix-frees-fogg-at-2", "ev-awed-james-strands-arrest-restores-phileas"],
          say("war-free-name"),
          { note: say("war-free-note"), locator: "CHAPTER XXXIV.; CHAPTER XXXVI." },
        ),
      },
    );

    // Connect Liverpool arrest straight down from British soil directly into the exoneration card (never touches Foreign soil!).
    links.push({
      mark: "link",
      from: "ev-awed-dublin-mail-dash-and-fix",
      to: "ev-awed-fix-frees-fogg-at-2",
      bend: "elbow",
      via: [[1306, 804]],
      arrow: "end",
      tint: "ink",
      line: "solid",
      weight: 1.35,
      lens,
    });
  }

  // ── 3. BOTTOM CENTERED ARCHIVAL COLOPHON ──
  texts.push({
    mark: "text",
    at: [700, 927],
    text: say("colophon"),
    style: "caption",
    anchor: "middle",
    size: 12.4,
  });

  return [
    ...bands,
    ...shapes,
    ...emblems,
    ...axes,
    ...rules,
    ...cards,
    ...dots,
    ...links,
    ...texts,
    keyMark,
  ];
}

function buildBooks(group, sheet, say, markById) {
  const vol = group.byId.volumes.get(sheet.books[0].work_id);
  const bSrc = buildSourceIndex(group);

  const routes = (sheet.tours || []).map((tour, idx) => {
    const visits = tour.stops.map((st) => {
      const targetId = st.item_id || st.event_id || st.entity_id;
      const target = markById.get(targetId);
      if (!target) {
        throw new Error(`${SHEET_ID}: tour stop "${st.id}" targets unplaced mark "${targetId}"`);
      }
      const rec = findRecord(group, targetId);
      const refIds = rec?.refs || [];
      const locator = rec?.locator || rec?.origin_locator || target.locator;
      return {
        id: st.id,
        place: target.name,
        label: target.name,
        locator,
        note: curly(st.note),
        refs: bSrc.refs(refIds),
      };
    });
    const routeRefs = [...new Set(visits.flatMap((v) => v.refs))].sort((a, b) => a - b);
    const routeNote = tour.id === "it-carpet-bag" ? say("tour-carpet-note") : curly(tour.note);
    return {
      name: curly(tour.name),
      ...(tour.major ? { major: true } : {}),
      tint: ROUTE_TINTS[idx % ROUTE_TINTS.length],
      note: routeNote,
      refs: routeRefs,
      stops: visits.map((v) => v.place),
      visits,
    };
  });

  return {
    "book-01.json": {
      title: curly(vol.title),
      unit: "book",
      limits: curly(sheet.books[0].limits),
      sources: bSrc.list,
      routes,
    },
  };
}

function buildDynamic(sheet, say) {
  const lenses = [
    { id: PANELS.timetable.id, label: say("panel-timetable") },
    { id: PANELS.solar.id,     label: say("panel-solar-gain") },
    { id: PANELS.ledger.id,    label: say("panel-ledger") },
    { id: PANELS.warrant.id,   label: say("panel-warrant") },
  ];
  const presets = (sheet.presets || []).map((pr) => {
    const note =
      pr.id === "preset-all-panels"
        ? say("preset-all-note")
        : pr.id === "preset-ledger"
          ? say("preset-ledger-note")
          : curly(pr.note);
    return {
      id: pr.id,
      label: curly(pr.label),
      note,
      lens: pr.band_id || "all",
    };
  });
  return { lenses, presets };
}

function generate(outDirArg) {
  const group = loadSourceGroup(GROUP);
  const { sheet } = loadSheetSource(group, SHEET_ID);
  const { say } = sheetWords(group, SHEET_ID);
  const outDir = outDirArg ? path.join(path.resolve(outDirArg), SHEET_ID) : path.join(DATA, SHEET_ID);

  const src = buildSourceIndex(group);
  const rawSpec = buildMarks(group, sheet, say, src);

  // Enforce strict standard-3 colour-key semantics via tools/kit/board.js:meaning()
  // while preserving `means` on band/card/dot/link/shape & key.items so engine/board.js validates them too.
  const checkedSpec = B.meaning(rawSpec);
  const CLAIMS = new Set(["band", "card", "dot", "link", "shape"]);
  const claimed = new Set(rawSpec.filter((m) => CLAIMS.has(m.mark)).map((m) => m.means));
  const held = new Set(
    rawSpec.flatMap((m) =>
      m.mark === "key"
        ? m.items.filter((it) => (it.tint || "ink") !== "ink" && claimed.has(it.means)).map((it) => it.means)
        : [],
    ),
  );
  const keepMeans = (m, orig) => (orig && held.has(orig.means) ? { ...m, means: orig.means } : m);
  const spec = checkedSpec.map((m, i) =>
    m.mark === "key"
      ? { ...m, items: m.items.map((it, k) => keepMeans(it, rawSpec[i].items[k])) }
      : CLAIMS.has(m.mark)
        ? keepMeans(m, rawSpec[i])
        : m,
  );

  const subtitle = say("subtitle");
  const about = {
    at: CARTOUCHE,
    name: curly(sheet.name),
    title: curly(sheet.title),
    author: curly(sheet.author),
    line: subtitle,
  };

  // Validate geometry, colour semantics, and misprints before writing.
  const { marks: parsedMarks } = engineBoard.board(spec, SHEET_ID, src.list.length, about);
  const laid = renderBoard.layout(parsedMarks, about);
  const misprintCheck = B.misprints(checkedSpec, { title: laid.title?.box });
  if (misprintCheck.faults.length) {
    throw new Error(`${SHEET_ID}: board misprints:\n  ${misprintCheck.faults.join("\n  ")}`);
  }

  const geography = {
    chart: "diagram",
    archetype: "board",
    subtitle,
    cartouche: CARTOUCHE,
    note: say("sheet-note"),
    dynamic: buildDynamic(sheet, say),
    sources: src.list,
    spec,
  };

  const markById = new Map(spec.filter((m) => m.id && m.note).map((m) => [m.id, m]));
  const bookFiles = buildBooks(group, sheet, say, markById);
  const bookNames = Object.keys(bookFiles);

  const places = {
    regions: {
      [say("region-all")]:      [20, 20, 1360, 920],
      [say("panel-timetable")]: [24, 188, 672, 356],
      [say("panel-solar-gain")]:[704, 188, 672, 356],
      [say("panel-ledger")]:    [24, 550, 672, 354],
      [say("panel-warrant")]:   [704, 550, 672, 354],
    },
  };

  tagSheet(group, SHEET_ID, { geography, places, books: Object.values(bookFiles) });

  // Ensure any tagged ID arrays on marks are alphabetically sorted for deterministic canon cleanliness.
  for (const m of geography.spec) {
    if (Array.isArray(m.entity_id) && m.entity_id.length > 1) m.entity_id.sort();
    if (Array.isArray(m.present_ids) && m.present_ids.length > 1) m.present_ids.sort();
  }

  const mapDoc = {
    version: 1,
    standard: 3,
    tier: sheet.tier || "structure",
    id: SHEET_ID,
    name: curly(sheet.name),
    title: curly(sheet.title),
    author: curly(sheet.author),
    category: sheet.category,
    kind: sheet.kind,
    companion: sheet.companion,
    layout: "dense",
    preview: [14, 14, 1372, 932],
    geography: "geography.json",
    places: "places.json",
    books: bookNames,
  };

  fs.mkdirSync(outDir, { recursive: true });
  const keepFiles = new Set(["map.json", "geography.json", "places.json", ...bookNames]);
  for (const f of fs.readdirSync(outDir)) {
    if (/\.json$/.test(f) && !keepFiles.has(f)) fs.rmSync(path.join(outDir, f));
  }
  writeJSON(path.join(outDir, "map.json"), mapDoc);
  writeJSON(path.join(outDir, "geography.json"), geography);
  writeJSON(path.join(outDir, "places.json"), places);
  for (const [file, doc] of Object.entries(bookFiles)) {
    writeJSON(path.join(outDir, file), doc);
  }
  if (!outDirArg) {
    fs.writeFileSync(path.join(outDir, "STAGE"), "live\n", "utf8");
  }

  const size = weigh(path.join(outDir, "map.json"));
  return {
    ...size,
    dir: outDir,
    outDir,
    marks: spec.length,
    openable: spec.filter((m) => m.note).length,
    routes: bookFiles["book-01.json"].routes.length,
    stops: bookFiles["book-01.json"].routes.reduce((n, r) => n + r.stops.length, 0),
  };
}

module.exports = { generate, SHEET_ID };

if (require.main === module) {
  const stats = generate(outBase());
  console.log(
    `[${SHEET_ID}] wrote ${stats.outDir} (${stats.marks} marks, ${stats.openable} clickable, ${stats.routes} tours, ${stats.stops} stops; ${(stats.bytes / 1024).toFixed(1)}/${Math.round(stats.limit / 1024)} KiB)`,
  );
}
