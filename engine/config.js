const fs = require("node:fs");
const path = require("node:path");
const { expect, record, list, number, string, boolean, unique, readJSON } = require("./validation");
const { loadStyles } = require("./styles");

const WORLD_W = 1400;
const WORLD_H = 960;

function profile(base, extra, at) {
  const dimensions = ["padding", "minWidth", "minHeight"];
  const scales = ["interactiveLabelBase", "printLabelBase", "minFactor", "minLabelScale"];
  record(extra, at, [...dimensions, ...scales, "local"]);
  const value = { ...base, ...extra };
  for (const key of dimensions) number(value[key], at + "." + key, 1, WORLD_W);
  for (const key of scales) if (value[key] !== undefined) number(value[key], at + "." + key, 0, 1);
  if (value.local) {
    const keys = [...dimensions, "below"];
    record(value.local, at + ".local", keys);
    for (const key of keys) number(value.local[key], at + ".local." + key, 1, WORLD_W);
  } else if (Object.hasOwn(extra, "local")) throw Error(at + ".local: expected a profile");
  return value;
}

function loadEngine(directory = __dirname) {
  const defaults = readJSON(path.join(__dirname, "atlas.json"));
  const external = path.resolve(directory) !== __dirname;
  const file = path.resolve(directory, "atlas.json");
  const styleDir = path.resolve(directory, "styles");
  const builtins = path.join(__dirname, "styles");
  expect(fs.existsSync(file) || fs.existsSync(styleDir), directory, "expected atlas.json or styles/");
  const patch = external && fs.existsSync(file) ? readJSON(file) : {};
  record(patch, file, [...Object.keys(defaults), "styleOrder", "allLevels"]);
  const settings = { ...defaults, ...patch };
  expect(settings.version === 1, file, "expected engine version 1");
  for (const key of ["title", "subtitle", "defaultCategory", "defaultLayout"])
    string(settings[key], file + "." + key);
  unique(list(settings.sizes, file + ".sizes", 1), file + ".sizes").forEach((n) => {
    number(n, file + ".sizes", 1, 16384);
    expect(Number.isInteger(n), file + ".sizes", "expected integer pixels");
  });
  const layouts = { ...defaults.layouts, ...record(settings.layouts, file + ".layouts") };
  for (const [key, entry] of Object.entries(layouts)) {
    layouts[key] = profile(
      defaults.layouts[key] || defaults.layouts[defaults.defaultLayout],
      entry,
      file + ".layouts." + key,
    );
  }
  expect(Object.hasOwn(layouts, settings.defaultLayout), file + ".defaultLayout", "undefined layout");
  const journeys = {
    ...defaults.journeys,
    ...record(settings.journeys, file + ".journeys", Object.keys(defaults.journeys)),
  };
  for (const key of ["width", "selectedWidth", "offset", "badgeRadius"])
    number(journeys[key], file + ".journeys." + key, 0.1, 100);
  for (const dash of list(journeys.dashes, file + ".journeys.dashes", 2)) {
    list(dash, file + ".journeys.dashes", 2, 8).forEach((n) =>
      number(n, file + ".journeys.dashes", 0.1, 500),
    );
  }
  const elevationPatch = Object.hasOwn(patch, "elevation")
    ? record(patch.elevation, file + ".elevation", Object.keys(defaults.elevation))
    : {};
  const topAllLevels = Object.hasOwn(patch, "allLevels")
    ? boolean(patch.allLevels, file + ".allLevels")
    : undefined;
  const elevation = {
    ...defaults.elevation,
    ...(topAllLevels !== undefined ? { allLevels: topAllLevels } : {}),
    ...elevationPatch,
  };
  boolean(elevation.allLevels, file + ".elevation.allLevels");
  const styles = external && fs.existsSync(styleDir) ? loadStyles(styleDir, builtins) : loadStyles(builtins);
  // A portable overlay can change the default style or build a smaller
  // library (for example only ink) without touching the map or stock styles.
  if (Object.hasOwn(settings, "styleOrder")) {
    const order = unique(list(settings.styleOrder, file + ".styleOrder", 1), file + ".styleOrder");
    for (const id of order) {
      string(id, file + ".styleOrder");
      expect(
        Object.values(styles).some((chart) => Object.hasOwn(chart, id)),
        file + ".styleOrder",
        "unknown style " + id,
      );
    }
    for (const [chart, available] of Object.entries(styles)) {
      styles[chart] = Object.fromEntries(
        order.filter((id) => Object.hasOwn(available, id)).map((id) => [id, available[id]]),
      );
    }
  }
  return { ...settings, layouts, journeys, elevation, styles };
}
module.exports = { loadEngine, WORLD_W, WORLD_H };
