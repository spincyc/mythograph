// node tools/generators/shadows-of-the-apt.js [data/shadows-of-the-apt[-VIEW]]
// The ten novels share an atlas. The collections open on individual stories.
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
const { tree } = require("../kit/tree");
const plates = require("../../data/plates/tchaikovsky.json");
const group = "shadows-of-the-apt";
const ids = ["empire-in-black-and-gold","dragonfly-falling","blood-of-the-mantis","salute-the-dark",
  "the-scarab-path","the-sea-watch","heirs-of-the-blade","the-air-war","war-masters-gate","seal-of-the-worm","apt-spoils-of-war",
  "a-time-for-grief","for-love-of-distant-shores","the-scent-of-tears"];
const works = require("../../data/works/tchaikovsky.json");
const title = v => works.find(w => w.id === ids[v-1]).title;
const novels = ids.slice(0,10).map((_,i)=>i+1);
const plate = v => plates[ids[v-1]];
// Cite the archived texts and Kindle sample independently of the collection reviews.
// These addresses also let a new reading compile before the volume registers change.
const tales="https://adriantchaikovsky.com/tales-of-the-apt-series.html";
const webEditions = {
  12: [
    "https://web.archive.org/web/20161220071025/http://shadowsoftheapt.com/wp-content/uploads/2011/05/the-last-ironclad.pdf",
    "https://www.goodreads.com/author_blog_posts/1225285-new-story-as-promised-the-last-ironclad",
    "https://www.newconpress.co.uk/info/book.asp?id=87",tales,
  ],
  13: [
    "https://web.archive.org/web/20170104123637/http://shadowsoftheapt.com/wp-content/uploads/2011/07/phinagler-Cities-of-Silver.pdf",
    "https://www.goodreads.com/author_blog_posts/1353820-new-story-cities-of-silver",
    "https://www.worldswithoutend.com/novel.asp?id=29089",plate(13).sources[0][1],
  ],
  14: [
    "https://read.amazon.com/kp/embed?asin=B07HHFDJDF",
    "https://www.newconpress.co.uk/info/book.asp?id=117",tales,plate(11).sources[4][1],
  ],
};
// Zero selects the indexed Pan Macmillan edition. PT addresses in the notes
// refer to its public Google Books results, not the pagination of a paperback.
const editions=[
  "https://books.google.com/books?id=__eLJ3a27HUC",
  "https://books.google.com/books?id=A54J9pyUf38C",
  "https://books.google.com/books?id=8O-6j28Y5YcC",
  "https://books.google.com/books?id=IAxbt-mVi9UC",
  "https://books.google.com/books?id=dYN7d5mnzeAC",
  "https://books.google.com/books?id=RixCOwbCM5EC",
  "https://books.google.com/books?id=Gjt-VS_4fuMC",
  "https://books.google.com/books?id=Yho6f5fiQHUC",
  "https://books.google.com/books?id=pVWmAAAAQBAJ",
  "https://books.google.com/books?id=KXCdAwAAQBAJ",
];
const source = (v,n=1) => n===0 ? editions[v-1] : webEditions[v]?.[n-1] ?? plate(v).sources[n-1][1];
const faq = source(11,5);
const unique = a => [...new Set(a)];
const round = a => a.map(p=>p.map(K.round));
const limits = [
  "At the lookout nobody can say why the powder failed. The later account of Atryssa’s pregnancy comes from the community history of Tisamon.",
  "Alvdan knows the voices. Places in the crescent and the final disposition of his sister are unknown here. Thalric’s orders belong to a different scene.",
  "Two glimpses settle whether the crew resists. Taki needs an answer on deck about the passengers and the people held below.",
  "Tynisa refuses at the door. Che has yet to be asked. Neither of the two musters reported at council guarantees Spider support.",
  "Chapter one gives Che time to think. Doomscribe describes her later journey in a different party from Thalric. The crossing of the Nem remains uncharted.",
  "PT28 and PT178 leave the disappearances open. The voyage of the Tidenfree and the Bloodfly inheritance follow the community history of Tomasso.",
  "The Windlass comes to rest below Barrier Ridge. Suon Ren remains a proposal. Tynisa understands the figure on deck as a memory. The synopsis describes a pursuit.",
  "The record concerns a single flight in a heavier-than-air machine. The chapter gives no speed. Solarno belongs to the story of the earlier craft.",
  "The two holds have names and directions. The forest has no recorded name here. Khanaphes comes to Amnon in memory.",
  "Che loses count of time underground. The apparent stars offer no sure way out. Reports from the surface leave the outcome of Seda’s plan open.",
  "Numbers count fiction alone. The contest years date one story. Tchaikovsky’s FAQ allows exceptions to the collection’s broadly early setting.",
  "The Last Ironclad is the seventh story after the introduction. Pages follow the author’s 2011 web edition. The pit in Helleron stands in for a battlefield east of Sarn. The two places are distinct.",
  "Cities of Silver opens the collection. Pages follow the author’s 2011 web edition. Fosse never gives the depth of the breach or measures how long the air will last.",
  "Only the opening of Adrian Tchaikovsky’s Old Blood is shown here. The Kindle sample gives Uctebri’s suspicion that the two magicians set a lure. Their intentions remain uncertain in this encounter.",
];
function volume(v, routes=[], numbers=[1]) {
  return {title:title(v),sources:numbers.map(n=>source(v,n)),limits:limits[v-1],routes};
}
function register() {
  const sources=[];
  function cite(v,locator,note, ...numbers) {
    const refs=unique((numbers.length ? numbers : [1]).map(n=>{
      const url=source(v,n);
      if(!sources.includes(url)) sources.push(url);
      return sources.indexOf(url);
    }));
    return {locator:title(v)+" · "+locator,refs,note};
  }
  return {sources,cite};
}
function write(id,build) {
  const target=process.argv[2];
  if(target && path.basename(target)!==id) return;
  const {anchors,...sheet}=build();
  const {dir,spec}=writeSheet(target||path.resolve(__dirname,"../../data",id),{
    id,companion:group,title:"Shadows of the Apt",category:"Science fiction",author:"Adrian Tchaikovsky",
    preview:[0,0,1400,960],...sheet,
  });
  // The drawing kit checks absolute positions. Share the named vertices in the published geometry.
  if(anchors) {
    const names=new Map(Object.entries(anchors).map(([id,p])=>[p,id]));
    const resolve=p=>names.get(p) ?? (Array.isArray(p) ? p.map(resolve) :
      p && typeof p==="object" ? Object.fromEntries(Object.entries(p).map(([k,v])=>[k,resolve(v)])) : p);
    writeJSON(spec,{...JSON.parse(readFileSync(spec,"utf8")),anchors});
    for(const key of ["land","places","passages"]) writeJSON(path.join(dir,key+".json"),resolve(sheet[key]));
  }
  const [world]=compile({spec}).worlds, bytes=Buffer.byteLength(renderThumbSVG(world));
  assert.ok(bytes<plateLimit(world),id+" exceeds its plate allowance");
  console.log(id,bytes,"of",plateLimit(world));
}

const blue="#246478", rust="#95392a", brass="#c49344";
const wave=(x,y,w)=>K.times(37,i=>[x+i*w/36,y+3*Math.sin(i*Math.PI/3)]);
const wing=(tint=blue)=>K.group(
  K.shape([[0,0],[-44,-13],[-73,-39],[-68,-49],[-54,-50],[-10,-21]],"glass",tint,"diagonal"),
  K.line([[-68,-45],[-34,-29],[-7,-7]],1.5),
  K.line([[-55,-24],[-34,-29],[-25,-32]],1.1));
function flier(x,y,scale,turn=0) {
  const left=wing();
  return K.place(K.group(left,K.place(left,0,0,{flip:true}),
    K.shape([[0,-30],[10,-14],[7,12],[2,26],[-2,26],[-7,12],[-10,-14]],"metal",brass),
    K.shape(K.ring(0,-8,6,10),"roof",rust),
    K.line([[-8,-2],[-14,17],[0,13],[14,17],[8,-2]],1.4)),x,y,{scale,turn});
}

const arcLimits=[
  "The lookout leaves the question of betrayal open. The later scenes establish parentage and the alliance with Sarn. A forecast about Tark remains a forecast.",
  "The fighting at Tark, the attack on Collegium and the battle at the Rails unfold on separate fronts. Totho’s view of who deserves the credit is his own.",
  "The Darakyon occupies a different kind of space inside the box. A sighting there cannot place the whole party in a forest on the surface.",
  "The contest in Capitas and the peace talks outside Collegium belong to different scenes. News of the succession reaches Stenwold through Thalric.",
  "The Assembly can approve a journey before Che accepts. The stages of travel across the Nem remain uncertain. The return to the summit follows a passage through the halls below.",
  "Evidence against ordinary piracy leaves individual disappearances open. The searches at the barge fail to secure the meeting. The quarrel over the succession is settled away from the surface ships.",
  "The offer at the Hitch precedes a separate account of Tynisa in Suon Ren. Her response to the image of Tisamon aboard ship cannot settle what later happens in the museum.",
  "The single flight record concerns Helleron. Solarno appears first in memory and later on a different front. The order to stand down gives Collegium a respite.",
  "The two Mantis holds have names and directions. The forest has no recorded name here. The account of occupation returns to the surface after the breach.",
  "Che loses count of time below the Seal. The lights above the cave are lures. The last audience records the appearance of an ambassador but gives no itinerary to the surface.",
];

function country() {
  const sites={
    lookout:["Myna lookout",1062,123,29],street:["Street",1270,137,34],field:["Airfield",1227,221,41],
    farms:["Outlying fields",1020,224,27],asta:["Asta",857,198,27],
    gate:["City gate",272,382,27],city:["Collegium",301,505,46],
    bed:["Infirmary",126,474,26],council:["Council",110,602,25],
    sea:["Exalsee",556,757,27],crags:["Nine Fingers",687,645,28],deck:["Ruinous",813,752,34],
    desert:["Khanaphes",1230,591,76],port:["Kanateris",110,859,47],raft:["Meeting barge",349,803,29],
    ship:["Windlass",522,219,26],hitch:["The Hitch",618,171,23],
    rewind:["Helleron",698,504,76],roof:["Capitas",1196,455,34],
    camp:["Forest camp",408,324,28],fire:["Cave fire",991,840,29],mouth:["Cave mouth",1090,839,30],
    suon:["Suon Ren",438,57,21],leose:["Leose",560,62,19],
    jerez:["Jerez",684,63,19],nivit:["Nivit’s house",792,155,21],
    works:["Workshop",427,491,29],inn:["Taverna Merro",538,478,29],pride:["Pride siding",703,384,23],
    tark:["Tark",385,593,25],harbour:["Collegium bay",298,629,21],rails:["Battle of the Rails",543,302,19],
    wall:["East wall",191,402,22],tent:["Tynan’s tent",197,531,22],treaty:["Peace talks",190,636,21],
    solarno:["Solarno",594,581,35],ost:["Ostrander",855,587,21],oasis:["Oasis",952,603,23],
    rabi:["Porta Rabi",1018,658,21],delta:["Jamail delta",1104,655,25],
    pyramid:["Pyramid",1287,491,22],tombs:["Tomb hall",1338,551,23],
    colony:["Hermatyre",173,750,23],cathedra:["Cathedra Edmir",275,728,20],
    combat:["Sentinel",87,394,23],pit:["Imperial pit",1299,331,23],
    trees:["Forest fight",330,279,24],clearing:["Clearing",213,297,22],
    tunnel:["Priests’ tunnel",1199,837,32],duel:["Last stand",1314,840,29],
    beach:["Tree line",62,692,17],hide:["Felyal",44,589,22],post:["Arvandine",50,482,23],
    hall:["Hall of helms",1065,427,22],effigy:["Effigy",1140,355,23],
  };
  const anchors={},settlements={},passages=[],roads=[];
  for(const [id,[name,x,y,dy]] of Object.entries(sites)){
    anchors[id]=[x,y];
    settlements[name]={at:anchors[id],kind:"illustrated",major:!["street","field","farms","gate","bed","council","crags"].includes(id),offset:[0,dy]};
  }
  const a=anchors, alias={home:"city",again:"city",surface:"city",return:"pyramid",alley:"jerez",heir:"colony"};
  const place=id=>sites[alias[id]||id][0];
  const put=(id,s)=>K.place(s,...a[id]);
  // Hemesh Alles, Blood of the Mantis (Pyr sample, p. 6). Keep the lake separate
  // from the western sea and the high ground north of Helleron and the Exalsee.
  // The scenes compress the intervening country, so these outlines are schematic.
  const empireMap="https://www.pyrsf.com/Sampler%20Chapters/BloodoftheMantisSC.pdf";
  const main=[[0,0],[1400,0],[1400,960],[1139,960],[1117,923],[1135,872],[1102,838],[1128,799],
    [1137,753],[1122,708],[1101,682],[1067,677],a.rabi,[990,667],[965,705],[972,794],[941,829],
    [960,873],[932,915],[940,960],[418,960],[427,916],[407,885],[430,844],[405,797],
    [423,752],[399,708],[421,676],[417,630],[367,609],[352,565],[331,556],a.city,[274,558],[254,566],
    [243,609],[250,627],[222,659],[182,660],[169,684],[135,706],[110,690],[77,699],[54,680],[0,714]];
  const port=[[0,810],[36,792],[66,826],[94,829],a.port,[169,870],[193,896],[223,901],[247,960],[0,960]];
  const exalsee=[[457,698],[497,660],[507,626],[562,600],[606,618],[625,594],[670,600],[719,591],
    [753,608],[792,593],[837,612],[851,640],[891,673],[881,703],[925,733],[904,779],[918,811],
    [882,865],[843,852],[822,910],[757,903],[705,935],[663,915],[607,930],[576,902],[536,909],
    [480,858],[487,820],[454,788],[477,745]];
  const limnia=[[700,51],[733,37],[759,44],[778,29],[841,34],[858,49],[836,61],[861,76],[838,94],[803,87],
    [777,98],[750,86],[728,83],[723,68],a.jerez];
  const ridges=[
    [[403,128],[448,116],[495,122],[538,106],[584,118],[632,109],[677,123],[725,114]], // Barrier Ridge
    [[616,262],[662,247],[693,254],[747,236],[787,244]],
    [[422,583],[459,566],[501,542],[539,553],[577,537]],
    [[786,550],[821,532],[865,539],[917,526]],
  ];
  // The Scarab Path (Suciu's map description) and Amnon's recollection in
  // War Master's Gate give the river and the city. Show only a local bend.
  const jamail=[[1086,679],[1123,640],[1170,622],[1228,632],[1293,621],
    [1316,595],[1302,548],[1312,511],[1346,495],[1362,445],[1400,426]];
  const fan=[[1123,640],[1105,645],[1087,665],[1054,675]];
  const nem=[[938,550],[998,518],[1089,500],[1142,539],[1130,595],[1090,629],[1015,640],[962,653],[920,628]];
  const bends = {
    street:[[1165,91],[1216,109]],field:[[1280,178],[1256,207]],farms:[[1156,190],[1083,182]],
    city:[[267,411],[289,443]],council:[[158,511],[176,553],[141,578]],
    crags:[[516,684],[574,655]],deck:[[799,635],[861,688],[813,705]],
    inquiry:[[293,578],[238,724],[122,756]],home:[[184,828],[281,717],[314,596]],
    meeting:[[339,615],[368,699]],hitch:[[567,211],[586,186]],
    rewind:[[401,394],[485,375],[586,397]],roof:[[817,372],[929,334],[1085,366]],
    camp:[[341,432],[364,374]],mouth:[[1032,846],[1059,835]],
    suon:[[546,178],[483,155],[459,98]],leose:[[469,49],[513,56]],
    works:[[627,524],[568,517],[507,516]],inn:[[477,475],[505,480]],pride:[[592,463],[627,419],[659,402]],
    nivit:[[717,87],[747,131]],alley:[[759,143],[721,117],[695,96]],
    wall:[[142,543],[164,491],[157,438]],tent:[[207,442],[190,494]],
    solarno:[[380,540],[488,522],[538,559]],ost:[[675,571],[735,584],[796,565]],
    oasis:[[882,572],[913,588]],rabi:[[987,610],[999,643]],delta:[[1045,674],[1083,688]],
    pyramid:[[1232,535],[1251,513]],tombs:[[1319,510],[1329,536]],return:[[1353,504],[1332,480]],
    hide:[[72,645],[49,620]],post:[[53,546],[46,522]],
    hall:[[1147,450],[1102,437]],effigy:[[1102,383],[1120,374]],
    trees:[[374,300],[353,307]],clearing:[[297,284],[268,280],[243,290]],
  };
  function leg(from,to,mode="land",key=to) {
    const via=bends[key];
    passages.push({from:place(from),to:place(to),mode,via,directed:true});
    if(mode==="land" || mode==="sea") roads.push({points:[a[from],...via,a[to]],kind:mode==="sea"?"sealane":"track"});
  }
  function gap(from,to,why) { passages.push({from:place(from),to:place(to),directed:true,break:why}); }
  leg("lookout","street"); leg("street","field"); leg("field","farms","air");
  gap("asta","gate","Chapter one leaves Thalric aboard the Cloudfarer, then shows him walking into Collegium. The landing site is unknown.");
  leg("gate","city"); leg("sea","crags","air"); leg("crags","deck","air");
  leg("bed","council");
  leg("rewind","works"); leg("works","inn"); leg("inn","pride");
  gap("tark","harbour","The siege of Tark and the Vekken naval action off Collegium are separate operations.");
  gap("harbour","city","Stenwold sees fighting offshore. The attack in the streets unfolds on a different front.");
  gap("city","rails","The account turns from the fighting in Collegium to Che and Totho after the Battle of the Rails.");
  gap("city","jerez","Achaeos chooses Jerez in the museum. The intervening stages are omitted.");
  leg("jerez","nivit"); leg("nivit","jerez","land","alley");
  leg("council","wall");leg("wall","tent");
  gap("tent","treaty","The field tent belongs to the siege. The army is gone before the signing outside Collegium.");
  leg("city","solarno","air"); leg("solarno","ost","air"); leg("ost","oasis"); leg("oasis","rabi");
  leg("rabi","delta","sea");
  gap("delta","desert","Trallo explains why a dredged channel shifts. The passages locate the party at the delta and then in Khanaphes without fixing its course between them.");
  leg("desert","pyramid"); leg("pyramid","tombs"); leg("tombs","pyramid","land","return");
  leg("city","port","sea","inquiry"); leg("port","city","sea","home"); leg("city","raft","sea","meeting");
  leg("beach","hide");leg("hide","post");
  gap("raft","colony","The attack on the barge ends the meeting. Stenwold and Laszlo next face imprisonment below the surface.");
  gap("colony","city","The escape passes through other hands and vessels. The line resumes with the sea delegation and Tomasso.");
  gap("city","colony","A new expedition returns with the heir. The position of the submerged city relative to the coast is illustrative.");
  gap("colony","cathedra","Stenwold recognises the centre of Hermatyre only after re-entering the colony.");
  gap("cathedra","city","After the challenge to Claeon the story cuts back to business on land.");
  gap("city","harbour","Stenwold is transferred between boats before he can speak to Lady-Martial Mycella.");
  leg("roof","hall"); leg("hall","effigy");
  leg("ship","hitch","air");leg("hitch","suon","air");leg("suon","leose");
  leg("city","rewind","air"); leg("rewind","roof","air");
  gap("roof","pit","The exhibition roof and the earlier imperial arena belong to different episodes in Capitas.");
  gap("pit","treaty","The struggle in the imperial arena ends before the public greetings outside Collegium.");
  gap("solarno","combat","The account leaves the free port for the battle at Collegium. Amnon’s position along the defences is schematic.");
  gap("combat","city","Amnon’s attack and the order to the Students are separate moments of the defence.");
  leg("city","camp");leg("camp","trees");leg("trees","clearing");
  gap("clearing","city","Amnon’s fighting in the forest and the last resistance in Collegium are separate fronts.");
  leg("fire","mouth");
  gap("mouth","tunnel","The opening cave and the later passage used by the Hermit are not adjacent on any measured plan.");
  gap("tunnel","duel","The story returns to the battle below. The intervening tunnels are uncharted.");
  gap("duel","city","Che’s return to Collegium is a later event. No passage from this cavern to the surface is measured.");

  // A flight that has to start twice. Use the same arcs for the static
  // impression and for Taki’s interactive route. The winding spring fills the gap.
  const arrow=(points,tint,weight=4)=>K.shape(K.arrow(points,{tail:weight,neck:weight+1,head:weight*3,length:weight*2.6}),"metal",tint);
  const wind=K.group(
    K.shape(K.ring(0,0,55,55,40),"metal",brass,"diagonal"),
    K.shape(K.ring(0,0,46,46,40),"interior","#f7e0ae"),
    K.line(K.spiral(0,0,41,{arms:1,turns:1.9,squash:1})[0],3.4),
    K.times(12,i=>K.shape(K.turned(K.box(-4,-60,8,10),i*30),"metal",brass)));
  const grove=[[97,217],[156,173],[223,202],[294,160],[344,173],[432,165],[451,221],[387,237],[321,233],[250,256],[188,250],[134,275]];
  const scene=K.group(
    put("beach",F.person(0,-4,{scale:1.2})),put("hide",F.person(0,0,{scale:1.5})),put("post",B.hut(0,0,{scale:.62})),
    put("hall",K.arcade(-23,-20,46,22,3)),
    put("effigy",K.group(K.shape(K.box(-10,-29,20,30),"masonry","#a67946"),F.person(0,0,{scale:1.55}))),
    put("suon",K.group(B.hut(-12,0,{scale:.57}),B.hut(9,0,{scale:.61}))),
    put("leose",B.gatehouse(0,0,{scale:.53})),
    put("jerez",B.house(-4,0,{scale:.64})),put("nivit",B.hut(0,0,{scale:.72})),
    put("works",K.skyline(-31,0,62,{high:22})),
    put("inn",K.group(B.house(0,0,{scale:.77}),K.shape(K.ring(-22,-9,4,5),"glass",blue),K.shape(K.ring(22,-9,4,5),"glass",blue))),
    put("pride",K.group(K.line([[-49,4],[44,4]],2),K.shape(K.box(-36,-22,66,18),"metal",blue),
      K.shape(K.box(11,-34,23,15),"roof",rust),K.shape(K.box(-26,-33,8,12),"metal",brass),
      K.times(4,i=>K.shape(K.ring(-25+i*16,-3,6,6,12),"metal",brass)))),
    put("tark",B.gatehouse(0,0,{scale:.69})),put("harbour",F.ship(0,0,{scale:.6})),
    put("rails",K.group(K.times(7,i=>K.line([[-31+i*10,-20],[-31+i*10,3]],2)),
      K.line([[-37,-16],[35,-16]],3),K.line([[-37,-3],[35,-3]],3))),
    put("wall",K.skyline(-26,0,52,{high:21})),put("tent",B.tent(0,0,{stripe:rust})),
    put("treaty",K.group(F.person(-12,0,{scale:1.38}),F.person(12,0,{scale:1.38,flip:true}),K.line([[-11,-11],[11,-11]],3))),
    put("solarno",K.skyline(-23,0,48,{high:21})),put("ost",B.gatehouse(0,0,{scale:.51})),
    put("oasis",K.group(K.shape(K.ring(0,0,20,6),"glass",blue),B.tent(-14,-5,{scale:.67}))),
    put("rabi",B.house(0,0,{scale:.62})),put("delta",F.ship(0,0,{scale:.31})),
    put("pyramid",K.group(K.times(4,i=>K.shape(K.box(-28+5*i,-6*(i+1),56-10*i,6),"masonry",brass)))),
    put("tombs",K.arcade(-20,-14,40,16,3)),
    put("colony",K.group(K.shape(K.ring(0,-18,42,28),"glass","#c5dddb","diagonal"),K.skyline(-28,1,57,{high:28}))),
    put("cathedra",K.group(K.shape(K.ring(0,-13,37,24),"glass","#c5dddb"),K.arcade(-22,-19,44,23,4))),
    put("combat",K.group(K.shape(K.ring(0,-13,24,15),"metal","#917561","horizontal"),
      K.times(3,i=>K.line([[-35+i*19,2],[-21+i*19,-17],[-1+i*19,2]],2.4)))),
    put("pit",K.group(K.shape(K.ring(0,-10,44,18),"masonry",brass),K.shape(K.ring(0,-13,31,10),"interior","#edca9b"))),
    put("trees",F.person(0,0,{scale:1.12})),put("clearing",F.person(0,0,{scale:1.21,flip:true})),
    put("hitch",K.group(B.hut(-19,0,{scale:.83}),B.hut(12,0,{scale:.68}))),
    put("ship",K.group(K.shape(K.ring(0,-32,51,19,22),"glass","#e6c294","diagonal"),
      K.shape([[-28,-12],[29,-12],[20,-1],[-20,-1]],"roof",rust),K.line([[-29,-24],[-19,-6],[22,-6],[27,-23]],1.6))),
    put("camp",K.group(B.tent(-24,0),B.tent(6,0,{scale:1.4,stripe:rust}),B.tent(36,0))),
    put("asta",K.group(B.tent(-18,0),B.tent(14,0,{stripe:blue}))),
    put("lookout",B.tower(0,0,{top:"flat",h:74,scale:.95})),put("street",K.skyline(-39,0,78)),
    put("field",flier(0,0,.61,-20)),put("farms",K.group(K.times(4,i=>K.shape(K.box(-43+22*i,-20,19,23),"interior",i%2?"#d3bc7b":"#98a974","diagonal")),B.house(-19,-14,{scale:.6}))),
    put("gate",B.gatehouse(0,0,{scale:.71})),
    put("city",K.group(K.skyline(-58,0,116,{high:42}),K.arcade(-43,-21,86,22,6))),
    put("bed",F.bed(0,0,{sleeper:true,scale:1.8})),put("council",K.arcade(-45,-29,90,29,4)),
    put("port",K.skyline(-54,0,108,{high:36})),put("raft",K.group(K.shape(K.box(-46,-4,92,10),"roof","#896748","diagonal"),
      F.person(-18,-5,{scale:1.42}),F.person(14,-5,{scale:1.42,flip:true}),K.line(wave(-49,10,100),1.3,"canal"))),

    arrow([[335,468],...bends.rewind,[649,460]],rust,6),arrow([[744,459],...bends.roof,[1143,430]],rust,6),
    put("rewind",wind),flier(949,325,.95,75),
    put("roof",K.group(K.times(5,i=>K.shape(K.box(-70+12*i,-14*(i+1),140-24*i,14),"masonry",i%2?"#b08b58":"#e5c785","horizontal")))),
    put("sea",flier(0,0,.55,23)),
    put("crags",K.group(
      K.shape([[-35,0],[-21,-24],[-10,-17],[5,-41],[14,-18],[24,-22],[31,0]],"foundation","#b88868","diagonal"),
      K.shape([[-10,-17],[5,-41],[2,-11],[11,0],[-18,0]],"masonry","#efc89b"),
      K.shape([[-32,0],[-21,-24],[-19,-11],[-12,0]],"masonry","#efc89b"),
      K.line(wave(-41,4,80),1,"canal"))),
    put("deck",K.group(F.ship(-22,-8,{scale:.83}),
      K.shape([[-44,-16],[55,-16],[37,7],[-30,7]],"roof",rust),
      K.shape(K.box(-17,-33,9,16),"metal",brass),K.shape(K.box(4,-26,25,10),"masonry","#f0c285"))),
    arrow([[536,726],[520,684],[579,647],[632,643]],blue,2.6),arrow([[726,630],[807,619],[864,669],[838,698]],blue,2.6),
    K.times(3,i=>K.line(wave(537,827+9*i,263),1,"canal")),
    put("desert",K.group(K.sun(0,-49,27),K.skyline(-68,0,136,{high:35}))),
    // A framed underground view deliberately has no surface coordinates.
    K.shape(K.box(939,696,429,225),"interior","#ddc399"),
    K.shape([[941,698],[1366,698],[1366,761],[1281,738],[1234,757],[1132,735],[1025,752],[941,730]],"foundation","#977051","diagonal"),
    put("fire",F.fire(0,0,{scale:4})),put("mouth",F.cave(0,0,{w:66,h:40})),
    put("tunnel",K.arcade(-25,-30,50,33,2)),put("duel",K.group(F.person(-12,0,{scale:1.8}),F.person(13,0,{scale:1.9,flip:true}))),
    K.times(6,i=>K.shape(K.ring(1166+31*i,766-10*Math.cos(i*1.4),2.7,2.7,7),"glass",brass)),

  );
  const titles={
    "Lake Limnia":[789,61,0,15,"sea"],"Barrier Ridge":[489,159,0,15,"plain"],"Etheryon":[187,260,0,18,"plain"],"Nethyon":[365,242,0,18,"plain"],
    "Two Mantis holds":[106,326,0,15,"plain"],"The missing blast":[1222,56,0,18,"warning"],
    "The Lowlands":[717,306,0,22,"region"],"One record leg":[484,443,0,20,"warning"],
    "Rewind the spring":[882,491,0,18,"warning"],"A second takeoff":[936,417,0,20,"warning"],
    "The Nem":[1052,567,0,19,"region"],"Jamail":[1141,632,-43,16,"river"],"The sea inquiry":[329,892,0,20,"sea"],
    "Two glimpses from the air":[683,885,0,21,"sea"],"Below the Seal":[1051,780,0,19,"warning"],
    "Lights overhead":[1289,723,0,15,"plain"],"The Wasp Empire":[1154,303,0,17,"region"],
  };
  const path=(key,name,note,rows,defaultRef=0)=>{
    const visits=rows.map(([id,label,where,note,event,ref=defaultRef])=>({
      id:key+"/"+id,place:place(id),label,locator:where,note,refs:[ref],
      ...(event && {links:[{label:"Read the scene",hash:"#"+group+"-timeline?event="+event}]})
    }));
    return {name,note,major:true,refs:unique(visits.flatMap(x=>x.refs)),stops:visits.map(r=>r.place),visits};
  };
  const book=(v,key,name,note,rows,more=[],numbers=[1,0])=>{
    const routes=[path(key,name,note,rows),...more];
    return {...volume(v,routes,numbers),limits:arcLimits[v-1]};
  };
  return {
    name:"The stop at Helleron",anchors,scene,passages,
    note:"Red arrows follow Taki’s interrupted flight. Blue arrows mark a different chase over the Exalsee. Breaks separate fronts or missing stages. Towns, shores and paths are schematic. Hermatyre and the cave scenes have no fixed surface coordinates. PT numbers follow UK editions.",
    sources:unique([...novels.map(v=>source(v)),...editions,source(5,4),empireMap]),
    geography:{chart:"land",climate:"none",cartouche:[212,79],compass:[938,97]},
    land:{coast:[main,port],lakes:[exalsee,limnia],ridges,rivers:[jamail,fan],deserts:[nem],roads,
      forests:[M.wood([[33,662],[61,675],[73,629],[67,574],[53,560],[25,570],[32,605],[23,634]],[[45,581,13,18]]),
        M.wood(grove.map(([x,y])=>[x,y+42]),[[192,256,70,16],[360,242,56,18],[331,278,14,14],[212,296,18,16]])]},
    places:{settlements,titles,regions:{
      "Barrier Ridge and camp":[18,15,758,337],"The flight from Myna":[785,19,598,283],
      "The northern lake":[390,23,551,241],"The sea inquiry":[29,549,393,386],
      "The embassy":[809,409,562,305],"Collegium under siege":[40,320,408,370],
      "Taki’s record":[212,292,1130,339],"The Exalsee":[449,559,467,391],"Che’s cave":[917,677,481,269],
    }},
    books:[
      book(1,"escape","Stenwold Maker","The ram gets through at Myna. The route ends over the villages that supply the city. The next journey follows the resistance years later.",[
        ["lookout","Waiting for the blast","Opening · third storey","Tisamon suspects Atryssa before the assault. The blast fails to come. Marius still allows a mistake or some unforeseen delay.","silence"],
        ["street","A shield escort","Opening · downstairs","Marius leads his soldiers through the street with Stenwold in the middle."],
        ["field","Wasps overhead","Opening · airfield","The defence buys Stenwold time to start an orthopter."],
        ["farms","A last message","Opening · appeal to Sarn","As the villages slip past, a soldier gives voice to Marius’s final thoughts."],
      ],[
        path("iron","Scuto and the Iron Road","Follow the shift from hiding to sabotage. Helleron carries two stories, a fight for the workshop and the assault on the railway.",[
          ["rewind","The danger at Helleron","PT469 and PT497 · Scuto’s warning","A message has gone ahead to Scuto. The roads still carry ordinary caravans alongside the growing concentration of men and equipment."],
          ["works","A roof torn open","PT539–542 · the first charge","Scuto calls for bows and plans to withdraw. Iron hooks tear through the roof. Tynisa sees the Wasps picking off people in flight."],
          ["inn","Blue lanterns","PT545 · Taverna Merro","The account follows the crooked streets to the tavern where blue lights show the way. The fallback position gives Scuto’s people a chance to exchange news."],
          ["pride","A new target","PT561–565 and PT574–588 · the Pride","The engine is ready before the track. Scuto must destroy a machine Stenwold scarcely understands. A Wasp drives him from the cab. He survives the explosion to speak from a pallet near Che.","pride"],
        ],1),
      ]),
      book(2,"orders","Thalric","Chapter one cuts from the audience at Capitas to Thalric’s orders at Asta. The Cloudfarer carries him west.",[
        ["asta","A sealed order","Chapter 1 · Cloudfarer","Thalric expects punishment. He gets a new mission and an air passage west."],
        ["gate","On foot","Chapter 1 · arrival","The narrative resumes with Thalric walking through an open gate."],
        ["city","Four agents","Chapter 1 · by the docks","Letters bring four agents to a sailors’ tavern. At court Alvdan has recognised advisers by voice alone.","voices"],
      ],[
        path("fronts","From Tark to the Rails","The account switches fronts. Totho goes from facing the Empire’s machinery to making weapons for it. The defence of Collegium depends on help from the very city he saw under attack.",[
          ["tark","Flares above the city","PT120–122 and PT255–261 · the incendiaries","By the fires Totho sees giant armoured figures. The flares come back to him as he asks whether Tark will be destroyed.","tark"],
          ["harbour","Sail against iron","PT536 · Stenwold’s view of the ships","The Spider frigates turn more nimbly than the Vekken ironclads. Stenwold sees a ship listing before the telling turns inland."],
          ["city","A defender at every house","PT537–541 · the Vekken advance","Every street costs the Vekken time. The intervention of several hundred soldiers from Tark forces the tactician to reassess the attack.","streets"],
          ["rails","Credit and blame","PT568–574 and PT597 · after the battle","The victory credited to Drephos has broken the Ant advance. Totho wants the prisoner to know his own contribution. His claim makes him an enemy in her eyes. The rail line becomes a promise of safety for someone trying to find the way to Sarn.","credit"],
        ],1),
      ]),
      book(3,"volenti","Taki in the Volenti","The arrows show a turn past the crags and a return to the ships. Several passes for landing clearance follow.",[
        ["sea","Two ships grappled","Chapter 1 · first turn","Chased by a fixed-wing craft, Taki cannot yet tell if the Ruinous still resists.","hulls"],
        ["crags","Down to the waves","Chapter 1 · after the dive","She passes Nine Fingers and turns towards the pirate ship."],
        ["deck","An answer on deck","Chapter 1 · return and landing","Taki sees fighting. The pirates withdraw. On deck she asks about the hold. The captain confirms that the enslaved people remain below.","captain"],
      ],[
        path("shadow","Achaeos, Tisamon and the Shadow Box","The northern lake is Limnia. Jerez stands beside it. The chase through its mud resumes in the physical city after an encounter inside the box.",[
          ["city","Absence in a museum","PT24–30 · the decision for Jerez","The empty space left by the box affects Achaeos. He insists on leaving for Jerez at once, although Che reminds him it lies inside the Empire."],
          ["jerez","Too much magic","PT150 and PT294–297 · the Skater city","Rain ruffles Lake Limnia. In Jerez the very power Achaeos wants to trace prevents him pinpointing the box. He wakes with a cry that alarms Tisamon.","jerez"],
          ["nivit","A forest within","PT367–373 · the opening of the box","Achaeos tells Tisamon they are in the Darakyon inside the Shadow Box. Sykore gets away from Nivit’s house with the object bundled in her robes.","darakyon"],
          ["alley","An ordinary trail","PT374–378 · Tisamon’s pursuit","Tisamon can follow tracks in mud without any magic. He returns to Tynisa with news of the woman’s death. The man who eventually finds the box in his hand thinks of promotion.","theft"],
        ],1),
      ]),
      book(4,"council","Stenwold and the besieging army","The distance between the infirmary and the council is a walk. The next passage jumps to the meeting with General Tynan.",[
        ["bed","At the door","Chapter 1 · infirmary","Tynisa refuses to come. Che holds Achaeos’s hand. Stenwold has yet to ask her.","bedside"],
        ["council","No pledge yet","Chapter 1 · Teornis","Teornis reports musters in Seldis and Everis, both absent from this walk.","musters"],
        ["wall","An invitation","PT400 · a message from Tynan","The general offers to delay the assault so that Stenwold can see something from the east wall. From the battlements he looks down on the Second Army.","parley",1],
        ["tent","Through the pikes","PT401–403 · the general’s tent","Stenwold walks through enemy ranks. An aviator’s signal interrupts the encounter with a general whose neck and jaw are swathed in bandages.",null,1],
        ["treaty","The wind intervenes","PT404–412 · the walls of Collegium","The besieging army has gone. The delegates have arranged to sign outdoors, where the papers have to be held in place with stones.","treaty",1],
      ],[
        path("arena","Tynisa’s failed rescue","The attempt to reach Tisamon ends with his daughter in chains. The last stop picks up the reunion outside Collegium. The return flight itself is recounted in Heirs of the Blade.",[
          ["roof","The palace problem","PT363 · barriers to the rescue","In the imperial capital Tynisa weighs the cost of trying to enter the palace as a pit fighter. A genuine sale would put her in chains."],
          ["pit","Hands bound","PT390–393 · guards drawn away","While the guards commit to the fight, Uctebri acts beside Alvdan. Tynisa strains forward in manacles as Felise doubles over a sword.","dagger"],
          ["treaty","A sister again","PT411–412 · the delegates","Che and Tynisa embrace as Stenwold guides Thalric towards the delegates. A child of the guardian’s household has returned, without the man she set out to save."],
        ],1),
      ]),
      book(5,"mission","Che’s embassy","Trallo plans the crossing in stages. The flight, caravan and ship keep the party in company. The descent under the pyramid brings Che closer to the Masters than a formal embassy could.",[
        ["city","A vote in favour","Chapter 1 · Assembly","Drillen offers funding. Collegium votes to send the expedition. Che’s own answer is still open when Stenwold leaves her.","vote"],
        ["solarno","Choosing a guide","PT67–76 · White Cloud and the chocolate house","The airship brings Che and the scholars to Solarno. Trallo explains why a direct flight to Porta Rabi would be a bad risk.",null,1],
        ["ost","A stop behind wooden walls","PT78–83 · Ostrander, chapter 7","The Vekken avoid venturing out in a hostile Ant city. Che and Trallo look for company for the road. Praeda is already in the hands of armed Ants when Che sees her.",null,1],
        ["oasis","The second water stop","PT87–93 · the caravan","A steam pump supplies the first stop. The next has dark water below a steep drop, fringed with ferns. Che sees an Iron Glove fighter face the raiders bearing down on the camp.",null,1],
        ["rabi","A cliff above shipping","PT98–99 · the Solarnese outpost","Thorn scrub gives way to a cliff hung with vines. The party arrives near noon to find a harbour crowded with shipping.",null,1],
        ["delta","A moving channel","PT105–106 · Trallo’s explanation on deck","Trallo describes the yearly dredging of the main channel. The river still shifts through the delta. It sustains the towns further north.",null,1],
        ["desert","Beyond the desert","PT189 and PT249 · the figures above the square","Che reaches Khanaphes. She can see shining figures above the square long before she can get an answer about the Masters.","summit",1],
        ["pyramid","Something Osgan sees","PT496 · halfway up","Osgan points at something beyond Thalric. Che stops halfway up the pyramid when she realises that Osgan too can see Achaeos.",null,1],
        ["tombs","A light left burning","PT561–562 and PT586 · braziers and pursuit","The light provided for intruders puzzles Che and Thalric. Later Thalric catches Accius in a room of tombs.","tombs",1],
        ["return","Out of the halls","PT666–678 · after the Jamail rises","The river overwhelms the attackers. The route returns to the summit after a struggle through hostile tunnels. Totho’s account of holding the bridge leaves Che horrified.","flood",1],
      ]),
      book(6,"trade","The Tidenfree and escort","Stenwold needs proof before accusing a powerful Spider house. He finds it in captured papers. Neither side can secure the open water where he goes to meet Teornis.",[
        ["city","Looking for pirates","PT92–95 · Tomasso’s factor","Stenwold thinks he could use pirates. Tomasso’s people have already been looking for a suitable Assembler. Laszlo has been watching Stenwold’s home.",null,1],
        ["port","On the island","PT135–143 · Kanateris waking","Tomasso guides Stenwold through crowded streets on the island’s rocky sides. Precedence in the crowd depends on proximity to the centre.",null,1],
        ["home","Back in port","PT148, PT161–162 and PT186 · the Amphiophos and the study","The suspicion that came back with Stenwold from the island now has the weight of written evidence. In his study he tells Drillen that papers taken from a ship name the Aldanrael.",null,1],
        ["raft","Under the barge","PT216–230 · Teornis and the searches","Each side inspects the vessel. Laszlo waves a white cloth. Once the delegates are aboard, armed figures come over the side and Stenwold strikes at a tentacle.","ambush",1],
        ["colony","Captives below","PT237–260 · the Edmir’s prisoners","Arkeuthys claims to have recognised the two leaders because they were trading insults. Laszlo learns that the tunnels run beneath the Edmir’s palace.",null,1],
        ["again","Unexpected guests","PT479 · Laszlo’s introduction","Laszlo introduces sea people to his uncle Tomasso. The two Flies’ warm greeting helps ease their guests’ discomfort.",null,1],
        ["heir","Meeting an old enemy","PT581–588 · the return to Hermatyre","Stenwold recognises the octopus that dragged him down. This time the returning claimant Aradocles can address Arkeuthys directly.",null,1],
        ["cathedra","A familiar centre","PT591–594 · the challenge","Stenwold finally recognises the heart of Hermatyre. The young claimant steps out from the crowd and calls on his uncle Claeon to face him.","nephew",1],
        ["surface","A base on the cliffs","PT606–610 · the business of peace","Stenwold calls a secret meeting on reaching land. Tomasso is to lease a disused wayhouse as a centre for trade. The Tidenfree must wait for the marriage below decks.","wedding",1],
        ["harbour","Mycella’s fleet","PT613–616 · the sinking ships","Lady-Martial Mycella sees the Glorious Phaedris in distress. A second ship sinks faster. Stenwold warns that the whole fleet will go the same way unless she withdraws.","fleet",1],
      ],[
        path("oakleaves","A prince on land","Four years earlier Aradocles escapes under the protection of a party from the sea. A change of name in a trading post helps hide the heir whose return will challenge Claeon.",[
          ["beach","Water at his calves","Chapter 1 · Four years ago, the landing","The boy recoils from the forest before he has even left the water. Paladrya holds him against her. The sky above him seems to have no limits."],
          ["hide","Concealed among the trees","Chapter 1 · Cynthaen’s return","His skin takes on the colours of the plants. Cynthaen returns with footwear so unfamiliar to the party that she has to help fasten the straps."],
          ["post","Penhold’s household","Chapter 1 · the eighth knock","Cynthaen leads the group out of the trees into Arvandine. The merchant hears Aradocles give his name and turns it into Arad Oakleaves. The boy accepts a home with him. A look ahead to the Second Army’s advance reveals that even this post will burn."],
        ]),
      ],[1,0]),
      book(7,"ridge","Tynisa and the Salmae","The first offer of a landing proves less useful than the scenes that follow. They show Tynisa among the people of Suon Ren and then at the seat of Salma’s family.",[
        ["ship","A figure at the rail","Barrier Ridge · recollection aboard","The sight of Tisamon calms Tynisa. She knows how easily the image will vanish.","comfort"],
        ["hitch","Below the cliff","Barrier Ridge · the mooring","They descend to the settlement. Allanbridge offers a landing near Suon Ren for the following morning.","offer"],
        ["suon","A stranger in a village","PT27–31 · a view from above and a walk","Allanbridge points out the village and the canals. When Tynisa walks through Suon Ren she discovers how deliberately its people can ignore her.","guest",1],
        ["leose","A scattered estate","PT66–76 and PT296–298 · Gaved’s directions and the audience","Gaved explains that Leose covers villages around a castle. Tynisa tells Salma’s mother whom she has come about. In a later audience Elass asks for the use of her sword.",null,1],
      ],[
        path("karrec","Seda’s visitor after dark","The private audience traces a passage through the imperial museum. A shared ancestor makes the visitor valuable to the Empress.",[
          ["roof","Favour at court","PT560–566 · an audience after closing","A visit after hours seems a mark of distinction. This evening Major Karrec, an officer of the Consortium, has the Empress’s attention."],
          ["hall","The occupied Commonweal","PT566–567 · the gallery and the doorway","Karrec recounts his exploits among the empty helmets of fallen nobles. Much less confident at the next doorway, he hesitates as Seda takes up a torch."],
          ["effigy","A shared grandfather","PT569–572 · the guards and a reply","Seda tells Karrec they share a grandfather. Guards pin him to the effigy and collect his blood. When Seda claims the Masters’ legacy, a voice tells her she is the second to bear their mark.","museum"],
        ],1),
      ]),
      book(8,"magni","Taki in the Magni","The first recorded single flight from Collegium to Helleron in a heavier-than-air craft falls short of Taki’s plan.",[
        ["city","One flight intended","Chapter 1 · flight plan","The goal is Capitas without landing. Taki remembers the loss of the Volenti in Solarno.","nonstop"],
        ["rewind","A winding engine","Chapter 1 · first landing","The controls grow sluggish. Taki pays to have the spring wound again. Her record ends here.","rewind"],
        ["roof","A roof in Capitas","Chapter 1 · exhibition","Taki hovers above a park but chooses a roof. She leaves the Magni there and flies down on her own wings.","roof"],
      ],[
        path("raids","Two cities under pressure","Solarno returns as a theatre of the war in its own right. A change of scene takes the reader to the defence of Collegium.",[
          ["solarno","Gates opened and watched","PT236–240 · free port","Laszlo finds a city opening to commerce. The wharves are clear for trade, yet both the gates and the docks remain under observation.","freeport"],
          ["combat","Holding on","PT603 · Amnon against the Sentinel","Amnon gets on top of a machine that cannot reach him there. He keeps his hold as the Sentinel bucks and turns. When his sword breaks he prises at its armour.","sentinel"],
          ["city","Time to stand down","PT605–611 · the counterattack","Bombs fall from improvised cradles. The Students can stand down as the enemy draws off. Drillen sleeps at his desk behind boarded windows.","standdown"],
        ],1),
      ]),
      book(9,"guard","Amnon, the forest and the occupied city","Amnon leaves the diplomat’s camp for fighting among the trees. The last stop switches to Stenwold’s resistance. Khanaphes remains a memory.",[
        ["city","Diplomatic service","Chapter 1 · the journey up","Amnon travels with a Beetle diplomat from Collegium."],
        ["camp","Facing the forest","Chapter 1 · Sarnesh camp","The forest casts shadows that remind him of sunlit Khanaphes. The two Mantis holds orient his view.","sun"],
        ["trees","A fight among the trees","PT189–193 · Amnon and Tynisa","Thalric thinks of the place Amnon comes from. Amnon gives voice to the same thought. Fighting here costs lives on both sides.",null,1],
        ["clearing","Who has fallen behind?","PT288 · the body in the clearing","Amnon’s shot has left a body just inside the clearing. Asked about the stragglers, he answers with such finality that Tynisa swears.",null,1],
        ["home","An army in the streets","PT591–613 · Tomasso’s offer and the occupation","In Collegium Tomasso offers a distraction. Students go into hiding. For a tenday after the battle, almost the only people in the streets are the occupiers.","occupation",1],
      ]),
      book(10,"cave","Che, the Hermit and the delegates","The underground scenes are separate glimpses. The last jump carries the reader from the battle against the Worm to the return of a delegation from below.",[
        ["fire","An uncertain interval","Chapter 1 · the fire","The fire brings Che back to her companions. Without day or night she cannot say how long they have been here.","seal"],
        ["mouth","A false promise","Chapter 1 · looking up","Maure leads Che to the cave mouth. Messel names Cold Well across the chasm. The apparent stars overhead are lures.","lights"],
        ["tunnel","Hiding from the priests","PT228–237 · the Hermit and the Scarred Ones","The Hermit explains the role of the priests while one passes in the distance. From the tunnel mouth he watches for his former fellows and urges a retreat.","scars",1],
        ["duel","A command ignored","PT513–514 and PT550 · Seda and Tisamon","The fire gives Tynisa enough light to see. A blade stops her attack on Seda. Later the poised Tisamon looks at his daughter, ignores the Empress’s order and vanishes.","smile",1],
        ["city","A voice for the Underworld","PT573 and PT578–581 · the Games and the delegates","Collegium has voted to hold the Games again. Che presents Thalric as her husband and Messel as an ambassador. He has come to speak for the peoples of the Underworld Assembly.","envoy",1],
      ]),
    ],
  };
}
write(group,country);

function chronicle() {
  const {sources,cite}=register();
  // Each tick counts one novel. Steps within the novel count disclosures,
  // including a recollection at the moment the teller introduces it.
  const threads=[
    ["hope","Expectations","Charges and plans","#984029"],
    ["eye","Sight","A witness looks","#326242"],
    ["ear","Hearing","A voice or sound","#205681"],
    ["answer","Judgement","What can be said","#76406b"],
    ["turn","Turning point","New stakes","#874926"],
    ["test","Trial","In the balance","#564973"],
    ["discovery","Recognition","What changes","#665141"],
    ["after","Aftermath","What remains","#306456"],
  ];
  const tracks=threads.map(([id,label,sublabel,tint])=>({id,label,sublabel,tint,kind:"thread"}));
  const scenes=[
    [
      ["blame","hope","Tisamon accuses","Opening · stairs","He arrives upstairs with news of Atryssa’s absence. He calls it betrayal before the defenders even fall quiet."],
      ["silence","ear","No blast","Opening · the ram","Stenwold watches the gate flex and hears the ram strike. The powder he helped prepare fails to explode."],
      ["doubt","answer","Marius doubts","Opening · before the gate falls","Marius suggests a mistake. As Stenwold starts to suspect Atryssa, Marius still allows that something might have prevented her coming."],
    ],
    [
      ["spared","hope","One spared","Chapter 1 · waking","Alvdan remembers his father’s death eight years earlier and his own refusal to sign his youngest sister’s death warrant."],
      ["voices","ear","A familiar voice","Chapter 1 · the crescent","The Emperor can recognise an adviser at once even while looking straight ahead."],
      ["order","answer","Maxin waits","Chapter 1 · audience","General Maxin proposes a life of contemplation for Alvdan’s sister in a secular order. Alvdan promises to consider it."],
    ],
    [
      ["hulls","eye","Two hulls","Chapter 1 · first turn","Taki sees ships grappled together. She has no time to distinguish resistance from looting."],
      ["resistance","eye","Still fighting","Chapter 1 · return","On her return Taki can tell that the crew still fights. The pirates then cut their lines."],
      ["captain","ear","In the hold","Chapter 1 · aboard","After further passes for clearance Taki lands. The captain confirms that enslaved people from Porta Mavralis remain below."],
    ],
    [
      ["bedside","eye","Che keeps vigil","Chapter 1 · the door","Stenwold sees his niece holding Achaeos’s hand. Tynisa stands outside, unwilling to enter or to leave."],
      ["refusal","answer","Tynisa says no","Chapter 1 · leaving the infirmary","Tynisa refuses to accompany him. Only as he leaves does Stenwold reckon with the request he has yet to put to Che."],
      ["musters","ear","Two musters","Chapter 1 · council","Teornis reports troops gathering at Seldis and Everis. Stenwold has no assurance that they will fight for him."],
    ],
    [
      ["terms","hope","Drillen’s terms","Chapter 1 · private meeting","Drillen offers to finance a venture if Stenwold proposes it. He expects his rival Broiler to hesitate before challenging Stenwold."],
      ["invitation","ear","Che will think","Chapter 1 · Che’s room","Stenwold wants an ambassador to Khanaphes. Che recognises the city’s name from old books. She says she will think about it."],
      ["vote","answer","The vote passes","Chapter 1 · Assembly","The promise of funds helps secure approval for the expedition. The Assembly has no power to supply Che’s answer."],
    ],
    [
      ["missing","ear","No survivor","PT28 · lost ships","The speakers have nobody from the vanished ships to tell them what happened. Other sinkings are known pirate attacks.",3,2],
      ["piracy","hope","Pirates or storm?","PT28 · explanations","The absence of survivors leaves room for both weather and piracy.",3],
      ["cargo","answer","Hull and cargo","PT178 · objection","Pirates rarely keep the ship as well as its cargo. The objection leaves the cause of these losses open.",4],
    ],
    [
      ["images","eye","Achaeos, Salma","Barrier Ridge · on the Windlass","The first figure vanishes when Tynisa opens her eyes again. The second fades as she longs for him to stay."],
      ["comfort","answer","Tisamon calms","Barrier Ridge · at the rail","Tynisa edges up to her father’s image, afraid a direct look will dispel it. She can stand beside him again."],
      ["offer","ear","Suon Ren offered","Barrier Ridge · in the hold","Allanbridge offers to land close enough to walk to Suon Ren. Tynisa has made no such walk in this conversation."],
    ],
    [
      ["nonstop","hope","One flight","Chapter 1 · New Clockwork","Taki wants to take the Esca Magni from Collegium to Capitas without stopping."],
      ["rewind","answer","A record leg","Chapter 1 · Helleron","The controls grow sluggish. Taki lands for a rewind at Helleron. Nobody on record has flown this leg in one go in a heavier-than-air machine."],
      ["roof","eye","Park, then roof","Chapter 1 · Capitas","Taki sees the line of Spearflights in the park and chooses a roof. She leaves her machine above and descends on her own wings."],
    ],
    [
      ["shadow","eye","Two holds","Chapter 1 · forest edge","The forest remains unnamed in the Apt record. The known holds are Etheryon to the west and Nethyon to the east."],
      ["sun","hope","Sunlit home","Chapter 1 · Praeda","Amnon longs for the certainties of Khanaphes that he once despised. Praeda is dead. The shadows seem to reach him from that city."],
      ["drone","ear","The drone","Chapter 1 · camp","A Sarnesh orthopter breaks into his reverie. He is still guarding a Beetle diplomat at the edge of the trees."],
    ],
    [
      ["seal","answer","Still enclosed","Chapter 1 · the binding","Che knows Seda broke the Seal but senses only a gradual opening. Her magic fails when she tries to find a way out."],
      ["esmail","ear","Esmail explains","Chapter 1 · beside the fire","Worm is a Moth insult for a people. Esmail says the people first seen by the fugitives were their slaves."],
      ["lights","eye","False stars","Chapter 1 · cave mouth","Che looks up and briefly thinks she could fly out. Messel says the lights are lures set by the creatures overhead."],
    ],
  ];
  // Each episode after the opening has a locator in the same UK edition.
  // Distinguish a report from the moment a character can test it.
  const later=[
    [
      ["daughter","turn","The daughter","PT266–271 · Stenwold and Tisamon","Stenwold identifies Tynisa as Atryssa’s daughter. The suspicion at Myna had hardened into certainty for Tisamon while the child was growing up out of his sight."],
      ["portrait","discovery","The likeness","PT293–294 and PT440–441 · portrait and sword","A painted likeness lets Stenwold compare mother and daughter. Tisamon finds the same likeness in the fight, then acknowledges the girl. She drops her sword."],
      ["pride","test","The Pride","PT561–565 and PT574 · the Iron Road","Scuto tells Stenwold that the new engine is ready ahead of the track. A machine kept safe under an awning becomes the target of a raid. A Wasp drives Scuto from the cab."],
      ["allies","after","An alliance","PT584–588 and PT590–591 · the engine and the political reckoning","Father and daughter hold off Thalric’s men. Scuto survives the explosion. The closing argument for a united Lowlands starts with Collegium’s alliance with Sarn and the danger to Tark."],
    ],
    [
      ["tark","turn","Tark burns","PT120 and PT255–261 · the attack from above","A sound and a flash knock a defender off his feet. Totho, remembering the beauty of the incendiaries above Tark, asks whether the city itself is to be destroyed."],
      ["load","test","Load it","PT414 and PT524 · the weapon and the factories","The maker is told to load his own invention. Totho’s hands shake. By the time he has become Drephos’s right hand, he can leave a continuous round of manufacture to others."],
      ["streets","discovery","Street by street","PT536–539 · the Vekken advance","Stenwold sees an ironclad list under attack by Spider ships. Inside Collegium the defenders turn houses into firing positions. News of troops from Tark shakes the Vekken command."],
      ["credit","after","Whose victory?","PT568–574 and PT596–597 · after the Rails","The credit for breaking the Ant advance goes to Drephos. Totho believes it belongs to him. When he boasts about the wars his weapons win, the prisoner he faces sees an enemy. The line itself now offers the prospect of escape to Sarn."],
    ],
    [
      ["jerez","turn","Jerez","PT26–30 and PT294 · a missing object","At the museum the empty space itself disturbs Achaeos. He insists on going to Jerez. Later the force he is tracing pervades the city so thoroughly that he cannot locate it."],
      ["starnest","discovery","Over Solarno","PT311–314 and PT360 · evacuation and appeal","As the Starnest releases its load Che thinks of Tark. Wasps descend in her path. Later Taki announces that she and Che will seek help from people already fighting the Empire."],
      ["darakyon","test","Inside the box","PT367–369 · the forest","The hands opening the box act before the mind can stop them. Tisamon asks Achaeos where they are. The answer puts the heart of the Darakyon inside the box."],
      ["theft","after","Sykore flees","PT373–378 · Nivit’s house and the recovered object","Sykore slips away with the box wrapped in cloth. A physician is summoned. As Tisamon tries to absolve Tynisa, the object has passed beyond them to a man ordered to retrieve it."],
    ],
    [
      ["pit","turn","A gladiator","PT206–207 and PT369 · cell and contest","Tisamon trains among fighters drawn from the subject peoples. The opponent who waits for him in the later contest is a Scorpion-kinden man of extraordinary size."],
      ["dagger","test","Imperial blood","PT385–393 · the royal box and the pit","Uctebri sees an opportunity in the Mantis attack. The blood runs down his dagger onto the box. Seda strikes the weapon away while Tynisa strains against her restraints below."],
      ["parley","discovery","Tynan’s orders","PT400–404 · east wall and field tent","Invited to the wall, Stenwold walks through the opposing ranks to the wounded general’s tent. Tynan issues hurried orders. Afterwards it seems strange that an army ever stood outside."],
      ["treaty","after","Papers in wind","PT411–412 · outside Collegium","Che and Tynisa embrace. Thalric reports that the new Empress has secured the central cities but lost the south. At the peace signing the delegates have to weigh down the papers with stones."],
    ],
    [
      ["summit","turn","The pyramid","PT189 and PT249 · figures on the summit","Che hurries towards the shining figures above the square in Khanaphes. When asked how she came to the Masters, she complains that nobody will tell her anything about them."],
      ["tombs","test","The tombs","PT496 and PT561–562 · Osgan’s gesture and the lit hall","On the pyramid Che understands that Osgan sees Achaeos. Underground, the light waiting for visitors troubles the explorers. Thalric considers a mechanical explanation but leaves the braziers alone."],
      ["parapet","discovery","At the bridge","PT632–650 · the parapet","Shattered metal and wood rain on both sides. The shield wall holds out against repeated blows. Amnon comes too late for Meyr. From the bridge someone sees a new danger approaching."],
      ["flood","after","The Jamail","PT666 and PT675–678 · the river and the return","The Jamail overwhelms the attackers. The struggle to get out of the halls after Garmoth’s death ends back at the pyramid. Totho tells Che he held the bridge for her. She is appalled."],
      ["motive","hope","The confession","PT683–684 · news of the expedition and the attempts on a life","The remnants of the expedition have returned. In the closing account of the assassination attempts, the intended victim reports a confession. He now believes he stands between a man and the woman he loves."],
    ],
    [
      ["ambush","turn","The barge","PT216–230 · offshore talks","The two sides arrange searches before the meeting beyond sight of harbour. The precautions fail to cover the water. Armed figures swarm up the sides and a tentacle reaches Stenwold."],
      ["pretender","test","A lost heir","PT444, PT470–471 and PT538 · building support","Stenwold argues for the rallying power of an heir. He learns how Aradocles went into hiding and sees the young man for himself among the Monarch’s company."],
      ["nephew","discovery","Uncle, come out","PT587–594 · the appeal to Arkeuthys and the challenge","Aradocles promises the great octopus freedom to rule his own. In front of the defenders of Hermatyre, the nephew challenges the uncle who governed in his absence."],
      ["wedding","after","A wedding","PT606–610 · the Tidenfree","Stenwold calls a meeting on reaching land. Below decks a different piece of business must precede the sailing of the Tidenfree. Tomasso dresses in beads and silk for the marriage to Wys."],
      ["fleet","answer","Leave the bay","PT613–616 · Mycella’s fleet","Stenwold names himself to Lady-Martial Mycella. As the Glorious Phaedris and another ship go down, Arkeuthys makes his presence felt. Stenwold demands that Mycella take her fleet away from Collegium."],
    ],
    [
      ["guest","turn","An heir’s guest","PT29–31, PT70 and PT250 · Suon Ren and the Salmae","The people of Suon Ren look past Tynisa. She pronounces Salma’s formal name to his mother. Later Alain invokes his right as heir to have a guest his mother dislikes."],
      ["pardon","discovery","Che’s answer","PT504–507 · the moment recovered","Tynisa sees the moment that magic kept blank in her memory. Che tells her that she never blamed her for Achaeos and invokes their sisterhood."],
      ["training","test","A deflection","PT550–558 · Elass and her son","Elass wants an answer about the death of her son. Tynisa survives a stroke she cannot block by letting her training turn it aside. Felipe Shah mourns the princess and the end of a dynasty."],
      ["museum","after","The effigy","PT566–570 · the empty museum","At court the talk concerns the Empress’s visits to the museum after dark. Seda tells Major Karrec they share Alvric as a grandfather. Her guards pin him to an effigy. She takes a chalice of his blood."],
      ["rival","ear","Two heirs","PT572 · a voice like branches","Seda declares herself the successor of the Masters of Khanaphes. The reply comes like a creaking tree. Another visitor has already borne the same mark. Seda immediately thinks of a Beetle girl."],
    ],
    [
      ["freeport","turn","Free port","PT236–240 · Solarno","Laszlo investigates the demolition in the Venodor. The proclamation of a free port opens trade and relieves a hungry population. Anyone trying to slip through the gates or docks still faces guards."],
      ["farsphex","discovery","Aerial duel","PT340 and PT385 · Taxus and the Farsphex","Taki nearly catches Taxus in her fire before both pilots can shoot together. Later a burst of speed spoils an attacker’s aim and gives her another chance at her original target."],
      ["sentinel","test","A steel shell","PT550 and PT603 · Amnon’s attack","Kymene urges Amnon to put his grief aside. Later he clings to a bucking Sentinel. His sword breaks and he has to get his fingers under an articulated plate."],
      ["standdown","after","Stand down","PT605–611 · a counterattack and its cost","The Collegiates use landing gear to carry bombs. Their stocks are running low by the time word reaches the Students to stand down. Drillen sleeps at his desk beside a half-written agenda."],
    ],
    [
      ["revenant","turn","A dead guard","PT111, PT381 and PT412 · the Empress’s protector","Esmail recognises the impossible nature of Seda’s escort. Amnon fires at Tisamon. Thalric interposes himself to save Che and shoots the armoured revenant."],
      ["battlefield","test","Argastos","PT577–582 · a contest of wills","Where Seda has failed, Che populates the battlefield in Argastos’s mind with forces of her own. The contest becomes personal when Seda tries to reclaim Thalric as her consort."],
      ["breach","discovery","The Seal breaks","PT584 · end of chapter 40","The name of the Seal comes to mind just as darkness rises around the party. The telling breaks off at the instant they are swallowed up and returns to the siege."],
      ["occupation","after","Quiet streets","PT591–613 · the fall of Collegium","Tomasso offers Stenwold a distraction, then sets about getting mercenaries out of the city. Students go into hiding. For a tenday after the fighting, the occupying forces have the streets to themselves."],
      ["slings","eye","The slings","PT619–622 · Roder and the Eighth","Roder sees chitin armour and slings. He expects men with snapbows to have every advantage. Instead of firing, his soldiers are trying to stab the approaching enemy with their weapons."],
    ],
    [
      ["scars","turn","The Hermit","PT228–237 · the priests and the tunnel","The Hermit conceals his companion as a priest passes. He explains how the Scarred Ones hold his people together. At the tunnel mouth he wants to turn back."],
      ["restore","hope","Seal it again","PT455 and PT486–507 · the ritual","The proposed remedy shocks Che. The two rivals can still reach one another in thought. Che experiences the Empress’s power as a light descending towards her."],
      ["smile","discovery","A smile","PT547–550 · the table and the sword","At an upstairs table the dead Mantis denies killing the Emperor. In the darkness below, Seda’s order to kill goes unanswered. Tisamon looks at his daughter, smiles and dissolves."],
      ["collapse","test","A sudden fall","PT555–562 · challenge, collapse and aftermath","A challenge rings through the cavern. On the surface Straessa sees the enemy fall together. Below, after the flash of Totho’s explosives, Esmail gets a torch alight and sees bodies where he expected an attack."],
      ["games","answer","The Games","PT565 and PT573–578 · diplomacy and recovery","Recovering Collegium can finally hold the Games again. Taki takes a new machine beyond the west coast. At the gathering of powers, Eujen recognises three of the four delegates from the Imperial Republic."],
      ["envoy","after","An ambassador","PT580–581 · final audience before the glossary","Che introduces her husband Thalric and Ambassador Messel to Eujen. She claims a hearing for the Underworld Assembly. Only after announcing the ambassador’s purpose does she announce her own homecoming."],
    ],
  ];
  const segments=[],eras=[],events=[],ticks=[],books=[];
  const guide=["Myna","Tark","The box","Treaty","Jamail","The heir","Salmae","Air raids","The Seal","Return"];
  let segment;
  for(const v of novels){
    if([1,5,8].includes(v)){
      const last=v===1?4:v===5?7:10;
      const weight=novels.slice(v-1,last).reduce((n,i)=>n+scenes[i-1].length+later[i-1].length,0);
      const t0=events.length+.5, t1=t0+weight;
      segment="part-"+v;
      segments.push({id:segment,t0,t1,weight,mode:"linear",breakAfter:v!==8});
      eras.push({id:segment,segment,t0,t1,label:({1:"The first war",5:"An uneasy peace",8:"War returns"})[v]});
    }
    const rows=[...scenes[v-1],...later[v-1].map(row=>[...row,0])];
    ticks.push({segment,t:events.length+(rows.length+1)/2,label:v+" · "+guide[v-1],major:true});
    const numbers=unique(rows.flatMap(r=>r.length>5?r.slice(5):[1]));
    for(const [id,track,name,loc,note,...nums] of rows){
      const t=events.length+1;
      events.push({id,track,t,segment,name,era:segment,readingOrder:t,date:"Book "+v,
        ...cite(v,loc,note,...nums),books:[title(v)],major:true,certainty:"canonical",
        kind:track==="answer"||track==="after"?"revelation":"milestone"});
    }
    const path=volume(v,[{name:guide[v-1],note:rows.at(-1)[4],refs:numbers.map((_,i)=>i),stops:rows.map(r=>r[2])}],numbers);
    path.limits=arcLimits[v-1];
    books.push(path);
  }
  const links=[
    ["blame","silence","Before the ram","divergence"],["silence","doubt","A mistake?","divergence"],["resistance","captain","One more question","convergence"],
    ["bedside","refusal","One refusal","divergence"],["invitation","vote","Two decisions","divergence"],
    ["piracy","cargo","An objection","divergence"],["images","comfort","A different effect","divergence"],
    ["nonstop","rewind","A forced stop","divergence"],["sun","drone","Back to camp","convergence"],
    ["esmail","lights","Another voice","convergence"],
    ["pride","allies","A common enemy","convergence"],["darakyon","theft","A narrow escape","divergence"],
    ["pit","dagger","Two motives","convergence"],["ambush","pretender","An unexpected court","divergence"],
    ["sentinel","standdown","Surviving the assault","convergence"],["collapse","envoy","After the battle","convergence"],
  ].map(([from,to,label,kind])=>{
    const [a,b]=[from,to].map(id=>events.find(e=>e.id===id));
    return {from,to,label,kind,shortLabel:label,books:a.books,note:b.note,
      locator:a.locator+" · "+b.locator.split(" · ").at(-1),refs:unique([...a.refs,...b.refs])};
  });
  sources.push(faq);
  const chronology={
    basis:"Each numbered group opens a novel. The first four rows distinguish what a witness expects, sees, hears and concludes. The next four show how later events test those conclusions. Breaks follow Tchaikovsky’s suggested pauses after books four and seven.",
    uncertainty:"Spacing counts moments in the telling. A recollection appears where the speaker introduces it. PT numbers belong to the Google Books index of the UK editions. The closing episodes give outcomes without measuring time between concurrent fronts.",
    travel:"Compare the pilot’s problems across the war. Taki has to circle back to see the fight in book three. In book eight she has to land because the engine needs winding. After the peace she leaves both cities behind.",refs:sources.map((_,i)=>i),
  };
  return {
    name:"What reaches the witness?",sources,books,
    note:"Read across a numbered group and follow the arrows between rows. Tisamon accuses before the ram sounds. His daughter’s recognition comes much later. At the far end Che presents an ambassador for the people below.",
    geography:{chart:"timeline",archetype:"chronicle",cartouche:[700,40],calendar:"Novels in reading order",tracks,
      scale:{unit:"scene",xLeft:168,xRight:1342,breakGap:19,segments},axis:{ticks},events,links,eras,chronology,
      annotations:[
        {at:[347,172],width:222,title:"A crescent of advisers",text:"In Capitas each voice gives a name away. Alvdan recognises Maxin without having to look. Book 2 · audience."},
        {at:[207,258],width:132,title:"The shaking telescope",text:"Marius has said to listen. When Stenwold sees the gate bend he still has to wait for a sound. Book 1 · lookout."},
        {at:[336,440],width:128,title:"Still aboard",text:"Taki can see the fight. She must ask about the hold. Book 3 · landing."},
        {at:[624,258],width:111,title:"An invitation",text:"Che has no request until Stenwold needs an envoy. Books 4 and 5."},
        {at:[1082,437],width:106,title:"Her own wings",text:"The Magni stops on the roof. Taki flies on. Book 8 · Capitas."},
      ]},
    places:{regions:{"Books 1–4":[143,90,477,813],"Books 5–7":[611,90,365,813],"Books 8–10":[958,90,410,813]}},
  };
}
write(group+"-timeline",chronicle);

function households(){
  const {sources,cite}=register();
  const nodes=[],unions=[],edges=[];
  const houses=[
    {id:"throne",name:"Wasp succession",color:"#933f2e"},
    {id:"parents",name:"Atryssa and Tisamon",color:"#446330"},
    {id:"college",name:"Maker household",color:"#795437"},
    {id:"salmae",name:"The Salmae",color:"#704a76"},
    {id:"sea",name:"The Bloodfly title",color:blue},
    {id:"edmir",name:"Hermatyre",color:"#386052"},
  ];
  function family(left,right,rows,gap,draw){
    const t=tree({left,right,rows,gap,couple:42});
    const add=(id,row,name,epithet,house,w,s,solid=false)=>
      t.person(id,row,name,epithet,{w,h:67,size:17,house,major:true,solid,...s});
    // The edge schema has a note but no refs. Keep each edge's edition
    // available alongside its destination card as well as its printed locator.
    const ties=[];
    const link=(from,to,kind,label,s)=>{
      ties.push([to,s.refs]);
      t.link(from,to,kind,{label,pinLabel:true,note:s.locator+". "+s.note});
    };
    draw(t,add,link);
    const layout=t.layout();
    assert.deepEqual(layout.crossings,[]);
    for(const [to,refs] of ties){
      const node=layout.nodes.find(n=>n.id===to);
      node.refs=unique([...node.refs,...refs]);
    }
    nodes.push(...layout.nodes); edges.push(...layout.edges); unions.push(...layout.unions);
  }
  const heirs=cite(2,"Chapter 1 · waking","Executions and murders leave just two children alive. The eldest son spares his youngest sister when she is eight.");
  const sister=cite(7,"PT92, PT229 and PT574 · the family recalled and the register","Seda names her father and grandfather as she measures their achievement against her brother’s. Of Alvdan I’s children only the eldest boy and youngest girl survive the purge.",0);
  const founder=cite(7,"PT92 and PT569 · two accounts of Alvric","Seda credits her grandfather with uniting the tribes. In the museum she tells Major Karrec he too is descended from the first Emperor. The officer had no idea he carried imperial blood.",0);
  const knife=cite(4,"PT385 and PT391–393 · the knife and the box","Uctebri wants the blood of an emperor. He counts on the power of the ruler over the realm and of a brother over his sister. Seda strikes the weapon out of his hand.",0);
  const consort=cite(9,"PT412 and PT582 · the rival claims on Thalric","Thalric intervenes to protect Che. Much later Seda reminds him that he is her consort and ties his survival to that status. Her assertion of a right over him comes precisely when she may lose him.",0);
  family(36,365,[198,347,496,657],26,(_,add,link)=>{
    add("alvric",0,"Alvric","First Emperor","throne",178,founder);
    add("karrec",1,"Karrec","Major","throne",142,
      cite(7,"PT566–570 · the visit after hours","Karrec expects a mark of favour. In the museum Seda reveals that they share a grandfather. The officer ends up pinned against an effigy, his blood caught in a chalice.",0));
    add("emperor",1,"Alvdan I","The late Emperor","throne",148,
      cite(2,"Chapter 1 · waking and procession","An illness killed the Emperor eight years before the audience. His eldest son resents the custom of hearing advisers every tenday but fears what a change would tell the court."));
    add("alvdan",2,"Alvdan II","Eldest son","throne",144,heirs);
    add("seda",2,"Seda","His successor","throne",145,sister,true);
    add("uctebri",3,"Uctebri","The Sarcad","throne",144,knife);
    add("maxin",3,"Maxin","General","throne",145,
      cite(2,"Chapter 1 · the audience continues","Alvdan remembers the general using a knife after the coronation to secure his power. The same courtier now suggests a way to dispose of Seda without killing her."));
    link("alvric","karrec","ancestor","Grandson",cite(7,"PT569 · the revelation to Karrec","Seda tells Karrec that Alvric is his grandfather too. She leaves the intervening branch unnamed in this speech.",0));
    link("alvric","emperor","parent","Son",cite(10,"Author’s recap · V, Dawn of Empire","The founder’s son expands his dominions and opens a war in the Commonweal that will outlast his reign.",2));
    link("emperor","alvdan","parent","Son",heirs);
    link("emperor","seda","parent","Daughter",sister);
    link("alvdan","uctebri","bond","Master",cite(2,"PT226–228 · terms of service","Alvdan hears a prisoner’s proposal about the box and promises him distinction among the slaves if he succeeds. The Emperor can still threaten him with a word.",0));
    link("seda","maxin","bond","Removal",cite(2,"Chapter 1 · Maxin’s proposal","Maxin wants to place the remaining princess in a secular order. He offers the plan to her brother as an alternative to killing her."));
  });
  const mother=cite(1,"PT266–271 and PT293–294 · the daughter and the likeness","Stenwold names Atryssa to Tisamon and acknowledges the child’s paternity. Confronted with the portrait, he recalls how strongly the growing girl came to resemble her mother.",0);
  const care=cite(4,"Chapter 1 · the infirmary door","Stenwold calls Tynisa his ward and Cheerwell his niece. Tynisa fears the hurt she has done to her foster-sister.");
  const father=cite(7,"Barrier Ridge · memories of Capitas","Tynisa saw her father die. She brought home two matching brooches, one his, one hers. The rapier that once linked him to her mother came back separately.");
  const injury=cite(7,"Barrier Ridge · the three figures on deck","Tynisa remembers hearing of Salma’s death but cannot recover the moment she struck Achaeos. The sight of her father brings relief where the other two figures bring pain.");
  family(383,1016,[208,376,523],36,(t,add,link)=>{
    add("atryssa",0,"Atryssa","Spider mother","parents",163,mother);
    add("tisamon",0,"Tisamon","Mantis father","parents",163,father);
    add("stenwold",0,"Stenwold Maker","Uncle and guardian","college",196,care);
    add("tynisa",1,"Tynisa","Keeps both brooches","parents",190,injury,true);
    add("che",1,"Cheerwell Maker","Che","college",179,
      cite(5,"Chapter 1 · Stenwold’s visit","Che addresses her uncle as he offers to make her Collegium’s ambassador. Her grief gives him a reason to suggest a change of scene. The Assembly can vote on the embassy without knowing her answer."));
    add("achaeos",2,"Achaeos","The dying Moth","college",182,
      cite(4,"Chapter 1 · at his bedside","Stenwold sees Che holding the unresponsive Moth’s hand. Tynisa stays outside. Even the short distance across the threshold separates the foster-sisters."));
    add("thalric",2,"Thalric","Former consort","throne",145,consort);
    t.marry("atryssa","tisamon",["tynisa"],{kind:"liaison",note:mother.locator+". "+mother.note});
    link("stenwold","tynisa","foster","Ward",care);
    link("stenwold","che","kin","Niece",care);
    link("tynisa","che","bond","Sisters",care);
    link("tynisa","achaeos","bond","Wound",injury);
    link("che","achaeos","bond","Vigil",care);
    link("che","thalric","marriage","Husband",cite(10,"PT581 · at the meeting of powers","When Che appears before Eujen, she names Thalric as her husband. The introduction also gives the Underworld a place at the negotiating table through its own ambassador.",0));
  });
  const elass=cite(7,"PT69–70, PT297 and PT531 · Salma’s mother","Tynisa pronounces Salma’s formal name to his mother. The princess later gives her own name and directs how Tynisa must address her.",0);
  const heir=cite(7,"PT250 and PT575 · the invitation and the register","Salme Alain calls himself his mother’s heir. He argues that this makes it impossible for her to turn his guest away. The register names his mother.",0);
  family(455,955,[704,857],65,(_,add,link)=>{
    add("elass",0,"Salme Elass","Princess of the Salmae","salmae",202,elass,true);
    add("salma",1,"Salme Dien","Salma","salmae",167,
      cite(7,"PT40 and PT575 · the guardian and the register","Tynisa knew him as Salma. His father’s death had left him under a prince’s guardianship. He died fighting the Wasps, far from his mother’s hall.",0));
    add("alain",1,"Salme Alain","The heir","salmae",167,heir);
    link("elass","salma","parent","Son",elass);
    link("elass","alain","parent","Son",heir);
  });
  const succession=cite(6,"PT128 and PT219 · family custom and condolences","The crew calls Tomasso a third-generation pirate. The community history identifies the old Fly whom Stenwold remembers on hearing of the succession as Tomasso’s father.",0,5);
  const wife=cite(6,"PT610 · ceremony aboard the Tidenfree","Tomasso dresses in silk and beads for the ceremony below deck. Even the sailing of his ship depends on the marriage.",0);
  const uncle=cite(6,"PT92–95 and PT479 · the factor’s introduction","Tomasso’s factor watches Stenwold’s house. When he brings the sea people to meet his chief, Laszlo addresses Tomasso as uncle.",0);
  family(1051,1364,[198,342,486],21,(t,add,link)=>{
    add("father",0,"Tomasso’s father","Prior title holder","sea",200,succession);
    add("tomasso",1,"Tomasso","Bloodfly","sea",139,succession,true);
    add("wys",1,"Wys","Sea trader","sea",131,
      cite(9,"PT90 and PT233 · a shipment and a farewell","The ex-pirate’s counterpart below the waves is his wife by an unfamiliar custom. The shipment of parts and metal makes their alliance valuable to Collegium.",0));
    add("laszlo",2,"Laszlo","Factor","sea",151,uncle);
    t.marry("tomasso","wys",[],{note:wife.locator+". "+wife.note});
    link("father","tomasso","parent","Son",succession);
    link("tomasso","laszlo","kin","Uncle",uncle);
  });
  const challenge=cite(6,"PT588 and PT593–594 · the heir’s return","Aradocles’s disappearance made his uncle seem the rightful ruler. Claeon considers killing his nephew to settle the question of blood. The young man calls his uncle out in front of the defenders.",0);
  const previous=cite(6,"PT546 and PT588 · a son’s account of the throne","Aradocles remembers a father who protected the Builders and neglected the rest of his people. Arkeuthys served him before transferring his allegiance to the boy’s uncle.",0);
  family(1030,1364,[658,829],23,(_,add,link)=>{
    add("edmir",0,"The old Edmir","Aradocles’s father","edmir",146,previous);
    add("claeon",0,"Claeon","Edmir of Hermatyre","edmir",146,
      cite(6,"PT277 and PT581 · a title and an order","Claeon rules the colony. When his hold over it comes under threat he orders Arkeuthys to summon and arm his kin.",0));
    add("aradocles",1,"Aradocles","Missing heir","edmir",146,challenge,true);
    add("arkeuthys",1,"Arkeuthys","Krakind","edmir",146,
      cite(6,"PT587–588 · the appeal under water","Arkeuthys says Claeon lets him rule his own people. Aradocles offers continued autonomy and takes responsibility for acts done under his uncle’s orders.",0));
    link("edmir","aradocles","parent","Son",previous);
    link("claeon","aradocles","kin","Uncle",challenge);
    link("claeon","arkeuthys","bond","Ally",cite(6,"PT581 and PT588 · two appeals","Both claimants want the aid of Arkeuthys. One issues orders. The other promises protection against reprisals.",0));
  });
  const text=(x,y,text,size,italic=false)=>({at:[x,y],text,size,italic});
  const ink=(pts,fill,weight=1.6)=>({path:"M"+round(pts).map(p=>p.join(" ")).join(" L")+(fill?" Z":""),stroke:"pen",weight,...(fill&&{fill})});
  const pin=(x,y)=>[
    ink(K.ring(x,y,38,38,32),"trim"),ink(K.ring(x,y,31,31,32),"card"),
    ink([[x-19,y+18],[x-7,y-20],[x+21,y-12],[x+11,y+16],[x-5,y+5]],"trim"),
    ink([[x-36,y+32],[x+36,y-32]],null,2.5),
  ];
  const vignettes=[
    {name:"A sister spared",...cite(2,"Chapter 1 · waking and Maxin’s proposal","Alvdan spares his sister. Eight years later he agrees to consider an adviser’s plan to place her in a secular order."),marks:[
      text(200,120,"The imperial line",26),
      ink([[47,730],[351,730]],null),text(200,778,"A warrant unsigned",23),
      text(200,820,"The girl Alvdan spares",20,true),text(200,849,"will take his throne.",20,true),
    ]},
    {name:"Tynisa’s two homes",...care,marks:[
      text(703,121,"Who raised Tynisa?",29),ink([[392,579],[1009,579]],null),
    ]},
    {name:"What Tynisa brings home",...father,marks:[
      ...pin(425,510),...pin(510,510),
      text(698,611,"Two brooches come back. Only one wearer does.",19,true),
    ]},
    {name:"An inherited name",...succession,marks:[
      text(1198,120,"The Bloodfly crew",26),
      ...K.times(3,i=>ink(wave(1056,539+6*i,283),null,1.4)),
    ]},
    {name:"A rival at sea",...challenge,marks:[text(1198,595,"The returning nephew",24)]},
    {name:"A broken dynasty",...cite(7,"PT550–558 · the interrupted duel","Elass demands to know why her son was killed. Tynisa survives her blows. When the fighting stops, Felipe Shah mourns Elass and speaks of finding another prince.",0),marks:[
      text(484,691,"The Salmae",22),text(914,691,"Two sons",22),
    ]},
  ];
  // A reading path can cross between houses. Only the permanent lines above
  // assert a relationship. References on each visit index its own book.
  const books=novels.map(v=>({...volume(v,[],[0]),limits:""}));
  const follow=(v,key,name,note,limit,rows)=>{
    const book=books[v-1];
    book.limits=[book.limits,limit].filter(Boolean).join(" ");
    const visits=rows.map(([node,label,locator,note,n=0])=>{
      const url=source(v,n);
      if(!book.sources.includes(url)) book.sources.push(url);
      return {id:key+"/"+node,place:nodes.find(p=>p.id===node).name,label,locator,note,refs:[book.sources.indexOf(url)]};
    });
    book.routes.push({name,note,major:true,stops:visits.map(v=>v.place),visits,refs:unique(visits.flatMap(v=>v.refs))});
  };
  follow(1,"recognition","A daughter acknowledged",
    "Che can explain the household arrangement long before Tisamon can acknowledge it. Read back from the father and daughter holding their ground together to the portrait that nearly cost her a family.",
    "The lookout scene leaves Atryssa’s absence unexplained. Later recognition establishes parentage without turning an accusation into proof.",[
    ["che","Sister?","PT27 · waiting for an appointment","Che tests the word for the girl raised alongside her. Although Stenwold treats both girls as daughters, Che can explain her own place more readily than Tynisa’s."],
    ["stenwold","The guardian speaks","PT266–271 · the delayed admission","He tells Tisamon whose daughter the girl is. Recalling Atryssa’s deathbed, he imagines the danger of having brought her child to him any earlier."],
    ["atryssa","The painted face","PT293–294 · looking at the likeness","Stenwold compares the woman in the picture with the living girl. He remembers a resemblance that deepened year by year as well as the suspicion that divided the adults at Myna."],
    ["tisamon","After the test","PT440–441 · the sword falls","The same face returns in the fight. When Tisamon finally speaks of the girl as his daughter and Atryssa’s, Tynisa lets the sword fall."],
    ["tynisa","Side by side","PT456 and PT584 · Art and resistance","She looks for a sign of Mantis inheritance in her Art. Later Thalric sees what they can already do together. Wounded and slowing, father and daughter still hold the line."],
  ]);
  follow(2,"warrant","The surviving sister",
    "Alvdan fears a rival his own mercy has left alive. Maxin and Uctebri each see a use for the princess. Her bargain in the dark gives her a choice of her own.",
    "The audience explains what Maxin wants. The bargain with Uctebri belongs to a private exchange much later.",[
    ["emperor","A sudden illness","Chapter 1 · waking","His death after a tenday of illness brings about the succession. His timetable for hearing the court survives him, to his eldest son’s dismay.",1],
    ["alvdan","One unsigned order","Chapter 1 · the survivor","Alvdan spared an eight-year-old. Eight years later he plans to have her killed once he has a son to secure the line.",1],
    ["maxin","An alternative","Chapter 1 · audience","The general proposes a philosophical order for the princess. Alvdan recognises the irony of hearing this from a man who used a knife on his behalf at the last succession.",1],
    ["uctebri","An imperial prisoner","PT226–228 · the test and the missing box","The Mosquito answers the Emperor’s questions about his sister’s suitability. The need to retrieve a box gives a prisoner something the sovereign wants."],
    ["seda","A possible ally","PT231–234 · a hand in the dark","She calls her brother mad for trusting the prisoner, then offers the same prisoner her hand. Uctebri’s teeth graze it when he kisses it."],
  ]);
  follow(3,"reckoning","The cost of the search",
    "Achaeos needs two kinds of help. Stenwold cannot read the map as a Moth does. Tisamon can fight alongside him but only Achaeos can tell him where they are inside the box.",
    "Tisamon’s explanation for Tynisa’s act is his own. Her response keeps agency in dispute.",[
    ["stenwold","An unreadable map","PT30 · Moth conventions","Stenwold cannot make sense of the way the Moths depict places and distances. The gap runs both ways. Achaeos is just as helpless with a lock."],
    ["tisamon","The watch outside","PT297 and PT301 · waking and pursuit","At the sound of Achaeos crying out he nearly breaks down the door. In the later fight he confronts another Mantis wearing the greys of a Moth."],
    ["achaeos","Inside the box","PT369 · Darakyon","Tisamon has to ask the magician where he has brought them. The reply identifies the very heart of the old forest inside the object they seek."],
    ["tynisa","Whose act?","PT376 · an argument over responsibility","Her father insists someone else used magic on her. Tynisa answers first with a question about healing the injured man, then with her disbelief in magic."],
  ]);
  follow(4,"blood","Two fathers’ legacies",
    "One fighter recognises his own dangerous example in his child. At the games the Sarcad sees a different inheritance at work, the magical authority conferred on a brother by his blood.",
    "The sequence follows the accounts of the games and their aftermath. A public story about who killed the Emperor can differ from what the reader sees.",[
    ["tynisa","Outside the door","Chapter 1 · the ward","Tynisa shrinks from her guardian’s touch. It is her foster-sister’s grief that wounds her most.",1],
    ["tisamon","His own example","PT289 · reckoning the odds","He thinks of the skills he taught his daughter and the errand he himself might have attempted in her place. He can see the resemblance even while he fears it."],
    ["uctebri","A useful attack","PT385 and PT390 · waiting for blood","The Mosquito watches a Mantis fighter drive through spears and stings. The assault offers an opportunity to someone close enough to the Emperor to act."],
    ["alvdan","Two kinds of power","PT391–393 · the dagger","In Uctebri’s calculation Alvdan is a brother as well as a sovereign. The blood that runs down the blade spatters the box."],
    ["seda","A blow of her own","PT393 and PT411 · the weapon and the succession","She knocks the weapon aside. By the time Thalric speaks to Stenwold, the question is how much of the Empire will accept a woman’s rule."],
  ]);
  follow(5,"regency","A consort’s account",
    "The succession fixes Thalric’s position at court without telling him everything that happened in the royal box. Che learns where the testimony runs out.",
    "Che hears the story from Thalric. He explicitly marks the limits of his own knowledge.",[
    ["alvdan","No surviving child","PT112 · the cost of a purge","The Emperor dies without a surviving child. His ruthless precautions against rivals leave the dynasty dependent on a woman’s right to rule."],
    ["seda","A crowded throne room","PT126–130 · the hand extended","Where her brother let the chamber empty after business, Seda keeps a court. Thalric has to step up in front of it when she offers her hand."],
    ["thalric","What Thalric missed","PT526–528 · explaining the Empress","He tells Che how unusual a female ruler is among his people and describes the fear Seda lived with under her brother. He was absent at the decisive moment."],
    ["che","An unanswered question","PT529 · leaving the box","Che asks who killed the Emperor according to Seda’s account. Thalric says the Empress will not tell him. Access to a sovereign stops short of access to her secrets."],
  ]);
  follow(6,"tidenfree","Kin aboard the Tidenfree",
    "The Bloodfly crew makes a trade of family ties. An old man’s death changes who holds the title. A meeting arranged by a younger relative brings another people into the business.",
    "PT128 counts generations of pirates. The community history calls Tomasso the fourth Bloodfly. Those counts need not measure the same thing.",[
    ["father","A man aboard ship","PT92 and PT107 · care for Himself","Tomasso checks whether the old man is asleep and describes paying a trusted friend to look after him. The older man’s identity matters when the title changes hands."],
    ["tomasso","Condolences","PT128 and PT219 · the family business","The crew explains how useful skills come into the family through marriages. Later, when Stenwold hears the news about the Bloodfly, he thinks of the old man and offers condolences."],
    ["laszlo","New acquaintances","PT479 · introductions","The Fly presents the sea people to Uncle Tomasso. The greeting between the two Flies eases the tension of the visitors filing in."],
    ["wys","The voyage waits","PT610 · below decks","The Tidenfree waits on a wedding. Wys and the silk-clad Tomasso bring kinship and sea commerce into the same ceremony."],
  ]);
  follow(6,"heir","The claimant beneath the sea",
    "A vanished heir makes an uncle a plausible ruler. To undo the succession the returning nephew has to bargain with another leader before facing his own kin.",
    "The claim to Hermatyre and the succession aboard ship belong to separate families.",[
    ["stenwold","A proposal in captivity","PT296 and PT444 · a missing heir","Stenwold considers finding the heir a possible bargaining counter for getting home. He later argues that a living claimant could rally support better than a public trial."],
    ["edmir","What the son remembers","PT546 · a king’s privileges","Aradocles thinks his father cared only for his authority and the comfort of the Builders. His uncle’s desire for the throne seems all too easy to explain."],
    ["claeon","A call to arms","PT581 · orders to Arkeuthys","Claeon treats an attack on his rule as an attack on everything his ally governs. He orders a muster down to the last crevice."],
    ["arkeuthys","The value of allegiance","PT587–588 · the voice in the water","The great octopus reminds the young claimant of the freedom Claeon has allowed him. Aradocles answers by recognising his authority over his people."],
    ["aradocles","A public challenge","PT593–594 · in front of the defenders","Aradocles calls his uncle out. Every man turning to look at Claeon can see the youth whose supposed death had made the succession possible."],
  ]);
  follow(7,"princes","Two sons and a substitute",
    "Tynisa wants the living prince to be as virtuous as the dead one. The mother who loses them both turns the question of what Tynisa owes the family into a duel.",
    "The resemblance matters to Tynisa. It gives her no reliable way of knowing Alain’s character.",[
    ["salma","The formal name","PT40 and PT70 · asking after the dead","Tynisa stumbles over Salme Dien, the formal name of the friend she knew as Salma. She has to pronounce it again to his mother."],
    ["alain","An heir’s invitation","PT250 · overruling his mother","The prince invokes his standing as heir in defence of his guest. His mother’s dislike of Tynisa need not keep her away."],
    ["tynisa","A dangerous likeness","PT423 · the prince she has","Tynisa tells herself a prince must be virtuous. She wants Alain to match the man she lost twice, to another lover and then to death."],
    ["elass","The last question","PT550–558 · drawn swords","Elass asks what brought Tynisa to kill her son. Tynisa’s training carries her through the blows that follow. Felipe Shah speaks of the end of a dynasty."],
  ]);
  follow(7,"sacrifice","The value of a bloodline",
    "Seda can use her family in two ways. Her public appeal to ancestry supports a general’s ambitions. Her private revelation to Karrec supplies a victim for a ritual.",
    "The museum encounter establishes Seda’s claim about Karrec. The descent line leaves the intermediate generation open.",[
    ["alvric","A founder’s reputation","PT92 · the first ruler","In Seda’s reckoning, Alvric achieved greatness by unifying his people and overcoming their nearest neighbours."],
    ["emperor","The work of expansion","PT92 and PT139 · two rulers in the field","For Seda the difference between her father and her grandfather is the difference between forging one nation and building an empire. Both accompanied the army."],
    ["alvdan","A brother indoors","PT139 · a contrast with Capitas","Seda remembers a brother who feared his subjects enough to stay inside the palace. She wonders how his life might have changed had he enjoyed a welcome elsewhere."],
    ["seda","A general’s commission","PT168 · Lien and the Engineers","The Empress now invokes the dreams of all three predecessors. She gives General Lien cause to think his Engineers are at last to enjoy their proper place."],
    ["karrec","A prisoner in the museum","PT566–570 · the closed halls","Seda tells a guest that the first Emperor is his grandfather too. Guards block the exit. The blood of the officer pinned to the effigy goes into the chalice."],
  ]);
  follow(8,"magicians","Two kinds of inheritance",
    "Seda has no surviving rival in the immediate family. The inheritance she sought in Khanaphes turns out to be shared with a young woman from Collegium.",
    "The claim to the Masters’ power comes from Seda’s own thoughts. The two heirs share no recorded bloodline here.",[
    ["alvdan","A narrow succession","PT146–149 · Esmail’s inquiry","Esmail questions the simple story of a Mantis killing the Emperor. The account of Alvdan’s measures against his own descendants shows why the choice of successor was so narrow."],
    ["seda","Authority acknowledged","PT198 · Brugan’s warning","Brugan concedes her fitness to rule. He can still suggest the young Empress might be misled by the wrong advisers."],
    ["alvric","The precedent","PT351 · an earlier disturbance","An account reaching back to the first Emperor recalls a possible coup and an early exercise of Rekef power. The uncertainty belongs to the account itself."],
    ["che","An unwelcome equal","PT387–388 · two heirs of the Masters","Seda thinks of her own demand for power in Khanaphes and the other girl who was crowned too. She fears that Che will learn more from magicians in the Commonweal."],
  ]);
  follow(9,"defender","Who protects whom?",
    "A dead father defends the Empress. A living consort intervenes on the other side. Seda can still appeal to rank when the old obligations fail.",
    "Seda’s explanation for Thalric’s loyalty reflects her assumptions about Che’s power over him.",[
    ["tisamon","A dead escort","PT111 · Esmail’s recognition","Esmail knows that the fighter accompanying Seda is no living man. What sounds like material for an old story now travels with imperial troops."],
    ["tynisa","Her sister’s face","PT252 · a moment of fear","Tynisa recoils from what she sees taking hold of her sister. Familiarity with Che makes the change frightening."],
    ["che","An opponent too fast","PT381 · the snapbow shot","Che can see the result of each movement of the armoured fighter better than the movement itself. Even as Amnon fires, Tisamon is moving again."],
    ["thalric","A living shield","PT412 · in front of Che","Thalric drops between the fighter and the Beetle. His shot catches the revenant in the side. Seda looks in vain for the magic she assumes is behind his choice."],
    ["seda","An old obligation","PT582 · the rival claims","The Empress reminds the retreating Thalric that he is her consort. She makes his survival after treason into a debt to her."],
  ]);
  follow(10,"homecoming","An order disobeyed",
    "A sister by upbringing, a father called back to service and a husband named in public. These ties acquire their force in acts of recognition as the two worlds reopen to one another.",
    "Tisamon’s meaning when he smiles remains open. The final introduction establishes the marriage without dating it.",[
    ["seda","An unwanted sister","PT95–96 · nightmares","The Empress thinks of Che in terms of sisterhood. The connection that once led her to power now admits the terrors of the underworld into her sleep."],
    ["tynisa","Looking for Che","PT191 and PT328 · the torch and the pursuit","Tynisa wants the light for one reason, to see her sister safe. As her confidence in her own abilities ebbs, she sticks close to Che."],
    ["stenwold","Another account","PT547–548 · the upstairs table","Stenwold tells his dead friend that people blame him for the Emperor’s death. Tisamon denies it. Both recognise the uncertainty of this meeting."],
    ["tisamon","A pause over the blade","PT550 · the order to kill","Seda demands a killing. The poised fighter fixes on his daughter instead. A smile, a turn, and his outline breaks into shadow."],
    ["che","The introduction","PT580–581 · the meeting of powers","Che introduces herself to Eujen and names her companions. In the same speech she announces a return to her own home and a new diplomatic presence."],
    ["thalric","A different title","PT581 · Che’s husband","Che gives Thalric a place in the delegation as her husband. She reserves the official title of ambassador for Messel, who speaks for the people below."],
  ]);
  return {
    name:"The daughter and the ward",sources,
    note:"Compare Tynisa’s father with the guardian who greets her return. Read the Salmae and the two successions at sea separately. The brooches are imagined. PT numbers follow indexed UK editions.",
    geography:{chart:"genealogy",cartouche:[700,52],houses,nodes,unions,edges,vignettes},
    books,
  };
}
write(group+"-kin",households);

function paper(){
  const {sources,cite}=register(), spec=[];
  const text=(x,y,text,size,tint="ink",style="label")=>spec.push({mark:"text",at:[x,y],text,size,tint,style});
  const rule=(points,tint="ink",weight=1.5,line="solid")=>spec.push({mark:"rule",points:round(points),tint,weight,line});
  const shape=(points,tint,fill=tint,weight=1.5)=>spec.push({mark:"shape",points:round([...points,points[0]]),tint,fill,weight});
  function card(v,id,x,y,w,name,subtitle,tint,locator,note,refs=[1],size=26,shape="plain") {
    const h=subtitle ? 74:50;
    spec.push({mark:"card",id,name,box:[x-w/2,y-h/2,w,h],title:name,text:subtitle,size,tint,shape,
      books:[title(v)],...cite(v,locator,note,...refs)});
  }
  return {sources,cite,spec,text,rule,shape,card};
}
function witnesses(){
  const {sources,spec,text,rule,shape,card}=paper();
  // A missed cue. The bars are the parapet, deliberately open
  // under the missing blast. The two replies on that side never join.
  text(704,69,"I    ·    Above the gate at Myna",24,"red","heading");
  text(704,121,"Atryssa is missing.",37);
  text(704,156,"When does that begin to look like betrayal?",21,"ink","caption");
  const parapet=(x,n)=>{
    const bricks=K.times(n,i=>[[x+i*38,204],[x+i*38,187],[x+i*38+20,187],[x+i*38+20,204]]).flat();
    shape([...bricks,[x+n*38,204],[x+n*38,219],[x,219]],"ink");
  };
  parapet(57,9);parapet(670,9);
  text(516,218,"No blast",37,"red");
  card(1,"tisamon",190,280,273,"Tisamon","Before the assault","red","Opening · the stairs",
    "He treats absence alone as betrayal. When he first accuses Atryssa, there is still time for the powder to go off.");
  card(1,"stenwold",515,280,282,"Stenwold","After the ram strikes","red","Opening · the telescope",
    "He has watched the artificers at work. He hears the ram hit the gate but no answering blast. His defence of Atryssa falters.");
  card(1,"marius",848,280,297,"Marius","Before the gate gives way","teal","Opening · last exchange upstairs",
    "Marius suggests that the artificers could have made a mistake. He also allows for something Atryssa herself could never have foreseen.");
  text(190,338,"He calls it betrayal.",24,"red","caption");
  text(515,338,"He starts to agree.",24,"red","caption");
  text(848,338,"A mistake is possible.",24,"teal","caption");
  rule([[1043,55],[1043,353]],"gold");
  text(1205,68,"II   ·   Capitas",17,"gold","heading");
  // A crescent, without seats or a direction for any individual voice.
  for(const radius of [106,119,132]) rule(K.arc(1204,114,radius,54+radius-106,12,168,32),"gold",2);
  rule([[1204,162],[1204,100]],"ink",2.5);
  shape([[1196,107],[1204,89],[1212,107]],"ink");
  card(2,"alvdan",1206,250,271,"Alvdan","His gaze stays ahead.","gold","Chapter 1 · the lower seats",
    "The Emperor faces away from the advisers to hear them without prejudice. He knows each voice. Maxin’s proposal for the sister he spared remains undecided.");
  text(1206,313,"He knows every voice.",22);
  text(1206,341,"Maxin still waits.",20,"gold","caption");

  rule([[57,371],[1345,371]],"ink");
  text(339,411,"III   ·   Above the Ruinous",18,"blue","heading");
  text(1039,411,"VI   ·   Out of Collegium",18,"teal","heading");
  card(3,"grappled",170,469,244,"Two hulls","Taki’s first glance","blue","Chapter 1 · first turn",
    "Taki cannot tell if the crew still resists. Her pursuer gives her little time to look.");
  card(3,"deck",508,469,250,"A fight","On the return","blue","Chapter 1 · second glimpse",
    "She flies back over the grappled ships and finds fighting on board. The pirates withdraw before she lands.");
  const hull=(x,tint,fill)=>shape([[x-78,513],[x+78,513],[x+53,537],[x-49,537]],tint,fill);
  hull(277,"blue","blue");hull(406,"blue","paper");
  rule([[321,509],[354,524],[376,509]],"ink",2);
  card(6,"pirates",865,469,273,"Known sinkings","Pirate attacks","teal","Publisher synopsis · shipping losses",
    "The summary attributes some sinkings to piracy. It lists disappearances separately.",[2]);
  card(6,"vanished",1207,469,270,"Missing ships","No survivor to ask","teal","PT28 · competing accounts",
    "Weather and piracy remain possible. The speakers lack anyone from the missing vessels who could give an account.",[3]);
  hull(866,"teal","teal");
  rule([[1131,513],[1287,513],[1262,537],[1158,537],[1131,513]],"teal",2.6,"dashed");
  rule([[692,398],[692,633]],"ink");
  for(const x of [57,730]) for(let i=0;i<2;i++) rule(wave(x,549+i*8,600),x===57?"blue":"teal",i?1:2);
  card(3,"hold",339,599,531,"The captain confirms","Enslaved people remain below.","blue","Chapter 1 · on the foredeck",
    "Taki makes further passes to get leave to land. She asks the captain about his cargo. He confirms its human cost and names Porta Mavralis.");
  card(6,"objection",1040,599,565,"The cargo objection","Pirates seldom keep hull and cargo.","teal","PT178 · discussion of piracy",
    "The objection weakens one explanation for the missing ships. It tells us nothing certain about any one crew.",[4]);

  rule([[57,648],[1345,648]],"gold",1.5);
  card(4,"ward",204,710,293,"IV   ·   Tynisa","Refuses at the door","red","Chapter 1 · infirmary and council",
    "Stenwold asks Tynisa to come with him. She refuses. Later Teornis reports forces gathering at Seldis and Everis without promising Spider support.");
  card(4,"unasked",539,710,296,"Che at the bedside","Stenwold has yet to ask.","gold","Chapter 1 · leaving the infirmary",
    "Che is holding the unconscious Achaeos’s hand. Stenwold realises he has yet to ask her for help.",[1],23,"round");
  card(5,"open",869,710,295,"V   ·   Che at home","She will think it over.","gold","Chapter 1 · invitation",
    "Her uncle offers an ambassadorship. The enthusiasm ascribed to her in the Doomscribe review goes beyond the answer she gives him.",[1,3],23,"round");
  card(5,"vote",1190,710,282,"The Assembly","Approves the expedition","teal","Chapter 1 · vote",
    "Drillen had asked Stenwold to propose the expedition. His promise to cover the expense helps secure the vote. Che’s answer is her own.");
  rule([[57,776],[1345,776]],"gold",1.5);
  text(699,817,"What comes back to mind?",25,"ink","caption");
  card(7,"comfort",196,875,296,"VII   ·   A father","Tynisa finds comfort.","violet","Barrier Ridge · at the rail and synopsis",
    "The synopsis casts Tisamon as a pursuer. On the Windlass Tynisa can stand quietly beside an image she knows her mind supplies.",[1,2],23);
  card(8,"solarno",516,875,298,"VIII   ·   A lost flier","Solarno belongs to the Volenti.","violet","Chapter 1 · above Capitas",
    "Taki recalls losing the Volenti. In the Magni she takes off from Collegium and has to rewind at Helleron, a record leg short of her goal.",[1],23);
  card(9,"home",851,875,311,"IX   ·   A city in sun","Amnon longs for the old certainties.","violet","Chapter 1 · camp",
    "The two Mantis holds have names. The forest does not supply its own. After losing Praeda, Amnon finds the sunlight of Khanaphes in the shadows before him.",[1],23);
  card(10,"closed",1193,875,306,"X   ·   A broken Seal","Che still feels enclosed.","violet","Chapter 1 · prison and synopsis",
    "Che remembers the breach. The realm opens only gradually and she has lost the magic she hoped would show her a way out. Surface attacks give no assurance of an exit for her.",[1,3],23);
  return {
    name:"A question of proof",sources,
    note:"At Myna listen for a sound that never comes. Tisamon accuses Atryssa while there is still time for the plan to work. Marius hears the same ram as Stenwold and doubts the charge. Compare what sailors, councillors and travellers can prove. The numerals identify novels. The empty hull stands for a missing report. The crescent gives no seating order.",
    geography:{chart:"diagram",archetype:"board",cartouche:[224,100],spec},
    books:novels.map(v=>volume(v,[],({5:[1,3],6:[2,3,4],7:[1,2],10:[1,3]})[v])),
  };
}
write(group+"-witnesses",witnesses);

function stories(){
  const {sources,cite,spec,text,rule,shape,card}=paper();
  const p=plate(11);
  const pages=[9,41,65,81,99,113,129,167,173,191,215,239];
  text(566,76,"To Own the Sky",33,"red","title");
  text(566,124,"The College’s flying contest",21,"ink","caption");
  text(388,207,"Years at Clifftops",18,"gold","heading");
  const x0=88,x1=706,year=t=>x0+(x1-x0)*(t-470)/(482-470);
  rule([[x0,260],[x1,260]],"gold",3);
  for(const n of [470,478,482]){
    rule([[year(n),247],[year(n),273]],"gold",2);
    if(n!==478) text(year(n),307,String(n),26);
  }
  spec.push({mark:"dot",id:"crash",at:[year(478),260],r:11,shape:"diamond",tint:"red",
    books:[title(11)],name:"Limner’s crash",...cite(11,"To Own the Sky · Clifftops, opening",
      "In 478 a gear fails and the Mayfly plunges into the sea. The competition runs from 470 to 482. Its dates apply to this story alone.",2)});
  text(year(478),326,"478",48,"red");
  text(year(478),361,"Limner loses the Mayfly.",24,"red","caption");

  // An emblem of the accident. The witness accounts give neither a
  // wing count nor an altitude. No line connects the scale to story two.
  const lip=[[56,403],[171,403],[198,416],[236,407],[297,410]];
  const fall=[[284,445],[257,462],[272,476],[258,527],[287,575],[266,604],[242,602],[237,628],[56,628]];
  shape([...lip,...fall],"gold","gold",2.2);
  for(let i=0;i<6;i++){
    const y=444+29*i;
    rule([[58,y],[135,y-6],[163,y+4],[197,y-2],[246,y+1]],"gold",1.1);
  }
  const cliffCrew=K.group(F.person(111,402,{scale:2.2}),F.person(172,403,{scale:2.2}),F.person(217,409,{scale:2.2}));
  for(const s of cliffCrew.structures) shape(s.points,"ink","ink",1.2);
  for(const l of cliffCrew.lines) rule(l.points,"ink",1.6);
  const wingRoot=K.group(
    K.shape([[0,0],[-19,-43],[-87,-120],[-112,-107],[-86,-56],[-42,-20]],"glass",blue),
    K.line([[-108,-107],[-71,-83],[-6,-8]],2),K.line([[-83,-56],[-71,-83],[-76,-103]],1.3));
  const airframe=K.place(K.group(wingRoot,K.place(wingRoot,0,0,{flip:true}),
    K.shape([[-58,-18],[58,-18],[73,-5],[31,13],[-38,13]],"metal",brass),
    K.shape(K.ring(-8,-24,9,10),"roof",rust),K.shape(K.ring(-20,16,11,11),"metal",brass),
    K.shape(K.ring(30,16,11,11),"metal",brass)),464,542,{turn:26});
  for(const s of airframe.structures) shape(s.points,"red",s.kind==="glass"?"gold":"red",2.4);
  for(const l of airframe.lines) rule(l.points,"red",l.weight);
  rule([[300,413],[318,413],[330,410],[345,405],[355,404]],"ink",2,"dashed");
  for(let i=0;i<3;i++) rule(wave(56,634+10*i,650),"teal",i===0?3:1.5);
  card(11,"apprentice",384,713,557,"Lial Morless survives","Limner’s apprentice takes up the story.","red","To Own the Sky · workshop",
    "Lial started the motor on Limner’s order. Back in the workshop he studies the drawings of the wrecked craft. The rest of the tale belongs to him.",[2],29);
  rule([[75,768],[689,768]],"gold",1.4);
  card(11,"early",384,821,607,"Before the first novel?","Tchaikovsky’s FAQ leaves room for exceptions.","teal","Author’s introduction and FAQ · reading order",
    "The introduction puts the tales in rough chronological order before Empire in Black and Gold. The author’s FAQ qualifies that placement. Neither dates all twelve tales.",[2,5],26,"page");
  text(388,901,"Only the contest carries these years.",21,"teal","caption");

  // Page numbers, unlike years, are known for every title in this edition.
  rule([[756,45],[756,910]],"ink",1.7);
  text(1054,73,"Two introductions",26,"ink");
  text(1297,76,"Page",15,"gold","heading");
  card(11,"author",1046,115,377,"Adrian Tchaikovsky",undefined,"ink","Contents · author’s introduction, p. 7",
    "Tchaikovsky describes an approximate sequence from Collegiate history through the Twelve-year War to a Mantis living in Helleron.",[1,2],22);
  card(11,"publisher",1046,167,377,"Ian Whates",undefined,"ink","Contents · publisher’s introduction, p. 8",
    "Whates introduces the publisher’s project of gathering old and new stories. His introduction also claims chronological order.",[1,2],22);
  text(1298,121,"7",22);text(1298,174,"8",22);
  rule([[802,201],[1335,201]],"gold");
  text(1051,239,"Twelve stories",24);
  text(816,236,"Tale",15,"gold","heading");text(1297,235,"Page",15,"gold","heading");
  const tintFor=i=>({0:"red",2:"teal",7:"violet",9:"violet"})[i]||"ink";
  pages.forEach((page,i)=>{
    const [,name,note,n]=p.events[3+i];
    const y=282+i*55, tint=tintFor(i);
    const detail=i===0?"The College dates the contest to 470–482. Limner crashes in 478. His apprentice Lial survives.":i===1?
      "SFBook describes Varmen trying to get the soldiers of the Sixth Army home alive. The review gives no contest year for the attempt.":
      i===2?"Sfayot searches for his family among the displaced, according to Mouse Reads Books. The title story follows Ironclads.": "Mouse Reads Books describes the tale. "+note;
    text(816,y+6,String(i+1),20,tint);
    card(11,"story-"+(i+1),1046,y,402,name,undefined,tint,"Contents · story "+(i+1)+", p. "+page,detail,
      unique([1,2,i===0?2:i===1?4:n]),i===2?26:23,i===0||i===2?"round":"plain");
    text(1298,y+6,String(page),22,tint);
  });
  spec.push({mark:"link",id:"gaved",name:"Gaved returns",from:"story-8",to:"story-10",bend:"elbow",
    via:[[839,667],[839,777]],arrow:"none",weight:2,line:"dashed",tint:"violet",books:[title(11)],
    ...cite(11,"Mouse Reads Books · Shadow Hunters and Idle Hands","Gaved appears in both tales. Sword and Circle comes between them in print. His return supplies no elapsed years.",3)});
  return {
    title:title(11),name:"One date among twelve",sources,
    note:"The diamond sits eight years into the contest. Page numbers at right come from the NewCon contents in the Everand sample. The bent line joins Gaved’s two stories. Neither the order of the stories nor their page numbers can date the war. The wings, figures and cliff are an imagined view of Limner’s accident.",
    geography:{chart:"diagram",archetype:"board",cartouche:[232,100],spec},books:[volume(11,[],[1,2,3,4,5])],
  };
}
write(group+"-spoils",stories);

function ironclad(){
  const v=12, {sources,spec,text,rule,shape,card}=paper();
  const scene=(id,x,y,w,name,sub,tint,page,note,size=30,edge="plain")=>{
    const plain=edge==="plain";
    card(v,id,x,plain?y-10:y,w,name,plain?undefined:sub,tint,"The Last Ironclad · "+page,note,[1],size,edge);
    if(plain) text(x,y+32,sub,21,tint,"caption");
  };
  card(v,"tale",644,74,420,"The Last Ironclad","Seventh story · Helleron","ink","NewCon contents · item 8 and author’s note, 21 May 2011",
    "The publisher and Tchaikovsky count the introduction first. The Naturalist precedes Varmen’s story and Alicaea’s Children follows it. In the publication note he links this return to Ironclads, the earlier account of Varmen’s soldiers.",[3,2,4],35);
  text(644,153,"Where does the Ant line break?",27,"ink","caption");
  scene("spectacle",1126,98,406,"Malkan’s Folly","Tasky announces the battle.","gold","p. 19 · the audience",
    "Tasky asks the guests above his pit to imagine the ground east of Sarn. The Wasps play the Seventh Army. Their opponents play the Sarnesh and their allies.",29,"page");
  rule([[56,193],[1344,193]],"gold",2);
  text(314,248,"Kessen",37,"teal","title");
  text(1086,248,"Sarnesh",37,"blue","title");
  scene("kin",700,239,264,"A limit to thought","Ants share thoughts with kin.","ink","p. 20 · the Ant advance",
    "The Ants advance together. Varmen sees a weakness wherever one city meets the next. A soldier can reach the minds of kin, but the link stops there.",27);

  // Shields are emblems of the two contingents at the point of impact.
  // The identical bronze rims and bosses conceal two separate lines of thought.
  function shield(x,y,turn,tint){
    const face=(points,c,fill,weight)=>shape(K.turned(points,turn).map(([a,b])=>[a+x,b+y]),c,fill,weight);
    face(K.box(-58,-88,116,176),"gold","gold",3);
    face(K.box(-50,-80,100,160),tint,"paper",2);
    face([[-42,-72],[42,-72],[42,72],[-42,72]],tint,tint,1.7);
    face([[0,-66],[16,-16],[39,0],[16,16],[0,66],[-16,16],[-39,0],[-16,-16]],tint,"paper",2);
    face(K.ring(0,0,22,22,22),"gold","gold",2.3);
    face(K.ring(0,0,13,13,16),"gold","paper",1.6);
    for(const dx of [-34,34]) for(const dy of [-64,64]) face(K.ring(dx,dy,3),"gold","gold",1.5);
  }
  for(const side of [-1,1]){
    const tint=side===-1?"teal":"blue";
    for(const [x,y,a] of [[579,402,0],[456,402,0],[322,396,7],[174,385,23]])
      shield(700+side*x,y,side*a,tint);
    const mirror=pts=>pts.map(([x,y])=>[700+side*x,y]);
    rule(mirror([[94,318],[118,298],[153,281]]),tint,3);
    rule(mirror([[92,340],[115,320],[142,305]]),tint,1.6);
    rule(mirror([[173,489],[212,517],[273,535],[432,539]]),tint,2.4);
    shape(mirror([[432,539],[412,529],[414,547]]),tint);
  }

  // The point of the charge doubles as the central ridge of a Sentinel’s helm.
  shape([[700,301],[597,532],[636,512],[629,598],[700,629],[771,598],[764,512],[803,532]],"red","red",4);
  shape([[700,326],[700,479],[630,497]],"red","paper",2.2);
  shape([[700,326],[770,497],[700,479]],"red","gold",2.2);
  shape([[636,516],[700,501],[764,516],[758,529],[700,519],[642,529]],"ink","ink",4);
  rule([[647,547],[652,586],[700,606],[748,586],[753,547]],"red",2);
  for(const dx of [-25,-13,0,13,25]) rule([[700+dx,551],[700+dx,584-Math.abs(dx)/2]],"red",3.6);
  scene("strike",700,683,430,"Varmen charges","Between Sarn and Kes","red","p. 20 · the first charge",
    "The Ants expect the Sentinel to stand fast. He runs at the join between Sarnesh and Kessen. Each group falls back towards its own people and the line breaks.",37,"round");
  scene("shields",257,612,393,"Matching shields","Bronze faces hide different loyalties.","teal","p. 19 · the Ants enter",
    "The rectangular shields look like the ones in Beetle picture books. Varmen remembers steel at the battle. He reckons only a third of these Ants come from Sarn.");
  scene("regroup",1143,612,396,"Shields together","Six Sarnesh close ranks again.","blue","p. 21 · the second charge",
    "The first charge buys little time. Varmen sees the Sarnesh lock shields and attacks again before the Tarkesh can reinforce them.");
  text(257,699,"Before the charge",17,"teal","heading");
  text(1143,699,"After the break",17,"blue","heading");
  rule([[55,750],[1345,750]],"gold",2);
  text(268,792,"Behind the scenes",17,"gold","heading");
  text(700,792,"Under orders",17,"gold","heading");
  text(1130,792,"Above the pit",17,"gold","heading");
  scene("palms",268,861,402,"Three raised fists","The brands failed to silence every sting.","ink","p. 17 · Atric’s palm",
    "Atric shows the coin-shaped brand meant to suppress his sting. When Varmen asks who can still sting, three prisoners keep their hands up.");
  scene("sixth",700,861,406,"A borrowed army","The stingers take the wings.","ink","pp. 17–18 · Varmen’s orders",
    "None of the prisoners served in the Sixth. Varmen makes them his Sixth for the fight and tells them to follow if he breaks through the centre.");
  scene("stand",1130,861,406,"Malkan’s Stand","Varmen gives the battle another name.","red","pp. 22–23 · the audience",
    "Alone on his feet, Varmen calls the battle Malkan’s Stand. His threat to return rings hollow. Tasky’s money buys a pack beetle to carry the armour he fears he would otherwise pawn for drink.");
  return {
    title:title(v),name:"Between two cities",sources,
    note:"In The Last Ironclad, Tasky gives his patrons a battle in miniature. The red helm marks Varmen’s charge. The arrows follow the Ants as they fall back towards their own people. The shields show which Ants can share thoughts at the break. Their number, decoration and positions are illustrative. Varmen wonders whether Tasky chose the mix of cities to prolong the fight.",
    geography:{chart:"diagram",archetype:"board",cartouche:[236,103],spec},
    books:[volume(v,[],[1,2,3,4])],
  };
}
write(group+"-ironclad",ironclad);

function limnia(){
  const v=13, {sources,spec,text,rule,shape,card}=paper();
  const scene=(id,x,y,w,name,tint,page,note,size=30,edge="plain")=>
    card(v,id,x,y,w,name,undefined,tint,"Cities of Silver · "+page,note,[1],size,edge);
  const caption=(x,y,s,tint="ink")=>text(x,y,s,22,tint,"caption");
  card(v,"fosse",694,78,445,"Cities of Silver","Fosse’s account · First novella","blue",
    "NewCon · Fosse’s four accounts, author’s note of 6 July 2011 and Cities of Silver · p. 42",
    "NewCon names Fosse as the chronicler of Phinagler’s four adventures. At the close of the first, the College thwarts the Doctor’s plans to present a paper. Fosse defends her cheap printed account in the face of the very doubts the author raises about it.",[2,3,4,1],35);
  text(694,152,"What keeps the water out?",28,"ink","caption");
  text(1143,83,"Lake Limnia",22,"teal","heading");
  caption(1143,124,"Two openings beneath the air.");
  rule([[54,192],[1346,192]],"teal",1.8);
  const sphereX=274, sphereY=446, cityX=931, cityY=425;
  const arc=(x,y,a,b,start,end)=>K.arc(x,y,a,b,start,end,60);
  // Collier's air supply runs alongside the cable. The lower arc stays open.
  for(const dx of [-11,0,11]) rule([[sphereX+dx,201],[sphereX+dx,282]],dx?"gold":"ink",dx?4:3);
  for(let i=0;i<7;i++) rule([[257,211+i*9],[291,215+i*9]],"gold",1.2);
  shape(K.box(246,275,56,26),"gold","gold",2.4);
  const rim=(r)=>arc(sphereX,sphereY,r,r,112,428);
  for(let i=0;i<3;i++) rule(wave(181-36*i,536+32*i,186+72*i),"blue",i?1.4:3.2);
  shape([...rim(166),...rim(148).reverse()],"gold","gold",3);
  for(let a=120;a<423;a+=15){
    const x=sphereX+157*Math.cos(K.rad(a)),y=sphereY+157*Math.sin(K.rad(a));
    shape(K.ring(x,y,3.5),"gold","paper",1.3);
  }
  // Two sectioned portholes and the forward lean forced by the little seats.
  for(const side of [-1,1]){
    const x=sphereX+side*73;
    shape(K.ring(x,371,27,27,32),"gold","gold",2.5);
    shape(K.ring(x,371,21,21,24),"blue","blue",2);
    rule([[x-9,373],[x+3,361]],"blue",2);
    rule([[x-4,378],[x+7,367]],"blue",1.3);
    const chair=(x,y)=>[sphereX+side*x,y];
    shape([chair(144,478),chair(79,478),chair(79,488),chair(141,488)],"gold","gold",2.5);
    const scale=side<0?7.4:9.4;
    const rider=F.person(sphereX+side*93,478+5*scale,{scale,pose:"sit",flip:side===1});
    for(const s of rider.structures) shape(s.points,"ink",s.kind==="interior"?"teal":"ink",1.6);
    for(const l of rider.lines) rule(l.points,"ink",2);
    const left=side<0?58:449;
    for(let i=0;i<8;i++)rule(wave(left,348+i*31,40),"blue",i%2?1:1.8);
  }
  text(274,374,"Air",30,"blue");
  scene("opening",274,650,438,"Collier’s sphere","gold","pp. 4–5 · the first dive",
    "Fosse asks to have the opening sealed. Collier leaves it clear. The pump sends fresh air down the tubes while water rises just high enough to threaten Phinagler’s sandals.",31);
  caption(274,693,"The bottom stays open.","gold");

  // A much larger air pocket. Hanging chambers and tunnels follow Fosse’s
  // description, with a fragment of the city standing for the unseen whole.
  const dome=(r)=>arc(cityX,cityY,370+r,205+r,97,442);
  rule(dome(0),"blue",4.5);
  rule(dome(-7),"teal",1.8);
  const rows=[
    [[772,326,83,54],[910,315,81,63],[1056,331,102,63]],
    [[664,426,63,64],[783,434,92,70],[911,436,76,57],[1049,422,91,57],[1182,415,78,64]],
  ];
  for(const [x,y,w,h] of rows.flat()){
    for(const side of [-1,1]){
      const dx=x+side*w/2;
      const top=cityY-198*Math.sqrt(1-((dx-cityX)/363)**2);
      rule([[dx,top],[x-side*w/4,y+h/2]],"teal",1.2);
      rule([[dx,top],[dx,y-h/2+4]],"blue",1.5);
    }
  }
  for(const row of rows) for(let i=1;i<row.length;i++){
    const [a,b]=row[i-1], [x,y]=row[i];
    shape([[a,b-5],[x,y-5],[x,y+5],[a,b+5]],"teal","paper",1.5);
  }
  for(const [x,y,w,h] of rows.flat()){
    shape([[x-w/2,y-h/2],[x+w/2,y-h/2+4],[x+w/2-3,y+h/2],[x-w/2+6,y+h/2-2]],"teal","paper",2.4);
    shape(K.box(x-w/3,y-h/3,2*w/3,2*h/3),"teal","teal",1.1);
    for(let dx=-1; dx<=1; dx++) rule([[x+dx*w/6,y-h/6],[x+dx*w/6,y+h/6]],"blue",2.2);
  }
  scene("tethers",931,509,376,"Halls on tethers","teal","p. 14 · view from the hall",
    "Cables below a vast dome pull the walls taut. Fosse sees travellers passing between the hanging chambers through tubes. Even in the silver light she cannot see the far side.",26);
  const bilge=arc(cityX,cityY,362,197,38,142);
  spec.push({mark:"shape",points:round([...bilge,...wave(646,546,570)]),fill:"blue",line:"none"});
  rule(wave(646,546,570),"blue",1.8);
  for(let i=0;i<3;i++) rule(wave(689+42*i,562+16*i,484-84*i),"teal",1.3);
  rule([[886,628],[893,621],[901,632],[908,618]],"blue",3);
  rule([[981,629],[970,620],[963,630],[958,619]],"blue",3);
  for(const x of [610,1140]) for(let i=0;i<3;i++) rule(wave(x,604+i*13,105),"blue",1.5);
  scene("breach",931,668,389,"Breach in Scolaris","blue","p. 26 · in the bilges",
    "Tarn says acid has eaten through the city wall. Fosse remembers Collier’s sphere. With the hole on the underside, she thinks the air will stay long enough for repairs.",29,"round");
  caption(931,731,"Fosse thinks the air will hold.","blue");

  rule([[53,758],[1347,758]],"teal",2);
  scene("side",274,812,415,"The sphere tips","red","pp. 8–9 · the second dive",
    "Phinagler says the beetle has cut the cable. Fosse suspects the damaged tubes are losing air. Then the beetle tips the sphere onto its side and the water rushes in.");
  caption(274,859,"The beetle rolls it over.","red");
  caption(274,893,"Water floods in.","red");
  scene("coat",707,812,396,"A coat of air","teal","p. 27 · beyond the breach",
    "Donarvan takes Fosse underwater. Her limbs are wet but her head and torso stay dry. He brings their pockets of air together so she can hear him.");
  caption(707,859,"Donarvan can speak to Fosse","teal");
  caption(707,893,"when their pockets touch.","teal");
  scene("refuge",1137,812,388,"A silk refuge","blue","p. 28 · the water weed and pp. 41–42 · the swim to shore",
    "Fosse mistakes a bubble for Scolaris. Tarn says a water spider spun this refuge. Builders copied such bubbles for the city. Their air grows stale on the ascent. They surface in darkness and rain. Donarvan helps them ashore.");
  caption(1137,859,"Fosse mistakes it for a city.","blue");
  caption(1137,893,"A water spider spun it.","blue");
  return {
    title:title(v),name:"Air beneath the lake",sources,
    note:"Fosse recognises the same arrangement twice in Cities of Silver. Look at the opening below the seats, then at the break below the suspended chambers of Scolaris. The drawings compare shapes at different scales. The heights of the water and the arrangement of the rooms are illustrative.",
    geography:{chart:"diagram",archetype:"board",cartouche:[236,103],spec},books:[volume(v,[],[1,2,3,4])],
  };
}
write(group+"-limnia",limnia);

function oldBlood(){
  const v=14, {sources,spec,text,rule,shape,card}=paper();
  const scene=(id,x,y,w,name,tint,loc,note,size=29,edge="plain")=>
    card(v,id,x,y,w,name,undefined,tint,"Old Blood · Kindle sample · "+loc,note,[1],size,edge);
  const caption=(x,y,s,tint="ink")=>text(x,y,s,22,tint,"caption");
  card(v,"opening",694,74,404,"Old Blood","Adrian Tchaikovsky · Kindle sample","red",
    "Kindle sample · locs. 26 and 59, contents of Tales 4 and author’s FAQ on reading order",
    "Adrian Tchaikovsky opens with Old Blood and closes with God of Profound Things. Keris McDonald wrote the second story, The Scent of Tears. The author’s FAQ dates the collections across and beyond the wars. Contents alone cannot date this camp.",[1,2,3,4],36);
  text(694,152,"What keeps Uctebri at the fire?",28,"ink","caption");
  scene("earlier",1142,81,388,"Twelve days earlier","violet","locs. 59 and 87 · the turn back",
    "The story opens with Uctebri bleeding in a forest. Past a body he sees daylight beyond the last trees. The telling goes back twelve days to a Wasp camp.");
  caption(1142,134,"The story returns to the camp.","violet");
  rule([[56,193],[1344,193]],"gold",2);

  scene("lamps",239,245,377,"Under Wasp lamps","ink","loc. 87 · the camp edge",
    "Uctebri crouches near the sentries. Where light meets shadow, he draws his magic close to hide as he drinks from the wounds of an enslaved person left there.");
  caption(239,295,"He hides while he feeds.");
  scene("scent",690,245,390,"Two magicians","teal","locs. 87–100 · following the scent",
    "Uctebri follows the scent of magic from shadow to shadow. Two women buy loot from the Wasps. One carries a spear. The other sorts the objects and pays in gold.");
  caption(690,295,"He follows the scent of magic.","teal");
  scene("lure",1142,245,380,"A lure?","violet","loc. 113 · the women’s reaction",
    "The Moth and the Mantis show little surprise when Uctebri stumbles into view. He wonders whether they let their magic trail behind them on purpose.");
  caption(1142,295,"He wonders if they expected him.","violet");

  // The weapon and the circlet are separate emblems. The text never
  // identifies what jabbed Uctebri in the back.
  const stock=pts=>K.turned(pts,38).map(([x,y])=>[x+266,y+508]);
  const bow=(pts,tint,fill,weight=2)=>shape(stock(pts),tint,fill,weight);
  const string=pts=>rule(stock(pts),"ink",2.2);
  bow([[-18,-140],[18,-140],[14,70],[24,144],[10,156],[-10,156],[-24,144],[-14,70]],"ink","gold",3);
  bow([[-6,-138],[6,-138],[6,126],[0,137],[-6,126]],"ink","paper",1.8);
  bow([[21,34],[39,74],[23,96],[16,92],[27,74],[15,53]],"ink","paper");
  for(const side of [-1,1]){
    const mirror=pts=>pts.map(([x,y])=>[side*x,y]);
    bow(mirror([[0,-106],[54,-100],[110,-83],[149,-55],[175,-26],[169,-21],
      [130,-47],[96,-61],[47,-75],[0,-77]]),"ink","teal",3);
    string(mirror([[169,-25],[0,32]]));
    string(mirror([[19,-93],[91,-78],[132,-59]]));
    bow(mirror([[163,-30],[177,-33],[182,-24],[172,-15]]),"ink","gold");
  }
  bow(K.box(-20,-108,40,35),"ink","gold");
  bow(K.ring(0,-90,9),"ink","paper");
  for(const y of [40,48,56]) string([[-13,y],[13,y]]);

  // A campfire marks the change from watching in shadow to being seen.
  const flame=(pts,tint,fill=tint)=>shape(K.smooth(pts,9,true),tint,fill,2.8);
  const log=K.box(552,614,276,25);
  for(const tilt of [10,-10]){
    shape(K.turned(log,tilt,690,626),"ink","gold",2);
    for(const y of [623,630]) rule(K.turned([[563,y],[816,y]],tilt,690,626),"gold",1.2);
  }
  flame([[616,604],[569,543],[571,485],[561,454],[600,486],[627,475],[624,408],[674,340],
    [675,392],[725,452],[734,485],[777,422],[770,479],[803,541],[772,603],[692,618]],"red");
  flame([[629,599],[597,551],[612,518],[623,542],[668,478],[663,438],[702,497],[717,542],
    [746,507],[764,560],[727,602],[677,615]],"orange","gold");
  flame([[646,593],[668,552],[681,518],[705,560],[706,593],[678,609]],"red","paper");
  for(const [x,y,s] of [[584,416,10],[613,370,7],[727,365,8],[803,399,7],[812,472,6],[546,529,8]])
    shape([[x-s/2,y],[x,y-1.7*s],[x+s/2,y],[x,y+s]],"orange","gold",1.5);

  // The circlet frames the name that the Moth chooses to give him.
  const cx=1113, cy=500;
  const oval=(rx,ry)=>K.ring(cx,cy,rx,ry,72);
  shape(oval(215,146),"orange","gold",3.2);
  shape(oval(192,122),"orange","paper",2.2);
  for(const a of [0,30,60,90,120,150,180,210,240,270,300,330]){
    const x=cx+203*Math.cos(K.rad(a)),y=cy+134*Math.sin(K.rad(a));
    const gem=K.turned([[0,-15],[12,0],[0,15],[-12,0]],a-90).map(([u,v])=>[u+x,v+y]);
    shape(gem,"orange",a%90?"paper":"red",2);
    shape(K.ring(x,y,4),"orange","paper",1.2);
  }
  text(cx,438,"A Moth’s gift",16,"gold","heading");
  scene("julaea",cx,498,287,"Julaea","red","locs. 126–139 · the introduction",
    "The Moth tells him her name. Uctebri knows how rarely Moths do this. Her gesture does more to keep him at the fire than Ruthan’s crossbow.",48);
  caption(cx,565,"She gives him her name.","red");

  scene("ruthan",255,716,415,"Ruthan’s crossbow","teal","loc. 126 · a third companion",
    "Ruthan Bartrer steps out from behind Uctebri, shouldering her crossbow. The Beetle serves the Moth. Uctebri sensed two magicians and missed the woman without magic.",31);
  caption(255,766,"He missed the third traveller.","teal");
  scene("shove",690,716,360,"Into the light","red","loc. 113 · the jab",
    "While Uctebri plans how to overcome the women, something sharp presses into his back. A shove sends him staggering towards the fire. He has lost the initiative.",30,"round");
  caption(690,766,"A shove brings him here.","red");
  scene("circlet",cx,716,418,"The copper band","gold","loc. 113 · the Moth in grey",
    "Uctebri sees stones in the copper band across the Moth’s brow. They remind him of stage tricks, but he can feel the magic in her blood.",31);
  caption(cx,766,"He senses magic in her blood.","gold");
  rule([[55,803],[427,803]],"violet",1.6);
  rule([[480,803],[1345,803]],"gold",1.6);
  scene("vision",241,868,370,"Julaea’s vision","violet","loc. 139 · cities in flames",
    "Julaea says she has dreamed of cities burning. She expects the Apt to tear down their own works and sees a chance for magic to return. Uctebri has yet to see that future.");
  text(690,878,"She dreams of burning cities.",25,"violet","caption");
  text(1113,878,"She hopes for magic’s return.",25,"violet","caption");
  return {
    title:title(v),name:"Held by a name",sources,
    note:"Adrian Tchaikovsky’s Old Blood opens The Scent of Tears. In this Kindle sample, Uctebri discovers that counting magicians can leave a traveller unaccounted for. The fire divides two reasons to stay. The crossbow and the copper band are imagined emblems. The passage leaves the object at Uctebri’s back unnamed.",
    geography:{chart:"diagram",archetype:"board",cartouche:[236,103],spec},books:[volume(v,[],[1,2,3,4])],
  };
}
write(group+"-old-blood",oldBlood);
