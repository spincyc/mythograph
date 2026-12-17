// node tools/generators/anabasis.js [data/anabasis[-VIEW]]
// Locators count raw lines from the first line of Gutenberg 1170 (Dakyns,
// revision of 29 October 2024), including blank lines and editorial notes.
const assert = require("node:assert/strict");
const path = require("node:path");
const { readFileSync } = require("node:fs");
const { writeSheet, writeJSON } = require("../kit/write");
const { flat, shores } = require("../kit/map");
const { fitProjection } = require("../fit-projection");
const { group, box, shape, line, smooth, ring, times, place } = require("../kit/shapes");
const { person, sack, boat } = require("../kit/figures");
const { renderThumbSVG, plateLimit } = require("../build");
const { compile } = require("../data");
const plate = require("../../data/plates/history.json").anabasis;
const companion = "anabasis";
const title = "Anabasis";
const primary = plate.sources[0][1];
const common = { companion, title, author:"Xenophon", category:"Literary & historical", sources:[primary] };
const book = (limits, routes = [], sources = [primary]) => [{ title, limits, routes, sources }];
const cite = (locator, note) => ({ locator, note, refs:[0] });
const red = "#a3492b", blue = "#356676", ochre = "#c49242";

// Modern land for orientation. The two rival candidates are intentionally
// not vertices on any journey. Reproduce the geographic ring with
// node tools/kit/map.js ne_50m_land.geojson 29.4,39.75,40.8,42.8 0.01
// Natural Earth v5.1.2, ne_50m_land.geojson, exterior of the Asian mainland.
const shore = [
  [40.8,42.8],[40.8,39.75],[29.4,39.75],[29.4,40.69],[29.84,40.74],[29.85,40.76],[29.4,40.81],
  [29.4,41.22],[29.92,41.15],[30.34,41.2],[30.81,41.08],[31.25,41.11],[31.35,41.16],[31.46,41.32],
  [32.09,41.59],[32.31,41.73],[32.54,41.81],[32.95,41.89],[33.28,42],[33.38,42.02],[34.19,41.96],
  [34.75,41.96],[35.01,42.06],[35.15,42.03],[35.11,41.96],[35.12,41.89],[35.21,41.79],[35.3,41.73],
  [35.56,41.63],[35.92,41.71],[36.05,41.68],[36.18,41.43],[36.28,41.34],[36.41,41.27],[36.51,41.26],
  [36.59,41.33],[36.65,41.35],[36.78,41.36],[36.99,41.28],[37.07,41.18],[37.43,41.11],[37.77,41.08],
  [37.91,41],[38.38,40.92],[38.56,40.94],[38.85,41.02],[39.43,41.11],[39.81,40.98],[39.91,40.97],
  [40,40.98],[40.13,40.94],[40.27,40.96],[40.69,41.11],[40.8,41.18],
];

// One scale for the figures aboard and on foot. Only the three lengths
// on the right encode numbers. No one aboard can be matched to a soldier.
function departure() {
  const scale = 4.1;
  const ship = group(
    shape([[-5,-128],[0,-130],[4,-22],[-4,-22]],"roof","#75452c"),
    line([[-143,-49],[0,-125],[139,-41]],1.1),
    shape(smooth([[-65,-118],[67,-118],[59,-91],[68,-61],[0,-69],[-68,-61],[-75,-92]],11,true),"interior","#f7e3b5"),
    [-42,-21,0,21,42].map(x => line(smooth([[x,-117],[x-9,-93],[x,-68]]),0.9,"wall",1.3)),
    line([[-84,-118],[80,-118]],3),
    sack(-95,-19,{scale:3.3}), sack(-73,-19,{scale:3.1}),
    person(-32,-17,{scale,pose:"sit",dress:"robe",tint:blue,hat:"bun"}),
    person(-8,-21,{scale:2.65,pose:"sit",dress:"robe",tint:ochre}),
    person(35,-17,{scale,pose:"bow",dress:"cloak",tint:red}),
    person(88,-19,{scale,pose:"stand",dress:"robe",tint:blue,flip:true}),
    shape(smooth([[-151,-54],[-88,-36],[0,-31],[99,-38],[143,-66],[129,-23],[96,-1],[-103,0],[-131,-15]],10,true),"roof","#985035"),
    shape(smooth([[-141,-43],[-39,-23],[93,-28],[133,-46],[108,-15],[-103,-12]],10,true),"metal",ochre),
    times(9,i=>line([[-96+23*i,-23],[-77+23*i,9]],2.1)),
    shape(ring(-125,-36,7,5),"interior","#fff6d4"),shape(ring(-127,-36,2.5),"roof","#272631"),
    times(3,i=>line(smooth(times(19,j=>[-161+18*j+i*2,6+i*5+(j%2?2:-2)]),7),1,"canal")));
  const march = group(
    times(5,i=>{
      const x = -121+60*i;
      return group(person(x,0,{scale,pose:"walk",dress:"cloak",tint:i%2 ? blue : red,flip:true,hold:"spear",hat:"helmet"}),
        shape(ring(x+5,-38,20,22,24),"metal",ochre),shape(ring(x+5,-38,15,17,24),"interior",i%2 ? red : blue),
        shape(ring(x+5,-38,6),"metal",ochre));
    }), line([[-164,3],[-85,0],[9,2],[124,0],[160,4]],1.5));
  return group(place(ship,225,679),place(march,225,858),
    line([[625,529],[625,903]],1.3,"guide"),
    line([[621,526],[625,518],[629,526],[625,534],[621,526]],1.4),
    // Schematic fork. Neither track meets the bar at Cerasus.
    line([[593,725],[566,725],[546,677],[512,677]],2),
    line([[566,725],[546,803],[512,803]],2),
    shape(ring(566,725,5),"metal",red));
}

function comparison() {
  const left=718, unit=0.046;
  const bar=(y,from,n,kind,tint,hatch)=>shape(box(left+from*unit,y,n*unit,30),kind,tint,hatch);
  return group(bar(596,0,10400,"roof",blue,"diagonal"),bar(596,10400,2500,"metal",ochre,"cross"),
    bar(768,0,8600,"roof",red,"horizontal"),
    [[596,12900],[768,8600]].map(([y,n]) => [0,n].map(i =>
      line([[left+i*unit,y-6],[left+i*unit,y+36]],2.1))));
}

function coast() {
  const p = flat([0,0,1400,480],[29.45,39.85,40.75,42.76]);
  // The plate omits the disputed coordinates from its route. The Pleiades
  // control points (research/blueprints/anabasis.json, cartography.pins)
  // denote competing identifications only.
  const pins = [
    ["Trapezus",9,[0,37]], ["Cerasus east?",10,[0,-43],[39.319029,41.05814]],
    ["Cerasus west?",11,[0,46],[38.397931,40.919134]], ["Cotyora",12,[-27,23]],
    ["Harmene",13,[0,45]], ["Heraclea",15,[0,39]], ["Calpe",16,[0,41]],
  ];
  const anchors = {}, settlements = {}, sources=[primary];
  const controls = pins.map(([id,index,offset,alternate])=>{
    const [lon,lat]=alternate ?? plate.places.find(row=>row[3]===index+1).slice(4);
    sources.push(plate.sources[index][1]);
    const at=anchors[id]=p.at(lon,lat);
    settlements[id]={at,offset,major:true,kind:alternate?"landmark":"port"};
    return {id,lon,lat,at};
  });
  const fit=fitProjection({kind:"equirectangular",controls,barAtLatitude:41,scale:{distance:100,units:"km"}});
  assert.ok(fit.maxResidual<0.1 && !fit.inversions.length);
  sources.push("https://www.naturalearthdata.com/downloads/50m-physical-vectors/",
    "https://creativecommons.org/licenses/by/3.0/");
  const roads=[];
  const passages=[{from:"Trapezus",to:"Cotyora",directed:true,
    break:"V.III–V.V. The review falls between these towns. Neither proposed site of Cerasus can settle the route of the two parties."}];
  function sail(from,to,via) {
    passages.push({from,to,directed:true,mode:"sea",via});
    roads.push({kind:"sealane",minZoom:1,points:[anchors[from],...via,anchors[to]]});
  }
  sail("Cotyora","Harmene",[[1025,235],[973,186],[908,134],[837,101],[770,87],[719,94]]);
  sail("Harmene","Heraclea",[[654,91],[555,74],[490,81],[410,111],[324,166],[250,212]]);
  sail("Heraclea","Calpe",[[209,224],[151,217],[114,229]]);
  const stop = (id,place,label,locator,note,links) => ({
    id,place,label,...cite(locator,note),refs:[0,sources.indexOf(plate.sources[pins.find(pin=>pin[0]===place)[1]][1])],links,
  });
  const along = [
    stop("coast/split","Trapezus","Who gets aboard?","IV.VIII · L4843–4851 · V.III · L5172–5179",
      "The ships cannot take everyone. The sick, men over forty, boys and women embark with the spare baggage. The others take the road.",
      [{hash:"#anabasis-timeline?event=ship",label:"The two parties"}]),
    stop("coast/vote","Cotyora","Room for everyone","V.IV · L5284–5288 · V.V–VI · L5465–5486, 5662–5676",
      "Ship and road continue beyond Cerasus. At Cotyora the sick cannot get inside the walls. Xenophon sets a condition for the next voyage. The ships must take everyone."),
    stop("coast/harbour","Harmene","A harbour near Sinope","VI.I · L6274–6295",
      "Once they judge the vessels sufficient, the Greeks sail through a day and a night. Cheirisophus rejoins them at Harmene with a warship."),
    stop("coast/three","Heraclea","Three divisions","VI.II · L6415–6424, 6520–6539",
      "After a two-day voyage, the army splits three ways. Follow only the Arcadians on the next leg. Cheirisophus takes the road and Xenophon combines sea and land."),
    stop("coast/arcadians","Calpe","An early landing","VI.II · L6530–6539 · VI.IV · L6694–6707",
      "The Arcadians take ships from Heraclea and land at Calpe. Their arrival belongs to one division. The account describes the haven later."),
  ];
  const scenes = [
    ["muster","Before battle",[1005,611],"Two kinds of infantry","I.VII · L1006–1022",
      "Add the 10,400 heavy infantry to the 2,500 peltasts to get 12,900 Greeks. The other troops with Cyrus and the king’s forces stand outside this sum."],
    ["ship","By ship",[225,637],"Who has a berth?","V.III · L5172–5179",
      "The sick, men over forty, boys and women go aboard under the two eldest generals. A man over forty might also be ill. The categories overlap and have no separate totals."],
    ["foot","By road",[225,821],"The rest walk","V.III · L5178–5182",
      "The road is ready. Those on foot arrive on the third day. The account gives neither their number nor an arrival time for the ships."],
    ["review","At Cerasus",[900,783],"8,600 under arms","V.III · L5180–5185",
      "Xenophon counts troops under arms during a ten-day halt. Some passengers may be among them. We cannot recover a passenger total or a death toll from the two reviews.",
      [{hash:"#anabasis-timeline?event=review",label:"The count in sequence"},
       {hash:"#anabasis-itinerary?item=halt",label:"The ten-day halt"}]],
  ].map(([id,place,labelAt,label,locator,note,links],i)=>{
    anchors[id]=labelAt;
    settlements[place]={at:labelAt,kind:"illustrated",major:true,offset:[[0,-55],[225,-55],[225,-49],[0,-40]][i]};
    return {id:"reading/"+id,place,label,...cite(locator,note),links};
  });
  [
    "I.VII to V.III. The battle and the inland retreat intervene before the embarkation.",
    "V.III. These two departures belong to the same decision. Nobody changes routes here.",
    "V.III. The review counts by arms. It gives no separate totals by mode of travel.",
  ].forEach((why,i)=>passages.push({from:scenes[i].place,to:scenes[i+1].place,directed:true,break:why}));
  const route=(name,note,visits,refs=[0])=>({name,note,visits,stops:visits.map(v=>v.place),refs,major:true});
  const note="At Cerasus the narrator counts 8,600 under arms. Which passengers stood in the ranks? Read the two bars on the same scale. The figures illustrate the split in V.III and carry no numerical weight. Above, follow the coast west from Trapezus. The question marks leave both proposed sites open. Sea tracks are schematic.";
  const limits="Dakyns, IV.VIII–VI.IV. The upper map uses a modern Natural Earth coast and Pleiades reference points, projected here under CC BY 3.0. T. Sinclair and David Braund supply Trapezus, both Cerasus candidates, Cotyora and Heraclea. C. Foss supplies Harmene and Calpe. The lower scenes compare I.VII and V.III outside the map scale. The ship, clothing and shields are imagined.";
  return {
    name:"Who stood for review?",note,sources,anchors,passages,layout:"dense",
    geography:{chart:"land",climate:"none",compass:[1305,104],cartouche:[191,59],panels:{y:[480]},
      scale:{...fit.scale,label:"100 km at 41° N"}},
    land:{coast:[...shores(p,[shore]),box(0,480,1400,480)],roads},
    scene:group(departure(),comparison(),boat(516,76,{crew:5,scale:1.35,flip:true}),boat(864,112,{crew:4,scale:1.35,flip:true})),
    places:{settlements,titles:{
      "The Euxine Sea":[1057,98,0,27,"sea"],
      "One army sails":[702,268,0,24,"polity"],
      "Only when the ships suffice":[702,301,0,20,"chamber"],
      "VI.I · Cotyora to Harmene":[702,331,0,15,"chamber"],
      "Two claims to Cerasus":[1168,403,0,19,"warning"],
      "The Arcadians sail ahead":[212,408,0,18,"chamber"],
      "VI.II · Heraclea to Calpe":[212,437,0,15,"chamber"],
      "V.III · Leaving Trapezus":[299,525,0,19,"polity"],
      "Sick or over forty,":[454,616,0,15,"chamber"],
      "boys and women":[454,637,0,15,"chamber"],
      "The rest":[450,800,0,20,"chamber"],
      "Which passengers stood in the ranks?":[313,914,0,22,"chamber"],
      "12,900 Greeks in all":[1005,579,0,19,"chamber"],
      "10,400 heavy infantry":[948,651,0,18,"chamber"],
      "2,500 peltasts":[1253,651,0,16,"chamber"],
      "8,600":[1230,785,0,46,"warning"],
      "Under arms":[1226,817,0,17,"chamber"],
      "No separate count of passengers":[1017,875,0,23,"chamber"],
      "I.VII and V.III · Each bar counts troops":[1017,913,0,16,"chamber"],
    },regions:{"The coast":[0,0,1400,480],"Two ways west":[20,490,610,454],"The two counts":[635,490,741,454]}},
    books:book(limits,[
      route("The coast westward","IV.VIII–VI.IV. A gap leaves the site of Cerasus undecided. The final leg follows the Arcadians alone.",along,[0,1,2,3,4,5,6,7,8,9]),
      route("Two counts and two parties","I.VII and V.III. Read these scenes side by side. The two parties leave together.",scenes),
    ],sources),
  };
}

function draw(id,make) {
  if (process.argv[2] && path.basename(process.argv[2])!==id) return;
  const dir=process.argv[2] ?? path.resolve(__dirname,"../../data",id);
  const {anchors,...sheet}=make();
  const {spec}=writeSheet(dir,{...common,id,...sheet});
  if (anchors) {
    // The kit checks physical distances before the compiler resolves anchors.
    const names=new Map(Object.entries(anchors).map(([id,xy])=>[xy,id]));
    const ref = p=>names.get(p) ?? p;
    const {land,places}=sheet;
    for (const s of Object.values(places.settlements)) s.at=ref(s.at);
    for (const r of land.roads) r.points=r.points.map(ref);
    writeJSON(spec,{...JSON.parse(readFileSync(spec,"utf8")),anchors});
    writeJSON(path.join(dir,"places.json"),places);
    writeJSON(path.join(dir,"land.json"),land);
  }
  const [w]=compile({spec}).worlds;
  const bytes=Buffer.byteLength(renderThumbSVG(w)),limit=plateLimit(w);
  assert.ok(bytes<limit);
  console.log(id,bytes,limit);
}
draw(companion,coast);

function chronicle() {
  const tracks = [
    ["counts","Counts","Which people",red],
    ["company","The column","Who travels",blue],
    ["news","News","Who knows","#83602d"],
    ["leaders","Command","Who leads","#346049"],
  ].map(([id,label,sublabel,tint])=>({id,label,sublabel,tint,kind:"thread"}));

  // III.I takes the reader back to before departure. The invitation
  // cannot date the muster at Sardis, so start with the departure itself.
  const events=[];
  function event(id,track,name,locator,note,kind="milestone") {
    events.push({id,track,name,readingOrder:events.length+1,books:[title],major:true,kind,
      segment:"episodes",date:locator.split(" ")[0],...cite(locator,note)});
  }
  event("departure","company","Out of Sardis","I.II · L258–268",
    "Cyrus sets out after the commanders have brought in their contingents. Menon brings more troops at Colossae.");
  event("park","counts","In the park","I.II · L283–290",
    "At Celaenae Cyrus counts 11,000 hoplites and about 2,000 peltasts. The second figure is already approximate.");
  event("missing","news","Two accounts","I.II · L409–417",
    "Menon loses a hundred hoplites before Tarsus. Were they pillaging or had they lost the road? Both accounts concern the same two companies.");
  event("transfer","leaders","A new camp","I.III · L474–480",
    "More than 2,000 men leave Xenias and Pasion for Clearchus. They change commanders within the army.");
  event("issi","company","Two arrivals","I.IV · L584–600",
    "Cheirisophus brings 700 hoplites. Another 400 join Cyrus from the service of Abrocomas.");
  event("muster","counts","12,900 Greeks","I.VII · L1006–1022",
    "The sum combines 10,400 heavy infantry and 2,500 peltasts. Cyrus’s other forces and the reported troops of his opponent stand apart.");
  event("death","leaders","Cyrus falls","I.VIII · L1211–1226",
    "Cyrus falls in the struggle with his brother. Two endings circulate for his attendant, death on the king’s orders or by his own hand.","death");
  event("sunrise","news","Word at dawn","II.I · L1518–1530",
    "The generals still mean to join Cyrus. At sunrise Procles and Glus tell them that he is dead.","revelation");
  event("desert","company","A defection","II.II · L1709–1717",
    "Miltocythes goes over to the king with forty horsemen and three hundred infantry. A departure from camp need not mean a death.");
  event("seized","leaders","Five seized","II.V · L2249–2267",
    "The generals go inside. The captains stay at the door. At one signal the generals are seized and those outside cut down.");
  event("guest","news","A guest","III.I · L2528–2533",
    "Here the narrator looks back. Proxenus had invited Xenophon as a friend. No military rank brought him along.");
  event("oracle","leaders","At Delphi","III.I · L2544–2564",
    "Socrates advises asking whether to go. Xenophon asks how to return safely. Socrates rebukes him for deciding in advance. Xenophon catches up at Sardis.");
  event("elected","leaders","Guest to general","III.I · L2760–2764",
    "Five replacements are elected. Xenophon succeeds the very friend who invited him, Proxenus.");
  event("snow","counts","About thirty","IV.V · L4217–4227",
    "The snow takes about thirty of the men. Xenophon also records losses of enslaved people and pack animals without giving their numbers.");
  event("front","company","Sea in sight","IV.VII · L4658–4663",
    "The front of the column sees the sea from Theches. Xenophon hears the noise from behind and fears another attack.","discovery");
  event("rear","news","The cry travels","IV.VII · L4680–4688",
    "On his way to help, Xenophon can at last make out the words. The rearguard joins the rush to the summit.","revelation");
  event("shore","company","At Trapezus","IV.VIII · L4843–4851",
    "Only now do they reach the coast. They halt for about thirty days in the neighbouring villages.");
  event("ship","company","Ship and road","V.III · L5172–5179",
    "Too few vessels have come. The sick, men over forty, boys and women embark. Those left take the road at the same departure.","divergence");
  event("review","counts","8,600 under arms","V.III · L5180–5185",
    "During the ten days at Cerasus Xenophon calls these troops survivors. Some passengers may stand among them. He never gives a separate count for the ships.");
  event("again","company","Still in two","V.IV · L5284–5288",
    "The same part of the force continues by sea beyond Cerasus. The division outlasts the review.");
  event("vote","leaders","All or none","V.VI · L5662–5676",
    "The vote at Cotyora favours sailing. Xenophon insists that no man can be left behind.");
  event("aboard","company","Ships enough","VI.I · L6274–6283",
    "They board when they judge the vessels sufficient. The harbour of Harmene receives the fleet near Sinope.");
  event("divisions","counts","Three divisions","VI.II · L6520–6528",
    "The three infantry lists already add to more than 8,600. About forty riders join the reckoning. The note puts the total at 8,640 or more.");
  event("forage","news","Neon’s party","VI.IV · L6831–6843",
    "Neon leads 2,000 men out to find supplies. The cavalry kill at least 500 of this party. The figures here have a named group in common.");
  event("thibron","leaders","Thibron takes over","VII.VIII · L8925–8927",
    "Thibron takes the troops into a larger force. At the handover Xenophon offers no final headcount.");
  const byId = id=>events.find(e=>e.id===id);
  const story = [byId("guest"),byId("oracle"),...events.filter(e=>!["guest","oracle"].includes(e.id))];
  story.forEach((e,i)=>e.t=i+1);
  const links=[
    ["death","sunrise","News of Cyrus","Cyrus has died before the generals hear the news."],
    ["guest","elected","Proxenus","The friend who invited Xenophon is the man he replaces."],
    ["front","rear","The cry","Sight reaches one end of the column before the words reach the other."],
    ["vote","aboard","Capacity","The condition set at Cotyora comes before the boarding."],
  ].map(([from,to,label,note])=>({from,to,label,kind:from==="guest"?"foreshadow":"causal",books:[title],
    ...cite(byId(from).locator+" · "+byId(to).locator,note)}));
  const ticks=["departure","muster","sunrise","elected","front","review","divisions","thibron"]
    .map(id=>({t:byId(id).t,label:byId(id).date,major:true,segment:"episodes"}));
  const chronology={
    basis:"The steps follow selected episodes in Dakyns’s Anabasis. Read in passage order to find the invitation and Delphi after the seizure of the generals. III.I takes both back before the departure from Sardis.",
    travel:"At Theches compare the first sight of the sea with the news at the rear. The shore comes later. At Cerasus the ship and road parties remain distinct on both sides of the review.",
    uncertainty:"The steps give order alone. The consultation has no fixed date. The two military counts use different descriptions of their men. Whatever the causes of loss listed in V.III, subtraction cannot establish a death toll.",
    refs:[0],
  };
  return {
    name:"Who can tell?",note:"The man who tells us how many survived began as a guest. Switch to passage order to see when he discloses that. In IV.VII he hears a roar before he knows what it means. At Cerasus a number reaches us without the names behind it.",
    geography:{
      chart:"timeline",archetype:"chronicle",cartouche:[700,43],calendar:"Selected episodes",chronology,tracks,
      scale:{unit:"episode",xLeft:156,xRight:1365,segments:[{id:"episodes",t0:0,t1:events.length+1,mode:"linear",weight:1}]},
      axis:{ticks},events,links,
      annotations:[
        {at:[382,169],width:236,title:"Two kinds of infantry",text:"I.VII counts 10,400 heavy infantry and 2,500 peltasts. Their sum leaves out the rest of Cyrus’s army."},
        {at:[906,169],width:266,title:"A missing number",text:"V.III counts those under arms at Cerasus. How many had arrived by ship? The account has no passenger list.",kind:"warning"},
        {at:[336,351],width:215,title:"A change of commander",text:"More than 2,000 move into the camp of Clearchus in I.III. Each general’s total changes. The army gains nobody."},
        {at:[923,566],width:211,title:"What the rear hears",text:"At Theches the front sees the sea. Xenophon rides to the rescue before he makes out the words. IV.VII."},
        {at:[849,744],width:225,title:"Room for all",text:"V.VI makes a second split a reason to stay ashore. In VI.I the Greeks finally judge that the ships will take them."},
      ],
      dynamic:{defaultProjection:"story",projections:["story","reading"],bookOrder:[title],timeUnit:"Episode",presets:[
        {id:"sequence",label:"Story order",projection:"story"},{id:"pages",label:"Passage order",projection:"reading"},
        {id:"reviews",label:"Who is counted?",projection:"story",trackIds:["counts","company"]},
      ]},
    },
    books:book("The two accounts of the loss before Tarsus describe the same companies. At Cerasus the soldiers under arms cannot stand for everyone who travelled.",[
      {name:"The changing company",refs:[0],stops:events.map(e=>e.name),
        note:"I.II–VII.VIII. Follow the army in the order Xenophon tells the story. A private guest comes into view in III.I and takes command."},
    ]),
  };
}
draw("anabasis-timeline",chronicle);

function itinerary() {
  const panels=[
    ["ridge","The descent","step"],["review","Review","day"],
    ["split","Two routes","step"],["walls","Market","day"],["harbour","Harbour","day"],
  ].map(([id,label,unit])=>({id,label,unit}));
  // Leave a step of margin before the resumed journey. The dashed path
  // of the passengers can then clear the ten-day bar for the road party.
  panels.find(p=>p.id==="split").min=0;
  const stations=[],samples=[];
  function mark(stationId,place,sublabel,panelId,id,label,kind,position,locator,note,end,travelerId="column") {
    const panel=panels.find(p=>p.id===panelId);
    const row=stations.length+1;
    stations.push({id:stationId,name:place,row,sublabel,note:locator+" · "+note});
    samples.push({id,stationId,place,row,order:row,panelId,unit:panel.unit,clock:panel.label,travelerId,label,kind,
      position,end,books:[title],evidence:"primary",...cite(locator,note)});
  }
  mark("front","Theches","At the front","ridge","sight","Sea in sight","sighting",1,"IV.VII · L4658–4663",
    "At the summit the men in front catch sight of the sea. From the rear Xenophon hears shouting and fears a fresh attack.");
  mark("rear","The rear","Below the summit","ridge","cry","Words at last","stop",2,"IV.VII · L4680–4688",
    "Xenophon rides to the rescue. Only then does he make out what the front is passing back. The whole column runs up.");
  mark("shore","Trapezus","The coast","ridge","arrival","A market","arrival",3,"IV.VIII · L4843–4851",
    "The Greeks reach the shore and find a market. The halt in the villages nearby lasts about thirty days. The narrator rounds the figure.");
  mark("ship","The ships","At Trapezus","ridge","berths","Space runs out","departure",4,"V.III · L5172–5179",
    "The ships take the sick, men over forty, boys and women. Their time of arrival at Cerasus goes unrecorded.",undefined,"passengers");
  mark("road","The road","From Trapezus","ridge","march","The rest walk","departure",4,"V.III · L5178–5181",
    "The rest leave on foot at the same division of the company. The third day brings the marchers to Cerasus.");
  mark("cerasus","Cerasus","The review","review","halt","8,600 under arms","dwell",0,"V.III · L5180–5185",
    "The halt lasts ten days. The count of 8,600 under arms falls somewhere within those days. We cannot tell how many passengers stood for review.",10);
  mark("sailing","Beyond Cerasus","At sea","split","afloat","Still by ship","departure",1,"V.IV · L5284–5288",
    "The same portion goes by sea again. The text identifies the party without telling us how many are aboard.",undefined,"passengers");
  mark("leaving","Leaving town","On foot","split","leaving","By land","departure",1,"V.IV · L5284–5288",
    "The rest of the column marches on. Xenophon keeps the two groups distinct even after the halt.");
  mark("walking","The frontier","On foot","split","land","Passage refused","stop",2,"V.IV · L5284–5290",
    "Those on foot reach the frontier of the Mossynoecians. A request for passage meets a refusal.");
  mark("cotyora","Cotyora","Outside the walls","walls","stay","The sick refused","dwell",0,"V.V · L5465–5469, 5481–5486",
    "The forty-five-day halt begins with a refusal. The townspeople will neither supply a market nor take the sick inside.",45);
  mark("harmene","Harmene","Sinope’s harbour","harbour","port","The fleet waits","dwell",0,"VI.I · L6274–6295",
    "Once the vessels are judged sufficient the Greeks sail to Harmene. A day and night under sail belong to the voyage. The halt here lasts five days.",5);
  const name="Two ways past Cerasus";
  return {
    name,note:"After the road party reaches Cerasus, Xenophon gives ten days for the halt and no separate tally for the ships. Trace the same division beyond the town. Look for the sick again at Cotyora.",
    geography:{chart:"diagram",archetype:"itinerary",kicker:"Xenophon · Anabasis IV–VI",
      subtitle:"The split outlasts the count",
      edition:"H. G. Dakyns · Gutenberg 1170",
      spec:{title:name,work:title,edition:"H. G. Dakyns",ordinate:"stop-sequence",panels,stations,samples,
        colophon:"Each halt starts at zero. Steps follow the telling. The rounded stay outside Trapezus has no exact bar.",
        notes:["IV.VII–VIII separates the first sight of the sea from the arrival at the coast.",
          "V.III–IV gives the road party a third day of arrival. The ships have no matching date."],
        travelers:[
          {id:"column",name:"The column",color:blue,note:"The march and the halts that Xenophon records."},
          {id:"passengers",name:"The passengers",color:red,note:"The sea party travels separately in V.III and V.IV."},
        ]}},
    books:book("The three exact stays each begin at zero. The day of the review and the arrival of the passengers remain open. The ship party has no separate duration."),
  };
}
draw("anabasis-itinerary",itinerary);
