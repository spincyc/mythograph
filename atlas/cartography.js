// The plate, the browser and every exported crop use the same 1400 × 960 grid.
const Cartography = ((base, diagram, elevation, genealogy, labels, ornament, sky, symbols, terrain, timeline) => {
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
    const ch = data.geography?.chart || "land";
    if (hint === false) return ch === "stars" ? "land" : ch;
    return ch;
  }

  // Bounded LRU geometry cache (capped at 4 worlds so switching worlds never pins all 37 worlds in RAM).
  // Keyed by data.geography || data.land || data so shallow spreads ({ ...item, assets }) still hit the cache.
  const GEOM_CACHE_MAX = 4;
  const geomCache = new Map();
  let geomEvictHook = null;

  function releaseChartBucket(byChart, key) {
    if (!byChart) return;
    for (const ch of Object.keys(byChart)) {
      const g = byChart[ch];
      if (!g) continue;
      if (geomEvictHook) {
        try {
          geomEvictHook(g, ch, key);
        } catch {}
      }
      g._p2d = null;
    }
  }

  function setGeomEvictHook(fn) {
    geomEvictHook = typeof fn === "function" ? fn : null;
  }

  function clearGeomCache() {
    for (const [key, byChart] of geomCache.entries()) {
      releaseChartBucket(byChart, key);
    }
    geomCache.clear();
  }

  function prepareWorld(data, chartHint, opts = {}) {
    const chart = resolveChart(data, chartHint);
    const targetLod = opts && opts.maxLod !== undefined ? opts.maxLod : 2;
    const cacheKey = data.geography || data.land || data;
    let byChart = geomCache.get(cacheKey);
    if (byChart) {
      // Promote to MRU
      geomCache.delete(cacheKey);
      geomCache.set(cacheKey, byChart);
    } else {
      while (geomCache.size >= GEOM_CACHE_MAX) {
        const oldestKey = geomCache.keys().next().value;
        const oldestVal = geomCache.get(oldestKey);
        geomCache.delete(oldestKey);
        releaseChartBucket(oldestVal, oldestKey);
      }
      byChart = Object.create(null);
      geomCache.set(cacheKey, byChart);
    }
    if (!byChart[chart]) {
      byChart[chart] =
        chart === "stars"
          ? sky.prepare(data.geography)
          : chart === "elevation"
            ? elevation.prepare(data.geography)
            : chart === "genealogy"
              ? genealogy.prepare(data.geography)
              : chart === "timeline"
                ? timeline.prepare(data.geography)
                : chart === "diagram"
                  ? diagram.prepare(data.geography)
                  : terrain.prepare(data, { maxLod: targetLod });
      byChart[chart]._chart = chart;
    } else if (chart === "land" && targetLod > (byChart[chart]._maxLod ?? 2)) {
      terrain.ensureLod(byChart[chart], targetLod);
    }
    return byChart[chart];
  }

  function ensureWorldLod(data, chartHint, maxLod = 2) {
    const chart = resolveChart(data, chartHint);
    const geom = prepareWorld(data, chart, { maxLod });
    if (chart === "land" && terrain.ensureLod) {
      terrain.ensureLod(geom, maxLod);
    }
    return geom;
  }

  const DISPLAY_OPTION_KEYS = [
    "terrain",
    "labels",
    "ornament",
    "ornaments",
    "grid",
    "water",
    "networks",
    "boundaries",
    "settlements",
    "titles",
    "zoomLandmarks",
    "genealogyOverlays",
    "edgeLabels",
    "focusActiveBooks",
    "routes",
    "chevrons",
    "badges",
    "presenceRings",
  ];

  function extractDisplayOpts(opts) {
    if (!opts || typeof opts !== "object") return null;
    if (opts.displayOpts) return opts.displayOpts;
    if (opts.display) return opts.display;
    for (let i = 0; i < DISPLAY_OPTION_KEYS.length; i++) {
      if (DISPLAY_OPTION_KEYS[i] in opts) return opts;
    }
    return null;
  }

  function plate(data, id, opts = {}) {
    if (!Object.hasOwn(data.styles, id)) throw Error(`Unknown style ${id}`);
    const c = data.styles[id];
    const chart = c.diagram
      ? "diagram"
      : c.genealogy
        ? "genealogy"
        : c.timeline
          ? "timeline"
          : c.elevation
            ? "elevation"
            : c.star
              ? "stars"
              : "land";
    const displayOpts = extractDisplayOpts(opts);
    const attrs = `font-family="${c.font.face}" fill="${c.pen}" font-weight="${c.font.weight}" text-anchor="middle" stroke-linejoin="round"`;
    const needsSymbols =
      chart === "land" && (c.layers.trees || c.layers.peaks || c.layers.ships || (!c.modern && c.layers.markers));
    const marks = needsSymbols ? symbols(c) : "";
    const geom = prepareWorld(data, chart, opts);

    const renderBackground = (renderOpts) =>
      chart === "stars"
        ? sky(c, data.geography, geom, data, renderOpts)
        : chart === "elevation"
          ? elevation(c, data.geography, geom, data, renderOpts)
          : chart === "genealogy"
            ? genealogy(c, data.geography, geom, data, renderOpts)
            : chart === "timeline"
              ? timeline(c, data.geography, geom, data, renderOpts)
              : chart === "diagram"
                ? diagram(c, data.geography, geom, data, renderOpts)
                : terrain(c, data, marks, geom, renderOpts);

    const activeBooks = opts.activeBooks || null;
    const background = renderBackground({ displayOpts, activeBooks });
    const sepMarkup = separators(c, data.geography.panels);
    const terrainLayer = group(attrs, background + sepMarkup);

    const terrainAt = (box, zoomRatio, timelineSlice) => {
      const inferredZoom =
        zoomRatio ?? (box && box !== world ? Math.max(1, world[2] / Math.max(1, box[2])) : 1);
      if (!box || (!timelineSlice && inferredZoom <= 1.02)) return terrainLayer;
      if (!timelineSlice && inferredZoom <= 1.45 && chart !== "stars") return terrainLayer;
      if (chart === "land" && terrain.ensureLod) {
        const neededLod = inferredZoom >= 3.0 ? 2 : 1;
        terrain.ensureLod(geom, neededLod);
      }
      return group(
        attrs,
        renderBackground({
          displayOpts,
          activeBooks,
          box,
          timelineSlice,
          zoomRatio: inferredZoom,
          skipOrnaments: true,
        }) + sepMarkup,
      );
    };

    const survey = !!data.geography?.survey;
    const baseLabelOpts = (extra) => ({
      roads: geom.roadGeoms,
      lanes: geom.laneGeoms,
      lines: geom.lineGeoms,
      peaks: geom.peaks,
      trees: geom.trees,
      diagramStops: geom.diagramStops,
      survey,
      displayOpts,
      ...extra,
    });
    const labelsAt = (box, scale, extraOpts) =>
      group(attrs, labels(c, data.places, box, scale, baseLabelOpts(extraOpts)));
    const labelsLayout = (box, scale, extraOpts) =>
      labels.layout(c, data.places, box, scale, baseLabelOpts(extraOpts));

    const usesCartographer = /\bCartographer\b/.test(c.font.face);
    let cachedLabels = null;
    const extras =
      chart === "stars"
        ? ""
        : chart === "elevation"
          ? group(attrs, elevation.ornament(c, data, { displayOpts }))
          : chart === "genealogy"
            ? group(attrs, genealogy.ornament(c, data, { displayOpts }))
            : chart === "timeline"
              ? group(attrs, timeline.ornament(c, data, { displayOpts }))
              : chart === "diagram"
                ? group(attrs, diagram.ornament(c, data, { displayOpts }))
                : group(attrs, ornament(c, data, { displayOpts }));

    return {
      ground: terrainLayer + extras,
      terrainLayer,
      terrainAt,
      symbols: marks,
      geom,
      displayOpts,
      get labels() {
        return (cachedLabels ??= labelsAt(world, 1));
      },
      labelsAt,
      labelsLayout,
      font: usesCartographer ? data.assets.font : "",
      c,
    };
  }

  return {
    ...base,
    stylesFor,
    plate,
    prepareWorld,
    ensureWorldLod,
    clearGeomCache,
    setGeomEvictHook,
    GEOM_CACHE_MAX,
  };
})(
  typeof module !== "undefined" ? require("./render/base") : AtlasBase,
  typeof module !== "undefined" ? require("./render/diagram") : AtlasDiagram,
  typeof module !== "undefined" ? require("./render/elevation") : AtlasElevation,
  typeof module !== "undefined" ? require("./render/genealogy") : AtlasGenealogy,
  typeof module !== "undefined" ? require("./render/labels") : AtlasLabels,
  typeof module !== "undefined" ? require("./render/ornament") : AtlasOrnament,
  typeof module !== "undefined" ? require("./render/sky") : AtlasSky,
  typeof module !== "undefined" ? require("./render/symbols") : AtlasSymbols,
  typeof module !== "undefined" ? require("./render/terrain") : AtlasTerrain,
  typeof module !== "undefined" ? require("./render/timeline") : AtlasTimeline,
);
if (typeof module !== "undefined") module.exports = Cartography;
