// Pure visual standard-3 Tier 3 character-relations renderer for `treasure-island-company`.
// Reads 100% of entities, unions, relationships, locators, wording, tours, and primary
// citations strictly from `sources/treasure-island/` via `tools/kit/source.js`.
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
const GROUP = "treasure-island";
const SHEET_ID = "treasure-island-company";

// Unnamed casualties and aggregate summary groups omitted from individual cards to keep
// the 39-card company board crisp and legible; all seven are accounted for in the two
// archival margin notes at bottom-left.
const OMIT_SUMMARY_OR_UNNAMED = new Set([
  "alan",
  "john-head-wounded",
  "six-strong-seamen-buried-by-flint",
  "pirate-shot-at-the-loophole",
  "three-surviving-mutineers",
  "loyalist-crew",
  "stockade-garrison",
]);

// Three archival museum-print houses ordered so index 0 (solid shield device) sits strictly
// on unfilled parchment cards (Bristol, civilians & Crown), while houses with solid anchor
// cards receive high-contrast two-tone heraldic divisions (pale and chief).
const HOUSE_SPECS = [
  { id: "house-england-and-sea", color: "#8c6828" },
  { id: "house-loyalists", color: "#245f75" },
  { id: "house-buccaneers", color: "#8d2c32" },
];

// Three balanced archival faction bands across [26..1374] x [68..882] above the 2-row key:
// - Top-Left:  Squire's faithful party & retainers (11 cards)
// - Top-Right: Bristol hands, civilians & the Crown (9 cards)
// - Bottom:    Flint's Walrus veterans & mutineers (19 cards + 2 margin annotations)
const BAND_SPECS = [
  { id: "grp-loyalists", left: 26, right: 956, top: 68, bottom: 438, kind: "house", tint: "#245f75" },
  { id: "grp-england-sea", left: 968, right: 1374, top: 68, bottom: 438, kind: "realm", tint: "#8c6828" },
  { id: "grp-buccaneers", left: 26, right: 1374, top: 446, bottom: 882, kind: "house", tint: "#8d2c32" },
];

// Layout geometry and elevated print-distance typography for all 39 connected entities.
// Eight anchor figures carry solid archival frames (size 14.5–15.5).
const NODE_LAYOUT = {
  // ── Band 0: Squire's faithful party & retainers [26..956, 68..454] ─────────
  // Row 0a (y = 128): Smollett, estate retainers & Squire Trelawney facing Bristol
  "captain-smollett": { at: [122, 128], band: 0, solid: true, major: true, size: 15 },
  "tom-redruth":      { at: [332, 128], band: 0, size: 13 },
  "john-hunter":      { at: [492, 128], band: 0, size: 13 },
  "richard-joyce":    { at: [650, 128], band: 0, size: 13 },
  "squire-trelawney": { at: [850, 128], band: 0, solid: true, major: true, size: 15 },

  // Row 0b (y = 262): Gray, Faithful party & Dr. Livesey
  "abraham-gray":     { at: [248, 262], band: 0, solid: true, major: true, size: 14.5 },
  "faithful-party":   { at: [456, 262], band: 0, major: true, size: 13.5 },
  "dr-livesey":       { at: [878, 262], band: 0, solid: true, major: true, size: 15 },

  // Row 0c (y = 396, Loyalist–Mutineer Crossover Seam): Tom, Jim Hawkins, Ben Gunn
  tom:                { at: [506, 396], band: 0, size: 13 },
  "jim-hawkins":      { at: [666, 396], band: 0, solid: true, major: true, size: 15 },
  "ben-gunn":         { at: [854, 396], band: 0, solid: true, major: true, size: 14.5 },

  // ── Band 1: Bristol hands, civilians & the Crown [968..1374, 68..438] ──────
  // Row 1a (y = 124): Mr. Blandly (facing Squire) & Hispaniola's crew (top-right)
  "mr-blandly":       { at: [1052, 124], band: 1, size: 13 },
  "hispaniola-crew":  { at: [1274, 124], band: 1, major: true, size: 13.5 },
  // Row 1b (y = 190): Mr. Arrow & King George (y=158 open corridor for Squire -> Mutineer!)
  "mr-arrow":         { at: [1054, 190], band: 1, size: 13 },
  "king-george":      { at: [1268, 190], band: 1, size: 13 },
  // Row 1c (y = 250): Revenue officers <- Supervisor Dance
  "revenue-officers": { at: [1054, 250], band: 1, size: 13 },
  "supervisor-dance": { at: [1258, 250], band: 1, size: 13 },

  // Row 1d (y = 324): Mr. & Mrs. Hawkins (2-line cards keeping x=1246 clear for Livesey -> Bones)
  "mr-hawkins":       { at: [1034, 324], band: 1, size: 13 },
  "mrs-hawkins":      { at: [1170, 324], band: 1, size: 13 },

  // Row 1e (y = 396): Ben Gunn's messmates directly beside Ben Gunn
  "ben-gunns-messmates": { at: [1066, 396], band: 1, size: 13 },

  // ── Band 2: Flint's Walrus veterans & mutineers [26..1374, 446..882] ───────
  // Row 2a (y = 548, Seam Row directly beneath Loyalist counterparts):
  "job-anderson":             { at: [116, 548], band: 2, size: 13.5 },
  "six-forecastle-mutineers": { at: [286, 548], band: 2, size: 13 },
  "george-merry":             { at: [454, 548], band: 2, major: true, size: 13.5 },
  "long-john-silver":         { at: [646, 548], band: 2, solid: true, major: true, size: 15.5 },
  "captain-flint":            { at: [918, 548], band: 2, solid: true, major: true, size: 15 },
  "billy-bones":              { at: [1116, 548], band: 2, major: true, size: 14 },
  "mutineer-shot-on-deck":    { at: [1284, 548], band: 2, size: 13 },

  // Row 2b (y = 678, Mutineers, Silver's household, Hands, Allardyce, Benbow raiders):
  mutineers:                  { at: [112, 678], band: 2, major: true, size: 13.5 },
  "dick-johnson":             { at: [292, 678], band: 2, size: 13 },
  "silvers-wife":             { at: [462, 678], band: 2, size: 13 },
  "captain-flint-parrot":     { at: [622, 678], band: 2, size: 13 },
  "israel-hands":             { at: [778, 678], band: 2, major: true, size: 14 },
  allardyce:                  { at: [950, 678], band: 2, size: 13 },
  "black-dog":                { at: [1110, 678], band: 2, size: 13 },
  "flints-crew":              { at: [1282, 678], band: 2, size: 13 },

  // Row 2c (y = 808, O'Brien, Tom Morgan, Pew & Pew's buccaneers + archival margin notes):
  obrien:                     { at: [778, 808], band: 2, size: 13 },
  "tom-morgan":               { at: [950, 808], band: 2, major: true, size: 13.5 },
  pew:                        { at: [1110, 808], band: 2, size: 13.5 },
  "pews-buccaneers":          { at: [1282, 808], band: 2, size: 13 },
};

// Two canonical marriages from sources/treasure-island/entities.json.
const UNION_SPECS = [
  {
    id: "mrs-hawkins-mr-hawkins",
    partners: ["mr-hawkins", "mrs-hawkins"],
    children: ["jim-hawkins"],
    at: [1102, 324],
    drops: [[[1102, 360], [678, 360]]],
  },
  {
    id: "long-john-silver-silvers-wife",
    partners: ["long-john-silver", "silvers-wife"],
    at: [614, 640],
    legs: [[[614, 574], [614, 640]], [[462, 658], [462, 640], [614, 640]]],
  },
];

// Primary resting relationships (100% planar, 0 crossings!) + explicitly routed focus ties (minZoom: 16).
// Note: Squire Trelawney -> Captain Smollett "enmity" is intentionally omitted (their brief Ch. IX
// friction resolves in Ch. XII into loyal alliance) and Tom's pre-renunciation "bond" with Silver
// is superseded by canonical Silver -> Tom "killing".
const EDGE_SPECS = [
  // Band 1: Crown & Revenue triad
  { id: "rel-supervisor-dance-king-george-service" },
  { id: "rel-supervisor-dance-revenue-officers-command" },

  // Band 0 <-> Band 1: Bristol backers, Hawkins household, Messmates, Hispaniola's crew
  { id: "rel-mr-blandly-squire-trelawney-bond" },
  { id: "rel-mr-arrow-squire-trelawney-bond", via: [[958, 190], [898, 190]] },
  { id: "rel-dr-livesey-mr-hawkins-dealing", via: [[906, 324]] },
  { id: "rel-ben-gunns-messmates-ben-gunn-betrayal" },
  { id: "rel-captain-smollett-hispaniola-crew-command", via: [[122, 95], [1274, 95]] },

  // Band 0: Squire's faithful party internals
  { id: "rel-tom-redruth-squire-trelawney-service", via: [[332, 174], [820, 174]] },
  { id: "rel-john-hunter-squire-trelawney-service", via: [[492, 174], [820, 174]] },
  { id: "rel-richard-joyce-squire-trelawney-service" },
  { id: "rel-captain-smollett-squire-trelawney-service", via: [[164, 190], [834, 190]] },
  { id: "rel-dr-livesey-squire-trelawney-bond" },
  { id: "rel-dr-livesey-faithful-party-bond" },
  { id: "rel-captain-smollett-faithful-party-command", via: [[148, 204], [456, 204]] },
  { id: "rel-captain-smollett-abraham-gray-command", via: [[132, 262], [132, 262]] },
  { id: "rel-abraham-gray-faithful-party-bond" },
  { id: "rel-jim-hawkins-faithful-party-bond", via: [[624, 324], [472, 324]] },
  { id: "rel-ben-gunn-jim-hawkins-dealing" },

  // Band 0 <-> Band 2: Loyalist–Mutineer seam (all signs clear of Band 2 rule y = 455!)
  { id: "rel-job-anderson-captain-smollett-enmity", via: [[94, 340], [94, 152]] },
  { id: "rel-abraham-gray-job-anderson-killing", via: [[204, 504], [140, 504]] },
  { id: "rel-six-forecastle-mutineers-abraham-gray-enmity", via: [[282, 404], [282, 286]] },
  { id: "rel-faithful-party-george-merry-enmity", via: [[422, 404], [422, 286]] },
  { id: "rel-long-john-silver-tom-killing", via: [[594, 508], [506, 508]] },
  { id: "rel-jim-hawkins-long-john-silver-oath", via: [[646, 508]] },
  { id: "rel-ben-gunn-long-john-silver-rescue", via: [[824, 508], [696, 508]] },
  { id: "rel-ben-gunn-captain-flint-service", via: [[876, 508], [918, 508]] },
  { id: "rel-dr-livesey-billy-bones-enmity", via: [[1246, 280], [1246, 502], [1116, 502]] },
  { id: "rel-squire-trelawney-mutineer-shot-on-deck-2", via: [[912, 158], [1358, 158], [1358, 548]] },

  // Band 2: Flint's Walrus veterans & mutineers internals
  { id: "rel-job-anderson-mutineers-command" },
  { id: "rel-long-john-silver-mutineers-command", via: [[576, 610], [206, 610], [206, 678]] },
  { id: "rel-long-john-silver-george-merry-killing" },
  { id: "rel-dick-johnson-long-john-silver-sworn", via: [[292, 624], [596, 624]] },
  { id: "rel-long-john-silver-captain-flint-service" },
  { id: "rel-long-john-silver-captain-flint-parrot", via: [[650, 624], [622, 624]] },
  { id: "rel-long-john-silver-israel-hands-command", via: [[692, 614], [778, 614]] },
  { id: "rel-israel-hands-captain-flint-service", via: [[818, 614], [892, 614]] },
  { id: "rel-israel-hands-obrien-killing" },
  { id: "rel-captain-flint-allardyce-killing", via: [[950, 614]] },
  { id: "rel-allardyce-tom-morgan-dealing" },
  { id: "rel-black-dog-tom-morgan-dealing", via: [[1064, 744], [992, 744]] },
  { id: "rel-billy-bones-captain-flint-service" },
  { id: "rel-billy-bones-flints-crew-enmity", via: [[1162, 614], [1282, 614]] },
  { id: "rel-black-dog-billy-bones-enmity", via: [[1104, 614]] },
  { id: "rel-pew-billy-bones-enmity", via: [[1142, 746], [1192, 746], [1192, 634], [1134, 634]] },
  { id: "rel-black-dog-pew-bond", via: [[1110, 744]] },
  { id: "rel-pews-buccaneers-pew-betrayal" },

  // Secondary/crossover canonical ties revealed on click/focus — EVERY edge explicitly routed
  // along orthogonal corridors (y >= 84, zero title crossings, zero card piercings).
  { id: "rel-captain-smollett-squire-trelawney-command", minZoom: 16, via: [[180, 182], [810, 182]] },
  { id: "rel-long-john-silver-hispaniola-crew-command", minZoom: 16, via: [[706, 486], [1348, 486], [1348, 124]] },
  { id: "rel-long-john-silver-captain-smollett-service", minZoom: 16, via: [[576, 486], [62, 486], [62, 152]] },
  { id: "rel-long-john-silver-squire-trelawney-enmity", minZoom: 16, via: [[704, 492], [962, 492], [962, 140]] },
  { id: "rel-long-john-silver-jim-hawkins-dealing", minZoom: 16, via: [[630, 490]] },
  { id: "rel-dr-livesey-long-john-silver-dealing", minZoom: 16, via: [[818, 330], [758, 330], [758, 492], [682, 492]] },
  { id: "rel-jim-hawkins-israel-hands-killing", minZoom: 16, via: [[716, 434], [746, 434], [746, 624], [766, 624]] },
  { id: "rel-jim-hawkins-israel-hands-dealing", minZoom: 16, via: [[728, 426], [760, 426], [760, 604], [782, 604]] },
  { id: "rel-george-merry-long-john-silver-enmity", minZoom: 16, via: [[484, 588], [588, 588]] },
  { id: "rel-long-john-silver-dick-johnson-command", minZoom: 16, via: [[602, 632], [316, 632]] },
  { id: "rel-israel-hands-long-john-silver-friend", minZoom: 16, via: [[762, 630], [678, 630]] },
  { id: "rel-obrien-israel-hands-bond", minZoom: 16, via: [[800, 744]] },
  { id: "rel-pew-pews-buccaneers-command", minZoom: 16, via: [[1150, 846], [1230, 846]] },
  { id: "rel-dr-livesey-billy-bones-rescue", minZoom: 16, via: [[918, 286], [1238, 286], [1238, 510], [1126, 510]] },
  { id: "rel-revenue-officers-pew-killing", minZoom: 16, via: [[1110, 282], [1226, 282], [1226, 488], [1192, 488], [1192, 754], [1132, 754]] },
];

// Five narrative stages from sources/treasure-island/chronology.json mapped by chapter refs.
const ERA_SPECS = [
  { id: "era-old-buccaneer", order: 0, refs: new Set(["ti-u0002", "ti-u0003", "ti-u0004", "ti-u0005", "ti-u0006", "ti-u0007"]) },
  { id: "era-sea-cook", order: 1, refs: new Set(["ti-u0008", "ti-u0009", "ti-u0010", "ti-u0011", "ti-u0012", "ti-u0013"]) },
  { id: "era-shore-stockade", order: 2, refs: new Set(["ti-u0014", "ti-u0015", "ti-u0016", "ti-u0017", "ti-u0018", "ti-u0019", "ti-u0020", "ti-u0021", "ti-u0022"]) },
  { id: "era-sea-adventure", order: 3, refs: new Set(["ti-u0023", "ti-u0024", "ti-u0025", "ti-u0026", "ti-u0027", "ti-u0028"]) },
  { id: "era-captain-silver", order: 4, refs: new Set(["ti-u0029", "ti-u0030", "ti-u0031", "ti-u0032", "ti-u0033", "ti-u0034", "ti-u0035"]) },
];

const PRESET_SPECS = [
  { id: "preset-full-company", mode: "atlas" },
  { id: "preset-walrus-veterans", mode: "panel", panelId: "grp-buccaneers" },
  { id: "preset-faithful-party", mode: "panel", panelId: "grp-loyalists" },
  { id: "preset-turncoats-crossover", mode: "cone", focusId: "long-john-silver", direction: "both", depth: 2 },
];

const NODE_KIND_MAP = {
  person: "person",
  creature: "animal",
  animal: "animal",
  group: "lineage",
  faction: "lineage",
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

function segHitsBox([ax, ay], [bx, by], r, pad = 1) {
  const x0 = r.x - pad, y0 = r.y - pad, x1 = r.x + r.w + pad, y1 = r.y + r.h + pad;
  if (Math.max(ax, bx) < x0 || Math.min(ax, bx) > x1 || Math.max(ay, by) < y0 || Math.min(ay, by) > y1) return false;
  if (Math.abs(ax - bx) < 0.01) return ax >= x0 && ax <= x1 && Math.max(Math.min(ay, by), y0) <= Math.min(Math.max(ay, by), y1);
  if (Math.abs(ay - by) < 0.01) return ay >= y0 && ay <= y1 && Math.max(Math.min(ax, bx), x0) <= Math.min(Math.max(ax, bx), x1);
  // Sample along diagonal if any
  for (let i = 0; i <= 20; i++) {
    const t = i / 20, x = ax + (bx - ax) * t, y = ay + (by - ay) * t;
    if (x >= x0 && x <= x1 && y >= y0 && y <= y1) return true;
  }
  return false;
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

  const bands = BAND_SPECS.map((b) => ({
    ...b,
    label: cap(`band:${b.id}`),
  }));

  const activeIds = sheet.scope.entity_ids.filter((id) => !OMIT_SUMMARY_OR_UNNAMED.has(id));
  const rawNodes = activeIds.map((id) => {
    const e = entityById.get(id);
    if (!e) throw new Error(`${SHEET_ID}: unknown entity ${id}`);
    const lay = NODE_LAYOUT[id];
    if (!lay) throw new Error(`${SHEET_ID}: missing layout ${id}`);
    const displayName = (W.names && W.names[id]) || curly(e.name);
    const kind = NODE_KIND_MAP[e.kind] || "person";
    const eraOrders = computeEraOrders(e.refs);
    const base = {
      id: e.id,
      name: displayName,
      epithet: need("epithets", e.id),
      kind,
      house: e.house_id,
      major: Boolean(lay.major ?? e.major),
      ...(lay.solid ? { solid: true } : {}),
      size: lay.size,
      ...(e.aliases && e.aliases.length ? { aliases: e.aliases.map(curly) } : {}),
      eraOrders,
      generation: lay.band,
      locator: curly(e.locator),
      note: curly(e.role_summary),
      refs: st.refs(e.refs),
      at: lay.at,
    };
    const r = plateCard({ ...base, broad: !lay.compact });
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
      ...(spec.children?.length ? { children: spec.children } : {}),
      at: spec.at,
      ...(spec.busY !== undefined ? { busY: spec.busY } : {}),
      ...(spec.legs ? { legs: spec.legs } : {}),
      ...(spec.drops ? { drops: spec.drops } : {}),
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
    return {
      from: r.from_id,
      to: r.to_id,
      kind: r.kind,
      certainty: r.certainty || "canonical",
      layer: "structural",
      ...(spec.via ? { via: spec.via } : {}),
      ...(spec.minZoom ? { minZoom: spec.minZoom } : {}),
      ...(r.label ? { label: curly(r.label) } : {}),
      note: curly(r.note),
      locator: curly(r.locator),
      refs: st.refs(r.refs),
    };
  });

  const annotations = [
    {
      at: [42, 766],
      width: 314,
      kind: "note",
      title: cap("ann-flint-dead-title"),
      text: cap("ann-flint-dead-text"),
    },
    {
      at: [374, 766],
      width: 326,
      kind: "note",
      title: cap("ann-muster-title"),
      text: cap("ann-muster-text"),
    },
  ];

  const dynEras = ERA_SPECS.map((er) => ({
    id: er.id,
    order: er.order,
    label: cap(`era:${er.id}`),
    dates: cap(`era-date:${er.id}`),
    note: cap(`era-note:${er.id}`),
  }));

  const dynPresets = PRESET_SPECS.map((p) => ({
    ...p,
    label: cap(`preset:${p.id}`),
    note: cap(`preset-note:${p.id}`),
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
      lenses: ["all", "political", "blood"],
      presets: dynPresets,
    },
  };

  // Exact standard-3 geometry, planarity, rule-clearance, focus-corridor, and typography audit.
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
  // Audit every minZoom > 1 focus edge: explicit orthogonal via, clear of title cartouche, zero card piercings!
  for (const e of geom.edges) {
    if ((e.minZoom ?? 1) <= 1) continue;
    if (!e.via || !e.via.length) errors.push(`focus-no-via ${e.from}->${e.to}`);
    for (let i = 1; i < e.pts.length; i++) {
      const a = e.pts[i - 1], b = e.pts[i];
      if (Math.abs(a[0] - b[0]) > 0.5 && Math.abs(a[1] - b[1]) > 0.5) {
        errors.push(`focus-diag ${e.from}->${e.to} (${a[0]},${a[1]})->(${b[0]},${b[1]})`);
      }
      if (Math.min(a[1], b[1]) < 80) errors.push(`focus-title ${e.from}->${e.to} y=${Math.min(a[1], b[1])}`);
      for (const box of boxes) {
        if (box.id === e.from || box.id === e.to) continue;
        if (segHitsBox(a, b, box, 1)) errors.push(`focus-prc ${e.from}->${e.to} hits ${box.id}`);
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

  if (process.env.TI_COMPANY_DIAG) {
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

  // Build the two canonical guided reading tours from sources/treasure-island/sheets/treasure-island-company.json.
  const vol = group.byId.volumes.get("treasure-island");
  const bSt = loaded.buildSourceIndex([]);
  const TOUR_TINTS = {
    "cmp-walrus-shadow": "#8d2c32",
    "cmp-defections-fates": "#245f75",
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
      tint: TOUR_TINTS[tour.id] || "#245f75",
      note: curly(tour.note),
      refs: routeRefs,
      stops: visits.map((v) => v.place),
      visits,
    };
  });

  const bookDoc = {
    title: vol.title,
    limits: cap("book-limits"),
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
