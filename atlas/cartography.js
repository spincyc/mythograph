// The plate, the browser and every exported crop use the same 1400 × 960 grid.
const Cartography = ((base, elevation, labels, ornament, sky, symbols, terrain) => {
  const { world, group, path } = base;

  function stylesFor(data) {
    return Object.fromEntries(Object.entries(data.styles).map(([id, style]) => [id, style.label]));
  }

  function separators(c, panels) {
    if (!panels) return "";
    const inset = c.layers.frame ? 12 : 0;
    const x0 = inset, x1 = world[2] - inset, y0 = inset, y1 = world[3] - inset;
    const lines =
      (panels.x || []).map((x) => `M${x} ${y0}V${y1}`).join("") +
      (panels.y || []).map((y) => `M${x0} ${y}H${x1}`).join("");
    return group(
      `fill="none" stroke="${c.pen}"`,
      path(lines, `stroke="${c.paper}" stroke-width="10"`) + path(lines, 'stroke-width="1.8"'),
    );
  }

  function resolveChart(data, hint) {
    if (typeof hint === "string") return hint;
    if (hint === true) return "stars";
    if (hint === false) return data.geography?.chart === "elevation" ? "elevation" : "land";
    return data.geography?.chart || "land";
  }

  // Cache prepared geometry per world geography so shallow spreads ({ ...item, assets }) hit the cache.
  const geomCache = new WeakMap();
  function prepareWorld(data, chartHint) {
    const chart = resolveChart(data, chartHint);
    const cacheKey = data.geography || data.land || data;
    let byChart = geomCache.get(cacheKey);
    if (!byChart) {
      byChart = Object.create(null);
      geomCache.set(cacheKey, byChart);
    }
    if (!byChart[chart]) {
      byChart[chart] =
        chart === "stars"
          ? sky.prepare(data.geography)
          : chart === "elevation"
            ? elevation.prepare(data.geography)
            : terrain.prepare(data);
      byChart[chart]._chart = chart;
    }
    return byChart[chart];
  }

  function plate(data, id) {
    if (!Object.hasOwn(data.styles, id)) throw Error(`Unknown style ${id}`);
    const c = data.styles[id];
    const chart = c.elevation ? "elevation" : c.star ? "stars" : "land";
    const attrs = `font-family="${c.font.face}" fill="${c.pen}" font-weight="${c.font.weight}" text-anchor="middle" stroke-linejoin="round"`;
    const needsSymbols =
      chart === "land" && (c.layers.trees || c.layers.peaks || c.layers.ships || (!c.modern && c.layers.markers));
    const marks = needsSymbols ? symbols(c) : "";
    const geom = prepareWorld(data, chart);
    const background =
      chart === "stars"
        ? sky(c, data.geography, geom, data)
        : chart === "elevation"
          ? elevation(c, data.geography, geom, data)
          : terrain(c, data, marks, geom);
    const terrainLayer = group(attrs, background + separators(c, data.geography.panels));
    const survey = !!data.geography?.survey;
    const labelsAt = (box, scale) =>
      group(attrs, labels(c, data.places, box, scale, { roads: geom.roadGeoms, lanes: geom.laneGeoms, lines: geom.lineGeoms, peaks: geom.peaks, trees: geom.trees, survey }));
    const labelsLayout = (box, scale, opts) =>
      labels.layout(c, data.places, box, scale, { roads: geom.roadGeoms, lanes: geom.laneGeoms, lines: geom.lineGeoms, peaks: geom.peaks, trees: geom.trees, survey, ...opts });
    const usesCartographer = /\bCartographer\b/.test(c.font.face);
    let cachedLabels = null;
    const extras =
      chart === "stars"
        ? ""
        : chart === "elevation"
          ? group(attrs, elevation.ornament(c, data))
          : group(attrs, ornament(c, data));
    return {
      ground: terrainLayer + extras,
      terrainLayer,
      symbols: marks,
      geom,
      get labels() {
        return (cachedLabels ??= labelsAt(world, 1));
      },
      labelsAt,
      labelsLayout,
      font: usesCartographer ? data.assets.font : "",
      c,
    };
  }

  return { ...base, stylesFor, plate, prepareWorld };
})(
  typeof module !== "undefined" ? require("./render/base") : AtlasBase,
  typeof module !== "undefined" ? require("./render/elevation") : AtlasElevation,
  typeof module !== "undefined" ? require("./render/labels") : AtlasLabels,
  typeof module !== "undefined" ? require("./render/ornament") : AtlasOrnament,
  typeof module !== "undefined" ? require("./render/sky") : AtlasSky,
  typeof module !== "undefined" ? require("./render/symbols") : AtlasSymbols,
  typeof module !== "undefined" ? require("./render/terrain") : AtlasTerrain,
);
if (typeof module !== "undefined") module.exports = Cartography;
