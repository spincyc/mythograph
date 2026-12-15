// These short essays are hand-authored single pages. The source gallery also
// works from disk. Pack them together for deep links and offline distribution.
const fs = require("node:fs");
const path = require("node:path");

function renderStudies(font) {
  const root = path.join(__dirname, "../studies");
  const read = (...parts) => fs.readFileSync(path.join(root, ...parts), "utf8").replaceAll("\r\n", "\n");
  const ids = ["names", "loops", "letters", "water", "voices", "jade", "whale", "psalms"];
  const pages = Object.fromEntries(ids.map((id) => [id, read(id, "index.html")]));
  const assets = {
    FONTS: font ?? require("../engine/assets").sharedAssets().font,
    PAGES: JSON.stringify(pages).replaceAll("<", "\\u003c"),
  };
  return read("index.html").replace(/\/\* (FONTS|PAGES) \*\//g, (_, key) => assets[key]);
}

module.exports = { renderStudies };
