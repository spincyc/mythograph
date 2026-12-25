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
  ["jaggonath", "briand", [[414, 776]]], ["briand", "trade-road-daes", [[396, 712]]], ["trade-road-daes", "kale", [[394, 652], [384, 622]]],
  ["kale", "morgot", [[380, 556], [362, 536]], "sea"], ["morgot", "mordreth", [[372, 484], [396, 470]], "sea"], ["kale", "mordreth", [[402, 552], [412, 500]], "sea"],
  ["mordreth", "forest-camp-of-the-church", [[396, 416]]], ["forest-camp-of-the-church", "forbidden-forest", [[400, 362]]], ["forbidden-forest", "hunters-mountain", [[384, 306]]], ["hunters-mountain", "hunters-keep", [[356, 278]]],
  ["hunters-keep", "sheva", [[376, 268], [440, 250], [506, 262]]], ["sheva", "raksha-valley", [[620, 250], [680, 322]]], ["raksha-valley", "sattin", [[796, 372], [840, 408], [876, 418]]],
  ["sattin", "canopy", [[912, 460]], "sea"], ["canopy", "rakhland-shore", [[904, 526]], "sea"], ["rakhland-shore", "achron-river", [[858, 562], [834, 566]]], ["achron-river", "hesseths-camp", [[826, 610], [824, 656]]],
  ["hesseths-camp", "rakhland-plains", [[890, 726]]], ["rakhland-plains", "lowland-pass-of-the-east", [[1020, 780], [1080, 800]]], ["lowland-pass-of-the-east", "forest-camp-in-the-east", [[1150, 794]]], ["forest-camp-in-the-east", "lema", [[1206, 770]]], ["lema", "citadel-of-lema", [[1226, 690]]],
  ["raksha-valley", "black-ridge-pass", [[690, 270], [628, 190]]], ["landing-between-hade-and-asmody", "raksha-valley", [[650, 412], [700, 384]]], ["seth", "serpent-straits", [[526, 562], [604, 545]], "sea"], ["serpent-straits", "landing-between-hade-and-asmody", [[641, 484]], "sea"],
  ["kale", "serpent-straits", [[440, 552], [540, 551], [610, 543]], "sea"], ["serpent-straits", "canopy", [[716, 503], [780, 485]], "sea"], ["forest-camp-in-the-east", "eastern-range", [[1150, 760]]],
  ["sattin", "faraday", [[950, 416], [1030, 412], [1110, 380], [1200, 384], [1252, 374]]],
  ["jaggonath", "lasta", [[440, 822]]], ["lasta", "seth", [[502, 780], [514, 706], [506, 640]]], ["seth", "landing-between-hade-and-asmody", [[515, 560], [528, 514], [546, 481], [582, 469]], "sea"],
  ["landing-between-hade-and-asmody", "black-ridge-pass", [[640, 408], [664, 330], [660, 240], [622, 176]]], ["black-ridge-pass", "shaitans-valley", [[606, 112]]], ["shaitans-valley", "mount-shaitan", [[640, 84]]], ["shaitans-valley", "black-ridge", [[720, 84], [820, 96]]],
  ["hunters-keep", "tunnel-under-tarrants-keep", [[400, 200]], "under"], ["tunnel-under-tarrants-keep", "shaitans-valley", [[560, 100]], "under"],
  ["hunters-mountain", "river-lethe", [[420, 220], [480, 160]]], ["rural-farmhouse", "forest-borderlands", [[134, 344]]], ["forest-borderlands", "forbidden-forest", [[262, 356], [322, 328]]], ["worldsend-mountains", "achron-river", [[720, 640], [776, 600]]], ["worldsend-mountains", "hesseths-camp", [[740, 724]]], ["rakhlands", "hesseths-camp", [[920, 718]]],
];

function network(spot) {
  const links = new Map(), add = (a, b, line, mode) => links.set(a, [...(links.get(a) || []), { to: b, line, mode, d: line.slice(1).reduce((s, p, i) => s + dist(line[i], p), 0) * (mode === "under" ? 6 : 1) }]);
  for (const [a, b, bends, mode = "land"] of STRETCHES) { const line = [spot(a), ...bends, spot(b)]; add(a, b, line, mode); add(b, a, [...line].reverse(), mode); }
  return (from, to) => {
    const far = new Map([[from, 0]]), back = new Map(), open = new Set([from]);
    while (open.size) { const id = [...open].reduce((m, k) => (far.get(k) < far.get(m) ? k : m)); if (id === to) break; open.delete(id); for (const l of links.get(id) || []) if (far.get(id) + l.d < (far.get(l.to) ?? Infinity)) { far.set(l.to, far.get(id) + l.d); back.set(l.to, { id, l }); open.add(l.to); } }
    if (!far.has(to)) throw Error(`coldfire: no way from ${from} to ${to}`);
    const legs = []; for (let id = to; id !== from; id = back.get(id).id) legs.unshift(back.get(id).l);
    const line = legs.flatMap((l, i) => l.line.slice(i ? 1 : 0)), wet = legs.some((l) => l.mode === "sea"), under = legs.some((l) => l.mode === "under");
    return { mode: under ? "portal" : wet ? "sea" : "land", via: line.slice(1, -1).map((p) => p.map(round)) };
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
