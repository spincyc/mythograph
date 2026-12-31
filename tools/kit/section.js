// Measured sections. A station is a distance along the line of cut, in feet.
// Height is positive above the datum. In plan, positive offsets are behind the
// cut, in the direction of sight. The two views share every station.
"use strict";

const { polyPath } = require("./paths");

const pens = {
  cut: { sw: 1.8 },
  beyond: { sw: 0.75 },
  hidden: { sw: 0.5, dash: [2.7, 1.8] },
  assumed: { sw: 0.42, dash: [4, 2, 0.8, 2] },
  joint: { sw: 0.3 },
  ground: { sw: 1.8 },
  plan: { sw: 0.6 },
  level: { sw: 0.35, dash: [6, 2, 1, 2] },
  dimension: { sw: 0.35 },
  scale: { sw: 0.45 },
};

// Tints and hatch spacing are on paper. A stone or a plank is supplied
// individually, so that the grain ends at real joints.
const materials = {
  timber: { fill: "ochre", opacity: 0.32, angle: -45, gap: 1.5 },
  plank: { fill: "ochre", opacity: 0.21, angle: 0, gap: 2.2 },
  stone: { fill: "shade", opacity: 0.35, angle: -45, gap: 2.6 },
  brick: { fill: "rust", opacity: 0.24, angle: 45, gap: 2.1 },
  iron: { fill: "ink", opacity: 0.44, angle: 45, gap: 1.6 },
  earth: { fill: "ochre", opacity: 0.12, angle: 55, gap: 2.9 },
  sand: { fill: "land", opacity: 0.7, angle: 72, gap: 2.5 },
  rock: { fill: "shade", opacity: 0.28, angle: -60, gap: 3.2 },
};

// Intersect parallel rulings with the polygon. Pair successive crossings
// on each line so even a re-entrant profile leaves the openings clear.
function hatch(points, material, angle, gap) {
  const theta = angle * Math.PI / 180, c = Math.cos(theta), s = Math.sin(theta);
  const outline = points.map(([x, y]) => [x * c + y * s, y * c - x * s]);
  const back = (x, y) => [x * c - y * s, y * c + x * s];
  const heights = outline.map((p) => p[1]), low = Math.min(...heights), high = Math.max(...heights);
  // Centre the rulings so that even a narrow plank gets a longitudinal cut.
  const count = Math.max(1, Math.floor((high - low) / gap));
  const strokes = [];
  for (let j = 0; j < count; j++) {
    const y = (low + high + (2 * j + 1 - count) * gap) / 2, xs = [];
    let [a, b] = outline.at(-1);
    for (const [u, v] of outline) {
      if ((b > y) !== (v > y)) xs.push(a + (u - a) * (y - b) / (v - b));
      a = u;
      b = v;
    }
    xs.sort((a, b) => a - b);
    for (let i = 1; i < xs.length; i += 2) {
      const start = xs[i - 1], end = xs[i];
      // For soil mark only the surface. Inferring strata from a profile
      // would put information into the drawing that the model cannot give.
      const reach = material === "earth" ? [12, 6, 9, 5][j % 4] : Infinity;
      if (end - start > 0.4) strokes.push(polyPath([back(start, y), back(Math.min(end, start + reach), y)]));
    }
  }
  return strokes.join("");
}

// Open arcs of end grain inscribed in the actual cross section of a log.
// Fall back to diagonal section lines in a sawn or irregular corner.
function endGrain(points, sw, turn) {
  const xs = points.map((p) => p[0]), ys = points.map((p) => p[1]);
  const x = (Math.min(...xs) + Math.max(...xs)) / 2, y = (Math.min(...ys) + Math.max(...ys)) / 2;
  let inside = false, radius = Infinity;
  let [a, b] = points.at(-1);
  for (const [u, v] of points) {
    const dx = u - a, dy = v - b;
    if ((b > y) !== (v > y) && x < a + dx * (y - b) / dy) inside = !inside;
    const t = Math.max(0, Math.min(1, ((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy || 1)));
    radius = Math.min(radius, Math.hypot(x - a - dx * t, y - b - dy * t));
    a = u;
    b = v;
  }
  radius -= sw / 2;
  if (!inside || radius < 0.5) return "";
  const arcs = [], n = Math.max(1, Math.floor(radius / 1.05));
  for (let i = 1; i <= n; i++) {
    const r = radius * i / (n + 0.6);
    arcs.push(polyPath(Array.from({ length: 14 }, (_, k) => {
      const angle = turn + 0.3 * i + k * 0.39;
      return [x + r * Math.cos(angle), y + 0.94 * r * Math.sin(angle)];
    })));
  }
  return arcs.join("");
}

const round = (v) => Math.round(v * 100) / 100;
const feetLabel = (feet) => round(feet) + "′";
const typeSize = ({ size, minZoom = 1 }) => size ?? (minZoom >= 6 ? 3 : minZoom >= 2.4 ? 6 : 11);

/**
 * Pass the table's station, height and offset pairs to the drawing methods.
 * x, y, planY locate the two zeroes on paper. scale is paper units per foot.
 * Set plan:true on a line, body or dimension to use offsets in place of heights.
 * All marks append to rows, ready for geography.engraving.
 */
function section({ x, y, planY, scale, rows = [] }) {
  if (![x, y, planY, scale].every(Number.isFinite) || scale <= 0) throw new Error("A section needs two origins and a positive scale");
  const project = (datum) => (station, value) => {
    if (!Number.isFinite(station) || !Number.isFinite(value)) throw new Error("A section needs a measured station and ordinate");
    return [x + scale * station, datum - scale * value];
  };
  const point = project(y), plan = project(planY);
  const place = (p, opts) => (opts.plan ? plan : point)(...p);
  function add(row, { minZoom, maxZoom, opacity }) {
    if (minZoom !== undefined) row.minZoom = minZoom;
    if (maxZoom !== undefined) row.maxZoom = maxZoom;
    if (opacity !== undefined) row.opacity = opacity;
    rows.push(row);
    return row;
  }
  function stroke(d, role, opts) {
    const { sw = 0.3, stroke = "ink", dash, fill } = { ...pens[role], ...opts };
    const row = { role, d, sw, stroke };
    if (dash) row.dash = dash;
    if (fill && role !== "assumed" && role !== "hidden") row.fill = fill;
    return add(row, opts);
  }
  function letter(text, role, [x, y], opts, anchor = "middle", rotate = 0) {
    if (!text) return;
    const row = { role, text, x: round(x), y: round(y), size: typeSize(opts), anchor };
    if (rotate) row.rotate = round(rotate);
    if (opts.italic) row.italic = true;
    add(row, opts);
  }

  function line(points, role = "beyond", opts = {}) {
    if (points.length < 2) throw new Error("A line needs at least two points");
    return stroke(polyPath(points.map((p) => place(p, opts)), opts.closed), role, opts);
  }

  function body(points, material, opts = {}) {
    if (!Object.hasOwn(materials, material)) throw new Error("Unknown section material " + material);
    if (points.length < 3) throw new Error("A cut body needs an outline");
    const spec = materials[material], angle = opts.angle ?? spec.angle;
    const shape = points.map((p) => place(p, opts)), d = polyPath(shape, true);
    const { sw = pens.cut.sw, opacity = 1, outline = true } = opts;
    add({ role: "cut", material, d, fill: opts.fill ?? spec.fill }, { ...opts, opacity: opacity * spec.opacity });
    const minZoom = Math.max(opts.minZoom ?? 1, opts.hatchZoom ?? 1);
    if (minZoom < (opts.maxZoom ?? Infinity)) {
      let grain;
      if (material === "timber") {
        // Break the arcs at a different bearing on each log. Use the
        // measured position so moving the drawing does not turn the grain.
        const [station, height] = points[0];
        grain = endGrain(shape, outline ? sw : 0, station * Math.SQRT2 + height * Math.PI);
      }
      if (!grain) grain = hatch(shape, material, angle, spec.gap);
      if (material === "iron") grain += hatch(shape, material, angle + 90, spec.gap);
      if (grain) {
        const joint = { role: "joint", material, d: grain, stroke: "ink", sw: material === "timber" ? 0.19 : 0.26 };
        if (material === "sand") joint.dash = [0.28, 2.8, 0.35, 4.2, 0.22, 3.6];
        add(joint, { ...opts, minZoom, opacity: opacity * 0.63 });
      }
    }
    if (outline) add({ role: "cut", material, d, sw, stroke: opts.stroke ?? "ink" }, opts);
  }

  // The label extends out from the first station, clear of the level line.
  function level(z, from, to, text = feetLabel(z), opts = {}) {
    const [u, v] = point(from, z), dir = Math.sign(to - from);
    line([[from, z], [to, z]], "level", opts);
    const h = typeSize(opts) * 0.34;
    add({ role: "level", d: polyPath([[u, v], [u - h, v - h], [u + h, v - h]], true), fill: "ink" }, opts);
    letter(text, "level", [u - dir * h * 2, v + h], opts, dir > 0 ? "end" : "start");
  }

  // Offset in paper units. Positive is down for a left-to-right measure,
  // right for a bottom-to-top one. Keep lettering upright in either order.
  function dimension(a, b, offset, text, opts = {}) {
    const [u, v] = place(a, opts), [r, s] = place(b, opts);
    const dx = r - u, dy = s - v, length = Math.hypot(dx, dy);
    if (!length || !Number.isFinite(offset)) throw new Error("A dimension needs a span and an offset");
    const c = dx / length, t = dy / length, sign = Math.sign(offset);
    const at = (along, normal) => [u + c * along - t * normal, v + t * along + c * normal];
    const h = typeSize(opts) * 0.24;
    let d = polyPath([at(-h, offset), at(length + h, offset)]);
    for (const end of [0, length]) {
      d += polyPath([at(end, sign * Math.min(h, Math.abs(offset))), at(end, offset + h * sign)]);
      d += polyPath([at(end - h, offset + h), at(end + h, offset - h)]);
    }
    stroke(d, "dimension", opts);
    const reverse = dx < 0 || (!dx && dy > 0);
    const rotate = Math.atan2(reverse ? -dy : dy, reverse ? -dx : dx) * 180 / Math.PI;
    letter(text ?? feetLabel(length / scale), "dimension", at(length / 2, offset + (reverse ? h : -h) * 1.4), opts, "middle", rotate);
  }

  // Draw the chain line through the plan, with both sight arrows looking up.
  function cut(start, end, opts = {}) {
    const a = plan(start, 0), b = plan(end, 0);
    stroke(polyPath([a, b]), "plan", { sw: 0.6, dash: [14, 3, 2, 3], ...opts });
    for (const [i, [u, v]] of [a, b].entries()) {
      const side = i ? 1 : -1;
      const d = polyPath([[u - side * 12, v], [u, v], [u, v - 10]]);
      stroke(d, "plan", { ...opts, sw: 1.2, dash: null });
      add({ role: "plan", d: polyPath([[u - 2.5, v - 9], [u, v - 16], [u + 2.5, v - 9]], true), fill: "ink" }, opts);
      letter((opts.labels ?? ["A", "A′"])[i], "plan", [u + 5 * side, v + 3], opts, i ? "start" : "end");
    }
  }

  // Two graduated rules. Both begin at the same point and use the section's
  // scale. Return the feet measure for geography.scale and distance checks.
  function bars(left, centre, opts = {}) {
    const { feet = 20, metres = 5 } = opts, size = typeSize(opts);
    const width = feet * scale, metric = metres * scale / 0.3048;
    if (![width, metric].every(Number.isFinite) || width < 10 || width > 400 || metric <= 0) throw new Error("Choose a scale bar from 10 to 400 paper units and a positive metric length");
    function rule(total, span, unit, side) {
      const fits = (n) => total % n === 0 && span / n >= size * 1.9;
      const count = [5, 4, 3, 2].find((n) => fits(n) && total / n % 5 === 0)
        ?? [5, 4, 3, 2].find(fits) ?? 1;
      const step = total / count, pitch = span / count;
      const minor = [5, 4, 3, 2].find((n) => step % n === 0 && pitch / n >= 3) ?? 1;
      const y = centre + side * 2, baseline = centre + (side < 0 ? -10 : 9 + size);
      const box = (a, b) => polyPath([[a, y], [b, y], [b, y + side * 4], [a, y + side * 4]], true);
      let black = "";
      for (let i = 0; i <= count; i++) {
        const x = left + i * pitch;
        letter(String(round(i * step)), "scale", [x, baseline], opts);
        if (i === count) break;
        const divisions = i ? 1 : minor;
        for (let j = 0; j < divisions; j++) {
          // End the first interval on black so its last subdivision is
          // distinct from the unfilled second interval.
          if ((divisions - j + i) % 2) black += box(x + pitch * j / divisions, x + pitch * (j + 1) / divisions);
        }
      }
      letter(unit, "scale", [left + span + 1.3 * size, baseline], opts, "start");
      add({ role: "scale", d: black, fill: "ink" }, opts);
      stroke(box(left, left + span), "scale", opts);
    }
    rule(feet, width, "feet", -1);
    rule(metres, metric, "metres", 1);
    return { label: feet + " feet", width };
  }

  return { rows, point, plan, line, body, level, dimension, cut, bars };
}

module.exports = { section };
