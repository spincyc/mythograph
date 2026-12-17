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
  limits: "Day 1 in Grimdark Magazine. The traveller estimates his absence. Only Adrian Collins’s introduction measures fifteen years from She Who Waits. Count prose paragraphs from the man stepping off the boat.",
};
// Keep the electronic edition first, followed by the episodes used on this
// particular plate. A locator gives the finer divisions within each episode.
function indexScenes(work, suffix, geography, routes) {
  const list=[...work.sources];
  const series = work===novel ? "Anchor, 2012" : work===story ? "Grimdark Magazine, June 2026"
    : work===killing ? "Hodder & Stoughton, 2012" : "Hodder & Stoughton, 2013";
  const readings = {
    "low-town-return-timeline":[
      ["¶¶1–22 · the landing, the embassy and the coffee","boat crate embassy rooms coffee"],
      ["¶¶23–40 · the estimate, the railway and the dram shop","voice absence train dram"],
      ["¶¶41–50 · the familiar turn and the warnings","turn alms eyes family unsafe"],
      ["¶¶51–62 · the tower, the correction and the introduction","square touch warning ring name"],
      ["¶¶63–82 · the proposal and Eyal’s challenge","root bait three seen eyal"],
      ["¶¶83–95 · the clash, the cane and the whistles","clash cane arm whistles"],
      ["¶¶96–109 · a further invitation, a death and a departure","message kneel frown guard"],
    ],
    "low-town-tin-timeline":[
      ["1 ¶¶6–51 · family history and three reports","karl bargain guard entry sarah"],
      ["1 ¶¶52–62 · the knife and the search","knife search candle tin"],
      ["2 ¶¶1–48 · the rounds and the cards","cross purser lesson ahead"],
      ["2 ¶¶49–90 · teaching Wren and the request for Yancey","master rhymer decline"],
      ["3 ¶¶1–48 · walk into Hempden and the pickpocket’s school","drink canal chair point dagger"],
      ["3 ¶¶50–88 · a familiar name, a quoted price and the parting theft","catch fever plague price sellers coins satchel purse"],
      ["4 ¶¶1–62 · a drink, two older cases and the war","return ale fault others cut trenches"],
    ],
    "low-town-locket-timeline":[
      ["1 ¶¶2–24 · waiting, a letter and the first winter","heat letter bell winter desk"],
      ["1 ¶¶48–65 · the locket and the family quarrel","gold gone row school ask"],
      ["1 ¶¶66–97 · the shortlist, the refusal and the revised offer","silence broker refusal face offer murder exit"],
      ["2 ¶¶1–26 · the unexpected party at the Earl","voices sword coin invite"],
      ["2 ¶¶37–49 · Roland, the pension and a warning","pension found silver bill suit"],
      ["3 ¶¶1–35 · Beneharnum, from training to retreat","training front pikes hex alone retreat"],
    ],
    "low-town-timeline":[
      ["blocks 1–5 · war memories, waking and the hand mirror","war window traffic mirror dose"],
      ["blocks 6–12 · pension and customs promises","eggs pension promise plans"],
      ["blocks 13–16 · the search in retrospect","question missing reward service wells silence"],
      ["blocks 17–27 · meeting Kid Mac","east wall annie parcel eddie due"],
      ["blocks 28–31 · the canal report and deliveries","warning sightings rounds passes"],
      ["blocks 32–35 · the shortcut, the child and the grate","beef shortcut child grate"],
    ],
    "low-town":[
      ["blocks 1–5 · waking, window and preparations","warden/window morning/table"],
      ["block 3 · the panorama of the district","district/porters district/market"],
      ["blocks 6–16 · the pension, eggs and the missing child","warden/breakfast breakfast/eggs search/home"],
      ["blocks 17–30 · the delivery and the canal report","warden/wall shipment/parcel mac/rings"],
      ["blocks 31–35 · the passes, the stand and the shortcut","warden/supper warden/shortcut supper/grate"],
    ],
    "low-town-locket-study":[
      ["1 ¶¶2–24 · the drawing room, Botha and the study","offer/wait botha/frame desk/inside"],
      ["1 ¶¶48–65 · opening the locket","offer/desk gold/drawer gold/seat"],
      ["1 ¶¶81–97 · the offer at the brass handle and the way out","offer/handle offer/hall offer/street leave/front"],
      ["2 ¶¶1–26 · three visitors at the Earl","offer/earl visitors/sword visitors/chief"],
      ["2 ¶¶27–49 · the partners disagree over the pension","offer/association offer/room partners/back"],
      ["3 ¶¶1–35 · the first battle and the retreat","pikes/line pikes/flash pikes/withdrawal"],
    ],
    "low-town-tin-rooms":[
      ["1 ¶¶20–31 · the stairwell and entry","tin/guards tin/door officers/stair"],
      ["1 ¶¶34–62 · the stool, windowless bedroom and winter coat","tin/stool tin/coat talk/stool search/coat"],
      ["2 ¶¶1–8 · the market, the docks and the Isthmus","rounds/cove rounds/market rounds/ship guardian/roads"],
      ["2 ¶¶9–90 · Mazzie’s cards and the request for Yancey","guardian/table rhymer/mazzie"],
      ["3 ¶¶1–29 · the bar and the route into Hempden","tin/canal tin/stoop teacher/corridor"],
      ["3 ¶¶35–86 · dagger, disks and purse","tin/professor teacher/packet teacher/purse"],
    ],
    "low-town-return":[
      ["¶¶1–22 · disembarkation, the embassy and Geraldine’s offers","girl/quay visitor/boat trade/crowd"],
      ["¶¶23–40 · the high line, the canal and a dram shop","girl/rail girl/canal trade/wards"],
      ["¶¶41–58 · the fishmonger, the watchers and the spire","girl/alley girl/fish visitor/spire"],
      ["¶¶59–82 · a name, a proposed deal and the Unredeemed","girl/court escort/ground eyal/entry"],
      ["¶¶83–90 · the flanking move and Wren’s duel","blade/duel eyal/edge"],
      ["¶¶91–109 · the dispersal and the dead man","aftermath/fallen escort/entry"],
    ],
    "low-town-locket":[
      ["1 ¶¶7–19 · Botha and the signal from the study","bell","confidence/botha"],
      ["1 ¶¶48–51 · Edwin opens the drawer and names both Rhaines","portrait","names/mother"],
      ["1 ¶¶53–65 · the quarrel, the school-leaver and the request","request doubt guess","names/daughter"],
      ["1 ¶¶79–87 · Roland’s loyalties and the legal limit of a search","refusal limit","names/roland"],
      ["1 ¶¶88–93 · a face remembered at the brass handle","eyes listen change brass","names/warden"],
      ["1 ¶¶94–97 · the locket changes hands and Edwin explains the quarrel","hand answer","names/edwin"],
    ],
    "low-town-tin":[
      ["1 ¶59 and 2 ¶¶14–39 · the tin’s size and Mazzie’s oversized deck","size","trade/wren"],
      ["1 ¶¶53–60 · the guards enter and Warden searches the flat","pocket pass","alarm/haimlin"],
      ["3 ¶¶50–58 · a drug named for the epidemic","look name","fever/parents"],
      ["3 ¶¶59–62 · the cost of one dose","price first-coin","fever/professor"],
      ["3 ¶¶63–75 · Truss, Gerald and the mystery of supply","market names leads unknown rumour","fever/warden"],
      ["3 ¶¶76–86 · payment, warning and the return of two objects","keep returned coins purse light second-coin first-coin","trade/professor"],
      ["3 ¶¶42–49 · gifts from former pupils and the trick with a returned wallet","second-coin trick","trade/warden"],
    ],
    "low-town-alleys":[
      ["blocks 2–3 · a throw from the upstairs window","window street"],
      ["blocks 13–15 · Tara’s disappearance and the search","home bar days possible"],
      ["blocks 32–35 · the shortcut and the sewer grate","pot dinner grate child possible"],
    ],
    "low-town-return-face":[
      ["¶¶1–8 · a cane on the quay","smile cane"],
      ["¶¶23–36 · the traveller’s accent and the passing train","accent"],
      ["¶¶41–53 · the turn and the correction at the tower","turn crane order"],
      ["¶¶59–65 · an introduction to McCourt’s party","name order"],
      ["¶¶83–90 · a sword in the cane","blade"],
      ["¶¶101–109 · a dead man and the guard’s whistles","frown"],
    ],
  };
  const board = geography.chart==="diagram", kin = geography.chart==="genealogy";
  const key = work.id + (kin ? "" : suffix);
  const citations=readings[key] || [];
  const claims = board ? geography.spec.filter(m=>m.id) : geography.events || routes.flatMap(r=>r.visits || []);
  for (const [cue,marks,visits] of citations) {
    const ids=(kin ? visits : marks).split(" ");
    const next=list.push("Daniel Polansky, "+work.title+", "+series+", "+work.locator+cue)-1;
    for(const id of ids) {
      const claim=claims.find(c=>c.id===id);
      if (!claim) throw Error("Unknown citation target "+id);
      claim.refs=[...claim.refs,next];
      if (kin) geography.nodes.find(n=>n.name===claim.place).refs.push(next);
    }
  }
  for(const route of routes) {
    const entries=route.visits || route.stops.map(name=>claims.find(c=>c.name===name));
    route.refs=[...new Set(entries.flatMap(v=>v.refs))].sort((a,b)=>a-b);
  }
  return list;
}

function sheet(work, suffix, name, note, geography, routes = [], limit = "") {
  const { id, title, sources } = work;
  const bibliography = geography.chart==="land" ? sources : indexScenes(work, suffix, geography, routes);
  return {
    id: id + suffix, name, title, sources, geography:{...geography,sources:bibliography}, companion: groupId, category: "Science fiction",
    author: "Daniel Polansky", preview: [0, 0, 1400, 960], note: work.question + " " + note,
    books: [{ title, sources:bibliography, routes, limits: [work.limits, limit].filter(Boolean).join(" ") }],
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
  return group(shape(box(x,y,118,75),"masonry","#81513b"),
    times(5,i=>times(4+i%2,j=>{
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
// Secondary stops belong to a detail of the elevation. Main streets and
// rooms keep their labels at rest. Close reading brings up the smaller ones.
function detailWalks(work,view,points,readings,turns={}) {
  const {settlements}=view.places;
  const names={};
  for (const [id,item] of Object.entries(points)) {
    if (typeof item==="string") names[id]=item;
    else {
      const [name,x,y,dx=0,dy=-16]=item;
      names[id]=name;
      settlements[name]={at:[x,y],offset:[dx,dy],kind:"illustrated",minZoom:2.6};
    }
  }
  const book=view.books[0];
  const station=id=>settlements[names[id]].at;
  for(const [path,name,note,scenes] of readings) {
    const seen=new Set();
    const visits=scenes.map(([key,label,where,text,focus])=>{
      const id=path+"/"+key+(seen.has(key) ? "-again" : "");
      seen.add(key);
      return [id,names[key],label,where,text,focus && [target(...focus)]];
    });
    const route=walk(work,name,note,visits);
    book.routes.push(route);
    for(let i=1;i<scenes.length;i++) {
      const a=scenes[i-1][0], b=scenes[i][0];
      const from=names[a], to=names[b];
      if(view.passages.some(p=>p.from===from && p.to===to || !p.directed && p.from===to && p.to===from)) continue;
      const [x,y]=station(a), [u,v]=station(b);
      const via=turns[a+" "+b] || turns[b+" "+a]?.toReversed() || [[(x+u)/2,(y+v)/2]];
      view.passages.push({from,to,via});
    }
  }
  view.geography.sources=book.sources=indexScenes(work,view.id.slice(work.id.length),view.geography,book.routes);
  return view;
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
    brickwork(655,floor-75),
    man(717,floor,{pose:"hold",hat:"brim",flip:true}), man(640,floor,{tint:rust}),
    times(3,i=>line(ring(675-19*i,316-13*i,4+2*i,4+2*i,18),1.8)),
    onFoot([room,[349,room[1]],stairs,earl],5), onFoot([earl,wall]),
    intention(796,floor,238),
    // The water belongs to Mac’s account. It has its own edge.
    frame(1088,84,1350,440,slate,"#f0e2ba"),
    shape(box(1130,216,64,161),"water","#63939a","wave"),
    [1118,1194].map(x=>shape(box(x,216,12,161),"foundation",slate,"brick")),
    times(3,i=>line([[1230+i*25,265],[1252+i*25,289],[1230+i*25,313]],3,"deck")),
    stall(stand[0],lower,rust,shape([[208,767],[212,786],[257,786],[262,767]],"metal","#634335")),
    times(2,i=>line(smooth([[220+i*23,763],[217+i*23,754],[224+i*23,748]],4),1.5)),
    man(344,lower,{flip:true,tint:rust,pose:"reach"}),intention(653,895,205),
    // Two independent insets, never a continuous street across the gutter.
    frame(47,514,590,634,slate),frame(606,514,1083,634,gold),
    shape(box(66,615,497,6),"foundation",slate),
    fish(106,601,{scale:2}),crate(177,615,{scale:3}),
    man(206,615,{pose:"walk",scale:3}),table(259,615,{scale:3}),
    man(319,615,{hat:"cap",scale:3}),man(346,615,{scale:2.4}),
    K.door(381,574,27,41),man(438,615,{dress:"gown",scale:3}),
    table(515,615,{scale:3.5}),shape(box(506,579,26,8),"interior",gold),
    line([[521,580],[534,558]],1.8),
    K.door(652,570,33,45),fish(762,591,{scale:1.8}),shape(ring(781,604,7),"metal",gold),
    shape(K.opening(810,566,38,49,"round"),"masonry",slate),
    candle(827,607,{scale:3.5}),
    man(902,615,{scale:3.2,hat:"cap",pose:"reach"}), K.door(929,571,31,44),
    shape(box(993,589,54,26),"masonry",slate,"brick"),shape(ring(1020,590,28,7),"interior",timber),
    blindAlley(returnWall),onFoot(alley,11),
    shape(ring(...end,23,23,28),"roof",rust),shape(ring(...end,12),"interior","#f5d8a1"),
    frame(1100,638,1350,901,rust,"#f0e2ba"),
    shape(box(927,796,55,10),"metal",slate),times(5,i=>line([[930+i*10,796],[936+i*10,806]],1.6)),
    man(77,floor,{scale:3.3,tint:slate}),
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
      "The waking district · Block 3":[316,550,0,19,"region"],
      "The search · Block 14":[845,550,0,19,"region"],
      "Afternoon errands":[1222,544,0,17,"region"],"No streets named":[1222,584,0,18,"plain"],
      "Early evening": [233,676,0,23,"plain"], "Still to see Yancey": [495,902,0,23,"plain"],
      "Near the Old City": [972,902,0,18,"region"], "The walk stops": [1231,729,0,24,"plain"],
      "Tara?": [1231,799,0,54,"warning"], "Three days missing": [1231,855,0,20,"plain"],
    },
    details: {"Adeline": [320,308,2,"landmark"], "Adolphus": [128,323,2,"landmark"]},
    regions: {"The Earl and the wall":panel(0,0,1400,split), "A shortcut":panel(0,634,1400,960),"The district and the search":panel(40,505,1091,642)},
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
  const view={
    ...sheet(novel,"","Where the walk breaks off",
      "Follow the solid path to Mac, then start again at the food stand. Both open arrows point to plans. The canal appears only in Mac’s account. The solid path stops in the blind alley.",
      {chart:"land",survey:true,climate:"none",panels:{y:[split]},cartouche:[619,92],compass:[928,143],allEstimated:true},
      [route],"Two schematic scenes. East runs to the right on the upper walk. The lower turn, street widths, clothing and building shapes are imagined. The afternoon supplies no connecting street. The two insets above the shortcut follow the order of a description and the responses to a disappearance. They give no walk between these places. The grate has no fixed position in the alley."),
    anchors, places, scene, land:{coast:[]},
    passages:[
      {from:"Warden’s room",to:"Staggering Earl",via:[[349,room[1]],stairs]},
      {from:"Staggering Earl",to:"Mac’s wall",via:[[520,floor]]},
      {from:"Mac’s wall",to:"Food stand",directed:true,
        break:"Chapter 1, blocks 31–32 · Deliveries and a favour from customs fill the afternoon. Warden names no route to the stand."},
      {from:"Food stand",to:"Shortcut",via:alley.slice(1,-1)},
    ],
  };
  return detailWalks(novel,view,{
    room:"Warden’s room", earl:"Staggering Earl", wall:"Mac’s wall", stand:"Food stand", end:"Shortcut",
    bed:["Bed",139,256], pane:["Dusty window",261,213], floor:["Mirror on the floor",212,255],
    table:["Chipped table",289,244], bag:["Under the bed",158,258], stair:["Stairs",389,311],
    bar:["Adolphus",128,351], drunk:["The patron",77,354], kitchen:["From the kitchen",320,351],
    eggs:["Breakfast plate",207,317], bread:["Black bread",248,317], exit:["Out to the street",447,364],
    mac:["Kid Mac",715,355], warden:["Beside the wall",638,354], parcel:["Package",701,337],
    street:["Passing traffic",586,364], rings:["Smoke rings",672,277],
    sellers:["Fish sellers",107,601], porters:["Northbound crates",178,599], market:["Eastern market",257,592],
    light:["Light Street",330,595], alley:["In the alleys",395,593], women:["Early shift",435,595],
    ledgers:["Quills at work",516,579],
    home:["Outside Tara’s home",669,601], guild:["Fishermen’s guild",767,592],
    church:["Church of Prachetas",828,593], patrol:["Guards",902,599], doors:["Door to door",946,598],
    wells:["Wells",1022,593], meal:["Pot of beef",232,774], take:["Supper in hand",341,813],
    mouth:["Alley mouth",614,731], stop:["Warden stops",902,782], grate:["Sewer grate",954,802],
  },[
    ["scars","Three men marked by violence","Warden reads faces all the way to the wall. Compare what a mark can tell him with the mistaken impressions it can give other people.",[
      ["floor","A shard and a street fight","block 4 · Warden’s reflection","One thin mark on the cheek recalls how close a piece of artillery came to killing him. His left ear records an entirely different defeat in the street."],
      ["bar","A missing eye","block 6 · the man behind the bar","The black cloth and scar can make Adolphus look slow and threatening. Warden knows how far appearances mislead and how useful that can be in a publican."],
      ["earl","What the eye cost","blocks 10–11 · the partners","Adolphus brings up the lost eye as part of his claim on the Crown. Warden understands the point well enough to notice how often his friend makes it."],
      ["wall","Marks of the duel","blocks 17–18 · Mac’s face","The fading scars under Kid Mac’s eyes go with immaculate clothes and a rapier. This time Warden says skill with a weapon helped win the man a territory."],
    ]],
    ["morning","The first minutes awake","Look around the furnished room and descend with Warden to the bar. His inventory supplies the objects. Their positions are schematic.",[
      ["bed","A soldier’s reflex","block 1","He learned to wake instantly on the battlefields of Apres and Ives. He would gladly lose the habit now."],
      ["room","What the light reveals","block 2","Beyond bed, dresser and chipped table set there is little in the room to catch the light except grime."],
      ["pane","The alley underneath","block 2","He empties his bedpan into the alley below. The account gives no connection between this alley and the one he will enter later.",["Where the throw lands","-alleys?item=street"]],
      ["floor","A hand mirror","block 4","He picks it up from the floor. A mark on his cheek recalls an artillery shard and the damage to his ear recalls a lost street fight."],
      ["table","A half-empty vial","block 5","He inhales some pixie’s breath and hears a familiar buzzing. The level in the bottle surprises him."],
      ["bag","Ready for the rounds","block 5","He pulls on his boots and shirt and retrieves his satchel from beneath the bed."],
      ["stair","Downstairs","block 5","By the time he descends it is late morning."],
      ["earl","The quiet bar","blocks 6–7","The great figure of his partner dominates the room. Warden takes the cleanest seat he can find."],
    ]],
    ["district","Low Town already at work","Read the street panorama in the order Warden gives it. Only two directions are known. No one walks this sequence.",[
      ["sellers","The first cries","block 3 · the catch","Women advertise the day’s fish to men carrying crates."],
      ["porters","Traffic north","block 3 · the Old City","The porters are headed north into the Old City. Warden never says what is in their crates."],
      ["market","A market east","block 3 · middlemen","A few blocks east the merchants sell short weight and the middlemen pay with clipped coins."],
      ["light","Children on watch","block 3 · Light Street","Children look out for a careless vendor or a wealthy visitor far from home."],
      ["alley","A second sales pitch","block 3 · the corners","In the alleys the working boys call more softly than the fish sellers and charge more."],
      ["women","The early shift","block 3 · passersby","Women on the street try to make enough from passing customers for another day’s drink or drugs."],
      ["ledgers","The men awake longest","block 3 · the last contrast","The men with blades are mostly still asleep. Warden thinks the men already at work with their pens are more dangerous."],
    ]],
    ["breakfast","A pension and a plate of eggs","The talk goes back and forth at the counter. Follow the voices, the food and the moment the loudest man falls silent.",[
      ["bar","A public grievance","blocks 6–7","Adolphus works a rag along the bar as he airs his views. A Dren bolt cost him the eye beneath the patch."],
      ["drunk","One listener","blocks 7–8","The publican’s captive audience consists of one relatively sober customer until Warden arrives."],
      ["earl","A request for eggs","blocks 8–9","Warden gives the Chancellor’s wisdom and honesty equal praise and changes the subject to breakfast."],
      ["kitchen","A call to the kitchen","block 10 · the order","Adolphus turns his head long enough to pass the request on."],
      ["bar","Five years and an eye","block 10 · the pension","He claims half an ochre a month as his due after five years in service and reminds his partner of his own entitlement."],
      ["eggs","A quiet answer","block 11","Adeline brings the plate with a smile. Warden returns the smile while her husband keeps talking."],
      ["bread","Plans for the day","block 12","Eating black bread, Warden considers the missing passes, the distributors and his promise to Yancey."],
      ["drunk","A question at last","block 13","The customer finds a gap in the stream of politics. He wants to know whether anyone has heard about the little girl."],
      ["earl","A silent finish","blocks 14–16","The two veterans exchange a look. Their talk dies away and Warden asks his partner to hold his messages until after dark."],
    ]],
    ["search","Three days of searching","The breakfast question brings back a neighbourhood response. Each stop names a reported action. No route for the child or the search party is known.",[
      ["home","The disappearance","block 14 · three days earlier","Tara, a dockworker’s child, vanishes from an alley outside her house. Its location within the district is unknown.",["The earlier alley","-alleys?item=home"]],
      ["guild","A reward","block 14 · the fishermen","The fishermen’s guild puts up a reward. The occupation of Tara’s parent is the only connection to the docks supplied here."],
      ["church","A service offered","block 14 · Prachetas","The Church of Prachetas offers a service for the girl. Warden gives no date for it."],
      ["patrol","A few hours","block 14 · the guard","Even the guard spends a few hours looking for her. Adolphus has little good to say of their efforts."],
      ["doors","Knocking","block 14 · the doors","The men bang on doors. No house among those searched is identified."],
      ["wells","Looking down","block 14 · the wells","The wells yield no news either. After seventy-two hours in the crowded district Warden fears the worst.",["The case of the missing children","-timeline?event=missing"]],
    ]],
    ["shipment","The delivery at the wall","Follow Warden’s trade from a private dose to the handover at the wall. The packet’s contents stay unnamed.",[
      ["table","His own supply","block 5 · the vial","His day begins with pixie’s breath. The half-empty bottle stays distinct from the shipment he hands over outside."],
      ["bread","A steadier hand","block 12 · the rounds","By breakfast his nerves are steadier. He thinks about the bartenders, dealers and other distributors who buy from him."],
      ["exit","East at noon","blocks 15–17","He asks Adolphus to keep any messages. The crowd outside the Earl contrasts with the quiet inside."],
      ["street","A reliable contact","blocks 17–18","One block along this street he sees a man with whom he regularly trades information and favours."],
      ["warden","A question as cover","blocks 21–23","Warden asks about the women. As the conversation turns to a rival he reaches into his purse."],
      ["parcel","An unobtrusive handover","block 23 · the shipment","The package changes hands under cover of the talk. This time Warden supplies the goods."],
      ["mac","A free hand","block 24","Mac puts the shipment into his back pocket while rolling a cigarette with the other hand."],
    ]],
    ["mac","Kid Mac’s intelligence","Both men stay by the bricks. The reading follows who holds the conversation and what each man has to offer.",[
      ["wall","A man at his post","blocks 17–18","Mac leans against the brickwork with his silver-handled rapier. He has won a small territory since coming to the district."],
      ["mac","An offered cigarette","blocks 19–20","Their greeting is an exchange of names. Mac offers the cigarette he has been rolling."],
      ["warden","A light","block 21","Warden strikes a match from his belt and asks how Mac’s women are doing."],
      ["mac","News of Red Annie","block 22","Mac blames the missing child for a night of tears. He says Euphemia went after Annie with a switch."],
      ["warden","A rival gone","blocks 23–25","Warden asks about Eddie, run out earlier that week. He declines to wager against Mac’s bleak assessment of the man’s prospects."],
      ["street","Watching the traffic","blocks 26–27","Mac asks about the overdue passes. Warden says he means to see his contact today and hopes to have something for him soon."],
      ["rings","One more warning","block 28","As Warden turns away, Mac blows smoke rings and reports the women’s sightings of Harelip’s crew east of the canal for about a week."],
      ["wall","The talk ends","blocks 29–30","Warden says he has heard the news already. Mac stays at his post. Neither man crosses the canal in this scene."],
    ]],
    ["supper","The last errand interrupted","Start again at the stand after the deliveries. Follow the course of the meal from purchase to the grate.",[
      ["stand","A favourite stop","blocks 31–32","The customs officer finally supplies the passes. Once the afternoon work is done Warden stops at a familiar food stand."],
      ["meal","Beef in chilli sauce","block 32 · the order","Supper comes in a pot. He expects to have some distance to walk with it."],
      ["take","The outstanding promise","block 32 · the set","Yancey is due to perform for aristocrats near the Old City. Warden still means to get there before the set."],
      ["mouth","A way to save time","block 32 · the turn","He tries to shorten the walk by cutting through an alley. The turns in the picture are illustrative."],
      ["stop","Pulled up short","block 32 · an abrupt stop","The sight ahead stops him so abruptly that he almost falls."],
      ["end","A body ahead","blocks 33–34","He sees a child wrapped in a stained sheet and thinks he has found Tara. At this point his identification is tentative.",["A possible answer","-alleys?item=child"]],
      ["grate","Supper abandoned","block 35","Warden throws his meal into the sewer grate. The passage describes no outlet, return to the Earl or arrival at the performance."],
    ]],
  ],{
    "table bread":[[324,260],stairs,[250,floor]],"floor bar":[[349,260],stairs,[166,364]],"bag stair":[[349,260]],"stair earl":[stairs],
    "take mouth":[bend],"mouth stop":[turn,lane],"mac street":[[680,floor]],"warden mac":[[675,337]],
  });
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
      "Oysters and eels": [173,523,0,23,"plain"],
      "The court in detail": [208,816,0,23,"region"], "Five against three": [208,875,0,29,"warning"],
      "From the alley": [486,808,0,18,"plain"], "Open ground":[760,808,0,19,"plain"],
      "Boxed against the tower":[1136,808,0,21,"plain"],
    },
    details: {"Sigils": [461,514,2,"landmark"], "Stevedores": [621,571,2,"port"], "Graffiti": [1300,602,2,"landmark"]},
    regions: {"Leaving the water":panel(0,240,712,750),"The tower court":panel(677,36,1400,750),"Five against three":panel(356,761,1390,932)},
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
    frame(26,771,1374,921,slate),line([[375,781],[375,912]],2),
    shape(box(397,824,190,12),"masonry",timber,"brick"),shape(box(397,893,190,12),"masonry",timber,"brick"),
    shape(box(1235,827,87,79),"masonry",cobalt,"brick"),line([[1235,824],[1235,909]],5),
    [454,494,534].map(x=>man(x,886,{tint:cobalt,scale:3.1})),
    [666,710,756,802,844].map((x,i)=>man(x,865+26*(i%2),{tint:rust,scale:3.2,flip:true})),
    man(1093,890,{...guide,scale:3.4}),man(1151,890,{...wren,scale:3.4}),
    line([[1144,865],[1128,888]],3),crate(1198,890,{scale:2.9}),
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
  const view = {
    ...sheet(story,"","The traveller leads",
      "Read from the boat to the blue spire. His accent eludes her. The turn looks familiar to him. At the tower he can supply a name she has forgotten. The lower inset enlarges the confrontation. Blue enters from the alley. Red closes around the two walkers.",
      {chart:"land",survey:true,climate:"none",panels:{y:[760]},cartouche:[258,105],compass:[670,132],allEstimated:true},
      [route],"A schematic street elevation. Only the walk from the north–south high line to the canal is fixed eastward. The spire is blue in the story. Its shape, the cabin design, all widths and heights and the arrangement of stalls and houses are imagined. The inset separates actions for clarity. The story gives no precise positions or directions for fighters. Tours of attention and trade follow the walkers’ observations."),
    anchors, places:place, scene, land:{coast:[]},
    passages:route.stops.slice(1).map((to,i)=>({from:route.stops[i],to,via:[[(close[i][0]+close[i+1][0])/2,y]]})),
  };
  return detailWalks(story,view,{
    boat:["Boat",91,y], crate:["The crate",176,y-34], quay:"Quay", crowd:["Tourists",268,y],
    rail:"High line", wards:["The wards",437,529], canal:"Canal", shop:["Dram shop",682,y],
    alley:"Low Town", houses:["Leaning houses",789,y], women:["Streetwalkers",824,y],
    prone:["Man in the road",860,y], fish:"Fishmonger", alms:["Beggar",982,y],
    eyes:["Hostile eyes",1030,y], mouth:["Alley mouth",1093,y],
    court:"Tower courtyard", spire:["Blue spire",1237,y],
    entry:["Alley to the court",419,866], three:["The Unredeemed",534,866],
    edge:["The flank",660,850], ground:["Open court",761,866], five:["McCourt’s five",846,851],
    breach:["Break in the ring",916,865], fallen:["Fallen man",960,884], duel:["Cane and blade",1040,870],
    wall:["Against the tower",1118,874], case:["Beside the case",1198,875],
  },[
    ["visitor","Wren Gustav","Follow the visitor’s own movements. His name is a later disclosure, after the walk from the boat to the spire.",[
      ["boat","A cane and a case","¶1 · disembarking","He steps off the boat, sets down his case and takes in the air. Geraldine sees a smile that might be a smirk."],
      ["quay","Across the quay","¶¶2–8 · a question of baggage","Her customer travels light. She has to get up from the crate to keep pace as he crosses the quay."],
      ["crowd","An embassy expected","¶¶8–14 · the question of peace","Visitors hope to see a flotilla due tomorrow. Asked if he is here for the embassy, the man allows that he has other reasons too."],
      ["rail","The time away","¶¶23–34 · home","Under the railway he says he grew up close by and has been away about fifteen years. He remembers a city without the line."],
      ["canal","East on foot","¶¶35–37 · the train passes","The stranger would rather walk than pay the price of sorcery. They reach a canal whose smell makes even the docks seem mild."],
      ["shop","A familiar eviction","¶¶38–40 · the bartender","A customer lands in the street in the middle of Geraldine’s account of a transformed city. The sight brings an even wider smile."],
      ["alley","His choice of turn","¶41 · into Low Town","The stranger takes the turn into Low Town with apparent ease. The girl selling her local knowledge follows his lead."],
      ["women","A lifted hat","¶41 · the two women","He acknowledges a pair of streetwalkers with a tip of his hat."],
      ["prone","A step over","¶41 · an obstacle","He steps over a man lying in his way. Nothing has yet shaken the pleasure he takes in the district."],
      ["fish","Time to talk","¶41 · a stall","He stops a long while to comment politely on the seller’s stock."],
      ["alms","A neat throw","¶41 · the bound arm","He throws a coin to a beggar. Geraldine doubts the injury and suspects there is more to the throw."],
      ["mouth","Still certain","¶¶43–51 · a question of safety","He says he has no family here any more. Asked if he knows where he is going, he answers without hesitation."],
      ["court","Approaching the front","¶51 · the littered square","The alley widens and the man picks his way through the rubbish towards the front of the tower."],
      ["spire","His hand on the surface","¶¶52–55 · the correction","Geraldine reaches for a forgotten name. The stranger touches the tower and supplies it. He takes his hand away and sets down his case.",["The change in his face","-return-face?item=crane"]],
    ]],
    ["trade","Work along the water","Read the street as Geraldine’s sales pitch. Follow the trades she passes and the opportunities the visitor declines.",[
      ["crate","Waiting for business","¶¶2–8 · on the crate","Geraldine has waited most of the morning for a promising arrival. The man who finally appears looks like easy money."],
      ["quay","A working harbour","¶8 · among the sellers","Pilots, porters and sailors share the quay with eel sellers, dealers, thieves and other people looking for customers."],
      ["crowd","The rooms are full","¶¶8–14 · the embassy","The diplomatic visit has brought spectators. Geraldine points to overcrowding and tents at Offbend in an attempt to sell lodgings. He has rooms."],
      ["rail","A cup of coffee","¶¶15–23 · the last offer","By the time they reach the high line he has turned down drinks, food and a long list of other diversions. Even a coffee might come spiked."],
      ["wards","What the line costs","¶¶34–36 · the flash","Geraldine reckons thirty minutes to the Old City. They shield their eyes as the wards flare and the train carries passengers towards the river. Neither boards."],
      ["canal","Cargo first","¶37 · the smaller quay","Two stevedores argue over which load takes precedence. The quarrel seems close to putting somebody in the water."],
      ["shop","A customer ejected","¶¶38–40 · the dram shop","Geraldine has barely finished listing the signs of progress under the Queen when a bartender throws a drunk out."],
    ]],
    ["watch","What Geraldine misses","Her knowledge of local speech and signs usually serves her well. Follow the distractions that cost her the first sight of McCourt’s men.",[
      ["rail","No street in his voice","¶¶24–31 · his accent","Usually a few sounds locate a speaker within a few streets. Even an admission that he grew up nearby fails to help her."],
      ["alley","A local turn","¶41 · the turn","The man moves as if he has been this way often, though he dates his departure to long before the high line."],
      ["houses","Something to admire","¶41 · the Ramparts","The leaning tenements and the shacks down the cliff seem to delight him. She watches the visitor taking them in."],
      ["alms","A signal?","¶41 · the coin","Geraldine notices the precision of the throw and suspects a meaning behind it. The narration offers no explanation."],
      ["eyes","An audience","¶42 · three syndicates","She feels herself watched with hostility. The district has three syndicates competing for power, but she puts no name to the watchers."],
      ["mouth","A warning ignored","¶¶47–51 · the opening","She warns that things are unsafe here. Her companion remembers the danger as a constant."],
      ["spire","A lost smile","¶¶51–55 · the magician","She follows him to the front of the spire. He knows the magician’s name. The change in his expression holds her attention."],
      ["court","Too late","¶¶56–59 · turning round","His advice to get out of the square comes too late. When she turns, five men already have them surrounded.",["Five men","-return-timeline?event=ring"]],
    ]],
    ["escort","McCourt’s offer of an escort","Start inside the ring. Follow the spokesman’s account of the trap and the way his party breaks up.",[
      ["five","Five already in place","¶¶59–63 · the escort","The approach is missing from Geraldine’s account. The sad-faced spokesman says Frank sent them and Wren greets them as an escort."],
      ["ground","A second line of supply","¶¶64–74 · root","In the court the spokesman explains why Frank sees no profit in a second supply of root. A refusal from afar would have left Wren free to approach a rival."],
      ["three","A rival party appears","¶¶75–79 · a challenge","The arrival catches the five unprepared. McCourt’s spokesman challenges Eyal’s right to operate here. Eyal answers by disputing control of the ground."],
      ["edge","An advantage in numbers","¶¶78–83 · five against three","The court gives the larger party room to get around the sides. Two of the five corner the smallest of their opponents."],
      ["ground","The fight breaks off","¶90 · the first whistles","The groups pull apart as whistles sound. The larger party has had the worse of the fight."],
      ["fallen","One left behind","¶96 · dispersal","McCourt’s surviving men leave a body on the cobbles. The narration never gives the dead man a name."],
      ["entry","Into the alleys","¶96 · louder whistles","The men disperse into side streets. The inset gives them one exit symbol without identifying individual alleys."],
    ]],
    ["eyal","Eyal and the Unredeemed","Three men come down the alley, face five in the open and leave a message for Wren.",[
      ["entry","The approach Geraldine sees","¶75 · coming down the alley","Geraldine caught sight of the second party before its arrival surprised the first. We learn this only as the three appear."],
      ["three","Distinctive weapons","¶75 · the Pockmarked Man’s servants","Their coats and long sickle swords identify the Unredeemed. Eyal is the largest of the three."],
      ["ground","Ground in dispute","¶¶76–79 · who knew what","Eyal says he knew where the meeting would happen, who would be there and how many men Frank would send."],
      ["edge","Room to swing","¶83 · the flank","The same space that lets the five flank them gives the three room to use their swords. A man closes too fast and Eyal strikes."],
      ["three","A wounded companion","¶¶90–93 · regrouping","One of the Unredeemed is bleeding when the parties separate. Eyal challenges his rival to bring more men next time."],
      ["ground","A message delivered","¶¶96–100 · the handkerchief","Eyal cleans his sword and tells Wren that Uriel Carabajal wants to speak to him. The conversation ends before the encounter can take place."],
      ["entry","The same way out","¶100 · Eyal leaves","He tips his hat and returns the way he came. The account follows Eyal himself here."],
    ]],
    ["blade","The spokesman breaks away","Follow the man in the flat cap from the first greeting through the short duel. The diagram shows changes of position schematically.",[
      ["five","A sheathed weapon","¶61 · the spokesman","He carries a trench blade, still in its sheath, when he identifies Frank as the sender."],
      ["ground","Steel drawn","¶¶80–83 · the exchange with Eyal","The spokesman draws despite Wren’s attempt to stop the insults. The two parties collide."],
      ["breach","A different target","¶84 · the sudden break","He breaks away from the fight and makes for Wren with the trench blade raised."],
      ["duel","Sideways","¶84 · the cane opens","The visitor has a sword and an ebony sheath. The man from McCourt’s party tries to work around this unfamiliar guard."],
      ["wall","Blunt wood first","¶¶85–87 · the rush","After beating down Wren’s blade he rushes in. A blow from the sheath stops him."],
      ["duel","A wounded sword arm","¶¶88–90 · the next attack","His renewed attack meets the blade itself. Wren disables the sword arm and the sound of whistles follows.",["The weapon concealed","-return-face?item=blade"]],
    ]],
    ["aftermath","Geraldine and the stranger","Follow Geraldine’s view from the wall to the body. Both parties have gone by the time she urges Wren to leave.",[
      ["case","When he puts the case down","¶¶55–58 · at the spire","Geraldine hears him tell her to leave. She has scarcely reacted before he withdraws the advice."],
      ["wall","No way out","¶83 · against the tower","Boxed against the tower, she watches the fight. She is surprised by how much she enjoys watching it."],
      ["ground","The first whistles","¶¶90–95 · a pause","Noise from the approaching guard makes the two parties draw apart. They find time to threaten one another again."],
      ["entry","Two departures","¶¶96–101 · clearing the court","McCourt’s men scatter. Eyal leaves after delivering a message, and the whistles continue to sound through the streets."],
      ["duel","A blade put away","¶102 · the rag","Wren cleans the tip and puts the sword away. Geraldine is ready to go, but he still has something to do."],
      ["fallen","A gesture for the dead","¶¶104–106 · on the cobbles","He kneels beside the stranger. She pulls at his wrist and sees him close the dead man’s eyes. This is his first frown.",["The first frown","-return-face?item=frown"]],
      ["ground","Leaving him standing","¶¶107–109 · the guard","Wren stands and seems willing to wait for the guard. Geraldine leaves without learning what happens to him. Her exit route is unspecified."],
    ]],
  ],{
    "rail alley":[canal], "mouth spire":[court], "rail wards":[[417,585]],"wards canal":[[465,y]],
    "fallen entry":[[830,886],[590,867]],"ground entry":[[592,862]],"ground three":[[642,873]],
  });
}

function timeline(work, name, note, clock, tracks, rows, jumps, paths=[]) {
  const books = [work.title];
  const events = rows.map(([id, track, label, date, where, text, t, kind, role], i) => ({
    id, name: label, books, date, track, t: t ?? i+1, order:i+1, readingOrder:i+1,
    kind:kind || "milestone", major:true, narrativeRole:role || "main", ...evidence(work,where,text),
  }));
  const links = jumps.map(([from,to,kind,label,where,text]) => ({
    from,to,kind,label,books,...evidence(work,where,text),
  }));
  const route = {name, stops:events.map(e=>e.name), note, refs:events[0].refs};
  const tours=paths.map(([name,sequence,note])=>{
    const stops=sequence.split(" ").map(id=>events.find(e=>e.id===id).name);
    return {name,stops,note,refs:[]};
  });
  return sheet(work,"-timeline",name,note,{
    chart:"timeline",cartouche:[285,39], ...clock, events, links,
    tracks:tracks.map(([id,label,tint])=>({id,label,tint,kind:"thread"})),
  },[route,...tours]);
}
const ticks = entries => entries.map(([t,label])=>({t,label,major:true}));
function wardenTime() {
  return timeline(novel,"The case of the missing children",
    "Read across for Warden’s telling. Look down for the past. Breakfast takes him back twice. He remembers a promise about passes, then the disappearance of a child. Only the first matter is settled by supper.",
    {
      archetype:"warp", calendar:"Low Town · Chapter 1",
      chronology:{
        basis:"Warden dates the promise of passes a fortnight before breakfast. The women report about a week of sightings. The question at the bar takes him back three days to Tara’s disappearance.",
        uncertainty:"The plot places reports at the times they reach Warden and the earlier episodes at their approximate beginnings. The guild, church and guard enter in the order listed. Their responses have no relative dates.",
        travel:"The afternoon collapses into a few lines. His encounter with Mac and the stop for food have no street between them in the telling.",
        refs:[0,1],
      },
      warp:{mode:"narrative",readingScale:{unit:"passage",segments:[{t0:0,t1:30}],xLeft:171,xRight:1365},
        storyScale:{unit:"sequence",segments:[{t0:0,t1:30}],yBottom:864,yTop:130},storyLabel:"Order of events",
        storyTicks:ticks([[1,"Great War"],[4,"Three days"],[9,"Morning"],[15,"Breakfast"],[19,"Noon"],[24,"Afternoon"],[28,"Evening"]])},
      axis:{label:"Reading order",ticks:ticks([[1.5,"Waking"],[7,"Breakfast"],[11,"Tara"],[16,"Outside"],[20,"Mac"],[25,"Passes"],[29,"Grate"]])},
      eras:[["room","Above the Earl",0,5.5],["bar","At the bar",5.5,15.5],["street","At the wall",15.5,23.5],
        ["rounds","Errands",23.5,25.5],["alley","The turn",25.5,30]].map(([id,label,t0,t1])=>({id,label,t0,t1})),
      annotations:[
        {at:[230,210],width:305,title:"What wakes him?",text:"The war taught Warden to wake instantly. Today this means seeing his room all too well."},
        {at:[624,225],width:311,title:"An unanswered question",text:"The district has spent three days looking for Tara. Warden supplies a name for the child he sees, but it is still a guess."},
        {at:[1141,614],width:195,title:"One promise kept",text:"The customs officer delivers. Warden still owes Yancey a visit when he turns into the alley."},
      ],
    },
    [["walk","Warden’s day",rust],["past","Earlier",slate],["trade","Dealings",pine],["district","The neighbourhood",cobalt]],
    [
      ["war","past","Apres and Ives","Great War","block 1","On waking he remembers how sleeping soundly could get a soldier killed.",1,"milestone","flashback"],
      ["window","walk","The window","Late autumn","blocks 2–3","Warden’s room looks out over the bustle of the district.",8],
      ["traffic","district","Crates north","Late morning","block 3","Fish sellers call to porters making for the Old City. In the east the market is already trading.",9],
      ["mirror","walk","Two scars","Getting up","block 4","In the mirror Warden can distinguish the effects of an artillery shard from the damage done by a street fight.",10],
      ["dose","trade","A half vial","Upstairs","block 5","He takes pixie’s breath before picking up his satchel. There is less in the bottle than he expected.",11],
      ["pension","district","Half an ochre","At the bar","blocks 8–11","Adolphus thinks the Crown owes him every monthly payment for five years of service and the loss of an eye. He wants Warden to speak up too.",12],
      ["eggs","walk","Eggs","Late morning","blocks 5–11","Adeline brings him breakfast while Adolphus pursues a grievance over his pension.",13],
      ["promise","past","A promise","A fortnight earlier","block 12, customs","The man at customs promised clean passes. They have yet to arrive.",2,"milestone","flashback"],
      ["plans","walk","Yancey’s set","At breakfast","block 12, the evening plan","Warden runs over the day ahead. He means to see Yancey before the performance.",14],
      ["question","walk","A question","At the bar","block 13","The customer gets a word in. Has anyone heard news of the little girl?",15],
      ["missing","past","Tara vanishes","Three days earlier","block 14, outside her house","A dockworker’s child goes missing from an alley by her home. The search has yielded nothing by breakfast.",4,"milestone","flashback"],
      ["reward","district","A reward","During the search","block 14 · the guild","The fishermen’s guild puts up a reward for the dockworker’s child.",5],
      ["service","district","A service","During the search","block 14 · the church","The Church of Prachetas offers a service in Tara’s honour.",6],
      ["wells","district","Empty search","A few hours","block 14 · the guard","The guard tries doors and wells. Nothing has come to light in three days.",7],
      ["silence","walk","Silence","After the question","blocks 15–16","The subject of Tara finally stops Adolphus talking. Warden finishes his eggs.",16],
      ["east","walk","East on foot","Midday","blocks 15–17","Warden asks Adolphus to hold messages for him until after dark and sets out towards the docks.",17],
      ["wall","walk","Kid Mac","Midday","blocks 17–20","One block beyond the Earl, Kid Mac offers him a cigarette.",18],
      ["annie","district","Red Annie","At the wall","blocks 21–22","Mac reports that Annie’s weeping over the child kept the women up until Euphemia intervened.",19],
      ["parcel","trade","The handover","At the wall","blocks 23–24","Warden passes Mac a shipment as they discuss a rival. Mac slips the parcel away while rolling a cigarette.",20],
      ["eddie","trade","Eddie’s odds","At the wall","blocks 23–25","Mac doubts a man who failed to pay off the guard can last the winter. Warden declines the wager.",21],
      ["due","trade","Still waiting","At the wall","blocks 26–27","Mac asks after the passes. Warden expects to have something for him soon.",22],
      ["warning","walk","A warning","At the wall","blocks 22–30","Mac asks about passes, then relays the women’s reports of a rival crew across the canal.",23],
      ["sightings","past","Across the canal","About a week","block 28","Mac dates the women’s intermittent sightings of Harelip’s crew to the past week or so.",3,"milestone","flashback"],
      ["rounds","trade","Deliveries","Afternoon","block 31","Warden sums up the rest of the afternoon without naming the streets or placing each delivery.",24],
      ["passes","walk","Passes in hand","Afternoon","block 31","Amid the deliveries the customs officer makes good on the promise.",25],
      ["beef","walk","Beef to go","Early evening","block 32","Warden buys supper. He still has some way to go before he can see Yancey.",26],
      ["shortcut","walk","The shortcut","Before the set","block 32","Yancey is due to perform near the Old City. Warden turns into an alley to save time and nearly stumbles to a halt.",27],
      ["child","walk","Tara?","In the shortcut","blocks 32–34","The sight of a dead child brings him up short. His identification is tentative.",28,"discovery"],
      ["grate","walk","The grate","End of chapter 1","block 35","The meal he has just bought goes down the sewer grate.",29],
    ],[
      ["eggs","promise","retrograde","A fortnight","blocks 11–12","Over breakfast Warden thinks back to the overdue promise."],
      ["question","missing","retrograde","Three days","blocks 13–14","The question brings the disappearance into the story."],
      ["missing","silence","time-jump","Back to the bar","blocks 14–15","The recollection ends with Adolphus silent."],
      ["warning","sightings","retrograde","A week","block 28","The warning ends with Mac’s estimate of how long the crew has been trading across the canal."],
      ["child","grate","causal","Lost appetite","blocks 33–35","At the sight of the child Warden loses his appetite and throws away his supper."],
    ],[
      ["Tara and the district","question missing reward service wells silence annie child","A customer asks what the district has learned. The list of responses gives way to silence, then to news of a sleepless night and a possible sighting."],
      ["The overdue passes","promise plans wall parcel due rounds passes","A fortnight-old promise lies behind Mac’s question. Follow what Warden actually hands over before the customs officer finally delivers."],
      ["What the war leaves","war mirror eggs pension silence","Even looking in a hand mirror brings the war back to Warden. The mirror and his partner’s missing eye keep the cost of the war in view."],
      ["A visit postponed","plans east wall warning rounds beef shortcut child grate","The intended call on Yancey survives an afternoon’s work and the stop for supper. A turn meant to save time brings the walk to an end."],
    ]);
}

function courtTime() {
  return timeline(story,"Who sees them coming?",
    "Watch Geraldine’s attention move between the visitor and the men around him. McCourt’s men catch her by surprise. When a second party arrives, she has already seen it coming.",
    {
      archetype:"chronicle",calendar:"The Soft Touch · Day 1",
      chronology:{
        basis:"Follow the disclosure of each new danger. The second band of fighters enters the account only when it reaches the court. Geraldine had already caught sight of the men in the alley.",
        uncertainty:"No clock times separate these encounters. The Dren flotilla is due tomorrow. The fifteen years of absence are the visitor’s estimate. The only interval from the last novel comes from the introduction.",
        travel:"The walkers pass under the high line and continue east towards the canal. The action stays by the tower from the correction through the fight and the closing of the stranger’s eyes.",
        refs:[0],
      },
      scale:{unit:"passage",xLeft:160,xRight:1366,segments:[{id:"day",mode:"linear",t0:0,t1:33}]},
      axis:{label:"Day 1 · Order of disclosure",
        ticks:ticks([[1,"Quay"],[6,"High line"],[10,"Alley"],[16,"Tower"],[19,"Wren"],[22,"Second party"],[25,"Fight"],[28,"Whistles"],[32,"Guard"]])},
      eras:[["water","From the water",0,8.5],["turn","Into Low Town",8.5,14.5],
        ["tower","At the spire",14.5,21.5],["fight","The courtyard fight",21.5,27.5],
        ["guard","Afterwards",27.5,33]].map(([id,label,t0,t1])=>({id,label,t0,t1})),
      annotations:[
        {at:[386,193],width:275,title:"Her own streets",text:"Geraldine usually knows where a speaker comes from after a few words. Here even the claim to have grown up nearby gives her no clue."},
        {at:[381,786],width:280,title:"An audience in the alley",text:"The eyes she notices have no names yet. She cannot tell us which men, if any, are following."},
        {at:[1084,195],width:215,title:"A second surprise",text:"The newcomers surprise the first party. Geraldine has already seen them coming."},
      ],
    },
    [["visitor","The visitor",cobalt],["girl","Geraldine",rust],["men","The two parties",slate]],
    [
      ["boat","visitor","A smile","Landing","¶1 · ashore","The traveller sets down a case, leans on his cane and takes in the air. His expression might just as well be a smirk."],
      ["crate","girl","A likely mark","Morning","the crate","Geraldine has been waiting most of the morning for such a customer."],
      ["embassy","girl","The flotilla","Expected tomorrow","¶¶8–13 · the quay","Tourists hope for an early glimpse of the visiting Dren leaders. Geraldine asks her mark which side he supports."],
      ["rooms","visitor","Rooms taken","The first offer","¶¶13–14 · shelter","The city is booked solid and tents are going up in Offbend. The traveller already has a place to stay."],
      ["coffee","visitor","Coffee?","Leaving the quay","the last sales pitch","He suspects she might slip something into his coffee."],
      ["voice","girl","His accent","High line","the question of home","She cannot place his voice even when he claims to have grown up nearby."],
      ["absence","visitor","Fifteen years?","An estimate","¶¶30–33 · away","He reckons he left long before the railway was built. The estimate measures his absence."],
      ["train","visitor","A flash","Under the line","¶¶34–36 · the wards","The train passes overhead towards the river. As the wards fade the visitor declares a preference for going on foot."],
      ["dram","girl","The old ways","At the canal","¶¶37–40 · the dram shop","Geraldine is explaining the changes under the Queen when a drunk flies out of the shop. Her companion’s smile widens."],
      ["turn","visitor","A familiar turn","After the canal","entering Low Town","He seems to know the way into the district."],
      ["alms","visitor","A coin","Past the stall","¶41 · a throw","He has time for a conversation with a fishmonger. His throw to a beggar seems suspiciously accurate to Geraldine."],
      ["eyes","girl","Hostile eyes","The alley","after the fishmonger","She senses the attention he seems so ready to ignore."],
      ["family","girl","Any family?","Approaching the court","¶¶43–48 · a question","He says he no longer has family here and shows no doubt about his destination."],
      ["unsafe","visitor","Always unsafe","Before the court","a warning","She warns him of danger here. He remembers danger here too."],
      ["square","girl","A blue spire","The spire","¶¶51–52 · graffiti","Following the man through the square, Geraldine recalls an empty magician’s house. She can make only a guess at the name."],
      ["touch","visitor","The Crane","Courtyard","hand on the tower","His smile goes as he corrects her name for the magician."],
      ["warning","visitor","Too late","Courtyard","setting down the case","He tells her to go, then says she has missed her chance."],
      ["ring","men","Five men","Courtyard","Geraldine turns","McCourt’s men have surrounded them while she was absorbed in the traveller."],
      ["name","visitor","Wren Gustav","Courtyard","a greeting","He gives his name to McCourt’s men. The narration begins calling him Wren.",null,"revelation"],
      ["root","men","A monopoly","Frank’s terms","¶¶64–69 · the root trade","McCourt’s spokesman explains why he wants a single supply line. Wren thinks his own arrangement would bring more profit."],
      ["bait","visitor","The long trip","From the Commonwealth","¶¶68–74 · the trap","The visitor wanted an answer before making the journey. The spokesman says a refusal from a distance might have sent him to a rival."],
      ["three","men","Three more","Courtyard","the Unredeemed","Three men of a second party arrive. McCourt’s men are surprised."],
      ["seen","girl","Already seen","At their arrival","the Unredeemed in the alley","Only now do we learn she had spotted them coming up the alley. The exact moment is open.",null,"revelation"],
      ["eyal","men","A challenge","In the square","¶¶76–82 · territory","Eyal claims advance knowledge of both the meeting and the numbers against him. Wren fails to stop the traded insults."],
      ["clash","men","The clash","Under the tower","the two parties fight","The same open ground gives one side flanking room and the other space to swing swords.",null,"battle"],
      ["cane","visitor","A sword","In the fight","the cane","An attacker comes for Wren. A twist of the cane reveals a blade."],
      ["arm","visitor","Two attacks","The duel","¶¶85–89 · the sword arm","A blow with the sheath checks a rush. A renewed attack costs the spokesman the use of his sword arm."],
      ["whistles","men","A warning sound","In the distance","¶¶90–96 · the guard","The parties separate when whistles sound. McCourt’s surviving men disperse without their dead companion."],
      ["message","men","An invitation","Eyal leaves","¶¶96–100 · a name","Eyal says Uriel Carabajal wants to talk to Wren. He goes back the way he came."],
      ["kneel","visitor","A stranger","After the fight","the body","Wren kneels and shuts the dead stranger’s eyes."],
      ["frown","girl","A first frown","After the fight","watching his face","This is the first frown Geraldine has seen on his face."],
      ["guard","girl","She leaves","Whistles","the guard","It surprises her that he seems content to wait. Geraldine does not stay to find out."],
    ],[
      ["crate","coffee","causal","Sales talk","leaving the quay","Her attempts to sell him something draw a joke about the risks of accepting a drink."],
      ["clash","cane","causal","The hidden blade","the cane in the fight","An attacker breaks away to go for Wren with a trench blade. Wren draws a sword from the cane."],
      ["warning","ring","foreshadow","Surrounded","setting down the case","The warning anticipates what Geraldine sees when she turns."],
      ["three","seen","retrograde","Earlier glimpse","the Unredeemed arrive","Their arrival sends the telling briefly back to the alley. She saw them before they came into the courtyard."],
      ["boat","crate","causal","A likely customer","¶¶1–2","The arrival brings Geraldine to her feet."],
      ["eyes","ring","foreshadow","A risky walk","¶¶42, 56–59","The hostile looks precede the encirclement. The observers’ identities remain open."],
      ["root","bait","causal","Why here?","¶¶65–74","A claim to the whole trade makes Wren ask why he was brought here at all."],
      ["whistles","guard","causal","The guard","¶¶90–109","The sound grows louder while Wren attends to the dead. Geraldine refuses to wait for the guard."],
      ["kneel","frown","convergence","A last look","¶¶104–106","Geraldine watches Wren close the stranger’s eyes. She registers his first frown as he kneels."],
    ],[
      ["The guide follows","crate embassy rooms coffee voice turn eyes family square touch","Geraldine tries to turn a visitor into a customer. At the tower the person who could not place his voice has to hear him supply a local name."],
      ["A home remembered","boat voice absence train dram turn alms unsafe touch name","What the traveller says of his past competes with the way he moves, the sights he enjoys and the change in his manner at the spire."],
      ["The trap at the tower","eyes warning ring name root bait three seen eyal clash","McCourt’s men expect an easy encounter. An earlier glimpse in the alley and Eyal’s knowledge put their control of the meeting in doubt."],
      ["The cane and the stranger","boat cane arm whistles message kneel frown guard","The walking stick becomes a sword. After the spokesman’s defeat it is the unnamed casualty who holds Wren’s attention, even as the guard approaches."],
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
const killingOpening = "Hodder & Stoughton ebook sample, chapters 1–2 and the opening of chapter 3 through the retreat at Beneharnum. Count paragraphs after each chapter number. Edwin’s account gives Warden a reason to look in Low Town.";
const killing = {
  id:"low-town-locket", title:"Tomorrow, the Killing", locator:"Chapter ",
  question:"What does Warden agree to do at the study door?",
  sources:["https://cdn.vivlio.com/product/v1/be13997d-c83f-455a-bb22-299de027b245/sample?format=.epub"],
  limits:killingOpening+" At this meeting neither man has seen Rhaine there.",
};
const waits = {
  id:"low-town-tin", title:"She Who Waits", locator:"Chapter ",
  question:"How much can the Professor tell Warden about the two red disks?",
  sources:["https://cdn.vivlio.com/product/v1/2a7b6b3a-57ee-4d7f-a344-eabd78c59c0b/sample?format=.epub"],
  limits:"Hodder & Stoughton ebook sample, chapters 1–3 and the opening of chapter 4 through Adolphus’s trench memories. Count paragraphs after each chapter number. Finding the tin does not establish whether Reinhardt took the drug or what caused the killing.",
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
    // The two sides of the threshold bracket the miniature.
    rule([[64,774],[124,774]],3,"blue","dashed"),
    words(263,781,"Edwin’s reasoning",21,"blue","caption"),
    rule([[1025,774],[1085,774]],3,"red"),
    words(1220,781,"Warden’s answer",21,"red","caption"),
    turn("bell","The bell from inside","1 ¶¶15–19 · entry to the study",
      "Botha goes through the door at a signal. He comes back and beckons the visitor in. At the other end of the interview Warden stops in this same doorway of his own accord.",
      cut([[74,354],[92,354],[101,379],[106,385],[60,385],[65,379]],"blue",2,"paper")),
    rule([[59,386],[108,386]],3,"blue"),cut(ring(83,392,4),"blue"),
    rule(K.arc(82,373,35,26,156,214,12),2,"blue"),rule(K.arc(82,373,36,26,-34,25,12),2,"blue"),
    words(155,380,"A bell",19,"blue","caption"),
    turn("brass","The point of departure","1 ¶¶90–93 · at the study door",
      "Warden has stood, said his farewells and put his hand on the handle. The remembered hair and eyes interrupt a departure already in progress.",
      cut(ring(1301,368,22,22,30),"gold",3,"paper")),
    cut(ring(1301,368,13,13,24),"gold",2),
    cut(box(1243,363,61,10),"gold",2),words(1240,398,"Brass",17,"gold","caption"),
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
      card([480,230,440,107],"Red fever","The name he knows",48,"red")),
    [591,809].map(x=>[cut(ring(x,555,91,91,45),"red",5),rule(K.arc(x,555,75,75,200,304,20),7,"red")]),
    // The three questions draw three different kinds of answers.
    ask("market","When it appeared","3 ¶¶63–65 · a month on the streets",
      "The Professor dates the first appearance to about a month ago. He is describing street knowledge, with no claim to have seen a shipment.",
      card([494,337,412,48],"About a month on the streets","",19,"ink")),
    ask("size","Two sorts of card","1 ¶59 and 2 ¶14 · the pocket and the lesson",
      "Warden compares the tin to a playing card. The next chapter specifically calls Mazzie’s cards oversized. Her deck cannot give an exact scale for the tin.",
      card([456,705,488,48],"About the size of a playing card","",21,"ink")),
    ask("price","The quoted price","3 ¶¶59–62 · out of reach",
      "The Professor quotes one argent for a dose. He says that is beyond his means. Warden says he has not tried it.",
      card([995,203,352,109],"One argent","His price for a dose",34,"gold")),
    ask("names","Two possible sellers","3 ¶¶63–68 · what he has heard",
      "The Professor has heard that Truss has some and is less sure of Gerald the Idle. He rules out both as makers or importers.",
      card([990,390,362,136],"Word of Truss","Less certain of Gerald",32,"gold","page")),
    ask("unknown","The source stays open","3 ¶¶67–73 · who brings it in",
      "The Professor cannot identify the supplier. A syndicate and a newcomer are possibilities raised in conversation.",
      card([995,610,352,101],"Who supplies it?","He cannot say",31,"ink","box")),
    ask("leads","From a price to a rumour","3 ¶¶61–66 · the next questions",
      "Warden asks first where the drug comes from, then where a customer could get hold of it. Only the second question yields names.",
      {mark:"link",from:"price",to:"names",line:"dashed",arrow:"end",weight:3,tint:"gold"}),
    ask("rumour","Names by hearsay","3 ¶¶63–68 · the source",
      "A lead on who might sell it does not identify who makes it.",
      {mark:"link",from:"names",to:"unknown",line:"dashed",arrow:"end",weight:3,tint:"gold"}),
    // A key for the material transfers and the hearsay on either side.
    rule([[70,736],[126,736]],3,"teal"),words(259,744,"Custody of the tin",21,"teal","caption"),
    rule([[1006,736],[1062,736]],3,"gold","dashed"),words(1200,744,"A reported lead",21,"gold","caption"),
    rule([[58,769],[1342,769]],1.6),
    // Payment sits beside a light. The last return is the stolen purse.
    cut(box(479,837,27,43),"ink",2,"paper"),rule([[492,844],[492,829]],2),
    cut(smooth([[492,796],[502,817],[499,827],[491,832],[482,825],[481,817]],4,true),"gold",3),
    cut([[457,881],[529,881],[522,889],[464,889]],"ink",2,"gold"),
    ask("light","Beside the flame","3 ¶¶15–22, 76 · the table",
      "When he admits Warden the Professor sets the candle down on a table beside his green chair. The candle marks where Warden leaves his money.",
      cut(box(471,890,43,6),"ink",2)),
    ask("trick","The old method","3 ¶¶46–48, 83–86 · a wallet and a bracelet in memory",
      "At his best the Professor could return something a stranger seemed to have dropped and take something dearer in exchange. Warden recalls a wallet and bracelet. The purse coming back now is his own.",
      cut(smooth([[907,818],[926,839],[936,875],[924,895],[875,895],[861,878],[869,843],[888,818]],6,true),"ink",3,"gold")),
    cut([[884,818],[875,802],[897,809],[920,802],[913,818]],"ink",2,"gold"),
    rule([[882,820],[916,820]],5),rule([[884,825],[913,825]],2),
    rule(smooth([[915,824],[937,834],[944,817],[923,818],[912,822],[937,852]],3),2),
    rule(smooth([[889,837],[881,856],[882,875]],5),2),
    rule(smooth([[907,837],[913,856],[913,875]],5),2),
    ask("coins","What Warden pays","3 ¶76 · beside the candle",
      "Warden sets down one argent and then another. The Professor has already opened the tin. Nobody sells Warden a disk.",
      card([59,793,380,113],"Two coins left","Beside the candle",32,"teal")),
    [650,750].map(x=>cut(ring(x,850,41,41,30),"gold",4)),
    ask("first-coin","The first argent","3 ¶¶61–62, 76 · one dose at the quoted price",
      "The first coin alone would pay for a dose at the going rate. It is the Professor who has told Warden that price and said he cannot afford to try the drug himself.",
      cut(ring(650,850,31,31,30),"gold",2,"paper")),
    ask("second-coin","A look across the table","3 ¶¶42, 76 · the second payment",
      "The Professor gives Warden a look. Warden sighs and doubles the payment. His former teacher depends on gifts from old pupils. The story never specifies an agreed fee.",
      cut(ring(750,850,31,31,30),"gold",2,"paper")),
    words(650,858,"I",24,"gold"),words(750,858,"II",24,"gold"),
    ask("purse","What the Professor returns","3 ¶¶83–86 · the parting joke",
      "The Professor tosses back Warden’s purse after he has already returned the tin. Warden asks whether he needs to check it. The text leaves the instant of the theft unobserved.",
      card([960,793,398,113],"One purse returned","A pickpocket’s farewell",32,"ink")),
  ];
  return sheet(waits,"","A name for the disks",
    "Read down the left for the tin and down the right for what the Professor has heard. Compare the price he quotes with the coins Warden leaves behind.",
    {chart:"diagram",archetype:"board",cartouche:[700,97],spec:marks.flat(Infinity)},[],
    "The enlarged tin and coins compare what changes hands. The chapter gives the number of disks and their colour. The hinge, purse and arrangement are imagined. The numerals indicate the order in which Warden sets down the two coins. No lettering on the currency is described.");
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
  const split=508, y=423, bar=747;
  // The way back through the hall runs left. In the pub the reader follows
  // the voices to the right. There is no street joining the two interiors.
  const anchors={wait:[438,y],desk:[959,y],handle:[674,y],hall:[306,y],
    exit:[137,y],earl:[273,bar],back:[1042,bar],stairs:[1301,bar-109]};
  const {wait,desk,handle,hall,exit,earl,back,stairs}=anchors;
  const heart = [[0,-8],[-6,-13],[-13,-11],[-17,-4],[-13,4],[0,17],[13,4],[17,-4],[13,-11],[6,-13]];
  const scene=group(
    frame(31,33,1369,split-16,gold),frame(31,split+15,1369,792,pine),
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
  // The retreat belongs to a flashback. It shares no road with the Earl.
  const war=group(
    frame(31,802,1369,928,slate),
    shape(box(333,895,990,5),"foundation",timber),
    [397,439,481,523,565].map(x=>group(man(x,894,{scale:3.4}),line([[x+8,899],[x+8,834]],2))),
    man(630,894,{tint:rust,scale:3.4}),man(682,894,{tint:pine,scale:4}),
    line([[630,870],[777,854]],3),line([[682,880],[810,875]],3),
    [849,887,925].map(x=>group(man(x,894,{tint:cobalt,scale:3.4,flip:true}),line([[x,866],[x-140,860]],2))),
    shape([[966,873],[1009,859],[983,829],[1028,850],[1046,824],[1052,852],[1094,844],[1060,869],[1088,890],[1036,879],[1006,893],[1012,869]],"glass","#f5c756"),
    man(1230,894,{scale:3.5,tint:rust,pose:"walk",flip:true}),man(1284,894,{scale:4,tint:pine,pose:"walk",flip:true}),
    line([[1137,877],[1190,877]],2),line([[1152,870],[1137,877],[1152,884]],2),
  );
  const places={
    settlements:{"Drawing room":spot(wait,22,48),"The desk":spot(desk,0,48),"Brass handle":spot(handle,0,48),
      "Long hall":spot(hall,0,48),"Gilded door":spot(exit,0,48),
      "Staggering Earl":spot(earl,0,28),"Back room":spot(back,0,28),"Warden’s room":spot(stairs,-16,-27)},
    titles:{"Chapter 1 · Kor’s Heights":[277,234,0,24,"region"],"A hand on the door":[870,108,0,26,"plain"],
      "One small offer":[870,151,0,26,"warning"],"Chapter 2 · Low Town":[272,551,0,20,"region"],
      "He follows the voices":[710,552,0,21,"plain"],"A tax on pensions":[1094,552,0,22,"warning"],
      "3 · At Beneharnum":[183,850,0,20,"region"],"Before the Earl":[183,891,0,20,"plain"],
      "Five ranks behind":[455,918,0,15,"plain"],"Two volunteers":[665,918,0,15,"plain"],
      "Dren":[880,918,0,15,"plain"],"A silent hex":[1034,918,0,15,"warning"],"Retreat":[1240,918,0,16,"plain"]},
    regions:{"At the general’s":panel(0,0,1400,split),"At the Earl":panel(0,split,1400,800),"Beneharnum":panel(0,801,1400,948)},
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
  const view=roomsPlan({...killing,limits:killingOpening+" Neither man has seen Rhaine there."},"-study","Two visits, one name",
    "Read back from the desk to the gilded door, then follow the voices inside the Earl. Edwin speaks of his son. Adolphus remembers a man who stood up for soldiers.",
    anchors,group(scene,war),split,places,route,[
      {from:"Drawing room",to:"The desk",via:[handle]}, {from:"The desk",to:"Brass handle",via:[[804,y]]},
      {from:"Brass handle",to:"Long hall",via:[wait]}, {from:"Long hall",to:"Gilded door",via:[[215,y]]},
      {from:"Gilded door",to:"Staggering Earl",directed:true,break:"Chapters 1–2 · Warden describes the return without naming the intervening streets."},
      {from:"Staggering Earl",to:"Back room",via:[[700,bar]]},
      {from:"Back room",to:"Warden’s room",via:[[1191,bar]]}],
    "Two imagined elevations. The furniture and exits follow the chapters. The red lines trace the order of rooms without assigning bearings or lengths. Some tours follow a conversation or object across the room. The separate strip below shows phases of the battle in chapter 3. The armies, flash and retreat are illustrative and the excerpt breaks off as the men fall back.");
  return detailWalks(killing,view,{
    wait:"Drawing room", handle:"Brass handle", desk:"The desk", hall:"Long hall",exit:"Gilded door",
    botha:["Botha’s post",557,y], frame:["Door frame",663,y-20], inside:["Study entrance",743,y],
    books:["Bookshelves",796,y-104], fire:["Cold fireplace",964,y-125],
    seat:["Visitor’s chair",884,y-25], general:["General’s chair",1062,y-25],
    drawer:["Drawer",1013,y-32], case:["Locket",962,y-69], window:["Study window",1120,y-108],
    front:["Front room",218,y],
    earl:"Staggering Earl", back:"Back room", stairs:"Warden’s room", tables:["Rough tables",461,bar],
    counter:["Long counter",742,bar], nod:["Hroudland",905,bar], sword:["Roussel",965,bar], smile:["Rabbit",1024,bar],
    chief:["Adolphus",1132,bar], foot:["Foot of the stairs",1191,bar], door:["Bar door",123,bar],
    field:["Beneharnum",342,893], ranks:["Five ranks",478,893], line:["Front rank",630,893],
    pike:["Pikes",760,860], contact:["First contact",821,891], dren:["Dren line",908,892],
    flash:["Battle hex",1034,859], breach:["Exposed flank",1112,892], withdrawal:["Withdrawal",1248,893],
  },[
    ["botha","Botha admits a visitor","Botha alone moves freely across the threshold. Watch him decide what sort of welcome the caller deserves.",[
      ["wait","A familiar face","1 ¶¶6–7","From his chair Warden recognizes a man he remembers meeting just twice. The glare he gets seems excessive for so slight an acquaintance."],
      ["botha","No refreshments","1 ¶¶8–14","From his post Botha disputes that Warden even qualifies as a guest. An appeal to family hospitality gets the visitor nowhere."],
      ["inside","The bell","1 ¶15","A sound from the other side sends Botha into the room."],
      ["botha","A gesture","1 ¶15","He comes back out after a moment and waves Warden over."],
      ["frame","A promise to repay","1 ¶¶16–19","A joke about a tip leaves both men squeezed in the doorway. Warden takes the suggestion of compensation seriously enough to stop."],
      ["handle","The door closes","1 ¶24","Botha closes the door after Warden enters. Only then do the two men at the desk begin to speak."],
    ]],
    ["desk","The general’s study","Follow Warden’s gaze through the furnishings, across the desk and finally out of the family conversation.",[
      ["inside","A first impression","1 ¶¶19–20","From the door the eye goes to the expensive furnishings. Warden thinks the general could easily have afforded greater splendour."],
      ["books","Leather and ebony","1 ¶20","Shelves reach into the corners. Warden puts a Low Town property value on what he sees in the room."],
      ["fire","A fireplace in a drought","1 ¶¶2, 20","Most of the back wall belongs to a stone fireplace. Even the memory of heat is oppressive today."],
      ["general","An old acquaintance","1 ¶¶21–23","The man behind the desk recalls a first winter in Nestria. Warden remembers him walking the line with just an adjutant."],
      ["seat","Across from Edwin","1 ¶¶24–31","Warden waves the general back into his chair and takes the opposite seat. An offer of coffee brings Botha’s service back into the conversation."],
      ["desk","A request for business","1 ¶¶34–48","Family questions and talk of the weather get them nowhere. Warden asks what the general wants done."],
      ["window","Avoiding a face","1 ¶¶81–84","When Edwin speaks of Roland’s devotion to Rhaine, Warden looks at the dusty window behind him."],
      ["seat","Getting up","1 ¶¶87–91","Warden refuses the search and rises from the sticky leather seat after a last assurance about his memories of the family."],
      ["handle","One hand on the brass","1 ¶¶92–93","Only now does a face come back to him. He stops long enough to offer to listen for news.",["The face he remembers","-locket?item=eyes"]],
    ]],
    ["gold","The locket’s two crossings","Follow the object from concealment to a second transfer. The last crossing takes Edwin himself away from the desk.",[
      ["drawer","At the bottom","1 ¶48","Edwin studies his visitor before reaching down into a drawer for an object."],
      ["desk","The first transfer","1 ¶49","He slides it across the desk while explaining how his daughter got her name."],
      ["seat","The catch opens","1 ¶¶50–51","In his hand Warden finds a tiny oil portrait. It is hard to see a likeness to the old man beyond the blue eyes."],
      ["case","A trace of hair","1 ¶¶51, 92","The red of the painted hair stays with him. At the door it will connect the woman in the locket with the man he remembers."],
      ["desk","Left lying","1 ¶92","When his hand reaches the door the miniature is still on the table. The passage gives no instant for when he put it down."],
      ["general","A sudden movement","1 ¶¶93–94","The offer of a listening ear sends Edwin to his feet. He covers the space to his departing guest almost at a run."],
      ["handle","The second transfer","1 ¶¶94–96","Edwin presses the locket into Warden’s hand with an offer of money. The question about the quarrel follows.",["What goes with the locket","-locket?item=hand"]],
    ]],
    ["leave","From the quarrel to the counter","Reconstruct the one itinerary the chapter gives in small steps. The long way back to Low Town remains a gap.",[
      ["handle","The last answer","1 ¶¶95–96","At the point of leaving Warden learns that the family quarrel concerned the circumstances of Roland’s death."],
      ["wait","Through the parlour","1 ¶97","The narration calls this room the parlour on the way out. Botha’s presence places the visitor back where he waited."],
      ["hall","Past Botha","1 ¶97","The servant has another scowl for him. Warden goes straight along the hall in silence."],
      ["front","One more room","1 ¶97","The hall leads through a front room before he reaches the gilded door."],
      ["exit","A wish to undo the visit","1 ¶97","By the time he steps out into the sun he wants the last five minutes back."],
      ["earl","A different heat","2 ¶¶1–2","The street journey receives little space. A coin to a woman in the heat precedes his relief at reaching the cool bar."],
      ["tables","An unattended business","2 ¶3","He expects a drink. Neither his partner nor Adeline is out front among the rows of tables."],
      ["counter","Following voices","2 ¶3","Sounds from behind the counter send him past the point where he expected to be served."],
      ["back","Unexpected company","2 ¶¶4–5","Adolphus is laughing in the middle of a group of three men. Recognition changes Warden’s mood."],
    ]],
    ["visitors","The three visitors","Follow the shifts of attention among Hroudland’s party. They are already together in the private area when Warden finds them.",[
      ["chief","The host","2 ¶¶4–5","Adolphus dominates the gathering in size and good humour. Warden takes a moment to recognize the others."],
      ["nod","A hand held out","2 ¶¶6–8","Hroudland has to withdraw a proffered hand. He speaks of neglected veterans as brothers."],
      ["sword","The man to watch","2 ¶¶9–10","The senior officer has rank on his side. Warden doubts it would count for much if Roussel wanted to hurt somebody."],
      ["smile","A joke about a wife","2 ¶¶11–16","Rabbit comments on the suit and gets a story about his own wife in return. He laughs because he has never married."],
      ["sword","A hand on steel","2 ¶¶16–20","Roussel is already on edge. When Warden denies the men have anything in common his hand tightens on his sword."],
      ["nod","No need to look","2 ¶¶21–24","Hroudland checks the impulse without turning. He presses the Association’s case until Warden flips him a copper."],
      ["chief","The invitation","2 ¶25","Hroudland tells Warden who he really came to see. The man he calls the Hero of Aunis is welcome at a meeting."],
      ["back","Three depart together","2 ¶26","Hroudland signals and the two men follow him out. The account supplies no route beyond the meeting."],
    ]],
    ["partners","When the party has gone","Follow the argument from the visitors’ departure to Warden’s change of clothes. The two partners disagree about what soldiers owe one another.",[
      ["back","A cigarette at last","2 ¶27","Warden rolls the cigarette he wanted at the general’s. Left alone with him, his partner looks worried."],
      ["chief","What the visitors wanted","2 ¶¶28–35","Adolphus says they asked about the bill. It seems enough to him that they were soldiers too."],
      ["back","A name in dispute","2 ¶¶36–39","Warden asks his partner what happened the last time the Association had power. In reply he hears Roland defended by name."],
      ["chief","A soldier’s entitlement","2 ¶¶40–45","Adolphus objects to the tax on pensions. Warden remembers a benefit he usually leaves unclaimed."],
      ["foot","Leaving a mess","2 ¶¶46–49","A warning about the Association and a cigarette ground into the floor finish the exchange. Warden heads upstairs."],
      ["stairs","Out of the suit","2 ¶49","He changes out of his dress clothes in his room and takes pixie’s breath."],
      ["door","Back to work","2 ¶49","He heads out into the street again. The way down and choice of exit are schematic."],
    ]],
    ["pikes","Warden at Beneharnum","Read the flashback as a sequence from muster to retreat. The strip gives no bearing, exact deployment or distance for the retreat.",[
      ["field","Morning muster","3 ¶¶1–6","After weeks of transport and drill the private stands in formation. He cannot hear the mounted officer over the guns."],
      ["line","Two volunteers","3 ¶¶7–10","Adolphus is beside him. Both volunteered for double pay, and Warden also wants to attract the attention of his superiors."],
      ["ranks","Five ranks at their backs","3 ¶11","An uneven drumbeat sets the unit moving. The five rows behind the volunteers move in step with them."],
      ["pike","Fifty paces","3 ¶¶14–16","He makes out a man remarkably like himself on the other side. The rank levels its spears and comes to a halt just out of reach."],
      ["contact","A push from behind","3 ¶¶17–21","The men behind press forward and the two opposing pikes miss. Warden drops his spear for a dirk in the crush."],
      ["dren","The line starts to buckle","3 ¶¶22–25","Warden gets past a second man. Feeling the line bend he calls for one more push."],
      ["flash","Light without sound","3 ¶¶26–28","A battle hex strikes his own side. Screams follow the silent flash. The Dren straighten their line."],
      ["breach","No support","3 ¶¶28–31","When Warden looks up from a third opponent, only Adolphus is still standing with him. His neighbour fights on."],
      ["withdrawal","Two calls","3 ¶¶32–35","Warden catches his comrade’s armour and calls twice. Adolphus nods and they begin to fall back together."],
    ]],
  ],{
    "botha inside":[handle],"general handle":[[1020,y],[792,y]],"stairs door":[[1191,bar]],
    "seat handle":[[850,y]],"desk window":[[1032,y-67]],"line ranks":[[580,878]],
  });

}

function bedroom() {
  const y=425, z=831, split=514;
  const anchors={stairs:[206,y],door:[397,y],stool:[639,y],wardrobe:[1177,y],
    canal:[140,z],stoop:[517,z],room:[937,z]};
  const {stairs,door,stool,wardrobe,canal,stoop,room}=anchors;
  const flat=group(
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
  );
  // Make room between the two searches for the rounds and the lesson.
  const level=y=>218+(y-218)*.73;
  const scene=group(
    frame(32,35,1368,401,slate),frame(32,split+13,1368,923,rust),
    {structures:flat.structures.map(s=>({...s,points:s.points.map(([x,y])=>[x,level(y)])})),
     lines:flat.lines.map(l=>({...l,points:l.points.map(([x,y])=>[x,level(y)])}))},
    frame(32,408,1368,504,pine),shape(box(208,489,1116,4),"foundation",timber),
    man(228,489,{tint:rust,pose:"walk",scale:3}),man(275,489,{scale:3,pose:"hold"}),
    [355,402].map(x=>crate(x,489,{scale:2.5})),man(376,489,{scale:2.8}),
    K.door(477,451,32,38),[556,592].map(x=>man(x,489,{tint:pine,scale:3})),
    [664,688].map(x=>crate(x,489,{scale:3})),boat(746,487,{scale:1.9,crew:0,oars:false}),
    [836,887,937].map((x,i)=>hut(x,489,{w:19,h:12,scale:1.87,tilt:i%2?3:-4})),
    inside(993,489,219,47,"#c79972"),shape([[997,448],[1026,448],[1026,481],[1016,486],[997,482]],"interior",timber),
    fixture(1075,489,3,pine,false),table(1107,489,{w:17,scale:3}),fixture(1140,489,3,rust,true),
    shape(box(1251,468,65,21),"masonry",timber),man(1245,489,{scale:2.8}),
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
  for(const p of [stairs,door,stool,wardrobe]) p[1]=level(y);
  const places={
    settlements:{"Second stairwell":spot(stairs,0,21),"Unlocked door":spot(door,13,21),
      "Living room":spot(stool,0,21),"Bedroom":spot(wardrobe,0,21),
      "Canal":spot(canal,0,47),"The stoop":spot(stoop,0,47),"Professor’s room":spot(room,55,47)},
    titles:{"Chapter 1 · Near the docks":[811,101,0,26,"region"],
      "No sign of a struggle":[653,190,0,23,"plain"],
      "A winter coat":[1027,190,0,27,"warning"],
      "2 · Rounds":[124,453,0,19,"region"],"Cove Street":[277,434,0,15,"plain"],
      "Cross Market":[395,434,0,15,"plain"],"Broad Street":[572,434,0,15,"plain"],
      "Docks":[719,434,0,15,"plain"],"Isthmus":[890,434,0,15,"plain"],
      "Mazzie’s lesson":[1098,430,0,16,"warning"],"A bar":[1277,434,0,15,"plain"],
      "Chapter 3 · North by the canal":[279,584,0,25,"region"],
      "Another candle":[857,586,0,24,"plain"],"The same tin":[1198,586,0,29,"warning"]},
    regions:{"Reinhardt’s flat":panel(0,0,1400,403),"The street and the lesson":panel(184,405,1365,507),"To the Professor":panel(0,split,1400,960)},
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
  const view=roomsPlan(waits,"-rooms","By the light of a match",
    "Follow Warden indoors twice. One candle reveals the coat with the tin. Another lights the table where he leaves two coins.",
    anchors,scene,split,places,route,[
      {from:"Second stairwell",to:"Unlocked door",via:[[311,level(y)]]},
      {from:"Unlocked door",to:"Living room",via:[[523,level(y)]]},
      {from:"Living room",to:"Bedroom",via:[[825,level(y)]]},
      {from:"Bedroom",to:"Canal",directed:true,break:"Chapters 1–3 · Warden goes on his rounds, visits Mazzie and stops for a drink before following the canal."},
      {from:"Canal",to:"The stoop",via:[[286,z]]},{from:"The stoop",to:"Professor’s room",via:[[684,z]]}],
    "Imagined sections in reading order. The canal and old ironworks set the scene. Distances, room layouts and clothing are illustrative. Warden appears twice upstairs to show two moments. The narrow middle strip shows intervening encounters in reading order. The streets between the panels are unknown. Tours can follow a report or an object as well as a person.");
  const floor=stairs[1];
  return detailWalks(waits,view,{
    stair:"Second stairwell", threshold:"Unlocked door", living:"Living room", bedroom:"Bedroom",
    guard:["Waiting guards",120,floor], hall:["Hallway",282,floor], step:["Inside the flat",456,floor],
    body:["Gertrude",515,floor], stool:["The stool",640,floor-15], shelf:["Keepsakes",749,284],
    back:["Bedroom door",824,floor], bed:["Marital bed",919,floor], match:["Candlelight",1008,312],
    coat:["Winter coat",1150,306], box:["Leaning closet",1230,floor],
    cove:["Cove Street",252,489], market:["Cross Market",369,489], pritt:["Past Pritt Street",494,489],
    broad:["Broad Street",531,489], men:["Ling Chi’s men",576,489], docks:["Docks",665,489],
    ship:["The caravel",746,489], bowl:["A beggar’s bowl",792,489], bay:["Towards the bay",834,489],
    roads:["Isthmus",913,489], shack:["Mazzie’s",1009,489], mazzie:["Mazzie’s chair",1075,477],
    table:["Card table",1107,469], wren:["Wren’s chair",1140,477], street:["Outside the shack",972,489],
    bar:["Near the pier",1279,489],
    canal:"Canal", hempden:["Hempden",324,z], stoop:"The stoop", broken:["Broken door",675,z],
    corridor:["Hall’s end",780,z], room:"Professor’s room", seat:["Green chair",1198,z-37],
    candle:["Table by the chair",1062,z-65], packet:["Tin",1160,z-54], stool2:["Wooden stool",922,z-32],
    purse:["Warden’s hand",951,z-54],
  },[
    ["officers","Haimlin and the guards","The officer’s account stops outside. Read on for what his men do when Warden can no longer bring Reinhardt out.",[
      ["guard","A deployment","1 ¶¶20–21","A captain admits Warden downstairs. A second group waiting on the stair tells him which flat to try."],
      ["stair","A request","1 ¶¶22–28","The lieutenant places the girl at the station. On hearing that Warden knows her father he asks him to negotiate."],
      ["hall","Waiting behind","1 ¶¶29–31","Warden announces that he will enter by himself. The guards have been preparing to break in."],
      ["threshold","No force required","1 ¶31","The door swings open freely. The men wait outside while the negotiation lasts."],
      ["step","Two men enter","1 ¶¶53–54","Only after Reinhardt turns the knife on himself do two officers come through the door."],
      ["body","What sends one back","1 ¶54","The second man catches sight of Gertrude. He cannot stay."],
      ["hall","Back in the hallway","1 ¶¶54–60","Warden hears him retching outside. Haimlin remains in the flat, barely moving while Warden searches."],
    ]],
    ["talk","Reinhardt and Warden","Follow Warden’s attempts to keep the veteran talking. The stool marks where Reinhardt stays throughout.",[
      ["threshold","Three knocks","1 ¶29","Warden identifies himself by name before he enters. No answer comes."],
      ["step","A familiar reflex","1 ¶¶30–33","He goes through the door fast, braced for an attack as he was on raids for Black House."],
      ["body","A wide detour","1 ¶¶34–36","He sees Gertrude first. He gives the body a wide berth when he comes closer to her husband."],
      ["stool","The knife","1 ¶¶36–42","The man on the small stool stares at his hands. He ignores a request to throw the kitchen knife away."],
      ["living","A way out offered","1 ¶¶44–47","Warden offers to come outside with him. Reinhardt answers with a memory of how he took the knife."],
      ["stool","Sarah","1 ¶¶49–51","Only after naming his daughter does Reinhardt look up. He says she would have died too if she had stayed."],
      ["step","A step back","1 ¶¶52–54","Warden recoils. Reinhardt kills himself before the officers rush in. The drawing separates the speakers without fixing a distance."],
    ]],
    ["search","What the search turns up","Inspect the two rooms with Warden. Even a real discovery leaves the cause of the killing in doubt.",[
      ["living","An unexpected stillness","1 ¶¶57–58","No furniture or crockery appears smashed. Warden sees no sign of a struggle."],
      ["shelf","Ordinary possessions","1 ¶58","A vase of fading flowers, prayer medals and a candelabra give him nothing to work with."],
      ["back","A second door","1 ¶59","He opens the back bedroom. There is no window and too little light to search."],
      ["match","Four matches","1 ¶59","Three matches go on finding a candle. The fourth lights it."],
      ["bed","A shared bed","1 ¶59","The light reveals the couple’s bed and little else beyond a closet."],
      ["box","An improvised support","1 ¶59","A crate props up the closet where one leg has broken."],
      ["coat","A question of size","1 ¶59","Warden attributes the winter coat to Reinhardt because of its size."],
      ["bedroom","A hidden tin","1 ¶¶59–60","Two red disks lie inside a tin in the front pocket. He closes it, pockets it and goes back out after about ten minutes.",["The coat pocket","-tin?item=pocket"]],
      ["living","An officer still waiting","1 ¶¶60–62","Haimlin has scarcely moved. His claim never to have seen anything like this draws a troubling reply from Warden."],
    ]],
    ["rounds","Business on the way east","Warden makes his rounds before dark. Follow the changes of authority between a market he polices and a street where others police him.",[
      ["cove","An offer of hop","2 ¶¶1–2","A dealer tries to sell him a vial. Warden says he supplies the dealer’s own superiors."],
      ["market","A tinker under protection","2 ¶2","One child distracts the tinker and another comes at him from the side. Warden keeps quiet despite taking money for the man’s protection."],
      ["pritt","A delivery","2 ¶2","Beyond Pritt Street he leaves dreamvine with a madam. The women on the balcony have news to trade."],
      ["broad","Through Kirentown","2 ¶3","The way to the docks along Broad Street takes him through Ling Chi’s territory."],
      ["men","A polite escort","2 ¶3","After a block and a half two men with machetes fall in with him. They see him on his way at a steady pace."],
      ["docks","Work at last","2 ¶4","A Free Cities caravel means work unloading. Business has been slow since the Crown imposed its tariff on Nestrian goods."],
      ["ship","The purser","2 ¶4","Warden hands over a signed paper and receives a purse heavy with coin."],
      ["bowl","The smallest coin","2 ¶4","On the way out Warden drops one coin into a beggar’s bowl. He believes the man can walk perfectly well."],
    ]],
    ["guardian","A visit to the Isthmus","The last part of a working day takes Warden out to the bay. His offer of company on the way home gives him a reason to watch Wren’s lesson.",[
      ["docks","Business runs late","2 ¶¶4–6","The meeting on the docks is only one stop on his rounds. The daylight is going by the time he can turn to personal matters."],
      ["bay","East of the docks","2 ¶6","The Isthmus is a narrow projection into the bay. Warden distinguishes its poverty even from the rest of Low Town."],
      ["roads","A changing street plan","2 ¶¶7–8","He hurries along unpaved streets. He has learned the route by heart, but shacks can spring up where a lane used to be."],
      ["shack","At the hide curtain","2 ¶¶9–10","Skulls decorate the front. In a neighbourhood where a door is a luxury, a hide screens the one-room dwelling."],
      ["wren","The other chair","2 ¶¶10–16","The boy is already sitting opposite his teacher. Warden offers to walk home with him."],
      ["shack","The curtain closes","2 ¶¶17–19","Warden steps in and shuts the curtain. He paid for the lesson and tells Wren to finish it."],
      ["table","A last mistake","2 ¶¶36–39","After five successes Wren predicts the Broken Cage. The ship on the next card belongs to Dashed Hopes."],
      ["street","Sent ahead","2 ¶¶42–47","Wren objects when Warden sends him out. Mazzie has already made the streets safe for her pupil by forbidding anyone to touch him."],
      ["wren","A change of occupant","2 ¶¶48–53","Warden sits down in the chair Wren has just vacated. Mazzie reminds him how quickly the boy learned the trick."],
    ]],
    ["rhymer","What Warden came to ask","Read the private conversation across the table. Each change of speaker brings a different limit to Mazzie’s power.",[
      ["wren","A contract remembered","2 ¶¶48–59","After taking Wren’s seat, Warden hears his original terms repeated. Keep the boy safe from his own gift and teach him some basic charms."],
      ["mazzie","The end of instruction","2 ¶¶65–69","Mazzie says Wren has gone as far with her as he can. He will need another teacher to have a chance at mastery."],
      ["wren","Another person at risk","2 ¶¶70–78","Warden finally brings up his real reason for coming. Yancey introduced them. Now he wants Mazzie to visit the sick man."],
      ["mazzie","No visit","2 ¶¶79–87","She asks how long he has been ill. She refuses to offer him hope she believes to be false."],
      ["shack","A promise to pay","2 ¶¶88–89","Warden offers to bring the next payment in a week. He puts out his cigarette and leaves."],
      ["street","No companion","2 ¶90","Wren has gone on without him. Warden looks for trouble on the way home."],
      ["bar","Solitude","3 ¶¶1–2","Instead of going straight to the Earl he stops a few blocks from the pier. After two drinks he leaves as other customers come in."],
    ]],
    ["teacher","Calling on an old teacher","Trace the last approach through Hempden and the exchange of objects between the two men.",[
      ["canal","North from the docks","3 ¶¶2–3","About dinner time Warden follows the canal towards the western industrial districts."],
      ["hempden","Dark forges","3 ¶¶3–4","He remembers when the ironworks still paid wages. The loss of the Nestrian market put out their furnaces."],
      ["stoop","Making room","3 ¶¶5–9","None of the three men answers him. One leans just far enough to let him through."],
      ["broken","No hinges","3 ¶9","The outside door has come off its hinges. Warden has to lift it out of his way."],
      ["corridor","A royal visitor","3 ¶¶10–14","He knocks at the end of the hall and announces himself as Queen Bess. He hesitates at the darkness inside."],
      ["candle","Light to enter by","3 ¶¶15–22","His teacher lights a candle, admits him and sets it down beside a green chair."],
      ["stool2","Face to face","3 ¶29","Warden drags a stool from the corner to sit opposite the Professor."],
      ["seat","A missing weapon","3 ¶¶35–38","The Professor has already picked his pocket. He produces the dagger and throws it back."],
      ["room","The pupil’s turn","3 ¶¶49–50","Warden sends the tin across the room. This is the object he has brought from the flat."],
      ["packet","A street name","3 ¶¶50–58","The Professor shakes the tin beside his ear and opens it. The drug’s name brings back a childhood epidemic."],
      ["candle","Two coins","3 ¶76","Warden leaves an argent next to the candle and adds another at a look from his teacher."],
      ["seat","A request refused","3 ¶¶77–80","The Professor asks to keep the tin. Warden takes it back for his satchel and warns him off the drug."],
      ["purse","The last throw","3 ¶¶82–86","At parting Warden holds out his hand. The Professor tosses him his own purse."],
    ]],
  ],{
    "step stool":[[554,floor]],"bedroom living":[[824,floor]],"shack wren":[[1030,489]],
    "street wren":[[1009,489]],"corridor candle":[[800,z],[978,z]],"seat purse":[[1080,759]],
  });

}

// In the telling the morning starts twice. A visit already under way makes
// room for yesterday’s summons and, later, an earlier quarrel.
function montgomeryTime() {
  return timeline(killing,"The cost of command",
    "Read across for the telling, up for the order of events. Edwin reports the quarrel early in the interview. Warden learns its subject only after he offers to help.",
    {
      archetype:"warp",calendar:"Tomorrow, the Killing · Chapters 1–3",
      chronology:{
        basis:"The general’s letter arrived yesterday. His daughter has been missing two days. A quarrel precedes the absence. The next chapter takes the argument about pensions back to the end of the war. Chapter 3 goes further back to the front rank.",
        uncertainty:"Read relative order, not elapsed years. Placing the battle just after training before the first winter’s meeting with Edwin is an estimate. The excerpt gives no exact dates for either, or for Roland’s death.",
        travel:"The trip from Kor’s Heights to Low Town skips the streets in between. The switch from the Earl to Beneharnum is a memory.",
        refs:[0],
      },
      warp:{mode:"narrative",readingScale:{unit:"passage",segments:[{t0:0,t1:33}],xLeft:173,xRight:1360},
        storyScale:{unit:"sequence",segments:[{t0:0,t1:33}],yBottom:855,yTop:130},storyLabel:"Order of events",
        storyTicks:ticks([[2,"First battle"],[7,"First winter"],[9,"Pension"],[12,"Two days"],[16,"Visit"],[21,"Refusal"],[26,"At the Earl"],[31,"Warning"]])},
      axis:{label:"Reading order",ticks:ticks([[1,"Heat"],[5,"Desk"],[7,"Absence"],[13,"Refusal"],[16,"Quarrel"],[20,"Visitors"],[24,"Tax"],[28,"Pikes"],[32,"Retreat"]])},
      eras:[{id:"visit",label:"Kor’s Heights · Chapter 1",t0:0,t1:17.5},
        {id:"pub",label:"Low Town · Chapter 2",t0:17.5,t1:26.5},
        {id:"battle",label:"Beneharnum · Chapter 3",t0:26.5,t1:33}],
      annotations:[
        {at:[225,181],width:304,title:"The general’s account",text:"Rhaine finished school six months ago and has resisted marriage. We hear only her father’s side of their argument."},
        {at:[217,761],width:286,title:"A summons recalled",text:"The day before the interview, a man in crimson livery came to the Earl. Warden nearly sent him away."},
        {at:[597,659],width:296,title:"The last question",text:"Only after the offer does Edwin name his son’s death as the cause of the quarrel. He calls it murder."},
      ],
    },
    [["now","The visit",rust],["then","Before the visit",slate],["pub","At the Earl",pine],["battle","Under arms",cobalt]],
    [
      ["heat","now","In the heat","Morning","1 ¶¶2–3 · waiting","Warden is already at the mansion in Kor’s Heights.",14],
      ["letter","then","A summons","Yesterday","1 ¶3 · the letter","Edwin’s letter requested a meeting the following morning.",13,"milestone","flashback"],
      ["bell","now","The bell","At the door","1 ¶¶7–19","Botha has been watching Warden. A signal from inside at last gets the visitor through the door.",15],
      ["winter","battle","A night watch","First winter","1 ¶¶21–22","The sight of Edwin recalls a general in a muddy coat touring the lines with only an adjutant for company.",7,"milestone","flashback"],
      ["desk","now","Across the desk","After the bell","1 ¶¶15–24 · the study","Botha admits Warden. He sits opposite the general.",16],
      ["gold","now","The miniature","In the study","1 ¶¶48–51 · the drawer","Edwin shows Warden his daughter’s likeness in a gold locket.",17],
      ["gone","then","Rhaine missing","Two days earlier","1 ¶¶53–57 · the absence","Edwin says she has been missing for two days. He thinks she chose to go.",12,"milestone","flashback"],
      ["row","then","The quarrel","Before she went missing","1 ¶¶59, 65 · Edwin’s account","Edwin takes the quarrel as the occasion of her departure. He has yet to say what they argued about.",11,"milestone","flashback"],
      ["school","then","School ends","Six months ago","1 ¶61","Edwin traces the family difficulties to the end of his daughter’s expensive schooling. She has resisted being married off.",10,"milestone","flashback"],
      ["ask","now","Ask her back","In the study","1 ¶¶63–65 · the request","He wants Warden to find Rhaine in Low Town and ask her to come home.",18],
      ["silence","now","Silence wanted","The alternatives","1 ¶¶66–71","Warden suggests Black House. Edwin fears the agency would remember the favour. Even the reputable firms Warden mentions would leave too many traces.",19],
      ["broker","now","First of three","The shortlist","1 ¶¶73–77, 85","The name behind the request is Iomhair Gilchrist. Warden distrusts him. Edwin tells him that he came first on Gilchrist’s list.",20],
      ["refusal","now","No leverage","Sitting down","1 ¶87 · a refusal","He knows neither her friends nor her habits. Even if he found her he could not force her home.",21],
      ["face","now","A face returns","At the door","1 ¶92 · the handle","Warden pictures a man with the same hair as the woman in the locket.",22],
      ["offer","now","Only to listen","At the door","1 ¶¶93–94 · the locket","Warden offers to listen for news. He makes no promise.",23],
      ["murder","now","Her brother","After the offer","1 ¶¶95–96 · a last question","The general says the quarrel concerned her brother’s murder. This is his description of the death.",24,"revelation"],
      ["exit","now","Into the sun","Leaving","1 ¶97","Warden passes Botha, crosses the long hall and comes out wishing he could take back the last five minutes.",25],
      ["voices","pub","Voices","Back at the Earl","2 ¶¶1–5 · the counter","Warden follows the sound to Adolphus and three visitors.",26],
      ["sword","pub","A sword hilt","In private","2 ¶¶16–21","Warden rejects Hroudland’s appeal to their common service. The officer reins in Roussel without needing to look at him.",27],
      ["coin","pub","Dues","Before the invitation","2 ¶¶22–25","Warden flips Hroudland a tarnished copper and hopes it will satisfy the Association for good.",28],
      ["invite","pub","An invitation","Before they go","2 ¶¶25–26 · Hroudland","Hroudland invites Adolphus to a meeting of the Veterans’ Association.",29],
      ["pension","pub","Roland again","After they go","2 ¶¶37–43 · the pension","Adolphus defends Roland and resents the proposed tax. Warden recalls that Roland founded the Association.",30],
      ["found","then","The founder","After the war","2 ¶41","In Warden’s account, Roland mobilized veterans when Rigus was full of unemployed soldiers and the Crown feared their return to arms.",8,"milestone","flashback"],
      ["silver","then","Private’s Silver","Reparations","2 ¶¶41–42","A half ochre a month goes to each veteran for life. The first money comes from war reparations.",9,"milestone","flashback"],
      ["bill","pub","The new bill","The argument","2 ¶¶43–48","The indemnity ran out years ago. Warden recalls the High Chancellor’s proposal and warns his partner of the danger of joining the visitors.",31],
      ["suit","pub","The stairs","Leaving again","2 ¶49","The partners part without agreement. Upstairs Warden changes out of the clothes he wore to see the general.",32],
      ["training","battle","The recruits","Weeks of drill","3 ¶¶1–3","The next chapter opens with Warden a private again. He remembers the move from Rigus to Nestria and the short period of drill.",1,"milestone","flashback"],
      ["front","battle","Two volunteers","Beneharnum","3 ¶¶6–10","He and Adolphus take the front rank for double pay. The two men barely know each other yet.",2],
      ["pikes","battle","The first push","The advance","3 ¶¶11–19","The two lines halt short of one another. The ranks behind force them together and Warden drops his pike.",3],
      ["hex","battle","A silent flash","The line bends","3 ¶¶24–27","Warden thinks he feels the Dren line giving way. A battle hex tears his own ranks apart in silence.",4,"battle"],
      ["alone","battle","Only two","The rout","3 ¶¶28–31","Warden looks up from a fallen enemy to find Adolphus the only comrade still fighting at his side.",5],
      ["retreat","battle","Both fall back","In retreat","3 ¶¶32–35","Warden grabs Adolphus by the armour. It takes two calls to get his attention and bring him back from the fight.",6],
    ],[
      ["heat","letter","retrograde","The letter","1 ¶¶2–3","The heat brings the telling back to yesterday’s summons."],
      ["gold","gone","retrograde","Two days","1 ¶¶48–57","The miniature introduces the news of an absence."],
      ["row","ask","time-jump","His request","1 ¶¶59–65","Edwin asks Warden to find his daughter."],
      ["bell","winter","retrograde","The front","1 ¶¶15–22","The visit brings back Warden’s first sight of the general."],
      ["face","offer","causal","A smaller offer","1 ¶¶92–94","The face in Warden’s mind checks his departure just before he offers to listen."],
      ["pension","found","retrograde","A founder","2 ¶¶38–41","A dispute between partners leads into Warden’s account of the Association’s origins."],
      ["hex","alone","causal","The rout","3 ¶¶26–31","The hex leaves a flank unprotected and the division in flight. Two men remain fighting."],
    ],[
      ["Edwin’s entreaty","letter bell desk gold gone row school ask silence broker refusal face offer murder","Follow the general’s effort to turn a family quarrel into a private commission. Names of intermediaries come before the revelation about Roland."],
      ["Two partners","front pikes hex alone retreat voices invite pension bill suit","Start with the day the two veterans had to leave a battlefield together. End at their own bar, where they cannot agree what the veterans’ cause demands."],
      ["The cost of victory","found silver sword coin invite pension bill","Read from the peacetime emergency to the present dispute. A monthly entitlement is at stake when Hroudland pockets a single copper."],
      ["What brings Warden back","winter heat desk refusal face offer exit","A general visited the line in person when Warden was a sentry. At their meeting years later respect for the father leaves room for a refusal, until a memory of another man intervenes."],
    ]);
}

function professorTime() {
  return timeline(waits,"How news travels",
    "Start with two versions of a child’s alarm. Follow what Warden sees and what the Professor has heard. The tin comes back before the purse.",
    {
      archetype:"chronicle",calendar:"She Who Waits · Chapters 1–4",
      chronology:{
        basis:"The order follows disclosure from a report near noon to the opening of chapter 4. The last exchange sends both men back to their wartime service.",
        uncertainty:"The two reports about Sarah have no shared clock. The plague enters when a drug takes its name. Two earlier cases enter as possible parallels. Warden offers no proof of a common cause.",
        travel:"The rounds and Mazzie’s lesson intervene between the flat and the walk north. The Professor names possible sellers. Warden returns to his partner at the Earl without a reported visit to either.",
        refs:[0],
      },
      scale:{unit:"passage",xLeft:166,xRight:1363,segments:[{id:"order",mode:"linear",t0:0,t1:36}]},
      axis:{label:"Order of disclosure",ticks:ticks([[1,"Noon"],[5,"Sarah"],[9,"Coat"],[12,"Lesson"],[16,"Yancey"],[20,"Pupil"],[23,"Fever"],[27,"Payment"],[30,"Earl"],[35,"War"]])},
      eras:[{id:"flat",label:"1 · The alarm",t0:0,t1:9.5},{id:"lesson",label:"2 · Wren and Yancey",t0:9.5,t1:16.5},
        {id:"teach",label:"3 · An old teacher",t0:16.5,t1:29.5},{id:"partners",label:"4 · At the Earl",t0:29.5,t1:36}],
      annotations:[
        {at:[263,369],width:251,title:"Two tellings",text:"Karl reports a killing. The lieutenant has heard of a girl crying out about blood. Neither enters the flat with Warden."},
        {at:[390,182],width:258,title:"The girl at the station",text:"Reinhardt names his daughter. Warden hears what she saw through him."},
        {at:[992,795],width:251,title:"A familiar sound",text:"Warden knows the name of the epidemic. It takes the Professor to tell him that the same name now sells a drug."},
      ],
    },
    [["word","Reports",slate],["object","Things in hand",rust],["walk","Warden",pine],["lesson","Lessons and debts",cobalt]],
    [
      ["karl","word","Karl","Near noon","1 ¶¶6–14 · the Earl","Karl reports what a child cried out in the street."],
      ["bargain","lesson","An allowance","A year or more ago","1 ¶15","To keep Reinhardt from spending money his growing family needs, Warden had agreed to supply him only a limited amount of pixie’s breath.",null,"milestone","flashback"],
      ["guard","word","The guard","On the stairs","1 ¶¶21–28 · the lieutenant","The officer has heard about a girl shouting about blood. He says she is at the station."],
      ["entry","walk","Inside alone","After three knocks","1 ¶¶29–35 · the door","Warden enters to find Gertrude dead and Reinhardt in a corner."],
      ["sarah","word","Sarah saw","On the stool","1 ¶¶45–51 · Reinhardt speaks","Reinhardt says Sarah saw him do it. Warden has yet to hear from her directly."],
      ["knife","object","The knife","On the stool","1 ¶¶51–54","Reinhardt turns the knife on himself. The officers rush in too late to intervene.",null,"death"],
      ["search","walk","No struggle","With Haimlin","1 ¶¶55–58","Warden sees no broken crockery or furniture. The objects on the shelf give him no explanation either."],
      ["candle","object","A candle","After the guards enter","1 ¶¶54–59 · the bedroom","Warden uses a fourth match to light the candle."],
      ["tin","object","Two disks","In the coat","1 ¶59 · front pocket","He pockets a small tin with a pair of red disks inside."],
      ["cross","walk","Cross Market","Rounds","2 ¶¶1–3","He lets two children approach a tinker without warning the man. In Kirentown two of Ling Chi’s men in turn keep watch on him."],
      ["purser","object","A purse","Docks","2 ¶4","The caravel’s purser exchanges a purse of coin for a signed paper. On leaving Warden drops the smallest coin into a beggar’s bowl."],
      ["lesson","walk","The cards","On his rounds","2 ¶¶9–14, 36–39 · Mazzie","At Mazzie’s lesson Wren guesses the last card wrong."],
      ["ahead","walk","Go ahead","After the miss","2 ¶¶42–48","Wren expected company on the way home. Instead Warden sends him ahead and takes his chair."],
      ["master","lesson","A new teacher?","In private","2 ¶¶53–69","Mazzie has taught Wren as much as she intends to. She thinks he has the potential for mastery and needs another teacher."],
      ["rhymer","word","Yancey","A request","2 ¶¶74–80","Warden says the man who introduced him to Mazzie has been visibly ill for at least six months. He offers to pay her to visit."],
      ["decline","lesson","No visit","Leaving","2 ¶¶81–90","Mazzie refuses to give Yancey groundless hope. Warden finds that Wren has gone on without him."],
      ["drink","walk","Two drinks","Near the pier","3 ¶¶1–2","Warden stops at a bar where he can be left alone. He goes when people start arriving for dinner."],
      ["canal","walk","North","Around dinner time","3 ¶¶1–4 · the bar","Warden leaves the bar and follows the canal north."],
      ["chair","object","A second candle","Hempden","3 ¶¶9–22","A match lets Warden see inside. The Professor sets his candle down beside his chair."],
      ["point","lesson","Nine months","A memory","3 ¶¶30–34","Warden remembers learning to work point, making the actual lift in a team of thieves. He credits his teacher for his speed.",null,"milestone","flashback"],
      ["dagger","object","His dagger","At the stool","3 ¶¶35–40","The Professor has lifted Warden’s knife and returns it. The teacher sees the weapon as the end of a promising career."],
      ["catch","object","The catch","With the Professor","3 ¶50 · the tin","The Professor catches it and looks inside."],
      ["fever","word","Red fever","After a look","3 ¶¶55–56 · a name","The Professor tells Warden what people call the drug."],
      ["plague","walk","An old loss","A memory of childhood","3 ¶57 · the epidemic","The name takes him back to a childhood epidemic in which his parents and sister died.",null,"milestone","flashback"],
      ["price","word","One argent","A quoted price","3 ¶¶59–62 · a dose","The Professor says the price puts it beyond his reach."],
      ["sellers","word","Two leads","By hearsay","3 ¶¶63–68 · who sells","He has heard of Truss and possibly Gerald the Idle. He cannot identify the supplier."],
      ["coins","object","Two coins","Beside the candle","3 ¶76 · payment","Warden puts down an argent and then adds another."],
      ["satchel","object","The satchel","After a request","3 ¶¶77–80 · the tin","The Professor wants to keep the tin. Warden takes it back."],
      ["purse","object","His purse","Before he goes","3 ¶¶83–86 · parting","Another object flies back into Warden’s hand. The Professor still has the knack."],
      ["return","walk","The bar again","Two hours","3 ¶¶87–88 and 4 ¶¶1–5","Warden comes back to a crowded Earl. His partner counts two hours of particularly determined brooding."],
      ["ale","object","Denis’s ale","At the counter","4 ¶¶17–29","Adolphus teases a debtor at the bar and gives the man’s drink to Warden instead. The talk turns to the day’s events."],
      ["fault","word","Whose fault?","The report","4 ¶¶31–40","Adolphus repeats the guard’s version. Warden agrees about who killed Gertrude. He is less certain about blame."],
      ["others","word","Earlier cases","Prior weeks","4 ¶¶41–49","Warden recalls a greengrocer’s attack and the discovery of three bodies in a basement. Adolphus is less impressed by the pattern.",null,"milestone","flashback"],
      ["cut","object","Cut off","At the counter","4 ¶¶50–58","Asked about the worst thing he has ever done, Adolphus takes away Warden’s beer and warns him what usually follows his melancholy."],
      ["trenches","lesson","Five years","The war recalled","4 ¶¶59–62","Adolphus reminds Warden of their five years in the trenches. His partner doubts that the same kind of responsibility applies there.",null,"milestone","flashback"],
    ],[
      ["karl","entry","causal","Breakfast waits","1 ¶¶13–16, 29–31","Karl’s news brings Warden to Reinhardt’s flat."],
      ["fever","plague","retrograde","Childhood","3 ¶¶56–57","The drug shares its name with the epidemic."],
      ["catch","fever","causal","Recognition","3 ¶¶50–56","Warden has brought the tin to someone who can name the contents."],
      ["knife","search","causal","Too late","1 ¶¶53–58","Unable to bring Reinhardt out, Warden turns to the rooms for an explanation."],
      ["ahead","master","causal","A private word","2 ¶¶43–53, 65–69","Only after Wren is gone does his guardian ask for his teacher’s assessment."],
      ["rhymer","decline","causal","No hope","2 ¶¶74–87","A request on Yancey’s behalf prompts Mazzie to explain why she refuses to visit."],
      ["fault","others","retrograde","Prior weeks","4 ¶¶39–49","Looking for a reason to doubt the usual account of the killing, Warden brings up two earlier cases."],
    ],[
      ["What happened to Gertrude?","karl bargain guard entry sarah knife search tin fault others","Set Karl’s account beside the lieutenant’s and the father’s. The object Warden finds still leaves him arguing with his partner about responsibility."],
      ["The interrupted lesson","cross purser lesson ahead master rhymer decline drink","A day of routine business ends with two answers Warden did not want. His ward needs a new teacher and the man who brought them together will get no visit."],
      ["The old pickpocket","chair point dagger catch coins satchel purse","Follow the Professor’s hands. He returns a dagger, examines a tin and gives it back, then demonstrates a second theft when Warden is about to leave."],
      ["What the name is worth","tin catch fever plague price sellers coins satchel","The old name has a price. Two rumours concern possession of the drug. Neither names a maker or importer, and the disks leave with the man who brought them."],
      ["The partners after hours","return ale fault others cut trenches","Adolphus tries a drink before taking the beer away again. By the end of the available conversation both men are thinking of their service in the trenches."],
    ]);
}

// The genealogy grammar cites the people. Ties carry their passage in the
// note because the edge format has no separate source or locator fields.
const {tree} = require("../kit/tree");
function household(work,layout,people,ties,couples=[]) {
  const family=tree(layout);
  for (const [id,row,name,epithet,house,where,text,focus] of people) {
    family.person(id,row,name,epithet,{...evidence(work,where,text),house,
      w:218,h:76,size:17,major:true,...(focus && {solid:true})});
  }
  for(const [from,to,kind,label,where,text] of ties) {
    family.link(from,to,kind,{label,pinLabel:true,note:work.locator+where+" · "+text});
  }
  for(const [a,b,where,text] of couples) {
    family.marry(a,b,[],{label:"Married",pinLabel:true,note:work.locator+where+" · "+text});
  }
  const {nodes,edges,unions,crossings}=family.layout();
  if(crossings.length) throw Error(crossings.join("\n"));
  return {nodes,edges,unions};
}
// A person can figure in several arguments. Keep each reading’s evidence
// on its own numbered stops so the same card never needs two identities.
function trace(work,{nodes},id,name,note,entries) {
  const visits=entries.map(([key,label,cue,text,reading])=>{
    const place=nodes.find(n=>n.id===key).name;
    return [id+"/"+key,place,label,cue,text,reading && [target(...reading)]];
  });
  return walk(work,name,note,visits);
}

const caption=(x,y,text,size=24,italic=false)=>({at:[x,y],text,size,italic});
const inkPath=(list,fill,stroke="trim",weight=2)=>({
  path:"M"+points(list).map(a=>a.join(" ")).join(" L")+(fill?" Z":""),stroke,weight,...(fill && {fill}),
});
function montgomeryFamily() {
  const households=household(killing,{rows:[172,368,561,760],left:106,right:1294,gap:104,couple:126},[
    ["mother",0,"Rhaine","The girl’s mother","house","1 ¶49 · naming his daughter","Edwin says she died giving birth. The girl carries her name. The locket holds the daughter’s likeness, and he supplies the mother’s name from memory."],
    ["edwin",0,"Edwin Montgomery","The general","house","1 ¶¶3, 49, 81–89 · the family","Edwin recalls how his son and he could agree on at least one thing. They both doted on Rhaine. The general now needs a man his son respected to do him a private kindness."],
    ["broker",0,"Iomhair Gilchrist","A list of three","visits","1 ¶¶73–77, 85 · the list","According to Edwin, Gilchrist put Warden first among three men who could help quietly. Warden calls him a coward. Edwin thinks his taste for money makes him reliable."],
    ["botha",0,"Botha","The door guard","visits","1 ¶¶6–19, 29–31, 97 · guarding the door","Warden recognizes the man on duty after two previous meetings. Edwin remembers Botha’s skill with a sword. The soldier’s new duties include deciding who crosses the threshold."],
    ["daughter",1,"Rhaine Montgomery","Missing for two days","house","1 ¶¶49–61, 81 · daughter and sister","Edwin says his daughter idolizes her dead brother. She has yet to speak for herself here. Even the detail that she has opposed a marriage comes from the father who hopes to have her back.",true],
    ["roland",1,"Roland Montgomery","Son and founder","house","1 ¶¶81–89 and 2 ¶¶38–41 · two memories","Edwin’s son and Warden’s friend founded the Veterans’ Association. Adolphus remembers him with admiration. Warden finds it unsettling to hear his name raised twice within hours.",true],
    ["warden",1,"Warden","An old friend","visits","1 ¶¶87–94 · leaving the desk","Warden admits that Roland was his friend. He remembers both pleasure and pain. At the door his first concession to Edwin is an offer to listen for news."],
    ["hroudland",2,"Hroudland","The Association","association","2 ¶¶6–8, 21–26 · the invitation","He offers fellowship to Warden but says he came for Adolphus. He speaks for the Association and gives orders to the two men with him. His precise office remains open."],
    ["adolphus",2,"Adolphus","Publican and veteran","earl","2 ¶¶3–5, 38–40 · after the men go","The pension means enough to Adolphus for him to argue with his old comrade. Hroudland has just called him the Hero of Aunis and offered him a seat at a meeting."],
    ["adeline",2,"Adeline","Keeps the bar solvent","earl","2 ¶¶3, 48 · the empty bar","Warden credits Adeline with keeping the business afloat. She is absent when he comes in. At the end of the argument he knows just who will have to clean up after him."],
    ["roussel",3,"Roussel","Hand on his sword","association","2 ¶¶10, 16, 20–21 · a warning","Hroudland outranks Roussel. Warden knows the younger man’s violent history well enough to watch his hands. Hroudland checks him before he can draw."],
    ["rabbit",3,"Rabbit","Former infantryman","association","2 ¶¶11–16, 26, 33–35 · a grin","Rabbit laughs off an insult. Adolphus takes his affability seriously, while Warden thinks the scars on his face tell a different story."],
    ["chancellor",3,"High Chancellor","Proposes the tax","crown","2 ¶¶40–43 · the empty treasury","With the war indemnity exhausted, the High Chancellor wants the pension counted as regular income. Adolphus sees a government taking back what he earned at the front."],
  ],[
    ["mother","daughter","parent","Mother","1 ¶49","Edwin names his daughter for her mother."],
    ["edwin","daughter","parent","Father","1 ¶49","The locket holds his daughter’s portrait."],
    ["edwin","roland","parent","Father","1 ¶¶81–89","Warden speaks to Edwin about his son."],
    ["edwin","broker","bond","Consults","1 ¶¶73–77, 85","Yesterday the general wanted a shortlist. He trusts Gilchrist to know who can keep a secret."],
    ["broker","warden","bond","Recommends","1 ¶85","The recommendation reaches us through Edwin."],
    ["botha","warden","bond","Admits","1 ¶¶13–19","Botha disputes his status as a guest but lets Warden into the study after a bell sounds."],
    ["daughter","roland","kin","Siblings","1 ¶¶81, 96","Edwin describes his daughter’s devotion."],
    ["roland","warden","bond","Friends","1 ¶87","Warden acknowledges the friendship."],
    ["roland","adolphus","bond","Defended by","2 ¶¶38–40","Adolphus defends Roland’s ideas about standing up for veterans."],
    ["roland","hroudland","bond","Founder","2 ¶¶8, 41","Roland founded the Association for which Hroudland now speaks. The title of its current leader is never given here."],
    ["hroudland","adolphus","bond","Invites","2 ¶25","Hroudland tells Adolphus he is welcome at a meeting."],
    ["warden","adolphus","bond","Partners","2 ¶¶2–4, 49 and 3 ¶¶7–10","Two men once side by side in the front rank now own the Earl together."],
    ["hroudland","roussel","bond","Restrains","2 ¶¶20–21","A word from the ranking officer keeps the sword in its sheath."],
    ["hroudland","rabbit","bond","Leads","2 ¶¶25–26","A gesture from Hroudland is enough to send both companions out with him."],
    ["adolphus","chancellor","bond","Opposes","2 ¶¶40–45","The High Chancellor wants to tax the men’s silver. Adolphus defends their right to keep it."],
  ],[
    ["adolphus","adeline","2 ¶3","Warden identifies his partner’s wife and gives her credit for the bar’s survival."],
  ]);
  const follow=(...args)=>trace(killing,households,...args);
  const routes=[
    follow("names","The two Rhaines","A mother’s name passes to her daughter. At the other end of the family, an absent brother shapes the answer his father gets at the door.",[
      ["mother","A name passed on","1 ¶49","In a single introduction the general names the woman he lost in childbirth and the child who survived her. The two lives meet in the name on his lips."],
      ["daughter","A future in dispute","1 ¶¶51, 53–61","The miniature invites Warden to look for a family likeness. What the father actually says he shares with his daughter is an obstinate streak. Her schooling has ended and she resists his plans for marriage.",["A portrait in gold","-locket?item=portrait"]],
      ["roland","A brother remembered","1 ¶¶81–83","By Edwin’s account the young woman makes a saint of her brother now that he is dead. His admiration for Warden lasted even through his anger at Black House."],
      ["warden","A man at the door","1 ¶¶87–93","Warden admits the friendship but doubts his ability to find the sister. With his hand on the brass he pictures a man who shares her hair colour. He changes his answer.",["The smaller offer","-locket?item=listen"]],
      ["edwin","The subject of the quarrel","1 ¶¶94–97","Edwin rushes over with the locket. When Warden presses him about the dispute, he finally names the circumstances of his son’s death. Calling it murder is Edwin’s judgment.",["When the answer comes","-locket-timeline?event=murder"]],
    ]),
    follow("confidence","Who can keep a confidence?","Edwin has servants and official contacts at his disposal. Trace how the general comes to trust a man who has already left Crown service.",[
      ["daughter","Out of reach","1 ¶¶53–65","Edwin reasons that someone in his circle would have seen his daughter if she had stayed in the Heights. Only the subject of their quarrel points him towards Low Town.",["What supports the guess","-locket?item=doubt"]],
      ["edwin","The price of official help","1 ¶¶66–71","Black House would be happy to oblige the general, by his own reckoning. The trouble is how long its people would remember the favour. He has already dealt with the Old Man enough."],
      ["broker","Three possible agents","1 ¶¶73–78, 85","The general turns to a man who trades in acquaintances. Gilchrist’s list puts Warden first. His client can buy the broker’s good will but cannot buy Warden’s faith in him."],
      ["botha","Company or family?","1 ¶¶7–19","The man recommended for the job cannot even get a sandwich. Botha refuses him the standing of a guest, and Warden jokingly claims a place in the family instead."],
      ["warden","An admission","1 ¶¶34–38, 87","He gives little away about children of his own. What he will admit to is a friendship with Roland, and even that gives him no leverage over Rhaine.",["Why he refuses","-locket?item=refusal"]],
    ]),
    follow("silver","Roland’s political heirs","The founder, the minister and the veterans give three different answers to the question of who has a claim on the Crown’s money.",[
      ["roland","An army out of work","2 ¶41","The peace sends men back into Rigus with few skills anyone will pay for. Roland’s Association gives the ministers reason to fear what those men might do together."],
      ["chancellor","The indemnity runs out","2 ¶¶41–43","The first payments drew on Dren reparations. Those funds ran out years ago. Now the High Chancellor wants a share of each veteran’s monthly half ochre as tax."],
      ["hroudland","Speaking for the men","2 ¶¶6–8, 21–25","Hroudland claims the Association stands between its members and destitution. He offers its protection even to a man who will not take his hand."],
      ["adolphus","A right to defend","2 ¶¶29–40","The visitors, he says, asked what he thought of the bill. When Warden invokes the last time their organization held power, Adolphus defends its founder by name.",["A second mention","-locket-timeline?event=pension"]],
      ["warden","An unclaimed benefit","2 ¶¶39, 42–48","Warden seldom goes to the tax office to claim his money. He knows its value to his comrades, yet he sees danger for his partner in an alliance with the men who would protect it."],
    ]),
    follow("rank","Who gives the order?","Compare two claims to military authority, one in a collapsing line of pikes and one behind a pub counter.",[
      ["adolphus","Double pay at the front","3 ¶¶7–11, 29–31","Adolphus and the private beside him both volunteer for the front rank. After a hex breaks the line, the rest of their division is gone by the time Warden looks up."],
      ["warden","A private calls the retreat","3 ¶¶3, 32–35","He cannot hold Adolphus back by main force. He calls out a second time, gets a nod and the two begin to withdraw together. Only in retrospect does he recognize a voice fit for command."],
      ["rabbit","The lieutenant’s suit","2 ¶¶11–16","Back in the bar, Rabbit addresses the former private as lieutenant. He laughs when Warden invents a visit to his wife and answers that he has never married."],
      ["roussel","A dangerous answer","2 ¶¶16–20","Roussel takes the banter differently. When Warden rejects Hroudland’s appeal to their common service, his fingers tighten on his sword."],
      ["hroudland","An officer still obeyed","2 ¶¶10, 21–26","Without looking at his subordinate, Hroudland stops him. Later he signals both men to leave. The power to command his own party outlasts any authority he claims over Warden."],
    ]),
    follow("counter","The business of the Earl","Three soldiers visit the man who nominally runs the bar. Listen for the absent member of the household who has to make the business work.",[
      ["hroudland","The intended recruit","2 ¶25","The visit was for the man Hroudland calls the chief. Meeting the lieutenant was incidental, or so he tells the two partners as he pockets Warden’s copper."],
      ["rabbit","A disputed friend","2 ¶¶26, 33–35","For Adolphus the former infantryman’s smile speaks well of him. His partner asks what sort of work left the marks that surround it."],
      ["adolphus","A protest over the bill","2 ¶¶3, 27–29, 35–40","The nominal head of the business tells his partner what the meeting was about. He fears an argument but holds out on a principle. Soldiers have a right to defend their own interests."],
      ["warden","A warning at his own bar","2 ¶¶2, 45–49","Half the Earl belongs to Warden. He ends the argument with a warning about the danger of the Association and grinds out his cigarette on the floor."],
      ["adeline","Work left behind","2 ¶¶3, 48","From first to last Warden counts on his partner’s wife. He credits her with keeping the books in the black and admits that his flourish at the end of the argument means more work for her."],
    ]),
  ];
  const bands=[
    ["house","The general’s account",104,239],
    ["family","Siblings and a friend",299,433],
    ["earl","At the Staggering Earl",493,627],
    ["visitors","Soldiers and the Crown",690,828],
  ].map(([id,label,top,bottom])=>({id,label,top,bottom,left:40,right:1360}));
  const vignettes=[
    {name:"The same name",...evidence(killing,"1 ¶49","Edwin explains who gave the missing girl her name."),marks:[
      caption(116,273,"Two Rhaines",20,true)]},
    {name:"A miniature left behind",...evidence(killing,"1 ¶¶50–51, 90–94 · table and handle",
      "When Warden rises, the locket stays on the table. The man whose face he sees as he turns to leave shares the young woman’s hair colour. Edwin puts the case back into Warden’s hand only after the offer."),marks:[
      inkPath([[1220,350],[1209,342],[1196,344],[1188,355],[1189,367],[1200,381],[1220,398],[1240,381],[1251,367],[1252,355],[1244,344],[1231,342]],"card","trim",3),
      inkPath(ring(1220,340,6,8,14),null,"trim",2), caption(1220,421,"The locket",19,true)]},
    {name:"The Association calls",...evidence(killing,"2 ¶¶6–8, 21–25 · behind the counter",
      "The former lieutenant declines a handshake and settles his dues with a tarnished copper. Hroudland pockets it before explaining that the delegation came for Adolphus."),marks:[
      caption(214,550,"One copper",25),caption(214,585,"for a lifetime’s dues",21,true)]},
    {name:"The monthly pension",...evidence(killing,"2 ¶¶41–43 · the Private’s Silver",
      "The Private’s Silver is a recurring payment to each surviving veteran. The threatened tax explains why Adolphus listens to the men behind his counter even after his partner has made them unwelcome."),marks:[
      caption(1212,750,"Half an ochre",24),caption(1212,784,"each month",21,true)]},
    {name:"A name heard twice",...evidence(killing,"1 ¶¶81–89 and 2 ¶¶38–43",
      "Warden hears of Roland from his father, then from a fellow veteran."),marks:[
      caption(700,881,"Roland founded the Association. Adolphus defends his cause.",28,true),
      inkPath([[104,872],[200,872]],null,"trim",3),inkPath([[1200,872],[1296,872]],null,"trim",3)]},
  ];
  return sheet(killing,"-kin","Roland in two rooms",
    "Follow Edwin’s line to Roland and then to Adolphus. Fatherhood gives way to loyalty between veterans. Edwin invokes an old friendship. Adolphus invokes a shared cause.",
    {chart:"genealogy",cartouche:[700,54],...households,bands,vignettes,houses:[
      {id:"house",name:"The Montgomery family",color:rust},{id:"visits",name:"Intermediaries",color:slate},
      {id:"earl",name:"The Earl",color:pine},{id:"association",name:"The delegation",color:cobalt},
      {id:"crown",name:"The Crown",color:"#8d5929"}]},routes,
    "The two Rhaines are mother and daughter. The excerpt identifies no mother for Roland. Adeline is away from the counter. Hroudland speaks for the Association, with no claim here to be Roland’s formal successor.");
}

function guardians() {
  const rows=[217,405,588];
  const flat=household(waits,{rows,left:53,right:556,gap:67,couple:67},[
    ["gertrude",0,"Gertrude","Mother","flat","1 ¶¶34, 47, 57 · the living room","Warden recognizes Gertrude. He remembers having met her only once or twice. Her last question, as her husband recalls it, was whether he wanted soup for lunch."],
    ["reinhardt",0,"Reinhardt","Father and foreman","flat","1 ¶¶15, 45–51 · beside the stool","Reinhardt came from the far north, served in the war and settled near the docks. He says he can remember the killing but cannot say why he did it."],
    ["sarah",1,"Sarah","At the station","flat","1 ¶¶24–26, 49–51 · two reports","The lieutenant says the girl is at the station. Reinhardt says Sarah saw him kill her mother. Her flight has saved her life, if his account of what he would have done next is true.",true],
    ["others",1,"The other children","Number unknown","flat","1 ¶¶15, 57 · the growing family","Warden remembers setting limits on Reinhardt’s purchases out of concern for the children. He identifies Gertrude as their mother. Only Sarah is named or placed during the alarm."],
    ["karl",2,"Karl Widdershins","A neighbour","alarm","1 ¶¶7–19 · at the Earl","The pensioner lives two doors away from the Earl and brings word of a child’s cry. His source is unclear. He leaves before Warden even reaches the guards."],
    ["haimlin",2,"Haimlin","Lieutenant","alarm","1 ¶¶22–28, 54–61 · the stairwell","The lieutenant relays the report about a girl shouting in the streets. Warden remembers his name only after the guards rush in. He stays while his companion withdraws."],
  ],[
    ["gertrude","sarah","parent","Mother","1 ¶¶13, 34, 49, 57","The daughter’s alarm concerns her mother."],
    ["reinhardt","sarah","parent","Father","1 ¶¶24–26, 49–51","Reinhardt says Sarah saw him."],
    ["sarah","others","kin","Siblings","1 ¶¶15, 57","Warden refers to the couple’s children in the plural and supplies no additional names."],
    ["sarah","karl","bond","Reported by","1 ¶13","Karl repeats the alarm at the bar. He never says he heard the daughter in person."],
    ["sarah","haimlin","bond","Reported by","1 ¶¶24–26","The officer has heard about a daughter running in the street and knows where she is now."],
  ],[
    ["gertrude","reinhardt","1 ¶¶15, 24, 34, 53, 57–59","The officer calls the absent woman Reinhardt’s wife. Warden recognizes Gertrude and finds their marital bed in the room behind."],
  ]);
  // The narrator calls Wren a surrogate child. Preserve that distinction
  // from both the biological family and a legally established adoption.
  const lesson=household(waits,{rows,left:607,right:1353,gap:46},[
    ["sister",0,"Warden’s sister","Lost in the epidemic","loss","3 ¶57 · a childhood memory","Warden singles his sister out from the crowd of dead when he hears the name of the new drug. He gives no details about her age or the order in which his family died."],
    ["parents",0,"Warden’s parents","Lost in the epidemic","loss","3 ¶57 · the name red fever","Warden was about five when the fever killed his parents and sister. He remembers the losses together. He gives neither parent a separate name here."],
    ["professor",0,"The Professor","Pickpocket","trade","3 ¶¶34–42, 76–86 · an old pupil","The Professor trained Warden and many other young thieves. Former pupils still bring him money. Today he returns the pupil’s dagger and, much later, his purse."],
    ["crane",1,"Blue Crane","Remembered lore","trade","2 ¶60 · the question of rank","Warden learned scraps about the Art from the Crane. He tries to recall the boundary between apprentice and initiate. Mazzie disputes his very premise."],
    ["warden",1,"Warden","Guardian","lesson","2 ¶¶10–15, 43–48 · at Mazzie’s","Warden calls Wren his surrogate child. He cannot give a certain age or ancestry for him. He arranged the lessons and now wants to know how close the boy is to mastery."],
    ["yancey",1,"Yancey","The Rhymer","lesson","2 ¶¶74–80 · a trusted friend","Yancey introduced Warden to Mazzie. He knows what Wren can do, a secret Warden guards closely. After Wren leaves, Warden asks for help with the Rhymer’s illness."],
    ["wren",2,"Wren","Sent ahead","lesson","2 ¶¶11, 37–48 · after the last card","Wren expects a walk home. Warden asks him to go ahead and takes his place to talk to Mazzie. The boy Warden found in the street now stands taller than his guardian.",true],
    ["mazzie",2,"Mazzie","Teacher","lesson","2 ¶¶13–14, 47, 53, 65–69 · the lesson","Warden arranged the lessons three years ago. Mazzie has made it known that nobody here is to harm Wren. She now says he needs a teacher who knows more than she does."],
  ],[
    ["sister","parents","kin","Family","3 ¶57","She is among the close relatives the plague took from Warden."],
    ["parents","warden","parent","Parents","3 ¶57","Warden remembers the epidemic through his parents’ deaths."],
    ["sister","warden","kin","Siblings","3 ¶57","The narrator names the relationship but gives no birth order."],
    ["professor","warden","bond","Trains","3 ¶¶30–34, 42","Warden gives the Professor the credit for his quick progress as a pickpocket."],
    ["crane","warden","bond","Lore","2 ¶60","The Crane is the source Warden recalls for what little he knows about magical ranks."],
    ["warden","yancey","bond","Trusts","2 ¶74","Warden trusts him with the secret of Wren’s talent."],
    ["warden","wren","bond","Guardian","2 ¶¶10–15","Warden describes the role he has taken in the boy’s life."],
    ["yancey","mazzie","bond","Introduces","2 ¶74","Yancey brings Warden to the teacher who can keep the lessons secret."],
    ["mazzie","wren","bond","Teaches","2 ¶¶13–14, 53","The lesson follows three years of teaching."],
  ]);
  const nodes=[...flat.nodes,...lesson.nodes],edges=[...flat.edges,...lesson.edges];
  for(const n of nodes) if (["parents","others"].includes(n.id)) n.kind="lineage";
  const follow=(...args)=>trace(waits,{nodes},...args);
  const routes=[
    follow("alarm","Who speaks for Sarah?","The family breaks apart before Warden arrives. Separate what the child is said to have cried from what her father tells the man who comes to the flat.",[
      ["gertrude","An ordinary question","1 ¶¶34, 45–48","Warden can recognize the woman on the floor. For the last conversation between husband and wife he has only Reinhardt’s account of the lunch she was making."],
      ["reinhardt","A father’s admission","1 ¶¶45–51","He remembers getting the knife and acknowledges that his daughter was watching. His inability to explain why he did it leaves Warden with a question even after the admission."],
      ["sarah","A flight into the street","1 ¶¶13, 24–26, 49–51","Sarah escapes the flat. The narration leaves out the journey to the station. Warden gets news of the girl from three different men and never interviews her here.",["What her father says","-tin-timeline?event=sarah"]],
      ["karl","The first version","1 ¶¶7–14, 18–19","Karl’s report names a father, a mother and a knife. Asked to do nothing further, he goes part of the way with Warden, accepts a coin and turns back."],
      ["haimlin","An officer remembers blood","1 ¶¶24–28, 54–60","The lieutenant reports a girl crying out about blood. He delegates the approach to the father, then comes in after Reinhardt dies. He is still there when the bedroom search ends."],
      ["warden","The question survives","1 ¶¶57–62 and 4 ¶¶31–40","Warden leaves with a tin from the bedroom. Back at the Earl he draws a distinction that puzzles his partner. He knows who killed Gertrude but wonders how much blame the man bears.",["What the bedroom yields","-tin?item=pocket"]],
    ]),
    follow("bread","A foreman’s wages","Follow Warden’s uneasy efforts to protect a household while supplying the father with a drug. The bargain predates the discovery of the disks.",[
      ["reinhardt","An income on the docks","1 ¶15","After war service he finds work as a foreman. Warden reckons it pays well by neighbourhood standards and remembers the change from holiday purchases to more frequent calls."],
      ["warden","A limit at the Earl","1 ¶15","About a year or a year and a half before the alarm, he made an arrangement with the veteran for a limited allowance of breath. He remembers seeing little of him afterwards."],
      ["others","The people behind the bargain","1 ¶¶15, 57","Warden says he was worried that money would come away from the growing family. The children remain unnamed as a group here. Nothing tells us where the others were when Sarah fled."],
      ["gertrude","What the room preserves","1 ¶¶34–35, 57–59","After recognizing the children’s mother Warden searches the family’s rooms. The flowers and prayer medals are still on the shelf, and he sees no broken furniture to suggest a struggle."],
      ["sarah","A limit to his knowledge","1 ¶¶24–26, 49–51","The only child he can place is already away from the flat. Her escape comes to him through her father’s confession. The opening gives no account of who will care for her next."],
    ]),
    follow("fever","What survives a name","A lost family and a former teacher give Warden two kinds of knowledge about red fever. The first belongs to his childhood, the second to a new market.",[
      ["parents","An older meaning","3 ¶¶56–57","The Professor names a drug. Warden remembers a disaster that killed his parents when he was about five. People still make a protective sign at the very mention of it.",["The old epidemic","-tin-timeline?event=plague"]],
      ["sister","One death among many","3 ¶57","Alongside the estimate that half the city died, the narrator sets a much smaller count. His sister and both parents are the three relatives he identifies."],
      ["professor","A costly dose","3 ¶¶54–62","The teacher Warden consults about the new name knows a price. An argent puts the drug beyond his own reach. Warden says he has never tried it either.",["A price for one","-tin?item=price"]],
      ["warden","Two leads, no source","3 ¶¶63–75","His questions draw out a report about Truss and a less certain one about Gerald. Warden wonders whether a newcomer could be holding back supplies. Neither speaker can identify a supplier.",["How far the rumour goes","-tin?item=rumour"]],
    ]),
    follow("trade","A pupil becomes a guardian","Warden learned quickly as a boy. Watch him try to measure another boy’s progress in a discipline he barely understands.",[
      ["professor","A last lesson","3 ¶¶31–42, 47–48, 76–86","The old teacher once trained three of the five best pickpockets in Rigus by Warden’s reckoning. Now he lives on gifts from his pupils. Even so, he manages to take Warden’s purse unnoticed.",["What comes back","-tin?item=purse"]],
      ["warden","Nine months to point","3 ¶¶30–34","He remembers a trade in which a child carries away a stolen purse, then learns to distract a mark. In nine months he was making the lift himself. He credits the Professor."],
      ["crane","The old scale","2 ¶¶60–64","Bits of second-hand lore come back to Warden. He reaches for a scale with apprentices, initiates and numbered ranks. Mazzie doubts that counting accomplishments tells anyone how the Art works."],
      ["mazzie","A teacher’s reckoning","2 ¶¶53–59, 65–69","She learned her card trick over years. Wren needed six months. He has already overtaken her expectations, and she says she has taught him everything she means to teach."],
      ["wren","Where the lesson ends","2 ¶¶14, 36–39, 66–70","The pupil has just missed his sixth prediction with Mazzie’s oversized cards. The teacher still believes he could attain mastery. The unanswered question is where to find the next person who can help him."],
    ]),
    follow("secret","The price of secrecy","Two requests for help pass through the same circle. The first concerns a boy with a dangerous gift. The second concerns the man who found his teacher.",[
      ["wren","A guarded talent","2 ¶¶11–15, 55–57","His guardian cannot trace his ancestry but has recognized his gift. The first aim of the lessons was simply to keep the boy alive while he learned to use it."],
      ["warden","A condition on the search","2 ¶¶67–74","The prospect of a new teacher reopens an old problem. Warden believes a licensed practitioner would refuse the boy, and he is determined to keep Wren’s abilities from the Crown."],
      ["yancey","A trusted introduction","2 ¶¶74–80","The Rhymer solved the problem once by putting Warden in touch with Mazzie. Now the intermediary himself has been visibly ill for six months, perhaps longer."],
      ["mazzie","A request refused","2 ¶¶78–90","Warden offers payment for a visit. Mazzie describes what she can sometimes do for sick children but refuses to hold out hope for Yancey. Her powers have a second limit."],
    ]),
  ];
  const bands=[{id:"flat",label:"Chapter 1 · The tenement",left:32,right:576,top:104,bottom:882,tint:rust},
    {id:"lesson",label:"Chapters 2–3 · Two pupils",left:587,right:1368,top:104,bottom:882,tint:pine}];
  const vignettes=[
    {name:"The unforced door",...evidence(waits,"1 ¶¶6–14, 24–31, 49 · before Warden goes in",
      "Sarah is away. Warden knocks three times and finds the door unlocked. Karl has brought the news from the street, but the officer’s account is the one that places Sarah at the station."),marks:[
      inkPath(box(66,699,94,133),"card","pen",3),inkPath(box(76,708,74,113),"paper"),
      inkPath(ring(138,766,7),"trim"),...times(3,i=>inkPath(K.arc(161,752,16+i*13,16+i*13,-51,51,12),null,"trim",3)),
      caption(383,750,"Sarah has already left.",26),caption(383,799,"The guards wait at the door.",22,true)]},
    {name:"Two different cards",...evidence(waits,"2 ¶¶13, 36–48, 53 · the last turn",
      "Wren guesses the Broken Cage. Mazzie turns up Dashed Hopes, a ship breaking on a reef. The other cards are shown face down."),marks:[
      ...[-36,-18,0,18,36].map(a=>inkPath(box(-36,-117,72,111).map(([x,y])=>{
        const c=Math.cos(K.rad(a)), s=Math.sin(K.rad(a));return [1210+x*c-y*s,818+x*s+y*c];
      }),"card","pen")),
      inkPath([[1233,741],[1268,766],[1246,770],[1233,759]],pine),inkPath([[1237,740],[1253,725],[1257,753]],"trim"),
      caption(840,742,"Wren goes on ahead.",28),caption(840,792,"Warden stays with Mazzie.",23,true)]},
  ];
  return sheet(waits,"-kin","When the children leave",
    "In one room Warden can only hear about Sarah. In another he asks Wren to leave before talking to Mazzie. Follow the teaching line back through Warden’s own education, then compare the families on the two sides.",
    {chart:"genealogy",cartouche:[700,54],nodes,edges,unions:flat.unions,
      houses:[{id:"flat",name:"Sarah’s family",color:rust},{id:"alarm",name:"The alarm",color:slate},
        {id:"lesson",name:"Wren’s care",color:pine},{id:"loss",name:"Warden’s family",color:"#935c28"},
        {id:"trade",name:"Warden’s teachers",color:cobalt}],bands,vignettes},routes,
    "Warden describes a guardian’s duties. Wren’s ancestry and any formal adoption remain open. The family groups record unnamed relatives together. The two sides compare separate conversations.");
}

// Validate pairs first. Keep the shared vertices named on disk.
// Later episodes are cited to the published novel. The online samples stop
// earlier. In the text used for comparison the first novel's chapter headings
// drop out, so a scene and a local cue are safer than an inferred chapter.
const editions = {
  street:"Low Town, Anchor, 2012",
  march:"Tomorrow, the Killing, Hodder & Stoughton, 2012",
  fever:"She Who Waits, Hodder & Stoughton, 2013",
  quay:"The Soft Touch, Grimdark Magazine, June 2026",
};
const unlinked = "Later scenes were checked in an unofficial English transcription. The linked excerpt covers only the opening.";
function reference(view,edition,locator) {
  const sources=view.geography.sources;
  const citation="Daniel Polansky, "+editions[edition]+", "+locator;
  if(!sources.includes(citation)) sources.push(citation);
  return sources.indexOf(citation);
}
function scene(view,edition,locator,text) {
  return {locator,note:text,refs:[reference(view,edition,locator)]};
}
// The printed caption on a timeline is short. Visiting an event in a reading
// can bring up a different witness, object or earlier episode. Keep these
// annotations out of the axis and preserve the original event targets.
function annotate(view,routeIndex,key,rows) {
  const {events}=view.geography;
  const route=view.books[0].routes[routeIndex];
  if(route.stops.length!==rows.length) throw Error(key+" needs "+route.stops.length+" visits, got "+rows.length);
  route.visits=rows.map(([eventId,label,cue,note,item,reading],i)=>{
    const event=events.find(e=>e.id===eventId);
    if(event.name!==route.stops[i]) throw Error(key+" expected "+route.stops[i]+", got "+eventId);
    // Comparisons with other books belong to the visit that makes them.
    // The event indexes all its readings, including those on other tours.
    const refs=event.refs.filter(i=>{
      const s=view.geography.sources[i];
      return s.startsWith("https://") || s.startsWith("Daniel Polansky, "+view.title+",");
    });
    if(reading) {
      const ref=reference(view,...reading);
      refs.push(ref);
      if(!event.refs.includes(ref)) event.refs.push(ref);
    }
    const links=item ? [target(label,item)] : undefined;
    return {id:key+"/"+eventId,place:event.name,label,locator:cue,note,refs:[...new Set(refs)],links};
  });
  route.refs=[...new Set(route.visits.flatMap(v=>v.refs))].sort((a,b)=>a-b);
}
function returnReading(view) {
  const b=view.books[0];
  const name="-return-face?item=";
  const old=["street","Closing scene · Wren on the roof during the Crane’s funeral"];
  const lessons=["fever","Chapter 2 ¶¶10–14, 35–48 and 53–71 · Wren’s last card and the limits of Mazzie’s teaching"];
  const home=["march","Last walk · Wren and Warden turn off Light Street, look out over the harbour and go home"];
  b.limits+=" The three earlier books supply comparisons with the boy Wren. They give no dates for his departure or his route from the Commonwealth. The Day 1 excerpt ends with Geraldine leaving. The earlier books were checked against the Hodder sample and unofficial English transcriptions. The promised meetings and the embassy’s arrival lie beyond the excerpt.";
  annotate(view,0,"quay",[
    ["boat","A suit and a stick","Day 1 ¶1 · the landing","The tailoring and the ease with which he takes his first look around suit a man with money to spend. Geraldine will have to reconsider the purpose of the walking stick.",name+"cane"],
    ["crate","Who asks first?","Day 1 ¶¶2–7 · questions at the crate","She tests whether he is new, whether he works and how much he has brought. His one qualified answer about an earlier visit should already make the first question hard to settle."],
    ["embassy","Two sides to a visit","Day 1 ¶¶8–13 · the Dren delegation","The flotilla is due tomorrow. Visitors have arrived early enough to see the dignitaries land. The question Geraldine asks the stranger divides those visitors by allegiance."],
    ["rooms","A city at capacity","Day 1 ¶¶13–15 · Offbend tents","The same demand that might let Geraldine make a commission has prompted people to put up tents in Offbend. There is no reason to assign the traveller a bed there."],
    ["coffee","The first mention of root","Day 1 ¶¶15–22 · the list of wares","Root comes between breath and honey in a list of things the girl thinks she can procure. The listener gives away nothing about the business he will discuss in the courtyard."],
    ["voice","Vowels and consonants","Day 1 ¶¶23–30 · under the metal platform","She can usually hear the difference between neighbouring streets. Here she wonders if he adjusts his way of speaking at will. His replies give her a birthplace without the sound of one.",name+"accent"],
    ["absence","An old city with a new line","Day 1 ¶¶30–34 · years away","Her next question checks the estimate against local construction. His answer puts him away well before the project. He never gives a year for either occurrence."],
    ["train","The cost of a shortcut","Day 1 ¶¶34–36 · first light from overhead","The ride to the Old City would take half an hour by Geraldine’s account. Everyone underneath must shield their eyes as the wards brighten. The man chooses to walk."],
    ["dram","Two interruptions","Day 1 ¶¶37–40 · a contest at the canal","The cargo handlers are still arguing about precedence when Geraldine begins praising the changes under the Queen. The man thrown out of a shop gives her companion a better answer than a speech."],
    ["turn","The district opens","Day 1 ¶41 · the turn into Low Town","The first view runs from crooked alleys up to the shacks on the cliff. Where a guide could be naming the sights, the visitor is already greeting people.",name+"turn"],
    ["alms","A bound arm","Day 1 ¶41 · a coin after the fishmonger","She recognises the beggar’s sham injury. The ease of the visitor’s throw arouses a second suspicion. The passage lets her notice something in the gesture without naming a trick."],
    ["eyes","Three contenders","Day 1 ¶42 · street attention","Three syndicates are competing in the district. That gives a scale to the unrest. Only two organised groups appear in the square, and the watchers in the street remain unidentified."],
    ["family","A question that goes unanswered","Day 1 ¶¶43–48 · friends and relatives","He rules out family still here. Asked after friends, he brings Geraldine herself into the answer. She learns more about his certainty of direction than about whom he expects to find."],
    ["unsafe","An agreement at last","Day 1 ¶¶47–50 · why go further?","She warns him on the assumption that things may have been safer when he was young. He confirms the danger and gives it a history. Neither of them turns back."],
    ["square","A rumour about demolition","Day 1 ¶¶51–52 · the tower at street level","Geraldine has a practical explanation for the survival of the building. Pulling it down would scarcely be worth the effort. The rumour she repeats about a haunting belongs to other people."],
    ["touch","A child above the mourners","Day 1 ¶53 · a correction at the wall","At the close of Low Town the boy watched the Crane’s funeral from a roof under Adeline’s watchful care. The reader has another reason to recognise the name. The adult gives Geraldine no account of that day.",name+"crane",old],
    ["warning","The pause before the warning","Day 1 ¶¶54–58 · the case on the ground","He takes his hand from the tower and puts down the case. His first advice still assumes she can leave. Only one startled reply fits between that advice and his change of mind."],
    ["ring","The order of two reactions","Day 1 ¶59 · turning round","Geraldine is angry with herself before she feels frightened. Whatever drew her attention so completely to the traveller has also cost her a view of the approach."],
    ["name","A greeting for the wrong man","Day 1 ¶¶60–64 · the flat cap","He checks whether the spokesman is Frank. On learning that Frank has sent a party in his place he supplies his own full name, then politely calls the five men an escort.",name+"name"],
    ["root","A second line","Day 1 ¶¶65–67 · Frank’s objection","The spokesman argues from the position McCourt already holds at both ends of the trade. Wren answers in terms of potential profit. Each is trying to put a value on the same proposal."],
    ["bait","Distance as leverage","Day 1 ¶¶68–74 · an answer withheld","A refusal sent to the Commonwealth would have left Wren free to make a second offer elsewhere. The men believe that bringing him within reach has closed off that option."],
    ["three","Uniform without insignia","Day 1 ¶75 · the newcomers’ coats","Long curved blades and conspicuous clothes tell Geraldine whose men these are. The reader learns that they serve the Pockmarked Man before hearing one of them addressed as Eyal."],
    ["seen","Two versions of surprise","Day 1 ¶¶59 and 75 · the alley revisited","The first encirclement reaches the reader at the instant she sees it. The other approach comes into focus retrospectively. For once McCourt’s people have less warning than Geraldine."],
    ["eyal","What Eyal says he knew","Day 1 ¶¶76–82 · an argument over territory","He lists place, intended contact and numbers. What he says sounds like advance intelligence. The exchange gives neither a source nor proof that Wren arranged this intervention."],
    ["clash","The smallest swordsman","Day 1 ¶83 · the open court","A pair of attackers manages to corner the smallest of the three. One closes too quickly and Eyal reaches him. Geraldine’s earlier estimate of an even match has to hold both movements in mind."],
    ["cane","An unfamiliar guard","Day 1 ¶84 · hilt and sheath","She sees the straight edge extended and the sheath held ready in the free hand. She can describe the stance closely despite being unable to place it in any school of swordsmanship.",name+"blade"],
    ["arm","An attempt to talk between blows","Day 1 ¶¶85–89 · Wren’s replies","The sheath stops one rush. Wren uses the pause to insist there must be a more imaginative way out. A threat and a second rush bring the blade into play."],
    ["whistles","The wound in the rose suit","Day 1 ¶¶90–96 · the parties separate","McCourt’s side is worse off, though there is blood on one of the bright suits too. The two sides manage another exchange of threats before the sound grows too close for comfort."],
    ["message","A different employer’s name","Day 1 ¶¶96–100 · the silk handkerchief","Eyal has time to wipe his weapon and pass on an invitation. He leaves by his original approach. Wren’s anticipation of meeting Uriel establishes no appointment in the square."],
    ["kneel","Two blades cleaned","Day 1 ¶¶96 and 101–104 · two departures","Eyal cleans his sword with silk and walks away pleased. Wren wipes his with a rag and stops to consider the cost to someone who understood very little of the contest."],
    ["frown","A face observed at close range","Day 1 ¶¶104–106 · the stranger’s eyes","Geraldine is close enough to pull on his wrist. She sees him close the dead man’s eyes. Calling this the first frown refers to her short acquaintance with him.",name+"frown"],
    ["guard","The final word in cant","Day 1 ¶¶105–109 · the guard approaches","He understood the local word for the guard before she translated it. The idea that a crime should bring officers here strikes her as extraordinary coming from someone prepared to stay."],
  ]);
  annotate(view,1,"guide",[
    ["crate","The tout’s vantage","Day 1 ¶¶1–2, 8 · waiting for a customer","Start on the crate. The crowd supplies people worth following but also gives them cover. She gets up when one man sets his case down, then has to stay on his heels to keep him in view."],
    ["embassy","A local among the tourists","Day 1 ¶¶8–13 · tomorrow’s arrivals","The usual crowds include pilots, porters and performers. What surprises her is the sheer number of people here to watch. She tries to sell services to one supposed spectator."],
    ["rooms","A sales pivot","Day 1 ¶¶12–15 · rain and tents","Her indifference to foreign policy gives her a way to talk about the weather. Keeping dry is an excuse to ask after his lodging, and lodging would be a first sale."],
    ["coffee","What she offers last","Day 1 ¶¶15–22 · questions unanswered","An attempt to sell a drink, a smoke and a snack becomes a single breathless offer of pleasures and risks. His joke makes the guide herself sound like a risk."],
    ["voice","Her usual tools","Day 1 ¶¶13, 24–30 · a conversation on foot","She knows the local slang and can manage in three other languages. None of that skill produces a neighbourhood for the man who calls himself a citizen of the world.",name+"accent"],
    ["turn","Who needs a guide?","Day 1 ¶¶37–41 · east from the line","Geraldine conducts a running commentary on changes in the capital. The practical decision about which way to turn belongs to the man who has been away."],
    ["eyes","Competition for her attention","Day 1 ¶¶41–42 · after the coin","Following the traveller’s hand closely enough to judge a throw has taken her attention off the street. When she looks around she finds she is an object of interest herself."],
    ["family","From lodging to directions","Day 1 ¶¶43–48 · the last offers","If he has nobody to call on she may still be able to show him the way. He declines even this implicit offer without supplying a destination."],
    ["square","One part of town she can read","Day 1 ¶¶13 and 51–52 · the marks at ground level","The account credits her with recognising street tags. At the tower we learn that people have written on the walls. No reading of a particular inscription is offered."],
    ["touch","A lapse in local knowledge","Day 1 ¶¶52–54 · from Blue Bird to Crane","She can supply several explanations for the building surviving empty. The correction she gets concerns a single word, the part of the story he can put right at once.",name+"crane"],
  ]);
  annotate(view,2,"return",[
    ["boat","The visitor and the errand boy","Day 1 ¶¶1–7 · clothes at the landing","The first book’s errand boy at the Earl was advised to spend some of his wages on a shirt. Now a well-cut suit makes Wren the target of somebody else looking for work.",name+"smile",["street","The Earl after the discovery · fruit, the boy’s name and a week’s pay"]],
    ["voice","A brother to everyone","Day 1 ¶¶24–29 · a claim about home","She asks about origin. He proclaims himself at home in the whole world and agrees that every man is his brother. Only a further question gets him to narrow the claim to this city."],
    ["absence","The boy at the water’s edge","Day 1 ¶¶30–33 · time away","Tomorrow, the Killing ends with Wren and Warden looking out over the harbour and walking home. The visitor recalls being away for roughly fifteen years. Nothing here puts his departure on the day of that walk.",undefined,home],
    ["train","An old pupil’s opinion","Day 1 ¶¶34–36 · the passing cabins","Mazzie and Warden once disagreed over how one should value or measure skill in the Art. Now Wren volunteers an opinion about what sorcery costs, from directly underneath a public example.",undefined,lessons],
    ["dram","Two versions of the new reign","Day 1 ¶¶38–40 · the open door","Geraldine offers the Queen’s lamps and better relations with the Dren as evidence of change. The street answers with a familiar spectacle and Wren greets it with visible pleasure."],
    ["turn","People before monuments","Day 1 ¶41 · greetings in the district","He raises his hat to two women, steps over a body and takes time over a stall. The reader sees what he does on entering the district long before learning what the tower means to him."],
    ["alms","An old skill and a new suspicion","Day 1 ¶41 · precision","As a boy he told Warden he was learning to move things without touching them. Here the coin is thrown by hand. The older exchange makes the question interesting but cannot settle how this throw works.",undefined,["march","Last walk · Wren reports on Mazzie’s lessons before they reach Offbend"]],
    ["unsafe","Who knows these streets?","Day 1 ¶¶47–50 · security","Asking for work at the Earl, the boy offered his knowledge of the streets as a qualification. The adult concedes the streets were dangerous even then.",undefined,["street","After Tara’s discovery · the boy waits for Warden to come down to the bar and asks for work"]],
    ["touch","What happened to the clinic?","Day 1 ¶¶51–53 · the empty building","At the funeral Warden heard a proposal to convert the Aerie into a clinic. Geraldine’s account of years of vacancy supplies no record of whether anyone ever tried.",name+"crane",old],
    ["name","Two introductions","Day 1 ¶¶60–62 · two names","At the Earl the boy told Warden what other children called him. In the court a full name accompanies a formal greeting. Neither introduction supplies a family tree.",name+"name",["street","Breakfast after the alley · the boy names himself while Warden peels an orange"]],
  ]);
  annotate(view,3,"terms",[
    ["eyes","Whose ground?","Day 1 ¶42 · competing syndicates","A street with several claimants provides Wren with potential partners if Frank refuses his business. The number of competitors matters as much as the number of armed men."],
    ["warning","Missed exit","Day 1 ¶¶55–58 · advice at the tower","The case is down by the time he tells Geraldine to leave. The visitor appears to have recognised the threat earlier than his guide. We never get his view back down the alley."],
    ["ring","Five armed men","Day 1 ¶¶59–63 · the escort","A blade, a cudgel and a vial of breath distinguish three men in the opening description. The exchange is conducted through one spokesman. Frank himself is elsewhere."],
    ["name","Courtesy under threat","Day 1 ¶¶61–64 · a friendly face","Wren’s claim to appreciate the welcome comes immediately before an inventory of hostile expressions and weapons. The greeting keeps a business conversation going.",name+"order"],
    ["root","Who sets the terms?","Day 1 ¶¶64–67 · negotiations","Wren acts as if a conversation about distribution is merely starting a little earlier than expected. The messenger speaks as if his principal has already decided the issue."],
    ["bait","A rival anticipated","Day 1 ¶¶68–74 · the cost of travel","The messenger can explain what Frank thinks Wren would have done if turned away. Wren can already point to a flaw in the reasoning. He has yet to say what it is."],
    ["three","Bad arithmetic?","Day 1 ¶¶75–79 · three against five","Eyal lets the challenge about numbers stand. He questions whether the head count alone is a useful way to assess the odds."],
    ["seen","A narrow advantage","Day 1 ¶75 · attention restored","Geraldine saw men approaching. Eyal claims he knew who would be talking to whom. Her glimpse and his intelligence give different kinds of advantage."],
    ["eyal","The claim grows","Day 1 ¶¶76–82 · beyond the square","A question about local territory prompts a list extending from the district to the docks and Brennock, then to sea and sky. These are ambitions. No boundary changes hands in this exchange."],
    ["clash","Where the numbers matter","Day 1 ¶83 · a flanking move","Room to go round an enemy rewards numbers. Room to swing a long blade rewards the newcomers. The close fighting near the smallest man puts both claims to the test."],
  ]);
  annotate(view,4,"blade",[
    ["boat","An aid on the quay","Day 1 ¶1 · taking his weight","Follow the stick from the first pause on dry land. He can lean on it with the case at his feet. Nobody yet has reason to think the two parts of the stick can separate.",name+"cane"],
    ["cane","Steel, wood, two hands","Day 1 ¶84 · sword drawn","Twisting the grip turns one object into a weapon in each hand. The narrow stance offers little target to the man trying to work around the guard.",name+"blade"],
    ["arm","Two different outcomes","Day 1 ¶¶83–89 · two fights","One of McCourt’s men has already fallen to Eyal. The man with the trench blade survives the wound Wren inflicts and still has enough breath for a threat."],
    ["whistles","The man who can leave","Day 1 ¶¶90–96 · threats for next time","Listen for the spokesman’s reply to Eyal. He promises to come back in greater strength. His ability to answer is a check on which man is left on the ground."],
    ["message","A delay at the scene","Day 1 ¶¶96–100 · Eyal stays to talk","While Frank’s survivors scatter, the fighter with the silk handkerchief takes time over a message. This is the last transaction in the court before the pair are alone with the dead."],
    ["kneel","Which player?","Day 1 ¶¶101–104 · on the cobbles","Wren knows enough to regret the death. The narration withholds the stranger’s name and describes his limited understanding of the contest. It offers no biography."],
    ["frown","Two silences","Day 1 ¶¶53–55 and 104–106 · hands and faces","At the tower he falls quiet after correcting a name. Beside the body he falls quiet after disputing whether there was a reason for the fight. Both pauses are visible in his face.",name+"frown"],
    ["guard","Geraldine leaves","Day 1 ¶¶107–109 · the last surprise","The guide can testify that he stood up and spoke as if waiting for officers were reasonable. Her own decision to go cuts off any view of an interview or arrest."],
  ]);
}

// Enlarge the two narrative charts without re-numbering any existing event.
// New flashbacks can use a fractional position between the old story ticks.
function continueCase(view,edition,rows,paths,eraRows,storyTicks,readTicks) {
  const g=view.geography,b=view.books[0];
  const first=g.events.length, end=first+rows.length+1;
  const books=[b.title];
  const tour=b.routes[0];
  const continuation=[];
  for(const [id,track,name,date,cue,note,label,detail,t,kind] of rows) {
    const order=g.events.length+1;
    const e={id,name,date,track,order,readingOrder:order,books,t:t??order,kind:kind||"milestone",
      major:true,narrativeRole:t&&t<first?"flashback":"main",...scene(view,edition,cue,note)};
    g.events.push(e);
    tour.stops.push(name);
    tour.refs.push(...e.refs);
    continuation.push([id,label,cue,detail]);
  }
  for(const [name,ids,note] of paths) {
    const events=ids.split(" ").map(id=>g.events.find(e=>e.id===id));
    b.routes.push({name,note,stops:events.map(e=>e.name),refs:[...new Set(events.flatMap(e=>e.refs))].sort((a,b)=>a-b)});
  }
  annotate(view,b.routes.length-1,"case",continuation);
  g.eras=eraRows.map(([id,label,t0],i)=>({id,label,t0,t1:eraRows[i+1]?.[2]??end}));
  g.warp.storyScale.segments[0].t1=end;
  g.warp.readingScale.segments[0].t1=end;
  g.warp.storyTicks=ticks(storyTicks);
  g.axis.ticks=ticks(readTicks);
  g.chronology.refs=tour.refs;
  b.limits+=" "+unlinked;
}
function streetReading(view) {
  const g=view.geography,b=view.books[0];
  b.limits+=" Chapter 2 begins just after the grate in the Hodder text printed after Tomorrow, the Killing. Later scene cues follow the US wording. Chapter headings are missing from the comparison text.";
  g.calendar="Low Town · From the Earl to the Aerie";
  g.tracks[0].label="Warden";
  g.tracks[2].label="Deals and clues";
  g.chronology.basis="The promise of passes goes back a fortnight. Sightings span about a week. Tara disappeared three days ago. The old plague and the meeting with the Crane precede the war.";
  g.chronology.uncertainty="The guild, church and guard appear in the order listed. Dates for their actions and the wartime operation are approximate. The late discovery in the Aerie marks when Warden learns of the Crane’s death.";
  g.chronology.travel="No street links Mac to the food stand in the account. The performance Warden eventually sees is by the west quay the next day. The search reaches the Box, the duke’s house and the Aerie.";
  g.annotations=[
    {at:[226,193],width:286,title:"Two performances",text:"Warden misses a set near the Old City. Next day he finds Yancey at the west quay, playing to a handful of people."},
    {at:[571,286],width:260,title:"A second list",text:"Crispin’s paper was torn. Another copy sends Warden back to the Aerie."},
    {at:[1167,559],width:181,title:"Who remembers?",text:"An early plague and a meeting with the Crane return to the story as the search for children turns into a struggle over the next summer."},
  ];
  b.routes[0].note="The overdue passes and a missing child take Warden back into the past at breakfast. Follow the search through the sapphire, the plague and the two documents to the last drink at the Earl.";
  continueCase(view,"street",[
    ["odour","walk","The smell","At the body","Chapter 2 · opening inspection, just after the grate","The body is cold but untouched by rats. Warden decides it was brought here after death. The smell as he draws back suggests a chemical process.","Two clocks in the alley","The condition of the body suggests a long interval since death. Unusually for these streets, the rats have left it alone. That second observation suggests a short interval since arrival."],
    ["boys","trade","Two boys","Before the guard","Chapter 2 · two idlers under an awning","One child gets a copper to fetch a guard. The other is to deliver Warden’s goods to Adolphus at the Earl. He hopes to be clear of his stock when an agent arrives.","A route home for the goods","Follow the second child. Knowing Warden by sight and knowing the public house are the two qualifications for this errand. The guard will soon have reason to ask where Warden keeps his things."],
    ["agents","walk","At the entrance","Forty minutes","Chapter 2 · Wendell, Crispin and Guiscard at the mouth of the shortcut","Crispin recognises his old colleague. Guiscard wants a search. Crispin intervenes and asks Warden to bring him any discoveries before taking action on his own.","A closed door","The agents can see a door to an abandoned building and the entrance from the street. The idea of a crate is Warden’s answer to the problem of carrying a body unseen. Nobody has reported seeing one."],
    ["hired","district","An applicant","Next day","The Earl · late breakfast, test errand for fruit and the boy’s name","The messenger waits in a corner and asks for a job. He brings back the shopping and the change. Warden learns the name Wren and pays him for the remainder of the week.","An unusual reference","The boy counts the previous night’s delivery as a professional success. Warden measures it as a walk of six blocks and the simple decision to refrain from cheating him."],
    ["music","walk","West quay","Before the funeral","The Rhymer’s drums · west quay before the service for Tara","After missing the previous evening’s set Warden catches Yancey at the docks. He waits out the verse and helps pack the drums. Yancey sets off first. Warden stays by the water.","Two different venues","Yancey mentions the discovery when the audience is out of earshot. His next concern is a good place in the square. The previous day’s intention to visit him near the Old City cannot locate this meeting."],
    ["mourners","district","The service","After the set","Church of Prachetas · the gathering in the square and the walk away","Trade has nearly stopped at the docks. Warden reaches the square after the service has begun. When the crowd clears he goes to see the Crane.","Public mourning","The service promised over breakfast draws workers away from the water. A later conversation at the Box will reveal an unexpected cost of staging so public a funeral."],
    ["heir","district","The heir","After the service","The Aerie · audience with the Crane and conversation among the flowers","Warden asks what the Crane has heard of Tara. Celia speaks of the honour of succeeding him and of the limit she sees in her own abilities.","The first comparison","Celia herself makes the comparison between pupil and master. Much later she will describe the practical problem of carrying on his work without being able to match him."],
    ["pursuit","trade","On the scent","Kirentown","Kirentown · change of wind outside a shop, pursuit from the tavern and the attack in the blind alley","A familiar smell leads him to a man he follows into a tavern. During the chase something attacks. Warden survives to find his quarry dead.","A second scene for Crispin","The man being followed ends up on a cart. Crispin pulls Warden out of another dangerous crowd. This time the former agent has been actively pursuing someone before the death."],
    ["ingress","past","The breach","At the front","Operation Ingress · the bolt that kills Cilliers, the gem and the opening in the air","The sight of a creature in the district brings back a wartime operation. A rift opened above a gem. What came through it left the company with little time to count the dead.","A soldier’s comparison","Knowledge of what came through the wartime breach gives Warden a way of describing the threat to the Crane. Being able to describe a creature does not tell him who brought it here.",1.5],
    ["gem","trade","A gift","At the Aerie","The Crane’s rooms · Celia explains the sapphire, then tells him to pay attention to it at the stairs","Celia gives him a sapphire she says will warm or hurt near dark magic. She promises to consult acquaintances at the Bureau of Magical Affairs.","A portable test","The encounter leaves the former agent with an instrument he cannot check. Celia explains what a reaction should mean and reassures him again as he leaves."],
    ["heat","trade","The duke","Meeting Beaconfield","The duke’s company · the burning gem, recalled as Warden leaves","The stone burns for the duration of Warden’s conversation with Beaconfield. The feeling is real. He has only the maker’s word about its cause.","Who controls the test?","Warden already dislikes the man the gem appears to implicate. At their final meeting he will tell Celia how quickly he accepted evidence that suited that dislike."],
    ["shelter","past","Two children","Before the war","The old meeting in the square · a child asks the Blue Crane to save Celia","Warden remembers pushing Celia forward for help. The Crane asks what the other child needs and comes down to their level to talk.","A name spoken aloud","Celia looks back at her companion before giving her name. Remembering her as a child in need gives the adult narrator another reason to trust her with other children.",0.72],
    ["girl","walk","At the Box","Second examination","The Box · Marieke identifies Caristiona Ogilvy, then sends Guiscard out","Marieke names the second girl. She cannot recover a useful trace from Tara. Something she expects to find even after death is absent in Caristiona.","What the scryer knows","Marieke can describe the absence of an aura. She raises ritual use of a child’s death as a possible explanation. She sends Warden to an artist for any account of what the energy could do."],
    ["rash","trade","Red spots","In private","The Box · the scryer’s last question to Warden over Caristiona’s body","She calls Warden back after Guiscard leaves and shows him a rash. By the time he is walking home he believes the plague has returned.","Two kinds of evidence","A negative scrying yields no trail to follow. A mark visible to the naked eye gives the former agent a reason for fear that has nothing to do with his power to read magic."],
    ["avraham","district","A third child","Before noon","Meskie’s house · news of her son Avraham and the visit before noon","The washing woman’s son is missing. Warden goes to see her, still trying to find what a boy and the two girls might have in common.","A household in suspense","He knows what a house full of mourners and cooked food would signify. The scene at Meskie’s door offers him the small interval of hope between a disappearance and a death."],
    ["eye","walk","Crispin’s hand","After six","Foot of the crossing · the closed fist and the Eye on Crispin’s neck","Warden finds Crispin dead. He takes the torn paper out of the man’s hand and removes his Eye before workmen discover the body.","Two dangerous possessions","The paper will supply an incomplete list. The emblem of office has a different use. In Celia’s study Warden explains that it let him through a minor working."],
    ["body","walk","Avraham","Back at the Box","Marieke’s slab · the shroud over Avraham and a question about surviving","Wren waits outside while Warden sees the boy’s body. Warden blames the duke. The scryer asks about the last time the disease swept through the district.","The cost of a wrong answer","Warden thinks he knows where the boy was held and makes himself a promise that this child will be the last. The later confrontation with Celia changes the value of that certainty."],
    ["epidemic","past","Marked doors","Childhood","After the question about the plague · the houses marked for burning","He remembers crosses appearing on more and more doors. Men sent to burn the houses did not always wait until everyone inside was dead.","A past shared with Celia","The remembered devastation makes it possible to understand her fear of another summer. In his recollection, even the public measures taken against disease could kill people.",0.36],
    ["midwinter","trade","The vials","The duke’s party","Midwinter · the punch bowl, the arrival of a doctor and the calculation of the dose","Warden waits to see the effect of what he mixed into the breath for the party. While the house is occupied he is counting on Kendrick to get inside.","Which part is a distraction?","The party allows Warden to watch an illness he deliberately caused. His question as he leaves concerns whether Kendrick has used the opportunity to search the house."],
    ["taken","district","Where is Wren?","At the Earl","Adolphus at the fire · the slip of paper and the argument over who will go","The boy is gone. Called on to wait at home while Warden acts, Adolphus claims Wren as his son. The dispute is over which man can bear to stand aside.","A claim on a child","The word son comes from Adolphus himself. It makes his reason for wanting to go unmistakable. It supplies no formal history of adoption or evidence about Wren’s birth."],
    ["duke","walk","The blast","At the mansion","Beaconfield’s mansion · delay before the explosion and the duke’s last answer","Warden draws the duke into conversation while he waits for the blast. Beaconfield dies. Warden leaves convinced the man did not have Wren.","The danger of the wrong house","The last answer sends him through the damaged rooms to the street. He has to get back to the Earl and start again while half deaf, injured and still without the boy."],
    ["list","trade","A full copy","Back upstairs","The dresser at the Earl · Grenwald’s missive and the last name below the tear","The list of practitioners on Operation Ingress matches Crispin’s paper at the top. Below the tear a further name catches his attention. Warden cuts beneath the sapphire.","A second comparison","Brightfellow and Cadamost are explicitly named. The telling pauses over the next name without printing it here. The incision and Warden’s next destination carry the inference."],
    ["master","district","Too late","Several hours late","The Aerie · the Crane in his study, an apology on the desk","The Crane is dead. Warden estimates some six hours have passed. He closes the old man’s eyes and goes downstairs to the other study.","Separate rooms","A blade, the injuries and a few written words lead Warden to his conclusion about the death. He has to leave this room to discover what the pupil was planning."],
    ["found","walk","The pupil’s room","Downstairs","Celia’s open study · a debate over when to act and the failure of the gem","Wren is under a working. Brightfellow presses Celia to act quickly. She can no longer sense the gem, but refuses his inference that Warden must have died.","The test reversed","The man once carried the sapphire to detect a threat. The exchange he overhears reveals that its maker has been using it to monitor him."],
    ["rite","trade","The ritual","Before Brightfellow moves","The study · the Crown’s Eye and the questions about infection and sacrifice","Celia acknowledges the need for infection in the rite. She cannot match the Crane. Warden confronts her with the names of the children and the deaths along the way.","Who needed the boy?","The girl who once needed rescuing has a plan to preserve the district after the loss of its protector. The cost falls on a small number of children whom she has to choose."],
    ["charm","walk","The necklace","After Brightfellow moves","The study · four actions at once, Wren’s gift and the breaking of the charm","Celia kills Brightfellow as he threatens Warden. Warden has taken her necklace. She explains why Wren suited the ritual and why his disappearance would send Warden to the duke. He breaks the charm.","A withheld action","The account counts four actions together but conceals one of them from Celia and the reader. Warden’s hand holds the answer. The old necklace binds the creature to her."],
    ["roof","district","On the roof","A few days later","The Crane’s funeral · rooftop with Mac, Wren at the railing and the question of the wards","Wren is back. The streets below are full of mourners. Warden sees no certainty that the district will be protected when summer comes. He means to find Wren a teacher outside the Academy.","The next generation","A proposal for a clinic and the question of the wards concern the whole district. The decision Warden can make without the authorities concerns the training of a single boy."],
    ["home","walk","Back table","Before dinner","Closing paragraphs · walk through the slush and the quiet at the Earl","He walks back to a nearly empty Earl. Adeline prepares for the evening. Adolphus waves and brings him stout. The first pint fails to help and Warden orders another.","The two meals","At the opening bar scene Adolphus talks almost without pause. At the last he and Warden exchange gestures. Another meal is in preparation, but the drink takes precedence."],
  ],[
    ["Celia’s remedy","epidemic shelter heir gem heat rash taken list found rite charm roof","Start with the catastrophe she hopes to avert. Follow her claim to the Crane’s work, the evidence she supplies and the price that becomes visible in the two studies."],
    ["The errand boy","boys hired taken duke list found charm roof home","Follow the boy who first carries the stock to safety. Adolphus and Warden have different ideas about keeping him safe when the danger reaches the Earl."],
    ["Two investigations","agents pursuit ingress gem girl eye body duke list rite","Crispin’s demands, Marieke’s findings and the list from Black House keep crossing a line of inquiry shaped by the sapphire."],
    ["Beyond the shortcut","odour boys agents hired music mourners heir pursuit ingress gem heat shelter girl rash avraham eye body epidemic midwinter taken duke list master found rite charm roof home","Read on from the grate to the last drink at the Earl. Two early memories and a wartime operation interrupt the investigation."],
  ],[["room","The Earl",0],["street","The street",15.5],["alley","The shortcut",25.5],["investigate","The case",32.5],["return","The Aerie",49.5]],
    [[1,"Early years"],[8,"Morning"],[15,"Breakfast"],[22,"Mac"],[29,"Grate"],[34,"Yancey"],[40,"The Box"],[46,"Party"],[51,"The Aerie"],[56,"Home"]],
    [[1,"Room"],[8,"Passes"],[15,"Bar"],[21,"Mac"],[28,"Tara"],[34,"Docks"],[40,"Memory"],[45,"Crispin"],[50,"Duke"],[56,"Roof"]]);
}

function marchReading(view) {
  const g=view.geography,b=view.books[0];
  b.limits+=" The later readings include discontinuous passages from the bar encounter to the last walk. The return to the house and harbour have scene labels because the chapter numbers were unavailable. The plot marks reports when Warden hears them.";
  g.calendar="Tomorrow, the Killing · The family and the march";
  g.tracks[0].label="The case";
  g.tracks[2].label="The veterans";
  g.chronology.basis="The quarrel, departure and letter precede the offer. A first battle, the pension’s origins and the recruitment of an agent interrupt the investigation. Rain marks the march. Its aftermath is still visible on the final walk.";
  g.chronology.uncertainty="The first winter and the party after the armistice sit approximately. The conversations with Crispin, the Old Man and Roland precede Roland’s death. Their spacing shows no interval in days. Two later accusers give accounts with different motives.";
  g.chronology.travel="The switch from the Earl to Beneharnum is a memory. Follow the later action from Broad Street to the march and back to the drawing room. The walk to the harbour takes a turn away from the Earl.";
  g.annotations=[
    {at:[222,229],width:280,title:"The other Rhaine",text:"At the Earl the daughter finally speaks for herself. She means to stay until someone answers for her brother’s death."},
    {at:[583,169],width:298,title:"A second summons",text:"Edwin’s letter brings Warden to the house. Gilchrist’s message brings him to a locked door and a man climbing out of a window."},
    {at:[1090,533],width:237,title:"Two careers",text:"Crispin goes to question Roland. Warden goes to see the Old Man. Only at the march does he tell Adolphus what that choice cost."},
  ];
  b.routes[0].note="Edwin names the quarrel only after Warden offers help. Follow the daughter’s account, the price of a promotion, the march and the last walk. The lower points take the conflict back into the army and Black House.";
  continueCase(view,"march",[
    ["bar","now","A visitor","After dark","Chapter 6 · the Earl, tobacco on the counter and the new bar keeper joke","The girl before him reminds Warden of Roland. He claims to know what her mother looked like too, then admits he never met her. Adolphus joins in a joke about a job behind the bar.","The test of likeness","The miniature supplied an image. In person, the girl’s reaction to the mention of her brother gives him another means of recognising her. The resemblance to the mother is a deliberate provocation."],
    ["justice","now","Her answer","At the counter","Chapter 6 · Rhaine’s question about the gutter and her insistence on staying","Rhaine guesses who sent him. She questions the account of her brother’s end and wants Warden to tell her father that she will stay in Low Town until Roland gets justice.","A commission reversed","Edwin wanted someone to take a message to his daughter. She wants a message carried in the other direction. She pulls her wrist free when Warden tries to warn her what staying might cost."],
    ["tent","then","A birthday","After the armistice","Chapter 7 · white canvas in the garden at Roland’s birthday","Warden remembers a party a year or two after the armistice. His rank then was low, his work the investigation of crimes for the Crown. He felt no more at home in the garden than he does in the drawing room.","Whose guest?","Keep the agent’s employment in mind when he describes the guests and the great tent outside. A former officer’s friendship gives him access to a world his place in the service has yet to open.",9.1],
    ["partners","then","Breakfast","In service","Chapter 15 · Crispin’s breakfast before the two agents part at an intersection","Crispin proposes questioning the Veterans’ Association. Warden doubts the agents would normally investigate a killing like this in Low Town. The prospect of a clash with the Giroies makes the case political.","The alternative to intervention","Warden thinks Special Operations or a syndicate will deal with Roland. Crispin’s warning is personal as well as professional. He knows his colleague has been considering an offer.",9.3],
    ["post","then","Upstairs","After breakfast","Chapter 15 · Black House, the open door and an offer from Special Operations","The Old Man has made arrangements for the future conduct of the veterans. He wants Warden to accept his part without knowing the rest. Warden has served five years in uniform and two as an agent.","A promotion withheld","The chapter takes him as far as the choice. The next numbered section opens back in bed in the present. It takes the threat to Adolphus before we hear him describe his role so directly.",9.4],
    ["garden","now","Back at the house","Next morning","Chapter 16 · cracks in the ceiling and the state of the general’s garden","Warden takes his time getting dressed. On returning to the house he sees the plants have died in the heat. A servant with prematurely white hair answers the door.","Same errand, changed circumstances","The sight outside helps distinguish this visit from the first in the same hot weather. Later, over tea with the Old Man, the general’s behaviour on this call acquires a different meaning."],
    ["warning","now","Artur’s office","Before the march","Chapter 23 · a mechanical toy on Artur Giroie’s desk and chess below","Warden tells Artur the veterans may be coming after his family. Artur says their last conflict ended with Roland. He doubts the warning but asks how reliable it is.","What the march can buy","Warden uses the number of men expected to march to make his story plausible. Artur has to decide whether a large public demonstration means renewed private warfare."],
    ["pier","now","An hour named","Twelve hours later","Chapter 24 · the Bruised Fruit Mob’s mansion and the parting reminder to Adisu","The mansion stands on the boundary of the Isthmus and Kirentown. At the end of the meeting Warden reminds Adisu of one o’clock at Sugarland Pier. Asked about the Giroies, he denies a grievance.","Two places in one exchange","The derelict mansion is where the men meet. The pier is the place Warden names at parting. Treat this as a proposed rendezvous until there is evidence of a visit."],
    ["chair","now","Guiscard","Next morning","Chapter 25 · coffee interrupted, the carriage to Black House and the offer of a chair","Two agents interrupt his coffee and take him to see Guiscard. Warden had expected a meeting with the chief. The man actually waiting knows he has been talking to Pretories.","Seating arrangements","Guiscard’s men are still standing behind Warden when he hesitates over the seat. His resistance to that small direction recalls the uncertain terms under which he left the Crown’s employ."],
    ["terms","now","An exchange","In the office","Chapter 25 · questions about the boy, the ashtray and a forecast of violence","Guiscard wants him to keep an ear open. His casual questions about the Earl, Adolphus and the boy sound like a threat. Warden suggests the Giroies may be targets before the march.","A warning with two recipients","Compare what Warden has already told Artur. Now the former agent is making a similar forecast to an officer of the Crown. The two conversations have given him leverage on both sides."],
    ["message","now","A postscript","Dinner","Chapter 26 · mutton stew, the signature of Gilchrist and the request for twenty ochre","Gilchrist wants a down payment for urgent information. Only after signing does he add that he knows who killed Rhaine. Warden believes he already knows but gets the money anyway.","The first useful detail","Urgency alone does little. The name below the signature is the reason to take the walk. Treat the recipient’s early certainty about the killing with the same caution as the sender’s."],
    ["window","now","A locked door","Evening","Chapter 26 · new paint, the closed front door and the side window","Warden hears movement inside Gilchrist’s house. He runs round the building and knocks a man from the window with one leg still in the frame. The light is poor.","How far can he see?","He can describe exactly how he brings the other man down in the dust. There is no comparable view of what happened inside the house or who else could have been there."],
    ["orders","now","Directions","Before the raid","Chapter 30 · discussion of Adisu and directions for a sweep","Warden tells Guiscard where to find a considerable quantity of drugs. He wants a thorough intervention tonight or early tomorrow. Guiscard expects continued access to Pretories in return.","A lesson for an agent","Guiscard had questioned whether the Crown should use its strength this way. Warden has managed to turn an accusation about his own lack of scruples into a negotiation over targets."],
    ["cafe","then","A uniform","In service","Chapter 31 · the café in the Old City, Roland’s escort and the question about Edwin","Roland asks how Warden reconciles Black House with Low Town. Warden counters with Kor’s Heights and the fortunes of Roland’s father. Roland gives his countrymen precedence over a son’s obligations.","Retirement in public","Edwin’s withdrawal from politics was presented as a preference for private life. Warden believes a son openly challenging the established order made the father’s advancement impossible.",9.5],
    ["patio","pub","Private audience","Before the speeches","The square before the speeches · Hroudland’s permission and the raised patio","Warden pushes past the usual exchange of insults with Roussel. Hroudland lets him through. From above the filling square he warns Pretories that the Giroies are coming after him.","Proof demanded","Joachim remembers the same long peace with the syndicate that Artur invoked. He wants the source behind the warning. A rising crowd makes the quiet discussion harder to sustain."],
    ["raid","pub","The shuttered inn","After dark","The Hen and Harpy · canvas flaps, the back lane and the upstairs corridor","Hroudland directs a group that includes Rabbit, Roussel and Warden. By the time Warden enters there are already dead in the kitchen. Upstairs the veterans press him to use his own weapon.","An order passed on","Rabbit tells him the commander wants blood on his sword. Roussel threatens to see to it himself. Membership has grown considerably more expensive than the invitation at the Earl suggested."],
    ["sum","now","Twenty-two","Tea before the march","Chapter 44 · the Old Man counts on his fingers, from Iomhair to the Hen and Harpy","The Old Man adds one broker, five men guarding wyrm, four dead in retaliation and a provisional dozen at the inn. He asks what debt can justify all those deaths.","A figure with a qualification","The first three items take him through the fingers of both hands. He admits the clearing of the inn is unfinished. He uses the provisional sum to reproach Warden."],
    ["partner","now","A silent partner","Over tea","Chapter 44 · the prospect of a chancellorship and the birthday quarrel remembered","The Old Man says Edwin and Botha supplied the private channel to Pretories when Roland was killed. He accuses Edwin of sacrificing his daughter to protect that secret. Warden remembers a quarrel at the party.","Reconsidering the client","It is an accusation by an interested party. The Old Man has his own part in Roland’s death to explain. Warden’s memory of the general’s misery on the second visit now seems to fit another account."],
    ["crowds","pub","Broad Street","March day","Chapter 45 · crowds on Broad Street and the barrier around the organisers","By Broad Street he is already struggling through dense crowds. He spots Adolphus beyond the barrier and climbs across. He can now see Wren at the man’s side.","Two kinds of protection","The arrangement keeps space clear for those at the head of the parade. The barrier lets Warden reach the people he wants out of danger. It cannot keep the ranks apart once the panic starts."],
    ["ward","pub","Go home","Before the storm","Chapter 45 · Wren’s protest, a blow and his departure","Wren insists he is old enough to take care of himself. Warden strikes him and orders him home. The boy looks to Adolphus, receives no help and leaves the crowd.","Two guardians","On the last walk Warden defends his need to get the boy away quickly. The mark still visible on Wren’s face keeps the account of the method separate from the justification."],
    ["stand","pub","His people","First rain","Chapter 45 · Adolphus answers the warning from Black House","Warden names the head of Black House as his informant. Adolphus insists the danger gives him more reason to stay with his people. Warden counters with Wren, Adeline and himself.","A word with rival claims","The same bond that drew Warden into the crowd keeps Adolphus in place. The publican understands the danger and rejects the idea of going home before he hears about Roland."],
    ["confess","pub","The way in","At the head of the march","Chapter 45 · Warden accuses Pretories aloud, then admits his own part to Adolphus","He calls Pretories a Black House agent. Challenged for proof, he says he helped bring about Roland’s death to enter Special Operations. He dates their complicity back twelve years.","An answer interrupted","The Old Man once asked for a decision in private. Now the result comes out in a crowd. An explosion prevents Warden from ever knowing what the look on his partner’s face meant."],
    ["attack","battle","The charge","As the march moves","Chapter 45 · explosion at the back, clubs in front and the banner bearers","A blast comes from the rear. The guard advances on the first rank, where the organisers have placed decorated men in the expectation of safety. Two men holding a banner fall.","An inference about the blast","Warden says the Old Man did not explain his plan in detail. The guards’ readiness informs Warden’s conjecture about how blame will be placed. He does not see who sets off the explosive."],
    ["standard","battle","The standard","During the rout","Chapter 45 · the commander lifts the colours and one of his own men reaches up","Pretories rallies the veterans. A man beside him reaches up to his neck. The standard drops and the commander falls dead. The crowd overruns the barrier.","A tribute from an enemy","Warden credits the doomed man with a show of courage worthy of Roland. The narrator has worked towards this death but finds little pleasure in seeing it happen."],
    ["parlour","now","The piano","Back at the house","Return to the Montgomery drawing room · Botha clears the floor and mentions Gilchrist","Botha has moved the furniture for a fight. He says he asked Gilchrist for an introduction the night before Rhaine died. He admits dealing with Gilchrist and describes a second man detailed by Pretories.","A second account","The broker’s message can at last be set beside a statement about what he knew. Botha says the broker did not know his purpose. That is the killer’s estimate of another man’s knowledge."],
    ["steel","now","The heirloom","Before the duel","Drawing room · the flamberge, the refused offer of help and the argument about kinship","Pressed about Rhaine, Botha says he declined the commander’s offer to send a man. He disparages both children and insists on one commander only. Warden taunts him about wanting to become family.","A weapon and an inheritance","The weapon is an heirloom. The suggestion that Botha wanted to be made heir comes from a man trying to provoke him into a mistake. Botha explicitly disclaims interest in money."],
    ["salute","now","A salute","In the study","After the duel · the Kiren rug, the sound of the piano and a hand on the general’s desk","Warden kills Botha. Holding his own wound, he enters the study and salutes Edwin. The general asks whether he too is to be killed. Warden steadies himself on the desk.","Where the account stops here","The first interview made Warden turn back at the handle. This time he has fought his way in. The selected passage ends during their exchange. The question by itself cannot establish Edwin’s fate."],
    ["offbend","now","Offbend","After the riot","Last walk · the bottle, Wren’s progress with Mazzie and the first burned houses near Offbend","Warden asks Wren to take a walk. The boy slows to his injured companion’s pace and talks about his lessons. They come to the first burnt houses. Warden concedes he might have handled the dismissal better.","What the city shows them","Wren now talks about moving objects without touching them. Around the two walkers the stairs of houses rise into empty space. The memory of a battlefield has reached the streets at home."],
    ["rumour","pub","What Wren heard","Towards the docks","Last walk · the stop at a bar and Wren’s questions about Adolphus’s account","Wren says Adolphus believes Pretories arranged Roland’s killing to take power. Warden concedes complicity. He cannot supply a motive and has barely spoken to Adolphus since the march.","Two reports of one confession","Adolphus has apparently passed on the accusation. Wren’s version puts Pretories in the foreground. Warden’s earlier words to the publican make it difficult to leave the account there."],
    ["harbour","now","Above the jetty","End of the walk","Closing scene · the turn off Light Street, the narrow approach and the question above the wrecked skiffs","The alley narrows until the pair walk in file. Above the harbour Wren asks whether the guilty got their due. Warden’s answer leaves some unpunished. After watching the sea he takes the boy home.","A detour with no errand","The sale at the bar is already complete. Wren recognises the turn away from the Earl before he sees where it leads. A cigarette burns down while his companion decides what he can say."],
  ],[
    ["The two Montgomery children","gold row murder bar justice message window partner parlour steel salute","Set the daughter’s answer beside the father’s request. Separate what the broker claimed, what the Old Man alleges and what Botha is prepared to admit."],
    ["Who inherits the veterans?","found tent partners post cafe invite patio raid confess attack standard rumour","Read from Roland’s founding role through his successor’s last attempt to rally the marchers. What Wren has heard leaves out a part of the confession."],
    ["A family at the barrier","voices invite pension chair terms crowds ward stand confess offbend rumour harbour","A warning about the boy and a dispute over the meaning of family leave the adults scarcely able to speak. Fatherhood is claimed through acts of care with very different costs."],
    ["After Beneharnum","bar justice tent partners post garden warning pier chair terms message window orders cafe patio raid sum partner crowds ward stand confess attack standard parlour steel salute offbend rumour harbour","The case beyond the opening. Follow the visits, the warnings and the violent turn of the march in the order the reader encounters them. Some intervening chapters are unavailable."],
  ],[["visit","Kor’s Heights",0],["pub","The Earl",17.5],["battle","Front",26.5],["deal","Old obligations",32.5],["march","The march",47.5],["home","Home",56.5]],
    [[2,"The front"],[8,"After the war"],[14,"Letter"],[20,"Interview"],[26,"The Earl"],[33,"Rhaine"],[40,"Black House"],[47,"Raid"],[53,"March"],[59,"Aftermath"]],
    [[1,"Heat"],[8,"Quarrel"],[15,"Offer"],[21,"Guests"],[28,"Front"],[34,"Rhaine"],[40,"Pier"],[46,"Roland"],[51,"March"],[57,"Duel"],[62,"Sea"]]);
}

function waitsReading(view) {
  const item="-tin?item=";
  const house=["street","Wren missing · Adolphus’s claim by the fire before the search at Beaconfield’s house"];
  const tutor=["march","Mazzie’s door · Yancey’s directions, two stools and the question of taking an apprentice"];
  const bar=["march","Chapter 45 · Wren leaves the march, and Adolphus and Warden argue over the veteran’s obligations"];
  view.books[0].limits+=" Earlier episodes from the first two books identify the commitments to Wren which make the card lesson matter. Those comparisons use unlinked English transcriptions. The rest of chapter 4 and the later investigation are outside this reading.";
  annotate(view,0,"questions",[
    ["karl","A prediction made afterwards","Chapter 1 ¶¶1–8 · the interrupted meal","The narrator opens in retrospect, recognising danger in the autumn from which he now looks back. The man sitting before ham and eggs is still trying to put off a neighbour."],
    ["bargain","How much is a limit?","Chapter 1 ¶15 · the arrangement at the back of the bar","Warden offered one vial each month, two on holidays. The family budget prompted him to intervene. What he remembers selling the foreman then was breath.",item+"pocket"],
    ["guard","Agreement about the interval","Chapter 1 ¶¶13, 24–28 · the half-hour","Both informants count back about half an hour. Karl reports a specific accusation. The lieutenant tells Warden about blood and silence behind the door. Keep those two statements apart."],
    ["entry","A delay at the door","Chapter 1 ¶¶24–33 · three knocks","The guard are preparing to force entry. Warden offers to try his acquaintance with the occupant first. It takes no force at all to open the door."],
    ["sarah","The question of lunch","Chapter 1 ¶¶45–51 · a precise recollection","Reinhardt can describe an offer of soup, the couch he got up from and the vegetables his wife was cutting. The absence of a reason persists alongside an exact memory of what he did."],
    ["knife","A sudden change","Chapter 1 ¶¶51–54 · a look across the room","The narrator offers two possibilities. His expression of horror may have prompted the man’s final act, or Reinhardt may already have chosen to do it. He cannot distinguish them."],
    ["search","What remains standing","Chapter 1 ¶¶57–58 · the shelves","The case for a struggle has little to go on in the room itself. The vase still holds dying flowers. Prayer medals and a tarnished candelabra suggest ordinary family possessions."],
    ["candle","Counting matches","Chapter 1 ¶59 · a room without a window","It takes three matches just to find the candle. A fourth lets him inspect the furniture. The distinction matters because he has only just begun to see what the room contains.",item+"light"],
    ["tin","The broken foot","Chapter 1 ¶59 · a closet propped on a crate","The damaged closet tips on to a wooden crate. Inside it hangs a coat which could only fit the larger adult, in Warden’s judgment. The front pocket in turn holds a tin small enough to conceal.",item+"size"],
    ["cross","Protection withheld","Chapter 2 ¶2 · the tinker","One child attracts attention, a second comes up at the side. The prospective victim has bought safety from Warden. The man who owes him a warning feels more fellow feeling for the pair."],
    ["purser","An evening’s prospects","Chapter 2 ¶4 · a caravel from the Free Cities","After months of poor work on the docks a ship needs unloading. Warden expects extra business tonight at the Earl and fresh demand for stock tomorrow. Only the exchange with the purser has taken place."],
    ["lesson","Five correct","Chapter 2 ¶¶19–39 · pictures on the table","Watch the faces of the cards before judging the boy’s last answer. Mazzie counts five successes and challenges him to finish. A tiny figure diving from the mast makes the shipwreck especially vivid to Warden."],
    ["ahead","The empty chair","Chapter 2 ¶¶40–48 · a question missed in the smoke","Wren has to repeat himself. Warden came offering to walk him home. Instead his guardian asks him to leave alone and occupies the seat where the boy has been trying to read cards."],
    ["master","The problem with grades","Chapter 2 ¶¶53–69 · a request for a rank","Warden searches his memory of conversations with the Crane for the distinction between grades. Mazzie is far more certain about the boy’s potential than about the usefulness of these classifications."],
    ["rhymer","A debt to the intermediary","Chapter 2 ¶¶74–80 · a request to visit Yancey","In the second novel it took Yancey’s directions to get Warden to Mazzie’s door. The beneficiary of that introduction now asks for help on behalf of the man who arranged it.",undefined,tutor],
    ["decline","A healer’s qualifications","Chapter 2 ¶¶81–87 · the cough and the knife wound","Mazzie gives examples of cases where timing or her own decision can affect survival. She considers the Rhymer’s trouble beyond the help she can give. This opinion comes before any examination."],
    ["drink","A second bar","Chapter 3 ¶¶1–2 · a few blocks from the pier","There are two things the Earl can offer Warden, a drink and company. He wants just one of them. A quieter room suits him until trade picks up at dinner."],
    ["canal","The end of the iron trade","Chapter 3 ¶¶3–4 · the turn towards Hempden","The route follows the water away from the docks. Warden remembers a time when the postwar foundries could support families. He connects their decline with the breakdown of trade in wool and iron."],
    ["chair","A door off its hinges","Chapter 3 ¶¶5–22 · from the stoop to the chair","One of three men shifts very slightly. That is permission enough for the visitor to pass. The entrance needs physically moving, but a voice and a joke get him through the inner door."],
    ["point","A division of labour","Chapter 3 ¶¶30–34 · three jobs","The youngest member of a team may run off with the goods. Another distracts the victim. Only the most skilled makes the actual lift. Warden measures his early progress against that sequence."],
    ["dagger","Flattery challenged","Chapter 3 ¶¶35–41 · the lost blade","The Professor thinks Warden might have been one of the finest thieves. His former pupil doubts he ever had the necessary speed or an appearance sufficiently harmless to invite trust."],
    ["catch","An invented origin","Chapter 3 ¶¶50–54 · the sock drawer","Compare the reader’s knowledge of where the tin came from with the story Warden offers the Professor. He jokes about house elves before asking what the old man knows.",item+"look"],
    ["fever","The first useful answer","Chapter 3 ¶¶54–59 · how to choose an expert","Warden knows the trade. He also thinks someone who takes drugs will hear things a dealer misses. The difficulty is finding an informant he trusts enough to approach.",item+"name"],
    ["plague","A child of about five","Chapter 3 ¶57 · what the name used to mean","Warden counts his parents, his sister and most of the people he knew among the dead. When neighbours use the name they still make a religious sign. Now the name circulates as an advertisement."],
    ["price","What else the money buys","Chapter 3 ¶¶59–62 · the cost of trying it","Warden converts the price into perhaps three or four pipes of choke. He doubts his old teacher could put that much aside. The Professor denies having tried the drug.",item+"price"],
    ["sellers","A recent arrival","Chapter 3 ¶¶63–68 · when it first appeared","The Professor puts its appearance about a month earlier. He distinguishes the two people who might have some from whoever has the means to make or import it.",item+"names"],
    ["coins","A former pupil pays","Chapter 3 ¶¶42 and 76 · two argents","Warden has just explained how former pupils help keep the old man afloat. His own hand goes to his pocket twice. The payment belongs to that history as well as to this interview.",item+"coins"],
    ["satchel","An uncertain farewell","Chapter 3 ¶¶77–82 · a last request","The old man wants to retain the sample. The insistence on taking it back is followed by advice about avoiding it. Warden gives very little credit to the answer he gets.",item+"returned"],
    ["purse","A second theft","Chapter 3 ¶¶83–86 · a question before leaving","The gift of two coins appears to have closed the transaction until the Professor asks what Warden has forgotten. The man who once took a knife unnoticed can still take a purse.",item+"purse"],
    ["return","A last visit someday","Chapter 3 ¶¶87–88 and chapter 4 ¶4 · the cold walk","Warden imagines which of them will live long enough to attend the other’s funeral. He returns to a crowded house and takes the seat that best discourages conversation."],
    ["ale","A debt in public","Chapter 4 ¶¶17–25 · three argents","Denis has been owing money since the previous weekend. His inclusion in the general laughter helps explain why the publican can announce the debt in a crowded room and carry on drawing beer."],
    ["fault","Two meanings of the same question","Chapter 4 ¶¶31–40 · the guard’s version","Adolphus understands his friend to be questioning the identity of the killer. Warden accepts what he saw. What he wants to dispute is how much blame can be laid at that man’s door."],
    ["others","A fortnight in reverse","Chapter 4 ¶¶41–49 · first last week, then the week before","A greengrocer went after a customer with a hatchet. Earlier, Tom Shepherd was found in his basement with two women dead beside him. No tin or disk is placed at either scene."],
    ["cut","A question in place of an answer","Chapter 4 ¶¶50–58 · half a beer","Warden says he has an idea about these cases. Instead of explaining it he asks his friend to name his worst deed. Adolphus hides the remaining beer under the counter."],
    ["trenches","A distinction under pressure","Chapter 4 ¶¶59–62 · a question about responsibility","Warden offers minor wrongs he can imagine Adolphus committing. Adolphus reaches for their years of fighting. The suggestion that military service might be different leaves the two men still at odds."],
  ]);
  annotate(view,1,"kitchen",[
    ["karl","The missing speaker","Chapter 1 ¶¶7–14 · a neighbour’s account","Karl is the first to tell the reader what a child cried. He lives only two doors away from the Earl. That proximity explains the speed of his visit to the bar without proving he saw anything inside the flat."],
    ["bargain","The man Warden knew","Chapter 1 ¶¶15–17 · a veteran at the docks","Warden takes an interest in a veteran earning his living as a foreman. The fact that he has seen little of Reinhardt since setting the allowance limits what he can say about recent behaviour."],
    ["guard","An absent child","Chapter 1 ¶¶24–28 · at the station","The lieutenant places the girl elsewhere, already distressed. When Warden volunteers a personal connection his offer concerns the father. No one here questions the daughter."],
    ["entry","Recognition by sight","Chapter 1 ¶¶32–36 · where he stands","He had met Gertrude only once or twice. He can see the man about whom he has much more to say by walking well round the body. The distance he preserves matters when the knife moves."],
    ["sarah","The danger she escaped","Chapter 1 ¶¶49–51 · Sarah’s flight","Her father thinks he would have attacked her if she had stayed. This tells us what he fears he would have done. Her own reasons for running remain unrecorded here."],
    ["knife","Who comes in?","Chapter 1 ¶¶53–56 · two officers at the door","One of the two officers who rush in withdraws almost immediately. The lieutenant stays. Their presence is too late to supply an independent account of the last words spoken inside."],
    ["search","A problem of motive","Chapter 1 ¶¶57–58 · what the objects cannot tell","The unbroken dishes make Warden doubt a scuffle preceded the act. They say little about what may have been said between the two adults before lunch."],
    ["tin","Removed from the scene","Chapter 1 ¶¶59–60 · ten minutes inside","He has time to close the tin and pocket it before coming back into the larger room. His certainty that a subsequent official search will find nothing owes something to his own intervention.",item+"pocket"],
    ["fault","An account from outside","Chapter 4 ¶¶37–40 · what Adolphus heard","By the time the news has travelled to the publican, it has acquired the authority of the guard. Warden can question that account because he got inside while the patrol was still in the hall."],
    ["others","How many cases make a pattern?","Chapter 4 ¶¶41–49 · the publican’s objection","Warden groups three outbreaks of violence within successive weeks. Adolphus thinks the district itself may be explanation enough. The disagreement sets a question for investigation."],
  ]);
  annotate(view,2,"hand",[
    ["cross","A lesson outside","Chapter 2 ¶2 · two children in the market","Watching one child draw a man’s eye while another edges in prepares us for the Professor’s old profession. The arrangement needs no magic and, on this occasion, no warning from Warden."],
    ["purser","A different piece of paper","Chapter 2 ¶4 · settling accounts","One folded transaction on the docks turns a signature into coins. The next table offers a test in which the observer has to say what is on a concealed piece of paper."],
    ["lesson","The wrong title","Chapter 2 ¶¶36–39 · Broken Cage and Dashed Hopes","The boy supplies one title before the last card is shown. Mazzie supplies another afterwards. His confidence and the precision with which the narrator sees a wreck have different sources."],
    ["ahead","Two adults agree","Chapter 2 ¶¶42–48 · the broken promise","Wren points out that the offer of company came from his guardian. Mazzie joins the request that he go. For the rest of the exchange the subject of the lesson is absent."],
    ["master","The measure of a promise","Chapter 2 ¶¶53–59 and 65–69 · three years","The original request was to keep the boy safe and teach him a few basic charms. Mazzie considers that agreement more than fulfilled. Continuing towards mastery would take a new one."],
    ["rhymer","A second request","Chapter 2 ¶¶72–80 · the shared acquaintance","The question of Wren’s next teacher is unresolved when the Rhymer enters the conversation. Here Warden proposes to pay for a visit by the teacher herself."],
    ["decline","What a visit might do","Chapter 2 ¶¶85–90 · a week’s payment","Mazzie thinks the act of coming to the bedside would raise unjustified hopes. Warden still expects to return next week with money. The two obligations remain separate."],
    ["drink","Where the walk pauses","Chapter 2 ¶90 and chapter 3 ¶¶1–2 · the stop near the pier","The end of the chapter names the walk home. The next chapter supplies an interruption that keeps Warden away from the Earl. He can spend a little longer by himself."],
  ]);
  annotate(view,3,"trade",[
    ["chair","Recognition by voice","Chapter 3 ¶¶10–22 · a joke at a dark door","A claim to be Queen Bess gets an equally extravagant answer. The old man can keep the joke alive until the light reveals a former pupil. He settles back into his own chair."],
    ["point","Nine months against the norm","Chapter 3 ¶¶31–34 · learning the trade","He expects a beginner to spend about six months carrying purses away and a further year or two distracting people. His own nine months cover the climb through both roles."],
    ["dagger","A consequence of being noticed","Chapter 3 ¶¶38–42 · the criticism","For the Professor the knife marks a turn away from a promising career. Warden thinks the real difficulty was looking too dangerous even as a child. He is willing to let the compliment stand."],
    ["catch","The trick with two hands","Chapter 3 ¶¶46–50 · a habitual exchange","The teacher used to return a supposed lost item to distract a victim from the next theft. Now Warden deliberately puts something into those hands. The man can examine it at leisure.",item+"pass"],
    ["coins","What pupils inherit","Chapter 3 ¶¶42 and 76 · the teacher’s living","Three of the city’s best five pickpockets trained with him by Warden’s reckoning. They learned how to make money. Seeing what has become of him should also teach them when to leave the profession."],
    ["satchel","The limits of recovery","Chapter 3 ¶¶47–49 and 77–81 · the old injury","The beating that ended the Professor’s career cost him the composure on which it depended. He once tried to restore his confidence with breath. His request for the tin now worries the visitor."],
    ["purse","A safe subject","Chapter 3 ¶¶48 and 83–86 · a demonstration","The account carefully allows him a successful lift from a friend even after he has lost his nerve with strangers. The returned purse gives that earlier qualification a payoff.",item+"purse"],
  ]);
  annotate(view,4,"market",[
    ["tin","Mistakable for sweets","Chapter 1 ¶59 · inside the winter coat","Colour, shape and the comparison to candy are all available at the moment of discovery. Identification will require another person. Nobody here takes a dose.",item+"size"],
    ["catch","Possession and identification","Chapter 3 ¶¶50–55 · a thrown object","For the first time the sample passes to someone who knows a name for it. The Professor’s information concerns what people are saying in the district. Warden gives him a fictitious source.",item+"pass"],
    ["fever","A useful brand","Chapter 3 ¶¶56–59 · the new name","The narrator understands why the old name might give a drug a reputation. The connection is verbal. Neither man says that the disks spread the childhood disease.",item+"name"],
    ["plague","The earlier account","Chapter 3 ¶57 · a family remembered","In the first novel the scryer asked what it was like to survive. The remembered marks on doors there give another way to understand why this one name can retrieve a whole family history.",undefined,["street","At the Box after Avraham’s death · Marieke asks about the plague and Warden remembers the houses"]],
    ["price","Financial distance","Chapter 3 ¶¶59–62 · the question of trying a dose","The quoted cost explains why the informant can know the going rate without having tried the product. It remains an estimate passed on by a man who says it is beyond his means.",item+"price"],
    ["sellers","A possible exception","Chapter 3 ¶¶69–75 · the previous novelty","Wyrm had a history Warden could tell about immigrant traders. The two men can imagine either a syndicate keeping quiet or a new entrant in the present case. No route of import emerges.",item+"unknown"],
    ["coins","Two possible doses","Chapter 3 ¶¶61 and 76 · matching sums","The two coins together would meet the quoted price of both disks. The quantities match by arithmetic. No purchase takes place and the tin does not stay with the recipient.",item+"coins"],
    ["satchel","A lead on a street","Chapter 3 ¶¶74–80 · St Marc’s Street","A street name enters the talk as a check on which Truss they mean. The interview ends with the disks back in the satchel. It gives no observation of stock at that address.",item+"rumour"],
  ]);
  annotate(view,5,"partners",[
    ["return","A partner’s clock","Chapter 4 ¶¶1–7 · the corner of the counter","Two hours is Adolphus’s measure of the particularly determined silence at his bar. Warden thinks the feeling goes back further. The crowd around them undercuts the publican’s complaint about lost business."],
    ["ale","The habits of the house","Chapter 4 ¶¶17–29 · changing the subject","A customer briefly draws the publican away. Soon he is inviting Warden to talk again. That mix of ordinary work and intervention echoes his earlier claim on the boy both men look after.",undefined,house],
    ["fault","An older disagreement","Chapter 4 ¶¶31–40 · knowing a man","Each partner had some acquaintance with the foreman. Each has also seen the other make grave mistakes. The old argument at the march puts force behind the reminder that both men have been wrong before.",undefined,bar],
    ["others","How well does he remember?","Chapter 4 ¶¶41–46 · different answers","The response to the greengrocer’s attack is immediate. The earlier story about the basement is only vaguely familiar to Adolphus. Warden does most of the work of making these into a sequence."],
    ["cut","An old barroom manoeuvre","Chapter 4 ¶¶52–58 · below the counter","The publican can interrupt the drinking without settling the question. He reads his partner’s melancholy as a warning about what the man might do next and refuses him any more."],
    ["trenches","A memory both can claim","Chapter 4 ¶¶59–62 · shared service","The second book shows the two men caught up in the rout at Beneharnum. Remembering that early battle gives content to the years invoked here. Neither man singles out one engagement in the bar.",undefined,["march","Chapter 3 ¶¶1–35 · first battle at Beneharnum and the retreat of the two volunteers"]],
  ]);
}

// The tables of relationships describe public or remembered ties. The
// separate visits carry later, sometimes conflicting accounts of those ties.
function testimony(view,edition,key,name,note,entries) {
  const b=view.books[0],g=view.geography;
  const visits=entries.map(([node,label,cue,text,event,book=edition])=>{
    const card=g.nodes.find(n=>n.id===node);
    const {locator,refs}=scene(view,book,cue,text);
    const inExcerpt=book==="fever" || book==="march" && /^Chapter [12] ¶/.test(cue);
    if(inExcerpt) refs.unshift(0);
    card.refs=[...new Set([...card.refs,...refs])];
    const links=event?[target(label,view.id.slice(groupId.length,-4)+"-timeline?event="+event)]:undefined;
    return {id:key+"/"+node,place:card.name,label,locator,note:text,refs,links};
  });
  b.routes.push({name,note,visits,major:true,stops:visits.map(v=>v.place),
    refs:[...new Set(visits.flatMap(v=>v.refs))].sort((a,b)=>a-b)});
}
function veterans(view) {
  const g=view.geography;
  view.books[0].limits+=" Later visits follow the change of command, Botha’s account and the boy’s questions by the harbour. "+unlinked+" The surviving passages do not give an independent account of Edwin’s last conversation.";
  const newCards=[
    ["pretories","Joachim Pretories","Roland’s successor","association",2,[200,561],"Chapter 45 · the last standard",
      "Commander of the veterans. Warden accuses him of betraying Roland and later observes him trying to rally the very people the guard is beating."],
    ["wren","Wren","Sent home","earl",3,[1242,760],"Chapter 45 · at Adolphus’s side",
      "The boy says he can look after himself. The two veterans differ about whether he belongs at the head of the march. On the last walk he questions one of them about the other."],
  ];
  for(const [id,name,epithet,house,generation,at,cue,note] of newCards) {
    g.nodes.push({id,name,epithet,house,generation,at,w:218,h:76,size:17,major:true,...scene(view,"march",cue,note)});
  }
  g.edges.push(
    {from:"pretories",to:"hroudland",kind:"bond",label:"Commands",pinLabel:true,
      note:"The square before the speeches · Hroudland controls access to the commander and lets Warden through to the patio."},
    {from:"roland",to:"pretories",kind:"bond",label:"Succeeded by",pinLabel:true,
      note:"Chapter 45 · Warden names the two commanders and compares their conduct under fire. The last walk raises the motive for the change."},
    {from:"adolphus",to:"wren",kind:"bond",label:"Guardian",pinLabel:true,
      note:"Chapter 45 · Warden identifies the guardian standing with the boy beyond the barrier."});
  g.bands[2].label="The Earl and the Association";
  g.bands[3].label="The march and the household";
  g.vignettes[2].marks=[caption(150,870,"One copper",21),caption(150,897,"for life",18,true)];
  g.vignettes[3].marks=[caption(1246,870,"Half an ochre",21),caption(1246,897,"each month",18,true)];
  g.vignettes[4].marks=[caption(700,884,"Roland founded the Association. Adolphus defends his cause.",26,true)];
  const follow=(...args)=>testimony(view,"march",...args);
  follow("mandate","A message in each direction","What Edwin asks of his son’s friend changes when the daughter can answer for herself. Follow an errand through the two offices and the bar.",[
    ["edwin","A father’s influence","Chapter 1 ¶¶81–89 · a request made on the strength of a friendship","Edwin uses his late son’s respect for Warden to give the stranger a reason to help. A friend of the brother might have influence where the authority of a father has failed.","ask"],
    ["daughter","Her own account","Chapter 6 · Rhaine at the Earl, after the bar keeper joke","The general wants a daughter brought back. The person who answers his intermediary at the bar wants an investigation. She believes her father should have sought justice for Roland himself.","justice"],
    ["mother","A likeness invented","Chapter 6 · tobacco on the counter and a second comparison","Warden’s apparent recognition of the mother in the daughter is a tactic to unsettle the girl. He expressly denies ever meeting the older woman. Her presence in the conversation owes nothing to a second picture.","bar"],
    ["roland","A contested death","Chapter 6 · Rhaine’s question about the gutter","Rhaine appeals to what a former subordinate should know about the kind of man his officer was. The circumstances of the reported death sound wrong to her. What she asks for rests on a judgement of character.","justice"],
    ["warden","The limits of friendship","Chapter 6 · a hand on her wrist","Warden refuses the idea that a person who has died can be helped by revenge. He physically tries to delay her departure and warns her about remaining in the district. She gets away from him.","justice"],
  ]);
  follow("succession","The cost of command","The Old Man, Warden and the boy give three accounts of how a commander succeeded Roland. Only the first two claim to have taken part.",[
    ["roland","A son’s public duty","Chapter 31 · the café conversation after Edwin’s retirement","Roland puts the claims of his countrymen before the claims of his father. He briefly looks less sure of the cost to Edwin than his answer suggests. The retired general is absent from this conversation.","cafe"],
    ["edwin","The Old Man’s allegation","Chapter 44 · the question of the High Chancellorship","The head of Black House says the general was close enough to supreme office that his son could hardly have been killed without political protection. He claims the father helped win over Pretories.","partner"],
    ["botha","A private channel","Chapter 44 · the Old Man’s identification of the silent partner","Edwin’s servant is named alongside the general in the account of how the commander was approached. That account makes loyalty to the head of the family dangerous for both children.","partner"],
    ["pretories","Consent or ambition?","Chapter 45 · accusation before the blast and the closing walk towards the docks","Adolphus’s account reaches us at one remove. Wren reports that the commander wanted to take control of the veterans. Asked directly about motive, Warden is unwilling to go so far.","rumour"],
    ["warden","His own promotion","Chapter 45 · the price of entry to Special Operations","The speaker has a motive of his own to disclose. He tells Adolphus that he was behind the killing and that his part in it advanced his career. His admission is meant to move a friend to safety.","confess"],
    ["wren","The last question","Closing scene · looking down at the storm-damaged skiffs","Wren wants to know whether the people responsible paid for their actions. His companion’s answer leaves exceptions without naming them. One of the men who has admitted involvement is standing beside the boy.","harbour"],
  ]);
  follow("servant","The man who opens the door","A chain of introductions becomes dangerous. Keep the broker’s postscript separate from the account of the man who says he silenced the broker.",[
    ["broker","A claim in writing","Chapter 26 · the signature under the demand for a down payment","Gilchrist promises information about who killed the general’s daughter. A demand for money above the signature qualifies the offer. The actual name of the person he intends to identify is missing.","message"],
    ["warden","A man at the window","Chapter 26 · the side of the factor’s house","The former agent arrives with money but no great wish to part with it. He hears movement inside. What he can intervene in is an escape from the side window. There is little light by which to identify anyone.","window"],
    ["botha","A previous call","Return to the drawing room · the door guard’s account as he clears the furniture","Botha volunteers that he went to the broker the night before Rhaine died. He credits the man with arranging contact and denies that Gilchrist knew what the introduction would lead to.","parlour"],
    ["daughter","An offer of assistance","The flamberge drawn · Botha’s reply when Warden asks who actually killed Rhaine","Pretories offered to send somebody. Botha says he turned down that offer. In the same exchange he describes a man supplied by the commander to follow him. An escort and the principal act are different matters.","steel"],
    ["edwin","An heir proposed in anger","Drawing room duel · the wound to Warden’s stomach and the question of money","While manoeuvring to get beneath a longer weapon, Warden taunts Botha about inheriting the general’s property. Botha denies a financial motive. The insult supplies no basis for placing him among Edwin’s children.","steel"],
  ]);
  follow("front","The people at the front","The men behind the invitation at the Earl appear together again during an attack. Test their confidence under orders against what happens when the guard breaks the march.",[
    ["hroudland","The commander’s door","Above the square · the request for a private audience","The same man who controlled the delegation at the Earl now controls access to Pretories. He offers to pass a message and then agrees to a meeting after a distracting argument with Roussel.","patio"],
    ["roussel","An unwanted partner","Hen and Harpy · the cart stops by the back lane","Roussel challenges the lieutenant’s willingness to kill, then insists on having Warden with him. Hroudland watches for a protest and receives none. The earlier quarrel has become a dangerous arrangement for both men.","raid"],
    ["rabbit","A command repeated","Hen and Harpy · the corridor after the first upstairs room","Rabbit delivers the demand that the newcomer use his weapon. Warden can square Rabbit’s easy grin and apparent liking for him with a capacity to kill. Adolphus’s earlier judgement at the bar is put under pressure.","raid"],
    ["pretories","Trust in a first rank","Chapter 45 · the last standard","The march puts decorated veterans in front in the belief that their status offers protection. When the guard charges, the commander takes up the colours himself. The man who kills him comes from his own side.","standard"],
    ["adolphus","An obligation to stay","Chapter 45 · a drop of rain and the decision to stand with his people","The danger is what Warden wants to use to move his partner. It only reinforces Adolphus’s sense that he belongs with his comrades. A dispute over a monthly payment has become a question of solidarity.","stand"],
    ["adeline","Called on in absence","Chapter 45 · Warden’s appeal to the family at the barrier","Warden invokes Adeline and Wren before adding himself to the list. He never quotes Adeline’s opinion of the march. He is making a case to her husband for leaving it.","stand"],
    ["wren","Looking for a second answer","Chapter 45 · at Adolphus’s side","Struck by Warden, Wren looks to the man who brought him. The guardian makes no move to contradict the order. By the time the two men argue about whether to remain, the boy has slipped away.","ward"],
  ]);
}
function teachers(view) {
  const g=view.geography;
  view.books[0].limits+=" Adolphus calls Wren his son in Low Town. Tomorrow, the Killing calls Adolphus a guardian at the march. These earlier episodes, checked in unofficial English transcriptions, distinguish his claim from Warden’s role in arranging lessons.";
  g.nodes.push({id:"adolphus",name:"Adolphus",epithet:"A second guardian",house:"lesson",generation:2,at:[716,588],
    w:218,h:76,size:17,major:true,locator:"Chapter 4 ¶¶1–10, 54–62 · partners at the counter",
    note:"The man who remembers five years of service with Warden has also argued with him over the safety of the boy they both care for.",refs:[0]});
  g.edges.push(
    {from:"adolphus",to:"warden",kind:"bond",label:"Served with",pinLabel:true,
      note:"Chapter 4 ¶¶59–62 · the two partners served in the trenches. Adolphus asks why those years should be excluded from a reckoning of the harm a man can do."},
    {from:"wren",to:"adolphus",kind:"bond",label:"Ward of",pinLabel:true,
      note:"Tomorrow, the Killing, chapter 45 · Warden calls the man beside Wren at the barrier his guardian. Adolphus calls Wren his son in Low Town before Warden leaves for Beaconfield’s house."});
  g.bands[1].label="Chapters 2–4 · Two pupils and two guardians";
  const follow=(...args)=>testimony(view,"fever",...args);
  follow("house","A boy at the Earl","Follow the boy through three books. Wren’s jobs and training can be traced more closely than his origins. Adolphus and Warden both claim a say in his safety.",[
    ["wren","A claim to employment","The Earl on the day after Tara’s discovery · a commission to buy fruit","The boy bases his application for work on the previous night’s errand with a bag and his knowledge of the streets. His first introduction supplies the name other children use for him.",null,"street"],
    ["adolphus","An objection to apprenticeship","The Earl after the boy leaves · an argument over the trades of carpenter and blacksmith","Adolphus presses Warden about the business he proposes to teach. Getting breakfast sounds harmless enough. The publican fears that taking on a child in this particular business amounts to training a successor.",null,"street"],
    ["warden","A choice of teacher","After the Crane’s funeral · from Mac’s rooftop to the steps down","On the roof Warden recalls Adeline’s reluctance to leave the boy alone. Warden looks ahead to a time when Wren will need teaching. He intends to find someone outside the Academy who will keep the Crown at a distance.",null,"street"],
    ["crane","What the boy would defend","The Aerie maze · Wren and Warden waiting for the guardian to respond","Long before the question of grades at Mazzie’s, the two argued over the uses of magic. Pressed to name a good use, Wren immediately offered the Crane’s protection of the city.",null,"street"],
    ["yancey","A way to a door","Yancey’s directions · false starts on the way to Mazzie of the Stained Bone","The first visit depends on the Rhymer’s directions. Warden has memorised them because he does not want to be seen asking the way. At the house he hopes the promised advance word has arrived.",null,"march"],
    ["mazzie","An undertaking fulfilled","Chapter 2 ¶¶53–59 · the three years of lessons","Her own measure of success begins with the original request to keep Wren from harming himself. She judges the smaller teaching commission complete before she starts to assess his potential.","master"],
  ]);
  follow("choice","Who may speak for Wren?","The veterans try to protect a child in different ways. Listen to the moments when Wren answers, asks a question or simply walks away.",[
    ["adolphus","Son in danger","The Earl · at the foot of the stairs before the assault on the duke’s house","Adolphus has got ready to go out and physically stops Warden at the stairs. Calling Wren his son is his reason for refusing to stay by the fire. No court or official is involved in the scene.",null,"street"],
    ["wren","A claim to adulthood","Chapter 45 · beyond the barrier at the head of the march","At Adolphus’s side the boy insists he is old enough to look after himself. Warden hits him and orders him home. Wren turns to the other guardian before withdrawing without support.",null,"march"],
    ["warden","What the injured man admits","The closing walk · the mark on Wren’s face and the burnt houses of Offbend","Warden can still see the mark as the boy slows down to walk beside him. He defends the need for speed but grants that he might have handled the rest better.",null,"march"],
    ["mazzie","A second exclusion","Chapter 2 ¶¶42–48 · the walk home","This time the person backing the guardian’s decision is his teacher. Wren points out the broken promise of an escort. The two adults send him off before beginning a discussion that may decide his future.","ahead"],
    ["yancey","Trusted with a secret","Chapter 2 ¶¶68–74 · the few people who know","Warden puts the Rhymer among about half a dozen people who know what the boy can do. Trust in him has made one discreet arrangement possible. Nothing in the exchange guarantees a second introduction.","rhymer"],
  ]);
  follow("debts","Lessons no one asked for","Two former pupils think about the people who trained them. Their teachers offer different answers to the question of when a skill stops being useful.",[
    ["crane","What Warden remembers","Chapter 2 ¶60 · the boundary between apprentice and initiate","The Crane left Warden scraps of information about magical grades. His difficulty remembering them is especially evident in front of a teacher who questions their very usefulness.","master"],
    ["warden","A different hierarchy","Chapter 3 ¶¶30–34 · from carrying the purse to making the lift","In his own first profession Warden has no trouble distinguishing the grades. He gives both the usual period of service at each stage and his own much quicker ascent to point.","point"],
    ["professor","The last lesson","Chapter 3 ¶¶42–48 · a teacher’s fate","The man who trained so many able pupils can now live partly on their gifts. Warden thinks they have a final chance to learn from him by noticing what happened when he stayed in the trade too long.","dagger"],
    ["adolphus","What two veterans know","Chapter 4 ¶¶54–62 · the business of remorse","Asked to account for the worst thing he has done, Adolphus tries a practical intervention at the tap first. Only when Warden suggests his friend has little to regret does he bring up what both learned to do in the war.","trenches"],
  ]);
  follow("evidence","Which child spoke?","Start with the person Warden could no longer question. Follow the surviving voices back to a child who has already left, then to two veterans disputing how to read the news.",[
    ["gertrude","The last ordinary question","Chapter 1 ¶¶34 and 47 · a woman remembered twice","Warden has met her only once or twice. Her last words about a meal come to the reader through the person responsible for her death. The account offers no direct view of their earlier conversation.","sarah"],
    ["reinhardt","What he does remember","Chapter 1 ¶¶45–51 · celery, the knife and a daughter","The husband remembers the sequence leading up to the violence and says his daughter saw what he did. His further belief about what might have happened to her if she had stayed is a fear about an unrealised event.","sarah"],
    ["sarah","Named in the room","Chapter 1 ¶¶24–26 and 49 · two places","The guard reports a daughter at the station. Her father names Sarah. Those facts allow the two reports to be read together while preserving a distinction between what she saw and what each man says she saw.","guard"],
    ["haimlin","The waiting officer","Chapter 1 ¶¶54–62 · outside the bedroom","When Warden comes out the lieutenant has barely moved and the rest of the guard are reluctant to enter. His position limits what he can tell a publican about the search of the bedroom.","tin"],
    ["adolphus","What reaches the bar","Chapter 4 ¶¶31–40 · the guard’s word","The publican cites the guard. By then the account is secure about the weapon in the man’s hand. Warden has been asking why he used it. The version in circulation cannot answer that question.","fault"],
  ]);
}

function afterCard(view,edition,id,name,where,note,box,title,text,tint,size=23) {
  return {...card(box,title,text,size,tint,"page"),id,name,books:[view.title],...scene(view,edition,where,note)};
}
function gaps(view) {
  // The middle column ends in a question. Only the lower strip goes on
  // to the first examination and the two different kinds of police work.
  view.books[0].limits+=" "+unlinked+" The lower strip takes up the opening of chapter 2. The chapter division also appears in the preview of The Straight Razor Cure following Tomorrow, the Killing.";
  const g=view.geography;
  g.spec.pop();
  g.spec.push(words(700,803,"Three days later, still a question.",26,"ink","caption"),
    afterCard(view,"street","rats","Death and arrival","Chapter 2 · the first examination after the meal goes down the grate",
      "The child’s body is cold. The local rats have left it alone. Warden thinks she died some time ago but was brought here recently. Neither observation locates the killing.",
      [61,853,282,72],"2 · The body","Two different intervals","red"),
    afterCard(view,"street","awning","The messenger with the copper","Chapter 2 · return to the main street and the first child under the awning",
      "On coming back to the main street Warden sends a boy to find a guardsman. He gives the boy a copper. This is the start of the official response to the discovery.",
      [390,853,283,72],"The first boy","A copper for the errand","teal"),
    afterCard(view,"street","satchel","The messenger with the bag","Chapter 2 · the second boy and the instructions about the Staggering Earl",
      "Warden expects the investigation to involve an agent. He entrusts his stock to the other boy and authorises a payment of one argent at the bar. Only the destination of this errand is specified.",
      [719,853,283,72],"The second boy","A bag for the Earl","teal"),
    afterCard(view,"street","agents","An entrance investigated","Chapter 2 · Crispin questions Warden beside a wooden door halfway down the alley",
      "A door opens on to an abandoned building. Crispin considers it as a possible way in. Warden suggests a concealed load on a quiet street. Neither man has seen the child arrive.",
      [1047,853,292,72],"A door halfway","A possible entrance","gold"),
    {mark:"link",from:"rats",to:"awning",tint:"ink",weight:2,arrow:"end",id:"call",books:[view.title],
      name:"Sending for help",...scene(view,"street","Chapter 2 · leaving the shortcut for help","Warden’s first decision is to get a guard. He returns to the main street.")},
    {mark:"link",from:"awning",to:"satchel",tint:"ink",weight:2,arrow:"end",id:"stock",books:[view.title],
      name:"One boy at a time",...scene(view,"street","Chapter 2 · the second errand under the awning","He waits until the first boy has rounded the corner before approaching the second about his stock.")},
    {mark:"link",from:"satchel",to:"agents",tint:"ink",weight:2,arrow:"end",id:"perimeter",books:[view.title],
      name:"The investigation begins",...scene(view,"street","Chapter 2 · Wendell’s order and the cordon","Wendell sends for two agents. The perimeter at the alley mouth follows the return of the guard.")});
}
function portrait(view) {
  const g=view.geography;
  view.books[0].limits+=" The lower row tests the portrait against the encounter at the bar in chapter 6. "+unlinked;
  g.spec.pop();
  g.spec.push(
    afterCard(view,"march","hair","What the painter got right","Chapter 6 · the miniature recalled while the visitor waits at the counter",
      "The colour of the hair is every bit as striking in person. It stands out against blue eyes. For all the painter’s liberties, those colours give Warden a way of recognising the visitor.",
      [60,850,374,76],"6 · At the Earl","The same hair and eyes","gold"),
    afterCard(view,"march","angles","What the painter softened","Chapter 6 · a comparison made while rolling tobacco",
      "The person in front of Warden has a sharper, more angular face than the image he took away from the study. He reads her determination in the difference and opens by comparing her to her brother.",
      [509,850,382,76],"The sharper face","A likeness questioned","blue"),
    afterCard(view,"march","stay","A message for Edwin","Chapter 6 · Rhaine’s answer before she pulls away and leaves",
      "The order of business changes. Rhaine insists she will stay to see justice done for Roland. She asks Warden to carry her answer back to her father.",
      [969,850,374,76],"Rhaine’s reply","She means to stay","red"));
}
function detail(view,id,edition,cue,text,link) {
  const route=view.books[0].routes.find(r=>r.visits.some(v=>v.id===id));
  const v=route.visits.find(v=>v.id===id);
  const ref=reference(view,edition,cue);
  v.note+=" "+text;
  v.refs.push(ref);
  if(!route.refs.includes(ref)) route.refs.push(ref);
  if(link) v.links=[...(v.links||[]),target(...link)];
}
function district(view) {
  const b=view.books[0];
  const places=view.places.settlements;
  places["Under the awning"]={...spot([409,791],15,64),minZoom:2.6,major:false};
  places["Abandoned building"]={...spot([737,705],0,-28),minZoom:2.6,major:false};
  Object.assign(view.places.titles,{"Chapter 2 · Two errands":[439,675,0,16,"region"]});
  view.scene=group(view.scene,
    shape(box(377,791,58,12),"foundation",slate),
    shape([[373,770],[413,749],[444,761],[407,778]],"roof",pine),
    line([[379,770],[379,794]],2,"deck"),line([[433,766],[433,793]],2,"deck"),
    man(395,794,{scale:1.65}),man(420,794,{scale:1.5,tint:rust}),
    shape(box(720,669,34,35),"roof",timber),
    line([[737,670],[737,704]],2),shape(ring(746,692,2),"metal",gold));
  const visits=[
    ["examine","Shortcut","Before touching anything","First paragraph after the grate","The child is cold and the rats have not touched her. Warden reads these as signs that death and arrival in the alley may be some way apart in time.","odour"],
    ["out","Alley mouth","Back to the street","After the chemical smell","The smell catches in his throat as he draws away. To summon help he retraces his steps to the main street. The drawing uses the same turn as the approach.","odour"],
    ["boys","Under the awning","Two errands","Two children on the main street","Warden hands one boy a copper to find a guard. The other one gets the bag and instructions to deliver it to the Earl. A payment from Adolphus awaits him there.","boys"],
    ["wait","Shortcut","Back alone","The wait for Wendell","He returns to the child, lights a cigarette and waits for the guard. Wendell sends his younger companion to call for two agents.","agents"],
    ["entry","Alley mouth","The agents arrive","Wendell stands to attention","Crispin wants to know how long ago the discovery was made. Warden gives him forty minutes and distinguishes that interval from the time the child had already spent here.","agents"],
    ["door","Abandoned building","Another way in?","Crispin’s hand against the wood","Crispin tests a possibility at a door halfway down the alley. His former colleague thinks a small crate or cask could have been carried in from the street at dusk.","agents"],
  ].map(([id,place,label,cue,text,event])=>({id:"alarm/"+id,place,label,...scene(view,"street","Chapter 2 · "+cue,text),
    links:[target("The investigation","-timeline?event="+event)]}));
  b.routes.push({name:"After the grate",note:"Warden goes out for help and comes back alone. The agents examine a second possible entrance. The streets the messengers use remain untraced.",
    stops:visits.map(v=>v.place),visits,refs:visits.flatMap(v=>v.refs),major:true});
  view.passages.push(
    {from:"Shortcut",to:"Alley mouth",via:[view.anchors.lane,view.anchors.turn]},
    {from:"Alley mouth",to:"Under the awning",via:[view.anchors.bend]},
    {from:"Under the awning",to:"Shortcut",via:[view.anchors.bend,view.anchors.mouth,view.anchors.turn,view.anchors.lane]},
    {from:"Alley mouth",to:"Abandoned building",via:[[683,731],[737,731]]});
  detail(view,"warden/supper","street","Next day · the west quay, Yancey’s drums and the walk to Tara’s service",
    "He finds Yancey playing at the west quay the next day.",["The later set","-timeline?event=music"]);
  detail(view,"supper/grate","street","The Earl the next afternoon · a boy applies for work and gives his name",
    "The second messenger comes back and asks for work.",["The new boy","-timeline?event=hired"]);
  openCase(view);
}
function cards(view) {
  view.books[0].limits+=" The earlier visits to Mazzie and the harbour come from an unofficial English transcription of Tomorrow, the Killing. The route after the Professor remains untraced in this section.";
  detail(view,"guardian/roads","march","A first trip to the Isthmus · memorising Yancey’s directions before calling on Mazzie",
    "On his first visit he memorised directions and still took several wrong turns.");
  detail(view,"guardian/table","fever","Chapter 2 ¶¶22–39 · the six cards from the Zealot to Dashed Hopes",
    "Mazzie asks him to stop looking at her hands. On the last card Warden can make out a figure diving from the mast.",["What the boy missed","-tin-timeline?event=lesson"]);
  detail(view,"rhymer/mazzie","fever","Chapter 2 ¶63 · the story of the teacher in Miradin and the wooden bowl",
    "She spent twenty years with a practitioner in Miradin. She remembers him calming a storm over a wooden bowl.",["The question of rank","-tin-timeline?event=master"]);
  detail(view,"guardian/street","march","Closing walk · Wren reports what he has learnt from Mazzie on the way to Offbend",
    "On an earlier walk Wren told Warden he was learning to move objects without touching them.");
  detail(view,"teacher/purse","fever","Chapter 3 ¶¶87–88 and chapter 4 ¶¶1–5 · leaving Hempden and brooding at the counter",
    "The next room the reader sees is a crowded Earl. The return takes place between the chapters.",["Back to Adolphus","-tin-timeline?event=return"]);
}
function quayside(view) {
  view.books[0].limits+=" The earlier scenes come from unlinked English transcriptions. The view stops at Geraldine’s departure. It gives no position for Uriel or McCourt.";
  detail(view,"visitor/quay","march","Last walk · the turn off Light Street and the view down towards the skiffs",
    "The boy in the second novel looked down on a storm-damaged jetty. Nothing here identifies that inlet as his landing place.");
  detail(view,"visitor/alms","march","Closing walk · Wren reports his progress with Mazzie before Offbend",
    "As a boy Wren spoke of moving things without touching them. Geraldine only sees a skilful toss.");
  detail(view,"visitor/spire","street","The Crane’s funeral · Wren at the rail above the mourners",
    "The boy watched the Crane’s funeral from a rooftop.");
  detail(view,"aftermath/ground-again","quay","Day 1 · ¶¶105–109 · the word for the guard",
    "He already knows the street word Geraldine translates for him.",["Who stays?","-return-timeline?event=guard"]);
}

// Leave the opening walk and its chapter 1 insets together. The streets
// between later episodes are partly known, so give each sequence its own
// section. Keep anchor identity when moving passages and their destinations.
function openCase(view) {
  const {places,anchors,geography:g}=view, scale=0.7;
  const moved=new Map();
  function move(p) {
    if(!moved.has(p)) moved.set(p,p.slice(0,2).map((v,i)=>K.round(v*scale+(i?10:14))));
    return moved.get(p);
  }
  view.scene=K.place(view.scene,14,10,{scale});
  for(const k in anchors) anchors[k]=move(anchors[k]);
  for(const p of Object.values(places.settlements)) {
    p.at=move(p.at);
    p.offset=p.offset.map(v=>K.round(v*scale));
  }
  for(const leg of view.passages) if(leg.via) leg.via=leg.via.map(move);
  for(const k in places.titles) {
    const t=places.titles[k];
    places.titles[k]=[...move(t),t[2],Math.max(13,Math.round(t[3]*scale)),t[4]];
  }
  for(const k in places.details) {
    const t=places.details[k];
    places.details[k]=[...move(t),...t.slice(2)];
  }
  for(const k in places.regions) {
    const [x,y,w,h]=places.regions[k];
    places.regions[k]=[...move([x,y]),K.round(scale*w),K.round(scale*h)];
  }
  g.panels.y=[347,674];
  g.cartouche=[454,72];
  g.compass=[701,128];
  places.settlements["Warden’s room"].offset=[-62,-105];
  places.titles["Early evening"][0]=133;
  places.titles["Chapter 2 · Two errands"][0]=299;
  places.titles["Chapter 2 · Two errands"][1]=477;
  view.name="From the Earl to the Aerie";
  view.note=novel.question+" The two open arrows on the left mark plans. The canal appears only in Mac’s report. Read down the right for the visit to Yancey next day and the factory pursuit. Read across the foot of the sheet for the other children, the duke, the two studies and the walk home. Red paths trace movement within a scene. Breaks separate distant scenes.";
  view.books[0].limits=novel.limits+" "+unlinked+" After chapter 2 the transcription loses the chapter numbers. The sections give episodes in reading order, each with its own scale. The compass applies to the opening walk. The insets above the shortcut show a district and a reported search. The afternoon errands have no named streets. The turns, clothing, architecture, positions of people and grate, and the maze plan are illustrative. The Aerie appears twice, with different rooms shown each time. The intervening streets and Wren’s route out of the tower remain unknown.";
  const {chair}=require("../kit/figures");
  const slab=(x,y,w)=>shape(box(x,y,w,6),"foundation",slate);
  const block=(x,y,w,h,tint)=>shape(box(x,y,w,h),"masonry",tint);
  const walking=(x,y)=>man(x,y,{scale:2.5,tint:rust,pose:"walk"});
  const face=(x,y,scale=2.4)=>man(x,y,{scale,flip:true});
  const path=(...p)=>onFoot(p,4);
  const rail=(x,y,w)=>group(line([[x,y-21],[x+w,y-21]],2),times(5,i=>line([[x+w*i/4,y],[x+w*i/4,y-21]],1)));
  // The west quay and the square where Tara’s service takes place.
  const quay=group(
    frame(994,36,1170,332,slate),slab(1009,280,143),slab(1009,129,143),
    times(3,i=>line(smooth([[1016,294+6*i],[1026,290+6*i],[1045,295+6*i],[1060,292+6*i],[1077,295+6*i]],3),1.4)),
    walking(1035,280),man(1107,280,{scale:2.6,tint:pine,pose:"reach",flip:true}),
    [1074,1090,1106].map((x,i)=>group(block(x-6,259+i*3,12,21-i*3,timber),shape(ring(x,259+i*3,7,3),"interior","#f2e2ba"))),
    [1019,1035,1050].map(x=>face(x,129,2.1)),
    block(1066,119,31,10,slate),man(1082,119,{dress:"gown",tint:gold,pose:"reach",scale:2.6}),
    crate(1130,129,{scale:2.8}),crate(1130,106,{scale:2.5}),
    line([[1052,210],[1061,195],[1070,210]],2,"deck"),
    path([1082,280],[1061,280],[1061,174],[1045,174],[1045,129],[1131,129]));
  // The first ascent and the white walls that preceded it. Show a section
  // through the tower above the separate plan of the Square of Exultation.
  const tower=group(
    frame(1181,36,1368,332,cobalt),
    block(1201,73,149,125,cobalt),block(1208,79,135,112,"#efd8ac"),
    slab(1208,133,135),slab(1201,191,149),
    K.window(1294,83,39,45,{style:"flat",tint:"#86afbf"}),man(1306,133,{scale:2.7,dress:"gown",tint:cobalt}),
    K.stairs(1213,191,48,53,8),K.door(1266,151,20,40,{style:"flat",tint:"#9fb1ad"}),
    man(1297,191,{scale:2.5,dress:"gown",tint:rust}),[1315,1328].map(x=>group(
      block(x-5,181,10,9,timber),line([[x,181],[x,158]],1),
      shape(ring(x,158,6,8),"interior",pine),shape(ring(x,150,4,4),"interior",gold))),
    path([1307,133],[1263,133],[1213,191],[1299,191]),
    [[1201,298,113,5],[1201,275,53,5],[1201,242,5,35],[1221,218,127,5],
      [1343,220,5,83],[1314,241,5,30],[1235,240,52,5],[1284,241,5,33]].map(v=>block(...v,"#fff2d3")),
    K.door(1323,228,16,22,{style:"flat",tint:cobalt}),
    path([1197,287],[1269,287],[1269,259],[1220,259],[1220,231],[1302,231],[1302,286],[1331,286],[1331,251]));
  const pursuit=group(
    frame(994,362,1368,505,rust),slab(1009,427,190),slab(1033,474,160),
    K.door(1014,395,22,32),K.arch(1078,390,38,37,{tint:slate}),
    [1142,1176].map(x=>group(block(x-11,408,22,19,slate),shape(ring(x,408,12,4),"metal",gold),
      line(smooth([[x,403],[x-4,396],[x+4,391]],3),1.1))),
    barrel(1121,427,{scale:2}),table(1086,474,{scale:2.1}),face(1047,474,2.1),K.door(1167,443,17,31,{open:true}),
    line([[1216,447],[1253,447],[1253,399],[1345,399],[1345,453],[1298,453],[1298,484],[1216,484]],6,"deck"),
    path([1036,427],[1197,427],[1197,437],[1025,437],[1025,474],[1276,474],[1276,421],[1327,421]));
  const official=group(
    frame(994,516,1170,656,slate),block(1011,551,140,83,"#343934"),
    times(2,j=>times(6,i=>K.window(1018+i*22,556+j*23,13,16,{style:"flat",tint:"#a6b6ae"}))),
    K.door(1020,601,23,33,{open:true}),block(1065,602,77,31,"#e4d1aa"),
    chair(1077,633,{scale:1.6}),table(1100,633,{scale:1.6}),face(1127,633,1.9),
    path([1031,633],[1100,633]),
    frame(1181,516,1368,656,gold),slab(1196,632,156),
    K.door(1202,580,27,52,{style:"flat"}),face(1200,632,1.7),
    times(3,i=>block(1247,564+i*15,89,13,timber)),
    times(4,i=>crate(1259+i*22,579,{scale:1.65})),
    table(1298,632,{scale:2.4,w:24}),shape([[1265,614],[1274,605],[1297,607],[1304,603],[1316,605],[1327,614]],"interior","#fff4df"),
    face(1340,632,2.7),path([1216,632],[1296,632]));
  const bridge=group(
    frame(34,692,332,925,slate),slab(51,781,119),slab(187,781,121),
    K.door(54,741,24,40),times(5,i=>man(94+i*15,781,{scale:1.6+i*0.09,dress:"gown",tint:[gold,pine,rust,slate,cobalt][i]})),
    rail(189,781,114),face(276,781,2.6),walking(222,781),
    K.arcade(55,854,251,37,3,{tint:"#aa805a",open:"#d8b987"}),
    line([[55,850],[306,850]],3,"deck"),
    walking(78,850),shape([[112,847],[121,831],[149,843],[173,839],[178,847]],"interior",slate),
    shape([[127,832],[141,825],[152,828],[148,833],[152,837],[138,840]],"interior","#fff4df"));
  const mansion=group(
    frame(345,692,655,925,rust),
    K.door(365,785,25,55,{style:"flat"}),slab(359,840,101),walking(402,840),face(443,840),
    line([[470,738],[470,885]],1),block(488,742,147,129,"#956549"),
    block(495,750,133,115,"#efd8ac"),slab(495,800,133),slab(486,865,151),
    K.window(582,756,33,39,{style:"flat",tint:"#a4b6b0"}),table(585,800,{scale:2}),face(602,800),
    K.stairs(501,865,51,59,9),K.door(488,828,20,37,{style:"flat",open:true}),
    man(584,865,{scale:3.4,pose:"point",tint:"#d4f3f0",dress:"gown"}),face(615,865,2.3),
    path([498,865],[555,800],[587,800]));
  const studies=group(
    frame(669,692,984,925,cobalt),block(688,739,277,150,cobalt),
    block(697,748,259,131,"#f2dfb9"),slab(696,803,261),slab(687,879,278),
    K.stairs(709,879,63,70,9),table(835,803,{scale:2.6}),
    chair(897,803,{scale:3.5}),shape(box(826,781,24,4),"interior","#fff3de"),
    K.window(923,758,19,38,{style:"flat",tint:"#8cb1bd"}),
    K.door(790,833,27,46,{style:"flat",open:true}),
    man(849,879,{scale:2.6,dress:"gown",tint:rust}),face(877,879,2.7),chair(925,879,{scale:2.6}),face(914,879,1.9),
    path([892,803],[772,803],[709,879],[915,879]));
  const end=group(
    frame(998,692,1368,925,gold),rail(1023,803,316),slab(1018,803,328),
    walking(1060,803),face(1118,803,3.2),man(1283,803,{scale:2.1,tint:rust}),face(1315,803,3.1),
    K.stairs(1040,880,66,71,9),slab(1031,880,65),slab(1123,880,216),line([[1097,889],[1109,868]],2),line([[1109,889],[1121,868]],2),table(1155,880,{scale:2.1}),face(1179,880,2.7),
    table(1283,880,{scale:2.9}),man(1226,880,{pose:"carry",scale:3.4}),
    block(1286,845,13,13,"#523021"),block(1286,843,13,4,"#fff2da"),
    path([1283,803],[1105,803],[1040,880]),path([1140,880],[1283,880]));
  view.scene=group(view.scene,quay,tower,pursuit,official,bridge,mansion,studies,end);
  Object.assign(places.regions,{
    "Two squares":panel(990,28,1380,338),"The suspect":panel(990,358,1380,509),
    "The agents and the scryer":panel(990,514,1380,659),"A warning and a crossing":panel(25,688,336,935),
    "Two dukes":panel(341,689,661,935),"The last ascent":panel(665,688,988,935),
    "What remains":panel(991,688,1380,935),
  });
  Object.assign(places.titles,{
    "Benevolence":[1103,158,0,16,"plain"],"North":[1113,206,0,16,"plain"],
    "Tara’s service":[1083,66,0,17,"region"],"West quay":[1114,311,0,18,"plain"],
    "The Aerie":[1276,61,0,17,"region"],"Exultation":[1276,320,0,17,"plain"],
    "The Kirentown pursuit":[1182,385,0,16,"region"],"Glue works":[1062,495,0,14,"plain"],
    "Dead end":[1327,475,0,14,"plain"],"Black House":[1082,541,0,17,"region"],"The Box":[1274,541,0,17,"region"],
    "Meskie’s home":[110,729,0,16,"plain"],"Yancey’s roof":[248,729,0,16,"plain"],
    "Herm’s Bridge":[182,914,0,17,"region"],"Two estates":[504,724,0,18,"region"],
    "Illador":[409,902,0,18,"plain"],"Beaconfield":[563,902,0,18,"plain"],
    "The two studies":[825,722,0,18,"region"],"The Crane":[757,774,0,16,"plain"],
    "Celia":[834,914,0,17,"plain"],"The funeral":[1178,727,0,18,"region"],
    "On Mac’s roof":[1190,760,0,18,"plain"],"The last drink at the Earl":[1199,910,0,18,"plain"],
  });
  episodeTours(view);
}

function episodeTours(view) {
  const b=view.books[0], places=view.places.settlements;
  const points={
    earl:"Staggering Earl",room:"Warden’s room",steps:"Stairs",bar:"Adolphus",
    quay:["West quay",1082,280],dais:["Square of Benevolence",1045,129],crates:["Packing crates",1131,129],
    maze:["Square of Exultation",1197,287],door:["Aerie entrance",1331,251],
    window:["The Crane’s window",1307,133],plants:["Conservatory",1299,191],stairs:["Top landing",1213,191],
    shop:["Shop in Kirentown",1036,427],factory:["Glue factory",1098,427],yard:["Vats",1176,427],
    watch:["Opposite the factory",1121,427],drink:["Drinking house",1086,474],back:["Back exit",1175,474],
    turn:["Intersection",1226,474],blind:["Kiren dead end",1327,421],
    police:["Black House",1031,633],table:["Holding room",1100,633],box:["The Box",1216,632],
    slab:["Marieke’s slab",1296,632],scryer:["Marieke’s desk",1339,632],
    family:["Meskie’s daughters",125,781],kitchen:["Meskie’s kitchen",66,781],
    roof:["Yancey’s roof",249,781],bridge:["Herm’s Bridge",132,849],
    illador:["Servants’ entrance",378,840],guests:["Illador’s drawing room",443,840],
    party:["Midwinter hall",584,865],lock:["Beaconfield’s back door",498,865],desk:["Beaconfield’s study",587,800],
    crane:["The Crane’s study",892,803],threshold:["Open study door",802,879],
    chair:["Wren’s chair",915,879],flight:["Aerie stairwell",709,879],
    funeral:["Mac’s rooftop",1118,803],rail:["At the railing",1283,803],down:["Foot of Mac’s stairs",1040,880],
    home:["Bar before dinner",1140,880],stout:["Back table",1283,880],
  };
  const name=k=>typeof points[k]==="string"?points[k]:points[k][0];
  for(const entry of Object.values(points)) {
    if(typeof entry==="string") continue;
    const [place,x,y]=entry;
    places[place]={at:[x,y],kind:"illustrated",offset:[0,-17],minZoom:2.6};
  }
  // A string marks a jump with no drawn road. The other entries give bends
  // within one scene, in the direction of the selected reading.
  function route(key,title,note,rows) {
    const seen=new Set();
    const visits=rows.map(([k,label,cue,text,event,leg],i)=>{
      if(i) {
        const from=name(rows[i-1][0]),to=name(k);
        const old=view.passages.find(p=>p.from===from&&p.to===to||!p.directed&&p.from===to&&p.to===from);
        if(!old) {
          if(!leg) throw Error("Missing passage from "+from+" to "+to);
          view.passages.push(typeof leg==="string"?{from,to,directed:true,break:leg}:{from,to,via:leg});
        }
      }
      const id=key+"/"+k+(seen.has(k)?"-again":"");
      seen.add(k);
      return {id,place:name(k),label,...scene(view,"street",cue,text),
        links:event?[target(label,"-timeline?event="+event)]:undefined};
    });
    b.routes.push({name:title,note,major:true,visits,stops:visits.map(v=>v.place),
      refs:[...new Set(visits.flatMap(v=>v.refs))]});
  }
  route("squares","Yancey and the two squares","The missed engagement takes Warden to the west quay the next day. One square holds Tara’s mourners. The other leads into the heart of the Crane’s household.",[
    ["earl","Six blocks of experience","Late breakfast · the boy by the bar, the fruit and his change","The messenger from the shortcut wants steady work. His delivery to the Earl covered six blocks. A fresh errand for fruit gives Warden a chance to see if the boy brings back the change.","hired"],
    ["quay","A chance to catch up","The docks · Yancey’s last verse and the cotton sacks for his drums","Warden packs the smallest drum with a delivery. The next address Yancey supplies is the Duke of Illador’s estate. He leaves first to get a good view of the service.","music",
      "The performance near the Old City was yesterday’s plan. The next meeting takes place off the west quay. The account gives no route between the venues."],
    ["dais","From a deserted waterfront","After the drums · troop ships remembered before the walk north","The docks have emptied. Warden remembers setting off for Gallia with thousands of recruits. Left alone by the water, he changes his mind and starts north towards the church.","mourners",[[1061,280],[1061,174],[1045,174]]],
    ["crates","A poor seat","Square of Benevolence · arrival after the start of the service","The crowd obscures the dais. Warden goes round the edge and sits on crates in a side alley. The distance costs him the words of the speech. Wind carries them away even for those nearer the front.","mourners",[[1098,129]]],
    ["maze","Remembering the turns","After the crowd disperses · first arch of the Square of Exultation","The courtyard of the Aerie replaced a block of tenements after the plague. Its white walls are low enough to jump. Warden remembers the turns from playing here as a boy.","heir",
      "The account moves from one square to another after the crowd disperses. It does not place the Aerie alongside the church."],
    ["door","Two knocks","Aerie · the last turn and the white stone gargoyle","The maze leads to a door barely outlined on a blue wall. Warden delays under the gaze of a stone guardian before knocking twice on the frame.","heir",
      [[1269,287],[1269,259],[1220,259],[1220,231],[1302,231],[1302,286],[1331,286]]],
    ["window","Above the harbour","Aerie · circular stairs, a pause halfway and the great window","Evenly spaced lights mark the climb. The Crane stands in the living room at the top, looking southeast over the harbour. Here Warden can finally ask about Tara.","heir",
      "The ground plan ends at the door. A circular stair leads to the living room. The upper drawing leaves out the intervening floors."],
    ["plants","One level down","Aerie · clouded glass door on the way down and the flowering plants","The Crane asks him to see Celia before going. She works among plants from all over the Thirteen Lands. They talk about what it would take for her to carry on the Master’s work.","heir",[[1263,133],[1213,191]]],
  ]);
  route("scent","A scent on the wind","A boy accompanies Warden to the factory. A solitary watch and a chase take him through a second blind alley. This time Crispin escorts him to Black House.",[
    ["shop","An unpromising interview","Kirentown · the shopkeeper’s account of her two workers","Both women have been present throughout the relevant days. Warden is considering a return to the Earl when he catches a scent on the changing wind. Wren notices his reaction.","pursuit"],
    ["factory","Against the breeze","Kirentown · two blocks against the wind and the stone gatehouse","The smell strengthens over two blocks. Wren is still just behind as Warden enters a large glue factory. The smell alone cannot identify the person he seeks.","pursuit",[[1066,427]]],
    ["yard","What the manager knows","Glue factory · the boiling vats and a coin on the manager’s table","A false credential gains a hearing. Payment gets a gesture towards a particular worker in the yard. Warden wants to know who missed work in the last three days.","pursuit",[[1135,427]]],
    ["watch","Waiting for the bell","Opposite the factory · Wren dismissed before the vigil on a barrel","He orders the boy away and finds a seat in an alley facing the entrance. The end of the shift gives him cover in a crowd of workers. His quarry is tall enough to stand out.","pursuit",[[1154,427]]],
    ["drink","A table against the wall","After the bell · workers heading south and long rows of tables","The men head south to a drinking house. Warden waits outside before following them in. The man he wants sits apart. Warden gets close enough to speak to him by pretending to be drunk.","pursuit",[[1197,427],[1197,437],[1025,437],[1025,474]]],
    ["back","Watching through the glass","Drinking house · the broad windows and the other exit","Still lying on the table, Warden watches the man flee. Only once he has gone from sight does Warden slip out the back.","pursuit",[[1129,474]]],
    ["turn","The interception","Kirentown · where the side street meets the main thoroughfare","He runs hard to reach the intersection first. The man rounds the corner looking back. Warden has time to lean against a wall as if he had no connection with the disturbance.","pursuit",[[1208,474]]],
    ["blind","A way in but none out","Kirentown · the last turn within the block and the attack","A few blocks later the man turns into a passage that ends inside the block. Warden slows, thinking he has all the time he needs. The attack he survives leaves the other man dead.","pursuit",[[1276,474],[1276,421]]],
    ["police","Out past the cordon","After the attack · Crispin’s Eye, the main street and two flanking guards","Crispin gets them past the crowd but must rest once out of sight. Their destination is a dark three-storey building on the boundary between the Old City and Wormington’s Shingle.","pursuit",
      "The agents take him back out of the alley and across half the city. The intersections between the cordon and Black House are unrecorded."],
    ["table","A door they pass","Black House · an unmarked door before the main hallway","Warden recognises the way down to the interrogation rooms. Guiscard takes him past it to a stone room with three chairs and a cheap table. Crispin comes back alone to question him.","pursuit",[[1062,633]]],
  ]);
  route("traces","The other two children","Wren waits outside two different doors. Marieke examines Caristiona and later Avraham. Between those visits Warden speaks with a mother, warns a friend and misses an appointment with Crispin.",[
    ["stairs","Leaving together","Aerie · Celia bends to speak to Wren before he leaves with Warden","The Crane has been talking to Wren. Celia says goodbye at the stairs. Walking away from the tower Wren tells Warden how much he liked it.","girl"],
    ["box","A warehouse","After the Aerie · the walk north and Guiscard’s cigarette","An hour or so later Guiscard is waiting at an inconspicuous warehouse a few blocks from Black House. A passerby would have difficulty guessing the place houses scryers.","girl",
      "The walk begins north from the Aerie. The hour before the meeting supplies no intermediate streets or exact distance."],
    ["slab","The second girl","The Box · dank hallway, catalogued boxes and Caristiona Ogilvy","Guiscard leads Warden to the woman at the table. Marieke can name the girl but cannot find her aura. The rash she shows Warden in private gives him another reason to worry.","rash",[[1255,632]]],
    ["family","Outside a quiet house","Avraham’s disappearance · five girls waiting together at Meskie’s","No mourners have gathered yet. The eldest daughter directs Warden to the kitchen. He leaves Wren outside with the five girls.","avraham",
      "News of another missing child comes later. The visit to his mother has no direct geographical connection with the Box."],
    ["kitchen","A mother remembers","Meskie’s kitchen · the question of what Avraham knew about his father","Avraham somehow knew things his mother had never told him. Warden does not promise that he can bring the boy back. Outside, Wren’s apology makes the youngest sister cry.","avraham",[[97,781]]],
    ["earl","Home in silence","After the visit to Meskie · parting from Wren on the way to Yancey","The boy goes back to the Earl with Warden. Warden leaves him there and goes on alone. He has realised that his connection to Yancey might put the musician in danger.","avraham",
      "The two walk back together. The account records the silence between them but gives no street names."],
    ["roof","An unwelcome request","At Ma Dukes’s · upstairs to the Rhymer at the rail","Warden urges Yancey to stay out of sight and stop performing. He also wants an introduction to Mairi. He goes down and leaves by the front without seeing Ma Dukes again.","eye",
      "Yancey’s home is a different stop from the quay where he played. Its location relative to the Earl is unspecified."],
    ["room","Keeping Wren away","The Earl · sleep before the evening appointment","He catches up on sleep and sets out around six. A made-up errand keeps Wren from following. He expects his old partner to have information worth bargaining for.","eye",
      "Warden returns to the inn for the afternoon. No path between the two houses is supplied."],
    ["bridge","A meeting missed","Herm’s Bridge · a half-hour walk and a clenched hand at the foot of the crossing","Warden finds Crispin dead on a thoroughfare. His pockets yield nothing. A torn list of practitioners from Operation Ingress lies in his fist. Brightfellow’s name sits immediately above the tear.","eye",
      "Half an hour elapses on the walk to Herm’s Bridge. No intervening landmarks or name for the water below are given."],
    ["box","The second wait","The Box · the returning visitor recognised at the entrance","On this occasion Warden leaves Wren leaning against the outside wall. The same doorkeeper recognises him and allows him to go in alone.","body",
      "The return to the Box comes later. The boy is with Warden again after the confrontation over Beaconfield. Their half-hour walk does not begin at the bridge."],
    ["scryer","A book and a shroud","The Box · Marieke at her desk and Avraham on the slab","Marieke is reading when he comes in. Beneath the shroud in the centre of the room lies Avraham. Warden thinks of how little public ceremony awaits him compared with Tara.","body",[[1290,632]]],
  ]);
  route("dukes","The two ducal households","Yancey’s invitation is to Illador’s estate. The man Warden meets there later entertains him at a party of his own. Separate the two addresses before following the attack and the escape.",[
    ["stairs","A warning at the stairs","Aerie · Celia at the landing with the Crane coughing behind her","Celia tells Warden to pay attention to the stone she has given him. He leaves believing a physical reaction will help identify the person responsible for the killings.","gem"],
    ["illador","Yancey’s directions","Kor’s Heights · from the wrought-iron gate along a brick wall","Yancey named the Duke of Illador’s estate at the quay. Warden goes round to the servants’ entrance. The guard tells him where to find the entertainer between sets.","heat",
      "Kor’s Heights lies north of downtown. No series of streets to the estate from the tower is specified."],
    ["guests","A guest of the host","Illador’s estate · Yancey leads Warden through a kitchen and introduces the Blade","A stranger delays him in the drawing room. Yancey waves him over to Beaconfield. For as long as Warden talks to this duke, the sapphire burns.","heat",[[416,840]]],
    ["party","A different host","Midwinter · the illuminated figure of Sakra and trays of vials","At Beaconfield’s own celebration a servant offers Warden the same merchandise he sold for the party. He watches for the effects of the altered dose while Kendrick tries to search the house.","midwinter",
      "These are two parties on separate occasions. The drawing places them side by side to distinguish their hosts."],
    ["earl","An empty place","Back at the Earl · Adeline asks where Wren is and reads the note","Warden supposes Wren may have followed him out of the bar. He did not see that happen. Adolphus hands Adeline the paper. For the family the immediate question is who can bring the boy back.","taken",
      "No witness here traces Wren from the Earl to his captors. The return to Adeline leaves out the intervening streets."],
    ["police","Warning the Old Man","Black House · the bowl of sweets in the office at the centre","Warden can still find his way in without a guide. He gives the Old Man a folder while withholding evidence he fears would let Black House take control of the case.","duke",
      "The route from the inn to Black House goes unrecorded. Warden’s knowledge of the interior comes from his former employment."],
    ["steps","A second volunteer","The Earl · Adolphus waiting at the foot of the stairs","An envelope has arrived from Grenwald. Warden leaves it unopened and prepares to go out. Adolphus is waiting in a coat over armour. Warden talks him into staying home.","taken",
      "Warden goes back to the Earl to prepare for the attack. The street route from Black House is omitted."],
    ["lock","The unguarded stair","Beaconfield’s mansion · lantern at the gate, perimeter and lock at the rear","After putting out the light at the gate he works his way round the perimeter. He gets in through the back door and is surprised to find nobody posted at the stairs.","duke",
      "The mansion is his destination. Its gates and doors are described on arrival, with no sequence of streets from the Earl."],
    ["desk","A long conversation","The duke’s study · wide windows and the blast from below","Beaconfield is watching the snow. Warden keeps him talking until the explosion. The duke’s last answers leave Warden with a wrecked house and no sign of Wren.","duke",[[555,800]]],
    ["room","The second list","Escape from the house · the hedge, the bar and Grenwald’s envelope on the dresser","He gets past the ruined parlour and jumps the hedge to avoid approaching lights. Back upstairs at the Earl he can finally compare the two documents. There is another name below the tear.","list",
      "The escape reaches the hedge and then the Earl. No streets between them are named. The diagram does not reuse the entry door as his exit."],
  ]);
  route("wards","Two studies and a funeral","The fuller list changes the search. Follow Warden down one flight with a boy to carry, then pick up the account again above the mourners and return to the Earl.",[
    ["room","The stone removed","Dresser at the Earl · the razor and a strip from an undershirt","The full list makes Warden reappraise the most persuasive clue he received. He cuts below the sapphire. Minutes later he is running through the district, bleeding through the bandage.","list"],
    ["crane","Six hours too late","The Crane’s study · oak chair, blade and message on the desk","He finds the Crane dead and estimates the time that has passed. The words on the desk are an apology. Warden closes his mentor’s eyes before going downstairs.","master",
      "The account jumps from the run through Low Town to the study. His later explanation concerns the use of the Crown’s Eye. He gives no second account of the maze."],
    ["threshold","The open door","Celia’s study · the argument about the lost signal from the sapphire","Celia and Brightfellow have their backs to him. They can no longer track him by the stone. Brightfellow takes this for evidence that he is dead. Celia is less certain.","found",[[772,803],[709,879]]],
    ["chair","The boy in the corner","Celia’s study · Brightfellow falls and Warden lifts Wren","The boy sits unbound, unable to act. Celia fears a summer without her master’s protection. Warden takes Wren over his shoulder while holding the pendant he has taken from her.","charm",[[860,879]]],
    ["flight","The break in the account","Aerie stairwell · the pendant, the shutters and the wall behind Celia","Warden snaps the charm and steps into the stairwell. His last glimpse is of the creature forming behind Celia. He leaves the events that follow untold.","charm",[[802,879]]],
    ["funeral","One block away","A few days later · mourning the Crane from the top of one of Mac’s houses","Mac and Warden look down at the funeral from a house about a block from the Aerie. A proposal to convert the tower into a clinic leaves the district’s future protection unresolved.","roof",
      "A gap of several days separates the stairwell and the rooftop. The account gives no route for Wren’s rescue beyond the stairwell."],
    ["rail","A child under watch","Mac’s rooftop · Wren at the rail with Adeline close by","The boy would rather be in the street. Adeline has kept him close since his return. Warden has decided to find him an independent teacher when he is older.","roof",[[1194,803]]],
    ["down","The boy runs ahead","Leaving Mac’s roof · the last exchange with Wren before he runs downstairs","Warden tells Mac he is leaving. Wren laughs at his warning and runs down the stairs. The account follows Warden’s walk home through the slush.","roof",[[1105,803]]],
    ["home","A quiet greeting","The Earl before dinner · Adeline working and Adolphus at the bar","Adeline is getting ready for the rush. Adolphus and Warden acknowledge one another without speaking. For once the publican has no speech for his partner.","home",
      "The walk from Mac’s house leaves Warden with wet feet. The text gives no street sequence and does not locate the Earl on the same block."],
    ["stout","One more","Last paragraph · Adolphus crosses to the back table","Adolphus brings a pint of stout. Warden waits for the room to fill up and finishes his drink. He calls for another.","home",[[1226,880]]],
  ]);
}

function write(dir, drawing) {
  const addenda={
    "low-town-return-timeline":returnReading,
    "low-town-timeline":streetReading,
    "low-town-locket-timeline":marchReading,
    "low-town-tin-timeline":waitsReading,
    "low-town-locket-kin":veterans,
    "low-town-tin-kin":teachers,
    "low-town":district,
    "low-town-return":quayside,
    "low-town-tin-rooms":cards,
    "low-town-alleys":gaps,
    "low-town-locket":portrait,
  };
  addenda[drawing.id]?.(drawing);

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
