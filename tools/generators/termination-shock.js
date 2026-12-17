// node tools/generators/termination-shock.js [data/termination-shock]
// A measured Waco panel, regional route sketches and the second airfield.
// The two approaches to each impact are also available in reading order.
const path = require("node:path");
const fs = require("node:fs");
const K = require("../kit/shapes");
const M = require("../kit/map");
const { writeJSON, writeSheet } = require("../kit/write");
const { fitProjection } = require("../fit-projection");
const { compile } = require("../data");
const { plateLimit, renderThumbSVG } = require("../build");
const group = "termination-shock", title = "Termination Shock";
const root = path.resolve(process.argv[2] || path.join(__dirname, "../../data", group));
const primary = require("../../data/plates/stephenson.json")[group].sources;
// Reference indices are shared between an event and its visits. The English
// contents give the chapter names, including both occurrences of Pina2bo.
// Keep the later episode citations in print form, without a transcription URL.
const edition = "Neal Stephenson, Termination Shock, translated by Natalia Kholmogorova as Синдром отката (Eksmo / Fanzon, 2023)";
const witness = episodes => edition + ", " + episodes + "; checked against an unofficial Russian transcription.";
const opening = [
  primary[3][1], primary[1][1], primary[0][1],
  "https://books.google.com/books?id=8w4eEAAAQBAJ&pg=PT26&vq=Travis"
];
const sources = [
  ...opening,
  witness("Louisiana to The Chihuahuan Desert · delta detour, second Houston chapter and first launch"),
  witness("Pentapotamia to the second The Line of Actual Control · Delhi, Punjab and the two high valleys"),
  witness("Nederland to Informateur · dune rescue, speech, storm and two forged videos"),
  witness("South Texas, first Pina2bo, The Marble Mine and Eight Months Later · recruitment and the eagle project"),
  witness("The Beaver, Vadan and The Line · abdication, lagoon meeting and the Saudi aircraft"),
  witness("Tuaba, Sneeuwberg, St. Patrick’s, Uncle Ed’s and Rijsttafel · the mine and evacuation"),
  witness("Cyberabad, Coolattin, Trail and The Columbia River · rehabilitation and the crossing"),
  witness("Squeegee Ninja to The Pecan Orchard · security video, Pippa’s call, blackout and net cutters"),
  witness("second Pina2bo and Combustion Chamber · separate approaches to the shaft and rescue"),
  witness("Queen of the Netherworld · return from Houston, Rufus’s account and memorial discussion")
];
const Waco = require("../../data/volume-locations.json")[group].Waco;
const bounds = [0, 0, 1400, 960];
const ember = "#a63926", river = "#1b6277", reeds = "#36734e", ochre = "#906118", violet = "#724c81";
const limits = "Texas page numbers refer to Goldmann’s German sample. Snout and Schnauz name one boar. The English contents supply chapter titles. Later scenes follow Kholmogorova’s Russian translation, read in an unofficial transcription. The competing forecasts for Punjab remain claims by characters.";
const book = (routes, bibliography = sources) => ({ title, limits, sources: bibliography, routes });
function publish(suffix, sheet, anchors) {
  const dir = root + suffix;
  const bibliography = sheet.sources || sources;
  const { spec } = writeSheet(dir, { id: group + suffix, companion: group, title,
    author: "Neal Stephenson", category: "Science fiction", preview: bounds, ...sheet,
    sources:bibliography.filter(s=>s.startsWith("https://")),
    geography:{...sheet.geography,sources:bibliography} });
  // The kit checks uncompressed coordinates. Name common points in the final files.
  if (anchors) {
    const read = name => JSON.parse(fs.readFileSync(name, "utf8"));
    writeJSON(spec, { ...read(spec), anchors });
    const coords = new Map(Object.entries(anchors).map(([key, point]) => [point.join(), key]));
    const replace = item => {
      if (Array.isArray(item)) return coords.get(item.join()) ?? item.map(replace);
      if (item && typeof item === "object") return Object.fromEntries(Object.entries(item).map(([k,v]) => [k,replace(v)]));
      return item;
    };
    for (const name of ["places", "passages", "land"]) {
      const file = path.join(dir, name + ".json");
      writeJSON(file, replace(read(file)));
    }
  }
  const [world] = compile({ spec }).worlds;
  const bytes = Buffer.byteLength(renderThumbSVG(world));
  if (bytes >= plateLimit(world)) throw Error(world.id + " exceeds its plate budget");
  console.log(world.id, bytes, "/", plateLimit(world), "bytes");
}

const { group: join, place, box, ring, shape, line, times, arrow, smooth, ribbon, round } = K;
const cream = "#fff2ce", graphite = "#354445";
const panel = (x,y,w,h,tint,kind="metal") => shape(box(x,y,w,h),kind,tint);
const pathInk = (p,w,tint) => shape(ribbon(p,w),"roof",tint);

// Two runways form a V. The jet comes down the western arm (Texas, opening).
function strip(length, width) {
  return join(panel(-width/2,-length,width,length,graphite,"foundation"),
    times(Math.floor(length/22), i => panel(-1.3,-length+14+i*22,2.6,10,cream,"interior")),
    [-1,1].map(s => panel(s*(width/2-3)-0.6,-length+2,1.2,length-4,cream,"interior")),
    times(6, i => panel((i-2.5)*3-0.9,-length+2,1.8,8,cream,"interior")));
}
function jet() {
  return join([true,false].map(flip => place(join(
    shape([[0,-7],[80,-36],[83,-31],[75,-24],[13,11],[0,14]],"roof",ember),
    shape([[0,-51],[29,-64],[29,-60],[0,-39]],"roof",ember),
    panel(9,-40,7,19,graphite), panel(10,-37,5,11,cream),
    line([[24,-3],[72,-27]],0.9,"rail",1.6)
  ),0,0,{flip})),
  shape(smooth([[0,-65],[-7,-32],[-9,20],[-6,46],[0,57],[6,46],[9,20],[7,-32]],11,true),"roof",cream),
  shape([[-7,33],[-5,41],[0,45],[5,41],[7,33],[0,36]],"metal",graphite),
  panel(-2,-65,4,42,ember), times(5,i=>[-1,1].map(s => panel(6*s-1,i*6-8,2,2,graphite))));
}
function pickup() {
  return join([-1,1].map(s=>[-14,10].map(y=>panel(s*11-2,y,4,9,graphite))),
    panel(-11,-23,22,46,river), panel(-9,-21,18,16,graphite), panel(-9,-3,18,12,cream),
    panel(-9,10,18,6,graphite), panel(-9,17,18,5,river));
}
function pontoon() {
  return join([-1,1].map(s => join(
    shape([[s*11,-28],[s*13,-36],[s*16,-28],[s*16,29],[s*11,29]],"metal",cream),
    line([[s*15,28],[s*23,53],[s*38,77]],1.6,"canal"))),
    panel(-12,-26,24,52,cream),panel(-10,-22,20,10,river),panel(-10,12,20,10,river),
    panel(-4,26,8,6,graphite),panel(-9,-7,9,9,graphite),
    shape(ring(6,0,3),"roof",ember),shape(ring(-5,7,3),"roof",river));
}

// Two open ends for off-map destinations. No journey ever lands on one.
function proposal(y) {
  return place(join(
    line([[-111,-47],[112,-47],[112,47],[-111,47]],1.1,"rail"),
    line([[-111,-47],[-111,-11]],1.1,"rail"),line([[-111,11],[-111,47]],1.1,"rail"),
    shape(ring(-111,0,10),"roof",ember),shape(ring(-111,0,6.5),"interior",cream)
  ),1236,y);
}

function airfield() {
  // GeoNames US.txt, CC BY 4.0. ACT 4739545, dam 4739559, lake 4739540,
  // Bosque mouth 4675732, bridge 4739550 and Hilton 6485504. City from Natural Earth.
  const points = { field: [-97.22538,31.60879], dam: [-97.21695,31.60016],
    lake: [-97.22319,31.55301], fork: [-97.155,31.58905], bridge: [-97.12695,31.56267],
    hotel: [-97.12797,31.55984], city: Waco.slice(0,2) };
  const frame = M.flat(bounds,[-97.27,31.53,-97.084,31.64]);
  const fit = fitProjection({ kind: "equirectangular", barAtLatitude: points.city[1],
    scale: {distance: 2,units: "km"}, controls: Object.entries(points).map(([id,[lon,lat]]) =>
      ({id,lon,lat,at: frame.at(lon,lat)})) });
  if (fit.maxResidual > 4 || fit.inversions.length) throw Error("Check the Waco projection");
  const anchors = Object.fromEntries(fit.residuals.map(({id,at})=>[id,at.map(round)]));
  const { field, dam, fork, lake, bridge, city, hotel } = anchors;
  const [x,y] = field;
  const entry = [x,55], road = [x-121,y-11], south = [1290,779];
  Object.assign(anchors, { entry, road, south });

  // TIGER/Line 2024 McLennan County. First ring of Lk Waco, AREAWATER
  // record 91, projected through frame, simplified to 4.7 units and clipped.
  const shore = [
    [0,275], [3,277], [4,264], [25,264], [10,275], [8,293], [21,309], [14,320], [25,315], [51,341], [93,335],
    [84,325], [82,309], [104,336], [132,335], [171,305], [176,287], [179,312], [169,321], [192,329], [207,344],
    [218,332], [216,348], [225,353], [219,359], [219,378], [234,369], [241,386], [316,422], [315,407], [297,399],
    [308,397], [304,386], [260,353], [248,334], [274,357], [283,355], [286,364], [298,360], [336,399], [342,414],
    [349,415], [372,395], [376,409], [383,404], [413,409], [417,438], [440,414], [448,425], [444,435], [466,444],
    [499,488], [516,493], [582,561], [576,590], [583,606], [591,607], [587,623], [604,674], [595,668], [588,673],
    [591,650], [582,633], [564,640], [573,615], [560,600], [487,651], [475,675], [482,722], [464,706], [458,718],
    [457,694], [449,694], [450,702], [436,715], [428,739], [431,770], [410,855], [389,872], [373,867], [372,883],
    [345,916], [365,928], [342,923], [342,949], [328,934], [319,945], [318,960], [200,960], [211,953], [233,957],
    [264,945], [250,935], [235,903], [216,913], [206,907], [207,900], [237,894], [271,859], [286,853], [298,822],
    [289,797], [300,774], [289,753], [274,748], [277,763], [264,769], [262,790], [252,785], [264,732], [247,729],
    [250,686], [281,720], [287,715], [297,721], [310,708], [308,692], [336,657], [304,663], [242,625], [253,621],
    [247,595], [220,586], [198,543], [204,465], [192,442], [171,443], [156,463], [162,486], [148,494], [146,509],
    [138,509], [143,503], [138,486], [149,481], [139,466], [181,418], [140,405], [117,441], [99,452], [62,455],
    [52,476], [52,453], [12,447], [0,438]
  ];
  // Simplified LINEARWATER centre lines 226, 30 and 167 (Brazos), 119 and
  // 169 (Bosque and lake outlet). Join gaps and bend through the landmarks.
  const upper = [[700,0],[676,21],[672,61],[684,111],[697,181],[726,236],[762,229],[829,190],
    [925,128],[1005,147],[1055,221],[1051,275],[1016,330],[963,383],fork];
  const down = [fork,[868,472],[904,531],[949,586],[1013,649],bridge];
  const lower = [bridge,[1130,723],[1207,760],[1250,770],south,[1350,806],[1400,808]];
  const outlet = [dam,[446,404],[511,370],[575,340],[599,354],[645,343],[684,361],
    [734,348],[748,356],[754,400],[784,430],[801,436],fork];
  const wooded = (pts,width) => M.wood(K.rough(ribbon(smooth(pts,48),width),{amp:11,levels:1}));
  const cityBlocks = M.town(city,{turn:32,cols:7,rows:5,street:9,block:[30,24],
    skip:["0,0","1,0","0,4","6,4","6,3","5,4"],civic:["1,2","3,1","5,2"]});
  const riverBand = (pts,w) => shape(ribbon(smooth(pts,18),w),"water","#6097a9");
  const base = [x,y+48];
  const scene = join(
    riverBand(upper,22),riverBand([...down,...lower.slice(1)],24),riverBand(outlet.slice(2),14),
    // The embankment and the tree-lined approach to the inflatable.
    pathInk([[342,398],dam,[462,440],[577,560]],11,"#797f48"),
    pathInk([dam,[446,404],[511,370]],9,"#516b66"),
    times(6,i => place(panel(-1.5,-6,3,12,cream),449+7*i,402-3.6*i,{turn:-29})),
    place(strip(172,24),...base,{turn:44}), place(strip(205,34),...base),
    // The damaged fence beside the road. The truck comes through it.
    line([[x-97,104],[x-97,232]],2,"shaft"),
    line([[x-97,y+6],[x-97,y+50]],2,"shaft"),
    proposal(108),proposal(866),place(pickup(),...road),shape(arrow([[road[0]+15,road[1]],[x-49,y-3],[x-12,y]],{head:19,length:13}),"roof",river),
    place(jet(),x,155),shape(arrow([[x,215],[x,260]],{head:26,length:16}),"roof",ember),
    // The pontoon goes upstream. The launch made after the crash goes the other way.
    place(pontoon(),1008,643,{turn:-45,scale:1.35}),
    shape(arrow([[962,595],[909,537],[875,479]],{head:28,length:18}),"roof",river),
    shape(arrow([[598,354],[642,344],[687,360],[733,350]],{tail:4,neck:7,head:19,length:14}),"roof",reeds),
    place(join(panel(-39,-5,78,10,cream),[-23,23].map(u=>panel(u-3,-9,6,18,graphite))),...bridge,{turn:-52})
  );
  const land = {lakes:[shore],rivers:[[...upper,...down.slice(1),...lower.slice(1)],outlet.slice(2)],
    forests:[wooded(upper.slice(1),88),wooded(outlet.slice(3),90),wooded(down.slice(0,4),104),
      M.wood([[55,99],[156,137],[195,117],[190,157],[198,283],[177,295],[136,324],[103,289],[64,296],[36,224]])],
    roads:[{kind:"road",points:[[215,88],[road[0],174],road,[229,311],[292,339],[335,375]]}],
    blocks:cityBlocks.blocks};
  const places = {
    settlements:{
      "Waco airport":{at:field,major:true,kind:"illustrated",offset:[109,5]},
      "River fork":{at:fork,major:true,kind:"landmark",offset:[24,5]},
      "Lake Waco":{at:lake,major:true,kind:"illustrated",offset:[-12,-28]},
      "Waco Dam":{at:dam,kind:"illustrated",offset:[22,4]},
      "Suspension bridge":{at:bridge,kind:"illustrated",offset:[37,-12]}},
    estimates:{"Final approach":entry,"Fence road":road,"Brazos below Waco":south},
    titles: {
      "From Schiphol":[241,41,0,15,"warning"],"Saskia by air":[86,46,0,16,"warning"],
      "Forest camps":[65,89,-17,14,"forest"],"Rufus by road":[61,137,0,14,"river"],
      "Bosque":[332,147,0,18,"river"],"Brazos":[424,57,-24,18,"river"],
      "Both downstream":[338,252,18,16,"forest"],"Rufus upstream":[582,271,0,18,"river"],
      "Waco":{at:half(city),size:23,kind:"polity"},
      "Houston by air":[619,52,0,14,"warning"],"Too hot to leave":[619,70,0,13,"plain"],
      "Houston by road":[619,431,0,13,"warning"],"Hurricane ahead":[619,449,0,13,"plain"],
      "Waco · 45 °C":[280,96,0,19,"warning"],
      "A boar seeks water?":[196,308,-22,14,"river"],
      "Snout near midnight":[175,282,-22,16,"river"]},
    details: {Hilton:{at:hotel,kind:"landmark",minZoom:1.9,offset:[-15,6]}},
    regions: {"The fence and runway":[43,20,607,417],"The river fork":[386,228,857,588]}
  };
  const leg = (from,to,mode,via) => ({from,to,mode,via,directed:true});
  const cut = (from,to,reason) => ({from,to,directed:true,break:reason});
  const passages = [
    leg("Final approach","Waco airport","air",[[x,161],[x,213]]),
    leg("Brazos below Waco","River fork","river",[...lower.slice(1,4).reverse(),bridge,...down.slice(1,-1).reverse()]),
    cut("River fork","Lake Waco","Texas, pp. 55–60. Beau finds a camp near the lake. The pontoon launches on the lake while the inflatable stays below the dam."),
    cut("Lake Waco","Waco Dam","Texas, pp. 61–62. After the night search Rufus wakes late and drives to the Bosque below the dam."),
    cut("Waco Dam","Fence road","Texas, pp. 63–64. After the storm Rufus returns to camp, then patrols nearby roads."),
    leg("Fence road","Waco airport","land",[[x-68,y-5],[x-49,y]]),
    leg("Waco airport","Waco Dam","land",[[x-43,y+26],[x-56,y+53],[x-18,y+71],[x+31,y+87]]),
    leg("Waco Dam","River fork","river",outlet.slice(1,-1)),
    leg("River fork","Suspension bridge","river",down.slice(1,-1))];
  const visit = (id,place,label,pages,note,refs,target) => ({id,place,label,locator:"Texas · Goldmann pp. "+pages,note,
    refs,...(target && {links:[{label:"Follow the scene",hash:"#termination-shock-timeline?event="+target}]})});
  const route = (name,tint,note,visits) => ({name,major:true,tint,note,visits,
    refs:[...new Set(visits.flatMap(v=>v.refs))],stops:visits.map(v=>v.place)});
  const routes = [
    route("Saskia",ember,"Texas, pp. 9–19. Flying in from Schiphol, Saskia turns before the Houston descent. Here she lines up over the western runway.",[
      visit("flight/turn","Final approach","Within the tables","9–14","Landing in Houston would be possible. Taking off again after refuelling would be unsafe. A storm has brought Waco down to 45 °C, a temperature the aircraft tables cover.",[0,1,2],"turn"),
      visit("flight/impact","Waco airport","Before touchdown","18–19","The camera shows animals running across the runway. Saskia feels the blow while the jet is still in the air. Only as it skids does she recognize pigs.",[0,1],"impact")]),
    route("Rufus Grant",river,"Texas, pp. 51–67. Rufus thinks the heat will keep Snout near water. He takes a pontoon upstream, searches Lake Waco and finally sees the boar from his truck.",[
      visit("hunt/brazos","Brazos below Waco","Upstream by choice","51–55","Rutledge’s July call puts Snout at a wallow on a tributary. Turtle shells and fish bones in the photos suggest a life in water. The match leaves the direction of travel open.",[0,1],"sample"),
      visit("hunt/fork","River fork","Two ways upstream","55–56","Beau joins Rufus near Travis. After days on the pontoon they reach the mouth of the Bosque. Rufus scouts both branches in an inflatable.",[0,1,3],"fork"),
      visit("hunt/cove","Lake Waco","A shape apart","60–61","A mass of white fills the infrared sight. One animal stands apart from the rest. By the time Beau turns the boat the boar has vanished. The cove goes unnamed.",[1],"cove"),
      visit("hunt/dam","Waco Dam","A trail over the dam","62–63","Rufus takes the inflatable to the spillway. He finds the place where the herd climbed out. Rain sends him back to secure the boat to a tree.",[1],"storm"),
      visit("hunt/road","Fence road","Across the road","64–66","At 16:06 Rufus is driving by the fence. Snout bursts out of the woods and leads the herd through a washout beneath the wire.",[1],"road"),
      visit("hunt/field","Waco airport","Through the fence","66–69","Rufus sees the collision. He drives over the flattened fence and approaches the plane. Saskia later walks over to him on the runway.",[1],"meeting")]),
    route("Saskia and Rufus",reeds,"Texas, pp. 72–85. A truck carries the party to the inflatable. The pilot becomes a passenger on the Bosque and then the Brazos.",[
      visit("together/request","Waco airport","Houston again","72–74","Saskia names Houston and asks for discretion. Rufus offers a quick way off the airfield. There is a boat on the Bosque.",[1],"request"),
      visit("together/launch","Waco Dam","Back to the boat","74–78","The pickup disappears into the trees. Below the spillway the party loads the inflatable. Saskia unties the line as the current takes hold.",[1],"launch"),
      visit("together/fork","River fork","A turn to the right","78–80","From the confined channel of the Bosque the boat turns into the broad Brazos. The park screens the party from view.",[1]),
      visit("together/bridge","Suspension bridge","Past the hotel","82–85","The hotel comes into sight. They keep going, past the stadium. Rufus expects a hurricane delay of two or three days and suggests Beau’s pontoon.",[1],"wait")])
  ];
  // Only the first pane is projected. Reduce the survey and all its control
  // points together so the scale bar still measures landmarks in Waco.
  function half(p) { return p.map(v=>round(v/2)); }
  for (const k of Object.keys(anchors)) anchors[k]=half(anchors[k]);
  for (const k of ["rivers","lakes","forests"]) land[k]=land[k].map(r=>r.map(half));
  for (const item of [...land.roads,...land.blocks]) item.points=item.points.map(half);
  for (const s of Object.values(places.settlements)) {
    s.at=half(s.at);
    s.offset=half(s.offset);
  }
  for (const k of Object.keys(places.estimates)) places.estimates[k]=half(places.estimates[k]);
  for (const k of Object.keys(places.regions)) places.regions[k]=half(places.regions[k]);
  for (const p of passages) if (p.via) p.via=p.via.map(half);
  places.details.Hilton.at=anchors.hotel;
  const {titles,regions,settlements} = places;
  settlements["Lake Waco"].offset=[7,-24];
  const fieldArt = place(scene,0,0,{scale:0.5});
  const art=[fieldArt], ridges=land.ridges=[];
  const rule = points => art.push(line(points,1.6,"rail"));
  const stroke = (points,color,w=2) => art.push(pathInk(points,w,color));
  const arrowhead = (points,color) => art.push(shape(arrow(points,{tail:2.7,neck:4,head:12,length:9}),"roof",color));
  const roadLine = (kind,name,points) => land.roads.push({kind,name,points,minZoom:1});
  const water = (points,w=6) => {
    land.rivers.push(points);
    art.push(riverBand(points,w));
  };
  const spot = (name,at,offset=[9,5],kind="landmark",major=false,minZoom=1) =>
    settlements[name]={at,offset,kind,major,minZoom};
  const legend = (name,x,y,size=16,kind="plain",angle=0) => titles[name]=[x,y,angle,size,kind];
  const waypoint = (id,place,label,locator,note,refs,target,via,mode="land") => ({
    mark:{id,place,label,locator,note,refs:Array.isArray(refs)?refs:[refs],
      links:[{label:"Read the episode",hash:"#termination-shock-timeline?event="+target}]},via,mode
  });
  // A waypoint carries its incoming geometry or the reason the path breaks.
  function journey(name,tint,note,steps) {
    routes.push(route(name,tint,note,steps.map(s=>s.mark)));
    steps.slice(1).forEach(({mark,via,mode},i)=>{
      const from=steps[i].mark.place;
      passages.push(typeof via==="string"?cut(from,mark.place,via):leg(from,mark.place,mode,via));
    });
  }

  // Interlocking Gulf roads and waterways. The two Houston proposals at
  // left remain open even though a different journey reaches the hotel.
  regions["Two rivers to Houston"]=[708,16,675,225];
  rule([[710,248],[1391,248]]);
  rule([[1096,257],[1096,473]]);
  legend("The Gulf detour",840,42,22,"polity");
  legend("Mississippi",1217,52,18,"river",12);
  const bend = [822,83], camp=[862,127], sugar=[910,197], hotelStop=[971,141];
  const spill=[1192,90], orleans=[1276,111], diversion=[1287,156], port=[1330,205];
  water([[770,60],[794,77],[813,71],bend,[833,99],[857,96],camp,[874,147],[881,176],sugar,[918,222],[959,242]],8);
  water([[884,122],[933,123],[949,146],[970,154],[996,151],[1015,161],[1042,158],[1080,184],[1115,190]],4);
  legend("Buffalo Bayou",997,181,14,"river",8);
  water([[1108,24],[1129,65],[1155,59],spill,[1239,84],[1248,105],orleans,[1260,132],[1288,141],[1309,174],port,[1369,228]],8);
  water([[1288,141],diversion,[1256,181],[1247,206]],5);
  land.marshes=[[[1218,199],[1245,183],[1279,178],[1287,190],[1317,200],[1320,218],[1340,236],[1261,235],[1254,222],[1225,217]]];
  roadLine("highway","I-10",[[935,112],[1040,106],[1081,91],[1136,98],[1191,78],[1239,78],orleans]);
  roadLine("road","River road",[spill,[1229,93],[1252,119],[1251,139],[1282,150],[1302,181],port]);
  spot("College Station",bend,[-10,7],"camp");
  spot("Brazos camp",camp,[-12,6],"camp");
  spot("Sugar Land",sugar,[-10,7],"port");
  spot("Houston hotel",hotelStop,[12,5],"city",true);
  spot("Service plaza",[929,64],[-8,-9],"landmark");
  spot("Sulfur wharf",[1080,184],[10,5],"port");
  spot("Bonnet Carré",spill,[-10,-6]);
  spot("New Orleans",orleans,[12,-7],"city",true);
  spot("ERDD channel",diversion,[-9,6]);
  spot("Port Sulphur",port,[-12,16],"port");
  spot("Hendrik’s house",[1109,56],[-10,-7],"city");
  arrowhead([[1186,80],[1140,98],[1083,91],[1042,105]],reeds);
  arrowhead([[865,136],[881,172],[906,194]],river);
  arrowhead([[918,194],[939,181],[966,148]],ember);
  art.push(place(pickup(),1130,101,{scale:.62,turn:85}));
  legend("Lower Brazos",795,164,16,"river",18); legend("Interstate 10",1001,98,15,"plain");
  journey("Willem and Jules",reeds,"Louisiana to Houston I. A family visit becomes a trip to the delta. The diver joins only on the return leg. Willem meets the caravan outside Houston.",[
    waypoint("delta/bend","College Station","A rented pickup","Louisiana · the caravan at the river bend","Willem finds Saskia beside the Brazos near College Station. Her unexpected pause in Texas gives him time to make a separate journey.",4,"hendrik"),
    waypoint("delta/father","Hendrik’s house","On former swamp","Louisiana · the subdivision and old house","Hendrik and Bel drained this land near New Orleans. The road now threads through houses built on the part they sold. The precise site is unknown.",4,"hendrik","Louisiana follows Willem across East Texas to his father’s house without tracing the drive."),
    waypoint("delta/spill","Bonnet Carré","A pause at the cranes","The Mississippi Delta · spillway access road","Willem stops to watch the equipment and check messages. A diversion that protects the city from high water is his first lesson on this trip.",4,"channel",[[1143,71],[1162,73]]),
    waypoint("delta/parker","New Orleans","A conversation with Parker","The Mississippi Delta · the gallery","A colleague at Tulane directs him to Margaret Parker. She describes the land a free river could build by depositing sediment.",4,"channel",[[1231,94],[1250,113]]),
    waypoint("delta/bo","ERDD channel","The vest","The Mississippi Delta · gravel lot near the diversion","Willem leaves the main road for a channel carrying water toward the Gulf. Bo photographs a volunteer vest. Later the initials turn up at a Dutch protest.",[4,6],"vest",[[1252,129],[1260,141]]),
    waypoint("delta/jules","Port Sulphur","A man on a levee","The Mississippi Delta · Saskia’s messages","Saskia wants Jules Fontaine taken to Texas. The diver is waiting among his bags. Willem loops through the traces of old sulfur workings before heading back.",4,"pickup",[[1305,177]]),
    waypoint("delta/reunion","Brazos camp","Around the city","Houston I · changing drivers and finding Rufus","Jules takes over as traffic stalls on Interstate 10. They make their way around Houston and catch up near a state park on the Brazos by evening.",4,"pickup",[[1299,187],[1251,139],[1264,107],[1242,78],[1191,78],[1136,98],[1081,91],[1040,106],[945,111],[906,102],[885,105]])
  ]);
  journey("Saskia’s Houston visit",ember,"The Camp on the Brazos and Houston II. A race to a flooded parking lot gets the visitors back onto dry roads. T.R. then leads a tour by air and bus.",[
    waypoint("gulf/race","Brazos camp","Two teams","The Camp on the Brazos · settling the argument","The crews argue for a boat or a road vehicle to reach the rendezvous. A race allows both to try. The faster boat takes the place of Beau’s pontoon.",4,"race"),
    waypoint("gulf/bank","Sugar Land","The bank under water","Houston II · Mitch raises the propeller","Mitch edges over the flooded right bank. Rufus, on the road team, stands waiting knee-deep in water and consults an imaginary watch.",4,"race",[[874,147],[881,176]],"river"),
    waypoint("gulf/hotel","Houston hotel","A real arrival","Houston II · from the submerged parking lot to the hotel bar","After a transfer to vehicles, Saskia reaches T.R.’s private gathering near Buffalo Bayou. This hotel visit finally follows the aborted flight and the request for a ride.",4,"race",[[938,180],[954,163]]),
    waypoint("gulf/lunch","Service plaza","From flooded homes to lunch","Houston II · drone flight along the Katy Freeway","The aerial tour passes a drowned residential district. At the mobility center the guests meet their hosts for lunch, including Mohinder Singh.",4,"sulfur",[[988,117],[960,89]],"air"),
    waypoint("gulf/wharf","Sulfur wharf","The yellow stockpile","Houston II · bus toward Trinity Bay and the rail siding","The drones head east. A bus carries the party into the industrial waterfront. Here the guests can see sulfur in bulk before they board the westbound train.",4,"sulfur","Houston II changes from air to road before the wharf. The landing place and intervening drive are omitted.")
  ]);

  // Two journeys after the Dutch crisis. The Adriatic and New Guinea have
  // separate scales. The cove and the mine are drawn from the narrative.
  regions["The Beaver and the Saudi flight"]=[705,249,389,226];
  regions["Willem in New Guinea"]=[1097,249,298,226];
  legend("After the crown",871,278,20,"polity");
  legend("New Guinea",1235,278,20,"polity");
  const ij=[743,304], como=[812,356], lagoon=[879,327], brindisi=[971,397], vadan=[1026,376], stripSite=[1041,449];
  land.lakes.push([[802,340],[813,350],[816,368],[823,375],[823,358],[831,345],[817,352],[811,341]]);
  const adriatic=[[860,320],[884,318],[888,303],[911,313],[934,312],[946,322],[959,339],[987,349],[994,366],[1010,359],[1024,367],[1034,362],[1041,374],[1054,391],[1072,397],[1081,412],[1087,426],[1045,416],[1011,412],[1000,429],[985,407],[968,401],[959,391],[940,387],[932,375],[917,370],[902,356],[885,352],[876,334]];
  art.push(shape(adriatic,"water","#89aeb3"),shape([[1010,379],[1022,372],[1030,374],[1034,382],[1028,388],[1019,386]],"foundation","#b9955a"));
  spot("Amsterdam",ij,[10,4],"port");
  spot("Lake Como",como,[-8,12],"illustrated");
  spot("Venice",lagoon,[10,2],"port",true);
  spot("Brindisi",brindisi,[-10,12],"port");
  spot("Vadan",vadan,[8,-10],"port",true);
  spot("The Line",stripSite,[-10,6],"landmark",true);
  arrowhead([[751,310],[781,326],[804,350]],ember);
  arrowhead([[885,337],[912,360],[940,380],[964,392]],ember);
  arrowhead([[1029,388],[1041,411],[1041,440]],ember);
  legend("Adriatic",956,353,15,"river",27);
  art.push(place(jet(),811,424,{scale:.34,turn:-100}));
  legend("Hydrogen",814,463,15,"warning");
  journey("Saskia after abdication",ember,"The Beaver to The Line. Water offers an alternative runway. At Vadan a new aircraft extends her range but leaves the same question about finding fuel at the far end.",[
    waypoint("beaver/ij","Amsterdam","A different pilot","The Beaver · the IJ and the range of the floatplane","Saskia signs her abdication in Lotte’s favor before departing. The Beaver cannot reach the Venetian lagoon from the IJ on one tank.",8,"abdicate"),
    waypoint("beaver/como","Lake Como","Room to grieve","The Beaver · coffee by the lake","Saskia puts down to take on fuel and leave her second pilot behind. Once in level flight again she has time alone to cry.",8,"abdicate",[[779,326],[791,339]],"air"),
    waypoint("beaver/lagoon","Venice","A short tow","The Beaver · mooring by St. Mark’s and the island gathering","A boat helps the seaplane cover the last few meters. The guests discuss the delay of the monsoon and whether a model of the Texas project alone can answer their questions.",8,"abdicate",[[845,340]],"air"),
    waypoint("beaver/heel","Brindisi","On the Italian side","Vadan · two refueling calls on the Adriatic","Michiel knows where to stop along the Italian coast. After an unnamed festival town the pair pause near Brindisi and look across the water at the docks.",8,"vadan",[[892,350],[916,367],[941,386]],"air"),
    waypoint("beaver/cove","Vadan","Two yachts at a pier","Vadan · northern cove and Netherworld meeting","They cross to an island off Albania. The conference map gathers lowlands under one name. A prince offers Saskia a hydrogen plane. She wonders where she could refuel it.",8,"vadan",[[995,384]],"air"),
    waypoint("beaver/line","The Line","A second design","The Line · the airstrip and tour with Fahd","On a visit to Saudi Arabia the pilot recognizes tanks for sulfur dioxide inside a very different aircraft. A warning in the cafeteria sends her back to her phone.",8,"hangar","The Line resumes aboard the prince’s aircraft. The journey from the conference to the new plane is left open.")
  ]);
  const ed=[1147,376], mine=[1293,314], ward=[1221,404], tarmac=[1305,449];
  ridges.push([[1134,346],[1198,338],[1241,317]],[[1267,351],[1304,343],[1358,315]]);
  for (let n=0;n<4;n++) art.push(shape(ring(...mine,37-7*n,20-4*n,17),"foundation",n%2?"#856648":"#bd9867"));
  spot("Uncle Ed’s",ed,[11,-9],"city");
  spot("Sneeuwberg",mine,[-25,-11],"illustrated",true);
  spot("St. Patrick’s",ward,[10,5],"landmark");
  spot("Tuaba airstrip",tarmac,[-11,2],"illustrated",true);
  art.push(place(strip(79,13),1342,432,{turn:-115}));
  arrowhead([[1153,368],[1211,337],[1259,321]],reeds);
  arrowhead([[1291,337],[1272,366],[1224,395]],reeds);
  roadLine("street","To Ed’s compound",[ed,[1157,398],[1183,412],ward]);
  journey("Willem in New Guinea",reeds,"Tuaba to Rijsttafel. The altitude of a mine interests T.R. In the town below, the order of events makes every choice of shelter or transport a political decision.",[
    waypoint("papua/ed","Uncle Ed’s","A family alternative","Tuaba · choosing quarters and talking to Ed","Willem prefers his uncle’s compound to an airport hotel. Family history gives him a way into a conversation about the mountain operation.",9,"ed"),
    waypoint("papua/pit","Sneeuwberg","An outsized setting","Sneeuwberg · the helicopter ascent and T.R.’s presentation","The launcher looks small amid the machinery of the open pit. T.R. can now talk of several sites and the climate each might influence.",9,"mine",[[1171,356],[1230,332]],"air"),
    waypoint("papua/roof","St. Patrick’s","A roof in demand","St. Patrick’s · circling the Sam Houston and landing","The pilot pulls away from the hotel before it explodes. At the hospital the passengers help push their helicopter off the roof to make way for casualty flights.",9,"roof",[[1312,354],[1263,375]],"air"),
    waypoint("papua/court","Uncle Ed’s","A familiar spectator","St. Patrick’s · the sister’s lift / Uncle Ed’s · badminton","Sister Catherine takes Willem and Amelia back. A spectator at the badminton court turns out to be Bo, ready to discuss copper and the limitations of private security.",9,"bo",[[1183,412],[1157,398]]),
    waypoint("papua/dinner","St. Patrick’s","Dinner at the medical pavilion","Rijsttafel · upper conference room","Willem challenges T.R. about consulting India. The gathering lasts into the night, leaving them in the right building to see the arrival of troops on the roof.",9,"stay","Rijsttafel starts at the hospital. The trip from Ed’s compound is omitted."),
    waypoint("papua/runway","Tuaba airstrip","An empty seat","Rijsttafel · the aircraft steps","A helicopter delivers the evacuees to T.R.’s waiting jet. Amelia gets aboard. Willem declines the flight as military transports arrive, choosing to watch Bo from close by.",9,"stay",[[1267,419],[1288,435]],"air")
  ]);

  // Five rivers and two glacial valleys. The Line is a moving claim in
  // the story. Avoid an international boundary drawn as if it were fixed.
  regions["Punjab and the Line"]=[17,484,440,455];
  regions["Columbia crossing"]=[464,484,229,286];
  rule([[460,490],[460,775]]);
  legend("The five rivers",140,520,22,"polity");
  legend("Ladakh",337,588,18,"range");
  legend("Kashmir",96,581,16,"range",-15);
  const amritsar=[143,746], beas=[183,772], ravi=[104,714], high=[121,618], sutlej=[103,841];
  const cityEast=[241,805], manali=[280,706], rohtang=[297,657], lakeRoad=[357,604], barracks=[376,536], crest=[422,513];
  // Render only the stretches Laks thinks about or explores.
  water([[129,583],[108,604],[72,611],[62,637],[28,652]],4);
  water([[241,644],[219,627],[167,630],[132,660],[86,661],[74,686],[25,700]],5);
  water([[226,667],[190,677],[172,700],[131,698],ravi,[52,750],[28,745]],5);
  water([[279,677],manali,[245,711],[231,747],beas,[142,797],[127,829]],5);
  water([[423,712],[383,730],[351,729],[334,756],[277,751],[227,780],[181,815],[127,829],sutlej,[82,867],[29,880]],6);
  legend("Jhelum",68,623,15,"river",-24);
  legend("Chenab",161,634,15,"river",-17);
  legend("Ravi",62,723,15,"river",-20);
  legend("Beas",195,751,15,"river",-20);
  legend("Sutlej",138,854,15,"river",-23);
  ridges.push([[169,559],[213,566],[247,598],[287,607]],
    [[256,638],[312,656],[375,689],[424,683]],[[322,551],[350,571],[397,579]],[[377,515],[415,539],[440,557]]);
  land.lakes.push([[321,588],[335,585],[370,598],[389,594],[415,601],[446,626],[435,627],[408,614],[381,606],[365,608],[345,598]]);
  roadLine("road","Pass road",[cityEast,[292,791],[320,768],[323,749],manali,[286,685],[279,676],[294,672],rohtang]);
  roadLine("track","South shore",[[317,603],[341,606],lakeRoad,[392,615],[420,628]]);
  spot("Delhi",[232,910],[-12,4],"city");
  spot("Amritsar",amritsar,[-9,15],"city",true);
  spot("Beas bank",beas,[8,13],"camp",false,1.6);
  spot("Ravi bend",ravi,[10,3],"camp",false,1.6);
  spot("Kashmir waters",high,[10,-14],"landmark",false,1.5);
  spot("Ferozepur",sutlej,[-9,-6],"city");
  spot("Chandigarh",cityEast,[10,6],"city",true);
  spot("Manali",manali,[9,14],"city");
  spot("Rohtang",rohtang,[10,-12],"pass");
  spot("Pangong Tso",lakeRoad,[-5,24],"battlefield",true);
  spot("Barracks",barracks,[-13,9],"battlefield");
  spot("Snow crest",crest,[-15,5],"pass",false,1.5);
  arrowhead([[225,898],[198,843],[156,770]],violet);
  arrowhead([[119,839],[178,830],[246,808]],violet);
  arrowhead([[318,767],[320,747],[291,717]],violet);
  arrowhead([[380,532],[395,525],[412,516]],violet);
  legend("The road north",106,919,17,"warning");
  journey("Deep Singh in Punjab",violet,"Pentapotamia to Chandigarh. Between an oxygen shortage and an apprenticeship, Laks undertakes an informal survey of the rivers that give Punjab its name.",[
    waypoint("punjab/oxygen","Delhi","Tools for the langars","Pentapotamia · volunteering at three oxygen stations","His training as a welder has a use here. Laks helps connect oxygen equipment. He waits to tell his parents about his own illness until he has recovered.",5,"oxygen"),
    waypoint("punjab/soil","Amritsar","Work in the dirt","Amritsar · the akhara","He helps loosen the soil of the wrestling ground. An hour’s shared labor gives him a way to belong even when conversation is hard.",5,"pit",[[207,867],[179,822],[165,786]]),
    waypoint("punjab/beas","Beas bank","The first river","Chandigarh · start of the five-river detour","From Amritsar he can visit two rivers in a day. He begins with the western bank of the Beas and reflects on the limit of Alexander’s advance.",5,"five",[[164,758]]),
    waypoint("punjab/ravi","Ravi bend","A shifting border","Chandigarh · a bend on the Indian side","The river has wandered across the line on the map. He finds a bend where he can wade and watch the fish without crossing into Pakistan.",5,"five",[[153,736],[128,728]]),
    waypoint("punjab/kashmir","Kashmir waters","Two upper reaches","Chandigarh · Chenab and Jhelum","The northern excursion brings the mountains back into view. One stop groups two rivers accessible from Kashmir. The account supplies no order between their banks.",5,"five","Chandigarh names the two rivers but gives no road or separate stopping places in Kashmir."),
    waypoint("punjab/sutlej","Ferozepur","The breadbasket","Chandigarh · return by Himachal Pradesh and the Sutlej","A checkpoint prompts a detour. Near Ferozepur the flat, productive landscape and the monuments to old wars give Laks a sense of the land at stake.",5,"five","Chandigarh skips the exact location of the checkpoint and the crossing on foot."),
    waypoint("punjab/staff","Chandigarh","A teacher’s hint","Chandigarh · Ranjit looks at the mountains","The trip ends at a new practice ground. To a student eager for full contact, Ranjit suggests looking into what happens on the Line of Actual Control.",5,"five",[[173,831],[212,819]])
  ]);
  journey("The high frontier",violet,"Himachal Pradesh to the second chapter called The Line of Actual Control. Fitness, oxygen and the ability to record a fight matter on this border. The two arenas have no surveyed connection.",[
    waypoint("frontier/breath","Chandigarh","Preparing for altitude","Himachal Pradesh · the breathing apparatus","Already winded during bouts in the city, Laks begins to prepare for the climb. Gopinder brings his own experience of playing kabaddi on a single breath.",5,"band"),
    waypoint("frontier/taxis","Manali","Where the roads meet","Rohtang · the approach from Shimla","Travelers with very different aims come through Manali. Beyond town the tunnel offers a shortcut but the volunteers head up toward the snow.",5,"pass",[[292,791],[320,768],[323,749]]),
    waypoint("frontier/climb","Rohtang","Quicker on foot","Rohtang · taxi drivers stop before noon","The drivers put them out. The walkers can cut across the switchbacks. Laks feels the weight of his own equipment as they climb in thin air.",5,"pass",[[286,685],[279,676],[294,672]]),
    waypoint("frontier/shore","Pangong Tso","A bus under observation","The Line of Actual Control I · south shore / Big Fish · ride back","After screening the volunteers travel by bus along the lake. Pippa records the fight and edits it on the way back. Laks is soon famous online as Big Fish.",5,"fish","The journey in Ladakh intervenes between Rohtang and the volunteer bus. The lake marks the vicinity of the fight."),
    waypoint("frontier/snow","Barracks","A feint in deep snow","The Blue Herons · the virtual building / The Barracks · dawn attack","Laks studies the low ceiling, then finds a way to fight outside. A retreat draws opponents out and a snowboard carries him down to their leader.",5,"board","The Blue Herons moves on through a season of other engagements. No road from the lake to this valley is supplied."),
    waypoint("frontier/crest","Snow crest","The next valley","The Line of Actual Control II · the first man over the ridge","Laks climbs to the east instead of pursuing the retreating team. Drones record him reaching the crest. Trucks appear below and he collapses amid a piercing sound.",5,"summit",[[390,529],[402,520]])
  ]);

  // The crossing in the opposite hemisphere reverses the direction of
  // the salmon trips. No town is assigned to the unnamed US bridge.
  legend("The Columbia",573,521,20,"polity");
  const cabins=[506,560], trail=[586,585], bank=[568,659], roadBridge=[580,691], plaza=[590,752];
  water([[623,537],[617,556],[596,562],trail,[597,608],[558,633],bank,[573,676],roadBridge,[560,743],[522,764]],9);
  rule([[468,626],[686,626]]);
  roadLine("road","Riverside highway",[bank,[591,682],[600,711],plaza]);
  stroke([[546,698],[609,685]],graphite,5);
  stroke([[546,697],[609,684]],cream,1.6);
  spot("Coolattin",cabins,[9,-7],"camp");
  spot("Trail",trail,[9,9],"city");
  spot("Left bank",bank,[13,3]);
  spot("Old bridge",roadBridge,[-22,15],"illustrated");
  spot("Truck stop",plaza,[9,-4],"landmark");
  arrowhead([[588,599],[591,610],[562,634],[568,652]],violet);
  legend("Canada",518,610,14,"plain");
  legend("US",515,649,14,"plain");
  journey("Laks goes south",violet,"After Cyberabad, Laks returns to Canada by air. A family gathering, a drive with his uncle and a swim put him in the path of a truck. The unnamed bridge and plaza have no fixed coordinates.",[
    waypoint("smolt/cabins","Coolattin","The request","Coolattin, British Columbia · clearing up after the party","At a family gathering Laks proposes imitating a young salmon. He needs a ride to the Columbia, where the current will carry him toward the United States.",10,"smolt"),
    waypoint("smolt/ride","Trail","A change of clothes","Trail · Dharmender’s Subaru","His uncle drives in darkness while Laks struggles with a wetsuit from the consulate. The exact departure point from the bank is uncertain.",10,"trail",[[545,572],[569,573]]),
    waypoint("smolt/water","Left bank","Finding the shore","The Columbia River · the first light","Laks leaves the dark water and finds a rocky shore. His newly sensitive hearing helps him orient himself on land.",10,"cross",[[597,608],[558,633]],"river"),
    waypoint("smolt/bridge","Old bridge","Following the highway","The Columbia River · bridge and shops","Walking south, he reaches a bridge where two roads meet. Beyond it a town offers places to eat and a truck with a long container in tow.",10,"cross",[[589,676]]),
    waypoint("smolt/plaza","Truck stop","A warning smell","The Columbia River · the glowing sign / Squeegee Ninja · replay","He wakes in a parking lot and registers a synthetic smell that others cannot detect. Footage of the ensuing fight will eventually lead Rufus to Pippa.",[10,11],"video","The Columbia River lets Laks sleep through the drive. The stop belongs farther down the highway, outside the scale of this inset.")
  ]);

  // The approach from the recovery nets runs north. The old marble road
  // runs SSW from Central. Keep the below-ground section clear of the plan.
  regions["The Flying S"]=[704,481,687,469];
  legend("Pina2bo",836,524,27,"polity");
  legend("Flying S · West Texas",840,551,16,"desert");
  const airstrip=[1161,538], tunnel=[1067,580], central=[943,655], shaft=[1210,657], site=[1182,681];
  const canyon=[860,815], foot=[908,749], freight=[1040,660], pit=[1100,637], stock=[1140,609];
  const grove=[1338,900], catchment=[1120,875], slope=[1065,789], ridge=[1104,761], flats=[1130,722];
  const zero=[1306,705], chamber=[1306,814], tables=[1280,561];
  spot("Flying S strip",airstrip,[-45,-16],"illustrated",true);
  spot("Rail tunnel",tunnel,[-14,-8]);
  spot("Central",central,[-10,-19],"illustrated",true);
  spot("Gun shaft",shaft,[17,-28],"illustrated",true);
  spot("Beside the shaft",site,[12,18],"illustrated");
  spot("Marble mine",canyon,[-12,21],"illustrated",true);
  spot("Valley road",foot,[-10,-3]);
  spot("Containers",freight,[9,18],"illustrated");
  spot("Unloading pit",pit,[9,-5],"illustrated",false,1.5);
  spot("Sulfur pile",stock,[-21,-1],"illustrated");
  spot("Pecan grove",grove,[-32,8],"illustrated");
  spot("Recovery nets",catchment,[-39,8],"illustrated",true);
  spot("Forced landing",slope,[-10,6],"landmark");
  spot("Burning drone",ridge,[11,6],"pass",false,1.6);
  spot("Open ground",flats,[-12,-4],"illustrated");
  spot("Level zero",zero,[12,-1],"illustrated");
  spot("Chamber",chamber,[18,5],"illustrated",true);
  spot("Terminal camp",tables,[-9,1],"camp");
  legend("Below",1333,654,18,"plain");
  legend("Rio Grande",931,934,17,"river");
  legend("Rufus",846,706,18,"river");
  legend("Laks on foot",1170,801,16,"warning");
  legend("Jules and Saskia",1152,576,15,"warning");
  water([[713,839],[750,862],[743,893],[822,901],[874,912],[925,902],[958,914],[1005,929],[1081,920],[1132,932],[1193,919],[1240,941],[1293,927]],9);
  ridges.push([[731,582],[837,585],[932,562],[1012,585],[1054,571]],[[1080,586],[1140,594],[1217,581],[1372,596]],
    [[746,766],[795,757],[863,794],[914,829],[977,821]],[[930,771],[970,763],[1005,774],[1040,806]],
    [[1062,766],[1109,741],[1158,758],[1231,741]]);
  land.deserts=[[[738,625],[819,601],[900,615],[942,683],[989,660],[1114,681],[1152,708],[1055,741],[953,719],[868,751],[756,711]],
    [[943,843],[1014,819],[1128,828],[1244,809],[1233,886],[1167,905],[1077,900],[986,891]]];
  roadLine("track","Old Marble Road",[central,[933,687],[898,703],[922,730],[927,760],[906,791],canyon]);
  roadLine("road","New Marble Road",[[761,648],[781,690],[773,728],[813,779],[804,805],canyon]);
  roadLine("rail","Flying S siding",[[1371,513],[1202,527],airstrip,tunnel,[1039,613],freight,pit]);
  roadLine("road","Shift road",[airstrip,[1144,568],[1171,592],[1181,620],shaft]);
  const hopper=(cx,cy)=>place(join(panel(-10,-5,20,10,graphite),panel(-8,-3,16,6,"#d9a52c")),cx,cy,{turn:-20});
  const net = (cx,cy)=>place(join(panel(-17,-13,34,26,"#ad9e68"),
    times(5,k=>line([[-14+k*7,-13],[-14+k*7,13]],0.8,"wall")),
    times(4,k=>line([[-17,-10+k*7],[17,-10+k*7]],0.8,"wall"))),cx,cy,{turn:-11});
  art.push(place(strip(116,15),1217,529,{turn:-100}),place(jet(),1152,536,{turn:78,scale:.33}),
    times(3,k=>hopper(1048+21*k,657-8*k)),
    shape([[1116,623],[1139,594],[1165,616],[1141,627]],"roof","#e8bb38"),
    shape([[1116,623],[1139,594],[1141,627]],"interior","#f7d565"),
    shape(ring(...pit,9,6),"foundation",graphite),shape(ring(...central,31,20),"foundation","#ac9068"),
    times(6,k=>panel(923+(k%3)*15,646+Math.floor(k/3)*11,10,7,cream)),
    shape(ring(...canyon,24,10),"foundation",graphite),
    shape(ring(...canyon,17,6),"interior","#847762"),
    shape(ring(...shaft,26,24,24),"foundation",graphite),
    times(6,k=>shape(ring(1210+15*Math.cos(k*Math.PI/3),657+15*Math.sin(k*Math.PI/3),5.1),"metal",cream)),
    shape(ring(...shaft,7),"interior","#181c1a"),
    net(1102,859),net(1142,850),net(1108,891),net(1148,882),
    times(12,k=>shape(ring(1320+(k%4)*12,887+Math.floor(k/4)*13,5),"roof",reeds)),
    panel(1295,684,21,142,graphite),panel(1299,690,13,124,"#b9b19c"),
    times(6,k=>panel(1293,702+k*16,25,3,cream)),
    shape(ring(...chamber,15,19),"foundation",graphite),shape(ring(...chamber,11,15),"interior","#cf7733"));
  rule([[1274,638],[1274,847],[1380,847]]);
  stroke([shaft,[1249,657],[1258,698],[1295,705]],graphite,1.4);
  stroke([pit,[1129,613]],graphite,4);
  arrowhead([[1360,515],[1250,525],[1199,529]],ochre);
  arrowhead([[1171,593],[1184,616],[1199,633]],ember);
  arrowhead([[862,801],[887,773],[908,752]],river);
  arrowhead([[917,737],[961,693],[1019,667]],river);
  arrowhead([[1310,888],[1259,862],[1169,872]],violet);
  arrowhead([[1117,843],[1102,813],[1076,794]],violet);
  arrowhead([[1070,783],[1104,762],[1130,724],[1177,689]],violet);
  journey("The first demonstration",ochre,"Houston II through The Chihuahuan Desert. A train takes the guests to a device largely hidden underground. What they see from inside becomes clearer when T.R. fires it.",[
    waypoint("train/wharf","Sulfur wharf","From bulk cargo to sleeping car","Houston II · private compartments and the siding","Saskia takes a compartment. Ordinary passenger cars join the party’s train farther down the line, putting the travelers in reach of one another.",4,"train"),
    waypoint("train/strip","Flying S strip","A landmark through glass","The Chihuahuan Desert · train passing the airstrip","A line of parked aircraft helps Saskia read the map. The track leads southwest into the ranch. The party has come by train, even though a plane will collect them.",4,"volley","West Texas follows the conversations in the carriage. The rail line beyond Houston resumes here at the ranch."),
    waypoint("train/tunnel","Rail tunnel","One road for wheels and rails","The Chihuahuan Desert · through the rock","At the last barrier before the complex the road and railway share a short tunnel. Beyond it the ground changes from the flat northern plain to broken country.",4,"volley",[[1132,553],[1102,563]]),
    waypoint("train/gun","Gun shaft","Inside the cylinder","The Chihuahuan Desert · descent and two hatches","T.R. takes Saskia and the mayor into the works. Looking up from below the piston and then standing on top of it gives them a sense of the stroke of the machine.",4,"volley","The Chihuahuan Desert cuts from the arrival of the train to a tour with a smaller party."),
    waypoint("train/field","Open ground","The children’s launch","The Chihuahuan Desert · rocket club between the gun and Central","A meeting of young model rocketeers on the flats provides the opening act. T.R. uses camera feeds to show what happens to the hardware after his own salvo.",4,"volley","The Chihuahuan Desert resumes two hours after the tour at the meeting of the rocket club.")
  ]);
  journey("Rufus and the falconers",river,"From a new home in the mountains to the top of a sulfur heap. Freight cars give Rufus cover as he works his way along a train to the conveyor.",[
    waypoint("defense/pod","Central","Trying to sleep","Pina2bo I · first week on the ranch","Rufus parks near the gun and sleeps in a soundproof pod. He wants a quieter place. A name on a navigation screen is enough to send him exploring.",7,"marble"),
    waypoint("defense/mine","Marble mine","Shelter in the heights","Pina2bo I · Old Marble Road / The Marble Mine · new arrivals","A canyon near the crest receives little sun. The mine becomes a home for Rufus and a base for the eagle project. During the blackout he heats his soldering iron in a fire.",[7,12],"horses",[[933,687],[898,703],[922,730],[927,760],[906,791]]),
    waypoint("defense/mirror","Valley road","Light on a slope","Pina2bo II · the mirror signal and the runner","A flash above the plain makes Rufus pause. The scout brings word of a burden on the stranger’s back. Rufus tells the others that Saskia may be down at the gun.",12,"mound",[[886,775],[903,756]]),
    waypoint("defense/box","Containers","Leaving the saddle","Pina2bo II · drone attack near the station","Rufus rides wide of the captive workers at Central. His mount goes down. Under the nets he can scramble on foot from one container to the next.",12,"mound",[[951,702],[983,686],[1012,669]]),
    waypoint("defense/pit","Unloading pit","Counting the cars","Pina2bo II · the leading wagon","The freight train is full of sulfur. He measures progress in cars until a cluster of drones ambushes him beside the wagon tipped over the pit. Eagles descend into the dust.",12,"mound",[[1065,652],[1088,642]]),
    waypoint("defense/pile","Sulfur pile","A view through the sight","Pina2bo II · the idle belt / Queen of the Netherworld · explanation at the grill","A stationary conveyor gives the wounded Rufus a way out. From the heap he waits for a clear view of the pack. He wants the man carrying it to survive.",[12,13],"mound",[[1112,630],[1123,620]])
  ]);
  journey("Laks approaches the gun",violet,"The Pecan Orchard and Pina2bo II. The camera crew stages a public action near the river. A failed flight leaves Laks with a heavy pack and a private decision on the flats.",[
    waypoint("raid/orchard","Pecan grove","Into the trees","The Pecan Orchard · truck through a fence","After days in the truck, Laks finds himself hidden among rows of trees. Electricity fails. Another vehicle arrives as the container is opened. The grove has no surveyed location.",11,"nets"),
    waypoint("raid/nets","Recovery nets","A recorded message","The Pecan Orchard · mesa above the Rio Grande","A passenger drone brings him to the nets. Raju has the crew film Laks cutting a support. A claim about the late monsoon forms part of the performance.",11,"nets",[[1259,862],[1183,872]],"air"),
    waypoint("raid/slope","Forced landing","A short second flight","Pina2bo II · the damaged aircraft on the slope","One arm of the aircraft is broken. Flying north in the dark it comes down well short of the goal. Laks gets out and climbs to see where he is.",12,"halt",[[1115,842],[1102,813]],"air"),
    waypoint("raid/pack","Burning drone","Over the crest","Pina2bo II · looking back at the aircraft","Returning to the high point with his pack, Laks sees the machine burning behind him. He must make the descent as daylight comes.",12,"halt",[[1082,779]]),
    waypoint("raid/bite","Open ground","A changed expectation","Pina2bo II · rattlesnake on the approach","A bite leaves him limping. Laks begins to think he will have to surrender afterward. The gun is still ahead across the open ground.",12,"halt",[[1115,739]]),
    waypoint("raid/halt","Beside the shaft","A person on the ladder","Pina2bo II · final approach / Queen of the Netherworld · report from the plane","He stops after seeing someone come up from below. The rounds hit his load. Laks dies outside the shaft and the contaminated ground is covered with sulfur.",[12,13],"halt",[[1156,704],[1174,688]])
  ]);
  journey("Saskia below and above",ember,"Flying S through Queen of the Netherworld. The right-hand section separates the levels of the shaft. The last flight returns to the ranch on a later day.",[
    waypoint("return/strip","Flying S strip","An aircraft on the ground","Flying S · waiting with Fenna","The new airplane needs fuel. Jules hopes for a look at the gun, so he joins Saskia on her planned evening walk.",11,"flash"),
    waypoint("return/dark","Gun shaft","A moving shadow","Flying S · shift change on the paved road","A light passes overhead as the two walk. The lights on the ground fail. Saskia calls out to avoid startling the guards before T.R. comes forward.",11,"flash",[[1144,568],[1171,592],[1181,620]]),
    waypoint("return/zero","Level zero","A refuge","Pina2bo II · the lift and amplified instructions","With the controls damaged, the party gets into the shaft and shelters at level zero. They hear the drones directing people elsewhere. This descent is shown in section.",12,"shaft",[[1249,657],[1258,698],[1295,705]]),
    waypoint("return/candles","Chamber","Under the piston","Pina2bo II · bottle signal / Combustion Chamber · candles","Saskia waits with T.R. at the lower hatch while Jules climbs. Once inside, they debate what the models for Punjab include. Help arrives in protective clothing.",12,"candles",[[1306,742],[1306,782]]),
    waypoint("return/approach","Flying S strip","The second landing","Queen of the Netherworld · flight with Mohinder","Saskia pilots the last approach back from Houston. She sees the yellow covering near the gun and taxis among military aircraft.",13,"yellow","The rescue and journey back to Houston intervene. Queen of the Netherworld opens during the return flight."),
    waypoint("return/film","Terminal camp","A place at the table","Queen of the Netherworld · grill and picnic table","Outside the powerless terminal, Rufus explains the shots. Saskia encourages Pippa to tell the rest. She joins Mohinder and T.R. to consider how to honor Laks.",13,"memorial",[[1206,553],[1242,563]])
  ]);
  publish("",{
    name:"Two Texas airfields",layout:"dense",
    sources:[...sources,"https://download.geonames.org/export/dump/US.zip",Waco[3],
      "https://www2.census.gov/geo/tiger/TIGER2024/AREAWATER/tl_2024_48309_areawater.zip",
      "https://www2.census.gov/geo/tiger/TIGER2024/LINEARWATER/tl_2024_48309_linearwater.zip"],
    note:"One flight ends on a runway at Waco. Another brings Saskia and Mohinder to the Flying S, where they join a discussion about a memorial to Laks. Only Waco is to scale. Waco Regional stands for the airport, Lake Waco for an unnamed cove. Airport, dam, lake, fork, hotel and bridge follow GeoNames (CC BY 4.0), the city Natural Earth and waterways simplified US Census TIGER/Line 2024 records for McLennan County. Runways, woods, streets and paths are schematic. The two open rings are proposals. The other panels sketch separate journeys at different scales from the narrative. River bends, roads, landing sites and distances there are approximate. The shaft section gives depth order only. The grove, border fights and unnamed US bridge are unlocated.",
    geography:{chart:"land",climate:"none",compass:[333,380],panels:{x:[700],y:[480]},cartouche:[505,805],
      scale:{...fit.scale,width:round(fit.scale.width/2),label:"2 km · Waco only"}},
    land,places,passages,scene:join(art),books:[book(routes)]
  },anchors);
}

airfield();

// One collision, two fields of view. The book starts above the runway, then
// goes back years. readingOrder preserves the cut without reversing either trip.
function braid() {
  const books = [title], segment = "scenes";
  const regions = [
    {id:"brief",label:"Dispatches",sublabel:"Willem",tint:reeds},
    {id:"sky",label:"Crown",sublabel:"Saskia",tint:ember},
    {id:"ground",label:"Meetings",sublabel:"Texas and abroad",tint:ochre},
    {id:"hunt",label:"Pursuit",sublabel:"Rufus Grant",tint:river},
    {id:"line",label:"Frontier",sublabel:"Deep Singh",tint:violet}
  ];
  const event = (id,name,track,t,date,pages,note,kind="milestone",refs=[1]) =>
    ({id,name,track,t,segment,books,kind,date,locator:"Texas · Goldmann pp. "+pages,refs,note});
  const events = [
    event("heat","Too hot to leave","sky",6,"Before descent","9–10","The jet has burned enough fuel on the flight from Schiphol to land at Houston. A full tank would make a safe takeoff impossible in the heat.","milestone",[0,1,2]),
    event("turn","Waco at 45 °C","sky",7,"Weather report","10–11","Willem and the controllers bring news of the storm. Waco is now just cool enough to put the jet back within the manufacturer’s tables.","milestone",[0,1]),
    event("camera","Under the nose","sky",9,"Final approach","17–18","The angle of the windscreen hides the ground ahead. Cries from the cabin make Saskia look down at the camera display. Something is crossing the runway."),
    event("impact","A blow in the air","sky",10,"Before touchdown","18–19","The blow comes before the wheels touch down. As the jet slews sideways, the camera picture goes red."),
    event("pigs","Pigs at last","sky",11,"During the skid","19–20","Only now can Saskia name the animals she saw on the screen. The answer comes too late to change the landing.","revelation"),
    event("adele","Adele’s name","hunt",1,"Years earlier","27–29","Adele’s pet name for the boar survives her death. Snout in English becomes Schnauz in German. The story goes back to the beginning of Rufus’s pursuit.","milestone",[0,1]),
    event("sample","One exact match","hunt",2,"Mid-July","51–54","Dr Rutledge calls. Rufus has found the very boar he seeks. Looking again at his photographs, he spots turtle shells and fish bones. He thinks the heat keeps Snout close to water.","discovery",[0,1]),
    event("fork","Which branch?","hunt",3,"Days upstream","55–56","Rufus decides to search upstream with Beau, who joins him near Travis. At Waco he and Beau must choose between the Bosque and the Brazos. Rufus explores both in an inflatable.","milestone",[0,1,3]),
    event("cove","One larger shape","hunt",4,"Near midnight","60–61","A bright mass on the infrared sight breaks into animals. Rufus picks out Snout. The boat turns and the herd disappears."),
    event("storm","Rain at the dam","hunt",5,"After dawn","62–63","Rufus follows signs of the herd over the dam. Lightning sends him back to his boat. Rain pins him inside the truck until well after noon."),
    event("road","Under the fence","hunt",8,"16:06","64–66","From his pickup Rufus sees Snout cross the road with the herd behind him. The boar finds a gap under the airport fence."),
    event("crash","From the truck","hunt",10,"The same impact","66–67","Rufus hears a noise to his left and watches the jet strike the herd. The broken fence lets his truck through."),
    event("meeting","Beside Snout","ground",12,"On the runway","67–69","Rufus is crying. Saskia has seen his truck and needs help for two injured men. She walks over and asks whether he is all right.","convergence"),
    event("request","Houston again","ground",13,"Introductions","72–73","She tells Rufus who she is and where she wants to go. He can offer a way off the field without passing the emergency crews."),
    event("launch","Untying the line","ground",14,"Below the dam","77–79","Saskia releases the inflatable Rufus tied to the tree before the rain. On the Bosque he has the controls."),
    event("wait","Wait out the storm","ground",15,"Past the stadium","84–85","A hurricane is approaching Houston. Rufus suggests spending the next two or three days on Beau’s pontoon. The estimate concerns a future delay.")
  ];
  const roster = {
    sky:["saskia"], ground:["saskia","rufus"], hunt:["rufus"], brief:["willem"], line:["laks"]
  };
  const members = new Map();
  const scene = (id, name, track, t, date, locator, ref, note, kind="milestone", cast) => {
    events.push({id,name,track,t,segment,books,kind,date,locator,refs:Array.isArray(ref)?ref:[ref],note});
    if (cast) members.set(id,cast);
  };
  // Reading order follows the chapter cuts. Across threads these positions
  // represent phases, with exact concurrence asserted only by a named link.
  scene("fraser","Salmon runs","line",1,"Childhood","Pentapotamia · fishing with his father",[1,5],
    "Deep Singh lays rivers over a map of relatives. Trips from Richmond now let his father visit family while Deep fishes. A joke about smoked salmon gives him his first public name, Laks.");
  scene("oxygen","Giving oxygen","line",5,"Before Punjab","Pentapotamia · the Delhi langar",5,
    "His father sends stories of Sikh communities sharing oxygen. Laks volunteers in Delhi, contracts the disease himself and waits until he recovers to tell his family.");
  scene("hendrik","A day to spare","brief",16,"After Waco","Louisiana · the caravan and Hendrik’s house",4,
    "Willem visits the caravan near College Station, then uses the break in the schedule to see his father. A house on drained ground carries a family history of displacement.");
  scene("channel","At the channel","brief",18,"Delta detour","The Mississippi Delta · Parker and the ERDD volunteers",4,
    "Parker explains what a river could give back to the delta. At a diversion channel Willem meets Bo, who takes an interest in the vest that identifies the volunteers.","discovery");
  scene("pit","The practice pit","line",9,"Amritsar","Amritsar · digging the akhara and trying gatka",5,
    "Working the earth in the wrestling ground gives Laks a way to join in before his Punjabi catches up. He finds he already knows much of the gatka taught here.");
  scene("pickup","A diver aboard","brief",20,"After Port Sulphur","The Mississippi Delta · Jules on the levee / Houston I · the overnight drive",4,
    "At Saskia’s request Willem picks up Jules. The interstate clogs. Jules takes the wheel and they work round greater Houston to meet Rufus and the boats on the Brazos.");
  scene("race","A race to shore","ground",21,"Next morning","The Camp on the Brazos · wager / Houston II · Sugar Land landing",4,
    "Truck and boat crews race to Sugar Land. Mitch noses the boat over a submerged bank and finds Rufus already waiting in the water. Saskia can at last continue by road.","convergence");
  scene("sulfur","Follow the sulfur","ground",23,"Houston tour","Houston II · drone excursion, service plaza and port siding",4,
    "T.R. shows his guests a flooded neighborhood from the air. The lunch stop introduces Mohinder. On the waterfront a stockpile and a waiting train suggest where the recovered sulfur goes.","discovery",["saskia","schmidt"]);
  scene("five","Five rivers","line",14,"On the plains","Chandigarh · river detours and Ranjit’s advice",5,
    "Laks makes his move to Chandigarh into a tour of Punjab’s rivers. He wants to test himself in full contact. Ranjit suggests the Himalayas.");
  scene("train","Water at risk","ground",25,"On the train","West Texas · the Venetians in the Money Car",4,
    "The Italians describe the politics of keeping Venice dry. Traveling together puts the Dutch and Venetian arguments about flood defenses in the same carriage.", "milestone",["saskia","rufus"]);
  scene("band","Finding a team","line",17,"In the hills","Himachal Pradesh · Gopinder, Ilham and the fellowship",5,
    "Gopinder’s sport requires him to husband his breath. The idea of making the trek as a group begins to give the volunteers a common purpose.");
  scene("volley","First volley","ground",28,"Ranch visit","The Chihuahuan Desert · shaft tour and model rocket club",4,
    "Saskia sees polished steel under the piston. Outside, the children’s rocket meeting gives way to a real launch. T.R. explains why nets miles from the gun catch the returning hardware.","revelation",["saskia","schmidt"]);
  scene("pass","The high road","line",21,"Above Manali","Rohtang · taxis, snow and Pippa’s replay",5,
    "The party climbs on foot when the taxis can do no more. Pippa slows down footage of a staff fight. Sam warns Laks of the cost of losing his footing.");
  scene("hire","Test the ranch","hunt",30,"Back at his trailer","South Texas · breakfast and the red team offer",7,
    "After inspecting the hunter’s neatly sorted equipment, T.R. asks Rufus to think like someone trying to get past his security. Rufus agrees to go to the Flying S.","milestone",["rufus","schmidt"]);
  scene("foam","A beach lost","sky",30,"Homecoming","Nederland · the dune north of Scheveningen",6,
    "Lotte fears for a surfer. Mother and daughter climb the dune and see foam covering the beach. Photographs of the queen helping with disinfection will follow her into politics.");
  scene("vest","The ERDD vest","brief",31,"After the rescue","Nederland · ERDD placard and Bo’s photograph",6,
    "The letters on a protest placard remind Willem of the vest Bo photographed in Louisiana. A detail from his private detour has followed him across the Atlantic.","discovery");
  scene("lake","On the salt road","line",25,"Ladakh","The Line of Actual Control I · bus on the south shore of Pangong Tso",5,
    "Sam and Jay rush into trouble. Laks buys them time. The discovery that their opponents have oxygen helps turn the fight. Several cameras record the encounter.","battle");
  scene("marble","An old road","hunt",32,"First week","Pina2bo I · the search for a quieter place",7,
    "The gun sends Rufus to a soundproof sleeping pod. Looking for quieter quarters draws him up the old marble road toward the mountains above the valley.");
  scene("fish","Big Fish","line",28,"Back in camp","Big Fish · Pippa’s edit and Major Raju’s visit",5,
    "Pippa cuts the footage on the return bus. Major Raju greets Laks by the name circulating online and offers military backing to the volunteers.","revelation");
  scene("speech","Who speaks?","sky",33,"The Hague","The Hague · the cabinet’s speech and Van Dijk’s interview",6,
    "The queen reads the cabinet’s rejection of geoengineering. A politician tells a journalist that the way she said the words proves she supports Pina2bo. Her public voice now has two owners.");
  scene("warning","Three weeks","brief",34,"At arrivals","The Hague · Bo at the arrivals board and Alastair’s maps",6,
    "Bo hints at a coming disaster. At the palace Alastair’s forecast offers a Dutch benefit but raises a question about the monsoon that sends Lotte searching for an explanation.");
  scene("herons","Blue Herons","line",33,"Later contests","The Blue Herons · virtual inspection of the barracks",5,
    "The other side learns from the footage too. Studying the low ceiling of a disputed barracks, Laks thinks about what a rival with a long weapon can do in a confined space.");
  scene("birds","A new tenant","hunt",35,"In the quarry","The Marble Mine · the falconers arrive",7,
    "A trailer and a place to keep the birds give the former mining camp a new use. The handlers bring experience from an attempt to protect Schiphol against drones.");
  scene("surge","After closure","sky",36,"Storm visit","The Storm · Maasvlakte visit and the news from Rotterdam",6,
    "Saskia hears that the Maeslant barrier has closed. Later word comes of flooding in Rotterdam. Willem and Alastair try to reconstruct the path a wave might have taken.","milestone",["saskia","willem"]);
  scene("board","A snowy flank","line",36,"At dawn","The Barracks · the feint and the snowboard",5,
    "A staged retreat draws fighters out of the building. Laks uses the slope to close on their leader, bringing a skill from the mountains above Vancouver to the encounter.","battle");
  scene("cabinet","Cabinet falls","brief",38,"Eindhoven","Eindhoven · the Dyson briefing and news from the minister",6,
    "At a secure meeting a British visitor makes the case for a manufactured wave. Suspicion falls on China. Those in the room learn the government has fallen before they can settle attribution.");
  scene("summit","Over the crest","line",38,"After the battle","The Line of Actual Control II · cameras and concealed trucks",5,
    "Television drones are waiting for a triumph on the ridge. Laks sees soldiers and equipment in the next valley. He hears an intense sound inside his head and collapses.","revelation");
  scene("fake","A false apology","sky",40,"At the palace","Informateur · the second video and the surrendered pass",6,
    "The palace records a reply to a forged video. An equally convincing counterfeit apology appears. Willem lays down his pass and takes leave, leaving Saskia to decide what to do.","divergence",["saskia","willem"]);
  scene("talons","Guarded talons","hunt",43,"Eight months later","Eight Months Later · conversation in Oklahoma and the training drones",7,
    "Rufus asks about the use of eagles. He can leave the birds to their trainers while he works on practice targets and ways to protect the birds’ feet from propellers.");
  scene("walk","Back on his feet","line",43,"Rehabilitation","Cyberabad · out of the tank and across the room",10,
    "Laks crosses to the window under medical supervision. Balance has become something he can test. When he asks about the expense of his treatment, he learns India still has a use for him.");
  scene("abdicate","Lotte succeeds","sky",43,"July","The Beaver · coffee at Como and the Venetian lagoon",8,
    "After signing away the throne to Lotte, Saskia flies to Venice. At the island gathering the late rains in Punjab raise an urgent question. Would a second or third site change the forecasts?","divergence");
  scene("vadan","An island offer","sky",45,"In the Adriatic","Vadan · conference map and the prince’s gift",8,
    "A map picks out vulnerable lowlands across national borders. Offered a hydrogen aircraft, Saskia first doubts the seriousness of her new royal title. News of an Indian initiative changes her mind.");
  scene("hangar","Another aircraft","sky",47,"Saudi visit","The Line · inspection and the cafeteria warning",8,
    "Saskia recognizes a plane designed to carry sulfur dioxide aloft. A visitor warns of danger to T.R. in New Guinea. She contacts Willem, drawing him back into her service.");
  scene("ed","On family ground","brief",48,"Tuaba","Tuaba · Uncle Ed’s compound and the high mine",9,
    "Willem chooses a family connection over the airport hotels. Ed points out what the altitude of a copper mine offers someone hoping to reach the stratosphere.");
  scene("smolt","Downstream","line",46,"British Columbia","Coolattin, British Columbia · the conversation after the party",10,
    "Back among relatives Laks asks his uncle for a lift toward Trail. Where young Deep followed salmon upstream, he now proposes to leave like a young fish going downriver.");
  scene("mine","Above the pit","brief",50,"Sneeuwberg","Sneeuwberg · T.R.’s model and the interrupted meeting",9,
    "From a helicopter Willem almost misses the launcher among the mining works. T.R. shows him a model with several launch sites. They have to leave under fire.","convergence",["willem","schmidt"]);
  scene("trail","Night drive","line",49,"Before dawn","Trail · the wetsuit and the discussion in the Subaru",10,
    "Dharmender questions the young man changing into a wetsuit in his car. They can agree the monsoon is late without agreeing on what the Texas project has done. Before they part his uncle hands him the steel bracelet he took off while changing.");
  scene("roof","Clear the roof","brief",52,"Emergency landing","St. Patrick’s · the hotel explosion and the hospital helipad",9,
    "The helicopter diverts from the hotel, which explodes behind them. The party helps clear the aircraft off the hospital roof so medical flights can land.","milestone",["willem","schmidt"]);
  scene("cross","Across by water","line",52,"After the swim","The Columbia River · left bank, truck and service plaza",10,
    "Laks climbs out of the Columbia, walks south and hitches a ride. At a vast roadside stop he steps onto the moving walkway, still conscious of his unreliable balance.");
  scene("bo","Bo at play","brief",54,"Back at Ed’s","Uncle Ed’s · the badminton court",9,
    "Willem recognizes Bo among the spectators. Talk of copper prices and the vulnerability of a private enterprise suggests why a great power might now intervene.");
  scene("video","A second film","hunt",54,"Security briefing","Squeegee Ninja · the service station video",11,
    "The team watches a traveler with a squeegee outmaneuver armed men. Against a wall of flame Rufus picks out two drones watching from different angles.");
  scene("stay","Willem stays","brief",57,"At the airstrip","Rijsttafel · dinner, airlift and the transport planes",9,
    "Willem challenges T.R. over India’s exclusion from his plans. As Chinese forces arrive, Amelia boards the jet. Willem steps out of line and tells Bo he intends to keep an eye on him.","divergence",["willem","schmidt"]);
  scene("pippa","Pippa answers","hunt",58,"From the mine","Performative War · the dance clip and the call",11,
    "Rufus links the service station recording to a dancer and the fighter at the Line. Pippa confirms the fighter can walk. As they consider his destination the call goes dark.","discovery");
  scene("flash","Lights out","sky",58,"At dusk","Flying S · walk from the airfield to the gun",11,
    "Saskia and Jules are walking to the gun during a shift change. A flash casts a moving shadow and the power fails. T.R. offers shelter underground.","convergence",["saskia","schmidt"]);
  scene("nets","Cutting the nets","line",59,"Attack begins","The Pecan Orchard · transfer from the truck and Raju’s camera crew",11,
    "Laks receives his orders and reaches the recovery nets. Major Raju has a crew record the damage. He wants a usable announcement as well as a disabled installation.");
  scene("horses","Out on horseback","hunt",60,"Before dawn","Pina2bo II · fire, soldering iron and saddled horses",12,
    "Rufus repairs cooling suits by firelight. The handlers volunteer to come with him. Horses and eagles can leave the quarry even with the ranch electronics dead.");
  scene("shaft","Six levels down","sky",62,"Morning below","Pina2bo II · Jules volunteers to look outside",12,
    "While drones herd workers elsewhere, four people shelter in the shaft. Jules goes to look. Saskia and T.R. wait by the hatch six levels down, ready to hide under the piston.","milestone",["saskia","schmidt"]);
  scene("mound","Above the train","hunt",64,"Morning outside","Pina2bo II · ride past Central, unloading pit and conveyor",12,
    "Rufus tells the others Saskia may be at the gun. With eagles overhead he passes the containers on foot and climbs from the unloading pit to the sulfur pile. He aims for the pack.");
  scene("halt","Someone below","line",64,"Near the shaft","Pina2bo II · the snakebite and the figure on the ladder",12,
    "Already limping from a bite, Laks sees a man emerge and disappear again. People are sheltering precisely where he expected no one. He stops. Three shots tear into his load.","convergence");
  scene("kara","The bracelet","line",66,"His last thought","Pina2bo II · the steel kara / Queen of the Netherworld · the report on the plane",[12,13],
    "Silver dust spills from the torn pack. Laks fixes on his bracelet and the duty it represents. The return flight confirms his death from radiation outside the shaft.","death");
  scene("candles","Candlelight","ground",66,"Below the piston","Combustion Chamber · the candles and the opening hatch",12,
    "Saskia cites forecasts of crop failure. T.R. invokes a model with additional sites. She insists he listen to her. Light breaks across the blackened wall as protective suits arrive.","milestone",["saskia","schmidt"]);
  scene("yellow","A yellow patch","sky",68,"Return flight","Queen of the Netherworld · approach from Houston",13,
    "Saskia brings Mohinder back from Houston. From her new aircraft she sees the sulfur covering a contaminated patch outside the shaft. Laks’s body lies under it.","discovery");
  scene("account","What he aimed at","hunt",69,"At the grill","Queen of the Netherworld · Rufus’s account to Saskia",13,
    "Rufus hoped to disable a bomb and let its carrier live. He did not know about the cobalt. Only afterward does Jules’s account suggest why Laks stood still.","revelation",["saskia","rufus"]);
  scene("memorial","A monument?","ground",71,"Sunset","Queen of the Netherworld · Pippa and the photograph at the picnic table",13,
    "Pippa wonders what her films have cost her friend. Saskia invites her to finish the story. Mohinder shows T.R. a Punjabi monument. Saskia joins the discussion and starts her new job.","convergence",["saskia","schmidt"]);
  const main = new Set(["impact","sample","meeting","volley","fish","fake","summit","abdicate","stay","halt","memorial"]);
  const sessions = events.map((e,i) => {
    e.readingOrder = i+1;
    e.major = main.has(e.id);
    return {id:"at-"+e.id,eventId:e.id,name:e.name,region:e.track,segment,
      t0:e.t,t1:e.t,books,members:members.get(e.id) || roster[e.track]};
  });
  const ribbons = [
    {id:"saskia",label:"Saskia",color:ember,region:"sky",
      note:"Saskia pilots the jet that crashes at Waco and flies its replacement to the Flying S. What kind of decision can Saskia make after giving up the crown?"},
    {id:"rufus",label:"Rufus Grant",color:river,region:"hunt",
      note:"A hunter follows a boar through photographs, then has to identify a man from film. Even when his aim is true he cannot see inside the pack."},
    {id:"willem",label:"Willem",color:reeds,region:"brief",
      note:"Willem meets Bo beside an American waterway, in the Netherlands and in New Guinea. In the end he lets the plane leave without him."},
    {id:"schmidt",label:"T.R.",color:ochre,region:"ground",
      note:"A host moves his guests from a neighborhood at risk to the floor of his machine. Later the same chamber becomes a shelter."},
    {id:"laks",label:"Laks",color:violet,region:"line",
      note:"Two names travel ahead of Deep Singh. His uncle supplies the first and online spectators supply the second. His last decision turns on the sight of another person."}
  ];
  const routes = ribbons.map(({id,label:name,color:tint,note}) => {
    const visits = events.filter((e,k)=>sessions[k].members.includes(id)).sort((a,b)=>a.t-b.t).map(e =>
      ({id:id+"/"+e.id,place:e.name,label:e.date,locator:e.locator,note:e.note,refs:e.refs}));
    return {name,tint,major:true,note,refs:[...new Set(visits.flatMap(v=>v.refs))],
      stops:visits.map(v=>v.place),visits};
  });
  const tie = (from,to,kind,label,locator,refs,note) => ({from,to,kind,label,books,locator,refs,note});
  const tick = (t,label) => ({t,label,major:true});
  publish("-timeline",{
    name:"Two impacts in Texas", books:[book(routes)],
    note:"Follow five people through the two Texas encounters. At Waco the hunter sees what the pilot cannot. At the shaft he can see the pack on Laks’s back but has no way to tell what it contains.",
    geography:{chart:"timeline",archetype:"braid",cartouche:[290,36],calendar:"Waco to the Flying S",
      chronology:{
        basis:"The cockpit opens the book. Rufus’s hunt and Deep’s childhood enter later as recollections. Positions compare stages of each story, including the explicit eight-month break. Read parallel scenes as simultaneous only where the link says so.",
        uncertainty:"16:06 belongs to the fence road. The cockpit gives no matching minute. The storm that cools Waco and the hurricane approaching Houston are separate. The high pass and the Dutch crisis have no common day count.",
        travel:"Reading order restores the two views of the collision and the returns to the Line and the shaft. Roman numerals distinguish repeated chapter titles in the English contents.",refs:[1,2,5,6,7,12]},
      scale:{unit:"moment",xLeft:162,xRight:1368,segments:[{id:segment,t0:0,t1:73,mode:"linear"}]},
      axis:{label:"Scenes",ticks:[tick(1,"Family"),tick(10,"Waco"),tick(21,"Houston"),tick(28,"Launch"),tick(36,"Storm"),tick(43,"+8 months"),tick(50,"Mine"),tick(58,"Flash"),tick(64,"Shaft"),tick(71,"Sunset")]},
      events,regions,ribbons,sessions,
      links:[
        tie("impact","crash","convergence","One collision","Texas · Goldmann pp. 18–19 and 66",[1],
          "Saskia feels a blow. Rufus sees what the jet hits. They have yet to speak."),
        tie("lake","fish","causal","A film circulates","The Line of Actual Control I · the cameras / Big Fish · the edit",[5],
          "Pippa edits a fight into a story that can travel faster than its participants. Major Raju already knows Laks by his online name."),
        tie("surge","cabinet","causal","A briefing","The Storm · flood / Eindhoven · the closed meeting",[6],
          "The flooding prompts an investigation behind closed doors. News of the government’s fall reaches the investigators before they leave."),
        tie("summit","walk","time-jump","Missing months","The Line of Actual Control II · collapse / Cyberabad · first walk",[5,10],
          "The cut leaves Laks on a mountain and picks up with a test of his balance. The intervening treatment comes out in conversation."),
        tie("pippa","flash","convergence","One blackout","Performative War · dead laptop / Flying S · moving shadow",[11],
          "The call from the quarry ends with a flash. Outside the airfield Saskia sees the same light and loses power."),
        tie("mound","halt","convergence","Two views","Pina2bo II · rifle sight and ladder / Queen of the Netherworld · explanation",[12,13],
          "A pause gives Rufus a shot at the pack. Laks has just seen someone at the shaft. Only later does Rufus hear an explanation from Jules.")
      ],
      dynamic:{projections:["story","reading"],defaultProjection:"story",timeUnit:"moment",
        actors:ribbons.map(({id,label,color})=>({id,label,color,kind:"character"}))}
    }
  });
}
braid();

// Keep both requests on a strand of their own. Connecting a proposed call
// straight into Waco would make Houston the start of a flight never made.
function itinerary() {
  const bibliography = [...opening,sources[4],sources[11],sources[13],sources[12]];
  const panels = [
    {id:"flight",label:"Cockpit",unit:"step"},
    {id:"hunt",label:"Upstream",unit:"step"},
    {id:"escape",label:"Downstream",unit:"step"},
    {id:"rest",label:"At the ramp",unit:"night",min:0,max:1},
    {id:"convoy",label:"South",unit:"step"},
    {id:"fuel",label:"New plane",unit:"step"},
    {id:"return",label:"After rescue",unit:"step"}
  ];
  const travelers = [
    {id:"jet",name:"Saskia",role:"Pilot",color:ember,note:"The first jet diverts while still light enough to land at Houston. Refueling it would leave it too heavy to depart."},
    {id:"hydrogen",name:"Saskia’s return",role:"New plane",color:violet,note:"After abdication Saskia pilots the replacement aircraft. She recalls the European and Atlantic stops on her approach to the Flying S."},
    {id:"search",name:"Rufus",role:"Hunter",color:river,note:"Texas, pp. 51–67. A search by water ends on a runway."},
    {id:"party",name:"Together",role:"Passengers and driver",color:reeds,note:"Rufus and the Boskeys help Saskia travel south. A race by boat and road gets the visitors to Sugar Land."},
    {id:"plan",name:"Houston plans",role:"Two requests",color:"#965022",note:"Texas, pp. 9 and 72–85. These two proposals never put the party in Houston."}
  ];
  const station = (id,name,sublabel) => ({id,name,sublabel});
  const stations = [
    station("schiphol","Schiphol","Departure"), station("houston","Houston","Plans only"),
    station("river","Brazos","South of Waco"), station("junction","River fork","Two branches"),
    station("lake","Lake Waco","Night search"), station("road","Fence road","Pickup"),
    station("airfield","Waco airport","Meeting"), station("outlet","Bosque","Inflatable"),
    station("city","Downtown Waco","Seen in passing"), station("ramp","Boat ramp","Night ashore"),
    station("south","Lower river","Convoy"), station("sugar","Sugar Land","Boat meets road"),
    station("hotel-stop","Houston hotel","Actual visit"), station("nuuk","Nuuk","Refueling delay"),
    station("ranch","Flying S","Airstrip"), station("shaft","Pina2bo","Underground"),
    station("origin","Houston flight","Return with Mohinder"), station("terminal","Terminal camp","On foot")
  ].map((s,i)=>({...s,row:i+1}));
  const mark = (id,stationId,travelerId,panelId,position,kind,label,pages,note,refs=[1]) => {
    const {label:clock,unit} = panels.find(p=>p.id===panelId);
    const {name:place,row} = stations.find(s=>s.id===stationId);
    return {id,stationId,place,row,travelerId,panelId,clock,unit,position,kind,label,
      locator:refs[0] > 3 ? pages : "Texas · Goldmann pp. "+pages,note,refs,books:[title],evidence:"primary"};
  };
  const samples = [
    mark("schiphol-flight","schiphol","jet","flight",1,"departure","From Schiphol","9–10","Burning fuel has made the aircraft light enough for a landing in Houston.",[0,1,2]),
    mark("by-air","houston","plan","flight",2,"requested-dwell","Refuel here?","9–11","The danger comes after refuelling. The heat would hold them on the ground. Air traffic control turns the jet towards Waco before descent.",[0,1]),
    mark("landing","airfield","jet","flight",3,"arrival","Crash landing","18–19","Saskia recognizes pigs during the skid. The camera has already shown them crossing and she has already felt the impact."),
    mark("put-in","river","search","hunt",1,"departure","Beau’s pontoon","53–55","A sample on a tributary matches Snout. Rufus thinks heat will have kept the boar near water and decides to go upstream. Beau joins him near Travis.",[0,1,3]),
    mark("two-arms","junction","search","hunt",2,"arrival","Scouting both","55–56","Where the Bosque joins the Brazos the search has two possible directions. Rufus tries each in an inflatable.",[0,1]),
    mark("night-search","lake","search","hunt",3,"stop","Near midnight","58–61","On the third day at camp they launch the pontoon on the lake. Beau turns towards a cove after Rufus spots Snout. The herd vanishes into the brush."),
    mark("truck","road","search","hunt",4,"stop","16:06","63–64","After the storm Rufus patrols the roads. He sees Snout and the other pigs cross in front of his truck."),
    mark("crossing","airfield","search","hunt",5,"arrival","Fence down","66–67","Rufus sees the jet collide with the herd. His pickup gets across the flattened wire."),
    mark("ride","houston","plan","escape",1,"requested-dwell","A ride?","72–73","Saskia names Houston when Rufus asks where she wants to go. She also wants to keep the trip quiet."),
    mark("leave","airfield","party","escape",2,"departure","Off the field","74–76","The truck takes them through the woods below the dam."),
    mark("inflatable","outlet","party","escape",3,"departure","Cast off","77–78","They transfer their bags to the inflatable. Saskia unties the line."),
    mark("downstream","junction","party","escape",4,"stop","Into the Brazos","78–80","A right turn takes them out of the Bosque and into the wider river."),
    mark("hotel","city","party","escape",5,"sighting","Hotel in sight","82–85","Saskia recognizes the hotel. They go on past the stadium. Rufus reckons the hurricane will delay them for two or three days."),
    {...mark("overnight","ramp","party","rest",0,"dwell","Dinner to breakfast","87–94","The Boskeys feed their guests. Saskia sleeps beside the river and wakes to another meal. The hurricane has made landfall overnight."),end:1},
    mark("decide","ramp","party","convoy",1,"departure","Break camp","97–98","The choice is between looking for a room and moving south with the Boskeys. Saskia chooses the convoy."),
    mark("afloat","south","party","convoy",2,"elapsed","On the pontoon","98–99","The road vehicles go ahead to bring supplies to the boats. Saskia rides mostly on the pontoon. The Brazos carries away heat from her suit."),
    mark("sugar-land","sugar","party","convoy",3,"arrival","Race ends","The Camp on the Brazos / Houston II · Mitch’s approach","The two teams agree on the destination but disagree over the best way to reach it. The driver wins. Rufus waits in knee-deep water when the faster boat comes in.",[4]),
    mark("reached","hotel-stop","party","convoy",4,"arrival","At the hotel","Houston II · the bar before dinner","After the transfer to cars Saskia reaches a hotel taken over by T.R. for his guests. The hotel confirms a visit to the city after both earlier plans fell through.",[4]),
    mark("visit-lotte","schiphol","hydrogen","fuel",1,"report","Lotte","Flying S · the pilot recalls the journey from The Line","The replacement aircraft burns hydrogen. The return via Vadan and an overnight visit to the new queen at Schiphol put Jules and Fenna on board. These stops are recalled from West Texas.",[5]),
    mark("greenland","nuuk","hydrogen","fuel",2,"report","Fuel wait","Flying S · the Atlantic crossing","Aberdeen and Reykjavík precede Nuuk. The flight loses a full day waiting for hydrogen in Greenland. Jules’s familiarity with compressed gases helps with the calls to arrange supplies.",[5]),
    mark("first-strip","ranch","hydrogen","fuel",3,"arrival","Fuel low","Flying S · opening approach","The remaining calls are Gander, Ottawa, Chicago and Denver. Saskia can reach the strip on what remains in the tanks. Departure will again require arranging fuel.",[5]),
    mark("shelter","shaft","hydrogen","fuel",4,"arrival","Blackout","Flying S · shift change and the lift / Pina2bo II · level zero","A flash catches Saskia and Jules on foot. The darkened gun becomes a shelter. The next time we see Saskia aloft she is returning from Houston.",[5,7]),
    mark("back-from-town","origin","hydrogen","return",1,"departure","Mohinder","Queen of the Netherworld · on the way back","The closing flight has Houston as its point of departure. The time in town and the departure airport go unmeasured. Mohinder is traveling with Saskia.",[6]),
    mark("second-strip","ranch","hydrogen","return",2,"arrival","Back again","Queen of the Netherworld · turn around the gun","Approaching again she sees sulfur covering the ground where Laks died. She lands and parks among military aircraft. Arranging a hydrogen delivery falls to the other pilot.",[6]),
    mark("campfire","terminal","hydrogen","return",3,"elapsed","On foot","Queen of the Netherworld · beyond the terminal","With the terminal dark Amelia leads the party around the building. At the camp Saskia learns what Rufus meant to do and joins the discussion about a memorial for Laks.",[6])
  ].map((s,i)=>({...s,order:i+1}));
  for (const s of stations) {
    const rows=samples.filter(r=>r.stationId===s.id);
    s.note=rows.map(r=>r.locator+" · "+r.note).join(" ");
    if (s.id==="schiphol") s.note="The first plane leaves Schiphol for Houston and diverts. In Flying S Saskia recalls how Fenna and Jules joined her at Schiphol for the flight back to Texas.";
    if (s.id==="ranch") s.note="The pilot first arrives at the Flying S almost out of fuel. On her later approach she can see the sulfur covering the site of the attack.";
    if (s.id==="houston") s.note="Texas · Goldmann pp. 9–11, 72–73 and 85. Heat defeats the first plan and a hurricane delays the second.";
    if (s.id==="airfield") s.note="Texas · Goldmann pp. 18–19 and 66–74. A pilot and a hunter come face to face after a crash. They leave in the same truck.";
    if (s.id==="ramp") s.note="Texas · Goldmann pp. 87–98. The group stays overnight at the boat ramp. The next morning Saskia chooses to leave with the Boskeys.";
    s.refs=[...new Set(rows.flatMap(r=>r.refs))];
  }
  const leg = (from,to,label,pages,note,uncertain=false,refs=[1]) =>
    ({id:from+"-to-"+to,from,to,label,note,locator:refs[0] > 3 ? pages : "Texas · Goldmann pp. "+pages,refs,uncertain});
  const legs = [
    leg("schiphol-flight","landing","Diverted to Waco","9–19","A storm has brought Waco down to 45 °C. The jet lands there."),
    leg("by-air","ride","Two plans","9–11 and 72–73","Saskia asks again after the crash. No one has reached Houston.",true),
    leg("put-in","two-arms","Up the Brazos","53–56","Beau pilots the pontoon and Reggie shuttles the vehicles."),
    leg("two-arms","night-search","A change of water","55–61","After making camp they launch the pontoon on the lake. The inflatable stays below the dam.",true),
    leg("night-search","truck","Morning intervenes","61–64","Rufus scouts the dam before the rain sends him back. He takes to the roads later.",true),
    leg("truck","crossing","Across the wire","64–67","The jet flattens the fence and Rufus drives through."),
    leg("leave","inflatable","Through the trees","74–78","The pickup stops near the boat below the spillway."),
    leg("inflatable","downstream","From the Bosque","78–79","The current and the motor carry them towards the Brazos."),
    leg("downstream","hotel","Passing the bridge","79–83","The park opens out into a view of city buildings."),
    leg("hotel","overnight","Beyond the city","82–87","They leave the stadium behind. The text picks up again at the ramp.",true),
    leg("overnight","decide","Next morning","94–98","Reports from Houston reach the camp. The party decides to join the convoy."),
    leg("decide","afloat","South by boat","98–99","The travellers use both water and road. Saskia spends most of the trip on Beau’s pontoon."),
    leg("afloat","sugar-land","A new boat","The Camp on the Brazos · debate / Houston II · race","After further travel and another camp the group splits up, racing by water and road to the same rendezvous.",true,[4]),
    leg("sugar-land","reached","Up to the road","Houston II · flooded lot and drive to the hotel","A little elevation makes the difference between wading and driving. The party transfers from the boat to waiting vehicles.",false,[4]),
    leg("visit-lotte","greenland","Via Scotland and Iceland","Flying S · the Atlantic stops","The pilot recalls two calls between Schiphol and Greenland. The duration of each leg remains open.",true,[5]),
    leg("greenland","first-strip","Four more calls","Flying S · from Greenland to the ranch","The pilot lists the intermediate calls without clocking the stages. This interval covers more than a single flight.",true,[5]),
    leg("first-strip","shelter","Toward the gun","Flying S · walking with Jules / Pina2bo II · shelter","Saskia heads out to see the launcher with Jules. What begins as a visit ends with a descent into the shaft.",false,[5,7]),
    leg("shelter","back-from-town","An omitted trip","Combustion Chamber · rescue / Queen of the Netherworld · opening","Protective clothing reaches the pair below. The narrative next finds Saskia on her way back to the ranch, leaving the trip to Houston offstage.",true,[7,6]),
    leg("back-from-town","second-strip","The return","Queen of the Netherworld · circling the site","The trip from Houston gives Saskia time to get to know Mohinder better. She takes the controls to land.",false,[6]),
    leg("second-strip","campfire","Around the building","Queen of the Netherworld · Amelia’s invitation","The pilots have stopped the plane. The new arrivals continue on foot to the gathering near the terminal.",false,[6])
  ];
  publish("-itinerary",{
    name:"Houston, there and back",sources:bibliography,books:[book([],bibliography)],
    note:"Saskia plans to refuel in Houston, then asks Rufus for a ride there. Follow the two requests across the same row. The hotel below records the eventual visit. The return panels follow a new aircraft and Houston’s change from a destination to a point of departure. They omit the intervening months.",
    geography:{chart:"diagram",archetype:"itinerary",kicker:"Termination Shock · Texas",
      subtitle:"Two requests, an arrival and a return",edition:"Goldmann pp. 9–99 · Fanzon, selected chapters",
      spec:{title:"Houston, there and back",work:title,ordinate:"stop-sequence",panels,stations,samples,travelers,legs,
        colophon:"The overnight bar measures the river camp. Rufus forecasts a delay. The pilot recalls the later fuel stops.",
        notes:["The first Houston row holds requests. The later rows record a hotel and a departure.",
          "The new plane starts a separate journey after abdication."]}}
  });
}
itinerary();
