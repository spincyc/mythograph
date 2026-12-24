// A mechanical art director. It draws each sheet as the library does, measures
// what was drawn, and lists what a reader would find wrong with it.
//
//   node tools/review.js treasure-island dune-genealogy
//   node tools/review.js --spec my-map.json
//   node tools/review.js --strict dune-genealogy     hold an old sheet to standard 3
//   node tools/review.js --library                   every sheet, and how often each fault occurs
//
// Every sheet must pass the whole list, review/strict.js included, whether or not its
// map.json says "standard": 3. The one exception is a sheet that is named in
// review/baseline.json: it was drawn before the list existed and may only get better.
//
// tools/preview.py shows the picture. Look at it first: this list cannot say
// whether a sheet is true to its book or good to look at.
const fs = require("node:fs");
const path = require("node:path");
const { parseArgs } = require("node:util");
const { compile } = require("./data");
const { discoverMaps } = require("../engine/spec");
const { renderThumbSVG, plateLimit, plateStyle } = require("./build");
const {
  boilerplateVisits,
  duplicateGenealogyNotes,
  duplicateVisits,
  floatingBlobCoastStats,
  pebbleIslandCoastStats,
  rectangularBiomeStats,
} = require("./depth");
const { typeWidth } = require("./type");
const { marks, strokes, bite, bodies, corners, crossing, depth, extent, grow, inside, mid, passage, rect, shared } = require("./review/geometry");
const { strict } = require("./review/strict");
const baseline = require("./review/baseline");
const { frame, frames, sameMould } = require("./review/alike");
const map = require("../atlas/cartography");
const diagram = require("../atlas/render/diagram");
const board = require("../atlas/render/diagram-15-board");

const [, , W, H] = map.world;
const MAPS = new Set(["land", "stars", "elevation"]);
const COLS = 7, ROWS = 5;

// ── Findings ───────────────────────────────────────────────────────────────

const quote = s => "“" + (s.length > 60 ? s.slice(0, 57).trimEnd() + "…" : s) + "”";
const spot = (x, y) => Math.round(x) + "," + Math.round(y);
const where = box => spot(...mid(box));
const list = (names, n = 8) => names.slice(0, n).join(", ") + (names.length > n ? " and " + (names.length - n) + " more" : "");
const count = (n, one, many = one + "s") => n + " " + (n === 1 ? one : many);

// Cards are named by what they hold, whichever form drew them. A diagram's
// selectable items lend their titles and IDs to the boxes painted for them.
function cardsOf(world, plate, drawn) {
  const { geom } = plate;
  if (geom.nodes) {
    return geom.nodes.filter(n => !n._hidden && (n.minZoom ?? 1) <= 1)
      .map(n => ({ name: quote(n.name), id: n.id, box: rect(n._rect) }))
      .concat(geom.annotations.map(a => ({ note: true, name: "the note " + quote(a.title || a.text), box: [a.at[0], a.at[1], a.at[0] + a.width, a.at[1] + a.h] })));
  }
  if (world.geography.chart !== "diagram") return [];
  const texts = drawn.filter(t => t.kind === "text");
  const cards = [];
  for (const b of drawn) {
    if (b.kind !== "box" || b.solid < 0.5) continue;
    const w = b.box[2] - b.box[0], h = b.box[3] - b.box[1];
    if (w < 60 || h < 24 || w * h > (W * H) / 6) continue;
    // A shadow and an inner rule belong to the card they edge.
    if (cards.some(c => b.box.every((v, i) => Math.abs(v - c.box[i]) <= 6))) continue;
    const hit = geom.hits.find(i => i.shape === "rect" && rect(i).every((v, k) => Math.abs(v - b.box[k]) <= 8));
    const held = texts.filter(t => t.at > b.at && inside(t.box, b.box, 4)).sort((p, q) => q.size - p.size)[0];
    if (hit || held) cards.push({ name: quote(hit?.title || held.text), id: hit?.id, related: hit?.relatedIds, box: b.box, at: b.at });
  }
  return cards;
}

// Which place or title each line of type on a map belongs to. A wrapped title is several
// lines and a curved one is set letter by letter, so the words alone do not say.
function nameOwners(world, plate, drawn) {
  if (!MAPS.has(world.geography.chart)) return;
  const laid = plate.labelsLayout(map.world, 1), free = drawn.filter(t => t.kind === "text");
  const claim = (kind, name, says, near) => {
    const hit = free.findIndex(t => t.text === says && near(t));
    if (hit >= 0) free.splice(hit, 1)[0].of = { kind, name };
  };
  for (const t of laid.titles) if (!t.letter && t.kind !== "leader")
    claim("title", t.name, t.set ? t.set.display : t.display, d => d.quads || Math.hypot(mid(d.box)[0] - t.x, mid(d.box)[1] - t.y) < 2 * d.size);
  for (const s of laid.settlements) if (s.label) claim("place", s.name, s.name, d => Math.hypot(mid(d.box)[0] - s.x, mid(d.box)[1] - s.y) < 400);
}

const called = card => card.name + (card.id ? ` (${card.id})` : "");

function reviewType(world, plate, drawn, cards, add) {
  const { geography: g, places } = world, isMap = MAPS.has(g.chart);
  const texts = drawn.filter(t => t.kind === "text" && t.opacity >= 0.35);
  const kindOf = t => t.of ? t.of.kind : isMap && Object.keys(places.settlements).includes(t.text) ? "place"
    : isMap && Object.keys(places.titles).some(n => n.toUpperCase() === t.text.toUpperCase()) ? "title" : "";
  const word = t => ({ place: "the name ", title: "the title " })[kindOf(t)] || "";
  const holder = t => cards.find(c => inside(t.box, c.box, 6));
  const naming = t => word(t) + quote(t.text) + (holder(t) && !holder(t).name.includes(t.text) ? " on the card " + called(holder(t)) : "");
  const glyph = t => [...t.text].length < 2;
  // The compass and the title plaque letter themselves round a point.
  const near = (t, p, dx, dy0, dy1) => p && Math.abs(mid(t.box)[0] - p[0]) < dx && mid(t.box)[1] - p[1] > dy0 && mid(t.box)[1] - p[1] < dy1;
  const fixOf = t => ({ place: "Change its offset in places.settlements, or move the place.",
    title: "Move or shorten the title in places.titles." })[kindOf(t)] ||
    (isMap && glyph(t) && near(t, g.compass, 90, -90, 90) ? "Move geography.compass further in." : "") ||
    (isMap && near(t, g.cartouche, 220, -70, 140) ? "Move geography.cartouche further in." : "");

  const covered = new Set();
  for (const t of texts) {
    if (t.halo || !t.upright || glyph(t) || isMap && kindOf(t)) continue;
    const [x, y] = mid(t.box);
    const host = drawn.filter(b => b.kind === "box" && b.at < t.at && (b.solid >= 0.3 || b.line && b.opacity >= 0.3) &&
      b.box[2] - b.box[0] >= 30 && x > b.box[0] && x < b.box[2] && t.box[1] >= b.box[1] - 1 && t.box[3] <= b.box[3] + 1 && y > b.box[1])
      .at(-1);
    if (!host) continue;
    const out = Math.max(host.box[0] - t.box[0], t.box[2] - host.box[2]);
    if (out <= 2) continue;
    covered.add(t);
    add("must", "Type wider than its card", `${naming(t)} at ${where(t.box)} runs ${Math.ceil(out)} units past the edge`,
      "Shorten it, or widen the card.");
  }
  for (const t of texts) {
    if (glyph(t) || covered.has(t)) continue;
    for (const b of drawn) {
      if (b.at <= t.at || (b.kind !== "box" && b.kind !== "disc") || b.solid < 0.75) continue;
      const [w, h] = shared(t.box, b.box);
      if (w < 5 || h < 0.45 * (t.box[3] - t.box[1]) || b.box[2] - b.box[0] < 9 || bite(t, corners(b.box)) < 2) continue;
      const over = texts.filter(o => o.at > b.at && o.at < b.at + 12 && inside(o.box, b.box, 4)).sort((p, q) => q.text.length - p.text.length)[0];
      if (over?.text === t.text) continue;
      covered.add(t);
      add("must", "Type hidden under another shape", `${naming(t)} at ${where(t.box)} lies partly under ${over && !glyph(over) ? quote(over.text) : "a shape"} at ${where(b.box)}`,
        fixOf(t) || "Move one of the two so that both can be read.");
      break;
    }
  }
  for (const [i, a] of texts.entries()) {
    for (const b of texts.slice(i + 1)) {
      if ((glyph(a) && glyph(b)) || a.text === b.text && Math.hypot(a.box[0] - b.box[0], a.box[1] - b.box[1]) < 3) continue;
      if (shared(a.box, b.box).some(n => n <= 0) || covered.has(a) || covered.has(b)) continue;
      const by = bite(a, b);
      if (by < 2.2) continue;
      const free = [b, a].filter(t => kindOf(t) === "place").map(t => [t, freeOffset(world, texts, plate, t)]).find(([, o]) => o);
      add("must", "Type over type", `${naming(a)} at ${where(a.box)} and ${naming(b)} at ${where(b.box)} run into each other`,
        free ? `Give ${quote(free[0].text)} the offset [${free[1]}], which is clear.` : fixOf(b) || fixOf(a) || "Move one of them, or shorten it.");
    }
  }

  // Type that runs over the frame, whose inner rule lies 12 units in. The
  // corners of a slanted name's box hold no letters.
  for (const t of texts) {
    const over = Math.max(12 - t.box[0], 12 - t.box[1], t.box[2] - W + 12, t.box[3] - H + 12);
    if (over > 1.5 + (t.upright ? 0 : 0.25 * t.size)) {
      add("must", "Type over the edge of the sheet", `${naming(t)} at ${where(t.box)} runs ${over > 12 ? "past the edge of the sheet" : Math.ceil(over) + " units into the frame"}`,
        fixOf(t) || "Move it in, or shorten it.");
      continue;
    }
    for (const [axis, i] of [["x", 0], ["y", 1]]) {
      const line = (g.panels?.[axis] || []).find(v => t.box[i] < v - 2 && t.box[i + 2] > v + 2);
      if (line !== undefined)
        add("must", "Type across a panel line", `${naming(t)} at ${where(t.box)} crosses the line at ${axis} ${line}`, fixOf(t) || "Move it into its own panel.");
    }
  }

  const small = texts.filter(t => !glyph(t) && t.size < 6.8);
  if (small.length) add("look", "Small type", `${count(small.length, "line")} under 6.8 units: ${list(small.map(t => `${quote(t.text)} at ${where(t.box)} (${t.size.toFixed(1)})`), 4)}`,
    "Say less, and set it larger. Nothing under 7 units can be read on a laptop.");
  // A window of 1360 by 900 with its side panel open shows a unit as 0.69 px.
  const faint = g.standard === 3 ? texts.filter(t => !glyph(t) && t.size >= 6.8 && t.size < 14.5) : [];
  if (faint.length) add("look", "Type under 10 px on a laptop", `${count(faint.length, "line")} of ${texts.filter(t => !glyph(t)).length} under 14.5 units: ${list(faint.sort((a, b) => a.size - b.size).map(t => `${quote(t.text)} at ${where(t.box)} (${t.size.toFixed(1)})`), 4)}`,
    "Set what carries the picture at 15 units or more, and let the rest appear closer in.");

  // Diagrams cut a caption that will not fit.
  if (g.chart === "diagram") {
    const own = JSON.stringify(g.spec);
    for (const t of texts) {
      if (t.text.endsWith("…") && !own.includes(t.text))
        add("must", "Type cut short", `${quote(t.text)} at ${where(t.box)}`, "Shorten the wording until all of it shows.");
    }
  }
}

// The nearest offset that is clear of every other name and mark, and that the
// reader's label placer accepts when it is tried.
function freeOffset(world, texts, plate, label) {
  const { settlements } = plate.labelsLayout(map.world, 1);
  const own = settlements.find(s => s.name === label.text);
  if (!own?.label) return null;
  const { fontSize } = own.label, w = typeWidth(own.name, fontSize);
  const others = texts.filter(t => t !== label).flatMap(bodies);
  const marksAt = settlements.filter(s => s !== own).map(s => corners([s.x - 7, s.y - 7, s.x + 7, s.y + 7]));
  const clear = [];
  for (let dy = -34; dy <= 40; dy += 2) {
    for (let dx = -30; dx <= 30; dx += 3) {
      if (Math.abs(dx) < 9 && dy > -9 && dy < 14) continue;
      const x0 = own.x + dx - (dx < 0 ? w : dx > 0 ? 0 : w / 2), y = own.y + dy;
      const box = [x0 - 2, y - 0.64 * fontSize - 1, x0 + w + 2, y + 0.2 * fontSize + 1];
      if (box[0] < 16 || box[1] < 16 || box[2] > W - 16 || box[3] > H - 16) continue;
      if ([...others, ...marksAt].every(o => !depth(corners(box), o))) clear.push({ dx, dy, far: Math.hypot(dx, dy - 4) });
    }
  }
  for (const { dx, dy } of clear.sort((a, b) => a.far - b.far).slice(0, 6)) {
    const [x, y, , , ...rest] = world.places.settlements[own.name];
    const settlements = { ...world.places.settlements, [own.name]: [x, y, dx, dy, ...rest] };
    const moved = map.plate({ ...world, places: { ...world.places, settlements } }, plateStyle(world)).labelsLayout(map.world, 1);
    const now = moved.settlements.find(s => s.name === own.name).label;
    if (now?.ox === dx && now.oy === dy) return dx + ", " + dy;
  }
  return null;
}

function reviewPlaces(world, plate, drawn, add) {
  const { geography: g, places } = world;
  if (!MAPS.has(g.chart)) return;
  const placed = plate.labelsLayout(map.world, 1);
  const shown = new Map(placed.settlements.map(s => [s.name, s]));
  for (const [name, [x, y, , , , minZoom]] of Object.entries(places.settlements)) {
    const s = shown.get(name);
    if (minZoom > 1 || s?.label) continue;
    add("must", "Name left off the sheet", `${quote(name)} at ${spot(x, y)} has no room for its name`,
      s ? "Move the place in from the edge, or shorten the name." : "Move the place in from the edge of the sheet.");
  }
  const titles = new Set(placed.titles.map(t => t.name));
  for (const [name, [x, y]] of Object.entries(places.titles)) {
    if (!titles.has(name)) add("must", "Name left off the sheet", `the title ${quote(name)} at ${spot(x, y)} does not fit on the sheet`,
      "Move it in, or give it a smaller size.");
  }
  // A name over another place's mark seems to belong to that place.
  const texts = drawn.filter(t => t.kind === "text");
  for (const s of placed.settlements) {
    const r = s.suppressMarker ? s.bodyR * 0.7 : s.fort || s.kind === "capital" ? 5.5 : 3.6;
    const mark = corners([s.x - r, s.y - r, s.x + r, s.y + r]);
    for (const t of texts) {
      if ((t.of?.name ?? t.text) === s.name || bite(t, mark) < 2.5) continue;
      const other = shown.has(t.text) ? "the name " : titles.has(t.of?.name ?? t.text) ? "the title " : "";
      add("must", "Name over another place’s mark", `${other}${quote(t.text)} at ${where(t.box)} covers the mark of ${quote(s.name)} at ${spot(s.x, s.y)}`,
        "Change the offset of the name, or move one of the places.");
    }
  }
  const plaque = g.cartouche && drawn.find(b => b.kind === "box" && b.solid > 0.7 && inside([...g.cartouche, ...g.cartouche], b.box));
  for (const s of plaque ? placed.settlements : []) {
    if (inside([s.x, s.y, s.x, s.y], grow(plaque.box, 4)))
      add("must", "Place under the title plaque", `${quote(s.name)} at ${spot(s.x, s.y)}`, "Move geography.cartouche to bare ground.");
  }
  if (g.chart === "elevation" && plaque && g.structures?.length) {
    const BUILDING = new Set(["masonry", "roof", "cutaway", "foundation", "scaffold", "glass", "metal"]);
    const pointInPoly = ([px, py], poly) => {
      let insidePoly = false;
      for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
        const [xi, yi] = poly[i], [xj, yj] = poly[j];
        if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) insidePoly = !insidePoly;
      }
      return insidePoly;
    };
    const shrunk = grow(plaque.box, -3);
    const hits = [];
    for (const s of g.structures) {
      if (!BUILDING.has(s.kind) || !Array.isArray(s.points) || s.points.length < 3) continue;
      const sb = extent(s.points);
      const sw = sb[2] - sb[0], sh = sb[3] - sb[1];
      if ((sw > 1200 && sh > 500) || (sw < 30 && sh < 30)) continue;
      const [ox, oy] = shared(sb, plaque.box);
      if (ox <= 6 || oy <= 6) continue;
      const touches = s.points.some(p => inside([...p, ...p], shrunk)) ||
        corners(shrunk).some(c => pointInPoly(c, s.points)) ||
        passage([...s.points, s.points[0]], shrunk).total >= 8;
      if (touches) hits.push(`${s.kind} (${Math.round(ox)}×${Math.round(oy)})`);
    }
    if (hits.length) {
      add("look", "Cartouche over structure",
        `the title plaque at ${where(plaque.box)} overlaps ${count(hits.length, "building structure")}: ${list(hits, 4)}`,
        "Move geography.cartouche into open sky clear of roofs and masonry.");
    }
  }
}

function reviewLines(world, plate, drawn, cards, add) {
  const { geom } = plate, lines = [];
  const name = id => quote(geom.nodeById.get(id)?.name ?? id);
  if (geom.nodes) {
    for (const u of geom.unions) {
      if (u._hidden) continue;
      const own = new Set([...u.partnerNodes, ...u.childNodes].map(n => n.id));
      lines.push({ own, name: "the line joining " + u.partnerNodes.map(n => name(n.id)).join(" and ") + (u.childNodes.length ? " and their children" : ""),
        parts: [...u.partnerSegs, ...u.childSegs].map(s => s.pts), fix: "Move the card, or change the union’s at or busY." });
    }
    for (const e of geom.edges) {
      if (e._hidden || (e.minZoom ?? 1) > 1) continue;
      lines.push({ own: new Set([e.from, e.to]), name: `the line from ${name(e.from)} to ${name(e.to)}`, parts: [e.pts],
        fix: "Move the card, or route the line round it with via." });
    }
  } else if (world.geography.chart === "diagram") {
    const scene = diagram.buildScene(plate.c, world.geography, geom, world);
    const near = p => cards.filter(c => inside([...p, ...p], grow(c.box, 12))).sort((a, b) => a.box[2] - a.box[0] - b.box[2] + b.box[0]);
    const end = p => {
      const own = near(p)[0], mark = geom.hits.find(h => h.shape === "circle" && Math.hypot(h.cx - p[0], h.cy - p[1]) < h.r + 8);
      return own || (mark ? { name: quote(mark.title), id: mark.id } : null);
    };
    const seen = new Set();
    for (const cmd of scene.cmds) {
      if (cmd.layer !== "links" || !cmd.stroke || cmd.stroke === "none" || cmd.fill && cmd.fill !== "none") continue;
      const parts = cmd.op === "line" ? [[[cmd.x1, cmd.y1], [cmd.x2, cmd.y2]]] : cmd.op === "poly" ? [cmd.pts] : cmd.op === "path" ? strokes(cmd.d) : [];
      for (const pts of parts) {
        const ends = [pts[0], pts.at(-1)], key = ends.join(" ");
        if (seen.has(key) || pts.length < 2 || Math.hypot(ends[1][0] - ends[0][0], ends[1][1] - ends[0][1]) < 30) continue;
        seen.add(key);
        const joined = ends.map(end), same = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.5;
        const at = drawn.findLast(d => d.kind === "path" && d.lines.some(l => same(l[0], ends[0]) && same(l.at(-1), ends[1])))?.at ?? 0;
        lines.push({ own: new Set(ends.flatMap(near)), parts: [pts], at, ends: joined, fix: "Route the line round the card, or move the card.",
          name: "the line from " + joined.map((c, i) => c ? called(c) : spot(...ends[i])).join(" to ") });
      }
    }
  }
  // Cells that share an edge make a table, and lines may run along its rows.
  const cells = cards.filter(a => cards.some(b => a !== b && Math.abs(a.box[1] - b.box[1]) < 1 && Math.min(Math.abs(a.box[0] - b.box[2]), Math.abs(a.box[2] - b.box[0])) < 3));
  for (const line of lines) {
    const hit = { must: [], look: [] };
    for (const card of cards) {
      if (!card.id && !card.note || cells.includes(card) || line.own.has(card.id) || line.own.has(card)) continue;
      const through = line.parts.map(p => passage(p, grow(card.box, -3))).sort((a, b) => b.total - a.total)[0];
      if (through.total < 12) continue;
      // Lines drawn under a diagram's cards only lose the reader for a moment,
      // and a card that belongs to both ends is the line's own label.
      const under = card.at > line.at;
      if (under && line.ends.every(e => e && card.related?.includes(e.id))) continue;
      hit[card.note || under ? "look" : "must"].push(`${called(card)} at ${spot(through.at.x, through.at.y)}`);
    }
    for (const [level, names] of Object.entries(hit))
      if (names.length) add(level, "Line through a card", `${line.name} runs through ${list(names)}`, line.fix);
  }
  if (!geom.nodes) return lines;
  const found = [];
  for (const [i, a] of lines.entries()) {
    for (const b of lines.slice(i + 1)) {
      const at = [];
      for (const p of a.parts) for (const q of b.parts) for (let j = 1; j < p.length; j++) for (let k = 1; k < q.length; k++) {
        const x = crossing([p[j - 1], p[j]], [q[k - 1], q[k]]);
        if (x && !at.some(o => Math.hypot(o[0] - x[0], o[1] - x[1]) < 6)) at.push(x);
      }
      for (const x of at) found.push(`${a.name} and ${b.name} at ${spot(...x)}`);
    }
  }
  if (found.length > Math.max(4, lines.length * 0.12))
    add("look", "Crossing lines", `${count(found.length, "crossing")} among ${lines.length} lines: ${found.slice(0, 4).join("; ")}`,
      "Put people who are joined side by side, and children under their parents.");

  // Genealogy zoom-1 orphan nodes, hidden minZoom > 1 edge ratio, and exterior perimeter wire detours.
  const visNodes = geom.nodes.filter(n => !n._hidden && (n.minZoom ?? 1) <= 1);
  const allEdges = (geom.edges || []).filter(e => !e._hidden);
  const visEdges = allEdges.filter(e => (e.minZoom ?? 1) <= 1);
  const hiddenEdges = allEdges.filter(e => (e.minZoom ?? 1) > 1);
  const visUnions = (geom.unions || []).filter(u => !u._hidden && (u.minZoom ?? 1) <= 1);
  if (visNodes.length >= 10) {
    const connected = new Set();
    for (const e of visEdges) {
      if (e.from !== e.to) { connected.add(e.from); connected.add(e.to); }
    }
    for (const u of visUnions) {
      const members = [...u.partnerNodes, ...u.childNodes];
      if (members.length > 1) for (const n of members) connected.add(n.id);
    }
    const orphans = visNodes.filter(n => !connected.has(n.id));
    if (orphans.length) {
      add("look", "Zoom-1 orphan nodes",
        `${count(orphans.length, "node")} of ${visNodes.length} have no visible edge or union at zoom 1: ${list(orphans.map(n => `${quote(n.name)} (${n.id})`), 6)}`,
        "Connect isolated cards with zoom-1 edges or unions, or promote key links to minZoom 1.");
    }
  }
  if (allEdges.length > 0 && hiddenEdges.length / allEdges.length > 0.4) {
    add("look", "Hidden genealogy edges",
      `${hiddenEdges.length} of ${allEdges.length} edges (${Math.round((hiddenEdges.length / allEdges.length) * 100)}%) are hidden behind minZoom > 1`,
      "Keep primary kinship links visible at zoom 1 so the resting tree reads without zooming.");
  }
  if (visNodes.length >= 2) {
    const x0 = Math.min(...visNodes.map(n => n._rect.x));
    const y0 = Math.min(...visNodes.map(n => n._rect.y));
    const x1 = Math.max(...visNodes.map(n => n._rect.x + n._rect.w));
    const y1 = Math.max(...visNodes.map(n => n._rect.y + n._rect.h));
    const detours = [];
    for (const e of visEdges) {
      if (!Array.isArray(e.pts) || e.pts.length < 2) continue;
      let len = 0, maxOut = 0;
      for (let i = 1; i < e.pts.length; i++) len += Math.hypot(e.pts[i][0] - e.pts[i - 1][0], e.pts[i][1] - e.pts[i - 1][1]);
      for (const [px, py] of e.pts) maxOut = Math.max(maxOut, x0 - px, px - x1, y0 - py, py - y1);
      if ((len > 800 && maxOut > 45) || maxOut > 60) {
        detours.push(`the line from ${name(e.from)} to ${name(e.to)} (${Math.round(len)}u, ${Math.round(maxOut)}u outside card frame)`);
      }
    }
    if (detours.length) {
      add("look", "Perimeter wire detour",
        `${count(detours.length, "edge")} detour${detours.length === 1 ? "s" : ""} outside the card frame: ${list(detours, 4)}`,
        "Place related cards closer together instead of routing long wires round the sheet perimeter.");
    }
  }
  return lines;
}

function reviewBoard(world, add) {
  const g = world.geography;
  if (g.chart !== "diagram" || g.archetype !== "board" || !Array.isArray(g.spec)) return;
  const defaultHyp = (g.hypotheses || []).find(h => h.default)?.id || null;
  const tagList = v => Array.isArray(v) ? v.map(String) : typeof v === "string" && v.trim() ? [v.trim()] : [];
  const hitWhen = cond => {
    if (!cond || typeof cond !== "object") return false;
    const checks = [["lens", null], ["hypothesis", defaultHyp], ["mode", defaultHyp], ["focus", null]].filter(([k]) => cond[k] !== undefined);
    return checks.length > 0 && checks.every(([k, active]) => active && tagList(cond[k]).includes(active));
  };
  const resting = g.spec.filter(m =>
    !m.onFocus && !(m.when?.show === "only" && !hitWhen(m.when)) && !(m.when?.show === "hide" && hitWhen(m.when)),
  );
  const laid = board.layout(resting, world);

  // 1. Non-orthogonal board link crossings
  const links = laid.marks.filter(m => m.kind === "link" && Array.isArray(m.pieces) && m.pieces.length);
  const isOrthSeg = (p0, p1) => Math.abs(p1[0] - p0[0]) < 1 || Math.abs(p1[1] - p0[1]) < 1;
  const endsOf = l => {
    const first = l.pieces[0]?.[0], last = l.pieces.at(-1)?.at(-1);
    return [first, last].filter(Boolean);
  };
  const crosses = [];
  for (let i = 0; i < links.length; i++) {
    const a = links[i], aEnds = endsOf(a);
    const aEndIds = new Set((a.ends || []).map(e => e?.id).filter(Boolean));
    for (let j = i + 1; j < links.length; j++) {
      const b = links[j];
      if (a.bend === "elbow" && b.bend === "elbow") continue;
      if ((b.ends || []).some(e => e?.id && aEndIds.has(e.id))) continue;
      const bEnds = endsOf(b);
      if (aEnds.some(p => bEnds.some(q => Math.hypot(p[0] - q[0], p[1] - q[1]) < 4))) continue;
      let hit = null;
      for (const p of a.pieces) {
        for (const q of b.pieces) {
          for (let r = 1; r < p.length && !hit; r++) {
            for (let s = 1; s < q.length && !hit; s++) {
              if (isOrthSeg(p[r - 1], p[r]) && isOrthSeg(q[s - 1], q[s])) continue;
              hit = crossing([p[r - 1], p[r]], [q[s - 1], q[s]]);
            }
          }
          if (hit) break;
        }
        if (hit) break;
      }
      if (hit) {
        const label = l => l.name ? quote(l.name) : l.id || l.ends.map(e => e?.name || e?.id || "?").join(" → ");
        crosses.push(`${label(a)} and ${label(b)} at ${spot(...hit)}`);
      }
    }
  }
  if (crosses.length) {
    add("look", "Crossing board links",
      `${count(crosses.length, "non-orthogonal link crossing")} among ${links.length} board links: ${crosses.slice(0, 4).join("; ")}`,
      "Reorder connected marks or use elbow/via routing so diagonal or curved links do not cross.");
  }

  // 2. Sparse board cards (large cards whose text fills a tiny fraction of the card area and height)
  const sparse = [];
  for (const m of laid.marks) {
    if (m.kind !== "card" || m.shape === "plain" || !Array.isArray(m.box)) continue;
    const [, , bw, bh] = m.box;
    const area = bw * bh;
    if (bw < 180 || bh < 130 || area < 26000) continue;
    let textArea = 0, minY = Infinity, maxY = -Infinity;
    for (const t of m.texts || []) {
      const b = extent(t.quad);
      textArea += Math.max(0, b[2] - b[0]) * Math.max(0, b[3] - b[1]);
      if (b[1] < minY) minY = b[1];
      if (b[3] > maxY) maxY = b[3];
    }
    const textSpanY = maxY > minY ? maxY - minY : 0;
    if (textSpanY < bh * 0.28 && textArea < area * 0.08) {
      sparse.push(`${quote(m.title || m.name || m.id || "card")} (${Math.round(bw)}×${Math.round(bh)})`);
    }
  }
  if (sparse.length) {
    add("look", "Sparse board card",
      `${count(sparse.length, "large card")} mostly empty: ${list(sparse, 4)}`,
      "Tighten card dimensions to its text, or add concrete detail from the book.");
  }
}

function reviewCards(cards, add) {
  for (const [i, a] of cards.entries()) {
    for (const b of cards.slice(i + 1)) {
      if (inside(a.box, b.box, 3) || inside(b.box, a.box, 3) || Math.min(...shared(a.box, b.box)) < 3) continue;
      add("must", "Cards over each other", `${called(a)} at ${where(a.box)} and ${called(b)} at ${where(b.box)} overlap by ${shared(a.box, b.box).map(Math.round).join(" by ")} units`,
        "Move one of them, or give both a smaller w.");
    }
  }
}

// Divide the sheet into 35 cells and see what stands in each. The sea, the
// paper, a tinted panel, the grid and the frame are ground. Anything drawn on
// them counts.
function reviewSpace(world, drawn, add) {
  const { chart } = world.geography;
  const cell = (x, y) => Math.min(ROWS - 1, Math.max(0, Math.floor((y / H) * ROWS))) * COLS + Math.min(COLS - 1, Math.max(0, Math.floor((x / W) * COLS)));
  const ink = new Array(COLS * ROWS).fill(0), names = new Array(COLS * ROWS).fill(0);
  // The frame's corner flourishes reach about 40 units in.
  const mark = (x, y, n = 1, edge = 44) => {
    if (x > edge && y > edge && x < W - edge && y < H - edge) ink[cell(x, y)] += n;
  };
  const trace = pts => {
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i], long = Math.hypot(bx - ax, by - ay);
      if (long > 900) continue;
      for (let s = 0; s < long; s += 12) mark(ax + ((bx - ax) * s) / long, ay + ((by - ay) * s) / long, 0.34);
    }
  };
  for (const d of drawn) {
    if (d.opacity < 0.2) continue;
    if (d.kind === "text") {
      names[cell(...mid(d.box))] += [...d.text].length > 2;
      for (let x = d.box[0]; x <= d.box[2]; x += 20) mark(x, mid(d.box)[1], 1, 20);
    } else if (d.kind === "symbol" && d.id !== "land") mark(...d.point);
    else if (d.kind === "box" || d.kind === "disc") {
      const w = d.box[2] - d.box[0], h = d.box[3] - d.box[1];
      if (w * h < 9 || w > 420 || h > 300 || !(d.solid > 0.2 || d.line >= 0.7)) continue;
      for (let x = d.box[0] + 5; x < d.box[2]; x += 40) for (let y = d.box[1] + 5; y < d.box[3]; y += 40) mark(x, y);
    } else if (d.kind === "path" && d.line >= 0.7) d.lines.forEach(trace);
    else if (d.kind === "path" && d.solid > 0.3) {
      for (const pts of d.lines) {
        const box = extent(pts);
        if (box[2] - box[0] < 200 && box[3] - box[1] < 200) mark(...mid(box));
      }
    }
  }
  for (const key of chart === "land" ? ["coast", "lakes", "rivers", "ridges", "hills", "forests"] : []) (world.land[key] || []).forEach(trace);
  const bare = ink.map(n => n < 1);
  const empty = bare.filter(Boolean).length;
  // A focal silhouette (radial, vertical world-tree, or centered board) uses
  // intentional negative space around the figure; only flag near-empty plates.
  const focal = Boolean(world.geography.composition);
  // Dual-axis warp/dilation timelines naturally leave an asymmetric tail when
  // one axis terminates before the other; reviewTimeline audits empty canvas.
  const warpTail = chart === "timeline" && (String(world.geography.archetype || "").startsWith("warp") || Boolean(world.geography.warp));
  // A bare corner of sea is fine. Four bare cells are a sheet worth a look.
  if (empty >= (focal ? COLS * ROWS - 4 : warpTail ? Math.ceil(COLS * ROWS * 0.25) : 4)) {
    let best = [0];
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) for (let r1 = r; r1 < ROWS; r1++) for (let c1 = c; c1 < COLS; c1++) {
      let clear = true;
      for (let y = r; y <= r1; y++) for (let x = c; x <= c1; x++) clear &&= bare[y * COLS + x];
      const n = (r1 - r + 1) * (c1 - c + 1);
      if (clear && n > best[0]) best = [n, (c * W) / COLS, (r * H) / ROWS, ((c1 + 1) * W) / COLS, ((r1 + 1) * H) / ROWS];
    }
    const [, x0, y0, x1, y1] = best.map(Math.round);
    const half = empty > (COLS * ROWS) / 2, share = half ? "more than half the sheet" : empty > (COLS * ROWS) / 4 ? "more than a quarter of the sheet" : "";
    add(half ? "must" : "look", "Bare ground",
      `${empty} of ${COLS * ROWS} cells hold nothing${share ? ", " + share : ""}. The largest bare area runs from ${spot(x0, y0)} to ${spot(x1, y1)}. ` +
      "Seen as rows of seven cells, with a dot for each bare one: " + Array.from({ length: ROWS }, (_, r) => bare.slice(r * COLS, r * COLS + COLS).map(b => b ? "." : "#").join("")).join(" "),
      "Enlarge what matters, or spread the sheet into the room. Never fill it with decoration.");
  }
  const busy = names.filter(Boolean).sort((a, b) => a - b), usual = busy[busy.length >> 1] || 0;
  // At standard 3 every name is measured against its neighbors, and somebody has to accept the picture. A row of
  // portraits with their names is no fault there, so it is said and does not stop the sheet.
  const crowd = world.geography.standard === 3 ? "Many names together" : "Crowded corner";
  names.forEach((n, i) => {
    if (MAPS.has(chart) && n >= 10 && n > usual * 3)
      add("look", crowd, `${n} names share the cell at ${spot(((i % COLS) + 0.5) * W / COLS, (Math.floor(i / COLS) + 0.5) * H / ROWS)}, where ${usual} is usual`,
        "Draw that part larger, in a panel of its own, or give the lesser places a minZoom.");
  });
}

// ── What it says ───────────────────────────────────────────────────────────

function reviewContent(world, plate, add) {
  const { geography: g, places, books } = world;
  const routes = books.flatMap(b => b.routes.map(r => ({ ...r, book: b.title })));
  const bare = (rows, what) => {
    for (const row of rows) {
      const at = row.at ? " at " + spot(...row.at) : "";
      if (!row.locator && !row.refs?.length)
        add("must", "No source given", `${what} ${quote(row.name)}${at} has no locator and no refs`, "Say where in the book it comes from, or take it off.");
      if (!row.note) add("look", "Nothing to read", `${what} ${quote(row.name)}${at} has no note`, "Say in a sentence or two what happens, or who this is.");
    }
  };
  bare(g.nodes || [], "the card");
  bare(plate.geom.events || [], "the event");
  if (g.chart === "diagram") {
    const still = plate.geom.hits.filter(h => !h.note);
    if (still.length) add("look", "Nothing to read", `${count(still.length, "item")} can be selected and ${still.length === 1 ? "has" : "have"} no note: ${list(still.map(h => quote(h.title)))}`,
      "Give each a note, or do not make it selectable.");
  }
  if (MAPS.has(g.chart)) {
    for (const r of routes) {
      const at = `${quote(r.name)} in ${quote(r.book)}`;
      if (!r.note) add("look", "Nothing to read", `the journey ${at} has no note`, "Say in a sentence or two what happens on the way.");
    }
    for (const b of books) {
      const still = b.routes.filter(r => r.stops.length === 1);
      if (still.length) add("look", "Journey with one stop", `${still.length} of ${b.routes.length} in ${quote(b.title)}: ${list(still.map(r => r.name))}`,
        "Find where the traveller goes next, or say in the note why nothing more is known.");
    }
    const visited = new Set(routes.flatMap(r => r.stops));
    const held = new Set(Object.values(places.within));
    const lone = Object.keys(places.settlements).filter(n => !visited.has(n) && !held.has(n));
    if (lone.length && routes.length)
      add("look", "Place no journey visits", `${count(lone.length, "place")}: ${list(lone.map(quote))}`,
        "Take a traveller there, name it in the sheet’s note, or make it a title or a detail.");
    const guessed = Object.keys(places.estimates).length, known = Object.keys(places.settlements).length;
    if (guessed > known && !g.allEstimated) {
      // A mixed map must keep verified stops distinct from guesses, including
      // in spoken route descriptions. Require the warning on the actual plate.
      const label = g.scale?.label;
      const disclosed = known && g.chart === "land" &&
        /\bestimated\b/i.test(label) && marks(plate.ground).some(m => m.text === label);
      if (!disclosed) add("look", "Mostly estimates", `${guessed} of ${guessed + known} places are estimates`,
        "Mark a wholly schematic drawing allEstimated. For mixed evidence, identify estimated positions on the title plaque.");
    }
  }
  // Only a list that is cited at all can have strays.
  const refs = value => !value || typeof value !== "object" ? [] : Array.isArray(value) ? value.flatMap(refs)
    : [...(Array.isArray(value.refs) ? value.refs : []), ...Object.entries(value).flatMap(([k, v]) => k === "refs" || k === "sources" ? [] : refs(v))];
  for (const [sources, used, name] of [[g.sources, refs(g), "geography.sources"],
    ...books.map(b => [b.sources, refs(b.routes), "the sources of " + quote(b.title)])]) {
    const stray = used.length ? (sources || []).map((s, i) => [s, i]).filter(([, i]) => !used.includes(i)) : [];
    if (stray.length) add("look", "Source never cited", `${count(stray.length, "entry", "entries")} in ${name}: ${list(stray.map(([s, i]) => i + " " + s.slice(0, 70)), 4)}`,
      "Add its number to the refs of what it supports, or remove it from the end of the list.");
  }
}

// Words this project does not use of a book. A work may own one of them, as
// Babel has its ledgers, so anything in the work’s own titles is allowed.
const jargon = ("analytical apparatus archetypal archetype archival audit canonical dataset dialectic dichotomy dossier epistemic " +
  "evidenced heuristic interlocking invariant ledger liminal matrix metadata nexus ontological ontology paradigm provenance regime schema " +
  "substrate taxonomy tapestry telemetry topological topology trajectory typology vector").split(" ");
const aboutData = /\b(?:un)?verified\b|\bdata ?sets?\b|\bmetadata\b|\bevidence (?:chain|tier|level|code|rail|table)|\b(?:canonical|confirmed|disputed|inferred) (?:tie|edge|node|link|status|claim|certainty)|\bthis (?:entry|record|node|edge|event) (?:is|was|has|records|marks|encodes)|\bconfidence (?:level|score|tier)|\b(?:high|low|medium) confidence\b/i;
const skipKeys = new Set(["id", "kind", "status", "certainty", "sources", "refs", "house", "era", "eras", "archetype", "chart", "segment", "track", "books",
  "stops", "aliases", "routeNames", "members", "place", "hash", "from", "to", "partners", "children", "capsule", "ratio", "epistemic", "faction", "locator"]);
const noteKeys = new Set(["note", "text", "limits", "summary", "uncertainty", "basis", "travel", "upperText", "lowerText", "notes", "confirmed", "colophon"]);
const captionKeys = new Set(["label", "shortLabel", "epithet", "title", "subtitle", "name", "sublabel", "heading", "detail"]);

// Every string a reader can meet, with the thing it belongs to.
function wording(world) {
  const out = [];
  const go = (value, key, owner, book) => {
    if (typeof value === "string") {
      if (value.includes(" ") || /[A-Z]/.test(value)) out.push({ text: value, key, owner, book });
    } else if (Array.isArray(value)) value.forEach(v => go(v, key, owner, book));
    else if (value && typeof value === "object") {
      const name = value.name || value.label || value.title || value.text || (value.from && value.from + " to " + value.to) || owner;
      for (const [k, v] of Object.entries(value)) if (!skipKeys.has(k)) go(v, k, typeof name === "string" ? name : owner, book);
    }
  };
  const { note, ...rest } = world.geography;
  if (note) go(note, "note", "the sheet");
  go(rest, "geography", world.name);
  for (const b of world.books) {
    go(b.title, "book", b.title);
    go(b.limits, "limits", b.title);
    go(b.routes, "routes", b.title, b.title);
  }
  for (const key of ["settlements", "titles", "details", "regions"]) for (const name of Object.keys(world.places[key])) go(name, "name", name);
  return out;
}

function reviewWords(world, add) {
  const said = wording(world), words = s => s.trim().split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w));
  const at = s => s.owner === s.text ? "" : s.owner === "the sheet" ? "the sheet’s note"
    : `the ${s.key} of ${quote(s.owner)}` + (s.book && s.book !== s.owner ? " in " + quote(s.book) : "");
  for (const s of said) {
    const n = words(s.text).length, most = s.owner === "the sheet" || s.key === "limits" ? 150 : 45;
    if (noteKeys.has(s.key) && n > most) add("look", "Long note", `${at(s) || quote(s.text)} is ${n} words`, `Say it in under ${most} words.`);
    if (captionKeys.has(s.key) && n > 7) add("look", "Long caption", `${quote(s.text)} is ${n} words`, "Keep it to seven words, and put the rest in the note.");
    if (aboutData.test(s.text))
      add("must", "About the data, not the book", `${at(s) || quote(s.text)} says ${quote(s.text.match(aboutData)[0])}`, "Say what happens in the book, or who says so.");
  }
  const own = (world.name + " " + world.title + " " + world.books.map(b => b.title).join(" ")).toLowerCase();
  for (const word of jargon) {
    if (own.includes(word)) continue;
    const pattern = new RegExp("\\b" + word + (word.endsWith("y") ? "?(?:ies)?" : "(?:s|es|ed|ing)?") + "\\b", "i");
    const uses = said.filter(s => pattern.test(s.text));
    if (uses.length) add("look", "Jargon", `${quote(word)} in ${count(uses.length, "place")}: ${list(uses.map(s => at(s) || quote(s.text)), 3)}`, "Use the plain word a reader of the book would use.");
  }
  const straight = said.filter(s => /['"]/.test(s.text.replace(/\d['"]/g, "")));
  if (straight.length) add("look", "Straight quotes", `${count(straight.length, "text")}: ${list(straight.map(s => at(s) || quote(s.text)), 3)}`, "Use ’ “ ” in place of ' and \".");
  // A heading takes sentence case. Words that the sheet's own sentences write
  // small are no proper names, unless the sentences give the pair capitals too.
  const prose = said.filter(s => noteKeys.has(s.key)).map(s => s.text).join(" ") + " " + world.books.map(b => b.title).join(" ");
  const small = new Set(prose.match(/(?<![\p{L}’'-])\p{Ll}{4,}/gu) || []);
  const wrong = said.filter(s => ["title", "label", "heading", "shortLabel"].includes(s.key) && s.text !== s.text.toUpperCase() &&
    (s.text.match(/\p{Lu}\p{Ll}{3,}(?: (?:& |of |the |and )*\p{Lu}\p{Ll}{3,})+/gu) || []).some(run =>
      !prose.includes(run) && words(run).filter(w => small.has(w.toLowerCase())).length >= 2));
  if (wrong.length) add("look", "Capitals in a heading", `${count(wrong.length, "heading")}: ${list(wrong.map(s => quote(s.text)), 5)}`,
    "Capitalise the first word and proper names only.");
  const bp = boilerplateVisits(world);
  if (bp.total >= 10 && bp.share >= 0.25) {
    add(
      bp.share >= 0.40 ? "must" : "look",
      "Templated visit notes",
      `${bp.flaggedCount} of ${bp.total} visits (${Math.round(bp.share * 100)}%) repeat a boilerplate template${bp.topSkeleton ? `, led by ${quote(bp.topSkeleton)}` : ""}`,
      "Write distinct, text-grounded prose for each scene, or omit visits on routine transit legs.",
    );
  }
  const dv = duplicateVisits(world);
  if (dv.total >= 10 && dv.share >= 0.25) {
    add(
      dv.diffStopShare >= 0.40 ? "must" : "look",
      "Duplicate visit notes",
      `${dv.dupCount} of ${dv.total} visits (${Math.round(dv.share * 100)}%) repeat identical prose across routes or stops${dv.topNote ? `, led by ${quote(dv.topNote)}` : ""}`,
      "Write each route’s own perspective or merge overlapping routes instead of copying identical visit notes.",
    );
  }
  const dg = duplicateGenealogyNotes(world);
  if (dg.total >= 4 && dg.share > 0.25) {
    add(
      "must",
      "Duplicate genealogy notes",
      `${dg.matched} of ${dg.total} visits (${Math.round(dg.share * 100)}%) copy genealogy node notes verbatim`,
      "Write visit notes specific to each route step instead of copying card notes verbatim.",
    );
  }
}

function reviewLandGeometry(world, add) {
  const g = world.geography || {};
  if ((g.chart || "land") !== "land" || g.survey) return;
  const blob = floatingBlobCoastStats(world);
  if (blob && blob.floating && blob.Q >= 0.70 && blob.S >= 0.93) {
    add(
      blob.N >= 100 ? "must" : "look",
      "Blob coastline",
      `floating coast polygon is near-oval (Q=${blob.Q.toFixed(2)}, solidity=${blob.S.toFixed(2)}, ${blob.N} vertices)`,
      "Project verified parent coastlines or sculpt real bays, headlands, and peninsulas instead of smoothing an oval.",
    );
  }
  const peb = pebbleIslandCoastStats(world);
  if (peb.pebbleCount >= 8 && peb.share >= 0.35) {
    add(
      "look",
      "Pebble island ovals",
      `${peb.pebbleCount} of ${peb.smallCount} small floating islands (${Math.round(peb.share * 100)}%) are over-subdivided near-ovals`,
      "Sculpt distinct island silhouettes or drop decorative smooth-oval pebbles.",
    );
  }
  const biome = rectangularBiomeStats(world);
  if (biome.total >= 2 && biome.share > 0.75) {
    add(
      biome.share >= 0.90 ? "must" : "look",
      "Rectangular biome patches",
      `${biome.rectCount} of ${biome.total} forest/desert patches (${Math.round(biome.share * 100)}%) are near-rectangular boxes`,
      "Draw irregular, terrain-following woodland and desert shapes instead of 4-corner rectangles.",
    );
  }
}

function reviewTimeline(world, plate, add, tag = "") {
  if (world.geography.chart !== "timeline") return;
  const geom = plate.geom || {};
  const allEvents = (geom.events || []).filter(ev => !ev._hidden);
  const events = allEvents.filter(ev => (ev._effMinZoom ?? ev.minZoom ?? 1) <= 1);
  const whereTag = tag ? ` [${tag}]` : "";

  // 1. Event-card text overlap (checks zoom-1 visible events so minZoom > 1 labels do not false-collide at zoom 1)
  const overlaps = [];
  for (let i = 0; i < events.length; i++) {
    const a = events[i];
    if (!a._labelBox) continue;
    for (let j = i + 1; j < events.length; j++) {
      const b = events[j];
      if (!b._labelBox) continue;
      // Names on a painting are set line by line, and a short line may stand beside a long one.
      const over = (a._lineBoxes || [a._labelBox]).flatMap(p => (b._lineBoxes || [b._labelBox]).map(q => shared(p, q)));
      const ov = over.find(o => Math.min(o[0], o[1]) >= 2);
      if (ov) {
        overlaps.push(`${quote(a.name)} and ${quote(b.name)} (${ov.map(Math.round).join("×")})`);
      }
    }
  }
  if (overlaps.length) {
    add("must", "Timeline label overlap",
      `${count(overlaps.length, "overlapping event label")}${whereTag}: ${overlaps.slice(0, 4).join("; ")}`,
      "Shorten event names, spread dense beats, or move major pivots into outer callout gutters.");
  }

  // 1b. Timeline link risers / paths slicing through unrelated event labels
  const linkSlices = [];
  for (const l of geom.links || []) {
    if (l._hidden || (l._effMinZoom ?? l.minZoom ?? 1) > 1) continue;
    const pts = Array.isArray(l.pts) && l.pts.length >= 2 ? l.pts : l.d ? strokes(l.d).flat() : [];
    if (pts.length < 2) continue;
    for (const ev of events) {
      if (!ev._labelBox || ev.id === l.from || ev.id === l.to) continue;
      const hit = passage(pts, grow(ev._labelBox, -1));
      if (hit.total >= 6) {
        const fromName = geom.eventById?.get(l.from)?.name || l.from;
        const toName = geom.eventById?.get(l.to)?.name || l.to;
        linkSlices.push(`${quote(fromName)} → ${quote(toName)} slices ${quote(ev.name)} at ${spot(hit.at.x, hit.at.y)}`);
      }
    }
  }
  if (linkSlices.length) {
    add("look", "Link through timeline label",
      `${count(linkSlices.length, "timeline link collision")}${whereTag}: ${linkSlices.slice(0, 4).join("; ")}`,
      "Move event labels out of link riser columns, or shift highway risers clear of label boxes.");
  }

  // 2. Crossing leader elbows (on labels visible at resting zoom 1)
  const stemCrossings = [];
  const stems = events.filter(ev => Array.isArray(ev._stem) && ev._stem.length >= 2);
  for (let i = 0; i < stems.length; i++) {
    const a = stems[i];
    for (let j = i + 1; j < stems.length; j++) {
      const b = stems[j];
      let hit = null;
      for (let p = 1; p < a._stem.length && !hit; p++) {
        for (let q = 1; q < b._stem.length && !hit; q++) {
          hit = crossing([a._stem[p - 1], a._stem[p]], [b._stem[q - 1], b._stem[q]]);
        }
      }
      if (hit) stemCrossings.push(`${quote(a.name)} and ${quote(b.name)} at ${spot(...hit)}`);
    }
  }
  if (stemCrossings.length) {
    add("look", "Crossing leader elbows",
      `${count(stemCrossings.length, "crossing leader elbow")}${whereTag}: ${stemCrossings.slice(0, 4).join("; ")}`,
      "Alternate callouts above and below the track or rebalance crowded tracks.");
  }

  // 3. Scale-break label collisions
  const primaryBreaks = geom.scaleBreaks || [];
  const secBreaks = (geom.secondaryAxes || []).flatMap(ax => ax.breaks || []);
  if (primaryBreaks.length || secBreaks.length) {
    const hits = [];
    for (const ev of events) {
      if (!ev._labelBox) continue;
      const breaks = ev._trackObj?._axisTag === "B" && secBreaks.length ? secBreaks : primaryBreaks;
      for (const br of breaks) {
        const bx0 = (br.x0 ?? br.x - 8), bx1 = (br.x1 ?? br.x + 8);
        if (ev._labelBox[0] < bx1 - 1 && ev._labelBox[2] > bx0 + 1) {
          hits.push(`${quote(ev.name)} crosses scale break at x=${Math.round(br.x)}`);
          break;
        }
      }
    }
    if (hits.length) {
      add("look", "Scale-break label collision",
        `${count(hits.length, "label")} cross${hits.length === 1 ? "es" : ""} a scale break${whereTag}: ${hits.slice(0, 4).join("; ")}`,
        "Keep event labels clear of // scale-break corridors.");
    }
  }

  // 4. Resting empty-canvas ratio (> 55% unused track area)
  const tracks = geom.tracks || [];
  if (!tag && tracks.length) {
    let totalArea = 0, usedArea = 0;
    const evByTrack = new Map();
    for (const ev of events) {
      const tid = ev._trackObj?.id || ev.track || ev.region;
      if (!tid) continue;
      const arr = evByTrack.get(tid) || [];
      arr.push(ev);
      evByTrack.set(tid, arr);
    }
    const spByTrack = new Map();
    for (const sp of geom.spans || []) {
      const arr = spByTrack.get(sp.track) || [];
      arr.push(sp);
      spByTrack.set(sp.track, arr);
    }
    for (const tr of tracks) {
      const tw = Math.max(0, (tr.xRight ?? 0) - (tr.xLeft ?? 0));
      const th = Math.max(0, (tr.yBottom ?? 0) - (tr.yTop ?? 0));
      if (!tw || !th) continue;
      totalArea += tw * th;
      const trEvents = evByTrack.get(tr.id) || [];
      const trSpans = spByTrack.get(tr.id) || [];
      if (!trEvents.length && !trSpans.length) continue;
      // Compute horizontal intervals occupied by events, their labels, and spans.
      const intervals = [];
      for (const ev of trEvents) {
        const x0 = Math.max(tr.xLeft, Math.min(ev.at[0] - 18, ev._labelBox ? ev._labelBox[0] - 6 : ev.at[0] - 18));
        const x1 = Math.min(tr.xRight, Math.max(ev.at[0] + 18, ev._labelBox ? ev._labelBox[2] + 6 : ev.at[0] + 18));
        if (x1 > x0) intervals.push([x0, x1]);
      }
      for (const sp of trSpans) {
        const x0 = Math.max(tr.xLeft, sp.x0 ?? sp.xStart ?? tr.xLeft);
        const x1 = Math.min(tr.xRight, sp.x1 ?? sp.xEnd ?? tr.xLeft);
        if (x1 > x0) intervals.push([x0, x1]);
      }
      intervals.sort((a, b) => a[0] - b[0]);
      let coveredX = 0, cur = null;
      for (const [a, b] of intervals) {
        if (!cur) cur = [a, b];
        else if (a <= cur[1]) cur[1] = Math.max(cur[1], b);
        else { coveredX += cur[1] - cur[0]; cur = [a, b]; }
      }
      if (cur) coveredX += cur[1] - cur[0];
      // Vertical occupancy inside the track band (capped at track height).
      const yBoxes = trEvents.flatMap(ev => [
        [ev.at[1] - 16, ev.at[1] + 16],
        ...(ev._labelBox ? [[ev._labelBox[1] - 4, ev._labelBox[3] + 4]] : []),
      ]);
      if (trSpans.length) yBoxes.push([tr.yTop + th * 0.25, tr.yBottom - th * 0.25]);
      yBoxes.sort((a, b) => a[0] - b[0]);
      let coveredY = 0, curY = null;
      for (const [a0, b0] of yBoxes) {
        const a = Math.max(tr.yTop, a0), b = Math.min(tr.yBottom, b0);
        if (b <= a) continue;
        if (!curY) curY = [a, b];
        else if (a <= curY[1]) curY[1] = Math.max(curY[1], b);
        else { coveredY += curY[1] - curY[0]; curY = [a, b]; }
      }
      if (curY) coveredY += curY[1] - curY[0];
      usedArea += coveredX * Math.min(th, Math.max(coveredY, th * 0.35));
    }
    // A braid's threads fill the plate, though no row does.
    if (totalArea > 0 && !geom.engraving) {
      const emptyRatio = 1 - usedArea / totalArea;
      if (emptyRatio > 0.70) {
        add("look", "Empty timeline canvas",
          `${Math.round(emptyRatio * 100)}% of the timeline chart frame is unused empty space (> 70%)`,
          "Weight track heights by event density, prune empty resting tracks, or adjust scale segments.");
      }
    }
  }
}

function reviewDynamicAndInk(world, add) {
  const hasNan = svg => /\bNaN\b/.test(svg);
  // 1. Audit ink mode (every sheet has styles.ink in compiled worlds)
  if (Object.hasOwn(world.styles || {}, "ink")) {
    const inkPlate = map.plate(world, "ink");
    const svg = (inkPlate.ground || "") + (inkPlate.labels || "");
    if (hasNan(svg)) {
      add("must", "Broken ink plate", "ink mode produced NaN coordinates in SVG output",
        "Check style tokens and coordinate transforms in ink mode.");
    }
  }
  // 2. Audit declared dynamic presets
  const presets = world.geography?.dynamic?.presets || [];
  if (!presets.length) return;
  const styleId = plateStyle(world);
  for (const preset of presets) {
    let pPlate;
    try {
      pPlate = map.plate(world, styleId, { dynamicView: preset });
    } catch (err) {
      add("must", "Broken dynamic preset", `preset ${quote(preset.id || preset.label || "unnamed")} threw: ${err.message}`,
        "Fix preset references or layout parameters so every dynamic preset renders cleanly.");
      continue;
    }
    const svg = (pPlate.ground || "") + (pPlate.labels || "");
    if (hasNan(svg)) {
      add("must", "Broken dynamic preset", `preset ${quote(preset.id || preset.label || "unnamed")} produced NaN coordinates`,
        "Check preset domain, scale breaks, or focus geometry.");
      continue;
    }
    if (world.geography.chart === "timeline") {
      reviewTimeline(world, pPlate, (level, kind, what, fix) => {
        // Keep preset timeline checks non-blocking on legacy sheets unless broken, but always report them.
        add(level === "must" ? "look" : level, kind, what, fix);
      }, `preset:${preset.id}`);
    }
  }
}

// The strict list replaces these, which ask for less.
const REPLACED = new Set(["Small type", "Crossing link-slices"]);
const known = baseline.read();

// Everything the review has to say of one sheet. findings is what must be fixed or looked
// at now. known counts the faults that an older sheet is allowed to keep.
function inspect(source, { full = source.geography.standard === 3 || !Object.hasOwn(known, source.id) } = {}) {
  const world = { ...source, assets: { grain: "", font: "" } };
  const findings = [], id = world.id;
  const into = to => (level, kind, what, fix, n) => to.push({ sheet: id, level, kind, what, fix, ...(n > 1 ? { n } : {}) });
  const add = into(findings);
  const plate = map.plate(world, plateStyle(world));
  const drawn = marks(plate.ground + plate.labels);
  const cards = cardsOf(world, plate, drawn);
  nameOwners(world, plate, drawn);
  reviewPlaces(world, plate, drawn, add);
  reviewType(world, plate, drawn, cards, add);
  reviewCards(cards, add);
  const lines = reviewLines(world, plate, drawn, cards, add);
  reviewBoard(world, add);
  reviewSpace(world, drawn, add);
  reviewLandGeometry(world, add);
  reviewTimeline(world, plate, add);
  reviewDynamicAndInk(world, add);
  const bytes = Buffer.byteLength(renderThumbSVG(world)), limit = plateLimit(world);
  if (bytes >= limit) add("must", "Plate too large", `the library plate takes ${bytes.toLocaleString("en")} bytes of ${limit.toLocaleString("en")}`,
    "Use fewer objects and simpler outlines.");
  reviewContent(world, plate, add);
  reviewWords(world, add);
  if (!full && !Object.hasOwn(known, id)) return { findings, known: {} };
  const before = known[id] || {}, extra = [];
  strict({ world, plate, drawn, cards, lines, said: wording(world), add: into(extra), quote, spot, where, list });
  if (full) {
    // The painters draw a sheet in the older way unless it says that it is new.
    if (world.geography.standard !== 3 && !Object.hasOwn(known, id)) into(extra)("must", "Standard not stated", "the sheet is new and its map.json does not say \"standard\": 3",
      "Write \"standard\": 3 in map.json and look at the sheet again: it is then drawn by the new rules.");
    return { findings: findings.filter(f => !REPLACED.has(f.kind)).concat(extra), known: {} };
  }
  const now = baseline.tally(extra);
  for (const { kind, n, before: had } of baseline.worse(now, before)) {
    const rows = extra.filter(f => f.level === "must" && f.kind === kind);
    add("must", "Worse than before", `${kind}: ${n} now, ${had} when the sheet was last measured: ${rows.slice(0, 3).map(f => f.what).join("; ")}`,
      "An old sheet may keep its faults but not gain any. Undo the change that added this one.");
  }
  return { findings, known: now };
}
// tasks.js maps over sheets with this, so it takes options only when they are an object.
const review = (source, options) => inspect(source, typeof options === "object" ? options : {}).findings;

const sum = kinds => Object.values(kinds).reduce((a, b) => a + b, 0);
const byNumber = kinds => Object.entries(kinds).sort((a, b) => b[1] - a[1]).map(([kind, n]) => `${kind} ${n}`);

function print(world, { findings, known }, all) {
  const total = level => findings.filter(f => f.level === level).length;
  console.log(`\n${world.id} · ${world.name} · ${count(total("must"), "thing")} to fix, ${total("look")} to look at`);
  if (sum(known)) console.log(`${count(sum(known), "known fault")} that newer sheets may not have: ${list(byNumber(known), 5)}.\nTo list them: node tools/review.js ${world.id} --strict --all`);
  for (const [level, heading] of [["must", "MUST FIX"], ["look", "LOOK AT"]]) {
    const kinds = Map.groupBy(findings.filter(f => f.level === level), f => f.kind);
    if (kinds.size) console.log("\n" + heading);
    for (const [kind, rows] of kinds) {
      const fixes = new Set(rows.map(r => r.fix));
      console.log(`\n  ${kind}${rows.length > 1 ? " · " + rows.length : ""}${fixes.size === 1 ? "\n  " + rows[0].fix : ""}`);
      for (const r of all ? rows : rows.slice(0, 12)) console.log("    - " + r.what + (fixes.size > 1 ? ". " + r.fix : ""));
      if (!all && rows.length > 12) console.log(`    and ${rows.length - 12} more like these (--all lists them)`);
    }
  }
}

// Whether a sheet shares its frame with sheets of other collections. This reads the
// whole library, so it is asked once a run and only of sheets on the strict list.
let others;
function mould(world) {
  const own = frame(world.geography), same = own ? sameMould({ id: world.id, title: world.title, frame: own }, others ||= frames()) : [];
  return same.length ? [{ sheet: world.id, level: "look", kind: "One mould", what: `${own}, as on ${list(same, 5)}`, fix: "Let the subject shape the sheet. Say in one sentence what this one looks like and no other does." }] : [];
}

// How often each fault occurs, and on how many sheets: a check that fires everywhere
// says little, and one that never fires says nothing.
async function overview({ lower, json }) {
  const rows = await baseline.survey(discoverMaps().map(ref => path.dirname(ref)));
  if (json) return console.log(JSON.stringify(rows, null, 1));
  for (const level of ["must", "look"]) {
    const kinds = new Map();
    for (const r of rows) for (const [kind, n] of Object.entries(r[level])) kinds.set(kind, [...(kinds.get(kind) || []), n]);
    console.log(`\n${level === "must" ? "MUST FIX" : "LOOK AT"} at standard 3${" ".repeat(9)}sheets  faults`);
    for (const [kind, ns] of [...kinds].sort((a, b) => b[1].length - a[1].length)) console.log("  " + kind.padEnd(30) + String(ns.length).padStart(5) + String(ns.reduce((a, b) => a + b)).padStart(8));
  }
  const before = baseline.read(), old = rows.filter(r => r.standard !== 3 && before[r.id]), rose = old.filter(r => baseline.worse(r.must, before[r.id]).length);
  console.log(`\nFaults of each of the ${old.length} older sheets, the worst first`);
  for (const r of old.filter(r => sum(r.must)).sort((a, b) => sum(b.must) - sum(a.must))) console.log(`  ${r.id.padEnd(40)}${String(sum(r.must)).padStart(5)}  ${byNumber(r.must).join(", ")}`);
  console.log(`\n${count(rows.length, "sheet")}, ${rows.filter(r => !sum(r.must)).length} with nothing that must be fixed.`);
  for (const r of rose) console.log(`  ${r.id} is worse: ${baseline.worse(r.must, before[r.id]).map(w => `${w.kind} ${w.before} to ${w.n}`).join(", ")}`);
  const fresh = rows.filter(r => !before[r.id] && r.standard !== 3);
  for (const r of fresh) console.log(`  ${r.id} is new and does not say "standard": 3`);
  if (lower) baseline.write(baseline.settle(before, Object.fromEntries(old.map(r => [r.id, r.must]))));
  if (rose.length || fresh.length) process.exitCode = 1;
}

// A sheet held to the rules it has to keep: all of them, or for an older one its own counts.
function held(world, strict = false) {
  const full = strict || world.geography.standard === 3 || !Object.hasOwn(known, world.id), seen = inspect(world, { full });
  return { ...seen, findings: seen.findings.concat(full ? mould(world) : []) };
}

async function main() {
  const { values, positionals: ids } = parseArgs({ allowPositionals: true, options: {
    spec: { type: "string" }, quiet: { type: "boolean" }, json: { type: "boolean" }, all: { type: "boolean" }, help: { type: "boolean" },
    strict: { type: "boolean" }, library: { type: "boolean" }, lower: { type: "boolean" }, tally: { type: "boolean" } } });
  if (values.library) return overview(values);
  if (values.help || !ids.length && !values.spec)
    return console.log("node tools/review.js SHEET... [--spec FILE] [--strict] [--json] [--all] [--quiet]\nnode tools/review.js --library [--lower]\n\n" +
      "Lists what is wrong with a sheet. Exits with 1 when something must be fixed.\n--strict holds an older sheet to standard 3. --library counts each fault over every sheet,\nand --lower then writes the smaller counts to tools/review/baseline.json. No count is ever raised.");
  const { worlds } = compile({ ids, spec: values.spec, ...(values.tally ? { reliefTier: "none" } : {}) });
  if (!worlds.length) throw new Error("There is no sheet to review.");
  if (values.tally) return console.log(JSON.stringify(worlds.map(w => {
    const rows = [...review(w, { full: true }), ...mould(w)], of = level => baseline.tally(rows, level);
    return { id: w.id, standard: w.geography.standard, form: w.geography.archetype || w.geography.chart || "land", must: of("must"), look: of("look") };
  })));
  const results = worlds.map(world => [world, held(world, values.strict)]);
  if (values.json) console.log(JSON.stringify(results.flatMap(([w, r]) => r.findings.concat(sum(r.known) ? { sheet: w.id, level: "known", kind: "Known faults", n: sum(r.known), kinds: r.known,
    what: `${count(sum(r.known), "fault")} that newer sheets may not have`, fix: `node tools/review.js ${w.id} --strict --all lists them` } : [])), null, 2));
  else for (const [world, seen] of results) {
    if (!values.quiet || seen.findings.some(f => f.level === "must")) print(world, seen, values.all);
  }
  if (results.some(([, r]) => r.findings.some(x => x.level === "must"))) process.exitCode = 1;
}

if (require.main === module) {
  main().catch(e => {
    console.error(e.message);
    process.exitCode = 1;
  });
}
module.exports = { held, inspect, review, marks, strokes };
