// node tools/generators/war-worlds.js [data/war-worlds[-timeline|-itinerary]]
// References count from the header of Gutenberg 36 (30 March 2026).
const assert = require("node:assert/strict");
const path = require("node:path");
const { readFileSync } = require("node:fs");
const { fitProjection } = require("../fit-projection");
const { flat, shores, streams } = require("../kit/map");
const { box, group, line, ring, shape, times, sun, cloud, smooth, round } = require("../kit/shapes");
const { person, crowd, cart, tree, steamer } = require("../kit/figures");
const { bridge, house } = require("../kit/buildings");
const { writeSheet, writeJSON } = require("../kit/write");
const { compile } = require("../data");
const { renderThumbSVG, plateLimit } = require("../build");

const companion = "war-worlds", work = "the-war-of-the-worlds", title = "The War of the Worlds";
const pg = require("../../data/plates/travel.json")[work].sources[0][1];
const river = "#235972", road = "#963924", gold = "#c78942", ink = "#332e28";
const cite = (locator, note) => ({locator, note, refs:[0]});
const book = (limits, routes = [], sources = [pg]) => [{title, limits, routes, sources}];
const link = (event,label) => ({hash:"#war-worlds-timeline?event=" + event, label});
const shelter = "Book II resumes on Sunday night. The narrator and curate hide from Black Smoke until the next afternoon.";
const bridgeView = "The younger brother watches people stream over Westminster Bridge. Wells gives the crossing to the refugees and leaves the watcher’s exact position open.";
const pony = "At Chelmsford a committee takes the pony for food. In exchange it offers a share the next day. The three travellers press on hungry.";
const steamerNote = "The three board a paddle steamer. The men who send a boat for them name Ostend as their destination. The chapter ends at sea.";
const thirst = "The narrator first says he had neither food nor drink on days eleven and twelve. Two paragraphs later he remembers pumping two glasses of dirty rainwater on the twelfth day.";

// Natural Earth 1:10m v5.1.2 land and rivers_lake_centerlines, public domain.
// Store the clipped result of kit/map.trace for offline regeneration. Bounds
// are shared by both layers, reach 0.007° (land) and 0.002° (Thames).
const bounds = [-0.68,51.26,1.10,51.81];
const shore = [
  [
    [1.1,51.26], [-0.68,51.26], [-0.68,51.81], [1.1,51.81], [1.1,51.78], [1.07,51.78], [1.04,51.78],
    [1.01,51.81], [0.95,51.81], [0.89,51.78], [0.88,51.75], [0.85,51.74], [0.77,51.74], [0.7,51.72],
    [0.75,51.71], [0.76,51.69], [0.79,51.71], [0.85,51.72], [0.91,51.74], [0.95,51.73], [0.94,51.71],
    [0.95,51.68], [0.94,51.66], [0.93,51.64], [0.91,51.62], [0.95,51.62], [0.87,51.56], [0.77,51.53],
    [0.65,51.54], [0.57,51.51], [0.55,51.52], [0.46,51.51], [0.43,51.47], [0.38,51.45], [0.45,51.46],
    [0.47,51.48], [0.53,51.49], [0.69,51.48], [0.72,51.45], [0.64,51.44], [0.61,51.43], [0.57,51.42],
    [0.55,51.41], [0.59,51.39], [0.71,51.38], [0.7,51.41], [0.71,51.42], [0.73,51.42], [0.74,51.39],
    [0.76,51.36], [0.98,51.35], [1.1,51.37],
  ],
  [
    [0.91,51.41], [0.94,51.38], [0.94,51.37], [0.91,51.36], [0.79,51.37], [0.74,51.4], [0.73,51.41],
    [0.75,51.44], [0.77,51.45],
  ],
];
const thames = [
  [
    [-0.68,51.49], [-0.66,51.49], [-0.6,51.49], [-0.59,51.49], [-0.58,51.48], [-0.57,51.46], [-0.58,51.45],
    [-0.53,51.43], [-0.47,51.39], [-0.42,51.39], [-0.37,51.41], [-0.35,51.4], [-0.32,51.4], [-0.32,51.41],
    [-0.31,51.42], [-0.32,51.43], [-0.32,51.44], [-0.31,51.45], [-0.32,51.46], [-0.31,51.47], [-0.26,51.48],
    [-0.25,51.49], [-0.24,51.49], [-0.23,51.48], [-0.21,51.47], [-0.2,51.47], [-0.18,51.47], [-0.14,51.49],
    [-0.1,51.51], [-0.08,51.51], [-0.04,51.5], [-0.01,51.49], [0.02,51.5], [0.05,51.49], [0.07,51.49],
    [0.13,51.5], [0.15,51.51], [0.17,51.5], [0.19,51.48], [0.2,51.48], [0.27,51.46], [0.31,51.47],
    [0.32,51.47], [0.34,51.45], [0.36,51.45], [0.38,51.45],
  ],
];

// I.13–15. The narrator and the curate sit under the hedge at sunset.
// Only the refugees occupy the bridge. Both pictures share the same sun.
function sunday() {
  const bank = 880, deck = 823;
  return group(
    times(8, i => tree(90+51*i,bank-9,{kind:"bush",seed:21+i,h:62+13*Math.sin(2*i),tint:i%2?"#819164":"#667759"})),
    cloud(126,785,145,9), cloud(333,774,114,8),
    shape([[55,bank],[176,bank-11],[298,bank-6],[363,bank-15],[510,bank],[450,bank+9],[119,bank+9]],"interior","#ab995c"),
    person(232,bank-6,{pose:"crouch",scale:7.8,tint:"#aa7a54",hose:ink,hat:"hair"}),
    person(324,bank-5,{pose:"crouch",flip:true,scale:7.8,tint:"#e3d8bb",hose:ink,hat:"hair",hair:gold}),
    times(22,i=>line([[71+19*i,bank+3],[72+19*i,bank-5],[65+19*i,bank-13-6*Math.sin(i)]],1.2,"rail",1.4)),
    [1,-1].map(s=>line([[700+155*s,791],[700+155*s,771],[700+63*s,771]],2.2)),
    sun(700,771,29,gold),
    crowd(1116,deck-4,{w:154,n:22,scale:2.7,tint:"#716455"}),
    cart(1076,deck,{scale:3.4,draw:"horse",load:"sacks",tint:road}),
    [958,987,1009,1260,1289,1317].map((x,i)=>person(x,deck,{scale:3.4,pose:"walk",dress:i%2?"coat":"gown",tint:i%2?ink:river,hat:i%2?"brim":"bun"})),
    bridge(1120,bank,{w:457,h:52,hump:0,arches:4,tint:"#739087"}),
    times(3,i=>line(smooth(times(36,j=>[881+13.6*j,bank+1+5*i+1.7*Math.sin(j*2+i)]),8),1.4,"canal")));
}

// The book break, in its own frame. The steamer never makes a passage
// to Halliford. A pair of oblique rules divides the two chapters.
function bookBreak() {
  return group(
    shape(box(535,485,790,185),"interior","#f7eac9"),
    [-7,7].map(d=>line([[916+d,631],[945+d,526]],4)),
    steamer(730,600,{scale:1.37,tint:river,funnel:road}),
    shape(ring(727,592,16,16,20),"metal",gold),
    times(6,i=>line([[727,592],[727+16*Math.cos(i*Math.PI/3),592+16*Math.sin(i*Math.PI/3)]],1.3)),
    line([[607,605],[852,605]],2,"canal"),line([[659,610],[818,610]],1,"canal"),
    cloud(1028,604,198,23,"#585452"),
    house(1126,605,{floors:2,w:56,pitch:16,scale:1.53,tint:"#cda66a",roofTint:road,lit:false}),
    line([[1025,605],[1225,605]],2));
}

function land() {
  const pins = {...require("../../data/volume-locations.json")[work]};
  // GeoNames GB, CC BY 4.0. Localities only, including East Sheen as
  // a reference for the district Wells calls Sheen (II.1 and II.6).
  for (const [name,id,lon,lat] of [
    ["Upper Halliford",12262894,-0.43233,51.40169],
    ["Chalk Farm",6690583,-0.14987,51.54313],
    ["East Sheen",11551053,-0.26844,51.46291],
  ]) pins[name] = [lon,lat,"GeoNames (CC BY 4.0)","https://www.geonames.org/"+id+"/"];
  const sources = [pg,"https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-land/",
    "https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-rivers-lake-centerlines/"];
  const frame = flat([0,0,1400,696],bounds);
  const controls = [], anchors = {}, settlements = {}, details = [];
  const points = [
    ["Byfleet",[-20,8]],["Weybridge",[-22,3]],["Upper Halliford",[-22,-24]],
    ["Trafalgar Square",[30,-9]],["Chalk Farm",[23,3]],["Edgware",[-21,6]],
    ["Chipping Barnet",[24,-37]],["East Barnet vicinity",[23,18],1.8],
    ["Chelmsford",[0,-29]],["Tillingham",[-21,25]],
    ["Sunbury",[12,28],2.8],["Hampton Court",[24,21]],
    ["Twickenham",[-23,-7],1.6],["Richmond Bridge",[-21,-29]],
    ["East Sheen",[26,28]],
  ];
  for (const [id,offset,minZoom] of points) {
    const [lon,lat,,url] = pins[id], at = frame.at(lon,lat);
    controls.push({id,lon,lat,at});
    anchors[id] = at;
    settlements[id] = {at,offset,major:!minZoom,kind:"illustrated",minZoom};
    sources.push(url);
  }
  const fit = fitProjection({kind:"equirectangular",controls,barAtLatitude:51.5,scale:{distance:10,units:"mi"}});
  assert.ok(fit.maxResidual < 4 && !fit.inversions.length);
  function visit(id,place,label,locator,note,event,target) {
    return {id,place,label,locator,note,refs:[0,sources.indexOf(pins[place][3])],links:[link(event,target)]};
  }
  const routes = [], roads = [], passages = [];
  function journey(name,tint,time,note,visits) {
    routes.push({name,tint,time,note,major:true,visits,stops:visits.map(v=>v.place),
      refs:[...new Set([1,2,...visits.flatMap(v=>v.refs)])].sort((a,b)=>a-b)});
    for (const [i,{place:to}] of visits.entries()) {
      const [x,y] = anchors[to];
      const r = settlements[to].major ? 7 : 4;
      if (!routes.slice(0,-1).some(other=>other.stops.includes(to))) {
        details.push(shape(ring(x,y,r+2,r+2,18),"interior","#f6e8c6"),shape(ring(x,y,r,r,18),"metal",tint));
      }
      if (!i) continue;
      const from = visits[i-1].place;
      if (from==="Trafalgar Square") {
        passages.push({from,to,directed:true,break:"I.14–16. After looking for news near Victoria he returns to his rooms. The next scene here picks him up in the Monday exodus."});
        continue;
      }
      // Links between named localities are schematic. The middle of the
      // river leg follows the generalised Thames below Shepperton Lock.
      const [a,b] = anchors[from], [dx,dy] = [x-a,y-b];
      const via = from==="Chelmsford" ? [[1010,146],[1124,186]] : from==="Weybridge" ? [frame.at(-0.47,51.39),frame.at(-0.44,51.39)] :
        [[round(a+dx*.47+dy*.065),round(b+dy*.47-dx*.065)]];
      const water = from==="Weybridge";
      passages.push({from,to,directed:true,via,mode:water?"river":"land"});
      roads.push({kind:water?"sealane":"track",points:[anchors[from],...via,anchors[to]],minZoom:1});
    }
  }
  journey("The narrator",river,"I.12–15 · Sunday","He loses sight of the artilleryman at the river. Near Halliford a second companion appears.",[
    visit("river/byfleet","Byfleet","The evacuation","I.12 · 1991–2031","The narrator and the artilleryman come out of the pines near Byfleet station. People are packing and soldiers are moving them on.","river","By the Thames"),
    visit("river/weybridge","Weybridge","Into the Thames","I.12–13 · 2046–71, 2341–69","He survives in the water near Shepperton Lock. He gets into a drifting boat without oars and comes ashore as Walton Bridge comes into view.","river","Downstream"),
    visit("river/hedge","Upper Halliford","Under the hedge","I.13, I.15 · 2370–84, 2921–24, 3132–35","The curate sits with him in the meadows near Halliford. The pin marks the village where the pair later shelter. Neither the hedge nor the house can be located exactly.","bridge","His brother’s view"),
  ]);
  journey("The younger brother",road,"I.14–17 · Sunday to Wednesday","The men he questions in London bring scraps of news. The brother soon joins the flight himself. His last town here is Tillingham.",[
    visit("flight/square","Trafalgar Square","A cart from Surrey","I.14–15 · 2738–56, 2921–24","A family in a cart comes from the direction of Westminster Bridge. "+bridgeView,"bridge","Who crosses?"),
    visit("flight/cycle","Chalk Farm","The puncture","I.16 · 3241–48","The brother gets a bicycle out of a shop window on the Chalk Farm road. The front tyre is already flat.","cycle","Monday morning"),
    visit("flight/edgware","Edgware","On foot again","I.16 · 3250–78","A broken rim puts an end to the ride. He eats at an inn and takes a lane towards the east. The two women he meets farther on travel in a pony chaise.","chaise","The party forms"),
    visit("flight/crowd","Chipping Barnet","Swept through town","I.16 · 3653–62","The three struggle across the stream of fugitives. The road forks beyond the town and they make east through Hadley.","barnet","Monday’s halt"),
    visit("flight/trains","East Barnet vicinity","A night by the road","I.16–17 · 3662–75, 3750–54","They see crowded trains going north and halt nearby. On Tuesday they press east towards Colchester. Their route across the fields remains open.","watch","Whose watch?"),
    visit("flight/pony","Chelmsford","The pony taken","I.17 · 3784–95",pony,"pony","Wednesday in Essex"),
    visit("flight/sea","Tillingham","The first sea view","I.17 · 3795–3801, 3834–49","They see a multitude of ships near Tillingham. Farther on they reach the beach. "+steamerNote,"return","Turn to Book II"),
  ]);
  journey("Narrator and curate",river,"II.1 · Sunday night again","The next book begins where the first left the men in hiding. They walk east after the smoke clears.",[
    visit("house/return","Upper Halliford","The empty house","I.15, II.1 · 3131–35, 4023–30",shelter,"return","The book break"),
    visit("house/sunbury","Sunbury","A black road","II.1 · 4077–86","They leave at about five by the narrator’s reckoning. Black dust covers the bodies of people and horses along the way.","leave","Out of hiding"),
    visit("house/green","Hampton Court","A patch of green","II.1 · 4087–92","Some ground has escaped the Black Smoke. In Bushey Park deer move among the chestnuts and people hurry towards Hampton.","leave","After the smoke"),
    visit("house/bicycles","Twickenham","Three broken bicycles","II.1 · 4094–4103","No one here can give them news. Wheels have crushed three bicycles into the road.","cross","The crossing"),
    visit("house/richmond","Richmond Bridge","Red masses afloat","II.1 · 4102–10","The two men hurry across at about half past eight. The narrator sees red masses drifting downstream and has no time to identify them.","cross","The crossing"),
    visit("house/sheen","East Sheen","Another house","II.1 · 4161–99","In Sheen they find food in a white house. A cylinder falls as they eat. East Sheen marks the neighbourhood. The villa remains unplaced.","impact","The second refuge"),
  ]);
  return {
    name:"One Sunday apart", sources, anchors,
    note:"The lower pictures pair the hedge and the bridge in I.13–15. The smaller frame sets I.17 beside II.1. The brother sails on Wednesday. Turn the page and the narrator is still at Halliford on Sunday night. The pictures imagine poses, architecture and crowds. GeoNames (CC BY 4.0) supplies modern place references. Natural Earth supplies the generalised coast and Thames. The lines between towns show the order of travel.",
    geography:{chart:"land",climate:"none",panels:{y:[696]},cartouche:[197,91],compass:[1278,338],
      scale:{...fit.scale,width:round(fit.scale.width),label:"10 miles at 51.5° N"}},
    scene:group(details,bookBreak(),sunday()),
    land:{coast:[...shores(frame,shore),box(0,696,1400,264)],rivers:streams(frame,thames),roads},
    places:{settlements,titles:{
      "Essex":[805,256,0,32,"region"],"Thames":[750,393,4,22,"sea"],
      "Tuesday · Eastward":[615,105,-13,19,"warning"],
      "I.17 · Wednesday at sea":[730,644,0,22,"chamber"],
      "II.1 · Sunday night indoors":[1126,644,0,22,"chamber"],
      "The curate speaks near Halliford":[277,929,0,21,"chamber"],
      "I.15 · Sunday":[700,848,0,31,"warning"],
      "At the same hour":[700,881,0,20,"chamber"],
      "Refugees cross Westminster Bridge":[1120,929,0,21,"chamber"],
    },regions:{"The two journeys":[0,0,1400,696],"A shared hour":[0,696,1400,264]}},
    passages,books:book("The stops run from Byfleet to the house in Sheen. Upper Halliford stands for a district. The lower scenes share a time alone. The bridge belongs to the people the brother watches. The ferrying boat’s beach and the steamer’s eventual landing remain open.",routes,sources),
  };
}

function draw(suffix, build) {
  const id = companion + suffix;
  if (process.argv[2] && path.basename(process.argv[2]) !== id) return;
  const dir = process.argv[2] || path.resolve(__dirname,"../../data",id);
  const {anchors,...sheet} = build();
  const {spec} = writeSheet(dir,{id,companion,title,author:"H. G. Wells",category:"Literary & historical",sources:[pg],...sheet});
  if (anchors) {
    // writeSheet checks numeric positions before the atlas resolves names.
    const names = new Map(Object.entries(anchors).map(([id,at])=>[at,id]));
    for (const [id,spot] of Object.entries(sheet.places.settlements)) spot.at = id;
    for (const road of sheet.land.roads) road.points = road.points.map(pt=>names.get(pt) || pt);
    writeJSON(spec,{...JSON.parse(readFileSync(spec,"utf8")),anchors});
    writeJSON(path.join(dir,"places.json"),sheet.places);
    writeJSON(path.join(dir,"land.json"),sheet.land);
  }
  const [world] = compile({spec}).worlds;
  const bytes = Buffer.byteLength(renderThumbSVG(world)), limit = plateLimit(world);
  assert.ok(bytes < limit);
  console.log(id,bytes,limit);
}
draw("", land);

// The event list follows the printed chapters. The horizontal steps recover
// local sequence. The two accounts share only one pinned moment (I.15).
function timeline() {
  const books = [title], segment = "invasion";
  const voices = [
    ["narrator","Narrator","By the Thames",river,"I.10–15, II.1. He returns alone from Leatherhead. The curate joins him after the battle on the river."],
    ["brother","Brother","Out of London",road,"I.14–17. He reads about the fighting and questions the refugees. By Monday he too has fled."],
  ];
  const regions = voices.map(([id,label,sublabel,tint])=>({id,label,sublabel,tint}));
  const ribbons = voices.map(([region,label,,color,note])=>({id:"voice-"+region,region,label,color,note}));
  const event = (id,name,track,t,date,loc,note) =>
    ({id,name,track,t,date,segment,books,kind:"milestone",...cite(loc,note)});
  const events = [
    event("part","Leatherhead","narrator",2,"Saturday night","I.10 · 1440–60",
      "He gets to Leatherhead about nine. The horse rests an hour while he eats with his cousins. He leaves his wife with them and drives back alone."),
    event("river","Into the Thames","narrator",3,"Sunday","I.12–13 · 2069–72, 2278–88, 2341–69",
      "At the meeting of the Wey and Thames the narrator takes refuge in the water. He escapes downstream in a boat and lands on the Middlesex bank."),
    event("hedge","Under the hedge","narrator",5,"Sunday evening","I.13, I.15 · 2370–84, 2921–24",
      "He asks for water. The curate says he has been asking for an hour. In I.15 the narrator tells us what his brother was watching while they spoke."),
    event("news","Morning papers","brother",1,"Saturday morning","I.14 · 2519–33",
      "In London the younger brother first learns of the landing on Saturday morning. His story begins a day earlier than the conversation under the hedge."),
    event("bridge","Westminster Bridge","brother",5,"Sunday evening","I.14–15 · 2738–56, 2921–24",bridgeView),
    event("cycle","A broken wheel","brother",8,"Monday morning","I.16 · 3241–58",
      "The tyre is punctured before he can ride away. Near Edgware even the rim gives out and he has to walk."),
    event("chaise","The pony chaise","brother",9,"Monday","I.16 · 3272–89, 3378–85",
      "The brother intervenes in a struggle on a lane towards High Barnet. The two women in the chaise become his travelling companions."),
    event("barnet","A roadside halt","brother",10,"Monday afternoon","I.16 · 3654–78",
      "Crowds force all three through Chipping Barnet. After seeing two trains go north near East Barnet they stop for the afternoon."),
    event("watch","Miss Elphinstone","brother",14,"Tuesday night","I.17 · 3751–59, 3777–85",
      "The party presses east. Miss Elphinstone takes a turn keeping watch. She sees the seventh falling star."),
    event("pony","Chelmsford","brother",15,"Wednesday","I.17 · 3784–95",pony),
    event("sail","Off the coast","brother",17,"Wednesday at sea","I.17 · 3834–49, 3991–4010",steamerNote),
    event("return","Halliford again","narrator",6,"Sunday night","I.15, II.1 · 3131–35, 4023–30",shelter),
    event("leave","Out of hiding","narrator",11,"Next afternoon","II.1 · 4053–83",
      "Steam clears the Black Smoke. The narrator puts their departure for Sunbury at about five. The curate comes too."),
    event("cross","Richmond Bridge","narrator",12,"That evening","II.1 · 4102–10",
      "The narrator and the curate cross at about half past eight. The younger brother’s account gave a different bridge to other travellers."),
    event("impact","A second house","narrator",13,"Near midnight","II.1 · 4161–99",
      "The two men eat in the dark in Sheen. A green glare fills the kitchen and masonry falls about them. Their confinement here has its own count of days."),
  ].map((e,i)=>({...e,readingOrder:i+1,name:(i+1)+" · "+e.name,major:["hedge","bridge","return","sail"].includes(e.id)}));
  const sessions = events.map(({id,name,track,t})=>({id:"at-"+id,eventId:id,name,region:track,
    members:["voice-"+track],segment,t0:t,t1:t,books}));
  const routes = ribbons.map(({label:name,region,note,color:tint})=>({name,tint,note,major:true,refs:[0],
    stops:events.filter(e=>e.track===region).map(e=>e.name)}));
  const links = [
    {from:"hedge",to:"bridge",kind:"convergence",label:"At the same hour",books,
      ...cite("I.15 · 2921–24","One sentence brings the two views together. The brothers remain miles apart.")},
    {from:"sail",to:"return",kind:"retrograde",label:"Back to Sunday",books,
      ...cite("I.17, II.1 · 3784–95, 3834–49, 4023–30","The next page leaves the steamer off Essex. The narrator picks up the Sunday night he put aside while telling his brother’s story.")},
  ];
  const ticks = [[1,"Saturday"],[3,"Sunday"],[5,"Evening"],[6,"Night"],[8,"Monday"],[11,"About five"],[13,"Midnight"],[14,"Tuesday"],[15,"Wednesday"]]
    .map(([t,label])=>({t,label,segment,major:true}));
  return {
    name:"Back to Sunday",
    note:"Follow the numbers in chapter order. At the end of Book I the brother has taken ship. At the start of Book II the narrator is still indoors on Sunday night. Read down from the hedge to find what his brother saw that evening.",
    geography:{chart:"timeline",archetype:"braid",calendar:"Two accounts of the invasion",cartouche:[290,36],
      regions,ribbons,events,sessions,links,
      spans:[{id:"shelter",label:"Indoors at Halliford",track:"narrator",t0:6,t1:11,segment,books,kind:"location",
        tint:river,note:"II.1 · 4023–30, 4078–82. The narrator and the curate stay through Sunday night and leave the next afternoon."}],
      scale:{unit:"scene",xLeft:162,xRight:1360,segments:[{id:segment,t0:0,t1:18,mode:"linear"}]},
      axis:{ticks},
      chronology:{
        basis:"Numbers follow the telling in I.10–17 and II.1. The weekdays follow the brothers. I.15, lines 2921–24 of Gutenberg 36, places the talk under the hedge and the sight of the refugees at the same time.",
        travel:"Read from Wednesday on the steamer in I.17 back to Sunday night in II.1, line 4027. The narrator resumes his stay in Halliford before the walk to Sheen.",
        uncertainty:"The spacing marks sequence. The brothers give no common clock beyond the pairing in I.15. The time of departure for Sunbury and the crossing at Richmond are the narrator’s estimates.",
        refs:[0]},
      annotations:[
        {at:[338,185],width:286,title:"The shared hour · I.15",text:"While the curate talks near Halliford, the brother watches refugees cross Westminster Bridge."},
        {at:[877,186],width:327,title:"Two chapters indoors · II.1",text:"The narrator tells the whole flight from London before he lets us back into the house on Sunday night.",kind:"warning"},
        {at:[176,562],width:268,title:"His first news · I.14",text:"The younger brother hears of the landing on Saturday. The narrator has already seen the pit."},
        {at:[1103,357],width:232,title:"Sheen · II.1–5",text:"The men find food in another house. This time the narrator counts to a fifteenth day before he gets out."},
        {at:[654,828],width:281,title:"The price of waiting · I.17",text:"The pony will feed the town. To get a share the travellers would have to wait until Thursday."},
        {at:[1034,828],width:306,title:"The last crossing · I.17",text:"The crew names Ostend. Our last view of the travellers is still at sea."},
      ],
      dynamic:{projections:["story","reading"],defaultProjection:"story",timeUnit:"scene",
        actors:ribbons.map(({id,label,color})=>({id,label,color,kind:"character"}))}},
    books:book("Chapter numbers count separately in each book. The arrows connect passages. The brothers never meet at the bridge. The bar marks a stay through the night and into the next afternoon, with unequal intervals between scenes.",routes),
  };
}
draw("-timeline",timeline);

// A new voice after the sea crossing, a new count after the impact.
// A separate trail after the gap keeps the map of London open for three days.
function itinerary() {
  const name = "Two houses, two waits";
  const panels = [
    ["coast","To the sea","step"],["night","Halliford","night"],["east","To Sheen","step"],
    ["inside","In hiding","day"],["out","To London","step"],["home","Homeward","step"],
  ].map(([id,label,unit])=>({id,label,unit}));
  const travelers = [
    {id:"party",name:"The brother",color:road,note:"I.16–17. He and the two women reach the sea together."},
    {id:"narrator",name:"The narrator",color:river,note:"II.1–8. The curate goes with him to Sheen. The narrator leaves the house alone."},
    {id:"after",name:"After the lapse",color:"#3c6241",note:"II.9. The narrator can remember the train journey. The intervening three days are lost to him."},
  ];
  const stations = [], samples = [], legs = [];
  function stop(panelId,id,place,sublabel,label,kind,locator,note,more={}) {
    const row = stations.length+1, stationId = "at-"+id;
    const {unit,label:clock} = panels.find(p=>p.id===panelId);
    const travelerId = panelId==="coast" ? "party" : panelId==="home" ? "after" : "narrator";
    stations.push({id:stationId,name:place,sublabel,row,note:locator+" · "+note});
    const position = samples.filter(m=>m.panelId===panelId).length+1;
    const sample = {id,stationId,place,row,order:row,kind,label,panelId,clock,unit,position,
      travelerId,evidence:"primary",books:[title],...cite(locator,note),...more};
    const prev = samples.at(-1);
    if (prev?.travelerId===travelerId) {
      legs.push({from:prev.id,to:id,...cite(prev.locator+" · "+locator,note)});
    }
    samples.push(sample);
  }
  stop("coast","wheat","A wheat field","Tuesday night","The night watch","stop","I.17 · 3777–85",
    "The brother and Miss Elphinstone take turns keeping watch. She sees the seventh falling star. The field lies somewhere before Chelmsford.");
  stop("coast","pony","Chelmsford","Wednesday","Pony seized","stop","I.17 · 3784–95",pony);
  stop("coast","sea","Tillingham","By midday","Ships in sight","stop","I.17 · 3795–3801",
    "Near Tillingham the sea comes into view, crowded with vessels of every description.");
  stop("coast","ship","Paddle steamer","Off the Blackwater","Aboard at about two","arrival","I.17 · 3834–49, 3991–4010",steamerNote);
  stop("night","halliford","Upper Halliford","Sunday night","One night indoors","dwell","I.15, II.1 · 3131–35, 4023–30, 4078–82",
    "Book II resumes as the narrator and curate shelter from Black Smoke. The bar counts Sunday night alone. They leave about five the next afternoon.",
    {position:0,end:1,breakBefore:true,breakLabel:"Back to Sunday"});
  stop("east","road","Sunbury","Next afternoon","Black dust","stop","II.1 · 4077–86",
    "The narrator prepares to leave alone. The curate decides at the last moment to come too.");
  stop("east","richmond","Richmond Bridge","About half past eight","They hurry across","stop","II.1 · 4087–4109",
    "Beyond Hampton Court and Twickenham the two men cross to the Surrey bank.");
  stop("east","house","White house","Sheen, near midnight","The fifth cylinder","arrival","II.1 · 4160–4200, 4256–57",
    "They find a pantry full of food in the second house they try in Sheen. An impact traps them as they eat in the kitchen.");
  stop("inside","cellar","Coal cellar","Day ten","Under the coal","stop","II.4 · 4916–20, 4962–65",
    "A Martian searches the house. The narrator hides in the coal cellar for the whole of the tenth day.",{position:10});
  stop("inside","thirst","Scullery","Days eleven and twelve","Thirst and doubt","stop","II.5 · 4975–91",
    thirst,{position:11,evidence:"disputed"});
  stop("inside","light","Kitchen","Day fourteen","The light turns red","stop","II.5 · 5004–07",
    "The light inside has turned red. Fronds of weed have grown over the hole in the wall.",{position:14});
  stop("inside","exit","The breach","Day fifteen","Out of the house","departure","II.5 · 5009–26, 5054–70",
    "A dog puts its nose through the weed. The narrator listens for signs of the Martians and finally ventures out onto the rubble.",{position:15});
  stop("out","flood","Thames meadows","Shallow flood","Weed at his feet","stop","II.6 · 5120–57",
    "The narrator wades until the water deepens. Red weed catches at his feet. He later reports a belief that bacteria caused its decline.");
  stop("out","common","Putney Common","On higher ground","Less red weed","stop","II.6 · 5154–70",
    "He turns back towards Mortlake and makes for the hill towards Roehampton. On the common the weed thins and the tall trees are free of it.");
  stop("out","hill","Primrose Hill","The pit","Who knew first?","arrival","II.8–10 · 5985–6000, 6090–6106, 6267–83",
    "Others knew of the Martians’ deaths before he did. The narrator attributes the deaths to microbes. In the epilogue he calls this Carver’s unproved explanation.");
  stop("home","train","Waterloo","After a lapse","A free train","departure","II.9 · 6090–6117, 6173–82",
    "He remembers nothing of three days after Primrose Hill. People who took him in tell him what they saw. Later he catches the train home.",
    {breakBefore:true,breakLabel:"Three days lost"});
  stop("home","walk","Byfleet station","Repairs ahead","On foot","stop","II.9 · 6203–15",
    "The line near Woking still needs repair. He gets off at Byfleet and walks towards Maybury past the wreckage of the cart.");
  stop("home","door","Maybury Hill","At home","His wife returns","arrival","II.9 · 6217–56",
    "He hears a voice and turns to the open French window. His wife and his cousin have come back too.");
  return {name,
    note:"Book I carries the brother to sea. Book II resumes Sunday night in Halliford, then follows the narrator to the white house in Sheen. Here he counts the days of confinement from the impact.",
    geography:{chart:"diagram",archetype:"itinerary",kicker:"H. G. Wells · The War of the Worlds",
      subtitle:"The steamer and the two refuges",edition:"Gutenberg 36 · I.15–II.10",
      spec:{title:name,work:title,ordinate:"stop-sequence",panels,stations,samples,legs,travelers,
        colophon:"The bar counts Sunday night alone. In Sheen the narrator numbers the days. Steps give the order elsewhere.",
        notes:["II.1 resumes Sunday night.",
          "The count in Sheen ends on day fifteen."]}},
    books:book("The narrator stays at Halliford into the following afternoon. At Sheen the day numbers are his own. The scullery mark opens a two-day account that contradicts itself about the water. A separate trail resumes after the lapse in II.9."),
  };
}
draw("-itinerary",itinerary);
