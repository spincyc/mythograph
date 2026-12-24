// The threads of The Ship's Company: where each person comes aboard, which hulls the thread runs
// through, where it runs on out of Chris's sight, and where it stops.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { times, dist, ribbon, shade } = K;
const { facet, soft } = P;

// ── Seven ships on one line: where each stern stands, and her size ──
const WATER = 378;
const FLEET = [
  { id: "new-ark", make: "newArk", x: 128, k: 0.98 }, { id: "windward", make: "windward", x: 366, k: 0.94 }, { id: "magdelena", make: "magdelena", x: 488, k: 0.96 },
  { id: "rosa", make: "rosa", x: 682, k: 0.95 }, { id: "castillo-blanco", make: "castillo", x: 852, k: 0.95 }, { id: "santa-sabina", make: "sabina", x: 1104, k: 0.97 },
];
// Who is aboard, from the deck down. Whoever leaves first lies lowest.
const ABOARD = {
  "new-ark": ["chris", "azuka", "mahu", "bigneed", "redjack", "ben", "lesage", "magnan"],
  windward: ["chris", "azuka", "mahu", "bigneed", "redjack", "ben", "lesage"],
  magdelena: ["chris", "novia", "dubec", "rombeau", "jarden", "azuka", "yancy", "melind"],
  rosa: ["chris", "oleary", "azuka", "willy", "antonio", "jarden", "michet"],
  "castillo-blanco": ["chris", "novia", "mahu", "boucher", "bouton", "oleary", "bigneed", "redjack", "ben", "pete"],
  "santa-sabina": ["chris", "novia", "mahu", "azuka", "boucher", "bouton", "oleary", "bigneed", "redjack", "willy", "hoodahs"],
};
// Who is elsewhere meanwhile, in the water under the keels. Those who sail in one ship lie side by
// side in one band: the crew of the Magdelena, the men of the Windward, the people of the Rosa.
const AWAY = {
  magdelena: [["azuka"], ["mahu", "bigneed", "redjack", "ben", "lesage"]],
  rosa: [["novia", "dubec", "rombeau"], ["mahu", "bigneed", "redjack", "ben", "lesage"]],
  "castillo-blanco": [["dubec", "rombeau"], ["lesage"], ["azuka", "willy", "antonio", "jarden"]],
};
// Everybody keeps one depth all the way, so that nobody changes places out of sight.
const STRAND = 5.2, FAINT = 3.2, BANDS = [[398, ["novia", "dubec", "rombeau"]], [419, ["mahu", "bigneed", "redjack", "ben", "lesage"]], [450, ["azuka", "willy", "antonio", "jarden"]]];
const depth = (id, ship) => { const [y, crew] = BANDS.find(([, c]) => c.includes(id)); return id === "azuka" && ship === "magdelena" ? 403 : y + crew.indexOf(id) * STRAND; };

// ── Colour: one family for each ship on which people come aboard, and one red for Chris ──
const HUE = {
  chris: "#ec5a35",
  azuka: "#ffdf3f", mahu: "#f58f22", bigneed: "#b0702f", redjack: "#fff1bd", ben: "#d8b27c", lesage: "#c3a41c", magnan: "#a08a63",
  novia: "#e4f9e2", rombeau: "#6fd8ae", dubec: "#a9e0c4", jarden: "#3fae88", yancy: "#93cf8a", melind: "#c4e6b4",
  antonio: "#c9a6e6", willy: "#e2c4f8", oleary: "#a878d6", michet: "#e6d0f4",
  boucher: "#a9d4f5", bouton: "#6db2ea", pete: "#cfe6fa", hoodahs: "#ff9d6b", ignacio: "#f3c3a8",
};
const FAMILY = { "new-ark": "#ffd34d", magdelena: "#6fd8ae", rosa: "#c49be8", "castillo-blanco": "#7fbcec", "santa-sabina": "#ff9d6b" };
const JOINS = { "new-ark": ["chris", "azuka", "mahu", "bigneed", "redjack", "ben", "lesage", "magnan"], magdelena: ["novia", "rombeau", "dubec", "jarden", "yancy", "melind"], rosa: ["antonio", "willy", "oleary", "michet"], "castillo-blanco": ["boucher", "bouton", "pete"], "santa-sabina": ["hoodahs"] };
const joined = (id) => Object.keys(JOINS).find((s) => JOINS[s].includes(id));
const TURNED = "#c8f04a"; // the colour in which Lesage comes back
const WIDTH = { chris: 7, novia: 4.2, azuka: 4, lesage: 3.4, rombeau: 3.4, mahu: 3.4, redjack: 3.4, ben: 3.4 };
const wide = (id) => WIDTH[id] || 2.8;

const bezier = (a, b, c, d, n = 6) => times(n + 1, (i) => { const t = i / n, u = 1 - t; return [0, 1].map((k) => u ** 3 * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t ** 3 * d[k]); });
// From one level to another, leaving and arriving level.
const ease = (a, b, n = 5) => { const h = (b[0] - a[0]) * 0.5; return bezier(a, [a[0] + h, a[1]], [b[0] - h, b[1]], b, n); };
// Points that lie on one straight stretch, or on top of each other, are left out.
const thin = (points) => points.filter((p, i) => {
  const a = points[i - 1], b = points[i + 1];
  if (!a) return true;
  if (dist(a, p) < 1.5) return !b;
  return !b || Math.abs((p[0] - a[0]) * (b[1] - a[1]) - (p[1] - a[1]) * (b[0] - a[0])) / (dist(a, b) || 1) > 0.02 || dist(a, p) < 26 || dist(p, b) < 26;
});
// A thread out of sight is a flat streak in the water. One aboard has an edge, so that it can cross another.
const faint = (points, w, tint) => facet(ribbon(thin(points), w), tint);
// The dark water on both sides of it parts it from whatever it crosses.
const bed = (points, w, tint) => facet(ribbon(thin(points), w + 2), tint, false);
const line = (points, w, tint) => soft(ribbon(thin(points), w), tint);

// A rope that crosses the level y once, as its two parts: before the crossing and after it.
function parted(points, y) {
  const i = points.findIndex((p, j) => j && (points[j - 1][1] - y) * (p[1] - y) <= 0), [a, b] = [points[i - 1], points[i]], t = (y - a[1]) / (b[1] - a[1] || 1), cut = [a[0] + (b[0] - a[0]) * t, y];
  return [[...points.slice(0, i), cut], [cut, ...points.slice(i)]];
}

// The yarn laid into a rope tells the ship again where a style has no colours: none for the New Ark,
// long stitches for the Magdelena, dots for the Rosa, one unbroken yarn for the white ship and short stitches for the Sabina.
const YARN = { magdelena: [13, 11], rosa: [3.2, 10], "castillo-blanco": [1, 0], "santa-sabina": [6, 5] };
function yarn(points, w, tint, ship, [on, off] = YARN[ship] || []) {
  if (!YARN[ship]) return null;
  const path = thin(points), ink = shade(tint, 0.42), k = Math.max(1.1, w * 0.36);
  if (!off) return facet(ribbon(path, k), ink, false);
  const len = path.slice(1).reduce((sum, p, i) => sum + dist(path[i], p), 0), n = Math.floor(len / (on + off));
  return facet(P.joined(times(n, (i) => { const at = i * (on + off) + off / 2, a = P.along(path, at / len).at, b = P.along(path, (at + on) / len).at; return ribbon([a, b], k); })), ink, false);
}

module.exports = { WATER, FLEET, ABOARD, AWAY, BANDS, STRAND, FAINT, depth, bed, HUE, FAMILY, JOINS, joined, TURNED, wide, bezier, ease, line, faint, parted, yarn };
