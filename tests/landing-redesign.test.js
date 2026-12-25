const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const vm = require("node:vm");
const { compile, library } = require("../tools/data");
const { buildSite, renderHTML } = require("../tools/build");
const {
  GENRES,
  ERAS,
  formatYear,
  eraOf,
  genreSlug,
  validateCorpusMetadata,
} = require("../tools/catalog-meta");

const root = path.join(__dirname, "..");

function pngSize(filePath) {
  const buf = fs.readFileSync(filePath);
  assert.equal(buf.toString("ascii", 1, 4), "PNG", filePath);
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

function loadStateModule() {
  const context = vm.createContext({
    Cartography: { esc: require("../atlas/render/base").esc },
    AtlasLabels: {},
    AtlasCanvas: {},
    Journeys: {},
    URL,
    URLSearchParams,
    document: { getElementById: () => null },
  });
  vm.runInContext(fs.readFileSync(path.join(root, "atlas/reader/state.js"), "utf8"), context);
  return context._MR;
}

test("banner subtitle uses exact copy 'An atlas of imaged worlds' across config and HTML", () => {
  const atlasJson = require("../engine/atlas.json");
  assert.equal(atlasJson.subtitle, "An atlas of imaged worlds");
  assert.ok(!/imagined/i.test(atlasJson.subtitle));
  const shellHtml = fs.readFileSync(path.join(root, "atlas/index.html"), "utf8");
  assert.ok(shellHtml.includes("/* SUBTITLE */"));
  assert.ok(!shellHtml.includes('id="featured"'));
  assert.ok(!shellHtml.includes('id="featureChoice"'));
  assert.ok(!shellHtml.includes('id="openCompare"'));
  assert.ok(!shellHtml.includes('id="compareDialog"'));
  assert.ok(!shellHtml.includes('id="openVisualStudies"'));
  assert.ok(shellHtml.includes('id="groupBy"'));
  assert.ok(shellHtml.includes('id="sortBy"'));
  assert.ok(shellHtml.includes('id="jumpBar"'));
  assert.ok(shellHtml.includes('id="copyCatalogLink"'));
  assert.ok(shellHtml.includes('id="shareLink"'));
});

test("corpus metadata covers 100% of collections and works with zero unknowns and accurate BCE formatting", () => {
  const { worlds, works } = compile();
  const report = validateCorpusMetadata(worlds, works.entries, works.subjects);
  assert.equal(report.collections, 308);
  assert.equal(report.works, works.entries.length);
  assert.equal(report.genres.length, GENRES.length);
  assert.ok(report.authorGroups >= 150);

  // Verify chronological formatting including negative BCE dates
  assert.equal(formatYear(-2100, { circa: true }), "c. 2100 BCE");
  assert.equal(formatYear(-458), "458 BCE");
  assert.equal(formatYear(8, { circa: true }), "c. 8 CE");
  assert.equal(formatYear(1605), "1605");
  assert.equal(formatYear(1980), "1980");
  assert.equal(eraOf(-2100).id, "antiquity");
  assert.equal(eraOf(1320).id, "medieval");
  assert.equal(eraOf(1605).id, "early-modern");
  assert.equal(eraOf(1851).id, "19th-century");
  assert.equal(eraOf(1980).id, "1980-1999");
  assert.equal(eraOf(2024).id, "2020s");
  assert.equal(ERAS.length, 10);
  assert.equal(genreSlug("Science fiction"), "science-fiction");
  assert.equal(genreSlug("History & adventure"), "history-adventure");
});

test("short shareable deep links round-trip landing states, sheet states, camera coordinates, and legacy query params", () => {
  const MR = loadStateModule();

  // The plain library produces an empty hash. Addresses of the former certification tiers read as the plain library.
  assert.equal(MR.formatLibraryHash({ scope: "library", group: "none", sort: "title", genre: "", kind: "", view: "grid", q: "" }), "");
  assert.equal(MR.formatLibraryHash({ scope: "library", group: "none", sort: "author", genre: "", kind: "", view: "grid", q: "" }), "#/sort/author");
  assert.equal(MR.parseHashRoute("#/cert/full-text").worldId, "library");

  // Landing page short path encoding & decoding
  const libHash = MR.formatLibraryHash({
    scope: "all",
    group: "author",
    sort: "date-asc",
    genre: "Science fantasy",
    kind: "map",
    view: "list",
    q: "wolfe",
  });
  assert.equal(libHash, "#/all/by/author/sort/date-asc/genre/science-fantasy/kind/map/view/list/q/wolfe");
  const plain = (v) => JSON.parse(JSON.stringify(v));
  const parsedLib = MR.parseHashRoute(libHash);
  assert.equal(parsedLib.worldId, "library");
  assert.deepEqual(plain(parsedLib.params), {
    scope: "all",
    group: "author",
    sort: "date-asc",
    genre: "science-fantasy",
    kind: "map",
    view: "list",
    q: "wolfe",
  });

  // Compact sheet links with book index, style, region, and @x,y,z camera framing
  const parsedSheet = MR.parseHashRoute("#urth/b0,1/s:relief/r:Commonwealth@680,410,2.4");
  assert.equal(parsedSheet.worldId, "urth");
  assert.deepEqual(plain(parsedSheet.params), { booksIdx: "0,1", style: "relief", region: "Commonwealth" });
  assert.deepEqual(plain(parsedSheet.cam), { x: 680, y: 410, z: 2.4 });
  assert.equal(parsedSheet.hasParams, true);

  // Bare sheet with camera only
  const parsedCamOnly = MR.parseHashRoute("#urth@680,410,2.4");
  assert.equal(parsedCamOnly.worldId, "urth");
  assert.deepEqual(plain(parsedCamOnly.cam), { x: 680, y: 410, z: 2.4 });

  // Backward compatibility with legacy ?visit= / ?item= / ?event= / ?node= routes
  const legacy = MR.formatHashRoute("middle-earth", { visit: "fellowship/rivendell", mode: "cone" });
  assert.equal(legacy, "#middle-earth?visit=fellowship%2Frivendell&mode=cone");
  const parsedLegacy = MR.parseHashRoute(legacy);
  assert.equal(parsedLegacy.worldId, "middle-earth");
  assert.deepEqual(plain(parsedLegacy.params), { visit: "fellowship/rivendell", mode: "cone" });
});

test("site build emits web icons, manifests, OG preview card, and full social head tags while standalone stays offline", { timeout: 60000 }, (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "mythograph-web-artifacts-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));

  const sample = library({ ids: ["urth"], vectorOnly: true });
  buildSite(sample, dir, { vectorOnly: true });

  for (const name of [
    "favicon.svg",
    "favicon.ico",
    "apple-touch-icon.png",
    "icon-192.png",
    "icon-512.png",
    "og-image.png",
    "site.webmanifest",
    "manifest.webmanifest",
  ]) {
    const fp = path.join(dir, name);
    assert.ok(fs.existsSync(fp), "missing " + name);
    assert.ok(fs.statSync(fp).size > 200, "empty " + name);
  }

  assert.deepEqual(pngSize(path.join(dir, "apple-touch-icon.png")), { width: 180, height: 180 });
  assert.deepEqual(pngSize(path.join(dir, "icon-192.png")), { width: 192, height: 192 });
  assert.deepEqual(pngSize(path.join(dir, "icon-512.png")), { width: 512, height: 512 });
  assert.deepEqual(pngSize(path.join(dir, "og-image.png")), { width: 1200, height: 630 });

  const manifest = JSON.parse(fs.readFileSync(path.join(dir, "site.webmanifest"), "utf8"));
  assert.equal(manifest.name, "Mythograph");
  assert.equal(manifest.description, "An atlas of imaged worlds");
  assert.ok(manifest.icons.some((i) => i.src === "icon-192.png" && i.sizes === "192x192"));
  assert.ok(manifest.icons.some((i) => i.src === "icon-512.png" && i.sizes === "512x512"));

  const indexHtml = fs.readFileSync(path.join(dir, "index.html"), "utf8");
  assert.ok(indexHtml.includes("<title>Mythograph — An atlas of imaged worlds</title>"));
  assert.ok(indexHtml.includes('<link rel="canonical" href="https://spincyc.github.io/mythograph/">'));
  assert.ok(indexHtml.includes('<link rel="icon" href="favicon.ico" sizes="32x32">'));
  assert.ok(indexHtml.includes('<link rel="icon" href="favicon.svg" type="image/svg+xml">'));
  assert.ok(indexHtml.includes('<link rel="apple-touch-icon" href="apple-touch-icon.png">'));
  assert.ok(indexHtml.includes('<link rel="manifest" href="site.webmanifest">'));
  assert.ok(indexHtml.includes('<meta property="og:image" content="https://spincyc.github.io/mythograph/og-image.png">'));
  assert.ok(indexHtml.includes('<meta name="twitter:card" content="summary_large_image">'));
  assert.ok(indexHtml.includes("An atlas of imaged worlds"));

  // Standalone single-file HTML remains cleanly self-contained with inline data-URI favicon
  const standalone = renderHTML(sample);
  assert.ok(standalone.includes('href="data:image/svg+xml,%3Csvg'));
  assert.ok(!standalone.includes('href="site.webmanifest"'));
  assert.ok(standalone.includes("An atlas of imaged worlds"));
});
