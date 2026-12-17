// node tools/generators/gallic-war.js [data/gallic-war[-VIEW]]
// A map and a count read side by side. Keep the Boii on the page of
// accounts, outside the projection. Only the other Gergovia has a candidate.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { writeSheet, writeJSON, weigh } = require("../kit/write");
const { plateLimit } = require("../build");
const { fitProjection } = require("../fit-projection");
const M = require("../kit/map");
const { box, line, group, ring, shape, place, times, smooth } = require("../kit/shapes");
const { hut, tent } = require("../kit/buildings");
const { person, rider } = require("../kit/figures");
const plate = require("../../data/plates/history.json")["gallic-war"];
const research = require("../../research/expansion-v5/gallic-war.json");
const id = "gallic-war", title = "The Gallic War";
const common = { title, author: "Julius Caesar · Book VIII attributed to Aulus Hirtius",
  category: "Literary & historical", companion: id, sources: [research.source.url], preview: [0, 0, 1400, 960] };
const red = "#a33c27", blue = "#235877", green = "#2c664f", ochre = "#915923";
const book = (routes = [], sources = common.sources) => [{ title, limits: plate.limit, sources, routes }];
const roman = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII"];
function locator(row) {
  if (typeof row === "string") return row;
  const [at, , , ref] = plate.events[row - 1];
  assert.equal(plate.sources[ref - 1][1], common.sources[0]);
  return at.replace(/^\d/, n => roman[n]);
}
const cite = (row, note) => ({ locator: locator(row), refs: [0], books: [title], note });
const ledger = research.plates.find(p => p.id === "gallic-war-ledger").rows.filter(r => r[0] === "lists");
const departures = ledger.slice(0, 5);
const number = i => ledger[i][2].toLocaleString("en-US");
assert.equal(departures.reduce((total, row) => total + row[2], 0), ledger[5][2]);
const grant = "Caesar grants the Aedui permission to settle the Boii. The Aedui give them land, then later equal rights. Caesar gives no number of settlers.";
const count = "The lists from the Helvetian camp put 32,000 Boii among 368,000 departures. The census counts 110,000 who came home. Neither count tells us how many Boii received land.";
const siege = "Vercingetorix threatens Gergovia of the Boii. Caesar recalls their settlement and calls them tributaries of the Aedui. He gives no new count.";
const grain = "During the siege of Avaricum, Caesar asks the Boii and Aedui for grain. He says the Boii quickly exhaust their small supply. He blames the Aedui for holding back.";
const split = "Caesar takes six legions toward Gergovia of the Arverni and assigns four to Labienus. The name recurs, but the town belongs to a different people.";

// The field and the empty store stand for the gift in I.28 and the shortage
// in VII.17. The sheaves have no numerical value.
function field() {
  const earth = smooth([[845,720],[910,700],[1007,694],[1104,707],[1225,724],[1353,729]], 16);
  const sheaf = (x, y, turn) => place(group(
    times(7, i => {
      const k = i - 3;
      return group(line([[-2*k,0],[0,-20],[4*k,-42]], 1),
        shape([[4*k,-41],[4*k-2,-49],[5*k,-57],[4*k+2,-49]], "interior", "#cd922c"));
    }), shape(box(-5,-23,10,5),"metal",red)
  ), x, y, {turn});
  return group(
    shape([...earth,[1345,746],[1220,766],[1070,760],[928,748]], "foundation", "#d7bd83"),
    times(13, i => line([[946+30*i,744+15*Math.sin(i/4)],[1005+i*23,719+12*Math.sin(i/12)]], 1.2)),
    hut(971,699,{scale:3.25,w:37,thatch:"#b17139"}),
    hut(1085,710,{scale:2.5,w:32,thatch:"#986541"}),
    person(892,714,{scale:3.25,pose:"walk",tint:blue}),
    person(1156,716,{scale:3.25,pose:"reach",tint:red}),
    person(1202,719,{scale:3.25,pose:"point",flip:true,tint:green}),
    sheaf(1260,726,-12),sheaf(1290,727,8),sheaf(1325,729,-4),
    line(earth,1.5)
  );
}

// A ledger bracket encloses all five peoples. The rolls of return and
// departure have no common quantitative axis or flow between them.
function account(titles, settlements) {
  const text = (x,y,s,size=20,kind="chamber") => { titles[s] = [x,y,0,size,kind]; };
  const stop = (name,x,y,dx,dy) => {
    settlements[name] = {at:[x,y],kind:"illustrated",offset:[dx,dy],major:true};
  };
  text(1098,66,"Where the Boii go",32,"polity");
  text(990,128,"I.29 · Departures",19);
  text(1264,128,"Return census",19);
  const scene = [
    shape(box(822,26,552,900),"interior","#f2e7c5"),
    line([[852,86],[1346,86]],1.8),
    line([[1154,102],[1154,453]],1.6),
    line([[872,155],[850,155],[850,449],[872,449]],2),
    line([[883,362],[1126,362]],1.3),
    line([[883,366],[1126,366]],0.8),
  ];
  departures.forEach(([,name],i) => {
    const y = 177 + 41*i;
    if (i === 4) {
      stop(name,886,y-6,24,6);
      scene.push(shape(ring(886,y-6,10),"metal",red),line([[901,y+9],[1124,y+9]],2));
    } else text(936,y,name);
    text(1071,y,number(i),i===4?28:21,i===4?"warning":"chamber");
  });
  text(936,397,"Total",22);
  text(1071,397,number(5),23);
  text(1000,440,"About "+number(6)+" could fight",16);
  text(1260,184,number(7),26);
  text(1260,223,"counted on",17);
  text(1260,249,"coming home",17);
  text(1260,396,"No count of",18,"warning");
  text(1260,423,"settlers",18,"warning");
  text(1099,505,"I.28 · The Aedui ask",23);
  stop("Land for the Boii",970,549,75,8);
  text(1099,592,"Later, equal rights",21,"warning");
  stop("Gergovia of the Boii",970,799,60,6);
  text(1099,844,"VII.9 · A town under threat",19);
  text(1099,887,"VII.17 · Their grain runs out",19);
  return group(scene,
    line([[862,469],[1339,469]],1.3),
    shape(ring(970,549,9),"metal",red), line([[876,550],[949,550]],1.8), line([[1235,550],[1322,550]],1.8),
    shape(ring(970,799,9),"metal",red), line([[876,800],[949,800]],1.8), line([[1240,800],[1322,800]],1.8), field(),
    times(3,i => person(1224+i*34,334,{scale:2.75,pose:"walk",tint:[ochre,blue,green][i]})),
    line([[1192,335],[1331,335]],1.2)
  );
}

function map() {
  const box = [0,0,802,960], projection = M.flat(box,[-1.08,44.44,6.93,50.82]);
  // Natural Earth v5.1.2 · tools/kit/map.trace on [-1.3,44.15,7.1,51.25].
  // ne_50m_land reach .028 and ne_10m_rivers_lake_centerlines reach .023
  // (Vienne, Marne, Seine, Rhône, Rhne, Mosel, Dordogne, Yonne, Doubs,
  // Sane, Maas and Loire). The two spellings of Rhône label different pieces.
  const water = require("../../data/gallic-war/waters.json");
  const land = { coast:M.shores(projection,water.coast),rivers:M.streams(projection,water.rivers) };
  const settlements = {}, estimates = {}, titles = {}, controls = [], reference = {};
  const sources = [research.source.url];
  const gazetteer = key => research.places.find(p => p.ancient.title === key).ancient;
  const source = name => sources.push(gazetteer(name).url) - 1;
  function site(name,key,offset,major=false) {
    const [lon,lat] = gazetteer(key).lonLat;
    const at = projection.at(lon,lat);
    reference[name] = source(key);
    controls.push({id:name,lon,lat,at});
    if (key === "Gergovia?") {
      estimates[name] = at;
      titles[name] = [at[0],at[1]+31,0,18,"chamber"];
    } else settlements[name] = {at,offset,major,kind:"city"};
  }
  site("Genava","Genava",[-17,4]);
  site("Bibracte","Bibracte",[-10,31],true);
  site("Samarobriva","Samarobriva Ambianorum",[17,4]);
  site("Lutetia","Lutetia",[-19,-5],true);
  site("Durocortorum","Durocortorum",[18,3]);
  site("Agendicum","Agedincum",[19,4],true);
  site("Genabum","Cenabum",[-20,5],true);
  site("Avaricum","Avaricum/Biturigae",[-20,5],true);
  site("Gergovia?","Gergovia?",null);
  site("Alesia","Alesia",[17,6],true);
  const autun = source("Augustodunum");
  const fit = fitProjection({kind:"equirectangular",controls,barAtLatitude:47.63,scale:{distance:100,units:"km"}});
  assert.ok(fit.maxResidual < 4 && !fit.inversions.length);
  const illustration = account(titles,settlements);
  Object.assign(titles,{
    "The Arverni":[423,830,0,17,"plain"],
    "Seine":[216,246,18,17,"river"],
    "Loire":[149,480,-17,17,"river"],
    "Rhône":[643,818,72,17,"river"],
    "Four legions":[387,266,-9,18,"chamber"],
    "Six legions":[418,696,0,18,"chamber"],
    "VII.11 · The crossing":[170,415,0,15,"chamber"],
    "The Aedui":[502,654,0,17,"plain"],
  });
  const anchors = {...Object.fromEntries(Object.entries(settlements).map(([k,v]) => [k,v.at])),...estimates};
  const scene = group(illustration,
    tent(306,128,{scale:1.4,stripe:blue}),tent(348,128,{scale:1.7,stripe:red}),
    rider(394,318,{scale:1.45,flip:true,tint:blue}),
    rider(420,741,{scale:1.6,tint:red}),
    tent(540,479,{scale:1.35,stripe:red}),tent(572,479,{scale:1.1,stripe:ochre}));
  const visit = (id,place,label,row,note,links=[],extras=[]) => ({
    id,place,label,locator:locator(row),note,refs:[0,...(reference[place] ? [reference[place]] : []),...extras],
    ...(links.length && {links})
  });
  const when = (key,label) => ({label,hash:"#gallic-war-timeline?event="+key});
  const where = (key,label) => ({label,hash:"#gallic-war-itinerary?item="+key});
  const route = (name,time,note,tint,visits) => ({
    name,time,note,tint,major:true,refs:[...new Set(visits.flatMap(v=>v.refs))],
    stops:visits.map(v=>v.place),visits
  });
  const routes = [
    route("The Boii","I.28–29 and VII.9","Read the margin from the fifth line of the list to a town whose site remains open. The break takes us from the list back to the grant.",red,[
      visit("boii/list","Boii","32,000 at departure",9,count,[when("list","Open the camp lists")]),
      visit("boii/grant","Land for the Boii","The Aedui petition",8,grant,[when("rights","The later grant")]),
      visit("boii/town","Gergovia of the Boii","A town under threat",36,siege,[when("town","The Boii in Book VII"),where("threat","Vercingetorix arrives")]),
    ]),
    route("Caesar","I to VIII","The grain Caesar seeks at Bibracte in I.23 comes back into view in VII.17. Now the Boii are among those he asks for it. The final departure belongs to the continuation.",ochre,[
      visit("caesar/geneva","Genava","A bridge cut",5,"Caesar arrives at Geneva after hearing about the Helvetian march. He orders the bridge broken down."),
      visit("caesar/grain","Bibracte","A turn for grain",7,"Caesar turns toward the Aeduan town to replenish his stores. The mark follows Mont Beuvray. The index at lines 13523–13525 gives Autun, the later Augustodunum.",[when("grain","Two days to issue grain")],[autun]),
      visit("caesar/winter","Samarobriva","Short harvest",27,"After the council at Samarobriva, poor yields lead Caesar to spread the winter quarters among several peoples."),
      visit("caesar/council","Lutetia","The council moves",30,"Caesar moves the council to Lutetia and sets out against the Senones."),
      visit("caesar/remi","Durocortorum","Among the Remi",34,"Caesar holds a council here and orders six legions to winter at Agendicum before he leaves for Italy."),
      visit("caesar/baggage","Agendicum","Two legions stay","VII.10 · L5812–5826","Caesar leaves baggage and two legions behind. He has sent messengers to encourage the Boii to hold out.",[where("march","The march begins")]),
      visit("caesar/loire","Genabum","Over the Loire",37,"After the siege of Vellaunodunum, Caesar reaches Genabum, burns it and crosses the Loire. VII.12 takes him to Noviodunum on the way to Avaricum."),
      visit("caesar/avaricum","Avaricum","A call for grain","VII.13, 17 · L5883–5887, 5947–5957",grain,[when("corn","Who supplies Caesar?")]),
      visit("caesar/arverni","Gergovia?","The Arvernian town","VII.34–36 · L6296–6331",split+" The mark gives the tentative Pleiades position.",[when("mountain","The second Gergovia")]),
      visit("caesar/alesia","Alesia","Admission refused","VII.68, 78–79 · L6955–6966, 7182–7198","Caesar camps at the town of the Mandubii. Later the defenders expel the hosts and their families. Caesar refuses them admission. Their fate remains open.",[when("refusal","At the Roman works")]),
      visit("caesar/bibracte","Bibracte","Winter and departure","VII.90 and VIII.2 · L7390–7393, 7446–7453","Caesar plans to winter at Bibracte. After the change of narrator the continuation describes him leaving that town."),
    ]),
    route("Labienus","VII.34 and 57–62","When the account turns north it picks up the same four legions whose command Caesar gave to Labienus in VII.34.",blue,[
      visit("labienus/recruits","Agendicum","Recruits left behind",43,"Labienus leaves the new recruits and takes four legions toward Lutetia."),
      visit("labienus/seine","Lutetia","The island town","VII.57–58 · L6737–6765","A marsh blocks the advance. Labienus takes Melodunum and marches along the Seine toward Lutetia. News of his approach leads the enemy to burn the town."),
      visit("labienus/return","Agendicum","Back for the baggage",44,"Labienus returns to the baggage at Agendicum and moves on to join Caesar. This passage gives no town for their meeting."),
    ]),
  ];
  const passages = [];
  land.roads = [];
  function cut(from,to,reason) { passages.push({from,to,directed:true,break:reason}); }
  function march(from,to,bend) {
    const [x,y] = anchors[from], [u,v] = anchors[to];
    const via = [[Math.round((x+u)/2)+bend,Math.round((y+v)/2)-bend]];
    passages.push({from,to,directed:true,via});
    land.roads.push({kind:"track",points:[from,...via,to]});
  }
  cut("Boii","Land for the Boii","I.29 counts departures. I.28 gives the terms of settlement without directions or a headcount.");
  cut("Land for the Boii","Gergovia of the Boii","VII.9 names the town without locating it. The margin follows the account across six books.");
  cut("Genava","Bibracte","I.7 and I.23 frame an intervening journey to Italy and a return through the Alps.");
  cut("Bibracte","Samarobriva","V.24 takes up a different season of shortage.");
  cut("Samarobriva","Lutetia","VI.3 moves to another council after the winter campaign.");
  cut("Lutetia","Durocortorum","The two councils in VI.3 and VI.44 span a campaign and a Rhine crossing.");
  cut("Durocortorum","Agendicum","VI.44 assigns quarters. VII.10 resumes after Caesar has gone to Italy and returned.");
  march("Agendicum","Genabum",-12);
  march("Genabum","Avaricum",7);
  cut("Avaricum","Gergovia?","VII.32–36 intervenes with an Aeduan dispute, a division of command and a crossing of the Allier.");
  cut("Gergovia?","Alesia","VII.57 turns to Labienus and VII.63 to the council at Bibracte before the pursuit of VII.68.");
  cut("Alesia","Bibracte","VII.90 gives Caesar’s winter plan. VIII.2 opens a fresh march from Bibracte.");
  march("Agendicum","Lutetia",9);
  march("Lutetia","Agendicum",-10);
  return {name:"A home for the Boii",anchors,land,scene,passages,books:book(routes,sources),
    places:{settlements,estimates,titles,regions:{"Central Gaul":box,"Lists and census":[802,0,598,960]}},
    sources:[...sources,"https://www.naturalearthdata.com/downloads/50m-physical-vectors/50m-land/",
      "https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-rivers-lake-centerlines/"],
    geography:{chart:"land",survey:true,climate:"none",panels:{x:[802]},compass:[104,114],cartouche:[190,795],
      scale:{...fit.scale,label:"100 km in Gaul"}},
    note:"I.29 counts the Boii at departure. In I.28 the Aedui give them land. VII.9 names their Gergovia, and VII.17 says their grain runs out. The illustrated margin follows these passages without placing their town. Only the Arvernian Gergovia has a tentative position. The map uses Pleiades contributors’ representative points (CC BY 4.0), with Mont Beuvray for Bibracte, and modern Natural Earth shores and rivers. Bends join selected stages of VII.10–13 and VII.57–62 schematically. The figures and fields are imagined."};
}

// Read in the order of the clauses. In particular, the census paragraph
// reaches back past the grant. Its opening number is an earlier departure.
function timeline() {
  const tracks = [
    ["homes","A home","Who belongs",red],
    ["food","Grain","Who provides",green],
    ["count","A count","Whom it covers",blue],
  ].map(([id,label,sublabel,tint]) => ({id,label,sublabel,tint,kind:"thread"}));
  const chapters = [
    ["camp","I · Orders and lists",[
      ["grain","food","Two days left",7,"Within two days Caesar must issue grain. He changes course toward Bibracte, the well supplied town of the Aedui."],
      ["alive","count","About 130,000","I.26 · L1220–1231","Caesar reckons how many of his opponents remain alive after the battle. He describes a march to the Lingones while the Romans tend their wounded."],
      ["home","homes","Sent home",8,"Caesar tells the Helvetii, Tulingi and Latobrigi to go back and rebuild. The Rauraci appear in the lists but he leaves them out of this order."],
      ["allobroges","food","Grain for return",8,"Caesar orders the Allobroges to feed the people he sends back. He says that he fears a German occupation if the land lies empty."],
      ["grant","homes","Land for the Boii",8,"The Aedui ask to settle the Boii. Caesar allows it and the Aedui grant land. There is no count of recipients.","divergence"],
      ["rights","homes","Equal rights",8,grant],
      ["list","count","32,000 Boii",9,count+" The lists, written in Greek characters, give about 92,000 able to bear arms within the total.","discovery"],
      ["census","count","110,000 home",9,"The census Caesar orders counts people who returned to their own country. Subtracting them from those who set out cannot give a death toll."],
    ]],
    ["towns","VII · Two Gergovias",[
      ["town","homes","Their Gergovia",36,siege,"revelation"],
      ["march","food","Winter supplies","VII.10 · L5812–5826","To protect the Boii, Caesar risks a winter shortage. He presses the Aedui for supplies and sends messengers ahead."],
      ["corn","food","The Boii run out","VII.17 · L5947–5957",grain],
      ["flight","count","Scarcely 800",39,"Caesar describes the killing of women and children at Avaricum. Out of about 40,000, scarcely 800 reach Vercingetorix safely. This figure counts those who reached him."],
      ["stores","food","Full stores","VII.32 · L6246–6252","Caesar stays several days in the captured town. His soldiers now have plenty to eat."],
      ["division","count","Four and six",40,split,"divergence"],
      ["mountain","homes","The Arverni",41,"After five days on the march Caesar reaches the mountain town of Gergovia in the country of the Arverni. He must secure provisions before a siege."],
    ]],
    ["hosts","VII–VIII · The hosts at Alesia",[
      ["hosts","homes","The Mandubii",46,"The first thing Caesar tells us about Alesia is whose town it is. Vercingetorix heads there and Caesar follows."],
      ["rations","food","Barely 30 days",48,"Vercingetorix appeals for help. He speaks of 80,000 chosen men and reckons how long their grain might last. This is his estimate of supplies."],
      ["cattle","food","Cattle shared","VII.71 · L7012–7016","Vercingetorix distributes the cattle that the Mandubii brought into their town."],
      ["refusal","homes","The hosts expelled",52,"The defenders force the Mandubii out with their families. They ask for food and offer to become slaves. Caesar refuses admission. VII.79 turns to the relief force without telling us what became of the families.","divergence"],
      ["captives","count","About 20,000",55,"Caesar returns captives to the Aedui and Arverni. This figure tells us nothing about the families refused admission at Alesia."],
      ["winter","food","Grain on the Saône",55,"Caesar posts Cicero and Sulpicius at Cabillo and Matisco to procure grain. He plans to spend the winter at Bibracte."],
      ["departure","homes","Out of Bibracte",57,"The continuation, attributed to Hirtius, reports a departure from the town where Caesar had planned to winter. A new voice takes up the campaign."],
    ]],
  ];
  const events = [], segments = [], eras = [], ticks = [];
  for (const [i,[segment,label,rows]] of chapters.entries()) {
    const t0 = events.length + .5, t1 = t0 + rows.length;
    segments.push({id:segment,t0,t1,weight:rows.length,mode:"linear",breakAfter:i<chapters.length-1});
    eras.push({id:segment,segment,label,t0,t1});
    for (const [id,track,name,row,note,kind="milestone"] of rows) {
      const t = events.length + 1, date = locator(row).split(" · ")[0];
      events.push({id,track,segment,era:segment,t,readingOrder:t,name,date,kind,major:true,
        certainty:"canonical",...cite(row,note)});
    }
    for (const date of new Set(events.filter(e => e.segment === segment).map(e => e.date))) {
      const section = events.filter(e => e.segment === segment && e.date === date);
      ticks.push({segment,t:(section[0].t+section.at(-1).t)/2,label:date,major:true});
    }
  }
  const links = [
    ["grant","town","The same Boii","convergence","VII.9 looks back to the people settled after the Helvetian war."],
    ["town","mountain","One name twice","divergence","The town threatened in VII.9 belongs to the Boii. VII.34–36 takes Caesar to a town of the Arverni."],
    ["cattle","refusal","The same hosts","convergence","The people who brought cattle are the ones expelled with their families."],
    ["winter","departure","From plan to fact","convergence","VII.90 gives the intention. The continuation reports a departure from Bibracte."],
  ].map(([from,to,label,kind,note]) => {
    const locators = [from,to].map(key => events.find(e => e.id === key).locator);
    return {from,to,label,shortLabel:label,kind,...cite(locators.join(" and "),note)};
  });
  const chronology = {
    basis:"Follow the order of Caesar’s account. I.28 gives the Boii land before I.29 looks back to their departure. VII.9 recalls that settlement. After VII.90, VIII.2 belongs to the continuation attributed to Hirtius.",
    uncertainty:"A step advances one selected passage or clause. The breaks skip intervening chapters. Caesar gives no interval between the grant of land and equal rights, and no number of settlers.",
    travel:"Read across the upper line from the grant to the town of the Boii. The next Gergovia belongs to the Arverni. In VII.17 Caesar asks both hosts and settlers for grain.", refs:[0],
  };
  return {name:"Who comes home?",note:"At I.28 the Aedui give the Boii a home. Turn to I.29 and the count has gone back to the day they set out. Read the numbers against the towns and the grain above them. A break skips chapters. The steps follow the telling.",
    geography:{chart:"timeline",archetype:"chronicle",cartouche:[700,42],calendar:"Selected passages in reading order",
      annotations:[
        {at:[205,182],width:307,title:"A home elsewhere",text:"In I.28 three peoples must go back. The Aedui ask to keep the Boii, give them land and later grant equal rights."},
        {at:[617,343],width:281,title:"Whose Gergovia?",text:"VII.9 names the town of the Boii. The hill Caesar reaches in VII.36 belongs to the Arverni."},
        {at:[360,466],width:178,title:"A harvest gone",text:"I.28 · The Allobroges must feed those whose crops were destroyed."},
        {at:[648,601],width:245,title:"Who can spare grain?",text:"VII.17 · Caesar asks both peoples. The Boii soon run out. He says the Aedui lack zeal."},
        {at:[992,589],width:285,title:"The people who fed the town",text:"VII.71 · The Mandubii bring cattle. VII.78 · Forced out with their families, they beg the Romans for food."},
        {at:[193,707],width:308,title:"The first list counts 368,000",text:"I.29 · The Boii count among those who set out. The census counts only people who came home. Neither tells how many settled elsewhere."},
        {at:[974,849],width:309,title:"Which captives?",text:"VII.90 · Caesar sends captives back to the Aedui and Arverni. He leaves the fate of the Mandubii open."},
      ],tracks,events,links,eras,axis:{ticks},scale:{segments,xLeft:160,xRight:1340,breakGap:42},chronology},
    books:book([{name:"The Boii and their hosts",stops:events.map(e=>e.name),refs:[0],
      note:"Compare who gets land in I.28 with who supplies grain in VII.17. At Alesia the hosts themselves ask for food."}])};
}

// Neither Caesar’s intention in VII.10 nor his march to the other town
// in VII.36 is an arrival at Gergovia of the Boii.
function itinerary() {
  const travelers = [{id:"caesar",name:"Caesar",color:blue},{id:"vercingetorix",name:"Vercingetorix",color:red}];
  // Keep the marches on distinct rails. Within each column the numbered
  // steps, across both commands, follow the order of the passages.
  const stations = [
    ["arverni","The Arverni","After the snow","VII.8–9 · Caesar breaks through the snow in the Cevennes and surprises the Arverni."],
    ["vienna","Vienna","Cavalry","VII.9 · Fresh cavalry awaits Caesar here."],
    ["lingones","The Lingones","Winter quarters","VII.9 · Two legions are wintering here."],
    ["baggage","Agendicum","Two legions","VII.10 · The baggage stays behind."],
    ["senones","Vellaunodunum","The Senones","VII.11 · Caesar leaves Trebonius to finish the terms."],
    ["loire","Genabum","The Loire","VII.11 · Caesar burns Genabum and crosses the river."],
    ["hostages","Noviodunum","Hostages","VII.12–13 · The townspeople resume the fight before surrendering."],
    ["avaricum","Avaricum","The Bituriges","VII.17 and 32 · A shortage outside the town gives way to full stores inside."],
    ["bituriges","The Bituriges","The turn back","VII.9 · Vercingetorix returns to the country of the Bituriges."],
    ["boii","Gergovia of the Boii","First town","VII.9 · "+siege],
    ["woods","Camp in the woods","Scouts","VII.16 · Vercingetorix watches Caesar’s foraging parties."],
    ["decetia","Decetia","The Aedui","VII.33 · The dispute over the magistracy takes Caesar to Decetia."],
    ["allier","The Allier","Opposite banks","VII.34–35 · One commander breaks bridges. The other rebuilds one."],
    ["mountain","Arvernian Gergovia","Second town","VII.36 · The two armies occupy positions near the mountain town."],
  ].map(([id,name,sublabel,note],i) => ({id,name,sublabel,note,row:i+1}));
  const panels = [
    {id:"delay",label:"In Arvernian lands",unit:"day",min:0,max:2},
    {id:"first",label:"VII.9–17 · To the aid of the Boii",unit:"step",min:1,max:13},
    {id:"second",label:"VII.32–36 · Back to the Arverni",unit:"step",min:1,max:6},
  ];
  const samples = [], legs = [];
  const prior = new Map();
  function stop(panel,traveler,stationId,id,kind,label,row,note) {
    const {id:panelId,label:clock,unit} = panels[panel];
    const travelerId = travelers[traveler].id;
    const position = panel ? samples.filter(s => s.panelId === panelId).length+1 : 0;
    const item = {id,travelerId,stationId,panelId,clock,unit,order:samples.length+1,position,kind,label,
      evidence:"primary",...cite(row,note)};
    if (kind === "dwell") item.end = 2;
    const from = prior.get(travelerId);
    if (from) legs.push({from:from.id,to:id,locator:from.locator+" and "+item.locator,refs:[0],note,
      ...(from.panelId !== panelId || id==="march" ? {dashed:true} : {})});
    prior.set(travelerId,item);
    samples.push(item);
  }
  stop(0,0,"arverni","delay","dwell","Two days","VII.8–9 · L5771–5795","Caesar waits two days among the Arverni, then leaves Brutus in command. His promise to be away at most three days is a separate undertaking.");
  stop(1,0,"vienna","horse","arrival","Fresh cavalry","VII.9 · L5794–5798","He marches to Vienna and finds the cavalry he sent on ahead.");
  stop(1,0,"lingones","winter","arrival","Two legions","VII.9 · L5798–5804","Caesar speeds through Aeduan territory to the winter quarters of two legions among the Lingones.");
  stop(1,1,"bituriges","turn","arrival","Turn back",36,"Hearing of Caesar’s concentration of troops, Vercingetorix leads his force back into the country of the Bituriges.");
  stop(1,1,"boii","threat","arrival","Gergovia",36,siege);
  stop(1,0,"baggage","march","departure","To help the Boii","VII.10 · L5812–5826","Caesar sends messengers ahead and marches to aid the Boii. He leaves two legions and the baggage at Agendicum. There is no scene of his arrival at their town.");
  stop(1,0,"senones","ring","arrival","A siege line","VII.11 · L5828–5836","Two days measure the construction of the siege line. Envoys approach on the third day. Trebonius stays to finish negotiations.");
  stop(1,0,"loire","cross","arrival","Over the Loire",37,"It takes two days to reach Genabum. Caesar captures and burns the town, then takes his army over the Loire.");
  stop(1,1,"boii","withdraw","departure","Siege lifted","VII.12 · L5857–5859","Vercingetorix gives up the siege on hearing that Caesar has arrived. He marches to meet him. The translation supplies the name Gergovia in brackets.");
  stop(1,0,"hostages","envoys","stop","A surrender","VII.12–13 · L5858–5883","The townspeople ask for terms, then take courage at the sight of enemy cavalry. After the cavalry is routed the town surrenders.");
  stop(1,0,"avaricum","approach","arrival","A fertile district",38,"Caesar turns to Avaricum. He expects the capture of the fortified town to bring the Bituriges under his control.");
  stop(1,1,"woods","watch","arrival","A camp apart","VII.16 · L5936–5944","Vercingetorix follows Caesar and sets up camp fifteen miles from Avaricum, protected by woods and marshes.");
  stop(1,0,"avaricum","shortage","stop","A call for grain","VII.17 · L5947–5957",grain);
  stop(1,0,"avaricum","capture","stop","The fall","VII.28 · L6177–6187","Caesar describes the killing of women and children. Scarcely 800 of about 40,000 reach Vercingetorix in safety.");
  stop(2,0,"avaricum","rest","stop","Several days","VII.32 · L6246–6252","Caesar stays at Avaricum and provisions the army. He gives no exact length of stay.");
  stop(2,0,"decetia","judge","arrival","A dispute","VII.33 · L6275–6288","Caesar summons the Aeduan senate and the rivals for office to Decetia. He orders Cotus to resign.");
  stop(2,0,"allier","marching","arrival","Six legions",40,split);
  stop(2,1,"allier","bridges","stop","Bridges broken","VII.34–35 · L6301–6309","Vercingetorix breaks down the bridges. The armies march on opposite banks within sight of each other.");
  stop(2,0,"mountain","hill","arrival","Five days’ march","VII.35–36 · L6317–6331","Caesar rebuilds a bridge and crosses. The five days measure the march to the Gergovia of the Arverni. His next concern is grain.");
  stop(2,1,"mountain","height","stop","High ground","VII.36 · L6331–6336","When Caesar surveys the town, Vercingetorix already has his camp on the mountain nearby. The later mention gives no later arrival.");
  for (const panel of panels.filter(p => p.unit === "step")) assert.equal(samples.filter(s => s.panelId === panel.id).length,panel.max);
  return {name:"The two Gergovias",note:"Vercingetorix besieges the Boii. Caesar sets out to help them. When he finally reaches a Gergovia, it belongs to the Arverni. The two days in VII.9 measure a stay. After the break each step gives the next passage, including reports of things that happened earlier.",
    geography:{chart:"diagram",archetype:"itinerary",kicker:"Julius Caesar · The Gallic War",edition:"Everyman 702 · Book VII",
      subtitle:"Who reaches the Boii’s town?",
      spec:{title:"Which Gergovia?",work:title,ordinate:"stop-sequence",stations,travelers,panels,samples,legs,
        notes:["VII.9–12 · Vercingetorix besieges the town of the Boii. Caesar sends word and sets out to help.",
          "VII.34–36 · Caesar reaches a different Gergovia. Five days measure the march from the crossing."],
        colophon:"Only the opening bar measures a stay. Steps follow the telling. A crossing of lines need not mean a meeting."}},
    books:book()};
}

function write(sheetId, {anchors,...sheet}) {
  const dir = process.argv[2] || path.join("data",sheetId);
  const roads = sheet.land?.roads;
  if (roads) sheet.land.roads = roads.map(r => ({...r,points:r.points.map(p => anchors[p] || p)}));
  const {spec} = writeSheet(dir,{...common,...sheet,id:sheetId});
  if (anchors) {
    // The kit checks literal distances first. Preserve the same anchors for
    // the compiler, which resolves the site names on both ends of each leg.
    writeJSON(spec,{...JSON.parse(fs.readFileSync(spec)),anchors});
    for (const [key, value] of Object.entries(sheet.places.settlements)) value.at = key;
    for (const key of Object.keys(sheet.places.estimates)) sheet.places.estimates[key] = key;
    writeJSON(path.join(dir,"places.json"),sheet.places);
    writeJSON(path.join(dir,"land.json"),{...sheet.land,roads});
  }
  const {bytes} = weigh(spec), limit = plateLimit({geography:{...sheet.geography,...sheet.scene}});
  assert.ok(bytes < limit);
  console.log(sheetId,bytes,"of",limit);
}
for (const [suffix,build] of [["",map],["-timeline",timeline],["-itinerary",itinerary]]) {
  const sheetId = id + suffix;
  if (!process.argv[2] || path.basename(process.argv[2]) === sheetId) write(sheetId,build());
}
