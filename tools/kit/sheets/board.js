// Builds a whole board from its sources, drawn to standard 3.
//
//   const { boardSheet, writeBoard } = require("../../kit/sheets/board");
//   const built = boardSheet("wizard-knight", "wizard-knight-oaths", {
//     structure: "two swords change places at the river",
//     cartouche: [220, 110],
//     marks: ({ item, chain }) => [
//       ...custodyRibbon({ ...chain("cust-eterne", [[450, 90], [700, 120]]), tint: "gold" }),
//       { mark: "dot", at: [120, 400], r: 6, means: "oath", label: "Alvit’s oath", ...item("oath-alvit") },
//     ],
//   });
//   writeBoard("data/wizard-knight-oaths", built);
//
// The sources give every name, note, locator and citation. The layout says where the
// marks stand and what structure they make together. A colour that carries a meaning is
// written as means, and the key gives the tint. The builder refuses a board whose
// colours, counts or arrows would mislead, and one that leaves a source item out
// without saying so.
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const engine = require("../../../engine/board");
const { layout: lay } = require("../../../atlas/render/diagram-15-board");
const { meaning, misprints } = require("../board");
const { paletteFor, GROUPS } = require("../palette");
const { buildSourceIndex, loadSourceGroup, loadSheetSource, scopeFilter, sheetTours, tagSheet } = require("../source");
const { writeJSON } = require("../write");
const { list, clean } = require("../timeline");

const one = (v) => (list(v).length === 1 ? v[0] : list(v).length ? v : undefined);

/**
 * layout:
 *   structure  the one picture that carries the claim, in a few words
 *   marks      a list of marks, or a function that is given the makers below and returns one
 *   cartouche  [x, y], the middle of the title box
 *   omit       { source id: why it is not drawn }
 *   sequences  ids of cards that are alike because they are truly a sequence
 *   regions    { name: [x, y, w, h] } for the reader's index
 *   lenses     false leaves out the ways of seeing that the sources give
 *
 * The makers: item(id, more) gives what a mark needs to be opened, for an item, a link,
 * a motif or a chain of custody. chain(id, spots, more) gives the stops of a custody
 * ribbon, one spot for the first owner and one for each handing on. names(id) gives the
 * short title, text and label of an item. tint(entity) gives the group's colour for a person.
 */
function boardSheet(groupOrId, sheetOrId, layout) {
  const group = typeof groupOrId === "string" ? loadSourceGroup(groupOrId) : groupOrId;
  const sheet = typeof sheetOrId === "string" ? loadSheetSource(group, sheetOrId).sheet : sheetOrId;
  const id = layout.id || sheet.sheet_id, S = group.structures, scope = sheet.scope || {}, src = buildSourceIndex(group), omit = layout.omit || {};
  if (!layout.structure) throw new Error(`${id}: say in layout.structure which one picture carries the claim`);
  const items = scopeFilter(S.items, scope.item_ids || []), motifs = scopeFilter(S.systems_and_motifs, scope.system_ids || []), chains = scopeFilter(S.custody_chains, scope.custody_chain_ids || []);
  const readings = scopeFilter(S.hypotheses, scope.hypothesis_ids || []), links = list(S.links).filter((l) => [l.from_id, l.to_id].every((k) => (scope.item_ids || []).includes(k)));
  const all = new Map([...items, ...motifs, ...links, ...chains].map((r) => [r.id, r])), placed = new Set(), lenses = layout.lenses === false ? [] : list(S.lenses);
  const find = (key) => all.get(key) || (() => { throw new Error(`${id}: "${key}" is not in the scope of this sheet`); })();
  const cite = (r) => src.refs([...new Set([...list(r.refs), ...list(r.transitions).flatMap((t) => list(t.refs))])]);
  const item = (key, more = {}) => {
    const r = find(key);
    placed.add(key);
    // The books fold these into the reading and the way of seeing that they belong to.
    const seen = clean({ lens: lenses.length ? one(list(r.lens_ids).filter((l) => lenses.some((k) => k.id === l))) : undefined, hypothesis: readings.length > 1 ? one(list(r.hypothesis_ids).filter((h) => readings.some((k) => k.id === h))) : undefined });
    return clean({ id: key, name: r.name || r.item_name || r.title, note: r.note || r.final_state || r.textual_mechanics, locator: r.locator || r.origin_locator, refs: cite(r), ...seen, ...more });
  };
  const chain = (key, spots, { ids = [], names = {}, ...more } = {}) => {
    const c = find(key), who = (p) => names[p.id || p.label] || p.label, hands = [{ who: c.transitions[0].from, locator: c.origin_locator }, ...c.transitions.map((t) => ({ ...t, who: t.to }))];
    placed.add(key);
    if (spots.length !== hands.length) throw new Error(`${id}: ${c.item_name} passes through ${hands.length} hands and the layout has ${spots.length} spots: ${hands.map((h) => h.who.label).join(", ")}`);
    return { ...more, stops: hands.map((h, i) => clean({ at: spots[i].at || spots[i], side: spots[i].side, anchor: spots[i].anchor, title: spots[i].title || who(h.who), text: spots[i].text ?? (h.event || undefined), ...(h.note ? { id: ids[i] || `${key}-${i}`, name: `${c.item_name.replace(/ \(.*\)$/, "")} · ${h.event}`, note: h.note, locator: h.locator, refs: src.refs(list(h.refs)) } : {}) })) };
  };
  const palette = GROUPS[group.group] ? paletteFor(group.group, group) : null;
  const names = (key) => { const { name, title, text, label } = find(key); return { name, title, text, label }; };
  const raw = typeof layout.marks === "function" ? layout.marks({ item, chain, names, sheet, group, tint: (e) => palette.tint(e, { sheet: sheet.sheet_id }) }) : layout.marks;
  for (const m of raw) if (all.has(m.id)) placed.add(m.id);

  const say = (what, wrong) => { if (wrong.length) throw new Error(`${id}: ${what}\n  ${wrong.join("\n  ")}`); };
  say("these are in the sources and not on the board; draw them, or give the reason in layout.omit", [...items, ...motifs, ...chains].filter((r) => !placed.has(r.id) && !omit[r.id]).map((r) => `${r.id}: ${r.name || r.item_name || r.title}`));
  say("layout.omit names what is drawn or unknown", Object.keys(omit).filter((k) => placed.has(k) || !all.has(k)));

  let spec;
  try { spec = meaning(raw); } catch (e) { throw new Error(`${id}: ${e.message}`); }
  const about = { at: layout.cartouche, name: layout.name || sheet.name, title: sheet.title, author: sheet.author, line: sheet.subtitle };
  const plain = spec.map(({ counts: _, ...m }) => m), { marks } = engine.read(plain, id, src.list.length), title = lay(marks, about).title?.box;
  const { faults, looks } = misprints(spec, { title, sequences: layout.sequences });
  say("the board would mislead", faults);
  say("the board would print badly", engine.faults(marks, about));

  const geography = clean({
    chart: "diagram", archetype: "board", subtitle: sheet.subtitle, cartouche: layout.cartouche, note: sheet.note,
    hypotheses: readings.length > 1 ? readings.map((h) => clean({ id: h.id, label: h.label, group: h.group, default: Boolean(h.default), locator: h.locator, note: h.note, refs: src.refs(list(h.refs)) })) : undefined,
    dynamic: lenses.length > 1 ? clean({ lenses: lenses.map((l) => clean({ id: l.id, label: l.label })), presets: list(sheet.presets).map((p) => clean({ id: p.id, label: p.label, lens: p.lens_id, hypothesis: p.hypothesis_id })) }) : undefined,
    spec: plain,
  });
  const books = shelves(group, sheet, new Map(plain.filter((m) => m.note).map((m) => [m.id, m])));
  geography.sources = src.list;
  if (group.sheets[sheet.sheet_id]) tagSheet(group, sheet.sheet_id, { geography, places: {} });
  return {
    id,
    map: clean({ version: 1, id, name: about.name, title: sheet.title, author: sheet.author, category: sheet.category, standard: 3, layout: "dense", preview: [14, 14, 1372, 932], companion: layout.companion, geography: "geography.json", places: "places.json", books: Object.keys(books.files) }),
    geography, places: { regions: layout.regions || { [about.name]: [24, 24, 1352, 912] } }, books: books.files,
    report: { structure: layout.structure, looks, marks: plain.length, opened: plain.filter((m) => m.note).length, omitted: omit, undrawnLinks: links.filter((l) => !placed.has(l.id)).map((l) => l.id), lostStops: books.lost },
  };
}

// One book file for each volume that has a tour. A stop is a mark that can be opened.
function shelves(group, sheet, byId) {
  const files = {}, lost = [], tours = sheetTours(group, sheet.sheet_id), works = [...new Set(tours.map((t) => t.work_id))];
  works.forEach((work, i) => {
    const src = buildSourceIndex(group);
    const routes = tours.filter((t) => t.work_id === work).map((t) => {
      const stops = t.stops.filter((s) => byId.has(s.item_id) || (lost.push(s.id), false));
      const visits = stops.map((s) => clean({ id: s.id, place: byId.get(s.item_id).name, label: s.label, locator: s.locator, note: s.note, refs: src.refs(list(s.refs)), links: s.links }));
      return clean({ name: t.name, major: t.major || undefined, tint: ["#9e7226", "#2f6f73", "#9c3543", "#3f5f93"][(i * 2 + tours.filter((k) => k.work_id === work).indexOf(t)) % 4], time: t.time, note: t.note, refs: src.refs(list(t.refs)), stops: visits.map((v) => v.place), visits });
    }).filter((r) => list(r.stops).length > 1);
    if (routes.length) files[`book-${String(i + 1).padStart(2, "0")}.json`] = clean({ title: group.byId.volumes.get(work).title, unit: "book", sources: src.list, routes });
  });
  return { files, lost };
}

function writeBoard(dir, built) {
  fs.mkdirSync(dir, { recursive: true });
  const put = (file, doc) => writeJSON(path.join(dir, file), doc);
  put("map.json", built.map);
  put("geography.json", built.geography);
  put("places.json", built.places);
  for (const [file, doc] of Object.entries(built.books)) put(file, doc);
  return path.join(dir, "map.json");
}

module.exports = { boardSheet, writeBoard };
