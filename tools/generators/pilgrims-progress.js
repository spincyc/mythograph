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
const sources = parts[1].sources.map(s => s[1]);
assert.deepEqual(parts[0].sources[0], parts[1].sources[0]);
const second = "Prudence calls the second son Samuel at Beautiful. The 1684 transcription calls him Simon at his marriage to Grace and at the stile. Offor has Samuel throughout these scenes.";
const consent = "All four mothers agree to care at the King’s expense. The dreamer never describes the handover.";
const open = "The dreamer leaves before seeing the four sons, their wives or their children cross. He later hears they are still alive.";
const leave = "Great-heart and Honest take Matthew, Samuel, James and Joseph to the castle. Christiana and the other women wait on the road with Feeble-mind and Ready-to-halt.";
const rescue = "The six spend seven days pulling down the castle. They bring Despondency and his daughter Much-afraid back to the road with them.";
const singing = "When her father receives his summons, Much-afraid chooses to go with him. She sings as she crosses. Nobody can make out the words.";
const letters = "Each pilgrim gives up a certificate. The King reads both before ordering the gate opened. The sealed roll at the cross has this purpose. Evangelist’s earlier warning sends Christian on his way.";
const refsFor = entries => [...new Set(entries.flatMap(x => x.refs))].sort();
const book = (i, limits, routes = []) => ({ title: titles[i], unit: "part", limits, sources: sources.slice(0, i + 1), routes });
const cite = (i, lines, note, variant = false) => ({
  locator: (i ? "II" : "I") + " · Offor " + lines + (variant ? " · 1684, pp. 78, 172, 178" : ""),
  refs: variant ? [0, 1] : [0], note,
});
// A line span allows a closer cut within a scene, or a correction where
// the passage continues beyond the plate (e.g. consent at 13336–13339).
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
    sleep: ["Enchanted Ground", 344, 256, 0, 58, "landmark"],
    light: ["Beulah", 625, 206, 0, 42, "landmark"],
    water: ["Last river", 893, 255, -50, 57, "landmark"],
    city: ["Celestial Gate", 1200, 211, 0, 42],
  };
  const keys = Object.keys(sites), name = key => sites[key][0];
  const anchors = Object.fromEntries(keys.map(k => [k, sites[k].slice(1, 3)]));
  const settlements = Object.fromEntries(keys.map(k => {
    const [place,,,dx,dy,kind = "illustrated"] = sites[k];
    return [place, { at: anchors[k], offset: [dx,dy], kind, major: !["mire", "inn", "summit", "arbour", "shadow", "valley"].includes(k) }];
  }));
  const {home, wicket, house, cross, arbour, beautiful, inn, fair, stile, castle, water, city} = anchors;
  const sketch = (k, part) => K.place(part, ...k);
  const knoll = points => K.group(K.line(curve(points), 1.2), K.hachures(points, { gap: 10, length: 15, weight: .8 }));
  const hill = points => K.group(K.line(curve(points), 1.6), K.hachures(points, { gap: 8, length: 24, weight: .9 }));
  const ridge = [[66,394],[111,312],[137,345],[181,281],[228,347],[251,325],[280,382]];
  const last = curve([[936,0],[876,105],[915,179],water,[917,318],[1017,370]]);
  // Taper the water where its reach passes out of the scene.
  const banks = K.ribbon(last.slice(0,-2),26,67);
  banks.splice(banks.length/2, 0, last.at(-1));
  const stream = curve([[480,472],[523,512],[611,524],[687,484],[719,385]]);
  const scene = K.group(
    // Three separate encounters with water.
    K.shape(banks, "water", "#87afb4", "wave"),
    K.shape(K.ribbon(stream, 19, 1), "water", "#87afb4", "wave"),
    K.shape(K.rough(K.ring(292,817,60,21), {amp:5}), "foundation", "#978650", "horizontal"),
    K.times(6, i => K.shape(K.ring(253 + i * 16, 833 - i * 5, 6, 3, 8), "masonry", "#d0bc90")),
    sketch(home, K.group(K.skyline(-77,-17,149,{ high:51 }), B.gatehouse(0,0,{h:48,shut:false}),
      B.tower(-45,0,{h:47,w:18,top:"cone",windows:1}), B.house(45,0))),
    sketch(wicket, B.gatehouse(0,0,{h:51,w:36,shut:false})),
    sketch(house, B.house(0,0,{w:54,floors:2})),
    sketch(cross, K.group(K.shape([[-5,0],[-5,-43],[-28,-43],[-28,-52],[-5,-52],[-5,-69],
      [5,-69],[5,-52],[28,-52],[28,-43],[5,-43],[5,0]], "roof","#724126"),
      knoll([[-60,21],[-21,0],[10,0],[37,12],[72,24]]))),
    hill([[847,785],[917,749],[990,726],[1056,689],[1104,681],[1154,711]]),
    sketch(arbour, K.group(K.wall(-21,-21,3,21), K.wall(18,-21,3,21),
      K.roof(-24,-21,48,13,{tint:"#67744a"}), K.line([[-14,0],[-14,-6],[14,-6],[14,0]],1.5))),
    sketch(beautiful, K.group(B.house(0,0,{w:55,floors:3,roofTint:"#8a6342"}),
      [-1,1].map(s => B.tower(s*40,0,{h:74,top:"dome",windows:2})))),
    knoll([[1161,448],[1217,483],[1261,492],[1326,470],[1361,436]]),
    knoll([[1004,427],[1042,394],[1095,421],[1138,402],[1177,431]]),
    sketch(inn, B.house(0,0,{w:40,stuff:"timber",floors:2})),
    sketch(fair, K.group(K.skyline(-58,-18,116,{high:42}),
      [-1,0,1].map(i => B.tent(i*36,0,{w:35,h:i ? 22:32,stripe:"#984934"})))),
    [[519,476],[551,486],[655,481],[548,544],[670,529],[712,471]].map(([x,y],i) =>
      F.tree(x,y,{h:i%2 ? 33:42,seed:17+i})),
    B.house(599,497,{w:36,roofTint:"#965635"}),
    sketch(stile, K.group(K.line([[-30,0],[-12,-18],[7,-18],[32,0]],2.4),
      [-12,7].map(x=>K.line([[x,-34],[x,0]],3)),
      [-4,-12].map(y => K.line([[-32,y],[28,y]],1.2)))),
    sketch(castle, B.castle(0,0,{tint:"#8e796a",flag:false})),
    // The two processions give the counts in II, 13357–66 and 13392–13408.
    K.times(6, i => F.person(433+i*14,595+i*3,{pose:"walk",flip:true})),
    K.times(8, i => F.person(116+i*14,574+i*3,{pose:"walk",flip:true})),
    hill(ridge), knoll([[88,403],[139,389],[185,398],[222,376],[260,392]]),
    K.sun(628,111,37), F.flock(717,141,{scale:1.5}),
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
  leg("mire","wicket",[[345,811],[403,796]]);
  leg("wicket","house",[[512,802],[555,828]]);
  leg("house","cross",[[697,782],[729,772]]);
  leg("cross","arbour",[[864,758],[925,730]]);
  leg("arbour","summit",[[1045,707],[1062,680]]);
  leg("summit","beautiful",[[1154,684],[1188,707]]);
  leg("beautiful","valley",[[1315,688],[1340,612],[1321,555]]);
  leg("valley","shadow",[[1211,485],[1169,446]]);
  leg("shadow","inn",[[1049,439],[1001,490]]);
  leg("inn","fair",[[887,499],[858,460]]);
  passages.push({from:name("shadow"),to:name("fair"),via:[[1049,439],[1001,490],[948,529],[887,499],[858,460]]});
  leg("fair","meadow",[[724,449],[672,465],[625,497]]);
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
      ["wicket",5,"Still burdened"], ["house",6,"Sweeping the dust"], ["cross",7,"A sealed roll",event("seal","A second paper")],
      ["arbour",8,"Sleep on the climb"], ["summit","1321–1364","The missing roll",undefined,
        {note:"At the top Christian reaches for his roll. The search sends him back downhill."}],
      ["arbour",9,"Under the seat",event("seat","The climb repeated"),{},"return"],
      ["summit","1380–1413","Sunset",undefined,{note:"The sun sets before Christian regains the height."},"again"],
      ["beautiful",10,"Past the lions"], ["valley",12,"Apollyon"], ["shadow",13,"Ditch and quag"],
      ["fair",19,"Faithful’s chariot",event("chariot","Two exits at Vanity"),
        {note:"After his death Faithful ascends by chariot. Christian goes back to prison and later escapes."}],
    ]),
    journey(0,"pair","Christian and Hopeful","I · 3355–5749. Hopeful joins Christian. A shortcut takes the two into captivity. At the last river one man holds the other up.",[
      ["fair",19,"Hopeful joins",undefined,{note:"What Hopeful sees of the two men at the fair prompts him to join Christian."}], ["meadow",22,"Rest among lilies"],
      ["stile","3846–3863","A softer way",undefined,{note:"The two step over the stile into the meadow to spare their feet."}],
      ["castle",23,"Giant Despair",event("prayer","Near midnight")],
      ["stile",24,"An engraved warning",event("key","The key called Promise"),{},"back"],
      ["heights",25,"The Shepherds"], ["sleep",31,"A waking conversation"], ["light",32,"Within sight"],
      ["water",33,"Two depths",item("support","Who holds whom?")], ["city",34,"Two certificates",item("admit","The King reads both")],
    ]),
    journey(0,"ferry","Ignorance","I · 5753–5776. The dreamer looks back. Vain-hope’s passenger climbs the hill alone.",[
      ["water","5753–5759","An easy crossing",item("boat","Vain-hope’s ferry"),{note:"The ferryman takes Ignorance across in his boat. No companion meets him on the far bank."}],
      ["city",35,"Empty hands",item("empty","What the gate requires")],
    ]),
  ];
  const family = [
    journey(1,"family","Christiana’s company","II · 9424–14256. Sagacity tells the first stages. From the wicket the dreamer watches. The company waits at the stile and moves on together after the rescue.",[
      ["home",2,"Secret’s letter"], ["mire",4,"Mercy watches the steps"], ["wicket",5,"Sagacity leaves"],
      ["house",10,"An escort"], ["cross",11,"The remembered burden"], ["arbour",13,"A boy goes back"],
      ["summit","10847–10852","The warning",undefined,{note:"Where Mistrust and Timorous met Christian the company sees a stage with a plate of verses."}],
      ["beautiful",14,"End of the commission"], ["valley",18,"A green valley"], ["shadow",19,"Her husband’s fear"],
      ["inn",24,"Two marriages"], ["fair",27,"Grace and Martha",undefined,cite(1,"13205–13220","Martha marries Joseph. Grace marries the second son. "+second,true)],
      ["meadow",28,"Care by the river",event("nursery","What the mothers agree"),cite(1,"13304–13339",consent)],
      ["stile",29,"Those who wait",item("wait","On the highway")], ["heights",31,"Four named guests"],
      ["sleep",34,"Great-heart’s map"], ["light",37,"Different summonses"],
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
    journey(1,"daughter","Despondency and Much-afraid","II · 14395–14419. Later the father receives a call. His daughter chooses to go too.",[
      ["light","14395–14405","Her father’s summons",undefined,{note:"The post names Despondency. Much-afraid volunteers to go with him."}],
      ["water",40,"A song in the water",item("sing","The daughter’s choice"),{note:singing}],
    ]),
  ];
  return {
    name:"The road past Doubting Castle", sources, anchors, scene, passages,
    note:"Begin at the lower left. The road folds twice up the page. Christian and Hopeful cross the stile in search of ease. In the second dream six go over to rescue prisoners and eight come back. The castle stands as the first pair saw it. The terrain, distances, buildings and bends are imagined. The two rows of walkers count the later parties. Offor’s lines include blanks.",
    geography:{chart:"land",climate:"none",cartouche:[292,77],compass:[1290,864]},
    land:{roads, forests:[M.wood([[216,222],[336,216],[447,221],[502,225],[446,280],[321,295],[222,259]])],
      marshes:[K.rough(K.ring(292,817,81,46),{amp:6}).map(p=>p.map(K.round))],
      rivers:[stream,last],hills:[[[896,779],[960,751],[1038,725],[1084,694]],[[1121,696],[1155,719],[1199,733]]]},
    places:{settlements,titles:{
      "Six leave":[473,556,9,16,"plain"],"Eight return":[165,542,8,16,"plain"],
      "Vain-hope’s ferry":[1125,343,0,16,"warning"],"By-path Meadow":[324,508,0,17,"plain"],
      "The King’s highway":[1000,835,-5,22,"plain"],
    },regions:{"The climb":[575,558,798,378],"By-path Meadow":[63,277,653,480],"The final river":[518,21,850,405]}},
    books:[book(0,"The path selects scenes from Offor. The earlier detour to the hill and many conversations fall between stops. Ignorance reaches the gate and is taken away.",first),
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
  const mark = m => spec.push({...m, books:[titles[part]]});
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
    "On the King’s orders the same two Shining Ones who conducted the pair bind Ignorance and carry him away.","red","box",22);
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
  card("eight",[1071,648,259,110],"Eight return","Six and two prisoners","13392–13417",
    "The six bring Despondency and Much-afraid back. She dances with Ready-to-halt.","teal","round",27);
  text(1200,541,"The return",28,"title");
  text(1200,576,"Two more join the six.",19,"caption");
  card("wait",[51,853,368,65],"On the road","The women and two guards","13357–13365",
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
  ];
  // The parents of three brides face upwards. Nothing in the passage
  // makes Mercy a fourth daughter of either host.
  const family = tree({rows:[162,377,601],left:55,right:1345,gap:46,couple:42});
  const put = (id,row,name,epithet,house,citation,opts={}) =>
    family.person(id,row,name,epithet,{house,w:row===1 ? 121 : 180,h:58,size:18,...citation,...opts});
  put("christian",0,"Christian","Leaves first","home",cite(0,"64–145",
    "His wife and children cry after him when he runs from home. None of them takes this first road with him."),{major:true});
  put("christiana",0,"Christiana","Follows later","home",cite(1,"9424–9465",
    "Secret brings a letter from her husband’s King. Christiana immediately asks to take the children."),{major:true});
  const son = (id,name,rank,lines,note,opts) =>
    put(id,1,name,rank,"home",cite(1,lines,note,id==="samuel"),{solid:true,major:true,...opts});
  son("james","James","Youngest","11092–11125 and 12897–12899",
    "Prudence questions the youngest first at Beautiful. At the inn he marries the host’s daughter.");
  put("phoebe",1,"Phoebe","Gaius’s daughter","inn",passage(1,24));
  put("mercy",1,"Mercy","A neighbour",undefined,cite(1,"9642–9693 and 12896–12905",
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
  put("gaius",2,"Gaius","Host at the inn","inn",cite(1,"12896–12905",
    "Two marriages take place at the inn. Gaius gives his own daughter Phoebe to James."));
  put("mnason",2,"Mnason","Host in Vanity","vanity",passage(1,27));
  family.marry("christian","christiana",["james","matthew","samuel","joseph"],{
    note:"Offor I · 64–145 and II · 9424–9465, 13357–13361, 14524–14528. These are the four sons who volunteer at the stile.",weight:4,
  });
  for (const [a,b] of [["james","phoebe"],["mercy","matthew"],["samuel","grace"],["martha","joseph"]]) {
    const inn = ["james","mercy"].includes(a);
    family.marry(a,b,[],{weight:3,color:houses[inn?1:2].color,
      note:inn ? "Offor II · 12896–12905. Two weddings at Gaius’s inn." :
        "Offor II · 13205–13208. Two weddings in Vanity. The 1684 transcription calls Grace’s husband Simon here."});
  }
  for (const bride of ["phoebe","grace","martha"]) {
    const inn = bride==="phoebe";
    family.link(inn?"gaius":"mnason",bride,"parent",{note:inn ?
      "Offor II · 12897–12899. The account of the weddings names Phoebe as Gaius’s daughter." :
      "Offor II · 13205–13208. Mnason gives both his daughters in marriage."});
  }
  const pair = tree({rows:[807],left:286,right:928,gap:180});
  pair.person("despondency",0,"Despondency","Receives a summons",{
    house:"freed",w:184,h:65,size:18,...cite(1,"13392–13408 and 14395–14403",
      "The rescuers find him close to starvation. Later he is called to be with the King by the next Lord’s Day.")});
  pair.person("afraid",0,"Much-afraid","Chooses to go too",{
    house:"freed",w:184,h:65,size:18,solid:true,...cite(1,"14403–14419",singing)});
  pair.link("despondency","afraid","parent",{label:"His daughter",pinLabel:true,note:"Offor II · 13394–13403. Father and daughter leave the castle together."});
  const a = family.layout(), b = pair.layout();
  assert.deepEqual([...a.crossings,...b.crossings],[]);
  const bands = [
    {left:40,right:1360,top:87,bottom:247,label:"At home"},

    {left:40,right:1360,top:696,bottom:908,label:"The freed prisoners"},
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
    {name:"Departure",...cite(0,"64–145","A single pilgrim turns away from his family."),
      marks:[caption(258,159,"I   ·   They call him back",24),caption(258,198,"One man sets out alone.",19,true)]},
    {name:"The letter",...cite(1,"9444–9462","The letter brings his wife and children onto the road."),
      marks:[caption(1140,159,"II   ·   The King calls her",24),caption(1140,198,"She asks to bring the boys.",19,true)]},
    {name:"Two hosts",...cite(1,"12896–12905 and 13205–13220","The first marriages take place at the inn. Two more follow in Vanity."),
      marks:[caption(362,321,"Two weddings at Gaius’s inn",22),caption(1022,321,"Two weddings in Vanity",22)]},
    {name:"The four mothers",...cite(1,"13304–13339",consent),marks:[
      caption(697,474,"At the riverside",25),caption(697,508,"Four mothers agree. The King pays.",18,true),
      ...sketch(B.house(700,582,{w:48,floors:1,tint:"#ac9762"})),
      ...K.times(3,i=>ink(K.times(37,j=>[506+j*10,594+9*i+4*Math.sin(j*1.1)]))),
      caption(697,649,"The handover goes unseen.",19,true),
    ]},
    {name:"At the crossing",...cite(1,"13392–13408 and 14403–14419",singing),
      marks:[...sketch(B.castle(157,852,{scale:.94,flag:false})),
        caption(1104,786,"He goes to the river.",23),
        caption(1104,821,"She crosses singing.",23,true),
        ...K.times(3,i=>ink(K.times(26,j=>[979+j*10,847+i*7+4*Math.sin(j*1.1)]))) ]},
  ];
  const nodes = [...a.nodes,...b.nodes];
  // Display rows put hosts below the weddings. Generations follow descent.
  for (const node of nodes) {
    if (["gaius","mnason"].includes(node.id)) node.generation=0;
    if (node.id==="afraid") node.generation=1;
  }
  return {
    name:"Four sons at the stile",sources,
    note:"Follow the four sons down from Christian and Christiana. Read up from the hosts to the three brides who are their daughters. Mercy already belongs to the travelling company. The prisoners join the road by rescue. Offor’s line numbers count blank lines.",
    geography:{chart:"genealogy",cartouche:[700,45],houses,bands,nodes,unions:a.unions,edges:[...a.edges,...b.edges],vignettes},
    books:[book(0,"The opening gives Christian a wife and children. Their names here come from Part II."),book(1,second+" "+open)],
  };
}

function timeline() {
  const tracks = [
    ["word","Words","Letters and voices","#915531"],
    ["company","Company","Who walks together","#356b64"],
    ["hands","Hands","What they carry","#51466e"],
    ["parting","Partings","Who goes on","#8f3839"],
  ].map(([id,label,sublabel,tint])=>({id,label,sublabel,tint,kind:"thread"}));
  // One step per reported scene. Start another section at the second
  // dream. A publication date cannot measure the interval between them.
  const events = [], eras = [], segments = [], ticks = [];
  const chapters = [
    [
      ["warning","word","A warning","Evangelist",1],
      ["seal","hands","A sealed roll","At the cross",7],
      ["seat","hands","Under the seat","Before sunset",9],
      ["faithful","company","Faithful","Beyond the valley",14],
      ["chariot","parting","The chariot","Vanity","3326–3346",
        "Faithful dies and goes up towards the gate by chariot. Christian returns to prison. His confinement here lasts an unspecified time."],
      ["hope","company","Hopeful joins","After the fair","3355–3364",
        "What Hopeful saw of the two men at Vanity moves him to promise Christian his company."],
      ["dungeon","parting","Off the road","Wednesday","3920–3943",
        "The giant drives the two into his dungeon. Their confinement runs from Wednesday morning into Saturday night."],
      ["prayer","word","They pray","Saturday night","4068–4076",
        "They begin to pray about midnight on Saturday. Prayer continues until almost daybreak."],
      ["key","hands","Promise","Before dawn",24],
      ["ground","company","Hopeful stands","In the river","5573–5599",
        "Hopeful can stand while Christian sinks. Holding his companion up takes all his strength."],
      ["promise","word","Isaiah 43","Still in the water","5602–5621",
        "Hopeful first cites Psalm 73. Christian recalls the promise of Isaiah 43 and only then feels the ground under his own feet."],
      ["papers","hands","Certificates","At the gate","5723–5739",letters],
      ["boat","company","Vain-hope","A backward look","5753–5760",
        "After seeing the two men inside the city the dreamer turns. Ignorance is already at the river. A ferryman gives him an easy crossing."],
      ["barred","parting","No paper","Outside","5761–5777",
        "Ignorance reaches the gate and searches for a certificate. The King orders him taken away. The dreamer wakes."],
    ],[
      ["letter","word","Secret’s letter","At home",2],
      ["sagacity","parting","Sagacity leaves","Wicket gate",5],
      ["guide","company","Great-heart","First escort",10],
      ["bottle","hands","A bottle","The arbour",13],
      ["back","company","The guide returns","Beautiful",17],
      ["nursery","word","Mothers agree","By the river","13304–13339",consent],
      ["stile","parting","Six leave","By-path Stile","13341–13366",
        leave+" The 1684 transcription calls Samuel Simon here."],
      ["demolition","hands","Walls fall","Seven days","13390–13399",
        "The six spend seven days demolishing the castle. They find Despondency and his daughter Much-afraid alive."],
      ["return","company","Eight return","On the road","13401–13413",rescue],
      ["call","word","Christiana","Within ten days","14266–14281",
        "The summons names Christiana. Ten days is the time allowed for her arrival."],
      ["mother","parting","A last wave","Her children turn back","14331–14347",
        "Christiana takes leave as she enters the water. She reaches the gate while the children return from the bank."],
      ["crutches","hands","The crutches","Ready-to-halt","14349–14373",
        "Ready-to-halt bequeaths his crutches to the son who will follow him. At the river he sees chariots and horses."],
      ["mind","parting","Feeble-mind","His own call","14374–14394",
        "Feeble-mind declines to leave his feeble mind even to the poorest pilgrim. He asks Valiant to bury it."],
      ["song","company","Two go together","Much-afraid","14395–14419",singing],
      ["hand","hands","A hand","Honest","14421–14435",
        "Good-conscience meets Honest by arrangement and helps him through water which has overflowed the banks."],
      ["trumpets","parting","Trumpets","Valiant-for-truth","14437–14452",
        "The same post next summons Valiant. He leaves his sword to a successor and takes his scars with him."],
      ["jordan","word","Jordan","Stand-fast",42],
      ["sons","parting","Still alive?","By report",43,open],
    ],
  ];
  for (const [i,rows] of chapters.entries()) {
    const id = i ? "later" : "first", t0=events.length+i, t1=t0+rows.length+1;
    eras.push({id,label:titles[i],segment:id,t0,t1});
    segments.push({id,t0,t1,mode:"linear",weight:rows.length+1,breakAfter:!i});
    rows.forEach(([key,track,name,date,row,note], j) => {
      const record = passage(i,row);
      const event = {
        id:key,track,name,date,segment:id,era:id,t:t0+j+1,books:[titles[i]],
        readingOrder:events.length+1,major:true,kind:"milestone",certainty:"canonical",
        ...record,note:note ?? record.note,
      };
      if (key==="stile") Object.assign(event,cite(1,row,note,true));
      events.push(event);
    });
    const divisions = i ? [[2,"The wicket"],[7,"By-path Stile"],[11,"Farewell"],[16,"Last calls"]]
      : [[2,"The cross"],[5,"Vanity"],[8,"The dungeon"],[12,"The gate"]];
    for (const [k,label] of divisions) ticks.push({label,t:t0+k,segment:id,major:true});
  }
  const links = [
    ["seal","seat","The lost roll","Christian must retrace his steps to recover the roll he received at the cross."],
    ["chariot","hope","A new companion","Faithful dies. Hopeful saw him suffer and now offers to walk beside Christian."],
    ["prayer","key","Before dawn","Christian remembers the key as their long prayer ends."],
    ["ground","promise","Only then","Christian struggles long after Hopeful feels the bottom. He remembers Isaiah’s words before finding his own footing."],
    ["stile","return","Two more","Despondency and Much-afraid come back with the six who volunteered."],
    ["return","song","The daughter","Much-afraid returns from the castle with her father. She later chooses to go through the river with him."],
  ].map(([from,to,label,note])=>{
    const pair = [from,to].map(id=>events.find(e=>e.id===id));
    return {from,to,label,shortLabel:label,note,books:pair[0].books,refs:refsFor(pair),
      locator:pair.map(e=>e.locator).join(" · "),kind:"convergence"};
  });
  const chronology = {
    basis:"Read the two dreams in the order of Offor’s text. Each step is a scene. The prayer begins about midnight on Saturday. The seven days belong to the later demolition.",
    uncertainty:"The interval between dreams has no date. Christiana has up to ten days to answer her call. The dreamer leaves before seeing any of her sons cross.",
    travel:"Follow Much-afraid from the return of the eight to her father’s summons. At the river she makes her own choice.",refs:[0,1],
  };
  return {
    name:"Who goes on together?",sources,
    note:"Christian changes companions at Vanity. At the river he depends on Hopeful. Christiana’s company grows by two at the stile, then separates as the calls arrive. Read the headings as moments in the story.",
    geography:{chart:"timeline",archetype:"chronicle",cartouche:[700,40],calendar:"Two dreams in reading order",
      chronology,annotations:[
        {at:[188,172],width:190,title:"Two rolls",text:"Evangelist sends Christian running. Only later does a Shining One give him a sealed roll for the gate. I · 129–145, 1169–1172."},
        {at:[474,741],width:187,title:"After the gate shuts",text:"The dreamer turns. Here is a third man, already by the river. His easy crossing ends with a search for a missing paper. I · 5753–5776."},
        {at:[730,548],width:211,title:"A second loss",text:"Christian has to climb back down for his roll. In the second dream Christiana sends her boy back for a bottle. II · 10829–10845."},
        {at:[1060,352],width:261,title:"The daughter’s choice",text:"Despondency needs a summons. Much-afraid hears of his call and decides to go with him. She crosses singing. II · 14403–14419."},
      ],scale:{unit:"scene",xLeft:160,xRight:1365,breakGap:20,segments},eras,tracks,axis:{ticks},events,links},
    places:{regions:{"Christian’s dream road":[155,52,541,855],"Christiana’s dream road":[708,52,664,855]}},
    books:titles.map((title,i)=>{
      const chosen = events.filter(e=>e.books[0]===title);
      const name = i ? "A company gathers and parts" : "From warning to examination";
      return book(i,i ? second+" "+open : "The castle gives local times. Neither those times nor the number of scenes dates the whole pilgrimage.",
        [{name,stops:chosen.map(e=>e.name),refs:refsFor(chosen),
          note:i ? "First Sagacity speaks. At the wicket the dreamer begins to see for himself. At the end he has only hearsay."
            : "Christian holds a sealed roll long before he needs it. With both certificates accepted the dreamer looks back at Ignorance."}]);
    }),
  };
}
