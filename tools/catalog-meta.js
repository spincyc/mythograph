// Verified editorial metadata (first-publication year, genre, normalized author
// group and surname sort key) for every collection and registered work.
const { expect } = require("../engine/validation");
const table = require("../data/publication-dates.json");

const GENRES = table.genres;
const GENRE_SET = new Set(GENRES);

const ERAS = [
  { id: "antiquity", label: "Antiquity (Before 500 CE)", match: (y) => y < 500 },
  { id: "medieval", label: "Medieval (500–1499)", match: (y) => y >= 500 && y < 1500 },
  { id: "early-modern", label: "Early Modern (1500–1799)", match: (y) => y >= 1500 && y < 1800 },
  { id: "19th-century", label: "19th Century (1800–1899)", match: (y) => y >= 1800 && y < 1900 },
  { id: "1900-1949", label: "1900–1949", match: (y) => y >= 1900 && y < 1950 },
  { id: "1950-1979", label: "1950–1979", match: (y) => y >= 1950 && y < 1980 },
  { id: "1980-1999", label: "1980–1999", match: (y) => y >= 1980 && y < 2000 },
  { id: "2000-2009", label: "2000–2009", match: (y) => y >= 2000 && y < 2010 },
  { id: "2010-2019", label: "2010–2019", match: (y) => y >= 2010 && y < 2020 },
  { id: "2020s", label: "2020s", match: (y) => y >= 2020 },
];

function formatYear(year, { circa = false, yearLabel = "" } = {}) {
  if (yearLabel) return yearLabel;
  if (!Number.isInteger(year)) return "";
  const prefix = circa ? "c. " : "";
  if (year < 0) return `${prefix}${Math.abs(year)} BCE`;
  if (year < 500) return `${prefix}${year} CE`;
  return `${prefix}${year}`;
}

function eraOf(year) {
  for (const era of ERAS) if (era.match(year)) return era;
  return ERAS[ERAS.length - 1];
}

function genreSlug(genre) {
  return String(genre || "")
    .toLowerCase()
    .replace(/&/g, " ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function fallbackAuthorSort(author) {
  const clean = String(author || "").split(" · ")[0].trim();
  if (!clean) return "traditional & anonymous";
  const parts = clean.split(/\s+/);
  if (parts.length === 1) return clean.toLowerCase();
  const last = parts[parts.length - 1];
  const rest = parts.slice(0, -1).join(" ");
  return `${last}, ${rest}`.toLowerCase();
}

function metaForCollection(title, fallback = {}) {
  const rec = table.collections[title];
  if (rec) {
    expect(Number.isInteger(rec.year), "publication-dates", `invalid year for ${title}`);
    expect(GENRE_SET.has(rec.genre), "publication-dates", `unknown genre ${rec.genre} for ${title}`);
    expect(rec.authorGroup && rec.authorSort, "publication-dates", `missing author sort for ${title}`);
    return {
      year: rec.year,
      ...(rec.circa ? { circa: true } : {}),
      ...(rec.yearLabel ? { yearLabel: rec.yearLabel } : {}),
      genre: rec.genre,
      authorGroup: rec.authorGroup,
      authorSort: rec.authorSort,
    };
  }
  // Custom/example collections not in the main Mythograph corpus fall back cleanly.
  const author = String(fallback.author || "").split(" · ")[0].trim() || "Traditional & Anonymous";
  return {
    ...(Number.isInteger(fallback.year) ? { year: fallback.year } : {}),
    genre: fallback.category || "Fantasy",
    authorGroup: author,
    authorSort: fallbackAuthorSort(author),
  };
}

function editionYear(edition) {
  const m = /\b(1[5-9]\d{2}|20[0-2]\d)\b/.exec(String(edition || ""));
  return m ? Number(m[1]) : null;
}

function metaForWork(work, collectionTitle) {
  const base = collectionTitle && table.collections[collectionTitle]
    ? metaForCollection(collectionTitle)
    : work.bible
      ? metaForCollection("Douay-Rheims Bible")
      : null;
  const override = table.works[work.id] || {};
  const year = Number.isInteger(override.year)
    ? override.year
    : base
      ? (override.year ?? (work.bible ? base.year : editionYear(work.edition) ?? base.year))
      : editionYear(work.edition);
  const genre = override.genre || base?.genre;
  const authorGroup = override.authorGroup || base?.authorGroup;
  const authorSort = override.authorSort || base?.authorSort;
  const circa = override.circa ?? (override.year == null && !editionYear(work.edition) ? base?.circa : false);
  const yearLabel = override.yearLabel ?? (work.bible ? base?.yearLabel : undefined);
  expect(Number.isInteger(year), "publication-dates", `missing year for work ${work.id}`);
  expect(GENRE_SET.has(genre), "publication-dates", `missing/unknown genre for work ${work.id}`);
  expect(authorGroup && authorSort, "publication-dates", `missing author metadata for work ${work.id}`);
  return {
    year,
    ...(circa ? { circa: true } : {}),
    ...(yearLabel ? { yearLabel } : {}),
    genre,
    authorGroup,
    authorSort,
  };
}

function validateCorpusMetadata(worlds, works = []) {
  const seen = new Set();
  const authors = new Set();
  for (const w of worlds) {
    if (seen.has(w.title)) continue;
    seen.add(w.title);
    expect(Object.hasOwn(table.collections, w.title), "publication-dates", `missing collection metadata for ${w.title}`);
    authors.add(metaForCollection(w.title).authorGroup);
  }
  const bible = metaForCollection("Douay-Rheims Bible");
  authors.add(bible.authorGroup);
  const sheets = new Map(worlds.map((w) => [w.id, w]));
  for (const work of works) {
    const sheet = sheets.get(work.atlas || work.sheet);
    authors.add(metaForWork(work, sheet?.title).authorGroup);
  }
  return {
    collections: seen.size + 1,
    works: works.length,
    genres: GENRES,
    authorGroups: authors.size,
  };
}

module.exports = {
  GENRES,
  ERAS,
  formatYear,
  eraOf,
  genreSlug,
  metaForCollection,
  metaForWork,
  validateCorpusMetadata,
  table,
};
