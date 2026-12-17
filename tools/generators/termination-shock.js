// node tools/generators/termination-shock.js [data/termination-shock]
// The two approaches share one airfield. Follow the river again after the
// collision, when the same fork changes from a problem to a way out.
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
const sources = [primary[3][1], primary[1][1]]; // English Texas sample, Goldmann 2023
const Waco = require("../../data/volume-locations.json")[group].Waco;
const bounds = [0, 0, 1400, 960];
const ember = "#a63926", river = "#1b6277", reeds = "#36734e";
const limits = "The opening chapter, Texas. Pages refer to Goldmann’s German sample. Snout and Schnauz name one boar. Houston is still ahead when the convoy sets out. A local storm at Waco cannot settle the later dispute about rainfall in Punjab.";
const book = routes => ({ title, limits, sources, routes });
function publish(suffix, sheet, anchors) {
  const dir = root + suffix;
  const { spec } = writeSheet(dir, { id: group + suffix, companion: group, title,
    author: "Neal Stephenson", category: "Science fiction", preview: bounds, sources, ...sheet });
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
      "From Schiphol":[x+108,70,0,20,"warning"],"Saskia by air":[133,72,0,21,"warning"],
      "Forest camps":[128,198,-19,17,"forest"],"Rufus by road":[117,275,0,18,"river"],
      "Bosque":[662,306,0,22,"river"],"Brazos":[870,103,-29,23,"river"],
      "Both downstream":[657,488,18,20,"forest"],"Rufus upstream":[1174,541,0,24,"river"],
      "Waco":{at:city,size:32,kind:"polity"},
      "Houston by air":[1236,101,0,19,"warning"],"Too hot to take off":[1236,132,0,15,"plain"],
      "Houston by road":[1236,859,0,19,"warning"],"Hurricane ahead":[1236,890,0,15,"plain"],
      "Rain cools the field":[485,316,0,16,"warning"],
      "A boar seeks water?":[330,605,-22,17,"river"],
      "Snout near midnight":[319,567,-22,20,"river"]},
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
      visit("flight/turn","Final approach","Within the tables","9–14","Landing in Houston would be possible. Taking off again after refuelling would be unsafe. A storm has brought Waco down to 45 °C, a temperature the aircraft tables cover.",[0,1],"turn"),
      visit("flight/impact","Waco airport","Before touchdown","18–19","The camera shows animals running across the runway. Saskia feels the blow while the jet is still in the air. Only as it skids does she recognize pigs.",[0,1],"impact")]),
    route("Rufus Grant",river,"Texas, pp. 51–67. Rufus thinks the heat will keep Snout near water. He takes a pontoon upstream, searches Lake Waco and finally sees the boar from his truck.",[
      visit("hunt/brazos","Brazos below Waco","Upstream by choice","51–55","Rutledge’s July call puts Snout at a wallow on a tributary. Turtle shells and fish bones in the photos suggest a life in water. The match leaves the direction of travel open.",[0,1],"sample"),
      visit("hunt/fork","River fork","Two ways upstream","55–56","After days on Beau’s pontoon they reach the mouth of the Bosque. Rufus scouts both branches in an inflatable.",[0,1],"fork"),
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
  publish("",{
    name:"Waco · 45 °C",layout:"dense",
    sources:[...sources,"https://download.geonames.org/export/dump/US.zip",Waco[3],
      "https://www2.census.gov/geo/tiger/TIGER2024/AREAWATER/tl_2024_48309_areawater.zip",
      "https://www2.census.gov/geo/tiger/TIGER2024/LINEARWATER/tl_2024_48309_linearwater.zip"],
    note:"Heat turns Saskia away from Houston and sends Rufus looking for Snout in water. They meet on the runway. Follow the green arrow back to the fork. The Brazos that brought Rufus upstream now carries them both away. Waco Regional Airport stands for the field beside the dam. The airport, dam, lake, fork, hotel and bridge follow GeoNames (CC BY 4.0), the city Natural Earth. Water follows simplified US Census TIGER/Line 2024 records for McLennan County. The west runway, woods, city blocks and vehicle paths are schematic. The south marker picks up the pontoon midstream. Open circles mark two plans for Houston, off the map. Lake Waco stands for an unnamed cove. Symbols are enlarged.",
    geography:{chart:"land",climate:"none",compass:[118,764],cartouche:[652,741],
      scale:{...fit.scale,width:round(fit.scale.width),label:"2 km · landmarks"}},
    land,places,passages,scene,books:[book(routes)]
  },anchors);
}
airfield();

// One collision, two fields of view. The book starts above the runway, then
// goes back years. readingOrder preserves the cut without reversing either trip.
function braid() {
  const books = [title], segment = "texas";
  const actors = [{id:"saskia",label:"Saskia",color:ember},{id:"rufus",label:"Rufus Grant",color:river}];
  const regions = [
    {id:"sky",label:"Cockpit",sublabel:"Saskia",tint:ember},
    {id:"ground",label:"Together",sublabel:"After the crash",tint:reeds},
    {id:"hunt",label:"Pursuit",sublabel:"Rufus Grant",tint:river}
  ];
  const event = (id,name,track,t,date,pages,note,kind="milestone",refs=[1]) =>
    ({id,name,track,t,segment,books,kind,date,locator:"Texas · Goldmann pp. "+pages,refs,note});
  const events = [
    event("heat","Too hot to leave","sky",6,"Before descent","9–10","The jet has burned enough fuel on the flight from Schiphol to land at Houston. A full tank would make a safe takeoff impossible in the heat.","milestone",[0,1]),
    event("turn","Waco at 45 °C","sky",7,"Weather report","10–11","Willem and the controllers bring news of the storm. Waco is now just cool enough to put the jet back within the manufacturer’s tables.","milestone",[0,1]),
    event("camera","Under the nose","sky",9,"Final approach","17–18","The angle of the windscreen hides the ground ahead. Cries from the cabin make Saskia look down at the camera display. Something is crossing the runway."),
    event("impact","A blow in the air","sky",10,"Before touchdown","18–19","The blow comes before the wheels touch down. As the jet slews sideways, the camera picture goes red."),
    event("pigs","Pigs at last","sky",11,"During the skid","19–20","Only now can Saskia name the animals she saw on the screen. The answer comes too late to change the landing.","revelation"),
    event("adele","Adele’s name","hunt",1,"Years earlier","27–29","Adele’s pet name for the boar survives her death. Snout in English becomes Schnauz in German. The story goes back to the beginning of Rufus’s pursuit.","milestone",[0,1]),
    event("sample","One exact match","hunt",2,"Mid-July","51–54","Dr Rutledge calls. Rufus has found the very boar he seeks. Looking again at his photographs, he spots turtle shells and fish bones. He thinks the heat keeps Snout close to water.","discovery",[0,1]),
    event("fork","Which branch?","hunt",3,"Days upstream","55–56","Rufus decides to search upstream. At Waco he and Beau must choose between the Bosque and the Brazos. Rufus explores both in an inflatable.","milestone",[0,1]),
    event("cove","One larger shape","hunt",4,"Near midnight","60–61","A bright mass on the infrared sight breaks into animals. Rufus picks out Snout. The boat turns and the herd disappears."),
    event("storm","Rain at the dam","hunt",5,"After dawn","62–63","Rufus follows signs of the herd over the dam. Lightning sends him back to his boat. Rain pins him inside the truck until well after noon."),
    event("road","Under the fence","hunt",8,"16:06","64–66","From his pickup Rufus sees Snout cross the road with the herd behind him. The boar finds a gap under the airport fence."),
    event("crash","From the truck","hunt",10,"The same impact","66–67","Rufus hears a noise to his left and watches the jet strike the herd. The broken fence lets his truck through."),
    event("meeting","Beside Snout","ground",12,"On the runway","67–69","Rufus is crying. Saskia has seen his truck and needs help for two injured men. She walks over and asks whether he is all right.","convergence"),
    event("request","Houston again","ground",13,"Introductions","72–73","She tells Rufus who she is and where she wants to go. He can offer a way off the field without passing the emergency crews."),
    event("launch","Untying the line","ground",14,"Below the dam","77–79","Saskia releases the inflatable Rufus tied to the tree before the rain. On the Bosque he has the controls."),
    event("wait","Wait out the storm","ground",15,"Past the stadium","84–85","A hurricane is approaching Houston. Rufus suggests spending the next two or three days on Beau’s pontoon. The estimate concerns a future delay.")
  ].map((e,i) => ({...e,readingOrder:i+1,major:["impact","sample","meeting"].includes(e.id)}));
  const sessions = events.map(e=>({id:"at-"+e.id,eventId:e.id,name:e.name,region:e.track,segment,
    t0:e.t,t1:e.t,books,members:e.track==="ground"?["saskia","rufus"]:[e.track==="sky"?"saskia":"rufus"]}));
  const ribbons = actors.map(({id,label,color},i)=>({id,label,color,region:i?"hunt":"sky",
    note:i?"Texas, pp. 27–85. Rufus knows which animal he has seen before he sees the jet.":"Texas, pp. 9–24 and 67–85. Saskia loses the controls and then finds another driver."}));
  const routes = actors.map(({id,label:name,color:tint},i)=>({name,tint,major:true,refs:[0,1],note:ribbons[i].note,
    stops:events.filter((e,k)=>sessions[k].members.includes(id)).map(e=>e.name)}));
  const tick = (t,label) => ({t,label,major:true});
  publish("-timeline",{
    name:"Two views of the impact", books:[book(routes)],
    note:"Rufus knows the boar by name before Saskia can tell what kind of animal has crossed her path. Follow the two accounts of the impact down the page, then follow both voices to the runway.",
    geography:{chart:"timeline",archetype:"braid",cartouche:[290,36],calendar:"Texas · Before and after impact",
      chronology:{
        basis:"The chapter opens in the cockpit, then goes back to Adele. Follow Rufus from the July call to the lake at midnight and the airport road at 16:06. The two accounts describe one collision on Goldmann pages 18–19 and 66.",
        uncertainty:"The intervals show sequence. The time on the road belongs to Rufus’s sighting. The cockpit gives no matching minute. The local thunderstorm and the hurricane threatening Houston are separate events.",
        travel:"Switch to reading order to see how the chapter delays the history of the animal Rufus recognizes.",refs:[0,1]},
      scale:{unit:"moment",xLeft:162,xRight:1368,segments:[{id:segment,t0:0,t1:16,mode:"linear"}]},
      axis:{label:"Texas",ticks:[tick(1,"Adele"),tick(2,"July"),tick(4,"Midnight"),tick(5,"Rain"),tick(7,"Turn"),tick(8,"16:06"),tick(10,"Impact"),tick(12,"Meeting"),tick(14,"Bosque"),tick(15,"Delay")]},
      events,regions,ribbons,sessions,
      links:[{from:"impact",to:"crash",kind:"convergence",label:"One collision",books,locator:"Texas · Goldmann pp. 18–19 and 66",refs:[1],
        note:"Saskia feels a blow. Rufus sees what the jet hits. They have yet to speak."}],
      annotations:[
        {at:[238,225],width:255,title:"The fuel · pp. 9–11",text:"Houston could receive the jet. What happens when a full tank makes it heavier again?"},
        {at:[237,470],width:260,title:"The sample · pp. 51–55",text:"The match puts one animal beside a tributary. Rufus must still decide which way it went."},
        {at:[548,470],width:222,title:"The storm · pp. 10, 63",text:"Rain that delays a driver makes a landing possible."},
        {at:[1035,743],width:239,title:"The greeting · pp. 67–69",text:"Rufus hears a stranger ask if he is all right. Then we see Saskia cross the grass to ask him."}
      ],
      dynamic:{projections:["story","reading"],defaultProjection:"story",timeUnit:"moment",
        actors:actors.map(a=>({...a,kind:"character"}))}
    }
  });
}
braid();

// Keep both requests on a strand of their own. Connecting a proposed call
// straight into Waco would make Houston the start of a flight never made.
function itinerary() {
  const panels = [
    {id:"flight",label:"Cockpit",unit:"step"},
    {id:"hunt",label:"Upstream",unit:"step"},
    {id:"escape",label:"Downstream",unit:"step"},
    {id:"rest",label:"At the ramp",unit:"night",min:0,max:1},
    {id:"convoy",label:"South",unit:"step"}
  ];
  const travelers = [
    {id:"jet",name:"Saskia",role:"Pilot",color:ember,note:"Texas, pp. 9–19. The jet from Schiphol goes straight to Waco."},
    {id:"search",name:"Rufus",role:"Hunter",color:river,note:"Texas, pp. 51–67. A search by water ends on a runway."},
    {id:"party",name:"Together",role:"Passengers and driver",color:reeds,note:"Texas, pp. 73–99. Rufus takes Saskia and her party off the field."},
    {id:"plan",name:"Houston plans",role:"Two requests",color:"#965022",note:"Texas, pp. 9 and 72–85. These two proposals never put the party in Houston."}
  ];
  const station = (id,name,sublabel) => ({id,name,sublabel});
  const stations = [
    station("schiphol","Schiphol","Departure"), station("houston","Houston","Plans only"),
    station("river","Brazos","South of Waco"), station("junction","River fork","Two branches"),
    station("lake","Lake Waco","Night search"), station("road","Fence road","Pickup"),
    station("airfield","Waco airport","Meeting"), station("outlet","Bosque","Inflatable"),
    station("city","Downtown Waco","Seen in passing"), station("ramp","Boat ramp","Night ashore"),
    station("south","Lower river","Convoy")
  ].map((s,i)=>({...s,row:i+1}));
  const mark = (id,stationId,travelerId,panelId,position,kind,label,pages,note,refs=[1]) => {
    const {label:clock,unit} = panels.find(p=>p.id===panelId);
    const {name:place,row} = stations.find(s=>s.id===stationId);
    return {id,stationId,place,row,travelerId,panelId,clock,unit,position,kind,label,
      locator:"Texas · Goldmann pp. "+pages,note,refs,books:[title],evidence:"primary"};
  };
  const samples = [
    mark("schiphol-flight","schiphol","jet","flight",1,"departure","From Schiphol","9–10","Burning fuel has made the aircraft light enough for a landing in Houston.",[0,1]),
    mark("by-air","houston","plan","flight",2,"requested-dwell","Refuel here?","9–11","The danger comes after refuelling. The heat would hold them on the ground. Air traffic control turns the jet towards Waco before descent.",[0,1]),
    mark("landing","airfield","jet","flight",3,"arrival","Crash landing","18–19","Saskia recognizes pigs during the skid. The camera has already shown them crossing and she has already felt the impact."),
    mark("put-in","river","search","hunt",1,"departure","Beau’s pontoon","53–55","A sample on a tributary matches Snout. Rufus thinks heat will have kept the boar near water and decides to go upstream.",[0,1]),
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
    mark("afloat","south","party","convoy",2,"elapsed","On the pontoon","98–99","The road vehicles go ahead to bring supplies to the boats. Saskia rides mostly on the pontoon. The Brazos carries away heat from her suit.")
  ].map((s,i)=>({...s,order:i+1}));
  for (const s of stations) {
    const rows=samples.filter(r=>r.stationId===s.id);
    s.note=rows.map(r=>r.locator+" · "+r.note).join(" ");
    if (s.id==="houston") s.note="Texas · Goldmann pp. 9–11, 72–73 and 85. Heat defeats the first plan and a hurricane delays the second.";
    if (s.id==="airfield") s.note="Texas · Goldmann pp. 18–19 and 66–74. A pilot and a hunter come face to face after a crash. They leave in the same truck.";
    if (s.id==="ramp") s.note="Texas · Goldmann pp. 87–98. The group stays overnight at the boat ramp. The next morning Saskia chooses to leave with the Boskeys.";
    s.refs=[...new Set(rows.flatMap(r=>r.refs))];
  }
  const leg = (from,to,label,pages,note,uncertain=false) =>
    ({id:from+"-to-"+to,from,to,label,note,locator:"Texas · Goldmann pp. "+pages,refs:[1],uncertain});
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
    leg("decide","afloat","South by boat","98–99","The travellers use both water and road. Saskia spends most of the trip on Beau’s pontoon.")
  ];
  publish("-itinerary",{
    name:"Houston twice over",books:[book([])],
    note:"Saskia plans to refuel in Houston, then asks Rufus for a ride there. Follow the two requests across the same row. The party sleeps at a boat ramp outside Waco and goes south on the Brazos.",
    geography:{chart:"diagram",archetype:"itinerary",kicker:"Termination Shock · Texas",
      subtitle:"Flight, pursuit and a night ashore",edition:"Goldmann · 2023 · pp. 9–99",
      spec:{title:"Houston twice over",work:title,ordinate:"stop-sequence",panels,stations,samples,travelers,legs,
        colophon:"Only the night by the ramp has a bar. Rufus’s two or three days are a forecast.",
        notes:["After the landing, the story goes back to Rufus’s hunt.",
          "Neither request puts Saskia in Houston."]}}
  });
}
itinerary();
