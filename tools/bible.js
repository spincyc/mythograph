// Douay-Rheims has its own chapter divisions. All keys in the guides resolve
// against this edition. There is no fallback to a different versification.
const fs = require("node:fs");
const path = require("node:path");
const { createHash } = require("node:crypto");
const { ok, equal, deepEqual } = require("node:assert/strict");
const root = path.join(__dirname, "../data/bible");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const json = (file) => JSON.parse(read(file));
const canon = json("canon.json");
const kinds = ["account", "memory", "vision", "speech", "law", "song", "list", "letter", "wisdom", "parable"];

function source() {
  const text = read("dra.txt");
  equal(
    createHash("sha256").update(text).digest("hex"),
    "f2d88fa8f8c5bf4939f6eba25ff406b6c196e8e3b8e9c0f029e57b2082300dc0",
  );
  const books = Object.fromEntries(canon.map(({ code }) => [code, []]));
  equal(Object.keys(books).length, 73);
  const lines = text.trimEnd().split("\n");
  equal(lines.length, 35811);
  for (const line of lines) {
    const [, code, c, v, verse] = /^([1-3A-Z]{3}) (\d+):(\d+) (.+)$/.exec(line);
    const chapters = books[code];
    if (Number(v) === 1) chapters.push([]);
    equal(chapters.length, Number(c), line);
    const chapter = chapters.at(-1);
    equal(chapter.length + 1, Number(v), line);
    chapter.push(verse);
  }
  equal(Object.values(books).flat().length, 1334);
  return books;
}

function checkGuide(code, chapters, guide) {
  const fields = ["basis", "uncertainty", "sections", "relations", "journeys"];
  deepEqual(Object.keys(guide).sort(), fields.sort(), code);
  function prose(...values) {
    for (const t of values)
      ok(typeof t === "string" && t.trim() && !/\b(?:TODO|TBD)\b/.test(t), code + " missing text " + t);
  }
  prose(guide.basis, guide.uncertainty);
  const locs = new Map();
  chapters.forEach((chapter, c) => chapter.forEach((_, v) => locs.set(c + 1 + ":" + (v + 1), locs.size)));
  const resolve = (cv) => {
    ok(locs.has(cv), code + " unknown verse " + cv);
    return locs.get(cv);
  };
  const rows = (group, width) => {
    ok(Array.isArray(group), code + " needs an array");
    for (const row of group) ok(Array.isArray(row) && row.length === width, code + " malformed entry " + row);
    return group;
  };
  const covered = new Set();
  let previous = -1;
  for (const [cv, heading, note, kind] of rows(guide.sections, 4)) {
    const at = resolve(cv);
    ok(at > previous, code + " out of sequence " + cv);
    if (previous < 0) equal(at, 0, code + " must start at 1:1");
    previous = at;
    if (cv.endsWith(":1")) covered.add(Number(cv.split(":")[0]));
    prose(heading, note);
    ok(kinds.includes(kind), code + " " + cv + " unknown kind " + kind);
  }
  for (let c = 1; c <= chapters.length; c++) ok(covered.has(c), code + " missing section in chapter " + c);
  for (const [cv, ...relation] of rows(guide.relations, 5)) {
    resolve(cv);
    prose(...relation);
  }
  for (const [traveler, note, stops] of rows(guide.journeys, 3)) {
    prose(traveler, note);
    ok(stops.length > 1, code + " journey needs at least two stops " + traveler);
    for (const [cv, place] of rows(stops, 2)) {
      resolve(cv);
      prose(place);
    }
  }
  return guide;
}

function readBook(book, chapters) {
  const guide = checkGuide(book.code, chapters, json("books/" + book.code + ".json"));
  return { ...book, chapters, ...guide };
}

function collection() {
  const verses = source();
  const books = canon.map((book) => readBook(book, verses[book.code]));
  return prepareCorpus(books);
}

// The same lookup powers the map and the coverage audit. A bare name is
// insufficient when two places share it. A blank stop breaks the plotted line.
function resolveJourney(book, entities, assignments) {
  const normalize = (s) => s.toLowerCase().trim();
  const names = new Map();
  for (const [id, e] of entities.entries()) {
    if (!e.place || !e.at) continue;
    for (const name of new Set([e.name, ...e.aliases].map(normalize))) {
      if (!names.has(name)) names.set(name, []);
      names.get(name).push(id);
    }
  }
  const offsets = [];
  let start = book.start;
  for (const ch of book.chapters) {
    offsets.push(start);
    start += ch.length;
  }
  const choices = assignments[book.code] || {};
  return book.journeys.map(([, , stops]) =>
    stops.map(([cv, label]) => {
      // The same word can denote different visits within a single book.
      const choice = Object.hasOwn(choices, cv + " " + label) ? cv + " " + label : label;
      if (Object.hasOwn(choices, choice)) {
        const key = choices[choice];
        if (!key) return null;
        const i = entities.findIndex((p) => p.place && p.at && p.key === key);
        ok(i >= 0, key + " is not a mapped place");
        return i;
      }
      const [c, v] = cv.split(":").map(Number);
      const candidates = names.get(normalize(label)) || [];
      const hits = candidates.filter((id) => entities[id].refs.includes(offsets[c - 1] + v - 1));
      if (hits.length === 1) return hits[0];
      const local = candidates.filter((id) => entities[id].refs.some((i) => i >= book.start && i < start));
      return local.length === 1 ? local[0] : null;
    }),
  );
}

// Compile comparison cards to the same ordered verse index as the name register.
function comparisons(books) {
  const offset = new Map();
  for (const b of books)
    b.chapters.forEach((ch, c) =>
      ch.forEach((_, v) => offset.set(b.code + " " + (c + 1) + ":" + (v + 1), offset.size)),
    );
  const groups = fs
    .readdirSync(path.join(root, "parallels"))
    .filter((s) => s.endsWith(".json"))
    .sort();
  return groups.flatMap((file) =>
    json("parallels/" + file).map(([name, note, refs]) => {
      ok(name.trim() && note.trim() && refs.length >= 2 && refs.length <= 5, file);
      ok(new Set(refs.map((r) => r.split(" ")[0])).size > 1, name);
      equal(new Set(refs).size, refs.length, name);
      return [
        name,
        note,
        refs.map((r) => {
          ok(offset.has(r), name + " unknown verse " + r);
          return offset.get(r);
        }),
      ];
    }),
  );
}

function travelFiles() {
  return fs
    .readdirSync(path.join(root, "travels"))
    .filter((f) => f.endsWith(".json"))
    .sort()
    .flatMap((f) => json("travels/" + f));
}

let cachedChapterLengths = null;

function chapterLengths() {
  if (!cachedChapterLengths) {
    const books = source();
    cachedChapterLengths = Object.fromEntries(canon.map(({ code }) => [code, books[code].map((ch) => ch.length)]));
  }
  return cachedChapterLengths;
}

function bibleIndex() {
  const lengths = chapterLengths();
  return canon.map(({ code, name, title, web }) => [code, name, title, web, lengths[code].slice()]);
}

function travelIndex() {
  return travelFiles().map(({ id, name, title, stops, aliases = [] }) => [
    id,
    name,
    title,
    stops[0][0],
    aliases,
  ]);
}

function compileTravels(books, entities, routes = travelFiles()) {
  const offset = new Map();
  for (const b of books)
    b.chapters.forEach((ch, c) => ch.forEach((_, v) => offset.set(`${b.code} ${c + 1}:${v + 1}`, offset.size)));
  const places = new Map(entities.flatMap((e, i) => (e.place && e.at ? [[e.key, i]] : [])));
  const ids = new Set();
  const valid = (s) => typeof s === "string" && !!s.trim();
  return routes.map(({ id, name, title, note, aliases = [], sources = [], stages = [], stops }) => {
    ok(
      typeof id === "string" &&
        /^[a-z][a-z0-9-]+$/.test(id) &&
        !ids.has(id) &&
        !["places", "mine"].includes(id),
      "Invalid or repeated traveler ID " + id,
    );
    ids.add(id);
    ok(Array.isArray(aliases) && Array.isArray(sources), id);
    ok([name, title, note, ...aliases].every(valid) && sources.every((s) => /^https:\/\//.test(s)), id);
    ok(Array.isArray(stops) && stops.length > 1, id);
    const sections = stages.map(([start, ref, label], i) => {
      ok(
        Number.isInteger(start) && start >= 1 && stops[start - 1]?.[0] === ref && valid(label),
        id + " invalid stage",
      );
      ok(i ? start > stages[i - 1][0] : start === 1, id + " out-of-order stage");
      return { from: start - 1, to: (stages[i + 1]?.[0] ?? stops.length + 1) - 1, label };
    });
    return {
      id,
      name,
      title,
      note,
      aliases,
      sources,
      sections,
      stops: stops.map((row) => {
        const [ref, label, key, caption, gap] = row;
        const context = id + " / " + ref + " / " + label;
        ok(offset.has(ref), context + " invalid verse");
        ok(key === null || places.has(key), context + " invalid place " + key);
        ok(
          valid(caption) && valid(label) && (row.length === 4 || (row.length === 5 && gap === "gap")),
          context,
        );
        return [offset.get(ref), label, key === null ? null : places.get(key), caption, ...(gap ? [gap] : [])];
      }),
    };
  });
}

function prepareCorpus(books) {
  const index = json("index.json");
  const assignments = json("places.json");
  let offset = 0;
  for (const book of books) {
    book.start = offset;
    offset += book.chapters.flat().length;
    book.stations = resolveJourney(book, index.entities, assignments);
  }
  const travels = compileTravels(books, index.entities);
  return { books, travels, comparisons: comparisons(books), ...index, terrain: json("terrain.json") };
}

function renderBible(data = collection(), font, serialize = JSON.stringify) {
  const fromAtlas = (file) =>
    fs.readFileSync(path.join(root, "../../atlas/bible", file), "utf8").replaceAll("\r\n", "\n");
  const parts = {
    FONTS: font ?? require("../engine/assets").sharedAssets().font,
    STYLE: fromAtlas("style.css"),
    HEADER: fromAtlas("../header.css"),
    SYMBOLS: fromAtlas("../symbols.svg"),
    TRAVEL: fromAtlas("path.js") + "\n" + fromAtlas("travel.js"),
    JOURNEYS: fromAtlas("travel.css"),
    RELIEF: "data:image/webp;base64," + fs.readFileSync(path.join(root, "relief.webp")).toString("base64"),
    CORPUS: serialize(data).replaceAll("<", "\\u003c"),
    MAP: fromAtlas("map.js"),
    READER: fromAtlas("reader.js"),
  };
  return fromAtlas("index.html").replace(/\/\* (\w+) \*\//g, (_, key) => parts[key]);
}

if (require.main === module) {
  const verses = source();
  const codes = process.argv.length > 2 ? process.argv.slice(2) : canon.map((b) => b.code);
  for (const code of codes) {
    const spec = canon.find((b) => b.code === code);
    ok(spec, "unknown book " + code);
    const b = readBook(spec, verses[code]);
    console.log(
      code,
      b.chapters.flat().length,
      "verses,",
      b.sections.length,
      "sections,",
      b.relations.length,
      "relationships,",
      b.journeys.length,
      "journeys",
    );
  }
}

module.exports = {
  bibleIndex,
  chapterLengths,
  travelIndex,
  compileTravels,
  collection,
  checkGuide,
  readBook,
  canon,
  source,
  prepareCorpus,
  renderBible,
};
