// Resolve styles at build time. The browser and exporters share plain, validated data.
const fs = require("node:fs");
const path = require("node:path");
const { expect, record, readJSON } = require("./validation");

const slug = (s) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const matches = (pattern) => (v) => typeof v === "string" && pattern.test(v);
const id = matches(/^[a-z][a-z0-9-]*$/);
const color = matches(/^(?:black|#[0-9a-f]{3}(?:[0-9a-f]{3})?)$/i);
const colors = (min) => (v) => Array.isArray(v) && v.length >= min && v.every(color);
const positive = (v) => Number.isFinite(v) && v > 0 && v <= 20;
const boolean = (v) => typeof v === "boolean";
const fields = (names, validate) => Object.fromEntries(names.split(" ").map((k) => [k, validate]));
const common = {
  label: matches(/^[A-Za-z0-9]+(?:[ -][A-Za-z0-9]+)*$/),
  format: matches(/^(jpg|png)$/),
  ink: boolean,
  modern: boolean,
  dark: boolean,
  routes: colors(2),
  font: {
    face: matches(/^[A-Za-z][A-Za-z0-9 -]*(?:, *[A-Za-z][A-Za-z0-9 -]*)*$/),
    weight: (v) => Number.isInteger(v) && v >= 100 && v <= 900 && v % 100 === 0,
    titleScale: positive,
    placeScale: positive,
  },
};
const palette = fields("pen trim paper sea water green", color);
const layers = fields("frame titles markers names", boolean);
const schemas = {
  land: {
    ...common,
    base: matches(/^(tint|paper|raster)$/),
    weights: fields("coast river boundary", positive),
    palette: {
      ...palette,
      ...fields("oceanCenter oceanEdge shore foam landCenter landMiddle landEdge", color),
      ...fields("wash forest boundary peak shadow bark", color),
      snow: color,
      fade: color,
      foliage: colors(1),
    },
    layers: {
      ...layers,
      ...fields("rays waves shore contours wash grass forest trees peaks lakes rivers", boolean),
      ...fields("boundaries coast texture ships compass cartouche", boolean),
    },
  },
  stars: {
    ...common,
    palette: { ...palette, ...fields("sky cloud dust core", color) },
    layers: { ...layers, ...fields("grid scatter clouds arms core", boolean) },
  },
  elevation: {
    ...common,
    palette: {
      ...palette,
      ...fields("skyTop skyBottom ground stone stoneShade cutaway interior accent cloud grid fade", color),
    },
    layers: {
      ...layers,
      ...fields("sky strata grid structures hatch lines clouds vessels axis cartouche texture", boolean),
    },
  },
  genealogy: {
    ...common,
    palette: {
      ...palette,
      ...fields("card cardBorder band bandAlt accent blood union special loop divine grid fade", color),
    },
    layers: {
      ...layers,
      ...fields("bands grid edges unions nodes annotations cartouche texture", boolean),
    },
  },
  timeline: {
    ...common,
    palette: {
      ...palette,
      ...fields("band bandAlt track trackBorder axis accent jump loop worldHop retrograde grid fade channel scenePill synchrony veil", color),
    },
    layers: {
      ...layers,
      ...fields("eras tracks grid spans links events axis annotations cartouche texture", boolean),
    },
  },
  diagram: {
    ...common,
    palette: {
      ...palette,
      ...fields("panel panelAlt border accent accent2 accent3 accent4 muted highlight grid fade", color),
    },
    layers: {
      ...layers,
      ...fields("bands grid links nodes annotations legend cartouche texture", boolean),
    },
  },
};

// Merge only declared fields. Arrays replace their parent value and false is a real override.
function resolve(schema, input, parent, key) {
  if (typeof schema === "function") {
    expect(schema(input), key, "invalid or missing value");
    return Array.isArray(input) ? [...input] : input;
  }
  record(input, key, Object.keys(schema));
  const result = {};
  for (const [k, rule] of Object.entries(schema)) {
    const value = Object.hasOwn(input, k) ? input[k] : parent?.[k];
    result[k] = resolve(rule, value, parent?.[k], `${key}.${k}`);
  }
  return result;
}

function loadStyles(directory = path.join(__dirname, "styles"), baseDir = null) {
  const specs = new Map();
  for (const dir of baseDir === null ? [directory] : [baseDir, directory]) {
    for (const file of fs
      .readdirSync(dir)
      .filter((f) => f.endsWith(".json"))
      .sort()) {
      const source = path.join(dir, file);
      const spec = record(readJSON(source), source, ["id", "extends", "land", "stars", "elevation", "genealogy", "timeline", "diagram"]);
      expect(id(spec.id), source, "invalid style id");
      expect(!specs.has(spec.id), source, "duplicate style id " + spec.id);
      if ("extends" in spec) expect(id(spec.extends), source, "invalid parent id");
      expect(
        "land" in spec || "stars" in spec || "elevation" in spec || "genealogy" in spec || "timeline" in spec || "diagram" in spec,
        source,
        "missing chart",
      );
      specs.set(spec.id, { ...spec, source });
    }
  }

  const styles = { land: {}, stars: {}, elevation: {}, genealogy: {}, timeline: {}, diagram: {} };
  for (const [chart, schema] of Object.entries(schemas)) {
    const cache = new Map();
    const labels = new Set();
    function variant(key) {
      const spec = specs.get(key);
      if (!spec || !(chart in spec)) throw Error(`Unknown parent style ${key} for ${chart}`);
      if (cache.get(key) === null) throw Error(`Cyclic style inheritance at ${key}.${chart}`);
      if (cache.has(key)) return cache.get(key);
      cache.set(key, null);
      const parent = spec.extends ? variant(spec.extends) : undefined;
      const value = resolve(schema, spec[chart], parent, `${spec.source}.${chart}`);
      cache.set(key, value);
      return value;
    }
    for (const [key, spec] of specs) {
      if (!(chart in spec)) continue;
      const { palette, ...style } = variant(key);
      const folder = slug(style.label);
      expect(!labels.has(folder), spec.source, `duplicate ${chart} style folder ${folder}`);
      labels.add(folder);
      styles[chart][key] = {
        ...style,
        ...palette,
        star: chart === "stars",
        elevation: chart === "elevation",
        genealogy: chart === "genealogy",
        timeline: chart === "timeline",
        diagram: chart === "diagram",
        usesRelief: style.base === "raster",
      };
    }
  }
  if (!specs.size) throw Error(`No styles found in ${directory}`);
  return styles;
}
// Moonlight changes the paper and lettering together. Retain a dark outline
// on the artist’s own fills, and leave Ink, Relief and custom styles alone.
function nightStyles(styles) {
  const { parchment } = styles;
  if (!parchment) return styles;
  return { ...styles, parchment: {
    ...parchment, label: "Moonlight", dark: true, scenePen: "#081122",
    routes: ["#83f4e1", "#b5dfff", "#ff9e92", "#e0baff", "#8bd2ff", "#ffb9df", "#b9e799", "#c6dcff"],
    weights: { ...parchment.weights, coast: 0.83 },
    pen: "#deefff", trim: "#a3d4f5", paper: "#0c1a30", sea: "#102742", water: "#84bad8", green: "#a0d3de",
    oceanCenter: "#0a2038", oceanEdge: "#050e22", shore: "#4683a3", foam: "#90c1e1",
    landCenter: "#254e70", landMiddle: "#183a5e", landEdge: "#122a4e", wash: "#5b98be",
    forest: "#203f61", boundary: "#82b6e4", peak: "#6793ae", shadow: "#132b46", bark: "#d6f4ff",
    snow: "#a8cde3", fade: "#000920", foliage: ["#315677", "#19344f", "#5682a0"],
    layers: { ...parchment.layers, rays: false, grass: false },
  } };
}

// A timeline may be painted with the shapes of a cutaway. Such a sheet takes the colours
// and the type of the cutaway, and keeps from the timeline the colours of its links.
const PAINTED = ["structures", "lines", "clouds", "vessels", "objects"];
const isPainted = (geography) => geography?.chart === "timeline" && PAINTED.some((key) => geography[key]?.length);
function paintedStyles({ timeline, elevation }) {
  return Object.fromEntries(Object.entries(timeline).filter(([id]) => elevation[id]).map(([id, own]) => [id, {
    ...own, ...elevation[id], label: own.label, layers: { ...own.layers, ...elevation[id].layers }, timeline: true,
  }]));
}
// The styles of a sheet, and the name under which a build keeps them once for all sheets like it.
const styleKey = (geography) => (geography?.night ? "night" : isPainted(geography) ? "painted" : geography?.chart || "land");
module.exports = { loadStyles, slug, nightStyles, paintedStyles, isPainted, styleKey, PAINTED };
