// node tools/generators/marco-polo.js [data/marco-polo[-VIEW]]
// Yule and Cordier. Line numbers include the Project Gutenberg headers.
// The arc in the upper margin counts the chapters from Etzina to Bargu.
// Its two ends are different utterances at the same point on the map.
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const { compile } = require("../data");
const { plateLimit, renderThumbSVG } = require("../build");
const { writeJSON, writeSheet } = require("../kit/write");
const { project, fitProjection } = require("../fit-projection");
const { shores, streams } = require("../kit/map");
const { line, stroke, shape, ribbon, group, place, smooth, ring, box, times, round, arrow, arch } = require("../kit/shapes");
const { person } = require("../kit/figures");
const plate = require("../../data/plates/history.json")["book-of-marco-polo"];
const companion = "marco-polo";
const title = "The Book of Ser Marco Polo";
const shared = { companion, title, author:"Marco Polo with Rustichello of Pisa", category:"Literary & historical" };
const volumes = plate.sources.slice(0,2).map(s => s[1]);
const books = (limits, routes = [], sources = volumes) => [{title, limits, routes, sources}];
const marginHeight = 310;
const ruby = "#a53828", blue = "#225979", amber = "#d9a443", pale = "#f5e7bd", brown = "#613b29";

// Cite by line as well as chapter so the editorial notes keep their own voice.
function passage(locator, note) {
  return { locator, note, refs:[locator.startsWith("II ·") ? 1 : 0] };
}
const stay = passage("I · I.XLIV · L24397–24402",
  "The last lines at Campichu name Maffeo and Marco on a mission. They stay a whole year. In the next sentence the teller offers to take the reader north.");
const variant = passage("I · I.XLIV · note 5 · L24552–24554",
  "Yule follows Pauthier for the mission. The G. Text adds Nicolo and gives the party private business.");
const caracoron = passage("I · I.XLVI · L24664–24669",
  "A few lines about Caracoron open a history of how the Tartars came to power. The chapter makes no claim that Marco visited the city.");
const resume = passage("I · I.LVI · L27082–27086",
  "Having reached the ocean, the narrator invites the reader back to Campichu. He describes no ride back. The next chapter starts east from the same place.");
const princes = passage("II · IV.II · L25068–25076",
  "Caidu draws near Caracoron. The two princes waiting there are Nomogan, the Kaan’s son, and George, Prester John’s grandson. Marco has no part in this scene.");
const west = passage("II · II.XXXV · L1388–1394",
  "The Emperor sends Marco on business in the western provinces. Here the book names the traveller and gives him four months on the road west from Cambaluc.");
const names = ["XLV","XLVI","XLVII","XLVIII","XLIX","L","LI","LII","LIII","LIV","LV","LVI"];

// Two illuminations, a pair of figures on the left and a writing hand’s
// emblem on the right. Dress, gate, book and pen are imagined.
function travellers() {
  return group(
    arch(-88,-157,176,157,{style:"pointed",tint:blue}),
    arch(-79,-147,158,147,{style:"pointed",tint:pale}),
    times(2,i => group(
      shape(box(i ? 77 : -93,-80,16,80),"masonry",amber),
      shape(box(i ? 72 : -98,-86,26,9),"roof",ruby),
      shape(box(i ? 70 : -100,-7,30,9),"roof",ruby))),
    person(-29,0,{scale:6.5,dress:"robe",pose:"hold",hat:"hood",hold:"staff",tint:blue}),
    person(25,0,{scale:6.5,dress:"cloak",pose:"point",hat:"cap",tint:ruby,hatTint:brown}),
    line([[-113,2],[112,2]],2.4), line([[-92,7],[89,7]],1));
}
function quill() {
  const leaf = height => smooth([[0,height],[-35,height-15],[-112,height-14],[-87,-81+height],
    [-26,-81+height],[0,height-70]],9,true);
  const page = group(
    shape(leaf(6),"roof",ruby), shape(leaf(0),"interior",pale),
    times(4,i => stroke([[-81-3*i,-66+11*i],[-37,-66+11*i],[-13,-61+11*i]],"scaffold",brown)),
    stroke([[-94,-22],[-55,-22]],"scaffold",brown));
  return group(page,place(page,0,0,{flip:true}),
    shape([[-45,-19],[-34,-40],[-21,-67],[-2,-119],[13,-138],[10,-126],[23,-146],[38,-155],
      [56,-158],[46,-125],[35,-112],[39,-126],[29,-103],[15,-92],[22,-107],[-11,-76],[-27,-46]],"roof",blue),
    shape(ribbon(smooth([[-47,-18],[-22,-72],[13,-116],[56,-158]]),4,.8),"metal",amber),
    times(7,i=>line([[-15+8*i,-83-9*i],[-9+8*i,-99-9*i]],.75,"wall",1.35)));
}
// The illuminated strip has its own paper and gilt frame, independent
// of the map mask. Its two endpieces share the quill's blue and gold.
function manuscript() {
  const border = d => [[46,d],[1354,d],[1400-d,46],[1400-d,marginHeight-34],
    [1366,marginHeight-d],[34,marginHeight-d],[d,marginHeight-34],[d,46]];
  const sprig = group(
    shape([[-5,0],[7,-4],[49,-2],[75,0],[49,2],[7,4]],"metal",amber),
    times(2,i=>place(group(
      shape([[0,0],[15,-9],[29,-9],[22,-4],[10,0]],"roof",blue),
      shape([[26,0],[39,-6],[49,-6],[42,-2]],"roof",ruby)
    ),0,0,{turn:i*180})),
    shape(ring(0,0,7,7,8),"metal",amber),
    shape(ring(0,0,4,4,8),"roof",ruby));
  return group(
    shape(box(0,0,1400,marginHeight),"masonry","#e7c988"),
    shape(border(17),"foundation",blue),
    shape(border(21),"metal",amber),
    shape(border(24),"interior","#fbefcf"),
    times(2,i=>group(
      place(sprig,i ? 1300 : 100,22,{flip:!!i}),
      place(sprig,i ? 1300 : 100,marginHeight-22,{flip:!!i}))));
}
function flourish() {
  const leaf = group(
    shape([[0,0],[13,-2],[39,0],[13,2]],"metal",amber),
    shape([[0,0],[8,-8],[22,-11],[16,-5]],"roof",blue),
    shape([[0,0],[8,8],[22,11],[16,5]],"roof",blue));
  return group(
    shape([[-91,0],[0,-2],[91,0],[0,2]],"metal",amber),
    leaf,place(leaf,0,0,{flip:true}),
    shape([[0,-10],[12,0],[0,10],[-12,0]],"metal",amber),
    shape(ring(0,0,4,4,8),"roof",ruby));
}
function margin(titles) {
  const chapter = n => [312+n*62, 184-121*Math.sin(n*Math.PI/12)];
  const arc = times(49,i=>chapter(i/4));
  const band = group(
    shape(arrow(arc,{tail:13,neck:9,head:33,length:27}),"roof",ruby),
    stroke(arc,"scaffold",brown),
    times(12,i=>{
      const [x,y] = chapter(i+.5);
      titles[names[i]] = [x,round(y-17),0,15,"chamber"];
      // Distinguish the Caracoron history and the return even in the ink style.
      const turn = names[i]==="XLVI" || names[i]==="LVI";
      return group(shape(ring(x,y,10,10,12),"metal",amber),
        turn ? shape(ring(x,y,7,7,4),"roof",blue) : shape(ring(x,y,5,5,12),"interior",pale));
    }));
  return group(manuscript(),place(travellers(),172,203),place(quill(),1209,209),band,
    place(flourish(),404,236),place(flourish(),964,236));
}
function map() {
  // Mercator at the Silk Road frame’s 10.5 units per degree, moved down
  // 130 units for the illuminated chapter strip. All controls are modern.
  const projection = {kind:"mercator",kx:10.5,ky:10.5,offset:[7,1002.75]};
  const frame = {box:[0,marginHeight,1400,960-marginHeight],at:(lon,lat)=>project(projection,{lon,lat}).map(round)};
  const anchors = {}, settlements = {}, estimates = {}, refs = {}, controls = [];
  const sources = plate.sources.map(s=>s[1]);
  const natural = sources.push("https://www.naturalearthdata.com/downloads/50m-physical-vectors/")-1;
  const license = sources.push("https://creativecommons.org/licenses/by/4.0/")-1;
  function mark(name, offset, kind = "city", minZoom = 1) {
    const [,,,source,lon,lat] = plate.places.find(r=>r[0]===name);
    const at = anchors[name] = frame.at(lon,lat);
    controls.push({id:name, at,lon,lat});
    refs[name] = source-1;
    if (offset) settlements[name] = {at, offset, major:minZoom===1, kind,minZoom};
    else estimates[name] = at;
  }
  mark("Venice",[8,-21],"port");
  mark("Genoa",[-12,16],"port",1.65);
  mark("Constantinople",[-18,-8],"port");
  mark("Soldaia",[10,-11],"port");
  mark("Bocara",[16,-6]);
  mark("Trebizond",[15,7],"port");
  mark("Negropont",[-14,20],"port");
  mark("Acre",[16,-6],"port");
  mark("Jerusalem",[16,15],"city",1.65);
  mark("Campichu",[-22,6],"capital");
  mark("Caracoron"); // Kharkhorin gives a vicinity only.
  mark("Cambaluc",[15,-11],"capital");
  mark("Yanju",[-12,-9]);
  mark("Kinsay",[-12,10]);
  mark("Zayton",[-15,7],"port");
  assert.equal(sources[refs.Zayton],"https://www.geonames.org/1797353/");
  const fit = fitProjection({kind:projection.kind,controls,barAtLatitude:35,scale:{distance:1000,units:"km"}});
  assert.ok(fit.maxResidual < .1 && !fit.inversions.length);
  const titles = {
    "Campichu · XLIV":[172,245,0,24,"polity"],
    "Marco and Maffeo stay a year":[172,272,0,19,"chamber"],
    "Twelve chapters north":[684,140,0,23,"polity"],
    "Who returns to Campichu?":[684,183,0,31,"chamber"],
    "The narrator":[684,248,0,48,"warning"],
    "Campichu · LVI":[1209,245,0,24,"polity"],
    "“Let us, then, return”":[1209,272,0,22,"chamber"],
    "Prologue · Two brothers":[223,377,0,21,"polity"],
    "Marco joins them at Venice":[223,406,0,19,"chamber"],
    "Three years here":[711,580,0,18,"chamber"],
    "Caracoron":[1087,408,0,23,"warning"],
    "Nomogan and George · IV.II":[1087,479,0,20,"chamber"],
    "A year · I.XLIV":[991,590,0,18,"chamber"],
    "Four months west":[1241,586,0,18,"chamber"],
    "The book resumes · III.IV":[1065,739,0,17,"chamber"],
    "Sea of India":[921,895,0,21,"sea"],
  };
  const passages = [], roads = [];
  function road(from,to,via,mode="sea") {
    passages.push({from,to,via,mode,directed:true});
    roads.push({points:[anchors[from],...via,anchors[to]],kind:mode==="land"?"road":"sealane",minZoom:1});
  }
  function cut(from,to,reason) { passages.push({from,to,directed:true,break:reason}); }
  road("Constantinople","Soldaia",[[325,506],[361,494]]);
  cut("Soldaia","Bocara","Prologue II–III. Between the crossing and Bocara the brothers have already crossed a desert.");
  cut("Bocara","Acre","Prologue III–IX. The brothers go to the Kaan before returning to the Mediterranean.");
  road("Acre","Negropont",[[322,639],[277,627],[262,607]]);
  road("Negropont","Venice",[[250,596],[237,620],[202,621],[190,596],[190,566],[152,527],[135,494]]);
  road("Venice","Acre",[[146,503],[200,569],[196,595],[213,631],[270,650],[354,653]]);
  road("Acre","Jerusalem",[[379,643]],"land");
  road("Jerusalem","Acre",[[374,643]],"land");
  cut("Acre","Trebizond","Prologue X–XVIII. The embassy to the Kaan and the long sea voyage intervene before the three appear at Trebizond.");
  road("Trebizond","Constantinople",[[394,519],[358,515],[331,520]]);
  road("Constantinople","Negropont",[[289,538],[279,558]]);
  cut("Genoa","Campichu","Prologue to I.XLIV. From the writing of the book to a stay on a mission.");
  cut("Campichu","Caracoron","I.XLIV–XLVI. The narrator takes the reader north. A visit by the Polos is unconfirmed.");
  cut("Caracoron","Campichu","I.LVI. The narrator resumes at Campichu after describing the northern sea.");
  cut("Campichu","Cambaluc","I.LVI to II.XXXV. A later chapter names Marco as the traveller.");
  cut("Cambaluc","Yanju","II.XXXV to LXVIII. Marco travels west. The account of Yanju comes separately.");
  cut("Yanju","Kinsay","II.LXVIII to LXXVI. The later claim of a visit to Kinsay supplies no route from Yanju.");
  cut("Kinsay","Zayton","II.LXXVI to LXXXII. The directions to Zayton start from Fuju.");
  cut("Zayton","Caracoron","III.IV to IV.II. The subject shifts from the sea to Caidu’s campaign.");

  const when = (id,label)=>({label,hash:"#marco-polo-timeline?event="+id});
  const dwell = (id,label)=>({label,hash:"#marco-polo-itinerary?item="+id});
  const visit = (id,place,label,p,links) => ({id,place,label,...p,refs:[...p.refs,refs[place]],links});
  function route(name,time,note,visits) {
    return {name, time, note, major:true, visits, stops:visits.map(v=>v.place),
      refs:[...new Set(visits.flatMap(v=>v.refs)),natural,license]};
  }
  const reading = route("The narrator","Prologue to Book IV",
    "Each step turns a page. Two passages mention Campichu and two mention Caracoron. Look for the people each passage names.",[
    visit("book/writing","Genoa","A book in prison",passage("I · Prologue · L12510–12515",
      "In prison at Genoa in 1298, Marco has Rusticiano of Pisa put his account into writing.")),
    visit("book/stay","Campichu","A year on a mission",stay,
      [when("year","The year"),when("nicolo","Yule’s variant"),dwell("campichu","The stay")]),
    visit("book/history","Caracoron","The history opens",caracoron,
      [when("city","The change of subject"),when("kaan","Chinghis becomes Kaan")]),
    visit("book/return","Campichu","The narrator returns",resume,
      [when("return","The invitation"),when("east","Five marches east")]),
    visit("book/west","Cambaluc","Four months west",west,[dwell("west","On the road")]),
    visit("book/yanju","Yanju","A disputed office",passage("II · II.LXVIII · L8956–8965 and note 3, L9052–9069",
      "The book gives Marco three years governing Yanju. Yule discusses a reading in which he simply stayed there and doubts the grander title of Governor-General.")),
    visit("book/kinsay","Kinsay","The queen’s letter",passage("II · II.LXXVI · L10609–10627",
      "The queen wants Bayan to pass her plea to the Kaan. Her document gives Kinsay 12,000 bridges. The narrator says Marco later saw the city for himself. He never credits Marco with counting the bridges.")),
    visit("book/port","Zayton","Back to the port",passage("II · II.LXXXII · L13063–13075 and III.IV · L14434–14440",
      "The instructions take the reader five days from Fuju to Zayton. Later the teller says Marco never visited the region just described at sea and takes up the book again at this port.")),
    visit("book/princes","Caracoron","Nomogan and George",princes,[when("city","The first description")]),
  ]);
  const brothers = route("Nicolas and Maffeo","Prologue I–IX",
    "The brothers cross the Black Sea and later make their way back to Venice. Young Marco joins them on the next journey.",[
    visit("brothers/crossing","Constantinople","A disputed year",passage("I · Prologue I · L12526–12549",
      "The brothers already have their wares from Venice. For their crossing to Soldaia, Yule prints 1260 in place of the 1250 he finds in the chief texts.")),
    visit("brothers/jewels","Soldaia","Across the sea",passage("I · Prologue I · L12526–12533",
      "Nicolas, Marco’s father, and Maffeo, his uncle, take jewels across the sea to Soldaia.")),
    visit("brothers/wait","Bocara","Unable to leave",passage("I · Prologue III · L12943–12952",
      "In Bocara the brothers can neither go forward nor turn back. They spend three years there and meet envoys bound for the Kaan."),[dwell("bocara","Three years")]),
    visit("brothers/legate","Acre","The Pope has died",passage("I · Prologue IX · L13250–13262",
      "In April 1269 the brothers come to Acre. The legate tells them to wait for the election of a new Pope.")),
    visit("brothers/home","Negropont","A sea passage",passage("I · Prologue IX · L13263–13265",
      "The brothers leave Acre for Negropont and continue by sea to Venice.")),
    visit("brothers/son","Venice","A son of fifteen",passage("I · Prologue IX · L13265–13269",
      "Nicolas finds his wife dead and his son Marco fifteen years old. The brothers wait a couple of years.")),
  ]);
  const family = route("The three Polos","Prologue X–XVIII",
    "Marco leaves Venice with the brothers. The break between Acre and Trebizond holds the embassy to the Kaan and the voyage with Cocachin.",[
    visit("family/depart","Venice","Marco joins them",passage("I · Prologue X · L13320–13324",
      "The brothers decide to wait no longer. They take Marco with them to Acre.")),
    visit("family/permission","Acre","A request",passage("I · Prologue X · L13323–13327",
      "The travellers ask the legate for permission to fetch oil in Jerusalem.")),
    visit("family/oil","Jerusalem","Oil for the Kaan",passage("I · Prologue X · L13325–13329",
      "The Polos take oil from the lamp at the Sepulchre for the Kaan.")),
    visit("family/back","Acre","Back with the oil",passage("I · Prologue X · L13327–13329",
      "The three return from Jerusalem with the oil. Here the book gives the journey back to Acre as plainly as the journey out.")),
    ...["Trebizond","Constantinople","Negropont","Venice"].map((city,i)=>visit("family/"+city.toLowerCase(),city,
      ["After Kiacatu","On the way home","A familiar passage","Venice in 1295"][i],
      passage("I · Prologue XVIII · L14086–14089",[
        "After leaving Kiacatu the travellers reach Trebizond. The prologue has just recounted their voyage escorting Cocachin.",
        "This time Constantinople comes between Trebizond and Negropont on the way home.",
        "Marco now shares the passage from Negropont to Venice that the brothers made in chapter IX.",
        "The prologue ends the journey at Venice in 1295. Its opening has already carried the reader forward to prison in Genoa.",
      ][i]))),
  ]);
  const [x,y] = anchors.Caracoron;
  return {
    name:"Back to Campichu",anchors,sources,passages,layout:"dense",
    geography:{chart:"land",panels:{y:[marginHeight]},cartouche:[220,774],compass:[624,846],
      climate:"none",scale:{...fit.scale,label:"1,000 km at 35° N"}},
    note:"Who returns to Campichu after twelve chapters in the north? Follow the arc from the two travellers to the pen. On the map the narrator turns pages without drawing a road. Compare the return from Jerusalem with the return from Caracoron.",
    scene:group(margin(titles), shape(ring(x,y,12,12,24),"metal",ruby),shape(ring(x,y,8,8,22),"interior",pale)),
    land:{coast:shores(frame,earth.land),lakes:shores(frame,earth.water),
      rivers:streams(frame,earth.rivers),roads},
    places:{settlements,estimates,titles,regions:{
      "The twelve chapters":[0,0,1400,marginHeight],"The brothers":[48,404,461,321],"The two returns":[888,326,488,494]}},
    books:books("Yule and Cordier, both volumes. The arc counts Book I, XLV–LVI. Clothing, gate, pen and book are imagined. Modern GeoNames points (CC BY 4.0) give approximate locations. The open ring uses Kharkhorin near Karakorum. Zayton follows coastal Quanzhou. Modern shores and rivers come from Natural Earth. The prologue routes join named places schematically. No mileage follows from their bends.",
      [reading,brothers,family],sources),
  };
}
function timeline() {
  const tracks = [
    ["voice","The reader","Directions",ruby],
    ["history","The Kaans","War and rule",blue],
    ["custom","Descriptions","Houses to hawks","#906423"],
    ["polo","The Polos","Named at rest","#376548"],
  ].map(([id,label,sublabel,tint])=>({id,label,sublabel,tint,kind:"thread"}));
  const events = [];
  function point(id,track,t,name,p,kind="milestone",date) {
    events.push({id, name, track, t, date, kind, major:true, segment:"north",
      readingOrder:events.length+1,books:[title],...p});
  }
  function chapter(number,name,lines,note,track="history",kind) {
    const part = names[number-45];
    point(part.toLowerCase(),track,number,name,passage("I · I."+part+" · L"+lines,note),kind);
  }
  point("year","polo",44,"Marco and Maffeo",stay,"milestone","One year");
  point("north","voice",44,"North with the reader",passage("I · I.XLIV · L24400–24402",
    "The last sentence changes the travelling party. The promise is to take “you” sixty days north."),"divergence");
  point("nicolo","polo",44,"Nicolo in note 5",variant,"revelation","G. Text");
  chapter(45,"Etzina","24564–24578",
    "The voice addresses a rider. Twelve days bring you to Etzina, where you must provision for forty days of desert. The province beyond it goes unnamed here.","voice");
  point("city","history",46,"Caracoron",caracoron,"divergence");
  point("kaan","history",47,"Chinghis chosen",passage("I · I.XLVII · L25461–25470",
    "The story goes back to the election of Chinghis Kaan. The narrator gives the year as 1187 and turns to his conquests."));
  chapter(48,"The summons","25545–25558",
    "Prester John’s message enrages Chinghis. He musters his forces and warns Prester John to defend himself.");
  chapter(49,"The split cane","25584–25608",
    "At Tanduc the astrologers give each half of a split cane the name of one of the rivals. The half called Chinghis rises above the other.");
  chapter(50,"Prester John falls","25731–25737",
    "After two days of rest the armies fight. In this telling Chinghis wins and Prester John dies.","history","battle");
  chapter(51,"Cublay reigns","25804–25816",
    "The teller lists rulers down to Cublay, whom he calls the sixth and the strongest. He promises to show the extent of Cublay’s power.");
  chapter(52,"Felt houses","26189–26198",
    "The story turns to the annual movement between winter plains and summer pastures. The narrator describes round houses that go with their owners.","custom","divergence");
  chapter(53,"Natigay","26398–26409",
    "Natigay watches over children, cattle and crops in this account. At meals the household greases the mouths of figures made from cloth and felt.","custom");
  chapter(54,"Bows and armour","26594–26602",
    "The narrator praises archery, describes armour of hardened hide and turns to how soldiers find food on the march.","custom");
  chapter(55,"Marks on cattle","26913–26924",
    "A list of punishments for theft leads to a description of owners’ brands on animals sent to graze without a keeper.","custom");
  point("bargu","custom",56,"Beyond Bargu",passage("I · I.LVI · L27054–27080",
    "Beyond Caracoron comes the plain of Bargu. Beyond the plain are the ocean and the mountains where the Kaan sends for peregrines."));
  point("return","voice",56,"Campichu again",resume,"convergence");
  point("east","voice",57,"East to Erguiul",passage("I · I.LVII · L27333–27338",
    "Five marches east from Campichu take the reader to Erguiul. The new direction begins with another “you”."),"divergence");
  function join(from,to,kind,label,note) {
    const locator = [from,to].map(id=>events.find(e=>e.id===id).locator).join(" and ");
    return {from,to,kind,label,books:[title],...passage(locator,note)};
  }
  const links = [
    join("year","north","divergence","From them to you",
      "Maffeo and Marco are the last named travellers before the narrator addresses the reader."),
    join("xlv","city","divergence","From road to history",
      "Etzina ends on a promise to name a province. The next chapter opens on a city and begins a history."),
    join("xlix","l","foreshadow","An omen",
      "The movement of the cane anticipates the battle’s outcome."),
    join("li","lii","divergence","From rulers to tents",
      "The present reign gives way to the movements of people and houses through the seasons."),
    join("bargu","return","convergence","Back on the page",
      "The northern sea and Campichu share chapter LVI. The narrator changes the subject in a sentence."),
  ];
  const chronology = {
    basis:"Each step on the axis is one chapter of Book I in Yule and Cordier. Switch to passage order to separate the invitations to travel from the stay and from the falcon country.",
    travel:"Twelve chapters after XLIV, the narrator returns to Campichu. The line for the Polos stays empty through the history of the Kaans. In II.XXXV the book explicitly sends Marco west from Cambaluc.",
    uncertainty:"Yule’s notes to XLIV and LVI give different parties and different distances. The promise of sixty days cannot date a northern journey for Marco.",
    refs:[0,1],
  };
  return {
    name:"Twelve chapters north",sources:volumes,
    note:"Read across the changes of voice. The history begins at Caracoron. When the chapter numbers reach LVI, the teller brings us back to Campichu. The last named stay is still in XLIV.",
    geography:{chart:"timeline",archetype:"chronicle",calendar:"Book I · chapters",cartouche:[700,42],
      chronology,events,tracks,links,
      scale:{unit:"chapter",xLeft:154,xRight:1360,segments:[{id:"north",t0:43,t1:58,mode:"linear",weight:1}]},
      axis:{ticks:["XLIV",...names,"LVII"].map((label,i)=>({t:44+i,label,major:true,segment:"north"}))},
      annotations:[
        {at:[715,201],width:365,title:"“Let us, then, return”",text:"Between the last lines of XLIV and LVI the book turns north, looks back to Chinghis and reaches the ocean."},
        {at:[878,403],width:266,title:"The date in the story",text:"XLVII gives 1187 for the choice of Chinghis. It supplies no date for Marco."},
        {at:[398,620],width:312,title:"Forty days twice?",text:"LVI, note 1. Yule prints two stretches of forty days. He also reports one stretch of forty or sixty days with an uncertain starting point."},
        {at:[858,803],width:372,title:"The last named stay",text:"Marco and Maffeo stay a year in Campichu. The G. Text adds Nicolo. None of them is said to ride back from the ocean.",kind:"warning"},
      ],
      dynamic:{defaultProjection:"story",projections:["story","reading"],bookOrder:[title],timeUnit:"Chapter",presets:[
        {id:"chapters",label:"Book I",projection:"story"},
        {id:"passages",label:"Passage order",projection:"reading"},
        {id:"compare",label:"Reader and Polos",projection:"story",trackIds:["voice","polo"]},
      ]}},
    books:books("The horizontal measure is chapters of Book I, XLIV–LVII. The dates and customs are those of the telling. The book gives several changes of subject within one chapter.",
      [{name:"The northern chapters",stops:events.map(e=>e.name),refs:[0],
        note:"Book I, XLIV–LVII. Read the year at Campichu, the invitation north, the account of the Kaans and the return in the last lines of LVI."}],[volumes[0]]),
  };
}

function itinerary() {
  const travelers = [
    {id:"prologue",name:"Maffeo’s journeys",color:blue,
      note:"Maffeo first travels with his brother Nicolas. Marco joins his father and uncle at Venice."},
    {id:"pair",name:"Marco and Maffeo",color:ruby,note:"The two names in the printed account of the year at Campichu."},
    {id:"voice",name:"The narrator",color:"#854878",note:"Only the narration returns from the north."},
    {id:"marco",name:"Marco",color:"#366c49",note:"The traveller named on the western mission and in the account of Samara."},
  ];
  const panels = [
    {id:"bocara-years",label:"At Bocara",unit:"year"},
    {id:"prologue",label:"In the prologue",unit:"step"},
    {id:"year",label:"At Campichu",unit:"year"},
    {id:"reading",label:"As the book unfolds",unit:"step"},
    {id:"weather",label:"At Samara",unit:"month"},
  ];
  const samples = [], stations = [], legs = [];
  function stop(panel,travelerId,id,place,sublabel,label,kind,p,end) {
    const {id:panelId,label:clock,unit} = panels[panel];
    // The same rail must hold the journey back and the narrative return.
    let station = stations.find(s=>s.name===place);
    if (!station) {
      station = {id:"at-"+id,name:place,row:stations.length+1,sublabel,note:p.locator+" · "+p.note};
      stations.push(station);
    }
    const position = unit==="step" ? 1 + samples.filter(s=>s.panelId===panelId).length : 0;
    samples.push({id,stationId:station.id,place,row:station.row,order:samples.length+1,panelId,clock,unit,position,end,
      label,kind,travelerId,books:[title],evidence:"primary",...p});
  }
  stop(0,"prologue","bocara","Bocara","The two brothers","Three years","dwell",
    passage("I · Prologue III · L12943–12952",
      "Nicolas and Maffeo can neither go on nor turn back. They stay three years in Bocara. The young Marco has yet to join them."),3);
  stop(1,"prologue","depart","Venice","Marco joins them","Three set out","departure",
    passage("I · Prologue X · L13320–13324",
      "The two brothers have come back from their first journey. Now they take Marco with them."));
  stop(1,"prologue","permission","Acre","Oil for the Kaan","With the legate","arrival",
    passage("I · Prologue X · L13323–13327",
      "The three go back to Acre and seek permission to go to Jerusalem."));
  stop(1,"prologue","oil","Jerusalem","The Sepulchre","They fetch oil","stop",
    passage("I · Prologue X · L13325–13329",
      "The Kaan had asked for oil from the lamp. The legate gives permission and the three obtain the oil."));
  stop(1,"prologue","back","Acre",null,"With the oil","arrival",
    passage("I · Prologue X · L13328–13329",
      "The three return to Acre with the oil. Compare the very different return to Campichu in the last sentence of I.LVI."));
  stop(2,"pair","campichu","Campichu","Marco and Maffeo","One year","dwell",stay,1);
  stop(3,"voice","history","Caracoron","A history opens","A description","report",caracoron);
  stop(3,"voice","resume","Campichu",null,"The narrator","report",resume);
  stop(3,"marco","west","Cambaluc","The Kaan sends him","Four months west","departure",west);
  stop(4,"marco","samara","Samara","Contrary winds","Five months","dwell",
    passage("II · III.X · L16019–16027",
      "In the kingdom of Samara the weather keeps Marco from sailing on for five months. The account of the delay stands apart from the prologue’s sailing times."),5);
  function leg(from,to,note,dashed=false) {
    const [a,b] = [from,to].map(id=>samples.find(s=>s.id===id));
    legs.push({from,to,note,dashed,books:[title],locator:a.locator+" and "+b.locator,refs:[...new Set([...a.refs,...b.refs])]});
  }
  leg("bocara","depart","Prologue III–X. The brothers visit the Kaan and return to Venice. Marco joins them there.",true);
  leg("depart","permission","Prologue X. Marco goes with the brothers from Venice to Acre.");
  leg("permission","oil","Prologue X. The legate lets the travellers go to Jerusalem.");
  leg("oil","back","Prologue X. They carry the oil back to Acre.");
  leg("history","resume","I.XLVI–LVI. The book moves from a history to a return in the telling. Marco’s whereabouts remain open.",true);
  leg("west","samara","II.XXXV and III.X. The book makes many changes of scene before Marco’s delay on the island.",true);
  const name = "Who stayed a year?";
  const limits = "Yule and Cordier. Follow selected passages in the order of the book. The same place keeps its row each time it appears. Each stay starts its own count. The prologue already tells of journeys described later. Dashed lines mark gaps in the account or changes of subject.";
  return {name,sources:volumes,
    note:"At Acre the travellers come back with oil. At Campichu the narrator comes back to a place in the book. Look for the single year beside the names of Marco and Maffeo.",
    geography:{chart:"diagram",archetype:"itinerary",kicker:"Marco Polo",subtitle:"Three stays in two volumes",edition:"Yule and Cordier",
      spec:{title:name,work:title,edition:"Yule and Cordier",ordinate:"stop-sequence",travelers,panels,stations,samples,legs,
        notes:["I.XLIV names two travellers. Yule’s note 5 adds Nicolo in the G. Text.",
          "II.XXXV counts travel west. III.X counts time ashore."],
        colophon:"Read down in book order. Each bar starts at zero. The narrator returns to Campichu in chapter LVI."}},
    books:books(limits)};
}

// Modern ground only, simplified from Natural Earth v5.1.2 within
// [-1,3,133,55] via tools/kit/map.trace. ne_50m_land (reach .16,
// islands .25, Caspian interior ring), and ne_50m_rivers_lake_centerlines
// (.15, major courses of the Mediterranean, Black Sea, Caspian and Asia).
const earth = {
  "land": [
    [[117.31,8.44], [119.22,10.48], [119.5,11.35], [119.53,11.1], [119.69,10.5]],
    [[122.5,11.62], [123.16,11.54], [123.12,11.29], [122.77,10.82], [122.05,10.51], [122.1,11.68], [121.92,11.85]],
    [
      [123.13,9.06], [122.41,9.69], [122.47,9.96], [122.86,10.09], [122.97,10.84], [123.26,10.99], [123.57,10.78],
      [123.16,9.86], [123.32,9.27]
    ],
    [
      [124.57,11.34], [125.03,11.21], [125.27,10.31], [124.99,10.37], [125.02,10.12], [124.78,10.17],
      [124.74,10.88], [124.45,10.92], [124.31,11.49]
    ],
    [[125.24,12.53], [125.54,12.19], [125.75,11.07], [125.43,11.11], [125.03,11.34], [125,11.76], [124.29,12.57]],
    [[120.7,13.48], [121.2,13.43], [121.54,13.09], [121.39,12.3], [121.16,12.24], [120.34,13.41]],
    [
      [23.85,35.54], [25.73,35.35], [25.79,35.12], [26.29,35.31], [26.17,35.02], [24.8,34.93], [23.59,35.26],
      [23.57,35.53]
    ],
    [[23.42,38.96], [24.13,38.65], [24.28,38.22], [24.59,38.12], [24.21,38.12], [22.88,38.85]],
    [[34.46,35.59], [33.94,35.29], [34.05,34.99], [32.69,34.65], [32.3,35.08]],
    [[3.15,39.79], [3.46,39.7], [3.15,39.33], [2.63,39.56], [2.37,39.61], [2.78,39.85], [3.16,39.97]],
    [
      [126.01,9.32], [126.3,8.95], [126.14,8.6], [126.46,8.2], [126.58,7.25], [126.19,6.85], [126.19,6.31],
      [125.69,7.26], [125.38,6.69], [125.67,6.23], [125.46,5.66], [125.29,5.63], [125.23,6.07], [124.98,5.87],
      [124.21,6.23], [123.98,6.93], [124.21,7.4], [123.48,7.76], [123.39,7.41], [122.62,7.76], [122.03,6.93],
      [121.92,7.2], [122.34,8.03], [122.91,8.16], [123.43,8.7], [123.85,8.43], [123.75,8.06], [124.16,8.2],
      [124.4,8.6], [124.73,8.56], [124.87,8.97], [125.5,9.01], [125.47,9.76]
    ],
    [
      [121.1,18.62], [121.85,18.3], [122.27,18.46], [122.15,17.66], [122.52,17.12], [122.14,16.18], [121.6,15.93],
      [121.39,15.32], [121.77,14.17], [122.21,13.93], [122.2,14.15], [122.63,14.32], [123.1,13.75], [123.32,14.06],
      [123.82,13.84], [123.55,13.65], [124.14,12.79], [124.06,12.57], [123.95,12.92], [123.74,12.9], [123.31,13.04],
      [122.54,13.93], [122.6,13.19], [121.78,13.94], [121.34,13.65], [120.64,13.8], [120.94,14.65], [120.58,14.88],
      [120.44,14.45], [120.08,14.85], [119.77,16.26], [120.37,16.11], [120.6,18.51]
    ],
    [
      [96.49,5.23], [97.55,5.21], [98.31,4.09], [99.9,3], [97.31,3.08], [95.58,4.66], [95.21,5.28], [95.23,5.56],
      [95.52,5.62]
    ],
    [
      [116.81,6.69], [117.23,6.94], [117.69,6.35], [117.5,5.88], [118,6.05], [117.97,5.71], [118.35,5.81],
      [119.26,5.37], [119.13,5.1], [118.26,4.99], [118.59,4.41], [117.7,4.34], [117.47,4.08], [117.64,3.88],
      [117.71,3.64], [117.06,3.62], [117.61,3], [112.46,3], [113.04,3.21], [114.01,4.58], [115,5.02], [115.43,4.97],
      [115.42,5.41], [115.88,5.61], [116.75,6.98]
    ],
    [[133,34.32], [132.31,34.32], [132.15,33.84], [131.74,34.05], [130.92,33.98], [130.89,34.26], [133,35.53]],
    [[133,32.93], [132.64,32.76], [132.41,33.43], [132.03,33.34], [132.99,34.09]],
    [
      [131.17,33.6], [131.7,33.6], [131.54,33.27], [131.9,33.25], [132.01,32.92], [131.34,31.4], [131.07,31.44],
      [130.69,31.02], [130.8,31.67], [130.56,31.56], [130.59,31.18], [130.2,31.29], [130.2,31.95], [130.64,32.62],
      [130.24,33.18], [130.34,32.7], [129.77,32.57], [129.68,33.06], [129.99,32.85], [129.61,33.34], [130.72,33.93]
    ],
    [
      [121.01,22.62], [120.74,21.96], [120.07,23.15], [120.16,23.71], [120.84,24.72], [121.52,25.28],
      [121.93,24.97], [121.4,23.17]
    ],
    [
      [110.89,19.99], [111.01,19.66], [110.02,18.42], [109.52,18.22], [108.7,18.54], [108.68,18.75], [108.67,19.3],
      [109.26,19.88], [110.65,20.14]
    ],
    [
      [79.98,9.81], [80.71,9.37], [81.87,7.29], [81.64,6.43], [80.72,5.98], [80.1,6.15], [79.86,6.83], [79.71,8.18],
      [80.09,9.58], [80.43,9.48]
    ],
    [
      [9.63,40.88], [9.81,40.5], [9.56,39.17], [9.06,39.24], [8.97,38.96], [8.65,38.93], [8.42,39.21], [8.55,39.84],
      [8.22,40.91], [8.57,40.85], [9.23,41.26]
    ],
    [[9.48,42.81], [9.55,42.13], [9.19,41.38], [8.81,41.59], [8.7,42.04], [8.71,42.55], [9.29,42.69], [9.36,43.02]],
    [
      [15.58,38.22], [15.1,37.46], [15.3,37.06], [15.11,36.69], [12.76,37.57], [12.44,37.82], [12.73,38.18],
      [13.79,37.98]
    ],
    [
      [-1,54.61], [-0.08,54.12], [0.12,53.61], [-0.66,53.72], [0.27,53.34], [0.05,52.91], [1.38,52.89],
      [1.72,52.68], [1.65,52.28], [1.27,51.85], [0.75,51.73], [0.89,51.57], [0.42,51.47], [1.41,51.36],
      [0.96,50.93], [-1,50.82]
    ],
    [[53.76,12.64], [54.51,12.55], [53.72,12.32], [53.32,12.53]],
    [[123.37,9.45], [123.39,9.97], [124.04,11.27], [124,10.4]],
    [[124.59,9.79], [123.94,9.62], [123.91,9.92], [124.34,10.16]],
    [[123.72,12.29], [124.05,11.75], [123.47,12.22], [123.16,11.93], [123.24,12.58]],
    [[92.72,11.54], [92.53,11.87], [92.79,12.23], [92.92,13.49], [93.07,13.25]],
    [
      [133,55], [133,42.8], [132.3,42.88], [132.31,43.31], [131.95,43.1], [131.94,43.3], [131.16,42.63],
      [130.71,42.66], [130.73,42.33], [130.24,42.18], [129.69,41.59], [129.71,40.86], [127.57,39.78], [127.38,39.3],
      [128.33,38.68], [129.34,37.27], [129.4,36.05], [129.57,36.05], [129.21,35.18], [128.51,35.1], [128.44,34.87],
      [127.71,34.95], [127.72,34.72], [127.4,34.82], [127.32,34.46], [127.25,34.76], [126.53,34.31], [126.26,34.67],
      [126.59,34.82], [126.29,35.15], [126.75,35.87], [126.49,36.69], [126.16,36.77], [126.49,37.01],
      [126.98,36.94], [126.63,37.78], [125.77,37.99], [125.36,37.72], [124.99,37.93], [125.21,38.08],
      [124.69,38.13], [125.55,38.69], [125.17,38.81], [125.36,39.53], [124.64,39.62], [124.35,40.01], [122.84,39.6],
      [121.16,38.73], [121.11,38.92], [121.82,39.39], [121.27,39.54], [122.26,40.5], [121.83,40.97], [121.17,40.9],
      [120.48,40.23], [119.39,39.75], [118.98,39.18], [117.78,39.13], [117.66,38.42], [118.94,38.04],
      [118.95,37.33], [119.29,37.14], [119.76,37.16], [120.75,37.83], [121.64,37.46], [122.67,37.4], [122.34,36.83],
      [121.93,36.96], [120.81,36.63], [120.64,36.13], [120.18,36.2], [120.28,35.98], [119.17,34.85], [120.27,34.27],
      [120.85,32.66], [121.86,31.82], [120.52,32.11], [120.04,31.94], [120.72,31.98], [121.88,30.92],
      [120.19,30.24], [121.26,30.3], [122.08,29.87], [121.51,29.48], [121.97,29.49], [121.92,29.14], [121.45,29.13],
      [121.68,28.95], [121.48,28.64], [121.61,28.29], [121.15,28.33], [120.75,28.01], [120.09,26.67],
      [119.59,26.78], [119.88,26.33], [119.14,26.12], [119.62,26], [119.62,25.39], [119.18,25.45], [119.29,25.23],
      [118.98,25.21], [118.66,24.62], [117.84,24.47], [118.06,24.25], [117.37,23.59], [116.91,23.65],
      [116.47,22.95], [114.65,22.76], [114.27,22.3], [113.9,22.4], [113.52,23.1], [113.33,22.91], [113.55,22.22],
      [113.09,22.21], [112.59,21.78], [112.36,21.98], [112.3,21.74], [111.94,21.85], [111.6,21.56], [110.41,21.34],
      [110.15,20.94], [110.51,20.52], [110.34,20.29], [109.94,20.3], [109.66,20.92], [109.93,21.48], [109.52,21.69],
      [109.08,21.44], [108.59,21.9], [108.5,21.63], [107.81,21.5], [107.16,20.95], [106.68,21], [106.75,20.74],
      [105.98,19.94], [105.62,18.97], [106.5,17.95], [106.37,17.75], [108.82,15.38], [109.44,12.6], [109.22,12.65],
      [109.26,11.95], [108.99,11.34], [107.26,10.4], [107.01,10.66], [106.95,10.4], [106.61,10.46], [106.76,10.3],
      [106.46,10.3], [106.79,10.12], [106.6,9.86], [106.14,10.22], [106.57,9.64], [106.38,9.56], [105.83,10],
      [106.17,9.4], [105.11,8.63], [104.77,8.6], [105.03,10.07], [104.26,10.54], [103.59,10.55], [103.72,10.89],
      [103.53,11.15], [103.15,10.91], [103.13,11.46], [102.59,12.2], [101.72,12.69], [100.9,12.65], [100.96,13.43],
      [100.6,13.57], [100.02,13.35], [99.99,12.17], [99.17,10.32], [99.25,9.27], [99.84,9.29], [100.42,7.19],
      [101.5,6.87], [103.2,5.26], [103.45,4.67], [103.44,3], [101.35,3], [100.72,3.97], [100.34,5.98], [99.6,7.36],
      [98.58,8.34], [98.31,8.23], [98.24,8.77], [98.7,10.19], [98.52,10.11], [98.46,10.68], [98.88,11.72],
      [98.64,11.74], [98.58,13.16], [98.2,13.98], [98.11,13.71], [97.81,14.86], [97.58,16.02], [97.73,16.57],
      [97.38,16.52], [96.85,17.4], [96.77,16.71], [96.43,16.5], [96.19,16.77], [96.32,16.44], [95.39,15.72],
      [95.35,16.1], [95.18,15.83], [94.94,15.82], [94.89,16.18], [94.66,15.9], [94.7,16.51], [94.22,16.02],
      [94.59,17.57], [94.04,19.29], [93.93,18.9], [93.49,19.37], [93.82,19.24], [94,19.44], [93.71,19.91],
      [93.25,20.07], [93.13,19.86], [93.07,20.38], [92.83,20.18], [92.74,20.56], [92.72,20.3], [92.31,20.79],
      [91.86,22.35], [91.48,22.88], [90.95,22.6], [90.6,23.59], [90.27,23.46], [90.59,23.27], [90.44,22.75],
      [90.62,22.36], [90.23,21.83], [90.21,22.16], [89.92,22.12], [89.99,22.47], [89.57,21.77], [89.48,22.28],
      [89.35,21.72], [89.05,22.09], [89.05,21.65], [88.75,21.58], [88.64,22.12], [88.58,21.66], [88.12,21.64],
      [88.2,22.14], [87.94,22.37], [88.16,22.12], [87.95,21.83], [86.86,21.24], [86.98,20.7], [86.75,20.31],
      [86.22,19.9], [85.25,19.76], [85.18,19.59], [85.44,19.63], [84.1,18.29], [82.36,17.1], [82.26,16.56],
      [81.29,16.34], [80.98,15.76], [80.29,15.71], [80.05,15.07], [80.31,13.49], [80.06,13.61], [80.34,13.36],
      [79.69,11.31], [79.84,10.32], [79.31,10.26], [78.94,9.57], [79.41,9.19], [78.42,9.11], [78.06,8.38],
      [77.52,8.08], [76.55,8.9], [76.35,9.92], [74.95,12.56], [74.38,14.49], [73.34,16.46], [72.88,18.64],
      [73.01,19.02], [72.8,19.08], [72.99,19.28], [72.67,19.83], [72.89,20.67], [72.61,21.46], [73.11,21.75],
      [72.54,21.7], [72.55,22.16], [72.81,22.23], [72.18,22.27], [72.04,21.82], [72.25,21.53], [72.02,21.16],
      [70.72,20.74], [68.97,22.29], [70.18,22.57], [70.49,23.09], [69.66,22.76], [68.82,23.05], [68.42,23.57],
      [68.78,23.85], [68.23,23.6], [68.17,23.86], [67.56,23.88], [67.17,24.76], [66.7,24.86], [66.43,25.58],
      [64.66,25.18], [64.06,25.4], [61.41,25.1], [60.51,25.44], [59.05,25.42], [57.33,25.79], [56.73,27.13],
      [56.12,27.14], [54.76,26.51], [53.71,26.73], [52.48,27.62], [51.52,27.91], [50.07,30.2], [49.55,30.03],
      [49.03,30.33], [49.13,30.51], [48.83,30.04], [47.98,30.01], [48.14,29.57], [47.72,29.39], [48.05,29.36],
      [48.8,27.72], [50.15,26.66], [50.08,25.96], [50.8,24.79], [51,25.98], [51.26,26.15], [51.54,25.9],
      [51.61,25.05], [51.31,24.34], [52.12,23.97], [54.15,24.17], [56.41,26.35], [56.37,25.02], [56.91,24.15],
      [58.58,23.64], [59.82,22.51], [59.37,21.5], [58.47,20.41], [58.17,20.59], [57.86,20.24], [57.81,19.02],
      [56.83,18.75], [56.38,17.99], [55.48,17.84], [55.06,17.04], [54.07,17.01], [52.58,16.47], [52.24,16.17],
      [52.22,15.66], [49.35,14.64], [48.67,14.05], [45.66,13.34], [45.04,12.82], [43.49,12.7], [42.94,14.94],
      [42.66,15.23], [42.7,16.74], [41.66,18.01], [40.76,19.76], [39.73,20.39], [39.28,20.97], [38.99,21.88],
      [39.06,22.59], [38.46,23.71], [37.54,24.29], [37.15,25.29], [35.18,28.03], [34.63,28.06], [34.97,29.56],
      [34.22,27.76], [33.25,28.57], [32.47,29.93], [32.36,29.63], [32.66,28.93], [33.55,27.9], [33.96,26.65],
      [35.19,24.48], [35.78,23.94], [35.5,23.78], [35.7,22.95], [36.87,22.02], [37.26,21.11], [37.47,18.82],
      [38.57,18.07], [39.51,15.53], [39.79,15.12], [39.86,15.47], [40.2,15.01], [41.18,14.62], [43.35,12.37],
      [43.34,12.03], [42.54,11.5], [43.16,11.57], [44.28,10.47], [44.94,10.44], [45.82,10.84], [46.57,10.75],
      [47.4,11.17], [50.11,11.53], [50.79,11.98], [51.25,11.83], [51.03,10.44], [51.38,10.39], [50.93,10.34],
      [50.83,9.43], [48.65,5.49], [46.59,3], [9.92,3], [9.56,3.8], [9.69,4.06], [9,4.09], [8.89,4.57], [8.57,4.53],
      [8.25,4.92], [8.29,4.56], [7.08,4.72], [6.92,4.39], [6.77,4.72], [6.86,4.37], [6.08,4.29], [5.49,4.84],
      [5.37,5.34], [5.55,5.47], [5.2,5.53], [5.46,5.61], [5.11,5.64], [4.43,6.35], [3.45,6.43], [3.72,6.6],
      [1.31,6.15], [0.95,5.81], [-1,5.19], [-1,35.62], [1.26,36.52], [3.78,36.9], [5.3,36.65], [6.49,37.09],
      [7.91,36.86], [9.69,37.34], [9.83,37.14], [10.2,37.21], [10.41,36.73], [10.95,37.06], [11.13,36.87],
      [10.49,36.25], [11.12,35.24], [10.06,34.21], [10.31,33.73], [10.96,33.63], [11.2,33.25], [12.28,32.86],
      [13.28,32.91], [15.18,32.39], [15.71,31.43], [17.83,30.93], [18.94,30.29], [19.59,30.41], [20.01,30.8],
      [20.14,31.2], [19.93,31.82], [20.12,32.22], [21.72,32.94], [23.09,32.62], [23.29,32.21], [24.88,31.98],
      [25.23,31.53], [26.77,31.47], [29.07,30.83], [31.08,31.6], [31.89,31.54], [32.14,31.34], [31.89,31.48],
      [31.77,31.29], [32.1,31.09], [32.25,31.29], [32.6,31.07], [33.67,31.13], [34.48,31.59], [35.98,34.55],
      [35.81,36.31], [36.18,36.81], [35.39,36.58], [34.7,36.82], [33.69,36.18], [32.79,36.04], [31.24,36.82],
      [30.64,36.87], [30.45,36.27], [29.69,36.16], [28.97,36.72], [27.54,36.68], [28.24,37.03], [27.26,36.98],
      [27.54,37.16], [27.07,37.66], [27.23,37.98], [26.29,38.28], [26.44,38.64], [26.67,38.34], [27.14,38.45],
      [26.76,38.71], [27.01,38.89], [26.68,39.29], [26.9,39.55], [26.11,39.47], [26.18,39.99], [26.74,40.4],
      [29.01,40.39], [28.79,40.53], [28.96,40.63], [29.85,40.76], [29.11,40.94], [29.15,41.22], [31.25,41.11],
      [33.38,42.02], [35.01,42.06], [35.3,41.73], [36.05,41.68], [36.41,41.27], [38.38,40.92], [39.43,41.11],
      [40.27,40.96], [41.41,41.42], [41.76,41.82], [41.42,42.74], [38.72,44.29], [36.63,45.15], [36.87,45.43],
      [37.65,45.38], [37.93,46], [38.49,46.09], [37.77,46.64], [38.5,46.66], [38.44,46.81], [39.27,47.04],
      [39.2,47.27], [35.83,46.62], [35.06,46.1], [35.23,46.44], [34.85,46.19], [35.02,45.7], [35.46,45.32],
      [36.58,45.39], [36.39,45.07], [35.47,45.1], [33.91,44.39], [33.45,44.55], [33.56,45.1], [32.51,45.4],
      [33.66,45.95], [33.59,46.1], [31.83,46.28], [32.01,46.43], [31.55,46.55], [32.58,46.62], [32.04,46.64],
      [31.76,47.21], [31.87,46.65], [30.8,46.55], [30.22,45.87], [29.63,45.72], [29.56,44.84], [29.05,44.76],
      [28.93,44.97], [28.56,43.5], [28.13,43.4], [27.89,42.75], [27.48,42.47], [28.2,41.55], [29.06,41.23],
      [28.96,41.01], [27.5,40.97], [26.2,40.08], [26.79,40.63], [26.11,40.61], [25.1,40.99], [23.76,40.75],
      [24.34,40.15], [23.73,40.33], [23.95,39.97], [23.43,40.26], [23.67,39.96], [23.4,39.99], [22.92,40.59],
      [22.63,40.5], [22.59,40.04], [23.33,39.17], [22.92,39.31], [23.07,39.04], [22.57,38.87], [23.97,38.28],
      [24.06,37.77], [23.54,38.03], [23.05,37.9], [23.49,37.46], [23.16,37.33], [22.73,37.54], [23.16,36.45],
      [22.72,36.79], [22.49,36.45], [22.08,37.03], [21.89,36.74], [21.74,36.86], [21.68,37.39], [21.12,37.89],
      [21.82,38.33], [22.85,37.97], [23.18,38.13], [22.42,38.44], [21.11,38.38], [20.77,38.87], [21.12,39.03],
      [20.3,39.33], [19.32,40.41], [19.58,41.79], [18.65,42.44], [17.05,43.01], [17.72,42.85], [16.9,43.39],
      [15.99,43.52], [15.19,44.17], [15.47,44.27], [14.55,45.3], [14.31,45.34], [13.86,44.84], [13.52,45.48],
      [13.78,45.63], [13.21,45.77], [12.27,45.45], [12.52,44.97], [12.25,44.72], [12.4,44.22], [13.56,43.57],
      [14.01,42.69], [14.54,42.24], [15.17,41.93], [16.16,41.9], [15.9,41.51], [18.46,40.22], [18.34,39.82],
      [17.87,40.28], [16.93,40.46], [16.52,39.75], [17.11,39.38], [17.17,39], [16.62,38.8], [16.06,37.94],
      [15.65,38.03], [16.21,38.94], [15.69,39.99], [14.95,40.24], [14.77,40.67], [14.34,40.6], [14.46,40.73],
      [14.04,40.81], [13.73,41.24], [13.09,41.24], [11.64,42.29], [11.14,42.39], [10.51,42.97], [10.19,43.95],
      [8.77,44.42], [6.12,43.07], [4.05,43.59], [3.26,43.19], [3.04,42.84], [3.25,41.94], [0.71,40.82],
      [0.89,40.72], [-0.33,39.52], [-0.2,39.06], [0.2,38.76], [-0.52,38.32], [-0.72,37.63], [-1,37.57], [-1,45.49],
      [-0.55,45], [-1,45.6], [-1,49.39], [0.42,49.45], [0.13,49.51], [0.19,49.7], [1.41,50.09], [1.77,50.94],
      [4.23,51.39], [3.45,51.54], [4.27,51.47], [4,51.6], [4.18,51.61], [4.03,51.93], [4.77,52.94], [5.53,53.27],
      [6.82,53.44], [7.2,53.28], [7.21,53.65], [7.63,53.7], [8.5,53.39], [8.62,53.88], [9.78,53.55], [8.64,54.29],
      [8.96,54.54], [8.66,55], [9.69,55], [10.02,54.67], [9.87,54.47], [11.01,54.38], [10.85,54.01], [11.4,53.94],
      [12.58,54.47], [14.58,53.64], [13.83,54.13], [14.38,53.92], [18.09,54.84], [18.76,54.68], [18.44,54.74],
      [18.84,54.37], [19.41,54.39], [19.97,54.92], [20.53,55]
    ]
  ],
  "water": [
    [
      [50.68,46.94], [49.35,46.52], [48.68,46.09], [48.73,45.9], [47.46,45.68], [46.72,44.45], [47.31,44.1],
      [47.46,43.56], [47.65,43.88], [47.46,43.04], [47.73,42.68], [49.46,40.8], [50.37,40.28], [49.55,40.19],
      [49.36,39.35], [48.96,39.08], [49.08,37.67], [51.76,36.61], [53.97,36.82], [53.87,38.95], [53.27,39.34],
      [53.24,39.61], [53.6,39.55], [53.45,39.94], [52.99,39.99], [53.04,39.77], [52.8,40.05], [52.94,41.04],
      [53.87,40.65], [54.38,40.69], [54.7,41.07], [53.75,42.13], [52.97,41.98], [52.85,41.2], [52.47,41.89],
      [52.6,42.76], [51.3,43.17], [50.83,44.19], [50.25,44.41], [50.41,44.62], [51.54,44.53], [51.01,44.92],
      [51.42,45.36], [53.2,45.33], [52.77,45.57], [53.17,46.67], [52.92,46.95], [52.14,46.83], [51.18,47.11]
    ]
  ],
  "rivers": [
    [[97.29,34.84], [97.07,34.93]],
    [[97.76,35.09], [97.55,34.88]],
    [[72.78,34.62], [72.71,34.09]],
    [[32.88,23.99], [32.91,23.33], [32.58,22.81], [32.04,22.7], [31.09,21.61]],
    [[70.36,40.44], [69.83,40.27]],
    [[68.46,41.11], [67.99,41.25]],
    [[61.76,46.02], [61.56,46.11]],
    [[45.66,50.22], [45.84,50.46], [45.68,50.7], [46.04,50.93], [45.87,51.32], [46.37,51.75], [46.77,51.75]],
    [[48.99,55], [48.46,54.26], [49.1,53.48], [49.9,53.46]],
    [[68.21,37.02], [66.11,37.41], [64.27,38.43], [62.57,39.84], [61.9,41.09], [59.32,42.59], [59.1,43.29]],
    [[59.1,43.29], [59.1,43.29]],
    [[59.1,43.29], [59.26,43.72], [59.08,43.97], [59.54,44.15]],
    [[59.1,43.29], [59.02,43.73], [58.57,43.95], [58.32,44.43]],
    [[89.74,24.33], [89.74,23.86], [90.27,23.46]],
    [[89.74,24.33], [90.56,23.54]],
    [[95.4,28], [94.19,26.89], [91.64,26.16], [90.09,26.07], [89.7,25.49], [89.74,24.33]],
    [
      [17.21,48.06], [17.76,47.77], [19.1,47.78], [18.73,46.01], [19,45.4], [20.25,45.15], [20.73,44.69],
      [22.64,44.65], [22.49,44.44], [23.03,44.08], [22.92,43.83], [25.69,43.71], [28.02,44.34], [27.83,44.8],
      [28.01,45.36], [28.76,45.23]
    ],
    [[45.46,31.31], [46.48,30.9], [47.47,30.97]],
    [[40.99,34.43], [42.37,34.33], [42.88,33.58], [44.12,33.05], [44.55,31.65], [45.47,31.31]],
    [[89.48,22.28], [89.3,22.62]],
    [[89.3,22.62], [89.35,21.72]],
    [[88.44,22.99], [88.09,22.22]],
    [[88.44,22.99], [88.82,22.86], [89.05,22.09]],
    [[90.07,23.57], [90.44,22.75]],
    [[89.11,23.99], [89.6,23.44], [89.99,22.47]],
    [[89.11,23.99], [89.75,23.85]],
    [[88.4,24.39], [88.86,23.86], [88.76,23.53], [89.3,22.62]],
    [[88.4,24.39], [89.11,23.99]],
    [[87.92,24.83], [88.44,22.99]],
    [[87.92,24.83], [88.4,24.39]],
    [
      [79.84,30.89], [79.74,30.54], [78.28,30.09], [78.02,29.49], [78.1,28.88], [78.43,28.15], [79.52,27.57],
      [80.65,26.14], [82.51,25.18], [82.88,25.14], [83.17,25.51], [84.83,25.75], [86.24,25.3], [87.44,25.39],
      [87.92,24.83]
    ],
    [[97.29,34.84], [97.55,34.88]],
    [
      [97.76,35.09], [98.38,34.8], [98.56,34.39], [99,34.43], [99.32,33.75], [100.19,33.6], [100.74,33.93],
      [102.07,33.36], [102.48,33.48], [102.21,33.9], [100.38,34.83], [100.25,35.7], [100.9,36.14], [102.95,35.81],
      [103.3,35.88], [103.39,36.14], [104,36.08], [104.71,36.63], [104.35,37.17], [105.8,37.56], [106.46,38.38],
      [106.87,39.08], [106.72,40.02], [107.24,40.59], [108.07,40.87], [108.88,40.55], [110.3,40.48], [111.41,40.01],
      [111.43,39.58], [110.5,38.11], [110.78,37.61], [110.38,37.01], [110.58,35.53], [110.27,34.64], [111.84,35.07],
      [112.86,34.81], [114.83,35.02]
    ],
    [[96.16,35.13], [97.07,34.93]],
    [[114.84,35.02], [117.35,37.08], [119.04,37.81]],
    [[67.86,23.9], [67.93,24]],
    [[67.65,23.92], [67.71,24.07]],
    [[67.93,24], [68.04,23.85]],
    [[67.93,24], [67.71,24.07]],
    [[67.71,24.07], [67.66,24.1]],
    [[79.73,32.44], [79.43,32.74]],
    [[79.44,32.74], [76.29,34.71], [75.86,35.3], [74.7,35.84], [74.46,35.45], [73.3,35.47], [72.78,34.62]],
    [
      [72.71,34.09], [72.04,33.76], [70.86,31.57], [70.61,29.02], [68.94,27.98], [68.94,27.72], [68.34,27.6],
      [67.91,26.91], [67.93,26.3], [68.38,25.79], [68.35,25.14], [67.45,24.04]
    ],
    [
      [32.49,15.63], [32.63,16.26], [33.71,16.94], [33.94,18.11], [33.38,19.42], [33.02,19.51], [31.47,18.08],
      [30.81,18.15], [30.35,19.79], [30.59,20.21], [30.32,20.62], [31.09,21.61]
    ],
    [
      [32.88,23.99], [32.87,25.04], [32.49,25.57], [32.73,26.13], [32.02,26.2], [30.87,27.5], [30.74,28.23],
      [31.22,29.28], [31.24,30.12]
    ],
    [[47.47,30.97], [48.55,29.96]],
    [[69.83,40.27], [69.22,40.26], [68.46,41.11]],
    [
      [67.99,41.25], [68.24,42.73], [67.11,43.95], [66.56,44.01], [65.79,44.72], [64.47,45.11], [63.75,45.71],
      [61.9,45.7], [61.76,46.02]
    ],
    [[61.56,46.11], [60.88,46.14]],
    [
      [42.38,37.06], [43.26,36.21], [43.26,35.47], [43.85,34.19], [44.4,33.97], [44.4,33.29], [45.38,32.6],
      [46.69,32.44], [47.44,31]
    ],
    [[47.84,46.73], [48.68,46.09]],
    [[45.66,50.22], [44.53,48.6], [45.86,48.35], [47.8,46.77], [48,46.37], [47.65,45.66]],
    [[49.9,53.46], [50.11,53.4], [50.05,53.19], [48.52,53.1], [47.9,52.12], [46.77,51.75]],
    [[113.13,29.46], [113.99,30.05], [113.89,30.25], [114.4,30.66], [114.84,30.56], [115.5,29.88], [116.21,29.79]],
    [[116.2,29.75], [116.21,29.79]],
    [[116.21,29.79], [118.31,31.34], [118.69,32.07], [119.64,32.24], [120.07,31.96]]
  ]
};

function write(suffix, make) {
  const id = companion + suffix;
  if (process.argv[2] && path.basename(process.argv[2])!==id) return;
  const dir = process.argv[2] || path.join(__dirname,"../../data",id);
  const {anchors,...content} = make();
  const {spec} = writeSheet(dir,{id,...shared,...content});
  // The kit measures coordinates. Restore their names for the compiler.
  if (anchors) {
    const named = new Map(Object.entries(anchors).map(([key,xy])=>[xy,key]));
    for (const [key,s] of Object.entries(content.places.settlements)) s.at = key;
    for (const key in content.places.estimates) content.places.estimates[key] = key;
    for (const road of content.land.roads) road.points = road.points.map(at=>named.get(at) ?? at);
    writeJSON(spec,{...JSON.parse(fs.readFileSync(spec)),anchors});
    writeJSON(path.join(dir,"places.json"),content.places);
    writeJSON(path.join(dir,"land.json"),content.land);
  }
  const [world] = compile({spec}).worlds;
  const bytes = Buffer.byteLength(renderThumbSVG(world)), limit = plateLimit(world);
  assert.ok(bytes < limit, id+" thumbnail");
  console.log(id, bytes, "of", limit);
}
write("",map);
write("-timeline",timeline);
write("-itinerary",itinerary);
