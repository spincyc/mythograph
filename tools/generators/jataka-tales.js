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
const selection = [1, 2, 3, 20];
const sources = ["https://www.gutenberg.org/cache/epub/51880/pg51880.txt",
  ...selection.map(n => "https://ancient-buddhist-texts.net/English-Texts/Jataka/" + String(n).padStart(3, "0") + ".htm")];
const refs = n => [0, 1 + selection.indexOf(n)];
const shared = { title, companion: group, sources, author: "Buddhist birth story tradition",
  category: "Classical & mythic", preview: [0, 0, 1400, 960] };
const edition = "T. W. Rhys Davids, volume I (1880), translated from V. Fausböll’s Pāli edition. Line numbers count from the Gutenberg header, including blanks. Each tale also links to Ānandajoti Bhikkhu’s revised translation at Ancient Buddhist Texts for comparison.";
const closing = { 1: "7894–7897", 2: "8058–8062", 3: "8204–8206", 20: "10548–10553" };
const where = (tale, lines) => "No. " + tale + " · L" + lines;
const witness = (id, name, tale, lines, note) => ({ id, name, locator: where(tale, lines), note, refs: refs(tale), books: [title] });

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
    witness("camp", "Yesterday’s camp", 2, "7999–8003", "The leader expects to cross the last stretch of sand in a single night. He orders the wood and water thrown away."),
    { text: "No water left" });
  card([492, 274, 170, 62], "The night road", 22,
    witness("road", "The night road", 2, "8003–8011", "The pilot steers by the stars until he falls asleep. The oxen take the road back."),
    { text: "The pilot sleeps" });
  arc("camp", "road", [366,254], "ink", witness("out", "The carts leave", 2, "7986–7997, 7999–8005",
    "The pilot lies on cushions on the first cart. Rhys Davids gives the desert a width of twenty leagues, yet the carts have already covered fifty-nine. The revised translation gives sixty for the width."), { line: "dashed" });
  arc("road", "camp", [366,356], "ink", witness("back", "Back at daylight", 2, "8005–8015",
    "The pilot sees the stars again near dawn. The men recognise the camp and crawl under the carts in despair."), { line: "dashed" });
  // A small ox cart within the two arms of the road.
  const cart = F.cart(395, 323, { draw: "ox", flip: true, scale: 2.65 });
  const points = pts => pts.map(p => p.map(K.round));
  for (const part of cart.structures) put({ mark: "shape", points: points(part.points), fill: part.kind === "scaffold" ? "paper" : "gold", tint: "ink" });
  for (const part of cart.lines) rule(points(part.points), "ink", 1.25);

  card([73,382,212,86], "The page", 36, witness("page", "The page with the hammer", 2, "8022–8042",
    "The diggers give up at the stone. The page strikes it with an iron hammer. Water rises and the travellers eat, mark the well with a flag and set out for market."),
    { shape: "round", tint: "teal", weight: 3.2, text: "Breaks the rock" });
  card([434,382,222,86], "The monk", 36, witness("monk", "The monk at Jetavana", 2, "7917–7931, 7940–7974, 8054–8062",
    "After three months in the forest he gives up and returns to Jetavana. Before telling the story, the Teacher says that once this monk saved five hundred carts. The news restores his resolve. His companions want to know how he did it."),
    { shape: "round", tint: "teal", weight: 3.2, text: "Gives up in the forest" });
  identity(2, "page", "monk", [360,400], "The listener’s own birth",
    "The Teacher names the page first. The brother who gave up in the forest once kept going when everyone around him had stopped digging.",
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
    ...witness("dish", "The price of the dish", 3, "8102–8118, 8124–8128, 8132–8155",
      "The girl wants an ornament in exchange for the dirty dish. A needle scratch reveals gold to the first dealer. He calls it worth less than half a penny. The second values it at a hundred thousand.") },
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
    "The verse compares remorse. The editorial note to Ja 3 at Ancient Buddhist Texts questions how well the moral fits. The dealer comes back to pursue the bargain he lost through greed."),
    { arrow: "none", weight: 2.4, line: "dotted", label: "like", size: 23, side: "below" });
  card([1110,458,224,49], "Devadatta", 26, witness("rival", "Devadatta at the river", 3, "8184–8186, 8204–8206",
    "The tale traces Devadatta’s hatred to this encounter. He is the man who loses the dish."), { shape: "round", tint: "teal" });
  identity(3, "loser", "rival", [1030,478], "The disappointed dealer’s name",
    "The Teacher assigns the losing dealer to Devadatta. The warning leaves the listener’s identity open.", { weight: 3.5 });

  // Each bracket holds a company together. A group is one named claim,
  // independent of the identification of its merchant, leader or king.
  function pair(tale, x, y, id, role, target, lines, action, ending, connection, collective = false) {
    const right = id + "-now", size = collective ? 20 : 23;
    card([x-299,y-20,218,40], role, size, witness(id, tale + " · " + role, tale, lines, action));
    card([x+81,y-20,218,40], target, size, witness(right, tale + " · " + target, tale, closing[tale], ending));
    if (collective) for (const side of [-1, 1]) {
      const a = x + 303 * side;
      rule([[a-10*side,y-19],[a,y-19],[a,y+19],[a-10*side,y+19]], "teal", 1.8);
    }
    identity(tale, id, right, [x,y-6], tale + " · " + role + " and " + target,
      connection, { weight: collective ? 1.5 : 2.2 });
  }
  pair(2, 366, 509, "leader", "Caravan leader", "Teacher", "8017–8032",
    "Grass suggests water. He puts his ear to the rock, hears water and calls the page.",
    "The Teacher takes the part of the man who heard the water.",
    "The leader comes last in the list. The Teacher gives the saving blow to the listener’s former self.");
  pair(2, 366, 563, "men", "Other men", "Buddha’s attendants", "8012–8024, 8034–8042",
    "The men recognise yesterday’s camp. Their digging stops at rock.",
    "The Teacher identifies the remaining men together as the Buddha’s attendants.",
    "The formula sets the page apart before grouping the rest of the caravan. The pilot receives no separate identification.", true);
  pair(3, 1034, 557, "fair", "Fair dealer", "Teacher", "8142–8158",
    "He discloses the dish’s worth and leaves with it. Eight pennies secure his passage.",
    "The Teacher names himself as the dealer who gave the family a fair account of the gold.",
    "Only the dealers have counterparts in the final sentence. The girl and her grandmother have no named counterparts among the Teacher’s listeners.");

  rule([[52,622],[1348,622]], "gold", 1.6);
  rule([[700,642],[700,914]], "gold");
  // In each lower heading the object on the left raises a question
  // answered by its counterpart on the right.
  const emblem = (x,path,tint,citation) => put({ mark:"shape", at:[x,673], path,
    tint, fill:tint, weight:2.1, ...citation });
  emblem(148,"M-26 -16 L-5 -23 L-9 -10 L-1 2 L-17 18 Q-26 9 -26 -16 Z M2 7 L22 -5 Q27 11 15 20 L-4 20 Z M-1 -25 L21 -22 L19 -14 L-3 -18 Z",
    "red",witness("pots","The first load of water",1,"7696–7698, 7744–7758",
      "The stranger singles out the heaviest cart. After the merchant orders the pots broken there is no reserve left for the rest of the crossing."));
  emblem(584,"M-12 -25 L12 -25 L10 -15 C30 -1 22 15 12 23 L-12 23 C-22 15 -30 -1 -10 -15 Z",
    "teal",witness("reserve","Testing a report of rain",1,"7799–7809, 7813–7853",
      "The men of the second caravan want to lighten their carts. Their leader asks for evidence of rain. Nobody can point to wind, clouds, lightning or thunder. Their water stays on the carts."));
  rule([[564,673],[584,677],[604,673]],"teal",2);
  rule([[572,655],[596,655]],"teal",2);
  card([186,638,360,70], "No. 1 · Two caravans", 28, witness("friends", "Friends at Jetavana", 1, "7502–7518, 7530–7549, 7649–7665, 7889–7897",
    "Anātha Piṇḍika’s five hundred friends change their allegiance when the Teacher leaves. He tells them about two merchants with five hundred carts apiece. The matching number alone gives the friends no place in the closing list."),
    { text: "A merchant brings his friends to Jetavana" });
  pair(1,366,746,"foolish","First merchant","Devadatta","7756–7769",
    "He believes a demon and has the water pots broken.", "The Teacher names Devadatta as the merchant who pours away the water.",
    "Devadatta leads the first company. In the ending the merchant has his own entry before his followers.");
  pair(1,366,793,"first","First caravan","Devadatta’s followers","7756–7769",
    "At night the demons kill the thirsty travellers and their oxen.", "The first merchant’s men return together as Devadatta’s followers.",
    "The first group belongs to its leader in both parts of the identification. The oxen have no counterparts in this list.", true);
  pair(1,366,853,"wise","Second merchant","Teacher","7772–7796",
    "He keeps his water until he can see a fresh supply. The stranger casts no shadow.", "Here the Teacher takes the role of the merchant who keeps his water.",
    "The order reverses for the second party. The Teacher identifies its men before naming himself as their leader.");
  pair(1,366,900,"second","Second caravan","Buddha’s attendants","7855–7867",
    "The party finds the abandoned carts, reaches market and returns home.", "The second merchant’s men are the Buddha’s attendants.",
    "The formula groups the second merchant’s people together. No individual overseer is named.", true);

  emblem(816,"M-26 0 Q-26 -12 -8 -9 Q6 -19 13 -8 L13 7 Q5 14 -9 8 Q-26 11 -26 0 Z M15 -11 Q19 -17 23 -11 Q19 -6 15 -11 Z M17 -4 Q22 -10 26 -4 Q22 1 17 -4 Z M17 4 Q21 -2 25 4 Q21 9 17 4 Z M14 10 Q18 5 21 10 Q18 15 14 10 Z",
    "red",witness("tracks","Who speaks the verse?",20,"10459–10463, 10496–10508",
      "Rhys Davids divides the stanza between the Teacher recalling the tracks, the king promising the monkeys a drink and his final reply to the demon. The opening observation belongs to the telling of the tale."));
  emblem(1252,"M-37 10 L31 -22 L37 -10 L-31 22 Z","teal",
    witness("command","A miracle that outlasts the journey",20,"10510–10532, 17245–17255",
      "The king blows through one cane after invoking the Ten Perfections. Rhys Davids calls this a truth-act and questions the account of the repetitions. The command extends to every cane at the pond and lasts a Kalpa."));
  rule([[1218,689],[1286,657]],"teal",1.8);
  rule([[1231,675],[1239,692]],"teal",2);
  rule([[1266,658],[1274,675]],"teal",2);
  card([852,638,364,70], "No. 20 · The hollow canes", 28, witness("canes", "A question at the lake", 20, "10420–10433",
    "After bathing at Naḷaka-pāna the monks ask the novices for canes to make needle cases. The stems are open from end to end. At Ketaka wood the Teacher credits an order he gave long ago."),
    { text: "Monks ask why the stems are hollow" });
  pair(20,1034,749,"king","Monkey king","Teacher","10459–10463, 10510–10521",
    "The king sees tracks going down to the water and none coming back. He commands the canes there to become hollow.",
    "The Teacher identifies himself as the king who gave the command.",
    "The last identification answers the monks’ question. The person who explains the hollow canes also claims to have made them so.");
  pair(20,1034,803,"troop","Monkey troop","Buddha’s retinue","10536–10544",
    "The troop drinks through canes while seated on the bank. The monkeys then return to the forest.",
    "The closing words gather the eighty thousand monkeys into the Buddha’s retinue.",
    "Rhys Davids calls the troop the retinue. The revised translation calls them disciples. Both keep the king’s identification separate.", true);
  pair(20,1034,857,"demon","Water demon","Devadatta","10465–10479, 10542–10544",
    "The demon claims all who enter the water. The monkeys stay out of reach.",
    "The Teacher identifies the demon as Devadatta.",
    "The demon comes first in this closing list, before the troop and its king.");
  words(1034, 915, "Brackets keep each company together.", 19, "caption");

  return { id: group, name: "A former life or a warning?", geography: { chart: "diagram", archetype: "board",
    cartouche: [247,106], subtitle: "Four endings in Rhys Davids’s first volume", spec },
    note: "Follow the heavy arc from the page to the monk. Across the fold, the losing dealer has two connections. The dots compare his regret with a listener’s possible regret. The solid arc names Devadatta. Brackets mark the four groups identified alongside individuals. Open the jars and the footprint and cane beside the lower headings to compare the evidence each leader uses. The objects are schematic.",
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
  ),115+74*i,526+(i%2?17:-17),{turn:i%2?8:-8}));
  return K.group(
    [267,1133].map(x => [
      shape(box(x-222,428,444,197),"cutaway","#eee1ba"),
      line([...box(x-216,434,432,185),[x-216,434]],0.8),
      line([[x-140,475],[x+140,475]],1)]),
    tracks,
    // An enlarged length of cane. The open bore continues through each joint.
    shape(box(963,503,340,46),"masonry","#b59a4a"),
    times(4,i=>shape(box(995+i*84,499,14,54),"metal","#849551")),
    shape(box(963,513,340,26),"interior","#bedad7"),
    times(4,i=>shape(K.arrow([[1040+81*i,526],[1011+81*i,526],[983+81*i,526]],
      { tail:3,neck:4,head:14,length:13 }),"roof","#2e6a7a"))
  );
}

// Naḷapāna. The grove frames the section, with jointed stalks at the
// margin and an enlarged bore below. The water arrows run towards the lips.
function thicket(x,y,flip) {
  const stalk = (dx,h,turn) => place(K.group(
    limb([[0,0],[2,-h*0.4],[-2,-h*0.7],[0,-h]],9,6,"#ae9e4f"),
    [0.26,0.51,0.74].map((q,i) => {
      const a = i === 2 ? -2 : 1, b = -h*q, s = i === 1 ? -1 : 1;
      return [
        shape(box(a-6,b-3,12,6),"metal","#817e45"),
        soft([[a,b],[a+s*19,b-36],[a+s*54,b-54],[a+s*29,b-31]], i===1?"#a6b06e":green),
      ];
    }),
    soft([[-2,-h],[2,-h-24],[16,-h-54],[10,-h-17],[2,-h]],"#9da868")
  ),dx,0,{turn});
  return place(K.group(stalk(-31,180,-9),stalk(-7,229,-2),stalk(19,187,11),stalk(39,157,16)),x,y,{flip});
}

const person = (x,y,pose,scale,tint,more={}) => F.person(x,y,{ pose, scale, tint, skin:"#bc805b", dress:"robe", ...more });
const sand = "#e1c38f", wellBlue = "#619ba9", ruby = "#a54a38", blue = "#406880";
function jar(x,y,scale=1,tint="#c57247") {
  return place(K.group(
    soft([[-8,0],[-17,-16],[-15,-26],[-6,-33],[-7,-41],[7,-41],[6,-33],[15,-26],[17,-16],[8,0]],tint),
    oval(0,-41,10,2.7,brown,"roof"), oval(0,-41,7,1.5,wellBlue),
    shape([[-17,-22],[-8,-20],[8,-20],[17,-22],[17,-17],[8,-15],[-8,-15],[-17,-17]],"interior",pale),
    line([[-10,-28],[-13,-24],[-13,-22]],1.25)
  ),x,y,{scale});
}

function canopy(x,y,w,h,tint) {
  const l = x-w/2, r = x+w/2, b = y-h;
  return K.group(
    [l+6,r-9].map(a => shape(box(a,b,3,y-b),"roof",brown)),
    shape([[l-2,b+5],[x-w/4,b-7],[x,b-16],[x+w/4,b-7],[r+2,b+5]],"masonry",tint),
    shape([[l-2,b+5],[x-w/4,b+10],[x,b+5],[x+w/4,b+10],[r+2,b+5],[r+2,b+1],[l-2,b+1]],"interior",pale),
    line([[l+11,b],[x,b-12],[r-11,b]],0.7));
}

// No. 1. From the full vessels at the desert mouth to the remains of
// the first train. The upright guard belongs to the following company.
function dryRoad() {
  const top = [[30,815],[96,815],[132,818],[172,814],[226,818],[273,821],[348,821],[400,813],[454,813]];
  const lotus = (x,y,turn) => place(K.group(
    limb([[0,0],[7,-16],[10,-23]],3,1,green),
    [-42,0,42].map(a=>place(soft([[0,0],[-4,-9],[0,-17],[5,-8]],a?"#b35953":"#e6ab9c"),10,-22,{turn:a})),
    oval(10,-23,6,3,gold)),x,y,{turn});
  const bone = (x,y,turn) => place(soft([[0,0],[-4,-3],[-2,-5],[1,-4],[4,-2],[18,-2],[23,-5],[24,-2],[22,0],
    [24,3],[22,5],[18,2],[3,2],[-2,5],[-4,3]],"#f9efd2"),x,y,{turn});
  return K.group(
    K.ground(top,881,{tint:sand,hatch:null}),
    K.hachures(top,{gap:12,weight:0.7,length:8}),
    F.cart(68,815,{draw:"ox",scale:1.96}),
    jar(53,789,.81),jar(79,789,.81,"#af613b"),
    // The flowers and wet hair make the deception plausible.
    person(181,815,"carry",3.35,blue,{flip:true,hat:"long"}),
    lotus(170,783,-42), lotus(170,783,-80),
    [[146,771],[155,783],[173,769]].map(([a,b])=>soft([[a,b],[a-2,b+6],[a,b+9],[a+2,b+6]],wellBlue)),
    shape([[200,799],[212,794],[216,813],[207,817]],"roof","#b96238"),
    shape([[211,817],[231,805],[235,812],[225,817]],"roof","#c07c4a"),
    shape([[222,798],[233,790],[240,795],[232,801]],"roof",ruby),
    F.cart(290,821,{scale:2.6,load:"sacks"}),
    bone(242,833,-12), bone(262,844,-18), bone(311,829,17),
    person(360,820,"hold",3.45,ruby,{hold:"sword",flip:true,hat:"turban"}),
    canopy(417,813,65,57,"#bc7354"),
    person(429,813,"reach",2.7,green,{flip:true}),
    F.sack(399,813,{scale:2.2}),F.sack(411,813,{scale:1.8,tint:gold})
  );
}

// No. 2. Two moments share the shaft. The page still raises the hammer
// over the rock, the flag overhead marks the well at departure.
function sandyRoad() {
  const top = [[488,792],[544,792],[597,792],[635,788],[669,790],[676,832],[680,861],
    [738,861],[741,829],[746,788],[796,792],[863,792],[912,792]];
  const strata = K.strata(top,884,[13,37,54],{tints:["#c09b72","#d1b37e","#b18864"],wobble:3});
  // Clip layers to the foot of the panel where the shaft descends.
  const banks = strata.structures.map(layer => ({...layer,points:layer.points.map(([x,y])=>[x,Math.min(y,884)])}));
  const stars = [[516,728],[554,719],[600,736],[625,728],[653,737]].map(([x,y]) =>
    shape([[x,y-5],[x+1,y-1],[x+5,y],[x+1,y+1],[x,y+5],[x-1,y+1],[x-5,y],[x-1,y-1]],"metal",gold));
  return K.group(
    K.ground(top,884,{tint:sand,hatch:null}),{structures:banks,lines:[]},
    K.hachures(top,{gap:12,length:9}),
    K.water(626,868,166,15,{tint:wellBlue,waves:1}),
    shape([[675,856],[704,855],[713,866],[701,871],[673,867]],"foundation","#8a7565"),
    shape([[708,855],[739,854],[747,865],[717,870],[719,863]],"foundation","#96816a"),
    stars,
    canopy(549,792,103,50,"#ae8253"),
    F.cart(543,792,{scale:1.78}),
    oval(541,767,23,3,"#d5a445"),
    person(542,764,"lie",1.92,"#84604e",{dress:"coat"}),
    person(622,790,"point",3.12,blue),
    [-43,-29,-8,12,26,48].map((turn,i) => place(soft([[-2,0],[-5,-13],[0,-25-i],[1,-14]],i%2?green:"#a6ac5d"),661,790,{turn})),
    person(698,855,"strike",2.6,ruby,{dress:"coat"}),
    // The hand at [17,-108] in the drawing kit's strike pose.
    place(K.group(shape(box(-2,-24,4,30),"roof",brown),
      shape([[-10,-30],[11,-30],[11,-20],[-10,-20]],"metal","#606364")),705,810,{turn:33}),
    shape(box(750,732,4,58),"roof",brown),
    soft([[754,733],[770,730],[787,734],[803,731],[790,749],[769,746],[754,749]],ruby),
    F.fire(781,791,{scale:2.3}),
    F.cart(830,792,{scale:1.69,load:"sacks",draw:"ox"})
  );
}

// No. 3. The house and the river are consecutive stages. In the house
// the girl is still asking for a trade, while the boat already carries
// the dealer away. Only the crossing out of town specifies a boat.
function ferry() {
  const bank = [[1079,880],[1101,849],[1115,822],[1130,816],[1192,816],[1246,811],[1370,811]];
  return K.group(
    K.water(946,839,168,42,{tint:wellBlue,waves:2}),
    K.ground(bank,881,{tint:sand,hatch:null}),
    K.hachures(bank,{gap:12,length:10}),
    person(1000,837,"sit",3.6,ruby,{flip:true,hat:"turban"}),
    person(1053,837,"sit",3.6,blue,{flip:true}),
    F.sack(1020,830,{scale:2.6}),
    F.boat(1026,839,{w:45,scale:3.2,crew:0,flip:true}),
    shape(ribbon([[1043,809],[1066,842],[1078,858]],3.4,5.6),"roof",brown),
    // The pursuit ends at the bank. A raised carrying yoke identifies the dealer.
    person(1146,816,"point",3.86,green,{flip:true}),
    limb([[1113,736],[1125,765],[1134,790]],5.5,4,brown,"roof"),
    jar(1200,815,.68),F.sack(1220,813,{scale:2.15}),
    [[1171,814],[1178,811],[1184,814],[1232,811]].map(([x,y])=>oval(x,y,3.6,1.6,gold,"metal")),
    // The wall opens onto the women, the visitor and the dish.
    shape(box(1246,744,119,67),"interior","#cfb993"),
    [1246,1359].map(a=>shape(box(a,742,6,69),"roof",brown)),
    shape([[1233,749],[1260,730],[1351,730],[1373,749]],"roof","#b7754a"),
    shape(box(1236,747,134,5),"masonry","#945a43"),
    line([[1248,743],[1265,734],[1347,734],[1360,743]],0.8),
    person(1273,811,"sit",3.17,ruby),
    person(1314,811,"carry",3.38,"#806799",{flip:true,hat:"bun",dress:"gown"}),
    person(1342,811,"point",2.4,"#bf5d45",{flip:true,hat:"long",dress:"gown"}),
    shape([[1291,775],[1311,775],[1305,783],[1297,783]],"metal","#d3a135"),
    oval(1301,775,10.5,2.4,"#fde3a0"),
    jar(1257,811,.42,"#ae6442")
  );
}

// A stop belongs to one story. The lower panels juxtapose three other
// uses of water without joining any two settings by a passage.
function journeys() {
  const anchors = {}, settlements = {}, passages = [], routes = [];
  function spot(id,name,x,y,offset,minZoom=1) {
    const at = anchors[id] = [x,y];
    settlements[name] = {at, kind:"illustrated", major:minZoom===1, offset, ...(minZoom>1 && {minZoom})};
    return name;
  }
  function path(from,to,via,mode="land") {
    passages.push({from,to,mode,via});
  }
  function route(tale,id,name,note,stages) {
    const visits = stages.map(([key,place,label,lines,note,item]) =>
      ({ id:id+"/"+key, place,label,note,locator:where(tale,lines),refs:refs(tale),
        links:[{ label:"Who was whom?", hash:"#"+group+"?item="+item }] }));
    routes.push({name,major:true,refs:refs(tale),stops:visits.map(v=>v.place),visits,note});
  }

  const grove = spot("forest","Forest",113,330,[0,52]);
  const shore = spot("bank","Dry bank",518,354,[-37,47]);
  const marks = spot("tracks","Footprints",535,371,[-15,13],2.3);
  const reeds = spot("reeds","Cane fringe",202,343,[0,21],1.7);
  path(grove,shore,[[173,335],[267,346],[390,355]]);
  path(shore,marks,[[529,360]]);
  path(marks,reeds,[[528,351],[420,340],[342,335],[267,341]]);
  path(reeds,shore,[[272,349],[359,352],[460,355]]);
  route(20,"troop","The monkey troop",
    "No. 20 · L10437–10463 and 10536–10544. The monkeys stop at the edge and drink through canes. The path to the forest is schematic.",[
    ["leave",grove,"An unfamiliar pool","10437–10452",
      "The monkey king has taught the troop to consult him before trying unfamiliar water. The thirsty monkeys come upon a new pond.","king"],
    ["drink",shore,"A drink from the bank","10459–10479, 10510–10521, 10536–10540",
      "Footprints point only into the pond. The king makes the canes hollow and the seated troop drinks with him. Only the canes reach into the water.","troop"],
    ["home",grove,"All return","10542–10553",
      "The demon misses every monkey. The king and his followers return to the forest. The Teacher identifies the troop as the Buddha’s retinue.","troop-return"]
  ]);
  route(20,"king","The king reads the bank",
    "No. 20 · L10443–10544, notes 298–299. The tracks settle the question of danger. The king then learns exactly where the demon has power. The section folds his walk around the pond onto the dry margin.",[
    ["counsel",grove,"A rule for the forest","10437–10446",
      "A forest can hide poisonous fruit as well as a dangerous pool. The king requires his troop to ask before trying either for the first time.","king"],
    ["arrival",shore,"Why are they waiting?","10448–10459",
      "The monkeys reach the pond ahead of their king. He arrives to find them sitting there and learns that they waited for his advice after wandering for most of the day.","troop"],
    ["read",marks,"Who is in danger?","10459–10494",
      "Every trail descends. None climbs back. A figure with a blue belly, pale face and red hands and feet splashes forward. He claims even birds that come down into the water. The king proposes to drink without descending.","tracks"],
    ["command",reeds,"One cane, then the whole pond","10510–10532, 17245–17255",
      "The king invokes the Ten Perfections and blows through a cane. Rhys Davids questions the repetition in note 299. The king walks round the pond and commands all its canes to open. This wonder lasts for the rest of the Kalpa.","command"],
    ["signal",shore,"At the same instant","10536–10540",
      "The king seats himself with a cane. The monkeys take their own places around the pond. When he draws up water, all eighty thousand drink together on the bank.","troop"],
    ["return",grove,"Two different departures","10542–10553",
      "The troop follows its king back into the forest. In Rhys Davids the demon withdraws in sorrow. Ānandajoti’s edition describes his rage. Both endings give the king’s part to the Teacher.","king-return"]
  ]);

  const city = spot("benares","Benares",44,805,[12,42]);
  const border = spot("border","Desert mouth",109,809,[6,28],1.6);
  const encounter = spot("midway","Mid-desert",178,808,[4,42]);
  const shards = spot("shards","Broken pots",221,813,[0,26],2.1);
  const wagons = spot("wagons","Abandoned carts",290,815,[-8,53]);
  const mart = spot("mart","Mart",417,806,[-3,42]);
  path(city,border,[[66,806],[83,807]]);
  path(border,encounter,[[146,809]]);
  path(encounter,shards,[[198,811]]);
  path(shards,wagons,[[248,815],[269,814]]);
  path(encounter,wagons,[[211,803],[257,809]]);
  path(wagons,mart,[[323,814],[361,811],[396,806]]);
  path(mart,city,[[377,824],[350,837],[294,854],[267,855],[119,848],[61,829]]);
  route(1,"first","The first five hundred carts",
    "No. 1 · L7649–7770. The first merchant wants the road before another party can wear it down. The only water his company can count on is the supply it carries.",[
    ["choice",city,"First choice of a road","7649–7675",
      "There are a thousand carts between the merchants. The first chooses to lead so that his oxen will have fresh grass and he can set his own prices.","friends"],
    ["load",border,"A load for sixty leagues","7689–7698",
      "Beyond the inhabited country the caravan faces a wilderness with two dangers. Demons live there and no water can be found. The men fill great pots on the carts.","first"],
    ["lure",encounter,"The muddy wheels","7700–7713, 7721–7754",
      "A stranger rides up dripping wet. His party carries lotuses. He claims that the pools ahead are full and asks about the last heavy cart. Why keep its load of water?","foolish"],
    ["discard",shards,"Nothing held back","7756–7761",
      "Taking the stranger at his word, the merchant has the pots broken and every drop poured out. After the carts move on the men find no replacement.","pots"],
    ["loss",wagons,"A circle at sunset","7760–7770",
      "The oxen are tied to the wheels. The men cannot cook their rice and fall asleep. The demons kill men and beasts, leaving bones around five hundred loaded wagons.","first-return"]
  ]);
  route(1,"second","The guarded caravan",
    "No. 1 · L7677–7687, 7772–7867. The second company tests the same promise and keeps its water. It passes through the first camp on the way to market.",[
    ["delay",city,"The advantage of going second","7677–7687, 7772–7774",
      "The second merchant expects the first to smooth the road, open wells and establish prices. He waits a month and a half before following.","wise"],
    ["order",border,"The drum calls a meeting","7774–7781",
      "Having filled his vessels, the leader insists on being consulted before anyone uses the water or eats an unfamiliar leaf, flower or fruit.","wise"],
    ["test",encounter,"No shadow, no thunder","7783–7796, 7799–7853",
      "Red eyes and the absence of a shadow alert the leader. To persuade his own men he asks what signs of rain they detect. No wind, cloud, lightning or thunder supports the stranger’s story.","reserve"],
    ["watch",wagons,"Three watches under arms","7855–7865",
      "The party finds the other carts intact. This time the fed oxen lie among the men and the leader stands guard with drawn sword. At dawn they select sound carts and valuable cargo.","second"],
    ["sale",mart,"The unnamed destination","7863–7867",
      "The company sells at two or three times cost in Rhys Davids. The text gives no name for this mart and never locates it in relation to the next tale’s market.","second"],
    ["home",city,"Back with the whole company","7865–7875, 7894–7897",
      "The merchant returns to his own city with his men. The ending names the whole company as the Buddha’s attendants, separately from their leader.","second-return"]
  ]);

  const camp = spot("camp","Yesterday’s camp",546,786,[13,48]);
  const road = spot("road","Night road",615,757,[-19,-24],1.7);
  const kusa = spot("kusa","Kusa grass",659,786,[-17,73]);
  const stone = spot("rock","Rock",706,857,[0,19],1.6);
  const flag = spot("flag","Flag",754,784,[33,49]);
  const market = spot("market","Market",899,789,[-23,71]);
  path(camp,road,[[560,761],[585,748]]);
  path(camp,kusa,[[570,788],[605,785],[637,786]]);
  path(kusa,stone,[[681,789],[693,808],[697,835]]);
  path(kusa,flag,[[686,786],[728,784]]);
  path(flag,market,[[786,785],[839,787],[877,789]]);
  route(2,"pilot","The pilot’s night road",
    "No. 2 · L7982–8015, 8037–8043. Rhys Davids gives a width of twenty leagues and a journey of fifty-nine before the last night. Ānandajoti’s text gives a width of sixty. The loop records a reversal without assigning a scale.",[
    ["camp",camp,"One night to go","7986–8003",
      "The sand grows too hot for daylight travel. Expecting to finish the crossing in one more night, the leader discards both wood and water.","camp"],
    ["turn",road,"Oxen on the return road","8003–8011",
      "Lying on cushions on the leading cart, the pilot guides the train by the stars. Exhaustion overtakes him. The oxen turn around while he sleeps.","road"],
    ["again",camp,"The same awning goes up again","8009–8015",
      "At dawn the pilot sees his mistake. As the carts line up, the travellers recognise their old camp. They unhitch the oxen, pitch the canopy and retreat beneath their wagons.","back"],
    ["water",kusa,"A well where the grass grew","8017–8024, 8034–8040",
      "The leader finds grass and orders the men to dig. When the page frees the stream everyone drinks and bathes. Extra axles and yokes replace the discarded firewood. There is rice for the oxen too.","men"],
    ["depart",flag,"A sign at sunset","8040–8042",
      "They plant a flag by the well before resuming their journey. Their starting point now has a visible marker as well as water.","page"],
    ["sale",market,"The road finally opens","8041–8045",
      "At their destination the travellers sell their merchandise and later return home. Neither the market nor the road home receives a name.","men-return"]
  ]);
  route(2,"well","The leader and the page",
    "No. 2 · L8017–8042. Follow the two descents into the same excavation. The leader listens and returns to call the page. The page takes the hammer down.",[
    ["search",camp,"The leader leaves the wagons","8012–8019",
      "While the others shelter in despair the leader walks about, reasoning that everyone will die if he too gives up.","leader"],
    ["grass",kusa,"A clue at the surface","8018–8026",
      "A single tuft suggests water below. The leader orders the men to dig there. Sixty cubits down they hit rock and stop.","leader"],
    ["listen",stone,"An ear to the stone","8026–8029",
      "Standing on the obstruction, the leader stoops and listens. The sound of running water confirms the inference he drew from the grass.","leader-return"],
    ["charge",kusa,"Instructions for the page","8029–8034",
      "The leader climbs out and calls his page. The boy must go down and strike where the men stopped digging.","page"],
    ["blow",stone,"One determined blow","8034–8038, 8058–8062",
      "The page splits the stone. The fragments fall and the stream rises in the well. The Teacher identifies the boy with the monk who has stopped trying in this life.","page-return"]
  ]);

  const river = spot("crossing","Tēla-vāha",964,835,[30,33]);
  const town = spot("town","Andhapura",1169,810,[-4,61]);
  const lane = spot("lane","Dealers’ street",1206,810,[9,30],1.8);
  const threshold = spot("threshold","Doorway",1245,804,[0,28],2.1);
  const house = spot("house","Family house",1299,794,[11,51]);
  const landing = spot("landing","Riverbank",1120,816,[7,26],1.7);
  const boat = spot("boat","Departing boat",1021,823,[0,-52],1.7);
  path(river,town,[[1012,837],[1070,837],[1103,830],[1120,816],[1148,811]],"river");
  path(town,threshold,[[1195,808],[1217,807]]);
  path(town,lane,[[1183,807]]);
  path(lane,threshold,[[1227,805]]);
  path(threshold,house,[[1265,801],[1284,794]]);
  path(house,lane,[[1262,802],[1241,804],[1220,805]]);
  path(house,landing,[[1260,804],[1213,809],[1176,811],[1141,810]]);
  path(landing,boat,[[1102,829],[1069,830],[1043,826]],"river");
  path(threshold,landing,[[1226,810],[1181,813],[1144,812]]);
  route(3,"fair","The dealer who pays the fare",
    "No. 3 · L8093–8100, 8130–8158, 8176–8179. The Tēla-vāha brings both men to Andhapura. Only the fair dealer is aboard when his rival reaches the bank.",[
    ["river",river,"A crossing in company","8093–8097",
      "Two dealers in tin and brass cross the Tēla-vāha together. Rhys Davids gives their trade and the name of the river but no means of crossing on the way in.","streets"],
    ["division",town,"A street for each","8097–8100",
      "The dealers split up to sell their wares. The first arrangement gives each his own ground.","streets"],
    ["follow",lane,"A rule for a second call","8130–8138",
      "The second hawker may take a street once the other has left it. He calls out his water pots and the girl hears a difference in his voice.","streets"],
    ["invite",threshold,"The girl tries again","8132–8142",
      "Her grandmother remembers how the first dealer treated the dish. The girl still hopes this gentler visitor will take it in exchange for an ornament.","dish"],
    ["price",house,"An honest appraisal","8142–8155",
      "The dealer values the dish at a hundred thousand, beyond his means. He gives his money and stock, asking to keep eight pennies, his bag and carrying yoke.","fair"],
    ["fare",landing,"Eight pennies left","8152–8158",
      "The small sum kept back in the house pays the boatman at the river. The buyer boards at once.","fare"],
    ["refuse",boat,"A call from the bank","8176–8179, 8204–8206",
      "The other dealer calls for the boat to stop. The buyer tells the boatman to go on. At the close the Teacher identifies himself with this dealer.","fair-return"]
  ]);
  route(3,"rival","The dealer left on the bank",
    "No. 3 · L8093–8128, 8160–8186. The pursuer comes back to the same door ready to bargain. The warning to a monk and the naming of Devadatta have different force.",[
    ["river",river,"Two dealers, one trade","8093–8097",
      "The man later left behind is the other trader on this first crossing. His rival has yet to see the dish.","streets"],
    ["division",town,"Separate rounds","8097–8100, 8111–8114",
      "This dealer is the first to pass the home of the girl and her grandmother. His cry advertises water pots.","streets"],
    ["door",threshold,"An offer at the door","8102–8122",
      "The family now works for hire. The girl wants an ornament and offers an old, dirty dish that once belonged to the head of the household.","dish"],
    ["test",house,"A mark on the back","8124–8128",
      "The dealer tests the metal with a needle. Having confirmed its value, he declares it worth less than half a penny and throws it down.","loser"],
    ["leave",lane,"A chance for his rival","8127–8132",
      "His contemptuous exit frees the street for the other dealer. Leaving the house gives the family a second chance to have the vessel valued.","warning"],
    ["return",threshold,"The dish is gone","8160–8174",
      "The grandmother tells him what the other dealer paid. He flings down his goods and runs after his rival with a carrying yoke as a club. The revised translation gives him the beam of his scales.","loser"],
    ["too-late",landing,"The first grudge","8176–8186, 8204–8206",
      "The boat goes on. The trader dies on the bank, consumed by hatred. The Teacher calls this the beginning of Devadatta’s hatred and assigns him the losing dealer’s role.","loser-return"]
  ]);
  return {anchors,settlements,passages,routes};
}

function pond() {
  const {anchors,settlements,passages,routes} = journeys();
  const seat = 459, pool = 550;
  const left = [[16,412],[94,420],[185,431],[306,443],[382,seat],[486,seat],[495,470],[528,510],
    [550,pool],[581,665],[630,746],[700,764]];
  const bank = [...left, ...left.slice(0,-1).reverse().map(([x,y]) => [1400-x,y])];
  const section = part => place(part,154,0,{scale:.78});
  const ground = bank.map(([x,y],i) => [i===0 ? 16 : i===bank.length-1 ? 1384 : 154+.78*x,.78*y]);
  const scene = K.group(
    place(forest(false),0,0,{scale:.81}),
    place(forest(true),266,0,{scale:.81}),
    thicket(241,341,false),thicket(1159,341,true),
    section(K.water(526,pool,348,226,{tint:"#73adba",swell:2})),
    K.ground(ground,641,{tint:"#b79669",hatch:null}),
    K.ground(ground.map(([x,y])=>[x,y+12]),641,{tint:"#d8bc8b",kind:"interior",hatch:null}),
    K.hachures(ground,{length:10,gap:12,weight:0.8}),
    section(demon()),
    section(drinker(375,seat,1.28,false,[618,631],"#b57338")),
    section(drinker(1015,seat,1.03,true,[782,631],"#8a583a")),
    margin(),
    line([[28,658],[1372,658]],1.3),
    [471,929].map(x=>line([[x,672],[x,923]],1.15)),
    dryRoad(),sandyRoad(),ferry()
  );
  return {
    id:group+"-pond",name:"Out of the demon’s reach",scene,anchors,
    geography:{chart:"elevation",horizon:956,allEstimated:true,cartouche:[700,60],
      scale:{label:"No. 20 · pp. 232–236 · Pond in section"}},
    note:"Monks seeking needle cases ask why the Naḷa canes at their lake are hollow. The Teacher recalls his command as monkey king. Follow the water up the stems. Two figures stand for the king and his troop, safe on the bank. Below, compare the jars of No. 1, the well of No. 2 and the ferry of No. 3. Each panel combines moments in one tale. Positions, costumes, buildings, prints and the shapes of the banks are schematic.",
    places:{settlements,
      titles:{
        "How can the troop drink?":[700,190,0,29,"chamber"],
        "The water comes to them.":[700,227,0,20,"region"],
        "Monkey king":[461,154,0,17,"polity"],
        "One of the troop":[953,178,0,17,"polity"],
        "Water demon":[700,578,0,17,"warning"],
        "What the king sees":[267,462,0,18,"polity"],
        "Tracks lead into the pond.":[267,578,0,20,"chamber"],
        "None lead out.":[267,606,0,19,"warning"],
        "The hollow cane":[1133,462,0,18,"polity"],
        "At the king’s command":[1133,578,0,20,"chamber"],
        "the stem opens all the way.":[1133,606,0,19,"chamber"],
        "All return safely to the forest.":[700,626,0,21,"chamber"],
        "No. 1 · Water on the cart":[242,699,0,22,"polity"],
        "No. 2 · Water under rock":[700,699,0,22,"polity"],
        "No. 3 · Water between rivals":[1158,699,0,22,"polity"],
        "The second caravan keeps its water.":[242,916,0,21,"chamber"],
        "The page breaks the stone.":[700,916,0,21,"chamber"],
        "Only one dealer boards the boat.":[1158,916,0,21,"chamber"]
      },
      details:{
        "A Naḷa cane":{at:[596,406],minZoom:1.8,offset:[-31,9]},
        "The demon’s claim":{at:[700,483],minZoom:2.1,offset:[0,18]},
        "Lotus stalks":{at:[150,763],minZoom:2.2,offset:[-12,-17]},
        "A drawn sword":{at:[339,772],minZoom:2.3,offset:[0,-20]},
        "Iron hammer":{at:[719,789],minZoom:2.7,offset:[0,-19]},
        "The buried stream":{at:[651,877],minZoom:2.5,offset:[0,12]},
        "The gold dish":{at:[1301,775],minZoom:2.5,offset:[0,-15]}
      }
    },passages,
    books:[{title,sources,limits:"The section follows Rhys Davids (1880), with line numbers from the Gutenberg header. No. 20 explains the hollow stems at this pond as a miracle. The direction of the footprints is given. The tale leaves the makers of the prints, the depth and the shape of the bank unspecified. Each inset stands apart. The Tēla-vāha crossing and the later pursuit share a stretch of bank here. The text gives no landing point. In No. 2 the page and the later flag share a cutaway. In No. 3 the bargain and the departing boat share a riverbank.",routes}]
  };
}
publish(pond());
