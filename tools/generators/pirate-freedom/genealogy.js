// A register of the company. A name belongs to one ship's party on the page.
// The voyages below take the reader back to the same name on different ships.
"use strict";

const path = require("node:path");
const { faults, weigh, writeJSON } = require("../../kit/write");
const { sheetBooks, tagSheet } = require("../../kit/source");
const { relationshipLayers } = require("../../kit/sheets/genealogy");
const { auditLinks } = require("../../kit/route-links");
const { curly, loadPirateFreedomSheet, resolveSheetDir, writeStage } = require("./common");
const tree = require("../../../atlas/render/genealogy");

const SHEET = "pirate-freedom-genealogy";

// Each bracket ends with its own party. Leave the marriage outside the brackets.
const PARTIES = [
  ["sabina", 42, 397, 89, 335],
  ["magdelena", 428, 826, 89, 262],
  ["rosa", 859, 1358, 89, 395],
  ["new-ark", 42, 515, 359, 523],
  ["white", 42, 515, 555, 703],
];

// Position, type size, and the party in whose bracket the name appears.
const NAMES = {
  bigneed: [133, 171, 21, "sabina"],
  mahu: [304, 171, 23, "sabina"],
  oleary: [133, 286, 20, "sabina"],
  hoodahs: [304, 286, 20, "sabina"],
  melind: [500, 165, 22, "magdelena"],
  yancy: [627, 165, 19, "magdelena"],
  dubec: [754, 152, 17, "magdelena"],
  rombeau: [749, 228, 22, "magdelena"],
  antonio: [930, 161, 19, "rosa"],
  jarden: [1083, 176, 22, "rosa"],
  michet: [1276, 152, 19, "rosa"],
  willy: [1285, 245, 20, "rosa"],
  azuka: [1142, 364, 26, "rosa"],
  ben: [134, 481, 20, "new-ark"],
  redjack: [296, 481, 23, "new-ark"],
  magnan: [440, 407, 17, "new-ark"],
  pete: [134, 642, 19, "white"],
  boucher: [296, 642, 20, "white"],
  bouton: [444, 642, 21, "white"],
  chris: [632, 455, 32],
  novia: [928, 455, 29],
  ignacio: [1256, 455, 20],
  lesage: [928, 642, 23],
};
const NOTES = [
  ["windward", 548, 604, 258],
  ["betrayal", 1048, 604, 309],
  ["dead", 42, 751, 311],
  ["missing", 377, 751, 311],
  ["silent", 712, 751, 311],
  ["gulf", 1047, 751, 311],
];

const PENS = {
  "new-ark-reunions-betrayal": { kind: "route", color: "#8b5324", dash: [9, 3, 1.6, 3] },
  command: { kind: "current", color: "#255e84", dash: [15, 3] },
  freedom: { kind: "zone", color: "#386749", dash: [3.5, 3.5] },
  "fallen-crew-ties": { kind: "fault", color: "#9b3528", dash: [2, 3] },
  sabina: { kind: "barrier", color: "#596c80", dash: [12, 3, 4, 3] },
  veracruz: { kind: "annotation", color: "#674775", dash: [6, 3, 2, 3, 2, 3] },
};

// Each selected itinerary stop points at the person in that episode. A life
// follows the company's encounters, in the order of the original itinerary.
const VISITS = {
  chris: {
    "new-ark": "mahu", windward: "chris", "magdelena-cabin": "novia", "rosa-hold": "azuka",
    "rosa-michet": "michet", "white-ship": "rombeau", "castillo-capture": "novia", "off-cuba": "rombeau",
    vincente: "novia", "pacific-callao": "chris", "rio-hato": "novia", "ambush-road": "lesage",
    "night-attack": "chris", "veracruz-wedding": "novia", ignacio: "ignacio", "campeche-wreck": "chris",
  },
  novia: {
    "san-domingo": "chris", "magdelena-cabin": "novia", "magdelena-sewing": "rombeau",
    castillo: "novia", vincente: "chris", "off-maracaibo": "novia", dance: "chris",
    pacific: "novia", "sabina-lost": "rombeau", "rio-hato": "lesage", veracruz: "ignacio",
  },
  mahu: {
    "new-ark": "bigneed", "port-royal": "mahu", "port-royal-2": "redjack", "cow-island": "mahu",
    honduras: "bigneed", "rio-hato": "chris", puntarenas: "mahu", veracruz: "ignacio",
  },
  azuka: {
    "new-ark": "azuka", "port-royal": "lesage", windward: "azuka", "spanish-town": "chris",
    rosa: "willy", triangle: "chris", castillo: "mahu", "pearl-1": "novia", darien: "jarden",
    honduras: "mahu", dance: "bigneed", "pacific-death": "azuka",
  },
  bigneed: {
    "new-ark": "chris", "port-royal": "bigneed", "port-royal-2": "redjack",
    "cow-island": "mahu", honduras: "bigneed", pacific: "azuka",
  },
  redjack: {
    "new-ark": "redjack", windward: "lesage", "port-royal-2": "redjack", ben: "ben",
    vincente: "novia", "cow-island": "chris", honduras: "bouton", pacific: "redjack",
  },
  ben: { "new-ark": "ben", windward: "chris", "port-royal-2": "redjack", "big-cayemite": "ben" },
  lesage: { "new-ark": "chris", "port-royal": "azuka", windward: "lesage", ships: "novia", "rio-hato": "chris" },
  willy: { rosa: "willy", hold: "azuka", castillo: "mahu", "cow-island": "willy", darien: "azuka" },
};

function bookFor(group, byId, citations) {
  const [volume] = sheetBooks(group, SHEET);
  const { wording } = group.sheets[SHEET];
  const visit = (stop, id) => {
    const person = group.byId.entities.get(id);
    return {
      id: stop.id, place: byId.get(id).name, label: curly(wording.labels[stop.id] || stop.label || person.epithet),
      locator: stop.locator || person.locator, note: curly(wording.visits[stop.id] || stop.note || person.note), refs: citations.refs(stop.refs || person.refs),
    };
  };
  const route = (r, visits) => ({
    name: curly(r.name), ...(r.major ? { major: true } : {}), note: curly(r.note),
    refs: [...new Set(visits.flatMap(v => v.refs))].sort((a, b) => a - b),
    stops: visits.map(v => v.place), visits,
  });
  const tours = group.sheets[SHEET].tours.map(t => route(t, t.stops.map(stop => visit(stop, stop.entity_id))));
  const lives = volume.routes.map(r => {
    const anchors = VISITS[r.key];
    const stops = r.visits.flatMap(v => {
      const id = anchors[v.id.split("/")[1]];
      return id ? [visit(v, id)] : [];
    });
    if (stops.length !== Object.keys(anchors).length) throw Error(`${SHEET}: lost an encounter with ${r.name}`);
    return route(r, stops);
  });
  return { title: volume.title, limits: volume.limits, sources: citations.list, routes: [...tours, ...lives] };
}

// In the close reading, the heading carries the first citation and the
// paragraph carries the remaining references so that they can wrap.
function account(record, wording) {
  const [locator, ...more] = record.locator.split("; ");
  const pages = wording.pages[record.id];
  const expected = more.map(s => s.replace(/^.*?pp?\. /, "")).join(", ");
  if ((pages || "").replace(/^\(pp?\. |\)$/g, "") !== expected)
    throw Error(`${SHEET}: check the additional pages of ${record.id}`);
  const note = curly(wording.accounts[record.id] || record.note);
  return { locator, note: [note, pages].filter(Boolean).join(" ") };
}

function inspect(geography) {
  const geom = tree.prepare({ ...geography, standard: 4 });
  const boxes = [
    ...geom.nodes.map(n => ({ ...n._rect, id: n.id, name: n.name })),
    ...geom.annotations.map(a => ({ id: a.title, name: a.title, x: a.at[0], y: a.at[1], w: a.width, h: a.h })),
  ];
  const lines = [
    ...geom.unions.flatMap(u => u.partnerSegs.map(s => ({ key: u._key, own: u.partners, name: u.id, pts: s.pts }))),
    ...geom.edges.map(e => ({ key: e.id, own: [e.from, e.to], name: e.id, pts: e.pts })),
  ];
  const audit = auditLinks(lines, boxes);
  const errors = [...audit.pierced, ...audit.overlaps, ...audit.crossings];
  for (const [i, a] of boxes.entries()) {
    if (a.x < 25 || a.x + a.w > 1375 || a.y < 83 || a.y + a.h > 867) errors.push(`margin at ${a.name}`);
    for (const b of boxes.slice(i + 1)) {
      if (a.x < b.x + b.w + 6 && b.x < a.x + a.w + 6 && a.y < b.y + b.h + 6 && b.y < a.y + a.h + 6)
        errors.push(`${a.name} crowds ${b.name}`);
    }
  }
  for (const b of geom.bands) if (!b._title.clear) errors.push(`title at ${b.label}`);
  for (const e of tree.unsigned(geom)) errors.push(`no sign at ${e.id}`);
  const accounts = tree.placeEvidence(geom);
  for (const tie of [...geom.edges, ...geom.unions]) if (!accounts.has(tie)) errors.push(`no room for ${tie.id}`);
  if (errors.length) throw Error(`${SHEET}: ${errors.join("\n")}`);
}

function buildGenealogy(outBase) {
  const { group, sheet, buildSourceIndex } = loadPirateFreedomSheet(SHEET);
  const { captions, names, epithets } = sheet.wording;
  const dir = resolveSheetDir(SHEET, outBase);
  const cite = buildSourceIndex(sheet.sources);
  const bands = PARTIES.map(([id, left, right, top, bottom]) => ({
    id, left, right, top, bottom, kind: "house", bounded: true, label: captions[id],
  }));
  const eras = group.entities.eras.filter(e => sheet.presets.some(p => p.era === e.id));
  const dynamic = {
    eras: eras.map(({ id, dates, order }) => {
      const preset = sheet.presets.find(p => p.era === id);
      return { id, order, dates, label: preset.label, note: preset.note };
    }),
    lenses: ["all", "political", "blood"],
    presets: sheet.presets.map(({ era_mode, entity_ids, ...p }) => era_mode ? { ...p, eraMode: era_mode } : p),
  };
  const nodes = sheet.scope.entity_ids.map(id => {
    const e = group.byId.entities.get(id);
    const [x, y, size, faction] = NAMES[id];
    const name = names[id] || e.name;
    const aliases = [...new Set([e.name, ...(e.aliases || [])])].filter(a => a !== name);
    const forms = (e.forms || []).filter(f => f.certainty === "canonical").map(f =>
      ({ name: f.name, kind: f.kind === "unrecognized" ? "alias" : f.kind, context: f.context, refs: cite.refs(f.refs) }));
    // A name chosen for the successive ships cannot be interpolated across
    // centuries. In particular Chris is already captain on the New Ark.
    const activeForms = id === "chris"
      ? Object.fromEntries(eras.map(era => [era.id, sheet.wording.forms.chris]))
      : id === "novia" ? { e4: sheet.wording.forms.novia }
      : id === "mahu" ? { e9: sheet.wording.forms.mahu } : null;
    return {
      ...(activeForms ? { activeForms } : {}),
      id, name, kind: "person", epithet: epithets[id], size, at: [x, y], major: size >= 22,
      house: e.house_id, ...(faction ? { faction } : {}),
      ...(aliases.length ? { aliases } : {}), ...(forms.length ? { forms } : {}),
      eraOrders: eras.filter(era => sheet.presets.find(p => p.era === era.id).entity_ids.includes(id)).map(era => era.order),
      note: curly(e.role_summary), locator: e.locator, refs: cite.refs(e.refs),
    };
  });
  const byId = new Map(nodes.map(n => [n.id, n]));
  const houses = group.entities.houses.filter(h => nodes.some(n => n.house === h.id))
    .map(({ id, name, note }) => ({ id, name, note }));
  const unions = sheet.scope.union_ids.map(id => {
    const u = group.byId.unions.get(id);
    return {
      id, partners: u.partner_ids, at: [780, NAMES.chris[1]], kind: u.kind,
      certainty: u.certainty, label: u.label, note: u.note, locator: u.locator, refs: cite.refs(u.refs),
    };
  });
  const edges = sheet.scope.relationship_ids.flatMap(id => {
    const r = group.byId.relationships.get(id);
    // The killings aboard the white ship involve a man outside the company.
    // Chris and Novia have their one marriage line.
    if (!byId.has(r.from_id) || !byId.has(r.to_id) ||
      unions.some(u => u.partners.includes(r.from_id) && u.partners.includes(r.to_id))) return [];
    if (r.certainty !== "canonical") throw Error(`${SHEET}: uncertain tie ${id}`);
    return [{
      id, from: r.from_id, to: r.to_id, kind: r.kind, layer: "structural", certainty: r.certainty,
      label: sheet.wording.ties[id] || curly(r.label), ...account(r, sheet.wording), refs: cite.refs(r.refs),
    }];
  });
  const geography = {
    chart: "genealogy", brief: sheet.brief, subtitle: sheet.subtitle, cartouche: [700, 40],
    note: sheet.note, sources: cite.list, keyLabels: sheet.key_labels, keyArrows: true,
    houses, bands, nodes, unions, edges, dynamic, ...relationshipLayers(sheet.plate, PENS),
    annotations: NOTES.map(([id, x, y, width]) => ({
      at: [x, y], width, kind: "note", title: captions[id + "-title"], text: captions[id],
    })),
  };
  const places = { regions: Object.fromEntries(bands.map(b => [b.label, [b.left, b.top, b.right - b.left, b.bottom - b.top]])) };
  const books = [bookFor(group, byId, buildSourceIndex([]))];
  tagSheet(group, SHEET, { geography, places, books });
  const { name, title, author, kind, category, tier } = sheet;
  const map = {
    version: 1, id: SHEET, standard: 4, tier, name, title, author, category, kind,
    ...(sheet.companion ? { companion: sheet.companion } : {}), layout: "dense", preview: [14, 14, 1372, 932],
    geography: "geography.json", places: "places.json", passages: "passages.json", books: ["vol-01-pirate-freedom.json"],
  };
  const errors = faults({ id: SHEET, name, geography, places, books, passages: [], note: sheet.note });
  if (errors.length) throw Error(`${SHEET}: ${errors.join("\n")}`);
  inspect(geography);
  for (const [file, value] of [[map.geography, geography], [map.places, places], [map.passages, []], [map.books[0], books[0]], ["map.json", map]])
    writeJSON(path.join(dir, file), value);
  writeStage(dir, "live");
  return weigh(path.join(dir, "map.json"));
}

module.exports = { buildGenealogy };
