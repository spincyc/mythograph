// Public Node entry points. compile() only reads JSON. library() also prepares
// the reusable assets needed for the browser and print renderers.
const path = require("node:path");
const { compile, defaultSpec } = require("../engine/spec");
const { sharedAssets, attachRelief } = require("../engine/assets");
const { assignment } = require("./inventory");
const { slug } = require("../engine/styles");

function filterCollection(worlds, collection) {
  if (collection === undefined || collection === null || collection === "") return worlds;
  const wanted = String(collection).trim();
  const wantedLower = wanted.toLowerCase();
  const wantedSlug = slug(wanted);
  const filtered = worlds.filter(
    (w) =>
      w.title === wanted ||
      w.title.toLowerCase() === wantedLower ||
      (wantedSlug && slug(w.title) === wantedSlug),
  );
  if (!filtered.length) throw new Error("unknown collection " + collection);
  return filtered;
}

function library(options = {}) {
  const model = compile(options);
  const worlds = filterCollection(model.worlds, options.collection);
  const reliefTier = options.vectorOnly ? "none" : (options.reliefTier ?? options.tier);
  const attached =
    reliefTier === "none"
      ? worlds.map((w) => ({ ...w, relief: null }))
      : worlds.map((w) => attachRelief(w, reliefTier !== undefined ? { ...options, reliefTier } : options));
  const reviewed = !options.spec || path.resolve(options.spec) === defaultSpec;
  if (reviewed) {
    for (const world of attached) world.books.forEach((book, index) => {
      const member = assignment(world, index);
      if (member) book._selectionId = member.id;
    });
  }
  const full = !options.collection && !options.ids?.length && reviewed;
  const companions = full ? { bible: true, studies: true, taxonomy: true, tours: true } : {};
  return { ...model, shared: sharedAssets(options), worlds: attached, reviewed, ...companions };
}
module.exports = { compile, library, filterCollection };
