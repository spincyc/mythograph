// node tools/generators/snow-crash.js [data/snow-crash[-timeline|-cards]]
const fs = require("node:fs");
const path = require("node:path");
const K = require("../kit/shapes");
const { town } = require("../kit/map");
const { writeJSON, writeSheet } = require("../kit/write");
const { compile } = require("../data");
const { renderThumbSVG, plateLimit } = require("../build");

const group = "snow-crash", title = "Snow Crash";
const [sample, , university] = require("../../data/plates/stephenson.json")[group].sources.map(s => s[1]);
const page = p => sample + "#page=" + (p + 9);
const edition = "Penguin, 2022 ·";
const volume = { title, author: "Neal Stephenson", companion: group, category: "Science fiction", preview: [0, 0, 1400, 960] };
const all = sources => sources.map((_, i) => i);
const display = t => Math.floor(t / 60) + ":" + String(t % 60).padStart(2, "0");
const pool = 1517, approach = 1772, drop = 1794, limit = 1800;

function publish({ limits, routes = [], sources, ...sheet }) {
  const dir = process.argv[2] || path.join(__dirname, "../../data", sheet.id);
  if (path.basename(dir) !== sheet.id) return;
  const { spec } = writeSheet(dir, { ...volume, ...sheet, sources, books: [{ title, sources, limits, routes }] });
  if (sheet.anchors) {
    // Validate numeric positions first. Store shared vertices by name in the map.
    const keys = new Map(Object.entries(sheet.anchors).map(([id, point]) => [point, id]));
    const map = JSON.parse(fs.readFileSync(spec, "utf8"));
    writeJSON(spec, { ...map, anchors: sheet.anchors });
    for (const field of ["places", "land", "passages"]) {
      const named = JSON.stringify(sheet[field], (_, v) => keys.get(v) || v);
      writeJSON(path.join(dir, map[field]), JSON.parse(named));
    }
  }
  const [world] = compile({ spec }).worlds;
  const bytes = Buffer.byteLength(renderThumbSVG(world));
  if (bytes >= plateLimit(world)) throw Error("Oversize plate " + sheet.id);
  console.log(sheet.id, bytes, "/", plateLimit(world));
}

const { shape, line, box, ring, ribbon, place, times, smooth } = K;
const rust = "#df6637", steel = "#466786", gold = "#ffb44e", paper = "#f5ead2";

// Seven-segment LEDs. Endpoints refer to the box even after the car is gone.
function leds(x, y, seconds) {
  const digits = { 1:"bc", 2:"abged", 4:"fgbc", 5:"afgcd", 7:"abc", 9:"afgbcd" };
  const bar = [[0,0],[5,-5],[35,-5],[40,0],[35,5],[5,5]];
  const segments = { a:[0,0], b:[40,0,90], c:[40,40,90], d:[0,80], e:[0,40,90], f:[0,0,90], g:[0,40] };
  const light = pts => shape(pts, "roof", gold);
  return place(K.group([...display(seconds)].map((n,i) => {
    const at = [-120,-62,0,22,80][i];
    if (n === ":") return [-15,15].map(d => light(ring(0,40+d,5,5,8)));
    return [...digits[n]].map(s => {
      const [u,v,turn] = segments[s];
      return place(light(bar), at+u, v, { turn });
    });
  })), x, y-40);
}

// The car drawn in profile below the lip of the empty pool.
function wreck(x,y) {
  const rim = [[-170,-85],[-142,-85],[-128,-41],[-109,-14],[-78,0],[87,0],[113,-18],[126,-48],[133,-85],[170,-85]];
  return place(K.group(
    shape([...rim,[170,-69],[145,-69],[126,-9],[92,16],[-84,16],[-118,1],[-138,-23],[-154,-69],[-170,-69]],"cutaway","#b7b9ac","diagonal"),
    line(rim,3), line(K.offset(rim,6),1),
    place(K.group(
      shape([[-103,-44],[-57,-45],[-35,-70],[21,-70],[64,-43],[102,-38],[119,-32],[111,-20],[117,-13],[100,-8],[-95,-9]],"metal",steel),
      shape([[-46,-46],[-31,-65],[-10,-65],[-12,-46]],"glass",paper),
      shape([[-4,-46],[-3,-65],[18,-65],[49,-46]],"glass",paper),
      line([[14,-63],[11,-57],[21,-54],[18,-48],[21,-54],[32,-53]],1.4),
      shape(box(-96,-50,31,7),"roof",rust), line([[-105,-31],[83,-29],[115,-26]],2),
      [-60,75].map(dx => [shape(ring(dx,-18,19,19,20),"metal","#242329"),
        shape(ring(dx,-18,10),"interior",paper),shape(ring(dx,-18,5),"metal",steel)])
    ),6,-1),
    times(5, i => line([[124,-44],[133+i*7,-52-i%3*8]],1.7))
  ), x, y);
}

// A skater in profile with an upright box, knee pads and the articulated
// treads described on pp. 33–34. The pose and colours are illustrative.
function skater(x,y) {
  const wheel = u => K.group(
    shape(ring(u,0,19,19,24),"interior",paper),
    times(12,i => place(K.group(line([[0,0],[0,-19]],1.6),line([[-4,-19],[4,-19]],3)),u,0,{turn:i*30})),
    shape(ring(u,0,6),"roof",rust));
  return place(K.group(
    shape([[-102,-35],[-75,-26],[78,-26],[101,-36],[104,-30],[81,-18],[-78,-18],[-105,-29]],"metal",steel),
    wheel(-64),wheel(65),
    shape([[-21,-91],[63,-113],[74,-102],[53,-43],[75,-36],[76,-26],[26,-26],[23,-40],[41,-81],[-7,-59]],"metal",steel),
    shape([[-33,-91],[18,-61],[13,-53],[-32,-39],[-16,-29],[-75,-26],[-72,-45],[-32,-61],[-57,-78]],"roof",rust),
    shape([[-71,-43],[-41,-45],[-18,-35],[-16,-28],[-75,-26]],"interior",paper),
    shape(ring(3,-62,14,12),"metal",steel),
    shape([[-53,-77],[-56,-100],[-18,-143],[21,-150],[45,-139],[37,-105],[-17,-81]],"roof",rust),
    shape([[24,-147],[26,-167],[44,-177],[58,-158],[55,-149],[62,-143],[53,-140],[50,-132],[40,-133]],"interior",paper),
    shape([[16,-164],[30,-181],[49,-182],[60,-170],[58,-159],[38,-157],[12,-143],[-38,-145],[2,-154]],"metal",steel),
    shape([[39,-164],[61,-161],[58,-149],[43,-150]],"roof",gold),
    shape([[-80,-145],[-16,-156],[-5,-97],[-68,-85]],"interior",paper),
    shape([[-80,-145],[-87,-138],[-75,-80],[-68,-85]],"metal",steel),
    shape(ring(-44,-121,19),"roof",rust), shape([[-44,-121],[-27,-136],[-24,-116]],"interior",paper),
    shape([[3,-142],[20,-138],[7,-106],[-54,-90],[-59,-102],[-8,-120]],"metal",steel),
    line([[-66,-105],[-57,-99],[-52,-96]],3),
    times(4,i => line([[-106-i*9,-112+i*17],[-198-i%2*26,-112+i*17]],i%2?1:2))
  ),x,y);
}

// Wing tips and the square box. The landing is the book’s test of delivery.
function landing(x,y) {
  const shoe = u => place(K.group(
    shape([[-13,-88],[35,-88],[35,-23],[-13,-23]],"foundation",steel),
    shape([[-11,-44],[36,-46],[44,-9],[42,0],[-64,0],[-61,-16],[-28,-24]],"metal","#503934"),
    line([[-65,-7],[44,-7]],2.2),
    line([[-41,-20],[-31,-10],[-20,-18],[-12,-8]],1.2),
    times(4,i => line([[-26+i*5,-25-i*4],[-14+i*5,-21-i*4]],1.2))
  ),u,0);
  return place(K.group(shoe(72),shoe(-39),
    shape([[-144,-44],[18,-36],[88,-57],[-83,-65]],"interior",paper),
    shape([[-144,-44],[18,-36],[18,-22],[-144,-30]],"roof",rust),
    shape([[18,-36],[88,-57],[88,-43],[18,-22]],"metal",steel),
    shape(ring(-40,-49,31,8,22),"roof",rust),
    times(4,i => line([[-115+i*17,-73],[-125+i*14,-93-i%3*9]],1.6))
  ),x,y);
}

// The van offers steel underneath. The next driver’s car offers its trunk.
function tow(x,y,van) {
  const back = van ? [-58,-12] : [-58,-29];
  return place(K.group(
    shape(van ? [[-58,-42],[22,-42],[44,-24],[56,-20],[56,-9],[-58,-9]] :
      [[-58,-29],[-34,-29],[-16,-40],[12,-40],[36,-27],[58,-23],[58,-9],[-58,-9]],"metal",steel),
    shape([[-13,-36],[12,-36],[29,-26],[-13,-26]],"interior",paper),
    van && shape(box(-51,-36,32,12),"interior",paper),
    [-36,33].map(u => [shape(ring(u,-10,10),"metal","#282a2d"),shape(ring(u,-10,5),"roof",gold)]),
    shape(ring(...back,5),"roof",rust),
    line([back,[-85,back[1]+4],[-122,back[1]+4]],2.5),
  ),x,y);
}

function delivery() {
  const sources = [18,19,20,21,33,34,35,36,37,38,39].map(page);
  const anchors = {
    heritage:[83,845], strawbridge:[232,666], pool:[234,449], mews:[442,516],
    lawn:[497,639], cottage:[666,674], junction:[802,799], exit:[1000,643],
    oahu:[1166,711], gate:[1260,567], drive:[1166,449],
  };
  const a = anchors, turns = {
    strawbridge:[[83,728],[97,694],[132,666]],
    pool:[[232,574],[205,518],[242,482]],
    mews:[[303,454],[345,478],[381,514]],
    lawn:[[489,516],[523,540],[526,576]],
    cottage:[[540,659],[603,650]],
    junction:[[762,709],[802,767]],
    exit:[[844,800],[909,782],[954,734]],
    oahu:[[1059,685],[1096,715],[1136,706]],
    gate:[[1228,675],[1260,622]],
    drive:[[1260,527],[1249,486],[1193,480]],
  };
  const stops = [
    ["heritage","Heritage Boulevard",[21,32],"Two abreast",18,[0],"Y.T. swings up beside Hiro’s car. He still has the order. She has a line on his bumper.", "sticker"],
    ["strawbridge","Strawbridge Place",[23,-19],"A shortcut",19,[1],"The car turns into the dead end. Hiro expects a familiar way through the yards."],
    ["pool","Dry pool",[-22,25],"25:17 · Car stopped","19–20",[1,2],"A fence gives way. The far wall of the empty pool stops Hiro. The glowing numbers belong to the pizza behind his head.", "pool"],
    ["mews","Homedale Mews",[19,-20],"Downhill", "33–34",[4,5],"After a look at the Metaverse, the story picks up Y.T. on the turf. She rolls down a driveway and looks for a tow."],
    ["lawn","Wheel tracks",[-21,17],"A mark in the grass",34,[5],"The board cuts across a lawn. Each foot on a wheel leaves a hexagon. The RadiKS stamp in the dog scat tells us which came first."],
    ["cottage","Cottage Heights Road",[11,-32],"A tow from a van","35–36",[6,7],"The magnet catches the van’s frame. The imagined thoughts of the driver are Y.T.’s own invention."],
    ["junction","Bellewoode Valley Road",[-11,32],"The sharp turn","36–37",[7,8],"The driver brakes at the T. Y.T. reels in, shoots past the van and lets go. The van hits the street sign."],
    ["exit","Mews exit",[-20,-14],"Under the gate",37,[8],"Y.T. ducks under the barrier. At the next enclave, a different gate will open for her."],
    ["oahu","Oahu Road",[17,23],"A second tow","37–38",[8,9],"After a turn on the median barrier she sticks the magnet on the trunk of a passing car."],
    ["gate","White Columns",[-23,-14],"A visa",38,[9],"A barcode on Y.T.’s chest opens the gate of the segregated enclave. Once inside she still has speed to spare.","approach"],
    ["drive","5 Oglethorpe Circle",[-22,17],"29:54 · On the shoes","38–39",[9,10],"The neighbours watch for a delivery car. Y.T. coasts up the drive and drops the box on Mr. Pudgely’s wing tips.","drop"],
  ];
  const settlements = {}, visits = [], passages = [], roads = [], scene = [];
  const link = id => ({ label: "Read the pizza clock", hash:"#snow-crash-timeline?event="+id });
  for (const [i,[key, placeName, offset, label, pages, refs, note, event]] of stops.entries()) {
    settlements[placeName] = { at:a[key], offset, major:["heritage","pool","gate","drive"].includes(key) };
    visits.push({ id:(i<=2?"car/":"board/")+key, place:placeName, label,
      locator:edition+(String(pages).includes("–")?" pp. ":" p. ")+pages, refs, note, ...(event && {links:[link(event)]}) });
    if (!i) continue;
    const start = stops[i-1];
    passages.push({ from:start[1], to:placeName, directed:true, via:turns[key] });
    const points = [a[start[0]],...turns[key],a[key]];
    roads.push({ points,kind:i<3?"street":i<6?"track":key==="oahu"?"highway":"avenue" });
    const surface = smooth(points,18);
    scene.push(shape(ribbon(surface,16),"interior", i<=2 ? "#bb8678" : "#e1cb98"));
    const j = Math.floor(surface.length/2);
    scene.push(shape(K.arrow(surface.slice(j-2,j+2),{tail:5,neck:6,head:21,length:16}),"roof",i<=2?rust:steel));
  }
  const route = (name,tint,visits,note) => ({ name,tint,major:true,stops:visits.map(v=>v.place),visits,
    refs:[...new Set(visits.flatMap(v=>v.refs))],note });
  const transfer = { id:"board/pool", place:"Dry pool", label:"The hatch opens", locator:edition+" pp. 20–21", refs:[2,3],
    note:"Hiro gives Y.T. the address. She takes the pizza, then his business card. Both pass through the pool. Only one has to reach White Columns.",
    links:[link("pool"),{label:"Hiro’s business card",hash:"#snow-crash-cards?item=business"}] };
  const routes = [
    route("Hiro’s car",rust,visits.slice(0,3),"The shortcut ends against the wall of a dry pool. Hiro can tell Y.T. where to go even though he cannot drive her there."),
    route("Y.T.",steel,[transfer,...visits.slice(3)],"From the pool to the customer, Y.T. borrows speed from a van and then a car. The clock travels under her arm."),
  ];
  // Two gates and two stubs of Bellewoode Valley Road at the T.
  roads.push({points:[[526,576],[566,576]],kind:"street"},
    {points:[[658,799],a.junction],kind:"street"},
    {points:[[962,603],a.exit,[1286,839],[1359,881]],kind:"highway"});
  scene.push(leds(234,108,pool),leds(1166,108,drop),
    line([[234,208],[234,238],[530,238]],2),line([[870,238],[1166,238],[1166,208]],2),
    wreck(234,393),skater(734,485),landing(1166,393),tow(601,760,true),tow(1030,839,false));
  // The same rubber hexagon is repeated to show direction, not a count.
  for (let i=0;i<7;i++) scene.push(shape(ring(432+6*i,558+12*i,6,6,6),"metal",gold));
  for (const [x,y] of [a.exit,a.gate]) {
    for (const d of [-1,1]) scene.push(shape(box(x+d*26-5,y-6,10,12),"roof",rust));
    scene.push(line([[x-22,y],[x+22,y]],2),line([[x-22,y-4],[x+22,y-4]],1.5));
  }
  const blocks = [
    ...town([132,580],{cols:2,rows:2,block:[39,29],street:12}).blocks,
    ...town([332,570],{cols:2,rows:2,block:[47,31],street:12}).blocks,
    ...town([301,727],{cols:4,rows:1,block:[45,34],street:14}).blocks,
    ...town([693,556],{cols:4,rows:1,block:[45,34],street:12}).blocks,
    ...town([1064,547],{cols:2,rows:2,block:[43,29],street:12}).blocks,
    ...town([1183,846],{cols:3,rows:1,block:[50,33],street:12,turn:34}).blocks,
  ];
  const titles = {
    "Hiro · The car stops":[234,193,0,21,"plain"],"Y.T. · Six seconds left":[1166,193,0,21,"plain"],
    [drop-pool+" seconds"]:[700,249,0,37,"polity"],"The clock stays with the pizza":[700,280,0,19,"chamber"],
    "The Mews at Windsor Heights":[388,809,0,18,"region"],
    "A shortcut by car":[257,904,0,19,"chamber"],"First tow · Van":[564,785,0,16,"chamber"],"Second tow · Car":[1004,864,0,16,"chamber"],
    "Two tows by skateboard":[789,905,0,20,"chamber"],
  };
  return {id:group, name:"One pizza, two couriers", sources, routes, anchors, passages, land:{roads,blocks}, scene:K.group(scene),
    geography:{chart:"land",survey:true,night:true,cartouche:[700,61]},places:{settlements,titles},
    note:"Start at Heritage Boulevard, lower left. Hiro’s shortcut ends in the pool. Y.T. carries the box the rest of the way. The two displays above belong to that one order. Their difference includes the conversation in the pool.",
    limits:"Penguin, 2022, chapters 2 and 4. The bends, buildings and distances are schematic. The text follows Y.T. out of the pool onto the grass and resumes on the grass after chapter 3. No street number identifies the pool."};
}
publish(delivery());

function clock() {
  const sources = [13,15,18,20,21,38,39].map(page);
  const first = 1200;
  const readings = [
    ["chute", "Twenty minutes old", first, "box", 13, [0],
      "The kitchen has used up two thirds of the guarantee before Hiro even sees the order. The pizza arrives in the car through a hatch."],
    ["echo", "Windshield lights up", first, "car", 13, [0],
      "One number glows in two places. The display facing Hiro repeats the reading on the box in the rack."],
    ["traffic", "A slowdown ahead", 1326, "car", 15, [1],
      "The windshield gives the elapsed time. The late delivery Hiro pictures belongs to his fears. He thinks about a shortcut."],
    ["sticker", "A second sticker", 1463, "car", 18, [2],
      "As the skater comes alongside on Heritage Boulevard, the time left to shake her off and deliver the pizza has dwindled to five minutes and thirty-seven seconds."],
    ["pool", "Behind Hiro’s head", pool, "box", 20, [3,4],
      "After the crash the box still shows the elapsed time. Y.T. asks for the address. The hatch opens. She takes the pizza and then a card before leaving the pool."],
    ["stopped", "Car at rest", pool, "car", 20, [3],
      "By this reading the car is already motionless in the pool. The display gives no instant of impact."],
    ["approach", "Inside White Columns", approach, "skater", 38, [5],
      "The gate has already opened for Y.T. when we next see the LEDs. The waiting neighbours can see all the way to Oahu Road. Where is the car?"],
    ["drop", "On the wing tips", drop, "box", 39, [6],
      "Y.T. can still read the box in the glare from above. It lands on Mr. Pudgely’s shoes with six seconds to spare."],
    ["hand", "Y.T. lets go", drop, "skater", 39, [6],
      "The skater and her customer meet at the top of the drive. From the last reading inside White Columns to this one, only twenty-two seconds have passed."],
  ];
  const events = readings.map(([id,name,t,track,p,refs,note],i) => ({
    id,name,track,t,date:display(t),clockValue:display(t),books:[title],major:true,
    locator:edition+" p. "+p,refs,note,readingOrder:i+1,
  }));
  const tracks = [
    {id:"car",label:"Hiro",weight:1.3,sublabel:"The car",kind:"personal",tint:"#286986"},
    {id:"box",label:"The pizza",sublabel:"One timer",kind:"thread",tint:"#a34333"},
    {id:"skater",label:"Y.T.",sublabel:"The board",kind:"personal",tint:"#328269"},
  ];
  const span = (track,t0,t1,label,note) => ({
    id:track+"-"+t0+"-"+t1,label,note,track,t0,t1,books:[title],kind:"location",h:32,tint:tracks.find(r=>r.id===track).tint,
  });
  const spans = [
    span("box",first,drop,"One order, two couriers","The LEDs count up on the box from pickup to delivery (pp. 13, 20, 38–39)."),
    span("box",first,1326,"126 s · To the warning","From pickup to the first news of a slowdown (pp. 13–15)."),
    span("box",1326,1463,"137 s · To Heritage","The next reading comes as Hiro tries to outrun his passenger (pp. 15–18)."),
    span("box",1463,pool,"54 s · To the pool","Between the sticker and the display in the pool (pp. 18–20)."),
    span("box",pool,drop,"277 s · Two couriers","The display gives one interval for the conversation, transfer and ride (pp. 20–21, 38–39)."),
    span("car",first,pool,"Pickup to pool","The readings bracket Hiro’s shortcut. His car has stopped by the second mark (pp. 13–20)."),
    span("skater",pool,approach,(approach-pool)+" s · Talk and travel","Between the two readings Y.T. speaks to Hiro, takes the pizza, skates out and passes the gate (pp. 20–21 and 33–38)."),
    span("skater",approach,drop,"22 s","From the display inside White Columns to the drop on the driveway (pp. 38–39)."),
  ];
  const links = [{
    from:"pool",to:"drop",kind:"causal",channel:"top",label:(drop-pool)+" seconds",books:[title],
    locator:edition+" pp. 20–21 and 38–39",refs:[3,4,5,6],
    note:"Without a second carrier, the pizza would still be in the pool. The interval between readings includes the conversation and both tows.",
  }];
  // Use explicit elapsed ticks. A time-of-day dial would wrap at 24:00.
  const ticks = times(11, i => ({t:first+i*60,label:display(first+i*60),major:true}));
  const sync = (t,other,label) => ({id:"echo-"+t,t,label,tracks:["box",other],kind:"meeting"});
  const geography = {
    chart:"timeline", archetype:"clock",cartouche:[280,36],calendar:"Elapsed minutes and seconds",
    chronology:{
      basis:"The box is twenty minutes old when Hiro picks it up. The windshield echoes its timer. Six readings follow the order from the chute to Mr. Pudgely’s shoes.",
      uncertainty:"The 277 seconds after the pool include the conversation. The next reading comes inside White Columns. Neither the change of hands nor the gate scan has an exact time.",
      travel:"Count from the box in the pool to the one on the shoes. The first 255 seconds include the conversation and the ride through the gate. Y.T. has another 22 seconds to go. Together they make 277, with six to spare.",refs:all(sources),
    },
    clock:{t0:first,t1:limit,format:"mm:ss",stepMajor:60,stepMinor:30,
      phases:[{t0:first,t1:pool,label:"Pickup to pool"},{t0:pool,t1:limit,label:"Pool to deadline"}],
      chimes:[first,pool,approach,drop].map(t=>({t,label:display(t),major:true})),
    },
    dynamic:{projections:["clock-strip","reading"],timeUnit:"seconds",playheadLabel:"The pizza clock"},
    axis:{label:"Minutes and seconds",ticks}, tracks,spans,events,links,
    synchronies:[sync(first,"car","Two displays"),sync(pool,"car","At rest"),sync(drop,"skater","Delivery")],
  };
  return { id:group+"-timeline", name:"The pizza clock",geography,sources,
    routes:[{name:"Six readings",stops:["chute","traffic","sticker","pool","approach","drop"].map(id=>events.find(e=>e.id===id).name),
      refs:all(sources),note:"Follow the digits from the windshield to the box. The last two readings are only twenty-two seconds apart."}],
    note:"Read the box in minutes and seconds. It starts the trip at 20:00. Compare the last reading in the car with the one at the door. Chapter 3 leaves the delivery for the Metaverse. Chapter 4 returns to the lawn.",
    limits:"Penguin, 2022, pp. 13–21 and 33–39. The deadline is a limit. The car has already stopped by 25:17. The interval to 29:32 includes conversation at the pool." };
}
publish(clock());

function cards() {
  const spec = [];
  const sources = [page(20),page(21),page(39),university];
  const claim = (id,name,locator,refs,note) => ({id,name,locator,refs,note,books:[title]});
  const words = (x,y,text,size,tint="ink",style="label") => spec.push({mark:"text",at:[x,y],text,size,tint,style});
  const rule = (points,tint,weight=2,line="solid") => spec.push({mark:"rule",points:points.map(p=>p.map(K.round)),weight,tint,line});
  const card = (x,y,w,h,title,size,tint,info) => spec.push({
    mark:"card",box:[x-w/2,y-h/2,w,h],title,shape:"plain",size,tint,...info,
  });
  const join = (from,to,tint,info,more) => spec.push({mark:"link",from,to,arrow:"end",tint,weight:4,...info,...more});
  const poolside = edition + " pp. 20–21", delivery = edition+" pp. 20–21, 39";
  const first = "Black Sun · Juanita hands over her card", second = "Black Sun · Da5id opens his sample";
  const red = "red", teal = "teal", gold = "gold";
  words(887,68,"At the pool",18,gold,"heading");
  words(887,125,"Two things leave the car",53);
  words(887,167,"Only one has a deadline",26,red,"caption");

  // One sender and a common recipient. The two arcs separate the load
  // tucked under an arm from the thing that goes in a pocket.
  card(184,302,232,80,"Hiro",60,"ink",claim("driver","Hiro in the pool",poolside,[0,1],
    "Hiro can give the courier two addresses. He tells her where the pizza goes. Then he gives her a way to reach him."));
  words(184,399,"The driver stays behind",22,"ink","caption");
  card(1216,302,232,80,"Y.T.",60,"ink",claim("courier","Y.T. in the pool",poolside,[0,1],
    "She takes the order on one pass across the pool and the card on another. Before departure she tells Hiro her own name."));
  words(1216,399,"The skater takes both",22,"ink","caption");
  const handovers = [
    ["pizza","The pizza box",236,red,"Under her arm","The order goes to Mr. Pudgely",delivery,[0,1,2],
      "The address belongs to the customer. Y.T. pulls the box out of the car and carries it sideways. At 29:54 it lands on his shoes."],
    ["business","His business card",389,teal,"In her pocket","Y.T. keeps Hiro’s name",poolside,[0,1],
      "On one side is the driver’s name. On the other are several ways of reaching him, including a Metaverse address. Y.T. puts the card away."],
  ];
  for (const [id,name,y,tint,where,what,locator,refs,note] of handovers) {
    card(700,y,404,60,name,41,tint,claim(id,name,locator,refs,note));
    words(700,y+54,where,23,"ink","caption");
    join("driver",id,tint,claim("out-"+id,id==="pizza"?"Hiro opens the hatch":"Hiro reaches out",poolside,[0,1],
      id==="pizza"?"Y.T. asks for the destination before Hiro opens the hatch.":"The white card comes through the broken window."),
      {bend:"arc",via:[[390,y]]});
    join(id,"courier",tint,claim("in-"+id,what,locator,refs,note),
      {bend:"arc",via:[[1010,y]]});
  }
  // Keep the two digital objects separate when one handler is selected.
  rule([[48,497],[425,497]],gold,2);
  words(700,507,"Two cards at the Black Sun",32);
  rule([[975,497],[1352,497]],gold,2);

  const chip = (y,tint,teeth) => {
    // Clipped corners and contact pads are schematic emblems.
    const outline = [[489,y-69],[870,y-69],[911,y-28],[911,y+69],[530,y+69],[489,y+28],[489,y-69]];
    rule(outline,tint,4);
    for (const i of teeth) {
      const x = 520+i*17;
      rule([[x,y-70],[x,y-54],[x+8,y-54],[x+8,y-70]],tint,2);
      rule([[1392-x,y+70],[1392-x,y+54],[1400-x,y+54],[1400-x,y+70]],tint,2);
    }
  };
  chip(633,teal,[0,1,2,3,4,5]);
  chip(838,red,[0,2,5,6,7,10,12,13,15,16,18,19]);
  words(211,579,"First · A gift",18,teal,"heading");
  card(211,633,284,61,"Juanita",46,teal,claim("juanita","Juanita’s gift",first,[3],
    "She hands over a hypercard containing the Librarian and footage of L. Bob Rife. Hiro has it before Da5id opens anything."));
  card(700,633,436,63,"The Librarian",40,teal,claim("librarian","The Librarian",first+" · Later, the Librarian names its programmer",[3],
    "The Librarian identifies Emanuel Lagos as its programmer. Juanita passes the program to Hiro, who can continue the research."));
  card(1189,633,279,61,"Hiro",46,teal,claim("research","Hiro receives the research",first,[3],
    "Hiro already has Juanita’s card when the other sample comes into play. The two objects have different contents and different handlers."));
  words(1189,692,"He also gets footage of Rife",21,"ink","caption");
  words(700,740,"Emanuel Lagos wrote the program",20,teal,"caption");
  join("juanita","librarian",teal,claim("gift","What Juanita gives",first,[3],
    "The research reaches Hiro by way of Juanita. She gives him access to a program written by Lagos."));
  join("librarian","research",teal,claim("received","Who takes the card?",first,[3],
    "The first transfer puts the Librarian in Hiro’s hands. The program helps him pursue Lagos’s investigation."));

  words(211,785,"Then · Exposure",18,red,"heading");
  card(211,838,284,62,"Da5id",46,red,claim("da5id","Da5id’s own sample",second,[3],
    "The second object belongs to Da5id. He opens it himself after the handoff to Hiro."));
  card(700,838,436,63,"Snow Crash",40,red,claim("sample","A separate sample",second,[3],
    "The title of the novel now names the sample Da5id opens. The route of Juanita’s card ended with Hiro."));
  card(1189,838,283,62,"Mercy hospital",35,red,claim("mercy","Da5id at Mercy","Mercy · Hiro at the bedside",[3],
    "Hiro later sees Da5id in a hospital bed. The man outside the Metaverse bears the consequences of what his avatar opened."));
  words(1189,899,"Hiro sees him later",21,"ink","caption");
  join("da5id","sample",red,claim("opened","Who opens the sample?",second,[3],
    "It is Da5id who opens the sample. He does so after Juanita has given Hiro the other card."),{label:"opens",size:21});
  join("sample","mercy",red,claim("later","A later sighting",second+" · Mercy, hospital visit",[3],
    "The broken line skips to Hiro’s visit. It follows Da5id’s condition, without suggesting that a card travelled to the hospital."),{line:"dashed"});
  return {id:group+"-cards", name:"What changes hands?",sources,
    geography:{chart:"diagram",archetype:"board",cartouche:[231,115],subtitle:"From the pool to the Black Sun",spec,preferDark:true},
    note:"At the pool two things pass between the same two people. At the Black Sun the cards go separate ways. Read the gift before the exposure. The dashes lead to a later sighting.",
    limits:"Penguin, 2022, pp. 20–21 and 39. The order at the Black Sun follows the passage recorded from the Masaryk University course text. The card designs are symbolic. The two scenes have no common clock." };
}
publish(cards());
