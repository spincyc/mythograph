// node tools/generators/fionavar.js [data/fionavar[-timeline|-kin|-voices]]
// Positions in the three insets are local to the scene. Only the river and
// the ship's approach have compass directions in the selected chapters.
const path = require("node:path");
const {round, group, line, shape, place, times, moon, arc, smooth, ribbon, dice} = require("../kit/shapes");
const {panel, wood} = require("../kit/map");
const {tree, dog, rock, person} = require("../kit/figures");
const {bridge, tower} = require("../kit/buildings");
const {writeSheet, writeJSON, weigh} = require("../kit/write");

const titles = ["The Summer Tree", "The Wandering Fire", "The Darkest Road"];
const chapters = ["Chapter 8", "Chapter 11", "Chapter 6"];
const primary = ["hssummertree1", "wanderingfire", "darkestroad"];
const pages = [...primary, "thompson", "randallfionavar", "denafionavar"];
const urls = pages.map(page => "https://brightweavings.com/" + page + "/");
const limits = [
  "The chapter 8 excerpt ends at dawn after Paul’s second night. The rain he promises has yet to fall. Neil Randall supplies the name Cavall for the grey dog.",
  "The chapter 11 excerpt gives two accounts of a single collision. Kevin cannot tell who killed the boar. Whether he could have vaulted it unaided remains open.",
  "The chapter 6 excerpt ends on the beach. Only Paul hears Liranan’s reply. Kay identifies Arthur as unconscious in his interview with Raymond H. Thompson.",
];
const series = {
  companion: "fionavar",
  title: "The Fionavar Tapestry",
  author: "Guy Gavriel Kay",
  category: "Fantasy",
  preview: [0, 0, 1400, 960],
};
const cite = (v, locator, note) => ({locator: titles[v] + " · " + chapters[v] + " · " + locator, note, refs: [v]});
const volume = (v, routes) => ({
  title: titles[v],
  limits: limits[v],
  routes,
  sources: [[urls[0], urls[4]], [urls[1]], [urls[2], urls[3]]][v],
});
const at = (p, dx, dy) => [p[0] + dx, p[1] + dy];

const editions = ["05ivBAAAQBAJ", "_bGaBAAAQBAJ", "242aBAAAQBAJ"].map(id => "https://books.google.com/books?id=" + id);
const atlas = "https://brightweavings.com/hsdictionary/";
const sources = [...urls, ...editions];
// PT locators identify indexed passages in the Penguin e-books. The later
// volumes open with Kay’s own retrospective accounts of their predecessors.
const passage = (v, pt, loc, note) => ({
  locator: titles[v] + " · PT" + pt + " · " + loc, note, refs: [6 + v],
});
const fullBook = (v, routes, refs = [], limit = "") => {
  const book = volume(v, routes);
  return {...book, sources: [...book.sources, editions[v], ...refs], limits: [book.limits, limit].filter(Boolean).join(" ")};
};

function land() {
  const anchors = {
    tree: [230, 523],
    duel: [228, 687],
    edge: [370, 805],
    bridge: [752, 751],
    strip: [614, 691],
    lost: [546, 483],
    wolves: [644, 377],
    bank: [735, 239],
    course: [1023, 797],
    rocks: [1181, 520],
    calm: [1158, 359],
    beach: [1250, 240],
  };
  const {tree: trunk, duel, edge, bridge: span, strip, lost, wolves, bank, course, rocks, calm, beach} = anchors;
  const rnd = dice(19);
  const forest = wood([[15, 174], [450, 174], [450, 945], [15, 945]], [[227, 551, 197, 355]]);
  const latham = [[775, 0], [769, 87], [798, 187], [773, 254], [786, 368], [742, 493], [772, 617], span, [747, 857]];
  const ice = smooth(latham, 43);
  const bay = [
    [940, 0], [1400, 0], [1400, 960], [1135, 960], [1149, 875], [1221, 735], [1213, 642], [1193, 591], rocks,
    [1272, 469], [1318, 398], [1314, 302], beach, [1188, 218], [1111, 228], [1044, 298], [984, 350], [1005, 224],
    [995, 161], [940, 142]
  ];
  // The Darkest Road, chapter 6. Model the two arms of the bay around
  // the wreck. Keep the beach below Lisen’s Tower and the swim clear.
  const northPoint = [[1021, 265], [1044, 232], [1048, 201], [1073, 174], [1104, 154]];
  const innerShore = [[1239, 534], [1275, 507], [1308, 495], [1330, 465], [1353, 404], [1350, 362]];
  const outerShore = [[1242, 618], [1264, 650], [1256, 689], [1260, 718], [1234, 766]];
  // Scale-independent emblems. The stone shapes, tree crowns and rigging
  // distinguish landmarks, without assigning species or a historical vessel.
  const glade = group(
    moon(...at(trunk, -21, -272), 38, .24),
    tree(...trunk, {h: 252, seed: 7, tint: "#698259"}),
    times(6, i => line(arc(...trunk, 44 + 12 * i, 6 + i * 3, 15, 166, 15), .82, "guide")),
    dog(...at(duel, -58, 0), {scale: 5.6, tint: "#7c8586"}),
    dog(...at(duel, 71, 0), {scale: 8.4, flip: true, tint: "#38353c"}),
    shape([at(duel, 25, -69), at(duel, 31, -74), at(duel, 38, -66), at(duel, 33, -63)], "interior", "#fbf3dc"),
    times(3, i => line(arc(...at(trunk, 0, 26), 26 + 15 * i, 24 + 15 * i, 42, 138, 14), 1.5, "cable")),
    dog(...edge, {scale: 2.7, gait: "walk", tint: "#38353c"}),
  );
  const copse = [];
  for (let i = 0; i < 66; i++) {
    const x = rnd(497, 892), y = rnd(90, 626);
    if (ice.some(([a, b]) => Math.hypot(x - a, y - b) < 55) ||
      [bank, wolves, lost].some(([a, b]) => Math.hypot((x - a) / 2, y - b) < 49) || (y > 490 && y < 592) ||
      (x > 811 && y < 308) || copse.some(([a, b]) => Math.hypot(x - a, y - b) < 42))
      continue;
    copse.push([x, y]);
  }
  const hunt = group(
    shape(ribbon(ice, 41, 48), "water", "#b2cbcc", "horizontal"),
    copse.map(([x, y], seed) => tree(x, y, {kind: "bare", h: rnd(32, 62), seed})),
    times(3, i => person(...at(strip, i * 15, -i * 3), {scale: 1.36, flip: true})),
    tree(...lost, {kind: "bare", h: 64}),
    times(3, i => tree(816 + 38 * i, 619 - i * 84, {kind: "bare", h: 48, seed: i})),
    bridge(...at(span, 0, 33), {w: 109, h: 25, arches: 2}),
    dog(...bank, {scale: 3.6, flip: true, tint: "#727779"}),
    times(4, i => person(835 + 15 * i, 250 + (i % 2) * 8, {scale: 1.36, flip: true})),
    dog(...wolves, {scale: 3.6, flip: true, tint: "#353232", gait: "gallop"}),
    dog(...at(wolves, 41, 18), {scale: 2.5, flip: true, tint: "#827b70"}),
  );
  const ship = group(
    shape([[-61, -24], [-32, -18], [27, -18], [60, -32], [42, -4], [27, 0], [-42, 0]], "roof", "#804d35", "horizontal"),
    line([[0, -20], [0, -104]], 3.3),
    line([[-52, -23], [0, -103], [48, -29]], 1.1),
    shape([[-35, -89], [24, -87], [47, -65], [52, -48], [46, -32], [-24, -34], [-14, -51], [-19, -73]], "interior",
      "#f7edd6"),
    times(4, i => line(smooth([[-22 + i * 12, -88], [i * 12, -61], [-12 + i * 12, -34]], 12), .7)),
  );
  const sea = group(
    place(ship, ...course, {turn: -12}),
    tower(...at(beach, 55, -28), {h: 132, w: 43, top: "flat"}),
    times(5, i => person(...at(beach, -36 + i * 15, -18 + (i === 0 ? 7 : 0)), {scale: 1.2, flip: true})),
    times(
      7, i => rock(...at(rocks, (i - 3) * 15, (3 - i) * 9 + rnd(1, 12)), {w: rnd(19, 39), h: rnd(16, 47), seed: i})),
    times(3, i => line([[1142 - i * 2, 355 + i * 5], [1170 + i * 2, 355 + i * 5]], 1.3, "canal")),
    times(5, i => line([[1025 + 10 * i, 337 + i * 22], [1097 + 9 * i, 337 + i * 22]], 1.1, "canal")),
    times(12,
      i => {
        const x = 950 + rnd(0, 35), y = 515 + i * 16;
        return line(smooth(times(14, j => [x + j * 10, y + 6 * Math.sin(j * 1.45)]), 8), 1.1, "canal");
      }),
    times(3, i => line(smooth([[1035, 690 + i * 7], [1098, 617 + i * 7], [1146, 559 + i * 7]], 15), .8, "guide")),
    times(3, i => line(smooth([[1168 + i * 10, 450], [1147 + i * 15, 378], [1213 + i * 10, 286]], 15), 1, "guide")),
  );
  const stop = (key, dx, dy, kind = "illustrated") => ({at: anchors[key], offset: [dx, dy], major: true, kind});
  const branch = (id, place, label, locator, note, item) => ({
    id,
    place,
    label,
    locator,
    note,
    refs: [0],
    ...(item && {links: [{label: "Compare the two accounts", hash: "#fionavar-voices?item=" + item}]}),
  });
  const route = (name, time, note, visits, refs = [0]) =>
    ({name, time, note, major: true, refs, stops: visits.map(v => v.place), visits});
  const fight = branch("dog/duel", "The glade", "The dog hears", "Ch. 8 · Paul’s cry",
    "Only the wolf looks up. The narrator lets us hear the vow with the dog and feel it gather strength.", "heard");
  return overview({
    land:{
      coast:[bay],forests:[forest],
      lakes:[[[473,802],[550,772],[642,788],[722,819],[779,817],[854,803],[920,859],[920,950],[475,950]]],
      rivers:[latham], hills:[northPoint, innerShore, outerShore], roads:[],
    },
    scene:group(glade,hunt,sea),
    places:{
      settlements:{
        "Summer Tree":stop("tree",0,-146), "The glade":stop("duel",0,37), "Glade edge":stop("edge",-43,20),
        "Latham bridge":stop("bridge",0,53), "Lake strip":stop("strip",-54,7),
        "Leinanwood":stop("lost",23,4), "First attack":stop("wolves",0,46),
        "Cavall’s warning":stop("bank",-36,-26), "Prydwen":stop("course",0,51),
        "Southern rocks":stop("rocks",6,65), "Still water":stop("calm",22,6), "The beach":stop("beach",0,34),
      },
      titles:{
        "The frozen Latham":[696,68,0,21,"river"],
        "Cathalians":[861,200,0,14,"plain"], "Lost bearings":[629,552,0,17,"warning"],
        "Frozen lake":[695,891,0,23,"sea"], "Anor Lisen":[1104,95,0,23,"polity"],
        "Lisen’s Tower":[1169,174,0,15,"plain"], "Outer gale":[1039,477,0,19,"sea"],
      },
    },
    passages:[
      {from:"The glade",to:"Glade edge",via:[at(duel,71,61)]},
      {from:"The glade",to:"Summer Tree",via:[at(duel,-50,-60)]},
      {from:"Latham bridge",to:"Lake strip",via:[at(span,-75,-20)]},
      {from:"Lake strip",to:"Leinanwood",via:[at(strip,-74,-88)]},
      {from:"Leinanwood",to:"First attack",via:[at(lost,25,-63)]},
      {from:"First attack",to:"Cavall’s warning",directed:true,break:"In chapter 11 Dave loses his bearings in the wood and all sense of time in the fight. His next clear view is across the frozen river."},
      {from:"Prydwen",to:"Southern rocks",mode:"sea",via:[at(course,59,-122)]},
      {from:"Still water",to:"The beach",mode:"sea",via:[at(calm,29,-63)]},
    ],
    books:[
      volume(0,[
        route("Galadan","Chapter 8","The silver between the wolf’s ears gives him away as he retreats.",[
          branch("wolf/duel","The glade","Man into wolf","Ch. 8 · Galadan’s challenge","The wolf takes the named visitor’s place. The twins foresaw the match and could not name its winner."),
          branch("wolf/edge","Glade edge","A flash of silver","Ch. 8 · withdrawal","Blood has darkened the dog’s coat. Silver tells Paul which animal is leaving."),
        ]),
        route("Grey dog","Chapter 8","Only after the fight can the dog lift its head toward Paul. Neil Randall identifies the dog from the palace wall as Cavall.",[
          fight,branch("dog/tree","Summer Tree","A second promise","Ch. 8 · farewell","The injured dog comes to Paul. He promises again to hold on. The howl carries beyond the wood."),
        ], [0,1]),
      ]),
      volume(1,[
        route("Dave’s party","Chapter 11","The hunters set out at midsummer in snow. They mean to meet the Cathalians at the river.",[
          branch("hunt/bridge","Latham bridge","Left flank","Ch. 11 · formation","Diarmuid leads Dave over the bridge. Arthur takes the other flank."),
          branch("hunt/strip","Lake strip","Southwest edge","Ch. 11 · release of the dogs","The party stands between frozen lake and wood. Cavall takes the pack in first."),
          branch("hunt/trees","Leinanwood","Turning east","Ch. 11 · tree cover","They start northwest before sweeping back. Dave loses his bearings and follows Diarmuid."),
          branch("hunt/attack","First attack","Before the river","Ch. 11 · wolves","The wolves reach the party before the two armies can close on them."),
          branch("hunt/warning","Cavall’s warning","An interrupted rite","Ch. 11 · after the reports","Shalhassan and Arthur each report six dead. Cavall growls, and Dave turns to see Kevin facing the boar.","turn"),
        ]),
      ]),
      volume(2,[
        route("Prydwen","Chapter 6","Coll gives up trying to regain the unnamed port. Arthur and then Lancelot join him at the tiller.",[
          branch("ship/course","Prydwen","Running northeast","Ch. 6 · change of course","Paul recognizes the Weaver’s storm but leaves Coll to choose the course."),
          branch("ship/impact","Southern rocks","The hull breaks","Ch. 6 · southern entrance","The people on the beach can see the rocks. The crew cannot steer clear. Paul calls to Liranan at impact.","rocks"),
        ]),
        route("Swimmers","Chapter 6","The ship breaks apart. The survivors swim through calm water beneath the tower. In Thompson’s interview Kay says Lancelot carries the unconscious Arthur.",[
          branch("swim/gift","Still water","A private answer","Ch. 6 · Liranan’s reply","The gale still runs beyond the bay. Only Paul hears Liranan call the rescue a gift.","gift"),
          branch("swim/shore","The beach","Five waiting","Ch. 6 · reunion","Cavall comes out of the water beside the man carrying Arthur. Jennifer steps forward alone."),
        ], [0,1]),
      ]),
    ],
    anchors,
  }, ship);
}

// At the right, three scene enlargements share one scale reduction, never
// a route coordinate system. The larger map follows Sue Reynolds’s relative
// placements. The island below shows stages of the approach, without bearings.
function overview(insets, ship) {
  const {land, places, passages, books, anchors} = insets;
  const point = ([x, y]) => [round(630 + x * .55), round(6 + y * .55)];
  const saved = new Map(Object.entries(anchors).map(([key, p]) => [p, key]));
  for (const key of Object.keys(anchors)) anchors[key] = point(anchors[key]);
  const fit = p => saved.has(p) ? anchors[saved.get(p)] : point(p);
  for (const [key, curves] of Object.entries(land)) land[key] = curves.map(row => row.map(fit));
  for (const path of passages) if (path.via) path.via = path.via.map(fit);
  for (const item of Object.values(places.settlements)) {
    item.at = fit(item.at);
    item.offset = item.offset.map(a => round(a * .6));
  }
  for (const [key, [x, y, angle, size, kind]] of Object.entries(places.titles))
    places.titles[key] = [...point([x, y]), angle, Math.max(12, round(size * .72)), kind];
  Object.assign(places.titles, {
    "Mörnirwood": [754, 54, 0, 19, "forest"],
    "Brennin": [366, 535, -14, 23, "polity"],
    "Cathal": [219, 903, -8, 19, "polity"],
    "The Saeren": [468, 721, -12, 16, "river"],
    "Pendaran": [179, 433, -53, 20, "forest"],
    "Daniloth": [229, 278, -27, 19, "polity"],
    "Gwynir": [333, 235, -24, 17, "forest"],
    "Mount Rangat": [347, 140, 0, 19, "range"],
    "Rök Barrens": [457, 53, 0, 19, "plain"],
    "The Plain": [349, 333, -29, 23, "plain"],
    "Eridu": [534, 415, 0, 23, "polity"],
    "Carnevon": [457, 427, 59, 16, "range"],
    "Gwen Ystrat": [467, 633, 22, 17, "region"],
    "Linden Bay": [69, 210, 35, 16, "sea"],
    "Sea of Lisen": [86, 327, 48, 16, "sea"],
    "Cader Sedat": [821, 584, 0, 24, "polity"],
    "The voyage out": [1177, 587, 0, 19, "sea"],
    "Winds on either side": [1042, 913, 0, 16, "sea"],
  });
  places.regions = {
    "Mörnirwood": panel(630, 0, 884, 540), "Latham": panel(884, 0, 1142, 540),
    "Anor Lisen": panel(1142, 0, 1400, 540), "The voyage": panel(630, 545, 1400, 960),
    "Brennin and Cathal": panel(12, 478, 618, 946), "The Plain and the Ice": panel(12, 50, 618, 485),
    "The twin mountains": panel(386, 113, 623, 419), "The Great Wood": panel(43, 275, 298, 592),
  };
  function mark(name, x, y, dx, dy, kind = "landmark", minZoom = 1) {
    places.settlements[name] = {at: [x, y], offset: [dx, dy], kind, major: minZoom === 1, minZoom};
  }
  mark("Toronto", 95, 543, 0, 6, "illustrated");
  mark("Stonehenge", 95, 578, 0, 6, "illustrated");
  mark("Glastonbury Tor", 95, 614, 0, 6, "illustrated");
  mark("Paras Derval", 336, 626, 14, 8, "capital");
  mark("Ysanne’s lake", 302, 587, -11, -10);
  mark("Vae’s shop", 317, 640, 0, 18, "city", 1.8);
  mark("East wood", 387, 614, 12, -8, "landmark", 1.6);
  mark("Godwood", 254, 645, -8, 24);
  mark("Saeren Gorge", 357, 706, 12, -15, "pass");
  mark("Larai Rigal", 308, 768, -16, 8, "capital");
  mark("Seresh", 208, 706, -14, 0, "port");
  mark("Cynan", 207, 751, -14, 10, "port");
  mark("Latham camps", 426, 492, -12, -8, "camp", 1.4);
  mark("Third tribe", 331, 430, 16, 7, "camp");
  mark("Pendaran edge", 247, 477, 11, 8, "landmark", 1.6);
  mark("Cave of the Sleepers", 245, 543, 19, 18);
  mark("Celidon", 322, 364, 11, 8, "camp");
  mark("Gwynir scouts", 334, 283, 15, 11, "camp");
  mark("Cliffs of Rhudh", 86, 370, -8, -8, "landmark", 1.6);
  mark("Sennett Strand", 77, 279, 3, -12, "landmark", 1.5);
  mark("Celyn mouth", 122, 253, 14, -5, "landmark", 1.5);
  mark("Adein", 286, 364, 0, -10, "battlefield", 1.6);
  mark("Andarien", 202, 203, 0, 24, "battlefield");
  mark("Starkadh", 146, 151, 14, 5, "fortress");
  mark("Taerlindel", 171, 660, -12, 2, "port");
  mark("Jetty path", 184, 633, 9, -7, "landmark", 1.8);
  mark("Morvran", 452, 563, 0, -19, "temple");
  mark("Dun Maura", 519, 558, 9, -12, "temple");
  mark("Khath Meigol", 430, 361, -13, 10, "pass");
  mark("Seithr’s Hall", 523, 271, 0, -20, "fortress");
  mark("Calor Diman", 486, 297, 12, 16);
  mark("Tower strand", 94, 452, 0, -20);
  mark("Sacred grove", 163, 381, 5, -20);
  mark("Soulmonger", 1265, 731, 0, 36, "illustrated");
  mark("Windless sea", 1041, 748, 0, 24, "illustrated");
  mark("Turning island", 919, 814, 0, 30, "illustrated");
  mark("Great Hall", 809, 705, 0, 33, "illustrated");
  mark("Chamber of the Dead", 759, 811, 0, 25, "illustrated");

  // The first two cutouts end in the ragged paper edge and frozen lake.
  // Neither is a separate island on the regional chart.
  land.coast.unshift(
    [[630, 0], [884, 0], [884, 529], [847, 532], [807, 526], [771, 535], [718, 529], [676, 533], [630, 525]],
    [[884, 0], [1142, 0], [1142, 525], [1111, 510], [1078, 481], [1045, 476],
    [1023, 481], [987, 475], [959, 463], [924, 467], [905, 486], [884, 521]],
  );
  land.coast.push([
    [0, 0], [630, 0], [630, 960], [128, 960], [136, 914], [151, 884], [148, 846], [167, 817],
    [179, 781], [207, 751], [211, 731], [208, 706], [184, 691], [171, 660], [186, 643],
    [207, 606], [212, 595], [181, 577], [149, 561], [128, 550], [121, 527], [110, 504],
    [114, 473], [94, 452], [108, 442], [105, 412], [85, 377], [96, 349], [87, 299],
    [76, 265], [102, 277], [127, 269], [119, 242], [89, 225], [101, 209], [79, 196],
    [86, 167], [54, 164], [28, 177], [0, 168],
  ], [
    [666, 734], [684, 693], [714, 677], [738, 654], [762, 655], [798, 625], [832, 647],
    [865, 643], [885, 669], [879, 695], [918, 738], [917, 764], [936, 788], [919, 814],
    [897, 820], [883, 857], [849, 874], [805, 861], [769, 878], [723, 858], [696, 862],
    [694, 836], [670, 815], [681, 780], [662, 760],
  ]);
  land.lakes.push(
    [[204, 232], [218, 225], [228, 229], [218, 244], [205, 243], [199, 239]],
    [[291, 583], [294, 568], [308, 564], [317, 575], [313, 590], [302, 587]],
    [[452, 563], [444, 554], [452, 528], [460, 529], [467, 540], [462, 553]],
    [[486, 297], [476, 292], [480, 284], [498, 277], [507, 282], [498, 291]],
  );
  land.rivers.push(
    [[202, 237], [179, 239], [161, 245], [143, 249], [122, 253]],
    [[523, 666], [490, 688], [451, 699], [421, 695], [395, 705], [357, 706], [329, 723], [297, 718], [261, 727], [204, 729]],
    [[468, 461], [444, 476], [428, 495], [445, 510], [451, 533]],
    [[441, 340], [391, 335], [360, 341], [329, 344], [305, 351], [286, 364], [270, 392], [247, 405]],
    [[401, 388], [373, 400], [342, 421], [288, 428], [266, 440], [230, 447], [194, 464], [143, 513], [122, 524]],
  );
  land.ridges = [
    [[47, 103], [75, 128], [102, 124], [137, 105], [182, 117], [230, 105], [270, 123]],
    [[263, 163], [282, 142], [299, 112], [318, 119], [338, 153]],
    [[364, 114], [403, 98], [440, 110], [464, 144], [505, 148], [535, 179], [611, 207]],
    [[437, 228], [457, 257], [457, 283]], [[528, 304], [556, 292], [580, 316]],
    [[397, 296], [415, 317], [425, 344]], [[438, 373], [455, 398], [469, 442], [488, 463]],
    [[489, 472], [509, 488], [527, 510], [560, 524]], [[550, 551], [537, 593], [523, 624], [487, 646]],
  ];
  land.forests.push(
    [[120, 323], [168, 305], [225, 310], [249, 348], [239, 395], [254, 453], [237, 483],
      [250, 530], [211, 570], [143, 536], [126, 462], [136, 432], [108, 393]],
    [[269, 200], [383, 157], [414, 215], [393, 267], [357, 281], [315, 269], [269, 284], [241, 239]],
    [[123, 261], [213, 242], [249, 266], [230, 301], [163, 304], [126, 293]],
    [[227, 613], [274, 611], [313, 625], [273, 660], [227, 658]],
    [[371, 613], [412, 570], [440, 579], [432, 616], [408, 637]],
    [[432, 745], [491, 715], [519, 703], [551, 674], [611, 664], [621, 928], [515, 895], [454, 849]],
  );
  land.roads = [
    {name: "Seresh road", kind: "road", minZoom: 1, points: [[208, 706], [250, 685], [284, 680], [304, 659], [336, 626]]},
    {name: "Gardens to Cynan", kind: "road", minZoom: 1, points: [[207, 751], [246, 747], [281, 755], [308, 768]]},
    {name: "The east road", kind: "road", minZoom: 1, points: [[336, 626], [351, 592], [377, 571], [408, 565], [452, 563]]},
    {name: "North Keep road", kind: "road", minZoom: 1, points: [[336, 626], [319, 605], [281, 562], [279, 551]]},
    {name: "Road from Taerlindel", kind: "road", minZoom: 1, points: [[171, 660], [197, 616], [238, 604], [285, 607], [336, 626]]},
  ];

  // In the approach inset, opposed bands of moving water leave the middle
  // clear. The castle, vessel and slab mark episodes, not a floor plan.
  const approach = group(
    line([[630, 0], [630, 960]], 2.3), line([[630, 540], [1400, 540]], 2),
    line([[884, 0], [884, 540]], 1.5), line([[1142, 0], [1142, 540]], 1.5),
    shape([[19, 514], [166, 514], [166, 643], [19, 643]], "interior", "#eddfbb"),
    line([[25, 519], [161, 519], [161, 637], [25, 637], [25, 519]], 1, "guide"),
    place(ship, 1205, 707, {scale: .75, flip: true, turn: 9}),
    times(3, i => line(smooth([[1185, 724 + i * 7], [1211, 718 + i * 8], [1238, 715 + i * 8],
      [1274, 699 + i * 7], [1309, 706 + i * 7], [1337, 721 + i * 7]], 7), 2.1, "canal")),
    shape([[1253, 706], [1279, 683], [1307, 681], [1325, 693], [1329, 713], [1306, 704], [1271, 706]], "metal", "#536466"),
    line([[1292, 690], [1305, 691]], 3.4),
    times(5, i => line(smooth(times(19, j => [942 + j * 11, 635 + 11 * i + Math.sin(j * 1.12) * 8]), 9), 1.5, "canal")),
    times(5, i => line(smooth(times(34, j => [950 + j * 12, 812 + 12 * i + Math.sin(j * 1.29) * 9]), 9), 1.5, "canal")),
    times(3, i => line([[976, 720 + 7 * i], [1118, 720 + 7 * i]], 1.25, "canal")),
    tower(768, 707, {h: 60, w: 26, top: "flat"}), tower(844, 707, {h: 68, w: 26, top: "flat"}),
    shape([[781, 674], [832, 674], [832, 707], [781, 707]], "masonry", "#9c8977"),
    shape([[797, 708], [797, 690], [805, 683], [813, 690], [813, 708]], "interior", "#403932"),
    shape([[718, 790], [778, 790], [796, 802], [738, 802]], "masonry", "#d7ceb8"),
    shape([[738, 802], [796, 802], [796, 811], [738, 811]], "masonry", "#a79880"),
    shape([[718, 790], [738, 802], [738, 811], [718, 799]], "masonry", "#8b7861"),
    times(3, i => line(arc(801, 757, 154 + 8 * i, 140 + 7 * i, 130, 224, 18), 1.3, "guide")),
    times(3, i => line(arc(801, 757, 154 + 8 * i, 140 + 7 * i, 32, 112, 18), 1.3, "guide")),
  );
  // Evidence for movement is distinct from the cartographic source.
  // Interruptions also keep crossings of worlds off the ground network.
  function way(v, key, name, time, note, rows) {
    const book = books[v];
    const visits = rows.map(([id, place, label, pt, detail, source = v]) => {
      const chapter = typeof pt === "string" && pt.startsWith("Ch.");
      const ref = chapter ? urls[source] : editions[source];
      if (!book.sources.includes(ref)) book.sources.push(ref);
      return {id: key + "/" + id, place, label, note: detail, refs: [book.sources.indexOf(ref)],
        locator: titles[source] + " · " + (chapter ? pt : "PT" + pt) + " · " + label};
    });
    book.routes.push({name, time, note, visits, refs: [...new Set(visits.flatMap(step => step.refs))],
      stops: visits.map(step => step.place)});
  }
  way(0, "paul", "Paul and the old king", "Conference to coronation",
    "Look for a sacrifice first on the chessboard, then outside the city in the Godwood. The Tree is enlarged separately above the voyage.", [
      ["campus", "Toronto", "The conference", "18, 22, 30", "A Friday evening crowd gathers on campus. An image of trees enters the hall before the account of other worlds makes the journey conceivable."],
      ["king", "Paras Derval", "The king’s board", "84–86", "After the crossing Paul finds himself playing chess with Ailell. The old king admires the beauty of his opponent’s sacrifice but wins the game."],
      ["gorge", "Saeren Gorge", "The ropes", "107–114", "Diarmuid’s party tackles the cliff crossing between Brennin and Cathal. An arrow carries a line into the stone on the other side of the river."],
      ["walls", "Larai Rigal", "Outside the walls", 155, "Paul and Kevin take their places with Diarmuid’s men. Their post is outside the walls. Sharra’s meeting with the prince takes place within."],
      ["door", "Paras Derval", "A second visit", "184–185", "A melody he cannot escape follows Paul through the streets and back to the king’s door. Gorlaes opens it."],
      ["wood", "Godwood", "Three nights", "186, 209–214, 254–259", "The moon wanes over the binding. A wolf and dog fight below the Tree on the second night. On the third, the road where Rachel died returns before the rain."],
      ["pwyll", "Paras Derval", "Presented as Twiceborn", "389–391", "Loren’s announcement puts the survivor in the room with the claimant to the crown. Paul refuses to leave the war to Aileron alone."],
    ]);
  way(0, "seers", "Kim and the Baelrath", "The king’s reception to the closing vision",
    "A new Seer learns to look across time and eventually reaches across space. The final return is confirmed by Kay’s account at the start of the third volume.", [
      ["hall", "Paras Derval", "Ysanne at court", 80, "Kim reacts to the old woman’s name before she knows what the visit to court will mean for her."],
      ["cottage", "Ysanne’s lake", "The dreaming", "101, 116, 122–123, 228", "A Dwarf accompanies Kim to the lake. Eilathen shows her the first war. Later the legacy of the Seer gives her a much deeper knowledge of Fionavar."],
      ["ring", "Paras Derval", "A vision at court", "374, 396, 417", "Kim leaves the cottage with Aileron’s men waiting by the lake. After the coronation it is the Baelrath that shows her what has happened to Jennifer."],
      ["five", "Toronto", "Five taken home", 12, "In the account of the close of The Summer Tree, the Warstone carries the entire party home. Kim has reached the one member out of sight, a captive at Starkadh.", 2],
    ]);
  way(0, "swan", "Jennifer and Avaia", "Before and after the breaking of Rangat",
    "The eastern wood, the flight and the landing are disclosed in stages. Follow the swan as far as the gates and Kim’s reach back from there.", [
      ["game", "Paras Derval", "The counting game", 10, "Kay recalls Jennifer watching Leila call Finn to the Longest Road. The child and his mother will be waiting in this city on Jennifer’s next visit.", 2],
      ["circle", "East wood", "Surrounded", "187, 192–194, 207", "Music among the lios alfar gives way to an encirclement by wolves and svart alfar. The swan has teeth and claws. Brendel reports the loss to the others."],
      ["gates", "Starkadh", "A third day in the air", "236, 399", "Avaia angles northwest, putting the smoking mountain to the east. Jennifer remembers seeing the fortress against the glaciers before being dragged through its gates."],
      ["away", "Toronto", "Out of the fortress", 12, "Kim reaches Jennifer during Rakoth’s assault. The five have crossed together, though they were separated by the whole length of the land.", 2],
    ]);
  way(0, "riders", "Dave, Levon and Torc", "The delayed landing to the first Council",
    "Chapter 10 goes back to the first crossing. In the Great Wood the narrator reunites the two clocks by naming Paul’s third night.", [
      ["apart", "Toronto", "Separated in the crossing", 10, "The same departure that takes the others to the High Kingdom brings Dave down on the grasslands to its north.", 2],
      ["guest", "Third tribe", "Davor", "267, 284, 302", "The man who rolled on landing is introduced to the household as Davor. He watches Tabor turn Levon’s kill into a dance."],
      ["danger", "Pendaran edge", "The only opening", "330, 335–341", "Riding south with the Wood to the west, Dave sees a black swan going north. The later ambush forces the three survivors to seek refuge among hostile trees."],
      ["horn", "Cave of the Sleepers", "The discovery after the escape", "11", "On the southern edge of the Wood the three wake safely. Dave finds Owein’s Horn and Levon locates the cave. Their discovery precedes the release by a winter.", 2],
      ["oath", "Paras Derval", "The first Council", 12, "Kay’s account in The Wandering Fire follows the three friends south with knowledge of the sleepers. They arrive in time for the first Council of the new reign.", 1],
    ]);
  way(0, "embassy", "Sharra with the embassy", "The red moon to the Council",
    "The return to Brennin takes the ordinary river crossing. Compare this passage with the ropes at the gorge.", [
      ["moon", "Larai Rigal", "The order to depart", "261, 381", "Shalhassan will not let the embassy wait for daylight. His daughter binds her hair and slips into the company in the general haste."],
      ["south", "Cynan", "The southern bank", 381, "Sharra counts on lax discipline in the Garden Country. The embassy heads for the usual crossing near the mouth of the Saeren."],
      ["north", "Seresh", "Horses on the barge", "381–382", "The familiarity of the greetings on the northern bank interests the princess. In Seresh the travellers learn that Ailell is dead."],
      ["answer", "Paras Derval", "The heir of Cathal speaks", "387, 410", "When Aileron calls on the embassy, Sharra answers. The history of Cathal’s service in the old war supplies the terms of her reply."],
    ]);
  way(1, "summoning", "Kim and the summoning name", "The return of the Warrior",
    "Read the three framed names as places in our world. The journey to the stones and the solitary act at the Tor require different kinds of travel.", [
      ["wait", "Toronto", "The waiting dream", 12, "The five return here after the first crossing. Kim is waiting to learn the name with which she can call the Warrior.", 2],
      ["father", "Stonehenge", "A dead king", 13, "The five travel to the stones together. Kim uses the Warstone to raise Uther and make him identify the place where his son rests.", 2],
      ["name", "Glastonbury Tor", "Childslayer", 13, "Kim sends the others on to Fionavar. She reaches the Tor by magic, alone, and calls Arthur by the name she has obtained.", 2],
      ["court", "Paras Derval", "The name they know", "140–141, 145", "At the king’s table the Warrior is introduced as Arthur Pendragon. Kim later tells Sharra about her dream."],
    ]);
  way(1, "family", "Paul and the two boys", "Birth to the meeting in the Godwood",
    "The household that takes in Jennifer’s son loses Finn first. Paul sees the second boy take a different road.", [
      ["danger", "Toronto", "A pursuit across worlds", 12, "Galadan’s pursuit brings the danger to Jennifer and Paul at home. Paul makes the crossing to Fionavar.", 2],
      ["door", "Vae’s shop", "A knock in the night", "32–36", "Beneath the living quarters, wool and handiwork surround the women’s conversation. Jennifer entrusts her infant son to Finn’s mother."],
      ["sent", "Toronto", "A secret kept", 12, "The priestesses must know where the child has gone. Paul and Jennifer need Jaelle’s help to get home again.", 2],
      ["winter", "Paras Derval", "News of Finn", 178, "By the time Kevin asks whether Paul is going east to hunt, Finn has gone. Paul stays behind with the household."],
      ["glade", "Godwood", "A question of fairness", "257–263", "At the Tree Paul remembers his own ordeal in very different weather. Darien, suddenly grown, asks why he should be denied his father’s side of the story."],
    ]);
  way(1, "kev", "Kevin’s midsummer", "The eastern road to Dun Maura",
    "Cavall goes into the forest ahead of the hunters and later leads a single rider out from the festival lights.", [
      ["column", "Paras Derval", "Departure east", 185, "The company rides out of the capital. A bark on the snowy slope forces a stop almost before the journey has begun."],
      ["town", "Morvran", "Back to town", "195, 199", "Kim sees Kevin ride into town with Brock and two of the prince’s men. She follows Jaelle and the mages into the Temple precincts."],
      ["hunt", "Lake strip", "Waiting for the pack", "Ch. 11", "Kevin wants to know where the mages have gone. The hunters have taken up their places between frozen lake and wood."],
      ["wound", "Cavall’s warning", "The boar", "Ch. 11", "Kevin turns even before Cavall sounds the alarm. When the tackle spoils his hold, the tusk opens a wound and others have to carry him away."],
      ["lights", "Morvran", "Looking back", 242, "From the hill Kevin can still see the lights of town and Temple. When he follows the dog down the slope the sound of revelry falls away."],
      ["alone", "Dun Maura", "The ferns", "243, 248", "He turns his horse toward town and enters the cave without Cavall. Inside he is addressed as Liadon and told where to pour the bowl."],
    ]);
  way(1, "adein", "Ivor’s ride", "Warnings on the Plain",
    "Word of an advancing army changes Ivor’s timetable. The riders pass the stones in time to contest the river.", [
      ["camp", "Latham camps", "Orders for the tribes", "304–305, 319", "Back after two days of slow riding with Gereint, Ivor circles the camps. He walks by the thawed Latham with Tabor. News from the north will leave only an hour before the men must ride."],
      ["stones", "Celidon", "The stones on the right", 325, "Dave sees the stone circle as the riders hurry past. The resemblance to Stonehenge makes the sight memorable even at speed."],
      ["adein", "Adein", "The crossing contested", "325–331", "The enemy has only begun to wade across when the Dalrei arrive. By evening the stream is full of the dead. Dave runs along the bank as the Hunt cuts down fighters on his own side."],
    ]);
  way(1, "voyage", "Paul aboard Prydwen", "Part IV · the source of winter",
    "The approach below the three enlargements traces successive obstacles. The island turns in the water. Its outline and the two castle interiors are emblems.", [
      ["town", "Taerlindel", "Before sailing", 295, "Paul walks out beyond the last house and the stone jetty. The harbor is still within walking distance when he begins to call."],
      ["call", "Jetty path", "A summons from shore", "295–301", "On the beach Paul reaches the sea god without moving. Their conversation anticipates the harder task of summoning Liranan on the open sea."],
      ["attack", "Soulmonger", "A summons at sea", "342–344", "Paul feels Gereint’s presence slip away as Liranan comes. While the god battles the monster Coll must steer the ship through the heaving water."],
      ["gap", "Windless sea", "A path opens", "346–347", "Loren and Matt take their place at the prow with Amairgen’s staff. The ship suddenly sails in a calm strip between the winds."],
      ["isle", "Turning island", "The castle comes into sight", 347, "Paul sees the island revolving slowly. Arthur remembers the brightness of the castle whose windows and walls are now smeared."],
      ["duel", "Great Hall", "The green light", "350, 357–361", "The Cauldron stands beside Metran on a dais. Paul runs to Matt during the duel. The Cauldron lies shattered when he turns away."],
      ["bed", "Chamber of the Dead", "The man on stone", "364–365", "Arthur names the figure on the stone bed. Lancelot insists on fighting at his side. The last recovery on the island will depend on the newly awakened knight."],
      ["matt", "Great Hall", "The broken partnership", "361, 367", "Lancelot restores Matt. Diarmuid proposes sailing with mage and source restored. Loren tells them that only Teyrnon remains a mage."],
    ]);
  way(2, "child", "Darien’s choice", "The Circlet to Starkadh",
    "Follow the boy through the parts of the journey other people see. The long disappearance between Pendaran and the northern fortress stays open.", [
      ["gift", "Ysanne’s lake", "The Circlet goes dark", "130–135, 266", "In the cottage Kim gives Darien the Circlet. He takes the dagger despite her warning. The sound of the blade is quite distinct from the loss of the light."],
      ["jen", "Tower strand", "Before the wreck", "39, 156–159", "Brendel watches Darien approach his mother. The boy treats the failure of the light as a judgment on him. The wind rises as he speaks."],
      ["forest", "Sacred grove", "Under the trees", "207–217, 249–258", "Pendaran steers him into the grove. Lancelot refuses to leave him. Once safe, the boy asks why he was saved when his destination is his father."],
      ["father", "Starkadh", "A son takes one step", "435–443, 447", "Rakoth’s windows give Darien a view over the battle. The Circlet shines as he steps onto the blade in his father’s hand. Gereint later tells the army what he saw."],
    ]);
  way(2, "seer", "Kim and the cost of summoning", "The last kanior to the last summer",
    "The ring that brought five people home can also draw others into war. Follow the change in what Kim is prepared to ask of them.", [
      ["chant", "Khath Meigol", "Ruana’s song", "93–103", "In the mountain pass the dead crowd into the kanior. Kim hears the Paraiko bring Kevin and Ysanne into their mourning."],
      ["gift", "Ysanne’s lake", "A warning disregarded", "130–135, 266", "Kim puts the Circlet on Darien. The stone stops shining, and he takes more than she was willing to give him."],
      ["shore", "The beach", "The wreck from land", "Ch. 6", "Kim sees the submerged danger ahead of the crew. When the wreck comes, she cannot pick Paul’s words out of the sound."],
      ["assembly", "Seithr’s Hall", "Rival claims", "262–266, 273–289", "Without the Baelrath, Kim watches the word-striving between Kaen and Matt. Her intervention earns the challengers time."],
      ["dragon", "Calor Diman", "The decision", "348–355, 550", "The Crystal Dragon rises. Kim later dates the silence of the Warstone to her refusal here. The danger of the power in her hand is clearest beside the lake."],
      ["battle", "Andarien", "A survivor", "424–429", "This time Kim sees a fall through the air. The bleeding Warrior hands Tabor down alive."],
      ["home", "Ysanne’s lake", "A last meeting", "550–554", "Having given the silent stone to Aileron, Kim looks back to her first walk with Ysanne. She and Dave compare decisions about the crossing."],
    ]);
  way(2, "field", "Dave and the scouts", "Council to the last ride alone",
    "After the fighting, the dances on the Plain and the song in the Great Hall, Dave rides out alone to settle what to do with Owein’s Horn.", [
      ["oath", "Celidon", "The council on the Plain", "56–64, 298", "After recovering Dave’s axe the two Riders find their friend alive. In council the Lord of Daniloth arrives among the chiefs."],
      ["trees", "Gwynir scouts", "A forest screen", "304–313", "Dave crawls behind Sorcha and Torc through the evergreens. What the Dwarves could do to a mounted column in confined ground troubles him."],
      ["horn", "Andarien", "A last danger", "448–453, 460", "Galadan tears the cord at Dave’s side and takes the horn. The crying of the seven kings follows the fall of Starkadh."],
      ["tribe", "Third tribe", "A different summer", "481–483, 528–529", "With the war over Dave watches the dancing and sees Ivor’s daughter marry Torc. The Rider who once brought him into camp is now a son-in-law of the Aven."],
      ["again", "Cave of the Sleepers", "A stone in place again", "484–485, 532–535", "Leaving the festival with the horn on a new cord, Dave crosses the High Road to the edge of Pendaran. The stone seals the cave again. Ceinwen tells him why he cannot stay in Fionavar."],
    ]);
  way(2, "sail", "Jennifer and the two ships", "The tower and the last tide",
    "The first boat brings Jennifer to wait on a western strand. The second reaches inland to carry three companions away.", [
      ["port", "Taerlindel", "A smaller craft", 39, "Jennifer and Brendel leave just after Prydwen slips out of sight. The two vessels have different purposes."],
      ["arrival", "Tower strand", "The watchers", "39–41", "At twilight the pair reach the sands under the tower. The powers of Pendaran watch and listen from the trees."],
      ["reunion", "The beach", "A step forward", "Ch. 6", "The strand is enlarged here. Four people stay behind while Jennifer advances alone toward the two men and the dog who have come out of the broken ship."],
      ["sail", "Andarien", "A departure west", "448, 472–476, 485", "The mother who mourned Darien on the field boards the boat with Arthur and Lancelot. At the last moment Cavall joins them."],
    ]);
  way(2, "ghost", "Sharra sails with the dead", "From the tower to the Celyn",
    "A route proposed on foot gives way to Amairgen’s offer. Sharra sees a coast from the time of the first war as well as the shore in her own time.", [
      ["offer", "Tower strand", "The damaged ship", "200, 239–241", "Diarmuid had suggested heading north by land. The vessel that offers a passage has a hole at the waterline. Paul agrees to board it."],
      ["cliffs", "Cliffs of Rhudh", "A night at sea", 317, "The ship has passed the cliffs during the night. Sharra tries to remember her lessons in the geography of the north."],
      ["strand", "Sennett Strand", "A different age", "317, 320–321", "The princess recognizes the long projection of land. A working harbor and waving crews belong to the time of the vessel carrying her."],
      ["celyn", "Celyn mouth", "Back in their own waters", 324, "They climb out into the shallows where the river meets Linden Bay. Sharra watches the last man leave the ship. Andarien lies to the east."],
    ]);
  const cut = (from, to, reason) => passages.push({from, to, break: reason});
  const leg = (from, to, via, mode) => passages.push({from, to, via, mode});
  cut("Toronto", "Stonehenge", "The Atlantic journey is outside the regional chart.");
  cut("Stonehenge", "Glastonbury Tor", "The ring takes Kim alone to the Tor.");
  cut("Glastonbury Tor", "Paras Derval", "The Warrior enters Fionavar. The next scene shown here is the introduction at court.");
  cut("Toronto", "Paras Derval", "A crossing between worlds. The framed names have no position in the sea.");
  cut("Toronto", "Third tribe", "Dave is separated from the others during the crossing.");
  cut("Toronto", "Vae’s shop", "Paul takes Jennifer into Fionavar. Jaelle helps them return.");
  cut("Starkadh", "Toronto", "The Baelrath reaches Jennifer from the south and takes all five out of Fionavar.");
  leg("Paras Derval", "Saeren Gorge", [[334, 658], [347, 681]]);
  leg("Saeren Gorge", "Larai Rigal", [[350, 727], [324, 747]]);
  cut("Larai Rigal", "Paras Derval", "The journey home after the visit to the gardens is omitted here.");
  leg("Paras Derval", "Godwood", [[313, 631], [275, 647]]);
  leg("Paras Derval", "Ysanne’s lake", [[322, 607], [307, 599]]);
  leg("Paras Derval", "East wood", [[356, 620]]);
  leg("East wood", "Starkadh", [[401, 431], [352, 274], [246, 163]], "air");
  leg("Third tribe", "Pendaran edge", [[319, 455], [283, 467]]);
  leg("Pendaran edge", "Cave of the Sleepers", [[224, 488], [201, 512], [220, 539]]);
  leg("Cave of the Sleepers", "Paras Derval", [[271, 555], [298, 603]]);
  leg("Larai Rigal", "Cynan", [[281, 755], [246, 747]]);
  leg("Cynan", "Seresh", [[210, 726]], "river");
  leg("Seresh", "Paras Derval", [[250, 685], [284, 680], [304, 659]]);
  leg("Paras Derval", "Morvran", [[351, 592], [377, 571], [408, 565]]);
  cut("Morvran", "Lake strip", "The Latham panel enlarges the deployment between lake and wood.");
  cut("Lake strip", "Cavall’s warning", "Dave loses his bearings during the sweep. The second telling picks up Kevin’s turn beside the river.");
  cut("Cavall’s warning", "Morvran", "The stretcher leaves the wood. The next view is from the hill above the festival.");
  leg("Morvran", "Dun Maura", [[468, 569], [499, 563]]);
  leg("Latham camps", "Celidon", [[380, 467], [336, 423], [299, 391]]);
  leg("Celidon", "Adein", [[300, 379], [286, 374]]);
  leg("Tower strand", "Cliffs of Rhudh", [[70, 428], [66, 396]], "sea");
  leg("Cliffs of Rhudh", "Sennett Strand", [[55, 334], [53, 305]], "sea");
  leg("Sennett Strand", "Celyn mouth", [[57, 249], [69, 226], [103, 248]], "sea");
  leg("Taerlindel", "Jetty path", [[180, 649]]);
  cut("Jetty path", "Soulmonger", "Paul returns to town before sailing. The voyage panel takes up the ship far out at sea.");
  leg("Soulmonger", "Windless sea", [[1171, 742], [1126, 737]], "sea");
  leg("Windless sea", "Turning island", [[988, 756], [947, 783]], "sea");
  leg("Turning island", "Great Hall", [[882, 785], [856, 730]]);
  leg("Great Hall", "Chamber of the Dead", [[791, 749], [761, 770]]);
  cut("Ysanne’s lake", "Tower strand", "No measured track connects the cottage to the encounter near the tower.");
  leg("Tower strand", "Sacred grove", [[132, 442], [151, 410]]);
  cut("Sacred grove", "Starkadh", "The narrative leaves Darien for a long interval before we see him on the approach to his father.");
  cut("Khath Meigol", "Ysanne’s lake", "The next scene in this reading finds Kim back at the cottage.");
  cut("Ysanne’s lake", "The beach", "From the intervention at the lake to the observers at Anor Lisen. The beach has a separate scale.");
  cut("The beach", "Seithr’s Hall", "The journey to the twin mountains involves the power of the ring.");
  leg("Seithr’s Hall", "Calor Diman", [[511, 284], [504, 297]]);
  cut("Calor Diman", "Andarien", "Kim next appears here during the last battle. The intervening travel is omitted.");
  cut("Andarien", "Ysanne’s lake", "The lake scene follows the end of the war and the summer’s celebrations.");
  leg("Celidon", "Gwynir scouts", [[326, 324]]);
  cut("Gwynir scouts", "Andarien", "From the reconnaissance to the battle. The intervening march is not traced.");
  cut("Andarien", "Third tribe", "After the battle the account jumps to a summer among the Dalrei.");
  cut("Third tribe", "Cave of the Sleepers", "The festival intervenes. Dave’s ride north and west begins on its last day, away from the summer camp.");
  leg("Taerlindel", "Tower strand", [[106, 600], [82, 512]], "sea");
  cut("Tower strand", "The beach", "The same strand, now seen in the enlarged view of the wreck.");
  cut("The beach", "Andarien", "The departure on the inland tide belongs to the last battle, far north of the wreck.");
  return {
    ...series, id: "fionavar", name: "Three cries", books, land, places, passages, anchors,
    sources: [...urls.slice(0, 3), ...editions, atlas],
    note: "Follow the three volumes north from Cathal to the Ice. The regional chart follows Sue Reynolds’s map. The Saeren divides Brennin from Cathal. The camp, mountain pass and paths are approximate. The framed names belong to our world. Upper right, three enlargements isolate the dog’s fight, the Latham hunt and the wreck. Below them, read the outbound voyage from right to left. The rotating island has no fixed bearing. PT numbers locate passages in the Penguin e-books.",
    geography: {chart: "land", climate: "none", cartouche: [439, 808], compass: [104, 770], panels: {x: [630]}},
    scene: group(place(insets.scene, 630, 6, {scale: .55}), approach),
  };
}

function write(dir, sheet) {
  const {anchors, ...body} = sheet;
  const {spec} = writeSheet(dir, body);
  if (anchors) {
    // Kit checks the concrete coordinates. Retain named vertices for the
    // atlas compiler in each of the generated files that shares them.
    const names = new Map(Object.entries(anchors).map(([key, p]) => [p, key]));
    const resolve = p => names.get(p) ?? (Array.isArray(p) ? p.map(resolve) : p);
    const map = JSON.parse(require("node:fs").readFileSync(spec, "utf8"));
    writeJSON(spec, {...map, anchors});
    writeJSON(
      path.join(dir, "land.json"), {...body.land, coast: resolve(body.land.coast), rivers: resolve(body.land.rivers)});
    for (const stop of Object.values(body.places.settlements)) stop.at = resolve(stop.at);
    writeJSON(path.join(dir, "places.json"), body.places);
  }
  const {bytes} = weigh(spec);
  console.log(sheet.id, bytes, "bytes");
}
// Read rightward through each passage. Shared story ordinates belong to
// two accounts of a single moment. The next passage begins after a break.
function timeline() {
  const select = [0, 1, 2, 3, 4, 6, 7, 8];
  const scenes = ["glade", "hunt", "wreck"];
  const distinct = ["The Tree", "The hunt", "The wreck"];
  const routes = ["From vow to howl", "A collision twice told", "From ship to shore"];
  const tours = [
    "The wolf looks up first. The narrator tells us the dog heard too. Randall names the dog Cavall in his account of the first sighting.",
    "After Dave faints the story goes back to what Kevin heard as the boar approached.",
    "After the swim the telling returns to the approach, this time from the shore. Kay identifies Lancelot as Arthur’s rescuer in Thompson’s interview.",
  ];
  const passages = [
    [
      [
        "moon", 1, "Moonless sky", "opening sky",
        "Paul waits for a thin moon. His last night on the Tree still lies ahead."
      ],
      ["silver", 2, "Silver hair", "Galadan’s answer", "Paul tries the name Loren. The visitor names himself Galadan."],
      [
        "wall", 0, "Palace wall", "recognition",
        "The grey dog facing Galadan recalls a sighting on the palace wall. Paul remains on the Tree.", "flashback"
      ],
      [
        "wolf", 3, "A wolf now", "change of shape",
        "A silver patch between the wolf’s ears recalls the hair of the man who stood there."
      ],
      [
        "cry", 4, "Paul’s vow", "cry to the dog",
        "Paul promises to hold on until rain comes. The promise leaves the weather open."
      ],
      [
        "look", 5, "Wolf looks up", "after the cry",
        "The head lifted in reply belongs to the wolf. Paul fears the dog has failed.", "main", true
      ],
      [
        "heard", 4, "Dog hears", "renewed effort",
        "The narrator returns to the cry. The dog heard the promise, though it had no strength to lift its head.",
        "recap", true
      ],
      [
        "flight", 6, "Silver again", "glade edge",
        "The animal that limps away turns. The silver between its ears gives Galadan away."
      ],
      [
        "howl", 7, "The howl", "second exchange",
        "Paul repeats his promise. The dog can lift its head now, and the howl travels beyond the wood."
      ],
      [
        "dawn", 8, "Second dawn", "eastern light",
        "The later bearded visitor remains unnamed. The reading closes on Pwyll the Stranger after the second night."
      ],
    ],
    [
      ["bridge", 0, "Over the bridge", "left flank", "Diarmuid leads Dave’s party across the Latham."],
      [
        "wolves", 1, "Wolves first", "before the river",
        "The wolves attack short of the intended meeting place. Dave loses track of time."
      ],
      [
        "loss", 2, "Two reports", "riverbanks",
        "Shalhassan reports six dead and Arthur as many. Cavall is to mark the end of the hunt."
      ],
      [
        "warning", 4, "Growl or tremor", "unexpected sound",
        "Dave turns. He cannot tell which made him turn, Cavall’s warning or the shaking ground."
      ],
      [
        "dive", 5, "Dave strikes", "Dave’s view", "Dave tries to save Kevin. His shoulder strikes the boar’s shoulder.",
        "main", true
      ],
      [
        "blackout", 6, "Dave faints", "failed question",
        "Thrown into the trees, Dave cannot get Kevin’s name out. His account breaks off here."
      ],
      [
        "turn", 3, "Kevin turns", "rewind",
        "Kevin has heard the grunt and trampling. He starts to turn even before the warning.", "flashback", true
      ],
      [
        "slip", 5, "Missed grip", "Kevin’s view",
        "Dave’s blow moves the boar just enough for Kevin’s already injured arm to slip. This is the same tackle.",
        "recap", true
      ],
      [
        "snow", 7, "The stretcher", "forest exit",
        "Kevin has suffered a new wound from a tusk. He cannot identify the killing blow. He faints as they leave the trees."
      ],
    ],
    [
      [
        "helm", 1, "Northeast", "Coll’s order",
        "Coll lets Prydwen run with the wind after trying to steer her back to port."
      ],
      [
        "wind", 0, "The first wind", "Paul looks back",
        "Two hours earlier the rising wind had already warned Paul of power in the storm.", "flashback"
      ],
      [
        "tiller", 2, "Six hands", "approach to the bay",
        "Arthur joins Coll. Then Lancelot takes hold beside them as the ship runs into the bay."
      ],
      [
        "impact", 4, "Paul calls", "instant of impact", "The ship strikes the rocks as Paul calls to Liranan.", "main",
        true
      ],
      [
        "reply", 5, "A gift", "answer in the air",
        "Only Paul hears the answer. Liranan gives freely what once had to be compelled."
      ],
      ["swim", 6, "Swimming", "contrasting waters", "The survivors swim to the beach while the storm rages outside."],
      [
        "sight", 3, "Kim sees rocks", "shore replay",
        "The account returns to the approach. From the beach Kim can see the danger still hidden from the crew.",
        "flashback", true
      ],
      [
        "crash", 4, "Kim hears sound", "shore replay",
        "At impact only a burst of sound reaches the shore. Kim sees the bay turn calm but cannot name the source.",
        "recap", true
      ],
      [
        "alone", 7, "Jennifer advances", "five waiting",
        "One man comes ashore carrying Arthur. Four of those waiting hang back as Jennifer moves forward."
      ],
    ],
  ];
  // Within a book, leave the episodes around the close readings at their
  // narrated positions. Only give a retrospective scene an earlier height
  // where an explicit cue or a second telling warrants the move.
  const before = [
    [
      ["campus", 0, "Friday", 18, "the Toronto conference", "A crowd fills a campus normally deserted by this time in May. Two books later the prospect of making plans for another Friday will defeat Kim."],
      ["crossing", 2, "A crossing", 51, "Chapter 4 · the dim room", "The journey ends at night in a room. What this arrival cannot tell the other visitors is where Dave has landed."],
      ["chess", 4, "A lost game", "84–86", "Chapter 5 · the king’s board", "Paul loses to Ailell. Talk of a sacrificed piece gives way to the king’s doubt about the inheritance he can leave to Diarmuid."],
      ["lake", 5, "Dreaming true", "101, 122–123", "Chapter 6 · Eilathen’s vision", "Matt takes Kim to Ysanne’s lake. The water spirit shows her Conary, Colan and the old war. The seeing happens here, even though the armies belong to the past."],
      ["garden", 6, "The invitation", "125–135", "Sharra in the gardens", "The heir of Cathal keeps her visitor waiting until moonrise. Their encounter in the royal gardens will be public business when they meet in Brennin."],
      ["binding", 7, "In Ailell’s place", "185–186", "the door and the glade", "Music and the memory of loss follow Paul to the king’s door. The moon is waning when he steps forward and lets himself be bound to the Tree."],
      ["taken", 8, "Taken away", "187, 192–194, 207", "Chapter 8 · the other wood", "In a wood east of Paras Derval, the company of the lios alfar is surrounded. Brendel brings the news that Jennifer has been carried away."],
    ],
    [
      ["winter", 0, "Jennifer’s plan", "24–25", "Chapter 1 · the visit from Paul", "Jennifer intends to give birth and die. In the argument with Paul she maintains that what her child does may be beyond Rakoth’s power to arrange."],
      ["birth", 1, "A second son", "32–36", "Chapter 2 · the knock", "Jennifer appeals to Vae in Shahar’s absence. Vae takes the newborn in her arms. Paul, who brought them to Fionavar, has no answer for what the child may become."],
      ["uther", 1.5, "Uther at the stones", 13, "recap · the father at Stonehenge", "Kim raises the dead king and compels him to identify his son’s resting place. All five have come to the stones. Only one will go to the Tor.", 2],
      ["warrior", 2, "The summons", 13, "recap · the name at Glastonbury Tor", "After sending her companions ahead, Kim uses the name Childslayer to summon Arthur. The name recalls the killing of children for which he was condemned long before this war.", 2],
      ["flight-plain", 3, "The first flight", "68–72", "Chapter 4 · the second wave", "Tabor can see more urgach approaching. He mounts the creature of his vigil, Imraith-Nimphais, taking the fight into the air and leaving his brother on the ground."],
      ["introduced", 4, "A name at court", "140–141", "Chapter 7 · the table", "The Warrior tells the High King he has fought shadows before. Now the newcomers hear the name Arthur Pendragon and learn who summoned him."],
      ["island", 5, "The source found", 152, "Chapter 8 · Loren’s reckoning", "The island holds both the renegade and the Cauldron that revives the newly dead. The mage sees a battle ahead for Matt and himself, provided winter ever ends."],
      ["release", 5.5, "The cave opens", "166–167", "the Cave of the Sleepers", "The Baelrath breaks the stone at the entrance. Dave’s horn calls out the sleeping kings. They, in their turn, call out for a child."],
      ["snow-game", 6, "A last game", "169–171, 178", "snow on the branches", "Finn remembers Leila’s voice in the game on the green. By the time Kevin asks about the hunt, Finn is gone. Paul plans to stay with the family."],
      ["dog-name", 7, "Cavall named", "185–186", "Chapter 10 · east road", "A bark arrests the column on the way to Morvran. Arthur jumps down to play in the road with the dog he calls Cavall."],
    ],
    [
      ["ambush", 1, "Under guard", "25, 28", "Chapter 1 · the wish", "A wounded Brock lies beside Kim. The history of the Dwarves’ hunt for the Cauldron interrupts a very immediate wish to be rid of the man standing over her."],
      ["tower", 2, "Two sailings", 39, "Chapter 1 · twilight at Anor Lisen", "Jennifer and Brendel reach the tower by small boat. The narration looks back to their departure from Taerlindel shortly after Prydwen sailed."],
      ["promise", 3, "Three hands", "56–58", "Chapter 2 · the lost axe", "The Riders had found Dave’s axe by the river. Reunited with them, Dave describes Uathach’s stroke and lays his hand on those of Torc and Levon."],
      ["kanior", 4, "A song of grief", "93–98", "Chapter 3 · Ruana’s chant", "The Paraiko’s ritual makes room for two more dead. Ruana gathers Kevin and Ysanne into the mourning circle while Kim watches."],
      ["practice", 5, "A practice duel", "112, 118–119", "Chapter 4 · on Prydwen’s deck", "Lancelot has spent much of the voyage fencing with his own shadow. Diarmuid supplies a living opponent who can surprise him."],
      ["circlet", 6, "A light goes out", "132, 156–159", "the gift and the meeting at the river", "Kim offers Darien the Circlet. When he reaches his mother he speaks of its light going out as a verdict on him. Brendel hears the bitterness in his laugh."],
    ],
  ];
  const offsets = [8, 8, 7];
  const after = [
    [
      ["bequest", 17, "Ysanne’s gift", "218, 227–228", "the howl at the lake and Chapter 9 · the cost", "The howl has reached Ysanne. When Kim understands the gift of the Seer’s soul she also knows what the dead woman has lost. No future in time remains to Ysanne."],
      ["rain", 18, "Rain at last", "254, 258–259", "Chapter 9 · the road revisited", "Dana takes Paul back through the fatal skid. Only after the return to the road with Rachel does he hear rain. In the city the people have their own experience of that night."],
      ["dave", 2, "Dave lands", 267, "Chapter 10 · the fall", "Dave rolls clear of a bad landing. The story at last takes up the missing member of the party, back at the crossing that brought the others to the palace."],
      ["forest", 18, "Three in the Wood", "330–341", "the flight into Pendaran", "An ambush leaves Dave, Torc and Levon taking their chances among hostile trees. The narrator explicitly aligns their danger with Paul’s third night far to the south."],
      ["horn", 19, "A carved horn", "353–357", "Flidais and the discovery", "Once through the peril of the Wood, Dave handles the horn worked in gold and silver. He tries to sound it before he knows what a summons can cost."],
      ["claim", 20, "The exile returns", "378–382", "Chapter 15 · the confrontation", "Aileron demands the crown and the right to conduct the war. The news reaching Seresh is still only of the old king’s death and the ceremonies to come."],
      ["cession", 20.5, "A claim given up", 10, "recap · the end of the succession dispute", "Sharra’s knife catches Diarmuid in the shoulder. When the prince relinquishes his claim, he removes the immediate threat of violence between brothers.", 2],
      ["twiceborn", 21, "Pwyll returns", "389–391", "Chapter 15 · Loren’s announcement", "Loren presents the survivor of the Tree as the Twiceborn. Paul immediately questions the prince’s right to speak as if the war belonged to him alone."],
      ["gates", 22, "The iron gates", 399, "Chapter 16 · Jennifer under guard", "Jennifer recalls the black fortress against the glaciers and the landing before the gates. Now her captor comes for her. No one at the Council has this view of Starkadh."],
      ["council", 23, "An attack urged", "409–410", "Chapter 16 · the debate", "The case for immediate attack assumes the fortress cannot have been rebuilt yet. The reader has just been taken inside it. Sharra intervenes in the reply for Cathal."],
      ["ring", 24, "The ring burns", 417, "Chapter 16 · a vision breaks in", "Kim sees Jennifer and calls out for Loren as Jaelle helps her stand. The power in the ring is suddenly too wild to manage alone."],
      ["return", 25, "All five", 12, "recap · the rescue from Starkadh", "Kim gathers the three men around her and reaches across the distance for Jennifer, whom Rakoth has raped and tortured. The power of the ring takes the five back to their own world.", 2],
    ],
    [
      ["cave", 16, "Cavall leads", "242–243", "Part III · east of Morvran", "Kevin rides away from the lights. The dog leads him into the hills and waits outside when Kevin pushes through the ferns at Dun Maura."],
      ["liadon", 17, "Liadon", 248, "Part III · the bowl at midnight", "Named Liadon, Kevin is told where to pour the bowl. His free approach to the Goddess has taken him beyond the help of any of the hunters."],
      ["spring", 18, "Winter breaks", 15, "recap · the intercession at Dun Maura", "Kevin gives his life for the Goddess’s intervention. The end of the winter opens a route to the place where the mage who made it is still at work.", 2],
      ["choice", 15, "A child no longer", "257, 263–265", "the skipping stone and the question", "The narrative turns to Paul and the child he took to the Tree earlier that day. The boy who was playing with stones can now demand to hear his father’s case."],
      ["split", 19, "The road east", 275, "Brock’s departure", "Kim sets out with Brock on the ride to Khath Meigol. Her warning about the war points in the opposite direction, toward Loren and Matt’s journey."],
      ["shore-call", 20, "A god offshore", "295–301", "Part IV · the path beyond Taerlindel", "Away from the harbor Paul raises the prospect of binding a god at sea. His companion’s warning gives the approach to Cader Sedat a new hazard."],
      ["ride", 20.4, "The Adein", "319, 325–329", "Part IV · Ivor’s ride", "The Riders make the river just as the opposing force begins to cross. The advantage is brief. By evening the enemy is using its own dead as stepping stones."],
      ["hunt-loose", 20.8, "Riders overhead", "331–333", "Part IV · Dave on the bank", "The summoned riders cut down lios alfar and Dalrei. Dave tries to run after them along the riverbank. Letting the Hunt loose gave him no control over whom it would kill."],
      ["monster", 21, "At the rail", "342–344", "Part IV · the Soulmonger", "Gereint’s connection to Paul fails as the sea god appears. Diarmuid leaps from the ship onto the monster’s head. Liranan announces the death."],
      ["calm", 22, "A channel", "346–347", "Part IV · the staff at the prow", "The whirlpool passes and Prydwen sails on still water with the winds raging on either side. A later return voyage will put another boundary between gale and calm."],
      ["duel", 23, "The Cauldron", "350, 357–361", "Part IV · the Great Hall", "A cycle of life and death supplies Metran with power. Loren and Matt face him together. When the power breaks, Paul finds the Cauldron in fragments."],
      ["wake", 24, "A stone bed", "364–365", "Part IV · the Warrior speaks", "Arthur calls Lancelot by name. The newly wakened knight refuses to fight anywhere but at his side, even though Arthur wants the two of them in separate companies."],
      ["eyes", 25, "Matt speaks", 367, "Part IV · a question about an eye", "Lancelot restores the Dwarf, whose first question starts the others laughing. Diarmuid thinks he has his mage and source back. Loren has to correct him."],
      ["one-mage", 26, "One mage left", 367, "Part IV · the proposal to sail", "Loren names Teyrnon as the only mage left in Fionavar. The healing has given Matt his life back without restoring the old arrangement between them."],
      ["departure", 27, "Ready to sail", 18, "recap · close of The Wandering Fire", "Kay ends his account of the second volume with the bond broken and the party preparing to leave the island. The voyage back and the shipwreck belong to the next book.", 2],
    ],
    [
      ["river", 15, "Finn remembered", "212–217", "Darien remembers Finn", "The memory of who has left him comes back to Darien along with a childhood game. In the game Finn knew who stood beside the Warrior. Now the name Lancelot surfaces again."],
      ["ghost", 15.5, "A ghost ship", "232–241", "the offer on the beach", "Amairgen offers the company passage up the coast. Water pours through a gaping hole in the ship, yet Paul agrees to sail with the dead."],
      ["grove", 16, "A rescue in the grove", "249–258", "Chapter 9 · Flidais watches", "Through Flidais we see Lancelot fight on and Darien handling the dagger. The boy asks if his rescuer knew he intended to go to his father."],
      ["contest", 17, "Word-striving", "273, 277–284", "Chapter 10 · Seithr’s Hall", "As present ruler Kaen has the first word against Matt. He tries to win by charging a breach of the rules when the Cauldron’s power to restore the dead comes up."],
      ["scouts", 18, "Into Gwynir", "305–313", "Chapter 11 · the scouts", "Dave follows Torc and Sorcha into the trees. Dwarves in the forest present a danger to mounted men that the open ground would never pose."],
      ["celyn", 18.5, "Another Sennett", "317–324", "Sharra on deck", "For a time the coast is alive with shipping and trade. After sunset the voyagers return to the waters of their own time and disembark at the mouth of the Celyn."],
      ["lake-judgment", 19, "The Dragon speaks", "337, 348–354, 550", "Calor Diman and Kim’s later reckoning", "The Dwarves await the judgment of the Crystal Lake. The Dragon addresses Matt. Only at the end will Kim tell us how long the Warstone has been silent since her refusal here."],
      ["challenge", 20, "Who fights?", "383, 388–393", "the challenge on Andarien", "Aileron asserts his right to face the opposing commander. Arthur goes on preparing. When Uathach wheels his mount, the swordsman opposite him is Diarmuid."],
      ["prince", 21, "A prince lost", "393, 470", "the duel and Arthur’s later account", "Diarmuid dies in the fight Arthur thinks was meant to end his own life. Kay draws out what this does for both Arthur and Lancelot in the Thompson interview."],
      ["fall", 22, "Under the wings", "424–429", "the Dragon over Andarien", "Tabor and Imraith-Nimphais fly into the wind of the Dragon’s wings. Teyrnon cannot stop the boy’s fall. Arthur hands him down alive."],
      ["stair", 23, "His father’s house", "435–437", "Chapter 16 · Starkadh", "Darien thinks of the steps as a homecoming. From the high windows the battlefield seems to lie at his feet. Rakoth’s hold on his mind makes speech impossible."],
      ["step", 24, "One step", "441–443", "Chapter 16 · the broken hold", "Rakoth says a son binds him to time. When his control falters, Darien steps onto the dagger in his father’s hand. The Circlet that went dark blazes on his forehead."],
      ["report", 25, "Gereint speaks", "447–448, 460", "on the field after Starkadh falls", "The blind shaman interprets Darien’s act for the others. Jennifer, who was too far away to see her son die, weeps. The destruction of Starkadh has yet to end the danger here."],
      ["theft", 25.5, "A cord breaks", "450–452", "Owein’s Horn on Andarien", "The hand reaches for Dave’s side. When Galadan rises from his roll on the battlefield he has Owein’s Horn. For a moment even Arthur’s voice fails to check the Hunt."],
      ["hunt-bound", 26, "The Hunt bound", "453–460, 485", "the kings and the chant", "With the Hunt loose, Leila strains to reach Finn. Ruana invokes the authority of Connla. Ra-Tenniel’s later song joins Finn’s fall to the binding of the riders."],
      ["message", 27, "He heard her", "463–464, 509", "Finn’s request to Jaelle", "Finn asks Jaelle to tell Leila he heard her and was coming. The story about the two boys going toward the Light is marked as a later legend."],
      ["mercy", 28, "The father present", "467–469, 512–514", "the judgment of Galadan", "The Wolflord finds Cernan waiting. Paul offers to let Galadan go. The decisive evidence is that Galadan could hear the horn at all."],
      ["tide", 29, "A fourth call", "472–473, 519", "water from Linden Bay", "Paul summons Liranan to send the sea inland. The people on the battlefield see a boat with a white sail approach across what has just been dry ground."],
      ["three", 30, "West together", "476, 485", "the white sail and the last leap", "Arthur, Guinevere and Lancelot take ship together. At the last moment Cavall leaps aboard to join Arthur. Ra-Tenniel will sing this departure in the Great Hall."],
      ["marriage", 31, "The wedding", "528–529", "summer on the Plain", "The season of weddings reaches the household of the Aven. Ivor weeps alongside Sorcha when Cordeliane marries Torc."],
      ["leave", 31.5, "A rider alone", "532–535", "Ceinwen at the edge of Pendaran", "Dave returns to the sealed cave. The Huntress reminds him of the night in Faelinn Grove. Only by leaving Fionavar can he live after seeing her hunt."],
      ["stays", 32, "A home for Paul", "542, 549–550", "the last morning and Leila in white", "Paul revisits the Tree. Jaelle is to give her place to Leila. The possibility of a home with Jaelle in Ysanne’s cottage changes Paul’s mind about leaving."],
      ["friday", 33, "Which Friday?", "550–554", "the last goodbyes by the lake", "Kim has quietly given Aileron the Warstone. She and Dave both mean to go home. They can laugh together about a question that once would have been easy to answer in Toronto."],
    ],
  ];

  const journeys = [
    ["From Toronto to the Tree", "The crossing brings four to the palace. The missing man will enter the telling much later.", "From the rain to the ring", "As the view returns to Dave at his landing, follow the three survivors of the Wood to the crisis of the new reign."],
    ["A child and a Warrior", "Jennifer asks Vae for a home for her child. Kim brings back a man whose summoning name recalls dead children.", "Two ends of winter", "Follow the difference between breaking the winter and stopping the mage who made it."],
    ["On separate shores", "Two vessels leave the same port. The first to sail is the last to reach the tower.", "The cost of a challenge", "Follow the claims on two kings, two sons and the Warrior until the ship can sail away. In the aftermath three visitors must decide where home will be."],
  ];
  let n = 0, m = 0;
  const reading = [], story = [], tracks = [], events = [], eras = [], books = [], ticks = [], storyTicks = [];
  for (const [v, inset] of passages.entries()) {
    const expand = ([key, t, name, pt, loc, note, source = v]) => {
      const role = ["dave", "choice"].includes(key) ? "flashback" : "main";
      const major = ["crossing", "rain", "ring", "birth", "spring", "wake", "step", "three", "friday"].includes(key);
      const evidence = passage(source, pt, loc, note);
      if (key === "prince") evidence.refs.push(3);
      return [key, t, name, loc, note, role, major || undefined, evidence];
    };
    const sequence = [
      ...before[v].map(expand),
      ...inset.map(([key, t, ...fields]) => [key, key === "wall" ? 3 : t + offsets[v], ...fields]),
      ...after[v].map(expand),
    ];
    const id = scenes[v], count = sequence.length, last = Math.max(...sequence.map(row => row[1]));
    const segment = (start, span) =>
      ({id, t0: start, t1: start + span, weight: span, mode: "linear", ...(v < 2 && {breakAfter: true})});
    reading.push(segment(n, count));
    story.push(segment(m, last + 1));
    tracks.push({id, label: distinct[v], kind: "personal", tint: ["#326c55", "#954029", "#345e89"][v]});
    eras.push({id, label: titles[v], dates: ["Drought", "Winter", "War and summer"][v], t0: n, t1: n + count, segment: id});
    ticks.push({t: n + count / 2, segment: id, label: titles[v], major: true});
    storyTicks.push({t: m + (last + 1) / 2, segment: id, label: distinct[v], major: true});
    sequence.forEach(([key, t, name, loc, note, narrativeRole = "main", major, evidence], i) => {
      events.push({
        id: key,
        name,
        order: n + i + .5,
        readingOrder: n + i + 1,
        t: m + t + .5,
        orderSegment: id,
        segment: id,
        era: id,
        track: id,
        date: ["wall", "turn", "sight"].includes(key) ? loc : undefined,
        minZoom: major || ["campus", "binding", "wall", "cry", "dave", "forest", "return",
          "warrior", "release", "warning", "snow", "cave", "liadon", "choice", "one-mage",
          "tower", "helm", "wind", "leave", "grove", "prince", "fall", "hunt-bound", "message"].includes(key)
          ? undefined : 1.45,
        narrativeRole,
        major,
        kind: major ? "revelation" : "milestone",
        books: [titles[v]],
        ...(evidence || cite(v, loc, note)),
      });
    });
    const stops = rows => rows.map(row => row[2]);
    const [first, start, lastRoute, end] = journeys[v];
    const title = v === 0 ? ["Chapters 1–8", "Chapters 9–16"] :
      v === 1 ? ["Parts I–III", "Parts III–IV"] : ["Chapters 1–5", "From Pendaran to the last summer"];
    const read = (part, name, note, rows) => ({
      name, time: title[part], note, stops: stops(rows),
      refs: [...new Set(rows.flatMap(row => row[7].refs).map(i => local.indexOf(sources[i])))],
    });
    const local = fullBook(v, [], v < 2 ? [editions[2]] : []).sources;
    books.push(fullBook(v, [
      {name: routes[v], time: chapters[v], refs: v === 1 ? [0] : [0, 1], note: tours[v], stops: stops(inset)},
      read(0, first, start, sequence.slice(0, before[v].length)),
      read(1, lastRoute, end, sequence.slice(-after[v].length)),
    ], v < 2 ? [editions[2]] : [], "PT numbers locate indexed passages in the Penguin e-books." ));
    n += count;
    m += last + 1;
  }
  const memory = events.find(event => event.id === "wall");
  memory.refs.push(4);
  memory.note += " Randall identifies the dog as Cavall.";
  for (const event of events) event.refs = event.refs.map(index => select.indexOf(index));
  const echo = (v, from, to, label, loc, note) => ({
    from,
    to,
    kind: "convergence",
    label,
    books: [titles[v]],
    ...cite(v, loc, note),
  });
  return {
    ...series,
    id: "fionavar-timeline",
    name: "A moment twice told",
    sources: select.map(i => sources[i]),
    books,
    note:
      "Read rightward through all three volumes in the order of the telling. Follow a dip to an earlier moment. Equal heights within a scene put the dog’s hearing beside Paul’s cry, Kevin’s slip beside Dave’s tackle and Kim’s crash of sound beside the call from Prydwen.",
    geography: {
      chart: "timeline",
      archetype: "warp",
      calendar: "Sequence within each volume",
      cartouche: [293, 36],
      chronology: {
        basis:
          "The three excerpts from Chapters 8, 11 and 6 each let a second account change the meaning of a moment we have already seen. The horizontal order follows the telling. The vertical order follows the action.",
        uncertainty:
          "Parallel threads follow reading order unless the text fixes a shared time. Book gaps have no duration. Dave loses track of time in the fight, and neither telling settles what first drew his attention to the boar.",
        travel: "Follow Dave to his blackout, then go back with Kevin to the turn that preceded Cavall’s warning.",
        refs: [0, 1, 2, 5, 6, 7],
      },
      warp: {
        mode: "narrative",
        readingScale: {unit: "passage", segments: reading, xLeft: 160, xRight: 1368, breakGap: 12},
        storyScale: {unit: "moment", segments: story, yTop: 118, yBottom: 862, breakGap: 18},
        storyLabel: "Order of events",
        storyTicks
      },
      axis: {label: "Order of telling", ticks},
      eras,
      tracks,
      events,
      annotations: [
        {
          at: [247, 185],
          width: 286,
          title: "Hearing comes first",
          text:
            "In chapter 8 the dog hears Paul at the lower of the two heights. The wolf looks up. Only then do we learn why the dog gave no sign."
        },
        {
          at: [247, 378],
          width: 286,
          title: "Before Cavall growls",
          text:
            "Follow Dave to his blackout in chapter 11. The dip goes back to the sounds that set Kevin turning. The arc joins two views of one blow."
        },
        {
          at: [1028, 588],
          width: 290,
          title: "A warning in the wind",
          text:
            "In chapter 6 Paul looks back two hours. He sensed power in the wind long before he knew where the ship would run aground. He leaves the choice of course to Coll."
        },
        {
          at: [1028, 753],
          width: 290,
          title: "From the shore",
          text:
            "A second return takes us back to the approach. Kim sees the rocks before the sailors do. At impact she hears a sound and cannot make out the words."
        },
      ],
      links: [
        {from: "rain", to: "forest", kind: "convergence", label: "Third night", books: [titles[0]],
          ...passage(0, 341, "Pendaran and the third night", "The trees begin to separate the survivors while Paul is on the Tree in the south. The narration names this night explicitly."), refs: [5]},
        {from: "liadon", to: "spring", kind: "causal", label: "Intercession", books: [titles[1]],
          ...passage(2, 15, "recap · Kevin at Dun Maura", "The Goddess breaks the winter after Kevin’s offering. The voyage can now begin."), refs: [7]},
        {from: "prince", to: "fall", kind: "causal", label: "Arthur free", books: [titles[2]],
          locator: "Kay in Thompson · the rescue of Tabor and The Darkest Road · PT428–429, 470", refs: [3, 7],
          note: "Kay explains how Diarmuid’s intervention left Arthur alive to catch Tabor. The Warrior himself looks back on the duel as an ending missed."},
        echo(0, "cry", "heard", "One vow", "Paul’s cry and renewed effort",
          "The narrator tells us later what reached the dog."),
        echo(1, "dive", "slip", "One tackle", "Dave’s and Kevin’s accounts",
          "The two men experience the same blow from different positions."),
        echo(2, "impact", "crash", "One wreck", "call and shore replay", "The ship and shore accounts meet at impact."),
      ],
    },
  };
}

// One cry forks at the Tree, two would-be rescuers converge at the
// Latham, and a reply at the wreck travels back to Paul alone.
function voices() {
  const spec = [];
  const post = mark => spec.push(mark);
  const scene = v => ({
    add: mark => post({...mark, books: [titles[v]]}),
    card(id, center, w, title, text, loc, note, size = 26, tint = "ink", shape = "plain") {
      this.add({
        mark: "card",
        id,
        box: [center[0] - w / 2, center[1] - 33, w, 66],
        title,
        text,
        size,
        tint,
        shape,
        ...cite(v, loc, note)
      });
    },
    path(d, tint, weight, opts = {}) { this.add({mark: "shape", path: d, tint, weight, ...opts}); },
    link(from, to, name, loc, note, opts = {}) {
      this.add({
        mark: "link",
        id: from + "-" + to,
        from,
        to,
        name,
        arrow: "end",
        tint: "teal",
        weight: 3,
        ...opts,
        ...cite(v, loc, note)
      });
    },
    label(
      at, text, style = "caption", size = 19, tint = "ink") { this.add({mark: "text", at, text, style, size, tint}); },
  });
  post({mark: "text", text: "Who hears what the eye misses?", at: [858, 81], style: "title", size: 41});
  post({
    mark: "key",
    at: [453, 119],
    items: [
      {text: "What Paul, Dave or Kim notices", tint: "teal", line: "solid", arrow: true},
      {text: "What the telling adds", tint: "red", line: "dashed", arrow: true},
      {text: "Where the sound leads", tint: "gold", line: "solid", arrow: true},
    ],
    columns: 3,
    width: 296,
    size: 18
  });
  for (const y of [190, 429, 673]) post({mark: "rule", points: [[53, y], [1347, y]], weight: .8, tint: "gold"});

  const glade = scene(0);
  glade.label([188, 219], "The Summer Tree", "heading", 16);
  glade.card("vow", [188, 274], 287, "Paul’s vow", "He promises rain to the dog.", "cry to the dog",
    "The bonds hold Paul to the Tree. What he can give the dog is his word that he will hold on.", 35, "teal", "round");
  glade.card("glance", [871, 233], 233, "The wolf looks up", "Paul sees Galadan smile.", "the lifted head",
    "The man has taken wolf form. At Paul’s cry, only the wolf can lift its head.");
  glade.card("heard", [871, 309], 281, "The dog hears", "The narrator tells us.", "the dog’s renewed effort",
    "Paul cannot see that his words have reached the dog. Too weak to lift its head, it draws strength from the promise.",
    32, "red", "round");
  glade.link("vow", "glance", "The visible answer", "after the vow", "The lifted head belongs to the wolf.",
    {bend: "arc", via: [[483, 227]]});
  glade.link("vow", "heard", "The hidden answer", "the dog’s renewed effort",
    "The dog gains strength even as Paul grieves for it.",
    {bend: "arc", via: [[504, 316]], tint: "red", line: "dashed", weight: 5});
  // Eye above an ear, each cut into the margin of its own account.
  glade.path("M1061 229 Q1114 189 1167 229 Q1114 269 1061 229Z", "teal", 3);
  glade.path("M1098 229 C1098 208 1130 208 1130 229 C1130 250 1098 250 1098 229Z", "teal", 2, {fill: "teal"});
  glade.path("M1091 306 C1082 268 1148 264 1140 303 C1136 322 1125 316 1120 332 C1115 346 1099 344 1098 329 M1101 304 C1096 283 1130 282 1129 300 Q1128 307 1117 311 Q1106 319 1110 325", "red", 3);
  glade.label([1268, 233], "At the cry");
  glade.label([1268, 300], "No strength");
  glade.label([1268, 322], "to look up");

  const hunt = scene(1);
  hunt.label([201, 453], "The Wandering Fire", "heading", 16);
  hunt.card("dive", [203, 516], 309, "Dave dives", "He thinks Kevin needs him.", "Dave’s view",
    "Dave cannot order Cavall’s growl and the tremor. He sees Kevin facing the boar, drops his axe and leaps.");
  hunt.card("turn", [1181, 516], 323, "Kevin turns first", "He means to protect Diarmuid.", "rewind after Dave faints",
    "Kevin heard the boar before Cavall’s warning. He cries out, thinking he must divert it from Diarmuid. It was already coming for Kevin.",
    31, "red", "round");
  hunt.card("collision", [694, 516], 260, "One tackle", "Kevin misses his grip.", "the two shoulders",
    "Dave’s shoulder jars the boar as Kevin tries to vault it. His injured arm slips. The tusk inflicts a separate wound.",
    35, "ink", "box");
  hunt.link("dive", "collision", "The blow", "Dave’s view", "Dave strikes the boar and is flung into the trees.",
    {label: "to save Kevin", size: 18, side: "above"});
  hunt.link("turn", "collision", "The missed hold", "Kevin’s view",
    "Kevin is already moving to vault the boar when Dave strikes it.",
    {label: "tries to vault it", size: 18, side: "above", tint: "red", line: "dashed", weight: 4});
  hunt.label([195, 575], "Dave blacks out.");
  hunt.label([1181, 575], "Who killed the boar?");
  hunt.label([694, 579], "Could Kevin have cleared it alone?", "caption", 22, "red");
  hunt.path("M556 483 Q503 477 499 441 Q514 461 550 452 L556 483Z", "gold", 1.6, {fill: "gold"});
  hunt.path("M832 483 Q885 477 889 441 Q874 461 838 452 L832 483Z", "gold", 1.6, {fill: "gold"});

  const sea = scene(2);
  sea.label([188, 695], "The Darkest Road", "heading", 16);
  sea.card("rocks", [191, 746], 294, "Kim sees rocks", "The crew cannot see them.", "shore replay",
    "From the beach Kim sees Prydwen heading for the rocks. At impact the cry reaches her as a single burst of sound.",
    27, "teal", "round");
  sea.card("impact", [701, 746], 260, "Paul calls", "Prydwen breaks apart.", "impact at the southern mouth",
    "The Weaver’s storm has driven the ship onto the rocks. Paul cries to Liranan.", 33);
  sea.card("gift", [1172, 746], 310, "Liranan replies", "Paul alone hears the gift.", "answer above the water",
    "Paul hears Liranan distinguish a freely given gift from an earlier compulsion. Kim sees calm but cannot yet name its source.",
    30, "red", "round");
  sea.link("impact", "rocks", "Sound on shore", "Kim recalls the wreck",
    "Kim hears the crash and sees the change in the water.", {label: "sound without words", side: "above", size: 17});
  sea.link("gift", "impact", "An answer for Paul", "answer in the air", "The reply reaches Paul privately.",
    {tint: "red", line: "dashed", weight: 4, label: "a freely given gift", side: "above", size: 17});
  for (let i = 0; i < 3; i++) {
    const y = 802 + i * 8;
    sea.path(
      "M52 " + y + times(10, j => " Q" + (82 + j * 60) + " " + (y - 25) + " " + (112 + j * 60) + " " + y).join(""),
      "teal", 1.6);
    sea.path("M748 " + y + " H1348", "teal", 1.6);
  }
  sea.path("M716 686 L694 701 H711 L686 710 M709 785 L690 802 L709 799 L680 819", "red", 4);
  sea.label([355, 846], "The storm goes on outside.");
  sea.label([1050, 846], "Inside the bay the water stills.");
  // A lower register in each panel follows a signal beyond the selected
  // confrontation. Keep the evidence attached to each card and each leg.
  const returns = [
    [
      ["farewell", "A second promise", "The dog can look up now.", "213–214", "Chapter 8 · the farewell",
        "Only after Galadan has gone does Paul see the dog raise its head toward him. Where he had shouted the first promise, he can now say goodbye very softly."],
      ["howl", "The answer carries", "Ysanne hears the howl.", 218, "Chapter 8 · beside the sleeping Kim",
        "The sound travels farther than Paul’s sight. Kay takes the hearing of it out of the glade and into the room where Ysanne has been waiting beside Kim."],
      ["inheritance", "What Kim receives", "Recognition comes in the morning.", "227–228", "Chapter 9 · the Seer’s absence",
        "Kim can read the meaning of the dagger and knows what Ysanne has given. Her insight lets her reckon the price. Ysanne has surrendered even her place in time."],
      ["After the wolf retreats", "214–218", "the sound beyond the glade",
        "Paul thinks the dog understands his farewell. The dog answers aloud, and at the lake the listener understands what time it is. These are two very different acts of recognition."],
      ["A change of listener", "218, 227", "the two women at the lake",
        "Ysanne listens while the younger woman stirs in her sleep. By morning the account has passed to the woman who can understand what her predecessor has done."],
    ],
    [
      ["reunion", "A bark on the road", "Arthur recognizes Cavall.", "185–186", "Chapter 10 · on the way to Morvran",
        "Before the hunt a bark stops the company on the road. Arthur leaps down, calls the dog by name and plays with him while the riders wait. No attack follows that sound."],
      ["growl", "A growl on the bank", "The hunt is still dangerous.", "Chapter 11", "the interrupted commemoration",
        "The party has heard both reports of the dead. The expected howl would have closed the proceedings. Cavall’s warning instead gives the hunters time to turn."],
      ["guide", "A turn to the east", "Cavall leads Kevin to Dun Maura.", "242–243", "Part III · the hill above Morvran",
        "Kevin asks the way. Cavall’s answer is to turn east and trot down the slope. Kevin follows until he must part the ferns and enter the cave alone."],
      ["A different signal", "185–186, 219", "road and edge of the wood",
        "The bark that brings the Warrior down from his saddle precedes the howl with which the same dog leads the pack into the trees. The sound on the bank will interrupt a third exchange."],
      ["From alarm to guide", "242–243", "after the hunt · the dog and the rider",
        "On the riverbank the dog notices danger before Dave can locate it. Above the town Kevin deliberately gives Cavall the lead, trusting him to find a destination Kevin can name."],
    ],
    [
      ["reckoning", "Paul counts three calls", "Shore, sea, then the bay.", 472, "Andarien · the invocation",
        "Paul enumerates the occasions when he has called on his sea brother. The wreck is the third. There is no need to suppose that the people beside him heard Liranan’s answer at the time."],
      ["summons", "A fourth appeal", "The sea comes to the plain.", "472, 519", "the water from Linden Bay",
        "Paul stands inland with his hands stretched out. As the water advances under restraint, the height where Shahar holds Finn takes on the appearance of an island in Kim’s eyes."],
      ["sail", "The watchers see", "Cavall takes the last place.", "473, 476, 523", "the white sail and Shahar’s salute",
        "The sight of the boat gives the watchers a way to follow the result of the invocation. Cavall leaps to Arthur’s feet. Shahar’s farewell receives an answer from all three companions."],
      ["An address returned", 472, "the title Paul gives Liranan",
        "At the wreck it was Liranan who spoke of brotherhood. Here Paul calls the sea god brother before asking him to send his tides inland, far from the earlier places of encounter."],
      ["A public answer", "519, 523", "the height above the waters",
        "The ship passes the place where the father still holds his son. An uplifted hand and three answering gestures can be seen across the water without any words being carried."],
    ],
  ];
  for (const [v, entries] of returns.entries()) {
    const y = [386, 632, 895][v], row = scene(v);
    const proof = ([pt, loc, note]) => typeof pt === "string" && pt.startsWith("Chapter")
      ? cite(v, loc, note) : {...passage(v, pt, loc, note), refs: [3 + v]};
    for (let i = 0; i < 3; i++) {
      const [id, title, text, ...rec] = entries[i];
      row.add({mark: "card", shape: "page", id, box: [55 + 478 * i, y - 29, 330, 58],
        size: 20, tint: "gold", title, text, ...proof(rec)});
      if (i < 2) {
        const [name, ...leg] = entries[i + 3];
        row.add({mark: "link", id: id + "-" + entries[i + 1][0], from: id, to: entries[i + 1][0],
          name, arrow: "end", tint: "gold", weight: 2.5, ...proof(leg)});
      }
    }
  }
  return {
    ...series,
    id: "fionavar-voices",
    name: "Out of sight",
    sources: [...urls.slice(0, 3), ...editions],
    note:
      "Paul sees a wolf answer his cry. Dave sees Kevin turn. Kim sees the water change. Follow the broken arrows to what each misses. In the middle both men try to help someone else, and their attempts collide. The gold rows follow other listeners before and after each scene.",
    geography: {chart: "diagram", archetype: "board", cartouche: [210, 103], spec},
    books: titles.map((_, v) => fullBook(v, [])),
  };
}

function kin() {
  const houses = [
    ["home", "Jennifer’s family", "#813d3a"],
    ["weavers", "Vae and Shahar", "#805782"],
    ["hunt", "Brennin", "#8a622e"],
    ["garden", "Cathal", "#833646"],
    ["plain", "Third tribe", "#356049"],
    ["mages", "Mage and source", "#395777"],
    ["tree", "The glade", "#3c6952"],
    ["bay", "Anor Lisen", "#365a83"],
  ].map(([id, name, color]) => ({id, name, color}));
  const bands = [
    ["home", "Darien’s two families", 30, 685, 92, 402],
    ["hunt", "The two crowns", 705, 1370, 92, 402],
    ["plain", "The children of the Aven", 30, 685, 418, 661],
    ["mages", "Power lent and power taken", 705, 1370, 418, 661],
    ["tree", "The prophecy", 30, 360, 676, 882],
    ["andain", "Cernan’s sons", 376, 698, 676, 882],
    ["bay", "A private reply", 714, 1043, 676, 882],
    ["warrior", "The last challenge", 1059, 1370, 676, 882],
  ].map(([id, label, left, right, top, bottom]) => ({id, label, left, right, top, bottom}));
  const nodes = [], edges = [], unions = [], vignettes = [];
  const person = (house, id, name, epithet, x, y, evidence, opts = {}) =>
    nodes.push({id, name, epithet, house, at: [x, y], w: 132, h: 49, size: 16, ...evidence, ...opts});
  const connect = (from, to, kind, note, label) =>
    edges.push({from, to, kind, note, ...(label && {label, pinLabel: true})});
  const marriage = (id, partners, children, note, busY) =>
    unions.push({id, partners, children, kind: "marriage", note, busY});
  const caption = (name, x, y, lines, evidence) => vignettes.push({name, ...evidence,
    marks: lines.map((text, i) => ({text, at: [x, y + i * 20], size: 15, italic: true}))});
  const major = {major: true, solid: true};
  const god = {kind: "god"};
  const toronto = {locator: "Kay in Thompson · Guinevere answer", refs: [3],
    note: "Kay identifies Jennifer’s father and the housemate who shares her Toronto address. He describes deliberately leaving other parts of Jennifer’s life out of the narrative."};
  person("home", "james", "James", "Jennifer’s father", 257, 149, toronto);
  person("home", "ysanne", "Ysanne", "Seer of Brennin", 102, 149,
    passage(0, 228, "the Seer’s gift", "What Ysanne gives up at the lake leaves Kim able to read the patterns of a land she scarcely knows. Her office passes outside her family."));
  person("home", "kim", "Kim", "The new Seer", 102, 246, {
    ...passage(2, 8, "recap of The Summer Tree · the Baelrath",
      "Ysanne knows her successor from a dream. Eilathen initiates Kim, who receives the Warstone. Back in Toronto Kim had shared a home with Jennifer, as Kay tells Thompson."),
    refs: [8, 3]});
  person("home", "jennifer", "Jennifer", "Darien’s mother", 257, 246, {
    ...passage(1, "24–25, 33–35", "Chapters 1–2 · Paul’s visit and Vae’s door",
      "Carrying Rakoth’s child, Jennifer argues that the boy falls outside his father’s design. She tells Vae that her son will be one of the andain. Taylor reads her refusal to settle his fate as trust."),
    refs: [7, 5]}, {...major, aliases: ["Guinevere"]});
  person("home", "rakoth", "Rakoth Maugrim", "Darien’s father", 407, 149,
    passage(2, "12, 442", "recap of the assault and Chapter 16 · the danger of a son",
      "Rakoth raped Jennifer at Starkadh. In the same fortress he tells the son he fathered that a child draws him into time. He understands this tie as a threat to his own existence."), {w: 148});
  person("weavers", "shahar", "Shahar", "Finn’s father", 598, 246,
    passage(2, "20, 463", "The Characters · Brennin and Finn’s last words",
      "The register distinguishes Shahar’s son Finn from his foster son Darien. Shahar reaches the boy who left in winter. At the end Finn can still take his father’s hand."));
  person("weavers", "vae", "Vae", "Foster mother", 450, 246,
    passage(1, "32–35", "Chapter 2 · a night at the shop",
      "Shahar is away when Jennifer comes to the door. Vae knows that Finn has been called away and that another boy may have strange powers. She accepts him before she knows what those powers are."));
  person("home", "darien", "Darien", "Son of the Dark", 354, 346, {
    ...passage(2, "20, 436–443, 447", "The Characters and Chapter 16 · the stair at Starkadh",
      "He calls this return to his father a homecoming. When the pressure on his mind lets up, he steps forward. Gereint reports the choice for Light. Randall stresses the boy’s despair and Taylor his mother’s trust in his freedom."),
    refs: [8, 4, 5]}, major);
  person("weavers", "finn", "Finn", "The Longest Road", 525, 346, {
    ...passage(1, "154, 169–171", "snow games and the call",
      "The brother who lifts Dari to the frosted branches remembers Leila choosing him in the counting game. Randall traces the shift away from Dari’s thoughts to Finn and Vae when Finn leaves."),
    refs: [7, 4]});
  person("weavers", "leila", "Leila", "The caller", 597, 149,
    passage(2, "10, 453, 509, 549", "recap of the ta’kiena, the broken pursuit and Leila in white",
      "Leila had called Finn in the children’s game. His last request is that she be told he heard her. At summer’s end she appears in white as Jaelle explains the transfer of office."));
  connect("james", "jennifer", "parent", "Thompson interview · Kay gives the father’s name as James.");
  connect("ysanne", "kim", "bond", "The Summer Tree · PT228 · inheritance of insight and office.");
  connect("kim", "jennifer", "bond", "Thompson interview · housemates in Toronto.");
  connect("jennifer", "darien", "parent", "The Wandering Fire · Chapter 2 · the infant in Vae’s arms.");
  edges.push({from: "rakoth", to: "darien", kind: "parent", via: [[354, 196]], note:
    "The Darkest Road · PT20 · two parents named separately. No marriage connects them."});
  connect("darien", "finn", "bond", "Randall · The Wandering Fire, p. 117 · the older boy as Darien understands him.", "Brother");
  edges.push({from: "leila", to: "finn", kind: "bond", via: [[674, 149], [674, 346]], note:
    "The Darkest Road · PT10, 509 · the counting game and the message Finn sends at the end."});
  connect("vae", "darien", "foster", "The Darkest Road · PT20 · both Vae and Shahar are foster parents.");
  // Keep the marriage bus separate from the foster tie.
  marriage("weavers", ["vae", "shahar"], ["finn"], "The Darkest Road · PT20 · husband, wife and their son Finn.", 299);
  const flower = Array.from({length: 6}, (_, i) => {
    const a = i * Math.PI / 3;
    const p = (x, y) => [99 + x * Math.cos(a) - y * Math.sin(a), 348 + x * Math.sin(a) + y * Math.cos(a)].map(Math.round).join(" ");
    return {path: "M" + p(0, 0) + "C" + p(-17, 36) + " " + p(17, 36) + " " + p(0, 0), stroke: "trim", weight: 1.5};
  });
  caption("A flower in the snow", 203, 335, ["As Finn leaves,", "Vae sees the boy", "draw in snow."],
    {locator: "Randall · The Wandering Fire, pp. 133–134", refs: [4],
      note: "Vae sees Darien trace a flower as Finn goes. The petals here are an imagined version of the drawing."});
  vignettes.at(-1).marks.push(...flower);

  person("hunt", "garmisch", "Garmisch", "Before Ailell", 790, 155,
    passage(0, 13, "The Characters · figures from the past", "Raederth served as First Mage under Garmisch. The register puts Garmisch immediately before Ailell without specifying their blood relationship."));
  person("hunt", "ailell", "Ailell", "High King", 955, 155,
    passage(0, "10, 382", "The Characters and Chapter 15 · news in Seresh", "The cast list names the exiled elder prince by his predicament and the younger by name and office. The news reaching Seresh sets a funeral before the coronation."), major);
  person("hunt", "aileron", "Aileron", "The exile returns", 795, 256, {
    ...passage(0, "378–379, 410", "Chapters 15–16 · demand and Council",
      "Aileron comes back to claim his father’s crown from the younger son. At his Council the Dalrei pledge their swords. Much later Dave sees what the king can do with his own blade beside the Latham."), refs: [6, 1]});
  person("hunt", "diarmuid", "Diarmuid", "His brother’s heir", 961, 256, {
    ...cite(1, "written orders and the last wolves", "He organizes the hunt by his brother’s instructions and redirects Dave’s gaze from Arthur to Aileron. In the storm at sea the narrator still calls Diarmuid heir to Brennin."),
    refs: [1, 2]});
  person("garden", "shalhassan", "Shalhassan", "Lord of Cathal", 1194, 155,
    passage(0, "197–200, 410", "the report from the gardens and Chapter 16 · Cathal’s answer",
      "He has fostered a strong will in his daughter for the sake of the Ivory Throne. When Aileron asks for Cathal’s answer, the heir speaks up herself."));
  person("garden", "marlen", "Marlen", "Died hunting", 1288, 256,
    passage(0, 125, "Sharra recalls the succession", "Her brother’s death made Sharra heir while she was still young enough to remember the ache of her knee more clearly than the ceremony."));
  person("garden", "sharra", "Sharra", "The Dark Rose", 1123, 256,
    passage(2, "20, 125", "The Characters · Cathal and the scar",
      "Shalhassan’s heir is betrothed to Diarmuid. The memory of the knife she threw and the scar it left belongs to the prospect of their life together. The register records their engagement."), major);
  connect("diarmuid", "aileron", "kin", "The Wandering Fire · Chapter 11 · Diarmuid asks Dave to watch his brother.");
  connect("garmisch", "ailell", "bond", "The Summer Tree · PT13 · the crown passes between these reigns.");
  connect("ailell", "aileron", "parent", "The Summer Tree · PT10, 378 · elder son, exiled before the visitors arrive.");
  connect("ailell", "diarmuid", "parent", "The Summer Tree · PT10 · younger son and heir during his brother’s absence.");
  connect("shalhassan", "marlen", "parent", "The Summer Tree · PT125 · Sharra recalls losing her brother.");
  connect("shalhassan", "sharra", "parent", "The Summer Tree · PT410 · Sharra speaks as daughter and heir.");
  connect("diarmuid", "sharra", "bond", "The Darkest Road · PT20 · a betrothal between heirs.");
  caption("Two lines of succession", 1038, 330,
    ["Aileron comes home to claim the crown. Diarmuid stays next in line.",
      "Across the Saeren, a death makes Sharra heir. The two heirs are betrothed."],
    {locator: "The Summer Tree · PT125, 378 and The Darkest Road · Chapter 6, PT20", refs: [6, 2, 8],
      note: "A change of king in Brennin leaves Diarmuid heir to his brother. Sharra’s place depends on Marlen’s death, long before her dealings with the princes."});

  person("plain", "ivor", "Ivor", "Aven of the Plain", 213, 488,
    passage(2, "20, 58–63", "The Characters and Chapter 2 · council of the tribes",
      "Chief of the third tribe and Aven of the Plain, Ivor sits with the other eight chieftains. His firstborn can bring guests to the council. He does not inherit the office here."), major);
  person("plain", "leith", "Leith", "Ivor’s wife", 386, 488,
    passage(0, "11, 347–349", "The Characters and the return from the Wood",
      "Ivor remembers how his wife teases him about tears. The voice familiar to all their children comes through the wonder of the unicorn’s arrival. For Leith the rider is still her fourteen-year-old son."));
  person("plain", "levon", "Levon", "Older son", 116, 604,
    passage(1, "12, 68–70", "recap of Pendaran and Chapter 4 · the torches",
      "Levon leads the riders with whom Dave escapes into Pendaran. In the winter fighting, he and his younger brother ride together before the boy takes a course beyond the reach of a horse."));
  person("plain", "tabor", "Tabor", "Younger son", 268, 604,
    passage(2, "11, 14, 425–429", "the vigil and the fall over Andarien",
      "Ivor’s youngest sees the winged unicorn in his vigil. The father sees the cost when flying takes Tabor farther from his people. The fall from that height puts his life in Arthur’s hands."));
  person("plain", "liane", "Cordeliane", "Liane", 430, 604,
    passage(0, "285, 299", "the Outcast and the dance",
      "Ivor wants his daughter to bring Torc to his side, but she leaves to get ready for the dance. Her evasion matters in a household whose chief wants an end to Torc’s exclusion."), {aliases: ["Liane"]});
  person("plain", "sorcha", "Sorcha", "Torc’s father", 594, 488,
    passage(2, "305, 310, 529", "Chapter 11 · scouts and the wedding",
      "Dave watches Torc and Sorcha keeping close together on the reconnaissance into Gwynir. Father and son leave the forest side by side. Sorcha joins Ivor in tears at the summer wedding."));
  person("plain", "torc", "Torc", "The Outcast", 594, 604,
    passage(2, "57–58, 529", "the three hands and the wedding",
      "Torc asks for Levon’s promise, and Dave puts a hand over theirs. His eventual marriage to Liane makes the old outsider a member of the chieftain’s family."));
  marriage("aven", ["ivor", "leith"], ["levon", "tabor", "liane"],
    "The Darkest Road · PT20 · the three children in the Dalrei register, with both sons distinguished by age.", 546);
  marriage("summer", ["liane", "torc"], [],
    "The Darkest Road · PT529 · the wedding after the war. Ivor and Sorcha both weep.");
  connect("sorcha", "torc", "parent", "The Darkest Road · PT305–310 · a scout reunited with his father.");

  person("mages", "ama", "Amairgen", "First of the mages", 797, 488,
    passage(1, "17, 346", "The Characters and the staff aboard Prydwen",
      "The first mage lends his name to the staff Loren takes to the prow with Matt. The power at the rail recalls another pair divided by a voyage."));
  person("mages", "lisen", "Lisen", "Of the Wood", 968, 488,
    passage(0, "13, 329", "The Characters and the story of the Circlet",
      "Lisen was both wife and source to Amairgen. At their parting he gave her the Circlet. Its light will appear in the fortress of the Dark on a different brow."));
  person("mages", "metran", "Metran", "At the Cauldron", 1125, 488,
    passage(1, "335, 357–358", "Part IV · the shield in the Great Hall",
      "By drawing on many lives at once and reviving the dead, Metran overturns what the voyagers expect of the tie between a mage and a single source."));
  person("mages", "denbarra", "Denbarra", "Beside Metran", 1287, 488,
    passage(1, "335–336, 357", "Part IV · the argument at sea and the dais",
      "Loren and Matt disagree over how far Denbarra could choose what he did. In the hall his staring silence contrasts with the repeated traffic of bodies at the Cauldron."));
  person("mages", "kaen", "Kaen", "In power", 797, 600,
    passage(2, "277–283", "Chapter 10 · the word-striving",
      "The right to speak first belongs to the holder of power. Kaen has that place now, as Matt had it forty years before. A claim about the Cauldron nearly decides the contest."));
  person("mages", "matt", "Matt Sören", "King again", 968, 600,
    passage(2, "19, 354, 494", "The Characters, Calor Diman and the garden",
      "The former source returns to the kingship under the mountains. The man whose magic once depended on him now lives in Banir Lök as his adviser."), major);
  person("mages", "loren", "Loren", "Silvercloak", 1125, 600,
    passage(1, "358, 361, 367", "Part IV · the duel and Matt’s question",
      "Loren draws through Matt to break Metran’s power. The loss that follows is more than exhaustion. The companions’ relief at hearing Matt speak makes them jump to conclusions about the partnership."));
  person("mages", "lancelot", "Lancelot", "Newly awake", 1287, 600,
    passage(1, "364–367", "Part IV · the stone bed and the second recovery",
      "Arthur calls him out of death and Lancelot in turn restores Matt. He can name the special circumstances that let him help, among them the absence of a mortal wound."));
  marriage("wood", ["ama", "lisen"], [], "The Wandering Fire · PT17 · the first mage’s wife is also his source.");
  connect("metran", "denbarra", "bond", "The Wandering Fire · PT335–336 · the dispute over Denbarra’s service.");
  connect("loren", "metran", "bond", "The Wandering Fire · PT358 · opposed in the Great Hall.", "Duel");
  connect("kaen", "matt", "bond", "The Darkest Road · PT277 · rival claims to govern the Dwarves.");
  connect("matt", "loren", "bond", "The Darkest Road · PT494 · the source becomes king, the mage his adviser.");
  connect("loren", "lancelot", "bond", "The Wandering Fire · PT367 · Lancelot gives Matt back to Loren and the company.");

  for (const [id, x, name] of [["macha", 113, "Macha"], ["nemain", 278, "Nemain"]])
    person("tree", id, name, "War goddess", x, 767, cite(0, "prophecy",
      "The twins can name the two opponents in advance. The result of the fight between wolf and dog lies beyond their sight."), god);
  connect("macha", "nemain", "kin", "The Summer Tree · Chapter 8 · twin goddesses of war.");
  caption("A limit to foreknowledge", 195, 826, ["Twins who know the opponents", "cannot name the winner."],
    cite(0, "before Paul cries out", "The knowledge of the gods stops short of what the reader will see in the glade."));
  person("tree", "cernan", "Cernan", "Of the Beasts", 537, 738,
    passage(2, "203–205, 467", "the exchange of images and the final judgment",
      "Cernan sends an image to Flidais. The other son, who has avoided his father, must face him when Paul has the power to pass judgment."), god);
  person("tree", "galadan", "Galadan", "Wolflord", 459, 838,
    passage(2, "78, 184, 467", "the wolf’s avoidance and the brothers",
      "The Wolflord’s estrangement from Cernan reaches his brother as well. Flidais hears Galadan laugh as he loses consciousness. At the end it costs Galadan an effort to stand before his father."));
  person("tree", "flidais", "Flidais", "Younger son", 615, 838,
    passage(2, "203, 244, 251", "the father’s image and Chapter 9 · the grove",
      "Cernan’s younger son passes through the company at the edge of the grove. It is through him that we see Darien turning the blade about in his hands."));
  for (const id of ["galadan", "flidais"])
    connect("cernan", id, "parent", "The Darkest Road · PT184, 203, 467 · the brothers’ shared father.");
  person("bay", "liranan", "Liranan", "Sea god", 797, 767,
    cite(2, "answer in the air", "He addresses Paul as brother as he stills the waters of the bay. His answer makes the difference between a compelled service and the present gift audible to Paul."), god);
  person("bay", "paul", "Paul Schafer", "Pwyll Twiceborn", 960, 767,
    passage(2, 472, "fourth call to the sea",
      "When Paul uses the fraternal address himself, he counts three previous calls. Only one was made at Anor Lisen. Now he has to reach the god from dry land."));
  connect("liranan", "paul", "bond", "The Darkest Road · Chapter 6 · an address by itself establishes no descent.");
  caption("Sea brothers", 879, 826, ["Only Paul hears ‘brother’.", "On shore Kim hears a crash."],
    cite(2, "replay on the beach", "Kim sees the result of an answer she cannot hear."));
  person("hunt", "arthur", "Arthur", "The Warrior", 1215, 738,
    passage(2, "383, 429, 470", "the challenge, a rescue and a missed death",
      "Arthur thinks his appointed end was combat against Uathach. Diarmuid’s intervention leaves the Warrior alive to save Tabor. It also leaves him able to take ship with Guinevere and Lancelot."));
  person("hunt", "uathach", "Uathach", "In white", 1141, 838,
    passage(2, "21, 388–393", "commander of the Dark and the mounted fight",
      "The commander of Maugrim’s army rides a slaug against Diarmuid. The prince’s much smaller horse must keep moving in unpredictable arcs."));
  person("hunt", "dave", "Dave", "Davor", 1289, 838,
    passage(2, "56–58", "Chapter 2 · a promise among three",
      "Torc and Levon insist on facing the danger together. Dave, who first met them as a stranger on the Plain, puts his right hand over theirs."));
  connect("arthur", "uathach", "bond", "The Darkest Road · PT470 · the combat Arthur expected to fight.");
  connect("dave", "uathach", "bond", "The Darkest Road · Chapter 2 · Dave describes the killing stroke. Levon supplies the name of the urgach in white.");

  const index = Object.fromEntries(nodes.map(n => [n.id, n.name]));
  function trail(v, key, name, time, note, steps) {
    const visits = steps.map(([id, pt, label, detail]) => ({
      place: index[id], id: key + "/" + id + "-" + String(pt).split(/\D/)[0], label, locator: titles[v] + " · PT" + pt + " · " + label,
      note: detail, refs: [0],
    }));
    return {name, time, note, visits, stops: visits.map(step => step.place), refs: [0]};
  }
  const books = titles.map((title, v) => ({title, limits: limits[v], sources: [editions[v]], routes: []}));
  books[0].routes.push(
    trail(0, "kings", "The elder son returns", "Before the jubilee to the Council",
      "Follow office through the two reigns, then compare the prince named heir when the visitors arrive with the king accepting pledges at the end.", [
        ["garmisch", 13, "A reign in retrospect", "The register dates Raederth’s service by this king. It gives the order of reigns without saying that Garmisch fathered the next ruler."],
        ["ailell", 10, "The old king’s household", "At the opening of the book two sons appear beneath the king’s name. Only the younger can be identified by name in this list."],
        ["diarmuid", 378, "The heir stands his ground", "The returning exile finds his brother remarkably composed. The younger prince has occupied the place the elder now means to claim."],
        ["aileron", 410, "Oaths of service", "Kevin watches the returned prince accept the Riders’ allegiance. The new High King can now ask what the southern kingdom will do."],
      ]),
    trail(0, "ivory", "An embassy overtaken", "From the gardens to Aileron’s Council",
      "The transfer of an inheritance makes a private meeting in a garden a matter for both courts.", [
        ["marlen", 125, "A hunt remembered", "Sharra’s memory goes back to the accident that removed her brother from the line of succession."],
        ["sharra", "127–135", "A meeting by moonlight", "An invitation draws the new heir to a rendezvous within the walls of the summer gardens. She knows the grounds better than the intruder."],
        ["diarmuid", 387, "The northern intruder", "At court the prince must account for a journey into Cathal. The exchange with his brother turns the danger of the visit into a joke."],
        ["shalhassan", "200, 261", "An independent policy", "The ruler who encouraged his daughter’s boldness sends an embassy north when the sky changes over Larai Rigal."],
        ["sharra", 410, "A daughter speaks", "The High King addresses Galienth. The reply comes instead from a woman who can invoke the part Cathal played in the first war."],
      ]));
  books[1].routes.push(
    trail(1, "brothers", "The place beside Vae", "Winter and the Longest Road",
      "Read the question of a second son from both sides of the doorway. The boys make a family in the snow and leave it separately.", [
        ["jennifer", 24, "An intention kept private", "Paul finds Jennifer determined to bear her child but unwilling to imagine a life of her own beyond the birth."],
        ["vae", 34, "Room for another boy", "Vae answers the question raised by Finn’s impending departure. She can love a second child, even one whose nature his mother cannot predict."],
        ["finn", 169, "A game in the branches", "Letting Dari shake snow down on them is a familiar pleasure. Today his little brother’s laugh fails to lift Finn’s own mood."],
        ["darien", "263–265", "The other father", "After his abrupt change, Darien asks Paul why he should hear only one side. The climb Finn helped him make is now a memory from a childhood already over."],
      ]),
    trail(1, "source", "Who pays for magic?", "The last approach to Cader Sedat",
      "Compare two mages through the people on whom they depend. The voyagers know the name of a source long before they see the scale of Metran’s arrangement.", [
        ["denbarra", "335–336", "A dispute at sea", "Paul names the man whose freedom to refuse is in question. Loren and Matt differ on when that freedom might have ended."],
        ["metran", 357, "At the dais", "The traffic of the living and the dead resumes around the Cauldron. Denbarra stands motionless in the midst of it."],
        ["loren", 358, "The opposing staff", "The renegade turns the power that sustained winter on Loren. The two discharges meet in the Great Hall."],
        ["matt", 361, "A cost beside the fragments", "Loren kneels and covers the Dwarf with a cloak. The broken Cauldron lies nearby, beyond any further use."],
        ["lancelot", 367, "An exceptional recovery", "The man Arthur has just awakened explains why a loss of strength can be reversed in this place. His explanation offers no general cure for battle wounds."],
      ]));
  books[2].routes.push(
    trail(2, "challenge", "Who will answer Uathach?", "The challenge and its aftermath",
      "Three claims converge on a single combat. The life spared there changes what happens to one family of the Plain.", [
        ["aileron", 383, "A king’s argument", "The High King argues that the leaders of the two armies belong opposite one another."],
        ["arthur", "383, 470", "A different obligation", "The Warrior goes on preparing. He tells Paul afterward that the meeting with Uathach should have been his end."],
        ["diarmuid", 388, "The unexpected challenger", "When combat is joined, the younger prince is in the saddle. The uneven contest turns on the speed and agility of his mount."],
        ["uathach", "391–393", "The larger mount", "Even injured, the commander’s slaug is dangerous. Diarmuid has to quiet his own horse for another encounter."],
        ["tabor", "428–429", "An heir’s last intervention", "The prince’s death leaves Arthur free to reach Ivor’s falling son. Kim sees Tabor breathing as the wounded Warrior passes him down."],
      ]),
    trail(2, "wedding", "The Outcast’s new kin", "From the Plain to the wedding",
      "The Riders’ three-way promise outlasts the fighting. The former Outcast marries into the very household that first received Dave.", [
        ["levon", 57, "The promise sought", "Torc asks the Aven’s son for a promise because he knows how dangerous their opponent is."],
        ["dave", 58, "A third hand", "Levon offers his hand to Torc. Dave adds his own without saying a word."],
        ["sorcha", "305, 310", "Alongside his son", "On the approach through Gwynir father and son now stay so close that Dave notices the small distance between them."],
        ["torc", 529, "A summer ceremony", "The man once called the Outcast seems scarcely able to credit what is happening at his own wedding."],
        ["liane", 529, "Daughter of the Aven", "The bride’s formal name identifies her through her father. It is Ivor and Sorcha, the two fathers, who openly cry."],
      ]));
  return {
    ...series, id: "fionavar-kin", name: "Who calls him brother?", sources, books,
    note: "Start with the two families of Darien. The marriage line leads to Finn, the foster tie to the boy Finn treats as a brother. The princes share a father. The god of the sea calls Paul brother at the wreck. Follow the tours for changes of office, a rivalry and two very different futures for the children of rulers. PT numbers locate passages in the Penguin e-books.",
    geography: {chart: "genealogy", cartouche: [695, 48], houses, bands, nodes, edges, vignettes, unions},
  };
}

const generators = {
  fionavar: land,
  "fionavar-timeline": timeline,
  "fionavar-kin": kin,
  "fionavar-voices": voices
};
for (const [id, produce] of Object.entries(generators)) {
  if (!process.argv[2] || path.basename(process.argv[2]) === id)
    write(process.argv[2] || path.join("data", id), produce());
}
