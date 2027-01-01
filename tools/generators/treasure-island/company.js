// A register of the company. Bearings follow the parties and their dealings,
// with a single drop for the Hawkins family. Text and ties come from the sources.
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
  toldOf,
} = require("../../kit/source");
const { relationshipLayers } = require("../../kit/sheets/genealogy");
const { auditLinks } = require("../../kit/route-links");

const ROOT = path.resolve(__dirname, "../../..");
const DATA = path.join(ROOT, "data");
const GROUP = "treasure-island";
const SHEET_ID = "treasure-island-company";

// The two margin accounts carry the muster, the unnamed and the losses.
const OMIT_SUMMARY_OR_UNNAMED = new Set([
  "alan",
  "john-head-wounded",
  "six-strong-seamen-buried-by-flint",
  "pirate-shot-at-the-loophole",
  "three-surviving-mutineers",
  "loyalist-crew",
  "stockade-garrison",
]);

const HOUSE_SPECS = [
  { id: "house-england-and-sea" },
  { id: "house-loyalists" },
  { id: "house-buccaneers" },
];

// The officers and the Bristol hands have their own bounds. The rising
// brings the lower company together under a second heading for that party.
const BAND_SPECS = [
  { id: "grp-loyalists", left: 38, right: 362, top: 78, bottom: 440, kind: "house" },
  { id: "grp-england-sea", left: 377, right: 945, top: 78, bottom: 253, kind: "realm" },
  { id: "grp-buccaneers", left: 957, right: 1370, top: 78, bottom: 745, kind: "house" },
  { id: "grp-mutineers", faction: "grp-buccaneers", left: 38, right: 945, top: 526, bottom: 745, kind: "house" },
];

const NODE_LAYOUT = {
  "jim-hawkins": { at: [675, 375], band: 0, size: 29, major: true },
  "dr-livesey": { at: [440, 284], band: 0, size: 19, major: true },
  "squire-trelawney": { at: [258, 148], band: 0, size: 21, major: true },
  "captain-smollett": { at: [256, 390], band: 0, size: 20, major: true },
  "tom-redruth": { at: [95, 327], band: 0, size: 15 },
  "john-hunter": { at: [96, 142], band: 0, size: 15 },
  "richard-joyce": { at: [125, 421], band: 0, size: 15 },
  "abraham-gray": { at: [312, 483], band: 0, size: 18, major: true },
  "ben-gunn": { at: [864, 393], band: 0, size: 19, major: true },
  "tom": { at: [510, 483], band: 0, size: 16 },
  "mr-arrow": { at: [445, 199], band: 1, size: 15 },
  "mr-blandly": { at: [434, 140], band: 1, size: 15 },
  "mrs-hawkins": { at: [732, 220], band: 1, size: 16 },
  "mr-hawkins": { at: [616, 220], band: 1, size: 16 },
  "supervisor-dance": { at: [704, 130], band: 1, size: 16 },
  "king-george": { at: [548, 130], band: 1, size: 16 },
  "long-john-silver": { at: [675, 609], band: 2, size: 30, major: true },
  "silvers-wife": { at: [675, 778], band: 2, size: 16 },
  "captain-flint": { at: [1050, 481], band: 2, size: 23, major: true },
  "captain-flint-parrot": { at: [839, 780], band: 2, size: 15 },
  "billy-bones": { at: [1055, 285], band: 2, size: 19, major: true },
  "pew": { at: [1157, 143], band: 2, size: 16 },
  "black-dog": { at: [1131, 364], band: 2, size: 16 },
  "israel-hands": { at: [884, 656], band: 2, size: 19, major: true },
  "job-anderson": { at: [207, 650], band: 2, size: 17, major: true },
  "george-merry": { at: [421, 624], band: 2, size: 17, major: true },
  "tom-morgan": { at: [1287, 468], band: 2, size: 16 },
  "dick-johnson": { at: [455, 716], band: 2, size: 15 },
  "obrien": { at: [1068, 704], band: 2, size: 16 },
  "allardyce": { at: [1182, 529], band: 2, size: 16 },
  "mutineer-shot-on-deck": { at: [148, 716], band: 2, size: 15 },
  "faithful-party": { at: [450, 390], band: 0, size: 20, major: true },
  "mutineers": { at: [125, 580], band: 2, size: 23, major: true },
  "flints-crew": { at: [1030, 183], band: 2, size: 15 },
  "hispaniola-crew": { at: [145, 483], band: 1, size: 15 },
  "pews-buccaneers": { at: [1303, 144], band: 2, size: 15 },
  "six-forecastle-mutineers": { at: [345, 580], band: 2, size: 16 },
  "ben-gunns-messmates": { at: [864, 225], band: 1, size: 15 },
  "revenue-officers": { at: [866, 130], band: 1, size: 15 },
};

const UNION_SPECS = [
  {
    id: "mrs-hawkins-mr-hawkins",
    partners: ["mr-hawkins", "mrs-hawkins"],
    children: ["jim-hawkins"],
    at: [675, 220],
    drops: [[[675, 264]]],
  },
  {
    id: "long-john-silver-silvers-wife",
    partners: ["long-john-silver", "silvers-wife"],
    at: [675, 717],
    legs: [[[675, 667]], [[675, 747]]],
  },
];

// Show the double dealings and changes of command with the offices.
const EDGE_SPECS = [
  { id: "rel-supervisor-dance-king-george-service" },
  { id: "rel-supervisor-dance-revenue-officers-command" },
  { id: "rel-mr-blandly-squire-trelawney-bond" },
  { id: "rel-mr-arrow-squire-trelawney-bond" },
  { id: "rel-dr-livesey-mr-hawkins-dealing" },
  { id: "rel-ben-gunns-messmates-ben-gunn-betrayal" },
  { id: "rel-captain-smollett-hispaniola-crew-command" },
  { id: "rel-tom-redruth-squire-trelawney-service", via: [[216, 222]] },
  { id: "rel-john-hunter-squire-trelawney-service" },
  { id: "rel-richard-joyce-squire-trelawney-service", via: [[232, 232]] },
  { id: "rel-captain-smollett-squire-trelawney-service" },
  { id: "rel-dr-livesey-squire-trelawney-bond", via: [[318, 202]] },
  { id: "rel-dr-livesey-faithful-party-bond" },
  { id: "rel-captain-smollett-faithful-party-command" },
  { id: "rel-captain-smollett-abraham-gray-command" },
  { id: "rel-abraham-gray-faithful-party-bond" },
  { id: "rel-jim-hawkins-faithful-party-bond" },
  { id: "rel-ben-gunn-jim-hawkins-dealing" },
  { id: "rel-job-anderson-captain-smollett-enmity" },
  { id: "rel-abraham-gray-job-anderson-killing" },
  { id: "rel-six-forecastle-mutineers-abraham-gray-enmity" },
  { id: "rel-faithful-party-george-merry-enmity" },
  { id: "rel-long-john-silver-tom-killing" },
  { id: "rel-jim-hawkins-long-john-silver-oath" },
  { id: "rel-ben-gunn-long-john-silver-rescue" },
  { id: "rel-ben-gunn-captain-flint-service" },
  { id: "rel-dr-livesey-billy-bones-enmity", minZoom: 2.4 },
  { id: "rel-squire-trelawney-mutineer-shot-on-deck-2", via: [[148, 180], [30, 233], [30, 716]] },
  { id: "rel-job-anderson-mutineers-command" },
  { id: "rel-long-john-silver-mutineers-command", via: [[464, 675], [165, 684], [114, 650]] },
  { id: "rel-long-john-silver-george-merry-killing" },
  { id: "rel-dick-johnson-long-john-silver-sworn" },
  { id: "rel-long-john-silver-captain-flint-service" },
  { id: "rel-long-john-silver-captain-flint-parrot" },
  { id: "rel-long-john-silver-israel-hands-command" },
  { id: "rel-israel-hands-captain-flint-service" },
  { id: "rel-israel-hands-obrien-killing" },
  { id: "rel-captain-flint-allardyce-killing" },
  { id: "rel-allardyce-tom-morgan-dealing" },
  { id: "rel-black-dog-tom-morgan-dealing" },
  { id: "rel-billy-bones-captain-flint-service" },
  { id: "rel-billy-bones-flints-crew-enmity" },
  { id: "rel-black-dog-billy-bones-enmity" },
  { id: "rel-pew-billy-bones-enmity" },
  { id: "rel-black-dog-pew-bond" },
  { id: "rel-pews-buccaneers-pew-betrayal" },
  { id: "rel-captain-smollett-squire-trelawney-command", minZoom: 2.4 },
  { id: "rel-long-john-silver-hispaniola-crew-command", minZoom: 2.4, via: [[521, 590], [368, 516], [154, 516]] },
  { id: "rel-long-john-silver-captain-smollett-service", minZoom: 2.4, via: [[535, 580], [362, 434], [298, 422]] },
  { id: "rel-long-john-silver-squire-trelawney-enmity", minZoom: 2.4, via: [[580, 554], [532, 333], [335, 325], [301, 276]] },
  { id: "rel-long-john-silver-jim-hawkins-dealing", minZoom: 2.4 },
  { id: "rel-dr-livesey-long-john-silver-dealing", minZoom: 2.4, via: [[460, 302], [568, 307], [615, 523]] },
  { id: "rel-jim-hawkins-israel-hands-killing", minZoom: 2.4, via: [[720, 430], [855, 593]] },
  { id: "rel-jim-hawkins-israel-hands-dealing", minZoom: 2.4, via: [[741, 428], [883, 582]] },
  { id: "rel-george-merry-long-john-silver-enmity", minZoom: 2.4 },
  { id: "rel-long-john-silver-dick-johnson-command", minZoom: 2.4 },
  { id: "rel-israel-hands-long-john-silver-friend", minZoom: 2.4 },
  { id: "rel-obrien-israel-hands-bond", minZoom: 2.4 },
  { id: "rel-pew-pews-buccaneers-command", minZoom: 2.4 },
  { id: "rel-dr-livesey-billy-bones-rescue", minZoom: 2.4 },
  { id: "rel-revenue-officers-pew-killing" },
  { id: "rel-long-john-silver-squire-trelawney-service", minZoom: 2.4, via: [[595, 542], [550, 318], [338, 311], [314, 270]] },
  { id: "rel-mutineers-richard-joyce-killing", minZoom: 2.4, via: [[70, 546], [69, 502], [68, 457]] },
  { id: "rel-mutineers-tom-redruth-killing", minZoom: 2.4, via: [[56, 546], [56, 374], [95, 367]] },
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
  group: "group",
  faction: "group",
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
    note: cap(`house-note:${h.id}`),
  }));

  const bands = BAND_SPECS.map((b) => ({
    ...b,
    bounded: true,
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
    return {
      id: e.id,
      name: displayName,
      epithet: need("epithets", e.id),
      kind,
      house: e.house_id,
      major: Boolean(lay.major),
      faction: bands[lay.band].id,
      size: lay.size,
      ...(e.aliases && e.aliases.length ? { aliases: e.aliases.map(curly) } : {}),
      eraOrders,
      generation: lay.band,
      locator: curly(e.locator),
      note: curly(W.roles?.[e.id] || e.role_summary),
      refs: st.refs(e.refs),
      at: lay.at,
    };
  });
  const nodeById = new Map(rawNodes.map((n) => [n.id, n]));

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
      id: r.id,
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
      at: [1044, 766],
      width: 314,
      kind: "note",
      title: cap("ann-flint-dead-title"),
      text: cap("ann-flint-dead-text"),
    },
    {
      at: [42, 766],
      width: 314,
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
    cartouche: [700, 40],
    note: cap("plate-note"),
    sources: st.list.map(curly),
    ...(sheet.key_labels ? { keyLabels: sheet.key_labels } : {}),
    keyArrows: true,
    houses,
    bands,
    nodes: rawNodes,
    unions,
    edges,
    ...relationshipLayers(sheet.plate, {
      service: { kind: "route", dash: [12, 3] },
      losses: { kind: "front", dash: [2, 3] },
    }),
    annotations,
    dynamic: {
      eras: dynEras,
      lenses: ["all", "political", "blood"],
      presets: dynPresets,
    },
  };

  // Check the same lettering and bearings the two painters use.
  const errors = [];
  const plate = { ...geography, standard: 4 };
  const geom = genealogy.prepare(plate);
  const key = genealogy.plateKey(genealogy.activeLegendItems({ ink: true }, plate), [], 14.5);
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
    ...geom.edges.map((e) => ({ key: e.id, edge: e, own: [e.from, e.to], name: e.id, pts: e.pts })),
  ];
  const boxes = [
    ...geom.nodes.map((n) => ({ id: n.id, name: n.name, x: n._rect.x, y: n._rect.y, w: n._rect.w, h: n._rect.h })),
    ...geom.annotations.map((a) => ({ id: a.title, name: a.title, x: a.at[0], y: a.at[1], w: a.width, h: a.h })),
  ];
  for (const [i, a] of boxes.entries()) {
    if (a.x < 20 || a.x + a.w > 1380 || a.y < 98 || a.y + a.h > key.top - 8) errors.push(`margin ${a.name}`);
    for (const b of boxes.slice(i + 1)) {
      const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
      const oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
      if (ox > -8 && oy > -8) errors.push(`overlap ${a.name} & ${b.name} (${round(ox)}x${round(oy)})`);
    }
  }
  for (const zoom of [1, 2.4, 6]) {
    const shown = lines.filter(line => (line.edge?.minZoom ?? 1) <= zoom);
    const audit = auditLinks(shown, boxes);
    for (const s of audit.overlaps) errors.push(`overlap ${s}`);
    for (const s of audit.pierced) errors.push(`pierced ${s}`);
    if (zoom === 1) for (const s of audit.crossings) errors.push(`crossing ${s}`);
  }
  const accounts = genealogy.placeEvidence(geom);
  for (const tie of [...geom.edges, ...geom.unions]) {
    if (!accounts.has(tie)) errors.push(`no room for ${tie.id}`);
  }
  for (const b of geom.bands) if (!b._title.clear) errors.push(`title ${b.id}`);
  for (const e of genealogy.unsigned(geom)) errors.push(`unsig ${e.from}->${e.to}`);
  for (const e of geom.edges) {
    if ((e.minZoom ?? 1) > 1 || !e._sign) continue;
    for (const { _title: t } of geom.bands) {
      if (e.mid[0] >= t.x - 9 && e.mid[0] <= t.x + t.w + 9 && Math.abs(e.mid[1] - t.y) < 16) {
        errors.push(`rule ${e.from}->${e.to} ${t.words} at (${e.mid[0]},${e.mid[1]})`);
      }
    }
  }
  for (const line of lines) {
    if (line.pts.some(([, y]) => y < 98)) errors.push(`title ${line.name}`);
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

  if (islands.length !== 1) errors.push("disconnected company");
  if (errors.length) {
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
    standard: 4,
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

  // The last three are recorded together. Cite the ambush and the account
  // of their marooning wherever a name includes that fate.
  const ambush = group.byId.events.get("ti-mutiny-at-the-empty-pit-broken-by-lo");
  const survivors = entityById.get("three-surviving-mutineers");
  for (const id of ["tom-morgan", "dick-johnson", "mutineers"]) {
    const node = nodeById.get(id);
    const records = [entityById.get(id), ambush, survivors];
    const refs = records.flatMap(r => r.refs);
    node.refs = st.refs(refs);
    node.locator = [...new Set(records.flatMap(r => r.locator.split("; ")))].join("; ");
    node.told = toldOf(group, { refs });
  }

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
