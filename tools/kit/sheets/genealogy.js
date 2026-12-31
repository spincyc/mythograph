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
//
// composition  "bands" (the default) stacks worlds or ages down the sheet; "facing" sets
//              two houses against each other, with side: "left", "middle" or "right" on
//              each band; "fan" puts one person, the hub, in the middle of everyone.
// join         { "made by": ["creation", "eugenics"] } gives several kinds of tie one word,
//              one sign and one entry in the key. Only kinds that mean nearly the same may
//              share a word: ALIKE in tools/review/joins.js lists them.
// omit         { id: "why this person is not on the sheet" }
// scope        { houses, people, volumes, why } cuts one lineage out of a large cast. why says
//              what the cut is. people adds a few to the houses, and never stands alone.
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const genealogy = require("../../../atlas/render/genealogy");
const { DOWN, arrange, fan, findRoom, regions } = require("../tree");
const { auditLinks, enters } = require("../route-links");
const { buildSourceIndex, loadSourceGroup, loadSheetSource, sheetTours } = require("../source");
const { writeJSON } = require("../write");
const { byReason, emptyReason, keyFaults, shortened, stems } = require("../../review/joins");
const { proved } = require("./land");

// What passes life or self from one person to another rests on the plate. The
// rest is company, and waits until the reader asks about somebody.
const WEAK = new Set(["bond", "oath", "patronage", "professed", "possession", "counterpart", "doppelganger"]);
// A reader can hold about seven sorts of line in mind.
const KINDS = 7;
const PALETTE = ["#8f2d38", "#286b82", "#9c6816", "#2c7250", "#5a3d7a", "#7b5836", "#4a5d78", "#a04a62"];
const NODE_KIND = { deity: "god", angel: "god", god: "god", cyborg: "composite", composite: "composite", clone: "clone", ai: "ai", animal: "animal", artifact: "artifact", lineage: "lineage", species: "lineage", faction: "lineage", paradox: "paradox" };

// How the sources name a guise, and the seven sorts the reader knows.
const FORM = { office: "title", mask: "disguise", state: "transformation", "true-form": "transformation", aspect: "incarnation", monument: "alias" };
const FORMS = ["name", "alias", "title", "disguise", "transformation", "incarnation", "identity"];
const formKind = (kind) => (FORMS.includes(kind) ? kind : FORM[kind] || "alias");

const list = (v) => (Array.isArray(v) ? v : []);
const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== null && !(Array.isArray(v) && !v.length)));

// Keep layer membership tied to source ids. A change of routing, era or
// composition then needs no second list of points for the same relationships.
function relationshipLayers(plate, pens = {}) {
  const overlays = list(plate?.layers).map(({ id, label, note, relationship_ids }, i) => {
    const { kind = "annotation", dash = [10, 3, 2 + 2 * i, 3], color } = pens[id] || {};
    return clean({ id, label, note, kind, dash, color, defaultOn: false, edge_ids: relationship_ids });
  });
  return clean({ overlays, sets: plate?.sets });
}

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

// Every id that the layout names and the sources do not hold. A slip of the pen would
// otherwise change nothing, and nobody would see it.
function strangers(all, layout) {
  const people = new Set(all.people.map((p) => p.id)), houses = new Set(all.houses.map((h) => h.id)), volumes = new Set(all.works.map((w) => w.work_id));
  const ties = new Set([...all.links, ...all.unions].flatMap((l) => [l.id, l.kind])), kinds = new Set([...all.links, ...all.unions].map((l) => l.kind)), links = new Set(all.links.map((l) => l.id));
  const scope = layout.scope || {}, bands = list(layout.bands), out = [];
  const look = (where, ids, known) => { for (const id of ids || []) if (!known.has(id)) out.push(`${where}: ${id}`); };
  for (const b of bands) { look(`bands ${b.id} people`, b.people, people); look(`bands ${b.id} houses`, b.houses, houses); }
  look("scope.people", scope.people, people);
  look("scope.houses", scope.houses, houses);
  look("scope.volumes", scope.volumes, volumes);
  look("families", layout.families, new Set([...houses, ...people]));
  for (const key of ["heroes", "keep"]) look(key, layout[key], people);
  for (const key of ["pins", "omit"]) look(key, Object.keys(layout[key] || {}), people);
  for (const key of ["colors", "houseNames"]) look(key, Object.keys(layout[key] || {}), houses);
  for (const key of ["rest", "focus"]) look(key, layout[key], ties);
  look("via", Object.keys(layout.via || {}), links);
  look("join", Object.values(layout.join || {}).flat(), kinds);
  if (layout.hub) look("hub", [layout.hub], people);
  return out;
}

// Descent that cannot be: someone among his own forebears, or born of two couples. A tie
// that the sources call disputed or a false belief, and one that runs through a loop in
// time, says that itself and is let through.
const BIRTH = new Set(["parent", "biological", "secret-parent"]);
function falseBlood(people, unions, links) {
  const name = new Map(people.map((p) => [p.id, p.name])), sure = (l) => !["disputed", "false-belief", "inferred"].includes(l.certainty), out = [];
  const births = Map.groupBy([
    ...unions.filter(sure).flatMap((u) => u.children.map((c) => ({ child: c, of: u.partners, u }))),
    ...links.filter((l) => BIRTH.has(l.kind) && sure(l)).map((l) => ({ child: l.to, of: [l.from] })),
  ], (b) => b.child);
  for (const [child, all] of births) {
    const own = all.find((b) => b.of.includes(child)), couples = all.filter((b) => b.u), parents = new Set(all.flatMap((b) => b.of));
    if (own) out.push(`${name.get(child)} is a child of ${own.u ? "his or her own marriage" : "himself or herself"}`);
    else if (couples.length > 1 && new Set(couples.map((b) => [...b.of].sort().join())).size > 1) out.push(`${name.get(child)} is born to ${couples.map((b) => b.of.map((id) => name.get(id)).join(" and ")).join(", and again to ")}`);
    else if (parents.size > 2) out.push(`${name.get(child)} has ${parents.size} parents by birth: ${[...parents].map((id) => name.get(id)).join(", ")}`);
  }
  const up = new Map([...births].map(([c, all]) => [c, all.flatMap((b) => b.of)]));
  for (const l of links) if (l.kind === "ancestor" && sure(l)) up.set(l.to, [...(up.get(l.to) || []), l.from]);
  const above = (id, seen = new Set()) => { for (const p of up.get(id) || []) if (!seen.has(p)) { seen.add(p); above(p, seen); } return seen; };
  for (const id of up.keys()) if (!up.get(id).includes(id) && above(id).has(id)) out.push(`${name.get(id)} is among his or her own forebears`);
  return out.length ? [...out, "Give the tie its true kind, such as adoptive or time-loop, or its certainty, in the sources"] : out;
}

// A forebear who lived after his heir. The sources write dates in words, so only years of
// three or four figures are read, or a "Year 12", and only when both people have one.
const yearsOf = (dates) => (/\bB\.?C/.test(dates || "") ? [] : [...String(dates || "").matchAll(/\bYear (\d+)|(?<![\d,.])(\d{3,4})(?![\d,.]*\d|(?:st|nd|rd|th|s)\b|\s?(?:years|yrs|pp?\b))/g)].map((m) => +(m[1] ?? m[2])));
// Where only the year of a death is given, the person was born within a hundred years of it.
const bornBy = (dates) => { const y = yearsOf(dates); return y.length ? Math.min(...y) - (/^\s*(?:d\.|died|killed|murdered)/i.test(dates) ? 100 : 0) : undefined; };
function outOfTime(people, unions, links) {
  const by = new Map(people.map((p) => [p.id, p])), sure = (l) => !["disputed", "false-belief", "inferred"].includes(l.certainty), out = [];
  const pairs = [...unions.filter(sure).flatMap((u) => u.partners.flatMap((p) => u.children.map((c) => [p, c]))), ...links.filter((l) => (BIRTH.has(l.kind) || l.kind === "ancestor") && sure(l)).map((l) => [l.from, l.to])];
  for (const [a, b] of pairs) {
    const old = bornBy(by.get(a)?.dates), young = yearsOf(by.get(b)?.dates);
    if (old !== undefined && young.length && old > Math.max(...young)) out.push(`${by.get(a).name} (${by.get(a).dates}) comes before ${by.get(b).name} (${by.get(b).dates})`);
  }
  return out.length ? [...new Set(out), "Turn the tie round in the sources, correct the date, or give the tie its true kind, such as time-loop"] : out;
}

function choose(all, sheet, layout, group) {
  const scope = layout.scope || {}, picked = sheet.scope || {}, omit = layout.omit || {}, dropped = { people: [], links: [] };
  const ids = new Set(picked.entity_ids || all.people.map((p) => p.id));
  const inVolumes = (r) => { const own = scope.volumes ? volumesOf(r, group) : []; return !own.length || own.some((v) => scope.volumes.includes(v)); };
  const lineage = scope.houses || scope.people ? (p) => scope.houses?.includes(p.house) || scope.people?.includes(p.id) : () => true;
  let people = all.people.filter((p) => ids.has(p.id)).filter((p) => {
    const why = omit[p.id] ? omit[p.id] : !lineage(p) ? "another lineage" : !inVolumes(p) ? "another volume" : "";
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
  const loose = people.filter((p) => !tied.has(p.id));
  if (loose.length) throw Error(`${loose.length} of ${people.length} people have no tie at rest on this sheet. Name their tie in layout.rest, put them in layout.keep, or say in layout.omit why each is left out\n  ${loose.map((p) => `${p.id}: ${p.name}${links.some((l) => [l.from, l.to].includes(p.id)) ? `, who has only ${[...new Set(links.filter((l) => [l.from, l.to].includes(p.id)).map((l) => l.kind))].join(" and ")}` : ", who has no tie"}`).join("\n  ")}`);
  on = here();
  const kept = links.filter((l) => on.has(l.from) && on.has(l.to) || (dropped.links.push({ id: l.id, why: "one end is not on this sheet" }), false));
  return { people, unions, links: kept, dropped };
}

// Leaves at most seven kinds of tie on the resting plate. The rarest wait for the
// reader's focus, and those of blood last of all, unless that would cut somebody off or break a family in two.
const FAMILY = new Set(["ancestor", "secret-parent", "adoptive", "kin"]);
function thin(people, unions, links, count, layout) {
  const moved = [], fixed = (l) => list(layout.rest).some((x) => x === l.id || x === l.kind);
  for (let kinds = count(); kinds.size > KINDS; kinds = count()) {
    const at = [...kinds].filter(([, own]) => own.links.length && !own.fixed && !own.links.some(fixed)).sort((a, b) => FAMILY.has(a[0]) - FAMILY.has(b[0]) || a[1].links.length - b[1].links.length);
    const goes = at.find(([, own]) => {
      const left = links.filter((l) => l.rests && !own.links.includes(l)), tied = new Set([...unions.flatMap((u) => [...u.partners, ...u.children]), ...left.flatMap((l) => [l.from, l.to]), ...list(layout.keep)]);
      return people.every((p) => tied.has(p.id)) && islands(people, unions, left).length <= islands(people, unions, links.filter((l) => l.rests)).length;
    });
    if (!goes) throw Error(`the key would have ${kinds.size} kinds of tie, and a reader can hold about ${KINDS}: ${[...kinds].map(([k, own]) => `${k} (${own.links.length + own.unions})`).join(", ")}. Give kinds that are alike one word in layout.join, name some in layout.focus, or leave people out`);
    for (const l of goes[1].links) l.rests = false;
    moved.push(goes[0]);
  }
  return moved;
}

function genealogySheet(groupOrId, sheetOrId, layout = {}) {
  const group = typeof groupOrId === "string" ? loadSourceGroup(groupOrId) : groupOrId;
  const sheet = typeof sheetOrId === "string" ? loadSheetSource(group, sheetOrId).sheet : sheetOrId;
  const id = layout.id || sheet.sheet_id, all = facts(group, sheet), src = buildSourceIndex(group);
  const refuse = (what, faults) => { if (faults.length) throw Error(`${id}: ${what}\n  ${faults.join("\n  ")}`); };
  const form = layout.composition || "bands";
  if (!["bands", "facing", "fan"].includes(form)) throw Error(`${id}: there is no composition ${form}; choose bands, facing or fan`);
  refuse("the layout names what the sources do not hold", strangers(all, layout));
  refuse("layout.omit needs a reason for each person, in a few words that say something of the person", Object.entries(layout.omit || {}).filter(([, why]) => emptyReason(why)).map(([k, why]) => `${k}: ${JSON.stringify(why)}`));
  if (layout.scope?.without) throw Error(`${id}: scope.without gives no reasons; use layout.omit: { id: "why" }`);
  if (layout.scope?.people && !layout.scope.houses && !layout.scope.volumes) throw Error(`${id}: scope.people alone leaves out everybody else without a reason; name the lineage in scope.houses, or give each reason in layout.omit`);
  if (layout.scope?.houses && emptyReason(layout.scope.why)) throw Error(`${id}: scope.houses leaves people out; say in scope.why which lineage this sheet follows and where the others are`);
  refuse("a house may have a shorter name and no other", Object.entries(layout.houseNames || {}).filter(([h, name]) => !shortened(name, all.houses.find((o) => o.id === h).name) && strange(name, [all.houses.find((o) => o.id === h).name]).length).map(([h, name]) => `${h}: "${name}", which the sources call "${all.houses.find((o) => o.id === h).name}"`));
  // A title that says who is whose child is a fact, and the sources have to give it.
  const named = [layout.name, ...list(layout.bands).map((b) => b.label)].filter(Boolean), own = [sheet.name, sheet.title, sheet.subtitle, ...list(sheet.groupings).map((b) => b.label)].filter(Boolean);
  refuse("a title says who is whose kin, and the sheet in the sources does not", named.filter((t) => KINSHIP.test(t) && !own.some((o) => shortened(t, o))));
  if (form === "fan" && !layout.hub) throw Error(`${id}: a fan needs a hub, the person who stands in the middle`);
  if (form !== "fan" && !list(layout.bands).length) throw Error(`${id}: ${form} needs layout.bands, which say what stands together and why`);
  let chosen;
  try { chosen = choose(all, sheet, layout, group); } catch (e) { throw Error(`${id}: ${e.message}`); }
  const { people, unions, links, dropped } = chosen;
  if (!people.length) throw Error(`${id}: no one is left on the sheet`);
  refuse("the sources give a descent that cannot be", falseBlood(people, unions, links));
  refuse("the dates of a forebear and an heir do not agree", outOfTime(people, unions, links));
  const joined = Object.entries(layout.join || {}).flatMap(([word, kinds]) => kinds.map((k) => [k, word]));
  const keyLabels = joined.length || sheet.key_labels ? { ...sheet.key_labels, ...Object.fromEntries(joined) } : undefined, kindOf = genealogy.kindsOf(keyLabels);
  refuse("the words of the key would mislead", keyFaults(keyLabels, { used: new Set([...unions, ...links].map((l) => l.kind)), table: tableWord, own: Object.values(group.sheets).map((s) => s.key_labels), kindOf: genealogy.plateKind }));
  // What the key would hold: ties by the word they go by, and signs that cards borrow.
  const count = () => {
    const kinds = new Map(), of = (k) => kinds.get(k) || kinds.set(k, { links: [], unions: 0 }).get(k);
    for (const u of unions) { of(kindOf(u.kind)).unions++; if (u.children.length) of("parent").unions++; }
    for (const l of links) if (l.rests) of(kindOf(l.kind)).links.push(l);
    for (const p of people) if (genealogy.plateMark(p)) of(kindOf(genealogy.plateMark(p))).fixed = true;
    for (const [k, own] of kinds) if (own.unions) own.fixed = true; else if (k === "parent") own.fixed = true;
    return kinds;
  };
  let onFocus;
  try { onFocus = thin(people, unions, links, count, layout); } catch (e) { throw Error(`${id}: ${e.message}`); }

  const shown = new Set(people.map((p) => p.house)), order = list(layout.families);
  const at = (h) => (order.includes(h.id) ? order.indexOf(h.id) : order.length);
  const houses = all.houses.filter((h) => shown.has(h.id)).sort((a, b) => at(a) - at(b))
    .map((h, i) => clean({ id: h.id, name: layout.houseNames?.[h.id] || h.name, color: layout.colors?.[h.id] || PALETTE[i % PALETTE.length], note: h.note }));
  const said = new Map(list(sheet.groupings).map((b) => [b.id, b]));
  const wanted = form === "fan" ? [] : layout.bands;
  const present = (b) => (!b.houses && !b.people) || people.some((p) => b.people?.includes(p.id) || b.houses?.includes(p.house));
  const bands = wanted.filter(present).map((b) => ({ ...b, label: b.label || said.get(b.id)?.label, kind: b.kind || said.get(b.id)?.kind, tint: b.tint || (b.houses?.length === 1 && houses.find((h) => h.id === b.houses[0])?.color) || undefined }));
  for (const b of bands) if (!b.label && b.side !== "middle") throw Error(`${id}: band ${b.id} has no title in the sources or in the layout`);

  // The key's height is known only once the kinds are, and the kinds are known now.
  const heroes = new Set(layout.heroes || []);
  const plain = {
    standard: layout.standard ?? 3, houses, keyLabels, unions, edges: links.map((l) => ({ ...l, minZoom: l.rests ? 1 : 16 })), nodes: people,
  };
  const open = layout.standard === 4;
  const key = genealogy.plateKey(genealogy.activeLegendItems({ ink: true }, plain), open ? [] : houses);
  const title = layout.title || (form === "fan" ? [36 + Math.max(genealogy.plateWidth(layout.name || sheet.name, 25), genealogy.plateWidth(String(sheet.subtitle || "").toUpperCase(), 11.5, { ls: 1.7 }) + 130) / 2, 48] : [700, 40]);
  const heading = Math.max(genealogy.plateWidth(layout.name || sheet.name, 25), genealogy.plateWidth(String(sheet.subtitle || "").toUpperCase(), 11.5, { ls: 1.7 }) + 130);
  const compose = form === "fan" ? fan : arrange;
  const laid = compose({
    form, keyLabels, hub: layout.hub, taken: [{ x: title[0] - heading / 2, y: title[1] - 22, w: heading, h: 48 }],
    people: people.map((p) => ({ ...p, solid: heroes.has(p.id) || undefined, size: p.id === layout.hub ? 18 : heroes.has(p.id) ? 17 : p.major && !layout.flat ? 14 : 12.5, dates: layout.dates ? p.dates : undefined })),
    unions, links: links.filter((l) => l.rests), bands, families: order, pins: layout.pins, seed: layout.seed, effort: layout.effort, scales: layout.scales,
    top: layout.top ?? (form === "fan" ? 34 : 72), bottom: key.top - 14, ...(layout.runs && { runs: layout.runs }),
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
    ...(open && { id: l.id, locator: l.locator, refs: src.refs(list(l.refs)) }),
    from: l.from, to: l.to, kind: l.kind, certainty: l.certainty, label: l.label, layer: ["structural", "overlay"].includes(l.layer) ? l.layer : undefined,
    via: layout.via?.[l.id] || routed.get(l.id)?.via, minZoom: l.rests ? undefined : open ? 6 : 16, note: l.note,
  }));
  const outUnions = laid.unions.map((u) => clean({
    ...(open && { locator: u.locator, refs: src.refs(list(u.refs)) }),
    id: u.id, partners: u.partners, children: u.children, kind: u.kind, certainty: u.certainty, label: u.label, dates: u.dates, note: u.note,
    at: u.at, bridge: u.bridge, legs: u.legs, drops: u.drops,
  }));

  const lenses = list(sheet.edge_lenses), presets = list(sheet.presets).map((p) => preset(p, { bands: laid.bands, eras, byId, lens })).filter(Boolean);
  const geography = clean({
    chart: "genealogy", brief: layout.brief, subtitle: sheet.subtitle, form: laid.form, cartouche: title, note: sheet.note, houses, bands: laid.bands, nodes, unions: outUnions, edges,
    ...(open && relationshipLayers(sheet.plate, layout.pens)),
    keyLabels, vignettes: emblems(layout.emblems, group, sheet, src),
    dynamic: clean({ eras, lenses: lenses.length ? lenses : undefined, presets }),
  });

  // Read the plate back as it will be drawn, and refuse one that tells a false tie.
  const geom = genealogy.prepare({ ...geography, standard: layout.standard ?? 3 });
  const name = (n) => byId.get(n)?.name || n;
  const lines = [
    ...geom.unions.flatMap((u) => [...u.partnerSegs, ...u.childSegs].map((s) => ({ key: u._key, own: [...u.partners, ...list(u.children)], name: `the line of ${u.partners.map(name).join(" and ")}`, pts: s.pts }))),
    ...geom.edges.filter((e) => (e.minZoom ?? 1) <= 1).map((e) => ({ key: genealogy.figureOf(e).trunk, edge: e, own: [e.from, e.to], name: `the line from ${name(e.from)} to ${name(e.to)}`, pts: e.pts })),
  ];
  const boxes = geom.nodes.map((n) => ({ id: n.id, name: n.name, ...rectOf(n._rect) }));
  const audit = auditLinks(lines, boxes, (a, b) => !!(a.edge && b.edge && genealogy.oneFigure(a.edge, b.edge)));
  const wrong = [
    ...audit.overlaps, ...audit.pierced,
    ...geom.bands.filter((b) => !b._title.clear).map((b) => `a line runs through the title ${b.label}; shorten it or move a family`),
    ...genealogy.unsigned(geom).map((e) => `the line from ${name(e.from)} to ${name(e.to)} has no clear place for its sign, ${keyLabels?.[e.kind] || e.kind}, and would read as descent`),
    ...(geom.form?.kind === "fan" ? tangled(geom, name) : []),
    // A couple's children hang from between the two, not from behind one of them.
    ...geom.unions.flatMap((u) => u.childSegs.flatMap((s) => u.partnerNodes.filter((p) => s.pts.slice(1).some((q, i) => enters({ a: s.pts[i], b: q }, p._rect, -1))).map((p) => `the line to ${s.node.name} runs behind ${p.name}, who would seem the only parent`))),
  ];
  if (wrong.length) throw Error(`${id}: the plate would mislead. Try another seed, a pin or fewer ties at rest\n  ${wrong.join("\n  ")}`);

  // Margin notes go where the plate is empty, or stay in the sheet's own note.
  const titles = geom.bands.map((b) => ({ x: b.left, y: b._title.y - 10, w: b.right - b.left, h: 20 })), notes = [], unplaced = [];
  // Between two houses that face each other a note stays on one side of the border.
  const edgesToo = form === "facing" ? [...lines, ...geom.bands.flatMap((b) => [b.left, b.right].map((x) => ({ pts: [[x, b.top], [x, b.bottom]] })))] : lines;
  for (const a of layout.notes === false ? [] : list(sheet.annotations)) {
    const n = { ...a, text: a.text || a.note }, about = list(a.entity_ids);
    if (about.length && about.filter((id) => byId.has(id)).length < about.length / 2) continue;
    // A note about someone who is not on the sheet sends the reader looking for a card.
    if (dropped.people.some((p) => (all.people.find((o) => o.id === p.id).name.match(/\p{L}+/gu) || []).length > 1 && `${n.title} ${n.text}`.includes(all.people.find((o) => o.id === p.id).name))) { unplaced.push(n.id || n.title); continue; }
    const spot = [300, 270, 240, 340, 210].map((width) => { if (genealogy.plateWidth(n.title.toUpperCase(), 11.5, { ls: 1.1 }) > width) return null; const { h } = genealogy.plateNote({ ...n, width }); return findRoom(width, h, [...boxes, ...titles, ...notes.map((o) => o.box)], edgesToo, { x: 40, y: 82, w: 1320, h: laid.foot - 86 }); }).filter(Boolean).sort((a, b) => b.clear - a.clear)[0];
    if (spot) notes.push({ at: [spot.x, spot.y], width: spot.w, kind: ["paradox", "warning"].includes(n.kind) ? n.kind : "note", title: n.title, text: n.text, box: spot });
    else unplaced.push(n.id || n.title);
  }
  if (notes.length) geography.annotations = notes.map(({ box, ...n }) => clean(n));

  // A tour through several volumes belongs to none of them.
  const shelves = [...all.books, { unit: "overview", limits: layout.limits || sheet.note }].filter((b) => all.tours.some((t) => t.work_id === b.work_id));
  const books = Object.fromEntries(shelves.map((b, i) => [`book-${String(i + 1).padStart(2, "0")}.json`, book(b, all, group, byId, sheet)]).filter(([, b]) => list(b.routes).length));
  const lostStops = all.tours.flatMap((t) => t.stops.filter((v) => !byId.has(v.entity_id)).map((v) => `${t.id || t.name}: ${v.entity_id}`));
  geography.sources = src.list;
  // A tree is its lines. When most of them wait for a click, the plate is a list of names.
  const couples = outUnions.reduce((s, u) => s + 1 + list(u.children).length, 0), resting = links.filter((l) => l.rests).length + couples;
  if (resting * 2 < links.length + couples) throw Error(`${id}: ${links.length + couples - resting} of ${links.length + couples} ties would not be on the plate until someone asks. Rest more of them with layout.rest, or draw fewer people`);
  const atRest = links.filter((l) => l.rests).length, whole = outUnions.length + outUnions.reduce((s, u) => s + list(u.children).length, 0) + atRest;
  return {
    id,
    map: clean({
      version: 1, id, name: layout.name || sheet.name, title: sheet.title, author: sheet.author, category: sheet.category, kind: sheet.kind, former: sheet.former, standard: layout.standard ?? 3, layout: "dense", preview: [14, 14, 1372, 932],
      companion: layout.companion, geography: "geography.json", places: "places.json", books: Object.keys(books),
    }),
    geography, places: { regions: { ...regions(laid.bands), ...layout.regions } }, books,
    report: {
      composition: form, people: people.length, unions: outUnions.length, atRest, inFocus: links.length - atRest, kinds: [...count().keys()], onFocus, rows: laid.rows, scale: laid.scale, links: whole,
      // Arms of one figure may cut a line at one point, and that is one crossing to the eye.
      crossings: [...new Map(audit.crossings.map((c) => [c.split(" at ").at(-1), c])).values()], islands: islands(people, unions, links.filter((l) => l.rests)), unplaced, lostStops, dropped,
      leftOut: byReason(dropped.people.map((p) => ({ ...p, name: all.people.find((o) => o.id === p.id).name }))),
      // For whoever judges: a word that several kinds share, on each line that bears it, and each birth.
      joined: [...links, ...unions.map((u) => ({ ...u, from: u.partners[0], to: u.partners[1] }))].filter((l) => l.to && joined.some(([k]) => k === l.kind)).map((l) => ({ line: `${name(l.from)}, ${keyLabels[l.kind]}, ${name(l.to)}`, source: l.label || l.note })),
      births: unions.flatMap((u) => u.children.map((c) => ({ line: `${name(c)}, child of ${u.partners.map(name).join(" and ")}`, source: byId.get(c)?.note || u.note }))),
    },
  };
}

const KINSHIP = /\b(?:sons?|daughters?|wife|wives|husbands?|fathers?|mothers?|brothers?|sisters?|widows?|bastards?)\b/i;
// The words of a name that none of the given texts holds.
const strange = (name, texts) => { const held = new Set(texts.flatMap((t) => [...stems(t)])); return [...stems(name)].filter((w) => !held.has(w)); };
// What the table of signs calls a kind, as a couple or as a line.
const tableWord = (kind) => [["unions", { kind, partners: ["a", "b"] }], ["edges", { kind }]].flatMap(([field, row]) => genealogy.activeLegendItems({ ink: true }, { standard: 3, nodes: [], unions: [], edges: [], [field]: [row] })).find((it) => it.kind === kind)?.label;

// How many people each unconnected family holds, largest first. More than three
// says that the sheet should be split, or that a tie is missing from the sources.
function islands(people, unions, links) {
  const root = new Map(people.map((p) => [p.id, p.id]));
  const find = (id) => (root.get(id) === id ? id : find(root.get(id)));
  for (const [a, ...rest] of [...unions.map((u) => [...u.partners, ...u.children]), ...links.map((l) => [l.from, l.to])]) for (const b of rest) root.set(find(b), find(a));
  return [...Map.groupBy(people, (p) => find(p.id)).values()].map((l) => l.length).sort((a, b) => b - a);
}

// In a fan two cards may come to lie on each other, which a row never allows.
const tangled = (geom, name) => geom.nodes.flatMap((a, i) => geom.nodes.slice(i + 1).filter((b) => a._rect.x < b._rect.x + b._rect.w + 3 && b._rect.x < a._rect.x + a._rect.w + 3 && a._rect.y < b._rect.y + b._rect.h + 3 && b._rect.y < a._rect.y + a._rect.h + 3).map((b) => `the cards of ${name(a.id)} and ${name(b.id)} touch`));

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
    const on = t.stops.filter((v) => byId.has(v.entity_id)), stops = on.map((v) => byId.get(v.entity_id).name), told = on.every((v) => v.label && v.locator && v.note && list(v.refs).length);
    // The reader opens a visit for every stop or for none. A tour that only names people has none.
    const visits = told ? on.map((v, i) => clean({ id: visitId(t, v, i), place: stops[i], label: v.label, locator: v.locator, note: v.note, refs: src.refs(list(v.refs)), links: v.links })) : [];
    return clean({ name: t.name, time: t.time, major: t.major, note: t.note, refs: src.refs(list(t.refs).length ? t.refs : [...new Set(on.flatMap((v) => (list(v.refs).length ? v.refs : list(byId.get(v.entity_id).refs))))]), stops, visits });
  }).filter((r) => list(r.stops).length > 1);
  return clean({ title, unit: b.unit, series: b.series || (all.works.length > 1 && b.work_id ? sheet.title : undefined), limits: b.limits, routes, sources: src.list });
}

// Writes the folder once the review finds nothing that must be fixed. Nothing else in it is
// touched, so STAGE stays as it is.
function writeGenealogy(dir, built, options) {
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

module.exports = { genealogySheet, writeGenealogy, relationshipLayers, volumesOf, falseBlood, outOfTime, WEAK, KINDS };
