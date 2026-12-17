const fs = require("node:fs");
const path = require("node:path");
function bytes(file) {
  const stat = fs.statSync(file);
  return stat.isDirectory() ? fs.readdirSync(file).reduce((total, item) => total + bytes(path.join(file, item)), 0) : stat.size;
}
function check(dir) {
  for (const [name, limit] of [["index.html", 35], ["data/manifest.json", 350], ["data/search.json", 1200], ["", 160 * 1024]]) {
    const file = path.join(dir, name);
    const n = bytes(file);
    console.log(file, (n / 1024).toFixed(1), "KiB of", limit);
    if (n > limit * 1024) throw Error("Payload over budget in " + file);
  }
}
if (require.main === module) check(process.argv[2] || "_site");
module.exports = { check };
