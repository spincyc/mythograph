// Public Node entry points. compile() only reads JSON. library() also prepares
// the reusable assets needed for the browser and print renderers.
const path = require("node:path");
const spec = require("../engine/spec");
const { defaultSpec } = spec;
const { kept } = require("./compiled");
const { sharedAssets, attachRelief } = require("../engine/assets");
const { assignment } = require("./inventory");
const { curate, destination } = require("./library");
const { selection } = require("./site-books");
const { slug } = require("../engine/styles");

// The catalogue as it stands is compiled once and kept; anything else is compiled as asked.
const compile = (options = {}) => spec.compile(!options.readWorld && !options.engine && options.allLevels === undefined &&
  (!options.spec || path.resolve(options.spec) === defaultSpec) ? { ...options, readWorld: kept } : options);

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

function library(options = {}, corpus) {
  const reviewed = !options.spec || path.resolve(options.spec) === defaultSpec;
  if (options.work !== undefined && (typeof options.work !== "string" || !options.work.trim() ||
      !reviewed || options.collection !== undefined || options.ids?.length))
    throw new Error("--work requires one ID from the default catalogue without another selection");
  // published: only the books that the public site shows, or all of them with BOOKS=all.
  const shelfBooks = options.published ? selection() : null;
  const shown = options.ids?.length ? null : shelfBooks;
  if (shelfBooks?.editions && !options.readWorld && !corpus) {
    const shelf = new Map();
    require("./editions").editions(shelfBooks, (id, file) => shelf.set(id, compile({ spec: file }).worlds[0]));
    options = { ...options, readWorld: (id, make) => shelf.get(id) ?? kept(id, make) };
  }
  let { works, ...model } = corpus ?? compile(shown ? { ...options, only: shown.sheets } : options);
  if (works && !reviewed) throw new Error("Research works require the default catalogue");
  const full = !options.collection && !options.ids?.length && reviewed && !options.work;
  let worlds = filterCollection(model.worlds, options.collection);
  let selected;
  if (options.work) {
    selected = works.entries.find(w => w.id === options.work);
    if (!selected) throw new Error("Unknown work " + options.work);
    if (!destination(selected)) throw new Error("Nothing is drawn for " + options.work + ". docs/works.md links its research notes");
    const sheet = worlds.find(w => w.id === (selected.atlas || selected.sheet));
    worlds = sheet ? worlds.filter(w => w.title === sheet.title) : [];
  }
  if (shown) {
    worlds = worlds.filter(w => shown.sheets.includes(w.id));
    works = { ...works, entries: works.entries.filter(w => shown.sheets.includes(w.atlas || w.sheet) || w.bible && shown.also.includes("bible")) };
  }
  const companions = shown ? Object.fromEntries(shown.also.map(part => [part, true]))
    : full ? { bible: true, taxonomy: true, tours: true }
    : selected?.bible ? { bible: true } : {};
  const offered = works && (full || selected) &&
    curate({ subjects: works.subjects, entries: selected ? [selected] : works.entries }, worlds, { ...companions, limits: shown?.limits });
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
  return { ...model, shared: sharedAssets(options), worlds: attached, reviewed, ...companions,
    ...(offered ? { offered } : {}) };
}
module.exports = { compile, library, filterCollection };
