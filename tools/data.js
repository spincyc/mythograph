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
  const reviewed = !options.spec || path.resolve(options.spec) === defaultSpec;
  if (options.work !== undefined && (typeof options.work !== "string" || !options.work.trim() ||
      !reviewed || options.collection !== undefined || options.ids?.length))
    throw new Error("--work requires one ID from the default catalogue without another selection");
  const { works, ...model } = compile(options);
  if (works && !reviewed) throw new Error("Research works require the default catalogue");
  const full = !options.collection && !options.ids?.length && reviewed && !options.work;
  let worlds = filterCollection(model.worlds, options.collection);
  let corpus;
  if (works && (full || options.work)) {
    const selected = options.work && works.entries.find(w => w.id === options.work);
    if (options.work && !selected) throw new Error("Unknown work " + options.work);
    if (selected) {
      const sheet = worlds.find(w => w.id === (selected.atlas || selected.sheet));
      worlds = sheet ? worlds.filter(w => w.title === sheet.title) : [];
    }
    const subset = selected ? { subjects: works.subjects, entries: [selected] } : works;
    corpus = require("./works").packWorks(subset, { single: !!selected, worlds });
  }
  const reliefTier = options.vectorOnly ? "none" : (options.reliefTier ?? options.tier);
  const attached =
    reliefTier === "none"
      ? worlds.map((w) => ({ ...w, relief: null }))
      : worlds.map((w) => attachRelief(w, reliefTier !== undefined ? { ...options, reliefTier } : options));
  if (reviewed) {
    for (const world of attached) world.books.forEach((book, index) => {
      const member = assignment(world, index);
      if (member) book._selectionId = member.id;
    });
  }
  const companions = full ? { bible: true, studies: true, taxonomy: true, tours: true }
    : corpus?.index.entries[0]?.bible ? { bible: true, comparisons: false } : {};
  return { ...model, shared: sharedAssets(options), worlds: attached, reviewed, ...companions,
    ...(corpus ? { corpus } : {}) };
}
module.exports = { compile, library, filterCollection };
