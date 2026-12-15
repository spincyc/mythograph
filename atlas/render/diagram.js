// Mythograph v3 Diagram Dispatcher: delegates to registered archetype builders (diagram-01..08)
// via the shared AtlasScene declarative vector stream.
const AtlasDiagram = ((sceneMod, registry) => {
  const { create, drawPlateChrome, toSVG, theme } = sceneMod;

  // In Node, auto-load all installed archetype modules (diagram-01-*.js .. diagram-08-*.js).
  if (typeof module !== "undefined" && typeof require === "function") {
    const fs = require("node:fs");
    const path = require("node:path");
    const dir = __dirname;
    for (const file of fs.readdirSync(dir).sort()) {
      if (/^diagram-0[1-9].*\.js$/.test(file)) {
        require(path.join(dir, file));
      }
    }
  }

  function prepare(geo) {
    const diagramStops = new Set();
    if (Array.isArray(geo?.stops)) {
      for (const s of geo.stops) {
        if (s?.name) diagramStops.add(s.name);
      }
    }
    return {
      _chart: "diagram",
      archetype: geo?.archetype || "matrix",
      diagramStops,
      _sceneCache: new Map(),
      hits: [],
      hitById: new Map(),
    };
  }

  function styleCacheKey(c) {
    return [c?.label || "", c?.dark ? 1 : 0, c?.ink ? 1 : 0, c?.paper || "", c?.pen || ""].join("|");
  }

  function buildScene(c, geo, geom, data, opts = {}) {
    const g = geom || prepare(geo);
    const key = styleCacheKey(c);
    let entry = g._sceneCache?.get(key);
    if (!entry) {
      const scene = create(c, opts);
      const arch = geo?.archetype || "matrix";
      const builder = registry.get(arch);
      if (builder) {
        builder(scene, geo?.spec || {}, c, geo, data, opts);
      } else {
        const T = theme(c);
        drawPlateChrome(scene, c, {
          title: data?.name || "Diagram Plate",
          subtitle: geo?.subtitle || `Archetype "${arch}"`,
          kicker: geo?.kicker || "MYTHOGRAPH DIAGRAM",
        });
        scene.text(`Diagram archetype "${arch}" is not registered.`, 700, 480, {
          size: 16,
          italic: true,
          fill: T.muted,
          anchor: "middle",
        });
      }
      const hitById = new Map();
      for (const h of scene.hits) hitById.set(h.id, h);
      entry = { scene, hits: scene.hits, hitById };
      if (g._sceneCache) {
        if (g._sceneCache.size >= 4) g._sceneCache.clear();
        g._sceneCache.set(key, entry);
      }
    }
    g.hits = entry.hits;
    g.hitById = entry.hitById;
    return entry.scene;
  }

  function render(c, geo, geom, data, opts = {}) {
    const scene = buildScene(c, geo, geom, data, opts);
    return toSVG(scene, c, data, opts);
  }

  render.prepare = prepare;
  render.buildScene = buildScene;
  render.ornament = () => "";
  render.registry = registry;
  return render;
})(
  typeof module !== "undefined" ? require("./diagram-00-scene").AtlasScene : AtlasScene,
  typeof module !== "undefined" ? require("./diagram-00-scene").AtlasDiagramRegistry : AtlasDiagramRegistry,
);
if (typeof module !== "undefined") module.exports = AtlasDiagram;
