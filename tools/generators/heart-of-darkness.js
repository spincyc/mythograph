// node tools/generators/heart-of-darkness.js [data/heart-of-darkness[-VIEW]]
// Count nonempty paragraphs within each HTML chapter of Gutenberg 219.
// The river, the order of telling and the stops have independent scales.
const assert = require("node:assert/strict");
const path = require("node:path");
const { readFileSync } = require("node:fs");
const { box, group, line, place, ring, shape, smooth, times } = require("../kit/shapes");
const { person, curtains, chair } = require("../kit/figures");
const { wood } = require("../kit/map");
const { writeSheet, writeJSON } = require("../kit/write");
const { compile } = require("../data");
const { plateLimit, renderThumbSVG } = require("../build");

const companion = "heart-of-darkness", title = "Heart of Darkness";
const plate = require("../../data/plates/travel.json")[companion];
const sources = [1,2,3].map(n => plate.sources[0][1] + "#link2H_4_000" + n);
const common = { companion, title, author:"Joseph Conrad", category:"Literary & historical", sources };
const book = (limits, routes = []) => [{ title, sources, limits, routes }];
const refsFor = locator => [...new Set([...locator.matchAll(/(I+) ¶/g)].map(m => m[1].length - 1))];
const cite = (locator, note) => ({ locator, note, refs:refsFor(locator) });
const red = "#973b28", sea = "#295e73", green = "#336044", ink = "#302e2d", gold = "#bd8b3e", cream = "#ffefca";

function draw(suffix, make) {
  const id = companion + suffix;
  if (process.argv[2] && path.basename(process.argv[2]) !== id) return;
  const dir = process.argv[2] || path.resolve(__dirname, "../../data", id);
  const { anchors, ...sheet } = make();
  const { spec } = writeSheet(dir, { id, ...common, ...sheet });
  if (anchors) {
    // The kit measures numeric points. Share them by name on disk, including
    // the bank vertices where the steamer actually touches land.
    const names = new Map(Object.entries(anchors).map(([k,p]) => [p,k]));
    const ref = p => names.get(p) || p;
    const { land, places } = sheet;
    for (const p of Object.values(places.settlements)) p.at = ref(p.at);
    for (const r of land.roads) r.points = r.points.map(ref);
    for (const key of ["coast","rivers"]) land[key] = land[key].map(edge => edge.map(ref));
    writeJSON(spec, { ...JSON.parse(readFileSync(spec,"utf8")), anchors });
    writeJSON(path.join(dir,"places.json"), places);
    writeJSON(path.join(dir,"land.json"), land);
  }
  const [world] = compile({ spec }).worlds;
  const bytes = Buffer.byteLength(renderThumbSVG(world)), limit = plateLimit(world);
  assert.ok(bytes < limit);
  console.log(id, bytes, limit);
}

const waves = (w, n) => times(n, i => line(smooth(times(17, j =>
  [(j-8)*(w-22*i)/16, 7*i + 2*Math.sin(2*j+i)]), 9), 1.3, "canal"));

// I ¶1–4. Five people at rest on a yawl. Marlow sits by the mizzen.
function nellie() {
  return group(
    shape([[-103,-50],[-97,-50],[-99,-158],[-103,-158]],"roof",ink),
    shape([[26,-49],[31,-49],[32,-231],[28,-231]],"roof",ink),
    shape([[33,-222],[33,-81],[156,-79]],"interior",cream,"diagonal"),
    shape([[22,-206],[-65,-174],[-81,-89],[22,-85]],"interior","#bb6944","diagonal"),
    shape([[-105,-146],[-151,-120],[-154,-77],[-105,-81]],"interior",cream),
    line([[-166,-52],[-102,-158],[-82,-124]],1.6),
    line([[-92,-53],[29,-230],[179,-58]],1.8),
    line([[-89,-84],[27,-81]],3), line([[-158,-74],[-103,-77]],2),
    line([[28,-210],[-67,-176]],2),
    [-86,-44,-10,55,94].map((x,i) => person(x,-39,{
      pose:i===1?"crouch":i===4?"stand":"sit", plain:true, scale:2.45, flip:i>1,
    })),
    shape(smooth([[-166,-53],[-81,-45],[32,-44],[161,-62],[132,-25],[92,-5],[-97,-5],[-139,-19]],12,true),"roof",sea),
    shape([[-151,-42],[-65,-35],[38,-35],[147,-51],[134,-39],[41,-25],[-65,-25],[-146,-34]],"interior",gold),
    line([[137,-40],[183,5]],1.4), waves(353,4));
}

// II ¶20. The two deckhouses, the roof on stanchions, then the wheelhouse.
// This profile belongs to the ascent as a whole, outside the river scale.
function scow() {
  return group(
    [-81,-22].map(x => group(shape(box(x,-46,48,31),"interior","#cc965d","horizontal"),
      shape(box(x+5,-38,11,23),"roof",ink),shape(box(x+25,-39,16,12),"glass",cream))),
    times(8, i => shape(box(-98+i*28,-52,2.2,36),"metal",ink)),
    shape(box(-104,-57,211,5),"roof",ink),
    shape(box(14,-98,12,41),"metal",red),shape(box(13,-98,14,8),"roof",ink),
    shape(box(48,-83,44,26),"interior","#ba8259"),shape(box(46,-86,48,3),"roof",ink),
    shape(box(58,-78,27,20),"glass",cream), person(67,-58,{scale:1.14,pose:"reach"}),
    person(103,-17,{scale:1.42,pose:"bow"}),line([[110,-33],[133,8]],1.6),
    shape([[-119,-20],[126,-20],[110,0],[-104,0]],"roof",sea),
    shape(ring(-119,-12,15,15,18),"metal",gold),
    times(8,i=>line([[-119,-12],[-119+15*Math.cos(i*Math.PI/4),-12+15*Math.sin(i*Math.PI/4)]],1.25)),
    line([[-108,-13],[114,-13]],1.3),waves(290,3));
}

// The two pieces have the same ragged edge. The lines stand for writing,
// without turning the pen strokes into a tally of pages or quoted words.
function report() {
  const tear = times(33, i => [-96+6*i, -54+4*Math.sin(i*3.85)+3*Math.sin(i*.65)]);
  const writing = (y, w) => line(times(54, j =>
    [-75+w*j/53, y+2.2*Math.sin(j*11.1+y)+1.3*Math.sin(j*2.1)]),1.7);
  return group(
    [14,7,0].map(d => shape([[-96+d,-210-d],[96+d,-210-d],...tear.slice().reverse().map(([x,y])=>[x+d,y-d])],"interior",cream)),
    line([[-50,-185],[46,-185]],4.5), line([[-33,-175],[32,-175]],2),
    [145,151,135,147,81,142,154,92].map((w,i) => writing(-157+i*12,w)),
    place(group(shape([...tear,[96,-19],[-96,-19]],"roof",red,"diagonal"),
      line([[-72,-38],[65,-38]],3)), -10,23,{turn:5}));
}

// III ¶52–53. The packet on the table is distinct from the torn report.
function room() {
  const scale = 8;
  return group(
    [-112,0,112].map(x => group(shape(box(x-41,-208,82,207),"glass",cream),
      curtains(x,-212,{w:90,h:211,tint:"#765044",swags:2}))),
    line([[-180,0],[180,0]],2.5),
    [-75,75].map((x,i) => group(chair(x,0,{flip:!!i,scale,tint:gold}),
      person(x,0,{scale,flip:!!i,pose:"sit",dress:i?"gown":"coat",hat:i?"bun":"hair",tint:i?ink:sea}))),
    [-43,43].map(x=>shape([[x-6,0],[x-4,-45],[x+4,-45],[x+6,0]],"roof",gold)),
    shape(box(-56,-44,112,8),"roof","#764b32"),
    shape([[1,-44],[4,-50],[53,-50],[50,-44]],"interior",cream),
    line([[6,-50],[26,-44]],1.2));
}

// I ¶50, 61, 69–70. Leave a gap in the rush fence above the creek.
function central() {
  return group(
    [[0,0],[32,3]].map(([x,y])=>place(group(
      shape(box(0,0,22,12),"interior","#d7af75"),
      shape(box(8,4,6,8),"roof",ink),
      shape([[-3,1],[4,-7],[18,-7],[25,1]],"roof","#a66538","diagonal")),x,y)),
    line([[-7,18],[-7,-11],[21,-11]],1.2),line([[33,-11],[60,-11],[60,18]],1.2),
    [0,40].map(x=>times(6,i=>line([[x-6+5*i,-15+(i%3)],[x-6+5*i,-8]],.95))));
}

// II ¶33 and III ¶4. Marlow's two views through the glasses supply the
// broken roof and the three differently sized openings in the mud wall.
function stationHouse() {
  return group(
    shape(box(-43,-16,86,16),"interior","#bf905c"),
    shape([[-50,-15],[-34,-29],[29,-29],[50,-15]],"roof","#965833","horizontal"),
    shape([[-31,-19],[-27,-26],[-18,-22],[-22,-18]],"roof",ink),
    shape([[8,-20],[11,-26],[26,-24],[22,-20]],"roof",ink),
    [6,9,5].map((d,i)=>shape(box(-29+i*26,-12,d,d),"roof",ink)));
}

// The steamer profile and the three scenes below it have their own scales.
// Give the engravings paper, independent of the shoreline and relief mask.
function mount() {
  return group(
    shape(box(0,365,1400,135),"interior","#f1dfb7"),
    shape(box(0,500,1400,460),"interior","#faf0d7"),
    [478,922].map(x=>group(
      line([[x,528],[x,918]],1),
      [528,918].map(y=>shape([[x,y-8],[x+5,y],[x,y+8],[x-5,y]],"roof",gold)))),
    [245,700,1155].map(x=>group(
      [1,-1].map(dir=>line([[x+dir*66,544],[x+dir*164,544]],.9)),
      line([[x-80,927],[x+80,927]],.8),
      shape([[x-8,927],[x,923],[x+8,927],[x,931]],"roof",red))));
}

const jump = (event,label) => ({hash:"#heart-of-darkness-timeline?event="+event,label});
function river() {
  const anchors = {}, settlements = {}, passages = [], roads = [];
  function stop(id,place,at,offset,label,locator,note,links) {
    anchors[id.split("/")[1]] = at;
    settlements[place] = {at,offset,kind:"illustrated",major:true};
    return {id,place,label,...cite(locator,note),links};
  }
  const ascent = [
    stop("river/creek","Central Station",[149,238],[-4,60],"Out of the creek","I ¶50–53 · II ¶4",
      "The steamer is underwater when Marlow arrives. Months of work pass before it can leave the creek. He tells us how long the ascent takes before describing the first bend.",
      [{hash:"#heart-of-darkness-itinerary?item=repairs",label:"How long at Central?"}]),
    stop("river/hut","The reed hut",[459,134],[0,-46],"Notes in the margin","II ¶9 · II ¶36–37",
      "The woodpile carries a warning. In the hut Marlow finds a manual dotted with what looks like code. At the Inner Station the Russian recognises his book. He wrote the notes in Russian.",
      [jump("manual","The lost book")]),
    stop("river/fog","Night anchorage",[705,216],[0,-54],"The headman answers","II ¶13–14",
      "In the fog a crewman tells Marlow what he would do if they caught the people on shore. Marlow goes on to wonder how the hungry men restrain themselves. His guesses are his own.",
      [jump("headman","The headman’s words")]),
    stop("river/passage","Western passage",[974,201],[0,-66],"The helmsman dies","II ¶18–23 · III ¶22",
      "Marlow picks the channel on the side where he expects the station. One man sounds in the bows while another steers. The helmsman dies in the attack. Later the Russian says Kurtz ordered it.",
      [jump("order","The Russian’s account")]),
    stop("river/inner","Inner Station",[1248,125],[0,-43],"Voices on the bank","II ¶33 · III ¶15 · III ¶30–31",
      "A woman raises her arms as she faces the steamer. At departure she calls out and the people on shore answer. Marlow gives neither a translation nor a firm account of her ties to Kurtz.",
      [jump("gesture","She raises her arms"),jump("response","The crowd answers")]),
    stop("river/descent","Downstream",[1116,259],[0,33],"With the current","III ¶30–31 · III ¶36",
      "Marlow turns the steamer downstream. He puts their speed at twice that of the ascent. The next breakdown leaves the length of the return open."),
    stop("river/island","Island repairs",[830,289],[0,54],"Tied with a shoestring","III ¶39 · III ¶60",
      "At the head of an island Kurtz entrusts Marlow with papers and a photograph. Marlow later wonders whether Kurtz had meant to give him another bundle.",
      [jump("packet","Kurtz hands it over"),jump("doubt","The other bundle")]),
  ];
  const {creek,hut,fog,passage,inner,island} = anchors;
  const edges = [
    [[191,281],[262,264],[315,240],[375,193],[421,177]],
    [[498,176],[571,177],[649,214]],
    [[803,207],[881,188],[950,194]],
    [[1054,217],[1130,199],[1211,173]],
    [[1301,152],[1266,203],[1206,238]],
    [[1057,283],[992,267],[936,251],[887,261]],
  ];
  edges.forEach((via,i) => {
    const from = ascent[i].place, to = ascent[i+1].place;
    passages.push({from,to,via,directed:true,mode:"river"});
    roads.push({kind:"sealane",minZoom:1,points:[settlements[from].at,...via,settlements[to].at]});
  });
  const audiences = [
    stop("words/nellie","The Nellie",[245,716],[0,-167],"What the listeners hear","I ¶1–4 · III ¶42–45 · III ¶87",
      "Four companions share the anchored yawl with Marlow. He repeats the words he says he heard in the cabin. By the time the attendant announces Kurtz’s death at dinner Marlow has left the cabin.",
      [jump("whisper","In the cabin"),jump("death","News at dinner")]),
    stop("words/report","The journalist",[700,700],[0,-151],"The torn report","II ¶29 · III ¶49",
      "Marlow tears off the genocidal postscript. A Company official examines what remains and leaves dissatisfied. The journalist takes the shortened report away. Whether it ever appears in print is unknown.",
      [jump("postscript","The addition"),jump("offer","An inspection"),jump("handoff","The handoff")]),
    stop("words/name","The Intended",[1155,710],[0,-161],"The word he substitutes","III ¶52–53 · III ¶60 · III ¶80–85",
      "The Intended puts a hand over the packet on the table. When she asks for Kurtz’s last word, Marlow hears the cry again in the dusk. Aloud he tells her Kurtz said her name.",
      [jump("whisper","Compare the whisper"),jump("name","Marlow’s answer")]),
  ];
  passages.push(
    {from:"The Nellie",to:"The journalist",directed:true,break:"III ¶49. The visit takes place in Marlow’s story. The Nellie remains at anchor."},
    {from:"The journalist",to:"The Intended",directed:true,break:"III ¶49–53. The journalist departs with the report. Marlow brings the Intended a different packet."});
  const route = (name,note,visits) => ({name,note,visits,stops:visits.map(v=>v.place),major:true,refs:[0,1,2]});
  // The unnamed river reads from left to right on the ascent. The creek at
  // Central, the wooded islands and the slope at the Inner Station come from
  // I ¶50, 61 and II ¶3–5, 33. No coordinates or tributaries are identified.
  const rivers = [[[21,149],[26,184],[41,201],[68,200],[89,217],[119,210],[134,216],creek]];
  const hills = [
    [[234,204],[255,201],[287,199],[315,193]],
    [[1156,88],[1184,63],[1235,53],[1281,54],[1324,72]],
  ];
  const coast = [
    [[0,0],[0,287],[50,262],[97,255],[126,262],[138,249],creek,[167,251],[203,231],[268,224],[321,207],[370,190],[407,143],hut,[498,124],[553,133],
      [640,168],[721,178],[797,153],[883,136],[958,154],[1032,169],[1111,154],[1171,128],inner,[1328,98],[1400,96],[1400,0]],
    // Clip the return edge at the panel rule, clear of the engraved bank.
    [[0,349],[84,328],[124,336],[196,319],[277,304],[337,284],[420,235],[492,216],[568,235],[639,302],[723,336],[786,328],
      [855,307],[939,304],[1025,329],[1095,319],[1175,288],[1261,266],[1331,238],[1400,226],[1400,380],[0,380]],
    [[712,286],[771,262],[809,267],island,[745,306],[685,303]],
    [[256,302],[320,251],[390,220],[359,252],[301,281]],
    [[989,226],[1001,222],[1019,228],[1034,239],[1015,243],[998,237]],
  ];
  const forests = [
    [[260,299],[319,254],[376,227],[339,259],[298,279]],
    [[711,288],[770,267],[807,269],[823,286],[740,304],[691,302]],
    [[17,199],[62,209],[91,225],[119,222],[136,239],[121,251],[82,244],[16,270]],
    [[223,218],[268,211],[311,204],[360,175],[386,162],[344,197],[295,216],[257,222]],
    [[283,311],[239,342],[151,352],[73,350],[56,340],[164,329]],
    [[1100,355],[1214,296],[1311,254],[1382,237],[1386,333],[1300,317],[1225,365]],
    [[320,296],[425,245],[509,232],[572,253],[636,321],[520,295],[457,320],[357,311]],
    [[504,92],[598,121],[674,163],[574,137]],
    [[1011,55],[1050,20],[1168,17],[1157,66],[1132,119],[1098,149],[1046,146],[1063,116]],
    [[1326,20],[1385,43],[1383,83],[1344,89],[1328,63]],
  ].map(p=>wood(p));
  const scene = group(
    mount(), place(central(),166,204), place(stationHouse(),1248,54),
    place(nellie(),245,795), place(report(),700,796), place(room(),1155,795),
    place(scow(),708,454,{scale:.78}),
    // II ¶18. Only the grassy head of the shoal rises clear of the water.
    shape([[996,232],[1008,225],[1021,231],[1026,237],[1011,236]],"roof",green),
    [[974,227,22],[937,221,29],[898,217,18],[862,221,27],[830,226,14]].map(([x,y,w])=>
      shape([[x-w/2,y],[x-2,y-2],[x+w/2,y+2],[x+2,y+3]],"glass","#e1ca8a")),
    // Ring and anchor at the overnight halt. The arrowheads turn at the station.
    line([[705,209],[705,229]],2.6), line([[694,214],[716,214]],2.6),
    line([[692,221],[695,226],[705,230],[715,226],[718,221]],2.5),
    [[337,222,-37],[554,176,10],[871,190,-13],[1103,203,-20],[1202,239,161],[923,253,172]]
      .map(([x,y,turn])=>place(shape([[-10,-5],[10,0],[-10,5],[-5,0]],"roof",red),x,y,{turn})),
    // The inclined pole and tattered flag at the woodpile, II ¶9.
    line([[428,137],[421,95]],1.3),shape([[421,95],[406,92],[411,99],[402,102],[423,104]],"roof",red),
    times(3,i=>shape(box(433+i*2,131-i*4,18,4),"roof","#935736")),
    shape([[457,133],[457,119],[480,119],[480,133]],"interior",cream),
    shape([[450,119],[468,108],[488,119]],"roof","#9e6233"),
    [creek,hut,[705,205],passage,inner,anchors.descent,island].map(([x,y])=>group(
      shape(ring(x,y,7,7,16),"interior",cream),shape(ring(x,y,3.5,3.5,12),"roof",red))),
  );
  return {
    name:"What Marlow passes on",
    note:"On the Nellie Marlow repeats Kurtz’s whisper. At the drawing room table he supplies another last word. Between them lies the report he cuts. Open each scene to compare the words that survive. Above, follow the steamer right to the Inner Station and back to a breakdown.",
    geography:{chart:"land",climate:"none",allEstimated:true,panels:{y:[365,500]},cartouche:[208,51],
      scale:{label:"River sequence · no distance scale"}},
    anchors,land:{coast,rivers,hills,forests,roads},scene,passages,
    places:{settlements,titles:{
      "Miles to the Inner Station":[788,52,0,24,"polity"],
      "Marlow’s estimates · II ¶9, 13, 18":[788,79,0,16,"chamber"],
      "About 50 miles":[456,59,0,19,"river"],
      "About 8 miles":[705,131,0,19,"river"],
      "About 1½ miles":[974,108,0,19,"river"],
      "With Kurtz aboard":[1118,404,0,20,"chamber"],
      "The papers change hands":[1118,444,0,24,"warning"],
      "III ¶36–39":[1118,473,0,15,"chamber"],
      "Marlow in the cabin":[290,412,0,24,"chamber"],
      "He hears Kurtz whisper twice":[290,444,0,21,"warning"],
      "III ¶42–43 · Place unknown":[290,473,0,15,"chamber"],
      "The steamer · II ¶12, 20":[708,486,0,15,"chamber"],
      "“The horror! The horror!”":[245,866,0,32,"warning"],
      "Marlow tells the four listeners":[245,905,0,18,"chamber"],
      "The report, postscript torn off":[700,866,0,25,"warning"],
      "He takes what the official inspected":[700,905,0,18,"chamber"],
      "“your name”":[1155,866,0,36,"warning"],
      "Marlow answers her request":[1155,905,0,18,"chamber"],
    },regions:{"The steamer":[0,0,1400,500],"Three audiences":[0,500,1400,460]}},
    books:book("The river and city are unnamed. All positions, widths and bends are schematic. The creek, wooded islands, shoals and hill at the Inner Station follow I ¶50, 61, II ¶3–5, 18, 33 and III ¶4. The three distances count back from one destination. Each illustration has its own scale. The yawl, steamer, report and drawing room follow I ¶1–4, II ¶12 and ¶20, III ¶49 and III ¶52–53 with imagined details. The listeners have only Marlow’s account.",[
      route("Marlow’s steamer","I ¶50–53 to III ¶39. The river runs across the page in order of approach. The repair island has no known position relative to the outward stops.",ascent),
      route("Three audiences","I ¶1–4, II ¶29 and III ¶42–85. Compare the words Marlow gives each audience. The three scenes take place at different times.",audiences),
    ]),
  };
}
draw("",river);

// These are the twenty reading windows in the paragraph index. A window
// takes one unit even if it contains a single paragraph. Within each, order
// the selected passages by their appearance, without implying simultaneity.
function timeline() {
  const index = require("../../research/expansion-v3/heart-of-darkness.json");
  const tracks = [
    ["deck","The Nellie","On the Thames",sea],
    ["teller","Marlow","In his story","#845018"],
    ["voices","Other voices","Through Marlow",red],
    ["paper","On paper","Who holds it",green],
  ].map(([id,label,sublabel,tint])=>({id,label,sublabel,tint,kind:"thread"}));
  const events = [];
  function moment(id,track,name,locator,note,kind="milestone") {
    const [part,para] = locator.split(" ¶");
    const window = index.reading.findIndex(w=>w.part===part.length && w.start<=parseInt(para) && w.end>=parseInt(para));
    assert.ok(window>=0);
    events.push({id,track,name,kind,major:true,books:[title],readingOrder:events.length+1,date:locator,
      segment:"telling",t:window,...cite(locator,note)});
  }
  moment("anchor","deck","At anchor","I ¶1–4",
    "The flood tide holds the Nellie in the Thames estuary. Marlow sits by the mizzen. The Director, Lawyer, Accountant and unnamed narrator make four other people aboard.");
  moment("opening","deck","Marlow begins","I ¶8",
    "Marlow’s first remark concerns the darkness of this very place. The unnamed listener gives us both the setting and Marlow’s words.");
  moment("london","teller","Back in London","I ¶15–16",
    "Looking for a ship after his return to London, Marlow reaches back to the maps that fascinated him as a child.");
  moment("signature","paper","A signature","I ¶21–23",
    "Across the Channel, Marlow promises to keep Company business secret. Later a visitor will invoke the Company’s claim to Kurtz’s papers.");
  moment("chains","teller","Six men in chains","I ¶36",
    "Six men carry baskets of earth up the path together. Marlow hears the chain before he sees them.");
  moment("shade","teller","In the grove","I ¶39–41",
    "Under the trees Marlow finds sick and exhausted workers who have sought shade. He supplies no names connecting them to the six men on the path.");
  moment("clerk","voices","The accountant","I ¶45–46",
    "At the station below the rapids the chief accountant praises Kurtz as an agent. The Accountant on the Nellie is a different man.");
  moment("manager","voices","Three months?","I ¶51–53",
    "Marlow recalls months of salvage and repairs. During the first interview the manager predicts three months before departure.");
  moment("dark","deck","Faces fade","I ¶66",
    "The listener can scarcely see the others now. Marlow’s voice continues in the dark.");
  moment("rivets","teller","No rivets","I ¶70–71",
    "Marlow predicts rivets in three weeks. He tells us next about the arrivals that took their place.");
  moment("ahead","teller","Two months up","II ¶4",
    "Marlow announces the interval from leaving the creek to reaching the bank below Kurtz’s station. The story now returns to the ascent itself.");
  moment("heckle","deck","An interruption","II ¶6",
    "A voice asks Marlow to be civil. The narrator can tell that somebody else is awake but leaves the speaker unnamed.");
  moment("fireman","teller","At the boiler","II ¶8",
    "The fireman feeds the boiler and watches the glass. Marlow claims to know what the man fears. We hear no account from the fireman himself.");
  moment("manual","paper","A lost book","II ¶9",
    "At the hut Marlow picks up a book on seamanship. He takes the writing in the margin for a cipher.","discovery");
  moment("headman","voices","The headman","II ¶14",
    "A crew leader asks for the people on shore to be caught. To Marlow’s question about what he would do with them he answers that he would eat them.");
  moment("hunger","teller","Whose restraint?","II ¶14",
    "Marlow wonders what keeps the crew from turning on their employers. He reports three pieces of wire a week and a six-month engagement. Neither the weeks paid nor purchases of food can be counted.");
  moment("loss","teller","The helmsman","II ¶18–23",
    "A crewman sounds the channel while the helmsman steers. The attack kills the helmsman. Marlow guesses that Kurtz is dead too.","death");
  moment("match","deck","A match flares","II ¶26",
    "The unnamed narrator sees Marlow’s face again as the flame lights his pipe.");
  moment("lie","teller","He admits a lie","II ¶29",
    "Before he has even told his companions about the landing, Marlow admits to a lie. He makes them wait to hear what he said.");
  moment("postscript","paper","A postscript","II ¶29",
    "Marlow describes seventeen pages of eloquence. The scrawled addition calls for extermination. Its appearance suggests to him that Kurtz wrote it later.");
  moment("landing","teller","The bank at last","II ¶33",
    "The arrival announced at the start of Part II now comes into view through Marlow’s glasses. A man on the bank waves them in.");
  moment("return","paper","Russian notes","II ¶36–37",
    "Marlow returns the book. The Russian acknowledges his own notes in the margin. Marlow’s supposed cipher was another language.","revelation");
  moment("ivory","voices","A threat","III ¶4",
    "The Russian says Kurtz threatened him over ivory. He describes expeditions to villages by a lake but cannot give Marlow a bearing.");
  moment("gesture","voices","Raised arms","III ¶15",
    "A woman faces the steamer and lifts her arms. The emotion Marlow reads in her face comes to us in his words.");
  moment("order","voices","An accusation","III ¶22",
    "The Russian tells Marlow that Kurtz ordered the attack. His account reaches the listener long after the helmsman’s death. Marlow never heard the order.","revelation");
  moment("search","teller","Ashore at night","III ¶23–29",
    "Marlow discovers Kurtz missing from the steamer and goes after him. By the end of the search Kurtz is back aboard.");
  moment("call","voices","She calls out","III ¶30–31",
    "The woman comes to the edge of the water and shouts as the steamer turns. Marlow gives no translation.");
  moment("response","voices","They answer","III ¶31",
    "The people on shore answer the woman together. We hear of a response through Marlow, without its words.");
  moment("packet","paper","A tied packet","III ¶39",
    "While the steamer is under repair, Kurtz hands Marlow a photograph and papers tied with a shoestring. He fears the manager will search his boxes.");
  moment("whisper","voices","“The horror!”","III ¶42–43",
    "Kurtz whispers the words twice, Marlow says. This is the cry he repeats for his listeners on the Nellie. They have only his account.");
  moment("death","voices","At dinner","III ¶44–45",
    "After Marlow leaves the cabin the manager’s attendant announces Kurtz’s death in the mess room. He quotes no last words.","death");
  moment("offer","paper","An inspection","III ¶49",
    "Back in the city, Marlow offers the Company representative the report with its genocidal postscript torn off. The man looks at it and leaves dissatisfied.");
  moment("family","paper","Family letters","III ¶49",
    "Two days later a man who calls himself Kurtz’s cousin leaves with family letters and memoranda.");
  moment("handoff","paper","The journalist","III ¶49",
    "The journalist takes the report that the official inspected. He can publish it if he wishes. We never learn whether he does.");
  moment("table","paper","Her hand","III ¶50–53",
    "Letters and a portrait remain. More than a year after Kurtz’s death the Intended covers the packet on the table with her hand.");
  moment("doubt","teller","Which bundle?","III ¶60",
    "Marlow wonders whether Kurtz meant to give him a different set of papers, the ones he saw the manager examining under a lamp.");
  moment("request","voices","She asks him","III ¶80–83",
    "The Intended wants him to repeat the last word so that she can live with it. Marlow hears the whisper again in the dusk.");
  moment("name","teller","“your name”","III ¶83–85",
    "Marlow tells the Intended that Kurtz spoke her name. Only he tells us about this exchange. His companions on deck hear a different story.","revelation");
  moment("ebb","deck","The missed ebb","III ¶87",
    "The Director notices that they have missed the first of the ebb. The unnamed narrator looks down the Thames. The Nellie has yet to depart.");
  // Group first, then assign fractional positions so the next window never
  // absorbs an event from the preceding one.
  const windows = index.reading.map((_,i)=>events.filter(e=>e.t===i));
  windows.forEach((group,i)=>{
    assert.ok(group.length);
    group.forEach((e,j)=>e.t=+(i+(j+1)/(group.length+1)).toFixed(3));
  });
  const find = id=>events.find(e=>e.id===id);
  const links = [
    ["ahead","landing","The same arrival","foreshadow","The two months end at the bank that Marlow will later see through his glasses."],
    ["manual","return","The same book","causal","The reader learns who wrote the notes when Marlow returns the book."],
    ["loss","order","Who ordered it?","retrograde","The Russian looks back to the attack. His allegation reaches us through Marlow."],
    ["gesture","call","At the water’s edge","foreshadow","The woman who raised her arms earlier now calls out."],
    ["postscript","offer","Torn away","foreshadow","The addition described on deck is missing by the time the Company man inspects the report."],
    ["packet","doubt","Whose papers?","foreshadow","The later doubt changes how we hear Kurtz’s request for safekeeping."],
    ["whisper","name","A different word","divergence","Compare Marlow’s account of Kurtz’s whisper with the name he supplies when pressed."],
  ].map(([from,to,label,kind,note])=>({from,to,label,kind,books:[title],
    ...cite(find(from).locator+" · "+find(to).locator,note)}));
  const chronology = {
    basis:"Twenty groups of paragraphs follow the telling aboard the Nellie. Count nonempty paragraphs from one in each part of Gutenberg 219. Marlow admits a lie in II ¶29. Only in III ¶85 does he tell us what he said.",
    travel:"The two-month ascent ends in the summary at II ¶4 and again in the sighting at II ¶33. The steamer reaches the bank once. The Nellie remains at anchor.",
    uncertainty:"The intervals show reading order alone. The woman’s call and its answer go untranslated. The Russian supplies the accusation against Kurtz. Marlow alone reports the cabin whisper and his reply to the Intended.",
    refs:[0,1,2],
  };
  const ticks = ["anchor","chains","manager","ahead","headman","match","ivory","call","offer","ebb"]
    .map(id=>({t:find(id).t,label:find(id).date.split("–")[0],segment:"telling",major:true}));
  return {
    name:"A lie before the landing",
    note:"Marlow admits to a lie before he describes reaching the Inner Station. Follow the whisper through the last part of the story. Which word reaches the Intended? Follow the papers separately to find what reaches the journalist.",
    geography:{
      chart:"timeline",archetype:"chronicle",calendar:"In the telling",cartouche:[700,43],tracks,events,links,chronology,
      scale:{unit:"passage",xLeft:161,xRight:1362,segments:[{id:"telling",t0:0,t1:20,mode:"linear",weight:1}]},
      annotations:[
        {at:[285,178],width:244,title:"Four listeners",text:"I ¶3–4. The man who tells us where Marlow sits has a place on the yawl himself."},
        {at:[865,196],width:322,title:"Still at anchor",text:"The two months in II ¶4 belong to the steamer. The Nellie waits from the flood of I ¶1 to the missed ebb of III ¶87."},
        {at:[954,333],width:245,title:"He has told us already",text:"In II ¶29 Marlow admits a lie. In III ¶85 he repeats it for us.",kind:"warning"},
        {at:[516,680],width:242,title:"Who answers?",text:"II ¶14 gives the headman a brief reply. Marlow supplies the long account of the crew’s hunger."},
        {at:[350,768],width:208,title:"The margin",text:"In II ¶9 Marlow sees a code. In II ¶37 the Russian knows his own writing."},
        {at:[898,762],width:232,title:"A piece torn off",text:"III ¶49. The official sees the shortened report. The journalist takes it away.",kind:"warning"},
      ],
      axis:{ticks},dynamic:{defaultProjection:"reading",projections:["reading"],timeUnit:"Passage",bookOrder:[title],
        presets:[{id:"all",label:"The whole telling",projection:"reading"},
          {id:"heard",label:"Who speaks?",projection:"reading",trackIds:["deck","voices","teller"]},
          {id:"kept",label:"Who keeps it?",projection:"reading",trackIds:["teller","paper"]}]},
    },
    books:book("The upper track belongs to an unnamed listener. Marlow supplies every account below it. Paragraphs follow Gutenberg 219. Each group takes equal space however much time passes.",[
      {name:"The telling",note:"I ¶1 to III ¶87. Twenty groups of paragraphs span one wait for the tide.",refs:[0,1,2],stops:events.map(e=>e.name)},
    ]),
  };
}
draw("-timeline",timeline);

function itinerary() {
  const panels = [
    ["out","Outward","step"], ["wait","At the station","day"], ["up","To Kurtz","step"],
    ["back","Downriver","step"], ["city","In the city","step"],
  ].map(([id,label,unit])=>({id,label,unit}));
  const stations = [], samples = [];
  function stop(panelId,id,place,sublabel,label,kind,locator,note) {
    const row = stations.length+1, panel = panels.find(p=>p.id===panelId);
    const stationId = "at-"+id;
    const position = kind==="dwell" ? 0 : samples.filter(s=>s.panelId===panelId).length+1;
    stations.push({id:stationId,name:place,row,sublabel,note:locator+" · "+note});
    samples.push({id,stationId,place,row,order:row,panelId,unit:panel.unit,clock:panel.label,
      travelerId:"marlow",label,kind,position,evidence:"primary",books:[title],...cite(locator,note)});
  }
  stop("out","london","London","About six years away","Looks for a ship","departure","I ¶15–19",
    "Back from the East after about six years, Marlow wants to go out again. His aunt helps him secure an appointment.");
  stop("out","company","Company offices","Across the Channel","Signs the promise","stop","I ¶21–23",
    "Marlow is crossing the Channel within forty-eight hours. He promises secrecy in a continental city he never names.");
  stop("out","ports","Coastal ports","Several calls","Soldiers land","stop","I ¶30–31",
    "A French steamer drops off soldiers and officials at a succession of ports. These calls occupy one step because Marlow gives no full list.");
  stop("out","mouth","River mouth","Over thirty days out","Changes steamers","arrival","I ¶32–34",
    "More than thirty days pass before Marlow sees the mouth. A Swedish captain takes him on the next leg to the Company station below the rapids.");
  stop("wait","delay","Below the rapids","Company station","First news of Kurtz","dwell","I ¶34–46",
    "Marlow waits ten days. He sees six men carrying earth in chains and finds other workers in the grove. The accountant praises Kurtz during this stay. Marlow gives no day for the conversation.");
  samples.at(-1).end = 10;
  stop("up","march","Caravan path","Two hundred miles","Sixty men set out","departure","I ¶49–50",
    "Marlow starts counting the days of the march here. He reaches the Central Station on the fifteenth day.");
  stop("up","repairs","Central Station","Day 15 of the march","Raises the boat","stop","I ¶50–53 · I ¶70–71",
    "Marlow spends months raising and repairing the boat. The manager’s three months are a forecast. Marlow’s own prediction about rivets fails.");
  stop("up","wood","Reed hut","About 50 miles left","Finds a manual","stop","II ¶9–10",
    "Marlow reads the book as the crew loads firewood. The distance is his estimate of the run still ahead to the Inner Station.");
  stop("up","fog","Anchorage","About 8 miles left","Fog at dawn","stop","II ¶13–14",
    "They stop for the night. Fog prolongs the halt. Marlow recalls how little food his crew have left. The spoiled hippo meat they brought aboard has no known link to the animals he saw on the sandbanks in II ¶5.");
  stop("up","attack","Western passage","About 1½ miles left","Helmsman killed","stop","II ¶18–23",
    "Marlow places the start of the attack roughly a mile and a half below the station. The earlier figures of fifty and eight miles point to this same destination.");
  stop("up","bank","Inner Station","Two months upriver","Returns the book","arrival","II ¶4 · II ¶33–37",
    "Two months from leaving the creek to this bank. Marlow gives the manual back to the Russian. The early summary and the later sighting describe the same arrival.");
  stop("back","turn","The riverbank","At noon","A call and reply","departure","III ¶30–31",
    "The steamer turns downstream with Kurtz aboard. A woman calls out and the people on shore answer. Marlow gives no translation.");
  stop("back","breakdown","Head of an island","Repairs interrupt travel","Kurtz gives papers","stop","III ¶36–39",
    "Despite the faster current a breakdown interrupts the return. Kurtz hands Marlow the packet. The account gives no length for this delay.");
  stop("back","cabin","The cabin","Position unknown","The whisper","uncertain","III ¶42–45",
    "Marlow says he hears Kurtz whisper twice. The attendant’s announcement comes later at dinner. Marlow gives no precise position for the boat.");
  stop("city","visitors","The city again","Return untold","Gives the report","stop","III ¶49",
    "Marlow’s illness obscures the return. Visitors call on him in the city. The official examines the shortened report and leaves. The journalist takes it away.");
  Object.assign(samples.at(-1),{breakBefore:true,breakLabel:"Return untold"});
  stop("city","drawing","The drawing room","Over a year since death","Substitutes her name","stop","III ¶50–53 · III ¶80–85",
    "The Intended places her hand over the packet. She asks for a word to live with. Marlow says Kurtz spoke her name.");
  const name = "Ten days below the rapids";
  return {
    name,note:"Marlow first hears of Kurtz while waiting below the rapids. His caravan reaches Central Station on the fifteenth day of the march. Only after months of repairs does the two-month ascent begin.",
    geography:{chart:"diagram",archetype:"itinerary",kicker:"Joseph Conrad · Heart of Darkness",
      subtitle:"From a name to a voice",edition:"Gutenberg 219 · HTML paragraphs",
      spec:{title:name,work:title,edition:"Project Gutenberg 219",ordinate:"stop-sequence",panels,stations,samples,
        colophon:"Only the ten-day wait has a measured bar. The steps restart with each new passage.",
        notes:["In II ¶9, 13 and 18 the estimates all count down to one station.",
          "III ¶49 skips the journey home. The drawing room comes more than a year after the death."],
        travelers:[{id:"marlow",name:"Marlow",color:sea,note:"The remembered journey from London to the final visit. The Nellie stays on the Thames."}]}},
    books:book("The steps give the order of visits. The bar measures the stay below the rapids alone. There is no date for the conversation about Kurtz or length for the overland and sea journey home."),
  };
}
draw("-itinerary",itinerary);
