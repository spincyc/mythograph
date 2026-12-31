// The plate, the browser and every exported crop use the same 1400 × 960 grid.
const Cartography = ((base, diagram, elevation, genealogy, labels, ornament, overlays, sky, symbols, terrain, timeline) => {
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
  const DYN_CACHE_MAX = 6;
  const geomCache = new Map();
  let geomEvictHook = null;

  function releaseChartBucket(byChart, key) {
    if (!byChart) return;
    for (const ch of Object.keys(byChart)) {
      const g = byChart[ch];
      if (!g) continue;
      if (g instanceof Map) {
        const baseChart = ch.endsWith(":dyn") ? ch.slice(0, -4) : ch;
        for (const dg of g.values()) {
          if (!dg) continue;
          if (geomEvictHook) {
            try {
              geomEvictHook(dg, baseChart, key);
            } catch {}
          }
          dg._p2d = null;
        }
        g.clear();
        continue;
      }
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

  const PREPARE_ONLY_KEYS = new Set([
    "maxLod",
    "displayOpts",
    "display",
    "skipOrnaments",
    "zoomRatio",
    "box",
    "viewBox",
    "width",
    "height",
    "pxPerWorld",
    "reliefImg",
    "dynamicKey",
    "timelineSlice",
    "playhead",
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
    "activeOverlays",
    "hiddenOverlays",
    "overlays",
  ]);
  const TIER2_ONLY_KEYS = new Set(["playhead", "playheadMode", "dialAngle", "playSpeed"]);

  function extractDynamicView(chart, optsOrView) {
    if (!optsOrView || typeof optsOrView !== "object") return null;
    if (Object.hasOwn(optsOrView, "dynamicView")) return optsOrView.dynamicView || null;
    if (chart !== "timeline" && chart !== "genealogy" && chart !== "diagram") return null;
    const keys = Object.keys(optsOrView);
    if (!keys.length) return null;
    for (let i = 0; i < keys.length; i++) {
      if (!PREPARE_ONLY_KEYS.has(keys[i])) return optsOrView;
    }
    return null;
  }

  function fallbackDynamicViewKey(chart, dv) {
    if (!dv || typeof dv !== "object") return "";
    const entries = [];
    for (const k of Object.keys(dv).sort()) {
      if (TIER2_ONLY_KEYS.has(k)) continue;
      let v = dv[k];
      if (v === undefined || v === null || v === "" || v === false) continue;
      if (v instanceof Set) v = [...v].sort();
      if (Array.isArray(v)) {
        if (!v.length) continue;
        v = k === "domain" ? v : [...v].sort();
      }
      if (chart === "genealogy") {
        if ((k === "mode" && v === "atlas") || (k === "edgeLens" && v === "all")) continue;
        if (k === "eraIndex" && typeof v === "number" && v < 0) continue;
      } else if (chart === "timeline") {
        if ((k === "projection" && v === "default") || (k === "linkFilter" && v === "all")) continue;
      } else if (chart === "diagram") {
        if ((k === "mode" && (v === "all" || v === "default")) || (k === "lens" && v === "all")) continue;
      }
      entries.push(`${k}=${JSON.stringify(v)}`);
    }
    return entries.length ? entries.join("&") : "";
  }

  function computeDynamicViewKey(chart, geo, dynamicView, explicitKey) {
    if (!dynamicView) return "";
    let keyFn = null;
    if (chart === "timeline") {
      keyFn =
        typeof timeline?.dynamicViewKey === "function"
          ? timeline.dynamicViewKey
          : timeline?.layout && typeof timeline.layout.dynamicViewKey === "function"
            ? timeline.layout.dynamicViewKey
            : null;
    } else if (chart === "genealogy") {
      keyFn = typeof genealogy?.dynamicViewKey === "function" ? genealogy.dynamicViewKey : null;
    } else if (chart === "diagram") {
      keyFn = typeof diagram?.dynamicViewKey === "function" ? diagram.dynamicViewKey : null;
    }
    if (keyFn) return String(keyFn(geo, dynamicView) || "");
    if (explicitKey) return explicitKey;
    return fallbackDynamicViewKey(chart, dynamicView);
  }

  function prepareWorld(data, chartHint, optsOrView = {}) {
    const chart = resolveChart(data, chartHint);
    const isObj = optsOrView && typeof optsOrView === "object";
    const targetLod = isObj && optsOrView.maxLod !== undefined ? optsOrView.maxLod : 2;
    const dynamicView = extractDynamicView(chart, optsOrView);
    const explicitDynKey = isObj && typeof optsOrView.dynamicKey === "string" ? optsOrView.dynamicKey : "";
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
    if (dynamicView && (chart === "timeline" || chart === "genealogy" || chart === "diagram")) {
      const dynKey = computeDynamicViewKey(chart, data.geography, dynamicView, explicitDynKey);
      if (dynKey !== "") {
        const dynSlot = chart + ":dyn";
        let dynMap = byChart[dynSlot];
        if (!(dynMap instanceof Map)) {
          dynMap = new Map();
          byChart[dynSlot] = dynMap;
        }
        let dGeom = dynMap.get(dynKey);
        if (dGeom) {
          // Promote to MRU inside bounded sub-LRU
          dynMap.delete(dynKey);
          dynMap.set(dynKey, dGeom);
          return dGeom;
        }
        while (dynMap.size >= DYN_CACHE_MAX) {
          const oldK = dynMap.keys().next().value;
          const oldG = dynMap.get(oldK);
          dynMap.delete(oldK);
          if (oldG) {
            if (geomEvictHook) {
              try {
                geomEvictHook(oldG, chart, cacheKey);
              } catch {}
            }
            oldG._p2d = null;
          }
        }
        dGeom =
          chart === "genealogy"
            ? genealogy.prepare(data.geography, dynamicView)
            : chart === "timeline"
              ? timeline.prepare(data.geography, dynamicView)
              : diagram.prepare(data.geography, dynamicView);
        dGeom._chart = chart;
        dGeom._dynKey = dynKey;
        dynMap.set(dynKey, dGeom);
        return dGeom;
      }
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
      if (chart === "land" && (data.geography?.structures?.length || data.geography?.lines?.length)) {
        const scene = elevation.prepare(data.geography);
        byChart[chart].scene = scene;
        byChart[chart].lineGeoms = scene.lineGeoms;
      }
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
    const dynamicView = opts && opts.dynamicView ? opts.dynamicView : null;
    const playhead = opts && opts.playhead ? opts.playhead : null;
    const prepOpts = dynamicView
      ? { maxLod: opts.maxLod, dynamicView, ...(opts.dynamicKey ? { dynamicKey: opts.dynamicKey } : {}) }
      : { maxLod: opts.maxLod };
    const geom = prepareWorld(data, chart, prepOpts);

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
                : geom.scene
                  ? terrain(c, data, marks, geom, { ...renderOpts, _deferOverlays: true }) +
                    elevation.landScene(c, geom.scene, renderOpts) +
                    (data.geography?.overlays?.length ? overlays.renderSVG(c, data.geography.overlays, renderOpts) : "")
                  : terrain(c, data, marks, geom, renderOpts);

    const activeBooks = opts.activeBooks || null;
    const activeOverlays = opts.activeOverlays !== undefined ? opts.activeOverlays : displayOpts?.activeOverlays;
    const hiddenOverlays = opts.hiddenOverlays !== undefined ? opts.hiddenOverlays : displayOpts?.hiddenOverlays;
    const overlayRenderExtras = {
      ...(activeOverlays !== undefined ? { activeOverlays } : {}),
      ...(hiddenOverlays !== undefined ? { hiddenOverlays } : {}),
    };
    const dynRenderExtras = {
      ...(dynamicView ? { dynamicView } : {}),
      ...(playhead ? { playhead } : {}),
    };
    const background = renderBackground({
      displayOpts,
      activeBooks,
      ...overlayRenderExtras,
      ...dynRenderExtras,
      ...(opts.zoomRatio !== undefined ? { zoomRatio: opts.zoomRatio } : {}),
    });
    const sepMarkup = separators(c, data.geography.panels);
    const terrainLayer = group(attrs, background + sepMarkup);

    const terrainAt = (box, zoomRatio, timelineSlice) => {
      const inferredZoom =
        zoomRatio ?? (box && box !== world ? Math.max(1, world[2] / Math.max(1, box[2])) : 1);
      const hasOverlays = Boolean(data.geography?.overlays?.length);
      const hasLodTimeline = chart === "timeline" && Boolean(geom.lodEvents?.length);
      if (!box || (!timelineSlice && inferredZoom <= 1.02)) return terrainLayer;
      if (!timelineSlice && !hasOverlays && !hasLodTimeline && inferredZoom < (chart === "timeline" ? 1.4 : 1.45) && chart !== "stars") return terrainLayer;
      if (chart === "land" && terrain.ensureLod) {
        const neededLod = inferredZoom >= 3.0 ? 2 : 1;
        terrain.ensureLod(geom, neededLod);
      }
      return group(
        attrs,
        renderBackground({
          displayOpts,
          activeBooks,
          ...overlayRenderExtras,
          ...dynRenderExtras,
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
    const dynOrnOpts = dynamicView ? { displayOpts, dynamicView, geom } : { displayOpts };
    const extras = data.geography.standard === 4 && data.geography.engraving ? "" :
      chart === "stars"
        ? ""
        : chart === "elevation"
          ? group(attrs, elevation.ornament(c, data, { displayOpts }))
          : chart === "genealogy"
            ? group(attrs, genealogy.ornament(c, data, dynOrnOpts))
            : chart === "timeline"
              ? group(attrs, timeline.ornament(c, data, dynOrnOpts))
              : chart === "diagram"
                ? group(attrs, diagram.ornament(c, data, dynOrnOpts))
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
    DYN_CACHE_MAX,
  };
})(
  typeof module !== "undefined" ? require("./render/base") : AtlasBase,
  typeof module !== "undefined" ? require("./render/diagram") : AtlasDiagram,
  typeof module !== "undefined" ? require("./render/elevation") : AtlasElevation,
  typeof module !== "undefined" ? require("./render/genealogy") : AtlasGenealogy,
  typeof module !== "undefined" ? require("./render/labels") : AtlasLabels,
  typeof module !== "undefined" ? require("./render/ornament") : AtlasOrnament,
  typeof module !== "undefined" ? require("./render/overlays") : AtlasOverlays,
  typeof module !== "undefined" ? require("./render/sky") : AtlasSky,
  typeof module !== "undefined" ? require("./render/symbols") : AtlasSymbols,
  typeof module !== "undefined" ? require("./render/terrain") : AtlasTerrain,
  typeof module !== "undefined" ? require("./render/timeline") : AtlasTimeline,
);
if (typeof module !== "undefined") module.exports = Cartography;
