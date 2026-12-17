// node tools/generators/robinson-crusoe.js [data/robinson-crusoe[-timeline|-itinerary]]
// Lines count from the header of the 7 September 2025 text of Gutenberg 521.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { group, line, shape, place, times, box, ring, smooth } = require("../kit/shapes");
const { boat, ship, tree, cave, person, chest } = require("../kit/figures");
const { tent } = require("../kit/buildings");
const { wood, panel } = require("../kit/map");
const { writeSheet, writeJSON } = require("../kit/write");
const { renderThumbSVG, plateLimit } = require("../build");
const { compile } = require("../data");

const companion = "robinson-crusoe", title = "Robinson Crusoe";
const plate = require("../../data/plates/travel.json")[companion];
const sources = [plate.sources[0][1]];
const byLine = new Map(plate.events.map(([loc, , , n]) => [loc.split("lines ")[1], n - 1]));
const book = (limits, routes = []) => [{ title, sources, limits, routes }];
const cite = (lines, note) => ({
  locator: "Lines " + lines, note, refs: [...new Set(lines.split(", ").map(l => byLine.get(l) ?? 0))],
});
const red = "#9c3925", blue = "#245979", green = "#336142", ochre = "#845020";
const naming = "Crusoe calls the man Friday in memory of the day he saved him. He teaches Friday to call him Master. Only Crusoe supplies the weekday.";
const count = "Crusoe adds up 365 notches. From 30 September 1659 to the next 30 September, 366 days elapse, including 29 February 1660. His first day ashore is day zero in this comparison.";
const departure = "Crusoe credits the ship with the date 19 December 1686. He claims 28 years, 2 months and 19 days on the island. From 30 September 1659 the dates give 27 years, 2 months and 19 days.";
const relief = "Friday takes water to the Spaniard in the shade. The man eats and drinks but still cannot stand. Friday rubs his ankles.";
const rule = "Crusoe counts three subjects. He claims all three owe him their lives, just after describing how Friday cared for the other two.";

// A comparison of two possible positions of a seventh day. Neither series
// purports to transcribe the post. If cuts coincide, draw only the longer.
function post() {
  const edge = 114, step = 22;
  const column = (side, seventh) => times(15, i => {
    const y = 241 + step * i, unit = 20;
    const width = unit * Math.max(1, i % 7 === seventh ? 2 : 1, i === 7 ? 4 : 1);
    const start = side * (edge - 7), end = start - side * width;
    return line([[start,y-3],[end,y-2],[end,y+2],[start,y+3],[start,y-3]], 1.7);
  });
  return group(
    shape([[-edge,45],[edge,45],[edge,590],[82,585],[35,595],[-22,585],[-60,590],[-edge,584]], "interior", "#e2c28a"),
    shape([[edge,45],[edge+15,55],[edge+15,581],[edge,590]], "roof", "#9a6744", "diagonal"),
    shape(box(-185,87,370,66), "interior", "#deb072"),
    shape([[-185,153],[185,153],[194,161],[-175,161]], "roof", "#9c6039"),
    line([[-185,87],[185,87],[185,153],[-185,153],[-185,87]], 2.5),
    line([[0,228],[0,568]], 1.1, "guide"),
    [-1,1].map(s => times(3, i => line([[s*(13+i*7),45],[s*(17+i*8),72-i*4]], 0.7))),
    column(-1, 3), column(1, 4),
    times(3,i=>line([[-164,739+i*4],[164,739+i*4]], i===1 ? 1.7 : 0.6,"guide"))
  );
}

// The hollow behind the tent faces a little green (1970–83). A flat ledge
// breaks the climb to the lookout into two stages (5503–08, 6778–83).
function lookout() {
  const ladder = (x,y) => place(group(
    [-6,6].map(dx => line([[dx,0],[dx+12,-43]],2.2)),
    times(6,i => line([[2*i-5,-7*i-3],[2*i+7,-7*i-3]],1.6)),
  ),x,y);
  return group(
    shape([[-101,-32],[-85,-48],[-77,-75],[-52,-77],[-39,-113],[-9,-110],[7,-116],
      [33,-107],[52,-89],[59,-68],[78,-58],[88,-36],[54,-17],[-63,-16]],"foundation","#b7986d","diagonal"),
    shape([[-39,-113],[-9,-110],[-16,-81],[-34,-60],[-48,-61],[-37,-89]],"interior","#d4b588"),
    shape([[7,-116],[33,-107],[52,-89],[59,-68],[78,-58],[88,-36],[54,-17],[40,-58],[23,-73]],"interior","#906d4a"),
    line([[-77,-75],[-52,-77],[-42,-73]],1.8),
    line([[26,-91],[31,-79],[44,-70],[49,-49]],1),
    ladder(-86,-37),ladder(-55,-76),
  );
}

// A composite shore. The later canoes lie nearer the creek (7780–83).
// The crossing, inland detour and landfalls share no geographic scale.
function shore() {
  const margin = 448;
  const anchors = {
    sands:[540,601], swim:[908,560], meeting:[1135,552], cave:[649,216],
    canoe:[789,616], shade:[671,460], wall:[1197,266], creek:[994,425],
    sail:[1310,388], post:[1285,647], wreck:[1214,829], cove:[1046,483],
  };
  const pins = {
    sands:["The escape", [0,56]], swim:["The crossing",[0,-26]], meeting:["The rescue",[0,32]],
    cave:["The far cave",[0,32]], canoe:["His father’s canoe",[0,42]], shade:["The Spaniard",[0,22]],
    wall:["Crusoe’s wall",[0,40]], creek:["The creek",[-26,-12]], sail:["Sailcloth tent",[0,30]],
    post:["First landfall",[-14,32]], wreck:["The wreck",[0,55]], cove:["Raft cove",[42,2]],
  };
  const settlements = Object.fromEntries(Object.entries(pins).map(([id,[name,offset]]) =>
    [name, { at:anchors[id], kind:"illustrated", offset, major:true }]));
  const { sands, swim, post:foot, cove, canoe } = anchors;
  // The fresh brook ends where the tide reaches on 15 July (3375–85).
  // Its high banks and the hill behind the wall are rolling uplands.
  const tide = [916,277];
  const brook = [[935,145],[924,163],[928,183],[907,200],[898,217],[908,233],[901,251],tide];
  const hills = [
    [[748,235],[776,243],[806,231],[820,209]],
    [[980,211],[995,227],[1020,231],[1038,254]],
    [[1085,182],[1124,156],[1166,140],[1217,145],[1268,161],[1308,195],[1319,240]],
  ];
  const coast = [[margin,0],[1400,0],[1400,596],[1360,609],[1329,636],foot,[1233,668],[1201,665],
    [1135,642],[1093,638],[1070,618],[1045,573],[1041,531],[1020,512],cove,[1021,452],
    [1008,404],[973,375],[965,341],[930,308],tide,[918,316],[948,350],[943,386],
    [966,414],[951,435],[938,479],[909,521],swim,[906,596],[880,626],[829,640],canoe,
    [737,614],[683,639],[642,640],[612,620],sands,[486,626],[margin,624]];
  const forest = [
    [[478,306],[534,337],[590,314],[654,343],[705,318],[777,328],[836,351],[897,452],[822,489],
     [807,530],[746,519],[754,466],[726,411],[654,392],[597,424],[574,503],[520,523],[489,508]],
    [[1080,110],[1160,91],[1304,124],[1380,207],[1336,301],[1284,309],[1278,267],[1347,218],[1297,147],[1176,122]],
  ];
  const forests = [wood(forest[0]), wood(forest[1])];
  const montage = group(
    place(post(), 220, 0),
    line([[843,281],[908,281]],1,"canal"),
    line([[901,277],[908,281],[901,285]],1.5,"canal"),
    place(group(
      cave(0,0,{ w:146,h:76,tint:"#937254",rim:"#72543a" }),
      shape([[-31,0],[-28,-24],[-18,-43],[-2,-50],[14,-42],[30,-26],[39,0]],"metal","#392d26"),
      person(76,0,{pose:"point",flip:true,scale:2.7,plain:true}),
      person(46,0,{pose:"stand",scale:2.7,plain:true})
    ), ...anchors.cave),
    place(group(
      lookout(),
      tent(0,-4,{scale:2.4}),
      times(18,i => {
        const x = i*9-81, y = 13-Math.pow(x/18,2);
        return shape([[x,y],[x,y-26],[x+4,y-33],[x+8,y-27],[x+8,y]],"roof",i%2?"#956441":"#b6864e");
      }),
      line([[-81,-10],[-42,4],[0,8],[42,4],[81,-10]],2.2)
    ), ...anchors.wall),
    tent(...anchors.sail, {scale:2.4}), tree(1280,394,{kind:"bush",scale:1.9}),
    place(group(
      tree(-22,-1,{h:53,scale:2.1}), person(2,0,{pose:"sit",plain:true,scale:2.55}),
      person(41,0,{pose:"reach",plain:true,flip:true,scale:2.55}),
      shape(ring(26,-22,5,7),"roof","#9d562f"),
    ), ...anchors.shade),
    place(group(
      times(5,i => boat(-49+i*24,8+i%2*13,{w:26,crew:0,turn:19,scale:1.35})),
      person(68,-2,{pose:"run",scale:2.6,plain:true})
    ), ...sands),
    boat(...canoe,{crew:1,scale:3.1,oars:false}),
    boat(...anchors.creek,{crew:3,scale:1.45}),
    place(group(
      person(0,0,{pose:"point",scale:2.2,plain:true,flip:true}),
      person(-37,0,{pose:"stand",scale:2.2,plain:true}),
    ), ...anchors.meeting),
    place(group(
      shape(box(-5,-66,10,68),"roof",ochre), shape(box(-26,-50,52,10),"roof",ochre),
    ), ...foot),
    place(group(
      times(4,i=>shape(box(-27,-1+i*4,56,4),"interior","#b48350")),
      chest(3,0,{scale:1.6}),
    ),...cove),
    ship(...anchors.wreck,{sails:false,scale:1.6,flag:false}),
    place(group(
      shape(ring(6,-4,5),"roof",ochre),
      times(3,i=>line(smooth([[-15,5*i],[-9,5*i-1],[7,5*i+1],[16,5*i]],6),1.4,"canal")),
    ),...swim),
  );
  function visit(key, at, label, lines, note, event) {
    return {
      id:key, place:pins[at][0], label,...cite(lines,note),
      links:[{label:"Compare the telling",hash:"#robinson-crusoe-timeline?event=" + event}],
    };
  }
  const castaway = [
    visit("castaway/landing","post","30 September 1659","1554–1559, 2150–2167, 2387–2399",
      "Crusoe walks this shore after the wreck. He raises the cross here about ten or twelve days later. Its inscription and the journal date the same landing.", "landing"),
    visit("castaway/wreck","wreck","A swim at low tide","1603–1611, 1622–1631",
      "The tide brings the ship closer during the night. Crusoe swims the last part of the way at the ebb.", "salvage"),
    visit("castaway/raft","cove","A raft on the flood","1719–1757, 2416–2424, 6812–6818",
      "The rising tide carries the raft into a cove. The creek reappears when Friday swims it. A later raft overturns within the journal’s range for these trips.", "raft"),
    visit("castaway/watch","wall","A watch from the hill","1970–1983, 5503–5508, 6766–6787",
      "Years later Crusoe sees five canoes. Two ladders take him up the rock behind his dwelling. He keeps his head below the crest and watches through his glass.", "escape"),
    visit("castaway/intercept","meeting","Downhill with guns","6824–6849",
      "Crusoe sees a chance to get a servant. He runs down and puts himself between Friday and two pursuers.", "escape"),
    visit("castaway/master","cave","What to call him","6900–6909, 6927–6945",naming,"name"),
  ];
  const friday = [
    visit("friday/flight","sands","Running free","6766–6770, 6789–6810",
      "One of two captives breaks away and runs along the sands towards Crusoe’s dwelling. Three men give chase.", "escape"),
    visit("friday/swim","swim","About thirty strokes","6812–6823",
      "At high tide he swims the creek where Crusoe landed his cargo. Two pursuers follow him into the water. One stays behind.", "escape"),
    visit("friday/rescue","meeting","He comes closer","6824–6858",
      "Crusoe intervenes. Frightened by the gun, the man stops and starts several times as Crusoe beckons him nearer.", "escape"),
    visit("friday/name","cave","Friday and Master","6900–6909, 6927–6945",
      "They go to the distant cave. After a short sleep he comes out to Crusoe. " + naming,"name"),
    visit("friday/father","canoe","A familiar voice","7780–7783, 7971–8006",
      "At a later landing nearer the creek, Friday recognises his father in a canoe. He holds him and rubs his numb limbs.", "father"),
    visit("friday/water","wall","A jug and two cakes","8024–8038",
      "Leaving his father with raisins, Friday runs home for fresh water and two more loaves. The load slows him on the way back.", "water"),
    visit("friday/drink","canoe","Water for his father","8030–8038",
      "Friday gives Crusoe the bread and his father the water. His father revives.", "water"),
    visit("friday/shade","shade","Water for the other man","8040–8055",relief,"shade"),
    visit("friday/check","canoe","Out of sight","8057–8064",
      "Friday keeps turning to look for his father. Suddenly he cannot see him. He runs back to find him lying down to rest.", "check"),
    visit("friday/lift","shade","On Friday’s back","8064–8069",
      "Friday returns. Asked to help the Spaniard walk, he lifts him onto his back.", "lift"),
    visit("friday/aboard","canoe","Side by side","8067–8072",
      "Friday eases the Spaniard onto the gunwale and then seats him beside his father.", "lift"),
    visit("friday/paddle","creek","Two boats in turn","8070–8085",
      "Friday paddles both men along the coast into the creek, goes back for the other canoe and ferries Crusoe over. The drawing follows the first canoe.", "paddle"),
    visit("friday/tent","sail","Outside the wall","8082–8107",
      "The two carry the men on a handbarrow. They cannot get them over the wall, so they make a tent outside. " + rule,"rule"),
  ];
  const passages = [], roads = [];
  function leg(a,b,via,mode="land") {
    const from = pins[a][0], to = pins[b][0];
    if (typeof via === "string") return passages.push({from,to,directed:true,break:via});
    passages.push({from,to,via,mode});
    roads.push({points:[anchors[a], ...via, anchors[b]],kind:mode==="land"?"track":"sealane"});
  }
  leg("post","wreck",[[1316,703],[1298,790]],"sea");
  leg("wreck","cove",[[1149,771],[1036,708],[986,623],[977,551],[995,506]],"sea");
  leg("cove","wall","Chapters IV and XIV · Lines 1742–1757 and 6766–6787. Years separate the first raft and the watch above the wall.");
  leg("wall","meeting",[[1167,335],[1148,410],[1157,503]]);
  // Take both inland paths around the end of the brook (3400–03).
  leg("meeting","cave",[[1078,487],[1060,377],[965,252],[961,132],[904,108],[829,159],[744,191]]);
  leg("sands","swim",[[633,580],[715,593],[813,576]]);
  leg("swim","meeting",[[959,558],[1001,560],[1050,547]],"river");
  leg("cave","canoe","Chapters XIV and XVI · Lines 6936–6945 and 7780–7783. A different party lands nearer the creek some years later.");
  leg("canoe","wall",[[829,500],[875,395],[862,292],[851,161],[889,69],[972,62],[1066,150],[1086,239],[1141,272]]);
  leg("canoe","shade",[[711,566],[688,532]]);
  leg("canoe","creek",[[832,681],[930,664],[965,589],[968,512]],"sea");
  leg("creek","sail",[[1086,402],[1196,376],[1242,353]]);
  const titles = {
    "30 September 1659":[220,120,0,21,"chamber"],
    "Two possible counts":[220,192,0,20,"warning"],
    "A":[166,223,0,16,"chamber"], "B":[274,223,0,16,"chamber"],
    "Day":[59,248,0,17,"chamber"], "Seventh":[59,314,0,16,"chamber"],
    "Month":[59,400,0,16,"chamber"], "Seventh day":[391,334,0,15,"chamber"],
    "B shifts the week by one day":[220,614,0,16,"chamber"],
    "365":[117,688,0,42,"warning"], "366":[320,688,0,42,"chamber"],
    "At the first anniversary":[220,644,0,19,"chamber"],
    "Days he counts":[117,717,0,17,"chamber"],"Days by the dates":[318,717,0,17,"chamber"],
    "He skips the Sunday cuts":[220,789,0,20,"chamber"],
    "Friday":[220,856,0,57,"warning"],
    "The name outlasts the count":[220,900,0,21,"chamber"],
    "IV · V · VII · XIV":[220,929,0,14,"chamber"],
    "Crusoe teaches two names":[671,68,0,23,"chamber"],
    "Friday and Master":[671,103,0,27,"warning"],
    "Fresh brook":[1015,183,0,18,"river"],
    "Limit of the tide":[776,287,0,18,"river"],
    "Three subjects, says Crusoe":[1184,54,0,21,"warning"],
    "Friday tends the other two":[1184,84,0,18,"chamber"],
    "Bread and water":[623,718,0,22,"warning"],
    "First to his father":[624,747,0,18,"chamber"],
    "Then to the Spaniard":[624,774,0,18,"chamber"],
    "One creek":[929,787,0,22,"chamber"],
    "A raft on the flood":[928,824,0,18,"chamber"],
    "A swimmer at high tide":[928,852,0,18,"chamber"],
    "A canoe with both men":[928,880,0,18,"chamber"],
    "IV · XIV · XVI":[928,913,0,15,"chamber"],
  };
  const route = (name,tint,visits,note) => ({name,tint,visits,note,refs:[0],major:true,stops:visits.map(v=>v.place)});
  return {
    name:"Was it Friday?", anchors, land:{coast:[coast],rivers:[brook],hills,forests,roads}, scene:montage, passages,
    geography:{chart:"land",allEstimated:true,climate:"none",panels:{x:[margin]},cartouche:[635,817]},
    places:{settlements,titles,regions:{"The post":panel(0,0,margin,960),"The creek":panel(margin,0,1400,960)}},
    note:"The post has two possible sets of cuts. The daily, seventh-day and month marks follow Crusoe’s proportions (2157–2167). The weekly marks shift while the first of the month stays fixed. He leaves Sundays unmarked (2485–2492). " + count + " " + naming + " Follow Friday across the creek, then back to his father and the Spaniard (8016–8107). On 15 July Crusoe follows the creek about two miles to the limit of the tide. Beyond it a freshwater brook barely flows in the dry season (3375–3385, 3400–3403).",
    books:book("Crusoe estimates 9°22′ north and later identifies Trinidad and the Orinoco (2150–2155, 7249–7257). Longitude is unknown. This imagined stretch of shore combines different years. Shapes, paths and distances are schematic. The post enlarges two hypothetical runs of cuts. The first seventh day is unknown.",[
      route("Crusoe",blue,castaway,"Crusoe’s first raft and Friday’s escape share a creek. Chapters III–V and XIV tell the scenes years apart."),
      route("Friday",red,friday,"Friday swims the creek in Chapter XIV. In Chapter XVI he brings two men into it by canoe. Step through the journeys between the tree and the boat."),
    ]),
  };
}

function draw(suffix, build) {
  const id = companion + suffix;
  if (process.argv[2] && path.basename(process.argv[2]) !== id) return;
  const dir = process.argv[2] || path.resolve(__dirname, "../../data", id);
  const { anchors, ...sheet } = build();
  const { spec } = writeSheet(dir, {
    id, title, author:"Daniel Defoe", category:"Literary & historical", companion, sources,
    preview:[0,0,1400,960], ...sheet,
  });
  if (anchors) {
    // Keep numerical points for the kit’s checks. Then bind a single name
    // to the shore, tracks and place for every shared landing.
    const keys = new Map(Object.entries(anchors).map(([key,pt]) => [pt,key]));
    const ref = pt => keys.get(pt) ?? pt;
    const { places, land } = sheet;
    for (const pin of Object.values(places.settlements)) pin.at = ref(pin.at);
    for (const road of land.roads) road.points = road.points.map(ref);
    land.coast = land.coast.map(edge => edge.map(ref));
    writeJSON(spec, { ...JSON.parse(fs.readFileSync(spec,"utf8")), anchors });
    writeJSON(path.join(dir,"places.json"),places);
    writeJSON(path.join(dir,"land.json"),land);
  }
  const [world] = compile({ spec }).worlds;
  const bytes = Buffer.byteLength(renderThumbSVG(world)), limit = plateLimit(world);
  console.log(id, bytes, "of", limit);
  assert.ok(bytes < limit);
}
draw("",shore);

// Spread the passages in reading order. The journal turns back to the same
// shore. The later birthdays and years are Crusoe’s comparisons.
function timeline() {
  const tracks = [
    ["days","The dates","And intervals",blue],
    ["cuts","The tally","Crusoe’s count",ochre],
    ["power","Authority","Crusoe’s words",red],
    ["friday","Friday","What he does",green],
  ].map(([id,label,sublabel,tint]) => ({id,label,sublabel,tint,kind:"thread"}));
  const readings = [
    ["birth","days","York · 1632","77–90","Crusoe gives his birth year in the first sentence. Much later he supplies the day and month.","birth"],
    ["hull","days","Hull · 1651","225–237","Crusoe sails without telling his parents. He will remember this departure on a second 1 September."],
    ["xury","power","A conditional promise","1115–1123","Crusoe sells Xury’s liberty to the captain. Only if he converts does the captain promise to free him in ten years. The promise leaves his fate open."],
    ["brazil","days","Brazil · 1659","1303–1314, 1350–1355","He embarks on a slaving voyage on 1 September, eight years to the day after Hull."],
    ["landing","days","30 September 1659","1554–1559, 2150–2167, 2387–2399","Crusoe walks the shore alone. The inscription and the opening of the journal date this one landing."],
    ["salvage","cuts","His first load","1603–1611, 1719–1757","The wreck shifts in the night. Crusoe gets his first load into a cove as the tide rises. These trips will appear again in the journal."],
    ["post","cuts","Three lengths","2150–2167","About ten or twelve days pass before he raises a cross where he landed. Seventh cuts are twice the length of daily cuts. Month starts are twice as long again."],
    ["journal","days","Back to the landing","2387–2399","The journal opens on 30 September 1659. The island and the wreck are the ones already described."],
    ["raft","days","1–24 October","2416–2424","Crusoe sets the overturned raft under 20 October. That day already lies inside his account of the salvage voyages."],
    ["sunday","cuts","Which Sunday?","2485–2492","Under 7 November he calls the 11th Sunday. His next note says he soon forgot which days were Sundays after leaving off their marks.","revelation"],
    ["sleep","cuts","Another night?","3253–3266","Did he wake the next afternoon, or a day later still? He thinks he has lost a day and never finds out how."],
    ["fast","cuts","365 days","3547–3566","Crusoe counts his notches on the first anniversary. He restarts the weekly observance and admits losing a day or two. As his ink fails the daily account ends."],
    ["leap","days","366 days","2387–2399, 3547–3566",count,"divergence"],
    ["seeds","days","Two sowings","3573–3598, 3623–3639","The first seed waits for rain. His February reserve thrives near the bower. He changes both season and soil, so timing alone cannot explain the harvest."],
    ["birthday","cuts","26 or 27 years?","77–90, 2150–2167, 4539–4547","Crusoe makes landing and birthday coincide. He says 26 years lie between them. His dates give 1659 minus 1632, or 27.","divergence"],
    ["may","days","Perhaps 16 May","6250–6255","He still marks the post. He hesitates over the date of a storm."],
    ["march","cuts","Year 24","6598–6604","He places a sleepless March night in his twenty-fourth year. His subsequent watch makes a precise date for Friday’s arrival hard to recover."],
    ["watch","power","The long watch","6750–6764","Crusoe describes more than a year and a half of waiting for canoes. He hopes to enslave one or more of the people who come."],
    ["escape","friday","Across the creek","6789–6818, 6824–6858","A captive runs free and swims across the creek where Crusoe unloaded his rafts. Crusoe attacks the pursuers."],
    ["name","power","Friday and Master","6927–6945",naming,"revelation"],
    ["company","cuts","Year 27","7713–7723","Crusoe puts Friday’s company at three years as he enters year twenty-seven. He would leave those years out of his captivity."],
    ["father","friday","His father","7971–8006","Hearing a voice and seeing a face in the canoe, Friday recognises his father. He holds him and rubs his stiff limbs."],
    ["water","friday","A jug from home","8016–8038","Friday takes his father food, runs home and fetches him a jug of fresh water."],
    ["shade","friday","Under the tree","8040–8055",relief],
    ["check","friday","Back to the canoe","8057–8064","He looks round again and again. Losing sight of his father, he runs to him and finds him lying down."],
    ["lift","friday","He carries the man","8064–8070","Friday returns to the Spaniard, carries him on his back and seats him beside his father."],
    ["paddle","friday","Both men safe","8070–8095","Friday paddles them into the creek and goes back for the other canoe. He and Crusoe carry them up together and make a tent."],
    ["rule","power","Three subjects","8097–8107",rule],
    ["moon","cuts","Days lost for good","8332–8335, 8340–8352","As the Spaniard and Friday’s father leave, Crusoe offers October and a full moon. He says he never recovered his day count, but after checking he trusts his years.","revelation"],
    ["release","days","19 December 1686","2150–2167, 9279–9285",departure,"divergence"],
    ["revisit","power","Title to the land","10143–10149, 10151–10173","On a voyage begun in 1694 Crusoe hears the Spaniards’ account of his absence. He allots land and claims to keep ownership of it all."],
  ];
  const events = readings.map(([id,track,name,loc,note,kind="milestone"],i) => ({
    id, name, track, kind, major:true, books:[title], readingOrder:i+1, t:i+1, segment:"account",
    date:"Line " + loc.split(", ").at(-1).split("–")[0], ...cite(loc,note),
  }));
  // Use the passage where the incident first occurs as the horizontal key.
  events.find(e=>e.id==="landing").date = "Line 1554";
  function link(from,to,kind,label,note) {
    const lines = [from,to].map(id=>readings.find(r=>r[0]===id)[3]);
    return {from,to,kind,label,books:[title],...cite([...new Set(lines.join(", ").split(", "))].join(", "),note)};
  }
  const links = [
    link("hull","brazil","convergence","1 September","The second sailing deliberately recalls the first."),
    link("journal","landing","retrograde","One landing","The journal goes back to the wreck already narrated in Chapter III."),
    link("fast","leap","divergence","Leap day","The year contains a 29 February. Nothing proves that this was the particular day he missed."),
    link("sunday","name","divergence","Whose Friday?","Crusoe’s admission about Sundays leaves us unable to check the weekday behind Friday’s name."),
    link("escape","name","convergence","A day as a name","Crusoe names the man after his escape, then supplies the title by which Friday must address him."),
    link("paddle","rule","divergence","Who saved whom?","Crusoe takes the credit for all three lives immediately after Friday brings two men to safety."),
    link("moon","release","divergence","The ship’s date","Crusoe trusts his years, yet his total exceeds the interval between his dates by a year."),
  ];
  const limits = "The first journal heading gives its year. The next 30 September falls in 1660 by sequence. Count elapsed days without including the starting day or changing calendar styles. The ship’s date reaches us through Crusoe.";
  return {
    name:"Which day was Friday?",
    note:"Crusoe says he forgets which days are Sundays. He can still give a man a weekday for a name. Read his figures beside the intervals between his dates, then follow Friday’s work for two other people.",
    geography:{
      chart:"timeline",archetype:"chronicle",calendar:"Order of telling",cartouche:[700,43],
      tracks, events, links,
      annotations:[
        {at:[326,595],width:290,title:"Terms of the sale",text:"At line 1118 Crusoe hesitates to sell the liberty of the boy who helped him win his own."},
        {at:[385,800],width:320,title:"A day he cannot recover",text:"At line 3256 an extra night is possible. At 3563 even the number of missing days is uncertain.",kind:"warning"},
        {at:[883,414],width:302,title:"What about the years?",text:"At line 9281 he reckons 28 years and a fraction. His island dates give 27 years and the same fraction."},
        {at:[867,265],width:318,title:"A name he can give",text:"At line 6939 Crusoe calls the man Friday. At 8349 he says he never recovered his count of days.",kind:"warning"},
      ],
      chronology:{
        basis:"Each step follows a passage in Crusoe’s telling. The journal opens by repeating the landing in Chapter III. The two anniversary totals compare his count with arithmetic on the same dates.",
        travel:"The September sailings are eight years apart (225–237, 1350–1355). The voyage begun in 1694 takes Crusoe back to the island for a separate visit (10143–10173).",
        uncertainty:"Crusoe neglects Sunday marks and offers two lengths of sleep. He dates Friday’s rescue by weekday alone. Neither his later trust in his years nor the date he attributes to the ship can restore that weekday.",
        refs:[0],
      },
      scale:{unit:"passage",xLeft:160,xRight:1363,segments:[{id:"account",t0:0,t1:events.length+1,mode:"linear",weight:1}]},
      axis:{ticks:events.filter((_,i)=>i%3===0).map(e=>({t:e.t,label:e.date,major:true,segment:"account"}))},
      dynamic:{
        defaultProjection:"reading",projections:["reading"],timeUnit:"Passage",bookOrder:[title],
        presets:[
          {id:"all",label:"Whole account",projection:"reading"},
          {id:"post",label:"Check the count",projection:"reading",trackIds:["days","cuts"]},
          {id:"care",label:"Who owes whom?",projection:"reading",trackIds:["power","friday"]},
        ],
      },
    },
    books:book(limits,[{name:"Crusoe’s account",note:"Follow Crusoe from his birth year (77–90) through the journal’s return to the wreck and his later visit (10151–10173).",stops:events.map(e=>e.name),refs:[0]}]),
  };
}
draw("-timeline",timeline);

function itinerary() {
  const name = "Two visits to the island";
  const panels = [
    {id:"away",label:"Outward",unit:"step"},
    {id:"island",label:"First visit",unit:"step"},
    {id:"road",label:"To Navarre",unit:"step"},
    {id:"snow",label:"Snowbound",unit:"day"},
    {id:"home",label:"Homeward",unit:"step"},
    {id:"again",label:"Revisit",unit:"step"},
  ];
  const stations = [
    ["york","York","His birthplace"],["hull","Hull","First sailing"],["yarmouth","Yarmouth","After the wreck"],
    ["london","London","His friend’s widow"],["guinea","Guinea coast","Trade in gold dust"],
    ["lisbon","Lisbon","Goods, then people"],["sale","Sallee","Captivity"],["captain","Portuguese ship","With Xury"],
    ["brazil","Brazil","Plantation and port"],["isle","The island","Two visits"],
    ["england","England","After the island"],
    ["madrid","Madrid","The court"],["pamplona","Pamplona","Snow in the passes"],
    ["toulouse","Toulouse","A new guide"],["paris","Paris","North through France"],
    ["calais","Calais","The Channel"],["dover","Dover","14 January"],
  ].map(([key,name,sublabel],i)=>({id:"at-"+key,name,sublabel,row:i+1}));
  const samples = [], legs = [];
  const travelers = [
    {id:"crusoe",name:"Crusoe",color:blue,note:"The outward journey begins in Chapter I. Friday travels with Crusoe on the way home via Lisbon (9318–9328, 9642–9649)."},
    {id:"goods",name:"English goods",color:red,note:"The widow releases money and a merchant buys goods. Only the goods go from London through Lisbon to Brazil (1214–1228)."},
  ];
  function mark(panelIndex,place,id,label,kind,loc,note,extra={}) {
    const panel = panels[panelIndex], station = stations.find(s=>s.id==="at-"+place);
    const position = samples.filter(s=>s.panelId===panel.id).length+1;
    const sample = {
      id,stationId:station.id,place:station.name,row:station.row,label,kind,
      panelId:panel.id,unit:panel.unit,clock:panel.label,travelerId:"crusoe",
      order:samples.length+1,position,evidence:"primary",books:[title],...cite(loc,note),...extra,
    };
    station.note ||= sample.locator + " · " + note;
    const prev = samples.findLast(s=>s.travelerId===sample.travelerId);
    if (prev) legs.push({
      from:prev.id,to:id,refs:[0],locator:prev.locator+" · "+sample.locator,note,
      ...(sample.travelerId==="goods" && {dashed:true}),
      ...(sample.breakBefore && {uncertain:true}),
    });
    samples.push(sample);
  }
  mark(0,"york","birth","1632","stop","77–90","Crusoe begins in York with his birth and the history of his name.");
  mark(0,"hull","hull","1 Sep 1651","departure","225–237","A chance visit to Hull ends with Crusoe boarding a ship for London without sending word home.");
  mark(0,"yarmouth","walk","On foot","arrival","430–443","After the wreck the survivors walk to Yarmouth. There they receive enough money to travel on to London or return to Hull.");
  mark(0,"london","road","By land","arrival","487–491, 537–548","In London he finds a captain offering to take him on a trading voyage.",{visit:1});
  mark(0,"guinea","trade","First trade","stop","541–553, 560–577","Crusoe learns navigation on a trading voyage along the coast. He gives no single port for the trade.");
  mark(0,"london","widow","£200 in trust","departure","567–587","He returns with gold dust and leaves £200 with his late friend’s widow before sailing again.",{visit:2});
  mark(0,"sale","captivity","About two years","stop","603–612, 631–640","Captured on the second voyage, Crusoe is enslaved in Sallee. He says about two years pass before he sees a chance of escape.");
  mark(0,"captain","xury","Xury’s liberty","stop","755–763, 1081–1086, 1115–1123","After escaping with Xury, Crusoe sells him to the captain who rescues them. Freedom after ten years depends on conversion. The story gives no later news of Xury.");
  mark(0,"brazil","bay","All Saints’ Bay","arrival","1125–1128, 1280–1285","The voyage takes about twenty-two days. Crusoe names St Salvador as his port. He puts his time in Brazil at almost four years.");
  mark(0,"london","remit","£100 in goods","departure","1214–1228","A merchant invests £100 in English goods. Crusoe has sent instructions by letter.",{travelerId:"goods"});
  mark(0,"lisbon","consignment","Cargo","stop","1225–1228","The English goods reach the Portuguese captain here. Crusoe is in Brazil.",{travelerId:"goods"});
  mark(0,"brazil","delivered","Plantation tools","arrival","1225–1230","The captain brings the goods to Crusoe, including tools he had not thought to order.",{travelerId:"goods"});
  mark(0,"brazil","venture","1659","departure","1303–1314, 1350–1355, 1398–1413","Crusoe boards a ship on 1 September 1659 to buy enslaved Africans. Two storms intervene. His second storm latitude cannot fix the track of the wreck.");
  mark(1,"isle","landing","30 Sep 1659","arrival","1554–1559, 2150–2167, 2387–2399","Crusoe dates the landing on his post and again at the head of the journal. It is one event. He estimates a latitude but gives no longitude.",{visit:1,breakBefore:true,breakLabel:"Wreck"});
  mark(1,"isle","years","28 years?","report","2150–2167, 9279–9285",departure,{evidence:"disputed"});
  mark(1,"isle","ship","19 Dec 1686","departure","9279–9285","Crusoe says he found the date in the ship’s account. He gives the date and his conflicting total together.");
  mark(2,"england","return","11 Jun 1687","arrival","9279–9285","After the long voyage he reaches England on 11 June and says he has been absent thirty-five years.");
  mark(2,"lisbon","friday","With Friday","arrival","9318–9328, 9628–9649","Crusoe himself now reaches Lisbon the following April. Friday is with him. The captain who carried his goods has retired.");
  mark(2,"madrid","court","Mid October","departure","9657–9664","The party leaves Madrid around mid-October. Reports of snow trouble them as they approach Navarre.");
  mark(3,"pamplona","snow","At least 20 days","dwell","9675–9689","The snow closes the passes. Crusoe says they stay no less than twenty days. The bar measures only that minimum.",{position:0,end:20});
  mark(4,"pamplona","guide","15 November","departure","9709–9718","The guide takes them back about twenty miles along the Madrid road, then turns left to approach the mountains another way.");
  mark(4,"toulouse","change","A new guide","arrival","10056–10062","When the injured guide can go no farther, another leads the party to Toulouse.");
  mark(4,"paris","paris","Through Paris","stop","10089–10093","Crusoe passes quickly from Toulouse to Paris and on to Calais.");
  mark(4,"calais","calais","To sea again","departure","9631–9635, 10090–10093","Crusoe has chosen the overland route except for this crossing to Dover.");
  mark(4,"dover","dover","14 January","arrival","10090–10093","The day and month of his landing appear without a year.");
  mark(5,"isle","revisit","About 20 days","stop","10143–10149, 10151–10173","On a new voyage begun in 1694 Crusoe revisits the island. He hears the Spaniards’ account and stays about twenty days, dividing land while claiming to own it all.",{visit:2,breakBefore:true,breakLabel:"New voyage"});
  mark(5,"brazil","supply","Supplies sent","stop","10175–10185","From Brazil he sends a ship back to the island with people and supplies. He does not describe sailing back on it.");
  const limits = "Steps follow the telling. The bar gives the minimum wait at Pamplona (9683–9684). The later island stay is about twenty days (10165). The first island stay has conflicting totals and no bar.";
  return {
    name,note:"At Lisbon the goods arrive long before Crusoe and Friday. On the island a disagreement of a year separates Crusoe’s total from his dates. His second visit takes only about twenty days. " + limits,
    geography:{
      chart:"diagram",archetype:"itinerary",kicker:"Daniel Defoe · Robinson Crusoe",
      subtitle:"His reckoning and the ship’s date",edition:"Gutenberg 521 · Chapters I–XX",
      spec:{
        title:name,work:title,ordinate:"stop-sequence",stations,panels,samples,legs,travelers,
        colophon:"The first stay exceeds 27 years by the dates. Crusoe says 28 years and more.",
        notes:["Lines 9683–9684 · Snow stops them for at least twenty days.","Line 10165 · Crusoe’s later stay lasts about twenty days."],
      },
    },
    books:book(limits),
  };
}
draw("-itinerary",itinerary);
