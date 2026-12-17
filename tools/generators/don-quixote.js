// Run node tools/generators/don-quixote.js [data/don-quixote[-VIEW]].
// Part and chapter are stable. The finer line references count from the
// first line of the Ormsby plain text, including blanks and picture names.
const assert = require("node:assert/strict");
const path = require("node:path");
const { readFileSync } = require("node:fs");
const { writeSheet, writeJSON } = require("../kit/write");
const { compile } = require("../data");
const { renderThumbSVG, plateLimit } = require("../build");
const K = require("../kit/shapes");
const F = require("../kit/figures");
const B = require("../kit/buildings");
const M = require("../kit/map");
const plates = require("../../data/plates/travel.json");

const group = "don-quixote";
const parts = ["one","two"].map(k => plates[group+"-part-"+k]);
const titles = ["Don Quixote · Part I","Don Quixote · Part II"];
const sources = parts[0].sources.map(s => s[1]);
assert.deepEqual(parts[1].sources, parts[0].sources);
const series = {
  title:"Don Quixote", author:"Miguel de Cervantes", category:"Literary & historical",
  companion:group, sources, preview:[0,0,1400,960],
};
const books = (limits, routes) => titles.map((title,i) =>
  ({ title, sources, unit:"part", limits:limits[i], routes:routes?.[i] ?? [] }));
function cite(locator, note) {
  const part = parts[Number(locator.startsWith("II."))];
  const row = part.events.find(e => e[0] === locator.split(" ")[0]);
  assert.ok(row,locator);
  return {locator, note, refs:[row[3]-1]};
}
const link = (key, label) => [{hash:"#don-quixote-timeline?event="+key,label}];
const wine = "#992f26", gold = "#d3a354", paper = "#fff0c7";
const { shape, line, box, group:join, ring, place, smooth, ribbon, times } = K;

// Sancho has just come out. Keep Dorothea outside the garret (I.XXXV).
// All four figures share one floor scale. The two halves of the stage
// face one another so the cry goes against the direction of reading.
function garret() {
  const scale = 6.8;
  const skin = (x,y,tint) => place(join(
    shape(smooth([[-6,-81],[8,-81],[11,-67],[25,-52],[29,-12],[19,-2],
      [-18,-1],[-25,-16],[-22,-52],[-10,-66]],9,true),"interior",tint),
    shape(box(-10,-78,22,6),"metal",gold),
    line([[-8,-60],[-15,-49],[-19,-27]],1.2,"wall",1.4)),x,y);
  const rooms = [-267,10].map(x => K.arch(x,-183,257,183,{style:"vault",tint:paper}));
  return join(
    K.wall(-281,-200,562,210,{stuff:"brick",tint:"#c2a475"}),rooms,
    K.roof(-284,-200,568,49,{style:"hip",tint:"#914932",over:10}),
    K.column(0,-185,16,185),K.column(-272,-181,14,181),K.column(272,-181,14,181),
    F.person(-234,0,{scale,pose:"reach",dress:"robe",tint:"#404744",hold:"book"}),
    F.person(-147,0,{scale,dress:"gown",tint:"#3b7477",hat:"bun"}),
    F.person(-48,0,{scale,pose:"run",tint:"#a8702c",flip:true}),
    // The same blanket that tossed Sancho in I.XVII now shields the knight.
    F.person(98,0,{scale,pose:"run",tint:"#fff8de",hat:"cap",hatTint:wine,hold:"sword",hose:"#b78b6c"}),
    shape([[88,-76],[93,-61],[78,-52],[66,-54],[68,-70]],"roof","#8b645b","diagonal"),
    skin(233,0,"#82533c"),skin(177,0,"#b47747"),
    shape([[156,-29],[188,-53],[163,-28],[171,-12],[194,-1],[158,1]],"roof",wine),
    shape(smooth([[34,-3],[85,-5],[131,-2],[157,-7],[204,-5],[244,-2],
      [208,3],[170,2],[123,7],[46,4]],12,true),"roof",wine),
    K.wall(-292,10,584,14,{stuff:"plain",tint:"#8d714e"}));
}

// The cancellation is a reading of the knight’s refusal, not a feature
// of Avellaneda’s book. Nothing on these pages is a physical stop.
function rival() {
  const leaf = flip => place(join(
    shape([[0,-81],[64,-94],[146,-88],[146,101],[82,91],[0,105]],"roof","#6e402f"),
    shape([[0,-81],[64,-92],[139,-87],[139,94],[82,85],[0,101]],"interior",paper),
    shape([[0,-84],[55,-98],[132,-93],[132,82],[66,79],[0,95]],"interior","#fff3d0"),
    line([[0,98],[66,83],[135,88]],1.3)),0,0,{flip});
  const text = (x,y,n) => times(n,i => {
    const a = y+i*9;
    return line([[x,a+2],[x+39,a-2],[x+101-(i%3)*9,a]],1.4);
  });
  return join(leaf(false),leaf(true),
    text(-118,-74,3),text(-118,30,5),text(16,-72,5),text(16,-8,9),
    F.rider(-67,21,{scale:2.6,gait:"gallop",hat:"helmet",hold:"spear",tint:"#49787d"}),
    // Two tapering pen strokes cancel the tilting knight.
    shape(ribbon(smooth([[-150,-92],[-96,-28],[-55,25],[-5,91]]),13,3),"roof",wine),
    shape(ribbon(smooth([[-130,94],[-101,33],[-54,-35],[3,-119]]),14,3),"roof",wine));
}

function route(name, locator, note, visits) {
  return {name,major:true,refs:[0],note:locator+". "+note,stops:visits.map(v=>v.place),visits};
}
function road() {
  // Anchor the visit in the doorway so a close view of the route keeps
  // the two witnesses and the sleeping knight visible above the road.
  const threshold = 116;
  const sites = {
    meadow:["The carriers’ meadow",155,761,0,48],
    inn:["The inn of the wineskins",348,424-threshold,0,66+threshold],
    sierra:["Sierra Morena",535,798,0,45],
    spring:["The spring",525,578,76,6],
    tents:["Mock Arcadia",1159,808,0,47],
    book:["The inn of the rival book",830,746,0,52],
    oaks:["Roque’s thicket",987,573,0,48],
    sea:["Barcelona",1218,406,0,48],
  };
  const anchors = {}, settlements = {};
  for (const [key,[name,x,y,dx,dy]] of Object.entries(sites)) {
    anchors[key] = [x,y];
    settlements[name] = {at:anchors[key],kind:"illustrated",offset:[dx,dy],major:!["spring","oaks"].includes(key)};
  }
  const site = k => sites[k][0];
  const draw = (key,part) => place(part,...anchors[key]);
  const passages=[], roads=[];
  function path(a,b,via) {
    passages.push({from:site(a),to:site(b),via,directed:true});
    roads.push({kind:"highway",minZoom:1,points:[anchors[a],...via,anchors[b]]});
  }
  path("meadow","inn",[[115,658],[212,549],[229,492],[309,460],[345,437],[345,394]]);
  passages.push({from:site("inn"),to:site("sierra"),directed:true,
    break:"I.XVII–XXIII. Flocks, fulling mills and a chain of prisoners intervene before the travellers reach the mountains."});
  path("sierra","spring",[[426,759],[377,681],[453,638],[492,610]]);
  path("spring","inn",[[493,537],[527,483],[501,454],[396,453],[351,437],[351,394]]);
  path("tents","book",[[1027,809],[991,762],[934,739]]);
  path("book","oaks",[[836,681],[797,614],[842,568],[903,585]]);
  path("oaks","sea",[[1051,525],[1141,521],[1164,479],[1140,440]]);
  const hills = [[-121,-26],[-84,-81],[-55,-68],[-4,-146],[37,-73],[64,-91],[127,-28]];
  const pasture = smooth([[54,695],[96,724],[127,730],[194,779],[238,766],[299,820]]);
  const relief = (points) => join(line(smooth(points,12),1.7),K.hachures(points,{gap:7,length:30}));
  const scene = join(
    draw("inn",place(garret(),0,threshold)),place(rival(),872,322),
    draw("sea",join(K.sun(33,-173,52),K.cloud(-87,-177,96,17),
      K.skyline(-117,-72,234,{high:72,low:19,tint:"#d7bb81"}),
      K.water(-116,-61,233,44,{waves:8}),B.tower(-102,-55,{h:103,w:32,top:"cone"}),
      B.tower(-64,-55,{h:79,w:29}),F.boat(43,-29,{scale:1.7,crew:3}),
      line([[-119,-12],[-51,-9],[0,0],[86,-8],[120,4]],1.6))),
    draw("book",join(B.house(0,0,{floors:2,roofs:"hip",w:51,pitch:19,scale:1.7}),
      F.tree(65,-4,{h:56,seed:32}))),
    draw("oaks",join(F.tree(-36,-8,{h:62,seed:22}),F.tree(4,-5,{h:79,seed:53}),F.tree(46,-9,{h:46}))),
    draw("tents",join(B.tent(45,-11,{w:80,h:60,stripe:"#867244"}),
      B.tent(-25,0,{w:97,h:75,stripe:"#a75038"}),F.person(46,0,{hold:"staff",dress:"gown",scale:1.45}))),
    draw("sierra",join(relief(hills),relief([[-83,-37],[-29,-94],[5,-62],[23,-75],[90,-34]]),
      F.tree(55,-3,{h:45,seed:27}))),
    draw("spring",join(shape(ring(0,0,31,12),"water","#64969a","wave"),F.rock(15,-7,{scale:1.5}))),
    shape(ribbon(pasture,4,16),"water","#7ea7a8","wave"),
    draw("meadow",join(F.horse(25,-9,{scale:2.35,gait:"walk",tint:"#c7b391"}),
      F.horse(121,-24,{scale:2.35,flip:true}),F.horse(101,-1,{scale:2.35,flip:true,tint:"#8e503b"}),
      F.tree(-84,18,{h:73}))),
    // A binding between the parts. The inns on the two leaves are distinct.
    [-3,3].map(dx=>line([[700+dx,205],[700+dx,891]],1.2,"guide")),
    [205,891].map(y=>shape([[690,y],[700,y-12],[710,y],[700,y+12]],"metal",gold)));
  function stop(id,key,label,locator,note,links) {
    return {id:(locator.startsWith("II.")?"detour":"princess")+"/"+id,place:site(key),label,...cite(locator,note),links};
  }
  const first = route("Back to the same garret","I.XV–XXXV",
    "Rocinante’s approach to the mares leaves both men in need of shelter. On their return they find the same landlord, the same bedchamber and a tale set in Florence.",[
      stop("mares","meadow","A shared pasture","I.XV","The travellers stop by a stream in the heat. Rocinante approaches the carriers’ mares. Both men and their mount take a beating."),
      stop("blanket","inn","A debt unpaid","I.XVI · I.XVII","Sancho pays for the night by being tossed in a blanket. His master sees a castle here."),
      stop("princess","sierra","A princess appears","I.XXIX · I.XXX","Dorothea agrees to play the princess of Micomicon. The appeal to defeat a giant gives the knight a reason to leave the mountains.",link("mask","Dorothea takes the part")),
      stop("andres","spring","A rescue disputed","I.XXXI · 13550–13676","At the spring Andrés tells his supposed rescuer how much worse things went for him after the knight rode away."),
      stop("skins","inn","A giant in the garret","I.XXXII · I.XXXV","Don Quixote sleeps in the same garret. Sancho’s cry stops the curate’s reading. The landlord recognises his wine in what Sancho takes for blood. Dorothea promises a county as princess, then joins the listeners asking for the end.",link("cry","Where the reading stops")),
    ]);
  const third = route("Around Saragossa","II.LVIII–LXII",
    "First the shepherds know the printed knight. Then two readers introduce a second Don Quixote. The travellers ride away from his exploits, only to meet his book again.",[
      stop("arcadia","tents","Readers in disguise","II.LVIII","The would-be shepherds recognise their guests from the history. A challenge on the road ends under a herd of bulls."),
      stop("refusal","book","The jousts refused","II.LIX · 38991–39020","Don Juan reports a tilt at Saragossa in the rival book. Don Quixote refuses to match its account. Don Jeronimo suggests Barcelona.",link("refuse","Who proposed Barcelona?")),
      stop("roque","oaks","An uncertain grove","II.LX · II.LXI","The knight asks for a road that avoids Saragossa. The narrator hesitates between oak and cork trees at the night stop. Roque later leads the pair by hidden paths."),
      stop("barcelona","sea","A rival in proof","II.LXI · II.LXII","They reach the strand on Saint John’s Eve. In a Barcelona printing house the knight finds the other author’s second part under correction. The proposed tilting at the ring never takes place.",link("proof","Back in print")),
    ]);
  return {
    name:"Two inns",anchors,scene,passages,
    note:"Read up from the meadow on the left and the tents on the right. At one inn a dream interrupts the reading. At another a reading interrupts the ride to Saragossa. The crossed rider belongs to Don Juan’s account of the rival book. These are two schematic routes. The rooms, buildings, bends and scenery are imagined. Neither inn has a secure position.",
    geography:{chart:"land",cartouche:[700,59],climate:"none",allEstimated:true},
    land:{roads,forests:[M.wood([[1127,560],[1231,490],[1326,532],[1341,588],[1292,650],[1170,629]])]},
    places:{settlements,titles:{
      "I · A story interrupted":[281,90,0,29,"plain"],
      "Florence in the tale":[211,146,0,18,"plain"],
      "Micomicon in sleep":[471,146,0,18,"warning"],
      "II · A journey altered":[1105,90,0,29,"plain"],
      "Saragossa refused":[869,477,0,24,"warning"],
      "The rival’s joust":[870,510,0,17,"plain"],
      "The first sight of sea":[1204,142,0,18,"plain"],
      "I.XXXV · A giant’s blood or wine?":[352,900,0,20,"plain"],
      "II.LIX · A knight turns aside":[1051,900,0,20,"plain"],
    },regions:{"At the wineskins":[22,42,666,878],"Around Saragossa":[711,42,667,878]}},
    books:books([
      "The first route selects episodes on the second sally. The opening sally and the return home lie outside it. Florence belongs to the manuscript and Micomicon to Dorothea’s performance.",
      "The second route follows the third sally from the imitation Arcadia. It ends in Barcelona. Saragossa is a rejected destination, and the diagram of the joust represents Don Juan’s report.",
    ],[[first],[third]]),
  };
}

function write(dir,{anchors,...body}) {
  const {spec} = writeSheet(dir,body);
  // Check the plotted coordinates first, then share them with the roads.
  if (anchors) {
    const ids = new Map(Object.entries(anchors).map(([id,p])=>[p,id]));
    const resolve = v => ids.get(v) ?? (Array.isArray(v) ? v.map(resolve)
      : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k,p])=>[k,resolve(p)])) : v);
    writeJSON(spec,{...JSON.parse(readFileSync(spec,"utf8")),anchors});
    for (const key of ["places","land"]) writeJSON(path.join(dir,key+".json"),resolve(body[key]));
  }
  const [world] = compile({spec}).worlds;
  const bytes = Buffer.byteLength(renderThumbSVG(world)), limit = plateLimit(world);
  assert.ok(bytes < limit);
  console.log(body.id, bytes, "bytes of", limit);
}

for (const [suffix,build] of [["",road],["-timeline",timeline],["-itinerary",itinerary]]) {
  const id = group + suffix;
  if (!process.argv[2] || path.basename(process.argv[2]) === id)
    write(process.argv[2] || path.join(__dirname,"../../data",id),{...series,id,...build()});
}

function timeline() {
  const tracks = [
    ["text","The page","Read or printed","#3b6076"],
    ["listener","Voices","Who speaks","#965323"],
    ["claim","Claims","In play or dispute","#8e3e3e"],
    ["road","The road","Where they are","#366951"],
  ].map(([id,label,sublabel,tint])=>({id,label,sublabel,tint,kind:"thread"}));
  const readings = [
    [
      ["mask","claim","Dorothea’s disguise","I.XXIX · I.XXX","Dorothea adopts the role of a displaced princess. She asks the knight for help against a giant who threatens her kingdom."],
      ["inn","road","Same garret","I.XXXII","The travellers are back at the inn where Sancho was tossed in a blanket. Don Quixote lies down in the same garret."],
      ["pages","text","A manuscript","I.XXXII","The landlord hands over papers left behind by a guest. Dorothea would rather hear a story than sleep. The curate agrees to read aloud."],
      ["trial","text","Florence","I.XXXIII","Anselmo asks Lothario to test Camilla’s fidelity. The company at the inn hears the experiment unfold."],
      ["wound","text","Wine on a wound","I.XXXIV · 15279–15284","Camilla sheds enough blood to deceive her husband. Leonela washes the wound with wine."],
      ["cry","listener","Sancho cries out","I.XXXV · opening","Sancho bursts out of the garret crying that his master has beheaded the enemy of Princess Micomicona. The curate stops reading."],
      ["blood","claim","A giant’s blood","I.XXXV · garret","The sleeping knight thinks he has reached Micomicon. Sancho takes the pool at his feet for the giant’s blood."],
      ["wine","road","Split wineskins","I.XXXV · garret","The landlord guesses what is at the head of the bed. Inside, a sword has opened his skins of red wine."],
      ["county","claim","A county promised","I.XXXV · 15476–15487","Still playing the princess, Dorothea reassures Sancho. His reward depends on proof of the beheading and her recovery of the kingdom."],
      ["dorothea","listener","Dorothea asks","I.XXXV · 15486–15491","Dorothea joins the listeners asking for the ending. She can leave the role of princess without leaving the inn."],
      ["resume","text","Florence again","I.XXXV · 15489 onward","The curate resumes the same manuscript. Anselmo’s satisfaction in his wife’s virtue will be short-lived."],
      ["tradition","claim","A tradition","I.LII · 21524–21530","The first part ends with a La Mancha tradition of jousts at Saragossa on a third sally. The narrator lacks documents for this journey."],
    ],[
      ["press","text","Barcelona prints","II.III","Carrasco names Barcelona among the places printing their adventures. He is still talking to the pair at home."],
      ["advice","listener","Carrasco advises","II.IV","The bachelor recommends the jousts at Saragossa."],
      ["course","road","Out of the castle","II.LVII","Don Quixote and Sancho set out from the duke’s castle with Saragossa in mind."],
      ["rival","text","Another pair","II.LIX · 38846–38886","Through the partition at the inn Don Quixote hears two readers discussing a new second part. Its hero can forget Dulcinea."],
      ["juan","claim","A tilt at the ring","II.LIX · 38991–38996","Don Juan reports that the other Don Quixote took part in the tilt at Saragossa. The report reaches this knight before he can get there."],
      ["refuse","listener","Saragossa refused","II.LIX · 38998–39001","Don Quixote decides to expose the other historian by refusing to set foot in the city."],
      ["redirect","listener","Jeronimo’s offer","II.LIX · 39003–39009","Don Jeronimo suggests other jousts at Barcelona. Don Quixote accepts the suggestion."],
      ["avoid","road","A way around","II.LX · 39042–39045","On leaving the inn he asks for a route to Barcelona that will keep him out of Saragossa."],
      ["sea","road","Barcelona reached","II.LXI","Roque leads the two men by hidden paths to the strand on Saint John’s Eve. At dawn the knight and squire see the sea for the first time."],
      ["proof","text","In the print shop","II.LXII · 40133–40142","The book they rode away from is here too. Correctors are working on a second part by a man from Tordesillas."],
      ["moon","road","The White Moon","II.LXIV","On the beach at Barcelona a knight defeats Don Quixote and binds him to return home."],
      ["tarfe","claim","Tarfe’s declaration","II.LXXII · 42394–42408","Before the alcalde and notary, Álvaro Tarfe distinguishes this knight from Avellaneda’s Don Quixote."],
      ["death","road","A single death","II.LXXIV · 42858–42876","At home the curate asks for a record of natural death under both names, Alonso Quixano and Don Quixote, to head off another continuation."],
    ],
  ];
  const segments=[], eras=[], ticks=[], events=[];
  for (const [i,rows] of readings.entries()) {
    const id=i?"third":"second", t0=events.length+i, t1=t0+rows.length+1;
    eras.push({id,t0,t1,segment:id,label:i?"II · The road changes":"I · The reading stops"});
    segments.push({id,t0,t1,mode:"linear",weight:rows.length+1,breakAfter:!i});
    for (const [j,[key,track,name,locator,note]] of rows.entries()) {
      const date = locator.split(" ")[0];
      events.push({id:key,track,name,date,t:t0+j+1,segment:id,era:id,books:[titles[i]],major:true,
        kind:key==="death"?"death":"milestone",readingOrder:events.length+1,...cite(locator,note)});
      if (["mask","trial","cry","dorothea","tradition","press","course","refuse","sea","tarfe"].includes(key))
        ticks.push({label:date,t:t0+j+1,segment:id,major:true});
    }
  }
  const links = [
    ["wound","resume","Reading paused","The curate’s pause contains a battle with wineskins and a promise from a princess.","divergence"],
    ["county","dorothea","One voice","The princess becomes a listener again.","convergence"],
    ["juan","refuse","Refusal","The reported tilt makes the proposed journey impossible on the knight’s own terms.","causal"],
    ["redirect","sea","A new road","Don Jeronimo supplies an alternative. Roque helps the pair reach it.","causal"],
    ["rival","proof","The same rival","The new history first heard through an inn wall turns up in the printing house.","convergence"],
  ].map(([from,to,label,note,kind])=>{
    const [a,b]=[from,to].map(key=>events.find(e=>e.id===key));
    return {from,to,label,shortLabel:label,note,kind,locator:a.locator+" · "+b.locator,books:a.books,refs:[0]};
  });
  const chronology={
    basis:"Each step is a passage in John Ormsby’s translation. I.XXXV interrupts and resumes a reading. In II.LIX a report, a refusal and a proposal come in quick succession.",
    uncertainty:"The positions give the sequence of disclosures. They cannot date the events in Florence against the listeners at the inn. The Saragossa tradition of I.LII has no independent date.",
    travel:"Follow Barcelona from Carrasco’s list of printing centres in II.III to the strand in II.LXI. The rival book is waiting in the printing house in II.LXII.",refs:[0],
  };
  return {
    name:"When the reading stops",
    note:"The first inn holds the travellers still while a story breaks off. At the next reading it is the journey that breaks off. Follow the page across the gap in Florence, then from an inn wall to the printing house.",
    geography:{chart:"timeline",archetype:"chronicle",calendar:"Passages in reading order",cartouche:[700,45],
      chronology,tracks,eras,
      annotations:[
        {at:[184,390],width:165,title:"Dorothea’s choice",text:"She asks for a story instead of a nap. In I.XXXV she has to play the princess again before she gets her ending. I.XXXII, I.XXXV."},
        {at:[347,746],width:227,title:"Blood and wine",text:"In Florence Leonela uses wine to wash away Camilla’s blood. At the inn Sancho takes the landlord’s wine for a giant’s blood. I.XXXIV–XXXV."},
        {at:[766,545],width:175,title:"A joust twice told",text:"Local tradition gives him the jousts in I.LII. Don Juan gives them to a rival in II.LIX. The knight decides to stay away."},
        {at:[1129,388],width:195,title:"Two men, then one",text:"The narrator thinks the two pairs speak for themselves. Tarfe still has to separate the knights on paper. The curate wants one death under two names. II.LXXII, II.LXXIV."},
      ],scale:{unit:"scene",segments,xLeft:157,xRight:1364,breakGap:27},axis:{ticks},events,links},
    places:{regions:{"A manuscript interrupted":[147,74,585,829],"A road refused":[739,74,630,829]}},
    books:books(["The story of Anselmo runs on its own time. The inn company never travels to Florence.",
      "Saragossa is a proposal, then a refusal. Only the knight described by Don Juan takes part in the tilt there."],
    readings.map((rows,i)=>[{
      name:i?"The book on the road":"The battle in the pause",stops:rows.map(row=>row[2]),refs:[0],
      note:i?"II.III–LXXIV. Barcelona shifts from a place of printing to a destination and back to a place of printing."
        :"I.XXIX–LII. Watch Dorothea acquire a kingdom, promise a county and ask for the end of a story.",
    }])),
  };
}

function itinerary() {
  const stations = [
    ["inn","The inn","The manuscript"],
    ["sierra","Sierra Morena","A princess"],
    ["spring","The spring","Andrés"],
    ["diego","Don Diego’s","Hospitality"],
    ["couple","Basilio’s","Newly married"],
    ["castle","Ducal castle","Departure"],
    ["tents","Mock Arcadia","A challenge"],
    ["grove","Cool grove","After the bulls"],
    ["book","Another inn","Rival history"],
    ["printed","Printed joust","Saragossa"],
    ["oak","The thicket","Roque"],
    ["sea","Barcelona","Arrival"],
  ].map(([id,name,sublabel],i)=>({id,name,sublabel,row:i+1}));
  const panels = [
    {id:"return",label:"I · Return",unit:"step"},
    {id:"wine",label:"I · Inn",unit:"day"},
    {id:"house",label:"II · Diego",unit:"day"},
    {id:"wedding",label:"II · Basilio",unit:"day"},
    {id:"turn",label:"II · Detour",unit:"step"},
  ];
  const samples = [];
  function add(panel,station,id,label,kind,position,locator,note,end) {
    const {unit,label:clock}=panels.find(p=>p.id===panel);
    const {name:place,row}=stations.find(s=>s.id===station);
    const book=titles[Number(locator.startsWith("II."))];
    samples.push({id,label,kind,position,end,stationId:station,place,row,order:samples.length+1,clock,unit,panelId:panel,
      travelerId:kind==="report"?"juan":"knight",books:[book],evidence:"primary",...cite(locator,note)});
  }
  add("return","inn","debt","No payment","departure",1,"I.XVII","Don Quixote rides away refusing to pay. Sancho stays behind long enough to be tossed in a blanket.");
  add("return","sierra","mask","Dorothea","stop",2,"I.XXIX","After many adventures the knight is in the Sierra Morena. Dorothea comes to ask for help under an assumed title.");
  add("return","spring","rebuke","Andrés","stop",3,"I.XXXI","The boy interrupts the meal by the spring to tell the company what became of him.");
  add("return","inn","return","Same garret","arrival",4,"I.XXXII","The landlord’s family recognises the pair. The knight asks for a better bed.");
  add("return","inn","cry","Sancho’s cry","stop",5,"I.XXXV","The curate pauses near the end of the Florentine tale. The adventure of the giant happens here, in the garret.");
  add("wine","inn","two-days","The cage","dwell",0,"I.XLVI · 19670–19679","The company has now spent two days at the inn. As they plan to leave, the curate and barber arrange for a cage and an oxcart. The count reaches this decision.",2);
  add("house","diego","four-days","Four days","dwell",0,"II.XVIII · 27051–27064","After four days with Don Diego, the knight asks leave to continue. Saragossa is still his destination.",4);
  add("wedding","couple","three-days","Three days","dwell",0,"II.XXII · 28125–28140","The newlyweds keep the travellers for three days. Don Quixote asks for a guide to the cave of Montesinos.",3);
  add("turn","castle","leave","For the jousts","departure",1,"II.LVII","Leaving the duke and duchess after the intervening adventures, the knight sets his course for Saragossa.");
  add("turn","tents","challenge","The tents","stop",2,"II.LVIII","The travellers join a pastoral party. Don Quixote challenges anyone who doubts the beauty of the shepherdesses. A herd of bulls answers him.");
  add("turn","grove","rest","A spring","stop",3,"II.LIX · 38699–38714","They sit by a spring to recover from the bruising encounter on the road.");
  add("turn","book","read","A new book","arrival",4,"II.LIX","At supper he overhears two readers discussing a history in which he has forgotten Dulcinea.");
  add("turn","printed","tilt","A rival’s tilt","report",5,"II.LIX · 38991–38996","Don Juan is at the inn. The knight who tilts at Saragossa appears in the rival history.");
  add("turn","book","refusal","He refuses","stop",6,"II.LIX · 38998–39009","Don Quixote vows to stay out of Saragossa to disprove the account. Don Jeronimo proposes Barcelona.");
  add("turn","oak","thicket","With Roque","stop",7,"II.LX · II.LXI","After the night in the thicket the pair join Roque. They spend three days and nights moving from place to place. These are travelling days.");
  add("turn","sea","strand","The strand","arrival",8,"II.LXI","The party reaches the strand on Saint John’s Eve. At daybreak the knight and squire see the sea.");
  for (const st of stations) {
    const here = samples.filter(sample=>sample.stationId===st.id);
    st.note = here.length===1 ? here[0].locator+" · "+here[0].note : st.id==="inn"
      ? "After the blanket in I.XVII, a return to the same garret in I.XXXII. By I.XLVI the company has spent two days here."
      : "II.LIX. Don Juan reports another knight’s joust. Don Quixote cancels his own visit to Saragossa.";
  }
  const title="How long can a knight stay?";
  return {
    name:title,
    note:"The same inn turns up twice. Read the first loop until Sancho interrupts. By the time the cage is planned the company has spent two days there. On the third sally even a four-day welcome at Don Diego’s cannot deflect the knight from Saragossa. A reader does it over supper.",
    geography:{chart:"diagram",archetype:"itinerary",kicker:"Don Quixote · Parts I and II",subtitle:"Three stays and a change of destination",edition:"John Ormsby · Project Gutenberg 996",
      spec:{title,work:"Don Quixote",edition:"John Ormsby",ordinate:"stop-sequence",
        colophon:"Each stay starts its own count. Steps on either side follow the telling.",
        notes:["I.XLVI counts two days up to the plan for the cage. II.XVIII and II.XXII count separate visits.","Don Juan reports a different knight’s tilt."],
        stations,panels,samples,travelers:[
          {id:"knight",name:"Don Quixote",note:"The knight who refuses to enter Saragossa."},
          {id:"juan",name:"Don Juan’s report",note:"The other knight’s joust is known here only through a reader at the inn."},
        ]}},
    books:books(["The two-day count belongs to the company at the inn as it plans to depart. No time is assigned to the interruption.",
      "The households count separate stays. Roque keeps moving. Saragossa enters only in what Don Juan tells the knight."]),
  };
}
