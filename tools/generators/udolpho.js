// node tools/generators/udolpho.js
// Read the two coverings against the *same* climb, made twice (II.X and III.III).
const path = require("node:path");
const K = require("../kit/shapes");
const F = require("../kit/figures");
const { writeSheet, writeJSON } = require("../kit/write");

const title = "The Mysteries of Udolpho";
const sources = ["https://www.gutenberg.org/cache/epub/3268/pg3268.txt"];
const common = {
  companion: "udolpho", title, author: "Ann Radcliffe", category: "Literary & historical",
  preview: [0, 0, 1400, 960], sources,
};
const cite = locator => ({ locator, refs: [0] });

// The two wings are separate scenes. Only the middle stair has a continuous
// vertical scale. Unwind its flights in opposite directions about a landing.
const TOP = 119, HIGH = 352, MID = 577, LOW = 822, SIDE = 542, SCALE = 5.6;
const stone = "#afa194", dark = "#373344", gold = "#c99d56", silk = "#252031";
const plum = "#602d44", bronze = "#85633e", rose = "#b64f3a", cream = "#eadcc2";
const slab = (x, y, w, h, tint, kind = "interior") => K.shape(K.box(x, y, w, h), kind, tint);
const arch = (x, y, w, foot, tint = cream, style = "vault") =>
  K.arch(x, y, w, foot - y, { style, tint, kind: "cutaway" });
const emily = (x, foot, pose, flip = false, hold) =>
  F.person(x, foot, { pose, scale: SCALE, dress: "gown", tint: rose, flip, hold });

function backdrop() {
  const hills = K.rough([[0,340],[200,442],[440,393],[625,462],[940,383],[1120,452],[1400,320]], { seed: 11, amp: 17, closed: false });
  return [
    slab(0, 0, 1400, LOW, "#939aa7"),
    K.cloud(1272, 87, 193, 15, "#bdbbc5"), K.cloud(946, 151, 140, 16, "#a8acba"),
    K.moon(1161, 91, 42, 0.67), K.cloud(1096, 118, 112, 11, "#d3cbd1"),
    K.cloud(419, 186, 136, 17, "#bfc1c4"), K.cloud(74, 215, 150, 11, "#cbc8c7"),
    K.ground(hills, LOW, { tint: "#626375" }),
    [6,36,442,466,927,959,1354,1386].map((x,i) =>
      F.tree(x, LOW, { kind: "pine", h: [260,221,154,235][i%4], tint: "#424b51" })),
    slab(0, LOW, 1400, 960-LOW, "#847364", "foundation"),
  ];
}

// Projecting band and corbels below each group of merlons.
function keep(left, right, crest, n) {
  const width = right-left, pitch = width/n;
  return [
    K.wall(left, crest, width, LOW-crest, { tint: stone }),
    K.times(n, i => {
      const x = left + pitch*(i+0.5);
      return K.shape([[x-9,crest+6],[x+9,crest+6],[x+5,crest+23],[x,crest+28],[x-5,crest+23]], "masonry", "#938278");
    }),
    K.battlement(left-5, crest, width+10, { h: 18, n, tint: "#ccbb9f" }),
    slab(left-5, crest+3, width+10, 7, "#d2c1a9", "masonry"),
    slab(left-5, LOW, width+10, 9, "#d2c1a9", "masonry"),
  ];
}

function flank(x, top, foot) {
  return [
    K.wall(x-25,top,50,foot-top,{tint:"#aa9383"}),
    K.window(x-5,top+34,10,27,{tint:dark,bars:false}),
    K.battlement(x-28,top,56,{h:12,n:4,tint:"#d6c7ac"}),
    slab(x-28,top+3,56,6,"#cab397","masonry"),
  ];
}

function west() {
  const left = 74, right = 404, bed = 753;
  const cloth = 236, hem = SIDE-51, y = SIDE-175;
  return [
    K.roof(56,294,366,86,{style:"hip",tint:"#554556"}),
    flank(64,238,LOW), flank(414,238,LOW), keep(56,422,295,12),
    arch(left,331,right-left,SIDE,"#bc9a77"),
    K.door(90,SIDE-117,59,117,{open:true,style:"pointed"}),
    // The conspicuously large frame in II.VI. The silk falls back in place.
    slab(cloth-10,y-10,160,hem-y+20,bronze), slab(cloth-5,y-5,150,hem-y+10,gold),
    slab(cloth,y,140,hem-y,silk,"roof"),
    K.times(8, i => {
      const x = cloth + 17*i;
      return K.shape([[x+2,y],[x+9,y],[x+8,hem-9],[x+12,hem+5],[x-2,hem+2]],
        "roof", i%2 ? "#362f44" : "#43394a");
    }),
    emily(211,SIDE,"reach"),
    // Another scene, on a different night. The chair faces the room side
    // of the door. Two bolts are on the far, stair side of the threshold.
    slab(left,SIDE+50,right-left,LOW-SIDE-50,"#997967","cutaway"),
    K.times(11, i => slab(left+30*i+2,SIDE+53,26,bed-SIDE-55,i%2 ? "#a88a75" : "#b4997b")),

    F.bed(145,bed,{scale:SCALE,w:22,blanket:"#754860",canopy:true}),
    F.hearth(238,bed,{scale:SCALE,w:10,h:21}),
    K.door(311,bed-115,44,115,{tint:"#523b36",style:"flat"}),
    F.chair(290,bed,{scale:SCALE}),
    [bed-85,bed-38].map(h => slab(347,h,24,5,dark,"metal")),
    slab(left,bed,281,LOW-bed,"#9b8372","masonry"),
    K.stairs(355,LOW,49,LOW-bed,7,{flip:true}),
  ];
}

function rails(x0,y0,x1,y1) {
  const post = i => [x0+(x1-x0)*i/18, y0+(y1-y0)*i/18];
  const above = i => [post(i)[0],post(i)[1]-37];
  return [
    K.times(7,i=>K.shape(K.ribbon([post(i*2+2),above(i*2+2)],3),"roof",bronze)),
    K.shape(K.ribbon([above(2),above(14)],4),"roof",bronze),
    [2,14].map(i=>K.shape(K.ring(...above(i),4,4,8),"metal",gold)),
  ];
}

function east() {
  const foot = 592, turn = 757, head = 557, center = 700;
  const width = 408;
  return [
    flank(480,65,LOW), flank(920,65,LOW), keep(474,926,81,15),
    arch(center-width/2,TOP,width,HIGH,"#f8e5b7"),
    K.door(527,HIGH-119,60,119,{open:true,style:"pointed"}),
    [606,880].map(x=>K.column(x,HIGH-135,12,135,"#d8b57e")),
    F.bed(782,HIGH,{scale:SCALE,canopy:true,sleeper:true,blanket:plum}),
    F.curtains(782,HIGH-25*SCALE,{w:28*SCALE,h:24*SCALE,swags:3,tint:plum}),
    emily(677,HIGH,"reach"),
    // The voice travels towards Emily before she touches the hand.
    [15,24,33].map(r => K.line(K.arc(736,HIGH-57,r,r,210,258,8),1.6,"wall")),
    slab(496,HIGH+20,width,MID-HIGH-20,"#77675d","cutaway"),
    K.column(511, HIGH+20, 12, MID-HIGH-20, stone),
    arch(722,HIGH+36,176,MID,"#b8ad97","pointed"),
    K.stairs(head,MID,turn-head,MID-HIGH,18,{flip:true,solid:false}),
    rails(turn,MID,head,HIGH),
    // II.X, 14445–14466. The discarded uniform and pikes at the turn.
    K.times(4, i => {
      const x = 741+i*8, y = MID-20+i*5;
      return [slab(x,y,104,3,bronze,"roof"), K.shape([[x+102,y-4],[x+124,y],[x+102,y+5]],"metal","#c8c4b1")];
    }),
    K.shape([[777,MID-2],[773,MID-20],[789,MID-31],[812,MID-29],[825,MID-41],
      [842,MID-30],[854,MID-4],[838,MID-1],[825,MID-16],[815,MID-1]],"interior","#4f6370"),
    slab(496,MID+20,width,LOW-MID-20,"#77675d","cutaway"),
    arch(503,MID+36,135,LOW,"#c9b39a","pointed"),
    K.door(525,LOW-115,57,115,{tint:"#53403e",style:"pointed"}),
    K.stairs(foot,LOW,turn-foot,LOW-MID,18,{solid:false}),
    rails(foot,LOW,turn,MID),
    // Stains mark the reading direction. Their number is illustrative.
    [4,6,8,13].map(i=>K.shape(K.ring(foot+(i-.5)*(turn-foot)/18,LOW-i*(LOW-MID)/18-1,5,2),"interior","#932f2c")),
    [3,8,9,14].map(i=>K.shape(K.ring(turn-(i-.5)*(turn-head)/18,MID-i*(MID-HIGH)/18-1,5,2),"interior","#932f2c")),
    F.person(838,LOW,{scale:SCALE,pose:"stand",dress:"gown",tint:"#4d686c",hat:"bonnet",flip:true}),
  ];
}

function portal() {
  const left = 986, right = 1334, ceiling = 299;
  const chair = 1125, couch = 1266;
  return [
    flank(995,200,LOW), flank(1325,200,LOW), keep(968,1352,243,13),
    // The grate, bare oak, chair and hanging iron ring in III.I.
    slab(left,ceiling,right-left,SIDE-ceiling,"#826856","cutaway"),
    K.times(12,i => slab(left+29*i+1,ceiling+1,27,SIDE-ceiling-1,i%2 ? "#a98463" : "#b18f70")),
    K.window(1003,364,43,88,{tint:dark}),
    K.times(4,i => K.line([[1009+10*i,402],[1009+10*i,452]],1.5)),
    K.door(1054,SIDE-115,42,115,{tint:"#544038"}),
    K.times(11, i => K.line(K.arc(chair,ceiling+4+8*i,i%2 ? 1 : 3,5,0,360,10),1.7)),
    K.line(K.arc(chair,ceiling+101,14,14,0,360,16),3.1),
    F.chair(chair,SIDE,{scale:SCALE,tint:dark}), slab(chair-18,SIDE-4,40,4,dark,"metal"),
    slab(chair-16,SIDE-44,38,4,dark,"metal"),
    K.line(K.arc(chair+17,SIDE-48,5,5,0,360,12),2),
    slab(couch-65,ceiling,131,SIDE-ceiling,"#56444a","roof"),
    F.curtains(couch,ceiling,{w:132,h:SIDE-ceiling,tint:"#442d40",swags:3}),
    slab(couch-53,SIDE-21,106,16,"#923f3b","roof"),
    K.shape(K.ring(couch-39,SIDE-30,7.5,8,12),"interior","#d7c9ba"),
    K.shape(K.smooth([[couch-35,SIDE-22],[couch-29,SIDE-37],[couch-10,SIDE-41],
      [couch+28,SIDE-34],[couch+43,SIDE-37],[couch+46,SIDE-22]],6),"interior","#d1bfb3"),
    K.line([[couch-25,SIDE-33],[couch-7,SIDE-27],[couch+11,SIDE-28]],1.2),
    emily(1176,SIDE,"hold",false,"lantern"),
    // The postern leads to one of the towers beside the portcullis.
    slab(left,SIDE+21,172,LOW-SIDE-21,"#635350","cutaway"),
    K.stairs(1007,LOW,137,LOW-SIDE-32,20,{solid:false}),
    slab(1076,SIDE,76,32,"#635350","cutaway"),
    K.stairs(1076,SIDE+32,68,32,4,{flip:true}),
    F.person(1028,LOW-2*(LOW-SIDE)/22,{scale:SCALE,pose:"hold",dress:"cloak",hat:"cap",hold:"torch",tint:dark}),
    arch(1177,SIDE+47,152,LOW,dark,"pointed"),
    K.times(8, i => {
      const x = 1187 + i*19, y = SIDE+55+Math.abs(i-3.5)**2*4.4;
      return K.shape([[x,y],[x+6,y],[x+6,LOW-83],[x+3,LOW-70],[x,LOW-83]],"metal","#8e8282");
    }),
    [LOW-124,LOW-90].map(y=>slab(1178,y,149,6,"#877a6c","metal")),
  ];
}

function plinth() {
  return [238,700,1160].map(x=>[
    slab(x-208,850,416,86,cream),
    K.line([...K.box(x-204,854,408,78),[x-204,854]],0.6),
    [-1,1].map(sign=>K.shape(K.ring(x+sign*185,892,4,4,8),"metal",gold)),
  ]);
}

const spot = (x, y, dy, major = false, dx = 0) => ({
  at: [x,y], offset: [dx,dy], kind: "illustrated", major,
});
const places = {
  settlements: {
    "West chamber": spot(118,SIDE-14,-128,true,8),
    "Black veil": spot(286,SIDE-14,33,true),
    "Private stair": spot(332,738,51),
    "Hearth": spot(238,738,51),
    "Emily’s bed": spot(148,738,51),
    "Rampart door": spot(553,LOW-12,-120),
    "Halfway room": spot(816,MID-12,-117),
    "Upper door": spot(557,HIGH-12,-121),
    "Aunt’s bedside": spot(736,HIGH-12,28,true),
    "Postern": spot(1007,LOW-12,0,false,69),
    "Portal chamber": spot(1076,SIDE-12,-188,true),
    "Iron chair": spot(1125,SIDE-12,-83),
    "Dark curtain": spot(1252,SIDE-12,35,true),
  },
  titles: {
    "The east turret": [700,44,0,22,"polity"],
    "“I do live”": [714,181,0,33,"chamber"],
    "The portal": [1161,217,0,20,"polity"],
    "The double chamber": [238,579,0,16,"chamber"],
    "Stains on the steps": [579,492,0,15,"chamber"],
    "Annette waits": [835,698,0,15,"chamber"],
    "Barnardine": [1043,672,0,14,"chamber"],
    "II · VI    The frame": [238,884,0,16,"polity"],
    "Emily lets the silk fall.": [238,915,0,19,"chamber"],
    "III · III    The answer": [700,884,0,16,"polity"],
    "Her aunt speaks from the bed.": [700,915,0,19,"chamber"],
    "III · I    The couch": [1160,884,0,16,"polity"],
    "Whose body lies here?": [1160,915,0,19,"chamber"],
  },
  details: {
    "Bolts on the far side": { at: [361,668], offset:[0,-13], minZoom:2.1 },
    "A uniform over pikes": { at:[814,MID-39], offset:[0,-13], minZoom:1.8 },
    "Ring and chain": { at:[1125,403], offset:[0,18], minZoom:1.9 },
    "Grated casement": { at:[1024,396], offset:[0,-12], minZoom:2.1 },
    "The portcullis": { at:[1249,680], offset:[0,8], minZoom:1.8 },
  },
  regions: {
    "The west chamber and the private stair": [25,182,429,660],
    "Two climbs of the east turret": [451,32,498,808],
    "The portal and its chamber": [949,185,420,655],
  },
};
const levels = {
  label: "The east turret",
  description: "II.X and III.III · The winding stair opens into a room halfway up and ends at a second door. Only the order of the landings is fixed.",
  levels: [
    { level: 2, code:"III.III", name:"Bed curtains", xLeft:496,xRight:904,yTop:TOP,yBottom:HIGH },
    { level: 1, code:"II.X", name:"Uniform and pikes", xLeft:722,xRight:898,yTop:HIGH+36,yBottom:MID },
    { level: 0, code:"II.X", name:"Rampart", xLeft:503,xRight:638,yTop:MID+36,yBottom:LOW },
  ],
};

function visit(id, place, label, locator, note, target) {
  return {
    id, place, label, ...cite(locator), note,
    ...(target && { links: [{ label:"Follow the testimony", hash:"#udolpho-testimony?item="+target }] }),
  };
}
const search = [
  visit("emily/west","West chamber","A second look","II.VI · 11031–11046",
    "Emily returns alone through the suite. The previous night, Annette had carried off the light before Emily could see under the silk (II.V · 10297–10320).","light"),
  visit("emily/veil","Black veil","The frame deceives","II.VI · 11044–11050",
    "She lifts the silk and lets it fall at once. Radcliffe tells us only that Emily expected a picture and saw something else. She faints.","lift"),
  visit("emily/foot","Rampart door","A draught","II.X · 14407–14424",
    "Looking for her aunt, Emily tries the door opposite the stairs. Wind from the east rampart almost puts out her lamp. She shuts the door and starts up."),
  visit("emily/uniform","Halfway room","A bundle on the floor","II.X · 14432–14466",
    "Emily reaches for what she fears may be her aunt’s remains. She has picked up a soldier’s uniform. Pikes lie underneath it. On the next flight the bloodstains continue."),
  visit("emily/silence","Upper door","No answer","II.X · 14468–14479",
    "The door at the top is fastened. No one answers when Emily calls. She takes the blood on the stairs for her aunt’s.","silence"),
  visit("emily/postern","Postern","Barnardine’s promise","III.I · 15473–15516",
    "After crossing the court, Emily follows Barnardine through the postern and up a spiral stair. He claims her aunt lies higher in this tower.","promise"),
  visit("emily/locked","Portal chamber","A door shuts","III.I · 15516–15549",
    "Barnardine lets Emily in, gives her a lamp and shuts the door. She hears his steps descending. When she tries the door she finds it fastened."),
  visit("emily/ring","Iron chair","A possible victim","III.I · 15566–15591",
    "A chain and ring hang over the fixed chair. Emily imagines her aunt a victim of torture and recoils from the seat she almost took."),
  visit("emily/curtain","Dark curtain","A body on a couch","III.I · 15593–15604",
    "The memory of lifting the silk checks Emily twice. Then, expecting to see her aunt, she pulls this other curtain aside. She sees a corpse with wounds on the face.","couch"),
  visit("emily/again","Rampart door","Back at the foot","III.III · 16265–16286",
    "Emily means to take leave of her aunt’s body. Annette refuses to climb with her. Emily pauses at the familiar trail of blood and continues alone."),
  visit("emily/opens","Upper door","This time it opens","III.III · 16288–16295",
    "The door that defeated her on the first climb yields at once. Emily hears a voice twice before she draws the bed curtains."),
  visit("emily/voice","Aunt’s bedside","Madame Montoni speaks","III.III · 16295–16317",
    "Emily recognises the wasted face and touches a cold hand. Her aunt answers her plea to speak. The corpse at the portal must be someone else. The west chamber still keeps its secret.","voice"),
];
const intrusion = [
  visit("morano/bolts","Private stair","Two bolts outside","II.V · 10416–10431 and II.VI · 11574–11593",
    "Emily could only brace this door with a chair. Now she hears what sounds like rusty bolts sliding. The door opens slowly and a dim shape enters."),
  visit("morano/lamp","Hearth","The lamp","II.VI · 11593–11607",
    "Light at the hearth reveals a human figure. The stranger approaches the bed, retreats to the hearth and takes up the lamp."),
  visit("morano/bed","Emily’s bed","Recognition","II.VI · 11605–11611",
    "As the stranger returns with the lamp, the dog springs at him. Emily at last recognises Count Morano."),
];
function route(name, time, note, visits) {
  return {name, time, note, major:true, refs:[0], stops:visits.map(v=>v.place), visits};
}
const travel = (from, to, via) => ({ from, to, via, mode:"land", directed:true });
const cut = (from, to, why) => ({ from, to, directed:true, break:why });
const lower = [[592,LOW-12],[748,MID-12]];
const upper = [[757,MID-12],[557,HIGH-23]];
const elevation = {
  ...common, id:"udolpho", name:"Veil and curtains", layout:"dense",
  note: "The centre unfolds the east turret stair. Emily climbs it in II.X and again in III.III. Her aunt’s reply rules out one identity for the body at the portal. What lies under the black silk waits until IV.XVII. The wings compare separate scenes. Their relative heights, distances, stonework, sky and costumes are imagined. At left, Radcliffe places both rooms off one corridor (II.V, lines 10368–10374). Their arrangement here serves the comparison. The portal towers and pointed arch follow II.V, lines 10034–10049.",
  geography:{ chart:"elevation", horizon:LOW, cartouche:[235,74], scale:{label:"Separate scenes · no common scale"}, allEstimated:true, levels:"levels.json" },
  scene:K.group(backdrop(),west(),portal(),east(),plinth()), places,
  passages:[
    travel("West chamber","Black veil",[[200,SIDE-14]]),
    cut("Black veil","Rampart door","II.VI to II.X · Emily’s search for Madame Montoni takes her to another stair."),
    travel("Rampart door","Halfway room",lower),
    travel("Halfway room","Upper door",upper),
    cut("Upper door","Postern","II.X to III.I · Barnardine later leads Emily across the court to the portal."),
    travel("Postern","Portal chamber",[[1144,SIDE+20],[1076,SIDE-12]]),
    travel("Portal chamber","Iron chair",[[1096,SIDE-12]]),
    travel("Iron chair","Dark curtain",[[1184,SIDE-12]]),
    cut("Dark curtain","Rampart door","III.I to III.III · Emily returns to the east turret with permission to visit her aunt."),
    travel("Rampart door","Upper door",[...lower,...upper]),
    travel("Upper door","Aunt’s bedside",[[658,HIGH-12]]),
    travel("Private stair","Hearth",[[286,738]]),
    travel("Hearth","Emily’s bed",[[196,738]]),
  ],
  books:[{ title, sources, limits:"Selected visits to Udolpho in Volumes II and III. The stair in Emily’s room is distinct from both the turret stair and the portal stair. Lines count from the header in Project Gutenberg 3268.",
    routes:[
      route("Emily","II.VI to III.III","Follow the two climbs of the east turret. Barnardine leads Emily to the portal between them. The last curtains she moves belong to her aunt’s bed.",search),
      route("Count Morano","II.VI · 11574–11611","Only someone on the stair can bolt the door. Follow the lamp from the hearth to Emily’s bed on his final approach.",intrusion),
    ]}],
};

// The two objects and the answer that changes only one identification.
// Order is disclosure to the reader, including the late account of a
// suspicion formed much earlier. The two guesses never become forgeries.
const questions = [
  ["west","The west chamber","What fills the frame?","veil","Black silk","Veil over a recess","II.VI · 11031–11050",
    "A frame among paintings suggests another picture. Emily gets one look at what the silk conceals."],
  ["east","The east turret","Who answers?","bed","Upper chamber","Door and bed curtains","III.III · 16288–16317",
    "On her first climb Emily calls in vain (II.X · 14474–14479). On the second she hears a voice."],
  ["gate","The portal","Whose body?","curtain","Dark curtain","Recess and couch","III.I · 15593–15604",
    "A second hanging runs the height of a different room. The sight of wounds cannot identify the dead."],
];
const witnesses = [
  ["annette","Annette","Carries the light","II.V · 10309–10320","She takes the light away when Emily asks her to hold it."],
  ["barnardine","Barnardine","Leads Emily","III.I · 15499–15543","He claims Madame Montoni is upstairs and leaves Emily below."],
  ["emily","Emily","Looks and listens","III.I · 15593–15604","She recognises the danger of looking a second time, yet draws the curtain."],
  ["aunt","Madame Montoni","Answers her niece","III.III · 16306–16317","Her answer disposes of a mistaken identification."],
  ["narrator","Narrator","Returns to each room","IV.XVII · 29461–29512","The account of the first sight comes last."],
].map(([id,name,role,locator,note]) => ({ id, name, role, note, ...cite(locator) }));

const actions = [
  ["light","veil","Annette","act","II.V · 10309–10320","Annette walks away with the light before Emily can lift the silk."],
  ["lift","veil","Emily","act","II.VI · 11043–11050","Emily lifts the veil. The frame holds something other than a picture."],
  ["silence","bed","Emily","act","II.X · 14465–14479","Emily calls at the fastened door. No one answers."],
  ["fear","bed","Emily","act","II.X · 14474–14479","Emily takes the blood for her aunt’s and cries out that she has been murdered.","inferred"],
  ["promise","curtain","Barnardine","report","III.I · 15499–15525","Barnardine says her aunt lies upstairs. He asks Emily to wait below.","disputed"],
  ["guess","curtain","Emily","act","III.I · 15593–15598","Emily thinks the curtain conceals her murdered aunt.","inferred"],
  ["couch","curtain","Emily","act","III.I · 15598–15604","She draws the curtain and sees a wounded face on a low couch."],
  ["hearing","bed","Emily","hear","III.III · 16288–16304","A voice speaks twice. Emily parts the bed curtains and takes her aunt’s hand."],
  ["voice","bed","Madame Montoni","report","III.III · 16306–16317","Madame Montoni answers Emily. The body at the portal cannot be hers."],
  ["sleep","bed","Narrator","report","III.III · 16338–16349","A wounded bearer left the blood. Madame Montoni slept through Emily’s call."],
  ["man","curtain","Narrator","report","III.III · 16349–16357","The man on the couch died of wounds sustained in the affray."],
  ["wax","veil","Narrator","report","IV.XVII · 29461–29476","The figure in the recess was made of wax."],
  ["will","veil","Narrator","report","IV.XVII · 29478–29493","An ancestor’s penance became a condition in his will. His heirs must keep the image."],
  ["suspicion","veil","Narrator","report","IV.XVII · 29495–29512","Emily had taken the figure for Laurentini’s body and blamed Montoni."],
].map(([id,carrier,actor,kind,locator,claim,evidence="primary"],i) => ({
  id, order:i+1, carrier, actor, kind, ...cite(locator), claim, note:claim, evidence,
  ...(evidence !== "primary" && { transmission:"hearsay" }),
}));

const testimony = {
  ...common, id:"udolpho-testimony", name:"What the voice settles",
  note:"Follow one covering or one person. The numbers follow Radcliffe’s order of disclosure. Broken lines mark conjectures and a doubtful report. At the bedside Emily can reject one guess before the narrator explains how the man died. The last step returns to an earlier suspicion in the west chamber.",
  geography:{
    chart:"diagram", archetype:"testimony", kicker:"Ann Radcliffe · The Mysteries of Udolpho",
    subtitle:"Two guesses, one answer in the turret",
    edition:"Project Gutenberg 3268 · Volumes II–IV",
    spec:{
      title:"What the voice settles", work:title,
      colophon:"Follow the numbers in reading order. The last step recalls an earlier suspicion.",
      propositions:questions.map(([id,key,label,,,,locator,summary]) =>
        ({ id, key, label, summary, note:summary, ...cite(locator), evidence:"primary" })),
      carriers:questions.map(([,contentKey,,id,label,medium,locator,note]) =>
        ({ id, contentKey, label, medium, note, ...cite(locator), evidence:"primary" })),
      actions, witnesses,
      attributions:[
        ["picture","veil","The missing picture","Emily","attested","II.VI · 11043–11050",
          "Emily’s glance rules out a painting. Radcliffe leaves the material unnamed."],
        ["stains","bed","Blood on the stair","Emily","conjecture","II.X · 14465–14479",
          "Emily sees stains. Whose blood it is, she can only guess."],
        ["body","curtain","A face with wounds","Emily","conjecture","III.I · 15593–15604",
          "She expects her aunt before she even moves the curtain."],
        ["reply","bed","A living voice","Madame Montoni","attested","III.III · 16306–16317",
          "Her answer rules out one identity. It tells us nothing about the silk."],
      ].map(([id,carrier,label,speaker,status,locator,note]) =>
        ({ id,carrier,label,speaker,status,note,...cite(locator) })),
    },
  },
  books:[{title,sources,routes:[],limits:"Selected passages in reading order. The voice belongs to Madame Montoni. The explanations of the two covered objects belong to the narrator. Lines count from the header of Project Gutenberg 3268."}],
};

for (const sheet of [elevation, testimony]) {
  const out = path.join(__dirname, "../../data", sheet.id);
  if (sheet === elevation) writeJSON(path.join(out,"levels.json"), levels);
  const {bytes,limit} = writeSheet(out,sheet);
  console.log(sheet.id, bytes, "bytes of", limit);
}
