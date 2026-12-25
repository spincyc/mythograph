// Ink on the Chart: London and the country round it from a balloon, on Monday morning, the fourth day of the war (Book I, chapter 17).
// Names, notes, tours and citations come from sources/war-worlds through the cutaway builder. The parts of the picture are in
//   land-eye.js      the eye in the balloon, and the real ground from land-ground.json
//   land-country.js  sky, sea, hills, woods and rivers       land-town.js   London, the towns, the roads and the people on them
//   land-ink.js      the Black Smoke, poured over the heights   land-acts.js   machines, stars, the ways of the brothers, ships and fires
//   land-glass.js    the car of the balloon and the field-glass that finds the two brothers
"use strict";

const path = require("node:path");
const { cutawaySheet, writeCutaway } = require("../../kit/sheets/cutaway");
const { sheetWords } = require("../../kit/source");
const { weigh } = require("../../kit/write");
const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const M = require("../../kit/map");
const { getGroup, resolveSheetDir, writeStage } = require("./common");
const E = require("./land-eye");
const G = require("./land-country");
const T = require("./land-town");
const I = require("./land-ink");
const A = require("./land-acts");
const F = require("./land-glass");

const SHEET = "war-worlds";
const RING = { narrator: "#ffffff", brother: "#ffb52e" };

// From the ground up. When a tour is chosen the plate steps back, and what it tells of keeps its colour.
// A person owns nothing here: the reader draws no line for a journey that owns a part, and the painted ways end on Monday.
function scene({ ink, stars, spot }) {
  const shores = G.shore(), water = G.sea(shores), town = T.london(), machines = A.machines(), ways = A.ways(spot), car = F.car(), glass = F.fieldGlass();
  const found = (at, tint) => K.group(P.facet(A.annulus(...at, 10.4, 5.4), "#1d1712"), P.facet(A.annulus(...at, 9.4, 6.4), tint));
  return K.group(
    G.land(), G.woods(), T.towns(), town.body, town.roofs, town.green, G.sky(), water.ground, water.light, water.isles, G.rivers(F.clear), town.water, town.streets,
    K.belongs(ink, T.roads(), T.crowds().part), A.traffic(), A.fires(),
    K.belongs(ink, I.ink().part, A.steam(machines.spots)),
    K.belongs(ink, ways.narrator), K.belongs(ink, ways.brother),
    K.belongs(ink, machines.part, machines.glints), K.belongs(stars, A.stars()),
    K.belongs(ink, found(spot("halliford"), RING.narrator)), K.belongs(ink, found(spot("high-barnet"), RING.brother)),
    car.body, glass.under, K.belongs(ink, F.halliford()), K.belongs(ink, F.barnet()), glass.over,
  );
}

const bends = (...points) => points.map((p) => p.map(Math.round));
// Along a real road from one place to another, as bends for a journey.
function follow(name, from, to) {
  const l = E.pairs(E.D.roads[name]), near = (p) => l.reduce((m, q, i) => (K.dist(q, p) < K.dist(l[m], p) ? i : m), 0), i = near(from), j = near(to), part = i <= j ? l.slice(i, j + 1) : l.slice(j, i + 1).reverse();
  return bends(...M.simplify(part.map(E.to), 2.2).slice(1, -1));
}

function buildLand(out) {
  const group = getGroup(), { say } = sheetWords(group, SHEET), dir = resolveSheetDir(SHEET, out), view = group.sheets[SHEET];
  const tour = Object.fromEntries(view.tours.map((t) => [t.id, t.name])), way = Object.fromEntries(group.itineraries.itineraries.map((i) => [i.id.split("/").at(-1), i.name]));
  const caption = (key, source, x, y, size = 16, more) => ({ text: say(key), source, at: [x, y], size, ...more });
  // Every place stands where the camera sees it. [side of the name, whether it is there at rest, how near one must come]
  const GLASS = [1132, 818]; // between the two eyepieces
  const spot = (id) => { if (id === "balloon") return GLASS; const g = group.byId.places.get(id).real_geo; return E.place(g.lon, g.lat).map(Math.round); };
  const E_ = [10, 4], W_ = [-10, 4], N_ = [0, -10], S_ = [0, 18];
  const NAMES = {
    ottershaw: [W_, 3], "horsell-common": [[0, -60], 0], chobham: [W_, 3], woking: [W_, 2.4], "maybury-hill": [S_, 3], pyrford: [[18, 9], 2.4], ripley: [E_, 3], leatherhead: [E_, 0], addlestone: [E_, 3], chertsey: [W_, 2.4], byfleet: [E_, 4], "byfleet-golf-links": [E_, 4.6], "st-georges-hill": [E_, 2.4], weybridge: [W_, 1.7], "shepperton-lock": [E_, 4], shepperton: [W_, 2.4], walton: [E_, 2.4], halliford: [[0, -16], 0], sunbury: [[10, 15], 2.4], esher: [E_, 2.4], "hampton-court": [E_, 2.4], "bushey-park": [E_, 1.7], richmond: [W_, 1.7], kew: [N_, 1.7], "east-sheen": [E_, 1.7], barnes: [E_, 2.4], wimbledon: [E_, 1.7], "wimbledon-common": [S_, 3], "putney-hill": [E_, 3], fulham: [E_, 2.4], "south-kensington": [S_, 2.4], "hyde-park": [E_, 1.7], "waterloo-station": [E_, 2.4], "fleet-street": [E_, 1.7], "regents-park": [E_, 1.7], "primrose-hill": [E_, 1.7], "st-johns-wood": [W_, 2.4], "chalk-farm": [N_, 2.4], edgware: [W_, 0], "high-barnet": [[-15, 4], 0], "chipping-barnet": [N_, 2.4], "east-barnet": [[8, -9], 1.7], "chipping-ongar": [N_, 1.7], chelmsford: [N_, 0], tillingham: [[-10, -4], 1.7], "blackwater-estuary": [N_, 1.7], "off-blackwater": [E_, 1.7], foulness: [E_, 1.7], ostend: [W_, 1.7], balloon: [[0, -14], 4],
  };
  // Where two places are neighbours, the way between them needs no more than a slight bend.
  const middle = (a, b) => { const [p, q] = [spot(a), spot(b)]; return bends([(p[0] + q[0]) / 2 - (q[1] - p[1]) / 9, (p[1] + q[1]) / 2 + (q[0] - p[0]) / 9]); };
  // What is painted at rest and what is chosen run over the same bends.
  const drawn = (a, b) => bends(...[...A.legs("narrator"), ...A.legs("brother")].find((l) => l.from === a && l.to === b).via);
  const via = (ways) => Object.fromEntries(Object.entries(ways).map(([id, w]) => { const c = group.byId.connections.get(id); return [id, w.length ? w : middle(c.from_id, c.to_id)]; }));
  const ASIDE = ["chobham", "ripley", "addlestone", "chertsey", "st-georges-hill", "shepperton", "esher", "barnes", "foulness", "off-blackwater"]; // on nobody’s way
  const built = cutawaySheet(group, SHEET, {
    scene: scene({ ink: tour["ww-ink"], stars: tour["ww-stars"], spot }),
    cartouche: [156, 74], block: { kind: "open", width: 262, size: 25, small: 16 }, allEstimated: false, horizon: 958, buildings: [[0, 0, 1400, 960]],
    places: Object.fromEntries(Object.entries(NAMES).map(([id, [offset, near]]) => [id, { at: spot(id), offset, tier: ASIDE.includes(id) ? "detail" : "settlement", major: near ? undefined : true, minZoom: ASIDE.includes(id) ? 4.5 : near || undefined }])),
    titles: { London: [612, 486, 0, 30, "polity"], Thames: [1000, 462, 0, 18, "river"], "The Sea": [1262, 330, 78, 28, "sea"], Essex: [868, 232, 0, 22, "region"], Surrey: [236, 880, 0, 22, "region"] },
    captions: [
      caption("crowd", "ev-balloon-monday", 562, 80, 18, { wrap: 18 }), caption("smoke", "ev-halliford-smoke", 165, 556, 31, { wrap: 14 }), caption("hills", "ev-balloon-monday", 510, 798, 16, { wrap: 20 }), caption("tonight", "ev-cyl6-wimbledon", 566, 622, 16, { wrap: 20 }),
      caption("in-halliford", "narrator", ...F.LEFT, 16, { along: F.lettering(F.LEFT) }), caption("at-barnet", "narrator-brother", ...F.RIGHT, 16, { along: F.lettering(F.RIGHT) }),
    ],
    passages: via({
      "conn-horsell-maybury": bends([120, 736]), "conn-weybridge-walton": bends([206, 658]), "conn-shepperton-putney": bends([236, 690], [322, 674], [396, 608]), "conn-ottershaw-horsell": bends([139, 701], [136, 715]), "conn-horsell-woking": [], "conn-woking-maybury": [], "conn-maybury-leatherhead": drawn("maybury-hill", "leatherhead"), "conn-leatherhead-pyrford": drawn("leatherhead", "pyrford"), "conn-pyrford-maybury": [], "conn-maybury-byfleet": [], "conn-byfleet-weybridge": bends([186, 700]), "conn-weybridge-shepperton": [], "conn-shepperton-walton": bends([204, 664]), "conn-walton-halliford": [],
      "conn-halliford-sunbury": [], "conn-sunbury-hampton": bends([262, 624]), "conn-hampton-richmond": bends([304, 596], [316, 552]), "conn-richmond-kew": [], "conn-kew-sheen": bends([366, 496]), "conn-sheen-wimbledon-common": bends([402, 540]), "conn-wimbledon-common-putney": [], "conn-putney-fulham": bends([452, 516]), "conn-fulham-kensington": bends([486, 462]), "conn-kensington-hyde": [], "conn-hyde-regents": bends([520, 392]), "conn-regents-primrose": [], "conn-primrose-stjohns": [], "conn-stjohns-waterloo": bends([536, 396]), "conn-waterloo-byfleet-rail": bends([522, 494], [440, 590], [300, 680], [214, 716]),
      "conn-waterloo-fleet": [], "conn-fleet-regents": bends([556, 382]), "conn-regents-chalkfarm": [], "conn-chalkfarm-edgware": drawn("chalk-farm", "edgware"), "conn-edgware-highbarnet": drawn("edgware", "high-barnet"), "conn-highbarnet-chippingbarnet": [], "conn-chippingbarnet-eastbarnet": [],
      "conn-eastbarnet-ongar": follow("barnetcross", [-2.8, 16], [15.96, 22.06]).concat(follow("eastingold", [15.96, 22.06], [25, 22.8])), "conn-ongar-chelmsford": follow("eastingold", [25.3, 23], [40.9, 27.1]), "conn-chelmsford-tillingham": follow("tillingham", [40.9, 27.1], [69.2, 23.6]), "conn-tillingham-blackwater": [], "conn-blackwater-off": [], "conn-blackwater-ostend": bends([1180, 330], [1250, 470]),
    }),
    tours: {
      "ww-ink/halliford-smoke": "halliford", "ww-ink/london-alarm": "regents-park", "ww-ink/barnet-crossing": "high-barnet", "ww-ink/balloon-monday": "wimbledon", "ww-ink/two-brothers": "balloon",
      "ww-stars/cyl1-impact": "horsell-common", "ww-stars/cyl2-impact": "byfleet-golf-links", "ww-stars/cyl3-tripods": "pyrford", "ww-stars/cyl4-bushey": "bushey-park", "ww-stars/cyl5-sheen": "east-sheen", "ww-stars/cyl6-wimbledon": "wimbledon", "ww-stars/cyl7-primrose": "primrose-hill",
    },
    ways: [
      ["halliford", "regents-park", bends([300, 500], [430, 420])], ["regents-park", "high-barnet", bends([500, 280], [470, 210])], ["high-barnet", "wimbledon", bends([420, 280], [420, 450])], ["wimbledon", "balloon", bends([680, 706], [900, 776])],
      ["horsell-common", "byfleet-golf-links", []], ["byfleet-golf-links", "pyrford", []], ["pyrford", "bushey-park", bends([220, 690])], ["bushey-park", "east-sheen", []], ["east-sheen", "wimbledon", []], ["wimbledon", "primrose-hill", bends([500, 470])],
    ].map(([a, b, w]) => [a, b, w.length ? w : middle(a, b)]),
    tints: { "ww-ink": "#2b2227", "ww-stars": "#1f8f45" },
  });
  // The lines under the name in type that can be read at rest.
  for (const [text, size, down] of [[view.title, 17, 3], [view.author, 15.6, 6]]) { const t = built.places.titles[text]; t.size = size; t.at = [t.at[0], t.at[1] + down]; }
  // The engine knows rivers and the sea, and a railway is a way over land.
  for (const p of built.passages) p.mode = { water: [p.from, p.to].includes(group.byId.places.get("walton").name) ? "river" : "sea", rail: "land" }[p.mode] || p.mode;
  // A stop can lead on to another stop, an event or a thing, not to a whole sheet.
  for (const b of Object.values(built.books)) for (const r of b.routes) for (const v of r.visits || []) if (v.links) { v.links = v.links.filter((l) => /\?(visit|event|item)=/.test(l.hash)); if (!v.links.length) delete v.links; }
  writeCutaway(dir, built, { draft: Boolean(out) });
  writeStage(dir, "live");
  return { ...weigh(path.join(dir, "map.json")), report: built.report };
}

module.exports = { generate: buildLand };
if (require.main === module) { const { report, ...weight } = buildLand(process.argv[2]); console.log(weight, report.unwalked, report.elsewhere, report.told?.length); }
