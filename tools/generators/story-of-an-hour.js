// node tools/generators/story-of-an-hour.js [data/<sheet-id>]
const fs = require("node:fs");
const path = require("node:path");
const K = require("../kit/shapes");
const F = require("../kit/figures");
const { writeJSON, writeSheet, weigh } = require("../kit/write");

const companion = "story-of-an-hour", title = "The Story of an Hour";
const sources = require("../../data/plates/stories.json")[companion].sources.map(([, url]) => url);
sources.push(
  "https://loa-shared.s3.amazonaws.com/static/pdf/Chopin_Story_Hour.pdf",
  "https://manifold.artsci.tamu.edu/read/surface-and-subtext-literature-research-writing/section/a1c16a80-1b53-4fb9-aad6-fe001ab9ae6e"
);
const story = { companion, title, author: "Kate Chopin", category: "Literary & historical", preview: [0, 0, 1400, 960], sources };
const proof = (locator, note, refs = [0]) => ({ locator, note, refs });
const nameChange = "In the penultimate sentence Vogue and the Society call the friend Richards. St. Louis Life calls him Richard.";
const pronoun = "After “live for”, Vogue omits “her”. St. Louis Life and the Society include it. Who made the change remains open.";
const ink = "#513839", chestnut = "#925442", brass = "#e0b359", teal = "#247064", red = "#a63d36";
const rect = (x, y, w, h, tint, kind = "interior", hatch) => K.shape(K.box(x, y, w, h), kind, tint, hatch);
const label = (x, y, size = 19, kind = "chamber") => ({ at: [x, y], size, kind });
const spot = (at, dy, major = true) => ({ at, offset: [0, dy], major, kind: "illustrated" });
const arrow = (points, tint) => K.shape(K.arrow(points, { tail: 3, neck: 6, head: 20, length: 18 }), "metal", tint);
const disc = (x, y, r, tint) => K.shape(K.ring(x, y, r, r, 24), "metal", tint);

// A room seen in section. The lock is turned to face the reader and enlarged.
// The drawing holds at the exchange in ¶¶17–18. The journey continues in ¶20.
const top = 128, upper = 488, floor = 856, left = 55, right = 1345;
const door = 724, lock = upper - 148, scale = 13.8;
const louise = 457, foot = 860, landing = 1280;
const incline = t => [foot + (landing - foot) * t, floor + (upper - floor) * t];

function escutcheon() {
  const plate = K.group(
    K.shape([[0, -48], [13, -34], [11, -25], [26, -14], [26, 17], [16, 27],
      [18, 40], [0, 60], [-18, 40], [-16, 27], [-26, 17], [-26, -14], [-11, -25], [-13, -34]], "metal", brass),
    [-30, 40].map(y => disc(0, y, 3, ink)),
    K.shape([...K.arc(0, 0, 12, 12, 119, 421, 22), [11, 28], [-11, 28]], "roof", "#321d25"),
  );
  return [rect(door - 29, top, 58, upper - top, ink, "roof"),
    rect(door - 20, top + 45, 40, upper - top - 45, chestnut),
    rect(door - 13, lock + 72, 26, upper - lock - 82, "#c2865b", "roof", "diagonal"),
    rect(door - 38, top + 40, 76, 11, brass, "metal"), K.place(plate, door, lock)];
}

// Smooth silhouettes for the small figures that carry a detail of the story.
// Always use a filled shape for features that can disappear behind a figure.
const paint = (tint, points, step = 4) => K.shape(K.smooth(points, step, true), "interior", tint);
const fold = (tint, points, width, end = width) =>
  K.shape(K.ribbon(K.smooth(points, 5), width, end), "interior", tint);
const paper = "#fff6de", rose = "#cf8269", skin = "#edd1ac", hair = "#513735";
function sparrow(x, y, size, flip, singing) {
  const bird = K.group(
    K.line([[-8,-7],[-7,0],[-3,0]], 1.2), K.line([[3,-6],[5,0],[9,0]], 1.1),
    K.shape([[-9,-11],[-25,-14],[-30,-20],[-13,-15]], "interior", "#613f30"),
    paint("#936345", [[-18,-14],[-8,-17],[-2,-21],[4,-26],[11,-25],[15,-21],
      [12,-15],[8,-7],[-1,-4],[-10,-7]], 2.6),
    paint("#ecdab4", [[-11,-8],[0,-9],[7,-16],[13,-18],[10,-10],[6,-6],[-1,-4]], 2),
    paint("#5b453a", [[-18,-14],[-7,-16],[0,-15],[1,-12],[-4,-9],[-11,-9]], 2.5),
    fold("#dcc6a1", [[-14,-13],[-9,-12],[-4,-13]], 1, 2),
    paint("#eadbbd", [[5,-19],[11,-21],[12,-18],[7,-15]], 1.8),
    K.shape([[13,-21],[21,singing ? -24 : -19],[13,-18]], "interior", "#332822"),
    singing && K.shape([[13,-20],[20,-16],[12,-17]], "interior", "#332822"),
    K.shape(K.ring(10,-22,1.5,1.5,8), "interior", ink)
  );
  return K.place(bird, x, y, { scale: size, flip });
}

// The branches are visible through the first leaves. The sky remains open
// behind them so the eye can come to rest on the blue between two clouds.
function bough(x, y, length, turn, tint) {
  const blade = K.group(paint(tint, [[0,0],[3,-4],[8,-5],[14,-3],[10,1],[4,2]], 2.5),
    K.line([[1,0],[5,-1],[10,-3]], 0.55, "wall", 1.6));
  return K.place(K.group(
    fold("#71533b", [[0,0],[-1,-11],[2,-22],[1,-33],[5,-40]], 3, 1),
    K.place(blade, 0,-12, { turn:-9, scale:1.2 }),
    K.place(blade, 0,-17, { flip:true, turn:24 }),
    K.place(blade, 2,-24, { turn:-20 }),
    K.place(blade, 1,-31, { flip:true, turn:35, scale:0.8 }),
    K.place(blade, 4,-38, { turn:-42, scale:0.85 })
  ), x,y, { turn, scale:length / 40 });
}

function windowView() {
  const x = 107, y = 183, w = 207, h = 210;
  return [
    rect(x - 10, y - 10, w + 20, h + 20, ink, "roof"),
    rect(x - 6, y - 6, w + 12, h + 12, "#ca9663"),
    rect(x, y, w, h, "#99c7d6", "cutaway"),
    paint("#cedbdb", [[110,249],[122,239],[129,239],[138,228],[148,227],[155,223],[167,226],
      [172,235],[180,237],[185,246],[174,249],[143,248]]),
    paint("#f6eee1", [[109,250],[117,238],[129,238],[133,231],[143,229],[148,235],
      [157,233],[164,236],[167,243],[180,245],[182,249],[155,251]]),
    paint("#d1d8d6", [[247,243],[253,233],[267,232],[278,226],[288,229],[294,236],
      [303,235],[312,241],[301,244]]),
    paint("#fff6df", [[256,244],[264,237],[276,239],[282,235],[291,236],[298,242],[310,244]]),
    // Sound marks for the song, whose singer is never located.
    K.place(K.group(
      K.shape([[0,-17],[21,-22],[21,-5],[19,-5],[19,-18],[2,-14],[2,0],[0,0]],"metal", ink),
      K.shape(K.ring(-2,0,4.5,3,12), "metal", ink),
      K.shape(K.ring(17,-5,4.5,3,12), "metal", ink)), 128,285, {turn: -7}),
    K.line(K.arc(164, 276, 9, 14, -54, 60, 8), 1.3),
    K.line(K.arc(164, 276, 14, 19, -50, 58, 8), 1),
    // Spring in the square, seen above street level.
    rect(108, 362, 205, 31, "#c7bfa1"),
    paint("#608873", [[111,360],[120,342],[136,337],[147,334],[157,322],[166,323],[174,311],[190,304],
      [205,311],[217,303],[240,311],[270,301],[290,312],[306,350],[310,365],[238,364],[181,362]]),
    paint("#98ae75", [[185,347],[191,320],[200,310],[210,311],[217,303],[226,302],[234,290],[251,289],
      [266,293],[280,289],[290,301],[303,307],[309,324],[307,351],[287,358],[243,357]]),
    paint("#acc285", [[130,342],[137,325],[147,321],[150,310],[162,305],[176,309],[183,301],[196,305],
      [207,314],[213,327],[210,346],[185,354],[154,357]]),
    fold("#73533b", [[187,392],[188,361],[181,340],[170,324]], 9, 3),
    fold("#73533b", [[269,392],[270,360],[259,340],[260,320]], 11, 4),
    fold("#73533b", [[265,348],[279,338],[289,321]], 5, 2),
    fold("#73533b", [[185,353],[201,340],[208,325]], 5, 2),
    [[173,329,31,-55,"#d1d878"],[180,339,37,-23,"#a9c25f"],[186,339,38,1,"#d4d985"],
      [203,338,32,23,"#b8c864"],[259,335,37,-42,"#c0cc70"],[260,333,43,-8,"#a7bf60"],
      [276,340,50,11,"#cbd577"],[287,326,27,22,"#cee393"]].map(a => bough(...a)),
    // The call comes from below. The dress of the street seller is schematic.
    F.person(136,391, {scale:3.4,pose:"stand",hat:"cap",tint:chestnut}),
    [7,12,17].map(r => K.line(K.arc(140,342,r,1.2*r,-40,40,7), 1.1)),
    rect(107, 215, w, 5, chestnut, "roof"),
    rect(107, 215, w, 2, "#d5a36a"),
    sparrow(139,215,1.04,false,true), sparrow(197,215,0.86,true,false),
    sparrow(248,215,0.9,false,false), sparrow(294,215,1.03,true,true),
    [-1, 1].map(side => {
      const a = side === 1 ? x + w : x, b = a + 34 * side;
      const sash = (dx, dy) => [[a + dx, y + dy], [b - dx, y - 12 + dy],
        [b - dx, y + h + 12 - dy], [a + dx, y + h - dy]];
      return [K.shape(sash(0, 0), "roof", "#ac835b"), K.shape(sash(5 * side, 7), "glass", "#cee1df"),
        [0.33, 0.67].map(t => rect(Math.min(a,b), y + h*t + 12*t - 6, 34, 3, "#9e6843", "roof")),
        [0,1,2].map(i => K.shape([[a+9*side,206+i*68],[b-9*side,195+i*68],
          [b-9*side,205+i*68],[a+9*side,228+i*68]], "glass", "#e3eeeb")),
        [0.14,0.83].map(t => rect(a - 3, y + h*t, 6, 19, brass, "metal"))];
    }),
    rect(x - 42, y + h + 7, w + 84, 11, "#b18453", "roof"),
    rect(x - 32, y + h + 18, w + 64, 6, chestnut, "roof"),
    arrow([[427, 327], [371, 294], [285, 263], [223, 259]], teal),
    [0, 1, 2].map(i => K.line(K.arc(350, 343, 18 + i*13, 25 + i*14, -34, 34, 10), 2.4)),
  ];
}

// Draw the profiles close enough to show which way the sisters are looking.
// Josephine speaks into the keyhole while Louise still faces the bright sky.
function profile(x, y, turn, bun = true, flipped = false, factor = 1) {
  return K.place(K.group(
    bun && paint("#755038", [[9,-9],[10,-18],[16,-22],[23,-18],[24,-11],[19,-5]], 2),
    bun && fold(hair, [[14,-18],[18,-17],[20,-12],[16,-8]], 1.2),
    paint(skin, [[-13,-9],[-6,-16],[7,-15],[14,-8],[14,0],[11,6],[6,10],[5,20],[-5,19],
      [-5,13],[-11,12],[-13,9],[-13,6],[-14,4],[-17,3],[-14,-2]], 2.1),
    paint(hair, [[-14,-6],[-15,-12],[-9,-17],[0,-20],[9,-18],[16,-10],[17,-1],[12,9],[6,11],
      [7,0],[2,-4],[-3,-7],[-10,-11]], 2.5),
    fold("#86604b", [[-11,-13],[-3,-16],[6,-13],[12,-7],[13,-2]], 1.1, 2.2),
    fold("#79523d", [[-6,-12],[2,-10],[10,-4]], 1.3),
    paint("#dfb48f", [[4,1],[6,-2],[9,0],[6,5],[4,5]], 1.8),
    K.line([[-13,-4],[-10,-5],[-6,-4]], 0.85),
    K.line([[-12,-1],[-9,-2],[-7,-1]], 1.2), K.line([[-11,-1],[-11,0]], 1.8),
    K.line([[-14,7],[-11,7],[-9,6]], 1.1),
    bun && K.shape(K.ring(6,6,1.6,2.4,10),"metal",brass)
  ), x,y, {turn, flip:flipped, scale:factor});
}

function chair() {
  const wood = "#633d37", velvet = "#769394";
  return [
    [403,497].map(x => [
      K.column(x,437,10,51,wood), rect(x-7,473,14,6,brass,"metal"),
      rect(x-8,481,16,6,ink,"roof")
    ]),
    paint("#48616b", [[394,430],[410,409],[462,408],[489,332],[500,317],[518,317],
      [531,337],[537,397],[528,434],[508,446],[407,446]]),
    paint(velvet, [[483,343],[494,326],[505,322],[515,329],[516,360],[511,394],
      [499,400],[481,393],[477,369]]),
    K.line(K.smooth([[506,327],[511,348],[505,389],[492,397]],5),1.3),
    // Heaviness of the body against the cushion.
    paint("#173f3a", [[400,458],[431,468],[425,482],[413,487],[383,487],[385,478],[398,475]]),
    paint(teal, [[463,353],[480,354],[489,364],[482,397],[497,425],[464,447],[445,480],
      [409,485],[391,477],[396,444],[390,418],[427,399],[439,385],[444,363]]),
    paint("#2d8176", [[450,356],[472,351],[484,362],[488,380],[478,397],[441,397],[436,380]]),
    fold("#174942", [[437,397],[456,399],[482,393]], 6),
    fold("#194f48", [[398,428],[410,448],[405,481]], 4, 9),
    fold("#4f9685", [[423,432],[423,454],[416,481]], 3, 5),
    fold("#124a44", [[467,435],[448,455],[438,481]], 3, 8),
    profile(464,333,19),
    paint(paper, [[450,351],[455,345],[462,349],[474,352],[468,358],[457,361]]),
    paint("#308170", [[463,363],[476,357],[487,365],[486,384],[474,401],[438,412],[429,404],
      [438,397],[454,390],[460,379]]),
    fold(paper, [[439,396],[441,405],[445,411]], 5),
    paint(skin, [[435,400],[437,407],[425,413],[412,411],[409,409],[414,406],[424,403],[426,400]], 2.3),
    K.line([[414,409],[423,408],[428,406]],0.75),
    paint(velvet, [[403,426],[413,416],[482,412],[505,406],[518,411],[523,423],
      [518,436],[493,441],[424,441],[407,438]]),
    K.line(K.smooth([[411,431],[424,436],[482,435],[510,430]],5),1.4),
    K.times(5, i => disc(500 - 19*i, 423 + i, 2.4, brass))
  ];
}

function josephine() {
  return [
    paint("#6e2829", [[821,455],[859,463],[876,481],[873,487],[840,487]]),
    paint(red, [[789,406],[815,399],[836,427],[845,452],[866,474],[861,486],[769,486],
      [751,479],[752,449],[755,430],[773,421]]),
    fold("#732727", [[805,406],[802,439],[783,478]], 2, 9),
    fold("#cf6652", [[813,407],[818,451],[837,481]], 2, 9),
    fold("#7b2927", [[816,410],[830,449],[852,478]], 1, 5),
    fold("#cb6652", [[792,413],[766,441],[761,478]], 2, 8),
    paint("#b4453e", [[769,362],[778,355],[795,357],[808,371],[816,391],[821,405],
      [804,412],[787,413],[781,395],[767,386]]),
    fold("#762628", [[784,410],[800,406],[821,399]], 6),
    profile(765,341,-12),
    paint(paper, [[758,361],[762,354],[773,354],[789,350],[793,355],[781,365],[768,367]]),
    paint(skin, [[763,384],[754,380],[748,374],[742,371],[741,365],[746,366],[755,369],[765,373]],2),
    K.line([[743,369],[750,372],[754,374]],0.8),
    paint("#bc5146", [[782,366],[791,357],[803,360],[811,374],[804,390],[794,397],[778,393],
      [758,383],[761,373],[777,377]]),
    fold("#832926", [[790,370],[785,382],[777,386]], 1.4, 2),
    fold(paper, [[760,370],[758,377],[755,384]], 5)
  ];
}

// Two tableaux of the sisters. In ¶3 Josephine supports Louise. In ¶20
// Louise takes her sister at the waist. Neither panel extends the floor plan.
function sisters(x, y, size, grief) {
  const first = grief ? red : teal, second = grief ? teal : red;
  return K.place(K.group(
    F.person(-17,0,{scale:7,hat:"bun",dress:"gown",tint:first}),
    F.person(12,0,{scale:6.6,hat:"bun",dress:"gown",tint:second,flip:true,pose:grief ? "bow" : "stand"}),
    grief
      ? [profile(-16,-102,10,true,true,0.56), profile(-15,-80,17,true,false,0.54)]
      : [profile(-16,-102,-6,true,true,0.55), profile(12,-96,7,true,false,0.53)],
    grief
      ? [fold(red,[[-21,-86],[-5,-69],[15,-73]],8,5), fold(paper,[[11,-78],[13,-70]],3),
        fold(skin,[[14,-73],[18,-72],[18,-67]],5,4)]
      : [fold(teal,[[-14,-85],[-11,-67],[10,-62],[19,-65]],9,6),fold(paper,[[13,-67],[15,-60]],3),
        fold(skin,[[17,-64],[24,-63],[26,-59]],5,4)],
    [-17,12].map(a => fold("#6c3930",[[a-11,-6],[a,-5],[a+14,-6]],2))
  ),x,y,{scale:size});
}

function reunion() {
  return [
    rect(897,305,277,144,"#f8f0db","cutaway"),
    rect(909,319,74,117,ink,"roof"),
    rect(915,325,62,111,"#93826f","interior","diagonal"),
    K.shape([[912,322],[948,333],[948,443],[912,437]],"roof",chestnut),
    [328,383].map(y => K.shape([[917,y],[943,y+7],[943,y+50],[917,y+45]],"interior","#c48a5e")),
    disc(942,381,3.5,brass),
    K.line([[951,436],[1162,436]],1.2),
    sisters(997,435,1.00,false)
  ];
}

function staircase() {
  const n = 16, wood = "#814934", tread = (landing - foot) / n, rise = (floor - upper) / n;
  const timber = "#b98352";
  return [
    K.stairs(foot, floor, landing - foot, floor - upper, n, { tint: "#b88858", solid: false }),
    K.shape(K.ribbon([[foot + 10, floor - 3], [landing + 8, upper - 3]], 7), "roof", wood),
    K.times(n, i => {
      const [x, h] = incline(i / n), y = h - rise;
      // A turned spindle under each step of the sloping rail.
      const edge = [[2,0],[2,-19],[4,-24],[3,-33],[2,-48],[4,-54],[2,-59],[2,-83]];
      const outline = [...edge, ...edge.slice().reverse().map(([a,b])=>[-a,b])];
      return [rect(x-3, y, tread + 4, 5, wood, "roof"),
        rect(x, y+5, 5, rise-5, timber),
        K.place(paint("#cea36c", outline, 5), x+13,y),
        rect(x+8, y-38, 10, 5, wood, "roof")];
    }),
    K.shape(K.ribbon([[foot, floor - 94], [landing, upper - 94]], 10), "roof", wood),
    K.shape(K.ribbon([[foot, floor - 99], [landing, upper - 99]], 3), "metal", brass),
    [incline(0), incline(1)].map(([a,b]) => [
      K.column(a,b-102,15,102,wood), disc(a,b-112,13,brass),
      rect(a-12,b-96,24,7,timber), rect(a-11,b-22,22,6,timber),
      rect(a-4,b-83,8,56,"#cc945d","interior","diagonal")]),
    rect(landing, upper - 3, right - landing, 12, wood, "roof"),
  ];
}

// ¶21. Show Brently with his two belongings in a later inset. The main
// entrance still belongs to Richards waiting at the bottom of the stairs.
function traveller() {
  const leather = "#925135";
  const bag = K.group(
    fold(ink, [[-13,-33],[-10,-43],[9,-43],[13,-33]], 4),
    paint(leather, [[-31,-5],[-30,-20],[-21,-32],[21,-32],[30,-20],[32,-5],[24,-1],[-22,-1]]),
    paint("#bc7846", [[-25,-31],[24,-31],[26,-23],[20,-17],[-19,-17],[-27,-23]]),
    paint("#693729", [[20,-28],[29,-20],[31,-6],[22,-3],[18,-15]]),
    [-15,10].map(x => [rect(x,-32,5,31,ink),rect(x-1,-20,7,5,brass,"metal")]),
    rect(-5,-21,9,8,brass,"metal"), rect(-2,-19,3,4,ink,"roof")
  );
  const umbrella = K.group(
    fold("#825634", [[0,-111],[5,-103],[14,-105],[10,-118],[0,-119],[-5,-112],[-5,0]],4,2),
    paint("#594b57", [[-13,-98],[-5,-94],[6,-99],[0,-70],[-4,-9],[-8,-22],[-12,-66]]),
    fold("#9e8293", [[-10,-94],[-8,-69],[-5,-14]],2,0.8),
    fold("#392e3b", [[2,-94],[-3,-70],[-5,-28]],2.5,1),
    rect(-11,-58,13,4,brass,"metal")
  );
  return [
    K.arch(1202,643,128,196,{tint:"#f6edd4"}),
    F.person(1258,829,{scale:9.3,hat:"hair",dress:"coat",tint:"#5d6857",flip:true}),
    profile(1257,691,6,false,false,0.78),
    paint("#634933", [[1245,681],[1247,672],[1257,670],[1266,672],[1269,682]],3),
    K.shape(K.ring(1257,683,22,3,20),"metal",ink),
    K.shape([[1247,704],[1267,704],[1259,730]],"interior",paper),
    fold(ink, [[1256,707],[1259,718],[1258,726]],4,1.4),
    K.shape([[1249,704],[1243,711],[1249,716],[1246,719],[1260,739]],"interior","#82917a"),
    K.shape([[1265,704],[1271,710],[1267,716],[1271,718],[1258,740]],"interior","#76846d"),
    K.place(bag,1288,800,{scale:0.94}),
    K.place(umbrella,1218,828,{scale:0.76,turn:10}),
    fold("#495641",[[1268,715],[1276,735],[1284,755]],10,7),
    fold(skin,[[1284,754],[1287,759],[1291,758]],6),
    fold("#6c7963",[[1245,716],[1235,731],[1231,744]],10,7),
    fold(skin,[[1231,744],[1229,749],[1226,748]],6),
    rect(1211,829,110,5,"#9a7554","roof")
  ];
}

function entrance() {
  const x = 581, width = 141, h = 278, y = floor - h;
  const key = K.group(disc(-66, 0, 28, brass), disc(-66, 0, 18, "#f4ebd4"),
    rect(-45, -6, 130, 12, brass, "metal"), rect(-36, -12, 12, 24, brass, "metal"),
    rect(47, 4, 12, 22, brass, "metal"), rect(58, 4, 18, 10, brass, "metal"),
    rect(73, 4, 9, 25, brass, "metal"));
  return [
    rect(x - 10, y - 11, width + 20, h + 11, ink, "roof"), rect(x, y, width, h, chestnut, "roof"),
    [y + 14, y + 155].map(b => [x + 12, x + 79].map(a => [
      rect(a, b, 51, 108, "#cf976b"), rect(a + 5, b + 6, 41, 96, "#8c4b39", "roof", "diagonal")])),
    [y+37,y+218].map(top => rect(x-6,top,9,32,brass,"metal")),
    rect(x+width-33,y+122,20,33,ink,"roof"),
    disc(x + width - 23, y + 138, 9, brass),
    // Richards is waiting. Show no successful screen across the door.
    F.person(787, floor, { scale, hat: "hair", dress: "coat", tint: "#495869" }),
    profile(788,651,-5,false,true,1.03),
    K.shape([[772,675],[788,680],[801,674],[789,722]],"interior",paper),
    K.shape([[779,680],[794,680],[789,690],[793,710],[788,723],[784,708],[786,690]],"metal", ink),
    K.shape([[779,676],[766,682],[775,690],[770,694],[792,727]],"interior","#38465d"),
    K.shape([[796,675],[805,686],[800,692],[803,696],[786,728]],"interior","#667185"),
    [730,744,758].map(y => disc(789,y,2.1,brass)),
    [755,807].map(x => rect(x,740,12,6,paper)),
    K.place(key,1083,749,{turn:-32,scale:0.72}),
    traveller()
  ];
}

function news() {
  const list = K.group(
    rect(0,0,64,63,"#dec7a0"), rect(-5,-4,64,63,paper),
    rect(2,4,50,5,ink,"roof"), rect(2,15,40,4,red),
    [36,40,35,42,31].map((w,i) => K.line([[2,25+i*6],[w,25+i*6]],1.4))
  );
  // A sending key stands for the second telegram. Its wording and
  // sender are unknown. No text or sender is supplied in the drawing.
  const wire = K.group(
    rect(-45,-4,90,9,ink,"roof"), rect(-42,-10,84,8,chestnut),
    [-32,26].map(x => [rect(x,-24,9,14,brass,"metal"),rect(x-3,-29,15,6,ink,"metal")]),
    rect(-11,-39,22,29,brass,"metal"),
    K.shape(K.ribbon([[-38,-43],[42,-33]],5),"metal","#856040"),
    disc(0,-38,6,brass),rect(32,-46,6,11,ink,"metal"),
    K.shape(K.ring(35,-48,13,5,18),"metal",ink),
    rect(-37,-53,4,14,ink,"metal"),rect(-42,-57,14,5,brass,"metal")
  );
  return [
    rect(69,518,471,150,"#fbf4e3","cutaway"), K.line([[84,554],[525,554]],1.2),
    K.place(list,90,567,{turn:-4}),
    K.place(wire,233,625),
    K.line([[298,564],[298,654]],1),
    F.person(349,634,{scale:4.5,pose:"walk",dress:"coat",tint:"#495869"}),
    sisters(465,633,0.66,true),
    [0,1,2].map(i => K.line(K.arc(435,589,8+i*5,10+i*6,133,216,9),1.1))
  ];
}

// The time drawing jumps from folded hands in an imagined scene of grief
// to Louise's prayer. Follow the solid loop to its echo in yesterday’s dread.
function prayer() {
  const branch = end => {
    const path = K.smooth([[371,775],[397,775],[416,end],[443,end]],5);
    return path.slice(1).map((p,i) => i%3 ? K.line([path[i],p],1.5) : null);
  };
  const hand = K.group(
    paint("#e3d5bb", [[-28,-6],[-7,-12],[7,-11],[20,-15],[26,-12],[16,-6],[32,-7],
      [36,-4],[31,0],[34,2],[28,6],[21,9],[6,10],[-13,7],[-29,9]],2.5),
    [0,1,2].map(i => K.line([[14,-4+i*5],[22,-4+i*4],[33-i*4,-5+i*5]],0.85)),
    rect(-32,-12,11,24,paper),rect(-42,-14,11,28,"#59505a")
  );
  return [
    rect(69,682,471,161,"#f8f0db","cutaway"),K.line([[84,717],[525,717]],1.2),
    K.place(hand,131,765,{turn:21}), K.place(hand,131,764,{turn:-20,flip:true}),
    K.line(K.smooth([[333,775],[305,797],[246,796],[232,776],[240,766]],7),2),
    disc(240,766,4.5,ink), disc(352,775,18,brass),disc(352,775,9,teal),
    [748,801].map(branch),
    bough(454,757,20,-18,"#a7c55f"),
    K.sun(452,801,9,"#edba4e")
  ];
}

const [midX, midY] = incline(0.5);
const anchors = {
  chair: [louise, upper - 18], doorway: [door, upper - 18], landing: [landing - 36, upper - 24],
  flight: [midX, midY - 30], foot: [foot - 15, floor - 23], entrance: [617, floor - 22], inside: [743, floor - 22],
  list: [117,582], wire: [227,604], messenger: [350,610], hints: [424,589], embrace: [462,609],
  square: [246,324], street: [133,370], song: [147,278], eaves: [192,208], west: [219,260],
  cushion: [506,350], gaze: [431,311], window: [308,275], whisper: [559,348],
  plea: [883,202], keyhole: [door,lock], reply: [489,238],
  folded: [131,762], spring: [455,742], summer: [452,801], prayer: [352,775], memory: [240,766],
  bag: [1286,772], return: [1259,697], conclusion: [1169,897]
};

function scene() {
  const wall = (x, y, w, h) => rect(x, y, w, h, "#926648", "foundation", "diagonal");
  return K.group(
    wall(left - 17, top - 17, right - left + 34, floor - top + 36),
    rect(left, top, right - left, floor - top, "#ebe1c9", "cutaway"),
    rect(left, top, door - left, upper - top, "#f4eed9", "cutaway"),
    rect(door, top, right - door, upper - top, "#ddd7c2", "cutaway"),
    wall(left, upper, 1105, 16),
    rect(left, upper - 10, door - left, 10, "#d8c7a3", "interior", "horizontal"),
    windowView(), chair(), escutcheon(), josephine(),
    // Josephine’s plea and Louise’s answer cross. The whisper has no listener drawn for it.
    arrow([[941, 204], [787, 197], [612, 193], [486, 211]], red),
    arrow([[477, 236], [611, 259], [782, 263], [941, 251]], teal),
    [0, 1, 2].map(i => K.line(K.arc(550, 346, 12 + i*11, 18 + i*12, -53, 53, 10), 2)),
    reunion(), staircase(), entrance(), news(), prayer());
}

function cutaway() {
  const [seat, room, head, steps, end, front, inside] = [
    "The armchair", "The bedroom door", "The landing", "The stairs", "Foot of the stairs",
    "The front door", "Inside",
  ];
  const [list, wire, messenger, hints, embrace] = [
    "The casualty list", "Second telegram", "Richards hurries", "Broken sentences", "Josephine’s arms"
  ];
  const [square, street, song, eaves, west, cushion, gaze] = [
    "The square", "The street below", "A distant song", "The eaves", "Blue in the west", "The cushion", "Louise’s eyes"
  ];
  const [whisper, plea, keyhole, reply, window] = [
    "The whisper", "Josephine’s plea", "The keyhole", "Louise’s reply", "The open window"
  ];
  const [folded, spring, summer, prayer, memory] = [
    "Folded hands", "Spring", "Summer", "Now", "Yesterday"
  ];
  const [bag, returner, conclusion] = ["Bag and umbrella", "Brently’s surprise", "The doctors’ words"];
  const link = (item, label) => ({ label, hash: "#" + companion + "-testimony?item=" + item });
  const visit = (id, place, label, text, item, ...more) => ({
    id, place, label, ...text, links: [link(item, "Compare the accounts"), ...more],
  });
  const route = (name, note, visits, tint) => ({
    name, note, major: true, refs: [...new Set(visits.flatMap(v => v.refs))].sort(), tint,
    stops: visits.map(v => v.place), visits
  });
  const routes = [
    route("Louise Mallard", "¶¶3–20 · Follow Louise from her chair to the door. She takes her sister by the waist and they go down together.", [
      visit("sisters/chair", seat, "A private word", proof("¶¶3–16 · Printings at ¶14", "Louise sees treetops, hears sparrows and whispers of freedom. In ¶14 she imagines living for herself. " + pronoun, [0, 1, 2]), "whisper", link("word", "Compare the printings")),
      visit("sisters/answer", room, "Through the door", proof("¶¶17–20", "Louise answers Josephine from inside the room. She denies making herself ill. Only after she has pictured the seasons ahead does she rise and open the door."), "answer"),
      visit("sisters/together", head, "The sisters meet", proof("¶20 · Library of America p. 758", "Louise clasps Josephine around the waist. The landing stands for the head of the stairs. Chopin gives no distance from the bedroom.", [0,3]), "descent"),
      visit("sisters/down", steps, "The descent", proof("¶20 · Victory", "The narrator compares Louise to a figure of Victory and adds that she is unaware of the likeness. The sisters descend together. A paragraph ago Louise imagined years she could direct herself."), "descent"),
      visit("sisters/foot", end, "Richards waits", proof("¶¶20–22", "Richards waits at the foot of the stairs. His attempt to block Louise’s view comes too late. " + nameChange, [0, 1, 2]), "entrance", link("richards", "The friend’s surname")),
    ], teal),
    route("Brently Mallard", "¶¶21–23 · Follow Brently over the threshold. The inset shows his arrival in close view. After his look of surprise the account passes to the doctors.", [
      visit("brently/key", front, "His own key", proof("¶21 · First sentence", "Someone opens the front door with a latchkey. For one sentence we know how the door opens before we know who opened it."), "entrance"),
      visit("brently/inside", inside, "The traveller identified", proof("¶21 · Second sentence", "Brently steps inside alive. The name that led the office list now belongs to the man crossing the threshold. His appearance overturns the report Richards took such care to check."), "verdict", link("entrance", "The traveller appears"), link("mistake","Return to the telegram")),
      visit("brently/bag", bag, "An ordinary arrival", proof("¶21 · Library of America p. 758", "The traveller bears traces of the journey. He carries a grip-sack and umbrella with complete composure. The narrator places him far from the accident and says he knew nothing of it.",[0,3]),"arrival"),
      visit("brently/cry", returner, "A sound and a movement", proof("¶21 · Final sentence", "Josephine cries out. Richards moves to screen Brently from Louise. The amazement belongs to Brently, who can hear the cry and see the movement. The story gives Louise no corresponding account of the entrance."),"cry"),
      visit("brently/late", end, "A failed intervention", proof("¶22 · Both right columns", "A sentence apart tells us Richards was too late. What he had tried to interrupt was a line of sight. Both printings leave Louise’s response undescribed.",[0,1,2]), "late"),
      visit("brently/doctors", conclusion, "The last explanation", proof("¶23 · Library of America p. 758", "The doctors arrive after Louise has died. They connect heart disease with a fatal joy. Nothing here tells us what account they heard or which moment Louise herself would have called joyful.",[0,3]), "verdict",link("last","Compare the earlier joy")),
    ], red),
    route("The news reaches Louise", "¶¶1–4 · Read the first inset from the newspaper office to the embrace. The office check comes earlier than the conversation that opens the story. The gaps leave the street route and the room of the telling unspecified.", [
      visit("news/list", list, "A name at the head", proof("¶2 · Office flashback, Library of America p. 756", "Richards is at the newspaper office when the first report of the rail disaster comes in. Brently heads the list of people reported dead. Chopin supplies no account from the scene.",[0,3]),"report"),
      visit("news/wire", wire, "Who is satisfied?", proof("¶2 · Second telegram", "A second telegram satisfies Richards. Its sender and text remain unknown. The telegraph key marks his check without assuming an independent informant."),"check"),
      visit("news/friend", messenger, "A race against another messenger", proof("¶2 · Closing clause", "Richards hurries to get there before a friend who might break the news more harshly. His imagined alternative messenger never appears. Josephine does the telling."),"hurry"),
      visit("news/hints", hints, "A precaution in the telling", proof("¶¶1–2 · Opening sentences", "Louise’s heart trouble governs the precautions. Josephine speaks in fragments, allowing Louise to piece the news together. Richards stands close by, but the reader hears no words of his own."),"break-news"),
      visit("news/arms", embrace, "Who supports whom?", proof("¶3 · First grief", "Louise weeps immediately in Josephine’s arms. Her reaction departs from the state of disbelief the narrator describes in other women. At the stairs the direction of the embrace will reverse."),"grief",link("descent","At the stairs")),
      visit("news/alone", seat, "Beyond company", proof("¶¶3–4 · Withdrawal, Library of America p. 756", "Once the first grief subsides Louise goes to her room and refuses company. She sinks into the chair, exhausted. The text leaves her route from the first embrace to this room undescribed.",[0,3]),"solitude"),
    ], "#855321"),
    route("What reaches the chair", "¶¶4–11 · Follow the sights and sounds in the order Chopin gives them. Louise stays seated. The musical notes indicate a faint song with no known source on the square.", [
      visit("window/chair", seat, "Which way the chair faces", proof("¶4 · The open window", "The chair already faces the opening. Louise sinks into it. The first change of scene after her retreat takes place without another step."),"solitude"),
      visit("window/square", square, "New growth and rain", proof("¶5 · Opening pair of sentences", "Treetops move in the open square in front of the house. The air carries the scent of rain. These first signs of spring belong to the present view."),"outlook"),
      visit("window/street", street, "A selling voice", proof("¶5 · Street below, Surface and Subtext §3.6.4.2", "A peddler calls out goods in the street below. We hear what sort of call it is. The wares and the words of the cry remain unknown.",[0,4]),"street"),
      visit("window/song", song, "A sound at a distance", proof("¶5 · Song", "The notes reach Louise faintly. The singer has no name or address. The sense of distance here depends on what can still be heard."),"street"),
      visit("window/eaves", eaves, "Voices close by", proof("¶5 · Final clause", "The song gives way to the sound of many sparrows in the eaves. Only a few birds stand in for that uncounted gathering."),"street"),
      visit("window/west", west, "An opening in the clouds", proof("¶6 · Western sky", "Clouds have built up in the west across from her window. Louise will fix on just one of the patches of blue. The sky gives a direction to her gaze without locating the town."),"outlook"),
      visit("window/cushion", cushion, "What breaks the stillness", proof("¶¶7–8 · Library of America pp. 756–757", "Her head rests back on the cushion. A sob still shakes her. Chopin likens this to a sleeping child who goes on sobbing after crying itself to sleep. Louise herself is awake.",[0,3]),"sob"),
      visit("window/eyes", gaze, "A feeling without a name", proof("¶¶8–11 · The gaze changes", "The narrator reads a pause in thought in the fixed stare. Sound, scent and colour seem to bring something closer. Louise fights it, then whispers. The dullness and fear leave her eyes."),"resist"),
    ], "#345c8e"),
    route("Through the keyhole", "¶¶11–18 · The red arrow carries Josephine’s plea. Louise’s answer travels back in green. The line breaks before the plea. We cannot tell whether Josephine heard the whispers.", [
      visit("voices/private", gaze, "A word under her breath", proof("¶¶10–12 · Library of America p. 757", "Her effort to resist gives way to the repeated word of freedom. A quick pulse accompanies warmth and ease. She dismisses a momentary scruple about the quality of this joy.",[0,3]), "whisper"),
      visit("voices/freedom", whisper, "Body and soul", proof("¶¶14–16 · Second whisper", "Louise weighs love against self-assertion and continues to whisper. The claim now embraces both body and soul. We have no evidence that the sound reached a listener."),"again"),
      visit("voices/plea", plea, "Her sister names her", proof("¶17 · First appeal", "Josephine calls her sister Louise. So far the narration has given us Mrs. Mallard. Her sister’s voice introduces a name that the office report cannot supply."),"plea"),
      visit("voices/keyhole", keyhole, "Urgency on the landing", proof("¶17 · Right columns of Vogue and St. Louis Life", "Josephine kneels with her lips at the keyhole. Both printings give three requests to open the door, with a question about what Louise is doing just before the last one. The door is closed. The story never says it is locked.",[0,1,2]), "appeal"),
      visit("voices/answer", reply, "The words that cross back", proof("¶18 · Direct speech", "Louise asks Josephine to go away and denies making herself ill. Her answer says nothing about the self-assertion we have just heard her consider."),"answer"),
      visit("voices/window", window, "Where the quotation ends", proof("¶18 · After the closing quotation mark", "The image of drinking in life through the window follows the reply in the narrator’s voice. Josephine has no such view through the door."),"elixir"),
    ], "#843967"),
    route("The years she pictures", "¶¶13–19 · The lower inset compares an anticipated loss, two seasons, a prayer and a memory. Dashes point ahead and the loop leads back. All these thoughts occur in the chair.", [
      visit("years/hands", folded, "Grief still to come", proof("¶13 · First sentence", "Louise expects to grieve again at the sight of Brently’s folded hands and still face. She remembers the tenderness of his look. The image rests on the false report of his death."),"mourning"),
      visit("years/welcome", seat, "Arms spread in welcome", proof("¶¶13–14 · Two printings and Surface and Subtext §3.6.4.2", "She opens her arms to the years beyond that imagined sight. Without the pronoun in Vogue, she may have nobody to live for. With it in St. Louis Life, nobody would live on her behalf. The Texas A&M transcription brackets the word.",[0,1,2,4]),"word"),
      visit("years/love", whisper, "The unequal claims", proof("¶¶14–16 · Library of America p. 757", "Even a kind motive cannot excuse imposing a private will in Louise’s reckoning. She remembers sometimes loving him and often feeling otherwise. The urgency of deciding for herself outweighs the question of love.",[0,3]),"will"),
      visit("years/spring", spring, "Spring becomes a prospect", proof("¶19 · First two sentences", "Spring was already moving in the trees. Louise imagines days of spring ahead that will belong to her. Both periodicals begin the paragraph with “How”. The Society text and Library of America read “Her”.",[0,1,2,3]),"fancy"),
      visit("years/summer", summer, "Summer and beyond", proof("¶19 · Naming the days", "The thought moves on to summer and then opens to days of every kind. These are possibilities within a single thought. No season elapses in the house."),"seasons"),
      visit("years/prayer", prayer, "A quick prayer", proof("¶19 · Third sentence, Library of America p. 758", "Louise prays for length of life. The speed of the prayer makes room for the long future it asks for before she even gets up from the chair.",[0,3]),"seasons"),
      visit("years/yesterday", memory, "The same length of life", proof("¶19 · Final sentence", "Only yesterday the prospect of living long made her shudder. The narrative pauses here for a memory before Louise rises to open the door."),"yesterday"),
    ], "#855027")
  ];
  const leg = (from, to, via, mode = "land") => ({ from, to, via, mode, directed: true });
  const trace = (from, to, via) => leg(from, to, via, "air");
  const gap = (from, to, why) => ({ from, to, directed: true, break: why });
  const nearStep = t => { const [x, y] = incline(t); return [K.round(x), K.round(y - 30)]; };
  const levels = { label: "The Mallard house", description: "¶20 places Louise’s room above the foot of the stairs. The left insets compare moments in the story.",
    levels: [
      { level: 1, name: "Louise’s room", code: "I", canonical: true, yTop: top, yBottom: upper, xLeft: left, xRight: right },
      { level: 0, name: "The entrance", code: "G", canonical: true, yTop: upper, yBottom: floor, xLeft: 553, xRight: right },
    ] };
  const close = (at, dy, minZoom = 2, dx = 0) => ({ at, kind: "illustrated", major: minZoom === 1, minZoom, offset: [dx,dy] });
  return {
    ...story, id: companion, name: "What crosses the door",
    note: "The house holds the moment of the sisters’ exchange in ¶¶17–18. The red arrow follows Josephine’s plea and the green arrows follow Louise’s answer and her gaze. Curves mark sound. In the frames, compare the first embrace with the one at the stairs, follow Louise’s thoughts or see Brently arriving. The office and the imagined years share the margin below the chair. The bedroom label, room sizes, clothes, colours, stair layout and telegraph key are illustrative. The lock and latchkey are enlarged.",
    geography: { chart: "elevation", horizon: 938, cartouche: [700, 52], allEstimated: true, scale: { label: "A schematic cut through the house" } },
    scene: scene(), anchors, levels,
    places: {
      settlements: {
        [seat]: spot(anchors.chair, -319), [room]: spot(anchors.doorway, -301), [head]: spot(anchors.landing, -121, false),
        [steps]: spot(anchors.flight, -112), [end]: spot(anchors.foot, 76), [front]: spot(anchors.entrance, 75),
        [inside]: spot(anchors.inside, 75, false),
        [list]: close(anchors.list,-20), [wire]: close(anchors.wire,-45), [messenger]: close(anchors.messenger,-55),
        [hints]: close(anchors.hints,-24), [embrace]: close(anchors.embrace,13,2.3,29),
        [square]: close(anchors.square,27), [street]: close(anchors.street,17), [song]: close(anchors.song,22),
        [eaves]: close(anchors.eaves,28), [west]: close(anchors.west,-11), [cushion]: close(anchors.cushion,29,2.5),
        [gaze]: close(anchors.gaze,-24), [whisper]: close(anchors.whisper,37,2.4,50),
        [plea]: close(anchors.plea,-15), [keyhole]: close(anchors.keyhole,75),
        [reply]: close(anchors.reply,30), [window]: close(anchors.window,-25,2,26),
        [folded]: close(anchors.folded,-30), [spring]: close(anchors.spring,9,1,23),
        [summer]: close(anchors.summer,5,1,26), [prayer]: close(anchors.prayer,-30,1),
        [memory]: close(anchors.memory,-21,1), [bag]: close(anchors.bag,48),
        [returner]: close(anchors.return,-35), [conclusion]: close(anchors.conclusion,34,2.4)
      },
      titles: {
        "Louise · alone": label(224, 63, 24, "polity"), "Josephine · outside": label(1166, 63, 24, "polity"),
        "¶4 · The open window": label(208,157,19), "¶5 · The square": label(209, 445, 20), "Street cries, song and sparrows": label(209,467,17),
        "Does her sister hear?": label(611, 411, 16),
        "“free, free, free!”": label(571, 298, 23, "warning"),
        "¶17 · Josephine pleads": label(1135, 170, 17),
        "“Louise, open the door!”": label(1135, 199, 24, "warning"),
        "¶18 · Louise replies": label(1135, 239, 17),
        "“I am not making myself ill.”": label(1135, 268, 23),
        "¶20 · Together": label(1092,346,18),
        "Louise takes": label(1092,376,17), "her sister by": label(1092,396,17), "the waist": label(1092,416,17),
        "¶¶1–3 · The news": label(304,544,20,"polity"),
        "A list": label(126,655,17), "A check": label(234,655,17),
        "Richards": label(346,655,17), "The embrace": label(460,655,17),
        "¶¶13–19 · Time in the chair": label(304,708,20,"polity"),
        "She expects": label(131,804,16), "to grieve": label(131,824,16),
        "She shuddered": label(242,824,16), "She prays": label(352,824,16),
        "Richards waits": label(798,590,18),
        "¶21 · Brently returns": label(1100,811,19),
        "The report was wrong": label(1100,838,17,"warning"),
        "¶23 · The doctors speak of joy": label(1169,912,19,"warning"),
      },
      details: {
        "The latchkey": { at: [1083,742], offset: [0,32], minZoom: 1.75 },
      },
      regions: { "The sisters": [322, 112, 985, 400], "At the window": [59, 118, 582, 382],
        "The news": [57,508,490,168], "A long life": [56,676,487,179],
        "At the foot of the stairs": [549, 440, 804, 490], "The traveller": [977,580,379,350] },
    },
    passages: [
      leg(seat,room,[[581,470]]), leg(room,head,[[912,470],[1170,470]]),
      leg(head,steps,[nearStep(0.94),nearStep(0.75)]), leg(steps,end,[nearStep(0.25),nearStep(0.04)]),
      leg(front,inside,[[685,834]]), gap(inside,bag,"A detail of the same entrance appears beneath the stairs."),
      trace(bag,returner,[[1306,747],[1299,724]]),
      gap(returner,end,"The narrative turns from Brently to Richards at the foot of the stairs."),
      gap(end,conclusion,"The doctors arrive later. Their explanation stands outside the section."),
      trace(list,wire,[[162,586],[190,600]]), gap(wire,messenger,"The way from the newspaper office goes undescribed."),
      leg(messenger,hints,[[381,608],[405,596]]), trace(hints,embrace,[[440,591]]),
      gap(embrace,seat,"The story gives no floor or meeting room for Josephine’s first conversation."),
      trace(seat,square,[[381,398],[308,350]]), trace(square,street,[[191,346]]),
      trace(street,song,[[118,323]]), trace(song,eaves,[[156,235]]), trace(eaves,west,[[209,232]]),
      trace(west,cushion,[[285,264],[368,291],[437,321]]), trace(cushion,gaze,[[489,316]]),
      trace(gaze,whisper,[[503,305],[545,318]]), gap(whisper,plea,"No listener is named for Louise’s whispers."),
      trace(plea,keyhole,[[815,222],[766,272]]), trace(keyhole,reply,[[683,280],[612,260]]),
      trace(reply,window,[[414,241],[364,256]]),
      gap(folded,seat,"Louise foresees grief. Only the gesture of welcome happens in the room."),
      trace(seat,whisper,[[523,448],[535,399]]), gap(whisper,spring,"The scene stays in the chair as Louise imagines future seasons."),
      trace(spring,summer,[[474,767],[474,787]]), trace(summer,prayer,[[414,801],[387,778]]),
      trace(prayer,memory,[[307,797],[248,796],[232,780]])
    ],
    books: [{ title, sources, limits: "¶¶1–23 in the Society text. We place Louise’s room upstairs because the sisters go down to meet Richards. Only the sisters’ descent and Brently’s entry trace paths through the house. The other traces follow the telling, the senses and private thought. The insets supply no new rooms. No town, rail itinerary or clock time is given.", routes }],
  };
}

// Each step has one speaker or actor. Only the words addressed to the
// other sister bind a recipient to the keyhole. The last two reactions
// are anchored to Brently and the narrator, leaving Louise's mind closed.
function testimony() {
  const propositions = [
    ["news", "A name among the dead", "¶¶1–2", "A second telegram satisfies Richards. We cannot tell whether the messages came from independent sources."],
    ["senses", "What comes in", "¶¶4–10", "The square lies in sight. A voice can reach the room from an unknown distance. Louise feels something else approaching that she cannot yet name."],
    ["freedom", "A life of her own", "¶¶11–16, 19", "Louise can grieve for Brently and look forward to years she thinks will belong to her."],
    ["illness", "A fear of illness", "¶¶17–18", "Josephine asks to come in and fears for her sister’s health. Louise answers the fear. The narration then returns to the window."],
    ["return", "Brently comes home", "¶¶20–22", "The man listed among the dead opens the door himself. The reader learns how little he knew about the accident."],
    ["joy", "The doctors’ verdict", "¶23", "Chopin gives the doctors the last word. We never hear Louise describe that moment."],
  ].map(([key, label, locator, summary]) => ({ id: "claim-" + key, key, label, locator, summary, refs: [0] }));
  const carriers = [
    ["list", "The casualty list", "Office report", "news", "¶2", "Brently heads the list received at the newspaper office. Richards is there when the report arrives. His occupation goes unstated."],
    ["wire", "A second telegram", "Richards’s check", "news", "¶2", "Richards trusts the second message. Chopin gives neither its sender nor its wording."],
    ["telling", "Josephine’s hints", "News at home", "news", "¶¶1–3", "Heart trouble prompts caution. Josephine tells her sister the news in fragments, with Richards close by. We learn about the earlier check only after Josephine starts to tell Louise."],
    ["light", "The open window", "View and sound", "senses", "¶¶4–6, 18 · LOA pp. 756, 758", "A patch of blue draws Louise’s eye. We can place the street and the eaves more closely than the distant singer. After the sisters speak, the narrator draws attention to this same opening.",[0,3]],
    ["body", "The face and pulse", "Bodily signs", "senses", "¶¶7–11 · LOA pp. 756–757", "The cushion supports her head. Sobs, uneven breathing and a change in her eyes are described before we hear the word she repeats. The narrator can also tell us of warmth and a quickened pulse.",[0,3]],
    ["alone", "In the room", "Whisper and prayer", "freedom", "¶¶11–16, 19", "The whispered word comes before Louise spells out what being free might mean. The prayer in ¶19 turns an old dread into a wish. No listener is named for either."],
    ["thought", "Love and will", "Private reflection", "freedom", "¶¶12–16 · ¶15 in the right columns", "Louise recalls Brently’s tenderness even as she condemns imposing a will on someone else. Her question about what it mattered ends with an exclamation mark in Vogue and the Society text. St. Louis Life uses a question mark.",[0,1,2]],
    ["door", "At the keyhole", "Plea and answer", "illness", "¶¶17–18", "Josephine asks to come in. Louise tells her to go away and denies making herself ill. The two speakers are on opposite sides of a closed door. We never learn whether it is locked."],
    ["days", "A long life", "Prospect and memory", "freedom", "¶19 · First sentence, right columns · LOA p. 758", "Both periodicals begin this paragraph with “How”. The Society text and Library of America have “Her”. In §3.6.4.2 Texas A&M shows the latter in brackets and strikes through the former.",[0,1,2,3,4]],
    ["stairs", "The front door", "Narrated action", "return", "¶¶20–22", "The sisters come down together. Richards stands at the foot of the stairs. When the front door opens, a key precedes the name of the person using it."],
    ["response", "Cry and gesture", "What Brently notices", "return", "¶21 · LOA p. 758", "He has been away from the disaster and knows nothing of it. At home, surprise replaces composure when he encounters Josephine’s cry and Richards’s movement.",[0,3]],
    ["opinion", "The doctors’ words", "Cause they propose", "joy", "¶23", "The doctors name an emotion. Louise’s final thought goes unrecorded. The story leaves what the doctors heard from the others open."],
  ].map(([id, label, medium, contentKey, locator, note, refs]) => ({ id, label, medium, contentKey, ...proof(locator, note, refs) }));
  const witnesses = [
    ["richards", "Richards", "¶¶2, 20–22", "He checks the news. His later attempt to shield Louise comes too late. " + nameChange, [0, 1, 2]],
    ["josephine", "Josephine", "¶¶2, 17–21", "She brings the news, pleads at the door and cries out when Brently returns. She calls her sister by her given name for the first time in the story at the keyhole."],
    ["louise", "Louise", "¶¶3–19", "She weeps, whispers, answers her sister and imagines how she might live. The account of her inner life stops before her husband returns."],
    ["narrator", "Narrator", "¶¶7–10, 18, 20–22", "The narrator describes Louise’s gaze and the feeling she resists. Later the narrator tells us how far Brently was from the accident and how little he knew."],
    ["brently", "Brently", "¶21 · Library of America p. 758", "He is a name on a list before he is the man with the latchkey. His amazement takes in two other people’s reactions. Chopin gives him no speech.", [0,3]],
    ["doctors", "Doctors", "¶23", "A collective voice attributes Louise’s death to joy. The doctors arrive after her death and supply the last explanation."],
  ].map(([id, name, locator, note, refs]) => ({ id, name, ...proof(locator, note, refs) }));
  const action = (id, actor, kind, carrier, locator, claim, recipient, transmission = "direct", refs = [0]) =>
    ({ id, actor, kind, carrier, locator, claim, recipient, transmission, evidence: "primary", refs });
  const actions = [
    action("report", "Richards", "receive", "list", "¶2", "At the newspaper office Brently’s name heads the list of those reported dead.", undefined, "hearsay"),
    action("check", "Richards", "act", "wire", "¶2", "A second telegram convinces Richards. Its source goes unnamed."),
    action("hurry", "Richards", "act", "wire", "¶2 · LOA p. 756", "He hurries to give the news before a less considerate friend can deliver it.", undefined, "direct", [0,3]),
    action("break-news", "Josephine", "report", "telling", "¶¶1–2", "Mindful of her sister’s heart trouble, Josephine tells Louise of the reported death in fragments.", "Louise", "hearsay"),
    action("grief", "Louise", "hear", "telling", "¶3", "Louise hears the news and weeps at once in her sister’s arms."),
    action("solitude", "Louise", "act", "light", "¶¶3–4", "She leaves alone, refusing company, and sinks into the chair facing the open window."),
    action("outlook", "Louise", "act", "light", "¶5", "Treetops stir in the square in front of the house. Rain scents the air."),
    action("street", "Louise", "hear", "light", "¶5", "The peddler calls below, a singer is faint in the distance and sparrows twitter in the eaves."),
    action("sob", "Louise", "act", "body", "¶¶6–8", "A sob interrupts her stillness. Her eyes rest on a patch of blue between western clouds while thought seems suspended."),
    action("resist", "Louise", "act", "body", "¶¶9–10", "Afraid of an unnamed feeling that seems to come through her senses, she tries to resist it."),
    action("whisper", "Louise", "act", "alone", "¶11", "Louise whispers of freedom. Her eyes brighten and her pulse quickens. The story names no listener."),
    action("mourning", "Louise", "act", "thought", "¶¶12–13", "She puts aside her scruple about joy, expects more tears at the sight of Brently’s body and opens her arms to the years beyond."),
    action("will", "Louise", "act", "thought", "¶¶14–15 · LOA p. 757", "She objects to the imposition of another will. She recalls loving him sometimes and often feeling otherwise.", undefined, "direct", [0,3]),
    action("again", "Louise", "act", "thought", "¶16", "She keeps whispering. The claim now extends to both body and soul. There is still no addressee."),
    action("plea", "Josephine", "report", "door", "¶17", "Josephine begs for admission, afraid that Louise will make herself ill.", "Louise"),
    action("answer", "Louise", "report", "door", "¶18", "Louise denies making herself ill. She says nothing to Josephine about freedom.", "Josephine"),
    action("elixir", "Narrator", "report", "light", "¶18 · After the reply", "After the quotation closes, the narrator describes Louise drinking in life through the open window."),
    action("seasons", "Louise", "act", "alone", "¶19", "She imagines spring and summer, praying for the long life she dreaded yesterday."),
    action("yesterday", "Louise", "act", "days", "¶19 · Final sentence", "The memory takes us back a day to the shudder that once accompanied the thought of living long."),
    action("descent", "Narrator", "report", "stairs", "¶20", "Louise opens the door and takes Josephine by the waist. The sisters descend to Richards."),
    action("entrance", "Narrator", "report", "stairs", "¶21", "Brently enters alive with his own key. His appearance overturns the news of his death."),
    action("arrival", "Brently", "act", "response", "¶21 · LOA p. 758", "He carries his bag and umbrella calmly. He was far from the accident and did not know of it.", undefined, "direct", [0,3]),
    action("cry", "Brently", "hear", "response", "¶21 · Final sentence", "Josephine cries out. Richards tries to screen Brently from Louise’s view. Both reactions amaze Brently."),
    action("late", "Narrator", "report", "stairs", "¶22", "Richards moves too late. No words or thoughts from Louise intervene before the doctors’ verdict."),
    action("verdict", "Doctors", "report", "opinion", "¶23", "The doctors blame heart disease and joy. No final thought from Louise confirms their reading.", undefined, "hearsay"),
  ].map((a, i) => ({ ...a, order: i + 1 }));
  const attributions = [
    { id: "mistake", label: "One report checked", speaker: "Richards", carrier: "wire", status: "excluded",
      ...proof("¶¶2, 21", "Brently returns alive. The telegram had convinced Richards of a falsehood.") },
    { id: "word", label: "A change in print", speaker: "The two printings", carrier: "alone", status: "attested",
      ...proof("¶14 · right columns", pronoun, [0, 1, 2]) },
    { id: "appeal", label: "Three requests", speaker: "Josephine", carrier: "door", status: "attested",
      ...proof("¶17 · right columns", "In both printings Josephine asks three times for the door to open. Twice she calls Louise by name.", [0,1,2]) },
    { id: "reply", label: "What Josephine hears", speaker: "Louise", carrier: "door", status: "attested",
      ...proof("¶¶16–19", "Louise answers the plea. Whether Josephine heard the earlier whispers remains open.") },
    { id: "fancy", label: "A marked word", speaker: "Texas A&M transcription", carrier: "days", status: "attested",
      ...proof("¶19 · §3.6.4.2", "Both periodicals print “How”. The transcription strikes it out and brackets “Her”.", [1,2,4]) },
    { id: "last", label: "Whose joy?", speaker: "Doctors", carrier: "opinion", status: "inferred",
      ...proof("¶¶12, 23", "Louise’s earlier joy concerned her freedom. The doctors give joy a second, fatal meaning.") },
  ];
  const stepOf = id => actions.findIndex(a => a.id === id);
  const dynamic = {
    defaultMode: "all", clickAction: "trace",
    modes: [{ id: "all", label: "All accounts" }, { id: "firsthand-only", label: "Direct acts" },
      { id: "disputed-highlight", label: "Reported claims" }],
    lenses: [{ id: "all", label: "Everyone" }, ...witnesses.map(({ id, name }) => ({ id, label: name, group: "Voices" })),
      ...carriers.map(({ id, label }) => ({ id, label, group: "Accounts" }))],
    scrubber: { kind: "stage", label: "In story order", min: 0, max: actions.length - 1,
      step: 1, playable: true, nullable: true, nullLabel: "The whole story",
      stops: actions.map(({ id, locator, claim, actor }, value) => ({ id, value, label: locator + " · " + actor, detail: claim })) },
    presets: [
      { id: "through-door", label: "What crosses the door", lens: "josephine", step: stepOf("answer"),
        note: "Look for Josephine’s name beside the whispered words. Only the reply addresses her." },
      { id: "at-home", label: "The report fails", focusId: "entrance", step: stepOf("entrance"),
        note: "Brently enters alive, overturning the report of his death." },
      { id: "two-claims", label: "Two explanations", mode: "disputed-highlight",
        note: "The first report proves false. The last explanation has no word from Louise to confirm it." },
      { id: "at-window", label: "Hearing the square", lens: "light", step: stepOf("elixir"),
        note: "Compare the sounds that reach the chair with what the narrator says after Louise answers Josephine." },
      { id: "look-back", label: "Yesterday’s shudder", focusId: "days", step: stepOf("yesterday"),
        note: "A single paragraph holds the prospect of many seasons and a glance back at yesterday’s dread." },
      { id: "surprise", label: "Whose surprise?", lens: "brently", step: stepOf("cry"),
        note: "The returning traveller is startled by a cry and a gesture. Louise’s response goes undescribed." },
    ],
  };
  return {
    ...story, id: companion + "-testimony", name: "Who hears Louise?",
    note: "Trace Josephine’s name to the keyhole. Louise answers her, but the whisper of freedom has no named listener. Solid links follow direct acts and speech. Open arrows point to addressees. Question marks flag the death report and the doctors’ explanation of Louise’s death. Each numbered step follows a passage, with no time assigned.",
    geography: { chart: "diagram", archetype: "testimony",
      kicker: "Kate Chopin · The Story of an Hour", edition: "Society text · ¶¶1–23",
      subtitle: "An answer about illness, whispers of freedom",
      spec: { work: title, title: "Who hears Louise?", propositions, carriers, witnesses, actions, attributions,
        colophon: "Choose Josephine to follow her part in the story. Question marks flag the reported death and the doctors’ explanation." },
      dynamic,
    },
    books: [{ title, sources, routes: [],
      limits: "¶¶1–23 use the Society numbering. LOA denotes the Library of America text on pp. 756–758. The two right columns agree on the plea at ¶17 and the opening word of ¶19. They differ at ¶¶14, 15 and 22. The Texas A&M transcription records the changes on a marked clipping. The comparison leaves responsibility for the revisions open." }],
  };
}


function write(view, dir) {
  const { spec } = writeSheet(dir, view);
  if (view.anchors) {
    // The kit checks numeric points. Keep the named vertices in the portable files.
    const map = JSON.parse(fs.readFileSync(spec, "utf8"));
    const keys = new Map(Object.entries(view.anchors).map(([key, at]) => [at, key]));
    writeJSON(path.join(dir, "levels.json"), view.levels);
    writeJSON(path.join(dir, map.places), JSON.parse(JSON.stringify(view.places, (_, v) => keys.get(v) ?? v)));
    writeJSON(spec, { ...map, levels: "levels.json", anchors: view.anchors });
  }
  const { bytes, limit } = weigh(spec);
  if (bytes >= limit) throw Error(view.id + " over budget");
  console.log(view.id, bytes, "bytes");
}

if (require.main === module) {
  for (const view of [cutaway(), testimony()]) {
    const dir = process.argv[2] || path.resolve(__dirname, "../../data", view.id);
    if (path.basename(dir) === view.id) write(view, dir);
  }
}
