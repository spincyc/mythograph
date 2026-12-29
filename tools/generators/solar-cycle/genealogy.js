// Pure visual standard-3 genealogy renderer for `solar-cycle-genealogy`
// (4 linked generational strata across Urth, Mainframe, Viron, and Blue & Green).
// Reads 100% of houses, eras, entities, forms, unions, relationships, epithets,
// key labels, presets, annotations, tours, and Track B citations strictly from
// `sources/solar-cycle/` via `./common.js`.
// Paints cast.js portrait medallions and cosmological masthead crests via
// `./genealogy-art.js` into geography.vignettes, staying strictly under 96 KiB.
"use strict";

const path = require("node:path");
const { round } = require("../../kit/shapes");
const { weigh } = require("../../kit/write");
const {
  ROOT,
  getGroup,
  getSheet,
  resolveSheetDir,
  scopeFilter,
  writeCompactJSON,
  writeStage,
  sheetTours,
} = require("./common");
const { tagSheet } = require("../../kit/source");
const {
  buildPortraitMarks,
  checkPortraitClearance,
  buildMastheadMarks,
} = require("./genealogy-art");

const SHEET_ID = "solar-cycle-genealogy";

// ── Cohesive Four-Stratum Solar Cycle Palette & Stepped Band Geometry ───────
const HOUSE_COLOR = {
  "urth-typhon": "#8f352e",
  "severian-commonwealth": "#4b3e72",
  "whorl-mainframe": "#9c6816",
  "blue-green-silkhorn": "#246e68",
};

const HOUSE_SHORT_NAME = {
  "severian-commonwealth": "Severian & the Commonwealth",
  "whorl-mainframe": "The Whorl & Mainframe gods",
  "blue-green-silkhorn": "Blue, Green & SilkHorn",
};

// Varied band heights mirroring the generational depth of each world
// (74u apex -> 240u 3-gen New Sun -> 266u 4-tier Whorl -> 210u Short Sun).
const BAND_GEOM = {
  "urth-typhon": { left: 26, right: 1374, top: 66, bottom: 140, kind: "world" },
  "severian-commonwealth": { left: 26, right: 1374, top: 146, bottom: 386, kind: "world" },
  "whorl-mainframe": { left: 26, right: 1374, top: 392, bottom: 658, kind: "world" },
  "blue-green-silkhorn": { left: 26, right: 1374, top: 664, bottom: 874, kind: "world" },
};

const BAND_ORDER = [
  "urth-typhon",
  "severian-commonwealth",
  "whorl-mainframe",
  "blue-green-silkhorn",
];

// Schema kind mappings (non-visual source kinds -> genealogy chart schema enums)
const NODE_KIND_MAP = {
  person: "person",
  deity: "god",
  angel: "god",
  alien: "person",
  construct: "ai",
  cyborg: "composite",
  animal: "animal",
};

// Consistent composite (⊕) card badges for every composite / joined-in-one figure
// on the plate (Typhon, Old Autarch, Jonas, Maytera Rose, Maytera Marble, SilkHorn).
// Dr. Talos remains a crafted homunculus ("ai" from entities.json "construct"), never a "clone".
const NODE_KIND_OVERRIDE = {
  typhon: "composite",
  "old-autarch": "composite",
  "maytera-marble": "composite",
  silkhorn: "composite",
};

const FORM_KIND_MAP = {
  name: "name",
  alias: "alias",
  title: "title",
  office: "title",
  disguise: "disguise",
  mask: "disguise",
  transformation: "transformation",
  state: "transformation",
  "true-form": "transformation",
  incarnation: "incarnation",
  aspect: "incarnation",
  monument: "alias",
  identity: "identity",
};

// 57 entities across 4 linked generational strata:
//   Stratum 0 (Urth & Typhon):       1 row  (cy = 112)
//   Stratum 1 (Severian):            3 true descending generations (cy = 192, 266, 342)
//   Stratum 2 (Whorl & Mainframe):   4 tiers (cy = 430, 492..506, 578, 634)
//   Stratum 3 (Blue, Green):         2 rows (cy = 744, 818)
const NODE_LAYOUT = {
  // ── Stratum 0: Urth & Typhon’s dynasty (5 cards, balanced across the header) ─
  baldanders: { at: [236, 112], generation: 0, size: 13 },
  "dr-talos": { at: [420, 112], generation: 0, size: 13 },
  typhon: { at: [984, 112], generation: 0, solid: true, size: 15 },
  piaton: { at: [1136, 112], generation: 0, size: 13 },
  cilinia: { at: [1286, 112], generation: 0, size: 13 },

  // ── Stratum 1: Severian & the Commonwealth (16 cards, 3 descending gens) ──
  // Gen 1a (Grandparents & Mountain Parents, cy = 192)
  dorcas: { at: [736, 192], generation: 1, size: 13 },
  "old-boatman": { at: [896, 192], generation: 1, size: 12.5 },
  becan: { at: [1014, 192], generation: 1, size: 12.5 },
  casdoe: { at: [1142, 192], generation: 1, size: 13 },

  // Gen 1b (Parents, Exultants & Troupe, cy = 266)
  jolenta: { at: [82, 266], generation: 1, size: 13 },
  jonas: { at: [208, 266], generation: 1, size: 13 },
  vodalus: { at: [338, 266], generation: 1, size: 13 },
  thea: { at: [472, 266], generation: 1, size: 13 },
  thecla: { at: [614, 266], generation: 1, size: 13 },
  ouen: { at: [824, 266], generation: 1, size: 13 },
  catherine: { at: [992, 266], generation: 1, size: 13 },

  // Gen 1c (Severian, Autarchs & Wards, cy = 342)
  miles: { at: [208, 342], generation: 1, size: 13 },
  "old-autarch": { at: [460, 342], generation: 1, size: 13 },
  severian: { at: [762, 342], generation: 1, solid: true, size: 15 },
  valeria: { at: [946, 342], generation: 1, size: 13 },
  "little-severian": { at: [1110, 342], generation: 1, size: 13 },

  // ── Stratum 2: The Whorl & Mainframe gods (23 cards, 4 tiers) ─────────────
  // Tier 2a (Mainframe Triad, cy = 430)
  kypris: { at: [794, 430], generation: 2, size: 13 },
  pas: { at: [994, 430], generation: 2, solid: true, size: 15 },
  echidna: { at: [1172, 430], generation: 2, size: 13 },

  // Tier 2b (Tussah, 7 Divine Children in a stepped pediment rhythm, and Rose)
  "calde-tussah": { at: [252, 502], generation: 2, size: 13 },
  tartaros: { at: [426, 498], generation: 2, size: 13 },
  sphigx: { at: [530, 506], generation: 2, size: 13 },
  hierax: { at: [640, 498], generation: 2, size: 13 },
  thelxiepeia: { at: [755, 506], generation: 2, size: 12.5 },
  molpe: { at: [865, 498], generation: 2, size: 12.5 },
  phaea: { at: [974, 506], generation: 2, size: 12.5 },
  scylla: { at: [1098, 494], generation: 2, size: 13 },
  "maytera-rose": { at: [1298, 506], generation: 2, size: 13 },

  // Tier 2c (Auk=Chenille, Silk=Hyacinth, Hammerstone=Marble, Blood, cy = 578)
  auk: { at: [110, 578], generation: 2, size: 13 },
  chenille: { at: [262, 578], generation: 2, size: 13 },
  "patera-silk": { at: [468, 578], generation: 2, solid: true, size: 15 },
  hyacinth: { at: [618, 578], generation: 2, size: 13 },
  "corporal-hammerstone": { at: [925, 578], generation: 2, size: 13 },
  "maytera-marble": { at: [1114, 578], generation: 2, size: 13 },
  blood: { at: [1298, 578], generation: 2, size: 13 },

  // Tier 2d (Bison=Mint, Olivine, Mucor, cy = 634)
  "calde-bison": { at: [128, 634], generation: 2, size: 13 },
  "maytera-mint": { at: [300, 634], generation: 2, size: 13 },
  olivine: { at: [1026, 634], generation: 2, size: 12.5 },
  mucor: { at: [1204, 634], generation: 2, size: 13 },

  // ── Stratum 3: Blue, Green & SilkHorn (13 cards, 2 rows) ──────────────────
  // Row 3a (SilkHorn, The Mother, Seawrack, Nettle=Horn, Babbie, cy = 744)
  silkhorn: { at: [184, 744], generation: 3, solid: true, size: 15 },
  "the-mother": { at: [358, 744], generation: 3, size: 13 },
  seawrack: { at: [528, 744], generation: 3, size: 13 },
  nettle: { at: [816, 744], generation: 3, size: 13 },
  horn: { at: [1006, 744], generation: 3, solid: true, size: 15 },
  babbie: { at: [1268, 744], generation: 3, size: 13 },

  // Row 3b (Daisy=Hoof, Vadsig=Hide, Sinew -> Jahlee -> Krait, cy = 818)
  daisy: { at: [262, 818], generation: 3, size: 13 },
  hoof: { at: [414, 818], generation: 3, size: 13 },
  vadsig: { at: [552, 818], generation: 3, size: 13 },
  hide: { at: [684, 818], generation: 3, size: 13 },
  sinew: { at: [873, 818], generation: 3, size: 13 },
  jahlee: { at: [1024, 818], generation: 3, size: 13 },
  krait: { at: [1244, 818], generation: 3, size: 13 },
};

const FOCUS_ONLY = new Set();

const UNION_LAYOUT = {
  "union-dorcas-boatman": { y: 192, busY: 228 },
  "union-becan-casdoe": { y: 192, busY: 306 },
  "union-vodalus-thea": { y: 266 },
  "union-ouen-catherine": { y: 266, busY: 302 },
  "union-severian-valeria": { y: 342 },
  "union-pas-kypris": { y: 430 },
  "union-pas-echidna": { y: 430, busY: 468 },
  "union-marble-hammerstone": { y: 578, busY: 606 },
  "union-silk-hyacinth": { y: 578 },
  "union-auk-chenille": { y: 578 },
  "union-bison-mint": { y: 634 },
  "union-horn-nettle": { y: 744, busY: 781 },
  "union-hide-vadsig": { y: 818 },
  "union-hoof-daisy": { y: 818 },
};

// Explicit planar orthogonal corridors: 0 crossings, 0 line-on-line overlaps,
// 0 card/annotation piercings, 0 band-title strikes, >= 12u parallel spacing.
const EDGE_VIA = {
  // ── Stratum 0 -> Stratum 1 & Stratum 2 spines ─────────────────────────────
  "rel-talos-jolenta-creation": [[420, 141], [82, 141]],
  "rel-typhon-cilinia-bio": [[984, 83], [1286, 83]],
  "rel-typhon-pas-reclone": [[1024, 141], [1214, 141], [1214, 402], [994, 402]],
  "rel-cilinia-scylla-reclone": [[1346, 140], [1346, 468], [1152, 468]],

  // ── Stratum 1 intra-band corridors ────────────────────────────────────────
  "rel-dorcas-severian-liaison": [[728, 224], [728, 314]],
  "rel-thecla-severian-memory": [[614, 296], [696, 296]],
  "rel-old-autarch-severian-memory": [[460, 310], [684, 310]],
  "rel-severian-old-autarch-sub": [[700, 370], [460, 370]],
  "rel-valeria-severian-sub": [[946, 314], [816, 314]],
  "rel-severian-little-severian": [[784, 372], [1110, 372]],
  "rel-cc-severian-jolenta-liaison": [[728, 382], [82, 382]],

  // ── Stratum 2 intra-band corridors (short, unbundled, 0 crossings) ────────
  // Pas -> Silk runs at y=455 (strictly ABOVE union-pas-echidna busY=468 in
  // both canonical atlas and 2.6x Y-stretched panel preset!)
  "rel-pas-silk-eugenics": [[954, 455], [354, 455], [354, 528], [468, 528]],
  "rel-tussah-chenille-bio": [[262, 532]],
  "rel-tussah-silk-adoptive": [[306, 540], [438, 540]],
  "rel-silk-tussah-sub": [[418, 552], [290, 552]],
  "rel-silk-chenille-kin": [[374, 578], [320, 578]],
  "rel-mint-silk-sub": [[300, 606], [420, 606]],
  "rel-rose-blood-bio": [[1310, 534], [1310, 560]],
  "rel-rose-marble-memory": [[1268, 536], [1106, 536]],
  "rel-marble-rose-sub": [[1124, 548], [1286, 548]],
  "rel-blood-mucor-adoptive": [[1298, 606], [1230, 606]],
  "rel-marble-mucor-kin": [[1136, 606], [1178, 606]],

  // ── Stratum 2 -> Stratum 3 heritage spines ────────────────────────────────
  "rel-silk-silkhorn-composite": [[442, 658], [184, 658]],
  "rel-mucor-babbie-patron": [[1204, 688], [1268, 688]],

  // ── Stratum 3 intra-band corridors (generous 18–26u Seawrack headroom!) ───
  "rel-horn-silkhorn-composite": [[988, 688], [202, 688]],
  "rel-horn-seawrack-liaison": [[964, 700], [556, 700]],
  "rel-silkhorn-seawrack-bond": [[220, 708], [500, 708]],
  "rel-horn-babbie-foster": [[1038, 708], [1240, 708]],
  "rel-horn-krait-adoptive": [[1044, 776], [1244, 776]],
  "rel-jahlee-krait-parent": [[1048, 848], [1244, 848]],
  "rel-silkhorn-hoof-foster": [[174, 850], [414, 850]],
  "rel-silkhorn-hide-foster": [[174, 850], [684, 850]],
  "rel-silkhorn-jahlee-adoptive": [[156, 864], [1004, 864]],
};

const ANNOTATION_LAYOUT = {
  "ann-non-collapse": { at: [148, 164], width: 280 },
  "ann-tussah-blood-lineage": { at: [38, 412], width: 302 },
};

// 15 cast.js portrait medallions — EVERY portrait directly paired & bracket-tethered
// to its own figure's card across all four strata (zero detached portraits).
const PORTRAITS = [
  // Stratum 0
  { id: "typhon", for: "typhon", who: "typhon", state: "monarch", x: 874, y: 112, r: 19, ground: "#2c1c20", rim: "#d4a64a" },
  // Stratum 1
  { id: "thecla", for: "thecla", who: "thecla", state: "court", x: 572, y: 212, r: 17.5, ground: "#1e1a2e", rim: "#8a78b0" },
  { id: "dorcas", for: "dorcas", who: "dorcas", x: 626, y: 192, r: 18, ground: "#222c3c", rim: "#8a78b0" },
  { id: "severian", for: "severian", who: "severian", state: "journeyman", x: 636, y: 342, r: 19, ground: "#1a1624", rim: "#b5924a" },
  // Stratum 2
  { id: "kypris", for: "kypris", who: "kypris", x: 696, y: 430, r: 18, ground: "#301e26", rim: "#d4a64a" },
  { id: "echidna", for: "echidna", who: "echidna", x: 1278, y: 430, r: 18, ground: "#1a2428", rim: "#c4943a" },
  { id: "scylla", for: "scylla", who: "scylla", x: 1196, y: 494, r: 17, ground: "#2c1c1e", rim: "#c47e36" },
  { id: "silk", for: "patera-silk", who: "patera-silk", state: "calde", x: 488, y: 630, r: 19, ground: "#1c222a", rim: "#d4a64a" },
  // Stratum 3
  { id: "silkhorn", for: "silkhorn", who: "silkhorn", state: "traveler", x: 76, y: 744, r: 19, ground: "#162826", rim: "#d4a64a" },
  { id: "seawrack", for: "seawrack", who: "seawrack", x: 620, y: 744, r: 18, ground: "#143038", rim: "#5ca6a8" },
  { id: "nettle", for: "nettle", who: "nettle", x: 716, y: 744, r: 18, ground: "#2c221e", rim: "#56a69a" },
  { id: "horn", for: "horn", who: "horn", state: "student", x: 1116, y: 744, r: 19, ground: "#1c2c2a", rim: "#56a69a" },
  { id: "sinew", for: "sinew", who: "sinew", x: 794, y: 818, r: 17, ground: "#1f2a20", rim: "#56a69a" },
  { id: "jahlee", for: "jahlee", who: "jahlee", state: "human", x: 1132, y: 818, r: 17, ground: "#2a1820", rim: "#a85652" },
  { id: "krait", for: "krait", who: "krait", state: "human", x: 1344, y: 818, r: 17, ground: "#1e1c24", rim: "#7a768a" },
];

const PRESET_MODE = {
  "all-solar-cycle": { mode: "atlas" },
  "blue-green-silkhorn-panel": { mode: "panel", panelId: "blue-green-silkhorn" },
  "severian-identity-web": { mode: "panel", panelId: "severian-commonwealth" },
  "typhon-pas-mainframe": { mode: "panel", panelId: "whorl-mainframe" },
};

function generate(outBase) {
  const group = getGroup();
  const loaded = getSheet(SHEET_ID);
  const sheet = loaded.sheet;
  const st = loaded.buildSourceIndex([]);
  const dir = resolveSheetDir(SHEET_ID, outBase);
  const genealogy = require(path.join(ROOT, "atlas/render/genealogy.js"));
  const { auditLinks } = require("../../kit/route-links");
  const { plateCard } = genealogy;

  const captions = sheet.wording?.captions || {};
  const houseName = (h) => (h.id === "urth-typhon" ? captions["house-urth-typhon"] : HOUSE_SHORT_NAME[h.id]) || h.name;
  const scopedHouses = scopeFilter(group.entities.houses, sheet.scope.house_ids);
  const houses = scopedHouses.map((h) => ({
    id: h.id,
    name: houseName(h),
    color: HOUSE_COLOR[h.id],
    note: h.note,
  }));

  const bandSpecs = BAND_ORDER.map((hid) => {
    const h = group.byId.houses.get(hid);
    return {
      id: h.id,
      label: houseName(h),
      tint: HOUSE_COLOR[hid],
      ...BAND_GEOM[hid],
    };
  });

  const scopedEras = scopeFilter(group.entities.eras, sheet.scope.era_ids);
  const eraOrderById = new Map(scopedEras.map((er, idx) => [er.id, idx]));
  const eraLabelById = new Map(scopedEras.map((er) => [er.id, er.label]));

  const entitySet = new Set(sheet.scope.entity_ids);
  const scopedEntities = scopeFilter(group.entities.entities, sheet.scope.entity_ids);
  const epithets = sheet.wording?.epithets || {};

  const rawNodes = scopedEntities.map((e) => {
    const lay = NODE_LAYOUT[e.id];
    if (!lay) throw new Error(`Missing NODE_LAYOUT for entity "${e.id}"`);
    const nodeKind = NODE_KIND_OVERRIDE[e.id] || NODE_KIND_MAP[e.kind] || "person";
    const ep = epithets[e.id] ?? e.epithet;
    const base = {
      id: e.id,
      name: e.name,
      epithet: ep,
      kind: nodeKind,
      ...(e.certainty !== "canonical" ? { status: e.certainty } : {}),
      house: e.house_id,
      world: e.world,
      major: Boolean(e.major),
      ...(lay.solid ? { solid: true } : {}),
      ...(lay.size ? { size: lay.size } : {}),
      ...(e.aliases && e.aliases.length ? { aliases: e.aliases } : {}),
      ...(e.route_names && e.route_names.length ? { routeNames: e.route_names } : {}),
      ...(e.forms && e.forms.length
        ? {
            forms: e.forms.map((f) => ({
              name: f.name,
              kind: FORM_KIND_MAP[f.kind] || "alias",
              certainty: f.certainty || "canonical",
              ...(f.era_id || f.period ? { era: eraLabelById.get(f.era_id) || f.period } : {}),
              ...(eraOrderById.has(f.era_id) ? { eraOrder: eraOrderById.get(f.era_id) } : {}),
              refs: st.refs(f.refs),
              context: f.context,
            })),
          }
        : {}),
      era: eraLabelById.get(e.era_id) || e.period,
      eraOrder: eraOrderById.get(e.era_id),
      generation: lay.generation,
      locator: e.locator,
      note: e.note,
      refs: st.refs(e.refs),
      at: lay.at,
    };
    const r = plateCard({ ...base, broad: true });
    return { ...base, w: r.w, h: r.h };
  });
  const nodeById = new Map(rawNodes.map((n) => [n.id, n]));

  const layoutErrors = [];
  for (const n of rawNodes) {
    const r = plateCard(n);
    const b = bandSpecs[n.generation];
    if (r.x < b.left + 4 || r.x + r.w > b.right - 4 || r.y < b.top + 18 || r.y + r.h > b.bottom - 2) {
      layoutErrors.push(
        `Card ${n.id} [${round(r.x)}..${round(r.x + r.w)}, ${round(r.y)}..${round(r.y + r.h)}] overflows band ${b.id} [${b.left}..${b.right}, ${b.top}..${b.bottom}]`,
      );
    }
  }
  for (let i = 0; i < rawNodes.length; i++) {
    const a = plateCard(rawNodes[i]);
    for (let j = i + 1; j < rawNodes.length; j++) {
      const b = plateCard(rawNodes[j]);
      const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
      const oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
      if (ox > -6 && oy > -6) {
        layoutErrors.push(
          `Card overlap/graze: ${rawNodes[i].id} & ${rawNodes[j].id} (ox=${ox.toFixed(1)}, oy=${oy.toFixed(1)})`,
        );
      }
    }
  }

  const midX = (idA, idB) => {
    const a = plateCard(nodeById.get(idA));
    const b = plateCard(nodeById.get(idB));
    const left = a.x < b.x ? a : b;
    const right = a.x < b.x ? b : a;
    return round((left.x + left.w + right.x) / 2);
  };

  const unions = scopeFilter(group.entities.unions, sheet.scope.union_ids).map((u) => {
    const lay = UNION_LAYOUT[u.id];
    if (!lay) throw new Error(`Missing UNION_LAYOUT for union "${u.id}"`);
    const kids = (u.child_ids || []).filter((cid) => entitySet.has(cid));
    return {
      id: u.id,
      kind: u.kind,
      certainty: u.certainty || "canonical",
      partners: u.partner_ids,
      ...(kids.length ? { children: kids } : {}),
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
    const via = EDGE_VIA[r.id];
    const focusOnly = FOCUS_ONLY.has(r.id);
    return {
      from: r.from_id,
      to: r.to_id,
      kind: r.kind,
      certainty: r.certainty || "canonical",
      layer: r.layer === "structural" ? "structural" : "overlay",
      ...(focusOnly ? { minZoom: 16 } : {}),
      ...(via && !focusOnly ? { via } : {}),
      label: r.label,
      note: r.note,
    };
  });

  const dynEras = scopedEras.map((er, idx) => ({
    id: er.id,
    order: idx,
    label: er.label,
    dates: er.dates,
    note: er.note,
  }));

  const dynPresets = sheet.presets.map((p) => {
    const pm = PRESET_MODE[p.id] || { mode: "atlas" };
    return {
      id: p.id,
      label: p.label,
      mode: pm.mode,
      ...(pm.panelId ? { panelId: pm.panelId } : {}),
      note: p.note,
    };
  });

  const annotations = sheet.annotations.map((a) => {
    const lay = ANNOTATION_LAYOUT[a.id];
    if (!lay) throw new Error(`Missing ANNOTATION_LAYOUT for "${a.id}"`);
    return {
      at: lay.at,
      width: lay.width,
      kind: "note",
      title: a.title,
      text: a.note,
    };
  });

  const leftEra = scopedEras[1];
  const rightEra = scopedEras[3];
  const vignettes = [
    {
      name: leftEra.label,
      note: leftEra.note,
      locator: leftEra.locator,
      refs: st.refs(leftEra.refs),
      marks: buildMastheadMarks("left"),
    },
    {
      name: rightEra.label,
      note: rightEra.note,
      locator: rightEra.locator,
      refs: st.refs(rightEra.refs),
      marks: buildMastheadMarks("right"),
    },
  ];

  const geography = {
    chart: "genealogy",
    subtitle: sheet.subtitle,
    cartouche: [700, 34],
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
      eras: dynEras,
      presets: dynPresets,
    },
  };

  // ── Exact Standard-3 Rendered-Geometry Verification Suite ─────────────────
  const geom = genealogy.prepare({ ...geography, standard: 3 });
  vignettes.push({
    name: captions["vignette-cast-portraits"],
    note: sheet.note,
    locator: captions["vignette-cast-locator"],
    refs: st.refs(["ns1-ch01", "ls1-ch01", "ss1-ch01"]),
    marks: buildPortraitMarks(PORTRAITS, geom.nodeById),
  });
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
  const titleHits = geom.bands.filter((b) => !b._title.clear).map((b) => `Band title struck: ${b.label}`);
  const unsig = genealogy.unsigned(geom).map((e) => `Unsigned edge: ${e.from}->${e.to} (${e.kind}, clear=${e._clear})`);
  const portraitHits = checkPortraitClearance(PORTRAITS, geom);

  // Connected component count at zoom 1
  const adj = new Map(geom.nodes.map((n) => [n.id, new Set()]));
  for (const e of geom.edges.filter((x) => (x.minZoom ?? 1) <= 1)) {
    adj.get(e.from).add(e.to);
    adj.get(e.to).add(e.from);
  }
  for (const u of geom.unions) {
    const members = [...u.partnerNodes, ...u.childNodes].map((n) => n.id);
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

  if (process.env.SOLAR_GENE_DIAG) {
    console.log(
      `DIAG layout=${layoutErrors.length} overlaps=${audit.overlaps.length} pierced=${audit.pierced.length} crossings=${audit.crossings.length} titles=${titleHits.length} unsigned=${unsig.length} portraits=${portraitHits.length} islands=${islands.map((c) => c.length).join("+")}`,
    );
    for (const s of layoutErrors) console.log("  LAY:", s);
    for (const s of audit.overlaps) console.log("  OVL:", s);
    for (const s of audit.pierced) console.log("  PRC:", s);
    for (const s of audit.crossings) console.log("  X  :", s);
    for (const s of titleHits) console.log("  TTL:", s);
    for (const s of unsig) console.log("  SGN:", s);
    for (const s of portraitHits) console.log("  PRT:", s);
  } else {
    const allErrs = [
      ...layoutErrors,
      ...audit.overlaps,
      ...audit.pierced,
      ...audit.crossings,
      ...titleHits,
      ...unsig,
      ...portraitHits,
    ];
    if (allErrs.length) {
      throw new Error(`Geometry errors (${allErrs.length}):\n  ${allErrs.join("\n  ")}`);
    }
  }

  const places = {
    settlements: {},
    titles: {},
    regions: Object.fromEntries(
      bandSpecs.map((b) => [b.label, [b.left, b.top, b.right - b.left, b.bottom - b.top]]),
    ),
  };

  // Curated companion lineage tours from sources/solar-cycle/sheets/solar-cycle-genealogy.json
  const bookSt = loaded.buildSourceIndex([]);
  const TOUR_TINT = {
    "tour-arc1-severian": "#4b3e72",
    "tour-arc2-whorl": "#9c6816",
    "tour-arc3-short-sun": "#246e68",
    "tour-cross-cycle-bridge": "#8f352e",
  };
  const routes = sheetTours(group, SHEET_ID).map((t, idx) => {
    const visits = t.stops.map((step) => {
      const node = nodeById.get(step.entity_id);
      if (!node) throw new Error(`Unknown tour stop target_id: ${step.entity_id}`);
      return {
        id: `${t.id}/${step.id}`,
        place: node.name,
        label: step.label,
        locator: step.locator,
        note: step.note,
        refs: bookSt.refs(step.refs),
      };
    });
    const allRefs = [...new Set(t.stops.flatMap((step) => step.refs || []))];
    return {
      name: t.name,
      major: idx === 0 || idx === 3,
      tint: TOUR_TINT[t.id],
      note: t.note,
      stops: visits.map((v) => v.place),
      visits,
      refs: bookSt.refs(allRefs),
    };
  });

  const book01 = {
    title: sheet.title,
    series: sheet.title,
    limits: sheet.note,
    sources: bookSt.list,
    routes,
  };

  const mapDoc = {
    version: 1,
    standard: 3,
    tier: sheet.tier || "relations",
    id: sheet.sheet_id,
    name: sheet.name,
    title: sheet.title,
    author: sheet.author,
    category: sheet.category,
    layout: "dense",
    preview: [14, 14, 1372, 932],
    geography: "geography.json",
    places: "places.json",
    books: ["lineages.json"],
  };

  tagSheet(group, SHEET_ID, { geography, places, books: [book01] });

  writeCompactJSON(path.join(dir, "map.json"), mapDoc);
  writeCompactJSON(path.join(dir, "geography.json"), geography);
  writeCompactJSON(path.join(dir, "places.json"), places);
  writeCompactJSON(path.join(dir, "lineages.json"), book01);
  writeStage(dir, "live");

  const { bytes, limit } = weigh(path.join(dir, "map.json"));
  const restEdges = edges.filter((e) => (e.minZoom ?? 1) <= 1).length;
  console.log(
    `Generated ${SHEET_ID} -> ${dir} (${rawNodes.length} nodes, ${unions.length} unions, ${restEdges}/${edges.length} resting edges, ${PORTRAITS.length} portraits, islands=${islands.map((c) => c.length).join("+")}, ${(bytes / 1024).toFixed(1)}/${(limit / 1024).toFixed(0)} KiB)`,
  );
  return { dir, nodes: rawNodes.length, unions: unions.length, edges: edges.length, bytes, limit };
}

if (require.main === module) {
  generate(process.argv[2]);
}

module.exports = { generate };
