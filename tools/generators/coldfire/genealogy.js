// Pure visual genealogy renderer for Sheet 2: coldfire-genealogy.
// Holds ONLY house palettes, band layout boxes, node coordinates, solid focal styling,
// edge bend corridors, annotation boxes, engraved SVG masthead vector paths, and geometry checks.
// All cast, forms, unions, relationships, eras, presets, vignettes prose, and tours load
// exclusively from sources/coldfire/ via tools/kit/source.js.
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { round } = require("../../kit/shapes");
const { weigh } = require("../../kit/write");
const {
  ROOT,
  loadColdfireSheet,
  buildSourceIndex,
  scopeFilter,
  validateCrossLinks,
  resolveSheetDir,
  writeJSON,
  writeStage,
  sheetBooks,
  sheetTours,
} = require("./common");
const { tagSheet } = require("../../kit/source");

const SHEET_ID = "coldfire-genealogy";

// ── Visual Palettes, Bands, Node Coordinates & Routing Corridors ─────────────
const HOUSE_COLOR = {
  colony: "#286b82",
  tarrant: "#8f2d38",
  church: "#9c6816",
  rakh: "#2c7250",
  iezu: "#5a3d7a",
};

const BAND_GEOM = {
  colony: { left: 20, right: 1380, top: 66, bottom: 184 },
  tarrant: { left: 20, right: 1380, top: 190, bottom: 422 },
  realms: { left: 20, right: 1380, top: 428, bottom: 744 },
  powers: { left: 20, right: 1380, top: 750, bottom: 900 },
};

const NODE_LAYOUT = {
  "faux-julian": { at: [74, 144], generation: 0 },
  "julian-case": { at: [198, 144], generation: 0 },
  "leon-case": { at: [322, 144], generation: 0 },
  "tia-reyes": { at: [452, 144], generation: 0 },
  "annalise-perez": { at: [580, 144], generation: 0 },
  "danika-lin": { at: [706, 144], generation: 0 },
  "ian-casca": { at: [834, 144], generation: 0 },
  "angela-carmelo": { at: [984, 144], generation: 0 },
  "sky-rachkovsky": { at: [1152, 144], generation: 0 },
  "pravida-rakhi": { at: [1306, 144], generation: 0 },
  "gerald-tarrant": { at: [436, 274], generation: 1, solid: true, size: 15, w: 176 },
  "almea-tarrant": { at: [676, 274], generation: 1 },
  "gresham-alder": { at: [1062, 274], generation: 1 },
  amoril: { at: [1262, 274], generation: 1 },
  "black-ridge-stranger": { at: [110, 374], generation: 1 },
  "riven-forrest": { at: [256, 374], generation: 1 },
  "tory-alix": { at: [524, 374], generation: 1 },
  "eric-tarrant": { at: [656, 374], generation: 1 },
  "samiel-tarrant": { at: [810, 374], generation: 1 },
  "andrys-tarrant": { at: [1012, 374], generation: 1 },
  "narilka-lessing": { at: [1226, 374], generation: 1 },
  faith: { at: [86, 508], generation: 2 },
  "patriarch-jaxom": { at: [244, 508], generation: 2, solid: true, size: 14, w: 156 },
  "damien-vryce": { at: [420, 508], generation: 2, solid: true, size: 15, w: 144 },
  "senzei-reese": { at: [560, 508], generation: 2 },
  hesseth: { at: [702, 508], generation: 2, solid: true, size: 13, w: 140 },
  "miranda-kierstaad": { at: [840, 508], generation: 2 },
  "leman-kierstaad": { at: [990, 508], generation: 2 },
  "pierced-one": { at: [1118, 508], generation: 2 },
  "ciani-faraday": { at: [1256, 508], generation: 2, solid: true, size: 13, w: 138 },
  "lio-rozca": { at: [92, 664], generation: 2 },
  "rasya-maradez": { at: [228, 664], generation: 2 },
  "andir-toshida": { at: [368, 664], generation: 2 },
  "matria-mercia": { at: [510, 664], generation: 2 },
  katassah: { at: [662, 664], generation: 2 },
  "iso-rashi": { at: [798, 664], generation: 2 },
  "jenseny-kierstaad": { at: [942, 664], generation: 2 },
  "impostor-kierstaad": { at: [1072, 664], generation: 2 },
  "master-lema": { at: [1216, 664], generation: 2 },
  karril: { at: [464, 838], generation: 3 },
  calesta: { at: [704, 838], generation: 3 },
  "mother-iezu": { at: [912, 838], generation: 3 },
  saris: { at: [1092, 838], generation: 3 },
  "the-unnamed": { at: [1256, 838], generation: 3, solid: true, size: 14, w: 144 },
};

const UNION_LAYOUT = {
  "tarrant-merentha": { y: 274, busY: 326 },
  "merentha-wedding": { y: 374 },
  "kierstaad-family": { y: 508, busY: 566 },
};

const EDGE_VIA = {
  "rel-03": [[74, 112], [308, 112]],
  "rel-07": [[336, 114], [580, 114]],
  "rel-08": [[330, 106], [706, 106]],
  "rel-09": [[322, 98], [834, 98]],
  "rel-10": [[314, 91], [974, 91]],
  "rel-14": [[992, 106], [1306, 106]],
  "rel-15": [[852, 174], [1306, 174]],
  "rel-16": [[706, 174], [392, 174]],
  "rel-17": [[824, 182], [422, 182]],
  "rel-18": [[490, 236], [1262, 236]],
  "rel-19": [[358, 314], [110, 314]],
  "rel-20": [[374, 330], [256, 330]],
  "rel-23": [[656, 408], [984, 408]],
  "rel-24": [[506, 245], [1174, 245], [1174, 322], [1226, 322]],
  "rel-25": [[1062, 326], [1192, 326]],
  "rel-26": [[392, 456], [86, 456]],
  "rel-27": [[410, 468], [244, 468]],
  "rel-28": [[428, 468], [412, 468]],
  "rel-29": [[446, 454], [1272, 454]],
  "rel-34": [[432, 462], [1256, 462]],
  "rel-35": [[1240, 470], [560, 470]],
  "rel-36": [[454, 550], [692, 550]],
  "rel-37": [[702, 478], [1118, 478]],
  "rel-38": [[1118, 594], [1202, 594]],
  "rel-39": [[1256, 594], [1230, 594]],
  "rel-40": [[390, 562], [92, 562]],
  "rel-41": [[404, 576], [228, 576]],
  "rel-42": [[418, 592], [368, 592]],
  "rel-46": [[712, 596], [922, 596]],
  "rel-47": [[1072, 596], [990, 596]],
  "rel-50": [[808, 712], [1072, 712]],
  "rel-51": [[464, 782], [588, 782], [588, 594], [438, 594]],
  "rel-55": [[912, 868], [486, 868]],
  "rel-56": [[468, 878], [1092, 878]],
  "rel-57": [[704, 774], [798, 774]],
  "rel-58": [[716, 782], [1216, 782]],
  "rel-59": [[740, 804], [1078, 804]],
  "rel-60": [[728, 792], [1338, 792], [1338, 412], [1012, 412]],
  "rel-61": [[1108, 804], [1347, 804], [1347, 374]],
  "rel-62": [[1356, 838], [1356, 274]],
  "rel-63": [[1256, 876], [1365, 876], [1365, 227], [476, 227]],
  "rel-64": [[450, 888], [1374, 888], [1374, 219], [462, 219]],
};

const ANNOTATION_LAYOUT = {
  "callout-identity-seams": { at: [36, 224], width: 286 },
  "callout-nonhuman-powers": { at: [42, 790], width: 318 },
};

function buildVignetteMarks(motifId, titleText, subtitleText) {
  if (motifId === "motif-black-sun-coronet") {
    return [
      { path: "M32 19 L26 23 L26 51 L32 55", stroke: "trim", weight: 0.85 },
      { path: "M126 19 L132 23 L132 51 L126 55", stroke: "trim", weight: 0.85 },
      { path: "M58 17 L58 22 M58 52 L58 57 M38 37 L43 37 M73 37 L78 37", stroke: "#9c6816", weight: 1.2 },
      { path: "M44 23 L47.5 26.5 M68.5 47.5 L72 51 M72 23 L68.5 26.5 M47.5 47.5 L44 51", stroke: "#286b82", weight: 1.0 },
      { path: "M45 37 C45 29.8 50.8 24 58 24 C65.2 24 71 29.8 71 37 C71 44.2 65.2 50 58 50 C50.8 50 45 44.2 45 37 Z", fill: "#9c6816", stroke: "pen", weight: 1.1 },
      { path: "M48.5 37 C48.5 31.8 52.8 27.5 58 27.5 C63.2 27.5 67.5 31.8 67.5 37 C67.5 42.2 63.2 46.5 58 46.5 C52.8 46.5 48.5 42.2 48.5 37 Z", fill: "pen", stroke: "#8f2d38", weight: 1.1 },
      { path: "M84 22 L84 52", stroke: "trim", weight: 0.7, dash: [2, 2] },
      { path: "M90 45 L90 31 L96 36 L102 27 L102 45 Z", fill: "#8f2d38", stroke: "pen", weight: 0.9 },
      { path: "M107 45 L107 27 L113 36 L119 31 L119 45 Z", fill: "#d9c9a6", stroke: "#8f2d38", weight: 0.95, dash: [3, 2] },
      { path: "M90 45 L102 45 M107 45 L119 45", stroke: "pen", weight: 1.2 },
      { path: "M104.5 23 L104.5 50", stroke: "#9c6816", weight: 0.95 },
      { text: titleText, at: [286, 33], size: 13, fill: "pen", spacing: 0.45 },
      { text: subtitleText, at: [286, 50], size: 11, italic: true, fill: "trim" },
    ];
  }
  if (motifId === "motif-triple-moons-canopy") {
    return [
      { path: "M1274 19 L1268 23 L1268 51 L1274 55", stroke: "trim", weight: 0.85 },
      { path: "M1364 19 L1370 23 L1370 51 L1364 55", stroke: "trim", weight: 0.85 },
      { path: "M1282 40 Q1319 14 1356 40", stroke: "trim", weight: 0.7, dash: [2.5, 2] },
      { path: "M1311.5 27 C1311.5 22.9 1314.9 19.5 1319 19.5 C1323.1 19.5 1326.5 22.9 1326.5 27 C1326.5 31.1 1323.1 34.5 1319 34.5 C1314.9 34.5 1311.5 31.1 1311.5 27 Z", fill: "#9c6816", stroke: "pen", weight: 0.9 },
      { path: "M1290.8 31 C1290.8 28.1 1293.1 25.8 1296 25.8 C1298.9 25.8 1301.2 28.1 1301.2 31 C1301.2 33.9 1298.9 36.2 1296 36.2 C1293.1 36.2 1290.8 33.9 1290.8 31 Z", fill: "#286b82", stroke: "pen", weight: 0.85 },
      { path: "M1337.4 31 C1337.4 28.5 1339.5 26.4 1342 26.4 C1344.5 26.4 1346.6 28.5 1346.6 31 C1346.6 33.5 1344.5 35.6 1342 35.6 C1339.5 35.6 1337.4 33.5 1337.4 31 Z", fill: "#5a3d7a", stroke: "pen", weight: 0.85 },
      { path: "M1282 51 Q1300 38 1319 43 Q1338 38 1356 51 L1356 54 L1282 54 Z", fill: "#2c7250", stroke: "pen", weight: 0.85 },
      { path: "M1294 51 Q1319 42 1344 51", stroke: "paper", weight: 0.75 },
      { text: titleText, at: [1106, 33], size: 13, fill: "pen", spacing: 0.45 },
      { text: subtitleText, at: [1106, 50], size: 11, italic: true, fill: "trim" },
    ];
  }
  throw new Error(`Unknown genealogy vignette motif: ${motifId}`);
}

function buildGenealogy(outBase) {
  const { group, sheet, buildSourceIndex: makeIndex } = loadColdfireSheet(SHEET_ID);
  const dir = resolveSheetDir(SHEET_ID, outBase);
  const genealogy = require(path.join(ROOT, "atlas/render/genealogy.js"));
  const { cardRect } = genealogy;

  const st = makeIndex(sheet.sources);

  const houses = scopeFilter(group.entities.houses, sheet.scope.house_ids).map((h) => ({
    id: h.id,
    name: h.name,
    color: HOUSE_COLOR[h.id],
  }));

  const bandSpecs = sheet.groupings.map((g) => ({
    id: g.id,
    label: g.label,
    ...BAND_GEOM[g.id],
    kind: g.kind,
  }));

  const scopedEntities = scopeFilter(group.entities.entities, sheet.scope.entity_ids);
  const rawNodes = scopedEntities.map((e) => {
    const lay = NODE_LAYOUT[e.id];
    if (!lay) throw new Error(`Missing NODE_LAYOUT for entity "${e.id}"`);
    return {
      id: e.id,
      name: e.name,
      epithet: e.epithet,
      kind: e.kind || "person",
      house: e.house_id,
      major: Boolean(e.major),
      ...(lay.solid ? { solid: true } : {}),
      ...(lay.size ? { size: lay.size } : {}),
      ...(lay.w ? { w: lay.w } : {}),
      ...(e.aliases && e.aliases.length ? { aliases: e.aliases } : {}),
      ...(e.forms && e.forms.length
        ? {
            forms: e.forms.map((f) => ({
              name: f.name,
              kind: f.kind,
              certainty: f.certainty,
              refs: st.refs(f.refs),
              context: f.context,
              eraOrder: f.era_order,
            })),
          }
        : {}),
      era: e.era_id || e.period,
      ...(e.era_order !== undefined ? { eraOrder: e.era_order } : {}),
      ...(e.era_span ? { eraSpan: e.era_span } : {}),
      generation: lay.generation,
      locator: e.locator,
      note: e.note,
      refs: st.refs(e.refs),
      at: lay.at,
    };
  });
  const nodeById = new Map(rawNodes.map((n) => [n.id, n]));

  // Verify cards stay inside host bands with zero overlaps
  for (const n of rawNodes) {
    const r = cardRect(n);
    const b = bandSpecs[n.generation];
    if (r.x < b.left + 4 || r.x + r.w > b.right - 4 || r.y < b.top + 24 || r.y + r.h > b.bottom - 4) {
      throw new Error(
        `Coldfire genealogy card ${n.id} overflows band ${b.id}`,
      );
    }
  }
  for (let i = 0; i < rawNodes.length; i++) {
    const a = cardRect(rawNodes[i]);
    for (let j = i + 1; j < rawNodes.length; j++) {
      const b = cardRect(rawNodes[j]);
      const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
      const oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
      if (ox > -8 && oy > -8) {
        throw new Error(`Coldfire genealogy card overlap/graze: ${rawNodes[i].id} & ${rawNodes[j].id}`);
      }
    }
  }

  const midX = (idA, idB) => {
    const a = cardRect(nodeById.get(idA));
    const b = cardRect(nodeById.get(idB));
    const left = a.x < b.x ? a : b;
    const right = a.x < b.x ? b : a;
    return round((left.x + left.w + right.x) / 2);
  };

  const unions = scopeFilter(group.entities.unions, sheet.scope.union_ids).map((u) => {
    const lay = UNION_LAYOUT[u.id];
    if (!lay) throw new Error(`Missing UNION_LAYOUT for union "${u.id}"`);
    return {
      id: u.id,
      kind: u.kind,
      partners: u.partner_ids,
      ...(u.child_ids && u.child_ids.length ? { children: u.child_ids } : {}),
      at: [midX(u.partner_ids[0], u.partner_ids[1]), lay.y],
      ...(lay.busY !== undefined ? { busY: lay.busY } : {}),
      note: u.note,
    };
  });

  const scopedRels = scopeFilter(group.entities.relationships, sheet.scope.relationship_ids);
  const edges = scopedRels.map((r) => {
    const nFrom = nodeById.get(r.from_id);
    const nTo = nodeById.get(r.to_id);
    if (!nFrom || !nTo) throw new Error(`Unknown edge endpoint: ${r.from_id} -> ${r.to_id}`);
    const isCrossRow = r.kind === "identity" && Math.abs(nFrom.at[1] - nTo.at[1]) > 24;
    const via = EDGE_VIA[r.id];
    return {
      from: r.from_id,
      to: r.to_id,
      kind: r.kind,
      certainty: r.certainty,
      ...(r.layer ? { layer: r.layer } : {}),
      ...(isCrossRow ? { crossRow: true } : {}),
      ...(via ? { via } : {}),
      label: r.label,
      note: r.note,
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
    ...(p.band_id ? { panelId: p.band_id } : {}),
    ...(p.edge_lens ? { edgeLens: p.edge_lens } : {}),
    ...(p.show_forms !== undefined ? { showForms: p.show_forms } : {}),
    note: p.note,
  }));

  const annotations = sheet.annotations.map((a) => {
    const lay = ANNOTATION_LAYOUT[a.id];
    if (!lay) throw new Error(`Missing ANNOTATION_LAYOUT for "${a.id}"`);
    return {
      at: lay.at,
      width: lay.width,
      kind: a.kind,
      title: a.title,
      text: a.text,
    };
  });

  const vignettes = sheet.emblems.map((emblem) => {
    const motif = group.byId.systems_and_motifs.get(emblem.system_id);
    return {
      name: motif.name,
      note: motif.material_and_emblem_description,
      locator: motif.locator,
      refs: st.refs(motif.refs),
      marks: buildVignetteMarks(motif.id, motif.name, emblem.subheading),
    };
  });

  const geography = {
    chart: "genealogy",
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
      eras: dynEras,
      presets: dynPresets,
    },
  };

  // ── Exact Rendered-Geometry Invariant Suite ────────────────────────────────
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

  const hiddenEdges = geom.edges.filter((e) => (e.minZoom ?? 1) > 1);
  if (hiddenEdges.length > 0) throw new Error(`Hidden zoom-1 edges forbidden (${hiddenEdges.length})`);

  const piercingIssues = [];
  for (const e of geom.edges) {
    for (const n of geom.nodes) {
      if (n.id === e.from || n.id === e.to) continue;
      const r = n._rect;
      if (passage(e.pts, [r.x + 3, r.y + 3, r.x + r.w - 3, r.y + r.h - 3]) >= 1) {
        piercingIssues.push(`Card piercing: ${e.from}->${e.to} pierces ${n.id}`);
      }
    }
    for (const a of geom.annotations) {
      if (passage(e.pts, [a.at[0] - 2, a.at[1] - 2, a.at[0] + a.width + 2, a.at[1] + a.h + 2]) >= 1) {
        piercingIssues.push(`Annotation piercing: ${e.from}->${e.to} hits "${a.title}"`);
      }
    }
  }
  for (const u of geom.unions) {
    const own = new Set([...u.partnerNodes, ...u.childNodes].map((n) => n.id));
    for (const seg of [...u.partnerSegs, ...u.childSegs]) {
      for (const n of geom.nodes) {
        if (own.has(n.id)) continue;
        const r = n._rect;
        if (passage(seg.pts, [r.x + 3, r.y + 3, r.x + r.w - 3, r.y + r.h - 3]) >= 1) {
          piercingIssues.push(`Union piercing: union:${u.id} pierces ${n.id}`);
        }
      }
    }
  }
  if (piercingIssues.length > 0) {
    throw new Error(`Piercing regressions (${piercingIssues.length}):\n  ${piercingIssues.join("\n  ")}`);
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
    throw new Error(`Crossing regressions (${foundX.length}):\n  ${foundX.join("\n  ")}`);
  }

  const adj = new Map(geom.nodes.map((n) => [n.id, new Set()]));
  for (const e of geom.edges) {
    if (e.from !== e.to) {
      adj.get(e.from).add(e.to);
      adj.get(e.to).add(e.from);
    }
  }
  for (const u of geom.unions) {
    const members = [...u.partnerNodes, ...u.childNodes].map((n) => n.id);
    for (let i = 1; i < members.length; i++) {
      adj.get(members[0]).add(members[i]);
      adj.get(members[i]).add(members[0]);
    }
  }
  const orphans = geom.nodes.filter((n) => adj.get(n.id).size === 0).map((n) => n.id);
  if (orphans.length > 0) throw new Error(`Orphan nodes: ${orphans.join(", ")}`);

  const visited = new Set();
  let components = 0;
  for (const n of geom.nodes) {
    if (visited.has(n.id)) continue;
    components++;
    const stack = [n.id];
    visited.add(n.id);
    while (stack.length) {
      for (const nxt of adj.get(stack.pop())) {
        if (!visited.has(nxt)) {
          visited.add(nxt);
          stack.push(nxt);
        }
      }
    }
  }
  if (components !== 1) throw new Error(`Expected 1 connected web, found ${components} components`);

  const x0 = Math.min(...geom.nodes.map((n) => n._rect.x));
  const y0 = Math.min(...geom.nodes.map((n) => n._rect.y));
  const x1 = Math.max(...geom.nodes.map((n) => n._rect.x + n._rect.w));
  const y1 = Math.max(...geom.nodes.map((n) => n._rect.y + n._rect.h));
  const detours = [];
  for (const e of geom.edges) {
    let len = 0, maxOut = 0;
    for (let i = 1; i < e.pts.length; i++) len += Math.hypot(e.pts[i][0] - e.pts[i - 1][0], e.pts[i][1] - e.pts[i - 1][1]);
    for (const [px, py] of e.pts) maxOut = Math.max(maxOut, x0 - px, px - x1, y0 - py, py - y1);
    if ((len > 800 && maxOut > 45) || maxOut > 60) {
      detours.push(`${e.from}->${e.to} (len=${Math.round(len)}, maxOut=${Math.round(maxOut)})`);
    }
  }
  if (detours.length > 0) throw new Error(`Perimeter wire detours:\n  ${detours.join("\n  ")}`);

  const places = {
    settlements: {},
    titles: {},
    regions: Object.fromEntries(bandSpecs.map((b) => [b.label, [b.left, b.top, b.right - b.left, b.bottom - b.top]])),
  };

  // Build 5 per-volume books from sources/coldfire/entities.json tours
  const volumeBooks = sheetBooks(group, SHEET_ID).map((vol) => {
    const bookSt = buildSourceIndex(group);
    const tours = sheetTours(group, SHEET_ID, vol.work_id);
    const routes = tours.map((t) => {
      const visits = t.stops.map((v) => {
        const node = nodeById.get(v.entity_id);
        if (!node) throw new Error(`Unknown stop entity_id: ${v.entity_id}`);
        const links = validateCrossLinks(group, v.links);
        return {
          id: v.id,
          place: node.name,
          label: v.label,
          locator: v.locator,
          note: v.note,
          refs: bookSt.refs(v.refs),
          ...(links ? { links } : {}),
        };
      });
      return {
        name: t.name,
        time: t.time,
        ...(t.major ? { major: true } : {}),
        note: t.note,
        stops: visits.map((v) => v.place),
        visits,
        refs: bookSt.refs(t.refs),
      };
    });
    return {
      title: vol.title,
      series: sheet.title,
      limits: vol.limits,
      sources: bookSt.list,
      routes,
    };
  });

  const bookFiles = sheet.books.map((b) => b.file);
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
    books: bookFiles,
  };

  const staleBook = path.join(dir, "coldfire-genealogy.json");
  if (fs.existsSync(staleBook)) fs.unlinkSync(staleBook);

  tagSheet(group, SHEET_ID, { geography, places, books: volumeBooks });
  writeJSON(path.join(dir, "map.json"), map);
  writeJSON(path.join(dir, "geography.json"), geography);
  writeJSON(path.join(dir, "places.json"), places);
  volumeBooks.forEach((bk, idx) => writeJSON(path.join(dir, bookFiles[idx]), bk));
  writeStage(dir, "live");

  const stats = weigh(path.join(dir, "map.json"));
  return {
    ...stats,
    nodes: geom.nodes.length,
    unions: geom.unions.length,
    edges: geom.edges.length,
    hiddenEdges: hiddenEdges.length,
    crossings: foundX.length,
    piercings: piercingIssues.length,
    orphans: orphans.length,
    components,
    detours: detours.length,
    books: bookFiles.length,
  };
}

if (require.main === module) {
  const outBase = process.argv[2];
  const res = buildGenealogy(outBase);
  console.log(
    `coldfire-genealogy built: ${res.nodes} nodes, ${res.unions} unions, ${res.edges} zoom-1 edges (${res.hiddenEdges} hidden), ` +
      `${res.crossings} crossings, ${res.piercings} piercings, ${res.orphans} orphans, ${res.components} component(s), ` +
      `${res.detours} detours, ${(res.bytes / 1024).toFixed(1)} / ${(res.limit / 1024).toFixed(0)} KiB`,
  );
}

module.exports = { buildGenealogy };
