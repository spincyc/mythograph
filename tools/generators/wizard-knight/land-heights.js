// The high places of the map "From the Ice to the Fire": the sky beyond the land with the sun
// coming up, the Mountains of the Sun before it, the wall of the Mountains of the Mice from the
// east down to the sea, and the Mountain of Fire with its smoke. One looks east. The light comes
// from the left, so every peak has a bright and a dark side.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { GOLD, OPAL } = require("./common");
const { mix, flat, soft, many, bound, tintAt, COAST, at } = require("./land-ground");
const { group, times, dice, shade } = K;
const { lerp } = P;

/**
 * A peak on its foot at x, y: a bright and a dark face that meet in a crooked ridge, gullies in
 * both, and snow from the summit down to a torn edge. lean moves the summit off the middle.
 */
function peak(x, y, w, h, { lean = 0, snow = 0.42, light = "#9fb0b8", dark = "#5f7482", cap = "#fbfdfc", capDark = "#c3d6df", seed = 1, gullies = 2, edge = true, foot } = {}) {
  const rnd = dice(seed * 13 + 5), sx = x + lean * w, top = [sx, y - h];
  // Each side falls steeply from the summit and runs out at its foot.
  const slope = (s) => [0.2, 0.44, 0.72].map((t) => [sx + (x + (s * w) / 2 - sx) * t ** 1.28 + rnd(-0.022, 0.022) * w, y - h * (1 - t) + rnd(-0.02, 0.02) * h]);
  const L = [top, ...slope(-1), [x - w / 2, y]], R = [top, ...slope(1), [x + w / 2, y]], turn = rnd() < 0.5 ? 1 : -1;
  const ridge = [top, [sx + w * 0.05 * turn, y - h * 0.8], [sx - w * 0.03 * turn, y - h * 0.6], [sx + w * 0.08 * turn, y - h * 0.38], [sx + w * 0.02 * turn, y - h * 0.18], [sx + w * 0.07 * turn, y + 1]];
  const on = (side, t) => { const i = Math.min(0.999, t) * (side.length - 1), k = Math.floor(i); return lerp(side[k], side[k + 1], i - k); };
  const above = (side, t) => side.filter((_, i) => i / (side.length - 1) < t), out = [];
  const zig = (p, q, n) => times(n, (i) => { const [a, b] = lerp(p, q, (i + 1) / (n + 1)); return [a + rnd(-0.01, 0.01) * w, b + (i % 2 ? -0.05 : 0.1) * h * rnd(0.6, 1.3)]; });
  const shape = [...L.slice().reverse(), ...R.slice(1)], gully = (side, t, u, k, l) => { const a = on(side, t), b = on(ridge, t), p = lerp(a, b, u); return [p, [p[0] + k * w * 0.05, p[1] + h * l], [p[0] - k * w * 0.035, p[1] + h * l * 0.94]]; };
  out.push(edge ? bound(shape, light) : flat(shape, light), flat([...ridge, ...R.slice(1).reverse()], dark));
  if (gullies) {
    const n = (k) => times(gullies, (i) => gully(k < 0 ? L : R, 0.4 + 0.42 * (i / gullies) + rnd(0, 0.08), rnd(0.25, 0.75), k, rnd(0.2, 0.32)));
    out.push(many([...n(-1), ...n(1)], mix(light, dark, 0.5)));
  }
  if (snow) { const mid = on(ridge, snow * 1.1), l = on(L, snow), r = on(R, snow * 0.94); out.push(flat([...above(L, snow).reverse(), ...above(ridge, snow * 1.1).slice(1), mid, ...zig(mid, l, 3), l], cap), flat([...above(ridge, snow * 1.1), mid, ...zig(mid, r, 3), r, ...above(R, snow * 0.94).slice(1).reverse()], capDark)); }
  // It rises out of its own scree, so that no foot is cut off straight.
  if (foot) out.push(soft([[x - w * 0.62, y + 9], [x - w * 0.42, y - h * 0.07], [x - w * 0.12, y - h * 0.02], [x + w * 0.16, y - h * 0.075], [x + w * 0.44, y - h * 0.04], [x + w * 0.62, y + 9], [x, y + 12]], foot));
  return group(out);
}

// ---- beyond the mountains ----
const SUN = [790, 112];
function sky() {
  const rays = times(27, (i) => { const a = Math.PI * (1.005 + (i / 26) * 0.99), s = Math.abs(Math.sin(a)), r = (i % 2 ? 330 : 250) + 130 * s, d = i % 2 ? 0.02 : 0.012; return [SUN, [SUN[0] + Math.cos(a - d) * r, SUN[1] + Math.sin(a - d) * r], [SUN[0] + Math.cos(a + d) * r, SUN[1] + Math.sin(a + d) * r]]; });
  const disc = (r, tint, k = 1) => soft(times(17, (i) => { const a = Math.PI * (1 + i / 16); return [SUN[0] + r * k * Math.cos(a), SUN[1] + r * Math.sin(a) + 24]; }), tint);
  return group(
    flat([[-10, -10], [1410, -10], [1410, 206], [-10, 206]], "#c4d9e6"),
    soft([[330, 206], [390, 90], [520, 20], [640, -20], [1200, -20], [1300, 60], [1420, 90], [1420, 206]], "#e6dfc4"),
    soft([[470, 206], [540, 90], [660, 22], [790, 0], [930, 14], [1080, 70], [1190, 206]], "#f3dfa0"),
    many(rays, "#fbf0c9"), disc(50, GOLD.leaf), disc(41, "#fbe08a"),
    // Osterland, a far plain gently undulating along the eastern horizon behind the mountains
    soft([[-10, 198], [180, 192], [380, 186], [470, 120], [640, 128], [800, 118], [980, 128], [1130, 116], [1300, 130], [1420, 120], [1420, 212], [1200, 206], [960, 214], [700, 204], [420, 212], [180, 204], [-10, 210]], "#d9b27a"),
  );
}
function sunrise() {
  const rnd = dice(31), back = [], front = [];
  for (let x = 470; x < 1100; x += rnd(54, 80)) if (Math.abs(x - SUN[0]) > 44) back.push([x, 206, rnd(120, 164), rnd(84, 122)]);
  for (let x = 500; x < 1090; x += rnd(74, 104)) front.push([x, 230 + rnd(-5, 6), rnd(140, 190), rnd(74, 108) * (Math.abs(x - SUN[0]) < 60 ? 0.8 : 1)]);
  const far = { light: "#dcc29a", dark: "#9b86a3", cap: "#fff6da", capDark: "#d3c2d0", edge: false, gullies: 0 }, near = { light: "#b7b088", dark: "#6c7282", cap: "#fffaea", capDark: "#bfc3d2", gullies: 1 };
  return group(back.map(([x, y, w, h], i) => peak(x, y, w, h, { ...far, seed: i + 3, lean: rnd(-0.12, 0.12), snow: 0.42 })), front.map(([x, y, w, h], i) => peak(x, y, w, h, { ...near, seed: i + 40, lean: rnd(-0.14, 0.14), snow: 0.3 })));
}

// ---- the wall ----
// From the east down to the cape: [x, foot, width, height, lean]. It is open once, at the pass.
const MICE = [
  [440, 216, 150, 130, 0.05], [372, 232, 130, 112, -0.06], [506, 236, 136, 104, 0.05], [330, 262, 104, 74, 0.08], [424, 262, 158, 150, -0.02], [486, 286, 128, 112, 0.05], [360, 290, 122, 106, -0.04],
  [446, 448, 156, 128, 0.02], [376, 446, 130, 104, 0.06], [404, 520, 168, 158, 0.03], [336, 536, 96, 72, 0.08], [476, 552, 146, 120, -0.05], [412, 592, 170, 150, -0.04], [350, 610, 116, 88, 0.05], [470, 640, 138, 118, 0.06], [420, 676, 164, 146, 0.03], [372, 704, 104, 88, -0.05], [456, 724, 116, 98, 0.05], [414, 756, 116, 104, -0.03],
];
const mice = () => MICE.map(([x, y, w, h, lean], i) => ({ y, part: peak(x, y, w, h, { lean, seed: i * 7 + 2, snow: 0.5, light: "#a7bbc8", dark: "#56708a", foot: shade(tintAt(x + (x - 420) * 0.6), 0.94) }) }));

// ---- the Mountain of Fire ----
// Snow-mantled dark slopes, a stone upper terrace and crater rim with fire deep inside (no outer
// lava rivers), and dark smoke drifting away in wispy layers (I chs. 28-30).
const FIRE = { x: 1136, y: 716, w: 284, h: 392, rim: 26 };
const smoke = () => {
  const { x, y, h } = FIRE, top = y - h;
  const plume = (pts, widths, tint) => {
    const line = K.smooth(pts, 18), n = line.length - 1;
    const wAt = (t) => {
      const u = t * (widths.length - 1), i = Math.min(widths.length - 2, Math.floor(u));
      return widths[i] + (widths[i + 1] - widths[i]) * (u - i);
    };
    const side = (s) => line.map((p, i) => {
      const a = line[Math.max(0, i - 1)], b = line[Math.min(n, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const t = i / n, ripple = 1 + 0.14 * Math.sin(t * Math.PI * 5 + (s > 0 ? 0.8 : 2.6)) * Math.min(1, t * 2.2) * (1 - t * t);
      const r = wAt(t) * ripple;
      return [p[0] + ((b[1] - a[1]) / d) * r * s, p[1] - ((b[0] - a[0]) / d) * r * s];
    });
    return soft([...side(-1), ...side(1).reverse()], tint);
  };
  // Tapered wispy plumes fade to delicate points well inside the NE border ornament (x <= 1356, y >= 28).
  return group(
    // Broad pale outer ash-veil sweeping east-northeast and tapering out before the corner flourish
    plume([[x, top + 6], [x + 12, top - 44], [x + 36, top - 102], [x + 88, top - 166], [x + 148, top - 214], [x + 194, top - 242], [x + 220, top - 256]], [13, 27, 42, 48, 36, 15, 1.2], "#87777b"),
    // Upper wispy tendril peeling upward and fading in open sky
    plume([[x + 4, top - 20], [x - 4, top - 82], [x + 20, top - 144], [x + 74, top - 204], [x + 132, top - 246], [x + 172, top - 268]], [9, 16, 20, 15, 7, 1.0], "#6b5b61"),
    // Main layered dark smoke ribbon
    plume([[x + 2, top + 4], [x + 12, top - 42], [x + 28, top - 96], [x + 76, top - 156], [x + 134, top - 202], [x + 180, top - 230], [x + 208, top - 244]], [10, 21, 32, 36, 24, 9, 1.0], "#4e3e44"),
    // Lower wispy streamer curling south-east, dissipating well inside right edge
    plume([[x + 14, top - 28], [x + 46, top - 78], [x + 98, top - 118], [x + 154, top - 146], [x + 196, top - 162], [x + 220, top - 172]], [6, 12, 16, 12, 5, 1.0], "#5e4d53"),
    // Dense dark rising heart directly above the crater
    plume([[x + 2, top + 2], [x + 8, top - 38], [x + 20, top - 86], [x + 58, top - 140], [x + 110, top - 182], [x + 154, top - 208], [x + 182, top - 222]], [6.5, 13, 19, 20, 13, 5, 1.0], "#302329"),
  );
};
function volcano() {
  const { x, y, w, h, rim } = FIRE, top = y - h;
  // Sculpted volcanic shoulders clipped directly to the natural rocky headland coastline (no flat sea overhang)
  const lx = x - w / 2 + 4, rx = x + w / 2 - 22;
  const shoreFoot = COAST.filter(([cx]) => cx >= lx + 4 && cx <= rx - 4);
  const L = [
    [x - (rim + 2), top + 2],
    [x - (rim + 8), top + 44],
    [x - (rim + 24), top + 104],
    [x - (rim + 49), top + 172],
    [x - (rim + 84), top + 248],
    [lx, Math.min(at(COAST, lx), y - 28)],
  ];
  const R = [
    [x + (rim + 2), top + 2],
    [x + (rim + 8), top + 44],
    [x + (rim + 24), top + 104],
    [x + (rim + 49), top + 172],
    [x + (rim + 80), top + 244],
    [rx, Math.min(at(COAST, rx), y - 34)],
  ];
  // Crooked central volcanic ridge catching light on the west (left) and deep shadow on the east (right)
  const ridge = [[x - 2, top + 10], [x + 8, top + 58], [x - 4, top + 114], [x + 14, top + 176], [x + 4, top + 248], [x + 20, top + 320], [x + 14, at(COAST, x + 14)]];
  const eastShore = shoreFoot.filter(([cx]) => cx >= x + 14);
  // Sweeping organic snow couloirs draping naturally down the lit and shaded volcanic slopes (no sharp splinters)
  const snowL = lerp(L[3], L[4], 0.14), snowR = lerp(R[3], R[4], 0.12), snowMid = [x + 6, top + 150];
  const driftL = [
    snowMid,
    [x - 8, top + 186], [x - 20, top + 148], [x - 36, top + 194], [x - 50, top + 158],
    [x - 65, top + 196], snowL,
  ];
  const driftR = [
    snowR,
    [x + 64, top + 190], [x + 50, top + 156], [x + 36, top + 188], [x + 22, top + 150],
    snowMid,
  ];
  return group(
    // Dark volcanic mountain body hugging the headland coastline cleanly
    bound([...L.slice().reverse(), [x - rim, top - 5], [x - 10, top - 9], [x + 12, top - 8], [x + rim, top - 4], ...R, ...shoreFoot.slice().reverse()], "#684a42"),
    flat([...ridge, ...eastShore, ...R.slice().reverse(), [x + rim, top - 4], [x + 6, top - 8]], "#37242c"),
    // Secondary volcanic slope buttresses & dark couloir ribs for engraved sculptural depth
    many([
      [[x - 24, top + 156], [x - 56, top + 244], [x - 32, top + 266], [x - 12, top + 190]],
      [[x - 58, top + 204], [x - 100, top + 304], [x - 70, top + 318], [x - 44, top + 242]],
      [[x - 16, top + 258], [x - 38, top + 348], [x - 8, top + 358], [x + 4, top + 288]],
    ], "#4c3234"),
    many([
      [[x + 26, top + 158], [x + 64, top + 250], [x + 42, top + 270], [x + 14, top + 194]],
      [[x + 54, top + 206], [x + 96, top + 306], [x + 68, top + 322], [x + 38, top + 244]],
    ], "#271820"),
    // Sunlit west snow mantle (warm bright alpine snow) + subtle cool-tinted snow trough for conical roundness
    soft([L[3], L[2], L[1], L[0], [x - rim + 4, top + 8], [x - 10, top + 11], ridge[0], ridge[1], ridge[2], ...driftL], "#f6f5f0"),
    soft([[x - 18, top + 30], [x - 10, top + 12], ridge[0], ridge[1], ridge[2], [x - 8, top + 180], [x - 20, top + 144], [x - 24, top + 88]], "#dfe7ed"),
    // Cool-shaded east snow mantle (sculpted slate-blue glacial shadow + deeper eastern edge shading)
    soft([ridge[0], [x + 10, top + 10], [x + rim - 3, top + 7], R[0], R[1], R[2], R[3], ...driftR, ridge[2], ridge[1]], "#b6cad8"),
    soft([[x + 16, top + 18], [x + rim - 3, top + 7], R[0], R[1], R[2], snowR, [x + 54, top + 164], [x + 36, top + 92]], "#8da7ba"),
    // Integrated stepped dark-basalt caldera crown and stone summit terrace (I ch. 30)
    bound([[x - rim - 2, top + 4], [x - rim, top - 4], [x - 11, top - 9], [x + 2, top - 7], [x + 13, top - 8], [x + rim, top - 4], [x + rim + 2, top + 4], [x + 14, top + 11], [x - 2, top + 12], [x - 16, top + 10]], "#645758"),
    flat([[x + 2, top - 7], [x + 13, top - 8], [x + rim, top - 4], [x + rim + 2, top + 4], [x + 14, top + 11], [x + 1, top + 12]], "#3d3339"),
    // Snow banked right up against the outer lee of the summit stone terrace
    soft([[x - rim + 1, top + 6], [x - 14, top + 10], [x - 2, top + 12], [x - 8, top + 17], [x - 22, top + 14]], "#f6f5f0"),
    // Deep recessed crater pit glowing faintly far below from Muspel's fire (no outer lava)
    soft([[x - rim + 5, top + 1], [x - 10, top - 4], [x + 10, top - 4], [x + rim - 5, top + 1], [x + 10, top + 6], [x - 10, top + 6]], "#4b181a"),
    soft([[x - rim + 10, top + 1.5], [x - 6, top - 1.8], [x + 6, top - 1.8], [x + rim - 10, top + 1.5], [x + 6, top + 4.2], [x - 6, top + 4.2]], "#bf4424"),
    soft([[x - 7, top + 1.5], [x, top - 0.5], [x + 7, top + 1.5], [x, top + 3.2]], "#eba042"),
  );
}

module.exports = { peak, sky, sunrise, mice, smoke, volcano, FIRE };
