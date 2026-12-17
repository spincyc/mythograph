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
    [-0.53,51.43], [-0.47,51.39], [-0.46,51.379], [-0.419,51.394], [-0.37,51.41], [-0.344,51.401], [-0.32,51.4], [-0.32,51.41],
    [-0.31,51.42], [-0.32,51.43], [-0.32,51.44], [-0.31,51.45], [-0.308,51.458], [-0.319,51.471], [-0.298,51.484], [-0.28,51.484],
    [-0.26,51.471], [-0.248,51.485], [-0.233,51.489], [-0.218,51.469], [-0.196,51.464], [-0.174,51.481], [-0.129,51.486],
    [-0.117,51.509], [-0.08,51.51], [-0.04,51.5], [-0.01,51.49], [0.02,51.5], [0.05,51.49], [0.07,51.49], [0.1,51.512],
    [0.13,51.5], [0.15,51.51], [0.17,51.5], [0.19,51.48], [0.2,51.48], [0.27,51.46], [0.31,51.47],
    [0.32,51.47], [0.34,51.45], [0.36,51.45], [0.38,51.45],
  ],
];

// OS Open Rivers (October 2026), WatercourseLink, name1. Join named
// reaches, reproject from EPSG:27700, simplify at about 0.005 degrees,
// then match mouths and junctions to the smaller-scale Natural Earth lines.
// Contains Ordnance Survey data © Crown copyright and database right 2026.
const tributaries = [
  // The Wey at the battle (I.12), then the Mole and Wandle (II.9).
  [[-.555,51.26],[-.549,51.266],[-.534,51.273],[-.549,51.285],[-.542,51.302],[-.518,51.303],
   [-.503,51.307],[-.475,51.316],[-.481,51.324],[-.461,51.335],[-.465,51.341],[-.466,51.356],
   [-.476,51.362],[-.468,51.368],[-.46,51.379]],
  [[-.335,51.26],[-.333,51.27],[-.32,51.273],[-.332,51.279],[-.328,51.291],[-.356,51.302],
   [-.36,51.312],[-.397,51.314],[-.394,51.319],[-.412,51.325],[-.43,51.317],[-.44,51.325],
   [-.42,51.329],[-.425,51.337],[-.416,51.352],[-.392,51.351],[-.396,51.361],[-.378,51.369],
   [-.378,51.381],[-.369,51.396],[-.344,51.401]],
  [[-.137,51.372],[-.155,51.372],[-.164,51.387],[-.185,51.399],[-.184,51.408],[-.181,51.42],
   [-.191,51.433],[-.196,51.464]],
  // Roding, Can, Chelmer, Blackwater and Crouch across the Essex flight.
  [[.293,51.81],[.292,51.798],[.3,51.796],[.296,51.781],[.307,51.77],[.3,51.766],[.298,51.748],
   [.28,51.745],[.275,51.728],[.256,51.712],[.255,51.69],[.232,51.683],[.239,51.674],[.215,51.675],
   [.209,51.662],[.192,51.661],[.19,51.653],[.161,51.661],[.126,51.658],[.072,51.639],[.051,51.623],
   [.054,51.617],[.038,51.593],[.04,51.575],[.067,51.556],[.076,51.531],[.092,51.526],[.1,51.512]],
  [[.328,51.81],[.342,51.801],[.338,51.789],[.35,51.779],[.406,51.769],[.425,51.74],[.482,51.729]],
  [[.458,51.81],[.466,51.804],[.461,51.798],[.478,51.784],[.484,51.764],[.474,51.742],[.482,51.729],
   [.5,51.73],[.518,51.726],[.522,51.743],[.535,51.745],[.573,51.752],[.599,51.75],[.615,51.742],
   [.644,51.747],[.662,51.743],[.686,51.733],[.7,51.72]],
  [[.672,51.81],[.66,51.806],[.641,51.774],[.658,51.751],[.675,51.737],[.686,51.742],[.709,51.729],[.73,51.729]],
  [[.409,51.61],[.427,51.592],[.481,51.613],[.521,51.611],[.534,51.62],[.57,51.622],[.588,51.628],
   [.642,51.632],[.657,51.637],[.712,51.635],[.765,51.638],[.795,51.624],[.9,51.619],[.91,51.62]],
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
    ["Ottershaw",2640840,-0.52752,51.36262],
    ["Maybury",13267570,-0.53566,51.32139],
    ["Horsell",2646566,-0.57215,51.32123],
    ["Old Woking",10104047,-0.54163,51.30215],
    ["Send",2638207,-0.52666,51.28875],
    ["Ockham",2641092,-0.46074,51.29917],
    ["Waterloo Bridge",6619910,-0.11692,51.5086],
    ["Mortlake",11551058,-0.26749,51.46945],
    ["Putney",2639835,-0.21814,51.46072],
    ["Wimbledon Common",2633865,-0.23355,51.43665],
    ["The Serpentine",10174595,-0.16643,51.50524],
    ["Harrow Road",12048417,-0.19947,51.52661],
    ["Clapham Junction",6929937,-0.1705,51.4646],
    ["Wimbledon",6953908,-0.2043,51.4232],
    ["Walton-on-Thames",6953806,-0.4143,51.3728],
  ]) pins[name] = [lon,lat,"GeoNames (CC BY 4.0)","https://www.geonames.org/"+id+"/"];
  const sources = [pg,"https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-land/",
    "https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-rivers-lake-centerlines/",
    "https://www.ordnancesurvey.co.uk/products/os-open-rivers",
    "https://download.geonames.org/export/dump/"];
  const frame = flat([0,0,1400,696],bounds);
  const controls = [], anchors = {}, settlements = {}, details = [];
  const points = [
    ["Byfleet",[14,9]],["Weybridge",[-18,-8]],["Upper Halliford",[-21,-44]],
    ["Ottershaw",[-15,-16]],["Horsell Common",[0,-22]],["Maybury",[17,8]],
    ["Woking",[-21,17],2.6],["Horsell",[-18,-13],3],["Old Woking",[-12,15],2],
    ["Send",[6,20],1.8],["Leatherhead",[21,7]],["Ripley",[0,21],2.5],
    ["Pyrford",[1,-22],3.3],["Ockham",[17,-9],2],["Byfleet station",[-21,-16],2.3],
    ["Waterloo Bridge",[23,-7],2.7],["Waterloo",[26,37]],["Stanmore",[-20,-4]],
    ["Mortlake",[-26,-18],2.7],["Roehampton vicinity",[-11,22],2.9],["Putney",[20,22],2.1],
    ["Wimbledon Common",[-24,28],2.1],["Fulham",[-16,-16],2.4],["South Kensington",[-20,10],2.5],
    ["The Serpentine",[-10,-14],3.5],["Baker Street",[-6,15],3.2],["Harrow Road",[-19,-10],2],
    ["Primrose Hill",[-19,-4]],["Clapham Junction",[26,5],2],["Wimbledon",[26,24]],
    ["Walton-on-Thames",[22,10],2],["Bushey Park",[18,-8],2.3],
    ["Trafalgar Square",[32,-8]],["Chalk Farm",[23,3]],["Edgware",[19,10]],
    ["Chipping Barnet",[17,-13]],["East Barnet vicinity",[23,18],1.8],
    ["Chelmsford",[0,-29]],["Tillingham",[-21,25]],
    ["Sunbury",[12,28],2.8],["Hampton Court",[30,39]],
    ["Twickenham",[-23,-7],1.6],["Richmond Bridge",[-25,-22]],
    ["East Sheen",[-14,28],1.8],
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
  // Generalise the rail corridor by its modern station positions in the
  // GeoNames GB gazetteer. These points control bends only. II.9 names
  // the places seen from the carriage, without saying the train stopped.
  const railBends = {
    "Waterloo":[[-.1229,51.4854],[-.147,51.4748]],
    "Clapham Junction":[[-.1877,51.4424]],
    "Wimbledon":[[-.2299,51.4094],[-.256,51.4039],[-.2803,51.3988],[-.3044,51.3926],[-.3526,51.38],[-.3898,51.3768]],
    "Walton-on-Thames":[[-.4575,51.3616]],
  };
  const routes = [], roads = [], passages = [], marked = new Set();
  function journey(name,tint,time,note,visits) {
    routes.push({name,tint,time,note,major:true,visits,stops:visits.map(v=>v.place),
      refs:[...new Set([1,2,3,...(visits[0].id.startsWith("rail/") ? [4] : []),...visits.flatMap(v=>v.refs)])].sort((a,b)=>a-b)});
    for (const [i,{place:to}] of visits.entries()) {
      const [x,y] = anchors[to];
      const r = !settlements[to].major ? 2.7 :
        ["Chalk Farm","Primrose Hill","Trafalgar Square","Waterloo"].includes(to) ? 3.5 : 6;
      if (!marked.has(to)) {
        marked.add(to);
        details.push(shape(ring(x,y,r+2,r+2,18),"interior","#f6e8c6"),shape(ring(x,y,r,r,18),"metal",tint));
      }
      if (!i) continue;
      const from = visits[i-1].place;
      if (passages.some(p=>p.from===from && p.to===to)) continue;
      if (from==="Trafalgar Square") {
        passages.push({from,to,directed:true,break:"I.14–16. After looking for news in the direction of Victoria he returns to his rooms. The next scene here picks him up in the Monday exodus."});
        continue;
      }
      // Links between named localities are schematic. The middle of the
      // river leg follows the generalised Thames below Shepperton Lock.
      const [a,b] = anchors[from], [dx,dy] = [x-a,y-b];
      const rail = visits[i].id.startsWith("rail/") && railBends[from];
      const via = rail ? rail.map(pt=>frame.at(...pt)) : from==="Chelmsford" ? [[1010,146],[1124,186]] :
        from==="Weybridge" ? [frame.at(-.46,51.379),frame.at(-.433,51.389)] :
        from==="Chipping Barnet" ? [frame.at(-.19,51.66),frame.at(-.16,51.651)] :
        from==="Baker Street" ? [frame.at(-.162,51.532),frame.at(-.177,51.532)] :
        [[round(a+dx*.47+dy*.065),round(b+dy*.47-dx*.065)]];
      const water = from==="Weybridge";
      passages.push({from,to,directed:true,via,mode:water?"river":"land"});
      roads.push({kind:water?"sealane":rail?"rail":"track",points:[anchors[from],...via,anchors[to]],minZoom:1});
    }
  }
  journey("The first pit",river,"I.1–7 · Before the alarm and on Friday","The narrator remembers a night with Ogilvy. The next scenes follow his repeated visits to the common. The opening line joins scenes separated by several days.",[
    visit("pit/vigil","Ottershaw","An invitation","I.1 · 203–12, 239–54","He meets Ogilvy at Ottershaw. The astronomer invites him to watch Mars that night. They can see the town below them. The pin leaves the observatory unplaced.","vigil","Through the telescope"),
    visit("pit/study","Maybury","An open blind","I.2 · 321–30, 443–48","Facing Ottershaw, the study window could have given him a view of the falling star. He misses it. A newspaper boy brings the story to the gate.","missed","Who saw it?"),
    visit("pit/morning","Horsell Common","The silent cylinder","I.2–3 · 443–48, 457–76, 496–503","He walks to the sand pits. Boys hang about and the cylinder seems still. By eleven he has begun imagining what might be inside.","find","Ogilvy’s earlier visit"),
    visit("pit/work","Maybury","A morning lost","I.3 · 496–505","The narrator walks home. He cannot settle to his work. By the afternoon London has picked up the story.","wire","The news travels"),
    visit("pit/diggers","Horsell Common","Keeping the crowd back","I.3 · 515–52","A crowd has gathered round the workmen. Ogilvy asks for help in getting a railing and sends the narrator to find Lord Hilton.","pit","An errand from Ogilvy"),
    visit("pit/tea","Maybury","Time for tea","I.3 · 555–60","Lord Hilton is away. The narrator has time for tea at home before going to meet the six o’clock train from Waterloo.","pit","The proposed enclosure"),
    visit("pit/station","Woking","A train expected","I.3–4 · 518–21, 555–60, 569–76","He heads to the station to intercept the landowner. The pin gives the town. Wells resumes at the common without describing an interview.","pit","Looking for Lord Hilton"),
    visit("pit/dusk","Horsell Common","The deputation","I.4–5 · 602–25, 745–56, 771–85","At sunset the lid falls. Later he sees the men with the flag go up in flame. He learns only afterwards that Ogilvy and Henderson were among them.","flag","The distant figures"),
    visit("pit/home","Maybury","The story at dinner","I.7 · 948–54, 971–85, 1023–57","He collapses near the canal, recovers and crosses the bridge. At home he tries to reassure his wife about the weight of Martian bodies.","gravity","What seems to protect them"),
  ]);
  journey("The household",river,"I.9–10 · Saturday evening","The narrator gets the horse and cart by offering two pounds and promising to bring them back by midnight. This is the last journey he can describe for his wife.",[
    visit("cart/hire","Maybury","The Spotted Dog","I.9 · 1327–49, 1368–93","The chimney cracks at teatime. He runs to the inn and secures the cart. His wife and the servant watch it while he packs. Maybury stands for the district.","cart","Why they leave"),
    visit("cart/slope","Old Woking","Down the hill","I.9, I.12 · 1409–21, 1916–18","The doctor’s cart is ahead on the Old Woking road. At the foot of the hill the narrator looks back towards the burning woods.","cart","The road out"),
    visit("cart/send","Send","Overtaking the doctor","I.9 · 1428–31","He passes the doctor between Woking and Send. Only with both places behind him does he slacken the pace.","cart","Driving hard"),
    visit("cart/cousins","Leatherhead","Parting at the door","I.10 · 1440–55, 1465–71","They reach the cousins about nine. His wife stays behind. He will hear of the town’s destruction after his own rescue.","part","Her last appearance in Book I"),
  ]);
  journey("Back in the storm",river,"I.10 · Nearly eleven to after midnight","He remembers a desire to see the end of the fighting as well as his obligation to the landlord. He takes a different road back.",[
    visit("storm/alone","Leatherhead","A promise to keep","I.10 · 1453–71","The narrator sets off without his wife, knowing the road well enough to drive in darkness.","part","The separation"),
    visit("storm/glow","Ockham","On the western horizon","I.10 · 1475–83","A glow climbs into the storm clouds. He still knows nothing of the circumstances of the fighting.","tripod","What the storm reveals"),
    visit("storm/corner","Ripley","A narrow escape","I.10 · 1485–94","The street looks deserted. At the turn for Pyrford he nearly runs into a knot of people facing away from him.","tripod","The drive home"),
    visit("storm/church","Pyrford","The church clock","I.10 · 1494–1504","The glare comes back into view as he climbs. He hears midnight strike behind him and sees the outline of Maybury Hill.","tripod","Midnight"),
    visit("storm/wreck","Maybury","The overturned cart","I.10–11 · 1512–57, 1632–55, 1671–76","The first great moving shape appears in lightning. His cart overturns. On foot he finds the landlord dead and reaches his house.","tripod","The machine above him"),
  ]);
  journey("The artilleryman","#8c521b","I.11 · The driver’s account","The man who appears in the garden tells his story in fragments. The pins give the localities he names. His battery and the hiding place under the horse remain unlocated.",[
    visit("driver/gun","Horsell","A gun unlimbered","I.11 · 1777–1805","Near Horsell the horse stumbles as the gun blows up. The driver survives in a hollow, pinned beneath the fallen horse.","guest","An account in fragments"),
    visit("driver/rail","Woking","Over the embankment","I.11 · 1815–33","He reaches Woking by way of a roadside ditch and escapes across the railway. The narrator says the account grows harder to follow here.","guest","How he got away"),
    visit("driver/garden","Maybury","A stranger in the garden","I.11 · 1734–56, 1834–39","He has been creeping towards Maybury. His host at the window calls down and then goes to let him in.","guest","Into the dining room"),
  ]);
  journey("The narrator",river,"I.12–15 · Sunday","He loses sight of the artilleryman at the river. Near Halliford a second companion appears.",[
    visit("river/depart","Maybury","A detour agreed","I.12 · 1883–1905","The third cylinder blocks the way back to Leatherhead. The artilleryman persuades him to take a longer way round. They pack biscuits and meat and leave together.","guest","His companion"),
    visit("river/pines","Byfleet station","Out of the pines","I.12 · 1939–49, 1973–83, 1991–97","The hussars have directed the gunner towards Weybridge. By the station he and the narrator emerge into a landscape almost peaceful in the morning sun.","river","On the way to the river"),
    visit("river/byfleet","Byfleet","The evacuation","I.12 · 1991–2031","Byfleet itself is in confusion. People are packing and soldiers are moving them on.","river","By the Thames"),
    visit("river/weybridge","Weybridge","Into the Thames","I.12–13 · 2046–71, 2341–69","He survives in the water near Shepperton Lock. He gets into a drifting boat without oars and comes ashore as Walton Bridge comes into view.","river","Downstream"),
    visit("river/hedge","Upper Halliford","Under the hedge","I.13, I.15 · 2370–84, 2921–24, 3132–35","The curate sits with him in the meadows near Halliford. The pin marks the village where the pair later shelter. Neither the hedge nor the house can be located exactly.","bridge","His brother’s view"),
  ]);
  journey("The younger brother",road,"I.14–17 · Sunday to Wednesday","The men he questions in London bring scraps of news. The brother soon joins the flight himself. His last town here is Tillingham.",[
    visit("flight/waterloo","Waterloo","Back to the station","I.14 · 2553–60, 2608–21, 2652–61","The Woking train had failed him on Saturday night. On Sunday he finds the porters short of news and watches a trainload of soldiers and guns go by.","porters","Where the wires went quiet"),
    visit("flight/bridge","Waterloo Bridge","A peaceful sky","I.14 · 2663–78","Leaving the station, he finds men on the bridge watching scum drift downstream. In Wellington Street he buys a freshly printed account of the battle.","guns","Leaving Waterloo"),
    visit("flight/square","Trafalgar Square","A cart from Surrey","I.14–15 · 2738–56, 2921–24","A family in a cart comes from the direction of Westminster Bridge. "+bridgeView,"bridge","Who crosses?"),
    visit("flight/cycle","Chalk Farm","The puncture","I.16 · 3241–48","The brother gets a bicycle out of a shop window on the Chalk Farm road. The front tyre is already flat.","cycle","Monday morning"),
    visit("flight/edgware","Edgware","On foot again","I.16 · 3250–78","A broken rim puts an end to the ride. He eats at an inn and takes a lane towards the east. The two women he meets farther on travel in a pony chaise.","chaise","The party forms"),
    visit("flight/crowd","Chipping Barnet","Swept through town","I.16 · 3653–62","The three struggle across the stream of fugitives. The road forks beyond the town and they make east through Hadley.","barnet","Monday’s halt"),
    visit("flight/trains","East Barnet vicinity","A night by the road","I.16–17 · 3662–75, 3750–54","They see crowded trains going north and halt nearby. On Tuesday they press east towards Colchester. Their route across the fields remains open.","watch","Whose watch?"),
    visit("flight/pony","Chelmsford","The pony taken","I.17 · 3784–95",pony,"pony","Wednesday in Essex"),
    visit("flight/sea","Tillingham","The first sea view","I.17 · 3795–3801, 3834–49","They see a multitude of ships near Tillingham. Farther on they reach the beach. "+steamerNote,"return","Turn to Book II"),
  ]);
  journey("The Elphinstones","#754d73","I.16 · Monday morning","The wife and sister of a surgeon relate the start of their flight to the brother. The grass lane where Miss Elphinstone comes back with the revolver has no precise position.",[
    visit("women/home","Stanmore","A surgeon’s warning","I.16 · 3343–51","Back from a case at Pinner, the surgeon rouses the household, packs provisions and puts a revolver under the seat. He stays to warn the neighbours.","chaise","The women’s story"),
    visit("women/station","Edgware","The train abandoned","I.16 · 3310–22, 3347–56","The crush prevents them from stopping for the train or waiting for the surgeon. In the lane beyond, one of the women fires the revolver to help the brother.","chaise","The fight in the lane"),
    visit("women/crossing","Chipping Barnet","Miss Elphinstone drives","I.16 · 3632–58","Miss Elphinstone guides the pony in front of a cab horse while the brother holds it back. A wheel tears a splinter from the chaise. The whole party is swept through town.","barnet","The road out of Barnet"),
  ]);
  journey("Narrator and curate",river,"II.1 · Sunday night again","The next book begins where the first left the men in hiding. They walk east after the smoke clears.",[
    visit("house/return","Upper Halliford","The empty house","I.15, II.1 · 3131–35, 4023–30",shelter,"return","The book break"),
    visit("house/sunbury","Sunbury","A black road","II.1 · 4077–86","They leave at about five by the narrator’s reckoning. Black dust covers the bodies of people and horses along the way.","leave","Out of hiding"),
    visit("house/green","Hampton Court","A patch of green","II.1 · 4087–92","The green of the surviving ground relieves their eyes after the black dust along the Sunbury road.","leave","After the smoke"),
    visit("house/deer","Bushey Park","Other survivors","II.1 · 4089–92","The men walk through the park. Deer move among the chestnuts and in the distance the first people they have seen hurry towards Hampton.","leave","The way out"),
    visit("house/bicycles","Twickenham","Three broken bicycles","II.1 · 4094–4103","No one here can give them news. Wheels have crushed three bicycles into the road.","cross","The crossing"),
    visit("house/richmond","Richmond Bridge","Red masses afloat","II.1 · 4102–10","The two men hurry across at about half past eight. The narrator sees red masses drifting downstream and has no time to identify them.","cross","The crossing"),
    visit("house/sheen","East Sheen","Another house","II.1 · 4161–99","In Sheen they find food in a white house. A cylinder falls as they eat. East Sheen marks the neighbourhood. The villa remains unplaced.","impact","The second refuge"),
  ]);
  journey("Out of Sheen",river,"II.5–7 · The fifteenth day and the following morning","The narrator emerges alone. His intention to reach Leatherhead brings him to the edge of Wimbledon Common, where a familiar face turns him back.",[
    visit("weed/exit","East Sheen","An empty pit","II.5 · 5004–26, 5037–46, 5054–70","He pushes through the red growth and climbs onto the rubble. The machines have gone. East Sheen marks the neighbourhood of the wrecked kitchen.","exit","The last day indoors"),
    visit("weed/flood","Mortlake","Turning back","II.6 · 5149–58","He tastes the weed in the floodwater. As the water deepens he turns back to Mortlake, tracing a road from the remains of houses and fences.","flood","The rising water"),
    visit("weed/common","Roehampton vicinity","A search for food","II.6 · 5155–69, 5172–87","The climb towards Roehampton brings him out on Putney Common. Raided houses yield nothing. After sunset he finds young potatoes in a garden beyond Roehampton.","flood","Higher ground"),
    visit("weed/inn","Putney","A bed for the night","II.7 · 5207–17","The inn at the top of Putney Hill has already been searched. He finds tins of pineapple and a bed. The pin gives the district, leaving the inn unplaced.","gunner","The following morning"),
    visit("weed/encounter","Wimbledon Common","A challenge","II.7 · 5268–84, 5319–42","Bound for Leatherhead, he reaches the edge of the common and encounters the artilleryman. Each had reason to think the other lost at Weybridge.","gunner","They recognise each other"),
    visit("weed/burrow","Putney","A short tunnel","II.7 · 5577–85, 5641–51, 5775–85","They go back to the gunner’s house on the hill. The great underground scheme has reached only a few yards beyond the coal cellar. The narrator helps dig before deciding to leave.","plan","The proposed refuge"),
  ]);
  journey("The sound in London",river,"II.8 · From Putney Hill to the dawn","The cry draws him north. When it stops he turns aside for shelter. The line ends at the hill because the next three days have gone from his memory.",[
    visit("city/hill","Putney","Towards the bridge","II.7–8 · 5775–85, 5794–99","He decides to leave the artilleryman and look for news in London. The High Street leads him downhill to a bridge nearly choked by weed.","plan","Why he leaves"),
    visit("city/dust","Fulham","Black dust again","II.8 · 5794–5817","Across the bridge the powder begins again. The narrator walks past the dead on his way into the city.","cry","The streets ahead"),
    visit("city/voice","South Kensington","Two notes","II.8 · 5839–55","The howling comes and goes with each north-facing street. It swells on Exhibition Road. He keeps to the ground where he can hide.","cry","The first sound"),
    visit("city/water","The Serpentine","No source in sight","II.8 · 5855–67","At the bridge he can hear the sound more strongly but sees only haze above the roofs. The pin marks the lake. He thinks the voice comes from Regent’s Park.","cry","The invisible voice"),
    visit("city/hood","Baker Street","Above the trees","II.8 · 5887–96, 5901–10","From the top of the street he can see the hood of the machine. It stands still. The yelping of a pack of dogs briefly competes with the call.","cry","The machine in view"),
    visit("city/hut","Harrow Road","After the silence","II.8–9 · 5932–53, 6095–6104","The cry stops at the canal. He flees towards Kilburn and hides in a cabmen’s shelter until after midnight. While he hides, someone else gets news through to Paris.","paris","Who sent the telegram?"),
    visit("city/pit","Primrose Hill","At the redoubt","II.8–10 · 5953–86, 6090–98, 6270–82, 6385–93","He reaches the dead Martians at dawn. He later qualifies the explanation he gives for their deaths. In the epilogue visitors stand round the machine and children play on the hill.","hill","The discovery at dawn"),
  ]);
  journey("The free train","#396238","II.9 · After the lapse in memory","The narrator’s hosts have told him of Leatherhead’s destruction. He goes home to see what remains. Between Waterloo and Byfleet he describes the view from his compartment.",[
    visit("rail/paper","Waterloo Bridge","A newspaper for sale","II.9 · 6154–73","A placard announces the return of the Daily Mail. He buys a copy by the bridge, near weed clinging to the buttresses.","train","A journey home"),
    visit("rail/board","Waterloo","An empty compartment","II.9 · 6174–81","The trains taking people home are free. The rush is over, and he finds a compartment to himself. Beyond the station the carriage jolts over temporary rails.","train","The railway reopens"),
    visit("rail/works","Clapham Junction","An improvised workforce","II.9 · 6181–85","The train passes the repairs. The narrator sees clerks and shop workers helping the railway labourers.","train","The hastily laid line"),
    visit("rail/flag","Wimbledon","The sixth cylinder","II.9 · 6187–6201","Wimbledon has suffered badly. Beyond it he sees a flag above the earthworks in nursery grounds. The point is on the line, clear of any claim to locate the pit.","train","A view through the window"),
    visit("rail/pines","Walton-on-Thames","Pine woods","II.9 · 6187–93","Walton strikes him as comparatively unhurt. He contrasts the unburned pines with the weed that has taken over the Wandle and Mole.","train","The Surrey landscape"),
    visit("rail/alight","Byfleet station","The end of the ride","II.9 · 6203–15","Repairs on the London side of Woking force him onto the road. Passing the place where he and the gunner met the hussars, he finds the wreckage of his cart.","train","Back on foot"),
    visit("rail/home","Maybury","The French window","II.9–10 · 6217–23, 6230–59, 6395–96","The unfinished paper lies on the desk. Downstairs his wife and cousin appear at the window. He ends his account thinking of the hand he can hold again.","wife","Together again"),
  ]);
  const key = [
    ["Narrator",river],["Brother",road],["Artilleryman","#8c521b"],
    ["Elphinstones","#754d73"],["Train home","#396238"],
  ];
  const legend = group(shape(box(44,263,177,125),"interior","#f7eac9"),
    key.map(([,tint],i)=>shape(ring(65,282+i*22,5,5,18),"metal",tint)));
  // The Halliford and Hampton Court captions sit clear of the Thames
  // and the railway. Leave the rail line itself free of the leader.
  const leaders = group(line([[191,507],[175,480]],0.8),
    line([[276,520],[285,528]],0.8),line([[292,535],[298,543]],0.8));
  return {
    name:"One Sunday apart", sources, anchors,
    note:"The lower pictures pair the hedge and the bridge in I.13–15. The smaller frame sets I.17 beside II.1. The brother sails on Wednesday. Turn the page and the narrator is still at Halliford on Sunday night. The pictures imagine poses, architecture and crowds. GeoNames (CC BY 4.0) supplies modern place references. Natural Earth supplies the coast and main course of the Thames. Tributaries and confluences follow OS Open Rivers. Contains Ordnance Survey data © Crown copyright and database right 2026. The tracks show the order of scenes. The railway marks the free train home. Where journeys meet, each pin takes the colour of the first route listed there.",
    geography:{chart:"land",climate:"none",panels:{y:[696]},cartouche:[197,59],compass:[1278,338],
      scale:{...fit.scale,width:round(fit.scale.width),label:"10 miles at 51.5° N"}},
    scene:group(details,leaders,legend,bookBreak(),shape(box(0,696,1400,264),"interior","#ebd5a2"),sunday()),
    land:{coast:shores(frame,shore),rivers:streams(frame,[...thames,...tributaries]),roads},
    places:{settlements,titles:{
      ...Object.fromEntries(key.map(([label],i)=>[label,[145,287+i*22,0,16,"chamber"]])),
      "Essex":[813,262,0,32,"region"],"Thames":[750,393,4,22,"sea"],
      "Surrey":[402,578,0,26,"region"],"London":[500,307,0,24,"region"],
      "Blackwater":[1137,56,-9,19,"sea"],"Crouch":[1065,252,0,18,"sea"],
      "Roding":[637,179,-18,18,"sea"],"Mole":[271,588,-32,16,"sea"],
      "Tuesday · Eastward":[615,105,-13,19,"warning"],
      "I.17 · Wednesday at sea":[730,644,0,22,"chamber"],
      "II.1 · Sunday night indoors":[1126,644,0,22,"chamber"],
      "The curate speaks near Halliford":[277,929,0,21,"chamber"],
      "I.15 · Sunday":[700,848,0,31,"warning"],
      "At the same hour":[700,881,0,20,"chamber"],
      "Refugees cross Westminster Bridge":[1120,929,0,21,"chamber"],
    },regions:{"The two journeys":[0,0,1400,696],"A shared hour":[0,696,1400,264]}},
    passages,books:book("The pins locate modern places near the action. The route lines join named scenes, with no claim to follow particular streets. The station at Byfleet uses present-day West Byfleet. The London gap separates the walk on Sunday from the flight on Monday. The two brothers never meet at Westminster Bridge. The beach and the steamer’s eventual landing remain open. A new journey begins after the lost days in London.",routes,sources),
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

// The text file preserves the line count. The HTML edition numbers its
// chapter anchors continuously across the two books, from 01 to 27.
function evidence() {
  const sources = [pg];
  function cite(locator,note) {
    const refs = new Set([0]);
    for (const [,volume,first,last=first] of locator.matchAll(/\b(II?)\.(\d+)(?:–(\d+))?/g)) {
      for (let chapter=+first; chapter<=+last; chapter++) {
        const n = chapter + (volume==="II" ? 17 : 0);
        const url = pg.replace(".txt","-images.html#chap"+String(n).padStart(2,"0"));
        if (!sources.includes(url)) sources.push(url);
        refs.add(sources.indexOf(url));
      }
    }
    assert.ok(refs.size>1,locator);
    return {locator,note,refs:[...refs]};
  }
  return {sources,cite};
}

// Chapters order the numbered scenes. Each horizontal band has a different
// witness or source of knowledge. The x positions recover local sequences.
function timeline() {
  const books = [title], segment = "invasion";
  const {sources,cite} = evidence();
  const voices = [
    ["record","Reconstruction","Looking back","#634b75","The narrator assembles what happened beyond his sight and returns to questions the survivors still debate. Read the early scenes at the time of the events he reconstructs."],
    ["reports","Reports","Wires and hearsay","#396238","Follow the news from Henderson’s first errand to the telegram that reaches Paris before the narrator climbs Primrose Hill."],
    ["brother","Brother","London to Essex",road,"I.14–17. The medical student misses the Woking train and watches the exodus before he joins it. His brother retells his account."],
    ["narrator","Narrator","What he recalls",river,"I.1–II.10. The older brother remembers the first vigil, the fighting in Surrey, his imprisonment and the walk into London. His memory fails after Primrose Hill."],
    ["company","Companions","In Surrey and London","#8c521b","The narrator leaves his wife, loses the artilleryman and shelters with the curate. He meets two of them again. The gaps between encounters stay open."],
  ];
  const regions = voices.map(([id,label,sublabel,tint])=>({id,label,sublabel,tint}));
  const ribbons = voices.map(([region,label,,color,note])=>({id:"voice-"+region,region,label,color,note}));
  const visits = new Map();
  function event(id,name,track,t,date,locator,note,reading) {
    visits.set(id,reading);
    return {id,name,track,t,date,segment,books,kind:"milestone",...cite(locator,note)};
  }
  const events = [
    event("vigil","Mars","narrator",2,"Midnight","I.1 · 203–14, 232–45",
      "Ogilvy lends the narrator the telescope. He catches a flash at the rim of Mars and hands the eyepiece back to the astronomer.",
      "He can see a jet of gas. Only in telling the story can he put a projectile between the two planets."),
    event("missed","A streak","record",4,"Before dawn","I.2 · 312–30",
      "Albin describes a green trail. Denning estimates its height. The narrator, writing at an uncovered window, neither hears nor sees the fall.",
      "Two named observers supply the view missing from the study at Maybury."),
    event("find","Sand pits","record",6,"Friday dawn","I.2 · 332–40, 381–97, 422–32",
      "Ogilvy sets out to find a meteorite and sees metal turning in the pit. He brings Henderson back. The men knock on the casing and get no answer.",
      "Their first account treats the occupants as men who need rescuing. The two searchers will themselves be lost at the pit."),
    event("wire","First wire","reports",7,"Friday morning","I.2 · 434–48",
      "Henderson hurries to the railway station to telegraph London. By the time the newspaper boy reaches Maybury the local story already has dead men inside the cylinder.",
      "He goes to the gate for his newspaper. What the boy tells him sends him out to look for himself."),
    event("pit","A railing","narrator",8,"Friday","I.3 · 496–508, 535–60",
      "Back at the excavation, the narrator gets an errand from Ogilvy. Find Lord Hilton and ask him for a barrier to keep the crowd clear of the diggers.",
      "A railing seems to promise the messenger a better view from inside the enclosure. Lord Hilton is away."),
    event("open","The lid","narrator",11,"Sunset","I.4 · 598–630",
      "Pressure from the crowd has pushed a shopman into the pit. The lid drops and something reaches out of the opening. Now the crowd recoils.",
      "The narrator expects a human figure and instead describes the eyes and tentacles as they appear, one by one."),
    event("flag","White flag","narrator",14,"Friday dusk","I.5 · 745–56, 771–85, 823–28",
      "He sees the white flag from too far away to make out individual faces. Flame passes through the deputation before he understands what he is watching.",
      "Only afterwards can he name Ogilvy, Stent and Henderson among the men who approached the pit."),
    event("crowd","Chobham Road","record",14.5,"Friday dusk","I.6 · 871–93, 920–35",
      "Reconstructing the crowd’s flight, he follows it towards Woking. People jam between the high banks where the road narrows. He puts the toll there at three or more.",
      "The crowd’s size is an estimate. The narrator asks the reader to imagine how casually the spectators had set out that evening."),
    event("gravity","Reassurance","company",15,"Friday evening","I.7 · 1023–57",
      "His wife believes the story of the attack. Trying to calm them both, he repeats Ogilvy’s argument about what Earth’s gravity will do to Martian bodies.",
      "The explanation reaches the breakfast papers next morning. The narrator remembers sharing their confidence."),
    event("silence","No reply","reports",16,"Friday night","I.6, I.8 · 882–84, 1117–20",
      "The London editor doubts Henderson’s news about the lid. His paper wires for confirmation. Henderson is dead and the special edition never appears.",
      "This second message concerns the opening. It travels by bicycle to the post office before the line to London enters the story."),
    event("second","Another fall","record",17,"After midnight","I.8 · 1137–42, 1194–97",
      "Trains keep calling at Woking. In the Chertsey road a crowd sees the green light of a second cylinder descending towards the woods.",
      "The scene widens from the dining room to the junction and the people awake outside at midnight."),
    event("cart","The dogcart","narrator",19,"Saturday teatime","I.9 · 1327–55, 1368–91, 1409–31",
      "Part of a chimney falls into the garden. The narrator hires the landlord’s horse and cart at the Spotted Dog and drives his household away through Old Woking.",
      "His promise to take the conveyance back puts him on the road for a second time that night."),
    event("part","Leatherhead","company",21,"Saturday night","I.10 · 1440–70",
      "They reach the cousins about nine. His wife stays with them. After an hour’s rest for the horse the narrator drives back alone.",
      "He remembers her standing in the doorway as he departs. The account leaves her movements open until the reunion at Maybury."),
    event("tripod","In the storm","narrator",23,"Midnight","I.10 · 1475–99, 1512–57, 1632–45",
      "Pyrford Church strikes midnight. Lightning picks out a moving shape on Maybury Hill. The driver overturns the cart and later finds its owner dead.",
      "He has come back by Ockham and Ripley. In the storm the landmarks keep their names while the shape on the hill defies recognition."),
    event("guest","The gunner","company",24,"Before dawn","I.11 · 1754–91, 1822–39",
      "A man comes into the garden and breaks down at the dining table. The artillery driver tells how his horse fell near Horsell as the ammunition exploded.",
      "The narrator lets him indoors and listens. The gun position and the escape through Woking come from the driver’s broken account."),
    event("river","Into the Thames","narrator",26,"Sunday","I.12–13 · 2069–72, 2154–82, 2278–88, 2341–69",
      "At the meeting of the Wey and Thames the narrator takes refuge in the water. He escapes downstream in a boat and lands on the Middlesex bank.",
      "From the water he sees shells destroy a machine’s hood. His account of the battle ends in the struggle to escape it."),
    event("hedge","Under the hedge","narrator",29,"Sunday evening","I.13, I.15 · 2370–84, 2921–24",
      "He asks for water. The curate says he has been asking for an hour. In I.15 the narrator tells us what his brother was watching while they spoke.",
      "He cannot quite recall when the curate arrived. The timing of their conversation is the firm point shared with the London account."),
    event("news","Morning papers","brother",18,"Saturday morning","I.14 · 2519–33, 2546–51",
      "The London papers give the younger brother his first news of the landing. The distance from the narrator’s house reassures him. He sends a telegram about a visit.",
      "The telegram never reaches the narrator. The brother first treats a visit to the cylinder as a chance for sightseeing."),
    event("midnight","No train","brother",22,"Saturday night","I.14 · 2553–65",
      "At Waterloo he waits for the midnight service and learns that trains cannot reach Woking. Even the officials cannot explain the accident.",
      "The failure of the line keeps the brothers apart. Diversions are already under way while the station still seems remarkably calm."),
    event("porters","No more wires","reports",25,"Sunday","I.14 · 2606–21",
      "On his second trip to Waterloo the brother asks the porters for news. Telegrams from Byfleet and Chertsey have stopped. They can tell him little beyond fighting near Weybridge.",
      "His source at the station runs dry just where the narrator’s story of the Thames battle begins."),
    event("guns","Gun trucks","brother",26.8,"About five","I.14 · 2652–71",
      "An almost unused connection between two stations opens for guns and soldiers. Police clear the platforms and the brother heads out into the evening streets.",
      "For once he can see the military traffic himself. The report about a heliograph comes from a man at the bridge."),
    event("bridge","Westminster Bridge","brother",29,"Sunday evening","I.14–15 · 2738–56, 2921–24",bridgeView,
      "The cart near Trafalgar Square comes from the direction of the bridge. The opening of the next chapter tells us what the brother saw at the bridge."),
    event("warning","The dispatch","reports",32,"Before dawn","I.14 · 2805–13, 2871–90",
      "Noise wakes the student. He buys a paper in the street. A dispatch from the Commander-in-Chief urges immediate flight from the poisonous vapour.",
      "The order to flee reaches him in print. He has yet to come face to face with a Martian."),
    event("gunsight","Two batteries","record",30,"Sunday evening","I.15 · 2924–45, 2947–68",
      "He identifies the firing heard near Halliford with the action at Ripley and St. George’s Hill. Scouts report a pause after the destruction of the hill battery.",
      "He flags disagreements in the accounts of activity at Horsell. Hearing the guns gave him no view of either battery."),
    event("cycle","A broken wheel","brother",33,"Monday morning","I.16 · 3238–60",
      "The tyre is punctured before he can ride away. Near Edgware even the rim gives out and he has to walk.",
      "After failing to get aboard a train at Chalk Farm he rides ahead of the crowd for as long as the bicycle lasts."),
    event("chaise","The pony chaise","brother",35,"Monday","I.16 · 3272–92, 3339–59",
      "The brother intervenes in a struggle on a lane towards High Barnet. The two women in the chaise become his travelling companions.",
      "They explain why they had to leave Edgware before the surgeon could catch up. Their account begins at Stanmore."),
    event("barnet","A roadside halt","brother",37,"Monday afternoon","I.16 · 3643–78",
      "Crowds force all three through Chipping Barnet. After seeing two trains go north near East Barnet they stop for the afternoon.",
      "Miss Elphinstone drives across a cab horse’s path while the brother holds it back. The stream of vehicles carries them well beyond the crossing."),
    event("pool","At the Pool","record",36,"Monday","I.17 · 3732–46",
      "The chapter pulls back to the Pool of London. Boats jam at Tower Bridge after vapour appears under Blackfriars. The story of swimmers driven off is explicitly hearsay.",
      "The brother is already north of the city. The scene of ships competing for passengers comes from a wider account of the flight."),
    event("bread","Bread promised","reports",42,"Tuesday","I.17 · 3765–80",
      "The brother hears of trains from St. Albans. At Chipping Ongar a notice promises bread within a day. The travellers hear nothing more about the distribution.",
      "The notice names a place where food is promised. The party keeps going east."),
    event("watch","Miss Elphinstone","brother",43,"Tuesday night","I.17 · 3751–59, 3777–85",
      "The party presses east. Miss Elphinstone takes a turn keeping watch. She sees the seventh falling star.",
      "The brother and Miss Elphinstone share watch duty. The sighting belongs to her."),
    event("pony","Chelmsford","brother",45,"Wednesday","I.17 · 3784–95",pony,
      "The committee takes the pony outright. To claim even a share of the meat, the hungry travellers would have to stay until Thursday."),
    event("battle","Thunder Child","brother",47,"Off Essex","I.17 · 3815–22, 3834–49, 3933–80",
      "The passengers see one attacker fall. The ironclad explodes as she bears down on another. Her wreckage carries on and strikes the second.",
      "The brother has paid thirty-six pounds for the three passages. From the steamer he sees steam and black vapour close over the fight."),
    event("sail","Off the coast","brother",49,"Wednesday at sea","I.17 · 3834–49, 3982–4008",steamerNote,
      "At twilight the captain points to a shape rising into the sky. The brother’s last sight is of something he cannot identify."),
    event("return","Halliford again","narrator",31,"Sunday night","I.15, II.1 · 3131–35, 4023–30",shelter,
      "The men at the window hear the guns about eleven. The page turn gives back the Sunday night that the narrator set aside for the exodus."),
    event("leave","Out of hiding","narrator",38,"Next afternoon","II.1 · 4053–83",
      "Steam clears the Black Smoke. The narrator puts their departure for Sunbury at about five. The curate comes too.",
      "The same burst of steam that clears a path scalds the curate’s hand. The two leave the trapped daylight of the house behind."),
    event("cross","Richmond Bridge","narrator",40,"That evening","II.1 · 4102–10",
      "He and the curate hurry across at about half past eight. The younger brother’s account gave a different bridge to other travellers.",
      "From this bridge the narrator sees red masses in the water. In haste he gives them a more dreadful meaning than they deserve."),
    event("impact","A second house","narrator",41.5,"Near midnight","II.1 · 4161–99, 4256–57",
      "The two men eat in the dark in Sheen. A green glare fills the kitchen and masonry falls about them. Their confinement here has its own count of days.",
      "The narrator loses consciousness. The curate alone can tell him about the interval before they begin to make sense of the fifth cylinder."),
    event("slit","One peephole","company",43.5,"Sheen","II.2 · 4326–53, 4591–4605",
      "The kitchen overlooks a pit. The curate tugs the narrator’s arm for his turn at the opening. By the time they change places again a new machine is taking shape.",
      "A single line of sight produces two incomplete accounts. The observer who gives up his place also loses part of the assembly process."),
    event("escape","A cave-in","narrator",46,"Day three?","II.3 · 4763–72",
      "After seeing a prisoner killed, he tries digging his way out from the scullery. Loose soil falls noisily into the hole and he abandons the attempt.",
      "He puts the killing on the third day with a reservation about memory. His hatchet gets him only a couple of feet into the soil."),
    event("rations","Rations","company",49.5,"Day six","II.4 · 4800–19",
      "He catches the curate drinking. He divides the provisions into ten days’ supply. The two wrestle and keep each other from sleeping.",
      "The calculation measures how long the food might last. It cannot tell either man how long the Martians will stay."),
    event("loss","The blow","company",52,"The outcry","II.4 · 4835–57, 4864–93, 4906–14",
      "The curate shouts that he must testify. Afraid the Martians will hear, the narrator strikes him with the back of a chopper. A machine reaches inside.",
      "He hears a body dragged and sees the Martian inspecting the curate’s head. He cannot tell us the precise instant of death."),
    event("coal","Coal cellar","narrator",53,"Day ten","II.4 · 4916–43, 4962–65",
      "He buries himself in fuel. A feeler takes a piece of coal away for examination. He lies under cover for the whole tenth day.",
      "The kitchen has become visible from the pit. He stays in the dark even when thirst makes him want to crawl out."),
    event("thirst","The pump","narrator",55,"Days eleven–twelve","II.5 · 4975–91",thirst,
      "The noise he fears draws no response. His two versions of the twelfth day remain together on the page."),
    event("exit","A dog","narrator",57,"Day fifteen","II.5 · 5004–26, 5037–46, 5054–70",
      "A dog pokes its nose through the weed. When the narrator risks a look at the pit, the machinery has gone. He climbs out alone.",
      "The sounds outside reach him again. What he had taken for deafness was the cessation of the work below."),
    event("flood","Red weed","narrator",59,"After Sheen","II.6 · 5120–33, 5149–69",
      "His feet catch as he wades. He doubles back to Mortlake and takes higher ground towards Roehampton. On Putney Common the weed grows thinner.",
      "Water once carried him away from the fighting. Here its increasing depth turns him back onto a road he can piece together from ruins."),
    event("gunner","Recognition","company",60,"Next morning","II.7 · 5268–84, 5319–42",
      "Near Wimbledon Common a stranger recognises the man from Woking. The narrator recognises the artilleryman who came into his garden.",
      "The gunner fills in part of the gap since Weybridge. He says he crawled up a drain and got away across the fields towards Walton."),
    event("plan","Underground","company",62,"Putney Hill","II.7 · 5577–96, 5641–50, 5738–54",
      "The artilleryman sketches a disciplined society in the drains. His week’s digging has made a tunnel barely ten yards long. The two men end up playing cards.",
      "He has a cellar and a start on a burrow. The network of tunnels and the community that would inhabit them exist in his proposal."),
    event("cry","The cry","narrator",63,"Towards dusk","II.8 · 5839–62, 5887–96, 5932–40",
      "Near South Kensington the narrator hears two notes repeating. From Baker Street he sees a motionless machine over the trees. The voice abruptly stops.",
      "The howling had made London seem alive. Its disappearance frightens the solitary walker more than the sound did."),
    event("hut","Harrow Road","narrator",65,"Before dawn","II.8 · 5948–58",
      "He spends part of the night in a cabmen’s shelter. Before sunrise he sets off for Regent’s Park again and loses his way.",
      "This time indoors matters again in the next chapter, when he learns what someone else was doing in those hours."),
    event("hill","The dead","narrator",67,"Dawn","II.8 · 5960–6007, 6016–27",
      "Birds circle above the motionless machine on Primrose Hill. From the rim of the redoubt he sees the bodies of the Martians and attributes their deaths to bacteria.",
      "The bodies are before his eyes. His certainty about the cause will change in the last chapter."),
    event("priority","Others first","record",64,"Previous night","II.9 · 6090–6104",
      "Only now does he disclose that other wanderers had discovered the overthrow the night before he climbed Primrose Hill.",
      "The revelation comes after the view from the hill. His account of what he saw can stand even as the claim to priority falls away."),
    event("paris","Paris informed","reports",65,"While he hid","II.9 · 6095–6109",
      "The first of the discoverers gets a telegram through to Paris from St. Martin’s-le-Grand. By the time the narrator reaches the pit the news has returned to cities in Britain.",
      "He gives the time by reference to his night in the shelter. He learns of the celebrations later."),
    event("gap","Three lost days","record",68,"After the hill","II.9 · 6090–95, 6113–22",
      "His memory ends at the summit. The people who take him in say they found him roaming St. John’s Wood on the third day, singing about being the last survivor.",
      "The rescuers can supply one scene from the lapse. There is no itinerary for the intervening days."),
    event("ruin","Leatherhead lost","reports",69,"On recovery","II.9 · 6124–34",
      "His hosts tell him Leatherhead was destroyed two days into his imprisonment. He stays with them four days after his recovery.",
      "This mark dates the telling. What the hosts heard about the town cannot settle the fate of the woman he left with her cousins."),
    event("train","Free trains","narrator",71,"Homeward","II.9 · 6174–85, 6203–15",
      "A train carries him out of Waterloo over patches of temporary track. Repairs near Woking force him to get off at Byfleet. On the walk he finds the wreck of the dogcart.",
      "He retraces the ground where he met the hussars. The remains of the horse and cart recall the night he tried to return them."),
    event("wife","The window","company",72,"At Maybury","II.9 · 6230–59",
      "At his desk a sentence about human progress breaks off. Downstairs he hears a voice, turns to the French window and finds his cousin and his wife.",
      "Her return answers his fear after the news from Leatherhead. The text leaves the way she escaped untold."),
    event("carver","Carver’s case","record",73,"Epilogue","II.10 · 6267–82",
      "The writer acknowledges that he treated Carver’s explanation as certain in the narrative. He still finds it probable and says it remains unproved.",
      "The distinction changes the force of the voice in the pit. The later examinations belong to his argument about causes."),
    event("venus","Venus?","reports",74,"Epilogue","II.10 · 6321–36",
      "Lessing suggests a landing on Venus. The narrator describes similar marks observed on two planets and entertains the possibility of another settlement.",
      "A photograph of Mars and a light on Venus supply a resemblance. The landing remains a conjecture."),
    event("again","The hill again","narrator",76,"Before writing","II.10 · 6381–96",
      "A day before writing his last chapter he revisits Primrose Hill. Children play and visitors gather round the machine. The memory of dawn returns.",
      "The last turn is back to the hand of his wife. Each has counted the other among the dead."),
  ].map((e,i)=>({...e,readingOrder:i+1,name:(i+1)+" · "+e.name,
    major:["flag","hedge","bridge","return","sail","impact","loss","hill","wife","again"].includes(e.id)}));
  const sessions = events.map(({id,name,track,t})=>({id:"at-"+id,eventId:id,name,region:track,
    members:["voice-"+track],segment,t0:t,t1:t,books}));
  const routes = ribbons.map(({label:name,region,note,color:tint})=>{
    const path = events.filter(e=>e.track===region).sort((a,b)=>a.t-b.t);
    return {name,tint,note,major:true,refs:[...new Set(path.flatMap(e=>e.refs))],
      stops:path.map(e=>e.name),visits:path.map(e=>({id:region+"/"+e.id,place:e.name,label:e.date,
        locator:e.locator,note:visits.get(e.id),refs:e.refs}))};
  });
  const links = [
    {from:"find",to:"wire",kind:"causal",label:"Getting help",books,
      ...cite("I.2 · 422–41","The two men cannot rouse the supposed occupants. Henderson heads for the station to telegraph London.")},
    {from:"warning",to:"cycle",kind:"causal",label:"The flight begins",books,
      ...cite("I.14, I.16 · 2882–97, 3238–48","The order to get out reaches the student. Unable to find a place on a train, he takes to the road.")},
    {from:"hedge",to:"bridge",kind:"convergence",label:"At the same hour",books,
      ...cite("I.15 · 2921–24","One sentence brings the two views together. The brothers remain miles apart.")},
    {from:"sail",to:"return",kind:"retrograde",label:"Back to Sunday",books,
      ...cite("I.17, II.1 · 3784–95, 3834–49, 4023–30","The next page leaves the steamer off Essex. The narrator picks up the Sunday night he put aside while telling his brother’s story.")},
    {from:"impact",to:"slit",kind:"causal",label:"The breach",books,
      ...cite("II.1–2 · 4188–99, 4326–40","The collapse leaves the kitchen at the edge of the excavation. A gap gives the two survivors a view into the pit.")},
    {from:"loss",to:"coal",kind:"causal",label:"A search indoors",books,
      ...cite("II.4 · 4882–4905, 4916–20","As the machine probes the kitchen after the blow, the narrator retreats into the coal cellar.")},
    {from:"hut",to:"paris",kind:"convergence",label:"While he shelters",books,
      ...cite("II.8–9 · 5950–53, 6095–6104","The night in the cabmen’s shelter gives the time of the telegram to Paris. The narrator learns of the message only later.")},
    {from:"priority",to:"paris",kind:"causal",label:"The first messenger",books,
      ...cite("II.9 · 6095–6104","The first man to find the dead sends the news to Paris. The message travels faster than the walker in London.")},
  ];
  const ticks = [[2,"Vigil"],[7,"Friday"],[18,"Saturday"],[26,"Sunday"],[29,"Evening"],[33,"Monday"],
    [42,"Tuesday"],[46,"Wednesday"],[53,"Day 10"],[57,"Day 15"],[63,"London"],[67,"Dawn"],[71,"Home"],[76,"Epilogue"]]
    .map(([t,label])=>({t,label,segment,major:true}));
  return {
    name:"Back to Sunday",sources,
    note:"The numbers follow the chapters. Read across a band for the order of its scenes. The brothers share a Sunday evening in I.15. At the end of Book I the younger man has taken ship. Book II finds the older one still indoors on Sunday night.",
    geography:{chart:"timeline",archetype:"braid",calendar:"Two brothers and the news of the invasion",cartouche:[320,36],
      regions,ribbons,events,sessions,links,
      spans:[{id:"shelter",label:"Indoors at Halliford",track:"narrator",t0:31,t1:38,segment,books,kind:"location",
        tint:river,note:"II.1 · 4023–30, 4078–82. The narrator and the curate stay through Sunday night and leave the next afternoon."}],
      scale:{unit:"scene",xLeft:162,xRight:1360,segments:[{id:segment,t0:0,t1:79,mode:"linear"}]},
      axis:{ticks},
      chronology:{
        basis:"The numbers follow I.1–17 and II.1–10. Each band arranges scenes by their local sequence. I.15, lines 2921–24 of Gutenberg 36, explicitly pairs the conversation in the meadow and the sight of refugees on Westminster Bridge.",
        travel:"Trace the return from the steamer on Wednesday to the Halliford window on Sunday night. The narrator’s days in Sheen count from the impact. He cannot reconstruct a path through the three days lost after Primrose Hill.",
        uncertainty:"Spacing carries no duration. Weekdays on the axis belong to the flight. The day count at Sheen runs independently. Reports appear when received or sent, reconstructions at the scenes recalled. The red diamonds mark explicit coincidences in I.15 and II.9.",
        refs:[...new Set(events.filter(e=>["hedge","return","sail","gap"].includes(e.id)).flatMap(e=>e.refs))]},
      annotations:[
        {at:[830,167],width:254,title:"An earlier discovery · II.9",text:"A man wires Paris while the narrator shelters in Harrow Road."},
        {at:[200,464],width:190,title:"His first news · I.14",text:"Only on Saturday do the papers tell the student what happened on Friday."},
        {at:[940,460],width:164,title:"The last crossing · I.17",text:"The crew names Ostend. Our last view of the travellers is at sea."},
        {at:[211,707],width:260,title:"The shared hour · I.15",text:"While the curate talks near Halliford, the brother watches refugees cross Westminster Bridge."},
        {at:[1105,714],width:220,title:"The reunion · II.9–10",text:"Husband and wife have each counted the other among the dead."},
      ],
      dynamic:{projections:["story","reading"],defaultProjection:"story",timeUnit:"scene",
        actors:ribbons.map(({id,label,color,region})=>({id,label,color,kind:["narrator","brother"].includes(region)?"character":"group"}))}},
    books:book("Numbers follow the telling. The bands separate what each brother saw, the narrator’s companions, news in circulation and the narrator’s later reconstruction. The bar marks a stay through the night and into the next afternoon.",routes,sources),
  };
}
draw("-timeline",timeline);

// A new voice after the sea crossing, a new count after the impact.
// A separate trail after the gap keeps the map of London open for three days.
function itinerary() {
  const name = "Two houses, two waits";
  const {sources,cite} = evidence();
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
  function stop(panelId,id,place,sublabel,label,kind,locator,note,approach,more={}) {
    const row = stations.length+1, stationId = "at-"+id;
    const {unit,label:clock} = panels.find(p=>p.id===panelId);
    const travelerId = panelId==="coast" ? "party" : panelId==="home" ? "after" : "narrator";
    // At this density two consecutive subtitles touch. The small labels
    // in the plot carry intermediate day counts and each station keeps
    // its full time cue in the note.
    const showTime = ["wheat","sea","halliford","richmond","dig","outcry","thirst","exit","common","cry","train","walk"].includes(id);
    stations.push({id:stationId,name:place,sublabel:showTime?sublabel:"",row,note:locator+" · "+sublabel});
    const position = samples.filter(m=>m.panelId===panelId).length+1;
    const sample = {id,stationId,place,row,order:row,kind,label,panelId,clock,unit,position,
      travelerId,evidence:"primary",books:[title],...cite(locator,note),...more};
    const prev = samples.at(-1);
    if (prev?.travelerId===travelerId) {
      assert.ok(approach,id);
      legs.push({from:prev.id,to:id,...cite(prev.locator+" · "+locator,approach)});
    }
    samples.push(sample);
  }
  stop("coast","wheat","A wheat field","Tuesday night","The night watch","stop","I.17 · 3777–85",
    "The brother and Miss Elphinstone take turns keeping watch. She sees the seventh falling star. Wells places their night in a field somewhere before Chelmsford.");
  stop("coast","pony","Chelmsford","Wednesday","Wed · Pony seized","stop","I.17 · 3784–95",pony,
    "The three leave a field of unripe wheat and come into Chelmsford with the pony still drawing the chaise.");
  stop("coast","sea","Tillingham","By midday","Ships in sight","stop","I.17 · 3795–3801",
    "Near Tillingham the sea comes into view, crowded with vessels of every description.",
    "With no wish to wait for the promised meal, they press on to the coast. In Tillingham only a few people seem to be about.");
  stop("coast","ship","Paddle steamer","Off the Blackwater","Aboard about two","arrival","I.17 · 3824–49, 3933–80, 3991–4008",steamerNote,
    "Mrs Elphinstone wants to return to Stanmore. They persuade her down to the beach, pay for passage and watch the Thunder Child engage the machines from aboard the steamer.");
  stop("night","halliford","Upper Halliford","Sunday night","One night indoors","dwell","I.15, II.1 · 3131–35, 4023–30, 4078–82",
    "Book II resumes as the narrator and curate shelter from Black Smoke. The bar counts Sunday night alone. They leave about five the next afternoon.",
    null,{position:0,end:1,breakBefore:true,breakLabel:"Back to Sunday"});
  stop("east","road","Sunbury","Next afternoon","Black dust","stop","II.1 · 4053–60, 4077–86",
    "The narrator prepares to leave alone. The curate decides at the last moment to come too.",
    "A jet of steam has settled the vapour outside the house. When they leave, the road is littered with bodies and luggage.");
  stop("east","richmond","Richmond Bridge","About half past eight","They hurry across","stop","II.1 · 4087–4109",
    "Beyond Hampton Court and Twickenham the two men cross to the Surrey bank.",
    "Green ground appears again at Hampton Court. They see deer in Bushey Park and then three bicycles crushed into the road at Twickenham.");
  stop("east","house","White house","Sheen, near midnight","Fifth cylinder","arrival","II.1 · 4160–4200, 4256–57",
    "They find a pantry full of food in the second house they try in Sheen. The fifth cylinder falls near midnight, trapping them as they eat in the kitchen.",
    "The first villa yields only mouldy cheese, water and a hatchet. They try the white house where the road turns towards Mortlake.");
  stop("inside","dig","The doorway","Day three, he thinks","Digging fails","uncertain","II.2–3 · 4326–33, 4743–72",
    "He tentatively dates his sight of a killing to the third day. Afterwards he removes the scullery door and digs with his hatchet. The soil collapses.",
    "The rooms have survived, but debris and the open pit block the way out. A tunnel would have to lead away from the pit.",{position:3,evidence:"inferred"});
  stop("inside","rations","Pantry","Day six","Day 6 · Rations","stop","II.4 · 4800–19",
    "The narrator divides the provisions into ten days’ rations after catching the curate with the burgundy. They begin to fight over access to the food.",
    "On the sixth day he abandons his watch at the opening and follows the sound of drinking into the scullery.",{position:6});
  stop("inside","outcry","By the copper","Days eight and nine","A rising voice","stop","II.4 · 4835–67",
    "The curate begins to speak aloud on the eighth day. He reproaches himself for his silence about poverty, begs for food and threatens to shout.",
    "The struggle over food takes a new turn when the curate threatens to draw the Martians to the house.",{position:8});
  stop("inside","cellar","Coal cellar","Day ten","Day 10 · Hidden","stop","II.4 · 4869–94, 4908–20, 4962–65",
    "A Martian searches the house. The narrator hides in the coal cellar for the whole of the tenth day.",
    "The narrator knocks the curate down with the back of a chopper. As the machine probes the kitchen he takes cover. He cannot say exactly when the curate died.",{position:10});
  stop("inside","thirst","Scullery","Days eleven and twelve","Thirst and doubt","stop","II.5 · 4975–91",
    thirst,"He comes out of hiding to find the pantry stripped. Silence from the pit makes him wonder if his hearing has failed.",{position:11,evidence:"disputed"});
  stop("inside","light","Kitchen","Day fourteen","Day 14 · Red light","stop","II.5 · 4996–5007",
    "The light inside has turned red. Fronds of weed have grown over the hole in the wall.",
    "On day thirteen he drinks again and dozes. On day fourteen he ventures as far as the kitchen.",{position:14});
  stop("inside","exit","The breach","Day fifteen","Out of the house","departure","II.5 · 5009–45, 5054–70",
    "A dog puts its nose through the weed. The narrator listens for signs of the Martians and finally ventures out onto the rubble.",
    "A bark, a flutter and a croak tell him he can hear. In the pit he sees crows and the remains of the captives, with no machinery left.",{position:15});
  stop("out","flood","Thames meadows","Shallow flood","Weed at his feet","stop","II.6 · 5103–57",
    "The narrator wades until the water deepens. Red weed catches at his feet. He later reports a belief that bacteria caused its decline.",
    "He clambers into a garden in search of food. After eating mushrooms along the way he comes upon water where he remembers meadows.");
  stop("out","common","Putney Common","On higher ground","Less red weed","stop","II.6 · 5154–70",
    "He turns back towards Mortlake and makes for the hill towards Roehampton. On the common the weed thins and the tall trees are free of it.",
    "Ruins, surviving fences and lamps help him make out the road away from the water.");
  stop("out","gunner","Putney Hill","After a night at the inn","The short tunnel","stop","II.7 · 5207–17, 5268–84, 5331–42, 5641–51",
    "He finds the artilleryman again at the edge of Wimbledon Common. Back at a house on the hill they dig towards a drain.",
    "A bed at the top of the hill gives him his first proper night’s lodging since leaving home. In the morning he sets out hoping for news of his wife.");
  stop("out","cry","Baker Street","Dusk","A machine cries","stop","II.7–8 · 5775–85, 5794–99, 5839–62, 5887–96",
    "At the top of Baker Street he sees the great hood over the trees. The machine is quite still despite the sound it makes.",
    "Leaving the artilleryman, he crosses into Fulham. A cry first heard near South Kensington grows louder at the Serpentine.");
  stop("out","hill","Primrose Hill","The pit","Who knew first?","arrival","II.8–10 · 5932–58, 5985–6000, 6090–6106, 6267–83",
    "Others knew of the Martians’ deaths before he did. The narrator attributes the deaths to microbes. In the epilogue he calls this Carver’s unproved explanation.",
    "The cry ceases at the canal. He hides in Harrow Road and turns back towards Regent’s Park before dawn. During his stay in the hut another man has already telegraphed Paris.");
  stop("home","train","Waterloo","After a lapse","A free train","departure","II.9 · 6090–6117, 6173–82",
    "He remembers nothing of three days after Primrose Hill. People who took him in tell him what they saw. Later he catches the train home.",
    null,{breakBefore:true,breakLabel:"Three days lost"});
  stop("home","junction","Clapham Junction","Temporary rails","A line relaid","stop","II.9 · 6178–85",
    "From the carriage he sees shop workers and clerks helping with repairs at the junction.",
    "The train jolts over a temporary stretch of line just outside Waterloo, then again at Clapham.");
  stop("home","walk","Byfleet station","Repairs ahead","On foot","stop","II.9 · 6187–6215",
    "The line near Woking still needs repair. He gets off at Byfleet and walks towards Maybury past the wreckage of the cart.",
    "From the train he sees the devastation near Wimbledon. A flag flies over the earth thrown up by the sixth cylinder.");
  stop("home","door","Maybury Hill","At home","His wife returns","arrival","II.9–10 · 6217–59, 6395–96",
    "He hears a voice and turns to the open French window. His wife and his cousin have come back too. In the final lines he remembers that each spouse believed the other dead.",
    "From the broken cart he returns through the pines. At home he finds his old work still unfinished on the desk.");
  return {name,sources,
    note:"Book I carries the brother to sea. Book II resumes Sunday night in Halliford, then follows the narrator to the white house in Sheen. Here he counts the days of confinement from the impact.",
    geography:{chart:"diagram",archetype:"itinerary",kicker:"H. G. Wells · The War of the Worlds",
      subtitle:"The steamer and the two refuges",edition:"Gutenberg 36 · I.15–II.10",
      spec:{title:name,work:title,ordinate:"stop-sequence",panels,stations,samples,legs,travelers,
        colophon:"The bar counts Sunday night alone. In Sheen the narrator numbers the days. Steps give the order elsewhere.",
        notes:["II.1 resumes Sunday night.",
          "The count in Sheen ends on day fifteen."]}},
    books:book("The narrator stays at Halliford into the following afternoon. At Sheen the day numbers are his own. The scullery mark opens a two-day account that contradicts itself about the water. A separate trail resumes after the lapse in II.9.",[],sources),
  };
}
draw("-itinerary",itinerary);
