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
// The chapters below give the Spanish text at the precise turn in each
// route. Page numbers here are the CVC's internal chapter divisions.
const witnesses = [
  ["I.XXVI",26,2,["notebook","errand"]],
  ["I.XXXV",35,1,["skins","cry","blood","wine"]],
  ["II.XXII",22,1,["cave-guide","guide","three-days"]],
  ["II.XXIX",29,1,["bark","ebro","arrival"]],
  ["II.LV",55,1,["fall","pit","rescue"]],
  ["II.LIX",59,3,["refusal","juan","refuse","redirect","tilt"]],
  ["II.LXI",61,1,["roque","barcelona","sea","thicket","strand"]],
];
const sources = parts[0].sources.map(s => s[1]);
assert.deepEqual(parts[1].sources, parts[0].sources);

for (const [chapter,n,page] of witnesses) {
  const dir = "cap"+n;
  const leaf = page===1?"default":dir+"_0"+page;
  const part = chapter.startsWith("II.")?2:1;
  sources.push("https://cvc.cervantes.es/literatura/clasicos/quijote/edicion/parte"+part+"/"+dir+"/"+leaf+".htm");
}
const refsFor = rows => [...new Set(rows.flatMap(row=>row.refs))];
const series = {
  title:"Don Quixote", author:"Miguel de Cervantes", category:"Literary & historical",
  companion:group, sources, preview:[0,0,1400,960],
};
// Map visits and route summaries index their own book. Timeline events
// and itinerary samples index the shared geography bibliography instead.
const books = (limits, routes) => titles.map((title,i) => {
  const paths = routes?.[i] ?? [];
  const ids = [0,...refsFor(paths).filter(Boolean)].sort((a,b)=>a-b);
  const local = row => ({...row,refs:row.refs.map(n=>ids.indexOf(n))});
  return { title, sources:ids.map(n=>sources[n]), unit:"part", limits:limits[i],
    routes:paths.map(r=>({...local(r),visits:r.visits?.map(local)})) };
});
function cite(id, locator, note) {
  const part = parts[Number(locator.startsWith("II."))];
  const row = part.events.find(e => e[0] === locator.split(" ")[0]);
  assert.ok(row,locator);
  const refs = [row[3]-1];
  // A single CVC page can end halfway through a chapter.
  for (const [i,[chapter,,,ids]] of witnesses.entries())
    if (ids.includes(id) && locator.split(" · ").includes(chapter)) refs.push(i+1);
  return {locator,note,refs};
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
  return {name,major:true,refs:refsFor(visits),note:locator+". "+note,stops:visits.map(v=>v.place),visits};
}
function road() {
  // Insets share the page with a route diagram. The home village is the
  // common hinge, with the two Barcelona episodes on the same shore.
  const sites = {
    meadow:["The carriers’ meadow",109,443],
    inn:["The inn of the wineskins",232,215,0,106],
    sierra:["Sierra Morena",590,293],
    spring:["The spring",420,351,0,22],
    tents:["Mock Arcadia",961,566],
    book:["The inn of the rival book",834,460],
    oaks:["Roque’s thicket",1046,418],
    sea:["Barcelona",1178,308],
    home:["La Mancha village",584,701],
    vigil:["The first inn",351,747],
    oak:["Andrés’s oaks",105,798],
    silk:["The silk merchants",323,861],
    mills:["Windmills",483,595],
    coach:["The coach road",352,592],
    camp:["Goatherds’ camp",221,590],
    rock:["Marcela’s rock",92,590],
    flocks:["The hillock",303,444],
    fulling:["Fulling mills",473,454],
    chain:["The chain gang",613,434],
    glen:["Cardenio’s glen",468,244],
    canon:["The canon’s road",212,491],
    valley:["Ox pasture",189,681],
    toboso:["El Toboso",776,823],
    diego:["Don Diego’s house",940,834],
    wedding:["Wedding field",1090,854],
    cave:["Montesinos",1271,843],
    puppet:["The puppet inn",1300,706],
    grove:["Elm and beech",1176,738],
    ebro:["The Ebro",1046,707],
    hunt:["Hawking meadow",888,694],
    castle:["The duke’s castle",1088,573],
    barataria:["Barataria",1285,563],
    ricote:["Ricote’s grove",1287,419],
    pit:["The pit",1165,477],
    tarfe:["Tarfe’s inn",795,611],
  };
  const anchors = {}, settlements = {};
  for (const [key,[name,x,y,dx=0,dy=27]] of Object.entries(sites)) {
    anchors[key] = [x,y];
    settlements[name] = {at:anchors[key],kind:"illustrated",offset:[dx,dy],
      major:["inn","sierra","home","sea","book","barataria","castle","ebro","vigil","toboso","mills","cave"].includes(key)};
  }
  const site = k => sites[k][0];
  const draw = (key,part,scale=1) => place(part,...anchors[key],{scale});
  const passages=[], roads=[];
  function path(a,b,via,directed=true) {
    passages.push({from:site(a),to:site(b),via,directed});
    roads.push({kind:"highway",minZoom:1,points:[anchors[a],...via,anchors[b]]});
  }
  function gap(a,b,reason) {
    passages.push({from:site(a),to:site(b),directed:true,break:reason});
  }
  path("home","vigil",[[531,712],[467,748],[410,739]]);
  path("vigil","oak",[[283,732],[187,757],[147,789]]);
  path("oak","silk",[[142,839],[211,842],[270,864]]);
  path("silk","home",[[408,863],[477,827],[533,789]]);
  path("home","mills",[[559,649],[512,639]]);
  path("mills","coach",[[426,604],[396,583]]);
  path("coach","camp",[[315,585],[269,607]]);
  path("camp","rock",[[176,579],[134,595]]);
  path("rock","meadow",[[122,553],[116,509]]);
  path("meadow","inn",[[81,391],[137,339],[215,307]]);
  gap("inn","sierra","I.XVII–XXIII. Flocks, fulling mills and a chain of prisoners intervene before the travellers reach the mountains.");
  path("inn","flocks",[[240,303],[286,343],[270,384]]);
  path("flocks","fulling",[[351,420],[404,448]]);
  path("fulling","chain",[[505,435],[566,451]]);
  path("chain","sierra",[[643,399],[626,352]]);
  gap("sierra","inn","I.XXVI. Sancho finds the high road and comes to the inn next day. His path back to it is unspecified.");
  path("inn","glen",[[246,302],[369,322],[426,304]]);
  path("glen","sierra",[[509,270],[544,292]]);
  path("sierra","spring",[[538,337],[489,324]]);
  path("spring","inn",[[339,350],[258,287]]);
  path("inn","canon",[[210,306],[183,363],[198,424]]);
  path("canon","valley",[[174,543],[155,615]]);
  path("valley","home",[[247,658],[320,682],[424,671],[495,691]]);
  path("home","toboso",[[623,765],[681,807],[736,804]]);
  path("toboso","diego",[[821,791],[884,829]]);
  path("diego","wedding",[[998,862],[1045,839]]);
  path("wedding","cave",[[1150,830],[1204,853]]);
  path("cave","puppet",[[1317,800],[1291,764]]);
  path("puppet","grove",[[1251,730],[1212,711]]);
  path("grove","ebro",[[1139,714],[1080,724]]);
  path("ebro","hunt",[[997,675],[947,702]]);
  path("hunt","castle",[[953,671],[1042,639]]);
  path("castle","barataria",[[1150,595],[1208,554]]);
  path("barataria","ricote",[[1327,515],[1306,467]]);
  path("ricote","pit",[[1254,457],[1200,447]]);
  path("pit","castle",[[1131,504],[1144,540]]);
  path("castle","tents",[[1041,545],[1003,567]],false);
  path("tents","book",[[915,509],[876,503]]);
  path("book","oaks",[[913,414],[963,435]]);
  path("oaks","sea",[[1062,357],[1131,337]]);
  gap("sea","tents","II.LXVI–LXVII. A village dispute on the fifth day precedes a meeting with Tosilos. The pastoral field is recognised farther along.");
  path("castle","tarfe",[[1026,592],[911,625],[858,594]]);
  path("tarfe","home",[[759,663],[710,681],[650,663]]);
  const hills = [[-121,-26],[-84,-81],[-55,-68],[-4,-146],[37,-73],[64,-91],[127,-28]];
  const relief = points => join(line(smooth(points,12),1.7),K.hachures(points,{gap:7,length:30}));
  const mill = (x,y,scale) => place(join(
    shape([[-15,0],[-10,-44],[10,-44],[15,0]],"masonry","#f5e2b9"),
    shape([[-15,-44],[0,-59],[15,-44]],"roof",wine),shape(box(-4,-13,8,13),"interior","#653722"),
    times(4,i=>place(join(line([[0,0],[0,-33]],2),shape(box(0,-32,6,23),"interior",paper,"horizontal")),0,-39,{turn:31+i*90})),
    shape(ring(0,-39,4,4),"metal",gold)),x,y,{scale});
  const trees = (seed,h=54) => join(F.tree(-19,-4,{h:h-11,seed}),F.tree(9,0,{h,seed:seed+3}));
  const scene = join(
    draw("inn",place(garret(),0,115),.65),place(rival(),949,259,{scale:.68}),
    draw("sea",join(K.sun(33,-173,52),K.cloud(-87,-177,96,17),
      K.skyline(-117,-72,234,{high:72,low:19,tint:"#d7bb81"}),
      K.water(-116,-61,233,44,{waves:8}),B.tower(-102,-55,{h:103,w:32,top:"cone"}),
      B.tower(-64,-55,{h:79,w:29}),F.boat(43,-29,{scale:1.7,crew:3}),
      line([[-119,-12],[-51,-9],[0,0],[86,-8],[120,4]],1.6)),.72),
    draw("book",join(B.house(0,0,{floors:2,roofs:"hip",w:51,pitch:19,scale:1.7}),
      F.tree(65,-4,{h:56,seed:32})),.73),
    draw("oaks",join(F.tree(-36,-8,{h:62,seed:22}),F.tree(4,-5,{h:79,seed:53}),F.tree(46,-9,{h:46})),.77),
    draw("tents",join(B.tent(45,-11,{w:80,h:60,stripe:"#867244"}),
      B.tent(-25,0,{w:97,h:75,stripe:"#a75038"}),F.person(46,0,{hold:"staff",dress:"gown",scale:1.45})),.61),
    draw("sierra",join(relief(hills),relief([[-83,-37],[-29,-94],[5,-62],[23,-75],[90,-34]]),
      F.tree(55,-3,{h:45,seed:27})),.59),
    draw("spring",join(shape(ring(0,0,25,9),"water","#64969a","wave"),F.rock(15,-7,{scale:1.4}))),
    draw("meadow",join(F.horse(-11,-9,{scale:1.5,gait:"walk",tint:"#c7b391"}),
      F.horse(40,-24,{scale:1.5,flip:true}),F.horse(31,0,{scale:1.45,flip:true,tint:"#8e503b"}),
      F.tree(-54,7,{h:48}))),
    draw("home",join(B.house(-32,0,{w:28}),B.church(5,0,{scale:.78}),B.house(37,0,{w:29,floors:2}))),
    draw("vigil",join(B.house(-9,0,{w:61,roofs:"hip",floors:2,pitch:18}),F.well(34,0,{scale:1.3}))),
    draw("oak",join(trees(20,65),F.horse(28,0,{scale:1.3}))),
    draw("silk",join(F.rider(-18,0,{hat:"brim",scale:1.35}),F.rider(18,-6,{hat:"brim",tint:"#446b64",scale:1.3}))),
    draw("mills",join(mill(29,-11,.64),mill(-11,0,1.1))),
    draw("coach",F.carriage(18,0,{horses:2,scale:1.45,flip:true,tint:"#994835"})),
    draw("camp",join(B.hut(-13,0,{scale:1.5}),F.fire(18,0),F.person(31,0,{hold:"staff",scale:1.8}))),
    draw("rock",join(F.rock(2,0,{h:31,w:69}),F.person(-4,-30,{scale:1.9,dress:"gown",tint:"#38645f",hat:"long"}))),
    draw("flocks",join(times(5,i=>place(join(
      line([[-4,-9],[-5,0],[-4,-9],[4,-9],[5,0]],1.5),
      shape(ring(0,-9,9,6),"interior",paper),shape(ring(9,-10,3,4),"interior","#795b41")),i*19-38,i%2?-20:-1,{flip:i>2})))),
    draw("fulling",join(B.hut(-16,0),B.house(12,-4,{w:36,chimney:false}),F.wheel(2,-10,12))),
    draw("chain",join(times(4,i=>F.person(i*16-24,0,{scale:1.92,pose:"walk",tint:i%2?"#885237":"#565744"})),
      line([[-27,-27],[-16,-24],[-7,-27],[1,-25],[9,-27],[19,-24],[26,-27]],1.8))),
    draw("glen",join(F.tree(-12,-4,{h:47}),F.rock(8,0,{w:27}),F.person(27,0,{scale:1.7}))),
    draw("canon",join(F.cart(-15,0,{draw:"ox"}),shape(box(-28,-32,25,19),"scaffold",paper),times(5,i=>line([[-26+i*5,-32],[-26+i*5,-13]],1.5)))),
    draw("valley",join(F.ox(-14,0,{scale:1.54}),F.ox(20,-6,{flip:true,scale:1.32}))),
    draw("toboso",join(B.house(-29,0),B.church(12,0,{scale:.68}))),
    draw("diego",B.house(0,0,{floors:2,w:62,pitch:17,roofs:"hip",roofTint:"#525d47"})),
    draw("wedding",join(F.fire(-24,0,{scale:1.4}),F.person(3,0,{dress:"gown",tint:"#586868",hat:"bun",scale:2.3}),
      F.person(25,0,{scale:2.3,flip:true,tint:"#613633"}))),
    draw("cave",join(F.cave(0,-2,{w:78,h:39,tint:"#45352b"}),line([[10,-51],[3,-19],[4,-5]],2))),
    draw("puppet",join(B.house(-12,-6,{w:51,floors:2,pitch:16}),F.person(21,0,{hat:"brim",scale:2}))),
    draw("grove",trees(18)),draw("ebro",F.boat(0,0,{crew:2,scale:1.7})),
    draw("hunt",join(F.rider(0,0,{horseTint:"#f2debd",tint:"#375837",scale:1.45}),F.bird(21,-39))),
    draw("castle",B.castle(0,0,{scale:.51})),
    draw("barataria",join(B.church(6,0,{scale:.64}),B.gatehouse(0,0,{scale:.7}),B.tower(-30,0,{h:35,w:15}),B.tower(30,0,{h:35,w:15}))),
    draw("ricote",join(trees(29,64),F.person(-6,0,{hold:"staff",hat:"brim",scale:1.9}))),
    draw("pit",join(F.rock(-22,-6,{w:21}),shape(ring(0,-2,23,9),"interior","#514033"),line([[5,-3],[11,-26],[19,-35]],2))),
    draw("tarfe",B.house(0,0,{floors:2,w:43,pitch:14,roofTint:"#875842"})),
    // The crease ends above the two roads at the shared village.
    [-3,3].map(dx=>line([[700+dx,210],[700+dx,623]],1.2,"guide")),
    [210,623].map(y=>shape([[690,y],[700,y-12],[710,y],[700,y+12]],"metal",gold)));
  function stop(id,key,label,locator,note,links) {
    return {id:(locator.startsWith("II.")?"detour":"princess")+"/"+id,place:site(key),label,...cite(id,locator,note),links};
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
  const vigil = route("A knight on borrowed credit","I.I–V",
    "The keeper’s advice to carry money sends the new knight home. Before he gets there he tries to settle a debt and loses his lance.",[
      stop("naming","home","Before the back door opens","I.I · I.II","He gives his horse a name, appends La Mancha to his own and chooses a lady. Only after slipping away does he remember he still needs someone to dub him a knight."),
      stop("trough","vigil","A watch by the well","I.II · I.III","The innkeeper diverts the vigil to a courtyard. Carriers need the trough for their animals. After two attacks on them, the keeper consults his account book and hurries the ceremony along."),
      stop("wages","oak","An order to pay","I.IV · 3367–3481","A mare stands at one oak and a boy at another. Don Quixote reckons Andrés is owed sixty-three reals. The master promises to pay at home and beats the boy again once the knight has gone.",link("wages","What Andrés is owed")),
      stop("traders","silk","Proof of beauty","I.IV · 3500–3590","After a fork in the road, merchants bound for Murcia to buy silk want to see Dulcinea before proclaiming her beauty. Rocinante stumbles in the charge. A muleteer breaks up the knight’s lance."),
      stop("alonso","home","A neighbour brings him in","I.V · Pedro Alonso’s return","Pedro Alonso puts him on the ass and secures even the broken lance to Rocinante. The neighbour waits for darkness to bring him into the village."),
    ]);
  const marcela = route("Following Marcela","I.VII–XV",
    "Sancho rides out in hope of an island. A meal with goatherds draws the travellers to a burial, then into the woods in pursuit of the woman the mourners blame.",[
      stop("squire","home","An island for a squire","I.VII · second departure","The knight recruits a neighbour with the prospect of a governorship. They leave by night, Sancho riding his ass with provisions."),
      stop("sails","mills","A sail takes the lance","I.VIII · 4361–4405","Sancho can explain the turning of the stones. Don Quixote insists on giants and charges. A gust breaks the lance and sweeps horse and rider over the plain."),
      stop("biscayan","coach","A duel left hanging","I.VIII · I.IX","On the road towards Puerto Lapice, friars happen to travel ahead of a coach. Quixote reads an abduction into the arrangement. The text breaks off with his sword and the Biscayan’s raised.",link("cut","Where the account breaks")),
      stop("supper","camp","News over supper","I.XI · I.XII","After the meal with the goatherds a lad brings word of Chrysostom’s death. His unusual burial request sends a party out to see the funeral."),
      stop("marcela","rock","A voice above the grave","I.XIII · I.XIV","The grave is being dug by the rock. Marcela speaks from above it, rejecting the idea that another person’s love can oblige her to return it. She walks off into the wood."),
      stop("search","meadow","A search abandoned","I.XV · 6309–6320","Don Quixote and Sancho spend more than two hours looking for her in the wood. The search ends in the heat at a stream where they let the animals loose and share provisions."),
    ]);
  const flight = route("The road into hiding","I.XVII–XXIII",
    "A succession of supposed battles ends in a real fear of pursuit. Sancho finally persuades his master to leave the highway.",[
      stop("leave","inn","Over the wall","I.XVII · the blanket","Quixote outside can see the men tossing Sancho inside but cannot get over the wall. Maritornes supplies a drink. Sancho gets away with the debt outstanding."),
      stop("sheep","flocks","A view of two armies","I.XVIII · 7420–7544","Dust rising in two directions brings them up the hillock to watch. Sancho stays there as the knight rides down into the sheep and the shepherds reach for their slings."),
      stop("din","fulling","Six hammers","I.XX · 8355–8399","After a night listening in the dark they go through chestnut trees. At the foot of the rocks, falling water and six hammers working in alternation explain the noise."),
      stop("gines","chain","A mission refused","I.XXII · the freed prisoners","The knight frees a chain of men bound for the galleys and wants them to present themselves together to Dulcinea. Ginés explains the danger of travelling in a group. Stones follow."),
      stop("valise","sierra","Out of reach of the Brotherhood","I.XXIII · 9486–9588","Sancho urges the refuge of the crags. There a torn valise yields gold for the squire and writing for the knight. The search for its owner leads to Cardenio."),
    ]);
  const errand = route("Sancho and the missing letter","I.XXV–XXIX",
    "Follow the messenger as far as the inn and back to his master. His later account of Dulcinea sifting wheat adds no stop in El Toboso.",[
      stop("penance","sierra","A letter in a notebook","I.XXV · the isolated peak","A brook runs beneath the peak where the knight will do penance. He writes to Dulcinea and adds an order on his niece for three young asses. Sancho must first see a sample of the penance."),
      stop("notebook","inn","A tale from memory","I.XXVI · 11040–11148","The blanket keeps Sancho outside despite his appetite. The curate and barber recognise Rocinante and his rider. Unable to produce the notebook, Sancho mangles the letter in recitation."),
      stop("broom","glen","A trail of branches","I.XXVII · 11304–11338","Sancho recognises the broom branches he laid down. He goes ahead while the curate and barber wait in the shade by a rivulet. They hear a man singing."),
      stop("answer","sierra","An answer without delivery","I.XXIX · 12514–12524","Back with the party, Sancho reports his master’s refusal to obey the summons he attributed to Dulcinea. The knight wants to earn her favour first. Dorothea can offer him just such a feat."),
    ]);
  const cart = route("The curate’s convoy","I.XLVI–LII",
    "The men who disguised a rescue as an enchantment must make concessions to the appetites of the oxen and of their passenger.",[
      stop("cage","inn","A cage for the sleeper","I.XLVI · the signal to leave","The curate and barber have a cage made. Disguised companions bind Don Quixote as he sleeps and the barber supplies a prophecy to explain the journey."),
      stop("oxen","canon","A canon overtakes the cart","I.XLVII · 19907–19968","Officers flank the cart. The carter proposes a valley for the oxen but the barber knows a better one. A faster party catches up and the canon of Toledo asks about their prisoner."),
      stop("pasture","valley","Freedom on parole","I.XLVIII · I.XLIX · I.LII","At pasture the oxen are unyoked. The knight gets out on his word. When he sees white-clad penitents coming down a slope, he mistakes the image in their procession for a woman in distress."),
      stop("plaza","home","An audience in the plaza","I.LII · 21422–21455","After the blow in the procession the knight consents to go back in the cart. The carter makes him comfortable on hay. The village square is full when the procession of oxen and escorts arrives."),
    ]);
  const cave = route("From a palace to a cave","II.VIII–XXIII",
    "First Sancho must show his master a palace he has never seen. By the cave it is Don Quixote who has to describe a world his companions cannot check.",[
      stop("third","home","A third departure","II.VII · II.VIII","After bargaining over wages, Sancho leaves with the knight. Carrasco accompanies them a little way. Don Quixote wants his lady’s blessing before any further exploit."),
      stop("church","toboso","The dark mass ahead","II.IX · II.X","A building that might be Dulcinea’s palace proves to be the church. They withdraw before daybreak. Sancho later presents one of three countrywomen on the road as their lady."),
      stop("diego","diego","A poet in the household","II.XVIII · 27051–27064","Don Diego’s son Lorenzo tests his guest in conversation. After four days the knight presses on, still intending to attend the jousts at Saragossa."),
      stop("basilio","wedding","A bridegroom replaced","II.XX · II.XXI","Camacho provides the banquet. Basilio’s apparent mortal wound wins a wedding to Quiteria before he reveals the trick. Don Quixote stands ready to defend the marriage."),
      stop("cave-guide","cave","At the lip of the cave","II.XXII · II.XXIII","After three days with the newlyweds a scholar guides the pair. The men above lower the knight by rope. The duration of the visit and the identity of the woman he says he saw below are both in dispute.",link("inside","Two reckonings of time")),
    ]);
  const boat = route("Rescues that cost money","II.XXIV–XXXI",
    "Master Pedro presents a bill for a rescue on stage. Fishermen lose a boat to another rescue and have a second claim on the travellers’ purse.",[
      stop("margin","cave","An objection in the margin","II.XXIV · translator’s preface to the chapter","The translator reports a marginal doubt by Cide Hamete about the adventure just narrated. The knight asks his guide about a place to spend the night."),
      stop("pedro","puppet","A sword among puppets","II.XXV · II.XXVI","Master Pedro has a divining ape and a portable theatre. Don Quixote attacks the pursuing figures to save the lovers. The players then value the wreckage piece by piece."),
      stop("pain","grove","A sore night","II.XXVII · II.XXVIII · 30132–30140","Sancho’s imitation of an ass brings a beating from men sensitive about braying. He sleeps under a beech, his master under an elm. They set off for the river at dawn."),
      stop("bark","ebro","An oarless craft","II.XXIX · 30160–30175, 30337–30356","Two days after leaving the grove they find a boat tied to a tree. Current draws it towards mill wheels. The millers rescue the would-be rescuers and the fishermen demand payment."),
      stop("hawk","hunt","A lady in green","II.XXX · the hunting party","The next day they emerge from a wood to see a hawking party on a meadow. Sancho approaches the lady on the white mount. The duchess already knows the pair from their printed history."),
      stop("welcome","castle","Honours arranged in advance","II.XXXI · reception at the castle","The duke rides ahead to give instructions. Servants know the traveller’s name and provide a ceremonial welcome that seems to establish the reality of his vocation."),
    ]);
  const govern = route("Sancho goes to govern","II.XLIV–LV",
    "The duke lends the name of an island to a walled settlement. The squire leaves on his own account and gets nearer to his master underground than he knows.",[
      stop("parting","castle","A squire leaves his master","II.XLIV · the departure for office","The duke’s steward accompanies Sancho to his government. Don Quixote stays behind. Neither companion enjoys the separation as much as the elaborate send-off suggests."),
      stop("keys","barataria","Keys, cases and an alarm","II.XLV · II.LIII","The municipality offers keys to a walled town and names the new governor. After hearing suits by day and being trampled between shields during a night alarm, Sancho asks for his ass."),
      stop("pilgrim","ricote","A neighbour among pilgrims","II.LIV · 37323–37413","One of six pilgrims recognises Sancho. It is Ricote, his expelled neighbour. They go off the road for a meal in a grove. Their conversation costs Sancho the remaining daylight for his ride."),
      stop("fall","pit","A voice from below","II.LV · 37603–37729","Half a league from the castle, looking for a place to sleep, Sancho falls with Dapple among ruins. A passage brings him to an opening where the knight hears his voice."),
      stop("ropes","castle","A governor’s account","II.LV · 37778–37845","Help fetched from the castle raises Sancho and Dapple. Back before the duke and duchess the former governor reports what he gained from office, including a great deal of hunger."),
    ]);
  const retreat = route("Home under a vow","II.LXIV–LXXIV",
    "The White Moon’s terms send the knight back through familiar places. A second inn on the way home brings him face to face with a man from the rival book.",[
      stop("moon","sea","Terms on the strand","II.LXIV · II.LXV","The Knight of the White Moon defeats Don Quixote on the beach and requires a year away from arms. Don Antonio learns privately that the victor is Carrasco."),
      stop("pastoral","tents","A field recognised","II.LXVII · 41200–41213","Don Quixote recognises the site of the bulls. Remembering the mock Arcadia, he proposes that he and Sancho use their enforced retirement to become shepherds."),
      stop("bier","castle","An unwilling return","II.LXVIII · II.LXIX","Armed men drive the travellers in silence to the same castle. In the court Altisidora lies in state. Another theatrical revival calls for bodily punishment of Sancho."),
      stop("certificate","tarfe","Tarfe gives evidence","II.LXXI · II.LXXII","At an inn with painted hangings Don Quixote hears a name he knows from the rival history. Álvaro Tarfe makes a declaration distinguishing the knights before the alcalde and a notary.",link("tarfe","Two knights on paper")),
      stop("hare","home","From omens to a will","II.LXXIII · II.LXXIV","At the village entrance a quarrel and a hunted hare look like bad signs for Dulcinea. The scheme for a pastoral life survives the arrival. Illness, a will and Alonso Quixano’s death put an end to it."),
    ]);
  return {
    name:"Two inns",anchors,scene,passages,
    note:"Start at the shared village. The first sally loops below it. The second goes left to the mills, the third right towards El Toboso. Above, a dream interrupts a reading on one page and a reading interrupts a journey on the other. The crossed rider belongs to Don Juan’s account. Roads select episodes, with scenery and shore drawn to tell the story. Distances and bearings are unknown.",
    geography:{chart:"land",cartouche:[700,59],climate:"none",allEstimated:true},
    land:{roads,
      // The only open coast is at the strand of Barcelona (II.LXI, LXIV).
      coast:[[[-40,-40],[1460,-40],[1390,80],[1344,136],[1338,193],[1315,209],[1306,248],[1276,282],
        [1284,294],[1312,319],[1322,354],[1353,366],[1408,435],[1460,1010],[-40,1010]]],
      // I.XV (pasture), XX (mill stream), XXV (penance), XXVII
      // (the waiting place) and II.XXIX (boat). Each reach stands alone.
      rivers:[
        [[41,399],[69,417],[70,437],[111,447],[141,438],[156,454]],
        [[534,369],[499,385],[500,409],[475,442],[441,455],[404,495]],
        [[643,254],[627,277],[601,286],[548,284],[525,309]],
        [[442,197],[437,226],[451,243],[475,250],[486,270]],
        [[1232,615],[1162,642],[1122,632],[1081,653],[1060,699],[1031,713],[962,733],[925,756]],
      ],
      // The rocks above the hammers, the sheep lookout, the mountain
      // refuge and the descent of the penitents (I.XVIII, XX, XXIII, LII).
      hills:[[[273,392],[303,409],[340,399]],[[490,378],[524,364],[560,371]],
        [[47,687],[79,660],[128,672]]],
      ridges:[[[611,233],[642,218],[662,243]]],
      forests:[M.wood([[1174,374],[1214,357],[1246,382],[1227,415],[1187,426],[1148,410]]),
        M.wood([[45,491],[86,480],[99,499],[77,534],[40,529]]),
        M.wood([[61,725],[118,702],[158,724],[145,756],[83,768],[51,753]])]},
    places:{settlements,titles:{
      "I · A story interrupted":[280,65,0,27,"plain"],
      "Florence in the tale":[125,109,0,17,"plain"],
      "Micomicon in sleep":[328,109,0,17,"warning"],
      "II · A journey altered":[1093,65,0,27,"plain"],
      "Saragossa refused":[950,155,0,20,"warning"],
      "The rival’s joust":[949,359,0,16,"plain"],
      "The first sight of sea":[1169,109,0,17,"plain"],
      "I.XXXV · A giant’s blood or wine?":[352,926,0,19,"plain"],
      "II.LIX · A knight turns aside":[1051,926,0,19,"plain"],
    },regions:{"At the wineskins":[22,42,666,890],"Around Saragossa":[711,42,667,890],
      "The first sally":[35,605,646,323],"Sancho’s government":[997,327,375,330]}},
    books:books([
      "The first route selects episodes on the second sally. Follow the other paths for the first departure, Sancho’s undelivered letter and the return by cart. Florence belongs to the manuscript and Micomicon to Dorothea’s performance.",
      "The opening route reaches Barcelona. Saragossa remains a rejected destination. The other journeys trace the search for Dulcinea, the duke’s reception, Sancho’s separate governorship and the homecoming.",
    ],[[first,vigil,marcela,flight,errand,cart],[third,cave,boat,govern,retreat]]),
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
    ["claim","Claims","In play or dispute","#8e3e3e"],
    ["listener","Voices","Who speaks","#965323"],
    ["road","The road","Where they are","#366951"],
    ["sancho","Sancho","Household and office","#8a632a"],
    ["stage","Performance","Roles and devices","#7b5884"],
  ].map(([id,label,sublabel,tint])=>({id,label,sublabel,tint,kind:"thread"}));
  const readings = [
    [
      ["names","text","New names","I.I · 2791–2844","Four days go on the horse’s name. The reader of romances then chooses his own, appending La Mancha as Amadis appended Gaul. He makes Aldonza Lorenzo into Dulcinea del Toboso before either adventure or messenger has reached her."],
      ["solo","road","Out alone","I.II · the back door","He slips out before dawn. Once on the plain he remembers that an undubbed knight cannot properly take up arms. This oversight makes the identity of the first person able to confer the honour an urgent question."],
      ["vigil","stage","The account book","I.III · 3189–3298","The innkeeper offers the yard for the vigil. When carriers move the armour to water their animals, Don Quixote strikes them. The keeper shortens the ceremony, using his book of feed accounts to lend it the authority of a rite."],
      ["wages","claim","Sixty-three reals","I.IV · 3367–3481","Don Quixote orders a farmer to settle nine months of wages at seven reals a month and accepts his assurance of payment. Once the knight rides away, the farmer ties Andrés back to the oak. The boy will have a second chance to speak."],
      ["fall","road","A broken lance","I.IV · 3500–3590","The merchants from Toledo will endorse Dulcinea’s beauty if given even a little likeness to judge. The knight requires belief on hearsay alone. His charge ends when his mount stumbles, leaving him within reach of a muleteer."],
      ["neighbour","listener","Pedro Alonso","I.V · the neighbour’s name","The man who finds him tries to restore their ordinary identities by naming himself and his neighbour. The fallen reader answers from a world in which a single man may stand for a whole company of heroes. The peasant brings him home."],
      ["library","stage","A sealed room","I.VI · I.VII","The curate and barber judge books individually until weariness overtakes the examination. The household removes the room’s entrance as well as the books. A story about a visiting enchanter supplies the reader with a reason for the disappearance."],
      ["island","sancho","An island offered","I.VII · recruitment","A poor neighbour with a family accepts the prospect of governing an island. He prepares his ass and provisions. The next departure by night now has two riders and a second household whose fortunes depend on the adventures."],
      ["mills","road","The sails turn","I.VIII · 4361–4405","Sancho knows how the sails drive the stones. His master charges what he calls a giant. The wind catches the sail just as the lance meets it, leaving horse and rider on the ground and the squire to go to their aid."],
      ["cut","text","Swords held up","I.VIII · last paragraphs","The Biscayan has taken a cushion from the coach to use as a shield. With both swords ready to fall, the account runs out of written material. The very next adventure concerns the search for the rest of the book."],
      ["papers","listener","A reader laughs","I.IX · 4741–4777","In the Alcana of Toledo a Morisco reads a marginal joke about Dulcinea on some papers offered to a silk merchant. His laughter prompts a question. The buyer recognises the name and commissions a translation from Arabic."],
      ["duel","road","The blow falls","I.IX · the resumed fight","The new papers even supply a picture of the combatants. The Biscayan strikes first and cuts away part of an ear. Don Quixote prevails and the ladies must undertake that the defeated man will present himself to Dulcinea."],
      ["acorns","stage","A golden age","I.XI · 5152–5226","A handful of acorns moves the guest to address his hosts on an age of common possession. The goatherds listen in silence. Sancho gives his attention to the food and the second wineskin."],
      ["defence","listener","Marcela","I.XIII · I.XIV","At Chrysostom’s grave a woman the mourners blame for his death takes the argument into her own hands. From the rock Marcela denies that beauty imposes a duty to love. She leaves without waiting for an answer."],
      ["blanket","sancho","A bill in kind","I.XV · I.XVII","Looking for Marcela leads to the pasture, the beating by the carriers and the need for a bed. Don Quixote leaves the inn claiming exemption from payment. Sancho follows his example and pays for it in the blanket."],
      ["rueful","claim","By torchlight","I.XIX · 7906–7952","After a meeting with a funeral escort Sancho gives his master the title Knight of the Rueful Countenance. Torchlight has shown him fatigue or a shortage of teeth. Don Quixote credits the invention to the sage writing his history."],
      ["hammers","stage","A horse held still","I.XX · night and dawn","To keep his master from pursuing a terrible sound in the dark Sancho quietly binds Rocinante’s legs. He removes the restraint by daylight. Water plunges off the rocks, and six fulling hammers turn terror into a subject for mimicry."],
      ["basin","claim","Mambrino’s prize","I.XXI · rain on the highway","A barber puts a brass basin over his hat to keep it dry. To Don Quixote the gleam in the rain announces Mambrino’s helmet. The barber runs and leaves behind the object that will divide the company at the inn."],
      ["gines","road","A chain broken","I.XXII · Ginés de Pasamonte","One chained prisoner has written a life which cannot be finished while he is alive. Don Quixote frees the men. Ginés refuses to travel in a conspicuous party to thank Dulcinea. Fear of the Brotherhood turns the pair towards the Sierra."],
      ["valise","text","A torn valise","I.XXIII · 9573–9708","Sancho takes the gold. Don Quixote takes an interest in the verse and the unfinished business suggested by a letter among the papers. The owner of the abandoned belongings becomes the object of a search in the mountains."],
      ["cardenio","listener","Cardenio","I.XXIV · the Amadis dispute","Cardenio asks for an uninterrupted hearing. His account reaches a book of chivalry that Luscinda liked. The listener objects to what Cardenio says about Queen Madasima and the story ends in blows before the lovers’ fate can be heard."],
      ["letter","text","A double errand","I.XXV · the notebook","The knight writes to Dulcinea from the place chosen for his penance. The notebook will also carry an order for three young asses. Sancho has a personal reason to want the writing preserved, apart from his duty to his master."],
      ["notebook","sancho","Empty pockets","I.XXVI · 11043–11148","The next day Rocinante and Sancho are recognised at the very inn of the blanket. Sancho searches for the notebook. His attempt to dictate the letter to the curate and barber turns its elaborate courtesies into nonsense."],
      ["brook","listener","New listeners","I.XXVII · I.XXVIII","Sancho leaves his companions by a stream. Singing brings the two to Cardenio, who can at last tell how he lost Luscinda. The voice of a stranger beside the brook adds Dorothea’s account of the same Don Fernando."],
      ["mask","claim","Dorothea’s disguise","I.XXIX · I.XXX","Dorothea adopts the role of a displaced princess. She asks the knight for help against a giant who threatens her kingdom."],
      ["wheat","sancho","Wheat in a yard","I.XXXI · Sancho’s account","Asked about the delivery, Sancho puts Dulcinea at work sifting wheat. The knight supplies the more exalted details he would prefer to hear. The meeting exists in the messenger’s account, which his earlier movements give good reason to doubt."],
      ["rebuke","road","At the spring","I.XXXI · 13550–13676","The party at the spring hears the knight’s account of his good deed. The very boy he freed at the oak tells them what happened once his protector left. Andrés asks him never to come to his aid again."],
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
      ["reunion","stage","Two couples","I.XXXVI · 15869–15971","Before the assembled company Dorothea appeals to Fernando in her own person. When he lets go of Luscinda, Cardenio steps forward to catch her. The four people whose divided histories were heard in the Sierra now occupy the same room."],
      ["arrival","road","Two new guests","I.XXXVII · the veiled traveller","A man in the dress of a returned captive and a veiled woman enter the crowded inn. The women make room for the newcomer. She corrects the name Zoraida to Maria. Her companion’s account will explain the importance of that change."],
      ["captive","listener","A soldier","I.XXXVIII · I.XXXIX","After the knight’s discourse on arms and letters, the company asks for the captive’s life. His father offered three sons different roads to a living. The soldier’s account of service and capture belongs to a past he is recalling at supper."],
      ["reed","text","A reed in Algiers","I.XL · 17050–17226","A reed lowered from a window singles out the captive. Money comes first, then a paper in Arabic. A renegade can read the offer of help and set down a reply. The reed that delivered the message also carries the answer up."],
      ["escape","claim","Which shore?","I.XLI · 17967–18067","In the captive’s account the escaping party reaches land after losing its valuables at sea. The first shepherd they address flees. One of the captives recognises an uncle among the approaching riders. Only now can he place their landing near Velez Malaga."],
      ["brothers","listener","A brother","I.XLII · 18323–18354","The curate tests how the judge will receive news of his brother by withholding the fact that the captain is in the inn. The judge’s emotion makes the introduction safe. The brothers embrace and the judge welcomes Zoraida."],
      ["vote","stage","Two barbers","I.XLIV · I.XLV","The claimant knows his basin. The knight’s barber supports the helmet story and Don Fernando collects opinions in whispers about the pack-saddle. The supposed vote transforms the saddle in public even as its owner protests."],
      ["receipt","text","Eight reals","I.XLVI · 19487–19494","Behind the knight’s back the curate pays the barber eight reals for the basin. A receipt closes the practical dispute over ownership while leaving Don Quixote free to keep his explanation of the object."],
      ["cage","stage","A wooden cage","I.XLVI · I.XLVII","Two days into the company’s stay the curate and barber arrange transport. Familiar faces go under disguises and the barber alters his voice. A prophecy helps persuade the prisoner to accept the slow progress of an enchanted journey by oxen."],
      ["return","road","Home on hay","I.LII · 21305–21455","Released from the cage, Don Quixote tries to free a sacred image from a procession praying for rain. A blow sends him back to the cart. A truss of hay cushions the passenger who comes through the village square before a crowd."],
      ["tradition","claim","A tradition","I.LII · 21524–21530","The first part ends with a La Mancha tradition of jousts at Saragossa on a third sally. The narrator lacks documents for this journey."],
    ],[
      ["printed","sancho","In a book already","II.II · Sancho brings news","Sancho brings word from the bachelor that their adventures are in print. He is startled that the author knows even their private talk. Don Quixote sends him to fetch the man who has seen the volume."],
      ["press","text","Barcelona prints","II.III","Carrasco names Barcelona among the places printing their adventures. He is still talking to the pair at home."],
      ["advice","listener","Carrasco advises","II.IV","The bachelor recommends the jousts at Saragossa."],
      ["teresa","sancho","Teresa’s terms","II.V · their daughter’s future","A government is still only a prospect when Sancho discusses it with his wife. He imagines a high marriage for their daughter. Teresa would rather keep her near home and marry her within the family’s station."],
      ["departure","road","Off again","II.VII · II.VIII","After a dispute over wages and Carrasco’s offer to serve as squire, Sancho stays in the post. The bachelor accompanies the pair for half a league. Once he leaves, the knight sets El Toboso ahead of any adventure."],
      ["church","claim","The wrong palace","II.IX · midnight in El Toboso","A large dark shape offers Don Quixote a first guess at the location of the palace. It proves to be the church. Under pressure to lead, Sancho admits that the earlier visit he described was known to him only by report."],
      ["peasant","stage","Three riders","II.X · the countrywomen","Charged with bringing back news, Sancho waits outside the town and chooses three approaching riders. He kneels to one and calls her Dulcinea. His master sees a countrywoman and gives enchanters the credit for the discrepancy."],
      ["mirrors","road","The fallen knight","II.XIV · 25778–25832","At the lifting of the visor the face beneath the mirrors is Carrasco’s. The other squire removes his false nose and Sancho recognises Tom Cecial. The victors must decide whether familiar faces are evidence of identity."],
      ["plot","listener","A plan disclosed","II.XV · 25912–25934","Only now does the narrator go back to the consultation at home. Carrasco urged permission to depart so that he could follow in disguise, defeat the knight and exact a promise of retirement. The first attempt has failed."],
      ["lion","claim","A new title","II.XVII · 26571–26653","A male lion looks out through the open door and settles back in the cage. The keeper dissuades the challenger from demanding further provocation. The unopposed knight now wants the story told of him as the Knight of the Lions."],
      ["diego","road","Four days","II.XVIII · 27051–27064","Don Diego’s hospitality lasts four days. In asking leave the knight fits two new objects of inquiry into the interval before Saragossa, the cave of Montesinos and the source of the lakes of Ruidera."],
      ["wedding","stage","A tube of blood","II.XXI · 27842–27958","Quiteria marries the apparently dying Basilio. The steel really has passed through a tube full of blood attached to him. The discovery changes the wedding party’s understanding of what it has seen and brings other swords out in earnest."],
      ["guide","text","A scholar’s books","II.XXII · 28125–28180","After three days with Basilio and Quiteria the knight asks the fencing licentiate for a guide. His cousin joins them on a laden ass and describes his own literary projects as they travel to the cave."],
      ["rope","road","An easy haul","II.XXII · 28287–28312","After paying out a hundred fathoms of rope the men above wait about half an hour. Most of the rope comes back without resistance. They haul up a man who seems to be sleeping and must shake him awake."],
      ["outside","listener","Just over an hour","II.XXIII · 28591–28594","The knight interrupts his account to ask how long he has been below. Sancho gives the estimate of those at the opening. The short wait before they began hauling was only one part of this longer interval."],
      ["inside","claim","Three days below","II.XXIII · 28596–28662","Don Quixote counts three returns of night and day. Sancho proposes that enchantment might make both reckonings possible. The knight’s underground company includes the very women Sancho knows from the road outside El Toboso."],
      ["margin","text","A marginal doubt","II.XXIV · 28770–28798","The translator reports a note in the margin. Cide Hamete cannot easily believe the adventure or attribute a lie to this knight. The disagreement over time reaches the page that transmits it to the reader."],
      ["ape","claim","The ape’s answer","II.XXV · 29298–29326","Sancho suggests putting the question about the cave to Master Pedro’s ape. The showman interprets the answer as part truth and part falsehood, leaving the travellers without any way to assign the separate details to either side."],
      ["puppets","stage","A rescue on stage","II.XXVI · the pursuit","The spectator who could find faults in the boy’s narration moments before draws his sword to save Melisendra and Gaiferos. Master Pedro has to price the injured puppets for the knight who took their danger seriously."],
      ["pedro","text","Ginés again","II.XXVII · 29709–29759","The history turns back to the chain of prisoners. Behind the showman’s patch is Ginés de Pasamonte. The explanation of his methods also supplies an ordinary way for the ape to appear informed about its customers."],
      ["grove","sancho","A painful night","II.XXVIII · 30128–30140","After the adventure of the braying townsmen Sancho feels the blow of a staff more keenly with the evening dew. He sleeps at a beech, the knight at an elm. Dawn gives the river journey a departure point, even though the grove has no name."],
      ["ebro","road","Down the Ebro","II.XXIX · 30160–30175, 30337–30356","Two days after leaving the grove they reach the Ebro. A boat without oars promises an extraordinary mission. The current carries them to mill wheels and the millers save them at the cost of the fishermen’s boat."],
      ["hunt","listener","A reader in green","II.XXX · the hawking party","The duchess recognises the description Sancho gives of his master. She and the duke have read the published adventures. A joke can therefore be set in motion with considerably more knowledge than the guests expect of their hosts."],
      ["castle","stage","A welcome rehearsed","II.XXXI · 30619–30643","While the duchess travels with the guests, the duke goes on to prepare his servants. Two men in crimson receive the knight at the gate. The whole household can now appear to share the rules of conduct he learned from reading."],
      ["confession","claim","Who tricked whom?","II.XXXIII · the duchess and Sancho","Sancho describes his stratagem outside El Toboso in private. The duchess suggests that he himself may have been deceived, with an enchanted lady really appearing in the form of a countrywoman. Sancho’s knowledge of the trick no longer settles it."],
      ["price","claim","A price in lashes","II.XXXV · 32120–32280","A performer speaking as Merlin prescribes 3,300 lashes for Dulcinea’s release. The knight offers to inflict them. Sancho secures the right to administer them himself, on terms that leave him considerable room to interpret his task."],
      ["flight","stage","A wooden horse","II.XLI · 33419–33462","The blindfolded travellers turn a peg. Bellows give them wind and burning tow provides the heat they expect at a great altitude. The household directing this ascent can watch the whole performance from the garden."],
      ["goats","listener","A private bargain","II.XLI · 33568–33622","Sancho claims to have dismounted and played with the celestial goats. His master quietly proposes an exchange of belief. If Sancho wants credit for what he saw in the sky, he must allow the knight his account of the cave."],
      ["parting","road","Separate roads","II.XLIV · 34191–34198","Sancho rides out on a mule, turning to admire Dapple’s new trappings behind him. Master and man part in tears. The narration can now leave one in the castle while it follows the other to government."],
      ["cane","sancho","Ten crowns","II.XLV · 34580–34652","A debtor hands his cane to his creditor before swearing he has returned the money. Sancho orders the cane broken and finds the ten crowns. The brief transfer of the cane had made a deceptive oath literally true."],
      ["cats","stage","Bells and claws","II.XLVI · the window trick","The castle household answers the knight’s serenade with a din and a release of cats. One clings to his face. The diversion has a cost in actual wounds while his squire is away hearing suits."],
      ["diet","sancho","The wand","II.XLVII · 35003–35048","A whalebone wand singles out each dish to be taken away. The physician can explain why fruit or partridges would be bad for the governor. Sancho has to argue that the far more immediate danger at this table is hunger."],
      ["page","text","Coral and letters","II.L · 36347–36450","At home Teresa has the duchess’s coral beads and Sancho’s hunting suit to help persuade the curate and Carrasco that her news is genuine. The page offers his own standing as an ambassador. Teresa arranges for two letters in reply."],
      ["bridge","claim","A fatal oath","II.LI · 36498–36560","The governor hears a case about a bridge. A traveller swears he is going to be hanged there. Either hanging him or letting him pass will defeat the rule for false declarations. Sancho recalls his master’s advice to favour mercy in doubt."],
      ["abdicate","sancho","Leaving office","II.LIII · after the alarm","During the attack Sancho lies helpless between shields while his supposed defenders tread on him. In the morning he asks for his ass. He wants the freedom of his old life and is willing to leave the island empty-handed."],
      ["ricote","claim","Ricote’s account","II.LIV · the pilgrims’ meal","A pilgrim on the road recognises the former governor. In a grove Ricote speaks to Sancho of expulsion and of his return to recover hidden property. A familiar voice in foreign company brings news of a scattered family."],
      ["pit","listener","A voice below","II.LV · 37603–37784","The delay with Ricote costs Sancho his chance to reach the castle by daylight. He and Dapple fall into a pit among ruins. Don Quixote hears a voice below, and the ass’s bray helps identify the pair. He goes for ropes and help."],
      ["tosilos","stage","A duel abandoned","II.LVI · Tosilos in the lists","The duke substitutes a lackey for the young man accused of breaking his word to the duenna’s daughter. Tosilos sees the girl and decides to marry her. For once the actor’s willingness to fulfil the demand spoils the entertainment."],
      ["course","road","Out of the castle","II.LVII","Don Quixote and Sancho set out from the duke’s castle with Saragossa in mind."],
      ["arcadia","stage","A new Arcadia","II.LVIII · the green nets","The people who have set up an Arcadia recognise the knight and his squire from the history. Don Quixote offers to maintain the beauty of the shepherdesses against all comers. The approaching herd of bulls will take no notice of the challenge."],
      ["rival","text","Another pair","II.LIX · 38846–38886","Through the partition at the inn Don Quixote hears two readers discussing a new second part. Its hero can forget Dulcinea."],
      ["juan","claim","A tilt at the ring","II.LIX · 38991–38996","Don Juan reports that the other Don Quixote took part in the tilt at Saragossa. The report reaches this knight before he can get there."],
      ["refuse","listener","Saragossa refused","II.LIX · 38998–39001","Don Quixote decides to expose the other historian by refusing to set foot in the city."],
      ["redirect","listener","Jeronimo’s offer","II.LIX · 39003–39009","Don Jeronimo suggests other jousts at Barcelona. Don Quixote accepts the suggestion."],
      ["avoid","road","A way around","II.LX · 39042–39045","On leaving the inn he asks for a route to Barcelona that will keep him out of Saragossa."],
      ["sea","road","Barcelona reached","II.LXI","Roque leads the two men by hidden paths to the strand on Saint John’s Eve. At dawn the knight and squire see the sea for the first time."],
      ["head","stage","A speaking head","II.LXII · Don Antonio’s secret","Guests put questions to a head on a table. A concealed tube and a human speaker below make answers possible. Even here the question about the cave of Montesinos draws an answer poised between the two versions."],
      ["proof","text","In the print shop","II.LXII · 40133–40142","The book they rode away from is here too. Correctors are working on a second part by a man from Tordesillas."],
      ["ana","listener","Father and daughter","II.LXIII · 40449–40474","A prisoner brought in by the galleys has told her story under threat of execution. Ricote recognises Ana Felix and embraces her. Sancho can vouch for the relationship, though he carefully limits how much else he can confirm."],
      ["moon","road","The White Moon","II.LXIV","On the beach at Barcelona a knight defeats Don Quixote and binds him to return home."],
      ["samson","listener","A second disguise","II.LXV · 40720–40755","Don Antonio follows the victor and learns what the knight on the sand does not. Carrasco has tried again after the defeat in the mirrors. The year at home is meant to give their neighbour time to recover."],
      ["shepherd","claim","The pastoral year","II.LXVII · 41200–41224","On recognising the place where the bulls trampled them, the knight imagines an occupation for the year in which he must lay down his arms. The local imitation of Arcadia gives him a model for a new life and a new set of names."],
      ["bier","stage","Altisidora rises","II.LXIX · the court","The duke’s servants have brought the pair back by force. In the torchlit court Altisidora’s supposed return to life requires Sancho to endure another set of indignities. The body on display belongs to the performer and the pain to the squire."],
      ["backstage","text","At hell’s gate","II.LXX · Altisidora’s account","Asked what she saw in the other world, Altisidora describes devils playing tennis with books at the gate of hell. Among them is the competing second part. The rival volume has now figured in an inn, a print shop and a court entertainment."],
      ["payment","sancho","Beech bark","II.LXXI · 42110–42175","Sancho negotiates a price for the lashes. His master counts at a distance on his rosary. After a few blows the squire renegotiates his rate and transfers the punishment to the trees, supplying groans for the benefit of his employer."],
      ["tarfe","claim","Tarfe’s declaration","II.LXXII · 42394–42408","Before the alcalde and notary, Álvaro Tarfe distinguishes this knight from Avellaneda’s Don Quixote."],
      ["hare","sancho","A cage of crickets","II.LXXIII · 42483–42527","A boy’s threat that someone will never see something again sounds to Don Quixote like an omen for Dulcinea. A hare flees the hounds. Sancho buys the cage at issue in the quarrel and offers his own hopeful reading of the chase."],
      ["will","text","The niece’s share","II.LXXIV · 42777–42841","The man who now rejects romances makes a will. He releases Sancho from a reckoning over money. His niece’s marriage is subject to a condition concerning what her husband knows of books of chivalry."],
      ["death","road","A single death","II.LXXIV · 42858–42876","At home the curate asks for a record of natural death under both names, Alonso Quixano and Don Quixote, to head off another continuation."],
    ],
  ];
  // Give turning points and every link endpoint a heavier mark.
  const detail = new Set([
    "solo","fall","neighbour","acorns","rueful","valise","defence","wheat","inn","escape","vote","receipt",
    "teresa","church","guide","lion","margin","ape","grove","hunt","confession","cats","diet","bridge",
    "arcadia","avoid","head","ana","backstage","hare",
  ]);
  const segments=[], eras=[], ticks=[], events=[];
  for (const [i,rows] of readings.entries()) {
    const id=i?"third":"second", t0=events.length+i, t1=t0+rows.length+1;
    eras.push({id,t0,t1,segment:id,label:i?"II · The road changes":"I · The reading stops"});
    segments.push({id,t0,t1,mode:"linear",weight:rows.length+1,breakAfter:!i});
    for (const [j,[key,track,name,locator,note]] of rows.entries()) {
      const date = locator.split(" ")[0];
      events.push({id:key,track,name,date,t:t0+j+1,segment:id,era:id,books:[titles[i]],major:!detail.has(key),
        kind:key==="death"?"death":"milestone",readingOrder:events.length+1,...cite(key,locator,note)});
      if (["names","cut","basin","mask","cry","reunion","tradition","departure","wedding","ebro","parting","course","sea","tarfe"].includes(key))
        ticks.push({label:date,t:t0+j+1,segment:id,major:true});
    }
  }
  const links = [
    ["cut","papers","A missing page","The failure of the first account sends its reader to look for a continuation. The solution comes through the chance sale of waste paper.","causal"],
    ["papers","duel","Back to the road","A translation made over more than a month returns the story to the instant before the swords descend.","convergence"],
    ["blanket","notebook","At the same door","The memory of being tossed keeps the hungry messenger outside. There the two men from his village recognise him and question him about his errand.","causal"],
    ["cardenio","brook","Heard to the end","The curate and barber get the end of the story that the knight’s objections to Cardenio’s literary opinions denied him.","convergence"],
    ["mirrors","plot","An earlier council","The narrative goes back to the discussion at home to explain the faces seen when the disguises came off.","retrograde"],
    ["outside","inside","Two clocks","Knight and squire assign incompatible durations to the same descent and return. Sancho offers enchantment as a possible explanation.","divergence"],
    ["parting","cane","The new governor","The two travellers separate and the history follows the squire to his first cases. The next chapter returns to the knight.","divergence"],
    ["ricote","pit","A costly delay","The long conversation keeps Sancho on the road until dark. He turns aside for shelter and falls into the pit from which his master will hear him.","causal"],
    ["wound","resume","Reading paused","The curate’s pause contains a battle with wineskins and a promise from a princess.","divergence"],
    ["county","dorothea","One voice","The princess becomes a listener again.","convergence"],
    ["juan","refuse","Refusal","The reported tilt makes the proposed journey impossible on the knight’s own terms.","causal"],
    ["redirect","sea","A new road","Don Jeronimo supplies an alternative. Roque helps the pair reach it.","causal"],
    ["rival","proof","The same rival","The new history first heard through an inn wall turns up in the printing house.","convergence"],
  ].map(([from,to,label,note,kind])=>{
    const [a,b]=[from,to].map(key=>events.find(e=>e.id===key));
    return {from,to,label,shortLabel:label,note,kind,locator:a.locator+" · "+b.locator,books:a.books,refs:refsFor([a,b])};
  });
  // Keep the two original close readings intact. The other paths let
  // the reader follow the episodes that prepare them and their aftermath.
  function journey(name,note,keys) {
    const steps = keys.split(" ").map(key=>events.find(event=>event.id===key));
    return {name,note,stops:steps.map(e=>e.name),refs:refsFor(steps)};
  }
  const journeys = [[
    journey("The battle in the pause","I.XXIX–LII. Watch Dorothea acquire a kingdom, promise a county and ask for the end of a story.",
      "mask inn pages trial wound cry blood wine county dorothea resume tradition"),
    journey("The making of a knight","I.I–VII. Follow the reader through his first preparations and his first rescue. The neighbour who finds him tries to give him his ordinary name back. At home his books go on trial.",
      "names solo vigil wages fall neighbour library island"),
    journey("A history recovered","I.VIII–XIX. Between two blows of a sword the history travels to Toledo. The hero of the translation goes on to make speeches and acquire a title from his squire.",
      "mills cut papers duel acorns defence blanket rueful"),
    journey("The messenger doubles back","I.XX–XXXI. From the highway to the glen, track the moments when silence, disguise and missing pages change the stories a traveller can tell.",
      "hammers basin gines valise cardenio letter notebook brook mask wheat rebuke"),
    journey("Other lives at the inn","I.XXXVI–LII. A crowd that has heard the story of two friends can now recognise two lovers and two brothers. Private bargains settle the question of how to leave.",
      "reunion arrival captive reed escape brothers vote receipt cage return"),
  ],[
    journey("The book on the road","II.III–LXXIV. Barcelona shifts from a place of printing to a destination and back to a place of printing.",
      "press advice course rival juan refuse redirect avoid sea proof moon tarfe death"),
    journey("A planned defeat","II.II–XVIII. The man who has read about their earlier adventures advises a fresh departure. His own reasons for doing so come out only after a failed challenge.",
      "printed press advice teresa departure church peasant mirrors plot lion diego"),
    journey("A disputed descent","II.XXI–XXIX. A guide takes the party to the cave. Question the two reckonings at the mouth, the note in the margin and the answer at the puppet show before following the road to the river.",
      "wedding guide rope outside inside margin ape puppets pedro grove ebro"),
    journey("The duchess directs","II.XXX–XLI. A knowing reader receives the protagonists of her book, then gives them parts in new performances. The riders come down with different stories.",
      "hunt castle confession price flight goats"),
    journey("While Sancho governs","II.XLIV–LVI. Follow the switches between Barataria, the castle and the household that receives the page. The narrative joins knight and squire again at the pit.",
      "parting cane cats diet page bridge abdicate ricote pit tosilos"),
    journey("A year away from arms","II.LVIII–LXXIV. The imitation shepherds supply a plan for retirement. The disguised knight who imposes it tells Don Antonio why. At home a will displaces the pastoral plan.",
      "arcadia sea head proof ana moon samson shepherd bier backstage payment tarfe hare will death"),
  ]];
  const chronology={
    basis:"Each step is a passage in John Ormsby’s translation. I.XXXV interrupts and resumes a reading. In II.LIX a report, a refusal and a proposal come in quick succession.",
    uncertainty:"Positions follow the telling. While Sancho governs, the alternation marks changes of viewpoint, without establishing simultaneity. No date in Florence can be inferred from the time of the reading at the inn. The Saragossa tradition of I.LII has no independent date.",
    travel:"Follow Barcelona from Carrasco’s list of printing centres in II.III to the strand in II.LXI. The rival book is waiting in the printing house in II.LXII.",refs:[0],
  };
  return {
    name:"When the reading stops",
    note:"The inn of the wineskins holds the travellers still while a story breaks off. At the next reading it is the journey that breaks off. Follow the page across the gap in Florence, then from an inn wall to the printing house.",
    geography:{chart:"timeline",archetype:"chronicle",calendar:"Passages in reading order",cartouche:[700,45],
      chronology,tracks,eras,
      annotations:[
        {at:[379,833],width:146,title:"Dorothea’s choice",text:"She asks for a story instead of a nap. In I.XXXV she has to play the princess again before she gets her ending. I.XXXII, I.XXXV."},
        {at:[510,723],width:160,title:"Blood and wine",text:"In Florence Leonela uses wine to wash away Camilla’s blood. At the inn Sancho takes the landlord’s wine for a giant’s blood. I.XXXIV–XXXV."},
        {at:[795,717],width:112,title:"A joust twice told",text:"Tradition gives him the jousts in I.LII. Don Juan gives them to a rival in II.LIX. The knight decides to stay away."},
        {at:[1138,716],width:139,title:"Two men, then one",text:"The narrator thinks the two pairs speak for themselves. Tarfe still has to separate the knights on paper. The curate wants one death under two names. II.LXXII, II.LXXIV."},
      ],scale:{unit:"scene",segments,xLeft:157,xRight:1364,breakGap:27},axis:{ticks},events,links},
    places:{regions:{"A manuscript interrupted":[147,74,553,829],"A road refused":[707,74,662,829]}},
    books:books(["The story of Anselmo runs on its own time. The inn company never travels to Florence.",
      "Saragossa is a proposal, then a refusal. Only the knight described by Don Juan takes part in the tilt there."],
    journeys),
  };
}

function itinerary() {
  const stations = [
    ["inn","The inn","The manuscript"],
    ["glen","The glen","Broom branches"],
    ["sierra","Sierra Morena","Penance"],
    ["spring","The spring","Andrés"],
    ["tale","Florence","In the manuscript"],
    ["diego","Don Diego’s","Hospitality"],
    ["couple","Basilio’s","Newly married"],
    ["mouth","Montesinos","Disputed time"],
    ["hermit","Hermitage","The host is away"],
    ["puppet","Puppet inn","Ape and theatre"],
    ["hill","The hill","Third day"],
    ["trees","Elm and beech","Dawn"],
    ["river","The Ebro","A boat"],
    ["castle","Ducal castle","The hosts"],
    ["pit","The pit","Sancho below"],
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
    {id:"cave",label:"II · Cave",unit:"step"},
    {id:"ebro",label:"II · River",unit:"day"},
    {id:"turn",label:"II · Detour",unit:"step"},
  ];
  const samples = [];
  function add(panel,station,id,label,kind,position,locator,note,end,travelerId="knight") {
    const {unit,label:clock}=panels.find(p=>p.id===panel);
    const {name:place,row}=stations.find(s=>s.id===station);
    const book=titles[Number(locator.startsWith("II."))];
    samples.push({id,label,kind,position,end,stationId:station,place,row,order:samples.length+1,clock,unit,panelId:panel,
      travelerId,books:[book],evidence:"primary",...cite(id,locator,note)});
  }
  add("return","inn","debt","The blanket toss","departure",1,"I.XVII","Don Quixote rides away refusing to pay. Sancho stays behind long enough to be tossed in a blanket.");
  add("return","sierra","penance","Peak","stop",2,"I.XXV · the brook and peak","By a stream below a peak the knight starts his penance. Sancho sets off for El Toboso but turns back to see at least one mad act so that he can swear to it honestly.");
  add("return","inn","errand","Outside","arrival",3,"I.XXVI · 11037–11063","The narrator counts three days to Sancho’s return. Within that absence, the squire comes to the inn the day after taking the highway. The curate and barber find him outside. The three days measure the errand, including travel.",undefined,"sancho");
  add("return","glen","broom","Trail","stop",4,"I.XXVII · 11304–11338","On the next day the squire knows the way by the broom branches he left as signs. He leaves the curate and barber at a stream to wait while he seeks his master. In his absence they meet Cardenio and Dorothea (I.XXVII–XXVIII).",undefined,"sancho");
  add("return","sierra","mask","A plea","stop",5,"I.XXIX","After many adventures the knight is in the Sierra Morena. Dorothea comes to ask for help under an assumed title.");
  add("return","spring","rebuke","Andrés","stop",6,"I.XXXI","The boy interrupts the meal by the spring to tell the company what became of him.");
  add("return","inn","return","The same garret","arrival",7,"I.XXXII","The landlord’s family recognises the pair. The knight asks for a better bed.");
  add("return","tale","trial","The test","report",8,"I.XXXIII · I.XXXIV","The manuscript read by the curate takes the listeners to Florence. Anselmo has asked Lothario to test Camilla. Her apparent attempt on her own life convinces him of her fidelity. The knight remains asleep in the inn.",undefined,"curate");
  add("return","inn","cry","A cry","stop",9,"I.XXXV","The curate pauses near the end of the Florentine tale. The adventure of the giant happens here, in the garret.");
  add("wine","inn","two-days","The cage","dwell",0,"I.XLVI · 19670–19679","The company has now spent two days at the inn. As they plan to leave, the curate and barber arrange for a cage and an oxcart. The count reaches this decision.",2);
  add("house","diego","four-days","Four days","dwell",0,"II.XVIII · 27051–27064","After four days with Don Diego, the knight asks leave to continue. Saragossa is still his destination.",4);
  add("wedding","couple","three-days","Three days","dwell",0,"II.XXII · 28125–28140","The newlyweds keep the travellers for three days. Don Quixote asks for a guide to the cave of Montesinos.",3);
  add("cave","mouth","haul","The rope","stop",1,"II.XXII · II.XXIII · 28287–28309, 28592–28603","The half-hour pause before hauling is only part of the interval. Sancho counts a little over an hour from the descent. The knight counts three days. Neither estimate fixes a duration everyone can accept.");
  add("cave","hermit","cell","Water","stop",2,"II.XXIV · 28834–28886","The cousin has suggested lodging here. After a traveller offers to tell his story at the inn, they choose to stop here only for a drink. With the hermit away they are offered water. Sancho misses Camacho’s feast.");
  add("cave","puppet","bill","The show","arrival",3,"II.XXV · II.XXVI","At the inn they hear how a dispute about braying began. Master Pedro’s ape gives an equivocal answer about the cave. A different interruption, the knight’s rescue of two puppets, leaves a bill for the damage.");
  add("cave","hill","drums","Drums","stop",4,"II.XXVII · 29766–29782","There is time to spare before Saragossa. The knight chooses the Ebro as his next goal. Two uneventful days after the inn lead into a third day when drums and shots draw him up a hill above the armed assembly.");
  add("cave","trees","resting","Night","arrival",5,"II.XXVIII · 30128–30140","Sancho’s display of braying has earned him a beating. He spends the night at the foot of a beech and his master at an elm. The place is unnamed but the following chapter measures a journey from it.");
  add("ebro","trees","dawn","Dawn","departure",0,"II.XXVIII · 30132–30140","Both travellers get some sleep. They leave at daylight for the banks of the Ebro. This departure starts a separate count from the days on the road after Master Pedro’s performance.");
  add("ebro","river","arrival","River","arrival",2,"II.XXIX · 30160–30175","They reach the river two days after quitting the grove. The interval covers movement between stations. It gives no duration for the boat ride, which begins when the travellers find an oarless craft tied to a tree.");
  add("turn","castle","gates","Reception","arrival",1,"II.XXXI · 30619–30643","After the river and the hawking party, the duke goes ahead to give instructions. The servants are ready to honour Don Quixote when he arrives. His host has had time to prepare a convincing reception.");
  add("turn","pit","rescue","The voice","stop",2,"II.LV · 37603–37620, 37704–37771","Sancho’s delay with Ricote has left him short of the castle at nightfall. In the morning Don Quixote comes upon an opening while exercising Rocinante. Dapple’s bray confirms whose voice he hears.");
  add("turn","castle","leave","For the jousts","departure",3,"II.LVII · 38240","After returning to the castle for help to free Sancho in II.LV and facing Tosilos in II.LVI, the knight can finally set out for Saragossa with his squire.");
  add("turn","tents","challenge","The tents","stop",4,"II.LVIII","The travellers join a pastoral party. Don Quixote challenges anyone who doubts the beauty of the shepherdesses. A herd of bulls answers him.");
  add("turn","grove","rest","A spring","stop",5,"II.LIX · 38699–38714","They sit by a spring to recover from the bruising encounter on the road.");
  add("turn","book","read","A new book","arrival",6,"II.LIX","At supper he overhears two readers discussing a history in which he has forgotten Dulcinea.");
  add("turn","printed","tilt","A rival’s tilt","report",7,"II.LIX · 38991–38996","Don Juan is at the inn. The knight who tilts at Saragossa appears in the rival history.",undefined,"juan");
  add("turn","book","refusal","He refuses","stop",8,"II.LIX · 38998–39009","Don Quixote vows to stay out of Saragossa to disprove the account. Don Jeronimo proposes Barcelona.");
  add("turn","oak","thicket","With Roque","stop",9,"II.LX · II.LXI","After the night in the thicket the pair join Roque. They spend three days and nights moving from place to place. These are travelling days.");
  add("turn","sea","strand","The strand","arrival",10,"II.LXI","They reach the strand on Saint John’s Eve and see the sea at daybreak. The six days in bed after defeat on the strand (II.LXV, 40770–40771) measure only the knight’s confinement.");
  // A station supplies context beyond the individual mark or stay.
  const stationNotes = {
    glen:"I.XXVII, 11331–11338. August heat makes a shaded stream an attractive waiting place. While Sancho searches, a voice singing without accompaniment catches the attention of the curate and barber.",
    spring:"I.XXXI, 13645–13669. Andrés puts less trust in the knight’s new promises than in a meal he can take with him. Sancho gives him bread and cheese.",
    tale:"I.XXXIV–XXXV. Leonela washes Camilla’s wound with wine. The reading stops just as Sancho and the landlord are about to disagree over the red pool in the garret.",
    diego:"II.XVIII, 26935–27048. Lorenzo recites a gloss and then a sonnet on Pyramus and Thisbe. During the stay, the guest whose judgment the poet is trying to assess becomes his enthusiastic critic.",
    couple:"II.XXI, 27992–28010. Camacho keeps the festival going. The newlyweds, their supporters and the travellers withdraw to Basilio’s village. The days counted here begin with that change of hosts.",
    hermit:"II.XXIV, 28834–28871. A possible place to sleep becomes a short stop. The prospect of a good story draws Don Quixote beyond the hermitage before nightfall.",
    puppet:"II.XXV, 29021–29035. To hear the story sooner, the knight helps the teller sift barley and clean a manger. The man takes a bench. His audience includes the innkeeper.",
    hill:"II.XXVII, 29772–29782, 29911–29919. The view from the summit shows the assembled men and their weapons. Sancho demonstrates his own skill at braying below, earning a blow from a staff.",
    river:"II.XXIX, 30337–30356. Millers with poles stop the boat and then have to pull the travellers out of the water. The wheels destroy the fishermen’s property.",
    pit:"II.LV, 37677–37704. Underground, Sancho chips away at the clay to make the passage wide enough for Dapple. The hole where he fell and the opening his master finds are separate.",
    tents:"II.LVIII, 38453–38555. Green nets catch the passing knight. The shepherdesses explain that they intend to catch birds and have prepared two eclogues for their Arcadia.",
    grove:"II.LIX, 38699–38733. The knight cools his face at the spring and contemplates dying of hunger. His squire waits politely at first, then helps himself to bread and cheese.",
    printed:"II.LIX, 38991–39009. The knight was aiming for the annual harness jousts. Don Juan describes the other knight’s unimpressive tilt at the ring. Neither traveller reaches this station.",
    oak:"II.LX, 39045–39051. Six days without an adventure worth recording end when night overtakes the travellers off the road. The narrator cannot be sure which kind of tree shelters them.",
    sea:"II.LXI, 39563–39593. Roque leaves the men on the strand. They hear the festival before they see the galleys at daybreak and compare the expanse of sea with the lakes of Ruidera.",
    inn:"Sancho comes back alone in I.XXVI. His master returns in I.XXXII. The two days in I.XLVI belong to the company planning the cage.",
    sierra:"The knight stays to perform his penance while his squire rides out. The demand for help from Micomicon gives him a reason to leave. I.XXV–XXIX.",
    mouth:"II.XXII–XXIII. The rope comes up slack at first, then the men above feel a weight. Don Quixote appears to be asleep when they pull him out. The dispute over elapsed time begins after he wakes.",
    trees:"II.XXVIII closes with an overnight rest and departure at dawn. The clock for the Ebro starts at departure (II.XXIX).",
    castle:"A reception in II.XXXI, a return to fetch help in II.LV and a departure for the jousts in II.LVII. The court’s entertainments intervene.",
    book:"II.LIX. Don Juan reports another knight’s joust. Don Quixote cancels his own visit to Saragossa.",
  };
  for (const st of stations) {
    assert.ok(stationNotes[st.id] && samples.some(sm=>sm.stationId===st.id),st.id);
    st.note = stationNotes[st.id];
  }
  const title="How long can a knight stay?";
  return {
    name:title,
    note:"The knight comes to the same inn twice. Sancho makes an extra visit during his master’s penance. Read the first loop until Sancho interrupts. By the time the cage is planned the company has spent two days there. On the third sally even a four-day welcome at Don Diego’s cannot deflect the knight from Saragossa. A reader does it over supper.",
    geography:{chart:"diagram",archetype:"itinerary",kicker:"Don Quixote · Parts I and II",subtitle:"Three stays and a change of destination",edition:"John Ormsby · Project Gutenberg 996",
      spec:{title,work:"Don Quixote",edition:"John Ormsby",ordinate:"stop-sequence",
        colophon:"Day counts begin afresh. The sloping line to the Ebro measures travel. Steps follow the telling.",
        notes:["I.XLVI, II.XVIII and II.XXII count separate stays. The two days in II.XXIX are spent on the way.","Don Juan reports a different knight’s tilt."],
        stations,panels,samples,travelers:[
          {id:"sancho",color:"#9c2f24",name:"Sancho’s errand",note:"While the knight does penance, follow Sancho from the inn to the glen. No visit to El Toboso is needed to account for these movements."},
          {id:"knight",color:"#1f5a7a",name:"Don Quixote",note:"The knight who refuses to enter Saragossa."},
          {id:"curate",name:"The curate reads",note:"The second setting belongs to the Florentine manuscript. The reader and his audience remain together at the inn."},
          {id:"juan",name:"Don Juan’s report",note:"The other knight’s joust is known here only through a reader at the inn."},
        ]}},
    books:books(["The two-day count belongs to the company at the inn as it plans to depart. No time is assigned to the interruption.",
      "The households count separate stays. Roque keeps moving. Saragossa is a plan for the knight and a reported tilt for his rival."]),
  };
}
