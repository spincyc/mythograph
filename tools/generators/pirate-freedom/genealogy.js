// Sheet 2: pirate-freedom-genealogy (Cast, Kinship, Masks & Command) — Pure Visual Renderer.
// Loads all 46 cast figures, aliases, forms, houses, unions, 62 relationships, reading eras,
// presets, annotations copy, vignette metadata, and guide tours strictly from sources/pirate-freedom/.
// Holds only palettes, 5 horizontal band boxes, card coordinates/widths, edge corridors, SVG vignettes,
// and exact rendered anti-piercing / zero-crossing assertions.
"use strict";

const path = require("path");
const { round } = require("../../kit/shapes");
const { weigh } = require("../../kit/write");
const {
  ROOT,
  DATA,
  loadPirateFreedomSheet,
  scopeFilter,
  writeJSON,
  writeStage,
  resolveSheetDir,
  sheetTours,
} = require("./common");
const { tagSheet } = require("../../kit/source");

const HOUSE_COLOR = {
  parish: "#9c3543",
  coruna: "#2b7a57",
  crew: "#286d8a",
  fleet: "#b57d18",
};

const BAND_BOX = {
  parish: { left: 20, right: 1380, top: 66, bottom: 192 },
  rivals: { left: 20, right: 1380, top: 198, bottom: 342 },
  spine: { left: 20, right: 1380, top: 348, bottom: 522 },
  crew: { left: 20, right: 1380, top: 528, bottom: 710 },
  outer: { left: 20, right: 1380, top: 716, bottom: 900 },
};

const NODE_LAYOUT = {
  // Band 1 (y = 144)
  valentin: { at: [78, 144], generation: 0 },
  melind: { at: [192, 144], generation: 0 },
  gagne: { at: [314, 144], generation: 0 },
  luis: { at: [480, 144], generation: 0 },
  patrizio: { at: [604, 144], generation: 0 },
  penitent: { at: [724, 144], generation: 0 },
  wahl: { at: [844, 144], generation: 0 },
  scully: { at: [962, 144], generation: 0 },
  houdek: { at: [1096, 144], generation: 0 },
  phil: { at: [1228, 144], generation: 0 },
  // Band 2 (y = 282)
  lesage: { at: [106, 282], generation: 1, solid: true, size: 14, w: 144 },
  dad: { at: [256, 282], generation: 1 },
  abbot: { at: [388, 282], generation: 1 },
  yancy: { at: [502, 282], generation: 1 },
  ignacio: { at: [936, 282], generation: 1, solid: true, size: 14, w: 144 },
  senor: { at: [1076, 282], generation: 1 },
  // Band 3 (y = 438)
  harker: { at: [80, 438], generation: 2 },
  burt: { at: [224, 438], generation: 2, solid: true, size: 14, w: 156 },
  dobkin: { at: [374, 438], generation: 2 },
  cox: { at: [494, 438], generation: 2 },
  pinkie: { at: [604, 438], generation: 2 },
  chris: { at: [740, 438], generation: 2, solid: true, size: 15, w: 148 },
  novia: { at: [918, 438], generation: 2, solid: true, size: 14, w: 144 },
  jaime: { at: [1064, 438], generation: 2 },
  ben: { at: [1180, 438], generation: 2 },
  pete: { at: [1298, 438], generation: 2 },
  // Band 4 (y = 624)
  gosling: { at: [80, 624], generation: 3 },
  ogeron: { at: [184, 624], generation: 3 },
  azuka: { at: [314, 624], generation: 3, solid: true, size: 13, w: 136 },
  jarden: { at: [446, 624], generation: 3 },
  michet: { at: [552, 624], generation: 3 },
  rombeau: { at: [688, 624], generation: 3 },
  hoodahs: { at: [796, 624], generation: 3 },
  estrellita: { at: [918, 624], generation: 3 },
  jose: { at: [1062, 624], generation: 3 },
  ojeda: { at: [1196, 624], generation: 3 },
  pilar: { at: [1306, 624], generation: 3 },
  // Band 5 (y = 814)
  vanderhorst: { at: [286, 814], generation: 4 },
  willy: { at: [446, 814], generation: 4 },
  bouton: { at: [646, 814], generation: 4 },
  mahu: { at: [758, 814], generation: 4 },
  bigneed: { at: [876, 814], generation: 4 },
  oleary: { at: [996, 814], generation: 4 },
  boucher: { at: [1102, 814], generation: 4 },
  redjack: { at: [1212, 814], generation: 4 },
  alvarez: { at: [1318, 814], generation: 4 },
};

const EDGE_ROUTE = {
  "rel-lesage-valentin": { curve: 0 },
  "rel-chris-burt": { via: [[644, 404], [262, 404]] },
  "rel-dad-chris": { via: [[274, 392], [654, 392]] },
  "rel-chris-yancy": { curve: 0 },
  "rel-chris-gagne": { via: [[552, 300]] },
  "rel-luis-chris": { curve: -14 },
  "rel-patrizio-chris": { curve: 0 },
  "rel-chris-penitent": { curve: 0 },
  "rel-chris-wahl": { curve: 0 },
  "rel-chris-scully": { curve: 0 },
  "rel-lesage-dad": { curve: 0 },
  "rel-burt-dad": { curve: 0 },
  "rel-chris-ignacio": { curve: -8 },
  "rel-ignacio-novia": { curve: 0 },
  "rel-ignacio-valentin": { via: [[936, 228], [1362, 228], [1362, 102], [78, 102]] },
  "rel-burt-lesage": { curve: 0 },
  "rel-burt-ogeron": { curve: 0 },
  "rel-senor-novia": { curve: 0 },
  "rel-chris-estrellita": { curve: 0 },
  "rel-jaime-estrellita": { curve: 0 },
  "rel-jaime-jose": { curve: 0 },
  "rel-jose-pilar": { via: [[1082, 566], [1306, 566]] },
  "rel-estrellita-ojeda": { via: [[918, 684], [1174, 684]] },
  "rel-ojeda-alvarez": { via: [[1216, 684], [1316, 684]] },
  "rel-jaime-pete": { via: [[1064, 384], [1298, 384]] },
  "rel-lesage-azuka": { via: [[28, 282], [28, 684], [260, 684]] },
  "rel-vanderhorst-azuka": { curve: 0 },
  "rel-jarden-dobkin": { curve: 0 },
  "rel-azuka-michet": { via: [[374, 678], [546, 678]] },
  "rel-azuka-willy": { via: [[322, 766], [428, 766]] },
  "rel-chris-michet": { via: [[662, 492], [552, 492]] },
  "rel-chris-rombeau": { curve: 0 },
  "rel-chris-azuka": { via: [[676, 502], [604, 502], [604, 748], [356, 748]] },
  "rel-chris-willy": { via: [[690, 512], [626, 512], [626, 766], [462, 766]] },
  "rel-chris-mahu": { via: [[742, 560], [742, 748], [758, 748]] },
  "rel-chris-hoodahs": { curve: 0 },
  "rel-rombeau-bouton": { curve: 0 },
  "rel-oleary-hoodahs": { via: [[996, 756], [796, 756]] },
  "rel-bouton-boucher": { via: [[646, 874], [1102, 874]] },
  "rel-redjack-ben": { via: [[1212, 874], [1368, 874], [1368, 504], [1180, 504]] },
};

const ANNOTATION_LAYOUT = {
  "ann-four-lives": { at: [1148, 250], width: 204 },
  "ann-open-return": { at: [34, 766], width: 190 },
};

function buildVignetteMarks(id, captionTitle, captionSubtitle) {
  if (id === "vignette-watch-cross") {
    return [
      { path: "M34 19 L28 23 L28 51 L34 55", stroke: "trim", weight: 0.85 },
      { path: "M94 19 L100 23 L100 51 L94 55", stroke: "trim", weight: 0.85 },
      { path: "M61 19 L67 19 M64 19 L64 22", stroke: "#b57d18", weight: 1.2 },
      { path: "M49 37 C49 28.7 55.7 22 64 22 C72.3 22 79 28.7 79 37 C79 45.3 72.3 52 64 52 C55.7 52 49 45.3 49 37 Z", fill: "paper", stroke: "#b57d18", weight: 1.45 },
      { path: "M52.5 37 C52.5 30.6 57.6 25.5 64 25.5 C70.4 25.5 75.5 30.6 75.5 37 C75.5 43.4 70.4 48.5 64 48.5 C57.6 48.5 52.5 43.4 52.5 37 Z", stroke: "trim", weight: 0.65 },
      { path: "M64 26.5 L64 47.5 M53.5 37 L74.5 37", stroke: "#9c3543", weight: 1.45 },
      { path: "M64 37 L64 29.5 M64 37 L70.2 39.5", stroke: "pen", weight: 1.15 },
      { path: "M64 34.8 L66.2 37 L64 39.2 L61.8 37 Z", fill: "#b57d18", stroke: "pen", weight: 0.5 },
      { path: "M104 22 L104 52", stroke: "trim", weight: 0.7, dash: [2, 2] },
      { path: "M108 37 C108 32.6 111.6 29 116 29 C120.4 29 124 32.6 124 37 C124 41.4 120.4 45 116 45 C111.6 45 108 41.4 108 37 Z", stroke: "#9c3543", weight: 1.15, dash: [3, 2] },
      { path: "M112.5 37 C112.5 35.1 114.1 33.5 116 33.5 C117.9 33.5 119.5 35.1 119.5 37 C119.5 38.9 117.9 40.5 116 40.5 C114.1 40.5 112.5 38.9 112.5 37 Z", fill: "#9c3543", stroke: "pen", weight: 0.5 },
      { text: captionTitle, at: [282, 33], size: 13, fill: "pen", spacing: 0.45 },
      { text: captionSubtitle, at: [282, 50], size: 11, italic: true, fill: "trim" },
    ];
  }
  return [
    { path: "M1292 19 L1286 23 L1286 51 L1292 55", stroke: "trim", weight: 0.85 },
    { path: "M1360 19 L1366 23 L1366 51 L1360 55", stroke: "trim", weight: 0.85 },
    { path: "M1321 24 L1303 24 L1303 39 C1303 45.5 1311 49.5 1321 52 Z", fill: "#2b7a57", stroke: "pen", weight: 0.85 },
    { path: "M1318 28 L1307 28 L1307 38 C1307 42.5 1312 45.5 1318 47.5", stroke: "paper", weight: 0.75 },
    { path: "M1331 24 L1349 24 L1349 39 C1349 45.5 1341 49.5 1331 52 Z", fill: "#d9c9a6", stroke: "#2b7a57", weight: 1.05, dash: [3, 2] },
    { path: "M1326 17 L1329.2 37 L1326 57 L1322.8 37 Z", fill: "#b57d18", stroke: "pen", weight: 0.7 },
    { path: "M1326 17 L1329.2 37 L1326 37 Z", fill: "#9c3543", stroke: "pen", weight: 0.45 },
    { path: "M1318 37 L1334 37", stroke: "pen", weight: 0.75 },
    { path: "M1324 37 C1324 35.9 1324.9 35 1326 35 C1327.1 35 1328 35.9 1328 37 C1328 38.1 1327.1 39 1326 39 C1324.9 39 1324 38.1 1324 37 Z", fill: "paper", stroke: "pen", weight: 0.6 },
    { path: "M1321 20 L1317 17 M1331 20 L1335 17", stroke: "#b57d18", weight: 0.9 },
    { text: captionTitle, at: [1118, 33], size: 13, fill: "pen", spacing: 0.45 },
    { text: captionSubtitle, at: [1118, 50], size: 11, italic: true, fill: "trim" },
  ];
}

function buildGenealogy(outBase) {
  const dir = resolveSheetDir("pirate-freedom-genealogy", outBase);
  const genealogy = require(path.join(ROOT, "atlas/render/genealogy.js"));
  const { cardRect } = genealogy;

  const { group, sheet, buildSourceIndex } = loadPirateFreedomSheet("pirate-freedom-genealogy");
  const src = buildSourceIndex(sheet.sources);

  const scopedHouses = scopeFilter(group.entities.houses, sheet.scope.house_ids);
  const houses = scopedHouses.map((h) => ({
    id: h.id,
    name: h.name,
    color: HOUSE_COLOR[h.id],
  }));

  const bandSpecs = sheet.groupings.map((b) => ({
    id: b.id,
    label: b.label,
    ...BAND_BOX[b.id],
    kind: b.kind,
  }));

  const scopedEntities = scopeFilter(group.entities.entities, sheet.scope.entity_ids);
  const rawNodes = scopedEntities.map((n) => {
    const lay = NODE_LAYOUT[n.id];
    if (!lay) throw new Error(`Missing NODE_LAYOUT for ${n.id}`);
    return {
      id: n.id,
      name: n.name,
      epithet: n.epithet,
      kind: n.kind,
      house: n.house_id,
      major: Boolean(n.major),
      ...(lay.solid ? { solid: true } : {}),
      ...(lay.size ? { size: lay.size } : {}),
      ...(lay.w ? { w: lay.w } : {}),
      ...(n.aliases?.length ? { aliases: n.aliases } : {}),
      ...(n.forms?.length
        ? {
            forms: n.forms.map((f) => ({
              name: f.name,
              kind: f.kind,
              certainty: f.certainty,
              refs: src.refs(f.refs),
              context: f.context,
            })),
          }
        : {}),
      era: n.era_id || n.period,
      eraOrder: n.era_order,
      generation: lay.generation,
      locator: n.locator,
      note: n.note,
      refs: src.refs(n.refs),
      at: lay.at,
    };
  });
  const nodeById = new Map(rawNodes.map((n) => [n.id, n]));

  // Verify every card stays inside its host band with clean margins and zero card-card overlaps.
  for (const n of rawNodes) {
    const r = cardRect(n);
    const b = bandSpecs[n.generation];
    if (r.x < b.left + 4 || r.x + r.w > b.right - 4 || r.y < b.top + 26 || r.y + r.h > b.bottom - 4) {
      throw new Error(`PF genealogy card ${n.id} (${r.x}..${r.x + r.w}, ${r.y}..${r.y + r.h}) overflows band ${b.id}`);
    }
  }
  for (let i = 0; i < rawNodes.length; i++) {
    const a = cardRect(rawNodes[i]);
    for (let j = i + 1; j < rawNodes.length; j++) {
      const b = cardRect(rawNodes[j]);
      const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
      const oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
      if (ox > -8 && oy > -8) {
        throw new Error(`PF genealogy card overlap/graze: ${rawNodes[i].id} & ${rawNodes[j].id} (ox=${ox.toFixed(1)}, oy=${oy.toFixed(1)})`);
      }
    }
  }

  const scopedUnions = scopeFilter(group.entities.unions, sheet.scope.union_ids);
  const unions = scopedUnions.map((u) => {
    const rA = cardRect(nodeById.get(u.partner_ids[0]));
    const rB = cardRect(nodeById.get(u.partner_ids[1]));
    const leftRect = rA.x < rB.x ? rA : rB;
    const rightRect = rA.x < rB.x ? rB : rA;
    const midY = nodeById.get(u.partner_ids[0]).at[1];
    return {
      id: u.id,
      kind: u.kind,
      partners: u.partner_ids,
      at: [round((leftRect.x + leftRect.w + rightRect.x) / 2), midY],
      note: u.note,
    };
  });

  const scopedRels = scopeFilter(group.entities.relationships, sheet.scope.relationship_ids);
  const edges = scopedRels.map((e) => {
    const nFrom = nodeById.get(e.from_id);
    const nTo = nodeById.get(e.to_id);
    const route = EDGE_ROUTE[e.id] || {};
    const isCrossRow = e.kind === "identity" && Math.abs(nFrom.at[1] - nTo.at[1]) > 24;
    return {
      from: e.from_id,
      to: e.to_id,
      kind: e.kind,
      certainty: e.certainty,
      ...(e.layer === "overlay" ? { layer: "overlay" } : {}),
      ...(isCrossRow ? { crossRow: true } : {}),
      ...(route.via ? { via: route.via } : {}),
      ...(route.curve !== undefined ? { curve: route.curve } : {}),
      label: e.label,
      note: e.note,
    };
  });

  const dynEras = group.entities.eras.map((e) => ({
    id: e.id,
    order: e.order,
    label: e.label,
    dates: e.dates,
    note: e.note,
  }));

  const dynPresets = sheet.presets.map((p) => ({
    id: p.id,
    label: p.label,
    mode: p.mode,
    ...(p.focus_id ? { focusId: p.focus_id } : {}),
    ...(p.direction ? { direction: p.direction } : {}),
    ...(p.depth !== undefined ? { depth: p.depth } : {}),
    ...(p.edge_lens ? { edgeLens: p.edge_lens } : {}),
    ...(p.band_id ? { panelId: p.band_id } : {}),
    ...(p.show_forms ? { showForms: true } : {}),
    note: p.note,
  }));

  const annotations = sheet.annotations.map((a) => ({
    ...ANNOTATION_LAYOUT[a.id],
    kind: a.kind,
    title: a.title,
    text: a.text,
  }));

  const vignettes = sheet.emblems.map((emblem) => {
    const m = group.byId.systems_and_motifs.get(emblem.system_id);
    return {
      name: m.name,
      note: m.note,
      locator: m.locator,
      refs: src.refs(m.refs),
      marks: buildVignetteMarks(m.id, emblem.heading, emblem.subheading),
    };
  });

  const geography = {
    chart: "genealogy",
    brief: sheet.brief,
    subtitle: sheet.subtitle,
    cartouche: [700, 38],
    note: sheet.note,
    sources: src.list,
    houses,
    bands: bandSpecs,
    nodes: rawNodes,
    unions,
    edges,
    annotations,
    keyLabels: sheet.key_labels,
    vignettes,
    dynamic: {
      lenses: sheet.edge_lenses,
      eras: dynEras,
      presets: dynPresets,
    },
  };

  // Validate exact rendered geometry directly from atlas/render/genealogy.js:prepare()
  const geom = genealogy.prepare(geography);
  const segCross = (a, b, c, d) => {
    const rx = b[0] - a[0], ry = b[1] - a[1], sx = d[0] - c[0], sy = d[1] - c[1];
    const den = rx * sy - ry * sx;
    if (Math.abs(den) < 1e-6) return null;
    const t = ((c[0] - a[0]) * sy - (c[1] - a[1]) * sx) / den;
    const u = ((c[0] - a[0]) * ry - (c[1] - a[1]) * rx) / den;
    return t > 0.001 && t < 0.999 && u > 0.001 && u < 0.999 ? [a[0] + t * rx, a[1] + t * ry] : null;
  };
  const passage = (pts, [x0, y0, x1, y1]) => {
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], dx = pts[i][0] - ax, dy = pts[i][1] - ay;
      let t0 = 0, t1 = 1;
      for (const [p, q] of [[-dx, ax - x0], [dx, x1 - ax], [-dy, ay - y0], [dy, y1 - ay]]) {
        if (Math.abs(p) < 1e-9) { if (q < 0) t1 = -1; }
        else if (p < 0) t0 = Math.max(t0, q / p);
        else t1 = Math.min(t1, q / p);
      }
      if (t1 > t0) total += (t1 - t0) * Math.hypot(dx, dy);
    }
    return total;
  };
  for (const e of geom.edges) {
    for (const n of geom.nodes) {
      if (n.id === e.from || n.id === e.to) continue;
      const r = n._rect;
      if (passage(e.pts, [r.x + 3, r.y + 3, r.x + r.w - 3, r.y + r.h - 3]) >= 1) {
        throw new Error(`Card piercing regression: ${e.from}->${e.to} pierces ${n.id}`);
      }
    }
    for (const a of geom.annotations) {
      if (passage(e.pts, [a.at[0] - 2, a.at[1] - 2, a.at[0] + a.width + 2, a.at[1] + a.h + 2]) >= 1) {
        throw new Error(`Annotation piercing regression: ${e.from}->${e.to} hits annotation "${a.title}"`);
      }
    }
  }
  const allLines = [
    ...geom.unions.map((u) => ({ name: `union:${u.id}`, parts: [...u.partnerSegs, ...u.childSegs].map((s) => s.pts) })),
    ...geom.edges.map((e) => ({ name: `${e.from}->${e.to}`, parts: [e.pts] })),
  ];
  const foundX = [];
  for (let i = 0; i < allLines.length; i++) {
    for (let j = i + 1; j < allLines.length; j++) {
      const a = allLines[i], b = allLines[j];
      const hits = [];
      for (const p of a.parts) {
        for (const q of b.parts) {
          for (let k = 1; k < p.length; k++) {
            for (let m = 1; m < q.length; m++) {
              const x = segCross(p[k - 1], p[k], q[m - 1], q[m]);
              if (x && !hits.some((o) => Math.hypot(o[0] - x[0], o[1] - x[1]) < 6)) hits.push(x);
            }
          }
        }
      }
      for (const x of hits) foundX.push(`${a.name} X ${b.name} @ (${Math.round(x[0])},${Math.round(x[1])})`);
    }
  }
  if (foundX.length > 0) {
    throw new Error(`Unexpected crossing regression (${foundX.length}):\n  ${foundX.join("\n  ")}`);
  }

  const places = {
    settlements: {},
    titles: {},
    regions: Object.fromEntries(bandSpecs.map((b) => [b.label, [b.left, b.top, b.right - b.left, b.bottom - b.top]])),
  };

  const bookSrc = buildSourceIndex([], { autoAdd: true });
  const guideBook = {
    title: sheet.title,
    series: sheet.title,
    limits: sheet.books[0].limits,
    sources: bookSrc.list,
    routes: sheetTours(group, "pirate-freedom-genealogy").map((t) => ({
      name: t.name,
      time: t.time,
      ...(t.major ? { major: true } : {}),
      note: t.note,
      stops: t.stops.map((s) => s.place),
      refs: bookSrc.refs(t.refs),
    })),
  };

  const map = {
    version: 1,
    id: sheet.sheet_id,
    name: sheet.name,
    title: sheet.title,
    author: sheet.author,
    category: sheet.category,
    layout: "dense",
    preview: [14, 14, 1372, 932],
    geography: "geography.json",
    places: "places.json",
    books: ["pirate-freedom-genealogy.json"],
  };

  tagSheet(group, "pirate-freedom-genealogy", { geography, places });
  writeJSON(path.join(dir, "map.json"), map);
  writeJSON(path.join(dir, "geography.json"), geography);
  writeJSON(path.join(dir, "places.json"), places);
  writeJSON(path.join(dir, "pirate-freedom-genealogy.json"), guideBook);
  writeStage(dir, "live");

  return weigh(path.join(dir, "map.json"));
}

module.exports = { buildGenealogy };
