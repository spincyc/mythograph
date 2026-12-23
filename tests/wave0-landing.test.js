const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const vm = require("node:vm");

const { compile, library } = require("../tools/data");
const { writeIndexes } = require("../tools/build");
const {
  CERTIFICATIONS,
  CERT_BY_ID,
  certification,
  deriveCollectionCertification,
  certificationForWork,
  validateCertification,
  validateCorpusMetadata,
} = require("../tools/catalog-meta");

const corpus = compile();
const { worlds, works } = corpus;
const site = library({ vectorOnly: true }, corpus);
const { offered } = site;

test("data/certification.json defines the 4-tier schema and validates against the live corpus", () => {
  assert.equal(certification.version, 1);
  assert.deepEqual(
    CERTIFICATIONS.map((t) => [t.id, t.rank, t.label, t.short]),
    [
      ["full-text", 3, "Full-text certified", "Full-text"],
      ["primary", 2, "Primary text", "Primary"],
      ["secondary", 1, "Reference & guides", "Reference"],
      ["notice", 0, "Research note", "Note"],
    ],
  );
  for (const tier of CERTIFICATIONS) {
    assert.ok(tier.description.length > 20, tier.id);
    assert.deepEqual(CERT_BY_ID[tier.id], tier);
  }
  assert.doesNotThrow(() => validateCertification(worlds));
  assert.doesNotThrow(() => validateCorpusMetadata(worlds, works.entries));

  // Validation rejects stale/unknown full-text titles, wrong rank ordering, and domain overlap.
  assert.throws(
    () => validateCertification(worlds, { ...certification, fullText: [...certification.fullText, "Nonexistent Atlas"] }),
    /publication-dates\.json|not found/,
  );
  assert.throws(
    () => validateCertification(null, { ...certification, tiers: [...certification.tiers].reverse() }),
    /expected tier full-text/,
  );
  assert.throws(
    () => validateCertification(null, { ...certification, weakDomains: [...certification.weakDomains, "gutenberg.org"] }),
    /primaryDomains and weakDomains/,
  );
});

test("tier derivation accurately classifies full-text, primary-text, secondary, and notice entries", () => {
  for (const title of certification.fullText) {
    assert.deepEqual(deriveCollectionCertification(title, []), { cert: "full-text", certRank: 3 }, title);
  }

  // Public-domain primary text with neutral geographic/coordinate sources -> Tier 2 primary
  assert.deepEqual(
    deriveCollectionCertification("Example Classic", [
      {
        geography: {
          sources: [
            "https://www.gutenberg.org/cache/epub/1342/pg1342.txt",
            "https://www.naturalearthdata.com/",
            "https://en.wikipedia.org/wiki/Brighton",
          ],
        },
      },
    ]),
    { cert: "primary", certRank: 2 },
  );

  // Clean printed edition citations with zero weak domains -> Tier 2 primary
  assert.deepEqual(
    deriveCollectionCertification("Example Print Novel", [
      {
        geography: {
          sources: [
            "Author, Title (Publisher, 2012), Chapter 1 ¶¶1–20",
            "Author, Title (Publisher, 2012), Chapter 2 ¶¶1–15",
          ],
        },
      },
    ]),
    { cert: "primary", certRank: 2 },
  );

  // Unofficial transcription note or wiki/reread synthesis -> Tier 1 secondary
  assert.deepEqual(
    deriveCollectionCertification("Example Unofficial Transcript", [
      {
        geography: {
          sources: ["Author, Novella (1989), §1; checked against an unofficial English transcription"],
        },
      },
    ]),
    { cert: "secondary", certRank: 1 },
  );
  assert.deepEqual(
    deriveCollectionCertification("Example Wiki Atlas", [
      {
        geography: {
          sources: [
            "https://tolkiengateway.net/wiki/Beleriand",
            "https://reactormag.com/reread/",
            "https://litcharts.com/lit/example",
          ],
        },
      },
    ]),
    { cert: "secondary", certRank: 1 },
  );

  // Work certification inheritance & notice handling
  assert.deepEqual(certificationForWork({ id: "x", basis: "notice" }, { cert: "full-text", certRank: 3 }), {
    cert: "notice",
    certRank: 0,
  });
  assert.deepEqual(certificationForWork({ id: "x", basis: "register" }, { cert: "primary", certRank: 2 }), {
    cert: "notice",
    certRank: 0,
  });
  assert.deepEqual(certificationForWork({ id: "x", bible: "GEN" }, null), { cert: "full-text", certRank: 3 });
  assert.deepEqual(certificationForWork({ id: "x", atlas: "urth" }, { cert: "full-text", certRank: 3 }), {
    cert: "full-text",
    certRank: 3,
  });
  assert.deepEqual(certificationForWork({ id: "x", sheet: "elsinore" }, { cert: "primary", certRank: 2 }), {
    cert: "primary",
    certRank: 2,
  });
  assert.deepEqual(certificationForWork({ id: "x" }, null), { cert: "notice", certRank: 0 });
});

test("full corpus collections and 694 works receive deterministic certification metadata and monotonic rank ordering", () => {
  const { catalogue, links } = offered;
  const colMetaEntries = Object.entries(catalogue.meta);
  assert.equal(colMetaEntries.length, new Set(worlds.map((w) => w.title)).size + 1);
  assert.equal(catalogue.fullTextCount, certification.fullText.length);
  assert.equal(catalogue.fullTextCount, 10);

  for (const title of certification.fullText) {
    assert.equal(catalogue.meta[title]?.cert, "full-text", title);
    assert.equal(catalogue.meta[title]?.certRank, 3, title);
  }

  // Known primary-text classics vs secondary guide-synthesized collections
  for (const title of ["Hamlet", "Pride and Prejudice", "The Odyssey", "Ulysses"]) {
    assert.equal(catalogue.meta[title]?.cert, "primary", title);
    assert.equal(catalogue.meta[title]?.certRank, 2, title);
  }
  for (const title of ["The Lord of the Rings", "Dune", "A Song of Ice and Fire"]) {
    assert.equal(catalogue.meta[title]?.cert, "secondary", title);
    assert.equal(catalogue.meta[title]?.certRank, 1, title);
  }

  // Sorting collections by certification highest-first places all 10 full-text collections first, then primary, then secondary
  const collator = new Intl.Collator("en", { numeric: true, sensitivity: "base" });
  const sortedCols = colMetaEntries
    .map(([title, m]) => ({ title, sortTitle: title.replace(/^(?:An?|The) /i, ""), ...m }))
    .sort((a, b) => b.certRank - a.certRank || collator.compare(a.sortTitle, b.sortTitle));
  assert.deepEqual(
    sortedCols.slice(0, 10).map((c) => c.title),
    [
      "The Coldfire Trilogy",
      "Douay-Rheims Bible",
      "Dracula",
      "Malazan",
      "Pirate Freedom",
      "The Solar Cycle",
      "The Sorcerer’s House",
      "The War of the Worlds",
      "The Wizard Knight",
      "Wuthering Heights",
    ],
  );
  for (let i = 1; i < sortedCols.length; i++) {
    assert.ok(sortedCols[i - 1].certRank >= sortedCols[i].certRank, `non-monotonic rank at ${i}`);
  }

  // Register of 694 works: Bible books inherit full-text, basis/unmapped works are notice, sheet-backed works inherit collection cert
  assert.equal(links.register.length, 694);
  const byId = new Map(links.register.map((w) => [w.id, w]));
  const sheets = new Map(worlds.map((w) => [w.id, w]));
  for (const raw of works.entries) {
    const rec = byId.get(raw.id);
    assert.ok(rec, raw.id);
    if (raw.basis || (!raw.atlas && !raw.sheet && !raw.bible)) {
      assert.equal(rec.cert, "notice", raw.id);
      assert.equal(rec.certRank, 0, raw.id);
    } else if (raw.bible) {
      assert.equal(rec.cert, "full-text", raw.id);
      assert.equal(rec.certRank, 3, raw.id);
    } else {
      const parentTitle = sheets.get(raw.atlas || raw.sheet).title;
      assert.equal(rec.cert, catalogue.meta[parentTitle].cert, raw.id);
      assert.equal(rec.certRank, catalogue.meta[parentTitle].certRank, raw.id);
    }
  }
  assert.equal(links.register.filter((w) => w.cert === "notice").length, 16);
  assert.equal(links.register.filter((w) => w.cert === "full-text").length, catalogue.fullTextWorkCount);
  assert.ok(catalogue.fullTextWorkCount >= 120);
});

test("reader state routes make sort=certification the clean default and preserve legacy & new certification hashes", () => {
  const ctx = vm.createContext({
    Cartography: require("../atlas/render/base"),
    AtlasLabels: {},
    Journeys: {},
    AtlasCanvas: {},
    document: { getElementById: () => null },
  });
  const statePath = require.resolve("../atlas/reader/state.js");
  vm.runInContext(fs.readFileSync(statePath, "utf8"), ctx, { filename: statePath });
  const MR = ctx._MR;

  assert.equal(MR.formatLibraryHash({ sort: "certification", group: "none", view: "grid" }), "");
  assert.equal(MR.formatLibraryHash({ sort: "title" }), "#/sort/title");
  assert.equal(MR.formatLibraryHash({ group: "certification" }), "#/by/certification");
  assert.equal(MR.formatLibraryHash({ cert: "full-text" }), "#/cert/full-text");
  assert.equal(
    MR.formatLibraryHash({ group: "certification", cert: "full-text", sort: "title", view: "list" }),
    "#/by/certification/sort/title/cert/full-text/view/list",
  );

  const paramsOf = (h) => ({ ...MR.parseHashRoute(h).params });
  assert.deepEqual(paramsOf("#/by/certification"), { group: "certification" });
  assert.deepEqual(paramsOf("#/cert/full-text"), { cert: "full-text" });
  assert.deepEqual(paramsOf("#/sort/title/view/list"), { sort: "title", view: "list" });
  assert.deepEqual(paramsOf("#/all"), { scope: "all" });
  assert.deepEqual(paramsOf("#/by/date/sort/date-asc"), { group: "date", sort: "date-asc" });
});

test("manifest.json stays well below the 350 KiB payload budget with certification metadata included", (t) => {
  const { gunzipSync } = require("node:zlib");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "mythograph-w0d-budget-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  writeIndexes(site, dir, { vectorOnly: true, skipThumb: true, pack: true });
  const manifestPath = path.join(dir, "data", "manifest.json");
  const sizeBytes = fs.statSync(manifestPath).size;
  t.diagnostic(`packed data/manifest.json size: ${(sizeBytes / 1024).toFixed(1)} KiB / 350 KiB`);
  assert.ok(sizeBytes <= 350 * 1024, `manifest.json exceeded 350 KiB (${(sizeBytes / 1024).toFixed(1)} KiB)`);

  const raw = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  const unpacked = raw._gzip
    ? Object.assign({}, raw, JSON.parse(gunzipSync(Buffer.from(raw._gzip, "base64")).toString("utf8")))
    : raw;
  assert.equal(unpacked.catalogue.certifications.length, 4);
  assert.equal(unpacked.catalogue.fullTextCount, 10);
  assert.equal(unpacked.catalogue.meta["The Sorcerer’s House"].cert, "full-text");
  assert.equal(unpacked.catalogue.meta["The Sorcerer’s House"].certRank, 3);
});
