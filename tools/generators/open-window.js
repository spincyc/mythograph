// node tools/generators/open-window.js [data/<sheet-id>]
// Saki, The Open Window. Page breaks checked against the John Lane printing
// (Internet Archive, beastssuperbeast00sakirich, PDF leaves 64–69).
const fs = require("node:fs");
const path = require("node:path");
const K = require("../kit/shapes");
const F = require("../kit/figures");
const { writeSheet, writeJSON, weigh } = require("../kit/write");
const plate = require("../../data/plates/stories.json")["the-open-window"];

const companion = "open-window", title = "The Open Window";
const sources = [plate.sources[0][1]];
const pages = [
  [1256,1274,"A niece of fifteen and a sister’s proposed remedy for isolation"],
  [1274,1303,"The letter, the rectory, the two dates and the view onto the lawn"],
  [1305,1324,"The caller’s objection and Vera’s account of the bog, coat and song"],
  [1326,1351,"The shudder, Mrs Sappleton’s entrance, the carpets and the anniversary"],
  [1351,1376,"The doctors, the turn in the chair, the approaching party and the refrain"],
  [1376,1395,"The cyclist, the man entering by the window, the grave and the narrator’s verdict"]
];
// Book visits use the continuous text. Each sheet also has a concordance
// to the print pages. Three lines of Price’s transcription straddle pages.
const references = [...sources, ...pages.map(([a,b,episode],i) =>
  "Saki, “The Open Window”, Beasts and Super-Beasts (John Lane, 1914), p. " + (50+i) +
  " · " + episode + " · PG 269, ll. " + a + "–" + b)];
const limits = "Lines count from the start of David Price’s text of Beasts and Super-Beasts, including blank lines. The story runs from 1256 to 1395. Vera alone supplies the bog and the grave by the Ganges. The narrator leaves the singer and the man in the white coat unnamed.";
const common = { companion, title, author: "Saki (H. H. Munro)", category: "Literary & historical", sources, preview: [0, 0, 1400, 960] };
const source = (lines, note) => ({ locator: (lines.includes("–") ? "ll. " : "l. ") + lines, refs: [0], note });
const book = routes => ({ title, sources, limits, routes });
const label = (x, y, size, kind = "chamber") => ({ at: [x, y], size, kind });
const rect = (x, y, w, h, tint, kind = "interior", hatch) => K.shape(K.box(x, y, w, h), kind, tint, hatch);
const wood = "#704330", oak = "#a5714c", cream = "#f9efd9", brass = "#d6a452";
const green = "#395e58", red = "#9d362d", blue = "#52627a", dark = "#4e3325", sand = "#edcf99";
const floor = 565, shift = 49, drive = 873;
const room = "Receiving room", door = "Hall door", gravel = "Gravel drive", gate = "Front gate";
const lawn = "Lawn", opening = "French window", road = "Road", hedge = "Hedge";

function spaniel(x, y, scale) {
  // Loose ears, a low head and a long feathered tail. The lawn dog faces left.
  const fur = (points, tint, kind = "roof") => K.shape(K.smooth(points, 3, true), kind, tint);
  const leg = (x, skew, color) => K.shape([[x,-16],[x+skew,-5],[x+skew-4,-2],[x+skew-3,0],
    [x+skew+3,0],[x+skew+4,-5],[x+6,-17]], "roof", color);
  return K.place(K.group(
    leg(-13, -4, wood), leg(5, 6, wood),
    fur([[13,-23],[24,-22],[31,-18],[38,-17],[34,-14],[29,-14],[22,-18],[14,-18]], oak),
    fur([[-21,-25],[-6,-24],[11,-25],[18,-22],[18,-15],[11,-10],[0,-13],[-12,-11],[-18,-13]], "#985027"),
    leg(-16, 2, "#985027"), leg(11, -3, "#985027"),
    fur([[-29,-25],[-25,-30],[-19,-29],[-15,-23],[-18,-17],[-24,-16],[-31,-15],[-35,-20],[-30,-21]], "#b36736"),
    fur([[-22,-26],[-16,-27],[-12,-21],[-12,-13],[-16,-9],[-21,-11],[-22,-18]], wood, "metal"),
    K.shape(K.ring(-34, -20, 2.5, 1.7), "metal", "#30241c"),
    K.shape(K.ring(-26, -23, 1.1), "metal", "#30241c"),
    K.line([[-32,-17],[-28,-18],[-25,-17]], 0.65),
    K.times(3, i => K.line([[-20 + i*2,-22],[-19 + i*2,-17],[-19 + i*2,-14]], 0.42))
  ), x, y, { scale });
}

// A working section of the room appears three times. Its small views keep
// the chair, carpet and paired leaves fixed as the company changes.
function panel(x,y,w,h) {
  const inset = 5;
  return K.group(
    rect(x,y,w,h,wood,"roof"), rect(x+2,y+2,w-4,h-4,"#ce9965"),
    rect(x+inset,y+inset,w-10,h-10,oak,"masonry"),
    K.shape([[x+2,y+2],[x+w-2,y+2],[x+w-5,y+5],[x+5,y+5],[x+5,y+h-5],[x+2,y+h-2]],"roof",wood)
  );
}

function dado(x,y,w,h,count) {
  const pitch = w/count;
  return K.group(
    rect(x,y,w,h,oak,"roof"), rect(x,y-6,w,7,wood,"roof"), rect(x,y+2,w,3,brass),
    K.times(count, i => panel(x+4+i*pitch,y+11,pitch-8,h-21)),
    rect(x,y+h-8,w,8,wood,"roof")
  );
}

function chair(x,y,s) {
  // The same high back identifies Framton’s seat opposite the window even
  // when it is unoccupied. The turned legs show underneath the seat.
  const leg = (x,step) => K.shape([
    [x-3,-20],[x+3,-20],[x+3,-17],[x+1.8,-16],[x+2.4,-13],[x+1.5,-10],
    [x+step+1,-4],[x+step+2,-2],[x+step+2,0],[x+step-2,0],[x+step-2,-2],
    [x+step-1,-4],[x-1.5,-10],[x-2.4,-13],[x-1.8,-16],[x-3,-17]
  ],"roof",wood);
  return K.place(K.group(
    leg(-8,-2),leg(10,3),
    rect(-12,-24,27,5,dark,"roof"),
    K.shape(K.smooth([[-13,-26],[-7,-28],[11,-27],[15,-26],[14,-23],[-10,-23]],3,true),"interior","#8d493d"),
    K.shape([[-11,-23],[-15,-57],[-12,-60],[-9,-56],[-7,-23]],"roof",wood),
    K.shape([[-11,-54],[-6,-53],[-5,-29],[-9,-28]],"interior","#8d493d"),
    K.shape(K.ring(-13,-58,2.7),"metal",brass),
    K.stroke([[-9,-9],[1,-9],[11,-9]],"roof",dark)
  ),x,y,{scale:s*.16});
}

function carpet(x,y,w) {
  // A continuous red runner ends inside the threshold. Its brass-coloured
  // edging makes the border distinct from the path across the sill.
  const n = Math.floor(w/25), step = (w-14)/n;
  return K.group(
    rect(x,y-3,w,15,red,"roof"),rect(x+3,y-2,w-6,2,sand),rect(x+3,y+9,w-6,2,sand),
    K.times(n,i => {
      const l = x+7+step*i;
      return K.shape([[l,4+y],[l+step*.27,3+y],[l+step*.5,y],[l+step*.73,y+3],
        [l+step,y+4],[l+step*.73,y+5],[l+step*.5,y+8],[l+step*.27,y+5]],"interior",brass);
    })
  );
}

function livery(x,y,s,role,pose,flip=false) {
  const woman = role==="aunt" || role==="niece";
  const tint = { aunt:green, niece:red, guest:blue }[role];
  const height = role==="niece" ? s*.93 : s;
  const dy = pose==="sit" ? 21 : 0;
  return K.place(K.group(
    F.person(0,0,{scale:height,pose,dress:woman?"gown":"coat",hat:role==="niece"?"long":undefined,tint}),
    K.place(K.group(
      // The neckline and eye stay visible when the room is reduced.
      K.shape([[-4,-82],[4,-82],[6,-80],[3,-76],[0,-79],[-3,-76]],"interior",cream),
      K.line([[3,-93],[5,-93]],1.4),
      woman && [
        K.shape([[-6,-58],[6,-58],[6,-55],[-6,-55]],"roof",K.shade(tint,.65)),
        K.shape(K.ring(0,-76,1.9,1.4,8),"metal",brass),
      ]
    ),(dy?-2.5:0)*height*.16,dy*height*.16,{scale:height*.16})
  ),x,y,{flip});
}

// Both casements turn out of the central opening. The posts have stops,
// hinges and paired handles. Angles, colours and the pane count are scenic.
function hinge(w,h,t) {
  const a = t*h-h, scale = w/75;
  return K.place(K.group(
    rect(-2,-9,4,19,brass,"metal"),
    K.shape([[-2,-5],[-7,-4],[-11,0],[-7,4],[-2,5]],"metal","#b27c3c"),
    K.shape([[2,-5],[6,-3],[8,0],[6,3],[2,5]],"metal","#ad7535"),
    K.shape(K.ring(-6,0,1.05,1.05,6),"metal",wood),
    K.shape(K.ring(0,-9,2.25,1.7,8),"metal",sand),
    K.shape(K.ring(0,10,2.25,1.7,8),"metal",oak)
  ),0,a,{scale});
}

function leaf(x,y,h,w,flip,rows) {
  const post = (u,v) => [-w*u, h*(v-1)+w*u*(.39*v-.23)];
  const pane = (a,b,c,d,tint,kind="roof") => K.shape([post(a,b),post(c,b),post(c,d),post(a,d)],kind,tint);
  const pitch = .92/rows;
  return K.place(K.group(
    pane(0,0,1,1,wood),pane(.035,.012,.97,.99,sand,"masonry"),
    K.times(2,col => K.times(rows,row => {
      const u = .09+col*.43, v = .04+row*pitch;
      return [
        pane(u,v,u+.37,v+pitch*.91,"#adc7bf","glass"),
        K.stroke([post(u+.07,v+pitch*.64),post(u+.25,v+pitch*.25)],"metal",cream),
        K.stroke([post(u+.01,v+pitch*.91),post(u+.37,v+pitch*.91),post(u+.37,v)],"roof",oak)
      ];
    })),
    [.10,.52,.88].map(v=>hinge(w,h,v)),
    K.shape(K.ring(-.932*w,-.47*h,.04*w,.027*h,10),"metal",brass),
    K.line([[-.93*w,-.47*h],[-.79*w,-.48*h]],Math.max(1,w/38))
  ),x,y,{flip});
}

function vista(x,y,w,h,shade) {
  const ridge = (v,tint,seed) => {
    const rng = K.dice(seed);
    const points = K.times(9,i=>[x+i*w/8,y-h*(v+rng(-.061,.061))]);
    return K.shape([...K.rough(points,{levels:2,amp:h*.027,seed,closed:false}),[x+w,y],[x,y]],"interior",tint);
  };
  return K.group(
    rect(x,y-h,w,h,shade?"#95adbb":"#d6d7bc","glass"),
    ridge(.565,shade?"#738683":"#839989",1315),
    ridge(.48,shade?"#436155":"#657953",1326),
    ridge(.424,shade?"#a7a868":"#b0b076",1370)
  );
}

function windowFrame(x,y,w,h,leafWidth,shade=true) {
  const reveal = (border,extra,tint) => K.group(
    rect(x-border,y-h-extra,w+2*border,extra,tint,"roof"),
    rect(x-border,y-h,border,h,tint,"roof"),rect(x+w,y-h,border,h,tint,"roof")
  );
  return K.group(reveal(13,14,wood),reveal(9,9,oak),reveal(4,4,dark),
    vista(x,y,w,h,shade),
    leaf(x,y,h,leafWidth,false,h>180?5:4),leaf(x+w,y,h,leafWidth,true,h>180?5:4),
    rect(x-3,y-2,w+6,6,sand,"masonry"),rect(x-2,y+4,w+4,3,oak,"roof")
  );
}

function smallRoom(left,y,after) {
  const width = 420, sill = left+269;
  const cy = y-4;
  return K.group(
    rect(left,y-155,width,156,sand,"cutaway"),
    rect(left-3,y-162,width+6,9,wood,"roof"),
    rect(left,y-153,width,4,brass,"metal"),
    dado(left,y-57,251,57,5),
    rect(left-3,y,width+6,13,wood,"roof"),carpet(left+12,y,218),
    windowFrame(sill,y,110,120,34,after),
    chair(left+107,cy,6.6),
    after ? [
      livery(left+44,cy,6.9,"aunt","hold"),
      livery(left+186,cy,6.5,"niece","stand"),
      returningMan(left+310,cy,.65,true,green)
    ] : [
      livery(left+107,cy,6.6,"guest","sit"),
      livery(left+193,cy,6.5,"niece","point")
    ]
  );
}

function introduction() {
  // The envelope is an emblem of the introduction. Its delivery to the
  // hostess is never staged, nor is the sister placed inside this room.
  const letter = K.group(
    rect(-56,-28,112,56,"#f4dcab"),
    K.shape([[-56,-28],[1,7],[56,-28],[56,28],[-56,28]],"interior","#dfc492"),
    K.shape([[-56,28],[-3,-6],[2,-6],[56,28]],"interior","#fbf0cf"),
    K.shape([[-56,-28],[56,-28],[4,5],[-4,5]],"interior","#f6e5bb"),
    K.shape(K.ring(0,2,8,7,12),"roof",red),
    K.line([[-4,3],[-1,-2],[1,5],[4,1]],.9)
  );
  return K.group(
    rect(32,27,314,204,"#ecdbb8"),
    K.place(letter,188,184,{turn:-8}),
    smallRoom(373,218,false)
  );
}

function storyFrame(x,y,w,h) {
  // A double red frame is reserved for scenes told by Vera.
  return K.group(rect(x,y,w,h,red,"roof"),rect(x+3,y+3,w-6,h-6,cream),
    rect(x+7,y+7,w-14,h-14,"#efdfbc"),rect(x+8,y+9,w-16,28,"#e9cf99"));
}

function bogScene() {
  const reed = (x,y,s) => K.place(K.group(
    K.shape([[-1,0],[-9,-17],[-10,-26],[-6,-18],[0,-5],[2,-21],[1,-32],[5,-20],[2,-2],
      [12,-15],[17,-17],[6,-6],[4,0]],"roof","#65663b"),
    K.stroke([[-1,0],[-3,-19],[-6,-38]],"roof",green),
    K.shape(K.ring(-6,-37,2,6,8),"roof","#825535")
  ),x,y,{scale:s});
  const footprint = (points,tint) => K.shape(K.smooth(points,8,true),"interior",tint);
  function party(x,s,color,coat) {
    return K.place(K.group(
      F.person(0,0,{scale:7,pose:"walk",hat:"brim",tint:color}),
      coat && [
        K.shape([[16,-73],[23,-76],[29,-72],[36,-38],[38,-22],[29,-20],
          [25,-35],[22,-26],[13,-28],[17,-51],[12,-64]],"interior","#fffdf2"),
        K.line([[22,-68],[22,-51],[25,-35]],1), K.line([[25,-67],[30,-47],[32,-29]],1),
        K.shape(K.ring(28,-65,3.3,3.1,8),"interior","#ebd5b1")
      ]
    ),x,196,{scale:s});
  }
  return K.group(
    storyFrame(815,27,553,204),
    rect(824,65,535,157,"#dac8a5"),
    K.shape([[824,151],...K.rough([[887,144],[946,150],[1094,129],[1160,142],[1278,128],[1359,136]],
      {seed:1311,levels:3,amp:10,closed:false}),[1359,222],[824,222]],"roof","#939460"),
    K.shape([[824,164],[950,159],[1088,166],[1161,156],[1242,166],[1359,149],[1359,222],[824,222]],"interior","#b4a367"),
    // Water and cut turf show what Vera says gave way in the wet summer.
    footprint([[1131,201],[1153,177],[1222,169],[1230,159],[1314,161],[1327,172],[1349,183],
      [1334,211],[1290,215],[1261,202],[1193,212]],"#726b48"),
    footprint([[1146,196],[1177,178],[1244,173],[1258,163],[1281,168],[1324,169],
      [1344,183],[1319,206],[1285,209],[1252,196],[1207,206]],"#708f88"),
    [[1178,189,50],[1236,182,27],[1274,188,52],[1295,200,16],[1192,196,19]].map(([x,y,w]) =>
      K.line([[x,y],[x+w*.5,y-1],[x+w,y]],.85)),
    [[1139,190,.84],[1155,176,.93],[1206,176,.78],[1251,161,.68],[1312,162,.93],
      [1340,175,.85],[1167,213,.94],[1263,211,.61],[1329,215,1]].map(a=>reed(...a)),
    // Only the coat over an arm belongs in the departure inset.
    rect(837,82,44,122,dark,"roof"),rect(847,87,34,116,"#78654c","interior"),
    rect(832,77,54,7,oak,"masonry"),leaf(844,203,115,30,true,4),
    party(922,.91,"#65523a",false),party(994,.92,"#675e45",false),party(1067,1,"#4d6351",true),
    K.place(spaniel(0,0,1.13),891,212,{flip:true})
  );
}

function packDog(x,y,s,flip,low) {
  const coat = low ? "#6f4631" : "#594536";
  const foot = (points,tint) => K.shape(K.ribbon(points,5.5,2.6),"roof",tint);
  // Sharply pricked ears and an arched back separate the snarling pack
  // from the brown spaniel. The foremost pair look into the cut.
  const muzzle = K.group(
    K.shape([[-6,-2],[-3,-13],[0,-6],[5,-2],[13,0],[14,2],[5,4],[1,6],[-6,4]],"roof",coat),
    K.shape([[-4,-1],[-9,-12],[-10,-6],[-8,0]],"roof",dark),
    K.shape([[3,3],[12,5],[10,7],[3,7],[-1,6]],"roof",coat),
    K.shape([[6,3],[9,3],[8,5]],"interior",cream),
    K.shape(K.ring(13,1,1.6,1.4,7),"metal",dark),
    K.shape(K.ring(3,0,1.2,.8,7),"metal",cream)
  );
  return K.place(K.group(
    foot([[-13,-19],[-8,-11],[-16,-3],[-15,-1],[-10,-1]],dark),
    foot([[10,-17],[14,-11],[19,-1],[24,-1]],dark),
    K.shape(K.smooth([[-14,-20],[-29,-23],[-35,-30],[-38,-38],[-33,-33],[-28,-28],[-13,-24]],4,true),"roof",coat),
    K.shape(K.smooth([[-19,-24],[-11,-25],[3,-25],[13,-29],[20,-28],[17,-17],
      [12,-13],[-3,-16],[-17,-13],[-22,-15]],4,true),"roof",coat),
    foot([[-19,-20],[-19,-13],[-25,-3],[-25,-1],[-19,-1]],coat),
    foot([[14,-17],[12,-8],[13,-1],[18,-1]],coat),
    K.place(muzzle,19,-25,{turn:low?38:8})
  ),x,y,{scale:s,flip});
}

function cemetery() {
  const earth = (y,tint,seed) => K.shape([
    ...K.rough([[1058,y],[1110,y-3],[1181,y+1],[1273,y+4],[1359,y]],
      {seed,levels:2,amp:6,closed:false}),[1359,875],[1058,875]
  ],"interior",tint);
  return K.group(
    storyFrame(1049,693,319,191),rect(1058,731,301,144,"#a09f9b","glass"),
    earth(793,"#9d8a57",1390),earth(804,"#906744",1391),earth(844,"#68533d",1392),
    K.shape([[1059,788],[1082,781],[1107,787],[1146,777],[1166,785],[1200,789],
      [1250,783],[1308,781],[1338,788],[1358,782],[1358,795],[1059,795]],"roof","#727440"),
    // A section below the dogs, kept inside the same red frame as the tale.
    K.shape([[1159,781],[1266,781],[1263,837],[1259,862],[1165,862],[1162,846]],"foundation","#3f3832","diagonal"),
    K.shape([[1162,781],[1263,781],[1263,794],[1162,794]],"interior","#a09f9b"),
    packDog(1089,789,.78,false,false),packDog(1140,791,1,false,true),
    packDog(1284,789,.96,true,true),packDog(1330,791,.71,true,false),
    F.person(1207,859,{scale:5.4,pose:"crouch",tint:blue}),
    K.shape([[1061,808],[1088,800],[1125,801],[1147,814],[1122,811],[1082,810]],"roof","#b48453"),
    K.shape([[1276,848],[1292,837],[1318,839],[1356,826],[1356,834],[1323,844]],"roof","#815835")
  );
}
function returningMan(x,y,s,coat,tint) {
  return K.place(K.group(
    F.person(0,0,{scale:10.25,dress:"coat",tint,hat:"brim",flip:true,pose:"walk"}),
    K.line([[-10,-152],[-8,-152]],1.5),
    // A gun under each arm. On the way in the mackintosh lies across
    // shoulders with a sleeve hanging behind, leaving the barrel visible.
    K.shape([[40,-122],[37,-109],[12,-106],[-15,-96],[-18,-102],[10,-114]],"roof",wood),
    K.shape(K.ribbon([[-16,-99],[-66,-81]],4),"metal",dark),
    K.shape(K.ring(-14,-100,4,3,8),"metal",brass),

    K.shape(K.ring(-37.7,-93.5,4.6,4.6,9),"interior","#ebd5b1"),
    coat && [
      K.shape([[-11,-134],[-25,-119],[-13,-104],[-8,-120],[7,-114],[18,-55],
        [33,-49],[42,-64],[24,-123],[13,-135]],"interior","#fffdf2"),
      K.shape([[-10,-135],[3,-130],[13,-136],[20,-128],[12,-125],[4,-121]],"interior",cream),
      K.line([[17,-122],[22,-95],[33,-56]],1.1),K.line([[8,-113],[16,-99],[18,-88]],1.1)
    ]
  ),x,y,{scale:s});
}

function hall() {
  // The hall-door and the room appear side by side to keep the whole
  // escape visible. No length or direction for an intervening hall is known.
  return K.group(
    rect(98,282,144,282,dark,"roof"),rect(104,288,131,277,oak,"masonry"),
    rect(119,299,101,266,"#4f4135","foundation","diagonal"),
    rect(88,271,162,13,wood,"roof"),rect(97,263,144,8,oak),rect(102,258,134,5,brass),
    [93,225].map(x=>[
      rect(x,285,15,278,wood,"roof"),rect(x+3,301,9,238,oak,"masonry"),
      rect(x-3,285,21,17,sand),rect(x-3,537,21,28,oak,"roof"),
      K.shape(K.ring(x+7,293,5,5,8),"metal",brass)
    ]),
    K.shape([[119,299],[77,292],[77,570],[119,565]],"masonry",oak),
    panel(82,306,32,108),panel(82,466,32,86),
    [319,428,523].map(y=>rect(114,y,7,17,"#a77339","metal")),
    K.shape(K.ring(91,438,6,12),"metal",brass),
    K.shape(K.ring(91,435,5),"metal",sand),
    K.line([[91,441],[91,445]],1.8)
  );
}

function atDusk() {
  const rng = K.dice(269);
  return K.place(K.group(
    rect(66,248,1294,317,"#e9cb99","cutaway"),
    rect(61,239,1305,12,wood,"roof"),rect(67,251,1292,6,brass,"metal"),
    dado(66,433,561,132,8),
    hall(),
    rect(64,floor,1298,17,wood,"roof"),
    windowFrame(698,floor,534,281,93),
    K.times(24,() => {
      const left = rng(717,1205), y = rng(469,549);
      return K.stroke([[left,y],[left+7,y-1],[left+12,y]],"metal",green);
    }),
    carpet(238,562,366),
    livery(301,559,10.25,"aunt","point"),chair(420,559,10.25),
    livery(420,559,10.25,"guest","sit"),livery(547,559,10.25,"niece","hold"),
    returningMan(790,558,1,false,wood),returningMan(915,558,1,true,green),
    returningMan(1040,558,1,false,"#505956"),spaniel(1149,558,1.82)
  ),0,shift);
}

function bicycle(x, y) {
  const wheel = dx => [
    K.line(K.arc(dx,-43,43,43,0,360,40), 4.2),
    K.line(K.arc(dx,-43,39,39,0,360,40), 1),
    K.times(12,i => {
      const a = i*Math.PI/6;
      return K.line([[dx,-43],[dx+39*Math.cos(a),-43+39*Math.sin(a)]],.75);
    }),
    K.shape(K.ring(dx,-43,4),"metal",brass)
  ];
  return K.place(K.group(wheel(-64),wheel(64),
    K.line([[-64,-43],[-30,-102],[-9,-43],[-64,-43],[-31,-96],[41,-96],[-9,-43]],4),
    K.line([[64,-43],[33,-119],[7,-119],[11,-130]],4),
    K.line([[-32,-110],[-28,-96]],4), K.line([[-45,-110],[-18,-110]],6),
    K.line(K.arc(-9,-43,12,12,0,360,18),2.5), K.line([[-19,-52],[3,-33]],2),
    F.person(-28,-110,{pose:"ride",turn:12,scale:10.2,tint:"#74453d",hat:"cap"})
  ), x, y, { flip:true, scale:.89 });
}

function gatePost(x) {
  return K.group(
    rect(x,758,17,115,oak,"masonry","brick"),
    rect(x-2,752,21,7,wood,"roof"),rect(x-3,863,23,10,dark,"roof"),
    rect(x-1,759,19,4,sand,"masonry"),rect(x-1,859,19,4,sand,"masonry"),
    K.shape([[x+13,763],[x+17,763],[x+17,859],[x+13,857]],"roof",wood),
    K.shape([[x-3,752],[x+2,749],[x+15,749],[x+20,752]],"roof",oak),
    K.shape(K.ring(x+8,743,7),"metal",brass),
    K.shape(K.arc(x+8,743,6,6,-70,110,7),"metal","#9b6d37"),
    rect(x+5,749,6,3,oak,"metal")
  );
}

function gateLeaf() {
  return K.group(
    K.times(4,i=>{
      const x = 244+10*i, y = 788-i*6;
      return [
        rect(x,y,6,drive-y,green,"roof"),
        K.shape([[x-2,y-4],[x+3,y-12],[x+8,y-4],[x+3,y]],"metal",green),
        K.shape([[x+3,y-10],[x+6,y-4],[x+3,y-1]],"metal",brass)
      ];
    }),
    [801,845].map(y=>[
      rect(241,y,43,5,wood,"roof"),rect(278,y-3,6,11,brass,"metal"),
      K.shape([[241,y],[276,y+1],[278,y+4],[261,y+4]],"metal",oak)
    ]),
    K.shape([[240,817],[249,819],[247,827],[240,825]],"metal",wood),
    K.line(K.arc(240,823,4,4,20,330,10),1.6),
    rect(358,823,6,10,dark,"metal"),
    K.shape([[354,823],[362,823],[362,827],[354,827]],"metal",brass)
  );
}

function flight() {
  const rng = K.dice(1380);
  return K.group(
    K.shape([[118,floor+shift],[214,floor+shift],[113,686],[109,763],[139,828],[199,drive],
      [572,drive],[572,drive+14],[131,drive+14],[62,852],[34,798],[34,711],[54,667]],
      "interior","#c4a57e","horizontal"),
    rect(302,drive,303,14,"#c2ae8e","masonry","diagonal"),
    K.times(18,() => {
      const left = rng(131,320), y = rng(drive+3,drive+11);
      return K.stroke([[left,y],[left+4,y-1],[left+8,y]],"metal",wood);
    }),
    gatePost(279),gatePost(358),gateLeaf(),
    K.place(K.group(
      F.person(0,0,{scale:10.9,pose:"run",tint:blue}),
      K.place(K.group(
        K.shape([[-14,3],[-11,25],[11,25],[14,3]],"roof",wood),
        K.shape(K.ring(0,3,25,4,18),"metal",wood)
      ),-31,-103,{turn:28}),
      K.line([[37,-146],[44,-134],[79,-14]],4)
    ),179,drive,{scale:.73}),
    K.shape([[386,drive],...K.rough([[385,813],[404,796],[420,802],[450,795],[465,814]],
      {levels:2,amp:6,closed:false}),[466,drive]],"roof","#788345","cross"),
    K.times(9,() => {
      const x = rng(390,451), y = rng(825,866), d = rng(-8,8);
      return [K.stroke([[x,y],[x+d,y-13]]),K.stroke([[x+d/2,y-6],[x+d/2+6,y-10]])];
    }),
    K.place(bicycle(0,0),534,drive,{scale:.66})
  );
}

function elevation() {
  const letter = "Introduction", visitor = "Framton", girl = "Vera", daylight = "Open at the visit";
  const leaving = "Departure", arm = "Coat over arm", moor = "Moor", bog = "Bog";
  const hostess = "Hostess", eyes = "Niece", coat = "White coat", guns = "Three guns", dog = "Spaniel";
  const reply = "Aunt", seat = "Empty seat", story = "Vera speaks", arrival = "Newcomer";
  const dogs = "Pack", grave = "Ganges graveyard";
  const anchors = {
    letter:[188,245], visitor:[480,245], girl:[566,245], daylight:[691,245],
    leaving:[867,245], arm:[1077,245], moor:[1172,245], bog:[1293,245],
    room:[420,644], door:[157,644], opening:[709,644], lawn:[1050,644],
    hostess:[301,644], eyes:[547,644], coat:[926,644], guns:[821,644], dog:[1150,644],
    gravel:[185,901], gate:[327,901], road:[534,901], hedge:[426,901],
    turn:[73,742], threshold:[867,637],
    reply:[653,901], seat:[723,901], story:[811,901], arrival:[923,901], dogs:[1106,901], grave:[1232,901]
  };
  const spot = at => ({ at, offset:[0,22], major:true });
  const places = {
    settlements: {
      [room]:spot(anchors.room), [door]:spot(anchors.door), [opening]:spot(anchors.opening),
      [lawn]:spot(anchors.lawn), [gravel]:spot(anchors.gravel), [gate]:spot(anchors.gate),
      [road]:spot(anchors.road), [hedge]:spot(anchors.hedge),
      [letter]:spot(anchors.letter), [visitor]:spot(anchors.visitor), [girl]:spot(anchors.girl), [daylight]:spot(anchors.daylight),
      [leaving]:spot(anchors.leaving), [arm]:spot(anchors.arm), [moor]:spot(anchors.moor), [bog]:spot(anchors.bog),
      [hostess]:spot(anchors.hostess), [eyes]:spot(anchors.eyes), [coat]:spot(anchors.coat), [guns]:spot(anchors.guns), [dog]:spot(anchors.dog),
      [reply]:spot(anchors.reply), [seat]:spot(anchors.seat), [story]:spot(anchors.story), [arrival]:spot(anchors.arrival),
      [dogs]:spot(anchors.dogs), [grave]:spot(anchors.grave)
    },
    titles: {
      "Before her aunt arrives":label(583,44,19),
      "Vera’s first tale  ·  Lost with the men":label(1090,57,20,"warning"),
      "Framton looks at Vera":label(415,354,23),
      "Then he turns":label(415,386,21),
      "A brown spaniel follows three men":label(966,381,24),
      "Framton runs for the gate":label(220,715,18),
      "A cyclist swerves":label(483,715,18),
      "Who ran away?":label(822,699,20),
      "Vera blames the spaniel":label(1208,723,18,"warning"),
    },
    details: {
      "Mrs Sappleton":{at:[301,425],offset:[0,-11],minZoom:2},
      "A look of horror":{at:[547,438],offset:[0,-12],minZoom:2},
      "Coat over shoulders":{at:[915,426],offset:[0,-15],minZoom:1.7},
      "Tired spaniel":{at:[1148,541],offset:[0,-12],minZoom:1.7},
      "A wet summer":{at:[1225,125],offset:[0,-11],minZoom:1.7}
    },
    regions: {
      "The introduction":[29,21,770,258],"Vera to Framton":[809,21,565,258],
      "The turn in the chair":[50,280,1323,394],"The way out":[26,681,582,255],
      "After the flight":[606,681,429,255],"Vera to the household":[1040,681,335,255]
    }
  };
  const leg = (from,to,via) => ({from,to,via,mode:"land",directed:true});
  const gap = (from,to,reason) => ({from,to,break:reason,directed:true});
  // Follow a speaker or a gaze along the legend strip. Arcs alternate
  // above and below the markers to separate dialogue from a return look.
  const axis = new Map(Object.entries(places.settlements).map(([name,{at}]) => [name,at]));
  function trace(from,to,depth) {
    const [a,y] = axis.get(from), [b] = axis.get(to);
    return { from,to,via:[[(2*a+b)/3,y+depth],[(a+2*b)/3,y+depth]],directed:true };
  }
  const passages = [
    leg(room,door,[[299,637]]),
    leg(door,gravel,[[90,670],anchors.turn,[84,818],[124,874],[155,893]]),
    leg(gravel,gate,[[245,895]]),
    leg(lawn,opening,[anchors.threshold]),
    leg(opening,room,[[551,637]]),
    leg(road,hedge,[[494,894],[466,894]]),
    trace(visitor,letter,6),
    gap(letter,girl,"Lines 1274–1279. The memory of his sister’s warning ends. The niece breaks the silence."),
    trace(girl,visitor,7),
    trace(visitor,girl,-7),trace(girl,daylight,7),
    gap(daylight,leaving,"Lines 1305–1309. The view gives way to Vera’s account of an earlier departure."),
    trace(leaving,moor,-10),trace(moor,bog,6),
    gap(bog,arm,"Lines 1313–1321. Vera goes back to the start of the outing to supply details she attributes to her aunt."),
    gap(arm,daylight,"Lines 1322–1326. Vera breaks off while imagining a return through the very window she has shown him."),
    trace(hostess,room,6),trace(room,opening,7),
    trace(opening,lawn,7),trace(lawn,room,-10),trace(room,hostess,-8),
    trace(room,eyes,-6),trace(eyes,opening,-7),trace(opening,guns,-8),
    trace(guns,coat,-7),trace(coat,dog,-11),trace(dog,lawn,7),
    trace(arrival,reply,-10),trace(reply,seat,6),trace(seat,story,6),
    gap(story,dogs,"Lines 1389–1391. The pack belongs to the tale Vera tells after Framton has left."),
    trace(dogs,grave,7),
    gap(grave,story,"Lines 1393–1395. Vera draws a moral about nerves. The narrator has the last word.")
  ];
  const visit = (id,place,label,lines,note,links = []) => ({
    id, place, label, ...source(lines,note),
    links: links.map(([label,item]) => ({ label, hash: "#open-window-testimony?item=" + item }))
  });
  const route = (name,note,tint,visits) => ({ name, note, major:true, tint, refs:[0], stops: visits.map(v => v.place), visits });
  const routes = [
    route("Framton Nuttel","Lines 1360–1379. Mrs Sappleton announces the party. Framton looks at Vera first. He takes the hall door while the men approach the window.",red,[
      visit("caller/turn",room,"A look at Vera","1360–1367","Framton tries to express sympathy. Vera’s horrified stare sends him round in his seat to look out.",[["What Vera told him","bog"]]),
      visit("caller/flight",door,"Hat and stick","1373–1378","A young voice sings. Framton grabs his things and bolts. He gives no reason.",[["Compare the refrain","refrain"]]),
      visit("caller/drive",gravel,"Barely noticed","1376–1378","Along with the door and gate, the drive barely registers as he runs."),
      visit("caller/gate",gate,"Past the gate","1376–1379","The gate ends Framton’s part in the visit. Vera can now tell the household what she says he confided to her.",[["Vera’s explanation","cemetery"],["Who believes it?","answer"]])
    ]),
    route("The coat bearer","Lines 1369–1375 and 1381–1383. Three figures approach with a dog. Saki singles out the wearer of the white mackintosh as he comes in.",green,[
      visit("bearer/lawn",lawn,"At their heels","1369–1374","The white coat hangs over shoulders. A tired brown spaniel follows the three men across the lawn.",[["Compare coat positions","coat"],["The missing dog","loss"]]),
      visit("bearer/window",opening,"The usual way in","1381–1383","The man in the white coat comes in through the open window. Most of the mud has dried, he says.",[["The aunt’s carpets","mud"]]),
      visit("bearer/question",room,"Who ran away?","1381–1387","The newcomer asks who fled. Mrs Sappleton identifies the caller and compares his behaviour to seeing a ghost.",[["The aunt’s reply","ghost"]])
    ]),
    route("The cyclist","Lines 1376–1379. The cyclist avoids a collision with Framton. No words pass between them in the account.","#434975",[
      visit("cyclist/road",road,"On the road","1378–1379","The cyclist comes along the road as Framton flees. The direction of approach is a drawing choice."),
      visit("cyclist/swerve",hedge,"A near collision","1378–1379","The rider has to run into the hedge. Saki gives no account of an injury.",[["The cost of flight","swerve"]])
    ]),
    // The remaining readings follow discourse, never a walk from one
    // frame to another. Keep the point of view explicit on each one.
    route("A stranger’s introduction","Lines 1259–1306. Follow the questions around the room. The letter recalls the sister’s advice before the visit. No one reads it aloud.",blue,[
      visit("visit/wait",visitor,"A cure in doubt","1259–1266","While the fifteen-year-old niece keeps him company, Framton tries to pay her a compliment that will still leave room for her aunt. Privately he doubts the value of these calls.",[["The formal call","visit"]]),
      visit("visit/letter",letter,"His sister’s remedy","1268–1276","Before he left, his sister predicted that solitude would make his nerves worse. She offered to introduce him by letter. He wonders whether this hostess was among the people she liked.",[["His sister’s warning","warning"]]),
      visit("visit/inquiry",girl,"A pause ends","1278–1279","The girl breaks the silence by asking how many people he knows nearby. The question concerns the whole neighbourhood.",[["The first question","inquiry"]]),
      visit("visit/rectory",visitor,"About four years","1281–1285","He knows hardly anyone. His sister stayed at the rectory some four years earlier. His regret is audible when he mentions the introductions.",[["His reply","sister"]]),
      visit("visit/aunt",girl,"One person in particular","1287–1296","She narrows the question to her aunt. He can give a name and address yet wonders privately if the lady is a widow. Vera dates her tragedy to three years ago.",[["Vera takes the measure of the gap","date"]]),
      visit("visit/warmth",daylight,"An October afternoon","1298–1306","The girl points out the French window and the lawn. Framton can account for an open window by the warmth. He has to ask how it bears on the tragedy.",[["A simpler explanation","warmth"]])
    ]),
    route("Vera’s first tale","Lines 1301–1326. Follow her account from the opening to the bog and back to the moment of departure. The red frame marks her story. There is no surveyed path to the moor.",red,[
      visit("moor/window",daylight,"A question of timing","1301–1309","Vera uses the window in front of them to fix an exact anniversary. The girl’s three years to the day are more precise than her visitor’s estimate for the rectory stay.",[["Whose anniversary?","anniversary"]]),
      visit("moor/party",leaving,"Three leave together","1308–1310","She sends her aunt’s husband and two young brothers out through this opening for a day’s shooting. Before giving them a destination, she says they failed to return."),
      visit("moor/crossing",moor,"The way to the snipe","1310–1313","In this account the party must cross a moor to get to a favourite shooting ground. Vera blames a wet summer for making familiar ground give way.",[["Today’s shooting","carpets"]]),
      visit("moor/loss",bog,"No bodies","1311–1317","She says the bog swallowed all three men. Her voice falters after the detail about the missing bodies. She adds the little brown spaniel when she tells of her aunt’s hope.",[["The first audience","bog"]]),
      visit("moor/arm",arm,"The departure retold","1319–1322","Vera attributes a memory to her aunt. The husband carried his white waterproof over an arm. Ronnie, the youngest brother, sang to tease her.",[["A different way to carry a coat","coat"],["An unnamed voice","refrain"]]),
      visit("moor/shudder",daylight,"The imagined return","1322–1326","The niece brings the scene back to a still evening like this one. She imagines the whole party coming in, stops short and shudders.",[["A break in the telling","shudder"]])
    ]),
    route("Mrs Sappleton’s attention","Lines 1326–1361. Follow the hostess’s greeting, then the attention that slips past her caller to the lawn. She has arrived too late to hear the first tale in the room.",green,[
      visit("aunt/entrance",hostess,"An apology","1326–1328","Framton feels relief when Mrs Sappleton enters, apologising for her delay. Saki leaves her entrance unspecified."),
      visit("aunt/name",room,"The girl gets a name","1330–1332","The hostess hopes Vera has amused him. Her question gives the reader the niece’s name. Framton calls her interesting without passing on what she said.",[["The reply","heard"]]),
      visit("aunt/carpets",opening,"The ordinary entrance","1334–1338","She hopes he can bear an open window. She expects her husband and brothers back through the window as usual. They have been after snipe in the marshes. Her concern is the mess on the carpets.",[["What the hostess expects","mud"]]),
      visit("aunt/glances",lawn,"Past her visitor","1340–1347","She talks of scarce birds and winter duck. He notices her eyes straying past him to the lawn and thinks he has chosen the anniversary for his visit.",[["Two readings of the window","anniversary"]]),
      visit("aunt/rest",room,"A change of subject","1349–1354","Framton reports agreement among his doctors about rest and avoiding excitement and exertion. Their views on his diet differ. Even this new subject gives him little hold on her attention.",[["Advice he is about to break","rest"]]),
      visit("aunt/tea",hostess,"From a yawn to a shout","1356–1361","She just manages a reply instead of a yawn. Suddenly alert, she announces the party in time for tea and exclaims at their muddy appearance.",[["The announcement","tea"]])
    ]),
    route("Framton’s turn","Lines 1363–1374. Trace what the text brings into view from the chair. The order of details on the lawn follows the narrator’s description. It gives no precise track for Framton’s eyes.","#805637",[
      visit("sight/chair",room,"A sympathetic look","1363–1364","The announcement makes Framton shiver. He means the look he gives the niece to convey understanding."),
      visit("sight/eyes",eyes,"An expression of horror","1364–1366","Vera is already staring outside. He feels a shock of fear even before he swings round. Only later will she name the spaniel as the cause.",[["When does fear begin?","motive"]]),
      visit("sight/turn",opening,"The same direction","1365–1367","Framton turns in his seat to see what Vera is looking at. The window that she indicated earlier now frames a view for him.",[["Who looks first?","look"]]),
      visit("sight/guns",guns,"Three figures","1369–1370","At twilight three people are walking towards the house. The narrator first gives them a shared feature. Each has a gun under an arm."),
      visit("sight/coat",coat,"A single waterproof","1370–1371","One man stands out. The white coat is over his shoulders this time. The two descriptions refer to different occasions.",[["Arm or shoulders?","coat"]]),
      visit("sight/dog",dog,"Close behind","1371–1372","The dog is brown as in the first tale. The narrator adds that it is tired. It keeps up at the heels of the group.",[["What Vera will make of the dog","dogs"]]),
      visit("sight/voice",lawn,"A sound out of the dusk","1372–1374","The quiet approach ends with a young voice chanting. The heard refrain adds two introductory words. The voice remains unnamed.",[["Who sings?","refrain"]])
    ]),
    route("After the flight","Lines 1381–1395. Follow the question and two replies in the room with the empty chair. The second red frame shows what Vera alleges about the caller. Nobody traces his travels abroad.",red,[
      visit("reply/question",arrival,"An eyewitness asks","1381–1383","The man coming in has seen somebody bolt as the party approached. He knows enough to ask what happened, but needs someone else to identify the man.",[["The question","question"]]),
      visit("reply/name",reply,"A name at last","1385–1386","Mrs Sappleton supplies the name Mr Nuttel and remembers his talk about illness. Her account of his conversation covers only the part she heard.",[["The caller’s medical views","rest"]]),
      visit("reply/empty",seat,"Without a farewell","1386–1387","She had no apology or goodbye. She compares his behaviour to seeing a ghost. The empty chair stands for the one person who could say what he saw.",[["A comparison","ghost"]]),
      visit("reply/spaniel",story,"One dog singled out","1389–1390","Vera speaks calmly now. She suggests the spaniel startled him and attributes a confession of terror to the absent guest.",[["Who can answer back?","motive"]]),
      visit("reply/pack",dogs,"A pack in pursuit","1390–1391","In the niece’s new story a pack hunts him into a cemetery somewhere by the Ganges. No town or date is supplied.",[["The new audience","cemetery"]]),
      visit("reply/grave",grave,"Overnight","1391–1393","Vera has him shelter in a freshly dug grave for the night with the dogs snarling just above him. The inset shows the claimed difference in height. The grave’s dimensions are unknown."),
      visit("reply/last",story,"The last word","1393–1395","Vera says such a night would cost anyone their nerve. The narrator credits her with quick invention. We never hear the household’s response.",[["No reply recorded","answer"]])
    ])
  ];
  return {
    ...common, id:companion, name:"Two ways through",
    note:"Read across each row. One room appears before the hostess arrives, as Framton turns and after he flees. Follow the chair and open casements. The drive curves down the page at the hall door. All these views share ground level. The two red frames show only Vera’s stories. The first three routes follow movement. The others follow speakers, stories and lines of sight. Positions, joinery, dress, poses, the letter and landscape details are illustrative.",
    geography:{chart:"elevation",sources:references,horizon:drive,cartouche:[189,50],allEstimated:true,scale:{label:"October · afternoon to twilight"}},
    levels:{label:"One room at three moments",description:"The open window gives onto the lawn. The escape below continues at ground level.",
      levels:[{level:0,code:"G",name:"Room",canonical:true,xLeft:66,xRight:1232,yTop:shift+248,yBottom:shift+floor,
        summary:"Framton leaves by the hall door. The coat bearer comes in by the window."}]},
    scene:K.group(introduction(),bogScene(),atDusk(),flight(),smallRoom(612,870,true),cemetery()),
    anchors,places,passages,books:[book(routes)]
  };
}

function testimony() {
  const propositions = [], carriers = [], actions = [], witnesses = [], attributions = [];
  // Index both the continuous transcription and the relevant print leaves.
  // Some comparisons need two nonconsecutive passages, e.g. the refrain.
  function proof(lines) {
    const spans = lines.split(", ").map(part=>part.split("–").map(Number));
    const refs = [0];
    pages.forEach(([a,b],i)=>{
      if (spans.some(([from,to=from])=>a<=to && b>=from)) refs.push(i+1);
    });
    return { locator:(lines.includes("–") ? "ll. " : "l. ")+lines, refs };
  }
  function track(id,label,medium,subject,lines,summary,note,evidence="primary") {
    const key = id + "-claim", citation = proof(lines);
    propositions.push({id:key,key,label:subject,evidence,...citation,summary:citation.locator+" · "+summary});
    carriers.push({id,label,medium,contentKey:key,evidence,...citation,note});
  }
  track("advice","The sister’s warning","Recalled speech","A cure by calls","1259–1276",
    "Framton’s sister expects his health to suffer if he spends his time alone. He already doubts that visiting strangers will help.",
    "The narrator goes back to the sister’s words before Framton left. The letters she promised have brought him to a house where he must wait with a girl of fifteen.");
  track("visit","A letter and a visit","Framton’s reply","About four years","1278–1296",
    "Vera can date the supposed loss after the last time Framton’s sister stayed at the rectory.",
    "Two questions establish how little the caller knows. He mentions his sister’s stay and admits that he knows only a name and address. His speculation about widowhood stays private.");
  track("loss","Vera’s first tale","The moor","A spaniel lost","1295–1326",
    "Vera says a bog swallowed her aunt’s husband and two brothers. She adds the missing dog when she describes her aunt’s hopes.",
    "The niece claims to be passing on her aunt’s memories of the shooting party. The wet summer, the absence of bodies and the habit of waiting until dusk all reach Framton through Vera.","disputed");
  track("carpets","Her aunt’s greeting","The marshes","Mud on the carpets","1334–1347",
    "Mrs Sappleton expects her husband and brothers home by their usual entrance after a day’s shooting.",
    "The hostess names snipe and the marshes, fears for her carpets and talks about the prospects for winter duck. The guest notices how often her gaze strays past him.");
  track("health","The doctors’ advice","Framton’s account","Complete rest","1349–1358",
    "Framton says the doctors agree about avoiding excitement and strenuous exercise but disagree about diet.",
    "A change of subject gives the visitor a chance to hold forth about his health. The narrator comments on his estimate of strangers’ interest. The hostess barely suppresses a yawn.");
  track("return","The view at dusk","The open window","A spaniel in sight","1360–1379",
    "Three figures with guns approach the window. One carries a white coat. A tired brown spaniel follows. A young voice sings.",
    "The announcement, Vera’s expression, the turn in the chair and the view follow in that order. The narration follows Framton out to the gate without supplying a reason for his flight.");
  track("absence","The newcomer’s question","By the window","A guest gone","1381–1387",
    "The man entering by the window saw someone flee. His need for a name leaves Mrs Sappleton to introduce the visitor in his absence.",
    "He gives his verdict on the mud before he asks his question. Mrs Sappleton remembers the talk about illness and the missing goodbye. She likens the effect on him to a fright.");
  track("dogs","Vera’s second tale","The Ganges","The spaniel blamed","1389–1395",
    "Vera says that Framton confessed a fear of dogs and suggests the spaniel caused his flight.",
    "The niece describes a chase by a pack, an unnamed cemetery near the Ganges and a night in an open grave. She gives the people left in the room a story that the departed guest cannot challenge.","disputed");

  function witness(id,name,lines,note) {
    const citation = proof(lines);
    witnesses.push({ id, name, ...citation, note:citation.locator+" · "+note });
  }
  const sister = "His sister", caller = "Framton", niece = "Vera", aunt = "Mrs Sappleton", man = "Coat bearer", listeners = "Household";
  witness("sibling",sister,"1268–1276, 1281–1283","She knew people in the district and offered introductions. Only Framton tells Vera when and where she stayed.");
  witness("framton",caller,"1281–1293, 1344–1347, 1376–1379","The guest speaks of his sister’s visit. Later he thinks in terms of the anniversary. His flight ends his part in the conversation.");
  witness("vera",niece,"1295–1326, 1389–1395","Vera gives a different explanation of the dog to each audience. Saki’s closing line credits her with an unusual speed of invention.");
  witness("aunt",aunt,"1326–1338, 1385–1387","The hostess arrives after the bog story. She expects her family home and later describes the caller’s abrupt departure.");
  witness("bearer",man,"1381–1383","He saw a man run away and wants a name. His greeting suggests the husband, though the narrator identifies him by his coat.");
  witness("household",listeners,"1389–1395","The people left behind are the audience for Vera’s new story. No reply follows.");

  function act(id,actor,kind,carrier,lines,claim,recipient,transmission="direct") {
    actions.push({id,order:actions.length+1,actor,kind,carrier,recipient,claim,transmission,
      evidence:transmission==="hearsay"?"disputed":"primary",...proof(lines)});
  }
  act("warning",sister,"report","advice","1268–1272","His sister fears he will shut himself away in the country. She promises introductions.",caller);
  act("inquiry",niece,"report","visit","1278–1279","After a silence the niece asks how well he knows the people nearby.",caller);
  act("sister",caller,"report","visit","1281–1293","His sister stayed about four years ago. He knows only his hostess’s name and address.",niece);
  act("date",niece,"hear","visit","1295–1296","Vera dates the loss after the sister’s stay, picking up Framton’s own words.");
  act("warmth",caller,"report","loss","1301–1306","He mentions the warmth and asks what connects the open window to a tragedy.",niece);
  act("bog",niece,"report","loss","1308–1324","Vera puts the loss three years back. She says her aunt still waits for three men and a spaniel.",caller,"hearsay");
  act("shudder",niece,"act","loss","1322–1326","After imagining a return through the window, Vera stops short with a shudder.");
  act("heard",caller,"hear","loss","1326–1332","Asked if Vera has amused him, the visitor tells her aunt he found her interesting.");
  act("mud",aunt,"report","carpets","1334–1338","The hunters will be home soon and will spoil her carpets.",caller);
  act("anniversary",caller,"act","loss","1340–1347","He tries to change the subject. He thinks he has called on the anniversary.");
  act("rest",caller,"report","health","1349–1354","He reports orders to avoid excitement and exertion, then turns to diet.",aunt);
  act("yawn",aunt,"act","health","1356–1358","Mrs Sappleton substitutes a brief reply for a yawn. Something else takes her attention.");
  act("tea",aunt,"report","return","1360–1361","The party is in time for tea. Mrs Sappleton exclaims at the mud.");
  act("look",caller,"act","return","1363–1372","He turns from Vera’s horrified face to three men and a brown spaniel on the lawn.");
  act("flight",caller,"act","return","1373–1379","A young voice sings. Framton flees through the hall door and down the drive.");
  act("question",man,"report","absence","1381–1383","The man enters by the window. Most of the mud has dried. Who ran away?",aunt);
  act("ghost",aunt,"report","absence","1385–1387","She names Framton and says he acted as though he had seen a ghost.",man);
  act("cemetery",niece,"report","dogs","1389–1393","Vera says Framton feared dogs after a pack kept him in a grave overnight. She blames the spaniel.",listeners,"hearsay");

  const margin = (id,label,carrier,speaker,status,lines,note) =>
    attributions.push({id,label,carrier,speaker,status,...proof(lines),note});
  margin("coat","Arm or shoulders?","return","Vera and the narrator","attested","1319–1321, 1369–1372",
    "Vera puts a white coat over an arm. One man returns with it over his shoulders. The two moments differ.");
  margin("refrain","Who sings?","return","Vera","inferred","1320–1322, 1373–1374",
    "Vera names Ronnie. The young voice at dusk adds a few words to the refrain and goes unnamed.");
  margin("swerve","Who pays for it?","return","Narrator","attested","1376–1379",
    "A cyclist has to steer into the hedge to miss Framton.");
  margin("motive","Did he fear dogs?","dogs","Vera","disputed","1363–1372, 1389–1393",
    "Framton feels a chill of fear before he looks outside. Only Vera says that he confessed a fear of dogs.");
  margin("answer","Who believes Vera?","dogs","Narrator","unknown","1389–1395",
    "Framton has gone. Saki remarks on Vera’s quick invention. The story ends before any reply.");

  // Published step URLs use the first eleven IDs in this order. Only the
  // scrubber follows the expanded chronology.
  const bookmarkStepIds = [
    "sister","date","bog","heard","mud","anniversary","look","flight","question","ghost","cemetery",
    "warning","inquiry","warmth","shudder","rest","yawn","tea"
  ];
  const step = id => actions.findIndex(action=>action.id===id);
  const dynamic = {
    defaultMode:"all",clickAction:"trace",
    modes:[{id:"all",label:"The visit"},{id:"firsthand-only",label:"Direct testimony"},
      {id:"disputed-highlight",label:"Vera’s two claims"},{id:"channel-trace",label:"Copies (none recorded)"}],
    lenses:[{id:"all",label:"Everyone"},...witnesses.map(({id,name})=>({id,label:name,group:"Voices"})),
      ...carriers.map(({id,label})=>({id,label,group:"Accounts"}))],
    scrubber:{kind:"stage",label:"In story order",min:0,max:actions.length-1,step:1,playable:true,nullable:true,
      nullLabel:"The whole visit",stops:actions.map(({id,locator,actor,claim},value)=>({id,value,label:locator+" · "+actor,detail:claim}))},
    presets:[
      {id:"before-her-aunt",label:"Before the hostess arrives",step:step("shudder"),lens:"vera",
        note:"Only the niece and caller take part in the conversation up to this point. Look for the interval the sister’s visit leaves Vera."},
      {id:"sighting",label:"Framton turns",step:step("look"),focusId:"look",
        note:"Compare the arm and the shoulders. The announcement and Vera’s look precede the sight of the coat."},
      {id:"vacant-chair",label:"The missing reply",step:step("cemetery"),lens:"household",focusId:"cemetery",
        note:"The people left in the room are addressed. Saki gives the narrator the last word and leaves their response open."},
      {id:"two-stories",label:"Two audiences",mode:"disputed-highlight",
        note:"Follow the two broken lines. At first the aunt is Vera’s supposed source. Later the absent caller takes that part."}
    ]
  };
  return {
    ...common, id:"open-window-testimony", name:"Vera’s two audiences",
    note:"At dusk a brown spaniel comes into view. Framton has already heard that a dog went missing. After his flight Vera makes the dog the reason he ran. Follow the accounts in speaking order, including his sister’s remembered warning. Broken links from Vera flag the stories she attributes to other people. The last story has an audience but no recorded reply.",
    geography:{
      chart:"diagram",archetype:"testimony",kicker:"Saki · The Open Window",edition:"Beasts and Super-Beasts · John Lane, 1914 · pp. 50–55",
      subtitle:"Who can challenge Vera’s second tale?",sources:references,dynamic,
      spec:{title:"One spaniel, two audiences",work:title,
        colophon:"Follow Framton to his last turn. The household hears the cemetery story after he leaves.",
        propositions,carriers,actions,witnesses,attributions,bookmarkStepIds}
    },
    books:[book([])]
  };
}

function write(view, dir) {
  const { spec } = writeSheet(dir,view);
  if (view.anchors) {
    // The kit checks positions numerically. Keep the names in the delivered files.
    const map = JSON.parse(fs.readFileSync(spec,"utf8"));
    const names = new Map(Object.entries(view.anchors).map(([key,p]) => [p,key]));
    for (const field of ["places","passages"]) {
      const text = JSON.stringify(view[field],(_,value) => names.get(value) ?? value);
      writeJSON(path.join(dir,map[field]),JSON.parse(text));
    }
    writeJSON(path.join(dir,"levels.json"),view.levels);
    writeJSON(spec,{ ...map, anchors:view.anchors, levels:"levels.json" });
  }
  const { bytes,limit } = weigh(spec);
  if (bytes >= limit) throw Error(view.id + " over budget");
  console.log(view.id, bytes, "of", limit, "bytes");
}
if (require.main === module) {
  const out = process.argv[2];
  for (const view of [elevation(), testimony()]) {
    if (!out || path.basename(out) === view.id) write(view, out || path.join(__dirname,"../../data",view.id));
  }
}
