// Sheet 3: sorcerers-house-genealogy (Pure Visual Genealogy Renderer)
// Loads all 42 cast biographies, houses, forms, unions, 46 relationships, eras,
// annotations, emblem prose, presets, citations, and 5 companion tours strictly
// from sources/sorcerers-house/ via tools/kit/source.js.
// Holds ONLY visual palette, band boxes, card coordinates, edge bends, and engraved SVG marks.
"use strict";

const path = require("node:path");
const { weigh } = require("../../kit/write");
const { loadSheetSource, buildSourceIndex, scopeFilter, sheetTours, tagSheet } = require("../../kit/source");
const { ROOT, GROUP_ID, writeJSON, writeStage, resolveSheetDir } = require("./common");

const SHEET_ID = "sorcerers-house-genealogy";

// Four house pigment tokens carried on card accent stripes & solid focal anchors.
const HOUSE_COLOR = {
  bloodline: "#8f2d38",
  faerie: "#2b6e52",
  archive: "#286482",
  town: "#a87118",
};

// Five full-width horizontal generational & realm bands inside y = 66..900.
const BAND_BOX = {
  elders:  { left: 20, right: 1380, top: 66,  bottom: 196 },
  parents: { left: 20, right: 1380, top: 202, bottom: 334 },
  twins:   { left: 20, right: 1380, top: 340, bottom: 538 },
  circle:  { left: 20, right: 1380, top: 544, bottom: 718 },
  outer:   { left: 20, right: 1380, top: 724, bottom: 900 },
};

// Visual coordinates & focal emphasis for all 42 cards keyed by canonical entity ID.
const NODE_LAYOUT = {
  // Band 1 (y = 148)
  murray_parents:    { at: [194, 148] },
  toby:              { at: [496, 148] },
  ambrosius:         { at: [776, 148] },
  goldwurm:          { at: [918, 148] },
  ray_finn:          { at: [1196, 148] },
  biddy_finn:        { at: [1322, 148] },
  // Band 2 (y = 278)
  thelma_naber:      { at: [108, 278] },
  martha_murrey:     { at: [288, 278], solid: true, size: 14, w: 142 },
  zwart_black:       { at: [520, 278], solid: true, size: 14, w: 132 },
  nicholas_butler:   { at: [676, 278] },
  jake_jacobs:       { at: [844, 278] },
  jim_hardaway:      { at: [978, 278] },
  urban_trelawny:    { at: [1124, 278] },
  // Band 3 (y = 418, Mama at y = 492)
  emlyn_black:       { at: [104, 418] },
  ieuan_black:       { at: [236, 418] },
  millie_dunn:       { at: [388, 418] },
  george_dunn:       { at: [554, 418], solid: true, size: 14, w: 136 },
  mama:              { at: [668, 492] },
  bax_dunn:          { at: [776, 418], solid: true, size: 15, w: 144 },
  doris_griffin:     { at: [984, 418] },
  ted_griffin:       { at: [1124, 418] },
  kate_finn:         { at: [1260, 418] },
  // Band 4 (y = 636)
  lupine:            { at: [76, 636] },
  quorn:             { at: [184, 636] },
  orizia_pogach:     { at: [302, 636] },
  compiler:          { at: [428, 636] },
  tina_kojac:        { at: [554, 636] },
  sheldon_hawes:     { at: [668, 636] },
  mutazz:            { at: [772, 636] },
  kiki:              { at: [916, 636] },
  winkle_winker:     { at: [1044, 636], solid: true, size: 13, w: 132 },
  rivermen:          { at: [1168, 636] },
  les_nilsen:        { at: [1268, 636] },
  // Band 5 (y = 818)
  star_paxton:       { at: [76, 818] },
  cathy_ruth:        { at: [380, 818] },
  dick_quist:        { at: [502, 818] },
  ben_ramsey:        { at: [668, 818] },
  mary_king:         { at: [896, 818] },
  manjushri:         { at: [1008, 818] },
  musashi:           { at: [1118, 818] },
  joe_mechanic:      { at: [1224, 818] },
  dominick_perrotta: { at: [1326, 818] },
};

// Visual coordinates & child bus lines for all 4 unions.
const UNION_LAYOUT = {
  martha_zwart:  { at: [406, 278], busY: 320 },
  george_millie: { at: [460, 418] },
  ted_doris:     { at: [1060, 418] },
  ray_biddy:     { at: [1260, 148], busY: 186 },
};

// Orthogonal corridor bends & curve offsets for edges keyed by relationship ID.
const EDGE_LAYOUT = {
  "rel-murray-thelma":          { via: [[194, 184], [108, 184]] },
  "rel-murray-martha":          { via: [[194, 184], [288, 184]] },
  "rel-zwart-toby":             { curve: 0 },
  "rel-zwart-nicholas-creation": { curve: -18 },
  "rel-zwart-nicholas-cover":   { curve: 18 },
  "rel-ambrosius-zwart":        { via: [[738, 186], [738, 238], [566, 238], [566, 252]] },
  "rel-ambrosius-bax-ring":     { via: [[776, 344]] },
  "rel-trelawny-zwart":         { via: [[1124, 108], [674, 108], [674, 224], [546, 224], [546, 252]] },
  "rel-george-nicholas":        { via: [[584, 392], [584, 368], [676, 368]] },
  "rel-bax-george-swap":        { curve: 24 },
  "rel-mama-george":            { curve: -12 },
  "rel-mama-bax":               { curve: 12 },
  "rel-trelawny-kate":          { via: [[1124, 322], [1232, 322], [1232, 392]] },
  "rel-ted-bax":                { via: [[992, 466]] },
  "rel-bax-kate":               { via: [[1064, 492]] },
  "rel-millie-orizia":          { curve: -10 },
  "rel-compiler-millie":        { curve: -10 },
  "rel-bax-mutazz":             { curve: 0 },
  "rel-bax-kiki":               { curve: 0 },
  "rel-bax-winkle":             { curve: 0 },
  "rel-bax-rivermen":           { curve: 0 },
  "rel-bax-les":                { curve: -6 },
  "rel-bax-mary-king":          { curve: 0 },
  "rel-kate-dominick":          { via: [[1336, 468]] },
};

const ANNOTATION_LAYOUT = {
  "ann-four-names":    { at: [264, 110], width: 184 },
  "ann-letter44-swap": { at: [148, 778], width: 182 },
};

// Pure SVG geometry marks for the two engraved masthead vignettes (text comes from sheet.emblems).
function buildEmblemMarks(emb) {
  if (emb.id === "emb-three-masks") {
    return [
      { path: "M34 19 L28 23 L28 51 L34 55", stroke: "trim", weight: 0.85 },
      { path: "M94 19 L100 23 L100 51 L94 55", stroke: "trim", weight: 0.85 },
      { path: "M46 33 C46 27.5 50.5 23 56 23 C61.5 23 66 27.5 66 33 C66 38.5 61.5 43 56 43 C50.5 43 46 38.5 46 33 Z", stroke: "#8f2d38", weight: 1.45 },
      { path: "M62 33 C62 27.5 66.5 23 72 23 C77.5 23 82 27.5 82 33 C82 38.5 77.5 43 72 43 C66.5 43 62 38.5 62 33 Z", stroke: "#a87118", weight: 1.45 },
      { path: "M54 44 C54 38.5 58.5 34 64 34 C69.5 34 74 38.5 74 44 C74 49.5 69.5 54 64 54 C58.5 54 54 49.5 54 44 Z", stroke: "#286482", weight: 1.45 },
      { path: "M64 33.4 L67.2 36.8 L64 40.2 L60.8 36.8 Z", fill: "#a87118", stroke: "pen", weight: 0.55 },
      { path: "M104 22 L104 52", stroke: "trim", weight: 0.7, dash: [2, 2] },
      { path: "M108 37 C108 32.6 111.6 29 116 29 C120.4 29 124 32.6 124 37 C124 41.4 120.4 45 116 45 C111.6 45 108 41.4 108 37 Z", stroke: "#2b6e52", weight: 1.15, dash: [3, 2] },
      { path: "M112 37 C112 34.8 113.8 33 116 33 C118.2 33 120 34.8 120 37 C120 39.2 118.2 41 116 41 C113.8 41 112 39.2 112 37 Z", fill: "#2b6e52", stroke: "pen", weight: 0.5 },
      { text: emb.heading, at: [280, 33], size: 13, fill: "pen", spacing: 0.45 },
      { text: emb.subheading, at: [280, 50], size: 11, italic: true, fill: "trim" },
    ];
  }
  if (emb.id === "emb-twin-mirror") {
    return [
      { path: "M1292 19 L1286 23 L1286 51 L1292 55", stroke: "trim", weight: 0.85 },
      { path: "M1360 19 L1366 23 L1366 51 L1360 55", stroke: "trim", weight: 0.85 },
      { path: "M1321 24 L1303 24 L1303 39 C1303 45.5 1311 49.5 1321 52 Z", fill: "#8f2d38", stroke: "pen", weight: 0.85 },
      { path: "M1318 28 L1307 28 L1307 38 C1307 42.5 1312 45.5 1318 47.5", stroke: "paper", weight: 0.75 },
      { path: "M1331 24 L1349 24 L1349 39 C1349 45.5 1341 49.5 1331 52 Z", fill: "#d9c9a6", stroke: "#8f2d38", weight: 1.05, dash: [3, 2] },
      { path: "M1326 17 L1328.6 25 L1327.6 44 L1324.4 44 L1323.4 25 Z", fill: "#a87118", stroke: "pen", weight: 0.7 },
      { path: "M1318 44 L1334 44 L1334 46.6 L1318 46.6 Z", fill: "#a87118", stroke: "pen", weight: 0.65 },
      { path: "M1324.7 46.6 L1327.3 46.6 L1327.3 53.2 L1324.7 53.2 Z", fill: "#2b6e52", stroke: "pen", weight: 0.55 },
      { path: "M1326 52.8 L1328.4 55 L1326 57.2 L1323.6 55 Z", fill: "#a87118", stroke: "pen", weight: 0.5 },
      { path: "M1321 20 L1317 17 M1331 20 L1335 17", stroke: "#a87118", weight: 0.9 },
      { text: emb.heading, at: [1120, 33], size: 13, fill: "pen", spacing: 0.45 },
      { text: emb.subheading, at: [1120, 50], size: 11, italic: true, fill: "trim" },
    ];
  }
  throw new Error(`Unknown genealogy emblem ID: ${emb.id}`);
}

function buildGenealogy(outBase) {
  const { group, sheet } = loadSheetSource(GROUP_ID, SHEET_ID);
  const dir = resolveSheetDir(SHEET_ID, outBase);
  const genealogy = require(path.join(ROOT, "atlas/render/genealogy.js"));
  const { cardRect } = genealogy;

  const st = buildSourceIndex(group, sheet.sources);

  const houses = scopeFilter(group.entities.houses, sheet.scope.house_ids).map((h) => ({
    id: h.id,
    name: h.name,
    color: HOUSE_COLOR[h.id],
  }));

  const bandSpecs = sheet.groupings.map((tier) => ({
    id: tier.id,
    label: tier.label,
    ...BAND_BOX[tier.id],
    kind: tier.kind,
  }));

  const scopedEntities = scopeFilter(group.entities.entities, sheet.scope.entity_ids);
  const rawNodes = scopedEntities.map((n) => {
    const lay = NODE_LAYOUT[n.id];
    if (!lay) throw new Error(`Missing NODE_LAYOUT for entity ${n.id}`);
    return {
      id: n.id,
      name: n.name,
      epithet: n.epithet,
      kind: n.kind || "person",
      house: n.house_id,
      major: Boolean(n.major),
      ...(lay.solid ? { solid: true } : {}),
      ...(lay.size ? { size: lay.size } : {}),
      ...(lay.w ? { w: lay.w } : {}),
      ...(n.aliases && n.aliases.length ? { aliases: n.aliases } : {}),
      ...(n.forms && n.forms.length
        ? {
            forms: n.forms.map((f) => ({
              name: f.name,
              kind: f.kind,
              certainty: f.certainty,
              ...(f.period ? { era: f.period } : {}),
              eraOrder: f.era_order,
              refs: st.refs(f.refs),
              context: f.context,
            })),
          }
        : {}),
      era: n.era_id || n.period,
      eraOrder: n.era_order,
      ...(n.era_span ? { eraSpan: n.era_span } : {}),
      generation: n.generation,
      locator: n.locator,
      note: n.note,
      refs: st.refs(n.refs),
      at: lay.at,
    };
  });

  // Verify every card stays inside its host band with clean margins and zero overlaps.
  const bandByGen = [bandSpecs[0], bandSpecs[1], bandSpecs[2], bandSpecs[3], bandSpecs[4]];
  for (const n of rawNodes) {
    const r = cardRect(n);
    const b = bandByGen[n.generation];
    if (r.x < b.left + 4 || r.x + r.w > b.right - 4 || r.y < b.top + 26 || r.y + r.h > b.bottom - 4) {
      throw new Error(`Card ${n.id} (${r.x}..${r.x + r.w}, ${r.y}..${r.y + r.h}) overflows band ${b.id}`);
    }
  }
  for (let i = 0; i < rawNodes.length; i++) {
    const a = cardRect(rawNodes[i]);
    for (let j = i + 1; j < rawNodes.length; j++) {
      const b = cardRect(rawNodes[j]);
      const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
      const oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
      if (ox > -8 && oy > -8) {
        throw new Error(`Card overlap or tight graze: ${rawNodes[i].id} & ${rawNodes[j].id} (ox=${ox}, oy=${oy})`);
      }
    }
  }

  const unions = scopeFilter(group.entities.unions, sheet.scope.union_ids).map((u) => {
    const ul = UNION_LAYOUT[u.id];
    if (!ul) throw new Error(`Missing UNION_LAYOUT for union ${u.id}`);
    return {
      id: u.id,
      kind: u.kind,
      partners: u.partner_ids,
      at: ul.at,
      ...(ul.busY !== undefined ? { busY: ul.busY } : {}),
      ...(u.child_ids && u.child_ids.length ? { children: u.child_ids } : {}),
      note: u.note,
    };
  });

  const edges = scopeFilter(group.entities.relationships, sheet.scope.relationship_ids).map((e) => {
    const el = EDGE_LAYOUT[e.id] || {};
    return {
      from: e.from_id,
      to: e.to_id,
      kind: e.kind,
      certainty: e.certainty,
      ...(e.layer && e.layer !== "structural" ? { layer: e.layer } : {}),
      ...(el.via ? { via: el.via } : {}),
      ...(el.curve !== undefined ? { curve: el.curve } : {}),
      label: e.label,
      note: e.note,
    };
  });

  const dynPresets = sheet.presets.map((p) => ({
    id: p.id,
    label: p.label,
    mode: p.mode,
    ...(p.focus_id ? { focusId: p.focus_id } : {}),
    ...(p.direction ? { direction: p.direction } : {}),
    ...(p.depth !== undefined ? { depth: p.depth } : {}),
    ...(p.era ? { era: p.era } : {}),
    ...(p.era_mode ? { eraMode: p.era_mode } : {}),
    ...(p.band_id ? { panelId: p.band_id } : {}),
    ...(p.edge_lens ? { edgeLens: p.edge_lens } : {}),
    ...(p.show_forms ? { showForms: true } : {}),
    note: p.note,
  }));

  const annotations = sheet.annotations.map((a) => ({
    ...ANNOTATION_LAYOUT[a.id],
    kind: a.kind,
    title: a.title,
    text: a.text,
  }));

  const vignettes = sheet.emblems.map((emb) => ({
    name: emb.name,
    note: emb.note,
    locator: emb.locator,
    refs: st.refs(emb.refs),
    marks: buildEmblemMarks(emb),
  }));

  const geography = {
    chart: "genealogy",
    brief: sheet.brief,
    subtitle: sheet.subtitle,
    cartouche: [700, 38],
    note: sheet.note,
    sources: st.list,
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
      eras: group.entities.eras,
      presets: dynPresets,
    },
  };

  // Validate exact rendered geometry from atlas/render/genealogy.js (<= 1 crossing).
  const geom = genealogy.prepare(geography);
  const segCross = (a, b, c, d) => {
    const rx = b[0] - a[0], ry = b[1] - a[1], sx = d[0] - c[0], sy = d[1] - c[1];
    const den = rx * sy - ry * sx;
    if (Math.abs(den) < 1e-6) return null;
    const t = ((c[0] - a[0]) * sy - (c[1] - a[1]) * sx) / den;
    const u = ((c[0] - a[0]) * ry - (c[1] - a[1]) * rx) / den;
    return t > 0.001 && t < 0.999 && u > 0.001 && u < 0.999 ? [a[0] + t * rx, a[1] + t * ry] : null;
  };
  const allLines = [];
  for (const u of geom.unions) {
    allLines.push({ name: `union:${u.id}`, parts: [...u.partnerSegs, ...u.childSegs].map((s) => s.pts) });
  }
  for (const e of geom.edges) {
    allLines.push({ name: `${e.from}->${e.to}`, parts: [e.pts] });
  }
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
  if (foundX.length > 1) {
    throw new Error(`Unexpected crossing regression (${foundX.length}):\n  ${foundX.join("\n  ")}`);
  }

  const places = {
    settlements: {},
    titles: {},
    regions: Object.fromEntries(bandSpecs.map((b) => [b.label, [b.left, b.top, b.right - b.left, b.bottom - b.top]])),
  };

  const bookSt = buildSourceIndex(group);
  const guideBook = {
    title: sheet.title,
    series: sheet.title,
    limits: sheet.books[0].limits,
    sources: bookSt.list,
    routes: sheetTours(group, SHEET_ID).map((tour) => ({
      name: tour.name,
      time: tour.time,
      ...(tour.major ? { major: true } : {}),
      note: tour.note,
      stops: tour.stops.map((s) => s.place),
      refs: bookSt.refs(tour.refs),
    })),
  };

  const map = {
    version: 1,
    id: SHEET_ID,
    name: sheet.name,
    title: sheet.title,
    author: sheet.author,
    category: sheet.category,
    companion: sheet.companion,
    layout: "dense",
    preview: [14, 14, 1372, 932],
    geography: "geography.json",
    places: "places.json",
    books: ["book-01.json"],
  };

  tagSheet(group, SHEET_ID, { geography, places });
  writeJSON(path.join(dir, "map.json"), map);
  writeJSON(path.join(dir, "geography.json"), geography);
  writeJSON(path.join(dir, "places.json"), places);
  writeJSON(path.join(dir, "book-01.json"), guideBook);
  writeStage(dir, "live");

  return weigh(path.join(dir, "map.json"));
}

if (require.main === module) {
  const res = buildGenealogy(process.argv[2]);
  if (res) console.log(res);
}

module.exports = { buildGenealogy };
