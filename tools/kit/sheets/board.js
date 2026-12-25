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
// without saying so. writeBoard refuses one that the review would send back.
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const engine = require("../../../engine/board");
const { layout: lay } = require("../../../atlas/render/diagram-15-board");
const { meaning, misprints } = require("../board");
const { paletteFor, GROUPS } = require("../palette");
const { buildSourceIndex, loadSourceGroup, loadSheetSource, scopeFilter, sheetTours, tagSheet } = require("../source");
const { writeJSON } = require("../write");
const { proved, recordOf, untold } = require("./land");
const { byReason, emptyReason, shortened } = require("../../review/joins");
const { list, clean } = require("../timeline");

const one = (v) => (list(v).length === 1 ? v[0] : list(v).length ? v : undefined);

/**
 * layout:
 *   structure  the one picture that carries the claim, in a few words
 *   marks      a list of marks, or a function that is given the makers below and returns one
 *   cartouche  [x, y], the middle of the title box
 *   omit       { source id: why it is not drawn }, a reason that says something of the thing
 *   sequences  ids of cards that are alike because they are truly a sequence
 *   cycles     { id: source id } for a ring of arrows that the source says is one. See misprints
 *   regions    { name: [x, y, w, h] } for the reader's index
 *   lenses     false leaves out the ways of seeing that the sources give
 *
 * The makers: item(id, more) gives what a mark needs to be opened, for an item, a link,
 * a motif or a chain of custody. chain(id, spots, more) gives the stops of a custody
 * ribbon, one spot for the first owner and one for each handing on. names(id) gives the
 * short title, text and label of an item. tint(entity) gives the group's colour for a person.
 *
 * Words on the board keep to the sources. A mark with the id of an item says what that item
 * says. Any other text that names somebody or gives a number needs source, the id of a record
 * that says so, unless it is a name or title of the sources, whole or with words left out.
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
  const wrongWords = [], quoted = new Set(), chain = (key, spots, { ids = [], names = {}, ...more } = {}) => {
    const c = find(key), who = (p) => names[p.id || p.label] || p.label, hands = [{ who: c.transitions[0].from, locator: c.origin_locator }, ...c.transitions.map((t) => ({ ...t, who: t.to }))];
    placed.add(key);
    if (spots.length !== hands.length) throw new Error(`${id}: ${c.item_name} passes through ${hands.length} hands and the layout has ${spots.length} spots: ${hands.map((h) => h.who.label).join(", ")}`);
    hands.forEach((h, i) => {
      const owner = group.byId.entities.get(h.who.id), { title, text } = spots[i];
      if (title && ![h.who.label, owner?.name, ...list(owner?.aliases)].filter(Boolean).some((n) => shortened(title, n))) wrongWords.push(`${c.item_name}: stop ${i + 1} is called "${title}", and the sources call it "${h.who.label}"`);
      const lost = text ? untold(text, { label: h.event, note: h.note, title: [h.who.label, hands[i - 1]?.who.label].filter(Boolean).join(" . ") }, group) : [];
      if (lost.length) wrongWords.push(`${c.item_name}: stop ${i + 1} says "${text}", with ${lost.join(" and ")}; the sources say "${h.event || "nothing"}"`);
      for (const t of [title, text, names[h.who.id || h.who.label], h.who.label, h.event]) if (t) quoted.add(t);
    });
    return { ...more, stops: hands.map((h, i) => clean({ at: spots[i].at || spots[i], side: spots[i].side, anchor: spots[i].anchor, title: spots[i].title || who(h.who), text: spots[i].text ?? (h.event || undefined), ...(h.note ? { id: ids[i] || `${key}-${i}`, name: `${c.item_name.replace(/ \(.*\)$/, "")} · ${h.event}`, note: h.note, locator: h.locator, refs: src.refs(list(h.refs)) } : {}) })) };
  };
  const palette = GROUPS[group.group] ? paletteFor(group.group, group) : null;
  const names = (key) => { const { name, title, text, label } = find(key); return { name, title, text, label }; };
  const raw = typeof layout.marks === "function" ? layout.marks({ item, chain, names, sheet, group, tint: (e) => palette.tint(e, { sheet: sheet.sheet_id }) }) : layout.marks;
  for (const m of raw) if (all.has(m.id)) placed.add(m.id);

  const say = (what, wrong) => { if (wrong.length) throw new Error(`${id}: ${what}\n  ${wrong.join("\n  ")}`); };
  say("these are in the sources and not on the board; draw them, or give the reason in layout.omit", [...items, ...motifs, ...chains].filter((r) => !placed.has(r.id) && !omit[r.id]).map((r) => `${r.id}: ${r.name || r.item_name || r.title}`));
  say("layout.omit names what is drawn or unknown", Object.keys(omit).filter((k) => placed.has(k) || !all.has(k)));
  say("layout.omit needs a reason for each, in a few words that say something of it", Object.entries(omit).filter(([, why]) => emptyReason(why)).map(([k, why]) => `${k}: ${JSON.stringify(why)}`));
  const words = proveWords(raw, { all, group, quoted });
  say("these words are not in the sources", [...wrongWords, ...words.faults]);

  let spec;
  try { spec = meaning(raw.map(({ source: _, ...m }) => m)); } catch (e) { throw new Error(`${id}: ${e.message}`); }
  const about = { at: layout.cartouche, name: layout.name || sheet.name, title: sheet.title, author: sheet.author, line: sheet.subtitle };
  // What a mark means goes with it into the file, so that a colour changed there later is
  // still held to the key. Ink stays out of it: ink is neutral, and marks of no meaning share it.
  const CLAIMS = new Set(["band", "card", "dot", "link", "shape"]), claimed = new Set(raw.filter((m) => CLAIMS.has(m.mark)).map((m) => m.means));
  const held = new Set(raw.flatMap((m) => (m.mark === "key" ? m.items.filter((it) => (it.tint || "ink") !== "ink" && claimed.has(it.means)).map((it) => it.means) : [])));
  const kept = (m, { means }) => (held.has(means) ? { ...m, means } : m);
  const plain = spec.map(({ counts: _, ...m }, i) => (m.mark === "key" ? { ...m, items: m.items.map((it, k) => kept(it, raw[i].items[k])) } : CLAIMS.has(m.mark) ? kept(m, raw[i]) : m)), { marks } = engine.read(plain, id, src.list.length), title = lay(marks, about).title?.box;
  const { faults, looks } = misprints(spec, { title, sequences: layout.sequences, cycles: layout.cycles });
  say("layout.cycles names no source of this sheet", Object.values(layout.cycles || {}).filter((k) => !all.has(k)));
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
  if (group.sheets[sheet.sheet_id]) tagSheet(group, sheet.sheet_id, { geography, places: {}, books: Object.values(books.files) });
  return {
    id,
    map: clean({ version: 1, id, name: about.name, title: sheet.title, author: sheet.author, category: sheet.category, kind: sheet.kind, former: sheet.former, standard: 3, layout: "dense", preview: [14, 14, 1372, 932], companion: layout.companion ?? sheet.companion, geography: "geography.json", places: "places.json", books: Object.keys(books.files) }),
    geography, places: { regions: layout.regions || { [about.name]: [24, 24, 1352, 912] } }, books: books.files,
    report: { structure: layout.structure, looks, marks: plain.length, opened: plain.filter((m) => m.note).length, omitted: omit, leftOut: byReason(Object.entries(omit).map(([k, why]) => ({ why, name: all.get(k).name || all.get(k).item_name || all.get(k).title }))),
      // For whoever judges: words of the board's own, and what each coloured mark is said to be.
      ownWords: words.own, told: words.told, means: raw.filter((m) => m.means && m.note).map((m) => ({ mark: m.name, means: raw.flatMap((k) => (k.mark === "key" ? k.items : k.explains ? [{ means: k.explains, text: k.text }] : [])).find((it) => it.means === m.means)?.text, source: m.note })), undrawnLinks: links.filter((l) => !placed.has(l.id)).map((l) => l.id), lostStops: books.lost },
  };
}

// The words of a board against the sources. Returns { faults, told, own }: told sets each
// text beside its record, and own lists what the board says in words of its own.
const NAMED = /(?<![\p{L}’'-])\p{Lu}[\p{L}’'-]+/gu;
function proveWords(raw, { all, group, quoted }) {
  const faults = [], told = [], own = [], said = (r) => [r.name, r.title, r.text, r.label, r.item_name, r.final_state].filter(Boolean);
  const names = [...quoted, ...[...all.values()].flatMap(said), ...[...group.byId.entities.values(), ...group.byId.places.values()].flatMap((r) => [r.name, ...list(r.aliases)])].filter(Boolean);
  for (const m of raw) for (const text of m.mark === "key" ? [] : [...new Set([m.title, m.text, m.label])].filter(Boolean)) {
    const r = m.source ? all.get(m.source) || recordOf(group, m.source) : all.get(m.id);
    if (m.source && !r) { faults.push(`"${text}" rests on "${m.source}", which the sources do not have`); continue; }
    if (r ? said(r).some((s) => shortened(text, s)) : names.some((s) => shortened(text, s))) continue;
    if (r) {
      // The same words in another order tell of another deed.
      const of = said(r).find((s) => { const [a, b] = [text, s].map((t) => new Set((t.toLowerCase().replace(/[’']s\b/g, "").match(/\p{L}{3,}/gu) || []))); return a.size > 1 && [...a].every((w) => b.has(w)); });
      const lost = of ? [`the words of "${of}" in another order`] : untold(text, { ...r, title: [...said(r), r.locator || r.origin_locator].filter(Boolean).join(" . "), note: r.note || r.final_state || r.textual_mechanics }, group);
      if (lost.length) faults.push(`"${text}" gives ${lost.join(" and ")}, which ${m.source || m.id} does not`); else told.push({ text, source: m.source || m.id, says: r.note || r.final_state || r.textual_mechanics });
      continue;
    }
    // The numbers of a heading are counted on the board itself.
    const claims = [...[...text.matchAll(NAMED)].filter((n) => n.index > 0).map((n) => n[0]), ...(m.style === "heading" ? [] : text.match(/\d+/g) || [])];
    if (claims.length) faults.push(`"${text}" speaks of ${claims.join(" and ")} and has no source; give it source, the id of a record that says so`);
    else own.push(text);
  }
  return { faults, told, own: [...new Set(own)] };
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

function writeBoard(dir, built, options) {
  return proved(dir, { id: built.id }, (to) => {
    fs.mkdirSync(to, { recursive: true });
    const put = (file, doc) => writeJSON(path.join(to, file), doc);
    put("map.json", built.map);
    put("geography.json", built.geography);
    put("places.json", built.places);
    for (const [file, doc] of Object.entries(built.books)) put(file, doc);
    return path.join(to, "map.json");
  }, options);
}

module.exports = { boardSheet, writeBoard };
