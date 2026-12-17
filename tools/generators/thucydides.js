// node tools/generators/thucydides.js [data/thucydides[-VIEW]]
// Raw, one-based line numbers include the Project Gutenberg header.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { writeSheet, writeJSON } = require("../kit/write");
const { compile } = require("../data");
const { renderThumbSVG, plateLimit } = require("../build");
const M = require("../kit/map");
const { fitProjection } = require("../fit-projection");
const { shape, line, group, box, wall, battlement, stairs, offset, round } = require("../kit/shapes");
const { person, crowd } = require("../kit/figures");
const text = require("../../research/expansion-v5/thucydides.json");
const companion = "thucydides", title = "Thucydides, History of the Peloponnesian War";
const common = { companion, title: "History of the Peloponnesian War", author: "Thucydides", category: "Literary & historical", preview: [0,0,1400,960] };
const red = "#953628", teal = "#1b6365", blue = "#365176";
const edition = "Richard Crawley, Project Gutenberg 7142, April 2026. Line numbers include the heading of the file.";
const melos = "The Melians surrender. The Athenians kill the adult men they capture and sell the women and children into slavery.";
const decision = "Athens resolves to send a larger force to Sicily. Few of those in favour understand the size of the island or its population.";
const vote = "The envoys bring sixty talents, enough for one month’s pay for sixty ships. Athens votes to send sixty ships under three generals.";
const prisoners = "Thucydides reckons at least 7,000 prisoners taken in all. How many entered the quarries and how many died remain unknown.";

function write(suffix, make) {
  const id = companion + suffix;
  if (process.argv[2] && path.basename(process.argv[2]) !== id) return;
  const dir = process.argv[2] || path.resolve(__dirname, "../../data", id);
  const { anchors, limits, routes = [], ...sheet } = make();
  const books = [{ title, limits: edition + " " + limits, sources: sheet.sources, routes }];
  const { spec } = writeSheet(dir, { id, ...common, ...sheet, books });
  if (anchors) {
    writeJSON(spec, { ...JSON.parse(fs.readFileSync(spec)), anchors });
    for (const [name, pin] of Object.entries(sheet.places.settlements)) pin.at = name;
    writeJSON(path.join(dir, "places.json"), sheet.places);
  }
  const [world] = compile({ spec }).worlds;
  const bytes = Buffer.byteLength(renderThumbSVG(world));
  assert.ok(bytes < plateLimit(world), id + " · " + bytes);
  console.log(id, bytes, "bytes");
}

// The two leaves join at a crease. Both scenes sit above the map, on
// the same baseline. No path links the surrender to the assembly.
function winter(titles) {
  const page = (side, tint) => {
    const leaf = [[0,113],[54,97],[265,97],[335,106],[335,241],[265,232],[54,232],[0,248]]
      .map(([x,y]) => [700+side*x,y]);
    return group(shape(leaf.map(([x,y])=>[x,y+6]),"roof",tint),shape(leaf,"interior","#f6e6bd"));
  };
  Object.assign(titles, {
    "One winter, two books":[700,67,0,40,"warning"],
    "V.116":[536,139,0,27,"chamber"],"VI.1":[864,139,0,27,"chamber"],
    "Melos surrenders":[536,191,0,24,"chamber"],"Athens chooses Sicily":[864,191,0,24,"chamber"],
    "VI.7  ·  Year sixteen ends":[700,275,0,20,"warning"],
  });
  const stone = "#caae84";
  const parapet = (x,y,w) => group(wall(x,y,w,217-y,{tint:stone}),battlement(x,y,w,{h:8,tint:stone,n:Math.ceil(w/22)}));
  const figure = (x,y,tint,pose,flip=false) => person(x,y,{dress:"robe",pose,flip,tint,scale:3.7});
  const base = x => shape(box(x,226,283,9),"foundation","#b98955");
  return group(page(-1,red),page(1,teal),
    line([[402,155],[664,155]],1.1),line([[736,155],[998,155]],1.1),
    parapet(65,124,190),parapet(51,85,63),parapet(216,85,63),
    shape(box(140,144,49,74),"cutaway","#48342c"),shape(box(134,137,61,10),"roof","#76523c"),
    crowd(119,225,{scale:3.7,n:6,w:36,tint:teal}),figure(182,225,red,"spread"),
    figure(249,225,blue,"stand",true),figure(294,225,blue,"stand",true),base(41),
    stairs(1074,226,95,55,4),shape(box(1169,171,67,55),"masonry",stone),
    figure(1202,171,red,"point"),figure(1264,225,teal,"reach",true),
    crowd(1314,225,{scale:3.7,n:5,w:22,rows:2,tint:blue}),base(1075));
}

function expedition() {
  // shores.json is M.trace on Natural Earth v5.1.2 ne_50m_land.geojson,
  // [11.75,35.1,25.6,40.8], reach .016 degrees. Keep the island outlines.
  const area = [0,292,1400,668], projection = M.flat(area,[12,35.45,25.35,40.5]);
  const coast = M.shores(projection,require("../../data/thucydides/shores.json"));
  const sources = [text.source.url,"https://www.naturalearthdata.com/downloads/50m-physical-vectors/",
    "https://creativecommons.org/licenses/by/3.0/"];
  const settlements = {}, anchors = {}, controls = [], credit = {}, contributors = new Set();
  for (const [name, offset, kind] of [
    ["Melos",[-17,26],"fortress"],["Athens",[20,-15],"capital"],["Egesta",[16,-13],"city"],
    ["Piraeus",[-18,-14],"port"],["Corcyra",[19,-9],"port"],["Rhegium",[21,7],"city"],
    ["Catana",[-18,-5],"port"],["Syracuse",[-15,24],"city"],
  ]) {
    const item = text.places.find(p=>p.id===name.toLowerCase());
    const [lon,lat] = item.lonLat, at = projection.at(lon,lat);
    const refs = [0,sources.push(item.url)-1,2];
    credit[name] = refs;
    // The first creator is listed surname first. Keep all the creators
    // together in Sources and coverage, with each place URL on its visit.
    const [surname,initial,...others] = item.authors.split(", ");
    for (const creator of [initial+" "+surname,...others]) contributors.add(creator);
    controls.push({id:name,at,lon,lat});
    anchors[name] = at;
    settlements[name] = {at,kind,offset,major: !["Catana","Egesta","Piraeus"].includes(name)};
  }
  const fit = fitProjection({kind:"equirectangular",controls,barAtLatitude:38,scale:{distance:100,units:"km"}});
  assert.ok(fit.maxResidual < 4 && !fit.inversions.length);
  const titles = {
    "Sicily":[194,710,6,24,"plain"], "Italy":[320,392,37,29,"plain"],
    "Ionian Sea":[645,605,-15,27,"sea"], "Peloponnese":[1075,716,7,19,"plain"],
    "Winter 16":[1278,851,0,21,"warning"], "Summer 17":[654,462,0,22,"warning"],
    "134 galleys":[654,493,0,19,"chamber"],
  };
  const scene = winter(titles);
  const link = (label, id) => ({label,hash:"#thucydides-timeline?event="+id});
  function visit(id, place, label, locator, note, links=[]) {
    return {id,place,label,locator,note,refs:credit[place],links};
  }
  const route = (name,time,tint,note,visits) => ({name,time,tint,note,visits,major:true,
    stops:visits.map(v=>v.place),refs:[...new Set([...visits.flatMap(v=>v.refs),1])]});
  const routes = [
    route("The same winter","V.116 to VI.7",red,"The scene changes from the end of a siege to a decision about Sicily. Chapter XVIII anticipates year seventeen. Winter sixteen lasts through VI.7.",[
      visit("winter/melos","Melos","The surrender","V.116 · L12351–12363",melos,[link("Winter sixteen","war-16-w")]),
      visit("winter/athens","Athens","A new expedition","VI.1, 6–7 · L12376–12388, 12492–12518, 12536–12538",
        decision+" The Athenians send envoys to check the Egestaeans’ promises of money. Only then does Thucydides close year sixteen.",[link("The heading looks ahead","book-vi")]),
    ]),
    route("The expedition","Summer seventeen · VI",teal,"The envoys return before the vote. Follow the force from Piraeus to the rendezvous, then along Italy to Rhegium. Only a detachment makes the first approach to Catana.",[
      visit("fleet/departure","Piraeus","At daybreak","VI.8 and ch. XVIII · L12540–12555, 12977–12984, 13042–13050",vote+" The crews board at daybreak and race one another as far as Aegina.",[link("A summer vote","war-17-s")]),
      visit("fleet/muster","Corcyra","Three divisions","VI · Ch. XIX · L13288–13312","The generals divide the armament for ease of supply. At departure the tally of 134 galleys includes forty Athenian troopships. The two Rhodian fifty-oars are additional craft."),
      visit("fleet/camp","Rhegium","Outside the walls","VI · Ch. XIX · L13314–13338","The ships make land in Italy and follow the coast. At Rhegium the Athenians pitch camp outside the walls and wait for the three ships they sent ahead."),
      visit("fleet/refusal","Catana","A refusal","VI · Ch. XIX · L13421–13431","Sixty ships leave the main body at Rhegium. Naxos receives them, but Catana refuses them admission. They bivouac by the Terias."),
      visit("fleet/harbour","Syracuse","Ten ships go ahead","VI · Ch. XIX · L13430–13442","Ten ships go ahead to look for a fleet and make a proclamation. After inspecting the city and harbours the Athenians sail back to Catana."),
      visit("fleet/return","Catana","The postern","VI · Ch. XIX · L13441–13455","As Alcibiades speaks, soldiers break through a gate. The citizens vote for an alliance and invite the Athenians to bring the rest of their forces."),
    ]),
    route("The three ships","VI · Ch. XIX",blue,"At Rhegium the advance ships bring back a very different report of the silver at Egesta. The story of the borrowed cups looks back to the first visit.",[
      visit("scouts/silver","Egesta","The same cups","VI · Ch. XIX · L13349–13373","In a retrospect the narrator explains how the Egestaeans had shown borrowed gold and silver cups to the earlier visitors at one banquet after another."),
      visit("scouts/report","Rhegium","Thirty talents","VI · Chs. XVIII–XIX · L12540–12544, 13349–13357","The three ships bring word that only thirty talents can be raised. Earlier envoys had brought sixty talents to Athens as a month’s pay for sixty ships."),
    ]),
  ];
  const passages = [{from:"Melos",to:"Athens",directed:true,break:"VI.1 opens in the same winter as V.116. The account changes scene without following anyone from Melos to Athens."}];
  const roads = [];
  // These offshore bends keep the route at sea. They mark no landfalls.
  function passage(from,to,via,directed=true) {
    const points = [anchors[from],...via,anchors[to]];
    passages.push({from,to,via,mode:"sea",directed});
    for (const d of [-1,0,1]) roads.push({kind:"sealane",points:offset(points,d).map(q=>q.map(round))});
  }
  passage("Piraeus","Corcyra",[[1212,653],[1180,698],[1174,762],[1176,843],[1127,873],[1011,875],[947,796],[900,683],[853,541],[824,446]]);
  passage("Corcyra","Rhegium",[[738,399],[685,412],[614,367],[565,353],[531,400],[549,481],[502,537],[492,584],[440,648],[396,658],[376,635]]);
  passage("Rhegium","Catana",[[379,639],[361,671]]);
  passage("Catana","Syracuse",[[350,694],[358,726]],false);
  passage("Egesta","Rhegium",[[97,571],[213,567],[307,578],[365,575],[381,587]]);
  return { name:"The fleet sails in summer",sources,anchors,scene,land:{coast,roads},passages,routes,
    places:{settlements,titles,regions:{"Winter sixteen":[0,0,1400,292],"The expedition":area}},
    geography:{chart:"land",climate:"none",panels:{y:[292]},compass:[90,407],cartouche:[627,806],scale:{...fit.scale,label:"100 km at 38° N"}},
    note:"The book changes first. The upper pictures imagine the siege and the decision at Athens. Below, the ships leave in summer seventeen. The sea lanes show direction only. The modern shores follow Natural Earth and the locality marks follow Pleiades under CC BY 3.0.",
    limits:"The pictures imagine clothing, gestures and buildings. The marks locate settlements and the island of Corcyra. The bays, camps and courses of the ships remain uncertain. Egesta marks the source of the scouts’ report inland. No landing place there is specified. The Pleiades contributors for these places (CC BY 3.0) are "+[...contributors].join(", ")+"." };
}
write("",expedition);

// Each war year has two distinct half-year positions (V.20), including
// on the reader’s playhead. Book openings share their season’s position.
function seasons() {
  const tracks = [
    ["text","Book openings","Crawley’s chapters",blue],
    ["summer","Summer","Spring included",teal],
    ["winter","Winter","Year closes",red],
  ].map(([id,label,sublabel,tint])=>({id,label,sublabel,tint,kind:"thread"}));
  const events = [], links = [], ticks = [], eras = [];
  const segment = "years";
  const citation = (locator,note) => ({locator,note,books:[title],refs:[0]});
  function event(id, track, t, name, date, line, locator, note, major=true, kind="milestone") {
    t += date.startsWith("Winter") ? .25 : -.25;
    events.push({id,track,t,name,date,readingOrder:line,segment,major,kind,...citation(locator,note)});
  }
  const cues = [
    ["Plataea","The Thebans enter Plataea in the first watch. Thucydides says early spring. His summer and winter reckoning begins here."],
    ["Evarchus","Evarchus persuades the Corinthians to help restore him to Astacus."],
    ["Attica invaded","Archidamus leads the invasion of Attica as the second summer begins."],
    ["Phormio","The Athenians send twenty ships. Phormio keeps watch at Naupactus."],
    ["Plataea besieged","Archidamus takes the army to Plataea in place of the expected attack on Attica."],
    ["A plan for Piraeus","The Megarians persuade the captains to attempt a surprise at the unguarded harbour."],
    ["Ripening corn","The grain is ripening when Archidamus invades Attica again."],
    ["An escape planned","At line 5630 winter is still approaching. By line 5641 the Plataeans are planning their escape in that winter. Its exact beginning remains open."],
    ["For Mitylene","The Peloponnesians send forty-two ships for Mitylene and invade Attica to divide Athenian attention."],
    ["Plague again","A second outbreak follows a lull. The plague had never quite left Athens."],
    ["Earthquakes","Agis gets as far as the Isthmus. Earthquakes turn the army back."],
    ["Inessa","The Athenians and their allies in Sicily march against Inessa."],
    ["Messina","Syracusan and Locrian ships reach Messina by invitation. The town revolts from Athens."],
    ["Eion","Aristides arrests the Persian Artaphernes at Eion."],
    ["Darkened sun","A solar eclipse and an earthquake mark the first part of summer."],
    ["Boeotian plans","Hippocrates and Demosthenes expect places in Boeotia to be handed over to them."],
    ["A year’s truce","Sparta and Athens conclude a one-year armistice in spring."],
    ["Laodicium","The truce holds for Athens and Sparta. Elsewhere the Mantineans and Tegeans fight without a clear victor."],
    ["Truce expires","Thucydides marks the end of the armistice, then looks back to the expulsion of the Delians during it."],
    ["Peace of Nicias","Ramphias turns back in early winter. The treaty comes at winter’s end. Thucydides counts ten summers and ten winters.", "10717–10727"],
    ["Prisoners freed","The men taken on the island go back to Sparta as the eleventh summer begins. Thucydides later counts the treaty interval within the twenty-seven years of war.", "10813–10852"],
    ["New ephors","Some of the new ephors oppose the treaty their predecessors made."],
    ["Argos fears isolation","No ambassadors come from Boeotia. Argos fears the allies will change sides."],
    ["Heraclea defeated","The Heracleots lose a battle to their neighbours. Xenares, their commander, dies."],
    ["Heraclea occupied","The Boeotians occupy the weakened city, fearing that the Athenians might seize it."],
    ["Epidaurus","Three hundred men get past the Athenians to garrison Epidaurus."],
    ["Agis marches","In midsummer Agis leads an army against Argos to help the Epidaurians."],
    ["Terms sent","At Tegea the Lacedaemonians send terms to Argos."],
    ["Dium","Dium in Athos revolts from Athens to the Chalcidians."],
    ["Against Argos","Hearing of the walls going up, the Lacedaemonians march against Argos."],
    ["Arrests at Argos","Alcibiades seizes three hundred suspected supporters of Sparta at Argos."],
    ["Melos falls",melos+" VI.1 opens in this same winter. The year ends only at VI.7.", "12356–12363, 12380–12388, 12536–12538"],
    ["Summer vote",vote+" A second assembly meets five days later.", "12545–12555"],
    ["Syracuse prepares","The Athenians prepare to move against Syracuse. The Syracusans prepare to meet them."],
    ["From Catana","The Athenians sail from Catana. Later in this summer Nicias has his messengers carry a letter as well as spoken instructions.", "14784–14807"],
    ["Letter read","At Athens the messengers first give their oral account and answer questions. A clerk then reads Nicias’s letter aloud.", "14813–14816"],
    ["Early invasion","Agis invades Attica in early spring. The account later looks ahead to the fate of the prisoners in Sicily. "+prisoners,"16543–16559"],
    ["Neutrals stir","The disaster in Sicily moves even neutral cities to consider taking up arms against Athens."],
    ["Chios","The Chians press for the fleet to leave before Athens learns of the embassies."],
    ["Pay at Miletus","Tissaphernes distributes a month’s pay to the ships at Miletus."],
    ["Ephesus","The season opens with Dercyllidas sent towards the Hellespont. It closes for the reader with Tissaphernes sacrificing at Ephesus. The bracketed sentence looks forward to a winter still to come.","18820–18833"],
  ];
  assert.equal(cues.length,text.seasons.length);
  text.seasons.forEach((s,i)=>{
    const [name,note,more] = cues[i], [first,last] = s.cue;
    const book = text.books.find(b=>first>=b.lines[0] && first<=b.lines[1]).number;
    const chapter = s.chapter.slice(3).toUpperCase();
    const date = (s.phase==="winter"?"Winter ":"Summer ")+s.year;
    const locator = book+" · Ch. "+chapter+" · L"+first+"–"+last+(more?", "+more:"");
    event(s.id,s.phase,s.year,name,date,first,locator,note,[1,10,11,16,17,18,19,21].includes(s.year));
    if (s.phase==="summer") ticks.push({segment,t:s.year,label:String(s.year),major:true});
  });
  function opening(book,year,phase,chapter,lines,note) {
    const id = "book-"+book.toLowerCase(), line = text.books.find(b=>b.number===book).lines[0];
    const locator = book+" · Ch. "+chapter+" · L"+lines;
    const winter = phase==="w";
    event(id,"text",year,"Book "+book+" · "+chapter,(winter?"Winter ":"Summer ")+year,line,locator,note,true,"milestone");
    const season = events.find(e=>Math.round(e.t)===year && e.track===(winter?"winter":"summer"));
    links.push({from:id,to:season.id,kind:"convergence",label:winter?"Still winter":"Summer",...citation(locator+" · "+season.locator,note)});
  }
  opening("II",1,"s","VI","3037–3068","After the prelude in Book I, Thucydides announces that he will follow summers and winters. The first scene is at Plataea in early spring.");
  opening("III",4,"s","IX","5317–5331","The new book begins as Archidamus returns to Attica.");
  opening("IV",7,"s","XII","7588–7603","At the start of Book IV it is already the next summer. Messina changes sides.");
  opening("V",10,"s","XV","10276–10294","The one-year armistice has run its course. The narrator doubles back to tell what happened at Delos.");
  opening("VI",16,"w","XVIII","12368–12388, 12536–12538","The heading announces year seventeen. Athens chooses Sicily in winter sixteen. The year ends at VI.7.");
  opening("VII",18,"s","XXI","14613–14638, 14804–14812","The book changes as Gylippus approaches Sicily. Summer ends later, after Nicias sends his letter.");
  opening("VIII",19,"s","XXIV","16572–16592, 16614–16617","Athens doubts the news from Sicily even when survivors tell it. Thucydides has yet to announce winter.");
  events.sort((a,b)=>a.readingOrder-b.readingOrder);
  events.forEach((e,i)=>{e.readingOrder=i+1;});
  for (const [id,t0,t1,label] of [["first",.5,10.5,"The first ten summers and winters"],["truce",10.5,15.5,"After the treaty"],["hinge",15.5,16.5,"Melos"],["after",16.5,21.5,"Sicily and its aftermath"]])
    eras.push({id,segment,t0,t1,label});
  const chronology = {
    basis:"Thucydides counts summers and winters in II.1 and V.20. Read each war year down from summer to winter. The lines from the book openings show which season contains the opening scene. At VI.1 follow the line past summer to the winter of Melos.",
    uncertainty:"Spring opens the summer half. At lines 5630–5641 winter approaches before the wording confirms it. Events are placed where the narrator tells them. The bracket at 18832–18833 forecasts winter, so the last column ends at summer twenty-one.",
    refs:[0],
  };
  return {name:"A winter across two books",sources:[text.source.url],
    limits:"Book I precedes the seasonal reckoning. Each column pairs a summer with its following winter. The position of a report gives no exact date for what it recalls.",
    note:"At Melos the link from Book VI runs all the way to winter. The heading already says seventeen. Only after the close of year sixteen do the envoys return for the vote.",
    geography:{chart:"timeline",archetype:"chronicle",tracks,events,links,eras,chronology,
      calendar:"War year · summer above winter",cartouche:[700,42],axis:{ticks},
      scale:{segments:[{id:segment,t0:.5,t1:21.5,mode:"linear",weight:1}],xLeft:158,xRight:1348},
      annotations:[
        {at:[206,169],width:273,title:"I.22 · Before the reckoning",text:"The historian tests different accounts of an event. His speeches preserve the sense as far as he can recover it."},
        {at:[590,170],width:289,title:"V.20 · Ten pairs",text:"A change of magistrate can fall anywhere in a year. Thucydides counts summers and winters instead."},
        {at:[967,169],width:315,title:"VI.1 · The heading runs ahead",text:"Chapter XVIII says seventeen. Athens resolves on Sicily in the winter of Melos, before year sixteen ends at VI.7."},
        {at:[255,561],width:300,title:"III · The blockade",text:"Winter draws near at line 5630. At 5641 the Plataeans are planning an escape that same winter."},
        {at:[652,561],width:304,title:"V · An interval included",text:"The ten years before the treaty belong inside a longer reckoning of twenty-seven years."},
        {at:[1081,562],width:245,title:"VII · A letter crosses seasons",text:"Nicias sends his letter in summer. The clerk reads it in winter."},
        {at:[960,855],width:366,title:"VIII · A winter in brackets",text:"Tissaphernes reaches Ephesus. The last sentence forecasts winter. No winter campaign follows it."},
      ]},
    routes:[{name:"From Plataea to Ephesus",stops:events.map(e=>e.name),refs:[0],note:"Step between seasonal cues and the book headings. The change to Book VI precedes the summer vote in VI.8."}],
  };
}
write("-timeline",seasons);

function retreat() {
  const name = "The road out of Syracuse";
  const panels = [
    {id:"camp",label:"Two delays",unit:"step"},
    {id:"packing",label:"Packing",unit:"day"},
    {id:"retreat",label:"The march",unit:"step"},
  ];
  const stations = [
    ["Syracuse","By the harbour"],["Anapus","A ford"],["A hill","The first halt"],
    ["The plain","For food and water"],["Acraean cliff","The fortified pass"],
    ["Helorine road","By the sea"],["On the road","The pursuit"],["Cacyparis","A guarded ford"],
    ["Olive enclosure","The rear division"],["Erineus","The high ground beyond"],
    ["Assinarus","The last rush for water"],["Quarries","A later reckoning"],
  ].map(([name,sublabel],i)=>({id:"place-"+(i+1),name,sublabel,row:i+1}));
  const travelers = [
    {id:"nicias",name:"Nicias",color:teal,note:"VII · L16346–16358, 16405–16416. Nicias leads. The first stages follow both divisions until panic in the night separates them."},
    {id:"demosthenes",name:"Demosthenes",color:red,note:"VII · L16394–16409, 16418–16458. The rear falls behind on the night march. Follow its separate line to the surrender."},
  ];
  const samples = [], legs = [], previous = new Map();
  function mark(panel,row,id,label,kind,position,lines,note,travelerId="nicias") {
    const { id: panelId, label: clock, unit } = panels[panel];
    const station = stations[row-1], prev = previous.get(travelerId);
    const citation = { locator:"VII · Ch. XXIII · L"+lines,note,refs:[0],books:[title] };
    if (!station.note) station.note = citation.locator+" · "+note;
    const sample = { id, label, kind, place:station.name,stationId:station.id,row,travelerId,position,
      panelId,clock,unit,order:samples.length+1,evidence:"primary",...citation };
    if (kind==="dwell") sample.end = position+1;
    samples.push(sample);
    if (prev) legs.push({from:prev.id,to:id,...citation,locator:prev.locator+" · L"+lines});
    previous.set(travelerId,sample);
  }
  mark(0,1,"eclipse","Three times nine","requested-dwell",1,"15729–15740",
    "After the eclipse Nicias refuses even to consider departure until the twenty-seven days prescribed by the soothsayers have passed. This is the length of their prescription.");
  mark(0,1,"warning","A false warning","stop",2,"16230–16245",
    "After the sea fight, friends of Hermocrates claim the roads are guarded. The generals believe them and give up the night march.");
  mark(1,1,"packs","One more day","dwell",0,"16247–16263",
    "The generals stay the following day as well so that the men can pack. The Syracusans and Gylippus use that time to block the roads and guard the fords.");
  mark(2,1,"leave","At least 40,000","departure",1,"16261–16289",
    "On the second day after the sea fight the army leaves the sick and wounded behind. At least 40,000 are on the march. This includes more than the heavy infantry.");
  mark(2,2,"ford","Hollow square","stop",2,"16346–16356",
    "Nicias leads with Demosthenes behind. They force their way past the troops at the ford of the Anapus.");
  mark(2,3,"halt","First night","stop",3,"16354–16358",
    "The force halts on an unnamed hill. Crawley gives about four and a half miles for this day’s advance.");
  mark(2,4,"provisions","Fresh water","arrival",4,"16357–16365",
    "After roughly two miles more they camp in the plain for provisions and water. The Syracusans fortify the pass ahead.");
  mark(2,5,"pass","Repulsed","stop",5,"16365–16381",
    "After one forced return to camp the army tries again. A storm of missiles stops the attack on the fortified hill.");
  mark(2,4,"turn","Towards the sea","departure",6,"16381–16404",
    "The army falls back towards the plain. After another day of attacks the generals light fires and change direction under cover of night.");
  mark(2,4,"rear","Night panic","departure",7,"16391–16409",
    "Demosthenes starts with the rest of the army. Panic on the night march separates his division from Nicias’s.","demosthenes");
  mark(2,6,"coast","Daybreak","arrival",8,"16405–16412",
    "The leading division keeps together. By morning the Athenians reach the sea and take the Helorine road.");
  mark(2,8,"palisade","The guard yields","stop",9,"16410–16416",
    "The Athenians force the crossing of the Cacyparis where the Syracusans are building a wall and a palisade.");
  mark(2,7,"overtaken","Caught from behind","stop",10,"16418–16433",
    "The Syracusans pick up the trail and catch the rear first. The narrator puts Nicias five or six miles ahead. The exact place of this encounter is uncertain.","demosthenes");
  mark(2,9,"surrender","6,000 surrender","stop",11,"16433–16458",
    "The pursuers hem the rear division into a walled enclosure among olive trees. After some go over to the enemy, six thousand surrender with Demosthenes.","demosthenes");
  mark(2,10,"crossing","That same day","arrival",11,"16460–16462",
    "Nicias crosses the Erineus and takes up a position above it on the day the rear division surrenders.");
  mark(2,10,"horseman","A report checked","report",12,"16462–16471",
    "Only on the next day does Nicias hear of the surrender. He sends a horseman to verify it. His offer to repay the cost of the war is refused.");
  mark(2,11,"river","Order collapses","arrival",13,"16475–16511",
    "About three hundred break through by night and are later recaptured. At daybreak Nicias moves on. The soldiers rush for water at the Assinarus. Nicias yields to Gylippus.");
  mark(2,12,"captives","At least 7,000","report",14,"16502–16525, 16543–16559",
    prisoners+" Some captors hide prisoners and some prisoners escape. The narrator reports the total here. Nicias and Demosthenes have been killed.");
  return {name,sources:[text.source.url],
    note:"Nicias reaches the Erineus on the day Demosthenes surrenders. Only the following day does he learn what has happened. Select the horseman to follow his check on the story.",
    limits:"The first line follows the army with Nicias in front. The second follows the rear as the divisions separate. The shared step marks the same day. The exact course is unknown. The quarries mark a report about prisoners.",
    geography:{chart:"diagram",archetype:"itinerary",kicker:"Book VII · Summer nineteen",
      subtitle:"Two divisions on the retreat",edition:"Thucydides · Translated by Richard Crawley",
      spec:{title:name,work:title,ordinate:"stop-sequence",panels,stations,travelers,samples,legs,
        notes:["The rear surrenders at the enclosure.","Nicias hears of it the next day."],
        colophon:"One day to pack. The other marks follow the order of the account."}}};
}
write("-itinerary",retreat);
