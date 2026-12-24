// The public facts behind a sheet, for the rules that compare the plate with them.
// A sheet whose group has no sources/ folder has none, and those rules stay silent.
const fs = require("node:fs");
const path = require("node:path");
const { SOURCES_DIR, loadRegistry, loadSourceGroup } = require("../kit/source");

const groups = new Map();
function factsOf(world) {
  const root = process.env.MYTHOGRAPH_SOURCES || SOURCES_DIR, known = Object.keys(loadRegistry({ sourcesDir: root }).groups);
  const holds = (g, id) => fs.existsSync(path.join(root, g, "sheets", id + ".json"));
  // A second plate from one sheet of the sources carries that sheet's id and a word more.
  const ids = world.id.split("-").map((_, i, all) => all.slice(0, all.length - i).join("-"));
  const group = ids.map(id => known.find(g => holds(g, id))).find(Boolean) || known.find(g => g === world.companion);
  if (!group) return null;
  const key = path.join(root, group);
  if (!groups.has(key)) groups.set(key, loadSourceGroup(group, { sourcesDir: root }));
  return groups.get(key);
}

module.exports = { factsOf };
