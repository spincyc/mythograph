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
const { tree } = require("../kit/tree");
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
  const mouth = [1124,385];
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
  const north = [[519,0],[573,47],[543,105],[622,146],[571,198],[745,238],[803,216],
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
  const woods = [[567,10],[709,43],[816,74],[846,123],[753,82],[619,114],[571,84]];
  const treeLine = (x,y) => K.times(5,i=>F.tree(x+25*i,y-12*Math.sin(i*1.3),{kind:"pine",h:50+6*i,seed:i+2}));
  const wavelets = (x,y,w) => K.times(3,i=>K.line(wave(x+i*3,y+i*8,w-9*i),1.4,"canal"));
  const via = {
    wind:[[510,606],[384,418],[405,288],[534,166]],
    store:[[1005,130],[1082,149]], lift:[[1109,236],[1040,255]],
    sail:[[920,402],[887,494],[816,535]],
    drift:[[586,558],[474,589]], return:[[864,623],[1049,597],[1168,490]],
    away:[[163,735],[92,632],[84,517]],
  };
  const red = "#963929", blue = "#20586e";
  const sign = (points,tint) => K.shape(K.arrow(points,{tail:6,neck:9,head:27,length:19}),"metal",tint);
  const scene = K.group(
    K.times(3,i=>K.line(K.offset(K.smooth([[590,729],...via.wind,[660,125]],24),i*9),1.3,"cable")),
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
    wavelets(113,291,176),wavelets(1114,733,152),
    wavelets(215,462,94),wavelets(941,818,116),
  );
  const legs = [], roads = [];
  function leg(from,to,key,mode) {
    legs.push({from:name(from),to:name(to),via:via[key],mode,directed:true});
    if (mode==="land") roads.push({points:[anchors[from],...via[key],anchors[to]],kind:"track"});
  }
  leg("tree","wood","wind","air");
  leg("forge","mount","store","land");
  leg("mount","ship","lift","land");
  leg("ship","sea","sail","sea");
  leg("sea","shore","drift","sea");
  leg("sea","north","return");
  leg("home","sunset","away","sea");
  function route(key,who,note,rows) {
    const visits = rows.map(([site,label,reading,item])=>({
      id:key+"/"+site,place:name(site),label,...reading,
      ...(item && {links:[{label:"Read the three accounts",hash:"#kalevala-lid?item="+item}]}),
    }));
    return {name:who,note,refs:[0],stops:visits.map(v=>v.place),visits,major:true};
  }
  const routes = [
    route("smith","Ilmarinen","How did the lid reach the sea? In Rune X a storm carries its maker north.",[
      ["tree","The moon in a fir",cite("X · L5367–5390","Ilmarinen climbs for the moon and the Great Bear. The tree mocks him.")],
      ["wood","A ship of air",read("wind","The wind takes the smith out of the branches and lands him near the woods of Pohyola.")],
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
    route("louhi","Louhi","Rune XLIII. The account follows Louhi home after the struggle at sea. Crawford leaves her means of return open.",[
      ["sea","One talon",read("break","The eagle seizes the Sampo with one talon. The coloured lid falls to the bottom.")],
      ["north","The lid goes north",read("north",carried),"north"],
    ]),
    route("singer","Wainamoinen","Rune L. A fresh departure to the west. The future return belongs to his song.",[
      ["home","His farewell",cite("L · L25255–25273",departure),"future"],
      ["sunset","At anchor",read("sail","The singer reaches a purple harbour at the horizon and anchors there.")],
    ]),
  ];
  return {
    name:"Two shores of the Sampo",anchors,scene,passages:legs,
    note:"At the eagle’s claw the Sampo breaks. One arrow follows pieces of the lid to Wainola. The other follows Louhi home with the lid. Their widths tell us nothing about quantities. "+
      "These imagined coasts place Pohya to the north-east of the ship as the eagle approaches in Rune XLIII, lines 22033–22051. The paths, distances and torn colours are schematic. "+
      "Louhi shapes the eagle from her wreck in XLIII, lines 22011–22020. The singer gathers pieces by the wooded island near the fog-point in XLIII, lines 22230–22239. "+
      "The fir stands among Osmo’s fields and woods (X, lines 5337–5344). The tale of the barley adds hills (XX, lines 11099–11105). "+
      "The smith builds his forge on Northland’s border and Louhi hides the Sampo in Sariola’s copper mountains (X, lines 5534–5548 and 5678–5688). "+
      "Louhi sees the river mouth in XLIX, lines 24376–24403. The smith’s cataract in XXXIX, lines 20282–20292, remains unplaced.",
    geography:{chart:"land",climate:"none",compass:[1266,851],cartouche:[248,97]},
    land:{coast:[north,south,island],rivers:[river],ridges,hills,roads,
      forests:[M.wood(woods),M.wood([[376,763],[484,785],[517,865],[429,910],[321,874]])]},
    places:{settlements,titles:{
      "Louhi in flight":[701,274,0,20,"plain"],"Pieces drift ashore":[323,549,-12,20,"sea"],
      "Louhi carries the lid":[1014,563,-13,20,"warning"],"The handle stays at sea":[869,714,0,19,"sea"],
      "The singer sails west":[213,608,0,16,"plain"],"The storm wind":[344,292,-26,17,"sea"],
      "Northland":[1011,55,0,21,"region"],"The lid sinks":[696,612,0,19,"warning"],
      "The ship turns home":[998,404,-30,15,"sea"],"Famine":[1307,310,0,16,"warning"],
      "Seed-grain hoped for":[426,713,0,16,"plain"],
      "Pohya’s river":[1220,283,-11,16,"sea"],"Osmo hills":[700,853,0,16,"plain"],
    },regions:{"The eagle’s grasp":[418,248,572,456],"The copper mountain":[640,12,737,471],"Wainola shore":[118,482,618,456]}},
    books:books("The strokes trace separate journeys in Crawford’s Runes X, XLII, XLIII and L. Pohya and Pohyola name the same northern home here. The poem gives no measure of the lid that Louhi carries.",routes),
  };
}

function history() {
  const tracks = [
    ["voice","Voices","Promises and pleas","#8b3634"],
    ["stone","Mountain","Who holds it","#8f602e"],
    ["waters","Waters","Wind and oars","#2b546f"],
    ["wealth","Fortune","What it yields","#346343"],
  ].map(([id,label,sublabel,tint])=>({id,label,sublabel,tint,kind:"thread"}));
  const parts = [
    ["terms","A price for the way home",[
      ["offer","voice","Louhi’s offer","VII",promise],
      ["proxy","voice","Another man","VII","Wainamoinen cannot make the Sampo. He promises to send Ilmarinen to do it."],
      ["wind","waters","The storm wind","X","The smith climbs a fir for the moon. The singer’s storm carries him to the north."],
      ["make","wealth","The lid rocks","X","The finished Sampo yields flour, salt and money. The narrator also names three uses for what it grinds."],
      ["lock","stone","Nine locks","X",roots],
      ["decline","voice","She stays","X",reply],
    ]],
    ["raid","Who can move the Sampo?",[
      ["report","wealth","Three days","XXXVIII","The smith tells Wainamoinen that the Sampo grinds flour for eating, sale and storage on successive days."],
      ["project","stone","A cataract","XXXIX","The smith puts the second root in a waterfall. Wainamoinen proposes a voyage to take the Sampo."],
      ["third","waters","A third hero","XXXIX","Lemminkainen recognises the steersman and rower and asks to join them. Wainamoinen agrees."],
      ["share","voice","A share denied","XLII","Louhi refuses a division. Wainamoinen threatens to take the whole treasure by force."],
      ["open","stone","Gates open","XLII","The singer brings down the pillars. The smith anoints the hinges and locks. The Sampo remains firmly rooted."],
      ["lift","waters","Aboard at last","XLII","Lemminkainen tugs in vain. Only after he ploughs around the roots with an ox can Wainamoinen get the Sampo aboard."],
      ["notice","stone","Empty chamber","XLII","Louhi finds broken locks and then an empty room. The singer has already sailed."],
    ]],
    ["loss","The lid in three places",[
      ["refuse","voice","Refused again","XLIII","Wainamoinen again asks for a division. Louhi, now an eagle, refuses and seizes the Sampo."],
      ["break","waters","The lid sinks","XLIII",lost],
      ["drift","wealth","Seed foretold","XLIII",landward],
      ["north","stone","The lid in Pohya","XLIII",carried],
      ["recover","voice","A prayer","XLIII",gather],
    ]],
    ["song","Farewell",[
      ["future","voice","One day","L",departure],
      ["sail","waters","At anchor","L","The singer reaches the horizon and anchors his vessel. The Sampo has yet to return."],
    ]],
  ];
  const events=[], segments=[], eras=[], ticks=[];
  for (const [key,label,scenes] of parts) {
    const t0=events.length+.5,t1=t0+scenes.length;
    segments.push({id:key,mode:"linear",t0,t1,weight:scenes.length,breakAfter:key==="terms"||key==="loss"});
    eras.push({id:key,segment:key,t0,t1,label});
    for (const [id,track,name,date,note] of scenes) {
      const t=events.length+1;
      events.push({id,track,name,date,t,readingOrder:t,segment:key,era:key,
        kind:id==="break"?"divergence":"milestone",major:true,certainty:"canonical",books:[title],...read(id,note)});
    }
    for (const rune of new Set(scenes.map(s=>s[3]))) {
      const matches=events.filter(e=>e.date===rune);
      ticks.push({segment:key,t:(matches[0].t+matches.at(-1).t)/2,label:rune,major:true});
    }
  }
  const links=[
    ["offer","decline","Her own answer","Her mother offers her. The daughter answers for herself in the following encounter.","convergence"],
    ["lock","project","A different root","The narrator’s seabed gives way to a cataract in the smith’s account.","convergence"],
    ["open","lift","Still rooted","The open gates give the men access. It takes a plough to free the Sampo.","causal"],
    ["break","drift","The fragments","The singer sees what the waves bring in and imagines abundance.","divergence"],
    ["break","north","The lid","After the fall, Louhi still has the lid to take home. How much she takes remains unclear.","divergence"],
    ["drift","recover","On the sand","The singer gathers pieces and turns his forecast into a prayer.","convergence"],
  ].map(([from,to,label,note,kind])=>({from,to,label,note,kind,shortLabel:label,books:[title],refs:[0],
    locator:[from,to].map(id=>passages[id].locator).join(" · ")}));
  const chronology = {
    basis:"Read selected passages in the order of Crawford’s runes. Each step advances one scene. The smith counts three grinding days in XXXVIII, lines 20237–20250.",
    uncertainty:"The gaps skip other adventures. The three accounts in XLIII follow one another in the telling. Their spacing cannot date the journeys or tell how much of the lid Louhi takes.",
    travel:"After the prayer on shore, skip to Rune L. Wainamoinen predicts a return as he departs, then anchors at the horizon.",refs:[0],
  };
  return {
    name:"From the bargain to the break",
    note:"First the coloured lid rocks as the Sampo grinds. Then it sinks, drifts in pieces and goes north with Louhi. Follow the two paths out of the break. The singer’s farewell leaves the question of a return open.",
    geography:{chart:"timeline",archetype:"chronicle",cartouche:[700,40],calendar:"Crawford’s runes in reading order",
      annotations:[
        {at:[190,394],width:205,title:"A second barrier",text:"Three roots grow around the Sampo. The narrator puts one beneath the seabed. Later the smith places it in a waterfall. X and XXXIX."},
        {at:[546,305],width:329,title:"An offer made twice",text:"First in Pohyola and again on the ship Wainamoinen asks Louhi to divide the treasure. She refuses both times. XLII and XLIII."},
        {at:[655,779],width:290,title:"The ox and the plough",text:"The mountain opens, yet the lid sinks deeper as Lemminkainen pulls. He has to plough around the roots. XLII · 21453–21474."},
        {at:[966,382],width:171,title:"Louhi’s share",text:"Crawford names worthless fragments, then the lid itself. XLIII · 22220–22228."},
        {at:[1105,794],width:210,title:"What the singer sees",text:"The pieces are in sight. The crop is still to come. XLIII · 22134–22149."},
      ],scale:{unit:"scene",xLeft:167,xRight:1344,breakGap:21,segments},tracks,events,eras,axis:{ticks},links,chronology},
    places:{regions:{"The bargain":[145,92,372,790],"The theft":[518,92,415,790],"The break and the farewell":[936,92,427,790]}},
    books:books("Rune numbers follow Crawford’s English text. The last return is still a hope at the close of Rune L.",[
      {name:"The Sampo in the runes",stops:events.map(e=>e.name),refs:[0],
        note:"Follow the price Louhi names in Rune VII through the two refusals to divide the treasure in XLII and XLIII. The break gives each shore a different story."},
    ]),
  };
}

function bargain() {
  const family = tree({rows:[158,343,637],left:301,right:1099,gap:342});
  function person(id,row,name,epithet,house,source,solid=false) {
    family.person(id,row,name,epithet,{w:228,h:76,size:18,house,solid,major:true,...source});
  }
  person("ilmatar",0,"Ilmatar","Mother of the singer","sea",
    cite("I · L1497–1511","The opening rune names Ilmatar as the mother of Wainamoinen when he reaches dry land."));
  person("louhi",1,"Louhi","Offers her daughter","pohya",read("offer",promise));
  person("singer",1,"Wainamoinen","Offers the smith’s work","sea",read("proxy","Unable to forge the Sampo himself, Wainamoinen offers Ilmarinen’s skill in return for passage home."));
  person("daughter",2,"Louhi’s daughter","Stays for the harvest","pohya",read("decline",reply),true);
  person("smith",2,"Ilmarinen","Refuses to go north","forge",cite("X · L5322–5336 and L5391–5417",
    "The smith sees that Wainamoinen has already promised him away as a ransom. He refuses. Later a storm carries him there."),true);
  function link(a,b,kind,label,{locator,note}) {
    family.link(a,b,kind,{label,pinLabel:true,note:locator+". "+note});
  }
  link("ilmatar","singer","parent","Her son",cite("I · L1508–1511","Ilmatar gives birth to Wainamoinen."));
  link("louhi","daughter","parent","Her daughter",read("offer",promise));
  link("louhi","singer","bond","A way home",read("proxy","Wainamoinen names the maker and Louhi sets the condition."));
  link("singer","smith","bond","Calls him brother",cite("X · L5266–5269 and L5309–5327",
    "Each calls the other brother. The singer offers the smith’s labour without asking him first."));
  link("daughter","smith","bond","She declines",read("decline","The smith asks her to be his wife. In this encounter she refuses to leave."));
  const {nodes,edges,unions,crossings}=family.layout();
  assert.deepEqual(crossings,[]);
  // The offer and the answer occupy separate rows. Only the mother
  // and child pairs imply generations, even where the men say “brother”.
  for (const n of nodes) {
    if (n.id==="louhi") n.generation=0;
    if (n.id==="daughter") n.generation=1;
    if (n.id==="smith") delete n.generation;
  }
  const caption=(x,y,text,size=21,italic=false)=>({at:[x,y],text,size,italic});
  const pathMark=(pts,fill,stroke="pen",weight=1)=>({path:"M"+round(pts).map(p=>p.join(" ")).join(" L")+(fill?" Z":""),fill,stroke,weight});
  const sketch = part => [
    ...part.structures.map(s=>pathMark(s.points,s.kind==="roof"?"trim":"card")),
    ...part.lines.map(l=>pathMark(l.points,undefined,"pen",1.1)),
  ];
  const vignettes=[
    {name:"A price for passage",...read("offer",promise),marks:[
      caption(255,150,"VII   ·   The bargain",33),caption(290,203,"The Sampo for passage home",23,true),
      caption(330,259,"Louhi adds a bride.",20),
    ]},
    {name:"A promise made for another",...read("proxy"),marks:[
      caption(698,405,"Two promises",29),caption(698,449,"We have yet to hear",23,true),
      caption(698,480,"from the other two.",23,true),
      pathMark([[524,511],[872,511]],undefined,"trim",1.6),
      caption(698,563,"X   ·   Two refusals",32),
    ]},
    {name:"The cuckoo",...read("decline",reply),marks:[
      ...sketch(K.group(F.tree(151,560,{h:144}),F.bird(185,391,{scale:3.2}))),
      caption(159,608,"Who will answer",21,true),caption(159,638,"the cuckoo?",21,true),
      caption(287,790,"She would keep her freedom.",23),caption(287,832,"The berries are still to gather.",20,true),
    ]},
    {name:"The storm",...cite("X · L5367–5417 and L5750–5756","He consents to climb a tree. The singer’s wind carries him away."),marks:[
      ...sketch(K.group(F.tree(1236,560,{kind:"pine",h:189}),K.moon(1223,376,28,.54))),
      ...K.times(3,i=>pathMark(K.offset(K.smooth([[1152,460],[1214,439],[1294,459],[1333,441]],11),i*9),undefined,"trim",1.7)),
      caption(1237,608,"He agrees only",21,true),caption(1237,638,"to climb the fir.",21,true),
      caption(1113,790,"A storm carries him north.",23),caption(1113,832,"Louhi calls up wind for his return.",20,true),
    ]},
    {name:"The smith sails home",...cite("X · L5729–5763","Louhi sends the smith home in a copper boat. The daughter remains behind."),marks:[
      ...sketch(F.boat(700,780,{crew:1,scale:3,flip:true})),
      ...K.times(3,i=>pathMark(wave(525,795+8*i,350),undefined,"trim",1.5)),
      caption(700,862,"The smith sails home without her.",26,true),
    ]},
  ];
  return {
    name:"Who can promise a bride?",
    note:"Read the bargain across the middle, then the two refusals below it. Arrows show mothers and children. Dashes join the people speaking or spoken for. The two men call one another brother. The drawing leaves their parentage separate.",
    geography:{chart:"genealogy",cartouche:[700,48],houses:[
      {id:"pohya",name:"Pohya",color:"#8b3831"},{id:"sea",name:"Singer and mother",color:"#31566b"},
      {id:"forge",name:"The smith",color:"#815323"},
    ],nodes,edges,unions,vignettes},
    books:books("The first bargain closes with the smith’s return in Rune X. Later courtship and marriage lie outside this scene. The daughter’s refusal here stands on its own."),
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
  text(884,105,"Crawford gives the same lid three destinations.",22,"caption");
  card("lid",700,182,282,79,"The coloured lid","Rune XLIII",cite("XLIII · L22119–22149 and L22220–22239",
    "Select each account in turn. Crawford names the lid at the bottom of the sea, in fragments drifting to Wainola and in Louhi’s possession. No passage specifies how much she takes."),"red",28,"round");
  const claims=[
    [259,"deep","The sea","The lid sinks",read("break",lost),"blue","22119–22132"],
    [700,"drift","Wainola","Pieces of the lid float ashore",read("drift",landward),"teal","22134–22149"],
    [1141,"north","Pohya","Louhi carries the lid home",read("north",carried),"red","22220–22228"],
  ];
  for (const [x,id,where,claim,source,tint,lines] of claims) {
    card(id,x,302,336,57,where,undefined,source,tint,34);
    text(x,356,claim,23,"label",tint);
    add({mark:"link",from:"lid",to:id,id:"word-"+id,name:"The lid in "+where.replace(/^The /,"the "),
      books:[title],weight:3.5,arrow:"none",tint,...source});
    text(x,393,"XLIII   ·   "+lines,17,"heading",tint);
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
  text(700,710,"May the seed sprout.",23,"caption","teal");
  card("handle",1141,631,368,82,"Famine in the north","The narrator",read("north",carried),"red",28);
  text(1141,710,"The handle stays at sea.",23);
  rule([[67,765],[1333,765]],"gold",1.6);
  card("future",267,845,377,90,"The farewell","Rune L   ·   25260–25273",read("future",departure),"ink",25,"page");
  text(890,828,"One day Suomi may need the Sampo again.",26,"caption");
  text(890,874,"The singer sails away.",25);
  return {
    name:"Three accounts of the lid",
    note:"Read the three arms as passages in one rune. The repeated scrap of colour stands for the same word each time. Its shape, size and colours are imagined. In Wainola the singer forecasts a harvest and prays for plenty. The narrator speaks directly of wealth at sea and famine in the north.",
    geography:{chart:"diagram",archetype:"board",cartouche:[232,95],spec},
    books:books("Line numbers count headings and blank lines in the 8 July 2025 Gutenberg text. Only Crawford’s English wording is compared here. The lid’s condition in Louhi’s hands remains open."),
  };
}

// writeSheet validates literal positions. Preserve shared references in
// the public JSON after that check, then weigh the resolved result.
function write(dir, {anchors, ...sheet}) {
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
