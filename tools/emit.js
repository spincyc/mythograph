// Thin Make entry points. All output formats belong to the ordinary CLI.
const fs = require("node:fs");
const path = require("node:path");
const { createHash } = require("node:crypto");
const { compile, library } = require("./data");
const { loadEngine } = require("../engine/config");
const { sharedAssets } = require("../engine/assets");
const { assignment } = require("./inventory");
const { check, checkSheets } = require("./check");
const { review } = require("./review");
const { blocking } = require("./tasks");
const build = require("./build");

const [op, out, id, ...args] = process.argv.slice(2);
const cache = ".build";
const read = f => fs.readFileSync(f, "utf8");
const readWorld = key => JSON.parse(read(path.join(cache, "worlds", key + ".json")));
const { selection } = require("./site-books");
const pinned = new Set(Object.values(selection()?.editions || {}).flatMap(e => e.sheets));
const readSiteWorld = key => pinned.has(key) ? JSON.parse(read(path.join(cache, "editions", key + ".json"))) : readWorld(key);
const assets = () => ({ css: read(cache + "/assets/app.min.css"), js: read(cache + "/assets/app.min.js") });
function save(value, file = out) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, typeof value === "string" ? value : JSON.stringify(value));
}
function prepare(id, spec) {
  const [w] = compile({ spec }).worlds;
  if (w.id !== id) throw Error("Wrong map " + id);
  w.books.forEach((book, i) => {
    const selection = assignment(w, i);
    if (selection) book._selectionId = selection.id;
  });
  return w;
}
switch (op) {
  case "js": save(build.minifyJS(build.loadScripts())); break;
  case "css": save(build.minifyCSS(build.readerCSS())); break;
  case "fonts": build.writeFonts(out); break;
  case "editions": {
    // This process builds only the historical sheets. Compare each with
    // the sources it was drawn from, using the current checks.
    require("./editions").editions(selection(), (key, spec, _, sources) => {
      process.env.MYTHOGRAPH_SOURCES = sources;
      const w = prepare(key, spec);
      checkSheets({ worlds: [w], shared: sharedAssets(), sizes: loadEngine().sizes });
      const problems = review(w).filter(blocking);
      if (problems.length) throw Error(JSON.stringify(problems));
      save(w, path.join(cache, "editions", key + ".json"));
    }, { sources: true });
    break;
  }
  case "world": save(prepare(id, "data/" + id + "/map.json")); break;
  case "sheet": {
    const engine = loadEngine();
    fs.mkdirSync(path.join(out, "data"), { recursive: true });
    const defaults = { layout: JSON.stringify(engine.layouts[args[0]]), journeys: JSON.stringify(engine.journeys) };
    build.writeSheet(readSiteWorld(id), out, defaults, { skipThumb: true, requireHD: true, pack: true });
    break;
  }
  case "thumb":
    save(build.siteThumb(readSiteWorld(id), { pack: true }));
    // Retire the previous Make output on an incremental upgrade.
    fs.rmSync(path.join(path.dirname(out), id + ".svg"), { force: true });
    break;
  case "check": {
    // A fresh CI checkout has new timestamps even for unchanged inputs.
    // Cache hits require identical sheet, checker and renderer content.
    const hash = createHash("sha256").update(process.version);
    for (const file of args) hash.update(file).update("\0").update(fs.readFileSync(file)).update("\0");
    const key = hash.digest("hex") + "\n";
    if (args.length && fs.existsSync(out) && read(out) === key) {
      const now = new Date();
      fs.utimesSync(out, now, now);
      break;
    }
    const world = readWorld(id);
    checkSheets({ worlds: [world], shared: sharedAssets(), sizes: loadEngine().sizes });
    const problems = review(world).filter(blocking);
    if (problems.length) throw Error(JSON.stringify(problems));
    save(key);
    break;
  }
  case "register": check({ readWorld, registerOnly: true }); break;
  case "indexes": save(build.writeIndexes(library({ readWorld: readSiteWorld, published: true, vectorOnly: true }), id, { prepared: true, pack: true })); break;
  case "shell": build.writeShell(out, JSON.parse(read(id)), { assets: assets() }); break;
  case "examples": build.build({ site: out, spec: "examples/collection.json", engine: "examples/custom-engine", assets: assets() }); break;
  case "offline": {
    const ids = id ? [id, ...args] : [];
    const model = library({ readWorld: readSiteWorld, ids, published: true, reliefTier: ids.length ? "web" : "none" });
    save(build.renderHTML(model, { assets: assets() }));
    break;
  }
  default: throw Error("Unknown build step " + op);
}
