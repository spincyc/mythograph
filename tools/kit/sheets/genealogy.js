// Builds a whole family-tree sheet from its sources.
//
//   const { genealogySheet, writeGenealogy } = require("../../kit/sheets/genealogy");
//   const built = genealogySheet("coldfire", "coldfire-genealogy", {
//     bands: [{ id: "tarrant", houses: ["tarrant"] }, { id: "iezu", houses: ["iezu"] }],
//     families: ["tarrant", "church"], heroes: ["gerald-tarrant"], colors: { tarrant: "#8f2d38" },
//   });
//   writeGenealogy("data/coldfire-genealogy", built);
//
// The sources say who the people are and how they are tied. The layout says only
// how the plate is composed. Everything else is worked out: generations, order,
// card sizes, lines, signs, notes, the key and the volume lens.
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const genealogy = require("../../../atlas/render/genealogy");
const { DOWN, arrange, findRoom, regions } = require("../tree");
const { auditLinks } = require("../route-links");
const { buildSourceIndex, loadSourceGroup, loadSheetSource, sheetTours } = require("../source");
const { writeJSON } = require("../write");

// What passes life or self from one person to another rests on the plate. The
// rest is company, and waits until the reader asks about somebody.
const WEAK = new Set(["bond", "oath", "patronage", "professed", "possession", "counterpart", "doppelganger"]);
const PALETTE = ["#8f2d38", "#286b82", "#9c6816", "#2c7250", "#5a3d7a", "#7b5836", "#4a5d78", "#a04a62"];
const NODE_KIND = { deity: "god", angel: "god", god: "god", cyborg: "composite", composite: "composite", clone: "clone", ai: "ai", animal: "animal", artifact: "artifact", lineage: "lineage", species: "lineage", faction: "lineage", paradox: "paradox" };

// How the sources name a guise, and the seven sorts the reader knows.
const FORM = { office: "title", mask: "disguise", state: "transformation", "true-form": "transformation", aspect: "incarnation", monument: "alias" };
const FORMS = ["name", "alias", "title", "disguise", "transformation", "incarnation", "identity"];
const formKind = (kind) => (FORMS.includes(kind) ? kind : FORM[kind] || "alias");

const list = (v) => (Array.isArray(v) ? v : []);
const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== null && !(Array.isArray(v) && !v.length)));

// The facts one tree draws, with the ids the renderer uses.
function facts(group, sheet) {
  const E = group.entities, kinds = sheet.node_kinds || {}, words = sheet.wording || {}, works = group.manifest.volumes;
  return {
    works,
    houses: list(E.houses),
    people: list(E.entities).map((e) => ({
      ...e, house: e.house_id, epithet: words.epithets?.[e.id] ?? e.epithet, kind: NODE_KIND[kinds[e.id] || e.kind] || "person",
      status: e.fate || (["inferred", "disputed"].includes(e.certainty) ? e.certainty : undefined),
    })),
    unions: list(E.unions).map((u) => ({ ...u, partners: u.partner_ids, children: list(u.child_ids) })),
    links: list(E.relationships).map((r) => ({ ...r, from: r.from_id, to: r.to_id })),
    eras: list(E.eras),
    books: list(sheet.books).length ? sheet.books : works,
    tours: sheetTours(group, sheet.sheet_id),
  };
}

// The volumes a record belongs to: as it says, or else as its citations say.
function volumesOf(record, group) {
  if (list(record.work_ids).length) return record.work_ids;
  const cited = new Set(list(record.refs).map((id) => group.unitOf.get(id)?.work_id));
  return group.manifest.volumes.map((v) => v.work_id).filter((id) => cited.has(id));
}

function choose(all, sheet, layout, group) {
  const scope = layout.scope || {}, picked = sheet.scope || {}, dropped = { people: [], links: [] };
  const ids = new Set(picked.entity_ids || all.people.map((p) => p.id));
  const inVolumes = (r) => { const own = scope.volumes ? volumesOf(r, group) : []; return !own.length || own.some((v) => scope.volumes.includes(v)); };
  const lineage = scope.houses || scope.people ? (p) => scope.houses?.includes(p.house) || scope.people?.includes(p.id) : () => true;
  let people = all.people.filter((p) => ids.has(p.id)).filter((p) => {
    const why = scope.without?.includes(p.id) ? "left out by the layout" : !lineage(p) ? "another lineage" : !inVolumes(p) ? "another volume" : "";
    if (why) dropped.people.push({ id: p.id, why });
    return !why;
  });
  const here = () => new Set(people.map((p) => p.id));
  let on = here();
  const wanted = (r, key) => !picked[key] || picked[key].includes(r.id);
  const said = (rule, l) => list(rule).some((x) => x === l.id || x === l.kind);
  const unions = all.unions.filter((u) => wanted(u, "union_ids") && u.partners.every((id) => on.has(id)) && inVolumes(u)).map((u) => ({ ...u, children: u.children.filter((id) => on.has(id)) }));
  const siblings = (a, b) => unions.some((u) => u.children.includes(a) && u.children.includes(b));
  const known = (a, b) => unions.some((u) => u.partners.includes(a) && (u.partners.includes(b) || u.children.includes(b)));
  const parents = Map.groupBy(all.links.filter((l) => DOWN.has(l.kind) && on.has(l.from)), (l) => l.to);
  const oneParent = (a, b) => list(parents.get(a)).some((p) => list(parents.get(b)).some((q) => p.from === q.from));
  const links = all.links.filter((l) => {
    if (!wanted(l, "relationship_ids")) return false;
    const why = !on.has(l.from) || !on.has(l.to) ? "one end is not on this sheet" : !inVolumes(l) ? "another volume" : l.from === l.to ? "both ends are one person" : "";
    if (why) dropped.links.push({ id: l.id, why });
    return !why;
  }).map((l) => {
    // A tie the couple’s own line already shows is not drawn twice.
    const told = (l.kind === "kin" && (siblings(l.from, l.to) || oneParent(l.from, l.to))) || (["parent", "biological", "marriage", "liaison"].includes(l.kind) && known(l.from, l.to));
    const rests = said(layout.focus, l) ? false : said(layout.rest, l) ? true : !told && !WEAK.has(l.kind);
    return { ...l, rests };
  });
  // Two ties of descent between the same two people are drawn as one: the kind that
  // brings the most of that parent’s children together.
  const heirs = (l) => links.filter((o) => o.rests && o.from === l.from && o.kind === l.kind).length;
  for (const pair of Map.groupBy(links.filter((l) => l.rests && DOWN.has(l.kind) && !said(layout.rest, l)), (l) => l.from + "|" + l.to).values()) {
    const [, ...spare] = pair.sort((a, b) => heirs(b) - heirs(a));
    for (const l of spare) l.rests = false;
  }
  // Company alone does not put anyone on a family tree.
  const tied = new Set([...unions.flatMap((u) => [...u.partners, ...u.children]), ...links.filter((l) => l.rests).flatMap((l) => [l.from, l.to]), ...list(layout.keep)]);
  people = people.filter((p) => tied.has(p.id) || (dropped.people.push({ id: p.id, why: "no tie of descent, marriage or succession on this sheet" }), false));
  on = here();
  const kept = links.filter((l) => on.has(l.from) && on.has(l.to) || (dropped.links.push({ id: l.id, why: "one end is not on this sheet" }), false));
  return { people, unions, links: kept, dropped };
}

function genealogySheet(groupOrId, sheetOrId, layout = {}) {
  const group = typeof groupOrId === "string" ? loadSourceGroup(groupOrId) : groupOrId;
  const sheet = typeof sheetOrId === "string" ? loadSheetSource(group, sheetOrId).sheet : sheetOrId;
  const id = layout.id || sheet.sheet_id, all = facts(group, sheet), src = buildSourceIndex(group);
  const { people, unions, links, dropped } = choose(all, sheet, layout, group);
  if (!people.length) throw Error(`${id}: no one is left on the sheet`);

  const shown = new Set(people.map((p) => p.house)), order = list(layout.families);
  const at = (h) => (order.includes(h.id) ? order.indexOf(h.id) : order.length);
  const houses = all.houses.filter((h) => shown.has(h.id)).sort((a, b) => at(a) - at(b))
    .map((h, i) => clean({ id: h.id, name: layout.houseNames?.[h.id] || h.name, color: layout.colors?.[h.id] || PALETTE[i % PALETTE.length], note: h.note }));
  const said = new Map(list(sheet.groupings).map((b) => [b.id, b]));
  const wanted = list(layout.bands).length ? layout.bands : [{ id: "all", label: sheet.title }];
  const present = (b) => (!b.houses && !b.people) || people.some((p) => b.people?.includes(p.id) || b.houses?.includes(p.house));
  const bands = wanted.filter(present).map((b) => ({ ...b, label: b.label || said.get(b.id)?.label, kind: b.kind || said.get(b.id)?.kind, tint: b.tint || (b.houses?.length === 1 && houses.find((h) => h.id === b.houses[0])?.color) || undefined }));
  for (const b of bands) if (!b.label) throw Error(`${id}: band ${b.id} has no title in the sources or in the layout`);

  // The key's height is known only once the kinds are, and the kinds are known now.
  const heroes = new Set(layout.heroes || []);
  const plain = {
    standard: 3, houses, keyLabels: sheet.key_labels, unions, edges: links.map((l) => ({ ...l, minZoom: l.rests ? 1 : 16 })), nodes: people,
  };
  const key = genealogy.plateKey(genealogy.activeLegendItems({ ink: true }, plain), houses);
  const laid = arrange({
    people: people.map((p) => ({ ...p, solid: heroes.has(p.id) || undefined, size: heroes.has(p.id) ? 17 : p.major && !layout.flat ? 14 : 12.5, dates: layout.dates ? p.dates : undefined })),
    unions, links: links.filter((l) => l.rests), bands, families: order, pins: layout.pins, seed: layout.seed, effort: layout.effort, scales: layout.scales,
    top: layout.top ?? 72, bottom: key.top - 14,
  });
  const byId = new Map(people.map((p) => [p.id, p])), place = new Map(laid.nodes.map((n) => [n.id, n]));

  const volumes = new Map(people.map((p) => [p.id, volumesOf(p, group)]));
  const lens = layout.lens ?? (all.works.length > 1 ? "volumes" : "eras");
  const eras = lens === "volumes" ? all.works.filter((w) => people.some((p) => volumes.get(p.id).includes(w.work_id))).map((w, i) => clean({ id: w.work_id, label: w.title, order: i + 1 }))
    : all.eras.map((e) => clean({ id: e.id, label: e.label, shortLabel: sheet.wording?.era_labels?.[e.id], order: e.order, dates: e.dates, note: e.note }));
  const orderOf = new Map(eras.map((e) => [e.id, e.order]));
  const time = (p) => {
    if (lens !== "volumes") return { eraSpan: p.era_span, eraOrder: p.era_order };
    const own = volumes.get(p.id).map((v) => orderOf.get(v)).filter(Boolean);
    return { eraOrders: own.length ? own : undefined };
  };
  const nodes = people.map((p) => clean({
    id: p.id, name: p.name, epithet: p.epithet, dates: layout.dates ? p.dates : undefined, kind: p.kind, status: p.status, house: p.house, major: p.major || undefined,
    solid: heroes.has(p.id) || undefined, at: place.get(p.id).at, w: place.get(p.id).w, h: place.get(p.id).h, size: place.get(p.id).size, generation: place.get(p.id).generation,
    aliases: p.aliases, ...time(p),
    forms: list(p.forms).map((f) => clean({ name: f.name, kind: formKind(f.kind), context: f.context, certainty: ["inferred", "disputed"].includes(f.certainty) ? f.certainty : undefined, refs: f.refs && src.refs(f.refs), eraOrder: lens === "volumes" ? undefined : f.era_order })),
    note: p.note, locator: p.locator, refs: src.refs(list(p.refs)),
  }));
  const routed = new Map(laid.edges.map((l) => [l.id, l]));
  const edges = links.map((l) => clean({
    from: l.from, to: l.to, kind: l.kind, certainty: l.certainty, label: l.label, layer: ["structural", "overlay"].includes(l.layer) ? l.layer : undefined,
    via: layout.via?.[l.id] || routed.get(l.id)?.via, minZoom: l.rests ? undefined : 16, note: l.note,
  }));
  const outUnions = laid.unions.map((u) => clean({
    id: u.id, partners: u.partners, children: u.children, kind: u.kind, certainty: u.certainty, label: u.label, dates: u.dates, note: u.note,
    at: u.at, bridge: u.bridge, legs: u.legs, drops: u.drops,
  }));

  const lenses = list(sheet.edge_lenses), presets = list(sheet.presets).map((p) => preset(p, { bands: laid.bands, eras, byId, lens })).filter(Boolean);
  const geography = clean({
    chart: "genealogy", brief: layout.brief, subtitle: sheet.subtitle, cartouche: layout.title || [700, 40], note: sheet.note, houses, bands: laid.bands, nodes, unions: outUnions, edges,
    keyLabels: sheet.key_labels, vignettes: emblems(layout.emblems, group, sheet, src),
    dynamic: clean({ eras, lenses: lenses.length ? lenses : undefined, presets }),
  });

  // Read the plate back as it will be drawn, and refuse one that tells a false tie.
  const geom = genealogy.prepare({ ...geography, standard: 3 });
  const name = (n) => byId.get(n)?.name || n;
  const lines = [
    ...geom.unions.flatMap((u) => [...u.partnerSegs, ...u.childSegs].map((s) => ({ key: u._key, own: [...u.partners, ...list(u.children)], name: `the line of ${u.partners.map(name).join(" and ")}`, pts: s.pts }))),
    ...geom.edges.filter((e) => (e.minZoom ?? 1) <= 1).map((e) => ({ key: [e.from, genealogy.plateKind(e.kind), e.certainty || "canonical"].join("|"), own: [e.from, e.to], name: `the line from ${name(e.from)} to ${name(e.to)}`, pts: e.pts })),
  ];
  const boxes = geom.nodes.map((n) => ({ id: n.id, name: n.name, ...rectOf(n._rect) }));
  const audit = auditLinks(lines, boxes);
  const wrong = [
    ...audit.overlaps, ...audit.pierced,
    ...geom.bands.filter((b) => !b._title.clear).map((b) => `a line runs through the title ${b.label}; shorten it or move a family`),
    ...geom.edges.filter((e) => e._clear < 6).map((e) => `another line runs through the sign from ${name(e.from)} to ${name(e.to)}`),
  ];
  if (wrong.length) throw Error(`${id}: the plate would mislead. Try another seed, a pin or fewer ties at rest\n  ${wrong.join("\n  ")}`);

  // Margin notes go where the plate is empty, or stay in the sheet's own note.
  const titles = geom.bands.map((b) => ({ x: b.left, y: b._title.y - 10, w: b.right - b.left, h: 20 })), notes = [], unplaced = [];
  for (const a of layout.notes === false ? [] : list(sheet.annotations)) {
    const n = { ...a, text: a.text || a.note }, about = list(a.entity_ids);
    if (about.length && about.filter((id) => byId.has(id)).length < about.length / 2) continue;
    const spot = [300, 270, 240, 340, 210].map((width) => { if (genealogy.plateWidth(n.title.toUpperCase(), 11.5, { ls: 1.1 }) > width) return null; const { h } = genealogy.plateNote({ ...n, width }); return findRoom(width, h, [...boxes, ...titles, ...notes.map((o) => o.box)], lines, { x: 40, y: 82, w: 1320, h: laid.foot - 86 }); }).filter(Boolean).sort((a, b) => b.clear - a.clear)[0];
    if (spot) notes.push({ at: [spot.x, spot.y], width: spot.w, kind: ["paradox", "warning"].includes(n.kind) ? n.kind : "note", title: n.title, text: n.text, box: spot });
    else unplaced.push(n.id || n.title);
  }
  if (notes.length) geography.annotations = notes.map(({ box, ...n }) => clean(n));

  // A tour through several volumes belongs to none of them.
  const shelves = [...all.books, { unit: "overview", limits: layout.limits || sheet.note }].filter((b) => all.tours.some((t) => t.work_id === b.work_id));
  const books = Object.fromEntries(shelves.map((b, i) => [`book-${String(i + 1).padStart(2, "0")}.json`, book(b, all, group, byId, sheet)]).filter(([, b]) => b.routes.length));
  geography.sources = src.list;
  const atRest = links.filter((l) => l.rests).length, whole = outUnions.length + outUnions.reduce((s, u) => s + list(u.children).length, 0) + atRest;
  return {
    id,
    map: clean({
      version: 1, id, name: layout.name || sheet.name, title: sheet.title, author: sheet.author, category: sheet.category, standard: 3, layout: "dense", preview: [14, 14, 1372, 932],
      companion: layout.companion, geography: "geography.json", places: "places.json", books: Object.keys(books),
    }),
    geography, places: { regions: { ...regions(laid.bands), ...layout.regions } }, books,
    report: {
      people: people.length, unions: outUnions.length, atRest, inFocus: links.length - atRest, rows: laid.rows, scale: laid.scale, links: whole,
      crossings: audit.crossings, islands: islands(people, unions, links.filter((l) => l.rests)), unplaced, dropped,
    },
  };
}

// How many people each unconnected family holds, largest first. More than three
// says that the sheet should be split, or that a tie is missing from the sources.
function islands(people, unions, links) {
  const root = new Map(people.map((p) => [p.id, p.id]));
  const find = (id) => (root.get(id) === id ? id : find(root.get(id)));
  for (const [a, ...rest] of [...unions.map((u) => [...u.partners, ...u.children]), ...links.map((l) => [l.from, l.to])]) for (const b of rest) root.set(find(b), find(a));
  return [...Map.groupBy(people, (p) => find(p.id)).values()].map((l) => l.length).sort((a, b) => b - a);
}

const rectOf = ({ x, y, w, h }) => ({ x, y, w, h });

function preset(p, { bands, eras, byId, lens }) {
  const panel = p.band_id, focus = p.entity_id, era = p.era_id || p.era;
  if (!p.mode || (p.mode === "panel" && !bands.some((b) => b.id === panel)) || (focus && !byId.has(focus)) || (era && (lens === "volumes" || !eras.some((e) => e.id === era)))) return null;
  return clean({ id: p.id, label: p.label, note: p.note, mode: p.mode, panelId: panel, focusId: focus, era, eraMode: p.era_mode, direction: p.direction, depth: p.depth, edgeLens: p.edge_lens, showForms: p.show_forms });
}

function emblems(given, group, sheet, src) {
  const told = new Map(list(sheet.emblems).map((e) => [e.id, e]));
  return list(given).map(({ id, marks }) => {
    const e = told.get(id) || {}, m = group.byId.systems_and_motifs.get(e.system_id || id) || {};
    if (!e.id && !m.id) throw Error(`${sheet.sheet_id}: the sources hold no emblem ${id}`);
    return { name: e.name || m.name, note: e.note || m.note || m.material_and_emblem_description, locator: e.locator || m.locator, refs: src.refs(list(e.refs || m.refs)), marks };
  });
}

// A visit is addressed as route/visit. A stop named without its route takes the tour's.
const slug = (text) => String(text).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^[^a-z]+|-+$/g, "");
const visitId = (t, v, i) => (String(v.id).includes("/") ? v.id : `${slug(t.id || t.name)}/${slug(v.id || v.entity_id + "-" + (i + 1))}`);

function book(b, all, group, byId, sheet) {
  const src = buildSourceIndex(group), title = b.work_id ? group.byId.volumes.get(b.work_id).title : sheet.title;
  const routes = all.tours.filter((t) => t.work_id === b.work_id).map((t) => {
    const visits = t.stops.filter((v) => byId.has(v.entity_id)).map((v, i) => clean({ id: visitId(t, v, i), place: byId.get(v.entity_id).name, label: v.label, locator: v.locator, note: v.note, refs: src.refs(list(v.refs)), links: v.links }));
    return clean({ name: t.name, time: t.time, major: t.major, note: t.note, refs: list(t.refs).length ? src.refs(t.refs) : [...new Set(visits.flatMap((v) => list(v.refs)))], stops: visits.map((v) => v.place), visits });
  }).filter((r) => list(r.stops).length > 1);
  return clean({ title, unit: b.unit, series: b.series || (all.works.length > 1 && b.work_id ? sheet.title : undefined), limits: b.limits, routes, sources: src.list });
}

// Writes the folder. Nothing else in it is touched, so STAGE stays as it is.
function writeGenealogy(dir, built) {
  fs.mkdirSync(dir, { recursive: true });
  const put = (file, doc) => writeJSON(path.join(dir, file), doc);
  put("map.json", built.map);
  put("geography.json", built.geography);
  put("places.json", built.places);
  for (const [file, doc] of Object.entries(built.books)) put(file, doc);
  return path.join(dir, "map.json");
}

module.exports = { genealogySheet, writeGenealogy, volumesOf, WEAK };
