// node tools/generators/anathem.js [data/anathem[-timeline|-witness]]
// The opening is a continuous walk. The last three accounts have no common itinerary.
const path = require("node:path");
const fs = require("node:fs");
const K = require("../kit/shapes");
const F = require("../kit/figures");
const { writeSheet, writeJSON, weigh } = require("../kit/write");
const common = { title: "Anathem", author: "Neal Stephenson", companion: "anathem",
  category: "Science fiction", preview: [0, 0, 1400, 960] };
const [extract, edition, pirtle, nelson, settlement] = require("../../data/plates/speculative.json").anathem.sources.map(s => s[1]);
const harper = page => "https://g-ecx.images-amazon.com/images/G/01/books/harper-gms/Stephenson_ANTATHEM_AmazonExcerpt.pdf#page=" + page;
const claim = (refs, locator, note) => ({ books: [common.title], refs, locator, note });
const volume = (sources, limits, routes = []) => [{ title: common.title, sources, limits, routes }];
const opening = [2, 5, 7, 8, 10].map(harper);
const sharedLimits = "Nelson traces the keypad and capture. Pirtle reads a reset into the nightmares. The hospital report is a disputed reconstruction, with its place in Advent or Requiem still open.";

function chronology() {
  const sources = [...opening, extract, edition, pirtle, nelson, settlement];
  const scenes = [
    // Story position is ordinal. The two recollections run backwards.
    ["question", "Orolo asks Flec", 3, "New Library", [0,5], "Provener · Harper p. 2, rafter", "The repair admits Flec before Apert. Orolo asks the questions and Erasmas has the blank page."],
    ["word", "A new verb", 3, "New Library", [0], "Provener · Harper pp. 2–3, speely", "Erasmas tries to explain Flec’s verb while he writes it down."],
    ["younger", "Erasmas arrives", 2, "Ten years earlier", [0,5], "Provener · Harper p. 3, vocabulary", "Orolo dates the expression Erasmas knows by the year the boy entered the math."],
    ["older", "Orolo arrives", 1, "Almost thirty years earlier", [0,5], "Provener · Harper p. 3, Farspark", "Orolo knew an older name for moving pictures when he came inside. His own arrival comes second in the telling."],
    ["watch", "Flec checks the time", 3, "New Library", [1], "Provener · Harper p. 5, window", "Flec has switched off communications. His jeejah still tells time, and the great Clock is in plain sight."],
    ["chime", "Provener sounds", 4, "At the interview", [1], "Provener · Harper pp. 5–6, chime", "Erasmas has to wind the Clock. Before he can go, Flec asks to film the ceremony."],
    ["arch", "Stone arch", 5, "Scriptorium", [2], "Provener · Harper p. 7, Scriptorium", "Erasmas passes the copyists. The smell of ink seems to have sunk into the room."],
    ["floor", "Smooth stone", 6, "Old Library", [2], "Provener · Harper p. 7, smaller doorway", "Erasmas compares the two floors underfoot. The difference of 2,300 years gives neither an absolute date."],
    ["dial", "Ten minutes left", 7, "Cloister garden", [3], "Provener · Harper p. 8, south dial", "Only when he steps onto the grass does Erasmas read the countdown on the Clock."],
    ["plant", "Lio and the ants", 7, "Under the apple tree", [3,4], "Provener · Harper pp. 8–11, slashberry", "Erasmas challenges Lio about the plant. By the time they discuss the two colours of ants only eight minutes remain."],
    ["outside", "Cord’s workshop", 8, "Apert", [6], "Part 2 · Apert, extramuros", "The gate opens. Erasmas visits his sibling Cord at the workshop outside."],
    ["blocked", "Starhenge closed", 8, "Apert", [6], "Part 2 · Apert, observation site", "The closure cuts Orolo off from his observing post."],
    ["insert", "Clesthyra’s Eye", 9, "Eliger", [6], "Part 3 · Paphlagon’s summons", "Erasmas finds the northward telescope empty. He puts his own tablet in a different instrument, Clesthyra’s Eye."],
    ["exclude", "The tablet returns", 10, "Anathem", [6], "Part 4 · Orolo’s expulsion", "As Orolo goes out, Erasmas recovers the tablet he placed in the Eye."],
    ["sighting", "Ala and Erasmas", 11, "Voco", [6], "Part 5 · the camera obscura", "Ala and Erasmas see signs of the craft together. Sammann shows an image later."],
    ["summon", "The summons", 11, "Voco", [6], "Part 5 · call to the avout", "Jad is among those called out, despite the separation of the communities."],
    ["detour", "Search for Orolo", 12, "Peregrin", [6], "Part 6 · the detour", "Cord and Sammann meet the party. Erasmas turns aside from the direct road to Tredegarh."],
    ["image", "Sammann’s image", 12, "Peregrin", [6], "Part 6 · the icosahedron on the detour", "Sammann shows the geometric form of the ship. The gap before this display leaves the origin of any earlier recording uncertain."],
    ["cross", "Apart at the pole", 13, "Feral", [6], "Part 7 · polar crossing", "Erasmas takes the polar route separately from Cord and Sammann."],
    ["teacher", "Orolo stays behind", 14, "Orithena", [6], "Part 8 · reunion and evacuation", "Erasmas finds his teacher on Ecba. Orolo gets the dead visitor onto the last craft and stays at the excavation."],
    ["convox", "Across a barrier", 15, "Inbrase", [6], "Part 9 · arrival at Tredegarh", "Erasmas can talk to his friends at Tredegarh through a barrier."],
    ["narratives", "Jad on narratives", 16, "Messal", [6], "Part 10 · first dinner discussion", "Jad discusses narratives before the voyage puts Erasmas in several of them."],
    ["worlds", "Four worlds", 16, "Convox", [6], "Convox · origins of the Geometers", "Urnud, Tro, Laterre and Fthos describe the origins of the people aboard. They tell us little about which encounter Erasmas remembers."],
    ["prepare", "Cell 317", 17, "Departure", [6,7], "Part 11 · Advent, training and launch", "Erasmas and Jad prepare for the mission. What happens to Jad at launch depends on the account."],
    ["command", "At the keypad", 18, "One account", [8], "Nelson, p. 1048 · Anathem, p. 825", "Jad tries a four-digit code. Nelson follows one branch past the door to a fatal encounter with soldiers."],
    ["parley", "In custody", 18, "Another account", [8,7], "Nelson, p. 1048 · Pirtle, note 30", "In another branch soldiers take both men to the ship’s leaders. Pirtle describes a meeting with the invading commander."],
    ["awake", "Ship’s hospital", 18, "Hospital account", [6], "Voyage · reconstructed hospital account", "Erasmas wakes on the ship. Here he learns of a death that would rule out both encounters with Jad."],
    ["death", "Death at launch?", 17, "Departure as reported", [6], "Hospital · disputed report about launch", "The report puts Jad’s death back at departure. Its timing needs checking against the novel."],
    ["rites", "Rites for both sides", 19, "After the crisis", [6], "Part 12 · Requiem, diplomatic summit", "The two sides commemorate their dead as talks begin. The exact site remains open."],
    ["settle", "For Saunt Orolo", 20, "Reconstitution", [9], "Reconstitution · Pirtle, p. 43", "Erasmas and his friends begin a new community dedicated to Orolo and open to the outside."],
  ];
  const phases = [
    ["library", "Provener", 1, 10, "#815027"],
    ["eye", "Apert to Voco", 11, 16, "#166a67"],
    ["search", "The search and Convox", 17, 23, "#375d86"],
    ["ship", "Launch and after", 24, 30, "#9c383b"],
  ];
  const eras = phases.map(([id,label,a,b]) => ({id,label,segment:id,t0:a-.5,t1:b+.5,kind:"era"}));
  const tracks = phases.map(([id,label,,,tint]) => ({id,label,tint,kind:"thread"}));
  const events = scenes.map(([id,name,t,date,refs,locator,note],i) => {
    const order = i+1, track = eras.find(e => e.t1 > order).id;
    const disputed = ["command","parley","awake","death"].includes(id);
    const inferred = refs.every(ref => sources[ref] === edition);
    return {id,name,t,date,order,orderSegment:track,segment:"story",track,...claim(refs,locator,note),
      ...(disputed ? {certainty:"disputed"} : inferred && {certainty:"inferred"}),
      ...([3,4,28].includes(order) && {narrativeRole:"flashback"}),
      ...(![2,5,7,11,15,16,21,23,29].includes(order) && {major:true})};
  });
  const note = "Read across as Erasmas tells it and up as events happen. Orolo dates Erasmas’s arrival before recalling his own earlier one. At the far end three incompatible accounts share a height. Only the news in the ship’s hospital takes us back to launch.";
  const warp = {
    mode:"narrative",storyLabel:"Later scenes above",
    readingScale:{unit:"reading order",segments:eras.map(({id,t0,t1})=>({id,t0,t1,weight:t1-t0,mode:"linear"}))},
    storyScale:{unit:"story order",segments:[{id:"story",t0:.5,t1:20.5,weight:1,mode:"linear"}]},
    storyTicks:[[1,"Orolo arrives"],[3,"Interview"],[5,"Scriptorium"],[7,"Garden"],[9,"The Eye"],
      [11,"Voco"],[13,"Pole"],[15,"Tredegarh"],[17,"Launch"],[18,"Ship"],[20,"New concent"]]
      .map(([t,label])=>({t,label,segment:"story",major:true})),
  };
  const axis = {label:"The order of the telling",ticks:eras.map(({id,label,t0,t1})=>({t:(t0+t1)/2,segment:id,label,major:true}))};
  const links = [{from:"awake",to:"prepare",kind:"retrograde",label:"Launch",certainty:"disputed",
    ...claim([6],"Ship’s hospital · disputed report of the launch","The news reaches Erasmas in hospital. The death it describes belongs at launch.")}];
  const refs = sources.map((_,i)=>i);
  const limits = "Harper’s excerpt fixes the opening walk. Later scenes keyed to the table of contents alone are reconstructions. " + sharedLimits;
  const annotations = [
    {at:[190,355],width:316,title:"Two memories in one answer",text:"Flec’s new word prompts Orolo to date two older ones. He works backwards from Erasmas’s arrival ten years ago to his own almost thirty years ago."},
    {at:[190,491],width:275,title:"Two ways to tell time",text:"Erasmas hears the chime in the library. He sees the minutes left only after he crosses into the garden."},
    {at:[544,240],width:226,title:"Which instrument?",text:"The telescope facing north is empty. Erasmas recovers his own tablet from Clesthyra’s Eye. The trail to any earlier recording is lost."},
    {at:[829,661],width:223,title:"At Orithena",text:"The teacher, the student and the dead visitor part company. Orolo stays, Erasmas reaches Tredegarh and the last craft takes her body."},
    {at:[1099,439],width:236,title:"One launch, three accounts",text:"Two put Jad beside Erasmas. The third gives Erasmas a hospital bed and terrible news. The dip marks when Jad is said to have died."},
  ];
  return {...common,id:"anathem-timeline",name:"When Erasmas looks back",note,sources,
    books:volume(sources,limits,[{name:"Erasmas’s telling",stops:events.map(e=>e.name),refs,note}]),
    places:{regions:Object.fromEntries(eras.map(({label,t0,t1})=>[label,[160+(t0-.5)*40,70,(t1-t0)*40,800]]))},
    geography:{chart:"timeline",archetype:"warp",cartouche:[290,36],calendar:"From Provener to Reconstitution",
      warp,axis,eras,tracks,events,links,annotations,chronology:{
        basis:"The chime precedes the stone arch. The south dial follows the older floor. The reconstruction puts the sighting with Ala before the detour and Sammann’s display during it.",
        uncertainty:"Each step gives relative order. A shared height can hold several moments or rival versions. " + sharedLimits,
        travel:"The last downward turn belongs to the hospital report. Erasmas stays aboard.",refs,
      }}};
}

function build(target) {
  const builders = {"anathem":walk,"anathem-timeline":chronology,"anathem-witness":witness};
  for (const [id,make] of Object.entries(builders)) {
    if (target && path.basename(target) !== id) continue;
    const dir = target || path.join(__dirname,"../../data",id), sheet = make();
    const {spec} = writeSheet(dir,sheet);
    if (sheet.anchors) {
      const map = JSON.parse(fs.readFileSync(spec,"utf8"));
      writeJSON(spec,{...map,anchors:sheet.anchors});
      for (const [key,place] of Object.entries(sheet.places.settlements)) place.at = key;
      writeJSON(path.join(dir,"places.json"),sheet.places);
    }
    const {bytes,limit} = weigh(spec);
    console.log(id,bytes,limit);
    if (bytes >= limit) throw Error(id+" exceeds plate budget");
  }
}
if (require.main === module) build(process.argv[2]);


// At Orithena the accounts can be drawn as three separate fates. The three
// paths out of launch, by contrast, are alternatives about the same man.
function witness() {
  const sources = [edition,pirtle,nelson], spec = [];
  const put = (mark,attrs) => spec.push({mark,...attrs});
  const text = (x,y,text,size,style="label",tint="ink") => put("text",{at:[x,y],text,size,style,tint});
  const rule = (points,weight=1,line="solid",tint="ink") => put("rule",{points,weight,tint,line});
  const card = (info,x,y,w,h,title,text,tint="ink",shape="plain",size=24) =>
    put("card",{...info,box:[x-w/2,y-h/2,w,h],title,text,tint,shape,size});
  const link = (info,from,to,tint,more) => put("link",{...info,from,to,tint,arrow:"end",weight:2,...more});
  const scene = (refs,locator) => (id,name,note) => ({id,name,...claim(refs,locator,note)});
  const reunion = scene([0],"Part 8 · Orithena, reconstructed evacuation");
  const departure = scene([0,1],"Part 11 · Advent, Cell 317");
  const command = scene([2],"Nelson, p. 1048 · Anathem, p. 825");
  const parley = scene([2,1],"Nelson, p. 1048 · Pirtle, note 30");
  const hospital = scene([0],"Ship’s hospital · disputed reconstruction");

  // Three people, one evacuation. The short bar after Orolo closes his path.
  text(584,68,"Orithena",22,"heading");
  text(584,101,"One evacuation",23,"caption");
  text(584,134,"Three fates",23,"caption");
  const fates = [
    ["teacher","Orolo","Stays on Ecba","Orolo gives up his chance of escape. His path ends at the excavation."],
    ["visitor","The visitor","Leaves on the last craft","The visitor is already dead when the hatch opens. Orolo carries her body onto the last evacuation craft."],
    ["student","Erasmas","Reaches Tredegarh","Erasmas survives the eruption and reaches the Convox. His seat on the evacuation flight is uncertain."],
  ];
  for (const [i,[id,name,text,note]] of fates.entries()) {
    const y = 56+i*62;
    const source = i===2 ? scene([0],"Parts 8–9 · reconstructed journey to Tredegarh") : reunion;
    card(source(id,name,note),814,y,160,46,name,undefined,"ink","plain",22);
    card({id:id+"-fate"},1206,y,288,46,text,undefined,"ink","plain",22);
    link(source(id+"-end",name+" at Orithena",["Orolo’s line ends here. The craft takes the visitor instead.","The last craft carries the dead woman away from Ecba.","When the next part begins, Erasmas has reached Tredegarh. The crossing remains open."][i]),id,id+"-fate","ink",
      {line:i===2?"dotted":"solid",arrow:i?"end":"none",weight:1.5});
    if (!i) rule([[1058,y-10],[1058,y+10]],3);
  }
  rule([[50,225],[1350,225]],1.4);
  text(305,276,"Daban Urnud",22,"heading");
  text(950,276,"Three accounts of one man",22,"heading","red");

  // A vertex-on orthographic view of the icosahedron, split into the five
  // foremost faces and five foreshortened faces around them.
  const x = 298, y = 532, radius = 175;
  [201,209].forEach(r=>put("shape",{points:K.arc(x,y,r,r,0,360,80).map(p=>p.map(K.round)),weight:1.2,tint:"teal"}));
  const vertices = K.turned(K.ring(x,y,radius,radius,10),-90,x,y).map(p=>p.map(K.round));
  for (let i=0; i<10; i+=2) {
    const a = vertices[i], b = vertices[i+1], c = vertices[(i+2)%10];
    put("shape",{points:[a,b,c,a],fill:"gold",tint:"ink",weight:1.6});
    put("shape",{points:[a,[x,y],c],fill:["teal","blue","teal","blue","green"][i/2],tint:"ink",weight:1.8});
    rule([[x,y],b],.9,"dotted","ink");
  }
  put("dot",{at:[x,y],r:7,tint:"teal",...scene([0],"Part 6 · reconstruction of the projected image")("hedron","The icosahedron",
    "Sammann’s image gives the ship its many triangular faces. The coloured facets distinguish faces in this view. They give no position for any room.")});
  text(x,792,"Sammann shows the ship.",25,"caption");
  text(x,830,"Who can place Jad inside?",25,"caption");
  card(departure("launch","Cell 317 at launch","Both men prepare for the mission. The accounts separate over what happens to Jad at departure."),
    634,y,190,90,"Launch","Cell 317","gold","round",29);
  const accounts = [
    [command,"command",358,"At the keypad","Jad tries a code","Beyond the door","Soldiers kill both men","Nelson quotes Erasmas wondering how many versions of Jad could try the lock. In this branch both men die."],
    [parley,"parley",y,"In custody","Soldiers take both men","A fellow captive","Jad joins the talks","The soldiers deliver their captives to a leader willing to negotiate. This account also puts Jad beside Erasmas."],
    [hospital,"hospital",706,"Ship’s hospital","Erasmas hears a report","News of Jad","Death at launch?","Erasmas wakes aboard ship and hears that Jad died during launch. The other encounters would then be impossible."],
  ];
  for (const [s,id,cy,where,who,title,caption,note] of accounts) {
    const tint = id==="hospital" ? "red":"teal";
    card(s(id,where,note),940,cy,246,104,where,who,tint,"page",25);
    card({id:id+"-jad"},1240,cy,229,104,title,caption,tint,"plain",25);
    link(s("to-"+id,"Launch and "+where.toLowerCase(),id==="hospital"?"This telling puts Erasmas on the ship without Jad.":"In this account both men survive launch and board the ship."),"launch",id,tint,
      {line:"dashed",weight:2.3,...(cy!==y && {bend:"arc",via:[[758,cy]]})});
    link(s("jad-"+id,"Jad in the "+(id==="parley"?"captive":id)+" account",caption+"."),id,id+"-jad",tint,{weight:2.3});
  }
  card(hospital("death","The reported death","Only the report in hospital puts Jad’s death here, in a launch accident on the way from Arbre."),
    634,858,232,80,"Back at launch","The reported accident","red","box",25);
  rule([[634,585],[634,803]],1.5,"dotted","red");
  link(hospital("report","News about departure","The words reach Erasmas in hospital. The event they describe precedes either encounter aboard ship."),
    "hospital","death","red",{bend:"arc",via:[[897,838]],weight:4.5});
  card(scene([1],"Pirtle, SFRA Review · p. 50, note 30")("dreams","The surviving nightmares",
    "One critical reading takes the nightmares as traces of a reset. They give the lost encounters consequences without settling Jad’s itinerary."),
    1186,859,310,90,"Nightmares linger","One reading suggests a reset","ink","plain",24);
  return {...common,id:"anathem-witness",name:"Was Jad aboard?",sources,
    note:"The reconstruction at Orithena gives each person a separate line. The dotted line skips to Erasmas’s next appearance. At launch the three broken lines tell rival stories about Jad. Only the hospital account points back. The ship’s shape comes from Sammann’s display. The colours and angle are imagined.",
    books:volume(sources,"The evacuation and the display are reconstructions keyed to parts 8 and 6. " + sharedLimits),
    geography:{chart:"diagram",archetype:"board",cartouche:[234,113],subtitle:"What Erasmas sees and hears",spec}};
}

// Open the three rooms along a single floor. The face of the Clock is a
// magnified detail shared by two sightlines, never a fifth stop on the walk.
function walk() {
  const floor = 642, scale = 5, x = 785, y = 195;
  const {shape,line,box,ring,times,arc} = K;
  const ochre = "#c39958", copper = "#9e5440", slate = "#486568", paper = "#f1e4c7";
  const rect = (x,y,w,h,tint,kind="interior",hatch) => shape(box(x,y,w,h),kind,tint,hatch);
  const disk = (r,tint,kind="metal") => shape(ring(x,y,r,r,80),kind,tint);
  const sector = (r0,r1,a,b,tint) => shape([...arc(x,y,r0,r0,a,b,18),...arc(x,y,r1,r1,b,a,18)],"metal",tint);
  const dial = [
    disk(163,slate),disk(156,ochre),disk(151,paper),disk(123,slate),disk(117,paper),
    // A countdown ring, with the final ten minutes picked out. No hour is supplied.
    sector(124,150,-150,-90,copper),
    line(arc(x,y,136,136,-150,-90,24),3.2),
    times(60,i=>line(K.turned([[x,y-150],[x,y-(i%5?142:125)]],6*i,x,y),i%5?1:2.8)),
    times(12,i=>shape(K.turned([[x,y-117],[x-4,y-108],[x,y-100],[x+4,y-108]],30*i,x,y),"metal",ochre)),
    disk(94,"#dfd0a3","interior"),disk(90,"#f7eccf","interior"),
    line([[x-48,y],[x+48,y]],1),
  ];
  const pillars = (left,w,top) => [
    rect(left,top,w,floor-top,"#d1b995","masonry","brick"),
    rect(left+10,top+12,w-20,floor-top-12,"#e6d9ba","cutaway"),
  ];
  const beam = (points,width=10) => shape(K.ribbon(points,width),"roof","#815936");
  const rooms = [
    pillars(45,407,315),pillars(441,257,426),pillars(686,234,405),
    K.roof(45,315,407,99,{style:"gable",tint:copper}),
    K.roof(441,426,257,54,{style:"hip",tint:slate}),
    K.roof(686,405,234,41,{style:"hip",tint:copper}),
    beam([[55,393],[142,327]]),beam([[442,393],[355,327]]),
    beam([[55,330],[442,330]],15),beam([[245,328],[245,251]],12),
    // The frame of the window sits above the interview.
    K.arch(158,346,178,166,{style:"vault",tint:slate}),
    K.window(166,355,162,149,{style:"vault",tint:"#b7cdd1"}),
    [527,603,795].map(cx=>K.window(cx-26,449,52,84,{style:"round",tint:"#c0d9da"})),
    K.arcade(916,497,157,145,3,{open:"#c2d5ce",tint:"#ddcaa4"}),
    K.roof(916,497,157,41,{style:"hip",tint:slate}),
    times(4,i=>K.column(918+i*51,511,12,floor-511)),
    [[446,81,153],[692,45,101],[908,37,104]].map(([cx,w,h],i)=>[
      K.arch(cx-w/2-8,floor-h-10,w+16,h+10,{tint:"#baa684",kind:"masonry"}),
      K.arch(cx-w/2,floor-h,w,h,{style:i?"flat":"round",tint:"#897e68"}),
    ]),
    F.shelf(109,floor,{w:18,h:39,rows:5,scale}),
    F.shelf(798,floor,{w:24,h:27,rows:4,scale}),
    // Different stone courses at the foot of each library.
    rect(45,floor,647,18,"#b1906b","foundation","brick"),
    rect(692,floor,378,18,"#d1cab0","foundation"),
    times(9,i=>line([[695+i*42,floor],[695+i*42,floor+18]],.7)),
    rect(1070,floor,292,18,"#a3ad71","interior"),
  ];
  const figure = (cx,pose,tint,opt={}) => F.person(cx,floor,{scale,dress:"robe",pose,tint,...opt});
  const leaf = (cx,cy) => shape([[cx-14,cy-3],[cx+15,cy-6],[cx+18,cy-1],[cx-13,cy+2]],"interior",paper);
  const people = [
    figure(172,"hold",copper,{dress:"coat"}),rect(186,floor-64,8,13,"#51443b","metal"),
    figure(254,"point",slate,{flip:true}),leaf(249,floor-42),
    shape(ring(374,floor-10,11),"metal",ochre),figure(374,"sit","#735460",{flip:true}),
    F.table(317,floor,{scale,w:14}),leaf(314,floor-46),
    line([[343,floor-52],[330,floor-39]],1.4),
    [519,554,623].map((cx,i)=>figure(cx,"bow",i===1?slate:"#995941",{flip:i===2})),
    F.table(566,floor,{scale,w:34}),[514,580,618].map(cx=>leaf(cx,floor-46)),
  ];
  const garden = [
    F.tree(1264,floor,{scale:4.6,seed:2,tint:"#78935c"}),
    [[1101,14],[1180,8],[1313,11]].map(([cx,h],i)=>F.tree(cx,floor,{kind:"bush",scale:3,h,seed:i+1})),
    shape(ring(1233,floor-7,8),"metal",ochre),
    figure(1233,"crouch","#836248",{flip:true}),figure(1139,"walk","#735460",{hat:"hood"}),
    line(K.smooth([[1173,637],[1185,608],[1192,602],[1204,617]],3),1.6),
  ];
  const sights = [
    line([[249,438],[x-151,y+63]],3.3,"cable"),
    line([[1142,floor-76],[x+115,y+116]],3.3,"cable"),
  ];
  const anchors = {"New Library":[242,661],"Scriptorium":[564,661],"Old Library":[798,661],
    "Cloister gallery":[993,661],"Cloister garden":[1192,661]};
  const stops = Object.keys(anchors);
  const thresholds = [446,692,908,1070];
  const trail = times(49,i=>{
    const a = 245+i*19.5, b = 683+(i%2?3:-3);
    return [shape(ring(a,b,3,2.2,8),"roof",copper),shape(ring(a+5,b,3,2.8,8),"roof",copper)];
  });
  // The inset is a question about the disturbed soil. Tints are illustrative.
  const ant = (x,y,turn,tint) => K.place(K.group(
    [-1,1].map(s=>[-1,0,1].map(i=>line([[0,0],[i*5,s*5],[i*11,s*9]],1.1))),
    [-1,1].map(s=>line([[7,0],[11,s*2],[13,s*6]],.9)),
    [-7,0,6].map((cx,i)=>shape(ring(cx,0,i?3:5,i?3:4,10),"interior",tint)),
    tint===copper && [-9,-7,-5].map(cx=>line([[cx,-3],[cx,3]],1.1)),
  ),x,y,{turn,scale:1.4});
  const base = [
    line([[49,744],[1351,744]],1.2),
    // A fallen cane, with the two colours Lio distinguishes in the dirt.
    line(K.smooth([[896,896],[990,890],[1041,870],[1126,887],[1177,875]],8),2.3),
    times(5,i=>line([[913,894],[893,888+i*3],[863,871+11*i]],1.2)),
    [0,1,2].map(i=>shape([[1148,881],[1157+12*i,863+i*6],[1168+i*10,852+i*10],[1159+i*13,872+i*6]],"interior","#648058")),
    [[919,849,25],[983,822,9],[1044,834,110],[1092,804,-12],[1074,900,145]].map(p=>ant(...p,copper)),
    [[1190,823,193],[1122,848,-159],[1087,833,221],[1207,897,123],[1258,848,178]].map(p=>ant(...p,slate)),
    // A stone joint enlarged under the relative ages of the floors.
    rect(77,861,283,23,"#ae8a69","foundation","brick"),
    rect(360,861,336,23,"#d8c9ac","foundation"),
    times(8,i=>line([[360+i*42,861],[360+i*42,884]],.8)),
    line([[360,848],[360,892]],2),
  ];
  const title = (x,y,size=19,kind="chamber")=>({at:[x,y],size,kind});
  const titles = {
    "The Clock rises 500 feet":title(1162,126,23),
    "Flec checks his jeejah instead.":title(1162,163,18,"warning"),
    "South dial":title(x,y-24,19),"Ten minutes left":title(x,y+27,18,"warning"),
    "Flec":title(174,535,16),"Orolo":title(254,535,16),"Erasmas":title(357,535,16),
    "From the library window":{...title(532,277,17),angle:-25},
    "The Clock from the garden":{...title(1061,409,17),angle:46},
    "The copyists":title(562,552,16),"Lio":title(1222,551,16),
    "What his feet can read":title(385,785,23),
    "The older stone has worn smooth.":title(385,824,18,"warning"),
    "New Library floor":title(218,911,16),"2,300 years older":title(527,911,16),
    "Do the ants have a plan?":title(1080,773,21),
    "Two colours in the disturbed soil":title(1080,930,15,"warning"),
  };
  const sources = [...opening,harper(11)];
  const visit = (id,index,label,refs,pages,note,links) => ({id,place:stops[index],label,refs,note,
    locator:"Part 1 · Provener, Harper excerpt pp. "+pages,
    ...(links && {links:links.map(([label,target])=>({label,hash:"#anathem-"+target}))})});
  const visits = [
    visit("walk/flec",0,"Flec before Apert",[0,1],"2–6","A rotten rafter is out of reach. Flec gets special permission to come in for the repair. Communications on his jeejah are off, though he still checks the time. Erasmas writes for Orolo until the chime.",
      [["The chime","timeline?event=chime"]]),
    visit("walk/arch",1,"The stone arch",[2],"7–8","On the way to wind the Clock, Erasmas passes through an arch into a room steeped in the smell of ink. An old fraa and two fids are copying books."),
    visit("walk/floor",2,"The smaller door",[2],"7–8","The smoothness under his feet tells Erasmas where he is. This floor is 2,300 years older than the one in the New Library.",
      [["The floor changes","timeline?event=floor"]]),
    visit("walk/gallery",3,"Under the roof",[2],"7–8","The Old Library opens onto a gallery around a rectangular garden. Columns stand between Erasmas and the open air."),
    visit("walk/dial",4,"Lio under the tree",[3,4,5],"8–11","Erasmas reads ten minutes left on the south dial. Under the apple tree Lio blames his weeding for a clash between ants of two colours. He wonders if they can coordinate an attack. Erasmas doubts it is a battle at all.",
      [["The countdown","timeline?event=dial"],["The claim about Jad","witness?item=hospital"]]),
  ];
  const note = "Follow the footprints from the interview to the garden. Dashes show where the Clock is visible. Erasmas gives the Clock’s height as five hundred feet. The rooms unfold along one line, with Erasmas shown first as scribe and again in the open. The dial, floor joint and ants are enlarged. Dimensions, dial design, colours and the arrangement of the ants are imagined. Hatching distinguishes one colour of ant.";
  return {...common,id:"anathem",name:"Before the gates open",anchors,sources,note,
    geography:{chart:"elevation",horizon:958,cartouche:[224,109],scale:{label:"Provener · a walk through Saunt Edhar"}},
    scene:K.group(rooms,people,garden,dial,sights,trail,base),
    places:{titles,settlements:Object.fromEntries(stops.map(n=>[n,{at:anchors[n],offset:[0,56],major:true,kind:"illustrated"}])),
      details:{"Rafter under repair":{at:[224,327],offset:[0,-23],minZoom:1.7},"The jeejah":{at:[190,582],offset:[12,0],minZoom:2.4},
        "Slashberry":{at:[1193,605],offset:[0,-23],minZoom:2}},
      regions:{"Interview":[36,198,437,536],"Copyists and libraries":[40,261,895,492],"The south dial":[574,22,428,358],"Under the apple tree":[842,416,526,526]}},
    passages:stops.slice(1).map((to,i)=>({from:stops[i],to,mode:"land",directed:true,via:[[thresholds[i],floor+10]]})),
    books:volume(sources,"Provener, Harper excerpt pp. 2–11. The dial gives minutes remaining. The walk supplies no distance. Lio distinguishes two colours of ants but gives neither species nor numbers.",
      [{name:"Erasmas",time:"Part 1 · Provener",note:"The chime cuts short the interview. Erasmas leaves Flec and Orolo and finds Lio on his way to wind the Clock.",
        refs:[0,1,2,3,4,5],stops,visits}])};
}
