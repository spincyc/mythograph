// Convert all geometry to the renderer's fixed design grid. Sources may use
// named anchors for shared vertices. No references remain in a compiled plate.
const { expect, record, list, number, boolean, string, document } = require("./validation");
const { WORLD_W: WIDTH, WORLD_H: HEIGHT } = require("./config");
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

const colorPattern = /^(?:black|#[0-9a-f]{3}(?:[0-9a-f]{3})?)$/i;
function color(v, at) {
  expect(typeof v === "string" && colorPattern.test(v), at, "expected a hex color");
  return v;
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
    timeline = chart === "timeline";
  expect(
    stars || elevation || genealogy || timeline || chart === "land",
    at + ".chart",
    "expected land, stars, elevation, genealogy or timeline",
  );
  const allowed = stars
    ? ["core", "arms", "scale", "lanes", "orbits", "belts", "bodies"]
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
        ]
      : genealogy
        ? ["cartouche", "panels", "bands", "houses", "nodes", "unions", "edges", "annotations"]
        : timeline
          ? ["cartouche", "panels", "calendar", "axis", "eras", "tracks", "spans", "events", "links", "annotations"]
          : ["compass", "cartouche", "boundaries", "panels", "ships", "symbolScale", "climate", "scale", "survey"];
  record(g, at, ["chart", "sources", "note", "allEstimated", ...allowed]);
  if (Object.hasOwn(spec, "allLevels")) {
    expect(elevation, origin + ".allLevels", "allLevels can only appear on an elevation chart");
    boolean(spec.allLevels, origin + ".allLevels");
  }
  if (Object.hasOwn(spec, "levels")) {
    expect(elevation, origin + ".levels", "levels can only appear on an elevation chart");
    expect(!Object.hasOwn(g, "levels"), origin + ".levels", "levels cannot appear in both map and geography");
  }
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
  if (Object.hasOwn(g, "survey")) {
    geography.survey = boolean(g.survey, at + ".survey");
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
    const bandKinds = ["world", "house", "era", "realm", "generation", "program"];
    const nodeKinds = ["person", "god", "composite", "clone", "ai", "lineage", "paradox", "animal", "artifact"];
    const nodeStatuses = ["canonical", "inferred", "disputed", "erased"];
    const unionKinds = ["marriage", "liaison", "breeding", "secret", "incest", "crossworld"];
    const edgeKinds = [
      "parent",
      "adoptive",
      "foster",
      "marriage",
      "liaison",
      "secret-parent",
      "eugenics",
      "clone",
      "composite",
      "possession",
      "reincarnation",
      "identity",
      "time-loop",
      "bootstrap",
      "world-split",
      "divine",
      "creation",
      "mentorship",
    ];
    const certainties = ["canonical", "inferred", "disputed", "false-belief"];
    const houseIds = new Set();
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
    if (Object.hasOwn(g, "bands")) {
      geography.bands = list(g.bands, at + ".bands").map((item, i) => {
        const loc = at + ".bands[" + i + "]";
        record(item, loc, ["id", "label", "x", "y", "w", "h", "left", "right", "top", "bottom", "kind", "tint"]);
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
        return {
          ...(item.id !== undefined ? { id: string(item.id, loc + ".id") } : {}),
          label: string(item.label, loc + ".label"),
          left,
          right,
          top,
          bottom,
          kind,
          ...(item.tint !== undefined ? { tint: color(item.tint, loc + ".tint") } : {}),
        };
      });
    }
    const nodeIds = new Set();
    const nodeCoords = new Map();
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
        "era",
        "status",
        "major",
        "minZoom",
        "w",
        "h",
        "note",
        "refs",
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
      const refs =
        item.refs !== undefined
          ? list(item.refs, loc + ".refs").map((r, j) => {
              expect(
                Number.isInteger(r) && r >= 0 && r < geography.sources.length,
                loc + ".refs[" + j + "]",
                "bad geography source index " + r,
              );
              return r;
            })
          : undefined;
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
        ...(item.era !== undefined ? { era: string(item.era, loc + ".era") } : {}),
        ...(item.major ? { major: boolean(item.major, loc + ".major") } : {}),
        ...(minZoom !== 1 ? { minZoom } : {}),
        ...(item.w !== undefined ? { w: number(item.w, loc + ".w", 48, 320) } : {}),
        ...(item.h !== undefined ? { h: number(item.h, loc + ".h", 20, 120) } : {}),
        ...(item.note !== undefined ? { note: string(item.note, loc + ".note") } : {}),
        ...(refs && refs.length ? { refs } : {}),
      };
    });
    if (Object.hasOwn(g, "unions")) {
      geography.unions = list(g.unions, at + ".unions").map((item, i) => {
        const loc = at + ".unions[" + i + "]";
        record(item, loc, ["id", "partners", "at", "kind", "dates", "label", "children", "certainty", "note"]);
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
          ...(item.note !== undefined ? { note: string(item.note, loc + ".note") } : {}),
        };
      });
    }
    if (Object.hasOwn(g, "edges")) {
      geography.edges = list(g.edges, at + ".edges").map((item, i) => {
        const loc = at + ".edges[" + i + "]";
        record(item, loc, ["from", "to", "kind", "label", "via", "certainty", "curve", "minZoom", "note"]);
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
          from,
          to,
          kind,
          certainty,
          ...(item.label !== undefined ? { label: string(item.label, loc + ".label") } : {}),
          ...(item.via !== undefined ? { via: line(item.via, loc + ".via", 1, false) } : {}),
          ...(item.curve !== undefined ? { curve: number(item.curve, loc + ".curve", -400, 400) } : {}),
          ...(minZoom !== 1 ? { minZoom } : {}),
          ...(item.note !== undefined ? { note: string(item.note, loc + ".note") } : {}),
        };
      });
    }
    if (Object.hasOwn(g, "annotations")) {
      geography.annotations = parseAnnotations(g.annotations, at + ".annotations");
    }
  }
  if (timeline) {
    const eraKinds = ["era", "cycle", "epoch", "apocalypse", "dilation", "mythic"];
    const trackKinds = ["world", "thread", "faction", "realm", "personal"];
    const spanKinds = ["reign", "war", "voyage", "hibernation", "lifespan", "era", "cycle"];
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
    if (Object.hasOwn(g, "calendar")) {
      geography.calendar = string(g.calendar, at + ".calendar");
    }
    if (Object.hasOwn(g, "axis")) {
      const loc = at + ".axis";
      record(g.axis, loc, ["y", "xLeft", "xRight", "label", "ticks"]);
      const ay = number(g.axis.y, loc + ".y", 14, HEIGHT - 14);
      const xLeft = g.axis.xLeft === undefined ? 52 : number(g.axis.xLeft, loc + ".xLeft", 10, WIDTH - 20);
      const xRight = g.axis.xRight === undefined ? WIDTH - 32 : number(g.axis.xRight, loc + ".xRight", xLeft + 10, WIDTH - 10);
      const ticks = Object.hasOwn(g.axis, "ticks")
        ? list(g.axis.ticks, loc + ".ticks").map((t, i) => {
            const tLoc = loc + ".ticks[" + i + "]";
            record(t, tLoc, ["x", "label", "sublabel", "major", "break"]);
            return {
              x: number(t.x, tLoc + ".x", 0, WIDTH),
              label: string(t.label, tLoc + ".label"),
              ...(t.sublabel !== undefined ? { sublabel: string(t.sublabel, tLoc + ".sublabel") } : {}),
              ...(t.major ? { major: boolean(t.major, tLoc + ".major") } : {}),
              ...(t.break ? { break: boolean(t.break, tLoc + ".break") } : {}),
            };
          })
        : [];
      geography.axis = {
        y: ay,
        xLeft,
        xRight,
        ticks,
        ...(g.axis.label !== undefined ? { label: string(g.axis.label, loc + ".label") } : {}),
      };
    }
    if (Object.hasOwn(g, "eras")) {
      geography.eras = list(g.eras, at + ".eras").map((item, i) => {
        const loc = at + ".eras[" + i + "]";
        record(item, loc, ["id", "label", "dates", "xLeft", "xRight", "yTop", "yBottom", "tint", "kind"]);
        const xLeft = number(item.xLeft, loc + ".xLeft", 0, WIDTH - 1);
        const xRight = number(item.xRight, loc + ".xRight", xLeft + 1, WIDTH);
        const yTop = item.yTop !== undefined ? number(item.yTop, loc + ".yTop", 0, HEIGHT - 1) : undefined;
        const yBottom =
          item.yBottom !== undefined ? number(item.yBottom, loc + ".yBottom", (yTop ?? 0) + 1, HEIGHT) : undefined;
        const kind = item.kind === undefined ? "era" : string(item.kind, loc + ".kind");
        expect(eraKinds.includes(kind), loc + ".kind", "invalid era kind " + kind);
        return {
          ...(item.id !== undefined ? { id: string(item.id, loc + ".id") } : {}),
          label: string(item.label, loc + ".label"),
          ...(item.dates !== undefined ? { dates: string(item.dates, loc + ".dates") } : {}),
          xLeft,
          xRight,
          ...(yTop !== undefined ? { yTop } : {}),
          ...(yBottom !== undefined ? { yBottom } : {}),
          kind,
          ...(item.tint !== undefined ? { tint: color(item.tint, loc + ".tint") } : {}),
        };
      });
    }
    const trackIds = new Set();
    if (Object.hasOwn(g, "tracks")) {
      geography.tracks = list(g.tracks, at + ".tracks").map((item, i) => {
        const loc = at + ".tracks[" + i + "]";
        record(item, loc, ["id", "label", "sublabel", "yTop", "yBottom", "xLeft", "xRight", "tint", "kind"]);
        const id = string(item.id, loc + ".id");
        expect(!trackIds.has(id), loc + ".id", "duplicate track id " + id);
        trackIds.add(id);
        const yTop = number(item.yTop, loc + ".yTop", 0, HEIGHT - 1);
        const yBottom = number(item.yBottom, loc + ".yBottom", yTop + 1, HEIGHT);
        const xLeft = item.xLeft !== undefined ? number(item.xLeft, loc + ".xLeft", 0, WIDTH - 1) : undefined;
        const xRight =
          item.xRight !== undefined ? number(item.xRight, loc + ".xRight", (xLeft ?? 0) + 1, WIDTH) : undefined;
        const kind = item.kind === undefined ? "thread" : string(item.kind, loc + ".kind");
        expect(trackKinds.includes(kind), loc + ".kind", "invalid track kind " + kind);
        return {
          id,
          label: string(item.label, loc + ".label"),
          ...(item.sublabel !== undefined ? { sublabel: string(item.sublabel, loc + ".sublabel") } : {}),
          yTop,
          yBottom,
          ...(xLeft !== undefined ? { xLeft } : {}),
          ...(xRight !== undefined ? { xRight } : {}),
          kind,
          ...(item.tint !== undefined ? { tint: color(item.tint, loc + ".tint") } : {}),
        };
      });
    }
    if (Object.hasOwn(g, "spans")) {
      geography.spans = list(g.spans, at + ".spans").map((item, i) => {
        const loc = at + ".spans[" + i + "]";
        record(item, loc, ["id", "label", "track", "x0", "x1", "y", "h", "kind", "tint", "note", "minZoom"]);
        const x0 = number(item.x0, loc + ".x0", 0, WIDTH - 1);
        const x1 = number(item.x1, loc + ".x1", x0 + 1, WIDTH);
        const y = number(item.y, loc + ".y", 0, HEIGHT);
        const h = item.h === undefined ? 14 : number(item.h, loc + ".h", 4, 80);
        const kind = item.kind === undefined ? "era" : string(item.kind, loc + ".kind");
        expect(spanKinds.includes(kind), loc + ".kind", "invalid span kind " + kind);
        if (item.track !== undefined && trackIds.size) {
          expect(trackIds.has(string(item.track, loc + ".track")), loc + ".track", "unknown track " + item.track);
        }
        const minZoom = item.minZoom === undefined ? 1 : number(item.minZoom, loc + ".minZoom", 1, 16);
        return {
          ...(item.id !== undefined ? { id: string(item.id, loc + ".id") } : {}),
          label: string(item.label, loc + ".label"),
          ...(item.track !== undefined ? { track: string(item.track, loc + ".track") } : {}),
          x0,
          x1,
          y,
          h,
          kind,
          ...(item.tint !== undefined ? { tint: color(item.tint, loc + ".tint") } : {}),
          ...(item.note !== undefined ? { note: string(item.note, loc + ".note") } : {}),
          ...(minZoom !== 1 ? { minZoom } : {}),
        };
      });
    }
    const eventIds = new Set();
    geography.events = list(g.events ?? [], at + ".events").map((item, i) => {
      const loc = at + ".events[" + i + "]";
      record(item, loc, ["id", "name", "at", "date", "era", "track", "kind", "major", "minZoom", "offset", "note", "refs"]);
      const id = string(item.id, loc + ".id");
      expect(!eventIds.has(id), loc + ".id", "duplicate event id " + id);
      eventIds.add(id);
      const pt = vertex(item.at, loc + ".at");
      const kind = item.kind === undefined ? "milestone" : string(item.kind, loc + ".kind");
      expect(eventKinds.includes(kind), loc + ".kind", "invalid event kind " + kind);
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
      const refs =
        item.refs !== undefined
          ? list(item.refs, loc + ".refs").map((r, j) => {
              expect(
                Number.isInteger(r) && r >= 0 && r < geography.sources.length,
                loc + ".refs[" + j + "]",
                "bad geography source index " + r,
              );
              return r;
            })
          : undefined;
      return {
        id,
        name: string(item.name, loc + ".name"),
        at: pt,
        kind,
        ...(item.date !== undefined ? { date: string(item.date, loc + ".date") } : {}),
        ...(item.era !== undefined ? { era: string(item.era, loc + ".era") } : {}),
        ...(item.track !== undefined ? { track: string(item.track, loc + ".track") } : {}),
        ...(item.major ? { major: boolean(item.major, loc + ".major") } : {}),
        ...(minZoom !== 1 ? { minZoom } : {}),
        ...(offset ? { offset } : {}),
        ...(item.note !== undefined ? { note: string(item.note, loc + ".note") } : {}),
        ...(refs && refs.length ? { refs } : {}),
      };
    });
    if (Object.hasOwn(g, "links")) {
      geography.links = list(g.links, at + ".links").map((item, i) => {
        const loc = at + ".links[" + i + "]";
        record(item, loc, ["from", "to", "kind", "label", "method", "via", "curve", "certainty", "minZoom", "note"]);
        const from = string(item.from, loc + ".from");
        const to = string(item.to, loc + ".to");
        expect(eventIds.has(from), loc + ".from", "unknown event " + from);
        expect(eventIds.has(to), loc + ".to", "unknown event " + to);
        const kind = item.kind === undefined ? "causal" : string(item.kind, loc + ".kind");
        expect(linkKinds.includes(kind), loc + ".kind", "invalid link kind " + kind);
        const certainty = item.certainty === undefined ? "canonical" : string(item.certainty, loc + ".certainty");
        expect(certainties.includes(certainty), loc + ".certainty", "invalid certainty " + certainty);
        const minZoom = item.minZoom === undefined ? 1 : number(item.minZoom, loc + ".minZoom", 1, 16);
        return {
          from,
          to,
          kind,
          certainty,
          ...(item.label !== undefined ? { label: string(item.label, loc + ".label") } : {}),
          ...(item.method !== undefined ? { method: string(item.method, loc + ".method") } : {}),
          ...(item.via !== undefined ? { via: line(item.via, loc + ".via", 1, false) } : {}),
          ...(item.curve !== undefined ? { curve: number(item.curve, loc + ".curve", -400, 400) } : {}),
          ...(minZoom !== 1 ? { minZoom } : {}),
          ...(item.note !== undefined ? { note: string(item.note, loc + ".note") } : {}),
        };
      });
    }
    if (Object.hasOwn(g, "annotations")) {
      geography.annotations = parseAnnotations(g.annotations, at + ".annotations");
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
  if (Object.hasOwn(g, "structures")) {
    const structKinds = ["masonry", "cutaway", "interior", "roof", "foundation", "water", "glass", "metal", "scaffold"];
    const hatchKinds = ["none", "horizontal", "diagonal", "cross", "brick", "wave"];
    geography.structures = list(g.structures, at + ".structures").map((item, i) => {
      const loc = at + ".structures[" + i + "]";
      record(item, loc, ["points", "kind", "hatch", "tint"]);
      const kind = item.kind === undefined ? "masonry" : string(item.kind, loc + ".kind");
      expect(structKinds.includes(kind), loc + ".kind", "invalid structure kind " + kind);
      const hatch = item.hatch === undefined ? "none" : string(item.hatch, loc + ".hatch");
      expect(hatchKinds.includes(hatch), loc + ".hatch", "invalid hatch kind " + hatch);
      return {
        points: line(item.points, loc + ".points", 3, true),
        kind,
        ...(hatch !== "none" ? { hatch } : {}),
        ...(item.tint !== undefined ? { tint: color(item.tint, loc + ".tint") } : {}),
      };
    });
  }
  if (Object.hasOwn(g, "lines")) {
    const lineKinds = ["wall", "deck", "shaft", "cable", "canal", "rail", "guide"];
    geography.lines = list(g.lines, at + ".lines").map((item, i) => {
      const loc = at + ".lines[" + i + "]";
      if (Array.isArray(item)) return { points: line(item, loc, 2, true), kind: "wall" };
      record(item, loc, ["points", "kind", "weight", "minZoom", "name"]);
      const kind = item.kind === undefined ? "wall" : string(item.kind, loc + ".kind");
      expect(lineKinds.includes(kind), loc + ".kind", "invalid line kind " + kind);
      const minZoom = item.minZoom === undefined ? 1 : number(item.minZoom, loc + ".minZoom", 1, 16);
      return {
        points: line(item.points, loc + ".points", 2, true),
        kind,
        ...(minZoom !== 1 ? { minZoom } : {}),
        ...(item.weight !== undefined ? { weight: number(item.weight, loc + ".weight", 0.2, 12) } : {}),
        ...(item.name !== undefined ? { name: string(item.name, loc + ".name") } : {}),
      };
    });
  }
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
    expect((!stars && !elevation && !genealogy && !timeline) || !arr.length, label, "terrain cannot appear on a " + chart + " chart");
    if (key === "blocks") {
      list(arr, label).forEach((v, i) => {
        const loc = label + "[" + i + "]";
        if (Array.isArray(v)) {
          land.blocks.push({ points: line(v, loc, 3, true), kind: "district", hatch: "diagonal" });
        } else {
          record(v, loc, ["points", "kind", "hatch", "minZoom"]);
          const kind = v.kind === undefined ? "district" : string(v.kind, loc + ".kind");
          expect(blockKinds.includes(kind), loc + ".kind", "invalid block kind " + kind);
          const hatch =
            v.hatch === undefined
              ? kind === "civic"
                ? "none"
                : kind === "cemetery"
                  ? "cross"
                  : "diagonal"
              : string(v.hatch, loc + ".hatch");
          expect(blockHatches.includes(hatch), loc + ".hatch", "invalid block hatch " + hatch);
          const minZoom = v.minZoom === undefined ? 1 : number(v.minZoom, loc + ".minZoom", 1, 16);
          land.blocks.push({
            points: line(v.points, loc + ".points", 3, true),
            kind,
            ...(hatch !== "none" ? { hatch } : {}),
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
  const settlementKinds = ["capital", "city", "fortress", "port", "ruin", "temple", "camp", "pass", "battlefield", "landmark"];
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
          record(v, loc, town ? ["at", "offset", "major", "minZoom", "kind"] : ["at", "angle", "size", "kind"]);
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
          } else v = [...xy, v.angle ?? 0, v.size ?? 18, ...(Object.hasOwn(v, "kind") ? [v.kind] : [])];
        }
        list(v, loc, 4, town ? 7 : 5);
        point(v.slice(0, 2), loc);
        number(v[2], loc, -WIDTH, WIDTH);
        number(v[3], loc, town ? -HEIGHT : 0.1, HEIGHT);
        if (v.length >= 5)
          expect(
            town
              ? [0, 1].includes(v[4])
              : ["river", "sea", "range", "forest", "polity", "arm", "nebula", "region", "plain", "desert", "marsh", "tier", "chamber"].includes(v[4]),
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
      places[key][name] = v;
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
  }
  for (const [child, parent] of Object.entries(places.within)) {
    const loc = origin + ".places.within." + child;
    expect(hasStop(child), loc, "unknown child stop " + child);
    expect(hasStop(parent), loc, "unknown parent area " + parent);
    expect(child !== parent, loc, "stop cannot be within itself");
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
      ...(directed ? { directed: true } : {}),
      ...(mode ? { mode } : {}),
      ...(names ? { names } : {}),
    };
  });
  return { geography, land, places, passages };
}
module.exports = { geometry, box, sources };
