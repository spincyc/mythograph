#!/usr/bin/env node
// Checks that a series can be read up to a volume without giving a later one
// away. This is for the people who write sheets. The site does not load it.
//
//   node atlas/reader/series-check.js [series title | 1/4]
//
// Name the series while you work on it, which takes a second. All of them are
// read only before publishing. 1/4 to 4/4 share them out among four runs.
//
// volumes.json states the volumes of every series in reading order. ahead.json
// holds the notes that use a name before its volume. `reasons` says why that
// gives nothing away. `unread` lists the words that nobody has judged yet, from
// before this check. It should only get shorter.
"use strict";
const { series } = require("./progress");

const fold = s => s.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/['’]s$/, "").replace(/['’]/g, "");
const NAME = /\p{Lu}[\p{L}\p{M}’'-]{3,}/gu;
// A capital after a full stop proves nothing.
const INSIDE = /(?<=[\p{L}\p{N},;:’')–—-] )\p{Lu}[\p{L}\p{M}’'-]{3,}/gu;
const wordsOf = (text, pattern) => [...new Set([...String(text || "").matchAll(pattern)].map(m => fold(m[0])).filter(w => w.length > 3))];
const dated = w => (w.books || []).filter(b => b.unit !== "overview");

// Every volume title is the one the series states, letter for letter. A title
// that differs on one sheet would make a second volume, and a section that is
// not marked as an overview would make a last one that unlocks everything.
function volumeFaults(worlds, stated) {
  const title = worlds[0].title;
  const order = series.readingOrder(worlds);
  const list = stated[title];
  if (!list) return order.length < 2 ? [] : [`${title}: volumes.json does not list its volumes. If this is the reading order, add ${JSON.stringify(title)}: ${JSON.stringify(order)}`];
  const faults = [];
  const known = t => list.includes(t) || t.includes(" · ") && series.place(list, t) >= 0;
  for (const w of worlds) {
    // A tree files its tours under headings of its own.
    if (w.geography?.chart !== "genealogy") for (const b of dated(w)) {
      const lone = dated(w).length === 1 && b.title === w.title;
      if (!known(b.title) && !lone) faults.push(`${w.id}: “${b.title}” is not a volume of ${title}. Use a title from volumes.json, or mark a section with "unit": "overview".`);
    }
    const g = w.geography || {};
    for (const key of ["nodes", "edges", "unions", "events", "links", "spans", "ribbons", "spec", "annotations", "vignettes"]) for (const x of Array.isArray(g[key]) ? g[key] : []) {
      for (const field of ["reveal", "reveal_from"]) if (x[field] !== undefined && !known(x[field]))
        faults.push(`${w.id}: ${x.name || x.title || x.id || key} has ${field} “${x[field]}”, which is not a volume of ${title}.`);
      if (known(x.reveal ?? "") && known(x.reveal_from ?? "") && series.place(list, x.reveal_from) > series.place(list, x.reveal))
        faults.push(`${w.id}: ${x.name || x.title || x.id || key} is first shown after all of it is told.`);
    }
  }
  if (!faults.length && order.join("\n") !== list.join("\n")) faults.push(`${title}: the reader would list ${JSON.stringify(order)}, and volumes.json says ${JSON.stringify(list)}.`);
  return faults;
}

// Every dated note as [where, volume, text], every word of a name, and where
// each such word is used, as [volume, where].
function readNotes(worlds) {
  const title = worlds[0].title;
  const order = series.readingOrder(worlds);
  const named = series.volumesIn(order, title), counted = series.numbersIn(order, title);
  const cites = text => [...named(text), ...counted(text)];
  const names = new Set(), uses = new Map(), notes = [];
  const use = (word, volume, where) => uses.set(word, [...(uses.get(word) || []), [volume, where]]);
  const name = (text, volume, where) => { for (const w of wordsOf(text, NAME)) { names.add(w); use(w, volume, where); } };
  const note = (where, volume, text) => { if (text) notes.push([where, volume, text]); };
  for (const w of worlds) {
    const g = w.geography || {};
    const volumes = series.sourceVolumes(g.sources, order, title);
    // Here a stop is an event or a person with a volume of its own.
    const own = g.nodes || g.events || Array.isArray(g.spec);
    // Words that every volume repeats about a journey belong to the last one.
    const last = new Map();
    for (const b of dated(w)) for (const r of b.routes) last.set(r.name + "\n" + r.note, Math.max(last.get(r.name + "\n" + r.note) ?? -1, series.place(order, b.title)));
    for (const b of dated(w)) {
      const at = series.place(order, b.title);
      if (at < 0) continue;
      for (const r of b.routes) {
        const where = [w.id, b.title, r.name].join(" / ");
        name(r.name, at, where);
        if (!own) for (const stop of r.stops) name(stop, at, where);
        note(where, last.get(r.name + "\n" + r.note), r.note);
        (r.visits || []).forEach((v, i) => note(where + " / " + (v.id || i), Math.max(at, ...cites(v.locator || "")), [v.label, v.note].filter(Boolean).join(". ")));
      }
    }
    for (const key of ["nodes", "edges", "unions", "events", "links", "spans", "spec"]) (Array.isArray(g[key]) ? g[key] : []).forEach(x => {
      const range = series.threshold(x, order, volumes, cites);
      if (!range || !Number.isFinite(range[1])) return;
      const where = w.id + " / " + (x.id || x.name || [x.from, x.to, ...(x.partners || [])].flat().filter(Boolean).join(" to "));
      name(x.name || x.title, range[0], where);
      note(where, range[1], [x.note, x.text].flat().filter(Boolean).join(" "));
    });
    // What the name of a place tells waits for the volume it states, or for the first.
    for (const [place, a] of Object.entries(w.places?.about || {})) note(w.id + " / place " + place, a.reveal ? series.place(order, a.reveal) : 0, a.note);
  }
  return { order, names, uses, use, notes };
}

// Words of names that a note uses before any record, or any other note, of its
// volume or an earlier one. Each is [where, word, volume of the note, volume
// that first has the name, the note].
function namesAhead(worlds) {
  const { order, names, uses, use, notes } = readNotes(worlds);
  const common = new Set();
  for (const [where, volume, text] of notes) {
    for (const w of wordsOf(text, NAME)) use(w, volume, where);
    // "Pass" in "Southern Pass" is a word, not a name that gives something away.
    for (const [w] of text.matchAll(/(?<![\p{L}\p{M}’'-])\p{Ll}[\p{L}\p{M}’'-]{3,}/gu)) common.add(fold(w));
  }
  return notes.flatMap(([where, volume, text]) => wordsOf(text, INSIDE).filter(w => names.has(w) && !common.has(w)).flatMap(w => {
    const others = uses.get(w).filter(([, from]) => from !== where).map(([v]) => v);
    const first = Math.min(...others);
    return others.length && first > volume ? [[where, w, order[volume], order[first], text]] : [];
  }));
}

function nameFaults(worlds, ahead) {
  return namesAhead(worlds).filter(([where, word]) => {
    const reason = ahead.reasons[where]?.[word];
    return !(typeof reason === "string" && reason.trim().length > 9) && !ahead.unread[where]?.split(" ").includes(word);
  }).map(([where, word, volume, first, text]) =>
    `${where}: “${word}” is first met in ${first}, and this note belongs to ${volume}. Take it out, or say in ahead.json why it gives nothing away.\n    ${text.slice(0, 240)}`);
}

// No text can prove when a reader learns that two names are one person. So the
// names that already stand together early are printed for somebody to judge.
function joinedNames(worlds) {
  const order = series.readingOrder(worlds), first = new Map();
  for (const w of worlds) for (let k = 0; k < order.length - 1; k++) {
    const copy = series.maskWorld(w, order, k), g = copy.geography;
    if (copy._closed) continue;
    for (const name of [...(g.nodes || []), ...copy.books.flatMap(b => b.routes)].map(x => x.name).concat((g.dynamic?.actors || []).map(a => a.label)))
      if (/\s\/\s|\s\([^)]*\p{Lu}/u.test(name) && !first.has(name)) first.set(name, `${w.id}: “${name}” from ${order[k]}`);
  }
  return [...first.values()];
}

// "He will watch Jaxom die in River Lethe" uses only names of its own volume.
// Such notes are printed too.
function looksAhead(worlds) {
  const { order, notes } = readNotes(worlds);
  return notes.filter(([, volume, text]) => volume < order.length - 1 && /\b((?<!\b(?:his|her|its|their|own|iron|free|good|last) )will|eventually|one day|(years|books?|volumes?) later|later (becomes?|proves?|receives?|dies|turns)|would later)\b/i.test(text))
    .map(([where, , text]) => `${where}\n    ${text}`);
}

module.exports = { volumeFaults, namesAhead, nameFaults, joinedNames, looksAhead };

if (require.main === module) {
  const fs = require("node:fs"), path = require("node:path");
  const { library } = require("../../tools/data");
  const { defaultSpec, discoverMaps } = require("../../engine/spec");
  const part = /^([1-9]\d*)\/([1-9]\d*)$/.exec(process.argv[2])?.slice(1).map(Number), wanted = part ? undefined : process.argv[2];
  if (part?.[0] > part?.[1]) throw new Error(`There is no part ${process.argv[2]}.`);
  // One series at a time, so that the whole library is never in memory.
  const shelves = new Map();
  for (const file of discoverMaps()) {
    const { id, title } = JSON.parse(fs.readFileSync(path.resolve(path.dirname(defaultSpec), file), "utf8"));
    if (!wanted || title === wanted) shelves.set(title, [...(shelves.get(title) || []), id]);
  }
  if (part) [...shelves.keys()].forEach((title, i) => { if (i % part[1] !== part[0] - 1) shelves.delete(title); });
  let faults = 0, several = 0;
  for (const ids of shelves.values()) {
    const { worlds } = library({ ids, vectorOnly: true, reliefTier: "none" });
    if (series.readingOrder(worlds).length > 1) several++;
    for (const f of [...volumeFaults(worlds, require("./volumes.json")), ...nameFaults(worlds, require("./ahead.json"))]) { faults++; console.log(f); }
    // Questions for the person who works on this series. They are no faults.
    if (!wanted) continue;
    const joined = joinedNames(worlds), later = looksAhead(worlds);
    if (joined.length) console.log("\nDoes the reader know by then that both names are one person? If not, state it under `same` in progress.js.\n  " + joined.join("\n  "));
    if (later.length) console.log("\nDoes this note tell only what its own volume tells?\n  " + later.join("\n  "));
  }
  if (!shelves.size) console.log(`No published series is ${part ? "in this part" : `called “${wanted}”`}.`);
  console.log(`${shelves.size} collections read, ${several} of them in volumes, ${faults} faults`);
  process.exitCode = faults || !shelves.size ? 1 : 0;
}
