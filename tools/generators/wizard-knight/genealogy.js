// Pure visual renderer for Sheet 3: wizard-knight-genealogy (genealogy chart).
// Loads all houses, entities, forms, unions, relationships, eras, presets,
// annotations, vignette notes, lineage tours, and Track B citations strictly
// from sources/wizard-knight/.
// Holds ONLY row/band coordinates, palettes, node widths/anchors, edge routing
// overrides, vignette SVG engraving paths, and region camera boxes.
"use strict";

const path = require("path");
const { tree, regions } = require("../../kit/tree");
const {
  loadWKSheet,
  briefPath,
  writeCompactJSON,
  writeStage,
  resolveSheetDir,
} = require("./common");

const SHEET_ID = "wizard-knight-genealogy";

// Six horizontal realm & generation bands inside y = 66..900
const ROWS = [128, 264, 402, 542, 682, 824];
const BUS_Y = [174, 310, 448, 590, 728];

const HOUSE_COLOR = {
  upper: "#8b6d29",
  giants: "#4a6a7d",
  celidon: "#8e3535",
  griffinsford: "#2f6b47",
  aelfrice: "#74457c",
  companions: "#7b5836",
};

const BAND_BOX = {
  "band-upper": { left: 20, right: 1380, top: 66, bottom: 196 },
  "band-elders": { left: 20, right: 1380, top: 202, bottom: 334 },
  "band-courts": { left: 20, right: 1380, top: 340, bottom: 472 },
  "band-heirs": { left: 20, right: 1380, top: 478, bottom: 614 },
  "band-principal": { left: 20, right: 1380, top: 620, bottom: 752 },
  "band-below": { left: 20, right: 1380, top: 758, bottom: 900 },
};

const NODE_LAYOUT = {
  // Row 0
  pholsung: { row: 0, w: 108 },
  ymir: { row: 0, w: 112 },
  parka: { row: 0, w: 104 },
  most_high_god: { row: 0, w: 112 },
  michael: { row: 0, w: 108 },
  // Row 1
  garvaon: { row: 1, w: 96 },
  lord_beel: { row: 1, w: 108 },
  bergelmir: { row: 1, w: 98 },
  angr: { row: 1, w: 102 },
  alvit: { row: 1, w: 98 },
  valfather: { row: 1, solid: true, size: 14, w: 104 },
  frigg: { row: 1, w: 92 },
  // Row 2
  uthor: { row: 2 },
  muspel_dragon: { row: 2 },
  svon: { row: 2 },
  idnn: { row: 2 },
  king_gilling: { row: 2 },
  angrboda: { row: 2 },
  lothur: { row: 2 },
  thunor: { row: 2 },
  the_lady: { row: 2 },
  berthold_black: { row: 2 },
  mag: { row: 2 },
  // Row 3
  gaynor: { row: 3 },
  arnthor: { row: 3, solid: true, size: 14, w: 106 },
  morcaine: { row: 3 },
  setr_garsecg: { row: 3, solid: true, size: 13, w: 118 },
  lord_thiazi: { row: 3 },
  hymir: { row: 3 },
  gerda: { row: 3 },
  bold_berthold: { row: 3 },
  lost_able: { row: 3, w: 94 },
  lynnet: { row: 3 },
  vil: { row: 3 },
  old_man_toug: { row: 3 },
  // Row 4
  escan: { row: 4 },
  marder: { row: 4 },
  woddet: { row: 4 },
  hela: { row: 4 },
  heimir: { row: 4 },
  ben: { row: 4 },
  able_art: { row: 4, solid: true, size: 15, w: 122 },
  etela: { row: 4 },
  toug: { row: 4 },
  ulfa: { row: 4 },
  pouk: { row: 4 },
  // Row 5
  most_low_god: { row: 5 },
  payn: { row: 5 },
  grengarm: { row: 5 },
  smiler: { row: 5 },
  gylf: { row: 5 },
  cloud: { row: 5 },
  disiri: { row: 5, solid: true, size: 14, w: 108 },
  kulili: { row: 5, solid: true, size: 13, w: 94 },
  baki: { row: 5 },
  uri: { row: 5 },
};

const UNION_BUS_Y = {
  "union-uthor-muspel": BUS_Y[2],
  "union-valfather-frigg": BUS_Y[1],
  "union-berthold-mag": BUS_Y[2],
  "union-hymir-gerda": BUS_Y[3],
};

const EDGE_STYLE = {
  "rel-pholsung-uthor": { via: [[216, 174], [109, 174]] },
  "rel-escan-payn": { curve: -12 },
  "rel-lynnet-etela": { curve: 14 },
  "rel-vil-etela": { curve: -14 },
  "rel-old_man_toug-toug": { curve: 14 },
  "rel-old_man_toug-ulfa": { curve: -14 },
  "rel-able_art-smiler": { curve: 14 },
};

const SHIFT_X = {
  parka: -76,
  most_high_god: -52,
  michael: -28,
  garvaon: -34,
  bergelmir: -20,
  angr: -20,
  alvit: -10,
  valfather: 10,
  frigg: 10,
  lord_thiazi: -14,
  hela: -14,
  heimir: -14,
  ben: -16,
  most_low_god: -34,
  payn: -34,
  grengarm: -4,
  smiler: 4,
  gylf: 2,
  cloud: 0,
  disiri: -2,
  kulili: 16,
  baki: 28,
  uri: 36,
};

const ANNO_LAYOUT = {
  "ann-authority": { at: [1124, 92], width: 244 },
  "ann-changeling": { at: [1046, 224], width: 322 },
  "ann-dragon": { at: [268, 780], width: 244 },
};

const EXTRA_REGION_BOX = [
  [740, 340, 560, 420],
  [20, 66, 520, 830],
  [420, 66, 620, 540],
  [720, 610, 640, 290],
];

const TOUR_TINT = {
  "gen-tour-the-knight-ables-seven-world-ascent": "#2f6b47",
  "gen-tour-the-knight-blood-steel-sworn-circles": "#7b5836",
  "gen-tour-the-knight-northern-embassy-giant-captives": "#8e3535",
  "gen-tour-the-wizard-the-changeling-helm-mirror": "#2f6b47",
  "gen-tour-the-wizard-utgards-crown-blood-covenants": "#4a6a7d",
  "gen-tour-the-wizard-dragon-blood-niflheim-greenflood": "#8e3535",
};

function buildVignetteMarks(vigMeta) {
  if (vigMeta.id === "vig-seven-world-stack") {
    return [
      { path: "M560 19 L560 57", stroke: "trim", weight: 0.9 },
      { path: "M536 20 L530 24 L530 52 L536 56", stroke: "trim", weight: 0.85 },
      { path: "M584 20 L590 24 L590 52 L584 56", stroke: "trim", weight: 0.85 },
      { path: "M560 14.4 L561.1 16.5 L563.3 17 L561.1 17.5 L560 19.6 L558.9 17.5 L556.7 17 L558.9 16.5 Z", fill: "#8b6d29", stroke: "pen", weight: 0.4 },
      { path: "M548 20.5 L572 20.5 L572 23.1 L548 23.1 Z", fill: "#8b6d29", stroke: "pen", weight: 0.5 },
      { path: "M544 26 L576 26 L576 28.6 L544 28.6 Z", fill: "#b28d3b", stroke: "pen", weight: 0.5 },
      { path: "M540 31.5 L580 31.5 L580 34.1 L540 34.1 Z", fill: "#4a6a7d", stroke: "pen", weight: 0.5 },
      { path: "M536 37 L584 37 L584 40.4 L536 40.4 Z", fill: "#2f6b47", stroke: "pen", weight: 0.7 },
      { path: "M540 43.3 L580 43.3 L580 45.9 L540 45.9 Z", fill: "#74457c", stroke: "pen", weight: 0.5 },
      { path: "M544 48.8 L576 48.8 L576 51.4 L544 51.4 Z", fill: "#8e3535", stroke: "pen", weight: 0.5 },
      { path: "M548 54.3 L572 54.3 L572 56.9 L548 56.9 Z", fill: "#3a4f5e", stroke: "pen", weight: 0.5 },
      { text: vigMeta.name, at: [716, 33], size: 13, fill: "pen", spacing: 0.5 },
      { text: vigMeta.caption_subtitle, at: [716, 50], size: 11, italic: true, fill: "trim" },
    ];
  }
  return [
    { path: "M1071 30 C1060 26 1054 20 1058 16 C1062 19 1068 22 1075 25 Z", fill: "#d9c9a6", stroke: "pen", weight: 0.85 },
    { path: "M1097 30 C1108 26 1114 20 1110 16 C1106 19 1100 22 1093 25 Z", fill: "#d9c9a6", stroke: "pen", weight: 0.85 },
    { path: "M1069 39 L1070 29 C1071 21 1077 18 1084 18 C1091 18 1097 21 1098 29 L1099 39 L1093 44 L1090 37 L1078 37 L1075 44 Z", fill: "#4a6a7d", stroke: "pen", weight: 0.9 },
    { path: "M1070 31 L1098 31", stroke: "paper", weight: 0.95 },
    { path: "M1084 18 L1084 41", stroke: "paper", weight: 0.95 },
    { path: "M1074 33.5 L1081 33.5", stroke: "pen", weight: 1.3 },
    { path: "M1087 33.5 L1094 33.5", stroke: "pen", weight: 1.3 },
    { path: "M1084 51 C1078 44.5 1063 45.5 1063 51.5 C1063 57.5 1078 58.5 1084 51 Z", stroke: "#2f6b47", weight: 1.65 },
    { path: "M1084 51 C1090 44.5 1105 45.5 1105 51.5 C1105 57.5 1090 58.5 1084 51 Z", stroke: "#8e3535", weight: 1.65 },
    { path: "M1084 48.2 L1086.8 51 L1084 53.8 L1081.2 51 Z", fill: "#8b6d29", stroke: "pen", weight: 0.5 },
    { text: vigMeta.name, at: [1242, 33], size: 13, fill: "pen", spacing: 0.5 },
    { text: vigMeta.caption_subtitle, at: [1242, 50], size: 11, italic: true, fill: "trim" },
  ];
}

function buildGenealogy(outBase) {
  const { group, sheet, buildSourceIndex } = loadWKSheet(SHEET_ID);
  const geoSrc = buildSourceIndex(sheet.sources);

  const t = tree({ rows: ROWS, left: 28, right: 1372, gap: 15, couple: 34 });

  // Add all 56 scoped entities in canonical layout order
  for (const eid of sheet.scope.entity_ids) {
    const ent = group.byId.entities.get(eid);
    const lay = NODE_LAYOUT[eid];
    const more = {
      house: ent.house,
      ...(ent.genealogy_kind ? { kind: ent.genealogy_kind } : {}),
      ...(ent.major ? { major: true } : {}),
      ...(lay.solid ? { solid: true } : {}),
      ...(lay.size ? { size: lay.size } : {}),
      ...(ent.status && ent.status !== "canonical" ? { status: ent.status } : {}),
      ...(lay.w ? { w: lay.w } : {}),
      eraSpan: ent.era_span,
      ...(ent.forms && ent.forms.length
        ? {
            forms: ent.forms.map((f) => ({
              name: f.name,
              kind: f.kind,
              context: f.context,
              ...(f.certainty && f.certainty !== "canonical" ? { certainty: f.certainty } : {}),
              eraOrder: f.era_order,
            })),
          }
        : {}),
      note: ent.note,
      locator: ent.locator,
      refs: geoSrc.refs(ent.refs),
    };
    t.person(eid, lay.row, ent.name, ent.epithet, more);
  }

  // Add all 11 scoped unions
  for (const uid of sheet.scope.union_ids) {
    const u = group.byId.unions.get(uid);
    t.marry(u.partners[0], u.partners[1], u.children || [], {
      kind: u.kind,
      ...(UNION_BUS_Y[uid] !== undefined ? { busY: UNION_BUS_Y[uid] } : {}),
      certainty: u.certainty,
      ...(u.label ? { label: u.label } : {}),
      note: u.note,
    });
  }

  // Add all 40 scoped edges
  for (const rid of sheet.scope.relationship_ids) {
    const rel = group.byId.relationships.get(rid);
    const st = EDGE_STYLE[rid] || {};
    t.link(rel.from, rel.to, rel.kind, {
      certainty: rel.certainty,
      ...(st.via ? { via: st.via } : {}),
      ...(st.curve !== undefined ? { curve: st.curve } : {}),
      ...(rel.label ? { label: rel.label } : {}),
      note: rel.note,
    });
  }

  const laid = t.layout({ rounds: 120 });
  if (laid.crossings.length) {
    throw new Error(`Genealogy layout still has crossings:\n  ${laid.crossings.join("\n  ")}`);
  }

  const nodeMap = new Map(laid.nodes.map((n) => [n.id, n]));
  for (const [id, dx] of Object.entries(SHIFT_X)) {
    const n = nodeMap.get(id);
    if (n) n.at[0] = Math.round((n.at[0] + dx) * 10) / 10;
  }
  const valUnion = laid.unions.find((u) => u.partners.includes("valfather"));
  if (valUnion) valUnion.at[0] = Math.round((valUnion.at[0] + 10) * 10) / 10;
  const pholUthor = laid.edges.find((e) => e.from === "pholsung" && e.to === "uthor");
  if (pholUthor) {
    pholUthor.via = [
      [nodeMap.get("pholsung").at[0], BUS_Y[0]],
      [nodeMap.get("uthor").at[0], BUS_Y[0]],
    ];
  }

  const houses = sheet.scope.house_ids.map((hid) => {
    const h = group.byId.houses.get(hid);
    return { id: h.id, name: h.name, color: HOUSE_COLOR[hid], note: h.note };
  });

  const bands = sheet.tier_band_labels.map((b) => ({
    id: b.id,
    label: b.label,
    ...BAND_BOX[b.id],
    kind: b.kind,
  }));

  const eras = group.entities.genealogy_eras.map((er) => ({
    id: er.id,
    label: er.label,
    shortLabel: er.short_label,
    order: er.order,
    dates: er.dates,
    note: er.note,
  }));

  const presets = group.entities.genealogy_presets.map((pr) => ({
    id: pr.id,
    label: pr.label,
    note: pr.note,
    mode: pr.mode,
    ...(pr.era ? { era: pr.era } : {}),
    ...(pr.era_mode ? { eraMode: pr.era_mode } : {}),
    ...(pr.focus_id ? { focusId: pr.focus_id } : {}),
    ...(pr.direction ? { direction: pr.direction } : {}),
    ...(pr.depth !== undefined ? { depth: pr.depth } : {}),
    edgeLens: pr.edge_lens,
    showForms: pr.show_forms,
  }));

  const annotations = group.entities.genealogy_annotations.map((ann) => ({
    ...ANNO_LAYOUT[ann.id],
    kind: ann.kind,
    title: ann.title,
    text: ann.text,
  }));

  const vignettes = group.entities.genealogy_vignette_notes.map((v) => ({
    name: v.name,
    locator: v.locator,
    refs: geoSrc.refs(v.refs),
    note: v.note,
    marks: buildVignetteMarks(v),
  }));

  const geography = {
    chart: "genealogy",
    brief: briefPath(group.manifest, sheet),
    subtitle: sheet.subtitle,
    cartouche: [164, 36],
    vignettes,
    houses,
    bands,
    nodes: laid.nodes,
    unions: laid.unions,
    edges: laid.edges,
    keyLabels: group.entities.key_labels,
    dynamic: { eras, presets },
    annotations,
    note: sheet.note,
    sources: geoSrc.list,
  };

  const extraRegions = {};
  sheet.region_labels.forEach((label, idx) => {
    extraRegions[label] = EXTRA_REGION_BOX[idx];
  });
  const places = { regions: { ...regions(bands), ...extraRegions } };

  const renderTourBook = (volumeId) => {
    const bSrc = buildSourceIndex();
    const volTours = group.entities.tours.filter((tr) => tr.volume === volumeId);
    const routes = volTours.map((tr) => {
      const visits = tr.visits.map((v) => ({
        id: v.id,
        place: v.place,
        label: v.label,
        locator: v.locator,
        note: v.note,
        refs: bSrc.refs(v.refs),
        ...(v.cross_links && v.cross_links.length ? { links: v.cross_links } : {}),
      }));
      return {
        name: tr.name,
        time: tr.time,
        major: Boolean(tr.major),
        tint: TOUR_TINT[tr.id],
        note: tr.note,
        refs: bSrc.refs(tr.refs),
        stops: visits.map((v) => v.place),
        visits,
      };
    });
    return {
      title: volTours[0].book_title,
      unit: "book",
      limits: group.entities.book_limits[volumeId],
      routes,
      sources: bSrc.list,
    };
  };

  const book01 = renderTourBook("the-knight");
  const book02 = renderTourBook("the-wizard");

  const mapDoc = {
    version: 1,
    id: SHEET_ID,
    name: sheet.name,
    title: sheet.title,
    author: sheet.author,
    category: sheet.category,
    layout: "dense",
    preview: [14, 14, 1372, 932],
    geography: "geography.json",
    places: "places.json",
    books: ["book-01.json", "book-02.json"],
  };

  const dir = resolveSheetDir(SHEET_ID, outBase);
  writeCompactJSON(path.join(dir, "map.json"), mapDoc);
  writeCompactJSON(path.join(dir, "geography.json"), geography);
  writeCompactJSON(path.join(dir, "places.json"), places);
  writeCompactJSON(path.join(dir, "book-01.json"), book01);
  writeCompactJSON(path.join(dir, "book-02.json"), book02);
  writeStage(dir, "live");

  return {
    dir,
    spec: path.join(dir, "map.json"),
    nodes: laid.nodes.length,
    unions: laid.unions.length,
    edges: laid.edges.length,
    crossings: laid.crossings.length,
  };
}

if (require.main === module) {
  const outBase = process.argv[2] || undefined;
  const info = buildGenealogy(outBase);
  console.log(
    `Built ${SHEET_ID} -> ${info.dir} (${info.nodes} nodes, ${info.unions} unions, ${info.edges} edges, ${info.crossings} crossings)`,
  );
}

module.exports = { buildGenealogy };
