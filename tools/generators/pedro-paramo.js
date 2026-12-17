// node tools/generators/pedro-paramo.js [data/pedro-paramo[-testimony]]
// Pages count from the first page of the CEIA copy. Grove prints the opening only.
const fs = require("node:fs");
const path = require("node:path");
const K = require("../kit/shapes");
const F = require("../kit/figures");
const { writeSheet, writeJSON, weigh } = require("../kit/write");

const group = "pedro-paramo";
const title = "Pedro Páramo";
// The CEIA transcription is the page witness. The other texts check only
// the scenes named here. The 1954 publications predate the novel.
const sources = [
  "Juan Rulfo, Pedro Páramo (1955); checked against an unofficial Spanish transcription, Biblioteca Estudiantil CEIA, pp. 1–115",
  "https://groveatlantic.com/book/pedro-paramo/",
  "https://www.tallerdenovela.com/primera-entrega-de-pedro-paramo-en-1954/",
  "https://www.revistadelauniversidad.mx/articles/8b61ef46-e938-4fe7-9d9d-3e6f5c1f4665/fragmento-de-la-novela-los-murmullos",
  "https://centroderecursos.alboan.org/ebooks/0000/0087/UD_con_los_cinco_sentidos.pdf#page=154",
];
// The drawing kit takes a URL list. Geography and books retain the complete
// bibliography, with the unlinked Spanish reading copy in position zero.
const common = { companion: group, title, author: "Juan Rulfo", category: "Literary & historical",
  sources:sources.slice(1), preview:[0,0,1400,960] };
const comparisons = ["", "Weatherford, opening", "Un cuento, opening", "Los murmullos, pp. 6–7", "ALBOAN, activity 18"];
const cite = (pages, comparison = 0) => ({
  locator:"CEIA · " + pages + (comparison ? " · " + comparisons[comparison] : ""),
  refs:comparison ? [0,comparison] : [0],
});
const follow = item=>item ? {links:[{label:"Follow the voices",hash:"#pedro-paramo-testimony?item="+item}]} : {};
const limits = "Pages count from the opening of the Spanish CEIA reading copy. Compare the descent with Weatherford, the opening and the grave voices with the 1954 versions, and Pedro’s last words with the Spanish excerpt in ALBOAN. The guide gives no surname Juan can hear. The men find a bloody knife. The narration leaves any blow unseen.";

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
    fill(K.ring(299,249,108,108,56), "#e7ac56"),
    fill(K.ring(299,249,89,89,56), "#e58a3d", "glass"),
    crows.map(([x,y,scale],i) => F.bird(x, y+48+(y<100?(100-y)*.6:0), { scale, turn: i%2 ? -16 : 8 })),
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
    K.times(7, i=>oval(353-i*15,151-i*7,["#614842","#895d46","#b27b52"][i%3])),
    oval(254,103,"#e6b875","cutaway"), oval(235,92,"#edce93","cutaway"),
    figures,
    [-1,1].map(s=>K.times(4,i=>K.line(K.arc(700,738,373+i*11,179+i*7,s<0?155:-25,s<0?205:25,14),2,"rail"))),
  ];
}

// The facade under the first slope opens on memories of the town house.
// CEIA pp. 9, 20–21, 30–34. The kite belongs to a hill, the drip to a patio.
const earth = "#654434", dark = "#422d2c", brass = "#d59742", light = "#f3d59d";
const stage = 618;
function oldHouse() {
  const y = 381;
  const bows = [0,1].map(i=>K.place(K.group(
    fill([[-10,-5],[0,-1],[10,-5],[10,5],[0,1],[-10,5]],i ? dark : "#877168"),
    band([[-2,1],[-4,10]],3,dark),band([[2,1],[6,9]],3,dark)),207+i*6,299-i*3));
  return [
    // Clear the opening under the old road.
    fill([[18,239],[154,247],[277,284],[436,339],[436,y],[18,y]],"#f2c67b"),
    fill([[18,308],[64,275],[99,285],[146,280],[177,319],[184,y],[18,y]],"#82916b"),
    fill([[18,317],[64,301],[94,311],[132,307],[204,339],[220,y],[18,y]],"#657865"),
    K.line([[52,335],[57,310],[54,301],[57,296]],1,"cable"),
    K.line([[62,288],[68,279],[83,272]],1,"cable"),
    fill([[84,253],[100,266],[94,280],[75,272]],red),
    fill([[84,253],[89,269],[75,272]],sand),fill([[89,269],[94,280],[100,266]],brass),
    band([[94,280],[102,284],[99,295],[106,301],[100,309]],1.9,red,.6),
    F.person(50,y,{scale:2.5,pose:"cheer",tint:indigo}),
    F.person(65,y,{scale:2.5,flip:true,pose:"point",dress:"gown",tint:"#e1ad4a"}),
    // The filled jug and water falling from the tiles.
    rect(140,273,89,108,"#d79762"),rect(136,266,73,7,red,"roof"),
    rect(175,306,55,75,clay),K.door(183,310,38,71,{style:"flat",open:true}),
    bows, F.person(200,y,{scale:3.85,dress:"gown",pose:"bow",flip:true,tint:"#88716d"}),
    K.times(4,i=>band([[136,283+i*14],[135,288+i*14]],1,"#488298",2.2)),
    K.place(K.group(
      fill(K.smooth([[-8,-2],[-13,-18],[-7,-23],[-8,-29],[8,-29],[7,-23],[13,-18],[8,-2]],4,true),ochre),
      fill(K.ring(0,-29,8,2.5),indigo),K.line([[-8,-24],[-16,-22],[-15,-16],[-12,-15]],2)),136,y),
    fill(K.ring(134,379,29,3), "#7b9e98"), K.line([[137,353],[137,373],[121,380]],1,"cable"),
    // The first conversation is in a corral, with Pedro sitting on a manger.
    rect(230,313,102,68,"#af7559"),K.times(3,i=>rect(230,321+i*12,102,4,earth)),
    fill([[229,358],[273,358],[268,370],[235,370]],clay),
    [236,263].map(x=>rect(x,370,4,11,earth)),
    F.person(253,y,{scale:4,pose:"sit",tint:indigo}),
    F.person(304,y,{scale:4.4,pose:"hold",hold:"book",flip:true,tint:red}),
    // Dolores carries a ewer to the fire after Fulgor's proposal.
    rect(334,336,97,45,"#87544a"),rect(327,330,108,6,red,"roof"),
    F.hearth(407,y,{h:21,scale:1.95}),
    F.person(359,y,{scale:3,dress:"gown",tint:light,pose:"carry"}),
    fill([[370,352],[380,352],[379,356],[382,363],[380,368],[370,368],[368,363],[371,356]],"#87b3b7"),
    K.line([[370,354],[366,354],[365,361],[369,363]],1.3),
    rect(16,y,422,6,earth),
  ];
}

function contla() {
  const grape = (x,y) => K.group(
    band([[x,y-9],[x,y]],1.5,earth),
    [[-4,0],[4,0],[0,6],[-3,9],[3,10],[1,15]].map(([dx,dy])=>fill(K.ring(x+dx,y+dy,3.4,4,8),"#805464")));
  return [
    K.arcade(23,528,128,90,2,{tint:light,open:"#7b7056"}),
    K.times(5,i=>band([[25+i*22,532],[51+i*22,530],[62+i*22,521]],5,"#5e7354")),
    K.times(11,i=>K.place(fill([[-7,2],[-2,-6],[8,-4],[6,3],[0,6]],i%2?"#6b8854":"#445948"),
      30+11*i,530-3*Math.cos(i),{turn:i*25})),[43,68,110,138].map(x=>grape(x,536)),
    [64,106].map((x,i)=>[F.chair(x,stage,{scale:3.3,flip:!!i}),
      F.person(x,stage,{scale:3.6,pose:"sit",flip:!!i,dress:"robe",tint:i?"#ac947d":"#383540"})]),
    // Starlight on the river as Rentería recalls the child he delivered.
    K.water(149,598,96,20,{tint:"#427274"}),
    K.times(4,i=>band([[161+i*20,598],[164+i*20,603],[161+i*20,607],[166+i*20,614]],1.6,light,.4)),
    K.times(3,i=>band([[160+i*28,508-13*i],[171+i*28,491-13*i]],2,light,.1)),
    fill([[150,591],[166,590],[181,599],[149,599]],earth),
    F.person(165,599,{scale:3.4,dress:"robe",pose:"bow",tint:"#3e3442"}),
    // Main bell, holy water and the gold on the kneeler.
    rect(237,510,129,108,light),rect(244,520,114,98,dark),
    K.roof(236,510,131,24,{style:"gable",tint:red}),
    K.arcade(245,457,47,57,1,{tint:sand,open:earth}),
    K.roof(245,457,47,10,{style:"hip",tint:red}),
    rect(267,430,3,20,earth),rect(261,435,15,3,earth),
    fill(K.ring(269,500,4),brass,"metal"),
    fill(K.smooth([[254,496],[260,485],[261,476],[269,473],[277,476],[279,486],[284,496]],4,true),brass,"metal"),
    [-1,1].map(s=>K.times(2,i=>K.line(K.arc(269,488,24+i*5,24+i*5,s<0?156:-25,s<0?204:25),1,"cable"))),
    F.altar(265,stage,{scale:2.2,w:17,cloth:red}),
    F.person(294,stage,{scale:3.8,pose:"kneel",flip:true,dress:"robe",tint:"#827277"}),
    F.chair(315,stage,{scale:2.2,tint:ochre}),
    [0,1,2].map(i=>fill(K.ring(310+6*i,604,3.3,1.7,9),brass,"metal")),
    K.door(332,542,22,76,{style:"round",tint:"#8f5e3e"}),
    K.times(3,i=>K.line([[335+i*6,564],[335+i*6,579]],1.1)),
    rect(335,568,15,2,earth),
  ];
}

function shop() {
  return [
    rect(370,526,125,92,"#d19a60"),rect(377,533,111,85,"#724944"),
    K.roof(369,526,128,18,{style:"lean",tint:red}),
    F.shelf(410,578,{w:26,h:16,of:"bottles",rows:2,scale:2.1}),
    F.table(412,stage,{w:25,scale:3.4,cloth:"#b4784c"}),
    // Sleeper and his hat on the counter.
    band([[382,579],[402,577],[421,580]],13,indigo),
    fill(K.ring(423,580,7,6),"#b17855"),
    fill([[412,572],[414,566],[428,565],[430,572]],earth),
    fill(K.ring(422,573,15,2),brass),
    F.person(465,stage,{dress:"gown",pose:"reach",scale:4.2,flip:true,tint:"#6f9099"}),
    band([[433,575],[458,588],[486,609]],2.3,brass),
    fill([[479,608],[485,603],[502,609],[496,617],[489,617]],sand),
    K.line([[487,609],[497,613]],.8),
    // The road carries the bereaved man away from the home he intends to reach.
    fill([[584,551],[594,551],[558,604],[566,618],[515,618]],"#dfb477"),
    F.person(538,stage,{pose:"walk",hat:"brim",tint:earth,scale:3.5}),
    band([[543,583],[546,593]],5,"#9cafa2",7),
    // The stone wall is Pedro's later construction. It isn't Aldrete's fence.
    K.times(4,j=>K.times(5,i=>{
      const x=607+i*21+(j%2)*7,y=610-j*8;
      return fill([[x,y+2],[x+2,y],[x+20,y+1],[x+21,y+8],[x,y+8]],j%2?"#98756a":"#b99782");
    })),
    F.rider(655,564,{gait:"gallop",scale:3.7,turn:-14,tint:indigo,horseTint:"#a14f2c",hat:"brim"}),
  ];
}

function estate() {
  return [
    rect(743,492,637,126,clay),
    K.roof(740,492,642,36,{style:"hip",tint:red}),
    rect(742,493,641,7,"#e5b574"),
    K.door(752,512,111,106,{open:true,tint:dark}),
    // The equipal is woven on a crossed frame.
    fill([[839,571],[837,605],[796,605],[793,587],[824,585],[826,571]],"#bd8048"),
    K.times(5,i=>[band([[796+i*7,591],[805+i*7,618]],2,earth),band([[805+i*7,591],[796+i*7,618]],2,earth)]),
    F.person(812,stage,{scale:5.5,pose:"sit",flip:true,tint:indigo,hose:"#6c6961"}),
    fill([[791,569],[817,573],[820,595],[795,596],[785,613],[777,614],[783,587]],"#b69a78"),
    K.times(3,i=>K.line([[785+i*4,587],[812+i*2,589]],.8)),
    F.person(760,stage,{scale:4.9,dress:"gown",tint:"#9d5043",pose:"point",hat:"bun"}),
    // Kitchen, the bargain at the back door, and supper with the insurgents.
    rect(874,511,139,107,"#82483e"),K.door(876,537,42,81,{open:true,style:"flat"}),
    F.person(896,stage,{scale:3.8,pose:"carry",hold:"bundle",hat:"bun",tint:"#7b7876",dress:"gown"}),
    F.person(936,stage,{scale:4.1,pose:"hold",flip:true,tint:sand}),
    F.hearth(986,stage,{scale:2.55,w:17,h:29}),
    rect(1025,511,158,107,"#603f41"),
    F.person(1042,stage,{scale:3.7,hat:"brim",hold:"rifle",tint:"#413438"}),
    [1061,1145].map((x,i)=>[F.chair(x,stage,{scale:3.1,flip:!!i}),
      F.person(x,stage,{scale:4.1,pose:"sit",flip:!!i,hat:i?"brim":"hair",tint:i?ochre:indigo})]),
    F.table(1103,stage,{scale:3,w:23,laid:"meal",cloth:sand}),
    // A bedside seen from within. The two women in town can only see the window.
    rect(1195,511,174,107,"#3d3849"),
    K.window(1312,517,45,53,{style:"flat",tint:brass}),
    F.candle(1335,568,{scale:2.7,h:9}),
    F.bed(1301,stage,{scale:3.65,w:32,blanket:red,sleeper:true}),
    F.person(1217,stage,{scale:4.1,pose:"bow",tint:"#857366",dress:"robe"}),
  ];
}

function earlierTown() {
  const ridge = K.rough([[0,514],[99,486],[203,539],[288,510],[390,530],[496,499],[592,526],
    [745,460],[945,483],[1087,492],[1262,459],[1400,510]], {seed:12,closed:false,amp:6});
  return [
    rect(0,425,1400,193,"#779199"),
    K.ground(ridge,stage,{tint:"#8d8174",hatch:null,kind:"interior"}),
    K.ground(K.smooth([[0,568],[107,582],[178,556],[325,560],[458,538],[602,553],[787,527],[1400,543]],8),
      stage,{tint:"#cba16a",hatch:null,kind:"interior"}),
    rect(0,stage,1400,48,"#c89461"), rect(0,stage,1400,4,earth),
    contla(), shop(), estate(),
  ];
}

// Two memory pictures flank the grave. CEIA pp. 69–71, 83–84 and 88–89.
// The shaft and the shore have no surveyed relationship to the cemetery.
function mother() {
  const cut = K.smooth([[40,839],[42,766],[94,734],[191,728],[310,730],[370,751],[386,837]],4);
  return [
    fill(cut,"#af734d"), K.arcade(53,755,318,83,4,{tint:sand,open:"#765657"}),
    K.times(3,i=>F.chair(82+i*34,836,{scale:3.4,tint:"#d7a36c"})),
    F.candle(213,836,{h:12,scale:4.2}),F.candle(352,836,{h:12,scale:4.2}),
    F.bed(281,836,{scale:3.8,w:30,blanket:"#35303b",sleeper:true}),
    rect(36,836,352,6,earth),
    fill(K.smooth([[44,889],[66,867],[148,869],[177,883],[162,908],[74,908]],5,true),"#b18560"),
    F.coffin(113,903,{w:28,scale:3.2,tint:"#774d34"}),
    fill(K.smooth([[220,882],[249,870],[316,866],[375,880],[372,906],[234,907]],5,true),"#a77457"),
    F.coffin(303,902,{w:34,scale:3.5,tint:"#2f2932"}),
  ];
}
function depths() {
  const cavern= K.smooth([[1028,815],[1031,764],[1073,743],[1086,732],[1125,737],[1149,797],
    [1147,872],[1112,908],[1047,904],[1024,870]],6,true);
  return [
    fill(cavern,dark,"cutaway"),
    K.times(4,i=>rect(1019+i%2*81,724+i*4,50,6,clay)),

    fill([[1066,729],[1099,732],[1138,866],[1040,894]],"#957348"),
    F.person(1083,857,{dress:"gown",scale:3.45,pose:"cheer",tint:indigo}),
    band([[1072,728],[1073,803],[1074,827],[1092,825]],2,sand),
    // The jaw separates from the skull. No coins are shown.
    fill(K.smooth([[1104,881],[1098,875],[1100,863],[1110,858],[1121,863],[1123,875],
      [1117,880],[1116,886],[1106,886]],4,true),light),
    [1105,1116].map(x=>fill(K.ring(x,872,3,4,9),earth)),
    band([[1105,890],[1115,892],[1120,888]],3,sand),
    [[1048,874,1068,884],[1059,893,1082,876]].map(([a,b,c,d])=>[
      band([[a,b],[c,d]],4,sand), fill(K.ring(a,b,3),light),fill(K.ring(c,d,3),light)]),
    // Surf in several phases of advance and retreat.
    fill(K.smooth([[1171,812],[1191,767],[1258,746],[1335,757],[1366,814],[1345,884],[1247,900],[1184,880]],6,true),light),
    fill(K.ring(1244,793,25,25,24),brass),
    K.times(4,i=>{
      const waves=K.smooth([[1174+i*3,808+i*18],[1225,795+i*18],[1262,802+i*18],[1309,790+i*18],[1362-i*4,803+i*18]],6);
      return [fill([...waves,[1342,884],[1188,884]],["#587677","#4e9097","#699f97","#99b3a9"][i]),
        band(waves,3,light,1)];
    }),
    band(K.smooth([[1190,867],[1241,881],[1278,876],[1343,880]],5),2,light),
  ];
}

// The upper and middle strips show different times in the same village.
// A cut changes scene, speaker or time. A path only follows a stated journey.
function otherReadings(anchors, settlements, passages, stops) {
  const names = Object.fromEntries(stops.map(([key,name])=>[key,name]));
  function spot(key, name, x, y, major=false, minZoom=1, offset=[0,22]) {
    names[key] = name;
    anchors[key] = [x,y];
    settlements[name] = {at:anchors[key],offset,major,...(minZoom>1 && {minZoom})};
  }
  spot("shade","Shade of the arcade",1342,391,false,1.8);
  spot("kite","Kite hill",64,391);
  spot("patio","Pedro’s patio",132,391,false,1.65);
  spot("lintel","Mourning ribbons",202,391);
  spot("corral","Corral",278,391);
  spot("dolores","Dolores’s kitchen",381,391);
  spot("arbor","Contla",84,630);
  spot("river","River",192,630);
  spot("church","Comala church",277,630,true);
  spot("sacristy","Sacristy",341,630,false,1.65);
  spot("bearers","Church threshold",236,630,false,2.3);
  spot("shop","Gamaliel’s shop",426,630);
  spot("edge","Town edge",533,630);
  spot("fork","Wrong turn",578,579,false,1.45,[0,-23]);
  spot("wall","Stone wall",663,630);
  spot("gate","Media Luna gate",804,630,true);
  spot("fall","Last steps",742,630,false,1.65);
  spot("kitchen","Kitchen door",928,630);
  spot("table","Supper table",1101,630);
  spot("bed","Susana’s room",1284,630,true);
  spot("sill","Sickroom doorway",1190,630,false,1.85);
  spot("chairs","Empty chairs",110,845);
  spot("mother","Mother’s grave",115,912);
  spot("next","Next grave",303,912);
  spot("boards","Rotten boards",1073,738,false,1.55,[0,27]);
  spot("bones","Skull",1105,912);
  spot("sea","The sea",1271,912);
  const routes = [];
  function reading(id,name,note,scenes) {
    // A string names the interruption before this visit. Points give the
    // bends of a journey. Adjacent stops on one floor share a shallow path.
    const visits = scenes.map(([key,where,label,pages,note,leg,item,comparison],i)=>{
      const place = names[where];
      if (i) {
        const start = scenes[i-1][1], from = names[start];
        const edge = {from,to:place,directed:true,names:[name]};
        if (typeof leg==="string") passages.push({...edge,break:"CEIA · "+pages+". "+leg});
        else {
          const [x,y] = anchors[start], end = anchors[where][0];
          if (!leg && y!==anchors[where][1]) throw new Error("Missing path to "+place);
          const via = leg || [[Math.round(x+.27*(end-x)),y+2],[Math.round(x+.7*(end-x)),y+2]];
          passages.push({...edge,mode:"land",via});
        }
      }
      return {id:id+"/"+key,place,label,note,...cite(pages,comparison),...follow(item)};
    });
    const refs = [...new Set(visits.flatMap(v=>v.refs))];
    routes.push({name,refs,stops:visits.map(v=>v.place),visits,note});
  }
  reading("fulgor","Fulgor Sedano",
    "Follow the steward’s two knocks. The papers against Aldrete appear before Pedro tells him to make up the charge. The estate later depends on messages Fulgor can no longer deliver.",[
    ["record","lodging","Already on paper","pp. 28–30",
      "After the cry in Juan’s room, the text gives Fulgor’s complaint against Aldrete. In the inn the two men drink over the document. Fulgor asks Eduviges for the corner room and its key."],
    ["knock","lintel","The second knock","p. 30",
      "Fulgor taps the door with his whip handle. The black ribbons take him back to his first wait two weeks earlier, when he noticed the contrast between the faded cloth and the new.",
      "Fulgor recalls the inn scene as he waits at Pedro’s door."],
    ["names","corral","A list of creditors","pp. 30–32",
      "On that first visit Fulgor follows Pedro to the corral. From his seat on a manger Pedro insists on being called don. He wants the names on the list before the sums. The Preciados are owed the most.",
      [[189,384],[227,383],[258,385]]],
    ["enmedio","gate","Land in prospect","pp. 32–33",
      "Sent to ask for Dolores on Pedro’s behalf, Fulgor lashes his own legs as he passes through the great gate, already imagining the Enmedio land added to the estate.",
      [[388,386],[477,386],[516,407],[516,498],[521,549],[524,607],[561,632],[697,634]]],
    ["proposal","dolores","The shortened wait","pp. 33–34",
      "Dolores asks for time to prepare. Fulgor fixes the wedding for the day after tomorrow and reminds himself to arrange joint ownership. Left alone, she runs to heat water in the kitchen.",
      "The proposal follows the return to the estate. Only Dolores goes into the kitchen."],
    ["orders","lintel","The knock resumes","pp. 29–30, 34–36",
      "After hearing the wedding terms Pedro orders a charge against Aldrete despite Fulgor’s defence of the measurements. The complaint says Fulgor is 54. In his thoughts he is 55. Back at the door he knocks again and reports the matter settled.",
      "The narration returns to the ribbons after showing how the earlier complaint came to be made."],
    ["riders","gate","A gate in the rain","pp. 56–58",
      "Rain heard underground gives way to drops in the furrows. Fulgor sends mounted men out in pairs to move the cattle. The last pair have barely cleared the gate when Miguel rides in.",
      "The wedding scenes give way to Juan’s account and the rain. The gate belongs to a later time."],
    ["arrival","patio","The old house occupied","pp. 74–78",
      "Fulgor tells Pedro that Bartolomé unloaded his bags at Pedro’s old house. He takes the younger woman for Bartolomé’s wife. Pedro asks if she might be his daughter, then presses Fulgor to make her father disappear.",
      "The patio stands for the old house in the report. Fulgor gives the news to Pedro elsewhere."],
    ["message","gate","A message brought by another","pp. 86–87",
      "El Tartamudo waits on horseback to tell Pedro what happened on the way to inspect the dwindling water. He says armed men ordered Fulgor to run back with a message and killed him as he ran.",
      "The rider brings an account of the killing to the Media Luna. The steward never reaches the gate."],
  ]);
  reading("miguel","Miguel and the Colorado",
    "Compare a rider’s shortcut with the reports that survive him. Eduviges recalls a visit to her window. Other voices trace the horse and the body separately.",[
    ["arrival","gate","The horse finds its own stall","pp. 57–58",
      "Miguel dismounts almost on top of Fulgor as the cattlemen ride out. He leaves his horse to find the manger. Later Fulgor sees it still saddled."],
    ["breakfast","kitchen","Breakfast with spurs on","pp. 57–58",
      "Fulgor’s taunt brings Dorotea to mind. Still wearing his spurs, Miguel asks Damiana about her over breakfast. The woman is already waiting outside."],
    ["jump","wall","The shortcut","pp. 18–19",
      "In the story Eduviges tells Juan, Miguel recalls making the Colorado leap a new wall to avoid the long way round. Beyond it he remembers only smoke. Contla, his intended destination, drops out of view.",
      "This earlier passage in the book tells of the last ride. The breakfast belongs to a different day."],
    ["window","lodging","A knock at the window","pp. 17–19",
      "Eduviges remembers hearing the horse pass early and then a knock. She questions even her own impression that Miguel stood there. When she asks Juan to listen now, he hears no horse.",
      "Eduviges supplies the window scene. The ride through the smoke has no recoverable track.","horse"],
    ["body","gate","Two returns","pp. 19, 60–62",
      "The messenger says the Colorado returned alone. In a separate scene men carry a bundle in old sacks. Fulgor names Miguel, another man blames the horse and Pedro orders the animal killed the next day.",
      "The horse’s return and the arrival of the body are separate reports."],
    ["mass","church","The body leaves first","pp. 21–22",
      "At Mass Rentería tries to withhold the blessing. He returns with holy water. Once the coffin is outside, Pedro stays behind to put gold on the kneeler, then joins the bearers.",
      "The funeral appeared much earlier in the book. The transfer to the church is left out."],
    ["sighting","edge","Who saw the horse?","p. 24",
      "The narrator places a galloping horse where the main street meets the Contla road and says nobody saw it. The next sentence gives a woman’s report from the edge of town. She recognised Miguel’s chestnut.",
      "After Ana and the priest talk, the narrative returns to the horse."],
    ["talk","gate","News after the funeral","pp. 24–25",
      "The story reaches the Media Luna as the men rest after the long walk to the cemetery. Then the last cart from Contla brings a fresh rumour. Miguel’s spirit has been seen knocking on a woman’s window there.",
      "The news travels back. Nothing here establishes where the horse went."],
  ]);
  reading("renteria","Father Rentería",
    "A funeral, a night walk and two confessions turn the priest from judge to penitent and back. The walk is told after the funeral, as something he would remember years later.",[
    ["coins","church","Gold at the altar","pp. 21–22",
      "Pedro names the injuries to the priest’s family when he asks forgiveness for Miguel. Rentería gathers the coins one by one and asks God whether that is the price. His own prayer asks for condemnation."],
    ["weeping","sacristy","What Ana hears","pp. 22–24",
      "Rentería weeps in the sacristy. Over supper Ana tells him her attacker named himself in the dark. She had never met Miguel and could not know his voice. Her uncle keeps his pardon of Miguel to himself."],
    ["night","echoes","A later recollection","p. 62",
      "The narration looks ahead to the years when the priest would remember this night. His hard bed sends him out past dogs nosing in rubbish. These streets belong to the night Miguel died.",
      "The narration goes back from the funeral to the death night. Juan’s walk through the same town belongs to another time."],
    ["stars","river","The infant in his hands","pp. 62–64",
      "Reflections of falling stars hold him by the water. He remembers delivering the newborn Miguel to Pedro on the word of the dying mother. Pedro acknowledged the boy and called Damiana. Passing carts bring the priest back to the riverbank.",
      [[809,390],[608,388],[510,390],[452,414],[389,420],[198,427],[188,491],[187,574]]],
    ["refusal","arbor","A confession refused","pp. 64–66",
      "He walks against the cart traffic and quickens his pace out of town. Only after he returns does the account disclose his confession at Contla. The other priest refuses absolution. Under the vines they discuss sour fruit and the ownership of Comala."],
    ["return","town","A question about the air","pp. 64–67",
      "Ana finds him exhausted when he returns. He calls the air cool. She feels the heat. The exchange breaks off for the account of Contla and resumes with his decision to take another walk.",
      [[45,627],[18,590],[17,450],[48,424],[473,423],[542,403]]],
    ["condolence","gate","He declines a meal","p. 67",
      "Rentería goes to the Media Luna to offer condolences. He leaves Pedro talking about the accusations against his son and turns down food because women await him at church.",
      [[570,408],[516,428],[517,519],[518,614],[566,634],[740,635]]],
    ["penitent","church","The first woman in line","pp. 67–69",
      "He goes straight inside at dusk. Dorotea repeats her admission about procuring girls for Miguel. The priest declares heaven closed to her, yet gives her forgiveness and requires no penance.",
      [[721,636],[573,636],[410,634],[335,631]]],
    ["candle","bed","Which father?","pp. 84–86",
      "The narration moves into the present. A gust darkens the room, then a flame appears. Susana asks if it is her father. Only after she imagines news of Florencio does the narrative name Father Rentería, who blows out his candle.",
      "The confessional and this nocturnal visit lie in different episodes."],
  ]);
  reading("dorotea","Dorotea",
    "Dorotea knows the kitchen and the confessional from experience. She claims to have seen Susana die. She first encountered Juan in the plaza and learned his reasons for coming to Comala from him.",[
    ["bundle","kitchen","A bundle in a shawl","pp. 57–58",
      "Damiana describes a woman who rocks a bundle and comes early for breakfast. Miguel calls her to the back door. The terms of the offer go unheard, but on his return he orders equal meals for her."],
    ["wake","gate","At Miguel’s wake","pp. 61–62, 67",
      "The patio scene gives Pedro’s response to the mourners. Only when the priest notices alcohol on her breath does Dorotea say she was at the wake and drank too much cinnamon punch.",
      "Dorotea places herself at the wake retrospectively. The earlier crowd is unnamed."],
    ["confession","church","What the bargain cost","pp. 67–69",
      "Dorotea tells Rentería she sometimes brought girls to Miguel, sometimes arranged meetings and sometimes told him when to catch them alone. His question about her child brings her old wish to see him in heaven back into the exchange.",
      "The church scene supplies what the kitchen scene withheld. No departure from the wake is shown."],
    ["witness","bed","A claim made later","pp. 106–107",
      "A group of women wait in shadow as Susana sends Justina away to cry. Dorotea tells Juan that she saw Susana die. Her claim supplies her presence. The description of the room never singles her out.",
      "Dorotea speaks from the grave about an earlier bedside.","saw"],
    ["discovery","plaza","A morning discovery","pp. 54–55",
      "Dorotea recalls Donis saying Juan was playing dead. That surprises Juan. Donis’s sister thought he would never return. Dorotea cannot tell Juan where Donis came from.",
      "The discovery of Juan comes much later in town time and earlier in his telling.","found"],
    ["shade","shade","The effort of carrying him","p. 54",
      "Dorotea and Donis drag the rigid body into the shade. Their own exertion becomes her argument against suffocation. How could the two of them have carried Juan, much less buried him, without air?",
      [[1288,388],[1321,389]],"murmurs"],
    ["burial","grave","Two dreams and one burial","pp. 55–56",
      "The first dream gave her the weight of a child. In the second she looked among identical faces in heaven. She now says she never had a son. After helping bury Juan she herself came to rest inside his arms.",
      "Dorotea dies after Juan. Their joint position is described, their path to the grave is not.","retelling"],
  ]);
  reading("susana","Susana and the neighbouring voice",
    "Follow breaks in the telling. Dorotea proposes a name for the voice. The wake, the shaft and the sea appear in remembered or narrated scenes, with no bearings from the grave.",[
    ["coffin","next","The bed becomes a coffin","pp. 69–71",
      "An unnamed woman speaks in the present of lying in the bed where her mother died. She interrupts herself. The black wool blanket belongs to the past and the black box to the present. Only later does Dorotea suggest Susana.",null,"bed-voice",3],
    ["vigil","chairs","A question to Justina","pp. 70–71",
      "A February wind shakes the branches. The speaker addresses Justina as if she were beside her again. The chairs along the corridor stand empty while the two keep vigil. The dead woman left no money for Gregorian Masses.",
      "The memory opens in the old house. Justina is addressed there, with no evidence she hears the buried speaker.",null,3],
    ["burial","mother","The damp handkerchief","p. 71",
      "Justina pays the hired men from her handkerchief, then kneels to kiss the earth. The woman remembers urging her to leave because her mother was elsewhere.",
      "The account passes from the empty chairs to the burial without describing the road.",null,3],
    ["listener","grave","Who was speaking?","pp. 71–73",
      "Juan asks Dorotea if the words were hers. She was asleep. She places Susana next door, then corrects her own recollection about the mother. A man’s voice comes from farther away. Neither listener gives him a name.",
      "Juan’s question ends the monologue and brings the listeners back into the account.","neighbour",3],
    ["news","bed","The weight on the bed","pp. 78, 81–82",
      "Susana blames Justina’s cat until Justina reports Bartolomé dead and already buried. Now Susana smiles and calls the visit a farewell. Pedro’s order to Fulgor has preceded the news, but there is no scene of the killing.",
      "The return of the San Juans and Justina’s errand separate the grave exchange from the bedroom."],
    ["rope","boards","The rope","p. 83",
      "A third-person account goes back many years. As a child Susana steps onto rotten planks and through an opening. The rope hurts her waist and hands. Her father orders her farther down and sweeps a lamp past her.",
      "The flashback gives no name for the cavity. Equating it with La Andrómeda would fix a location the scene withholds."],
    ["skull","bones","What comes up","pp. 83–84",
      "When her feet finally find support she lifts a skull. The jaw comes apart and she passes up bones joint by joint. Bartolomé asks for coins. Her laughter carries the story back to the woman in Justina’s arms.",
      [[1075,777],[1083,826],[1085,851],[1100,889]]],
    ["sea","sea","The tide changes tense","pp. 87–89",
      "Pedro watches Susana turn in bed without learning what she sees. A first-person voice recalls warm sand. Dorotea asks Juan to listen. After the companion leaves, the water rises from ankles to shoulders in the present tense.",
      "The watcher cannot enter the scene at the sea. Neither he nor the listeners supply its location.","surf"],
    ["relay","grave","A name withheld","pp. 92–93",
      "Juan tells Dorotea about cold feet wrapped in newspaper on the night a man died. He cannot name the man for her. The name Florencio sounds in the dream that follows. The reader gets more than Juan can tell his companion.",
      "The rebels’ supper interrupts the voice before Juan relays what he hears.","relay"],
    ["window","plaza","A lamp goes out","pp. 103–104",
      "Leaving church, Ángeles and Fausta discuss the dark window. They think the man crossing the square is Dr Valencia, but Fausta doubts her eyesight. When the light returns the women go home. Neither can see Susana.",
      "An outside view of the room interrupts the bedside scenes."],
    ["last","bed","A reply without sound","pp. 102, 104–107",
      "After communion Susana addresses Florencio. Later Rentería prompts her to repeat an image of earth in the mouth. He sees her lips move silently. Her private words concern a lover’s mouth. What she says aloud is that she wants to sleep.",
      "The narration goes back inside the sickroom. The two women have left the street.","mouth"],
  ]);
  reading("pedro","Pedro Páramo",
    "The boy who remembers losing a kite becomes the man who can offer an army. Listen for his words to Susana, from the patio to his last seat by the gate.",[
    ["drip","patio","After the storm","p. 9",
      "Drops from the tiles strike a laurel leaf. When his mother calls, the boy says he is doing nothing. A private first person answers quite differently. He has been thinking of Susana."],
    ["thread","kite","Their hands on one string","p. 9",
      "High above the living noise of the town, Susana helps him let out the hemp line. It snaps and the kite tumbles. His mother’s voice cuts across his address to Susana.",
      "The green hill is part of the boy’s recollection."],
    ["lucas","lintel","The news at dawn","pp. 20–21, 73",
      "The sound of falling water returns. Pedro wakes to his mother weeping in the doorway. Later Dorotea recounts the reprisals against people at the Vilmayo wedding where Lucas died. She says nobody knew where the shot came from.",
      "The boy wakes in a different scene. The drawing groups the family thresholds."],
    ["credit","corral","Marry the creditor","pp. 30–34",
      "Fulgor thinks the estate could sell land to pay its debts. Pedro chooses to marry Dolores. When the steward returns he describes a price of sixty pesos for dispensing with the banns.",
      "Pedro is now managing the family debts after Lucas’s death."],
    ["wife","gate","Whose choice to leave?","pp. 15–16",
      "Eduviges recalls Pedro arranging Dolores’s departure for her sister’s house. Months later he will not send for her. Juan adds what he heard in Colima. His mother was waiting for just that summons.",
      "The marriage as Eduviges remembers it is told before the negotiation."],
    ["son","church","The son he acknowledged","pp. 21–22, 62–63",
      "Pedro kneels to ask the priest to forgive Miguel. The boy’s arrival as an infant appears much later in the book. In that scene Pedro names him as his son and gives him to Damiana to raise.",
      "The church holds the funeral. The priest’s memory supplies a separate moment of recognition."],
    ["procession","bearers","Two men waiting","p. 22",
      "After leaving the coins Pedro joins two men at the door. The coffin has been waiting outside on the shoulders of four foremen from the estate. The procession goes on while the priest takes the money to the altar."],
    ["land","gate","A rider waits","pp. 86–88",
      "On hearing of Fulgor’s death Pedro sends for Damasio, called El Tilcuate, and invites the armed men to speak with him. Back in his office his mind goes to Susana. He cannot tell what is troubling her.",
      "Susana’s return and Bartolomé’s death intervene before the messenger arrives."],
    ["revolt","table","An offer at supper","pp. 89–92",
      "Over chocolate, tortillas and beans the rebels hear Pedro offer a hundred thousand pesos and three hundred men. In private he names Damasio their leader and allots ten pesos per man. The rest, they are to be told, stays here.",
      "The private exchange follows a supper at dusk. The description of the sea separates it from the messenger."],
    ["knocking","gate","Two accounts of a defeat","pp. 94–96, 98–100",
      "Gerardo reports wounded men and a defeat, then tries to leave Pedro’s service. He comes back to his papers within half an hour. When armed men knock at the gate Damasio denies defeat and asks for money. Pedro suggests raiding Contla.",
      "Damiana hears blows on the gate in the night. The meeting follows an intervening rumour of defeat."],
    ["arrival","sill","The late priest","p. 102",
      "Justina fears the delay in bringing communion means Susana has fallen from grace. Pedro opens the door, letting a shaft of light across the bed.",
      "A new dawn brings Pedro back to the sickroom."],
    ["silence","bed","A silent estate","pp. 102–108",
      "Pedro crosses to the bed and supports Susana for communion. Later he waits by the door. Bells ringing for her death draw a fair to Comala. With the estate in mourning Pedro shuts himself in his own room and vows to let Comala starve.",
      null,"bells"],
    ["chair","gate","The hour of departures","pp. 73–74, 108–110, 113–115",
      "Dorotea describes the abandoned fields and departing families. After Damasio’s shifting allegiances the narrative finds Pedro in an old chair waiting for day. He remembers Susana leaving. The shop opens to the reader at this same hour.",
      "The narrative passes through the armed rising of Father Rentería before it fixes on this dawn."],
    ["fall","fall","The answer and the fall","pp. 114–115",
      "He watches the men leave, yet in his thoughts Abundio will come in a few hours. Damiana offers food. Pedro answers, takes a few steps with her help and falls without a word, crumbling like a heap of stones.",
      [[792,629],[776,627],[756,629]],"future",4],
  ]);
  reading("abundio","Abundio Martínez",
    "From the counter to the gate and back towards Comala. Martínez recalls selling his burros to bring the doctor. The guide’s missing surname keeps the identification open.",[
    ["drink","shop","An errand for the dead","pp. 110–112",
      "Inés wakes Gamaliel with her broom, but he goes back to sleep. She has to shout at Martínez. He tells her Refugio died near eleven the night before. Inés wants the dead woman to pray for her.",null,"appeal"],
    ["turn","fork","A promise to go home","p. 112",
      "He leaves twenty more centavos on the counter and promises to drink beside his wife. Outside he gulps the liquor, fans his mouth with his shirt and turns up the street away from home.",
      [[457,636],[499,631],[531,615],[555,593]]],
    ["cross","gate","A cross made with hands","pp. 112–113",
      "When he asks for charity to bury his wife, Damiana makes a cross with her hands. He looks behind him, expecting to see something terrible. She cries out that they are killing Pedro. He hears the cries without the words.",
      [[558,600],[547,621],[594,626],[687,624],[764,627]],"cry"],
    ["return","edge","The men take him away","pp. 113–114",
      "The men carry Damiana inside, question Pedro and take the bloody knife from Martínez. Short of town he steps aside to vomit. He leans on their shoulders as they drag him along, his toes scoring the earth.",
      [[753,637],[640,639],[574,635]],"alarm"],
  ]);
  return routes;
}

function elevation() {
  const anchors = {
    meeting: [97, surface(97)-80], kin: [301,surface(301)-80], town: [618,surface(618)-80],
    lodging: [746,floor-80], echoes: [927,floor-80], shelter: [1097,floor-80],
    plaza: [1264,floor-80], grave: [700,888],
  };
  const upper = K.group(skyline(),K.ground(road,517,{tint:"#ba8057",hatch:null}),
    K.strata(road,519,[46,59],{tints:["#e8b576","#af7750"],wobble:2}), village(),
    K.hachures(road.filter(([x])=>x<576).map(([x,y])=>[x,y+48]),{length:7,weight:.7}),
    F.person(270,surface(270),{scale:7,pose:"walk",tint:indigo,skin:"#c69365"}),
    F.person(312,surface(312),{scale:7,pose:"walk",tint:red,skin:"#ae714a",hat:"brim"}),
    burro(422,"#735b47",-1),burro(516,"#57473d",1));
  const scene = K.group(
    K.place(upper,0,-90), oldHouse(), earlierTown(),
    rect(0,664,1400,296,"#765043"),
    K.strata(K.smooth([[0,878],[344,855],[677,888],[987,851],[1400,873]],11),960,[0,45],{tints:["#62433b","#523a35"]}),
    K.place(K.group(burial()),196,277,{scale:.72}),mother(),depths());
  const heading = (x,y,size) => ({at:[x,y],size,kind:"chamber"});
  const stops = [
    ["meeting","Los Encuentros","The crossing","pp. 1–3",
      "The descent is under way when Juan recalls meeting the muleteer at the crossing. He waits, then follows him downhill. In the 1954 opening he went to Tuxcacuexco. Now he says he came to Comala, speaking from the place he reached.",null,2],
    ["kin","Descent to Comala","A father in common","pp. 2–3",
      "The muleteer slows. Their shoulders nearly touch when he tells Juan that Pedro is his father too. Only then do the crows call overhead.", "kinship",1],
    ["town","Comala","A name half heard","pp. 4–7",
      "The guide names a roadrunner when Juan means the empty town. He says Pedro died years ago. Later, at parting, Juan catches the name Abundio but misses the surname.", "first-name",1],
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
  const visits = stops.map(([key,place,label,pages,note,item,comparison])=>({
    id:"juan/"+key, place, label, note, ...cite(pages,comparison),
    ...follow(item),
  }));
  const settlements = Object.fromEntries(stops.map(([key,name])=>[
    name, {at:anchors[key],offset:[0,key==="grave"?44:22],major:["kin","town","grave"].includes(key)},
  ]));
  const passages = stops.slice(1).map(([key,to],i)=>{
    const from = visits[i].place;
    const pair = {from,to,directed:true};
    if (key==="grave") return {...pair,break:"CEIA · pp. 54–56. Dorotea recalls finding Juan and helping to bury him. She joins him later. The route to the grave goes untold."};
    if (key==="echoes") return {...pair,break:"CEIA · pp. 29–36. Fulgor’s dealings with Pedro interrupt the scene. Juan and Damiana are already crossing town when their talk resumes."};
    const left=anchors[stops[i][0]][0], right=anchors[key][0];
    const via=K.times(4,j=>{
      const x=Math.round(left+(right-left)*(j+1)/5);
      return [x,surface(x)-80];
    });
    return {...pair,mode:"land",via};
  });
  const juan = {name:"Juan Preciado",major:true,refs:[0,1,2],stops:visits.map(v=>v.place),visits,
    note:"CEIA pp. 1–8, 13, 28–29, 36–43, 53–56. Juan’s remembered steps end at the plaza. In the shared grave the listener speaks back."};
  const routes = [juan,...otherReadings(anchors,settlements,passages,stops)];
  return {
    ...common, id:group, name:"Two listeners in Comala", anchors, scene, passages,
    note:"Read down from Juan’s road to the earlier town and the shared grave. The houses beneath the slope show Pedro’s early years. At the foot, memories flank the two listeners. Spaces and figures are enlarged at different scales. Breaks mark changes of time, voice or viewpoint. The cuts, clothing and building outlines are illustrative. The sea and the shaft remain unlocated.",
    geography:{sources,chart:"elevation",allEstimated:true,horizon:381,cartouche:[1080,47],scale:{label:"Comala · schematic section"},
      levels:{label:"Three times in Comala",description:"The earlier town lies between the journey and its telling. Memory scenes have no fixed position.",
        levels:[
          {level:2,code:"I",name:"On the road",canonical:true,xLeft:36,xRight:1360,yTop:90,yBottom:416,summary:"CEIA · pp. 1–8, 13, 28–29, 36–55 · Juan comes to Comala."},
          {level:1,code:"II",name:"The earlier town",canonical:true,xLeft:26,xRight:1378,yTop:426,yBottom:658,summary:"CEIA · pp. 9, 20–36, 56–69, 74–115 · The Media Luna in Pedro’s lifetime."},
          {level:0,code:"III",name:"Below ground",canonical:true,xLeft:34,xRight:1364,yTop:668,yBottom:940,summary:"CEIA · pp. 54–56, 69–74, 88–89, 92, 107 · Dorotea listens and answers."},
        ]}},
    places:{settlements,titles:{
      "Juan hears the muleteer":heading(180,45,26),
      "Pedro is his father too":heading(156,74,18),
      "Comala before Juan":heading(527,464,24),
      "The Media Luna":heading(1066,484,22),
      "Dorotea hears Juan":heading(700,702,26),
      "A voice from next door":heading(209,706,22),
      "Susana’s memories":heading(1194,706,22),
    },details:{
      "Crows after the claim":{at:[584,109],minZoom:1.7,offset:[0,-26]},
      "The guide slows down":{at:[311,124],minZoom:1.8,offset:[0,-23]},
      "The sound of the river":{at:[651,357],minZoom:2.5,offset:[0,-48]},
      "Grass in the doorways":{at:[922,373],minZoom:2.5,offset:[0,-20]},
      "The empty room":{at:[826,295],minZoom:2,offset:[0,-20]},
      "Half the roof has fallen":{at:[1032,264],minZoom:2,offset:[0,-37]},
      "A sound like market day":{at:[1290,273],minZoom:2,offset:[0,-29]},
      "A broken kite string":{at:[71,278],minZoom:2.6,offset:[0,-26]},
      "The full jug":{at:[135,359],minZoom:2.8,offset:[10,-29]},
      "Pedro on the manger":{at:[253,358],minZoom:3,offset:[4,-46]},
      "Sour grapes":{at:[117,537],minZoom:2.4,offset:[0,-23]},
      "Bells for Susana":{at:[268,484],minZoom:2,offset:[72,-31]},
      "Inés and the broom":{at:[468,578],minZoom:2.5,offset:[24,-42]},
      "The Colorado jumps":{at:[653,531],minZoom:2.1,offset:[0,-38]},
      "The old equipal":{at:[821,590],minZoom:2.7,offset:[0,-69]},
      "The rebels eat":{at:[1110,569],minZoom:2.1,offset:[0,-30]},
      "The light returns":{at:[1334,536],minZoom:2.2,offset:[-19,-34]},
      "The black blanket":{at:[295,825],minZoom:2.2,offset:[0,-39]},
      "She helped carry him":{at:[606,848],minZoom:2,offset:[-28,19]},
      "He blames the murmurs":{at:[786,778],minZoom:2,offset:[0,-24]},
      "Gold or bones?":{at:[1107,877],minZoom:2.2,offset:[0,-26]},
      "The tide rises":{at:[1270,844],minZoom:2,offset:[0,-55]},
    },regions:{"The two walkers":[27,29,587,288],"In Comala":[586,177,796,249],"The old house":[16,230,432,192],
      "The two priests":[16,429,357,232],"The last errand":[360,426,511,234],"The estate":[730,428,656,234],
      "The wake":[22,668,391,277],"The telling":[384,668,625,277],"Susana’s memories":[994,668,391,277]}},
    books:[{title,sources,limits,routes}],
  };
}

// Each track is a particular utterance. Derive Juan’s telling from the road
// without transferring its listener to the earlier scene.
function testimony() {
  const propositions = [
    {id:"father",key:"kinship",label:"One father?",summary:"The muleteer’s claim reaches Juan on the road. Dorotea hears Juan’s account below ground. CEIA pp. 3, 54–56.",...cite("pp. 3, 54–56")},
    {id:"identity",key:"name",label:"One Abundio?",summary:"Juan catches a first name. The reader learns the surname Martínez at the shop. CEIA pp. 6–7, 13, 110.",...cite("pp. 6–7, 13, 110")},
    {id:"cause",key:"death",label:"What killed Juan?",summary:"Dorotea reminds Juan where she found him. He revises his account of the last moments of his life. CEIA pp. 53–55.",...cite("pp. 53–55")},
    {id:"woman",key:"voice",label:"Is it Susana?",summary:"A woman remembers her mother. Juan thinks he has heard Dorotea. At the next interruption in her speech, Dorotea is the one who asks him to listen. The two buried listeners differ about what they can hear.",...cite("pp. 69–73, 88, 92",3)},
    {id:"reply",key:"answer",label:"Who answers?",summary:"Rentería listens for a repetition at Susana’s bed. Neighbours try to understand each other through the bells. At the gate, the narrator lets us hear words that never reach another person.",...cite("pp. 104–108, 113–115",4)},
  ];
  const carriers = [
    {id:"road",label:"The muleteer speaks",medium:"Road to Comala",contentKey:"kinship",color:indigo,...cite("pp. 2–3",1),
      note:"The guide slows down until Juan draws level. He claims Pedro as his father too. The crows call as soon as he says it."},
    {id:"grave",label:"Juan tells the story",medium:"The shared grave",contentKey:"kinship",derivedFrom:"road",color:red,...cite("pp. 1, 3, 54–56",2),
      note:"Dorotea asks what brought him here. Juan reminds her that he began with his search for his father. The change from going there in the 1954 opening to coming here in the novel matters once the listener’s location emerges."},
    {id:"parting",label:"Abundio",medium:"Parting in Comala",contentKey:"name",...cite("pp. 6–7"),
      note:"Juan can still make out a first name as the muleteer goes on. The surname escapes him."},
    {id:"told",label:"Juan names his guide",medium:"House by the bridge",contentKey:"name",derivedFrom:"parting",...cite("p. 13"),
      note:"Eduviges hears the first name from Juan when he explains how he came to her house."},
    {id:"memory",label:"Eduviges remembers",medium:"House by the bridge",contentKey:"name",...cite("pp. 13, 17–19"),
      note:"Her Abundio carried letters even after a rocket left him deaf. He gave up talking because his own speech meant nothing to his ears. Now Eduviges herself hears something Juan cannot hear, a galloping horse."},
    {id:"square",label:"The empty plaza",medium:"Two accounts below",contentKey:"death",...cite("pp. 54–55"),
      note:"Dorotea and Donis could carry and bury Juan. Where did they find the strength if there was no air? Juan recalls the murmurs."},
    {id:"bed-voice",label:"A woman recalls her mother’s funeral",medium:"A voice through the earth",contentKey:"voice",color:indigo,...cite("pp. 69–73, 88–89",3),
      note:"A woman first puts herself in the bed she shared with her mother, then in a coffin. Her question to Justina belongs to that memory. Juan’s question to Dorotea interrupts it. The June 1954 version already has the false start and the two listeners."},
    {id:"heard-again",label:"Juan relays the words",medium:"Replies to Dorotea",contentKey:"voice",derivedFrom:"bed-voice",color:red,...cite("pp. 71–73, 88–89, 92–93",3),
      note:"Juan first reports a story about a mother, then only a moan. The voice shifts into the present at the sea. When Juan relays a memory of a man’s death he cannot give his name. The next dream can."},
    {id:"rites",label:"The priest’s prompt",medium:"At Susana’s bed",contentKey:"answer",...cite("pp. 102, 104–107"),
      note:"Susana speaks Florencio’s name after communion. On a later visit Rentería asks her to repeat words about burial. She imagines another mouth touching hers. The narrator lets the reader follow the change while the priest can only watch her lips."},
    {id:"peal",label:"Bells across Comala",medium:"Church and sanctuary",contentKey:"answer",...cite("pp. 107–108"),
      note:"The largest bell begins before the others. After three days sound overwhelms speech. People arrive from Contla. The town continues celebrating after the bells fall silent, while few in the crowd learn that the funeral has taken place."},
    {id:"door",label:"Abundio Martínez",medium:"Shop and estate gate",contentKey:"name",...cite("pp. 110–115"),
      note:"Inés shouts because Martínez is deaf. She too needs a sentence repeated when he tells her of Refugio’s death. At the gate the reader gets the words of Damiana’s cry. Martínez gets the noise. The narration does not show the blow."},
    {id:"expectation",label:"Pedro’s reply",medium:"The old chair at the gate",contentKey:"answer",color:indigo,...cite("pp. 114–115",4),
      note:"First Pedro sees the men moving away. He returns in thought to Susana’s face in moonlight. Now he anticipates having to listen to Abundio. The next words spoken to him are Damiana’s. His reply reaches the page. The plea that follows it stays inside."},
  ];
  const witnesses = [
    {id:"juan",name:"Juan Preciado",...cite("pp. 1–7, 54–55",2),note:"In the 1954 opening Juan went to Tuxcacuexco. Now he says he came to Comala. The change gives the teller a position before his listener has a name. Juan can recall the guide’s exact claim while missing his surname."},
    {id:"eduviges",name:"Eduviges Dyada",...cite("pp. 13, 17–19"),note:"The muleteer she recalls earned tips for sending visitors. She first thanks him, then doubts he could be Juan’s guide. When she tells the story at Miguel’s window, even she allows for an illusion."},
    {id:"dorotea",name:"Dorotea",...cite("pp. 54–56, 71–73, 107",3),note:"Dorotea recalls carrying Juan and says she saw Susana die. She slept through the words about the empty chairs. She has to ask Juan for the words before she can explain why nobody came."},
    {id:"priest",name:"Father Rentería",...cite("pp. 85–86, 102, 104–106"),
      note:"One father is mistaken for another at the bedside. Later the priest tries to put words into Susana’s mouth. He can hear her telling him to go and still be unable to judge whether she needs forgiveness."},
    {id:"townspeople",name:"People in Comala",...cite("pp. 107–108"),
      note:"Some hear a signal for Mass. Others ask who died. The first reply gives a name, the next a relationship to Pedro. These are scattered speakers in the town. Their exchange gives no evidence that the arriving crowds understood it."},
    {id:"martinez",name:"Abundio Martínez",...cite("pp. 110–113"),note:"Inés raises her voice at the shop because Martínez is deaf. At Pedro’s door, a cry reaches him without its meaning. CEIA pp. 110–113."},
    {id:"patron",name:"Pedro Páramo",...cite("pp. 109, 112–115",4),
      note:"Pedro asks Damiana to find out what the approaching man wants. He answers the men who disarm Martínez with a movement of his head. Later the text distinguishes words spoken aloud, a thought cast in the future and his last silent plea."},
  ];
  const rows = [
    ["kinship","Juan Preciado","road","hear","p. 3","A shared father","The muleteer tells Juan that Pedro is his father too."],
    ["first-name","Juan Preciado","parting","hear","pp. 6–7","The surname fades","Juan catches only the first name, Abundio."],
    ["recommendation","Eduviges Dyada","told","hear","p. 13","The guide’s name","Juan tells Eduviges that a muleteer named Abundio sent him to her."],
    ["doubt","Eduviges Dyada","memory","report","p. 13","Eduviges doubts it","Eduviges thinks the Abundio she knew must be dead. Juan’s guide could hear."],
    ["horse","Eduviges Dyada","memory","report","pp. 17–19","The rider at the window","Eduviges hears the Colorado. Juan hears nothing. She recalls a knock at her window and a voice she took for Miguel’s."],
    ["retelling","Dorotea","grave","hear","pp. 54–56","A listener underground","Dorotea hears Juan’s story in their grave. She asks if he really died for lack of air."],
    ["found","Dorotea","square","report","pp. 54–55","The body in the plaza","Dorotea tells Juan she found him far from the house and helped Donis carry him."],
    ["murmurs","Dorotea","square","hear","pp. 54–55","Juan changes his story","Juan blames the murmurs. He reminds her that he began by telling her about his father."],
    ["neighbour","Dorotea","bed-voice","report","pp. 71–72","She had been asleep","Juan asks if she spoke. Dorotea suggests Susana in the next grave and asks what the woman said."],
    ["mother","Dorotea","heard-again","hear","p. 72","The mother returns","Juan mentions the mother. Dorotea first denies there was one, then says she died of tuberculosis."],
    ["stranger","Dorotea","bed-voice","hear","pp. 72–73","A more distant voice","Dorotea distinguishes a man speaking farther off. He recalls Pedro questioning him about a wedding. She cannot identify him."],
    ["surf","Dorotea","bed-voice","report","pp. 88–89","At the water’s edge","Between two stretches of the sea memory Dorotea tells Juan she thinks the woman is speaking again. She asks for the words."],
    ["relay","Dorotea","heard-again","hear","pp. 92–93","The man without a name","Juan repeats the account of cold feet wrapped in newspaper. Asked who died, he cannot say. The following dream names Florencio."],
    ["mouth","Father Rentería","rites","act","pp. 104–105","A mouth full of earth","Rentería asks Susana to repeat his words. He sees her lips move but hears nothing. Her silent reply changes earth into a kiss."],
    ["refusal","Father Rentería","rites","hear","p. 106","An audible answer","Susana asks him to go. At a sob from among the women she sits up and tells Justina to cry elsewhere."],
    ["bells","People in Comala","peal","hear","pp. 107–108","A signal mistaken for Mass","Some take the bells for a call to Mass. Voices strain to make clear whose wife has died. A crowd arrives for what becomes a fair."],
    ["appeal","Abundio Martínez","door","report","pp. 110–112","Money for a burial","Abundio Martínez tells Inés that Refugio has died. At Pedro’s door he asks for help burying her."],
    ["cry","Abundio Martínez","door","hear","p. 113","The sound gets through","Martínez hears Damiana’s cries without understanding the words."],
    ["alarm","Abundio Martínez","door","act","pp. 113–114","The question after the cry","Men lift Damiana, question Pedro and take a bloody knife from Martínez. He follows them. No voice describes the stroke itself."],
    ["future","Pedro Páramo","expectation","act","pp. 114–115","He will come","After watching the men leave, Pedro thinks of Abundio coming in a few hours. The future tense belongs to his thought."],
    ["answer","Pedro Páramo","expectation","hear","p. 115","Damiana offers food","Damiana identifies herself. Pedro answers her and tries to walk. The narrator describes his inward plea as he falls without a word."],
  ];
  const comparisonsByAction = {kinship:1,neighbour:3,mother:3,stranger:3,future:4,answer:4};
  // Do not let the generic renderer classify a disputed recollection as a forgery.
  const actions = rows.map(([id,actor,carrier,kind,pages,,claim],i)=>{
    const disputed = id==="doubt" || id==="neighbour";
    return {id,order:i+1,actor,carrier,kind,claim,...cite(pages,comparisonsByAction[id]),
      evidence:disputed?"disputed":"primary",transmission:disputed?"hearsay":"direct"};
  });
  const attributions = [
    {id:"listener",label:"Who hears whom?",carrier:"grave",speaker:"Juan",status:"attested",...cite("pp. 3, 54–56"),
      note:"Dorotea hears Juan, who heard the guide."},
    {id:"joined",label:"If the men are one",carrier:"door",speaker:"The guide",status:"disputed",...cite("pp. 3, 7, 13, 110"),
      note:"Only if the guide is Martínez does his claim make Martínez a possible half-brother to Juan."},
    {id:"apart",label:"If they are two",carrier:"memory",speaker:"Eduviges",status:"inferred",...cite("pp. 7, 13, 110"),
      note:"The shared name leaves the visitor’s father unknown. Eduviges remembers a man who lost his hearing."},
    {id:"air",label:"Enough air to carry him",carrier:"square",speaker:"Dorotea",status:"attested",...cite("pp. 54–55"),
      note:"Dorotea questions suffocation. Juan remembers the sound of a crowd in an empty plaza."},
    {id:"sleep",label:"Who slept through it?",carrier:"bed-voice",speaker:"Possibly Susana",status:"disputed",...cite("pp. 69–72",3),
      note:"Dorotea slept through the first account. The name is her inference."},
    {id:"saw",label:"Who saw Susana die?",carrier:"rites",speaker:"Dorotea",status:"attested",...cite("pp. 106–107"),
      note:"Dorotea tells Juan she saw Susana die."},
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
      {id:"correction",label:"Back to the plaza",focusId:"found",step:actions.findIndex(a=>a.id==="found"),note:"Dorotea places the body far from the house. Listen for the change in Juan’s explanation."},
      {id:"sleeping",label:"While Dorotea slept",lens:"bed-voice",focusId:"neighbour",note:"Start with the words Juan thought were Dorotea’s. His account wakes a memory of the mother whom Dorotea had just declared absent."},
      {id:"two-mouths",label:"The silent reply",focusId:"mouth",note:"Follow the priest’s prompt. Compare the lover’s mouth in Susana’s private thought with the words she speaks aloud."},
      {id:"last-voice",label:"The last voice",focusId:"future",note:"Pedro anticipates a voice that would haunt him. Compare the words that actually reach him in the final exchange."},
    ],
  };
  return {
    ...common,id:group+"-testimony",name:"Who heard the muleteer?",
    note:"Read left to right in order of disclosure. Trace the muleteer’s claim into Juan’s story, the buried woman’s words into his replies and the cry at the gate into Pedro’s expectation of another voice.",
    geography:{sources,chart:"diagram",archetype:"testimony",kicker:"Pedro Páramo · Voices in Comala",
      edition:"Juan Rulfo · Biblioteca Estudiantil CEIA",subtitle:"From the road to Pedro’s last reply",
      spec:{work:title,title:"Who heard the muleteer?",propositions,carriers,witnesses,actions,attributions,
        colophon:"Juan hears a claim of kinship. Dorotea hears him tell it. The guide’s surname never reaches Juan. At the gate a cry reaches Martínez without its meaning."},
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
