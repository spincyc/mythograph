// node tools/generators/jataka-tales.js [data/jataka-tales[-pond]]
// Line numbers include the header and blanks of Gutenberg 51880, plain text.
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const K = require("../kit/shapes");
const F = require("../kit/figures");
const { writeSheet, writeJSON, weigh } = require("../kit/write");

const group = "jataka-tales";
const title = "Jātaka Tales";
const sources = ["https://www.gutenberg.org/cache/epub/51880/pg51880.txt"];
const shared = { title, companion: group, sources, author: "Buddhist birth story tradition",
  category: "Classical & mythic", preview: [0, 0, 1400, 960] };
const edition = "T. W. Rhys Davids, volume I (1880), translated from V. Fausböll’s Pāli edition. Lines count from the Gutenberg header.";
const closing = { 1: "7894–7897", 2: "8058–8062", 3: "8204–8206", 20: "10548–10553" };
const where = (tale, lines) => "No. " + tale + " · L" + lines;
const witness = (id, name, tale, lines, note) => ({ id, name, locator: where(tale, lines), note, refs: [0], books: [title] });

function board() {
  const spec = [];
  const put = (...marks) => spec.push(...marks);
  const words = (x, y, text, size, style = "label", tint) => put({ mark: "text", at: [x,y], text, size, style, tint });
  const rule = (points, tint, weight = 1) => put({ mark: "rule", points, weight, tint });
  const card = (box, title, size, citation, more) => put({ mark: "card", box, title, shape: "plain", size, ...citation, ...more });
  const arc = (from, to, via, tint, citation, more) => put({ mark: "link", from, to, via: [via],
    bend: "arc", arrow: "end", line: "solid", weight: 2, tint, ...citation, ...more });
  const identity = (tale, from, to, via, name, note, more) => arc(from, to, via, "teal",
    witness(from + "-return", name, tale, closing[tale], note), more);

  // The opening contrast. Each tale has its own listener, even where the
  // translation calls back to the preceding sermon.
  put({ mark: "band", box: [45, 192, 642, 407], tint: "teal" },
    { mark: "band", box: [713, 192, 642, 407], tint: "gold" });
  words(896, 78, "Which monk hears about his own past?", 39, "title");
  words(896, 116, "Read from the earlier role to the name the Teacher gives at the close.", 22, "caption");
  put({ mark: "key", at: [500,146], columns: 3, width: 273, size: 18, items: [
    { text: "A former birth", line: "solid", arrow: true, tint: "teal" },
    { text: "A warning", line: "dotted", tint: "red" },
    { text: "The carts’ path", line: "dashed", arrow: true, tint: "ink" },
  ] });

  words(366, 231, "No. 2 · The sandy road", 26, "heading", "teal");
  card([70, 274, 170, 62], "Yesterday’s camp", 22,
    witness("camp", "Yesterday’s camp", 2, "7999–8003", "The leader reckons on one more night in the sand. He orders the wood and water thrown away."),
    { text: "No water left" });
  card([492, 274, 170, 62], "The night road", 22,
    witness("road", "The night road", 2, "8003–8011", "The pilot steers by the stars until he falls asleep. The oxen take the road back."),
    { text: "The pilot sleeps" });
  arc("camp", "road", [366,254], "ink", witness("out", "The carts leave", 2, "7999–8005",
    "The wagons set out after supper. The pilot lies on cushions on the first cart."), { line: "dashed" });
  arc("road", "camp", [366,356], "ink", witness("back", "Back at daylight", 2, "8005–8015",
    "The pilot sees the stars again near dawn. The men recognise the camp and crawl under the carts in despair."), { line: "dashed" });
  // A small ox cart within the two arms of the road.
  const cart = F.cart(395, 323, { draw: "ox", flip: true, scale: 2.65 });
  const points = pts => pts.map(p => p.map(K.round));
  for (const part of cart.structures) put({ mark: "shape", points: points(part.points), fill: part.kind === "scaffold" ? "paper" : "gold", tint: "ink" });
  for (const part of cart.lines) rule(points(part.points), "ink", 1.25);

  card([73,382,212,86], "The page", 36, witness("page", "The page with the hammer", 2, "8030–8042",
    "The diggers give up at the stone. The page strikes it with an iron hammer. Water rises and the travellers eat, mark the well with a flag and set out for market."),
    { shape: "round", tint: "teal", weight: 3.2, text: "Breaks the rock" });
  card([434,382,222,86], "The monk", 36, witness("monk", "The monk at Jetavana", 2, "7917–7931, 8054–8062",
    "After three months in the forest he gives up and returns to Jetavana. The Teacher shows him a birth in which he persisted after everyone else despaired."),
    { shape: "round", tint: "teal", weight: 3.2, text: "Gives up in the forest" });
  identity(2, "page", "monk", [360,400], "The listener’s own birth",
    "The Teacher recognises the monk in the page. The leader heard the water, but the monk in his earlier life set it free.",
    { weight: 5, label: "was", size: 23, side: "below" });

  words(1034, 231, "No. 3 · The gold dish", 26, "heading", "gold");
  card([738,269,195,70], "Andhapura", 23, witness("streets", "The divided streets", 3, "8093–8100, 8124–8132",
    "Two dealers cross the Tēla-vāha and divide the streets. Once one has left a street, the other may enter it."),
    { text: "Two dealers call in turn" });
  card([1135,269,195,70], "The river", 23, witness("fare", "The last eight pennies", 3, "8152–8166, 8176–8182",
    "The fair dealer pays the boatman his last eight pennies. His rival runs to the river too late to stop the boat."),
    { text: "Only one gets aboard" });
  put({ mark: "shape", at: [1034,301], tint: "gold", fill: "gold", weight: 2.5,
    path: "M-75 -12 Q-58 22 -22 29 L-22 35 L22 35 L22 29 Q58 22 75 -12 Z",
    ...witness("dish", "The price of the dish", 3, "8124–8128, 8142–8155",
      "A scratch tells the first dealer that the dish is gold. He pretends it is worthless. His rival tells the owners how much it is worth and offers what he has.") },
    { mark: "shape", at: [1034,289], path: "M-75 0 C-74 -24 74 -24 75 0 C74 24 -74 24 -75 0 Z M-59 0 C-58 -15 58 -15 59 0 C58 15 -58 15 -59 0 Z",
      tint: "gold", fill: "paper", weight: 2 });
  rule([[986,309],[1006,318],[1034,322],[1062,318],[1082,309]], "gold", 1.8);
  card([737,390,236,70], "The losing dealer", 26, witness("loser", "The disappointed dealer", 3, "8124–8128, 8160–8186",
    "He tries to cheat the family and returns for the dish. His grief at losing it turns to hatred of his rival."),
    { shape: "round", tint: "gold", text: "Regrets his loss" });
  card([1110,370,224,65], "The monk", 27, witness("listener", "The monk at Sāvatthi", 3, "8077–8089, 8194–8206",
    "The Teacher warns that he too may live to regret a lost chance. The monk attains Nirvāna. The ending gives him no earlier role."),
    { shape: "round", tint: "red", line: "dotted", weight: 2.4, text: "Hears a warning" });
  arc("loser", "listener", [1040,384], "red", witness("warning", "A comparison of regrets", 3, "8081–8089, 8194–8197",
    "The warning concerns how the monk might feel if he gives up. The dealer actually does return to pursue the bargain."),
    { arrow: "none", weight: 2.4, line: "dotted", label: "like", size: 23, side: "below" });
  card([1110,458,224,49], "Devadatta", 26, witness("rival", "Devadatta at the river", 3, "8184–8186, 8204–8206",
    "The tale traces Devadatta’s hatred to this encounter. He is the man who loses the dish."), { shape: "round", tint: "teal" });
  identity(3, "loser", "rival", [1030,478], "The disappointed dealer’s name",
    "The Teacher assigns the losing dealer to Devadatta. The warning leaves the listener’s identity open.", { weight: 3.5 });

  // Each bracket holds a company together. A group is one named claim,
  // independent of the identification of its merchant, leader or king.
  function pair(tale, x, y, id, role, target, lines, action, ending, collective = false) {
    const right = id + "-now", size = collective ? 20 : 23;
    card([x-299,y-20,218,40], role, size, witness(id, tale + " · " + role, tale, lines, action));
    card([x+81,y-20,218,40], target, size, witness(right, tale + " · " + target, tale, closing[tale], ending));
    if (collective) for (const side of [-1, 1]) {
      const a = x + 303 * side;
      rule([[a-10*side,y-19],[a,y-19],[a,y+19],[a-10*side,y+19]], "teal", 1.8);
    }
    identity(tale, id, right, [x,y-6], tale + " · " + role + " and " + target,
      ending, { weight: collective ? 1.5 : 2.2 });
  }
  pair(2, 366, 509, "leader", "Caravan leader", "Teacher", "8017–8032",
    "Grass suggests water. He puts his ear to the rock, hears water and calls the page.",
    "The Teacher takes the part of the man who heard the water.");
  pair(2, 366, 563, "men", "Other men", "Buddha’s attendants", "8012–8024, 8034–8042",
    "The men recognise yesterday’s camp. Their digging stops at rock.",
    "The Teacher identifies the remaining men together as the Buddha’s attendants.", true);
  pair(3, 1034, 557, "fair", "Fair dealer", "Teacher", "8142–8158",
    "He discloses the dish’s worth and leaves with it. Eight pennies secure his passage.",
    "The Teacher names himself as the dealer who gave the family a fair account of the gold.");

  rule([[52,622],[1348,622]], "gold", 1.6);
  rule([[700,642],[700,914]], "gold");
  card([67,638,598,70], "No. 1 · Two caravans", 28, witness("friends", "Friends at Jetavana", 1, "7502–7518, 7649–7665",
    "Anātha Piṇḍika brings his friends to Jetavana. The earlier story starts with two merchants in Benares who need the same scarce supplies."),
    { text: "A merchant brings his friends to Jetavana" });
  pair(1,366,746,"foolish","First merchant","Devadatta","7756–7769",
    "He believes a demon and has the water pots broken.", "The Teacher names Devadatta as the merchant who pours away the water.");
  pair(1,366,793,"first","First caravan","Devadatta’s followers","7756–7769",
    "At night the demons kill the thirsty travellers and their oxen.", "The first merchant’s men return together as Devadatta’s followers.", true);
  pair(1,366,853,"wise","Second merchant","Teacher","7772–7796",
    "He keeps his water until he can see a fresh supply. The stranger casts no shadow.", "Here the Teacher takes the role of the merchant who keeps his water.");
  pair(1,366,900,"second","Second caravan","Buddha’s attendants","7855–7867",
    "The party finds the abandoned carts, reaches market and returns home.", "The second merchant’s men are the Buddha’s attendants.", true);

  card([735,638,598,70], "No. 20 · The hollow canes", 28, witness("canes", "A question at the lake", 20, "10420–10433",
    "The monks want needle cases. The canes they receive are hollow, and the Teacher credits an order he gave long ago."),
    { text: "Monks ask why the stems are hollow" });
  pair(20,1034,749,"king","Monkey king","Teacher","10459–10463, 10510–10521",
    "The king sees tracks going down to the water and none coming back. He commands the canes there to become hollow.",
    "The Teacher identifies himself as the king who gave the command.");
  pair(20,1034,803,"troop","Monkey troop","Buddha’s retinue","10536–10544",
    "The troop drinks through canes while seated on the bank. The monkeys then return to the forest.",
    "The closing words gather the eighty thousand monkeys into the Buddha’s retinue.", true);
  pair(20,1034,857,"demon","Water demon","Devadatta","10465–10479, 10542–10544",
    "The demon claims all who enter the water. The monkeys stay out of reach.",
    "The Teacher identifies the demon as Devadatta.");
  words(1034, 915, "Brackets keep each company together.", 19, "caption");

  return { id: group, name: "A former life or a warning?", geography: { chart: "diagram", archetype: "board",
    cartouche: [247,106], subtitle: "Four endings in Rhys Davids’s first volume", spec },
    note: "Follow the heavy arc from the page to the monk. Across the fold, the losing dealer has two connections. The dots compare his regret with a listener’s possible regret. The solid arc names Devadatta. Brackets mark the four groups identified alongside individuals. The cart and dish are schematic.",
    books: [{ title, sources, routes: [], limits: edition + " The four endings give the Teacher’s identifications within these stories. Their arrangement implies no order of births." }] };
}

function publish(sheet) {
  const dir = process.argv[2] || path.resolve(__dirname, "../../data", sheet.id);
  if (path.basename(dir) !== sheet.id) return;
  const { spec } = writeSheet(dir, { ...shared, ...sheet });
  if (sheet.anchors) {
    // writeSheet checks numerical points first. Retain the shared names in print.
    const { anchors, places } = sheet;
    writeJSON(spec, { ...JSON.parse(fs.readFileSync(spec)), anchors });
    const settlements = Object.fromEntries(Object.entries(places.settlements).map(([name, spot]) => {
      const key = Object.keys(anchors).find(k => anchors[k] === spot.at);
      assert.ok(key, name);
      return [name, { ...spot, at: key }];
    }));
    writeJSON(path.join(dir, "places.json"), { ...places, settlements });
  }
  const { bytes, limit } = weigh(spec);
  assert.ok(bytes < limit, sheet.id);
  console.log(sheet.id, bytes, limit);
}

publish(board());

// No. 20 in section. The cane starts at the lips. The grip and the arrows
// are measured on the same segment so they stay on it on either bank.
const { shape, line, ring, ribbon, place, times, smooth, box } = K;
const oval = (x,y,w,h,t,kind = "interior") => shape(ring(x,y,w,h,22), kind, t);
const soft = (p,t,kind = "interior") => shape(smooth(p,10,true), kind, t);
const limb = (p,w,end,t,kind = "masonry") => shape(ribbon(smooth(p,9), w, end), kind, t);
const on = ([x,y],[a,b],f) => [x + (a-x)*f, y + (b-y)*f];
const gold = "#d0a455", pale = "#f1d4a0", brown = "#85513c", dark = "#372e29", green = "#73854f";

function cane(start, end, width) {
  const here = f => on(start,end,f);
  return K.group(
    shape(ribbon([start,end],width), "metal", gold),
    shape(ribbon([start,end],width*0.46), "interior", "#b7e6db"),
    [0.42,0.61,0.8].map(f => shape(K.arrow([here(f+0.08),here(f+0.04),here(f)],
      { tail: 3, neck: 4, head: width*0.8, length: 10 }), "roof", "#215569")));
}
function drinker(x, y, scale, flip, tip, fur) {
  const lip = [67,-123];
  const end = [(tip[0]-x)*(flip ? -1 : 1)/scale,(tip[1]-y)/scale];
  const grip = on(lip,end,0.19);
  const shadow = K.shade(fur,0.78);
  const eye = [44,-148];
  return place(K.group(
    limb([[-25,-16],[-78,-6],[-118,-31],[-138,-87],[-168,-118],[-195,-109],[-203,-80],[-183,-61],[-166,-77]],14,6,fur),
    limb([[4,-30],[49,-58],[76,-12]],27,13,shadow),
    oval(81,-9,20,7,pale),
    soft([[-42,-23],[-34,-73],[-1,-124],[24,-133],[42,-107],[32,-67],[31,-33],[13,-12],[-17,-6]],fur,"masonry"),
    soft([[-2,-59],[14,-94],[29,-109],[42,-92],[32,-62],[32,-38],[20,-25],[-4,-28]],pale),
    // Folded legs and a heel beneath the knee.
    oval(-13,-30,33,29,fur,"masonry"),
    limb([[-15,-24],[14,-47],[36,-51],[46,-28],[35,-9]],24,15,fur),
    oval(46,-7,22,7,pale),
    times(4,i => line([[51+i*4,-9],[54+i*4,-4]],0.9)),
    // A rounded brow, ear, muzzle and an eye in profile.
    oval(18,-146,38,37,fur,"masonry"),
    soft([[-13,-167],[-16,-187],[0,-178],[16,-192],[22,-182],[34,-184],[47,-172],[29,-175],[9,-170]],shadow),
    soft([[12,-159],[31,-155],[46,-167],[55,-147],[69,-136],[67,-123],[53,-115],[31,-121],[16,-136]],pale),
    oval(-8,-143,14,17,pale), oval(-8,-143,8,10,brown,"roof"),
    line([[30,-158],[41,-161],[50,-157]],2),
    oval(...eye,5,6,dark,"roof"), line([[42,-150],[44,-147]],2.6),
    oval(63,-136,5,3,dark,"roof"),
    line([[48,-127],[55,-124],lip],1.8),
    cane(lip,end,15),
    limb([[6,-105],[12,-74],[24,-57],[50,-55],grip],20,12,fur),
    oval(...grip,11,12,pale), times(3, i => line([[grip[0]-3+i*3,grip[1]-6],[grip[0]+3+i*3,grip[1]+3]],1.2)),
    times(5,i => line([[-24+i*4,-64-i*6],[-20+i*4,-67-i*6]],0.8,"wall",1.6))
  ),x,y,{ scale, flip });
}

function demon() {
  const blue = "#437492", red = "#ba533b", bone = "#f3e1bc";
  function side(flip) {
    return place(K.group(
      limb([[29,9],[56,36],[78,24],[83,-20]],23,13,blue,"metal"),
      oval(83,-28,11,14,red,"roof"),
      [[70,-43],[79,-56],[90,-56],[100,-46]].map(([x,y],i) =>
        limb([[76+i*5,-35],[x,-42],[x+i*2-5,y]],6,2.5,red,"roof")),
      limb([[27,81],[47,111],[38,151]],27,16,blue,"metal"),
      oval(46,153,20,9,red,"roof"),
      times(3,i => line([[52+i*4,150],[55+i*4,155]],1.4)),
      soft([[35,-39],[62,-62],[52,-31],[32,-17]],bone),
      line([[42,-38],[52,-48],[47,-35]],1.5)
    ),0,0,{ flip });
  }
  const face = flip => place(K.group(
    oval(18,-42,11,9,"#fff9df"), oval(16,-41,4,5,dark,"roof"),
    line([[15,-42],[17,-39]],3.6), line([[6,-49],[16,-57],[33,-59]],3.5),
    shape([[22,-16],[29,-31],[32,-14]],"interior",bone)
  ),0,0,{flip});
  return place(K.group(
    side(false),side(true),
    oval(0,54,51,65,blue,"metal"), oval(0,58,39,48,"#619bb6","metal"),
    line(K.arc(0,76,8,5,-5,169),1.7),
    shape([[-39,-26],[-52,-67],[-36,-59],[-42,-87],[-18,-73],[-28,-100],[-5,-82],[9,-109],
      [14,-80],[37,-97],[31,-69],[53,-84],[41,-48],[46,-26]],"roof",dark),
    soft([[-40,-50],[-32,-69],[0,-62],[32,-69],[40,-50],[37,-18],[15,5],[-15,5],[-37,-18]],bone,"masonry"),
    line([[-3,-40],[-9,-31],[0,-28],[9,-31],[3,-40]],1.5),
    soft([[-31,-20],[0,-15],[31,-20],[10,-4],[-12,-4]],red,"roof"),
    face(false),face(true)
  ),700,533,{scale:1.11});
}

// Foliage is scenery. Neither the number nor the species of trees is known.
function forest(flip) {
  const rnd = K.dice(flip ? 23 : 44);
  const tree = K.group(
    times(4,i => F.tree(85+i*67,455,{ h:rnd(125,235), seed: 12+i, tint: "#9fab80" })),
    limb([[104,459],[137,357],[115,243],[138,111],[122,73]],71,34,"#845c40"),
    limb([[101,279],[163,205],[253,143],[323,53]],25,11,"#956944"),
    limb([[120,230],[84,196],[34,105]],25,9,"#986d48"),
    [[111,313],[128,399],[130,219]].map(([x,y]) =>
      limb([[x,y],[x+10,y-53],[x+2,y-74]],4,1,"#5a402d")),
    times(7,i => F.tree(92+i*57, i%2 ? 136 : 163,{ kind:"bush", h:rnd(75,104),seed:8+i,tint:i%2?"#6c845c":"#879762" })),
    times(5,i => F.tree(105+i*71,109,{ kind:"bush", h:rnd(65,84),seed:3+i,tint:"#a4ae75" })),
    times(7,i => {
      const a = 38+i*18, b = rnd(195,326);
      return limb([[a,457],[a+12,379],[a-6,b]],8,5,green);
    }),
    times(12,i => {
      const a = 49+i*12;
      return soft([[a,400],[a-22,350],[a-24,rnd(318,343)],[a+3,364]],i%2?green:"#9daa66");
    }));
  return place(tree,flip?1400:0,0,{ flip });
}

function margin() {
  const tracks = times(5,i => place(K.group(
    soft([[-23,0],[-15,-9],[-4,-8],[13,-13],[19,-5],[12,10],[-5,6],[-16,7]],brown,"roof"),
    times(4,j => oval(21-Math.abs(j-1)*1.4,-10+6*j,3.7-j*0.3,2.5,brown,"roof"))
  ),115+74*i,670+(i%2?20:-20),{turn:i%2?8:-8}));
  return K.group(
    [267,1133].map(x => [
      shape(box(x-222,554,444,240),"cutaway","#eee1ba"),
      line([...box(x-216,560,432,228),[x-216,560]],0.8),
      line([[x-140,611],[x+140,611]],1)]),
    tracks,
    // An enlarged length of cane. The open bore continues through each joint.
    shape(box(963,648,340,50),"masonry","#b59a4a"),
    times(4,i=>shape(box(995+i*84,644,14,58),"metal","#849551")),
    shape(box(963,659,340,28),"interior","#bedad7"),
    times(4,i=>shape(K.arrow([[1040+81*i,673],[1011+81*i,673],[983+81*i,673]],
      { tail:3,neck:4,head:14,length:13 }),"roof","#2e6a7a"))
  );
}

function pond() {
  const seat = 459, pool = 550;
  const left = [[16,424],[90,432],[210,452],[295,seat],[486,seat],[495,470],[528,510],
    [550,pool],[581,665],[630,746],[700,764]];
  const bank = [...left, ...left.slice(0,-1).reverse().map(([x,y]) => [1400-x,y])];
  const anchors = { forest: [90,417], bank: [471,454] };
  const grove = "Forest", shore = "Dry bank";
  const visits = [
    ["leave", grove, "An unfamiliar pool", "10437–10452",
      "The monkey king has taught the troop to consult him before trying unfamiliar water. The thirsty monkeys come upon a new pond.", "king"],
    ["drink", shore, "A drink from the bank", "10459–10479, 10510–10521, 10536–10540",
      "Footprints point only into the pond. The king makes the canes hollow and the seated troop drinks with him. Only the canes reach into the water.", "troop"],
    ["home", grove, "All return", "10542–10553",
      "The demon misses every monkey. The king and his followers return to the forest. The Teacher identifies the troop as the Buddha’s retinue.", "troop-return"],
  ].map(([id,place,label,lines,note,item]) => ({ id: "troop/" + id, place, label, note,
    locator: where(20,lines), refs: [0], links: [{ label: "Who was whom?", hash: "#" + group + "?item=" + item }] }));
  const scene = K.group(
    forest(false),forest(true),
    K.water(526,pool,348,226,{ tint:"#73adba", swell:2 }),
    K.ground(bank,824,{ tint:"#b79669", hatch:null }),
    K.ground(bank.map(([x,y])=>[x,y+16]),824,{ tint:"#d8bc8b", kind:"interior", hatch:null }),
    K.hachures(bank,{ length:12, gap:14, weight:0.8 }),
    demon(),
    drinker(375,seat,1.28,false,[618,631],"#b57338"),
    drinker(1015,seat,1.03,true,[782,631],"#8a583a"),
    margin(),line([[42,842],[1358,842]],1.2)
  );
  return {
    id: group + "-pond", name: "Out of the demon’s reach", scene, anchors,
    geography: { chart: "elevation", horizon: 956, allEstimated: true, cartouche: [700,90],
      scale: { label: "No. 20 · The pond in section" } },
    note: "Monks looking for needle cases ask why their Naḷa canes are hollow. The Teacher tells them about his command as monkey king. Follow the water up the stems. The demon claims whoever enters the pool, but all the drinkers stay on the bank. The two figures stand for the king and his troop. The cut through the pond, the poses and the prints are schematic.",
    places: {
      settlements: {
        [grove]: { at: anchors.forest, kind:"illustrated", major:true, offset:[0,70] },
        [shore]: { at: anchors.bank, kind:"illustrated", major:true, offset:[-26,52] },
      },
      titles: {
        "How can the troop drink?": [700,219,0,32,"chamber"],
        "The water comes to them.": [700,263,0,23,"region"],
        "Monkey king": [409,193,0,18,"polity"],
        "One of the troop": [1006,219,0,17,"polity"],
        "Water demon": [700,742,0,18,"warning"],
        "What the king sees": [267,595,0,21,"polity"],
        "Tracks lead into the pond.": [267,737,0,23,"chamber"],
        "None lead out.": [267,769,0,21,"warning"],
        "The hollow cane": [1133,595,0,21,"polity"],
        "At the king’s command": [1133,737,0,23,"chamber"],
        "the stem opens all the way.": [1133,769,0,21,"chamber"],
        "All return safely to the forest.": [700,891,0,28,"chamber"],
        "Rhys Davids · No. 20 · pp. 233–236": [700,929,0,17,"region"],
      },
      details: {
        "A Naḷa cane": { at:[567,520], minZoom:1.8, offset:[-31,9] },
        "The demon’s claim": { at:[700,619], minZoom:2.1, offset:[0,18] },
      },
    },
    passages: [{ from:grove, to:shore, mode:"land", via:[[156,425],[243,443],[332,452]] }],
    books: [{ title, sources, limits: edition + " No. 20 explains the hollow stems at this pond as a miracle. The direction of the footprints is given. The tale leaves the makers of the prints, the depth and the shape of the bank unspecified.",
      routes: [{ name:"The monkey troop", major:true, refs:[0], stops:visits.map(v=>v.place), visits,
        note:"No. 20 · L10437–10463 and 10536–10544. The monkeys stop at the edge and drink through canes. The path to the forest is schematic." }] }],
  };
}

publish(pond());
