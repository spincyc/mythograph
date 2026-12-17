// node tools/generators/low-town.js [data/low-town[-…]]
// Two separate opening walks. The novella’s tower court has no fixed position
// with respect to the Earl. In particular, do not join the two sets of docks.
const fs = require("node:fs");
const path = require("node:path");
const { writeSheet, writeJSON } = require("../kit/write");
const K = require("../kit/shapes");
const { box, ring, times, group, shape, line, smooth, ribbon } = K;
const { person, crowd, boat, crate, bed, table, barrel, fish } = require("../kit/figures");
const { cutaway, house, hut } = require("../kit/buildings");
const { panel } = require("../kit/map");
const plates = require("../../data/plates/speculative.json");

const groupId = "low-town";
const novel = {
  id: groupId, title: "Low Town", locator: "Chapter 1 · ",
  question: "How far does Warden actually get on the day he means to see Yancey?",
  sources: [plates["low-town"].sources[0][1], "https://www.books-express.ro/low-town/p/fm,9780307743343"],
  limits: "US excerpt of Low Town, also called The Straight Razor Cure. Blocks count from the opening memory of the war in the Penguin Random House sample. Books Express prints the same chapter with different paragraph breaks.",
};
const story = {
  id: "low-town-return", title: "The Soft Touch", locator: "Day 1 · ",
  question: "When does Geraldine’s easy mark start to look like a local?",
  sources: [plates["the-soft-touch"].sources[0][1]],
  limits: "Day 1 in Grimdark Magazine. The traveller estimates his absence. Only Adrian Collins’s introduction measures fifteen years from She Who Waits.",
};
function sheet(work, suffix, name, note, geography, routes = [], limit = "") {
  const { id, title, sources } = work;
  return {
    id: id + suffix, name, title, sources, geography, companion: groupId, category: "Science fiction",
    author: "Daniel Polansky", preview: [0, 0, 1400, 960], note: work.question + " " + note,
    books: [{ title, sources, routes, limits: [work.limits, limit].filter(Boolean).join(" ") }],
  };
}
function evidence(work, where, note) {
  return { locator: work.locator + where, note, refs: work.sources.map((_, i) => i) };
}
const target = (label, hash) => ({label, hash: "#" + groupId + hash});
function walk(work, name, note, stops) {
  const visits = stops.map(([id, place, label, where, text, links]) => ({
    id, place, label, ...evidence(work, where, text), links,
  }));
  return { name, major: true, visits, stops: visits.map(v => v.place), note, refs: visits[0].refs };
}
const spot = (at, dx, dy) => ({at, offset: [dx, dy], kind: "illustrated", major: true});
const rust = "#ac4330", slate = "#46575b", gold = "#d59845", cobalt = "#24588e";
const man = (x, y, options) => person(x, y, {scale: 4, tint: slate, ...options});
const onFoot = (points, width = 8) => shape(ribbon(points, width, width), "roof", rust);
const offset = ([x, y], dx, dy) => [x + dx, y + dy];
// These are printed street elevations. Keep the ruled paper separate from
// land.coast, and the water within its own scene, even in the relief styles.
function frame(left, top, right, bottom, tint, paper) {
  const corners = [[left,top,1,1],[right,top,-1,1],[right,bottom,-1,-1],[left,bottom,1,-1]];
  const edge = corners.flatMap(([x,y,a,b],i)=>{
    const pair = [[x,y+16*b],[x+16*a,y]];
    return i%2 ? pair.reverse() : pair;
  });
  return group(paper && shape(edge,"interior",paper), line([...edge,edge[0]],1.5),
    corners.map(([x,y,a,b]) => shape([[x,y+23*b],[x,y+14*b],[x+14*a,y],[x+23*a,y]],"roof",tint)));
}
// Plans run out in an empty arrowhead, a different mark even in Ink.
function intention(x, y, length) {
  const head = x + length;
  const steps = Math.floor(length / 34);
  return group(times(steps, i => line([[x+i*34,y],[x+i*34+19,y]], 3, "deck")),
    line([[head-25,y-13],[head,y],[head-25,y+13]], 3, "deck"));
}
function stall(x, floor, tint, stock) {
  return group(shape(box(x-68,floor-95,6,95),"roof",slate), shape(box(x+62,floor-95,6,95),"roof",slate),
    times(7,i => {
      const a = x - 70 + 20*i, b = x - 84 + 24*i;
      return shape([[a,floor-104],[a+20,floor-104],[b+24,floor-76],[b+12,floor-64],[b,floor-76]],
        "interior", i%2 ? "#f7e2b0" : tint);
    }), table(x,floor,{scale:4,w:38}), stock);
}
// Chapter 1, the dusty window, the worn dresser, then breakfast downstairs.
function rooms() {
  return group(
    shape([[244,176],[277,176],[166,256],[91,256]],"interior","#f6d495"),
    K.window(244,176,33,63,{style:"flat"}),shape(box(238,239,45,4),"roof",slate),
    bed(145,256,{scale:4}),
    shape(box(283,211,60,45),"roof","#73442c"),
    shape(box(280,207,66,5),"roof","#94603d"),
    times(3,i=>group(shape(box(286,214+13*i,54,11),"masonry","#bb8157"),
      shape(ring(313,219+13*i,3,2,8),"metal",gold))),
    table(211,364,{scale:4,w:29}),
    shape([[183,320],[232,320],[224,327],[188,327]],"interior","#d1a56b"),
    [198,217].map(x=>group(shape(ring(x,317,11,5,12),"interior","#fffaf0"),
      shape(ring(x,315,5,4,10),"interior",gold))),
    shape([[239,326],[239,318],[244,313],[252,313],[258,318],[258,326]],"roof","#54392d"),
    man(128,364,{pose:"point",scale:4.6,tint:"#5c4434"}),
    man(320,364,{pose:"carry",dress:"gown",flip:true,tint:rust}),
  );
}

function brickwork(x, y) {
  const brick = ["#c8885c","#b47857","#a9664f","#b47857"];
  return group(shape(box(x,y,118,135),"masonry","#81513b"),
    times(9,i=>times(4+i%2,j=>{
      const left = 30*j - (i%2)*15;
      const start = Math.max(left,0), end = Math.min(left+28,118);
      return shape(box(x+start,y+15*i,end-start,13),"masonry",brick[(i+j)%4]);
    })));
}

// The dark face and the lighter coping follow the same mitred corners.
function blindAlley(wall) {
  const cap = ribbon(wall,35), n = wall.length;
  const joint = (i,t) => [i,2*n-i-1].map((v,j) => {
    const [x,y] = cap[v], [u,w] = cap[v+(j ? -1 : 1)];
    return [x+t*(u-x),y+t*(w-y)];
  });
  return group(shape(ribbon(wall,47),"foundation","#664233","diagonal"),
    shape(cap,"masonry","#b27755","brick"),
    wall.slice(1).map((p,i) => {
      const count = Math.round(K.dist(wall[i],p)/39);
      return times(count,j=>line(joint(i,j/count),1.4));
    }));
}
function warden() {
  const anchors = {
    room: [303,260], earl: [210,364], stairs: [445,364], wall: [686,364],
    stand: [235,818], bend: [485,818], mouth: [614,731], turn: [749,731], lane: [798,782], end: [1010,782],
  };
  const {room,earl,stairs,wall,stand,bend,mouth,turn,lane,end} = anchors;
  const floor = earl[1], lower = stand[1], split = 481;
  const pub = cutaway(213,floor,{w:68,floor:26,floors:2,scale:4,pitch:8,roofs:"hip",roofTint:slate});
  const alley = [stand,bend,mouth,turn,lane,end];
  // A plan of the blind alley replaces the street elevation at the turn.
  // Its dark return wall runs around the end of the walk, never across it.
  const returnWall = [offset(bend,27,39),offset(mouth,13,46),offset(turn,-18,46),
    offset(lane,-24,53),offset(end,59,53),offset(end,59,-53),offset(lane,21,-53),
    offset(turn,27,-50),offset(mouth,-14,-50),offset(bend,-25,-44)];
  const scene = group(
    frame(30,38,1370,split-18,slate),frame(30,split+18,1370,922,rust),
    pub, K.stairs(349,floor,84,104,12,{flip:true}),
    rooms(),shape(box(54,floor,719,10),"foundation",slate,"diagonal"),
    brickwork(655,floor-135),
    man(717,floor,{pose:"hold",hat:"brim",flip:true}), man(640,floor,{tint:rust}),
    times(3,i=>line(ring(686-19*i,288-21*i,6+3*i,5+3*i,18),1.8)),
    onFoot([room,[349,room[1]],stairs,earl],5), onFoot([earl,wall]),
    intention(796,floor,238),
    // The water belongs to Mac’s account. It has its own edge.
    frame(1088,84,1350,440,slate,"#f0e2ba"),
    shape(box(1130,216,64,161),"water","#63939a","wave"),
    [1118,1194].map(x=>shape(box(x,216,12,161),"foundation",slate,"brick")),
    times(3,i=>line([[1230+i*25,265],[1252+i*25,289],[1230+i*25,313]],3,"deck")),
    stall(stand[0],lower,rust,shape([[208,767],[212,786],[257,786],[262,767]],"metal","#634335")),
    times(2,i=>line(smooth([[220+i*23,763],[217+i*23,754],[224+i*23,748]],4),1.5)),
    man(344,lower,{flip:true,tint:rust,pose:"reach"}),intention(507,596,380),
    blindAlley(returnWall),onFoot(alley,11),
    shape(ring(...end,23,23,28),"roof",rust),shape(ring(...end,12),"interior","#f5d8a1"),
    frame(1100,638,1350,901,rust,"#f0e2ba"),
  );
  const places = {
    settlements: {
      "Warden’s room":spot(room,74,-13), "Staggering Earl":spot(earl,0,42),
      "Mac’s wall":spot(wall,0,44), "Food stand":spot(stand,0,46), "Shortcut":spot(end,-72,-10),
    },
    titles: {
      "Late morning": [216,81,0,22,"plain"], "One block east": [542,326,0,22,"warning"],
      "Towards the docks": [908,335,0,22,"plain"],
      "Mac’s report": [1219,139,0,28,"warning"], "East of the canal": [1219,414,0,22,"plain"],
      "Rival dealers": [1274,241,0,19,"plain"],
      "Afternoon errands": [237,551,0,23,"region"], "No streets named": [237,592,0,21,"plain"],
      "Early evening": [233,676,0,23,"plain"], "Still to see Yancey": [686,563,0,28,"plain"],
      "Near the Old City": [1092,603,0,22,"region"], "The walk stops": [1231,729,0,24,"plain"],
      "Tara?": [1231,799,0,54,"warning"], "Three days missing": [1231,855,0,20,"plain"],
    },
    details: {"Adeline": [320,308,2,"landmark"], "Adolphus": [128,323,2,"landmark"]},
    regions: {"The Earl and the wall":panel(0,0,1400,split), "A shortcut":panel(0,split,1400,960)},
  };
  const route = walk(novel,"Warden","Chapter 1 · The walk east reaches Kid Mac. Pick up the thread after the errands, at a pot of beef.",[
    ["warden/window","Warden’s room","At the window","blocks 1–3, waking",
      "Apres and Ives taught Warden to wake in an instant. He looks out on a district already at work. The porters are going north, the market lies east."],
    ["warden/breakfast","Staggering Earl","The missing girl","blocks 5–16, breakfast",
      "Adolphus wants his pension. His wife Adeline brings eggs. A customer asks for news of Tara, the dockworker’s child who vanished outside her home three days ago.",
      [target("When Tara vanished","-timeline?event=missing"),target("Outside her home","-alleys?item=home")]],
    ["warden/wall","Mac’s wall","One block east","blocks 17–30, the cigarette",
      "Warden sets off for the docks at midday. Kid Mac is still against the bricks when he relays the women’s sightings of Harelip’s men east of the canal."],
    ["warden/supper","Food stand","After the errands","blocks 31–32, the passes and the beef",
      "The customs officer has come through with the passes. Warden buys beef in chilli sauce. Yancey will be performing near the Old City."],
    ["warden/shortcut","Shortcut","The visit must wait","blocks 32–35, the dead end",
      "He wants to save time. The sight of a child’s body stops him. He thinks it may be Tara. The chapter ends as he throws away his meal.",
      [target("A name in doubt","-alleys?item=child"),target("The last gesture","-timeline?event=grate")]],
  ]);
  return {
    ...sheet(novel,"","Where the walk breaks off",
      "Follow the solid path to Mac, then start again at the food stand. Both open arrows point to plans. The canal appears only in Mac’s account. The solid path stops in the blind alley.",
      {chart:"land",survey:true,climate:"none",panels:{y:[split]},cartouche:[619,92],compass:[928,143],allEstimated:true},
      [route],"Two schematic scenes. East runs to the right on the upper walk. The lower turn, street widths, clothing and building shapes are imagined. The afternoon supplies no connecting street."),
    anchors, places, scene, land:{coast:[]},
    passages:[
      {from:"Warden’s room",to:"Staggering Earl",via:[[349,room[1]],stairs]},
      {from:"Staggering Earl",to:"Mac’s wall",via:[[520,floor]]},
      {from:"Mac’s wall",to:"Food stand",directed:true,
        break:"Chapter 1, blocks 31–32 · Deliveries and a favour from customs fill the afternoon. Warden names no route to the stand."},
      {from:"Food stand",to:"Shortcut",via:alley.slice(1,-1)},
    ],
  };
}

// The elevated train is seen head on. The red sigils belong to the metal
// platform. The wooden cabin travels above it and the walkers stay below.
function cabin(x,base) {
  return K.place(group(
    shape([[-70,0],[-70,-63],[-62,-79],[-44,-85],[44,-85],[62,-79],[70,-63],[70,0]],
      "masonry","#995032","horizontal"),
    shape([[-78,-60],[-69,-81],[-42,-91],[42,-91],[69,-81],[78,-60],[69,-60],
      [61,-73],[40,-80],[-40,-80],[-61,-73],[-69,-60]],"roof",slate),
    shape(box(-79,-11,158,11),"roof","#683c2a"),
    [-44,0,44].map(u=>group(
      K.arch(u-17,-69,34,45,{style:"vault",tint:slate}),
      K.window(u-14,-65,28,38,{style:"vault",bars:false,tint:"#f2cf85"}),
      line([[u,-64],[u,-27]],1.7))),
    shape(box(-73,-22,146,6),"metal",gold),
    shape(ring(0,-20,11,11,16),"metal",slate),
    shape(ring(0,-20,7,7,12),"glass","#fff2be"),
  ),x,base);
}

// The rail platform crosses the walk end-on. The path never climbs onto it.
function highLine(x, y) {
  const left = x-117, top = y-183;
  const sigil = (u,v) => group(shape(ring(u,v,8,8,12),"interior",rust),
    line([[u-12,v+8],[u,v-13],[u+12,v+8],[u-12,v+8]],1.1,"shaft"));
  return group([-1,1].map(i=>{
    const u = x+i*88;
    return group(shape([[u-10,y],[u-5,top+41],[u+5,top+41],[u+10,y]],"metal",slate),
      line([[u,top+105],[u-50*i,top+43]],5), shape(box(u-17,y-26,34,26),"foundation",slate));
  }), cabin(x,top-18),shape(box(left,top,234,55),"metal",slate,"diagonal"),
  shape(box(left-4,top-3,242,8),"roof","#2c3d43"),
  shape(box(left-4,top+53,242,5),"roof","#2c3d43"),
  line([[left+13,top+14],[left+221,top+14]],1.5),
  times(6,i=>sigil(left+21+i*38,top+34)),line([[left,top-18],[left+234,top-18]],3),
  times(13,i=>line([[left+19.5*i,top-18],[left+19.5*i,top]],2)));
}

// Day 1, into Low Town. Give the cliffs their own profile in the elevation.
// A hill in land.json would instead rise behind the sky, labels and street.
function ramparts(base) {
  const rim = [[686,352],[714,345],[722,351],[748,331],[811,309],[826,301],
    [858,303],[877,291],[915,295],[926,289],[940,291],[957,279],[1012,287]];
  const shacks = [[735,425],[811,399],[884,370],[966,357],[858,465],[938,430]];
  return group(K.ground(rim,base,{tint:"#c5a16e"}),
    K.strata(rim,base,[61,110,193],{wobble:17,tints:["#af8157","#936349","#775340"]}),
    rim.slice(0,-1).map(([x,y],i) => {
      const width = rim[i+1][0]-x;
      return shape([[x,y],[x+width*.62,y+31],[x+width*.45,y+62],[x+width*.83,y+104],
        [x+width*.2,y+168],[x+width*.35,y+96]],"roof",i%2?"#b28a60":"#9c704f","diagonal");
    }),
    shacks.map(([x,y],i)=>group(
      [-1,1].map(d=>shape([[x+25*d,y],[x+10*d,y+20],[x+10*d,y]],"roof","#5c4434")),
      shape(box(x-31,y,62,5),"roof",slate),
      hut(x,y,{scale:2.3,tint:i%2?"#d8bd90":"#ad7f5c",thatch:i%2?"#886042":"#c49353"}))));
}
function tower(x,y) {
  // One continuous blue face with the only surface marks at street level.
  const peak = y-580;
  return group(
    shape([[x-80,y],[x-60,peak+124],[x,peak],[x+63,peak+124],[x+87,y]],"masonry",cobalt),
    shape([[x+14,y],[x+14,peak+153],[x,peak],[x+63,peak+124],[x+87,y]],"roof","#193f6a","diagonal"),
    shape([[x-58,y],[x-42,peak+128],[x-23,peak+84],[x-32,y]],"glass","#5592af"),
    line([[x-60,peak+124],[x+14,peak+153],[x+63,peak+124]],2.5,"shaft"),
    times(4,i=> {
      const u = x-57+i*34, v = y-19-8*(i%2);
      return line([[u,v],[u-6,v-17],[u+4,v-40],[u+13,v-11],[u-5,v-7],[u+23,v-21]],3,"rail");
    }),
  );
}
function geraldine() {
  const y = 657;
  const anchors = {
    quay:[190,y], rail:[417,y], canal:[621,y], alley:[745,y], fish:[921,y], court:[1150,y],
  };
  const {quay,rail,canal,alley,fish:counter,court} = anchors;
  const water = "#598c94";
  const close = [quay,rail,canal,alley,counter,court];
  const wren = {skin:"#80523d",tint:slate,hat:"brim"};
  const guide = {skin:"#ab714c",tint:rust,hat:"cap"};
  const place = {
    settlements: {
      Quay:spot(quay,0,41), "High line":spot(rail,0,41),
      Canal:spot(canal,0,41), "Low Town":spot(alley,0,41),
      Fishmonger:spot(counter,0,41), "Tower courtyard":spot(court,0,41),
    },
    titles: {
      "His accent gives nothing away": [417,328,0,22,"plain"],
      "Beggar’s Ramparts": [853,252,0,24,"region"],
      "Fifteen years away?": [417,286,0,29,"warning"],
      "The Crane": [1053,137,0,39,"warning"], "He knows the name": [1053,182,0,22,"plain"],
      "Oysters and eels": [173,523,0,23,"plain"], "An easy mark": [233,826,0,32,"plain"],
      "A turn he seems to know": [678,826,0,31,"plain"], "His smile goes": [1145,826,0,36,"warning"],
      "Geraldine follows": [233,875,0,22,"plain"], "She watches him tip a beggar": [678,875,0,22,"plain"],
      "Then he gives his own name": [1145,875,0,22,"plain"],
    },
    details: {"Sigils": [461,514,2,"landmark"], "Stevedores": [621,571,2,"port"], "Graffiti": [1300,602,2,"landmark"]},
    regions: {"Leaving the water":panel(0,240,712,750),"The tower court":panel(677,36,1400,750)},
  };
  const scene = group(
    frame(26,38,1374,750,slate),
    K.water(41,y+7,107,61,{tint:water}),boat(91,y+12,{scale:3,crew:0,oars:false}),
    shape(box(143,y-21,11,21),"roof",slate),shape(box(141,y-24,15,5),"metal",slate),
    line(smooth([[128,y-9],[139,y-4],[151,y-19]],4),2),
    shape(box(147,y,1210,15),"masonry",slate,"brick"),
    shape(box(145,y,13,68),"foundation",slate),
    crowd(222,y,{n:9,w:39,scale:3.7,tint:"#785744"}),
    crate(176,y,{scale:4}), crate(216,y,{scale:4}), crate(190,y-32,{scale:4}),
    highLine(...rail),man(378,y,{...guide,pose:"walk"}),man(435,y,{...wren,pose:"walk"}),
    line([[450,y-36],[458,y]],3),
    K.water(558,y-37,131,34,{tint:water}),
    shape(box(579,y-37,109,8),"roof",slate),[-1,1].map(i=>shape(box(628+i*39,y-29,7,29),"roof",slate)),
    man(595,y-37,{pose:"point"}),man(664,y-37,{pose:"spread",tint:"#75452f"}),barrel(626,y-37,{scale:4}),
    ramparts(y),
    [[755,3,4],[884,2,-5],[970,3,3],[1058,3,-6]].map(([x,floors,tilt])=>
      house(x,y,{floors,tilt,scale:3,w:26,floor:20,chimney:false,lit:false,tint:"#d4bf99",roofTint:"#85543a"})),
    stall(counter[0],y,water,[-30,30].map(d=>fish(counter[0]+d,y-42,{scale:1.7}))),
    tower(court[0]+120,y),man(court[0]-29,y,{...guide}),man(court[0]+22,y,{...wren,pose:"reach"}),
    frame(26,771,425,916,slate),frame(440,771,917,916,slate),frame(932,771,1374,916,rust),
    onFoot(close,6),
  );
  const route = walk(story,"Geraldine","Day 1 · She sets out to sell a stranger the help of a local. He leads the way.",[
    ["girl/quay","Quay","A likely customer","the crate on the quay",
      "A man steps ashore smiling. As Geraldine gets up to follow, oyster shuckers and eel sellers are working the busy docks."],
    ["girl/rail","High line","A voice she can’t place","under the platform",
      "He says he grew up nearby. She can usually place a voice within a few streets. He reckons he has been away about fifteen years.",
      [target("What she hears","-return-face?item=accent")]],
    ["girl/canal","Canal","Two men argue","east to the canal",
      "They walk east from under the line. Two stevedores are arguing beside the water. Geraldine’s account of a changing city meets a familiar sight at the dram shop."],
    ["girl/alley","Low Town","The familiar turn","into the alley",
      "The traveller turns as if from habit. He takes in the crooked houses and the shacks on Beggar’s Ramparts."],
    ["girl/fish","Fishmonger","A word about the fish","after the Ramparts",
      "He stops to talk about the fishmonger’s stock. The walk links two scenes of trade. The story leaves the source of her fish open."],
    ["girl/court","Tower courtyard","The Crane","the spire and the arrival of McCourt’s men",
      "The traveller touches the tower and stops smiling. He corrects Geraldine’s name for the magician. Only when McCourt’s men surround them does he give his own name, Wren Gustav.",
      [target("Two names","-return-face?item=crane"),target("The men arrive","-return-timeline?event=ring")]],
  ]);
  return {
    ...sheet(story,"","The traveller leads",
      "Read from the boat to the blue spire. His accent eludes her. The turn looks familiar to him. At the tower he can supply a name she has forgotten.",
      {chart:"land",survey:true,climate:"none",panels:{y:[760]},cartouche:[258,105],compass:[670,132],allEstimated:true},
      [route],"A schematic street elevation. Only the walk from the north–south high line to the canal is fixed eastward. The spire is blue in the story. Its shape, the cabin design, all widths and heights and the arrangement of stalls and houses are imagined."),
    anchors, places:place, scene, land:{coast:[]},
    passages:route.stops.slice(1).map((to,i)=>({from:route.stops[i],to,via:[[(close[i][0]+close[i+1][0])/2,y]]})),
  };
}

function timeline(work, name, note, clock, tracks, rows, jumps) {
  const books = [work.title];
  const events = rows.map(([id, track, label, date, where, text, t, kind, role], i) => ({
    id, name: label, books, date, track, t: t ?? i+1, order:i+1, readingOrder:i+1,
    kind:kind || "milestone", major:true, narrativeRole:role || "main", ...evidence(work,where,text),
  }));
  const links = jumps.map(([from,to,kind,label,where,text]) => ({
    from,to,kind,label,books,...evidence(work,where,text),
  }));
  const route = {name, stops:events.map(e=>e.name), note, refs:events[0].refs};
  return sheet(work,"-timeline",name,note,{
    chart:"timeline",cartouche:[285,39], ...clock, events, links,
    tracks:tracks.map(([id,label,tint])=>({id,label,tint,kind:"thread"})),
  },[route]);
}
const ticks = entries => entries.map(([t,label])=>({t,label,major:true}));
function wardenTime() {
  // The three-day and fortnight intervals are known. Plot order only, since
  // the age of the war and duration of the afternoon rounds are not given.
  const segments = [{id:"steps",mode:"linear",t0:0,t1:15}];
  return timeline(novel,"Three days before breakfast",
    "Read across for Warden’s telling. Look down for the past. Breakfast takes him back twice. He remembers a promise about passes, then the disappearance of a child. Only the first matter is settled by supper.",
    {
      archetype:"warp", calendar:"Low Town · Chapter 1",
      chronology:{
        basis:"Chapter 1 dates the promise of clean passes a fortnight before breakfast. A question at the bar takes Warden back three days to Tara’s disappearance.",
        uncertainty:"Each step marks one selected moment. The intervals differ in length. The last alley gives Warden a possible name for the child.",
        travel:"The afternoon collapses into a few lines. His encounter with Mac and the stop for food have no street between them in the telling.",
        refs:[0,1],
      },
      warp:{mode:"narrative",readingScale:{unit:"passage",segments,xLeft:171,xRight:1365},
        storyScale:{unit:"sequence",segments,yBottom:870,yTop:125},storyLabel:"Order of events",
        storyTicks:ticks([[1,"Great War"],[2,"A fortnight"],[3,"Three days"],[5,"Breakfast"],[9,"Noon"],[11,"Afternoon"],[13,"Evening"]])},
      axis:{label:"Reading order",ticks:ticks([[1.5,"Waking"],[4,"Passes"],[7,"Tara"],[10,"Mac"],[12,"Supper"],[14,"Grate"]])},
      eras:[["room","Above the Earl",0,2.5],["bar","At the bar",2.5,8.5],["street","At the wall",8.5,10.5],
        ["rounds","Errands",10.5,11.5],["alley","The turn",11.5,15]].map(([id,label,t0,t1])=>({id,label,t0,t1})),
      annotations:[
        {at:[245,246],width:306,title:"What wakes him?",text:"The Great War taught Warden to wake instantly. Today this means seeing his room all too well."},
        {at:[1036,465],width:285,title:"An unanswered question",text:"Warden sees a body. The name he supplies is still a guess, even after three days of talk about Tara."},
        {at:[968,669],width:321,title:"One promise kept",text:"The customs officer delivers. Warden still owes Yancey a visit when he turns into the alley."},
      ],
    },
    [["walk","Warden’s day",rust],["past","Earlier",slate]],
    [
      ["war","past","Apres and Ives","Great War","block 1","On waking he remembers how sleeping soundly could get a soldier killed.",1,"milestone","flashback"],
      ["window","walk","The window","Late autumn","blocks 2–3","Warden’s room looks out over the bustle of the district.",4],
      ["eggs","walk","Eggs","Late morning","blocks 5–11","Adeline brings him breakfast while Adolphus pursues a grievance over his pension.",5],
      ["promise","past","A promise","A fortnight earlier","block 12, customs","The man at customs promised clean passes. They have yet to arrive.",2,"milestone","flashback"],
      ["plans","walk","Yancey’s set","At breakfast","block 12, the evening plan","Warden runs over the day ahead. He means to see Yancey before the performance.",6],
      ["question","walk","A question","At the bar","block 13","The customer gets a word in. Has anyone heard news of the little girl?",7],
      ["missing","past","Tara vanishes","Three days earlier","block 14, outside her house","A dockworker’s child goes missing from an alley by her home. The search has yielded nothing by breakfast.",3,"milestone","flashback"],
      ["silence","walk","Silence","After the question","blocks 15–16","The subject of Tara finally stops Adolphus talking. Warden finishes his eggs.",8],
      ["wall","walk","Kid Mac","Midday","blocks 17–20","One block beyond the Earl, Kid Mac offers him a cigarette.",9],
      ["warning","walk","A warning","At the wall","blocks 22–30","Mac asks about passes, then relays the women’s reports of a rival crew across the canal.",10],
      ["passes","walk","Passes in hand","Afternoon","block 31","Amid the deliveries the customs officer makes good on the promise.",11],
      ["beef","walk","Beef to go","Early evening","block 32","Warden buys supper. He still has some way to go before he can see Yancey.",12],
      ["child","walk","Tara?","In the shortcut","blocks 32–34","The sight of a dead child brings him up short. His identification is tentative.",13,"discovery"],
      ["grate","walk","The grate","End of the excerpt","block 35","The meal he has just bought goes down the sewer grate.",14],
    ],
    [
      ["eggs","promise","retrograde","A fortnight","blocks 11–12","Over breakfast Warden thinks back to the overdue promise."],
      ["question","missing","retrograde","Three days","blocks 13–14","The question brings the disappearance into the story."],
      ["missing","silence","time-jump","Back to the bar","blocks 14–15","The recollection ends with Adolphus silent."],
    ]);
}
function courtTime() {
  return timeline(story,"Who sees them coming?",
    "Watch Geraldine’s attention move between the visitor and the men around him. McCourt’s men catch her by surprise. When a second party arrives, she has already seen it coming.",
    {
      archetype:"chronicle", calendar:"The Soft Touch · Day 1",
      chronology:{
        basis:"Geraldine notices a hostile audience in the alley. She misses the approach of McCourt’s five men. When three of the Unredeemed appear, the narrator tells us she had already noticed them.",
        uncertainty:"Read in the order of disclosure. No clock times separate the encounters. We learn of her earlier glimpse when the second party arrives.",
        travel:"The last part of the walk opens into the courtyard. From the correction about the Crane through the closing of the stranger’s eyes, the action stays by the tower.",
        refs:[0],
      },
      scale:{unit:"passage",xLeft:160,xRight:1366,segments:[{id:"day",mode:"linear",t0:0,t1:18}]},
      axis:{label:"Day 1 · Order of disclosure",
        ticks:ticks([[1,"Quay"],[3,"High line"],[5,"Alley"],[8,"Tower"],[11,"Second party"],[14,"Fight"],[17,"Whistles"]])},
      eras:[["water","From the water",0,3.5],["turn","Into Low Town",3.5,6.5],
        ["tower","At the spire",6.5,10.5],["fight","The courtyard fight",10.5,14.5],
        ["guard","Afterwards",14.5,18]].map(([id,label,t0,t1])=>({id,label,t0,t1})),
      annotations:[
        {at:[311,482],width:281,title:"Her own streets",text:"Geraldine usually knows where a person comes from after a few words. Here even the traveller’s claim to have grown up nearby gives her no clue."},
        {at:[266,791],width:304,title:"An audience in the alley",text:"The eyes Geraldine notices have no names yet. She cannot tell us which men, if any, are following."},
        {at:[1118,475],width:229,title:"A second surprise",text:"The newcomers surprise the first party. Geraldine has already caught sight of them."},
      ],
    },
    [["visitor","The visitor",cobalt],["girl","Geraldine",rust],["men","The two parties",slate]],
    [
      ["crate","girl","A likely mark","Morning","the crate","Geraldine has been waiting most of the morning for such a customer."],
      ["coffee","visitor","Coffee?","Leaving the quay","the last sales pitch","He suspects she might slip something into his coffee."],
      ["voice","girl","His accent","High line","the question of home","She cannot place his voice even when he claims to have grown up nearby."],
      ["turn","visitor","A familiar turn","After the canal","entering Low Town","He seems to know the way into the district."],
      ["eyes","girl","Hostile eyes","The alley","after the fishmonger","She senses the attention he seems so ready to ignore."],
      ["unsafe","visitor","Always unsafe","Before the court","a warning","She warns him of danger here. He remembers danger here too."],
      ["touch","visitor","The Crane","Courtyard","hand on the tower","His smile goes as he corrects her name for the magician."],
      ["warning","visitor","Too late","Courtyard","setting down the case","He tells her to go, then says she has missed her chance."],
      ["ring","men","Five men","Courtyard","Geraldine turns","McCourt’s men have surrounded them while she was absorbed in the traveller."],
      ["name","visitor","Wren Gustav","Courtyard","a greeting","He gives his name to McCourt’s men. The narration begins calling him Wren.",null,"revelation"],
      ["three","men","Three more","Courtyard","the Unredeemed","Three men of a second party arrive. McCourt’s men are surprised."],
      ["seen","girl","Already seen","At their arrival","the Unredeemed in the alley","Only now do we learn she had spotted them coming up the alley. The exact moment is open.",null,"revelation"],
      ["clash","men","The clash","Under the tower","the two parties fight","The same open ground gives one side flanking room and the other space to swing swords.",null,"battle"],
      ["cane","visitor","A sword","In the fight","the cane","An attacker comes for Wren. A twist of the cane reveals a blade."],
      ["kneel","visitor","A stranger","After the fight","the body","Wren kneels and shuts the dead stranger’s eyes."],
      ["frown","girl","A first frown","After the fight","watching his face","This is the first frown Geraldine has seen on his face."],
      ["guard","girl","She leaves","Whistles","the guard","It surprises her that he seems content to wait. Geraldine does not stay to find out."],
    ],
    [
      ["crate","coffee","causal","Sales talk","leaving the quay","Her attempts to sell him something draw a joke about the risks of accepting a drink."],
      ["clash","cane","causal","The hidden blade","the cane in the fight","An attacker breaks away to go for Wren with a trench blade. Wren draws a sword from the cane."],
      ["warning","ring","foreshadow","Surrounded","setting down the case","The warning anticipates what Geraldine sees when she turns."],
      ["three","seen","retrograde","Earlier glimpse","the Unredeemed arrive","Their arrival sends the telling briefly back to the alley. She saw them before they came into the courtyard."],
    ]);
}

// Two kinds of recognition. The outer columns of the first board are in
// section. The curves on the second board are expressions, not a time scale.
const words = (x,y,text,size,tint="ink",style="label")=>({mark:"text",at:[x,y],text,size,tint,style});
const card = (box,title,text,size,tint,shape="plain")=>({mark:"card",box,title,...(text && {text}),size,tint,shape});
const points = list => list.map(p=>p.map(K.round));
const rule = (list,weight=2,tint="ink",line="solid")=>({mark:"rule",points:points(list),weight,tint,line});
const cut = (list,tint,weight=2,fill=tint)=>({mark:"shape",points:points([...list,list[0]]),tint,weight,fill});
function note(work, id, name, where, text, mark) {
  return {...mark,id,name,books:[work.title],...evidence(work,where,text)};
}
function alleys() {
  const claim = (...args)=>note(novel,...args);
  const tint = "teal";
  const windowArch = K.opening(96,258,120,125,"round");
  const marks = [
    words(256,90,"Late morning",29,tint,"heading"),
    words(256,142,"Above the Earl",36),
    words(1144,90,"Early evening",29,"red","heading"),
    words(1144,142,"In the shortcut",36),
    rule([[53,184],[453,184]],1.4), rule([[947,184],[1347,184]],1.4),

    // The room, an open window and the arc of a throw. Its end is the
    // surface of the alley. The chapter gives no connection to the grate.
    cut(box(66,225,187,447),tint),
    cut(windowArch,"ink",3,"paper"),
    rule([[96,324],[216,324]],4), rule([[156,258],[156,382]],4),
    cut(box(79,383,176,14),"ink",2,"paper"),
    times(9,i=>rule([[66,415+i*28],[253,415+i*28]],1,tint)),
    times(8,i=>times(3,j=>{
      const x = 88+61*j+(i%2)*30;
      return rule([[x,415+i*28],[x,443+i*28]],1,tint);
    })),
    rule([[173,358],[234,353],[273,346]],7),
    claim("window","The bedpan","block 2, his room",
      "Warden tips the contents of his bedpan into the alley below his window. He tells us nothing about where the waste goes next.",
      cut([[253,300],[321,333],[302,358],[267,349],[244,330]],tint,4)),
    cut(K.arrow(smooth([[320,352],[355,379],[382,442],[396,526],[398,660]],12),
      {tail:5,neck:12,head:49,length:44}),tint,3),
    rule([[55,674],[441,674]],5),rule([[56,688],[441,688]],1.8),
    claim("street","The alley below","blocks 2–3, the view outside",
      "The market lies east and crates are going north. The alley beneath the window has no name.",
      card([56,712,387,107],"The alley below","Waste from the room",34,tint)),

    // A different vessel, now containing the supper he had meant to eat.
    claim("pot","A pot of beef","block 32, the stand",
      "By the time the errands are over Warden wants supper. He buys a pot of beef in chilli sauce before trying to save time.",
      card([950,204,390,82],"Beef in chilli sauce","Bought on the way",33,"red")),
    rule(smooth([[1305,362],[1331,381],[1317,422],[1278,418]],6),8),
    claim("dinner","The lost appetite","blocks 32–35, supper",
      "After the discovery he cannot eat. The last act of the chapter is his disposal of the meal.",
      cut([[1170,414],[1307,345],[1297,447],[1225,476]],"red",4)),
    rule([[1157,418],[1311,340]],8,"red"),
    times(4,i=>rule(smooth([[1193+i*26,363-i*13],[1189+i*26,352-i*13],[1194+i*26,340-i*13]],5),2,"red")),
    cut(K.arrow(smooth([[1162,440],[1106,467],[1067,526],[1050,654]],10),
      {tail:5,neck:12,head:49,length:44}),"red",3),
    cut(box(958,672,382,34),"ink",2,"paper"),
    times(13,i=>rule([[967+29*i,703],[981+29*i,674]],6)),
    claim("grate","The sewer grate","block 35, last sentence",
      "Only the grate is given. Nothing traces an outlet or a connection to either the Earl or Tara’s home.",
      card([956,719,380,102],"The sewer grate","No outlet in sight",34,"red")),

    claim("home","Outside her house","block 14, the dockworker’s child",
      "Tara disappeared outside her house three days before the conversation. This is a place Warden remembers hearing about. We do not see him visit it.",
      card([517,229,366,108],"Tara’s home","Missing from the alley",38,"gold","page")),
    claim("bar","At breakfast","blocks 13–15, the patron",
      "A patron wants news of the girl. The question silences Adolphus. The search has turned up nothing.",
      card([510,416,380,98],"The question at the bar","Has anyone heard?",29,"ink","plain")),
    claim("child","Is it Tara?","blocks 32–34, the shortcut",
      "In the shortcut Warden sees a child’s body for himself. He thinks he recognizes Tara. The chapter leaves that identification open and never identifies the shortcut with the alley outside her home.",
      {...card([489,613,422,137],"Tara?","A body in the shortcut",57,"red","round"),weight:4}),
    claim("days","The three days","blocks 13–14",
      "At breakfast Warden counts three days since the disappearance. The people of Low Town have been looking for her.",
      {mark:"link",from:"home",to:"bar",arrow:"end",label:"Three days",size:22,weight:2,tint:"gold"}),
    claim("possible","A possible answer","blocks 14 and 34",
      "The name connects a disappearance with a discovery. The line follows Warden’s thought. Nobody describes the child travelling between the two places.",
      {mark:"link",from:"bar",to:"child",line:"dashed",weight:3,tint:"red",arrow:"end"}),
    rule([[69,842],[1331,842]],1.5),
    words(700,900,"Three days later, still a question.",34,"ink","caption"),
  ];
  return sheet(novel,"-alleys","An alley and a name",
    "The two throws frame the chapter. The middle line follows a question. Open the child’s name to see how far the discovery answers it.",
    {chart:"diagram",archetype:"board",cartouche:[700,109],spec:marks.flat(Infinity)},
    [],"Three mentions of alleys, with no proof that any two are the same. The two street sections and arcs are schematic.");
}

function expressions() {
  const clue = (...args)=>note(story,...args);
  // The repeated eyes hold still. Only the line of the mouth changes.
  function face(x, y, bend, tint) {
    const outline = smooth([[-99,-76],[-94,-21],[-84,26],[-51,74],[-20,96],[9,102],[35,92],[77,44],[93,-25],[99,-76]].map(([u,v])=>[x+u,y+v]),8);
    return [
      rule(outline,3,tint),
      cut([[x-143,y-73],[x+134,y-83],[x+146,y-71],[x+24,y-64],[x-128,y-62]],tint,3),
      cut([[x-90,y-78],[x-82,y-106],[x+79,y-114],[x+88,y-85]],tint,3),
      rule([[x+4,y-21],[x-9,y+12],[x+8,y+13]],2,tint),
      [-1,1].map(sign=>{
        const u = x+51*sign;
        return [
          rule(smooth([[u-28,y-27],[u,y-36],[u+28,y-27]],6),4,tint),
          cut(smooth([[u-21,y-17],[u-8,y-22],[u+5,y-22],[u+21,y-16],[u+8,y-10],[u-8,y-10]],5,true),tint,2,"paper"),
          cut(ring(u,y-16,4,5,16),tint,3),
          [[12,9],[2,3],[-7,8],[0,14],[21,5]].map(([dx,dy])=>rule([[u+dx,y+dy],[u+dx+1,y+dy]],2.4,tint)),
        ];
      }),
      rule(smooth([[x-44,y+36],[x-24,y+36+bend*.84],[x,y+36+bend],
        [x+24,y+36+bend*.84],[x+44,y+36]],5),5,tint),
    ];
  }
  const marks = [
    clue("accent","His voice","under the high line",
      "He says he grew up nearby and has been away about fifteen years. Geraldine, usually so good at placing a voice, cannot hear where he comes from.",
      card([479,50,352,117],"An elusive accent","He says he grew up here",33,"ink")),
    clue("turn","His way home","after the canal",
      "He makes a turn as if by long habit. She has offered him plenty of services but he has no need of a guide.",
      card([948,50,377,117],"An easy turn","He knows the way",33,"teal")),
    rule([[440,45],[440,173]],1.3),rule([[890,45],[890,173]],1.3),
    rule([[58,203],[1342,203]],1.3),
    words(241,263,"Quay",24,"gold","heading"),words(700,263,"Tower",24,"blue","heading"),
    words(1159,263,"After the fight",24,"red","heading"),
    face(241,392,17,"gold"),face(700,392,0,"blue"),face(1159,392,-15,"red"),
    clue("smile","A smile, or a smirk?","stepping off the boat",
      "Even the first expression admits another reading. Geraldine sees the kind of man she has spent all morning waiting for.",
      card([52,526,378,113],"A smile","Geraldine sees easy money",40,"gold")),
    clue("crane","The Crane","touching the tower",
      "The man’s smile disappears. She has guessed the magician’s name wrong. Her mark knows it. He still has not given her his own.",
      {...card([479,529,442,132],"The Crane","He stops smiling",48,"blue","round"),weight:4}),
    clue("frown","His first frown","the dead stranger",
      "Wren closes a dead man’s eyes. Now she sees him frown. His smile had gone at the tower well before this.",
      card([968,526,382,113],"A frown","He closes a stranger’s eyes",40,"red")),
    clue("name","Wren Gustav","McCourt’s men",
      "The man gives his name in answer to one of McCourt’s men. Geraldine hears it. He is addressing the men who have surrounded them.",
      card([499,784,402,110],"Wren Gustav","To McCourt’s men",39,"ink","page")),
    clue("order","The two names","at the tower, before the fight",
      "The first name belongs to the magician. The second belongs to the traveller. The correction comes first.",
      {mark:"link",from:"crane",to:"name",label:"Then his own name",arrow:"end",size:24,weight:3,tint:"blue"}),
    // A cane as seen at the quay, then the blade it concealed.
    rule([[94,733],[378,733]],8,"gold"),cut(ring(90,733,15,15,22),"gold",4),
    rule([[124,721],[124,745]],4,"ink"),
    words(241,825,"She sees a cane",29,"gold","caption"),
    rule([[997,733],[1070,733]],8,"ink"), rule([[1071,706],[1071,760]],6,"gold"),
    cut([[1079,723],[1291,723],[1322,736],[1079,743]],"red",3),
    words(1159,825,"She sees the blade",29,"red","caption"),
    clue("cane","The cane at rest","on the quay",
      "The visitor leans on his cane and takes in the air. The weapon it hides is still out of sight.",
      card([74,849,333,56],"Off the boat","",24,"ink")),
    clue("blade","What the cane hides","in the fight",
      "The man with the trench blade forces Wren to draw the sword inside his cane. Geraldine knows neither this weapon nor his way of using it.",
      card([993,849,330,56],"During the fight","",24,"ink")),
  ];
  return sheet(story,"-face","Before the frown",
    "At the water Geraldine sees an opportunity. At the tower she hears him correct her. Follow the two names down the middle. His frown comes later, after the fight.",
    {chart:"diagram",archetype:"board",cartouche:[240,106],spec:marks.flat(Infinity)},
    [],"The faces are signs for expressions Geraldine observes. The hat, freckles and cane come from the opening walk. The cane and blade compare first impressions with what she learns in the fight.");
}
// Validate pairs first. Keep the shared vertices named on disk.
function write(dir, drawing) {
  const {spec} = writeSheet(dir, drawing);
  if (drawing.anchors) {
    const names = new Map(Object.entries(drawing.anchors).map(([k, v]) => [v,k]));
    const map = JSON.parse(fs.readFileSync(spec,"utf8"));
    writeJSON(spec,{...map,anchors:drawing.anchors});
    for (const key of ["places","passages","land"]) {
      const values = JSON.stringify(drawing[key], (_,v) => names.get(v) ?? v);
      writeJSON(path.join(dir,map[key]),JSON.parse(values));
    }
  }
  const [world] = require("../data").compile({spec}).worlds;
  const {plateLimit,renderThumbSVG} = require("../build");
  const bytes = Buffer.byteLength(renderThumbSVG(world));
  if (bytes >= plateLimit(world)) throw Error(drawing.id + " exceeds the library limit");
  console.log(drawing.id,bytes,"bytes");
}
const dir = process.argv[2];
for (const drawing of [warden(),geraldine(),wardenTime(),courtTime(),alleys(),expressions()]) {
  if (!dir || path.basename(dir) === drawing.id) write(dir || path.join("data", drawing.id), drawing);
}
