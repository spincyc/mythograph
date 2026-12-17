// Run with node tools/generators/all-the-seas-of-the-world.js [data/<view-id>].
// Unit numbers include the chapter heading and dividers. See the unit rule
// and passage hashes in research/kay/all-the-seas-of-the-world.json.
const path = require("node:path");
const fs = require("node:fs");
const K = require("../kit/shapes");
const F = require("../kit/figures");
const { clip } = require("../kit/map");
const { writeSheet, writeJSON, weigh } = require("../kit/write");

const group = "all-the-seas-of-the-world";
const title = "All the Seas of the World";
const retail = "https://www.penguinrandomhouseretail.com/book/?isbn=9780593441053";
const ebook = "https://sno-isle.overdrive.com/media/6510130";
const frame = [0, 0, 1400, 960];
const chapters = {
  bay: "I · The dark ship and four passengers on the stony beach",
  split: "I · Al-Siyab’s departure and the disguise on the strand",
  stake: "I · Dhiyan, the Almassar commission and Nadia’s growing stake in the ship",
  remit: "I · The rumour about sons, the two children and Rafel’s memory of exile",
  deck: "I · Rafel at the rail and Elie’s order to light the lamps",
  share: "I · Nadia recalls Dhiyan, the ship’s backers and the offer in Almassar",
  exile: "I · The Kindath quarter and the father who buys passage for three",
  court: "I · Ibn Zukar weighs Gurçu’s claims and sees the chain",
  market: "I · The third morning in the market and the collection bowl",
  family: "II · The scholar’s son in Almassar and the lesson on empires",
  climb: "II · From the great temple to the private door in the Palace of the Pearl",
  crown: "II · Keram’s accession, the audience and the dismissal of the vizier",
  book: "II · The autograph manuscript and the theft from Khatib",
  jewel: "II · The Diamond of the South and Ghazzali’s change of plan",
  search: "III · The robe, the empty chain and the order to the guards",
  shop: "III · The disused shop and Nadia’s judgment of Ghazzali",
};
// Print locators belong in the sheet and book. Only web addresses go to
// the kit’s top-level URL check. Assign each sheet its own local indices.
// The later witness is the Russian translation. Use episode locators
// rather than page numbers, which vary by device and edition.
const laterChapters = {
  III: "The cabin bolt, the fatal dose and the decision to sail on",
  IV: "Marsena, the brothers’ payment and Gaelle’s account of the boys",
  V: "The captured diplomat, Lenia’s name and the visit to the Vidals",
  VI: "The price of the diamond and the attempt to seize Tamir",
  VII: "The coffin at the port and the manuscript in Rhodias",
  VIII: "Ricci’s audience and Lenia’s way back to the boat",
  IX: "The empty shore, Ciotto’s questions and the Daughters of Jad",
  X: "The spring festival attack in Firenta and the voice in the sanctuary",
  XI: "Leora’s window, Carlo’s gate and the inscriptions in the olive grove",
  XII: "Folco’s commission, Corinna’s letter and Rafel’s request to Sardi",
  XIII: "The Vidal share and the message from Asharias at the hunting lodge",
  XIV: "The fire at the Arsenal and the insurance on the carrack",
  XV: "The departure, two letters for Marsena and the march from Abeneven",
  XVI: "The ruins, the harbour tower, the open gates and the summer ride",
};
const laterLimits = "The English samples cover the cast list and the action through the shop in III. For the rest of III through XVI, selections follow N. Kh. Ibragimova’s Russian translation, checked in an unofficial transcription bearing the 2024 Eksmo copyright notice. Names absent from the English sample are transliterations. Retail units count nonblank lines, including dividers and the heading.";
function reading(keys, excerptOnly = false, later = []) {
  const sources = [retail, ...(!excerptOnly ? [ebook] : []),
    ...keys.map(k => "Guy Gavriel Kay, " + title + " (Berkley, 2022), Chapter " + chapters[k])];
  const byKey = Object.fromEntries(keys.map((k, i) => [k, sources.length - keys.length + i]));
  const refs = keys => keys.split(" ").map(k => byKey[k]);
  const scene = (keys, locator, note) => ({refs: [1, ...refs(keys)], locator, note});
  const byChapter = new Map(later.map(ch => [ch, sources.push(
    "Guy Gavriel Kay, Все моря мира, trans. N. Kh. Ibragimova (Eksmo, ©2024), Chapter " + ch + " · " + laterChapters[ch]) - 1]));
  function translated(ch, moment, note) {
    if (!byChapter.has(ch)) throw Error("Missing chapter " + ch);
    return {refs:[byChapter.get(ch)], locator:"Chapter " + ch + " · " + moment, note};
  }
  return {sources, refs, scene, translated};
}
function view(suffix, name, note, routes, reading) {
  const {sources} = reading;
  return {
    id: group + suffix, companion: group, title, name, author: "Guy Gavriel Kay", category: "Fantasy",
    preview: frame, sources: sources.filter(u => u.startsWith("https://")), note, books: [{
      title, limits: suffix === "-watch" ? "Penguin Random House’s Chapter I excerpt only. Count nonblank lines, including the heading and dividers, as units. The sample ends before anyone reaches Abeneven." : laterLimits,
      sources, routes,
    }],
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
  ({ name, time, note, visits, major: true, refs: [...new Set(visits.flatMap(v => v.refs))], stops: visits.map(v => v.place) });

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
  const B = require("../kit/buildings");
  const edition = reading(["market","family","climb","crown","book","jewel","search","shop"],false,
    ["III","IV","V","VI","VII","X","XI","XIV","XV","XVI"]);
  const atlasRef = edition.sources.push("Guy Gavriel Kay, Все моря мира, trans. N. Kh. Ibragimova (Eksmo, ©2024), front matter · Map of Batiara, the Seressine coast and the route inland from the west") - 1;
  const asPoint = p => p.map(K.round);
  const bay = ([x,y]) => asPoint([x * .67, y * .67 + 78]);
  const ship = [271,312], sight = [661,395], beach = [809,572], rower = [403,461];
  const inland = [659,736], east = [1149,223];
  const trail = [shift(ship,142,-60),[554,209],[832,196],shift(east,-22,0)];
  const anchors = {
    ship:bay(ship), sight:bay(sight), beach:bay(beach), rower:bay(rower), inland:bay(inland), east:bay(east),
    change:[1111,555], port:[818,348], quarter:[769,518], square:[927,567], stall:[855,647], carpet:[1026,649],
    prayer:[1191,589], lesson:[898,754], small:[1196,748], shop:[1314,820],
    temple:[945,412], gate:[1077,426], grove:[1180,402], fountain:[1294,389], steps:[1311,307],
    door:[1310,224], divan:[1164,222], fire:[1239,156], inner:[1092,152],
  };
  const a = anchors;
  const shore = K.rough([
    [-20,319], [48,340], [87,329], [104,351], [90,375], [119,396], [106,408],
    [157,406], [191,442], [258,445], [291,463], [357,437], [383,450], [483,471],
    a.beach,[598,449],[665,403],[682,377],[722,396],[738,371],[781,368],
    a.port,[853,328],[873,271],[915,255],[934,214],[965,199],[975,129],[1004,118],
    [1042,122],[1083,87],[1208,76],[1264,95],[1345,73],[1420,89],
  ], {seed:4,amp:5,closed:false});
  const coast = clip([...shore,[1420,990],[-20,990]],frame).map(asPoint);
  for (const point of [a.beach,a.port]) {
    const i = coast.findIndex(([x,y]) => x === point[0] && y === point[1]);
    if (i < 0) throw Error("Landing off the coast");
    coast[i] = point;
  }
  const hills = [[22,46,68,81],[136,152,171],[210,229,245],[294,323,347],[392,431,452],
    [637,651,664],[701,720,731],[747,761,773]]
    .map(xs => xs.map((x,i) => [x,K.round(K.heightAt(shore,x)+(i % 2 ? 19 : 12))]));
  const rnd = K.dice(24);
  const stone = shore.filter(([x],i) => x>10 && x<770 && i%2).map(([x,y],seed) =>
    F.rock(x,y+rnd(1,5),{seed,w:rnd(5,15),h:rnd(3,10)}));
  const rocks = hills.map((line,i) => {
    const [x,y] = line[1], h = K.dist([x,y],a.rower)<120 || K.dist([x,y],a.beach)<120 ? 10 : rnd(14,22);
    return K.group(
      F.rock(x,y-10,{seed:i,w:rnd(23,34),h,tint:"#677483"}),
      F.rock(x-rnd(9,16),y-6,{seed:i+2,w:rnd(14,25),h:h*.7,tint:"#93a1a7"}),
      F.rock(x+rnd(9,16),y-3,{seed:i+3,w:rnd(12,23),h:h*.48,tint:"#7d8992"}),
    );
  });
  const ripple = ([x, y], w) => K.times(3, i =>
    K.line(K.arc(x, y, w - i * 14, 7 + i * 6, 17, 163, 13), 1.1, "canal"));
  const sea = K.place(K.group(
    K.moon(906, 85, 40),
    K.times(3, i => K.line(K.arc(906, 85, 45 + i * 5, 45 + i * 5, 21, 148, 15), 1, "guide")),
    K.shape(K.arrow(trail, {tail: 2, neck: 6, head: 19}), "water", "#386f78"),
    // Leave room for the selected stop and its numbered badge.
    lamp(87, 219, false), lamp(...shift(east, 70, -4), true),
    // A fan of vision with a hard stop at the small boat. No beam from a lamp.
    K.shape([shift(ship, 114, -36), shift(sight, 110, -92), shift(sight, 114, 45), shift(sight, -59, 45)], "interior", "#ecd69d", "diagonal"),
    F.ship(...ship, {scale: 1.82, flag: null}),
    ripple(shift(ship, 0, 10), 134),
    F.boat(...sight, {crew: 4, scale: 3.75, oars: false}),
    K.shape(K.ribbon([shift(sight, 81, -90), shift(sight, 110, -92), shift(sight, 114, 45), shift(sight, 90, 45)], 7), "roof", "#a5472b"),
    ripple(shift(sight, 0, 16), 89),
    K.shape(K.ring(...shift(rower, 0, -15), 45, 36, 24), "interior", "#ead8ad"),
    F.boat(...rower, {crew: 1, scale: 2.92, w: 54, flip: true}),
    ripple(shift(rower, 0, 14), 61),
    // The pair are still preparing on the beach.
    F.person(...shift(beach, 61, 92), {scale: 4.6, dress: "cloak", hat: "hood", tint: "#994233"}),
    F.person(...shift(beach, 104, 92), {scale: 4.6, dress: "robe", flip: true, tint: "#3f6b72"}),
    F.rider(...inland, {gait: "walk", flip: true, scale: 3.83, dress: "cloak", tint: "#8c5630"}),
  ),0,78,{scale:.67});
  // II gives a view down to the ships and an eastward climb to the
  // palace. The terraces enlarge the two gardens and the private floor.
  const pools = (x,y) => [K.shape(K.ring(x,y,28,14,14),"masonry","#ad8e63"),
    K.shape(K.ring(x,y,22,10,14),"water","#508b97"), K.shape(K.ring(x,y,8,4,10),"masonry","#e5cd97")];
  const canopy = (x,y,tint) => K.group(K.shape([[x-23,y-23],[x+23,y-23],[x+28,y-10],[x-28,y-10]],"roof",tint),
    K.line([[x-22,y],[x-22,y-10],[x+22,y-10],[x+22,y]],1.6),K.shape(K.box(x-23,y-5,46,6),"roof","#ac7a53"));
  const city = K.group(
    // The hill belongs to the palace approach. The sinuous lines show
    // the rise from the market and do not imply measured heights.
    K.times(5,i=>K.line(K.smooth([[950+i*11,239],[950+i*11,330],[986+i*9,394],[1062+i*6,506-i*8],
      [1168,511-i*7],[1306,513-i*6],[1377,493-i*6]],15),1.1,"guide")),
    B.jetty(814,345,{w:56,h:12}), F.boat(777,334,{scale:1.5,oars:false}),
    K.wall(854,313,60,22,{tint:"#bdab8c"}),K.battlement(854,313,60,{n:6}), B.tower(915,332,{w:23,h:43,gate:false,windows:1}),
    B.tower(...a.temple,{top:"dome",w:45,h:29,windows:0}),
    B.gatehouse(...a.gate,{w:49,h:40,shut:false}),
    K.times(2,i => K.times(3,j => {
      const x=1145+30*j,y=378+21*i;
      return [K.shape(K.box(x-2,y-16,4,17),"roof","#835839"),
        K.shape(K.ring(x,y-17,11,10,10),"interior","#63765a"),
        K.shape(K.ring(x+4,y-16,3,3,6),"interior",i?"#eea144":"#ffdc61")];
    })),
    pools(...a.fountain), K.arcade(1211,310,73,24,4,{open:"#59433e"}),
    K.stairs(1287,332,54,48,8), K.door(1297,193,26,31,{tint:"#7b5741"}),
    K.shape(K.box(1120,194,86,37),"interior","#b38c78"), K.shape(K.box(1128,199,71,27),"interior","#75465a"),
    F.hearth(...a.fire,{scale:1.35}), K.door(1080,126,24,26,{open:true}),
    K.arcade(740,496,61,22,3,{open:"#5b443e"}),
    canopy(...a.stall,"#995544"), canopy(869,581,"#327c80"), canopy(987,554,"#a96735"),
    K.shape(K.box(991,629,70,38),"interior","#a13c3b"), K.shape(K.box(997,635,58,26),"interior","#376c86"),
    F.person(1026,651,{scale:1.8,dress:"robe",tint:"#e3ba6e"}),
    B.tower(...a.prayer,{top:"dome",w:30,h:26,windows:0}),
    K.arcade(863,727,71,27,4,{open:"#5b443e"}),
    canopy(1152,741,"#a67051"), canopy(1231,712,"#7a6d82"),
    K.wall(1281,782,66,38,{tint:"#be946e"}), K.door(1305,797,18,23,{open:true}),
    K.place(lamp(0,0,true),1344,800,{scale:.37}), K.place(lamp(0,0,true),1280,800,{scale:.37}),
    K.times(3,i=>K.shape(K.box(1286,793+i*7,15,5),"roof","#654a42")),
    B.gatehouse(1013,857,{w:46,h:35,shut:false}),
  );
  // Regional inset. The front map gives the relative positions on the
  // peninsula. Ports on the other shores are schematic. Keep the two
  // scales separate even at the point where the voyage resumes.
  const northern = K.rough([[37,654],[86,675],[115,710],[160,694],[181,655],[215,647],[254,667],
    [248,691],[262,704],[306,721],[313,743],[337,762],[352,765],[368,790],[366,799],
    [391,811],[420,826],[432,817],[430,807],[453,791],[437,762],[445,741],[427,711],[441,694],
    [428,668],[453,653],[473,630]],{closed:false,amp:2,seed:34});
  const southern = K.rough([[37,902],[90,893],[154,869],[191,874],[233,862],[255,864],[278,878],
    [320,870],[368,875],[413,893],[433,891],[452,877],[476,878],[501,872],[546,877],
    [568,872],[590,874],[625,869],[652,872]],{closed:false,amp:2,seed:23});
  const ports = {
    "Abeneven":[154,869],"Marsena":[115,710],"Sorenica":[391,811],"Patriarch’s port":[337,762],
    "Rhodias":[413,780],"Firenta":[303,672],"Bischio":[341,699],"Western harbour":[248,691],
    "Seressa":[453,653],"Eastern landing":[590,874],"Tarouz":[433,891],
    "Harbour tower":[476,878],"Ruins":[555,903],
  };
  const inset = K.group(

    K.shape(K.box(32,625,625,300),"metal","#b3a482"), K.shape(K.box(36,629,617,292),"water","#0b2338"),
    K.shape([[37,630],...northern],"interior","#36526a"),
    K.shape([...southern,[652,920],[37,920]],"interior","#36526a"),
    K.line(northern,1.5,"canal"), K.line(southern,1.5,"canal"),
    K.shape(K.ring(393,715,5,5,14),"metal","#ddbd74"),
    K.shape(K.ring(393,715,2.4,2.4,14),"interior","#233e4f"),
    // Ranges between the two shores and above the western port.
    [[305,709],[313,714],[321,717],[333,722],[348,727],[353,731],[364,738],
      [378,746],[393,751],[400,754],[405,764],[389,789],[399,795],[410,802]]
      .map(([x,y],i)=>K.shape([[x-7,y+4],[x,y-(i%3+5)],[x+7,y+4],[x+2,y]],"roof","#7797a1")),
    K.line(K.smooth([[258,699],[279,698],[289,700],[303,692],[329,690],[355,686],[379,669]],10),1.5,"canal"),
    K.arcade(548,890,35,15,3,{open:"#122b3d"}), B.tower(477,878,{w:13,h:16,gate:false,windows:0}),
    F.ship(121,816,{scale:.73,flag:null}),
    Object.entries(ports).filter(([k])=>!["Ruins","Harbour tower"].includes(k)).map(([,p])=>[
      K.shape(K.ring(...p,5.2,5.2,14),"metal","#ddbd74"),
      K.shape(K.ring(...p,2.4,2.4,12),"interior","#233e4f"),
    ]),
  );
  const scene = K.group(sea,stone,rocks,city,inset,
    K.wall(1087,525,48,30,{tint:"#ab8c70"}),K.door(1103,533,16,22,{open:true}),
    K.line([[1015,517],[1037,523],[1073,515]],1.3),
    K.times(4,i=>K.shape(K.box(1020+i*13,519+(i%2?3:0),10,9+i%2*4),"interior","#cfb795")),
    plan([[634,507],[671,482],[714,471]]),
    plan([[442,580],[442,606],[698,606],[698,872],[1013,872],[1013,859]]));
  const road = (kind,name,points) => ({kind,name,points,minZoom:1});
  const roads = [
    road("highway","Coast road",[[632,527],[675,502],[718,492],[797,481],[867,515],a.square]),
    road("lane","The second shop",[a.change,[1071,546],[1050,542],[1023,510],[991,492],[918,485],[875,445],[846,413],a.port]),
    road("street","From the docks",[a.port,[829,397],[846,460],[895,494],a.square]),
    road("street","Ascent to the palace",[a.square,[971,508],[950,470],a.temple,[1008,403],a.gate]),
    road("street","Through the market",[a.lesson,[936,682],a.square,[970,619],a.carpet,[1107,654],a.small,a.shop]),
    road("lane","Kindath lanes",[a.quarter,[808,559],[842,535],a.square]),
    road("lane","To midday prayer",[a.carpet,[1118,624],a.prayer]),
    road("lane","Stalls beside the square",[a.square,[877,606],a.stall,[950,646],a.carpet]),
    road("lane","Through the two gardens",[a.gate,[1110,405],a.grove,[1238,383],a.fountain,[1244,349],[1285,330],a.steps]),
    road("lane","The private corridor",[a.steps,[1337,276],[1337,224],a.door]),
    road("wall","Fortifications over the docks",[[840,377],[884,361],[922,305],[945,260]]),
    road("wall","Palace walls",[[1049,427],[1028,388],[1040,136],[1343,123],[1345,429],[1115,447],[1103,427]]),
    road("wall","Landward gates",[[842,857],[926,862],[990,857]]),
    road("wall","Beyond the gates",[[1036,857],[1130,869],[1228,848]]),
  ];
  const blocks = [
    [[717,514],[780,486],[801,506],[807,543],[747,569],[713,550]],
    [[821,562],[857,511],[912,528],[978,514],[1056,540],[1097,665],[993,694],[941,650],[885,688],[795,648]],
    [[1111,705],[1236,678],[1282,732],[1245,785],[1142,776]],
    {kind:"civic",points:[[1040,121],[1354,122],[1354,444],[1117,434],[1040,379]]},
  ];
  // The short Retail sample stops before the city. Use a break where
  // the longer account resumes after unreported movement.
  const foot = (id,place,label,key,locator,note,event) => ({
    id,place,label,...edition.scene(key,"Chapter " + locator,note),
    links:[{label:"Find the scene in the telling",hash:"#"+group+"-timeline?event="+event}],
  });
  function passage(id,place,label,ch,moment,note,event) {
    const proof = edition.translated(ch,moment,note);
    if (["Seressa","Rhodias","Western harbour","Patriarch’s port","Bischio","Firenta","Sorenica"].includes(place)) proof.refs.push(atlasRef);
    return {id,place,label,...proof,
      links:[{label:"Find the scene in the telling",hash:"#"+group+"-timeline?event="+event}]};
  }
  const routes = [
      voyage("Nadia and three men", "Chapter I · units 12–14, 39, 45",
        "Rafel sees the boat leave. Only the reader follows it all the way in.", [
          visit("boat/start", "Silver Wake", "Lights out", "12–14", "The last lantern goes dark as the ship enters a shallow bay under the white moon.", "rafel"),
          visit("boat/sight", "Last glimpse", "The boat disappears", "45", "From the rail Rafel loses the boat in the dark before it lands. He trusts Nadia to divide the party.", "sight"),
          visit("boat/beach", "Majriti beach", "Four on the strand", "14, 39", "Nadia and three men find others waiting. The publisher’s synopsis counts only two arrivals, including the merchant. Chapter I keeps Rafel aboard.", "nadia"),
        ]),
      voyage("Ghazzali al-Siyab", "Chapter I · units 16–19, 39 and the market", "Nadia sees the departure and later finds the storyteller. The detour between them remains a plan.", [
        visit("ride/beach", "Majriti beach", "A waiting party", "16–19", "Men whom Rafel has arranged to meet the boat take al-Siyab inland.", "ghazzali"),
        visit("ride/inland", "Al-Siyab rides off", "A long way round", "16–19, 39", "He plans two days south and two east, then a turn north for the landward gates of Abeneven. The last leg has no stated length. He means to avoid villages and switch to camels before turning north.", "detour"),
        foot("ride/carpet","Storytellers’ carpet","An arrival after the gap","market","I · The third morning","Nadia sees Ghazzali in the larger square. The southern clothes are part of his disguise. The route through specific gates is never shown.","carpet"),
      ]),
      voyage("The lone rower", "Chapter I · units 39, 46", "One of the three men takes the boat back alone.", [
        visit("row/beach", "Majriti beach", "Three stay ashore", "39–42", "With al-Siyab gone, Nadia and the third man have mules waiting. They plan to join the coastal road before dawn.", "pair"),
        visit("row/alone", "One man returns", "The crossing back", "39", "The boat is already on its way back when the narrator accounts for all four passengers.", "rower"),
        visit("row/ship", "Silver Wake", "Made fast", "46", "They secure the boat. Rafel can give Elie the order to weigh anchor.", "fast"),
      ]),
      voyage("Rafel and Elie", "Chapter I · units 45–48 and the first day in town", "Elie shows the lights of a merchant ship. Later Nadia sees Rafel doing business in the market.", [
        visit("wake/rail", "Silver Wake", "Still aboard", "45–46", "Rafel has to trust the plan. His order waits until the boat is back.", "rafel"),
        visit("wake/east", "East under lights", "Elie lights the lamps", "46–48", "Elie anticipates the need for lights as they sail clear of the rocks. They are bound for Abeneven.", "east"),
        foot("wake/port","Abeneven harbour","The Wake in port","market climb","I · Nadia’s first day, II · View from the forecourt","Nadia reckons the ship arrived first. Ghazzali later picks it out below the fortifications. The exact berth is unknown.","temple"),
        foot("wake/goods","Main market","Rafel buys goods","market","I · Nadia recalls her first day","She sees her partner arranging deliveries to the ship. She assumes he has already made the palace call. The call stays off this route.","trade"),
      ]),
      voyage("Nadia as Enbilcar","I · The wait and the third morning","Follow Nadia from the Kindath quarter to the job that makes the two conspirators look like new acquaintances.",[
        visit("veil/beach","Majriti beach","A disguise for the road","39–42","Nadia pulls on a red cap and a veil as she and her companion prepare for the road. Their ride is still in the future here.","veil"),
        foot("veil/shelter","Kindath lodging","Out of sight in town","market","I · The crooked lanes","A man Rafel trusts gives her shelter. We meet her here after the ride, without seeing the intervening miles.","shelter"),
        foot("veil/crowd","Main market","A pipe and a torch","market","I · Nadia’s third morning","A dancing monkey and a juggler distract Nadia for a moment on her way through the crowd.","carpet"),
        foot("veil/stall","Food stall","Watching from a distance","market","I · Hummus and lamb","She stands by a food seller and looks over the tellers in the square. Ghazzali has arrived.","carpet"),
        foot("veil/bowl","Storytellers’ carpet","A new assistant","market","I · The bowl of donations","She comes forward to collect coins, then asks for work. The name Enbilcar supplies a pretext for a second tale.","bowl"),
        foot("veil/stalls","Main market","Calling the crowd","market","I · The tale of Enbilcar","The newly hired assistant roams the aisles, drawing listeners. Ghazzali breaks the tale into episodes to raise more money.","bowl"),
        foot("veil/bells","Storytellers’ carpet","Last collection","market","I · Bells for prayer","Before the listeners leave, she returns the bowl to the teller. His lingering look strikes her as a risk.","prayers"),
        foot("veil/temple","Market temple","Seen at prayer","market","I · Midday","The two join the worshippers near the market. This temple need not be the great temple on the palace hill.","prayers"),
      ]),
      voyage("The palace escort","II · The morning summons","The teacher and his assistant climb together until the guards decide who may go in.",[
        foot("escort/lesson","Teaching court","An early caller","family","II · The courtyard class","At the lodgings where Nadia has joined him, Ghazzali has been teaching paying pupils. A palace invitation comes before the lesson.","summons"),
        foot("escort/hill","Great temple","A backward look","climb","II · The crowded forecourt","On the climb away from the market and harbour, Ghazzali looks down to his left. The ships lie beneath the guns.","temple"),
        foot("escort/gate","Palace gate","The first search","climb","II · Sunrise beyond the hill","The party walks farther east. Guards search them before letting them through the massive gate and into an open court.","outside"),
        foot("escort/orchard","Citrus garden","The first garden","climb","II · Through the open court","Neat lines of orange and lemon trees contrast with the spring flowers. Ghazzali notices gazelles and peacocks.","outside"),
        foot("escort/fountain","Lion fountain","Beyond the arch","climb","II · The second garden","A two-coloured arch leads to the stone lions and fountain. They evoke the lost gardens of Al-Rassan.","outside"),
        foot("escort/stairs","Outer stairs","A turn in the shade","climb","II · The arcade","Another garden is visible ahead. The escort turns along the arcade and takes the outdoor stair to the private level.","outside"),
        foot("escort/door","Private door","One admitted","climb","II · A second search","The guards insist on admitting the teacher alone. The assistant has no standing to protest.","outside"),
      ]),
      voyage("Ghazzali’s audience","II · Inside the private room","The guest entered to kill a ruler. He calls for the vizier with the ruler alive and two treasures hidden in his clothes.",[
        foot("guest/door","Private door","Without Nadia","climb","II · After the guards search him","Ghazzali sends Enbilcar away and steps into the reception room. His hosts have missed the vial.","outside"),
        foot("guest/divan","Divan","An unexpected opportunity","crown book","II · The khalif’s audience","Keram stands beside a divan and sends his attendants away. A green stone catches the guest’s eye. Later the khalif shows him a stolen manuscript.","gem"),
        foot("guest/fire","Fireplace","The empty chain","jewel","II · The khalif lies unconscious","Ghazzali removes the stone, casts its chain behind the fire and hides the diamond in his turban.","thefts"),
        foot("guest/inner","Inner door","Calling the vizier","book jewel","II · The guest calls for help","With the book hidden too, Ghazzali approaches the door through which the household withdrew. He calls in a low voice.","return"),
      ]),
      voyage("The vizier’s mistake","III · A room with two exits","The vizier looks first at the state of the khalif and only later at what the robe hides.",[
        foot("vizier/inner","Inner door","Called back","search","III · The guard follows","Ibn Zukar re-enters the room. Ghazzali covers Keram with the purple robe.","return"),
        foot("vizier/door","Private door","A courtesy","search","III · The guards outside","The vizier shields the room from view and orders the guards to escort the guest to the gates.","release"),
        foot("vizier/divan","Divan","The missing stone","search","III · The servant brings the chain","Ibn Zukar walks over and lowers the cloth. The necklace is gone. He orders an immediate search for his guest.","chain"),
      ]),
      voyage("Back to the market","III · The rendezvous","Ghazzali rehearses a defence of his decision as he makes his way to the disused shop.",[
        foot("flight/door","Private door","A shallow bow","search jewel","II · Concealment and III · The parting","The vizier notices a change in the visitor’s bow. The concealed volume gives Ghazzali a reason to stay upright.","release"),
        foot("flight/gate","Palace gate","An escort out","search shop","III · The order and Ghazzali’s report","Ghazzali later tells Nadia the vizier had him escorted to the gates. The walk back through the palace is omitted.","walk"),
        foot("flight/crowd","Main market","Recognized in the street","shop","III · The walk down","The new storyteller answers a greeting without slowing. In the noise of the market he weighs how to explain the thefts.","walk"),
        foot("flight/side","Smaller market","The quiet turning","shop","III · Off the main market","The meeting place is at the back of a little market. The quiet around it gives him a chance to go in unseen.","shop"),
        foot("flight/shop","Boarded shop","Two lamps","shop","III · The meeting","Nadia has changed clothes. She sees the diamond and the manuscript, learns that the khalif lives and kills Ghazzali.","death"),
      ]),
      voyage("Nadia leaves the palace","II–III · A different exit","An escort takes her back the way she came. The next time she appears she has beaten Ghazzali to the shop.",[
        foot("exit/door","Private door","Refused entry","climb","II · The alternative plan","Sent back as an assistant, Nadia turns from the private door. A guard goes with her.","outside"),
        foot("exit/steps","Outer stairs","Down from the private floor","climb","II · After the second search","Kay specifies the same way back. The steps and gardens retrace her ascent.","outside"),
        foot("exit/water","Lion fountain","Back by the arcade","climb","II · The return by the same way","On the outward walk the arcade brought the party from the second garden to the stair.","outside"),
        foot("exit/grove","Citrus garden","The earlier garden","climb","II · The return by the same way","The retraced route leads back through the horseshoe arch towards the open courtyard.","outside"),
        foot("exit/gate","Palace gate","Out of the palace","climb","II · The return by the same way","This is the limit of the return we can reconstruct from the escort’s way in. Ghazzali’s orders do not establish her next destination.","outside"),
        foot("exit/shop","Boarded shop","Waiting ahead of him","shop","III · Ghazzali opens the low door","The partners had arranged a separate meeting place. Ghazzali finds her there with a change of clothes set out for him.","shop"),
      ]),
      voyage("The second shop","III · Before the midday bells","Nadia makes another change on her way to the water. Follow the clothes that let her step out of the role of a stranger and be recognized again.",[
        passage("clothes/shop","Boarded shop","Leaving the body","III","The purse and the door","She leaves Ghazzali behind and takes his purse. A finder might suppose he died for the money.","second-shop"),
        passage("clothes/change","Second shop","Washing overhead","III","Halfway to the quay","Nadia follows a crooked street and a narrow alley to another rented shop. Here she discards her veil and changes into the clothes of a successful trader.","second-shop"),
        passage("clothes/quay","Abeneven harbour","Two merchants wave","III","The warehouses and the Wake","Nobody interrupts the last part of the walk. She boards openly with both treasures hidden and gives Rafel the news on deck.","cabin"),
      ]),
      voyage("North with the prizes","III–V · The partners’ crossing","The owners can collect their payment in Ferrieres. Finding a buyer for the stone takes them farther, to the house overlooking the port of Sorenica.",[
        passage("prizes/abeneven","Abeneven","A report behind a bolt","III","The stern cabin","Nadia reveals the diamond and book to her partner aboard the Wake. The city in the inset is the port enlarged above it.","cabin"),
        passage("prizes/marsena","Marsena","Ahead of the news","IV","The passage to Marsena and the tavern","The quick crossing brings the partners to the brothers who ordered the killing. Here Rafel also hears that his nephews know their uncle’s part in their support.","payment"),
        passage("prizes/sorenica","Sorenica","The view from the terrace","V","Raina’s view of the quay and her guest","Raina sees a ship hoist the two moons. Soon she is questioning a guest who recognizes a man from Marsena and now gives her name as Lenia Serrana.","name"),
      ]),
      voyage("Folco’s gifts","VI–VII · From Sorenica to Rhodias","A sea passage saves time with a body on board. The partners arrive in Rhodias with a very different offering.",[
        passage("gift/market","Sorenica","The thwarted abduction","VI","The leather seller’s booth","The woman who raised the alarm stands looking at the body of Ziyar. Folco has a use for the remains of so formidable a corsair.","raid"),
        passage("gift/quay","Patriarch’s port","The official abandons his forms","VII","The deep harbour of Filonico","The coastal voyage ends at a port under the Patriarch’s authority. On learning the commander’s identity, the official arranges horses and a cart for the coffin.","coffin"),
        passage("gift/palace","Rhodias","The captive’s testimony","VII","The Patriarch’s audience","Here the body goes to the Patriarch. In the same city the captive diplomat identifies the book from Khatib and the partners earn a reward.","witness"),
      ]),
      voyage("Lenia in the hills","X–XI · A voice in Bischio","The rescue of Antenami gives Lenia an escort. A voice heard in the sanctuary gives her a reason to travel.",[
        passage("hills/sanctuary","Firenta","The wounded man","X","The festival of the spring sun","While Rafel bleeds, instructions reach her through a voice she has heard once before. She passes the advice to the men tending him.","voice"),
        passage("hills/window","Bischio","At the window","XI","The northern approach and the shoemaker’s house","From the road on the hill she looks down on Bischio. In town the voice leads her to a girl sitting in the sunlight with an adult’s book.","window"),
        passage("hills/ranch","Carlo’s ranch","A brother’s welcome","XI","The road to the gate","Carlo recognizes his sister from a distance. She hears her parents’ names again in the names he has chosen for his children.","brother"),
      ]),
      voyage("Elie’s command","XIV–XVI · From the shipyard to the harbour tower","After the fire the city equips the new carrack with fourteen guns. A glimpse of reflected light shows the captain where he can use them.",[
        passage("captain/yard","Seressa","Fire in the Arsenal","XIV","Rafel sees the fire","The danger extends to the whole shipyard. Among those who help save the partners’ carrack is Skandir, who accepts the offer of a passage on her.","passage"),
        passage("captain/beach","Eastern landing","A difficult shore","XVI","Elie remembers the reefs","The captain takes the helm himself to put a force of almost two hundred, including Folco, ashore to the east of Tarouz. He trusts his own judgment more than the local charts.","tower"),
        passage("captain/guns","Harbour tower","A glint through the pines","XVI","The return past the headland","A gun catches the light through the trees. Elie can hit the tower from behind. Its own guns cannot turn to answer him.","tower"),
        passage("captain/port","Tarouz","The harbour burns","XVI","The powder above the harbour","The tower falls. From the road the landing party hears explosions and sees black smoke above the ships. The first sign of help from the sea reaches the men on foot.","gates"),
      ]),
      voyage("Folco and Skandir","XV–XVI · A landing apart from the fleet","Trace Lenia’s crossing and the landward approach. While the ship attacks the harbour from the east, the soldiers face a fugitive ruler and his men.",[
        passage("command/lagoon","Seressa","Lenia boards","XV","The quay across from the Arsenal","Lenia leaves Rafel behind. Sixty vessels prepare to sail into the lagoon. For this passage she has the company of Skandir.","fleet"),
        passage("command/beach","Eastern landing","Beyond the harbour","XVI","Folco comes ashore","A small force lands at the ancient city east of Tarouz. Elie takes the ship back towards the fleet while Folco advances on foot.","hilt"),
        passage("command/stones","Ruins","Zariq without his beard","XVI","The old city by Tarouz","Lenia recognizes the fugitive by his face and his sword. She intervenes when he and Skandir prepare to fight before both companies.","duel"),
        passage("command/city","Tarouz","Through the open gates","XVI","The road from the east and Folco’s terms","The garrison marches out to face the troops from Ferrieres. Folco’s men attack from behind. His interpreters then carry a promise of safe departure to the townspeople.","mercy"),
      ]),
      voyage("The summer ride","XVI · The search for Rafel","Lenia keeps the horse Cerra gives her as she changes escorts. The same horse carries her to the gate where Carlo once had to invite her in.",[
        passage("summer/port","Seressa","Accounts left with Cerra","XVI","The unloading after Tarouz","The partners’ ship comes back with a share of the spoils. Cerra takes charge of the accounts. Rafel has already gone to Firenta.","quay"),
        passage("summer/dinner","Firenta","Dinner with Antenami","XVI","The house given for saving a life","Antenami would rather talk about horses than war. He thinks the absent merchant may have gone to Marsena. His family supplies new guards for the ride west.","pursuit"),
        passage("summer/harbour","Western harbour","The old ship is still there","XVI","The harbour at Basidgio","On the way to the coast Lenia hears Leora again. Finding the Wake at anchor ends the search for a clue to Rafel’s movements.","pursuit"),
        passage("summer/ranch","Carlo’s ranch","The novice and the foal","XVI","The second arrival at the ranch","Carlo notices how much better she rides. He opens the gate before she reaches it. The man she saw schooling a foal comes towards them in the sunlight.","home"),
      ]),
  ];
  const step = (from,to,...via) => ({from,to,via,mode:"land"});
  const sail = (from,to,...via) => ({from,to,via,mode:"sea"});
  const gap = (from,to,why) => ({from,to,break:why});
  return {
    ...view("", "Beyond the rail", "The ship and boat mark successive moments. Rafel’s view ends at the fan. Rock clusters mark the stony shore. Broken arrows show planned rides. Follow the two rented shops down to the harbour. Five pale contours mark the hill above the market. The city and palace are enlarged to show the climb east from the harbour. Relative street positions, buildings and distances are schematic. The framed inset changes scale. Batiara follows the front map in the Russian edition. Other coasts, tracks and the position of the ranch are schematic. No direct line between ports establishes a course or distance.", routes, edition),
    geography: {chart:"land", sources:edition.sources, night:true, climate:"none", symbolScale:.65, cartouche:[211,48],compass:[856,114]},
    scene, anchors,
    land:{coast:[coast],hills,roads,blocks},
    places:{
      regions:{"Later journeys":[27,614,635,317],"The crossing":[0,85,823,523],"Abeneven":[692,20,708,924],"Palace of the Pearl":[992,65,408,433],"Markets":[738,460,660,430]},
      settlements:{
        "Second shop":mark(a.change,0,25),
        ...Object.fromEntries(Object.entries(ports).map(([name,p],i)=>[name,mark(p,...[
          [0,25],[-7,-18],[-32,20],[-7,21],[44,2],[0,-16],[1,-12],[-31,29],
          [-55,1],[0,-18],[-22,20],[42,17],[48,5],
        ][i])])),
        "Carlo’s ranch":mark([393,715],0,-14),
        "Silver Wake":mark(a.ship,0,44),"Last glimpse":mark(a.sight,0,-86),
        "Majriti beach":mark(a.beach,-2,43),"Al-Siyab rides off":mark(a.inland,-39,40),
        "One man returns":mark(a.rower,0,43),"East under lights":mark(a.east,-7,40),
        "Abeneven harbour":mark(a.port,-34,-38),"Kindath lodging":mark(a.quarter,0,33),
        "Main market":mark(a.square,0,33),"Food stall":mark(a.stall,-16,30),
        "Storytellers’ carpet":mark(a.carpet,0,44),"Market temple":mark(a.prayer,0,32),
        "Teaching court":mark(a.lesson,0,32),"Smaller market":mark(a.small,0,39),
        "Boarded shop":mark(a.shop,-8,33),"Great temple":mark(a.temple,0,32),
        "Palace gate":mark(a.gate,-8,37),"Citrus garden":mark(a.grove,0,28),
        "Lion fountain":mark(a.fountain,0,33),"Outer stairs":mark(a.steps,-6,-36),
        "Private door":mark(a.door,0,17),"Divan":mark(a.divan,0,35),
        "Fireplace":mark(a.fire,0,20),"Inner door":mark(a.inner,0,25),
      },
      titles:{
        "Middle Sea":[526,66,0,27,"sea"],"Rafel at the rail":[172,363,0,15,"sea"],"Lights out":[61,314,0,15,"sea"],
        "Four aboard":[443,396,0,15,"warning"],"Majriti coast":[183,543,0,27,"polity"],
        "Nadia and her companion":[595,580,0,16,"plain"],"Coast road":[708,450,-13,15,"plain"],
        "Dashes show planned rides":[792,806,0,15,"warning"],
        "Two days south":[739,700,90,17,"warning"],"Two days east":[847,909,0,17,"warning"],
        "Avoiding villages":[783,849,0,15,"plain"],
        "Batiara":[397,676,0,15,"polity"],"Ferrieres":[112,659,0,14,"polity"],
        "Later journeys":[553,672,0,20,"sea"],"III – XVI":[553,695,0,17,"sea"],
        "Then north":[1091,904,0,18,"warning"],"Landward gates":[995,807,0,15,"plain"],
        "Abeneven":[1168,54,0,31,"polity"],"Palace of the Pearl":[1153,304,0,17,"polity"],
      },
    },
    passages:[
      {from:"Silver Wake",to:"Last glimpse",via:[bay([479,356])],mode:"sea"},
      {from:"Last glimpse",to:"Majriti beach",via:[bay([760,489])],mode:"sea"},
      step("Majriti beach","Al-Siyab rides off",bay([771,667])),
      gap("Al-Siyab rides off","Storytellers’ carpet","The circuit and the landward entry are plans. Nadia next sees the rider in the square."),
      {from:"Majriti beach",to:"One man returns",via:[bay([615,510])],mode:"sea"},
      {from:"One man returns",to:"Silver Wake",via:[bay([366,386])],mode:"sea"},
      {from:"Silver Wake",to:"East under lights",via:trail.map(bay),mode:"sea"},
      {from:"East under lights",to:"Abeneven harbour",via:[[810,264],[835,313]],mode:"sea"},
      step("Abeneven harbour","Main market",[829,397],[846,460],[895,494]),
      gap("Majriti beach","Kindath lodging","The road before daybreak is planned. Nadia reappears in town after an unreported ride."),
      step("Kindath lodging","Main market",[808,559],[842,535]),
      step("Main market","Food stall",[877,606]),
      step("Food stall","Storytellers’ carpet",[950,646]),
      step("Main market","Storytellers’ carpet",[970,619]),
      step("Storytellers’ carpet","Market temple",[1118,624]),
      step("Teaching court","Great temple",[936,682],[945,571],[971,508],[950,470]),
      step("Great temple","Palace gate",[1008,403]),
      step("Palace gate","Citrus garden",[1110,405]),
      step("Citrus garden","Lion fountain",[1238,383]),
      step("Lion fountain","Outer stairs",[1244,349],[1285,330]),
      step("Outer stairs","Private door",[1337,276],[1337,224]),
      step("Private door","Divan",[1249,212]),
      step("Divan","Fireplace",[1195,180]),
      step("Fireplace","Inner door",[1171,134]),
      step("Inner door","Private door",[1144,182],[1248,201]),
      gap("Private door","Palace gate","Ghazzali reports being escorted to the gates without giving the path inside the palace."),
      step("Palace gate","Main market",[1008,403],[963,444],[971,508]),
      step("Main market","Smaller market",[970,619],[1031,654],[1107,654]),
      step("Smaller market","Boarded shop",[1254,767]),
      gap("Palace gate","Boarded shop","Nadia is already at the shop when Ghazzali arrives. Her path there is unreported."),
      step("Boarded shop","Second shop",[1287,756],[1121,688],[1091,615],[1124,584]),
      step("Second shop","Abeneven harbour",[1071,546],[1050,542],[1023,510],[991,492],[918,485],[875,445],[846,413]),
      sail("Abeneven","Marsena",[93,843],[71,795],[77,753]),
      sail("Marsena","Sorenica",[165,725],[217,748],[248,804],[337,827]),
      sail("Sorenica","Patriarch’s port",[356,816],[315,791]),
      step("Patriarch’s port","Rhodias",[358,765],[382,782]),
      step("Firenta","Bischio",[330,682],[337,694]),
      step("Bischio","Carlo’s ranch",[353,695],[367,693],[387,700]),
      sail("Seressa","Eastern landing",[469,686],[467,738],[498,786],[546,829]),
      sail("Eastern landing","Harbour tower",[550,854],[522,846],[486,849]),
      sail("Harbour tower","Tarouz",[445,854],[423,864]),
      step("Eastern landing","Ruins",[596,890],[575,898]),
      step("Ruins","Tarouz",[516,896],[474,904]),
      step("Seressa","Firenta",[417,643],[381,652],[335,649]),
      step("Firenta","Western harbour",[288,660],[262,669]),
      gap("Western harbour","Carlo’s ranch","Lenia leaves the harbour for Carlo’s. He guesses where she left her escort. The account skips straight to her approach."),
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
    ["boat", 3, "Boat lowered", "14", "Three men and one woman will make the crossing."],
    ["land", 5, "Four ashore", "14, 16, 39", "The narrator sends four to the beach. Nadia later accounts for each of the men who came with her.", "main", true],
    ["ride", 6, "Al-Siyab rides off", "16–19", "Nadia watches him leave with the men who met them. The turn towards Abeneven lies ahead."],
    ["row", 7, "One rows back", "39", "Nadia’s thoughts turn from Rafel’s private life to the boat. One man is rowing back alone."],
    ["gone", 6, "Already inland", "39", "The account of the three men takes us back to the departure Nadia watched.", "recap"],
    ["sight", 4, "Lost from the rail", "45", "Rafel loses sight of the boat on the outward crossing. Only here do we learn how much of the landing he must take on trust.", "flashback", true],
    ["fast", 8, "Boat made fast", "46", "The boat returns to the Silver Wake before Rafel gives the order.", "main", true],
    ["order", 9, "Weigh anchor", "46", "Rafel tells Elie to get the ship under way for the east."],
    ["lit", 10, "Lights again", "46–48", "Elie has the lamps relit. Now it suits them to be seen sailing in the guise of merchants."],
  ];
  const edition = reading(["court","market","family","climb","crown","book","jewel","search","shop"],false,Object.keys(laterChapters));
  const {sources, scene} = edition;
  const events = scenes.map(([id,t,name,units,note,narrativeRole = "main",major], i) => ({
    id, t, name, order: i + 1, readingOrder: i + 1, segment: "action", orderSegment: "telling",
    track: "crossing", date: major ? "Unit " + units.split(/[–,]/)[0] : undefined, narrativeRole, major,
    kind: major ? "revelation" : "milestone", books: [title], ...cite(units, note),
  }));
  function add(id, t, track, name, key, chapter, moment, detail, narrativeRole = "main", kind = "milestone") {
    const order = events.length + 1;
    events.push({id, name, t, order, readingOrder: order, orderSegment: "telling", segment: "action", track,
      date: kind === "milestone" ? undefined : chapter, books: [title], narrativeRole, kind, major: kind !== "milestone",
      ...(["walk","shelter"].includes(id) && {certainty:"inferred"}),
      ...(key ? scene(key,"Chapter " + chapter + " · " + moment,detail) : edition.translated(chapter,moment,detail))});
  }
  // The same chain is discovered in Chapters I and III. The earlier
  // telling gives the consequence before we have even met the guest in town.
  add("divan",26,"court","A robe on the divan","court","I","The vizier imagines a rival’s letter",
    "Kay jumps to a later morning. The vizier looks down at the covered khalif. Someone he should have detained has already gone.", "main","revelation");
  add("glint",27,"court","Gold in the hearth","court","I","End of the vizier’s first scene",
    "A servant finds a chain behind the fire. What was attached to it, and who removed it, will emerge only in the audience.");
  add("shelter",11,"nadia","Kindath lodging","market","I","A friend of Rafel in Abeneven",
    "The telling starts again before the palace crisis. Nadia can lie low among the Kindath while waiting for the other traveller.", "flashback");
  add("carpet",13,"story","The storyteller","market","I","Third morning after Nadia’s arrival",
    "Nadia spots Ghazzali among the tellers. His carpet and the way he wraps his turban help him pass for a traveller from the south.");
  add("trade",12,"crossing","A silent encounter","market","I","First day recalled in the square",
    "Nadia remembers seeing Rafel arrange delivery of goods to the ship. Neither partner acknowledged the other.", "flashback");
  add("bowl",14,"nadia","The bowl goes round","market","I","After the tale of the goats",
    "Nadia takes over the collection. Before the crowd she asks Ghazzali for work and gives her rehearsed name, Enbilcar.", "main","convergence");
  add("prayers",15,"nadia","Midday bells","market","I","The temple near the market",
    "The pair follow the crowd to a temple. A man who sells glimpses of the future needs observers to see him at prayer.");
  add("student",16,"story","A court listener","family","II","The courtyard lesson",
    "Among the paying students Ghazzali thinks he recognizes a palace man by the way he moves. The subject is the fall of empires.");
  add("summons",17,"story","An invitation","family","II","A morning caller",
    "The summons takes five days. Ghazzali had imagined a longer wait. By now Nadia has moved to his quarters.");
  add("temple",18,"story","The uphill walk","climb","II","The forecourt of the great temple",
    "Coming up from the market and port, the storyteller looks back and picks out their vessel among the boats.");
  add("outside",19,"nadia","The closed door","climb","II","Outside the private room",
    "Guards exclude the assistant. Nadia withdraws with an escort, leaving the alternative plan to Ghazzali.", "main","divergence");
  add("purse",20,"court","Three glasses","crown","II","The vizier’s purse",
    "The vizier gives the guest a purse. Ghazzali counts three glasses beside the wine, a difficulty they had foreseen on board.");
  add("gem",21,"story","Keram’s diamond","jewel","II","The khalif enters",
    "The famous green stone hangs on its owner’s chest. The sight of it gives Ghazzali a new idea.", "main","discovery");
  add("alone",22,"court","Attendants leave","crown","II","Keram dismisses his vizier",
    "The khalif dismisses his vizier, the guard and the servant. The two men are alone.");
  add("wine",23,"story","A changed dose","jewel","II","Wine at the low table",
    "Ghazzali abandons the terms of the commission. He hopes to leave Keram alive and escape with the stone.");
  add("volume",24,"story","Ibn Udad’s hand","book","II","The inscription and Keram’s confession",
    "Keram shows him an autograph manuscript stolen at his orders. Ghazzali thinks of his father’s horror when news of the theft reached Almassar.");
  add("thefts",25,"story","Two thefts","jewel book","II","The divan and the fireplace",
    "The khalif is still breathing. Ghazzali takes the diamond and manuscript and throws the chain behind the fire.", "main","revelation");
  add("return",25.5,"court","The vizier returns","search","III","Through the inner door",
    "When the vizier comes back the guest covers Keram to the chin. The robe hides the missing stone.");
  add("release",26,"court","Escorted out","search","III","Guards at the outer door",
    "The vizier sends the visitor away with an escort. We have caught up with the divan scene from Chapter I.", "recap");
  add("chain",27,"court","The bare chain","search","III","The fire needs tending",
    "The chain comes to light again in the telling. Ibn Zukar pulls down the robe and sees that the diamond has gone.", "recap","discovery");
  add("alarm",28,"court","A hunt ordered","search","III","The leader of the guards",
    "The vizier orders the guard commander to find the man he let leave. The text gives no synchronized clock for the pursuit.");
  add("walk",26.5,"story","Through the stalls","shop","III","After the change of viewpoint",
    "Back with Ghazzali on his way out, we hear him revise the argument he means to put to his partners. The exact timing against the alarm is uncertain.", "flashback");
  add("shop",29,"nadia","A shuttered shop","shop","III","At the back of a smaller market",
    "Nadia is already waiting in different clothes. The change of costume laid out for Ghazzali implies that the two are to return to the ship separately.");
  add("proof",30,"story","Both prizes shown","shop","III","The two lamps",
    "Ghazzali shows first the stone and then the manuscript. Nadia keeps asking whether the khalif is dead.");
  add("death",31,"nadia","Nadia’s verdict","shop","III","The scissors and the change to Nadia’s viewpoint",
    "Nadia kills Ghazzali. In the next passage she weighs his breach of their agreement and the danger of pursuit. The ebook sample ends during that reckoning.", "main","death");

  // The earlier crossing of ibn Rusad and the dated winter dispatch
  // interrupt the march from the first spring to the second.
  function next(chapter, id, t, track, name, moment, detail, role, kind) {
    add(id,t,track,name,null,chapter,moment,detail,role,kind);
  }
  next("III","second-shop",31.5,"nadia","A second shop","An alley under the laundry",
    "Nadia takes Ghazzali’s purse to suggest a robbery. Halfway to the quay she reaches another rented shop. Here she leaves the purse for the man who sheltered her and changes into clothes in which she can trade openly.");
  next("III","cabin",32,"nadia","The bolted cabin","The stern of the Silver Wake",
    "After changing again in a second rented shop, Nadia reaches the ship. She tells Rafel of the partial dose and Ghazzali’s death. With the door bolted she shows him both prizes. The book, even more than the diamond, makes his hands shake.");
  next("III","dose",33,"crossing","Enough poison","Rafel explains his instructions",
    "Ghazzali had never killed before. Fearing that his nerve would fail, Rafel let him believe it would take the whole vial. By evening Keram is dead despite the guest’s attempt to spare him.","main","revelation");
  next("III","choice",34,"nadia","Beyond Marsena","The offer to leave her in port",
    "Rafel has buyers in mind in Batiara. Twice she has stayed behind on such voyages. This time Nadia decides to accompany him even when she learns how close the journey will take her to her old home.");
  next("IV","payment",35,"court","The employers pay","The brothers in the tavern in Marsena",
    "The Wake has outrun the news. Zariq and Ziyar ibn Tihon learn of the success from the partners. They leave the disposal of Ghazzali’s share to Rafel.");
  next("IV","nephews",36,"crossing","An uncle expected","Gaelle on the way to the gate",
    "Gaelle has finally told the boys where the money comes from. Rafel will see his nephews in the morning. Their father has been missing for years.","main","revelation");
  next("V","capture",-1,"scholars","Papers at sea","The diplomat leaves Khatib",
    "Nearly a year earlier, pirates caught a ship bound for Almassar. One read Asharite. Ibn Rusad had little time to sort the dangerous papers from those that might establish his value to a captor.","flashback");
  next("V","name",37,"nadia","Lenia Serrana","Raina questions her visitor in Sorenica",
    "Nadia has followed a man she remembers from the tavern in Marsena. Asked about her origins in the Vidal house, she answers with the name of the girl taken from a farm in Batiara.","main","revelation");
  next("V","refusal",38,"court","Raina declines","Tamir tries on the diamond",
    "Tamir puts on the stone, but Raina Vidal cannot risk possession. Folco jokes about his wife’s reaction if he lets the opportunity slip. He and the merchant arrange to talk privately.");
  next("VI","price",39,"crossing","A price for the stone","The walk down the corridor",
    "Rafel carries the box two doors down to Folco. They agree on a sum that makes both partners wealthy. The sale puts the trophy of a murdered khalif into a commander’s hands.");
  next("VI","signal",40,"nadia","A silent warning","The leather stall and the hood",
    "Tamir stops to look at gloves. A voice in Lenia’s mind warns her to turn. She snatches off her hood to signal Folco, draws her knife and faces the attackers.","main","discovery");
  next("VI","raid",41,"court","Ziyar falls","The market after the attempted abduction",
    "The raiders never touch Tamir. Among the bodies on the ground lies one of the two men who paid for Keram’s murder. Zariq will have to reckon with the loss of his brother.");
  next("VII","coffin",42,"court","A coffin ashore","The port official and the cart",
    "Folco wants to present Ziyar’s body in Rhodias. A port official abandons his paperwork when he learns whose passage he is delaying. He supplies a cart for the coffin and horses for the party.");
  next("VII","witness",43,"scholars","The book recognized","Ibn Rusad before the High Patriarch",
    "The captive identifies the copy of Ibn Udad’s work stolen from Khatib. The sight almost brings him to his knees. His testimony secures a reward for the partners who brought the manuscript.","main","convergence");
  next("VII","surname",44,"nadia","A question of names","Antenami Sardi’s call",
    "Antenami knows a man who deals in horses and shares Lenia’s surname. She tries to dismiss the possibility of kinship. The question stays with her.");
  next("VII","exile",45,"scholars","An exile looks down","The scholar in di Vigano’s palace",
    "A scholar from Sarantium sees his own body after taking his life. Beside the diplomat’s complaints of captivity Kay sets another man’s grief over the loss of an entire city.");
  next("VIII","alias",46,"crossing","A merchant’s alias","Ricci recalls his father in Seressa",
    "Rafel tells the acting duke of trading for his murdered father. The name he used in those days is the detail that convinces Ricci. A private memory has opened a door in the council city.");
  next("VIII","fog",47,"nadia","Voices in the fog","From the tavern to the landing",
    "Two men follow Lenia towards her boat. She hears strangers challenge them but cannot see the encounter. Her boatman wants to leave before they discover who else is in the fog.");
  next("IX","apology",48,"court","Cerra apologizes","The adviser’s visit after the reception",
    "Guidanio Cerra comes to apologize to Lenia. What he regarded as a precaution she experiences as an affront to her ability to look after herself.");
  next("IX","stranded",41.5,"court","The empty sea","Ayaash watches the water",
    "Back on the coast after the raid in Sorenica, Farai’s son waits for a galley that will never come. Its crew have chosen flight to the east over reporting Ziyar’s loss in Tarouz.","flashback");
  next("IX","ciotto",49,"crossing","Ciotto’s questions","The interview after the attack",
    "Branco Ciotto wants to know what Folco seeks from Seressa. His captive reminds him of the shipbuilding order the city could lose by treating a merchant this way.");
  next("IX","daughters",49.5,"nadia","A costly retreat","The audience with the Senior Daughter",
    "While Rafel faces his questioner, Lenia tests another sort of power. She asks what rich families pay for seclusion and prayers. Cerra waits outside to see to the horses.");
  next("IX","rescue",50,"court","A knock at the door","Folco confronts Ciotto",
    "Ciotto cannot keep Folco out. An attack on a man of his company gives Folco grounds to expose the councillor before the Twelve. He prescribes a substantial apology to Rafel.");
  next("X","sardi",51,"court","A sword in Firenta","Spring festival in the sanctuary",
    "The priest’s warning comes too late for Versano. The conspirators expect a rising against the Sardi once news spreads. With Piero and Antenami alive, the city turns on the plotters instead.");
  next("X","wound",52,"crossing","In the blade’s path","A throwing knife and a sword",
    "Lenia’s knife stops a second attacker, but the unarmed man who stepped into his path is already badly wounded. Rafel asks that someone take his parents to Marsena.","main","convergence");
  next("X","voice",53,"nadia","A second voice","Instructions for the physician",
    "Lenia repeats advice relayed through the voice she heard in Sorenica. There may still be time to stop the bleeding. Folco urges the physician to try. The messenger says the advice came from another woman.");
  next("XI","window",54,"nadia","The child at the window","A shoemaker’s family in Bischio",
    "Seeking the woman who speaks in her mind, Lenia comes upon a little girl with a large book. She hears Leora before the child looks up and greets her aloud.","main","revelation");
  next("XI","brother",55,"nadia","Carlo at the gate","A rider on the ranch road",
    "Carlo recognizes his sister after more than twenty years. He tells her when their mother died. His children bear the names of his and Lenia’s parents, Strani and Aura. The gate is still closed when he offers her a home.");
  next("XI","lessons",56,"nadia","A patient teacher","The horses at Carlo’s ranch",
    "Carlo begins teaching her to ride better. He has more difficulty taking in the idea that his sister intends to sail to war and use the weapons she has learned to handle.");
  next("XI","grove",57,"court","Two older graves","Ayaash in the lands of Cassiano",
    "Ayaash tries to find work among men of his own faith. Afraid of losing their land, two brothers kill him. The names on the nearby graves are the same two names we have just heard from Carlo.");
  next("XII","commission",58,"court","A commander named","Summer news of the expedition",
    "The High Patriarch has appointed Folco to command. He can produce documents promising ships and sailors from Seressa. Zariq faces the prospect of an assault without his brother.");
  next("XII","hunt",59,"nadia","The duchess’s hunt","Corinna questions Lenia",
    "News of the woman serving Folco travels between Macera and Acorsi. Out hunting, Lenia takes issue with the duchess’s questions even as Leora’s curiosity intrudes on their conversation.");
  next("XII","searchbrother",60,"crossing","Sardi’s agents","Piero’s desk in Firenta",
    "Rafel asks Piero to trace his missing brother, who may have changed his name. The search begins in Marsena. Rafel also sends Ghazzali’s family the dead man’s share of the assassination fee.");
  next("XIII","share",61,"court","Tamir’s share","Raina considers the harvest festival",
    "Tamir has adopted the worship of Jad in Cassiano. She accepts an offer for her stake in the Vidal businesses. Raina now has to raise the money to bring the whole fortune under her control.");
  next("XIII","envoy",62,"nadia","News in the corridor","The hunting lodge in Ferrieres",
    "The envoy tells Lenia that Asharias will send Zariq no help. He asks that the townspeople be spared. She repeats his words as closely as she can to Folco.","main","revelation");
  next("XIV","fire",63,"crossing","Fire at the Arsenal","Rafel sees flames in Seressa",
    "Wind threatens to spread a fire from the partners’ new carrack through the shipyard. Rafel raises the alarm and runs to the ship. By the time he can breathe easily again he is soaked.");
  next("XIV","skandir",64,"court","Skandir’s intervention","The confrontation with Ciotto",
    "Skandir has saved the vessel. He takes the decision over Ciotto’s fate out of the hands of Seressa. The council must find a new member before the fleet can sail.");
  next("XIV","passage",65,"crossing","Passage to war","An invitation in the Arsenal",
    "Rafel invites Skandir to bring his men aboard the very ship he has saved. Later Cerra offers to pay for insurance in exchange for a share in her future trade.");
  next("XV","fleet",68,"nadia","Sixty vessels","Across from the Arsenal",
    "Lenia embraces Rafel on the quay and boards the new carrack. Elie takes her out with the fleet. At the first dark landing Rafel stayed with the ship. Now he is the one left on shore.","main","divergence");
  next("XV","letter",66,"crossing","A demand","The letter after the autumn dreams",
    "Kay turns back to Rafel’s memories of protecting his little brother. Now he demands letters releasing Gaelle from the marriage and reassuring their parents, and a deposit to support the boys.","flashback");
  next("XV","answers",67,"crossing","Two replies","A winter return to Seressa",
    "The messenger brings proof of the bank deposit and two letters for Marsena. There is no letter for Rafel himself.");
  next("XV","march",69,"court","False numbers","Ibn Zukar sends troops towards Tarouz",
    "Now khalif in Abeneven, the former vizier reads Gurçu’s favour as licence to act. He sends two thousand men towards Tarouz and lets spies hear of a larger force.");
  next("XV","free",70,"crossing","Gaelle’s answer","The visit to Marsena",
    "The money has arrived. Gaelle has no wish to exchange her freedom for another marriage, even to Rafel. She listens as he tries to explain what he fears Lenia wants from the war.");
  next("XV","legacy",87,"court","Raina’s legacy","A house overlooking the strait",
    "Kay looks far ahead to Raina’s death in Asharias. The decree allowing the Kindath to settle in the east survives Gurçu and his son. People associate it with the dying woman.","main");
  next("XVI","beard",69.5,"court","No red beard","Zariq in late winter",
    "The telling returns to the threatened city. As people flee inland, Zariq orders checks of the walls, guns and provisions. He takes a more personal precaution too, shaving off his red beard.","flashback");
  next("XVI","ambush",71,"court","West of Abeneven","The Esperañan landing",
    "Carvajal lands men near the strand where the Wake put four ashore a year earlier. Soldiers from Abeneven wait for his boats to leave before attacking. At sea only a few of his vessels escape.");
  next("XVI","hilt",72,"nadia","The familiar sword","In the ancient ruins near Tarouz",
    "Despite the change of clothes and the missing beard, Lenia recognizes Zariq. She has met him twice before, in Almassar and Marsena. Even the hilt of his sword is familiar.","main","discovery");
  next("XVI","duel",73,"nadia","A duel cut short","The circle of onlookers",
    "Before Skandir and Zariq can fight their duel, Lenia intervenes. She disables the khalif with her knife. Folco later explains why he wanted Skandir to have the credit and the reward for killing him.");
  next("XVI","tower",74,"crossing","Above the pines","The view of the harbour tower",
    "Elie glimpses the tower through the trees. In sheltered water he can turn the carrack, fire from both sides and raise his aim by shifting the crew’s weight. The tower falls.");
  next("XVI","retirement",87,"crossing","Elie retires","Elie’s last home",
    "The account of the bombardment gives way to Elie’s later life. He settles in a little house beside the ranch near Bischio and lives to see the next generation take responsibility for the horses.");
  next("XVI","gates",75,"court","The gates open","The road east of Tarouz",
    "Back outside Tarouz, Folco and Skandir see the defenders turn west to face the larger force from Ferrieres. Their own men can attack from behind.","flashback");
  next("XVI","mercy",76,"court","Terms for the city","The message to the townspeople",
    "Folco sends interpreters to offer safe departure without valuables. Anyone harming the people as they go will answer to him. The conquerors strip the city and take the surviving ships.","main","convergence");
  next("XVI","quay",77,"nadia","Cerra’s horse","Lenia lands in Seressa",
    "Cerra, now a partner in the carrack, undertakes to supervise the unloading and the accounts. Lenia accepts a horse from him and goes inland in search of Rafel.");
  next("XVI","pursuit",78,"nadia","Old ship","From Firenta to the coast",
    "Antenami thinks Rafel might be in Marsena. Lenia rides to the harbour where the Silver Wake is lying. Finding the old vessel still there, she gives up following clues and turns towards Carlo.");
  next("XVI","home",79,"nadia","Home at last","The ranch in summer",
    "This time Carlo opens the gate before Lenia reaches it. The novice she has seen schooling a foal is Rafel. Her business partner has been waiting at the very place she chose for herself.","main","convergence");

  const event = id => events.find(e => e.id === id);
  function tour(name, time, note, ids) {
    const stops = ids.split(" ").map(event);
    return {name,time,note,refs:[...new Set(stops.flatMap(e => e.refs))],stops:stops.map(e => e.name)};
  }
  const routes = [
    tour("From darkness to light","I · Retail units 12–48","Follow the telling through the parting on the beach. The cut to Rafel at the rail takes us back to the outward crossing.",
      scenes.map(s => s[0]).join(" ")),
    tour("Enbilcar’s employment","I–III · From the strand to the rendezvous","Nadia can pass as a stranger even in front of Rafel. It is as a boy taken on in public that she approaches the private door.",
      "land ride shelter trade carpet bowl prayers outside shop death"),
    tour("A storyteller enters court","I–II · The making of a reputation","One path to Keram runs through the market audience and the more select company of a courtyard class.",
      "ride carpet bowl prayers student summons temple outside purse"),
    tour("What the robe covers","I–III · Two accounts of the alarm","Read the vizier’s first glimpse of disaster, then trace how one dismissal makes the next possible.",
      "divan glint purse alone return release chain alarm"),
    tour("An unsanctioned bargain","II–III · The thefts","Follow the shifting value of the prizes from the khalif’s entrance to the argument in the shop.",
      "gem wine volume thefts walk shop proof death"),
    tour("The two prizes","II–VII · Khatib, Abeneven and Batiara","Follow what becomes of each theft. A commander can afford to buy the stone. Pirates bring a captive west who can identify the manuscript for its new owner.",
      "volume thefts proof second-shop cabin capture refusal price coffin witness"),
    tour("A family in Marsena","III–XV · Care and obligation","The line of support for two children runs from a proposed stop in port through a banker’s search and a messenger’s winter journey.",
      "choice nephews wound searchbrother letter answers free"),
    tour("A missing commander","IV–XVI · The two rulers of Tarouz","The brothers plan to profit from a death in Abeneven. The loss of one of them in Sorenica alters the succession and the odds of surviving a war.",
      "dose payment signal raid stranded grove commission envoy march beard ambush hilt duel"),
    tour("A voice with no face","VI–XVI · Lenia and Leora","The voice first saves Lenia time to react, then carries a stranger’s advice to a wounded man. Follow Lenia’s search for the speaker and the house she finds beyond Bischio.",
      "signal surname wound voice window brother lessons hunt duel pursuit home"),
    tour("Building a second ship","VIII–XVI · The Arsenal and its customers","The merchant’s past gives him access to Ricci. A rival tries to exploit the order for the carrack. War tests whether the men who risk money on the ship will see a return.",
      "alias ciotto rescue fire skandir passage fleet tower quay"),
    tour("An expedition in pieces","XII–XVI · Three commands","News from the east, a feint in the west and the approach by land and sea give Folco the chance to dictate what happens to the people of Tarouz.",
      "commission envoy fleet march beard ambush hilt tower gates mercy"),
    tour("Who can offer protection?","VIII–X · Advisers and guards","Lenia resists covert supervision in Seressa. Ciotto’s men injure an escort. In Firenta the defenders of the Sardi include a man without a weapon.",
      "fog apology ciotto daughters rescue sardi wound voice"),
    tour("Lives in exile","V–XV · In other people’s cities","Two scholars describe the cost of displacement from opposite sides of a conquest. The Vidal women face a choice about selling, staying or going east.",
      "capture name refusal witness exile share legacy"),
    tour("A place to return to","III–XVI · Lenia’s two arrivals","Compare the two welcomes at Carlo’s gate. In between she chooses a dangerous voyage while other people make their own arrangements for a future on land.",
      "choice name surname brother lessons fleet free retirement quay pursuit home"),
  ];
  const tick = (t,label,segment = "action") => ({t,label,segment,major:true});
  const link = (from,to,kind,label,evidence) => ({from,to,kind,label,books:[title],...evidence});
  return {
    ...view("-timeline","Two departures",
      "Read right for the telling and up for the action. Kay gives us the danger at court before the audience, the voyage of a captive long after his capture and a glimpse of old age before the war is over. Select a route to follow one thread across the interruptions.", routes, edition),
    geography: {
      chart: "timeline", archetype: "warp", sources, calendar: "Chapters I–XVI · One spring to the next summer", cartouche: [297,50],
      chronology: {
        basis: "Scenes run from left to right in reading order. Height gives a relative sequence, allowing a deep return to the previous year in V. Beyond the summer reunion, Raina’s and Elie’s later lives share a band whose internal order is unknown.",
        uncertainty: "The scale gives no elapsed durations. The timing of Ghazzali’s walk against the alarm is uncertain. The parallel encounters in Seressa and actions on the two coasts in XV–XVI follow the telling where there is no common clock.",
        travel: "The first spring journey takes the partners north. Fleet preparations continue into winter. The return from Tarouz ends in a summer ride. The chart enlarges the landing and audience to compare repeated moments.", refs: sources.map((_,i)=>i),
      },
      warp: {
        mode:"narrative",readingScale:{unit:"passage",segments:[{id:"telling",t0:0,t1:events.length+6}]},
        storyScale:{unit:"moment",segments:[{id:"action",t0:-3,t1:94}]},storyLabel:"Order of events",
        storyTicks: [tick(-1,"Captivity"),tick(5,"Landing"),tick(14,"Market"),tick(22,"Audience"),tick(31,"Shop"),
          tick(38,"Sorenica"),tick(46,"Seressa"),tick(54,"Bischio"),tick(61,"Harvest"),tick(68,"Fleet"),tick(74,"Tarouz"),tick(79,"Summer"),tick(87,"Years on")],
      },
      axis:{label:"Order of telling",ticks:[
        ["land","I · Landing"],["glint","The chain"],["student","II · Lessons"],["thefts","The thefts"],["death","III · The shop"],
        ["name","V · Lenia"],["witness","VII · Rhodias"],["ciotto","IX · Seressa"],["window","XI · Leora"],
        ["envoy","XIII · Envoy"],["fleet","Fleet"],["hilt","Tarouz"],["home","Home"],
      ].map(([id,label])=>tick(event(id).order,label,"telling"))},
      tracks:[
        {id:"crossing",label:"Rafel and the ships",tint:"#315875",kind:"thread"},
        {id:"nadia",label:"Nadia / Lenia",tint:"#963b30",kind:"personal"},
        {id:"story",label:"Ghazzali",tint:"#28664e",kind:"personal"},
        {id:"court",label:"Courts and war",tint:"#764578",kind:"faction"},
        {id:"scholars",label:"Exile",tint:"#8a5826",kind:"thread"},
      ],
      events,
      annotations:[
        {at:[185,201],width:300,title:"One chain, two tellings",text:"A glint of gold in I becomes evidence in III. Between the two sightings we learn who wore the diamond and why a guest took it."},
        {at:[185,343],width:284,title:"The merchant stays aboard",text:"Nadia sees the rider leave. Only afterwards do we learn that Rafel lost sight of the boat before it landed. Read the fall to the rail as a step back in time."},
        {at:[584,140],width:293,title:"A captive from the east",text:"The long fall goes back nearly a year. An encounter with pirates puts the right man in Rhodias to authenticate the stolen book."},
        {at:[817,717],width:305,title:"Two generations of names",text:"Carlo has named his children for his parents. When a stranded raider dies beside two graves, we have just learned to recognize the names on the stones."},
        {at:[1016,558],width:296,title:"Old age before victory",text:"We know where Elie will spend his last years before we know who will survive the fighting at the gates. Follow the line down from retirement to the road into Tarouz."},
      ],
      links:[
        link("ride","gone","convergence","One departure",cite("16, 39","Nadia counts the absent man again as the rower returns.")),
        link("fast","order","causal","Safe aboard",cite("46","Once they secure the boat, Rafel orders Elie east.")),
        link("glint","chain","foreshadow","The same chain",scene("court search","I and III · The servant and the fire","The first sighting anticipates the discovery after Ghazzali leaves.")),
        link("student","summons","foreshadow","Notice at court",scene("family","II · The courtyard discussions","A court visitor attends the lecture before the invitation arrives.")),
        link("gem","wine","causal","A new plan",scene("jewel","II · The sight of the diamond","Ghazzali hopes to reduce the pursuit by sparing the khalif.")),
        link("proof","death","causal","The price",scene("shop","III · The meeting in the empty shop","Ghazzali has made a decision reserved for all the partners. Nadia considers him too dangerous to keep alive.")),
        link("cabin","dose","causal","The dose explained",edition.translated("III","The bolted cabin","Nadia’s report of a reduced dose prompts Rafel to explain what he had told Ghazzali.")),
        link("signal","raid","causal","A signal in time",edition.translated("VI","Tamir at the glove stall","The warning gives Lenia time to signal the waiting soldiers before the raiders can reach Tamir.")),
        link("ciotto","rescue","causal","A wounded escort",edition.translated("IX","Folco at the door","The injury to his escort gives Folco leverage over the councillor who arranged the abduction.")),
        link("wound","voice","causal","An appeal to try",edition.translated("X","The bleeding in the sanctuary","The severity of the wound brings a message that Lenia must repeat aloud if the physician is to attempt a rescue.")),
        link("letter","answers","causal","Terms met",edition.translated("XV","Return of the agent","Rafel’s demand specifies exactly what his brother must send back with the courier.")),
        link("hilt","duel","causal","Identity exposed",edition.translated("XVI","The warriors at the ruins","Lenia identifies the fugitive. Once the leaders know whom they have caught, a duel offers a way to spare the men on both sides.")),
      ],
    },
  };
}

// A parent named only in a memory is still a parent. A rumour about
// children stays outside the tree, even if one of the counts agrees.
function kin() {
  const edition = reading(["share", "exile", "court", "market", "family", "crown", "book", "jewel", "shop"],false,["III","IV","V","VI","X","XI","XII","XIII","XV","XVI"]);
  const {sources, scene} = edition;
  const nodes = [], edges = [], unions = [];
  const card = (id, x, y, name, epithet, house, evidence, options = {}) =>
    nodes.push({id, at: [x, y], name, epithet, house, w: 169, h: 54, size: 15, ...evidence, ...options});
  const cast = (section, note) => ({locator: "Principal Characters · " + section, refs: [1], note});
  const group = {kind: "lineage"};
  const lead = {solid: true, major: true};
  const {translated} = edition;
  const related = (...claims) => ({
    refs: [...new Set(claims.flatMap(c => c.refs))], locator: claims.map(c => c.locator).join(" · "),
    note: claims.map(c => c.note).join(" "),
  });
  const small = {size:13, w:126, h:47};
  card("brother", 248, 256, "Younger brother", "Gaelle’s husband", "home",
    related(cite("49–50", "He had yet to be born when their father paid for three passages."),
      translated("XII","Rafel asks Sardi for help","His disappearance has left his wife in doubt about her own status.")), small);
  card("gaelle",102,256,"Gaelle","Mother in Marsena","home",
    related(cast("In Ferrieres","Isacar’s sister lives in the port."),
      translated("IV","At the gate","She tells Rafel that the boys now know their uncle has provided for them.")),small);
  card("isacar",102,145,"Isacar","Gaelle’s brother","home",cast("In Ferrieres","He is the brother named for Gaelle in the list."),small);
  unions.push({partners:["gaelle","brother"],children:["children"],at:[175,256],kind:"marriage",
    note:"IV · Gaelle identifies the boys’ uncle. XII · Rafel’s search names his brother as her missing husband. XV · The letter to him demands a divorce and provision for their children."});
  card("parents", 248, 145, "Rafel’s parents", "In Sillina at first", "home",
    scene("exile", "I · Sillina and passage to the Majriti", "His father bargains for berths and a guard. Years later Rafel can still hear his father explaining how hard life will be on the other shore."), {...small,...group});
  card("farm", 586, 145, "Strani & Aura", "Lenia’s parents", "farm",
    related(scene("market", "I · The tale of Enbilcar", "Nadia sees the corsairs kill her father."),
      translated("XI","Carlo names his children and Ayaash finds the graves","Their mother lived four more years. The stones bear the same names as Carlo’s son and daughter.")),group);
  card("scholar", 814, 145, "Ghazzali’s parents", "Asharite exiles", "scholar",
    scene("family book", "II · Childhood in Almassar and the book on the divan", "His parents remember Esperaña. He knows only their prosperity in Almassar. His father taught him the thinkers he now lectures on, even the suspect ones."), group);
  card("old", 1042, 145, "Keram’s father", "Death opens the reign", "pearl",
    scene("crown", "II · Ghazzali kneels to Keram", "The audience brings back the story of the khalif’s accession upon his father’s death, nearly ten years earlier."));
  card("rivals", 1270, 145, "Keram’s brothers", "Younger rivals", "pearl",
    scene("crown", "II · Keram’s accession", "Keram has his younger brothers strangled at the beginning of his reign. The scene supplies neither a count nor their names."), group);

  card("elie", 403, 367, "Elie ben Hafai", "Helmsman", "ship",
    {locator: "Principal Characters · Aboard the Silver Wake and Chapter I · unit 46", refs: [0,1],
      note: "Rafel’s childhood friend knows this shore better than the owner. He has the lights restored on the eastward run."},small);
  card("rafel", 403, 256, "Rafel ben Natan", "Kindath merchant", "home",
    scene("exile share", "I · Buying the Wake, Sillina and the memories on deck", "The boy carried into exile is now the ship’s principal owner. He wants to support his parents and two children before he sells. Neither Sillina nor Marsena is a settled choice."), {...small,...lead});
  card("nadia", 586, 256, "Nadia / Lenia", "Guard and part owner", "farm",
    scene("share market shop", "Principal Characters · Aboard the Silver Wake, I · The square, III · The shop", "Her service as Dhiyan’s guard was compulsory. Rafel hid her aboard, then recognized her abilities in the division of profits. She judges Ghazzali by the obligations of a partner."),
    {...lead, aliases: ["Nadia bint Dhiyan", "Enbilcar", "Lenia Serrana", "Nadia"]});
  card("ghazzali", 814, 256, "Ghazzali al-Siyab", "Scholar’s son", "scholar",
    scene("family shop", "II · The courtyard classes, III · Return from the palace", "He learned the tales in the market at home. His scholarship came from his father. His undoing is the belief that he can change an agreement alone."), lead);
  card("keram", 1042, 256, "Keram al-Faradi", "Khalif of Abeneven", "pearl",
    related(scene("crown book", "II · The private audience", "The khalif who secured sole rule at his accession now sends every attendant out."),
      translated("III","The evening after the poisoning","He dies despite Ghazzali’s attempt to spare him.")),lead);
  card("nisim", 1270, 256, "Nisim ibn Zukar", "Vizier of Abeneven", "pearl",
    related(scene("court crown","I · Imagined dispatch, II · The three glasses","Keram overrules his vizier’s attempt to stay. Ibn Zukar imagines rivals proposing a new ruler and a new vizier."),
      translated("XV","Gurçu’s letter","The former vizier now rules the city himself.")));

  card("backers", 403, 145, "First backers", "Khalif and merchants", "ship",
    scene("share", "I · Nadia reckons her share", "Almassar’s khalif and older Kindath merchants financed the ship. Rafel bought them out. The khalif still licenses raids and takes a share of the proceeds."), {...small,...group});
  card("children", 175, 367, "Two children", "Rafel’s nephews", "care",
    related(cite("49–50", "Rafel’s watch leaves the boys’ parentage open."),
      translated("IV","Gaelle on the way home","They will see their uncle in the morning."),
      translated("XV","The bank deposit","Their father finally sends money. Rafel’s care for the boys predates the payment.")), {...group, major: true});
  card("dhiyan", 586, 367, "Dhiyan ibn Anash", "Former enslaver", "farm",
    scene("share shop", "I · Nadia’s escape, III · Guard training recalled", "He bought her, taught her letters and numbers and had her trained to protect him. The name bint Dhiyan can mislead anyone looking for her father."));
  card("employers", 814, 367, "Two patrons", "The commission", "scholar",
    scene("share family", "I · Evening in Almassar, II · Three trials", "Agents of the men who approach the partners have put Ghazzali through a succession of tasks. They leave payment in the partners’ hands."), group);
  card("prologue", 1042, 367, "The Prologue", "Autograph manuscript", "book",
    scene("book jewel", "II · The inscription and the theft in the audience room", "Ghazzali recognizes the author’s handwriting. Along with the diamond he takes the book. One thought before calling the vizier is of his father holding it."), {kind: "artifact"});
  card("gurcu", 1270, 367, "Gurçu", "Khalif in Asharias", "east",
    scene("court", "I · Ibn Zukar weighs the title of khalif", "Some western governors owe their offices to the conqueror of Sarantium. Keram rules independently. His vizier privately reserves the higher title for Gurçu."));
  card("udad", 814, 479, "Ibn Udad", "Exiled author", "book",
    scene("book", "II · The inscription", "Two centuries earlier, in exile in the east, this Majriti scholar completed his account of the rise and fall of states."));
  card("khatib", 1042, 479, "Khalif of Khatib", "First dedication", "book",
    scene("book", "II · Keram identifies the manuscript", "The author inscribed the book for this ruler. Keram says he ordered the theft from the palace library three years ago."));

  const tie = (from, to, kind, label, note, extra = {}) =>
    edges.push({from, to, kind, label, pinLabel: true, note, ...extra});
  tie("isacar","gaelle","kin","Siblings","Principal Characters · In Ferrieres.");
  tie("parents", "rafel", "parent", "Son", "I · On deck Rafel remembers the expulsion.",{pinLabel:false,curve:0});
  tie("parents", "brother", "parent", "Son", "I · The younger boy was born later.", {curve: 0});
  tie("brother", "rafel", "kin", "Brothers", "I · Only the elder brother remembers the crossing.");
  tie("elie", "rafel", "bond", "Friends", "Principal Characters · Aboard the Silver Wake.");
  tie("backers", "rafel", "bond", "Finance", "I · The owners who advanced the stake have been paid off.");
  tie("rafel", "children", "bond", "Uncle", "I · Two dependants. IV · Gaelle tells Rafel what she told the boys.",{via:[[403,313],[273,313],[273,367]]});
  tie("rafel", "nadia", "bond", "Partners", "I · Her stake has grown to just under a quarter in three years.");
  tie("farm", "nadia", "parent", "Daughter", "I · She sees him killed in the raid.");
  tie("dhiyan", "nadia", "bond", "Enslaves", "I and III · She kills her former owner before joining the ship.");
  tie("nadia", "ghazzali", "bond", "Kills", "III · Nadia kills him after he admits changing the plan.");
  tie("scholar", "ghazzali", "parent", "Son", "II · His father’s scholarship gives him access to court.");
  tie("employers", "ghazzali", "bond", "Hire", "II · The commission follows a series of tests.");
  tie("old", "keram", "parent", "Heir", "II · Keram succeeds his father.");
  tie("keram", "rivals", "kin", "Kills", "II · He orders the deaths of his younger brothers.");
  tie("keram", "nisim", "bond", "Vizier", "II · Keram dismisses him from the audience.");
  tie("nisim", "gurcu", "bond", "Aspires", "I · The vizier longs for the conqueror’s favour.", {certainty: "inferred"});
  tie("ghazzali", "keram", "bond", "Robs", "II · The guest leaves his host breathing and takes two treasures.");
  tie("keram", "prologue", "bond", "Steals", "II · Keram ordered the earlier theft.");
  tie("udad", "prologue", "bond", "Writes", "II · The book bears its author’s hand.");
  tie("prologue", "khatib", "bond", "Inscribed", "II · The first copy bears a dedication to Khatib’s ruler.");

  // Keep the list’s relationships distinct from the ties revealed in later scenes.
  function pair(x, y, section, house, a, b, kind, note) {
    for (const [i, [id, name, role]] of [a,b].entries()) {
      card(id, x + (i ? 85 : -85), y, name, role, house, cast(section, note),
        {size: 13, w: 129, h: 47, ...(name.includes(" & ") && group)});
    }
    if (kind === "marriage") unions.push({partners: [a[0],b[0]], at: [x,y], kind, note: "Principal Characters · " + section + " · " + note});
    else tie(a[0], b[0], kind, kind === "parent" ? "Child" : "Kin", "Principal Characters · " + section + " · " + note, {curve: 0, pinLabel: false});
  }
  pair(208, 639, "In Tarouz", "tarouz", ["zariq","Zariq ibn Tihon","Khalif of Tarouz"], ["ziyar","Ziyar ibn Tihon","Khalif of Tarouz"],
    "kin", "Two brothers share both the rule of Tarouz and a reputation as corsairs.");
  pair(208, 735, "In Tarouz", "tarouz", ["farai","Farai Alfasi","Sea commander"], ["ayaash","Ayaash","Young son"],
    "parent", "Ayaash is the son of the most powerful sea commander serving the two khalifs.");
  tie("zariq","farai","bond","Commands","Principal Characters · In Tarouz, Farai serves the brothers.",{pinLabel:false});
  tie("ziyar","farai","bond","Commands","Principal Characters · In Tarouz, Farai serves the brothers.",{pinLabel:false});
  pair(208, 831, "Others", "rebel", ["itanios","Itanios","Fights for Skandir"], ["ilija","Ilija","Fights for Skandir"],
    "kin", "The brothers fight for Ban Rasca Tripon, the rebel called Skandir.");
  pair(536, 639, "In Sorenica", "vidal", ["raina","Raina Vidal","Widow"], ["ellias","Ellias Vidal","Deceased"],
    "marriage", "Raina, known as the queen of the Kindath, survives her husband Ellias.");
  card("tamir",451,735,"Tamir","Sister-in-law","vidal",related(cast("In Sorenica","The list names Tamir as Raina’s sister-in-law."),translated("V","Raina remembers both marriages","Their husbands were brothers.")),{size:13,w:129,h:47});
  tie("raina","tamir","kin","In-laws","Principal Characters · In Sorenica, the two women are sisters-in-law.");
  card("elder-vidal",621,735,"Elder Vidal","Ellias’s brother","vidal",
    translated("V","The two widows","Tamir’s husband died of natural causes two years after his younger brother Ellias."),small);
  tie("ellias","elder-vidal","kin","Brothers","V · Raina remembers the deaths of the brothers.");
  unions.push({partners:["tamir","elder-vidal"],at:[536,735],kind:"marriage",
    note:"V · Raina looks back on the death of her husband and then of Tamir’s husband, his elder brother."});
  card("vidal-sons",451,831,"Raina’s sons","Two young exiles","vidal",
    translated("V","The widows leave","Raina takes her two young sons and the contents of the household. Tamir goes with them."),{...small,...group});
  tie("raina","vidal-sons","parent","Sons","V · Her two boys travel with her.",{via:[[374,639],[374,831]],pinLabel:false});
  card("fortune",621,831,"The Vidal share","A proposed buyout","vidal",
    translated("XIII","After Tamir’s conversion","Tamir accepts Raina’s offer for her interest in the family business. Raina must raise the funds."),{...small,kind:"artifact"});
  tie("tamir","fortune","bond","Sale","XIII · Raina’s offer for Tamir’s stake.",{pinLabel:false});
  pair(864,639,"In Bischio","batiara",["carlo","Carlo Serrana","Horse breeder"],["anni","Anni","Wife"],
    "marriage","Anni is married to Carlo. The list describes Strani and Aura as his children.");
  tie("nadia","carlo","kin","Siblings","V · She gives Raina her own name. XI · Carlo recognizes his sister before she reaches the gate.",{via:[[682,286],[682,555],[706,555],[706,639]],pinLabel:false});
  pair(864,735,"In Bischio","batiara",["strani","Strani","Carlo’s child"],["aura","Aura","Carlo’s child"],
    "kin","Both are children of Carlo Serrana. The entry supplies neither ages nor birth order.");
  for (const child of ["strani","aura"]) tie("carlo",child,"parent","Child","Principal Characters · In Bischio, Carlo’s two children.",{pinLabel:false,curve:0});
  pair(864,831,"In Seressa","batiara",["branco","Branco Ciotto","Council of Twelve"],["tazio","Tazio","Relative"],
    "kin","The list leaves the degree of Tazio’s relationship to Ciotto unspecified.");
  pair(1192,639,"In Sorenica","batiara",["folco","Folco d’Acorsi","Mercenary lord"],["caterina","Caterina Ripoli","In Acorsi"],
    "marriage","Folco Cino d’Acorsi appears in Sorenica while his wife Caterina is in Acorsi.");
  pair(1192,735,"In Macera","batiara",["arimanno","Arimanno Ripoli","Duke of Macera"],["corinna","Corinna","Wife"],
    "marriage","The duke’s wife is Corinna. The heading places the pair at Macera.");
  tie("caterina","arimanno","kin","Siblings","XII · Corinna sends a letter to her husband’s sister Caterina in Acorsi.",{curve:0});
  pair(1192,831,"In Firenta","batiara",["piero","Piero Sardi","Banker in Firenta"],["sons","Versano & Antenami","Piero’s sons"],
    "parent","The two sons belong to the banker who leads Firenta. The cast list gives no succession order.");

  // These cast entries acquire a second piece of evidence in the narrative.
  function later(id, chapter, moment, note) {
    const node = nodes.find(n => n.id === id);
    Object.assign(node,related(node,translated(chapter,moment,note)));
  }
  later("ziyar","VI","The glove stall","His death in the attempt to seize Tamir leaves Zariq without his fellow ruler.");
  later("zariq","XVI","Recognition at the ruins","Lenia identifies him as one of the men who met the partners in both Almassar and Marsena.");
  later("sons","X","The attack in the sanctuary","Versano dies. Antenami survives and offers to help move Rafel’s parents.");
  later("carlo","XI","The ranch gate","He teaches his sister Lenia to ride. The children bear their grandparents’ names.");
  later("caterina","XII","A letter from Macera","Corinna writes to her husband’s sister in Acorsi, confirming a relationship the list only suggests.");
  later("nadia","V","In Raina’s house","She gives her name as Lenia Serrana.");
  // Each route follows one question across houses. Cite the turning
  // points separately where a person recurs in a different capacity.
  function trace(name, time, note, steps) {
    const visits = steps.map(([id, label, detail, ch, episode]) => {
      const {name: place, refs, locator} = nodes.find(n => n.id === id);
      const evidence = ch ? translated(ch, episode, detail) : {refs,locator,note:detail};
      return {id: steps[0][0] + "/" + id, place, label, ...evidence};
    });
    return {name, time, note, refs: [...new Set(visits.flatMap(v => v.refs))], visits, stops: visits.map(v => v.place)};
  }
  const routes = [
    trace("Who remembers Esperaña?", "I–II · Two families in Almassar",
      "The same expulsion falls at different points in the lives of the two young men who sail to Abeneven.", [
        ["brother","Too late to remember","The younger brother belongs to the family’s life after exile."],
        ["parents","A bargain on the coast","Rafel’s father negotiates for three. He will pay the guard only when the family is safe."],
        ["rafel","A child old enough","From his own deck decades afterwards Rafel still sees his father’s expression and wonders what he felt."],
        ["scholar","Loss in another household","Ghazzali’s parents lose their home in the same expulsion, then prosper in Almassar."],
        ["ghazzali","Born in the new city","Their son inherits his father’s learning without inheriting his grief for Esperaña."],
      ]),
    trace("Who owns the Wake?", "I · The original stake and the proposed sale",
      "Follow the difference between an interest bought out, a share still growing and people Rafel means to provide for.", [
        ["backers","First capital","The khalif and older merchants advance Rafel the original stake."],
        ["rafel","An owner at last","He buys them out over a period of years. Selling the ship in turn is still only a possibility."],
        ["nadia","An expanding interest","Nadia has reinvested profits for three years. Rafel’s offer to buy her share does not settle the matter."],
        ["parents","Money to Sillina","Nadia can place his parents and the payments. His own account supplies the intention to support them."],
        ["children","Responsibility","He counts two dependants. Nadia’s competing reports about sons cannot identify either one."],
      ]),
    trace("Who could replace Keram?", "I–II · One succession and the threat of another",
      "A ruler who removed the rivals in his own family risks the independence of his city by letting his guard leave.", [
        ["old","Vacancy","The old khalif’s death brings the young Keram to power."],
        ["keram","Accession","His rule begins as he enters adulthood."],
        ["rivals","A closed branch","He orders his younger brothers killed. The reader learns this as the stranger kneels."],
        ["nisim","A replacement imagined","The vizier pictures a letter in which an unnamed rival offers successors to both himself and Keram."],
        ["gurcu","An eastern claim","Gurçu already commands the allegiance of other western governors. The letter remains in the vizier’s imagination."],
      ]),
    trace("The inheritance of a scholar", "II–III · From Khatib to the shop",
      "Two thefts of the same book expose the distance between the son’s idea of a fortune and his father’s reverence for learning.", [
        ["udad","In exile","The author finishes his study of power in the east."],
        ["khatib","The dedication","The inscription ties the original to the khalif of Khatib."],
        ["keram","The first theft","Keram discloses that he had the manuscript stolen from the palace library."],
        ["prologue","Recognizing the hand","Ghazzali sees that the script of the text matches the signature."],
        ["scholar","A father’s outrage","The reported theft had enraged his father in Almassar. Now Ghazzali imagines him in tears over the book."],
        ["ghazzali","The second theft","The son steals the volume himself and carries it to the meeting with Nadia."],
        ["nadia","A different price","The book and diamond cannot buy her consent to his change of plan. She kills him."],
      ]),
    trace("The boys in Marsena","IV–XV · The cost of a disappearance",
      "Gaelle has given her sons one answer. Rafel needs a banker’s help to get an answer from their father.",[
        ["gaelle","The secret shared","She has decided the boys are old enough to know who supports them.","IV","At the gate"],
        ["children","An uncle’s visit","For the first time they can greet him knowing he is their father’s brother.","IV","Plans for the morning"],
        ["rafel","A debt at the sanctuary","Wounded protecting Antenami, Rafel asks for help moving his parents to Marsena.","X","Before the physician treats him"],
        ["piero","A more difficult request","Piero sends agents to look for the missing man even though he may be using another name.","XII","The conversation at Sardi’s desk"],
        ["brother","Terms of release","Rafel requires a declaration dissolving the marriage, a letter for their parents and a deposit for the children.","XV","Rafel’s letter"],
        ["parents","A letter at last","The winter courier brings one of the two replies for them. None is addressed to Rafel.","XV","The courier in Seressa"],
      ]),
    trace("Two rival inheritances","III–XVI · From the vizier to the gates of Tarouz",
      "The assassination serves a family hoping to control two ports. It leaves power in unexpected hands.",[
        ["keram","Dead by evening","The smaller dose is enough to kill the ruler despite Ghazzali’s attempted reprieve.","III","After the account in the cabin"],
        ["employers","Payment in full","The men who engaged both parties now let Rafel distribute the proceeds.","IV","The brothers in the tavern"],
        ["ziyar","A fatal venture","One of the brothers dies in the attempt to seize Tamir Vidal.","VI","After the ambush in Sorenica"],
        ["gurcu","Support withdrawn","The ambassador tells Lenia that the east will send no help to Zariq.","XIII","The hunting lodge"],
        ["nisim","The former vizier rules","His new rank confirmed by Gurçu, Ibn Zukar lets spies hear that a great force has left his city.","XV","The march towards Tarouz"],
        ["zariq","A last disguise","His brother is dead and his city in danger. Lenia recognizes the fugitive ruler despite the missing beard.","XVI","The ruins east of Tarouz"],
      ]),
    trace("Names on two stones","V–XVI · A family near Bischio",
      "The name of a woman who escaped enslavement leads back to a brother and to two different generations of Strani and Aura.",[
        ["carlo","The horse breeder","He recognizes the woman coming up the road to the ranch.","XI","The first approach to the gate"],
        ["nadia","The name she gave Raina","In Sorenica she had already named herself Lenia Serrana. Now she can call her brother by his childhood name again.","XI","The siblings reunited at the gate"],
        ["strani","A son’s name","Carlo gives his boy the name of the father the corsairs killed.","XI","Carlo answers Lenia’s question about his children"],
        ["aura","A daughter’s name","The girl carries their mother’s name. Carlo can also tell Lenia when their mother died.","XI","The conversation outside the gate"],
        ["ayaash","A stranger at the graves","Farai’s stranded son dies beside the stones bearing the two names.","XI","The olive grove"],
        ["farm","Two lives commemorated","The inscriptions name the older Strani and Aura Serrana. Their grandchildren are alive in Bischio.","XI","The inscriptions on the stones"],
        ["anni","Room for a guest","When Lenia returns from Tarouz, Carlo takes her horse and goes to tell Anni about the extra place needed for dinner.","XVI","The second arrival"],
      ]),
    trace("Two Vidal widows","V–XV · Power in the household",
      "Follow the family fortune through the deaths of the two brothers and Tamir’s decision to leave the business.",[
        ["ellias","A death in Esperaña","Raina remembers her husband’s execution and the risks of trying to help people leave.","V","The history of the merchants"],
        ["elder-vidal","A second death","His elder brother dies two years later. Both wives survive.","V","The two widows"],
        ["vidal-sons","Out of danger","Raina leaves with her sons and her household. Tamir accompanies them.","V","The move to Sorenica"],
        ["tamir","A change in Cassiano","Her conversion and new life at court surprise Raina.","XIII","The harvest festival"],
        ["fortune","Control of the business","Raina anticipates sole ownership once she can pay the agreed sum.","XIII","The accepted offer"],
        ["raina","A longer legacy","In later years the Kindath remember her part in making it possible to settle in Asharias.","XV","The house by the strait"],
      ]),
  ];
  const text = (x, y, words, size = 16, italic = false) => ({at: [x,y], text: words, size, italic});
  const vignette = (name, unit, note, marks) => ({name, ...cite(unit, note), marks});
  const outline = pts => "M" + pts.map(p => p.map(K.round).join(" ")).join(" L");
  const exile = (x, h, stroke) => F.person(x, 500, {plain: true, scale: h/16, pose: "walk"}).lines
    .map(s => ({path: outline(s.points), stroke, weight: s.weight}));
  const circles = (x, dashed) => ({path: outline(K.ring(x, 465, 12, 12, 24)) + " Z", stroke: "trim", weight: 2,
    ...(dashed ? {dash: [4, 4]} : {fill: "trim"})});
  return {
    ...view("-kin", "A father’s legacy", "Begin with what Nadia hears on the beach. In Marsena, Gaelle explains where the boys belong. In Bischio, Carlo gives his sister the names of their parents a second time. Follow the family routes to see how later scenes change the meaning of the names.", routes, edition),
    geography: {
      chart: "genealogy", sources, cartouche: [700, 44], subtitle: "The names behind the crossing",
      houses: [
        ["home","Rafel’s family","#305875"], ["ship","Silver Wake","#995339"], ["care","Rafel’s care","#397566"],
        ["farm","Nadia’s story","#92402e"], ["scholar","Almassar","#3c735f"], ["pearl","Abeneven","#784b80"],
        ["east","Asharias","#984d4c"], ["book","The Prologue","#79612a"], ["tarouz","Tarouz","#2e6d80"],
        ["rebel","Skandir’s men","#9c6544"], ["vidal","Kindath","#395780"], ["batiara","City households","#824430"],
      ].map(([id,name,color]) => ({id,name,color})),
      nodes, edges, unions,
      bands: [
        {id:"known",left:30,right:1370,top:88,bottom:415,label:"Four households and a ship"},
        {id:"support",left:30,right:458,top:424,bottom:540,label:"Responsibility"},
        {id:"report",left:467,right:662,top:424,bottom:540,label:"Hearsay"},
        {id:"cast",left:30,right:1370,top:567,bottom:886,label:"Allies and rivals"},
      ],
      vignettes: [
        vignette("Into exile","49–50","Only one of the brothers was alive at the time of the crossing.",[
          ...exile(95,46,"pen"), ...exile(135,34,"trim"), ...exile(172,46,"pen"), text(132,523,"Three in exile"),
        ]),
        vignette("Rafel’s count","49–50","The account on deck gives the count. Gaelle supplies the relationship later.",[
          circles(334), circles(375), text(355,510,"Two in his care"),
        ]),
        vignette("What Nadia hears","38","Even the smaller count is hearsay.",[
          ...[545,585,625].map(x => circles(x,true)), text(586,510,"Two sons? Three?"),
        ]),
        vignette("Payments","30–31, 38","Nadia can trace payments to Sillina more easily than she can trace a family.",[
          text(1269,466,"Money to Sillina",17), text(1269,494,"Is he married?",15,true),text(1269,514,"Nadia cannot say.",15,true),
        ]),
      ],
    },
  };
}

// Keep the four passenger paths fixed. Selecting the merchant leaves his
// offshore sightline and the return bright, with the beach in the gap.
function board() {
  const spec = [];
  const edition = reading(["bay","split","deck","stake","remit"],true);
  const claim = (id, name, units, note) => {
    const evidence = cite(units, note);
    const moments = units.match(/\d+/g).map(Number);
    for (const [key, low, high] of [["bay",12,14],["split",16,19],["split",39,42],["deck",45,48],["stake",21,37],["remit",38,38],["remit",49,50]]) {
      if (moments.some(i => i >= low && i <= high)) evidence.refs.push(...edition.refs(key).filter(i => !evidence.refs.includes(i)));
    }
    return {id, name, books: [title], ...evidence};
  };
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
    {mark: "band", box: [40, 611, 1320, 319], tint: "gold", label: "Shore", size: 15},
  );
  label([708, 91], "What can Rafel see?", 39, "title");
  label([708, 143], "He sees the boat go. The reader sees it land.", 24);
  card("synopsis", [1042, 65, 287, 95], "ink", "Two in the synopsis", "One is the exiled merchant.", "14, 39, 45",
    "The synopsis pairs a once enslaved woman with a merchant driven from his country. Both fit the partners’ histories. For the crossing, check the count in the opening scene against Nadia’s inventory on the beach and the merchant’s own account at the rail.",
    {shape: "page", locator: "Publisher’s About section · coastal landing and Chapter I · units 14, 39, 45"});

  card("rafel", [109, 245, 186, 78], "red", "Rafel", "At the rail", "38, 45, 49–50",
    "Rafel trusts Nadia to manage the landing. Nadia has heard rumours of two or three sons. From his side we learn of two children he supports and parents driven from Esperaña. That early loss still shapes his plans.", {weight: 3, size: 29});
  spec.push({mark: "dot", at: [534, 284], r: 18, label: "Out of sight", side: "right", size: 28, tint: "red", shape: "cross",
    ...claim("sight", "Last glimpse offshore", "45", "Kay withholds the loss of sight until after the scene on the beach. The very darkness that denies Rafel a view of the landing helps protect his crew. His confidence in Nadia survives the loss of visual contact.")});
  card("fast", [943, 249, 176, 70], "red", "Made fast", "The boat is back.", "46", "The boat comes alongside. Rafel waits until it is secure. The fastening gives a second point of contact between the two accounts. Nadia saw the man rowing out, while Rafel can now move his own ship without leaving the man behind.");
  card("east", [1171, 249, 163, 70], "blue", "East", "Elie lights the lamps.", "46–48", "Rafel sets the course. Elie orders the lights on his own initiative. He knows the hazards of this shore better even than the owner, and keeps clear of the rocks on the way to Abeneven.");
  link("rafel", "sight", "red", "Rafel’s sightline", "45", "Where the heavy stroke ends, we lose what Rafel can attest to from the deck. To find out who actually goes ashore, read down from the four names in the boat.", {weight: 7, arrow: "none"});
  link("rafel", "fast", "red", "Waiting aboard", "45–46", "From the loss of the boat to its safe return, Rafel has to rely on the plan. The interval above the four paths takes in the parting on the strand. No duration for it can be read from the chart.",
    {onFocus: "rafel", via: [[333, 224], [899, 224]], line: "dotted", weight: 2});
  link("fast", "east", "red", "The order", "46", "Only after the return does Rafel tell Elie to weigh anchor. A vessel lying here draws the wrong kinds of attention. A watcher might suspect a smuggling operation or consider the ship an easy prize.");
  label([827, 289], "He waits.", 22);

  const paths = [
    ["rower", "One man", "blue", [847, 635], "He takes the boat back alone. The count at sea has dropped from four to one, while one rider has already left the shore and two still have mules waiting.",
      "We learn who brought the boat back only after the long account of Nadia’s time with Rafel. Her thoughts return to the strand with the rower already on his way out.",
      "Unit 14 gives no special status to the man who will row back. He lands with the others and counts as one of the three male passengers."],
    ["ghazzali", "Al-Siyab", "orange", [736, 716], "Nadia watches Ghazzali al-Siyab ride off with the men who met them. She has reservations about his character. The prospect of payment only at the end gives her one reason to expect him to keep his word.",
      "After a break in the telling, the first passenger we can identify by his movement is the man riding off with his escort. Nadia names him as she watches him go.",
      "Al-Siyab has joined the enterprise for this particular assignment. The same employers recruited him and the partners. His presence in their boat tells us little about how well they know one another."],
    ["third", "The third man", "teal", [629, 790], "He is to ride with Nadia. The excerpt leaves him unnamed. Even with the men waiting for the boat, Nadia’s count makes it possible to distinguish a companion who has actually crossed with her.",
      "Subtract the man who rode inland and the one who is rowing back. That leaves one of the original three men to take the coastal road with Nadia.",
      "The narrator gives a total before identifying anyone. This passenger’s place in the count depends on the phrase Nadia uses to identify the man still with her on the strand."],
    ["nadia", "Nadia", "teal", [520, 853], "Nadia is glad to feel land underfoot. Her birthplace lay well inland, beyond what she once thought was the reach of raiders. Twice she has left the ship before a voyage to Batiara, to be picked up again afterwards.",
      "The change from the teller’s voice to Nadia’s perspective carries us from the ship to the riders. The opening count supplies the landing itself. Her first observation supplies the beginning of the split.",
      "The only woman in the boat has worked as a guard aboard the Wake since escaping Dhiyan. Her skill with accounts and her usefulness in Jaddite lands help explain how she became a partner."],
  ];
  for (const [i, [id, name, tint, at, note, landing, aboard]] of paths.entries()) {
    const y = 429 + i * 44;
    const units = ["14, 39","14, 16–19, 39","14, 39","14, 16, 21–24, 27, 39–42"][i];
    spec.push(
      {mark: "dot", at: [392, y], r: 10, label: name, side: "left", size: 22, tint,
        ...claim(id + "-out", name + " aboard", ["14, 39","14, 18–19","14, 39","14, 21–24"][i], aboard)},
      {mark: "dot", at, r: 12, tint, ...claim(id, name + " ashore", units, note)},
    );
    const x = at[0];
    link(id + "-out", id, tint, name + " lands", "14, 16, 39", landing, {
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
    "The plan allows two days south and two east, avoiding villages. Al-Siyab expects to be on camelback by the turn north. He means to enter through the city’s landward gates. Kay gives no duration for the final leg.", {line: "dashed"});
  card("road", [1123, 775, 211, 86], "teal", "By the coast", "Before daybreak", "39–42",
    "They intend to join the main road before dawn. The sample ends short of their arrival.", {line: "dashed"});
  link("ghazzali", "ride", "orange", "The waiting men", "16–19", "Al-Siyab leaves the beach with men Rafel has arranged to meet them. Nadia has spent three years learning to count on her partner’s preparations. Her first assessment of the landing comes as she watches the escort leave.");
  link("third", "pair", "teal", "The remaining man", "39", "The man will share the coastal approach. Unit 39 describes his future company on that leg of the journey even as the others’ movements belong to the present or the recent past.");
  link("nadia", "pair", "teal", "Nadia’s disguise", "32–35, 39–42", "She dressed as a man for the first meeting in Almassar. Now she dresses for the job itself. Her stake approaches a quarter. Rafel reckons this commission could give her the choice to sell and live ashore.");
  link("ride", "detour", "orange", "The proposed circuit", "16–19", "The circuit separates the new recruit from the two still on the beach. They expect to use the coast road. Al-Siyab’s group will approach the same city from the opposite side.", {line: "dashed"});
  link("pair", "road", "teal", "A planned ride", "39–42", "The pair will need to pass scrutiny in daylight. This explains the work of dressing on a dim beach when there are still hours to go before ordinary travellers can see them.", {line: "dashed"});
  label([250, 678], "Four land", 34, "title");
  label([250, 719], "One returns to the ship.", 23);
  label([250, 750], "Three stay ashore.", 23);
  spec.push({mark:"rule",points:[[89,769],[412,769]],weight:1,tint:"gold"});
  spec.push({mark:"key",at:[81,789],columns:2,width:185,size:17,items:[
    {shape:"cross",text:"Sight lost",tint:"red"}, {line:"solid",text:"Rower",tint:"blue"},
    {line:"solid",text:"Al-Siyab",tint:"orange"}, {line:"solid",text:"Pair",tint:"teal"},
    {line:"dashed",text:"Planned rides",tint:"ink"}, {line:"solid",text:"Ship’s lights",tint:"gold"},
  ]});
  card("veil",[587,861,244,58],"teal","Under a red cap","A mouth veil hides her face.","40–42",
    "Nadia has already bound her breasts aboard. On the strand she tucks her hair under a cap and puts on the veil. Passing for an adolescent boy is familiar. What the partners aim to do in town is new.",{size:19});
  link("nadia","veil","teal","Ready before dawn","40–41","The disguise belongs to the beach scene. Riding to the city still lies ahead.",{arrow:"none"});
  // Compare what the ship shows to anyone observing from land at the
  // beginning and end of Rafel’s watch. This brackets the four paths.
  card("bay",[78,430,156,116],"gold","Lights out","The captain has the last lantern doused.","12–13",
    "The ship enters a shallow bay under the white moon. The second moon has yet to rise.",{size:22});
  link("bay","rafel","gold","From bay to rail","12–14, 45","The need to escape notice also keeps Rafel from following the boat all the way to shore.");
  label([157,574],"One moon up",18,"caption","gold");
  card("merchant",[1095,430,220,116],"gold","Lamps lit","The ship now has every reason to be seen.","25–26, 30, 46–48",
    "Nadia distinguishes the secluded havens where they avoid duties from the large ports where they trade openly. As the owner of a familiar merchant vessel, Rafel can bring both a cargo and gifts for the ruler to Abeneven.");
  link("east","merchant","gold","Trading in public","46–48","A dark ship slips close enough to shore for a landing. A lighted ship approaches a trading city. The ease with which Elie makes the change fits the little qualification Kay adds to the account of their respectable business.");
  label([1206,574],"Clear of the rocks",18,"caption","gold");
  return {
    ...view("-watch", "Four ashore", "Choose Rafel to follow his watch. The gold arrows show when the ship changes its lights. His line ends offshore. Trace each passenger down to the beach. One comes back, one leaves with the waiting men and two prepare to ride. Dashes lead only to plans. The four paths show the passengers of one boat.", [], edition),
    geography: {sources: edition.sources, chart: "diagram", archetype: "board", preferDark: true, cartouche: [232, 113], subtitle: "One crossing · Chapter I", spec},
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
