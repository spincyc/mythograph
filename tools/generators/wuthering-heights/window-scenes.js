// The other eleven windows. Each is seen from inside, so that whoever is outside is blue and whoever is
// inside is red with the fire. On the left are the windows of the Grange, in the middle the lattice of the oak
// bed on two more nights, on the right the windows of the Heights.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const C = require("./cast");
const { child } = require("./cast-child");
const { tinted, f, l } = require("./cast-room");
const { figure, pipe, shoe } = require("./window-small");
const { group, times, dice, box } = K;
const { mix } = C;

const NIGHT = { deep: "#0f1922", dark: "#182733", mid: "#223747", light: "#34526a", pale: "#5f819a", snow: "#dfe9ee" };
const ROOM = { dark: "#8f2618", mid: "#b8351f", light: "#dc5530", hot: "#f58a2c", gold: "#ffc25a" };
const clip = (part, x0, y0, x1, y1) => C.within(part, [x0, y0, x1, y1]);
const snow = (n, seed, [x0, y0, x1, y1], big = 3, slant = 0.4) => { const rnd = dice(seed); return group(times(n, () => { const x = rnd(x0, x1), y = rnd(y0, y1), r = rnd(1.1, big); return f([[x - r * 1.6, y + r * slant], [x, y - r], [x + r * 1.7, y - r * slant], [x, y + r]], r > big * 0.6 ? "#ffffff" : "#b9cad6"); })); };
const bust = (who, o) => C.bust(who, o);
const out = (part, much = 0.34, to = "#2b4d6b") => tinted(part, to, much);
const lit = (part, much = 0.2, to = "#e2682a") => tinted(part, to, much);

// ---- the Grange ----
// Two children on the ledge before the crimson room, with the curtains half closed (Ch. 6, ¶7).
function children(x0, x1, y0, y1) {
  const m = (x0 + x1) / 2;
  const drape = (s) => { const at = (pts) => pts.map(([u, v]) => [s > 0 ? x0 + u : x1 - u, y0 + v]), h = y1 - y0; return group(f(at([[0, 0], [104, 0], [92, 60], [64, 130], [44, 176], [52, h], [0, h]]), "#b3261c"), f(at([[78, 0], [104, 0], [92, 60], [64, 130], [44, 176], [38, 170], [58, 116], [76, 52]]), "#ee5a38"), f(at([[22, 0], [44, 0], [34, 100], [24, 180], [28, h], [12, h], [12, 160]]), "#7a1410"), f(at([[54, 0], [66, 0], [52, 90], [36, 160], [32, 150], [46, 80]]), "#7a1410"), f(at([[0, 168], [46, 172], [50, 184], [0, 182]]), ROOM.gold)); };
  const drop = (x, y, n) => group(l([[x, y0], [x, y]], 1.6, "#d8e2e6"), times(n, (i) => f([[x, y + i * 11], [x + 3.6, y + 6 + i * 11], [x, y + 12 + i * 11], [x - 3.6, y + 6 + i * 11]], i % 2 ? "#ffffff" : "#ffd48a")));
  const bars = [[[m, y0], [m, y1]], [[x0, y0 + 74], [x1, y0 + 74]]].map((p) => group(l(p, 5, "#ffd9a0"), l(p.map(([a, b]) => [a + 1.6, b + 1.6]), 1.8, "#a34f22")));
  return group(f(box(x0, y0, x1 - x0, y1 - y0), NIGHT.dark), f([[x0, y0 + 120], [m, y0 + 96], [x1, y0 + 130], [x1, y1], [x0, y1]], NIGHT.mid), f([[x0, y1], [x0, y0 + 190], [m - 30, y0 + 176], [x1, y0 + 196], [x1, y1]], NIGHT.light), l([[m + 4, y0 + 120], [m + 20, y0 + 60], [m + 60, y0 + 20]], 5, NIGHT.deep, [1, 0.3]), l([[m + 18, y0 + 70], [m - 10, y0 + 30]], 3, NIGHT.deep, [1, 0.3]),
    clip(out(child("heathcliff", { state: "boy", x: m - 72, y: y1 - 16, scale: 1.14, head: 3, much: 0.7, change: { mouth: "smile", frown: false, brow: "even" } }), 0.26), x0, y0, x1, y1), clip(out(child("catherine-earnshaw", { state: "child", x: m + 74, y: y1 - 14, scale: 1.12, flip: true, head: 3, much: 0.7 }), 0.26), x0, y0, x1, y1), bars,
    drape(1), drape(-1), drop(m - 26, y0 + 8, 2), drop(m - 13, y0 + 16, 3), drop(m, y0 + 22, 4), drop(m + 13, y0 + 16, 3), drop(m + 26, y0 + 8, 2));
}
// They hold on to the ledge, which is the lead of the window itself.
function fists(m, y) {
  const fist = (x, dy, t) => group([0, 1, 2, 3].map((i) => { const a = x + i * 8.6, b = y + dy + [1.4, -1, -0.6, 1.8][i]; return group(f(P.limb([[a, b - 7], [a + 0.4, b + 1], [a, b + 8]], [8.2, 8.8, 7.2], { cap: true }), t[0]), f(P.limb([[a - 0.8, b - 6.4], [a - 0.4, b + 1], [a - 0.6, b + 6.4]], [5, 5.6, 4.6], { cap: true }), t[1]), f(P.ellipse(a - 0.4, b + 5, 2.1, 2.5, 7), t[2])); }));
  const his = ["#4b3a35", "#7c5d4f", "#94766a"], her = ["#7f929d", "#c6d1d5", "#e9eff1"];
  return group(fist(m - 128, -3, his), fist(m - 54, 0, his), fist(m + 22, 0, her), fist(m + 96, -3, her));
}
// A tall man by the porch, the moon over the wall of the court, and nobody has lit a candle upstairs (Ch. 10, ¶13–18).
function stranger(x0, x1, y0, y1) {
  const g = y1 - 14, wall = x0 + 176, pane = (x, seed) => { const rnd = dice(seed), [w, h] = [50, 70], out = [f(box(x, y0 + 46, w, h), "#5f819a"), f(box(x + 3, y0 + 49, w - 6, h - 6), "#22384a")]; for (let j = 0; j < 5; j++) for (let i = 0; i < 4 - (j % 2); i++) { const [a, b] = [x + 10 + i * 10 + (j % 2) * 5, y0 + 57 + j * 12]; out.push(f([[a, b - 6.6], [a + 4.4, b], [a, b + 6.6], [a - 4.4, b]], ["#ffffff", "#8fb0c4", "#4d6f88", "#dfe9ee", "#34526a"][Math.floor(rnd(0, 4.99))])); } return group(out); };
  return group(f(box(x0, y0, x1 - x0, y1 - y0), "#31526c"), f(P.circle(x0 + 82, y0 + 66, 27, 26), "#7f9fb5"), f(P.circle(x0 + 82, y0 + 66, 18, 26), "#ffffff"), f([[x0, y0 + 84], [wall, y0 + 78], [wall, y1], [x0, y1]], NIGHT.dark), l([[x0, y0 + 84], [wall, y0 + 78]], 5, "#c6d8e2"), P.strokes([[x0 + 10, y0 + 104, x0 + 50], [x0 + 70, y0 + 116, x0 + 112], [x0 + 24, y0 + 130, x0 + 62]].map(([a, b, c]) => [[a, b], [c, b - 1]]), 2, "#34526a"), f([[x0, g - 8], [wall + 90, g - 12], [x1, g - 6], [x1, y1], [x0, y1]], "#5f819a"),
    f(box(wall, y0, x1 - wall, g - y0 - 8), "#1f3344"), f([[wall - 12, y0 + 62], [wall + 42, y0 + 36], [wall + 98, y0 + 62]], "#4a6b84"), f(box(wall, y0 + 62, 9, g - y0 - 68), "#7f9fb5"), f(box(wall + 78, y0 + 62, 9, g - y0 - 68), "#7f9fb5"), f(box(wall + 12, y0 + 64, 62, g - y0 - 72), NIGHT.deep), pane(wall + 102, 3), pane(wall + 154, 12),
    f(box(wall + 13, g - 52, 4, 13), "#8fb0c4"), l([[wall + 14, g - 47], [wall + 21, g - 46]], 2.2, "#dfe9ee"), out(figure("heathcliff", { state: "returned", at: [x0 + 160, g], scale: 0.94, neck: [3, -78], head: -6, rim: { side: -1, tint: "#dfe9ee" }, hands: [[31, -50], [-7, -45]] }, [{ does: "pinch", aim: 4, size: 1.1 }, { does: "rest", aim: 84, size: 1.1 }]), 0.12));
}
// A night without a moon. She has torn the pillow, and she leans out and sees a candle where nobody could (Ch. 12, ¶12–42).
function leaning(x0, x1, y0, y1) {
  const edge = x0 + 104, feather = (x, y, t, s) => K.place(group(f([[-13, 0], [-5, -5], [8, -4], [15, 0], [6, 4], [-5, 4]], "#fff3e0"), l([[-15, 0], [14, 0]], 1.2, "#c98a5c")), x, y, { turn: t, scale: s });
  return group(f(box(x0, y0, x1 - x0, y1 - y0), ROOM.dark), f([[x0, y0], [edge - 26, y0], [edge - 14, y1], [x0, y1]], ROOM.mid), f([[x0, y0 + 70], [x0 + 50, y0 + 60], [x0 + 58, y1], [x0, y1]], ROOM.light), f([[edge, y0], [x1, y0], [x1, y1 - 22], [edge, y1 - 22]], NIGHT.deep), f([[edge, y1 - 60], [x1, y1 - 74], [x1, y1 - 22], [edge, y1 - 22]], NIGHT.dark), f([[edge - 6, y0], [edge + 3, y0], [edge + 3, y1], [edge - 6, y1]], "#ffb866"),
    figure("catherine-earnshaw", { state: "bed", at: [x0 + 62, y1 + 24], scale: 1.46, hip: [-6, -48], neck: [18, -76], feet: [[-10, 0], [-22, 0]], hands: [[52, -62], [29, -50]], hem: [[6, -40], [4, 4], [-34, 4], [-20, -48]], elbows: [1, 1], tilt: 16, head: -4, shade: "#e2682a", dim: 0.12, face: 0.06 }, [{ does: "open", aim: -6 }, { does: "over", aim: 82 }]),
    f([[edge + 2, y1 - 26], [x1, y1 - 26], [x1, y1], [edge + 2, y1]], "#c8602e"), [[18, 60, 20, 0.9], [30, 92, -40, 0.7], [14, 128, 30, 0.8], [118, 56, -24, 0.8], [146, 84, 36, 0.7], [166, 118, -12, 0.8], [122, 150, 24, 0.7], [44, 152, -30, 0.7], [188, 66, 10, 0.55]].map(([a, b, t, k]) => feather(x0 + a, y0 + b, t, k)));
}
// The coffin under its flowers, Nelly's hand on the window, and somebody in the dark who has waited (Ch. 16, ¶19).
function coffin(x0, x1, y0, y1) {
  const rnd = dice(8), top = y1 - 34, flower = (x, y, r, t) => group(times(5, (i) => { const [a, b] = P.polar(x, y, r, i * 72); return f(P.circle(a, b, r * 0.72, 6), t); }), f(P.circle(x, y, r * 0.55, 6), "#ffb233"));
  const w0 = x0 + 66, w1 = x1 - 12;
  return group(f(box(x0, y0, x1 - x0, y1 - y0), ROOM.dark), f([[x0, y0], [x0 + 40, y0], [x0 + 60, y1], [x0, y1]], ROOM.mid), f(box(w0, y0, w1 - w0, top - y0 - 6), NIGHT.dark), f([[w0, y0 + 50], [w1, y0 + 34], [w1, top - 6], [w0, top - 6]], NIGHT.mid),
    clip(out(bust("heathcliff", { state: "returned", x: w0 + 56, y: top + 20, scale: 0.56, flip: true }), 0.5, "#1d3547"), w0, y0, w1, top - 6), l([[w0 + 45, y0], [w0 + 45, top - 6]], 3.6, "#ffb866"), l([[w0, y0 + 56], [w1, y0 + 56]], 3.6, "#ffb866"), l([[w0, y0], [w0, top - 6]], 6, "#ffb866"), l([[w1, y0], [w1, top - 6]], 6, "#ffb866"),
    figure("nelly-dean", { state: "young", at: [x0 + 36, y1 + 14], scale: 1.12, hands: [[27, -62], [26, -86]], elbows: [1, -1], dim: 0.12, shade: "#e2682a", face: 0.08 }, [{ does: "over", aim: 80 }, { does: "over", aim: 88 }]),
    f([[x0 + 20, top], [x1 - 14, top], [x1, top + 12], [x1, y1], [x0 + 8, y1], [x0 + 6, top + 12]], "#3a1a12"), f([[x0 + 22, top], [x1 - 14, top], [x1, top + 10], [x0 + 8, top + 10]], "#f6e6cf"), times(12, (i) => flower(x0 + 24 + i * 11.6 + rnd(-3, 3), top + rnd(-5, 4), rnd(3.4, 5), ["#ffffff", "#ffd48a", "#f2a0a0", "#c9d6ea"][i % 4])), times(8, (i) => l([[x0 + 28 + i * 17, top + 4], [x0 + 36 + i * 17, top - 9]], 2.6, "#6f8a4a", [1, 0.2])));
}
// Golden rocks when everything else is in shadow (Ch. 18, ¶3–13).
function nursery(x0, x1, y0, y1) {
  return group(f(box(x0, y0, x1 - x0, y1 - y0), "#4d728c"), f([[x0, y0 + 60], [x1, y0 + 44], [x1, y1], [x0, y1]], "#8fb0c4"), f([[x0 + 50, y0 + 84], [x0 + 74, y0 + 56], [x0 + 88, y0 + 34], [x0 + 104, y0 + 26], [x0 + 118, y0 + 38], [x0 + 134, y0 + 46], [x1, y0 + 78], [x1, y0 + 96]], "#ffb233"), f([[x0 + 96, y0 + 40], [x0 + 104, y0 + 26], [x0 + 118, y0 + 38], [x0 + 122, y0 + 74], [x0 + 100, y0 + 80]], "#ffd873"), f([[x0 + 118, y0 + 40], [x0 + 134, y0 + 46], [x1, y0 + 78], [x1, y0 + 92], [x0 + 124, y0 + 78]], "#c8752f"), f([[x0, y0 + 88], [x0 + 60, y0 + 76], [x1, y0 + 92], [x1, y1], [x0, y1]], "#2e4a60"), f([[x0, y0 + 112], [x0 + 80, y0 + 98], [x1, y0 + 116], [x1, y1], [x0, y1]], "#1f3445"),
    l([[x0 + 74, y0], [x0 + 74, y1]], 4.4, "#ffb866"), l([[x0, y0 + 58], [x1, y0 + 58]], 4.4, "#ffb866"),
    f([[x0, y0], [x0 + 32, y0], [x0 + 28, y1], [x0, y1]], ROOM.light), l([[x0 + 31, y0], [x0 + 27, y1]], 4.4, "#ffb866"), f([[x0, y1 - 20], [x1, y1 - 16], [x1, y1], [x0, y1]], ROOM.mid), l([[x0, y1 - 20], [x1, y1 - 16]], 4, "#ffb866"),
    figure("cathy-linton", { state: "child", at: [x0 + 52, y1 + 34], scale: 1.36, hip: [0, -38], neck: [1, -66], hands: [[25, -69], [-8, -36]], change: { hat: null, age: 1, noseSize: 0.66 }, head: -10, dim: 0.14, shade: "#e2682a", face: 0.06 }, [{ does: "point", aim: -48, size: 1.2 }, { does: "rest", aim: 86, size: 1.1 }]));
}
// Home by the drawing-room window, with snow on her shoes (Ch. 24, ¶9).
function climbing(x0, x1, y0, y1) {
  const w0 = x0 + 74;
  return group(f(box(x0, y0, x1 - x0, y1 - y0), ROOM.dark), f([[x0, y0 + 30], [x0 + 44, y0 + 20], [x0 + 60, y1], [x0, y1]], ROOM.mid), f(box(w0, y0, x1 - w0, y1 - y0 - 22), "#2b4a63"), f([[w0, y0 + 84], [w0 + 60, y0 + 76], [x1, y0 + 88], [x1, y1 - 22], [w0, y1 - 22]], "#c6d8e2"), f(P.circle(x1 - 34, y0 + 46, 15, 26), "#ffffff"), times(5, (i) => l([[w0 + 8 + i * 22, y0 + 82], [w0 + 10 + i * 22, y0 + 58 - (i % 2) * 8]], 3.4, NIGHT.deep, [1, 0.4])), f([[w0 - 6, y0], [w0 + 2, y0], [w0 + 2, y1], [w0 - 6, y1]], "#ffb866"),
    f([[w0 - 6, y1 - 28], [x1, y1 - 28], [x1, y1 - 20], [w0 - 6, y1 - 20]], "#ffd9a0"), f([[w0 - 6, y1 - 20], [x1, y1 - 20], [x1, y1], [w0 - 6, y1]], "#a34f22"),
    // she sits on the sill, and one knee is over it already
    l([[w0 - 5, y1 - 32], [w0 - 9, y1 - 18]], 7, "#e6dcc8"), shoe(w0 - 13, y1 - 11),
    figure("cathy-linton", { state: "child", at: [w0 + 30, y1 - 2], scale: 1.0, flip: true, hip: [2, -38], neck: [9, -76], feet: [[14, -34], [10, -34]], hands: [[31, -64], [-17, -34]], elbows: [1, 1], hem: [[11, -44], [30, -51], [39, -48], [43, -26], [32, -22], [26, -33], [8, -26], [-16, -26], [-8, -42]], change: { age: 0.2, noseSize: 0.84, wear: { gown: { tint: "#54708a", w: 0.86, neck: "high" }, cloak: { tint: "#7a4a3a", w: 0.84 } } }, dim: 0.1, shade: "#5f819a", face: 0 }, [{ does: "over", aim: 84, size: 1.1 }, { does: "rest", aim: 70, size: 1.1 }]), snow(7, 4, [x0 + 30, y1 - 17, x0 + 48, y1 - 12], 2));
}
// ---- the lattice of the oak bed, on two other nights ----
// Out by her mother's window, and down by the fir-tree (Ch. 28, ¶38).
function escape(x0, x1, y0, y1) {
  const t = x1 - 52, bough = (y, k) => group(l([[t, y], [t - 40, y + 5], [t - 78 * k, y + 20]], 6, "#0a1218", [1, 0.3]), times(7, (i) => l([[t - 8 - i * 10 * k, y + 1 + i * 2.6], [t - 14 - i * 10 * k, y + 18 + i * 2.2]], 5.4, i % 3 ? "#0a1218" : "#16303a", [1, 0.2])), l([[t, y - 2], [x1, y + 8]], 6, "#0a1218", [1, 0.5]), times(3, (i) => l([[t + 10 + i * 10, y + 2 + i * 2], [t + 14 + i * 10, y + 18 + i * 2]], 5.4, "#0a1218", [1, 0.2])));
  return group(f(box(x0, y0, x1 - x0, y1 - y0), "#3b5f79"), f([[x0, y0 + 96], [x1, y0 + 76], [x1, y1], [x0, y1]], "#7f9fb5"), f([[x0, y0 + 124], [x1, y0 + 110], [x1, y1], [x0, y1]], "#2e4a60"), f([[t - 8, y0], [t + 6, y0], [t + 10, y1], [t - 12, y1]], "#0f1a20"), l([[t - 6, y0], [t - 9, y1]], 2.4, "#34526a"), bough(y0 + 24, 1), bough(y0 + 52, 0.7),
    figure("cathy-linton", { at: [x0 + 94, y1 - 8], scale: 1.12, hip: [-4, -46], neck: [6, -76], feet: [[24, -4], [-14, -6]], hands: [[27, -95], [30, -62]], elbows: [1, 1], hem: [[8, -46], [28, -18], [20, -4], [-16, -4], [-20, -20], [-14, -46]], head: 4, shade: "#3b5f79", dim: 0.24, face: 0.1 }, [{ does: "over", aim: -6, size: 1.1 }, { does: "over", aim: 84, size: 1.1 }]), bough(y0 + 112, 0.5),
    f([[x0, y1 - 26], [x0 + 88, y1 - 22], [x0 + 88, y1], [x0, y1]], "#c8602e"), l([[x0, y1 - 26], [x0 + 88, y1 - 22]], 4, "#ffb866"), f([[x0, y0], [x0 + 46, y0], [x0 + 40, y1], [x0, y1]], "#8a2a18"), l([[x0 + 45, y0], [x0 + 39, y1]], 5, "#ffb866"));
}
// The rain drives straight in on a face that seems to smile (Ch. 34, ¶64–66).
function rain(x0, x1, y0, y1) {
  const rnd = dice(33), pole = (a, b) => l([a, b], 4.4, "#0c1015"), thin = (a, b) => l([a, b], 2.4, "#0c1015"), w = x1 - 58;
  return group(f(box(x0, y0, x1 - x0, y1 - y0), "#3b5f79"), f([[x0, y0], [x1, y0], [x1, y0 + 50], [x0, y0 + 84]], "#263f54"), f([[x0, y1 - 62], [x1, y1 - 70], [x1, y1], [x0, y1]], "#7a2413"), l([[x0, y1 - 62], [x1, y1 - 70]], 5, "#ffb866"), f([[x0, y1 - 26], [x0 + 70, y1 - 34], [x1, y1 - 30], [x1, y1], [x0, y1]], "#f3cf9c"), f([[x0, y1 - 10], [x1, y1 - 14], [x1, y1], [x0, y1]], "#c98a5c"),
    group(f([[w, y0 + 8], [x1 - 14, y0 + 30], [x1 - 14, y1 - 84], [w, y1 - 68]], "#4d728c"), pole([w, y0 + 8], [w, y1 - 68]), pole([x1 - 14, y0 + 30], [x1 - 14, y1 - 84]), pole([w, y0 + 8], [x1 - 14, y0 + 30]), pole([w, y1 - 68], [x1 - 14, y1 - 84]), thin([w, y0 + 50], [x1 - 14, y0 + 6]), thin([w, y0 + 96], [x1 - 14, y0 + 40]), thin([w, y0 + 10], [x1 - 14, y0 + 78])),
    clip(bust("heathcliff", { state: "dead", x: x1 - 62, y: y1 - 26, scale: 0.94, turn: -78 }), x0, y0, x1, y1),
    // one hand rests on the sill, where the lattice grazes it
    f(P.limb([[x1 + 4, y1 - 50], [x1 - 22, y1 - 71]], [22, 15]), "#cfc7b6"), [0, 1, 2, 3].map((i) => f(P.limb([[x1 - 34 - i * 1.4, y1 - 76 + i * 3.6], [x1 - 51 - (i % 3), y1 - 77 + i * 4]], [5.6, 4.4], { cap: true }), i % 2 ? "#8a6f5f" : "#a98d7b")), f([[x1 - 40, y1 - 79], [x1 - 24, y1 - 81], [x1 - 18, y1 - 68], [x1 - 36, y1 - 62]], "#a98d7b"),
    times(34, () => { const x = rnd(x0, x1 - 4), y = rnd(y0, y1 - 46), k = rnd(14, 34); return l([[x + k * 0.36, y], [x, y + k]], 1.9, "#dfe9ee", [0.3, 1]); }));
}
// ---- the Heights ----
// The face at the broken casement, behind the iron bars (Ch. 17, ¶35–41).
function face(x0, x1, y0, y1) {
  const m = (x0 + x1) / 2 + 22, bar = (x) => group(l([[x, y0], [x, y1]], 13, "#0c1015"), l([[x - 3.6, y0], [x - 3.6, y1]], 2.6, "#f58a2c"));
  const shard = (pts) => group(f(pts, "#5f819a"), l([pts[0], pts[1]], 2, "#dfe9ee"));
  return group(f(box(x0, y0, x1 - x0, y1 - y0), NIGHT.dark), f([[x0, y0 + 80], [x1, y0 + 40], [x1, y1], [x0, y1]], NIGHT.mid), snow(40, 9, [x0, y0, x1, y1], 4, 1.2),
    clip(out(bust("heathcliff", { state: "snow", x: m, y: y1 + 2, scale: 1.62, flip: true, head: 2 }), 0.13, "#223c50"), x0, y0, x1, y1), snow(14, 19, [x0, y0, x1, y1], 5, 1.2), bar(x0 + 56), bar(x1 - 44),
    shard([[x0, y0], [x0 + 70, y0], [x0 + 26, y0 + 34], [x0, y0 + 74]]), shard([[x1, y0 + 10], [x1 - 44, y0], [x1 - 14, y0 + 44], [x1, y0 + 70]]), pistol(x0 - 30, y1 - 62));
}
// Hindley's pistol, with a spring knife fixed to the barrel (Ch. 13, ¶40).
const pistol = (x, y) => group(f(P.limb([[x - 6, y + 48], [x + 26, y + 26], [x + 44, y + 14]], [44, 36, 28]), "#6b3a20"), l([[x - 4, y + 32], [x + 40, y + 2]], 5, "#d98a4a"), f([[x + 34, y + 2], [x + 46, y - 6], [x + 62, y + 4], [x + 60, y + 22], [x + 42, y + 26]], "#e67e40"), f([[x + 48, y - 8], [x + 64, y - 16], [x + 122, y - 36], [x + 126, y - 28], [x + 70, y - 2], [x + 60, y + 16], [x + 50, y + 14]], "#2a1410"), l([[x + 62, y - 15], [x + 122, y - 35]], 3, "#f58a2c"), f([[x + 98, y - 18], [x + 162, y - 48], [x + 170, y - 50], [x + 164, y - 42], [x + 104, y - 12]], "#f3e4cf"), l([[x + 100, y - 17], [x + 166, y - 48]], 2, "#ffffff"), [0, 1, 2].map((i) => f(P.limb([[x + 58 - i * 2, y + 2 + i * 7], [x + 42 - i, y + 5 + i * 7]], [7.4, 7.4], { cap: true }), i ? "#e67e40" : "#ffb068")));
// Easter Monday: she draws pictures on the panes, and he looks into the grate and smokes (Ch. 32, ¶54).
// Three-and-twenty, with the shoulders of the farm.
const MAN = { age: 0, face: "strong", lid: 0.16, wear: { shirt: { vest: "#6a4a2c", w: 1.2 }, coat: { tint: "#e2d8c3", vest: "#6a4a2c", w: 1.4 } } };
function drawing(x0, x1, y0, y1) {
  const w1 = x0 + 160, mark = (pts, w = 2.8) => l(pts.map(([a, b]) => [x0 + a, y0 + b]), w, "#ffffff", [0.8, 0.8]);
  return group(f(box(x0, y0, x1 - x0, y1 - y0), ROOM.mid), f([[x1 - 70, y0 + 40], [x1, y0 + 20], [x1, y1], [x1 - 86, y1]], ROOM.light), f([[x1 - 46, y0 + 76], [x1, y0 + 60], [x1, y1], [x1 - 60, y1]], ROOM.hot), f([[x1 - 30, y0 + 104], [x1, y0 + 90], [x1, y1], [x1 - 40, y1]], ROOM.gold),
    f(box(x0, y0, w1 - x0, y1 - y0 - 24), "#8fb3c8"), f([[x0, y0 + 90], [x0 + 80, y0 + 74], [w1, y0 + 92], [w1, y1 - 24], [x0, y1 - 24]], "#5b88a3"), l([[x0 + 74, y0], [x0 + 74, y1 - 24]], 4, "#5a2412"), l([[x0, y0 + 84], [w1, y0 + 84]], 4, "#5a2412"), l([[w1, y0], [w1, y1]], 6, "#ffb866"), f(box(x0, y1 - 27, w1 - x0 + 4, 6), "#ffb866"),
    // a bird, a sun and two hills, drawn with a finger
    mark([[86, 44], [94, 33], [101, 43], [109, 32], [118, 42]]), mark([...P.circle(138, 34, 8, 12), P.circle(138, 34, 8, 12)[0], P.circle(138, 34, 8, 12)[1]], 2.4), mark([[88, 76], [100, 56], [111, 68], [126, 50], [150, 75]]),
    figure("cathy-linton", { state: "widow", at: [x0 + 42, y1 + 14], scale: 1.2, hands: [[25, -73], [12, -46]], elbows: [1, 1], head: 4, dim: 0.06, shade: "#e2682a", face: 0.04 }, [{ does: "point", aim: -20, size: 1.05 }, { does: "rest", aim: 50 }]),
    figure("hareton-earnshaw", { state: "farm", at: [x0 + 180, y1 + 8], scale: 1.24, long: 1.1, big: 0.235, change: MAN, pose: "sit", hands: [[25, -46], [11, -30]], head: 8, dim: 0.06, shade: "#e2682a", face: 0.03, rim: { side: 1, tint: "#ffc25a" } }, [{ does: "pinch", aim: -34, size: 1.1 }, { does: "rest", aim: 20, size: 1.1 }]), pipe([x0 + 184, y1 - 77], [x0 + 208, y1 - 57]));
}
// Doors and lattices open, a red fire, and a tenant outside who is sorry for himself (Ch. 32, ¶18–22).
// The open book on the sill: two leaves with their lines, the cover under them and the fold between.
const page = (x, y) => group(f([[x - 60, y + 2], [x - 48, y - 30], [x + 48, y - 30], [x + 60, y + 2]], "#5a2412"), [-1, 1].map((s) => group(f([[x, y - 1], [x + s * 26, y - 5], [x + s * 56, y - 1], [x + s * 45, y - 31], [x + s * 22, y - 35], [x, y - 31]], s < 0 ? "#fff6e0" : "#f3dcb0"), times(5, (i) => { const v = y - 27 + i * 4.8, a = 6 + i * 0.4, b = 40 + i * 2.1 - (i === 4 ? 16 : 0); return l([[x + s * a, v - 1.4], [x + s * (a + b) * 0.52, v - 3.2], [x + s * b, v]], 1.5, "#8a5a3c"); }))), l([[x, y - 31], [x, y - 1]], 2, "#a8683a"));
function evening(x0, x1, y0, y1) {
  const w1 = x0 + 150, sky = [[x0, y0], [w1, y0], [w1, y1 - 26], [x0, y1 - 26]];
  return group(f(box(x0, y0, x1 - x0, y1 - y0), ROOM.mid), f([[x0 + 170, y0 + 50], [x1, y0 + 10], [x1, y1], [x0 + 150, y1]], ROOM.light), f([[x0 + 240, y0 + 70], [x1, y0 + 40], [x1, y1], [x0 + 210, y1]], ROOM.hot), f([[x0 + 290, y0 + 110], [x1, y0 + 84], [x1, y1], [x0 + 266, y1]], ROOM.gold), f(sky, "#3b6480"), f([[x0, y0 + 110], [w1, y0 + 96], [w1, y1 - 26], [x0, y1 - 26]], "#6f9ab4"), f(P.circle(x0 + 104, y0 + 46, 34, 26), "#8fb3c8"), f(P.circle(x0 + 104, y0 + 46, 24, 26), "#ffffff"), f([[x0, y0 + 150], [x0 + 70, y0 + 132], [w1, y0 + 146], [w1, y1 - 26], [x0, y1 - 26]], "#1f3a4d"),
    clip(out(bust("lockwood", { x: x0 + 52, y: y1 - 26, scale: 0.74, head: 4 }), 0.34, "#35617e"), x0, y0, w1, y1 - 26), [4, 17, 30, 82, 96, 110, 124, 138].map((a, i) => group(l([[x0 + a + 2, y1 - 26], [x0 + a, y1 - 40 - (i % 3) * 7]], 2.4, "#5d7d4c"), f(P.circle(x0 + a, y1 - 44 - (i % 3) * 7, 5, 7), ["#f58a2c", "#e9c6da", "#d2472a"][i % 3]))),
    // the lattice, thrown wide open into the room
    f([[w1, y0], [w1 + 40, y0 + 14], [w1 + 40, y1 - 4], [w1, y1 - 26]], "#5b88a3"), [[0, 0], [0.5, 0], [1, 0]].map(([t]) => l([[w1 + 40 * t, y0 + 14 * t], [w1 + 40 * t, y1 - 26 + 22 * t]], t === 0.5 ? 3 : 5.4, "#1a0c08")), [0.02, 0.34, 0.67, 0.99].map((t) => l([[w1, y0 + (y1 - 26 - y0) * t], [w1 + 40, y0 + 14 + (y1 - 18 - y0) * t]], 3, "#1a0c08")), f(box(x0, y1 - 28, w1 - x0 + 4, 8), "#ffb866"),
    clip(bust("cathy-linton", { x: x1 - 156, y: y1 - 54, scale: 0.9, head: 12, change: { style: "ringlets", mouth: "smile", gaze: [4.4, 2.6] } }), x0, y0, x1, y1), clip(lit(bust("hareton-earnshaw", { x: x1 - 68, y: y1 - 6, scale: 0.9, flip: true, head: -5, change: { gaze: [2, 6], lid: 0.66 } }), 0.05), x0, y0, x1, y1),
    f([[x0 + 150, y1 - 20], [x1, y1 - 26], [x1, y1], [x0 + 140, y1]], "#7a2413"), l([[x0 + 150, y1 - 19], [x1, y1 - 25]], 3, "#ffb866"), page(x0 + 236, y1 - 12));
}
// The same night in November: he has torn the lattice open, and nobody is there (Ch. 3, ¶57).
function calling(x0, x1, y0, y1) {
  const g = y0 + 112;
  return group(f(box(x0, y0, x1 - x0, y1 - y0), "#7a2114"), f([[x0, y0], [x0 + 40, y0], [x0 + 52, y1], [x0, y1]], ROOM.mid), f(box(x0 + 78, y0, x1 - x0 - 78, y1 - y0), "#2b4a63"), f([[x0 + 78, y0 + 84], [x1, y0 + 66], [x1, y1], [x0 + 78, y1]], "#5f819a"), f([[x0 + 74, y0], [x0 + 80, y0], [x0 + 80, y1], [x0 + 74, y1]], "#ffb866"),
    figure("heathcliff", { at: [x0 + 44, g + 34], scale: 1.22, hip: [-8, -46], neck: [12, -76], feet: [[-10, 0], [-22, 0]], hands: [[50, -80], [44, -60]], elbows: [1, 1], tilt: 10, head: -8, change: { wear: { shirt: { vest: "#cfc7b6", w: 1.08 } }, wet: true, mouth: "soft", frown: false, brow: "worn" }, dim: 0.06, shade: "#e2682a", face: 0.03 }, [{ does: "open", aim: -14 }, { does: "open", aim: 4, side: -1 }]), snow(20, 41, [x0 + 84, y0, x1, y1], 3, 1));
}
module.exports = { calling, snow, children, fists, stranger, leaning, coffin, nursery, climbing, escape, rain, face, drawing, evening, clip, out, lit };
