// node tools/generators/pedro-paramo.js [data/pedro-paramo[-testimony]]
// Pages count from the first page of the CEIA copy. Grove prints the opening only.
const fs = require("node:fs");
const path = require("node:path");
const K = require("../kit/shapes");
const F = require("../kit/figures");
const { writeSheet, writeJSON, weigh } = require("../kit/write");

const group = "pedro-paramo";
const title = "Pedro Páramo";
const sources = require("../../data/plates/travel.json")[group].sources.map(([, url]) => url);
const common = { companion: group, title, author: "Juan Rulfo", category: "Literary & historical", sources, preview: [0, 0, 1400, 960] };
const cite = (pages, opening = false) => ({
  locator: "CEIA · " + pages + (opening ? " · Weatherford, opening" : ""),
  refs: opening ? [0, 1] : [0],
});
const limits = "Pages follow the Spanish CEIA copy. Weatherford’s translation supplies a second reading of the descent only. The guide’s claim of kinship reaches Dorotea through Juan. Whether the guide is Abundio Martínez remains open.";

const ochre = "#c67539", red = "#973f30", indigo = "#325061", sand = "#ead1a1", clay = "#aa7555";
const fill = (pts, tint, kind = "interior") => K.shape(pts, kind, tint);
const rect = (x, y, w, h, tint, kind) => fill(K.box(x, y, w, h), tint, kind);
const band = (pts, w, tint, end = w) => fill(K.ribbon(pts, w, end), tint);
const floor = 471;
const road = K.smooth([[0, 261], [107, 264], [251, 312], [349, 330], [498, 400], [621, 463], [720, floor], [1400, floor]], 15);
const surface = x => x < 720 ? Math.round(K.heightAt(road, x)) : floor;

// The two descriptions overlap in the haze. The silhouettes stand for the
// hills the guide points out. No boundary of the Media Luna is drawn.
function skyline() {
  const far = [[0,239],[136,213],[262,231],[356,273],[470,254],[555,275],[672,226],
    [762,241],[880,191],[1008,224],[1108,208],[1180,239],[1306,193],[1400,213]];
  const near = [[0,273],[190,268],[304,306],[398,293],[538,345],[627,289],[698,276],
    [750,288],[849,254],[961,301],[1064,266],[1254,293],[1327,265],[1400,264]];
  const hills = [far, near].map((points, i) => {
    const rim = K.rough(points, { closed: false, seed: 41+i, amp: 8 });
    return [K.ground(rim, floor, { tint: i ? "#b08c75" : "#d9ad77", hatch: null, kind: "interior" }),
      rim.slice(1, -1).map(([x, y], j) =>
        band([[x,y],[x-7,y+10],[x-12-j%11,y+18+j%12]], 3, i ? clay : ochre, .4))];
  });
  const crows = [[426,192,1.8],[468,143,2.1],[533,175,2.4],[585,139,1.6],[618,88,1.5],
    [670,123,1.9],[704,83,1.1],[739,59,1.6],[792,83,1.1],[818,43,.8]];
  return [
    rect(0, 0, 1400, floor, "#f4dfae"),
    K.times(5,i=>band([[34+i*15,161+i*9],[182+i,161+i*9],[329,161+i*9]],1,sand,2)),
    fill(K.ring(299,249,108,108,56), "#e7ac56"),
    fill(K.ring(299,249,89,89,56), "#e58a3d", "glass"),
    crows.map(([x,y,scale],i) => F.bird(x, y, { scale, turn: i%2 ? -16 : 8 })),
    hills, K.skyline(580, floor, 820, { tint: "#ac765a", low: 95, high: 144, depth: 0, step: [30,68] }),
  ];
}

// Long ears, short mane and thin tail distinguish the burros ahead of the men.
function burro(x, tint, stride) {
  const hoof = (a, dir) => band([[a,-33],[a+dir*4,-18],[a+dir*9,-2],[a+dir*13,0]], 6, tint, 3);
  const animal = K.group(hoof(-14,stride), hoof(13,-stride), hoof(14,stride), hoof(-13,-stride),
    band([[-16,-39],[-25,-34],[-26,-20],[-32,-14]], 2, tint, 3),
    fill(K.smooth([[-20,-36],[-15,-43],[8,-42],[18,-51],[22,-53],[28,-52],[35,-45],
      [32,-40],[23,-43],[17,-32],[9,-25],[-14,-25]], 5, true), tint, "metal"),
    [-1,1].map(s => fill([[21,-50],[18+s*5,-60],[18+s*7,-67],[23,-59],[24,-51]], tint, "metal")),
    fill(K.ring(26,-48,1.4), sand), band([[4,-41],[3,-26]], 2, sand));
  return K.place(animal,x,surface(x)-5,{turn:25,scale:1.25});
}

function village() {
  const wall = (x, w, h, tint) => K.wall(x, floor-h, w, h, { tint, stuff: "plain" });
  const plaster = "#e4bb80", shadow = "#613e37";
  const lodging = [
    // An arch beside the house marks the sound of the river (pp. 5–6).
    K.water(619,451,82,18,{tint:"#66909a"}),
    K.arcade(617,421,86,42,1,{tint:plaster,open:"#7c9390"}),
    rect(615,413,90,9,clay,"roof"),
    K.times(3,i=>K.line([[640,449+i*4],[652,451+i*4],[664,450+i*4],[676,451+i*4]],.8,"rail")),
    wall(706, 165, 128, plaster), K.roof(706, floor-128, 165, 33, {style:"hip", tint:red}),
    K.door(724,floor-82,44,82,{style:"flat",open:true}),
    rect(789,floor-101,71,101,shadow,"cutaway"),
    F.candle(828,floor-4,{scale:4.6}),
    rect(766,floor-83,7,83,ochre), rect(711,floor-12,12,12,clay),
  ];
  const street = [wall(877,104,101,"#be895d"),
    K.times(3,i=>K.window(888+i*31,399,20,36,{style:"flat",tint:shadow})),
    K.times(8,i=>band([[904+i*5,floor],[900+i*6,459-i%2*4],[896+i*7,451-i%3*5]],5,"#647059",.5))];
  const shelter = [
    wall(994,172,111,"#d4a167"), rect(1002,369,155,102,shadow,"cutaway"),
    rect(994,338,8,31,clay), K.roof(1076,360,90,28,{style:"lean",tint:red}),
    band([[1001,359],[1050,429],[1051,465]],6,clay),
    K.times(6,i=>K.place(rect(-13,-4,24,7,red,"roof"),1015+i*10,462-i*4,{turn:(i%3-1)*28})),
    F.bed(1121,floor-3,{scale:3,w:21,blanket:indigo}),
  ];
  const square = [
    K.arcade(1189,floor-109,211,109,3,{tint:plaster,open:shadow}),
    rect(1183,floor-115,217,9,red,"roof"),
    K.times(4,i=>rect(1189+i*69,floor-64,15,6,clay)),
    K.times(4,i=>K.line(K.arc(1294,416,14+i*8,17+i*8,-80,88,12),1.4,"cable")),
  ];
  return [lodging, street, shelter, square];
}

// A second, enlarged section of the earth. The ovals echo the disk in
// the sky. The embrace follows Dorotea’s description on CEIA p. 56.
function burial() {
  const rnd = K.dice(56);
  const strata = K.smooth([[0,434],[181,454],[422,531],[519,533],[682,533],[881,534],[947,547],[1225,564],[1400,540]],28);
  const oval = (rx,ry,tint,kind) => fill(K.ring(700,738,rx,ry,70),tint,kind);
  const skin = "#bf8657", hair = "#4b372d";
  // The two heads face one another. Shape the arms to fit the smaller
  // figure instead of superimposing two standing figures turned sideways.
  const portrait = (x,y,flip,bun) => K.place(K.group(
    fill([[12,-9],[48,-10],[47,8],[10,9]],skin),
    fill([[-21,-6],[-12,-18],[7,-19],[20,-7],[21,11],[16,17],[8,16],[5,21],[1,18],[-5,18],[-19,11]],skin),
    fill([[-19,12],[-26,4],[-24,-11],[-13,-21],[3,-23],[15,-17],[15,-10],[0,-8],[-7,-4],[-5,3]],hair,"roof"),
    bun && fill(K.ring(-21,-15,11,11),hair,"roof"),
    K.line([[-1,9],[3,11],[7,10]],1.5)
  ),x,y,flip ? {flip:true,turn:180} : {});
  const cloth = (pts,tint,kind) => fill(K.smooth(pts,8,true),tint,kind);
  const figures = [
    band([[710,715],[799,700],[875,717]],35,"#293746",16),
    band([[710,717],[796,719],[878,726]],32,"#364851",17),
    [710,722].map((y,i)=>fill([[866,y-4],[880,y-2],[885,y+21],[878,y+21],[868,y+8]],"#42362f","metal")),
    portrait(561,715,false,false),
    cloth([[594,702],[621,688],[657,685],[717,692],[746,728],[676,746],[604,738]],indigo,"metal"),
    band([[613,718],[600,775],[637,791]],22,indigo,17),
    fill(K.ring(640,790,11,8),skin),
    portrait(613,760,true,true),
    band([[852,763],[882,765],[887,778]],14,skin,8),
    cloth([[644,747],[709,740],[760,749],[852,746],[864,777],[824,791],[718,796],[646,779]],red,"roof"),
    K.times(3,i=>K.line([[738,760+i*7],[792,756+i*10],[841,756+i*12]],.9,"deck",1.5)),
    band([[659,776],[716,784],[754,765]],15,"#a24939",10),
    fill(K.ring(754,765,9,6),skin),
    band([[618,703],[674,716],[697,769]],20,indigo,14),
    fill(K.ring(699,772,8,10),skin),
  ];
  return [
    K.ground(road,960,{tint:"#bf8c59",hatch:null}),
    K.strata(road,960,[46,59],{tints:["#e8b576","#af7750"],wobble:2}),
    K.strata(strata,960,[0,10,55],{tints:["#976249","#ba845d","#795443"]}),
    K.strata(K.smooth([[0,834],[340,868],[633,825],[964,823],[1215,872],[1400,857]],30),960,[0,38],{tints:["#62433b","#523a35"]}),
    K.times(95, i=>{
      const x = rnd(18,1380), y = rnd(600,948);
      if (Math.abs(x-700)<342 || (y>650 && y<824)) return;
      return fill(K.ring(x,y,rnd(2,11),rnd(2,6),6),i%3 ? clay : sand);
    }),
    K.times(7, i=>oval(353-i*15,151-i*7,["#614842","#895d46","#b27b52"][i%3])),
    oval(254,103,"#e6b875","cutaway"), oval(235,92,"#edce93","cutaway"),
    figures,
    [-1,1].map(s=>K.times(4,i=>K.line(K.arc(700,738,373+i*11,179+i*7,s<0?155:-25,s<0?205:25,14),2,"rail"))),
  ];
}

function elevation() {
  const anchors = {
    meeting: [97, surface(97)+10], kin: [301,surface(301)+10], town: [618,surface(618)+10],
    lodging: [746,floor+10], echoes: [927,floor+10], shelter: [1097,floor+10],
    plaza: [1264,floor+10], grave: [700,848],
  };
  const scene = K.group(skyline(),burial(),village(),
    K.hachures(road.map(([x,y])=>[x,y+48]),{length:7,weight:.7}),
    F.person(270,surface(270),{scale:7,pose:"walk",tint:indigo,skin:"#c69365"}),
    F.person(312,surface(312),{scale:7,pose:"walk",tint:red,skin:"#ae714a",hat:"brim"}),
    burro(422,"#735b47",-1),burro(516,"#57473d",1));
  const heading = (x,y,size) => ({at:[x,y],size,kind:"chamber"});
  const stops = [
    ["meeting","Los Encuentros","The crossing","pp. 1–3",
      "Juan has already begun describing the descent when he remembers meeting the muleteer at the crossing. He waits there before he follows the man downhill."],
    ["kin","Descent to Comala","A father in common","pp. 2–3",
      "The muleteer slows. Their shoulders nearly touch when he tells Juan that Pedro is his father too. Only then do the crows call overhead.", "kinship",true],
    ["town","Comala","A name half heard","pp. 4–7",
      "The guide names a roadrunner when Juan means the empty town. He says Pedro died years ago. As they part, Juan catches the name Abundio but misses the surname.", "first-name"],
    ["lodging","Eduviges’s house","The man she knew","pp. 6–8, 13, 28–29",
      "Juan follows the sound of the river to the house by the bridge. Eduviges remembers an Abundio who went deaf and whom she believes dead. Juan says his guide could hear. A cry later fills his room.", "doubt"],
    ["echoes","Street of echoes","A town that answers","pp. 28–29, 36–41",
      "Damiana suggests a trapped echo from Aldrete’s hanging. When they cross Comala, she describes sounds that outlive their makers. Juan goes on hearing voices he cannot place."],
    ["shelter","Donis’s house","Under half a roof","pp. 42–43, 46–47, 53–54",
      "Donis and his sister take Juan in. The roads she names offer possible departures. Juan says that when he goes outside, he is looking for air."],
    ["plaza","Plaza","A crowd out of sight","pp. 54–55",
      "Dorotea remembers finding Juan here in the morning with Donis. Juan then remembers the pillar and the noise of a market in an empty square. He hears a plea for prayers.", "found"],
    ["grave","Shared grave","Dorotea hears Juan","pp. 54–56",
      "Dorotea questions suffocation. Juan blames the murmurs and reminds her he began by telling her why he came. She died after Juan and says she fits in the hollow of his arms.", "retelling"],
  ];
  const visits = stops.map(([key,place,label,pages,note,item,opening])=>({
    id:"juan/"+key, place, label, note, ...cite(pages,opening),
    ...(item && { links:[{label:"Follow the voices", hash:"#pedro-paramo-testimony?item="+item}] }),
  }));
  const settlements = Object.fromEntries(stops.map(([key,name])=>[
    name, {at:anchors[key],offset:[0,key==="grave"?66:24],major:["kin","town","grave"].includes(key)},
  ]));
  const passages = stops.slice(1).map(([key,to],i)=>{
    const from = visits[i].place;
    const pair = {from,to,directed:true};
    if (key==="grave") return {...pair,break:"CEIA · pp. 54–56. Dorotea recalls finding Juan and helping to bury him. She joins him later. The route to the grave goes untold."};
    if (key==="echoes") return {...pair,break:"CEIA · pp. 29–36. Fulgor’s dealings with Pedro interrupt the scene. Juan and Damiana are already crossing town when their talk resumes."};
    const left=anchors[stops[i][0]][0], right=anchors[key][0];
    const via=K.times(4,j=>{
      const x=Math.round(left+(right-left)*(j+1)/5);
      return [x,surface(x)+10];
    });
    return {...pair,mode:"land",via};
  });
  return {
    ...common, id:group, name:"Two listeners in Comala", anchors, scene, passages,
    note:"Above ground Juan walks beside the muleteer. Below, Dorotea hears Juan tell the story. The cutaway brings the descent, the town and the burial together at different scales. The grave is enlarged. Its position, the skyline, clothing and building outlines are illustrative. CEIA pp. 1–8, 13, 28–29, 36–43, 53–56.",
    geography:{chart:"elevation",allEstimated:true,horizon:floor,cartouche:[1070,87],scale:{label:"Comala · schematic section"},
      levels:{label:"Two conversations",description:"The descent and the telling belong to different moments.",
        levels:[
          {level:1,code:"I",name:"On the road",canonical:true,xLeft:172,xRight:626,yTop:150,yBottom:414,summary:"CEIA · p. 3"},
          {level:0,code:"II",name:"Below ground",canonical:true,xLeft:416,xRight:961,yTop:637,yBottom:843,summary:"CEIA · pp. 54–56"},
        ]}},
    places:{settlements,titles:{
      "Juan hears the muleteer":heading(297,71,30),
      "Pedro is his father too":heading(297,112,21),
      "Dorotea hears Juan":heading(700,571,30),
      "Dorotea objects":heading(164,702,23),
      "Far from Donis’s house":heading(164,742,17),
      "She helped carry him":heading(164,772,17),
      "Juan answers":heading(1236,702,23),
      "He heard a crowd":heading(1236,742,17),
      "He blames the murmurs":heading(1236,772,17),
    },details:{
      "Crows after the claim":{at:[584,137],minZoom:1.7,offset:[0,-25]},
      "The guide slows down":{at:[311,213],minZoom:1.6,offset:[0,-28]},
      "The sound of the river":{at:[651,447],minZoom:2.5,offset:[0,-49]},
      "Grass in the doorways":{at:[922,463],minZoom:2.5,offset:[0,-20]},
      "The empty room":{at:[826,385],minZoom:2,offset:[0,-20]},
      "Half the roof has fallen":{at:[1032,354],minZoom:2,offset:[0,-37]},
      "A sound like market day":{at:[1290,363],minZoom:2,offset:[0,-29]},
    },regions:{"The two walkers":[29,32,585,402],"In Comala":[586,263,796,302],"The telling":[312,539,775,406]}},
    books:[{title,sources,limits,routes:[{name:"Juan Preciado",major:true,refs:[0,1],stops:visits.map(v=>v.place),visits,
      note:"CEIA pp. 1–8, 13, 28–29, 36–43, 53–56. The path follows Juan’s steps as he remembers them. His last stop is where he tells the story."}]}],
  };
}

// Each track is a particular utterance. Derive Juan’s telling from the road
// without transferring its listener to the earlier scene.
function testimony() {
  const propositions = [
    {id:"father",key:"kinship",label:"One father?",summary:"The muleteer’s claim reaches Juan on the road. Dorotea hears Juan’s account below ground. CEIA pp. 3, 54–56.",...cite("pp. 3, 54–56")},
    {id:"identity",key:"name",label:"One Abundio?",summary:"Juan catches a first name. The reader learns the surname Martínez at the shop. CEIA pp. 6–7, 13, 110.",...cite("pp. 6–7, 13, 110")},
    {id:"cause",key:"death",label:"What killed Juan?",summary:"Dorotea reminds Juan where she found him. He revises his account of the last moments of his life. CEIA pp. 53–55.",...cite("pp. 53–55")},
  ];
  const carriers = [
    {id:"road",label:"The muleteer speaks",medium:"Road to Comala",contentKey:"kinship",color:indigo,...cite("pp. 2–3",true),
      note:"The guide slows down until Juan draws level. He claims Pedro as his father too. The crows call as soon as he says it."},
    {id:"grave",label:"Juan tells the story",medium:"The shared grave",contentKey:"kinship",derivedFrom:"road",color:red,...cite("pp. 1, 3, 54–56"),
      note:"Dorotea asks what brought him here. Juan reminds her that he began with his search for his father. The answer takes her all the way back to the opening."},
    {id:"parting",label:"Abundio",medium:"Parting in Comala",contentKey:"name",...cite("pp. 6–7"),
      note:"Juan can still make out a first name as the muleteer goes on. The surname escapes him."},
    {id:"told",label:"Juan names his guide",medium:"House by the bridge",contentKey:"name",derivedFrom:"parting",...cite("p. 13"),
      note:"Eduviges hears the first name from Juan when he explains how he came to her house."},
    {id:"memory",label:"Eduviges objects",medium:"House by the bridge",contentKey:"name",...cite("p. 13"),
      note:"The man she remembers went deaf. When Juan says the guide could hear, Eduviges decides he must be someone else."},
    {id:"square",label:"The empty plaza",medium:"Two accounts below",contentKey:"death",...cite("pp. 54–55"),
      note:"Dorotea and Donis could carry and bury Juan. Where did they find the strength if there was no air? Juan recalls the murmurs."},
    {id:"door",label:"Abundio Martínez",medium:"Shop and estate gate",contentKey:"name",...cite("pp. 110–115"),
      note:"The customer at the shop asks for burial money at Pedro’s door. He hears Damiana crying out but cannot tell what she says. Pedro falls after the men lead Martínez away."},
  ];
  const witnesses = [
    {id:"juan",name:"Juan Preciado",...cite("pp. 1–7, 54–55"),note:"The son who goes to find Pedro becomes the teller of the journey. CEIA pp. 1–7, 54–55."},
    {id:"eduviges",name:"Eduviges Dyada",...cite("p. 13"),note:"Juan tells her the name Abundio. She recalls a deaf man who used to send travellers to her house. CEIA p. 13."},
    {id:"dorotea",name:"Dorotea",...cite("pp. 54–56"),note:"She helped bury Juan before she died. She hears about his journey from inside the grave they share. CEIA pp. 54–56."},
    {id:"martinez",name:"Abundio Martínez",...cite("pp. 110–113"),note:"Inés raises her voice at the shop because Martínez is deaf. At Pedro’s door, a cry reaches him without its meaning. CEIA pp. 110–113."},
  ];
  const rows = [
    ["kinship","Juan Preciado","road","hear","p. 3","A shared father","The muleteer tells Juan that Pedro is his father too."],
    ["first-name","Juan Preciado","parting","hear","pp. 6–7","The surname fades","Juan catches only the first name, Abundio."],
    ["recommendation","Eduviges Dyada","told","hear","p. 13","The guide’s name","Juan tells Eduviges that a muleteer named Abundio sent him to her."],
    ["doubt","Eduviges Dyada","memory","report","p. 13","Eduviges doubts it","Eduviges thinks the Abundio she knew must be dead. Juan’s guide could hear."],
    ["retelling","Dorotea","grave","hear","pp. 54–56","A listener underground","Dorotea hears Juan’s story in their grave. She asks if he really died for lack of air."],
    ["found","Dorotea","square","report","pp. 54–55","The body in the plaza","Dorotea tells Juan she found him far from the house and helped Donis carry him."],
    ["murmurs","Dorotea","square","hear","pp. 54–55","Juan changes his story","Juan blames the murmurs. He reminds her that he began by telling her about his father."],
    ["appeal","Abundio Martínez","door","report","pp. 110–112","Money for a burial","Abundio Martínez tells Inés that Refugio has died. At Pedro’s door he asks for help burying her."],
    ["cry","Abundio Martínez","door","hear","p. 113","The sound gets through","Martínez hears Damiana’s cries without understanding the words."],
  ];
  // Do not let the generic renderer classify a disputed recollection as a forgery.
  const actions = rows.map(([id,actor,carrier,kind,pages,,claim],i)=>({
    id,order:i+1,actor,carrier,kind,claim,...cite(pages,id==="kinship"),
    evidence:id==="doubt"?"disputed":"primary",transmission:id==="doubt"?"hearsay":"direct",
  }));
  const attributions = [
    {id:"listener",label:"Who hears whom?",carrier:"grave",speaker:"Juan",status:"attested",...cite("pp. 3, 54–56"),
      note:"Juan hears the guide. Dorotea hears Juan in their grave. She was never on that road with them."},
    {id:"joined",label:"If the men are one",carrier:"door",speaker:"The guide",status:"disputed",...cite("pp. 3, 7, 13, 110"),
      note:"Only if the guide is Martínez does his claim make Martínez a possible half-brother to Juan."},
    {id:"apart",label:"If they are two",carrier:"memory",speaker:"Eduviges",status:"inferred",...cite("pp. 7, 13, 110"),
      note:"The shared name leaves the visitor’s father unknown. Eduviges remembers a man who lost his hearing."},
    {id:"air",label:"Enough air to carry him",carrier:"square",speaker:"Dorotea",status:"attested",...cite("pp. 54–55"),
      note:"Dorotea questions suffocation. Juan remembers the sound of a crowd in an empty plaza."},
  ];
  const dynamic = {
    defaultMode:"all",clickAction:"trace",
    modes:[{id:"all",label:"All accounts"},{id:"firsthand-only",label:"Firsthand"},{id:"disputed-highlight",label:"Doubts"}],
    lenses:[{id:"all",label:"All voices"},...witnesses.map(w=>({id:w.id,label:w.name,group:"People"})),
      ...carriers.map(c=>({id:c.id,label:c.label,group:"Voices"}))],
    scrubber:{kind:"stage",label:"Order of telling",min:0,max:actions.length-1,step:1,playable:true,nullable:true,nullLabel:"All the voices",
      stops:actions.map(({id},value)=>({id,value,label:rows[value][5],detail:rows[value][4]}))},
    presets:[
      {id:"two-listeners",label:"Two listeners",lens:"road",note:"Follow the roadside claim into Juan’s account. Only Juan hears the guide speak."},
      {id:"one-man",label:"One Abundio?",focusId:"joined",note:"Try giving the guide the final visitor’s surname. The claim of kinship would then extend to Martínez."},
      {id:"two-men",label:"Two Abundios?",focusId:"apart",note:"Keep the men apart. The claim belongs to the muleteer alone."},
      {id:"correction",label:"Back to the plaza",focusId:"found",step:5,note:"Dorotea places the body far from the house. Listen for the change in Juan’s explanation."},
    ],
  };
  return {
    ...common,id:group+"-testimony",name:"Who heard the muleteer?",
    note:"Read left to right in order of disclosure. Select the muleteer’s voice to follow the second telling underground. At the house Juan repeats the name for Eduviges. Compare the two readings of Abundio separately from Dorotea’s correction.",
    geography:{chart:"diagram",archetype:"testimony",kicker:"Pedro Páramo · Voices in Comala",
      edition:"Juan Rulfo · Biblioteca Estudiantil CEIA",subtitle:"Juan listens above, Dorotea below",
      spec:{work:title,title:"Who heard the muleteer?",propositions,carriers,witnesses,actions,attributions,
        colophon:"Juan hears a claim of kinship. Dorotea hears him tell it. The guide’s surname never reaches Juan."},
      dynamic},
    places:{},books:[{title,sources,limits,routes:[]}],
  };
}

function save(dir, sheet) {
  const { spec } = writeSheet(dir,sheet);
  if (sheet.anchors) {
    // Keep numerical points for kit checks, then share the anchors in the source files.
    const map = JSON.parse(fs.readFileSync(spec,"utf8"));
    const geo = JSON.parse(fs.readFileSync(path.join(dir,map.geography),"utf8"));
    writeJSON(path.join(dir,"levels.json"),geo.levels);
    delete geo.levels;
    writeJSON(path.join(dir,map.geography),geo);
    writeJSON(spec,{...map,levels:"levels.json",anchors:sheet.anchors});
    const keys = new Map(Object.entries(sheet.anchors).map(([k,v])=>[v,k]));
    writeJSON(path.join(dir,map.places),JSON.parse(JSON.stringify(sheet.places,(_,v)=>keys.get(v)??v)));
  }
  const { bytes, limit } = weigh(spec);
  if (bytes >= limit) throw Error("Oversize plate "+sheet.id);
  console.log(sheet.id,bytes,"/",limit);
}

if (require.main === module) {
  const dir = process.argv[2];
  for (const sheet of [elevation(),testimony()]) {
    if (!dir || path.basename(dir) === sheet.id) save(dir || path.join("data",sheet.id),sheet);
  }
}
