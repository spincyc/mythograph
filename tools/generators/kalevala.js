// node tools/generators/kalevala.js [data/kalevala[-VIEW]]
// Run without a destination to draw the set. Locators count blank lines in
// Crawford's Gutenberg text (8 July 2025), as in the checked passage register.
const assert = require("node:assert/strict");
const path = require("node:path");
const { readFileSync } = require("node:fs");
const { writeJSON, writeSheet, weigh } = require("../kit/write");
const K = require("../kit/shapes");
const F = require("../kit/figures");
const M = require("../kit/map");
const plate = require("../../data/plates/sacred.json").kalevala;
const { anchors: readings } = require("../../research/expansion-v7/kalevala.json");
const sources = plate.sources.map(s => s[1]);
const title = "Kalevala";
const shared = { title, companion:"kalevala", author:"Elias Lönnrot, compiler",
  category:"Classical & mythic", preview:[0,0,1400,960], sources };
const books = (limits, routes = []) => [{ title, sources, limits, routes }];
const cite = (locator, note) => ({ locator:"Rune "+locator, refs:[0], note });
const passages = Object.fromEntries(readings.map(({id, rune, locator}) => {
  const [line,,note,source] = plate.events.find(e => e[0] === "L"+locator);
  return [id, { ...cite(rune+" · "+line, note), refs:[source-1] }];
}));
const read = (id, note) => ({ ...passages[id], note:note ?? passages[id].note });
const lost = "Louhi drops the coloured lid over the red rim of the ship. The Sampo breaks in the deep. The scattered treasure enriches Ahto’s people.";
const landward = "Wainamoinen sees pieces of the lid drifting to Wainola. He predicts seed and good fortune from the fields.";
const carried = "Louhi takes worthless fragments home. Crawford says she carries the lid to Pohya and leaves the handle at sea. The narrator traces northern famine to this homecoming.";
const gather = "The singer gathers pieces of the coloured lid near the fog-point and asks Ukko for peace and plenty. The harvest is still a hope.";
const departure = "Wainamoinen sings of a day when Suomi will need him to bring back the Sampo. His ship is sailing away.";
const promise = "Louhi asks for the Sampo with a coloured lid. She offers her daughter and a way home to Wainamoinen.";
const roots = "Louhi secures the Sampo behind nine locks. Of the three roots, one runs beneath the mountain, another beneath the seabed and a third beneath the dwelling.";
const reply = "The daughter asks who will answer the cuckoo if she goes. She wants her freedom and fears that nobody will gather the harvest or the berries.";
const round = pts => pts.map(p => p.map(K.round));
const wave = (x,y,w) => K.times(41,i => [x+i*w/40,y+3*Math.sin(i*Math.PI/4)]);

// Louhi builds an eagle from her wreck. Echo the rudder in the tail,
// the ribs in the wings and the curve of a sickle in the surviving claw.
function eagle() {
  const wing = K.group(
    K.shape([[-10,-5],[-86,-108],[-198,-144],[-162,-96],[-90,-52],[-32,4]],"roof","#5f4138"),
    K.times(8,i => {
      const root = [-36-i*6,-11-i*11], tip = [-91-15*i,-12-i*18];
      return K.shape([root,[root[0]+9,root[1]-16],tip,[tip[0]+7,tip[1]+13]],
        "metal",i%2 ? "#9a6645" : "#67412d");
    }),
    K.shape([[-13,9],[-94,-69],[-192,-118],[-204,-145],[-73,-101],[4,-28]],
      "masonry","#bb8c5c","diagonal"),
    K.line([[-22,-10],[-84,-81],[-190,-135]],2.5)
  );
  return K.group(wing,K.place(wing,0,0,{flip:true}),
    K.shape([[-9,14],[-26,60],[26,60],[9,14]],"metal","#805134"),
    K.shape([[0,-29],[-29,-34],[-36,-8],[-27,21],[0,47],[26,18],[33,-18]],"roof","#5e3624","horizontal"),
    K.shape([[-16,-15],[-20,-40],[-35,-41],[-17,-49],[0,-57],[18,-52],[27,-37],
      [14,-26],[12,1],[4,-3],[-2,11],[-10,-6],[-22,-1]],"interior","#f1d193"),
    K.shape([[14,-44],[31,-43],[42,-35],[39,-22],[33,-30],[11,-32]],"metal","#c48425"),
    K.shape(K.ring(5,-43,4,4,8),"roof","#261c18"),
    K.line([[-8,-50],[12,-46]],2.4),
    K.shape([[14,15],[28,31],[46,33],[54,45],[51,59],[46,45],[27,41],[19,49],[24,36]],"metal","#ad7427"));
}

// A torn band is a sign for the recurrence of the word “lid”. Its
// stepped edges never mate. No area or number of chips measures a share.
function shard(x, y, scale = 1, turn = 0) {
  return K.place(K.group(
    K.shape([[-30,-8],[24,-16],[18,-6],[30,1],[-12,14],[-7,4]],"metal","#9e372c"),
    K.shape([[-23,-7],[18,-13],[11,-6],[-8,0]],"interior","#f1c04c"),
    K.shape([[-4,3],[15,-3],[20,0],[-5,9]],"glass","#3e7874"),
  ),x,y,{scale,turn});
}

function coasts() {
  const sites = {
    tree:["The singer’s fir",614,839,0,37],
    wood:["Northern woods",735,161,0,36],
    forge:["The forge",928,155,0,37],
    mount:["Copper mountain",1176,178,0,38],
    ship:["Waiting ship",962,324,0,44],
    sea:["Alue waters",700,553,0,93],
    shore:["Wainola shore",393,634,0,46],
    north:["Pohya",1227,361,0,48],
    home:["Wainola",265,789,0,39],
    sunset:["Far horizon",115,430,0,69],
    cottage:["Aino’s home",68,613,0,24],
    storehouse:["Hill storehouse",188,594,0,25],
    sand:["Sandy shore",115,682,0,26],
    rock:["Aino’s rock",211,680,0,39],
    bay:["Bay of Luotola",246,458,0,42],
    open:["Open sea",173,292,0,43],
    cape:["Northern cape",571,198,0,32],
    meadows:["Wainola meadows",235,891,0,31],
    smithy:["Home smithy",453,797,29,8],
    pasture:["Woodland grazing",723,914,0,23],
    pens:["Milk yard",516,910,0,25],
    bridge:["Scarlet bridge",514,650,0,28],
    lempo:["Bay of Lempo",464,341,0,39],
    inlet:["Honey-inlet",814,222,0,26],
    sandy:["Sandy Mountain",640,67,0,39],
    reef:["New reef",902,476,0,40],
    hunger:["Hunger-point",852,710,0,27],
    ahti:["Ahti’s island",948,823,0,31],
    glen:["Hidden cabin",1062,836,0,28],
    refuge:["Isle of Refuge",1252,658,0,49],
    wall:["Serpent fence",1338,368,0,30],
    mouth:["River mouth",1124,385,-10,52],
    pillar:["Island of light",1260,534,0,27],
  };
  const anchors = {}, settlements = {};
  for (const [id,[name,x,y,dx,dy]] of Object.entries(sites)) {
    anchors[id]=[x,y];
    settlements[name]={ at:anchors[id], kind:"illustrated", offset:[dx,dy], major:!["wood","forge","ship"].includes(id) };
  }
  const name = id => sites[id][0];
  const place = (id,part) => K.place(part,...anchors[id]);
  // Louhi looks across the river to its meeting with the sea in XLIX.
  // Leave the cataract of XXXIX unplaced. No watercourse marks a root.
  const mouth = anchors.mouth;
  const river = [[1323,112],[1345,151],[1338,188],[1294,212],[1301,229],[1271,247],
    [1243,238],[1206,250],[1187,275],[1147,277],[1126,302],[1134,321],[1115,346],mouth];
  const ridges = [
    [[1068,98],[1108,69],[1132,74]],
    [[1225,72],[1252,84],[1293,60],[1351,104],[1377,99]],
  ];
  const hills = [
    [[813,47],[852,66],[864,117],[842,165],[875,207],[932,225],[989,213]],
    [[1004,97],[1038,85],[1067,111]],
    [[1309,265],[1345,242],[1376,243]],
    [[691,813],[739,798],[774,826],[746,865],[783,907],[842,928]],
  ];
  const north = [[519,0],[573,47],[543,105],[622,146],anchors.cape,[745,238],anchors.inlet,
    [866,247],[911,231],[944,259],[921,280],anchors.ship,[1010,298],[1087,337],
    [1063,390],[1089,417],mouth,[1146,408],[1177,409],[1209,460],[1268,413],
    [1364,467],[1400,463],[1400,0]];
  // The singer gathers pieces by a wooded island (XLIII). His westward
  // departure in L starts in a separate inlet on the Wainola side.
  const island = [[287,638],[312,617],[345,609],[366,621],[376,615],anchors.shore,
    [427,632],[448,643],[398,663],[363,657],[334,654],[310,644]];
  const south = [[118,960],[167,916],[128,849],[202,801],[256,817],[306,802],
    [312,767],[256,734],[300,703],[357,689],[383,695],[431,689],[490,693],
    [552,730],[652,701],[716,755],[799,751],[849,824],[772,855],[823,895],[970,960]];
  // The western inlet is a frame for Aino’s journey in IV. The poem
  // does not locate her rock at the mouth of Youkola’s river.
  const west = [[0,516],[39,512],[65,539],[120,528],[163,545],[210,526],[227,543],
    [218,573],[249,606],[212,635],[153,650],anchors.sand,[78,673],[39,705],[0,700]];
  const youkola = [[18,582],[39,573],[55,559],[104,566],[127,558],[162,561],[184,549],west[5]];
  const scarlet = [[466,646],[481,632],[497,637],[520,629],[549,637],[556,650],[524,658],[505,653],[485,660]];
  const hungry = [[791,695],[817,685],[841,690],[863,680],[890,706],[867,716],anchors.hunger,[824,719],[811,713]];
  const ahti = [[871,806],[894,780],[955,767],[987,786],[1034,771],[1080,791],[1123,786],
    [1138,828],[1119,841],[1128,863],[1084,891],[1038,880],[997,895],[940,878],[913,851],[883,850]];
  const refuge = [[1174,675],[1192,644],[1228,624],[1245,634],[1280,611],[1327,621],[1340,647],
    [1324,679],[1298,674],[1260,691],[1211,683]];
  const light = [[1182,537],[1204,505],[1246,517],[1279,502],[1323,515],[1344,539],[1319,555],
    [1273,545],[1244,550],[1220,540]];
  // The bride’s sledge runs on a highway over Sandy Mountain (XXIV).
  // Ahti recognises hills and fir trees on his return (XXIX).
  ridges.push([[608,63],[628,46],[651,54],[677,32],[701,51]],
    [[915,804],[941,795],[973,808],[1012,786],[1030,799]]);
  hills.push([[150,602],[169,574],[192,577],[211,605]]);
  const woods = [[704,12],[747,39],[804,42],[830,103],[783,92],[736,103],[696,71]];
  const treeLine = (x,y) => K.times(5,i=>F.tree(x+25*i,y-12*Math.sin(i*1.3),{kind:"pine",h:50+6*i,seed:i+2}));
  const wavelets = (x,y,w) => K.times(3,i=>K.line(wave(x+i*3,y+i*8,w-9*i),1.4,"canal"));
  const via = {
    wind:[[562,599],[384,418],[405,288],[534,166]],
    store:[[1005,130],[1082,149]], lift:[[1109,236],[1040,255]],
    sail:[[920,402],[887,494],[816,535]],
    drift:[[586,558],[474,589]], return:[[864,623],[1049,597],[1168,490]],
    away:[[185,743],[254,672],[269,513],[202,413]],
  };
  const red = "#963929", blue = "#20586e";
  const sign = (points,tint) => K.shape(K.arrow(points,{tail:6,neck:9,head:27,length:19}),"metal",tint);
  const cabin=(x,y)=>K.group(K.shape(K.box(x-16,y-19,32,19),"masonry","#c69b69"),
    K.shape([[x-21,y-19],[x-4,y-31],[x+21,y-19]],"roof",red),
    K.shape(K.box(x-4,y-12,8,12),"roof","#5a412d"));
  const scene = K.group(
    K.times(3,i=>K.line(K.offset(K.smooth([[605,728],...via.wind,[660,125]],24),i*9),1.3,"cable")),
    place("tree",K.group(F.tree(0,0,{kind:"pine",h:114,tint:"#4f724f"}),K.moon(-8,-92,16,.45))),
    place("wood",K.group(treeLine(-50,0))),
    place("forge",K.group(F.hearth(0,0,{scale:2.7}),F.person(40,0,{scale:2,pose:"stand"}))),
    place("mount",K.group(
      K.shape([[-135,0],[-73,-82],[-51,-67],[-7,-129],[51,-48],[81,-71],[135,0]],"foundation","#b28354","diagonal"),
      K.shape([[-8,-129],[-35,-55],[-18,-63],[-56,0],[49,0],[10,-73],[31,-67]],"masonry","#dac096"),
      K.arch(-21,-48,42,48,{tint:"#583c2a"}),
      K.times(9,i=>K.shape(K.box(-12+9*(i%3),-30+9*Math.floor(i/3),6,6),"metal","#e6ae4f")))),
    place("north",K.group(K.skyline(-74,-7,152,{high:47}),shard(0,7))),
    place("ship",F.boat(0,0,{scale:2.2,crew:3})),
    place("home",F.boat(0,0,{crew:1,scale:2,flip:true,tint:"#a35b32"})),
    place("shore",K.group(K.place(K.group(treeLine(-61,0)),-34,8,{scale:.76}),shard(0,12,1.1,6))),
    place("sunset",K.group(K.sun(0,0,43),wavelets(-61,22,120))),
    // Louhi hangs above the red gunwale. The two arrows leave the
    // break independently. Neither joins the two shores to one another.
    place("sea",K.place(K.group(eagle(),F.boat(-66,86,{crew:3,scale:2.9,tint:red}),
      shard(51,79,.79,-22),wavelets(-136,107,264)),0,-149)),
    sign([[607,563],...via.drift,[428,627]],blue),
    sign([[763,571],...via.return,[1200,421]],red),
    place("sea",K.group(shard(0,4,.83,-32),
      K.times(3,i=>K.line(K.arc(0,13,54+18*i,13+6*i,8,344,30),1.6,"canal")))),
    place("cottage",cabin(0,0)),
    place("storehouse",F.chest(0,0,{scale:1.7,open:true})),
    place("sand",K.group(F.rock(-7,0,{w:24}),F.tree(17,-3,{h:28}))),
    place("rock",K.group(F.rock(0,0,{w:33,h:35,tint:"#ad5947"}),wavelets(-22,1,49))),
    place("bay",K.group(F.horse(0,-4,{scale:1.25}),wavelets(-44,1,90))),
    place("open",K.group(F.bird(0,-12,{scale:3.3}),wavelets(-57,4,118))),
    place("cape",K.group(F.boat(-10,9,{crew:2,scale:1.5}),F.tree(25,0,{h:37}))),
    place("meadows",K.group(F.tree(0,0,{h:46}),F.bird(10,-47,{scale:1.2}),
      K.times(4,i=>K.line([[-39,1+3*i],[0,8+3*i],[40,-1+3*i]],.9,"wall")))),
    place("smithy",K.group(F.hearth(0,0,{scale:1.9}),F.bird(25,-27,{scale:1.4}))),
    place("pens",K.group(K.line([[-33,-7],[31,-7]],2),K.times(7,i=>K.line([[-31+10*i,-14],[-31+10*i,0]],2)),F.ox(1,-10,{scale:1.1}))),
    place("pasture",K.group(F.tree(18,-7,{kind:"pine",h:37}),F.ox(-7,-2,{scale:1.15}))),
    place("bridge",K.group(F.tree(-26,0,{h:26}),F.tree(27,0,{h:34}),
      K.arch(-22,-12,44,15,{tint:red}),K.line([[-27,-13],[28,-13]],3))),
    place("lempo",K.group(F.boat(0,0,{crew:1,scale:1.55,tint:blue}),wavelets(-35,0,70))),
    place("inlet",F.horse(0,0,{scale:1.22})),
    place("sandy",F.rock(0,0,{w:47,h:23,tint:"#c5a56f"})),
    place("reef",K.group(F.rock(-12,0,{w:33,h:27}),F.rock(13,3,{w:35,h:40}),
      K.line([[-35,-8],[35,-18],[20,-1],[-25,2],[-35,-8]],2),wavelets(-46,1,94))),
    place("hunger",K.group(F.boat(5,-4,{scale:1.3,crew:1}),K.line([[-27,-21],[21,-21]],1.8))),
    place("ahti",K.group(cabin(0,0),F.tree(31,7,{h:31}))),
    place("glen",K.group(K.times(3,i=>F.tree(-25+i*24,-3,{kind:"pine",h:48-i*5})),cabin(0,3))),
    place("refuge",K.group(F.rock(-37,-3,{w:35,h:27}),F.rock(37,-6,{w:41,h:35}),
      K.times(3,i=>F.tree(-16+i*15,-2,{kind:"pine",h:30+i*4})),F.boat(0,9,{scale:1.3}))),
    place("wall",K.group(K.times(7,i=>K.line([[-28+9*i,-38],[-28+9*i,-2]],2)),
      K.times(2,i=>K.line(wave(-35,-27+i*13,70),3,"wall")))),
    place("mouth",K.group(F.fire(-18,-4,{scale:1.55}),F.fish(1,8,{scale:1.1}))),
    place("pillar",K.group(K.sun(0,-20,22),K.shape([[-13,-45],[13,-45],[13,0],[-13,0]],"masonry","#816041"),
      K.line([[4,-45],[-2,-32],[3,-21],[-4,-7]],3,"canal"),F.tree(-35,0,{h:35}))),
  );
  const legs = [], roads = [];
  function leg(from,to,bends,mode,{directed=true,names}={}) {
    const points = Array.isArray(bends) ? bends : via[bends];
    legs.push({from:name(from),to:name(to),via:points,mode,directed,names});
    if (mode==="land") roads.push({points:[anchors[from],...points,anchors[to]],kind:"track"});
  }
  leg("tree","wood","wind","air");
  leg("forge","mount","store","land");
  leg("mount","ship","lift","land");
  leg("ship","sea","sail","sea");
  leg("sea","shore","drift","sea");
  leg("sea","north","return");
  leg("home","sunset","away","sea");
  // Only draw continuous tracks over land. The homeward ride across
  // intervening country is left open where the route leaves the shore.
  const gap = (from,to,why,names) => legs.push({from:name(from),to:name(to),directed:true,break:why,names});
  leg("wood","north",[[805,192],[943,212],[1011,263],[1128,291],[1176,319]],"land");
  leg("north","forge",[[1176,319],[1128,291],[1011,263],[971,225]],"land",{directed:false});
  leg("north","meadows",[[1186,458],[1069,559],[738,629],[573,603],[331,566],[258,634],[181,756]],"sea");
  leg("cottage","storehouse",[[103,596],[133,606],[159,585]],"land");
  leg("storehouse","sand",[[170,616],[132,639],[129,661]],"land");
  leg("sand","rock",[[149,690],[172,684]],"sea");
  leg("meadows","bay",[[159,846],[108,793],[188,741],[262,648],[271,552]]);
  leg("bay","open",[[253,406],[205,353],[188,318]],"sea");
  leg("open","cape",[[295,215],[414,173],[491,161]],"air");
  leg("cape","north",[[633,238],[757,254],[888,277],[1000,356],[1101,430],[1161,437]],"sea");
  leg("home","bridge",[[203,758],[255,684],[284,666],[411,681],[468,670]],"sea");
  leg("bridge","lempo",[[456,609],[421,542],[456,422]],"sea");
  leg("lempo","north",[[560,254],[741,274],[919,313],[1038,392],[1081,444],[1165,448]],"sea");
  gap("smithy","north","The coastal sledge road of XVIII continues beyond the two shores drawn here.");
  leg("north","inlet",[[1176,319],[1128,291],[1011,263],[943,212],[872,221]],"land");
  leg("inlet","sandy",[[779,182],[750,122],[691,94]],"land");
  gap("sandy","smithy","On the third day the smith sees his furnace smoke. The intervening highway lies beyond the drawing.");
  gap("ahti","wall","The long ride from the island includes obstacles beyond these shores.");
  leg("wall","north",[[1308,354],[1279,371]],"land");
  leg("north","ahti",[[1177,477],[1048,598],[968,742]],"air");
  leg("ahti","refuge",[[982,738],[1084,705],[1159,691]],"sea",{directed:false});
  leg("ahti","glen",[[982,854],[1026,855]],"land");
  leg("smithy","pasture",[[498,831],[553,868],[663,880]],"land");
  leg("pasture","pens",[[671,909],[613,926],[555,916]],"land");
  leg("home","hunger",[[211,767],[249,691],[292,599],[401,562],[558,604],[596,654],[751,682]],"sea");
  leg("hunger","ship",[[913,622],[992,547],[1018,436]],"sea");
  leg("ship","north",[[1002,309],[1061,312],[1153,342]],"land");
  leg("north","mount",[[1146,298],[1116,242],[1149,199]],"land");
  leg("ship","reef",[[967,382],[932,417]],"sea");
  leg("reef","sea",[[818,489],[784,514]],"air");
  gap("meadows","mouth","The singer travels for three days. The tale picks up again beside the river of Pohya.");
  leg("mouth","north",[[1145,365],[1154,352],[1192,343]],"river");
  leg("north","pillar",[[1216,466],[1248,482]]);
  leg("north","smithy",[[1004,410],[966,542],[882,676],[545,749]],"air");
  leg("pillar","smithy",[[1095,579],[826,648],[663,650],[513,721]],"air",
    {directed:false,names:["Louhi at the smith’s window"]});
  gap("pillar","smithy","His return from the island to the forge is told without a route.",["The singer seeks the lights"]);
  function route(key,who,note,rows) {
    const visits = rows.map(([site,label,reading,item,step=site])=>({
      id:key+"/"+step,place:name(site),label,...reading,
      ...(item && {links:[{label:"Read the three accounts",hash:"#kalevala-lid?item="+item}]}),
    }));
    return {name:who,note,refs:[0],stops:visits.map(v=>v.place),visits,major:true};
  }
  const routes = [
    route("smith","Ilmarinen","How did the lid reach the sea? In Rune X a storm carries its maker north.",[
      ["tree","The moon in a fir",cite("X · L5367–5390","Ilmarinen climbs for the moon and the Great Bear. The tree mocks him.")],
      ["wood","A ship of air",read("wind","The wind takes the smith out of the branches and lands him near the woods of Pohyola.")],
      ["north","In the courtyard",cite("X · L5421–5435","Louhi asks how he arrived without alerting her dogs.")],
      ["forge","A stone for the smithy",cite("X · L5518–5548","He finds no workshop and builds his own by a many-coloured rock on the border.")],
      ["north","A bride stays home",read("decline",reply),null,"answer"],
      ["meadows","A copper boat",cite("X · L5750–5763","Louhi sends a north wind with the boat that brings the smith back alone to the meadows.")],
    ]),
    route("sampo","The Sampo","Runes X, XLII and XLIII. The mountain holds the Sampo until a plough frees the roots. A ship carries it away.",[
      ["forge","A rocking lid",read("make","Ilmarinen finishes the Sampo. It makes flour, salt and money as the coloured lid rocks.")],
      ["mount","Nine locks",read("lock",roots)],
      ["ship","The roots give way",read("lift","After Lemminkainen ploughs around the roots with an ox, Wainamoinen hides the Sampo in the waiting ship.")],
      ["sea","The lid sinks",read("break",lost),"deep"],
    ]),
    route("drift","Pieces of the lid","Rune XLIII. The waves carry fragments to the coast where the singer sees them.",[
      ["sea","The Sampo breaks",read("break",lost),"deep"],
      ["shore","A harvest foretold",read("drift",landward),"drift"],
    ]),
    route("louhi","Louhi","The crane’s cries rouse Pohyola in XLII. Louhi goes to sea in a ship and continues as an eagle in XLIII. Crawford leaves her means of return open.",[
      ["north","The alarm",cite("XLII · L21596–21617","A crane wakes the Northland. Louhi counts her cattle and checks the stores before looking for the Sampo."),null,"alarm"],
      ["mount","Broken hinges",read("notice","The broken locks and empty chamber tell Louhi what the visitors took.")],
      ["ship","Louhi musters an army",cite("XLIII · L21876–21890","Louhi assembles archers and swordsmen and sets off in her mightiest warship. The drawing uses the same landing as the departing heroes.")],
      ["reef","A broken rudder",cite("XLIII · L21972–22020","The singer raises a reef from the sea. Louhi makes an eagle’s body from the wreck and turns the rudder into a tail.")],
      ["sea","One talon",read("break","The eagle seizes the Sampo with one talon. The coloured lid falls to the bottom.")],
      ["north","The lid goes north",read("north",carried),"north"],
    ]),
    route("aino","Aino","Rune IV follows her from the cottage to the storehouse and down to the sea. The rock where she sits overnight and the rock she swims to are separate.",[
      ["cottage","The ornaments",cite("IV · L2683–2695 and L2735–2749","Having thrown her ornaments away, Aino runs home. Her family wants to know why she is crying.")],
      ["storehouse","Six lids",cite("IV · L2936–2948","She leaves her mother for the storehouse on the mountain and opens the largest box. Inside she finds girdles and silk dresses.")],
      ["sand","A night on the shore",cite("IV · L2990–3023","After three days she reaches the sandy edge of the sea. At dawn she sees swimmers and leaves her clothes and jewels on shore.")],
      ["rock","A stone of many colours",cite("IV · L3025–3045","She swims out to a shining stone. It sinks as she tries to rest on it and she drowns.")],
    ]),
    route("rescue","The singer and the eagle","The eagle of Rune VII repays a kindness from II and delivers the singer to the very coast where he will pledge the smith’s labour.",[
      ["meadows","The birch spared",cite("II · L1791–1838 · Rune VI · L3573–3584","An eagle helps the singer clear the ground after he spares a birch for the birds. Later the singer rides out over the meadows and the sea.")],
      ["bay","The wounded horse",cite("VI · L3764–3782 · Rune VII · L3894–3912","Youkahainen’s third arrow strikes the horse. The singer later places the ambush near Youkola’s river in the bay of Luotola.")],
      ["open","Adrift",cite("VII · L3914–3927 and L3937–3958","Storms have swept the singer out to sea. The eagle remembers the birch and offers him its back.")],
      ["cape","A lonely promontory",cite("VII · L3959–3977","The eagle leaves him injured and weeping on the shore of Sariola.")],
      ["north","Shelter and terms",cite("VII · L4087–4106 and L4185–4226","Louhi rows him to her own house. Once he has rested, their bargain turns on finding someone to make the Sampo.")],
    ]),
    route("boat","The suitor by water","In XVIII Annikki questions the singer’s purpose and tells her brother, the rival suitor. The boat he decks so splendidly counts against him.",[
      ["home","Blue and scarlet",cite("XVIII · L9583–9608","Wainamoinen dresses the vessel with gold and silver and sails north in search of Louhi’s daughter.")],
      ["bridge","The watcher",cite("XVIII · L9623–9634 and L9688–9699 and L9775–9787","Annikki stands on the scarlet bridge washing linen. As the vessel comes within hailing distance she presses the singer until he admits his purpose.")],
      ["lempo","Louhi spots him",cite("XVIII · L10241–10255","Louhi tells her daughter that the singer has sailed the bay with his treasures.")],
      ["north","A refusal",cite("XVIII · L10306–10347","He goes from the beach to the guest room. The maiden refuses a husband who would bring the storms of the sea with him.")],
    ]),
    route("bride","The smith and his bride","The smith travels the snowy coast in XVIII. He and his bride return by the highway in XXIV.",[
      ["smithy","Annikki brings word",cite("XVIII · L9789–9805 and L9840–9859","The smith is making a silver-trimmed bench when his sister brings the news of his rival.")],
      ["north","The two suitors",cite("XVIII · L10018–10058 and L10256–10286 · Rune XIX · L10728–10741","He drives a sledge up the snow-covered coast. The daughter chooses him and after three tasks Louhi agrees.")],
      ["inlet","The descent",cite("XXIV · L14023–14031","The bridal sledge rattles down the banks by Honey-inlet.")],
      ["sandy","Stones on the road",cite("XXIV · L14030–14040","On Sandy Mountain stones roll from the highway as the sledge speeds on.")],
      ["smithy","Furnace smoke",cite("XXIV · L14041–14058","On the third evening the smoke of his smithy comes into view."),null,"return"],
    ]),
    route("ahti","The uninvited guest","Ahti rides to the wedding, escapes as an eagle and sails for the island his mother remembers. Finding the way home takes more than recognising the coast.",[
      ["ahti","A place left out",cite("XX · L11578–11614 · Rune XXVI · L14764–14793 and L15139–15158","Louhi excludes the islander. He hears the sledges and rides to the wedding despite his mother’s warning.")],
      ["wall","The serpent wall",cite("XXVI · L15351–15384","Serpents wind around the spears on the fence. The ancestral sword opens a breach.")],
      ["north","A killing",cite("XXVII · L15563–15582 and L15943–15964","He enters unbidden and kills the landlord of Pohyola in a duel.")],
      ["ahti","His father’s boat",cite("XXVIII · L16035–16041 and L16081–16097 and L16290–16306","He returns in eagle form. His mother directs him to take his father’s boat and seek his father’s former hiding place."),null,"flight"],
      ["refuge","A harbour offered",cite("XXIX · L16316–16343 and L16391–16418","He sails across the oceans to the Isle of Refuge. The island women welcome his boat to the sandy harbour.")],
      ["ahti","The vanished cottage",cite("XXIX · L16806–16831","The landmarks are familiar but alder and juniper stand where his home used to be."),null,"ruins"],
      ["glen","Three pines",cite("XXIX · L16884–16908","At the island’s centre he finds his mother alive in a small cabin among three pines.")],
    ]),
    route("shepherd","Kullervo and the herd","The young man sold to the smith drives the cattle out. What comes back to the milk yard kills the bride of the earlier journey.",[
      ["smithy","The shepherd’s loaf",cite("XXXII · L17882–17918","The household puts Kullervo in charge of the cattle. The smith’s wife gives him a loaf with flint baked into the middle.")],
      ["pasture","A knife broken",cite("XXXIII · L18389–18407 and L18466–18481","In the hills he cuts the loaf and breaks the blade inherited from his mother’s people.")],
      ["pens","A different herd",cite("XXXIII · L18518–18536 and L18583–18602 and L18663–18671","He drives wolves and bears home. They attack the smith’s wife at milking time and she dies in the enclosure.")],
    ]),
    route("crew","The three voyagers","Two men launch the ship in XXXIX. Three arrive to claim a share in XLII. The crossing between the point and the landing compresses the river and lake journey of XL.",[
      ["home","The waiting vessel",cite("XXXIX · L20407–20424 and L20516–20521 and L20579–20596","The singer and smith find a ship lamenting on the sand. The singer launches her and the smith sets the pace at the oars.")],
      ["hunger","A third man",cite("XXXIX · L20592–20606 and L20643–20672","At a deserted village near Hunger-point, Lemminkainen recognises the pair and joins them, bringing aspen floats.")],
      ["ship","The landing",cite("XL · L20788–20824 and L20872–20884 · Rune XLII · L21320–21346","After rapids and an encounter with the great pike on a lake, the company sails to the copper rollers of Pohyola and hauls the ship ashore.")],
      ["north","An equal portion",read("share","The singer asks to divide the Sampo. Louhi’s refusal turns a request into a threat.")],
      ["mount","The gates",read("open","While the people sleep, song brings down the pillars and the smith oils the locks.")],
      ["ship","A plough succeeds",read("lift","Lemminkainen ploughs around the roots before the singer can stow the treasure."),null,"aboard"],
      ["sea","A treasure lost",read("break","Louhi seizes the Sampo from the ship. It breaks when the coloured lid falls into the sea."),"deep"],
    ]),
    route("sun","The singer seeks the lights","In XLIX the singer can cross a river as a fish and split a pillar with a sword. He cannot open the doors to the sun and moon.",[
      ["meadows","Alder chips",cite("XLIX · L24328–24349 and L24361–24377","The singer consults alder chips about the missing lights. He sets out to bring them back to Wainola’s fields.")],
      ["mouth","Smoke by the water",cite("XLIX · L24379–24403","When no ferry comes he makes a fire. Louhi sees the smoke where the river runs into the sea.")],
      ["north","A pike crosses",cite("XLIX · L24424–24450","He swims the river in the form of a pike and resumes his human shape before entering Louhi’s house.")],
      ["pillar","A ray of sunlight",cite("XLIX · L24511–24533 and L24552–24557","On a green island the singer sees light through a crevice in a stone pillar. He splits the pillar but the doors resist his magic.")],
      ["smithy","Tools requested",cite("XLIX · L24559–24568 and L24589–24609","Back home the singer asks Ilmarinen for a trident, rings, keys, bars and hammers.")],
    ]),
    route("dove","Louhi at the smith’s window","The visitor who learns what the smith is making returns in another shape to tell him what has changed.",[
      ["north","A second flight",cite("XLIX · L24611–24618","Louhi puts on wings and flies over the waters of Pohya toward Wainola.")],
      ["smithy","An eagle at the window",cite("XLIX · L24620–24648","The smith tells the bird he is forging a collar to bind Louhi to a rock.")],
      ["pillar","The doors unlocked",cite("XLIX · L24650–24661","Fearing disaster, Louhi flies home and unlocks the portals that hold the sun and moon.")],
      ["smithy","A dove brings news",cite("XLIX · L24663–24688","Returning as a dove, Louhi announces that the lights are free. The smith steps outside to see them."),null,"news"],
    ]),
    route("singer","Wainamoinen","Rune L. A fresh departure to the west. The future return belongs to his song.",[
      ["home","His farewell",cite("L · L25255–25273",departure),"future"],
      ["sunset","At anchor",read("sail","The singer reaches a purple harbour at the horizon and anchors there.")],
    ]),
  ];
  return {
    name:"Two shores of the Sampo",anchors,scene,passages:legs,
    note:"One arrow follows pieces to Wainola, the other Louhi with the lid. Neither measures a share. "+
      "Louhi makes the eagle from her wreck and approaches from the north-east (XLIII, 22011–22051). The singer gathers fragments by the wooded island (XLIII, 22230–22239). "+
      "The fir and hills belong to Osmo’s country (X, 5337–5344 and XX, 11099–11105). The forge and copper mountain stand in Northland (X, 5534–5548 and 5678–5688). "+
      "These imagined shores compress vast journeys. Aino’s strand in IV has no stated distance from Youkola’s river (VII, 3904–3909). The two islands in XXIX lie oceans apart. "+
      "Louhi sees the river mouth in XLIX, lines 24376–24403. The smith’s cataract in XXXIX, lines 20282–20292, remains unplaced.",
    geography:{chart:"land",climate:"none",compass:[1266,851],cartouche:[248,97]},
    land:{coast:[north,south,island,west,scarlet,hungry,ahti,refuge,light],rivers:[river,youkola],ridges,hills,roads,
      forests:[M.wood(woods),M.wood([[334,765],[357,780],[379,830],[416,853],[407,895],[340,872],[318,821]])]},
    places:{settlements,titles:{
      "Louhi in flight":[701,274,0,20,"plain"],"Pieces drift ashore":[323,549,-12,20,"sea"],
      "Louhi carries the lid":[1014,563,-13,20,"warning"],"The handle stays at sea":[945,656,0,17,"sea"],
      "The singer sails west":[266,378,-15,15,"plain"],"The storm wind":[344,292,-26,17,"sea"],
      "Northland":[1011,55,0,21,"region"],"The lid sinks":[696,612,0,19,"warning"],
      "The ship turns home":[998,404,-30,15,"sea"],"Famine":[1307,310,0,16,"warning"],
      "Seed-grain hoped for":[426,713,0,16,"plain"],
      "Pohya’s river":[1220,283,-11,16,"sea"],"Osmo hills":[700,853,0,16,"plain"],
      "Youkola’s river":[120,532,-9,14,"sea"],
    },regions:{"The eagle’s grasp":[418,248,572,456],"The copper mountain":[640,12,737,471],"Wainola shore":[118,482,618,456],
      "Aino’s last walk":[17,446,370,379],"Ahti’s islands":[824,576,546,359],"Louhi’s gates":[1002,196,382,425]}},
    books:books("Follow the journeys separately. Bearings and distances are schematic. Breaks mark stretches of road or sea omitted from the drawing. The island of the lights in XLIX stands apart from the Sampo’s mountain. Both have copper, but Crawford leaves their relationship open. Pohya and Pohyola name the same northern home here. The poem gives no measure of the lid that Louhi carries.",routes),
  };
}

function history() {
  const tracks = [
    ["voice","Voices","Promises and pleas","#8b3634"],
    ["stone","Craft","Hands and tools","#8f602e"],
    ["waters","Passages","Land and water","#2b546f"],
    ["house","Households","Kin and guests","#66406a"],
    ["wealth","Fortune","Loss and plenty","#346343"],
  ].map(([id,label,sublabel,tint])=>({id,label,sublabel,tint,kind:"thread"}));
  // Each row is one scene. Reuse the line register for the Sampo passages.
  const parts = [
    ["birth","Aino and the singer",[
      ["eggs","wealth","Broken eggs","I","The fallen eggs break on the sea floor. Their parts become earth and sky, sunlight, moonbeams, stars and clouds.","1375–1393"],
      ["birth","house","Ilmatar’s son","I","Wainamoinen sets foot on bare land. The narrator names his mother as Ilmatar.","1497–1511"],
      ["birch","stone","One birch","II","Clearing the land for barley, Wainamoinen leaves a birch for birds. An eagle kindles the fire.","1798–1838"],
      ["ransom","voice","Aino promised","III","Losing the contest of song, Youkahainen offers his sister to escape the mire. Wainamoinen accepts.","2471–2514"],
      ["rock","waters","The rock sinks","IV","Aino swims to a rock. It sinks beneath her and she dies in the sea.","3029–3045","death"],
      ["mermaid","house","Aino speaks","V","The singer’s catch identifies herself as Aino. She remembers the fish-knife and refuses to return.","3416–3448","revelation"],
      ["horse","stone","Third arrow","VI","Youkahainen’s first two shots miss. The third brings down the singer’s horse.","3745–3776"],
      ["eagle","waters","A debt repaid","VII","The eagle remembers the birch spared for birds and carries the singer to the Northland shore.","3937–3966"],
    ]],
    ["terms","Louhi’s price",[
      ["offer","voice","Louhi’s offer","VII",promise],
      ["proxy","voice","Another man","VII","Wainamoinen cannot make the Sampo. He promises to send Ilmarinen to do it."],
      ["axe","stone","The axe slips","VIII","The rainbow maiden demands a vessel from a distaff. As Wainamoinen works, the axe cuts his knee.","4397–4442"],
      ["cure","wealth","Blood stilled","IX","The flow of blood stops. After the salve and the binding, the singer can move his knee again.","5001–5014 and L5106–5165"],
      ["wind","waters","The storm wind","X","The smith climbs a fir for the moon. The singer’s storm carries him to the north."],
      ["make","wealth","The lid rocks","X","The finished Sampo yields flour, salt and money. The narrator also names three uses for what it grinds."],
      ["lock","stone","Nine locks","X",roots],
      ["decline","voice","She stays","X",reply],
    ]],
    ["oaths","Two vows",[
      ["vows","house","Two promises","XI","After carrying Kyllikki off, Lemminkainen vows to renounce war. She promises to give up village dances.","6012–6029 and L6143–6157"],
      ["dance","voice","Ainikki’s news","XII","His sister reports that Kyllikki has gone dancing. Lemminkainen goes north after naming a sign that will warn of his death.","6285–6318 and L6491–6506"],
      ["moose","stone","Broken runners","XIII","The moose escapes through the forest while the hunter stands over his shattered snowshoes, staff and javelins.","7128–7154"],
      ["swan","waters","Swan hunt","XIV","Louhi demands a swan from the river of death. Nasshut throws the dying suitor into the current and Tuoni’s son cuts him apart.","7578–7593 and L7651–7687","death"],
      ["brush","house","The brush bleeds","XV","Kyllikki sees blood on the brush. The mother sees it too and sets off in search of her son.","7716–7753"],
      ["rake","wealth","Awake again","XV","His mother rakes the river and recovers her son. When her healing succeeds he wonders how long he has slept.","7995–8006 and L8308–8334"],
    ]],
    ["wedding","Rivals and guests",[
      ["words","stone","Three lost words","XVI","The boat cannot be finished without three words. The quest takes Wainamoinen to Tuoni’s river.","8572–8599 and L8645–8659"],
      ["wipunen","voice","Wipunen sings","XVII","Swallowed by Wipunen, the singer hears the missing words. Once free he finishes his boat by magic.","9050–9063 and L9498–9524 and L9558–9565"],
      ["choice","house","Her choice","XVIII","The rivals agree to abide by the daughter’s choice. She prefers the maker of the Sampo to the treasures in the singer’s boat.","10058–10077 and L10241–10286"],
      ["tasks","wealth","Three tests","XIX","With the third task done the smith asks for his bride. Louhi agrees to give him her daughter.","10728–10741"],
      ["guest","voice","One excluded","XX","Louhi brews the wedding beer. The invitations include rich and poor but leave out Lemminkainen, whom she fears will bring violence.","11397–11423 and L11576–11615"],
      ["welcome","waters","The sledge arrives","XXI","Louhi sees her son-in-law coming and orders a welcome for him at Pohyola.","11636–11657 and L11684–11697"],
      ["wait","house","Three delays","XXII","Louhi holds the groom back three times while her daughter dresses. Readiness for marriage also means separation from her family.","12088–12131"],
      ["osmotar","voice","Osmotar’s rule","XXIII","The bride must transfer her love and duty to the mother of her husband, says Osmotar.","12620–12646 and L12676–12682"],
      ["marriage","waters","Leaving Pohya","XXIV","The daughter leaves the fields of her childhood with Ilmarinen. The children sing of a bird that steals their maiden.","13997–14010"],
      ["hearth","house","A second hearth","XXV","Lakko recognises the returning sledge and welcomes the smith and his bride to Wainola.","14088–14105"],
    ]],
    ["flight","The uninvited guest",[
      ["snake","voice","Serpent song","XXVI","Hearing the wedding sledges, Lemminkainen leaves the plough. On the way he recites the serpent’s origin to clear the path.","14764–14793 and L15533–15550"],
      ["duel","stone","Father’s sword","XXVII","The landlord turns his head. The uninvited guest cuts it off with his father’s blade.","15943–15964","battle"],
      ["counsel","house","An old refuge","XXVIII","His mother sends him to the island where his father once escaped pursuit. He is to take his father’s boat.","16290–16306"],
      ["refuge","waters","Home in ruins","XXIX","He reaches the island. Returning later he finds his home gone and fears his mother dead until he finds her alive.","16391–16414 and L16808–16838 and L16891–16910"],
      ["frost","wealth","Ship in ice","XXX","The Northland hostess sends frost against the raiders. Lemminkainen and Tiera leave their frozen vessel and walk north.","17076–17094 and L17280–17290"],
    ]],
    ["feud","The children of Kalervo",[
      ["sale","house","A boy sold","XXXI","Untamo’s attack seems to destroy Kalervo’s family. Untamala names the newborn Kullervo. Untamo trades him to the smith for worn tools.","17538–17561 and L17857–17871"],
      ["loaf","stone","Stone in bread","XXXII","The smith’s wife sends Kullervo out as a shepherd with a loaf containing a piece of flint.","17890–17915"],
      ["knife","wealth","A knife breaks","XXXIII","The stone breaks the only relic Kullervo names from his mother’s people. He sends wolves and bears to the pens. The smith’s wife dies.","18466–18481 and L18518–18536 and L18653–18671"],
      ["reunion","house","Four children","XXXIV","Kullervo finds his parents alive. His mother counts two sons and two daughters and tells him one daughter disappeared gathering berries.","18868–18900","discovery"],
      ["sledge","waters","The lost sister","XXXV","After Kullervo drags a young woman into his sledge, their exchange of names reveals they share a father. She dies in the river.","19108–19121 and L19141–19165 and L19201–19208","revelation"],
      ["sword","voice","The blade replies","XXXVI","Kullervo destroys Untamo’s people and comes home to an empty dwelling. His sword answers his question and he takes his life.","19583–19611 and L19636–19673","death"],
      ["gold","stone","Cold gold","XXXVII","The widower makes a metal bride. The side against the image stays cold in bed.","19698–19727 and L19851–19889"],
      ["gull","house","Her sister","XXXVIII","Louhi and her younger daughter both refuse the widower. He abducts the girl and sings her into a sea-gull.","19994–20005 and L20042–20069 and L20214–20224"],
    ]],
    ["raid","The Sampo taken",[
      ["report","wealth","Three days","XXXVIII","The smith tells Wainamoinen that the Sampo grinds flour for eating, sale and storage on successive days."],
      ["project","stone","A cataract","XXXIX","The smith puts the second root in a waterfall. Wainamoinen proposes a voyage to take the Sampo."],
      ["third","waters","A third hero","XXXIX","Lemminkainen recognises the steersman and rower and asks to join them. Wainamoinen agrees."],
      ["harp","stone","A jawbone harp","XL","Wainamoinen fashions a harp from the bones and teeth of the pike and hair from the tail of Lempo’s stallion.","20940–20956"],
      ["pearls","wealth","Sea pearls","XLI","On hearing his own music the singer sheds tears. A duck dives and brings them back as pearls.","21065–21078 and L21232–21250 and L21294–21309"],
      ["share","voice","A share denied","XLII","Louhi refuses a division. Wainamoinen threatens to take the whole treasure by force."],
      ["open","stone","Gates open","XLII","The singer brings down the pillars. The smith anoints the hinges and locks. The Sampo remains firmly rooted."],
      ["lift","waters","Aboard at last","XLII","Lemminkainen tugs in vain. Only after he ploughs around the roots with an ox can Wainamoinen get the Sampo aboard."],
      ["crane","voice","A crane cries","XLII","Lemminkainen’s singing frightens a crane. Its cries wake the sleepers of Pohyola.","21596–21609"],
      ["notice","stone","Empty chamber","XLII","Louhi finds broken locks and then an empty room. The singer has already sailed."],
      ["harp-loss","waters","Harp overboard","XLII","The storm sweeps the first harp into the waves. Wainamoinen laments the loss.","21778–21811"],
    ]],
    ["loss","The broken lid",[
      ["wreck","stone","Wings from ribs","XLIII","Louhi turns the frame of the wrecked ship into an eagle. The rudder becomes its tail.","21998–22020"],
      ["refuse","voice","Refused again","XLIII","Wainamoinen again asks for a division. Louhi, now an eagle, refuses and seizes the Sampo."],
      ["break","waters","The lid sinks","XLIII",lost],
      ["drift","wealth","Seed foretold","XLIII",landward],
      ["north","stone","The lid in Pohya","XLIII",carried],
      ["recover","voice","A prayer","XLIII",gather],
    ]],
    ["song","Light and judgment",[
      ["new-harp","stone","Birch harp","XLIV","The sunken harp eludes the search. The singer makes a new one of birch with strings from a maiden’s hair.","22348–22368 and L22430–22444 and L22483–22498"],
      ["disease","wealth","Nine diseases","XLV","Louhi hears that the fragments bring Wainola prosperity and plots revenge. Young and old fall sick. The singer drives away the nine diseases, children of Lowyatar.","22605–22616 and L22743–22756 and L22903–22908"],
      ["bear","house","Otso’s feast","XLVI","The bear Louhi drives against the cattle becomes the honoured guest and the meat of a marriage feast.","22925–22938 and L23182–23220"],
      ["dark","voice","Lights stolen","XLVII","The harp draws down the sun and moon. Louhi captures them and steals the fire, leaving the houses dark.","23520–23565"],
      ["fire","waters","Fire in a pike","XLVIII","Inside the pike are a trout, a whiting and the fallen fire. After it escapes the singer brings it back to the hearths in tinder.","24080–24120 and L24152–24162"],
      ["release","stone","A collar for Louhi","XLIX","The smith’s new sun and moon fail. When he says he is forging a collar for Louhi, she opens the prison of the lights.","24313–24327 and L24640–24661"],
      ["berry","house","Mariatta’s son","L","A berry reaches Mariatta’s lips. She bears a child and later finds him again after he vanishes.","24840–24859 and L25087–25096 and L25173–25185","birth"],
      ["judgment","wealth","Royal rights","L","Condemned by Wainamoinen, the infant recalls Aino and the brother given as ransom. Wirokannas grants him heirship in Karyala. The singer’s powers wane in the years that follow.","25201–25251"],
      ["future","voice","One day","L",departure],
      ["sail","waters","At anchor","L","The singer reaches the horizon and anchors his vessel. He leaves his harp and songs for Suomi. The Sampo has yet to return.","25275–25290"],
    ]],
  ];
  const events=[], segments=[], eras=[], ticks=[];
  for (const [key,label,scenes] of parts) {
    const t0=events.length+.5,t1=t0+scenes.length;
    segments.push({id:key,mode:"linear",t0,t1,weight:scenes.length});
    eras.push({id:key,segment:key,t0,t1,label});
    for (const [id,track,name,date,note,lines,kind="milestone"] of scenes) {
      const t=events.length+1;
      events.push({id,track,name,date,t,readingOrder:t,segment:key,era:key,
        kind:id==="break"?"divergence":kind,major:true,certainty:"canonical",books:[title],
        ...(lines?cite(date+" · L"+lines,note):read(id,note))});
    }
    const runes=[...new Set(scenes.map(s=>s[3]))];
    ticks.push({segment:key,t:(t0+t1)/2,label:runes.length===1?runes[0]:runes[0]+"–"+runes.at(-1),major:true});
  }
  const byId=Object.fromEntries(events.map(e=>[e.id,e]));
  const links=[
    ["birch","eagle","Bird shelter","The eagle explains the rescue by recalling the birch left for birds.","causal"],
    ["offer","decline","Her own answer","Her mother offers her. The daughter answers for herself in the following encounter.","convergence"],
    ["brush","rake","The search","The blood on the brush sends the mother on her search.","causal"],
    ["words","wipunen","Found words","Wipunen’s song enables the singer to complete the vessel.","causal"],
    ["guest","snake","Uninvited","The excluded guest hears the wedding party and sets off anyway.","causal"],
    ["duel","counsel","Flight","After the killing his mother advises him to follow his father’s example.","causal"],
    ["loaf","knife","The stone","The flint breaks the heirloom and provokes the shepherd’s revenge.","causal"],
    ["knife","gold","A widower","The loss of the bride leads the smith back to his furnace.","causal"],
    ["lock","project","A different root","The narrator’s seabed gives way to a cataract in the smith’s account.","convergence"],
    ["open","lift","Still rooted","The open gates give the men access. It takes a plough to free the Sampo.","causal"],
    ["crane","notice","The alarm","The bird wakes the Northland and Louhi discovers the theft.","causal"],
    ["break","drift","The fragments","The singer sees what the waves bring in and imagines abundance.","divergence"],
    ["break","north","The lid","After the fall, Louhi still has the lid to take home. How much she takes remains unclear.","divergence"],
    ["drift","recover","On the sand","The singer gathers pieces and turns his forecast into a prayer.","convergence"],
    ["dark","fire","Fire hunt","The theft sends the heroes in pursuit of the fallen fire.","causal"],
    ["judgment","future","Departure","The child gains the right to rule. As the years pass the old singer’s powers wane.","convergence"],
  ].map(([from,to,label,note,kind])=>({from,to,label,note,kind,shortLabel:label,books:[title],refs:[0],
    locator:[from,to].map(id=>byId[id].locator).join(" · ")}));
  const chronology = {
    basis:"Read all fifty runes in Crawford’s order. Book II begins with the homecoming in XXV. Each step advances one scene. A single speech can span years, as in the singer’s prediction in L.",
    uncertainty:"The encounter in the sledge identifies Kalervo as father despite the massacre in XXXI. The three accounts in XLIII follow one another in the telling. Their spacing cannot date the journeys or tell how much of the lid Louhi takes.",
    travel:"Two journeys north have different aims. In XVIII the singer and smith compete for a bride. In XXXIX they go together to take the Sampo.",refs:[0],
  };
  const route = (name,ids,note)=>({name,note,refs:[0],stops:ids.split(" ").map(id=>byId[id].name)});
  return {
    name:"From the bargain to the break",
    note:"Two ransoms open the story of the Sampo. Youkahainen offers his sister. Wainamoinen offers the smith’s skill. The last child to speak remembers both debts. The intervening songs carry the coloured lid to the bottom of the sea and to two shores.",
    geography:{chart:"timeline",archetype:"chronicle",cartouche:[700,40],calendar:"Crawford’s runes in reading order",
      annotations:[
        {at:[561,315],width:190,title:"A second barrier",text:"First the root grows beneath the seabed. The smith places it in a waterfall. X and XXXIX."},
        {at:[816,275],width:203,title:"The two refusals",text:"Louhi refuses to divide the treasure at home and again at sea. XLII and XLIII."},
        {at:[945,731],width:143,title:"The ox and plough",text:"Pulling sinks the lid deeper. Ploughing frees the treasure. XLII."},
      ],
      scale:{unit:"scene",xLeft:162,xRight:1344,breakGap:10,segments},tracks,events,eras,axis:{ticks},links,chronology},
    places:{regions:{"The bargain":[137,92,320,790],"The theft":[910,92,256,790],"The break and the farewell":[1080,92,300,790],
      "Two weddings":[414,92,374,790],"Kalervo’s family":[710,92,249,790]}},
    books:books("Roman numerals identify the runes. The line numbers count headings and blank lines in the 8 July 2025 text. The singer’s future return is still a hope at the end.",[
      route("The Sampo in the runes","offer proxy wind make lock decline report project third share open lift notice refuse break drift north recover future sail",
        "Follow the price Louhi names in Rune VII through the two refusals to divide the treasure in XLII and XLIII. The break gives each shore a different story."),
      route("The singer and Aino","birth birch ransom rock mermaid horse eagle offer proxy axe cure",
        "The spared birch earns the singer a rescue, but only after the first promise of a bride ends in death and a shot sends him into the sea."),
      route("Lemminkainen and his mother","vows dance moose swan brush rake guest snake duel counsel refuge frost third",
        "News of a dance breaks the peace between the couple. The mother who retrieves her son from the river later sends him away to save his life."),
      route("Who wins the bride?","decline words wipunen choice tasks guest welcome wait osmotar marriage hearth",
        "The singer builds the boat that carries him into competition with the smith. The bride chooses, then hears what she must leave behind."),
      route("A feud comes to the forge","sale loaf knife reunion sledge sword gold gull report",
        "A boy bought cheaply in Karyala breaks a family relic and kills the smith’s wife. The widower comes back from his next courtship with news of the Sampo."),
      route("The two harps","third harp pearls lift crane harp-loss new-harp dark fire release future sail",
        "One instrument made from a pike brings tears and pearls. The second draws down the lights. The farewell names music and light among the things the singer may bring back."),
      route("The child’s judgment","ransom rock proxy wind berry judgment future sail",
        "Listen for the brother given in ransom and the drowned girl when Mariatta’s son turns the judgment on the judge."),
      route("Gifts of the world","eggs birch make drift recover disease bear dark fire release",
        "What can a people lose and recover? The moon and sun formed at the beginning disappear, while the plenty promised on shore faces illness and a hungry bear."),
    ]),
  };
}

function bargain() {
  // Independent households share this grid. Within each one the children
  // descend from a couple, or from the single parent the passage identifies.
  const nodes=[], edges=[], unions=[];
  const person = (id,x,y,name,epithet,house,source,more={}) =>
    nodes.push({id,name,epithet,house,at:[x,y],w:179,h:59,size:17,major:true,...source,...more});
  const kin = (from,to,kind,label,{locator,note},more={}) =>
    edges.push({from,to,kind,label,pinLabel:true,note:locator+". "+note,...more});
  const marry = (id,a,b,children,source,more={}) =>
    unions.push({id,partners:[a,b],kind:"marriage",children,note:source.locator+". "+source.note,...more});

  person("ilmatar",810,153,"Ilmatar","Mother of the singer","sea",
    cite("I · L1497–1511","The opening rune names Ilmatar as the mother of Wainamoinen when he reaches dry land."));
  person("father",139,153,"Aino’s father","Warns his son","lapland",
    cite("III · L1995–2018 and L2040–2044","Both parents try to keep Youkahainen from challenging the older singer. He leaves against their advice."));
  person("mother",357,153,"Aino’s mother","Welcomes the match","lapland",
    cite("III · L2553–2580 · Rune IV · L3192–3204","She has prayed for Wainamoinen as a son-in-law. After Aino dies she tells other mothers what it cost to push her daughter into the match."));
  person("sister",139,289,"Aino’s sister","At the threshold","lapland",
    cite("IV · L2719–2738","A sister asks why Aino is crying. At home the same question passes from one member of the family to another."));
  person("archer",357,289,"Youkahainen","Rival singer","lapland",
    cite("III · L2471–2503 · Rune VI · L3764–3776","Sinking in the mire, he offers his sister for his own release. Later he aims at his rival and strikes the horse."));
  person("aino",575,289,"Aino","Would stay at home","lapland",
    cite("IV · L2660–2685 and L3029–3045 · Rune V · L3418–3446","She throws away her ornaments and later drowns when the rock gives way. The fish that escapes the singer identifies herself as Youkahainen’s youngest sister."),{solid:true});
  person("singer",810,289,"Wainamoinen","Offers the smith’s work","sea",
    read("proxy","Unable to forge the Sampo himself, Wainamoinen offers Ilmarinen’s skill in return for passage home."));
  person("louhi",1041,289,"Louhi","Offers her daughter","pohya",read("offer",promise));
  person("younger",1261,289,"Younger daughter","Rejects the widower","pohya",
    cite("XXXVIII · L19987–20005 and L20042–20069 and L20214–20224","Ilmarinen asks for his late wife’s sister. Both Louhi and the girl refuse. He carries her off and turns her into a gull."));
  person("annikki",575,422,"Annikki","Warns her brother","forge",
    cite("XVIII · L9807–9817 and L9840–9859 and L9892–9896","After questioning the singer on his voyage, Annikki tells her brother who else is wooing the Northland bride. She heats his bath."));
  person("smith",810,422,"Ilmarinen","Refuses to go north","forge",
    cite("X · L5322–5336 and L5391–5417","The smith sees that Wainamoinen has already promised him away as a ransom. He refuses. Later a storm carries him there."),{solid:true});
  person("daughter",1041,422,"Louhi’s daughter","Stays for the harvest","pohya",
    cite("X · L5690–5721 · Rune XVIII · L10271–10286",reply+" Later she names the maker of the Sampo as her choice over the rich suitor."),{solid:true,aliases:["Maiden of the Rainbow"]});
  person("ahti-mother",357,422,"Ahti’s mother","Recovers her son","islands",
    cite("XV · L7939–7948 and L7999–8006 and L8310–8334","She takes the smith’s rake to Tuoni’s river and draws her son out of the water. When he wakes she tells him how long he might have slept."));
  person("ainikki",139,550,"Ainikki","Reports the dance","islands",
    cite("XII · L6285–6302","Ainikki tells her brother about the village dance. Crawford spells the smith’s sister’s name Annikki in XVIII."));
  person("ahti",357,550,"Lemminkainen","Ahti of the islands","islands",
    cite("XI · L6012–6029 and L6143–6157 · Rune XII · L6491–6506","He abducts Kyllikki and they exchange vows. He later leaves her a sign of his fate in the bristles of his brush."),{aliases:["Ahti"]});
  person("kyllikki",575,550,"Kyllikki","Finds the blood","islands",
    cite("XII · L6282–6286 · Rune XV · L7716–7734","She goes dancing despite her vow. While her husband is away she watches his hairbrush morning and evening until she sees blood on it."));

  person("untamo",1041,550,"Untamo","Sells his brother’s kin","feud",
    cite("XXXI · L17472–17488 and L17513–17525 and L17857–17871","Of the scattered brood one becomes a merchant in Ehstland, one Kalervo and one Untamo. Untamo wages war against his brother and later sells Kullervo to Ilmarinen."),{aliases:["Untamoinen"]});
  person("birth",810,550,"Untamala","Names the infant","feud",
    cite("XXXI · L17540–17561 and L17577–17588","The passage spares Kalervo’s pregnant daughter, then names Untamala as the mother of the fatherless boy. The family he finds in XXXIV tells a different story."));
  person("kalervo",1041,684,"Kalervo","Brother under attack","feud",
    cite("XXXI · L17513–17548 · Rune XXXV · L19141–19164","The attack seems to wipe out his house. Much later the two travellers in the sledge both give Kalervo as their father."));
  person("returned",810,684,"The waiting mother","Counts four children","feud",
    cite("XXXIV · L18868–18899","The woman who recognises Kullervo remembers two sons and two daughters. Both elder children went missing. The poem leaves her relation to the birth scene unresolved."));
  person("kullervo",649,822,"Kullervo","The returning son","feud",
    cite("XXXIII · L18466–18481 · Rune XXXIV · L18868–18883 · Rune XXXV · L19148–19154","His knife is a relic of his mother’s people. He recognises his parents at their cottage and calls himself Kalervo’s son in the sledge."),{aliases:["Kullerwoinen"],solid:true});
  person("lost",858,822,"The lost sister","Went for berries","feud",
    cite("XXXIV · L18892–18900 · Rune XXXV · L19108–19121 and L19141–19164 and L19201–19208","Kullervo pulls her into the sledge against her will. Only the following morning do they discover that they are siblings. She dies in the river."));
  person("brother",1060,822,"The other son","Declines to mourn","feud",
    cite("XXXVI · L19420–19431","When Kullervo leaves for battle, his brother says he will find a worthier brother to replace him."));
  person("other",1260,822,"The other daughter","Answers the farewell","feud",
    cite("XXXVI · L19440–19452","A sister still at home speaks against Kullervo when he leaves. She belongs to the pair of daughters counted by the mother in XXXIV."));

  person("mariatta",139,684,"Mariatta","Finds the berry","crown",
    cite("L · L24840–24859 and L25173–25185","The berry reaches her lips, then settles in her breast. She recovers the lost infant and names him Flower."));
  person("berry",357,684,"Mountain berry","Named as father","crown",
    cite("L · L24853–24859 and L25206–25216","Crawford describes Mariatta as wedded to the berry. The singer invokes this paternity to condemn her son."),{kind:"artifact"});
  person("child",181,822,"Mariatta’s son","Heir to Karyala","crown",
    cite("L · L25218–25247","The infant recalls two wrongs the singer escaped punishment for, the ransom of his brother and the death of Aino. Wirokannas grants him royal rights."),{solid:true});
  person("priest",426,822,"Wirokannas","Confers heirship","crown",
    cite("L · L25188–25198 and L25240–25247","The priest first demands an examination. After the infant speaks he gives the blessing and the right to rule."));

  marry("parents","father","mother",["sister","archer","aino"],
    cite("III · L1995–2018 and L2553–2580 · Rune IV · L2692–2738","The siblings’ common household suggests the couple. The poem does not describe their wedding."),{certainty:"inferred",busY:217});
  kin("mother","singer","kin","Calls him nephew",cite("VI · L3689–3704","She calls the singer her sister’s son while warning Youkahainen against shooting him."),{via:[[641,201]]});
  kin("aino","singer","bond","She refuses",cite("IV · L2660–2685","Aino rejects the singer’s claim on her finery."));
  kin("ilmatar","singer","parent","Her son",cite("I · L1508–1511","Ilmatar gives birth to Wainamoinen."));
  kin("louhi","daughter","parent","Her daughter",read("offer",promise));
  kin("louhi","younger","parent","Youngest",cite("XXXVIII · L19994–20005","Louhi refuses to give away her youngest daughter."));
  kin("louhi","singer","bond","A way home",read("proxy","Wainamoinen names the maker and Louhi sets the condition."));
  kin("singer","smith","bond","Calls him brother",cite("X · L5266–5269 and L5309–5327 · Rune L · L25227–25232",
    "Each calls the other brother. The child recalls the brother given as ransom. Neither passage identifies a shared parent."));
  kin("daughter","smith","bond","X · She declines",read("decline","The smith asks her to be his wife. In this encounter she refuses to leave."),{via:[[978,361],[872,361]]});
  marry("wedding","smith","daughter",[],cite("XVIII · L10271–10286 · Rune XX · L11418–11423 · Rune XXIV · L13997–14001",
    "The daughter chooses the smith. The wedding follows the later contest and she leaves with him as his wife."),{label:"XXIV",pinLabel:true});
  kin("annikki","smith","kin","Her brother",cite("XVIII · L9807–9817","Annikki addresses Ilmarinen as her brother."));
  kin("ahti-mother","ahti","parent","Restores him",cite("XV · L8310–8334","Ahti’s mother wakes her son."));
  kin("ainikki","ahti","kin","Her brother",cite("XII · L6291–6302","Ainikki tells Ahti about the dance."));
  marry("oaths","ahti","kyllikki",[],cite("XI · L6143–6157 · Rune XII · L6274–6286","Ahti promises to give up war, Kyllikki dancing. The next rune calls her his wife."));
  kin("untamo","kalervo","kin","Brothers at war",cite("XXXI · L17513–17525","The attack follows damage to the crop and the loss of sheep."));
  kin("birth","returned","identity","Same mother?",cite("XXXI · L17546–17561 · Rune XXXIV · L18868–18891","Two encounters with a mother cannot be reconciled simply by assigning Untamala as Kalervo’s wife."),{certainty:"disputed"});
  kin("birth","kullervo","parent","Names him",cite("XXXI · L17554–17561 and L17577–17581","Untamala names the newborn Kullervo."),{via:[[690,603],[600,742],[600,762]]});
  marry("reunion","kalervo","returned",["kullervo","lost","brother","other"],
    cite("XXXI · L17527–17538 · Rune XXXIV · L18868–18899 · Rune XXXV · L19141–19164","The children here follow the reunion account and the shared father named in the sledge. The earlier massacre raises a difficulty."),{certainty:"inferred",busY:748});
  marry("conception","mariatta","berry",["child"],cite("L · L24853–24859 and L25206–25216","This is the poem’s own image for the conception. The old singer later calls the berry the father."),{busY:748});
  kin("priest","child","bond","Royal rights",cite("L · L25240–25247","Wirokannas invests the child with rights of royal heirship."));

  const caption=(x,y,text,size=19,italic=false)=>({at:[x,y],text,size,italic});
  const pathMark=(pts,fill,stroke="pen",weight=1)=>({path:"M"+round(pts).map(p=>p.join(" ")).join(" L")+(fill?" Z":""),fill,stroke,weight});
  const sketch = part => [
    ...part.structures.map(s=>pathMark(s.points,s.kind==="roof"?"trim":"card")),
    ...part.lines.map(l=>pathMark(l.points,undefined,"pen",1.1)),
  ];
  const vignettes=[
    {name:"The first ransom",...cite("III · L2478–2504","Youkahainen offers his sister to the singer who has trapped him."),marks:[
      caption(245,80,"III   ·   A brother offers Aino",23),
    ]},
    {name:"A price for passage",...read("offer",promise),marks:[
      caption(1151,80,"VII   ·   Louhi offers a bride",23),
    ]},
    {name:"A promise made for another",...read("proxy"),marks:[
      caption(1151,115,"The singer offers a smith.",18,true),
    ]},
    {name:"The cuckoo",...read("decline",reply),marks:[
      ...sketch(K.group(F.tree(1025,220,{h:70}),F.bird(1046,157,{scale:1.7}))),
      caption(1214,183,"Who will answer",17,true),caption(1214,206,"the cuckoo?",17,true),
    ]},
    {name:"The storm",...cite("X · L5367–5417 and L5750–5756","He consents to climb a tree. The singer’s wind carries him away."),marks:[
      ...sketch(K.group(F.tree(1207,470,{kind:"pine",h:75}),K.moon(1200,394,13,.54))),
      ...K.times(3,i=>pathMark(K.offset(K.smooth([[1172,431],[1200,421],[1230,431],[1257,422]],11),i*5),undefined,"trim",1.4)),
    ]},
    {name:"The smith sails home",...cite("X · L5729–5763","Louhi sends the smith home in a copper boat. The daughter remains behind."),marks:[
      ...sketch(F.boat(1300,452,{crew:1,scale:1.6,flip:true})),
      ...K.times(3,i=>pathMark(wave(1258,459+5*i,89),undefined,"trim",1.2)),
      caption(1153,500,"X · He sails home alone.",17,true),
    ]},
    {name:"The later wedding",...cite("XXIV · L13997–14001","The bride leaves her home for the smith’s."),marks:[
      caption(900,500,"XXIV · They leave together.",17,true),
    ]},
    {name:"Two vows",...cite("XI · L6153–6157","He swears off battle and she swears off dancing."),marks:[
      caption(147,409,"XI–XV",23),caption(147,441,"War and dancing",18,true),
    ]},
    {name:"Four children",...cite("XXXIV · L18882–18899","The mother remembers all four. Her eldest son has come home. Her eldest daughter is missing."),marks:[
      caption(1258,603,"XXXI–XXXVI",20),caption(1258,639,"Two sons",18,true),caption(1258,664,"Two daughters",18,true),
      caption(957,899,"At the reunion the mother still waits for the elder daughter.",19,true),
    ]},
    {name:"The child answers",...cite("L · L25218–25247","The child recalls Aino and the ransom of the singer’s brother. Wirokannas gives him royal rights."),marks:[
      caption(255,625,"L   ·   Who can judge the child?",23),
      caption(305,899,"He remembers Aino and the ransom of a brother.",19,true),
    ]},
  ];
  const route = (key,name,note,rows) => {
    const visits = rows.map(([id,label,source,step=id])=>({
      id:key+"/"+step,place:nodes.find(n=>n.id===id).name,label,...source,
    }));
    return {name,note,refs:[0],stops:visits.map(v=>v.place),visits};
  };
  const routes=[
    route("ransom","The price of a song","A question about who can sing best becomes a decision about whom Aino must marry.",[
      ["father","A challenge",cite("III · L1995–2018","The father forbids the journey. The mother predicts her son’s defeat.")],
      ["archer","A sister for release",cite("III · L2471–2503","When the mire reaches him, Youkahainen offers Aino to save himself.")],
      ["mother","A welcome son-in-law",cite("III · L2553–2580","The mother rejoices at the very news her son dreaded bringing.")],
      ["aino","The ornaments thrown away",cite("IV · L2660–2685","Aino would rather stay with her parents than dress for the singer.")],
      ["sister","At the door",cite("IV · L2719–2738","Her sister asks why Aino cries. Aino lists the ornaments she has lost.")],
      ["mother","A warning to other mothers",cite("IV · L3192–3204","Aino’s death changes her mother’s counsel about marriage."),"warning"],
      ["singer","A voice from the sea",cite("V · L3418–3446","He learns who slipped from his hands only after the fish has gone.")],
      ["ilmatar","The mother answers",cite("I · L1508–1511 · Rune V · L3523–3550","The mother named at his birth now speaks from her tomb. She sends her son north in search of another bride.")],
    ]),
    route("suitors","The maker and his rival","A promise made on another man’s behalf gives way to an agreement that the woman may choose.",[
      ["louhi","Passage home",read("offer",promise)],
      ["singer","The proxy",read("proxy")],
      ["smith","A ransom",cite("X · L5322–5336","Ilmarinen objects that he has been pledged as the price of his brother’s freedom.")],
      ["daughter","Freedom",read("decline",reply)],
      ["annikki","Warning at the forge",cite("XVIII · L9840–9859","The smith’s sister reports that another suitor is on the way.")],
      ["singer","Peace between rivals",cite("XVIII · L10058–10077","The two agree to respect the woman’s choice."),"rival"],
      ["daughter","Choosing the maker",cite("XVIII · L10271–10286","She values the maker of the Sampo above the singer’s treasures."),"choice"],
      ["smith","A husband at last",cite("XXIV · L13997–14001","After the wedding they leave Pohyola together."),"husband"],
    ]),
    route("oaths","The vows and the brush","A report from his sister separates husband and wife. A sign that his wife sees brings his mother to the rescue.",[
      ["kyllikki","A promise exacted",cite("XI · L6143–6157","Her promise to give up dancing answers his promise to stay out of battle.")],
      ["ainikki","The news",cite("XII · L6285–6302","She reports the village dance to her brother.")],
      ["ahti","A sign at home",cite("XII · L6491–6506","He names the sign of blood before setting out despite his mother’s warning.")],
      ["kyllikki","Red bristles",cite("XV · L7716–7734","Kyllikki is the first to see the brush bleed."),"blood"],
      ["ahti-mother","The search",cite("XV · L7736–7753 and L7999–8006","The mother goes north and recovers her son with the rake.")],
      ["ahti","Awake again",cite("XV · L8310–8334","He thinks he has merely slept. His mother tells him who has saved him."),"return"],
    ]),
    route("knife","What the feud costs the smith","The sale of a boy into the smith’s household brings the northern marriage to an end.",[
      ["kalervo","A ruined crop",cite("XXXI · L17507–17525","Damage to the crop and the killing of sheep renew the quarrel between brothers.")],
      ["untamo","An exchange",cite("XXXI · L17857–17871","Untamo sells Kullervo for worn tools.")],
      ["kullervo","An heirloom breaks",cite("XXXIII · L18466–18481","A stone baked into his bread breaks his knife. He calls it a relic of his mother’s people.")],
      ["daughter","At the cattle pens",cite("XXXIII · L18653–18671","After Kullervo’s prayer the smith’s wife dies. The narrator recalls her as the rainbow maiden.")],
      ["smith","An image in metal",cite("XXXVII · L19851–19889","The image he makes in his grief cannot warm the smith’s side.")],
      ["louhi","Another request",cite("XXXVIII · L19969–20005","Hearing that her daughter is dead, Louhi refuses to give him her youngest.")],
      ["younger","Her own refusal",cite("XXXVIII · L20042–20069 and L20214–20224","The sister refuses too. The smith carries her off and sings her into a gull.")],
    ]),
    route("reunion","The missing children","The count of four at the cottage gives the encounter on the road its terrible force.",[
      ["birth","A child after the raid",cite("XXXI · L17540–17561","Untamala names the child in a household the raid has all but destroyed.")],
      ["returned","Two still missing",cite("XXXIV · L18868–18899","The mother at the cottage greets the lost son and recalls the daughter who went for berries.")],
      ["kullervo","A question too late",cite("XXXV · L19108–19121 and L19141–19156","The morning after forcing the girl into his sledge he gives his father’s name.")],
      ["lost","The same answer",cite("XXXV · L19157–19165 and L19201–19208","She too names Kalervo. She goes to her death in the river.")],
      ["brother","No tears",cite("XXXVI · L19420–19431","Kullervo’s brother refuses to promise mourning.")],
      ["other","A second refusal",cite("XXXVI · L19440–19452","The remaining sister wants a brother who will bring her no shame.")],
      ["returned","A mother’s answer",cite("XXXVI · L19463–19488","She promises to weep for three years."),"promise"],
      ["kullervo","The place remembered",cite("XXXVI · L19636–19673","After taking revenge he returns to the place of the meeting and dies by his sword."),"end"],
    ]),
    route("heir","A child puts the judge on trial","The claim to rule turns on a newborn’s account of two earlier bargains.",[
      ["berry","A strange marriage",cite("L · L24840–24859","The berry rises to the lips of Mariatta. The poem calls her its bride.")],
      ["mariatta","Flower",cite("L · L25173–25185","Mariatta finds her child and gives him a name.")],
      ["priest","Examination",cite("L · L25188–25198","Wirokannas suspends the baptism until the child can be judged.")],
      ["singer","The sentence",cite("L · L25201–25216","Wainamoinen invokes the mountain berry as the father and condemns the child.")],
      ["child","A rebuttal",cite("L · L25218–25238","The child asks why the singer escaped punishment when he gave up his brother and when Aino died.")],
      ["priest","Heirship",cite("L · L25240–25247","The blessing gives the child the right to rule Karyala."),"blessing"],
    ]),
  ];
  return {
    name:"Who can promise a bride?",
    note:"Start with Aino and cross to Louhi. The daughter refuses the smith in X and chooses him in XVIII. A ring records the later marriage. Arrows lead to children. Follow the separate households down to the child who recalls both Aino and the singer’s ransom. The two accounts of Kullervo’s mother remain apart.",
    geography:{chart:"genealogy",cartouche:[700,48],houses:[
      {id:"lapland",name:"Aino’s family",color:"#536c43"},
      {id:"pohya",name:"Pohya",color:"#8b3831"},{id:"sea",name:"Singer and mother",color:"#31566b"},
      {id:"forge",name:"The smith",color:"#815323"},{id:"islands",name:"Ahti’s family",color:"#246966"},
      {id:"feud",name:"Kalervo’s kin",color:"#713f5c"},{id:"crown",name:"Karyala",color:"#785b24"},
    ],nodes,edges,unions,vignettes},
    books:books("Read households separately. The singer and smith call each other brother without identifying shared parents. The first bargain closes with the smith’s return alone in Rune X. The later wedding belongs to XX–XXV. For Kalervo’s children the chart follows the reunion and the conversation in the sledge.",routes),
  };
}

// One sign in three accounts, without trying to fit the pieces together.
function lid() {
  const spec=[];
  const add=m=>spec.push(m);
  const text=(x,y,text,size,style="label",tint="ink") => add({mark:"text",at:[x,y],text,size,style,tint});
  const rule=(points,tint,weight=1.2,line="solid")=>add({mark:"rule",points:round(points),tint,weight,line});
  function card(id,x,y,width,height,titleText,noteText,source,tint,size=25,shape="plain") {
    add({mark:"card",id,box:[x-width/2,y-height/2,width,height],title:titleText,text:noteText,
      size,tint,shape,name:titleText,books:[title],...source});
  }
  function piece(x,y,turn) {
    const sample=shard(x,y,2.5,turn);
    sample.structures.forEach(({points},i)=>{
      const tint=["red","gold","teal"][i];
      add({mark:"shape",points:round([...points,points[0]]),tint,fill:tint,weight:2.3});
    });
  }
  text(884,66,"How much does Louhi take home?",34,"title");
  // The upper row follows the sound of the lid before the sea battle.
  card("rocking",575,127,241,67,"X · It rocks","Flour, salt and money",read("make",
    "The lid moves as the Sampo grinds. The narrator lists three products and then three uses for the measures it grinds."),"gold",22,"box");
  card("grinding",892,127,269,67,"XXXVIII · It rocks loudly","Eating, selling and storage",read("report",
    "The smith describes the noise and movement of the lid. He assigns each use for the flour to a different day and credits the Sampo for Pohyola’s prosperity."),"gold",22,"box");
  card("quiet",1207,127,259,67,"XLII · It falls silent","The plough frees the roots",read("lift",
    "Lemminkainen’s first tug sinks the lid deeper. When he ploughs around the roots the lid falls in silence and Wainamoinen loads the Sampo aboard."),"gold",22,"box");
  for (const [from,to] of [["rocking","grinding"],["grinding","quiet"]])
    add({mark:"link",from,to,arrow:"end",weight:1.7,tint:"gold"});
  add({mark:"key",at:[84,181],size:16,items:[
    {line:"solid",arrow:true,tint:"gold",text:"Before the break, in reading order"},
    {line:"solid",tint:"blue",text:"Wealth in the deep"},
    {line:"solid",tint:"teal",text:"A forecast and a prayer"},
    {line:"solid",tint:"red",text:"Loss in Pohya"},
  ]});
  text(1141,214,"Each shard stands for the word “lid”.",19,"caption");
  text(1141,244,"The poem gives no measure.",19,"caption");
  card("lid",700,229,282,75,"The coloured lid","Rune XLIII",cite("XLIII · L22119–22149 and L22220–22239",
    "Select each account in turn. Crawford names the lid at the bottom of the sea, in fragments drifting to Wainola and in Louhi’s possession. No passage specifies how much she takes."),"red",28,"round");
  const claims=[
    [259,"deep","The sea","The lid sinks",read("break",lost),"blue","22119–22132"],
    [700,"drift","Wainola","Pieces of the lid float ashore",read("drift",landward),"teal","22134–22149"],
    [1141,"north","Pohya","Louhi carries the lid home",read("north",carried),"red","22220–22228"],
  ];
  for (const [x,id,where,claim,source,tint,lines] of claims) {
    card(id,x,319,336,50,where,undefined,source,tint,34);
    text(x,370,claim,23,"label",tint);
    add({mark:"link",from:"lid",to:id,id:"word-"+id,name:"The lid in "+where.replace(/^The /,"the "),
      books:[title],weight:3.5,arrow:"none",tint,...source});
    text(x,404,"XLIII   ·   "+lines,17,"heading",tint);
  }
  // The waves cut across the same torn colour at different heights.
  for (const [x,tint] of [[259,"blue"],[700,"teal"],[1141,"red"]]) {
    for (let i=0;i<3;i++) rule(wave(x-165,439+(x===259?0:96)+i*10,330),tint,i===0?2.7:1.1);
  }
  piece(259,528,-18);
  piece(700,501,10);
  piece(1141,466,14);
  rule([[1037,503],[1092,516],[1192,516],[1247,503]],"red",2);
  for (const x of [480,920]) rule([[x,303],[x,727]],"gold",1.2);
  card("ahto",259,631,366,82,"Ahto’s wealth","The narrator",read("break",
    "The treasure scatters in the Alue waters. The narrator says the people of Ahto will always have riches."),"blue",28);
  text(259,710,"His people will never want.",23);
  card("shore",700,631,392,82,"A prayer for plenty","Wainamoinen",read("recover",gather),"teal",28);
  text(700,710,"He asks Ukko for plenty.",23,"caption","teal");
  card("handle",1141,631,368,82,"Famine in the north","The narrator",read("north",carried),"red",28);
  text(1141,710,"The handle stays at sea.",23);
  rule([[67,765],[1333,765]],"gold",1.6);
  card("threat",259,831,371,74,"Louhi’s reply","XLIII   ·   22155–22180",cite("XLIII · L22155–22180",
    "Louhi answers the singer’s hopes with threats against the crops, the cattle and the people. She names the bear and nine diseases."),"red",23,"page");
  card("tidings",700,831,378,74,"News reaches Louhi","XLV   ·   22605–22616",cite("XLV · L22605–22616",
    "The northern hostess hears that Wainola prospers through the remnants of the Sampo and its lid. This later report gives no count of the pieces."),"teal",23,"page");
  card("future",1141,831,371,74,"The farewell","L   ·   25260–25273",read("future",departure),"ink",23,"page");
  text(259,903,"She threatens the harvest.",20,"caption","red");
  text(700,903,"Wainola prospers from the pieces.",20,"caption","teal");
  text(1141,903,"The singer imagines a return.",20,"caption");
  return {
    name:"Three accounts of the lid",
    note:"Read the three arms as passages in one rune. The repeated scrap of colour stands for the same word each time. Its shape, size and colours are imagined. In Wainola the singer forecasts a harvest and prays for plenty. The narrator speaks directly of wealth at sea and famine in the north. Only later, in XLV, does Louhi hear that Wainola prospers from the pieces.",
    geography:{chart:"diagram",archetype:"board",cartouche:[232,95],spec},
    books:books("Line numbers count headings and blank lines in the 8 July 2025 Gutenberg text. Only Crawford’s English wording is compared here. The lid’s condition in Louhi’s hands remains open."),
  };
}

// Preserve the working edition at index zero. Index just the episodes each
// sheet uses, with matching indices for the book and its geography.
const episodes = [
  ["I II", "I–II, Ilmatar’s son, the spared birch and the sowing of barley"],
  ["III IV V VI", "III–VI, Youkahainen’s ransom, Aino’s death and the ambush"],
  ["VII VIII IX", "VII–IX, the eagle’s rescue, Louhi’s terms and the axe wound"],
  ["X", "X, the flight from the fir, the forging, the locks and the daughter’s answer"],
  ["XI XII XIII XIV XV", "XI–XV, Kyllikki’s oath and the search for Lemminkainen"],
  ["XVI XVII XVIII XIX", "XVI–XIX, the words for the boat and the rival suitors"],
  ["XX XXI XXII XXIII XXIV XXV", "XX–XXV, the wedding, the bride’s departure and the welcome in Wainola"],
  ["XXVI XXVII XXVIII XXIX XXX", "XXVI–XXX, the uninvited guest, the island refuge and the frost"],
  ["XXXI XXXII XXXIII", "XXXI–XXXIII, the brothers’ feud, Kullervo’s sale and the broken knife"],
  ["XXXIV XXXV XXXVI", "XXXIV–XXXVI, the lost children of Kalervo and Kullervo’s revenge"],
  ["XXXVII XXXVIII", "XXXVII–XXXVIII, the golden bride, the second daughter and the smith’s report"],
  ["XXXIX XL XLI", "XXXIX–XLI, the voyage and the pike-bone harp"],
  ["XLII", "XLII, the division refused, the plough and the empty chamber"],
  ["XLIII", "XLIII, the eagle’s attack, the scattered lid and the prayer for plenty"],
  ["XLIV XLV XLVI", "XLIV–XLVI, the new harp, the diseases and the bear"],
  ["XLVII XLVIII XLIX", "XLVII–XLIX, the stolen lights, the fire-fish and the release"],
  ["L", "L, Mariatta’s son, the judgment and the singer’s farewell"],
];
function indexReadings({geography:g, books:[book]}) {
  const entries = [g.nodes,g.vignettes,g.events,g.links,g.spec,...book.routes.map(r=>r.visits)]
    .flat().filter(item=>item?.locator);
  const runes = item => [...item.locator.matchAll(/Rune ([IVXL]+) ·/g)].map(m=>m[1]);
  const used = new Set(entries.flatMap(runes));
  const selected = episodes.filter(([ids])=>ids.split(" ").some(id=>used.has(id)));
  g.sources = book.sources = [...sources,...selected.map(([,label])=>
    "Elias Lönnrot, Kalevala, trans. John Martin Crawford (1888), Rune"+(label.includes("–")?"s ":" ")+label+".")];
  const indices = new Map(selected.flatMap(([ids],i)=>ids.split(" ").map(id=>[id,i+sources.length])));
  for (const item of entries) {
    const refs = runes(item).map(id=>indices.get(id));
    assert.ok(refs.length && refs.every(Number.isInteger),item.locator);
    item.refs = [...new Set([...item.refs,...refs])];
  }
  for (const route of book.routes) {
    const rows = route.visits || g.events.filter(e=>route.stops.includes(e.name));
    route.refs = [...new Set(rows.flatMap(row=>row.refs))];
  }
}

// writeSheet validates literal positions. Preserve shared references in
// the public JSON after that check, then weigh the resolved result.
function write(dir, {anchors, ...sheet}) {
  indexReadings(sheet);
  const {spec} = writeSheet(dir, sheet);
  if (anchors) {
    const refs = new Map(Object.entries(anchors).map(([id,p]) => [p,id]));
    const named = item => refs.get(item) ?? (Array.isArray(item) ? item.map(named) :
      (item && typeof item==="object" ? Object.fromEntries(Object.entries(item).map(([k,v])=>[k,named(v)])) : item));
    writeJSON(spec,{...JSON.parse(readFileSync(spec,"utf8")),anchors});
    for (const file of ["places","land","passages"]) writeJSON(path.join(dir,file+".json"),named(sheet[file]));
  }
  const {bytes,limit} = weigh(spec);
  assert.ok(bytes<limit, sheet.id+" exceeds its plate budget");
  console.log(sheet.id,bytes,"bytes");
}

for (const [id,build] of Object.entries({
  kalevala:coasts,"kalevala-timeline":history,"kalevala-kin":bargain,"kalevala-lid":lid,
})) {
  const output = process.argv[2];
  if (!output || path.basename(output)===id) write(output || path.join(__dirname,"../../data",id),{id,...shared,...build()});
}
