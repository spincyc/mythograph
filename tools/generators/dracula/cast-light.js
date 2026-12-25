// Light, planes and joints for the people of Dracula. cast.js says who they are.
//
// Everybody is a dark form with one hard plane of light, as the moon of this book draws things:
// "as sharp as a sword-cut" (Ch. 8). The Count alone takes no light at all below his collar.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { group, dist } = K;

const f = (points, tint) => P.facet(points, tint);
const flat = (points, tint) => P.facet(points, tint, false);
const line = (points, w, tint, press = [0.4, 0.2]) => P.pen(points, w, { tint, press });
const dot = (x, y, r, tint, ry = r) => f(P.ellipse(x, y, r, ry, 8), tint);
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k];
const unit = (a, b) => { const d = dist(a, b) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; };
const across = (a, b) => a[0] * b[0] + a[1] * b[1];
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, t) => { const q = hex(b); return "#" + hex(a).map((v, i) => Math.max(0, Math.min(255, Math.round(v + (q[i] - v) * t))).toString(16).padStart(2, "0")).join(""); };

// The colours of the whole set. RED is for the Count and for what he has marked, and for nothing else.
const TINT = {
  RED: "#c8202c", BLACK: "#07080c",
  NIGHT: { black: "#0a0d14", deep: "#111722", dark: "#1a2331", slate: "#2a3648", mid: "#3f4e63", grey: "#64748a", pale: "#8d9cb0" },
  MOON: { white: "#f4f8fb", light: "#d5e0ea", stone: "#aebccb", shade: "#74859a" },
  LAMP: { white: "#fff1c8", light: "#ffcf7a", gold: "#e79a3c", amber: "#a95f26", deep: "#5d3219", dark: "#2f1b12" },
};

// tint is the colour of the light and much how far it takes a stuff over; shade is what is left without it.
const LIGHTS = {
  moon: { tint: "#eaf2fa", much: 0.74, shade: "#0c1220", deep: 0.52 },
  lamp: { tint: "#ffd085", much: 0.66, shade: "#24120c", deep: 0.42 },
  fire: { tint: "#ff9d47", much: 0.7, shade: "#1c0d0b", deep: 0.5 },
  day: { tint: "#fffaf0", much: 0.5, shade: "#2b2a38", deep: 0.3 },
  snow: { tint: "#f3f7fb", much: 0.62, shade: "#2a3346", deep: 0.36 },
  dim: { tint: "#9fb0c4", much: 0.46, shade: "#0a0e17", deep: 0.62 },
  sunset: { tint: "#ffb27a", much: 0.6, shade: "#2a1720", deep: 0.42 },
};
function lightOf(name = "moon", from = [-1, -0.7]) {
  if (name === "none") return null;
  const l = typeof name === "object" ? { ...LIGHTS.moon, ...name } : LIGHTS[name];
  if (!l) throw Error(`No light ${name}. Choose from ${Object.keys(LIGHTS).join(", ")} or none`);
  return { from, ...l };
}
const bright = (tint) => { const [r, g, b] = hex(tint); return (r * 0.3 + g * 0.59 + b * 0.11) / 255; };
// A stuff in the light and out of it. Dark cloth takes less light than linen and skin.
const lit = (tint, l, k = 1) => (l ? mix(tint, l.tint, Math.min(0.86, l.much * k * (0.34 + 0.8 * bright(tint)))) : tint);
const dim = (tint, l, k = 1) => (l ? mix(tint, l.shade, Math.min(0.9, l.deep * k)) : K.shade(tint, 0.72));

// A form along a line: dark, with one plane that faces the light.
function tube(points, widths, tint, l, { cap = false, plane = 0.42, hole = false } = {}) {
  const n = points.length - 1, w = (i) => widths[Math.min(i, widths.length - 1)] / 2, outline = P.limb(points, widths, { cap });
  if (hole || !l) return f(outline, tint);
  const normal = points.map((_, i) => { const u = unit(points[Math.max(0, i - 1)], points[Math.min(n, i + 1)]); return [-u[1], u[0]]; });
  const sum = normal.reduce((s, v) => s + across(v, l.from), 0) / (n + 1), side = sum > 0 ? 1 : -1, body = f(outline, dim(tint, l));
  if (Math.abs(sum) < 0.1) return f(outline, mix(dim(tint, l), lit(tint, l), 0.3));
  const outer = points.map((p, i) => add(p, normal[i], w(i) * side * 0.98)), inner = points.map((p, i) => add(p, normal[i], w(i) * side * (1 - 2 * plane * (i && i < n ? 1 : 0.6))));
  return group(body, f([...outer, ...inner.reverse()], lit(tint, l)));
}

// True black in every style. Ink prints no tint darker than a middle grey, and only a shadow gets under
// that. So whatever is painted BLACK has four shadows of its own shape on it: nearly black in ink,
// and still black where there is colour. Small pieces go without, since nobody sees them.
const DEEP = 4;
function black(part, least = 300) {
  const all = group(part), size = (p) => Math.abs(p.reduce((s, [x, y], i) => { const [a, b] = p[(i + 1) % p.length]; return s + x * b - a * y; }, 0)) / 2;
  return { ...all, structures: all.structures.flatMap((s) => (s.kind === "facet" && s.tint === TINT.BLACK && size(s.points) > least ? [s, ...K.times(DEEP, () => ({ points: s.points, kind: "shade", ...(s.soft ? { soft: true } : {}), ...(s.of ? { of: s.of } : {}) }))] : [s])) };
}

// Where the middle joint of a limb goes, and where its end gets to. bend is 1 or -1.
function joint(a, b, up, low, bend) {
  const d = Math.min(dist(a, b) || 1, up + low - 0.3), u = unit(a, b), end = add(a, u, d), t = (d * d + up * up - low * low) / (2 * d), bow = Math.sqrt(Math.max(0, up * up - t * t));
  return [add(add(a, u, t), [u[1], -u[0]], bow * bend), end];
}

// The other end of the scale. The blueprint prints white as a middle blue, no lighter than a lit rock.
// Whatever is painted pure white here has glows of its own shape on it, and is the lightest thing there.
// On paper and in ink white stays white.
const GLEAM = 9;
function gleam(part) {
  const all = K.group(part);
  return { ...all, structures: all.structures.flatMap((s) => (["facet", "pen"].includes(s.kind) && s.tint === "#ffffff" ? [s, ...K.times(GLEAM, () => ({ points: s.points, kind: "glow", tint: "#ffffff", ...(s.soft ? { soft: true } : {}), ...(s.of ? { of: s.of } : {}) }))] : [s])) };
}

module.exports = { f, flat, line, dot, add, unit, across, mix, bright, TINT, LIGHTS, lightOf, lit, dim, tube, joint, black, gleam };
