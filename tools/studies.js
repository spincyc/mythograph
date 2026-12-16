// These short essays are hand-authored single pages. The source gallery also
// works from disk. Pack them together for deep links and offline distribution.
const fs = require("node:fs");
const path = require("node:path");

const catalog = [
  ["names", "Names in shadow", "Malazan", "Which names belong to one person, and who shares a body?"],
  ["loops", "Who wrote the book?", "Dark", "Can the words in a book travel further than the paper?"],
  ["letters", "One letter out of place", "The Sorcerer’s House", "Whose version reaches us through the letters?"],
  ["water", "The weight of water", "Dune", "Who inherits the water of the dead?"],
  ["voices", "A score for six voices", "Ulysses", "Where does Joyce let a sentence pause?"],
  ["jade", "Jade in pairs", "The Green Bone Saga", "How do two jade disciplines work together?"],
  ["whale", "The unpainted whale", "Moby-Dick", "What can an observer really know of a whale?"],
  ["psalms", "An alphabet of prayer", "The Psalms", "Which words recur across the 22 stanzas of Psalm 118?"],
];

function renderStudies(font) {
  const root = path.join(__dirname, "../studies");
  const read = (...parts) => fs.readFileSync(path.join(root, ...parts), "utf8").replaceAll("\r\n", "\n");
  const pages = Object.fromEntries(catalog.map(([id]) => [id, read(id, "index.html")]));
  const assets = {
    FONTS: font ?? require("../engine/assets").sharedAssets().font,
    PAGES: JSON.stringify(pages).replaceAll("<", "\\u003c"),
  };
  return read("index.html").replace(/\/\* (FONTS|PAGES) \*\//g, (_, key) => assets[key]);
}

module.exports = { catalog, renderStudies };
