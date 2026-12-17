// node tools/generators/cryptonomicon.js [data/cryptonomicon[-VIEW]]
// The drawings are emblems and a shore profile. No position in the fictional
// interior can be recovered from a city coordinate for Tokyo.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { compile } = require("../data");
const { renderThumbSVG, plateLimit } = require("../build");
const { writeSheet, writeJSON } = require("../kit/write");
const K = require("../kit/shapes");
const F = require("../kit/figures");
const B = require("../kit/buildings");
const { group, shape, line, place, box, ring, times } = K;

const id = "cryptonomicon", title = "Cryptonomicon";
const plate = require("../../data/plates/stephenson.json")[id];
const sources = [1,4,6].map(i => plate.sources[i-1][1]);
sources.push("https://www.supersummary.com/cryptonomicon/chapters-61-80-summary/");
const [opening, sea, end, christmas] = sources.map((_, i) => i);
const common = {title,author:"Neal Stephenson",category:"Science fiction",companion:id,preview:[0,0,1400,960]};
const books = (limits, routes, refs=sources) => [{title,sources:refs,limits,routes}];
const refs = (...rows) => [...new Set(rows.flatMap(row => row.refs))];
const gold = "#e3a536", paper = "#fff6d9", rust = "#a93a29", marine = "#204955", blue = "#73a9b8";

// Two identical sighting marks carry the comparison. Neither encodes a digit,
// a direction, nor an allocation of latitude and longitude to the diners.
function slip(x, turn) {
  const edge = [[-116,-82],[89,-82],[116,-55],[116,75],[-116,75]];
  return place(group(
    place(shape(edge,"foundation","#ad9164","diagonal"),5,8),
    shape(edge,"interior",paper),
    shape([[89,-82],[89,-55],[116,-55]],"masonry","#e2cc94"),
    shape(ring(0,0,48,48,40),"roof",rust),
    shape(ring(0,0,38,38,40),"interior",paper),
    times(4,i=>place(shape(box(-3,19,6,43),"metal",marine),0,0,{turn:i*90})),
    shape(ring(0,0,12,12,20),"roof",rust),
    [-94,94].map(px=>line([[px,-23],[px,30]],1,"guide",1.5))
  ),x,227,{turn});
}

function laptop() {
  const feet = [[-77,-32],[77,-32],[106,7],[-106,7]];
  return group(
    shape(box(-118,-166,236,171),"interior","#d2cdad","diagonal"),
    times(7,i=>shape(box(-109+i*35,-166,8,172),"metal",marine)),
    shape(box(-78,-120,156,94),"metal",marine),shape(box(-70,-112,140,76),"glass","#537e82"),
    shape(feet,"metal","#817e71"),shape(box(-106,7,212,6),"metal",marine),
    times(3,i=>line([[-66-5*i,-25+7*i],[66+5*i,-25+7*i]],3,"deck")),
    line([[-36,-3],[30,-3]],2,"deck"),shape(ring(84,0,4),"glass",gold),
    times(4,i=>place(line([[9,0],[18,0]],1.2),84,0,{turn:-32-36*i}))
  );
}

function bar(x,y,scale=1) {
  return place(group(
    shape([[-32,0],[-29,-16],[18,-16],[23,0]],"metal",gold),
    shape([[-29,-16],[-20,-23],[28,-23],[18,-16]],"interior","#ffe192"),
    shape([[18,-16],[28,-23],[32,-8],[23,0]],"metal","#a96615"),
    line([[-23,-13],[2,-13]],1,"deck",1.4)
  ),x,y,{scale});
}
function dinner() {
  return group(
    shape(box(-136,-164,272,155),"glass","#c2d2c0"),
    K.skyline(-135,-56,270,{high:86,low:19,depth:44,tint:"#698987",step:[17,33]}),
    [-86,86].map(x=>shape(box(x,-165,5,151),"metal",marine)),
    shape(ring(0,-22,152,43,52),"interior",paper),
    [-95,95].map(x=>group(shape(ring(x,-24,28,14,23),"masonry","#eadcb5"),
      shape(ring(x,-24,20,9,22),"interior",paper))),
    bar(0,-7,1.5)
  );
}

function launch() {
  return group(
    shape([[-98,-27],[-12,-27],[114,-41],[86,-3],[-77,-3]],"roof",rust),
    shape([[-29,-28],[-28,-61],[25,-61],[40,-32]],"interior",paper),
    shape(box(-36,-65,69,5),"metal",marine),
    shape([[-23,-55],[22,-55],[29,-39],[-23,-39]],"glass",blue),
    line([[0,-56],[0,-38]],3),line([[-17,-66],[-17,-94],[1,-94]],2),
    line([[56,-35],[56,-49],[111,-53],[111,-41]],1),
    line([[-83,-16],[85,-19]],1.6,"deck"),
    bar(-64,-28,.56)
  );
}

function wreck() {
  return place(group(
    shape([[-122,-15],[-87,-8],[-50,-19],[90,-20],[122,-14],[128,-1],[114,14],
      [-10,17],[-80,7],[-121,19],[-111,1]],"metal",marine),
    shape([[-30,-20],[-24,-39],[0,-39],[8,-20]],"metal",marine),
    line([[-13,-39],[-13,-54],[-8,-54]],1.8),
    line([[-89,-5],[87,-7],[118,-6]],1.2,"deck"),
    times(10,i=>shape(ring(-70+15*i,-12,2.5),"glass","#bad5c6"))
  ),190,787,{turn:-4});
}

function shore(a) {
  const top = [[340,734],[396,678],a.beach,[598,661],[659,625],[712,590],a.church,
    [886,589],[945,543],[994,556],[1028,623],a.gorge,[1092,641],[1129,574],[1188,520],[1270,533],[1360,504]];
  const terrain = K.rough(top,{seed:563,closed:false,amp:4});
  const palms = [[419,91],[613,79],[690,76],[887,78],[963,65],[1170,53],[1243,49],[1301,63],[1342,47]];
  const bush = [632,654,712,872,912,936,989,1146,1201,1220,1277,1320];
  const room = [[973,814],[984,761],[1046,727],[1140,719],[1232,726],[1308,766],[1317,814]];
  return group(
    K.water(40,680,433,160,{tint:"#92baba",waves:10}),
    wreck(),place(launch(),...a.boat),
    K.ground(terrain,840,{tint:"#c9ac73"}),
    K.ground(terrain.map(([x,y])=>[x,y+49]),840,{kind:"interior",tint:"#dbc398",hatch:null}),
    K.hachures(top,{length:23,gap:10}),
    palms.map(([x,h],i)=>F.tree(x,K.heightAt(terrain,x),{kind:"palm",h,seed:17+i})),
    bush.map((x,i)=>F.tree(x,K.heightAt(terrain,x),{kind:"bush",h:20+5*(i%3),seed:21+i})),
    B.house(527,667,{scale:1.9,floors:1,w:46,roofs:"hip",roofTint:rust}),
    B.church(798,585,{scale:1.36,spire:false,roofTint:rust}),
    bar(449,681,.7),bar(495,682,.7),bar(471,666,.7),
    shape(K.rough(room,{amp:6,seed:323}),"cutaway",marine),
    times(3,i=>times(4-i,j=>bar(1040+68*j+i*34,807-i*22))),
    shape(K.ribbon([[1032,643],a.gorge,[1089,646]],15),"water",blue)
  );
}

function profile() {
  const anchors = {
    cell:[201,301],dinner:[1190,301],boat:[196,679],beach:[461,678],church:[789,586],gorge:[1061,655]
  };
  const scenes = {
    cell:["Randy’s cell",0,-202], dinner:["Dinner in Tokyo",0,-202], boat:["The return boat",0,-137],
    beach:["Beach compound",31,-139], church:["Church compound",0,-132], gorge:["The riverbed",0,-153]
  };
  const settlements = Object.fromEntries(Object.entries(scenes).map(([k,[name,dx,dy]])=>
    [name,{at:anchors[k],kind:"illustrated",major:true,offset:[dx,dy]}]));
  const scene = group(
    shape(box(39,40,1322,371),"interior","#eee2bf"),
    place(laptop(),...anchors.cell),place(dinner(),...anchors.dinner),
    slip(537,-5),slip(863,5),
    [-9,9].map(y=>shape(box(671,227+y-4,58,8),"roof",rust)),
    line([[537,336],[537,351],[684,351],[700,363],[716,351],[863,351],[863,336]],2.5),
    line([[39,422],[392,422],[402,416],[412,422],[990,422],[1000,416],[1010,422],[1361,422]],1.2),
    shore(anchors)
  );
  const timeline = (event,label)=>({hash:"#cryptonomicon-timeline?event="+event,label});
  const visits = [], passages = [], roads = [];
  const visit = (key,slug,label,locator,note,links=[],refs=[end]) => {
    visits.push({id:"randy/"+slug,place:scenes[key][0],label,locator,note,links,refs});
  };
  visit("cell","result","Already in hand","Novus Ordo Seclorum · 91 · Arethusa",
    "At the start of Novus Ordo Seclorum, Randy calls Avi from Tokyo’s airport. By his later visit to Japan he knows where Golgotha lies. The chapter guide places the decryption in his cell.",
    [{hash:"#cryptonomicon-itinerary?item=week",label:"A week in the cell"}],[opening,end]);
  visit("dinner","slips","The two slips","96 · Goto-Sama",
    "After Avi shows a gold bar, Goto Dengo proposes a test. The two sides write independently. Their figures agree on Golgotha’s location. The guide leaves the division of coordinates open.",
    [timeline("slips","When the papers agree")]);
  visit("boat","return","Salvage aboard","98 · Return",
    "First Randy writes to Amy. Then the boat approaches the Philippines carrying submarine salvage. The message alone would prove only an intention to return.");
  visit("beach","unloading","One cargo ashore","48 · Seeky, p. 412 in the guide · 98 · Return",
    "Bobby reports Chinese characters on submarine gold. The party unloads the salvage at Tom Howard’s. The buried gold is still inland.",
    [timeline("cargo","Bobby’s report")],[sea,end]);
  visit("church","trek","Beyond the beach","98 · Return",
    "Randy joins the party inland. They stage the next part of the journey at a church compound. The gold they seek lies farther on.");
  visit("gorge","danger","A wound by the river","98 · Return · 100 · Cayuse",
    "An explosion interrupts the approach through the jungle. Amy is wounded near the river. The party has yet to recover the gold.");
  visit("church","retreat","Back with Amy","76 · Christmas 1944, p. 683 in the guide · 103 · Liquidity",
    "The group retreats to the mission. Only later does gold flow from Golgotha. A broken crate once exposed a Bank of Singapore stamp there. The stamp cannot name the former owner of each bar.",
    [timeline("bank","The broken crate")],[christmas,end]);
  function leg(from,to,locator,course,mode) {
    const passage = {from:scenes[from][0],to:scenes[to][0],directed:true};
    if (typeof course === "string") passage.break = locator+". "+course;
    else {
      passage.via = course;
      if (mode) passage.mode = mode;
      roads.push({points:[anchors[from],...course,anchors[to]],kind:mode?"sealane":"track"});
    }
    passages.push(passage);
  }
  leg("cell","dinner","91–96","Akihabara brings Randy to Japan before the dinner. The intervening journey is omitted here.");
  leg("dinner","boat","96–98","Return opens a new scene. The guide gives no continuous course from the restaurant to the boat.");
  leg("boat","beach","98 · Return",[[298,691],[346,695],[399,689]],"sea");
  leg("beach","church","98 · Return",[[588,673],[646,643],[712,601]]);
  leg("church","gorge","98 · Return · 100 · Cayuse",[[886,599],[949,555],[993,572],[1022,638]]);
  leg("gorge","church","100 · Cayuse · 103 · Liquidity","The guide reports a retreat to the compound without tracing the return path.");
  return {
    name:"Two slips of paper",anchors,scene,sources,passages,land:{roads},
    note:"Randy comes to dinner with an answer. The paired marks stand for the diners’ agreement about a place. Below, follow the party ashore and inland. At the beach only one cargo has arrived. The chapter guide supplies the sequence. The scenes and shore profile are schematic. The symbols give no coordinates, bearings or quantities.",
    geography:{chart:"land",allEstimated:true,climate:"none",cartouche:[730,703]},
    places:{settlements,titles:{
      "Randy":[537,112,0,26,"plain"],"Goto Dengo":[863,112,0,26,"plain"],
      "He has read Arethusa":[201,358,0,21,"plain"],"Avi shows a bar":[1190,358,0,21,"plain"],
      "Both know where Golgotha lies":[700,392,0,29,"warning"],
      "Submarine salvage":[195,880,0,25,"plain"],"Chinese characters":[195,911,0,20,"plain"],
      "Who owned each bar?":[695,880,0,29,"warning"],"The stamps leave that open":[695,911,0,21,"plain"],
      "Gold still buried":[1146,880,0,25,"plain"],"Bank of Singapore":[1146,911,0,20,"plain"],
    },regions:{"The test":[29,37,1340,386],"The two lots":[29,434,1340,490]}},
    books:books("The guide reports the dinner and the inland journey. Neither stamp settles ownership. The two lots appear side by side for comparison. The wreck’s position relative to the beach is unknown.",[{
      name:"Randy Waterhouse",major:true,refs:refs(...visits),visits,stops:visits.map(v=>v.place),
      note:"Arethusa to Liquidity. Randy carries a location to the dinner and a cargo to the beach. Follow the people beyond the unloading."
    }])
  };
}

function write(suffix, make) {
  const key = id + suffix, target = process.argv[2];
  if (target && path.basename(target) !== key) return;
  const {anchors,...view} = make();
  const {dir,spec} = writeSheet(target || path.join(__dirname,"../../data",key),{id:key,...common,...view});
  if (anchors) {
    // The kit checks distances numerically. Restore the shared names for editing.
    const names = new Map(Object.entries(anchors).map(([k,p])=>[p,k]));
    writeJSON(spec,{...JSON.parse(fs.readFileSync(spec,"utf8")),anchors});
    for (const spot of Object.values(view.places.settlements)) spot.at = names.get(spot.at);
    for (const road of view.land.roads) road.points = road.points.map(p => names.get(p) ?? p);
    for (const k of ["places","land"]) writeJSON(path.join(dir,k+".json"),view[k]);
  }
  const [world] = compile({spec}).worlds;
  const bytes = Buffer.byteLength(renderThumbSVG(world)), limit = plateLimit(world);
  assert(bytes < limit, key);
  console.log(key,bytes,"bytes of",limit);
}
write("",profile);

// Left to right is the order of disclosure. In particular, the Christmas
// crate precedes the present-day test but the funeral interrupts the return.
function chronicle() {
  const tracks = [
    ["journey","Travel","Where they go","#25604e"],
    ["reading","Reading","Who can tell","#2a5773"],
    ["paper","Paper","What it promises","#913b32"],
    ["metal","Metal","Where it lies","#90551e"],
  ].map(([id,label,sublabel,tint])=>({id,label,sublabel,tint,kind:"thread"}));
  const segments=[], eras=[], events=[], ticks=[];
  function chapter(id,label,rows,breakAfter=true) {
    const t0=events.length+segments.length,t1=t0+rows.length+1;
    segments.push({id,t0,t1,weight:rows.length+1,mode:"linear",breakAfter});
    eras.push({id,segment:id,t0,t1,label});
    rows.forEach(([key,track,name,source,locator,note,tick],i)=>{
      const t=t0+i+1;
      events.push({id:key,t,segment:id,era:id,track,name,kind:"milestone",major:true,readingOrder:events.length+1,
        date:locator.split(" · ")[0],locator,note,refs:[source],books:[title]});
      if(tick) ticks.push({t,segment:id,label:tick,major:true});
    });
  }
  chapter("preview","First bearings",[
    ["turn","journey","Bobby turns",opening,"Prologue · Kiukiang Road",
      "At 16:45 on 28 November 1941, Bobby balances on Wiley’s truck in Shanghai. He reckons the Bund is about two blocks ahead.","Prologue"],
    ["notes","paper","Notes for silver",opening,"Prologue · banking district",
      "The porters prompt a digression. A bank can demand silver against a rival’s paper just before closing. The custom makes a note a claim on metal."],
    ["organ","reading","Inside the organ",opening,"Barrens · West Point",
      "The narrative turns back to Lawrence’s childhood. He learns a fugue at five. At twelve, helping repair the chapel organ, he sees how the music comes out of the machine.","Barrens"],
    ["display","journey","Tokyo gate",opening,"Novus Ordo Seclorum · airport call",
      "Another Waterhouse speaks. Randy tells Avi about Midway on the flight display and reaches the Manila gate in Tokyo."],
  ]);
  chapter("war","Two wartime marks",[
    ["reef","journey","Across the reef",sea,"43 · Afloat",
      "Sharks attack at night in the Bismarck Sea. The survivors spend another day swimming before the reef and sandbar. A sea snake kills one man ashore. Goto Dengo survives.","43"],
    ["cargo","metal","Chinese characters",sea,"48 · Seeky · p. 412 in the guide",
      "Bobby tells Bischoff of marks on submarine gold. His report identifies an inscription. It cannot identify each owner.","48"],
    ["bank","metal","Bank of Singapore",christmas,"76 · Christmas 1944 · p. 683 in the guide",
      "At Golgotha a crate breaks during the killing of Filipino workers. The exposed ingots bear the name of a bank.","76"],
    ["seal","journey","Dengo gets out",end,"82 · Deluge",
      "Goto Dengo uses an escape route through the flooded workings. His knowledge of the site predates the dinner.","82"]
  ]);
  chapter("test","The test",[
    ["root","journey","The next cell",end,"87 · Wisdom",
      "The story returns to Randy’s confinement in the Philippines. Enoch Root arrives in the adjoining cell.","87"],
    ["result","reading","Randy decrypts",end,"91 · Arethusa",
      "Randy reads the location of Golgotha in the messages while still in custody. He already has a result to test.","91"],
    ["offer","metal","Avi’s bar",end,"96 · Goto-Sama",
      "In Tokyo, Avi displays a gold bar to Goto Dengo and his son as evidence of financial backing. Its source remains open.","96"],
    ["slips","paper","The slips agree",end,"96 · Goto-Sama · dinner test",
      "The independent slips agree on Golgotha’s location. The guide leaves the coordinate split unclear."],
    ["claim","reading","A family claim",end,"96 · Goto-Sama · photograph",
      "Avi shows a photograph of murdered relatives and accuses Goto Dengo of burying their stolen wealth. The agreement on location cannot decide that claim."],
    ["funeral","journey","Bobby’s funeral",end,"97 · R.I.P.",
      "The story cuts back to wartime Manila. Root presses Goto Dengo about what should happen to the buried gold.","97"],
    ["email","paper","A promise to Amy",end,"98 · Return · message",
      "Randy announces his intention to return. The chapter guide describes the boat’s arrival separately."],
    ["beach","metal","Salvage ashore",end,"98 · Return · beach compound",
      "The party unloads the submarine cargo at Tom Howard’s compound. At this point the gold at Golgotha still lies underground.","98"],
    ["inland","journey","Past the church",end,"98 · Return · 100 · Cayuse",
      "The party heads inland through the jungle. Amy is wounded near the river."],
    ["melt","metal","Gold in the river",end,"103 · Liquidity",
      "After the retreat to the mission and preparations at the site, molten gold flows into the river. This is the later recovery.","103"]
  ],false);
  function link(from,to,label,note,kind,via) {
    const [a,b] = [from,to].map(key=>events.find(e=>e.id===key));
    return {from,to,label,shortLabel:label,note,kind,via,books:[title],locator:a.locator+" · "+b.locator,refs:refs(a,b)};
  }
  const links = [
    link("result","slips","An answer in hand","The dinner confirms what Randy has already read.","convergence",[[900,616]]),
    link("slips","claim","Whose wealth?","The test has settled a question of place. Avi’s accusation raises a different question.","divergence",[[1011,616]]),
    link("email","beach","Return","A promised journey becomes an arrival.","convergence"),
  ];
  const chronology={
    basis:"The Prologue dates Bobby’s turn. Barrens looks back to Lawrence’s childhood. After the airport call, the selected passages follow the chapter numbers in SuperSummary.",
    uncertainty:"Steps count disclosures. The jump to Bobby’s funeral after dinner in chapter 96 goes back to the war. Randy’s present has no year here.",
    travel:"Return puts the submarine cargo ashore before the party goes inland. Liquidity brings the buried gold to the surface.",refs:refs(...events)
  };
  return {
    name:"What the slips settle",sources,
    note:"Read in the order the book tells it. First a bank can call for silver on the strength of a piece of paper. By the dinner in Tokyo two pieces of paper can settle a position. Avi still has a claim to make.",
    geography:{chart:"timeline",archetype:"chronicle",calendar:"Passages in reading order",cartouche:[700,45],chronology,
      annotations:[
        {at:[190,755],width:211,title:"The last minutes of business",text:"In the Prologue the porters bring their boxes to the counters ten minutes before closing. A demand for silver blocks the Marines’ view of their gunboat."},
        {at:[482,408],width:209,title:"A voice and a broken crate",text:"In Seeky the characters come to Bischoff in Bobby’s story. In Christmas 1944 a broken crate exposes a bank name at Golgotha. Neither mark supplies an owner."},
        {at:[482,587],width:209,title:"Who knows the way out?",text:"The swimmer in Afloat returns in Deluge as the man who knows how to get out of Golgotha. At dinner he tests what Randy knows of its location."},
        {at:[1090,406],width:235,title:"What the paper can answer",text:"Randy has read the messages in his cell. Goto Dengo knows the place from the war. The two slips agree at dinner. Avi has to take out a family photograph to raise the question of ownership. Chapters 91 and 96."},
      ],
      tracks,eras,scale:{unit:"scene",segments,xLeft:151,xRight:1362,breakGap:22},axis:{ticks},events,links},
    places:{regions:{"The opening":[137,76,288,830],"Wartime":[426,76,296,830],"The dinner and return":[723,76,645,830]}},
    books:books("Chapter titles locate the opening excerpt. Numbers follow the later chapter guides. The order gives no duration and the marks on gold establish no chain of ownership.",
      [{name:"From notes to ingots",stops:events.map(e=>e.name),refs:refs(...events),
        note:"The Prologue begins with a promise of redemption. Compare the claims in Goto-Sama with the two separate recoveries in Return and Liquidity."}])
  };
}
write("-timeline",chronicle);

function itinerary() {
  const urls=[sources[opening],sources[end]];
  const stations=[
    ["sf","San Francisco","The flight"],
    ["gate","Tokyo airport","A connection"],
    ["kin","Kinakuta","Another flight"],
    ["manila","Manila airport","Customs"],
    ["cell","Randy’s cell","Arethusa"],
    ["tokyo","Tokyo","The dinner"],
    ["boat","Aboard","The return"],
    ["beach","Tom’s beach","Unloading"],
    ["church","Mission","Inland"],
    ["river","Riverbed","Amy wounded"]
  ].map(([id,name,sublabel],i)=>({id,row:i+1,name,sublabel}));
  const panels=[
    {id:"airport",label:"The call",unit:"step"},
    {id:"bust",label:"Arrest",unit:"step"},
    {id:"study",label:"In custody",unit:"week"},
    {id:"test",label:"To Japan",unit:"step"},
    {id:"return",label:"Return",unit:"step"}
  ];
  const samples=[];
  function add(p,stationId,id,label,kind,position,locator,note,extra) {
    const {name:place,row} = stations.find(s=>s.id===stationId);
    const {id:panelId,label:clock,unit} = panels[p];
    samples.push({id,travelerId:"randy",stationId,place,row,panelId,clock,unit,kind,label,
      order:samples.length+1,position,locator,note,evidence:p?"secondary":"primary",refs:[p?1:0],books:[title],...extra});
  }
  const call = "Novus Ordo Seclorum · call to Avi";
  add(0,"sf","depart","Departure","departure",1,call,"Randy names San Francisco as the start of the flight.");
  add(0,"gate","midway","Midway on screen","arrival",2,call,"Randy has arrived in Tokyo. He recalls Midway on the flight display. The island was a feature of the map.");
  add(0,"gate","gate","Manila gate","stop",3,call,"Randy stands at the departure gate for Manila. The call leaves him in Tokyo.");
  add(1,"kin","kinakuta","Departure","departure",1,"83 · Bust","The guide now gives a different starting point for a flight to Manila.",{breakBefore:true,breakLabel:"Later flight"});
  add(1,"manila","customs","Customs","arrival",2,"83 · Bust","Amy waits at the airport. Randy is detained at customs.");
  add(1,"cell","root","Next door","stop",3,"87 · Wisdom","In custody Randy finds Enoch Root in the next cell.");
  add(2,"cell","week","Still unread","dwell",0,"91 · Arethusa","The guide counts a week in the cell without success. More weeks of work follow. The bar covers that first interval alone.",{end:1});
  add(3,"cell","result","He reads it","stop",1,"91 · Arethusa","Randy finally reads the position of Golgotha while still in detention.");
  add(3,"tokyo","hotel","Hotel lobby","arrival",2,"93 · Akihabara","Deported from the Philippines, Randy works in the lobby of a Tokyo hotel.");
  add(3,"tokyo","dinner","Two slips","stop",3,"96 · Goto-Sama","Randy meets Goto Dengo with a location already in hand. They compare what each knows. The precise division of coordinates is unclear.");
  add(4,"boat","boat","Salvage","stop",1,"98 · Return","A message to Amy precedes Randy’s return carrying submarine gold.",{breakBefore:true,breakLabel:"New scene"});
  add(4,"beach","land","Unload","arrival",2,"98 · Return","The submarine cargo comes ashore at Tom Howard’s compound.");
  add(4,"church","out","Outward","stop",3,"98 · Return","Randy passes through the church compound on his way toward Golgotha.");
  add(4,"river","wound","Wound","stop",4,"100 · Cayuse","Near the river Amy is wounded. The party has yet to reach the gold.");
  add(4,"church","back","Retreat","arrival",5,"103 · Liquidity","The party falls back to the mission. Only later does molten gold flow out of Golgotha.",{uncertain:true});
  for(const station of stations){
    station.note = ({
      gate:"Novus Ordo Seclorum. Randy remembers Midway on a flight display. He speaks from Tokyo even at the gate marked Manila.",
      cell:"Wisdom and Arethusa. Root occupies the next cell. The guide counts a week without success before the longer period of study that gives Randy the position."
    })[station.id] ?? samples.filter(s=>s.stationId===station.id).map(s=>s.locator+" · "+s.note).join(" ");
  }
  const name="Two arrivals in Tokyo";
  return {
    name,sources:urls,
    note:"At the airport Randy can name an island because he has seen it on a screen. In a Tokyo restaurant much later he can name a hiding place because he has read the messages in his cell. Follow the gap between those two visits.",
    geography:{chart:"diagram",archetype:"itinerary",kicker:"Neal Stephenson · Cryptonomicon",
      subtitle:"From a flight display to Golgotha",edition:"Opening excerpt and chapter guides",
      spec:{title:name,work:title,edition:"1999",ordinate:"stop-sequence",stations,panels,samples,
        colophon:"A week without success is only part of Randy’s time in custody.",
        notes:["The Manila gate is in Tokyo. Chapter 83 opens a different flight.","Chapter 91 gives a week of work without a solution. More weeks follow."],
        travelers:[{id:"randy",name:"Randy Waterhouse",note:"Randy returns to Japan with a position to check."}]}},
    books:books("The preview gives the airport call. SuperSummary supplies chapters 83–103. Only one interval of the detention has a measured length here. Other steps mark scenes.",[],urls)
  };
}
write("-itinerary",itinerary);
