// node tools/generators/metamorphoses.js [data/metamorphoses[-land|-timeline]]
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { writeSheet, writeJSON } = require("../kit/write");
const { compile } = require("../data");
const { renderThumbSVG, plateLimit } = require("../build");
const { fitProjection, project } = require("../fit-projection");
const { shores, streams } = require("../kit/map");
const { ring, arc, smooth, round, shape, line, group, place, ribbon } = require("../kit/shapes");
const plate = require("../../data/plates/poetry.json")["ovid-metamorphoses"];
const locations = require("../../data/volume-locations.json")["ovid-metamorphoses"];
const title = "Metamorphoses", companion = "metamorphoses";
const common = { title, companion, author: "Ovid", category: "Literary & historical", preview: [0,0,1400,960] };
const latin = "https://www.thelatinlibrary.com/ovid/ovid.met6.shtml";
const kline = n => plate.sources[n - 1][1];
const books = (sources, limits, routes = []) => [{ title, sources, limits, routes }];
const indexes = a => a.map((_,i) => i);

function emit(suffix, draw) {
  const id = companion + suffix;
  const dir = process.argv[2] || path.resolve(__dirname, "../../data", id);
  if (path.basename(dir) !== id) return;
  const { anchors, ...sheet } = draw();
  const { spec } = writeSheet(dir, { ...common, id, ...sheet });
  if (anchors) {
    // The kit checks absolute positions. Use the same named points for
    // both the sites and the ends of the crossing in the published chart.
    const map = JSON.parse(fs.readFileSync(spec, "utf8"));
    writeJSON(spec, { ...map, anchors });
    for (const [key, p] of Object.entries(sheet.places.settlements)) p.at = key;
    const crossing = sheet.land.roads[0].points;
    crossing[0] = "Aulis";
    crossing[crossing.length - 1] = "Troy";
    writeJSON(path.join(dir, map.places), sheet.places);
    writeJSON(path.join(dir, map.land), sheet.land);
  }
  const [world] = compile({ spec }).worlds;
  const bytes = Buffer.byteLength(renderThumbSVG(world));
  console.log(id, bytes, plateLimit(world));
  assert.ok(bytes < plateLimit(world));
}

// The two sisters use the very same outline. Species only enter when
// the reader opens Kline. The third bird gets its own crest and bill.
function board() {
  const sources = [latin, kline(6), kline(12)], spec = [];
  const add = m => spec.push(m);
  const points = pts => pts.map(p => p.map(round));
  const rule = (pts, tint, weight = 2) => add({ mark:"rule", points:points(pts), tint, weight });
  const tile = (pts, fill, tint = "ink", weight = 2) =>
    add({ mark:"shape", points:points([...pts,pts[0]]), fill, tint, weight });
  const oval = (x,y,rx,ry,fill,tint,weight) => tile(ring(x,y,rx,ry,26),fill,tint,weight);
  const word = (x,y,text,size,tint = "ink",style = "label") =>
    add({ mark:"text", at:[x,y], text, size, tint, style });
  const card = (id,x,y,w,title,shape,tint,citation,extra = {}) =>
    add({ mark:"card", id, title, box:[x-w/2,y-29,w,58], size:27, shape, tint, weight:2, ...citation, ...extra });
  const link = (id,from,to,tint,citation,options = {}) =>
    add({ mark:"link", id, from, to, tint, weight:3, size:21, ...citation, ...options });
  const vi = (note, refs = [0]) => ({ locator:"VI.667–674", refs, note });
  const xii = note => ({ locator:"XII.429–535 · Nestor at the feast", refs:[2], note });

  // Feathered outlines, in local units about the breast. The larger
  // bird is seen from below with both wings extended.
  function flying(x,y,scale,side,tint,crest = false) {
    const p = pts => pts.map(([u,v]) => [x+side*scale*u,y+scale*v]);
    const draw = (pts,fill,edge = tint) => tile(p(pts),fill,edge,2.5);
    draw([[-18,-5],[-80,8],[-63,13],[-73,22],[-17,13]],tint);
    draw([[10,-6],[15,-48],[4,-66],[3,-53],[-17,-77],[-19,-48],[-13,-13]],"paper");
    if (crest) {
      for (let i=0; i<6; i++) {
        const u=1+i*6, v=-57-Math.sin(i/3)*9;
        draw([[31,-19],[u-2,v+1],[u+3,v],[34,-19]],"gold");
        draw([[u-2,v+1],[u+3,v],[u+5,v+8],[u+1,v+9]],"ink","ink");
      }
    }
    draw([[36,-19],[crest?94:58,crest?-6:-24],[35,-12]],"gold","ink");
    draw(smooth([[-46,6],[-9,-6],[14,-14],[22,-25],[33,-27],[40,-21],[37,-10],[24,10],[2,18],[-20,15]],5,true),tint);
    draw([[-26,8],[-55,-9],[-84,-51],[-63,-41],[-72,-62],[-50,-47],[-54,-68],[-28,-44],[-29,-59],[-9,-35],[8,-13],[3,2]],"paper");
    for (let j=0; j<3; j++) rule(p([[-60+j*16,-36-j*2],[-31+j*10,-10],[-14+j*8,0]]),tint,2.3);
    const [a,b]=p([[30,-19]])[0];
    oval(a,b,3.2*scale,3.2*scale,"ink","ink",3);
  }

  const left = 356, right = 1040;
  word(268,81,"VI · The sisters",30,"teal","heading");
  word(268,119,"The Latin leaves the choice open",23,"ink","caption");
  word(1130,81,"XII · Nestor’s tale",28,"gold","heading");
  word(1130,119,"Only Mopsus gives the bird a name",22,"ink","caption");
  rule([[700,184],[700,896]],"gold",1.6);
  for (const y of [186,895]) tile([[700,y-10],[706,y],[700,y+10],[694,y]],"gold","gold");
  card("sisters",left,201,350,"Procne and Philomela","plain","teal",
    vi("Tereus draws his sword and gives chase. Both daughters of Pandion take wing. The two occurrences of altera let us follow one sister and then the other without deciding which is which.",[0,1]));
  rule([[164,268],[164,247],[343,247],[356,235],[369,247],[548,247],[548,268]],"teal",3.4);
  const wood = 185, house = 527;
  flying(wood+18,358,1.1,-1,"teal");
  flying(house-18,358,1.1,1,"teal");
  rule([[78,386],[91,378],[107,320],[124,295]],"green",4);
  for (const [a,b] of [[83,384],[95,357],[106,326]]) {
    tile([[a,b],[a-19,b-15],[a-20,b-41],[a-2,b-28]],"green","green");
    tile([[a,b],[a+17,b-21],[a+32,b-22],[a+23,b-8]],"green","green");
  }
  tile([[575,300],[641,322],[650,339],[582,317]],"red","red");
  for (const x of [598,620]) rule([[x,325],[x,385]],"red",4);
  rule([[585,339],[633,339]],"red",4);
  card("woods",wood,423,240,"To the woods","round","teal",vi("The first altera goes to the woods. These lines of the Latin supply neither her personal name nor her species."));
  card("eaves",house,423,270,"To the buildings","round","teal",vi("The second altera flies under cover of a roof. A trace of the killing remains on her breast. The Latin still withholds her name."));
  card("kline",left,557,218,"A. S. Kline","page","red",
    vi("Kline calls Procne a nightingale bound for the woods. He makes Philomela a swallow at the palace eaves. Close this reading to see the two destinations in the Latin again.",[1,0]));
  for (const [id,to,x,label,note] of [
    ["procne","woods",wood,"Procne · nightingale","Kline assigns the first sister’s flight to Procne."],
    ["philomela","eaves",house,"Philomela · swallow","Kline assigns the second flight to Philomela and places her under the palace eaves."],
  ]) {
    link(id,"kline",to,"red",vi(note,[1,0]),{ name:label, onFocus:"kline", label, size:20,
      via:[[x,557]], labelAt:.63, line:"dotted" });
  }
  word(left,624,"Select Kline to name the birds",23,"red","caption");
  rule([[58,659],[651,659]],"teal",1.7);
  word(193,722,"The pursuer",25,"teal","heading");
  flying(533,812,1.34,1,"orange",true);
  card("tereus",151,800,180,"Tereus","round","teal",vi("As he pursues the sisters, Tereus takes on a new weapon. His beak projects like a spear.",[0,1]));
  card("hoopoe",531,887,177,"Hoopoe","plain","teal",vi("Ovid names the bird epops. Its crest and long bill make the pursuer look armed.",[0,1]));
  link("epops","tereus","hoopoe","teal",vi("The Latin names the pursuer’s bird directly. Kline translates epops as hoopoe.",[0,1]),
    { label:"epops", arrow:"end", via:[[310,887]] });

  // One bird extends over both witnesses. Its two lines of sight end
  // together. The only dotted line below them is Mopsus’s greeting.
  const y = 268;
  for (const s of [-1,1]) {
    const wing = pts => pts.map(([a,b]) => [right+s*a,y+b]);
    const feathers = [[264,-85],[254,-60],[239,-33],[218,-8],[194,14],[161,31],[129,45]];
    const edge = feathers.flatMap(([u,v],i) => [[u,v],[u-24-i*1.5,v+14],[u-52,v+17]]);
    tile(wing([[10,-17],[53,-48],[115,-69],[191,-76],...edge,[56,50],[19,43]]),"gold","orange",3.7);
    for (let i=0; i<6; i++) {
      const [a,b] = feathers[i];
      rule(wing([[a-52,b+17],[a-76,b+19],[93-i*7,-29+i*14]]),"orange",2.2);
    }
    for (let i=0; i<4; i++) {
      const a=37+i*24;
      rule(wing(arc(a,-23-i*9,12,13,0,175,9)),"orange",2.6);
    }
  }
  tile([[1024,296],[986,361],[1020,358],[1040,377],[1060,358],[1094,361],[1056,296]],"orange","orange",3);
  for (const s of [-1,0,1]) rule([[right,296],[right+s*24,352]],"orange",2.7);
  tile([[1055,212],[1096,204],[1060,223]],"gold","orange",2.6);
  tile(smooth([[1040,205],[1063,205],[1069,223],[1061,238],[1074,274],[1062,310],[1040,329],[1013,307],[1006,267],[1021,238],[1020,220]],8,true),"gold","orange",3);
  oval(1052,217,5.5,5.5,"ink","ink",4);
  for (let i=0; i<3; i++) rule(arc(right,254+i*17,21-i*3,11,0,180,10),"orange",2.8);
  card("bird",right,419,346,"A tawny bird","round","gold",xii("A bird rises from the heap of trees. Nestor says he saw such a bird just this once. No species is given."),{size:34,weight:3});
  const nestor=xii("At Achilles’ feast Nestor reports an earlier battle. He insists that he too saw the bird. He gives Mopsus credit for saying who it was.");
  const mopsus=xii("Mopsus watches the bird circle the camp. He calls out to Caeneus by name. Nestor says the others believed him because of who he was.");
  card("nestor",824,552,170,"Nestor","round","teal",nestor);
  card("mopsus",1250,552,180,"Mopsus","round","teal",mopsus);
  for (const [id,name,source] of [["nestor","Nestor",nestor],["mopsus","Mopsus",mopsus]])
    link(id+"-sees",id,"bird","teal",source,{name:name+" sees the flight",label:"sees",weight:4});
  word(824,621,"Tells the story",22,"ink","caption");
  card("caeneus",right,710,201,"Caeneus","box","red",xii("When spear points fail, the centaurs heap trees over Caeneus. As his head disappears beneath the trunks, the accounts of his fate divide."));
  link("hail","mopsus","caeneus","red",mopsus,{name:"Mopsus names Caeneus", label:"names him", line:"dotted",size:24});
  for (const s of [-1,1]) {
    for (let i=0; i<3; i++) {
      const x=right+s*(146+i*8), y=686+i*41, dx=s*(134-i*15), dy=i===1?-35:20;
      tile([[x,y-14],[x+dx,y+dy-14],[x+dx,y+dy+14],[x,y+14]],"ink","ink",2);
      rule([[x,y-3],[x+dx,y+dy-5]],"ink",1.4);
      oval(x,y,9,14,"paper","ink",2);
      oval(x,y,3.6,7,"ink","ink",1.6);
    }
  }
  const below=xii("Some say the weight of the forest thrust Caeneus down into Tartarus. Nestor preserves their account even as he reports that Mopsus rejected it.");
  card("tartarus",right,880,224,"Tartarus","box","ink",below,{line:"dashed"});
  link("descent","caeneus","tartarus","ink",below,{line:"dashed",arrow:"end",label:"Others say",name:"The forest drives him down"});
  return {
    name:"Who names the bird?", sources, geography:{chart:"diagram",archetype:"board",cartouche:[700,95],spec},
    note:"One sister flies into the woods, one under a roof. Select A. S. Kline to add the names in his translation. At right, follow two solid lines back from a single bird. Only Mopsus calls it Caeneus. Dots mark an identification and dashes a rival account.",
    books:books(sources,"VI.667–674 compares the Latin with A. S. Kline’s translation. The matching birds deliberately leave the sisters’ species open. XII.429–535 follows Kline. Nestor reports both sightings. The shapes of the birds and the pile of trees are imagined."),
  };
}
emit("", board);

const copper = "#ad5527", feather = "#fff6d9", gold = "#cf922a", bark = "#926339", jet = "#312d20";
const face = (x,y,r) => shape(ring(x,y,r,r,9),"metal",jet);

// Eight fledglings in the tree. Their mother, above the nest, completes
// Calchas’s count. XII.1–38 puts the interpretation before the stone.
function omen() {
  const branch = [[-156,74],[-103,83],[-41,78],[89,64],[156,27]];
  const snake = smooth([[-100,115],[-158,86],[-120,54],[-135,21],[-142,-21],[-121,-66],[-82,-62]],10);
  const young = Array.from({length:8},(_,i) => {
    const x=-73+i*24, y=1-i%2*21;
    return group(
      shape(ribbon([[x+2,y],[x+1,30]],12,20),"roof",gold),
      shape(ring(x,y,11,11),"masonry",feather),
      shape([[x-10,y-2],[x-19,y-15],[x-6,y-8]],"roof",copper),face(x+2,y-4,2.7));
  });
  const mother = group(
    shape([[-34,1],[-102,-24],[-82,-8],[-94,0],[-27,16]],"roof",copper),
    shape([[13,-11],[34,-50],[44,-84],[21,-64],[19,-75],[-15,-43],[-28,-4]],"masonry",gold),
    shape(smooth([[-61,1],[-27,-6],[18,-12],[44,-24],[62,-18],[64,-3],[31,12],[-8,17]],8,true),"masonry",feather),
    shape([[61,-12],[86,-6],[62,-3]],"roof",gold),face(52,-14,3),
    shape([[-18,4],[-53,-15],[-92,-63],[-59,-47],[-65,-78],[-27,-47],[-24,-61],[17,-13],[7,4]],"roof",gold),
    line([[-60,-42],[-29,-16],[-13,-11]],2),line([[-44,-46],[-16,-21],[1,-13]],2));
  return group(
    shape(ribbon(branch,24,4),"roof",bark),
    shape([[98,65],[140,26],[151,-15],[148,34],[127,57]],"roof",bark),
    shape(ribbon(snake,6,19),"roof","#3f704f"),
    shape(smooth([[-103,-67],[-84,-75],[-63,-65],[-53,-53],[-82,-52]],7,true),"roof","#3f704f"),
    face(-78,-64,3), line([[-55,-55],[-43,-48],[-41,-41]],1.7),
    young,shape([[-102,11],[115,11],[89,60],[56,73],[-57,75],[-90,57]],"foundation",bark,"diagonal"),
    ...[0,1,2,3].map(i=>line(arc(6,12+10*i,105-i*6,19,0,180,16),1.6)),
    place(mother,40,-99,{turn:14}));
}

// The victor sees a helmet without its wearer. The narrator can also
// identify the white bird. Keep the two parts of XII.64–145 apart.
function swan() {
  const helmet = group(
    shape([[-90,18],[-94,-38],[-55,-81],[-16,-86],[29,-68],[55,-40],[31,-29],[-10,-48],[-56,-40]],"roof",copper),
    shape([...arc(0,3,60,55,180,360,22),[60,43],[37,73],[19,62],[19,22],[38,16],[15,6],[2,53],[-6,53],[-16,6],[-38,16],[-19,22],[-19,62],[-37,73],[-60,43]],"metal",gold),
    line([[-57,3],[-25,-7],[0,1],[25,-7],[58,3]],2.7),
    line(arc(0,6,51,49,188,352,24),1.8),
    ...[-38,-19,0,19,38].map(x=>shape(ring(x,-14,2),"metal",jet)));
  const bird = group(
    shape([[11,-16],[70,-85],[57,-90],[9,-67],[-28,-21],[-43,5]],"masonry",feather),
    shape(smooth([[-80,-20],[-37,-14],[4,-19],[32,-1],[57,-6],[89,-77],[126,-83],[133,-71],[100,-66],[76,9],[33,34],[-49,15]],8,true),"masonry",feather),
    shape([[132,-80],[164,-71],[129,-70]],"roof",gold),face(120,-77,3.2),
    shape([[19,7],[-21,4],[-84,-41],[-121,-109],[-86,-93],[-89,-114],[-34,-89],[-6,-60],[25,-12]],"masonry",feather),
    ...[0,1,2].map(i=>line(smooth([[-82+i*25,-81],[-48+i*19,-37],[-15+i*14,-10]],10),1.8)));
  return group(place(helmet,-60,70,{turn:-12}),place(bird,9,-59,{turn:-6}));
}

function land() {
  const names = ["Helicon","Megara","Aulis","Troy","Delos"];
  const sources = [5,8,12,13].map(kline);
  sources.push("https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_10m_land.geojson");
  const frame = {kind:"mercator",kx:190,ky:190,offset:[-4180,8479.705216]};
  const at = (lon,lat) => project(frame,{lon,lat}).map(round);
  const anchors = {}, settlements = {};
  const controls = names.map((id,i) => {
    const [lon,lat,,url] = locations[id];
    sources.push(url);
    anchors[id] = at(lon,lat);
    settlements[id] = {at:anchors[id],major:true,
      kind:["illustrated","city","port","fortress","illustrated"][i],
      offset:[[0,-24],[0,34],[0,-19],[0,-27],[0,34]][i]};
    return {id,lat,lon,at:anchors[id]};
  });
  const fit = fitProjection({kind:"mercator",controls,barAtLatitude:39,scale:{units:"km",distance:50}});
  assert.ok(fit.maxResidual < .1 && !fit.inversions.length);
  // Keep the five visit references in their original order, then credit the ground.
  sources.push("https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_10m_rivers_lake_centerlines.geojson",
    "https://registry.opendata.aws/terrain-tiles/");
  const map = {at,box:[0,0,980,960]};
  const coast = shores(map,coastlines());
  // Natural Earth v5.1.2 ne_10m_rivers_lake_centerlines, kit/map.trace(file,
  // [21.98,36.6,27.2,40.8],{reach:.007,names:["Haliacmon"]}).rivers.
  const rivers = streams(map,[
    [[21.98,40.25],[22.06,40.29],[22.1,40.3],[22.11,40.34],[22.14,40.35],[22.15,40.37],[22.2,40.4],
      [22.24,40.48],[22.27,40.51],[22.43,40.59],[22.47,40.59],[22.54,40.55],[22.6,40.55],[22.65,40.48]],
  ]);
  // Sketch short spines through local highs on Mapzen Terrain Tiles,
  // elevation-tiles-prod/terrarium/7/{71..73}/{48..49}.png. Heights
  // (256R + G + B/256 - 32768 m) guide the symbols, not the story pins.
  const ridges = streams(map,[
    [[22.22,40.33],[22.16,40.23],[22.1,40.15]],
    [[22.27,40.08],[22.35,40.08],[22.41,40.04],[22.49,39.95]],
    [[22.62,39.84],[22.68,39.8],[22.73,39.76]],
    [[23.04,39.44],[23.13,39.36]],
    [[22.57,39.04],[22.69,39.05]],
    [[22.08,38.86],[22.25,38.79]],
    [[22.13,38.72],[22.25,38.65],[22.27,38.55],[22.26,38.46]],
    [[22.44,38.61],[22.6,38.53],[22.68,38.53]],
    [[22.82,38.34],[22.88,38.3],[23.01,38.32]], // Helicon
    [[23.19,38.18],[23.27,38.18],[23.35,38.18]],
    [[23.65,38.71],[23.85,38.62],[23.97,38.6]],
    [[22.04,38.15],[22.14,38.08],[22.2,37.98]],
    [[22.42,38.04],[22.4,37.94],[22.38,37.81],[22.41,37.69]],
    [[22.11,37.58],[22.22,37.64],[22.31,37.58]],
    [[22.24,37.2],[22.3,37.11],[22.35,36.95],[22.4,36.8]],
    [[22.62,37.28],[22.66,37.14],[22.76,37.06]],
    [[25.58,40.47],[25.63,40.43]],
    [[26.75,39.67],[26.87,39.7],[26.97,39.76],[27.12,39.7]], // Ida, inland from Troy
  ]);
  const hills = streams(map,[
    [[23.18,38.87],[23.31,38.86]],
    [[23.59,38.16],[23.71,38.17]],
    [[23,38],[23.12,38.02],[23.16,38.02]],
    [[26.67,40.14],[26.79,40.11],[26.91,40.1]],
    [[26.64,39.96],[26.81,39.86],[26.94,39.87]],
    [[27.04,39.32],[26.99,39.23],[27.09,39.15]],
    [[26.18,39.29],[26.24,39.33],[26.29,39.37]],
    [[26.01,38.54],[26.05,38.41]],
    [[26.5,38.55],[26.5,38.49]],
    [[26.63,37.73],[26.83,37.75]],
    [[26.05,37.54],[26.24,37.61]],
  ]);
  // A schematic curve in drawing units. Only the two ends of the
  // Greek crossing are represented as stops.
  const via = [[311,567],[328,569],[368,574],[401,609],[432,687],[457,696],[487,692],
    [506,671],[538,611],[611,499],[683,350],[709,277],[732,224],[758,190],[779,185]];
  const crossing = [anchors.Aulis,...via,anchors.Troy];
  const passages = [
    {from:"Helicon",to:"Megara",directed:true,break:"V.642–678 to VIII.81–151. The Muse’s song ends. The poem turns to a daughter of Nisus."},
    {from:"Megara",to:"Aulis",directed:true,break:"VIII.81–151 to XII.1–38. The ship Scylla clings to belongs to Minos. The Greek fleet gathers much later in the telling."},
    {from:"Aulis",to:"Troy",directed:true,via,mode:"sea"},
    {from:"Troy",to:"Delos",directed:true,break:"XII.64–145 to XIII.623–674. The landing gives way to war and ruin. Anius welcomes Aeneas at Delos after the fall of Troy."},
  ];
  const visits = [
    ["voices","Human voices",0,"V.250–331, 642–678","Minerva hears a greeting and looks up. Nine magpies sit in the branches. A Muse tells her who these singers used to be.","magpies"],
    ["daughter","A daughter gives chase",1,"VIII.81–151","Scylla swims after Minos and holds on to his ship. Her father Nisus, now a sea eagle, dives at her. She lets go and becomes the bird Ciris. Megara marks the city she betrayed. The flight happens offshore.","ciris"],
    ["omen","Nine birds",2,"XII.1–38","The Greeks see a serpent swallow eight nestlings and their mother. Calchas reads nine years of war in those deaths. Only then does the serpent turn to stone. The wind still holds the fleet.","calchas"],
    ["armour","An empty suit of armour",2,"XII.64–145, 146–209, 429–535","Achilles finds the armour empty. The narrator describes Neptune’s change of Cycnus into a white bird. Later, at the feast, Nestor recalls another fighter who resisted weapons. The tawny bird belongs to that older story.","armour"],
    ["doves","What Anius saw",3,"XIII.623–674","On Delos, Anius tells Anchises how his daughters escaped. He saw white doves take flight. He cannot describe the change itself. The island marks the conversation.","doves"],
  ].map(([id,label,ref,locator,note,event],i) => ({
    id:"birds/"+id, label, place:names[i], locator, note, refs:[ref,i+5],
    links:[{hash:"#metamorphoses-timeline?event="+event,label:"Follow the telling"}],
  }));
  const birdMark = (name,tint) => place(group(
    shape([[-23,5],[-12,-3],[-17,-15],[-4,-9],[4,-3],[12,-9],[21,-6],[14,-3],[6,6],[-7,7]],"roof",tint),
    line([[-10,-7],[-4,-3],[0,2]],1.3),face(12,-6,1.3)),...anchors[name]);
  const titles = {
    "Aegean Sea":[524,365,-43,29,"sea"],
    "The Greek fleet":[638,529,-58,23,"plain"],
    "V · Nine magpies":[139,493,0,19,"warning"],
    "VIII · Scylla lets go":[225,736,0,19,"warning"],
    "XII · Nine deaths":[336,466,0,19,"warning"],
    "XII · A white bird":[805,120,0,19,"warning"],
    "XIII · Anius tells of doves":[620,893,0,20,"warning"],
    "Aulis":[1189,77,0,31,"plain"],
    "The Greeks see nine birds":[1189,113,0,22,"warning"],
    "Calchas counts nine years":[1189,454,0,24,"plain"],
    "XII.1–38 · Then the snake turns to stone":[1189,484,0,16,"warning"],
    "Troy":[1189,555,0,31,"plain"],
    "Achilles sees empty armour":[1189,590,0,22,"warning"],
    "Cycnus keeps his name":[1189,877,0,24,"plain"],
    "XII.64–145 · Neptune gives him wings":[1189,908,0,17,"warning"],
  };
  return {
    name:"Birds of the Aegean", sources, anchors,
    geography:{chart:"land",cartouche:[332,84],compass:[585,92],symbolScale:.78,panels:{x:[980]},climate:"none",
      scale:{...fit.scale,width:round(fit.scale.width),label:"50 km at 39° N"}},
    note:"Start under the magpies on Helicon. Minerva mistakes their voices for human speech. On the other side of the Aegean Achilles finds armour without a body. Only the Greek fleet crosses on this map. Its bends are schematic. The two drawings at right interpret Book XII. Natural Earth supplies the modern coast and the Haliacmon. The ridges and hills sketch high ground from Mapzen Terrain Tiles. The north-up Mercator map uses reference points from Pleiades contributors (CC BY 3.0).",
    places:{settlements,titles,regions:{"The Aegean":[0,0,980,960],"The omen and the armour":[980,0,420,960]}},
    land:{coast,rivers,ridges,hills,roads:[{kind:"sealane",points:crossing,minZoom:1}]}, passages,
    scene:group(line(crossing,2.5,"cable"),birdMark("Helicon","#605049"),birdMark("Delos",feather),place(omen(),1189,305,{scale:.93}),
      line([[1018,510],[1360,510]],1.5,"guide"),place(swan(),1189,742,{scale:.75})),
    books:books(sources,"A. S. Kline, Books V, VIII, XII and XIII. The pins locate the mountain, cities and island. No exact anchorage, flight or battlefield can be fixed. Delos marks the telling. At this scale its pin covers the island. The two imagined scenes have no geographic scale.",[
      {name:"From voices to doves",stops:names,visits,major:true,refs:indexes(sources),
        note:"V.250–331 to XIII.623–674. Read five scenes in order. XII.1–38 and 64–145 describe the one crossing shown here. Its course is unknown."},
    ]),
  };
}

// Degree rings from Natural Earth, v5.1.2, ne_10m_land. Reproduce with
// kit/map.trace(file,[21.98,36.6,27.2,40.8],{reach:.016,islands:.0002}).land.
function coastlines() {
  return [
    [[27.2,40.8],[27.2,37.35],[27.2,37.48],[27.18,37.47],[27.2,37.6],[27.01,37.67],[27.02,37.69],[27.2,37.71],[27.2,37.98],[27.12,37.99],[27.06,38.05],[26.98,38.07],[26.87,38.04],[26.84,38.13],[26.78,38.17],[26.76,38.22],[26.64,38.2],[26.59,38.1],[26.57,38.14],[26.56,38.12],[26.52,38.15],[26.52,38.18],[26.42,38.22],[26.42,38.2],[26.39,38.26],[26.35,38.23],[26.23,38.28],[26.31,38.32],[26.29,38.37],[26.32,38.38],[26.31,38.34],[26.39,38.32],[26.38,38.34],[26.48,38.37],[26.45,38.43],[26.49,38.41],[26.51,38.43],[26.44,38.47],[26.39,38.45],[26.4,38.49],[26.35,38.64],[26.36,38.66],[26.41,38.68],[26.51,38.65],[26.63,38.52],[26.64,38.47],[26.59,38.46],[26.61,38.45],[26.59,38.42],[26.62,38.41],[26.67,38.31],[26.7,38.33],[26.67,38.39],[26.7,38.43],[26.73,38.43],[26.77,38.36],[26.8,38.36],[27.01,38.41],[27.09,38.4],[27.16,38.45],[27.02,38.46],[26.94,38.43],[26.9,38.49],[26.81,38.54],[26.89,38.51],[26.84,38.55],[26.85,38.6],[26.79,38.6],[26.72,38.65],[26.75,38.67],[26.72,38.72],[26.82,38.76],[26.9,38.73],[26.94,38.77],[26.9,38.82],[26.94,38.83],[26.96,38.81],[26.96,38.84],[27.06,38.89],[27.04,38.89],[27.06,38.92],[27.04,38.94],[26.98,38.92],[26.92,38.94],[26.87,38.91],[26.81,38.95],[26.81,39.02],[26.79,39.02],[26.87,39.06],[26.88,39.09],[26.74,39.2],[26.72,39.26],[26.61,39.28],[26.65,39.32],[26.64,39.3],[26.67,39.28],[26.67,39.31],[26.81,39.4],[26.8,39.43],[26.93,39.49],[26.94,39.57],[26.46,39.52],[26.25,39.47],[26.11,39.46],[26.07,39.5],[26.16,39.65],[26.16,39.7],[26.14,39.76],[26.15,39.83],[26.14,39.84],[26.15,39.94],[26.19,40],[26.31,40.02],[26.39,40.11],[26.41,40.19],[26.5,40.21],[26.74,40.4],[26.99,40.39],[27.1,40.45],[27.2,40.45],[27.2,40.65],[26.68,40.46],[26.6,40.35],[26.35,40.2],[26.38,40.15],[26.17,40.05],[26.27,40.23],[26.22,40.3],[26.22,40.33],[26.56,40.5],[26.67,40.51],[26.73,40.56],[26.79,40.56],[26.83,40.6],[26.79,40.66],[26.61,40.64],[26.51,40.6],[26.44,40.62],[26.09,40.61],[26.02,40.8],[24.27,40.8],[24.07,40.72],[23.81,40.78],[23.71,40.74],[23.69,40.7],[23.79,40.59],[23.91,40.54],[23.82,40.51],[23.83,40.46],[23.87,40.41],[24,40.39],[23.99,40.45],[24.01,40.45],[24.09,40.37],[24.23,40.32],[24.39,40.15],[24.3,40.13],[24.17,40.28],[24.02,40.31],[23.94,40.37],[23.73,40.36],[23.69,40.31],[23.72,40.26],[23.78,40.2],[23.99,40.12],[23.98,40.09],[24,40.07],[23.99,40.04],[24.01,40.04],[24.02,40.02],[23.97,39.97],[23.99,39.95],[23.94,39.95],[23.84,40.02],[23.83,40.01],[23.79,40.07],[23.79,40.09],[23.68,40.22],[23.4,40.28],[23.34,40.23],[23.36,40.15],[23.4,40.14],[23.5,40.04],[23.67,39.99],[23.7,39.94],[23.75,39.93],[23.7,39.91],[23.47,39.97],[23.36,39.96],[23.38,40],[23.31,40.1],[23.32,40.17],[23.3,40.24],[23.03,40.33],[22.96,40.38],[22.89,40.39],[22.89,40.42],[22.82,40.5],[22.94,40.52],[22.98,40.55],[22.94,40.59],[22.93,40.63],[22.88,40.65],[22.85,40.64],[22.84,40.58],[22.76,40.57],[22.75,40.52],[22.67,40.53],[22.65,40.47],[22.58,40.47],[22.66,40.37],[22.55,40.14],[22.6,40.02],[22.71,39.96],[22.73,39.89],[22.85,39.79],[22.95,39.57],[23.1,39.5],[23.27,39.32],[23.34,39.18],[23.21,39.13],[23.23,39.12],[23.2,39.1],[23.05,39.1],[23.08,39.15],[23.11,39.16],[23.1,39.1],[23.22,39.18],[23.13,39.3],[22.94,39.36],[22.94,39.3],[22.84,39.29],[22.83,39.22],[22.85,39.16],[22.88,39.19],[22.9,39.18],[22.92,39.13],[22.96,39.12],[23,39.07],[22.96,39.01],[23.07,39.04],[22.98,38.95],[22.9,38.92],[22.85,38.93],[22.79,38.88],[22.69,38.88],[22.62,38.91],[22.53,38.89],[22.53,38.86],[22.57,38.86],[22.55,38.85],[22.59,38.83],[22.7,38.85],[22.78,38.78],[23.04,38.75],[23.1,38.64],[23.18,38.65],[23.2,38.67],[23.17,38.68],[23.19,38.69],[23.31,38.65],[23.33,38.6],[23.29,38.56],[23.31,38.57],[23.38,38.54],[23.33,38.5],[23.57,38.5],[23.6,38.47],[23.57,38.45],[23.67,38.36],[23.95,38.29],[24.07,38.2],[24.08,38.17],[24.06,38.13],[23.99,38.12],[24.03,38.01],[24.01,37.93],[24.05,37.91],[24.01,37.89],[24.07,37.86],[24.05,37.82],[24.09,37.79],[24.06,37.73],[24.07,37.69],[24.03,37.65],[23.95,37.68],[23.94,37.73],[23.92,37.72],[23.9,37.78],[23.87,37.81],[23.81,37.83],[23.78,37.8],[23.7,37.94],[23.63,37.93],[23.64,37.95],[23.56,37.97],[23.6,38.02],[23.57,38.05],[23.45,38.02],[23.4,37.99],[23.43,37.98],[23.41,37.97],[23.23,37.97],[23.09,37.91],[23.02,37.93],[23,37.88],[23.01,37.85],[23.11,37.85],[23.18,37.81],[23.18,37.77],[23.12,37.74],[23.18,37.72],[23.17,37.61],[23.34,37.54],[23.36,37.57],[23.31,37.62],[23.4,37.64],[23.4,37.6],[23.37,37.56],[23.42,37.53],[23.4,37.51],[23.48,37.49],[23.53,37.44],[23.26,37.4],[23.23,37.37],[23.28,37.35],[23.19,37.34],[23.2,37.3],[23.17,37.3],[23.14,37.31],[23.16,37.32],[23.07,37.36],[23.07,37.4],[23.09,37.39],[23.11,37.43],[23.14,37.41],[23.13,37.45],[23.05,37.46],[23.05,37.49],[23,37.46],[22.98,37.51],[22.92,37.54],[22.85,37.51],[22.78,37.6],[22.73,37.57],[22.76,37.4],[22.82,37.34],[22.91,37.19],[22.9,37.12],[22.96,37.12],[22.98,37.08],[22.96,37.08],[23,37.03],[23.01,36.94],[23.09,36.82],[23.08,36.79],[23.11,36.78],[23.09,36.73],[23.05,36.75],[23.03,36.72],[23.06,36.69],[23.04,36.65],[23.07,36.6],[22.92,36.6],[22.84,36.69],[22.81,36.67],[22.79,36.79],[22.69,36.81],[22.58,36.78],[22.58,36.74],[22.53,36.69],[22.55,36.65],[22.52,36.67],[22.53,36.63],[22.51,36.6],[22.5,36.62],[22.48,36.6],[22.37,36.6],[22.39,36.71],[22.36,36.7],[22.22,36.9],[22.18,36.89],[22.14,36.92],[22.15,37.02],[22.05,37.04],[21.98,37.01],[21.98,38.32],[22.05,38.27],[22.11,38.27],[22.22,38.19],[22.33,38.18],[22.68,38.07],[22.87,37.94],[22.95,37.95],[22.98,37.98],[22.85,38.04],[22.88,38.05],[22.94,38.08],[23.07,38.06],[23.17,38.08],[23.22,38.1],[23.18,38.14],[23.22,38.15],[23.13,38.17],[23.15,38.19],[23.12,38.21],[23.07,38.18],[23.03,38.19],[23.05,38.19],[23.03,38.22],[22.95,38.23],[22.92,38.21],[22.97,38.19],[22.91,38.19],[22.9,38.24],[22.81,38.23],[22.76,38.25],[22.8,38.28],[22.7,38.32],[22.65,38.39],[22.63,38.37],[22.65,38.36],[22.59,38.34],[22.6,38.3],[22.56,38.29],[22.47,38.42],[22.4,38.45],[22.41,38.42],[22.37,38.39],[22.4,38.38],[22.38,38.34],[22.22,38.36],[22.19,38.32],[22.13,38.37],[21.98,38.41],[21.98,40.8]],
    [[24.59,38.16],[24.59,38.06],[24.57,37.99],[24.48,37.96],[24.43,38.02],[24.37,37.97],[24.29,38.09],[24.2,38.09],[24.21,38.12],[24.18,38.13],[24.21,38.17],[24.19,38.22],[24.13,38.22],[24.15,38.28],[24.11,38.26],[24.12,38.31],[24.03,38.33],[24.07,38.35],[24.04,38.4],[23.65,38.41],[23.61,38.46],[23.59,38.45],[23.64,38.5],[23.6,38.57],[23.52,38.59],[23.44,38.68],[23.14,38.85],[23.07,38.85],[22.97,38.89],[22.98,38.85],[22.83,38.82],[22.84,38.85],[23.04,38.93],[23.13,39.01],[23.3,39.04],[23.43,38.95],[23.48,38.84],[23.59,38.79],[23.59,38.77],[23.72,38.76],[23.75,38.72],[23.86,38.68],[24.07,38.68],[24.16,38.65],[24.13,38.64],[24.13,38.6],[24.23,38.52],[24.19,38.47],[24.2,38.41],[24.19,38.41],[24.25,38.29],[24.25,38.23],[24.34,38.16],[24.48,38.14]],
    [[26.61,39.05],[26.6,39.01],[26.54,39.02],[26.51,39.11],[26.45,39.11],[26.44,39.1],[26.55,38.99],[26.42,38.97],[26.16,39.02],[26.09,39.08],[26.16,39.1],[26.29,39.18],[26.24,39.21],[26.17,39.2],[26.1,39.11],[26.04,39.09],[25.89,39.14],[25.83,39.18],[25.86,39.26],[25.92,39.3],[25.94,39.28],[26.03,39.28],[26.16,39.32],[26.16,39.38],[26.34,39.38],[26.42,39.33],[26.38,39.28],[26.54,39.17]],
    [[23.59,37.37],[23.45,37.32],[23.37,37.31],[23.46,37.36]],
    [[23.55,37.77],[23.56,37.77],[23.53,37.69],[23.48,37.68],[23.43,37.77]],
    [[26.87,37.13],[26.89,37.11],[26.85,37.1],[26.85,37.12],[26.82,37.12],[26.79,37.16],[26.77,37.18],[26.8,37.2],[26.85,37.19]],
    [[26.36,36.64],[26.46,36.6],[26.39,36.61]],
    [[24.47,36.75],[24.53,36.77],[24.54,36.68],[24.33,36.65],[24.33,36.72],[24.35,36.75],[24.43,36.7],[24.47,36.72],[24.41,36.76]],
    [[27.2,36.82],[27.13,36.76],[27.05,36.78],[26.99,36.75],[26.97,36.68],[26.92,36.71],[26.93,36.77],[26.99,36.77],[27.06,36.84],[27.16,36.89],[27.2,36.9]],
    [[26.01,36.94],[26.07,36.89],[26.01,36.89],[25.88,36.79],[25.76,36.77],[25.74,36.79],[25.77,36.81],[25.85,36.81],[25.86,36.84],[25.85,36.85],[25.97,36.9],[25.95,36.92]],
    [[25.28,37.05],[25.19,36.99],[25.1,37.01],[25.11,37.06],[25.18,37.13],[25.24,37.15],[25.22,37.13],[25.26,37.12],[25.27,37.15],[25.29,37.15],[25.26,37.09]],
    [[25.53,37.2],[25.57,37.18],[25.59,37.14],[25.58,37.02],[25.55,36.97],[25.45,36.92],[25.39,36.99],[25.34,37.08]],
    [[25.4,37.42],[25.31,37.41],[25.31,37.49],[25.35,37.51],[25.38,37.47],[25.4,37.49],[25.46,37.47]],
    [[25.09,37.58],[25,37.64],[24.98,37.68],[25.12,37.65],[25.25,37.62],[25.26,37.59],[25.22,37.53]],
    [[24.37,37.69],[24.4,37.66],[24.4,37.62],[24.29,37.53],[24.28,37.53],[24.28,37.62],[24.32,37.66],[24.33,37.68]],
    [[26.36,37.69],[26.23,37.57],[26.06,37.52],[25.99,37.51],[25.97,37.54],[26.07,37.64],[26.2,37.63]],
    [[27.05,37.73],[27.06,37.71],[26.91,37.68],[26.86,37.64],[26.79,37.65],[26.71,37.71],[26.59,37.69],[26.59,37.76],[26.77,37.81],[26.84,37.81],[26.97,37.75],[26.95,37.79],[27.07,37.77],[27.03,37.76]],
    [[24.99,37.77],[24.96,37.69],[24.89,37.77],[24.8,37.82],[24.78,37.86],[24.74,37.89],[24.72,37.88],[24.69,37.95],[24.7,37.97],[24.78,38],[24.83,37.96],[24.85,37.91],[24.95,37.91],[24.94,37.84],[24.98,37.82],[24.96,37.77]],
    [[24.68,38.81],[24.68,38.78],[24.66,38.77],[24.6,38.79],[24.57,38.76],[24.53,38.8],[24.57,38.81],[24.56,38.84],[24.51,38.84],[24.43,38.89],[24.46,38.91],[24.46,38.97],[24.49,38.98],[24.57,38.93],[24.58,38.88]],
    [[25.45,40.04],[25.45,39.99],[25.35,39.91],[25.37,39.9],[25.34,39.87],[25.37,39.82],[25.35,39.79],[25.24,39.86],[25.28,39.89],[25.25,39.92],[25.2,39.89],[25.23,39.89],[25.18,39.85],[25.21,39.8],[25.14,39.82],[25.16,39.86],[25.05,39.84],[25.07,39.92],[25.03,40],[25.23,40.01],[25.29,39.95],[25.38,40.02]],
    [[26.01,40.17],[25.99,40.14],[25.77,40.1],[25.66,40.13],[25.76,40.21],[25.91,40.24],[25.97,40.22],[25.96,40.16]],
    [[25.69,40.45],[25.68,40.42],[25.57,40.4],[25.47,40.46],[25.44,40.48],[25.46,40.48],[25.58,40.51],[25.67,40.49]],
    [[24.79,40.74],[24.76,40.72],[24.79,40.71],[24.77,40.67],[24.78,40.61],[24.64,40.57],[24.6,40.6],[24.52,40.64],[24.52,40.69],[24.57,40.76],[24.65,40.8],[24.73,40.78]],
    [[24.87,36.67],[24.96,36.6],[24.9,36.62],[24.85,36.65],[24.84,36.67]],
    [[25.15,36.72],[25.18,36.71],[25.09,36.64],[25.07,36.64],[25.1,36.7]],
    [[24.64,36.79],[24.67,36.76],[24.63,36.76],[24.61,36.78]],
    [[24.61,36.84],[24.56,36.78],[24.52,36.82],[24.53,36.84]],
    [[25.42,36.83],[25.48,36.86],[25.48,36.84]],
    [[25.61,36.88],[25.66,36.91],[25.67,36.88]],
    [[25.08,36.95],[25.03,37.01],[25.07,37.04],[25.06,36.97]],
    [[25.81,37.1],[25.78,37.12],[25.83,37.14],[25.84,37.1]],
    [[23.13,37.29],[23.16,37.25],[23.13,37.24],[23.09,37.27]],
    [[23.48,37.56],[23.53,37.52],[23.44,37.52]],
    [[25.59,38.61],[25.62,38.58],[25.6,38.54],[25.56,38.54],[25.56,38.57],[25.53,38.6]],
    [[23.44,39.15],[23.4,39.15],[23.4,39.16],[23.46,39.21],[23.51,39.18],[23.46,39.13]],
    [[25.01,39.56],[25.05,39.55],[24.99,39.47],[24.98,39.54]],
    [[26.06,39.84],[26.08,39.83],[26.07,39.78],[25.98,39.82],[25.99,39.84]],
    [[27.19,36.62],[27.2,36.6],[27.14,36.6]],
    [[26.6,37.36],[26.61,37.34],[26.55,37.33],[26.57,37.27],[26.55,37.28],[26.54,37.37]],
    [[24.74,37.61],[24.72,37.59],[24.68,37.61],[24.72,37.63]],
    [[24.08,39.35],[24.08,39.3],[24.05,39.32],[24.06,39.36]],
    [[25.27,36.72],[25.25,36.73],[25.26,36.77],[25.31,36.79],[25.34,36.76],[25.41,36.71],[25.37,36.65]],
    [[24.7,37.04],[24.77,36.95],[24.71,36.9],[24.67,37.01],[24.64,37.05]],
    [[26.91,36.95],[26.95,37.03],[26.89,37.09],[26.99,37.05],[27.01,37.02],[27.04,37.01],[27.04,36.95],[26.99,36.95],[26.95,36.93]],
    [[24.44,37.18],[24.47,37.2],[24.53,37.2],[24.53,37.13],[24.52,37.14],[24.49,37.12],[24.42,37.12]],
    [[24.37,37.41],[24.44,37.49],[24.43,37.45],[24.48,37.41],[24.44,37.35],[24.37,37.31],[24.4,37.37],[24.39,37.41]],
    [[24.94,37.44],[24.96,37.4],[24.88,37.36],[24.87,37.42],[24.9,37.47],[24.9,37.51],[24.95,37.49]],
    [[23.41,37.9],[23.42,37.93],[23.49,37.96],[23.42,37.96],[23.46,37.97],[23.43,37.99],[23.47,37.99],[23.53,37.99],[23.55,37.95],[23.57,37.95],[23.52,37.9]],
    [[23.67,39.12],[23.62,39.16],[23.6,39.21],[23.73,39.13],[23.79,39.12],[23.74,39.08],[23.67,39.09]],
    [[23.94,39.22],[23.9,39.16],[23.83,39.15],[23.94,39.28],[23.97,39.27]],
    [[26.16,38.54],[26.12,38.49],[26.15,38.47],[26.14,38.42],[26.16,38.3],[26.11,38.28],[26.11,38.22],[26.04,38.2],[26.02,38.16],[25.97,38.17],[25.87,38.25],[25.88,38.28],[25.93,38.3],[25.96,38.3],[25.99,38.34],[25.99,38.39],[25.95,38.41],[25.94,38.45],[25.84,38.52],[25.85,38.58],[26.02,38.6],[26.11,38.54],[26.13,38.57]],
    [[27.13,36.93],[27.12,36.96],[27.17,36.95],[27.18,36.92]],
    [[27.08,37.28],[27.09,37.3],[27.1,37.29]],
    [[26.77,37.28],[26.72,37.3],[26.72,37.32],[26.78,37.31],[26.79,37.29]],
    [[26.74,37.36],[26.72,37.41],[26.76,37.38]],
    [[27,37.46],[27.01,37.45],[26.96,37.44],[26.93,37.47]],
    [[27.17,37.56],[27.15,37.6],[27.17,37.57],[27.18,37.56]],
    [[26.45,37.6],[26.45,37.57],[26.41,37.57]],
    [[26.54,37.61],[26.5,37.58],[26.5,37.53],[26.47,37.6],[26.51,37.6],[26.5,37.64],[26.51,37.65]],
    [[24.14,37.75],[24.13,37.69],[24.1,37.66]],
    [[24.26,38.02],[24.28,37.99],[24.24,37.98]],
    [[26.34,38.45],[26.36,38.44],[26.34,38.42],[26.33,38.44]],
    [[26.26,38.52],[26.25,38.5],[26.21,38.52],[26.19,38.54]],
    [[26.72,38.46],[26.69,38.48],[26.71,38.54],[26.75,38.48]],
    [[24.36,38.85],[24.36,38.83],[24.34,38.83]],
    [[24.1,39.06],[24.1,39.1],[24.11,39.08],[24.12,39.06]],
    [[24.18,39.42],[24.18,39.39],[24.15,39.36],[24.15,39.39]],
    [[23.91,40.32],[23.88,40.33],[23.91,40.34],[23.92,40.32]]
  ];
}
emit("-land", land);

// A step is a disclosure, including a question or a report about an
// earlier event. Each passage in a framed story stays with its teller.
function timeline() {
  const sourceBooks = [1,5,6,8,11,12,13,15];
  const sources = [...sourceBooks.map(kline),latin];
  const tracks = [
    ["sight","Sight","Who sees","#23636a"],
    ["voice","Voice","Who speaks","#7d4689"],
    ["body","Body","What changes","#965326"],
    ["reading","Meaning","Who decides","#943233"],
  ].map(([id,label,sublabel,tint]) => ({ id, label, sublabel, tint, kind:"thread" }));
  const parts = [
    ["watch","I–V · Eyes and voices",[
      ["watchman","sight","Argus watches","I.622–641","Juno entrusts Io to Argus. Two of his hundred eyes can rest at a time."],
      ["pipe","voice","Syrinx’s story","I.689–721","Mercury starts to explain the reed pipe. Argus falls asleep before he can finish. The narrator supplies the part about the reeds."],
      ["eyes","body","Eyes on feathers","I.689–721","Mercury kills the watchman. Juno gives his eyes a second place on the feathers of her bird. Only the eyes make that journey."],
      ["greeting","sight","Minerva looks up","V.294–331","Voices from the branches sound human. Minerva looks up and finds nine magpies."],
      ["contest","voice","A Muse answers","V.294–331","The Muse takes Minerva back to the singing contest. She begins with the challenge from the daughters of Pierus."],
      ["spring","voice","Arethusa speaks","V.572–641","Inside the Muse’s account, Calliope sings the part of Arethusa. Ceres hears how the fleeing nymph turned to water."],
      ["magpies","body","The singers’ beaks","V.642–678","At the end of the Muse’s account, each defeated singer sees her neighbour’s mouth stiffen into a beak. They keep their chatter."],
    ]],
    ["flight","VI–VIII · Two pursuits",[
      ["weave","voice","Philomela’s cloth","VI.549–619","Unable to speak, Philomela weaves an account of what Tereus has done to her. Her sister Procne reads it."],
      ["sisters","body","Two flights","VI.667–674","One sister seeks woods, the other buildings. The Latin leaves their names open. Kline assigns Procne the nightingale and Philomela the swallow."],
      ["hoopoe","reading","The hoopoe","VI.667–674","The Latin names the bird Tereus becomes. His beak looks like the spear of an armed man."],
      ["nisus","sight","Nisus dives","VIII.81–151","A sea eagle sights Scylla hanging on to Minos’s ship. The narrator identifies the eagle as her father Nisus."],
      ["ciris","reading","Ciris","VIII.81–151","Scylla lets go and becomes a bird. Kline connects the name Ciris with cutting her father’s lock. A different Scylla meets Glaucus in XIII.898–968."],
    ]],
    ["surf","XI · On the water",[
      ["dream","voice","A borrowed voice","XI.650–709","Morpheus takes the drowned Ceyx’s shape, voice and gestures. In a dream he brings Alcyone news of her husband’s death."],
      ["recognition","sight","A body drifts in","XI.710–748","At first Alcyone grieves for an unknown man and his wife. Then she sees that the body is Ceyx’s."],
      ["kiss","body","Alcyone flies","XI.710–748","She flies over the waves and clasps her husband’s body with her new wings. She kisses him with a beak."],
      ["waves","reading","Did he feel it?","XI.710–748","Some think the waves raised his face. The narrator insists that Ceyx felt the kiss."],
      ["halcyons","body","Two halcyons","XI.710–748","The gods take pity. The two birds keep their bond and rear their young together."],
      ["diver","voice","Who points?","XI.749–795","An old man praises the pair. Either he or someone nearby points to a diving bird and traces its descent from kings."],
      ["aesacus","reading","Hector’s brother","XI.749–795","The speaker identifies the diver as Aesacus, a son of Priam. We know the bird’s name more securely than the speaker’s."],
    ]],
    ["war","XII · At the feast",[
      ["nest","sight","A nest at Aulis","XII.1–38","The Greeks see a snake swallow eight young birds and their mother."],
      ["calchas","reading","Nine years","XII.1–38","For Calchas, the nine birds foretell the length of the war before victory. This is his prediction."],
      ["stone","body","A stone serpent","XII.1–38","Only after the prophecy does the serpent turn to stone, preserving the coils around the tree."],
      ["armour","sight","Empty armour","XII.64–145","Achilles strangles Cycnus with the helmet straps. As he starts to strip the dead man he finds nobody in the armour."],
      ["swan","body","A white bird","XII.64–145","The narrator explains what Achilles finds. Neptune has changed his son into a white bird that bears the name Cycnus."],
      ["feast","voice","Nestor looks back","XII.146–209","Talk of Cycnus at Achilles’ feast prompts Nestor to recall another warrior whom no spear could wound."],
      ["trees","body","Trees smother him","XII.429–535","The centaurs cannot pierce Caeneus. They use the weight of trees to cut off his breath."],
      ["below","voice","Down to Tartarus","XII.429–535","Nestor reports what some people say happened to Caeneus under the pile of trees. Mopsus rejects their account."],
      ["tawny","sight","Two see one bird","XII.429–535","Nestor reports a sight he shared with Mopsus. A bird with tawny wings rose from the heap of trees."],
      ["hail","reading","Mopsus names him","XII.429–535","Mopsus greets the bird as Caeneus. Nestor says the others believed the claim because Mopsus made it."],
      ["eagle","voice","Nestor’s brother","XII.536–579","Tlepolemus objects that Nestor has left out Hercules. In reply Nestor tells how his own brother Periclymenus assumed the shape of an eagle."],
    ]],
    ["after","XIII–XV · What lasts",[
      ["delos","voice","Anchises asks","XIII.623–674","On Delos Anchises remembers a son and four daughters. Anius tells his guest what became of the children."],
      ["how","reading","A father’s limit","XIII.640–674","Anius knows that his daughters appealed to Bacchus. He cannot say how they lost human form."],
      ["doves","sight","White doves","XIII.640–674","Anius did see the outcome. His daughters took wing as doves."],
      ["peacock","voice","Juno’s peacock","XV.361–390","Pythagoras asks his listeners to consider the wonder of a bird coming out of an egg. Among his examples is Juno’s peacock, its tail covered in eyes."],
      ["nesting","body","Five centuries","XV.391–417","In Pythagoras’s telling a phoenix builds a nest in a palm after five centuries of life. It dies in that nest."],
      ["phoenix","voice","A second phoenix","XV.391–417","Pythagoras passes on a report. A young phoenix is born from its father’s body. Once strong enough, it carries the nest to the sun god’s temple."],
      ["star","body","Caesar’s star","XV.843–870","Venus takes Caesar’s spirit from his body in the Senate. Released, it rises into the sky as a star."],
      ["augustus","voice","A prayer for delay","XV.843–870","The poet asks the gods to postpone the day when Augustus will rise to heaven."],
      ["readers","reading","Readers’ voices","XV.871–879","Ovid expects to live on wherever people read him. The final prediction leaves that survival in readers’ mouths."],
    ]],
  ];
  const roman = ["I","II","III","IV","V","VI","VII","VIII","IX","X","XI","XII","XIII","XIV","XV"];
  const major = new Set("watchman eyes greeting contest magpies weave sisters hoopoe nisus ciris dream recognition waves halcyons aesacus nest calchas armour feast trees below tawny hail delos doves phoenix star readers".split(" "));
  const events = [], segments = [], ticks = [], eras = [];
  const marks = new Set("watchman greeting weave nisus dream diver nest feast tawny delos peacock star".split(" "));
  for (const [i,[segment,label,rows]] of parts.entries()) {
    const t0 = events.length + .52, t1 = events.length + rows.length + .48;
    segments.push({id:segment,t0,t1,mode:"linear",weight:rows.length+2,breakAfter:i+1<parts.length});
    eras.push({id:segment,segment,t0,t1,label});
    for (const [id,track,name,locator,note] of rows) {
      const t = events.length + 1, n = roman.indexOf(locator.split(".")[0])+1;
      const refs = [sourceBooks.indexOf(n)];
      if (["sisters","hoopoe"].includes(id)) refs.push(sources.indexOf(latin));
      if (id === "ciris") refs.push(sourceBooks.indexOf(13));
      events.push({id,track,name,t,readingOrder:t,segment,era:segment,date:locator,locator,note,refs,
        books:[title],kind:"milestone",major:major.has(id),
        ...(["below","hail"].includes(id) && {certainty:"disputed"})});
      if (marks.has(id)) ticks.push({segment,t,label:locator.split("–")[0],major:true});
    }
  }
  const byId = Object.fromEntries(events.map(e => [e.id,e]));
  const refsOf = ids => [...new Set(ids.flatMap(key => byId[key].refs))];
  const links = [
    ["pipe","eyes","While he sleeps","causal","When Mercury sees that Argus has fallen asleep, he stops telling his story and kills him. Juno takes the eyes."],
    ["greeting","contest","Voices explained","causal","Minerva’s question prompts the Muse to tell the story of the rival singers."],
    ["nisus","ciris","The dive","causal","The eagle’s attack makes Scylla let go. She takes wing as she falls."],
    ["dream","recognition","Image and body","convergence","Alcyone sees her husband first in a dream and then in the surf."],
    ["diver","aesacus","A royal name","convergence","The speaker supplies a royal genealogy for the diving bird."],
    ["nest","calchas","One year per bird","convergence","Calchas turns the count of dead birds into a prediction."],
    ["armour","feast","Two warriors","causal","Talk of Cycnus’s resistance to weapons sets Nestor’s recollection in motion."],
    ["below","hail","Rival endings","divergence","The descent and the identification are competing answers to one question about Caeneus."],
    ["tawny","hail","One man names him","convergence","Two men see a flight. Only Mopsus greets the bird by name."],
    ["how","doves","What he saw","divergence","Anius distinguishes what he cannot explain from what he remembers seeing."],
    ["star","readers","Two kinds of life","divergence","A visible star and a poem voiced by its readers offer different forms of survival."],
  ].map(([from,to,label,kind,note]) => ({
    from,to,label,kind,note,books:[title],refs:refsOf([from,to]),
    locator:[...new Set([byId[from].locator,byId[to].locator])].join(" and "),
    ...(["below","star"].includes(from) && {certainty:from==="below"?"disputed":"inferred"}),
  }));
  const chronology = {
    basis:"Follow the order of disclosure in selected passages of A. S. Kline’s translation. The sisters’ flight at VI.667–674 also draws on the Latin. A memory enters at the moment of telling.",
    uncertainty:"The intervals measure steps in the telling. Calchas predicts nine years and Pythagoras describes five centuries. Neither figure dates the surrounding stories. Nestor and Mopsus share a single sighting.",
    travel:"At XII.429–535 follow the account of descent, the sight of a bird, then the name Mopsus gives it. Compare Anius at XIII.640–674. He saw the doves and cannot explain the change.",
    refs:indexes(sources),
  };
  function pathThrough(name,steps,note) {
    const ids = steps.split(" ");
    return {name,stops:ids.map(id => byId[id].name),refs:refsOf(ids),note};
  }
  return {
    name:"When the name comes",sources,
    note:"Sometimes the bird comes first. Minerva hears the magpies before she hears the story of the singers. At Troy the name Caeneus reaches the listeners long before they hear of the bird.",
    geography:{chart:"timeline",archetype:"chronicle",cartouche:[700,45],calendar:"Passages in reading order",
      annotations:[
        {at:[177,802],width:165,title:"The sleeper",text:"Mercury never finishes the tale for Argus. The reader hears what the guard misses. I.689–721."},
        {at:[391,220],width:93,title:"Two flights",text:"Woods and roofs in the Latin. Kline supplies the sisters’ names. VI.667–674."},
        {at:[615,254],width:135,title:"A face in the surf",text:"For the onlookers a wave could explain the movement. The narrator says Ceyx felt the kiss. XI.710–748."},
        {at:[851,776],width:128,title:"A disputed ending",text:"Mopsus denies the descent. Nestor saw the bird but credits Mopsus with its name. XII.429–535."},
        {at:[1212,209],width:129,title:"The shared nest",text:"The young phoenix carries its father’s tomb to the sun god’s temple. XV.391–417."},
      ],
      tracks,events,links,eras,axis:{ticks},chronology,scale:{unit:"passage",segments,xLeft:160,xRight:1349,breakGap:25}},
    places:{regions:{"From Argus to Scylla":[128,78,446,810],"Tales of Troy":[794,80,566,820]}},
    books:books(sources,"A step marks a change in what the reader learns. The sightings and speeches in the embedded stories belong to their tellers. Rival claims remain open in XII.429–535. The prayer and the poet’s prediction in XV.843–879 look ahead.",[
      pathThrough("Names in the branches","watchman eyes greeting contest magpies sisters hoopoe nisus ciris","I.622–721 to VIII.81–151. Trace eyes, voices and names across a change of body."),
      pathThrough("The unknown speaker","dream recognition waves halcyons diver aesacus","XI.650–795. A borrowed voice precedes an unmistakable body. A diving bird receives a name from an uncertain speaker."),
      pathThrough("At Achilles’ feast","armour swan feast trees below tawny hail eagle","XII.64–579. A recent victory brings back an older battle. Compare what Nestor saw with what he believes about Caeneus."),
      pathThrough("Life after the body","delos how doves peacock nesting phoenix star augustus readers","XIII.623–674 to XV.871–879. Anius describes a flight. Pythagoras passes on a report. Ovid predicts a future for his own voice."),
    ]),
  };
}
emit("-timeline", timeline);
