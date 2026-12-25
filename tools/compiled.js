// Compiled sheets, kept in .build/compiled until something they are made from changes.
//
// Every tool and test that wants the whole library used to compile all of it again. The name of a
// kept sheet is the hash of everything that can change it: the files of its folder (references may
// not leave it), the engine and the drawing code that the engine measures with. So a kept sheet
// can be missing, but it cannot be old.
const fs = require("node:fs");
const path = require("node:path");
const { createHash } = require("node:crypto");
const root = path.join(__dirname, "..");
const home = path.join(root, ".build", "compiled");
const digest = parts => {
  const hash = createHash("sha256");
  for (const part of parts) hash.update(part).update("\0");
  return hash.digest("hex").slice(0, 32);
};
const below = (dir, ends) => fs.readdirSync(dir, { recursive: true, withFileTypes: true })
  .filter(f => (f.isFile() || f.isSymbolicLink()) && ends.test(f.name)).map(f => path.join(f.parentPath, f.name)).sort();

let engine;
function key(id) {
  engine ??= digest([...below(path.join(root, "engine"), /\.js(on)?$/), ...below(path.join(root, "atlas"), /\.js$/).filter(f => !f.includes(path.sep + "reader" + path.sep))]
    .flatMap(f => [path.relative(root, f), fs.readFileSync(f)]));
  const dir = path.join(root, "data", id);
  return digest([engine, ...below(dir, /\.json$/).flatMap(f => [path.relative(dir, f), fs.readFileSync(f)])]);
}

// One compiled sheet: the kept one, or the one that make() compiles now.
function kept(id, make) {
  const name = id + "." + key(id) + ".json", file = path.join(home, name);
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch { /* not there yet, or cut short */ }
  const world = make(), temporary = file + "." + process.pid;
  fs.mkdirSync(home, { recursive: true });
  // Another process may still be writing its own temporary file, which ends in a number.
  for (const old of fs.readdirSync(home)) if (old.startsWith(id + ".") && old.endsWith(".json") && old !== name) fs.rmSync(path.join(home, old), { force: true });
  const text = JSON.stringify(world);
  fs.writeFileSync(temporary, text);
  fs.renameSync(temporary, file);
  return JSON.parse(text);
}

// What prove() found out about a sheet, remembered for as long as the sheet, the engine and the
// given files stay as they are. Only success is remembered: a prove() that throws runs again.
function proved(what, id, files, prove) {
  const file = path.join(root, ".build", "proved", what, id + ".json");
  const own = digest([key(id), ...files.flatMap(f => [f, seen(f)])]);
  try {
    const last = JSON.parse(fs.readFileSync(file, "utf8"));
    if (last.key === own) return last.result;
  } catch { /* never proved */ }
  const result = prove();
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify({ key: own, result }));
  return result;
}
const files = new Map();
const seen = f => files.get(f) ?? files.set(f, digest([fs.readFileSync(path.join(root, f))])).get(f);
module.exports = { kept, key, proved };
