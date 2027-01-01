// Convert all geometry to the renderer's fixed design grid. Sources may use
// named anchors for shared vertices. No references remain in a compiled plate.
const { expect, record, list, number, boolean, string, unique, document } = require("./validation");
const { WORLD_W: WIDTH, WORLD_H: HEIGHT } = require("./config");
const timelineLayout = require("../atlas/render/timeline-layout");
const { board } = require("./board");
const { outline } = require("../atlas/render/diagram-15-board");
const { PAINTED } = require("./styles");
const objectKindPattern = /^[a-z0-9_-]+$/i;
function point(v, at, bleed = false) {
  list(v, at, 2, 2);
  const margin = bleed ? WIDTH : 0;
  return [number(v[0], at, -margin, WIDTH + margin), number(v[1], at, -margin, HEIGHT + margin)];
}
function box(v, at) {
  list(v, at, 4, 4);
  point(v.slice(0, 2), at);
  number(v[2], at, 1, WIDTH - v[0]);
  number(v[3], at, 1, HEIGHT - v[1]);
  return v;
}
// A sheet source is a web address or, without a page to link, a printed
// citation. Only a phrase that cannot be read as an address counts as one.
const citation = u => /\S\s\S/.test(u) && !/^\s*[a-z][a-z\d+.-]*:/i.test(u);
function sources(urls, at, linked = false) {
  return list(urls, at).map((u, i) => {
    const web = URL.canParse(u) && /^https?:\/\//.test(u);
    expect(typeof u === "string" && (web || !linked && citation(u)), at + "[" + i + "]", "expected a web URL");
    return u;
  });
}

// Local indices keep standalone maps portable and allow a passage to support
// several events without copying a URL into each item.
function referenceIndices(item, loc, urls, required = false) {
  if (!required && item.refs === undefined) return [];
  const at = loc + ".refs";
  return unique(list(item.refs, at, required ? 1 : 0).map((r, i) => {
    expect(Number.isInteger(r) && r >= 0 && r < urls.length, at + "[" + i + "]", "bad geography source index " + r);
    return r;
  }), at);
}

// A place in a series: a volume, or a unit of it. Paragraphs stay out of public files.
function position(v, at) {
  expect(/^[a-z0-9-]+(?:\/[a-z0-9-]+)?$/.test(string(v, at)), at, "expected a position such as crown-of-shadows/ch38");
  return v;
}
// Where the book tells a record, and the last place its wording rests on.
function told(v, at) {
  record(v, at, ["from", "through"]);
  position(v.from, at + ".from");
  if (v.through !== undefined) expect(position(v.through, at + ".through") !== v.from, at + ".through", "leave it out when it equals from");
  return v;
}

// Keys copied from a sheet's source record. They let the reader join sheets by id,
// so nothing has to be matched by name, and they say where the book tells each thing.
const TAGS = ["entity_id", "told"];
const CLAIM = ["locator", "refs", "told"];
function recordTags(item, loc) {
  const ids = item.entity_id;
  return {
    ...(Array.isArray(ids)
      ? { entity_id: unique(list(ids, loc + ".entity_id", 2).map((v, i) => string(v, loc + ".entity_id[" + i + "]")), loc + ".entity_id") }
      : ids === undefined ? {} : { entity_id: string(ids, loc + ".entity_id") }),
    ...(item.told === undefined ? {} : { told: told(item.told, loc + ".told") }),
  };
}
function claimTags(item, loc, urls) {
  const refs = referenceIndices(item, loc, urls);
  return {
    ...(item.locator !== undefined ? { locator: string(item.locator, loc + ".locator") } : {}),
    ...(refs.length ? { refs } : {}),
    ...recordTags(item, loc),
  };
}

const colorPattern = /^(?:black|#[0-9a-f]{3}(?:[0-9a-f]{3})?)$/i;
function color(v, at) {
  expect(typeof v === "string" && colorPattern.test(v), at, "expected a hex color");
  return v;
}

// ── A painted timeline ──
// It takes the shapes of a cutaway and may set each event where its author wants it.
// Where words stand: the middle of a line of type, its slant and its size.
function wordPlace(item, loc) {
  return {
    ...(item.at !== undefined ? { at: point(item.at, loc + ".at") } : {}),
    ...(item.angle !== undefined ? { angle: number(item.angle, loc + ".angle", -90, 90) } : {}),
    ...(item.size !== undefined ? { size: number(item.size, loc + ".size", 11, 48) } : {}),
  };
}
// The name of an event beside its own mark: the middle of its first line, and the lines.
function namePlace(item, loc) {
  const at = loc + ".label";
  record(item.label, at, ["at", "lines", "size"]);
  expect(item.at !== undefined && item.label.at !== undefined, at, "a name with a place needs events[].at for its mark and label.at for its first line");
  const lines = list(item.label.lines ?? [item.name], at + ".lines", 1).map((l, i) => string(l, at + ".lines[" + i + "]"));
  expect(lines.join(" ") === item.name, at + ".lines", `the lines must read as the name does, "${item.name}"`);
  return { ...wordPlace(item.label, at), lines };
}
function paintedTimeline(geography, g, at, standard) {
  const painted = PAINTED.filter((key) => Object.hasOwn(g, key)), placed = geography.events.filter((e) => e.label);
  const words = [...(geography.eras || []), ...(geography.links || [])].some((r) => r.at || r.painted);
  if (!painted.length && !placed.length && !geography.path && !words) return expect(!Object.hasOwn(g, "horizon"), at + ".horizon", "a horizon belongs to a painted timeline");
  expect(standard >= 3, at, 'a painted timeline needs standard 3 or 4');
  expect(["chronicle", "cycle", "braid"].includes(geography.archetype ?? "chronicle"), at + ".archetype", "a painting goes with the chronicle, the cycle and the braid");
  expect(!painted.length || !g.cartouche, at + ".cartouche", "a painted timeline sets its title in places.titles");
  expect(!placed.length || painted.length, at, "events with places of their own stand on a painting; give it structures");
  expect(placed.length || !geography.path && !words, at, "path, and places for eras and links, go with events that have places of their own (events[].label)");
  if (!placed.length) return;
  const bare = geography.events.find((e) => !e.label);
  expect(!bare, at + ".events", `either every event has a place of its own or none has; "${bare?.name}" has no label`);
  expect(["chronicle", "cycle"].includes(geography.archetype ?? "chronicle"), at + ".archetype", "events with places of their own go with the chronicle and the cycle");
  for (const key of ["spans", "axis", "scale"]) expect(!Object.hasOwn(g, key), at + "." + key, "events with places of their own have no " + key + "; paint it, or leave the places to the engine");
}
function geometry(spec, file, origin = file, options = {}) {
  const anchors = record(spec.anchors ?? {}, origin + ".anchors");
  for (const [k, v] of Object.entries(anchors)) point(v, origin + ".anchors." + k, true);
  function vertex(v, at, bleed = false) {
    if (typeof v === "string") {
      expect(Object.hasOwn(anchors, v), at, "unknown anchor " + v);
      v = anchors[v];
    }
    return point(v, at, bleed);
  }
  function line(v, at, n = 2, bleed = true) {
    return list(v, at, n).map((p, i) => vertex(p, at + "[" + i + "]", bleed));
  }
  const [g, at] = document(file, spec.geography ?? {}, origin + ".geography");
  const geoOwner = typeof spec.geography === "string" ? at : file;
  const chart = g?.chart ?? "land",
    stars = chart === "stars",
    elevation = chart === "elevation",
    genealogy = chart === "genealogy",
    timeline = chart === "timeline",
    diagram = chart === "diagram";
  expect(
    stars || elevation || genealogy || timeline || diagram || chart === "land",
    at + ".chart",
    "expected land, stars, elevation, genealogy, timeline or diagram",
  );
  const allowed = stars
    ? ["core", "arms", "scale", "lanes", "orbits", "belts", "bodies", "overlays"]
    : elevation
      ? [
          "cartouche",
          "scale",
          "panels",
          "horizon",
          "axis",
          "strata",
          "structures",
          "lines",
          "clouds",
          "vessels",
          "objects",
          "levels",
          "allLevels",
          "overlays",
        ]
      : genealogy
        ? ["cartouche", "subtitle", "form", "vignettes", "panels", "bands", "houses", "nodes", "unions", "edges", "keyLabels", "keyArrows", "annotations", "dynamic"]
        : timeline
          ? [
              "cartouche",
              "panels",
              "calendar",
              "chronology",
              "archetype",
              "scale",
              "clock",
              "warp",
              "cycle",
              "regions",
              "ribbons",
              "sessions",
              "synchronies",
              "autoLayout",
              "axis",
              "eras",
              "tracks",
              "spans",
              "events",
              "links",
              "keyLabels",
              "annotations",
              "dynamic",
              "placeParents",
              "path",
              ...PAINTED,
              "horizon",
            ]
          : diagram
            ? ["archetype", "subtitle", "kicker", "edition", "preferDark", "cartouche", "panels", "spec", "stops", "annotations", "dynamic", "legend", "hypotheses"]
            : ["compass", "cartouche", "boundaries", "panels", "ships", "structures", "lines", "overlays", "symbolScale", "forestDensity", "climate", "scale", "survey", "polar", "night", "march", "phases"];
  if (spec.standard === 4) {
    if (chart === "land" || elevation) allowed.push("engraving");
    if (chart === "land" && g.engraving) allowed.push("measuredRelief");
    if (timeline || genealogy) allowed.push("overlays");
    if (allowed.includes("overlays")) allowed.push("sets");
  }
  record(g, at, ["chart", "sources", "note", "allEstimated", "brief", "composition", "uniform", ...allowed]);
  if (Object.hasOwn(spec, "allLevels")) {
    expect(elevation, origin + ".allLevels", "allLevels can only appear on an elevation chart");
    boolean(spec.allLevels, origin + ".allLevels");
  }
  if (Object.hasOwn(spec, "levels")) {
    expect(elevation, origin + ".levels", "levels can only appear on an elevation chart");
    expect(!Object.hasOwn(g, "levels"), origin + ".levels", "levels cannot appear in both map and geography");
  }
  const compositions = ["focal", "radial", "vertical", "centered"];
  let composition;
  if (Object.hasOwn(g, "composition")) {
    composition = string(g.composition, at + ".composition");
    expect(compositions.includes(composition), at + ".composition", "invalid composition " + composition);
  }
  const geography = {
    chart,
    sources: sources(g.sources ?? [], at + ".sources"),
    note: g.note === undefined ? "" : string(g.note, at + ".note"),
    ...(Object.hasOwn(g, "brief") ? { brief: string(g.brief, at + ".brief") } : {}),
    // Why many boxes share one size, when the sameness means something.
    ...(Object.hasOwn(g, "uniform") ? { uniform: string(g.uniform, at + ".uniform") } : {}),
    ...(composition ? { composition } : {}),
    ...(Object.hasOwn(g, "placeParents")
      ? {
          placeParents: (() => {
            expect(g.placeParents && typeof g.placeParents === "object" && !Array.isArray(g.placeParents), at + ".placeParents", "expected placeParents object");
            const out = {};
            for (const [k, v] of Object.entries(g.placeParents)) {
              out[string(k, at + ".placeParents key")] = string(v, at + ".placeParents." + k);
            }
            return out;
          })(),
        }
      : {}),
    allEstimated: boolean(g.allEstimated ?? false, at + ".allEstimated"),
  };
  if (Object.hasOwn(g, "measuredRelief")) {
    const v = g.measuredRelief, loc = at + ".measuredRelief";
    record(v, loc, ["base", "origin", "scale"]);
    const base = string(v.base, loc + ".base");
    expect(/^[a-z][a-z0-9-]*$/.test(base), loc, "invalid relief base");
    geography.measuredRelief = { base, origin: point(v.origin, loc + ".origin", true), scale: number(v.scale, loc + ".scale", 1e-12, 1e12) };
  }
  if (Object.hasOwn(g, "engraving")) {
    expect(!g.structures?.length && !g.lines?.length && !g.clouds?.length, at, "put the complete section in its measured drawing");
    geography.engraving = require("./engraving").engraving(g.engraving, at + ".engraving");
  }
  if (Object.hasOwn(g, "overlays")) {
    const overlayKinds = ["current", "barrier", "fault", "front", "zone", "route", "annotation"];
    const overlayIds = new Set();
    // A layer on a ruler or a table moves with its subjects when they are rearranged.
    const targets = timeline ? "track_ids" : genealogy ? "edge_ids" : undefined;
    const groups = targets && new Set((timeline ? g.tracks : g.edges)?.map((r) => r.id));
    const observations = timeline && spec.standard === 4 && new Set(g.events?.map(e => e.id));
    const parseDash = (arr, loc) => list(arr, loc, 1).map((d, j) => number(d, loc + "[" + j + "]", 0.2, 80));
    geography.overlays = list(g.overlays, at + ".overlays", 1).map((ov, i) => {
      const loc = at + ".overlays[" + i + "]";
      const scenes = observations && Object.hasOwn(ov, "event_ids");
      const key = scenes ? "event_ids" : targets, ids = scenes ? observations : groups;
      record(ov, loc, ["id", "label", "note", "defaultOn", "kind", "color", "dash", ...(scenes ? ["event_ids", "labels"] : targets ? [targets] : ["lines", "polygons", "markers"])]);
      const members = key && unique(list(ov[key], loc + "." + key, 1).map((ref) => {
        expect(ids.has(string(ref, loc)), loc, "unknown " + key + " member " + ref);
        return ref;
      }), loc);
      if (scenes) {
        record(ov.labels, loc + ".labels", members);
        for (const ref of members) string(ov.labels[ref], loc + ".labels." + ref);
      }
      const id = string(ov.id, loc + ".id");
      expect(/^[a-z0-9][a-z0-9_-]*$/i.test(id), loc + ".id", "invalid overlay id " + id);
      expect(!overlayIds.has(id), loc + ".id", "duplicate overlay id " + id);
      overlayIds.add(id);
      const kind = ov.kind === undefined ? "current" : string(ov.kind, loc + ".kind");
      expect(overlayKinds.includes(kind), loc + ".kind", "invalid overlay kind " + kind);
      const lines = ov.lines !== undefined ? list(ov.lines, loc + ".lines").map((ln, j) => {
        const lLoc = loc + ".lines[" + j + "]";
        record(ln, lLoc, ["points", "width", "dash", "opacity", "closed", "smooth", "label", "minZoom"]);
        return {
          points: line(ln.points, lLoc + ".points", 2, Boolean(ln.closed)),
          ...(ln.width !== undefined ? { width: number(ln.width, lLoc + ".width", 0.2, 24) } : {}),
          ...(ln.dash !== undefined ? { dash: parseDash(ln.dash, lLoc + ".dash") } : {}),
          ...(ln.opacity !== undefined ? { opacity: number(ln.opacity, lLoc + ".opacity", 0.05, 1) } : {}),
          ...(ln.closed ? { closed: boolean(ln.closed, lLoc + ".closed") } : {}),
          ...(ln.smooth ? { smooth: boolean(ln.smooth, lLoc + ".smooth") } : {}),
          ...(ln.label !== undefined ? { label: string(ln.label, lLoc + ".label") } : {}),
          ...(ln.minZoom !== undefined ? { minZoom: number(ln.minZoom, lLoc + ".minZoom", 1, 16) } : {}),
        };
      }) : undefined;
      const polygons = ov.polygons !== undefined ? list(ov.polygons, loc + ".polygons").map((pg, j) => {
        const pLoc = loc + ".polygons[" + j + "]";
        record(pg, pLoc, ["points", "fill", "stroke", "width", "dash", "opacity", "hatch", "smooth", "label", "minZoom"]);
        const hatch = pg.hatch === undefined ? undefined : string(pg.hatch, pLoc + ".hatch");
        if (hatch) expect(["diag", "cross", "horiz", "vert", "dots"].includes(hatch), pLoc + ".hatch", "invalid hatch " + hatch);
        return {
          points: line(pg.points, pLoc + ".points", 3, true),
          ...(pg.fill !== undefined ? { fill: color(pg.fill, pLoc + ".fill") } : {}),
          ...(pg.stroke !== undefined ? { stroke: color(pg.stroke, pLoc + ".stroke") } : {}),
          ...(pg.width !== undefined ? { width: number(pg.width, pLoc + ".width", 0.2, 16) } : {}),
          ...(pg.dash !== undefined ? { dash: parseDash(pg.dash, pLoc + ".dash") } : {}),
          ...(pg.opacity !== undefined ? { opacity: number(pg.opacity, pLoc + ".opacity", 0.04, 1) } : {}),
          ...(hatch ? { hatch } : {}),
          ...(pg.smooth ? { smooth: boolean(pg.smooth, pLoc + ".smooth") } : {}),
          ...(pg.label !== undefined ? { label: string(pg.label, pLoc + ".label") } : {}),
          ...(pg.minZoom !== undefined ? { minZoom: number(pg.minZoom, pLoc + ".minZoom", 1, 16) } : {}),
        };
      }) : undefined;
      const markers = ov.markers !== undefined ? list(ov.markers, loc + ".markers").map((mk, j) => {
        const mLoc = loc + ".markers[" + j + "]";
        record(mk, mLoc, ["at", "r", "label", "kind", "minZoom"]);
        return {
          at: vertex(mk.at, mLoc + ".at"),
          ...(mk.r !== undefined ? { r: number(mk.r, mLoc + ".r", 1, 40) } : {}),
          ...(mk.label !== undefined ? { label: string(mk.label, mLoc + ".label") } : {}),
          ...(mk.kind !== undefined ? { kind: string(mk.kind, mLoc + ".kind") } : {}),
          ...(mk.minZoom !== undefined ? { minZoom: number(mk.minZoom, mLoc + ".minZoom", 1, 16) } : {}),
        };
      }) : undefined;
      return {
        id,
        label: string(ov.label, loc + ".label"),
        ...(ov.note !== undefined ? { note: string(ov.note, loc + ".note") } : {}),
        defaultOn: ov.defaultOn === undefined ? false : boolean(ov.defaultOn, loc + ".defaultOn"),
        kind,
        ...(ov.color !== undefined ? { color: color(ov.color, loc + ".color") } : {}),
        ...(ov.dash !== undefined ? { dash: parseDash(ov.dash, loc + ".dash") } : {}),
        ...(members ? { [key]: members } : {}),
        ...(scenes ? { labels: { ...ov.labels } } : {}),
        ...(lines?.length ? { lines } : {}),
        ...(polygons?.length ? { polygons } : {}),
        ...(markers?.length ? { markers } : {}),
      };
    });
    for (let i = 0; i < geography.overlays.length; i++) {
      const ov = geography.overlays[i];
      expect(
        Boolean(ov.lines?.length || ov.polygons?.length || ov.markers?.length || ov[targets]?.length || ov.event_ids?.length),
        at + ".overlays[" + i + "]",
        "overlay must define at least one line, polygon, or marker",
      );
    }
  }
  if (Object.hasOwn(g, "sets")) {
    const layers = new Set(geography.overlays?.map((item) => item.id));
    geography.sets = list(g.sets, at + ".sets", 1).map((item, i) => {
      const loc = at + ".sets[" + i + "]";
      record(item, loc, ["id", "label", "note", "layer_ids"]);
      const id = string(item.id, loc + ".id");
      expect(/^[a-z][a-z0-9-]*$/.test(id), loc, "invalid set id " + id);
      const layer_ids = unique(list(item.layer_ids, loc + ".layer_ids", 1).map((ref) => {
        expect(layers.has(ref), loc, "unknown layer " + ref);
        return ref;
      }), loc);
      return { id, label: string(item.label, loc + ".label"), layer_ids,
        ...(item.note !== undefined ? { note: string(item.note, loc + ".note") } : {}) };
    });
    unique(geography.sets.map((s) => s.id), at + ".sets");
  }
  if (Object.hasOwn(g, "lanes")) {
    geography.lanes = list(g.lanes, at + ".lanes").map((item, i) => {
      const loc = at + ".lanes[" + i + "]";
      if (Array.isArray(item)) return { points: line(item, loc, 2, false), kind: "hyperlane", minZoom: 1.5 };
      record(item, loc, ["name", "points", "kind", "minZoom"]);
      const kind = item.kind === undefined ? "hyperlane" : string(item.kind, loc + ".kind");
      expect(["hyperlane", "corridor"].includes(kind), loc + ".kind", "invalid lane kind " + kind);
      return {
        ...(item.name !== undefined ? { name: string(item.name, loc + ".name") } : {}),
        points: line(item.points, loc + ".points", 2, false),
        kind,
        minZoom: item.minZoom === undefined ? (kind === "hyperlane" ? 1.45 : 2.1) : number(item.minZoom, loc + ".minZoom", 1, 16),
      };
    });
  }
  if (Object.hasOwn(g, "climate")) {
    const climate = string(g.climate, at + ".climate");
    expect(["north", "south", "bipolar", "none"].includes(climate), at + ".climate", "invalid climate " + climate);
    geography.climate = climate;
  }
  if (Object.hasOwn(g, "survey")) {
    geography.survey = boolean(g.survey, at + ".survey");
  }
  if (Object.hasOwn(g, "night")) geography.night = boolean(g.night, at + ".night");
  if (Object.hasOwn(g, "march")) geography.march = boolean(g.march, at + ".march");
  if (Object.hasOwn(g, "phases")) geography.phases = boolean(g.phases, at + ".phases");
  if (Object.hasOwn(g, "polar")) {
    geography.polar = boolean(g.polar, at + ".polar");
  }
  if (!timeline && Object.hasOwn(g, "scale")) {
    record(g.scale, at + ".scale", ["label", "units", "width"]);
    geography.scale = {
      label: string(g.scale.label, at + ".scale.label"),
      ...(Object.hasOwn(g.scale, "units") ? { units: string(g.scale.units, at + ".scale.units") } : {}),
      ...(Object.hasOwn(g.scale, "width") ? { width: number(g.scale.width, at + ".scale.width", 10, 400) } : {}),
    };
  }
  for (const key of ["compass", "cartouche", "core"])
    if (Object.hasOwn(g, key) || (key === "core" && stars)) geography[key] = vertex(g[key], at + "." + key, key === "core");
  for (const key of ["boundaries", "arms"])
    if (Object.hasOwn(g, key) || (key === "arms" && stars)) {
      geography[key] = list(g[key] ?? [], at + "." + key).map((v, i) =>
        line(v, at + "." + key + "[" + i + "]"),
      );
    }
  if (Object.hasOwn(g, "orbits")) {
    geography.orbits = list(g.orbits, at + ".orbits").map((item, i) => {
      const loc = at + ".orbits[" + i + "]";
      if (typeof item === "number") {
        const r = number(item, loc, 1, 2400);
        return { center: geography.core, rx: r, ry: r, kind: "planet" };
      }
      record(item, loc, ["center", "r", "rx", "ry", "angle", "name", "kind", "minZoom"]);
      const center = Object.hasOwn(item, "center") ? vertex(item.center, loc + ".center", true) : geography.core;
      let rx, ry;
      if (Object.hasOwn(item, "r")) {
        rx = ry = number(item.r, loc + ".r", 1, 2400);
      } else {
        rx = number(item.rx, loc + ".rx", 1, 2400);
        ry = number(item.ry, loc + ".ry", 1, 2400);
      }
      const kind = item.kind === undefined ? "planet" : string(item.kind, loc + ".kind");
      expect(["planet", "moon", "zone"].includes(kind), loc + ".kind", "invalid orbit kind " + kind);
      const angle = item.angle === undefined ? 0 : number(item.angle, loc + ".angle", -180, 180);
      const minZoom = item.minZoom === undefined ? 1 : number(item.minZoom, loc + ".minZoom", 1, 16);
      return {
        center,
        rx,
        ry,
        ...(angle !== 0 ? { angle } : {}),
        kind,
        ...(minZoom !== 1 ? { minZoom } : {}),
        ...(item.name !== undefined ? { name: string(item.name, loc + ".name") } : {}),
      };
    });
  }
  if (Object.hasOwn(g, "belts")) {
    geography.belts = list(g.belts, at + ".belts").map((item, i) => {
      const loc = at + ".belts[" + i + "]";
      record(item, loc, ["center", "inner", "outer", "aspect", "angle", "density", "name"]);
      const center = Object.hasOwn(item, "center") ? vertex(item.center, loc + ".center", true) : geography.core;
      const inner = number(item.inner, loc + ".inner", 1, 2400);
      const outer = number(item.outer, loc + ".outer", inner + 1, 2500);
      const angle = item.angle === undefined ? 0 : number(item.angle, loc + ".angle", -180, 180);
      return {
        center,
        inner,
        outer,
        aspect: item.aspect === undefined ? 1 : number(item.aspect, loc + ".aspect", 0.15, 4),
        ...(angle !== 0 ? { angle } : {}),
        density: item.density === undefined ? 1 : number(item.density, loc + ".density", 0.1, 4),
        ...(item.name !== undefined ? { name: string(item.name, loc + ".name") } : {}),
      };
    });
  }
  if (Object.hasOwn(g, "bodies")) {
    const bodyKinds = ["star", "terrestrial", "gas", "ringed", "ice", "moon", "dwarf"];
    geography.bodies = list(g.bodies, at + ".bodies").map((item, i) => {
      const loc = at + ".bodies[" + i + "]";
      record(item, loc, ["at", "r", "kind", "tint", "rings", "name"]);
      const atPt = vertex(item.at, loc + ".at", true);
      const r = number(item.r, loc + ".r", 1, 180);
      const kind = item.kind === undefined ? "terrestrial" : string(item.kind, loc + ".kind");
      expect(bodyKinds.includes(kind), loc + ".kind", "invalid body kind " + kind);
      let rings;
      if (Object.hasOwn(item, "rings")) {
        record(item.rings, loc + ".rings", ["rx", "ry", "angle"]);
        rings = {
          rx: number(item.rings.rx, loc + ".rings.rx", r * 1.1, 360),
          ry: number(item.rings.ry, loc + ".rings.ry", 1, 180),
          angle: item.rings.angle === undefined ? -16 : number(item.rings.angle, loc + ".rings.angle", -180, 180),
        };
      }
      return {
        at: atPt,
        r,
        kind,
        ...(item.tint !== undefined ? { tint: color(item.tint, loc + ".tint") } : {}),
        ...(rings ? { rings } : {}),
        ...(item.name !== undefined ? { name: string(item.name, loc + ".name") } : {}),
      };
    });
  }
  if (Object.hasOwn(g, "horizon")) {
    geography.horizon = number(g.horizon, at + ".horizon", 0, HEIGHT);
  }
  if (elevation && Object.hasOwn(g, "axis")) {
    const loc = at + ".axis";
    record(g.axis, loc, ["x", "top", "bottom", "label", "ticks"]);
    const ax = number(g.axis.x, loc + ".x", 10, WIDTH - 10);
    const top = number(g.axis.top, loc + ".top", 10, HEIGHT - 20);
    const bottom = number(g.axis.bottom, loc + ".bottom", top + 10, HEIGHT - 10);
    const ticks = Object.hasOwn(g.axis, "ticks")
      ? list(g.axis.ticks, loc + ".ticks").map((t, i) => {
          const tLoc = loc + ".ticks[" + i + "]";
          record(t, tLoc, ["y", "label"]);
          return { y: number(t.y, tLoc + ".y", 0, HEIGHT), label: string(t.label, tLoc + ".label") };
        })
      : [];
    geography.axis = {
      x: ax,
      top,
      bottom,
      ticks,
      ...(g.axis.label !== undefined ? { label: string(g.axis.label, loc + ".label") } : {}),
    };
  }
  function parseAnnotations(arr, loc) {
    const annKinds = ["note", "paradox", "warning", "era"];
    return list(arr, loc).map((item, i) => {
      const aLoc = loc + "[" + i + "]";
      record(item, aLoc, ["at", "text", "title", "kind", "width", "minZoom"]);
      const kind = item.kind === undefined ? "note" : string(item.kind, aLoc + ".kind");
      expect(annKinds.includes(kind), aLoc + ".kind", "invalid annotation kind " + kind);
      const minZoom = item.minZoom === undefined ? 1 : number(item.minZoom, aLoc + ".minZoom", 1, 16);
      return {
        at: vertex(item.at, aLoc + ".at"),
        text: string(item.text, aLoc + ".text"),
        ...(item.title !== undefined ? { title: string(item.title, aLoc + ".title") } : {}),
        kind,
        ...(item.width !== undefined ? { width: number(item.width, aLoc + ".width", 60, 600) } : {}),
        ...(minZoom !== 1 ? { minZoom } : {}),
      };
    });
  }
  if (genealogy) {
    if (Object.hasOwn(g, "subtitle")) geography.subtitle = string(g.subtitle, at + ".subtitle");
    // How the whole tree is composed. The rings of a fan are [x, y, across, down] about its middle.
    if (Object.hasOwn(g, "form")) {
      const loc = at + ".form", c = record(g.form, loc, ["kind", "rings"]);
      expect(["bands", "facing", "fan"].includes(c.kind), loc + ".kind", "expected bands, facing or fan");
      geography.form = { kind: c.kind, ...(c.rings && { rings: list(c.rings, loc + ".rings").map((r, i) => {
        const here = loc + ".rings[" + i + "]";
        list(r, here, 4, 4);
        return [...vertex(r.slice(0, 2), here), number(r[2], here + "[2]", 20, WIDTH), number(r[3], here + "[3]", 20, WIDTH)];
      }) }) };
    }
    if (Object.hasOwn(g, "vignettes")) {
      geography.vignettes = list(g.vignettes, at + ".vignettes").map((v, i) => {
        const loc = at + ".vignettes[" + i + "]";
        record(v, loc, ["name", "note", "locator", "refs", "marks"]);
        const marks = list(v.marks, loc + ".marks", 1).map((m, j) => {
          const here = loc + ".marks[" + j + "]";
          const text = Object.hasOwn(m, "text");
          record(m, here, text ? ["text", "at", "size", "italic", "spacing", "fill"] : ["path", "fill", "stroke", "weight", "dash"]);
          const paint = (ink, key) => ["pen", "paper", "trim", "card"].includes(ink) ? ink : color(ink, here + key);
          const fill = m.fill !== undefined ? paint(m.fill, ".fill") : undefined;
          if (text) return {
            text: string(m.text, here + ".text"), at: vertex(m.at, here + ".at"), size: number(m.size, here + ".size", 11, 48),
            ...(fill && { fill }), ...(m.italic !== undefined && { italic: boolean(m.italic, here + ".italic") }),
            ...(m.spacing !== undefined && { spacing: number(m.spacing, here + ".spacing", 0, 8) }),
          };
          const shape = outline(string(m.path, here + ".path"));
          expect(shape, here + ".path", "expected a board outline starting with M");
          for (const run of shape.runs) for (const p of run) point(p, here + ".path");
          expect(fill || m.stroke, here, "a path needs fill or stroke");
          return {
            path: shape.d, ...(fill && { fill }), ...(m.stroke !== undefined && { stroke: paint(m.stroke, ".stroke") }),
            ...(m.weight !== undefined && { weight: number(m.weight, here + ".weight", 0.2, 12) }),
            ...(m.dash !== undefined && { dash: list(m.dash, here + ".dash", 2, 2).map(n => number(n, here + ".dash", 0.1, 30)) }),
          };
        });
        return {
          name: string(v.name, loc + ".name"), note: string(v.note, loc + ".note"), locator: string(v.locator, loc + ".locator"),
          refs: referenceIndices(v, loc, geography.sources, true), marks,
        };
      });
    }
    const bandKinds = ["world", "house", "era", "realm", "generation", "program"];
    const nodeKinds = ["person", "god", "composite", "clone", "ai", "lineage", "paradox", "animal", "artifact"];
    if (spec.standard === 4) nodeKinds.push("group");
    const nodeStatuses = ["canonical", "inferred", "disputed", "erased"];
    const unionKinds = ["marriage", "liaison", "breeding", "secret", "incest", "crossworld"];
    const edgeKinds = [
      "parent",
      "biological",
      "adoptive",
      "foster",
      "marriage",
      "liaison",
      "secret-parent",
      "eugenics",
      "clone",
      "reclone",
      "memory-transfer",
      "blood-imprint",
      "doppelganger",
      "counterpart",
      "oath",
      "patronage",
      "professed",
      "command",
      "service",
      "office",
      "membership",
      "alliance",
      "betrayal",
      "enmity",
      "killing",
      "dealing",
      "rescue",
      "disguise",
      "sibling",
      "worship",
      "succession",
      "rebirth",
      "composite",
      "possession",
      "reincarnation",
      "identity",
      "substitution",
      "ancestor",
      "kin",
      "bond",
      "time-loop",
      "bootstrap",
      "world-split",
      "divine",
      "creation",
      "recursive-liaison",
    ];
    const certainties = ["canonical", "inferred", "disputed", "false-belief"];
    const houseIds = new Set();
    if (Object.hasOwn(g, "keyLabels")) {
      const loc = at + ".keyLabels";
      record(g.keyLabels, loc, [...new Set([...edgeKinds, ...unionKinds])]);
      geography.keyLabels = Object.fromEntries(
        Object.entries(g.keyLabels).map(([kind, label]) => [kind, string(label, loc + "." + kind)]),
      );
    }
    if (Object.hasOwn(g, "keyArrows")) geography.keyArrows = boolean(g.keyArrows, at + ".keyArrows");
    if (Object.hasOwn(g, "houses")) {
      geography.houses = list(g.houses, at + ".houses").map((item, i) => {
        const loc = at + ".houses[" + i + "]";
        record(item, loc, ["id", "name", "color", "badge", "note"]);
        const id = string(item.id, loc + ".id");
        expect(!houseIds.has(id), loc + ".id", "duplicate house id " + id);
        houseIds.add(id);
        return {
          id,
          name: string(item.name, loc + ".name"),
          ...(item.color !== undefined ? { color: color(item.color, loc + ".color") } : {}),
          ...(item.badge !== undefined ? { badge: string(item.badge, loc + ".badge") } : {}),
          ...(item.note !== undefined ? { note: string(item.note, loc + ".note") } : {}),
        };
      });
    }
    const bandIds = new Set();
    if (Object.hasOwn(g, "bands")) {
      geography.bands = list(g.bands, at + ".bands").map((item, i) => {
        const loc = at + ".bands[" + i + "]";
        record(item, loc, ["id", "label", "x", "y", "w", "h", "left", "right", "top", "bottom", "kind", "tint", ...(spec.standard === 4 ? ["bounded", "faction"] : [])]);
        const left =
          item.left !== undefined
            ? number(item.left, loc + ".left", 0, WIDTH - 1)
            : item.x !== undefined
              ? number(item.x, loc + ".x", 0, WIDTH - 1)
              : 14;
        const right =
          item.right !== undefined
            ? number(item.right, loc + ".right", left + 1, WIDTH)
            : item.w !== undefined
              ? number(left + number(item.w, loc + ".w", 1, WIDTH - left), loc + ".w", left + 1, WIDTH)
              : WIDTH - 14;
        const top =
          item.top !== undefined
            ? number(item.top, loc + ".top", 0, HEIGHT - 1)
            : item.y !== undefined
              ? number(item.y, loc + ".y", 0, HEIGHT - 1)
              : 14;
        const bottom =
          item.bottom !== undefined
            ? number(item.bottom, loc + ".bottom", top + 1, HEIGHT)
            : item.h !== undefined
              ? number(top + number(item.h, loc + ".h", 1, HEIGHT - top), loc + ".h", top + 1, HEIGHT)
              : HEIGHT - 14;
        const kind = item.kind === undefined ? "house" : string(item.kind, loc + ".kind");
        expect(bandKinds.includes(kind), loc + ".kind", "invalid band kind " + kind);
        const bid = item.id !== undefined ? string(item.id, loc + ".id") : undefined;
        if (bid !== undefined) bandIds.add(bid);
        return {
          ...(bid !== undefined ? { id: bid } : {}),
          label: string(item.label, loc + ".label"),
          left,
          right,
          top,
          bottom,
          kind,
          ...(item.bounded !== undefined ? { bounded: boolean(item.bounded, loc + ".bounded") } : {}),
          ...(item.faction !== undefined ? { faction: string(item.faction, loc + ".faction") } : {}),
          ...(item.tint !== undefined ? { tint: color(item.tint, loc + ".tint") } : {}),
        };
      });
    }
    const nodeIds = new Set();
    const nodeCoords = new Map();
    const routeNamesUsed = new Set();
    geography.nodes = list(g.nodes ?? [], at + ".nodes").map((item, i) => {
      const loc = at + ".nodes[" + i + "]";
      record(item, loc, [
        "id",
        "name",
        "at",
        "kind",
        "house",
        "world",
        "dates",
        "epithet",
        "aliases",
        "forms",
        "routeNames",
        "locator",
        "era",
        "status",
        "capsule",
        "solid",
        "size",
        "major",
        "minZoom",
        "w",
        "h",
        "note",
        "refs",
        "generation",
        "eraOrder",
        "eraSpan",
        "eraOrders",
        "faction",
        "activeForms",
        ...TAGS,
      ]);
      const id = string(item.id, loc + ".id");
      expect(!nodeIds.has(id), loc + ".id", "duplicate node id " + id);
      nodeIds.add(id);
      const pt = vertex(item.at, loc + ".at");
      nodeCoords.set(id, pt);
      const kind = item.kind === undefined ? "person" : string(item.kind, loc + ".kind");
      expect(nodeKinds.includes(kind), loc + ".kind", "invalid node kind " + kind);
      const status = item.status === undefined ? "canonical" : string(item.status, loc + ".status");
      expect(nodeStatuses.includes(status), loc + ".status", "invalid node status " + status);
      if (item.house !== undefined && houseIds.size) {
        expect(houseIds.has(string(item.house, loc + ".house")), loc + ".house", "unknown house " + item.house);
      }
      const minZoom = item.minZoom === undefined ? 1 : number(item.minZoom, loc + ".minZoom", 1, 16);
      const aliases =
        item.aliases !== undefined
          ? list(item.aliases, loc + ".aliases").map((a, j) => string(a, loc + ".aliases[" + j + "]"))
          : undefined;
      const refs = referenceIndices(item, loc, geography.sources);
      const routeNames = list(item.routeNames ?? [], loc + ".routeNames").map((value, j) => {
        const field = loc + ".routeNames[" + j + "]";
        const name = string(value, field);
        expect(!routeNamesUsed.has(name), field, "ambiguous route name " + name);
        routeNamesUsed.add(name);
        return name;
      });
      const forms = list(item.forms ?? [], loc + ".forms").map((form, j) => {
        const here = loc + ".forms[" + j + "]";
        record(form, here, ["name", "kind", "context", "certainty", "refs", "era", "eraOrder", "told"]);
        const kinds = ["name", "alias", "title", "disguise", "transformation", "incarnation", "identity"];
        expect(kinds.includes(form.kind), here + ".kind", "invalid form kind");
        const certainty = form.certainty ?? "canonical";
        expect(["canonical", "inferred", "disputed"].includes(certainty), here + ".certainty", "invalid certainty");
        const sources = referenceIndices(form, here, geography.sources);
        expect(sources.length || refs.length, here + ".refs", "cite this form or its node");
        let formEraOrder;
        if (form.eraOrder !== undefined) {
          formEraOrder = number(form.eraOrder, here + ".eraOrder", 0, 64);
          expect(Number.isInteger(formEraOrder), here + ".eraOrder", "expected an integer");
        }
        return {
          name: string(form.name, here + ".name"),
          kind: form.kind,
          context: string(form.context, here + ".context"),
          ...(certainty !== "canonical" ? { certainty } : {}),
          ...(sources.length ? { refs: sources } : {}),
          ...(form.era !== undefined ? { era: string(form.era, here + ".era") } : {}),
          ...(formEraOrder !== undefined ? { eraOrder: formEraOrder } : {}),
          ...(form.told !== undefined ? { told: told(form.told, here + ".told") } : {}),
        };
      });
      let generation;
      if (item.generation !== undefined) {
        generation = number(item.generation, loc + ".generation", -20, 50);
        expect(Number.isInteger(generation), loc + ".generation", "expected an integer");
      }
      let eraOrder;
      if (item.eraOrder !== undefined) {
        eraOrder = number(item.eraOrder, loc + ".eraOrder", 0, 64);
        expect(Number.isInteger(eraOrder), loc + ".eraOrder", "expected an integer");
      }
      let eraSpan;
      if (item.eraSpan !== undefined) {
        list(item.eraSpan, loc + ".eraSpan", 2, 2);
        const es0 = number(item.eraSpan[0], loc + ".eraSpan[0]", 0, 64);
        const es1 = number(item.eraSpan[1], loc + ".eraSpan[1]", 0, 64);
        expect(Number.isInteger(es0), loc + ".eraSpan[0]", "expected an integer");
        expect(Number.isInteger(es1), loc + ".eraSpan[1]", "expected an integer");
        expect(es1 >= es0, loc + ".eraSpan", "expected eraSpan[1] >= eraSpan[0]");
        eraSpan = [es0, es1];
      }
      let eraOrders;
      if (item.eraOrders !== undefined) {
        eraOrders = unique(
          list(item.eraOrders, loc + ".eraOrders", 1).map((v, j) => {
            const eo = number(v, loc + ".eraOrders[" + j + "]", 0, 64);
            expect(Number.isInteger(eo), loc + ".eraOrders[" + j + "]", "expected an integer");
            return eo;
          }),
          loc + ".eraOrders",
        );
      }
      let activeForms;
      if (item.activeForms !== undefined) {
        const rawAf = record(item.activeForms, loc + ".activeForms");
        activeForms = {};
        for (const [k, val] of Object.entries(rawAf)) {
          const afLoc = loc + ".activeForms." + k;
          if (typeof val === "number") {
            expect(Number.isInteger(val) && val >= 0 && val < forms.length, afLoc, "activeForms index out of range");
            activeForms[k] = val;
          } else {
            activeForms[k] = string(val, afLoc);
          }
        }
      }
      return {
        id,
        name: string(item.name, loc + ".name"),
        at: pt,
        kind,
        status,
        ...(item.house !== undefined ? { house: string(item.house, loc + ".house") } : {}),
        ...(item.world !== undefined ? { world: string(item.world, loc + ".world") } : {}),
        ...(item.dates !== undefined ? { dates: string(item.dates, loc + ".dates") } : {}),
        ...(item.epithet !== undefined ? { epithet: string(item.epithet, loc + ".epithet") } : {}),
        ...(aliases && aliases.length ? { aliases } : {}),
        ...(forms.length ? { forms } : {}),
        ...(routeNames.length ? { routeNames } : {}),
        ...(item.locator !== undefined ? { locator: string(item.locator, loc + ".locator") } : {}),
        ...(item.era !== undefined ? { era: string(item.era, loc + ".era") } : {}),
        ...(item.solid !== undefined ? { solid: boolean(item.solid, loc + ".solid") } : {}),
        ...(item.size !== undefined ? { size: number(item.size, loc + ".size", 11, spec.standard === 4 ? 32 : 18) } : {}),
        ...(item.capsule !== undefined ? { capsule: string(item.capsule, loc + ".capsule") } : {}),
        ...(item.major ? { major: boolean(item.major, loc + ".major") } : {}),
        ...(minZoom !== 1 ? { minZoom } : {}),
        ...(item.w !== undefined ? { w: number(item.w, loc + ".w", 48, 320) } : {}),
        ...(item.h !== undefined ? { h: number(item.h, loc + ".h", 20, 120) } : {}),
        ...(item.note !== undefined ? { note: string(item.note, loc + ".note") } : {}),
        ...(refs.length ? { refs } : {}),
        ...(generation !== undefined ? { generation } : {}),
        ...(eraOrder !== undefined ? { eraOrder } : {}),
        ...(eraSpan ? { eraSpan } : {}),
        ...(eraOrders ? { eraOrders } : {}),
        ...(item.faction !== undefined ? { faction: string(item.faction, loc + ".faction") } : {}),
        ...(activeForms ? { activeForms } : {}),
        ...recordTags(item, loc),
      };
    });
    if (Object.hasOwn(g, "unions")) {
      geography.unions = list(g.unions, at + ".unions").map((item, i) => {
        const loc = at + ".unions[" + i + "]";
        record(item, loc, ["id", "partners", "at", "kind", "dates", "label", "children", "certainty", "busY", "drops", "legs", "pinLabel", "note", "color", "weight", "bridge", ...CLAIM]);
        const partners = list(item.partners, loc + ".partners", 2).map((pid, j) => {
          const s = string(pid, loc + ".partners[" + j + "]");
          expect(nodeIds.has(s), loc + ".partners[" + j + "]", "unknown partner node " + s);
          return s;
        });
        const kind = item.kind === undefined ? "marriage" : string(item.kind, loc + ".kind");
        expect(unionKinds.includes(kind), loc + ".kind", "invalid union kind " + kind);
        const certainty = item.certainty === undefined ? "canonical" : string(item.certainty, loc + ".certainty");
        expect(certainties.includes(certainty), loc + ".certainty", "invalid certainty " + certainty);
        const children =
          item.children !== undefined
            ? list(item.children, loc + ".children").map((cid, j) => {
                const s = string(cid, loc + ".children[" + j + "]");
                expect(nodeIds.has(s), loc + ".children[" + j + "]", "unknown child node " + s);
                return s;
              })
            : [];
        let atPt;
        if (Object.hasOwn(item, "at")) {
          atPt = vertex(item.at, loc + ".at");
        } else {
          let sx = 0,
            sy = 0;
          for (const pid of partners) {
            const p = nodeCoords.get(pid);
            sx += p[0];
            sy += p[1];
          }
          atPt = [Math.round((sx / partners.length) * 10) / 10, Math.round((sy / partners.length) * 10) / 10];
        }
        return {
          ...(item.id !== undefined ? { id: string(item.id, loc + ".id") } : {}),
          partners,
          at: atPt,
          kind,
          certainty,
          ...(item.dates !== undefined ? { dates: string(item.dates, loc + ".dates") } : {}),
          ...(item.label !== undefined ? { label: string(item.label, loc + ".label") } : {}),
          ...(children.length ? { children } : {}),
          ...(item.color !== undefined ? { color: color(item.color, loc + ".color") } : {}),
          ...(item.weight !== undefined ? { weight: number(item.weight, loc + ".weight", 1, 8) } : {}),
          ...(item.bridge !== undefined ? { bridge: boolean(item.bridge, loc + ".bridge") } : {}),
          ...(item.busY !== undefined ? { busY: number(item.busY, loc + ".busY", 0, HEIGHT) } : {}),
          // The bends of the line to each child, and of the line from each partner, in the order they are listed.
          ...(item.drops !== undefined ? { drops: list(item.drops, loc + ".drops", children.length, children.length).map((d, j) => line(d, loc + ".drops[" + j + "]", 1, false)) } : {}),
          ...(item.legs !== undefined ? { legs: list(item.legs, loc + ".legs", partners.length, partners.length).map((d, j) => line(d, loc + ".legs[" + j + "]", 1, false)) } : {}),
          ...(item.pinLabel ? { pinLabel: boolean(item.pinLabel, loc + ".pinLabel") } : {}),
          ...(item.note !== undefined ? { note: string(item.note, loc + ".note") } : {}),
          ...claimTags(item, loc, geography.sources),
        };
      });
    }
    if (Object.hasOwn(g, "edges")) {
      geography.edges = list(g.edges, at + ".edges").map((item, i) => {
        const loc = at + ".edges[" + i + "]";
        record(item, loc, ["from", "to", "kind", "label", "via", "certainty", "curve", "minZoom", "pinLabel", "layer", "crossRow", "dotted", "note", ...CLAIM, ...(spec.standard === 4 ? ["id"] : [])]);
        const from = string(item.from, loc + ".from");
        const to = string(item.to, loc + ".to");
        expect(nodeIds.has(from), loc + ".from", "unknown node " + from);
        expect(nodeIds.has(to), loc + ".to", "unknown node " + to);
        const kind = item.kind === undefined ? "parent" : string(item.kind, loc + ".kind");
        expect(edgeKinds.includes(kind), loc + ".kind", "invalid edge kind " + kind);
        const certainty = item.certainty === undefined ? "canonical" : string(item.certainty, loc + ".certainty");
        expect(certainties.includes(certainty), loc + ".certainty", "invalid certainty " + certainty);
        const minZoom = item.minZoom === undefined ? 1 : number(item.minZoom, loc + ".minZoom", 1, 16);
        return {
          ...(item.id !== undefined ? { id: string(item.id, loc + ".id") } : {}),
          from,
          to,
          kind,
          certainty,
          ...(item.label !== undefined ? { label: string(item.label, loc + ".label") } : {}),
          ...(item.via !== undefined ? { via: line(item.via, loc + ".via", 1, false) } : {}),
          ...(item.curve !== undefined ? { curve: number(item.curve, loc + ".curve", -400, 400) } : {}),
          ...(minZoom !== 1 ? { minZoom } : {}),
          ...(item.pinLabel ? { pinLabel: boolean(item.pinLabel, loc + ".pinLabel") } : {}),
          ...(item.layer !== undefined
            ? (() => {
                const lyr = string(item.layer, loc + ".layer");
                expect(lyr === "structural" || lyr === "overlay", loc + ".layer", "invalid edge layer " + lyr);
                return { layer: lyr };
              })()
            : {}),
          ...(item.dotted !== undefined ? { dotted: boolean(item.dotted, loc + ".dotted") } : {}),
          ...(item.crossRow ? { crossRow: boolean(item.crossRow, loc + ".crossRow") } : {}),
          ...(item.note !== undefined ? { note: string(item.note, loc + ".note") } : {}),
          ...claimTags(item, loc, geography.sources),
        };
      });
    }
    if (Object.hasOwn(g, "annotations")) {
      geography.annotations = parseAnnotations(g.annotations, at + ".annotations");
    }
    if (Object.hasOwn(g, "dynamic")) {
      const loc = at + ".dynamic";
      const dynSlugRe = /^[a-z0-9][a-z0-9_-]*$/i;
      const genLenses = ["all", "blood", "political", "ontological"];
      const genModes = ["atlas", "panel", "cone", "era"];
      const genDirs = ["both", "ancestors", "descendants"];
      const genEraModes = ["cohort", "cumulative", "progressive"];
      record(g.dynamic, loc, ["eras", "lenses", "presets"]);
      const eraIdSet = new Set();
      const eraOrderSet = new Set();
      const eras =
        g.dynamic.eras !== undefined
          ? list(g.dynamic.eras, loc + ".eras", 1).map((er, i) => {
              const eLoc = loc + ".eras[" + i + "]";
              record(er, eLoc, ["id", "label", "order", "shortLabel", "dates", "note"]);
              const id = string(er.id, eLoc + ".id");
              expect(dynSlugRe.test(id), eLoc + ".id", "invalid era id " + id);
              expect(!eraIdSet.has(id), eLoc + ".id", "duplicate era id " + id);
              eraIdSet.add(id);
              const order = number(er.order, eLoc + ".order", 0, 64);
              expect(Number.isInteger(order), eLoc + ".order", "expected an integer");
              expect(!eraOrderSet.has(order), eLoc + ".order", "duplicate era order " + order);
              eraOrderSet.add(order);
              return {
                id,
                label: string(er.label, eLoc + ".label"),
                order,
                ...(er.shortLabel !== undefined ? { shortLabel: string(er.shortLabel, eLoc + ".shortLabel") } : {}),
                ...(er.dates !== undefined ? { dates: string(er.dates, eLoc + ".dates") } : {}),
                ...(er.note !== undefined ? { note: string(er.note, eLoc + ".note") } : {}),
              };
            })
          : undefined;
      const lenses =
        g.dynamic.lenses !== undefined
          ? unique(
              list(g.dynamic.lenses, loc + ".lenses", 1).map((l, i) => {
                const s = string(l, loc + ".lenses[" + i + "]");
                expect(genLenses.includes(s), loc + ".lenses[" + i + "]", "invalid genealogy lens " + s);
                return s;
              }),
              loc + ".lenses",
            )
          : undefined;
      const presetIdSet = new Set();
      const presets =
        g.dynamic.presets !== undefined
          ? list(g.dynamic.presets, loc + ".presets", 1).map((pr, i) => {
              const pLoc = loc + ".presets[" + i + "]";
              record(pr, pLoc, [
                "id",
                "label",
                "note",
                "mode",
                "panelId",
                "focusId",
                "direction",
                "depth",
                "edgeLens",
                "eraIndex",
                "era",
                "eraMode",
                "eraScope",
                "showForms",
                "includeSiblings",
                "dissolveErased",
              ]);
              const id = string(pr.id, pLoc + ".id");
              expect(dynSlugRe.test(id), pLoc + ".id", "invalid preset id " + id);
              expect(!presetIdSet.has(id), pLoc + ".id", "duplicate preset id " + id);
              presetIdSet.add(id);
              let mode;
              if (pr.mode !== undefined) {
                mode = string(pr.mode, pLoc + ".mode");
                expect(genModes.includes(mode), pLoc + ".mode", "invalid genealogy mode " + mode);
              }
              let panelId;
              if (pr.panelId !== undefined) {
                panelId = string(pr.panelId, pLoc + ".panelId");
                if (bandIds.size) expect(bandIds.has(panelId), pLoc + ".panelId", "unknown panel " + panelId);
              }
              let focusId;
              if (pr.focusId !== undefined) {
                focusId = string(pr.focusId, pLoc + ".focusId");
                expect(nodeIds.has(focusId), pLoc + ".focusId", "unknown focus node " + focusId);
              }
              let direction;
              if (pr.direction !== undefined) {
                direction = string(pr.direction, pLoc + ".direction");
                expect(genDirs.includes(direction), pLoc + ".direction", "invalid cone direction " + direction);
              }
              let depth;
              if (pr.depth !== undefined) {
                depth = number(pr.depth, pLoc + ".depth", 1, 4);
                expect(Number.isInteger(depth), pLoc + ".depth", "expected an integer");
              }
              let edgeLens;
              if (pr.edgeLens !== undefined) {
                edgeLens = string(pr.edgeLens, pLoc + ".edgeLens");
                expect(genLenses.includes(edgeLens), pLoc + ".edgeLens", "invalid edgeLens " + edgeLens);
              }
              let eraIndex;
              if (pr.eraIndex !== undefined) {
                eraIndex = number(pr.eraIndex, pLoc + ".eraIndex", 0, 64);
                expect(Number.isInteger(eraIndex), pLoc + ".eraIndex", "expected an integer");
                if (eras) expect(eraIndex < eras.length, pLoc + ".eraIndex", "eraIndex out of range");
              }
              let era;
              if (pr.era !== undefined) {
                era = string(pr.era, pLoc + ".era");
                if (eras) expect(eraIdSet.has(era), pLoc + ".era", "unknown era " + era);
              }
              let eraMode;
              if (pr.eraMode !== undefined) {
                eraMode = string(pr.eraMode, pLoc + ".eraMode");
                expect(genEraModes.includes(eraMode), pLoc + ".eraMode", "invalid eraMode " + eraMode);
              }
              let eraScope;
              if (pr.eraScope !== undefined) {
                eraScope = string(pr.eraScope, pLoc + ".eraScope");
                expect(genEraModes.includes(eraScope), pLoc + ".eraScope", "invalid eraScope " + eraScope);
              }
              return {
                id,
                label: string(pr.label, pLoc + ".label"),
                ...(pr.note !== undefined ? { note: string(pr.note, pLoc + ".note") } : {}),
                ...(mode !== undefined ? { mode } : {}),
                ...(panelId !== undefined ? { panelId } : {}),
                ...(focusId !== undefined ? { focusId } : {}),
                ...(direction !== undefined ? { direction } : {}),
                ...(depth !== undefined ? { depth } : {}),
                ...(edgeLens !== undefined ? { edgeLens } : {}),
                ...(eraIndex !== undefined ? { eraIndex } : {}),
                ...(era !== undefined ? { era } : {}),
                ...(eraMode !== undefined ? { eraMode } : {}),
                ...(eraScope !== undefined ? { eraScope } : {}),
                ...(pr.showForms !== undefined ? { showForms: boolean(pr.showForms, pLoc + ".showForms") } : {}),
                ...(pr.includeSiblings !== undefined ? { includeSiblings: boolean(pr.includeSiblings, pLoc + ".includeSiblings") } : {}),
                ...(pr.dissolveErased !== undefined ? { dissolveErased: boolean(pr.dissolveErased, pLoc + ".dissolveErased") } : {}),
              };
            })
          : undefined;
      if (eras) {
        const eraOrderStrSet = new Set([...eraOrderSet].map(String));
        for (let i = 0; i < geography.nodes.length; i++) {
          const n = geography.nodes[i];
          if (n.activeForms) {
            for (const k of Object.keys(n.activeForms)) {
              expect(
                eraOrderStrSet.has(k) || eraIdSet.has(k),
                at + ".nodes[" + i + "].activeForms." + k,
                "unknown era key " + k,
              );
            }
          }
        }
      }
      geography.dynamic = {
        ...(eras ? { eras } : {}),
        ...(lenses ? { lenses } : {}),
        ...(presets ? { presets } : {}),
      };
    }
  }
  if (timeline) {
    const archetypes = ["chronicle", "braid", "clock", "warp", "cycle"];
    const eraKinds = ["era", "cycle", "epoch", "apocalypse", "dilation", "mythic", "contested", "prologue"];
    const trackKinds = ["world", "thread", "faction", "realm", "personal"];
    const spanKinds = ["reign", "war", "voyage", "hibernation", "lifespan", "era", "cycle", "location", "quest", "exile", "dilation"];
    const eventKinds = [
      "milestone",
      "apocalypse",
      "birth",
      "death",
      "jump",
      "convergence",
      "divergence",
      "battle",
      "discovery",
      "revelation",
      "paradox",
    ];
    const linkKinds = [
      "causal",
      "time-jump",
      "time-loop",
      "world-hop",
      "divergence",
      "convergence",
      "retrograde",
      "hibernation",
      "bootstrap",
      "foreshadow",
    ];
    const certainties = ["canonical", "inferred", "disputed"];
    const parseScale = (sc, loc) => {
      record(sc, loc, ["unit", "xLeft", "xRight", "yTop", "yBottom", "breakGap", "segments"]);
      const segments = list(sc.segments, loc + ".segments", 1).map((seg, i) => {
        const sLoc = loc + ".segments[" + i + "]";
        record(seg, sLoc, ["id", "t0", "t1", "weight", "mode", "logKnee", "breakAfter"]);
        const t0 = number(seg.t0, sLoc + ".t0", -1e12, 1e12);
        const t1 = number(seg.t1, sLoc + ".t1", -1e12, 1e12);
        const mode = seg.mode === undefined ? "linear" : string(seg.mode, sLoc + ".mode");
        expect(mode === "linear" || mode === "log", sLoc + ".mode", "invalid scale mode " + mode);
        return {
          ...(seg.id !== undefined ? { id: string(seg.id, sLoc + ".id") } : {}),
          t0,
          t1,
          ...(seg.weight !== undefined ? { weight: number(seg.weight, sLoc + ".weight", 0.01, 100) } : {}),
          mode,
          ...(seg.logKnee !== undefined ? { logKnee: number(seg.logKnee, sLoc + ".logKnee", 0.001, 1e12) } : {}),
          ...(seg.breakAfter ? { breakAfter: boolean(seg.breakAfter, sLoc + ".breakAfter") } : {}),
        };
      });
      return {
        ...(sc.unit !== undefined ? { unit: string(sc.unit, loc + ".unit") } : {}),
        ...(sc.xLeft !== undefined ? { xLeft: number(sc.xLeft, loc + ".xLeft", 0, WIDTH - 20) } : {}),
        ...(sc.xRight !== undefined ? { xRight: number(sc.xRight, loc + ".xRight", 20, WIDTH) } : {}),
        ...(sc.yTop !== undefined ? { yTop: number(sc.yTop, loc + ".yTop", 0, HEIGHT - 20) } : {}),
        ...(sc.yBottom !== undefined ? { yBottom: number(sc.yBottom, loc + ".yBottom", 20, HEIGHT) } : {}),
        ...(sc.breakGap !== undefined ? { breakGap: number(sc.breakGap, loc + ".breakGap", 4, 60) } : {}),
        segments,
      };
    };
    const parseTick = (t, tLoc) => {
      record(t, tLoc, ["x", "t", "y", "segment", "prologue", "label", "sublabel", "major", "break", ...(spec.standard === 4 ? ["refs", "id"] : [])]);
      return {
        ...(t.id !== undefined ? { id: string(t.id, tLoc + ".id") } : {}),
        ...(spec.standard === 4 ? { refs: referenceIndices(t, tLoc, geography.sources, true) } : {}),
        ...(t.x !== undefined ? { x: number(t.x, tLoc + ".x", 0, WIDTH) } : {}),
        ...(t.t !== undefined ? { t: number(t.t, tLoc + ".t", -1e12, 1e12) } : {}),
        ...(t.y !== undefined ? { y: number(t.y, tLoc + ".y", 0, HEIGHT) } : {}),
        ...(t.segment !== undefined ? { segment: string(t.segment, tLoc + ".segment") } : {}),
        ...(t.prologue ? { prologue: boolean(t.prologue, tLoc + ".prologue") } : {}),
        label: string(t.label, tLoc + ".label"),
        ...(t.sublabel !== undefined ? { sublabel: string(t.sublabel, tLoc + ".sublabel") } : {}),
        ...(t.major ? { major: boolean(t.major, tLoc + ".major") } : {}),
        ...(t.break ? { break: boolean(t.break, tLoc + ".break") } : {}),
      };
    };
    const parseBooks = (arr, loc) => list(arr, loc).map((b, j) => string(b, loc + "[" + j + "]"));

    if (Object.hasOwn(g, "calendar")) {
      geography.calendar = string(g.calendar, at + ".calendar");
    }
    if (Object.hasOwn(g, "keyLabels")) {
      const loc = at + ".keyLabels";
      record(g.keyLabels, loc);
      geography.keyLabels = Object.fromEntries(
        Object.entries(g.keyLabels).map(([kind, label]) => [string(kind, loc), string(label, loc + "." + kind)]),
      );
    }
    if (Object.hasOwn(g, "chronology")) {
      const loc = at + ".chronology";
      const info = record(g.chronology, loc, ["basis", "uncertainty", "travel", "refs", "anchor"]);
      let anchor;
      if (info.anchor !== undefined) {
        anchor = string(info.anchor, loc + ".anchor");
        expect(/^[a-z0-9][a-z0-9-]*$/.test(anchor), loc + ".anchor", "invalid anchor " + anchor);
      }
      geography.chronology = {
        basis: string(info.basis, loc + ".basis"),
        uncertainty: string(info.uncertainty, loc + ".uncertainty"),
        ...(info.travel !== undefined ? { travel: string(info.travel, loc + ".travel") } : {}),
        ...(anchor !== undefined ? { anchor } : {}),
        refs: referenceIndices(info, loc, geography.sources, true),
      };
    }
    if (Object.hasOwn(g, "archetype")) {
      const arch = string(g.archetype, at + ".archetype");
      expect(archetypes.includes(arch), at + ".archetype", "invalid timeline archetype " + arch);
      geography.archetype = arch;
    }
    if (Object.hasOwn(g, "autoLayout")) {
      geography.autoLayout = boolean(g.autoLayout, at + ".autoLayout");
    }
    if (Object.hasOwn(g, "scale")) {
      geography.scale = parseScale(g.scale, at + ".scale");
    }
    if (Object.hasOwn(g, "clock")) {
      const loc = at + ".clock";
      record(g.clock, loc, [
        "t0",
        "t1",
        "stepMajor",
        "stepMinor",
        "format",
        "prologue",
        "phases",
        "chimes",
        "dial",
        "unrolledScale",
        "unrolledTicks",
        "windowTol",
      ]);
      const t0 = number(g.clock.t0, loc + ".t0", -1e6, 1e6);
      const t1 = number(g.clock.t1, loc + ".t1", t0 + 1, 1e6);
      let prologue;
      if (g.clock.prologue !== undefined) {
        record(g.clock.prologue, loc + ".prologue", ["label", "dates", "width", "t0", "t1"]);
        prologue = {
          ...(g.clock.prologue.label !== undefined ? { label: string(g.clock.prologue.label, loc + ".prologue.label") } : {}),
          ...(g.clock.prologue.dates !== undefined ? { dates: string(g.clock.prologue.dates, loc + ".prologue.dates") } : {}),
          ...(g.clock.prologue.width !== undefined ? { width: number(g.clock.prologue.width, loc + ".prologue.width", 60, 240) } : {}),
          ...(g.clock.prologue.t0 !== undefined ? { t0: number(g.clock.prologue.t0, loc + ".prologue.t0", -1e9, 1e9) } : {}),
          ...(g.clock.prologue.t1 !== undefined ? { t1: number(g.clock.prologue.t1, loc + ".prologue.t1", -1e9, 1e9) } : {}),
        };
      }
      const phases = g.clock.phases
        ? list(g.clock.phases, loc + ".phases").map((ph, i) => {
            const pLoc = loc + ".phases[" + i + "]";
            record(ph, pLoc, ["label", "t0", "t1", "tone"]);
            return {
              label: string(ph.label, pLoc + ".label"),
              t0: number(ph.t0, pLoc + ".t0", -1e6, 1e6),
              t1: number(ph.t1, pLoc + ".t1", -1e6, 1e6),
              ...(ph.tone !== undefined ? { tone: string(ph.tone, pLoc + ".tone") } : {}),
            };
          })
        : undefined;
      const chimes = g.clock.chimes
        ? list(g.clock.chimes, loc + ".chimes").map((ch, i) => {
            const cLoc = loc + ".chimes[" + i + "]";
            record(ch, cLoc, ["t", "label", "major"]);
            return {
              t: number(ch.t, cLoc + ".t", -1e6, 1e6),
              ...(ch.label !== undefined ? { label: string(ch.label, cLoc + ".label") } : {}),
              ...(ch.major ? { major: boolean(ch.major, cLoc + ".major") } : {}),
            };
          })
        : undefined;
      let dial;
      if (g.clock.dial !== undefined) {
        const dLoc = loc + ".dial";
        record(g.clock.dial, dLoc, [
          "startAngle",
          "sweep",
          "reverse",
          "startAngleDeg",
          "sweepDeg",
          "innerLabel",
          "secondaryCalendarLabel",
        ]);
        dial = {
          ...(g.clock.dial.startAngle !== undefined ? { startAngle: number(g.clock.dial.startAngle, dLoc + ".startAngle", -360, 360) } : {}),
          ...(g.clock.dial.sweep !== undefined ? { sweep: number(g.clock.dial.sweep, dLoc + ".sweep", 1, 360) } : {}),
          ...(g.clock.dial.reverse !== undefined ? { reverse: boolean(g.clock.dial.reverse, dLoc + ".reverse") } : {}),
          ...(g.clock.dial.startAngleDeg !== undefined ? { startAngleDeg: number(g.clock.dial.startAngleDeg, dLoc + ".startAngleDeg", -360, 360) } : {}),
          ...(g.clock.dial.sweepDeg !== undefined ? { sweepDeg: number(g.clock.dial.sweepDeg, dLoc + ".sweepDeg", 1, 360) } : {}),
          ...(g.clock.dial.innerLabel !== undefined ? { innerLabel: string(g.clock.dial.innerLabel, dLoc + ".innerLabel") } : {}),
          ...(g.clock.dial.secondaryCalendarLabel !== undefined ? { secondaryCalendarLabel: string(g.clock.dial.secondaryCalendarLabel, dLoc + ".secondaryCalendarLabel") } : {}),
        };
      }
      geography.clock = {
        t0,
        t1,
        ...(g.clock.stepMajor !== undefined ? { stepMajor: number(g.clock.stepMajor, loc + ".stepMajor", 1, 1e5) } : {}),
        ...(g.clock.stepMinor !== undefined ? { stepMinor: number(g.clock.stepMinor, loc + ".stepMinor", 1, 1e5) } : {}),
        ...(g.clock.format !== undefined ? { format: string(g.clock.format, loc + ".format") } : {}),
        ...(prologue ? { prologue } : {}),
        ...(phases ? { phases } : {}),
        ...(chimes ? { chimes } : {}),
        ...(dial ? { dial } : {}),
        ...(g.clock.unrolledScale !== undefined ? { unrolledScale: parseScale(g.clock.unrolledScale, loc + ".unrolledScale") } : {}),
        ...(g.clock.unrolledTicks !== undefined ? { unrolledTicks: list(g.clock.unrolledTicks, loc + ".unrolledTicks").map((t, i) => parseTick(t, loc + ".unrolledTicks[" + i + "]")) } : {}),
        ...(g.clock.windowTol !== undefined ? { windowTol: number(g.clock.windowTol, loc + ".windowTol", 0.01, 1e6) } : {}),
      };
    }
    const cycleLoopIds = new Set();
    if (Object.hasOwn(g, "cycle")) {
      const loc = at + ".cycle";
      const cycleLoopKinds = ["bootstrap", "time-loop", "retrograde", "world-chain", "cycle", "causal"];
      record(g.cycle, loc, [
        "period",
        "closedLoop",
        "topChannelHeight",
        "bottomChannelHeight",
        "periodAnchors",
        "loops",
        "causalRoots",
        "harmonicUnit",
      ]);
      const loops =
        g.cycle.loops !== undefined
          ? list(g.cycle.loops, loc + ".loops").map((lp, i) => {
              const lpLoc = loc + ".loops[" + i + "]";
              record(lp, lpLoc, ["id", "label", "eventIds", "linkIds", "closed", "kind", "note"]);
              const id = string(lp.id, lpLoc + ".id");
              expect(!cycleLoopIds.has(id), lpLoc + ".id", "duplicate loop id " + id);
              cycleLoopIds.add(id);
              const evIds = unique(
                list(lp.eventIds, lpLoc + ".eventIds", 1).map((eid, j) => string(eid, lpLoc + ".eventIds[" + j + "]")),
                lpLoc + ".eventIds",
              );
              const linkIds =
                lp.linkIds !== undefined
                  ? unique(
                      list(lp.linkIds, lpLoc + ".linkIds").map((lid, j) => {
                        const f = lpLoc + ".linkIds[" + j + "]";
                        if (typeof lid === "number") {
                          expect(Number.isInteger(lid) && lid >= 0, f, "expected nonnegative integer or nonempty text");
                          return lid;
                        }
                        return string(lid, f);
                      }),
                      lpLoc + ".linkIds",
                    )
                  : undefined;
              let kind;
              if (lp.kind !== undefined) {
                kind = string(lp.kind, lpLoc + ".kind");
                expect(cycleLoopKinds.includes(kind), lpLoc + ".kind", "invalid loop kind " + kind);
              }
              return {
                id,
                label: string(lp.label, lpLoc + ".label"),
                eventIds: evIds,
                ...(linkIds ? { linkIds } : {}),
                ...(lp.closed !== undefined ? { closed: boolean(lp.closed, lpLoc + ".closed") } : {}),
                ...(kind !== undefined ? { kind } : {}),
                ...(lp.note !== undefined ? { note: string(lp.note, lpLoc + ".note") } : {}),
              };
            })
          : undefined;
      const causalRoots =
        g.cycle.causalRoots !== undefined
          ? unique(
              list(g.cycle.causalRoots, loc + ".causalRoots", 1).map((eid, j) => string(eid, loc + ".causalRoots[" + j + "]")),
              loc + ".causalRoots",
            )
          : undefined;
      geography.cycle = {
        ...(g.cycle.period !== undefined ? { period: number(g.cycle.period, loc + ".period", 1, 1e9) } : {}),
        ...(g.cycle.closedLoop ? { closedLoop: boolean(g.cycle.closedLoop, loc + ".closedLoop") } : {}),
        ...(g.cycle.topChannelHeight !== undefined ? { topChannelHeight: number(g.cycle.topChannelHeight, loc + ".topChannelHeight", 40, 220) } : {}),
        ...(g.cycle.bottomChannelHeight !== undefined ? { bottomChannelHeight: number(g.cycle.bottomChannelHeight, loc + ".bottomChannelHeight", 40, 220) } : {}),
        ...(g.cycle.periodAnchors !== undefined ? { periodAnchors: list(g.cycle.periodAnchors, loc + ".periodAnchors").map((v, j) => number(v, loc + ".periodAnchors[" + j + "]", -1e12, 1e12)) } : {}),
        ...(loops ? { loops } : {}),
        ...(causalRoots ? { causalRoots } : {}),
        ...(g.cycle.harmonicUnit !== undefined ? { harmonicUnit: string(g.cycle.harmonicUnit, loc + ".harmonicUnit") } : {}),
      };
    }
    if (Object.hasOwn(g, "warp")) {
      const loc = at + ".warp";
      const warpRoles = ["subjective", "objective", "frame", "realm"];
      record(g.warp, loc, ["mode", "axisA", "axisB", "timelessTrack", "correspondences", "syncAnchors", "readingScale", "storyScale", "storyLabel", "storyTicks"]);
      const mode = string(g.warp.mode, loc + ".mode");
      expect(mode === "dilation" || mode === "narrative", loc + ".mode", "invalid warp mode " + mode);
      const parseWarpAxis = (ax, aLoc) => {
        record(ax, aLoc, ["id", "label", "shortLabel", "unitLabel", "role", "yTop", "yBottom", "scale", "ticks"]);
        let role;
        if (ax.role !== undefined) {
          role = string(ax.role, aLoc + ".role");
          expect(warpRoles.includes(role), aLoc + ".role", "invalid warp axis role " + role);
        }
        return {
          ...(ax.id !== undefined ? { id: string(ax.id, aLoc + ".id") } : {}),
          ...(ax.label !== undefined ? { label: string(ax.label, aLoc + ".label") } : {}),
          ...(ax.shortLabel !== undefined ? { shortLabel: string(ax.shortLabel, aLoc + ".shortLabel") } : {}),
          ...(ax.unitLabel !== undefined ? { unitLabel: string(ax.unitLabel, aLoc + ".unitLabel") } : {}),
          ...(role !== undefined ? { role } : {}),
          ...(ax.yTop !== undefined ? { yTop: number(ax.yTop, aLoc + ".yTop", 0, HEIGHT - 20) } : {}),
          ...(ax.yBottom !== undefined ? { yBottom: number(ax.yBottom, aLoc + ".yBottom", 20, HEIGHT) } : {}),
          ...(ax.scale !== undefined ? { scale: parseScale(ax.scale, aLoc + ".scale") } : {}),
          ...(ax.ticks !== undefined ? { ticks: list(ax.ticks, aLoc + ".ticks").map((t, i) => parseTick(t, aLoc + ".ticks[" + i + "]")) } : {}),
        };
      };
      geography.warp = {
        mode,
        ...(g.warp.axisA !== undefined ? { axisA: parseWarpAxis(g.warp.axisA, loc + ".axisA") } : {}),
        ...(g.warp.axisB !== undefined ? { axisB: parseWarpAxis(g.warp.axisB, loc + ".axisB") } : {}),
        ...(g.warp.timelessTrack !== undefined
          ? (() => {
              const tlLoc = loc + ".timelessTrack";
              record(g.warp.timelessTrack, tlLoc, ["id", "label", "sublabel", "yTop", "yBottom"]);
              return {
                timelessTrack: {
                  id: string(g.warp.timelessTrack.id, tlLoc + ".id"),
                  label: string(g.warp.timelessTrack.label, tlLoc + ".label"),
                  ...(g.warp.timelessTrack.sublabel !== undefined ? { sublabel: string(g.warp.timelessTrack.sublabel, tlLoc + ".sublabel") } : {}),
                  ...(g.warp.timelessTrack.yTop !== undefined ? { yTop: number(g.warp.timelessTrack.yTop, tlLoc + ".yTop", 0, HEIGHT - 10) } : {}),
                  ...(g.warp.timelessTrack.yBottom !== undefined ? { yBottom: number(g.warp.timelessTrack.yBottom, tlLoc + ".yBottom", 10, HEIGHT) } : {}),
                },
              };
            })()
          : {}),
        ...(g.warp.correspondences !== undefined
          ? {
              correspondences: list(g.warp.correspondences, loc + ".correspondences").map((cw, i) => {
                const cLoc = loc + ".correspondences[" + i + "]";
                record(cw, cLoc, ["id", "from", "to", "spanA", "spanB", "segA", "segB", "kind", "ratioLabel", "stasisNote", "leapNote"]);
                return {
                  ...(cw.id !== undefined ? { id: string(cw.id, cLoc + ".id") } : {}),
                  ...(cw.from !== undefined ? { from: string(cw.from, cLoc + ".from") } : {}),
                  ...(cw.to !== undefined ? { to: string(cw.to, cLoc + ".to") } : {}),
                  ...(cw.spanA !== undefined ? { spanA: [number(list(cw.spanA, cLoc + ".spanA", 2, 2)[0], cLoc + ".spanA[0]", -1e12, 1e12), number(cw.spanA[1], cLoc + ".spanA[1]", -1e12, 1e12)] } : {}),
                  ...(cw.spanB !== undefined ? { spanB: [number(list(cw.spanB, cLoc + ".spanB", 2, 2)[0], cLoc + ".spanB[0]", -1e12, 1e12), number(cw.spanB[1], cLoc + ".spanB[1]", -1e12, 1e12)] } : {}),
                  ...(cw.segA !== undefined ? { segA: string(cw.segA, cLoc + ".segA") } : {}),
                  ...(cw.segB !== undefined ? { segB: string(cw.segB, cLoc + ".segB") } : {}),
                  ...(cw.kind !== undefined ? { kind: string(cw.kind, cLoc + ".kind") } : {}),
                  ...(cw.ratioLabel !== undefined ? { ratioLabel: string(cw.ratioLabel, cLoc + ".ratioLabel") } : {}),
                  ...(cw.stasisNote !== undefined ? { stasisNote: string(cw.stasisNote, cLoc + ".stasisNote") } : {}),
                  ...(cw.leapNote !== undefined ? { leapNote: string(cw.leapNote, cLoc + ".leapNote") } : {}),
                };
              }),
            }
          : {}),
        ...(g.warp.syncAnchors !== undefined
          ? {
              syncAnchors: list(g.warp.syncAnchors, loc + ".syncAnchors").map((sa, i) => {
                const sLoc = loc + ".syncAnchors[" + i + "]";
                record(sa, sLoc, ["tA", "segA", "tB", "segB", "labelA", "labelB", "ratioLabel", "note"]);
                return {
                  tA: number(sa.tA, sLoc + ".tA", -1e12, 1e12),
                  tB: number(sa.tB, sLoc + ".tB", -1e12, 1e12),
                  ...(sa.segA !== undefined ? { segA: string(sa.segA, sLoc + ".segA") } : {}),
                  ...(sa.segB !== undefined ? { segB: string(sa.segB, sLoc + ".segB") } : {}),
                  ...(sa.labelA !== undefined ? { labelA: string(sa.labelA, sLoc + ".labelA") } : {}),
                  ...(sa.labelB !== undefined ? { labelB: string(sa.labelB, sLoc + ".labelB") } : {}),
                  ...(sa.ratioLabel !== undefined ? { ratioLabel: string(sa.ratioLabel, sLoc + ".ratioLabel") } : {}),
                  ...(sa.note !== undefined ? { note: string(sa.note, sLoc + ".note") } : {}),
                };
              }),
            }
          : {}),
        ...(g.warp.readingScale !== undefined ? { readingScale: parseScale(g.warp.readingScale, loc + ".readingScale") } : {}),
        ...(g.warp.storyScale !== undefined ? { storyScale: parseScale(g.warp.storyScale, loc + ".storyScale") } : {}),
        ...(g.warp.storyLabel !== undefined ? { storyLabel: string(g.warp.storyLabel, loc + ".storyLabel") } : {}),
        ...(g.warp.storyTicks !== undefined ? { storyTicks: list(g.warp.storyTicks, loc + ".storyTicks").map((t, i) => parseTick(t, loc + ".storyTicks[" + i + "]")) } : {}),
      };
    }
    if (Object.hasOwn(g, "axis")) {
      const loc = at + ".axis";
      record(g.axis, loc, ["y", "xLeft", "xRight", "label", "measures", "ticks", "secondaryTicks"]);
      const ay = g.axis.y === undefined ? 132 : number(g.axis.y, loc + ".y", 14, HEIGHT - 14);
      const xLeft = g.axis.xLeft === undefined ? 52 : number(g.axis.xLeft, loc + ".xLeft", 10, WIDTH - 20);
      const xRight = g.axis.xRight === undefined ? WIDTH - 32 : number(g.axis.xRight, loc + ".xRight", xLeft + 10, WIDTH - 10);
      const ticks = Object.hasOwn(g.axis, "ticks")
        ? list(g.axis.ticks, loc + ".ticks").map((t, i) => parseTick(t, loc + ".ticks[" + i + "]"))
        : [];
      const secondaryTicks = Object.hasOwn(g.axis, "secondaryTicks")
        ? list(g.axis.secondaryTicks, loc + ".secondaryTicks").map((t, i) => parseTick(t, loc + ".secondaryTicks[" + i + "]"))
        : undefined;
      geography.axis = {
        y: ay,
        xLeft,
        xRight,
        ticks,
        ...(secondaryTicks && secondaryTicks.length ? { secondaryTicks } : {}),
        ...(g.axis.label !== undefined ? { label: string(g.axis.label, loc + ".label") } : {}),
        ...(g.axis.measures !== undefined ? { measures: string(g.axis.measures, loc + ".measures") } : {}),
      };
    }
    if (Object.hasOwn(g, "eras")) {
      geography.eras = list(g.eras, at + ".eras").map((item, i) => {
        const loc = at + ".eras[" + i + "]";
        record(item, loc, ["id", "label", "shortLabel", "dates", "xLeft", "xRight", "t0", "t1", "segment", "yTop", "yBottom", "tint", "kind", "at", "angle", "size", ...(spec.standard === 4 ? ["clock"] : [])]);
        if (spec.standard === 4) expect(["order", "hours", "days", "years"].includes(item.clock), loc + ".clock", "an era needs a unit of time or order");
        const hasT = item.t0 !== undefined && item.t1 !== undefined;
        const xLeft = item.xLeft !== undefined ? number(item.xLeft, loc + ".xLeft", 0, WIDTH - 1) : undefined;
        const xRight = item.xRight !== undefined ? number(item.xRight, loc + ".xRight", (xLeft ?? 0) + 1, WIDTH) : undefined;
        expect(hasT || (xLeft !== undefined && xRight !== undefined), loc, "era requires either (xLeft, xRight) or (t0, t1)");
        const yTop = item.yTop !== undefined ? number(item.yTop, loc + ".yTop", 0, HEIGHT - 1) : undefined;
        const yBottom =
          item.yBottom !== undefined ? number(item.yBottom, loc + ".yBottom", (yTop ?? 0) + 1, HEIGHT) : undefined;
        const kind = item.kind === undefined ? "era" : string(item.kind, loc + ".kind");
        expect(eraKinds.includes(kind), loc + ".kind", "invalid era kind " + kind);
        return {
          ...(item.id !== undefined ? { id: string(item.id, loc + ".id") } : {}),
          label: string(item.label, loc + ".label"),
          ...(item.shortLabel !== undefined ? { shortLabel: string(item.shortLabel, loc + ".shortLabel") } : {}),
          ...(item.clock ? { clock: item.clock } : {}),
          ...(item.dates !== undefined ? { dates: string(item.dates, loc + ".dates") } : {}),
          ...(xLeft !== undefined ? { xLeft } : {}),
          ...(xRight !== undefined ? { xRight } : {}),
          ...(item.t0 !== undefined ? { t0: number(item.t0, loc + ".t0", -1e12, 1e12) } : {}),
          ...(item.t1 !== undefined ? { t1: number(item.t1, loc + ".t1", -1e12, 1e12) } : {}),
          ...(item.segment !== undefined ? { segment: string(item.segment, loc + ".segment") } : {}),
          ...(yTop !== undefined ? { yTop } : {}),
          ...(yBottom !== undefined ? { yBottom } : {}),
          kind,
          ...(item.tint !== undefined ? { tint: color(item.tint, loc + ".tint") } : {}),
          ...wordPlace(item, loc),
        };
      });
    }
    const trackIds = new Set();
    const parseTrackList = (raw, listLoc) =>
      list(raw, listLoc).map((item, i) => {
        const loc = listLoc + "[" + i + "]";
        record(item, loc, ["id", "label", "sublabel", "yTop", "yBottom", "xLeft", "xRight", "weight", "axisId", "books", "tint", "kind"]);
        const id = string(item.id, loc + ".id");
        expect(!trackIds.has(id), loc + ".id", "duplicate track id " + id);
        trackIds.add(id);
        const yTop = item.yTop !== undefined ? number(item.yTop, loc + ".yTop", 0, HEIGHT - 1) : undefined;
        const yBottom = item.yBottom !== undefined ? number(item.yBottom, loc + ".yBottom", (yTop ?? 0) + 1, HEIGHT) : undefined;
        const xLeft = item.xLeft !== undefined ? number(item.xLeft, loc + ".xLeft", 0, WIDTH - 1) : undefined;
        const xRight =
          item.xRight !== undefined ? number(item.xRight, loc + ".xRight", (xLeft ?? 0) + 1, WIDTH) : undefined;
        const kind = item.kind === undefined ? "thread" : string(item.kind, loc + ".kind");
        expect(trackKinds.includes(kind), loc + ".kind", "invalid track kind " + kind);
        return {
          id,
          label: string(item.label, loc + ".label"),
          ...(item.sublabel !== undefined ? { sublabel: string(item.sublabel, loc + ".sublabel") } : {}),
          ...(yTop !== undefined ? { yTop } : {}),
          ...(yBottom !== undefined ? { yBottom } : {}),
          ...(xLeft !== undefined ? { xLeft } : {}),
          ...(xRight !== undefined ? { xRight } : {}),
          ...(item.weight !== undefined ? { weight: number(item.weight, loc + ".weight", 0.2, 10) } : {}),
          ...(item.axisId !== undefined ? { axisId: string(item.axisId, loc + ".axisId") } : {}),
          ...(item.books !== undefined ? { books: parseBooks(item.books, loc + ".books") } : {}),
          kind,
          ...(item.tint !== undefined ? { tint: color(item.tint, loc + ".tint") } : {}),
        };
      });
    if (Object.hasOwn(g, "tracks")) {
      geography.tracks = parseTrackList(g.tracks, at + ".tracks");
    }
    if (Object.hasOwn(g, "regions")) {
      geography.regions = parseTrackList(g.regions, at + ".regions");
    }
    if (Object.hasOwn(g, "ribbons")) {
      geography.ribbons = list(g.ribbons, at + ".ribbons").map((item, i) => {
        const loc = at + ".ribbons[" + i + "]";
        record(item, loc, ["id", "label", "color", "region", "segment", "tStart", "tEnd", "endKind", "weight", "note"]);
        return {
          id: string(item.id, loc + ".id"),
          label: string(item.label, loc + ".label"),
          ...(item.color !== undefined ? { color: color(item.color, loc + ".color") } : {}),
          ...(item.region !== undefined ? { region: string(item.region, loc + ".region") } : {}),
          ...(item.segment !== undefined ? { segment: string(item.segment, loc + ".segment") } : {}),
          ...(item.tStart !== undefined ? { tStart: number(item.tStart, loc + ".tStart", -1e12, 1e12) } : {}),
          ...(item.tEnd !== undefined ? { tEnd: number(item.tEnd, loc + ".tEnd", -1e12, 1e12) } : {}),
          ...(item.endKind !== undefined ? { endKind: string(item.endKind, loc + ".endKind") } : {}),
          ...(item.weight !== undefined ? { weight: number(item.weight, loc + ".weight", 0.2, 10) } : {}),
          ...(item.note !== undefined ? { note: string(item.note, loc + ".note") } : {}),
        };
      });
    }
    if (Object.hasOwn(g, "sessions")) {
      geography.sessions = list(g.sessions, at + ".sessions").map((item, i) => {
        const loc = at + ".sessions[" + i + "]";
        record(item, loc, ["id", "name", "t0", "t1", "x0", "x1", "segment", "region", "members", "eventId", "kind", "books"]);
        return {
          id: string(item.id, loc + ".id"),
          ...(item.name !== undefined ? { name: string(item.name, loc + ".name") } : {}),
          ...(item.t0 !== undefined ? { t0: number(item.t0, loc + ".t0", -1e12, 1e12) } : {}),
          ...(item.t1 !== undefined ? { t1: number(item.t1, loc + ".t1", -1e12, 1e12) } : {}),
          ...(item.x0 !== undefined ? { x0: number(item.x0, loc + ".x0", 0, WIDTH) } : {}),
          ...(item.x1 !== undefined ? { x1: number(item.x1, loc + ".x1", 0, WIDTH) } : {}),
          ...(item.segment !== undefined ? { segment: string(item.segment, loc + ".segment") } : {}),
          ...(item.region !== undefined ? { region: string(item.region, loc + ".region") } : {}),
          members: list(item.members ?? [], loc + ".members").map((m, j) => string(m, loc + ".members[" + j + "]")),
          ...(item.eventId !== undefined ? { eventId: string(item.eventId, loc + ".eventId") } : {}),
          ...(item.kind !== undefined ? { kind: string(item.kind, loc + ".kind") } : {}),
          ...(item.books !== undefined ? { books: parseBooks(item.books, loc + ".books") } : {}),
        };
      });
    }
    if (Object.hasOwn(g, "synchronies")) {
      geography.synchronies = list(g.synchronies, at + ".synchronies").map((item, i) => {
        const loc = at + ".synchronies[" + i + "]";
        record(item, loc, ["id", "t", "label", "tracks", "kind"]);
        return {
          ...(item.id !== undefined ? { id: string(item.id, loc + ".id") } : {}),
          t: number(item.t, loc + ".t", -1e12, 1e12),
          ...(item.label !== undefined ? { label: string(item.label, loc + ".label") } : {}),
          tracks: list(item.tracks ?? [], loc + ".tracks").map((tr, j) => string(tr, loc + ".tracks[" + j + "]")),
          ...(item.kind !== undefined ? { kind: string(item.kind, loc + ".kind") } : {}),
        };
      });
    }
    if (Object.hasOwn(g, "spans")) {
      geography.spans = list(g.spans, at + ".spans").map((item, i) => {
        const loc = at + ".spans[" + i + "]";
        record(item, loc, [
          "id",
          "label",
          "track",
          "x0",
          "x1",
          "y",
          "h",
          "t0",
          "t1",
          "t0Range",
          "t1Range",
          "segment",
          "duration",
          "certainty",
          "books",
          "kind",
          "tint",
          "note",
          "locator",
          "refs",
          "minZoom",
          "actors",
          "readingRange",
        ]);
        const hasT = item.t0 !== undefined && item.t1 !== undefined;
        const x0 = item.x0 !== undefined ? number(item.x0, loc + ".x0", 0, WIDTH - 1) : undefined;
        const x1 = item.x1 !== undefined ? number(item.x1, loc + ".x1", (x0 ?? 0) + 1, WIDTH) : undefined;
        const y = item.y !== undefined ? number(item.y, loc + ".y", 0, HEIGHT) : undefined;
        expect(hasT || (x0 !== undefined && x1 !== undefined && y !== undefined), loc, "span requires either (x0, x1, y) or (t0, t1)");
        const h = item.h === undefined ? 13 : number(item.h, loc + ".h", 4, 80);
        const kind = item.kind === undefined ? "era" : string(item.kind, loc + ".kind");
        expect(spanKinds.includes(kind), loc + ".kind", "invalid span kind " + kind);
        if (item.track !== undefined && trackIds.size) {
          expect(trackIds.has(string(item.track, loc + ".track")), loc + ".track", "unknown track " + item.track);
        }
        const certainty = item.certainty === undefined ? undefined : string(item.certainty, loc + ".certainty");
        if (certainty) expect(certainties.includes(certainty), loc + ".certainty", "invalid certainty " + certainty);
        const refs = referenceIndices(item, loc, geography.sources);
        const minZoom = item.minZoom === undefined ? 1 : number(item.minZoom, loc + ".minZoom", 1, 16);
        const actors =
          item.actors !== undefined
            ? unique(
                list(item.actors, loc + ".actors", 1).map((a, j) => string(a, loc + ".actors[" + j + "]")),
                loc + ".actors",
              )
            : undefined;
        let readingRange;
        if (item.readingRange !== undefined) {
          list(item.readingRange, loc + ".readingRange", 2, 2);
          const r0 = number(item.readingRange[0], loc + ".readingRange[0]", 0, 1e9);
          const r1 = number(item.readingRange[1], loc + ".readingRange[1]", r0, 1e9);
          readingRange = [r0, r1];
        }
        return {
          ...(item.id !== undefined ? { id: string(item.id, loc + ".id") } : {}),
          label: string(item.label, loc + ".label"),
          ...(item.track !== undefined ? { track: string(item.track, loc + ".track") } : {}),
          ...(x0 !== undefined ? { x0 } : {}),
          ...(x1 !== undefined ? { x1 } : {}),
          ...(y !== undefined ? { y } : {}),
          ...(item.t0 !== undefined ? { t0: number(item.t0, loc + ".t0", -1e12, 1e12) } : {}),
          ...(item.t1 !== undefined ? { t1: number(item.t1, loc + ".t1", -1e12, 1e12) } : {}),
          ...(item.duration !== undefined ? { duration: string(item.duration, loc + ".duration") } : {}),
          ...(item.t0Range !== undefined ? { t0Range: [number(list(item.t0Range, loc + ".t0Range", 2, 2)[0], loc + ".t0Range[0]", -1e12, 1e12), number(item.t0Range[1], loc + ".t0Range[1]", -1e12, 1e12)] } : {}),
          ...(item.t1Range !== undefined ? { t1Range: [number(list(item.t1Range, loc + ".t1Range", 2, 2)[0], loc + ".t1Range[0]", -1e12, 1e12), number(item.t1Range[1], loc + ".t1Range[1]", -1e12, 1e12)] } : {}),
          ...(item.segment !== undefined ? { segment: string(item.segment, loc + ".segment") } : {}),
          ...(certainty ? { certainty } : {}),
          ...(item.books !== undefined ? { books: parseBooks(item.books, loc + ".books") } : {}),
          h,
          kind,
          ...(item.tint !== undefined ? { tint: color(item.tint, loc + ".tint") } : {}),
          ...(item.note !== undefined ? { note: string(item.note, loc + ".note") } : {}),
          ...(item.locator !== undefined ? { locator: string(item.locator, loc + ".locator") } : {}),
          ...(refs.length ? { refs } : {}),
          ...(minZoom !== 1 ? { minZoom } : {}),
          ...(actors ? { actors } : {}),
          ...(readingRange ? { readingRange } : {}),
        };
      });
    }
    const narrativeRoles = ["main", "recap", "prologue", "flashback", "appendix", "epilogue", "vision", "caesure-trip"];
    const eventIds = new Set();
    geography.events = list(g.events ?? [], at + ".events").map((item, i) => {
      const loc = at + ".events[" + i + "]";
      record(item, loc, [
        "id",
        "name",
        "shortName",
        "at",
        "label",
        "t",
        "tRange",
        "tAlt",
        "altDate",
        "order",
        "orderSegment",
        "segment",
        "prologue",
        "date",
        "era",
        "track",
        "region",
        "axisId",
        "kind",
        "certainty",
        "books",
        "major",
        "minZoom",
        "offset",
        "note",
        "locator",
        "refs",
        "readingOrder",
        "readingSegment",
        "actors",
        "axisLabel",
        ...(spec.standard === 4 ? ["chapter", "sceneLabel", "mobilePlace", "timeBasis"] : []),
        "narrativeRole",
        "properT",
        "worldT",
        "reportT",
        "properLabel",
        "worldLabel",
        "reportLabel",
        "clockValue",
        "altCalendarDate",
        "loopGroups",
        "room",
        "theater",
        "lod",
        "place_ids",
        "present_ids",
        "roles",
        ...TAGS,
      ]);
      const id = string(item.id, loc + ".id");
      if (item.timeBasis !== undefined)
        expect(["told", "estimated", "interpolated"].includes(item.timeBasis), loc + ".timeBasis", "unknown basis for the hour");
      expect(!eventIds.has(id), loc + ".id", "duplicate event id " + id);
      eventIds.add(id);
      const pt = item.at !== undefined ? vertex(item.at, loc + ".at") : undefined;
      expect(pt !== undefined || item.t !== undefined || item.order !== undefined, loc, "event requires at, t, or order");
      const kind = item.kind === undefined ? "milestone" : string(item.kind, loc + ".kind");
      expect(eventKinds.includes(kind), loc + ".kind", "invalid event kind " + kind);
      const certainty = item.certainty === undefined ? undefined : string(item.certainty, loc + ".certainty");
      if (certainty) expect(certainties.includes(certainty), loc + ".certainty", "invalid certainty " + certainty);
      if (item.track !== undefined && trackIds.size) {
        expect(trackIds.has(string(item.track, loc + ".track")), loc + ".track", "unknown track " + item.track);
      }
      const minZoom = item.minZoom === undefined ? 1 : number(item.minZoom, loc + ".minZoom", 1, 16);
      const offset =
        item.offset !== undefined
          ? [
              number(list(item.offset, loc + ".offset", 2, 2)[0], loc + ".offset[0]", -200, 200),
              number(item.offset[1], loc + ".offset[1]", -200, 200),
            ]
          : undefined;
      const refs = referenceIndices(item, loc, geography.sources);
      const actors =
        item.actors !== undefined
          ? unique(
              list(item.actors, loc + ".actors", 1).map((a, j) => string(a, loc + ".actors[" + j + "]")),
              loc + ".actors",
            )
          : undefined;
      let narrativeRole;
      if (item.narrativeRole !== undefined) {
        narrativeRole = string(item.narrativeRole, loc + ".narrativeRole");
        expect(narrativeRoles.includes(narrativeRole), loc + ".narrativeRole", "invalid narrativeRole " + narrativeRole);
      }
      let clockValue;
      if (item.clockValue !== undefined) {
        if (typeof item.clockValue === "number") {
          clockValue = number(item.clockValue, loc + ".clockValue", -1e12, 1e12);
        } else {
          clockValue = string(item.clockValue, loc + ".clockValue");
        }
      }
      const loopGroups =
        item.loopGroups !== undefined
          ? unique(
              list(item.loopGroups, loc + ".loopGroups", 1).map((lg, j) => string(lg, loc + ".loopGroups[" + j + "]")),
              loc + ".loopGroups",
            )
          : undefined;
      const placeIds = item.place_ids === undefined ? undefined :
        unique(list(item.place_ids, loc + ".place_ids", 1).map((v, j) => string(v, loc + ".place_ids[" + j + "]")), loc + ".place_ids");
      let mobilePlace;
      if (item.mobilePlace !== undefined) {
        const key = loc + ".mobilePlace";
        const m = record(item.mobilePlace, key, ["id", "label", "at"]);
        expect(placeIds?.includes(m.id), key + ".id", "moving place must belong to this event");
        expect(m.at !== m.id && placeIds.includes(m.at), key + ".at", "position must be another place in this event");
        mobilePlace = { id: m.id, label: string(m.label, key + ".label"), at: m.at };
      }
      return {
        id,
        name: string(item.name, loc + ".name"),
        ...(item.shortName !== undefined ? { shortName: string(item.shortName, loc + ".shortName") } : {}),
        ...(pt ? { at: pt } : {}),
        ...(item.label !== undefined ? { label: namePlace(item, loc) } : {}),
        ...(item.t !== undefined ? { t: number(item.t, loc + ".t", -1e12, 1e12) } : {}),
        ...(item.tRange !== undefined ? { tRange: [number(list(item.tRange, loc + ".tRange", 2, 2)[0], loc + ".tRange[0]", -1e12, 1e12), number(item.tRange[1], loc + ".tRange[1]", -1e12, 1e12)] } : {}),
        ...(item.tAlt !== undefined ? { tAlt: number(item.tAlt, loc + ".tAlt", -1e12, 1e12) } : {}),
        ...(item.altDate !== undefined ? { altDate: string(item.altDate, loc + ".altDate") } : {}),
        ...(item.order !== undefined ? { order: number(item.order, loc + ".order", -1e9, 1e9) } : {}),
        ...(item.orderSegment !== undefined ? { orderSegment: string(item.orderSegment, loc + ".orderSegment") } : {}),
        ...(item.segment !== undefined ? { segment: string(item.segment, loc + ".segment") } : {}),
        ...(item.prologue ? { prologue: boolean(item.prologue, loc + ".prologue") } : {}),
        kind,
        ...(certainty ? { certainty } : {}),
        ...(item.date !== undefined ? { date: string(item.date, loc + ".date") } : {}),
        ...(item.era !== undefined ? { era: string(item.era, loc + ".era") } : {}),
        ...(item.track !== undefined ? { track: string(item.track, loc + ".track") } : {}),
        ...(item.region !== undefined ? { region: string(item.region, loc + ".region") } : {}),
        ...(item.axisId !== undefined ? { axisId: string(item.axisId, loc + ".axisId") } : {}),
        ...(item.books !== undefined ? { books: parseBooks(item.books, loc + ".books") } : {}),
        ...(item.major ? { major: boolean(item.major, loc + ".major") } : {}),
        ...(minZoom !== 1 ? { minZoom } : {}),
        ...(offset ? { offset } : {}),
        ...(item.note !== undefined ? { note: string(item.note, loc + ".note") } : {}),
        ...(item.locator !== undefined ? { locator: string(item.locator, loc + ".locator") } : {}),
        ...(refs.length ? { refs } : {}),
        ...(item.readingOrder !== undefined ? { readingOrder: number(item.readingOrder, loc + ".readingOrder", 0, 1e9) } : {}),
        ...(item.readingSegment !== undefined ? { readingSegment: string(item.readingSegment, loc + ".readingSegment") } : {}),
        ...(actors ? { actors } : {}),
        ...(item.axisLabel !== undefined ? { axisLabel: string(item.axisLabel, loc + ".axisLabel") } : {}),
        ...(item.timeBasis !== undefined ? { timeBasis: item.timeBasis } : {}),
        ...(item.chapter !== undefined ? { chapter: string(item.chapter, loc + ".chapter") } : {}),
        ...(item.sceneLabel !== undefined ? { sceneLabel: string(item.sceneLabel, loc + ".sceneLabel") } : {}),
        ...(narrativeRole !== undefined ? { narrativeRole } : {}),
        ...(item.properT !== undefined ? { properT: number(item.properT, loc + ".properT", -1e12, 1e12) } : {}),
        ...(item.worldT !== undefined ? { worldT: number(item.worldT, loc + ".worldT", -1e12, 1e12) } : {}),
        ...(item.reportT !== undefined ? { reportT: number(item.reportT, loc + ".reportT", -1e12, 1e12) } : {}),
        ...(item.properLabel !== undefined ? { properLabel: string(item.properLabel, loc + ".properLabel") } : {}),
        ...(item.worldLabel !== undefined ? { worldLabel: string(item.worldLabel, loc + ".worldLabel") } : {}),
        ...(item.reportLabel !== undefined ? { reportLabel: string(item.reportLabel, loc + ".reportLabel") } : {}),
        ...(clockValue !== undefined ? { clockValue } : {}),
        ...(item.altCalendarDate !== undefined ? { altCalendarDate: string(item.altCalendarDate, loc + ".altCalendarDate") } : {}),
        ...(loopGroups ? { loopGroups } : {}),
        ...(item.room !== undefined ? { room: string(item.room, loc + ".room") } : {}),
        ...(item.theater !== undefined ? { theater: string(item.theater, loc + ".theater") } : {}),
        ...(item.lod !== undefined ? { lod: number(item.lod, loc + ".lod", 0, 4) } : {}),
        ...(placeIds ? { place_ids: placeIds } : {}),
        ...(mobilePlace ? { mobilePlace } : {}),
        ...(item.present_ids !== undefined ? { present_ids: unique(list(item.present_ids, loc + ".present_ids", 1).map((v, j) => string(v, loc + ".present_ids[" + j + "]")), loc + ".present_ids") } : {}),
        // Who is told about here without being there: entity id to role. actors holds those on stage.
        ...(item.roles !== undefined ? { roles: Object.fromEntries(Object.entries(item.roles).map(([who, role]) => [who, string(role, loc + ".roles." + who)])) } : {}),
        ...recordTags(item, loc),
      };
    });
    if (geography.cycle?.loops) {
      for (let i = 0; i < geography.cycle.loops.length; i++) {
        const lp = geography.cycle.loops[i];
        for (let j = 0; j < lp.eventIds.length; j++) {
          expect(
            eventIds.has(lp.eventIds[j]),
            at + ".cycle.loops[" + i + "].eventIds[" + j + "]",
            "unknown event " + lp.eventIds[j],
          );
        }
      }
    }
    if (geography.cycle?.causalRoots) {
      for (let j = 0; j < geography.cycle.causalRoots.length; j++) {
        expect(
          eventIds.has(geography.cycle.causalRoots[j]),
          at + ".cycle.causalRoots[" + j + "]",
          "unknown event " + geography.cycle.causalRoots[j],
        );
      }
    }
    if (Object.hasOwn(g, "links")) {
      geography.links = list(g.links, at + ".links").map((item, i) => {
        const loc = at + ".links[" + i + "]";
        record(item, loc, ["from", "to", "kind", "label", "shortLabel", "major", "channel", "method", "via", "curve", "certainty", "books", "minZoom", "note", "locator", "refs", "at", "angle", "size", "painted"]);
        const refs = referenceIndices(item, loc, geography.sources);
        const from = string(item.from, loc + ".from");
        const to = string(item.to, loc + ".to");
        expect(eventIds.has(from), loc + ".from", "unknown event " + from);
        expect(eventIds.has(to), loc + ".to", "unknown event " + to);
        const kind = item.kind === undefined ? "causal" : string(item.kind, loc + ".kind");
        expect(linkKinds.includes(kind), loc + ".kind", "invalid link kind " + kind);
        const certainty = item.certainty === undefined ? "canonical" : string(item.certainty, loc + ".certainty");
        expect(certainties.includes(certainty), loc + ".certainty", "invalid certainty " + certainty);
        const channel = item.channel === undefined ? undefined : string(item.channel, loc + ".channel");
        if (channel) expect(["auto", "top", "bottom", "inline"].includes(channel), loc + ".channel", "invalid channel " + channel);
        const minZoom = item.minZoom === undefined ? 1 : number(item.minZoom, loc + ".minZoom", 1, 16);
        return {
          from,
          to,
          ...(item.locator !== undefined ? { locator: string(item.locator, loc + ".locator") } : {}),
          ...(refs.length ? { refs } : {}),
          kind,
          certainty,
          ...(item.label !== undefined ? { label: string(item.label, loc + ".label") } : {}),
          ...(item.shortLabel !== undefined ? { shortLabel: string(item.shortLabel, loc + ".shortLabel") } : {}),
          ...(item.major ? { major: boolean(item.major, loc + ".major") } : {}),
          ...(channel ? { channel } : {}),
          ...(item.method !== undefined ? { method: string(item.method, loc + ".method") } : {}),
          ...(item.via !== undefined ? { via: line(item.via, loc + ".via", 1, false) } : {}),
          ...(item.curve !== undefined ? { curve: number(item.curve, loc + ".curve", -400, 400) } : {}),
          ...wordPlace(item, loc),
          ...(item.painted ? { painted: boolean(item.painted, loc + ".painted") } : {}),
          ...(item.books !== undefined ? { books: parseBooks(item.books, loc + ".books") } : {}),
          ...(minZoom !== 1 ? { minZoom } : {}),
          ...(item.note !== undefined ? { note: string(item.note, loc + ".note") } : {}),
        };
      });
    }
    if (Object.hasOwn(g, "annotations")) {
      geography.annotations = parseAnnotations(g.annotations, at + ".annotations");
    }
    if (Object.hasOwn(g, "dynamic")) {
      const loc = at + ".dynamic";
      const tlProjections = [
        "story",
        "reading",
        "reading-2d",
        "theaters",
        "volumes",
        "characters",
        "curve-2d",
        "dual",
        "clock-a",
        "clock-b",
        "clock-strip",
        "clock-dial",
        "unrolled",
        "calendar-worlds",
        "causal-loop",
      ];
      const tlLinkFilters = ["all", "causal", "temporal", "none"];
      const tlActorKinds = ["character", "faction", "group"];
      const dynSlugRe = /^[a-z0-9][a-z0-9_-]*$/i;
      record(g.dynamic, loc, [
        "defaultProjection",
        "projections",
        "projectionLabels",
        "timeUnit",
        "playheadLabel",
        "bookOrder",
        "theaters",
        "actors",
        "presets",
      ]);
      const projections =
        g.dynamic.projections !== undefined
          ? unique(
              list(g.dynamic.projections, loc + ".projections", 1).map((p, i) => {
                const s = string(p, loc + ".projections[" + i + "]");
                expect(tlProjections.includes(s), loc + ".projections[" + i + "]", "invalid projection " + s);
                return s;
              }),
              loc + ".projections",
            )
          : undefined;
      let defaultProjection;
      if (g.dynamic.defaultProjection !== undefined) {
        defaultProjection = string(g.dynamic.defaultProjection, loc + ".defaultProjection");
        expect(tlProjections.includes(defaultProjection), loc + ".defaultProjection", "invalid defaultProjection " + defaultProjection);
        if (projections) {
          expect(projections.includes(defaultProjection), loc + ".defaultProjection", "defaultProjection not in projections");
        }
      }
      const bookOrder =
        g.dynamic.bookOrder !== undefined
          ? unique(
              list(g.dynamic.bookOrder, loc + ".bookOrder", 1).map((b, i) => string(b, loc + ".bookOrder[" + i + "]")),
              loc + ".bookOrder",
            )
          : undefined;
      const actorIdSet = new Set();
      const actors =
        g.dynamic.actors !== undefined
          ? list(g.dynamic.actors, loc + ".actors", 1).map((a, i) => {
              const aLoc = loc + ".actors[" + i + "]";
              record(a, aLoc, ["id", "label", "color", "trackId", "kind", "entity_id"]);
              const id = string(a.id, aLoc + ".id");
              expect(!actorIdSet.has(id), aLoc + ".id", "duplicate dynamic actor id " + id);
              actorIdSet.add(id);
              let trackId;
              if (a.trackId !== undefined) {
                trackId = string(a.trackId, aLoc + ".trackId");
                if (trackIds.size) expect(trackIds.has(trackId), aLoc + ".trackId", "unknown track " + trackId);
              }
              let kind;
              if (a.kind !== undefined) {
                kind = string(a.kind, aLoc + ".kind");
                expect(tlActorKinds.includes(kind), aLoc + ".kind", "invalid actor kind " + kind);
              }
              return {
                id,
                label: string(a.label, aLoc + ".label"),
                ...(a.color !== undefined ? { color: color(a.color, aLoc + ".color") } : {}),
                ...(trackId !== undefined ? { trackId } : {}),
                ...(kind !== undefined ? { kind } : {}),
                ...recordTags(a, aLoc),
              };
            })
          : undefined;
      const presetIdSet = new Set();
      const presets =
        g.dynamic.presets !== undefined
          ? list(g.dynamic.presets, loc + ".presets", 1).map((pr, i) => {
              const pLoc = loc + ".presets[" + i + "]";
              record(pr, pLoc, [
                "id",
                "label",
                "note",
                "projection",
                "books",
                "domain",
                "fitAxes",
                "trackIds",
                "actor",
                "phaseId",
                "loopId",
                "variantDate",
                "linkFilter",
                "hypothesisGroup",
                "hypothesis",
              ]);
              const id = string(pr.id, pLoc + ".id");
              expect(dynSlugRe.test(id), pLoc + ".id", "invalid preset id " + id);
              expect(!presetIdSet.has(id), pLoc + ".id", "duplicate preset id " + id);
              presetIdSet.add(id);
              let projection;
              if (pr.projection !== undefined) {
                projection = string(pr.projection, pLoc + ".projection");
                expect(tlProjections.includes(projection), pLoc + ".projection", "invalid projection " + projection);
              }
              let domain;
              if (pr.domain !== undefined) {
                list(pr.domain, pLoc + ".domain", 2, 2);
                const d0 = number(pr.domain[0], pLoc + ".domain[0]", -1e12, 1e12);
                const d1 = number(pr.domain[1], pLoc + ".domain[1]", -1e12, 1e12);
                expect(d1 > d0, pLoc + ".domain", "expected domain[1] > domain[0]");
                domain = [d0, d1];
              }
              let presetTrackIds;
              if (pr.trackIds !== undefined) {
                presetTrackIds = unique(
                  list(pr.trackIds, pLoc + ".trackIds", 1).map((tid, j) => {
                    const s = string(tid, pLoc + ".trackIds[" + j + "]");
                    if (trackIds.size) expect(trackIds.has(s), pLoc + ".trackIds[" + j + "]", "unknown track " + s);
                    return s;
                  }),
                  pLoc + ".trackIds",
                );
              }
              let loopId;
              if (pr.loopId !== undefined) {
                loopId = string(pr.loopId, pLoc + ".loopId");
                if (cycleLoopIds.size) expect(cycleLoopIds.has(loopId), pLoc + ".loopId", "unknown loop " + loopId);
              }
              let linkFilter;
              if (pr.linkFilter !== undefined) {
                linkFilter = string(pr.linkFilter, pLoc + ".linkFilter");
                expect(tlLinkFilters.includes(linkFilter), pLoc + ".linkFilter", "invalid linkFilter " + linkFilter);
              }
              return {
                id,
                label: string(pr.label, pLoc + ".label"),
                ...(pr.note !== undefined ? { note: string(pr.note, pLoc + ".note") } : {}),
                ...(projection !== undefined ? { projection } : {}),
                ...(pr.books !== undefined ? { books: unique(list(pr.books, pLoc + ".books", 1).map((b, j) => string(b, pLoc + ".books[" + j + "]")), pLoc + ".books") } : {}),
                ...(domain ? { domain } : {}),
                ...(pr.fitAxes !== undefined ? { fitAxes: boolean(pr.fitAxes, pLoc + ".fitAxes") } : {}),
                ...(presetTrackIds ? { trackIds: presetTrackIds } : {}),
                ...(pr.actor !== undefined ? { actor: string(pr.actor, pLoc + ".actor") } : {}),
                ...(pr.phaseId !== undefined ? { phaseId: string(pr.phaseId, pLoc + ".phaseId") } : {}),
                ...(loopId !== undefined ? { loopId } : {}),
                ...(pr.variantDate !== undefined ? { variantDate: boolean(pr.variantDate, pLoc + ".variantDate") } : {}),
                ...(linkFilter !== undefined ? { linkFilter } : {}),
                ...(pr.hypothesisGroup !== undefined ? { hypothesisGroup: string(pr.hypothesisGroup, pLoc + ".hypothesisGroup") } : {}),
                ...(pr.hypothesis !== undefined ? { hypothesis: string(pr.hypothesis, pLoc + ".hypothesis") } : {}),
              };
            })
          : undefined;
      const projectionLabels =
        g.dynamic.projectionLabels !== undefined
          ? Object.fromEntries(
              Object.entries(g.dynamic.projectionLabels).map(([k, v]) => {
                expect(tlProjections.includes(k), loc + ".projectionLabels." + k, "invalid projection " + k);
                return [k, string(v, loc + ".projectionLabels." + k)];
              }),
            )
          : undefined;
      const theaterIdSet = new Set();
      const dynTheaters =
        g.dynamic.theaters !== undefined
          ? list(g.dynamic.theaters, loc + ".theaters", 1).map((th, i) => {
              const tLoc = loc + ".theaters[" + i + "]";
              record(th, tLoc, ["id", "label", "color"]);
              const id = string(th.id, tLoc + ".id");
              expect(!theaterIdSet.has(id), tLoc + ".id", "duplicate dynamic theater id " + id);
              theaterIdSet.add(id);
              return {
                id,
                label: string(th.label, tLoc + ".label"),
                ...(th.color !== undefined ? { color: color(th.color, tLoc + ".color") } : {}),
              };
            })
          : undefined;
      geography.dynamic = {
        ...(defaultProjection !== undefined ? { defaultProjection } : {}),
        ...(projections ? { projections } : {}),
        ...(projectionLabels ? { projectionLabels } : {}),
        ...(g.dynamic.timeUnit !== undefined ? { timeUnit: string(g.dynamic.timeUnit, loc + ".timeUnit") } : {}),
        ...(g.dynamic.playheadLabel !== undefined ? { playheadLabel: string(g.dynamic.playheadLabel, loc + ".playheadLabel") } : {}),
        ...(bookOrder ? { bookOrder } : {}),
        ...(dynTheaters ? { theaters: dynTheaters } : {}),
        ...(actors ? { actors } : {}),
        ...(presets ? { presets } : {}),
      };
    }
    if (Object.hasOwn(g, "path")) geography.path = line(g.path, at + ".path");
    paintedTimeline(geography, g, at, spec.standard);
    if (geography.scale || geography.clock || geography.warp || geography.archetype || geography.events.some((e) => !e.at)) {
      const laid = timelineLayout.prepare(spec.standard ? { ...geography, standard: spec.standard } : geography);
      for (let i = 0; i < geography.events.length; i++) {
        if (laid.events[i]?.at) geography.events[i].at = laid.events[i].at;
      }
    }
  }
  if (diagram) {
    const diagramArchetypes = [
      "matrix",
      "flow",
      "cosmology",
      "epistemic",
      "faction-board",
      "phase-space",
      "mandala",
      "cast-hierarchy",
      "itinerary",
      "ledger",
      "testimony",
      "forks",
      "score",
      "concordance",
      "board",
    ];
    const arch = string(g.archetype, at + ".archetype");
    expect(diagramArchetypes.includes(arch), at + ".archetype", "invalid diagram archetype " + arch);
    geography.archetype = arch;
    if (Object.hasOwn(g, "subtitle")) geography.subtitle = string(g.subtitle, at + ".subtitle");
    if (Object.hasOwn(g, "kicker")) geography.kicker = string(g.kicker, at + ".kicker");
    if (Object.hasOwn(g, "edition")) geography.edition = string(g.edition, at + ".edition");
    if (Object.hasOwn(g, "preferDark")) geography.preferDark = boolean(g.preferDark, at + ".preferDark");
    const sanitizeValue = (v, loc, depth = 0) => {
      expect(depth <= 16, loc, "diagram spec nesting exceeds depth 16");
      if (v === null || typeof v === "boolean" || typeof v === "string") return v;
      if (typeof v === "number") {
        expect(Number.isFinite(v), loc, "expected a finite number");
        return v;
      }
      if (Array.isArray(v)) return v.map((el, i) => sanitizeValue(el, loc + "[" + i + "]", depth + 1));
      if (typeof v === "object") {
        expect(Object.getPrototypeOf(v) === Object.prototype, loc, "expected plain object");
        const out = {};
        for (const [k, val] of Object.entries(v)) out[k] = sanitizeValue(val, loc + "." + k, depth + 1);
        return out;
      }
      throw Error(loc + ": unsupported diagram spec value");
    };
    if (arch === "board") {
      record(g, at, [
        "chart", "sources", "note", "allEstimated", "brief", "composition", "uniform",
        "archetype", "subtitle", "kicker", "edition", "cartouche", "preferDark",
        "spec", "panels", "annotations", "dynamic", "legend", "hypotheses",
      ]);
      expect(geography.cartouche, at + ".cartouche", "a board needs the middle of its title plate, [x, y]");
      const about = { at: geography.cartouche, name: spec.name, title: spec.title, author: spec.author, line: geography.subtitle };
      // The board knows only what it draws, so the source keys go round it.
      const tags = new Map();
      const drawn = list(g.spec, at + ".spec").map((mark, i) => {
        if (!mark || !TAGS.some((key) => Object.hasOwn(mark, key))) return mark;
        const loc = at + ".spec[" + i + "]";
        tags.set(string(mark.id, loc + ".id"), recordTags(mark, loc));
        return Object.fromEntries(Object.entries(mark).filter(([key]) => !TAGS.includes(key)));
      });
      const { marks, stops } = board(drawn, at + ".spec", geography.sources.length, about);
      for (const mark of marks) if (tags.has(mark.id)) Object.assign(mark, tags.get(mark.id));
      Object.assign(geography, { spec: marks, stops });
      if (Object.hasOwn(g, "legend")) {
        geography.legend = sanitizeValue(g.legend, at + ".legend", 0);
      }
      if (Object.hasOwn(g, "hypotheses")) {
        const hLoc = at + ".hypotheses";
        const seenH = new Set();
        geography.hypotheses = list(g.hypotheses, hLoc, 1).map((item, i) => {
          const iloc = hLoc + "[" + i + "]";
          record(item, iloc, ["id", "label", "group", "note", "default", "refs", "locator"]);
          const id = string(item.id, iloc + ".id");
          expect(/^[a-z0-9][a-z0-9_-]*$/i.test(id), iloc + ".id", "invalid hypothesis id " + id);
          expect(!seenH.has(id), iloc + ".id", "duplicate hypothesis id " + id);
          seenH.add(id);
          const refs = referenceIndices(item, iloc, geography.sources);
          return {
            id,
            label: string(item.label, iloc + ".label"),
            ...(item.group !== undefined ? { group: string(item.group, iloc + ".group") } : {}),
            ...(item.note !== undefined ? { note: string(item.note, iloc + ".note") } : {}),
            ...(item.default !== undefined ? { default: boolean(item.default, iloc + ".default") } : {}),
            ...(item.locator !== undefined ? { locator: string(item.locator, iloc + ".locator") } : {}),
            ...(refs.length ? { refs } : {}),
          };
        });
      }
    } else {
      record(g.spec, at + ".spec");
      geography.spec = sanitizeValue(g.spec, at + ".spec", 0);
    }
    if (Object.hasOwn(g, "stops")) {
      geography.stops = list(g.stops, at + ".stops").map((item, i) => {
        const sLoc = at + ".stops[" + i + "]";
        record(item, sLoc, ["name", "at", "major", "note"]);
        return {
          name: string(item.name, sLoc + ".name"),
          at: vertex(item.at, sLoc + ".at"),
          ...(item.major ? { major: boolean(item.major, sLoc + ".major") } : {}),
          ...(item.note !== undefined ? { note: string(item.note, sLoc + ".note") } : {}),
        };
      });
    }
    if (Object.hasOwn(g, "annotations")) {
      geography.annotations = parseAnnotations(g.annotations, at + ".annotations");
    }
    if (Object.hasOwn(g, "dynamic")) {
      const loc = at + ".dynamic";
      const dynSlugRe = /^[a-z0-9][a-z0-9_-]*$/i;
      const scrubKinds = ["stage", "episode", "hour", "meridian", "epoch", "continuous", "discrete", "radial"];
      const clickActions = ["trace", "ego", "scrub", "isolate", "callout", "trace-node"];
      record(g.dynamic, loc, [
        "defaultMode",
        "modes",
        "scrubber",
        "lenses",
        "presets",
        "clickAction",
        "eras",
        "narratorMask",
        "controls",
        "eraShifts",
        "trajectories",
      ]);
      const modeIdSet = new Set();
      const modes =
        g.dynamic.modes !== undefined
          ? list(g.dynamic.modes, loc + ".modes", 1).map((m, i) => {
              const mLoc = loc + ".modes[" + i + "]";
              record(m, mLoc, ["id", "label", "note"]);
              const id = string(m.id, mLoc + ".id");
              expect(!modeIdSet.has(id), mLoc + ".id", "duplicate mode id " + id);
              modeIdSet.add(id);
              return {
                id,
                label: string(m.label, mLoc + ".label"),
                ...(m.note !== undefined ? { note: string(m.note, mLoc + ".note") } : {}),
              };
            })
          : undefined;
      let defaultMode;
      if (g.dynamic.defaultMode !== undefined) {
        defaultMode = string(g.dynamic.defaultMode, loc + ".defaultMode");
        if (modes) expect(modeIdSet.has(defaultMode), loc + ".defaultMode", "defaultMode not in modes");
      }
      let scrubber;
      if (g.dynamic.scrubber !== undefined) {
        const scLoc = loc + ".scrubber";
        const sc = record(g.dynamic.scrubber, scLoc, [
          "kind",
          "label",
          "min",
          "max",
          "step",
          "stops",
          "playable",
          "nullable",
          "nullLabel",
        ]);
        const kind = string(sc.kind, scLoc + ".kind");
        expect(scrubKinds.includes(kind), scLoc + ".kind", "invalid scrubber kind " + kind);
        const min = sc.min !== undefined ? number(sc.min, scLoc + ".min", -1e9, 1e9) : undefined;
        const max = sc.max !== undefined ? number(sc.max, scLoc + ".max", -1e9, 1e9) : undefined;
        if (min !== undefined && max !== undefined) {
          expect(max >= min, scLoc + ".max", "expected scrubber max >= min");
        }
        const step = sc.step !== undefined ? number(sc.step, scLoc + ".step", 1e-6, 1e9) : undefined;
        const stops =
          sc.stops !== undefined
            ? list(sc.stops, scLoc + ".stops", 1).map((st, i) => {
                const stLoc = scLoc + ".stops[" + i + "]";
                record(st, stLoc, ["value", "label", "detail", "id", "deg"]);
                const val =
                  typeof st.value === "number"
                    ? number(st.value, stLoc + ".value", -1e9, 1e9)
                    : string(st.value, stLoc + ".value");
                return {
                  value: val,
                  label: string(st.label, stLoc + ".label"),
                  ...(st.detail !== undefined ? { detail: string(st.detail, stLoc + ".detail") } : {}),
                  ...(st.id !== undefined ? { id: string(st.id, stLoc + ".id") } : {}),
                  ...(st.deg !== undefined ? { deg: number(st.deg, stLoc + ".deg", -720, 720) } : {}),
                };
              })
            : undefined;
        scrubber = {
          kind,
          label: string(sc.label, scLoc + ".label"),
          ...(min !== undefined ? { min } : {}),
          ...(max !== undefined ? { max } : {}),
          ...(step !== undefined ? { step } : {}),
          ...(stops ? { stops } : {}),
          ...(sc.playable !== undefined ? { playable: boolean(sc.playable, scLoc + ".playable") } : {}),
          ...(sc.nullable !== undefined ? { nullable: boolean(sc.nullable, scLoc + ".nullable") } : {}),
          ...(sc.nullLabel !== undefined ? { nullLabel: string(sc.nullLabel, scLoc + ".nullLabel") } : {}),
        };
      }
      const lensIdSet = new Set();
      const lenses =
        g.dynamic.lenses !== undefined
          ? list(g.dynamic.lenses, loc + ".lenses", 1).map((ln, i) => {
              const lLoc = loc + ".lenses[" + i + "]";
              record(ln, lLoc, ["id", "label", "group", "note"]);
              const id = string(ln.id, lLoc + ".id");
              expect(!lensIdSet.has(id), lLoc + ".id", "duplicate lens id " + id);
              lensIdSet.add(id);
              return {
                id,
                label: string(ln.label, lLoc + ".label"),
                ...(ln.group !== undefined ? { group: string(ln.group, lLoc + ".group") } : {}),
                ...(ln.note !== undefined ? { note: string(ln.note, lLoc + ".note") } : {}),
              };
            })
          : undefined;
      const presetIdSet = new Set();
      const presets =
        g.dynamic.presets !== undefined
          ? list(g.dynamic.presets, loc + ".presets", 1).map((pr, i) => {
              const pLoc = loc + ".presets[" + i + "]";
              record(pr, pLoc, ["id", "label", "note", "mode", "hypothesis", "step", "lens", "focusId", "hops", "filterIds", "view"]);
              const id = string(pr.id, pLoc + ".id");
              expect(dynSlugRe.test(id), pLoc + ".id", "invalid preset id " + id);
              expect(!presetIdSet.has(id), pLoc + ".id", "duplicate preset id " + id);
              presetIdSet.add(id);
              let mode;
              if (pr.mode !== undefined) {
                mode = string(pr.mode, pLoc + ".mode");
                if (modes) expect(modeIdSet.has(mode), pLoc + ".mode", "unknown mode " + mode);
              }
              const hypothesis = pr.hypothesis !== undefined ? string(pr.hypothesis, pLoc + ".hypothesis") : undefined;
              let step;
              if (pr.step !== undefined) {
                step =
                  typeof pr.step === "number"
                    ? number(pr.step, pLoc + ".step", -1e9, 1e9)
                    : string(pr.step, pLoc + ".step");
              }
              let hops;
              if (pr.hops !== undefined) {
                hops = number(pr.hops, pLoc + ".hops", 1, 4);
                expect(Number.isInteger(hops), pLoc + ".hops", "expected an integer");
              }
              const filterIds =
                pr.filterIds !== undefined
                  ? unique(
                      list(pr.filterIds, pLoc + ".filterIds", 1).map((f, j) => string(f, pLoc + ".filterIds[" + j + "]")),
                      pLoc + ".filterIds",
                    )
                  : undefined;
              const view = pr.view !== undefined ? sanitizeValue(record(pr.view, pLoc + ".view"), pLoc + ".view", 0) : undefined;
              return {
                id,
                label: string(pr.label, pLoc + ".label"),
                ...(pr.note !== undefined ? { note: string(pr.note, pLoc + ".note") } : {}),
                ...(mode !== undefined ? { mode } : {}),
                ...(hypothesis !== undefined ? { hypothesis } : {}),
                ...(step !== undefined ? { step } : {}),
                ...(pr.lens !== undefined ? { lens: string(pr.lens, pLoc + ".lens") } : {}),
                ...(pr.focusId !== undefined ? { focusId: string(pr.focusId, pLoc + ".focusId") } : {}),
                ...(hops !== undefined ? { hops } : {}),
                ...(filterIds ? { filterIds } : {}),
                ...(view ? { view } : {}),
              };
            })
          : undefined;
      let clickAction;
      if (g.dynamic.clickAction !== undefined) {
        clickAction = string(g.dynamic.clickAction, loc + ".clickAction");
        expect(clickActions.includes(clickAction), loc + ".clickAction", "invalid clickAction " + clickAction);
      }
      const eraIdSet = new Set();
      const eras =
        g.dynamic.eras !== undefined
          ? list(g.dynamic.eras, loc + ".eras", 1).map((er, i) => {
              const eLoc = loc + ".eras[" + i + "]";
              record(er, eLoc, ["id", "label", "note", "nodeIds", "edgeIds", "step", "order"]);
              const id = string(er.id, eLoc + ".id");
              expect(dynSlugRe.test(id), eLoc + ".id", "invalid era id " + id);
              expect(!eraIdSet.has(id), eLoc + ".id", "duplicate era id " + id);
              eraIdSet.add(id);
              let order;
              if (er.order !== undefined) {
                order = number(er.order, eLoc + ".order", 0, 64);
                expect(Number.isInteger(order), eLoc + ".order", "expected an integer");
              }
              return {
                id,
                label: string(er.label, eLoc + ".label"),
                ...(er.note !== undefined ? { note: string(er.note, eLoc + ".note") } : {}),
                ...(er.nodeIds !== undefined ? { nodeIds: list(er.nodeIds, eLoc + ".nodeIds").map((s, j) => string(s, eLoc + ".nodeIds[" + j + "]")) } : {}),
                ...(er.edgeIds !== undefined ? { edgeIds: list(er.edgeIds, eLoc + ".edgeIds").map((s, j) => string(s, eLoc + ".edgeIds[" + j + "]")) } : {}),
                ...(er.step !== undefined ? { step: number(er.step, eLoc + ".step", -1e9, 1e9) } : {}),
                ...(order !== undefined ? { order } : {}),
              };
            })
          : undefined;
      let narratorMask;
      if (g.dynamic.narratorMask !== undefined) {
        const nmLoc = loc + ".narratorMask";
        const nm = record(g.dynamic.narratorMask, nmLoc, [
          "concealedContainers",
          "concealedEntities",
          "concealedTransfers",
          "surfaceLabel",
          "maskNote",
        ]);
        narratorMask = {
          ...(nm.concealedContainers !== undefined ? { concealedContainers: list(nm.concealedContainers, nmLoc + ".concealedContainers").map((s, j) => string(s, nmLoc + ".concealedContainers[" + j + "]")) } : {}),
          ...(nm.concealedEntities !== undefined ? { concealedEntities: list(nm.concealedEntities, nmLoc + ".concealedEntities").map((s, j) => string(s, nmLoc + ".concealedEntities[" + j + "]")) } : {}),
          ...(nm.concealedTransfers !== undefined ? { concealedTransfers: list(nm.concealedTransfers, nmLoc + ".concealedTransfers").map((s, j) => string(s, nmLoc + ".concealedTransfers[" + j + "]")) } : {}),
          ...(nm.surfaceLabel !== undefined ? { surfaceLabel: string(nm.surfaceLabel, nmLoc + ".surfaceLabel") } : {}),
          ...(nm.maskNote !== undefined ? { maskNote: string(nm.maskNote, nmLoc + ".maskNote") } : {}),
        };
      }
      const controls =
        g.dynamic.controls !== undefined
          ? sanitizeValue(list(g.dynamic.controls, loc + ".controls", 1), loc + ".controls", 0)
          : undefined;
      const eraShifts =
        g.dynamic.eraShifts !== undefined
          ? sanitizeValue(record(g.dynamic.eraShifts, loc + ".eraShifts"), loc + ".eraShifts", 0)
          : undefined;
      const trajectories =
        g.dynamic.trajectories !== undefined
          ? sanitizeValue(record(g.dynamic.trajectories, loc + ".trajectories"), loc + ".trajectories", 0)
          : undefined;
      geography.dynamic = {
        ...(defaultMode !== undefined ? { defaultMode } : {}),
        ...(modes ? { modes } : {}),
        ...(scrubber ? { scrubber } : {}),
        ...(lenses ? { lenses } : {}),
        ...(presets ? { presets } : {}),
        ...(clickAction !== undefined ? { clickAction } : {}),
        ...(eras ? { eras } : {}),
        ...(narratorMask ? { narratorMask } : {}),
        ...(controls ? { controls } : {}),
        ...(eraShifts ? { eraShifts } : {}),
        ...(trajectories ? { trajectories } : {}),
      };
    }
  }
  if (Object.hasOwn(g, "strata")) {
    const strataKinds = ["sky", "cloud", "tier", "ground", "subterranean"];
    geography.strata = list(g.strata, at + ".strata").map((item, i) => {
      const loc = at + ".strata[" + i + "]";
      record(item, loc, ["top", "bottom", "left", "right", "label", "kind", "tint"]);
      const top = number(item.top, loc + ".top", 0, HEIGHT - 1);
      const bottom = number(item.bottom, loc + ".bottom", top + 1, HEIGHT);
      const left = item.left !== undefined ? number(item.left, loc + ".left", 0, WIDTH - 1) : undefined;
      const right = item.right !== undefined ? number(item.right, loc + ".right", (left ?? 0) + 1, WIDTH) : undefined;
      const kind = item.kind === undefined ? "tier" : string(item.kind, loc + ".kind");
      expect(strataKinds.includes(kind), loc + ".kind", "invalid strata kind " + kind);
      return {
        top,
        bottom,
        kind,
        ...(left !== undefined ? { left } : {}),
        ...(right !== undefined ? { right } : {}),
        ...(item.label !== undefined ? { label: string(item.label, loc + ".label") } : {}),
        ...(item.tint !== undefined ? { tint: color(item.tint, loc + ".tint") } : {}),
      };
    });
  }
  function parseElevationObject(item, loc) {
    record(item, loc, ["kind", "at", "scale", "flip", "tint", "minZoom", "label"]);
    const kind = string(item.kind, loc + ".kind");
    expect(objectKindPattern.test(kind), loc + ".kind", "invalid object kind " + kind);
    const atPt = vertex(item.at, loc + ".at");
    const scale = item.scale === undefined ? undefined : number(item.scale, loc + ".scale", 0.05, 6);
    const flip = item.flip === undefined ? false : boolean(item.flip, loc + ".flip");
    const minZoom = item.minZoom === undefined ? 1 : number(item.minZoom, loc + ".minZoom", 1, 16);
    return {
      kind,
      at: atPt,
      ...(scale !== undefined ? { scale } : {}),
      ...(flip ? { flip: true } : {}),
      ...(item.tint !== undefined ? { tint: color(item.tint, loc + ".tint") } : {}),
      ...(minZoom !== 1 ? { minZoom } : {}),
      ...(item.label !== undefined ? { label: string(item.label, loc + ".label") } : {}),
    };
  }
  // A mark may say whose it is. The names stand once, in the order in which they are met,
  // and each mark keeps their numbers.
  const owners = [];
  const ownersOf = (item, loc) => {
    if (item.of === undefined) return {};
    const names = (Array.isArray(item.of) ? list(item.of, loc + ".of", 1) : [item.of]).map((n) => string(n, loc + ".of"));
    return { of: names.map((n) => (owners.includes(n) ? owners.indexOf(n) : owners.push(n) - 1)) };
  };
  if (Object.hasOwn(g, "structures")) {
    const structKinds = ["masonry", "cutaway", "interior", "roof", "foundation", "water", "glass", "metal", "scaffold", "facet", "shade", "glow", "pen"];
    const hatchKinds = ["none", "horizontal", "diagonal", "cross", "brick", "wave"];
    geography.structures = list(g.structures, at + ".structures").map((item, i) => {
      const loc = at + ".structures[" + i + "]";
      record(item, loc, ["points", "kind", "hatch", "tint", "curve", "soft", "of"]);
      const kind = item.kind === undefined ? "masonry" : string(item.kind, loc + ".kind");
      expect(structKinds.includes(kind), loc + ".kind", "invalid structure kind " + kind);
      const hatch = item.hatch === undefined ? "none" : string(item.hatch, loc + ".hatch");
      expect(hatchKinds.includes(hatch), loc + ".hatch", "invalid hatch kind " + hatch);
      const curve = item.curve === undefined ? undefined : number(item.curve, loc + ".curve", -400, 400);
      return {
        points: line(item.points, loc + ".points", 3, true),
        kind,
        ...(hatch !== "none" ? { hatch } : {}),
        ...(item.tint !== undefined ? { tint: color(item.tint, loc + ".tint") } : {}),
        ...(curve !== undefined && curve !== 0 ? { curve } : {}),
        ...(item.soft !== undefined && boolean(item.soft, loc + ".soft") ? { soft: true } : {}),
        ...ownersOf(item, loc),
      };
    });
  }
  if (Object.hasOwn(g, "lines")) {
    const lineKinds = ["wall", "deck", "shaft", "cable", "canal", "rail", "guide", "thread", "stair"];
    geography.lines = list(g.lines, at + ".lines").map((item, i) => {
      const loc = at + ".lines[" + i + "]";
      if (Array.isArray(item)) return { points: line(item, loc, 2, true), kind: "wall" };
      record(item, loc, ["points", "kind", "weight", "minZoom", "name", "of"]);
      const kind = item.kind === undefined ? "wall" : string(item.kind, loc + ".kind");
      expect(lineKinds.includes(kind), loc + ".kind", "invalid line kind " + kind);
      const minZoom = item.minZoom === undefined ? 1 : number(item.minZoom, loc + ".minZoom", 1, 16);
      return {
        points: line(item.points, loc + ".points", 2, true),
        kind,
        ...(minZoom !== 1 ? { minZoom } : {}),
        ...(item.weight !== undefined ? { weight: number(item.weight, loc + ".weight", 0.2, 12) } : {}),
        ...(item.name !== undefined ? { name: string(item.name, loc + ".name") } : {}),
        ...ownersOf(item, loc),
      };
    });
  }
  if (owners.length) geography.owners = owners;
  if (Object.hasOwn(g, "clouds")) {
    geography.clouds = list(g.clouds, at + ".clouds").map((v, i) => {
      const loc = at + ".clouds[" + i + "]";
      if (Array.isArray(v)) {
        list(v, loc, 2, 4);
        const pt = point(v.slice(0, 2), loc);
        const s = v.length >= 3 ? number(v[2], loc + "[2]", 0.2, 5) : 1;
        const fg = v.length === 4 ? boolean(v[3], loc + "[3]") : false;
        return fg ? [pt[0], pt[1], s, 1] : [pt[0], pt[1], s];
      }
      record(v, loc, ["at", "scale", "foreground"]);
      const pt = vertex(v.at, loc + ".at");
      const s = v.scale === undefined ? 1 : number(v.scale, loc + ".scale", 0.2, 5);
      const fg = v.foreground === undefined ? false : boolean(v.foreground, loc + ".foreground");
      return fg ? [pt[0], pt[1], s, 1] : [pt[0], pt[1], s];
    });
  }
  if (Object.hasOwn(g, "vessels")) {
    geography.vessels = list(g.vessels, at + ".vessels").map((v, i) => {
      const loc = at + ".vessels[" + i + "]";
      if (Array.isArray(v)) {
        list(v, loc, 2, 3);
        point(v.slice(0, 2), loc);
        if (v.length === 3) number(v[2], loc, 0.1, 5);
        return v;
      }
      record(v, loc, ["at", "scale", "kind", "flip"]);
      const atPt = vertex(v.at, loc + ".at");
      const scale = v.scale === undefined ? undefined : number(v.scale, loc + ".scale", 0.1, 5);
      let kind;
      if (v.kind !== undefined) {
        kind = string(v.kind, loc + ".kind");
        expect(objectKindPattern.test(kind), loc + ".kind", "invalid vessel kind " + kind);
      }
      const flip = v.flip === undefined ? false : boolean(v.flip, loc + ".flip");
      return {
        at: atPt,
        ...(scale !== undefined ? { scale } : {}),
        ...(kind !== undefined ? { kind } : {}),
        ...(flip ? { flip: true } : {}),
      };
    });
  }
  if (Object.hasOwn(g, "objects")) {
    geography.objects = list(g.objects, at + ".objects").map((item, i) =>
      parseElevationObject(item, at + ".objects[" + i + "]"),
    );
  }
  const hasLevels = Object.hasOwn(g, "levels") || Object.hasOwn(spec, "levels");
  if (hasLevels) {
    const [lvlDoc, lvlAt] = Object.hasOwn(g, "levels")
      ? document(geoOwner, g.levels, at + ".levels")
      : document(file, spec.levels, origin + ".levels");
    record(lvlDoc, lvlAt, ["label", "description", "levels"]);
    geography.levels = {
      ...(lvlDoc.label !== undefined ? { label: string(lvlDoc.label, lvlAt + ".label") } : {}),
      ...(lvlDoc.description !== undefined ? { description: string(lvlDoc.description, lvlAt + ".description") } : {}),
      levels: list(lvlDoc.levels, lvlAt + ".levels", 1).map((entry, i) => {
        const eLoc = lvlAt + ".levels[" + i + "]";
        record(entry, eLoc, [
          "level",
          "code",
          "name",
          "canonical",
          "yTop",
          "yBottom",
          "xLeft",
          "xRight",
          "summary",
          "objects",
        ]);
        const level = number(entry.level, eLoc + ".level", -1000, 10000);
        const name = string(entry.name, eLoc + ".name");
        const yTop = number(entry.yTop, eLoc + ".yTop", 0, HEIGHT);
        const yBottom = number(entry.yBottom, eLoc + ".yBottom", yTop, HEIGHT);
        expect(yBottom > yTop, eLoc + ".yBottom", "expected yBottom > yTop");
        const xLeft = number(entry.xLeft, eLoc + ".xLeft", 0, WIDTH);
        const xRight = number(entry.xRight, eLoc + ".xRight", xLeft, WIDTH);
        expect(xRight > xLeft, eLoc + ".xRight", "expected xRight > xLeft");
        const canonical = entry.canonical === undefined ? undefined : boolean(entry.canonical, eLoc + ".canonical");
        const objects =
          entry.objects === undefined
            ? undefined
            : list(entry.objects, eLoc + ".objects").map((o, j) =>
                parseElevationObject(o, eLoc + ".objects[" + j + "]"),
              );
        return {
          level,
          ...(entry.code !== undefined ? { code: string(entry.code, eLoc + ".code") } : {}),
          name,
          ...(canonical !== undefined ? { canonical } : {}),
          yTop,
          yBottom,
          xLeft,
          xRight,
          ...(entry.summary !== undefined ? { summary: string(entry.summary, eLoc + ".summary") } : {}),
          ...(objects ? { objects } : {}),
        };
      }),
    };
  }
  if (elevation) {
    const geoAllLevels = Object.hasOwn(g, "allLevels") ? boolean(g.allLevels, at + ".allLevels") : undefined;
    const effectiveAllLevels =
      options.allLevels !== undefined
        ? options.allLevels
        : Object.hasOwn(spec, "allLevels")
          ? spec.allLevels
          : geoAllLevels !== undefined
            ? geoAllLevels
            : Boolean(options.defaultAllLevels);
    if (
      effectiveAllLevels ||
      hasLevels ||
      options.allLevels !== undefined ||
      Object.hasOwn(spec, "allLevels") ||
      geoAllLevels !== undefined
    ) {
      geography.allLevels = Boolean(effectiveAllLevels);
    }
  }
  if (Object.hasOwn(g, "symbolScale"))
    geography.symbolScale = number(g.symbolScale, at + ".symbolScale", 0.01, 10);
  if (Object.hasOwn(g, "forestDensity"))
    geography.forestDensity = number(g.forestDensity, at + ".forestDensity", 0.05, 2);
  if (Object.hasOwn(g, "ships"))
    geography.ships = list(g.ships, at + ".ships").map((v, i) => {
      const key = at + ".ships[" + i + "]";
      list(v, key, 2, 3);
      point(v.slice(0, 2), key);
      if (v.length === 3) number(v[2], key, 0.01, 10);
      return v;
    });
  if (Object.hasOwn(g, "panels")) {
    record(g.panels, at + ".panels", ["x", "y"]);
    geography.panels = {};
    for (const [key, limit] of [
      ["x", WIDTH],
      ["y", HEIGHT],
    ]) {
      const loc = at + ".panels." + key;
      geography.panels[key] = list(g.panels[key] ?? [], loc).map((n, i, a) => {
        number(n, loc, 1, limit - 1);
        expect(!i || a[i - 1] < n, loc, "panel edges must be increasing");
        return n;
      });
    }
  }

  // Reusable pieces are appended in manifest order. Accidental replacement of
  // an existing label or region is an error, even across different fragments.
  function parts(key, fields, visit) {
    const v = spec[key] ?? [];
    (Array.isArray(v) ? v : [v]).forEach((part, i) => {
      const [obj, label] = document(file, part, origin + "." + key + "[" + i + "]");
      for (const [name, value] of Object.entries(record(obj, label, fields)))
        visit(name, value, label + "." + name);
    });
  }
  const land = {
    coast: [],
    lakes: [],
    rivers: [],
    ridges: [],
    hills: [],
    forests: [],
    deserts: [],
    marshes: [],
    roads: [],
    blocks: [],
  };
  const roadKinds = ["highway", "road", "track", "avenue", "street", "lane", "rail", "tram", "canal", "wall", "sealane"];
  const blockKinds = ["district", "civic", "cemetery"];
  const blockHatches = ["none", "diagonal", "cross", "horizontal"];
  parts("land", Object.keys(land), (key, arr, label) => {
    expect((!stars && !elevation && !genealogy && !timeline && !diagram) || !arr.length, label, "terrain cannot appear on a " + chart + " chart");
    if (key === "blocks") {
      list(arr, label).forEach((v, i) => {
        const loc = label + "[" + i + "]";
        if (Array.isArray(v)) {
          land.blocks.push({ points: line(v, loc, 3, true), kind: "district", hatch: "diagonal" });
        } else {
          record(v, loc, ["points", "kind", "hatch", "minZoom"]);
          const kind = v.kind === undefined ? "district" : string(v.kind, loc + ".kind");
          expect(blockKinds.includes(kind), loc + ".kind", "invalid block kind " + kind);
          const defaultHatch = kind === "civic" ? "none" : kind === "cemetery" ? "cross" : "diagonal";
          const hatch = v.hatch === undefined ? defaultHatch : v.hatch === false ? "none" : string(v.hatch, loc + ".hatch");
          expect(blockHatches.includes(hatch), loc + ".hatch", "invalid block hatch " + hatch);
          const minZoom = v.minZoom === undefined ? 1 : number(v.minZoom, loc + ".minZoom", 1, 16);
          land.blocks.push({
            points: line(v.points, loc + ".points", 3, true),
            kind,
            ...(v.hatch !== undefined || hatch !== "none" ? { hatch } : {}),
            ...(minZoom !== 1 ? { minZoom } : {}),
          });
        }
      });
      return;
    }
    if (key === "roads") {
      list(arr, label).forEach((v, i) => {
        const loc = label + "[" + i + "]";
        if (Array.isArray(v)) {
          land.roads.push({ points: line(v, loc, 2, true), kind: "road", minZoom: 1.8 });
        } else {
          record(v, loc, ["name", "points", "kind", "minZoom"]);
          const kind = v.kind === undefined ? "road" : string(v.kind, loc + ".kind");
          expect(roadKinds.includes(kind), loc + ".kind", "invalid road kind " + kind);
          const defZoom =
            kind === "avenue" || kind === "rail" || kind === "canal" || kind === "wall"
              ? 1.0
              : kind === "highway" || kind === "sealane"
                ? 1.35
                : kind === "tram"
                  ? 1.8
                  : kind === "road" || kind === "street"
                    ? 2.0
                    : kind === "lane"
                      ? 3.2
                      : 2.8;
          land.roads.push({
            ...(v.name !== undefined ? { name: string(v.name, loc + ".name") } : {}),
            points: line(v.points, loc + ".points", 2, true),
            kind,
            minZoom: v.minZoom === undefined ? defZoom : number(v.minZoom, loc + ".minZoom", 1, 16),
          });
        }
      });
      return;
    }
    const min = key === "rivers" || key === "ridges" || key === "hills" ? 2 : 3;
    list(arr, label).forEach((v, i) => land[key].push(line(v, label + "[" + i + "]", min)));
  });
  const places = { settlements: {}, estimates: {}, regions: {}, titles: {}, details: {}, within: {} };
  const detailKinds = ["town", "village", "fort", "ruin", "port", "bridge", "pass", "landmark", "station", "battlefield"];
  const settlementKinds = ["capital", "city", "town", "village", "fortress", "port", "ruin", "temple", "camp", "pass", "battlefield", "landmark", "cross", "illustrated"];
  const hasStop = (name) => Object.hasOwn(places.settlements, name) || Object.hasOwn(places.estimates, name);
  const curves = new Map();
  parts("places", [...Object.keys(places), "ids", "told", "about"], (key, items, label) => {
    if (["ids", "told", "about"].includes(key)) places[key] ||= {};
    for (const [name, input] of Object.entries(record(items, label))) {
      const loc = label + "." + name;
      expect(!Object.hasOwn(places[key], name), loc, "duplicate place");
      let v = input;
      if (key === "regions") v = box(v, loc);
      else if (key === "estimates") {
        expect(!hasStop(name), loc, "ambiguous stop");
        if (v && typeof v === "object" && !Array.isArray(v)) {
          record(v, loc, ["at", "minZoom"]);
          v = [...vertex(v.at, loc + ".at"), ...(v.minZoom === undefined ? [] : [number(v.minZoom, loc + ".minZoom", 1, 16)])];
        } else v = vertex(v, loc);
      } else if (key === "within" || key === "ids") {
        v = string(v, loc);
      } else if (key === "told") {
        v = position(v, loc);
      } else if (key === "about") {
        record(v, loc, ["stop", "place", "note", "locator", "told", "holds"]);
        for (const field of ["stop", "place", "note", "locator"]) if (v[field] !== undefined) string(v[field], loc + "." + field);
        if (v.told !== undefined) told(v.told, loc + ".told");
        if (v.holds !== undefined) list(v.holds, loc + ".holds", 1, 200).forEach((n, i) => string(n, `${loc}.holds[${i}]`));
      } else if (key === "details") {
        if (Array.isArray(v)) {
          list(v, loc, 2, 4);
          const xy = vertex(v.slice(0, 2), loc);
          const mz = v.length >= 3 ? number(v[2], loc + "[2]", 1, 16) : 2.0;
          const kind = v.length === 4 ? string(v[3], loc + "[3]") : "landmark";
          expect(detailKinds.includes(kind), loc + "[3]", "invalid detail kind " + kind);
          v = [xy[0], xy[1], mz, kind];
        } else {
          record(v, loc, ["at", "minZoom", "kind", "offset"]);
          const xy = vertex(v.at, loc + ".at");
          const mz = v.minZoom === undefined ? 2.0 : number(v.minZoom, loc + ".minZoom", 1, 16);
          const kind = v.kind === undefined ? "landmark" : string(v.kind, loc + ".kind");
          expect(detailKinds.includes(kind), loc + ".kind", "invalid detail kind " + kind);
          const off = v.offset === undefined ? null : list(v.offset, loc + ".offset", 2, 2);
          v = off
            ? [xy[0], xy[1], mz, kind, number(off[0], loc + ".offset[0]", -200, 200), number(off[1], loc + ".offset[1]", -200, 200)]
            : [xy[0], xy[1], mz, kind];
        }
      } else {
        const town = key === "settlements";
        if (town) expect(!hasStop(name), loc, "ambiguous stop");
        if (typeof v === "string" || (Array.isArray(v) && v.length === 2)) v = { at: v };
        if (!Array.isArray(v)) {
          record(v, loc, town ? ["at", "offset", "major", "minZoom", "kind"] : ["at", "angle", "size", "kind", ...(spec.standard >= 3 ? ["along", "wrap", "align", "of"] : [])]);
          const xy = vertex(v.at, loc + ".at");
          if (town) {
            const offset = list(v.offset ?? [9, 4], loc + ".offset", 2, 2);
            const maj = boolean(v.major ?? false, loc + ".major") ? 1 : 0;
            const mz = v.minZoom === undefined ? 1 : number(v.minZoom, loc + ".minZoom", 1, 16);
            const sk = Object.hasOwn(v, "kind") ? string(v.kind, loc + ".kind") : null;
            if (sk) {
              expect(settlementKinds.includes(sk), loc + ".kind", "invalid settlement kind " + sk);
              v = [...xy, ...offset, maj, mz, sk];
            } else {
              v = mz > 1 ? [...xy, ...offset, maj, mz] : [...xy, ...offset, ...(maj ? [1] : [])];
            }
          } else {
            // along sets a title on a curve; wrap breaks a caption into lines of so many letters; align "left" lets
            // it begin at its point, as the words of a key do, where every other title has its middle there.
            // of limits a caption to one or more stops, journeys or volumes while a journey is open.
            const set = v.along !== undefined ? line(v.along, loc + ".along", 2) : null;
            if (v.wrap !== undefined) number(v.wrap, loc + ".wrap", 6, 60);
            expect(v.align === undefined || (v.align === "left" && !set), loc + ".align", 'the only other setting is "left", and not along a line');
            if (v.of !== undefined) {
              const raw = typeof v.of === "string" ? [string(v.of, loc + ".of")] : list(v.of, loc + ".of", 1, 80).map((o, i) => string(o, `${loc}.of[${i}]`));
              (places.titleOwners ||= {})[name] = [...new Set(raw)];
            }
            v = [...xy, v.angle ?? 0, v.size ?? 18, ...(Object.hasOwn(v, "kind") ? [v.kind] : []), ...(v.align ? [set, v.wrap ?? null, v.align] : set || v.wrap ? [set, v.wrap] : [])];
            if (v.length > 5) {
              expect(typeof v[4] === "string", loc, "a title set along a line or wrapped needs a kind");
              curves.set(v, v.splice(5));
            }
          }
        }
        list(v, loc, 4, town ? 7 : 5);
        point(v.slice(0, 2), loc);
        number(v[2], loc, -WIDTH, WIDTH);
        number(v[3], loc, town ? -HEIGHT : 0.1, HEIGHT);
        if (v.length >= 5)
          expect(
            town
              ? [0, 1].includes(v[4])
              : ["river", "sea", "range", "forest", "polity", "arm", "nebula", "region", "plain", "desert", "marsh", "tier", "chamber", "warning"].includes(v[4]),
            loc,
            "invalid marker or title type",
          );
        if (town && v.length >= 6) number(v[5], loc + "[5]", 1, 16);
        if (town && v.length === 7) {
          expect(
            typeof v[6] === "string" && settlementKinds.includes(v[6]),
            loc + "[6]",
            "invalid settlement kind " + v[6],
          );
        }
      }
      places[key][name] = curves.has(v) ? [...v, ...curves.get(v)] : v;
    }
  });
  // Auto-register genealogy nodes and timeline events as routable stops when not manually declared in places.
  if (genealogy && Array.isArray(geography.nodes)) {
    for (const n of geography.nodes) {
      if (!hasStop(n.name)) {
        const mz = n.minZoom ?? 1;
        places.settlements[n.name] =
          mz > 1 ? [n.at[0], n.at[1], 9, 4, n.major ? 1 : 0, mz] : [n.at[0], n.at[1], 9, 4, ...(n.major ? [1] : [])];
      }
    }
  } else if (timeline && Array.isArray(geography.events)) {
    for (const ev of geography.events) {
      if (!hasStop(ev.name)) {
        const [dx, dy] = ev.offset || [9, 4];
        const mz = ev.minZoom ?? 1;
        places.settlements[ev.name] =
          mz > 1 ? [ev.at[0], ev.at[1], dx, dy, ev.major ? 1 : 0, mz] : [ev.at[0], ev.at[1], dx, dy, ...(ev.major ? [1] : [])];
      }
    }
  } else if (diagram && Array.isArray(geography.stops)) {
    for (const st of geography.stops) {
      if (!hasStop(st.name)) {
        places.settlements[st.name] = [st.at[0], st.at[1], 9, 4, ...(st.major ? [1] : [])];
      }
    }
  }
  for (const [child, parent] of Object.entries(places.within)) {
    const loc = origin + ".places.within." + child;
    expect(hasStop(child), loc, "unknown child stop " + child);
    expect(hasStop(parent), loc, "unknown parent area " + parent);
    expect(child !== parent, loc, "stop cannot be within itself");
  }
  for (const name of Object.keys(places.ids || {}))
    expect(hasStop(name) || Object.hasOwn(places.details, name) || Object.hasOwn(places.titles, name), origin + ".places.ids." + name, "unknown place " + name);
  for (const name of Object.keys(places.told || {})) expect(Object.hasOwn(places.titles, name), origin + ".places.told." + name, "no caption reads " + name);
  for (const [name, to] of Object.entries(places.about || {})) {
    const at = origin + ".places.about." + name;
    expect(hasStop(name) || Object.hasOwn(places.details, name) || Object.hasOwn(places.titles, name), at, "nothing on the sheet reads " + name);
    expect(to && ["stop", "place", "note", "holds"].some((key) => to[key]?.length), at, "tells nothing");
    for (const other of [to.place, ...(to.holds || [])].filter(Boolean)) expect(hasStop(other) || Object.hasOwn(places.details, other), at, "unknown place " + other);
  }
  const withinState = new Map();
  for (const start of Object.keys(places.within)) {
    if (withinState.get(start) === 2) continue;
    const trail = [];
    let cur = start;
    while (Object.hasOwn(places.within, cur)) {
      const st = withinState.get(cur);
      if (st === 2) break;
      expect(st !== 1, origin + ".places.within." + cur, "cyclic within containment at " + cur);
      withinState.set(cur, 1);
      trail.push(cur);
      cur = places.within[cur];
    }
    for (const node of trail) withinState.set(node, 2);
  }
  const [paths, pathAt] = document(file, spec.passages ?? [], origin + ".passages");
  const selectors = new Set();
  const passageModes = ["land", "sea", "river", "air", "portal", "starship"];
  const passages = list(paths, pathAt).map((p, i) => {
    const loc = pathAt + "[" + i + "]";
    record(p, loc, ["from", "to", "via", "names", "directed", "mode", "break"]);
    for (const k of ["from", "to"])
      expect(hasStop(string(p[k], loc + "." + k)), loc + "." + k, "unknown stop " + p[k]);
    const directed = boolean(p.directed ?? false, loc + ".directed");
    const interruption = Object.hasOwn(p, "break") ? string(p.break, loc + ".break") : null;
    if (interruption) {
      for (const key of ["via", "mode"])
        expect(!Object.hasOwn(p, key), loc + "." + key, "a break cannot specify " + key);
    }
    let mode;
    if (Object.hasOwn(p, "mode")) {
      mode = string(p.mode, loc + ".mode");
      expect(passageModes.includes(mode), loc + ".mode", "invalid passage mode " + mode);
    }
    const names = Object.hasOwn(p, "names")
      ? list(p.names, loc + ".names", 1).map((n) => string(n, loc + ".names"))
      : undefined;
    for (const n of names || [null])
      for (const reverse of directed ? [false] : [false, true]) {
        const key = JSON.stringify(reverse ? [p.to, p.from, n] : [p.from, p.to, n]);
        expect(!selectors.has(key), loc, "ambiguous passage " + key);
        selectors.add(key);
      }
    return {
      from: p.from,
      to: p.to,
      ...(interruption ? { break: interruption } : { via: line(p.via, loc + ".via", 1, false) }),
      ...(directed ? { directed: true } : {}),
      ...(mode ? { mode } : {}),
      ...(names ? { names } : {}),
    };
  });
  if (genealogy && spec.standard === 4 && geography.edges) {
    unique(geography.edges.map((e) => e.id).filter(Boolean), at + ".edges");
  }
  // Keep the points for selection and journeys. Reserve their hand-set type only once.
  if (geography.engraving) {
    const ids = new Set(Object.values(places.ids || {}));
    places.engraved = geography.engraving.filter((row) => row.text);
    for (const row of places.engraved) {
      if (row.place) expect(ids.has(row.place), at + ".engraving", "name of unknown place " + row.place);
      if (row.target) expect(geography.chart === "elevation", at + ".engraving", "only a second projection may relocate the point");
    }
  }
  return { geography, land, places, passages };
}
module.exports = { geometry, box, sources, color, told };
