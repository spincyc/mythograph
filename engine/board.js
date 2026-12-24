// Read a board, a picture written as a list of marks, and refuse one that would print badly.
// The renderer lays the marks out, so a fault found here is a fault that a reader would see.
const { expect, record, list, number, string, boolean, unique } = require("./validation");
const { layout, outline, hues, styles, bounds, corners, within, length, measurable } = require("../atlas/render/diagram-15-board");
const { OBJECT_KINDS } = require("../atlas/render/elevation-objects");

const SHEET = [22, 22, 1356, 916], LEAST = 11, SLACK = 2;
const dyn = ["lens", "hypothesis", "when"];
// A mark that says what it means takes the colour that the key gives to that meaning.
const claim = ["id", "means", "name", "note", "locator", "refs", "books", ...dyn];
const fields = {
  grid: ["box", "columns", "rows", "gap"],
  band: ["box", "cell", "label", "side", "anchor", "tint", "line", "weight", "size", ...claim],
  rule: ["points", "line", "tint", "weight", "books", ...dyn],
  axis: ["from", "to", "range", "ticks", "label", "side", "tint", "weight", "size", ...dyn],
  card: ["box", "cell", "title", "text", "shape", "align", "tint", "line", "weight", "size", ...claim],
  dot: ["at", "cell", "r", "shape", "tint", "label", "side", "width", "size", ...claim],
  link: ["from", "to", "via", "bend", "arrow", "onFocus", "line", "tint", "weight", "label", "labelAt", "side", "width", "size", ...claim],
  text: ["at", "cell", "text", "style", "anchor", "angle", "width", "tint", "size", "books", ...dyn],
  shape: ["points", "path", "object", "at", "scale", "flip", "fill", "tint", "line", "weight", ...claim],
  key: ["at", "items", "columns", "width", "title", "size", ...dyn],
};
const words = {
  tint: Object.keys(hues), fill: [...Object.keys(hues), "paper"], line: ["solid", "dashed", "dotted", "double"],
  bend: ["straight", "elbow", "arc"], arrow: ["none", "end", "start", "both"], style: Object.keys(styles),
  anchor: ["start", "middle", "end"], align: ["middle", "left"], object: OBJECT_KINDS,
  shape: { card: ["box", "round", "page", "plain"], dot: ["circle", "ring", "square", "diamond", "cross"] },
  side: { band: ["top", "bottom", "left", "right"], dot: ["on", "right", "left", "above", "below"], link: ["on", "above", "below", "left", "right"], any: ["right", "left", "above", "below"] },
};

const say = (m, i) => {
  const label = m.name || m.title || m.label || m.text || m.id || (m.mark === "link" ? [m.from, m.to].map(e => Array.isArray(e) ? "a point" : e).join(" to ") : "");
  return m.mark + (label ? " " + JSON.stringify(label.length > 34 ? label.slice(0, 32) + "…" : label) : "") + " (spec[" + i + "])";
};

// Check every field, replace cells by coordinates, and drop the grids.
function read(spec, at, sourceCount) {
  list(spec, at, 1);
  const marks = [], places = [];
  let grid;
  spec.forEach((raw, i) => {
    const loc = at + "[" + i + "]";
    record(raw, loc);
    const kind = raw.mark;
    expect(fields[kind], loc + ".mark", "every entry needs a mark: " + Object.keys(fields).join(", "));
    const who = ["name", "title", "label", "text", "id"].every(k => raw[k] === undefined || typeof raw[k] === "string") ? say(raw, i) : kind;
    const no = (ok, key, message) => expect(ok, key ? loc + "." + key : loc, who + ": " + message);
    const takes = new Set(["mark", ...fields[kind]]);
    for (const key of Object.keys(raw)) no(takes.has(key), key, "unknown field; a " + kind + " takes " + fields[kind].join(", "));
    const has = key => raw[key] !== undefined;
    const point = (v, key) => {
      no(Array.isArray(v) && v.length === 2 && v.every(Number.isFinite), key, "expected a point [x, y]");
      return [...v];
    };
    const pick = (value, key, options) => no(options.includes(value), key, JSON.stringify(value) + " is not one of " + options.join(", "));
    const m = { mark: kind };

    for (const key of ["id", "means", "name", "title", "label", "text", "note", "locator"]) if (has(key)) {
      m[key] = string(raw[key], loc + "." + key);
      const odd = key !== "id" && key !== "note" && key !== "locator" && [...m[key]].find(ch => !measurable(ch));
      no(!odd, key, "the atlas typeface has no " + JSON.stringify(odd || "") + "; write it in words");
    }
    for (const key of ["tint", "fill", "line", "bend", "arrow", "style", "anchor", "align", "object"]) if (has(key)) {
      const free = key === "line" && kind === "shape" ? [...words.line, "none"]
        : key === "tint" && (kind === "text" || kind === "shape") ? [...words.tint, "paper"]
        : words[key];
      pick(raw[key], key, free);
      m[key] = raw[key];
    }
    for (const key of ["shape", "side"]) if (has(key)) {
      pick(raw[key], key, words[key][kind] || words[key].any);
      m[key] = raw[key];
    }
    for (const [key, lo, hi] of [["r", 2, 400], ["weight", 0.4, 8], ["width", 24, 1356], ["angle", -90, 90], ["labelAt", 0, 1], ["scale", 0.1, 40]])
      if (has(key)) m[key] = number(raw[key], loc + "." + key, lo, hi);
    if (has("size")) {
      no(Number.isFinite(raw.size) && raw.size >= LEAST && raw.size <= 60, "size", "type below " + LEAST + " cannot be read; use " + LEAST + " to 60");
      m.size = raw.size;
    }
    if (has("columns")) m.columns = number(raw.columns, loc + ".columns", 1, 60);
    if (has("flip")) m.flip = boolean(raw.flip, loc + ".flip");
    for (const key of ["points", "via"]) if (has(key)) m[key] = list(raw[key], loc + "." + key, key === "via" ? 1 : 2).map(p => point(p, key));
    if (has("at")) m.at = point(raw.at, "at");
    if (has("box")) {
      no(Array.isArray(raw.box) && raw.box.length === 4 && raw.box.every(Number.isFinite) && raw.box[2] > 0 && raw.box[3] > 0, "box", "expected [left, top, width, height]");
      m.box = [...raw.box];
    }

    if (kind === "grid") {
      no(m.box && m.columns && has("rows"), "", "a grid needs box, columns and rows");
      const gap = has("gap") ? point(raw.gap, "gap") : [0, 0], rows = number(raw.rows, loc + ".rows", 1, 60), [x, y, w, h] = m.box;
      const size = [(w + gap[0]) / m.columns - gap[0], (h + gap[1]) / rows - gap[1]];
      no(size.every(n => n > 0), "gap", "the gaps leave no room for the cells");
      grid = { count: [m.columns, rows], box: ([c, r, cs = 1, rs = 1]) => [x + (c - 1) * (size[0] + gap[0]), y + (r - 1) * (size[1] + gap[1]), cs * (size[0] + gap[0]) - gap[0], rs * (size[1] + gap[1]) - gap[1]] };
      return;
    }
    if (has("cell")) {
      const cell = raw.cell;
      no(grid, "cell", "put a grid before the first mark that uses a cell");
      no(!m.box && !m.at, "cell", "give a cell or coordinates, not both");
      no(Array.isArray(cell) && [2, 4].includes(cell.length) && cell.every(n => Number.isFinite(n) && n > 0) &&
        [0, 1].every(k => cell[k] >= 1 && cell[k] + (cell[k + 2] ?? 1) - 1 <= grid.count[k]), "cell",
      "expected [column, row] or [column, row, columns, rows] inside the grid of " + grid.count.join(" by "));
      const box = grid.box(cell).map(n => Math.round(n * 100) / 100);
      if (kind === "card" || kind === "band") m.box = box;
      else { m.at = [box[0] + box[2] / 2, box[1] + box[3] / 2]; if (kind === "text") m.centered = true; }
    }

    if (kind === "card" || kind === "band") no(m.box, "", "needs a box [left, top, width, height] or a cell");
    if (kind === "dot" || kind === "text" || kind === "key") no(m.at, "", "needs at [x, y]" + (kind === "key" ? "" : " or a cell"));
    if (kind === "card") no(m.title || m.text, "", "needs a title, a text or both");
    if (kind === "text") no(m.text, "", "needs text");
    if (kind === "rule") no(m.points, "", "needs points, at least two");
    if (kind === "band") no(m.label || m.tint || m.line, "", "would draw nothing; give it a tint, a line or a label");
    if (kind === "shape") {
      no(["points", "path", "object"].filter(has).length === 1, "", "give one of points, path or object");
      if (m.object) no(m.at, "", "an object needs at [x, y], the middle of its foot");
      if (has("path")) m.path = string(raw.path, loc + ".path");
      no(m.object || outline(m.path || m.points, m.at, m.scale, m.flip), "path", "a path uses capital M, L, H, V, Q, C and Z with plain numbers, and starts with M");
      no(m.object || m.fill || m.line !== "none", "", "would draw nothing; give it a fill or a line");
    }
    if (kind === "axis") {
      for (const key of ["from", "to"]) m[key] = point(raw[key], key);
      no((m.from[0] === m.to[0]) !== (m.from[1] === m.to[1]), "", "an axis runs straight across or straight down");
      m.range = has("range") ? point(raw.range, "range") : [0, 1];
      no(m.range[0] !== m.range[1], "range", "the two ends of the range must differ");
      no(!m.side || ["above", "below"].includes(m.side) === (m.from[1] === m.to[1]), "side", "a level axis has its words above or below, an upright one left or right");
      m.ticks = list(raw.ticks ?? [], loc + ".ticks").map((t, k) => {
        const [lo, hi] = [...m.range].sort((a, b) => a - b);
        no(Array.isArray(t) && t.length <= 2 && Number.isFinite(t[0]) && t[0] >= lo && t[0] <= hi && (t[1] === undefined || typeof t[1] === "string"), "ticks[" + k + "]", "expected [value, words] with the value inside the range");
        return [...t];
      });
    }
    if (kind === "key") m.items = list(raw.items, loc + ".items", 1).map((it, k) => {
      const spot = loc + ".items[" + k + "]";
      record(it, spot, ["text", "means", "tint", "shape", "line", "arrow"]);
      string(it.text, spot + ".text");
      if (it.means !== undefined) string(it.means, spot + ".means");
      if (it.tint !== undefined) pick(it.tint, "items[" + k + "].tint", words.tint);
      if (it.shape !== undefined) pick(it.shape, "items[" + k + "].shape", words.shape.dot);
      if (it.line !== undefined) pick(it.line, "items[" + k + "].line", words.line);
      if (it.arrow !== undefined) boolean(it.arrow, spot + ".arrow");
      return { ...it };
    });
    if (has("onFocus")) m.onFocus = string(raw.onFocus, loc + ".onFocus");
    if (kind === "link") for (const key of ["from", "to"]) m[key] = typeof raw[key] === "string" ? raw[key] : point(raw[key], key);

    if (has("books")) {
      const key = loc + ".books";
      m.books = unique(list(raw.books, key, 1).map((b, j) => string(b, key + "[" + j + "]")), key);
    }
    for (const key of ["lens", "hypothesis"]) if (has(key)) {
      const vals = Array.isArray(raw[key])
        ? list(raw[key], loc + "." + key, 1).map((v, j) => string(v, loc + "." + key + "[" + j + "]"))
        : [string(raw[key], loc + "." + key)];
      m[key] = vals.length === 1 ? vals[0] : unique(vals, loc + "." + key);
    }
    if (has("when")) {
      const wLoc = loc + ".when";
      record(raw.when, wLoc, ["lens", "hypothesis", "mode", "focus", "show", "tint", "line", "weight", "alpha"]);
      const wObj = {};
      for (const k of ["lens", "hypothesis", "mode", "focus"]) if (raw.when[k] !== undefined) {
        const vals = Array.isArray(raw.when[k])
          ? list(raw.when[k], wLoc + "." + k, 1).map((v, j) => string(v, wLoc + "." + k + "[" + j + "]"))
          : [string(raw.when[k], wLoc + "." + k)];
        wObj[k] = vals.length === 1 ? vals[0] : unique(vals, wLoc + "." + k);
      }
      if (raw.when.show !== undefined) {
        pick(raw.when.show, "when.show", ["only", "hide"]);
        wObj.show = raw.when.show;
      }
      if (raw.when.tint !== undefined) {
        pick(raw.when.tint, "when.tint", words.tint);
        wObj.tint = raw.when.tint;
      }
      if (raw.when.line !== undefined) {
        pick(raw.when.line, "when.line", [...words.line, "none"]);
        wObj.line = raw.when.line;
      }
      if (raw.when.weight !== undefined) wObj.weight = number(raw.when.weight, wLoc + ".weight", 0.4, 8);
      if (raw.when.alpha !== undefined) wObj.alpha = number(raw.when.alpha, wLoc + ".alpha", 0, 1);
      m.when = wObj;
    }
    if (m.note || m.locator || has("refs")) {
      no(m.id, "id", "a mark with a note needs an id, so that a link can open it");
      no(/^[a-z0-9][a-z0-9-]*$/.test(m.id), "id", "use small letters, digits and hyphens");
      no(m.note, "note", "a mark that can be opened needs a note");
      no(m.locator, "locator", "has a note but no locator; say where in the work it is, such as \"chapter 4\"");
      no(has("refs") || sourceCount === 1, "refs", "needs refs, the numbers of its sources in geography.sources, counted from 0");
      m.refs = has("refs") ? list(raw.refs, loc + ".refs", 1).map(n => {
        no(Number.isInteger(n) && n >= 0 && n < sourceCount, "refs", "there is no source " + n + "; geography.sources holds " + sourceCount + ", counted from 0");
        return n;
      }) : [0];
      no(m.name || m.title || m.label || m.mark === "link", "name", "needs a name, for search and for the reader's list");
    }
    marks.push(m);
    places.push(i);
  });

  colour(marks, places, at);
  const ids = new Map();
  marks.forEach((m, k) => {
    if (!m.id) return;
    expect(!ids.has(m.id), at + "[" + places[k] + "].id", say(m, places[k]) + ": the id " + JSON.stringify(m.id) + " is already taken by " + (ids.has(m.id) ? say(...ids.get(m.id)) : ""));
    ids.set(m.id, [m, places[k]]);
  });
  marks.forEach((m, k) => {
    if (m.mark !== "link") return;
    for (const key of ["from", "to"]) {
      if (Array.isArray(m[key])) continue;
      const loc = at + "[" + places[k] + "]." + key, end = ids.get(m[key])?.[0];
      expect(end, loc, say(m, places[k]) + ": no mark has the id " + JSON.stringify(m[key]));
      expect(["card", "dot", "shape", "band"].includes(end.mark), loc, say(m, places[k]) + ": a link ends on a card, dot, shape, band or point, not on a " + end.mark);
    }
    if (m.onFocus) {
      expect([m.from, m.to].includes(m.onFocus) && ids.get(m.onFocus)?.[0].note, at + "[" + places[k] + "].onFocus",
        say(m, places[k]) + ": onFocus must name an endpoint that can be opened");
    }
    expect(m.from !== m.to, at + "[" + places[k] + "].to", say(m, places[k]) + ": starts and ends on the same mark");
  });
  return { marks, places };
}

// Give each mark that says what it means the colour of that meaning in the key. The meaning
// itself is then dropped: the marks that are drawn carry colours only.
function colour(marks, places, at) {
  const key = new Map(), used = new Set();
  marks.forEach((m, k) => m.mark === "key" && m.items.forEach((it, j) => {
    if (!it.means) return;
    const loc = at + "[" + places[k] + "].items[" + j + "].means";
    expect(!key.has(it.means), loc, "the key explains " + JSON.stringify(it.means) + " twice");
    expect(it.tint || it.line || it.shape, loc, "a meaning needs a tint, a line or a shape to be known by");
    key.set(it.means, { it, loc });
  }));
  const byTint = new Map([...key.values()].filter(({ it }) => it.tint && !it.line).map(({ it }) => [it.tint, it.text]));
  marks.forEach((m, k) => {
    if (m.mark === "key") return;
    const loc = at + "[" + places[k] + "]", who = say(m, places[k]);
    if (!m.means) {
      expect(!["card", "dot"].includes(m.mark) || !byTint.has(m.tint), loc + ".tint", who + ": is " + m.tint + ", which the key reads as " + JSON.stringify(byTint.get(m.tint)) + "; give it means, or another tint");
      return;
    }
    const found = key.get(m.means);
    expect(found, loc + ".means", who + ": means " + JSON.stringify(m.means) + ", which no key item explains; the key has " + ([...key.keys()].join(", ") || "no meanings"));
    const { it } = found;
    for (const f of ["tint", ...(m.mark === "shape" ? [] : ["line"])]) if (it[f]) {
      expect(!m[f] || m[f] === it[f], loc + "." + f, who + ": is " + m[f] + " and means " + JSON.stringify(it.text) + ", which is " + it[f] + " in the key");
      m[f] = it[f];
    }
    if (m.mark === "shape" && m.fill && it.tint) m.fill = it.tint;
    used.add(m.means);
    delete m.means;
  });
  for (const [id, { it, loc }] of key) {
    expect(used.has(id), loc, "the key explains " + JSON.stringify(it.text) + " and nothing on the board means it");
    delete it.means;
  }
}

// How far two convex outlines reach into each other. Zero or less means that they are apart.
function depth(a, b) {
  const gap = clear(a, b);
  if (gap > 0) return -gap; // most pairs on a board are far apart, and their boxes show it
  let least = Infinity;
  for (const poly of [a, b]) for (let i = 0; i < poly.length; i++) {
    const [x0, y0] = poly[i], [x1, y1] = poly[(i + 1) % poly.length], n = Math.hypot(x1 - x0, y1 - y0);
    if (!n) continue;
    let top = Infinity, low = -Infinity;
    for (const pts of [a, b]) {
      let max = -Infinity, min = Infinity;
      for (const p of pts) {
        const v = (p[0] * (y1 - y0) - p[1] * (x1 - x0)) / n;
        if (v > max) max = v;
        if (v < min) min = v;
      }
      if (max < top) top = max;
      if (min > low) low = min;
    }
    if (top - low < least) least = top - low;
    if (least <= 0) return least;
  }
  return least;
}
// The upright box round some points: left, top, right, bottom. Kept, because every pair asks for it again.
const edges = new WeakMap();
function edge(pts) {
  let e = edges.get(pts);
  if (!e) {
    e = [Infinity, Infinity, -Infinity, -Infinity];
    for (const [x, y] of pts) {
      if (x < e[0]) e[0] = x;
      if (y < e[1]) e[1] = y;
      if (x > e[2]) e[2] = x;
      if (y > e[3]) e[3] = y;
    }
    edges.set(pts, e);
  }
  return e;
}
// How far apart the boxes round two sets of points are, or zero when they meet.
function clear(a, b) {
  const p = edge(a), q = edge(b);
  return Math.max(0, p[0] - q[2], q[0] - p[2], p[1] - q[3], q[1] - p[3]);
}
const grow = ([x, y, w, h], n) => [x - n, y - n, w + 2 * n, h + 2 * n];
const inside = (pts, box) => pts.every(p => within(p, box, 0.5));
// The points of a line, close enough together to test against a box or a letter.
const walk = pts => pts.flatMap((p, i) => {
  if (!i) return [p];
  const q = pts[i - 1], n = Math.max(1, Math.ceil(Math.hypot(p[0] - q[0], p[1] - q[1]) / 3));
  return Array.from({ length: n }, (_, k) => [q[0] + (p[0] - q[0]) * (k + 1) / n, q[1] + (p[1] - q[1]) * (k + 1) / n]);
});
// Is a point inside a convex quad, by more than a margin?
const under = (p, quad, margin) => quad.every((a, i) => {
  const b = quad[(i + 1) % 4];
  return ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) / (Math.hypot(b[0] - a[0], b[1] - a[1]) || 1) > margin;
});
const holds = (runs, [x, y]) => runs.reduce((odd, run) => run.reduce((o, [ax, ay], i) => {
  const [bx, by] = run[(i + 1) % run.length];
  return (ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax ? !o : o;
}, odd), false);

// Everything wrong with the way a board falls on the sheet, in words that say what to change.
function faults(marks, about = {}, places = marks.map((_, i) => i)) {
  const laid = layout(marks, about), out = [];
  const name = m => m.kind === "cartouche" ? "the title plate" : say(marks[m.i], places[m.i]);
  const add = (m, message) => out.push(name(m) + ": " + message);
  const quote = t => JSON.stringify(t.str.length > 30 ? t.str.slice(0, 28) + "…" : t.str);
  const of = t => t.m.kind === "text" ? `the words ${quote(t)} (spec[${places[t.m.i]}])` : `the words ${quote(t)} of ${name(t.m)}`;
  const all = [...laid.marks, ...(laid.title ? [{ ...laid.title, i: Infinity }] : [])];
  const texts = all.flatMap(m => (m.texts || []).map(t => ({ ...t, m })));
  const cards = all.filter(m => m.kind === "card" || m.kind === "cartouche");
  const dots = all.filter(m => m.kind === "dot");
  const links = all.filter(m => m.kind === "link" && !m.short && !m.hidden);
  const objects = all.filter(m => m.object);
  const solid = m => m.kind === "cartouche" || (m.kind === "card" && m.shape !== "plain");
  // The title plate is always drawn last, so whatever it touches has to move.
  const plate = m => m.kind === "cartouche";
  const hidden = m => add(m, "lies under the title plate; move it, or move the plate with geography.cartouche");
  const round = m => Array.from({ length: 12 }, (_, k) => [m.at[0] + m.r * Math.cos(k * Math.PI / 6), m.at[1] + m.r * Math.sin(k * Math.PI / 6)]);

  for (const m of all) {
    if (m.hidden) continue;
    if (m.over) {
      const [w, h] = m.over.need.map(Math.ceil), [bw, bh] = m.over.has.map(Math.floor);
      add(m, `its words need ${w} by ${h} and the card is ${bw} by ${bh}; enlarge the card, cut words, or lower size (never below ${LEAST})`);
    }
    if (m.short) add(m, "there is no room to draw the line; move its ends at least 20 apart");
    const reach = [...(m.box && m.kind !== "link" ? corners(m.box) : []), ...(m.texts || []).flatMap(t => t.quad), ...(m.strokes || []).flat()];
    if (reach.length) {
      const [x, y, w, h] = bounds(reach), [sx, sy, sw, sh] = SHEET;
      const past = [["left", sx - x], ["top", sy - y], ["right", x + w - sx - sw], ["bottom", y + h - sy - sh]].filter(p => p[1] > 0.5);
      for (const [side, n] of past) add(m, `runs ${Math.ceil(n)} past the ${side} of the sheet; ` + (plate(m) ? "move geography.cartouche" : `keep between ${sx} and ${sx + sw} across and ${sy} and ${sy + sh} down`));
    }
  }

  // Words against words.
  texts.forEach((a, i) => texts.slice(i + 1).forEach(b => {
    if (depth(a.quad, b.quad) <= SLACK || (a.m === b.m && a.role === b.role && a.role !== "tick")) return;
    if (plate(a.m) !== plate(b.m)) return hidden(plate(a.m) ? b.m : a.m);
    add(b.m, a.m === b.m ? `two of its labels, ${quote(a)} and ${quote(b)}, run into each other; shorten or spread them` : `its words ${quote(b)} run into ${of(a)}; move one of them`);
  }));

  // Words against cards and dots.
  for (const t of texts) {
    for (const c of cards) {
      if (c === t.m || depth(t.quad, corners(c.box)) <= SLACK) continue;
      if (plate(c) || plate(t.m)) { hidden(plate(c) ? t.m : c); continue; }
      const on = inside(t.quad, c.box);
      if (on && t.m.i > c.i) continue;
      if (t.m.kind === "card" && depth(corners(t.m.box), corners(c.box)) > SLACK && !on) continue; // reported as two cards
      add(t.m, on ? `${name(c)} is drawn over its words ${quote(t)}; put that earlier in the list or move it` : `its words ${quote(t)} cross the edge of ${name(c)}; move them clear of it`);
    }
    for (const d of dots) {
      if (d === t.m || depth(t.quad, round(d)) <= 1) continue;
      if (d.shape === "ring" && d.r > 14 && t.quad.every(p => Math.hypot(p[0] - d.at[0], p[1] - d.at[1]) < d.r)) continue;
      if (d.r >= 40 && t.m.i > d.i && t.quad.every(p => Math.hypot(p[0] - d.at[0], p[1] - d.at[1]) < d.r - 3)) continue;
      add(t.m, `its words ${quote(t)} touch ${name(d)}; move them, or set side on the dot's label`);
    }
    for (const o of objects) if (o !== t.m && depth(t.quad, corners(grow(o.box, -3))) > 0) add(t.m, `its words ${quote(t)} touch ${name(o)}; move one of them`);
  }

  // Cards and dots against each other.
  cards.forEach((a, i) => cards.slice(i + 1).forEach(b => {
    const d = depth(corners(a.box), corners(b.box));
    if (d <= SLACK) return;
    if (plate(a) || plate(b)) return hidden(plate(a) ? b : a);
    if (inside(corners(b.box), a.box)) return;
    add(b, inside(corners(a.box), b.box) ? `covers ${name(a)}; list the larger card first` : `overlaps ${name(a)} by ${Math.ceil(d)}; move one of them, or put it wholly inside`);
  }));
  dots.forEach((a, i) => {
    for (const b of dots.slice(i + 1)) {
      const far = Math.hypot(a.at[0] - b.at[0], a.at[1] - b.at[1]);
      if (far < a.r + b.r - 1 && far + Math.min(a.r, b.r) > Math.max(a.r, b.r)) add(b, `overlaps ${name(a)}; space the two at least ${Math.ceil(a.r + b.r + 4)} apart`);
    }
    for (const c of cards) if (solid(c) && c.i > a.i && depth(round(a), corners(c.box)) > SLACK) plate(c) ? hidden(a) : add(a, `${name(c)} is drawn over it; move one of them, or list the dot later`);
  });

  // Links and other lines.
  const through = (run, test) => run.filter(test).length * 3, crossed = new Set();
  for (const l of links) {
    const path = walk(l.pts);
    const around = box => l.ends.some(e => e && inside(corners(e.box), box));
    for (const c of cards) {
      if (around(c.box) && !l.ends.includes(c)) continue;
      if (through(path, p => within(p, grow(c.box, -1.5))) > 4 && crossed.add(l.i + " " + c.i))
        add(l, l.ends.includes(c) ? `runs back across ${name(c)}; add a via point that leads it away, or change bend` : `runs through ${name(c)}; lead it around with via points or bend, or move the card`);
    }
    for (const d of dots) if (!l.ends.includes(d) && !l.ends.some(e => e?.kind === "dot" && Math.hypot(e.at[0] - d.at[0], e.at[1] - d.at[1]) < d.r) && through(path, p => Math.hypot(p[0] - d.at[0], p[1] - d.at[1]) < d.r + 1) > 3)
      add(l, `runs through ${name(d)}; lead it around with via points or bend`);
    if (l.label) {
      const seen = l.pieces.map(length), ends = { none: 0, end: 1, start: 1, both: 2 }[l.arrow || "none"];
      if (seen.length < 1 || Math.min(...seen) < (ends ? 16 : 8) || seen.reduce((a, b) => a + b, 0) < 30 + 10 * ends)
        add(l, `its label leaves too little of the line to see; shorten the label, set width to wrap it, or set side to above, below, left or right`);
    }
    for (const k of links.slice(links.indexOf(l) + 1)) {
      const shared = l.ends.filter(e => e && k.ends.includes(e)).length;
      if (shared === 1) continue;
      if (clear(path, k.pts) > 2.5) continue;
      const near = path.filter(p => k.pts.some((b, i) => i && apart(p, k.pts[i - 1], b) < 2.5)).length * 3;
      if (near > 30) add(k, `lies on top of ${name(l)}; give one of them a via point or bend "arc"`);
    }
  }
  const strokes = all.flatMap(m => (m.kind === "band" && m.line ? [[...corners(m.box), m.box.slice(0, 2)]] : m.strokes || []).map(s => ({ m, run: walk(s) })));
  for (const { m, run } of strokes) for (const t of texts) {
    if (clear(run, t.quad) > 0 || (t.m === m && (m.kind !== "link" || (m.side || "on") === "on"))) continue;
    if (crossed.has(m.i + " " + t.m.i)) continue;
    if (cards.some(c => solid(c) && c.i > m.i && inside(t.quad, c.box))) continue;
    if (run.some(p => under(p, t.quad, 1))) add(m, t.m === m ? `runs through its own label ${quote(t)}; choose another side or labelAt` : `runs through ${of(t)}; move one of them`);
  }

  // What is drawn later must not hide what came before.
  for (const m of laid.marks) {
    if (m.kind === "band" && (m.tint || m.line)) {
      const first = laid.marks.find(x => x.i < m.i && ["card", "dot", "text", "link"].includes(x.kind) && depth(corners(x.box || bounds(x.texts[0].quad)), corners(m.box)) > SLACK);
      if (first) add(m, `is laid over ${name(first)}; list bands before the marks that stand on them`);
    }
    if (m.kind !== "shape" || (!m.fill && !m.object)) continue;
    const covers = p => m.object ? within(p, grow(m.box, -5)) : holds(m.runs, p);
    for (const t of texts) if (t.m.i < m.i && !m.object && t.quad.some(covers)) add(m, `hides ${of(t)}; list the shape first`);
    for (const x of [...cards, ...dots]) {
      const over = x.kind === "dot" ? covers(x.at) : m.object ? depth(corners(x.box), corners(grow(m.box, -5))) > 0 && !inside(corners(m.box), x.box) : x.i < m.i && corners(x.box).some(covers);
      if (over && (m.object || x.i < m.i)) add(m, `overlaps ${name(x)}; move one of them${m.object ? "" : ", or list the shape first"}`);
    }
  }
  return [...new Set(out)];
}
function apart([x, y], [ax, ay], [bx, by]) {
  const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - ax - t * dx, y - ay - t * dy);
}

function whenTagList(v) {
  if (Array.isArray(v)) return v.map(String);
  if (typeof v === "string" && v.trim()) return [v.trim()];
  return [];
}

function matchesCond(cond, state) {
  if (!cond || typeof cond !== "object") return false;
  const checks = [
    ["lens", state.lens],
    ["hypothesis", state.hypothesis],
    ["mode", state.mode],
    ["focus", state.focus],
  ].filter(([k]) => cond[k] !== undefined);
  if (!checks.length) return false;
  return checks.every(([k, active]) => active && whenTagList(cond[k]).includes(active));
}

// Keep links only when both string endpoints exist in the active mark subset.
function pruneDanglingLinks(marks, idxList) {
  const present = new Set(idxList.map(i => marks[i].id).filter(Boolean));
  return idxList.filter(i => {
    const m = marks[i];
    if (m.mark !== "link") return true;
    if (typeof m.from === "string" && !present.has(m.from)) return false;
    if (typeof m.to === "string" && !present.has(m.to)) return false;
    return true;
  });
}

// Parse a board and lay it out once. The marks that a reader can open become places to find.
function board(spec, at, sourceCount, about) {
  const { marks, places } = read(spec, at, sourceCount);
  const open = layout(marks, about).marks.filter(m => m.note);
  expect(open.length, at, "nothing here can be opened; give at least one mark an id, a note and a locator");
  const names = new Map();
  for (const m of open) {
    expect(!names.has(m.name), at + "[" + places[m.i] + "]", say(marks[m.i], places[m.i]) + ": the name " + JSON.stringify(m.name) + " is already used; give one of them a name of its own");
    names.set(m.name, m);
  }
  const restIdx = pruneDanglingLinks(marks, marks.map((m, i) => (m.when?.show === "only" ? -1 : i)).filter(i => i >= 0));
  const found = faults(restIdx.map(i => marks[i]), about, restIdx.map(i => places[i]));

  // Validate conditional when.show === "only" marks under each declared trigger state without breaking resting checks.
  const onlyMarks = marks.filter(m => m.when?.show === "only");
  if (onlyMarks.length) {
    const seenStates = new Set();
    const condStates = [];
    for (const m of onlyMarks) {
      const w = m.when;
      const lensVals = whenTagList(w.lens);
      const hypVals = whenTagList(w.hypothesis);
      const modeVals = whenTagList(w.mode);
      const focusVals = whenTagList(w.focus);
      const st = {
        lens: lensVals[0] || null,
        hypothesis: hypVals[0] || null,
        mode: modeVals[0] || hypVals[0] || null,
        focus: focusVals[0] || null,
      };
      const key = JSON.stringify(st);
      if (!seenStates.has(key)) {
        seenStates.add(key);
        condStates.push(st);
      }
    }
    const foundSet = new Set(found);
    for (const st of condStates) {
      const activeOnlyIdx = marks
        .map((m, i) => (m.when?.show === "only" && matchesCond(m.when, st) ? i : -1))
        .filter(i => i >= 0);
      if (!activeOnlyIdx.length) continue;
      // Include conditional marks plus any non-hidden endpoints they link to (so conditional links resolve cleanly
      // without falsely colliding lens overlay arcs against dimmed background spokes on the resting plate).
      const needIds = new Set();
      for (const i of activeOnlyIdx) {
        const m = marks[i];
        if (m.mark === "link") {
          if (typeof m.from === "string") needIds.add(m.from);
          if (typeof m.to === "string") needIds.add(m.to);
        }
      }
      const subsetSet = new Set(activeOnlyIdx);
      marks.forEach((m, i) => {
        if (subsetSet.has(i)) return;
        const cond = m.when;
        if (cond?.show === "only") return;
        if (cond?.show === "hide" && matchesCond(cond, st)) return;
        if (m.id && needIds.has(m.id)) subsetSet.add(i);
      });
      const subsetIdx = pruneDanglingLinks(marks, [...subsetSet].sort((a, b) => a - b));
      const onlyPlaceSet = new Set(activeOnlyIdx.map(i => "spec[" + places[i] + "]"));
      for (const msg of faults(subsetIdx.map(i => marks[i]), about, subsetIdx.map(i => places[i]))) {
        // Only report faults involving the conditional marks themselves (resting marks were already checked above).
        if (![...onlyPlaceSet].some(tag => msg.includes(tag))) continue;
        if (!foundSet.has(msg)) {
          foundSet.add(msg);
          found.push(msg);
        }
      }
    }
  }
  expect(!found.length, at, found.length + (found.length === 1 ? " fault" : " faults") + " on the sheet\n  " + found.slice(0, 12).join("\n  ") + (found.length > 12 ? `\n  and ${found.length - 12} more` : ""));
  const middle = m => m.kind === "link" ? (m.pts.length ? m.pts[m.pts.length >> 1] : [700, 480]) : m.kind === "dot" ? m.at : [m.box[0] + m.box[2] / 2, m.box[1] + m.box[3] / 2];
  return { marks, stops: open.map(m => ({ name: m.name, at: middle(m).map(n => Math.round(n * 10) / 10) })) };
}

module.exports = { board, read, faults, fields };
