// Generate a standalone offline reader. No current time, absolute paths, or
// filesystem discovery of map content enters the generated document.
const fs = require("node:fs");
const path = require("node:path");
const { library } = require("./data");
const { cli } = require("./cli");
const { esc } = require("../atlas/render/base");
const root = path.join(__dirname, "../atlas");
const read = (name) => fs.readFileSync(path.join(root, name), "utf8").replaceAll("\r\n", "\n");

function renderHTML(data) {
  const layers = fs
    .readdirSync(path.join(root, "render"))
    .filter((f) => f.endsWith(".js"))
    .sort()
    .map((f) => "render/" + f);
  const scripts = [...layers, "cartography.js", "journeys.js", "reader.js"].map(read).join("\n");
  const parts = {
    TITLE: esc(data.title),
    SUBTITLE: esc(data.subtitle),
    ICON: encodeURIComponent(read("icon.svg").trim()),
    STYLES: data.shared.font + "\n" + read("reader.css"),
    DATA: JSON.stringify(data).replaceAll("<", "\\u003c"),
    LOGIC: scripts,
  };
  // One pass prevents template-like text inside a map from being interpreted.
  return read("index.html").replace(/\/\* (TITLE|SUBTITLE|ICON|STYLES|DATA|LOGIC) \*\//g, (_, k) => parts[k]);
}
function build(options = {}) {
  const html = renderHTML(library(options));
  const out = options.out ?? "mythograph.html";
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
}
if (require.main === module) cli("build", build);
module.exports = { renderHTML, build };
