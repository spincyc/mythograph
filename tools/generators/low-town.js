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

// UK ebook samples. Number prose paragraphs within each chapter, skipping
// the chapter numeral. Keep both samples independent of the US walk.
const killing = {
  id:"low-town-locket", title:"Tomorrow, the Killing", locator:"Chapter ",
  question:"What does Warden agree to do at the study door?",
  sources:["https://cdn.vivlio.com/product/v1/be13997d-c83f-455a-bb22-299de027b245/sample?format=.epub"],
  limits:"Hodder & Stoughton ebook sample, chapters 1–2. Count paragraphs after each chapter number. Edwin’s account gives Warden a reason to look in Low Town. Neither man has seen Rhaine there.",
};
const waits = {
  id:"low-town-tin", title:"She Who Waits", locator:"Chapter ",
  question:"How much can the Professor tell Warden about the two red disks?",
  sources:["https://cdn.vivlio.com/product/v1/2a7b6b3a-57ee-4d7f-a344-eabd78c59c0b/sample?format=.epub"],
  limits:"Hodder & Stoughton ebook sample, chapters 1–3. Count paragraphs after each chapter number. Finding the tin does not establish whether Reinhardt took the drug or what caused the killing.",
};

// The portrait in the locket and the face Warden remembers are different.
// Only a lock of hair joins the two, with no second portrait inside the case.
function locket() {
  const turn = (...args)=>note(killing,...args);
  const shell = smooth([[700,303],[639,254],[552,249],[478,304],[461,402],[507,509],
    [593,593],[700,692],[806,593],[893,509],[939,402],[922,304],[848,249],[761,254]],9,true);
  const inset = shell.map(([x,y])=>[700+(x-700)*.90,449+(y-449)*.90]);
  const hair = smooth([[642,441],[612,427],[608,398],[641,363],[652,332],[689,315],
    [723,320],[754,343],[787,334],[809,360],[796,385],[825,406],[810,435],[828,469],
    [808,482],[816,521],[765,516],[713,485],[719,422],[682,382]],6,true);
  const marks = [
    words(227,98,"In the study",30,"blue","heading"), words(1173,98,"At the door",30,"red","heading"),
    rule([[58,146],[404,146]],2,"blue"), rule([[996,146],[1342,146]],2,"red"),
    turn("request","A father’s request","1 ¶¶53–65 · after the portrait",
      "Edwin believes his daughter left freely. As he speaks he revises the instruction to bring her home. He wants Warden to find her and ask her to return.",
      card([47,209,358,116],"Find Rhaine","Ask her to come home",35,"blue","page")),
    turn("doubt","Where to look","1 ¶¶63–65 · Low Town",
      "Edwin thinks he would know if she had stayed in her old circle. The quarrel suggests Low Town to him. He offers no sighting.",
      card([47,420,358,108],"Low Town?","Her father’s guess",34,"blue")),
    turn("refusal","No leverage","1 ¶87 · the refusal",
      "Warden knew Roland but knows nothing of his sister’s habits. Even if he could find her, he says he has no right to force her back.",
      card([47,614,358,123],"Warden refuses","He cannot compel her",32,"ink","box")),
    turn("guess","The district in doubt","1 ¶¶63–65 · the quarrel",
      "Only Edwin’s reasoning puts his daughter in the district.",
      {mark:"link",from:"request",to:"doubt",line:"dashed",arrow:"end",weight:3,tint:"blue"}),
    turn("limit","The limit of a search","1 ¶87 · even if he finds her",
      "A search may fail. Even success would leave the decision to Rhaine.",
      {mark:"link",from:"doubt",to:"refusal",arrow:"end",weight:3,tint:"ink"}),
    cut(ring(700,247,37,42,28),"gold",6,"paper"), cut(ring(700,247,24,28,28),"gold",3,"paper"),
    cut(shell,"gold",5), cut(inset,"gold",2,"paper"),
    times(12,i=>cut(ring(442,354+7*i,8,5,10),"gold",1.6)),
    cut(hair,"red",3),
    cut([[684,366],[671,385],[662,399],[662,419],[641,444],[656,451],[654,460],[660,465],
      [656,475],[662,489],[689,493],[687,515],[644,540],[699,575],[778,534],[733,506],[727,475],
      [752,440],[734,417],[715,399]],"ink",3,"paper"),
    rule([[670,420],[687,417],[679,424],[670,420]],3,"blue"),
    rule(smooth([[737,373],[765,389],[751,414],[787,457],[776,478],[797,512]],8),4,"red"),
    rule(smooth([[781,359],[765,370],[795,412],[777,426],[804,467]],7),3,"red"),
    turn("portrait","The unreliable portrait","1 ¶¶48–51 · the gold locket",
      "The general slides a miniature across his desk. Warden doubts the tiny painting will help him recognize Rhaine. Its red hair proves memorable all the same.",
      card([492,700,416,102],"Rhaine in gold","Can he trust the likeness?",33,"gold")),
    turn("eyes","A memory at the door","1 ¶¶89–92 · the brass handle",
      "Warden has left the locket behind. At the handle he remembers a man with the painted girl’s hair. Roland is the friend he has just been talking about.",
      card([995,209,358,116],"A man’s face","The same auburn hair",33,"red")),
    turn("listen","A limited offer","1 ¶93 · one last offer",
      "Warden offers to listen for news. He explicitly makes no promise. The general’s enthusiasm outruns the offer.",
      {...card([973,406,401,133],"Only to listen","He promises nothing",40,"red","round"),weight:4}),
    turn("hand","Back in his hand","1 ¶¶94–96 · the general rises",
      "Edwin presses the locket into Warden’s hand and offers to pay. Only then does Warden ask what the quarrel was about. Edwin calls his son’s death murder.",
      card([995,614,358,123],"The locket returns","Edwin offers to pay",30,"gold","box")),
    turn("change","A change of mind","1 ¶¶92–93 · the remembered face",
      "The image comes just before Warden speaks again.",
      {mark:"link",from:"eyes",to:"listen",arrow:"end",weight:3,tint:"red"}),
    turn("answer","Edwin’s response","1 ¶¶93–94 · at the door",
      "Warden gets the locket back. The passage records an offer of payment.",
      {mark:"link",from:"listen",to:"hand",arrow:"end",weight:3,tint:"gold"}),
    rule([[55,837],[1345,837]],2),
    words(700,892,"He can carry her portrait. Rhaine chooses whether to return.",35,"ink","caption"),
  ];
  return sheet(killing,"","A promise withheld",
    "Follow the locket from the desk to Warden’s hand. The dashed arrow marks a guess. The face at the door comes to him in memory.",
    {chart:"diagram",archetype:"board",cartouche:[700,101],spec:marks.flat(Infinity)},[],
    "The profile imagines the miniature. The chapter supplies the gold heart, hair and eyes.");
}

function redFever() {
  const ask = (...args)=>note(waits,...args);
  // The open tin is a large cutaway. Its two disks have no inscriptions.
  const tin = (left,top,w,h,chamfer) => {
    const r=left+w, b=top+h, d=chamfer;
    return [[left+d,top],[r-d,top],[r,top+d],[r,b-d],[r-d,b],[left+d,b],[left,b-d],[left,top+d]];
  };
  const marks = [
    words(244,105,"Who holds it?",27,"teal","heading"),
    words(1147,105,"Street talk",27,"gold","heading"),
    rule([[54,153],[419,153]],1.8,"teal"),rule([[981,153],[1346,153]],1.8,"gold"),
    ask("pocket","A winter coat","1 ¶59 · the windowless bedroom",
      "By candlelight Warden searches a closet propped on a crate. He takes the tin from the coat’s front pocket.",
      card([52,213,345,107],"A coat pocket","Warden finds the tin",33,"teal","page")),
    ask("look","A second look","3 ¶50 · in the Professor’s room",
      "Warden tosses the tin over. The Professor rattles it by his ear before opening it. He wants to know where Warden got it.",
      card([52,405,345,104],"The Professor","He looks inside",33,"teal")),
    ask("keep","Can he keep it?","3 ¶¶77–80 · the request",
      "Warden still needs what is inside. The Professor holds on a moment longer, then gives the tin back. Warden puts it in his satchel.",
      card([52,592,345,109],"Back to Warden","Into his satchel",32,"teal","box")),
    ask("pass","A toss across the room","1 ¶59 and 3 ¶50 · the same tin",
      "Warden says where the tin came from in his narration. He gives the Professor a joke for an answer.",
      {mark:"link",from:"pocket",to:"look",arrow:"end",weight:4,tint:"teal"}),
    ask("returned","A loan for a look","3 ¶¶77–80 · after the questions",
      "The Professor asks to keep the tin. Its return settles the question.",
      {mark:"link",from:"look",to:"keep",arrow:"end",weight:4,tint:"teal"}),
    cut(tin(450,202,500,211,26),"ink",4), cut(tin(465,217,470,181,19),"ink",2,"paper"),
    [515,791].map(x=>cut(box(x,406,94,25),"ink",3)),
    cut(tin(450,425,500,258,27),"ink",5), cut(tin(466,441,468,226,21),"ink",2,"paper"),
    cut(box(644,677,112,17),"ink",2),
    ask("name","A borrowed name","3 ¶¶56–58 · the old epidemic",
      "The Professor gives the drug a street name. It brings back the epidemic that killed Warden’s family when he was a small child.",
      card([480,242,440,125],"Red fever","The name he knows",48,"red")),
    [591,809].map(x=>[cut(ring(x,555,91,91,45),"red",5),rule(K.arc(x,555,75,75,200,304,20),7,"red")]),
    ask("price","The quoted price","3 ¶¶59–62 · out of reach",
      "The Professor quotes one argent for a dose. He says that is beyond his means. Warden says he has not tried it.",
      card([995,203,352,109],"One argent","His price for a dose",34,"gold")),
    ask("names","Two possible sellers","3 ¶¶63–68 · what he has heard",
      "The Professor has heard that Truss has some and is less sure of Gerald the Idle. He rules out both as makers or importers.",
      card([990,390,362,136],"Word of Truss","Less certain of Gerald",32,"gold","page")),
    ask("unknown","The source stays open","3 ¶¶67–73 · who brings it in",
      "The Professor cannot identify the supplier. A syndicate and a newcomer are possibilities raised in conversation.",
      card([995,610,352,101],"Who supplies it?","He cannot say",31,"ink","box")),
    ask("rumour","Names by hearsay","3 ¶¶63–68 · the source",
      "A lead on who might sell it does not identify who makes it.",
      {mark:"link",from:"names",to:"unknown",line:"dashed",arrow:"end",weight:3,tint:"gold"}),
    rule([[58,757],[1342,757]],1.6),
    ask("coins","What Warden pays","3 ¶76 · beside the candle",
      "Warden sets down one argent and then another. The Professor has already opened the tin. Nobody sells Warden a disk.",
      card([74,793,461,113],"Two coins left","Beside the candle",32,"teal")),
    [650,750].map(x=>[cut(ring(x,850,41,41,30),"gold",4),cut(ring(x,850,31,31,30),"gold",2,"paper")]),
    ask("purse","What the Professor returns","3 ¶¶83–86 · the parting joke",
      "The Professor tosses back Warden’s purse after he has already returned the tin. The text leaves the instant of the theft unobserved.",
      card([864,793,461,113],"One purse returned","A pickpocket’s farewell",32,"ink")),
  ];
  return sheet(waits,"","A name for the disks",
    "Read down the left for the tin and down the right for what the Professor has heard. Compare the price he quotes with the coins Warden leaves behind.",
    {chart:"diagram",archetype:"board",cartouche:[700,97],spec:marks.flat(Infinity)},[],
    "The enlarged tin and coins compare what changes hands. The chapter gives the number of disks and their colour. The hinge and arrangement are imagined.");
}

const {chair,hearth,shelf,candle} = require("../kit/figures");
const timber = "#7b4734", pine="#346058";
const floorboard = (x,y,w) => group(
  shape(box(x,y,w,14),"foundation",timber,"diagonal"),
  shape(box(x-3,y-3,w+6,5),"roof","#9e6740"));
const inside = (x,y,w,h,tint) => group(
  shape(box(x,y-h,w,h),"interior",tint),
  shape(box(x-5,y-h-8,w+10,10),"roof",timber),
  [x,x+w-10].map(u=>shape(box(u,y-h,10,h),"roof",timber)),floorboard(x,y,w));
const fixture = (x,y,s,tint,flip) => group(
  chair(x,y,{scale:s,flip}),man(x,y,{pose:"sit",scale:s,tint,flip}));
const roomsPlan = (work,suffix,name,reading,anchors,scene,split,places,route,passages,limit)=>({
  ...sheet(work,suffix,name,reading,
    {chart:"land",survey:true,climate:"none",panels:{y:[split]},allEstimated:true,
      cartouche:[287,67],compass:[1230,129]},[route],limit),
  anchors,places,scene,passages,land:{coast:[]},
});

function study() {
  const split=556, y=445, bar=838;
  // The way back through the hall runs left. In the pub the reader follows
  // the voices to the right. There is no street joining the two interiors.
  const anchors={wait:[438,y],desk:[959,y],handle:[674,y],hall:[306,y],
    exit:[137,y],earl:[273,bar],back:[1042,bar],stairs:[1301,bar-109]};
  const {wait,desk,handle,hall,exit,earl,back,stairs}=anchors;
  const heart = [[0,-8],[-6,-13],[-13,-11],[-17,-4],[-13,4],[0,17],[13,4],[17,-4],[13,-11],[6,-13]];
  const scene=group(
    frame(31,33,1369,split-16,gold),frame(31,split+15,1369,927,pine),
    inside(72,y,577,177,"#e0c493"),
    K.door(103,y-133,67,133,{tint:gold}), K.column(89,y-158,12,158),K.column(182,y-158,12,158),
    times(3,i=>group(K.column(232+64*i,y-154,11,154),shape(box(217+64*i,y-170,30,14),"roof",timber))),
    chair(427,y,{scale:6}),man(557,y,{scale:6,flip:true,tint:slate}),
    inside(647,y,678,215,"#ecd8a8"),
    K.door(648,y-163,78,163,{tint:timber}),shape(ring(668,y-66,8,8,14),"metal",gold),
    shelf(798,y,{scale:5.6,w:20,h:34,rows:4,tint:"#43352f"}),
    shelf(1250,y,{scale:5.6,w:20,h:34,rows:4,tint:"#43352f",seed:40}),
    hearth(964,y,{scale:6,w:32,h:33,lit:false}),
    K.window(1080,y-184,83,123,{style:"vault",tint:"#f3d279"}),
    fixture(888,y,6,rust,false),fixture(1062,y,6,slate,true),table(977,y,{w:25,scale:6}),
    shape(box(908,y-48,137,26),"roof",timber),
    [-1,1].map(i=>shape(ring(977+i*37,y-35,4),"metal",gold)),
    K.place(shape(heart,"metal",gold),962,y-69,{scale:.75}),
    onFoot([desk,handle,hall,exit],6),
    // The brass handle singled out at the point of departure.
    frame(579,58,1043,188,rust),shape(ring(634,120,31,31,22),"metal",gold),
    shape(ring(634,120,19,19,18),"roof",timber),shape(box(630,113,67,14),"metal",gold),
    inside(72,bar,1119,166,"#dabd91"),
    K.door(95,bar-117,58,117,{open:true}),
    [256,423,590].map(x=>table(x,bar,{w:22,scale:5,tint:timber})),
    shape(box(684,bar-52,159,52),"masonry",timber,"horizontal"),
    shape(box(675,bar-59,177,11),"roof",slate),
    man(722,bar,{pose:"walk",scale:5,tint:rust}),
    [[906,"#635143"],[966,"#655943"],[1028,"#725749"],[1131,pine]].map(([x,tint],i)=>
      man(x,bar,{pose:i===0?"point":"stand",flip:i===3,tint,scale:i===3?6:5})),
    K.stairs(1191,bar,110,109,10,{tint:"#b88764"}),
    onFoot([earl,back,[1191,bar],stairs],5),
  );
  const places={
    settlements:{"Drawing room":spot(wait,22,48),"The desk":spot(desk,0,48),"Brass handle":spot(handle,0,48),
      "Long hall":spot(hall,0,48),"Gilded door":spot(exit,0,48),
      "Staggering Earl":spot(earl,0,46),"Back room":spot(back,0,46),"Warden’s room":spot(stairs,0,-45)},
    titles:{"Chapter 1 · Kor’s Heights":[277,234,0,24,"region"],"A hand on the door":[870,108,0,26,"plain"],
      "One small offer":[870,151,0,26,"warning"],"Chapter 2 · Low Town":[275,623,0,26,"region"],
      "He follows the voices":[710,630,0,26,"plain"],"A tax on pensions":[1094,630,0,28,"warning"]},
    regions:{"At the general’s":panel(0,0,1400,split),"At the Earl":panel(0,split,1400,960)},
  };
  const route=walk(killing,"Warden","Chapters 1–2 · Warden hears Roland’s name at the general’s house and again at the Earl.",[
    ["offer/wait","Drawing room","Yesterday’s letter","1 ¶¶2–8 · in the heat",
      "A summons signed by Edwin Montgomery brought Warden north. He waits under Botha’s eye. The drought in Low Town seems to him a mere inconvenience up here."],
    ["offer/desk","The desk","Gold across the desk","1 ¶¶20–24, 48–57 · the study",
      "Edwin sits across from Warden and gives him a miniature to examine. His daughter has been missing for two days. He thinks she left of her own will.",
      [target("Rhaine’s portrait","-locket?item=portrait")]],
    ["offer/handle","Brass handle","A hand on the door","1 ¶¶87–96 · about to leave",
      "Warden has refused. At the handle a remembered face stops him. He offers to listen for news. Edwin presses the locket into his hand.",
      [target("What he offers","-locket?item=listen"),target("The quarrel","-locket-timeline?event=row")]],
    ["offer/hall","Long hall","Past Botha","1 ¶97 · leaving",
      "Warden passes Botha again and takes the long hall to the front room."],
    ["offer/street","Gilded door","Into the sun","1 ¶97 · the street",
      "He steps outside wishing he could undo the last few minutes."],
    ["offer/earl","Staggering Earl","An empty room","2 ¶¶1–3 · the return",
      "Low Town feels hotter still. Inside the cool common room the tables and counter stand unattended."],
    ["offer/association","Back room","Three visitors","2 ¶¶3–11, 25–29, 37–43 · behind the counter",
      "The three men are here for Adolphus. When they leave he defends Roland, founder of the Veterans’ Association, and objects to taxing the pension.",
      [target("The pension","-locket-timeline?event=pension")]],
    ["offer/room","Warden’s room","Out of the suit","2 ¶49 · narrow stair",
      "The clothes he wore for the general come off upstairs. He goes back out in his usual clothes."],
  ]);
  return roomsPlan(killing,"-study","Two visits, one name",
    "Read back from the desk to the gilded door, then follow the voices inside the Earl. Edwin speaks of his son. Adolphus remembers a man who stood up for soldiers.",
    anchors,scene,split,places,route,[
      {from:"Drawing room",to:"The desk",via:[handle]}, {from:"The desk",to:"Brass handle",via:[[804,y]]},
      {from:"Brass handle",to:"Long hall",via:[wait]}, {from:"Long hall",to:"Gilded door",via:[[215,y]]},
      {from:"Gilded door",to:"Staggering Earl",directed:true,break:"Chapters 1–2 · Warden describes the return without naming the intervening streets."},
      {from:"Staggering Earl",to:"Back room",via:[[700,bar]]},
      {from:"Back room",to:"Warden’s room",via:[[1191,bar]]}],
    "Two imagined elevations. The furniture and exits follow the chapters. The red lines trace the order of rooms without assigning bearings or lengths.");
}

function bedroom() {
  const y=425, z=831, split=514;
  const anchors={stairs:[206,y],door:[397,y],stool:[639,y],wardrobe:[1177,y],
    canal:[140,z],stoop:[517,z],room:[937,z]};
  const {stairs,door,stool,wardrobe,canal,stoop,room}=anchors;
  const scene=group(
    frame(32,35,1368,split-14,slate),frame(32,split+13,1368,923,rust),
    inside(65,y,295,182,"#c99271"),inside(357,y,470,199,"#edce99"),
    inside(824,y,503,199,"#6c5043"),
    man(122,y,{scale:6,hat:"cap"}),man(204,y,{scale:6,hat:"cap",pose:"point"}),
    man(279,y,{scale:6,hat:"cap",flip:true}),
    K.door(365,y-155,71,155,{style:"flat",open:true}),
    man(493,y,{scale:6,tint:rust,pose:"walk"}),
    times(3,i=>line(K.arc(437,y-90,16+10*i,16+10*i,136,224,8),2,"shaft")),
    chair(639,y,{scale:5,back:5}),shape(box(703,y-121,90,9),"roof",timber),
    shape([[722,296],[715,278],[719,268],[734,268],[738,277],[732,296]],"glass","#716055"),
    times(3,i=>line([[725,270],[713+13*i,250],[709+13*i,253]],2)),
    [754,769].map(x=>shape(ring(x,295,6),"metal",gold)),
    bed(935,y,{scale:6,w:29}),
    shape([[1008,303],[1111,238],[1281,413],[1057,413]],"interior","#e0ad63"),
    candle(1008,y-67,{scale:6,h:6}),man(986,y,{tint:rust,scale:6,pose:"hold"}),
    crate(1231,y,{scale:5.5}),shape(box(1098,y-46,12,46),"roof",timber),
    K.place(group(shape(box(-87,-158,174,160),"roof",timber),
      shape(box(-78,-150,156,143),"interior","#413b35"),
      shape(box(-72,-135,144,5),"metal",gold),
      shape([[-48,-104],[-14,-126],[14,-126],[48,-104],[63,-55],[46,-49],[35,-73],[40,-16],[-40,-16],[-35,-73],[-46,-49],[-63,-55]],"interior",pine),
      shape(box(-30,-66,25,22),"roof","#213e38"),
      shape(box(-27,-73,18,16),"metal",gold),line([[0,-125],[0,-16]],1.7)),
    1178,y-44,{turn:1}),
    onFoot([stairs,door,stool,wardrobe],6),
    // At the Professor’s a match brings a room into view for a second time.
    shape(box(65,740,142,94),"water","#528a90","wave"),
    shape(box(207,730,18,104),"foundation",slate,"brick"),
    times(4,i=>group(
      shape(box(237+i*49,708-i%2*35,45,122+i%2*35),"masonry","#975b45","brick"),
      K.roof(237+i*49,708-i%2*35,45,32,{tint:slate}),
      times(2,j=>K.window(244+i*49+j*18,726-i%2*35,12,33,{style:"round",bars:false,tint:"#443932"})))),
    floorboard(227,z,362),inside(590,z,739,210,"#6a564d"),
    K.door(609,z-142,73,142,{style:"flat",open:true}),
    [442,511,567].map(x=>group(chair(x,z,{scale:5,back:5}),man(x,z,{scale:5,pose:"sit",tint:slate}))),
    K.place(shape(box(-29,-145,58,145),"roof","#996b46","horizontal"),717,z,{turn:-12}),
    shape(ring(1062,z-128,135,78,30),"interior","#c28c4e"),
    shape(ring(1062,z-128,88,57,24),"interior","#ecc775"),
    table(1050,z,{scale:7,w:23}),candle(1062,z-65,{scale:7,h:7}),
    chair(925,z,{scale:7,back:5}),man(925,z,{scale:7,tint:rust,pose:"sit"}),
    shape(box(1164,z-113,100,112),"interior",pine,"diagonal"),
    man(1196,z,{scale:7,pose:"sit",flip:true,tint:"#765177"}),
    [-1,1].map(i=>shape(box(1198+i*40,z-55,24,55),"interior",pine)),
    shape(box(1139,z-69,42,31),"metal","#d0c8a4"),
    [-1,1].map(i=>shape(ring(1160+i*10,z-53,7),"roof",rust)),
    onFoot([canal,stoop,room],5),
  );
  const places={
    settlements:{"Second stairwell":spot(stairs,0,45),"Unlocked door":spot(door,13,45),
      "Living room":spot(stool,0,45),"Bedroom":spot(wardrobe,0,45),
      "Canal":spot(canal,0,47),"The stoop":spot(stoop,0,47),"Professor’s room":spot(room,55,47)},
    titles:{"Chapter 1 · Near the docks":[811,101,0,26,"region"],
      "No sign of a struggle":[653,190,0,23,"plain"],
      "A winter coat":[1027,190,0,27,"warning"],
      "Chapter 3 · North by the canal":[279,584,0,25,"region"],
      "Another candle":[857,586,0,24,"plain"],"The same tin":[1198,586,0,29,"warning"]},
    regions:{"Reinhardt’s flat":panel(0,0,1400,split),"To the Professor":panel(0,split,1400,960)},
  };
  const route=walk(waits,"Warden","Chapters 1 and 3 · Two rooms lit by matches, one small object.",[
    ["tin/guards","Second stairwell","The guards wait","1 ¶¶20–28 · upstairs",
      "The lieutenant has heard that a girl ran through the streets crying out about blood. He asks Warden to talk to her father.",
      [target("What the guard heard","-tin-timeline?event=guard")]],
    ["tin/door","Unlocked door","No answer","1 ¶¶29–31 · three knocks",
      "Warden announces himself and goes in alone. The guards had been preparing to break down a door that was already unlocked."],
    ["tin/stool","Living room","Reinhardt’s account","1 ¶¶34–36, 45–51, 58 · the stool",
      "Warden finds Gertrude dead. Reinhardt can remember what he did but cannot explain it. Warden sees no broken furniture or crockery."],
    ["tin/coat","Bedroom","Four matches","1 ¶¶59–60 · the closet",
      "It takes three matches to find a candle and another to light it. In a coat pocket he finds a tin containing two red disks.",
      [target("From coat to satchel","-tin?item=pocket")]],
    ["tin/canal","Canal","Towards Hempden","3 ¶¶1–4 · leaving the bar",
      "Warden follows the canal north from the docks towards the industrial districts. He remembers when the ironworks here still offered a living."],
    ["tin/stoop","The stoop","Three men","3 ¶¶5–10 · the stairs",
      "One of three men leans aside. Warden moves the broken door himself, then knocks at the end of the hall."],
    ["tin/professor","Professor’s room","Another match","3 ¶¶14–22, 50, 56 · a green chair",
      "The Professor lights a candle. He opens the tin Warden tosses him and gives the drug its street name.",
      [target("Where does it come from?","-tin?item=unknown"),target("The old epidemic","-tin-timeline?event=plague")]],
  ]);
  return roomsPlan(waits,"-rooms","By the light of a match",
    "Follow Warden indoors twice. One candle reveals the coat with the tin. Another lights the table where he leaves two coins.",
    anchors,scene,split,places,route,[
      {from:"Second stairwell",to:"Unlocked door",via:[[311,y]]},
      {from:"Unlocked door",to:"Living room",via:[[523,y]]},
      {from:"Living room",to:"Bedroom",via:[[825,y]]},
      {from:"Bedroom",to:"Canal",directed:true,break:"Chapters 1–3 · Warden goes on his rounds, visits Mazzie and stops for a drink before following the canal."},
      {from:"Canal",to:"The stoop",via:[[286,z]]},{from:"The stoop",to:"Professor’s room",via:[[684,z]]}],
    "Imagined sections in reading order. The canal and old ironworks set the scene. Distances, room layouts and clothing are illustrative. Warden appears twice upstairs to show two moments.");
}

// In the telling the morning starts twice. A visit already under way makes
// room for yesterday’s summons and, later, an earlier quarrel.
function montgomeryTime() {
  const segments=[{id:"turns",mode:"linear",t0:0,t1:15}];
  return timeline(killing,"Before the offer",
    "Read across for the telling, up for the order of events. Edwin reports the quarrel early in the interview. Warden learns its subject only after he offers to help.",
    {
      archetype:"warp",calendar:"Tomorrow, the Killing · Chapters 1–2",
      chronology:{
        basis:"Chapter 1 opens with Warden waiting. The letter came yesterday. Edwin says his daughter has been gone two days. His report of the quarrel sends the telling further back.",
        uncertainty:"The steps show order only. Edwin believes Rhaine left voluntarily. His description of Roland’s death tells us what the quarrel concerned. It leaves the facts of the death open.",
        travel:"Chapter 1 ends in the street. Chapter 2 resumes in Low Town and takes Warden through the empty bar to the voices behind it.",
        refs:[0],
      },
      warp:{mode:"narrative",readingScale:{unit:"passage",segments,xLeft:173,xRight:1360},
        storyScale:{unit:"sequence",segments,yBottom:876,yTop:126},storyLabel:"Order of events",
        storyTicks:ticks([[2,"Two days"],[3,"Yesterday"],[5,"The study"],[8,"Refusal"],[10,"The door"],[12,"Low Town"],[14,"The tax"]])},
      axis:{label:"Reading order",ticks:ticks([[1,"Heat"],[3,"Desk"],[5,"Absence"],[8,"Refusal"],[11,"Quarrel"],[14,"Pension"]])},
      eras:[{id:"visit",label:"Kor’s Heights · Chapter 1",t0:0,t1:11.5},
        {id:"pub",label:"Low Town · Chapter 2",t0:11.5,t1:15}],
      annotations:[
        {at:[624,162],width:322,title:"The general’s account",text:"Edwin says Rhaine finished school six months ago and has resisted being married off. We hear only his side of their argument."},
        {at:[249,360],width:315,title:"A summons recalled",text:"A man in crimson livery came to the Earl. Warden nearly sent him away. By the time he tells us, he is already waiting to see the general."},
        {at:[1018,555],width:308,title:"What the fight was about",text:"Only after the offer does Edwin name his son’s death as the cause of the quarrel. He calls it murder."},
      ],
    },
    [["now","The visit",rust],["then","Before the visit",slate],["pub","At the Earl",pine]],
    [
      ["heat","now","In the heat","Morning","1 ¶¶2–3 · waiting","Warden is already at the mansion in Kor’s Heights.",4],
      ["letter","then","A summons","Yesterday","1 ¶3 · the letter","Edwin’s letter requested a meeting the following morning.",3,"milestone","flashback"],
      ["desk","now","Across the desk","After the bell","1 ¶¶15–24 · the study","Botha admits Warden. He sits opposite the general.",5],
      ["gold","now","The miniature","In the study","1 ¶¶48–51 · the drawer","Edwin shows Warden his daughter’s likeness in a gold locket.",6],
      ["gone","then","Rhaine missing","Two days earlier","1 ¶¶53–57 · the absence","Edwin says she has been missing for two days. He thinks she chose to go.",2,"milestone","flashback"],
      ["row","then","The quarrel","Before she went missing","1 ¶¶59, 65 · Edwin’s account","Edwin takes the quarrel as the occasion of her departure. He has yet to say what they argued about.",1,"milestone","flashback"],
      ["ask","now","Ask her back","In the study","1 ¶¶63–65 · the request","He wants Warden to find Rhaine in Low Town and ask her to come home.",7],
      ["refusal","now","No leverage","Sitting down","1 ¶87 · a refusal","He knows neither her friends nor her habits. Even if he found her he could not force her home.",8],
      ["face","now","A face returns","At the door","1 ¶92 · the handle","Warden pictures a man with the same hair as the woman in the locket.",9],
      ["offer","now","Only to listen","At the door","1 ¶¶93–94 · the locket","Warden offers to listen for news. He makes no promise.",10],
      ["murder","now","Her brother","After the offer","1 ¶¶95–96 · a last question","The general says the quarrel concerned her brother’s murder. This is his description of the death.",11,"revelation"],
      ["voices","pub","Voices","Back at the Earl","2 ¶¶1–5 · the counter","Warden follows the sound to Adolphus and three visitors.",12],
      ["invite","pub","An invitation","Before they go","2 ¶¶25–26 · Hroudland","Hroudland invites Adolphus to a meeting of the Veterans’ Association.",13],
      ["pension","pub","Roland again","After they go","2 ¶¶37–43 · the pension","Adolphus defends Roland and resents the proposed tax. Warden recalls that Roland founded the Association.",14],
    ],[
      ["heat","letter","retrograde","The letter","1 ¶¶2–3","The heat brings the telling back to yesterday’s summons."],
      ["gold","gone","retrograde","Two days","1 ¶¶48–57","The miniature introduces the news of an absence."],
      ["row","ask","time-jump","His request","1 ¶¶59–65","Edwin asks Warden to find his daughter."],
    ]);
}
function professorTime() {
  return timeline(waits,"How news travels",
    "Start with two versions of a child’s alarm. Follow what Warden sees and what the Professor has heard. The tin comes back before the purse.",
    {
      archetype:"chronicle",calendar:"She Who Waits · Chapters 1–3",
      chronology:{
        basis:"The order follows disclosure. Karl repeats an alarm near noon in chapter 1. After Wren’s lesson in chapter 2, Warden leaves a bar around dinner time in chapter 3 and visits the Professor.",
        uncertainty:"A step is a passage. The two reports about Reinhardt’s daughter have no common clock. A childhood epidemic enters the telling when Warden hears the name of the drug.",
        travel:"The rounds and Mazzie’s lesson intervene between the flat and the walk north beside the canal. The Professor names possible sellers. No visit to either follows in chapter 3.",
        refs:[0],
      },
      scale:{unit:"passage",xLeft:166,xRight:1363,segments:[{id:"order",mode:"linear",t0:0,t1:17}]},
      axis:{label:"Order of disclosure",ticks:ticks([[1,"Noon"],[4,"The stool"],[6,"Coat"],[8,"Canal"],[11,"The name"],[14,"Coins"],[16,"Purse"]])},
      eras:[{id:"flat",label:"1 · The alarm",t0:0,t1:6.5},{id:"lesson",label:"2 · Cards",t0:6.5,t1:7.5},
        {id:"teach",label:"3 · An old teacher",t0:7.5,t1:17}],
      annotations:[
        {at:[346,479],width:277,title:"Two tellings",text:"Karl reports a killing. The lieutenant has heard of a girl crying out about blood. Neither man has entered the flat with Warden."},
        {at:[526,238],width:264,title:"Who heard Sarah?",text:"Her father says she saw the killing. Her words reach Warden through other people."},
        {at:[950,741],width:305,title:"A familiar sound",text:"Warden knows the name of the epidemic that killed his family. It takes the Professor to tell him that the same name now sells a drug."},
      ],
    },
    [["word","Reports",slate],["object","Things in hand",rust],["walk","Warden",pine]],
    [
      ["karl","word","Karl","Near noon","1 ¶¶6–14 · the Earl","Karl reports what a child cried out in the street."],
      ["guard","word","The guard","On the stairs","1 ¶¶21–28 · the lieutenant","The officer has heard about a girl shouting about blood. He says she is at the station."],
      ["entry","walk","Inside alone","After three knocks","1 ¶¶29–35 · the door","Warden enters to find Gertrude dead and Reinhardt in a corner."],
      ["sarah","word","Sarah saw","On the stool","1 ¶¶45–51 · Reinhardt speaks","Reinhardt says Sarah saw him do it. Warden has yet to hear from her directly."],
      ["candle","object","A candle","After the guards enter","1 ¶¶54–59 · the bedroom","Warden uses a fourth match to light the candle."],
      ["tin","object","Two disks","In the coat","1 ¶59 · front pocket","He pockets a small tin with a pair of red disks inside."],
      ["lesson","walk","The cards","On his rounds","2 ¶¶9–14, 36–39 · Mazzie","At Mazzie’s lesson Wren guesses the last card wrong."],
      ["canal","walk","North","Around dinner time","3 ¶¶1–4 · the bar","Warden leaves the bar and follows the canal north."],
      ["catch","object","The catch","With the Professor","3 ¶50 · the tin","The Professor catches it and looks inside."],
      ["fever","word","Red fever","After a look","3 ¶¶55–56 · a name","The Professor tells Warden what people call the drug."],
      ["plague","walk","An old loss","A memory of childhood","3 ¶57 · the epidemic","The name takes him back to a childhood epidemic in which his parents and sister died.",null,"milestone","flashback"],
      ["price","word","One argent","A quoted price","3 ¶¶59–62 · a dose","The Professor says the price puts it beyond his reach."],
      ["sellers","word","Two leads","By hearsay","3 ¶¶63–68 · who sells","He has heard of Truss and possibly Gerald the Idle. He cannot identify the supplier."],
      ["coins","object","Two coins","Beside the candle","3 ¶76 · payment","Warden puts down an argent and then adds another."],
      ["satchel","object","The satchel","After a request","3 ¶¶77–80 · the tin","The Professor wants to keep the tin. Warden takes it back."],
      ["purse","object","His purse","Before he goes","3 ¶¶83–86 · parting","Another object flies back into Warden’s hand. The Professor still has the knack."],
    ],[
      ["karl","entry","causal","Breakfast waits","1 ¶¶13–16, 29–31","Karl’s news brings Warden to Reinhardt’s flat."],
      ["fever","plague","retrograde","Childhood","3 ¶¶56–57","The drug shares its name with the epidemic."],
      ["catch","fever","causal","Recognition","3 ¶¶50–56","Warden has brought the tin to someone who can name the contents."],
    ]);
}

// The genealogy grammar cites the people. Ties carry their passage in the
// note because the edge format has no separate source or locator fields.
const {tree} = require("../kit/tree");
function household(work,layout,people,ties) {
  const family=tree(layout);
  for (const [id,row,name,epithet,house,where,text,focus] of people) {
    family.person(id,row,name,epithet,{...evidence(work,where,text),house,
      w:238,h:84,size:18,major:true,...(focus && {solid:true})});
  }
  for(const [from,to,kind,label,where,text] of ties) {
    family.link(from,to,kind,{label,pinLabel:true,note:work.locator+where+" · "+text});
  }
  const {nodes,edges,crossings}=family.layout();
  if(crossings.length) throw Error(crossings.join("\n"));
  return {nodes,edges};
}
const caption=(x,y,text,size=24,italic=false)=>({at:[x,y],text,size,italic});
const inkPath=(list,fill,stroke="trim",weight=2)=>({
  path:"M"+points(list).map(a=>a.join(" ")).join(" L")+(fill?" Z":""),stroke,weight,...(fill && {fill}),
});
function montgomeryFamily() {
  const households=household(killing,{rows:[212,460,712],left:111,right:1289,gap:232},[
    ["mother",0,"Rhaine","The girl’s mother","house","1 ¶49 · naming his daughter","Edwin says she died giving birth. The girl carries her name."],
    ["edwin",0,"Edwin Montgomery","The general","house","1 ¶¶3, 49, 81–89 · the family","Edwin recalls how his son and he could agree on at least one thing. They both doted on Rhaine."],
    ["broker",0,"Iomhair Gilchrist","A list of three","visits","1 ¶¶73–77, 85 · the list","According to Edwin, Gilchrist put Warden first among three men who could help quietly."],
    ["daughter",1,"Rhaine Montgomery","Missing for two days","house","1 ¶¶49–57, 81 · daughter and sister","Edwin says his daughter idolizes her dead brother. She has yet to speak for herself here.",true],
    ["roland",1,"Roland Montgomery","Son and founder","house","1 ¶¶81–89 and 2 ¶¶38–41 · two memories","Edwin’s son and Warden’s friend founded the Veterans’ Association. Adolphus remembers him with admiration.",true],
    ["warden",1,"Warden","An old friend","visits","1 ¶¶87–94 · leaving the desk","Warden admits that Roland was his friend. He remembers both pleasure and pain."],
    ["hroudland",2,"Hroudland","The Association","visits","2 ¶¶6–8, 25 · the invitation","He offers fellowship to Warden but says he came for Adolphus."],
    ["adolphus",2,"Adolphus","Publican and veteran","earl","2 ¶¶3–5, 38–40 · after the men go","The pension means enough to Adolphus for him to argue with his old comrade."],
    ["adeline",2,"Adeline","Keeps the bar solvent","earl","2 ¶3 · the empty bar","Warden credits Adeline with keeping the business afloat. She is absent when he comes in."],
  ],[
    ["mother","daughter","parent","Mother","1 ¶49","Edwin names his daughter for her mother."],
    ["edwin","daughter","parent","Father","1 ¶49","The locket holds his daughter’s portrait."],
    ["edwin","roland","parent","Father","1 ¶¶81–89","Warden speaks to Edwin about his son."],
    ["broker","warden","bond","Recommends","1 ¶85","The recommendation reaches us through Edwin."],
    ["daughter","roland","kin","Brother and sister","1 ¶¶81, 96","Edwin describes his daughter’s devotion."],
    ["roland","warden","bond","Friends","1 ¶87","Warden acknowledges the friendship."],
    ["roland","adolphus","bond","Defended by","2 ¶¶38–40","Adolphus defends Roland’s ideas about standing up for veterans."],
    ["hroudland","adolphus","bond","Invites","2 ¶25","Hroudland tells Adolphus he is welcome at a meeting."],
    ["adolphus","adeline","marriage","Married","2 ¶3","Warden identifies his partner’s wife."],
  ]);
  const bands=[
    ["house","The general’s account",121,286],
    ["family","Siblings and a friend",383,542],
    ["earl","At the Staggering Earl",627,791],
  ].map(([id,label,top,bottom])=>({id,label,top,bottom,left:40,right:1360}));
  const vignettes=[
    {name:"The same name",...evidence(killing,"1 ¶49","Edwin explains who gave the missing girl her name."),marks:[
      caption(116,344,"Two Rhaines",20,true)]},
    {name:"A name heard twice",...evidence(killing,"1 ¶¶81–89 and 2 ¶¶38–43",
      "Warden hears of Roland from his father, then from a fellow veteran."),marks:[
      caption(700,860,"Roland founded the Association. Adolphus defends his cause.",30,true),
      inkPath([[104,847],[200,847]],null,"trim",3),inkPath([[1200,847],[1296,847]],null,"trim",3)]},
  ];
  return sheet(killing,"-kin","Roland in two rooms",
    "Follow the central line from Edwin to Roland to Adolphus. Fatherhood gives way to loyalty between veterans. Edwin invokes an old friendship. Adolphus invokes a shared cause.",
    {chart:"genealogy",cartouche:[700,54],...households,bands,vignettes,houses:[
      {id:"house",name:"The Montgomery family",color:rust},{id:"visits",name:"Intermediaries",color:slate},
      {id:"earl",name:"The Earl",color:pine}]},[],
    "The two Rhaines are mother and daughter. The excerpt identifies no mother for Roland. The lower band brings the publican’s household together even though Adeline is away from the counter.");
}
function guardians() {
  const flat=household(waits,{rows:[277,558],left:70,right:640,gap:94},[
    ["gertrude",0,"Gertrude","Mother","flat","1 ¶¶34, 57 · the living room","Warden recognizes Gertrude. He remembers having met her only once or twice."],
    ["reinhardt",0,"Reinhardt","Father","flat","1 ¶¶15, 45–51 · beside the stool","Reinhardt says he can remember the killing but cannot say why he did it."],
    ["sarah",1,"Sarah","At the station","flat","1 ¶¶24–26, 49–51 · two reports","The lieutenant says the girl is at the station. Reinhardt says Sarah saw him kill her mother.",true],
  ],[
    ["gertrude","sarah","parent","Mother","1 ¶¶13, 34, 49, 57","The daughter’s alarm concerns her mother."],
    ["reinhardt","sarah","parent","Father","1 ¶¶24–26, 49–51","Reinhardt says Sarah saw him."],
  ]);
  // Use a personal bond here. The shared foster legend says “adoptive”.
  const lesson=household(waits,{rows:[277,558],left:760,right:1330,gap:94},[
    ["warden",0,"Warden","Guardian","lesson","2 ¶¶10–15 · at Mazzie’s","Warden calls Wren his surrogate child. He cannot give a certain age or ancestry for him."],
    ["mazzie",0,"Mazzie","Teacher","lesson","2 ¶¶13–14, 47, 53 · the lesson","Warden arranged the lessons three years ago. Mazzie has also made it known that nobody here is to harm Wren."],
    ["wren",1,"Wren","Sent ahead","lesson","2 ¶¶37–48 · after the last card","Wren expects a walk home. Warden asks him to go ahead and takes his place to talk to Mazzie.",true],
  ],[
    ["warden","wren","bond","Guardian","2 ¶¶10–15","Warden describes the role he has taken in the boy’s life."],
    ["mazzie","wren","bond","Teaches","2 ¶¶13–14, 53","The lesson follows three years of teaching."],
  ]);
  const bands=[{id:"flat",label:"Chapter 1 · The tenement",left:32,right:680,top:117,bottom:879,tint:rust},
    {id:"lesson",label:"Chapter 2 · The lesson",left:720,right:1368,top:117,bottom:879,tint:pine}];
  const vignettes=[
    {name:"The unforced door",...evidence(waits,"1 ¶¶6–14, 24–31, 49 · before Warden goes in",
      "Sarah is away. Warden knocks three times and finds the door unlocked."),marks:[
      caption(355,183,"The girl who saw her father",32),
      caption(130,491,"Karl brings",21,true),caption(130,518,"the news.",21,true),
      inkPath([[700,116],[700,881]],undefined,"trim",1.8),
      inkPath(box(84,662,102,134),"card","pen",3),inkPath(box(95,672,80,113),"paper"),
      inkPath(ring(157,728,7),"trim"),...times(3,i=>inkPath(K.arc(188,717,23+i*15,23+i*15,-51,51,12),null,"trim",3)),
      caption(427,744,"Sarah has already left.",28),caption(427,804,"The guards wait at the door.",23,true)]},
    {name:"Two different cards",...evidence(waits,"2 ¶¶13, 36–48, 53 · the last turn",
      "Wren guesses the Broken Cage. Mazzie turns up Dashed Hopes, a ship breaking on a reef. The other cards are shown face down."),marks:[
      caption(1045,183,"A guardian and a teacher",35),
      caption(1258,478,"Three years",21,true),caption(1258,505,"of lessons",21,true),
      ...[-36,-18,0,18,36].map(a=>inkPath(box(-36,-117,72,111).map(([x,y])=>{
        const c=Math.cos(K.rad(a)), s=Math.sin(K.rad(a));return [1234+x*c-y*s,790+x*s+y*c];
      }),"card","pen")),
      inkPath([[1257,713],[1292,738],[1270,742],[1257,731]],pine),inkPath([[1261,712],[1277,697],[1281,725]],"trim"),
      caption(940,744,"Wren goes on ahead.",28),caption(940,804,"Warden stays with Mazzie.",23,true)]},
  ];
  return sheet(waits,"-kin","When the children leave",
    "In one room Warden can only hear about Sarah. In another he asks Wren to leave before talking to Mazzie. Compare the family ties on the left with the work of caring and teaching on the right.",
    {chart:"genealogy",cartouche:[700,58],nodes:[...flat.nodes,...lesson.nodes],edges:[...flat.edges,...lesson.edges],
      houses:[{id:"flat",name:"Sarah’s family",color:rust},{id:"lesson",name:"Wren’s care",color:pine}],bands,vignettes},[],
    "Warden describes a guardian’s duties. Wren’s ancestry and any formal adoption remain open. The two groups compare separate conversations.");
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
for (const drawing of [warden(),geraldine(),wardenTime(),courtTime(),alleys(),expressions(),
  locket(),redFever(),study(),bedroom(),montgomeryTime(),professorTime(),montgomeryFamily(),guardians()]) {
  if (!dir || path.basename(dir) === drawing.id) write(dir || path.join("data", drawing.id), drawing);
}
