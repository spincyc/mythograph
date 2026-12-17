// Run with node tools/generators/all-the-seas-of-the-world.js [data/<view-id>].
// Unit numbers include the chapter heading and dividers. See the unit rule
// and passage hashes in research/kay/all-the-seas-of-the-world.json.
const path = require("node:path");
const fs = require("node:fs");
const K = require("../kit/shapes");
const F = require("../kit/figures");
const { clip } = require("../kit/map");
const { tree } = require("../kit/tree");
const { writeSheet, writeJSON, weigh } = require("../kit/write");

const group = "all-the-seas-of-the-world";
const title = "All the Seas of the World";
const sources = ["https://www.penguinrandomhouseretail.com/book/?isbn=9780593441053"];
const frame = [0, 0, 1400, 960];
const limits = "Penguin Random House’s Chapter I excerpt only. Count nonblank lines, including the heading and dividers, as units. The sample ends before anyone reaches Abeneven.";
function view(suffix, name, note, routes = []) {
  return {
    id: group + suffix, companion: group, title, name, author: "Guy Gavriel Kay", category: "Fantasy",
    preview: frame, sources, note, books: [{ title, limits, sources, routes }],
  };
}
const cite = (units, note) => ({
  locator: "Chapter I · " + (/^\d+$/.test(units) ? "unit " : "units ") + units, refs: [0], note,
});
const shift = ([x, y], u, v) => [x + u, y + v];
const mark = (p, dx, dy, kind = "illustrated") => ({ at: p, offset: [dx, dy], major: true, kind });
const visit = (id, place, label, units, note, item) => ({
  id, place, label, ...cite(units, note),
  links: [{label: "Count the passengers", hash: "#" + group + "-watch?item=" + item}],
});
const voyage = (name, time, note, visits) =>
  ({ name, time, note, visits, major: true, refs: [0], stops: visits.map(v => v.place) });

// Dashes belong to plans. Only the short solid departure below the beach
// is a visit for al-Siyab. His projected turn north has no known duration.
function plan(points) {
  const strokes = [];
  const paint = pts => K.shape(pts, "roof", "#c15b43");
  for (let k = 1; k < points.length; k++) {
    const a = points[k - 1], b = points[k], n = Math.ceil(K.dist(a, b) / 30);
    const p = u => a.map((v, i) => v + (b[i] - v) * u / n);
    for (let i = 0; i < n - 1; i++) strokes.push(paint(K.ribbon([p(i), p(i + .61)], 4)));
    if (k === points.length - 1) strokes.push(paint(K.arrow([p(n - 1), b], {tail: 5, neck: 5, head: 19, length: 11})));
    else strokes.push(paint(K.ribbon([p(n - 1), b], 4)));
  }
  return K.group(strokes);
}

// Chapter I, units 12 and 46. The same lamp marks the change in the
// ship's intentions. Keep its light well clear of Rafel's field of view.
function lamp(x, y, lit) {
  const brass = p => K.shape(p, "metal", "#d6a461");
  const cast = angle => K.turned([[0, -20], [1.6, -25], [0, -33], [-1.6, -25]], angle);
  return K.place(K.group(
    lit && K.times(10, i => K.shape(cast(i * 36), "interior", "#ffd579")),
    K.shape(K.ring(0, -17, 5, 6), "metal", "#d6a461"),
    K.shape(K.ring(0, -17, 2.5, 3.5), "interior", "#24344b"),
    brass([[-15, -10], [-5, -16], [5, -16], [15, -10], [13, 13], [-13, 13]]),
    K.shape([[-12, -8], [12, -8], [10, 11], [-10, 11]], "interior", lit ? "#ffcd54" : "#293c53"),
    lit && K.shape([[0, -7], [5, 4], [3, 9], [-3, 9], [-5, 4]], "interior", "#ffffdb"),
    brass(K.box(-15, 12, 30, 4)),
  ), x, y);
}

function land() {
  const anchors = {
    ship: [271, 312], sight: [661, 395], beach: [809, 572], rower: [403, 461],
    inland: [659, 736], east: [1149, 223],
  };
  const {ship, sight, beach, rower, inland, east} = anchors;
  const asPoint = p => p.map(K.round);
  const shore = K.rough([
    [-20, 356], [72, 391], [131, 375], [155, 410], [134, 444], [178, 474], [159, 493],
    [244, 490], [290, 544], [384, 548], [441, 575], [543, 546], [580, 564], [724, 588],
    beach, [891, 552], [1000, 484], [1019, 442], [1069, 475], [1109, 431], [1186, 437],
    [1219, 398], [1304, 391], [1318, 410], [1420, 379],
  ], { seed: 4, amp: 8, closed: false });
  const coast = clip([...shore, [1420, 990], [-20, 990]], frame).map(asPoint);
  const edge = coast.findIndex(([x, y]) => x === beach[0] && y === beach[1]);
  coast[edge] = beach;
  // Units 14 and 46 give a stony strand and a rocky shore. Use the low
  // relief brush for the stones alone. Leave the landing and inland way open.
  const hills = [[32, 69, 97, 119], [188, 215, 243], [301, 339, 367],
    [464, 500, 540, 565], [613, 647, 684], [928, 956, 986],
    [1082, 1121, 1150, 1187], [1224, 1266, 1302, 1342, 1360]]
    .map(xs => xs.map((x, i) => [x, K.round(K.heightAt(shore, x) + (i % 2 ? 25 : 18))]));
  const rnd = K.dice(24);
  const stone = shore.slice(1, -1).filter((_, i) => i % 2 === 1).map(([x,y], seed) =>
    F.rock(x, y + rnd(1, 6), {seed, w: rnd(6, 21), h: rnd(4, 14)}));
  const trail = [shift(ship, 142, -60), [554, 209], [832, 196], shift(east, -22, 0)];
  const ripple = ([x, y], w) => K.times(3, i =>
    K.line(K.arc(x, y, w - i * 14, 7 + i * 6, 17, 163, 13), 1.1, "canal"));
  // Dark facets at the waterline, with a break around the returning boat.
  const rocks = hills.map((line, i) => {
    const [x, y] = line[1];
    const h = K.dist([x, y], rower) < 150 || K.dist([x, y], beach) < 175 ? 14 : rnd(20, 32);
    return K.group(
      F.rock(x, y - 14, {seed: i, w: rnd(31, 48), h, tint: "#677483"}),
      F.rock(x - rnd(13, 23), y - 8, {seed: i + 2, w: rnd(21, 33), h: h * rnd(.52, .82), tint: "#93a1a7"}),
      F.rock(x + rnd(11, 24), y - 4, {seed: i + 3, w: rnd(18, 35), h: h * rnd(.3, .66), tint: "#7d8992"}),
    );
  });
  const scene = K.group(
    K.moon(906, 85, 40),
    K.times(3, i => K.line(K.arc(906, 85, 45 + i * 5, 45 + i * 5, 21, 148, 15), 1, "guide")),
    K.shape(K.arrow(trail, {tail: 2, neck: 6, head: 19}), "water", "#386f78"),
    // Leave room for the selected stop and its numbered badge.
    lamp(87, 219, false), lamp(...shift(east, 70, -4), true),
    // A fan of vision with a hard stop at the small boat. No beam from a lamp.
    K.shape([shift(ship, 114, -36), shift(sight, 110, -92), shift(sight, 114, 45), shift(sight, -59, 45)], "interior", "#ecd69d", "diagonal"),
    F.ship(...ship, {scale: 2.13, flag: null}),
    ripple(shift(ship, 0, 10), 134),
    F.boat(...sight, {crew: 4, scale: 3.75, oars: false}),
    K.shape(K.ribbon([shift(sight, 81, -90), shift(sight, 110, -92), shift(sight, 114, 45), shift(sight, 90, 45)], 7), "roof", "#a5472b"),
    ripple(shift(sight, 0, 16), 89),
    K.shape(K.ring(...shift(rower, 0, -15), 45, 36, 24), "interior", "#ead8ad"),
    F.boat(...rower, {crew: 1, scale: 2.92, w: 54, flip: true}),
    ripple(shift(rower, 0, 14), 61),
    stone, rocks,
    // The pair are still preparing on the beach.
    F.person(...shift(beach, 61, 92), {scale: 4.6, dress: "cloak", hat: "hood", tint: "#994233"}),
    F.person(...shift(beach, 104, 92), {scale: 4.6, dress: "robe", flip: true, tint: "#3f6b72"}),
    F.rider(...inland, {gait: "walk", flip: true, scale: 3.83, dress: "cloak", tint: "#8c5630"}),
    plan([[956, 617], [1066, 576], [1182, 544], [1316, 539]]),
    plan([shift(inland, 0, 30), [659, 861], [1206, 861], [1206, 702]]),
    K.times(3, i => K.line(K.smooth([[1081, 385 - 9*i], [1135, 390 - 9*i], [1214, 351 - 9*i], [1328, 344 - 9*i]], 28), 1.1, "guide")),
  );
  return {
    ...view("", "Beyond the rail", "Rafel loses sight of the boat at the edge of the fan. Four land. One rows back. Only then does Elie light the lamps as the ship turns east. The broken arrows show plans. Low relief marks the stony beach and the rocks the ship keeps clear of (units 14 and 46). The Majriti shore, the fan’s reach and the ships’ shapes and positions are schematic. The boats show successive moments on different scales.", [
      voyage("Nadia and three men", "Chapter I · units 12–14, 39, 45",
        "Rafel sees the boat leave. Only the reader follows it all the way in.", [
          visit("boat/start", "Silver Wake", "Lights out", "12–14", "The last lantern goes dark as the ship enters a shallow bay under the white moon.", "rafel"),
          visit("boat/sight", "Last glimpse", "The boat disappears", "45", "From the rail Rafel loses the boat in the dark before it lands. He trusts Nadia to divide the party.", "sight"),
          visit("boat/beach", "Majriti beach", "Four on the strand", "14, 39", "Nadia and three men find others waiting. The publisher’s synopsis counts only two arrivals, including the merchant. Chapter I keeps Rafel aboard.", "nadia"),
        ]),
      voyage("Ghazzali al-Siyab", "Chapter I · units 16–19, 39", "Nadia sees him go. What follows is the plan.", [
        visit("ride/beach", "Majriti beach", "A waiting party", "16–19", "Men whom Rafel has arranged to meet the boat take al-Siyab inland.", "ghazzali"),
        visit("ride/inland", "Al-Siyab rides off", "A long way round", "16–19, 39", "He plans two days south and two east, then a turn north for the landward gates of Abeneven. The last leg has no stated length.", "detour"),
      ]),
      voyage("The lone rower", "Chapter I · units 39, 46", "One of the three men takes the boat back alone.", [
        visit("row/beach", "Majriti beach", "Three stay ashore", "39–42", "With al-Siyab gone, Nadia and the third man have mules waiting. They plan to join the coastal road before dawn.", "pair"),
        visit("row/alone", "One man returns", "The crossing back", "39", "The boat is already on its way back when the narrator accounts for all four passengers.", "rower"),
        visit("row/ship", "Silver Wake", "Made fast", "46", "They secure the boat. Rafel can give Elie the order to weigh anchor.", "fast"),
      ]),
      voyage("Rafel and Elie", "Chapter I · units 45–48", "Now they want the Silver Wake to look like an ordinary merchant ship.", [
        visit("wake/rail", "Silver Wake", "Still aboard", "45–46", "Rafel has to trust the plan. His order waits until the boat is back.", "rafel"),
        visit("wake/east", "East under lights", "Elie lights the lamps", "46–48", "Elie anticipates the need for lights as they sail clear of the rocks. They are bound for Abeneven.", "east"),
      ]),
    ]),
    geography: {chart: "land", night: true, climate: "none", symbolScale: .65, cartouche: [248, 720], compass: [1278, 119]},
    scene, anchors,
    land: {coast: [coast], hills, roads: []},
    places: {
      settlements: {
        "Silver Wake": mark(ship, -38, 58), "Last glimpse": mark(sight, 0, -124),
        "Majriti beach": mark(beach, -27, 55), "Al-Siyab rides off": mark(inland, -82, 0),
        "One man returns": mark(rower, 0, 62), "East under lights": mark(east, 0, 49),
      },
      titles: {
        "Middle Sea": [554, 93, 0, 34, "sea"], "Rafel at the rail": [266, 400, 0, 17, "sea"],
        "Lights out": [87, 260, 0, 17, "sea"],
        "Four aboard": [659, 467, 0, 17, "warning"], "Bound for Abeneven": [1025, 158, 0, 19, "sea"],
        "Majriti coast": [261, 650, 0, 31, "polity"], "Nadia and her companion": [942, 708, 0, 18, "plain"],
        "By the coast": [1147, 602, 0, 21, "warning"],
        "Dashes show planned rides": [246, 906, 0, 19, "warning"],
        "Two days south": [540, 812, 0, 18, "warning"], "Two days east": [918, 905, 0, 18, "warning"],
        "Then north": [1290, 797, 0, 18, "warning"],
      },
    },
    passages: [
      {from: "Silver Wake", to: "Last glimpse", via: [[479, 356]], mode: "sea"},
      {from: "Last glimpse", to: "Majriti beach", via: [[760, 489]], mode: "sea"},
      {from: "Majriti beach", to: "Al-Siyab rides off", via: [[771, 667]], mode: "land"},
      {from: "Majriti beach", to: "One man returns", via: [[615, 510]], mode: "sea"},
      {from: "One man returns", to: "Silver Wake", via: [[366, 386]], mode: "sea"},
      {from: "Silver Wake", to: "East under lights", via: trail, mode: "sea"},
    ],
  };
}

// The return to the rail lies *after* the parting in reading order and
// *before* the landing in story order. The second mention of al-Siyab
// supplies a repeated moment against which to see that reversal.
function timeline() {
  const scenes = [
    ["dark", 1, "Last light out", "12", "The ship’s last lantern goes out. The narrator has chosen a beginning."],
    ["bay", 2, "Into the bay", "13", "The second moon has yet to rise. A shallow bay offers secrecy within reach of Abeneven."],
    ["boat", 3, "The boat goes down", "14", "Three men and one woman will make the crossing."],
    ["land", 5, "Four ashore", "14, 16, 39", "The narrator sends four to the beach. Nadia later accounts for each of the men who came with her.", "main", true],
    ["ride", 6, "Al-Siyab rides off", "16–19", "Nadia watches him leave with the men who met them. The turn towards Abeneven lies ahead."],
    ["row", 7, "One rows back", "39", "Nadia’s thoughts turn from Rafel’s private life to the boat. One man is rowing back alone."],
    ["gone", 6, "Already inland", "39", "The account of the three men takes us back to the departure Nadia watched.", "recap"],
    ["sight", 4, "Lost from the rail", "45", "Rafel loses sight of the boat on the outward crossing. Only here do we learn how much of the landing he must take on trust.", "flashback", true],
    ["fast", 8, "Boat made fast", "46", "The boat returns to the Silver Wake before Rafel gives the order.", "main", true],
    ["order", 9, "Weigh anchor", "46", "Rafel tells Elie to get the ship under way for the east."],
    ["lit", 10, "Lights again", "46–48", "Elie has the lamps relit. Now it suits them to be seen sailing in the guise of merchants."],
  ];
  const events = scenes.map(([id, t, name, units, note, narrativeRole = "main", major], i) => ({
    id, t, name, order: i + 1, readingOrder: i + 1, segment: "night", orderSegment: "telling",
    track: "crossing", date: "Unit " + units.split(/[–,]/)[0], narrativeRole, major,
    kind: major ? "revelation" : "milestone", books: [title], ...cite(units, note),
  }));
  const tick = (t, label, segment) => ({t, label, segment, major: true});
  const reading = {id: "telling", t0: 0, t1: scenes.length + 1};
  const story = {id: "night", t0: 0, t1: 11};
  return {
    ...view("-timeline", "The night told twice",
      "Read right for the order of the telling and up for the order of the crossing. A small dip recalls al-Siyab’s ride. The deeper dip returns to the boat before it touched land.",
      [{name: "From darkness to light", refs: [0], time: "Chapter I · units 12–48",
        stops: events.map(e => e.name),
        note: "Follow the telling through the parting on the beach. The cut to Rafel at the rail takes us back to the outward crossing."}]),
    geography: {
      chart: "timeline", archetype: "warp", calendar: "Chapter I · One spring night off the Majriti coast", cartouche: [297, 50],
      chronology: {
        basis: "Chapter I, units 12–16 and 39–48. The narrator counts the passengers, Nadia sees the party split and only then does Kay return to Rafel’s last glimpse before the landing.",
        uncertainty: "The steps mark sequence. The crossing has no measured duration. Al-Siyab’s departure appears twice. His projected days of riding lie outside this night.",
        travel: "The lone rower is already on his way back when Nadia accounts for the three men. The order to sail east waits until the boat is secure.", refs: [0],
      },
      warp: {
        mode: "narrative", readingScale: {unit: "passage", segments: [reading]},
        storyScale: {unit: "moment", segments: [story]}, storyLabel: "Order of events",
        storyTicks: [tick(1, "Dark ship", "night"), tick(4, "Offshore", "night"), tick(6, "Parting", "night"),
          tick(8, "Return", "night"), tick(10, "Lit ship", "night")],
      },
      axis: {label: "Order of telling", ticks: [tick(2, "The teller", "telling"), tick(6, "Nadia", "telling"), tick(9.5, "Rafel", "telling")]},
      tracks: [{id: "crossing", label: "The crossing", tint: "#315875", kind: "thread"}],
      events,
      annotations: [
        {at: [253, 171], width: 365, title: "A count in the dark",
          text: "The teller counts four passengers in unit 14. Nadia identifies each man by what he does on land. Her thoughts about the partnership fill the long space between the two counts."},
        {at: [803, 157], width: 346, title: "Lights out, lights on",
          text: "The captain wants the ship invisible as it enters the bay in unit 12. In unit 46 Elie wants to be seen again. A merchant on an ordinary voyage has every reason to show lights."},
        {at: [436, 746], width: 320, title: "One ride, told twice",
          text: "The small dip from the lone rower to al-Siyab recalls the departure in unit 16. Nadia can see the rider leave. His long detour still lies ahead."},
        {at: [986, 759], width: 336, title: "The missing stretch",
          text: "The deep dip in unit 45 takes us back to the rail, before the landing. For Rafel the next sure sign comes in unit 46, when the boat is back alongside."},
      ],
      links: [
        {from: "ride", to: "gone", label: "One departure", kind: "convergence", books: [title],
          ...cite("16, 39", "Al-Siyab has already set out by the time we count the three men again.")},
        {from: "fast", to: "order", label: "Safe aboard", kind: "causal", books: [title],
          ...cite("46", "Once they secure the boat, Rafel orders Elie east.")},
      ],
    },
  };
}

// Keep the rumour entirely off the descent line. The only tie to the
// children is responsibility. No spouse or implied marriage is needed.
function kin() {
  const t = tree({rows: [202, 467, 782], left: 126, right: 1274, gap: 214});
  const card = (id, row, name, epithet, unit, note, options = {}) =>
    t.person(id, row, name, epithet, {w: 240, h: 76, size: 18, house: "home", ...cite(unit, note), ...options});
  card("parents", 0, "Rafel’s parents", "In Sillina", "38, 49–50",
    "Nadia knows where Rafel’s parents live. He remembers them taking him into exile as a child.", {kind: "lineage"});
  card("brother", 1, "Younger brother", "Born after the expulsion", "49–50",
    "Rafel fixes the moment of the family’s loss by the absence of his younger brother, still to be born.");
  card("rafel", 1, "Rafel ben Natan", "Child of the expulsion", "38, 49–50",
    "Nadia knows he sends money to Sillina. Rafel thinks of supporting his parents and two children. He leaves much of his life unexplained.",
    {solid: true, major: true});
  card("nadia", 1, "Nadia", "A stake in the ship", "24–25, 34–35, 38",
    "She trusts Rafel with her money. After three years she owns almost a quarter of the Silver Wake, yet she cannot say whether he is married.", {house: "ship"});
  card("children", 2, "Two children", "In Rafel’s care", "49–50",
    "Rafel counts two children among the people he wants to provide for. He gives neither their names nor their parentage.",
    {kind: "lineage", house: "care", major: true});
  const tie = (from, to, kind, label, units, note) => t.link(from, to, kind, {
    label, pinLabel: true, note: cite(units).locator + " · " + note,
  });
  tie("parents", "rafel", "parent", "Son", "49–50", "Rafel was a child old enough to remember the loss of home.");
  tie("brother", "rafel", "kin", "Brothers", "49–50", "Only Rafel had been born when the family fled.");
  tie("rafel", "nadia", "bond", "Partners", "24–25, 34–35", "She has a growing stake in the ship and its earnings.");
  tie("rafel", "children", "bond", "Cares for", "49–50", "Rafel counts two children in his care.");
  const {nodes, edges, crossings} = t.layout();
  if (crossings.length) throw Error(crossings.join("\n"));
  const text = (x, y, words, size = 22, italic = false) => ({at: [x,y], text: words, size, italic});
  const vignette = (name, unit, note, marks) => ({name, ...cite(unit, note), marks});
  const outline = pts => "M" + pts.map(p => p.map(K.round).join(" ")).join(" L") + " Z";
  const exile = (x, h, fill) => F.person(x, 260, {plain: true, scale: h/16, pose: "walk"}).lines
    .map(s => ({path: outline(s.points).slice(0, -2), stroke: fill, weight: s.weight}));
  const circles = (x, y, dashed) => ({path: outline(K.ring(x, y, 24, 24, 34)), stroke: "trim", weight: 2.5,
    ...(dashed ? {dash: [6, 6]} : {fill: "trim"})});
  return {
    ...view("-kin", "Whom Rafel supports", "Nadia can trace money to Sillina more easily than she can trace a family. Rafel’s memories supply his brother and his parents. The dashed ties show partnership and responsibility. The two children stay unnamed."),
    geography: {
      chart: "genealogy", cartouche: [700, 44], subtitle: "What Nadia hears and what Rafel remembers",
      houses: [
        {id: "home", name: "Rafel’s family", color: "#305875"}, {id: "ship", name: "Silver Wake", color: "#995339"},
        {id: "care", name: "Rafel’s care", color: "#397566"},
      ],
      nodes, edges, unions: [],
      bands: [
        {id: "known", left: 40, right: 1360, top: 106, bottom: 542, label: "Family and trade"},
        {id: "support", left: 40, right: 867, top: 619, bottom: 882, label: "Responsibility"},
        {id: "report", left: 909, right: 1360, top: 619, bottom: 882, label: "Hearsay"},
      ],
      vignettes: [
        vignette("Into exile", "49–50", "The silhouettes stand for Rafel and his parents when they had to leave home.", [
          ...exile(176, 102, "pen"), ...exile(247, 60, "trim"), ...exile(316, 102, "pen"),
          text(246, 314, "One child in exile", 26), text(246, 348, "His brother is still to come.", 20, true),
        ]),
        vignette("Payments", "30–31, 38", "Nadia knows money goes to Sillina. She cannot account for all the people in Rafel’s private life.", [
          text(1154, 173, "Money goes to Sillina", 26), text(1154, 219, "Nadia knows where his parents live.", 20, true),
          text(1154, 253, "Is he married? She cannot say.", 20, true),
        ]),
        vignette("Rafel’s count", "49–50", "Responsibility is all he confirms about the two children.", [
          circles(210, 686), circles(282, 686),
          text(246, 763, "Two in his care", 26), text(246, 804, "He leaves their kinship open.", 20, true),
        ]),
        vignette("What Nadia hears", "38", "All the claims about sons come by hearsay, including the count of two.", [
          ...[1088, 1160, 1232].map(x => circles(x, 686, true)),
          text(1160, 763, "Two sons? Three?", 26), text(1160, 804, "Nadia has heard both counts.", 20, true),
        ]),
      ],
    },
  };
}

// Keep the four passenger paths fixed. Selecting the merchant leaves his
// offshore sightline and the return bright, with the beach in the gap.
function board() {
  const spec = [];
  const claim = (id, name, units, note) => ({id, name, books: [title], ...cite(units, note)});
  const card = (id, box, tint, name, text, units, note, extra) => spec.push({
    mark: "card", box, tint, title: name, text, size: 23, ...claim(id, name, units, note), ...extra,
  });
  const link = (from, to, tint, name, units, note, extra) => spec.push({
    mark: "link", tint, from, to, weight: 3, arrow: "end", ...claim(from + "-" + to, name, units, note), ...extra,
  });
  const label = (at, text, size, style = "caption", tint = "ink") => spec.push({mark: "text", at, text, size, style, tint});
  spec.push(
    {mark: "band", box: [40, 216, 1320, 142], tint: "ink", label: "Deck", size: 15},
    {mark: "band", box: [40, 377, 1320, 216], tint: "blue", label: "Boat", size: 15},
    {mark: "band", box: [40, 611, 1320, 294], tint: "gold", label: "Shore", size: 15},
  );
  label([708, 91], "What can Rafel see?", 39, "title");
  label([708, 143], "He sees the boat go. The reader sees it land.", 24);
  card("synopsis", [1042, 65, 287, 95], "ink", "Two in the synopsis", "One is the exiled merchant.", "14, 39, 45",
    "The publisher’s synopsis puts the merchant ashore. In Chapter I the merchant watches from the ship. Follow the four separate paths below.",
    {shape: "page", locator: "Publisher’s About section · coastal landing and Chapter I · units 14, 39, 45"});

  card("rafel", [109, 245, 186, 78], "red", "Rafel", "At the rail", "45",
    "The boat disappears in the dark. Rafel trusts Nadia to get ashore, separate the party and reach the city. He sees none of this.", {weight: 3, size: 29});
  spec.push({mark: "dot", at: [534, 284], r: 18, label: "Out of sight", side: "right", size: 28, tint: "red", shape: "cross",
    ...claim("sight", "Last glimpse offshore", "45", "The boat slips out of sight before anyone lands. This earlier moment comes to us only after the scene on the beach.")});
  card("fast", [943, 249, 176, 70], "red", "Made fast", "The boat is back.", "46", "The boat comes alongside. Rafel waits until it is secure.");
  card("east", [1171, 249, 163, 70], "blue", "East", "Elie lights the lamps.", "46–48", "Rafel orders Elie east. The ship can show her lights again on the way to Abeneven.");
  link("rafel", "sight", "red", "Rafel’s sightline", "45", "The line of vision ends offshore.", {weight: 7, arrow: "none"});
  link("rafel", "fast", "red", "Waiting aboard", "45–46", "From the loss of the boat to its safe return, Rafel has to rely on the plan.",
    {onFocus: "rafel", via: [[333, 224], [899, 224]], line: "dotted", weight: 2});
  link("fast", "east", "red", "The order", "46", "Only after the return does Rafel tell Elie to weigh anchor.");
  label([827, 289], "He waits.", 22);

  const paths = [
    ["rower", "One man", "blue", [847, 635], "He has to take the boat back alone."],
    ["ghazzali", "Al-Siyab", "orange", [736, 716], "Nadia watches Ghazzali al-Siyab ride off with the men who met them."],
    ["third", "The third man", "teal", [629, 790], "He is to ride with Nadia. The sample leaves him unnamed."],
    ["nadia", "Nadia", "teal", [520, 853], "Nadia takes stock of all three men on shore. She disguises herself before they join the road."],
  ];
  for (const [i, [id, name, tint, at, note]] of paths.entries()) {
    const y = 429 + i * 44;
    spec.push(
      {mark: "dot", at: [300, y], r: 10, label: name, side: "left", size: 22, tint,
        ...claim(id + "-out", name + " aboard", "14, 39", "The narrator counts three men and a woman. Nadia’s account of the split identifies this passenger.")},
      {mark: "dot", at, r: 12, tint, ...claim(id, name + " ashore", "14, 16, 39–42", note)},
    );
    const x = at[0];
    link(id + "-out", id, tint, name + " lands", "14, 39", note, {
      via: [[x - 105, y], [x - 38, y + 34]], weight: 4, arrow: "none",
    });
  }
  label([901, 455], "The same boat", 20);
  label([902, 484], "One man aboard", 20);
  link("rower", "fast", "blue", "One man rows back", "39, 46", "The passenger who takes the boat back is the only one to rejoin Rafel.",
    {via: [[1031, 562]], weight: 4});

  card("ride", [854, 685, 205, 62], "orange", "Inland", "Al-Siyab rides away.", "16–19, 39",
    "Nadia has seen the departure. His way into the city is still a plan.");
  card("pair", [854, 775, 205, 86], "teal", "Still on shore", "Two mules await them.", "39–42",
    "Nadia and the remaining man prepare to ride. She dresses for the journey in the dark.");
  card("detour", [1123, 685, 211, 62], "orange", "By the gates", "South, east, then north", "16–19",
    "The plan allows two days south and two east. No duration is given for the final turn north to Abeneven.", {line: "dashed"});
  card("road", [1123, 775, 211, 86], "teal", "By the coast", "Before daybreak", "39–42",
    "They intend to join the main road before dawn. The sample ends short of their arrival.", {line: "dashed"});
  link("ghazzali", "ride", "orange", "The waiting men", "16–19", "Al-Siyab leaves the beach with the men Rafel has arranged to meet them.");
  link("third", "pair", "teal", "The remaining man", "39", "One of the three men remains with Nadia.");
  link("nadia", "pair", "teal", "Nadia’s disguise", "39–42", "Nadia readies herself for the road.");
  link("ride", "detour", "orange", "The proposed circuit", "16–19", "The circuit is still ahead of al-Siyab.", {line: "dashed"});
  link("pair", "road", "teal", "A planned ride", "39–42", "The two expect to take the road to Abeneven.", {line: "dashed"});
  label([262, 717], "Four land", 34, "title");
  label([262, 762], "One returns to the ship.", 23);
  label([262, 798], "Three stay ashore.", 23);
  label([262, 856], "Dashes show plans.", 20, "caption", "teal");

  return {
    ...view("-watch", "Four ashore", "Choose Rafel to follow his watch. His line ends offshore. Trace each passenger down to the beach. One comes back, one leaves with the waiting men and two prepare to ride. Dashes lead only to plans. The four paths show the passengers of one boat."),
    geography: {chart: "diagram", archetype: "board", preferDark: true, cartouche: [232, 113], subtitle: "One crossing · Chapter I", spec},
  };
}

function write(dir, sheet) {
  const {anchors, ...body} = sheet;
  const {spec} = writeSheet(dir, body);
  if (anchors) {
    // The kit checks point pairs. The reader can also resolve named points.
    const nameOf = new Map(Object.entries(anchors).map(([k,p]) => [p, k]));
    const vertex = p => nameOf.get(p) || p;
    writeJSON(spec, {...JSON.parse(fs.readFileSync(spec, "utf8")), anchors});
    writeJSON(path.join(dir, "land.json"), {...body.land, coast: body.land.coast.map(c => c.map(vertex))});
    for (const place of Object.values(body.places.settlements)) place.at = vertex(place.at);
    writeJSON(path.join(dir, "places.json"), body.places);
  }
  console.log(sheet.id, weigh(spec).bytes, "bytes");
}
const views = { [group]: land, [group + "-timeline"]: timeline, [group + "-kin"]: kin, [group + "-watch"]: board };
for (const [id, make] of Object.entries(views)) {
  if (!process.argv[2] || path.basename(process.argv[2]) === id) write(process.argv[2] || path.join("data", id), make());
}
