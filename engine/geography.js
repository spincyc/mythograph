// Convert all geometry to the renderer's fixed design grid. Sources may use
// named anchors for shared vertices. No references remain in a compiled plate.
const { expect, record, list, number, boolean, string, document } = require("./validation");
const WIDTH = 1400,
  HEIGHT = 960;
function point(v, at, bleed = false) {
  list(v, at, 2, 2);
  const margin = bleed ? 1400 : 0;
  return [number(v[0], at, -margin, WIDTH + margin), number(v[1], at, -margin, HEIGHT + margin)];
}
function box(v, at) {
  list(v, at, 4, 4);
  point(v.slice(0, 2), at);
  number(v[2], at, 1, WIDTH - v[0]);
  number(v[3], at, 1, HEIGHT - v[1]);
  return v;
}
function sources(urls, at) {
  return list(urls, at).map((u, i) => {
    expect(
      typeof u === "string" && URL.canParse(u) && /^https?:\/\//.test(u),
      at + "[" + i + "]",
      "expected a web URL",
    );
    return u;
  });
}

function geometry(spec, file, origin = file) {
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
  const chart = g?.chart ?? "land",
    stars = chart === "stars";
  expect(stars || chart === "land", at + ".chart", "expected land or stars");
  const allowed = stars
    ? ["core", "arms", "scale", "lanes"]
    : ["compass", "cartouche", "boundaries", "panels", "ships", "symbolScale", "climate", "scale"];
  record(g, at, ["chart", "sources", "note", "allEstimated", ...allowed]);
  const geography = {
    chart,
    sources: sources(g.sources ?? [], at + ".sources"),
    note: g.note === undefined ? "" : string(g.note, at + ".note"),
    allEstimated: boolean(g.allEstimated ?? false, at + ".allEstimated"),
  };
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
  if (Object.hasOwn(g, "scale")) {
    record(g.scale, at + ".scale", ["label", "units", "width"]);
    geography.scale = {
      label: string(g.scale.label, at + ".scale.label"),
      ...(Object.hasOwn(g.scale, "units") ? { units: string(g.scale.units, at + ".scale.units") } : {}),
      ...(Object.hasOwn(g.scale, "width") ? { width: number(g.scale.width, at + ".scale.width", 10, 400) } : {}),
    };
  }
  for (const key of ["compass", "cartouche", "core"])
    if (Object.hasOwn(g, key) || (key === "core" && stars)) geography[key] = vertex(g[key], at + "." + key);
  for (const key of ["boundaries", "arms"])
    if (Object.hasOwn(g, key) || (key === "arms" && stars)) {
      geography[key] = list(g[key] ?? [], at + "." + key).map((v, i) =>
        line(v, at + "." + key + "[" + i + "]"),
      );
    }
  if (Object.hasOwn(g, "symbolScale"))
    geography.symbolScale = number(g.symbolScale, at + ".symbolScale", 0.01, 10);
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
  const land = { coast: [], lakes: [], rivers: [], ridges: [], forests: [], roads: [] };
  const roadKinds = ["highway", "road", "track"];
  parts("land", Object.keys(land), (key, arr, label) => {
    expect(!stars || !arr.length, label, "terrain cannot appear on a star chart");
    if (key === "roads") {
      list(arr, label).forEach((v, i) => {
        const loc = label + "[" + i + "]";
        if (Array.isArray(v)) {
          land.roads.push({ points: line(v, loc, 2, true), kind: "road", minZoom: 1.8 });
        } else {
          record(v, loc, ["name", "points", "kind", "minZoom"]);
          const kind = v.kind === undefined ? "road" : string(v.kind, loc + ".kind");
          expect(roadKinds.includes(kind), loc + ".kind", "invalid road kind " + kind);
          const defZoom = kind === "highway" ? 1.35 : kind === "road" ? 2.0 : 2.8;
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
    const min = key === "rivers" || key === "ridges" ? 2 : 3;
    list(arr, label).forEach((v, i) => land[key].push(line(v, label + "[" + i + "]", min)));
  });
  const places = { settlements: {}, estimates: {}, regions: {}, titles: {}, details: {}, within: {} };
  const detailKinds = ["town", "village", "fort", "ruin", "port", "bridge", "pass", "landmark", "station"];
  const hasStop = (name) => Object.hasOwn(places.settlements, name) || Object.hasOwn(places.estimates, name);
  parts("places", Object.keys(places), (key, items, label) => {
    for (const [name, input] of Object.entries(record(items, label))) {
      const loc = label + "." + name;
      expect(!Object.hasOwn(places[key], name), loc, "duplicate place");
      let v = input;
      if (key === "regions") v = box(v, loc);
      else if (key === "estimates") {
        expect(!hasStop(name), loc, "ambiguous stop");
        v = vertex(v, loc);
      } else if (key === "within") {
        v = string(v, loc);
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
          record(v, loc, town ? ["at", "offset", "major"] : ["at", "angle", "size", "kind"]);
          const xy = vertex(v.at, loc + ".at");
          if (town) {
            const offset = list(v.offset ?? [9, 4], loc + ".offset", 2, 2);
            v = [...xy, ...offset, ...(boolean(v.major ?? false, loc + ".major") ? [1] : [])];
          } else v = [...xy, v.angle ?? 0, v.size ?? 18, ...(Object.hasOwn(v, "kind") ? [v.kind] : [])];
        }
        list(v, loc, 4, 5);
        point(v.slice(0, 2), loc);
        number(v[2], loc, -1400, 1400);
        number(v[3], loc, town ? -960 : 0.1, 960);
        if (v.length === 5)
          expect(
            town
              ? [0, 1].includes(v[4])
              : ["river", "sea", "range", "forest", "polity", "arm", "nebula", "region", "plain"].includes(v[4]),
            loc,
            "invalid marker or title type",
          );
      }
      places[key][name] = v;
    }
  });
  for (const [child, parent] of Object.entries(places.within)) {
    const loc = origin + ".places.within." + child;
    expect(hasStop(child), loc, "unknown child stop " + child);
    expect(hasStop(parent), loc, "unknown parent area " + parent);
    expect(child !== parent, loc, "stop cannot be within itself");
  }
  const [paths, pathAt] = document(file, spec.passages ?? [], origin + ".passages");
  const selectors = new Set();
  const passageModes = ["land", "sea", "river", "air", "portal", "starship"];
  const passages = list(paths, pathAt).map((p, i) => {
    const loc = pathAt + "[" + i + "]";
    record(p, loc, ["from", "to", "via", "names", "directed", "mode"]);
    for (const k of ["from", "to"])
      expect(hasStop(string(p[k], loc + "." + k)), loc + "." + k, "unknown stop " + p[k]);
    const directed = boolean(p.directed ?? false, loc + ".directed");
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
      via: line(p.via, loc + ".via", 1, false),
      directed,
      ...(mode ? { mode } : {}),
      ...(names ? { names } : {}),
    };
  });
  return { geography, land, places, passages };
}
module.exports = { geometry, box, sources };
