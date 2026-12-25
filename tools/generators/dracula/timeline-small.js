// Small people, horses and wagons, all to the measure of the boxes: a grown man is 21 units high, a
// horse 20 at the shoulder. They have the hair and the clothes of cast.js, in a few plain planes.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { WHO } = require("./cast");
const { mix, lightOf, lit, dim } = require("./cast-light");
const { f, flat, line, many, box } = require("./castle-stone");
const { group, times, place } = K;

// ---- people ----
// Points of a man 100 high, looking right: hands and feet are [far, near].
const POSE = {
  stand: { chest: [0, -82], hip: [0, -48], feet: [[8, 0], [-6, 0]], hands: [[14, -46], [6, -44]] },
  walk: { chest: [5, -81], hip: [0, -48], feet: [[19, 0], [-17, 0]], hands: [[-10, -50], [20, -54]] },
  strike: { chest: [4, -79], hip: [0, -46], feet: [[18, 0], [-14, 0]], hands: [[26, -112], [14, -118]] },
  lantern: { chest: [2, -82], hip: [0, -48], feet: [[8, 0], [-7, 0]], hands: [[26, -72], [4, -46]] },
  tied: { chest: [7, -76], hip: [-2, -45], feet: [[4, 0], [-10, 0]], hands: [[24, -60], [24, -56]] },
  pole: { chest: [8, -79], hip: [0, -46], feet: [[14, 0], [-14, 0]], hands: [[26, -84], [18, -58]] },
  sit: { chest: [-2, -56], hip: [-2, -22], feet: [[24, 0], [20, 0]], hands: [[26, -40], [20, -36]] },
  ride: { chest: [4, -58], hip: [0, -24], feet: [[10, 14], [6, 14]], hands: [[26, -40], [22, -38]] },
  aim: { chest: [2, -80], hip: [0, -47], feet: [[14, 0], [-12, 0]], hands: [[30, -78], [14, -76]] },
  leap: { chest: [26, -88], hip: [-4, -70], feet: [[-30, -62], [-34, -46]], hands: [[60, -104], [56, -82]] },
  point: { chest: [2, -82], hip: [0, -48], feet: [[8, 0], [-7, 0]], hands: [[36, -80], [4, -46]] },
};
function man(who, { state, x = 0, y = 0, h = 21, pose = "stand", flip = false, light = "moon", from = [-1, -0.7], hat, coat, legs, wide = 1, extra } = {}) {
  const w = WHO[who], k = { ...w.all, ...(w[state || Object.keys(w)[1]] || {}) }, l = lightOf(light, [flip ? -from[0] : from[0], from[1]]), p = POSE[pose], front = l.from[0] > 0, on = (t, q) => (k.hole ? "#07080c" : lit(t, l, q)), off = (t, q) => (k.hole ? "#07080c" : dim(t, l, q));
  const top = coat || k.top, hose = legs || (k.hose === "bare" ? k.top : k.hose) || k.skirt, skirt = k.wear === "dress" || k.wear === "loose", long = k.long > 0.5, [c, b] = [p.chest, p.hip], neck = [c[0] + 1, c[1] - 1], head = [neck[0] + 2, neck[1] - 10], skin = k.skin[0], hair = k.hair, face = k.hole ? lit(skin, l, 0.4) : on(skin, 0.7), B = (t) => t * wide;
  const knee = (a, z, d) => [(a[0] + z[0]) / 2 + d, (a[1] + z[1]) / 2], limb = (a, z, d, w0, t) => f(P.limb([a, knee(a, z, d), z], [w0, w0 * 0.8, w0 * 0.62]), t);
  const art = group(
    limb([c[0] + 5, c[1] + 6], p.hands[0], -3, 9, off(top)), skirt ? null : [limb([b[0] + 3, b[1]], p.feet[0], 3, 12, off(hose)), limb([b[0] - 3, b[1]], p.feet[1], 3, 12, on(hose, 0.7)), many(p.feet.map(([a, z]) => [[a - 4, z - 4], [a + 4, z - 4], [a + 10, z], [a - 5, z]]), off(k.boots || k.shoe || "#17161a"))],
    skirt ? [f([[b[0] - 8, b[1]], [b[0] + 8, b[1]], [b[0] + 15, b[1] * 0.4], [b[0] + 19, 0], [b[0] - 21, 0], [b[0] - 14, b[1] * 0.4]], off(k.skirt || top)), f(front ? [[b[0] + 2, b[1]], [b[0] + 8, b[1]], [b[0] + 15, b[1] * 0.4], [b[0] + 19, 0], [b[0] + 4, 0]] : [[b[0] - 8, b[1]], [b[0] - 2, b[1]], [b[0] - 5, 0], [b[0] - 21, 0], [b[0] - 14, b[1] * 0.4]], on(k.skirt || top))] : null,
    f([[c[0] - B(11), c[1] + 3], [c[0] + B(10), c[1] + 2], [c[0] + B(12), c[1] + 16], [b[0] + B(8), b[1] + (long ? 34 : 6)], [b[0] - B(9), b[1] + (long ? 34 : 6)], [c[0] - B(12), c[1] + 18]], off(top)),
    f(front ? [[c[0] + 3, c[1] + 2], [c[0] + B(10), c[1] + 2], [c[0] + B(12), c[1] + 16], [b[0] + B(8), b[1] + (long ? 34 : 6)], [b[0] + 2, b[1] + (long ? 34 : 6)]] : [[c[0] - B(11), c[1] + 3], [c[0] - 3, c[1] + 2], [b[0] - 3, b[1] + (long ? 34 : 6)], [b[0] - B(9), b[1] + (long ? 34 : 6)], [c[0] - B(12), c[1] + 18]], on(top)),
    limb([c[0] - 5, c[1] + 7], p.hands[1], -4, 10, on(top, 0.8)), many(p.hands.map(([a, z]) => P.diamond(a, z, 3.4)), skin),
    f([[head[0] - 7, head[1] - 4], [head[0] - 2, head[1] - 10], [head[0] + 5, head[1] - 8], [head[0] + 7, head[1] - 1], [head[0] + 9.6, head[1] + 1.4], [head[0] + 7, head[1] + 3.4], [head[0] + 5, head[1] + 8], [head[0] - 1, head[1] + 9.6], [head[0] - 5, head[1] + 5]], front ? face : skin),
    f([[head[0] + 6, head[1] - 7.6], [head[0] + 1, head[1] - 12.4], [head[0] - 6, head[1] - 10], [head[0] - 9.4, head[1] - 3], [head[0] - 8, head[1] + (skirt || k.style === "long" || k.style === "count" ? 13 : 5)], [head[0] - 3.4, head[1] + 5], [head[0] - 3, head[1] - 2], [head[0] + 2, head[1] - 5]], hair),
    k.beard && f(k.beard === "moustache" || k.beard === "drooping" ? [[head[0] + 2, head[1] + 3], [head[0] + 8, head[1] + 3.6], [head[0] + 5, head[1] + 7]] : [[head[0] - 1, head[1] + 4], [head[0] + 8, head[1] + 4], [head[0] + 5, head[1] + 15]], hair),
    (hat || k.hat) && [flat([[head[0] - 13, head[1] - 7], [head[0] + 14, head[1] - 9], [head[0] + 13, head[1] - 6], [head[0] - 12, head[1] - 4]], hat || "#1b1a1f"), flat([[head[0] - 7, head[1] - 6], [head[0] - 5, head[1] - 17], [head[0] + 6, head[1] - 18], [head[0] + 7, head[1] - 8]], hat || "#1b1a1f")],
    extra && extra(p),
  );
  return place(art, x, y, { scale: h / 104, flip });
}
// What a small hand holds, in the frame of the man of 100.
const HAVE = {
  lantern: (p) => { const [a, b] = p.hands[0]; return group([24, 14].map((r) => P.glow(P.circle(a + 2, b + 9, r, 12), "#ffcf7a")), line([[a, b], [a + 2, b + 4]], 1.6, "#2f1b12", [1, 1]), flat([[a - 2, b + 4], [a + 6, b + 4], [a + 7, b + 15], [a - 3, b + 15]], "#ffe9b4")); },
  shovel: (p) => { const [a, b] = p.hands[0], [c, d] = p.hands[1]; return group(line([[c - 18, d - 4], [a + 26, b + 2]], 3.4, "#7a5434", [1, 1]), f([[a + 24, b - 6], [a + 42, b - 5], [a + 50, b + 3], [a + 40, b + 10], [a + 24, b + 9]], "#c3ccd6")); },
  pole: (p) => { const [a, b] = p.hands[0], [c, d] = p.hands[1]; return line([[a + (a - c) * 1.4, b - (d - b) * 1.4], [c - (a - c) * 5, d + (d - b) * 3.2]], 3, "#86603c", [1, 1]); },
  staff: (p) => { const [a] = p.hands[0]; return line([[a + 1, -100], [a + 1, 0]], 3, "#86603c", [1, 1]); },
  rifle: (p) => { const [a, b] = p.hands[0]; return line([[a - 26, b + 5], [a + 30, b - 4]], 3.4, "#3b2a20", [1, 0.8]); },
  knife: (p) => { const [a, b] = p.hands[1]; return f([[a, b - 2], [a + 26, b - 16], [a + 34, b - 14], [a + 24, b - 6], [a + 2, b + 3]], "#f4f8fb"); },
  whip: (p) => { const [a, b] = p.hands[0]; return line([[a, b], [a + 40, b - 46], [a + 76, b - 30], [a + 96, b - 4]], 2, "#2b1c14", [1, 0.2]); },
};

// ---- horses ----
// 100 from chest to tail, looking right, feet at 0. gait: walk or gallop.
const LEGS = {
  walk: [[[36, -44], [40, -24], [36, 0]], [[-32, -46], [-40, -24], [-34, 0]], [[28, -42], [22, -22], [26, 0]], [[-38, -46], [-34, -24], [-46, 0]]],
  stand: [[[36, -44], [37, -22], [37, 0]], [[-32, -46], [-37, -24], [-33, 0]], [[29, -42], [29, -22], [29, 0]], [[-38, -46], [-44, -24], [-42, 0]]],
  gallop: [[[36, -46], [62, -40], [76, -22]], [[-32, -48], [-60, -34], [-78, -16]], [[30, -44], [50, -26], [40, -8]], [[-38, -48], [-50, -26], [-70, -4]]],
};
function horse({ x = 0, y = 0, tall = 20, flip = false, gait = "walk", tint = "#3a2c25", glint = "#8a7464", snowy, back } = {}) {
  const legs = LEGS[gait], far = mix(tint, "#05070b", 0.45), run = gait === "gallop", dy = run ? -4 : 0;
  const body = [[-46, -66], [-30, -74], [-6, -70], [16, -74], [30, -84], [42, -104], [50, -112], [55, -121], [57, -111], [66, -106], [80, -88], [78, -82], [70, -84], [60, -92], [54, -82], [50, -62], [42, -46], [24, -40], [-4, -40], [-28, -42], [-44, -50]];
  return place(group(
    legs.slice(0, 2).map((g) => P.pen(g.map(([a, b]) => [a, b + dy * 0.5]), 9, { tint: far, press: [1, 0.7] })), back,
    P.pen(run ? [[-44, -66], [-66, -70], [-90, -58]] : [[-44, -66], [-54, -50], [-54, -22]], 9, { tint: far, press: [0.8, 0.2] }),
    f(body.map(([a, b]) => [a, b + dy]), tint), legs.slice(2).map((g) => P.pen(g.map(([a, b]) => [a, b + dy * 0.5]), 9.6, { tint, press: [1, 0.7] })),
    line([[-44, -67 + dy], [-30, -74 + dy], [-6, -70 + dy], [16, -74 + dy], [30, -84 + dy], [42, -104 + dy]], 4, glint, [0.3, 0.4]), line([[28, -80 + dy], [38, -100 + dy], [49, -112 + dy]], 8, far, [0.8, 0.6]),
  ), x, y, { scale: tall / 74, flip });
}
// The same in one plain piece, for teams and for riders.
const NAG = {
  walk: [[-46, -64], [-30, -73], [-6, -70], [16, -74], [30, -84], [44, -106], [54, -120], [60, -108], [80, -88], [76, -81], [60, -90], [52, -66], [44, -46], [40, -24], [38, 0], [30, 0], [31, -24], [28, -41], [-26, -42], [-32, -24], [-30, 0], [-38, 0], [-42, -24], [-46, -46], [-50, -26], [-56, -24]],
  gallop: [[-46, -68], [-30, -78], [-6, -74], [16, -78], [30, -88], [46, -108], [57, -122], [62, -110], [82, -92], [78, -85], [61, -94], [52, -68], [64, -44], [78, -26], [70, -22], [54, -40], [44, -48], [50, -30], [38, -8], [31, -12], [41, -30], [28, -45], [-24, -46], [-46, -30], [-74, -4], [-79, -10], [-56, -34], [-64, -26], [-84, -16], [-86, -22], [-62, -38], [-46, -52], [-66, -66], [-92, -60], [-70, -74]],
};
const nag = (x, y, tall = 20, { flip = false, gait = "walk", turn = 0 } = {}) => { const k = tall / 74, a = (turn * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return NAG[gait].map(([p, q]) => { const u = (flip ? -p : p) * k, v = q * k; return [x + u * c - v * s, y + u * s + v * c]; }); };
// The line of light along its back.
const spine = (x, y, tall = 20, { flip = false, gait = "walk" } = {}) => { const k = tall / 74, d = gait === "walk" ? 0 : -4; return [[-44, -65], [-30, -74], [-6, -71], [16, -75], [30, -85], [44, -106], [30, -80], [16, -69], [-6, -65], [-30, -67]].map(([p, q]) => [x + (flip ? -p : p) * k, y + (q + d) * k]); };
// A rider: the man sits in the saddle, his near leg over the horse.
const rider = (who, { x, y, flip, gait = "gallop", tint, glint, tall = 20, h = 21, light, from, ...o } = {}) => { const up = tall * 0.98; return group(flat(nag(x, y, tall, { flip, gait }), tint), flat(spine(x, y, tall, { flip, gait }), glint), man(who, { pose: "ride", x: x + (flip ? 1 : -1) * tall * 0.06, y: y - up + h * 0.24, h, flip, light, from, ...o })); };

// ---- wagons ----
const wheel = (x, y, r, tint = "#2b211b", glint = "#93a5b8") => group(P.pen([...P.circle(x, y, r, 14), P.circle(x, y, r, 14)[0]], r * 0.24, { tint, press: [1, 1] }), many(times(4, (i) => { const a = (Math.PI * i) / 4, c = Math.cos(a) * r, s = Math.sin(a) * r; return [[x - c - s * 0.06, y - s + c * 0.06], [x + c - s * 0.06, y + s + c * 0.06], [x + c + s * 0.06, y + s - c * 0.06], [x - c + s * 0.06, y - s - c * 0.06]]; }), tint), line(K.arc(x, y, r, r, 200, 300, 5), r * 0.16, glint, [0.6, 0.6]));
// The leiter-wagon: "a long leiter-wagon", with ladders for sides (Ch. 1, 4, 27). It is 66 long and
// goes to the left; what it carries is drawn behind its ladder.
function wagon({ x, y, load, flip = false, turn = 0, tint = "#5a4331", glint = "#a98d6c" } = {}) {
  const rungs = times(12, (i) => { const a = -32 + i * 5.8, s = a / 33; return [[a, -9], [a + 0.9, -9], [a + 0.9 + s * 3, -18], [a + s * 3, -18]]; });
  return place(group(wheel(-22, -5.6, 5.6, mix(tint, "#05070b", 0.5)), load, flat([[-36, -10], [36, -10], [36, -7.4], [-36, -7.4]], tint), many(rungs, tint), line([[-38, -18.4], [0, -17.6], [38, -18.4]], 1.5, glint, [1, 1]), wheel(-21, -5.6, 5.6), wheel(22, -6.4, 6.4), line([[-36, -8], [-52, -9]], 1.6, tint, [1, 1])), x, y, { flip, turn });
}

module.exports = { man, HAVE, horse, nag, spine, rider, wheel, wagon, POSE };
