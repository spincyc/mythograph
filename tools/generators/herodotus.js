// node tools/generators/herodotus.js [data/herodotus[-VIEW]]
// The two sides of the margin keep father and son fixed. Only the request
// and the image of Apries’ daughter change rows. Neither has map coordinates.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { writeJSON, writeSheet, weigh } = require("../kit/write");
const { plateLimit } = require("../build");
const { fitProjection } = require("../fit-projection");
const { flat, shores, streams } = require("../kit/map");
const { shape, box, ring, line, group, times, place } = require("../kit/shapes");
const { person } = require("../kit/figures");
const plate = require("../../data/plates/history.json")["histories-herodotus"];
const [volume] = plate.sources.map(r => r[1]);
const title = "Histories", id = "herodotus";
const common = { title, companion: id, author: "Herodotus", category: "Literary & historical",
  sources: [volume], preview: [0,0,1400,960] };
const red = "#a83223", blue = "#235c73", green = "#2b684e", gold = "#cf923a";
const limits = "Book and section follow G. C. Macaulay, volume I. Herodotus distinguishes his own judgment from the stories he tells. The two requests to Amasis are rival accounts of a single cause of war.";
const books = (routes = [], sources = [volume]) => [{ title, sources, routes, limits }];
const cite = (locator, note) => ({ locator, note, refs:[0], books:[title] });

const first = "Before his account of Egypt, Herodotus names Cassandane, daughter of Pharnaspes, as the mother of Cambyses. Cyrus is his father.";
const persian = "In the Persian account Cambyses asks Amasis for a daughter. Amasis fears what will become of her and sends Nitetis, passing her off as his own. She names Apries as her father.";
const egyptian = "Egyptians give the request to Cyrus, the father of Cambyses. In their account Nitetis, daughter of Apries, bears Cambyses. That makes the conqueror of Egypt one of their own.";
const judgment = "Herodotus rejects the Egyptian claim. He appeals to Persian rules of succession and repeats the name he gave in II.1, Cassandane.";
const tomb = "At Saïs Cambyses orders the body of Amasis taken from the tomb and abused. The Egyptians say Amasis arranged for another man’s body to lie near the doors. Herodotus doubts this second substitution.";
const division = "At Thebes Cambyses detaches a force against the Ammonians. He goes on with the rest of the army against the Ethiopians.";
const returnTrip = "After turning back, Cambyses reaches Thebes again. He comes down to Memphis and lets the Greeks sail home. He mistakes a festival for Apis for rejoicing at his losses.";

// The repeated roundel is a visual key for Nitetis. Gold and clothing
// come from III.1. The design and costumes are symbolic.
function princess(x,y,flip) {
  return place(group(
    shape(ring(0,0,77,77,48),"metal",gold),
    shape(ring(0,0,71,71,48),"interior","#ead5a5"),
    times(18,i => {
      const a = i * Math.PI / 9;
      return shape(ring(65*Math.cos(a),65*Math.sin(a),2.1,2.1,6),"metal",gold);
    }),
    person(0,58,{scale:7.3,pose:"hold",dress:"gown",hat:"bun",tint:red}),
  ), x, y, {flip});
}

function reports(titles,settlements) {
  const text = (label,x,y,size=21,kind="chamber") => { titles[label] = [x,y,0,size,kind]; };
  const select = (name,x,y,dy) => { settlements[name] = {at:[x,y],kind:"illustrated",offset:[0,dy],major:true}; };
  const art = [
    shape(box(608,22,770,916),"interior","#f3e8cb"),
    line([[635,113],[1351,113]],1.6),
    line([[993,141],[993,722]],1.2),
    line([[636,750],[1350,750]],1.6),
    line([[636,756],[1350,756]],.65),
  ];
  text("Nitetis changes generations",993,76,34,"polity");
  text("III.1 · Persian report",799,173,26);
  text("III.2 · Egyptian reply",1186,173,26);
  const father = 290, son = 535;
  for (const [side,x,n] of [[-1,705,891],[1,1281,1095]]) {
    const left = side === -1, ask = left ? son : father;
    for (const row of [father,son]) {
      const suitor = row === ask;
      art.push(person(x,row+37,{scale:4.6,hat:"crown",dress:"robe",pose:suitor?"point":"stand",
        tint:suitor?blue:green,flip:!left}));
    }
    art.push(line([[x,father+78],[x,son-63]],2),
      shape(ring(x,414,4),"metal",gold), princess(n,ask,left));
    text(left?"Cyrus":"Cyrus asks",x,father+65,21);
    text(left?"Cambyses asks":"Cambyses",x,son+65,21);
    select(left?"Nitetis sent to Persia":"Nitetis as mother",n,ask,102);
  }
  text("A physician",891,280,22);
  text("for Cyrus",891,310,21);
  text("II.1 · Father",801,408,17);
  text("and son",801,431,17);
  // The Egyptian claim of maternity has a broken line of its own.
  art.push(times(8,i => line([[1117+i*17,404+i*12],[1125+i*17,410+i*12]],2.4)));
  text("Claimed as",1101,546,21);
  text("Egyptian kin",1101,575,21);
  text("Amasis sends the daughter of Apries.",800,678,19);
  text("She names her father to Cambyses.",800,710,19,"warning");
  text("Cyrus asks Amasis for a daughter.",1186,678,19);
  text("Apries’ daughter bears Cambyses.",1186,710,19,"warning");
  select("Cassandane",728,825,75);
  art.push(person(728,863,{scale:5.3,hat:"bun",dress:"gown",pose:"stand",tint:blue}));
  text("II.1 and III.2 · Herodotus",1080,809,24);
  text("He rejects the Egyptian claim.",1080,853,23,"warning");
  text("He names Cassandane twice.",1080,890,22);
  return group(...art);
}

function map() {
  const frame = [0,0,592,960], projection = flat(frame,[28.4,23.3,34.45,32.6]);
  // Natural Earth v5.1.2. Reproduce nile.json with kit/map.trace on
  // [27,23,35,33], ne_50m_land reach .023 and ne_10m_rivers_lake_centerlines
  // reach .015, names Nile, Rosetta Branch and Damietta Branch.
  const nile = require("../../data/herodotus/nile.json");
  const land = {coast:shores(projection,nile.land),rivers:streams(projection,nile.rivers)};
  const controls = [], settlements = {}, sources = [volume], refs = {};
  const titles = {
    "Mediterranean Sea":[333,66,0,22,"sea"],
    "Gulf of Suez":[468,424,54,18,"sea"],
    "Egypt":[129,480,0,26,"polity"],
    "Nile":[280,482,82,20,"river"],
    "II.29 · Limit of sight":[454,921,0,16,"chamber"],
    "III.16 · A second substitution?":[415,206,0,17,"warning"],
    "III.25 · The army divides":[486,781,0,17,"chamber"],
  };
  function city(name,lon,lat,url,offset) {
    const at = projection.at(lon,lat);
    refs[name] = sources.push(url)-1;
    controls.push({id:name,lon,lat,at});
    settlements[name] = {at,offset,major:true,kind:"city"};
  }
  for (const [name,offset] of [["Memphis",[-20,10]],["Elephantine",[18,4]]]) {
    const [,,,source,lon,lat] = plate.places.find(row => row[0] === name);
    city(name,lon,lat,plate.sources[source-1][1],offset);
  }
  city("Thebes",32.631884,25.664781,"https://pleiades.stoa.org/places/786017",[19,3]);
  city("Saïs",30.774367,30.96715,"https://pleiades.stoa.org/places/727217",[-20,3]);
  const fit = fitProjection({kind:"equirectangular",controls,barAtLatitude:27.95,scale:{distance:100,units:"km"}});
  assert.ok(fit.maxResidual < 4 && !fit.inversions.length);
  const scene = group(reports(titles,settlements),
    line([[253,170],[285,170],[322,189]],1.2));
  const anchors = Object.fromEntries(Object.entries(settlements).map(([key,v])=>[key,v.at]));
  function visit(id,place,label,locator,note,hash) {
    return {id,place,label,locator,note,refs:refs[place]?[0,refs[place]]:[0],
      ...(hash && {links:[{label,hash:"#herodotus-"+hash}]})};
  }
  function reading(name,time,tint,note,visits) {
    return {name,time,tint,major:true,note,visits,stops:visits.map(v=>v.place),refs:[...new Set(visits.flatMap(v=>v.refs))]};
  }
  const routes = [
    reading("Who asked Amasis?","III.1–2",red,
      "Compare the two portraits of Nitetis. In the Persian account she faces the son. In the Egyptian account she belongs on the father’s row. Herodotus then gives his verdict.",[
        visit("request/son","Nitetis sent to Persia","Cambyses asks","III.1 · L8283–8307",persian,"timeline?event=disclosure"),
        visit("request/father","Nitetis as mother","Cyrus asks","III.2 · L8310–8321",egyptian,"timeline?event=mother"),
        visit("request/verdict","Cassandane","The verdict","II.1 and III.2",judgment,"timeline?event=verdict"),
      ]),
    reading("The inquiry","II.3, 28–29",green,
      "Herodotus describes whom he asked and how far he went. Follow the passages in order. The order of his visits remains open.",[
        visit("inquiry/priests","Memphis","Priests of Hephaistos","II.3","Herodotus says he spoke to the priests of Hephaistos at Memphis.","timeline?event=priests"),
        visit("inquiry/compare","Thebes","A comparison","II.3","He visits Thebes and Heliopolis to test whether the priests there agree with what he heard at Memphis."),
        visit("inquiry/scribe","Saïs","A doubtful source","II.28","The scribe at Saïs claims to know the source of the Nile. Herodotus doubts the man is speaking seriously."),
        visit("inquiry/limit","Elephantine","The limit of sight","II.29","Herodotus claims to have come this far in person. Farther upstream he relies on reports.","timeline?event=sight"),
      ]),
    reading("Cambyses","III.13–27",blue,
      "Cambyses seeks out the dead Amasis. When the expedition against the Ethiopians fails he returns down the Nile. Thebes marks his return here.",[
        visit("king/surrender","Memphis","A captive king","III.13–14","Memphis surrenders after a siege. On the tenth day after the surrender Cambyses puts Psammenitos, son of Amasis, to a test.","itinerary?item=captive"),
        visit("king/tomb","Saïs","Whose body?","III.16",tomb,"timeline?event=substitute"),
        visit("king/back","Thebes","A retreat","III.25","The army splits here. The king marches on, loses his supplies and turns back. The return to Thebes is named. The turning point remains unplaced.","itinerary?item=retreat"),
        visit("king/apis","Memphis","A feast for Apis","III.25, 27",returnTrip,"itinerary?item=festival"),
      ]),
  ];
  const cut = (from,to,why) => ({from,to,directed:true,break:why});
  // The two journeys are schematic. The western parallel follows bends of
  // the modern river only to distinguish the return from the water itself.
  const toTomb = [[270,255],[255,227],[250,196]];
  const downriver = [[392,691],[351,696],[310,638],[256,583],[224,531],[216,457],[224,406],[258,343]];
  const passages = [
    cut("Nitetis sent to Persia","Nitetis as mother","III.2 changes the speaker and the generation of the request."),
    cut("Nitetis as mother","Cassandane","III.2 turns from the Egyptian claim to Herodotus’s judgment."),
    cut("Memphis","Thebes","II.3 pairs Thebes and Heliopolis as checks on what Herodotus heard at Memphis. The itinerary remains open."),
    cut("Thebes","Saïs","II.28 turns from the priests to a scribe in an inquiry about the Nile."),
    cut("Saïs","Elephantine","II.29 states a limit of observation without giving the way there."),
    {from:"Memphis",to:"Saïs",directed:true,via:toTomb},
    cut("Saïs","Thebes","III.17–25 turns to other expeditions and the spies. The return to Thebes comes after the failed march."),
    {from:"Thebes",to:"Memphis",directed:true,via:downriver},
  ];
  land.roads = passages.filter(p=>p.via).map(p=>({kind:"track",points:[p.from,...p.via,p.to]}));
  const geography = {chart:"land",climate:"none",compass:[95,113],cartouche:[194,785],
    panels:{x:[592]},scale:{...fit.scale,label:"100 km at 27.95° N"}};
  return {name:"The daughter of Apries",geography,scene,land,anchors,passages,
    places:{titles,settlements,regions:{"The Nile":frame,"The two requests":[592,0,808,960]}},
    sources:[...sources,"https://creativecommons.org/licenses/by/3.0/","https://www.naturalearthdata.com/downloads/50m-physical-vectors/50m-land/",
      "https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-rivers-lake-centerlines/"],
    books:books(routes,sources),
    note:"III.1–2 · The gold portraits show Nitetis beside the son in the Persian story and beside the father in the Egyptian story. The broken line marks disputed maternity. Costumes are imagined. At Saïs in III.16 the Egyptians tell of another substitution by Amasis. The map gives selected sites, with schematic bends between known endpoints. Natural Earth shows modern waters. Pleiades representative points by R. Müller Wollermann, T. Wilfong, S. E. Sidebotham, J. Keenan, A. Bernand and contributors (CC BY 3.0)."};
}

function emit(suffix,make) {
  const sheetId = id+suffix, dir = process.argv[2] || path.join("data",sheetId);
  if (path.basename(dir)!==sheetId) return;
  const {anchors,...view}=make();
  const roads=view.land?.roads;
  if (roads) view.land.roads=roads.map(r=>({...r,points:r.points.map(p=>anchors[p]||p)}));
  const {spec}=writeSheet(dir,{...common,id:sheetId,...view});
  // writeSheet checks distances between literal points. Restore the same
  // points as shared anchors for places and the endpoints of tracks.
  if (anchors) {
    writeJSON(spec,{...JSON.parse(fs.readFileSync(spec)),anchors});
    for (const [key,v] of Object.entries(view.places.settlements)) v.at=key;
    writeJSON(path.join(dir,"places.json"),view.places);
    writeJSON(path.join(dir,"land.json"),{...view.land,roads});
  }
  const {bytes}=weigh(spec), limit=plateLimit({geography:{...view.geography,...view.scene}});
  assert.ok(bytes < limit);
  console.log(sheetId,bytes,"of",limit);
}
emit("",map);

// The distance between II.1 and III.1 belongs to the telling. Two segments
// later III.16 offers another story of a substitution by Amasis.
function timeline() {
  const tracks = [
    {id:"royal",label:"The kings",sublabel:"Action",tint:blue,kind:"thread"},
    {id:"voice",label:"Other voices",sublabel:"Report",tint:red,kind:"thread"},
    {id:"choice",label:"Herodotus",sublabel:"Inquiry",tint:green,kind:"thread"},
  ];
  const sets = [
    ["nile","II · An inquiry interrupts a march",[
      ["heir","royal","Cambyses succeeds","II.1",first],
      ["march","royal","To Egypt","II.1","Cambyses sets out against Egypt. Herodotus leaves the march here and comes back to it at the start of Book III."],
      ["priests","voice","Memphis priests","II.3","Herodotus names his informants at Memphis. He says he visited Thebes and Heliopolis to compare their accounts."],
      ["scribe","voice","A scribe at Saïs","II.28","The scribe claims to know the source of the Nile. Herodotus doubts that he speaks in earnest."],
      ["sight","choice","Elephantine","II.29","Herodotus claims personal observation as far as Elephantine. Beyond it he has to ask others.","discovery"],
      ["relay","voice","Five explorers","II.32","Men of Cyrene relay what Etearchos heard from Nasamonians. Five explorers are said to have reached a river flowing east."],
      ["guess","choice","The Nile?","II.33","Etearchos thinks the river is the Nile. Herodotus argues from a comparison with the Ister. Neither has followed the explorers’ river.","milestone","inferred"],
      ["mix","choice","Seeing and hearing","II.99","Herodotus announces that the reports he now gives about Egypt will still include things he has seen."],
    ]],
    ["women","III · Who made the request?",[
      ["resume","royal","The march resumes","III.1","Herodotus picks up the march against Amasis, then turns back to ask what brought it about.","convergence"],
      ["suitor","voice","Cambyses asks","III.1","In the Persian version a physician sent to Cyrus resents the loss of his home and family. He urges Cambyses to ask Amasis for his daughter."],
      ["disclosure","voice","Nitetis speaks","III.1",persian,"revelation"],
      ["anger","royal","Anger at Amasis","III.1","The Persian account explains the march through the anger Cambyses feels on hearing Nitetis name her father."],
      ["father","voice","Cyrus asks","III.2","The Egyptians make the father of Cambyses the one who asks Amasis for a daughter.","divergence","disputed"],
      ["mother","voice","Nitetis as mother","III.2",egyptian,"birth","disputed"],
      ["verdict","choice","Cassandane again","III.2",judgment,"convergence"],
      ["boy","voice","A boy’s vow","III.3","In a further tale the young Cambyses hears his mother Cassandane complain that Cyrus favours the Egyptian woman. He promises to overturn Egypt. Herodotus disbelieves this story too.","milestone","disputed"],
    ]],
    ["tomb","III · The dead king",[
      ["waiting","royal","A son waits","III.10","Amasis is dead by the time Cambyses arrives. His son Psammenitos waits at the Pelusian mouth."],
      ["capture","royal","Memphis yields","III.13–14","Memphis surrenders. Cambyses tests the captive Psammenitos by sending the king’s children past him."],
      ["corpse","royal","The tomb opens","III.16","At Saïs the Persians obey the order to bring out the body of Amasis."],
      ["substitute","voice","Another man?","III.16",tomb,"divergence","disputed"],
      ["doubt","choice","A doubtful order","III.16","Herodotus doubts that Amasis gave burial instructions to fool the Persians. He attributes the story to Egyptian pride."],
    ]],
  ];
  const events = [], eras = [], segments = [], ticks = [];
  for (const [i,[segment,label,rows]] of sets.entries()) {
    const t0=events.length+.5, t1=t0+rows.length;
    segments.push({id:segment,t0,t1,mode:"linear",weight:rows.length,breakAfter:i<sets.length-1});
    eras.push({id:segment,segment,label,t0,t1});
    for (const [id,track,name,date,note,kind="milestone",certainty="canonical"] of rows) {
      const t=events.length+1;
      events.push({id,track,name,date,t,segment,era:segment,major:true,readingOrder:t,kind,certainty,...cite(date,note)});
    }
    for (const date of new Set(rows.map(row=>row[3]))) {
      const marks=events.filter(e=>e.date===date);
      ticks.push({segment,label:date,t:(marks[0].t+marks.at(-1).t)/2,major:true});
    }
  }
  const links = [
    ["march","resume","convergence","One march","III.1 resumes the campaign announced in II.1."],
    ["suitor","father","divergence","Father for son","The man who asks for a daughter changes from Cambyses to Cyrus."],
    ["mother","verdict","divergence","A rejection","Herodotus reasserts Cassandane’s maternity."],
    ["corpse","substitute","divergence","Another body","The Egyptian version substitutes a man of the same height for Amasis."],
  ].map(([from,to,kind,label,note])=>{
    const at = key=>events.find(e=>e.id===key).locator;
    return {from,to,kind,label,...cite([...new Set([at(from),at(to)])].join(" and "),note)};
  });
  const chronology = {
    basis:"Read selected passages in Macaulay’s order. II.1 names Cassandane before the inquiry into Egypt. III.1 returns to the march and III.2 repeats the mother’s name.",
    uncertainty:"Each step advances the telling. The two requests are rivals. The boy’s vow in III.3 looks back to childhood and Herodotus doubts it.",
    travel:"At Saïs in III.16 the question shifts from the identity of a living daughter to the identity of a dead king.",refs:[0],
  };
  return {name:"The march interrupted",note:"II.1 and III.1 describe one expedition. Between them Herodotus goes to the limits of his own knowledge of Egypt. Each break skips passages. Read the two requests in order and see how far back the Egyptian reply reaches.",
    geography:{chart:"timeline",archetype:"chronicle",calendar:"Passages in reading order",cartouche:[700,42],
      annotations:[
        {at:[183,166],width:377,title:"Before Egypt",text:"II.1 · Herodotus names the parents of Cambyses before he tells us where the new king means to march."},
        {at:[631,172],width:379,title:"A march told twice",text:"III.1 · The king sets out again on the page. To explain his anger, the account goes back to two requests made to Amasis."},
        {at:[181,431],width:338,title:"Who can tell him?",text:"II.3, 28 and 32 · Priests, a scribe and men from Cyrene offer stories with very different claims on belief."},
        {at:[631,428],width:384,title:"A doctor or a daughter?",text:"III.1 · Cyrus asks for a physician. Cambyses asks for a daughter. III.2 gives the request for a daughter to Cyrus."},
        {at:[953,597],width:349,title:"A third story",text:"III.3 · The boy vows revenge for his mother Cassandane. This too Herodotus disbelieves."},
        {at:[182,710],width:318,title:"Upriver",text:"II.29 · At Elephantine the traveller gives way to the listener. II.33 adds a guess about the Nile."},
        {at:[626,714],width:259,title:"One name twice",kind:"warning",text:"III.2 · Herodotus rejects the claim for Nitetis. The mother he names is the one we met in II.1."},
        {at:[1076,715],width:259,title:"The body at Saïs",text:"III.16 · Did Amasis pass off another man’s body as his own? Herodotus doubts it."},
      ],
      scale:{segments,xLeft:163,xRight:1340,breakGap:34},axis:{ticks},eras,events,tracks,links,chronology},
    books:books([{name:"A march and its causes",stops:events.map(e=>e.name),refs:[0],
      note:"II.1 names a mother. III.2 repeats her name to settle a dispute. III.16 casts doubt on a second tale of substitution."}])};
}
emit("-timeline",timeline);

// The tenth day in III.14 dates a test. Seven days in III.26 describe the
// desert journey. Neither measures a stop. III.61 gives no length of stay.
function itinerary() {
  const travelers = [
    {id:"king",name:"Cambyses",color:blue},
    {id:"detachment",name:"The detachment",color:red},
    {id:"spies",name:"The spies",color:green},
  ];
  const stations = [
    ["waterless","Waterless land","III.9–11","Herodotus prefers the story of camels with water skins to the account of pipes across the desert."],
    ["mouth","Pelusian mouth","III.10–11","The son of Amasis waits here for the Persians."],
    ["memphis","Memphis","III.13–14, 25, 27","A siege and the later homecoming follow different campaigns."],
    ["sais","Saïs","III.16",tomb],
    ["island","Elephantine","III.19–20","Cambyses summons men who know the language of the Ethiopians."],
    ["court","With Cambyses","III.20–25","The spies report to Cambyses. The passage leaves their meeting place unnamed."],
    ["gifts","The Ethiopians","III.21–24","Their king sees through the embassy. He gives the spies a bow to take back."],
    ["thebes","Thebes","III.25–26",division],
    ["sand","Sand","III.25","The army has exhausted its supplies. The turn comes at an unnamed place."],
    ["oasis","Oasis","III.26","Herodotus treats this as the last known stop on the way to the Ammonians."],
    ["vanishing","Beyond Oasis","III.26","Only the Ammonians account for the disappearance. The story cannot fix a place."],
  ].map(([id,name,sublabel,text],i)=>({id,name,sublabel,row:i+1,refs:[0],locator:sublabel,note:sublabel+" · "+text}));
  const samples = [], panels = [], legs = [];
  function episode(panelId,clock,rows) {
    panels.push({id:panelId,label:clock,min:1,max:rows.length,unit:"step"});
    for (const [i,[id,travelerId,stationId,kind,label,locator,note]] of rows.entries()) {
      const disputed = kind === "report";
      const item = {id,panelId,clock,position:i+1,order:samples.length+1,unit:"step",travelerId,stationId,kind,label,
        evidence:disputed?"disputed":"primary",...cite(locator,note)};
      const prev = samples.findLast(s=>s.travelerId===travelerId);
      if (prev) {
        const dashed = prev.panelId!==panelId || disputed;
        legs.push({from:prev.id,to:id,locator:[...new Set([prev.locator,locator])].join(" and "),note,refs:[0],...(dashed && {dashed})});
      }
      samples.push(item);
    }
  }
  episode("egypt","III.9–16 · The king is dead",[
    ["crossing","king","waterless","elapsed","Water skins","III.9–11","Water makes the crossing possible. Herodotus ranks the story of the camels above the account of long pipes."],
    ["encamp","king","mouth","arrival","A new ruler","III.10–11","Amasis is already dead. Cambyses faces his son Psammenitos near the Pelusian mouth."],
    ["siege","king","memphis","stop","A siege","III.13","The defeated Egyptians flee into Memphis. The ship bearing a Persian herald is destroyed. The defenders surrender after a siege."],
    ["captive","king","memphis","stop","The tenth day","III.14","On the tenth day after the surrender Cambyses has the captive king’s daughter sent past her father dressed as a slave. This dates the test within a longer stay."],
    ["body","king","sais","arrival","Open the tomb","III.16",tomb],
  ]);
  episode("embassy","III.19–25 · Gifts and a bow",[
    ["called","spies","island","departure","Summoned","III.19–20","Cambyses sends for interpreters from Elephantine. The Phoenicians refuse his order to sail against their own descendants at Carthage."],
    ["orders","spies","court","arrival","Bearers of gifts","III.20","Cambyses gives the men a dyed garment, ornaments, ointment and wine to take to the Ethiopians."],
    ["bow","spies","gifts","arrival","A bow","III.21–24","The king recognises spies. The Persians should wait to invade until they can draw such a bow as his."],
    ["answer","spies","court","arrival","A report","III.25","The spies come back and give their report. The text does not locate the court here."],
  ]);
  episode("army","III.25–27 · Only one force comes back",[
    ["divide","king","thebes","stop","Forces divide","III.25",division],
    ["turn","king","sand","stop","A retreat","III.25","Food runs out before one fifth of the way. The army presses on until the king hears that some soldiers are eating their companions."],
    ["retreat","king","thebes","arrival","Survivors","III.25","After losses on the march Cambyses reaches Thebes again. He has turned back without reaching his goal."],
    ["home","king","memphis","arrival","Down the Nile","III.25","Cambyses comes down to Memphis. He lets the Greeks sail home."],
    ["separate","detachment","thebes","departure","A separate order","III.25–26","The telling goes back to the division of the army at Thebes. The detached force is to attack the Ammonians."],
    ["last","detachment","oasis","arrival","Last known stop","III.26","Oasis lies seven days’ journey from Thebes. Herodotus says the force reached it. The seven days measure the road."],
    ["wind","detachment","vanishing","report","A south wind?","III.26","The Ammonians say a wind buried the soldiers in sand. No return or arrival among the Ammonians is recorded."],
    ["festival","king","memphis","stop","The festival","III.27",returnTrip+" III.61 later describes a long stay in Egypt without numbering its days."],
  ]);
  return {name:"The army divides",note:"Read from the king’s approach to Egypt to the failed expeditions. The embassy has its own passage. At III.26 Herodotus turns back to the force detached at Thebes. Its trail ends with a story told by the Ammonians. III.61 calls the king’s stay in Egypt long and gives no count of days.",
    geography:{chart:"diagram",archetype:"itinerary",kicker:"Herodotus · Histories",edition:"Macaulay · III.9–27",
      subtitle:"Two forces leave Thebes. One reaches Memphis.",
      spec:{title:"Who comes back?",work:title,ordinate:"stop-sequence",stations,travelers,panels,samples,legs,
        notes:["III.14 · The tenth day dates a test at Memphis.","III.26 · Seven days measure a desert journey."],
        colophon:"Steps follow the telling. III.26 returns to the division at Thebes. The wind beyond Oasis belongs to a report."}},
    books:books()};
}
emit("-itinerary",itinerary);
