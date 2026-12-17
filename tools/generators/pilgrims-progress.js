// node tools/generators/pilgrims-progress.js [data/pilgrims-progress[-VIEW]]
// With no argument, draw all four readings. The numbered citations are
// one-based lines of the Offor text pinned in research/pilgrims-progress.
const assert = require("node:assert/strict");
const path = require("node:path");
const { readFileSync } = require("node:fs");
const { writeSheet, writeJSON, weigh } = require("../kit/write");
const K = require("../kit/shapes");
const F = require("../kit/figures");
const B = require("../kit/buildings");
const M = require("../kit/map");
const { tree } = require("../kit/tree");
const plates = require("../../data/plates/pilgrims.json");
const group = "pilgrims-progress";
const series = {
  title: "The Pilgrim’s Progress", author: "John Bunyan", category: "Fantasy",
  companion: group, preview: [0, 0, 1400, 960],
};
const parts = ["Christian", "Christiana"].map(name => plates[group + "-" + name.toLowerCase()]);
const titles = ["Part I · Christian", "Part II · Christiana"];
const sources = [
  ...parts[1].sources.map(s => s[1]),
  "https://www.gutenberg.org/cache/epub/131/pg131-images.html",
  "https://publish.uwo.ca/~shroyer/authors/Bunyan/texts/Pilgrim_1_ch.html",
  "https://johnbunyan.org/en/pilgrims-progress-part-1/",
  "https://johnbunyan.org/en/pilgrims-progress-part-2-christiana/",
];
// The parallel readings use the printed page after the bracketed scan
// number in Western’s transcriptions. PG 131 numbers its own paragraphs.
function compare(record, ref, locator) {
  return {...record, refs:[...record.refs,ref], locator:record.locator+" · "+locator};
}
function book(i, limits, routes = []) {
  // Geography indexes all six witnesses. A book has its own bibliography.
  const refs = refsFor([{refs:i ? [0,1] : [0]},...routes]);
  const local = entry => ({...entry,refs:entry.refs.map(r=>refs.indexOf(r))});
  return {title:titles[i],unit:"part",limits,sources:refs.map(r=>sources[r]),
    routes:routes.map(route=>({...local(route),visits:route.visits?.map(local)}))};
}
assert.deepEqual(parts[0].sources[0], parts[1].sources[0]);
const second = "Prudence calls the second son Samuel at Beautiful. The 1684 transcription calls him Simon at his marriage to Grace and at the stile. Offor has Samuel throughout these scenes.";
const consent = "All four mothers agree to care at the King’s expense. The dreamer never describes the handover.";
const open = "The dreamer leaves before seeing the four sons, their wives or their children cross. He later hears they are still alive.";
const leave = "Great-heart and Honest take Matthew, Samuel, James and Joseph to the castle. Christiana and the other women wait on the road with Feeble-mind and Ready-to-halt.";
const rescue = "The six spend seven days pulling down the castle. They bring Despondency and his daughter Much-afraid back to the road with them.";
const singing = "When her father receives his summons, Much-afraid chooses to go with him. She sings as she crosses. Nobody can make out the words.";
const letters = "Each pilgrim gives up a certificate. The King reads both before ordering the gate opened. The sealed roll at the cross has this purpose. Evangelist’s earlier warning sends Christian on his way.";
const refsFor = entries => [...new Set(entries.flatMap(x => x.refs))].sort();
const cite = (i, lines, note, variant = false) => ({
  locator: (i ? "II" : "I") + " · Offor " + lines + (variant ? " · 1684, pp. 78, 172, 178" : ""),
  refs: variant ? [0, 1] : [0], note,
});
// A line span allows a closer cut within a scene or a second passage.
function passage(i, row) {
  if (typeof row === "string") return cite(i, row);
  const [where, , note, source] = parts[i].events[row - 1];
  return { ...cite(i, where.slice(6), note), refs: [source - 1] };
}
const round = pts => pts.map(p => p.map(K.round));
const curve = pts => round(K.smooth(pts, 16));

function road() {
  // The highway doubles back up the page. Walking west past the stile
  // puts By-path Meadow on the travellers’ left (I, 3846–3853).
  const sites = {
    home: ["City of Destruction", 137, 833, 0, 40],
    mire: ["Slough", 292, 822, 0, 44, "pass"],
    fork: ["Turning", 374, 802, 0, 29, "pass"],
    cliff: ["Overhanging hill", 475, 693, 0, 25],
    orchard: ["Orchard wall", 537, 812, 0, -60],
    spring: ["Spring", 874, 753, 0, -32],
    cave: ["Cave mouth", 1029, 455, 0, 50],
    lucre: ["Below Hill Lucre", 657, 452, -1, -106],
    wicket: ["Wicket gate", 436, 789, 0, 46],
    house: ["Interpreter’s house", 622, 812, 0, 46],
    cross: ["Cross", 789, 754, 0, 52],
    arbour: ["Arbour", 985, 716, 0, 58],
    summit: ["Hill Difficulty", 1104, 669, 0, -38, "pass"],
    beautiful: ["Beautiful", 1242, 710, 0, 47],
    valley: ["Humiliation", 1262, 507, 0, 41, "landmark"],
    shadow: ["Shadow of Death", 1110, 443, 0, 44, "pass"],
    inn: ["Gaius’s inn", 950, 513, 0, 42],
    fair: ["Vanity Fair", 797, 461, 0, 41],
    meadow: ["Riverside", 598, 503, 0, 79],
    stile: ["By-path Stile", 393, 434, 0, -53],
    castle: ["Doubting Castle", 311, 658, 0, 40],
    heights: ["Delectable Mountains", 160, 424, 0, 40],
    sleep: ["Enchanted Ground", 344, 256, 0, 58],
    light: ["Beulah", 625, 206, 0, 42, "landmark"],
    water: ["Last river", 893, 255, -50, 57],
    city: ["Celestial Gate", 1200, 211, 0, 42],
  };
  const keys = Object.keys(sites), name = key => sites[key][0];
  const anchors = Object.fromEntries(keys.map(k => [k, sites[k].slice(1, 3)]));
  const settlements = Object.fromEntries(keys.map(k => {
    const [place,,,dx,dy,kind = "illustrated"] = sites[k];
    return [place, { at: anchors[k], offset: [dx,dy], kind, major: !["mire", "inn", "summit", "arbour", "shadow", "valley", "fork", "orchard", "spring", "cave"].includes(k) }];
  }));
  const {home, wicket, house, cross, arbour, beautiful, inn, fair, stile, castle, water, city} = anchors;
  const sketch = (k, part) => K.place(part, ...k);
  const knoll = points => K.group(K.line(curve(points), 1.2), K.hachures(points, { gap: 10, length: 15, weight: .8 }));
  const hill = points => K.group(K.line(curve(points), 1.6), K.hachures(points, { gap: 8, length: 24, weight: .9 }));
  const ridge = [[66,394],[111,312],[137,345],[181,281],[228,347],[251,325],[280,382]];
  const last = curve([[936,0],[876,105],[915,179],water,[917,318],[1017,370]]);
  // Taper the water where its reach passes out of the scene.
  const banks = K.ribbon(last.slice(0,-1),30,52);
  const end = banks.length/2;
  for (let i=0; i<6; i++) {
    const p = last.at(-2-i);
    for (const j of [end-1-i,end+i]) banks[j] = banks[j].map((v,k)=>p[k]+(v-p[k])*(i+1)/6);
  }
  banks.splice(end,0,last.at(-1));
  const stream = curve([[480,472],[523,512],[611,524],[687,484],[724,473]]);
  const overhang = [[431,681],[490,628],[524,642],[556,687]];
  const mine = [[544,414],[602,368],[655,385],[693,417]];
  const brook = curve([[875,752],[889,773],[913,778],[941,805]]);
  const scene = K.group(
    // Three separate encounters with water.
    K.shape(banks, "water", "#87afb4", "wave"),
    K.shape(K.ribbon(stream, 19, 1), "water", "#87afb4", "wave"),
    K.shape(K.rough(K.ring(292,817,60,21), {amp:5}), "foundation", "#978650", "horizontal"),
    K.times(6, i => K.shape(K.ring(253 + i * 16, 833 - i * 5, 6, 3, 8), "masonry", "#d0bc90")),
    sketch(home, K.group(K.skyline(-77,-17,149,{ high:51 }), B.gatehouse(0,0,{h:48,shut:false}),
      B.tower(-45,0,{h:47,w:18,top:"cone",windows:1}), B.house(45,0))),
    // Worldly-wiseman’s turn ends below the overhang (I, 489–510).
    hill(overhang),
    K.shape([[442,676],[490,629],[474,668],[492,680],[465,665]],"foundation","#937752","diagonal"),
    F.person(475,693,{pose:"stand"}), F.person(451,698,{pose:"point"}),
    sketch(wicket, B.gatehouse(0,0,{h:51,w:36,shut:false})),
    // The fruit hangs over the wall on the travellers’ left (II, 9964–9975).
    [[510,802],[535,805],[560,811]].map(([x,y],i)=>F.tree(x,y,{h:37,seed:i+14})),
    K.shape([[498,790],[573,804],[573,821],[498,807]],"masonry","#ac9366","brick"),
    F.tree(526,811,{h:31,seed:5}),
    sketch(house, B.house(0,0,{w:54,floors:2})),
    sketch(cross, K.group(K.shape([[-5,0],[-5,-43],[-28,-43],[-28,-52],[-5,-52],[-5,-69],
      [5,-69],[5,-52],[28,-52],[28,-43],[5,-43],[5,0]], "roof","#724126"),
      knoll([[-60,21],[-21,0],[10,0],[37,12],[72,24]]))),
    F.cave(719,805,{w:32,h:19,tint:"#584c3e",rim:"#958065"}),
    K.shape(K.ribbon(brook,8,1),"water","#87afb4","wave"),
    K.shape(K.ring(875,753,13,6),"water","#87afb4","wave"),
    hill([[847,785],[917,749],[990,726],[1056,689],[1104,681],[1154,711]]),
    sketch(arbour, K.group(K.wall(-21,-21,3,21), K.wall(18,-21,3,21),
      K.roof(-24,-21,48,13,{tint:"#67744a"}), K.line([[-14,0],[-14,-6],[14,-6],[14,0]],1.5))),
    sketch(beautiful, K.group(B.house(0,0,{w:55,floors:3,roofTint:"#8a6342"}),
      [-1,1].map(s => B.tower(s*40,0,{h:74,top:"dome",windows:2})))),
    knoll([[1161,448],[1217,483],[1261,492],[1326,470],[1361,436]]),
    knoll([[1004,427],[1042,394],[1095,421],[1138,402],[1177,431]]),
    // The same cave in the two dreams (I, 2156–2176 and II, 11891–11906).
    F.cave(1029,451,{w:44,h:29,tint:"#534739"}),
    sketch(inn, B.house(0,0,{w:40,stuff:"timber",floors:2})),
    sketch(fair, K.group(K.skyline(-58,-18,116,{high:42}),
      [-1,0,1].map(i => B.tent(i*36,0,{w:35,h:i ? 22:32,stripe:"#984934"})))),
    // The invitation to the silver mine is declined (I, 3661–3696).
    hill(mine),
    F.cave(610,407,{w:39,h:24,tint:"#554333"}),
    F.person(640,428,{pose:"point",flip:true}),
    K.shape([[680,450],[683,427],[689,424],[693,450]],"masonry","#e7dbbb"),
    [[519,476],[551,486],[655,481],[548,544],[670,529],[712,471]].map(([x,y],i) =>
      F.tree(x,y,{h:i%2 ? 33:42,seed:17+i})),
    B.house(599,497,{w:36,roofTint:"#965635"}),
    K.shape([[342,431],[342,408],[347,403],[352,408],[352,431]],"masonry","#ccbc95"),
    sketch(stile, K.group(K.line([[-30,0],[-12,-18],[7,-18],[32,0]],2.4),
      [-12,7].map(x=>K.line([[x,-34],[x,0]],3)),
      [-4,-12].map(y => K.line([[-32,y],[28,y]],1.2)))),
    sketch(castle, B.castle(0,0,{tint:"#8e796a",flag:false})),
    // The two processions give the counts in II, 13357–66 and 13392–13408.
    K.times(6, i => F.person(433+i*14,595+i*3,{pose:"walk",flip:true})),
    K.times(8, i => F.person(116+i*14,574+i*3,{pose:"walk",flip:true})),
    hill(ridge), knoll([[88,403],[139,389],[185,398],[222,376],[260,392]]),
    B.tent(151,423,{w:28,h:20}),B.tent(183,423,{w:29,h:22}),
    // King’s orchards in Beulah (II, 14225–14233).
    [[532,214],[555,206],[577,195],[664,191],[685,198],[704,212]].map(([x,y],i)=>F.tree(x,y,{h:29+i%2*5,seed:9+i})),
    K.sun(628,111,37), F.flock(717,141,{scale:1.5}),
    // Hopeful keeps Christian's head above water (I, 5593–5599).
    F.person(890,249,{pose:"reach"}), F.person(897,249,{pose:"kneel",flip:true}),
    sketch(water, F.boat(22,49,{crew:2,scale:1.28})),
    sketch(city, K.group(K.sun(0,-84,63),
      K.cloud(-159,-27,111,20), K.cloud(75,-22,87,17),
      K.skyline(-110,-23,220,{low:24,high:68,tint:"#cea552"}),
      [-1,1].flatMap(s=>[B.tower(s*76,0,{w:24,h:77,top:"dome",gate:false,tint:"#e6c16d"}),
        B.tower(s*44,0,{h:117,top:"cone",gate:false,tint:"#efdc9e",roofTint:"#985124"})]),
      B.gatehouse(0,0,{h:85,w:64,shut:false,tint:"#e4c880"}))),
    hill([[984,265],[1043,249],[1130,218],[1201,211],[1298,221],[1351,261]]),
  );
  const roads = [], passages = [];
  function leg(a,b,via, kind="highway") {
    passages.push({from:name(a),to:name(b),via});
    roads.push({kind, points:[anchors[a], ...via, anchors[b]]});
  }
  leg("home","mire",[[201,818],[233,829]]);
  passages.push({from:name("mire"),to:name("wicket"),via:[[345,811],[403,796]]});
  leg("mire","fork",[[326,814],[348,811]]);
  leg("fork","cliff",[[384,767],[403,728],[427,710]],"track");
  leg("fork","wicket",[[405,795]]);
  leg("wicket","orchard",[[477,793],[513,805]]);
  leg("orchard","house",[[559,829],[591,824]]);
  passages.push({from:name("wicket"),to:name("house"),via:[[478,795],[521,806],[555,828]]});
  leg("house","cross",[[697,782],[729,772]]);
  leg("cross","spring",[[833,763],[859,759]]);
  leg("spring","arbour",[[902,742],[925,730]]);
  leg("arbour","summit",[[1045,707],[1062,680]]);
  leg("summit","beautiful",[[1154,684],[1188,707]]);
  leg("beautiful","valley",[[1315,688],[1340,612],[1321,555]]);
  leg("valley","shadow",[[1211,485],[1169,446]]);
  leg("shadow","cave",[[1071,436],[1049,439]]);
  leg("cave","inn",[[1001,490],[976,507]]);
  leg("inn","fair",[[887,499],[858,460]]);
  passages.push({from:name("shadow"),to:name("fair"),via:[[1049,439],[1001,490],[948,529],[887,499],[858,460]]});
  leg("fair","lucre",[[734,453],[703,456]]);
  leg("lucre","meadow",[[639,467],[625,497]]);
  leg("meadow","stile",[[528,489],[468,448]]);
  leg("stile","castle",[[433,499],[402,570],[406,623],[382,667]],"track");
  leg("stile","heights",[[314,421],[251,428]]);
  leg("heights","sleep",[[87,416],[53,307],[118,236],[248,251]]);
  leg("sleep","light",[[427,236],[491,231],[542,229]]);
  leg("light","water",[[706,198],[751,217],[789,254]]);
  leg("water","city",[[956,260],[1047,234],[1100,214]]);
  passages.push(
    {from:name("heights"),to:name("sleep"),names:["Christian and Hopeful"],directed:true,
      break:"I · 4255–4265. The dreamer wakes at the Shepherds’ farewell. He next sees the pair coming down the mountains."},
    {from:name("home"),to:name("wicket"),via:[[201,818],[235,777],[302,766],[377,780]]},
    {from:name("wicket"),to:name("spring"),via:[[512,802],[555,828],[628,825],[696,782],[788,754],[837,764]]},
    {from:name("cave"),to:name("fair"),via:[[1001,490],[948,529],[887,499],[858,460]]},
    {from:name("fair"),to:name("city"),names:["Faithful"],directed:true,
      break:"I · 3338–3342. The chariot takes Faithful through the clouds towards the gate. He has no intervening road journey."},
    {from:name("cross"),to:name("summit"),via:[[841,763],[875,753],[924,731],[982,716],[1045,707],[1062,680]]},
    {from:name("fair"),to:name("sleep"),names:["Fearing"],directed:true,
      break:"II · 12217–12223. Great-heart skips from the fair to Fearing’s wakefulness on Enchanted Ground."},
    {from:name("heights"),to:name("light"),via:[[87,416],[53,307],[118,236],[248,251],[344,256],[427,236],[491,231],[542,229]]},
    {from:name("sleep"),to:name("water"),via:[[427,236],[491,231],[542,229],[625,206],[706,198],[751,217],[789,254]]},
    {from:name("water"),to:name("city"),names:["Ignorance"],directed:true,via:[[914,303],[978,300],[1047,234],[1100,214]]},
  );
  const item = (id,label) => [{hash:"#pilgrims-progress-crossings?item="+id,label}];
  const event = (id,label) => [{hash:"#pilgrims-progress-timeline?event="+id,label}];
  function journey(i, key, who, note, rows) {
    const visits = rows.map(([site, row, label, links, more = {}, id = site]) => ({
      id:key+"/"+id, place:name(site), label, ...passage(i,row), ...more, links,
    }));
    return {name:who, major:true, note, refs:refsFor(visits), stops:visits.map(v=>v.place), visits};
  }
  const first = [
    journey(0,"christian","Christian","I · 64–3346. From his family’s call to Faithful’s death at Vanity. The hill costs Christian a second climb.",[
      ["home",1,"Evangelist’s warning",event("warning","Which paper?")], ["mire",2,"Help draws him out"],
      ["fork","376–402 and 461–493","The way to Morality",event("sinai","The detour"),
        {note:"Worldly-wiseman points Christian to a house beyond the hill, where he says Legality can help him."}],
      ["cliff",3,"Under the overhang",undefined,cite(0,"496–510 and 625–647","The hillside threatens to fall and flashes with fire. Evangelist identifies the hill with Sinai. Christian never reaches Legality’s house.")],
      ["fork","658–676","Back to the way",undefined,{note:"After Evangelist’s rebuke, Christian hurries back to the route he left. Safety begins only when he regains it."},"back"],
      ["wicket",5,"Still burdened",event("wicket","The first gate"),compare(passage(0,5),3,"1678, pp. 14–15")], ["house",6,"Sweeping the dust"], ["cross",7,"A sealed roll",event("seal","A second paper")],
      ["spring","1283–1291","The three roads",undefined,
        {note:"At the foot of Difficulty Christian drinks from the spring and takes the narrow road up the slope. Two other paths turn aside."}],
      ["arbour",8,"Sleep on the climb"], ["summit","1321–1364","The missing roll",undefined,
        {note:"At the top Christian reaches for his roll. The search sends him back downhill."}],
      ["arbour",9,"Under the seat",event("seat","The climb repeated"),{},"return"],
      ["summit","1380–1413","Sunset",undefined,{note:"The sun sets before Christian regains the height."},"again"],
      ["beautiful",10,"Past the lions"], ["valley",12,"Apollyon"], ["shadow",13,"Ditch and quag"],
      ["cave","2156–2176","A voice at the cave",undefined,{note:"The old man in the cave mouth can threaten Christian but cannot follow. The pilgrim passes unharmed."}],
      ["fair",19,"Faithful’s chariot",event("chariot","Two exits at Vanity"),
        {note:"After his death Faithful ascends by chariot. Christian goes back to prison and later escapes."}],
    ]),
    journey(0,"pair","Christian and Hopeful","I · 3355–5749. Hopeful joins Christian. A shortcut takes the two into captivity. At the last river one man holds the other up.",[
      ["fair",19,"Hopeful joins",undefined,{note:"What Hopeful sees of the two men at the fair prompts him to join Christian."}],
      ["lucre",21,"The silver mine refused",event("mine","Demas calls"),
        cite(0,"3661–3696 and 3741–3755","Hopeful wants to see the mine in Hill Lucre. Christian keeps to the road and deciphers an inscription on the pillar of salt for his companion.")],
      ["meadow",22,"Rest among lilies"],
      ["stile","3846–3863","A softer way",undefined,{note:"The two step over the stile into the meadow to spare their feet."}],
      ["castle",23,"Giant Despair",event("prayer","Near midnight"),
        cite(0,"3920–3943 and 4068–4077","The prisoners lie in darkness from Wednesday morning until Saturday night. They start praying at about midnight.")],
      ["stile",24,"An engraved warning",event("key","The key called Promise"),{},"back"],
      ["heights",25,"The Shepherds",event("glass","A view through the glass"),
        cite(0,"4154–4173, 4182–4205 and 4237–4259","The Shepherds show Error, Caution and Clear. At Caution, the pair recognize the risk they ran at the stile. On Clear their hands shake as they try the glass.")], ["sleep",31,"A waking conversation"], ["light",32,"Within sight"],
      ["water",33,"Two depths",item("support","Who holds whom?"),compare(passage(0,33),2,"PG 131 §§391–393")], ["city",34,"Two certificates",item("admit","The King reads both")],
    ]),
    journey(0,"ferry","Ignorance","I · 5753–5776. The dreamer looks back. Vain-hope’s passenger climbs the hill alone.",[
      ["water","5753–5759","An easy crossing",item("boat","Vain-hope’s ferry"),{note:"The ferryman takes Ignorance across in his boat. No companion meets him on the far bank."}],
      ["city",35,"Empty hands",item("empty","What the gate requires")],
    ]),
    journey(0,"pliable","Pliable","I · 147–374. One of two neighbours who set out to fetch Christian back becomes a companion for just as long as the footing lasts.",[
      ["home","147–160 and 222–235","In pursuit",undefined,{note:"Pliable and Obstinate overtake Christian. Pliable stays when Obstinate turns back, eager to hear Christian read from his book."}],
      ["mire","288–310","Homeward bank",event("pliable","The two sides of the mire"),
        compare(cite(0,"288–310","In the slough Pliable gives up his claim on the promised country. He struggles out on the side nearest home."),2,"PG 131 §§29–30")],
      ["home","365–374","Back among the neighbours",undefined,
        compare(cite(0,"365–374","Some praise the retreat, some mock it. Pliable eventually joins his visitors in ridiculing Christian."),3,"1678, p. 13"),"return"],
    ]),
    journey(0,"faithful","Faithful","I · 2188–2515 and 3168–3342. Faithful tells Christian how he came as far as the valley. He passed Beautiful at noon. His final passage is by chariot.",[
      ["home","2210–2234","A city talking",undefined,{note:"After Christian leaves, the rumour of fire spreads through town. Faithful believes the danger real and follows."}],
      ["wicket","2273–2280","Clear of the slough",undefined,{note:"Faithful says he escaped the slough and reached the wicket. The curve around the mire gives no precise course for that escape."}],
      ["spring","2308–2317 and 2330–2346","Adam’s offer",undefined,{note:"At the foot of Difficulty an old man offers to make Faithful his heir. Suspecting that he will be sold as a slave instead, Faithful refuses."}],
      ["arbour","2348–2374","Beside the seat",event("seat","What Christian remembers"),{note:"A swift pursuer overtakes Faithful where Christian had slept. Christian identifies the assailant as Moses when he hears the story."}],
      ["summit","2365–2383","On past the attack",undefined,{note:"Freed from the blows of his pursuer, Faithful continues up the hill. Christian asks whether he saw the house on top."}],
      ["beautiful","2380–2390","Passing at noon",undefined,{note:"Thinking the lions asleep and with much daylight ahead, Faithful goes past the porter without stopping at the house."}],
      ["valley","2391–2429","Discontent and Shame",undefined,{note:"In Humiliation, Discontent urges him to turn back for the sake of honour. Shame attacks his scruples about conduct."}],
      ["shadow","2499–2515","A sunlit passage",event("sunshine","Compare the two accounts"),
        compare(cite(0,"2499–2515","Faithful remembers sunshine through the second valley. Christian’s story of the dark surprises by comparison."),4,"Part I, Faithful and Christian before Talkative")],
      ["fair","3168–3214 and 3326–3344","The sentence",event("trial","The trial in Vanity"),{note:"A shared indictment leads to the trial and death of Faithful. Christian is taken back to prison."}],
      ["city","3338–3342","Through the clouds",event("chariot","A different ascent"),
        compare(cite(0,"3338–3342","Two horses and a chariot wait behind the crowd. They bear Faithful towards the Celestial Gate. The account gives him no further stages on foot."),2,"PG 131 §242")],
    ]),
  ];
  const family = [
    journey(1,"family","Christiana’s company","II · 9424–14256. Sagacity tells the first stages. From the wicket the dreamer watches. The company waits at the stile and moves on together after the rescue.",[
      ["home",2,"Secret’s letter"], ["mire",4,"Mercy watches the steps"], ["wicket",5,"Sagacity leaves"],
      ["orchard",7,"Fruit over the wall",event("illness","What Samuel remembers")],
      ["house",10,"An escort"], ["cross",11,"The remembered burden"], ["spring","10740–10754","Let the water settle",event("spring","A change at the spring"),{note:"Great-heart shows where Christian once drank. This party collects water in an earthen pot and waits for the dirt to settle."}],
      ["arbour",13,"A boy goes back"],
      ["summit","10847–10852","The warning",undefined,{note:"Where Mistrust and Timorous met Christian the company sees a stage with a plate of verses."}],
      ["beautiful",14,"End of the commission"], ["valley",18,"A green valley"], ["shadow",19,"Her husband’s fear"],
      ["cave","11891–11935","Maul confronts the guide",event("maul","His accusation"),{note:"Near the end of the valley Maul emerges from the cave and accuses the guide of stealing people away. Great-heart defeats him."}],
      ["inn",24,"Two marriages",event("weddings","At the inn"),compare(passage(1,24),1,"1684, p. 161")], ["fair",27,"Grace and Martha",undefined,cite(1,"13205–13220","Martha marries Joseph. Grace marries the second son. "+second,true)],
      ["lucre","13281–13302","At the old monument",undefined,
        {note:"After remembering Faithful’s death, the company comes up to Hill Lucre and the pillar of salt. The account leaves the fate of By-ends at the mine uncertain."}],
      ["meadow",28,"Care by the river",event("nursery","What the mothers agree"),cite(1,"13304–13339",consent)],
      ["stile",29,"Those who wait",item("wait","On the highway")], ["heights",31,"Four named guests"],
      ["sleep",34,"Great-heart’s map",event("map","The right-hand way")], ["light",37,"Different summonses"],
    ]),
    journey(1,"six","Great-heart’s six","II · 13341–13412. Only these six leave for Doubting Castle. They return with two freed prisoners.",[
      ["stile",29,"Six set out",item("six","Name the six"),cite(1,"13341–13366",leave+" The 1684 transcription names Samuel as Simon here.",true)],
      ["castle",30,"Seven days",event("demolition","The walls come down")],
      ["stile",30,"Eight return",item("eight","Who joins them?"),{note:rescue},"return"],
    ]),
    journey(1,"mother","Christiana","II · 14266–14347. Her children return from the bank. Christiana goes on to the gate.",[
      ["light",38,"Within ten days"], ["water","14331–14340","A last wave",undefined,{note:"Christiana waves farewell as she goes into the water. Horses and chariots wait across the river."}],
      ["city","14340–14347","The same gate",undefined,{note:"Christiana calls at the gate and receives the welcome Christian had before her."}],
    ]),
    journey(1,"daughter","Despondency and Much-afraid","II · 13392–13499 and 14395–14419. Later the father receives a call. His daughter chooses to go too.",[
      ["castle","13392–13404","Found alive",item("ruin","The rescue"),{note:"The prisoners are a father and daughter. Their rescuers find them while pulling down the castle."}],
      ["stile","13404–13424","Food and dancing",event("dance","Back among the company"),{note:"On the road Much-afraid dances with Ready-to-halt while Christiana revives Despondency with drink and food."}],
      ["heights","13474–13499","Named at the door",event("invited","The Shepherds’ invitation"),{note:"Father and daughter hear their names among the first called in by the Shepherds."}],
      ["light","14395–14405","Her father’s summons",undefined,{note:"The post names Despondency. Much-afraid volunteers to go with him."}],
      ["water",40,"A song in the water",item("sing","The daughter’s choice"),{note:singing}],
    ]),
    journey(1,"fearing","Fearing","II · 12081–12232. Great-heart remembers a former charge in conversation with Honest. The early delays reached him by report. He personally accompanied Fearing from the Interpreter’s house.",[
      ["mire","12109–12121","A month of hesitation",event("fearing","The guide looks back"),{note:"Great-heart has heard that Fearing stayed at the slough about a month, rejecting help and refusing to go home. One sunny morning he ventured across."}],
      ["wicket","12121–12139","Two faint knocks",undefined,
        compare(cite(1,"12121–12139","He stands aside for later arrivals and barely taps the gate with the hammer. The One who opens it comes outside to meet him."),5,"Part II, Great-heart’s account of Fearing at the gate")],
      ["house","12139–12170","The unused note",undefined,{note:"Although his note requests shelter and a conductor, Fearing waits outside in the cold. Great-heart sees him from a window. He finally presents his note indoors."}],
      ["cross","12172–12176","A little cheer",undefined,{note:"The sight of the cross and sepulchre relieves some of the anxiety the guide has noticed since setting out."}],
      ["summit","12176–12179","The easy hill",undefined,{note:"Fearing has little trouble with the hill or the lions. What troubles him is whether he will be welcome at the end."}],
      ["beautiful","12181–12189","Behind a screen",undefined,{note:"Great-heart leads him inside. Too shy to join a gathering, he listens to the conversation from behind a screen."}],
      ["valley","12191–12201","Best of the valleys",undefined,{note:"Here he embraces the ground and kisses the flowers. Great-heart remembers him walking about in the valley at daybreak."}],
      ["shadow","12203–12215","A cry in the quiet",undefined,{note:"The traveller cries out about the spirits he fears. Great-heart remembers that the valley itself remained unusually quiet."}],
      ["fair","12217–12221","An angry visitor",undefined,{note:"At Vanity it is the guide who feels afraid. Fearing objects to the fair so fiercely that Great-heart expects a fight."}],
      ["sleep","12221–12225","Quite awake",undefined,{note:"Great-heart skips many episodes but singles out Fearing’s wakefulness on Enchanted Ground."}],
      ["water","12223–12232","Barely wet",undefined,
        compare(cite(1,"12223–12232","Fearing expects to drown. The guide has never seen such low water. He sees Fearing start up towards the gate, then takes his leave."),5,"Part II, Great-heart’s farewell to Fearing")],
    ]),
    journey(1,"stand","Stand-fast","II · 14069–14134 and 14454–14522. Prayer on Enchanted Ground precedes a request in Beulah. His last speech comes from the middle of the river.",[
      ["sleep","14069–14099 and 14117–14134","A kneeling stranger",event("kneeling","The story behind his prayer"),{note:"The company finds Stand-fast on his knees. He reports that Madam Bubble withdrew just as the others came up."}],
      ["light","14454–14478","News for home",event("message","Another family left behind"),{note:"The post brings an open summons. Stand-fast wants his wife and five children to hear from Great-heart about Christiana and her family."}],
      ["water","14480–14522","A pause halfway",event("jordan","The reference to Joshua"),{note:"With the river calm, Stand-fast stops in midstream to address those on the bank. He compares his footing to that of the priests bearing the ark. He disappears from their view."}],
    ]),
  ];
  return {
    name:"The road past Doubting Castle", sources, anchors, scene, passages,
    note:"Begin at the lower left. The road folds twice up the page. Christian and Hopeful cross the stile in search of ease. In the second dream six go over to rescue prisoners and eight come back. The castle stands as the first pair saw it. At Lucre the way passes below the mine. Great-heart tells Fearing’s story long after the fact. The terrain, distances, buildings and bends are imagined. The two rows of walkers count the later parties. Offor’s lines include blanks.",
    geography:{chart:"land",climate:"none",cartouche:[292,77],compass:[1290,864]},
    land:{roads, forests:[M.wood([[216,222],[336,216],[447,221],[502,225],[446,280],[321,295],[222,259]])],
      marshes:[K.rough(K.ring(292,817,81,46),{amp:6}).map(p=>p.map(K.round))],
      rivers:[stream,last,brook],hills:[[[896,779],[960,751],[1038,725],[1084,694]],[[1121,696],[1155,719],[1199,733]],
        overhang,mine,[[1029,270],[1083,263],[1135,248]],[[83,409],[147,389],[200,403],[249,397]]]},
    places:{settlements,titles:{
      "Six leave":[473,556,9,16,"plain"],"Eight return":[165,542,8,16,"plain"],
      "Vain-hope’s ferry":[1125,343,0,16,"warning"],"By-path Meadow":[324,508,0,17,"plain"],
      "The King’s highway":[1000,835,-5,22,"plain"],
    },regions:{"The climb":[575,558,798,378],"The way to Morality":[175,592,443,320],"Vanity and the mine":[462,301,460,310],"By-path Meadow":[63,277,653,480],"The final river":[518,21,850,405]}},
    books:[book(0,"The turn towards Morality stops under the hill. Faithful’s account fills in his earlier road. He never enters Beautiful. Ignorance reaches the Celestial Gate and is taken away.",first),
      book(1,second+" "+consent+" "+open,family)],
  };
}

function write(dir, sheet) {
  const { anchors, ...body } = sheet;
  const { spec } = writeSheet(dir, body);
  // The kit checks positions as numbers first. Retain shared stop names
  // in the atlas files so road vertices and visits move together.
  if (anchors) {
    const names = new Map(Object.entries(anchors).map(([k,p]) => [p,k]));
    const resolve = v => names.get(v) ?? (Array.isArray(v) ? v.map(resolve)
      : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k,p])=>[k,resolve(p)])) : v);
    writeJSON(spec,{...JSON.parse(readFileSync(spec,"utf8")),anchors});
    for (const key of ["places","land","passages"]) writeJSON(path.join(dir,key+".json"),resolve(body[key]));
  }
  console.log(body.id, weigh(spec).bytes, "bytes");
}
const views = { "": road, "-timeline": timeline, "-kin": kin, "-crossings": crossings };
for (const [suffix, build] of Object.entries(views)) {
  const id = group + suffix;
  if (!process.argv[2] || path.basename(process.argv[2]) === id)
    write(process.argv[2] || path.join(__dirname,"../../data",id), {...series, id, ...build()});
}

function crossings() {
  const spec = [];
  let part = 0;
  const readings = {
    footing:[2,"PG 131 §§391–392"], sinking:[2,"PG 131 §§391–392"],
    psalm:[3,"1678, p. 224"], support:[4,"Part I, Hopeful holding Christian in the river"],
    isaiah:[3,"1678, pp. 224–225"], admit:[2,"PG 131 §§399–400"],
    boat:[3,"1678, p. 231"], empty:[2,"PG 131 §403"], excluded:[3,"1678, p. 232"],
    wait:[1,"1684, pp. 178–179"], ruin:[1,"1684, p. 180"],
    eight:[5,"Part II, the dance after the rescue"], sing:[1,"1684, pp. 218–219"],
  };
  const mark = m => {
    const parallel = readings[m.id];
    spec.push({...(parallel ? compare(m,...parallel) : m),books:[titles[part]]});
  };
  const text = (x,y,words,size=20,style="label",tint="ink",anchor="middle") =>
    mark({mark:"text",at:[x,y],text:words,size,style,tint,anchor});
  const rule = (points,weight=1.4,tint="ink",line="solid") => mark({mark:"rule",points,weight,tint,line});
  const shape = (points,fill,tint="ink",weight=1) => mark({mark:"shape",points:round(points),fill,tint,weight});
  const card = (id,box,title,subtitle,lines,note,tint="ink",style="plain",size=21,variant=false) =>
    mark({mark:"card",id,box,title,name:title==="Certificate" ? subtitle+"’s certificate":title,text:subtitle,shape:style,size,tint,...cite(part,lines,note,variant)});
  const join = (id,from,to,name,lines,note,tint,weight=2) => mark({
    mark:"link",id,from,to,name,tint,weight,arrow:"end",...cite(part,lines,note),
  });
  text(874,73,"I   ·   Three cross the river, two enter",34,"title");
  text(876,114,"The solid bars begin when each man feels firm ground.",20,"caption");
  text(1005,160,"At the gate",18,"heading");
  text(1249,160,"The King",18,"heading");
  // The first bar begins almost immediately. Christian’s starts only
  // after Hopeful’s efforts to hold him up and the promise from Isaiah.
  const mist = (x,y,w) => K.times(24,i=>[K.round(x+w*i/23),K.round(y+Math.sin(i*1.5)*3)]);
  rule(mist(204,237,628),1,"blue");
  rule(mist(204,348,628),1,"blue");
  rule([[245,235],[837,235]],6,"teal");
  rule([[760,346],[837,346]],6,"teal");
  text(113,224,"Hopeful",28);
  text(113,334,"Christian",28);
  text(113,441,"Ignorance",28);
  card("footing",[219,172,187,54],"Firm ground","He speaks first","5578–5584",
    "Hopeful can already stand when he tries to encourage his friend. Christian hears him and loses sight of everything ahead.");
  card("psalm",[581,172,240,54],"Psalm 73","Ease can deceive","5602–5610",
    "Hopeful cites the wicked who die in comfort. The struggle in the water gives Christian no grounds to think God has abandoned him.");
  card("sinking",[217,276,191,61],"Under again","Fear of drowning","5573–5596",
    "Christian sinks as soon as he enters. Even after Hopeful speaks, he goes under again.");
  card("support",[430,261,145,56],"Held up","By Hopeful","5593–5599",
    "Hopeful struggles to keep Christian’s head above the water. When he says he sees men at the gate, Christian thinks they await Hopeful alone.","teal","round",19);
  rule([[502,238],[502,260]],3,"teal");
  rule([[502,318],[502,344]],3,"teal");
  card("isaiah",[623,277,224,58],"Isaiah 43","Now Christian stands","5612–5621",
    "Christian recalls the promise of company in the water. Only then can he feel the bottom. The rest of his crossing is shallow.");
  for (const [id,y,man] of [["hope",204,"Hopeful"],["pilgrim",315,"Christian"]]) {
    rule([[840,y+31],[876,y+31],[894,y]],2,"teal");
    card(id,[895,y-30,213,60],"Certificate",man,"5723–5731",
      man+" submits his own certificate. The pilgrims wait outside while both papers go to the King.","teal","page",21);
  }
  card("admit",[1161,214,184,91],"Both enter","The gate opens","5723–5739",letters,"teal","round",25);
  join("read-hope","hope","admit","Hopeful’s paper","5723–5734","The King reads the papers before the two men enter.","teal",3);
  join("read-pilgrim","pilgrim","admit","Christian’s paper","1169–1172 and 5723–5734",
    "The instruction Christian heard at the cross takes effect at the gate.","teal",3);
  rule([[200,439],[857,439]],2,"blue");
  rule(mist(201,458,654),1,"blue");
  // A ferry with two figures. The hull sits on the single, easy passage.
  const boat = F.boat(307,429,{crew:2,scale:2.6});
  for (const s of boat.structures) shape(s.points, "ink");
  for (const l of boat.lines) rule(round(l.points));
  card("boat",[413,377,269,55],"Vain-hope’s ferry","An easy passage","5753–5759",
    "The dreamer looks back. Vain-hope ferries Ignorance across in his boat. The two earlier travellers are already inside the city.");
  text(771,417,"Alone",20,"caption");
  card("empty",[895,395,213,66],"No certificate","He searches in vain","5759–5769",
    "Ignorance expects prompt admission. When asked for a certificate he feels inside his clothing and finds none.","red","page",22);
  rule([[1110,428],[1134,428]],3,"red");
  rule([[1134,402],[1134,454]],6,"red");
  card("excluded",[1160,395,187,66],"Taken away","To a hillside door","5769–5776",
    "The King declines to come down. The same two Shining Ones who conducted the pair bind Ignorance and carry him through the air to the door in the hillside.","red","box",22);
  spec.push({mark:"rule",points:[[47,491],[1353,491]],weight:1.2,tint:"gold"});

  part=1;
  text(264,541,"II   ·   At By-path Stile",31,"title");
  text(268,575,"Christiana stays on the highway.",19,"caption");
  card("six",[234,605,176,54],"Six leave","For the castle","13341–13366",
    leave+" Simon in the 1684 list is Samuel in Offor.","ink","plain",24,true);
  const names = ["Great-heart","Honest","Matthew","Samuel / Simon","James","Joseph"];
  const roadY = 874;
  const castle = B.castle(674,647,{flag:false,scale:1.19});
  for (const s of castle.structures) shape(s.points, s.kind === "roof" ? "red" : "paper");
  for (const l of castle.lines) rule(round(l.points),.75);
  card("ruin",[541,678,267,71],"Doubting Castle","Seven days to pull it down","13390–13408",rescue,"ink","plain",26);
  // Each strand is a pilgrim. The bottom two start at the prison.
  names.forEach((name,i) => {
    const y = 655+i*31, h = 552+i*16;
    text(198,y+6,name,19,"label","ink","end");
    rule(curve([[215,y],[317,y+15],[426,y-4],[529,h],[564,h]]),3,"ink");
    rule(curve([[788,h],[853,h],[981,y-25],[1045,y-25]]),3,"ink");
  });
  for (let i=0; i<2; i++) {
    const y = 674+i*31;
    rule(curve([[821,y],[873,y+11],[976,y+141],[1045,y+141]]),5,"teal");
    text(1059,y+147,["Despondency","Much-afraid"][i],19,"label","teal","start");
  }
  card("eight",[1071,648,259,110],"Eight return","Six and two prisoners","13392–13424",
    "The six bring Despondency and Much-afraid back. She dances with Ready-to-halt, who still holds one crutch. Her father is too hungry for music and Christiana prepares him food.","teal","round",27);
  text(1200,541,"The return",28,"title");
  text(1200,576,"Two more join the six.",19,"caption");
  rule([[1094,606],[1130,606]],3,"ink");
  text(1140,612,"Rescuers",15,"label","ink","start");
  rule([[1214,606],[1250,606]],5,"teal");
  text(1260,612,"Freed",15,"label","teal","start");
  card("wait",[51,853,368,65],"On the road","The women and two guards","13357–13365 and 13405–13412",
    "Christiana waits with the women. Feeble-mind and Ready-to-halt guard them. They see the result when the men return.","ink","box",22);
  rule([[420,roadY],[963,roadY]],4,"gold");
  text(684,851,"The King’s highway",22,"caption");
  card("sing",[992,875,357,55],"Later, a song in the river","Much-afraid goes with her father","14395–14419",
    singing,"teal","plain",21);
  return {
    name:"Who gets through?",sources,
    geography:{chart:"diagram",archetype:"board",cartouche:[229,93],spec},
    note:"Read each crossing from left to right. Hopeful’s support bridges the two upper rows. The ferry comes later. Below, count one strand for each rescuer on either side of the castle. Two more start there. The highway runs beneath them.",
    books:[book(0,"The dreamer looks back after the gate shuts. The length of each bar shows the order of events. Depth and time remain unmeasured."),
      book(1,second+" "+open)],
  };
}

function kin() {
  const houses = [
    {id:"home",name:"Christian’s family",color:"#873b37"},
    {id:"inn",name:"Gaius’s house",color:"#826030"},
    {id:"vanity",name:"Mnason’s house",color:"#456445"},
    {id:"freed",name:"The two prisoners",color:"#31636a"},
    {id:"sisters",name:"Mercy’s family",color:"#735273"},
    {id:"other",name:"Other pilgrims",color:"#435675"},
  ];
  // The parents of three brides face upwards. Nothing in the passage
  // makes Mercy a fourth daughter of either host.
  const family = tree({rows:[154,336,460],left:55,right:1345,gap:46,couple:42});
  const put = (id,row,name,epithet,house,citation,opts={}) =>
    family.person(id,row,name,epithet,{house,w:row===1 ? 121 : 180,h:58,size:18,...citation,...opts});
  put("christian",0,"Christian","Leaves first","home",compare(compare(cite(0,"64–145, 1442–1446 and 1618–1627",
    "His wife and children call after him. At Beautiful he gives the porter his former name, Graceless. He tells Charity he left four small children at home."),3,"1678, pp. 3, 50"),2,"PG 131 §125"),{major:true,aliases:["Graceless"]});
  put("christiana",0,"Christiana","Follows later","home",cite(1,"9424–9465",
    "Secret brings a letter from her husband’s King. Christiana immediately asks to take the children."),{major:true});
  const son = (id,name,rank,lines,note,opts) =>
    put(id,1,name,rank,"home",cite(1,lines,note,id==="samuel"),{solid:true,major:true,...opts});
  son("james","James","Youngest","11092–11125 and 12897–12899",
    "Prudence questions the youngest first at Beautiful. At the inn he marries the host’s daughter.");
  put("phoebe",1,"Phoebe","Gaius’s daughter","inn",passage(1,24));
  put("mercy",1,"Mercy","A neighbour","sisters",cite(1,"9642–9693 and 12896–12905",
    "Mercy joins Christiana near the beginning. By the time she marries Matthew the two have travelled a long way together."));
  son("matthew","Matthew","Eldest","11178–11182 and 12896–12905",
    "Prudence questions the eldest last. Matthew marries Mercy while the pilgrims are staying with Gaius.");
  son("samuel","Samuel","Also Simon","11154–11156, 13205–13208, 13357–13361",second,{aliases:["Simon"]});
  put("grace",1,"Grace","Mnason’s daughter","vanity",cite(1,"13205–13208",
    "At Vanity she marries Christiana’s second son. The 1684 transcription names her husband Simon here.",true));
  put("martha",1,"Martha","Mnason’s daughter","vanity",cite(1,"13205–13208",
    "Mnason’s daughter Martha marries Joseph during the long stay in Vanity."));
  son("joseph","Joseph","Next youngest","11120–11127 and 13205–13208",
    "Prudence turns to Joseph after James. His marriage to Martha brings another of Mnason’s daughters into the family.");
  family.marry("christian","christiana",["james","matthew","samuel","joseph"],{
    note:"Offor I · 64–145 and II · 9424–9465, 13357–13361, 14524–14528. These are the four sons who volunteer at the stile.",weight:4,
  });
  const branches = [
    ["james","phoebe","James’s line","Phoebe","12897–12899 and 13215–13219",
      "The innkeeper’s daughter joins the younger end of Christian’s family. The account of the stay in Vanity includes her with the mothers whose children will carry on the name."],
    ["mercy","matthew","Matthew’s line","Mercy","12549–12554 and 13575–13586",
      "Gaius wants to see the family continue through the eldest son. Later, beyond the nursery, Mercy confides a fear of miscarriage to her mother-in-law. The outcome lies beyond the scene."],
    ["samuel","grace","Samuel’s line","Grace","13205–13219 and 13316–13319",
      "Grace is one of the four women Christiana now addresses as daughters. The two forms of her husband’s name give this household a single place among the four."],
    ["martha","joseph","Joseph’s line","Martha","13205–13219 and 14524–14528",
      "Martha’s family belongs in the closing report about the sons, wives and children. No child of Joseph and Martha receives a separate farewell at the water."],
  ];
  for (const [a,b,name,mother,lines,note] of branches) {
    const inn = ["james","mercy"].includes(a);
    const id = "line-"+a;
    put(id,2,name,mother+"’s children","home",cite(1,lines+", 13336–13339",note),
      {kind:"lineage",status:"inferred",w:133,h:50,size:17});
    family.marry(a,b,[id],{weight:3,color:houses[inn?1:2].color,
      note:(inn ? "Offor II · 12896–12905. Two weddings at Gaius’s inn." :
        "Offor II · 13205–13208. Two weddings in Vanity. The 1684 transcription calls Grace’s husband Simon here.")+
        " The line below groups unnamed children in the light of II · 13215–13219 and 13316–13339."});
  }
  // In this row the hosts look up to their daughters and the lineages
  // hang from the unions. Keep the two readings in separate columns.
  put("gaius",2,"Gaius","Host at the inn","inn",compare(cite(1,"12509–12532 and 12896–12905",
    "The innkeeper knows two generations before Christian. He looks ahead to a family of pilgrims when he offers his own daughter Phoebe to James."),1,"1684, pp. 146, 161"),{w:136});
  put("mnason",2,"Mnason","Host in Vanity","vanity",compare(cite(1,"13052–13064, 13093–13097 and 13205–13208",
    "Mnason knows the guide by his voice. He calls Grace to fetch the neighbours. By the time the visitors leave he has two sons-in-law."),1,"1684, pp. 168, 172"),{w:136});
  const row = ["line-james","gaius","line-mercy","line-samuel","mnason","line-martha"];
  family.people.sort((a,b)=>row.indexOf(a.id)-row.indexOf(b.id));
  for (const bride of ["phoebe","grace","martha"]) {
    const inn = bride==="phoebe";
    family.link(inn?"gaius":"mnason",bride,"parent",{note:inn ?
      "Offor II · 12897–12899. The account of the weddings names Phoebe as Gaius’s daughter." :
      "Offor II · 13205–13208. Mnason gives both his daughters in marriage."});
  }
  const pair = tree({rows:[810],left:258,right:767,gap:128});
  pair.person("despondency",0,"Despondency","Receives a summons",{
    house:"freed",w:184,h:65,size:18,...cite(1,"13392–13408 and 14395–14403",
      "The rescuers find him close to starvation. Later he is called to be with the King by the next Lord’s Day.")});
  pair.person("afraid",0,"Much-afraid","Chooses to go too",{
    house:"freed",w:184,h:65,size:18,solid:true,...cite(1,"14403–14419",singing)});
  pair.link("despondency","afraid","parent",{label:"His daughter",pinLabel:true,note:"Offor II · 13394–13403. Father and daughter leave the castle together."});
  const a = family.layout(), b = pair.layout();
  assert.deepEqual([...a.crossings,...b.crossings],[]);
  const nodes = [...a.nodes,...b.nodes], edges = [...a.edges,...b.edges];
  for (const node of nodes) {
    if (["gaius","mnason"].includes(node.id)) node.generation=0;
    if (node.id==="afraid") node.generation=1;
    node.generation+=2;
  }
  function relative(id,name,epithet,house,at,generation,source) {
    nodes.push({id,name,epithet,house,at,generation,...source,w:159,h:56,size:18});
  }
  const tie = (from,to,kind,note,style={}) => edges.push({from,to,kind,note,...style});
  relative("grandfather","Grandfather","Christian’s paternal line","home",[146,154],0,
    compare(cite(1,"12509–12517","Gaius says he knew the father of Christian’s father. He gives no personal name to either man."),1,"1684, p. 146"));
  relative("father","Father","Christian’s father","home",[360,154],1,
    cite(1,"12509–12532","The host’s memory reaches back through this man. His further account ranges over martyrs as far back as Stephen, without connecting each of them by descent."));
  tie("grandfather","father","parent","Offor II · 12509–12511. The older man is identified through his son in Gaius’s question.");
  tie("father","christian","parent","Offor II · 12509–12511. Gaius addresses Christiana and identifies her husband’s father.");
  relative("churl","Her husband","Turns her out","sisters",[155,612],3,
    cite(1,"11275–11285","Mercy gives no personal name to the man. He denounces Bountiful in public before expelling her from his house."));
  relative("bountiful","Bountiful","Mercy’s sister","sisters",[358,612],3,
    compare(cite(1,"11272–11280","Mercy tells Prudence that her sister persisted in helping the poor even when this put her at odds with her husband."),1,"1684, p. 82"));
  a.unions.push({partners:["churl","bountiful"],at:[256.5,612],kind:"marriage",
    note:"Offor II · 11275–11280. An unhappy marriage recalled at Beautiful. Mercy’s visitor Brisk left before any such tie was formed."});
  tie("mercy","bountiful","kin","Offor II · 11272–11280. Mercy calls Bountiful her sister in her account of a failed marriage.",
    {via:[[452,430],[452,533],[358,562]]});
  relative("fearing","Fearing","His father’s brother","other",[1035,612],2,
    cite(1,"12217–12232 and 12849–12857","Great-heart remembers guiding Fearing through unexpectedly low water. Only later, at the inn, does Honest discover the connection to a new pilgrim."));
  relative("feeble","Feeble-mind","His nephew","other",[1253,612],3,
    compare(cite(1,"12813–12819 and 12852–12864","He and his father come from Uncertain. He identifies the pilgrim from Stupidity as his paternal uncle. Honest sees the likeness in his eyes and hears it in his speech."),5,"Part II, Honest at Gaius’s inn"));
  tie("fearing","feeble","kin","Offor II · 12813–12819 and 12849–12864. Feeble-mind and Fearing came from different towns. Honest recognizes family likeness before the company leaves the inn.");
  relative("ready","Ready-to-halt","Makes a will","other",[1035,810],2,
    cite(1,"12950–12973 and 14361–14373","He has offered a crutch to a friend. Now he asks Valiant to write down who should receive the pair when he no longer needs them."));
  relative("heir","The son","Heir to the crutches","other",[1253,810],3,
    cite(1,"14361–14373","Ready-to-halt describes this unnamed heir as a son who will walk in his steps. Nothing in the bequest shows the transfer or gives the son an itinerary."));
  tie("ready","heir","parent","Offor II · 14365–14367. His will names a son by what he will do. The scene leaves the beneficiary offstage.");
  // Stand-fast sends word to another family left at home.
  for (const [id,name,epithet,x] of [["stand","Stand-fast","Asks a favour",1040],["wife","His wife","Left at home",1240]]) {
    nodes.push({id,name,epithet,at:[x,123],generation:2,w:146,h:48,size:17,house:"other",
      ...cite(1,"14462–14478",id==="stand" ?
        "Stand-fast hopes Great-heart will go back to guide other pilgrims. He asks him to send an account of the two journeys to his own family." :
        "Her husband names no property he can send her. He asks that his family hear of his prayers and tears and of the way Christiana followed Christian.")});
  }
  nodes.push({id:"five",name:"Five children",epithet:"A message for home",at:[1140,194],generation:3,w:169,h:42,size:16,house:"other",kind:"lineage",
    ...cite(1,"14466–14478","The five belong to Stand-fast and his household. The request to tell them about Christian’s four sons supplies no account of what the five will do.")});
  a.unions.push({partners:["stand","wife"],children:["five"],at:[1140,123],busY:158,kind:"marriage",
    note:"Offor II · 14462–14478. A wife and five children remain at home. The last message entrusts their news to Great-heart."});
  const bands = [
    {left:40,right:1360,top:87,bottom:218,label:"The fathers Gaius remembers"},
    {left:40,right:1360,top:703,bottom:908,label:"The freed prisoners and a bequest"},
  ];
  const caption = (x,y,text,size=20,italic=false) => ({at:[x,y],text,size,italic});
  const ink = (points,stroke="trim",weight=1.2) => ({path:"M"+round(points).map(p=>p.join(" ")).join(" L"),stroke,weight});
  const sketch = part => [
    ...part.structures.map(s=>{
      const m = ink(s.points);
      return {...m,path:m.path+" Z",fill:s.kind==="roof"?"trim":"card"};
    }),
    ...part.lines.map(l=>ink(l.points,"pen",.8)),
  ];
  const vignettes = [
    {name:"Departure",...compare(cite(0,"64–145 and 1618–1655","Charity learns at Beautiful how many children the pilgrim has left behind."),4,"Part I, Charity’s questions at Beautiful"),
      marks:[caption(282,55,"I   ·   His family calls him back.",20)]},
    {name:"The letter",...cite(1,"9444–9462","The letter brings his wife and children onto the road."),
      marks:[caption(1116,55,"II   ·   She asks to bring the boys.",19,true)]},
    {name:"Two hosts",...cite(1,"12896–12905 and 13205–13220","The first marriages take place at the inn. Two more follow in Vanity."),
      marks:[caption(362,285,"Two weddings at Gaius’s inn",22),caption(1022,285,"Two weddings in Vanity",22)]},
    {name:"The four mothers",...compare(cite(1,"13304–13339",consent),1,"1684, p. 177"),marks:[
      caption(697,535,"The riverside nursery",23),caption(697,561,"Four mothers agree. The King pays.",18,true),
      ...sketch(B.house(700,618,{w:48,floors:1,tint:"#ac9762"})),
      ...K.times(3,i=>ink(K.times(37,j=>[506+j*10,630+9*i+4*Math.sin(j*1.1)]))),
      caption(697,678,"The handover goes unseen.",19,true),
    ]},
    {name:"At the crossing",...cite(1,"13392–13408 and 14403–14419",singing),
      marks:[...sketch(B.castle(143,852,{scale:.91,flag:false})),
        caption(507,765,"He goes to the river.",20),
        caption(507,876,"She crosses singing.",20,true),
        ...K.times(3,i=>ink(K.times(26,j=>[383+j*10,885+i*7+4*Math.sin(j*1.1)]))) ]},
    {name:"The companions",...cite(1,"12849–12864, 12950–12973 and 14361–14393",
      "On the road Ready-to-halt and Feeble-mind bring up the rear. At the river one makes a will and the other asks for his weakness to be buried."),
      marks:[caption(1144,554,"An uncle’s likeness",21),caption(1144,759,"A son’s inheritance",21),
        caption(1144,874,"His father hopes he will do better.",18,true)]},
    {name:"Bountiful",...cite(1,"11244–11285","The end of Brisk’s visits brings back a memory for Mercy. Her sister’s husband had also resented help given to the poor."),
      marks:[caption(202,551,"Mercy remembers a marriage",19),caption(255,675,"Bountiful kept giving to the poor.",18,true)]},
  ];
  const person = id=>nodes.find(n=>n.id===id).name;
  function reading(part,key,name,note,rows) {
    const visits = rows.map(([id,label,lines,detail,ref,where],index)=>{
      const record = cite(part,lines,detail);
      return {id:key+"/"+id+(rows.slice(0,index).some(r=>r[0]===id) ? "-"+lines.split("–")[0] : ""),place:person(id),label,
        ...(ref ? compare(record,ref,where) : record)};
    });
    return {name,note,stops:visits.map(v=>v.place),visits,refs:refsFor(visits)};
  }
  const first = reading(0,"warning","An appeal to the family",
    "Christian gives the first account of the separation. His wife will answer it in the next dream.",[
    ["christian","At home with the book","66–86","The reader who stood with his back to his house goes indoors. His warning about the city includes his wife and children in the danger.",2,"PG 131 §11"],
    ["christiana","An attempted cure","86–98","The family takes his fear for illness and tries to settle him with sleep. The account here gives the household’s response collectively."],
    ["christian","A call from behind","129–145","Christian runs with his fingers in his ears when his family calls him back. Good-will will soon ask how he came to be alone.",3,"1678, pp. 3, 15"],
    ["christiana","A proposed reunion","398–402 and 468–492","Worldly-wiseman proposes moving the family to Morality once Christian has found relief. The offer of cheap lodgings never reaches the rest of the household."],
    ["christian","Charity’s question","1618–1649","At Beautiful, Christian counts four children. His account of the prayers and tears with which he tried to persuade them takes the reader back inside the house.",2,"PG 131 §125"],
    ["christiana","In her husband’s account","1651–1664","Christian attributes his wife’s refusal to fear of losing this world. Charity then asks whether his own conduct might have discouraged her.",4,"Part I, Charity before supper at Beautiful"],
  ]);
  const later = [
    reading(1,"lesson","What the boys have learned",
      "Prudence tests the teaching the boys received at home. Her questions follow age, beginning with the youngest.",[
      ["christiana","Mother and teacher","9468–9485 and 11092–11096","Christiana once confessed to hardening her sons against their father. At Beautiful she gives Prudence leave to see how she has brought them up."],
      ["james","The youngest speaks","11096–11123","James distinguishes the work of Father, Son and Holy Ghost. His answer earns his mother praise and makes Prudence change the questions for the others."],
      ["joseph","Taking up his brother’s answer","11125–11155","Joseph refers back to James on creation. He then explains what captivity means and why saving someone from it requires the Trinity."],
      ["samuel","Second in age","11154–11178","Samuel describes heaven by who lives there. Prudence asks why he longs for it and hears about serving without weariness.",1,"1684, p. 78"],
      ["matthew","The eldest speaks last","11178–11212","Matthew acknowledges how much of the Bible he cannot understand. He describes how he prays when he meets such passages."],
      ["christian","Their father’s book","11213–11221","Prudence sends all four back to their mother for further teaching and to the book that prompted their father’s pilgrimage.",1,"1684, p. 80"],
    ]),
    reading(1,"name","Who will carry the name?",
      "Gaius connects hospitality with the survival of a pilgrim household. Follow his account back two generations and forward to the wedding at his inn.",[
      ["gaius","An enquiry before supper","12498–12507","Gaius asks who the women are. Great-heart tells him how eagerly the boys look for their father’s footprints and places where he slept."],
      ["grandfather","The limit of personal memory","12509–12515","The oldest relation the host says he knew himself is Christian’s paternal grandfather. The reference to Antioch follows this local memory.",1,"1684, p. 146"],
      ["father","Two kinds of ancestry","12509–12529","From Christian’s unnamed father the speaker ranges back to stories of martyrs. Gaius supplies no chain of individual parents linking these men to Stephen."],
      ["christian","A name to keep alive","12529–12542","Gaius hopes the four will follow their father even to his destination. His concern that the name should endure prompts a practical recommendation to Christiana."],
      ["matthew","A match proposed","12544–12554","The host singles out the eldest. With Mercy’s agreement, he suggests, the woman already travelling with Christiana could become her daughter-in-law."],
      ["mercy","Two weddings together","12896–12901","The narrator returns to the match announced before supper. He places Mercy’s marriage alongside a second union in the host’s own family.",1,"1684, p. 161"],
      ["phoebe","The host’s daughter","12897–12905","Gaius gives Phoebe to Matthew’s brother James. The newly related families spend more than another ten days at the inn."],
      ["line-james","The prediction recalled","13215–13219","At Vanity the narrator counts Phoebe among the women whose children give the family name a future. He supplies no count for this branch."],
    ]),
    reading(1,"sisters","The cost of giving",
      "For Mercy, the fate of her sister’s marriage helps explain the terms on which she is willing to enter her own.",[
      ["mercy","Her own account","10431–10443","At the Interpreter’s house Mercy says she was prepared to leave father and mother when she heard Christiana’s account of Christian in glory."],
      ["bountiful","A sister recalled","11263–11278","After Brisk stops calling, Mercy says she would stay single before giving up her work for the poor. She remembers a sister as determined as herself."],
      ["churl","The price Bountiful paid","11275–11285","The husband Mercy describes denounced her sister at the cross and put her out. Prudence asks if he too made a profession of religion.",1,"1684, pp. 82–83"],
      ["mercy","The work continues","11244–11258 and 13210–13215","Brisk had asked what she earned for the garments she made. At Vanity, after her wedding, Mercy is still clothing and feeding the poor."],
      ["christiana","A confidence","13575–13586","Mercy tells her mother-in-law what she fears may happen to her pregnancy if she cannot have the mirror. Christiana offers to speak to the Shepherds."],
      ["line-mercy","A gift for the expectant mother","13584–13586 and 13601–13614","Mercy had asked whether the glass could be bought. Sincere brings it to her as a gift. The episode gives no further news about the expected child."],
    ]),
    reading(1,"vanity","Two sisters in Vanity",
      "A summons to the neighbours introduces Grace before either marriage. The extended stay joins two pairs of siblings.",[
      ["mnason","A familiar voice","13049–13066","The host recognizes Great-heart at the door. The travellers have covered the distance from Gaius’s house in a day."],
      ["grace","A daughter sent out","13081–13097","When Honest asks to meet local people, Mnason calls Grace to invite five men, beginning with Contrite.",1,"1684, p. 168"],
      ["samuel","One groom, two readings","13205–13208","At Grace’s marriage the 1684 transcription calls the groom Simon. The later reading text, like Offor, calls him Samuel.",1,"1684, p. 172"],
      ["line-samuel","The household in the fair","13205–13219","Grace is named again among the women doing good in the town. The narrator links the growth of their families to Gaius’s hope for Christian’s name.",5,"Part II, the stay at Mnason’s"],
      ["martha","A second daughter","13205–13208","The same sentence identifies Martha’s father and husband. Her connection to Grace rests on their common parent."],
      ["joseph","A second brother","11120–11128 and 13205–13208","Prudence’s second respondent becomes Mnason’s other son-in-law. The marriage account gives no separate wedding dates."],
      ["line-martha","The next generation","13310–13339","Christiana addresses all four daughters about their children. The house among the sheepfolds offers care at the King’s expense. The mothers consent.",1,"1684, p. 177"],
      ["christiana","What she leaves","14292–14305","Christiana leaves her goods to the poor, gives her children a blessing and commends her sons’ wives to Valiant. Their crossings still lie ahead."],
    ]),
    reading(1,"message","What the last pilgrim sends home",
      "Stand-fast chooses Christiana’s story to tell his family. Trace the example her household sets before that request.",[
      ["christian","A warning from their father","13341–13355 and 13426–13430","The company reaches the stile the first pair crossed. Great-heart will put a very different reminder of the danger opposite Christian’s pillar."],
      ["matthew","Four brothers volunteer","13357–13366","Matthew heads the list of four who offer to go with Great-heart and Honest. The list puts James before Joseph, so it gives no order of seniority.",1,"1684, pp. 178–179"],
      ["despondency","A father saved","13392–13408","The rescuers find the old man nearly dead of hunger. He and his daughter come back with the six under their protection.",1,"1684, p. 180"],
      ["afraid","Dancing on the road","13408–13424","Much-afraid dances with Ready-to-halt, who manages with one crutch. Her father needs food before he can join in the general relief."],
      ["christiana","A last reminder","14317–14323 and 14331–14347","Christiana asks both prisoners to remember their deliverance. When she crosses the river, her own children turn back to their lodgings."],
      ["stand","A different family","14462–14472","Stand-fast speaks of another household left behind. He relies on Great-heart’s eventual return to send news of his arrival in Beulah."],
      ["wife","Her husband’s request","14473–14478","He asks that those at home hear about a wife who followed her husband with the children. Christiana’s welcome at the gate belongs in the account."],
      ["five","Two sets of children","14466–14478 and 14524–14532","The five are among the intended listeners. The four sons of Christian are the subjects of the story. The dreamer leaves their eventual crossings unreported.",1,"1684, p. 223, final report"],
    ]),
    reading(1,"inheritance","What passes to another pilgrim?",
      "A nephew recognizes an inherited disposition. At the river three different wills distinguish what can be handed on from what should die with its owner.",[
      ["fearing","A memory of low water","12217–12232","In Great-heart’s story, Fearing dreads the river even after a wakeful passage across Enchanted Ground. It barely wets his feet."],
      ["feeble","Family likeness","12849–12864","Asked about Fearing by Honest, the rescued man identifies his father’s brother. He sees their temperaments as much alike as their features."],
      ["ready","The loan offered","12950–12973","Outside the inn Ready-to-halt offers one crutch to Feeble-mind. The latter thinks it might prove useful against a dog. The two follow the children."],
      ["heir","A pair promised","14361–14373","Ready-to-halt reserves both crutches for a son and wishes him greater success. At the river he sees the horses and chariots that will replace them."],
      ["feeble","A burial requested","14383–14393","The nephew once recognized himself in Fearing. At his own call he declines to bequeath his feeble mind even to the poorest traveller."],
      ["despondency","A joint will","14403–14414","After his daughter volunteers to accompany him, Despondency speaks for both. He warns the others against admitting the fears that will seek new hosts after his death."],
      ["afraid","The daughter’s own voice","14416–14419","The father’s farewell can be reported word for word. The daughter sings as she crosses, but the listeners cannot make out what she sings.",5,"Part II, the departure of Despondency and Much-afraid"],
    ]),
  ];
  return {
    name:"Four sons at the stile",sources,
    note:"Gaius traces the family back two generations. Follow the four sons down from Christian and Christiana. Read up from each host to his daughters. The four lines below the weddings stand for unnamed children, with no count implied. The last band shows a father departing with his daughter and another leaving his crutches to a son. Offor’s line numbers count blanks.",
    geography:{chart:"genealogy",cartouche:[700,45],houses,bands,nodes,unions:a.unions,edges,vignettes},
    books:[book(0,"Christian tells Charity he has four children. Their names and their mother’s come from Part II.",[first]),
      book(1,second+" "+consent+" "+open,later)],
  };
}

function timeline() {
  const tracks = [
    ["word","Voices","Speech and music","#915531"],
    ["company","Company","Who walks together","#356b64"],
    ["hands","Hands","What they carry","#51466e"],
    ["danger","Danger","Trials and fears","#9a543c"],
    ["place","Thresholds","Doors and turnings","#566931"],
    ["memory","Memory","What is recalled","#5b587e"],
    ["parting","Partings","Who goes on","#8f3839"],
  ].map(([id,label,sublabel,tint])=>({id,label,sublabel,tint,kind:"thread"}));
  // One step per reported scene. Start another section at the second
  // dream. A publication date cannot measure the interval between them.
  const events = [], eras = [], segments = [], ticks = [];
  const chapters = [
    [
      ["book", "hands", "The book", "A burden", "64–86",
        "In the dream a man turns his face from his house to read. When he goes indoors and finally speaks he foresees fire overtaking the whole household."],
      ["warning","word","A warning","Evangelist",1],
      ["pliable", "parting", "Pliable turns", "The Slough", "288–314",
        "Both men fall in. Pliable struggles out on the side nearest his own house while Christian tries for the opposite bank."],
      ["help", "company", "Help", "The far bank", "310–338",
        "Help asks what became of the steps, then reaches out a hand. After Christian leaves, the dreamer himself questions the rescuer about the mire."],
      ["sinai", "danger", "A hill looms", "Morality", "486–511 and 616–629",
        "On the way to Legality, Christian stops under a hill that seems ready to crush him. Evangelist identifies it with Sinai in his explanation of bondage."],
      ["wicket", "place", "Good-will", "Wicket gate", "680–705",
        "Good-will pulls Christian through because of the danger from the castle. The gatekeeper admits him while he still carries his burden."],
      ["dust", "word", "Law and Gospel", "Interpreter", "856–885",
        "Sweeping the room sends dust into the air. Sprinkling water first allows the room to be cleaned. The Interpreter himself explains the two actions."],
      ["seal","hands","A sealed roll","At the cross",7],
      ["nap", "danger", "Sleep", "Arbour", "1303–1336",
        "Christian reads his roll on the way up Difficulty and falls asleep. The roll slips from his hand. A voice wakes him and he hurries up the slope."],
      ["seat","hands","Under the seat","Before sunset",9],
      ["lions", "place", "Chained lions", "Beautiful", 10],
      ["family", "memory", "Four children", "Charity asks", "1618–1655",
        "The pilgrim weeps when Charity asks why he has come without his family. He remembers trying to persuade them both by what he said and by what they could see of his fear."],
      ["prospect", "company", "Porter’s news", "Faithful ahead", 11],
      ["apollyon", "danger", "Apollyon", "Humiliation", "1807–1837 and 1930–1964",
        "With no armour on his back Christian chooses to face the adversary. Knocked down, he reaches his sword again and drives Apollyon away."],
      ["shadow", "place", "Ditch and quag", "Second valley", "1995–2065",
        "Men turning back warn Christian of the Shadow of Death. He keeps on along a passage so narrow that avoiding the ditch brings him close to the mire."],
      ["faithful","company","Faithful","Beyond the valley",14],
      ["sunshine", "memory", "Sunshine", "Faithful’s road", "2499–2515",
        "Faithful reports sunshine through the Shadow of Death. Christian recalls spending almost half that valley without light. A shared road has given the two men different memories."],
      ["talk", "word", "Talkative", "Conversation", "2517–2529 and 2894–2923",
        "Faithful invites a stranger into their conversation. The stranger leaves after Faithful turns from general speech about religion to the question of his own conduct."],
      ["market", "place", "Vanity Fair", "Year round", "3012–3034",
        "The way to the city runs through the town, where the fair operates throughout the year. Even family relations appear among the things for sale."],
      ["trial", "danger", "Hate-good", "In court", "3168–3214 and 3237–3252",
        "The two prisoners face a common indictment. Envy gives evidence and Pickthank accuses Faithful of insulting the very judge before whom he stands."],
      ["chariot","parting","The chariot","Vanity","3326–3346",
        "Faithful dies and goes up towards the gate by chariot. Christian returns to prison. His confinement here lasts an unspecified time."],
      ["hope","company","Hopeful joins","After the fair","3355–3364",
        "What Hopeful saw of the two men at Vanity moves him to promise Christian his company."],
      ["mine", "word", "Demas calls", "Silver mine", "3667–3705",
        "Demas offers a chance at riches. Hopeful would like to see the workings but Christian asks how many travellers they have delayed and insists on keeping to the road."],
      ["lilies", "place", "The riverside", "A rest", "3811–3846",
        "The companions drink, eat and sleep among lilies. The road grows rough when it parts from the river and they wish for easier walking."],
      ["flood", "danger", "Floodwater", "After the stile", "3846–3863 and 3915–3925",
        "Christian proposes the softer path in By-path Meadow. High water and darkness prevent the pair returning to the stile that night. They fall asleep under a shelter."],
      ["dungeon","parting","Off the road","Wednesday","3920–3943",
        "The giant drives the two into his dungeon. Their confinement runs from Wednesday morning into Saturday night."],
      ["escape", "memory", "Past escapes", "Hopeful", "3985–4009 and 4086–4090",
        "Hopeful argues against the giant’s advice. He recalls that others escaped and imagines the giant losing the use of his limbs, just as he will when the gate creaks."],
      ["prayer","word","They pray","Saturday night","4068–4076",
        "They begin to pray about midnight on Saturday. Prayer continues until almost daybreak."],
      ["key","hands","Promise","Before dawn",24],
      ["pillar", "place", "Warning pillar", "Back at the stile", "4093–4108",
        "The two agree to leave an inscription. It names the castle and its owner. Later pilgrims read the warning and escape the same danger."],
      ["glass", "memory", "A shaky view", "Hill Clear", "4237–4248",
        "The Shepherds offer a perspective glass. Memories of a previous sight still make the men’s hands shake. What looks like a gate remains hard to make out."],
      ["directions", "hands", "A route note", "The mountains", "4255–4262",
        "One Shepherd hands over written directions. Two others warn about the Flatterer and sleep. The dream breaks here and resumes as the pair descend."],
      ["conceit", "company", "Ignorance", "A side lane", "4263–4288",
        "Ignorance enters from Conceit. Asked what he can show at the gate, he lists his conduct. Christian asks why he avoided the wicket."],
      ["little", "memory", "Little-faith", "A robbery told", "4332–4383",
        "Christian tells how Little-faith was robbed while travelling alone. His spending money went but his jewels and certificate remained. The story interrupts the pair’s walk."],
      ["net", "danger", "Flatterer’s net", "A wrong turn", "4593–4643",
        "The pilgrims follow a stranger into a net. Freed by a Shining One, they admit they never consulted their directions at the junction."],
      ["atheist", "parting", "Atheist", "Going back", 30],
      ["awake", "word", "Keep talking", "Enchanted Ground", "4731–4768",
        "Hopeful asks for a nap. Christian remembers the warning against sleep and suggests conversation. His first question opens a long account of Hopeful’s change of life."],
      ["advice", "memory", "Faithful’s advice", "Hopeful recalls", "4888–4909",
        "Hopeful remembers taking his doubts about his best efforts to Faithful. Their earlier acquaintance becomes clear long after Faithful’s death."],
      ["beulah", "place", "Beulah", "City in sight", 32],
      ["bridge", "danger", "No bridge", "Before the river", "5547–5574",
        "The two guides point to an exceptional route taken by Enoch and Elijah. For these companions there is no exemption from going through the water."],
      ["ground","company","Hopeful stands","In the river","5573–5599",
        "Hopeful can stand while Christian sinks. Holding his companion up takes all his strength."],
      ["promise","word","Isaiah 43","Still in the water","5602–5621",
        "Hopeful first cites Psalm 73. Christian recalls the promise of Isaiah 43 and only then feels the ground under his own feet."],
      ["papers","hands","Certificates","At the gate","5723–5739",letters],
      ["boat","place","Vain-hope","A backward look","5753–5760",
        "After seeing the two men inside the city the dreamer turns. Ignorance is already at the river. A ferryman gives him an easy crossing."],
      ["barred","parting","No paper","Outside","5761–5777",
        "Ignorance reaches the gate and searches for a certificate. The King orders him taken away. The dreamer wakes."],
    ],[
      ["frame", "company", "Sagacity", "The next account", 1],
      ["harp", "memory", "A harp", "Her dream", "9389–9415",
        "Sagacity tells of Christiana’s troubled sleep. After the sight of a record of her deeds she dreams of Christian playing a harp before a throne."],
      ["letter","word","Secret’s letter","At home",2],
      ["mercy", "company", "Mercy", "At the door", 3],
      ["steps", "danger", "They stagger", "The Slough", 4],
      ["sagacity","parting","Sagacity leaves","Wicket gate",5],
      ["faint", "place", "Mercy faints", "Outside", "9808–9838",
        "Mercy has only her neighbour’s invitation. She falls faint at the wicket and the Keeper himself helps her in."],
      ["fruit", "hands", "Fruit taken", "Orchard wall", 7],
      ["relief", "danger", "Ruffians", "The cry heard", "10016–10037",
        "Christiana’s voice carries back to the gate. The Reliever intervenes and asks why the women did not request an escort when they first entered."],
      ["rake", "word", "The muck-rake", "Interpreter", 9],
      ["guide","company","Great-heart","First escort",10],
      ["release", "memory", "The burden", "At the cross", 11],
      ["spring", "place", "A muddy spring", "Hill Difficulty", "10740–10760",
        "Their guide shows where Christian drank clear water. The party lets the dirt settle in an earthen pot before drinking. Chains and a ditch now block the side paths."],
      ["bottle","hands","A bottle","The arbour",13],
      ["escort", "parting", "Guide goes back", "Beautiful", "10926–10949",
        "The porter recognizes Great-heart’s voice. Offered a night’s lodging, the guide says he will go home to his master that very night."],
      ["exam", "word", "Prudence", "Four sons", "11092–11125 and 11154–11182",
        "Prudence begins with James and turns to Joseph next. Samuel is second in age. Matthew, the eldest, answers last."],
      ["brisk", "company", "Brisk withdraws", "Mercy at work", "11222–11234 and 11244–11261",
        "The suitor who admired Mercy’s industry stops visiting when he learns that her sewing clothes the poor. Prudence had predicted his reaction."],
      ["illness", "danger", "Matthew ill", "Skill called", "11287–11326",
        "Samuel remembers the orchard and asks their mother what Matthew ate. The physician identifies the source of the sickness after hearing the family’s account."],
      ["cure", "hands", "A pill tasted", "Christiana", "11326–11353",
        "A first purge proves too weak. Christiana tastes a pill from the second preparation before persuading Matthew to take it. He recovers enough to walk with a staff."],
      ["back","company","The guide returns","Beautiful",17],
      ["monument", "memory", "The battle site", "Samuel asks", "11704–11718 and 11758–11771",
        "Samuel asks Great-heart where his father fought Apollyon. The guide names a narrow passage beyond Forgetful Green. The inscription they come upon recalls the fight."],
      ["maul", "danger", "Maul", "Cave mouth", "11889–11932",
        "At the end of the valley Maul accuses Great-heart of taking women and children away from his master’s kingdom. The guide answers before the two fight."],
      ["honest", "company", "Honest", "Awakened", 20],
      ["fearing", "memory", "Fearing", "An earlier charge", "12081–12121 and 12217–12232",
        "Great-heart recalls a man who spent a long time at the Slough but crossed the last river in remarkably low water. The guide is still far from that river with this party."],
      ["inn", "place", "Gaius", "An inn found", "12462–12507",
        "Christiana asks for lodging. Once he has sent for supper, Gaius asks who the women are. Great-heart explains the connection to Christian."],
      ["proposal", "word", "A match", "Gaius advises", "12529–12554",
        "The host hopes Christian’s name will survive and suggests a wedding. He names Matthew and Mercy in advance of the account of the ceremony."],
      ["cave", "danger", "Slay-good", "Rescue", "12782–12809",
        "Great-heart defeats the giant and brings the captive Feeble-mind back to the inn. The rescued man can now tell his own story."],
      ["weddings", "company", "Two weddings", "At the inn", 24],
      ["rear", "hands", "A crutch offered", "Leaving Gaius", "12941–12973",
        "Great-heart promises to slow down. Ready-to-halt offers a crutch and Feeble-mind jokes about using it against a dog. They bring up the rear together."],
      ["host", "place", "Mnason", "By evening", 26],
      ["grace", "company", "Two sisters", "In Vanity", "13205–13219",
        "Grace marries Samuel and Martha marries Joseph. Their father is the pilgrims’ host. Mercy continues to serve the poor while the visitors remain in town."],
      ["monster", "danger", "The beast", "Wounded", "13221–13225 and 13239–13254",
        "Great-heart and four townsmen keep watch for the creature that carries off children. They wound and lame it. Its death is still a prediction."],
      ["nursery","word","Mothers agree","By the river","13304–13339",consent],
      ["stile","parting","Six leave","By-path Stile","13341–13366",
        leave+" The 1684 transcription calls Samuel Simon here."],
      ["giant", "danger", "Giant Despair", "Slain", "13378–13390",
        "The six surround the giant. Honest strikes down Diffidence when she intervenes and Great-heart kills Despair. Only then do the rescuers turn to the walls."],
      ["demolition","hands","Walls fall","Seven days","13390–13399",
        "The six spend seven days demolishing the castle. They find Despondency and his daughter Much-afraid alive."],
      ["return","company","Eight return","On the road","13401–13413",rescue],
      ["dance", "word", "Road music", "Much-afraid", "13408–13424",
        "Ready-to-halt dances with the rescued daughter, keeping one crutch in hand. Christiana feeds her father, whose first need is relief from hunger."],
      ["opposite", "memory", "Two warnings", "At the pillar", "13426–13435",
        "Great-heart sets the giant’s head on a pole across from the pillar Christian erected. The new sign faces the old warning across the highway."],
      ["invited", "place", "Four called in", "Shepherds", "13484–13504",
        "The Shepherds call Feeble-mind, Ready-to-halt, Despondency and Much-afraid by name. They explain why the strongest travellers can be left to enter on their own."],
      ["mirror", "hands", "Mercy’s mirror", "Dining room", "13575–13599 and 13601–13614",
        "Turned one way the glass shows the viewer’s own features. Turned another it shows the Prince. Christiana asks on Mercy’s behalf and the Shepherds give it to her."],
      ["valiant", "company", "Valiant joins", "After a fight", "13668–13700 and 13712–13732",
        "The wounded traveller describes the attack he has repelled. Great-heart examines his blade and welcomes him as a companion."],
      ["tell", "memory", "Tell-true", "Dark-land", "13742–13760 and 13775–13789",
        "Valiant learned about Christian from a visitor to his homeland. He discovers that the very family Christian left behind is now walking with him."],
      ["couch", "danger", "A tempting seat", "Slothful’s Friend", "13963–13986",
        "The children lose shoes in the mire. Despite their weariness nobody proposes a halt in the furnished arbour."],
      ["map", "hands", "The pocket map", "By tinder-box", "13988–14005",
        "Great-heart strikes a light at a turn he cannot recognize in the dark. His map sends him right. The cleanest-looking route ends in a pit of mud."],
      ["sleepers", "parting", "Two left asleep", "Another arbour", "14007–14047",
        "Heedless and Too-bold answer without waking. Great-heart explains that their disjointed words are the speech of sleepers. The party cannot take them along."],
      ["kneeling", "memory", "Stand-fast", "Madam Bubble", "14069–14099 and 14117–14134",
        "The travellers see Stand-fast on his knees. He tells them that Madam Bubble had offered to make him happy and had left just as they came up."],
      ["bank", "place", "The river ahead", "Beulah", 37],
      ["call","word","Christiana","Within ten days","14266–14281",
        "The summons names Christiana. Ten days is the time allowed for her arrival."],
      ["blessing", "memory", "The mark", "A blessing", "10478–10495 and 14292–14305",
        "Christiana can still see the mark first set on her children after their bath. She blesses them and asks Valiant to look after them."],
      ["mother","place","A last wave","The crossing","14331–14347",
        "Christiana takes leave as she enters the water. She reaches the gate while the children return from the bank."],
      ["crutches","hands","The crutches","Ready-to-halt","14349–14373",
        "Ready-to-halt bequeaths his crutches to the son who will follow him. At the river he sees chariots and horses."],
      ["mind","danger","Feeble-mind","His last request","14374–14394",
        "Feeble-mind declines to leave his feeble mind even to the poorest pilgrim. He asks Valiant to bury it."],
      ["will", "word", "A joint will", "Despondency", "14395–14414",
        "The post summons the father. When his daughter volunteers to go too, he asks the survivors to bar their doors to the fears that once plagued both of them."],
      ["song","company","Two go together","Much-afraid","14395–14419",singing],
      ["hand","hands","A hand","Honest","14421–14435",
        "Good-conscience meets Honest by arrangement and helps him through water which has overflowed the banks."],
      ["trumpets","parting","Trumpets","Valiant-for-truth","14437–14452",
        "The same post next summons Valiant. He leaves his sword to a successor and takes his scars with him."],
      ["message", "memory", "Word for home", "Five children", "14454–14478",
        "Stand-fast asks Great-heart to send word to the wife and five children he left behind. He wants them to hear how Christiana followed her husband and where she went."],
      ["jordan","word","Jordan","Stand-fast",42],
      ["welcome", "place", "A welcome", "Beyond the water", "14514–14522",
        "Stand-fast vanishes from view. The dreamer describes horses, chariots and musicians as the pilgrims enter one after another. He then draws a limit around his testimony."],
      ["sons","parting","Still alive?","By report",43,open],
    ],
  ];
  const kinds = {
    pliable:"divergence", seat:"discovery", apollyon:"battle", faithful:"convergence",
    chariot:"death", hope:"convergence", key:"discovery", promise:"revelation", barred:"divergence",
    mercy:"convergence", guide:"convergence", escort:"divergence", brisk:"divergence", illness:"discovery",
    maul:"battle", cave:"battle", weddings:"convergence", grace:"convergence", monster:"battle",
    stile:"divergence", giant:"battle", return:"convergence", valiant:"convergence", map:"discovery",
  };
  const parallels = {
    book:[2,"PG 131 §§10–11"], warning:[3,"1678, pp. 2–3"], wicket:[3,"1678, pp. 14–15"],
    seal:[2,"PG 131 §§93–94"], family:[4,"Part I, Charity before supper at Beautiful"],
    chariot:[2,"PG 131 §§242–243"], hope:[2,"PG 131 §244"], papers:[3,"1678, pp. 229–230"],
    boat:[2,"PG 131 §403"], barred:[3,"1678, p. 232"],
    letter:[5,"Part II, Secret at Christiana’s door"], exam:[1,"1684, pp. 76–80"],
    monument:[1,"1684, p. 99"], weddings:[1,"1684, p. 161"],
    nursery:[1,"1684, pp. 177–178"], demolition:[1,"1684, p. 180"], dance:[1,"1684, p. 181"],
    will:[5,"Part II, Despondency’s will"], sons:[1,"1684, p. 223"],
  };
  for (const [i,rows] of chapters.entries()) {
    const id = i ? "later" : "first", t0=events.length+i, t1=t0+rows.length+1;
    eras.push({id,label:titles[i],segment:id,t0,t1});
    segments.push({id,t0,t1,mode:"linear",weight:rows.length+1,breakAfter:!i});
    rows.forEach(([key,track,name,date,row,note], j) => {
      const record = passage(i,row);
      const event = {
        id:key,track,name,date,segment:id,era:id,t:t0+j+1,books:[titles[i]],
        readingOrder:events.length+1,major:true,kind:kinds[key]??"milestone",certainty:"canonical",
        ...record,note:note ?? record.note,
      };
      if (parallels[key]) Object.assign(event,compare(event,...parallels[key]));
      if (key==="stile") Object.assign(event,cite(1,row,note,true));
      if (key==="grace") Object.assign(event,compare(cite(1,row,note+" The early transcription has Simon here.",true),5,"Part II, the stay at Mnason’s"));
      if (key==="monument") event.note+=" The 1684 transcription calls the speaker Simon.";
      events.push(event);
    });
    const divisions = i ? [["sagacity","The wicket"],["back","Beautiful"],["host","Vanity"],["stile","The stile"],["map","The map"],["trumpets","Last calls"]]
      : [["wicket","The wicket"],["lions","Beautiful"],["trial","Vanity"],["dungeon","The dungeon"],["conceit","Conceit"],["papers","The gate"]];
    for (const [key,label] of divisions) ticks.push({label,t:events.find(e=>e.id===key).t,segment:id,major:true});
  }
  const links = [
    ["seal","seat","The lost roll","Christian must retrace his steps to recover the roll he received at the cross.","causal"],
    ["flood","dungeon","The way back","Their failure to regain the stile leaves them asleep on the giant’s land when he comes out in the morning.","causal"],
    ["directions","net","Unread directions","The written note goes unread at the junction. Once trapped, Hopeful recalls the precaution they forgot to take.","causal"],
    ["fruit","illness","An earlier meal","Samuel’s question recalls the orchard. Skill identifies what Matthew ate as the cause of his illness.","causal"],
    ["illness","cure","A second medicine","When the physician’s first attempt fails, Christiana helps persuade her son to take the second medicine.","causal"],
    ["giant","demolition","An end to the prison","The giant’s death clears the way for the seven days of work on his castle.","causal"],
    ["will","song","A voluntary crossing","Much-afraid volunteers when her father receives his summons. They give one warning to their friends before they go."],
    ["chariot","hope","A new companion","Faithful dies. Hopeful saw him suffer and now offers to walk beside Christian.","causal"],
    ["prayer","key","Before dawn","Christian remembers the key as their long prayer ends."],
    ["ground","promise","Only then","Christian struggles long after Hopeful feels the bottom. He remembers Isaiah’s words before finding his own footing."],
    ["stile","return","Two more","Despondency and Much-afraid come back with the six who volunteered.","causal"],
    ["return","song","The daughter","Much-afraid returns from the castle with her father. She later chooses to go through the river with him."],
  ].map(([from,to,label,note,kind="convergence"])=>{
    const pair = [from,to].map(id=>events.find(e=>e.id===id));
    return {from,to,label,shortLabel:label,note,books:pair[0].books,refs:refsFor(pair),
      locator:pair.map(e=>e.locator).join(" · "),kind};
  });
  const chronology = {
    basis:"Read the two parts in the order of Offor’s text. Each step is a scene. The prayer begins about midnight on Saturday. The seven days belong to the later demolition.",
    uncertainty:"The interval between dreams has no date. Christiana has up to ten days to answer her call. The dreamer leaves before seeing any of her sons cross.",
    travel:"Follow Much-afraid from the return of the eight to her father’s summons. At the river she makes her own choice.",refs:[0,1],
  };
  const tours = [
    [
      ["A family remembered","book warning wicket lions family","The family hears Christian’s fears before he leaves. Charity’s questions at Beautiful take him back to that first conversation."],
      ["Who takes Faithful’s place?","prospect faithful sunshine talk market trial chariot hope advice","A man the porter has seen becomes Christian’s companion. Hopeful steps into his place and later reveals his own debt to him."],
      ["The wrong side of the hedge","mine lilies flood dungeon escape prayer key pillar","After resisting Demas the pair accept an easier walk. Their escape leaves a written warning where they left the highway."],
      ["Two kinds of paper","seal nap seat directions net awake ground promise papers","The recovered roll will be needed at the gate. The Shepherds’ other paper could have kept its holders out of the net."],
      ["The crooked approach","conceit papers boat barred","The first interview anticipates the final demand for a certificate. The successful men enter before the dreamer looks back."],
    ],[
      ["Mercy finds a place","mercy steps faint brisk proposal weddings grace mirror","A neighbour with no letter waits at the wicket. Later the woman who invited her speaks to the Shepherds as her mother-in-law."],
      ["Matthew and the fruit","fruit exam illness cure back nursery","The eldest son answers last at Beautiful. His brother supplies the clue to his illness. At the nursery Christiana again remembers the fruit."],
      ["Great-heart’s commission","relief guide escort back maul cave monster giant map","One commission ends at Beautiful. On his return the guide will fight giants, rescue a prisoner and lead a party in the dark."],
      ["The two freed prisoners","stile demolition return dance invited will song","The daughter who dances on the road and the father in need of food hear their names called together at the Shepherds’ door."],
      ["Who leaves what behind?","call blessing mother crutches mind will song hand trumpets message jordan welcome sons","The last summonses come separately. A son may inherit crutches and a successor a sword. Stand-fast entrusts a message to his guide."],
    ],
  ];
  return {
    name:"Who goes on together?",sources,
    note:"Christian changes companions at Vanity. At the river he depends on Hopeful. Christiana’s company grows by two at the stile, then separates as the calls arrive. Read the headings as moments in the story.",
    geography:{chart:"timeline",archetype:"chronicle",cartouche:[700,40],calendar:"Two parts in reading order",
      chronology,annotations:[
        {at:[35,19],width:235,title:"Two rolls",text:"Evangelist gives a warning. A Shining One gives Christian the roll for the gate. I · 129–145, 1169–1172."},
        {at:[295,19],width:235,title:"After the gate shuts",text:"The dreamer looks back to the river. An easy crossing ends in a fruitless search for a paper. I · 5753–5776."},
        {at:[870,19],width:235,title:"A second loss",text:"Christian retraces his steps for his roll. Christiana sends a boy back for a bottle. II · 10829–10845."},
        {at:[1130,19],width:235,title:"The daughter’s choice",text:"Much-afraid learns of her father’s summons and chooses to go with him. She crosses singing. II · 14403–14419."},
      ],scale:{unit:"scene",xLeft:164,xRight:1328,breakGap:20,segments},eras,tracks,axis:{ticks},events,links},
    places:{regions:{"Christian’s dream road":[155,52,500,870],"Christiana’s dream road":[671,52,699,870]}},
    books:titles.map((title,i)=>{
      const chosen = events.filter(e=>e.books[0]===title);
      const name = i ? "A company gathers and parts" : "From warning to examination";
      return book(i,i ? second+" "+open : "The castle gives local times. Neither those times nor the number of scenes dates the whole pilgrimage.",
        [{name,stops:chosen.map(e=>e.name),refs:refsFor(chosen),
          note:i ? "First Sagacity speaks. At the wicket the dreamer begins to see for himself. At the end he has only hearsay."
            : "Christian holds a sealed roll long before he needs it. With both certificates accepted the dreamer looks back at Ignorance."},
          ...tours[i].map(([name,keys,note])=>{
            const stops = keys.split(" ").map(key=>chosen.find(e=>e.id===key));
            return {name,stops:stops.map(e=>e.name),refs:refsFor(stops),note};
          })]);
    }),
  };
}
