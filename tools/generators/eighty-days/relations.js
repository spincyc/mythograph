// Pure visual standard-3 Tier 3 character-relations renderer for `eighty-days-relations`.
// Four archival circles of Jules Verne's Around the World in Eighty Days:
//   - Phileas Fogg's Travelling Party (center anchor)
//   - Reform Club & London Society (left)
//   - Police, Consuls & Colonial Courts (right)
//   - Captains, Pilots & Road Encounters (lower)
// Reads 100% of entities, unions, relationships, locators, wording, tours, and primary
// citations strictly from `sources/eighty-days/` via `tools/kit/source.js`.
// Zero literary prose lives in code.
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { round } = require("../../kit/shapes");
const { weigh, writeJSON: writeKitJSON } = require("../../kit/write");
const {
  loadSourceGroup,
  loadSheetSource,
  outBase,
  tagSheet,
} = require("../../kit/source");
const { auditLinks } = require("../../kit/route-links");

const ROOT = path.resolve(__dirname, "../../..");
const DATA = path.join(ROOT, "data");
const GROUP = "eighty-days";
const SHEET_ID = "eighty-days-relations";

// Five scoped entities with zero direct relationships inside the 30-figure web in
// sources/eighty-days/entities.json. All five are accounted for in the lower-right
// archival margin note and sheet note.
const OMIT_ZERO_TIE = new Set([
  "reverend-samuel-wilson",
  "british-consul-at-suez",
  "director-of-the-bombay-police",
  "commanding-officer-of-fort-kearney",
  "forster",
]);

// Four archival mineral houses ordered so index 0 (solid shield device) sits strictly
// on unfilled parchment cards (Captains & road encounters), while the three circles
// carrying solid anchor cards receive crisp two-tone heraldic divisions (pale, chief, chevron).
const HOUSE_SPECS = [
  { id: "circle-captains-and-encounters", color: "#94631e" },
  { id: "circle-fogg-party", color: "#8c302b" },
  { id: "circle-reform-club", color: "#235c75" },
  { id: "circle-officials-and-law", color: "#2b6b52" },
];

// Four balanced archival circles across [24..1376] x [68..880] above the 2-row key (key.top=896):
// - Left:   Reform Club & London society (11 cards + mistaken-identity margin note)
// - Center: Phileas Fogg's travelling party (8 cards)
// - Right:  Police, consuls & colonial courts (6 cards + Fix three-phase margin note)
// - Lower:  Captains, pilots & road encounters (5 cards + other circuit voices margin note)
const BAND_SPECS = [
  { id: "circle-reform-club", left: 24, right: 382, top: 68, bottom: 668, kind: "house", tint: "#235c75", labelKey: "band-circle-reform-club" },
  { id: "circle-fogg-party", left: 394, right: 982, top: 68, bottom: 668, kind: "house", tint: "#8c302b", labelKey: "band-circle-fogg-party" },
  { id: "circle-officials-and-law", left: 994, right: 1376, top: 68, bottom: 668, kind: "realm", tint: "#2b6b52", labelKey: "band-circle-officials-and-law" },
  { id: "circle-captains-and-encounters", left: 24, right: 1376, top: 680, bottom: 880, kind: "realm", tint: "#94631e", labelKey: "band-circle-captains-and-encounters" },
];

// Exact house assignment for all 30 rendered entities (including institutions & Aouda's past).
const ENTITY_HOUSE = {
  "phileas-fogg": "circle-fogg-party",
  passepartout: "circle-fogg-party",
  aouda: "circle-fogg-party",
  "sir-francis-cromarty": "circle-fogg-party",
  "parsee-guide": "circle-fogg-party",
  kiouni: "circle-fogg-party",
  "old-rajah-of-bundelcund": "circle-fogg-party",
  jeejeeh: "circle-fogg-party",

  "andrew-stuart": "circle-reform-club",
  "john-sullivan": "circle-reform-club",
  "samuel-fallentin": "circle-reform-club",
  "thomas-flanagan": "circle-reform-club",
  "gauthier-ralph": "circle-reform-club",
  "lord-albemarle": "circle-reform-club",
  "james-forster": "circle-reform-club",
  "james-strand": "circle-reform-club",
  barings: "circle-reform-club",
  "bank-of-england": "circle-reform-club",
  "reform-club-society": "circle-reform-club",

  fix: "circle-officials-and-law",
  rowan: "circle-officials-and-law",
  "judge-obadiah": "circle-officials-and-law",
  oysterpuff: "circle-officials-and-law",
  "three-indian-priests-of-malabar-hill": "circle-officials-and-law",
  "scotland-yard": "circle-officials-and-law",

  "john-bunsby": "circle-captains-and-encounters",
  "honourable-william-batulcar": "circle-captains-and-encounters",
  "colonel-stamp-proctor": "circle-captains-and-encounters",
  mudge: "circle-captains-and-encounters",
  "captain-speedy": "circle-captains-and-encounters",
};

// Layout geometry and typographic prominence for all 30 rendered entities.
// Five anchor figures/institutions carry solid archival frames (size 15–16.5);
// major companions/captains stand at 14–14.5 and supporting figures at 13.5.
const NODE_LAYOUT = {
  // ── Band 0: Reform Club & London society [24..382, 68..668] ───────────────
  "bank-of-england":     { at: [104, 118], band: 0, major: true, size: 14 },
  "james-strand":        { at: [104, 198], band: 0, major: true, size: 14 },
  "reform-club-society": { at: [104, 418], band: 0, solid: true, major: true, size: 15 },
  "lord-albemarle":      { at: [104, 606], band: 0, size: 13.5 },

  "gauthier-ralph":      { at: [290, 118], band: 0, size: 13.5 },
  "andrew-stuart":       { at: [290, 198], band: 0, size: 13.5 },
  "john-sullivan":       { at: [290, 272], band: 0, size: 13.5 },
  "samuel-fallentin":    { at: [290, 346], band: 0, size: 13.5 },
  "thomas-flanagan":     { at: [290, 420], band: 0, size: 13.5 },
  barings:               { at: [290, 518], band: 0, major: true, size: 14 },
  "james-forster":       { at: [290, 606], band: 0, size: 13.5 },

  // ── Band 1: Phileas Fogg's travelling party [394..982, 68..668] ───────────
  "sir-francis-cromarty":    { at: [576, 116], band: 1, major: true, size: 14 },
  "parsee-guide":            { at: [738, 116], band: 1, major: true, size: 14 },
  kiouni:                    { at: [898, 116], band: 1, major: true, size: 14 },

  "phileas-fogg":            { at: [618, 260], band: 1, solid: true, major: true, size: 16.5 },

  aouda:                     { at: [696, 466], band: 1, solid: true, major: true, size: 15.5 },
  passepartout:              { at: [892, 466], band: 1, solid: true, major: true, size: 15.5 },

  jeejeeh:                   { at: [676, 618], band: 1, size: 13.5 },
  "old-rajah-of-bundelcund": { at: [834, 618], band: 1, size: 13.5 },

  // ── Band 2: Police, consuls & colonial courts [994..1376, 68..668] ────────
  rowan:                                  { at: [1088, 116], band: 2, size: 13.5 },
  "scotland-yard":                        { at: [1302, 116], band: 2, size: 13.5 },
  fix:                                    { at: [1096, 260], band: 2, solid: true, major: true, size: 16 },
  "three-indian-priests-of-malabar-hill": { at: [1136, 466], band: 2, size: 13 },
  "judge-obadiah":                        { at: [1076, 618], band: 2, size: 13.5 },
  oysterpuff:                             { at: [1296, 618], band: 2, size: 13.5 },

  // ── Band 3: Captains, pilots & road encounters [24..1376, 680..880] ───────
  "colonel-stamp-proctor":       { at: [128, 804], band: 3, major: true, size: 14.5 },
  "captain-speedy":              { at: [324, 804], band: 3, major: true, size: 14.5 },
  mudge:                         { at: [508, 804], band: 3, size: 13.5 },
  "john-bunsby":                 { at: [698, 804], band: 3, major: true, size: 14.5 },
  "honourable-william-batulcar": { at: [892, 804], band: 3, size: 13.5 },
};

// Two canonical marriages from sources/eighty-days/entities.json (both clean vertical doubles!).
const UNION_SPECS = [
  {
    id: "phileas-fogg-aouda",
    partners: ["phileas-fogg", "aouda"],
    at: [672, 363],
    legs: [[[672, 281], [672, 363]], [[672, 446], [672, 363]]],
  },
  {
    id: "aouda-old-rajah-of-bundelcund",
    partners: ["aouda", "old-rajah-of-bundelcund"],
    at: [766, 542],
    legs: [[[766, 486], [766, 542]], [[766, 599], [766, 542]]],
  },
];

// All 45 canonical relationships: 41 resting at zoom 1 (planar, 0 crossings),
// plus 4 explicitly routed orthogonal focus ties (minZoom: 16 — zero unrouted arcs!).
// Parallel horizontal corridors maintain >=36u vertical clearance + staggered midpoints
// so active focus pills never sit on adjacent edges, bury glyphs, or clip tour badges.
const EDGE_SPECS = [
  // ── Band 0: Reform Club & London society internals ────────────────────────
  { id: "rel-gauthier-ralph-bank-of-england-command" },
  { id: "rel-gauthier-ralph-reform-club-society-bond", via: [[254, 158], [202, 158], [202, 418]] },
  { id: "rel-andrew-stuart-reform-club-society-bond", via: [[202, 198], [202, 418]] },
  { id: "rel-john-sullivan-reform-club-society-bond", via: [[202, 272], [202, 418]] },
  { id: "rel-samuel-fallentin-reform-club-society-bond", via: [[202, 346], [202, 418]] },
  { id: "rel-thomas-flanagan-reform-club-society-bond" },

  // ── Band 0 <-> Band 1: Wager comb, Club membership, Barings, Albemarle, Forster
  { id: "rel-phileas-fogg-gauthier-ralph-dealing", via: [[446, 246], [446, 118]] },
  { id: "rel-phileas-fogg-andrew-stuart-dealing", via: [[446, 246], [446, 198]] },
  { id: "rel-phileas-fogg-john-sullivan-dealing", via: [[446, 246], [446, 272]] },
  { id: "rel-phileas-fogg-samuel-fallentin-dealing", via: [[446, 246], [446, 346]] },
  { id: "rel-phileas-fogg-thomas-flanagan-dealing", via: [[446, 246], [446, 420]] },
  { id: "rel-phileas-fogg-reform-club-society-bond", via: [[464, 260], [464, 469], [104, 469]] },
  { id: "rel-barings-phileas-fogg-dealing", via: [[483, 518], [483, 275]] },
  { id: "rel-lord-albemarle-phileas-fogg-patronage", via: [[104, 562], [500, 562], [500, 301], [538, 301]] },
  { id: "rel-james-forster-phileas-fogg-service", via: [[521.5, 606], [521.5, 319], [546, 319]] },

  // ── Band 1: Phileas Fogg's travelling party internals ─────────────────────
  { id: "rel-phileas-fogg-sir-francis-cromarty-bond", via: [[576, 188]] },
  { id: "rel-parsee-guide-phileas-fogg-service", via: [[710, 166], [638, 166]] },
  { id: "rel-parsee-guide-kiouni-possession" },
  { id: "rel-phileas-fogg-kiouni-possession", via: [[676, 188], [898, 188]] },
  { id: "rel-phileas-fogg-aouda-rescue", via: [[620, 363]] },
  { id: "rel-passepartout-aouda-rescue" },
  { id: "rel-aouda-jeejeeh-kin", via: [[676, 542]] },
  { id: "rel-passepartout-old-rajah-of-bundelcund-disguise", via: [[868, 542]] },
  { id: "rel-passepartout-phileas-fogg-service", via: [[834, 413], [678, 413]] },
  { id: "rel-phileas-fogg-passepartout-rescue", via: [[684, 375], [876, 375]] },

  // ── Band 1 <-> Band 2: Fix's pursuit/truce & Malabar Hill clash ───────────
  { id: "rel-fix-phileas-fogg-enmity", via: [[856, 260]] },
  { id: "rel-fix-phileas-fogg-bond", via: [[1014, 298], [690, 298]] },
  { id: "rel-fix-passepartout-betrayal", via: [[1038, 340], [912, 340]] },
  { id: "rel-fix-passepartout-bond", via: [[1102, 382.5], [944, 382.5]] },
  { id: "rel-passepartout-three-indian-priests-of-malabar" },

  // ── Band 2: Police, consuls & colonial courts internals ───────────────────
  { id: "rel-rowan-scotland-yard-command" },
  { id: "rel-fix-rowan-service", via: [[1088, 188]] },
  { id: "rel-fix-scotland-yard-service", via: [[1144, 188], [1302, 188]] },
  { id: "rel-fix-three-indian-priests-of-malabar", via: [[1170, 363]] },
  { id: "rel-oysterpuff-judge-obadiah-service" },

  // ── Band 1 <-> Band 3: Captains, pilots & road encounters ─────────────────
  // Proctor enmity (left), Speedy/Mudge/Bunsby transport charters (y=754 comb),
  // Batulcar breakage payment on its own separate higher branch (y=720) with explicit caption!
  { id: "rel-colonel-stamp-proctor-phileas-fogg-enmity", via: [[128, 720], [554, 720]] },
  { id: "rel-phileas-fogg-captain-speedy-dealing", via: [[566, 754], [324, 754]] },
  { id: "rel-phileas-fogg-mudge-dealing", via: [[566, 754], [508, 754]] },
  { id: "rel-phileas-fogg-john-bunsby-dealing", via: [[566, 754], [698, 754]] },
  { id: "rel-phileas-fogg-honourable-william-batulcar-dealing", via: [[566, 720], [872, 720]], pinLabel: true },
  { id: "rel-passepartout-honourable-william-batulcar-service", via: [[938, 618], [938, 754]] },

  // ── Explicitly routed orthogonal focus ties (minZoom: 16 — zero unrouted curves)
  { id: "rel-fix-phileas-fogg-rescue", minZoom: 16, via: [[1028, 227], [774, 227], [774, 228], [696, 228]] },
  { id: "rel-phileas-fogg-fix-dealing", minZoom: 16, via: [[696, 335], [762, 335], [762, 336], [1024, 336]] },
  { id: "rel-fix-aouda-patronage", minZoom: 16, via: [[1028, 374], [814, 374], [814, 375], [744, 375]] },
  { id: "rel-passepartout-fix-enmity", minZoom: 16, via: [[962, 424], [1024, 424], [1024, 423], [1056, 423]] },
];

// Six narrative stages from sources/eighty-days/chronology.json mapped by chapter refs.
const ERA_SPECS = [
  { id: "era-london-wager", order: 0, refs: new Set(["awed-u0001", "awed-u0002", "awed-u0003", "awed-u0004"]) },
  { id: "era-suez-and-red-sea", order: 1, refs: new Set(["awed-u0005", "awed-u0006", "awed-u0007", "awed-u0008", "awed-u0009"]) },
  { id: "era-india-overland", order: 2, refs: new Set(["awed-u0010", "awed-u0011", "awed-u0012", "awed-u0013", "awed-u0014", "awed-u0015"]) },
  { id: "era-east-asia-seas", order: 3, refs: new Set(["awed-u0016", "awed-u0017", "awed-u0018", "awed-u0019", "awed-u0020", "awed-u0021", "awed-u0022", "awed-u0023", "awed-u0024"]) },
  { id: "era-pacific-and-america", order: 4, refs: new Set(["awed-u0025", "awed-u0026", "awed-u0027", "awed-u0028", "awed-u0029", "awed-u0030", "awed-u0031"]) },
  { id: "era-atlantic-and-return", order: 5, refs: new Set(["awed-u0032", "awed-u0033", "awed-u0034", "awed-u0035", "awed-u0036", "awed-u0037"]) },
];

const NODE_KIND_MAP = {
  person: "person",
  animal: "animal",
  faction: "lineage",
  people: "lineage",
};

const NODE_KIND_OVERRIDE = {
  kiouni: "animal",
};

const TEXT_KEYS = new Set([
  "note", "label", "name", "title", "basis", "uncertainty", "travel",
  "limits", "text", "break", "heading", "shortLabel", "sublabel", "date", "time", "subtitle", "epithet", "locator",
]);

function curly(s) {
  return String(s || "")
    .replace(/(^|[\s(\[—–-])'/g, "$1‘")
    .replace(/'/g, "’")
    .replace(/(^|[\s(\[—–-])"/g, "$1“")
    .replace(/"/g, "”");
}

function curlyTree(v) {
  if (Array.isArray(v)) return v.map(curlyTree);
  if (v && typeof v === "object") {
    const out = {};
    for (const [k, val] of Object.entries(v)) {
      out[k] = typeof val === "string" && TEXT_KEYS.has(k) ? curly(val) : curlyTree(val);
    }
    return out;
  }
  return v;
}

function resolveSheetDir(sheetId, outDir) {
  return outDir ? path.join(path.resolve(outDir), sheetId) : path.join(DATA, sheetId);
}

function computeEraOrders(refs) {
  const out = [];
  for (const er of ERA_SPECS) {
    if ((refs || []).some((u) => er.refs.has(u))) out.push(er.order);
  }
  return out.length ? out : [0];
}

function generate(outDir) {
  const group = loadSourceGroup(GROUP);
  const loaded = loadSheetSource(group, SHEET_ID);
  const sheet = loaded.sheet;
  const W = sheet.wording || {};
  const st = loaded.buildSourceIndex([]);
  const dir = resolveSheetDir(SHEET_ID, outDir);
  const genealogy = require(path.join(ROOT, "atlas/render/genealogy.js"));
  const { plateCard } = genealogy;

  const need = (bucket, key) => {
    const val = W[bucket] && W[bucket][key];
    if (!val) throw new Error(`${SHEET_ID}: missing wording.${bucket}.${key}`);
    return val;
  };
  const cap = (key) => need("captions", key);

  const entityById = group.byId.entities;
  const unionById = group.byId.unions;
  const relById = new Map((group.entities.relationships || []).map((r) => [r.id, r]));

  const houses = HOUSE_SPECS.map((h) => ({
    id: h.id,
    name: cap(`house:${h.id}`),
    color: h.color,
    note: cap(`house-note:${h.id}`),
  }));

  const bands = BAND_SPECS.map(({ labelKey, ...b }) => ({
    ...b,
    label: cap(labelKey),
  }));

  const activeIds = sheet.scope.entity_ids.filter((id) => !OMIT_ZERO_TIE.has(id));
  const rawNodes = activeIds.map((id) => {
    const e = entityById.get(id);
    if (!e) throw new Error(`${SHEET_ID}: unknown entity ${id}`);
    const lay = NODE_LAYOUT[id];
    if (!lay) throw new Error(`${SHEET_ID}: missing layout ${id}`);
    const displayName = (W.names && W.names[id]) || curly(e.name);
    const kind = NODE_KIND_OVERRIDE[id] || NODE_KIND_MAP[e.kind] || "person";
    const eraOrders = computeEraOrders(e.refs);
    const base = {
      id: e.id,
      name: displayName,
      epithet: need("epithets", e.id),
      kind,
      house: ENTITY_HOUSE[id] || e.house_id,
      major: Boolean(lay.major ?? e.major),
      ...(lay.solid ? { solid: true } : {}),
      size: lay.size,
      ...(e.aliases && e.aliases.length ? { aliases: e.aliases.map(curly) } : {}),
      eraOrders,
      generation: lay.band,
      locator: curly(e.locator),
      note: curly((W.bios && W.bios[e.id]) || e.role_summary),
      refs: st.refs(e.refs),
      at: lay.at,
    };
    const r = plateCard({ ...base, broad: true });
    return { ...base, w: r.w, h: r.h };
  });
  const nodeById = new Map(rawNodes.map((n) => [n.id, n]));

  const errors = [];
  for (const n of rawNodes) {
    const r = plateCard(n);
    const b = bands[n.generation];
    if (r.x < b.left + 4 || r.x + r.w > b.right - 4 || r.y < b.top + 20 || r.y + r.h > b.bottom - 2) {
      errors.push(`overflow ${n.id} [${round(r.x)}..${round(r.x + r.w)}, ${round(r.y)}..${round(r.y + r.h)}] vs ${b.id} [${b.left}..${b.right}, ${b.top}..${b.bottom}]`);
    }
  }
  for (let i = 0; i < rawNodes.length; i++) {
    const a = plateCard(rawNodes[i]);
    for (let j = i + 1; j < rawNodes.length; j++) {
      const b = plateCard(rawNodes[j]);
      const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
      const oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
      if (ox > -8 && oy > -8) {
        errors.push(`overlap ${rawNodes[i].id} & ${rawNodes[j].id} (${round(ox)}x${round(oy)})`);
      }
    }
  }

  const unions = UNION_SPECS.map((spec) => {
    const u = unionById.get(spec.id);
    if (!u) throw new Error(`${SHEET_ID}: unknown union ${spec.id}`);
    return {
      id: u.id,
      kind: u.kind,
      certainty: u.certainty || "canonical",
      partners: spec.partners || u.partner_ids,
      at: spec.at,
      ...(spec.legs ? { legs: spec.legs } : {}),
      note: curly(u.note),
      locator: curly(u.locator),
      refs: st.refs(u.refs),
    };
  });

  const edges = EDGE_SPECS.map((spec) => {
    const r = relById.get(spec.id);
    if (!r) throw new Error(`${SHEET_ID}: unknown rel ${spec.id}`);
    if (!nodeById.has(r.from_id) || !nodeById.has(r.to_id)) {
      throw new Error(`${SHEET_ID}: missing endpoint ${spec.id}`);
    }
    const customNote = W.captions && W.captions[`edge-note:${spec.id}`];
    const customLabel = W.captions && W.captions[`edge-label:${spec.id}`];
    return {
      from: r.from_id,
      to: r.to_id,
      kind: r.kind,
      certainty: r.certainty || "canonical",
      layer: "structural",
      ...(spec.via ? { via: spec.via } : {}),
      ...(spec.minZoom ? { minZoom: spec.minZoom } : {}),
      ...(spec.pinLabel ? { pinLabel: true } : {}),
      ...(customLabel || r.label ? { label: curly(customLabel || r.label) } : {}),
      note: curly(customNote || r.note),
      locator: curly(r.locator),
      refs: st.refs(r.refs),
    };
  });

  const annotations = [
    {
      at: [30, 238],
      width: 166,
      kind: "note",
      title: cap("ann-strand-title"),
      text: cap("ann-strand-text"),
    },
    {
      at: [1192, 230],
      width: 174,
      kind: "note",
      title: cap("ann-fix-title"),
      text: cap("ann-fix-text"),
    },
    {
      at: [994, 736],
      width: 364,
      kind: "note",
      title: cap("ann-unlinked-title"),
      text: cap("ann-unlinked-text"),
    },
  ];

  const dynEras = ERA_SPECS.map((er) => ({
    id: er.id,
    order: er.order,
    label: cap(`era:${er.id}`),
    dates: cap(`era-date:${er.id}`),
    note: cap(`era-note:${er.id}`),
  }));

  const dynPresets = (sheet.presets || []).map((p) => ({
    id: p.id,
    label: curly(p.label),
    note: curly(p.note),
    mode: p.band_id ? "panel" : p.focus_id ? "cone" : "atlas",
    ...(p.band_id ? { panelId: p.band_id } : {}),
    ...(p.focus_id ? { focusId: p.focus_id } : {}),
    ...(p.direction ? { direction: p.direction } : {}),
    ...(p.depth ? { depth: p.depth } : {}),
  }));

  const geography = {
    chart: "genealogy",
    subtitle: cap("subtitle"),
    cartouche: [700, 34],
    note: cap("plate-note"),
    sources: st.list.map(curly),
    ...(sheet.key_labels ? { keyLabels: sheet.key_labels } : {}),
    keyArrows: true,
    houses,
    bands,
    nodes: rawNodes,
    unions,
    edges,
    annotations,
    dynamic: {
      eras: dynEras,
      lenses: sheet.edge_lenses || ["all", "political", "blood"],
      presets: dynPresets,
    },
  };

  // Exact standard-3 geometry, planarity, rule-clearance, and typography audit.
  const geom = genealogy.prepare({ ...geography, standard: 3 });
  const key = genealogy.plateKey(genealogy.activeLegendItems({ ink: true }, { ...geography, standard: 3 }), houses);
  for (const b of bands) {
    if (b.bottom > key.top - 8) errors.push(`key ${b.id} (${b.bottom} > ${key.top - 8})`);
  }
  const lines = [
    ...geom.unions.flatMap((u) =>
      [...u.partnerSegs, ...u.childSegs].map((s) => ({
        key: u._key,
        own: [...u.partners, ...(u.children || [])],
        name: `union:${u.id}`,
        pts: s.pts,
      })),
    ),
    ...geom.edges
      .filter((e) => (e.minZoom ?? 1) <= 1)
      .map((e) => ({
        key: genealogy.figureOf(e).trunk,
        edge: e,
        own: [e.from, e.to],
        name: `${e.from}->${e.to}`,
        pts: e.pts,
      })),
  ];
  const boxes = [
    ...geom.nodes.map((n) => ({ id: n.id, name: n.name, x: n._rect.x, y: n._rect.y, w: n._rect.w, h: n._rect.h })),
    ...geom.annotations.map((a) => ({ id: a.title, name: a.title, x: a.at[0], y: a.at[1], w: a.width, h: a.h })),
  ];
  const audit = auditLinks(lines, boxes, (a, b) => !!(a.edge && b.edge && genealogy.oneFigure(a.edge, b.edge)));
  for (const s of audit.overlaps) errors.push(`ovl ${s}`);
  for (const s of audit.pierced) errors.push(`prc ${s}`);
  for (const s of audit.crossings) errors.push(`x ${s}`);
  for (const b of geom.bands) if (!b._title.clear) errors.push(`title ${b.id}`);
  for (const e of genealogy.unsigned(geom)) errors.push(`unsig ${e.from}->${e.to}`);
  for (const e of geom.edges) {
    if ((e.minZoom ?? 1) > 1 || !e._sign) continue;
    for (const b of geom.bands) {
      if (e.mid[0] >= b.left && e.mid[0] <= b.right && Math.abs(e.mid[1] - (b.top + 9)) < 16) {
        errors.push(`rule ${e.from}->${e.to} ${b.id} at (${e.mid[0]},${e.mid[1]})`);
      }
    }
  }
  for (const a of geom.annotations) {
    if (a.lines.length > 1 && a.lines.at(-1).trim().split(/\s+/).length < 2) {
      errors.push(`orphan ${a.lines.at(-1)}`);
    }
  }

  // Connected components at zoom 1.
  const adj = new Map(geom.nodes.map((n) => [n.id, new Set()]));
  for (const e of geom.edges.filter((x) => (x.minZoom ?? 1) <= 1)) {
    adj.get(e.from).add(e.to);
    adj.get(e.to).add(e.from);
  }
  for (const u of geom.unions) {
    const members = [...u.partners, ...(u.children || [])];
    for (let i = 1; i < members.length; i++) {
      adj.get(members[0]).add(members[i]);
      adj.get(members[i]).add(members[0]);
    }
  }
  const seen = new Set();
  const islands = [];
  for (const n of geom.nodes) {
    if (seen.has(n.id)) continue;
    const comp = [];
    const stack = [n.id];
    seen.add(n.id);
    while (stack.length) {
      const cur = stack.pop();
      comp.push(cur);
      for (const nxt of adj.get(cur)) {
        if (!seen.has(nxt)) {
          seen.add(nxt);
          stack.push(nxt);
        }
      }
    }
    islands.push(comp);
  }
  islands.sort((a, b) => b.length - a.length);

  if (process.env.ED_REL_DIAG) {
    console.log(`DIAG key.top=${key.top} rows=${key.rows.length} errors=${errors.length} islands=${islands.map((c) => c.length).join("+")}`);
    for (const s of errors) console.log("  ERR:", s);
  } else if (errors.length) {
    throw new Error(`${SHEET_ID}: ${errors.join("; ")}`);
  }

  const places = {
    settlements: {},
    titles: {},
    regions: Object.fromEntries(
      bands.map((b) => [b.label, [b.left, b.top, b.right - b.left, b.bottom - b.top]]),
    ),
  };

  // Build the three canonical guided reading tours from sources/eighty-days/sheets/eighty-days-relations.json.
  const vol = group.byId.volumes.get("around-the-world-in-eighty-days");
  const bSt = loaded.buildSourceIndex([]);
  const TOUR_TINTS = {
    "rel-fogg-circle": "#8c302b",
    "rel-fix-reversal": "#2b6b52",
    "rel-charters-and-rivals": "#94631e",
  };
  const routes = (sheet.tours || []).map((tour) => {
    const visits = tour.stops.map((stop) => {
      const node = nodeById.get(stop.entity_id);
      const ent = entityById.get(stop.entity_id);
      if (!node || !ent) throw new Error(`${SHEET_ID}: unknown tour stop ${stop.entity_id}`);
      const refs = stop.refs?.length ? stop.refs : ent.refs;
      return {
        id: stop.id,
        place: node.name,
        label: cap(`visit-label:${stop.id}`),
        locator: curly(stop.locator || ent.locator),
        note: curly(stop.note),
        refs: bSt.refs(refs),
      };
    });
    const routeRefs = [...new Set(visits.flatMap((v) => v.refs))].sort((a, b) => a - b);
    return {
      name: curly(tour.name),
      ...(tour.major ? { major: true } : {}),
      tint: TOUR_TINTS[tour.id] || "#8c302b",
      note: curly(tour.note),
      refs: routeRefs,
      stops: visits.map((v) => v.place),
      visits,
    };
  });

  const bookDoc = {
    title: vol.title,
    limits: curly(sheet.books[0].limits),
    sources: bSt.list.map(curly),
    routes,
  };

  const mapDoc = {
    version: 1,
    standard: 3,
    tier: sheet.tier || "relations",
    id: sheet.sheet_id,
    name: curly(sheet.name),
    title: curly(sheet.title),
    author: curly(sheet.author),
    category: curly(sheet.category),
    ...(sheet.kind ? { kind: sheet.kind } : {}),
    layout: "dense",
    preview: [14, 14, 1372, 932],
    ...(sheet.companion ? { companion: sheet.companion } : {}),
    geography: "geography.json",
    places: "places.json",
    books: ["book-01.json"],
  };

  tagSheet(group, SHEET_ID, { geography, places, books: [bookDoc] });

  fs.mkdirSync(dir, { recursive: true });
  writeKitJSON(path.join(dir, "map.json"), curlyTree(mapDoc));
  writeKitJSON(path.join(dir, "geography.json"), curlyTree(geography));
  writeKitJSON(path.join(dir, "places.json"), curlyTree(places));
  writeKitJSON(path.join(dir, "book-01.json"), curlyTree(bookDoc));
  fs.writeFileSync(path.join(dir, "STAGE"), "live\n", "utf8");

  const { bytes, limit } = weigh(path.join(dir, "map.json"));
  const restCount = edges.filter((e) => (e.minZoom ?? 1) <= 1).length;
  console.log(
    `Generated ${SHEET_ID} -> ${dir} (${rawNodes.length} nodes, ${restCount}/${edges.length} resting edges, ${unions.length} unions, islands=${islands.map((c) => c.length).join("+")}, ${(bytes / 1024).toFixed(1)}/${(limit / 1024).toFixed(0)} KiB)`,
  );
  return { dir, nodes: rawNodes.length, restingEdges: restCount, totalEdges: edges.length, bytes, limit };
}

if (require.main === module) {
  generate(outBase());
}

module.exports = { generate };
