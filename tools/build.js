// Generate either a standalone offline reader (--out FILE) or a lazy-loaded
// multi-asset static site (--site DIR) for fast web deployment (e.g. GitHub Pages).
// No current time, absolute paths, or filesystem discovery enters generated outputs.
const fs = require("node:fs");
const path = require("node:path");
const { library } = require("./data");
const { cli } = require("./cli");
const { esc } = require("../atlas/render/base");
const root = path.join(__dirname, "../atlas");
const assetsDir = path.join(__dirname, "../assets");
const read = (name) => fs.readFileSync(path.join(root, name), "utf8").replaceAll("\r\n", "\n");

function loadScripts() {
  const layers = fs
    .readdirSync(path.join(root, "render"))
    .filter((f) => f.endsWith(".js"))
    .sort()
    .map((f) => "render/" + f);
  return [...layers, "cartography.js", "journeys.js", "canvas.js", "reader.js"].map(read).join("\n");
}

function compactWebRelief(world) {
  // If a matching compact WebP web-relief exists alongside the stock JPEG in assets/,
  // use it for web/offline viewer payloads while keeping full-res JPEG for print exports.
  const webp = path.join(assetsDir, world.id + ".webp");
  if (world.relief && fs.existsSync(webp)) {
    const manifestPath = path.join(assetsDir, "relief-cache.json");
    try {
      const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
      const stockEntry = Object.values(manifest).find((e) => e.file === world.id + ".jpg");
      if (stockEntry && stockEntry.webp) {
        const bytes = fs.readFileSync(webp);
        const sha = require("node:crypto").createHash("sha256").update(bytes).digest("hex");
        if (sha === stockEntry.webp) {
          return { mime: "image/webp", ext: "webp", bytes, uri: "data:image/webp;base64," + bytes.toString("base64") };
        }
      }
    } catch {}
  }
  if (!world.relief) return null;
  const idx = world.relief.indexOf(";base64,");
  if (idx < 0) return null;
  const mime = world.relief.slice(5, idx);
  const ext = mime === "image/webp" ? "webp" : "jpg";
  const bytes = Buffer.from(world.relief.slice(idx + 8), "base64");
  return { mime, ext, bytes, uri: world.relief };
}

function deduplicateModel(data, { useCompactRelief = true } = {}) {
  const styles = {};
  const worlds = data.worlds.map((w) => {
    const chart = w.geography?.chart || "land";
    if (!styles[chart]) styles[chart] = w.styles;
    const { styles: _drop, ...rest } = w;
    if (useCompactRelief && rest.relief) {
      const compact = compactWebRelief(rest);
      if (compact) rest.relief = compact.uri;
    }
    return rest;
  });
  return {
    title: data.title,
    subtitle: data.subtitle,
    sizes: data.sizes,
    styles,
    shared: { grain: data.shared.grain },
    worlds,
  };
}

function renderHTML(data) {
  const scripts = loadScripts();
  const compact = deduplicateModel(data, { useCompactRelief: true });
  const json = JSON.stringify(compact).replaceAll("<", "\\u003c");
  const parts = {
    TITLE: esc(data.title),
    SUBTITLE: esc(data.subtitle),
    ICON: encodeURIComponent(read("icon.svg").trim()),
    FONTS: data.shared.font,
    STYLES: read("reader.css"),
    DATA_TAG: `<script type="application/json" id="atlas-data">${json}</script>`,
    LOGIC: scripts,
  };
  // One pass prevents template-like text inside a map from being interpreted.
  return read("index.html").replace(
    /\/\* (TITLE|SUBTITLE|ICON|FONTS|STYLES|DATA_TAG|LOGIC) \*\//g,
    (_, k) => parts[k],
  );
}

function buildSearchRows(worlds) {
  const rows = [];
  for (const item of worlds) {
    rows.push([item.id, item.name, "Map"]);
    if (item.title !== item.name) rows.push([item.id, item.title, "Collection"]);
    for (const area of Object.keys(item.places.regions)) rows.push([item.id, area, "Region"]);
    const visited = new Set();
    for (const b of item.books) {
      rows.push([item.id, b.title, "Book", b.title]);
      for (const r of b.routes) {
        rows.push([item.id, r.name, r.members ? "Group" : "Traveler", b.title, r.name]);
        for (const stop of new Set(r.stops)) {
          rows.push([item.id, stop, "Visit", b.title, r.name, stop]);
          visited.add(stop);
        }
      }
    }
    for (const name of Object.keys(item.places.settlements)) {
      if (!visited.has(name)) rows.push([item.id, name, "Landmark"]);
    }
    for (const name of Object.keys(item.places.details || {})) {
      if (!visited.has(name) && !Object.hasOwn(item.places.settlements, name)) rows.push([item.id, name, "Detail"]);
    }
  }
  return rows;
}

function buildSite(data, dir) {
  fs.mkdirSync(path.join(dir, "data"), { recursive: true });
  fs.mkdirSync(path.join(dir, "relief"), { recursive: true });

  const styles = {};
  const manifestWorlds = [];
  let totalBooks = 0,
    totalEntries = 0;

  for (const w of data.worlds) {
    const chart = w.geography?.chart || "land";
    if (!styles[chart]) styles[chart] = w.styles;
    const bookCount = w.books.length;
    const entryCount = w.books.reduce((n, b) => n + b.routes.length, 0);
    totalBooks += bookCount;
    totalEntries += entryCount;

    let reliefUrl = null;
    if (w.relief) {
      const compact = compactWebRelief(w);
      if (compact) {
        const relFile = `relief/${w.id}.${compact.ext}`;
        fs.writeFileSync(path.join(dir, relFile), compact.bytes);
        reliefUrl = relFile;
      }
    }

    // Per-world lazy payload (books + passages + full metadata; geometry already in manifest for instant canvas covers!)
    const worldPayload = {
      id: w.id,
      passages: w.passages,
      books: w.books,
      ...(reliefUrl ? { _reliefUrl: reliefUrl } : {}),
    };
    fs.writeFileSync(path.join(dir, "data", w.id + ".json"), JSON.stringify(worldPayload));

    manifestWorlds.push({
      id: w.id,
      name: w.name,
      title: w.title,
      author: w.author,
      category: w.category,
      preview: w.preview,
      geography: w.geography,
      land: w.land,
      places: w.places,
      layout: w.layout,
      journeys: w.journeys,
      _bookCount: bookCount,
      _entryCount: entryCount,
      _regionCount: Object.keys(w.places.regions).length,
      _series: [...new Set(w.books.map((b) => b.series))],
      _url: `data/${w.id}.json`,
      ...(reliefUrl ? { _reliefUrl: reliefUrl } : {}),
    });
  }

  fs.writeFileSync(path.join(dir, "data", "search.json"), JSON.stringify(buildSearchRows(data.worlds)));
  fs.writeFileSync(
    path.join(dir, "data", "manifest.json"),
    JSON.stringify({
      title: data.title,
      subtitle: data.subtitle,
      sizes: data.sizes,
      styles,
      shared: { grain: data.shared.grain },
      stats: { books: totalBooks, entries: totalEntries },
      _searchUrl: "data/search.json",
      worlds: manifestWorlds,
    }),
  );

  fs.writeFileSync(path.join(dir, "app.css"), read("reader.css"));
  fs.writeFileSync(path.join(dir, "app.js"), loadScripts());

  const parts = {
    TITLE: esc(data.title),
    SUBTITLE: esc(data.subtitle),
    ICON: encodeURIComponent(read("icon.svg").trim()),
    FONTS: data.shared.font,
    STYLES: "",
    DATA_TAG: "",
    LOGIC: "",
  };
  let html = read("index.html").replace(
    /\/\* (TITLE|SUBTITLE|ICON|FONTS|STYLES|DATA_TAG|LOGIC) \*\//g,
    (_, k) => parts[k],
  );
  html = html
    .replace("<style></style>", '<link rel="stylesheet" href="app.css">')
    .replace("<script></script>", '<script defer src="app.js"></script>');
  fs.writeFileSync(path.join(dir, "index.html"), html);
}

function build(options = {}) {
  const model = library(options);
  if (options.site) {
    buildSite(model, options.site);
    return;
  }
  const html = renderHTML(model);
  const out = options.out ?? "mythograph.html";
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
}
if (require.main === module) cli("build", build);
module.exports = { renderHTML, buildSite, build };
