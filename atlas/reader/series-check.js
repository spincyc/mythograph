#!/usr/bin/env node
// Checks that every sheet of a series calls its volumes by the same titles, in
// the order that volumes.json states. The site does not load it.
//
//   node atlas/reader/series-check.js [series title | 1/4]
//
// 1/4 to 4/4 share the library out among four runs.
"use strict";
const { series } = require("./progress");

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

module.exports = { volumeFaults };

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
    for (const f of volumeFaults(worlds, require("./volumes.json"))) { faults++; console.log(f); }
  }
  if (!shelves.size) console.log(`No published series is ${part ? "in this part" : `called “${wanted}”`}.`);
  console.log(`${shelves.size} collections read, ${several} of them in volumes, ${faults} faults`);
  process.exitCode = faults || !shelves.size ? 1 : 0;
}
