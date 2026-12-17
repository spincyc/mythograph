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
const webEditions = {
  12: [
    "https://web.archive.org/web/20161220071025/http://shadowsoftheapt.com/wp-content/uploads/2011/05/the-last-ironclad.pdf",
    "https://www.goodreads.com/author_blog_posts/1225285-new-story-as-promised-the-last-ironclad",
    "https://www.newconpress.co.uk/info/book.asp?id=87",
  ],
  13: [
    "https://web.archive.org/web/20170104123637/http://shadowsoftheapt.com/wp-content/uploads/2011/07/phinagler-Cities-of-Silver.pdf",
    "https://www.goodreads.com/author_blog_posts/1353820-new-story-cities-of-silver",
    "https://www.worldswithoutend.com/novel.asp?id=29089",
  ],
  14: [
    "https://read.amazon.com/kp/embed?asin=B07HHFDJDF",
    "https://www.newconpress.co.uk/info/book.asp?id=117",
  ],
};
const source = (v,n=1) => webEditions[v]?.[n-1] ?? plate(v).sources[n-1][1];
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

function country() {
  const sites={
    lookout:["Myna lookout",1062,123,29],street:["Street",1270,137,34],field:["Airfield",1227,221,41],
    farms:["Outlying fields",1020,224,27],asta:["Asta",857,198,27],
    gate:["City gate",272,382,27],city:["Collegium",301,505,46],
    bed:["Infirmary",111,476,26],council:["Council",110,602,25],
    sea:["Exalsee",556,757,27],crags:["Nine Fingers",687,645,28],deck:["Ruinous",813,752,34],
    desert:["Khanaphes",1230,591,76],port:["Kanateris",110,859,47],raft:["Ocean raft",347,809,29],
    ship:["Windlass",537,196,26],hitch:["The Hitch",624,111,26],
    rewind:["Helleron",698,504,76],roof:["Capitas",1196,455,34],
    camp:["Forest camp",408,324,28],fire:["Cave fire",1031,845,32],mouth:["Cave mouth",1231,839,38],
  };
  const anchors={},settlements={},passages=[],roads=[];
  for(const [id,[name,x,y,dy]] of Object.entries(sites)){
    anchors[id]=[x,y];
    settlements[name]={at:anchors[id],kind:"illustrated",major:!["street","field","farms","gate","bed","council","crags"].includes(id),offset:[0,dy]};
  }
  const a=anchors, place=id=>sites[id==="home"?"city":id][0];
  const put=(id,s)=>K.place(s,...a[id]);
  // Hemesh Alles, Blood of the Mantis (Pyr sample, p. 6). Keep the lake separate
  // from the western sea and the high ground north of Helleron and the Exalsee.
  // The scenes compress the intervening country, so these outlines are schematic.
  const empireMap="https://www.pyrsf.com/Sampler%20Chapters/BloodoftheMantisSC.pdf";
  const main=[[0,0],[1400,0],[1400,960],[418,960],[427,916],[407,885],[430,844],[405,797],
    [423,752],[399,708],[421,676],[417,630],[367,609],[352,565],[331,556],a.city,[274,558],[254,566],
    [243,609],[250,627],[222,659],[182,660],[169,684],[135,706],[110,690],[77,699],[54,680],[0,714]];
  const port=[[0,810],[36,792],[66,826],[94,829],a.port,[169,870],[193,896],[223,901],[247,960],[0,960]];
  const exalsee=[[457,698],[497,660],[507,626],[562,600],[606,618],[625,594],[670,600],[719,591],
    [753,608],[792,593],[837,612],[851,640],[891,673],[881,703],[925,733],[904,779],[918,811],
    [882,865],[843,852],[822,910],[757,903],[705,935],[663,915],[607,930],[576,902],[536,909],
    [480,858],[487,820],[454,788],[477,745]];
  const ridges=[
    [[409,67],[460,59],[506,64],[542,52],[607,67],[675,53],[720,62],[779,54],[815,68]], // Barrier Ridge
    [[616,262],[662,247],[693,254],[747,236],[787,244]],
    [[421,582],[469,573],[525,545],[560,556],[603,539]],
    [[785,568],[821,551],[866,554],[916,533]],
  ];
  // The Scarab Path (Suciu's map description) and Amnon's recollection in
  // War Master's Gate give the river and the city. Show only a local bend.
  const jamail=[[1106,696],[1127,654],[1170,622],[1228,632],[1293,621],
    [1316,595],[1302,548],[1312,511],[1346,495],[1362,445],[1400,426]];
  const nem=[[938,550],[998,518],[1089,500],[1142,539],[1130,595],[1090,672],[1015,658],[962,670],[920,628]];
  const bends = {
    street:[[1165,91],[1216,109]],field:[[1280,178],[1256,207]],farms:[[1156,190],[1083,182]],
    city:[[267,411],[289,443]],council:[[158,511],[176,553],[141,578]],
    crags:[[516,684],[574,655]],deck:[[799,635],[861,688],[813,705]],
    inquiry:[[293,578],[238,724],[122,756]],home:[[184,828],[281,717],[314,596]],
    meeting:[[339,615],[368,699]],hitch:[[578,170],[602,147]],
    rewind:[[401,394],[485,375],[586,397]],roof:[[817,372],[929,334],[1085,366]],
    camp:[[341,432],[364,374]],mouth:[[1102,833],[1147,858]],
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
  gap("city","desert","The Assembly votes in chapter one. Doomscribe places Che in Khanaphes later. No stages of her crossing are shown here.");
  leg("city","port","sea","inquiry"); leg("port","city","sea","home"); leg("city","raft","sea","meeting");
  leg("ship","hitch","air"); leg("city","rewind","air"); leg("rewind","roof","air");
  leg("city","camp"); leg("fire","mouth");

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
    put("fire",F.fire(0,0,{scale:4})),put("mouth",F.cave(0,0,{w:109,h:53})),
    K.times(6,i=>K.shape(K.ring(1166+31*i,766-10*Math.cos(i*1.4),2.7,2.7,7),"glass",brass)),
    F.person(1157,848,{scale:1.35}),F.person(1178,845,{scale:1.38}),
  );
  const titles={
    "Barrier Ridge":[540,112,0,15,"plain"],"Etheryon":[187,260,0,18,"plain"],"Nethyon":[365,242,0,18,"plain"],
    "Two Mantis holds":[154,333,0,16,"plain"],"The missing blast":[1222,56,0,18,"warning"],
    "The Lowlands":[624,308,0,26,"region"],"One record leg":[484,443,0,20,"warning"],
    "Rewind the spring":[885,510,0,18,"warning"],"A second takeoff":[936,417,0,20,"warning"],
    "The Nem":[1031,584,0,20,"region"],"Jamail":[1153,663,-47,18,"river"],"The sea inquiry":[329,892,0,20,"sea"],
    "Two glimpses from the air":[683,885,0,21,"sea"],"Below the Seal":[1051,780,0,19,"warning"],
    "Lights overhead":[1289,723,0,15,"plain"],
  };
  const book=(v,key,name,note,rows,numbers=[1])=>{
    const visits=rows.map(([id,label,where,note,event,ref=0])=>({
      id:key+"/"+id,place:place(id),label,locator:where,note,refs:[ref],
      ...(event && {links:[{label:"Read the scene",hash:"#"+group+"-timeline?event="+event}]})
    }));
    return volume(v,[{name,note,major:true,refs:unique(visits.flatMap(x=>x.refs)),stops:visits.map(r=>r.place),visits}],numbers);
  };
  return {
    name:"The stop at Helleron",anchors,scene,passages,
    note:"Follow the two red flights to Capitas. Taki meant to make one. The other journeys belong to different books. Barrier Ridge lies north of the Lowlands. The Exalsee is a lake. Khanaphes stands by the Jamail to its east. The shores, river bend, city plans, aircraft and paths are imagined and show no distances. The framed cave has its own scale and no fixed position on the surface.",
    sources:unique([...novels.map(v=>source(v,v===6?5:1)),source(5,3),source(5,4),empireMap]),
    geography:{chart:"land",climate:"none",cartouche:[212,79],compass:[938,97]},
    land:{coast:[main,port],lakes:[exalsee],ridges,rivers:[jamail],deserts:[nem],roads,
      forests:[M.wood(grove.map(([x,y])=>[x,y+42]),[[192,256,70,16],[360,242,56,18]])]},
    places:{settlements,titles,regions:{
      "Barrier Ridge and camp":[18,15,758,337],"The flight from Myna":[785,19,598,283],
      "Taki’s record":[212,292,1130,339],"The Exalsee":[449,559,467,391],"Che’s cave":[917,677,481,269],
    }},
    books:[
      book(1,"escape","Stenwold Maker","Opening. The ram gets through at Myna. The route ends over the villages that supply the city.",[
        ["lookout","Waiting for the blast","Opening · third storey","Tisamon suspects Atryssa before the assault. The blast fails to come. Marius still allows a mistake or some unforeseen delay.","silence"],
        ["street","A shield escort","Opening · downstairs","Marius leads his soldiers through the street with Stenwold in the middle."],
        ["field","Wasps overhead","Opening · airfield","The defence buys Stenwold time to start an orthopter."],
        ["farms","A last message","Opening · appeal to Sarn","As the villages slip past, a soldier gives voice to Marius’s final thoughts."],
      ]),
      book(2,"orders","Thalric","Chapter one cuts from the audience at Capitas to Thalric’s orders at Asta. The Cloudfarer carries him west.",[
        ["asta","A sealed order","Chapter 1 · Cloudfarer","Thalric expects punishment. He gets a new mission and an air passage west."],
        ["gate","On foot","Chapter 1 · arrival","The narrative resumes with Thalric walking through an open gate."],
        ["city","Four agents","Chapter 1 · by the docks","Letters bring four agents to a sailors’ tavern. At court Alvdan has recognised advisers by voice alone.","voices"],
      ]),
      book(3,"volenti","Taki in the Volenti","Chapter one. The arrows show a turn past the crags and a return to the ships. Several passes for landing clearance follow.",[
        ["sea","Two ships grappled","Chapter 1 · first turn","Chased by a fixed-wing craft, Taki cannot yet tell if the Ruinous still resists.","hulls"],
        ["crags","Down to the waves","Chapter 1 · after the dive","She passes Nine Fingers and turns towards the pirate ship."],
        ["deck","An answer on deck","Chapter 1 · return and landing","Taki sees fighting. The pirates withdraw. On deck she asks about the hold. The captain confirms that the enslaved people remain below.","captain"],
      ]),
      book(4,"council","Stenwold at the College","Chapter one. From the infirmary to the war council, Stenwold finds it hard to count his allies.",[
        ["bed","At the door","Chapter 1 · infirmary","Tynisa refuses to come. Che holds Achaeos’s hand. Stenwold has yet to ask her.","bedside"],
        ["council","No pledge yet","Chapter 1 · Teornis","Teornis reports musters in Seldis and Everis, both absent from this walk.","musters"],
      ]),
      book(5,"mission","Che’s embassy","Chapter one approves the expedition. The later journey follows Doomscribe, who puts Thalric in a separate delegation.",[
        ["city","A vote in favour","Chapter 1 · Assembly","Drillen offers funding. Collegium votes to send the expedition. Che’s own answer is still open when Stenwold leaves her.","vote"],
        ["desert","Beyond the Nem","Doomscribe · the two delegations","Che and Thalric both reach Khanaphes. The review’s account of Che’s enthusiasm goes beyond her first reply.",null,1],
      ],[1,3]),
      book(6,"trade","The Tidenfree and escort","The community history of Tomasso places an inquiry at Kanateris before the offshore meeting with Teornis. The return divides two voyages.",[
        ["city","A trade proposed","Tomasso · The Sea Watch, offer","Tomasso offers help in return for a hearing on legitimate trade."],
        ["port","Trade under attack","Tomasso · Kanateris contacts","Tomasso’s contacts implicate the Aldanrael. The earlier argument over piracy cannot settle every disappearance."],
        ["home","Back in port","Tomasso · return","The crew returns to Collegium before Stenwold goes to meet Teornis."],
        ["raft","An escort divided","Tomasso · meeting with Teornis","Arkeuthys pulls Laszlo beneath the water. The meeting gives the shipboard inquiry a new urgency."],
      ],[5]),
      book(7,"ridge","Tynisa and Allanbridge","Barrier Ridge. The Windlass has flown over forest. Its next crossing still lies ahead.",[
        ["ship","A figure at the rail","Barrier Ridge · recollection aboard","The sight of Tisamon calms Tynisa. She knows how easily the image will vanish.","comfort"],
        ["hitch","Below the cliff","Barrier Ridge · the mooring","They descend to the settlement. Allanbridge offers a landing near Suon Ren for the following morning.","offer"],
      ]),
      book(8,"magni","Taki in the Magni","Chapter one. The first recorded single flight from Collegium to Helleron in a heavier-than-air craft falls short of Taki’s plan.",[
        ["city","One flight intended","Chapter 1 · flight plan","The goal is Capitas without landing. Taki remembers the loss of the Volenti in Solarno.","nonstop"],
        ["rewind","A winding engine","Chapter 1 · first landing","The controls grow sluggish. Taki pays to have the spring wound again. Her record ends here.","rewind"],
        ["roof","A roof in Capitas","Chapter 1 · exhibition","Taki hovers above a park but chooses a roof. She leaves the Magni there and flies down on her own wings.","roof"],
      ]),
      book(9,"guard","Amnon","Chapter one places a guard at the margin of the forest. The two Mantis holds orient him. He visits neither here.",[
        ["city","Diplomatic service","Chapter 1 · the journey up","Amnon travels with a Beetle diplomat from Collegium."],
        ["camp","Facing the forest","Chapter 1 · Sarnesh camp","The forest casts shadows that remind him of sunlit Khanaphes. He stays by the camp.","sun"],
      ]),
      book(10,"cave","Che and Maure","Chapter one. Both ends of this walk lie within the realm of the Worm.",[
        ["fire","An uncertain interval","Chapter 1 · the fire","The fire brings Che back to her companions. Without day or night she cannot say how long they have been here.","seal"],
        ["mouth","A false promise","Chapter 1 · looking up","Maure leads Che to the cave mouth. Messel names Cold Well across the chasm. The apparent stars overhead are lures.","lights"],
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
  const segments=[],eras=[],events=[],ticks=[],books=[];
  const guide=["Myna","Capitas","Exalsee","Council","Assembly","Harbour","Windlass","Magni","Forest","Cave"];
  let segment;
  for(const v of novels){
    if([1,5,8].includes(v)){
      const t0=events.length+.5, weight=(v===1?4:3)*3, t1=t0+weight;
      segment="part-"+v;
      segments.push({id:segment,t0,t1,weight,mode:"linear",breakAfter:v!==8});
      eras.push({id:segment,segment,t0,t1,label:({1:"The first war",5:"An uneasy peace",8:"War returns"})[v]});
    }
    const rows=scenes[v-1];
    ticks.push({segment,t:events.length+2,label:v+" · "+guide[v-1],major:true});
    const numbers=unique(rows.flatMap(r=>r.length>5?r.slice(5):[1]));
    for(const [id,track,name,loc,note,...nums] of rows){
      const t=events.length+1;
      events.push({id,track,t,segment,name,era:segment,readingOrder:t,date:"Book "+v,
        ...cite(v,loc,note,...nums),books:[title(v)],major:true,certainty:"canonical",
        kind:track==="answer"?"revelation":"milestone"});
    }
    books.push(volume(v,[{name:guide[v-1],note:rows.at(-1)[4],refs:numbers.map((_,i)=>i),stops:rows.map(r=>r[2])}],numbers));
  }
  const links=[
    ["blame","silence","Before the ram","divergence"],["silence","doubt","A mistake?","divergence"],["resistance","captain","One more question","convergence"],
    ["bedside","refusal","One refusal","divergence"],["invitation","vote","Two decisions","divergence"],
    ["piracy","cargo","An objection","divergence"],["images","comfort","A different effect","divergence"],
    ["nonstop","rewind","A forced stop","divergence"],["sun","drone","Back to camp","convergence"],
    ["esmail","lights","Another voice","convergence"],
  ].map(([from,to,label,kind])=>{
    const [a,b]=[from,to].map(id=>events.find(e=>e.id===id));
    return {from,to,label,kind,shortLabel:label,books:a.books,note:b.note,
      locator:a.locator+" · "+b.locator.split(" · ").at(-1),refs:unique([...a.refs,...b.refs])};
  });
  sources.push(faq);
  const chronology={
    basis:"Each number opens a novel. Within it the steps follow what a witness learns, from the accusation at Myna to the lights above Che. The breaks follow Tchaikovsky’s suggested pauses after books four and seven.",
    uncertainty:"Spacing counts selected moments in the telling. Alvdan’s eight years belong to his recollection alone. Che cannot even count the days she has spent below the Seal.",
    travel:"Taki’s view improves on her return over the ships in book three. Her stop at Helleron in book eight divides a different flight.",refs:sources.map((_,i)=>i),
  };
  return {
    name:"What reaches the witness?",sources,books,
    note:"Read across each numbered group, changing rows when the evidence changes. Tisamon makes his charge before the ram sounds. The silence that persuades Stenwold still leaves Marius room for doubt. A link invites a comparison within one episode.",
    geography:{chart:"timeline",archetype:"chronicle",cartouche:[700,40],calendar:"Novels in reading order",tracks,
      scale:{unit:"scene",xLeft:168,xRight:1342,breakGap:19,segments},axis:{ticks},events,links,eras,chronology,
      annotations:[
        {at:[244,358],width:146,title:"The shaking telescope",text:"Marius has said to listen. When Stenwold sees the gate bend he still has to wait for a sound. The ram strikes again. The powder stays silent. Book 1 · lookout."},
        {at:[367,185],width:227,title:"A crescent of advisers",text:"In Capitas everyone is meant to remain anonymous. Alvdan can place a speaker by a single word. Book 2 · audience."},
        {at:[566,368],width:200,title:"An invitation",text:"At the infirmary Che was never asked. When Stenwold finally does ask her for help it is with a different task. Books 4 and 5 · chapter one."},
        {at:[343,726],width:172,title:"Still aboard",text:"The struggle on deck is visible. The fate of the people below only comes out in conversation. Book 3 · landing."},
        {at:[1073,748],width:148,title:"Her own wings",text:"The Magni stops on the roof. Taki flies on without her machine. Book 8 · Capitas."},
        {at:[1217,249],width:131,title:"A way out?",text:"Che mistakes the lights overhead for stars. Book 10 · cave mouth."},
      ]},
    places:{regions:{"Books 1–4":[143,90,487,808],"Books 5–7":[625,90,372,808],"Books 8–10":[981,90,386,808]}},
  };
}
write(group+"-timeline",chronicle);

function households(){
  const {sources,cite}=register();
  const nodes=[],unions=[],edges=[];
  const houses=[
    {id:"throne",name:"The succession",color:"#933f2e"},
    {id:"parents",name:"Atryssa and Tisamon",color:"#446330"},
    {id:"college",name:"Maker household",color:"#795437"},
    {id:"sea",name:"The Bloodfly title",color:blue},
  ];
  function family(left,right,rows,gap,draw){
    const t=tree({left,right,rows,gap,couple:48});
    const add=(id,row,name,epithet,house,w,s,solid=false)=>
      t.person(id,row,name,epithet,{w,h:74,size:18,house,major:true,solid,...s});
    const link=(from,to,kind,label,s)=>t.link(from,to,kind,{label,pinLabel:true,note:s.locator+". "+s.note});
    draw(t,add,link);
    const layout=t.layout();
    assert.deepEqual(layout.crossings,[]);
    nodes.push(...layout.nodes); edges.push(...layout.edges); unions.push(...layout.unions);
  }
  const heirs=cite(2,"Chapter 1 · waking","Alvdan was the eldest son. Amid the executions and murders that secured his succession, he spared his youngest sister.");
  const sister=cite(4,"Tisamon · anniversary games","The community account identifies Seda as Alvdan’s sister and describes Uctebri’s plan to control her.",3);
  family(42,366,[256,494],24,(_,add,link)=>{
    add("emperor",0,"The late Emperor","Father of Alvdan","throne",210,
      cite(2,"Chapter 1 · waking","He died of illness eight years before the audience. His son still follows his custom of hearing advisers."));
    add("alvdan",1,"Alvdan II","Eldest son","throne",145,heirs);
    add("seda",1,"Seda","Sister","throne",145,sister,true);
    link("emperor","alvdan","parent","Son",heirs);
    link("emperor","seda","parent","Daughter",cite(2,"Chapter 1 · death warrant","Only two of the Emperor’s children survive the succession. The younger is eight when Alvdan spares her."));
  });
  const mother=cite(1,"Tisamon · eastern rescue","In the community account Atryssa goes into hiding while pregnant. Stenwold takes charge of her daughter. The opening accusation at Myna predates these disclosures.",3);
  const care=cite(4,"Chapter 1 · the infirmary door","Stenwold calls Tynisa his ward and Cheerwell his niece. Tynisa fears the hurt she has done to her foster-sister.");
  const father=cite(7,"Barrier Ridge · memories of Capitas","Tynisa saw her father die. She brought home two matching brooches, one his, one hers.");
  family(390,1042,[256,494],46,(t,add,link)=>{
    add("atryssa",0,"Atryssa","Spider mother","parents",167,mother);
    add("tisamon",0,"Tisamon","Mantis father","parents",167,father);
    add("stenwold",0,"Stenwold Maker","Uncle and guardian","college",206,care);
    add("tynisa",1,"Tynisa","Keeps both brooches","parents",200,
      cite(7,"Barrier Ridge · aboard the Windlass","She can bear to stand beside her father’s remembered figure even as the images of Achaeos and Salma make her suffer."),true);
    add("che",1,"Cheerwell Maker","Che","college",181,
      cite(5,"Chapter 1 · Stenwold’s visit","Che addresses her uncle as she hears his offer to make her Collegium’s ambassador."));
    t.marry("atryssa","tisamon",["tynisa"],{kind:"liaison",note:mother.locator+". "+mother.note});
    link("stenwold","tynisa","foster","Ward",care);
    link("stenwold","che","kin","Niece",care);
    link("tynisa","che","bond","Foster-sisters",care);
  });
  const succession=cite(6,"Tomasso · before sailing","The community history traces the Bloodfly name to Tomasso’s great-grandfather. His father’s death makes Tomasso the fourth Bloodfly.",5);
  family(1070,1350,[256,494],25,(_,add,link)=>{
    add("father",0,"Tomasso’s father","Holds the title","sea",211,succession);
    add("tomasso",1,"Tomasso","Fourth Bloodfly","sea",200,succession,true);
    link("father","tomasso","parent","His son",succession);
  });

  const text=(x,y,text,size,italic=false)=>({at:[x,y],text,size,italic});
  const ink=(pts,fill,weight=1.6)=>({path:"M"+round(pts).map(p=>p.join(" ")).join(" L")+(fill?" Z":""),stroke:"pen",weight,...(fill&&{fill})});
  const pin=(x,y)=>[
    ink(K.ring(x,y,43,43,36),"trim"),ink(K.ring(x,y,35,35,36),"card"),
    ink([[x-19,y+18],[x-7,y-20],[x+21,y-12],[x+11,y+16],[x-5,y+5]],"trim"),
    ink([[x-38,y+35],[x+38,y-35]],null,2.5),
  ];
  const vignettes=[
    {name:"A sister spared",...cite(2,"Chapter 1 · waking and Maxin’s proposal","Alvdan spares his sister. Eight years later he agrees to consider an adviser’s plan to place her in a secular order."),marks:[
      text(199,140,"A succession",27),text(199,177,"Eight years earlier",21,true),
      ink([[59,596],[347,596]],null),text(200,647,"A warrant unsigned",24),
      text(200,693,"Alvdan’s sister lives.",21,true),
      text(200,743,"Now Maxin proposes",20),text(200,771,"a life of contemplation.",20),
      text(200,822,"The Emperor waits.",21,true),
    ]},
    {name:"Tynisa’s two homes",...care,marks:[
      text(710,137,"Who raised Tynisa?",34),text(710,177,"The child of the woman accused at Myna",22,true),
      ink([[401,595],[1024,595]],null),
    ]},
    {name:"What Tynisa brings home",...father,marks:[
      ...pin(634,676),...pin(770,676),
      text(702,771,"Two gold brooches",30),
      text(702,815,"One was hers. One was her father’s.",23,true),
      text(702,864,"Stenwold waits for her when she lands.",22),
    ]},
    {name:"An inherited name",...cite(6,"Tomasso · inheritance and offer to Stenwold","In the community account the fourth Bloodfly wants a hearing on legitimate trade.",5),marks:[
      text(1208,140,"A title at sea",27),text(1208,177,"Before the voyage",21,true),
      ink([[1074,596],[1341,596]],null),
      text(1208,647,"The first Bloodfly",24),text(1208,691,"was Tomasso’s",21,true),text(1208,719,"great-grandfather.",21,true),
      ...K.times(3,i=>ink(wave(1098,775+10*i,219),null,1.4)),
      text(1208,844,"Tomasso seeks trade.",21),
    ]},
  ];
  return {
    name:"The daughter and the ward",sources,
    note:"At Myna Tisamon accuses Atryssa. Years later their daughter returns to the man who raised her. The broken lines distinguish care and kinship from descent. Read the other two successions independently. The brooch designs are imagined. The community histories supply the mother’s name, Seda’s identity and the Bloodfly inheritance.",
    geography:{chart:"genealogy",cartouche:[700,55],houses,nodes,unions,edges,vignettes},
    books:novels.map(v=>volume(v,[],({1:[1,3],4:[1,3],6:[5]})[v])),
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
    "The publisher counts the introduction first. Tchaikovsky links this story to Ironclads, the earlier account of Varmen’s soldiers.",[3,2],35);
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
    "Varmen is the only fighter still standing. He calls the battle Malkan’s Stand and warns of a return. He already knows he will have no part in it.");
  return {
    title:title(v),name:"Between two cities",sources,
    note:"In The Last Ironclad, Tasky gives his patrons a battle in miniature. The red helm marks Varmen’s charge. The arrows follow the Ants as they fall back towards their own people. The shields show which Ants can share thoughts at the break. Their number, decoration and positions are illustrative. Varmen wonders whether Tasky chose the mix of cities to prolong the fight.",
    geography:{chart:"diagram",archetype:"board",cartouche:[236,103],spec},
    books:[volume(v,[],[1,2,3])],
  };
}
write(group+"-ironclad",ironclad);

function limnia(){
  const v=13, {sources,spec,text,rule,shape,card}=paper();
  const scene=(id,x,y,w,name,tint,page,note,size=30,edge="plain")=>
    card(v,id,x,y,w,name,undefined,tint,"Cities of Silver · "+page,note,[1],size,edge);
  const caption=(x,y,s,tint="ink")=>text(x,y,s,22,tint,"caption");
  card(v,"fosse",694,78,445,"Cities of Silver","Fosse’s account · First novella","blue",
    "Novella contents and author’s note, 6 July 2011",
    "Tchaikovsky imagines this tale as a cheap adventure book sold in Collegium. He cautions readers about taking Fosse at her word.",[2,3],35);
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
  scene("refuge",1137,812,388,"A silk refuge","blue","p. 28 · the water weed",
    "Fosse mistakes a small bubble for Scolaris in the distance. Tarn says a water spider spun the refuge, and that the builders of Scolaris copied the spiders.");
  caption(1137,859,"Fosse mistakes it for a city.","blue");
  caption(1137,893,"A water spider spun it.","blue");
  return {
    title:title(v),name:"Air beneath the lake",sources,
    note:"Fosse recognises the same arrangement twice in Cities of Silver. Look at the opening below the seats, then at the break below the suspended chambers of Scolaris. The drawings compare shapes at different scales. The heights of the water and the arrangement of the rooms are illustrative.",
    geography:{chart:"diagram",archetype:"board",cartouche:[236,103],spec},books:[volume(v,[],[1,2,3])],
  };
}
write(group+"-limnia",limnia);

function oldBlood(){
  const v=14, {sources,spec,text,rule,shape,card}=paper();
  const scene=(id,x,y,w,name,tint,loc,note,size=29,edge="plain")=>
    card(v,id,x,y,w,name,undefined,tint,"Old Blood · Kindle sample · "+loc,note,[1],size,edge);
  const caption=(x,y,s,tint="ink")=>text(x,y,s,22,tint,"caption");
  card(v,"opening",694,74,404,"Old Blood","Adrian Tchaikovsky · Kindle sample","red",
    "Kindle sample · locs. 26 and 59, credits and opening",
    "Adrian Tchaikovsky opens this anthology with Old Blood. Its title story, The Scent of Tears, follows under Keris McDonald’s name.",[1,2],36);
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
    geography:{chart:"diagram",archetype:"board",cartouche:[236,103],spec},books:[volume(v,[],[1,2])],
  };
}
write(group+"-old-blood",oldBlood);
