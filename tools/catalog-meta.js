// Verified editorial metadata (first-publication year, genre, normalized author
// group and surname sort key, plus 4-tier editorial certification) for every
// collection and registered work.
const { expect } = require("../engine/validation");
const table = require("../data/publication-dates.json");
const certification = require("../data/certification.json");

const GENRES = table.genres;
const GENRE_SET = new Set(GENRES);

const EXPECTED_TIER_IDS = ["full-text", "primary", "secondary", "notice"];
const EXPECTED_TIER_RANKS = [3, 2, 1, 0];

function hostMatches(host, domains) {
  for (const d of domains) {
    if (host === d || host.endsWith("." + d)) return true;
  }
  return false;
}

function validateDomainList(list, field) {
  expect(Array.isArray(list) && list.length > 0, "certification", `missing ${field}`);
  const seen = new Set();
  for (const raw of list) {
    expect(
      typeof raw === "string" && /^[a-z0-9.-]+\.[a-z]{2,}$/.test(raw) && !raw.startsWith("www."),
      "certification",
      `invalid domain ${JSON.stringify(raw)} in ${field}`,
    );
    expect(!seen.has(raw), "certification", `duplicate domain ${raw} in ${field}`);
    seen.add(raw);
  }
  return seen;
}

function validateCertification(worlds = null, config = certification) {
  expect(config && config.version === 1, "certification", "expected version 1");
  expect(Array.isArray(config.tiers) && config.tiers.length === 4, "certification", "expected 4 certification tiers");
  const seenIds = new Set();
  config.tiers.forEach((tier, i) => {
    expect(tier && typeof tier === "object", "certification", `invalid tier at ${i}`);
    expect(tier.id === EXPECTED_TIER_IDS[i], "certification", `expected tier ${EXPECTED_TIER_IDS[i]} at index ${i}`);
    expect(tier.rank === EXPECTED_TIER_RANKS[i], "certification", `expected rank ${EXPECTED_TIER_RANKS[i]} for ${tier.id}`);
    expect(typeof tier.label === "string" && tier.label.trim(), "certification", `missing label for ${tier.id}`);
    expect(typeof tier.short === "string" && tier.short.trim(), "certification", `missing short label for ${tier.id}`);
    expect(typeof tier.description === "string" && tier.description.trim(), "certification", `missing description for ${tier.id}`);
    expect(!seenIds.has(tier.id), "certification", `duplicate tier id ${tier.id}`);
    seenIds.add(tier.id);
  });

  expect(Array.isArray(config.fullText) && config.fullText.length > 0, "certification", "expected non-empty fullText list");
  const seenTitles = new Set();
  for (const title of config.fullText) {
    expect(typeof title === "string" && title.trim(), "certification", `invalid fullText entry ${JSON.stringify(title)}`);
    expect(!seenTitles.has(title), "certification", `duplicate fullText title ${title}`);
    expect(Object.hasOwn(table.collections, title), "certification", `fullText title missing from publication-dates.json: ${title}`);
    seenTitles.add(title);
  }

  const primarySet = validateDomainList(config.primaryDomains, "primaryDomains");
  const weakSet = validateDomainList(config.weakDomains, "weakDomains");
  const geoSet = validateDomainList(config.geoDomains, "geoDomains");
  for (const d of primarySet) {
    expect(!weakSet.has(d), "certification", `domain in both primaryDomains and weakDomains: ${d}`);
    expect(!geoSet.has(d), "certification", `domain in both primaryDomains and geoDomains: ${d}`);
  }
  for (const d of weakSet) {
    expect(!geoSet.has(d), "certification", `domain in both weakDomains and geoDomains: ${d}`);
  }

  if (Array.isArray(worlds)) {
    const liveTitles = new Set(worlds.map((w) => w.title));
    for (const title of config.fullText) {
      if (title === "Douay-Rheims Bible") continue;
      expect(liveTitles.has(title), "certification", `fullText title not found among live collections: ${title}`);
    }
  }
  return config;
}

validateCertification();

const CERTIFICATIONS = certification.tiers.map(({ id, label, short, rank, description }) => ({
  id,
  label,
  short,
  rank,
  description,
}));
const CERT_BY_ID = Object.fromEntries(CERTIFICATIONS.map((t) => [t.id, t]));
const FULL_TEXT_SET = new Set(certification.fullText);

function deriveCollectionCertification(title, sheets = []) {
  if (FULL_TEXT_SET.has(title)) {
    return { cert: "full-text", certRank: CERT_BY_ID["full-text"].rank };
  }
  const seen = new Set();
  for (const s of sheets || []) {
    for (const src of s?.sources || []) if (typeof src === "string" && src.trim()) seen.add(src.trim());
    for (const src of s?.geography?.sources || []) if (typeof src === "string" && src.trim()) seen.add(src.trim());
  }
  let primary = 0;
  let printed = 0;
  let weak = 0;
  let wiki = 0;
  let other = 0;
  for (const src of seen) {
    let url = null;
    try {
      const parsed = new URL(src);
      if (parsed.protocol === "http:" || parsed.protocol === "https:") url = parsed;
    } catch {}
    if (!url) {
      if (/\bunofficial\b.*\btranscrip/i.test(src)) weak++;
      else printed++;
      continue;
    }
    const host = url.hostname.replace(/^www\./, "").toLowerCase();
    if (hostMatches(host, certification.geoDomains)) continue;
    if (host === "wikipedia.org" || host.endsWith(".wikipedia.org")) {
      if (!/\/w\/api\.php/.test(url.pathname)) wiki++;
      continue;
    }
    if (hostMatches(host, certification.primaryDomains)) primary++;
    else if (hostMatches(host, certification.weakDomains)) weak++;
    else other++;
  }
  const isPrimary =
    (primary > 0 && (weak === 0 || primary >= weak * 4)) ||
    (printed > 0 && weak === 0 && wiki === 0 && printed >= other);
  const id = isPrimary ? "primary" : "secondary";
  return { cert: id, certRank: CERT_BY_ID[id].rank };
}

function certificationForWork(work, collectionCert = null) {
  if (work.basis === "notice" || work.basis === "register") {
    return { cert: "notice", certRank: CERT_BY_ID.notice.rank };
  }
  if (work.bible) {
    return { cert: "full-text", certRank: CERT_BY_ID["full-text"].rank };
  }
  if ((work.atlas || work.sheet) && collectionCert?.cert && Object.hasOwn(CERT_BY_ID, collectionCert.cert)) {
    const tier = CERT_BY_ID[collectionCert.cert];
    return { cert: tier.id, certRank: tier.rank };
  }
  return { cert: "notice", certRank: CERT_BY_ID.notice.rank };
}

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

function metaForCollection(title, fallback = {}, sheets = null) {
  const certMeta =
    sheets !== null || FULL_TEXT_SET.has(title)
      ? deriveCollectionCertification(title, sheets || [])
      : fallback.cert && Object.hasOwn(CERT_BY_ID, fallback.cert)
        ? { cert: fallback.cert, certRank: CERT_BY_ID[fallback.cert].rank }
        : deriveCollectionCertification(title, []);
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
      ...certMeta,
    };
  }
  // Custom/example collections not in the main Mythograph corpus fall back cleanly.
  const author = String(fallback.author || "").split(" · ")[0].trim() || "Traditional & Anonymous";
  return {
    ...(Number.isInteger(fallback.year) ? { year: fallback.year } : {}),
    genre: fallback.category || "Fantasy",
    authorGroup: author,
    authorSort: fallbackAuthorSort(author),
    ...certMeta,
  };
}

function editionYear(edition) {
  const m = /\b(1[5-9]\d{2}|20[0-2]\d)\b/.exec(String(edition || ""));
  return m ? Number(m[1]) : null;
}

function metaForWork(work, collectionTitle, collectionCert = null) {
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
  const certMeta = certificationForWork(work, collectionCert || base);
  return {
    year,
    ...(circa ? { circa: true } : {}),
    ...(yearLabel ? { yearLabel } : {}),
    genre,
    authorGroup,
    authorSort,
    ...certMeta,
  };
}

function validateCorpusMetadata(worlds, works = []) {
  validateCertification(worlds);
  const byTitle = new Map();
  for (const w of worlds) {
    if (!byTitle.has(w.title)) byTitle.set(w.title, []);
    byTitle.get(w.title).push(w);
  }
  const authors = new Set();
  const colMeta = new Map();
  for (const [title, group] of byTitle) {
    expect(Object.hasOwn(table.collections, title), "publication-dates", `missing collection metadata for ${title}`);
    const m = metaForCollection(title, group[0], group);
    colMeta.set(title, m);
    authors.add(m.authorGroup);
  }
  const bible = metaForCollection("Douay-Rheims Bible", {}, []);
  colMeta.set("Douay-Rheims Bible", bible);
  authors.add(bible.authorGroup);
  const sheets = new Map(worlds.map((w) => [w.id, w]));
  for (const work of works) {
    const sheet = sheets.get(work.atlas || work.sheet);
    const parentCert = sheet ? colMeta.get(sheet.title) : work.bible ? bible : null;
    authors.add(metaForWork(work, sheet?.title, parentCert).authorGroup);
  }
  return {
    collections: byTitle.size + 1,
    works: works.length,
    genres: GENRES,
    certifications: CERTIFICATIONS,
    authorGroups: authors.size,
  };
}

module.exports = {
  GENRES,
  ERAS,
  CERTIFICATIONS,
  CERT_BY_ID,
  formatYear,
  eraOf,
  genreSlug,
  deriveCollectionCertification,
  certificationForWork,
  validateCertification,
  metaForCollection,
  metaForWork,
  validateCorpusMetadata,
  table,
  certification,
};
