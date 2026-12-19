const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { compile } = require("../engine/spec");
const { buildSite, renderHTML } = require("../tools/build");
const { library } = require("../tools/data");

function withCollectionFixture(t, aliases) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "mytho-alias-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const srcDir = path.join(__dirname, "../data/treasure-island");
  fs.cpSync(srcDir, path.join(dir, "treasure-island"), { recursive: true });
  const spec = path.join(dir, "collection.json");
  fs.writeFileSync(spec, JSON.stringify({
    version: 1,
    maps: ["treasure-island/map.json"],
    ...(aliases !== undefined ? { aliases } : {}),
  }));
  return { dir, spec };
}

test("engine/spec validates aliases and forwards them into build manifest and standalone HTML", (t) => {
  const { dir, spec } = withCollectionFixture(t, {
    "retired-treasure-forks": "treasure-island",
    "retired-treasure-view": "treasure-island?style=ink",
  });
  const compiled = compile({ spec });
  assert.deepEqual(compiled.aliases, {
    "retired-treasure-forks": "treasure-island",
    "retired-treasure-view": "treasure-island?style=ink",
  });

  const data = library({ spec, vectorOnly: true });
  const siteDir = path.join(dir, "site");
  buildSite(data, siteDir, { pack: false });
  const manifest = JSON.parse(fs.readFileSync(path.join(siteDir, "data", "manifest.json"), "utf8"));
  assert.deepEqual(manifest.aliases, compiled.aliases);

  const html = renderHTML(data);
  assert.ok(html.includes('"retired-treasure-forks":"treasure-island"'));
});

test("engine/spec rejects aliases targeting unknown sheets or shadowing active sheets", (t) => {
  const badTarget = withCollectionFixture(t, { "old-sheet": "does-not-exist" });
  assert.throws(() => compile({ spec: badTarget.spec }), /unknown alias target/i);

  const shadow = withCollectionFixture(t, { "treasure-island": "treasure-island" });
  assert.throws(() => compile({ spec: shadow.spec }), /shadows active map/i);
});

test("atlas/reader/state parses ?map=<id> fallback when location.hash is empty", () => {
  const vm = require("node:vm");
  const code = fs.readFileSync(path.join(__dirname, "../atlas/reader/state.js"), "utf8");
  const ctx = {
    window: {},
    Cartography: {},
    AtlasLabels: {},
    Journeys: {},
    AtlasCanvas: {},
    location: { hash: "", search: "?map=retired-sheet&preset=alt-view" },
    URLSearchParams,
    document: {},
    console,
  };
  ctx.window.window = ctx.window;
  vm.runInNewContext(code, ctx);
  const route = ctx._MR.parseHashRoute();
  assert.equal(route.worldId, "retired-sheet");
  assert.equal(route.params.preset, "alt-view");
  assert.equal(route.fromQuery, true);
});
