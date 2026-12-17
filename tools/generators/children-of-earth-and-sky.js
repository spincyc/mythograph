// node tools/generators/children-of-earth-and-sky.js [data/children-of-earth-and-sky-…]
// Enlarge the bay to show the sight lines in II. The longer roads are schematic.
const fs = require("node:fs");
const path = require("node:path");
const { writeSheet, writeJSON, weigh } = require("../kit/write");
const K = require("../kit/shapes");
const F = require("../kit/figures");
const B = require("../kit/buildings");
const { clip } = require("../kit/map");

const group = "children-of-earth-and-sky";
const title = "Children of Earth and Sky";
const [[, court], [, bay], [, kay], [, allbery], , , [, questions]] = require("../../data/plates/kay.json")[group].sources;
// The edition locators follow the four parts and 26 numbered chapters. The
// publisher's English selection stops inside II. Later passages were checked
// in an unlinked transcription of the Russian translation, without page claims.
const translated = section => "Guy Gavriel Kay, Дети земли и неба (AST, 2017, Russian transcription) · " + section;
const sources = [
  bay, kay, court, questions,
  translated("Principal characters · Seressa, Senjan, Dubrava, Asharias and the djanni"),
  translated("Part I, III–V · the Council of Twelve, the Valeri exile and the loading of the Blessed Ingacia"),
  translated("Part I, VI and Part II, VII–VIII · the raid, the trainees’ duel and the passengers left aboard"),
  translated("Part II, IX–XI · the Orsat attack, the settlement and Marin’s account of the wall"),
  translated("Part II, XII · Sinan, the succession and the Djivo caravan"),
  translated("Part III, XIII–XVII · the imperial road, the siblings in the wood and the parting at the village"),
  translated("Part IV, XVIII–XXI · the count on Sinan, Skandir’s camp and the fight for the guns"),
  translated("Part IV, XXII–XXIV · the two portraits, the succession and the withdrawal"),
  translated("Part IV, XXV · the farms, the road west, the artist and the sanctuary"),
  translated("Part IV, XXVI · Senjan, the Djivo guards, two cups in Obravic and the closing generations")
];
const limits = "Later scenes follow an unlinked Russian transcription. Chapter numbers refer to that text. Some names are transliterated.";
const evidence = (refs, locator, note) => ({ refs: [refs].flat(), locator, note });
function journey(id, name, note, list, major = false) {
  const visits = list.map(([slug, place, label, source]) => ({ id: id + "/" + slug, place, label, ...source }));
  return { name, note, major, stops: visits.map(v => v.place), refs: [...new Set(visits.flatMap(v => v.refs))], visits };
}
const cite = (locator, note, refs = [0]) => ({ locator: "Bay excerpt · " + locator, note, refs });
const breeze = cite("first warning, just after Tico at the prow",
  "The elder Neven notices the wind first. He borrows Danica’s senses. She becomes aware of the change as his warning reaches her in thought.");
const lull = cite("pause at the oars, before the wisewomen",
  "Danica fears a bura could spoil her shot. The breeze eases. She stops rowing to watch. Her grandfather falls quiet, and nothing here says she has shut him out.");
const flight = cite("the pyre and the flight at ten",
  "After the raid Danica escapes to Senjan with her mother and maternal grandfather. Her father and older brother die. The raiders carry off the younger boy.");
const lamp = cite("second flash on the headland",
  "Danica sees the light again. Tico growls. She hushes him and rows north, still watching the water to the west.");
const sheet = (suffix, name, note, limits, geography, sources = [bay], routes = [], extra = {}) => ({
  id: group + suffix, companion: group, title, name, author: "Guy Gavriel Kay", category: "Fantasy",
  preview: [0, 0, 1400, 960], note, geography: { ...geography, sources },
  // The kit checks linked citations. The compiler also accepts printed ones.
  sources: sources.filter(s => s.startsWith("https://")), books: [{ title, sources, limits, routes }], ...extra
});
const rounded = points => points.map(p => p.map(K.round));
const close = points => [...points, points[0]];

// A single boat big enough to show its two occupants. The dog is out at the prow.
function boat(x, y, scale) {
  return K.place(K.group(
    F.dog(13, -3, { gait: "stand", tint: "#aa8653" }),
    F.person(-2, 0, { pose: "sit", plain: false, hair: "#eebd66", tint: "#86b4d5", hat: "long" }),
    F.boat(0, 0, { crew: 0, w: 44, tint: "#b14b34" }),
    K.shape(K.ribbon([[2, -8], [-10, 5]], 0.5, 1), "interior", "#b68f56")
  ), x, y, { scale, flip: true });
}

function bayMap() {
  const anchors = { strand: [1040, 606], boat: [662, 590], bow: [662, 339], headland: [683, 197] };
  const { strand, boat: afloat, bow, headland } = anchors;
  const shore = (points, seed) => rounded(clip(K.rough(points, { amp: 12, seed }), [-8, -8, 1408, 968]));
  const island = shore([[317, 236], [342, 288], [400, 354], [380, 412], [412, 459], [381, 530],
    [360, 571], [350, 654], [298, 674], [253, 729], [192, 660], [171, 579], [182, 522],
    [153, 443], [209, 400], [221, 320], [275, 297]], 30);
  // Danica places the raiders’ pass east of town. Mirko remembers her family
  // beyond the mountains. Break the inland spine at the pass, leaving Hrak
  // and both channels free of conjectural peaks.
  const ridges = [
    [[1041, 53], [1117, 90], [1177, 77], [1218, 147], [1277, 166], [1311, 214]],
    [[1357, 335], [1350, 408], [1356, 471], [1336, 558], [1343, 592], [1295, 671], [1198, 693]]
  ];
  const hills = [
    [[903, 44], [981, 75], [1024, 142], [1098, 147], [1149, 196]],
    [[1065, 377], [1119, 338], [1113, 298], [1173, 261]],
    [[1283, 618], [1238, 645], [1175, 641]],
    [[1143, 912], [1059, 925], [982, 893], [918, 897]]
  ];
  const visits = [
    { id: "watch/strand", place: "The strand", label: "A stowaway",
      ...cite("opening, pushing off", "Danica tries to leave quietly. Tico jumps in and refuses to get out. Pushing him overboard would bring a volley of barking."),
      links: [{ label: "Where the story begins", hash: "#" + group + "-timeline?event=launch" }] },
    { id: "watch/wind", place: "Senjan bay", label: "The wind changes", ...breeze,
      links: [{ label: "Who notices first?", hash: "#" + group + "-wind?item=warning" }] },
    { id: "watch/bow", place: "Within bowshot?", label: "Two ways to look",
      ...cite("northward pull, then the shipped oars",
        "Danica rows closer to the headland. Her grandfather still doubts the range. She waits with her bow, looking between the lantern and the channel by Hrak."),
      links: [{ label: "The splash of oars", hash: "#" + group + "-wind?item=splash" }] }
  ];
  const passages = [
    { from: visits[0].place, to: visits[1].place, mode: "sea", via: [[932, 626], [809, 625]] },
    { from: visits[1].place, to: visits[2].place, mode: "sea", via: [[667, 458]] }
  ];
  const route = {
    name: "Danica and Tico", stops: visits.map(v => v.place), visits, major: true, refs: [0], time: "Early spring",
    note: "The moonless outing · From the strand to the lull, then north towards the signal. Danica never goes ashore on the headland in this passage."
  };
  const gold = "#f4c962";
  const light = (x, y, size) => K.place(K.group(
    K.shape(K.ring(0, 0, 7, 7), "glass", gold),
    K.times(12, i => {
      const a = i * Math.PI / 6, p = r => [r * Math.sin(a), r * Math.cos(a)];
      return K.shape(K.ribbon([p(10), p(i % 2 ? 18 : 26)], 3, 0.6), "glass", gold);
    })
  ), x, y, { scale: size });
  const [x, y] = afloat;
  const wind = K.times(3, i => {
    const px = x + 33 * i, py = y + 30 * i;
    return K.shape(K.ribbon(K.smooth([[px + 225, py - 274], [px + 197, py - 190], [px + 109, py - 148],
      [px + 46, py - 120], [px + 4, py - 90]], 17), 2, 8 - 1.8 * i), "glass", gold);
  });
  const wake = K.times(4, i => K.line(K.smooth([[x - 156 + 17 * i, y + 12 + 9 * i],
    [x - 16, y + 19 + 10 * i], [x + 165 - 21 * i, y + 10 + 10 * i]], 22), 1.5 - 0.2 * i, "canal"));
  const galley = (x, y) => K.place(K.group(
    F.boat(0, 0, { crew: 0, w: 76 }),
    K.shape(K.box(-29, -9, 56, 5), "interior", "#b04b34"),
    K.line(K.comb([-22, -6], [23, -6], 12, [-8, 14]), 1.1),
    K.line([[-5, -10], [-5, -26]], 1.2),
    K.shape([[-5, -26], [8, -26], [13, -23], [-5, -20]], "roof", "#a73427")
  ), x, y, { scale: 2.1 });
  const town = K.group(
    B.tower(1289, 522, { w: 46, h: 172, stuff: "stone", lit: false }),
    K.times(5, i => B.house(1100 + i * 33, 570, { floors: 2 + (i % 2), lit: false })),
    K.wall(1082, 558, 201, 31, { stuff: "stone" }), K.battlement(1082, 558, 201, { n: 13 }),
    B.gatehouse(1160, 590, { scale: 0.85 }),
    K.times(3, i => F.boat(1065 + 42 * i, 605, { crew: 0, turn: 7 }))
  );
  const reefs = [[421, 259], [469, 285], [453, 491], [436, 547], [388, 702], [825, 724], [944, 479],
    [965, 457], [766, 250], [782, 256]].map(([rx, ry], i) =>
    K.group(F.rock(rx, ry, { scale: (i % 3) * 0.4 + 1 }),
      K.line([[rx - 18, ry + 4], [rx - 3, ry + 6], [rx + 15, ry + 4]], 1, "canal")));
  // Mirko recalls trading across the bay. Keep the goods on Hrak so that
  // his earlier crossing cannot be mistaken for another boat on this watch.
  const trade = K.group(F.barrel(231, 560, { scale: 5.8 }), F.fish(306, 517, { scale: 2.5, turn: -9, tint: "#8eb9cb" }),
    F.fish(303, 547, { scale: 2.1, turn: 6, tint: "#a3bfbe" }));
  const scene = K.group(town, trade, reefs, galley(270, 145), galley(235, 836),
    light(...headland, 1.6), light(466, 318, 1), wind, wake, boat(x, y, 5.7),
    K.shape(K.ring(...bow, 8, 8), "glass", "#83b6c8"), K.line([[bow[0], bow[1] - 12], [bow[0], bow[1] - 78]], 1.2, "guide"),
    K.line([[bow[0] - 10, bow[1]], [518, 324]], 1.2, "guide"));
  // Keep the view from Danica's boat large enough to read both lanterns.
  // Beyond the pass and the blockade distances contract sharply.
  const project = ([px, py]) => [K.round(166 + 0.49 * px), K.round(115 + 0.49 * py)];
  const at = Object.fromEntries(Object.entries(anchors).map(([id, p]) => [id, project(p)]));
  const coast = [
    island.map(project),
    shore([[604, -23], [584, 73], [554, 141], [510, 164], [467, 194], at.headland, [537, 203], [595, 234],
      [621, 248], [663, 246], [673, 295], [651, 319], [669, 347], [655, 379], at.strand, [642, 456],
      [620, 494], [550, 544], [587, 575], [576, 616], [636, 633], [632, 682], [655, 724], [726, 752],
      [788, 745], [841, 776], [904, 748], [973, 754], [1060, 743], [1182, 768], [1228, 702], [1253, 692],
      [1288, 749], [1358, 729], [1418, 740], [1419, -33]], 17),
    shore([[-42, -32], [360, -37], [307, 64], [235, 89], [190, 143], [155, 151], [117, 230], [124, 275],
      [95, 306], [123, 361], [113, 428], [54, 453], [50, 554], [-41, 589]], 38),
    shore([[507, 714], [566, 720], [585, 742], [543, 765], [495, 741]], 92),
    shore([[776, 869], [813, 839], [888, 825], [919, 850], [858, 867], [789, 897]], 25),
    shore([[1015, 976], [1118, 892], [1182, 880], [1235, 842], [1274, 865], [1377, 842], [1416, 807], [1424, 979]], 91)
  ];
  const settlements = {
    "The strand": { at: at.strand, offset: [36, 30], kind: "illustrated" },
    "Senjan bay": { at: at.boat, offset: [0, 46], kind: "illustrated", major: true },
    "Within bowshot?": { at: at.bow, offset: [0, 24], kind: "illustrated" }
  };
  function site(name, x, y, kind, offset = [8, -10], major = false, minZoom = 1) {
    settlements[name] = { at: [x, y], kind, major, offset, minZoom };
  }
  site("Hrak Island", 300, 330, "illustrated", [0, -6], true);
  site("The northern galley", 298, 186, "illustrated", [0, 26]);
  site("South of the walls", 641, 465, "landmark", [-9, 17]);
  site("Seressa", 117, 230, "port", [-12, -16], true);
  site("Mylasia", 62, 346, "city", [11, 5]);
  site("The convent", 72, 184, "temple", [8, -11]);
  site("Obravic", 734, 71, "capital", [10, -11], true);
  site("Khatib", 1202, 870, "port", [10, 19], true);
  site("Ammuz", 1322, 912, "camp", [-10, 18]);
  site("Candaria", 833, 841, "port", [8, 24], true);
  site("Blessed Ingacia", 291, 630, "illustrated", [0, 28], true);
  site("Dubrava", 630, 684, "port", [12, 20], true);
  site("The Straden", 665, 639, "landmark", [-8, -12]);
  site("Rector’s palace", 722, 610, "landmark", [9, -12]);
  site("Sinan", 546, 724, "temple", [-8, 25], true);
  site("The road inns", 800, 618, "landmark", [9, 22]);
  site("The ambush", 920, 601, "battlefield", [-10, -11], true);
  site("The village", 990, 556, "landmark", [9, -12]);
  site("Skandir’s camp", 1009, 688, "illustrated", [-10, 17]);
  site("Trakesia", 1156, 735, "landmark", [-13, -11]);
  site("Asharias", 1225, 673, "capital", [-13, 18], true);
  site("Hippodrome", 1323, 642, "ruin", [-8, -12]);
  site("Khalif’s palace", 1246, 543, "landmark", [-10, -10]);
  site("Second palace", 1330, 492, "landmark", [-8, -12]);
  site("The assassins", 1106, 618, "battlefield", [9, -10]);
  site("The army road", 1118, 458, "landmark", [10, 19]);
  site("The crossing", 1126, 309, "battlefield", [12, 17]);
  site("The guns", 1238, 387, "illustrated", [30, 2]);
  site("Forest camp", 993, 234, "illustrated", [-10, -13]);
  site("The pickets", 1084, 238, "illustrated", [9, 19]);
  site("The barn", 1138, 167, "landmark", [-10, 18]);
  site("Village sanctuary", 1188, 130, "temple", [12, 6]);
  site("Woberg", 1162, 56, "fortress", [10, 8], true);
  site("First farmhouse", 894, 296, "landmark", [8, 1]);
  site("The farms", 912, 345, "landmark", [9, 19]);
  site("Mountain pass", 820, 239, "pass", [0, 25], false, 2);
  site("Family house", 750, 387, "illustrated", [8, 18], false, 2);
  const point = name => settlements[name].at;
  const sailing = passages.map(p => ({ ...p, via: p.via.map(project) }));
  function leg(a, b, via, mode = "land") {
    sailing.push({ from: a, to: b, ...(typeof via === "string" ? { break: via } : { via, mode }) });
  }
  const sea = (a, b, via) => leg(a, b, via, "sea");
  sea("Hrak Island", "The northern galley", [[322, 259], [313, 225]]);
  sea("Hrak Island", "South of the walls", [[384, 448], [514, 480]]);
  sea("Khatib", "Candaria", [[1116, 814], [1008, 803], [915, 811]]);
  sea("Candaria", "Dubrava", [[761, 807], [680, 774], [614, 726]]);
  sea("Dubrava", "Seressa", [[499, 648], [350, 602], [220, 513], [195, 417], [173, 288]]);
  sea("Seressa", "Khatib", [[146, 352], [148, 553], [306, 755], [537, 843], [752, 919], [951, 898], [1092, 825]]);
  leg("Khatib", "Ammuz", [[1259, 895]]);
  leg("Seressa", "Obravic", "The ambassador recalls his instructions. He gives no route north.");
  leg("Mylasia", "The convent", [[49, 257]]);
  leg("The convent", "Seressa", [[97, 205]]);
  sea("Seressa", "Blessed Ingacia", [[152, 307], [160, 456], [220, 563]]);
  sea("Family house", "Blessed Ingacia", "The novel changes ships. The illustration marks the encounter offshore, with no fixed position.");
  sea("Blessed Ingacia", "Dubrava", [[392, 658], [507, 666], [590, 693]]);
  leg("Dubrava", "The Straden", [[647, 660]]);
  leg("The Straden", "Rector’s palace", [[699, 628]]);
  sea("Dubrava", "Sinan", [[591, 689], [572, 709]]);
  leg("Dubrava", "The road inns", [[666, 680], [734, 658]]);
  leg("The road inns", "The ambush", [[847, 605], [890, 605]]);
  leg("The ambush", "The village", [[941, 579]]);
  leg("The village", "Skandir’s camp", [[961, 609], [981, 657]]);
  leg("Skandir’s camp", "Trakesia", "Danica later places herself in Trakesia. The intervening raids have no continuous itinerary.");
  leg("Trakesia", "Obravic", "Years pass before Danica appears by the window. No route to the city is supplied.");
  leg("The village", "Asharias", [[1010, 606], [1106, 618], [1193, 651]]);
  leg("Asharias", "Khalif’s palace", [[1214, 605]]);
  leg("Khalif’s palace", "Hippodrome", [[1283, 580], [1317, 596]]);
  leg("Khalif’s palace", "Second palace", [[1294, 528]]);
  leg("Asharias", "The assassins", [[1193, 651]]);
  leg("The assassins", "The ambush", [[1010, 606]]);
  leg("The ambush", "Dubrava", [[847, 605], [800, 618], [734, 658], [666, 680]]);
  leg("The army road", "The ambush", [[1092, 524], [1044, 573], [984, 598]]);
  leg("The army road", "The crossing", [[1091, 399], [1110, 342]]);
  leg("The crossing", "Forest camp", [[1056, 267], [1028, 261]]);
  leg("Forest camp", "The pickets", [[1048, 245]]);
  leg("The pickets", "The barn", [[1108, 194]]);
  leg("The barn", "Village sanctuary", [[1173, 155]]);
  leg("Village sanctuary", "Woberg", [[1179, 89]]);
  leg("Family house", "Mountain pass", [[777, 330], [798, 286]]);
  leg("Mountain pass", "The guns", "The hundred travel northeast. The route to the artillery is only partly retraced.");
  leg("The guns", "Forest camp", [[1167, 350], [1126, 309], [1056, 267]]);
  leg("Forest camp", "First farmhouse", [[929, 264]]);
  leg("First farmhouse", "The farms", "Neven goes west, crosses a river and turns south. The intervening itinerary is unknown.");
  leg("The farms", "Mountain pass", [[891, 308], [864, 265]]);
  leg("Family house", "Dubrava", "The last conversation places Neven in Dubrava following a voyage south. His ports of call are unknown.");
  const roads = sailing.filter(p => p.via && ["The strand", "Senjan bay", "Seressa", "Dubrava", "Blessed Ingacia", "Candaria",
    "Khatib", "The road inns", "Family house", "The army road", "The pickets", "The barn", "Village sanctuary", "The crossing", "Forest camp", "The farms", "The village"]
    .includes(p.from)).map(p => ({ kind: p.mode === "sea" ? "sealane" : "track", points: [point(p.from), ...p.via, point(p.to)] }));
  const routes = [route];
  function trail(id, name, note, list) {
    routes.push(journey(id, name, note, list.map(([slug, place, label, refs, loc, note]) =>
      [slug, place, label, evidence(refs, loc, note)]), true));
  }
  trail("mirko", "Mirko of Hrak", "Two crossings three days apart. The supply run lets Mirko hear the plan. The wine run lets him warn Danica.", [
    ["island", "Hrak Island", "Trade under the ban", 0, "II · Mirko’s dreams", "Mirko knows the penalties for carrying fish or wine to Senjan."],
    ["galley", "The northern galley", "A conversation aboard", 0, "II · the mercenaries", "One of a party supplying the galley, he hears men talking about burning the beached boats."],
    ["wine", "Hrak Island", "The next cargo", 0, "II · the casks", "The island stands for the home base between trips. The passage does not describe his return."],
    ["beach", "South of the walls", "A torch signal", 0, "II · three days later", "Four buyers meet the two casks on the beach. Mirko takes Danica aside and tells her what he heard."]
  ]);
  trail("faleri", "Orso Faleri", "The ambassador remembers a trade voyage from the quiet of his northern posting.", [
    ["home", "Seressa", "Ships of the family", 2, "I · the study", "When he was younger, Orso travelled east on the ships his father then owned."],
    ["grain", "Khatib", "A port in the east", 2, "I · the desert memory", "The merchant recalls the port from which he ventured inland."],
    ["tent", "Ammuz", "A night in the desert", 2, "I · stars above the tent", "An escort accompanies him. The stars and a spider bite remain vivid."],
    ["return", "Khatib", "The outward cargo", 2, "I · sailing with grain", "The port marks the inferred return to his ship before the grain voyage home."],
    ["envoy", "Seressa", "Orders from the Twelve", 2, "I · the assignment", "Years later the council instructs him to secure the emperor’s consent to destroy Senjan."],
    ["palace", "Obravic", "A remembered face", 2, "I · after the audience", "A memory of the lagoon makes him reconsider Rodolfo’s distracted greeting."]
  ]);
  trail("drago", "Drago’s first cargo", "The merchant gamble begins before the characters meet. An early spring wind brings the ship home ahead of its rivals.", [
    ["winter", "Khatib", "Waiting on the grain", [4, 5], "Cast · Dubrava · III, Marin looks for a sail · V, Drago’s recollection", "One Djivo vessel winters in this port. Drago risks the first favourable wind after consulting an astrologer."],
    ["wine", "Candaria", "Wine from the warehouse", 5, "V · after the lighthouse", "Drago adds wine to his cargo on the island."],
    ["gun", "Dubrava", "First ship of spring", 5, "III · a gun sounds · V, the owner boards", "The harbour gun announces the early return of the Blessed Ingacia. Marin joins the ship."],
    ["wool", "Seressa", "A new load", 5, "V · the docks", "The captain has to stow the bulky woollens that Marin bought for the east."]
  ]);
  trail("leonora", "Leonora’s two retreats", "A borrowed name lets Leonora leave the convent. On Sinan she takes charge of a second religious house.", [
    ["home", "Mylasia", "A forbidden lover", 5, "IV · Paolo’s death", "Her family removes Leonora after the discovery of her pregnancy."],
    ["child", "The convent", "Her child taken", [1, 5], "IV · birth and the offer", "The convent near Seressa is meant to be permanent. She takes an assignment to escape."],
    ["council", "Seressa", "A supposed wife", [1, 5], "IV · Miucci before the council", "The pair travel as a physician and his wife. Leonora is to report on Dubrava."],
    ["raid", "Blessed Ingacia", "Suddenly alone", [1, 6], "VI and VIII · the attack and the two women", "The physician dies in the raid. Kay describes a friendship that takes shape between the passenger and the archer in a morning."],
    ["arrive", "Dubrava", "Landfall", 6, "VIII · before the anchor drops", "The passengers arrive without the doctor whom the republic was expecting."],
    ["street", "The Straden", "Kata’s information", 7, "IX · on the way to the hearing", "Leonora and Danica stop to speak to Kata Matko before the council sits."],
    ["attack", "Rector’s palace", "Above the chamber", 7, "IX–X · the crossbow", "Leonora spots the danger overhead. The elder Djivo credits her with saving his son."],
    ["house", "Dubrava", "Return to the Djivos", 7, "X · after the settlement", "The party walks back through the city with the Djivo men."],
    ["sinan", "Sinan", "An office offered", [8, 12], "XII · the terrace · XXV, the memorial", "Eudoxia urges Leonora to take charge. The island becomes her home for more than twenty years."]
  ]);
  trail("danica", "Danica on the imperial road", "An archer joins a raid, becomes a merchant’s guard and leaves the caravan to fight beside Skandir.", [
    ["town", "Family house", "Leaving Senjan", [0, 6], "II · ambitions · VI, among the raiders", "The family house stands for the town she wanted permission to leave on a raid."],
    ["kukar", "Blessed Ingacia", "One of her own", 6, "VI · Marin draws his sword", "Danica kills Kukar Miho. Fear of reprisals by his kin makes going home dangerous."],
    ["guard", "Dubrava", "Hired protection", 7, "IX · at the palace", "At the hearing Danica identifies herself as a guard for the Djivos."],
    ["island", "Sinan", "A third presence", 8, "XII · the chamber on Sinan", "Danica sees the exiled empress in the room with Filipa."],
    ["return", "Dubrava", "Marin on the quay", 8, "XII · the boat back", "She returns with Pero while Leonora stays on the island."],
    ["inn", "The road inns", "On guard", 9, "XIV · lodgings", "The guards stay with the animals and goods at night. Danica is the only woman in the party."],
    ["wood", "The ambush", "Recognition", 9, "XV–XVI · ropes and arrows", "Helping Skandir brings her face to face with the brother taken at Antunic."],
    ["healer", "The village", "A leave-taking", 9, "XVII · the healer’s house", "The wounded find care. Danica tries to say goodbye to Marin before going south."],
    ["stream", "Skandir’s camp", "Learning to ride", 10, "XIX · the stream east of the road", "A captured horse and a dangerous night mark her entry into the band."],
    ["news", "Trakesia", "Away in the east", 13, "XXVI · news of the revolt", "She tells Marin where she was when she learned of the prince’s death."],
    ["cups", "Obravic", "The second cup", 13, "XXVI · at the window", "Danica locates Marin at his new posting and hears news of Neven."]
  ]);
  trail("pero", "Pero and the two palaces", "The painter travels with Marin. In the capital two men sit for him, only one by the khalif’s order.", [
    ["commission", "Seressa", "The duke’s choice", 5, "IV–V · Villani before the Twelve", "The duke wants an artist so young and eager that nobody will imagine he could spy."],
    ["passage", "Blessed Ingacia", "A sword below", 6, "VI · violence on deck", "Pero watches attempts at a ransom go wrong. The artist’s sword is below, with his servant."],
    ["land", "Dubrava", "A change of company", [6, 8], "VIII and XII · landing and caravan", "The painter comes ashore with the other survivors and joins the merchants bound east."],
    ["inn", "The road inns", "Beds shared", 9, "XIV · the leaking roof", "Pero can bear cramped lodgings better than some of the merchants."],
    ["bird", "The ambush", "A metal bird", 9, "XVI · the offerings", "The artist has touched an offering in the woods. He reports hearing a voice."],
    ["village", "The village", "A smaller party", 9, "XVII · departure in midmorning", "The caravan resumes its eastward journey without Danica."],
    ["city", "Asharias", "The old capital", 11, "XXII · Sarantium under Asharias", "The western artist tries to distinguish the city of the emperors beneath the present one."],
    ["gate", "Khalif’s palace", "A meeting at the gate", 11, "XXII · Marin’s letter", "The two men meet at the palace gate and walk across the square to the former sanctuary."],
    ["ruin", "Hippodrome", "Empty stands", [3, 11], "XXII · crossing the square · Kay, answer 4", "Marin leads Pero to the remains of the racing ground. Kay singles out the two friends here."],
    ["gurcu", "Khalif’s palace", "A western portrait", 11, "XXII · the paints", "The artist prepares to paint the khalif with materials he has brought east."],
    ["prince", "Second palace", "An illicit sitting", 11, "XXIII–XXIV · the night visits", "Cemal sits in another palace, placing his brother in danger."],
    ["truth", "Khalif’s palace", "The painter speaks", 11, "XXIV · the alibi", "Pero names the sitter. The khalif orders an escort west and lets him take Marin."]
  ]);
  trail("west", "The escort west", "Pero gets Marin out of Asharias. On the way back the merchant returns the favour.", [
    ["exit", "Asharias", "Leave at once", 11, "XXIV · the khalif’s warning", "The change of heir threatens unrest. The two friends depart under guard."],
    ["attack", "The assassins", "Concealed swords", 12, "XXV · the attack on the road", "Marin draws first and turns an attacker away from Pero."],
    ["ride", "The ambush", "No halt this time", 12, "XXV · after the attack", "They pass the scene of the earlier fight without slowing down or returning to the village."],
    ["gate", "Dubrava", "A debt acknowledged", 12, "XXV · through the gate", "The guards turn back. In a sanctuary Marin thanks Pero for saving his life."],
    ["return", "Sinan", "The visitor", 12, "XXV · the terrace", "Pero crosses to Leonora. He will return to the island in autumn for many years."]
  ]);
  trail("hundred", "The hundred from Senjan", "Sent to help Woberg, the force strikes the artillery instead. Its story reaches the fortress with one scout.", [
    ["home", "Family house", "A hundred volunteers", [3, 10], "Kay · answer 5 · XX, Bunic", "Senjan sends a hundred men northeast. The house marks their home town."],
    ["pass", "Mountain pass", "Into the interior", [0, 10], "II · the eastern pass · XX, the march", "The pass is the town’s established inland exit. Its use by this particular force is inferred."],
    ["guns", "The guns", "The artillery destroyed", 10, "XX · the night explosions", "The artillery is vulnerable after the general orders a withdrawal. Bunic watches the fire from the northwest."],
    ["stand", "Forest camp", "No clear retreat", 10, "XX–XXI · defence in the woods", "The Senjani fight on as the soldiers close in. The symbol covers their position and the ground of the last defence."]
  ]);
  trail("scout", "Tijan’s escape", "He crawls east past the fires, then turns north. Home lies southwest, but he has a report to deliver.", [
    ["wood", "Forest camp", "One of four", 10, "XXI · the rafts and the scouts", "Tijan slips away separately in a dead soldier’s uniform."],
    ["fires", "The pickets", "Between wood and water", 10, "XXI · the tethered horses", "He moves along the edge of the enemy camp before crawling into the trees."],
    ["coat", "The barn", "A different disguise", 10, "XXI · beyond the second stream", "He takes a farm worker’s clothes and later discards the uniform."],
    ["bells", "Village sanctuary", "Prayers aloud", 10, "XXI · the pond and bells", "After hearing a northern accent he goes another day. He prays before asking for food and directions."],
    ["report", "Woberg", "The story arrives", 10, "XXI · the account spreads", "The narrator traces the story to Woberg and then outward to the courts. The last leg follows the report."]
  ]);
  trail("neven", "The soldier who comes home", "Two roads take the soldier away from his army. He returns from the first. The other brings him to people who know his sister.", [
    ["column", "The army road", "Detached from the column", 9, "XIV · the fifty", "The detachment is sent to destroy Skandir’s band."],
    ["sister", "The ambush", "An offer refused", 9, "XVI · the prisoner", "He hears his old name and refuses to remain with his sister."],
    ["return", "The army road", "Back to his officer", 9, "XVII · hoofprints in the dusk", "He finds the track and rides back to report."],
    ["pursuit", "The crossing", "The pursuit", 10, "XX · the flash beyond the river", "While the main force turns back, his detachment runs north after the Senjani."],
    ["aftermath", "Forest camp", "The empty position", 10, "XXI · beyond the fence", "He inspects the deserted position as soldiers wonder how anyone could have slipped past them."],
    ["solitary", "First farmhouse", "He walks away", 10, "XXI · the low stone walls", "He turns west alone in uniform. A frightened family feeds him and offers a bed before he sets off again."],
    ["winter", "The farms", "Winter work", [3, 12, 13], "XXV–XXVI · Milena and her father · Kay, answer 4", "The fugitive learns the local language while working through winter. The translation counts four farms here. Kay recalls three in his interview."],
    ["pass", "Mountain pass", "The last descent", 13, "XXVI · a boy on watch", "An armed stranger comes down the wooded slope, dirty from the passage through the mountains."],
    ["welcome", "Family house", "The name at the gate", 13, "XXVI · the sentries", "Neven gives his name and is welcomed into his family’s house. The townspeople teach him seamanship."],
    ["guards", "Dubrava", "The Djivo guards", 13, "XXVI · what Marin tells Danica", "He comes looking for his sister and ends up training guards for her former employer."]
  ]);
  const trees = (x, y, n, step) => K.times(n, i =>
    F.tree(x + i * step, y + 5 * Math.sin(4 * i), { kind: "pine", h: 21 + (i * 13 % 23), tint: i % 2 ? "#5b856d" : "#789a70" }));
  const walls = K.times(3, i => K.group(
    K.wall(1268 + i * 6, 716 - 7 * i, 101 - 12 * i, 5, { stuff: "stone" }),
    K.battlement(1268 + i * 6, 716 - 7 * i, 101 - 12 * i, { n: 10, h: 3 })));
  // The plain symbols show the three walls of Sarantium, the opposing
  // lines in the forest and the distant fire Bunic sees from the northwest.
  const east = K.group(trees(920, 267, 6, 12), trees(862, 555, 10, 10),
    B.tent(995, 232, { scale: 0.9 }), B.tent(1085, 235, { scale: 1.2, stripe: "#ab4636" }),
    F.fire(1236, 385, { scale: 3.2 }), B.castle(1284, 88, { scale: 0.47 }),
    walls, B.gatehouse(1318, 721, { scale: 0.48 }), B.tent(1008, 687, { scale: 0.9 }),
    F.ship(290, 637, { scale: 0.81 }), B.tower(134, 143, { w: 22, h: 67 }),
    B.house(98, 143, { floors: 2 }), B.house(121, 151, { floors: 2 }),
    B.house(663, 96, { floors: 2 }), B.house(688, 101, { floors: 3 }));
  const places = { settlements, regions: {
    "The blockade": [197, 115, 669, 461], "The early cargo": [28, 122, 1333, 806],
    "Road to Asharias": [539, 413, 840, 392], "The pursuit": [836, 23, 525, 452]
  }, titles: {
    "Senjan": [736, 328, 0, 23, "polity"], "The garrison": [765, 271, 0, 13, "chamber"], "The eastern pass": [814, 222, 0, 16, "chamber"],
    "The southern galley": [281, 557, 0, 16, "chamber"], "A lantern on the headland": [537, 170, 0, 14, "chamber"],
    "A light clears Hrak": [412, 240, 0, 13, "chamber"], "Northeast wind": [580, 273, -33, 14, "sea"],
    "Neven feels it first": [479, 490, 0, 20, "chamber"], "through Danica’s senses": [479, 513, 0, 16, "chamber"],
    "Reefs and shallows": [401, 419, -78, 12, "sea"], "Mirko’s trade": [292, 410, 0, 15, "chamber"],
    "Sauradia": [961, 446, -12, 28, "polity"], "Imperial road": [1064, 665, 8, 17, "chamber"],
    "The march north": [1282, 282, -24, 19, "chamber"],
    "Seressini Sea": [318, 719, 10, 30, "sea"]
  } };
  return sheet("", "A watch on the bay",
    "The bay is enlarged. Follow the gold wind towards Danica, then the signal and the light off Hrak. Mirko, the grain ship and the raiders sail at different times. East of Dubrava the caravan and a detachment of soldiers meet on the imperial road. Farther north, Tijan carries the story of the guns towards Woberg.",
    "The eastern pass, reefs and Hrak follow the bearings in II. The emperor keeps a few soldiers in the tower behind the walls. The inland forests, city walls and buildings are symbols. The wider coasts and caravan and campaign distances are schematic. The watch ends with the first shot. III reports the skiff taken and the galleys recalled. The headland signal remains unattributed. " + limits,
    { chart: "land", night: true, climate: "none", allEstimated: true, cartouche: [361, 794], compass: [106, 793],
      scale: { label: "Senjan and the east · schematic" } }, sources, routes, { anchors: at, land: { coast, ridges: ridges.map(r => r.map(project)),
      hills: hills.map(r => r.map(project)), roads }, scene: K.group(K.place(scene, 166, 115, { scale: 0.49 }),
        east), places, passages: sailing });
}

// The kit needs numeric points for distance checks. Preserve their named anchors in
// the editable files once it has weighed the drawing, then recompile the result.
function generate(s) {
  const out = process.argv[2];
  if (out && path.basename(out) !== s.id) return;
  const { dir, spec } = writeSheet(out || path.join(__dirname, "../../data", s.id), s);
  if (s.anchors) {
    const read = file => JSON.parse(fs.readFileSync(file, "utf8"));
    const names = new Map(Object.entries(s.anchors).map(([id, at]) => [at.join(), id]));
    const named = p => names.get(p.join()) || p;
    writeJSON(spec, { ...read(spec), anchors: s.anchors });
    for (const v of Object.values(s.places.settlements)) v.at = named(v.at);
    for (const r of s.land.roads) r.points = r.points.map(named);
    s.land.coast = s.land.coast.map(c => c.map(named));
    writeJSON(path.join(dir, "places.json"), s.places);
    writeJSON(path.join(dir, "land.json"), s.land);
  }
  const { bytes, limit } = weigh(spec);
  console.log(s.id, bytes, "/", limit);
}

// Attention takes a detour through the elder Neven. Later rows distinguish
// Tico’s own cues from the accounts at the rail, in the wood and after Danica’s death.
function wind() {
  const text = (x, y, text, size = 24, style = "label", tint = "ink") => ({ mark: "text", at: [x, y], text, size, style, tint });
  const rule = (points, weight = 1.2, tint = "ink") => ({ mark: "rule", points, tint, weight });
  const mark = (id, name, source) => ({ id, name, ...source, books: [title] });
  function card(x, y, w, title, subtitle, source, tint = "ink", size = 27, shape = "plain") {
    return { mark: "card", box: [x - w / 2, y - 51, w, 102], title: title + "\n" + subtitle, shape, tint, size, weight: 3, ...source };
  }
  const breezeMark = (cx, cy, size = 1) => K.times(3, i => {
    const x = cx - (i % 2) * 8, y = cy + 23 * size * (i - 1);
    const p = [[-59, 0], [20 - 18 * i, 0], [42 - 18 * i, -1], [54 - 18 * i, -9], [48 - 18 * i, -20], [39 - 18 * i, -17]];
    return rule(rounded(K.smooth(p.map(([a, b]) => [x + a * size, y + b * size]), 4)), 3.4, "teal");
  });
  const dog = F.dog(170, 507, { gait: "stand", scale: 6.3 });
  const texts = [bay, court, questions,
    translated("Part I, VI · the dead physician follows Leonora to the ship’s rail"),
    translated("Part II, VII · the duel between the two djanni trainees"),
    translated("Part III, XVI · Danica calls for her grandfather beside the road"),
    translated("Part IV, XXVI · Danica and a granddaughter in the last paragraph")];
  function scene(x, y, w, titleText, subtitle, id, refs, loc, note, tint = "ink", size = 21) {
    return { mark: "card", box: [x - w / 2, y - 34, w, 68], title: titleText + "\n" + subtitle, shape: "round", tint, size,
      weight: 2, ...mark(id, titleText, evidence(refs, loc, note)) };
  }
  function next(from, to, id, name, refs, locator, note, tint = "teal") {
    return { mark: "link", from, to, tint, line: "dotted", weight: 2.5, arrow: "end",
      ...mark(id, name, evidence(refs, locator, note)) };
  }
  const spec = [
    ...breezeMark(139, 89, 1.1),
    text(311, 81, "Senjan bay", 27), text(311, 111, "Chapter II", 19, "caption"),
    text(1106, 64, "Perception", 19, "label", "teal"),
    text(1245, 64, "Thought", 19, "label", "red"),
    rule([[1065, 76], [1147, 76]], 4, "teal"), rule([[1206, 76], [1284, 76]], 4, "red"),
    text(1175, 113, "Dots follow the scene in time", 18, "caption"),
    rule([[46, 143], [1354, 143]]),
    text(131, 204, "Neven", 29), text(131, 232, "her grandfather", 19, "caption"),
    text(131, 335, "Danica", 29), text(131, 362, "at the oars", 19, "caption"),
    card(334, 333, 210, "Her senses", "The wind turns", mark("senses", "One set of senses",
      cite("the wind and the five senses", "Sight, smell, touch, hearing, taste. Danica thinks he shares all five. She cannot explain how.")), "teal", 24, "round"),
    card(596, 228, 284, "He notices first", "and warns her", mark("warning", "Neven warns Danica", breeze), "red", 30, "round"),
    card(840, 333, 208, "She knows", "as he tells her", mark("answer", "Danica’s quick reply",
      cite("the reply and his laughter", "She answers as if she already knew. His laugh catches the tiny delay she would like to deny.")), "red", 24, "round"),
    { mark: "link", from: "senses", to: "warning", bend: "arc", via: [[334, 205]], tint: "teal", arrow: "end",
      weight: 6, ...mark("borrow", "What he borrows", cite("first warning and Danica’s reply", "Her body supplies the evidence that he is quicker to read.")) },
    { mark: "link", from: "warning", to: "answer", bend: "arc", via: [[844, 205]], tint: "red", arrow: "end",
      weight: 6, ...mark("return", "Word reaches Danica", breeze) },
    text(587, 313, "She can shut", 21, "caption"), text(587, 338, "him out", 21, "caption"),
    { mark: "link", from: "answer", to: "senses", bend: "arc", via: [[589, 399]], tint: "teal",
      line: "dashed", weight: 3, ...mark("choice", "Who controls the exchange?",
        cite("after the name zadek", "Danica can cut off both conversation and perception. She recalls using this power for privacy on other nights.")) },
    rule([[973, 170], [973, 399]]),
    scene(1161, 214, 288, "A bura?", "Northeast wind", "bura", 1, "II · her protest after Neven laughs", "A stronger wind would make the sea dangerous and a bow almost useless. She considers the risk before the wind eases.", "teal"),
    scene(1161, 346, 288, "The wind eases", "She stops rowing", "lull", 0, lull.locator, lull.note),
    next("bura", "lull", "quiet", "No gale in the pause", 1, "II · her turn to watching", "Neven gives Danica space to look into the dark. The next exchange about second sight offers no explanation for how he felt the wind."),
    rule([[46, 422], [1354, 422]]),
    text(86, 478, "Tico", 25), text(133, 541, "at the prow", 19, "caption"),
    ...dog.structures.map(s => ({ mark: "shape", points: close(rounded(s.points)), tint: "ink", fill: "ink" })),
    scene(355, 489, 200, "A light blinks", "He growls", "growl", 0, lamp.locator, lamp.note, "teal"),
    scene(628, 489, 198, "Oars splash", "He stiffens", "splash", 0, "II · splash, then the light by Hrak", "Tico stiffens at the sound. Danica hears the incoming boat before its light clears the island.", "teal"),
    scene(901, 489, 211, "A second light", "It clears Hrak", "skiff", 1, "II · the shape against the island", "The moving light belongs to a boat. Danica has been watching this approach and the stationary light to the north.", "teal"),
    scene(1191, 489, 232, "A man speaks", "She draws her bow", "rocks", 1, "II · a voice over the water", "A man warns of rocks in Seressini. Danica understands his words before she can count the men with any confidence.", "teal"),
    next("growl", "splash", "watch", "The watch after the lull", 0, "II · northward pull to approaching oars", "Between these cues Danica rows north. She watches both the signal ashore and the channel where the boat will appear."),
    next("splash", "skiff", "delay", "Sound before light", 1, "II · by Hrak", "She hushes Tico again. The sequence tells us when the oars reach Danica’s ears, without measuring the dog’s hearing."),
    next("skiff", "rocks", "guide", "A guide in the dark", 1, "II · the headland debate", "Danica wants the lantern bearer questioned. Her grandfather considers whether a second guide might be aboard. Neither identifies the person ashore."),
    text(785, 549, "Danica hushes Tico twice. A voice from the skiff carries across the water.", 18, "caption"),
    rule([[46, 574], [1354, 574]]),
    text(141, 629, "The rail", 25), text(141, 656, "Chapter VI", 18, "caption"),
    scene(397, 635, 271, "A voice calls", "Miucci looks down", "rail", 3, "VI · the physician above the deck", "Dead on the deck, the physician perceives a command to stop Leonora. At first he has no idea who speaks to him.", "red"),
    scene(782, 635, 283, "Two push together", "At the rail", "push", [2, 3], "VI · the bare foot · Kay, answer 4", "Miucci has already called Leonora’s name. Near the rail he feels another presence pushing with him. Kay remembers Miucci’s intervention in his account of the scene.", "red"),
    scene(1173, 635, 295, "Leonora stops", "Did she hear him?", "foot", 3, "VI · the foot returns to the deck", "Miucci sees her step back and sees tears. He cannot decide whether she heard what he said, or even why she is weeping."),
    next("rail", "push", "attempt", "Trying to reach her", 3, "VI · a physician’s analogy", "At the first call Leonora pauses, then moves again. Miucci remembers telling patients to try a first step after a fracture.", "red"),
    next("push", "foot", "help", "The other presence", [3, 5], "VI · the last words to Miucci · XVI, Danica’s memory", "The voice fades as Miucci rises. Later Danica recalls what her grandfather told her about the rail and takes it as a clue to her own survival.", "red"),
    text(141, 743, "The wood", 25), text(141, 770, "Chapter XVI", 18, "caption"),
    scene(397, 750, 271, "A brother shoots", "Danica survives", "arrow", 5, "XVI · the arrow in the grass", "Danica retrieves the arrow that struck her in the chest. Its tip carries a little blood. Breathing hurts, but she can stand.", "teal"),
    scene(782, 750, 283, "She calls three times", "No answer", "absence", 5, "XVI · calling zadek", "She appeals to Neven and remembers Leonora’s survival. Danica understands the silence as a loss. It gives no warrant to read the earlier lull the same way.", "red"),
    scene(1173, 750, 295, "Pero hears a word", "The archer too", "heard", 5, "XVI · the offerings and the prisoner", "Pero cautiously reports a voice before the arrow flew. The boy says he heard it too. These statements do not make them listeners to the private conversation in the bay.", "red"),
    next("arrow", "absence", "appeal", "Why call for him?", 5, "XVI · remembering the other ship", "Danica reasons from her grandfather’s concern for a stranger to what he might do for a granddaughter he loves.", "red"),
    next("absence", "heard", "duel", "What the boy remembers", [4, 5], "VII · the dagger · XVI, Danica’s question", "After the duel the trainee remembers his old name and a sister. Now she can ask him about a presence at that fight. His response is a frightened nod.", "red"),
    rule([[46, 816], [1354, 816]]),
    text(141, 869, "Years later", 25), text(141, 896, "Chapter XXVI", 18, "caption"),
    scene(397, 878, 271, "Danica dies", "Now a grandmother", "later", 6, "XXVI · the graves", "The couple marry after meeting again in Obravic. Years and children pass in a paragraph before the narrator places their graves together on an island.", "red"),
    scene(782, 878, 283, "A granddaughter", "speaks with her", "again", 6, "XXVI · last paragraph", "The two continue to talk in silence for years. The girl’s name and parent are left open.", "red"),
    next("later", "again", "echo", "The exchange begins again", [0, 6], "II · leaving the pyre · XXVI, last paragraph", "The timing echoes the first moment after Neven’s death. The closing scene supplies no corresponding test with wind or other senses.", "red"),
    text(1173, 868, "A second conversation.", 22), text(1173, 898, "No second test of the wind.", 19, "caption")
  ];
  return sheet("-wind", "Who notices the wind first?",
    "The upper arch follows a breeze to the person who feels it first through someone else’s senses. The broken return marks Danica’s power to close the exchange. Read down from Tico at the prow to the rail, the wood and the final conversation. Open the links for what the people involved could tell.",
    "The lull and the later silence differ. Tico responds to events in the bay. Neither his hearing nor the other characters’ later reports give them access to Danica’s thoughts in the boat. " + limits,
    { chart: "diagram", archetype: "board", preferDark: true, subtitle: "One breeze and two minds", cartouche: [700, 93], spec }, texts);
}

// The branches at the top join at the marriage in XXVI. Keep the claimed
// marriage off the lower tree. The public fiction is a visit on Leonora’s route.
function family() {
  const familySources = [...sources, allbery];
  const nodes = [], unions = [], edges = [], people = {};
  function person(id, generation, name, epithet, house, x, y, source, w = 150) {
    const solid = ["elder", "danica", "granddaughter", "marin", "leonora", "pero", "gurcu"].includes(id);
    const node = { id, name, epithet, house, generation, at: [x, y], major: true, size: 15, w, h: 58, solid, ...source };
    nodes.push(node);
    people[id] = node;
  }
  const parent = (from, to, note, via) => edges.push({ from, to, kind: "parent", note, via });
  function couple(a, b, kind, children, note, busY) {
    const [x, y] = people[a].at;
    unions.push({ partners: [a, b], at: [(x + people[b].at[0]) / 2, y], kind, children, note, busY });
  }
  const naming = cite("the name zadek, after the wind warning",
    "Neven’s daughter tells Danica the family word for grandfather. The elder Neven also gives his name to the younger boy.");
  person("elder", 0, "Neven the elder", "Danica’s zadek", "voice", 267, 126,
    cite("pyre and first warning", "After the pyre Danica hears her dead grandfather ask what has happened. The voice that warns her about the wind belongs to him."));
  person("mother", 1, "Danica’s mother", "Died in the plague", "gradek", 181, 224,
    cite("first exchange about Obravic", "She reaches Senjan with her daughter and her own father. Last summer the plague took her too. Danica hears only him."));
  person("vuk", 1, "Vuk Gradek", "Died at Antunic", "gradek", 355, 224,
    cite("Antunic and Vuk’s sons", "Danica’s father was a fighter. In Senjan his reputation weighs against his daughter when she asks to raid."));
  person("danica", 2, "Danica Gradek", "Hears her grandfather", "voice", 446, 335, breeze, 158);
  person("brother", 2, "Older brother", "Died with his father", "gradek", 267, 335, flight);
  person("younger", 2, "Neven the younger", "Taken at Antunic", "gradek", 111, 335,
    evidence([0, familySources.indexOf(allbery), 9, 13], "II · abduction · Allbery, final viewpoint · XVI, the prisoner · XXVI, the gate",
      "The raiders abduct Danica’s little brother. Russ Allbery’s review identifies him later as Damaz. In the wood he insists on his soldier’s name. At the gate of Senjan he gives his name as Neven Gradek and names his grandfather."), 154);
  parent("elder", "mother", naming.locator + " · Neven is her father.");
  // Both parents are known. The account of Antunic supplies no wedding scene.
  for (const from of ["mother", "vuk"]) for (const to of ["danica", "brother", "younger"]) {
    parent(from, to, "II · Antunic. The siblings share both parents. Their father dies in the raid.",
      [[people[from].at[0], 259], [267, 266], [267, 284], [people[to].at[0], 294]]);
  }
  edges.push(
    { from: "elder", to: "danica", kind: "bond", via: [[481, 126], [481, 275]], note: breeze.locator + " · " + breeze.note },
    { from: "elder", to: "younger", kind: "bond", via: [[64, 126], [64, 275]], dotted: true, note: naming.locator + " · " + naming.note });
  person("djivo", 1, "Andrij Djivo", "Merchant and father", "djivo", 625, 184,
    evidence([4, 7, 13], "Cast · Dubrava · X, the indemnity · XXVI, the guards", "Andrij accepts compensation for an attack on his younger son. He later hires both surviving Gradeks, years apart."));
  person("marin", 2, "Marin Djivo", "The younger son", "djivo", 630, 335,
    evidence([6, 9, 13], "VI · the drawn sword · XVII, the village · XXVI, Obravic", "Danica’s arrow keeps Marin from fighting Kukar. She leaves the caravan, but he keeps a second cup ready for her wherever he sleeps."));
  person("zarko", 2, "Zarko Djivo", "The elder son", "djivo", 802, 133,
    evidence([4, 6, 13], "Cast · Dubrava · VIII, the council · XXVI, the two cups", "Marin describes his father and brother as men who can use their seats in council to help Leonora. His brother marries the woman Danica had in mind for Marin."));
  person("kata", 2, "Kata Matko", "A merchant’s daughter", "djivo", 985, 133,
    evidence([4, 7, 13], "IX · on the Straden · XXVI, Danica’s question", "Kata speaks to the women before the attack on Marin. Years later Danica still remembers her interest in the younger Djivo."));
  person("cousins", 3, "Two children", "Kata and Zarko’s", "djivo", 893.5, 238,
    evidence(13, "XXVI · news of Kata", "By the time Danica reaches Obravic, Marin can tell her that his brother and Kata have two children. He gives no names."));
  person("children", 3, "Their children", "Danica and Marin’s", "djivo", 538, 430,
    evidence(13, "XXVI · after the marriage", "The narrator passes over an entire generation in a few lines. The number of children and which of them has the speaking daughter remain unstated."), 165);
  person("granddaughter", 4, "A granddaughter", "Hears Danica", "voice", 538, 518,
    evidence(13, "XXVI · final paragraph", "The silent exchange begins when Danica dies and continues for years. Its direction reverses Danica’s role on the bay. Nothing specifies that the girl can close the connection."), 165);
  parent("djivo", "marin", "Cast · Dubrava. Marin is Andrij’s second son.");
  parent("djivo", "zarko", "Cast · Dubrava. Zarko is Marin’s brother.");
  couple("zarko", "kata", "marriage", ["cousins"], "XXVI · Marin identifies the husband and counts their children.", 191);
  couple("danica", "marin", "marriage", ["children"], "XXVI · They marry soon after meeting again in Obravic. The narrator places their graves side by side.", 382);
  edges.push({ from: "children", to: "granddaughter", kind: "ancestor", note: "XXVI · One of the children is her parent. The text does not specify which." });
  person("orsat", 1, "Vlatko Orsat", "Blames Marin", "orsat", 1213, 135,
    evidence([4, 7], "X · confrontation before the rector", "Marin was seen climbing down a wall. Vlatko takes it as evidence against him in the matter of Julia’s pregnancy. The two fathers negotiate a settlement."));
  person("elena", 2, "Elena Orsat", "The elder sister", "orsat", 1002, 335,
    evidence(7, "XI · Marin alone with wine", "It was Elena whom Marin visited the previous winter. He has protected her name with a different account of his climb over the wall."));
  person("julia", 2, "Julia Orsat", "The younger sister", "orsat", 1170, 335,
    evidence([7, 11], "X–XI · the island estate · XXIV, the terrace on Sinan", "Her absence troubles Leonora in the council chamber. When the women speak on Sinan, Julia fears that she has lost the chance for a home of her own."));
  person("vudrag", 2, "Vudrag Orsat", "Marin’s old friend", "orsat", 1280, 235,
    evidence([4, 7], "IX · the attack in the chamber", "Vudrag runs at Marin with a sword. Danica kills a childhood friend of the man she now guards."));
  for (const child of ["elena", "julia", "vudrag"]) parent("orsat", child, "Cast · Dubrava. Vlatko’s children appear on opposing sides of the family’s accusation.");
  edges.push({ from: "marin", to: "elena", kind: "liaison", label: "Last winter", note: "XI · Alone with his wine, Marin remembers Elena’s room." });
  person("valeri", 1, "Count Valeri", "Father in Mylasia", "valeri", 313, 656,
    evidence([1, 5, 10], "Kay · the exile · IV, the convent · XVIII, the visit to Sinan", "The count pays to keep his daughter in a convent. On Sinan she spares his life and makes him undertake to found a house in Paolo’s memory."));
  person("brothers-valeri", 2, "Valeri’s sons", "Paolo’s killers", "valeri", 122, 656,
    evidence(10, "XVIII · testimony on Sinan", "The testimony implicates the count’s sons and servants in the killing. Eudoxia hears the case against the father while the daughter gives evidence."));
  parent("valeri", "brothers-valeri", "XVIII · The family’s violence in Mylasia becomes evidence in a case on Sinan.");
  person("paolo", 2, "Paolo", "Leonora’s lover", "valeri", 122, 762,
    evidence([1, 5], "IV · Leonora remembers Mylasia", "The young man she loved was killed. She recalls that he has no grave as she contemplates a lifetime behind the convent walls."));
  person("leonora", 2, "Leonora Valeri", "Head of Sinan", "valeri", 313, 762,
    evidence([1, 8, 12], "XII · Eudoxia on the terrace · XXV, the sanctuary", "She fears that a religious house will close the world to her. At a second house, on Sinan, she acquires the authority to shape her life for more than twenty years."));
  person("baby", 3, "Her child", "Taken at birth", "valeri", 217.5, 877,
    evidence([1, 5, 12], "IV · the birth · XXV, Leonora’s last summer", "She never sees the child. She continues to pray morning and evening. She dies without learning what became of the baby."));
  person("viero", 1, "Viero Villani", "The lagoon at dawn", "villani", 505, 656,
    evidence([2, 4, 11], "I · Faleri’s study · Cast, Seressa · XXII, the dome", "Faleri recognizes a view of his city by the late Viero. From the former sanctuary in Asharias, Pero remembers his parents under one carved stone overlooking the lagoon."));
  person("pero", 2, "Pero Villani", "Artist and lover", "villani", 505, 762,
    evidence([11, 12, 3], "XXIV · the sitter named · XXV, the relief · Kay, answer 4", "Naming his second sitter changes the succession in Asharias. In later years Pero returns to Sinan each autumn and carves Leonora’s memorial."));
  parent("valeri", "leonora", "IV · The count’s instructions follow his daughter into exile.");
  parent("viero", "pero", "XXV · The younger painter uses his father’s name in tribute.");
  couple("paolo", "leonora", "liaison", ["baby"], "IV · The pregnancy that leads to Leonora’s exile ends in the disappearance of her child.", 817);
  couple("leonora", "pero", "liaison", [], "XXV · The lovers meet again on the island. Pero’s autumn visits will continue for years.");
  person("doctor", 2, "Jacopo Miucci", "Husband in public", "sinan", 505, 877,
    evidence([1, 5, 6], "IV · assignment · VI, the raiders", "The physician and the spy travel as a married pair. The public story gives Leonora a widow’s position after the raid. It supplies no actual marriage."));
  edges.push({ from: "leonora", to: "doctor", kind: "marriage", certainty: "false-belief", dotted: true, label: "Cover only", note: "Kay · Danica and Leonora. The supposed marriage is cover for her work as a spy." });
  person("eudoxia", 1, "Eudoxia", "Empress in exile", "sinan", 721, 656,
    evidence([8, 10], "XII · on the terrace · XVIII, an introduction", "The widow of one emperor and mother of another urges Leonora to take office. She later sits in judgment on the count."));
  person("filipa", 1, "Filipa", "The previous head", "sinan", 721, 762,
    evidence(8, "XII · burial on Sinan", "Her successor insists on proper burial for Filipa on the island. The dead servant’s family comes by fishing boat to take his body home."));
  person("gurcu", 1, "Gurçu", "Grand khalif", "court", 1125, 655,
    evidence([4, 11], "XXIV · the orders in the Palace of Silence", "The father orders the destruction of the incriminating portrait. He spares its maker and changes the position of each son."));
  person("cemal", 2, "Cemal", "The expected heir", "court", 1015, 762,
    evidence([4, 11], "XXIII–XXIV · the second sitter", "The elder prince poses in his brother’s palace to frame him. His father disowns and mutilates him. Someone else ends his life at the bazaar."));
  person("younger-prince", 2, "Younger prince", "Succeeds Gurçu", "court", 1235, 762,
    evidence([4, 11], "XXIV · the alibi and the account of the reign", "The younger son was gambling during a sitting. He survives the accusation and eventually succeeds his father. His reign is short."));
  person("vizier", 1, "Grand vizier", "Tests Pero’s account", "court", 1125, 877,
    evidence(11, "XXIV · servants and the alibi", "Servants confirm the nocturnal visits. The vizier thinks the impatient heir may have intended to eliminate his father as well. That remains his conjecture."), 182);
  parent("gurcu", "cemal", "Cast · Asharias. Cemal is the elder son and the presumed heir.");
  parent("gurcu", "younger-prince", "XXIV · The other son lives to succeed his father.");
  const visits = rows => rows.map(([id, label, ref, loc, note]) => [id, people[id].name, label, evidence(ref, loc, note)]);
  const routes = [
    journey("voices", "The word for grandfather", "A family word outlives the speakers. The final paragraph lets Danica take her grandfather’s place.", visits([
      ["elder", "The first voice", 0, "II · the pyre", "He begins speaking to Danica moments after his funeral."],
      ["mother", "A private word", 0, "II · zadek", "His daughter taught Danica their private word for him. She dies in the same plague."],
      ["danica", "The living listener", 0, "II · the wisewomen", "Her grandfather knows of second sight in this family but of no precedent for their conversations."],
      ["children", "The intervening generation", 13, "XXVI · marriage", "Danica and Marin have children. The narrator records no exchange with them like the one in the boat."],
      ["granddaughter", "Another pair", 13, "XXVI · closing lines", "After Danica’s death a granddaughter speaks with her silently for years."]
    ]), true),
    journey("names", "Who comes back to Senjan?", "The name survives capture and military training. At the gate it must stand up to questions from strangers.", visits([
      ["vuk", "A father killed", 0, "II · Antunic", "The raiders kill Vuk at home."],
      ["brother", "The elder son", 9, "XVI · Skandir’s offer", "A mocking inflection in the young soldier’s voice brings the lost older brother back to Danica’s mind."],
      ["younger", "An unwanted name", [6, 9, familySources.indexOf(allbery)], "VII · the duel · XVI, the prisoner · Allbery, final viewpoint", "He recalls his lost name after a duel. Faced with his sister, he refuses the name she gives him. Allbery identifies the trainee in his review."],
      ["elder", "Proof at the gate", [13, 3], "XXVI · Senjan · Kay, answer 4 on coming home", "The returning son tells the sentries who gave him his name."],
      ["djivo", "Following his sister", 13, "XXVI · Marin’s news", "Looking for Danica, the younger Neven finds her old employer. Andrij makes him a guard and then a trainer."]
    ])),
    journey("wall", "The wrong sister", "An inference about a night visit turns two merchant houses against each other.", visits([
      ["elena", "The winter visits", 7, "XI · the wine", "Elena was the sister Marin visited in secret."],
      ["julia", "The wrong conclusion", [7, 12], "X · the accusation · XXV, the herb garden", "Julia is pregnant. She never names the father."],
      ["orsat", "A glimpse at the wall", 7, "X · before the rector", "Her father has a report of Marin descending from their house."],
      ["vudrag", "Sword in hand", 7, "IX · the attack", "The brother attacks his childhood friend in full view of the chamber."],
      ["danica", "A guard intervenes", 7, "IX · the knife", "Danica kills Vudrag before he can reach Marin."],
      ["djivo", "The cost to the houses", 7, "X · the agreement", "The two fathers agree on a payment to the Djivos."]
    ])),
    journey("branch", "Which son marries Kata?", "Danica’s question in Obravic opens the older brother’s branch before the narrator completes the younger one.", visits([
      ["danica", "A question about marriage", 13, "XXVI · the cups of wine", "Danica wants to know if Marin has married the clever woman she remembers."],
      ["marin", "His answer", 13, "XXVI · naming Kata", "Marin supplies the name and corrects the premise."],
      ["kata", "A Dubrava match", 4, "Cast · Dubrava", "Her own father belongs to the Matko merchant house."],
      ["zarko", "The elder son", [4, 13], "Cast · Dubrava · XXVI, the brother", "Marin identifies his brother as the bridegroom."],
      ["cousins", "The cousins", 13, "XXVI · the same reply", "The couple already have two children before Danica and Marin marry."]
    ])),
    journey("office", "The succession on Sinan", "Leonora trades a false public position for one she can actually exercise.", visits([
      ["valeri", "A house of confinement", [1, 5], "IV · the father’s payment", "Her father expects the convent to keep her for life."],
      ["brothers-valeri", "The family’s enforcers", 10, "XVIII · the evidence about Paolo", "The later proceedings name the count’s sons among the killers of the father of Leonora’s child."],
      ["doctor", "A borrowed name", 1, "Kay · the offer", "She gets out by posing as the doctor’s wife."],
      ["filipa", "A vacancy", 8, "XII · the deaths on the island", "Filipa’s death leaves the religious house without its head."],
      ["eudoxia", "The empress’s argument", 8, "XII · the terrace", "Eudoxia argues that Seressa will accept Leonora in office."],
      ["leonora", "A change in authority", 10, "XVIII · the count’s arrival", "Leonora now receives her father in the rooms she governs."],
      ["julia", "Her guest stays", 12, "XXV · the herb garden", "Julia chooses to stay with Leonora, learning from the older women."]
    ])),
    journey("craft", "The younger Villani", "A father’s reputation, a son’s dangerous commission and the work his friends leave behind.", visits([
      ["viero", "The inherited name", [2, 4], "I · the painting in the study · Cast, Seressa", "Viero dies in the year of Faleri’s appointment. The ambassador owns two of his paintings and recognizes a third far from home."],
      ["pero", "A son signs his work", 12, "XXV · the survey of Villani’s career", "He calls himself the younger Villani to honour his father. In Seressa he will paint three dukes for the council."],
      ["eudoxia", "Pilgrims on the island", 12, "XXV · the chapel", "Visitors come to the island for the empress’s relics and to see the painter’s frescoes on the upper walls."],
      ["leonora", "Hands and a face", [3, 12], "XXV · the first sculpture and the grave · Kay, answer 4", "The sculptor makes hands held in the sign of the sun. Much later he carves the likeness of the woman he loved for her tomb."]
    ])),
    journey("sitter", "The portrait and the heir", "A picture found in one prince’s palace appears to implicate him. The painter can identify the man who actually sat.", visits([
      ["viero", "A painting in Obravic", 2, "I · the study", "An ambassador raises his glass to the artist of the lagoon. Soon that painter’s son will undertake a diplomatic mission of his own."],
      ["gurcu", "The commission", 5, "IV · the duke’s offer", "The khalif wants a portrait in the western manner."],
      ["cemal", "A second commission", 11, "XXIII · the night summons", "The elder son has the artist led out at night."],
      ["pero", "The sitter named", 11, "XXIV · the interruption", "Pero interrupts the khalif to tell him which prince he painted."],
      ["vizier", "An alibi", 11, "XXIV · the servants", "The vizier establishes where the younger brother was while the portrait was being made."],
      ["younger-prince", "The succession changes", 11, "XXIV · beyond the disturbances", "The surviving prince becomes khalif after his father dies."]
    ]))
  ];
  const letters = (x, y, text, size = 19, italic = true) => ({ text, at: [x, y], size, italic, fill: "pen" });
  const rule = (a, b, y) => ({ path: "M" + a + " " + y + "H" + b, stroke: "trim", weight: 2 });
  const vignettes = [
    { name: "The name", ...naming, marks: [letters(147, 93, "The name", 19)] },
    { name: "What Danica calls him", ...cite("the word zadek", "Danica’s mother tells her that zadek has been the family word for grandfather for a long time."), marks: [
      letters(404, 93, "The voice", 19)
    ] },
    { name: "The voice", ...evidence([0, 13], "II · the warning · XXVI, final paragraph", "Danica speaks first as a granddaughter, later as a grandmother."), marks: [
      letters(237, 435, "He speaks to his granddaughter.", 23, false),
      letters(237, 470, "She lives to become a grandmother", 18),
      letters(237, 495, "whose voice another girl will hear.", 18), rule(91, 385, 516)
    ] },
    { name: "The two sisters", ...evidence(7, "X–XI · the wall", "The wall connects Marin to one sister while the other is blamed."), marks: [
      letters(1014, 432, "Which sister did Marin visit?", 25, false),
      letters(1014, 469, "Someone saw him on the wall.", 19), letters(1014, 496, "Only Marin tells us whose room he left.", 19),
      rule(734, 1294, 516)
    ] },
    { name: "A house and a court", ...evidence([8, 11], "XII and XXIV · two successions", "Eudoxia argues for Leonora. Pero’s testimony costs Cemal his inheritance."), marks: [
      rule(47, 1353, 568), letters(428, 600, "Sinan  ·  A daughter takes office", 22, false),
      letters(1126, 600, "Asharias  ·  An heir falls", 22, false), letters(721, 875, "Eudoxia backs", 17), letters(721, 901, "Leonora’s succession.", 17)
    ] }
  ];
  return sheet("-kin", "The two Nevens",
    "Follow the two broken lines from the grandfather to his namesake and his listener. The marriage at the centre leads to another listener. Across the page a night visit nearly destroys a merchant alliance. Below, a daughter secures an office and a son loses an empire. Open the younger Neven for his other name.",
    "Spoilers through the final paragraph. The generations run within each family. The doctor’s marriage is a public fiction. The child taken from Leonora and the unnamed parent of Danica’s granddaughter remain unidentified. " + limits,
    { chart: "genealogy", cartouche: [700, 52], subtitle: "A voice across five generations",
      houses: [["voice", "The private conversation", "#295e6b"], ["gradek", "Gradek", "#746239"], ["djivo", "Djivo and Matko", "#694875"],
        ["orsat", "Orsat", "#983d38"], ["valeri", "Valeri", "#2e634d"], ["villani", "Villani", "#745738"],
        ["sinan", "The island and the cover story", "#3e5570"], ["court", "Court of Gurçu", "#884222"]]
        .map(([id, name, color]) => ({ id, name, color })), nodes, unions, edges, vignettes }, familySources, routes);
}

// Each column is a stretch of reading. Vertical position orders a strand
// locally. Shared seasons do not assert synchronism across distant scenes.
function memories() {
  const sequence = [
    ["audience", "Six bows", 7, "Court", evidence(2, "I · entering with Savko", "Faleri follows an imported ritual in the cold hall at Obravic. The ticking of the clock reaches him as he rises after the second set of three obeisances.")],
    ["fall", "Sarantium falls", 2, "Court", evidence(2, "I · the comparison with Asharias", "The envoy thinks back twenty-five years to the conquest of Sarantium. The city whose ceremonial Rodolfo borrows is now the khalif’s capital."), "battle"],
    ["hour", "Three blows", 8, "Court", evidence(2, "I · the gift performs", "The mechanical warrior strikes three times to indicate the hour. Rodolfo laughs, having already welcomed a man the ambassador thinks he has never met.")],
    ["spy", "Savko takes notes", 9, "Court", evidence(2, "I · the afternoon conference", "The chancellor asks his advisers for information about the new envoy. He expects a request about Senjan and anticipates renewed pressure on Woberg.")],
    ["lagoon", "A prince in Seressa", 1, "Court", evidence(2, "I · the dream of the Arsenale", "Almost forty years earlier, the boy Faleri stood with his father as the previous emperor arrived. Prince Rodolfo walked behind his own father.")],
    ["dispatch", "A greeting explained", 10, "Court", evidence(2, "I · waking in the rain", "Faleri revises his opinion of the emperor. He means to warn Seressa against underestimating a man who recognized a boy glimpsed decades earlier."), "revelation"],
    ["launch", "Tico boards", 14, "Danica", cite("opening, the strand", "The would-be raider acquires an unexpected companion before her boat has even cleared the beach.")],
    ["reply", "An answer in thought", 15, "Danica", cite("question about Obravic", "Danica wonders why the court ignores Senjan. Her grandfather answers before the reader learns he is dead.")],
    ["loss", "The plague", 5, "Family", cite("the reply about courts", "The previous summer Danica lost both her mother and grandfather."), "death"],
    ["pyre", "His first words", 6, "Family", cite("walking away from the pyre", "Danica screams when the dead man speaks. The mourners mistake her terror for grief."), "revelation"],
    ["flight", "Flight to Senjan", 3, "Family", flight],
    ["learning", "Lessons in a boat", 4, "Family", cite("vengeance and training", "Both Danica and her grandfather learn to handle boats in Senjan. She learns to judge the motion of water when shooting.")],
    ["wind", "Neven notices first", 16, "Danica", breeze, "discovery"],
    ["lull", "She stops rowing", 17, "Danica", lull],
    ["wine", "Wine on the strand", 12, "Mirko", cite("Mirko recalls his visit before dawn", "Mirko remembers coming ashore with wine a few days before Danica’s watch.")],
    ["galley", "An overheard plan", 11, "Mirko", cite("supplying the northern galley", "Three days before that landing, Mirko heard talk of burning the Senjani boats. A moonless night is his guess."), "discovery"],
    ["promise", "A promise to Mirko", 13, "Mirko", cite("the kiss and the captains", "Danica promises to warn the captains. She later explains to her grandfather that withholding the news protects Mirko.")],
    ["lamp", "Light on the headland", 18, "Danica", lamp],
    ["oars", "Sound before sight", 19, "Danica", cite("splash, then the light by Hrak", "The oars betray the approaching boat before Danica sees it.")],
    ["arrow", "Her first arrow", 20, "Danica", cite("last paragraph", "Danica takes her shot from the small boat. The selection ends before the arrow lands."), "battle"],
    ["harbour", "First ship of spring", 21, "Marin", evidence(5, "III · the harbour gun", "Marin hears a gun as he walks with his friends. His family’s ship has returned to Dubrava early. The relative date of this walk and Danica’s outing is uncertain.")],
    ["recall", "The galleys recalled", 22, "Court", evidence(5, "III · captains before the Twelve", "One captain insists there must have been several boats lying in wait. His colleague accepts the spy’s account of a lone archer who brought in the skiff."), "revelation"],
    ["exile", "The child taken", 10.5, "Leonora", evidence([1, 5], "IV · memory of Mylasia and the convent", "Leonora remembers the death of her lover and the removal of her child at birth. Only the fact that this precedes her offer from Seressa fixes its place here.")],
    ["mask", "A doctor’s wife", 23, "Leonora", evidence([1, 5], "IV · Miucci and Leonora before the council", "Seressa supplies Dubrava with a physician. In the guise of his wife, Leonora will have access to households whose affairs interest the Twelve.")],
    ["mission", "A painter chosen", 24, "Pero", evidence(5, "IV · the duke’s price", "The duke has reasons to prefer a talented young artist over an established master. He wants a spy whose desire to advance will be obvious.")],
    ["cargo", "Wine from Candaria", 20.75, "Marin", evidence(5, "V · Drago’s recollection", "The swift journey that brought the ship home included a stop for island wine. The captain’s decision to sail early explains the gun heard in chapter III.")],
    ["boarding", "Passengers aboard", 25, "Marin", evidence([4, 5], "V · the gangplank", "The Djivo ship brings the two assignments together. Marin watches Pero, the doctor and the woman presented as his wife come aboard."), "convergence"],
    ["raid", "Kukar killed", 26, "Danica", evidence(6, "VI · the sword and the archer", "Kukar kills the physician. Marin is drawing his sword when Danica shoots a member of her own raiding party. She can no longer expect a safe return to Senjan."), "battle"],
    ["rail", "Leonora at the rail", 27, "Leonora", evidence([3, 6], "VI · Miucci’s last perception · Kay, answer 4", "The dead physician feels another presence pushing alongside him. He sees Leonora withdraw her foot from the rail. He cannot know exactly what reached her."), "revelation"],
    ["duel", "A name remembered", 25.5, "Soldiers", evidence(6, "VII · the duel ends", "A trainee looks down at the opponent he has killed and remembers a childhood in the west, his name and a sister. The duel has no fixed hour relative to the raid."), "revelation"],
    ["leonora", "Leonora and Danica", 28, "Leonora", evidence([1, 6], "VIII · the encounter · Kay, Danica and Leonora, closing paragraph", "Danica is a raider and Leonora a passenger on the ship under attack. Kay says they find a friend in one another within a morning."), "convergence"],
    ["blade", "Attack at the hearing", 29, "Marin", evidence(7, "IX · an attack from two directions", "A crossbow threatens the room from the gallery. Vudrag rushes at Marin with a drawn sword. Danica’s knife kills him before he reaches his old friend."), "battle"],
    ["payment", "The fathers settle", 30, "Marin", evidence(7, "X · the rector’s chamber", "The Orsats agree to compensate the Djivos. The intervention by Danica and Leonora changes the hearing so completely that the charge Danica expected never arises.")],
    ["winter", "Elena’s wall", 10.25, "Marin", evidence(7, "XI · alone with wine", "Last winter Marin visited Elena. His admission to himself explains the report of a man climbing down the wall, but leaves the father of her sister’s child unknown."), "revelation"],
    ["island", "The island office", 31, "Leonora", evidence(8, "XII · after Filipa’s death", "The empress persuades Leonora to take charge on Sinan. The office gives the Twelve a reason to leave her there. Danica and Pero return to Dubrava without her."), "divergence"],
    ["caravan", "A caravan east", 32, "Marin", evidence([8, 9], "XII · the company named · XIV, the inns", "Marin leads merchants and guards towards Asharias. Danica travels as a guard, Pero as the artist commissioned to paint the khalif.")],
    ["band", "Skandir on the road", 33, "Soldiers", evidence(9, "XIV · riders from the east", "A detachment from the army has picked up the rebel band’s trail. The approach of riders interrupts the merchants’ crossing of Sauradia."), "convergence"],
    ["ropes", "Ropes across the road", 34, "Danica", evidence(9, "XV · the hidden ropes", "Skandir’s riders know where to jump. The pursuers have no such warning. The merchant stands guard while Danica shoots from the trees."), "battle"],
    ["silence", "The voice falls silent", 35, "Family", evidence(9, "XVI · the blood on the arrow", "An arrow strikes Danica and falls away. She calls to her grandfather three times. As she grasps that he no longer answers, she remembers the ship’s rail."), "revelation"],
    ["siblings", "Sister and brother", 36, "Family", evidence(9, "XVI · the exchange about the dagger", "The captured soldier recognizes the old name but insists on his new one. Danica asks that he be spared. He leaves rather than joining her."), "convergence"],
    ["roads", "Two departures", 37, "Marin", evidence(9, "XVII · the village and the tracks", "Danica gets no answer when she calls at Marin’s hut. She goes with Skandir. The caravan resumes the journey east and her brother finds his way back to his commander."), "divergence"],
    ["sentence", "A father judged", 38, "Leonora", evidence(10, "XVIII · the empress sits in judgment", "Evidence is read about the death of Paolo. Eudoxia pronounces a capital sentence. Leonora spares her father, who signs a promise to endow a house in Paolo’s name.")],
    ["rider", "The captured horse", 39, "Danica", evidence(10, "XIX · the camp by the stream", "Danica must improve her riding as a member of Skandir’s band. A threat to her in camp shows how little his declaration of her status can guarantee.")],
    ["retreat", "The army turns", 40, "Soldiers", evidence(10, "XX · a rainy dawn", "The commander orders a retreat before reaching Woberg. He detaches pursuers after the Senjani. The guns will have to be brought back through the mud."), "divergence"],
    ["guns", "The artillery burns", 41, "Soldiers", evidence([3, 10], "XX · the fire at night · Kay, answer 5", "The force from Senjan destroys the guns. The young soldier in pursuit sees the flash at the crossing and temporarily loses his hearing."), "battle"],
    ["rafts", "Two fragile rafts", 42, "Soldiers", evidence(10, "XXI · below the barricade", "Twelve survivors leave by river. Their enemies find an empty position in the morning. The rapids and waterfall ahead leave the fate of the men uncertain.")],
    ["deserter", "He walks west", 43, "Family", evidence(10, "XXI · away from the army", "The young soldier refuses to follow his companions back to camp. At a farmhouse his uniform still terrifies the people he asks for help."), "divergence"],
    ["report", "Tijan gets through", 44, "Soldiers", evidence(10, "XXI · a sanctuary and the news at Woberg", "A scout who slipped away through the woods tells the story of the hundred. From the fortress the news spreads as far as the emperor’s court.")],
    ["stands", "Empty stands", 45, "Pero", evidence([3, 11], "XXII · across the square · Kay, answer 4", "Marin takes the painter from the old sanctuary to the remains of the Hippodrome. Kay recalls the two friends amid the empty seats.")],
    ["sitter", "A second sitter", 46, "Pero", evidence([4, 11], "XXIII · a night summons", "The artist meets the elder prince, Cemal, away from his work on Gurçu’s portrait. The use of a different palace will become critical.")],
    ["julia", "A visitor to Sinan", 46.5, "Leonora", evidence(11, "XXIV · Julia on the terrace", "Julia thinks she can never have a life of her own. Leonora remembers being certain that her own future was closed.")],
    ["truth", "Pero names Cemal", 47, "Pero", evidence(11, "XXIV · before the khalif", "The portrait would implicate the younger son. Pero tells Gurçu that the sitter was actually Cemal. Servants’ evidence and the younger brother’s alibi bear him out."), "revelation"],
    ["heir", "A prince displaced", 48, "Court", evidence(11, "XXIV · orders in the Palace of Silence", "Gurçu disowns the expected heir. The artist and his merchant friend receive leave to depart together under escort. Disorders follow in Asharias.")],
    ["farm", "A stranger at the well", 49, "Family", evidence([3, 12], "XXV · Milena and the water · Kay, answer 4", "Milena and her brother encounter the young traveller. Kay remembers three farms in his interview. The Russian text describes four together.")],
    ["attack", "Marin draws first", 50, "Marin", evidence(12, "XXV · assailants on the road west", "Marin spots swords under clothing and distracts one attacker from Pero. Later the merchant thanks the painter for getting him out of Asharias."), "battle"],
    ["reunion", "The artist on Sinan", 51, "Leonora", evidence(12, "XXV · the return to the terrace", "Pero and Leonora see one another again. Their meeting opens into an account of annual visits and a career extending far beyond the voyage."), "convergence"],
    ["hands", "The sculpted hands", 58, "Pero", evidence([3, 12], "XXV · the survey of the artist’s career · Kay, answer 4", "The painter takes up sculpture. A pair of female hands making the sign of the sun stands before the island altar.")],
    ["memorial", "Leonora’s memorial", 59, "Leonora", evidence(12, "XXV · the end of Leonora’s life", "After more than twenty years on the island Leonora dies before the autumn visit. The account of Pero’s works includes the relief he makes for her tomb."), "death"],
    ["ring", "Skandir’s ring", 55, "Danica", evidence(13, "XXVI · the healer’s bed", "The rebel leader gives his ring to Danica before his death. She remains one more season with the band. Its members disperse and she goes north with Tico."), "death"],
    ["wintering", "Winter at the farms", 52, "Family", evidence(13, "XXVI · winter work", "The returning narrative catches the younger Neven living among the farm families. Winter gives him time to learn the language.")],
    ["gate", "Neven at the gate", 53, "Family", evidence([3, 13], "XXVI · a sentry and a stranger · Kay, answer 4", "A young man names his grandfather and sister. He learns of the plague, and the people of Senjan let him occupy his family’s house."), "revelation"],
    ["south", "Seeking his sister", 54, "Family", evidence(13, "XXVI · the southbound voyage", "After learning the ways of the sea and teaching archery in Senjan, Neven sails south. He thinks he might return but never does.")],
    ["walls", "The walls come down", 61, "Court", evidence(13, "XXVI · the fate of Senjan", "Within a century Senjan loses its usefulness to the powers that have relied on it. Its walls are demolished and the inhabitants scatter.")],
    ["bank", "A bank in Obravic", 56, "Marin", evidence(13, "XXVI · after the attempt on Marin", "The Djivo bank is competing with Seressa for influence in the imperial city. An attack on Marin has failed. He credits the quality of his guards.")],
    ["cups", "Two cups of wine", 57, "Danica", evidence(13, "XXVI · the window", "Marin has set out a second cup every night since his return from Asharias. Danica learns that the man who has trained the family guards is her brother."), "convergence"],
    ["voice", "A new listener", 60, "Family", evidence(13, "XXVI · after the graves", "Danica and Marin marry and have children. When Danica dies, one of her granddaughters begins talking to her silently. Their conversations continue for years."), "revelation"]
  ];
  const sections = [
    ["embassy", "Obravic", "I", 0.5, 6.5],
    ["launching", "Bay", "II", 6.5, 8.5],
    ["kin", "Family", "II", 8.5, 12.5],
    ["weather", "Wind", "II", 12.5, 14.5],
    ["islander", "Mirko", "II", 14.5, 17.5],
    ["signals", "Lights", "II", 17.5, 20.5],
    ["mission", "Two missions", "III–V", 20.5, 27.5],
    ["ship", "Ship and island", "VI–XII", 27.5, 35.5],
    ["woods", "The road", "XII–XVII", 35.5, 41.5],
    ["forces", "The pursuit", "XVIII–XXI", 41.5, 48.5],
    ["city", "Two portraits", "XXII–XXIV", 48.5, 53.5],
    ["west", "The way west", "XXV", 53.5, 58.5],
    ["ending", "Homecomings", "XXVI", 58.5, 66.5]
  ].map(([id, label, dates, t0, t1]) => ({ id, label, dates, t0, t1, segment: id }));
  const periods = [
    ["village", "Before the plague", 0.5, 4.5], ["plague", "Last summer", 4.5, 6.5],
    ["court", "Autumn and winter", 6.5, 10.7], ["news", "Before the watch", 10.7, 13.5],
    ["bay", "That night", 13.5, 20.5], ["friends", "Spring voyages", 20.5, 28.5],
    ["coast", "Dubrava and Sinan", 28.5, 31.5], ["road", "The caravan", 31.5, 37.5],
    ["campaign", "The campaign", 37.5, 44.5], ["court-east", "The eastern court", 44.5, 48.5],
    ["returns", "West again", 48.5, 55.5], ["cups", "Obravic again", 55.5, 57.5],
    ["future", "Beyond the voyage", 57.5, 61.5]
  ].map(([id, label, t0, t1]) => ({ id, label, t0, t1 }));
  const scale = (spans, unit) => ({ unit, breakGap: 9,
    segments: spans.map(({ id, t0, t1 }) => ({ id, t0, t1, mode: "linear", weight: t1 - t0,
      breakAfter: spans === periods && ["village", "court", "bay", "campaign", "returns", "cups"].includes(id) })) });
  const ticks = spans => spans.map(({ id, label, dates, t0, t1 }) => ({ t: (t0 + t1) / 2, segment: id, label: dates || label, major: true }));
  const backward = new Set(["fall", "lagoon", "loss", "pyre", "flight", "learning", "wine", "galley", "promise", "exile", "cargo", "winter"]);
  const later = new Set(["hands", "memorial", "walls", "voice"]);
  const open = new Set(["winter", "exile", "cargo", "harbour", "duel", "julia", "ring", "farm", "stands", "voice"]);
  // The reading curve stays visible. At closer range show the intervening
  // beats with the same locators and names used by the character journeys.
  const closer = new Set(["hour", "spy", "loss", "learning", "wine", "promise", "oars", "harbour", "mask",
    "boarding", "raid", "payment", "band", "siblings", "rider", "rafts", "report", "sitter", "julia",
    "farm", "attack", "hands", "wintering", "south", "bank"]);
  const events = sequence.map(([id, name, t, track, source, kind = "milestone"], i) => {
    const order = i + 1;
    const era = sections.find(s => order > s.t0 && order < s.t1);
    const period = periods.find(s => t > s.t0 && t < s.t1);
    return { id, name, t, date: id === "exile" ? "Before the mission" : period.label, track: track === "Leonora" ? "later" : track.toLowerCase(), segment: period.id,
      order, orderSegment: era.id, readingOrder: order, axisLabel: name, kind, major: !closer.has(id), books: [title],
      ...(closer.has(id) && { minZoom: 1.4 }),
      narrativeRole: backward.has(id) ? "flashback" : later.has(id) ? "epilogue" : "main",
      ...(open.has(id) && { certainty: "inferred" }), ...source };
  });
  const tracks = [["danica", "Danica", "#21657b"], ["family", "The Gradeks", "#93414a"],
    ["mirko", "Mirko", "#96611a"], ["later", "Leonora", "#494777"], ["pero", "Pero", "#8e5129"],
    ["soldiers", "Soldiers", "#5a6742"], ["marin", "Marin", "#365a92"], ["court", "The courts", "#764276"]]
    .map(([id, label, tint]) => ({ id, label, tint, kind: "thread" }));
  const links = [
    ["hour", "lagoon", "retrograde", "What the greeting recalls", 2, "I · the court and the night waking", "Rodolfo treats Faleri as someone he remembers. Only the later memory of the lagoon makes that greeting intelligible."],
    ["reply", "pyre", "retrograde", "The first exchange", 0, "II · the answer and the funeral", "A reply to a thought about the emperor leads back to the scream mistaken for ordinary grief."],
    ["wine", "galley", "retrograde", "Three days back", 0, "II · Mirko’s warning", "Mirko dates what he overheard by counting back from his visit with two casks of wine."],
    ["arrow", "recall", "causal", "Captains recalled", [0, 5], "II–III · the shot and the inquiry", "The night encounter becomes a political embarrassment. The inquiry preserves two incompatible versions of the ambush."],
    ["raid", "leonora", "causal", "Two women isolated", [1, 6], "VI–VIII · the raid and the cabin · Kay on their friendship", "The same violent encounter costs one woman her cover and leaves the other afraid to go home."],
    ["blade", "winter", "retrograde", "The wrong sister", 7, "IX–XI · the attempted killing and Marin’s wine", "The secret of the wall emerges after the families have settled. Marin had been visiting Elena."],
    ["duel", "siblings", "convergence", "The dagger recalled", [6, 9], "VII and XVI · the duel and Danica’s question", "The young soldier’s recollection of his lost name acquires a second voice when Danica asks him about the duel."],
    ["island", "sentence", "causal", "Authority reversed", [8, 10], "XII and XVIII · two audiences on Sinan", "The authority Leonora accepts on the terrace lets her decide whether to carry out the sentence on her father."],
    ["retreat", "guns", "causal", "Exposed artillery", 10, "XX · the turn and the explosions", "Reversing the march leaves the guns exposed while a separate force goes after the men of Senjan."],
    ["truth", "heir", "causal", "The sitter identified", 11, "XXIV · the evidence from two palaces", "The younger brother’s alibi bears out Pero’s identification of the sitter. Gurçu removes the elder from the succession."],
    ["south", "cups", "convergence", "News of a brother", 13, "XXVI · a southbound ship and the room in Obravic", "Neven’s search led him to the Djivos. Only when Danica joins Marin does the reader learn who trained his guards."]
  ].map(([from, to, kind, label, refs, loc, note]) => ({
    from, to, kind, label, minZoom: 1.7, books: [title], ...evidence(refs, loc, note)
  }));
  const chronology = {
    basis: "Height orders each strand. Faleri remembers the lagoon almost forty years before his audience and the fall of Sarantium twenty-five years before it. The family’s flight precedes the plague and the summer deaths precede the autumn audience.",
    uncertainty: "Vertical gaps have no fixed duration. The exile simply precedes the offer. Spring scenes on different strands have approximate ranks. The deaths in the last chapters and the destruction of the walls span decades.",
    travel: "Drops return to a memory or a strand left behind. XXV looks forward through an artist’s career. XXVI leaps ahead to Senjan’s destruction before returning to the two cups. Zoom in for intervening scenes and links.", refs: [0, 1, 2, 3, 5, 6, 9, 10, 11, 12, 13]
  };
  const routes = [{ name: "The order of telling", stops: events.map(e => e.name), refs: sources.map((_, i) => i), major: true,
    note: "Read from the bows in Obravic to the closing paragraph. Return trips to earlier moments belong to the telling. The final outlook from Senjan covers much more time than any single life." }];
  const byId = Object.fromEntries(events.map(e => [e.id, e]));
  function thread(slug, name, note, stops) {
    routes.push(journey(slug, name, note, stops.map(([id, label, detail, wind]) => {
      const event = byId[id];
      return [id, event.name, label, { refs: event.refs, locator: event.locator, note: detail,
        ...(wind && { links: [{ label: "Follow the exchange", hash: "#" + group + "-wind?item=" + wind }] }) }];
    }), true));
  }
  thread("faleri", "What Faleri remembers", "Follow the ambassador in life order. His earliest memory explains a word he cannot account for in the audience.", [
    ["lagoon", "Two fathers and two sons", "The Seressini merchant family is presented to the imperial visitors while the future ambassador is still a boy."],
    ["fall", "A new court in the east", "The fall lies between two meetings with Rodolfo. In the audience he thinks of the new ruler of the former capital."],
    ["audience", "A borrowed ritual", "Faleri’s escort demonstrates what Rodolfo wants. The envoy calculates the strain of having to do it again at future audiences."],
    ["hour", "A distraction", "The emperor wants to see the mechanism strike. His attention to the clock helps make his welcome sound absent-minded."],
    ["dispatch", "A private correction", "What seemed a symptom of confusion begins to look like an exceptional memory. Faleri considers letting the court think him a fool instead."],
    ["bank", "Now duke of Seressa", "A later envoy’s attempt on the banker has left the newly elected Duke Faleri to repair relations with Obravic."]
  ]);
  thread("outing", "The watch in story order", "Place Mirko’s visit before the outing and watch the difference between news, deduction and perception.", [
    ["galley", "What the crew said", "The plan reaches Mirko during a supply run. Timing it to the dark of both moons is his own deduction."],
    ["wine", "What he tells her", "The casks bring him to the mainland. He draws Danica apart from the other three buyers."],
    ["promise", "What she withholds", "If she told the captains they would want her source. Her secrecy also leaves her free to face the boat herself."],
    ["launch", "The exception", "She keeps her own counsel but cannot persuade the dog to remain ashore."],
    ["wind", "A warning from within", "She knows about the change only as she hears the warning in her mind.", "warning"],
    ["lull", "The sea settles", "She waits without rowing while Neven lets her watch in silence.", "lull"],
    ["lamp", "One bearing", "The light leads her north. The expected boat still has to come past Hrak.", "growl"],
    ["oars", "A second bearing", "The sound tells her where to look before she can make out the moving light.", "splash"],
    ["arrow", "The language carries", "She hears Seressini spoken and rises to shoot from the moving boat.", "rocks"],
    ["recall", "Whose story travels?", "The account given to the council by the captain of the southern galley supports the version that humiliates Seressa."]
  ]);
  thread("voices", "The two silences", "The family’s first conversation follows a death. A lull, a disappearance and a second death produce quite different outcomes.", [
    ["flight", "A broken household", "Only the maternal line escapes together. The name Neven belongs to a man in that group and to the boy left behind."],
    ["learning", "Shared skills", "The elder teaches the granddaughter to shoot and handle weapons. Handling boats is something they both learn in Senjan."],
    ["loss", "Two deaths", "The plague takes two generations at once. It is the grandfather whose words Danica will hear."],
    ["pyre", "A question without an answer", "The dead man himself does not understand what has happened. The mourners can hear only Danica’s scream."],
    ["reply", "An ordinary exchange", "What is still a surprise to the reader has become familiar to the two speakers by spring."],
    ["lull", "Silence by the boat", "Danica has the power to shut him out. There is no indication she did so here.", "choice"],
    ["rail", "A stranger helped", "Miucci’s attempt to reach Leonora gives Danica a way of understanding what will happen later.", "push"],
    ["silence", "Silence by the road", "This time she calls and keeps calling after the danger has passed. The reader can compare this loss with the earlier pause.", "absence"],
    ["voice", "A role reversed", "When the conversation begins again in the last generation, Danica is the one who has died.", "echo"]
  ]);
  thread("leonora", "Leonora and the houses of Jad", "Each encounter changes who is allowed to decide where Leonora will live.", [
    ["exile", "A father’s arrangement", "The convent receives enough money to keep her. The child born there vanishes from her life."],
    ["mask", "A temporary exit", "The physician’s appointment and an invented marriage get her through the gates."],
    ["raid", "A role lost", "The apparent widow can no longer expect the same access to important households."],
    ["rail", "A step reversed", "The account passes to the dead physician. The last thing he sees at the rail is a woman still alive.", "foot"],
    ["leonora", "A shared predicament", "Kay stresses how quickly the two women recognize the other’s isolation."],
    ["blade", "She sees above the room", "She notices the crossbow while Danica is able to counter the attack from the floor."],
    ["island", "The second house", "The vacant office offers protection from further demands by Seressa."],
    ["sentence", "What she requires", "Instead of ordering her father’s death she secures a promise of another religious house, this one to shelter thirty women."],
    ["julia", "Listening to another daughter", "Leonora can recognize Julia’s despair from her own experience of a father’s power."],
    ["memorial", "An absence at the end", "The prayers for the child she never saw continue to the end of her life on Sinan."]
  ]);
  thread("artist", "The painter and the merchant", "A commission that should have finished with a single portrait carries both men into the succession.", [
    ["mission", "An unlikely spy", "The duke counts on the painter’s undisguised professional ambition diverting attention from his orders."],
    ["boarding", "Two passengers assessed", "The artist travels on the merchant’s ship. Leonora and the physician are his fellow passengers."],
    ["caravan", "Under escort", "The merchant is responsible for moving people and merchandise towards the eastern court."],
    ["stands", "Two western visitors", "A square separates the old sanctuary from the remains of the racecourse."],
    ["sitter", "Work at night", "A covert summons adds a second portrait to the official commission."],
    ["truth", "The place and the man", "The painter distinguishes the owner of the palace from the man who posed there."],
    ["heir", "Permission to leave", "Pero makes sure the permission to go west covers his merchant friend as well."],
    ["attack", "A drawn sword", "On the road home the painter sees how quickly Marin reacts to concealed weapons."],
    ["reunion", "The island revisited", "Returns to Sinan become an enduring feature of the painter’s year."],
    ["hands", "Work in stone", "The image before the altar marks his turn towards a second art."]
  ]);
  thread("soldier", "The younger Neven", "Return to the child taken in the raid, then follow the soldier’s efforts to decide what to do with that knowledge.", [
    ["flight", "Abduction", "His departure from Antunic was forced. The family members who escaped do not know where he has gone."],
    ["duel", "Recognition in solitude", "The victory over another trainee brings an unexpected recollection of a sister.", "duel"],
    ["band", "A detachment sent out", "Orders take him away from the main army and into the path of the caravan."],
    ["siblings", "An offer declined", "He recognizes more than he is willing to accept. His sister’s plea gives him a choice.", "heard"],
    ["roads", "Back to his commander", "He follows tracks away from the site of the ambush and kneels to report."],
    ["guns", "Another fight", "At the river the flash and the loss of hearing come before he understands what the raiders have achieved."],
    ["deserter", "A second choice", "The uniform still identifies him to the farmers even after he has left the column."],
    ["farm", "A place to stop", "His first meeting with the farming family begins beside the water."],
    ["wintering", "Learning the language", "He stays through the season of snow, frozen water and wolves."],
    ["gate", "A name claimed", "His return is to the place where his surviving family took refuge. Only the news of the deaths and a house await him."],
    ["south", "Searching beyond Senjan", "He has learned enough about the sea to leave by a different route from the one on which he arrived."],
    ["cups", "A sister hears", "The final account of his livelihood comes from the merchant. The scene gives Danica news of her brother without bringing him into the room."]
  ]);
  thread("guns", "How the news reaches Woberg", "The assault on the guns and the journey of the account take different paths.", [
    ["spy", "A vulnerable fortress", "Savko worries about the cost of repairs even before the campaign season opens."],
    ["retreat", "Time runs out", "Mud, the movement of artillery and the need to return before winter weigh on the commander."],
    ["guns", "A second danger", "Bunic sees the result from a distance. The pursuit still threatens the surviving Senjani."],
    ["rafts", "The river route", "The remaining men at the position choose the water. Tijan had left separately on foot."],
    ["report", "A land route", "The disguised scout reaches people who pray as he does. He can ask the way to Woberg and tell the story."],
    ["walls", "A later fate", "The remembered service of the hundred does not preserve their town when its strategic value changes."]
  ]);
  const annotations = [
    { at: [295, 246], width: 365, title: "Two ways to read",
      text: "Follow the line to the right through the chapters. Read up for the order of events in a life. A drop takes us back in time. Zoom in for the intervening scenes and links." },
    { at: [892, 632], width: 353, title: "What becomes of Senjan?",
      text: "In XXVI a sentry admits Neven at the gate. Before we learn what becomes of him, the teller looks ahead to the day the walls come down. Come back to Obravic to hear his sister’s news." }
  ];
  return sheet("-timeline", "Two warnings in the dark",
    "Read right through the four parts. Drops take Faleri back to the lagoon, Danica to the pyre and Mirko to a galley. The sharpest late changes of scale come as the narrator looks beyond the lifetimes of the travellers and returns to the room with two cups.",
    "One novel through XXVI. The relative positions of distant spring scenes and later lives are estimates. No time can be read off the six bows, and the watch and the raid occur on different boats. " + limits,
    { chart: "timeline", archetype: "warp", cartouche: [277, 38], calendar: "From the imperial audience to the granddaughter",
      warp: { mode: "narrative", readingScale: scale(sections, "passage"), storyScale: scale(periods, "incident"),
        storyLabel: "In their lives ↑", storyTicks: ticks(periods) },
      axis: { label: "As we learn it →", ticks: ticks(sections) }, eras: sections, tracks, events, links, chronology, annotations },
    sources, routes, { places: { regions: { "The watch and the memories": [144, 75, 1132, 808],
      "From Obravic to the bay": [60, 435, 529, 440], "The caravan and the campaign": [664, 226, 437, 465],
      "The return west": [959, 92, 419, 371] } } });
}

if (require.main === module) [bayMap(), wind(), family(), memories()].forEach(generate);
