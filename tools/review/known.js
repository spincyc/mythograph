// Sheets that were drawn before a checker existed. Each checker has its own list of them in
// known.json. A sheet on the list is told of its faults and does not stop the build. Every other
// sheet must be clean, and no sheet ever joins: it leaves the list on the day it is clean.
"use strict";
const fs = require("node:fs");
const path = require("node:path");

const FILE = path.join(__dirname, "known.json");
const read = (file = FILE) => (fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : {});

/** Holds what a checker found ({ sheet: faults }) against its list. */
function hold(checker, now, file = FILE) {
  const listed = new Set(read(file)[checker] || []);
  return {
    fresh: Object.keys(now).filter((id) => now[id] && !listed.has(id)).sort(),
    open: Object.keys(now).filter((id) => now[id] && listed.has(id)).sort((a, b) => now[b] - now[a] || (a < b ? -1 : 1)),
    clean: [...listed].filter((id) => !now[id]).sort(),
  };
}

/** Takes the clean ones off the list. */
function settle(checker, now, file = FILE) {
  const all = read(file), { clean } = hold(checker, now, file);
  all[checker] = (all[checker] || []).filter((id) => now[id]).sort();
  fs.writeFileSync(file, JSON.stringify(all, null, 2) + "\n");
  return clean;
}

/** Prints how a whole library stands, and says whether it passes. */
function tell(checker, now, { tool, groupOf = {}, lower = false, file = FILE } = {}) {
  if (lower) { const gone = settle(checker, now, file); console.log(gone.length ? `Off the list: ${gone.join(", ")}` : "No sheet on the list is clean yet."); return true; }
  const { fresh, open, clean } = hold(checker, now, file);
  if (open.length) console.log(`  Known and still open in ${open.length}: ${open.slice(0, 6).map((id) => `${id} (${now[id]})`).join(", ")}${open.length > 6 ? " …" : ""}. node ${tool} --group GROUP shows them.`);
  for (const id of fresh) console.log(`  FIX  ${id} has ${now[id]} fault${now[id] === 1 ? "" : "s"}. node ${tool} --group ${groupOf[id]}`);
  if (clean.length) console.log(`  ${clean.join(", ")} ${clean.length === 1 ? "is" : "are"} clean: node ${tool} --lower takes ${clean.length === 1 ? "it" : "them"} off the list.`);
  return !fresh.length;
}

module.exports = { FILE, hold, read, settle, tell };
