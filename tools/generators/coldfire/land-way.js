// The ways over the map "The Black Sun in the North": what a traveler can take from one place to
// the next, and the one warm thread, Damien's round in the first volume. The thread is sewn, not
// drawn through, so that no print can mistake it for the current.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { many } = require("./land-ground");
const { group, times, dist, round } = K;

// Every stretch between two places, with its bends. What goes over water says so.
const STRETCHES = [
  ["ganji-on-the-cliffs", "the-dividers", [[92, 770]]], ["the-dividers", "jaggonath", [[172, 812], [232, 834], [296, 826]]], ["merentha", "jaggonath", [[250, 776], [300, 806]]],
  ["jaggonath", "briand", [[430, 776]]], ["briand", "trade-road-daes", [[418, 714]]], ["trade-road-daes", "kale", [[400, 650], [390, 622]]],
  ["kale", "morgot", [[376, 556], [362, 536]], "sea"], ["morgot", "mordreth", [[372, 484], [396, 466]], "sea"], ["kale", "mordreth", [[402, 548], [412, 496]], "sea"],
  ["mordreth", "forest-camp-of-the-church", [[420, 422]]], ["forest-camp-of-the-church", "forbidden-forest", [[418, 376], [404, 354]]], ["forbidden-forest", "hunters-mountain", [[384, 306]]], ["hunters-mountain", "hunters-keep", [[356, 278]]],
  ["forbidden-forest", "sheva", [[442, 314], [504, 294]]], ["hunters-keep", "sheva", [[376, 268], [440, 256], [506, 264]]], ["sheva", "raksha-valley", [[620, 262], [680, 322]]], ["raksha-valley", "sattin", [[796, 372], [840, 408], [876, 418]]],
  ["sattin", "canopy", [[912, 464]], "sea"], ["canopy", "rakhland-shore", [[904, 526]], "sea"], ["canopy", "achron-river", [[854, 520], [818, 536], [804, 558]], "sea"], ["rakhland-shore", "achron-river", [[858, 562], [834, 566]]],
  ["achron-river", "rakhland-plains", [[814, 654], [824, 738]]], ["achron-river", "hesseths-camp", [[830, 636], [850, 670]]],
  ["hesseths-camp", "rakhland-plains", [[860, 724]]], ["rakhland-plains", "eastern-range", [[954, 766], [1054, 764]]], ["rakhland-plains", "lowland-pass-of-the-east", [[960, 788], [1052, 806]]], ["hesseths-camp", "eastern-range", [[976, 728], [1062, 746]]],
  ["eastern-range", "forest-camp-in-the-east", [[1168, 770]]], ["forest-camp-in-the-east", "lowland-pass-of-the-east", [[1156, 798]]], ["lowland-pass-of-the-east", "eastern-range", [[1130, 784]]], ["forest-camp-in-the-east", "lema", [[1214, 762]]], ["eastern-range", "lema", [[1192, 744]]], ["eastern-range", "citadel-of-lema", [[1156, 704], [1172, 664]]], ["lema", "citadel-of-lema", [[1226, 682]]],
  ["raksha-valley", "black-ridge-pass", [[690, 270], [628, 190]]], ["landing-between-hade-and-asmody", "raksha-valley", [[650, 412], [700, 384]]], ["seth", "serpent-straits", [[526, 556], [552, 536]], "sea"], ["serpent-straits", "landing-between-hade-and-asmody", [[604, 492]], "sea"],
  ["morgot", "serpent-straits", [[430, 514], [506, 516]], "sea"], ["serpent-straits", "achron-river", [[648, 516], [730, 518], [790, 534], [804, 558]], "sea"], ["sattin", "serpent-straits", [[864, 466], [768, 490], [668, 508]], "sea"], ["serpent-straits", "canopy", [[674, 510], [786, 496]], "sea"],
  ["sattin", "faraday", [[950, 416], [1030, 412], [1110, 380], [1200, 384], [1252, 374]]],
  ["jaggonath", "lasta", [[440, 822]]], ["lasta", "seth", [[502, 780], [514, 706], [506, 640]]], ["seth", "landing-between-hade-and-asmody", [[515, 558], [546, 524], [586, 492]], "sea"],
  ["landing-between-hade-and-asmody", "black-ridge-pass", [[640, 408], [664, 330], [660, 240], [622, 176]]], ["black-ridge-pass", "shaitans-valley", [[618, 114]]], ["shaitans-valley", "mount-shaitan", [[658, 84]]], ["mount-shaitan", "black-ridge", [[624, 78]]], ["shaitans-valley", "black-ridge", [[618, 104]]],
  ["black-ridge", "tunnel-under-tarrants-keep", [[538, 116]], "under"], ["hunters-keep", "tunnel-under-tarrants-keep", [[400, 200]], "under"], ["tunnel-under-tarrants-keep", "shaitans-valley", [[560, 100]], "under"],
  ["hunters-keep", "river-lethe", [[410, 268]]], ["hunters-mountain", "river-lethe", [[426, 276]]], ["river-lethe", "sheva", [[522, 266]]], ["river-lethe", "black-ridge-pass", [[520, 214], [564, 174]]],
  ["rural-farmhouse", "forest-borderlands", [[134, 344]]], ["forest-borderlands", "forbidden-forest", [[262, 356], [322, 328]]], ["worldsend-mountains", "achron-river", [[720, 640], [776, 600]]], ["worldsend-mountains", "hesseths-camp", [[748, 718], [812, 706]]], ["rakhlands", "hesseths-camp", [[930, 704]]],
];

function network(spot) {
  const links = new Map(), add = (a, b, line, mode) => links.set(a, [...(links.get(a) || []), { to: b, line, mode, d: line.slice(1).reduce((s, p, i) => s + dist(line[i], p), 0) }]);
  for (const [a, b, bends, mode = "land"] of STRETCHES) { const line = [spot(a), ...bends, spot(b)]; add(a, b, line, mode); add(b, a, [...line].reverse(), mode); }
  return (from, to) => {
    const direct = (links.get(from) || []).find((l) => l.to === to);
    if (direct) return { mode: direct.mode === "under" ? "portal" : direct.mode, via: direct.line.slice(1, -1).map((p) => p.map(round)) };
    const cost = (l) => l.d * (l.mode === "under" && from !== "tunnel-under-tarrants-keep" && to !== "tunnel-under-tarrants-keep" ? 6 : 1);
    const far = new Map([[from, 0]]), back = new Map(), open = new Set([from]);
    while (open.size) { const id = [...open].reduce((m, k) => (far.get(k) < far.get(m) ? k : m)); if (id === to) break; open.delete(id); for (const l of links.get(id) || []) if (far.get(id) + cost(l) < (far.get(l.to) ?? Infinity)) { far.set(l.to, far.get(id) + cost(l)); back.set(l.to, { id, l }); open.add(l.to); } }
    if (!far.has(to)) throw Error(`coldfire: no way from ${from} to ${to}`);
    const legs = []; for (let id = to; id !== from; id = back.get(id).id) legs.unshift(back.get(id).l);
    const line = legs.flatMap((l, i) => l.line.slice(i ? 1 : 0)), hasSea = legs.some((l) => l.mode === "sea"), hasLand = legs.some((l) => l.mode === "land"), under = legs.some((l) => l.mode === "under");
    if (hasSea && hasLand && !under) return { crossStrait: true };
    return { mode: under ? "portal" : hasSea ? "sea" : "land", via: line.slice(1, -1).map((p) => p.map(round)) };
  };
}

// Damien's round, in stretches between which the thread passes under something.
const THREAD = { light: "#ffd27a", gold: "#f0b04a", edge: "#1a1420" };
const stitches = (line, w = 2.7, long = 9.5, gap = 5) => {
  const fine = K.smooth(line, 8), total = fine.slice(1).reduce((s, p, i) => s + dist(fine[i], p), 0), n = Math.max(1, Math.round(total / (long + gap)));
  const cut = times(n, (i) => { const { at: [x, y], dir: [u, v] } = P.along(fine, (i + 0.5) / n); return (a, b) => [x + u * a - v * b, y + v * a + u * b]; });
  const one = (l, k) => cut.map((on) => [on(-l / 2, 0), on(-l / 2 + k, -k), on(l / 2 - k, -k), on(l / 2, 0), on(l / 2 - k, k), on(-l / 2 + k, k)]);
  return group(many(one(long + 3.4, w / 2 + 1.5), THREAD.edge), many(one(long, w / 2), THREAD.gold));
};
function journey(spot) {
  const by = new Map(STRETCHES.map(([a, b, bends]) => [`${a}>${b}`, bends])), line = (...ids) => ids.flatMap((id, i) => (i ? [...by.get(`${ids[i - 1]}>${id}`), spot(id)] : [spot(id)]));
  return [
    line("ganji-on-the-cliffs", "the-dividers", "jaggonath"), line("jaggonath", "briand", "trade-road-daes", "kale"), line("kale", "morgot"), line("morgot", "mordreth", "forest-camp-of-the-church", "forbidden-forest", "hunters-mountain", "hunters-keep"),
    line("hunters-keep", "sheva", "raksha-valley", "sattin"), line("sattin", "canopy", "rakhland-shore", "achron-river", "hesseths-camp", "rakhland-plains", "lowland-pass-of-the-east", "forest-camp-in-the-east", "lema", "citadel-of-lema"),
  ];
}

module.exports = { STRETCHES, THREAD, network, stitches, journey };
